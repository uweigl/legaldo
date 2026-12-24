// Estadísticas (Despacho → /admin/estadisticas): visitors, pages, sources, speed and the firm's key numbers over time.
// Counts only, per day, like the Embudo: no cookie, no IP and nothing about the person is stored. A visitor is
// told apart within one day by a hash of the connection and browser with a salt that lives only in memory and
// changes every day, so the same person cannot be followed from one day to the next (and a restart starts the
// day's list afresh: the visitor count is close, not exact). Search robots and the firm's lawyers are not counted.
const crypto = require('crypto');
const { get, all, run, db } = require('./db');
const { todayDR } = require('./slots');
const { BOT, since } = require('./funnel-stats');

// ---------- counting ----------
let pending = new Map();          // "day|kind|key" → n, written every minute (and before a report)
let today = '', salt = null, seen = new Set();
const add = (day, kind, key, n = 1) => { const k = day + '|' + kind + '|' + key; pending.set(k, (pending.get(k) || 0) + n); };

function flush() {
  if (!pending.size) return;
  const rows = pending; pending = new Map();
  try {
    db.exec('BEGIN');
    for (const [k, n] of rows) {
      const [day, kind, ...rest] = k.split('|');
      run(`INSERT INTO site_daily (day, kind, key, n) VALUES (?,?,?,?)
           ON CONFLICT(day, kind, key) DO UPDATE SET n = n + excluded.n`, day, kind, rest.join('|'), n);
    }
    db.exec('COMMIT');
  } catch (e) {
    // On a full disk SQLite may have rolled back by itself already, and a second ROLLBACK throws.
    try { db.exec('ROLLBACK'); } catch { /* nothing open */ }
    console.error('site-stats flush', e.message);
  }
}

// Work done after a page has gone out has no request left to report to: an error thrown there (a full disk) would
// end the whole server. Counting visits is never worth that, so it is logged, at most once a minute.
let lastTrouble = 0;
const counting = (fn) => () => {
  try { fn(); } catch (e) {
    if (Date.now() - lastTrouble > 60e3) { lastTrouble = Date.now(); console.error('site-stats', e.message); }
  }
};

function device(ua) {
  if (/iPad|Tablet|PlayBook|Silk|Kindle|Android(?!.*Mobile)/i.test(ua)) return 'tablet';
  if (/Mobi|iPhone|iPod|Android|Windows Phone/i.test(ua)) return 'phone';
  return 'computer';
}

// The region of the browser's first language (es-US → US): a rough hint of where visitors are, without any lookup.
function region(header) {
  const m = /^[a-z]{2,3}-([A-Za-z]{2})\b/.exec(String(header || '').trim());
  return m ? m[1].toUpperCase() : '';
}

// Browser and system families, from the browser's own name for itself.
function osOf(ua) {
  return /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS X|Macintosh/.test(ua) ? 'macOS'
    : /CrOS/.test(ua) ? 'ChromeOS' : /Linux/.test(ua) ? 'Linux' : 'other';
}
function browserOf(ua) {
  return /Edg\//.test(ua) ? 'Edge' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /OPR\/|Opera/.test(ua) ? 'Opera' : /FBAN|FBAV|Instagram/.test(ua) ? 'Facebook / Instagram'
    : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'other';
}

// The tag of a link (utm_*), cleaned to short words.
const tag = (v) => String(v || '').toLowerCase().trim().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

// ---------- visits ----------
// A visit is the pages one visitor opens with less than 30 minutes between them. It is kept in memory only while it
// lasts; when it ends, only totals are written: how many pages, how long, the first three pages, the last page.
const VISIT_GAP = 30 * 60e3;
const visits = new Map();   // visitor code → { start, last, n, pages[], src, camp, goals:Set }
const bucket = (n, edges) => { for (const [lim, label] of edges) if (n <= lim) return label; return edges[edges.length - 1][1]; };
const PAGES_B = [[1, '1'], [2, '2'], [4, '3-4'], [9, '5-9'], [Infinity, '10+']];
const SECS_B = [[10, '0-10s'], [60, '10-60s'], [180, '1-3m'], [600, '3-10m'], [1800, '10-30m'], [Infinity, '30m+']];
function closeVisit(v) {
  const day = drDayOf(v.last);
  add(day, 'visits', '');
  add(day, 'visit_pages', bucket(v.n, PAGES_B));
  add(day, 'visit_secs', bucket(Math.round((v.last - v.start) / 1000), SECS_B));
  if (v.n === 1) add(day, 'bounce', '');
  if (v.pages.length) { add(day, 'exit', v.pages[v.pages.length - 1]); add(day, 'journey', v.pages.slice(0, 3).join(' › ')); }
}
function sweepVisits(all = false) {
  const t = Date.now();
  for (const [k, v] of visits) if (all || t - v.last > VISIT_GAP) { closeVisit(v); visits.delete(k); }
}
const drDayOf = (ms) => new Date(ms - 4 * 3600e3).toISOString().slice(0, 10);
function visitPage(req, who, p, day) {
  const t = Date.now();
  let v = visits.get(who);
  if (v && t - v.last > VISIT_GAP) { closeVisit(v); v = null; }
  if (!v) {
    const src = require('./came-from').sourceOf(req) || 'direct';
    const camp = tag(req.query && req.query.utm_campaign);
    const medium = tag(req.query && req.query.utm_medium);
    v = { start: t, last: t, n: 0, pages: [], src, camp, goals: new Set() };
    visits.set(who, v);
    add(day, 'visit_src', src);
    if (camp || medium) add(day, 'campaign', [src, medium || '-', camp || '-'].join(' / '));
  } else if (p && v.pages.length && v.pages[v.pages.length - 1] !== p) add(day, 'step', v.pages[v.pages.length - 1] + ' › ' + p);
  v.last = t; v.n++;
  if (p && v.pages[v.pages.length - 1] !== p) { v.pages.push(p); if (v.pages.length > 40) v.pages.shift(); }
}

