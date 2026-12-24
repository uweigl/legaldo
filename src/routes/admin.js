const express = require('express');
const pay = require('../pay');
const services = require('../../config/services');
const sec = require('../security');
const { get, all, run, now } = require('../db');
const cases = require('../cases');
const { STATUSES, parseAmount } = require('../format');
const money = (n, cur) => (cur === 'USD' ? 'US$' : 'RD$') + Number(n).toLocaleString('en-US');   // for flash and Leo texts
const firm = require('../../config/firm');
const fmtMoney = (amount, currency) => (currency === 'USD' ? 'US$' : 'RD$') + require('../i18n').numberFormat('en-US').format(amount);
const { notify } = require('../notify');
const { todayDR, dayStartUtc, expireHolds } = require('../slots');
const typed = require('../typed');
const { OWED_BACK } = require('../consult-credit');

const r = express.Router();

function anyCase(req, res, next) {
  const c = cases.loadCase(Number(req.params.id));
  if (!c) return res.status(404).render('error', { title: '404', code: 404 });
  req.case = c;
  next();
}
const back = (req, hash = '') => `/admin/casos/${req.case.id}${hash}`;

r.get('/', (req, res) => {
  const counts = Object.fromEntries(all('SELECT status, COUNT(*) AS n FROM cases GROUP BY status').map((x) => [x.status, x.n]));
  const attention = all(
    `SELECT c.*, u.name AS client_name FROM cases c JOIN users u ON u.id = c.user_id
      WHERE c.unread_admin > 0 OR c.status = 'received' OR c.payment_status = 'reported' OR c.balance_status = 'reported'
      ORDER BY c.updated_at DESC LIMIT 25`
  );
  const consultations = all(
    `SELECT k.*, u.name AS client_name, u.email AS client_email, u.phone AS client_phone
       FROM consultations k JOIN users u ON u.id = k.user_id
      WHERE k.status IN ('requested','confirmed') AND k.starts_at > ? ORDER BY k.starts_at LIMIT 10`,
    new Date(Date.now() - 3600e3).toISOString()
  );
  const clients = get(`SELECT COUNT(*) AS n FROM users WHERE role = 'client'`).n;
  const today = todayDR();
  res.render('admin/dashboard', { today, funnel: {}, owed: 0, title: res.locals.tr('Despacho', 'Firm office'), counts, attention, consultations, clients, services,
    misses: all('SELECT q, n, last_at FROM search_misses ORDER BY n DESC, last_at DESC LIMIT 12'),
    others: get(`SELECT COUNT(*) AS n FROM cases WHERE service_id = 'otro'`).n });
});

r.post('/busquedas/:accion', (req, res) => {
  if (req.params.accion === 'vaciar') run('DELETE FROM search_misses');
  else run('DELETE FROM search_misses WHERE q = ?', String(req.body.q || ''));
  res.redirect('/admin#demanda');
});

r.get('/casos', (req, res) => {
  const status = STATUSES[req.query.estado] ? req.query.estado : '';
  const rows = all(
    `SELECT c.*, u.name AS client_name FROM cases c JOIN users u ON u.id = c.user_id
      ${status ? 'WHERE c.status = ?' : ''} ORDER BY c.updated_at DESC`,
    ...(status ? [status] : [])
  );
  const counts = Object.fromEntries(all('SELECT status, COUNT(*) AS n FROM cases GROUP BY status').map((x) => [x.status, x.n]));
  res.render('admin/cases', { title: res.locals.tr('Casos', 'Cases'), rows, status, services, counts });
});

// What the lawyer should do on this case now, or who the case is waiting on.
function nextAction(c, checklist) {
  const b = (es, en, de) => (de ? { es, en, de } : { es, en });
  const act = (icon, title, text, href, cta) => ({ icon, title, text, href, cta, wait: false });
  const wait = (icon, title, text) => ({ icon, title, text, wait: true, write: true });
  const pp = pay.plan(c);
  // The same order as stepOf (admin-extra.js), so the card and the case list agree.
  if (pp.phase === 'balance' && pp.state === 'reported') return act('💳', b('Verifique el pago del saldo', 'Verify the balance payment'), b('El cliente subió el comprobante del saldo. Revíselo en su banco y confirme.', 'The client uploaded the receipt for the second half. Check it with your bank and confirm.'), '#honorarios', b('Ir a confirmar', 'Go to confirm'));
  if (c.payment_status === 'reported') return act('💳', b('Verifique el pago', 'Verify the payment'), b('El cliente subió su comprobante. Revíselo en su banco y confirme.', 'The client uploaded a receipt. Check it with your bank and confirm.'), '#honorarios', b('Ir a confirmar', 'Go to confirm'));
  if (waitsReply(c)) return Object.assign(act('💬', b('Responda al cliente', 'Reply to the client'), b('El último mensaje es del cliente y espera su respuesta.', 'The last message is the client’s and waits for your reply.'), '#mensajes', b('Leer y responder', 'Read and reply')), { settle: true });
  if (pp.phase === 'balance') return wait('⏳', b('Esperando el saldo', 'Waiting for the balance'), pp.deal ? b('El cliente tiene las instrucciones para pagar el saldo de sus honorarios.', 'The client has the instructions to pay the balance of the fee.') : pp.advance ? b('El cliente tiene las instrucciones para pagar su saldo sobre lo recuperado.', 'The client has the instructions to pay the balance on the amount recovered.') : b('El caso terminó y el cliente tiene las instrucciones para pagar la segunda mitad.', 'The case is finished and the client has the instructions to pay the second half.'));
  if (c.status === 'closed' || c.status === 'completed') return null;
  if (!c.quote_amount) return act('🧮', b('Envíe los honorarios', 'Send the fee'), b('Este servicio cobra un porcentaje publicado. Calcule el monto y envíeselo al cliente; él lo espera.', 'This service charges a published percentage. Work out the amount and send it to the client; they are waiting.'), '#honorarios', b('Poner precio', 'Set the price'));
  if (!c.quote_accepted_at) return wait('⏳', b('Esperando que el cliente contrate', 'Waiting for the client to hire'), b('Ya ve el precio en su Oficina Digital. Puede escribirle si tarda.', 'They can see the price in their Digital Office. You can message them if it takes long.'));
  // A paper the client says they do not have is settled on their side: what to do about it is the lawyer's call.
  // Once paid, a paper needed only in some cases ("…, si ya la tiene") does not hold the case back either.
  const missing = checklist.filter((x) => !x.files.length && !x.skipped && !(c.payment_status === 'paid' && cases.onlyIf(x))).length;
  if (c.payment_status === 'none' && !missing) return wait('⏳', b('Esperando el pago', 'Waiting for payment'), b('El cliente contrató y tiene las instrucciones de pago.', 'The client hired and has the payment instructions.'));
  const unsigned = c.documents.filter((d) => d.sign_requested && !d.signed_at).length;
  if (unsigned) return wait('✍️', b('Esperando la firma del cliente', 'Waiting for the client’s signature'), b(unsigned === 1 ? 'Hay 1 documento pendiente de firma.' : `Hay ${unsigned} documentos pendientes de firma.`, unsigned === 1 ? '1 document is awaiting signature.' : `${unsigned} documents are awaiting signature.`));
  const papers = b(missing === 1 ? 'falta 1 documento' : `faltan ${missing} documentos`, missing === 1 ? '1 document is missing' : `${missing} documents are missing`);
  const rq = require('../client-request'), ask = rq.open(c, checklist), answered = Boolean(ask) && rq.answered(c, ask);
  if (c.status === 'waiting_client' && !answered) return Object.assign(wait('🙋', b('Esperando la respuesta del cliente', 'Waiting for the client’s answer'), missing ? b(`Le pidió algo y ${papers.es}. Cuando la lista esté completa, el caso vuelve a sus manos.`, `You asked for something and ${papers.en}. Once the list is complete, the case comes back to you.`) : b('Le pidió algo. Si ya se lo dio por otra vía, siga con el caso.', 'You asked for something. If they already gave it to you some other way, carry on with the case.')), { resume: !missing });
  if (missing) return wait('📤', b(missing === 1 ? 'Falta 1 documento del cliente' : `Faltan ${missing} documentos del cliente`, missing === 1 ? '1 client document missing' : `${missing} client documents missing`), c.payment_status === 'none' ? b('Contrató; Leo le pide los documentos y, cuando estén todos, el pago.', 'They hired; Leo asks for the documents and, once all are in, the payment.') : b('Puede empezar con lo recibido o recordárselo por mensaje.', 'You can start with what you have or remind them by message.'));
  if (c.outside_at) {
    const out = require('../outside'), name = out.nameEs(c);
    return Object.assign(wait('🏛️', b(`En trámite en ${name}`, `Filed with ${name}`), b('El expediente está en esa oficina. Leo le recuerda preguntar; cuando respondan, anótelo en «Trámite afuera».', 'The file is with that office. Leo reminds you to ask; when they reply, note it under “Outside filing”.')), { out: true, write: false, href: '#tramite', cta: b('Ver el trámite', 'See the filing') });
  }
  const none = checklist.filter((x) => x.skipped).length;
  if (c.status === 'waiting_client') return Object.assign(act('🔎', b('Revise lo que envió el cliente', 'Review what the client sent'), b('Ya respondió lo que usted le pidió. Si está completo, siga con el caso; si falta algo, pídaselo.', 'They answered what you asked for. If it is complete, carry on with the case; if something is missing, ask for it.'), '#documentos', b('Ver documentos', 'See documents')), { resume: true });
  // The lawyer's own plan says what comes next.
  const step = c.steps.find((x) => !x.done_at), at = c.steps.filter((x) => x.done_at).length;
  if (step) return Object.assign(act('🗺️', b(step.text, step.text), b(`Paso ${at + 1} de ${c.steps.length} de su plan. Al marcarlo, el cliente lo ve en su historial.`, `Step ${at + 1} of ${c.steps.length} of your plan. When you tick it, the client sees it in their history.`)), { step: step.id });
  if (c.steps.length) return act('🏁', b('Plan cumplido: ¿termina el caso?', 'Plan done: finish the case?'), b('Marcó todos los pasos. Cambie el estado a «Completado», o añada un paso si queda algo.', 'You ticked every step. Change the status to “Completed”, or add a step if something is left.'), '#estado', b('Ir a terminar', 'Go to finish'));
  return act('⚖️', b('Trabaje el caso', 'Work the case'), none ? b(`Tiene el pago. El cliente dice que no tiene ${none === 1 ? '1 documento' : none + ' documentos'} de la lista: decida si sigue sin eso o pídale otra cosa.`, `The payment is in. The client says they do not have ${none === 1 ? '1 document' : none + ' documents'} on the list: decide whether to go on without, or ask for something else.`)
    : b('Tiene el pago y los documentos necesarios. Cuando avance, actualice el estado para que el cliente lo vea.', 'The payment and the necessary documents are in. As you progress, update the status so the client sees it.'), '#estado', b('Actualizar estado', 'Update status'));
}

