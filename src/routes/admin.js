const express = require('express');
const services = require('../../config/services');
const sec = require('../security');
const { get, all, run, now } = require('../db');
const cases = require('../cases');
const { STATUSES, parseAmount } = require('../format');
const { notify } = require('../notify');
const { todayDR, dayStartUtc } = require('../slots');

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
      WHERE c.unread_admin > 0 OR c.status = 'received' OR c.payment_status = 'reported'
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
  res.render('admin/dashboard', { today, title: res.locals.tr('Oficina Digital', 'Digital Office'), counts, attention, consultations, clients, services,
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
  const b = (es, en) => ({ es, en });
  const act = (icon, title, text, href, cta) => ({ icon, title, text, href, cta, wait: false });
  const wait = (icon, title, text) => ({ icon, title, text, wait: true });
  if (c.status === 'closed' || c.status === 'completed') return null;
  if (c.payment_status === 'reported') return act('💳', b('Verifique el pago', 'Verify the payment'), b('El cliente subió su comprobante. Revíselo en su banco y confirme.', 'The client uploaded a receipt. Check it with your bank and confirm.'), '#honorarios', b('Ir a confirmar', 'Go to confirm'));
  if (c.unread_admin && c.messages.length && c.messages[c.messages.length - 1].author_role !== 'admin') return act('💬', b('Responda al cliente', 'Reply to the client'), b('Hay un mensaje nuevo esperando su respuesta.', 'A new message is waiting for your reply.'), '#mensajes', b('Leer y responder', 'Read and reply'));
  if (!c.quote_amount) return act('🧮', b('Envíe los honorarios', 'Send the fee'), b('Este servicio se cotiza a la medida. El cliente espera su precio.', 'This service is priced case by case. The client is waiting for your price.'), '#honorarios', b('Poner precio', 'Set the price'));
  if (!c.quote_accepted_at) return wait('⏳', b('Esperando que el cliente contrate', 'Waiting for the client to hire'), b('Ya ve el precio en su portal. Puede escribirle si tarda.', 'They can see the price in their portal. You can message them if it takes long.'));
  if (c.payment_status === 'none') return wait('⏳', b('Esperando el pago', 'Waiting for payment'), b('El cliente contrató y tiene las instrucciones de pago.', 'The client hired and has the payment instructions.'));
  const unsigned = c.documents.filter((d) => d.sign_requested && !d.signed_at).length;
  if (unsigned) return wait('✍️', b('Esperando la firma del cliente', 'Waiting for the client’s signature'), b(`${unsigned} documento(s) pendiente(s) de firma.`, `${unsigned} document(s) awaiting signature.`));
  const missing = checklist.filter((x) => !x.files.length).length;
  if (missing) return wait('📤', b(`Faltan ${missing} documento(s) del cliente`, `${missing} client document(s) missing`), b('Puede empezar con lo recibido o recordárselo por mensaje.', 'You can start with what you have or remind them by message.'));
  return act('⚖️', b('Trabaje el caso', 'Work the case'), b('Tiene pago y documentos. Cuando avance, actualice el estado para que el cliente lo vea.', 'Payment and documents are in. As you progress, update the status so the client sees it.'), '#estado', b('Actualizar estado', 'Update status'));
}

r.get('/casos/:id', anyCase, (req, res) => {
  cases.markRead(req.case, req.user);
  const c = req.case;
  const service = services.byId[c.service_id];
  const mine = c.documents.filter((d) => d.uploader_role !== 'admin');
  const checklist = (service ? service.docs : []).map((label, i) => ({ i, label, files: mine.filter((d) => d.label === `req:${i}`) }));
  const authorized = all('SELECT * FROM authorized_contacts WHERE user_id = ? ORDER BY id', c.user_id);
  res.render('admin/case', { title: c.ref, c, service, checklist, authorized, next: nextAction(c, checklist) });
});

r.get('/casos/:id/contratacion', anyCase, (req, res) => {
  if (!req.case.quote_accepted_at) return res.redirect(back(req));
  res.render('engagement', { title: res.locals.tr('Constancia de contratación', 'Engagement record'), c: req.case, service: services.byId[req.case.service_id], back: back(req) });
});

r.post('/casos/:id/estado', anyCase, (req, res) => {
  const c = req.case;
  const status = STATUSES[req.body.status] ? req.body.status : c.status;
  const note = String(req.body.note || '').trim().slice(0, 2000);
  if (status !== c.status) {
    run('UPDATE cases SET status = ?, unread_client = unread_client + 1 WHERE id = ?', status, c.id);
    cases.addEvent(c.id, 'status', { status, body: note || null });
    notify(c.client_email, 'case_status', { ref: c.ref, caseId: c.id });
  } else if (note) {
    run('UPDATE cases SET unread_client = unread_client + 1 WHERE id = ?', c.id);
    cases.addEvent(c.id, 'note', { body: note });
    notify(c.client_email, 'case_update', { ref: c.ref, caseId: c.id });
  }
  res.flash('ok', 'Caso actualizado.', 'Case updated.');
  res.redirect(back(req));
});

r.post('/casos/:id/cotizacion', anyCase, (req, res) => {
  const c = req.case;
  // Accept what people actually type: "50,000", "50.000", "RD$ 50 000", "1,250.50".
  const amount = Math.round(parseAmount(req.body.amount));
  const currency = req.body.currency === 'USD' ? 'USD' : 'DOP';
  const note = String(req.body.note || '').trim().slice(0, 2000);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1e9) {
    res.flash('error', 'No entendimos el monto. Escríbalo solo con números, por ejemplo 50000. No se envió nada al cliente.', 'We could not read the amount. Type digits only, for example 50000. Nothing was sent to the client.');
    return res.redirect(back(req, '#honorarios'));
  }
  if (c.payment_status === 'paid') {
    res.flash('error', 'Este caso ya fue pagado; los honorarios no se pueden cambiar.', 'This case is already paid; the fee cannot be changed.');
    return res.redirect(back(req, '#honorarios'));
  }
  // A new quote always needs fresh acceptance from the client.
  run(
    `UPDATE cases SET quote_amount = ?, quote_currency = ?, quote_note = ?, quote_accepted_at = NULL, quote_accepted_ip = NULL, payment_status = 'none',
            status = CASE WHEN status IN ('received','reviewing') THEN 'quoted' ELSE status END,
            unread_client = unread_client + 1 WHERE id = ?`,
    amount,
    currency,
    note,
    c.id
  );
  cases.addEvent(c.id, 'quote');
  notify(c.client_email, 'quote_ready', { ref: c.ref, caseId: c.id });
  res.flash('ok', 'Honorarios enviados al cliente.', 'Fee sent to the client.');
  res.redirect(back(req, '#honorarios'));
});

