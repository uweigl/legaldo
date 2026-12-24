// Password recovery (public) and account settings (signed-in users).
const crypto = require('node:crypto');
const express = require('express');
const sec = require('../security');
const { get, all, run, now } = require('../db');
const { notify } = require('../notify');

const r = express.Router();
const pwRule = require('../password');
const RESET_MINUTES = 60;
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const clean = (v, max = 200) => String(v || '').trim().slice(0, max);
const shortPw = pwRule.message;

// ---------- forgot password ----------
r.get('/recuperar', (req, res) => res.render('forgot', { title: res.locals.tr('Recuperar contraseña', 'Recover password', 'Passwort wiederherstellen'), sent: false, email: clean(req.query.correo).toLowerCase() }));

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
  res.render('forgot', { title: res.locals.tr('Recuperar contraseña', 'Recover password', 'Passwort wiederherstellen'), sent: true });
});

// ---------- an account a lawyer opened (src/invites.js) ----------
// The links in emails open a page that sends itself: a mail scanner that only opens the link changes nothing.
const linkPage = (req, res, action, words) => {
  res.set('Referrer-Policy', 'no-referrer').set('Cache-Control', 'no-store');
  res.render('login-link', { title: words.title, action, token: '', noindex: true, words });
};
const oldInvite = (req, res) => {
  // The welcome email opened again by a client who is already in: straight to their Oficina Digital
  if (req.user && req.user.role === 'client') return res.redirect('/portal');
  res.flash('error', 'Ese enlace ya se usó o venció. Ingrese con un código a su correo, o pídale a Juris otro enlace.', 'That link was already used or has expired. Sign in with a code sent to your email, or ask Juris for a new link.', 'Dieser Link wurde schon verwendet oder ist abgelaufen. Melden Sie sich mit einem Code per E-Mail an, oder bitten Sie Juris um einen neuen Link.');
  res.redirect('/ingresar');
};
r.get('/bienvenida/:token', (req, res) => {
  if (!require('../invites').valid(req.params.token)) return oldInvite(req, res);
  const { tr } = res.locals;
  linkPage(req, res, '/bienvenida/' + req.params.token, { title: tr('Le damos la bienvenida', 'Welcome', 'Willkommen'), h1: tr('Abriendo su Oficina Digital…', 'Opening your Digital Office…', 'Ihr Digitales Büro wird geöffnet…'), go: tr('Entrar', 'Continue', 'Weiter') });
});
r.post('/bienvenida/:token', (req, res) => {
  const u = require('../invites').use(req.params.token);
  if (!u) return oldInvite(req, res);
  sec.destroySession(req, res);
  sec.createSession(res, u.id);
  res.redirect('/bienvenida');
});
const welcomeView = (req, res, status, errors) => res.status(status).render('welcome', { title: res.locals.tr('Le damos la bienvenida', 'Welcome', 'Willkommen'), errors });
r.get('/bienvenida', (req, res) => {
  if (!req.user) return res.redirect('/ingresar');
  if (!req.user.terms_pending) return res.redirect(req.user.role === 'admin' ? '/admin' : '/portal');
  welcomeView(req, res, 200, []);
});
r.post('/bienvenida', (req, res) => {
  if (!req.user || !req.user.terms_pending) return res.redirect('/portal');
  const password = String(req.body.password || '');
  const errors = [];
  res.locals.consentOn = req.body.consent === 'on';
  if (req.body.consent !== 'on') errors.push({ field: 'consent', es: 'Para continuar, acepte la política de privacidad y los términos.', en: 'To continue, accept the privacy policy and terms.', de: 'Um fortzufahren, nehmen Sie die Datenschutzerklärung und die Nutzungsbedingungen an.' });
  if (password && !pwRule.ok(password)) errors.push({ field: 'password', ...pwRule.message });
  if (errors.length) return welcomeView(req, res, 400, errors);
  run('UPDATE users SET terms_pending = 0' + (password ? ', password_hash = ?' : '') + ' WHERE id = ?', ...(password ? [sec.hashPassword(password), req.user.id] : [req.user.id]));
  res.flash('ok', 'Listo. Esta es su Oficina Digital.', 'All set. This is your Digital Office.', 'Fertig. Das ist Ihr Digitales Büro.');
  res.redirect('/portal');
});

