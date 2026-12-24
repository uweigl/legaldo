const express = require('express');
const services = require('../../config/services');
const sec = require('../security');
const { get, run, now } = require('../db');
const cases = require('../cases');
const { BASE_URL } = require('../notify');

const r = express.Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const pwRule = require('../password');

const clean = (v, max = 200) => String(v || '').trim().slice(0, max);
const ip = (req) => req.ip || 'unknown';

function readAccount(body) {
  const v = {
    name: clean(body.name, 120),
    email: clean(body.email, 200).toLowerCase(),
    phone: clean(body.phone, 40),
    country: require('../countries').valueOf(clean(body.country, 80)).slice(0, 80),
  };
  const password = String(body.password || '');
  const errors = [];
  if (v.name.length < 3) errors.push({ field: 'name', es: 'Escriba su nombre completo.', en: 'Enter your full name.', de: 'Geben Sie Ihren vollständigen Namen ein.' });
  // The email's message names the piece that is missing
  if (!EMAIL_RE.test(v.email)) errors.push({ field: 'email', ...(!v.email ? { es: 'Escriba su correo electrónico.', en: 'Enter your email address.', de: 'Geben Sie Ihre E-Mail-Adresse ein.' }
    : /\s/.test(v.email) ? { es: 'El correo no puede llevar espacios. Quítelos.', en: 'An email address cannot contain spaces. Remove them.', de: 'Eine E-Mail-Adresse darf keine Leerzeichen enthalten. Entfernen Sie sie.' }
    : !v.email.includes('@') ? { es: 'Al correo le falta la @, por ejemplo nombre@gmail.com.', en: 'The email address is missing the @, for example name@gmail.com.', de: 'In der E-Mail-Adresse fehlt das @, zum Beispiel name@gmail.com.' }
    : { es: 'El correo está incompleto. Escríbalo entero, por ejemplo nombre@gmail.com.', en: 'The email address is incomplete. Enter it in full, for example name@gmail.com.', de: 'Die E-Mail-Adresse ist unvollständig. Geben Sie sie ganz ein, zum Beispiel name@gmail.com.' }) });
  if (!pwRule.ok(password)) errors.push({ field: 'password', ...pwRule.message });
  if (!errors.length && get('SELECT 1 AS x FROM users WHERE email = ?', v.email))
    errors.push({
      field: 'email',
      exists: true,
      es: 'Ya existe una cuenta con ese correo. Ingrese a su Oficina Digital para continuar.',
      en: 'An account with that email already exists. Sign in to your Digital Office to continue.',
      de: 'Zu dieser E-Mail-Adresse gibt es bereits ein Konto. Melden Sie sich bei Ihrem Digitalen Büro an, um fortzufahren.',
    });
  return { v, password, errors };
}

// What the visitor wrote in a text box. A browser sends each line break as two characters but counts it as one, so a long
// text with many lines lost its end at the limit.
const story = (v) => clean(String(v || '').replace(/\r\n?/g, '\n'), 5000);

// The account part of /empezar and /empezar/varios. Only a complete form counts as an attempt: those are the ones that
// open an account or tell whether an email has one; correcting a typo ten times shuts nobody out.
function accountFor(req) {
  const account = readAccount(req.body);
  if (account.errors.some((e) => !e.exists) || !sec.rateLimited('register:' + ip(req), 10, 60 * 60e3)) return account;
  account.errors = [{ es: 'Demasiados intentos desde su conexión. Espere una hora y vuelva a enviar.', en: 'Too many attempts from your connection. Wait an hour and send again.', de: 'Zu viele Versuche über Ihre Verbindung. Warten Sie eine Stunde und senden Sie erneut.' }];
  account.limited = true;
  return account;
}
const NEED_CONSENT = { field: 'consent', es: 'Marque la casilla para aceptar la política de privacidad y los términos.', en: 'Tick the box to accept the privacy policy and terms.', de: 'Setzen Sie das Häkchen, um die Datenschutzerklärung und die Nutzungsbedingungen zu akzeptieren.' };

function insertUser(v, password, req, res) {
  const lang = req.lang;
  const { id } = run(
    'INSERT INTO users (email, password_hash, name, phone, country, lang, created_at) VALUES (?,?,?,?,?,?,?)',
    v.email,
    sec.hashPassword(password),
    v.name,
    v.phone,
    v.country,
    lang,
    now()
  );
  require('../came-from').note(id, req, res);   // the channel they first came from (Despacho → Embudo)
  require('../site-stats').goal(req, 'account');   // anonymous, Estadísticas → Comportamiento
  require('../referrals').note(id, req, res);   // opened a client's Recomendar link: the firm notes who recommended them
  const lawyer_id = require('../lawyers').assign(id);   // every client has their own lawyer from the start
  return { id, ...v, role: 'client', lawyer_id };
}