// Something a visit led to (intake opened, case sent, consultation booked, Leo chat, account, a contact link):
// counted once per visit, per source and per campaign. Nothing about the person.
const GOALS_ALL = ['intake', 'case', 'consult', 'leo', 'account', 'whatsapp', 'phone', 'email'];
function whoOf(req) {
  const ua = human(req);
  if (!ua || !salt || (req.user && req.user.role === 'admin')) return null;
  return crypto.createHmac('sha256', salt).update(String(req.ip) + '|' + ua).digest('base64').slice(0, 16);
}
function goal(req, name) {
  if (!GOALS_ALL.includes(name)) return;
  require('./visitor-profiles').goal(req, name);   // only for a visitor who said yes
  const who = whoOf(req), day = todayDR();
  const v = who && visits.get(who);
  if (v && v.goals.has(name)) return;
  if (v) v.goals.add(name);
  add(day, 'goal', name);
  add(day, 'goal_src', (v ? v.src : 'unknown') + '|' + name);
  if (v && v.camp) add(day, 'goal_camp', v.camp + '|' + name);
}

// What page this was: public paths as they are; anything private (one person's pages) only as its area.
function pageOf(p) {
  if (/^\/restablecer(\/|$)/.test(p)) return '/restablecer';   // the rest is that person's one-time key
  if (/^\/(portal|cuenta|documentos|sala|bienvenida|invitacion|empresa\/invitacion|ingresar\/enlace)(\/|$)/.test(p)) return '/portal';
  if (p.length > 120 || !/^\/[\w\-./%~]*$/.test(p)) return '';
  return p.length > 1 ? p.replace(/\/+$/, '') : p;
}

const human = (req) => { const ua = String(req.get('user-agent') || ''); return ua && !BOT.test(ua) ? ua : ''; };
const SKIP = /^\/(admin|salud|leo-chat|metricas-web|buscar\.json|leo\.json|leo-pasos|sw\.js|manifest|robots\.txt|sitemap|llms|favicon)|\.(txt|xml|json|ics|pdf|zip|png|jpe?g|svg|webp|ico|css|js|woff2?)$/;