// Sign in with a code: on /ingresar itself (src/routes/public.js, src/login-code.js).

// A new password ends every link and code sent before it: a change of email someone else asked for must not go through later.
const endLinks = (userId) => { for (const t of ['password_resets', 'login_codes', 'email_changes']) run(`DELETE FROM ${t} WHERE user_id = ?`, userId); };
// An account opened by a lawyer has no password until the client chooses one: they sign in with a code.
const hasPassword = (userId) => get('SELECT password_hash FROM users WHERE id = ?', userId).password_hash !== '!';

const findReset = (token) =>
  /^[a-f0-9]{64}$/.test(token) ? get('SELECT * FROM password_resets WHERE token_hash = ? AND expires_at > ?', sha256(token), now()) : null;
const resetView = (res, status, token, valid, errors) =>
  res.status(status).render('reset', { title: res.locals.tr('Nueva contraseña', 'New password', 'Neues Passwort'), token, valid, errors });

r.get('/restablecer/:token', (req, res) => {
  res.set('Referrer-Policy', 'no-referrer');
  resetView(res, 200, req.params.token, Boolean(findReset(req.params.token)), []);
});

r.post('/restablecer/:token', (req, res) => {
  const reset = findReset(req.params.token);
  if (!reset) return resetView(res, 400, req.params.token, false, []);
  const password = String(req.body.password || '');
  if (!pwRule.ok(password)) return resetView(res, 400, req.params.token, true, [{ field: 'password', ...shortPw }]);
  run('UPDATE users SET password_hash = ? WHERE id = ?', sec.hashPassword(password), reset.user_id);
  endLinks(reset.user_id);
  run('DELETE FROM sessions WHERE user_id = ?', reset.user_id); // sign out everywhere
  notify(get('SELECT email FROM users WHERE id = ?', reset.user_id).email, 'password_changed');
  res.flash('ok', 'Contraseña actualizada. Ya puede ingresar.', 'Password updated. You can sign in now.', 'Passwort aktualisiert. Sie können sich jetzt anmelden.');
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
  const keep = req.cookies.sid ? sha256(req.cookies.sid) : '';
  const n = run('DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?', req.user.id, keep).changes;
  res.flash('ok', n ? 'Listo: se cerró la sesión en los demás dispositivos. Solo este sigue abierto.' : 'No había otras sesiones abiertas. Solo este dispositivo está conectado.', n ? 'Done: all other devices were signed out. Only this one stays open.' : 'There were no other open sessions. Only this device is signed in.', n ? 'Erledigt: Alle anderen Geräte wurden abgemeldet. Nur dieses bleibt angemeldet.' : 'Es gab keine anderen offenen Sitzungen. Nur dieses Gerät ist angemeldet.');
  res.redirect('/cuenta#actividad');
});