// ---------- public pages ----------
// The example case card: one of config/case-examples.js at random on each visit, its dates counted back from today.
const caseExamples = require('../../config/case-examples');
const dayFmt = {};
function caseExample(lang, want) {
  const x = caseExamples.find((e) => e.service === want) || caseExamples[Math.floor(Math.random() * caseExamples.length)];   // ?ejemplo=<service> to preview one
  const loc = { en: 'en-US', de: 'de-DE' }[lang] || 'es-DO';
  const f = dayFmt[loc] || (dayFmt[loc] = require('../i18n').dateFormat(loc, { day: 'numeric', month: 'short', timeZone: require('../../config/firm').timezone }));
  return { ...x, dates: x.days.map((d) => f.format(new Date(Date.now() - d * 864e5)).replace(/\.$/, '')) };
}
// The home page's library band: the law of the week and three laws most people live under (never the same one twice)
const HOME_LAWS = ['ley-85-25-alquileres', 'ley-16-92-codigo-de-trabajo', 'ley-63-17-movilidad-y-transito', 'codigo-civil'];
r.get('/', (req, res) => {
  const leyes = require('../../config/leyes'), lawWeek = require('../law-week').lawOfWeek();
  const lawPicks = HOME_LAWS.map((id) => leyes.byId[id]).filter((l) => l && (!lawWeek || l.id !== lawWeek.id)).slice(0, 3);
  res.render('home', { title: null, services, govFixed, example: caseExample(req.lang, req.query.ejemplo), lawWeek, lawPicks, lawTotal: leyes.laws.length, LV: require('../law-video'), lawVideos: require('../law-video').latest(4), videoCount: require('../law-video').published().length });
});
// What the State charges on top, per service, when it is a fixed sum (the detail and sources are on each page)
const govFees = require('../../config/gov-fees');
const govFixed = {};
for (const s of services.list) { const g = govFees.get(s.id), t = govFees.fixedTotal(g); if (t) govFixed[s.id] = t; else if (g && !g.none && t == null) govFixed[s.id] = 'var'; }
r.get('/servicios', (req, res) => res.render('services', { title: res.locals.tr('Servicios y precios', 'Services & pricing', 'Leistungen und Preise'), services, govFixed }));
r.get('/privacidad', (req, res) => res.render('legal', { title: res.locals.tr('Política de privacidad', 'Privacy policy', 'Datenschutzerklärung'), doc: 'privacy' }));
r.get('/terminos', (req, res) => res.render('legal', { title: res.locals.tr('Términos de servicio', 'Terms of service', 'Nutzungsbedingungen'), doc: 'terms' }));

// The visitor says who they are; the site then shows what fits them first. Clearing it is the same form with no value.
r.post('/perfil', (req, res) => {
  const key = require('../personal').PROFILES[req.body.perfil] ? req.body.perfil : '';
  if (key) res.cookie('perfil', key, sec.cookieOpts({ maxAge: 365 * 864e5 }));
  else res.clearCookie('perfil', sec.cookieOpts());
  if (req.user) run('UPDATE users SET profile = ? WHERE id = ?', key || null, req.user.id);
  res.redirect(key ? '/#para-usted' : '/#quien');
});

r.get('/lang/:code', (req, res) => {
  if (require('../i18n').isLive(req.params.code)) {
    res.cookie('lang', req.params.code, sec.cookieOpts({ maxAge: 365 * 864e5 }));
    // Emails follow the language the user last chose.
    if (req.user) run('UPDATE users SET lang = ? WHERE id = ?', req.params.code, req.user.id);
  }
  res.redirect(sec.safeNext(req.query.next));
});

// ---------- free tool: which company type fits ----------
function recommendEntity(q) {
  if (!q.fin) return null;
  if (q.fin === 'no') return 'asfl';
  if (q.extranjera === 'si') return 'sucursal';
  if (q.inversion === 'si') return 'sas';
  if (q.socios === 'varios') return 'srl';
  return q.responsabilidad === 'no' ? 'persona-fisica' : 'eirl';
}
r.get('/herramientas/tipo-de-empresa', (req, res) => {
  const id = recommendEntity(req.query);
  res.render('tool-entity', { title: res.locals.tr('¿Qué tipo de empresa me conviene?', 'Which company type fits me?', 'Welche Gesellschaftsform passt zu mir?'), ...require('../tools').footer('tipo-de-empresa'), q: req.query, result: id ? services.byId[id] : null });
});

// Family access (src/case-shares.js): the link in the invitation email. Signed in with the invited email, it opens
// the shared case; otherwise it explains and offers to sign in or create the account with that email.
r.get('/invitacion/:token', (req, res) => {
  const sh = require('../case-shares');
  const share = sh.byToken(req.params.token);
  if (req.user && share) {
    const out = sh.accept(share, req.user);
    if (out === 'ok') {
      if (!share.accepted_at) res.flash('ok', 'Listo: ya puede seguir este caso. Lo encuentra siempre en su Oficina Digital, en «Casos que usted sigue».', 'Done: you can now follow this case. It is always in your Digital Office, under “Cases you follow”.', 'Fertig: Sie können diesen Fall jetzt verfolgen. Sie finden ihn immer in Ihrem Digitalen Büro unter „Fälle, die Sie verfolgen“.');
      return res.redirect('/portal/compartidos/' + share.case_id);
    }
    return res.status(403).render('invite', { title: res.locals.tr('Invitación', 'Invitation', 'Einladung'), share, state: out });
  }
  res.status(share ? 200 : 404).render('invite', { title: res.locals.tr('Invitación', 'Invitation', 'Einladung'), share, state: share ? 'signin' : 'gone' });
});

