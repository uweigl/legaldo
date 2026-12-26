const path = require('node:path');
const express = require('express');
const pay = require('../pay');
const services = require('../../config/services');
const govFees = require('../../config/gov-fees');
const firm = require('../../config/firm');
const sec = require('../security');
const { get, all, run, now, UPLOAD_DIR } = require('../db');
const cases = require('../cases');
const { listSlots, expireHolds } = require('../slots');
const { MODES } = require('../format');
const money = (n, cur) => (cur === 'USD' ? 'US$' : 'RD$') + Number(n).toLocaleString('en-US');   // for flash and Leo texts
const { notify } = require('../notify');
const billing = require('../billing');

const r = express.Router();

// Before hiring, notices about a case speak of "un abogado de Juris", never "su abogado" (src/wording.js).
r.use((req, res, next) => {
  const flash = res.flash;
  if (flash) res.flash = (type, es, en, de) => {
    if (req.case && !req.case.quote_accepted_at) ({ es, en, de } = require('../wording').preHireAll({ es, en, de }));
    return flash(type, es, en, de);
  };
  next();
});

// Admins use the admin panel; keep the Digital Office strictly for clients.
r.use((req, res, next) => {
  if (req.user.role === 'admin' && !req.path.startsWith('/archivos/')) return res.redirect('/admin');
  next();
});

// Loads a case only if it belongs to the signed-in client, or to a company team they are on (src/companies.js).
function ownCase(req, res, next) {
  const c = cases.loadCase(Number(req.params.id));
  if (!c || !require('../companies').canUse(c, req.user.id)) return res.status(404).render('error', { title: '404', code: 404 });
  req.case = c;
  next();
}
r.get('/', (req, res) => {
  expireHolds();
  const see = require('../companies').seeSql(req.user.id);
  const myCases = all(`SELECT * FROM cases c WHERE ${see} ORDER BY updated_at DESC`);
  const consultations = all(
    `SELECT * FROM consultations WHERE user_id = ? AND status IN ('requested','confirmed') AND starts_at > ? ORDER BY starts_at`,
    req.user.id,
    new Date(Date.now() - 3600e3).toISOString()
  );
  const myDocs = all('SELECT id, title, updated_at FROM generated_docs WHERE user_id = ? ORDER BY updated_at DESC', req.user.id);
  const nexts = {}, quickDoc = {}, docsOf = {};
  // Every open case is asked for its next step, however long ago it moved: an old one waiting for papers must not read
  // as "in our hands". Of the finished ones, a balance or a signature may be left.
  for (const row of myCases.filter((x, i) => i < 20 || x.status !== 'closed')) {
    const c = cases.loadCase(row.id);
    const cl = c && checklistFor(c);
    const n = c && nextStep(c, cl);
    if (n) nexts[row.id] = n;
    if (n && n.review) row.status = 'in_progress';   // shown as ours, not as "waiting on you"
    if (cl && cl.length) docsOf[row.id] = [cl.filter((d) => !stillOpen(d)).length, cl.length];
    // A document is the next step: the dashboard offers its upload box for the first missing one.
    if (n && n.icon === '📤') { const x = cl.find(stillOpen); if (x) quickDoc[row.id] = x; }
    else if (n && n.slot !== undefined) quickDoc[row.id] = cl.find((x) => x.i === n.slot);   // the paper the lawyer asked for
  }
  // The lawyer wrote last on an open case: show that message here with a reply box (newest first, one).
  const waitingMsg = get(
    `SELECT m.id, m.body, m.created_at, c.id AS case_id, c.ref, c.service_id, u.name AS author FROM messages m
       JOIN cases c ON c.id = m.case_id JOIN users u ON u.id = m.author_id
      WHERE ${see} AND c.status NOT IN ('completed','closed') AND u.role = 'admin'
        AND m.id = (SELECT MAX(m2.id) FROM messages m2 WHERE m2.case_id = c.id)
      ORDER BY m.id DESC LIMIT 1`
  ) || null;
  // What the firm did on this client's cases since their previous visit.
  let news = [];
  if (req.user.prev_seen_at && myCases.length) {
    news = all(
      `SELECT e.kind, e.status, e.body, e.created_at, c.id AS case_id, c.ref, c.service_id FROM case_events e JOIN cases c ON c.id = e.case_id
        WHERE ${see} AND e.created_at > ? AND e.kind NOT IN ('created','price','accepted','payment_reported','signed') ORDER BY e.created_at DESC LIMIT 4`,
      req.user.prev_seen_at
    ).concat(
      all(
        `SELECT 'message' AS kind, NULL AS status, NULL AS body, m.created_at, c.id AS case_id, c.ref, c.service_id FROM messages m JOIN cases c ON c.id = m.case_id
          WHERE ${see} AND m.author_id != ? AND m.created_at > ? ORDER BY m.created_at DESC LIMIT 6`,
        req.user.id, req.user.prev_seen_at
      )
    ).sort((a, b) => (a.created_at < b.created_at ? 1 : -1)).slice(0, 4);
  }
  const suggestions = require('../personal').suggestFor(myCases, req.profileKey);
  const myLawyer = require('../lawyers').cardFor(req.user);   // the client's own lawyer, assigned at sign-up
  const planOf = Object.fromEntries(all(`SELECT s.case_id, COUNT(*) AS n, COALESCE(SUM(s.done_at IS NOT NULL), 0) AS d FROM case_steps s
      JOIN cases c ON c.id = s.case_id WHERE ${see} GROUP BY s.case_id`).map((x) => [x.case_id, [x.d, x.n]]));
  res.render('portal/dashboard', { lawWeek: require('../law-week').lawOfWeek(), idSoon: require('../id-expiry').soon(req.user, require('../slots').todayDR()), nextDates: require('../case-dates').nextForUser(req.user.id), renewals: require('../renewals').forUser(req.user.id), followed: require('../case-shares').sharedWith(req.user.id), companyOf: Object.fromEntries(require('../companies').forUser(req.user.id).map((x) => [x.id, x.name])), myLawyer, news, quickDoc, docsOf, planOf, waitingMsg, suggestions, prevSeen: req.user.prev_seen_at, nexts, title: res.locals.tr('Mi Oficina Digital', 'My Digital Office', 'Mein Digitales Büro'), myCases, consultations, services, myDocs });
});

// The client's own lawyer, in full: who they are, how to reach them, and the cases they handle for this client.
r.get('/mi-abogado', (req, res) => {
  const lw = require('../lawyers').cardFor(req.user);
  if (!lw) return res.redirect('/portal');
  const theirCases = all(`SELECT * FROM cases c WHERE ${require('../companies').seeSql(req.user.id)} AND lawyer_id = ? ORDER BY updated_at DESC`, lw.id);
  const t = res.locals.tr;
  res.render('portal/lawyer', { title: lw.title === 'abogada' ? t('Mi abogada', 'My lawyer', 'Meine Anwältin') : lw.title === 'abogado' ? t('Mi abogado', 'My lawyer', 'Mein Anwalt') : t('Mi abogado o abogada', 'My lawyer', 'Meine Anwältin oder mein Anwalt'), lw, theirCases, services, hours: firm.hours });
});

r.get('/casos/:id', ownCase, (req, res) => {
  cases.markRead(req.case, req.user);
  const c = req.case;
  const service = services.allById[c.service_id];
  const checklist = checklistFor(c);
  const leo = require('../leo-file'), leoFile = leo.prepare(c, service, checklist);
  leo.announce(c, leoFile);                       // the lawyer hears, once, when the client has brought everything
  const askAgain = req.query.dato ? { key: String(req.query.dato), value: String(req.query.v || '').slice(0, 400) } : null;
  // the client sees the name of the lawyer the case is assigned to; until then, the firm's promise
  const lawyer = c.lawyer_id && get("SELECT id, name, law_title FROM users WHERE id = ? AND role = 'admin'", c.lawyer_id);
  // what the State charges on top, shown before hiring like on the service page
  const gov = govFees.get(c.service_id);
  const NEXT = require('../personal').NEXT, haveSvc = new Set(all('SELECT service_id FROM cases WHERE user_id = ?', c.user_id).map((x) => x.service_id));
  const nextServices = c.status === 'completed' ? (NEXT[c.service_id] || []).filter((id) => !haveSvc.has(id)).map((id) => services.byId[id]).filter(Boolean).slice(0, 2) : [];
  // A company case (src/companies.js): whose it is and who on the team opened it.
  const company = c.company_id ? require('../companies').byId(c.company_id) : null;
  const openedBy = company && c.user_id !== req.user.id ? (get('SELECT name FROM users WHERE id = ?', c.user_id) || {}).name : null;
  const next = nextStep(c, checklist);
  if (next && next.review) c.status = 'in_progress';   // for this page only: shown as ours, not as "waiting on you"
  res.render('portal/case', { caseLaws: require('../../config/leyes').lawsFor(c.service_id, 2), creditSoon: require('../consult-credit').preview(c, req.user.id), company, openedBy, title: c.ref, c, service, nextServices, shares: require('../case-shares').forCase(c.id), svcs: require('../../config/services'), checklist, next, leoFile, askAgain, lawyerName: lawyer ? lawyer.name : null, lawyerTitle: lawyer ? lawyer.law_title : null, lawyerIsMine: !!(lawyer && lawyer.id === req.user.lawyer_id), gov, govLines: govFees.lines(gov, res.locals.L), govTotal: govFees.fixedTotal(gov) });
});

// Mensajes: every conversation with the firm in one place, one of them open (?c=<case>), ready to write in.
r.get('/mensajes', (req, res) => {
  const inbox = require('../client-inbox'), list = inbox.conversations(req.user);
  const row = list.find((x) => x.id === Number(req.query.c)) || list[0];
  const c = row ? cases.loadCase(row.id) : null;
  if (row) { inbox.opened(c, req.user, row.unread); row.unread = 0; }
  if (res.locals.officeTabs) res.locals.officeTabs = require('../office-tabs')(res.locals.tr, { pending: res.locals.pending, unread: inbox.unreadFor(req.user) });
  res.render('portal/messages', { title: res.locals.tr('Mis mensajes', 'My messages', 'Meine Nachrichten'), list, c, services });
});

// An answer to one of Leo's questions about the case. It goes into the file he prepares for the lawyer.
r.post('/casos/:id/datos', ownCase, (req, res) => {
  const key = String(req.body.key || '');
  const out = require('../leo-file').saveAnswer(req.case, key, String(req.body.value || ''), services.allById[req.case.service_id], req.body.force === '1');
  if (out.retry && out.hint) {
    // Ask once more, with an example, keeping what they wrote; a second "save" files it as written.
    res.flash('error', out.hint.es, out.hint.en, out.hint.de);
    return res.redirect(`/portal/casos/${req.case.id}?dato=${encodeURIComponent(key)}&v=${encodeURIComponent(out.value)}#expediente`);
  }
  if (!out.ok) res.flash('error', 'Escriba su respuesta.', 'Write your answer.', 'Schreiben Sie Ihre Antwort.');
  else if (out.extra.length) {
    const list = (l) => out.extra.map((x) => `${x.label[l].toLowerCase()}: ${x.value}`).join('; ');
    res.flash('success', `Anotado. Con su respuesta también anoté ${list('es')}, así que no se lo vuelvo a preguntar.`, `Noted. From your answer I also noted ${list('en')}, so I will not ask again.`, `Notiert. Aus Ihrer Antwort habe ich auch ${list('de')} notiert, daher frage ich nicht noch einmal.`);
  } else res.flash('success', out.value && out.value !== String(req.body.value || '').trim() ? `Anotado: ${out.value}. Ya está en su expediente.` : 'Anotado. Ya está en su expediente.', out.value && out.value !== String(req.body.value || '').trim() ? `Noted: ${out.value}. It is in your file now.` : 'Noted. It is in your file now.', out.value && out.value !== String(req.body.value || '').trim() ? `Notiert: ${out.value}. Es steht jetzt in Ihrer Akte.` : 'Notiert. Es steht jetzt in Ihrer Akte.');
  res.redirect(`/portal/casos/${req.case.id}#expediente`);
});

// "No lo tengo": the client cannot provide one of the listed documents. Leo notes why and stops asking.
r.post('/casos/:id/no-tengo', ownCase, (req, res) => {
  if (require('../leo-file').skipDocument(req.case, services.allById[req.case.service_id], req.body.slot, req.body.note)) {
    requestAnswered(req.case);
    if (req.case.quote_accepted_at) res.flash('success', 'Anotado. Se lo digo a su abogado y seguimos con lo demás.', 'Noted. I will tell your lawyer and we carry on with the rest.', 'Notiert. Ich sage es Ihrer Anwältin oder Ihrem Anwalt, und wir machen mit dem Rest weiter.');
    else res.flash('success', 'Anotado. Un abogado de Juris lo verá y le dirá si hace falta conseguirlo.', 'Noted. A Juris lawyer will see it and tell you whether it needs to be obtained.', 'Notiert. Ein Anwalt oder eine Anwältin von Juris sieht es und sagt Ihnen, ob es beschafft werden muss.');
  }
  res.redirect(`/portal/casos/${req.case.id}#expediente`);
});