// ---------- change the sign-in email (Mi cuenta → Cambiar mi correo) ----------
// The client gives the new address and their password; a link goes to the new address (24 hours, once). Opening it
// changes the email, and the old address gets a notice, so a change nobody asked for does not go unseen.
const EMAIL_HOURS = 24;
const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 120;
r.post('/cuenta/correo', sec.requireAuth, (req, res) => {
  if (req.user.role !== 'client') return res.redirect('/cuenta');
  if (req.body.do === 'cancelar') {
    run('DELETE FROM email_changes WHERE user_id = ?', req.user.id);
    res.flash('ok', 'Cambio cancelado. Su correo sigue siendo el mismo.', 'Change cancelled. Your email stays the same.', 'Änderung abgebrochen. Ihre E-Mail-Adresse bleibt dieselbe.');
    return res.redirect('/cuenta#correo');
  }
  const email = clean(req.body.email, 120).toLowerCase();
  const u = get('SELECT password_hash FROM users WHERE id = ?', req.user.id);
  const fail = (es, en, de, field = 'email') => accountView(req, res, 400, [{ field, es, en, de }], { new_email: clean(req.body.email, 120) });
  if (sec.rateLimited('email:' + req.user.id, 5, 60 * 60e3)) return fail('Demasiados intentos. Vuelva a intentarlo en una hora.', 'Too many tries. Try again in an hour.', 'Zu viele Versuche. Versuchen Sie es in einer Stunde erneut.');
  if (!validEmail(email)) return fail('Escriba un correo válido, por ejemplo nombre@correo.com.', 'Enter a valid email, for example name@mail.com.', 'Geben Sie eine gültige E-Mail-Adresse ein, zum Beispiel name@mail.com.');
  if (email === String(req.user.email).toLowerCase()) return fail('Ese ya es su correo.', 'That is already your email.', 'Das ist bereits Ihre E-Mail-Adresse.');
  if (!sec.verifyPassword(String(req.body.mail_password || req.body.password || ''), u.password_hash)) return fail('La contraseña no es correcta.', 'The password is not correct.', 'Das Passwort ist nicht korrekt.', 'mail_password');
  if (get('SELECT 1 FROM users WHERE email = ?', email)) return fail('Ese correo ya tiene una cuenta en Juris. Use otro o escriba a la firma.', 'That email already has a Juris account. Use another or write to the firm.', 'Diese E-Mail-Adresse hat bereits ein Juris-Konto. Verwenden Sie eine andere oder schreiben Sie der Kanzlei.');
  const token = crypto.randomBytes(32).toString('hex');
  run('DELETE FROM email_changes WHERE user_id = ? OR expires_at < ?', req.user.id, now());
  run('INSERT INTO email_changes (token_hash, user_id, new_email, expires_at) VALUES (?,?,?,?)', sha256(token), req.user.id, email, new Date(Date.now() + EMAIL_HOURS * 3600e3).toISOString());
  notify(email, 'email_change_confirm', { path: `/cuenta/correo/${token}`, lang: req.user.lang });
  res.flash('ok', `Le enviamos un enlace a ${email}. Ábralo para confirmar el cambio; hasta entonces sigue entrando con su correo de siempre.`, `We sent a link to ${email}. Open it to confirm the change; until then you keep signing in with your current email.`, `Wir haben einen Link an ${email} gesendet. Öffnen Sie ihn, um die Änderung zu bestätigen; bis dahin melden Sie sich weiter mit Ihrer bisherigen E-Mail-Adresse an.`);
  res.redirect('/cuenta#correo');
});

r.get('/cuenta/correo/:token', (req, res) => {
  const { tr } = res.locals;
  if (!/^[a-f0-9]{64}$/.test(req.params.token)) return res.status(404).render('error', { title: '404', code: 404 });
  linkPage(req, res, '/cuenta/correo/' + req.params.token, { title: tr('Cambiar mi correo', 'Change my email', 'E-Mail-Adresse ändern'), h1: tr('Confirmando su correo nuevo…', 'Confirming your new email…', 'Ihre neue E-Mail-Adresse wird bestätigt…'), go: tr('Confirmar el cambio', 'Confirm the change', 'Änderung bestätigen') });
});
r.post('/cuenta/correo/:token', (req, res) => {
  const row = get('SELECT * FROM email_changes WHERE token_hash = ? AND expires_at > ?', sha256(String(req.params.token)), now());
  const to = req.user ? '/cuenta#correo' : '/ingresar';
  if (!row) { res.flash('error', 'Este enlace ya no sirve: venció o ya se usó. Puede pedir el cambio otra vez en Mi cuenta.', 'This link no longer works: it expired or was already used. You can ask for the change again in My account.', 'Dieser Link funktioniert nicht mehr: Er ist abgelaufen oder wurde schon benutzt. Sie können die Änderung unter Mein Konto erneut anfordern.'); return res.redirect(to); }
  run('DELETE FROM email_changes WHERE token_hash = ?', row.token_hash);
  const u = get(`SELECT id, email FROM users WHERE id = ? AND closed_at IS NULL`, row.user_id);
  if (!u || get('SELECT 1 FROM users WHERE email = ? AND id <> ?', row.new_email, row.user_id)) { res.flash('error', 'No pudimos cambiar el correo: ese correo ya tiene una cuenta.', 'We could not change the email: that address already has an account.', 'Wir konnten die E-Mail-Adresse nicht ändern: Diese Adresse hat bereits ein Konto.'); return res.redirect(to); }
  run('UPDATE users SET email = ? WHERE id = ?', row.new_email, u.id);
  // A reset link or code sent to the old address must not open the account any more
  run('DELETE FROM password_resets WHERE user_id = ?', u.id);
  run('DELETE FROM login_codes WHERE user_id = ?', u.id);
  notify(u.email, 'email_changed', { lang: get('SELECT lang FROM users WHERE id = ?', u.id).lang });
  res.flash('ok', 'Listo: desde ahora entra con ' + row.new_email + '.', 'Done: from now on you sign in with ' + row.new_email + '.', 'Erledigt: Ab jetzt melden Sie sich mit ' + row.new_email + ' an.');
  res.redirect(to);
});

