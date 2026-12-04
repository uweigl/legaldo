const path = require('node:path');
const express = require('express');
const services = require('../../config/services');
const sec = require('../security');
const { get, all, run, now, UPLOAD_DIR } = require('../db');
const cases = require('../cases');
const { listSlots, isOpenSlot } = require('../slots');
const { MODES } = require('../format');
const { notify } = require('../notify');

const r = express.Router();

// Admins use the admin panel; keep the portal strictly for clients.
r.use((req, res, next) => {
  if (req.user.role === 'admin' && !req.path.startsWith('/archivos/')) return res.redirect('/admin');
  next();
});

// Loads a case only if it belongs to the signed-in client.
function ownCase(req, res, next) {
  const c = cases.loadCase(Number(req.params.id));
  if (!c || c.user_id !== req.user.id) return res.status(404).render('error', { title: '404', code: 404 });
  req.case = c;
  next();
}

r.get('/', (req, res) => {
  const myCases = all('SELECT * FROM cases WHERE user_id = ? ORDER BY updated_at DESC', req.user.id);
  const consultations = all(
    `SELECT * FROM consultations WHERE user_id = ? AND status IN ('requested','confirmed') AND starts_at > ? ORDER BY starts_at`,
    req.user.id,
    new Date(Date.now() - 3600e3).toISOString()
  );
  const myDocs = all('SELECT id, title, updated_at FROM generated_docs WHERE user_id = ? ORDER BY updated_at DESC', req.user.id);
  res.render('portal/dashboard', { title: res.locals.tr('Mi portal', 'My portal'), myCases, consultations, services, myDocs });
});

r.get('/casos/:id', ownCase, (req, res) => {
  cases.markRead(req.case, req.user);
  res.render('portal/case', { title: req.case.ref, c: req.case, service: services.byId[req.case.service_id] });
});

r.post('/casos/:id/mensajes', ownCase, (req, res) => {
  if (!cases.addMessage(req.case, req.user, req.body.body)) res.flash('error', 'Escriba un mensaje.', 'Write a message.');
  res.redirect(`/portal/casos/${req.case.id}#mensajes`);
});

function handleUpload(req, res, label) {
  const back = `/portal/casos/${req.case.id}#documentos`;
  if (!sec.csrfValid(req)) {
    cases.discardFile(req);
    return res.status(403).render('error', { title: '403', code: 403 });
  }
  if (req.uploadError || !req.file) {
    res.flash(
      'error',
      `No pudimos recibir el archivo. Use PDF, imagen, Word o Excel de hasta ${cases.MAX_FILE_MB} MB.`,
      `We could not accept that file. Use a PDF, image, Word or Excel file up to ${cases.MAX_FILE_MB} MB.`
    );
    return res.redirect(back);
  }
  cases.addDocument(req.case, req.user, req.file, label);
  return null;
}

r.post('/casos/:id/documentos', ownCase, cases.receiveFile, (req, res) => {
  if (handleUpload(req, res, null) !== null) return;
  res.flash('ok', 'Documento recibido.', 'Document received.');
  res.redirect(`/portal/casos/${req.case.id}#documentos`);
});

r.post('/casos/:id/aceptar', ownCase, (req, res) => {
  const c = req.case;
  if (c.quote_amount && !c.quote_accepted_at) {
    // At the published price the client may choose to pay in US dollars.
    const p = (services.byId[c.service_id] || {}).price;
    if (p && req.body.currency === 'USD' && c.quote_currency === 'DOP' && c.quote_amount === p.dop)
      run(`UPDATE cases SET quote_amount = ?, quote_currency = 'USD' WHERE id = ?`, p.usd, c.id);
    run('UPDATE cases SET quote_accepted_at = ?, quote_accepted_ip = ?, unread_admin = unread_admin + 1 WHERE id = ?', now(), req.ip || null, c.id);
    cases.addEvent(c.id, 'accepted');
    notify(cases.adminEmail(), 'quote_accepted', { ref: c.ref, caseId: c.id });
    res.flash('ok', 'Contratación confirmada. Abajo están las instrucciones de pago.', 'Engagement confirmed. Payment instructions are below.');
  }
  res.redirect(`/portal/casos/${c.id}#honorarios`);
});

r.post('/casos/:id/pago', ownCase, cases.receiveFile, (req, res) => {
  const c = req.case;
  if (!c.quote_accepted_at || c.payment_status === 'paid') {
    cases.discardFile(req);
    return res.redirect(`/portal/casos/${c.id}`);
  }
  if (handleUpload(req, res, 'payment') !== null) return;
  run(`UPDATE cases SET payment_status = 'reported' WHERE id = ?`, c.id);
  cases.addEvent(c.id, 'payment_reported');
  notify(cases.adminEmail(), 'payment_reported', { ref: c.ref, caseId: c.id });
  res.flash('ok', 'Recibimos su comprobante. Le confirmaremos el pago en breve.', 'We received your proof of payment and will confirm it shortly.');
  res.redirect(`/portal/casos/${c.id}#honorarios`);
});

// Printable record of the engagement, once the quote has been accepted.
r.get('/casos/:id/contratacion', ownCase, (req, res) => {
  if (!req.case.quote_accepted_at) return res.redirect(`/portal/casos/${req.case.id}`);
  res.render('engagement', { title: res.locals.tr('Constancia de contratación', 'Engagement record'), c: req.case, service: services.byId[req.case.service_id], back: `/portal/casos/${req.case.id}` });
});