const waitsReply = (c) => { const m = c.messages[c.messages.length - 1]; return Boolean(m) && m.author_role !== 'admin' && !(c.msg_settled_id >= m.id); };

// What is still open when the lawyer is about to finish the case, listed next to the status buttons. It never stops them.
// only: 'closed' when it matters for that status alone (a closed case asks for no more money, src/pay.js over()).
function openEnds(c) {
  const out = [], pp = pay.plan(c), amount = (n) => fmtMoney(n, c.quote_currency);
  const add = (hash, es, en, only) => out.push({ hash, text: { es, en }, only: only || '' });
  const n = (k, es1, esN, en1, enN) => [k === 1 ? es1 : esN.replace('#', k), k === 1 ? en1 : enN.replace('#', k)];
  if (waitsReply(c)) add('#mensajes', 'El último mensaje del cliente espera respuesta.', 'The client’s last message is waiting for a reply.');
  if (c.payment_status === 'reported' || c.balance_status === 'reported') add('#honorarios', 'Hay un comprobante de pago por verificar.', 'There is a payment receipt to verify.');
  if (c.quote_accepted_at && c.payment_status === 'none') add('#honorarios', `El cliente contrató y no ha pagado (${amount(pp.first)}).`, `The client hired and has not paid (${amount(pp.first)}).`);
  if (pp.phase === 'between' && !pp.advance) add('#honorarios', `Si lo cierra, no se le pide la segunda mitad (${amount(pp.balance)}). Para cobrarla, elija «Completado».`, `If you close it, the second half (${amount(pp.balance)}) is not asked for. To collect it, choose “Completed”.`, 'closed');
  if (pp.advance && c.payment_status === 'paid' && pp.recovered == null) add('#honorarios', pp.deal ? 'Falta anotar el valor de la operación: sin eso no se cobra el saldo.' : 'Falta anotar cuánto se recuperó: sin eso no se cobra el saldo.', pp.deal ? 'The value of the transaction is not recorded: without it the balance is not collected.' : 'The amount recovered is not recorded: without it the balance is not collected.');
  const unsigned = c.documents.filter((d) => d.sign_requested && !d.signed_at).length;
  if (unsigned) add('#documentos', ...n(unsigned, 'Hay 1 documento sin firmar.', 'Hay # documentos sin firmar.', '1 document is not signed.', '# documents are not signed.'));
  const steps = c.steps.filter((x) => !x.done_at).length;
  if (steps) add('#plan-caso', ...n(steps, 'Queda 1 paso del plan sin marcar.', 'Quedan # pasos del plan sin marcar.', '1 step of the plan is not ticked.', '# steps of the plan are not ticked.'));
  if (c.outside_at) add('#tramite', 'Figura en trámite en una oficina de afuera.', 'It still shows as filed with an outside office.');
  const dates = c.dates.filter((d) => d.on_date >= todayDR()).length;
  if (dates) add('#fechas', ...n(dates, 'Hay 1 fecha por venir para el cliente.', 'Hay # fechas por venir para el cliente.', '1 date for the client is still ahead.', '# dates for the client are still ahead.'));
  return out;
}

// Leo's brief: everything he gathered on one printable page, flags first.
r.get('/casos/:id/informe-leo', anyCase, (req, res) => {
  const c = req.case, service = services.allById[c.service_id];
  const mine = c.documents.filter((d) => d.uploader_role !== 'admin');
  const checklist = cases.checklist(c);
  res.render('admin/leo-brief', { title: res.locals.tr('Informe de Leo', 'Leo’s brief') + ' · ' + c.ref, c, service, leoFile: require('../leo-file').prepare(c, service, checklist) });
});

r.get('/casos/:id', anyCase, (req, res) => {
  cases.markRead(req.case, req.user);
  const c = req.case;
  const service = services.allById[c.service_id];
  const mine = c.documents.filter((d) => d.uploader_role !== 'admin');
  const checklist = cases.checklist(c);
  const authorized = all('SELECT * FROM authorized_contacts WHERE user_id = ? ORDER BY id', c.user_id);
  const { todayDR } = require('../slots');
  // A plan for the same service on another case, that this one can start from.
  const planFrom = c.steps.length ? null : get(`SELECT s.case_id, COUNT(*) AS n FROM case_steps s JOIN cases x ON x.id = s.case_id
                                                 WHERE x.service_id = ? AND x.id <> ? GROUP BY s.case_id ORDER BY s.case_id DESC LIMIT 1`, c.service_id, c.id);
  const company = c.company_id ? require('../companies').byId(c.company_id) : null;
  const companyTeam = company ? require('../companies').members(company.id).filter((m) => m.accepted_at) : [];
  res.render('admin/case', { company, companyTeam, feeTyped: typed.take(req.user.id, 'fee:' + c.id), title: c.ref, c, service, checklist, authorized, planFrom, today: todayDR(),
    shares: require('../case-shares').forCase(c.id), renewSuggest: require('../renewals').suggest(c.service_id), renewServices: require('../renewals').choices(c.service_id), services,
    team: all(`SELECT id, name FROM users WHERE role = 'admin' ORDER BY id`),
    caseReminders: all('SELECT * FROM reminders WHERE case_id = ? AND user_id = ? ORDER BY done_at IS NOT NULL, due_on, at_time', c.id, req.user.id), next: nextAction(c, require('./portal').checklistFor(c)), openEnds: openEnds(c),
    clientSees: require('./portal').nextStep(c, require('./portal').checklistFor(c)), leoFile: require('../leo-file').prepare(c, service, checklist) });
});

r.get('/casos/:id/contratacion', anyCase, (req, res) => {
  if (!req.case.quote_accepted_at) return res.redirect(back(req));
  res.render('engagement', { title: res.locals.tr('Constancia de contratación', 'Engagement record'), c: req.case, service: services.allById[req.case.service_id], back: back(req) });
});