// "Cerrar mi cuenta" (Mi cuenta): the client asks, or takes the request back; a lawyer reviews and closes it
r.post('/cuenta/cerrar', sec.requireAuth, (req, res) => {
  const ac = require('../account-close');
  if (req.user.role !== 'client') return res.redirect('/cuenta');
  if (req.body.do === 'no') {
    ac.cancel(req.user.id);
    res.flash('ok', 'Listo, su cuenta sigue abierta.', 'Done, your account stays open.', 'Erledigt, Ihr Konto bleibt bestehen.');
  } else {
    if (req.user.close_requested_at) return res.redirect('/cuenta#cerrar');   // sent twice: one request, one notice
    ac.request(req.user.id, req.body.note);
    require('../notify').notify(require('../cases').lawyerEmail(req.user), 'account_close_request', { path: `/admin/clientes/${req.user.id}#cierre` });
    res.flash('ok', 'Recibimos su pedido. Un abogado de Juris lo revisa y le confirma por correo cuando la cuenta quede cerrada.', 'We received your request. A Juris lawyer reviews it and confirms by email when the account is closed.', 'Wir haben Ihre Anfrage erhalten. Ein Anwalt oder eine Anwältin von Juris prüft sie und bestätigt Ihnen per E-Mail, wenn das Konto geschlossen ist.');
  }
  res.redirect('/cuenta#cerrar');
});

// What only a client's account shows: an email change waiting for its link, who can open their cases, what is still open.
const clientExtras = (user) => {
  const co = require('../companies');
  return {
    pendingMail: get('SELECT new_email FROM email_changes WHERE user_id = ? AND expires_at > ?', user.id, now()) || null,
    access: require('../case-shares').givenBy(user.id), teams: co.forUser(user.id).map((c) => ({ ...c, n: co.members(c.id).filter((m) => m.accepted_at).length })),
    openCases: get(`SELECT COUNT(*) AS n FROM cases WHERE ${co.seeSql(user.id, '')} AND company_id IS NULL AND status NOT IN ('completed','closed')`).n,
    services: require('../../config/services'),
  };
};

const accountView = (req, res, status, errors, form = {}) =>
  res.status(status).render('account', { title: res.locals.tr('Mi cuenta', 'My account', 'Mein Konto'), errors, form,
    notices: { groups: require('../notice-prefs').GROUPS, settings: require('../notice-prefs').settings(req.user.notice_prefs) },
    law: req.user.role === 'admin' ? get('SELECT law_title, bar_no, law_langs, law_bio, law_email, law_phone, away_until FROM users WHERE id = ?', req.user.id) : null, maxContacts: MAX_CONTACTS, contacts: all('SELECT * FROM authorized_contacts WHERE user_id = ? ORDER BY id', req.user.id),
    hasPw: hasPassword(req.user.id), ...(req.user.role === 'client' ? clientExtras(req.user) : {}),
    logins: all('SELECT at, ip, agent FROM logins WHERE user_id = ? ORDER BY id DESC LIMIT 5', req.user.id).map((l) => ({ ...l, device: device(l.agent) })),
    sessionCount: get('SELECT COUNT(*) AS n FROM sessions WHERE user_id = ? AND expires_at > ?', req.user.id, new Date().toISOString()).n });

