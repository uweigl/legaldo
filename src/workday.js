// Leo, the office manager. From the state of every case, the consultations and the lawyers' own reminders, Leo
// works out what each lawyer has to do, by when, and in what order. Nothing here sends anything or writes the case:
// the deadlines are Leo's own working rules (house service standards), not legal deadlines.
//
//   Verify a payment ............ within 1 working day of the receipt
//   Answer a client message ..... within 1 working day
//   Send the fee (custom quote) . within 1 working day of the case arriving
//   Start a case ready for work . within 2 working days of the file being complete and paid
//   Give the client news ........ at least every 7 days while the firm is working the case
//   Estimated finish ............ the service's published time, counted from when the work could start
//   Client quiet for 7 days ..... a gentle message from the lawyer (optional work)
//   Consultations ............... confirm a requested one today; confirmed ones are on today's agenda
//   Dates noted on a case ....... on the agenda of their day, and among the coming days a week before
//   A time that passed .......... a reminder waits for "Hecho"; a consultation, to be marked held or cancelled
//   Percentage case finished .... record the amount recovered, so the balance can be asked for
//   NCF invoice asked for ....... within 2 working days
//   Legal time to claim ....... (dismissals and unpaid wages, src/leo-file.js) three weeks before it ends, counted from
//                                 the date the client gave, so the lawyer confirms it; in the last week it goes first
//   Renewal noted on a case ..... offer it to the client 30 days before it expires (until started or removed); it is
//                                 late only once it has expired
//   Order of the day ............ consultations, money, answers and the lawyer's own reminders; then what is already
//                                 late, then the rest by kind. An appointment that starts within the half hour goes first
//   "Mañana" .................... never for money, answers or consultations (KEEP_TODAY): a case has one key, so one of
//                                 these arriving after another task of that case was put off is shown all the same
const firm = require('../config/firm');
const Mind = require('../public/js/leo-mind');
const pay = require('./pay');
const { clock } = require('./clock');

const { KINDS } = require('./case-dates');
const OFFICIAL = require('../config/feriados');
const b = (es, en, de) => (de ? { es, en, de } : { es, en });
const CLAIM_LEAD = 21;
const RULES = {
  answerDays: 1,
  priceDays: 1,
  verifyDays: 1,
  startDays: 2,
  invoiceDays: 2,
  newsEveryDays: 7,
  quietDays: 7,
};
// What cannot be put off to tomorrow, whatever was put off before on the same case.
const KEEP_TODAY = ['pay', 'confirm', 'call', 'reply'];
const canMove = (t) => !KEEP_TODAY.includes(t.kind);
// The day a task is put off to when it must not come back ("No es una fecha del caso").
const NEVER = '9999-12-31';
// An appointment this close is the thing to do now, whatever else is waiting.
const SOON_MINUTES = 30;
// What fits in a working day before Leo marks the rest "if there is time". Money and overdue work are never deferred.
const DAY_MINUTES = (firm.workday && firm.workday.minutes) || 360;