// Robots by the name they give (Buscadores e IA). A robot can claim any name; these are counts, not proof.
const CRAWLERS = [
  ['Googlebot', /Googlebot|Google-InspectionTool|GoogleOther|Storebot-Google/i, 'search'], ['Bingbot', /bingbot|BingPreview/i, 'search'],
  ['DuckDuckBot', /DuckDuckBot/i, 'search'], ['DuckAssistBot', /DuckAssistBot/i, 'ai'], ['YandexBot', /Yandex/i, 'search'], ['Baiduspider', /Baiduspider/i, 'search'],
  ['Applebot', /Applebot/i, 'search'], ['SeznamBot', /SeznamBot/i, 'search'], ['Naver', /Yeti\//i, 'search'], ['PetalBot', /PetalBot/i, 'search'],
  ['GPTBot', /GPTBot/i, 'ai'], ['OAI-SearchBot', /OAI-SearchBot/i, 'ai'], ['ChatGPT-User', /ChatGPT-User/i, 'ai'],
  ['ClaudeBot', /ClaudeBot/i, 'ai'], ['Claude-SearchBot', /Claude-SearchBot/i, 'ai'], ['Claude-User', /Claude-User/i, 'ai'],
  ['PerplexityBot', /PerplexityBot/i, 'ai'], ['Perplexity-User', /Perplexity-User/i, 'ai'], ['CCBot', /CCBot/i, 'ai'],
  ['Meta', /meta-externalagent|meta-externalfetcher/i, 'ai'], ['Amazonbot', /Amazonbot/i, 'ai'], ['Bytespider', /Bytespider/i, 'ai'],
  ['MistralAI-User', /MistralAI/i, 'ai'], ['cohere-ai', /cohere/i, 'ai'],
  ['WhatsApp', /WhatsApp/i, 'preview'], ['Facebook', /facebookexternalhit|facebookcatalog/i, 'preview'], ['X', /Twitterbot/i, 'preview'],
  ['LinkedIn', /LinkedInBot/i, 'preview'], ['Telegram', /TelegramBot/i, 'preview'], ['Slack', /Slackbot/i, 'preview'],
  ['AhrefsBot', /AhrefsBot/i, 'seo'], ['SemrushBot', /SemrushBot/i, 'seo'],
];
const crawlerOf = (ua) => { for (const [name, re, group] of CRAWLERS) if (re.test(ua)) return { name, group }; return { name: 'other', group: 'other' }; };
const GROUP = Object.fromEntries(CRAWLERS.map(([n, , g]) => [n, g]));
const CRAWL_FILES = /^\/(robots\.txt|sitemap\.xml|llms\.txt|llms-full\.txt)$/;

// Who is on the site now: the last page of each visitor in the last 30 minutes, in memory only.
const live = new Map();   // visitor code → { at, page }
function liveNow() {
  const t = Date.now(), pages = {};
  let five = 0, thirty = 0;
  for (const [k, v] of live) {
    if (t - v.at > 30 * 60e3) { live.delete(k); continue; }
    thirty++; if (t - v.at <= 5 * 60e3) five++;
    if (v.page) pages[v.page] = (pages[v.page] || 0) + 1;
  }
  return { five, thirty, pages: top(pages, 8) };
}

// Santo Domingo is UTC−4 all year: weekday (0 = Sunday) and hour there.
const drClock = () => { const d = new Date(Date.now() - 4 * 3600e3); return d.getUTCDay() + '-' + d.getUTCHours(); };

function countRobot(req, res, ua) {
  const t0 = Date.now();
  res.on('finish', counting(() => {
    const day = todayDR(), c = crawlerOf(ua);
    if (CRAWL_FILES.test(req.path)) { add(day, 'crawlfile', c.name + ' ' + req.path); return; }
    if (res.statusCode >= 400) { add(day, 'crawl_err', c.name); return; }
    if (!String(res.get('content-type') || '').startsWith('text/html')) return;
    add(day, 'crawler', c.name);
    if (c.name !== 'other') add(day, 'crawled', pageOf(req.path) || '');
    if (Date.now() - t0 > 1000) add(day, 'crawl_slow', c.name);
  }));
}

// Middleware: once a page has gone out, count it.
function track(req, res, next) {
  if (req.method !== 'GET' || req.replayView || /^\/admin(\/|$)/.test(req.path) || (req.user && req.user.role === 'admin')) return next();
  const raw = String(req.get('user-agent') || '');
  if (raw && BOT.test(raw)) { countRobot(req, res, raw); return next(); }
  if (SKIP.test(req.path)) return next();
  const ua = human(req);
  if (!ua) return next();
  const t0 = process.hrtime.bigint();
  res.on('finish', counting(() => {
    const type = String(res.get('content-type') || '');
    if (!type.startsWith('text/html')) return;
    const day = todayDR();
    if (res.statusCode === 404) { const p = pageOf(req.path); if (p) add(day, 'notfound', p); return; }
    if (res.statusCode >= 500) { add(day, 'errors', ''); return; }
    if (res.statusCode !== 200) return;
    if (day !== today) { today = day; salt = crypto.randomBytes(16); seen = new Set(); }
    const who = crypto.createHmac('sha256', salt).update(String(req.ip) + '|' + ua).digest('base64').slice(0, 16);
    const fresh = !seen.has(who);
    if (fresh) {
      seen.add(who); add(day, 'visitors', ''); add(day, 'device', device(ua)); add(day, 'region', region(req.get('accept-language')));
      add(day, 'os', osOf(ua)); add(day, 'browser', browserOf(ua));
      // The hosting edge that answered (Fly.io names the nearest one): where visitors are, roughly, with no lookup.
      const edge = tag(req.get('fly-region')); if (edge) add(day, 'edge', edge);
    }
    add(day, 'views', '');
    const p = pageOf(req.path);
    if (p) add(day, 'page', p);
    // The first page of a visit: nothing on our own site linked to it.
    let refHost = '';
    try { refHost = new URL(String(req.get('referer') || '')).hostname.replace(/^www\./, ''); } catch {}
    if (p && refHost !== String(req.hostname || '').replace(/^www\./, '')) add(day, 'entry', p);
    add(day, 'hour', drClock());
    visitPage(req, who, p, day);
    const v = visits.get(who);
    // The service this page is about (a service page, or the intake with one chosen): the profile's interests.
    const sm = /^\/servicios\/([\w-]+)$/.exec(req.path), svc = sm ? sm[1] : /^\/empezar(\/|$)/.test(req.path) ? String(req.query.servicio || '') : '';
    require('./visitor-profiles').page(req, p, { src: v && v.src, camp: v && v.camp, device: device(ua), lang: req.lang, service: svc });
    if (/^\/empezar(\/|$)/.test(req.path)) goal(req, 'intake');
    live.set(who, { at: Date.now(), page: p });
    add(day, 'lang', ['es', 'en', 'de'].includes(req.lang) ? req.lang : 'es');
    const src = require('./came-from').sourceOf(req);
    if (src) add(day, 'source', src);
    const ms = Number(process.hrtime.bigint() - t0) / 1e6;
    add(day, 'server_ms', '', Math.round(ms)); add(day, 'server_n', '');
    add(day, 'server', ms < 200 ? 'fast' : ms < 1000 ? 'ok' : 'slow');
  }));
  next();
}

// Core Web Vitals from the visitor's browser (public/js/app.js), rated with Google's thresholds.
const VITALS = { lcp: [2500, 4000], inp: [200, 500], cls: [0.1, 0.25] };
function vital(req) {
  if (!human(req) || (req.user && req.user.role === 'admin')) return;
  const day = todayDR(), b = req.body || {};
  // How the page was read: seconds it was in view, how far down it was scrolled, the screen width.
  const page = pageOf(String(b.page || '').split('?')[0]);
  const secs = Math.round(Number(b.secs)), scroll = Math.round(Number(b.scroll)), w = Math.round(Number(b.w));
  if (page && page !== '/portal' && Number.isFinite(secs) && secs >= 0 && secs <= 3600) {
    add(day, 'read_secs', page, secs); add(day, 'read_n', page);
    require('./visitor-profiles').read(req, page, secs, Number.isFinite(scroll) && scroll >= 0 && scroll <= 100 ? scroll : null);
    if (Number.isFinite(scroll) && scroll >= 0 && scroll <= 100) add(day, 'scroll', page + '|' + (scroll >= 90 ? '100' : scroll >= 75 ? '75' : scroll >= 50 ? '50' : scroll >= 25 ? '25' : '0'));
  }
  if (Number.isFinite(w) && w > 0 && w < 10000) add(day, 'screen', w < 360 ? '<360' : w < 480 ? '360-479' : w < 768 ? '480-767' : w < 1024 ? '768-1023' : w < 1440 ? '1024-1439' : '1440+');
  for (const c of String(b.clicks || '').split(',')) if (['whatsapp', 'phone', 'email'].includes(c)) goal(req, c);
  for (const [k, [good, poor]] of Object.entries(VITALS)) {
    const v = Number(req.body && req.body[k]);
    if (!Number.isFinite(v) || v < 0 || v > (k === 'cls' ? 10 : 120000)) continue;
    add(day, 'vital', k + ':' + (v <= good ? 'good' : v <= poor ? 'fair' : 'poor'));
  }
}

setInterval(() => { sweepVisits(); flush(); }, 60e3).unref();
process.on('exit', () => { sweepVisits(true); flush(); });

// Searches in the site's search box (public/js/app.js): only the words, cleaned like the misses
// (anything with a number or an @ is dropped whole), how many results, and which result was opened.
function searched(req, kind) {
  if (!human(req) || (req.user && req.user.role === 'admin')) return;
  const raw = String((req.query && req.query.q) || '');
  const q = raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (/[\d@]/.test(raw) || q.length < 3 || q.length > 50 || q.split(' ').length > 6) return;
  const day = todayDR();
  if (kind === 'pick') { const to = pageOf(String(req.query.to || '').split('#')[0].split('?')[0]); if (to) { add(day, 'search_pick', q + ' › ' + to); require('./visitor-profiles').search(req, q, to); } return; }
  add(day, 'search', q);
  require('./visitor-profiles').search(req, q);
  if (Number(req.query.n) === 0) add(day, 'search_none', q);
}

// ---------- reading ----------
const nextDay = (d) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + 1); return x.toISOString().slice(0, 10); };
function daysFrom(from, to) { const out = []; for (let d = from; d <= to; d = nextDay(d)) out.push(d); return out; }