r.get('/cuenta', sec.requireAuth, (req, res) => accountView(req, res, 200, []));

// The page has two small forms ("section" says which one was sent); without it every field is saved, as before.
// A lawyer's card for their clients (src/lawyers.js): what each assigned client sees in the Oficina Digital.
r.post('/cuenta/ficha', sec.requireAuth, (req, res) => {
  if (req.user.role !== 'admin') return res.redirect('/cuenta');
  const L = require('../lawyers');
  const title = L.TITLES.includes(req.body.law_title) ? req.body.law_title : null;
  const langs = [].concat(req.body.law_langs || []).filter((x) => L.LANGS.includes(x)).join(',');
  const email = clean(req.body.law_email, 120), phone = clean(req.body.law_phone, 40);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return accountView(req, res, 400, [{ field: 'law_email', es: 'Revise el correo de contacto.', en: 'Check the contact email.', de: 'Prüfen Sie die Kontakt-E-Mail.' }]);
  // "Fuera de la oficina hasta": a day from today on, or nothing
  const away = /^\d{4}-\d{2}-\d{2}$/.test(String(req.body.away_until || '')) && req.body.away_until >= require('../slots').todayDR() ? req.body.away_until : null;
  run('UPDATE users SET law_title = ?, bar_no = ?, law_langs = ?, law_bio = ?, law_email = ?, law_phone = ?, away_until = ? WHERE id = ?',
    title, clean(req.body.bar_no, 60) || null, langs || null, String(req.body.law_bio || '').trim().slice(0, 700) || null, email || null, phone || null, away, req.user.id);
  res.flash('ok', 'Ficha guardada. Sus clientes la ven en su Oficina Digital.', 'Card saved. Your clients see it in their Digital Office.', 'Profil gespeichert. Ihre Mandanten sehen es in ihrem Digitalen Büro.');
  res.redirect('/cuenta#ficha');
});

r.post('/cuenta', sec.requireAuth, (req, res) => {
  const section = ['datos', 'prefs'].includes(req.body.section) ? req.body.section : 'all';
  if (section !== 'prefs') {
    const name = clean(req.body.name, 120), phone = clean(req.body.phone, 40), country = require('../countries').valueOf(clean(req.body.country, 80)).slice(0, 80);
    if (name.length < 3) return accountView(req, res, 400, [{ field: 'name', es: 'Escriba su nombre completo (al menos 3 letras).', en: 'Enter your full name (at least 3 letters).', de: 'Geben Sie Ihren vollständigen Namen ein (mindestens 3 Buchstaben).' }], { name, phone, country });
    run('UPDATE users SET name = ?, phone = ?, country = ? WHERE id = ?', name, phone, country, req.user.id);
  }
  if (section !== 'datos') {
    const lang = require('../i18n').isLive(req.body.lang) ? req.body.lang : 'es';
    const personal = require('../personal');
    const profile = personal.PROFILES[req.body.profile] ? req.body.profile : null;
    const currency = ['dop', 'usd'].includes(req.body.currency) ? req.body.currency : null;
    const contact = ['whatsapp', 'email', 'portal'].includes(req.body.contact_pref) ? req.body.contact_pref : null;
    if (req.user.role === 'admin') run('UPDATE users SET lang = ? WHERE id = ?', lang, req.user.id);
    else {
      run('UPDATE users SET lang = ?, profile = ?, currency = ?, contact_pref = ? WHERE id = ?', lang, profile, currency, contact, req.user.id);
      if (profile) res.cookie('perfil', profile, sec.cookieOpts({ maxAge: 365 * 864e5 })); else res.clearCookie('perfil', sec.cookieOpts());
    }
    res.cookie('lang', lang, sec.cookieOpts({ maxAge: 365 * 864e5 }));
  }
  if (section === 'prefs') res.flash('ok', 'Preferencias guardadas.', 'Preferences saved.', 'Einstellungen gespeichert.');
  else res.flash('ok', 'Datos actualizados.', 'Details updated.', 'Daten aktualisiert.');
  res.redirect(section === 'prefs' ? '/cuenta#preferencias' : '/cuenta');
});