r.post('/casos/:id/estado', anyCase, (req, res) => {
  const c = req.case;
  const was = STATUSES[req.body.was] ? req.body.was : c.status;   // what the lawyer's page showed
  let status = STATUSES[req.body.status] ? req.body.status : c.status;
  const note = String(req.body.note || '').trim().slice(0, 2000);
  if (was !== c.status) {
    // The page was open while the case moved (a payment confirmed, documents in, another lawyer). A note alone must not
    // push the old status back to the client; a new status chosen on old information is looked at again first.
    if (status === was) status = c.status;
    else if (status !== c.status) {
      res.flash('error', `Mientras tenía la página abierta, el caso pasó a «${STATUSES[c.status].es}». No se cambió nada ni se avisó al cliente: revíselo y elija otra vez.`, `While you had the page open, the case moved to “${STATUSES[c.status].en}”. Nothing was changed and the client was not notified: check it and choose again.`);
      return res.redirect(back(req, '#estado'));
    }
  }
  if (status !== c.status) {
    run('UPDATE cases SET status = ?, unread_client = unread_client + 1 WHERE id = ?', status, c.id);
    cases.addEvent(c.id, 'status', { status, body: note || null });
    notify(c.client_email, status === 'waiting_client' ? 'case_request' : 'case_status', { ref: c.ref, caseId: c.id });
  } else if (note) {
    run('UPDATE cases SET unread_client = unread_client + 1 WHERE id = ?', c.id);
    cases.addEvent(c.id, 'note', { body: note });
    notify(c.client_email, 'case_update', { ref: c.ref, caseId: c.id });
  }
  // Say exactly what happened, so the lawyer knows whether the client was told.
  if (status !== c.status) res.flash('ok', `Estado cambiado a «${STATUSES[status].es}». Se avisó al cliente por correo.`, `Status changed to “${STATUSES[status].en}”. The client was notified by email.`);
  else if (note) res.flash('ok', 'Nota publicada en el historial del cliente. Se le avisó por correo.', 'Note posted to the client’s history. They were notified by email.');
  else res.flash('error', 'No cambió nada: el estado es el mismo y no escribió una nota. No se avisó al cliente.', 'Nothing changed: the status is the same and there was no note. The client was not notified.');
  res.redirect(back(req, '#estado'));
});

// The lawyer asks Leo to remind the client of what is still missing. The email names no details.
r.post('/casos/:id/recordar', anyCase, (req, res) => {
  const c = req.case, service = services.allById[c.service_id], leo = require('../leo-file');
  const mine = c.documents.filter((d) => d.uploader_role !== 'admin');
  const checklist = cases.checklist(c);
  const out = leo.remind(c, leo.prepare(c, service, checklist));
  if (out === 'sent') res.flash('ok', 'Leo le escribió al cliente para recordarle lo que falta.', 'Leo wrote to the client to remind them of what is missing.');
  else if (out === 'recent') res.flash('error', 'Leo ya le recordó hace menos de un día. Mejor no insistir todavía.', 'Leo reminded them less than a day ago. Better not to insist yet.');
  else res.flash('error', 'Al cliente no le falta nada por entregar.', 'The client has nothing left to deliver.');
  res.redirect(req.body.back === 'cobros' ? '/admin/cobros' : `/admin/casos/${c.id}#expediente`);
});

// Ask the client for a document or a piece of information in one step: the case moves to "waiting on client"
// and the request is what the client's next-step card quotes.
r.post('/casos/:id/pedir', anyCase, (req, res) => {
  const c = req.case;
  const service = services.allById[c.service_id];
  const list = cases.checklist(c);
  const picked = [].concat(req.body.items || []).map(Number).map((i) => list.find((x) => x.i === i)).filter(Boolean);
  const lang = ['en', 'de'].includes(c.client_lang) ? c.client_lang : 'es';
  const what = String(req.body.what || '').trim().slice(0, 1500);
  const parts = picked.map((x) => x.label[lang] || x.label.es);
  if (what) parts.push(what);
  if (!parts.length) {
    res.flash('error', 'Marque un documento o escriba qué necesita. No se envió nada al cliente.', 'Tick a document or write what you need. Nothing was sent to the client.');
    return res.redirect(back(req, '#pedir'));
  }
  if (c.status === 'closed' || c.status === 'completed') {
    res.flash('error', 'Este caso está terminado. Cambie el estado antes de pedir algo al cliente.', 'This case is finished. Change the status before asking the client for something.');
    return res.redirect(back(req, '#pedir'));
  }
  // "Add it to the document list": the request becomes a slot of the checklist with its own upload box.
  if (what && req.body.as_doc) {
    if (c.docRequests.length >= 20) {
      res.flash('error', 'Este caso ya tiene muchos documentos pedidos aparte. Quite los que ya no hagan falta.', 'This case already has many extra document requests. Remove the ones no longer needed.');
      return res.redirect(back(req, '#pedir'));
    }
    run('INSERT INTO doc_requests (case_id, label, created_by, created_at) VALUES (?,?,?,?)', c.id, what.replace(/\s+/g, ' ').slice(0, 200), req.user.id, now());
  }
  const body = parts.join(' · ').slice(0, 2000);
  if (c.status !== 'waiting_client') {
    run(`UPDATE cases SET status = 'waiting_client', unread_client = unread_client + 1 WHERE id = ?`, c.id);
    cases.addEvent(c.id, 'status', { status: 'waiting_client', body });
    notify(c.client_email, 'case_request', { ref: c.ref, caseId: c.id });
  } else {
    run('UPDATE cases SET unread_client = unread_client + 1 WHERE id = ?', c.id);
    cases.addEvent(c.id, 'note', { body });
    notify(c.client_email, 'case_request', { ref: c.ref, caseId: c.id });
  }
  res.flash('ok', 'Solicitud enviada. El cliente la ve en su Oficina Digital y se le avisó por correo. El caso queda en «Esperando al cliente».', 'Request sent. The client sees it in their Digital Office and was notified by email. The case is now “Waiting on client”.');
  res.redirect(back(req, '#documentos'));
});

// Take back a document asked for beyond the list (files already sent stay in the case).
r.post('/casos/:id/pedidos/:rid/quitar', anyCase, (req, res) => {
  const x = get('SELECT * FROM doc_requests WHERE id = ? AND case_id = ? AND cancelled_at IS NULL', Number(req.params.rid), req.case.id);
  if (x) {
    run('UPDATE doc_requests SET cancelled_at = ? WHERE id = ?', now(), x.id);
    cases.addEvent(req.case.id, 'doc_request_removed', { body: x.label });
    res.flash('ok', 'Quitado de la lista. El cliente ya no lo ve como pendiente.', 'Removed from the list. The client no longer sees it as pending.');
  }
  res.redirect(back(req, '#documentos'));
});

// "Cambiar el servicio": the client picked a service that does not fit. Before hiring and with no payment, the
// lawyer moves the case; its price and document list become the new service's (src/cases.js changeService).
r.post('/casos/:id/servicio', anyCase, (req, res) => {
  const c = req.case;
  const done = cases.changeService(c, String(req.body.service_id || ''));
  if (done === 'ok') {
    notify(c.client_email, 'case_service', { ref: c.ref, caseId: c.id });
    res.flash('ok', 'Servicio cambiado. El precio y la lista de documentos son los del nuevo servicio; lo ya subido sigue en el caso. Se avisó al cliente.', 'Service changed. The price and the document list are the new service’s; what was uploaded stays on the case. The client was notified.');
  } else if (done === 'locked') {
    res.flash('error', 'Este caso ya está contratado, tiene un pago o está terminado: el servicio no se puede cambiar aquí. Abra un caso nuevo para el otro servicio.', 'This case is hired, has a payment or is finished: the service cannot be changed here. Open a new case for the other service.');
  } else res.flash('error', 'Elija un servicio distinto del actual. No cambió nada.', 'Pick a service other than the current one. Nothing changed.');
  res.redirect(back(req, '#resumen'));
});

