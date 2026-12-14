// Password recovery (public) and account settings (signed-in users).
const crypto = require('node:crypto');
const express = require('express');
const sec = require('../security');
const { get, all, run, now } = require('../db');
const { notify } = require('../notify');

const r = express.Router();
const MIN_PASSWORD = 10;
const RESET_MINUTES = 60;
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const clean = (v, max = 200) => String(v || '').trim().slice(0, max);
const shortPw = { es: `La contraseña debe tener al menos ${MIN_PASSWORD} caracteres.`, en: `The password must be at least ${MIN_PASSWORD} characters.` };

// ---------- forgot password ----------
r.get('/recuperar', (req, res) => res.render('forgot', { title: res.locals.tr('Recuperar contraseña', 'Recover password'), sent: false }));

r.post('/recuperar', (req, res) => {
  const email = clean(req.body.email).toLowerCase();
  const limited = sec.rateLimited('reset:' + (req.ip || ''), 5, 60 * 60e3) || sec.rateLimited('reset:' + email, 3, 60 * 60e3);
  const u = limited ? null : get('SELECT id, email FROM users WHERE email = ?', email);
  if (u) {
    const token = crypto.randomBytes(32).toString('hex');
    run('DELETE FROM password_resets WHERE user_id = ? OR expires_at < ?', u.id, now());
    run('INSERT INTO password_resets (token_hash, user_id, expires_at) VALUES (?,?,?)', sha256(token), u.id, new Date(Date.now() + RESET_MINUTES * 60e3).toISOString());
    notify(u.email, 'password_reset', { path: `/restablecer/${token}` });
  }
  // Same answer whether or not the account exists.
  res.render('forgot', { title: res.locals.tr('Recuperar contraseña', 'Recover password'), sent: true });
});

const findReset = (token) =>
  /^[a-f0-9]{64}$/.test(token) ? get('SELECT * FROM password_resets WHERE token_hash = ? AND expires_at > ?', sha256(token), now()) : null;
const resetView = (res, status, token, valid, errors) =>
  res.status(status).render('reset', { title: res.locals.tr('Nueva contraseña', 'New password'), token, valid, errors });

r.get('/restablecer/:token', (req, res) => {
  res.set('Referrer-Policy', 'no-referrer');
  resetView(res, 200, req.params.token, Boolean(findReset(req.params.token)), []);
});

r.post('/restablecer/:token', (req, res) => {
  const reset = findReset(req.params.token);
  if (!reset) return resetView(res, 400, req.params.token, false, []);
  const password = String(req.body.password || '');
  if (password.length < MIN_PASSWORD) return resetView(res, 400, req.params.token, true, [shortPw]);
  run('UPDATE users SET password_hash = ? WHERE id = ?', sec.hashPassword(password), reset.user_id);
  run('DELETE FROM password_resets WHERE user_id = ?', reset.user_id);
  run('DELETE FROM sessions WHERE user_id = ?', reset.user_id); // sign out everywhere
  res.flash('ok', 'Contraseña actualizada. Ya puede ingresar.', 'Password updated. You can sign in now.');
  res.redirect('/ingresar');
});

// ---------- account settings ----------
// "iPhone · Safari" from a user-agent string; null when it says nothing useful.
function device(ua) {
  ua = String(ua || '');
  const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS X|Macintosh/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : null;
  const br = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : null;
  return [os, br].filter(Boolean).join(' · ') || null;
}

r.post('/cuenta/sesiones', sec.requireAuth, (req, res) => {
  const keep = req.cookies.sid ? require('crypto').createHash('sha256').update(req.cookies.sid).digest('hex') : '';
  const n = run('DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?', req.user.id, keep).changes;
  res.flash('ok', n ? 'Listo: se cerró la sesión en los demás dispositivos. Solo este sigue abierto.' : 'No había otras sesiones abiertas. Solo este dispositivo está conectado.', n ? 'Done: all other devices were signed out. Only this one stays open.' : 'There were no other open sessions. Only this device is signed in.');
  res.redirect('/cuenta#actividad');
});