// Dates in the database are UTC; Santo Domingo is UTC−4 all year, so the day there is 4 hours behind.
const drDay = (iso) => (iso ? new Date(Date.parse(iso) - 4 * 3600e3).toISOString().slice(0, 10) : null);

// The firm's own numbers per day, from the records themselves.
function firmDaily(from, to) {
  const by = {};
  const bump = (day, k, n = 1) => { if (!day || day < from || day > to) return; (by[day] = by[day] || {})[k] = (by[day][k] || 0) + n; };
  const fromIso = new Date(Date.parse(from + 'T00:00:00Z') - 86400e3).toISOString();
  for (const u of all(`SELECT created_at FROM users WHERE role = 'client' AND created_at >= ?`, fromIso)) bump(drDay(u.created_at), 'accounts');
  for (const c of all('SELECT created_at FROM cases WHERE created_at >= ?', fromIso)) bump(drDay(c.created_at), 'cases');
  for (const c of all('SELECT quote_accepted_at FROM cases WHERE quote_accepted_at >= ?', fromIso)) bump(drDay(c.quote_accepted_at), 'hired');
  for (const k of all(`SELECT created_at FROM consultations WHERE created_at >= ?`, fromIso)) bump(drDay(k.created_at), 'consults');
  for (const l of all('SELECT started_at FROM leo_chats WHERE started_at >= ?', fromIso)) bump(drDay(l.started_at), 'leo');
  for (const g of collected(fromIso)) bump(drDay(g.at), 'money_' + g.cur, g.amount);
  return by;
}

