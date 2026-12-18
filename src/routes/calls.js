// The video room: /sala/:token. Only the room's client and the firm's lawyers get in (src/calls.js).
const express = require('express');
const calls = require('../calls');
const { get } = require('../db');

const r = express.Router();
const deny = (res) => res.status(404).render('error', { title: '404', code: 404 });

// A consultation's room, made on first use. The client of the consultation or a lawyer.
r.get('/consulta/:id', (req, res) => {
  const k = get('SELECT * FROM consultations WHERE id = ?', Number(req.params.id));
  if (!k || !(req.user.role === 'admin' || k.user_id === req.user.id)) return deny(res);
  if (k.mode !== 'video' || !['confirmed', 'done'].includes(k.status)) return deny(res);
  res.redirect(`/sala/${calls.forConsultation(k, req.user.id).token}`);
});

function room(req, res, next) {
  const x = calls.byToken(req.params.token);
  if (!calls.canJoin(x, req.user)) return deny(res);
  req.room = x;
  next();
}

r.get('/:token', room, (req, res) => {
  const x = req.room;
  const c = x.case_id ? get('SELECT id, ref, service_id FROM cases WHERE id = ?', x.case_id) : null;
  const k = x.consultation_id ? get('SELECT * FROM consultations WHERE id = ?', x.consultation_id) : null;
  const client = get('SELECT id, name, lang FROM users WHERE id = ?', x.client_id);
  const lawyer = get(`SELECT u.name, u.law_title FROM users u WHERE u.id = COALESCE((SELECT lawyer_id FROM users WHERE id = ?), ?)`, x.client_id, x.created_by || 0);
  const isLawyer = req.user.role === 'admin';
  res.set('Cache-Control', 'no-store');
  res.render('call', {
    title: res.locals.tr('Videollamada', 'Video call', 'Videoanruf'),
    x, c, k, client, lawyer, isLawyer, ended: !calls.isActive(x),
    ice: JSON.stringify(calls.iceServers(req.user)),
    back: isLawyer ? (c ? `/admin/casos/${c.id}` : '/admin/consultas') : (c ? `/portal/casos/${c.id}` : '/portal'),
  });
});

// The browser asks for the other side's setup messages about once a second while in the room.
r.get('/:token/s', room, (req, res) => {
  calls.here(req.room, req.user);
  const after = Number(req.query.after);
  const out = calls.signalsFor(req.room, req.user, Number.isFinite(after) ? after : -1);
  res.set('Cache-Control', 'no-store').json({ ...out, peer: calls.otherHere(req.room, req.user), ended: !calls.isActive(req.room) });
});

r.post('/:token/s', room, (req, res) => {
  if (!calls.isActive(req.room)) return res.status(410).json({ ok: false });
  calls.here(req.room, req.user);
  res.json({ ok: calls.signal(req.room, req.user, String(req.body.kind || ''), req.body.body) });
});

// A lawyer closes a case's room for both sides.
r.post('/:token/terminar', room, (req, res) => {
  if (req.user.role !== 'admin') return deny(res);
  calls.signal(req.room, req.user, 'bye', JSON.stringify({ end: true }));
  calls.end(req.room);
  res.flash('ok', 'Videollamada terminada.', 'Video call ended.');
  res.redirect(req.room.case_id ? `/admin/casos/${req.room.case_id}` : '/admin/consultas');
});

module.exports = r;