// When the client's own passport and cédula expire (src/id-expiry.js), optional.
r.post('/cuenta/vencimientos', sec.requireAuth, (req, res) => {
  const { bad, dates } = require('../id-expiry').save(req.user.id, req.body, req.user);
  if (bad.length) return accountView(req, res, 400, bad.map((k) => ({ field: k + '_expires', ...{
    passport: { es: 'Revise la fecha de su pasaporte: ese día no existe.', en: 'Check your passport date: that day does not exist.', de: 'Prüfen Sie das Datum Ihres Reisepasses: Diesen Tag gibt es nicht.' },
    cedula: { es: 'Revise la fecha de su cédula: ese día no existe.', en: 'Check your ID card date: that day does not exist.', de: 'Prüfen Sie das Datum Ihres Personalausweises: Diesen Tag gibt es nicht.' } }[k] })));
  // Say only what will happen: no reminder is promised for a day gone by, or with the reminders turned off
  const ahead = dates.filter((d) => d >= require('../slots').todayDR()), rem = require('../notice-prefs').settings(req.user.notice_prefs).reminders;
  if (!dates.length) res.flash('ok', 'Guardado. No tiene fechas anotadas.', 'Saved. You have no dates noted.', 'Gespeichert. Sie haben keine Daten eingetragen.');
  else if (!ahead.length) res.flash('ok', 'Guardado. Esa fecha ya pasó: cuando renueve el documento, anote la nueva.', 'Saved. That date has passed: once you renew the document, note the new one.', 'Gespeichert. Dieses Datum liegt in der Vergangenheit: Tragen Sie nach der Verlängerung das neue ein.');
  else if (!rem.email && !rem.push) res.flash('ok', 'Guardado. Tiene apagados los recordatorios: para que le avisemos, enciéndalos en Avisos.', 'Saved. Your reminders are off: to hear from us, turn them on under Notices.', 'Gespeichert. Ihre Erinnerungen sind ausgeschaltet: Schalten Sie sie unter Benachrichtigungen ein, damit wir Sie erinnern.');
  else res.flash('ok', 'Guardado. Le avisaremos antes de que venza.', 'Saved. We will remind you before it expires.', 'Gespeichert. Wir erinnern Sie vor dem Ablauf.');
  res.redirect('/cuenta#vencimientos');
});

// Which optional notices the client wants, by email and on the installed app (src/notice-prefs.js).
r.post('/cuenta/avisos', sec.requireAuth, (req, res) => {
  run('UPDATE users SET notice_prefs = ? WHERE id = ?', require('../notice-prefs').fromForm(req.body), req.user.id);
  res.flash('ok', 'Listo: le avisaremos como eligió.', 'Done: we will notify you the way you chose.', 'Erledigt: Wir benachrichtigen Sie so, wie Sie es gewählt haben.');
  res.redirect('/cuenta#avisos');
});