// Cuentas de empresa (src/companies.js): the link in the team invitation. Signed in with the invited email, it joins.
r.get('/empresa/invitacion/:token', (req, res) => {
  const co = require('../companies');
  const m = co.byToken(req.params.token);
  const title = res.locals.tr('Invitación de empresa', 'Company invitation', 'Einladung eines Unternehmens');
  if (req.user && m) {
    const out = co.accept(m, req.user);
    if (out === 'ok') {
      res.flash('ok', 'Ya forma parte del equipo de ' + m.company_name + '. Sus casos están en su Oficina Digital.', 'You are now on the ' + m.company_name + ' team. Its cases are in your Digital Office.', 'Sie gehören jetzt zum Team von ' + m.company_name + '. Die Fälle finden Sie in Ihrem Digitalen Büro.');
      return res.redirect('/portal/empresa');
    }
    return res.status(403).render('company-invite', { title, m, state: out });
  }
  res.status(m ? 200 : 404).render('company-invite', { title, m, state: m ? 'signin' : 'gone' });
});

// ---------- sign in / register ----------
// One sign-in page for both ways in: with the password, or (password left empty) with a 6-digit code sent by
// email and typed on this same page (src/login-code.js). `correo` pre-fills the box; `codigo=1` opens the
// code box (the link in the code's email, and the old /ingresar/codigo).
const loginView = (req, res, status, { step = 'start', email = '', next = '', errors = [] } = {}) => {
  // Most of these answers come from a POST: a reload or a change of language opens this same step with a GET
  // instead of a 404 (or of another code, which would end the one just sent). app.js puts it in the address bar.
  const q = new URLSearchParams();
  if (step === 'code') q.set('codigo', '1');
  if (EMAIL_RE.test(email)) q.set('correo', email);
  if (next) q.set('next', next);
  res.locals.url = '/ingresar' + (q.size ? '?' + q : '');
  res.status(status).render('login', { title: res.locals.tr('Ingresar', 'Sign in', 'Anmelden'), step, email, next, errors });
};
// Too many codes asked for: the last one may still be good, so the box to type it stays open. The same answer
// whether or not the account exists.
const tooManyCodes = { es: 'Ya pidió varios códigos. Escriba aquí el último que le llegó, espere un rato para pedir otro, o ingrese con su contraseña.', en: 'You have asked for several codes. Type the latest one you received here, wait a while before asking for another, or sign in with your password.', de: 'Sie haben mehrere Codes angefordert. Geben Sie hier den letzten ein, den Sie erhalten haben, warten Sie eine Weile, bevor Sie einen neuen anfordern, oder melden Sie sich mit Ihrem Passwort an.' };

r.get('/ingresar', (req, res) => {
  if (req.user) return res.redirect(sec.safeNext(clean(req.query.next, 300), req.user.role === 'admin' ? '/admin' : '/portal'));
  const email = clean(req.query.correo, 200).toLowerCase();
  const ok = EMAIL_RE.test(email);
  loginView(req, res, 200, { step: ok && req.query.codigo ? 'code' : 'start', email: ok ? email : '', next: clean(req.query.next, 300) });
});

// The session, and a line in the account's sign-in history (Mi cuenta shows when and from where).
function signIn(req, res, u) {
  sec.destroySession(req, res);
  sec.createSession(res, u.id);
  run('INSERT INTO logins (user_id, at, ip, agent) VALUES (?,?,?,?)', u.id, new Date().toISOString(), ip(req) || null, String(req.get('user-agent') || '').slice(0, 300));
  run('DELETE FROM logins WHERE user_id = ? AND id NOT IN (SELECT id FROM logins WHERE user_id = ? ORDER BY id DESC LIMIT 20)', u.id, u.id);
}

// Anyone holding a signed file can check it against the fingerprint kept at signing. Nothing about the
// signer or the case is revealed: only whether that exact file was signed here, and when.
r.get('/verificar', (req, res) => {
  const raw = clean(req.query.huella, 80).toLowerCase().replace(/\s/g, '');
  let result = null, doc = null;
  if (raw) {
    if (!/^[0-9a-f]{64}$/.test(raw)) result = 'bad';
    else if (sec.rateLimited('verify:' + ip(req), 30, 60 * 60e3)) result = 'limit';
    else {
      doc = get('SELECT signed_at FROM documents WHERE sha256 = ? AND signed_at IS NOT NULL ORDER BY signed_at LIMIT 1', raw);
      result = doc ? 'ok' : 'no';
    }
  }
  res.status(result === 'limit' ? 429 : 200).render('verify', { title: res.locals.tr('Verificar un documento firmado', 'Verify a signed document', 'Ein unterschriebenes Dokument prüfen'), result, doc, huella: raw });
});