// Payments the firm confirmed (first payment or advance, and balance), the same way Cobros counts them.
function collected(fromIso) {
  const pay = require('./pay');
  const out = [];
  const rows = all(`SELECT c.*, (SELECT MAX(created_at) FROM case_events e WHERE e.case_id = c.id AND e.kind = 'paid') AS paid_at,
      (SELECT MAX(created_at) FROM case_events e WHERE e.case_id = c.id AND e.kind = 'balance_paid') AS balance_at
    FROM cases c WHERE c.payment_status = 'paid' OR c.balance_status = 'paid'`);
  for (const c of rows) {
    let p; try { p = pay.plan(c); } catch { continue; }
    const cur = c.quote_currency || 'DOP';
    const at = c.payment_status === 'paid' ? (c.paid_at || c.updated_at) : null;
    if (at && at >= fromIso && p.first) out.push({ at, cur, amount: p.first, service: c.service_id });
    if (c.balance_status === 'paid' && p.balance && c.balance_at && c.balance_at >= fromIso) out.push({ at: c.balance_at, cur, amount: p.balance, service: c.service_id });
  }
  return out;
}

function sumsBetween(from, to, kinds) {
  const t = {};
  for (const r of all(`SELECT kind, key, SUM(n) AS n FROM site_daily WHERE day BETWEEN ? AND ? AND kind IN (${kinds.map(() => '?').join(',')}) GROUP BY kind, key`, from, to, ...kinds)) {
    (t[r.kind] = t[r.kind] || {})[r.key] = r.n;
  }
  return t;
}

const top = (o, n = 12) => Object.entries(o || {}).map(([key, v]) => ({ key, n: v })).sort((a, b) => b.n - a.n || a.key.localeCompare(b.key)).slice(0, n);

function totals(from, to) {
  const s = sumsBetween(from, to, ['visitors', 'views']);
  const f = firmDaily(from, to);
  const t = { visitors: (s.visitors || {})[''] || 0, views: (s.views || {})[''] || 0, accounts: 0, cases: 0, hired: 0, consults: 0, leo: 0, money: {} };
  for (const d of Object.values(f)) for (const [k, v] of Object.entries(d)) {
    if (k.startsWith('money_')) t.money[k.slice(6)] = (t.money[k.slice(6)] || 0) + v; else t[k] += v;
  }
  return t;
}

// Everything the page shows for the last `days` days, with the period before it to compare.
function report(days, { daily = false } = {}) {
  flush();
  const to = todayDR(), from = since(days);
  const prevTo = (() => { const x = new Date(from + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() - 1); return x.toISOString().slice(0, 10); })();
  const prevFrom = (() => { const x = new Date(prevTo + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() - (days - 1)); return x.toISOString().slice(0, 10); })();
  const counted = get('SELECT MIN(day) AS d FROM site_daily');

  // Per day (or per week for long periods, so bars stay readable).
  const site = {};
  for (const r of all(`SELECT day, kind, SUM(n) AS n FROM site_daily WHERE day BETWEEN ? AND ? AND kind IN ('visitors','views') GROUP BY day, kind`, from, to)) (site[r.day] = site[r.day] || {})[r.kind] = r.n;
  const firm = firmDaily(from, to);
  const allDays = daysFrom(from, to);
  const step = days > 90 && !daily ? 7 : 1;
  const series = [];
  for (let i = 0; i < allDays.length; i += step) {
    const span = allDays.slice(i, i + step);
    const x = { day: span[0], end: span[span.length - 1], visitors: 0, views: 0, accounts: 0, cases: 0, hired: 0, consults: 0, leo: 0, money: {} };
    for (const d of span) {
      const s = site[d] || {}, f = firm[d] || {};
      x.visitors += s.visitors || 0; x.views += s.views || 0;
      for (const [k, v] of Object.entries(f)) { if (k.startsWith('money_')) x.money[k.slice(6)] = (x.money[k.slice(6)] || 0) + v; else x[k] += v; }
    }
    series.push(x);
  }

  const s = sumsBetween(from, to, ['page', 'entry', 'hour', 'source', 'lang', 'device', 'region', 'notfound', 'server', 'server_ms', 'server_n', 'errors', 'vital']);
  // When people visit: page views per weekday (0 = Sunday) and hour, Santo Domingo time.
  const hours = Array.from({ length: 7 }, () => Array(24).fill(0));
  for (const [k, n] of Object.entries(s.hour || {})) { const [d, h] = k.split('-').map(Number); if (hours[d] && h >= 0 && h < 24) hours[d][h] += n; }
  const vit = {};
  for (const [k, n] of Object.entries(s.vital || {})) { const [m, r] = k.split(':'); (vit[m] = vit[m] || { good: 0, fair: 0, poor: 0, n: 0 })[r] += n; vit[m].n += n; }
  const sn = (s.server_n || {})[''] || 0;
  const canon = require('./came-from').canon, sources = {};
  for (const [k, n] of Object.entries(s.source || {})) sources[canon(k)] = (sources[canon(k)] || 0) + n;
  // Visits are counted from one day on: against a period without them (or half with them) they cannot be compared,
  // and cases sent before that day had no visit counted, so they stay out of the rate.
  const since0 = counted && counted.d, siteBefore = Boolean(since0 && since0 <= prevFrom);
  const rateFrom = since0 && since0 > from ? since0 : from, rate = totals(rateFrom, to);
  return {
    siteBefore, rate: { from: rateFrom, visitors: rate.visitors, cases: rate.cases },
    days, from, to, step, countingSince: counted && counted.d,
    now: totals(from, to), before: totals(prevFrom, prevTo), prevFrom, prevTo,
    series,
    pages: top(s.page, 15), entries: top(s.entry, 10), hours, sources: top(sources, 12), langs: top(s.lang), devices: top(s.device), regions: top(s.region, 10), notfound: top(s.notfound, 10),
    speed: { n: sn, avg: sn ? Math.round(((s.server_ms || {})[''] || 0) / sn) : null, fast: (s.server || {}).fast || 0, ok: (s.server || {}).ok || 0, slow: (s.server || {}).slow || 0, errors: (s.errors || {})[''] || 0 },
    vitals: vit,
  };
}

