// The lawyer's overview screens: dashboard, case list and client list. Mounted before the main admin router, so the
// routes here replace its plain lists with ones that know whose turn each case is and can be searched, filtered,
// sorted and exported.
const express = require('express');
const services = require('../../config/services');
const cases = require('../cases');
const firm = require('../../config/firm');
const sec = require('../security');
const { get, all, run, now } = require('../db');
const work = require('../workday');
const { clock } = require('../clock');
const { STATUSES } = require('../format');
const { todayDR, offDays } = require('../slots');
const typed = require('../typed');

const r = express.Router();
// Pages opened from Leo's plan show a bar back to it.
r.use((req, res, next) => {
  res.locals.fromPlan = Boolean(req.query.plan);
  // A form sent from such a page comes back to the same page, so the bar has to come back with it.
  let from = null;
  if (req.method === 'POST') { try { from = new URL(req.get('referer')); } catch { /* no usable referer */ } }
  if (from && from.searchParams.get('plan')) {
    const go = res.redirect.bind(res);
    res.redirect = (a, b2) => {
      const to = String(typeof a === 'number' ? b2 : a), [url, hash] = to.split('#');
      const same = url.split('?')[0] === from.pathname && !/[?&]plan=/.test(url);
      const out = same ? url + (url.includes('?') ? '&' : '?') + 'plan=1' + (hash ? '#' + hash : '') : to;
      return typeof a === 'number' ? go(a, out) : go(out);
    };
  }
  next();
});
// The lawyer's own ready-made replies, for every message box in the Despacho.
r.use((req, res, next) => { res.locals.savedReplies = all('SELECT * FROM saved_replies WHERE user_id = ? ORDER BY id', req.user.id); next(); });

const b = (es, en, de) => (de ? { es, en, de } : { es, en });
// A case with no movement for this many days while it waits on the client is offered for a reminder.
const QUIET_DAYS = 7;
const PAGE = 40;

// What the lawyer does next on a case, or who it waits on. Same order as the case screen's "next step" card.
const STEPS = {
  pay: { turn: 'me', pri: 1, icon: '💳', title: b('Verifique el pago', 'Verify the payment'), cta: b('Confirmar pago', 'Confirm payment'), hash: '#honorarios', group: b('Pagos por verificar', 'Payments to verify') },
  reply: { turn: 'me', pri: 2, icon: '💬', title: b('Responda al cliente', 'Reply to the client'), cta: b('Leer y responder', 'Read and reply'), hash: '#mensajes', group: b('Mensajes por responder', 'Messages to answer') },
  price: { turn: 'me', pri: 3, icon: '🧮', title: b('Envíe los honorarios', 'Send the fee'), cta: b('Poner precio', 'Set the price'), hash: '#honorarios', group: b('Precios por enviar', 'Fees to send') },
  work: { turn: 'me', pri: 5, icon: '⚖️', title: b('Trabaje el caso', 'Work the case'), cta: b('Actualizar estado', 'Update status'), hash: '#estado', group: b('En sus manos', 'In your hands') },
  hire: { turn: 'client', pri: 6, icon: '🤝', title: b('Falta que contrate', 'Has not hired yet'), cta: b('Abrir caso', 'Open case'), hash: '', group: b('Falta que contrate', 'Has not hired yet') },
  payment: { turn: 'client', pri: 6, icon: '💵', title: b('Falta que pague', 'Has not paid yet'), cta: b('Abrir caso', 'Open case'), hash: '#honorarios', group: b('Falta que pague', 'Has not paid yet') },
  sign: { turn: 'client', pri: 6, icon: '✍️', title: b('Falta su firma', 'Signature pending'), cta: b('Abrir caso', 'Open case'), hash: '#documentos', group: b('Falta su firma', 'Signature pending') },
  answer: { turn: 'client', pri: 6, icon: '🙋', title: b('Falta su respuesta', 'Reply pending'), cta: b('Abrir caso', 'Open case'), hash: '#mensajes', group: b('Falta su respuesta', 'Reply pending') },
  docs: { turn: 'client', pri: 6, icon: '📤', title: b('Faltan documentos', 'Documents missing'), cta: b('Abrir caso', 'Open case'), hash: '#documentos', group: b('Faltan documentos', 'Documents missing') },
  outside: { turn: 'out', pri: 7, icon: '🏛️', title: b('En trámite afuera', 'Filed with an outside office'), cta: b('Ver trámite', 'See filing'), hash: '#tramite', group: b('En trámite afuera', 'Filed with an outside office') },
  done: { turn: 'done', pri: 9, icon: '🎉', title: b('Terminado', 'Finished'), cta: b('Abrir caso', 'Open case'), hash: '', group: b('Terminados', 'Finished') },
};

// What the client did that the lawyer has not seen yet, when it is not already one of the actions above.
const NEWS = {
  created: b('Caso nuevo', 'New case'),
  accepted: b('Contrató el servicio', 'Hired the service'),
  signed: b('Firmó un documento', 'Signed a document'),
  upload: b('Subió un documento', 'Uploaded a document'),
  message: b('Escribió un mensaje', 'Sent a message'),
  other: b('Novedad sin ver', 'Unseen update'),
};

function stepOf(c) {
  if (c.balance_status === 'reported') return 'pay';
  if (c.payment_status === 'reported') return 'pay';
  // A question is answered even on a finished case, or one that only waits for its balance.
  if (c.waits_reply) return 'reply';
  if (require('../pay').owes(c)) return 'payment';
  if (c.status === 'closed' || c.status === 'completed') return 'done';
  if (!c.quote_amount) return 'price';
  if (!c.quote_accepted_at) return 'hire';
  if (c.payment_status === 'none' && !c.docs_missing) return 'payment';
  if (c.unsigned) return 'sign';
  if (c.status === 'waiting_client' && !c.answered) return 'answer';   // answered: the lawyer reviews it (client-request.js)
  if (c.docs_missing) return 'docs';
  if (c.outside_at) return 'outside';
  return 'work';
}

function newsOf(c, step) {
  if (!c.unread_admin || step === 'pay' || step === 'reply') return null;
  if (c.last_event === 'created' || c.last_event === 'price') return step === 'price' ? null : 'created';
  if (c.last_event === 'accepted') return 'accepted';
  if (c.last_event === 'signed') return 'signed';
  if (c.last_client_doc && c.last_client_doc >= (c.last_event_at || '')) return 'upload';
  if (c.waits_reply) return 'message';
  return step === 'price' ? null : 'other';
}

const localDay = (iso) => Math.floor((Date.parse(iso) + firm.utcOffsetHours * 3600e3) / 864e5);
const daysSince = (iso) => Math.max(0, localDay(new Date().toISOString()) - localDay(iso));
const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Every case with what is needed to say whose turn it is. One query; a solo practice has hundreds of cases, not millions.
function loadCases() {
  const rows = all(
    `SELECT c.*, u.name AS client_name, u.email AS client_email, u.phone AS client_phone,
            (SELECT ur.role FROM messages m JOIN users ur ON ur.id = m.author_id WHERE m.case_id = c.id ORDER BY m.id DESC LIMIT 1) AS last_msg_role,
            (SELECT MAX(m.id) FROM messages m WHERE m.case_id = c.id) AS last_msg_id,
            (SELECT m.body FROM messages m WHERE m.case_id = c.id ORDER BY m.id DESC LIMIT 1) AS last_msg_body,
            (SELECT MIN(y.created_at) FROM messages y JOIN users yu ON yu.id = y.author_id WHERE y.case_id = c.id AND yu.role <> 'admin'
              AND y.id > MAX(COALESCE(c.msg_settled_id, 0), COALESCE((SELECT MAX(z.id) FROM messages z JOIN users zu ON zu.id = z.author_id WHERE z.case_id = c.id AND zu.role = 'admin'), 0))) AS waiting_since,
            (SELECT MAX(d.created_at) FROM documents d JOIN users ud ON ud.id = d.uploader_id
              WHERE d.case_id = c.id AND d.removed_at IS NULL AND ud.role <> 'admin' AND d.label = 'payment') AS receipt_at,
            (SELECT COUNT(*) FROM documents d WHERE d.case_id = c.id AND d.removed_at IS NULL AND d.sign_requested = 1 AND d.signed_at IS NULL) AS unsigned,
            (SELECT COUNT(DISTINCT d.label) FROM documents d JOIN users ud ON ud.id = d.uploader_id
              WHERE d.case_id = c.id AND d.removed_at IS NULL AND ud.role <> 'admin' AND d.label LIKE 'req:%') AS req_done,
             (SELECT COUNT(*) FROM doc_requests q WHERE q.case_id = c.id AND q.cancelled_at IS NULL) AS extra_n,
            -- "No tengo este documento": settled for the client, so the case does not wait on them for it
            (SELECT GROUP_CONCAT(substr(f.key, 5)) FROM case_facts f WHERE f.case_id = c.id AND f.key LIKE 'doc:%'
               AND NOT EXISTS (SELECT 1 FROM documents d JOIN users ud ON ud.id = d.uploader_id
                 WHERE d.case_id = c.id AND d.removed_at IS NULL AND ud.role <> 'admin' AND d.label = 'req:' || substr(f.key, 5))) AS skipped_slots,
            (SELECT MAX(d.created_at) FROM documents d JOIN users ud ON ud.id = d.uploader_id
              WHERE d.case_id = c.id AND d.removed_at IS NULL AND ud.role <> 'admin' AND COALESCE(d.label, '') NOT IN ('payment', 'voice')) AS last_client_doc,
            (SELECT e.kind FROM case_events e WHERE e.case_id = c.id ORDER BY e.id DESC LIMIT 1) AS last_event,
            (SELECT e.created_at FROM case_events e WHERE e.case_id = c.id ORDER BY e.id DESC LIMIT 1) AS last_event_at,
            (SELECT MAX(e.created_at) FROM case_events e WHERE e.case_id = c.id AND e.kind = 'paid') AS paid_at,
            (SELECT GROUP_CONCAT(DISTINCT x.on_date) FROM case_dates x WHERE x.case_id = c.id) AS date_days,
            (SELECT COUNT(*) FROM case_steps s WHERE s.case_id = c.id) AS plan_n,
            (SELECT f.score FROM case_feedback f WHERE f.case_id = c.id) AS fb_score,
            (SELECT f.followed_at FROM case_feedback f WHERE f.case_id = c.id) AS fb_followed,
            (SELECT COUNT(*) FROM case_steps s WHERE s.case_id = c.id AND s.done_at IS NOT NULL) AS plan_done,
            (SELECT MAX(d.created_at) FROM documents d JOIN users ud ON ud.id = d.uploader_id
              WHERE d.case_id = c.id AND d.removed_at IS NULL AND ud.role <> 'admin' AND d.label LIKE 'req:%') AS last_req_at,
            MAX(COALESCE((SELECT MAX(m.created_at) FROM messages m JOIN users um ON um.id = m.author_id WHERE m.case_id = c.id AND um.role = 'admin'), ''),
                COALESCE((SELECT MAX(e.created_at) FROM case_events e WHERE e.case_id = c.id AND e.kind IN ('status','note','shared','step_done','date_added','outside_filed','outside_back') AND e.auto IS NULL), '')) AS last_firm_at
       FROM cases c JOIN users u ON u.id = c.user_id`
  );
  const leoFile = require('../leo-file');
  for (const c of rows) {
    const s = services.allById[c.service_id];
    c.service = s || null;
    c.area = s ? s.area : '';
    const listed = cases.docsFor(s, c.created_at).length;
    c.docs_missing = Math.max(0, listed + (c.extra_n || 0) - c.req_done);
    // The few cases where the short count is not enough are read whole
    const paid = c.payment_status === 'paid';
    if (c.skipped_slots || c.status === 'waiting_client' || (paid && c.docs_missing && s && s.docs.some((label) => cases.onlyIf({ label })))) {
      const full = cases.loadCase(c.id), list = cases.checklist(full), skipped = String(c.skipped_slots || '').split(',').filter(Boolean).map(Number);
      // Once paid, a paper needed only in some cases ("…, si ya la tiene") does not hold the lawyer back (as cases.settleRequest)
      c.docs_missing = list.filter((x) => !x.files.length && !skipped.includes(x.i) && !(paid && cases.onlyIf(x))).length;
      const rq = require('../client-request'), ask = rq.open(full, list);
      c.answered = Boolean(ask) && rq.answered(full, ask);
    }
    // When the case became ready for the firm's work: paid, and the last listed document in.
    c.ready_at = [c.paid_at, c.last_req_at].filter(Boolean).sort().pop() || c.quote_accepted_at || c.created_at;
    // The last word is the client's and nobody marked it "No necesita respuesta": the same rule as Mensajes (src/inbox.js).
    // Opening the case is not an answer.
    c.waits_reply = Boolean(c.last_msg_role) && c.last_msg_role !== 'admin' && !(c.msg_settled_id >= c.last_msg_id);
    c.step = stepOf(c);
    c.claim = c.step === 'done' ? null : leoFile.claimOf(c, s);
    c.news = newsOf(c, c.step);
    Object.assign(c, { turn: STEPS[c.step].turn, pri: STEPS[c.step].pri });
    c.days = daysSince(c.updated_at);
    c.quiet = c.turn === 'client' && c.days >= QUIET_DAYS;
    c.href = `/admin/casos/${c.id}${c.news ? '' : STEPS[c.step].hash}`;
    const area = s && services.areas.find((a) => a.id === s.area);
    c.hay = norm([c.ref, c.client_name, c.client_email, c.client_phone, s ? s.name.es : c.service_id, s ? s.name.en : '', area ? area.name.es : '', area ? area.name.en : ''].join(' '))
      + ' ' + String(c.client_phone || '').replace(/\D/g, '');
  }
  return rows;
}

