const express = require('express');
const services = require('../../config/services');
const sec = require('../security');
const { get, all, run, now } = require('../db');
const cases = require('../cases');
const { STATUSES } = require('../format');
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
  res.render('admin/dashboard', { title: res.locals.tr('Oficina Digital', 'Digital Office'), counts, attention, consultations, clients, services });
});

r.get('/casos', (req, res) => {
  const status = STATUSES[req.query.estado] ? req.query.estado : '';
  const rows = all(
    `SELECT c.*, u.name AS client_name FROM cases c JOIN users u ON u.id = c.user_id
      ${status ? 'WHERE c.status = ?' : ''} ORDER BY c.updated_at DESC`,
    ...(status ? [status] : [])
  );
  res.render('admin/cases', { title: res.locals.tr('Casos', 'Cases'), rows, status, services });
});

r.get('/casos/:id', anyCase, (req, res) => {
  cases.markRead(req.case, req.user);
  res.render('admin/case', { title: req.case.ref, c: req.case, service: services.byId[req.case.service_id] });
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
  const amount = Math.round(Number(String(req.body.amount || '').replace(/[,\s]/g, '')));
  const currency = req.body.currency === 'USD' ? 'USD' : 'DOP';
  const note = String(req.body.note || '').trim().slice(0, 2000);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1e9) {
    res.flash('error', 'Monto no válido.', 'Invalid amount.');
    return res.redirect(back(req, '#honorarios'));
  }
  if (c.payment_status === 'paid') {
    res.flash('error', 'Este caso ya fue pagado; la cotización no se puede cambiar.', 'This case is already paid; the quote cannot be changed.');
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
  res.flash('ok', 'Cotización enviada al cliente.', 'Quote sent to the client.');
  res.redirect(back(req, '#honorarios'));
});

r.post('/casos/:id/pago', anyCase, (req, res) => {
  const c = req.case;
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

r.post('/casos/:id/notas', anyCase, (req, res) => {
  run('UPDATE cases SET internal_notes = ? WHERE id = ?', String(req.body.notes || '').slice(0, 20000), req.case.id);
  res.flash('ok', 'Notas guardadas.', 'Notes saved.');
  res.redirect(back(req, '#notas'));
});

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
    notify(req.case.client_email, sign ? 'sign_request' : 'new_document', { ref: req.case.ref, caseId: req.case.id });
    res.flash('ok', 'Documento compartido con el cliente.', 'Document shared with the client.');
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
