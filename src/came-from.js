// Cómo nos encontró: where a new client first came from, so the firm sees which channel brings clients
// (Despacho → Embudo, and the client's page). On a visitor's first page it keeps one short word in a first-party
// cookie for 30 days: the link's utm_source (the firm tags its own posts: juris.do/?utm_source=grupo-ny) or the
// site that linked here (google, facebook…). Nothing else about the visit is kept; an account created then stores it.
const { run, all } = require('./db');
const { BOT } = require('./funnel-stats');

const COOKIE = 'origen';
const DAYS = 30;
const KNOWN = [
  [/(^|\.)google\./, 'google'], [/(^|\.)bing\.com$/, 'bing'], [/(^|\.)duckduckgo\.com$/, 'duckduckgo'], [/(^|\.)yahoo\./, 'yahoo'],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, 'facebook'], [/(^|\.)instagram\.com$/, 'instagram'], [/(^|\.)(t\.co|twitter\.com|x\.com)$/, 'x'],
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, 'linkedin'], [/(^|\.)(whatsapp\.com|wa\.me)$/, 'whatsapp'], [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube'],
  [/(^|\.)tiktok\.com$/, 'tiktok'], [/(^|\.)chatgpt\.com$/, 'chatgpt'],
];

const clean = (s) => String(s || '').toLowerCase().trim().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

// The word for this request, or '' (own pages, no referrer, a robot).
function sourceOf(req) {
  const utm = clean(req.query && req.query.utm_source);
  if (utm) return utm;
  let host = '';
  try { host = new URL(String(req.get('referer') || '')).hostname.toLowerCase().replace(/^www\./, ''); } catch { return ''; }
  if (!host || host === String(req.hostname || '').toLowerCase().replace(/^www\./, '')) return '';
  if (/(^|\.)juris\.do$|fly\.dev$|onrender\.com$|^localhost$|^127\./.test(host)) return '';
  for (const [re, name] of KNOWN) if (re.test(host)) return name;
  return clean(host);
}

// Middleware: the first source wins and is kept until an account is created (or 30 days).
function mark(req, res, next) {
  if (req.method === 'GET' && !req.user && !req.replayView && !(req.cookies && req.cookies[COOKIE])) {
    const ua = String(req.get('user-agent') || '');
    const src = ua && !BOT.test(ua) ? sourceOf(req) : '';
    if (src) res.cookie(COOKIE, src, require('./security').cookieOpts({ maxAge: DAYS * 864e5 }));
  }
  next();
}

function note(userId, req, res) {
  const src = clean(req.cookies && req.cookies[COOKIE]);
  if (src) run('UPDATE users SET came_from = ? WHERE id = ? AND came_from IS NULL', src, userId);
  if (req.cookies && req.cookies[COOKIE]) res.clearCookie(COOKIE, require('./security').cookieOpts());
}

// New clients since `from` (YYYY-MM-DD) per source, with their cases sent, hired and paid.
function report(from) {
  return all(`SELECT COALESCE(u.came_from, '') AS src, COUNT(DISTINCT u.id) AS accounts,
      COUNT(c.id) AS sent, SUM(CASE WHEN c.quote_accepted_at IS NOT NULL THEN 1 ELSE 0 END) AS hired,
      SUM(CASE WHEN c.payment_status = 'paid' THEN 1 ELSE 0 END) AS paid
    FROM users u LEFT JOIN cases c ON c.user_id = u.id
    WHERE u.role = 'client' AND u.created_at >= ? GROUP BY src ORDER BY accounts DESC, sent DESC`, from);
}

module.exports = { COOKIE, DAYS, clean, sourceOf, mark, note, report };