r.post('/casos/:id/pago', anyCase, (req, res) => {
  const c = req.case;
  if (!c.quote_accepted_at) {
    res.flash('error', 'El cliente aún no ha contratado; no hay pago que confirmar.', 'The client has not hired yet; there is no payment to confirm.');
    return res.redirect(back(req, '#honorarios'));
  }
  if (c.quote_amount && c.payment_status !== 'paid') {
    run(
      `UPDATE cases SET payment_status = 'paid', status = CASE WHEN status = 'quoted' THEN 'in_progress' ELSE status END,
              unread_client = unread_client + 1 WHERE id = ?`,
      c.id
    );
    cases.addEvent(c.id, 'paid');
    if (c.status === 'quoted') cases.addEvent(c.id, 'status', { status: 'in_progress' });
    notify(c.client_email, 'payment_confirmed', { ref: c.ref, caseId: c.id });
    res.flash('ok', 'Pago confirmado.', 'Payment confirmed.');
  }
  res.redirect(back(req, '#honorarios'));
});

// Undo a payment confirmed by mistake. The case status is left as it is; the lawyer can change it if needed.
r.post('/casos/:id/pago/deshacer', anyCase, (req, res) => {
  const c = req.case;
  if (c.payment_status === 'paid') {
    const proof = c.documents.some((d) => d.label === 'payment');
    run('UPDATE cases SET payment_status = ?, unread_client = unread_client + 1 WHERE id = ?', proof ? 'reported' : 'none', c.id);
    cases.addEvent(c.id, 'unpaid');
    res.flash('ok', 'Confirmación de pago retirada. El cliente lo verá en su historial.', 'Payment confirmation withdrawn. The client will see it in their history.');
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

r.post('/casos/:id/notas', anyCase, (req, res) => {
  run('UPDATE cases SET internal_notes = ? WHERE id = ?', String(req.body.notes || '').slice(0, 20000), req.case.id);
  res.flash('ok', 'Notas guardadas.', 'Notes saved.');
  res.redirect(back(req, '#notas'));
});

r.get('/casos/:id/mensajes.json', anyCase, cases.threadJson);

r.post('/casos/:id/mensajes', anyCase, (req, res) => {
  if (!cases.addMessage(req.case, req.user, req.body.body)) res.flash('error', 'Escriba un mensaje.', 'Write a message.');
  res.redirect(back(req, '#mensajes'));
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
  res.redirect(back(req, '#documentos'));
});

r.get('/consultas', (req, res) => {
  const rows = all(
    `SELECT k.*, u.name AS client_name, u.email AS client_email, u.phone AS client_phone, c.ref AS case_ref
       FROM consultations k JOIN users u ON u.id = k.user_id LEFT JOIN cases c ON c.id = k.case_id
      ORDER BY (k.status IN ('requested','confirmed')) DESC, k.starts_at DESC LIMIT 200`
  );
  const blocked = all('SELECT * FROM blocked_days WHERE date >= ? ORDER BY date', todayDR());
  res.render('admin/consultations', { title: res.locals.tr('Consultas', 'Consultations'), rows, blocked, today: todayDR() });
});

// Days off: no consultation slots are offered on blocked dates.
r.post('/consultas/bloqueos', (req, res) => {
  const date = String(req.body.date || '');
  if (req.body.action === 'remove') run('DELETE FROM blocked_days WHERE date = ?', date);
  else if (/^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date)) && date >= todayDR()) {
    run('INSERT OR REPLACE INTO blocked_days (date, note) VALUES (?,?)', date, String(req.body.note || '').trim().slice(0, 120));
    const n = get(`SELECT COUNT(*) AS n FROM consultations WHERE status IN ('requested','confirmed') AND starts_at >= ? AND starts_at < ?`, dayStartUtc(date, 0), dayStartUtc(date, 1)).n;
    if (n) {
      res.flash('error', `Día bloqueado, pero ya hay ${n} consulta(s) ese día. Cancélelas o atiéndalas.`, `Day blocked, but ${n} consultation(s) are already booked that day. Cancel or keep them.`);
      return res.redirect('/admin/consultas#disponibilidad');
    }
  } else {
    res.flash('error', 'Fecha no válida.', 'Invalid date.');
    return res.redirect('/admin/consultas#disponibilidad');
  }
  res.flash('ok', 'Disponibilidad actualizada.', 'Availability updated.');
  res.redirect('/admin/consultas#disponibilidad');
});

r.post('/consultas/:id', (req, res) => {
  const k = get('SELECT k.*, u.email AS client_email FROM consultations k JOIN users u ON u.id = k.user_id WHERE k.id = ?', Number(req.params.id));
  if (!k) return res.status(404).render('error', { title: '404', code: 404 });
  const action = req.body.action;
  if (action === 'confirm' && ['requested', 'confirmed'].includes(k.status)) {
    const link = String(req.body.meeting_link || '').trim().slice(0, 500);
    if (link && !/^https:\/\//i.test(link)) {
      res.flash('error', 'El enlace debe empezar con https://', 'The link must start with https://');
      return res.redirect('/admin/consultas');
    }
    run(`UPDATE consultations SET status = 'confirmed', meeting_link = ? WHERE id = ?`, link || null, k.id);
    notify(k.client_email, 'consult_confirmed');
  } else if (action === 'cancel' && ['requested', 'confirmed'].includes(k.status)) {
    run(`UPDATE consultations SET status = 'cancelled' WHERE id = ?`, k.id);
    notify(k.client_email, 'consult_cancelled');
  } else if (action === 'done' && k.status === 'confirmed') {
    run(`UPDATE consultations SET status = 'done' WHERE id = ?`, k.id);
  }
  res.flash('ok', 'Consulta actualizada.', 'Consultation updated.');
  res.redirect('/admin/consultas');
});

r.get('/clientes', (req, res) => {
  const rows = all(
    `SELECT u.*, (SELECT COUNT(*) FROM cases c WHERE c.user_id = u.id) AS n_cases,
            (SELECT GROUP_CONCAT(a.name || ' (' || a.relation || ', ' || a.contact || ')', '; ') FROM authorized_contacts a WHERE a.user_id = u.id) AS authorized
       FROM users u WHERE u.role = 'client' ORDER BY u.id DESC`
  );
  res.render('admin/clients', { title: res.locals.tr('Clientes', 'Clients'), rows });
});

module.exports = r;