r.post('/ingresar', (req, res) => {
  const email = clean(req.body.email).toLowerCase();
  const next = clean(req.body.next, 300);
  const password = String(req.body.password || '');
  const fail = (status, es, en, de, step = 'start') => loginView(req, res, status, { step, email, next, errors: [{ es, en, de }] });

  // Only the email: send a code to type here.
  if (!password) {
    if (!EMAIL_RE.test(email)) return fail(400, 'Escriba el correo de su cuenta.', 'Enter your account email.', 'Geben Sie die E-Mail-Adresse Ihres Kontos ein.');
    if (require('../login-code').send(email, ip(req)) === 'limited')
      return loginView(req, res, 429, { step: 'code', email, next, errors: [tooManyCodes] });
    return loginView(req, res, 200, { step: 'code', email, next });
  }

  // Per connection, and per account from anywhere; past that, the code by email still opens the door to its owner.
  if (sec.rateLimited('login:' + ip(req), 10, 15 * 60e3) || sec.rateLimited('login-to:' + email, 30, 15 * 60e3))
    return fail(429, 'Demasiados intentos. Espere 15 minutos e intente de nuevo.', 'Too many attempts. Wait 15 minutes and try again.', 'Zu viele Versuche. Warten Sie 15 Minuten und versuchen Sie es noch einmal.');

  const u = get('SELECT * FROM users WHERE email = ?', email);
  if (!u || !sec.verifyPassword(password, u.password_hash))
    return fail(401, 'Correo o contraseña incorrectos.', 'Incorrect email or password.', 'E-Mail-Adresse oder Passwort falsch.');

  signIn(req, res, u);
  res.redirect(sec.safeNext(next, u.role === 'admin' ? '/admin' : '/portal'));
});

// The code from the email, typed on the sign-in page.
r.post('/ingresar/codigo/verificar', (req, res) => {
  const email = clean(req.body.email).toLowerCase(), next = clean(req.body.next, 300);
  const u = require('../login-code').check(email, req.body.code, ip(req));
  if (!u) return loginView(req, res, 401, { step: 'code', email, next, errors: [{ es: 'Ese código no es válido o ya venció. Revíselo, o pida uno nuevo.', en: 'That code is not valid or has expired. Check it, or ask for a new one.', de: 'Dieser Code ist ungültig oder abgelaufen. Prüfen Sie ihn oder fordern Sie einen neuen an.' }] });
  signIn(req, res, u);
  res.redirect(sec.safeNext(next, u.role === 'admin' ? '/admin' : '/portal'));
});

// The one-click link in the code's email. The page posts itself at once (public/js/app.js, form[data-autosubmit]), so
// a person is signed in without typing; email scanners that only open the link do not use it up. Without script, one
// button. The token never reaches the stats, recordings or a referrer.
r.get('/ingresar/enlace/:token', (req, res) => {
  res.set('Referrer-Policy', 'no-referrer').set('Cache-Control', 'no-store');
  res.render('login-link', { title: res.locals.tr('Entrando…', 'Signing in…', 'Anmeldung…'), token: clean(req.params.token, 80), noindex: true });
});
r.post('/ingresar/enlace', (req, res) => {
  res.set('Cache-Control', 'no-store');
  const next = clean(req.body.next, 300);   // where they were going, kept on their own device (app.js); empty on another one
  const u = require('../login-code').checkLink(req.body.token, ip(req));
  // The same link opened again by a client who is already in: there is nothing to sign in to.
  if (!u && req.user && req.user.role === 'client') return res.redirect(sec.safeNext(next, '/portal'));
  if (!u) return loginView(req, res, 401, { next, errors: [{ es: 'Ese enlace ya se usó o venció. Pida otro código y entre con el nuevo enlace.', en: 'That link was already used or has expired. Ask for a new code and use the new link.', de: 'Dieser Link wurde schon verwendet oder ist abgelaufen. Fordern Sie einen neuen Code an und verwenden Sie den neuen Link.' }] });
  signIn(req, res, u);
  res.redirect(sec.safeNext(next, u.role === 'admin' ? '/admin' : '/portal'));
});
// These two addresses only take forms; reloaded or shared, they open the sign-in page.
r.get(['/ingresar/enlace', '/ingresar/codigo/verificar'], (req, res) => res.redirect('/ingresar'));