// Helpers the three views share.
function viewHelpers(res) {
  const { tr, L, money } = res.locals;
  return {
    STEPS, NEWS, QUIET_DAYS, services,
    // "hoy", "ayer", "hace 5 días"; a date once it is long ago.
    ago: (c) => (c.days === 0 ? tr('hoy', 'today') : c.days === 1 ? tr('ayer', 'yesterday') : c.days <= 60 ? tr(`hace ${c.days} días`, `${c.days} days ago`) : res.locals.fmtDate(c.updated_at)),
    svcName: (c) => (c.service ? L(c.service.name) : c.service_id),
    areaIcon: (c) => `/img/area-${c.area || 'contratos'}.svg`,
    // The step in words, with the amount when the step is about money.
    stepText: (c) => L(STEPS[c.step].title) + ((c.step === 'pay' || c.step === 'payment') && require('../pay').plan(c).due ? ' · ' + money(require('../pay').plan(c).due, c.quote_currency) : '')
      + (c.step === 'docs' ? ` (${c.docs_missing})` : ''),
    turnText: (c) => (c.turn === 'me' ? tr('Le toca a usted', 'Your turn') : c.turn === 'client' ? tr('Le toca al cliente', 'Client’s turn') : c.turn === 'out' ? tr('En trámite', 'Filed outside') : tr('Terminado', 'Finished')),
  };
}

const byRecent = (a, c) => (a.updated_at < c.updated_at ? 1 : a.updated_at > c.updated_at ? -1 : c.id - a.id);
const byOldest = (a, c) => -byRecent(a, c);
// Hers first, most pressing first; within a kind the one that has waited longest is on top.
const byPriority = (a, c) => (a.pri - c.pri) || ((c.news ? 1 : 0) - (a.news ? 1 : 0)) || (a.turn === 'done' ? byRecent(a, c) : byOldest(a, c));
const SORTS = {
  prioridad: { label: b('Lo que me toca primero', 'My turn first'), fn: byPriority },
  reciente: { label: b('Actividad más reciente', 'Latest activity'), fn: byRecent },
  antiguo: { label: b('Más tiempo sin movimiento', 'Longest without activity'), fn: byOldest },
  cliente: { label: b('Cliente (A–Z)', 'Client (A–Z)'), fn: (a, c) => norm(a.client_name).localeCompare(norm(c.client_name)) || byRecent(a, c) },
  numero: { label: b('Número de caso (nuevos primero)', 'Case number (newest first)'), fn: (a, c) => c.id - a.id },
};
const VIEWS = { __proto__: null,
  mio: { label: b('Le toca a usted', 'Your turn'), test: (c) => c.turn === 'me' },
  novedades: { label: b('Novedades sin ver', 'Unseen updates'), test: (c) => !!c.news },
  cliente: { label: b('Le toca al cliente', 'Client’s turn'), test: (c) => c.turn === 'client' },
  tramite: { label: b('En trámite afuera', 'Filed outside'), test: (c) => c.turn === 'out' },
  activos: { label: b('Activos', 'Active'), test: (c) => c.turn !== 'done' },
  todos: { label: b('Todos', 'All'), test: () => true },
};

// ---------- remembered list settings ----------
const COOKIE = 'ux5_casos';
const KEEP = ['ver', 'estado', 'area', 'paso', 'orden'];
function readFilters(src) {
  const pick = (k) => (typeof src[k] === 'string' ? src[k] : '');
  const f = {
    ver: VIEWS[pick('ver')] ? pick('ver') : '',
    estado: STATUSES[pick('estado')] ? pick('estado') : '',
    area: services.areas.some((a) => a.id === pick('area')) ? pick('area') : '',
    paso: STEPS[pick('paso')] || pick('paso') === 'novedad' || pick('paso') === 'quieto' ? pick('paso') : '',
    orden: SORTS[pick('orden')] ? pick('orden') : '',
    q: pick('q').trim().slice(0, 80),
  };
  return f;
}
const toQuery = (f, extra = {}) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...f, ...extra })) if (v) p.set(k, String(v));
  const s = p.toString();
  return s ? '?' + s : '';
};

function applyFilters(rows, f) {
  // A finished status only makes sense with the "all" view; asking for one implies it.
  const ver = f.ver || (f.estado === 'completed' || f.estado === 'closed' || f.q ? 'todos' : 'activos');
  const words = norm(f.q).split(/\s+/).filter(Boolean);
  const out = rows.filter((c) =>
    VIEWS[ver].test(c)
    && (!f.estado || c.status === f.estado)
    && (!f.area || c.area === f.area)
    && (!f.paso || (f.paso === 'novedad' ? !!c.news : f.paso === 'quieto' ? c.quiet : c.step === f.paso))
    && words.every((w) => c.hay.includes(w)));
  out.sort(SORTS[f.orden || 'prioridad'].fn);
  return { ver, rows: out };
}

function caseListContext(req, res) {
  const hasQuery = Object.keys(req.query).some((k) => KEEP.includes(k) || k === 'q');
  let f = readFilters(req.query);
  let restored = false;
  if (req.query.limpiar) {
    res.clearCookie(COOKIE, sec.cookieOpts({ path: '/admin' }));
    f = readFilters({});
  } else if (!hasQuery && req.cookies && req.cookies[COOKIE]) {
    // Coming back to the list with no choice made: show it the way she left it.
    f = readFilters(Object.fromEntries(new URLSearchParams(req.cookies[COOKIE])));
    restored = KEEP.some((k) => f[k]);
  } else if (hasQuery) {
    const keep = toQuery(Object.fromEntries(KEEP.map((k) => [k, f[k]]))).slice(1);
    if (keep) res.cookie(COOKIE, keep, sec.cookieOpts({ path: '/admin', maxAge: 90 * 864e5 }));
    else res.clearCookie(COOKIE, sec.cookieOpts({ path: '/admin' }));
  }
  const allRows = loadCases();
  const { ver, rows } = applyFilters(allRows, f);
  return { f, ver, rows, allRows, restored };
}

// ---------- case list ----------
r.get('/casos', (req, res) => {
  const { f, ver, rows, allRows, restored } = caseListContext(req, res);
  const limit = Math.min(2000, Math.max(PAGE, Number(req.query.mostrar) || PAGE));
  // Counts for each tab are taken with the other filters applied, so a tab never promises rows it will not show.
  const tabCounts = Object.fromEntries(Object.keys(VIEWS).map((v) => [v, applyFilters(allRows, { ...f, ver: v }).rows.length]));
  const statusCounts = {}, areaCounts = {};
  for (const c of allRows) {
    statusCounts[c.status] = (statusCounts[c.status] || 0) + 1;
    if (c.area) areaCounts[c.area] = (areaCounts[c.area] || 0) + 1;
  }
  res.render('admin/cases', {
    title: res.locals.tr('Casos', 'Cases'),
    rows: rows.slice(0, limit), total: rows.length, grand: allRows.length, limit, PAGE,
    f, ver, restored, tabCounts, statusCounts, areaCounts,
    status: f.estado, counts: statusCounts,
    ...viewHelpers(res), SORTS, VIEWS,
    link: (extra) => '/admin/casos' + toQuery({ ...f, ver }, extra),
    csv: '/admin/casos.csv' + toQuery({ ...f, ver }),
    filtered: !!(f.estado || f.area || f.paso || f.q || (f.ver && f.ver !== 'activos')),
  });
});

// A cell that starts like a formula would be run by a spreadsheet: neutralise it.
const cell = (v) => {
  let s = v == null ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};

