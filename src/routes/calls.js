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

// For the client's pages: a call the firm opened for them right now, so any page can ring (public/js/app.js).
r.get('/activa.json', (req, res) => {
  const x = req.user.role === 'client' ? calls.liveFor(req.user.id) : null;
  res.set('Cache-Control', 'no-store').json({ call: x ? { token: x.token, url: `/sala/${x.token}`, ref: x.ref || null } : null });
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
  if (!isLawyer) calls.undecline(x);
  res.set('Cache-Control', 'no-store');
  res.render('call', {
    title: res.locals.tr('Videollamada', 'Video call', 'Videoanruf'),
    x, c, k, client, lawyer, isLawyer, ended: !calls.isActive(x),
    ice: JSON.stringify(calls.iceServers(req.user)),
    back: isLawyer ? lawyerBack(x) : (c ? `/portal/casos/${c.id}` : '/portal'),
  });
});

// The browser asks for the other side's setup messages about once a second while in the room.
r.get('/:token/s', room, (req, res) => {
  calls.here(req.room, req.user);
  const after = Number(req.query.after);
  const out = calls.signalsFor(req.room, req.user, Number.isFinite(after) ? after : -1);
  const peer = calls.otherHere(req.room, req.user);
  const declined = req.user.role === 'admin' && !peer && !!calls.byToken(req.room.token).declined_at;
  res.set('Cache-Control', 'no-store').json({ ...out, peer, declined, ended: !calls.isActive(req.room) });
});

r.post('/:token/s', room, (req, res) => {
  if (!calls.isActive(req.room)) return res.status(410).json({ ok: false });
  if (require('../security').rateLimited('signal:' + req.user.id, 1500, 10 * 60e3)) return res.status(429).json({ ok: false });   // a call's setup needs a few dozen
  calls.here(req.room, req.user);
  res.json({ ok: calls.signal(req.room, req.user, String(req.body.kind || ''), req.body.body) });
});

// The client says "Ahora no" to a call: the lawyer's room shows it, and the client can still join while it is open.
r.post('/:token/rechazar', room, (req, res) => {
  if (req.user.role === 'admin') return deny(res);
  if (calls.isActive(req.room)) calls.decline(req.room);
  res.flash('ok', 'Listo. Juris ve que ahora no puede. Si cambia de idea, puede entrar mientras la invitación siga abierta.',
    'Done. Juris sees you cannot talk now. If you change your mind, you can join while the invitation is open.',
    'Erledigt. Juris sieht, dass Sie gerade nicht können. Wenn Sie es sich anders überlegen, können Sie beitreten, solange die Einladung offen ist.');
  const next = String(req.body.next || '');
  res.redirect(/^\/(portal|cuenta)(\/|$|\?)/.test(next) ? next : '/portal');
});

// A lawyer closes the room for both sides: from the room's link, or by hanging up (the browser sends how long they talked).
r.post('/:token/terminar', room, (req, res) => {
  if (req.user.role !== 'admin') return deny(res);
  const x = req.room, open = calls.isActive(x);
  if (open) {
    calls.signal(x, req.user, 'bye', JSON.stringify({ end: true }));
    calls.end(x);
    const secs = calls.talked(x, req.body.secs);
    if (x.case_id && !x.consultation_id) require('../cases').addEvent(x.case_id, 'video_call_end', { body: secs ? minutes(secs) : null });
  }
  if (req.body.ajax) return res.json({ ok: true });
  res.flash('ok', 'Videollamada terminada.', 'Video call ended.');
  res.redirect(lawyerBack(x));
});

const minutes = (secs) => (secs < 60 ? '< 1 min' : `${Math.round(secs / 60)} min`);
function lawyerBack(x) {
  if (x.case_id) return `/admin/casos/${x.case_id}`;
  return x.consultation_id ? '/admin/consultas' : `/admin/clientes/${x.client_id}`;
}

module.exports = r;