r.post('/casos/:id/cotizacion', anyCase, (req, res) => {
  const c = req.case;
  // Accept what people actually type: "50,000", "50.000", "RD$ 50 000", "1,250.50".
  const amount = Math.round(parseAmount(req.body.amount));
  const currency = req.body.currency === 'USD' ? 'USD' : 'DOP';
  const note = String(req.body.note || '').trim().slice(0, 2000);
  // Sent back with what was typed: the note about scope and taxes can be long.
  const keepFee = () => typed.keep(req.user.id, 'fee:' + c.id, { amount: String(req.body.amount || '').slice(0, 40), currency, note });
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1e9) {
    keepFee();
    res.flash('error', 'No entendimos el monto. Escríbalo solo con números, por ejemplo 50000. No se envió nada al cliente.', 'We could not read the amount. Type digits only, for example 50000. Nothing was sent to the client.');
    return res.redirect(back(req, '#honorarios'));
  }
  if (c.advance_pct) {
    res.flash('error', 'Este servicio se cobra en porcentaje con su anticipo publicado; el saldo se calcula al anotar el monto. No se envió nada al cliente.', 'This service is charged as a percentage with its published advance; the balance is worked out when you record the amount. Nothing was sent to the client.');
    return res.redirect(back(req, '#honorarios'));
  }
  if (c.payment_status === 'paid') {
    res.flash('error', 'Este caso ya fue pagado; los honorarios no se pueden cambiar.', 'This case is already paid; the fee cannot be changed.');
    return res.redirect(back(req, '#honorarios'));
  }
  // The client hired while this form was open: a new fee would undo that without the lawyer knowing.
  if (req.body.hired === '0' && c.quote_accepted_at) {
    keepFee();
    res.flash('error', 'El cliente contrató mientras usted tenía esta página abierta. No se envió nada. Si aun así quiere cambiar los honorarios, tendrá que aceptarlos otra vez: revise y envíe de nuevo.', 'The client hired while you had this page open. Nothing was sent. If you still want to change the fee, they must accept it again: check it and send once more.');
    return res.redirect(back(req, '#honorarios'));
  }
  // The published fee is a promise: a percentage's minimum is never undercut, and charging less than a fixed
  // published price takes a deliberate tick.
  const svc = services.allById[c.service_id];
  const inCur = (dop) => (currency === 'USD' ? Math.round(dop / require('../../config/firm').usdRate / 5) * 5 : dop);
  const fmt = (n) => (currency === 'USD' ? 'US$' : 'RD$') + n.toLocaleString('en-US');
  if (svc && svc.pct && svc.pct.min && amount < inCur(svc.pct.min)) {
    keepFee();
    res.flash('error', `Este servicio tiene un mínimo publicado de ${fmt(inCur(svc.pct.min))}. No se envió nada al cliente.`, `This service has a published minimum of ${fmt(inCur(svc.pct.min))}. Nothing was sent to the client.`);
    return res.redirect(back(req, '#honorarios'));
  }
  const published = svc && svc.price ? (currency === 'USD' ? svc.price.usd : svc.price.dop) : null;
  if (published && amount < published && !req.body.below) {
    keepFee();
    res.flash('error', `Eso es menos que el precio publicado (${fmt(published)}). Si quiere cobrar menos, marque «Cobrar menos del precio publicado» y envíe otra vez. No se envió nada.`, `That is less than the published price (${fmt(published)}). To charge less, tick “Charge less than the published price” and send again. Nothing was sent.`);
    return res.redirect(back(req, '#honorarios'));
  }
  // Sending the very same fee again would only wipe the client's acceptance and email them for nothing.
  if (c.quote_amount === amount && (c.quote_currency || 'DOP') === currency && (c.quote_note || '') === note) {
    res.flash('error', 'Esos honorarios son los mismos que ya tiene el cliente. No se envió nada.', 'That fee is the same one the client already has. Nothing was sent.');
    return res.redirect(back(req, '#honorarios'));
  }
  // A new quote always needs fresh acceptance from the client.
  run(
    `UPDATE cases SET quote_amount = ?, quote_currency = ?, quote_note = ?, quote_accepted_at = NULL, quote_accepted_ip = NULL, payment_status = 'none', pay_split = 0, balance_status = 'none', consult_credit = NULL, consult_credit_id = NULL,
            status = CASE WHEN status IN ('received','reviewing') THEN 'quoted' ELSE status END,
            unread_client = unread_client + 1 WHERE id = ?`,
    amount,
    currency,
    note,
    c.id
  );
  // The consultation taken off the old fee is free again: hiring at the new fee takes it off anew, in that currency.
  run('UPDATE consultations SET credited_case_id = NULL WHERE credited_case_id = ?', c.id);
  cases.addEvent(c.id, 'quote');
  notify(c.client_email, 'quote_ready', { ref: c.ref, caseId: c.id });
  const shown = fmtMoney(amount, currency);
  res.flash('ok', `Honorarios enviados al cliente: ${shown}. Se le avisó por correo${c.quote_accepted_at ? ' y debe aceptar de nuevo' : ''}.`, `Fee sent to the client: ${shown}. They were notified by email${c.quote_accepted_at ? ' and must accept again' : ''}.`);
  res.redirect(back(req, '#honorarios'));
});

r.post('/casos/:id/pago', anyCase, (req, res) => {
  const c = req.case;
  if (!c.quote_accepted_at) {
    res.flash('error', 'El cliente aún no ha contratado; no hay pago que confirmar.', 'The client has not hired yet; there is no payment to confirm.');
    return res.redirect(back(req, '#honorarios'));
  }
  const pp = pay.plan(c);
  // The form says which payment it confirms. Sent twice (an old tab, two lawyers), the second would otherwise land on
  // the half that is still to come. A page from before this field counts as the first payment, until the balance is due.
  const part = ['first', 'balance'].includes(req.body.part) ? req.body.part : pp.phase === 'balance' ? 'balance' : 'first';
  if (part !== (pp.phase === 'first' ? 'first' : 'balance') || pp.phase === 'done') {
    res.flash('ok', 'Ese pago ya estaba confirmado. No se cambió nada.', 'That payment was already confirmed. Nothing was changed.');
    return res.redirect(req.body.back === 'cobros' ? '/admin/cobros' : back(req, '#honorarios'));
  }
  if (pp.phase === 'balance' || (pp.phase === 'between' && !pp.advance)) {
    // The second half (or the rest of a recovery share): confirmed when it arrives, whether or not the case is already marked finished
    run(`UPDATE cases SET balance_status = 'paid', unread_client = unread_client + 1 WHERE id = ?`, c.id);
    cases.addEvent(c.id, 'balance_paid');
    notify(c.client_email, 'payment_confirmed', { ref: c.ref, caseId: c.id });
    res.flash('ok', 'Saldo confirmado: los honorarios están pagados por completo. Se avisó al cliente por correo.', 'Balance confirmed: the fee is paid in full. The client was notified by email.');
  } else if (c.quote_amount && c.payment_status !== 'paid') {
    run(
      `UPDATE cases SET payment_status = 'paid', status = CASE WHEN status = 'quoted' THEN 'in_progress' ELSE status END,
              unread_client = unread_client + 1 WHERE id = ?`,
      c.id
    );
    cases.addEvent(c.id, 'paid');
    if (c.status === 'quoted') cases.addEvent(c.id, 'status', { status: 'in_progress', auto: true });
    else cases.settleRequest(c.id);   // the documents asked for were already in
    notify(c.client_email, 'payment_confirmed', { ref: c.ref, caseId: c.id });
    if (req.body.back === 'cobros') res.flash('ok', 'Pago confirmado. Se avisó al cliente por correo. Si fue un error, puede deshacerlo en el caso.', 'Payment confirmed. The client was notified by email. If it was a mistake, you can undo it on the case.');
    else res.flash('ok', 'Pago confirmado. Se avisó al cliente por correo. Si fue un error, puede deshacerlo aquí mismo.', 'Payment confirmed. The client was notified by email. If it was a mistake, you can undo it right here.');
  }
  res.moment('paid');
  // From the Cobros page the lawyer goes on to the next receipt; the case page keeps the undo button.
  if (req.body.back === 'cobros') return res.redirect('/admin/cobros');
  res.redirect(back(req, '#honorarios'));
});

// A recovery case: the lawyer records how much was recovered (0 when nothing was). The balance is the share
// minus the advance; the client is told there is news on the case (the email carries no amounts).
r.post('/casos/:id/recuperado', anyCase, (req, res) => {
  const c = req.case;
  const raw = String(req.body.amount || '').trim();
  const amount = raw === '0' ? 0 : Math.round(parseAmount(raw));
  if (!c.advance_pct || c.payment_status !== 'paid' || c.balance_status === 'paid') return res.redirect(back(req, '#honorarios'));
  if (!Number.isFinite(amount) || amount < (c.advance_min != null ? 1 : 0) || amount > 1e11) {
    res.flash('error', 'No entendimos el monto. Escríbalo solo con números, por ejemplo 250000, o 0 si no se recuperó nada.', 'We could not read the amount. Type digits only, for example 250000, or 0 if nothing was recovered.');
    return res.redirect(back(req, '#honorarios'));
  }
  run('UPDATE cases SET recovered_amount = ?, recovered_at = ?, unread_client = unread_client + 1 WHERE id = ?', amount, now(), c.id);
  cases.addEvent(c.id, 'recovered');
  const pp = pay.plan(Object.assign({}, c, { recovered_amount: amount }));
  if (pp.balance > 0) {
    notify(c.client_email, 'balance_due', { ref: c.ref, caseId: c.id });
    if (pp.deal) res.flash('ok', `Anotado. Los honorarios son ${money(pp.owed, c.quote_currency)} (el ${pp.pct}%, mínimo ${money(pp.min, c.quote_currency)}); menos el anticipo queda un saldo de ${money(pp.balance, c.quote_currency)}. Se avisó al cliente.`, `Noted. The fee is ${money(pp.owed, c.quote_currency)} (${pp.pct}%, minimum ${money(pp.min, c.quote_currency)}); less the advance, the balance is ${money(pp.balance, c.quote_currency)}. The client was notified.`);
    else res.flash('ok', `Anotado. El ${pp.pct}% de lo recuperado es ${money(pp.owed, c.quote_currency)}; menos el anticipo queda un saldo de ${money(pp.balance, c.quote_currency)}. Se avisó al cliente.`, `Noted. ${pp.pct}% of the amount recovered is ${money(pp.owed, c.quote_currency)}; less the advance, the balance is ${money(pp.balance, c.quote_currency)}. The client was notified.`);
  } else {
    res.flash('ok', `Anotado. El anticipo cubre el ${pp.pct}% de lo recuperado: el cliente no debe nada más.`, `Noted. The advance covers ${pp.pct}% of the amount recovered: the client owes nothing more.`);
  }
  res.redirect(back(req, '#honorarios'));
});