const isoFrom = (day) => new Date(Date.parse(day + 'T04:00:00Z')).toISOString();   // the start of a Santo Domingo day
const median = (a) => { if (!a.length) return null; const x = a.slice().sort((p, q) => p - q); return x[Math.floor((x.length - 1) / 2)]; };
const daysBetween = (a, b) => (a && b ? (Date.parse(b) - Date.parse(a)) / 864e5 : null);

// Servicios: demand and results per service and per area for the period.
function services(days) {
  flush();
  const to = todayDR(), from = since(days), fromIso = isoFrom(from);
  const cat = require('../config/services');
  const by = { __proto__: null };
  const row = (id) => (by[id] = by[id] || { id, views: 0, opened: 0, cases: 0, hired: 0, paid: 0, money: {} });
  for (const x of all(`SELECT step, service_id, SUM(n) AS n FROM funnel_daily WHERE day BETWEEN ? AND ? AND service_id <> '' GROUP BY step, service_id`, from, to)) {
    row(x.service_id)[x.step === 'service_view' ? 'views' : 'opened'] += x.n;
  }
  for (const c of all('SELECT service_id, quote_accepted_at, payment_status FROM cases WHERE created_at >= ?', fromIso)) {
    const r = row(c.service_id); r.cases++; if (c.quote_accepted_at) r.hired++; if (c.payment_status === 'paid') r.paid++;
  }
  for (const g of collected(fromIso)) { const r = row(g.service); r.money[g.cur] = (r.money[g.cur] || 0) + g.amount; }
  const rows = Object.values(by).map((r) => ({ ...r, area: (cat.allById[r.id] || {}).area || '' }));
  const areas = {};
  for (const r of rows) {
    const a = (areas[r.area] = areas[r.area] || { id: r.area, views: 0, opened: 0, cases: 0, hired: 0, paid: 0, money: {} });
    for (const k of ['views', 'opened', 'cases', 'hired', 'paid']) a[k] += r[k];
    for (const [c, v] of Object.entries(r.money)) a.money[c] = (a.money[c] || 0) + v;
  }
  const rank = (a, b) => (b.money.DOP || 0) + (b.money.USD || 0) * 60 - (a.money.DOP || 0) - (a.money.USD || 0) * 60 || b.hired - a.hired || b.cases - a.cases || b.views - a.views;
  // Seen often but rarely asked for: pages worth a better text or price explanation.
  const looked = rows.filter((r) => r.views >= 20 && r.cases / r.views < 0.01).sort((a, b) => b.views - a.views).slice(0, 8);
  return { days, from, to, rows: rows.sort(rank), areas: Object.values(areas).sort(rank), looked };
}