// ---------- electronic signature ----------
function signable(req, res, next) {
  const d = req.case.documents.find((x) => x.id === Number(req.params.docId));
  if (!d || !d.sign_requested) return res.status(404).render('error', { title: '404', code: 404 });
  req.doc = d;
  next();
}
const signView = (req, res, status, errors) =>
  res.status(status).render('portal/sign', { title: res.locals.tr('Firmar documento', 'Sign document'), c: req.case, d: req.doc, errors });

r.get('/casos/:id/firmar/:docId', ownCase, signable, (req, res) => signView(req, res, 200, []));

r.post('/casos/:id/firmar/:docId', ownCase, signable, (req, res) => {
  const d = req.doc;
  if (d.signed_at) return res.redirect(`/portal/archivos/${d.id}/constancia`);
  const name = String(req.body.name || '').trim().slice(0, 120);
  const errors = [];
  // The typed name must be the account holder's name (ignoring case, accents and extra spaces).
  const norm = (v) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  if (norm(name) !== norm(req.user.name))
    errors.push({ es: `Escriba su nombre completo tal como aparece en su cuenta: ${req.user.name}.`, en: `Type your full name exactly as it appears on your account: ${req.user.name}.` });
  if (req.body.agree !== 'on') errors.push({ es: 'Debe confirmar que leyó y acepta el documento.', en: 'You must confirm that you read and accept the document.' });
  if (errors.length) return signView(req, res, 400, errors);
  run('UPDATE documents SET signed_at = ?, signed_name = ?, signed_ip = ? WHERE id = ? AND signed_at IS NULL', now(), name, req.ip || null, d.id);
  run('UPDATE cases SET unread_admin = unread_admin + 1 WHERE id = ?', req.case.id);
  cases.addEvent(req.case.id, 'signed', { body: d.original_name });
  notify(cases.adminEmail(), 'doc_signed', { ref: req.case.ref, caseId: req.case.id });
  res.flash('ok', 'Documento firmado. Esta es su constancia.', 'Document signed. This is your record.');
  res.redirect(`/portal/archivos/${d.id}/constancia`);
});

// Signature record: the owning client or the lawyer only.
r.get('/archivos/:id/constancia', (req, res) => {
  const d = get(
    `SELECT d.*, c.user_id, c.ref, c.id AS case_id, u.name AS client_name, u.email AS client_email
       FROM documents d JOIN cases c ON c.id = d.case_id JOIN users u ON u.id = c.user_id WHERE d.id = ?`,
    Number(req.params.id)
  );
  if (!d || !d.signed_at || (req.user.role !== 'admin' && d.user_id !== req.user.id)) return res.status(404).render('error', { title: '404', code: 404 });
  const back = `${req.user.role === 'admin' ? '/admin' : '/portal'}/casos/${d.case_id}#documentos`;
  res.render('signature', { title: res.locals.tr('Constancia de firma', 'Signature record'), d, back });
});

// Document download: the owning client or the lawyer only.
r.get('/archivos/:id', (req, res) => {
  const d = get('SELECT d.*, c.user_id FROM documents d JOIN cases c ON c.id = d.case_id WHERE d.id = ?', Number(req.params.id));
  if (!d || (req.user.role !== 'admin' && d.user_id !== req.user.id)) return res.status(404).render('error', { title: '404', code: 404 });
  res.download(path.join(UPLOAD_DIR, path.basename(d.stored_name)), d.original_name);
});

// ---------- consultations ----------
r.get('/consulta', (req, res) => {
  const myCases = all('SELECT id, ref, service_id FROM cases WHERE user_id = ? ORDER BY id DESC', req.user.id);
  res.render('portal/book', { title: res.locals.tr('Agendar consulta', 'Book a consultation'), days: listSlots(), myCases, services });
});

r.post('/consulta', (req, res) => {
  const slot = String(req.body.slot || '');
  const mode = MODES[req.body.mode] ? req.body.mode : 'video';
  const topic = String(req.body.topic || '').trim().slice(0, 1000);
  const caseId = Number(req.body.case_id) || null;
  const fail = (es, en) => {
    res.flash('error', es, en);
    res.redirect('/portal/consulta');
  };

  if (topic.length < 5) return fail('Indique brevemente el tema de la consulta.', 'Briefly describe what the consultation is about.');
  if (caseId && !get('SELECT 1 AS x FROM cases WHERE id = ? AND user_id = ?', caseId, req.user.id)) return fail('Caso no válido.', 'Invalid case.');
  if (!isOpenSlot(slot)) return fail('Ese horario ya no está disponible. Elija otro.', 'That time is no longer available. Choose another.');

  try {
    run(
      'INSERT INTO consultations (user_id, case_id, starts_at, mode, topic, created_at) VALUES (?,?,?,?,?,?)',
      req.user.id,
      caseId,
      slot,
      mode,
      topic,
      now()
    );
  } catch (e) {
    // Unique index: someone took the slot between page load and submit.
    return fail('Ese horario acaba de ser reservado. Elija otro.', 'That time was just taken. Choose another.');
  }
  notify(cases.adminEmail(), 'consult_requested', { name: req.user.name, path: '/admin/consultas' });
  res.flash('ok', 'Solicitud enviada. Le confirmaremos la consulta en su portal.', 'Request sent. We will confirm the consultation in your portal.');
  res.redirect('/portal');
});

r.post('/consultas/:id/cancelar', (req, res) => {
  run(
    `UPDATE consultations SET status = 'cancelled' WHERE id = ? AND user_id = ? AND status IN ('requested','confirmed')`,
    Number(req.params.id),
    req.user.id
  );
  res.flash('ok', 'Consulta cancelada.', 'Consultation cancelled.');
  res.redirect('/portal');
});

module.exports = r;