// The old code page: everything happens on /ingresar now.
r.get('/ingresar/codigo', (req, res) => {
  const q = new URLSearchParams();
  const email = clean(req.query.correo, 200).toLowerCase();
  if (EMAIL_RE.test(email)) { q.set('codigo', '1'); q.set('correo', email); }
  if (req.query.next) q.set('next', clean(req.query.next, 300));
  res.redirect('/ingresar' + (q.size ? '?' + q : ''));
});
r.post('/ingresar/codigo', (req, res) => {
  const email = clean(req.body.email).toLowerCase(), next = clean(req.body.next, 300);
  if (!EMAIL_RE.test(email)) return loginView(req, res, 400, { email, next, errors: [{ es: 'Escriba el correo de su cuenta.', en: 'Enter your account email.', de: 'Geben Sie die E-Mail-Adresse Ihres Kontos ein.' }] });
  if (require('../login-code').send(email, ip(req)) === 'limited') return loginView(req, res, 429, { step: 'code', email, next, errors: [tooManyCodes] });
  loginView(req, res, 200, { step: 'code', email, next });
});

// A client's Recomendar link: remember it for a month, then show the home page. Nothing is shown to the visitor about who sent it.
r.get('/r/:code', (req, res) => {
  const refs = require('../referrals');
  if (!req.user && refs.byCode(req.params.code)) res.cookie(refs.COOKIE, req.params.code, sec.cookieOpts({ maxAge: refs.DAYS * 864e5 }));
  res.redirect('/');
});

r.get('/registro', (req, res) => {
  if (req.user) return res.redirect(sec.safeNext(clean(req.query.next, 300), '/portal'));
  res.render('register', { title: res.locals.tr('Crear cuenta', 'Create account', 'Konto erstellen'), next: clean(req.query.next, 300), form: { email: clean(req.query.correo, 200).toLowerCase() }, errors: [] });
});

r.post('/registro', (req, res) => {
  const next = clean(req.body.next, 300);
  const { v, password, errors } = readAccount(req.body);
  if (sec.rateLimited('register:' + ip(req), 10, 60 * 60e3))
    errors.push({ es: 'Demasiados intentos. Intente más tarde.', en: 'Too many attempts. Try again later.', de: 'Zu viele Versuche. Versuchen Sie es später noch einmal.' });
  res.locals.consentOn = req.body.consent === 'on';
  if (req.body.consent !== 'on')
    errors.push({ field: 'consent', es: 'Debe aceptar la política de privacidad y los términos.', en: 'You must accept the privacy policy and terms.', de: 'Sie müssen die Datenschutzerklärung und die Nutzungsbedingungen akzeptieren.' });
  if (errors.length)
    return res.status(400).render('register', { title: res.locals.tr('Crear cuenta', 'Create account', 'Konto erstellen'), next, form: v, errors });
  const u = insertUser(v, password, req, res);
  sec.createSession(res, u.id);
  const lw = u.lawyer_id && get('SELECT name FROM users WHERE id = ?', u.lawyer_id);
  if (lw) res.flash('ok', 'Su cuenta está creada. ' + lw.name + ' le acompañará en Juris: vea sus datos en su Oficina Digital.', 'Your account is created. ' + lw.name + ' will be your lawyer at Juris: see their details in your Digital Office.', 'Ihr Konto ist erstellt. ' + lw.name + ' betreut Sie bei Juris: Die Kontaktdaten finden Sie in Ihrem Digitalen Büro.');
  else res.flash('ok', 'Su cuenta está creada. Bienvenido a su Oficina Digital.', 'Your account is created. Welcome to your Digital Office.', 'Ihr Konto ist erstellt. Willkommen in Ihrem Digitalen Büro.');
  res.redirect(sec.safeNext(next, '/portal'));
});