r.get('/casos.csv', (req, res) => {
  const f = readFilters(req.query);
  const { rows } = applyFilters(loadCases(), f);
  const { L, tr } = res.locals;
  const day = (iso) => (iso ? new Date(Date.parse(iso) + firm.utcOffsetHours * 3600e3).toISOString().slice(0, 10) : '');
  const head = [tr('Número', 'Number'), tr('Cliente', 'Client'), tr('Correo', 'Email'), tr('Teléfono', 'Phone'), tr('Servicio', 'Service'), tr('Estado', 'Status'),
    tr('Turno', 'Turn'), tr('Siguiente paso', 'Next step'), tr('Honorarios', 'Fee'), tr('Moneda', 'Currency'), tr('Pago', 'Payment'), tr('Creado', 'Created'), tr('Última actividad', 'Last activity')];
  const turn = { me: tr('La firma', 'The firm'), client: tr('El cliente', 'The client'), out: tr('Oficina externa', 'Outside office'), done: '' };
  const pay = { none: tr('Sin pago', 'Not paid'), reported: tr('Por verificar', 'To verify'), paid: tr('Pagado', 'Paid') };
  const lines = rows.map((c) => [c.ref, c.client_name, c.client_email, c.client_phone, c.service ? L(c.service.name) : c.service_id, res.locals.caseLabel(c),
    turn[c.turn], L(STEPS[c.step].title), c.quote_amount || '', c.quote_amount ? c.quote_currency : '', pay[c.payment_status], day(c.created_at), day(c.updated_at)].map(cell).join(','));
  res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="casos-${todayDR()}.csv"` });
  // The BOM makes Excel read the accents correctly.
  res.send('﻿' + [head.map(cell).join(','), ...lines].join('\r\n') + '\r\n');
});

// ---------- Leo, the office manager ----------
// What Leo needs to plan a lawyer's work.
function leoInput(userId, cases = loadCases()) {
  const today = todayDR();
  return {
    userId, today, cases,
    nowHM: new Date(Date.now() + firm.utcOffsetHours * 3600e3).toISOString().slice(11, 16),
    blocked: offDays(),
    consultations: all(`SELECT k.*, u.name AS client_name FROM consultations k JOIN users u ON u.id = k.user_id
      WHERE k.status IN ('requested','confirmed')`),
    // Hearings, signings and the other dates noted on the cases (src/case-dates.js)
    dates: all(`SELECT d.*, c.ref, c.lawyer_id, u.name AS client_name FROM case_dates d JOIN cases c ON c.id = d.case_id JOIN users u ON u.id = c.user_id
      WHERE d.cancelled_at IS NULL`),
    invoices: require('../billing').open(),
    refunds: require('../consult-credit').owedBack(),
    reminders: all(`SELECT r.*, c.ref AS case_ref, u.name AS client_name FROM reminders r
      LEFT JOIN cases c ON c.id = r.case_id LEFT JOIN users u ON u.id = c.user_id WHERE r.user_id = ? AND r.done_at IS NULL`, userId),
    renewals: require('../renewals').open(),
    closings: require('../account-close').open(),
    snoozed: new Map(all('SELECT key, until_day FROM task_snoozes WHERE user_id = ? AND until_day > ?', userId, today).map((x) => [x.key, x.until_day])),
  };
}

// The plan for today, and what of it is already done. The first time a task shows up on a day it is written down;
// when it is no longer there (the payment was confirmed, the answer sent) Leo marks it done.
function todayPlan(userId, cases) {
  const input = leoInput(userId, cases);
  const plan = work.planFor(input);
  // A case's own date (a hearing) is on the agenda, but it is not a task to tick off.
  const live = [...plan.agenda.filter((t) => t.kind !== 'case_date'), ...plan.main];
  const allKeys = new Set([...live, ...plan.extra].map((t) => t.key));
  const rows = all('SELECT * FROM day_tasks WHERE user_id = ? AND day = ?', userId, plan.today);
  const have = new Map(rows.map((x) => [x.key, x]));
  const stamp = now();
  for (const t of live) {
    const was = have.get(t.key);
    if (!was) run('INSERT INTO day_tasks (user_id, day, key, icon, title, who, href, added_at) VALUES (?,?,?,?,?,?,?,?)', userId, plan.today, t.key, t.icon, JSON.stringify(t.title), t.who || '', t.href, stamp);
    else if (was.done_at) run('UPDATE day_tasks SET done_at = NULL, moved = 0 WHERE user_id = ? AND day = ? AND key = ?', userId, plan.today, t.key);
    if (was && was.title !== JSON.stringify(t.title)) run('UPDATE day_tasks SET icon = ?, title = ?, href = ? WHERE user_id = ? AND day = ? AND key = ?', t.icon, JSON.stringify(t.title), t.href, userId, plan.today, t.key);
  }
  for (const x of rows) {
    if (x.done_at || allKeys.has(x.key)) continue;
    run('UPDATE day_tasks SET done_at = ?, moved = ? WHERE user_id = ? AND day = ? AND key = ?', stamp, input.snoozed.has(x.key) ? 1 : 0, userId, plan.today, x.key);
  }
  const day = all('SELECT * FROM day_tasks WHERE user_id = ? AND day = ? ORDER BY added_at, rowid', userId, plan.today);
  plan.done = day.filter((x) => x.done_at && !x.moved).map((x) => ({ ...x, title: JSON.parse(x.title || '{}') }));
  plan.moved = day.filter((x) => x.moved).length;
  plan.total = plan.done.length + live.length;
  return plan;
}

// The number on the Despacho's badge: what today's plan still has for this lawyer. Worked out again only after
// something was written (total_changes) or the minute changed, since every page shows it.
const openCache = new Map();
function openCount(userId) {
  const stamp = get('SELECT total_changes() AS n').n + ' ' + new Date().toISOString().slice(0, 16);
  const was = openCache.get(userId);
  if (was && was.stamp === stamp) return was.n;
  const n = work.planFor(leoInput(userId)).left;
  openCache.set(userId, { stamp, n });
  return n;
}

// Cobros: the money side of every case in one place. Receipts to verify first, then balances owed,
// then fees accepted and not paid yet, then what came in. Amounts always come from pay.plan.
const monthOf = (iso) => new Date(Date.parse(iso) + firm.utcOffsetHours * 3600e3).toISOString().slice(0, 7);
const eventAt = (c, kinds) => { const e = get(`SELECT created_at FROM case_events WHERE case_id = ? AND kind IN (${kinds.map(() => '?').join(',')}) ORDER BY id DESC LIMIT 1`, c.id, ...kinds); return e ? e.created_at : null; };
// The hired cases by where their money stands. Used by Cobros and by the figures on the Despacho, so both agree.
function sortMoney(rows) {
  const pay = require('../pay'), verify = [], owed = [], toRecord = [], waiting = [];
  for (const c of rows) {
    const p = pay.plan(c); c.plan = p;
    if (p.state === 'reported') verify.push(c);
    else if (p.phase === 'balance') { c.since = eventAt(c, ['recovered', 'status']) || c.updated_at; owed.push(c); }
    else if (pay.over(c)) continue;   // closed: the client is not asked for it either
    else if (p.phase === 'first') { c.since = c.quote_accepted_at; waiting.push(c); }
    else if (p.advance && p.owed == null && ['completed', 'closed'].includes(c.status)) { c.since = c.updated_at; toRecord.push(c); }
  }
  return { verify, owed, toRecord, waiting };
}
// What came in: the latest confirmation of each payment that is still confirmed today.
function collected(rows) {
  const got = [];
  for (const c of rows) {
    const p = c.plan;
    // Older records confirmed before the event log existed fall back to the case's last change.
    if (c.payment_status === 'paid') { const at = eventAt(c, ['paid']) || c.updated_at; if (at) got.push({ c, at, amount: p.first, what: p.advance ? 'advance' : p.split ? 'first' : 'full' }); }
    if (c.balance_status === 'paid' && p.balance) { const at = eventAt(c, ['balance_paid']); if (at) got.push({ c, at, amount: p.balance, what: 'balance' }); }
  }
  return got;
}
const addUp = (list) => { const t = {}; for (const [cur, n] of list) t[cur || 'DOP'] = (t[cur || 'DOP'] || 0) + n; return t; };
// The lawyer's own figures for the Despacho: to verify, still to come in, and collected this month.
function moneyNow(rows, userId) {
  const mine = rows.filter((c) => c.quote_accepted_at && work.isMine(c, userId)), m = sortMoney(mine), month = monthOf(new Date().toISOString());
  const consults = all(`SELECT k.pay_status, k.status, COALESCE(k.paid_at, k.receipt_at, k.starts_at) AS at, COALESCE(kc.lawyer_id, u.lawyer_id) AS lawyer_id
     FROM consultations k JOIN users u ON u.id = k.user_id LEFT JOIN cases kc ON kc.id = k.case_id
     WHERE (k.pay_status = 'reported' AND k.status = 'requested') OR (k.pay_status = 'paid' AND (k.status <> 'cancelled' OR k.credited_case_id IS NOT NULL))`).filter((k) => work.isMine(k, userId));
  const paid = consults.filter((k) => k.pay_status === 'paid' && monthOf(k.at) === month).length;
  return {
    verify: m.verify.length + consults.filter((k) => k.pay_status === 'reported').length,
    due: addUp([...m.owed, ...m.waiting].map((c) => [c.quote_currency, c.plan.due])), dueN: m.owed.length + m.waiting.length,
    month: addUp([...collected(mine).filter((g) => monthOf(g.at) === month).map((g) => [g.c.quote_currency, g.amount]), ...(paid ? [['DOP', paid * firm.consultation.dop]] : [])]),
  };
}
r.get('/cobros', (req, res) => {
  const team = lawyers();
  const quien = team.length > 1 && req.query.quien !== 'todos' ? 'mios' : 'todos';
  const rows = loadCases().filter((c) => c.quote_accepted_at && (quien === 'todos' || work.isMine(c, req.user.id)));
  const receiptOf = (c) => get(
    `SELECT d.id, d.original_name, d.created_at FROM documents d JOIN users u ON u.id = d.uploader_id
      WHERE d.case_id = ? AND d.label = 'payment' AND u.role <> 'admin' AND d.removed_at IS NULL ORDER BY d.id DESC LIMIT 1`, c.id);
  const { verify, owed, toRecord, waiting } = sortMoney(rows);
  for (const c of verify) { c.receipt = receiptOf(c); c.since = (c.receipt && c.receipt.created_at) || c.updated_at; }
  // What the client said they transferred for this payment (Leo asks, src/leo-file.js), beside what is due
  for (const c of verify) {
    const f = get("SELECT value FROM case_facts WHERE case_id = ? AND key = '_paid_amount'", c.id);
    let t = null; try { t = f && JSON.parse(f.value); } catch (e) { t = null; }
    if (t && t.phase === c.plan.phase) c.told = { n: t.n, cur: t.cur, short: t.cur === c.quote_currency && t.n < c.plan.due ? c.plan.due - t.n : 0, other: t.cur !== c.quote_currency };
  }
  const mine = (k) => quien === 'todos' || work.isMine(k, req.user.id);
  const CONSULT_FROM = 'FROM consultations k JOIN users u ON u.id = k.user_id LEFT JOIN cases kc ON kc.id = k.case_id';
  const consults = all(
    `SELECT k.*, u.name AS client_name, COALESCE(kc.lawyer_id, u.lawyer_id) AS lawyer_id ${CONSULT_FROM}
      WHERE k.pay_status = 'reported' AND k.status = 'requested' ORDER BY k.receipt_at`).filter(mine);
  // Collected: the latest confirmation of each payment that is still confirmed today.
  const months = [monthOf(new Date().toISOString())];
  { const d = new Date(Date.parse(months[0] + '-15T12:00:00Z')); d.setUTCMonth(d.getUTCMonth() - 1); months.push(d.toISOString().slice(0, 7)); }
  const got = collected(rows);
  got.sort((a, c) => c.at.localeCompare(a.at));
  // Consultations by the day their payment was confirmed; older records have only the receipt or the appointment.
  const paidConsults = all(`SELECT COALESCE(k.paid_at, k.receipt_at, k.starts_at) AS at, COALESCE(kc.lawyer_id, u.lawyer_id) AS lawyer_id ${CONSULT_FROM}
     WHERE k.pay_status = 'paid' AND (k.status <> 'cancelled' OR k.credited_case_id IS NOT NULL)`).filter(mine);
  const totals = months.map((m) => {
    const t = {};
    for (const g of got) if (monthOf(g.at) === m) t[g.c.quote_currency || 'DOP'] = (t[g.c.quote_currency || 'DOP'] || 0) + g.amount;
    const k = paidConsults.filter((x) => monthOf(x.at) === m).length;
    return { m, t, consults: k };
  });
  // Invoices with an NCF that clients asked for (src/billing.js), with the payment each one is for.
  const billing = require('../billing');
  const invoices = billing.open().map((q) => {
    if (q.case_id) { const c = get('SELECT * FROM cases WHERE id = ?', q.case_id); q.rc = c && billing.caseReceipts(c).find((x) => x.part === q.part); q.svc = c && services.allById[c.service_id]; }
    else { const k = get('SELECT * FROM consultations WHERE id = ?', q.consultation_id); q.rc = k && billing.consultReceipt(k, firm.consultation.dop); }
    q.toCase = q.case_id || q.consult_case_id || null;
    return q;
  }).filter((q) => quien === 'todos' || !q.case_id || !q.lawyer_id || q.lawyer_id === req.user.id);
  const age = (iso) => daysSince(iso);
  const refunds = require('../consult-credit').owedBack().filter((k) => quien === 'todos' || work.isMine(k, req.user.id));
  res.render('admin/payments', { invoices, billing, refunds,
    title: res.locals.tr('Cobros', 'Payments'), verify: verify.sort((a, c) => a.since.localeCompare(c.since)), consults,
    owed: owed.sort((a, c) => a.since.localeCompare(c.since)), toRecord, waiting: waiting.sort((a, c) => a.since.localeCompare(c.since)),
    recent: got.slice(0, 15), totals, age, team, quien, consultPrice: firm.consultation.dop, ...viewHelpers(res),
  });
});

// An invoice a client asked for: upload it (it is shared on the case, as any firm document) or note it was sent
// another way. Either closes the request and tells the client, without details, that it is ready.
r.post('/facturas/:id', require('../cases').receiveFile, (req, res) => {
  const cases = require('../cases'), billing = require('../billing'), { notify } = require('../notify');
  if (!sec.csrfValid(req)) { cases.discardFile(req); return res.status(403).render('error', { title: '403', code: 403 }); }
  const q = billing.open().find((x) => x.id === Number(req.params.id));
  const toCase = q && (q.case_id || q.consult_case_id);
  if (!q || (req.file && !toCase) || (!req.file && req.body.sent !== '1')) {
    cases.discardFile(req);
    if (q && req.uploadError) res.flash('error', 'No se pudo recibir el archivo.', 'The file could not be accepted.');
    return res.redirect('/admin/cobros#facturas');
  }
  let docId = null;
  if (req.file) {
    const c = cases.loadCase(toCase);
    cases.addDocument(c, req.user, req.file, 'invoice');
    docId = get('SELECT id FROM documents WHERE case_id = ? ORDER BY id DESC LIMIT 1', c.id).id;
    cases.addEvent(c.id, 'shared', { body: Buffer.from(req.file.originalname, 'latin1').toString('utf8').slice(0, 200) });
  }
  billing.done(q.id, req.user.id, docId, now());
  const rc = q.case_id ? billing.caseReceipts(get('SELECT * FROM cases WHERE id = ?', q.case_id)).find((x) => x.part === q.part) : null;
  notify(q.client_email, 'invoice_sent', { ref: q.case_ref || 'C-' + q.consultation_id, path: '/portal/pagos' + (rc ? '#pago-' + rc.no : '') });
  res.flash('ok', req.file ? 'Factura enviada al cliente. Se le avisó.' : 'Anotado como enviada. Se le avisó al cliente.', req.file ? 'Invoice sent to the client. They were notified.' : 'Noted as sent. The client was notified.');
  res.redirect('/admin/cobros#facturas');
});

// The open Despacho asks every minute or so: conversations waiting, so the badge and the tab title stay current.
r.get('/pulso.json', (req, res) => {
  res.set('Cache-Control', 'no-store').json({ inbox: require('../inbox').inboxFor(req.user) });
});

const lawyers = () => all(`SELECT id, name, email FROM users WHERE role = 'admin' ORDER BY id`);
const { dayParam, timeParam, calendarFile, KINDS: DATE_KINDS } = require('../case-dates');

r.post('/plan/posponer', (req, res) => {
  const key = String(req.body.key || '').slice(0, 60);
  const today = todayDR();
  // "Traer a hoy": a task put off by mistake comes back at once.
  if (req.body.hoy === '1') {
    run('DELETE FROM task_snoozes WHERE user_id = ? AND key = ? AND until_day <> ?', req.user.id, key, work.NEVER);
    res.flash('ok', 'Listo: está otra vez en su plan de hoy.', 'Done: it is back in today’s plan.');
    return res.redirect('/admin#plan');
  }
  const t = work.allTasks(leoInput(req.user.id)).find((x) => x.key === key);
  if (t && work.canMove(t)) {
    // "No es una fecha del caso": a day read from the client's words that is nothing of the sort never comes back.
    const never = req.body.never === '1' && ['date', 'claim'].includes(t.kind);
    const until = never ? work.NEVER : work.addWorkdays(today, 1, offDays());
    run('INSERT INTO task_snoozes (user_id, key, until_day) VALUES (?,?,?) ON CONFLICT (user_id, key) DO UPDATE SET until_day = excluded.until_day', req.user.id, key, until);
    if (never) res.flash('ok', t.kind === 'claim' ? 'Listo: Leo no vuelve a avisarle de ese plazo.' : 'Listo: Leo no vuelve a preguntarle por ese día.', t.kind === 'claim' ? 'Done: Leo will not warn you about that time limit again.' : 'Done: Leo will not ask about that day again.');
    else res.flash('ok', 'Listo: Leo se lo vuelve a poner en su próximo día de trabajo.', 'Done: Leo will put it back on your next working day.');
  }
  res.redirect('/admin#plan');
});

const AHEAD_DAYS = 30;
const FIXED = ['call', 'case_date', 'rem'];   // what happens on that day, not Leo's to-do list
const toMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
// Two things at the same hour: a consultation over a hearing, two hearings. Reminders are notes, not appointments.
function markClashes(list) {
  const at = list.filter((t) => t.time && !t.done && (t.kind === 'call' || t.kind === 'case_date'));
  for (const t of at) t.clash = at.some((o) => o !== t && toMin(o.time) < toMin(t.time) + t.mins && toMin(t.time) < toMin(o.time) + o.mins);
}

// One item of the agenda as a file for the lawyer's own calendar: what kind, when and where, never the client or the
// words of a reminder, since calendars sync through outside services.
r.get('/agenda/evento.ics', (req, res) => {
  const key = String(req.query.k || ''), tr = res.locals.tr;
  const t = /^(rem|call|cdate):\d+$/.test(key) && work.allTasks(leoInput(req.user.id)).find((x) => x.key === key);
  if (!t) return res.status(404).render('error', { title: '404', code: 404 });
  const d = t.kind === 'case_date' ? get('SELECT kind, place FROM case_dates WHERE id = ?', Number(key.slice(6))) : null, k = d && (DATE_KINDS[d.kind] || DATE_KINDS.otro);
  res.set({ 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': `attachment; filename="agenda-juris-${key.replace(':', '-')}.ics"`, 'Cache-Control': 'private, no-store' });
  res.send(calendarFile({ uid: 'agenda-' + key.replace(':', '-'), name: k ? tr(k.es, k.en) : t.kind === 'call' ? tr('Consulta', 'Consultation') : tr('Recordatorio', 'Reminder'),
    on_date: t.due, at_time: t.time, mins: t.mins || 30, alarm: k ? 120 : 30, place: d && d.place, say: tr('Los detalles están en su agenda: ', 'The details are in your calendar: '),
    url: `${require('../notify').BASE_URL}/admin/agenda?dia=${t.due}#dia` }));
});

