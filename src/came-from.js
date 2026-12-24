// Cómo nos encontró: where a new client first came from, so the firm sees which channel brings clients
// (Despacho → Embudo, and the client's page). On a visitor's first page it keeps one short word in a first-party
// cookie for 30 days: the link's utm_source (the firm tags its own posts: juris.do/?utm_source=grupo-ny) or the
// site that linked here (google, facebook…). Nothing else about the visit is kept; an account created then stores it.
const { run, all } = require('./db');
const { BOT } = require('./funnel-stats');

const COOKIE = 'origen';
const DAYS = 30;
// First match wins: Gemini and Gmail live under google.com, so they go before Google's search.
const KNOWN = [
  [/(^|\.)(chatgpt|openai)\.com$/, 'chatgpt'], [/(^|\.)claude\.ai$/, 'claude'], [/(^|\.)perplexity\.ai$/, 'perplexity'],
  [/^(gemini|bard)\.google\.com$/, 'gemini'], [/^copilot\.(microsoft\.com|cloud\.microsoft|com)$/, 'copilot'], [/(^|\.)(grok\.com|x\.ai)$/, 'grok'],
  [/(^|\.)meta\.ai$/, 'meta-ai'], [/(^|\.)mistral\.ai$/, 'mistral'], [/(^|\.)deepseek\.com$/, 'deepseek'], [/(^|\.)you\.com$/, 'you.com'],
  [/^mail\.google\.com$|^outlook\.(live|office|office365)\.com$|^mail\.yahoo\.com$/, 'correo'],
  [/(^|\.)google\./, 'google'], [/(^|\.)bing\.com$/, 'bing'], [/(^|\.)duckduckgo\.com$/, 'duckduckgo'], [/(^|\.)yahoo\./, 'yahoo'],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, 'facebook'], [/(^|\.)instagram\.com$/, 'instagram'], [/(^|\.)(t\.co|twitter\.com|x\.com)$/, 'x'],
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, 'linkedin'], [/(^|\.)(whatsapp\.com|wa\.me)$/, 'whatsapp'], [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube'],
  [/(^|\.)tiktok\.com$/, 'tiktok'],
];
// Assistants that answer with links: a visit from one is somebody who asked it and followed the link.
const AI = ['chatgpt', 'claude', 'perplexity', 'gemini', 'copilot', 'grok', 'meta-ai', 'mistral', 'deepseek', 'you.com'];
const CHANNEL = { __proto__: null, correo: 'email', direct: 'direct', '': 'direct' };
for (const x of AI) CHANNEL[x] = 'ai';
for (const x of ['google', 'bing', 'duckduckgo', 'yahoo']) CHANNEL[x] = 'search';
for (const x of ['facebook', 'instagram', 'x', 'linkedin', 'whatsapp', 'youtube', 'tiktok']) CHANNEL[x] = 'social';
// The one word for a source, whichever way it came: ChatGPT tags its own links "chatgpt.com", and totals written
// before a site had its word hold the bare address.
function canon(src) {
  const s = String(src || '');
  if (s === 'openai') return 'chatgpt';
  for (const [re, name] of KNOWN) if (re.test(s)) return name;
  return s;
}
const channelOf = (src) => CHANNEL[canon(src)] || 'other';
const NAMES = { __proto__: null, chatgpt: 'ChatGPT', claude: 'Claude', perplexity: 'Perplexity', gemini: 'Gemini', copilot: 'Copilot', grok: 'Grok', 'meta-ai': 'Meta AI', mistral: 'Mistral', deepseek: 'DeepSeek',
  google: 'Google', bing: 'Bing', duckduckgo: 'DuckDuckGo', yahoo: 'Yahoo', facebook: 'Facebook', instagram: 'Instagram', x: 'X', linkedin: 'LinkedIn', whatsapp: 'WhatsApp', youtube: 'YouTube', tiktok: 'TikTok' };
const nameOf = (src, tr) => { const s = canon(src); return s === '' || s === 'direct' ? tr('Directo o sin saber', 'Direct or unknown', 'Direkt oder unbekannt') : s === 'correo' ? tr('Correo', 'Email', 'E-Mail') : NAMES[s] || s; };

const clean = (s) => String(s || '').toLowerCase().trim().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

// The word for this request, or '' (own pages, no referrer, a robot).
function sourceOf(req) {
  const utm = clean(req.query && req.query.utm_source);
  if (utm) return canon(utm);
  let host = '';
  try { host = new URL(String(req.get('referer') || '')).hostname.toLowerCase().replace(/^www\./, ''); } catch { return ''; }
  if (!host || host === String(req.hostname || '').toLowerCase().replace(/^www\./, '')) return '';
  if (/(^|\.)juris\.do$|fly\.dev$|onrender\.com$|^localhost$|^127\./.test(host)) return '';
  return clean(canon(host));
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
  const by = new Map();
  // `from` is a day in Santo Domingo, which starts at 04:00 UTC.
  for (const r of all(`SELECT COALESCE(u.came_from, '') AS src, COUNT(DISTINCT u.id) AS accounts,
      COUNT(c.id) AS sent, SUM(CASE WHEN c.quote_accepted_at IS NOT NULL THEN 1 ELSE 0 END) AS hired,
      SUM(CASE WHEN c.payment_status = 'paid' THEN 1 ELSE 0 END) AS paid
    FROM users u LEFT JOIN cases c ON c.user_id = u.id
    WHERE u.role = 'client' AND u.created_at >= ? GROUP BY src`, from + 'T04:00:00Z')) {
    const src = canon(r.src), t = by.get(src) || { src, accounts: 0, sent: 0, hired: 0, paid: 0 };
    for (const k of ['accounts', 'sent', 'hired', 'paid']) t[k] += r[k] || 0;
    by.set(src, t);
  }
  return [...by.values()].sort((a, b) => b.accounts - a.accounts || b.sent - a.sent);
}

module.exports = { AI, canon, channelOf, nameOf, COOKIE, DAYS, clean, sourceOf, mark, note, report };