// "Ya no lo necesito": before hiring, the client can withdraw a case they sent. It closes with their reason in the
// history; the lawyer gets a detail-free notice. Once hired (or with a payment sent) it goes through the lawyer instead.
r.post('/casos/:id/retirar', ownCase, (req, res) => {
  const c = req.case;
  if (c.quote_accepted_at || ['closed', 'completed'].includes(c.status) || (c.payment_status && c.payment_status !== 'none')) {
    res.flash('error', 'Este caso ya no se puede retirar desde aquí. Escríbale a su abogado en los mensajes del caso.', 'This case can no longer be withdrawn from here. Write to your lawyer in the case messages.', 'Dieser Fall kann hier nicht mehr zurückgezogen werden. Schreiben Sie Ihrer Anwältin oder Ihrem Anwalt in den Nachrichten des Falls.');
    return res.redirect(`/portal/casos/${c.id}`);
  }
  const REASONS = { __proto__: null, resuelto: 'Ya lo resolví', ahora_no: 'Por ahora no lo necesito', otro: 'Otro motivo' };
  const why = REASONS[req.body.why] || null;
  const note = String(req.body.note || '').trim().slice(0, 500);
  const body = ['Retirado por el cliente antes de contratar.', why, note].filter(Boolean).join(' · ');
  run('UPDATE cases SET status = ?, unread_admin = unread_admin + 1 WHERE id = ?', 'closed', c.id);
  cases.addEvent(c.id, 'status', { status: 'closed', body });
  notify(cases.lawyerEmail(c), 'case_withdrawn', { ref: c.ref, caseId: c.id });
  res.flash('success', 'Listo, retiramos el caso. Si cambia de idea, puede empezarlo de nuevo cuando quiera.', 'Done, the case is withdrawn. If you change your mind, you can start it again whenever you like.', 'Erledigt, der Fall ist zurückgezogen. Wenn Sie es sich anders überlegen, können Sie ihn jederzeit neu beginnen.');
  res.redirect('/portal');
});