// ---------- consultation for a visitor: the open times first, the account in the same form ----------
const bookView = (req, res, status, form, errors, existing) => {
  res.locals.prefill = { topic: clean(form.topic, 1000), mode: require('../format').MODES[form.mode] ? form.mode : 'video' };
  res.status(status).render('portal/book', { title: res.locals.tr('Agendar consulta', 'Book a consultation', 'Beratung buchen'),
    days: require('../slots').listSlots(), myCases: [], services, form, errors, existing });
};
r.get('/consulta', (req, res) => {
  const q = req.originalUrl.slice(req.path.length);
  if (req.user) return res.redirect('/portal/consulta' + q);
  const slot = clean(req.query.hora, 40);
  if (slot && !require('../slots').isOpenSlot(slot)) res.locals.slotGone = true;
  bookView(req, res, 200, { topic: req.query.tema, mode: req.query.modo, lang: clean(req.query.idioma, 5), slot }, [], false);
});
r.post('/consulta', (req, res) => {
  if (req.user) return res.redirect(307, '/portal/consulta');
  const { CALL_LANGS } = require('../format');
  const f = { slot: clean(req.body.slot, 40), mode: clean(req.body.mode, 20), topic: clean(req.body.topic, 1000), call_phone: clean(req.body.call_phone, 40),
    lang: CALL_LANGS[req.body.lang] ? req.body.lang : (CALL_LANGS[req.lang] ? req.lang : 'es') };
  const account = readAccount(req.body);
  if (!account.v.phone && f.mode !== 'video') account.v.phone = f.call_phone;
  const form = { ...f, ...account.v };
  let errors = [];
  const slots = require('../slots');
  if (!slots.isOpenSlot(f.slot)) errors.push({ field: 'slot', es: 'Elija un día y una hora libres.', en: 'Choose an open day and time.', de: 'Wählen Sie einen freien Tag und eine freie Uhrzeit.' });
  if (f.mode !== 'video' && f.call_phone.replace(/\D/g, '').length < 7) errors.push({ field: 'call_phone', es: 'Escriba el número al que debemos llamarle.', en: 'Enter the number we should call you on.', de: 'Geben Sie die Nummer ein, unter der wir Sie anrufen sollen.' });
  if (f.topic.length < 5) errors.push({ field: 'topic', es: 'Indique brevemente el tema de la consulta.', en: 'Briefly describe what the consultation is about.', de: 'Beschreiben Sie kurz, worum es in der Beratung geht.' });
  errors = errors.concat(account.errors);
  if (sec.rateLimited('register:' + ip(req), 10, 60 * 60e3))
    errors.push({ es: 'Demasiados intentos. Intente más tarde.', en: 'Too many attempts. Try again later.', de: 'Zu viele Versuche. Versuchen Sie es später noch einmal.' });
  res.locals.consentOn = req.body.consent === 'on';
  if (req.body.consent !== 'on')
    errors.push({ field: 'consent', es: 'Debe aceptar la política de privacidad y los términos.', en: 'You must accept the privacy policy and terms.', de: 'Sie müssen die Datenschutzerklärung und die Nutzungsbedingungen akzeptieren.' });
  if (errors.length) return bookView(req, res, 400, form, errors, account.errors.some((e) => e.exists));
  const user = insertUser(account.v, account.password, req, res);
  const out = slots.book(user, { ...f, phone: f.call_phone });
  if (!out.error) require('../site-stats').goal(req, 'consult');
  sec.createSession(res, user.id);
  if (out.error) {   // the time went in the instant between the check and the hold: the account stays, the visitor picks again
    res.flash('error', ...out.error);
    return res.redirect('/portal/consulta?modo=' + encodeURIComponent(f.mode) + '&tema=' + encodeURIComponent(f.topic));
  }
  res.redirect(`/portal/consultas/${out.id}/pago`);
});

r.post('/salir', (req, res) => {
  sec.destroySession(req, res);
  res.redirect(sec.safeNext(clean(req.body.next, 300), '/'));   // an invitation for another email comes back to itself
});

// ---------- case intake (creates the account too when needed) ----------
// `extra.area` opens one area of the picker; `extra.existing` offers the sign-in detour when the email already has an account.
const intakeView = (req, res, status, form, errors, extra = {}) =>
  res.status(status).render('intake', {
    title: res.locals.tr('Empezar mi caso', 'Start my case', 'Meinen Fall beginnen'),
    services, govFixed,
    form,
    errors,
    intents: require('../personal').INTENTS,
    area: extra.area || '',
    existing: Boolean(extra.existing),
    companies: req.user ? require('../companies').forUser(req.user.id) : [],
    allServices: Boolean(extra.allServices),
  });