// Undo a payment confirmed by mistake. The case status is left as it is; the lawyer can change it if needed.
r.post('/casos/:id/pago/deshacer', anyCase, (req, res) => {
  const c = req.case;
  if ((c.pay_split || c.advance_pct) && c.balance_status === 'paid') {
    run(`UPDATE cases SET balance_status = 'reported', unread_client = unread_client + 1 WHERE id = ?`, c.id);
    cases.addEvent(c.id, 'balance_unpaid');
    notify(c.client_email, 'payment_review', { ref: c.ref, caseId: c.id });
    res.flash('ok', 'Confirmación del saldo retirada. Se avisó al cliente.', 'Balance confirmation withdrawn. The client was notified.');
  } else if (c.payment_status === 'paid') {
    const proof = c.documents.some((d) => d.label === 'payment');
    run('UPDATE cases SET payment_status = ?, unread_client = unread_client + 1 WHERE id = ?', proof ? 'reported' : 'none', c.id);
    cases.addEvent(c.id, 'unpaid');
    notify(c.client_email, 'payment_review', { ref: c.ref, caseId: c.id });
    res.flash('ok', 'Confirmación de pago retirada. Se avisó al cliente.', 'Payment confirmation withdrawn. The client was notified.');
  }
  res.redirect(back(req, '#honorarios'));
});

// Withdraw a document the firm shared by mistake, as long as it has not been signed.
r.post('/casos/:id/documentos/:docId/retirar', anyCase, (req, res) => {
  const d = req.case.documents.find((x) => x.id === Number(req.params.docId));
  if (d && d.uploader_role === 'admin' && !d.signed_at) {
    run('DELETE FROM documents WHERE id = ?', d.id);
    require('fs').rm(require('path').join(require('../db').UPLOAD_DIR, require('path').basename(d.stored_name)), { force: true }, () => {});
    cases.addEvent(req.case.id, 'withdrawn', { body: d.original_name });
    res.flash('ok', 'Documento retirado. El cliente ya no lo ve.', 'Document withdrawn. The client no longer sees it.');
  } else res.flash('error', 'Ese documento no se puede retirar.', 'That document cannot be withdrawn.');
  res.redirect(back(req, '#documentos'));
});

// Bring back a file the client removed (portal.js, /quitar). The client sees it again and the history says so.
r.post('/casos/:id/documentos/:docId/restaurar', anyCase, (req, res) => {
  const d = (req.case.removedDocs || []).find((x) => x.id === Number(req.params.docId));
  if (d) {
    run('UPDATE documents SET removed_at = NULL WHERE id = ?', d.id);
    run('UPDATE cases SET unread_client = unread_client + 1 WHERE id = ?', req.case.id);
    cases.addEvent(req.case.id, 'restored', { body: d.original_name });
    res.flash('ok', 'Documento restaurado. El cliente vuelve a verlo en su caso.', 'Document restored. The client sees it in their case again.');
  } else res.flash('error', 'Ese documento no se puede restaurar.', 'That document cannot be restored.');
  res.redirect(back(req, '#documentos'));
});

// A video call from the case: opens the room and invites the client (email and app notice, without details).
r.post('/casos/:id/videollamada', anyCase, (req, res) => {
  const { room, fresh } = require('../calls').forCase(req.case, req.user.id);
  if (fresh) {
    cases.addEvent(req.case.id, 'video_call');
    notify(req.case.client_email, 'video_call', { caseId: req.case.id, path: `/sala/${room.token}` });
  }
  res.redirect(`/sala/${room.token}`);
});

// The plan of the case: the lawyer writes the steps (or starts from the firm's latest plan for the same service) and ticks
// them; each tick goes to the client's history. Nothing is filled in for the lawyer.
const MAX_STEPS = 20;
r.post('/casos/:id/plan', anyCase, (req, res) => {
  const c = req.case, action = req.body.action, sid = Number(req.body.step) || 0;
  const step = sid ? get('SELECT * FROM case_steps WHERE id = ? AND case_id = ?', sid, c.id) : null;
  const text = String(req.body.text || '').replace(/\s+/g, ' ').trim().slice(0, 200);
  const count = get('SELECT COUNT(*) AS n, COALESCE(MAX(pos), 0) AS top FROM case_steps WHERE case_id = ?', c.id);
  if (action === 'add') {
    if (!text) res.flash('error', 'Escriba el paso.', 'Write the step.');
    else if (count.n >= MAX_STEPS) res.flash('error', `Un plan tiene como máximo ${MAX_STEPS} pasos.`, `A plan has at most ${MAX_STEPS} steps.`);
    else run('INSERT INTO case_steps (case_id, pos, text, created_at) VALUES (?,?,?,?)', c.id, count.top + 1, text, now());
  } else if (action === 'copy' && !count.n) {
    const from = get(`SELECT s.case_id FROM case_steps s JOIN cases x ON x.id = s.case_id
                       WHERE x.service_id = ? AND x.id <> ? ORDER BY s.case_id DESC LIMIT 1`, c.service_id, c.id);
    const rows = from ? all('SELECT text FROM case_steps WHERE case_id = ? ORDER BY pos, id LIMIT ?', from.case_id, MAX_STEPS) : [];
    rows.forEach((x, i) => run('INSERT INTO case_steps (case_id, pos, text, created_at) VALUES (?,?,?,?)', c.id, i + 1, x.text, now()));
    if (rows.length) res.flash('ok', 'Plan copiado. Ajústelo a este caso antes de marcar pasos.', 'Plan copied. Adjust it to this case before ticking steps.');
  } else if (step && action === 'done' && !step.done_at) {
    run('UPDATE case_steps SET done_at = ? WHERE id = ?', now(), step.id);
    run('UPDATE cases SET unread_client = unread_client + 1 WHERE id = ?', c.id);
    // One detail-free email for a burst of ticks: none if another step was ticked in the last 12 hours.
    const recent = get(`SELECT 1 FROM case_events WHERE case_id = ? AND kind = 'step_done' AND created_at > ?`, c.id, new Date(Date.now() - 12 * 3600e3).toISOString());
    cases.addEvent(c.id, 'step_done', { body: step.text });
    if (!recent) notify(c.client_email, 'case_update', { ref: c.ref, caseId: c.id });
  } else if (step && action === 'undo' && step.done_at) {
    run('UPDATE case_steps SET done_at = NULL WHERE id = ?', step.id);
  } else if (step && action === 'remove') {
    run('DELETE FROM case_steps WHERE id = ?', step.id);
  } else if (step && action === 'up') {
    const prev = get('SELECT * FROM case_steps WHERE case_id = ? AND (pos < ? OR (pos = ? AND id < ?)) ORDER BY pos DESC, id DESC LIMIT 1', c.id, step.pos, step.pos, step.id);
    if (prev) { run('UPDATE case_steps SET pos = ? WHERE id = ?', prev.pos, step.id); run('UPDATE case_steps SET pos = ? WHERE id = ?', step.pos === prev.pos ? step.pos + 1 : step.pos, prev.id); }
  } else if (step && action === 'edit' && text) {
    run('UPDATE case_steps SET text = ? WHERE id = ?', text, step.id);
  }
  // Ticked on the "next step" card: stay there, where the following step is now
  res.redirect(back(req, req.body.back === 'resumen' ? '#resumen' : '#plan-caso'));
});