const accountView = (req, res, status, errors) =>
  res.status(status).render('account', { title: res.locals.tr('Mi cuenta', 'My account'), errors, contacts: all('SELECT * FROM authorized_contacts WHERE user_id = ? ORDER BY id', req.user.id),
    logins: all('SELECT at, ip, agent FROM logins WHERE user_id = ? ORDER BY id DESC LIMIT 5', req.user.id).map((l) => ({ ...l, device: device(l.agent) })),
    sessionCount: get('SELECT COUNT(*) AS n FROM sessions WHERE user_id = ? AND expires_at > ?', req.user.id, new Date().toISOString()).n });

r.get('/cuenta', sec.requireAuth, (req, res) => accountView(req, res, 200, []));

r.post('/cuenta', sec.requireAuth, (req, res) => {
  const name = clean(req.body.name, 120);
  if (name.length < 3) return accountView(req, res, 400, [{ es: 'Escriba su nombre completo.', en: 'Enter your full name.' }]);
  const lang = req.body.lang === 'en' ? 'en' : 'es';
  const personal = require('../personal');
  const profile = personal.PROFILES[req.body.profile] ? req.body.profile : null;
  const currency = ['dop', 'usd'].includes(req.body.currency) ? req.body.currency : null;
  const contact = ['whatsapp', 'email', 'portal'].includes(req.body.contact_pref) ? req.body.contact_pref : null;
  run('UPDATE users SET name = ?, phone = ?, country = ?, lang = ?, profile = ?, currency = ?, contact_pref = ? WHERE id = ?', name, clean(req.body.phone, 40), clean(req.body.country, 80), lang, profile, currency, contact, req.user.id);
  if (profile) res.cookie('perfil', profile, sec.cookieOpts({ maxAge: 365 * 864e5 })); else res.clearCookie('perfil', sec.cookieOpts());
  res.cookie('lang', lang, sec.cookieOpts({ maxAge: 365 * 864e5 }));
  res.flash('ok', 'Datos actualizados.', 'Details updated.');
  res.redirect('/cuenta');
});

r.post('/cuenta/clave', sec.requireAuth, (req, res) => {
  const u = get('SELECT password_hash FROM users WHERE id = ?', req.user.id);
  const next = String(req.body.password || '');
  if (sec.rateLimited('pw:' + req.user.id, 8, 15 * 60e3) || !sec.verifyPassword(String(req.body.current || ''), u.password_hash))
    return accountView(req, res, 400, [{ es: 'La contraseña actual no es correcta.', en: 'The current password is not correct.' }]);
  if (next.length < MIN_PASSWORD) return accountView(req, res, 400, [shortPw]);
  run('UPDATE users SET password_hash = ? WHERE id = ?', sec.hashPassword(next), req.user.id);
  // Sign out every other device, keep this one.
  run('DELETE FROM sessions WHERE user_id = ?', req.user.id);
  sec.createSession(res, req.user.id);
  res.flash('ok', 'Contraseña cambiada.', 'Password changed.');
  res.redirect('/cuenta');
});

// People the client allows the firm to talk to about their matters.
const MAX_CONTACTS = 5;
r.post('/cuenta/contactos', sec.requireAuth, (req, res) => {
  const name = clean(req.body.name, 120), relation = clean(req.body.relation, 80), contact = clean(req.body.contact, 120);
  const errors = [];
  if (name.length < 3 || !relation || contact.length < 5) errors.push({ es: 'Indique nombre, relación y un teléfono o correo de la persona.', en: 'Enter the person’s name, relationship and a phone or email.' });
  if (get('SELECT COUNT(*) AS n FROM authorized_contacts WHERE user_id = ?', req.user.id).n >= MAX_CONTACTS) errors.push({ es: `Puede autorizar hasta ${MAX_CONTACTS} personas.`, en: `You can authorize up to ${MAX_CONTACTS} people.` });
  if (errors.length) return accountView(req, res, 400, errors);
  run('INSERT INTO authorized_contacts (user_id, name, relation, contact, created_at) VALUES (?,?,?,?,?)', req.user.id, name, relation, contact, now());
  res.flash('ok', 'Persona autorizada agregada.', 'Authorized person added.');
  res.redirect('/cuenta#contactos');
});
r.post('/cuenta/contactos/:id/eliminar', sec.requireAuth, (req, res) => {
  run('DELETE FROM authorized_contacts WHERE id = ? AND user_id = ?', Number(req.params.id), req.user.id);
  res.flash('ok', 'Autorización retirada.', 'Authorization removed.');
  res.redirect('/cuenta#contactos');
});

module.exports = r;