// Casos: how fast cases move, what is open now, each lawyer's work and the clients' opinions.
function casesReport(days) {
  const to = todayDR(), from = since(days), fromIso = isoFrom(from);
  const made = all(`SELECT c.id, c.created_at, c.quote_accepted_at, c.status, c.lawyer_id,
      (SELECT MIN(created_at) FROM case_events e WHERE e.case_id = c.id AND e.kind = 'paid') AS paid_at,
      (SELECT MIN(created_at) FROM case_events e WHERE e.case_id = c.id AND e.kind = 'status' AND e.status = 'completed') AS done_at
    FROM cases c WHERE c.created_at >= ? OR c.quote_accepted_at >= ?`, fromIso, fromIso);
  const toHire = [], toPay = [], toDone = [];
  for (const c of made) {
    if (c.created_at >= fromIso && c.quote_accepted_at) toHire.push(daysBetween(c.created_at, c.quote_accepted_at));
    if (c.quote_accepted_at >= fromIso && c.paid_at) toPay.push(daysBetween(c.quote_accepted_at, c.paid_at));
  }
  for (const c of all(`SELECT c.quote_accepted_at, MIN(e.created_at) AS done_at FROM cases c JOIN case_events e ON e.case_id = c.id
      AND e.kind = 'status' AND e.status = 'completed' WHERE c.quote_accepted_at IS NOT NULL GROUP BY c.id HAVING done_at >= ?`, fromIso)) toDone.push(daysBetween(c.quote_accepted_at, c.done_at));
  const open = all(`SELECT status, COUNT(*) AS n FROM cases WHERE status NOT IN ('completed', 'closed') GROUP BY status ORDER BY n DESC`);
  // Per lawyer: open cases now, hired and completed in the period, and the typical reply time to their clients.
  const lawyers = all(`SELECT id, name FROM users WHERE role = 'admin' ORDER BY id`).map((l) => {
    const n = (sql, ...a) => (get(sql, ...a) || {}).n || 0;
    return {
      id: l.id, name: l.name,
      open: n(`SELECT COUNT(*) AS n FROM cases WHERE lawyer_id = ? AND status NOT IN ('completed', 'closed')`, l.id),
      hired: n('SELECT COUNT(*) AS n FROM cases WHERE lawyer_id = ? AND quote_accepted_at >= ?', l.id, fromIso),
      done: n(`SELECT COUNT(DISTINCT c.id) AS n FROM cases c JOIN case_events e ON e.case_id = c.id AND e.kind = 'status' AND e.status = 'completed' WHERE c.lawyer_id = ? AND e.created_at >= ?`, l.id, fromIso),
      clients: n(`SELECT COUNT(*) AS n FROM users WHERE role = 'client' AND lawyer_id = ?`, l.id),
      reply: replyMedian(l.id, fromIso),
    };
  });
  const fb = all('SELECT score FROM case_feedback WHERE created_at >= ?', fromIso);
  const scores = [1, 2, 3, 4, 5].map((k) => fb.filter((f) => f.score === k).length);
  return {
    days, from, to,
    speed: { hire: median(toHire), hireN: toHire.length, pay: median(toPay), payN: toPay.length, done: median(toDone), doneN: toDone.length },
    open, openTotal: open.reduce((a, r) => a + r.n, 0), lawyers,
    opinions: { n: fb.length, avg: fb.length ? Math.round((fb.reduce((a, f) => a + f.score, 0) / fb.length) * 10) / 10 : null, scores },
  };
}

// The typical time a lawyer took to answer a client's message in the period (null when there were none).
function replyMedian(lawyerId, fromIso) {
  const rows = all(`SELECT m.case_id, m.created_at, m.author_id, u.role FROM messages m JOIN users u ON u.id = m.author_id
    WHERE m.case_id IN (SELECT DISTINCT case_id FROM messages WHERE created_at >= ?) ORDER BY m.case_id, m.id`, fromIso);
  const waits = [];
  let cur = null, from = null;
  for (const m of rows) {
    if (m.case_id !== cur) { cur = m.case_id; from = null; }
    if (m.role !== 'admin') { if (!from) from = m.created_at; }
    else if (from) { if (from >= fromIso && m.author_id === lawyerId) waits.push(Date.parse(m.created_at) - Date.parse(from)); from = null; }
  }
  return median(waits);
}

