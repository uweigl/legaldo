const crypto = require('node:crypto');
const { get, run, now } = require('./db');

const PROD = process.env.NODE_ENV === 'production';
const SESSION_DAYS = 14;

// ---------- passwords ----------
function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

function verifyPassword(password, stored) {
  const [scheme, saltHex, hashHex] = String(stored).split('$');
  if (scheme !== 'scrypt' || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), expected.length);
  return crypto.timingSafeEqual(actual, expected);
}

// ---------- cookies & sessions ----------
function parseCookies(header) {
  const out = {};
  for (const part of String(header || '').split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    try {
      out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
    } catch {
      /* ignore malformed cookie */
    }
  }
  return out;
}

const cookieOpts = (extra = {}) => ({ httpOnly: true, sameSite: 'lax', secure: PROD, path: '/', ...extra });
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');

function createSession(res, userId) {
  // A browser that accepted visitor profiles: the profile becomes this account's (a lawyer's is deleted).
  try { const req = res.req; const u = require('./db').get('SELECT role FROM users WHERE id = ?', userId); if (req && u) require('./visitor-profiles').link(req, userId, u.role); } catch (e) { console.error('[visitor profiles]', e.message); }
  const token = crypto.randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + SESSION_DAYS * 864e5);
  run('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?,?,?)', sha256(token), userId, expires.toISOString());
  res.cookie('sid', token, cookieOpts({ expires }));
}

function destroySession(req, res) {
  if (req.cookies.sid) run('DELETE FROM sessions WHERE token_hash = ?', sha256(req.cookies.sid));
  res.clearCookie('sid', cookieOpts());
}

function loadUser(req) {
  if (!req.cookies.sid) return null;
  const row = get(
    `SELECT u.id, u.email, u.name, u.phone, u.country, u.role, u.lang, u.profile, u.currency, u.contact_pref, u.notice_prefs, u.passport_expires, u.cedula_expires, u.last_seen_at, u.prev_seen_at, u.close_requested_at, u.terms_pending,
            u.lawyer_id, (SELECT l.law_title FROM users l WHERE l.id = u.lawyer_id) AS lawyer_title
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ? AND s.expires_at > ?`,
    sha256(req.cookies.sid),
    now()
  );
  return row || null;
}

// ---------- CSRF (double-submit cookie) ----------
function ensureCsrf(req, res) {
  let token = req.cookies.csrf;
  if (!token || !/^[a-f0-9]{48}$/.test(token)) {
    token = crypto.randomBytes(24).toString('hex');
    res.cookie('csrf', token, cookieOpts());
    req.cookies.csrf = token;
  }
  return token;
}

function csrfValid(req) {
  // Compared as bytes: a letter with an accent is one character but two bytes, and timingSafeEqual throws on unequal lengths
  const sent = Buffer.from(String((req.body && req.body._csrf) || ''));
  const expected = Buffer.from(String(req.cookies.csrf || ''));
  return expected.length > 0 && sent.length === expected.length && crypto.timingSafeEqual(sent, expected);
}

// Multipart bodies are parsed inside the upload routes, which call csrfValid
// themselves once multer has run. Only those routes are exempt here.
const UPLOAD_ROUTE = /^\/(portal\/consultas\/\d+\/pago|(portal|admin)\/casos\/\d+\/(documentos|nota-de-voz)|portal\/casos\/\d+\/pago|portal\/compartidos\/\d+\/documentos|admin\/facturas\/\d+)$/;

// Pages that are one person's: the office, the account, the documents they wrote with a template, and addresses that
// carry a one-use link. The statistics and the visitor profiles know them only as "/portal" (site-stats.pageOf), the
// recorder is not loaded on them (top.ejs) and search engines are kept out. Any letter case: Express answers /Portal too.
const PRIVATE_PAGE = /^\/(portal|cuenta|sala|documentos|bienvenida|invitacion|empresa\/invitacion|restablecer|ingresar\/enlace)(\/|$)/i;

// The page the form was on (same site only), so "Reload this page" opens a page, not the form's address.
function backTo(req) {
  if (!req.get('referer')) return null;
  try {
    const u = new URL(req.get('referer') || '', `${req.protocol}://${req.get('host')}`);
    if (u.host === req.get('host') && u.pathname.startsWith('/')) return u.pathname.replace(/^\/[/\\]+/, '/') + u.search + u.hash;   // never "//otro-sitio.com"
  } catch { /* no usable referer */ }
  return null;
}