// Varios trámites a la vez (config/life-events.js): one form opens a case for each service the visitor ticks.
const EVENTS = require('../../config/life-events');
const pickedOf = (ev, v) => { const raw = [].concat(v || []).map(String); return ev.services.filter((id) => raw.includes(id) && services.byId[id]); };
const multiView = (req, res, status, ev, form, errors, existing) => res.status(status).render('intake-multi', {
  title: ev ? ev.name : res.locals.tr('Varios trámites a la vez', 'Several matters at once', 'Mehrere Anliegen auf einmal'),
  description: ev ? res.locals.L(ev.hint) + ' ' + res.locals.tr('Marque los que necesita y envíelos en un solo paso, cada uno a su precio publicado.', 'Tick the ones you need and send them in one step, each at its published price.', 'Kreuzen Sie an, was Sie brauchen, und senden Sie alles in einem Schritt, jedes zu seinem veröffentlichten Preis.') : undefined,
  events: EVENTS, ev, form, errors, existing: Boolean(existing), services, govFixed,
  companies: req.user ? require('../companies').forUser(req.user.id) : [],
});
r.get('/empezar/varios', (req, res) => {
  const ev = EVENTS.find((e) => e.id === req.query.evento) || null;
  // `servicios` only brings back the visitor's own ticks (from the sign-in detour or the paper list).
  multiView(req, res, 200, ev, { picked: ev ? pickedOf(ev, req.query.servicios) : [] }, [], false);
});
r.post('/empezar/varios', (req, res) => {
  const ev = EVENTS.find((e) => e.id === req.body.evento);
  if (!ev) return res.redirect('/empezar/varios');
  const picked = pickedOf(ev, req.body.servicios);
  const form = { picked, description: story(req.body.description), para: /^\d+$/.test(String(req.body.para || '')) ? Number(req.body.para) : null };
  let errors = [], account = null;
  if (!picked.length) errors.push({ field: 'ms-list', es: 'Marque al menos un trámite.', en: 'Tick at least one matter.', de: 'Wählen Sie mindestens ein Anliegen.' });
  if (form.description.length < 20)
    errors.push({ field: 'description', es: 'Cuéntenos un poco más: qué pasó y qué necesita (al menos 20 caracteres).', en: 'Tell us a bit more: what happened and what you need (at least 20 characters).', de: 'Schreiben Sie etwas mehr: was passiert ist und was Sie brauchen (mindestens 20 Zeichen).' });
  if (!req.user) {
    account = accountFor(req);
    Object.assign(form, account.v);
    errors = errors.concat(account.errors);
  }
  res.locals.consentOn = req.body.consent === 'on';
  if (req.body.consent !== 'on')
    errors.push(NEED_CONSENT);
  if (errors.length) return multiView(req, res, account && account.limited ? 429 : 400, ev, form, errors, account && account.errors.some((e) => e.exists));
  let user = req.user;
  if (!user) {
    user = insertUser(account.v, account.password, req, res);
    sec.createSession(res, user.id);
  }
  // One case per service; each says what else was asked for together, so the lawyer sees the whole picture.
  const names = picked.map((id) => services.byId[id].name.es);
  const told = form.description + '\n\n(' + ev.name.es + ': ' + names.join(', ') + ')';
  // The same form sent twice (a second tap, a slow connection) does not open every case again.
  const twin = req.user && require('../db').get('SELECT id FROM cases WHERE user_id = ? AND description = ? AND company_id IS ? AND created_at > ?',
    user.id, told, form.para && require('../companies').membership(form.para, user.id) ? form.para : null, new Date(Date.now() - 60e3).toISOString());
  if (twin) return res.redirect(picked.length === 1 ? `/portal/casos/${twin.id}` : '/portal');
  const ids = picked.map((id, i) => cases.createCase(user, id, told,
    req.user ? form.para : null, { notifyClient: i === 0 }));
  require('../site-stats').goal(req, 'case');
  res.flash('ok', ids.length === 1 ? 'Su caso está creado. Revise el precio y contrate cuando quiera: contratar no cobra nada.' : 'Se crearon sus ' + ids.length + ' casos. Cada uno tiene su precio y sus documentos; contrate cada uno cuando quiera.',
    ids.length === 1 ? 'Your case is created. Check the price and hire when you are ready: hiring charges nothing.' : 'Your ' + ids.length + ' cases are created. Each has its price and its documents; hire each one when you are ready.',
    ids.length === 1 ? 'Ihr Fall ist angelegt. Prüfen Sie den Preis und beauftragen Sie, wann Sie möchten: Die Beauftragung kostet nichts.' : 'Ihre ' + ids.length + ' Fälle sind angelegt. Jeder hat seinen Preis und seine Dokumente; beauftragen Sie jeden, wann Sie möchten.');
  res.moment('case');
  res.redirect(ids.length === 1 ? `/portal/casos/${ids[0]}` : '/portal');
});

r.get('/empezar', (req, res) => {
  const asked = (services.allById[req.query.servicio] || {}).mergedInto || req.query.servicio;
  if (asked === 'consulta-inicial' && !req.query.renueva) return res.redirect('/consulta' + (['en', 'de'].includes(req.query.hl) ? '?hl=' + req.query.hl : ''));   // a time is chosen there, not a case sent
  const service = services.byId[asked] ? String(asked) : '';
  const area = services.areas.some((a) => a.id === req.query.area) ? String(req.query.area) : '';
  const form = { service };
  // Opened from Mi empresa: the case is for that company (checked again when it is sent).
  if (req.user && /^\d+$/.test(String(req.query.para || '')) && require('../companies').membership(req.query.para, req.user.id)) form.para = Number(req.query.para);
  // Opened from a renewal in the Oficina Digital (src/renewals.js): the case says what it renews.
  const rn = req.user && /^\d+$/.test(String(req.query.renueva || '')) && require('../db').get(`SELECT r.id, c.ref FROM case_renewals r JOIN cases c ON c.id = r.case_id
    WHERE r.id = ? AND ${require('../companies').seeSql(req.user.id)} AND r.cancelled_at IS NULL AND r.started_case_id IS NULL`, Number(req.query.renueva));
  if (rn) {
    form.renueva = rn.id;
    form.description = res.locals.tr(`Quiero renovar lo que Juris tramitó en mi caso ${rn.ref}.`, `I want to renew what Juris handled in my case ${rn.ref}.`, `Ich möchte verlängern, was Juris in meinem Fall ${rn.ref} erledigt hat.`);
  }
  require('../funnel-stats').count(req, 'intake_open', service);   // anonymous, for the Despacho's Embudo
  intakeView(req, res, 200, form, [], { area, allServices: Boolean(req.query.todos) });
});

// The home page's first step without JavaScript (public/js/home-start.js does it in the browser): the same form, the text in it.
r.get('/empezar/inicio', (req, res) => res.redirect('/empezar'));
r.post('/empezar/inicio', (req, res) => {
  const description = story(req.body.description), service = services.byId[clean(req.body.service, 40)] ? clean(req.body.service, 40) : description.length >= 20 ? 'otro' : '';
  intakeView(req, res, 200, { service, description }, [], {});
});