// "En trámite": the file is with an outside office. Setting it and taking it back each go to the client's history
// with a detail-free notice; meanwhile the case waits on that office, not on the lawyer (src/outside.js).
r.post('/casos/:id/tramite', anyCase, (req, res) => {
  const c = req.case, out = require('../outside');
  if (req.body.action === 'back' && c.outside_at) {
    cases.addEvent(c.id, 'outside_back', { body: out.nameEs(c) });
    out.clear(c);
    run('UPDATE cases SET unread_client = unread_client + 1 WHERE id = ?', c.id);
    notify(c.client_email, 'case_update', { ref: c.ref, caseId: c.id });
    res.flash('ok', 'Anotado: la oficina respondió. El caso vuelve a sus manos.', 'Noted: the office replied. The case is back in your hands.');
    return res.redirect(back(req, '#tramite'));
  }
  if (req.body.action === 'checked' && c.outside_at) {
    out.checked(c);
    const note = String(req.body.note || '').trim().slice(0, 2000);
    if (note) {
      cases.addEvent(c.id, 'note', { body: note });
      run('UPDATE cases SET unread_client = unread_client + 1 WHERE id = ?', c.id);
      notify(c.client_email, 'case_update', { ref: c.ref, caseId: c.id });
    }
    res.flash('ok', `Anotado. Leo le recuerda preguntar otra vez en ${out.FOLLOW_DAYS} días.`, `Noted. Leo reminds you to ask again in ${out.FOLLOW_DAYS} days.`);
    return res.redirect(back(req, '#tramite'));
  }
  const done = out.set(c, req.body, todayDR());
  if (done.error) {
    res.flash('error', done.error === 'name' ? 'Escriba el nombre de la oficina.' : 'Elija la oficina.', done.error === 'name' ? 'Write the office’s name.' : 'Choose the office.');
    return res.redirect(back(req, '#tramite'));
  }
  const x = done.case;
  if (x.outside_at !== c.outside_at || x.outside_name !== c.outside_name) {
    cases.addEvent(c.id, 'outside_filed', { body: out.nameEs(x) + (x.outside_ref ? ' · ' + x.outside_ref : '') });
    run('UPDATE cases SET unread_client = unread_client + 1 WHERE id = ?', c.id);
    notify(c.client_email, 'case_update', { ref: c.ref, caseId: c.id });
  }
  res.flash('ok', 'Anotado. El cliente ve dónde está su expediente, y Leo le recuerda dar seguimiento.', 'Noted. The client sees where their file is, and Leo reminds you to follow up.');
  res.redirect(back(req, '#tramite'));
});

// Dates the client must know (src/case-dates.js): adding one tells the client (detail-free), and so does cancelling one
// that is still ahead. The day before, Leo reminds the client (src/office-jobs.js).
r.post('/casos/:id/fechas', anyCase, (req, res) => {
  const c = req.case, dates = require('../case-dates');
  if (req.body.action === 'cancel') {
    const d = get('SELECT * FROM case_dates WHERE id = ? AND case_id = ? AND cancelled_at IS NULL', Number(req.body.date), c.id);
    if (d && dates.cancel(c.id, d.id)) {
      cases.addEvent(c.id, 'date_cancelled', { body: dates.line(d) });
      if (d.on_date >= dates.todayDR()) {
        run('UPDATE cases SET unread_client = unread_client + 1 WHERE id = ?', c.id);
        notify(c.client_email, 'case_date_cancelled', { ref: c.ref, caseId: c.id });
      }
      res.flash('ok', 'Fecha cancelada. El cliente recibió un aviso.', 'Date cancelled. The client got a notice.');
    }
    return res.redirect(back(req, '#fechas'));
  }
  const out = dates.add(c.id, req.user.id, req.body);
  if (out.error) {
    const msg = { date: ['Elija el día.', 'Choose the day.'], past: ['Ese día ya pasó.', 'That day has passed.'], many: ['Este caso ya tiene muchas fechas abiertas. Cancele las que no sigan.', 'This case already has many open dates. Cancel the ones that no longer stand.'] }[out.error];
    res.flash('error', msg[0], msg[1]);
  } else {
    cases.addEvent(c.id, 'date_added', { body: dates.line(out.date) });
    run('UPDATE cases SET unread_client = unread_client + 1 WHERE id = ?', c.id);
    notify(c.client_email, 'case_date', { ref: c.ref, caseId: c.id });
    res.flash('ok', 'Fecha anotada. El cliente la ve en su caso, recibió un aviso y Leo se la recuerda el día antes.', 'Date added. The client sees it on their case, got a notice, and Leo reminds them the day before.');
  }
  res.redirect(back(req, '#fechas'));
});

// Renewals (src/renewals.js): the day what the firm obtained must be renewed, and the service that renews it.
// The client sees it, can start the renewal in one tap, and gets detail-free notices 60, 30 and 7 days before.
r.post('/casos/:id/renovacion', anyCase, (req, res) => {
  const c = req.case, rn = require('../renewals');
  if (req.body.action === 'cancel') {
    const x = get('SELECT * FROM case_renewals WHERE id = ? AND case_id = ? AND cancelled_at IS NULL', Number(req.body.renewal), c.id);
    if (x && rn.cancel(c.id, x.id)) {
      cases.addEvent(c.id, 'renewal_cancelled', { body: rn.line(x) });
      res.flash('ok', 'Renovación quitada. El cliente ya no la ve ni recibe avisos.', 'Renewal removed. The client no longer sees it or gets notices.');
    }
    return res.redirect(back(req, '#renovacion'));
  }
  const out = rn.add(c.id, req.user.id, req.body);
  if (out.error) {
    const msg = { date: ['Elija el día en que vence.', 'Choose the day it expires.'], past: ['Ese día ya pasó.', 'That day has passed.'], service: ['Elija el servicio que la renueva.', 'Choose the service that renews it.'], many: ['Este caso ya tiene muchas renovaciones abiertas.', 'This case already has many open renewals.'] }[out.error];
    res.flash('error', msg[0], msg[1]);
  } else {
    cases.addEvent(c.id, 'renewal_added', { body: rn.line(out.renewal) });
    run('UPDATE cases SET unread_client = unread_client + 1 WHERE id = ?', c.id);
    notify(c.client_email, 'renewal_added', { ref: c.ref, caseId: c.id, path: '/portal#renovaciones' });
    res.flash('ok', 'Renovación anotada. El cliente la ve en su Oficina Digital y recibe avisos 60, 30 y 7 días antes.', 'Renewal added. The client sees it in their Digital Office and gets notices 60, 30 and 7 days before.');
  }
  res.redirect(back(req, '#renovacion'));
});

r.post('/casos/:id/notas', anyCase, (req, res) => {
  run('UPDATE cases SET internal_notes = ? WHERE id = ?', String(req.body.notes || '').slice(0, 20000), req.case.id);
  res.flash('ok', 'Notas guardadas.', 'Notes saved.');
  res.redirect(back(req, '#notas'));
});

r.get('/casos/:id/mensajes.json', anyCase, cases.threadJson);

r.post('/casos/:id/mensajes', anyCase, (req, res) => {
  // Replying settles the case's "unseen" mark, unless the client also did something else since the firm last wrote
  // (an upload, a signature, hiring): that stays marked until the lawyer opens the case.
  const since = (get(`SELECT MAX(m.created_at) AS t FROM messages m JOIN users u ON u.id = m.author_id WHERE m.case_id = ? AND u.role = 'admin'`, req.case.id) || {}).t || '';
  const other = get(`SELECT 1 AS x FROM documents d JOIN users u ON u.id = d.uploader_id WHERE d.case_id = ? AND u.role <> 'admin' AND d.created_at > ?
                     UNION SELECT 1 FROM case_events e WHERE e.case_id = ? AND e.kind IN ('accepted','signed','payment_reported','balance_reported','client_removed') AND e.created_at > ?`, req.case.id, since, req.case.id, since);
  const sent = cases.sentBefore(req.case, req.user, req.body.key) || cases.addMessage(req.case, req.user, req.body.body, req.body.key);
  if (!sent) res.flash('error', 'Escriba un mensaje.', 'Write a message.');
  else if (!other) cases.markRead(req.case, req.user);
  // Sent from the inbox: stay there, on the same conversation, ready for the next one.
  if (req.body.back === 'mensajes') {
    if (sent) res.flash('ok', 'Mensaje enviado. Le llega también un aviso sin el texto.', 'Message sent. They also get a notice without the text.');
    return res.redirect(`/admin/mensajes?c=${req.case.id}#mensajes`);
  }
  res.redirect(back(req, '#mensajes'));
});

// A voice note from the lawyer, recorded in the conversation (public/js/app.js).
r.post('/casos/:id/nota-de-voz', anyCase, cases.receiveFile, (req, res) => {
  if (!sec.csrfValid(req)) { cases.discardFile(req); return res.status(403).json({ ok: false }); }
  if (req.uploadError || !cases.isVoiceFile(req.file)) { cases.discardFile(req); return res.status(400).json({ ok: false }); }
  if (cases.sentBefore(req.case, req.user, req.body.key)) { cases.discardFile(req); return res.json({ ok: true }); }
  cases.addVoice(req.case, req.user, req.file, req.body.secs, req.body.key);
  res.json({ ok: true });
});