// ---------- days ----------
const OFF = firm.utcOffsetHours * 3600e3;
const dayOf = (iso) => (iso ? new Date(Date.parse(iso) + OFF).toISOString().slice(0, 10) : null);
const addDays = (day, n) => new Date(Date.parse(day + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const weekday = (day) => new Date(day + 'T12:00:00Z').getUTCDay();
const diffDays = (a, b2) => Math.round((Date.parse(a + 'T12:00:00Z') - Date.parse(b2 + 'T12:00:00Z')) / 864e5);
const workdays = (firm.hours && firm.hours.weekdays) || [1, 2, 3, 4, 5];
function isWorkday(day, blocked) { return workdays.includes(weekday(day)) && !(blocked && blocked.has(day)); }
// n working days after a day; a deadline that lands on a day off moves to the next working day.
function addWorkdays(day, n, blocked) {
  let d = day, left = n;
  while (left > 0) { d = addDays(d, 1); if (isWorkday(d, blocked)) left--; }
  while (!isWorkday(d, blocked)) d = addDays(d, 1);
  return d;
}

// The upper end of a service's published time, as calendar days: "10 a 15 días laborables" → 15 working days.
function serviceSpan(time) {
  const t = String((time && time.es) || '').toLowerCase();
  const m = t.match(/(\d+)\s*(?:a\s*(\d+)\s*)?(d[ií]as? laborables?|semanas?|mes(?:es)?)/);
  if (!m) return null;
  const n = Number(m[2] || m[1]);
  if (/d[ií]a/.test(m[3])) return { workdays: n };
  if (/semana/.test(m[3])) return { days: n * 7 };
  return { days: n * 30 };
}
function finishDay(c, blocked) {
  const span = c.service && serviceSpan(c.service.time);
  const from = dayOf(c.ready_at);
  if (!span || !from) return null;
  return span.workdays ? addWorkdays(from, span.workdays, blocked) : addDays(from, span.days);
}

// The client's own words on one line, so the task says what it is about; a voice note says it is one.
const short = (t) => String(t || '').replace(/^\s*🎤\s*/, 'Nota de voz · ').replace(/\s+/g, ' ').trim().slice(0, 180);

// ---------- tasks ----------
// A task: { key, kind, icon, title, who, href, due, mins, pri, time?, caseId?, asap? }
//   asap: in today's plan as soon as it appears (someone is waiting); `due` then only says when it becomes late.
//   by: the day that really counts when `due` is only when to begin (a renewal); late is counted from it.
//   A case has one main task at a time (key do:<id>), so a task that changes kind is not counted as done.
//   pri: 0 consultations to confirm, 1 money, 2 answers and the lawyer's own reminders, 3 prices and deadlines,
//        4 updates to look at, 5 work, 7 optional.
// What the client did, said on the task itself, so seven of them are not seven times the same line.
const SEEN = {
  created: b('Caso nuevo: léalo', 'New case: read it'),
  accepted: b('El cliente contrató: véalo', 'The client hired the firm: take a look'),
  signed: b('El cliente firmó un documento: véalo', 'The client signed a document: take a look'),
  upload: b('El cliente subió un documento: revíselo', 'The client uploaded a document: check it'),
  other: b('Revise la novedad', 'Look at the update'),
};
function caseTasks(c, today, blocked) {
  const out = [];
  const who = `${c.client_name} · ${c.ref}`;
  const svc = c.service ? c.service.name : b(c.service_id, c.service_id);
  const say = c.last_msg_body ? short(c.last_msg_body) : '', story = short(c.description);
  const href = (hash) => `/admin/casos/${c.id}${hash}`;
  const add = (t) => out.push({ caseId: c.id, who, svc, ...t });
  const lastClient = dayOf(c.updated_at) || today;
  // Late counts from when the client began waiting, not from the last thing that moved on the case: a second message
  // or a new document does not give the firm another day.
  const asked = dayOf(c.waiting_since) || lastClient;

  if (c.step === 'pay') {
    add({ key: `do:${c.id}`, kind: 'pay', asap: true, icon: '💳', title: c.balance_status === 'reported' ? b('Verifique el pago del saldo', 'Verify the balance payment') : b('Verifique el pago', 'Verify the payment'),
      href: href('#honorarios'), due: addWorkdays(c.receipt_at > (c.paid_at || '') ? dayOf(c.receipt_at) : lastClient, RULES.verifyDays, blocked), mins: 5, pri: 1 });
  } else if (c.step === 'reply') {
    add({ key: `do:${c.id}`, kind: 'reply', asap: true, icon: '💬', title: b('Responda al cliente', 'Reply to the client'), say, href: href('#mensajes'), due: addWorkdays(asked, RULES.answerDays, blocked), mins: 10, pri: 2 });
  } else if (c.step === 'price') {
    add({ key: `do:${c.id}`, kind: 'price', asap: true, icon: '🧮', title: b('Envíe los honorarios', 'Send the fee'), say: story, href: href('#honorarios'), due: addWorkdays(dayOf(c.created_at), RULES.priceDays, blocked), mins: 10, pri: 3 });
  } else if (c.step === 'work') {
    const ready = dayOf(c.ready_at) || lastClient;
    const firmDay = dayOf(c.last_firm_at);
    // By the moment, not the day: a message the lawyer sent in the morning is not the start of a case paid in the afternoon.
    if (!firmDay || (c.ready_at && c.last_firm_at < c.ready_at)) {
      const again = c.paid_at && c.last_firm_at > c.paid_at;   // already under way: what arrived is something asked for later
      add({ key: `do:${c.id}`, kind: 'start', asap: true, icon: '⚖️', title: again ? b('Siga con el caso: el cliente ya entregó sus documentos', 'Carry on with the case: the client delivered their documents') : b('Empiece el caso: el expediente está completo', 'Start the case: the file is complete'), href: href('#expediente'), due: addWorkdays(ready, RULES.startDays, blocked), mins: 45, pri: 5 });
    } else {
      add({ key: `do:${c.id}`, kind: 'news', icon: '📣', title: b('Dé noticias al cliente sobre su caso', 'Give the client news on their case'), href: href('#estado'), due: addDays(firmDay, RULES.newsEveryDays), mins: 10, pri: 4 });
    }
    const fin = finishDay(c, blocked);
    // Told after the day passed (a note, a message, a step): Leo waits a week before asking again.
    const told = fin && firmDay && firmDay >= fin ? addDays(firmDay, RULES.newsEveryDays) : null;
    if (fin) add({ key: `finish:${c.id}`, hold: told, kind: 'finish', icon: '🏁', title: b('Plazo estimado para terminar', 'Estimated finish date'), href: href('#estado'), due: fin, mins: 15, pri: 3, soft: true });
  } else if (c.step === 'outside') {
    // The file is with an outside office: a follow-up FOLLOW_DAYS after filing, and again that long after each
    // "Ya pregunté" (outside_checked), until it comes back.
    const office = require('./outside'), from = dayOf(c.outside_checked) || c.outside_since || lastClient;
    const name = office.nameEs(c), nameEn = c.outside_at === 'otra' && c.outside_name ? c.outside_name : (office.OFFICES[c.outside_at] || office.OFFICES.otra).en;
    add({ key: `do:${c.id}`, kind: 'follow', icon: '🏛️', title: b(`Pregunte por el trámite en ${name}`, `Follow up on the filing at ${nameEn}`), href: href('#tramite'), due: addDays(from, office.FOLLOW_DAYS), mins: 15, pri: 4 });
  } else if (c.news === 'message' || c.waits_reply) {
    // The client wrote last, even on a finished case: that is an answer owed, not just an update to look at.
    add({ key: `do:${c.id}`, kind: 'reply', asap: true, icon: '💬', title: b('Responda al cliente', 'Reply to the client'), say, href: href('#mensajes'), due: addWorkdays(asked, RULES.answerDays, blocked), mins: 10, pri: 2 });
  } else if (c.news && c.turn !== 'done') {
    add({ key: `do:${c.id}`, kind: 'seen', asap: true, icon: '👀', title: SEEN[c.news] || SEEN.other, say: c.news === 'created' ? story : '', href: href(''), due: today, mins: 3, pri: 4 });
  }
  // A finished percentage case whose amount was never recorded: without it nobody asks the client for the balance.
  if (['completed', 'closed'].includes(c.status) && c.advance_pct && c.payment_status === 'paid' && pay.plan(c).owed == null) {
    add({ key: `rec:${c.id}`, kind: 'record', asap: true, icon: '🧾', title: c.advance_min != null ? b('Anote el valor de la operación para cobrar el saldo', 'Record the value of the transaction to collect the balance') : b('Anote lo recuperado para cobrar el saldo', 'Record the amount recovered to collect the balance'),
      href: href('#honorarios'), due: addWorkdays(lastClient, 1, blocked), mins: 5, pri: 1 });
  }
  // A client who rated the finished case 1 or 2: Leo plans a call, until a lawyer notes it was made.
  if (c.fb_score && c.fb_score <= 2 && !c.fb_followed) {
    add({ key: `fb:${c.id}`, kind: 'feedback', asap: true, icon: '📞', title: b(`Llame al cliente: calificó el caso con ${c.fb_score} de 5`, `Call the client: they rated the case ${c.fb_score} out of 5`), href: '/admin/opiniones#op-' + c.id, due: today, mins: 15, pri: 2 });
  }
  if (c.turn === 'client' && c.quiet) {
    add({ key: `nudge:${c.id}`, kind: 'nudge', icon: '✉️', title: b(`Escríbale: ${c.days} días sin movimiento`, `Write to them: ${c.days} days without activity`), href: href('#mensajes'), due: addDays(lastClient, RULES.quietDays), mins: 5, pri: 7, optional: true });
  }
  // The law's time limit to claim. A day the lawyer already noted on the case is settled; so is a case at a court.
  if (c.claim && !['closed', 'completed'].includes(c.status) && !c.outside_at && !String(c.date_days || '').split(',').includes(c.claim.end)) {
    const end = c.claim.end, lead = addDays(end, -CLAIM_LEAD), dmy = end.split('-').reverse().join('/'), gone = end < today;
    add({ key: `claim:${c.id}:${end}`, kind: 'claim', icon: '⏰', title: gone ? b(`El plazo para reclamar venció el ${dmy}, según la fecha del cliente: revíselo`, `The time to claim ended on ${dmy}, from the client’s date: check it`)
      : b(`El plazo para reclamar vence el ${dmy}, según la fecha del cliente: confírmelo`, `The time to claim ends on ${dmy}, from the client’s date: confirm it`),
      href: href('#expediente'), due: lead > today ? lead : today, by: end, mins: 10, pri: diffDays(end, today) <= 7 ? 0 : 3, asap: lead <= today });
  }
  // A hearing, a deadline or an eviction the client wrote about: Leo puts it in the plan a week before, so it
  // is never found out late. Read from the client's words, as of the day they wrote them.
  if (c.status !== 'closed' && c.status !== 'completed') {
    const w = Mind.worldOf(c.description || '', Date.parse(c.created_at) || Date.now());
    // A day the lawyer already looked into (a date noted on the case for that day, kept or cancelled) is settled.
    const noted = String(c.date_days || '').split(',');
    w.events.filter((e) => e.date >= today && ['audiencia', 'vencimiento', 'desalojo'].includes(e.what) && !noted.includes(e.date)).slice(0, 2).forEach((e) => {
      const lead = addDays(e.date, -7), dmy = e.date.split('-').reverse().join('/'), name = { audiencia: ['una audiencia', 'hearing'], vencimiento: ['un plazo', 'deadline'], desalojo: ['un desalojo', 'eviction'] }[e.what];
      add({ key: `date:${c.id}:${e.date}`, kind: 'date', icon: '⏰', title: b(`El cliente menciona ${name[0]} el ${dmy}: confírmela`, `The client mentions a ${name[1]} on ${dmy}: confirm it`),
        href: href('#fechas'), due: lead > today ? lead : today, mins: 10, pri: 0, asap: lead <= today });
    });
  }
  return out;
}

function consultationTasks(k, today, nowHM = '') {
  const day = dayOf(k.starts_at);
  const time = new Date(Date.parse(k.starts_at) + OFF).toISOString().slice(11, 16);
  const who = k.client_name;
  if (k.status === 'requested' && k.pay_status === 'due') return [];
  const at = `/admin/consultas#k-${k.id}`;
  if (k.status === 'requested' && (day < today || (day === today && nowHM && time <= nowHM))) {
    // Its hour came and nobody confirmed it: there is nothing left to confirm, there is a client to speak to.
    const es = `la consulta del ${day.slice(8)}/${day.slice(5, 7)} a las ${clock(time, 'es')}`, en = `the consultation on ${day.slice(5, 7)}/${day.slice(8)} at ${clock(time, 'en')}`;
    return [{ key: `confirm:${k.id}`, kind: 'confirm', icon: '📅', title: k.pay_status === 'reported'
      ? b(`Pasó la hora de ${es} con el pago sin verificar: hable con el cliente`, `The time of ${en} passed with the payment not verified: speak to the client`)
      : b(`Pasó la hora de ${es} sin confirmarla: hable con el cliente`, `The time of ${en} passed without being confirmed: speak to the client`), who, href: at, due: day, mins: 10, pri: 0, asap: true }];
  }
  if (k.status === 'requested' && k.pay_status === 'reported') return [{ key: `confirm:${k.id}`, kind: 'confirm', icon: '💳', title: b(`Verifique el pago y confirme la consulta del ${day.slice(8)}/${day.slice(5, 7)} a las ${clock(time, 'es')}`, `Verify the payment and confirm the consultation on ${day.slice(5, 7)}/${day.slice(8)} at ${clock(time, 'en')}`), who, href: at, due: today < day ? today : day, mins: 3, pri: 0, asap: true }];
  if (k.status === 'requested') return [{ key: `confirm:${k.id}`, kind: 'confirm', icon: '📅', title: b(`Confirme la consulta del ${day.slice(8)}/${day.slice(5, 7)} a las ${clock(time, 'es')}`, `Confirm the consultation on ${day.slice(5, 7)}/${day.slice(8)} at ${clock(time, 'en')}`), who, href: at, due: today < day ? today : day, mins: 2, pri: 0, asap: true }];
  if (k.status === 'confirmed') return [{ key: `call:${k.id}`, kind: 'call', icon: '📞', title: b('Consulta', 'Consultation'), who, href: at, due: day, mins: (firm.consultation && firm.consultation.minutes) || 30, pri: 0, time, timed: true }];
  return [];
}

function reminderTasks(r) {
  return [{ key: `rem:${r.id}`, kind: 'rem', icon: '📌', title: b(r.text, r.text), who: r.case_ref ? `${r.client_name} · ${r.case_ref}` : '', href: r.case_id ? `/admin/casos/${r.case_id}` : '/admin/agenda?dia=' + r.due_on,
    due: r.due_on, mins: 15, pri: 2, time: r.at_time || null, timed: Boolean(r.at_time), reminderId: r.id, mine: true }];
}

// A client asked to close their account (src/account-close.js): their lawyer reviews it on the client's page.
function closingTasks(u) {
  return [{ key: `close:${u.id}`, kind: 'closing', asap: true, icon: '🗂️', title: b('Revise el pedido de cerrar la cuenta', 'Review the request to close the account'), who: u.name,
    href: `/admin/clientes/${u.id}#cierre`, due: dayOf(u.close_requested_at) || null, mins: 10, pri: 3 }];
}

// A hearing, signing, appointment or deadline noted on a case: on its own day only, at its hour or for the whole day.
function dateTasks(d) {
  const k = KINDS[d.kind] || KINDS.otro, more = d.title ? ' · ' + d.title : '';
  return [{ key: `cdate:${d.id}`, kind: 'case_date', icon: k.icon, title: b(k.es + more, k.en + more), who: `${d.client_name} · ${d.ref}${d.place ? ' · ' + d.place : ''}`,
    href: `/admin/casos/${d.case_id}#fechas`, due: d.on_date, mins: d.at_time ? 60 : 0, pri: 0, time: d.at_time || null, timed: true, soft: true }];
}

// An invoice with an NCF that a client asked for (src/billing.js)
function invoiceTasks(q, blocked) {
  return [{ key: `inv:${q.id}`, kind: 'invoice', asap: true, icon: '📄', title: b('Envíe la factura con NCF', 'Send the invoice with an NCF'), who: q.client_name + (q.case_ref ? ' · ' + q.case_ref : ''),
    href: '/admin/cobros#facturas', due: addWorkdays(dayOf(q.created_at), RULES.invoiceDays, blocked), mins: 10, pri: 3 }];
}

// A paid consultation that was cancelled: its money waits until the lawyer notes it returned or credited
function refundTasks(k, today) {
  return [{ key: `back:${k.id}`, kind: 'refund', asap: true, icon: '💵', title: b('Consulta cancelada ya pagada: devolver o acreditar', 'Cancelled consultation already paid: refund or credit'), who: k.client_name,
    href: `/admin/consultas#k-${k.id}`, due: today, mins: 10, pri: 1 }];
}

function renewalTasks(x) {
  const dmy = x.due_on.split('-').reverse().join('/');
  return [{ key: `renew:${x.id}`, kind: 'renew', icon: '🔁', title: b(`Ofrezca la renovación: vence el ${dmy}`, `Offer the renewal: it expires on ${dmy}`), who: `${x.client_name} · ${x.ref}`,
    href: `/admin/casos/${x.case_id}#renovacion`, due: addDays(x.due_on, -30), by: x.due_on, mins: 10, pri: 5 }];
}

// The official non-working days change every year (Ley 139-97 moves some of them), so Leo does not guess them: while a
// year the booking page can reach is not in config/feriados.js, he asks a lawyer to block that year's holidays, until
// about as many days as a year has are blocked (one day off is not the year's holidays).
const YEAR_HOLIDAYS = 8;
function holidayTasks(today, blocked) {
  const horizon = addDays(today, (firm.hours && firm.hours.horizonDays) || 30);
  const years = [...new Set([today.slice(0, 4), horizon.slice(0, 4)])];
  return years.filter((y) => !OFFICIAL[y] && [...blocked].filter((d) => d.startsWith(y + '-')).length < YEAR_HOLIDAYS).map((y) => ({
    key: `holidays:${y}`, kind: 'holidays', icon: '📅', who: '', href: '/admin/consultas#disponibilidad', due: today, mins: 5, pri: 3,
    title: b(`Bloquee los días feriados de ${y} en Consultas, según el calendario oficial del Ministerio de Trabajo, para que no se ofrezcan a los clientes`,
      `Block the ${y} public holidays in Consultations, from the Ministry of Labour's official calendar, so they are not offered to clients`),
  }));
}

// Is this case this lawyer's? Unassigned cases belong to everyone.
const isMine = (c, userId) => !c.lawyer_id || c.lawyer_id === userId;

// Everything Leo has for a lawyer, on any day.
function allTasks({ nowHM, cases, consultations, reminders, renewals = [], closings = [], dates = [], invoices = [], refunds = [], userId, today, blocked }) {
  const out = [];
  for (const c of cases) if (isMine(c, userId)) out.push(...caseTasks(c, today, blocked));
  const mineIds = new Set(cases.filter((c) => isMine(c, userId)).map((c) => c.id));
  for (const k of consultations) if (!k.case_id || mineIds.has(k.case_id) || !cases.some((c) => c.id === k.case_id)) out.push(...consultationTasks(k, today, nowHM));
  for (const r of reminders) if (r.user_id === userId && !r.done_at) out.push(...reminderTasks(r));
  for (const x of renewals) if (isMine(x, userId)) out.push(...renewalTasks(x));
  for (const d of dates) if (isMine(d, userId)) out.push(...dateTasks(d));
  for (const q of invoices) if (isMine(q, userId)) out.push(...invoiceTasks(q, blocked));
  for (const k of refunds) if (isMine(k, userId)) out.push(...refundTasks(k, today));
  for (const u of closings) if (isMine(u, userId)) out.push(...closingTasks(u));
  if (blocked instanceof Set) out.push(...holidayTasks(today, blocked));
  return out;
}

// When a timed task is over, as HH:MM (a task that runs past midnight ends with the day).
const minOf = (hm) => { const [h, m] = hm.split(':').map(Number); return h * 60 + m; };
const endOf = (t) => { const e = Math.min(minOf(t.time) + t.mins, 23 * 60 + 59); return String(Math.floor(e / 60)).padStart(2, '0') + ':' + String(e % 60).padStart(2, '0'); };

// Today's plan: what is due today or overdue, in the order to do it.
function planFor(input) {
  const { today, nowHM = '', snoozed = new Map() } = input;
  const tasks = allTasks(input);
  // A reminder or a consultation whose time passed is not done: it moves to the list until the lawyer closes it.
  const over = (t) => t.timed && (t.due < today || (t.due === today && Boolean(t.time) && endOf(t) <= nowHM));
  const agenda = tasks.filter((t) => t.timed && t.due === today && (t.kind === 'case_date' || !over(t)))
    .map((t) => ({ ...t, past: over(t) })).sort((a, c) => (a.time || '').localeCompare(c.time || ''));
  // Consultations, money and answers in that order; of the rest, what is already late goes before what is not.
  const rank = (t) => (t.pri <= 2 ? t.pri : t.late ? 3 : 4);
  const todo = tasks
    .filter((t) => (t.timed ? t.kind !== 'case_date' && over(t) : t.due <= today || t.asap))
    .map((t) => (t.kind === 'call' ? { ...t, title: b('Cierre la consulta: realizada o cancelada', 'Close the consultation: held or cancelled'), mins: 2 } : t))
    .filter((t) => !(canMove(t) && snoozed.get(t.key) > today) && !(t.hold > today))
    .map((t) => ({ ...t, late: Math.max(0, diffDays(today, t.by || t.due)) }))
    .map((t) => (t.kind === 'finish' ? { ...t, title: t.late ? b('Pasó el plazo estimado: termine o explíquele al cliente', 'The estimated time has passed: finish or explain to the client') : b('Hoy vence el plazo estimado: termine o avise al cliente', 'The estimated time ends today: finish or tell the client') } : t))
    .sort((a, c) => (a.optional ? 1 : 0) - (c.optional ? 1 : 0) || rank(a) - rank(c) || a.pri - c.pri || c.late - a.late || a.key.localeCompare(c.key));
  // Leo keeps the day to a working day. Overdue work and anything about money or a client waiting on an answer
  // stays; the rest beyond the day's time goes to "if there is time".
  let used = agenda.reduce((m, t) => m + t.mins, 0);
  for (const t of todo) {
    const must = t.pri <= 2 || t.late > 0 || (t.by && diffDays(t.by, today) <= 7);
    if (!t.optional && (must || used + t.mins <= DAY_MINUTES)) { t.main = true; used += t.mins; } else t.main = false;
  }
  // What the lawyer put off, so that it is seen (and can be brought back) instead of vanishing for a day.
  const later = tasks.filter((t) => canMove(t) && !t.timed && (t.due <= today || t.asap) && snoozed.get(t.key) > today && snoozed.get(t.key) !== NEVER)
    .map((t) => ({ ...t, until: snoozed.get(t.key) })).sort((a, c) => a.until.localeCompare(c.until) || a.pri - c.pri);
  const main = todo.filter((t) => t.main), extra = todo.filter((t) => !t.main);
  const soon = tasks.filter((t) => t.due > today && t.due <= addDays(today, 7) && !t.optional && !t.asap).sort((a, c) => a.due.localeCompare(c.due) || (a.time || '').localeCompare(c.time || ''));
  // left: what is still to do today, the number on the Despacho's badge
  const left = main.length + agenda.filter((t) => t.kind !== 'case_date').length;
  // The appointment that is on or about to start: it comes before the list.
  const next = nowHM ? agenda.find((t) => t.time && !t.past && minOf(t.time) - minOf(nowHM) <= SOON_MINUTES) : null;
  if (next) next.inMin = minOf(next.time) - minOf(nowHM);
  return { today, next: next || null, agenda, main, extra, later, soon, left, minutes: main.reduce((m, t) => m + t.mins, 0) + agenda.reduce((m, t) => m + t.mins, 0) };
}

// Calendar: Leo's tasks and deadlines on their due day, for a range of days.
function calendar(input, from, to) {
  const days = {};
  for (const t of allTasks(input)) {
    const d = t.kind === 'claim' && t.by > input.today ? t.by : t.timed || t.soft ? t.due : t.due < input.today ? input.today : t.due;
    if (d < from || d > to) continue;
    (days[d] = days[d] || []).push(t);
  }
  for (const d of Object.keys(days)) days[d].sort((a, c) => (a.time || '99').localeCompare(c.time || '99') || a.pri - c.pri);
  return days;
}

module.exports = { planFor, calendar, allTasks, caseTasks, serviceSpan, addWorkdays, addDays, dayOf, diffDays, isWorkday, RULES, DAY_MINUTES, isMine, canMove, NEVER };