// Buscadores e IA: which robots read the site, how often, and whether they found robots.txt, the sitemap and llms.txt.
function robots(days) {
  flush();
  const to = todayDR(), from = since(days);
  const s = sumsBetween(from, to, ['crawler', 'crawlfile', 'crawl_err', 'crawl_slow', 'crawled']);
  const last = {};
  for (const r of all(`SELECT key, MAX(day) AS d FROM site_daily WHERE kind = 'crawler' GROUP BY key`)) last[r.key] = r.d;
  for (const r of all(`SELECT key, MAX(day) AS d FROM site_daily WHERE kind = 'crawlfile' GROUP BY key`)) { const name = r.key.split(' ')[0]; if (!last[name] || r.d > last[name]) last[name] = r.d; }
  const names = new Set([...Object.keys(s.crawler || {}), ...Object.keys(s.crawlfile || {}).map((k) => k.split(' ')[0]), ...Object.keys(s.crawl_err || {})]);
  const rows = [...names].map((name) => {
    const files = {};
    for (const [k, n] of Object.entries(s.crawlfile || {})) if (k.split(' ')[0] === name) files[k.split(' ')[1]] = n;
    return { name, group: GROUP[name] || 'other', pages: (s.crawler || {})[name] || 0, errors: (s.crawl_err || {})[name] || 0, slow: (s.crawl_slow || {})[name] || 0, files, last: last[name] || null };
  }).sort((a, b) => (a.name === 'other') - (b.name === 'other') || b.pages - a.pages || a.name.localeCompare(b.name));
  // Per day, search and AI robots apart.
  const byDay = {};
  for (const r of all(`SELECT day, key, SUM(n) AS n FROM site_daily WHERE kind = 'crawler' AND day BETWEEN ? AND ? GROUP BY day, key`, from, to)) {
    const g = GROUP[r.key] || 'other'; (byDay[r.day] = byDay[r.day] || {})[g] = ((byDay[r.day] || {})[g] || 0) + r.n;
  }
  const step = days > 90 ? 7 : 1, allDays = daysFrom(from, to), series = [];
  for (let i = 0; i < allDays.length; i += step) {
    const span = allDays.slice(i, i + step), x = { day: span[0], search: 0, ai: 0, preview: 0 };
    for (const d of span) for (const g of ['search', 'ai', 'preview']) x[g] += (byDay[d] || {})[g] || 0;
    series.push(x);
  }
  const sitemapSize = (() => { try { return require('./indexnow').urls().length; } catch { return null; } })();
  return { days, from, to, step, rows, series, crawled: Object.keys(s.crawled || {}).length, top: top(s.crawled, 10), sitemapSize, indexnow: require('./indexnow').lastSubmission(), live: require('./indexnow').live() };
}

// ---------- monthly goals ----------
// A lawyer sets targets for the month (visitors, cases, hires, money); the page shows how far along it is and the pace.
const GOALS = ['visitors', 'cases', 'hired', 'money_DOP', 'money_USD'];
function goalsFor(month) {
  const out = {};
  for (const r of all('SELECT metric, target FROM stat_goals WHERE month = ?', month)) out[r.metric] = r.target;
  return out;
}
function setGoals(month, values, userId) {
  for (const k of GOALS) {
    const v = Number(String(values[k] == null ? '' : values[k]).replace(/[.,]\d{1,2}$/, '').replace(/\D/g, ''));
    if (Number.isFinite(v) && v > 0) run(`INSERT INTO stat_goals (month, metric, target, set_by, set_at) VALUES (?,?,?,?,?)
      ON CONFLICT(month, metric) DO UPDATE SET target = excluded.target, set_by = excluded.set_by, set_at = excluded.set_at`, month, k, v, userId, new Date().toISOString());
    else run('DELETE FROM stat_goals WHERE month = ? AND metric = ?', month, k);
  }
}
function goals() {
  flush();
  const today = todayDR(), month = today.slice(0, 7), first = month + '-01';
  const dim = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7), 0)).getUTCDate();
  const day = +today.slice(8, 10);
  const t = totals(first, today), target = goalsFor(month);
  const value = (k) => (k.startsWith('money_') ? t.money[k.slice(6)] || 0 : t[k] || 0);
  const rows = GOALS.map((k) => {
    const v = value(k), g = target[k] || null;
    return { key: k, value: v, target: g, pct: g ? Math.round((v * 100) / g) : null, pace: g ? Math.round((g * day) / dim) : null, projected: day ? Math.round((v * dim) / day) : v };
  });
  return { month, day, daysInMonth: dim, rows, set: Object.keys(target).length > 0 };
}

// One row per day, for the CSV download.
function csv(days) {
  const r = report(days, { daily: true });
  const curs = [...new Set(r.series.flatMap((x) => Object.keys(x.money)))].sort();
  const head = ['day', 'visitors', 'page_views', 'new_accounts', 'cases_sent', 'hired', 'consultations', 'leo_chats', ...curs.map((c) => 'collected_' + c)];
  const lines = [head.join(',')];
  for (const x of r.series) lines.push([x.day, x.visitors, x.views, x.accounts, x.cases, x.hired, x.consults, x.leo, ...curs.map((c) => x.money[c] || 0)].join(','));
  return lines.join('\n') + '\n';
}

// Kept for a year and a half, so a year can be compared with the one before.
function prune() {
  run('DELETE FROM site_daily WHERE day < ?', since(550));
  // Counted by their whole address until December 2026: a password link's one-time key, a client's own document.
  for (const t of ['site_daily', 'visitor_events']) run(`DELETE FROM ${t} WHERE key LIKE '%/restablecer/%' OR key LIKE '%/documentos/%'`);
}

const openVisits = () => visits.size;

module.exports = { openVisits, track, vital, goal, searched, osOf, browserOf, flush, sweepVisits, report, services, casesReport, robots, goals, setGoals, GOALS, liveNow, crawlerOf, csv, prune, device, region, pageOf, VITALS, _reset: () => { pending = new Map(); today = ''; seen = new Set(); visits.clear(); } };