r.post('/casos/:id/documentos', anyCase, cases.receiveFile, (req, res) => {
  if (!sec.csrfValid(req)) {
    cases.discardFile(req);
    return res.status(403).render('error', { title: '403', code: 403 });
  }
  if (req.uploadError || !req.file) res.flash('error', 'No se pudo recibir el archivo.', 'The file could not be accepted.');
  else {
    const sign = req.body.sign === 'on';
    cases.addDocument(req.case, req.user, req.file, 'firm', sign);
    cases.addEvent(req.case.id, 'shared', { body: Buffer.from(req.file.originalname, 'latin1').toString('utf8').slice(0, 200) });
    notify(req.case.client_email, sign ? 'sign_request' : 'new_document', { ref: req.case.ref, caseId: req.case.id });
    res.flash('ok', sign ? 'Documento enviado al cliente para su firma. Se le avisó por correo.' : 'Documento compartido con el cliente. Se le avisó por correo.', sign ? 'Document sent to the client for signature. They were notified by email.' : 'Document shared with the client. They were notified by email.');
  }
  if (req.body.back === 'mensajes') return res.redirect(`/admin/mensajes?c=${req.case.id}#mensajes`);
  res.redirect(back(req, '#documentos'));
});

// Dominican calendar day of an instant, as YYYY-MM-DD.
const dayDR = (iso) => new Date(Date.parse(iso) + firm.utcOffsetHours * 3600e3).toISOString().slice(0, 10);

r.get('/consultas', (req, res) => {
  expireHolds();
  const rows = all(
    `SELECT k.*, u.name AS client_name, u.email AS client_email, u.phone AS client_phone, u.country AS client_country, u.lang AS client_lang, u.contact_pref AS client_contact_pref, c.ref AS case_ref
       FROM consultations k JOIN users u ON u.id = k.user_id LEFT JOIN cases c ON c.id = k.case_id
      -- The latest ones, and whatever still needs a lawyer however old it is
      WHERE k.id IN (SELECT id FROM consultations ORDER BY starts_at DESC LIMIT 400) OR k.status IN ('requested','confirmed') OR (${OWED_BACK})
      ORDER BY k.starts_at`
  );
  const today = todayDR(), nowMs = Date.now();
  const live = rows.filter((k) => k.status === 'requested' || k.status === 'confirmed');
  const owedIds = new Set(require('../consult-credit').owedBack().map((k) => k.id));
  rows.forEach((k) => { k.owedBack = owedIds.has(k.id); k.day = dayDR(k.starts_at); k.minutes = Math.round((Date.parse(k.starts_at) - nowMs) / 60e3); });
  // Hearings and signings of the same day, so a consultation is not confirmed over one of them
  const dates = require('../case-dates'), sameDay = dates.forLawyer(req.user.id, [...new Set(live.filter((k) => k.day >= today).map((k) => k.day))]);
  for (const k of live) k.sameDay = sameDay.filter((d) => d.on_date === k.day).map((d) => ({ ...d, name: dates.KINDS[d.kind] || dates.KINDS.otro,
    clash: Boolean(d.at_time) && Math.abs(Date.parse(dates.isoOf(d)) - Date.parse(k.starts_at)) < 60 * 60e3 }));
  const groups = {
    // Today's agenda, in order; then what is still to come; then calls whose time passed without being closed.
    today: live.filter((k) => k.day === today),
    upcoming: live.filter((k) => k.day > today),
    overdue: live.filter((k) => k.day < today).reverse(),
    // Paid and then cancelled: the money waits here until the lawyer notes it returned or credited.
    refund: rows.filter((k) => k.owedBack),
    past: rows.filter((k) => !live.includes(k) && !k.owedBack).reverse().slice(0, 100),
  };
  const blocked = all('SELECT * FROM blocked_days WHERE date >= ? ORDER BY date', today);
  // Days in a row with the same reason (a vacation) are one line, removed together; weekends and holidays do not break it.
  const work = require('../workday'), off = require('../slots').offDays(), runs = [];
  for (const b of blocked) {
    const last = runs.at(-1);
    let next = last && work.addDays(last.until, 1);
    while (next && next < b.date && !blocked.some((x) => x.date === next) && !work.isWorkday(next, off)) next = work.addDays(next, 1);
    if (last && next === b.date && (last.note || '') === (b.note || '')) { last.until = b.date; last.n++; } else runs.push({ date: b.date, until: b.date, note: b.note, n: 1 });
  }
  const official = Object.values(require('../../config/feriados')).flat().filter((d) => d >= today && !blocked.some((b) => b.date === d)).sort();
  // After a rejected link the lawyer gets back what she typed, on the right card.
  const retry = { id: Number(req.query.k) || 0, link: String(req.query.link || '').slice(0, 500) };
  res.render('admin/consultations', { title: res.locals.tr('Consultas', 'Consultations'), rows, groups, blocked, blockedRuns: runs, official, today, retry, blockedToday: blocked.some((b) => b.date === today) || official.includes(today) });
});

// Days off: no consultation slots are offered on blocked dates. One day, or every working day up to `until`.
const BLOCK_MAX = 120;
r.post('/consultas/bloqueos', (req, res) => {
  const { dayParam } = require('../case-dates'), work = require('../workday');
  const date = dayParam(req.body.date), until = req.body.until ? dayParam(req.body.until) : date;
  const to = String(req.body.back || '').startsWith('/admin/agenda?dia=') ? String(req.body.back).slice(0, 60) : '/admin/consultas#disponibilidad';
  if (req.body.action === 'remove') {
    const n = date && until ? run('DELETE FROM blocked_days WHERE date BETWEEN ? AND ?', date, until).changes : 0;
    if (n > 1) res.flash('ok', `${n} días desbloqueados: vuelven a ofrecerse a los clientes.`, `${n} days unblocked: they are offered to clients again.`);
    else res.flash('ok', 'Día desbloqueado: vuelve a ofrecerse a los clientes.', 'Day unblocked: it is offered to clients again.');
    return res.redirect(to);
  }
  if (!date || !until || date < todayDR()) { res.flash('error', 'Fecha no válida.', 'Invalid date.'); return res.redirect(to); }
  if (until < date) { res.flash('error', 'El último día es anterior al primero. No se bloqueó nada.', 'The last day is before the first. Nothing was blocked.'); return res.redirect(to); }
  if (work.diffDays(until, date) > BLOCK_MAX) { res.flash('error', `Bloquee como máximo ${BLOCK_MAX} días de una vez. No se bloqueó nada.`, `Block at most ${BLOCK_MAX} days at a time. Nothing was blocked.`); return res.redirect(to); }
  const official = new Set(Object.values(require('../../config/feriados')).flat()), note = String(req.body.note || '').trim().slice(0, 120);
  const days = date === until ? [date] : [];
  if (!days.length) for (let d = date; d <= until; d = work.addDays(d, 1)) if (work.isWorkday(d, official)) days.push(d);
  for (const d of days) run('INSERT OR REPLACE INTO blocked_days (date, note) VALUES (?,?)', d, note);
  const n = get(`SELECT COUNT(*) AS n FROM consultations WHERE status IN ('requested','confirmed') AND starts_at >= ? AND starts_at < ?`, dayStartUtc(date, 0), dayStartUtc(until, 1)).n;
  const es = days.length === 1 ? 'Día bloqueado' : `${days.length} días de trabajo bloqueados`, en = days.length === 1 ? 'Day blocked' : `${days.length} working days blocked`;
  if (!days.length) res.flash('warn', 'Entre esas fechas no hay días de trabajo: ya no se ofrecían.', 'There are no working days between those dates: they were not offered anyway.');
  else if (n) res.flash('error', `${es}, pero ya hay ${n} consulta(s) en esas fechas. Cancélelas o atiéndalas.`, `${en}, but ${n} consultation(s) are already booked on those dates. Cancel or keep them.`);
  else res.flash('ok', `${es}: los clientes ya no pueden reservar ${days.length === 1 ? 'esa fecha' : 'esas fechas'}.`, `${en}: clients can no longer book ${days.length === 1 ? 'that date' : 'those dates'}.`);
  res.redirect(to);
});