r.post('/cuenta/clave', sec.requireAuth, (req, res) => {
  const u = get('SELECT password_hash FROM users WHERE id = ?', req.user.id);
  const next = String(req.body.password || '');
  if (sec.rateLimited('pw:' + req.user.id, 8, 15 * 60e3) || !sec.verifyPassword(String(req.body.current || ''), u.password_hash))
    return accountView(req, res, 400, [{ field: 'current', es: 'La contraseña actual no es correcta. No se cambió nada.', en: 'The current password is not correct. Nothing was changed.', de: 'Das aktuelle Passwort ist nicht richtig. Es wurde nichts geändert.' }]);
  if (!pwRule.ok(next)) return accountView(req, res, 400, [{ field: 'password', ...shortPw }]);
  run('UPDATE users SET password_hash = ? WHERE id = ?', sec.hashPassword(next), req.user.id);
  endLinks(req.user.id);
  // Sign out every other device, keep this one.
  run('DELETE FROM sessions WHERE user_id = ?', req.user.id);
  sec.createSession(res, req.user.id);
  notify(req.user.email, 'password_changed');
  res.flash('ok', 'Contraseña cambiada. Se cerró la sesión en sus otros dispositivos.', 'Password changed. Your other devices were signed out.', 'Passwort geändert. Ihre anderen Geräte wurden abgemeldet.');
  res.redirect('/cuenta#clave');
});

// People the client allows the firm to talk to about their matters.
const MAX_CONTACTS = 5;
r.post('/cuenta/contactos', sec.requireAuth, (req, res) => {
  // "contact_name" is the field on the page; "name" is still accepted.
  const name = clean(req.body.contact_name || req.body.name, 120), relation = clean(req.body.relation, 80), contact = clean(req.body.contact, 120);
  const errors = [];
  if (get('SELECT COUNT(*) AS n FROM authorized_contacts WHERE user_id = ?', req.user.id).n >= MAX_CONTACTS) errors.push({ es: `Puede autorizar hasta ${MAX_CONTACTS} personas. Retire una para agregar otra.`, en: `You can authorize up to ${MAX_CONTACTS} people. Remove one to add another.`, de: `Sie können bis zu ${MAX_CONTACTS} Personen bevollmächtigen. Entfernen Sie eine, um eine weitere hinzuzufügen.` });
  else {
    if (name.length < 3) errors.push({ field: 'contact_name', es: 'Escriba el nombre completo de la persona.', en: 'Enter the person’s full name.', de: 'Geben Sie den vollständigen Namen der Person ein.' });
    if (!relation) errors.push({ field: 'relation', es: 'Indique qué relación tiene con usted (por ejemplo: esposa, socio).', en: 'Say how they are related to you (for example: spouse, business partner).', de: 'Geben Sie an, in welcher Beziehung die Person zu Ihnen steht (zum Beispiel: Ehepartner, Geschäftspartner).' });
    if (contact.length < 5) errors.push({ field: 'contact', es: 'Escriba un teléfono o un correo de la persona.', en: 'Enter a phone number or an email for the person.', de: 'Geben Sie eine Telefonnummer oder eine E-Mail-Adresse der Person ein.' });
  }
  if (errors.length) return accountView(req, res, 400, errors, { contact_name: name, relation, contact });
  run('INSERT INTO authorized_contacts (user_id, name, relation, contact, created_at) VALUES (?,?,?,?,?)', req.user.id, name, relation, contact, now());
  res.flash('ok', `Listo: la firma ya puede informar a ${name} sobre sus asuntos.`, `Done: the firm may now inform ${name} about your matters.`, `Erledigt: Die Kanzlei darf ${name} jetzt über Ihre Angelegenheiten informieren.`);
  res.redirect('/cuenta#contactos');
});
r.post('/cuenta/contactos/:id/eliminar', sec.requireAuth, (req, res) => {
  run('DELETE FROM authorized_contacts WHERE id = ? AND user_id = ?', Number(req.params.id), req.user.id);
  res.flash('ok', 'Autorización retirada. La firma ya no informará a esa persona.', 'Authorization removed. The firm will no longer inform that person.', 'Vollmacht entfernt. Die Kanzlei informiert diese Person nicht mehr.');
  res.redirect('/cuenta#contactos');
});

