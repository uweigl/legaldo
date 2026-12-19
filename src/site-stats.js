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
  db.exec('BEGIN');
  try {
    for (const [k, n] of rows) {
      const [day, kind, ...rest] = k.split('|');
      run(`INSERT INTO site_daily (day, kind, key, n) VALUES (?,?,?,?)
           ON CONFLICT(day, kind, key) DO UPDATE SET n = n + excluded.n`, day, kind, rest.join('|'), n);
    }
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); console.error('site-stats flush', e.message); }
}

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

// What page this was: public paths as they are; anything private (one person's pages) only as its area.
function pageOf(p) {
  if (/^\/(portal|cuenta|sala|bienvenida|invitacion|empresa\/invitacion)(\/|$)/.test(p)) return '/portal';
  if (p.length > 120 || !/^\/[\w\-./%~]*$/.test(p)) return '';
  return p.length > 1 ? p.replace(/\/+$/, '') : p;
}

const human = (req) => { const ua = String(req.get('user-agent') || ''); return ua && !BOT.test(ua) ? ua : ''; };
const SKIP = /^\/(admin|salud|leo-chat|metricas-web|buscar\.json|leo\.json|leo-pasos|sw\.js|manifest|robots\.txt|sitemap|llms|favicon)|\.(txt|xml|json|ics|pdf|zip|png|jpe?g|svg|webp|ico|css|js|woff2?)$/;

// Middleware: once a page has gone out, count it.
function track(req, res, next) {
  if (req.method !== 'GET' || SKIP.test(req.path) || (req.user && req.user.role === 'admin')) return next();
  const ua = human(req);
  if (!ua) return next();
  const t0 = process.hrtime.bigint();
  res.on('finish', () => {
    const type = String(res.get('content-type') || '');
    if (!type.startsWith('text/html')) return;
    const day = todayDR();
    if (res.statusCode === 404) { const p = pageOf(req.path); if (p) add(day, 'notfound', p); return; }
    if (res.statusCode >= 500) { add(day, 'errors', ''); return; }
    if (res.statusCode !== 200) return;
    if (day !== today) { today = day; salt = crypto.randomBytes(16); seen = new Set(); }
    const who = crypto.createHmac('sha256', salt).update(String(req.ip) + '|' + ua).digest('base64').slice(0, 16);
    const fresh = !seen.has(who);
    if (fresh) { seen.add(who); add(day, 'visitors', ''); add(day, 'device', device(ua)); const r = region(req.get('accept-language')); add(day, 'region', r); }
    add(day, 'views', '');
    const p = pageOf(req.path);
    if (p) add(day, 'page', p);
    add(day, 'lang', ['es', 'en', 'de'].includes(req.lang) ? req.lang : 'es');
    const src = require('./came-from').sourceOf(req);
    if (src) add(day, 'source', src);
    const ms = Number(process.hrtime.bigint() - t0) / 1e6;
    add(day, 'server_ms', '', Math.round(ms)); add(day, 'server_n', '');
    add(day, 'server', ms < 200 ? 'fast' : ms < 1000 ? 'ok' : 'slow');
  });
  next();
}

// Core Web Vitals from the visitor's browser (public/js/app.js), rated with Google's thresholds.
const VITALS = { lcp: [2500, 4000], inp: [200, 500], cls: [0.1, 0.25] };
function vital(req) {
  if (!human(req) || (req.user && req.user.role === 'admin')) return;
  const day = todayDR();
  for (const [k, [good, poor]] of Object.entries(VITALS)) {
    const v = Number(req.body && req.body[k]);
    if (!Number.isFinite(v) || v < 0 || v > (k === 'cls' ? 10 : 120000)) continue;
    add(day, 'vital', k + ':' + (v <= good ? 'good' : v <= poor ? 'fair' : 'poor'));
  }
}

setInterval(flush, 60e3).unref();
process.on('exit', flush);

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
    if (at && at >= fromIso && p.first) out.push({ at, cur, amount: p.first });
    if (c.balance_status === 'paid' && p.balance && c.balance_at && c.balance_at >= fromIso) out.push({ at: c.balance_at, cur, amount: p.balance });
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
function report(days) {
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
  const step = days > 90 ? 7 : 1;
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

  const s = sumsBetween(from, to, ['page', 'source', 'lang', 'device', 'region', 'notfound', 'server', 'server_ms', 'server_n', 'errors', 'vital']);
  const vit = {};
  for (const [k, n] of Object.entries(s.vital || {})) { const [m, r] = k.split(':'); (vit[m] = vit[m] || { good: 0, fair: 0, poor: 0, n: 0 })[r] += n; vit[m].n += n; }
  const sn = (s.server_n || {})[''] || 0;
  return {
    days, from, to, step, countingSince: counted && counted.d,
    now: totals(from, to), before: totals(prevFrom, prevTo), prevFrom, prevTo,
    series,
    pages: top(s.page, 15), sources: top(s.source, 12), langs: top(s.lang), devices: top(s.device), regions: top(s.region, 10), notfound: top(s.notfound, 10),
    speed: { n: sn, avg: sn ? Math.round(((s.server_ms || {})[''] || 0) / sn) : null, fast: (s.server || {}).fast || 0, ok: (s.server || {}).ok || 0, slow: (s.server || {}).slow || 0, errors: (s.errors || {})[''] || 0 },
    vitals: vit,
  };
}

// One row per day, for the CSV download.
function csv(days) {
  const r = report(days);
  const curs = [...new Set(r.series.flatMap((x) => Object.keys(x.money)))].sort();
  const head = ['day', 'visitors', 'page_views', 'new_accounts', 'cases_sent', 'hired', 'consultations', 'leo_chats', ...curs.map((c) => 'collected_' + c)];
  const lines = [head.join(',')];
  for (const x of r.series) lines.push([x.day, x.visitors, x.views, x.accounts, x.cases, x.hired, x.consults, x.leo, ...curs.map((c) => x.money[c] || 0)].join(','));
  return lines.join('\n') + '\n';
}

// Kept for a year and a half, so a year can be compared with the one before.
function prune() { run('DELETE FROM site_daily WHERE day < ?', since(550)); }

module.exports = { track, vital, flush, report, csv, prune, device, region, pageOf, VITALS, _reset: () => { pending = new Map(); today = ''; seen = new Set(); } };