r.get('/agenda', (req, res) => {
  const today = todayDR();
  const mes = dayParam(String(req.query.mes || '') + '-01') ? String(req.query.mes) : (dayParam(req.query.dia) || today).slice(0, 7);
  const sel = dayParam(req.query.dia) || (mes === today.slice(0, 7) ? today : mes + '-01');
  const first = mes + '-01';
  const lead = (new Date(first + 'T12:00:00Z').getUTCDay() + 6) % 7; // weeks start on Monday
  const start = work.addDays(first, -lead);
  const cells = Array.from({ length: 42 }, (x, i) => work.addDays(start, i));
  const weeks = cells.slice(35).some((d) => d.slice(0, 7) === mes) ? 6 : 5;
  const grid = cells.slice(0, weeks * 7);
  const input = leoInput(req.user.id);
  const until = work.addDays(today, AHEAD_DAYS);
  const lo = grid[0] < today ? grid[0] : today, hi = grid[grid.length - 1] > until ? grid[grid.length - 1] : until;
  const days = work.calendar(input, lo, hi);
  // A paid consultation still to confirm also shows on its own day and hour: that time is not free.
  for (const k of input.consultations) {
    if (k.status !== 'requested' || k.pay_status === 'due' || (k.case_id && !input.cases.some((c) => c.id === k.case_id && work.isMine(c, req.user.id)))) continue;
    const at = new Date(Date.parse(k.starts_at) + firm.utcOffsetHours * 3600e3).toISOString(), d = at.slice(0, 10);
    if (d < today || d > hi) continue;
    (days[d] = days[d] || []).push({ key: 'ask:' + k.id, kind: 'call', icon: '📅', title: { es: 'Consulta por confirmar', en: 'Consultation to confirm' }, who: k.client_name, href: '/admin/consultas#k-' + k.id,
      due: d, time: at.slice(11, 16), timed: true, mins: firm.consultation.minutes });
  }
  // The lawyer's own reminders, done ones included, so the calendar shows what was noted.
  for (const x of all(`SELECT r.*, c.ref AS case_ref, u.name AS client_name FROM reminders r LEFT JOIN cases c ON c.id = r.case_id LEFT JOIN users u ON u.id = c.user_id
      WHERE r.user_id = ? AND r.done_at IS NOT NULL AND r.due_on BETWEEN ? AND ?`, req.user.id, grid[0], grid[grid.length - 1])) {
    (days[x.due_on] = days[x.due_on] || []).push({ key: 'rem:' + x.id, kind: 'rem', icon: '✅', title: { es: x.text, en: x.text }, who: x.case_ref ? `${x.client_name} · ${x.case_ref}` : '', time: x.at_time, reminderId: x.id, done: true, href: x.case_id ? '/admin/casos/' + x.case_id : '' });
  }
  for (const d of Object.keys(days)) {
    days[d].sort((a, c) => (a.time || '99').localeCompare(c.time || '99'));
    markClashes(days[d]);
  }
  // What has a day of its own in the next weeks: hearings, signings, consultations and the lawyer's reminders.
  const ahead = Object.keys(days).filter((d) => d > today && d <= until).sort().flatMap((d) => days[d].filter((t) => (FIXED.includes(t.kind) || t.kind === 'claim') && !t.done).map((t) => ({ ...t, day: d })));
  const blocked = { ...Object.fromEntries([...offDays()].map((d) => [d, res.locals.tr('feriado oficial', 'public holiday')])),
    ...Object.fromEntries(all('SELECT date, note FROM blocked_days WHERE date BETWEEN ? AND ?', grid[0], grid[grid.length - 1]).map((x) => [x.date, x.note || ''])) };
  const ownBlock = Boolean(get('SELECT 1 AS x FROM blocked_days WHERE date = ?', sel));
  const fechas = require('../../config/fechas').FECHAS;
  const myCases = loadCases().filter((c) => work.isMine(c, req.user.id) && c.turn !== 'done').sort((a, c) => a.client_name.localeCompare(c.client_name));
  res.render('admin/agenda', {
    title: res.locals.tr('Agenda', 'Calendar'), today, mes, sel, grid, days, blocked, fechas, myCases, FIXED, ahead, aheadDays: AHEAD_DAYS, ownBlock,
    prev: work.addDays(first, -1).slice(0, 7), next: work.addDays(first, 32).slice(0, 7),
    isWorkday: (d) => work.isWorkday(d, new Set(Object.keys(blocked))),
  });
});

r.post('/recordatorios', (req, res) => {
  const due = dayParam(req.body.due_on), text = String(req.body.text || '').trim().slice(0, 200);
  const caseId = Number(req.body.case_id) || null;
  const back2 = String(req.body.back || '').startsWith('/admin') ? String(req.body.back).slice(0, 200) : '/admin/agenda';
  if (!due || !text) { res.flash('error', 'Escriba qué hay que hacer y elija el día.', 'Write what needs doing and choose the day.'); return res.redirect(back2); }
  if (caseId && !get('SELECT id FROM cases WHERE id = ?', caseId)) return res.redirect(back2);
  const time = timeParam(req.body.at_time);
  run('INSERT INTO reminders (user_id, case_id, due_on, at_time, text, created_at) VALUES (?,?,?,?,?,?)', req.user.id, caseId, due, time, text, now());
  noted(res, due, time);
  res.redirect(agendaDay(back2, due));
});

// What the lawyer reads after noting or moving a reminder: exactly what will happen with that day and hour.
function noted(res, due, time) {
  const dmy = due.split('-').reverse().join('/'), today = todayDR();
  const left = time ? (Date.parse(`${due}T${time}:00Z`) - firm.utcOffsetHours * 3600e3 - Date.now()) / 60e3 : null;
  if (due < today) return res.flash('warn', `Anotado para el ${dmy}, un día que ya pasó: queda como pendiente en su plan de hoy.`, `Noted for ${due}, a day that has passed: it stays to do in today's plan.`);
  if (left != null && left <= 0) return res.flash('warn', `Anotado. Las ${clock(time, 'es')} de hoy ya pasaron: queda como pendiente en su plan.`, `Noted. ${clock(time, 'en')} today has passed: it stays to do in your plan.`);
  const mail = left == null ? ['.', '.'] : left > 30 ? [' y le avisa por correo media hora antes.', ' and emails you half an hour before.'] : [' y le avisa por correo en unos minutos.', ' and emails you in a few minutes.'];
  res.flash('ok', `Anotado para ${due === today ? 'hoy' : 'el ' + dmy}${time ? ' a las ' + clock(time, 'es') : ''}. Leo se lo pone en su plan${mail[0]}`, `Noted for ${due === today ? 'today' : due}${time ? ' at ' + clock(time, 'en') : ''}. Leo puts it in your plan${mail[1]}`);
}
// From the agenda, the lawyer lands on the day the reminder is on.
const agendaDay = (to, day) => (to.startsWith('/admin/agenda') ? `/admin/agenda?dia=${day}#dia` : to);

r.post('/recordatorios/:id/:what', (req, res) => {
  const x = get('SELECT * FROM reminders WHERE id = ? AND user_id = ?', Number(req.params.id), req.user.id);
  const back2 = String(req.body.back || '').startsWith('/admin') ? String(req.body.back).slice(0, 200) : '/admin#plan';
  if (!x) return res.redirect(back2);
  if (req.params.what === 'hecho') run('UPDATE reminders SET done_at = ? WHERE id = ?', now(), x.id);
  else if (req.params.what === 'reabrir') run('UPDATE reminders SET done_at = NULL WHERE id = ?', x.id);
  else if (req.params.what === 'borrar') run('DELETE FROM reminders WHERE id = ?', x.id);
  else if (req.params.what === 'cambiar' && !x.done_at) {
    const due = dayParam(req.body.due_on), time = timeParam(req.body.at_time), text = String(req.body.text || '').trim().slice(0, 200);
    if (!due || !text) res.flash('error', 'No se cambió: escriba qué hay que hacer y elija el día.', 'Not changed: write what needs doing and choose the day.');
    else {
      // A new day or hour is notified again, unless that hour is already behind.
      const moved = due !== x.due_on || time !== x.at_time;
      const behind = time && Date.parse(`${due}T${time}:00Z`) - firm.utcOffsetHours * 3600e3 <= Date.now();
      run('UPDATE reminders SET due_on = ?, at_time = ?, text = ?, notified_at = ? WHERE id = ?', due, time, text, moved ? (behind ? now() : null) : x.notified_at, x.id);
      if (moved) noted(res, due, time); else res.flash('ok', 'Recordatorio cambiado.', 'Reminder changed.');
      return res.redirect(agendaDay(back2, due));
    }
  }
  res.redirect(back2);
});

r.post('/casos/:id/responsable', (req, res, next) => {
  const c = get('SELECT id FROM cases WHERE id = ?', Number(req.params.id));
  if (!c) return next();
  const to = Number(req.body.lawyer_id) || null;
  if (to && !lawyers().some((l) => l.id === to)) return res.redirect(`/admin/casos/${c.id}`);
  run('UPDATE cases SET lawyer_id = ? WHERE id = ?', to, c.id);
  res.flash('ok', 'Responsable cambiado. Leo lo pone en el plan de esa persona.', 'Owner changed. Leo puts it in that person’s plan.');
  res.redirect(`/admin/casos/${c.id}`);
});

// How long clients waited for the firm's answer, over the last 30 days: from the first unanswered client message
// to the firm's next message on that case. For the firm only; clients are never promised a reply time.
function replyTimes(days = 30) {
  const since = new Date(Date.now() - days * 864e5).toISOString();
  const rows = all(`SELECT m.case_id, m.created_at, u.role FROM messages m JOIN users u ON u.id = m.author_id
    WHERE m.case_id IN (SELECT DISTINCT case_id FROM messages WHERE created_at >= ?) ORDER BY m.case_id, m.id`, since);
  const waits = [];
  let cur = null, from = null;
  for (const m of rows) {
    if (m.case_id !== cur) { cur = m.case_id; from = null; }
    if (m.role !== 'admin') { if (!from) from = m.created_at; }
    else if (from) { if (from >= since) waits.push(Date.parse(m.created_at) - Date.parse(from)); from = null; }
  }
  waits.sort((a, c) => a - c);
  return { n: waits.length, median: waits.length ? waits[Math.floor((waits.length - 1) / 2)] : null };
}
const hoursText = (ms, tr) => (ms < 3600e3 ? tr(`${Math.max(1, Math.round(ms / 60e3))} min`, `${Math.max(1, Math.round(ms / 60e3))} min`)
  : ms < 48 * 3600e3 ? tr(`${Math.round(ms / 3600e3)} h`, `${Math.round(ms / 3600e3)} h`) : tr(`${Math.round(ms / 864e5)} días`, `${Math.round(ms / 864e5)} days`));