// A meeting link the client can actually open: https, a real host, no spaces or credentials.
function cleanLink(raw) {
  let v = String(raw || '').trim().slice(0, 500);
  if (!v) return { link: null };
  // People paste "meet.google.com/abc-defg-hij" or "zoom.us/j/123" without the scheme.
  if (!/^[a-z][a-z0-9+.-]*:/i.test(v) && /^[\w-]+(\.[\w-]+)+(\/|$|\?)/.test(v)) v = 'https://' + v;
  let u;
  try { u = new URL(v); } catch { return { bad: true }; }
  if (u.protocol !== 'https:' || !u.hostname.includes('.') || u.username || u.password || /\s/.test(v)) return { bad: true };
  return { link: u.href };
}

r.get('/consultas/:id/comprobante', (req, res) => {
  const k = get('SELECT receipt_stored, receipt_name, receipt_mime FROM consultations WHERE id = ?', Number(req.params.id));
  if (!k || !k.receipt_stored) return res.status(404).render('error', { title: '404', code: 404 });
  const path = require('node:path');
  const file = path.join(require('../db').UPLOAD_DIR, path.basename(k.receipt_stored));
  // Shown by the file's name, never by the type the sender claimed (an "image" can be an SVG page with a form in it)
  const type = require('./portal').VIEWABLE[path.extname(k.receipt_name || '').toLowerCase()];
  if (type) { res.type(type); res.set('Content-Disposition', 'inline'); return res.sendFile(file); }
  res.download(file, k.receipt_name || 'comprobante');
});

r.post('/consultas/:id', (req, res) => {
  const k = get('SELECT k.*, u.email AS client_email, u.name AS client_name FROM consultations k JOIN users u ON u.id = k.user_id WHERE k.id = ?', Number(req.params.id));
  if (!k) return res.status(404).render('error', { title: '404', code: 404 });
  const action = req.body.action;
  const here = `/admin/consultas#k-${k.id}`;
  const liveNow = ['requested', 'confirmed'].includes(k.status);
  const begun = Date.parse(k.starts_at) <= Date.now(), over = Date.parse(k.starts_at) < Date.now() - 30 * 60e3;   // 30 minutes past, as the cards say
  // The usual case in one step: the transfer is in the bank, so the consultation is on. It takes place in the Juris
  // video room or by phone; another platform's link can be added afterwards.
  if (action === 'paid_confirm' && k.status === 'requested' && k.pay_status !== 'paid' && !over) {
    run(`UPDATE consultations SET pay_status = 'paid', paid_at = ?, status = 'confirmed' WHERE id = ?`, now(), k.id);
    notify(k.client_email, 'consult_confirmed');
    res.flash('ok', `Pago verificado y consulta con ${k.client_name} confirmada. Se le avisó por correo.`, `Payment verified and consultation with ${k.client_name} confirmed. They were notified by email.`);
    return res.redirect(here);
  }
  if (action === 'paid' && liveNow && k.pay_status !== 'paid') {
    run(`UPDATE consultations SET pay_status = 'paid', paid_at = ? WHERE id = ?`, now(), k.id);
    res.flash('ok', `Pago de ${k.client_name} verificado. ${over ? 'Su hora ya pasó: márquela como realizada, o cancélela.' : 'Ahora confirme la consulta.'}`, `${k.client_name}'s payment verified. ${over ? 'Its time has passed: mark it completed, or cancel it.' : 'Now confirm the consultation.'}`);
    return res.redirect(here);
  }
  if (action === 'confirm' && liveNow && k.pay_status !== 'paid') {
    res.flash('error', 'Primero verifique el pago de la consulta. No se confirmó nada ni se avisó al cliente.', 'Verify the consultation payment first. Nothing was confirmed and the client was not notified.');
    return res.redirect(here);
  }
  if (action === 'confirm' && k.status === 'requested' && over) {
    res.flash('error', 'La hora de esta consulta ya pasó: no se confirmó ni se avisó al cliente. Márquela como realizada, o cancélela.', 'The time of this consultation has passed: it was not confirmed and the client was not notified. Mark it completed, or cancel it.');
    return res.redirect(here);
  }
  if (action === 'confirm' && liveNow) {
    const { link, bad } = cleanLink(req.body.meeting_link);
    if (bad) {
      res.flash('error', 'Ese enlace no parece válido. Debe ser una dirección completa que empiece con https://, por ejemplo https://meet.google.com/abc-defg-hij. No se cambió nada ni se avisó al cliente.', 'That link does not look valid. It must be a full address starting with https://, for example https://meet.google.com/abc-defg-hij. Nothing was changed and the client was not notified.');
      return res.redirect(`/admin/consultas?k=${k.id}&link=${encodeURIComponent(String(req.body.meeting_link || '').slice(0, 500))}#k-${k.id}`);
    }
    if (k.status === 'confirmed' && (k.meeting_link || null) === link) {
      res.flash('error', 'El enlace es el mismo que ya tenía. No se cambió nada ni se avisó al cliente.', 'The link is the same as before. Nothing was changed and the client was not notified.');
      return res.redirect(here);
    }
    run(`UPDATE consultations SET status = 'confirmed', meeting_link = ? WHERE id = ?`, link, k.id);
    notify(k.client_email, k.status === 'confirmed' ? 'consult_link' : 'consult_confirmed');   // confirmed already: only how to join changed
    if (k.status === 'confirmed') res.flash('ok', link ? 'Enlace actualizado. El cliente lo ve en su Oficina Digital y se le avisó por correo.' : 'Enlace quitado. Se avisó al cliente por correo.', link ? 'Link updated. The client sees it in their Digital Office and was notified by email.' : 'Link removed. The client was notified by email.');
    else if (link || k.mode !== 'video') res.flash('ok', `Consulta con ${k.client_name} confirmada. Se le avisó por correo.`, `Consultation with ${k.client_name} confirmed. They were notified by email.`);
    else res.flash('ok', `Consulta con ${k.client_name} confirmada y avisada por correo. Será en la sala de video de Juris: los dos entran desde aquí y desde su Oficina Digital.`, `Consultation with ${k.client_name} confirmed and notified by email. It takes place in the Juris video room: you join from here, they join from their Digital Office.`);
  } else if (action === 'cancel' && liveNow) {
    run(`UPDATE consultations SET status = 'cancelled' WHERE id = ?`, k.id);
    notify(k.client_email, 'consult_cancelled');
    const owed = k.pay_status === 'paid' && k.paid_at && !k.credited_case_id;
    res.flash('ok', `Consulta con ${k.client_name} cancelada. Se le avisó por correo y el horario volvió a quedar libre.${owed ? ' Estaba pagada: queda en «Devolver o acreditar» hasta que la marque resuelta.' : ''}`, `Consultation with ${k.client_name} cancelled. They were notified by email and the time is free again.${owed ? ' It was paid: it stays under “Refund or credit” until you mark it settled.' : ''}`);
  } else if (action === 'refund_done' && k.status === 'cancelled' && k.pay_status === 'paid' && !k.refund_done_at) {
    run('UPDATE consultations SET refund_done_at = ? WHERE id = ?', now(), k.id);
    res.flash('ok', `Anotado: lo pagado por ${k.client_name} quedó devuelto o acreditado. No se envía nada al cliente.`, `Noted: what ${k.client_name} paid was refunded or credited. Nothing is sent to the client.`);
  } else if (action === 'refund_undo' && k.refund_done_at) {
    run('UPDATE consultations SET refund_done_at = NULL WHERE id = ?', k.id);
    res.flash('ok', 'Vuelve a quedar pendiente de devolver o acreditar.', 'It is pending a refund or credit again.');
  } else if (action === 'done' && (k.status === 'confirmed' || (k.status === 'requested' && k.pay_status === 'paid' && begun))) {
    run(`UPDATE consultations SET status = 'done' WHERE id = ?`, k.id);
    res.flash('ok', 'Consulta marcada como realizada. No se envía correo al cliente.', 'Consultation marked as completed. No email is sent to the client.');
  } else if (action === 'undone' && k.status === 'done') {
    // Marked as completed by mistake: put it back, unless the slot was booked again meanwhile.
    const clash = get(`SELECT id FROM consultations WHERE starts_at = ? AND status IN ('requested','confirmed') AND id <> ?`, k.starts_at, k.id);
    if (clash) res.flash('error', 'Ese horario ya tiene otra consulta; no se puede reabrir.', 'That time already has another consultation; it cannot be reopened.');
    else {
      run(`UPDATE consultations SET status = 'confirmed' WHERE id = ?`, k.id);
      res.flash('ok', 'Consulta reabierta como confirmada. No se envía correo al cliente.', 'Consultation reopened as confirmed. No email is sent to the client.');
    }
  } else res.flash('error', 'Esa consulta ya no admite ese cambio.', 'That consultation no longer allows that change.');
  res.redirect(here);
});

module.exports = r;
