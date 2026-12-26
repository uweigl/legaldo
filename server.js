const path = require('node:path');
const express = require('express');
const pay = require('./src/pay');
const firm = require('./config/firm');
const sec = require('./src/security');
const { helpers } = require('./src/format');
const { get, run, now } = require('./src/db');
const { anyPublished } = require('./src/templates');
const library = require('./src/routes/library');
const tools = require('./src/routes/tools');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.disable('x-powered-by');
if (sec.PROD) app.set('trust proxy', 1);

app.use(sec.clientAddress);
app.use(sec.securityHeaders);
// Health check for the host (Fly.io polls it): no session, no database write, no redirect.
app.get('/salud', (req, res) => res.set('Cache-Control', 'no-store').json({ ok: true }));
// One address for the firm. With CANONICAL_HOST set (juris.do on Fly), any other host that reaches the app
// (www.juris.do, legaldo-rd.fly.dev) is sent there, path and query kept, but only while https://<host>/salud
// answers (checked at start and every 5 minutes): a domain that does not resolve yet, or has no certificate,
// must never take the site down. Temporary redirects (302/307) until it has answered for a whole day, then
// permanent ones (301/308): browsers keep a permanent redirect for good.
const CANONICAL_HOST = String(process.env.CANONICAL_HOST || '').toLowerCase();
if (CANONICAL_HOST) {
  const canon = { ok: false, since: 0 };
  const probe = async () => {
    let ok = false;
    try {
      const r = await fetch(`https://${CANONICAL_HOST}/salud`, { redirect: 'manual', signal: AbortSignal.timeout(8000) });
      ok = r.status === 200 && (await r.json()).ok === true;
    } catch { ok = false; }
    if (ok && !canon.ok) canon.since = Date.now();
    if (ok !== canon.ok) console.log(`[canonical] https://${CANONICAL_HOST} ${ok ? 'answers: redirecting to it' : 'does not answer: serving every host'}`);
    canon.ok = ok;
  };
  probe();
  setInterval(probe, 5 * 60e3).unref();
  app.use((req, res, next) => {
    const host = String(req.get('host') || '').toLowerCase().replace(/:\d+$/, '');
    if (!canon.ok || !host || host === CANONICAL_HOST || host === 'localhost' || /^[\d.]+$|^\[/.test(host)) return next();
    const lasting = Date.now() - canon.since > 24 * 3600e3;
    const safe = req.method === 'GET' || req.method === 'HEAD';
    res.redirect(safe ? (lasting ? 301 : 302) : (lasting ? 308 : 307), `https://${CANONICAL_HOST}${req.originalUrl}`);
  });
}
// Preview before the firm opens. NOINDEX=1 keeps every page out of search engines (header + robots.txt);
// PREVIEW_PASSWORD, if also set, puts the whole site behind the browser's sign-in box (any user name).
// Render (free plan, its disk wiped on restart) is only a preview of the code: the firm is at juris.do, so
// Render's copy always stays out of search engines.
if (process.env.NOINDEX === '1' || process.env.PREVIEW_PASSWORD || process.env.RENDER) {
  app.use((req, res, next) => {
    res.set('X-Robots-Tag', 'noindex, nofollow');
    if (req.path === '/robots.txt') return res.type('text/plain').send('User-agent: *\nDisallow: /\n');
    next();
  });
}
if (process.env.PREVIEW_PASSWORD) {
  const crypto = require('node:crypto');
  const want = crypto.createHash('sha256').update(process.env.PREVIEW_PASSWORD).digest();
  app.use((req, res, next) => {
    const m = /^Basic (.+)$/i.exec(req.get('authorization') || '');
    const given = m ? Buffer.from(m[1], 'base64').toString('utf8').replace(/^[^:]*:/, '') : '';
    if (crypto.timingSafeEqual(crypto.createHash('sha256').update(given).digest(), want)) return next();
    res.set('WWW-Authenticate', 'Basic realm="Juris (vista previa privada)", charset="UTF-8"');
    res.status(401).type('text/plain').send('Vista previa privada de Juris. / Private preview of Juris.');
  });
}
app.use(require('./src/perf'));
// The Oficina Digital's and the Despacho's pages take the whole style.css; every other page takes public.css, the same
// without the office-only rules (scripts/split-css.js), so public pages download and parse less (views/partials/top.ejs)
app.use((req, res, next) => {
  const render = res.render;
  res.render = function (view, ...rest) { if (/^(portal|admin)\/|^call$/.test(String(view))) res.locals.officeCss = true; return render.call(this, view, ...rest); };
  next();
});

// How many things are genuinely waiting on this person right now. Shown as a badge; never inflated.
function pendingFor(user) {
  if (!user) return 0;
  const { get } = require('./src/db');
  if (user.role === 'admin') return require('./src/routes/admin-extra').openCount(user.id);   // what is left of today's plan
  return get(`SELECT COUNT(*) AS n FROM cases c WHERE c.user_id = ? AND c.status NOT IN ('closed','completed') AND (
      (c.quote_amount IS NOT NULL AND c.quote_accepted_at IS NULL)
      OR (c.quote_accepted_at IS NOT NULL AND c.payment_status = 'none')
      OR c.status = 'waiting_client' OR c.unread_client > 0
      OR EXISTS (SELECT 1 FROM documents d WHERE d.case_id = c.id AND d.sign_requested = 1 AND d.signed_at IS NULL))`, user.id).n;
}
// Lawyers: conversations whose last word is the client's, on cases that are theirs (or nobody's yet).
const { inboxFor } = require('./src/inbox');
app.use(express.static(path.join(__dirname, 'public'), { maxAge: sec.PROD ? '1d' : 0 }));
// Forms stay small, except a law's whole text a lawyer saves in the Despacho (Textos de leyes)
const formSmall = express.urlencoded({ extended: false, limit: '100kb' }), formText = express.urlencoded({ extended: false, limit: '2mb' });
app.use((req, res, next) => (req.method === 'POST' && /^\/admin\/textos\/[a-z0-9-]+$/.test(req.path) ? formText : formSmall)(req, res, next));

// Per-request context: cookies, language, user, CSRF token, flash, helpers.
app.use((req, res, next) => {
  req.cookies = sec.parseCookies(req.headers.cookie);
  req.user = sec.loadUser(req);
  // A lawyer watching a visitor's recording (Estadísticas → Perfiles, src/replays.js): the player frames the public page
  // as a signed-out visitor sees it. Nothing is counted, no cookie is given, and only our own pages may frame it.
  if (req.user && req.user.role === 'admin' && req.method === 'GET' && req.query.grabacion === '1' && !/^\/(admin|portal|cuenta|sala)(\/|$)/.test(req.path)) {
    req.replayView = true; req.user = null; res.locals.replayView = true;
    res.set({ 'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'", 'X-Frame-Options': 'SAMEORIGIN', 'X-Robots-Tag': 'noindex' });
  }
  // A visit starts after 30 quiet minutes; the previous visit's time is what "since your last visit" compares against.
  if (req.user) {
    const quiet = req.user.last_seen_at ? Date.now() - Date.parse(req.user.last_seen_at) : Infinity;
    const nowIso = new Date().toISOString();
    if (quiet > 30 * 60e3) {
      require('./src/db').run('UPDATE users SET prev_seen_at = last_seen_at, last_seen_at = ? WHERE id = ?', nowIso, req.user.id);
      req.user.prev_seen_at = req.user.last_seen_at; req.user.last_seen_at = nowIso;
    } else if (quiet > 60e3) require('./src/db').run('UPDATE users SET last_seen_at = ? WHERE id = ?', nowIso, req.user.id);
  }
  const personal = require('./src/personal');
  req.profileKey = (req.user && req.user.profile) || (personal.PROFILES[req.cookies.perfil] ? req.cookies.perfil : null);

  let lang = req.cookies.lang;
  if (!require('./src/i18n').isLive(lang)) lang = require('./src/i18n').fromHeader(req.headers['accept-language']);
  req.lang = lang;

  res.flash = (type, es, en, de) => { res.locals.flashSet = { type, es, en, de }; res.cookie('flash', JSON.stringify(res.locals.flashSet), sec.cookieOpts()); };
  // "What happens now": one more line under the last success message, e.g. the case's next step ({ es, en, de }).
  res.flashNow = (now) => { const f = res.locals.flashSet; if (f && f.type === 'ok' && now) { f.now = now; res.cookie('flash', JSON.stringify(f), sec.cookieOpts()); } };
  // The moment behind that message (case, document, receipt, seal, paid, sign, sent): its sound and small motion (public/js/sound.js)
  res.moment = (name) => { const f = res.locals.flashSet; if (f && f.type !== 'error') { f.moment = name; res.cookie('flash', JSON.stringify(f), sec.cookieOpts()); } };
  // An upload sent from the page (with a progress bar) asks where to go next instead of following a redirect,
  // so the flash message is still there for the page the browser then opens.
  if (req.method === 'POST' && req.get('x-upload') === '1') res.redirect = (a, b) => res.json({ to: typeof a === 'number' ? b : a });
  let flash = null;
  if (req.cookies.flash) {
    try {
      flash = JSON.parse(req.cookies.flash);
    } catch {
      /* ignore */
    }
    res.clearCookie('flash', sec.cookieOpts());
  }

  const csrf = sec.ensureCsrf(req, res);
  Object.assign(res.locals, helpers(lang), {
    i18n: require('./src/i18n'),
    liaHelp: require('./src/help').forPath(req.path),
    has: require('./src/ready')(),
    quotes: require('./config/quotes'),
    profile: personal.profile(req.profileKey),
    profiles: personal.PROFILES,
    intents: personal.INTENTS,   // everyday phrases per service, read by the service lists' search (data-h)
    url: req.originalUrl,
    office: require('./src/office').status(),
    secureConn: req.secure,
    patria: require('./config/fechas').today(),
    footerAreas: require('./config/services').areas,
    errorHelp: (code) => require('./src/lost').help(req, code),
    rdTime: new Intl.DateTimeFormat(require('./src/i18n').locale(lang), { timeZone: 'America/Santo_Domingo', hour: 'numeric', minute: '2-digit' }).format(new Date()),
    quoteOfDay: require('./config/quotes')[Math.floor(Date.now() / 864e5) % require('./config/quotes').length],
    lang,
    firm,
    user: req.user,
    flash,
    path: req.path,
    privatePage: sec.PRIVATE_PAGE.test(req.path) || /^\/admin(\/|$)/i.test(req.path) || require('./src/replays').NOT_RECORDED.test(req.path),   // no recorder on it (top.ejs)
    csrfField: `<input type="hidden" name="_csrf" value="${csrf}">`,
    year: new Date().getFullYear(),
    hasTemplates: anyPublished(),
    pending: pendingFor(req.user),
    inboxCount: inboxFor(req.user),
    officeTabs: req.user && req.user.role !== 'admin' ? require('./src/office-tabs')(helpers(lang).tr, { pending: pendingFor(req.user), unread: require('./src/client-inbox').unreadFor(req.user) }) : null,
  });
  // Pages with personal data must never be cached by shared caches.
  res.set('Cache-Control', 'no-store');
  // Labels read differently for the lawyer and for the client.
  const isAdmin = !!req.user && req.user.role === 'admin';
  const { L: LL, tr: TT } = res.locals;
  if (isAdmin) res.locals.STATUSES = { ...res.locals.STATUSES, waiting_client: { es: 'Esperando al cliente', en: 'Waiting on the client', de: 'Wartet auf den Mandanten' } };
  res.locals.statusLabel = (s) => LL(res.locals.STATUSES[s]) || s;
  // Between hiring and the lawyer confirming payment the stored status is still "quoted"; say what is really happening.
  res.locals.payPlan = pay.plan;
  res.locals.payTally = pay.tally;
  res.locals.paySplit = pay.listed;
  res.locals.payHalf = pay.half;
  res.locals.docPreview = (d) => require('./src/previews').info(d);
  res.locals.escapeAttr = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  res.locals.paySplitFor = (c) => pay.splits(require('./config/services').allById[c.service_id], c.quote_amount);
  res.locals.payOptions = (c) => pay.options(c, require('./config/services').allById[c.service_id]);
  res.locals.payCanChoose = (c) => pay.canChoose(c, require('./config/services').allById[c.service_id]);
  res.locals.preHire = require('./src/wording').preHire;
  res.locals.countries = require('./src/countries');
  res.locals.pwRule = require('./src/password');
  res.locals.msgReceipt = require('./src/cases').receipt;
  { const cd = require('./src/case-dates'); res.locals.dateKinds = cd.KINDS; res.locals.dateIso = cd.isoOf; res.locals.dateToday = cd.todayDR; }
  { const os = require('./src/outside'); res.locals.outsideOffices = os.OFFICES; res.locals.outsideName = (c) => os.nameOf(c, res.locals.L); res.locals.outsideFollow = os.FOLLOW_DAYS; }
  // A video call a lawyer started for this client, shown at the top of every page until it ends.
  res.locals.liveCall = req.user && req.user.role === 'client' ? require('./src/calls').liveFor(req.user.id) : null;
  res.locals.caseLabel = (c) =>
    c.status === 'quoted' && c.quote_accepted_at
      ? c.payment_status === 'reported' ? TT('Pago en verificación', 'Payment being verified', 'Zahlung wird geprüft') : TT('Contratado', 'Hired', 'Beauftragt')
      : c.status === 'completed' && pay.plan(c).phase === 'balance'
        ? c.balance_status === 'reported' ? TT('Completado · saldo en verificación', 'Completed · balance being verified', 'Abgeschlossen · Restbetrag wird geprüft') : TT('Completado · falta el saldo', 'Completed · balance pending', 'Abgeschlossen · Restbetrag ausstehend')
        : res.locals.statusLabel(c.status);
  const baseEvent = res.locals.eventLabel;
  const MINE = { accepted: { es: 'Usted confirmó la contratación', en: 'You confirmed the engagement', de: 'Sie haben die Beauftragung bestätigt' }, payment_reported: { es: 'Usted reportó su pago', en: 'You reported your payment', de: 'Sie haben Ihre Zahlung gemeldet' }, signed: { es: 'Usted firmó un documento', en: 'You signed a document', de: 'Sie haben ein Dokument unterschrieben' } };
  res.locals.eventLabel = (e) => (e.kind === 'status' ? res.locals.statusLabel(e.status) : !isAdmin && MINE[e.kind] ? LL(MINE[e.kind]) : baseEvent(e));
  const cur = (req.user && req.user.currency) || (res.locals.profile && res.locals.profile.currency) || 'dop';
  res.locals.currency = cur;
  if (cur === 'usd') {
    const n = (v) => new Intl.NumberFormat('en-US').format(v);
    res.locals.price = (p) => (p && p.n ? `${p.n}% ${res.locals.L(p.of)}` : p ? `US$${n(p.usd)} · RD$${n(p.dop)}` : res.locals.tr('Le orientamos', 'We will guide you', 'Wir beraten Sie'));
  }
  next();
});

// Before seo: seo's render wrapper (language links) calls this one, so both apply.
app.use(require('./src/icons').office);   // every page: emojis become line icons
app.use(require('./src/seo'));
app.use(require('./src/came-from').mark);
app.use(require('./src/visitor-profiles').mark);   // each visitor's random ID (cookie jv), before the page is counted
app.use(require('./src/site-stats').track);   // Estadísticas: anonymous counts per day
// Page speed and reading from visitors' browsers (public/js/app.js, sendBeacon): numbers only, before the CSRF check
// because a beacon carries no form token; the worst a forged one can do is nudge a count.
// Recordings of how a visitor used a public page (public/js/replay.js → src/replays.js), also before the CSRF check:
// sent by sendBeacon, tied to the browser's own visitor-profile cookie, every event checked again on our side.
app.post('/grabacion', express.text({ type: 'text/plain', limit: '256kb' }), (req, res) => { if (!sec.rateLimited('rec:' + req.ip, 3000, 3600e3)) require('./src/replays').save(req, req.body); res.status(204).end(); });
app.post('/metricas-web', (req, res) => { if (!sec.rateLimited('vitals:' + req.ip, 300, 3600e3)) require('./src/site-stats').vital(req); res.status(204).end(); });
app.use(sec.csrfProtect);

// Private and account pages must stay out of search engines.
app.use((req, res, next) => {
  if (sec.PRIVATE_PAGE.test(req.path) || /^\/(admin|ingresar|registro|recuperar)(\/|$)/i.test(req.path)) res.set('X-Robots-Tag', 'noindex, nofollow');
  next();
});

app.use('/', require('./src/routes/sitemap'));
app.use('/', require('./src/routes/ai-index'));   // llms.txt, llms-full.txt, IndexNow key
app.use('/', require('./src/routes/service-pages'));
app.use('/', require('./src/routes/area-pages'));
app.use('/', require('./src/routes/place-pages'));
app.use('/', require('./src/routes/faq'));
app.use('/', require('./src/routes/leo-live'));
app.use('/', require('./src/routes/public'));
app.use('/', require('./src/routes/account'));
app.use('/', require('./src/routes/pwa'));
app.use('/', library.pub);
app.use('/', tools.router);
app.use('/', require('./src/routes/answers').router);   // /respuestas, /cifras
app.use('/', require('./src/routes/laws').router);   // Biblioteca de leyes
app.use('/documentos', library.docs);
app.use('/sala', sec.requireAuth, require('./src/routes/calls'));
app.use('/portal', sec.requireAuth, require('./src/routes/portal-extra'));
app.use('/portal', sec.requireAuth, require('./src/routes/portal'));
app.use('/admin', sec.requireAdmin, require('./src/routes/admin-extra'));
app.use('/admin', sec.requireAdmin, library.admin);
app.use('/admin', sec.requireAdmin, require('./src/routes/admin'));

app.use((req, res) => res.status(404).render('error', { title: '404', code: 404 }));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // A request nobody could answer (a broken address, a form over the size limit) is the sender's, not a failure of ours.
  const code = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (code === 500) console.error(err);
  if (res.headersSent) return next(err);   // half a page has gone out: Express closes the connection
  // The page itself could not be made: the same message on a page that needs nothing from the server but its style
  const say = code === 500 ? ['Algo falló de nuestro lado', 'Intente de nuevo en unos minutos.', 'Something went wrong on our side. Please try again in a few minutes.', 'Bei uns ist etwas schiefgelaufen. Bitte versuchen Sie es in ein paar Minuten noch einmal.']
    : ['No pudimos leer lo que llegó', 'Vuelva a la página e intente de nuevo.', 'We could not read what arrived. Go back to the page and try again.', 'Wir konnten die Anfrage nicht lesen. Gehen Sie zurück und versuchen Sie es noch einmal.'];
  const plain = () => res.status(code).type('html').send(`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${say[0]} · Juris</title><link rel="stylesheet" href="/css/style.css"></head><body><main class="wrap section offline-page"><img src="/img/mascota-ups.svg" alt="" width="160" height="160"><h1>${say[0]}</h1><p>${say[1]}</p><p lang="en">${say[2]}</p><p lang="de">${say[3]}</p><p><a class="btn" href="/">Juris</a></p></main></body></html>`);
  if (!res.locals.tr) return plain();      // it failed before the page helpers were set
  res.status(code).render('error', { title: String(code), code }, (e, html) => { if (e) { console.error(e); return plain(); } res.send(html); });
});

// First-run bootstrap: create the lawyer's admin account from the environment.
function bootstrapAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;
  if (get(`SELECT 1 AS x FROM users WHERE role = 'admin'`)) return;
  if (ADMIN_PASSWORD.length < 12) {
    // Never create a weak lawyer account, but keep the site up: say so in the logs.
    console.error('ADMIN_PASSWORD must be at least 12 characters; the lawyer account was NOT created.');
    return;
  }
  run(
    `INSERT INTO users (email, password_hash, name, role, created_at) VALUES (?,?,?,'admin',?)`,
    ADMIN_EMAIL,
    sec.hashPassword(ADMIN_PASSWORD),
    ADMIN_NAME || firm.lawyer.name,
    now()
  );
  console.log(`Admin account created for ${ADMIN_EMAIL}`);
}

if (require.main === module) {
  bootstrapAdmin();
  run('DELETE FROM sessions WHERE expires_at < ?', now());
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`${firm.name} running on http://localhost:${port}`));
  require('./src/office-jobs').start(); // Leo's reminders for the lawyers
  require('./src/backup').sweep(); // copies a download cut off by a restart left behind
  require('./src/law-search').warm(); // so the first search does not wait for the whole library to be read
  require('./src/indexnow').start(); // live site only: tells search engines about new and changed pages
}

module.exports = { app, bootstrapAdmin };