// ---------- a copy of the client's own data ----------
// Everything the client gave the firm or sees in the Digital Office: profile, cases with the conversation,
// Leo's notes, the list of documents (names and dates, not the files), payments, consultations and
// authorized people. The firm's internal notes about the client or a case are not part of it.
function myData(user) {
  const services = require('../../config/services');
  const pay = require('../pay');
  const label = require('../format').helpers(user.lang === 'en' || user.lang === 'de' ? user.lang : 'es').eventLabel;
  const u = get('SELECT name, email, phone, country, lang, billing_name, billing_id, created_at FROM users WHERE id = ?', user.id);
  // The cases this person can open now: their own and their company teams' (src/companies.js)
  const cases = all(`SELECT * FROM cases WHERE ${require('../companies').seeSql(user.id, '')} ORDER BY id`).map((c) => {
    const s = services.allById[c.service_id];
    const p = c.quote_amount != null ? pay.plan(c) : null;
    return {
      ref: c.ref, service: s ? s.name.es : c.service_id, status: c.status, created_at: c.created_at,
      description: c.description,
      fee: p ? { amount: c.quote_amount, currency: c.quote_currency, accepted_at: c.quote_accepted_at, first_payment: c.payment_status, balance: c.balance_status } : null,
      answers: all('SELECT key, value, created_at FROM case_facts WHERE case_id = ? ORDER BY created_at', c.id),
      messages: all(`SELECT m.created_at, CASE WHEN u.role = 'admin' THEN 'Juris' ELSE u.name END AS author, m.body, m.leo_reply
                       FROM messages m JOIN users u ON u.id = m.author_id WHERE m.case_id = ? ORDER BY m.id`, c.id)
        .map((m) => ({ created_at: m.created_at, author: m.author, body: m.body, leo: (() => { try { const r = JSON.parse(m.leo_reply || 'null'); return r ? r.es : undefined; } catch (e) { return undefined; } })() })),
      documents: all(`SELECT d.original_name AS name, d.created_at, CASE WHEN u.role = 'admin' THEN 'Juris' ELSE 'cliente' END AS from_who,
                             d.signed_at, d.signed_name, d.removed_at FROM documents d JOIN users u ON u.id = d.uploader_id WHERE d.case_id = ? ORDER BY d.id`, c.id),
      trusted_people: all('SELECT name, email, relation, can_upload, created_at, accepted_at FROM case_shares WHERE case_id = ? AND revoked_at IS NULL', c.id),
      renewals: all('SELECT due_on, service_id, note, created_at, started_case_id FROM case_renewals WHERE case_id = ? AND cancelled_at IS NULL ORDER BY due_on', c.id),
      // The case history exactly as the client sees it on the case page.
      history: all(`SELECT kind, status, body, created_at FROM case_events WHERE case_id = ? ORDER BY id`, c.id)
        .map((e) => ({ created_at: e.created_at, what: label(e), note: e.body || undefined })),
    };
  });
  const consultations = all('SELECT starts_at, mode, topic, status, pay_status, lang, created_at FROM consultations WHERE user_id = ? ORDER BY starts_at', user.id);
  const contacts = all('SELECT name, relation, contact, created_at FROM authorized_contacts WHERE user_id = ? ORDER BY id', user.id);
  const logins = all('SELECT * FROM logins WHERE user_id = ? ORDER BY id DESC LIMIT 20', user.id);
  const invoices = all(`SELECT r.billing_name, r.billing_id, r.created_at AS requested_at, r.done_at AS sent_at, c.ref AS case_ref, r.part, r.consultation_id
                           FROM invoice_requests r LEFT JOIN cases c ON c.id = r.case_id WHERE r.user_id = ? ORDER BY r.id`, user.id);
  return { exported_at: now(), firm: 'Juris', account: u, cases, consultations, invoice_requests: invoices, authorized_people: contacts, recent_sign_ins: logins.map(({ user_id, id, ...x }) => x) };
}

r.get('/cuenta/mis-datos.json', sec.requireAuth, (req, res) => {
  if (req.user.role === 'admin') return res.status(404).render('error', { title: '404', code: 404 });
  res.set('Cache-Control', 'no-store');
  res.attachment(`juris-mis-datos-${new Date().toISOString().slice(0, 10)}.json`);
  res.type('application/json').send(JSON.stringify(myData(req.user), null, 2));
});

module.exports = r;