// ---------- dashboard ----------
r.get('/', (req, res) => {
  const rows = loadCases();
  const counts = {};
  for (const c of rows) counts[c.status] = (counts[c.status] || 0) + 1;
  const consultations = all(
    `SELECT k.*, u.name AS client_name, u.email AS client_email, u.phone AS client_phone
       FROM consultations k JOIN users u ON u.id = k.user_id
      WHERE k.status IN ('requested','confirmed') AND k.starts_at > ? ORDER BY k.starts_at LIMIT 10`,
    new Date(Date.now() - 3600e3).toISOString()
  );
  // Her own cases and the ones nobody has yet, like the plan. The office summary beside it counts the whole firm.
  const own = rows.filter((c) => work.isMine(c, req.user.id));
  const of = (step) => own.filter((c) => c.step === step).sort(byOldest);
  const groups = ['pay', 'reply', 'price'].map((step) => ({ step, rows: of(step) })).filter((g) => g.rows.length);
  const news = own.filter((c) => c.news).sort(byRecent);
  const theirs = own.filter((c) => c.turn === 'client');
  const team = lawyers();
  const plan = todayPlan(req.user.id, rows);
  res.render('admin/dashboard', {
    backupDue: require('../backup').due(),
    leoUnseen: require('../leo-chats').unseenCount(),
    mail: require('../notify').mailStatus(),
    title: res.locals.tr('Despacho', 'Firm office'), plan, team, moneyNow: moneyNow(rows, req.user.id), canMove: work.canMove,
    replies: (() => { const t = replyTimes(); return { n: t.n, median: t.median == null ? null : hoursText(t.median, res.locals.tr) }; })(),
    waitingNow: conversations(req.user.id).filter((x) => x.waiting && x.mine).length,
    today: todayDR(), counts, consultations, ...viewHelpers(res),
    funnel: {
      started: rows.length,
      accepted: rows.filter((c) => c.quote_accepted_at).length,
      first_paid: rows.filter((c) => c.payment_status === 'paid').length,
      finished: rows.filter((c) => c.status === 'completed').length,
      settled: rows.filter((c) => c.status === 'completed' && require('../pay').plan(c).phase === 'done').length,
    },
    owed: rows.filter((c) => require('../pay').owes(c)).length,
    groups, news,
    work: of('work'), outside: of('outside'),
    mine: own.filter(VIEWS.mio.test).length, theirs: theirs.length,
    quiet: theirs.filter((c) => c.quiet).sort(byOldest),
    waitingBy: ['hire', 'payment', 'sign', 'answer', 'docs'].map((step) => ({ step, n: theirs.filter((c) => c.step === step).length })).filter((x) => x.n),
    // Kept for anything that still reads the old shape.
    attention: rows.filter((c) => c.unread_admin > 0 || c.status === 'received' || c.payment_status === 'reported' || c.balance_status === 'reported').sort(byRecent).slice(0, 25),
    clients: get(`SELECT COUNT(*) AS n FROM users WHERE role = 'client'`).n,
    misses: all('SELECT q, n, last_at FROM search_misses ORDER BY n DESC, last_at DESC LIMIT 12'),
    others: rows.filter((c) => c.service_id === 'otro').length,
  });
});