function csrfProtect(req, res, next) {
  if (req.method === 'GET' || req.method === 'HEAD') return next();
  if (UPLOAD_ROUTE.test(req.path) && req.is('multipart/form-data')) return next();
  if (!csrfValid(req)) return res.status(403).render('error', { title: '403', code: 403 });
  next();
}

// ---------- access control ----------
// After signing in, go back to the page asked for; after a form sent without a session, to the page the form was on
// (its own address answers only to a POST, so it would be a 404).
const nextAfterSignIn = (req, home) => '/ingresar?next=' + encodeURIComponent(req.method === 'GET' || req.method === 'HEAD' ? req.originalUrl : (req.get('referer') && backTo(req)) || home);

function requireAuth(req, res, next) {
  if (!req.user && req.method !== 'GET' && req.method !== 'HEAD') return res.redirect(nextAfterSignIn(req, '/portal'));
  // Someone new asking for a consultation is shown how to get one, not a sign-in wall.
  // The booking page itself is public at /consulta; changing a booked one needs the account.
  if (!req.user && /^\/portal\/consulta(\?|$)/.test(req.originalUrl) && !/[?&]cambiar=/.test(req.originalUrl)) return res.redirect('/consulta' + req.originalUrl.slice('/portal/consulta'.length));
  if (!req.user && req.originalUrl.startsWith('/portal/consulta')) return res.redirect('/registro?next=' + encodeURIComponent(req.originalUrl));
  if (!req.user) return res.redirect(nextAfterSignIn(req, '/portal'));
  // An account a lawyer opened (src/invites.js): the terms come first.
  if (req.user.terms_pending && req.user.role === 'client') return res.redirect('/bienvenida');
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user) return res.redirect(nextAfterSignIn(req, '/admin'));
  // Do not reveal that the admin area exists to non-admins.
  if (req.user.role !== 'admin') return res.status(404).render('error', { title: '404', code: 404 });
  next();
}

// Only allow redirects to local paths.
function safeNext(next, fallback = '/') {
  const s = String(next || '');
  // No control characters either: browsers drop a tab or a line break, and "/<tab>/otro-sitio.com" would leave the site.
  return /^\/(?![/\\])[^\u0000-\u001f\u007f]*$/.test(s) ? s : fallback;
}

// ---------- rate limiting (in-memory, per process) ----------
const buckets = new Map();
function rateLimited(key, max, windowMs) {
  if (process.env.RATE_LIMIT === 'off' && !PROD) return false; // test suites only
  const t = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < t) {
    buckets.set(key, { count: 1, reset: t + windowMs });
    return false;
  }
  b.count += 1;
  return b.count > max;
}
setInterval(() => {
  const t = Date.now();
  for (const [k, b] of buckets) if (b.reset < t) buckets.delete(k);
}, 60_000).unref();

// The visitor's address (rate limits, the record of a signature, a hire or a sign-in). On Fly.io the last address in
// X-Forwarded-For is the app's own, so everybody would share one; Fly's proxy names the visitor in Fly-Client-IP on
// every request, whatever the visitor sent. Only on Fly (FLY_APP_NAME is set there): anywhere else a visitor could
// write that header, and then, or without a valid one, the address stays the one Express works out.
function clientAddress(req, res, next) {
  const ip = process.env.FLY_APP_NAME ? String(req.get('fly-client-ip') || '').trim() : '';
  if (ip && require('node:net').isIP(ip)) Object.defineProperty(req, 'ip', { value: ip, configurable: true, enumerable: true });
  next();
}

function securityHeaders(req, res, next) {
  res.set({
    'Content-Security-Policy':
      "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
    'X-Frame-Options': 'DENY',
    // Only our own pages may ask for the camera and microphone (video calls, voice notes, the scanner) or share the
    // screen, and the site asks for nothing else.
    'Permissions-Policy': 'camera=(self), microphone=(self), display-capture=(self), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), hid=(), midi=()',
  });
  // The site's own SVG artwork animates with a style block inside the file. Those files get a policy
  // that allows only that: no scripts, no network, nothing else.
  if (/^\/img\/[\w-]+\.svg$/.test(req.path)) res.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");
  if (PROD) res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
}

module.exports = {
  backTo,
  clientAddress,
  PROD,
  PRIVATE_PAGE,
  hashPassword,
  verifyPassword,
  parseCookies,
  cookieOpts,
  createSession,
  destroySession,
  loadUser,
  ensureCsrf,
  csrfValid,
  csrfProtect,
  requireAuth,
  requireAdmin,
  safeNext,
  rateLimited,
  securityHeaders,
};