r.post('/empezar', (req, res) => {
  const form = { service: clean(req.body.service, 40), description: story(req.body.description), para: /^\d+$/.test(String(req.body.para || '')) ? Number(req.body.para) : null, renueva: /^\d+$/.test(String(req.body.renueva || '')) ? Number(req.body.renueva) : null };
  let errors = [];
  let account = null;

  if (!services.byId[form.service]) errors.push({ field: 'service', es: 'Elija el servicio que necesita.', en: 'Choose the service you need.', de: 'Wählen Sie die Leistung, die Sie brauchen.' });
  if (form.description.length < 20)
    errors.push({ field: 'description', es: 'Cuéntenos un poco más: qué pasó y qué necesita (al menos 20 caracteres).', en: 'Tell us a bit more: what happened and what you need (at least 20 characters).', de: 'Schreiben Sie etwas mehr: was passiert ist und was Sie brauchen (mindestens 20 Zeichen).' });
  if (!req.user) {
    account = accountFor(req);
    Object.assign(form, account.v);
    errors = errors.concat(account.errors);
  }
  // Listed in the order the fields appear on the page, so the summary reads top to bottom: the consent box is last.
  res.locals.consentOn = req.body.consent === 'on';
  if (req.body.consent !== 'on')
    errors.push(NEED_CONSENT);
  // A visitor's form sent twice before the first answer arrived: the account exists because they just made it. Their own
  // password and the same text open the case already made, instead of "that email already has an account".
  if (errors.length === 1 && errors[0].exists) {
    const made = get(`SELECT c.id, c.user_id, u.password_hash FROM cases c JOIN users u ON u.id = c.user_id
      WHERE u.email = ? AND u.role = 'client' AND c.service_id = ? AND c.description = ? AND c.created_at > ? ORDER BY c.id DESC`,
      form.email, form.service, form.description, new Date(Date.now() - 10 * 60e3).toISOString());
    if (made && sec.verifyPassword(account.password, made.password_hash)) {
      signIn(req, res, { id: made.user_id });
      return res.redirect(`/portal/casos/${made.id}`);
    }
  }
  if (errors.length) {
    // An email that already has an account is the one error the visitor cannot fix in place: offer the way through.
    const existing = Boolean(account && account.errors.some((e) => e.exists));
    return intakeView(req, res, account && account.limited ? 429 : 400, form, errors, { existing });
  }

  let user = req.user;
  if (!user) {
    user = insertUser(account.v, account.password, req, res);
    sec.createSession(res, user.id);
  }
  // The same form sent twice (a slow connection, a second tap) opens the case it already made, not another one.
  const twin = req.user && require('../db').get('SELECT id FROM cases WHERE user_id = ? AND service_id = ? AND description = ? AND created_at > ? ORDER BY id DESC',
    user.id, form.service, form.description, new Date(Date.now() - 60e3).toISOString());
  if (twin) return res.redirect(`/portal/casos/${twin.id}`);
  const id = cases.createCase(user, form.service, form.description, req.user ? form.para : null);   // a company case only for a team member
  require('../site-stats').goal(req, 'case');
  if (form.renueva && req.user) {
    const old = require('../db').get('SELECT case_id FROM case_renewals WHERE id = ?', form.renueva);
    if (require('../renewals').started(form.renueva, user.id, id) && old) cases.addEvent(old.case_id, 'renewal_started', { body: (require('../db').get('SELECT ref FROM cases WHERE id = ?', id) || {}).ref });
  }
  if (services.byId[form.service].price || (services.byId[form.service].pct || {}).min) {
    res.flash('ok', 'Su caso está creado. Revise el precio y contrate cuando quiera: contratar no cobra nada.', 'Your case is created. Check the price and hire when you are ready: hiring charges nothing.', 'Ihr Fall ist angelegt. Prüfen Sie den Preis und beauftragen Sie, wann Sie möchten: Die Beauftragung kostet nichts.');
    res.moment('case');
    return res.redirect(`/portal/casos/${id}`);
  }
  const pct = services.byId[form.service].pct;
  res.flash(
    'ok',
    `Recibimos su caso. Sus honorarios son el ${pct.n}% ${pct.of.es}; un abogado de Juris le confirma aquí sobre qué suma se calcula y le avisamos en cuanto esté.`,
    `We received your case. Your fee is ${pct.n}% ${pct.of.en}; a Juris lawyer confirms here the sum it is calculated on, and we let you know as soon as it is ready.`,
    `Wir haben Ihren Fall erhalten. Ihr Honorar beträgt ${pct.n} % ${pct.of.de || pct.of.en}; ein Anwalt oder eine Anwältin von Juris bestätigt Ihnen hier, auf welchen Betrag es berechnet wird, und wir benachrichtigen Sie, sobald es so weit ist.`
  );
  res.moment('case');
  res.redirect(`/portal/casos/${id}`);
});

module.exports = r;