// Copia de seguridad (src/backup.js): the whole database and every document in one ZIP, downloaded by a lawyer.
// Probar el correo: what is set up for sending (never the password) and a button that sends a test to the lawyer.
r.get('/correo', (req, res) => {
  const n = require('../notify');
  res.render('admin/mail', { title: res.locals.tr('Probar el correo', 'Test email'), mail: n.mailStatus(), pass: Boolean(process.env.SMTP_PASS), result: null,
    smtp: { host: process.env.SMTP_HOST || '', port: process.env.SMTP_PORT || '', user: process.env.SMTP_USER || '', from: process.env.MAIL_FROM || '' }, ...viewHelpers(res) });
});
r.post('/correo/probar', async (req, res, next) => {
  try {
    const n = require('../notify');
    const result = await n.sendTest(req.user.email);
    res.render('admin/mail', { title: res.locals.tr('Probar el correo', 'Test email'), mail: n.mailStatus(), pass: Boolean(process.env.SMTP_PASS), result, to: req.user.email, smtp: { ...result.settings, from: process.env.MAIL_FROM || '' }, ...viewHelpers(res) });
  } catch (e) { next(e); }
});
r.get('/respaldo', (req, res) => {
  const b = require('../backup');
  res.render('admin/backup', { title: res.locals.tr('Copia de seguridad', 'Backup'), size: b.size(), last: b.last(), history: b.history(), due: b.due(), remindDays: b.REMIND_DAYS, ...viewHelpers(res) });
});
r.post('/respaldo/descargar', async (req, res, next) => {
  const b = require('../backup');
  if (b.size().tooBig) { res.flash('error', 'La copia pasa de 3.5 GB: descárguela desde el servidor.', 'The backup is over 3.5 GB: download it from the server.'); return res.redirect('/admin/respaldo'); }
  const day = todayDR();
  res.set({ 'Content-Type': 'application/zip', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.attachment(`juris-copia-${day}.zip`);
  try { await b.write(res, req.user, require('../../config/firm').name); res.end(); } catch (e) { if (!res.headersSent) return next(e); res.destroy(e); }
});

// Estadísticas (src/site-stats.js): visitors, pages, sources, speed and the firm's key numbers over time,
// for the last 7, 30, 90 or 365 days against the period before; the daily numbers download as CSV.
const STAT_DAYS = [7, 30, 90, 365];
const STAT_TABS = ['resumen', 'visitantes', 'comportamiento', 'perfiles', 'leo', 'servicios', 'casos', 'buscadores', 'velocidad'];
// Helpers shared by the Estadísticas tabs (views/admin/stats*.ejs).
function statHelpers(res) {
  const { tr, lang } = res.locals;
  const loc = lang === 'es' ? 'es-DO' : lang === 'de' ? 'de-DE' : 'en-US';
  const nf = require('../i18n').numberFormat(loc), df = require('../i18n').dateFormat(loc, { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const mf = require('../i18n').dateFormat(loc, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const chart = require('../mini-chart');
  return {
    N: (n) => nf.format(Number(n || 0)),
    dayText: (d) => df.format(new Date(d.slice(0, 10) + 'T12:00:00Z')),
    longDate: (d) => require('../i18n').dateFormat(loc, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(d.slice(0, 10) + 'T12:00:00Z')),
    cases: (n) => nf.format(n) + ' ' + (n === 1 ? tr('caso', 'case') : tr('casos', 'cases')),
    monthName: (m) => mf.format(new Date(m + '-15T12:00:00Z')),
    page: (p) => require('../page-names').nameOf(p, res.locals.L),
    src: (s) => require('../came-from').nameOf(s, tr),
    loc,
    list: (rows, name) => { const max = Math.max(1, ...rows.map((r) => r.n)); return rows.map((r) => ({ ...r, name: name(r.key), bar: chart.share(r.n / max) })); },
    // A duration in days, shown in hours when under a day.
    days: (d) => (d == null ? '–' : d < 1 ? tr(`${Math.max(1, Math.round(d * 24))} h`, `${Math.max(1, Math.round(d * 24))} h`) : tr(`${Math.round(d)} ${Math.round(d) === 1 ? 'día' : 'días'}`, `${Math.round(d)} ${Math.round(d) === 1 ? 'day' : 'days'}`)),
    hours: (ms) => hoursText(ms, tr),
  };
}
r.get('/estadisticas', (req, res) => {
  const days = STAT_DAYS.includes(Number(req.query.dias)) ? Number(req.query.dias) : 30;
  const ver = STAT_TABS.includes(req.query.ver) ? req.query.ver : 'resumen';
  const st = require('../site-stats'), tr = res.locals.tr;
  const t = ver === 'resumen' ? replyTimes(days) : { median: null, n: 0 };
  const tabs = [['resumen', '📈', tr('Resumen', 'Overview')], ['visitantes', '👥', tr('Visitantes', 'Visitors')], ['comportamiento', '🧭', tr('Comportamiento', 'Behaviour')], ['perfiles', '🪪', tr('Perfiles', 'Profiles')], ['leo', '🦉', 'Leo'], ['servicios', '⚖️', tr('Servicios', 'Services')],
    ['casos', '📂', tr('Casos', 'Cases')], ['buscadores', '🔎', tr('Buscadores e IA', 'Search and AI')], ['velocidad', '⚡', tr('Velocidad', 'Speed')]];
  res.render('admin/stats', {
    title: tr('Estadísticas', 'Statistics'), rep: st.report(days), periods: STAT_DAYS, ver, tabs,
    chart: require('../mini-chart'), S: statHelpers(res),
    reply: t.median == null ? null : hoursText(t.median, tr), replyN: t.n,
    live: ver === 'resumen' ? st.liveNow() : null, ld: ['resumen', 'buscadores'].includes(ver) ? require('../site-insights').leads(days) : null, ai: ver === 'buscadores' ? require('../site-insights').fromAI(days) : null, goals: ver === 'resumen' ? st.goals() : null,
    beh: ['visitantes', 'comportamiento'].includes(ver) ? require('../site-insights').behaviour(days) : null, lt: ver === 'leo' ? require('../site-insights').leoTopics(days) : null,
    svc: ver === 'servicios' ? st.services(days) : null, cr: ver === 'casos' ? st.casesReport(days) : null, rob: ver === 'buscadores' ? st.robots(days) : null, vpr: ver === 'perfiles' ? require('../visitor-profiles').report(days, require('../visitor-profiles').WHO.includes(req.query.quienes) ? req.query.quienes : 'todos') : null,
    ...viewHelpers(res),
  });
});
// Watching one recording of a public page (src/replays.js, public/js/replay-play.js).
r.get('/estadisticas/grabacion/:id.json', (req, res, next) => {
  const rp = require('../replays').one(Number(req.params.id));
  if (!rp) return next();
  res.set('Cache-Control', 'no-store').json({ id: rp.id, page: rp.page, lang: rp.lang || 'es', w: rp.w, h: rp.h, ms: rp.ms, events: rp.events });
});
r.get('/estadisticas/grabacion/:id', (req, res, next) => {
  const rp = require('../replays').one(Number(req.params.id));
  if (!rp) return next();
  delete rp.events;
  res.render('admin/replay', { title: res.locals.tr('Grabación', 'Recording'), rp, ...viewHelpers(res) });
});
// One visitor profile's visits (src/visitor-profiles.js).
// A client asked for their visit history to be deleted.
r.post('/clientes/:id/historial-visitas/borrar', (req, res) => {
  const id = Number(req.params.id);
  require('../visitor-profiles').forgetUser(id);
  res.flash('ok', 'Historial de visitas borrado.', 'Visit history deleted.');
  res.redirect('/admin/clientes/' + id);
});
r.get('/estadisticas/perfil/:id', (req, res, next) => {
  const t = require('../visitor-profiles').timeline(Number(req.params.id));
  if (!t) return next();
  const recs = require('../replays').forProfile(t.profile.id);
  res.render('admin/stat-profile', { title: res.locals.tr('Perfil de visitas', 'Visit profile'), t, recs, S: statHelpers(res), ...viewHelpers(res) });
});
r.post('/estadisticas/metas', (req, res) => {
  const st = require('../site-stats');
  st.setGoals(st.goals().month, req.body || {}, req.user.id);
  res.flash('ok', 'Metas guardadas.', 'Goals saved.');
  res.redirect('/admin/estadisticas#metas');
});
r.get('/estadisticas.csv', (req, res) => {
  const days = STAT_DAYS.includes(Number(req.query.dias)) ? Number(req.query.dias) : 30;
  res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="estadisticas-${todayDR()}-${days}d.csv"`, 'Cache-Control': 'no-store' });
  res.send(require('../site-stats').csv(days));
});

// Embudo por servicio (src/funnel-stats.js): visits, intakes opened, cases sent, documents, hired and paid,
// per service and per language, for the last 7, 30 or 90 days.
r.get('/embudo', (req, res) => {
  const days = [7, 30, 90].includes(Number(req.query.dias)) ? Number(req.query.dias) : 30;
  res.render('admin/funnel', { title: res.locals.tr('Embudo por servicio', 'Funnel by service'), rep: require('../funnel-stats').report(days), sources: require('../came-from').report(require('../funnel-stats').since(days)), S: statHelpers(res), services, ...viewHelpers(res) });
});

// A search box that takes a phone number the way people write it: "(809) 555-1000", "+1 809 555 1000" and
// "8095551000" find the same client; anything else is matched word by word, accent-blind, against `hay`.
const digitsOf = (s) => String(s || '').replace(/\D/g, '');
function finder(q) {
  const words = norm(q).split(/\s+/).filter(Boolean);
  let num = /^[\d\s().+-]+$/.test(q) ? digitsOf(q) : '';
  if (num.length === 11 && num[0] === '1') num = num.slice(1);
  return (hay, phone) => words.every((w) => hay.includes(w)) || (num.length >= 4 && digitsOf(phone).includes(num));
}

// ---------- messages: every conversation in one place ----------
// The lawyer's inbox. A conversation is a case's thread; it "waits" while the last word is the client's.
// Opening one shows the thread with its reply box beside the list (on a phone, instead of it).
function conversations(userId) {
  const rows = all(
    `SELECT c.id, c.ref, c.service_id, c.status, c.lawyer_id, c.user_id, c.unread_admin, c.msg_settled_id,
            u.name AS client_name, u.email AS client_email, u.phone AS client_phone, u.lang AS client_lang,
            m.id AS last_id, m.body AS last_body, m.created_at AS last_at, m.doc_id AS last_doc, m.author_id AS last_author, au.role AS last_role,
            (SELECT COUNT(*) FROM messages x WHERE x.case_id = c.id) AS n_msgs,
            (SELECT MIN(y.created_at) FROM messages y JOIN users yu ON yu.id = y.author_id
              WHERE y.case_id = c.id AND yu.role <> 'admin'
                AND y.id > MAX(COALESCE(c.msg_settled_id, 0), COALESCE((SELECT MAX(z.id) FROM messages z JOIN users zu ON zu.id = z.author_id WHERE z.case_id = c.id AND zu.role = 'admin'), 0))) AS waiting_since,
            (SELECT COUNT(*) FROM messages y JOIN users yu ON yu.id = y.author_id
              WHERE y.case_id = c.id AND yu.role <> 'admin'
                AND y.id > MAX(COALESCE(c.msg_settled_id, 0), COALESCE((SELECT MAX(z.id) FROM messages z JOIN users zu ON zu.id = z.author_id WHERE z.case_id = c.id AND zu.role = 'admin'), 0))) AS n_waiting
       FROM cases c JOIN users u ON u.id = c.user_id
       JOIN messages m ON m.id = (SELECT MAX(x.id) FROM messages x WHERE x.case_id = c.id)
       JOIN users au ON au.id = m.author_id
      ORDER BY m.id DESC`
  );
  for (const x of rows) {
    const s = services.allById[x.service_id];
    x.service = s || null;
    x.waiting = x.last_role !== 'admin' && !(x.msg_settled_id >= x.last_id);
    x.mine = work.isMine(x, userId);
    x.days = x.waiting ? daysSince(x.waiting_since || x.last_at) : daysSince(x.last_at);
    x.hay = norm([x.ref, x.client_name, x.client_email, x.client_phone, s ? s.name.es : x.service_id, s ? s.name.en : '', x.last_body].join(' '));
  }
  return rows;
}

r.get('/mensajes', (req, res) => {
  const { tr } = res.locals;
  const team = lawyers();
  // "Toda la firma" stays chosen while going from one conversation to the next, after sending too.
  const asked = ['mios', 'todos'].includes(req.query.quien) ? req.query.quien : '';
  if (asked) res.cookie('inbox_quien', asked, sec.cookieOpts({ path: '/admin' }));
  const quien = team.length > 1 && (asked || (req.cookies && req.cookies.inbox_quien)) !== 'todos' ? 'mios' : 'todos';
  const ver = req.query.ver === 'todas' ? 'todas' : 'esperan';
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '';
  const every = conversations(req.user.id);
  const scoped = every.filter((x) => quien === 'todos' || x.mine);
  // Waiting ones: the one that has waited longest first. All: newest first.
  const waiting = scoped.filter((x) => x.waiting).sort((a, c) => (a.waiting_since || a.last_at).localeCompare(c.waiting_since || c.last_at));
  let rows = ver === 'esperan' && !q ? waiting : scoped;
  // Clients with a case and no messages yet, when searching: the lawyer can write first.
  let fresh = [];
  if (q) {
    const hit = finder(q), n = norm(q);
    // Any message of the conversation counts, not only the last one; the one found is shown in the list.
    const said = new Map();
    if (n.length >= 3) for (const m of all('SELECT case_id, body FROM messages WHERE doc_id IS NULL ORDER BY id DESC')) if (!said.has(m.case_id) && norm(m.body).includes(n)) said.set(m.case_id, m.body);
    rows = rows.filter((x) => { x.found = said.get(x.id); return x.found || hit(x.hay, x.client_phone); });
    const has = new Set(every.map((x) => x.id));
    fresh = loadCases().filter((c) => !has.has(c.id) && (quien === 'todos' || work.isMine(c, req.user.id)) && hit(c.hay, c.client_phone)).sort(byRecent).slice(0, 8);
  }
  const selId = Number(req.query.c) || 0;
  let sel = null;
  if (selId) {
    sel = require('../cases').loadCase(selId);
    if (!sel) return res.redirect('/admin/mensajes');
    sel.conv = every.find((x) => x.id === selId) || null;
    sel.service = services.allById[sel.service_id] || null;
    sel.firm_note = get('SELECT firm_note FROM users WHERE id = ?', sel.user_id).firm_note;
    require('../cases').markSeen(sel, req.user);
  }
  const link = (extra = {}) => '/admin/mensajes' + toQuery({ ver: ver === 'todas' ? 'todas' : '', q, ...extra });
  const at = q ? norm(q) : '';
  res.render('admin/messages', {
    title: tr('Mensajes', 'Messages'), rows, fresh, sel, ver, quien, q, team, link,
    nWaiting: waiting.length, nAll: scoped.length,
    // After answering one, the next person who waits, so the lawyer can go down the list without going back.
    nextWaiting: sel ? waiting.find((x) => x.id !== sel.id) || null : null,
    agoDays: (d) => (d === 0 ? tr('hoy', 'today') : d === 1 ? tr('ayer', 'yesterday') : tr(`hace ${d} días`, `${d} days ago`)),
    svc: (x) => (x.service ? res.locals.L(x.service.name) : x.service_id),
    // The line under the name: what was found, or the last message (a voice note says so).
    preview: (x) => {
      if (x.found) { const i = Math.max(0, norm(x.found).indexOf(at) - 40); return (i ? '…' : '') + x.found.slice(i, i + 160); }
      const who = x.last_role !== 'admin' ? '' : x.last_author === req.user.id ? tr('Usted: ', 'You: ') : 'Juris: ';
      return who + (x.last_doc ? tr('Nota de voz', 'Voice note') + ' · ' + x.last_body.replace(/^🎤\s*/, '') : x.last_body.slice(0, 160));
    },
    base: sel ? `/admin/casos/${sel.id}` : '',
    backTo: 'mensajes',
  });
});

// "No necesita respuesta": the client's last word was a thank-you or similar. It stops waiting until they write again.
r.post('/mensajes/:id/resuelto', (req, res, next) => {
  const c = get('SELECT id FROM cases WHERE id = ?', Number(req.params.id));
  if (!c) return next();
  const last = get('SELECT MAX(id) AS id FROM messages WHERE case_id = ?', c.id).id;
  if (last) run('UPDATE cases SET msg_settled_id = ? WHERE id = ?', last, c.id);
  res.flash('ok', 'Listo: esta conversación ya no espera respuesta. Si el cliente vuelve a escribir, aparece de nuevo.', 'Done: this conversation no longer waits for a reply. If the client writes again, it shows up again.');
  res.redirect(req.body.back === 'caso' ? '/admin/casos/' + c.id : `/admin/mensajes?c=${c.id}#mensajes`);   // there: the next one who waits
});

// ---------- video check ----------
// One click checks this device's camera and microphone, the network lookup (STUN) and, when the firm's relay is
// set up (TURN_URL, see src/calls.js), that data really passes through it.
r.get('/prueba-video', (req, res) => {
  const calls = require('../calls');
  res.set('Cache-Control', 'no-store');
  res.render('admin/video-test', { title: res.locals.tr('Probar videollamadas', 'Test video calls'), ice: JSON.stringify(calls.iceServers(req.user)), relay: !!(process.env.TURN_URL || process.env.ICE_SERVERS) });
});

// ---------- saved replies ----------
const REPLY_LANGS = ['es', 'en', 'de'];
r.get('/respuestas', (req, res) => {
  res.render('admin/replies', { title: res.locals.tr('Mis respuestas', 'My replies'), REPLY_LANGS });
});
r.post('/respuestas', (req, res) => {
  const body = String(req.body.body || '').trim().slice(0, 1000);
  const lang = REPLY_LANGS.includes(req.body.lang) ? req.body.lang : null;
  if (!body) res.flash('error', 'Escriba el texto de la respuesta.', 'Write the reply text.');
  else if (get('SELECT 1 AS x FROM saved_replies WHERE user_id = ? AND body = ?', req.user.id, body)) res.flash('ok', 'Esa respuesta ya estaba guardada.', 'That reply was already saved.');
  else if (get('SELECT COUNT(*) AS n FROM saved_replies WHERE user_id = ?', req.user.id).n >= 30) res.flash('error', 'Ya tiene 30 respuestas. Borre una para añadir otra.', 'You already have 30 replies. Delete one to add another.');
  else {
    run('INSERT INTO saved_replies (user_id, lang, body, created_at) VALUES (?,?,?,?)', req.user.id, lang, body, now());
    res.flash('ok', 'Respuesta guardada. Aparece bajo cada casilla de mensaje.', 'Reply saved. It shows under every message box.');
  }
  res.redirect('/admin/respuestas');
});
r.post('/respuestas/:id', (req, res) => {
  const body = String(req.body.body || '').trim().slice(0, 1000);
  if (!body) res.flash('error', 'La respuesta no puede quedar vacía. No se cambió nada.', 'The reply cannot be empty. Nothing was changed.');
  else if (run('UPDATE saved_replies SET body = ?, lang = ? WHERE id = ? AND user_id = ?', body, REPLY_LANGS.includes(req.body.lang) ? req.body.lang : null, Number(req.params.id), req.user.id).changes) res.flash('ok', 'Respuesta cambiada.', 'Reply changed.');
  res.redirect('/admin/respuestas');
});
r.post('/respuestas/:id/borrar', (req, res) => {
  run('DELETE FROM saved_replies WHERE id = ? AND user_id = ?', Number(req.params.id), req.user.id);
  res.flash('ok', 'Respuesta borrada.', 'Reply deleted.');
  res.redirect('/admin/respuestas');
});

// ---------- clients ----------
const CLIENT_SORTS = { __proto__: null,
  pendiente: b('Con algo pendiente de usted primero', 'With something waiting on you first'),
  nombre: b('Nombre (A–Z)', 'Name (A–Z)'),
  reciente: b('Actividad más reciente', 'Latest activity'),
  nuevo: b('Clientes más nuevos', 'Newest clients'),
};
r.get('/clientes', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '';
  const cookieSort = req.cookies && req.cookies.ux5_clientes;
  const orden = CLIENT_SORTS[req.query.orden] ? req.query.orden : CLIENT_SORTS[cookieSort] ? cookieSort : 'pendiente';
  if (CLIENT_SORTS[req.query.orden]) res.cookie('ux5_clientes', orden, sec.cookieOpts({ path: '/admin', maxAge: 90 * 864e5 }));
  const users = all(
    `SELECT u.*, (SELECT GROUP_CONCAT(a.name || ' (' || a.relation || ', ' || a.contact || ')', '; ') FROM authorized_contacts a WHERE a.user_id = u.id) AS authorized
       FROM users u WHERE u.role = 'client'`
  );
  const byUser = new Map();
  for (const c of loadCases().sort(byPriority)) byUser.set(c.user_id, (byUser.get(c.user_id) || []).concat(c));
  const waits = new Map();
  for (const x of conversations(req.user.id).reverse()) if (x.waiting) { const w = waits.get(x.user_id) || { id: x.id, n: 0 }; w.n += x.n_waiting; waits.set(x.user_id, w); }
  for (const u of users) {
    u.cases = byUser.get(u.id) || [];
    u.waits = waits.get(u.id) || null;
    u.n_cases = u.cases.length;
    u.open = u.cases.filter((c) => c.turn !== 'done');
    u.mine = u.cases.filter((c) => c.turn === 'me').length;
    u.last = u.cases.reduce((m, c) => (c.updated_at > m ? c.updated_at : m), u.created_at);
    u.hay = norm([u.name, u.email, u.phone, u.country, u.authorized, u.cases.map((c) => c.hay).join(' ')].join(' ')) + ' ' + digitsOf(u.phone);
    u.write = u.waits ? u.waits.id : ((u.open[0] || u.cases[0] || {}).id || 0);   // the conversation "Escribir" opens
  }
  const hit = finder(q);
  const rows = users.filter((u) => hit(u.hay, u.phone));
  const name = (a, c) => norm(a.name).localeCompare(norm(c.name));
  const sort = {
    pendiente: (a, c) => (c.mine - a.mine) || (c.open.length - a.open.length) || name(a, c),
    nombre: name,
    reciente: (a, c) => (a.last < c.last ? 1 : a.last > c.last ? -1 : 0),
    nuevo: (a, c) => c.id - a.id,
  }[orden];
  rows.sort((a, c) => (a.closed_at ? 1 : 0) - (c.closed_at ? 1 : 0) || sort(a, c));   // closed accounts last
  const limit = Math.min(2000, Math.max(PAGE, Number(req.query.mostrar) || PAGE));
  const more = '/admin/clientes' + toQuery({ q, orden: CLIENT_SORTS[req.query.orden] ? orden : '', mostrar: limit + PAGE });
  res.render('admin/clients', { title: res.locals.tr('Clientes', 'Clients'), services, newClient: typed.take(req.user.id, 'client'), rows: rows.slice(0, limit), found: rows.length, more, total: users.length, q, orden, CLIENT_SORTS, ...viewHelpers(res) });
});

// ---------- opinions: what clients said when their case was completed ----------
r.get('/opiniones', (req, res) => {
  const rows = all(`SELECT f.*, c.ref, c.service_id, c.lawyer_id, u.id AS client_id, u.name AS client_name, l.name AS lawyer_name
    FROM case_feedback f JOIN cases c ON c.id = f.case_id JOIN users u ON u.id = c.user_id LEFT JOIN users l ON l.id = c.lawyer_id
    ORDER BY (f.score <= 2 AND f.followed_at IS NULL) DESC, f.id DESC LIMIT 300`);
  const n = rows.length, avg = n ? rows.reduce((s, x) => s + x.score, 0) / n : null;
  const dist = [5, 4, 3, 2, 1].map((s) => ({ s, n: rows.filter((x) => x.score === s).length }));
  const byLawyer = {};
  for (const x of rows) { const k = x.lawyer_name || res.locals.tr('Sin asignar', 'Not assigned'); (byLawyer[k] = byLawyer[k] || { n: 0, sum: 0 }); byLawyer[k].n++; byLawyer[k].sum += x.score; }
  const finished = get(`SELECT COUNT(*) AS n FROM cases WHERE status = 'completed' OR id IN (SELECT case_id FROM case_feedback)`).n;
  res.render('admin/opinions', { title: res.locals.tr('Opiniones', 'Opinions'), rows, n, avg, dist, byLawyer, finished, svc: (id) => (services.allById[id] ? res.locals.L(services.allById[id].name) : id) });
});

r.post('/opiniones/:id/atendida', (req, res) => {
  run('UPDATE case_feedback SET followed_at = ? WHERE id = ? AND followed_at IS NULL', now(), Number(req.params.id));
  const f = get('SELECT case_id FROM case_feedback WHERE id = ?', Number(req.params.id));
  res.flash('ok', 'Anotado: ya habló con el cliente.', 'Noted: you talked to the client.');
  res.redirect('/admin/opiniones' + (f ? '#op-' + f.case_id : ''));
});

// ---------- a client who called or came in: the lawyer opens the account (src/invites.js) ----------
// The person gets a link to accept the terms (and choose a password if they want); with a service, their first
// case is opened too, as if they had sent it, at the published price.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
r.post('/clientes/nuevo', (req, res) => {
  const clean = (v, n) => String(v || '').trim().slice(0, n);
  const v = { name: clean(req.body.name, 120), email: clean(req.body.email, 200).toLowerCase(), phone: clean(req.body.phone, 40),
    country: require('../countries').valueOf(clean(req.body.country, 80)).slice(0, 80), lang: ['es', 'en', 'de'].includes(req.body.lang) ? req.body.lang : 'es' };
  const sid = services.byId[req.body.service_id] ? req.body.service_id : null;
  const desc = clean(req.body.description, 4000);
  // Sent back with everything typed, since the client may be on the phone.
  const fail = (es, en) => { typed.keep(req.user.id, 'client', { ...v, service_id: sid || '', description: desc }); res.flash('error', es, en); res.redirect('/admin/clientes#nuevo'); };
  if (v.name.length < 3) return fail('Escriba el nombre completo del cliente. No se creó nada.', 'Enter the client’s full name. Nothing was created.');
  if (!EMAIL_RE.test(v.email)) return fail('Escriba un correo válido: el cliente entra con él. No se creó nada.', 'Enter a valid email: the client signs in with it. Nothing was created.');
  const had = get('SELECT id, role FROM users WHERE email = ?', v.email);
  if (had) { res.flash('error', 'Ya hay una cuenta con ese correo. Ábrale el caso desde aquí.', 'There is already an account with that email. Open the case from here.'); if (had.role === 'client') typed.keep(req.user.id, 'case' + had.id, { service_id: sid || '', description: desc }); return res.redirect(had.role === 'client' ? '/admin/clientes/' + had.id + '#nuevo-caso' : '/admin/clientes'); }
  if (sid && desc.length < 10) return fail('Escriba en unas palabras lo que el cliente necesita, para abrir su caso. No se creó nada.', 'Write in a few words what the client needs, to open their case. Nothing was created.');
  // The phone of someone who is already a client: probably the same person, who wrote or signed up before. A second
  // "Crear" goes through, since a family may share a phone.
  const num = digitsOf(v.phone).slice(-10);
  const twin = num.length >= 7 && all(`SELECT id, name, phone FROM users WHERE role = 'client' AND closed_at IS NULL AND phone IS NOT NULL ORDER BY id DESC`).find((x) => digitsOf(x.phone).slice(-10) === num);
  if (twin && Number(req.body.twin_ok) !== twin.id) {
    typed.keep(req.user.id, 'client', { ...v, service_id: sid || '', description: desc, twin });
    res.flash('error', `Ese teléfono ya es de ${twin.name}. Mire si es la misma persona. No se creó nada.`, `That phone already belongs to ${twin.name}. Check whether it is the same person. Nothing was created.`);
    return res.redirect('/admin/clientes#nuevo');
  }
  const id = require('../invites').create(req.user, v);
  if (sid) cases.createCase({ id, email: v.email, name: v.name }, sid, desc, null, { notifyClient: false });
  res.flash('ok', 'Cuenta creada. ' + v.name + ' recibió un enlace para entrar y aceptar los términos (vale 7 días).' + (sid ? ' Su caso ya está abierto.' : ''), 'Account created. ' + v.name + ' got a link to sign in and accept the terms (valid 7 days).' + (sid ? ' Their case is open.' : ''));
  res.redirect('/admin/clientes/' + id);
});

r.post('/clientes/:id/invitacion', (req, res) => {
  const u = get(`SELECT id, email, lang FROM users WHERE id = ? AND role = 'client' AND terms_pending = 1 AND closed_at IS NULL`, Number(req.params.id));
  if (u) { require('../invites').send(u); res.flash('ok', 'Enlace enviado otra vez. El anterior ya no sirve.', 'Link sent again. The previous one no longer works.'); }
  res.redirect('/admin/clientes/' + Number(req.params.id));
});

// "Abrir un caso para este cliente": the same as the client sending it (their lawyer, the published price, the
// detail-free "case received" email).
r.post('/clientes/:id/caso', (req, res) => {
  const u = get(`SELECT id, email, name FROM users WHERE id = ? AND role = 'client' AND closed_at IS NULL`, Number(req.params.id));
  if (!u) return res.redirect('/admin/clientes');
  const sid = services.byId[req.body.service_id] ? req.body.service_id : null;
  const desc = String(req.body.description || '').trim().slice(0, 4000);
  if (!sid || desc.length < 10) {
    typed.keep(req.user.id, 'case' + u.id, { service_id: sid || '', description: desc });
    res.flash('error', 'Elija el servicio y escriba en unas palabras lo que el cliente necesita. No se abrió nada.', 'Choose the service and write in a few words what the client needs. Nothing was opened.');
    return res.redirect('/admin/clientes/' + u.id + '#nuevo-caso');
  }
  const id = cases.createCase(u, sid, desc);
  res.flash('ok', 'Caso abierto. El cliente lo ve en su Oficina Digital y recibió un aviso sin detalles.', 'Case opened. The client sees it in their Digital Office and got a detail-free notice.');
  res.redirect('/admin/casos/' + id);
});

// ---------- one client ----------
// Everything about one person on one page: how to reach them, their cases and whose turn each is, the latest
// messages, documents and consultations, and the firm's private note about them.
r.get('/clientes/:id', (req, res, next) => {
  const u = get(`SELECT u.*, l.name AS lawyer_name FROM users u LEFT JOIN users l ON l.id = u.lawyer_id WHERE u.id = ? AND u.role = 'client'`, Number(req.params.id));
  if (!u) return next();
  const cs = loadCases().filter((c) => c.user_id === u.id).sort(byPriority);
  const ids = cs.map((c) => c.id);
  const inIds = ids.length ? ids.join(',') : '0';
  const messages = all(`SELECT m.*, au.role AS author_role, c.ref FROM messages m JOIN users au ON au.id = m.author_id JOIN cases c ON c.id = m.case_id
    WHERE m.case_id IN (${inIds}) ORDER BY m.id DESC LIMIT 6`).reverse();
  const docs = all(`SELECT d.*, ud.role AS uploader_role, c.ref FROM documents d JOIN users ud ON ud.id = d.uploader_id JOIN cases c ON c.id = d.case_id
    WHERE d.case_id IN (${inIds}) AND d.removed_at IS NULL AND COALESCE(d.label, '') NOT IN ('payment', 'voice') ORDER BY d.id DESC LIMIT 10`);
  const nDocs = get(`SELECT COUNT(*) AS n FROM documents WHERE case_id IN (${inIds}) AND removed_at IS NULL AND COALESCE(label, '') NOT IN ('payment', 'voice')`).n;
  const consultations = all('SELECT * FROM consultations WHERE user_id = ? ORDER BY starts_at DESC LIMIT 8', u.id);
  const authorized = all('SELECT * FROM authorized_contacts WHERE user_id = ? ORDER BY id', u.id);
  const waiting = conversations(req.user.id).filter((x) => x.user_id === u.id && x.waiting);
  // Money across the client's hired cases, per currency (pay.tally, as on Mis pagos).
  const fees = {};
  for (const c of cs.filter((x) => x.quote_accepted_at)) {
    const t = require('../pay').tally(c), k = t.currency || 'DOP';
    fees[k] = fees[k] || { paid: 0, open: 0, checking: false };
    fees[k].paid += t.paid; fees[k].open += t.open || 0; fees[k].checking = fees[k].checking || t.checking;
  }
  res.render('admin/client', {
    title: u.name, u, cs, services, newCase: typed.take(req.user.id, 'case' + u.id),
    // Where "Escribirle" goes: who waits, else the last conversation, else the case that comes first.
    writeTo: waiting.length ? waiting[0].id : messages.length ? messages[messages.length - 1].case_id : cs.length ? cs[0].id : 0,
    messages, docs, nDocs, consultations, authorized, waiting, fees, team: lawyers(),
    refBy: require('../referrals').recommendedBy(u.id), companies: require('../companies').forUser(u.id), refs: require('../referrals').recommended(u.id),
    arrived: require('../visitor-profiles').forUser(u.id),
    ...viewHelpers(res),
  });
});

// "Cerrar mi cuenta": the lawyer closes the account after reviewing the request, or notes that it was withdrawn
r.post('/clientes/:id/cierre', (req, res, next) => {
  const u = get(`SELECT id, name, email, lang, closed_at FROM users WHERE id = ? AND role = 'client'`, Number(req.params.id));
  if (!u) return next();
  const ac = require('../account-close');
  if (req.body.do === 'cerrar' && !u.closed_at) {
    const email = u.email;
    ac.close(u.id);
    require('../notify').notify(email, 'account_closed', { lang: u.lang });
    res.flash('ok', 'Cuenta cerrada. Ya no puede entrar ni recibe avisos; sus casos y documentos siguen en el Despacho.', 'Account closed. They can no longer sign in or get notices; their cases and documents stay in the Despacho.');
  } else if (req.body.do === 'dejar') {
    ac.cancel(u.id);
    res.flash('ok', 'Pedido quitado. La cuenta sigue abierta.', 'Request removed. The account stays open.');
  }
  res.redirect(`/admin/clientes/${u.id}#cierre`);
});

r.post('/clientes/:id/notas', (req, res, next) => {
  const u = get(`SELECT id FROM users WHERE id = ? AND role = 'client'`, Number(req.params.id));
  if (!u) return next();
  run('UPDATE users SET firm_note = ? WHERE id = ?', String(req.body.note || '').slice(0, 5000), u.id);
  res.flash('ok', 'Nota guardada. Solo la ve la firma.', 'Note saved. Only the firm sees it.');
  res.redirect(`/admin/clientes/${u.id}#nota`);
});

// A video call with the client at any moment, with or without a case or a booked consultation. The client gets a
// detail-free notice, and any page of their Oficina Digital rings while the room is open.
r.post('/clientes/:id/videollamada', (req, res, next) => {
  const u = get(`SELECT id, email FROM users WHERE id = ? AND role = 'client'`, Number(req.params.id));
  if (!u) return next();
  const calls = require('../calls');
  const { room, fresh } = calls.forClient(u.id, req.user.id);
  if (fresh) require('../notify').notify(u.email, 'video_call', { path: `/sala/${room.token}` });
  res.redirect(`/sala/${room.token}`);
});

// Hands a client to another lawyer: their card in the Oficina Digital and their open cases follow.
r.post('/clientes/:id/abogado', (req, res, next) => {
  const u = get(`SELECT id FROM users WHERE id = ? AND role = 'client'`, Number(req.params.id));
  if (!u) return next();
  const to = Number(req.body.lawyer_id);
  if (!lawyers().some((l) => l.id === to)) return res.redirect(`/admin/clientes/${u.id}`);
  run('UPDATE users SET lawyer_id = ? WHERE id = ?', to, u.id);
  run(`UPDATE cases SET lawyer_id = ? WHERE user_id = ? AND status NOT IN ('completed','closed')`, to, u.id);
  res.flash('ok', 'Listo: el cliente y sus casos abiertos pasan a esa persona. Su Oficina Digital ya muestra su ficha.', 'Done: the client and their open cases move to that person. Their Digital Office already shows that card.');
  res.redirect(`/admin/clientes/${u.id}`);
});

// "Marcar novedades como vistas": clears the updates that only ask to be looked at (a new case, an upload, an
// acceptance…), all at once. A client's message, a payment to verify and a fee to send stay: those need an answer.
// ---------- Chats con Leo (src/leo-chats.js): every conversation visitors and clients have with Leo ----------
const leoChats = require('../leo-chats');
const LANG_NAME = { es: 'Español', en: 'English', de: 'Deutsch' };
r.get('/leo', (req, res) => {
  const ver = ['sin-leer', 'vivo', 'clientes'].includes(req.query.ver) ? req.query.ver : 'todos';
  const last = leoChats.lastLine(), found = leoChats.list(150, ver), named = leoChats.named(found.map((c) => c.id));
  const rows = found.map((c) => ({ ...c, live: leoChats.isLive(c), named: [...(named[c.id] || [])].slice(-2) }));
  res.render('admin/leo-chats', { title: res.locals.tr('Chats con Leo', 'Chats with Leo'), rows, ver, last, n: leoChats.counts(), services, pageName: (p) => require('../page-names').nameOf(p, res.locals.L), LANG_NAME, keepDays: leoChats.KEEP_DAYS, ...viewHelpers(res) });
});
r.post('/leo/leidos', (req, res) => {
  const upTo = Number(req.body.hasta);
  if (Number.isSafeInteger(upTo) && upTo > 0) { leoChats.markAllSeen(upTo); res.flash('ok', 'Los chats quedan como leídos.', 'The chats are marked as read.'); }
  res.redirect('/admin/leo');
});
const chatLine = (res, x) => ({ id: x.id, who: x.who, text: x.body, name: x.name || '', when: res.locals.fmtDateTime(x.at) });
r.get('/leo/:id.json', (req, res) => {
  const c = get('SELECT * FROM leo_chats WHERE id = ?', Number(req.params.id));
  res.set('Cache-Control', 'no-store');
  if (!c) return res.status(404).json({ ok: false });
  const lines = leoChats.lines(c.id, req.query.after).map((x) => chatLine(res, x));
  if (lines.length) leoChats.markSeen(c.id);
  res.json({ ok: true, live: leoChats.isLive(c), here: leoChats.isHere(c), lines });
});
r.get('/leo/:id', (req, res, next) => {
  const c = get(`SELECT c.*, u.name AS client_name FROM leo_chats c LEFT JOIN users u ON u.id = c.user_id WHERE c.id = ?`, Number(req.params.id));
  if (!c) return next();
  const lines = leoChats.lines(c.id).map((x) => chatLine(res, x));
  leoChats.markSeen(c.id);
  res.render('admin/leo-chat', { title: res.locals.tr('Chat con Leo', 'Chat with Leo'), c, lines, live: leoChats.isLive(c), here: leoChats.isHere(c), next: leoChats.nextUnread(c.id), profile: leoChats.profileOf(c.id), named: [...(leoChats.named([c.id])[c.id] || [])],
    services, pageName: (p) => require('../page-names').nameOf(p, res.locals.L), LANG_NAME, ...viewHelpers(res) });
});
r.post('/leo/:id', (req, res, next) => {
  const c = get('SELECT id FROM leo_chats WHERE id = ?', Number(req.params.id));
  if (!c) return next();
  const ok = leoChats.reply(c.id, req.user, req.body.body);
  if (req.get('accept') && req.get('accept').includes('application/json')) return res.json({ ok });
  if (!ok) res.flash('error', 'Escriba un mensaje.', 'Write a message.');
  res.redirect('/admin/leo/' + c.id + '#escribir');
});

r.post('/novedades/vistas', (req, res) => {
  const ids = loadCases().filter((c) => c.news && c.news !== 'message' && !['pay', 'reply', 'price'].includes(c.step)).map((c) => c.id);
  if (ids.length) run(`UPDATE cases SET unread_admin = 0 WHERE id IN (${ids.map(() => '?').join(',')})`, ...ids);
  res.flash('ok', ids.length === 1 ? '1 novedad marcada como vista.' : `${ids.length} novedades marcadas como vistas.`, ids.length === 1 ? '1 update marked as seen.' : `${ids.length} updates marked as seen.`);
  const next = String(req.body.next || '');
  res.redirect(/^\/admin[\w/?=&#-]*$/.test(next) ? next : '/admin');
});

// Textos de leyes (Biblioteca Juris): a text read by OCR from a scan is hidden until a lawyer compares it with the
// source. Here the lawyer opens the source at the law's pages, corrects what the scanner misread, and publishes it.
// Ley 65-00 art. 41: the text must match the official edition word for word, so corrections only undo misreadings.
const LT = () => require('./laws');
function textRow(law) {
  const rv = LT().review(law.id);
  const pg = law.fulltext.page;
  return {
    law, rv, ocr: Boolean(law.fulltext.ocr),
    shown: Boolean(LT().fullText(law)),
    srcUrl: law.fulltext.url + (pg && /\.pdf$/i.test(law.fulltext.url) ? '#page=' + pg : ''),
  };
}
// Videos de leyes (/admin/videos): for every law, the script of its explainer, the short vertical clips and what to post
// with each on every platform (tracked links back to the law), from src/law-video.js. A finished video goes in
// config/law-videos.js and public/video/leyes/; then its public page and the law page's player appear.
const LVID = () => require('../law-video');
const vidLang = (req) => (['es', 'en', 'de'].includes(req.query.lengua) ? req.query.lengua : 'es');
r.get('/videos', (req, res) => {
  const leyes = require('../../config/leyes');
  const tema = Object.hasOwn(leyes.TOPICS, String(req.query.tema)) ? String(req.query.tema) : '';
  const rows = leyes.laws.filter((l) => !tema || l.topic === tema).map((l) => ({ law: l, v: LVID().video(l.id), langs: LVID().languages(l.id), seconds: LVID().script(l).seconds, clips: LVID().clips(l).length }));
  rows.sort((a, b) => Number(Boolean(b.v)) - Number(Boolean(a.v)) || Object.keys(leyes.TOPICS).indexOf(a.law.topic) - Object.keys(leyes.TOPICS).indexOf(b.law.topic));
  res.render('admin/law-videos', { title: res.locals.tr('Videos de leyes', 'Law videos'), rows, tema, leyes, label: LT().label, clock: LVID().clock, done: LVID().published().length });
});
r.get('/videos/:id', (req, res) => {
  const law = require('../../config/leyes').byId[req.params.id];
  if (!law) return res.status(404).render('error', { title: '404', code: 404 });
  const lang = vidLang(req);
  res.render('admin/law-video', { title: LT().label(law, res.locals.L), law, lengua: lang, label: LT().label, v: LVID().video(law.id), script: LVID().script(law, lang), clips: LVID().clips(law, lang), captions: LVID().captions(law, lang), LV: LVID(), versions: LVID().languages(law.id).map((x) => LVID().video(law.id, x)) });
});
// The subtitles of the finished video itself, timed to it, to upload with it to YouTube and the other networks
r.get('/videos/:id/video.srt', (req, res) => {
  const law = require('../../config/leyes').byId[req.params.id];
  const lang = law && LVID().languages(law.id).find((x) => x === vidLang(req));
  if (!lang) return res.status(404).end();
  res.type('application/x-subrip').set('Content-Disposition', `attachment; filename="juris-${law.id}-${lang}.srt"`).send(LVID().videoSrt(law, LVID().video(law.id, lang)));
});
r.get(/^\/videos\/([a-z0-9-]+)\/guion\.(srt|txt)$/, (req, res) => {
  req.params.id = req.params[0]; req.params.ext = req.params[1];
  const law = require('../../config/leyes').byId[req.params.id];
  if (!law) return res.status(404).end();
  const lang = vidLang(req);
  const L = LVID();
  const body = req.params.ext === 'srt' ? L.srt(law, lang) : [
    L.title(law, lang), '',
    ...L.script(law, lang).scenes.map((sc) => `[${sc.kind}, ~${sc.seconds} s]${sc.show ? ' (' + sc.show + ')' : ''}\n${sc.say}\n`),
    '---', '', ...L.clips(law, lang).map((c) => `Clip ${c.n} (~${c.seconds} s)\n${c.hook}\n${c.say}\n${c.end}\n`),
  ].join('\n');
  res.type(req.params.ext === 'srt' ? 'application/x-subrip' : 'text/plain; charset=utf-8')
    .set('Content-Disposition', `attachment; filename="${law.id}-${lang}.${req.params.ext}"`).send(body);
});

r.get('/textos', (req, res) => {
  const leyes = require('../../config/leyes');
  const rows = leyes.laws.filter((l) => l.fulltext && l.fulltext.ocr).map(textRow);
  rows.sort((a, b) => Number(a.shown) - Number(b.shown) || LT().label(a.law, res.locals.L).localeCompare(LT().label(b.law, res.locals.L)));
  res.render('admin/law-texts', { title: res.locals.tr('Textos de leyes por revisar', 'Law texts to check'), rows, label: LT().label, missing: leyes.laws.filter((l) => !l.fulltext) });
});
r.get('/textos/:id', (req, res) => {
  const law = require('../../config/leyes').byId[req.params.id];
  if (!law || !law.fulltext) return res.status(404).render('error', { title: '404', code: 404 });
  const row = textRow(law);
  const text = LT().rawText(law) || '';
  const { report } = require('../../scripts/law-text');
  const rep = report(text.replace(/\r/g, '').split(/\n\s*\n/).map((b) => b.trim()));
  const who = (id) => id && (get('SELECT name FROM users WHERE id = ?', id) || {}).name;
  res.set('Cache-Control', 'no-store').render('admin/law-text-edit', { title: LT().label(law, res.locals.L), row, text, rep, editedBy: who(row.rv && row.rv.edited_by), checkedBy: who(row.rv && row.rv.checked_by), label: LT().label });
});
r.post('/textos/:id', (req, res) => {
  const law = require('../../config/leyes').byId[req.params.id];
  if (!law || !law.fulltext) return res.status(404).render('error', { title: '404', code: 404 });
  const back = `/admin/textos/${law.id}`;
  const action = String(req.body.action || '');
  const ts = now();
  if (!get('SELECT 1 FROM law_text_reviews WHERE law_id = ?', law.id)) run('INSERT INTO law_text_reviews (law_id) VALUES (?)', law.id);
  if (action === 'retirar') {
    run('UPDATE law_text_reviews SET checked_by = NULL, checked_at = NULL WHERE law_id = ?', law.id);
    LT().forget(law.id);
    res.flash('ok', 'Retirado: el texto ya no se muestra en el sitio.', 'Withdrawn: the text is no longer shown on the site.');
    return res.redirect(303, back);
  }
  if (req.body.text !== undefined) {
    const text = String(req.body.text).replace(/\r\n?/g, '\n').trim() + '\n';
    if (text.length < 800 || /<[a-z!/]/i.test(text)) {
      res.flash('error', 'No se guardó: el texto es muy corto o tiene algo que parece código (un "<" seguido de una letra).', 'Not saved: the text is too short or holds something that looks like code (a "<" followed by a letter).');
      return res.redirect(303, back);
    }
    let file = '';
    try { file = require('node:fs').readFileSync(require('node:path').join(LT().TEXT_DIR, law.id + '.txt'), 'utf8'); } catch { file = ''; }
    const changed = text.trim() !== file.trim();
    run('UPDATE law_text_reviews SET text = ?, edited_by = CASE WHEN ? THEN ? ELSE edited_by END, edited_at = CASE WHEN ? THEN ? ELSE edited_at END WHERE law_id = ?',
      changed ? text : null, changed ? 1 : 0, req.user.id, changed ? 1 : 0, ts, law.id);
  }
  if (action === 'publicar') {
    run('UPDATE law_text_reviews SET checked_by = ?, checked_at = ? WHERE law_id = ?', req.user.id, ts, law.id);
    res.flash('ok', 'Publicado: el texto completo ya se muestra en la página de la ley.', 'Published: the full text now shows on the law’s page.');
  } else res.flash('ok', 'Guardado. Todavía no se muestra: publíquelo cuando lo haya comparado entero.', 'Saved. It is not shown yet: publish it once you have compared all of it.');
  LT().forget(law.id);
  res.redirect(303, back);
});

module.exports = r;
module.exports.openCount = openCount;
module.exports.leoInput = leoInput;
module.exports.lawyers = lawyers;
module.exports.loadCases = loadCases;