// The phone number, asked for in "Ahora, solo esto": saved right there, and the client stays on the case.
r.post('/casos/:id/telefono', ownCase, (req, res) => {
  const phone = String(req.body.phone || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  if ((phone.match(/\d/g) || []).length < 7) res.flash('error', 'Escriba un número de teléfono con su código, por ejemplo +1 809 555 1234.', 'Enter a phone number with its code, for example +1 809 555 1234.', 'Geben Sie eine Telefonnummer mit Vorwahl ein, zum Beispiel +1 809 555 1234.');
  else { run('UPDATE users SET phone = ? WHERE id = ?', phone, req.user.id); res.flash('success', 'Gracias. Su teléfono quedó guardado; puede cambiarlo en Mi cuenta.', 'Thank you. Your phone number is saved; you can change it in My account.', 'Danke. Ihre Telefonnummer ist gespeichert; Sie können sie unter Mein Konto ändern.'); }
  res.redirect(`/portal/casos/${req.case.id}#expediente`);
});

r.get('/casos/:id/mensajes.json', ownCase, cases.threadJson);

r.post('/casos/:id/mensajes', ownCase, (req, res) => {
  if (cases.sentBefore(req.case, req.user, req.body.key)) return res.redirect(req.body.back === 'portal' ? '/portal' : req.body.back === 'mensajes' ? `/portal/mensajes?c=${req.case.id}#mensajes` : `/portal/casos/${req.case.id}#mensajes`);
  const id = cases.addMessage(req.case, req.user, req.body.body, req.body.key);
  if (id) requestAnswered(req.case, true);
  if (!id) res.flash('error', 'Escriba un mensaje.', 'Write a message.', 'Schreiben Sie eine Nachricht.');
  else {
    // Leo answers at once what he can answer from the case and the firm's own written answers.
    const c = req.case, service = services.allById[c.service_id];
    const leo = require('../leo-file');
    const filed = leo.fileFromMessage(c, leo.prepare(c, service, checklistFor(c)), service, req.body.body);
    let reply = require('../leo-reply').replyTo(c, leo.prepare(c, service, checklistFor(c)), service, req.body.body);
    if (filed) {
      const got = (l) => [`${filed.label[l] || filed.label.en}: ${filed.value}`].concat(filed.extra.map((x) => `${x.label[l] || x.label.en}: ${x.value}`)).join('; ');
      const note = { es: `Lo anoté en su expediente (${got('es')}), así que no se lo vuelvo a preguntar.`, en: `I noted it in your file (${got('en')}), so I will not ask again.`, de: `Ich habe es in Ihrer Akte notiert (${got('de')}), daher frage ich nicht noch einmal.` };
      reply = reply ? { es: note.es + ' ' + reply.es, en: note.en + ' ' + reply.en, de: note.de + ' ' + (reply.de || reply.en) } : { es: note.es + ' Su abogado también tiene su mensaje.', en: note.en + ' Your lawyer has your message too.', de: note.de + ' Ihre Anwältin oder Ihr Anwalt hat Ihre Nachricht ebenfalls.' };
    }
    if (reply && !c.quote_accepted_at) reply = require('../wording').preHireAll(reply);
    if (reply && typeof id === 'number') run('UPDATE messages SET leo_reply = ? WHERE id = ?', JSON.stringify(reply), id);
  }
  if (req.body.back === 'portal') { if (id) { res.flash('ok', 'Mensaje enviado. Queda guardado en su caso, junto con toda la conversación.', 'Message sent. It is saved in your case, with the whole conversation.', 'Nachricht gesendet. Sie ist in Ihrem Fall gespeichert, mit dem ganzen Gespräch.'); res.moment('sent'); res.flashNow(nowLine(req.case.id)); } return res.redirect('/portal'); }
  if (req.body.back === 'mensajes') return res.redirect(`/portal/mensajes?c=${req.case.id}#mensajes`);
  res.redirect(`/portal/casos/${req.case.id}#mensajes`);
});

// A voice note recorded in the conversation (public/js/app.js). Sent by the page's script, which reloads the thread.
r.post('/casos/:id/nota-de-voz', ownCase, cases.receiveFile, (req, res) => {
  if (!sec.csrfValid(req)) { cases.discardFile(req); return res.status(403).json({ ok: false }); }
  if (req.uploadError || !cases.isVoiceFile(req.file)) { cases.discardFile(req); return res.status(400).json({ ok: false }); }
  if (cases.sentBefore(req.case, req.user, req.body.key)) { cases.discardFile(req); return res.json({ ok: true }); }
  cases.addVoice(req.case, req.user, req.file, req.body.secs, req.body.key);
  requestAnswered(req.case, true);
  res.json({ ok: true });
});

// The case's document list; an item the client said they do not have ("No tengo este documento") is marked
// `skipped` and counts as settled everywhere a page says what is still missing.
function checklistFor(c) {
  const skipped = require('../leo-file').skippedSlots(c.id);
  return cases.checklist(c).map((x) => (skipped.has(x.i) && !x.files.length ? Object.assign({}, x, { skipped: true }) : x));
}
const stillOpen = (x) => !x.files.length && !x.skipped;

// The client did something on a case that waits on them (before: the case as it was). Once that answers what the lawyer
// asked for, the lawyer gets one notice per request; a message already sends its own.
function requestAnswered(before, noticeSent = false) {
  const rq = require('../client-request'), ask = rq.open(before, cases.checklist(before));
  if (!ask || get("SELECT 1 AS x FROM case_facts WHERE case_id = ? AND key = '_answered' AND value = ?", before.id, String(ask.id))) return;
  if (!rq.answered(cases.loadCase(before.id), ask)) return;
  run("INSERT INTO case_facts (case_id, key, value, created_at) VALUES (?, '_answered', ?, ?) ON CONFLICT(case_id, key) DO UPDATE SET value = excluded.value, created_at = excluded.created_at", before.id, String(ask.id), now());
  if (!noticeSent) notify(cases.lawyerEmail(before), 'request_answered', { ref: before.ref, caseId: before.id });
}

// The one thing the client should do now (or a reassurance that nothing is needed).
// "What happens now" under a success message: the case's next step after the client's action, in one calm line.
// Only the step's title: no amounts, no times.
// Mis documentos: every paper of every case in one place. What is still missing (with its upload box),
// what the firm sent (to sign or to keep), what the client delivered, and the documents made from templates.
r.get('/documentos', (req, res) => {
  const leo = require('../leo-file');
  const myCases = all(`SELECT * FROM cases c WHERE ${require('../companies').seeSql(req.user.id)} ORDER BY id DESC`);
  const byId = {}, missing = [];
  for (const row of myCases) {
    const c = cases.loadCase(row.id); if (!c) continue;
    byId[c.id] = c;
    if (['completed', 'closed'].includes(c.status)) continue;
    const service = services.allById[c.service_id];
    const items = leo.prepare(c, service, checklistFor(c)).docs.items.filter(stillOpen);
    if (items.length) missing.push({ c, items });
  }
  const docs = myCases.length ? all(
    `SELECT d.id, d.case_id, d.original_name, d.stored_name, d.label, d.size, d.created_at, d.sign_requested, d.signed_at, d.uploader_id, u.role AS uploader_role
       FROM documents d JOIN users u ON u.id = d.uploader_id
      WHERE d.case_id IN (${myCases.map(() => '?').join(',')}) AND d.removed_at IS NULL AND d.label IS NOT 'voice' ORDER BY d.id DESC`,
    ...myCases.map((c) => c.id)
  ) : [];
  const fromFirm = docs.filter((d) => d.uploader_role === 'admin');
  const toSign = fromFirm.filter((d) => d.sign_requested && !d.signed_at);
  const made = all('SELECT id, title, updated_at FROM generated_docs WHERE user_id = ? ORDER BY updated_at DESC', req.user.id);
  res.render('portal/documents', {
    title: res.locals.tr('Mis documentos', 'My documents', 'Meine Dokumente'),
    byId, missing, toSign, fromFirm: fromFirm.filter((d) => !toSign.includes(d)), mine: docs.filter((d) => d.uploader_role !== 'admin'), made, VIEWABLE, services,
  });
});

// Mis pagos: every fee of every case, what is confirmed, what is being checked and what is due now,
// plus the consultations. Amounts come from pay.plan (the same as the case page), never recomputed here.
// Buscar en mi oficina (src/office-search.js): the client's own cases, messages and documents.
// What Leo says to "¿Cómo va mi caso?" in the chat: each open case with its next step, the same one its page shows.
r.get('/leo.json', (req, res) => {
  const { L } = res.locals, tr = res.locals.tr;
  const mine = all(`SELECT * FROM cases c WHERE ${require('../companies').seeSql(req.user.id)} AND status != 'closed' ORDER BY status = 'completed', updated_at DESC, id DESC LIMIT 3`);
  const live = mine.filter((c) => c.status !== 'completed');
  const open = (live.length ? live : mine.slice(0, 1)).map((row) => {
    const c = cases.loadCase(row.id), n = nextStep(c, checklistFor(c)), sv = services.allById[c.service_id];
    return { id: c.id, ref: c.ref, service: sv ? L(sv.name) : '', wait: !n || Boolean(n.wait),
      title: n ? L(n.title) : tr('Su caso está terminado', 'Your case is finished', 'Ihr Fall ist abgeschlossen'), text: n ? L(n.text) : '',
      href: (n && n.href) || `/portal/casos/${c.id}`, cta: n && n.cta ? L(n.cta) : tr('Ver mi caso', 'See my case', 'Meinen Fall ansehen') };
  });
  res.set('Cache-Control', 'no-store').json({ cases: open });
});

r.get('/buscar', (req, res) => {
  const os = require('../office-search');
  const q = String(req.query.q || '').slice(0, 80);
  res.render('portal/search', { title: res.locals.tr('Buscar en mi oficina', 'Search my office', 'In meinem Büro suchen'), q, found: q ? os.search(req.user.id, q) : null, hl: os.highlight, services });
});

// Cuentas de empresa (src/companies.js): the company, its team, and the invitations. Administrators manage the team;
// anyone may leave it. Cases opened for the company are the team's (ownCase).
// "Enviar otra vez" on an invitation (company team, trusted person): a few an hour at most.
const resendOk = (req, res) => {
  if (!sec.rateLimited('reinvite:' + req.user.id, 10, 60 * 60e3)) return true;
  res.flash('error', 'Ya reenvió varias invitaciones. Vuelva a intentarlo en una hora.', 'You have already resent several invitations. Try again in an hour.', 'Sie haben schon mehrere Einladungen erneut gesendet. Versuchen Sie es in einer Stunde wieder.');
  return false;
};
const resent = (res, email) => res.flash('ok', `Invitación enviada otra vez a ${email}. Dígale que revise también el correo no deseado.`, `Invitation sent again to ${email}. Ask them to check their spam folder too.`, `Einladung erneut an ${email} gesendet. Bitten Sie die Person, auch im Spam-Ordner nachzusehen.`);
const coErr = {
  name: ['Escriba el nombre de la empresa.', 'Enter the company name.', 'Geben Sie den Namen des Unternehmens ein.'],
  person: ['Escriba el nombre de la persona.', 'Enter the person’s name.', 'Geben Sie den Namen der Person ein.'],
  rnc: ['El RNC tiene 9 dígitos (o la cédula 11). Revise el número, o déjelo en blanco.', 'An RNC has 9 digits (or a cédula 11). Check the number, or leave it blank.', 'Eine RNC hat 9 Ziffern (oder eine Cédula 11). Prüfen Sie die Nummer oder lassen Sie das Feld leer.'],
  email: ['Escriba un correo electrónico válido.', 'Enter a valid email address.', 'Geben Sie eine gültige E-Mail-Adresse ein.'],
  dup: ['Esa persona ya está en el equipo o ya tiene una invitación.', 'That person is already on the team or already has an invitation.', 'Diese Person ist schon im Team oder hat bereits eine Einladung.'],
  many: ['El equipo ya tiene el máximo de personas. Quite a alguien antes de invitar.', 'The team already has the most people allowed. Remove someone before inviting.', 'Das Team hat bereits die Höchstzahl an Personen. Entfernen Sie jemanden, bevor Sie einladen.'],
  'last-admin': ['El equipo necesita al menos un administrador. Nombre a otra persona administradora primero.', 'The team needs at least one administrator. Make someone else an administrator first.', 'Das Team braucht mindestens eine Person mit Verwaltungsrechten. Ernennen Sie zuerst jemand anderen.'],
};
const coFlash = (res, k) => res.flash('error', ...(coErr[k] || coErr.name));
// `bad`: the form that came back with an error ({ co, form, error, typed }), open and as it was typed.
const companyView = (req, res, status = 200, bad = null) => {
  const co = require('../companies');
  const mine = co.forUser(req.user.id).map((x) => ({ ...x, team: co.members(x.id),
    cases: all('SELECT id, ref, service_id, status, user_id FROM cases WHERE company_id = ? ORDER BY updated_at DESC', x.id) }));
  res.status(status).render('portal/company', { bad, title: res.locals.tr('Mi empresa', 'My company', 'Mein Unternehmen'), mine, services, max: co.MAX_MEMBERS, typed: { name: String(req.query.nombre || '').slice(0, 120), rnc: String(req.query.rnc || '').slice(0, 14) } });
};
r.get('/empresa', (req, res) => companyView(req, res));
r.post('/empresa', (req, res) => {
  const out = require('../companies').create(req.user, req.body);
  if (out.error) { coFlash(res, out.error); return res.redirect('/portal/empresa?' + new URLSearchParams({ nombre: String(req.body.name || '').slice(0, 120), rnc: String(req.body.rnc || '').slice(0, 14) }) + '#crear'); }
  res.flash('ok', 'Empresa creada. Ahora puede invitar a su equipo y abrir casos para la empresa.', 'Company created. You can now invite your team and open cases for the company.', 'Unternehmen angelegt. Sie können jetzt Ihr Team einladen und Fälle für das Unternehmen eröffnen.');
  res.redirect('/portal/empresa#co-' + out.company.id);
});
const coAdmin = (req, res, next) => {
  const co = require('../companies');
  if (!co.isAdmin(req.params.cid, req.user.id)) return res.status(404).render('error', { title: '404', code: 404 });
  req.company = co.byId(req.params.cid);
  next();
};
r.post('/empresa/:cid/datos', coAdmin, (req, res) => {
  const out = require('../companies').update(req.company.id, req.body);
  if (out.error) return companyView(req, res, 400, { co: req.company.id, form: 'datos', error: coErr[out.error], typed: req.body });
  res.flash('ok', 'Datos de la empresa guardados.', 'Company details saved.', 'Unternehmensdaten gespeichert.');
  res.redirect('/portal/empresa#co-' + req.company.id);
});
r.post('/empresa/:cid/invitar', coAdmin, (req, res) => {
  const out = require('../companies').invite(req.company, req.user, req.body);
  if (out.error) return companyView(req, res, 400, { co: req.company.id, form: 'invitar', error: out.error === 'name' ? coErr.person : coErr[out.error], typed: req.body });
  notify(out.member.email, 'company_invite', { name: req.user.name.split(' ')[0], path: '/empresa/invitacion/' + out.member.token, lang: req.user.lang });
  res.flash('ok', 'Invitación enviada a ' + out.member.email + '. Entrará al equipo cuando la acepte con ese correo.', 'Invitation sent to ' + out.member.email + '. They join the team when they accept it with that email.', 'Einladung an ' + out.member.email + ' gesendet. Die Person kommt ins Team, sobald sie mit dieser E-Mail-Adresse annimmt.');
  res.redirect('/portal/empresa#co-' + req.company.id);
});
r.post('/empresa/:cid/miembros/:mid/rol', coAdmin, (req, res) => {
  const co = require('../companies'), out = co.setRole(req.company.id, req.params.mid, req.body.role);
  const m = out === 'ok' && co.members(req.company.id).find((x) => x.id === Number(req.params.mid)), who = m && (m.user_name || m.name);
  if (out === 'last-admin') coFlash(res, out);
  else if (!m) res.flash('error', 'Esa persona ya no está en el equipo.', 'That person is no longer on the team.', 'Diese Person ist nicht mehr im Team.');
  else if (m.role === 'admin') res.flash('ok', `${who} ahora también administra el equipo.`, `${who} now manages the team too.`, `${who} verwaltet jetzt auch das Team.`);
  else res.flash('ok', `${who} ya no administra el equipo. Sigue viendo los casos de la empresa.`, `${who} no longer manages the team, but still sees the company cases.`, `${who} verwaltet das Team nicht mehr, sieht aber weiterhin die Fälle des Unternehmens.`);
  res.redirect('/portal/empresa#co-' + req.company.id);
});
// The same invitation again: the email got lost, the link did not change.
r.post('/empresa/:cid/miembros/:mid/reenviar', coAdmin, (req, res) => {
  const m = require('../companies').pending(req.company.id, req.params.mid);
  if (m && resendOk(req, res)) { notify(m.email, 'company_invite', { name: req.user.name.split(' ')[0], path: '/empresa/invitacion/' + m.token, lang: req.user.lang }); resent(res, m.email); }
  res.redirect('/portal/empresa#co-' + req.company.id);
});
// An administrator removes someone; anyone removes themself (leaves the team).
r.post('/empresa/:cid/miembros/:mid/quitar', (req, res) => {
  const co = require('../companies');
  const me = co.membership(req.params.cid, req.user.id);
  if (!me || (me.id !== Number(req.params.mid) && me.role !== 'admin')) return res.status(404).render('error', { title: '404', code: 404 });
  const out = co.remove(me.company_id, req.params.mid);
  if (out === 'last-admin') coFlash(res, out);
  else if (me.id === Number(req.params.mid)) { res.flash('ok', 'Salió del equipo. Ya no verá los casos de la empresa.', 'You left the team. You will no longer see the company cases.', 'Sie haben das Team verlassen. Sie sehen die Fälle des Unternehmens nicht mehr.'); return res.redirect('/portal'); }
  else res.flash('ok', 'Quitado del equipo. Ya no ve los casos de la empresa.', 'Removed from the team. They no longer see the company cases.', 'Aus dem Team entfernt. Die Person sieht die Fälle des Unternehmens nicht mehr.');
  res.redirect('/portal/empresa#co-' + me.company_id);
});

// Recomendar Juris (src/referrals.js): the client's own link. No rewards; the client is never told who used it.
r.get('/recomendar', (req, res) => {
  const code = require('../referrals').codeFor(req.user.id);
  if (!code) return res.redirect('/portal');
  res.render('portal/refer', { title: res.locals.tr('Recomendar ' + firm.name, 'Recommend ' + firm.name, firm.name + ' empfehlen'), link: require('../notify').BASE_URL + '/r/' + code });
});

r.get('/pagos', (req, res) => {
  const rows = all(`SELECT * FROM cases c WHERE ${require('../companies').seeSql(req.user.id)} AND quote_amount IS NOT NULL ORDER BY id DESC`);
  const when = (caseId, kind) => { const e = get('SELECT created_at FROM case_events WHERE case_id = ? AND kind = ? ORDER BY id DESC LIMIT 1', caseId, kind); return e ? e.created_at : null; };
  const over = pay.over;   // closed: nothing (more) is asked for
  // A price on a case that ended without hiring is no longer an offer.
  const items = rows.filter((c) => !(!c.quote_accepted_at && c.payment_status === 'none' && ['closed', 'completed'].includes(c.status))).map((c) => {
    const p = pay.plan(c), t = pay.tally(c);
    const receipts = all(
      `SELECT d.id, d.original_name, d.created_at FROM documents d JOIN users u ON u.id = d.uploader_id
        WHERE d.case_id = ? AND d.label = 'payment' AND u.role <> 'admin' AND d.removed_at IS NULL ORDER BY d.id`, c.id);
    // One row per payment: the first (all of it, the first half or the advance), then the balance when there is one.
    const lines = [{
      key: p.advance ? 'advance' : p.split ? 'first' : 'full', amount: p.first,
      state: over(c) && c.payment_status === 'none' ? 'over' : c.payment_status, at: c.payment_status === 'paid' ? when(c.id, 'paid') : null,
    }];
    if (p.split || (p.advance && p.owed != null && p.balance > 0)) lines.push({
      key: p.advance ? 'share' : 'second', amount: p.balance,
      state: over(c) && c.balance_status === 'none' ? 'over' : c.balance_status === 'paid' ? 'paid' : c.balance_status === 'reported' ? 'reported' : p.phase === 'balance' ? 'due' : 'later',
      at: c.balance_status === 'paid' ? when(c.id, 'balance_paid') : null,
    });
    // Each confirmed line gets its receipt, and the invoice request made for it, if any.
    const rcs = billing.caseReceipts(c);
    lines.forEach((l, i) => { l.rc = rcs.find((x) => x.part === i + 1) || null; if (l.rc) l.inv = billing.requestFor(req.user.id, { caseId: c.id, part: l.rc.part }); });
    return { c, p, t, lines, receipts, service: services.allById[c.service_id], accepted: Boolean(c.quote_accepted_at), over: over(c) };
  });
  const consults = all(`SELECT * FROM consultations WHERE user_id = ? AND (pay_status IN ('paid','reported') OR status IN ('requested','confirmed','done')) ORDER BY starts_at DESC`, req.user.id);
  for (const k of consults) { k.rc = billing.consultReceipt(k, firm.consultation.dop); if (k.rc) k.inv = billing.requestFor(req.user.id, { consultId: k.id }); }
  const me = get('SELECT name, billing_name, billing_id FROM users WHERE id = ?', req.user.id);
  // What to pay now, one row each: the consultation first (its time is only held until a deadline), then the cases.
  const dues = [];
  for (const k of consults) {
    k.credit = k.credited_case_id ? get('SELECT id, ref FROM cases WHERE id = ?', k.credited_case_id) : null;
    if (k.status === 'requested' && k.pay_status === 'due') dues.push({ consult: k, amount: firm.consultation.dop, currency: 'DOP', until: new Date(require('../slots').holdEnds(k)).toISOString(), href: `/portal/consultas/${k.id}/pago` });
  }
  for (const it of items) if (it.accepted && !it.over && it.p.due && it.p.state !== 'reported') {
    const n = it.p.phase === 'first' ? nextStep(cases.loadCase(it.c.id), checklistFor(it.c)) : null;
    dues.push({ it, amount: it.p.due, currency: it.p.currency || 'DOP', key: it.lines[it.p.phase === 'first' ? 0 : 1].key,
      early: Boolean(n && !String(n.href || '').endsWith('#honorarios')), href: `/portal/casos/${it.c.id}#honorarios` });   // early: Leo still asks for something else first
  }
  // On the page: what is due first, then what is under way, then what is paid or closed; the newest first in each.
  const rank = ({ p, over }) => (over || p.phase === 'done' ? 2 : p.due && p.state !== 'reported' ? 0 : 1);
  items.sort((x, y) => rank(x) - rank(y));
  // Totals per currency: confirmed so far, and due now (accepted cases only).
  const sums = {};
  const add = (cur, k, n) => { if (!n) return; sums[cur] = sums[cur] || { paid: 0, due: 0, checking: 0 }; sums[cur][k] += n; };
  for (const it of items) {
    add(it.p.currency || 'DOP', 'paid', it.t.paid);
    if (it.accepted && !it.over && it.p.due && it.p.state !== 'reported') add(it.p.currency || 'DOP', 'due', it.p.due);
    if (it.accepted && it.p.state === 'reported') add(it.p.currency || 'DOP', 'checking', it.p.due);
  }
  for (const k of consults) if (k.status !== 'cancelled' || (k.pay_status === 'paid' && k.credited_case_id)) add('DOP', k.pay_status === 'paid' ? 'paid' : k.pay_status === 'reported' ? 'checking' : 'due', k.pay_status === 'paid' || k.pay_status === 'reported' || k.status === 'requested' ? firm.consultation.dop : 0);
  res.render('portal/payments', { title: res.locals.tr('Mis pagos', 'My payments', 'Meine Zahlungen'), items, consults, sums, dues, services, me, billing });
});

function nowLine(caseId, unless) {
  const c = cases.loadCase(caseId);
  const n = c && nextStep(c, checklistFor(c));
  if (!n || !n.title || n.icon === unless) return null;
  const t = (l) => { const s = String(n.title[l] || n.title.en).trim(); return /[.!?…]$/.test(s) ? s : s + '.'; };
  return n.wait
    ? { es: `Qué pasa ahora: ${t('es')} Usted no tiene que hacer nada; lo verá aquí.`, en: `What happens now: ${t('en')} There is nothing for you to do; you will see it here.`, de: `Wie es weitergeht: ${t('de')} Sie müssen nichts tun; Sie sehen es hier.` }
    : { es: `Lo siguiente: ${t('es')}`, en: `Next: ${t('en')}`, de: `Als Nächstes: ${t('de')}` };
}

function nextStep(c, checklist) {
  const b = (es, en, de) => (de ? { es, en, de } : { es, en });
  const has = require('../ready')();
  const base = `/portal/casos/${c.id}`;
  const act = (icon, title, text, href, cta) => ({ icon, title, text, href, cta, wait: false });
  const wait = (icon, title, text) => ({ icon, title, text, wait: true });
  const pp = pay.plan(c);
  // The advance counts in full: what a paid consultation covered of it is said, so the sum adds up
  const withConsult = (l) => (pp.credit ? { es: ` (con los ${money(pp.credit, c.quote_currency)} de su consulta)`, en: ` (including ${money(pp.credit, c.quote_currency)} for your consultation)`, de: ` (einschließlich ${money(pp.credit, c.quote_currency)} für Ihre Beratung)` }[l] : '');
  if (pp.phase === 'balance' && pp.deal && pp.state !== 'reported')
    return act('💳', b('Ya se conoce el valor: pague el saldo', 'The value is known: pay the balance', 'Der Wert steht fest: Bezahlen Sie den Restbetrag'), b(`Valor de la operación: ${money(pp.recovered, c.quote_currency)}. Sus honorarios son ${money(pp.owed, c.quote_currency)}; ya pagó ${money(pp.first + pp.credit, c.quote_currency)} al empezar${withConsult('es')}, así que queda ${money(pp.balance, c.quote_currency)}.`, `Value of the transaction: ${money(pp.recovered, c.quote_currency)}. Your fee is ${money(pp.owed, c.quote_currency)}; you paid ${money(pp.first + pp.credit, c.quote_currency)} to start${withConsult('en')}, so ${money(pp.balance, c.quote_currency)} is left.`, `Wert des Geschäfts: ${money(pp.recovered, c.quote_currency)}. Ihr Honorar beträgt ${money(pp.owed, c.quote_currency)}; ${money(pp.first + pp.credit, c.quote_currency)} haben Sie zum Start bezahlt${withConsult('de')}, es bleiben also ${money(pp.balance, c.quote_currency)}.`), `${base}#honorarios`, b('Ver cómo pagar', 'See how to pay', 'So bezahlen Sie'));
  if (pp.phase === 'balance' && pp.advance && pp.state !== 'reported')
    return act('💳', b('Se recuperó dinero en su caso: pague el saldo', 'Money was recovered in your case: pay the balance', 'In Ihrem Fall wurde Geld beigetrieben: Bezahlen Sie den Restbetrag'), b(`Se recuperaron ${money(pp.recovered, c.quote_currency)}. Sus honorarios son el ${pp.pct}%, ${money(pp.owed, c.quote_currency)}; ya pagó ${money(pp.first + pp.credit, c.quote_currency)} al empezar${withConsult('es')}, así que queda ${money(pp.balance, c.quote_currency)}.`, `${money(pp.recovered, c.quote_currency)} was recovered. Your fee is ${pp.pct}%, ${money(pp.owed, c.quote_currency)}; you paid ${money(pp.first + pp.credit, c.quote_currency)} to start${withConsult('en')}, so ${money(pp.balance, c.quote_currency)} remains.`, `Beigetrieben wurden ${money(pp.recovered, c.quote_currency)}. Ihr Honorar beträgt ${pp.pct}%, also ${money(pp.owed, c.quote_currency)}; ${money(pp.first + pp.credit, c.quote_currency)} haben Sie zum Start bezahlt${withConsult('de')}, es bleiben also ${money(pp.balance, c.quote_currency)}.`), `${base}#honorarios`, b('Ver cómo pagar', 'See how to pay', 'So bezahlen Sie'));
  if ((c.status === 'completed' || pp.advance) && pp.phase === 'balance') {
    return pp.state === 'reported'
      ? wait('🔎', b('Estamos verificando el pago del saldo', 'We are verifying the balance payment', 'Wir prüfen die Restzahlung'), b('Recibimos su comprobante. Le confirmamos aquí en cuanto lo verifiquemos.', 'We received your receipt. We will confirm here as soon as we verify it.', 'Wir haben Ihren Beleg erhalten. Wir bestätigen hier, sobald wir ihn geprüft haben.'))
      : act('💳', b('Su caso terminó: pague el saldo', 'Your case is finished: pay the balance', 'Ihr Fall ist abgeschlossen: Bezahlen Sie den Restbetrag'), b(`Queda la segunda mitad de los honorarios: ${money(pp.balance, c.quote_currency)}. Transfiera y suba una foto del comprobante.`, `The second half of the fee is due: ${money(pp.balance, c.quote_currency)}. Transfer it and upload a photo of the receipt.`, `Die zweite Hälfte des Honorars ist fällig: ${money(pp.balance, c.quote_currency)}. Überweisen Sie sie und laden Sie ein Foto des Belegs hoch.`), `${base}#honorarios`, b('Ver cómo pagar', 'See how to pay', 'So bezahlen Sie'));
  }
  if (c.status === 'closed') return null;
  const toSign = c.documents.find((d) => d.sign_requested && !d.signed_at);
  if (toSign) return act('✍️', b('Firme su documento', 'Sign your document', 'Unterschreiben Sie Ihr Dokument'), b(`«${toSign.original_name}» está listo para su firma. Toma un minuto.`, `“${toSign.original_name}” is ready for your signature. It takes a minute.`, `„${toSign.original_name}“ ist bereit zur Unterschrift. Das dauert eine Minute.`), `${base}/firmar/${toSign.id}`, b('Revisar y firmar', 'Review and sign', 'Prüfen und unterschreiben'));
  if (c.status === 'completed') return null;
  if (!c.quote_amount) {
    const pct = (services.allById[c.service_id] || {}).pct;
    const fee = pct ? b(`Sus honorarios son el ${pct.n}% ${pct.of.es}. `, `Your fee is ${pct.n}% ${pct.of.en}. `, `Ihr Honorar beträgt ${pct.n}% ${pct.of.de || pct.of.en}. `) : b('', '');
    // Before hiring: "un abogado de Juris", never "su abogado".
    return wait('🧮', b('Un abogado de Juris prepara su acuerdo', 'A Juris lawyer is preparing your agreement', 'Das Juris-Anwaltsteam bereitet Ihre Vereinbarung vor'), b(`${fee.es}Un abogado de Juris le confirma aquí sobre qué suma se calcula y le avisamos en cuanto esté. Mientras tanto puede subir sus documentos.`, `${fee.en}A Juris lawyer confirms here the sum it is calculated on, and we let you know as soon as it is ready. Meanwhile you can upload your documents.`, `${fee.de || fee.en || ''}Ein Anwalt oder eine Anwältin von Juris bestätigt hier, auf welche Summe es berechnet wird, und wir melden uns, sobald es so weit ist. In der Zwischenzeit können Sie Ihre Dokumente hochladen.`));
  }
  if (!c.quote_accepted_at) return act('🤝', b('Confirme y contrate', 'Confirm and hire', 'Bestätigen und beauftragen'), b('Revise el precio y contrate con un toque. Contratar no le cobra nada hoy, y sus documentos ya los puede subir.', 'Check the price and hire with one tap. Hiring charges nothing, and you can already upload your documents.', 'Prüfen Sie den Preis und beauftragen Sie mit einem Tippen. Die Beauftragung kostet nichts, und Ihre Dokumente können Sie schon hochladen.'), `${base}#honorarios`, b('Ver precio y contratar', 'See price and hire', 'Preis ansehen und beauftragen'));
  // What the lawyer asked for comes before Leo's questions, the documents and the payment, until the client answers it.
  const rq = require('../client-request'), ask = rq.open(c, checklist), answered = Boolean(ask) && rq.answered(c, ask);
  if (c.status === 'waiting_client' && !answered) return requestStep(c, ask, rq, act, b);
  const missing = checklist.filter(stillOpen).length;
  // Leo's questions come before the documents, as on the case page: the client sees the same next thing in both places.
  {
    const lf = require('../leo-file').prepare(c, services.allById[c.service_id], checklist);
    const open = lf.info.facts.filter((f) => !f.done).length;
    if (lf.step && lf.step.kind === 'ask' && open) return act('📝', b(open === 1 ? 'Leo tiene 1 pregunta' : `Leo tiene ${open} preguntas`, open === 1 ? 'Leo has 1 question' : `Leo has ${open} questions`, open === 1 ? 'Leo hat 1 Frage' : `Leo hat ${open} Fragen`), b('Respóndalas con sus palabras; si no sabe algo, escriba «no sé».', 'Answer in your own words; if you do not know something, write “I don’t know”.', 'Antworten Sie in eigenen Worten; wenn Sie etwas nicht wissen, schreiben Sie „Weiß ich nicht“.'), `${base}#expediente`, b('Responder', 'Answer', 'Antworten'));
  }
  // The starting payment is asked for last, once the documents are in (it can be made earlier from the fees section).
  if (c.payment_status === 'none' && missing) return act('📤', b(missing === 1 ? 'Falta 1 documento' : `Faltan ${missing} documentos`, missing === 1 ? '1 document to go' : `${missing} documents to go`, missing === 1 ? 'Es fehlt 1 Dokument' : `Es fehlen ${missing} Dokumente`), b('Una foto clara desde su celular es suficiente. El pago inicial se lo pedimos cuando esté todo.', 'A clear photo from your phone is enough. We ask for the starting payment once everything is in.', 'Ein deutliches Foto mit dem Handy genügt. Die Startzahlung fordern wir an, sobald alles da ist.'), `${base}#documentos`, b('Subir documentos', 'Upload documents', 'Dokumente hochladen'));
  // Without bank details on file the lawyer sends them by message: never point the client at an account that is not there.
  if (c.payment_status === 'none' && !has.bank) return act('💳', b('Haga su pago', 'Make your payment', 'Zahlung leisten'), b('Su abogado le envía los datos de la cuenta por mensaje en esta Oficina Digital. Cuando haya transferido, suba una foto del comprobante.', 'Your lawyer sends the account details by message in this portal. Once you have transferred, upload a photo of the receipt.', 'Ihre Anwältin oder Ihr Anwalt schickt Ihnen die Kontodaten per Nachricht in diesem Portal. Laden Sie nach der Überweisung ein Foto des Belegs hoch.'), `${base}#honorarios`, b('Ver cómo pagar', 'See how to pay', 'So bezahlen Sie'));
  if (c.payment_status === 'none') return act('💳', b('Haga su pago', 'Make your payment', 'Zahlung leisten'), b('Transfiera a la cuenta de la firma y suba una foto del comprobante.', 'Transfer to the firm’s account and upload a photo of the receipt.', 'Überweisen Sie auf das Konto der Kanzlei und laden Sie ein Foto des Belegs hoch.'), `${base}#honorarios`, b('Ver cómo pagar', 'See how to pay', 'So bezahlen Sie'));
  if (c.payment_status === 'reported' && missing) return act('📤', b('Mientras verificamos su pago, suba sus documentos', 'While we verify your payment, upload your documents', 'Während wir Ihre Zahlung prüfen, laden Sie Ihre Dokumente hoch'), b(`Recibimos su comprobante y le confirmamos aquí al verificarlo. Para adelantar, ${missing === 1 ? 'falta 1 documento' : 'faltan ' + missing + ' documentos'}.`, `We received your receipt and will confirm here once verified. To get ahead, ${missing === 1 ? '1 document is' : missing + ' documents are'} still missing.`, `Wir haben Ihren Beleg erhalten und bestätigen hier, sobald er geprüft ist. Damit es schneller geht: ${missing === 1 ? 'Es fehlt noch 1 Dokument' : 'Es fehlen noch ' + missing + ' Dokumente'}.`), `${base}#documentos`, b('Subir documentos', 'Upload documents', 'Dokumente hochladen'));
  if (c.payment_status === 'reported') return wait('🔎', b('Estamos verificando su pago', 'We are verifying your payment', 'Wir prüfen Ihre Zahlung'), b('Recibimos su comprobante. Le confirmamos aquí en cuanto lo verifiquemos.', 'We received your receipt. We will confirm here as soon as we verify it.', 'Wir haben Ihren Beleg erhalten. Wir bestätigen hier, sobald wir ihn geprüft haben.'));
  if (missing) return act('📤', b(missing === 1 ? 'Falta 1 documento' : `Faltan ${missing} documentos`, missing === 1 ? '1 document to go' : `${missing} documents to go`, missing === 1 ? 'Es fehlt 1 Dokument' : `Es fehlen ${missing} Dokumente`), b('Una foto clara desde su celular es suficiente.', 'A clear photo from your phone is enough.', 'Ein deutliches Foto mit dem Handy genügt.'), `${base}#documentos`, b('Subir documentos', 'Upload documents', 'Dokumente hochladen'));
  if (answered) return Object.assign(wait('🔎', b('Recibimos lo que envió', 'We received what you sent', 'Wir haben erhalten, was Sie geschickt haben'), b('Un abogado de Juris lo revisa. Si hace falta algo más, se lo pedimos aquí.', 'A Juris lawyer is reviewing it. If anything else is needed, we ask you here.', 'Das Juris-Anwaltsteam prüft es. Wenn noch etwas fehlt, bitten wir Sie hier darum.')), { review: true });
  // Filed with an outside office (src/outside.js): say where it is, not that we are working on it.
  if (c.outside_at) {
    const at = (l) => require('../outside').nameOf(c, (x) => x[l]);
    return wait('⚖️', b(`Su expediente está en: ${at('es')}`, `Your file is at: ${at('en')}`, `Ihre Akte liegt bei: ${at('de')}`), b('Esperamos la respuesta de esa oficina. No tiene que hacer nada; le avisamos aquí y por correo.', 'We are waiting for that office to reply. There is nothing for you to do; we will tell you here and by email.', 'Wir warten auf die Antwort dieser Stelle. Sie müssen nichts tun; wir sagen Ihnen hier und per E-Mail Bescheid.'));
  }
  return wait('⚖️', b('Estamos trabajando en su caso', 'We are working on your case', 'Wir arbeiten an Ihrem Fall'), b('No tiene que hacer nada ahora. Cada avance aparecerá aquí.', 'You do not need to do anything now. Every update will appear here.', 'Sie müssen jetzt nichts tun. Jede Neuigkeit erscheint hier.'));
}

// The lawyer's request, quoted. A paper from the list: its upload box is the main button (slot, drawn in the case's card);
// anything else: a reply, with the upload one tap away.
function requestStep(c, ask, rq, act, b) {
  const base = `/portal/casos/${c.id}`, slot = ask ? rq.pending(c, ask)[0] : undefined;
  const text = ask && ask.body ? b(`Su abogado le pide: «${ask.body}»`, `Your lawyer asks: “${ask.body}”`, `Ihre Anwältin oder Ihr Anwalt bittet Sie: „${ask.body}“`) : b('Su abogado necesita algo de usted para continuar. Escríbale y le dice qué hace falta.', 'Your lawyer needs something from you to continue. Send a message and they will tell you what is missing.', 'Ihre Anwältin oder Ihr Anwalt braucht etwas von Ihnen, um weiterzumachen. Schreiben Sie eine Nachricht, und Sie erfahren, was fehlt.');
  const title = b('Necesitamos algo de usted', 'We need something from you', 'Wir brauchen etwas von Ihnen');
  const reply = b('Responder al abogado', 'Reply to the lawyer', 'Dem Anwaltsteam antworten');
  if (slot !== undefined) return Object.assign(act('💬', title, text, `${base}#expediente`, b('Subir el documento', 'Upload the document', 'Dokument hochladen')), { slot, alt: { href: `${base}#mensajes`, cta: b('o escribir al abogado', 'or write to the lawyer', 'oder dem Anwaltsteam schreiben') } });
  return Object.assign(act('💬', title, text, `${base}#mensajes`, reply), { alt: { href: `${base}#documentos`, cta: b('o subir un documento', 'or upload a document', 'oder ein Dokument hochladen') } });
}

function handleUpload(req, res, label, hash = '#documentos', page = null) {
  const back = `${page || '/portal/casos/' + req.case.id}${hash}`;
  if (!sec.csrfValid(req)) {
    cases.discardFile(req);
    return res.status(403).render('error', { title: '403', code: 403 });
  }
  if (req.uploadError || !req.file) {
    // Say which rule the file broke, so the client knows what to change.
    const tooBig = req.uploadError && req.uploadError.code === 'LIMIT_FILE_SIZE';
    if (tooBig) res.flash('error', `Ese archivo pasa de ${cases.MAX_FILE_MB} MB y no se guardó. Pruebe con una foto más pequeña o un PDF.`, `That file is over ${cases.MAX_FILE_MB} MB and was not saved. Try a smaller photo or a PDF.`, `Diese Datei ist größer als ${cases.MAX_FILE_MB} MB und wurde nicht gespeichert. Versuchen Sie es mit einem kleineren Foto oder einem PDF.`);
    else if (req.uploadError && req.uploadError.code === 'EMPTY') res.flash('error', 'Ese archivo llegó vacío y no se guardó. Si está en la nube (Drive, iCloud), descárguelo primero a su teléfono y súbalo de nuevo.', 'That file arrived empty and was not saved. If it is in the cloud (Drive, iCloud), download it to your phone first and upload it again.', 'Diese Datei kam leer an und wurde nicht gespeichert. Wenn sie in der Cloud liegt (Drive, iCloud), laden Sie sie zuerst auf Ihr Handy und dann erneut hoch.');
    else if (req.uploadError) res.flash('error', 'No pudimos recibir el archivo y no se guardó. Inténtelo de nuevo; si se repite, escríbale a su abogado por mensaje.', 'We could not receive the file and it was not saved. Please try again; if it happens again, send your lawyer a message.', 'Wir konnten die Datei nicht empfangen, sie wurde nicht gespeichert. Bitte versuchen Sie es erneut; wenn es wieder passiert, schreiben Sie Ihrer Anwältin oder Ihrem Anwalt eine Nachricht.');
    else res.flash('error', `Ese tipo de archivo no se acepta y no se guardó. Use una foto, PDF, Word o Excel de hasta ${cases.MAX_FILE_MB} MB.`, `That file type is not accepted and was not saved. Use a photo, PDF, Word or Excel file up to ${cases.MAX_FILE_MB} MB.`, `Dieser Dateityp wird nicht angenommen, die Datei wurde nicht gespeichert. Verwenden Sie ein Foto, eine PDF-, Word- oder Excel-Datei bis ${cases.MAX_FILE_MB} MB.`);
    return res.redirect(back);
  }
  const seen = require('../leo-file').checkUpload(req.case, req.file, label);
  if (seen.dup && label !== 'payment') {
    cases.discardFile(req);
    if (req.body && req.body.espera) return res.json({ ok: true });
    res.flash('ok', `Ese archivo ya me lo había enviado («${seen.dup.original_name}»), así que no lo guardé dos veces. Si quería enviar otro, elíjalo de nuevo.`, `You had already sent me that file (“${seen.dup.original_name}”), so I did not keep it twice. If you meant another one, choose it again.`, `Diese Datei hatten Sie mir schon geschickt („${seen.dup.original_name}“), ich habe sie daher nicht doppelt gespeichert. Wenn Sie eine andere meinten, wählen Sie sie erneut aus.`);
    return res.redirect(back);
  }
  cases.addDocument(req.case, req.user, req.file, label);
  if (label !== 'payment') requestAnswered(req.case);
  req.leoSmall = seen.small;
  return null;
}

r.post('/casos/:id/documentos', ownCase, cases.receiveFile, (req, res) => {
  const svc = services.allById[req.case.service_id];
  const slot = Number(req.body && req.body.slot);
  const label = String((req.body && req.body.slot) || '').trim() !== '' && cases.hasSlot(req.case, slot) ? `req:${slot}` : null;
  if (handleUpload(req, res, label) !== null) return;
  // Papers that waited in the browser until the case existed (public/js/papers.js), sent one after another: it tells the client itself
  if (req.body && req.body.espera) return res.json({ ok: true });
  // Tell the client how much of the list is left, so the next move is obvious.
  const left = label ? checklistFor(cases.loadCase(req.case.id)).filter(stillOpen).length : null;
  const more = { es: ' Si son varias páginas o archivos, añada los demás en «Documentos».', en: ' If there are several pages or files, add the others under “Documents”.', de: ' Wenn es mehrere Seiten oder Dateien sind, fügen Sie die anderen unter „Dokumente“ hinzu.' };
  // Several chosen at once (public/js/app.js sends them one by one; this is the last): say how many arrived
  const many = Math.min(99, Math.floor(Number(req.body && req.body.varios)) || 0);
  if (many > 1) {
    const to = left === null ? ['', '', ''] : left === 0 ? [' Ya entregó todos los documentos de la lista.', ' You have delivered every document on the list.', ' Sie haben jedes Dokument der Liste geliefert.']
      : [` ${left === 1 ? 'Falta 1 documento' : 'Faltan ' + left + ' documentos'} de la lista.`, ` ${left === 1 ? '1 document is' : left + ' documents are'} still missing from the list.`, ` ${left === 1 ? '1 Dokument fehlt' : left + ' Dokumente fehlen'} noch auf der Liste.`];
    res.flash('ok', `¡Recibidos! Sus ${many} archivos quedaron guardados en su caso.${to[0]}`, `Got them! Your ${many} files are saved in your case.${to[1]}`, `Erhalten! Ihre ${many} Dateien sind in Ihrem Fall gespeichert.${to[2]}`);
  } else if (left === null) res.flash('ok', '¡Recibido! Su documento quedó guardado en su caso.', 'Got it! Your document is saved in your case.', 'Erhalten! Ihr Dokument ist in Ihrem Fall gespeichert.');
  else if (left === 0) res.flash('ok', '¡Recibido! Ya entregó todos los documentos de la lista.' + more.es, 'Got it! You have delivered every document on the list.' + more.en, 'Erhalten! Sie haben jedes Dokument der Liste geliefert.' + more.de);
  else res.flash('ok', `¡Recibido! Su documento quedó guardado en su caso. ${left === 1 ? 'Falta 1 documento' : 'Faltan ' + left + ' documentos'} de la lista.${more.es}`, `Got it! Your document is saved in your case. ${left === 1 ? '1 document is' : left + ' documents are'} still missing from the list.${more.en}`, `Erhalten! Ihr Dokument ist in Ihrem Fall gespeichert. ${left === 1 ? '1 Dokument fehlt' : left + ' Dokumente fehlen'} noch auf der Liste.${more.de}`);
  // A tiny photo is kept, but Leo asks the client to look at it: the lawyer needs to read it.
  if (req.leoSmall) res.flash('ok', '¡Recibido! La foto se ve muy pequeña y quizás no se lea bien. Si al abrirla no se distingue el texto, tómela otra vez más de cerca y súbala.', 'Got it! The photo looks very small and may not be readable. If you cannot make out the text when you open it, take it again closer up and upload it.', 'Erhalten! Das Foto wirkt sehr klein und ist vielleicht nicht lesbar. Wenn Sie den Text beim Öffnen nicht erkennen, fotografieren Sie näher und laden Sie es erneut hoch.');
  res.moment('document');
  res.flashNow(nowLine(req.case.id, '📤')); // more documents: the message above already counts them
  if (req.body && req.body.back === 'portal') return res.redirect('/portal');
  if (req.body && req.body.back === 'documentos') return res.redirect('/portal/documentos#faltan');
  res.redirect(`/portal/casos/${req.case.id}${left ? '#expediente' : '#documentos'}`);
});

// Family access (src/case-shares.js): the client invites someone they trust to follow this case.
r.post('/casos/:id/familia', ownCase, (req, res) => {
  const sh = require('../case-shares'), c = req.case, t = res.locals.tr;
  const back = req.body.back === 'cuenta' ? '/cuenta#acceso' : `/portal/casos/${c.id}#familia`;   // from Mi cuenta → Quién ve mis casos
  if (req.body.action === 'resend') {
    const x = sh.forCase(c.id).find((y) => y.id === Number(req.body.share) && !y.user_id);
    if (x && resendOk(req, res)) { notify(x.email, 'share_invite', { name: req.user.name.split(' ')[0], path: '/invitacion/' + x.token, lang: req.user.lang }); resent(res, x.email); }
    return res.redirect(back);
  }
  if (req.body.action === 'remove') {
    const x = get('SELECT * FROM case_shares WHERE id = ? AND case_id = ? AND revoked_at IS NULL', Number(req.body.share), c.id);
    if (x && sh.revoke(c.id, x.id)) {
      cases.addEvent(c.id, 'share_removed', { body: x.name });
      res.flash('ok', `${x.name} ya no tiene acceso a este caso.`, `${x.name} no longer has access to this case.`, `${x.name} hat keinen Zugang mehr zu diesem Fall.`);
    }
    return res.redirect(back);
  }
  const out = sh.invite(c, req.user, req.body);
  if (out.error) {
    const m = {
      name: ['Escriba el nombre de la persona.', 'Write the person’s name.', 'Schreiben Sie den Namen der Person.'],
      email: ['Escriba un correo válido.', 'Write a valid email.', 'Geben Sie eine gültige E-Mail-Adresse ein.'],
      self: ['Ese es su propio correo. Escriba el de la otra persona.', 'That is your own email. Write the other person’s.', 'Das ist Ihre eigene E-Mail-Adresse. Geben Sie die der anderen Person ein.'],
      dup: ['Esa persona ya está invitada a este caso.', 'That person is already invited to this case.', 'Diese Person ist bereits zu diesem Fall eingeladen.'],
      many: [`Puede invitar hasta ${sh.MAX_PER_CASE} personas por caso. Quite a alguien antes de invitar a otra.`, `You can invite up to ${sh.MAX_PER_CASE} people per case. Remove someone before inviting another.`, `Sie können bis zu ${sh.MAX_PER_CASE} Personen pro Fall einladen. Entfernen Sie zuerst jemanden.`],
    }[out.error];
    res.flash('error', m[0], m[1], m[2]);
    return res.redirect(`/portal/casos/${c.id}#familia`);
  }
  cases.addEvent(c.id, 'share_added', { body: out.share.name + (out.share.can_upload ? ' · ' + t('puede subir documentos', 'may upload documents', 'darf Dokumente hochladen') : '') });
  notify(out.share.email, 'share_invite', { name: req.user.name.split(' ')[0], path: '/invitacion/' + out.share.token, lang: req.user.lang });
  res.flash('ok', `Le enviamos la invitación a ${out.share.name}. Cuando entre con ese correo, verá este caso.`, `We sent the invitation to ${out.share.name}. Once they sign in with that email, they will see this case.`, `Wir haben die Einladung an ${out.share.name} geschickt. Sobald sie sich mit dieser E-Mail-Adresse anmeldet, sieht sie diesen Fall.`);
  res.redirect(`/portal/casos/${c.id}#familia`);
});

// A case someone shared with this person: progress, dates, plan, documents; uploads if allowed. Nothing else.
function sharedCase(req, res, next) {
  const share = require('../case-shares').access(Number(req.params.id), req.user.id);
  const c = share && cases.loadCase(share.case_id);
  if (!c) return res.status(404).render('error', { title: '404', code: 404 });
  req.case = c; req.share = share;
  next();
}
const SHARED_HIDDEN = new Set(['voice', 'payment', 'invoice']);
r.get('/compartidos/:id', sharedCase, (req, res) => {
  const c = req.case;
  const owner = get('SELECT name FROM users WHERE id = ?', c.user_id);
  const docs = c.documents.filter((d) => !d.removed_at && !SHARED_HIDDEN.has(d.label));
  res.render('portal/shared-case', { title: c.ref, c, share: req.share, ownerName: owner ? owner.name.split(' ')[0] : '', service: services.allById[c.service_id], checklist: checklistFor(c), docs, VIEWABLE });
});
// The person who follows the case stops following it: their access ends now, and the case history says so.
r.post('/compartidos/:id/salir', sharedCase, (req, res) => {
  if (require('../case-shares').revoke(req.case.id, req.share.id)) cases.addEvent(req.case.id, 'share_removed', { body: req.share.name });
  res.flash('ok', 'Listo: ya no sigue ese caso.', 'Done: you no longer follow that case.', 'Erledigt: Sie verfolgen diesen Fall nicht mehr.');
  res.redirect('/portal');
});
r.post('/compartidos/:id/documentos', sharedCase, cases.receiveFile, (req, res) => {
  const c = req.case;
  if (!req.share.can_upload) { cases.discardFile(req); return res.status(403).render('error', { title: '403', code: 403, noUpload: true }); }
  const slot = Number(req.body && req.body.slot);
  const label = String((req.body && req.body.slot) || '').trim() !== '' && cases.hasSlot(c, slot) ? `req:${slot}` : null;
  if (handleUpload(req, res, label, '#documentos', `/portal/compartidos/${c.id}`) !== null) return;
  if (req.body && req.body.espera) return res.json({ ok: true });   // more files follow: one notice for all, with the last
  cases.addEvent(c.id, 'share_uploaded', { body: req.share.name });
  const owner = get('SELECT email FROM users WHERE id = ?', c.user_id);
  if (owner) notify(owner.email, 'share_uploaded', { ref: c.ref, caseId: c.id });
  res.flash('ok', '¡Recibido! El documento quedó guardado en el caso.', 'Got it! The document is saved in the case.', 'Erhalten! Das Dokument ist im Fall gespeichert.');
  res.moment('document');
  res.redirect(`/portal/compartidos/${c.id}#documentos`);
});

// The client takes back a file they uploaded by mistake (wrong photo, wrong paper). Payment receipts stay: they are part
// of the payment check. The file is hidden, not deleted: the history keeps a line and the lawyer can restore it.
r.post('/casos/:id/documentos/:docId/quitar', ownCase, (req, res) => {
  const d = req.case.documents.find((x) => x.id === Number(req.params.docId));
  if (d && d.uploader_id === req.user.id && d.label !== 'payment' && !d.sign_requested && req.case.status !== 'closed') {
    run('UPDATE documents SET removed_at = ? WHERE id = ?', now(), d.id); // the file stays on the server: the lawyer can restore it
    cases.addEvent(req.case.id, 'client_removed', { body: d.original_name });
    run('UPDATE cases SET unread_admin = unread_admin + 1 WHERE id = ?', req.case.id);
    res.flash('ok', 'Listo: quitamos ese archivo. Si se equivocó de documento, suba el correcto cuando quiera.', 'Done: that file is removed. If it was the wrong document, upload the right one whenever you like.', 'Erledigt: Die Datei ist entfernt. Wenn es das falsche Dokument war, laden Sie das richtige hoch, wann Sie möchten.');
  } else res.flash('error', 'Ese archivo no se puede quitar desde aquí. Escríbale a su abogado si necesita cambiarlo.', 'That file cannot be removed here. Write to your lawyer if you need to change it.', 'Diese Datei kann hier nicht entfernt werden. Schreiben Sie Ihrer Anwältin oder Ihrem Anwalt, wenn Sie sie ändern müssen.');
  if (req.body && req.body.back === 'documentos') return res.redirect('/portal/documentos');
  res.redirect(`/portal/casos/${req.case.id}#documentos`);
});

// After the receipt: how much was sent. Leo checks it against what is due and tells the client right away.
r.post('/casos/:id/monto-pagado', ownCase, (req, res) => {
  const c = req.case, back = `/portal/casos/${c.id}#expediente`;
  if (c.payment_status !== 'reported' && c.balance_status !== 'reported') return res.redirect(back);
  const out = require('../leo-file').reportPaid(c, req.body.amount);
  const fmt = (n, cur) => (cur === 'USD' ? 'US$' : 'RD$') + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  if (!out.ok) res.flash('error', 'Escriba el monto con números, por ejemplo «RD$12,500».', 'Write the amount in figures, for example “RD$12,500”.', 'Schreiben Sie den Betrag in Ziffern, zum Beispiel „RD$12,500“.');
  else if (out.short) res.flash('error', `Anotado: ${fmt(out.n, out.cur)}. Lo que corresponde ahora es ${fmt(out.due, c.quote_currency)}: faltarían ${fmt(out.short, c.quote_currency)}. Puede transferir la diferencia y subir ese comprobante también. Su abogado lo verá.`, `Noted: ${fmt(out.n, out.cur)}. What is due now is ${fmt(out.due, c.quote_currency)}: ${fmt(out.short, c.quote_currency)} would be missing. You can transfer the difference and upload that receipt too. Your lawyer will see it.`, `Notiert: ${fmt(out.n, out.cur)}. Fällig sind jetzt ${fmt(out.due, c.quote_currency)}: Es würden ${fmt(out.short, c.quote_currency)} fehlen. Sie können die Differenz überweisen und auch diesen Beleg hochladen. Ihre Anwältin oder Ihr Anwalt sieht es.`);
  else if (out.other) res.flash('ok', `Anotado: ${fmt(out.n, out.cur)}. Como pagó en otra moneda, su abogado confirma la equivalencia al verificar.`, `Noted: ${fmt(out.n, out.cur)}. As you paid in another currency, your lawyer confirms the equivalent when verifying.`, `Notiert: ${fmt(out.n, out.cur)}. Da Sie in einer anderen Währung bezahlt haben, bestätigt Ihre Anwältin oder Ihr Anwalt den Gegenwert bei der Prüfung.`);
  else res.flash('ok', `Anotado: ${fmt(out.n, out.cur)}. Coincide con lo que corresponde. Su abogado lo verifica y le confirmo aquí.`, `Noted: ${fmt(out.n, out.cur)}. It matches what is due. Your lawyer verifies it and I confirm here.`, `Notiert: ${fmt(out.n, out.cur)}. Das entspricht dem fälligen Betrag. Ihre Anwältin oder Ihr Anwalt prüft es, und ich bestätige es hier.`);
  res.flashNow(nowLine(c.id));
  res.redirect(back);
});

// The client's opinion of a completed case: once, 1 to 5 and an optional comment. Only the firm reads it.
r.post('/casos/:id/opinion', ownCase, (req, res) => {
  const c = req.case, score = Number(req.body.score);
  if (c.status !== 'completed' || get('SELECT 1 AS x FROM case_feedback WHERE case_id = ?', c.id)) return res.redirect(`/portal/casos/${c.id}#opinion`);
  if (!(score >= 1 && score <= 5 && Number.isInteger(score))) {
    res.flash('error', 'Elija una de las cinco caras.', 'Choose one of the five faces.', 'Wählen Sie eines der fünf Gesichter.');
    return res.redirect(`/portal/casos/${c.id}#opinion`);
  }
  run('INSERT INTO case_feedback (case_id, score, comment, created_at) VALUES (?,?,?,?)', c.id, score, String(req.body.comment || '').trim().slice(0, 2000) || null, now());
  res.flash('ok', '¡Gracias! Su opinión nos ayuda a trabajar mejor.', 'Thank you! Your opinion helps us work better.', 'Vielen Dank! Ihre Meinung hilft uns, besser zu arbeiten.');
  res.redirect(`/portal/casos/${c.id}#opinion`);
});

r.post('/casos/:id/aceptar', ownCase, (req, res) => {
  const c = req.case;
  if (['closed', 'completed'].includes(c.status) && !c.quote_accepted_at) {
    // A page left open: the case was withdrawn or closed meanwhile
    res.flash('error', 'Este caso está cerrado, así que no se contrató. Si todavía lo necesita, escríbanos en los mensajes del caso o empiece uno nuevo.', 'This case is closed, so nothing was hired. If you still need it, write to us in the case messages or start a new one.', 'Dieser Fall ist geschlossen, es wurde nichts beauftragt. Wenn Sie ihn noch brauchen, schreiben Sie uns in den Nachrichten des Falls oder beginnen Sie einen neuen.');
    return res.redirect(`/portal/casos/${c.id}`);
  }
  if (c.quote_amount && !c.quote_accepted_at) {
    // At the published price the client may choose to pay in US dollars.
    const p = (services.allById[c.service_id] || {}).price;
    if (p && req.body.currency === 'USD' && c.quote_currency === 'DOP' && c.quote_amount === p.dop)
      run(`UPDATE cases SET quote_amount = ?, quote_currency = 'USD' WHERE id = ?`, p.usd, c.id);
    // All to start, or half: the client's choice (src/pay.js options); half unless they say otherwise
    const svc = services.allById[c.service_id], fee = { ...c, ...get('SELECT quote_amount, quote_currency FROM cases WHERE id = ?', c.id), quote_accepted_at: null };
    const pick = pay.choose(fee, svc, req.body.pay === 'full' ? 'full' : 'half') || {};
    if (pick.quote_amount) run('UPDATE cases SET quote_amount = ? WHERE id = ?', pick.quote_amount, c.id);
    run(`UPDATE cases SET quote_accepted_at = ?, quote_accepted_ip = ?, pay_split = ?, balance_status = 'none', unread_admin = unread_admin + 1 WHERE id = ?`, now(), req.ip || null, pick.pay_split || 0, c.id);
    cases.addEvent(c.id, 'accepted');
    require('../consult-credit').apply(c.id, req.user.id);   // a paid consultation comes off the first payment
    notify(cases.lawyerEmail(c), 'quote_accepted', { ref: c.ref, caseId: c.id });
    res.flash('ok', 'Contratación confirmada. Ahora Leo le pide lo que falta, una cosa a la vez. El pago inicial se lo pedimos cuando esté todo.', 'Engagement confirmed. Leo now asks for what is missing, one thing at a time. We ask for the starting payment once everything is in.', 'Beauftragung bestätigt. Leo fragt jetzt nach dem, was fehlt, eins nach dem anderen. Die Startzahlung fordern wir an, sobald alles da ist.');
    res.moment('seal');
    res.flashNow(nowLine(c.id));
  }
  res.redirect(`/portal/casos/${c.id}#expediente`);
});

// Change between paying all or half to start, until a payment has been sent
r.post('/casos/:id/forma-de-pago', ownCase, (req, res) => {
  const c = req.case, svc = services.allById[c.service_id];
  if (c.quote_accepted_at && pay.canChoose(c, svc)) {
    const want = req.body.pay === 'full' ? 'full' : 'half', pick = pay.choose(c, svc, want);
    if (pick.quote_amount) run('UPDATE cases SET quote_amount = ? WHERE id = ?', pick.quote_amount, c.id);
    else run('UPDATE cases SET pay_split = ? WHERE id = ?', pick.pay_split, c.id);
    cases.addEvent(c.id, want === 'full' ? 'pay_full' : 'pay_half');
    res.flash('ok', want === 'full' ? 'Listo: pagará todo al empezar.' : 'Listo: pagará la mitad para empezar y el resto al terminar.', want === 'full' ? 'Done: you will pay it all to start.' : 'Done: you will pay half to start and the rest at the end.', want === 'full' ? 'Erledigt: Sie zahlen alles zum Start.' : 'Erledigt: Sie zahlen die Hälfte zum Start und den Rest am Ende.');
  }
  res.redirect(`/portal/casos/${c.id}#honorarios`);
});

r.post('/casos/:id/pago', ownCase, cases.receiveFile, (req, res) => {
  const c = req.case;
  // Read again: the upload may have taken minutes, and the lawyer may have confirmed the payment meanwhile
  Object.assign(c, get('SELECT status, payment_status, balance_status, quote_accepted_at, quote_amount, quote_currency, pay_split, consult_credit, recovered_amount FROM cases WHERE id = ?', c.id));
  const p = pay.plan(c);
  if (!c.quote_accepted_at || (p.phase !== 'first' && p.phase !== 'balance')) {
    cases.discardFile(req);
    if (c.payment_status === 'paid') res.flash('ok', 'Ese pago ya está confirmado: no hace falta otro comprobante.', 'That payment is already confirmed: no other receipt is needed.', 'Diese Zahlung ist bereits bestätigt: Ein weiterer Beleg ist nicht nötig.');
    return res.redirect(`/portal/casos/${c.id}`);
  }
  if (handleUpload(req, res, 'payment', '#honorarios') !== null) return;
  if (p.phase === 'balance') { run(`UPDATE cases SET balance_status = 'reported', unread_admin = unread_admin + 1 WHERE id = ?`, c.id); cases.addEvent(c.id, 'balance_reported'); }
  else { run(`UPDATE cases SET payment_status = 'reported' WHERE id = ?`, c.id); cases.addEvent(c.id, 'payment_reported'); }
  notify(cases.lawyerEmail(c), 'payment_reported', { ref: c.ref, caseId: c.id });
  res.flash('ok', 'Recibimos su comprobante. Lo verificamos y le confirmamos el pago aquí, en su Oficina Digital.', 'We received your receipt. We will verify it and confirm the payment here in your Digital Office.', 'Wir haben Ihren Beleg erhalten. Wir prüfen ihn und bestätigen die Zahlung hier in Ihrem Digitalen Büro.');
  res.moment('receipt');
  res.flashNow(nowLine(c.id));
  res.redirect(`/portal/casos/${c.id}#honorarios`);
});

// Printable record of the engagement, once the quote has been accepted.
r.get('/casos/:id/contratacion', ownCase, (req, res) => {
  if (!req.case.quote_accepted_at) return res.redirect(`/portal/casos/${req.case.id}`);
  res.render('engagement', { title: res.locals.tr('Constancia de contratación', 'Engagement record', 'Mandatsnachweis'), c: req.case, service: services.allById[req.case.service_id], back: `/portal/casos/${req.case.id}` });
});

// ---------- the closing file (expediente final) ----------
// When a case is finished: one printable record of it (what was done and when, the dates, the documents, the
// receipts, what to renew) and every document of the case in one ZIP, to keep outside the Oficina Digital too.
const finishedAt = (c) => { const e = c.events.find((x) => x.kind === 'status' && ['completed', 'closed'].includes(x.status)); return e ? e.created_at : c.updated_at; };
const ZIP_MAX = 150 * 1024 * 1024; // more than this goes document by document
r.get('/casos/:id/expediente-final', ownCase, (req, res) => {
  const c = req.case;
  if (!['completed', 'closed'].includes(c.status)) return res.redirect(`/portal/casos/${c.id}`);
  const lawyer = c.lawyer_id && get("SELECT name FROM users WHERE id = ? AND role = 'admin'", c.lawyer_id);
  const bytes = c.documents.reduce((t, d) => t + (d.size || 0), 0);
  res.render('closing', { title: res.locals.tr('Expediente final', 'Closing file', 'Abschlussakte') + ' ' + c.ref, c, service: services.allById[c.service_id], svcs: services,
    lawyerName: lawyer ? lawyer.name : null, finishedAt: finishedAt(c), dateKinds: require('../case-dates').KINDS, receipts: billing.caseReceipts(c), zipOk: c.documents.length > 0 && bytes <= ZIP_MAX, back: `/portal/casos/${c.id}` });
});
r.get('/casos/:id/expediente-final.zip', ownCase, (req, res) => {
  const c = req.case, fs = require('node:fs'), { zip, uniqueNames } = require('../zip'), t = res.locals.tr;
  if (!['completed', 'closed'].includes(c.status) || !c.documents.length) return res.redirect(`/portal/casos/${c.id}`);
  if (c.documents.reduce((n, d) => n + (d.size || 0), 0) > ZIP_MAX) return res.redirect(`/portal/casos/${c.id}/expediente-final#documentos`);
  const docs = c.documents.slice().reverse(); // oldest first
  const folder = (d) => (d.uploader_role === 'admin' ? t('De la firma', 'From the firm', 'Von der Kanzlei') : t('Mis documentos', 'My documents', 'Meine Dokumente'));
  const names = [];
  for (const f of [...new Set(docs.map(folder))]) { // unique within each folder
    const idx = docs.map((d, i) => (folder(d) === f ? i : -1)).filter((i) => i >= 0), u = uniqueNames(idx.map((i) => docs[i].original_name));
    idx.forEach((i, k) => { names[i] = f + '/' + u[k]; });
  }
  const files = [];
  docs.forEach((d, i) => {
    try { files.push({ name: names[i], data: fs.readFileSync(path.join(UPLOAD_DIR, path.basename(d.stored_name))), date: new Date(d.created_at) }); } catch (e) { /* a file missing on disk is left out */ }
  });
  // a short index, so the folder makes sense on its own
  const index = [firm.name + ' · ' + t('Expediente final', 'Closing file', 'Abschlussakte'), '', t('Caso', 'Case', 'Fall') + ': ' + c.ref,
    t('Servicio', 'Service', 'Leistung') + ': ' + (services.allById[c.service_id] ? res.locals.L(services.allById[c.service_id].name) : c.service_id),
    t('Terminado el', 'Finished on', 'Abgeschlossen am') + ': ' + res.locals.fmtDate(finishedAt(c)), '',
    ...docs.map((d, i) => '- ' + names[i] + ' (' + res.locals.fmtDate(d.created_at) + ')'), '',
    t('El resumen imprimible está en su Oficina Digital: ', 'The printable summary is in your Digital Office: ', 'Die druckbare Übersicht finden Sie in Ihrem Digitalen Büro: ') + require('../notify').BASE_URL + `/portal/casos/${c.id}/expediente-final`].join('\r\n');
  files.unshift({ name: t('LEAME', 'README', 'LIESMICH') + '.txt', data: Buffer.from('\ufeff' + index, 'utf8'), date: new Date() });
  res.set({ 'Content-Type': 'application/zip', 'Cache-Control': 'private, no-store' });
  res.attachment(`${c.ref}-${t('expediente-final', 'closing-file', 'abschlussakte')}.zip`);
  res.send(zip(files));
});

// ---------- receipts and invoices (src/billing.js) ----------
// A printable receipt for each payment the firm confirmed.
const receiptView = (req, res, rc, extra) => res.render('receipt', {
  title: res.locals.tr('Recibo de pago', 'Payment receipt', 'Zahlungsquittung') + ' ' + rc.no, rc, billing, client: get('SELECT name, email, billing_name, billing_id FROM users WHERE id = ?', req.user.id),
  inv: billing.requestFor(req.user.id, extra.key), ...extra,
});
r.get('/casos/:id/recibo/:part', ownCase, (req, res) => {
  const rc = billing.caseReceipts(req.case).find((x) => x.part === Number(req.params.part));
  if (!rc) return res.status(404).render('error', { title: '404', code: 404 });
  receiptView(req, res, rc, { c: req.case, service: services.allById[req.case.service_id], back: '/portal/pagos', key: { caseId: req.case.id, part: rc.part } });
});
r.get('/consultas/:id/recibo', ownConsult, (req, res) => {
  const rc = billing.consultReceipt(req.consult, firm.consultation.dop);
  if (!rc) return res.status(404).render('error', { title: '404', code: 404 });
  receiptView(req, res, rc, { k: req.consult, back: '/portal/pagos', key: { consultId: req.consult.id } });
});

// The client asks for an invoice with an NCF for a confirmed payment, with the name and RNC or cédula it must carry.
r.post('/factura', (req, res) => {
  const caseId = Number(req.body.case_id) || null, consultId = Number(req.body.consult_id) || null, part = Number(req.body.part) === 2 ? 2 : 1;
  let ok = false;
  if (caseId) { const c = get('SELECT * FROM cases WHERE id = ?', caseId); ok = Boolean(c && require('../companies').canUse(c, req.user.id) && billing.caseReceipts(c).some((x) => x.part === part)); }
  else if (consultId) { const k = get('SELECT * FROM consultations WHERE id = ? AND user_id = ?', consultId, req.user.id); ok = Boolean(k && billing.consultReceipt(k, firm.consultation.dop)); }
  const back = String(req.body.back || '').startsWith('/portal/') ? String(req.body.back) : '/portal/pagos';
  if (!ok) return res.redirect(back);
  const name = String(req.body.billing_name || '').trim().replace(/\s+/g, ' ').slice(0, 120);
  const tax = billing.cleanTaxId(req.body.billing_id);
  if (name.length < 3 || !tax.ok) {
    res.flash('error', name.length < 3 ? 'Escriba el nombre o la razón social que debe llevar la factura.' : 'El RNC tiene 9 dígitos y la cédula 11. Revise el número, o déjelo en blanco si la factura no lo necesita.',
      name.length < 3 ? 'Enter the name or company name the invoice must carry.' : 'An RNC has 9 digits and a cédula 11. Check the number, or leave it blank if the invoice does not need one.',
      name.length < 3 ? 'Geben Sie den Namen oder die Firma ein, auf die die Rechnung lauten soll.' : 'Eine RNC hat 9 Ziffern, eine Cédula 11. Prüfen Sie die Nummer oder lassen Sie das Feld leer, wenn die Rechnung keine braucht.');
    return res.redirect(back);
  }
  const out = billing.request(req.user, { caseId, consultId, part, name, taxId: tax.value, now: now() });
  if (!out.already) notify(cases.lawyerEmail(caseId ? get('SELECT lawyer_id FROM cases WHERE id = ?', caseId) : req.user), 'invoice_requested', { ref: caseId ? get('SELECT ref FROM cases WHERE id = ?', caseId).ref : 'C-' + consultId, path: '/admin/cobros#facturas' });
  res.flash('ok', out.already ? 'Esa factura ya está pedida. Se la enviamos aquí, en su Oficina Digital.' : 'Factura pedida. Se la enviamos aquí, en su Oficina Digital, y le avisamos.',
    out.already ? 'That invoice is already requested. We will send it here, in your Digital Office.' : 'Invoice requested. We will send it here, in your Digital Office, and let you know.',
    out.already ? 'Diese Rechnung ist bereits angefordert. Wir schicken sie Ihnen hier in Ihr Digitales Büro.' : 'Rechnung angefordert. Wir schicken sie Ihnen hier in Ihr Digitales Büro und geben Ihnen Bescheid.');
  res.redirect(back);
});

// ---------- electronic signature ----------
function signable(req, res, next) {
  const d = req.case.documents.find((x) => x.id === Number(req.params.docId));
  if (!d || !d.sign_requested) return res.status(404).render('error', { title: '404', code: 404 });
  req.doc = d;
  next();
}
const AUDIO = { '.webm': 'audio/webm', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg' };
const VIEWABLE = { '.pdf': 'application/pdf', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.jfif': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
const viewKind = (name) => { const t = VIEWABLE[path.extname(name || '').toLowerCase()]; return !t ? null : t === 'application/pdf' ? 'pdf' : 'img'; };
const signView = (req, res, status, errors) =>
  res.status(status).render('portal/sign', { title: res.locals.tr('Firmar documento', 'Sign document', 'Dokument unterschreiben'), c: req.case, d: req.doc, errors, kind: viewKind(req.doc.original_name) });

r.get('/casos/:id/firmar/:docId', ownCase, signable, (req, res) => signView(req, res, 200, []));

r.post('/casos/:id/firmar/:docId', ownCase, signable, (req, res) => {
  const d = req.doc;
  if (d.signed_at) return res.redirect(`/portal/archivos/${d.id}/constancia`);
  const name = String(req.body.name || '').trim().slice(0, 120);
  const errors = [];
  // The typed name must be the account holder's name (ignoring case, accents and extra spaces).
  const norm = (v) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  if (norm(name) !== norm(req.user.name))
    errors.push({ field: 'name', es: `Escriba su nombre completo tal como aparece en su cuenta: ${req.user.name}.`, en: `Type your full name exactly as it appears on your account: ${req.user.name}.`, de: `Geben Sie Ihren vollständigen Namen genau so ein, wie er in Ihrem Konto steht: ${req.user.name}.` });
  if (req.body.agree !== 'on') errors.push({ field: 'agree', es: 'Debe confirmar que leyó y acepta el documento.', en: 'You must confirm that you read and accept the document.', de: 'Sie müssen bestätigen, dass Sie das Dokument gelesen haben und annehmen.' });
  res.locals.typed = { name, agree: req.body.agree === 'on' };
  if (errors.length) return signView(req, res, 400, errors);
  run('UPDATE documents SET signed_at = ?, signed_name = ?, signed_ip = ?, signed_by = ? WHERE id = ? AND signed_at IS NULL', now(), name, req.ip || null, req.user.id, d.id);
  run('UPDATE cases SET unread_admin = unread_admin + 1 WHERE id = ?', req.case.id);
  cases.addEvent(req.case.id, 'signed', { body: d.original_name });
  notify(cases.lawyerEmail(req.case), 'doc_signed', { ref: req.case.ref, caseId: req.case.id });
  res.flash('ok', 'Documento firmado. Esta es su constancia.', 'Document signed. This is your record.', 'Dokument unterschrieben. Das ist Ihr Nachweis.');
  res.moment('sign');
  res.flashNow(nowLine(req.case.id));
  res.redirect(`/portal/archivos/${d.id}/constancia`);
});

// Signature record: the owning client or the lawyer only.
r.get('/archivos/:id/constancia', (req, res) => {
  const d = get(
    `SELECT d.*, c.user_id, c.company_id, c.ref, c.id AS case_id, u.name AS client_name, u.email AS client_email
       FROM documents d JOIN cases c ON c.id = d.case_id JOIN users u ON u.id = COALESCE(d.signed_by, c.user_id) WHERE d.id = ?`,
    Number(req.params.id)
  );
  if (!d || !d.signed_at || (req.user.role !== 'admin' && !require('../companies').canUse(d, req.user.id))) return res.status(404).render('error', { title: '404', code: 404 });
  const back = `${req.user.role === 'admin' ? '/admin' : '/portal'}/casos/${d.case_id}#documentos`;
  res.render('signature', { title: res.locals.tr('Constancia de firma', 'Signature record', 'Unterschriftsnachweis'), d, back });
});

// Who may open a document: the owning client, the lawyer, or a person the client shared the case with
// (except voice notes, payment receipts and invoices). null otherwise.
function openable(req) {
  const d = get('SELECT d.*, c.user_id, c.company_id FROM documents d JOIN cases c ON c.id = d.case_id WHERE d.id = ?', Number(req.params.id));
  const mine = d && require('../companies').canUse(d, req.user.id);
  const viaShare = d && !mine && !d.removed_at && !SHARED_HIDDEN.has(d.label) && require('../case-shares').access(d.case_id, req.user.id);
  if (!d || (req.user.role !== 'admin' && !viaShare && (!mine || d.removed_at))) return null;
  return d;
}

// The picture of one page, for the previews and the full-screen viewer (src/previews.js). ?t=1: the small one.
// The browser may keep it but asks every time (a 304 when nothing changed), so a picture is not shown to whoever uses
// the device after signing out, nor to someone whose access to the case ended.
r.get('/archivos/:id/vista', (req, res) => {
  const d = openable(req);
  if (!d) return res.status(404).end();
  require('../previews').page(d, Math.max(1, Number(req.query.p) || 1), req.query.t ? 'thumb' : 'page', (pic) => {
    if (!pic) return res.status(404).end();
    res.set({ 'Content-Type': pic.type, 'Content-Disposition': 'inline', 'Content-Security-Policy': "default-src 'none'", 'Cache-Control': 'private, no-cache', 'X-Content-Type-Options': 'nosniff' });
    res.sendFile(pic.file, { headers: { 'Content-Type': pic.type } });
  });
});

// Document download: the owning client or the lawyer only.
r.get('/archivos/:id', (req, res) => {
  const d = openable(req);
  if (!d) return res.status(404).render('error', { title: '404', code: 404 });
  const file = path.join(UPLOAD_DIR, path.basename(d.stored_name));
  // ?ver=1 shows PDFs and photos inside our own pages. The type comes from our list, never from the upload,
  // and the response may run nothing and load nothing.
  const type = VIEWABLE[path.extname(d.original_name).toLowerCase()];
  if (req.query.ver && type) {
    res.set({ 'Content-Type': type, 'Content-Disposition': 'inline', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'self'", 'X-Frame-Options': 'SAMEORIGIN', 'Cache-Control': 'private, no-store' });
    return res.sendFile(file);
  }
  // ?oir=1 plays a voice note in the page's own player.
  const audio = AUDIO[path.extname(d.original_name).toLowerCase()];
  if (req.query.oir && audio) {
    res.set({ 'Content-Type': audio, 'Content-Disposition': 'inline', 'Cache-Control': 'private, no-store' });
    return res.sendFile(file, { headers: { 'Content-Type': audio } });
  }
  res.download(file, d.original_name);
});

// ---------- consultations ----------
r.get('/consulta', (req, res) => {
  expireHolds();
  res.locals.prefill = { topic: String(req.query.tema || '').slice(0, 1000), mode: MODES[req.query.modo] ? req.query.modo : 'video', slot: String(req.query.hora || '').slice(0, 40),
    lang: String(req.query.idioma || ''), caseId: Number(req.query.caso) || null };
  // The time picked before signing in may have gone meanwhile: say so instead of losing it silently
  if (res.locals.prefill.slot && !require('../slots').isOpenSlot(res.locals.prefill.slot)) res.locals.slotGone = true;
  const myCases = all(`SELECT id, ref, service_id FROM cases WHERE user_id = ? AND ${require('../companies').seeSql(req.user.id, '')} ORDER BY id DESC`, req.user.id);
  res.render('portal/book', { title: res.locals.tr('Agendar consulta', 'Book a consultation', 'Beratung buchen'), days: listSlots(), myCases, services,
    // Times already held and not paid: shown before the form, not as a refusal after filling it in
    held: res.locals.resched ? [] : all(`SELECT * FROM consultations WHERE user_id = ? AND status = 'requested' AND pay_status = 'due' ORDER BY starts_at`, req.user.id),
    maxHeld: require('../slots').MAX_UNPAID });
});

r.post('/consulta', (req, res) => {
  const { CALL_LANGS } = require('../format');
  const mode = MODES[req.body.mode] ? req.body.mode : 'video';
  const topic = String(req.body.topic || '').trim().slice(0, 1000);
  const out = require('../slots').book(req.user, { slot: req.body.slot, mode, topic, caseId: req.body.case_id,
    lang: CALL_LANGS[req.body.lang] ? req.body.lang : res.locals.lang, phone: req.body.call_phone ?? req.body.phone });
  if (!out.error) require('../site-stats').goal(req, 'consult');
  if (out.error) {
    res.flash('error', ...out.error);
    // Everything chosen comes back; the time only while it is still free (the message already says so if it is not)
    const slot = String(req.body.slot || ''), caseId = Number(req.body.case_id);
    return res.redirect('/portal/consulta?modo=' + mode + '&tema=' + encodeURIComponent(topic) + (CALL_LANGS[req.body.lang] ? '&idioma=' + req.body.lang : '') +
      (caseId ? '&caso=' + caseId : '') + (require('../slots').isOpenSlot(slot) ? '&hora=' + encodeURIComponent(slot) : ''));
  }
  res.redirect(`/portal/consultas/${out.id}/pago`);
});

function ownConsult(req, res, next) {
  expireHolds();   // a hold past its time is over even if nobody has opened the calendar since
  const k = get(`SELECT * FROM consultations WHERE id = ? AND user_id = ?`, Number(req.params.id), req.user.id);
  if (!k) { cases.discardFile(req); return res.status(404).render('error', { title: '404', code: 404 }); }
  req.consult = k;
  next();
}

r.get('/consultas/:id/pago', ownConsult, (req, res) => {
  const k = req.consult;
  if (k.status !== 'requested' && k.status !== 'confirmed') {
    res.flash('error', 'Esa reserva ya no está activa: pasó el plazo para pagarla o se canceló. Elija un nuevo horario; si ya pagó, suba ahí el mismo comprobante.', 'That booking is no longer active: the time to pay it ran out or it was cancelled. Choose a new time; if you already paid, upload the same receipt there.', 'Diese Buchung ist nicht mehr aktiv: Die Zahlungsfrist ist abgelaufen oder sie wurde abgesagt. Wählen Sie eine neue Uhrzeit; wenn Sie schon bezahlt haben, laden Sie dort denselben Beleg hoch.');
    return res.redirect('/portal/consulta');
  }
  if (k.pay_status === 'paid') return res.redirect('/portal#consultas');
  const holdUntil = new Date(require('../slots').holdEnds(k)).toISOString();
  const asked = Boolean(get(`SELECT id FROM reminders WHERE text LIKE ? AND done_at IS NULL`, `%consulta C-${k.id} %`));
  res.render('portal/consult-pay', { title: res.locals.tr('Pagar la consulta', 'Pay for the consultation', 'Beratung bezahlen'), k, holdUntil, ref: 'C-' + k.id, asked, myLawyer: require('../lawyers').cardFor(req.user) });
});

// No bank details on the site yet: the client asks for them here (a consultation has no case to write in). The client's
// lawyer (or the firm) gets a detail-free notice, and Leo's plan gets the task until the lawyer ticks it.
r.post('/consultas/:id/datos', ownConsult, (req, res) => {
  const k = req.consult, back = `/portal/consultas/${k.id}/pago`;
  if (!sec.csrfValid(req)) return res.status(403).render('error', { title: '403', code: 403 });
  if (k.status !== 'requested' || k.pay_status === 'paid') return res.redirect(back);
  const tag = `consulta C-${k.id} `;
  if (!get(`SELECT id FROM reminders WHERE text LIKE ? AND done_at IS NULL`, `%${tag}%`)) {
    const lawyer = (req.user.lawyer_id && get(`SELECT id, email FROM users WHERE id = ? AND role = 'admin'`, req.user.lawyer_id)) || get(`SELECT id, email FROM users WHERE email = ?`, cases.adminEmail());
    if (lawyer) run('INSERT INTO reminders (user_id, case_id, due_on, at_time, text, created_at) VALUES (?,?,?,?,?,?)', lawyer.id, null, require('../slots').todayDR(), null, `Envíe los datos de pago de la ${tag}a ${req.user.name || req.user.email} (${req.user.email})`, now());
    notify(lawyer ? lawyer.email : cases.adminEmail(), 'consult_bank', { name: req.user.name, ref: 'C-' + k.id });
  }
  res.flash('ok', 'Listo: el abogado de Juris le envía los datos de la cuenta. Cuando pague, suba aquí el comprobante.', 'Done: the Juris lawyer sends you the account details. Once you pay, upload the receipt here.', 'Erledigt: Das Juris-Anwaltsteam schickt Ihnen die Kontodaten. Laden Sie hier den Beleg hoch, sobald Sie bezahlt haben.');
  res.redirect(back);
});

r.post('/consultas/:id/pago', ownConsult, cases.receiveFile, (req, res) => {
  const slots = require('../slots');
  const k = get('SELECT * FROM consultations WHERE id = ?', req.consult.id);   // as it is now, after the upload
  const back = `/portal/consultas/${k.id}/pago`;
  if (!sec.csrfValid(req)) { cases.discardFile(req); return res.status(403).render('error', { title: '403', code: 403 }); }
  // The receipt came after the hold ran out: if nobody took the time meanwhile, the client keeps it
  if (k.status === 'cancelled' && k.pay_status === 'due' && req.file && !req.uploadError && slots.holdEnds(k) <= Date.now() && slots.isOpenSlot(k.starts_at)) {
    try { run(`UPDATE consultations SET status = 'requested' WHERE id = ? AND status = 'cancelled'`, k.id); k.status = 'requested'; } catch (_) { /* unique index: taken this instant */ }
  }
  if (k.status !== 'requested' || k.pay_status === 'paid') { cases.discardFile(req); return res.redirect(back); }
  if (req.uploadError || !req.file) {
    const tooBig = req.uploadError && req.uploadError.code === 'LIMIT_FILE_SIZE';
    if (tooBig) res.flash('error', `Ese archivo pasa de ${cases.MAX_FILE_MB} MB y no se guardó. Pruebe con una foto más pequeña o un PDF.`, `That file is over ${cases.MAX_FILE_MB} MB and was not saved. Try a smaller photo or a PDF.`, `Diese Datei ist größer als ${cases.MAX_FILE_MB} MB und wurde nicht gespeichert. Versuchen Sie es mit einem kleineren Foto oder einem PDF.`);
    else res.flash('error', 'No pudimos recibir el comprobante. Use una foto o un PDF e inténtelo de nuevo.', 'We could not receive the receipt. Use a photo or a PDF and try again.', 'Wir konnten den Beleg nicht empfangen. Verwenden Sie ein Foto oder eine PDF-Datei und versuchen Sie es erneut.');
    cases.discardFile(req);
    return res.redirect(back);
  }
  // A second receipt replaces the first.
  if (k.receipt_stored) require('node:fs').rm(path.join(UPLOAD_DIR, path.basename(k.receipt_stored)), { force: true }, () => {});
  const name = Buffer.from(req.file.originalname, 'latin1').toString('utf8').slice(0, 200);
  run(`UPDATE consultations SET pay_status = 'reported', receipt_stored = ?, receipt_name = ?, receipt_mime = ?, receipt_at = ? WHERE id = ?`, req.file.filename, name, req.file.mimetype, now(), k.id);
  if (k.pay_status === 'due') notify(cases.lawyerEmail((k.case_id && get('SELECT lawyer_id FROM cases WHERE id = ?', k.case_id)) || req.user), 'consult_requested', { name: req.user.name, path: '/admin/consultas#k-' + k.id });
  const when = (lang) => require('../i18n').dateFormat(require('../i18n').locale(lang), { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', timeZone: 'America/Santo_Domingo' }).format(new Date(k.starts_at));
  res.flash('ok', `Recibimos su comprobante. Su horario (${when('es')}, hora de Santo Domingo) queda reservado: el abogado verifica el pago, confirma la consulta y usted recibe un correo.`, `We received your receipt. Your time (${when('en')}, Santo Domingo time) is held: the lawyer verifies the payment, confirms the consultation and you get an email.`, `Wir haben Ihren Beleg erhalten. Ihre Uhrzeit (${when('de')}, Ortszeit Santo Domingo) ist reserviert: Das Juris-Anwaltsteam prüft die Zahlung, bestätigt die Beratung, und Sie erhalten eine E-Mail.`);
  res.moment('receipt');
  res.redirect('/portal#consultas');
});

r.post('/consultas/:id/cancelar', (req, res) => {
  const k = get(`SELECT * FROM consultations WHERE id = ? AND user_id = ? AND (status = 'requested' OR (status = 'confirmed' AND starts_at > ?))`, Number(req.params.id), req.user.id, now());   // one whose hour has come is the lawyer's to close
  if (!k || !run(`UPDATE consultations SET status = 'cancelled' WHERE id = ? AND status IN ('requested','confirmed')`, k.id).changes) {
    res.flash('error', 'Esa consulta ya no se puede cancelar desde aquí.', 'That consultation can no longer be cancelled from here.', 'Diese Beratung kann hier nicht mehr abgesagt werden.');
    return res.redirect('/portal');
  }
  notify(cases.lawyerEmail((k.case_id && get('SELECT lawyer_id FROM cases WHERE id = ?', k.case_id)) || req.user), 'consult_cancelled_client', { name: req.user.name, ref: 'C-' + k.id, path: '/admin/consultas' });
  const sent = k.pay_status !== 'due' && !k.credited_case_id;   // paid, or with a receipt: what happens to it is the firm's to say
  res.flash('ok', sent ? 'Consulta cancelada. Juris le escribe sobre el pago.' : 'Consulta cancelada.', sent ? 'Consultation cancelled. Juris will write to you about the payment.' : 'Consultation cancelled.', sent ? 'Beratung abgesagt. Juris schreibt Ihnen wegen der Zahlung.' : 'Beratung abgesagt.');
  res.redirect('/portal');
});

module.exports = r;
// The Despacho shows the lawyer what the client's case page asks of them right now.
module.exports.VIEWABLE = VIEWABLE;
module.exports.nextStep = nextStep;
module.exports.checklistFor = checklistFor;
