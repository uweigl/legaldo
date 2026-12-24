// Embudo por servicio (Despacho → /admin/embudo): where visitors stop on the way to a hired, paid case.
// The steps before an account exists are anonymous counts per day, service and page language: no cookie, no IP,
// nothing about the person. Search robots, link previews and the firm's own lawyers are not counted.
// The steps after (case sent, a document uploaded, hired, first payment) come from the cases themselves.
const { get, all, run } = require('./db');
const { todayDR } = require('./slots');

const STEPS = ['service_view', 'intake_open'];
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|headless|lighthouse|curl|wget|python|httpclient|monitor|uptime/i;

function count(req, step, serviceId) {
  if (!STEPS.includes(step) || req.method !== 'GET') return;
  if (req.replayView || (req.user && req.user.role === 'admin')) return;
  const ua = String(req.get('user-agent') || '');
  if (!ua || BOT.test(ua)) return;
  const lang = ['es', 'en', 'de'].includes(req.lang) ? req.lang : 'es';
  run(`INSERT INTO funnel_daily (day, step, service_id, lang, n) VALUES (?,?,?,?,1)
       ON CONFLICT(day, step, service_id, lang) DO UPDATE SET n = n + 1`, todayDR(), step, String(serviceId || ''), lang);
}

// The first day of a period of `days` days ending today (Santo Domingo time).
function since(days) {
  const d = new Date(todayDR() + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() - (days - 1));
  return d.toISOString().slice(0, 10);
}

const blank = () => ({ views: 0, opened: 0, sent: 0, docs: 0, hired: 0, paid: 0 });

// Rows per service (and per language), plus the totals, for the period.
function report(days) {
  // Cases count only from the first counted day, so they compare with visits counted the same way.
  const counted = get('SELECT MIN(day) AS d FROM funnel_daily');
  const from = counted && counted.d > since(days) ? counted.d : since(days);
  const by = { __proto__: null }, langs = { es: blank(), en: blank(), de: blank() }, total = blank();
  const row = (id) => (by[id] = by[id] || { id, ...blank() });
  for (const x of all('SELECT step, service_id, lang, SUM(n) AS n FROM funnel_daily WHERE day >= ? GROUP BY step, service_id, lang', from)) {
    const k = x.step === 'service_view' ? 'views' : 'opened';
    row(x.service_id)[k] += x.n; total[k] += x.n;
    if (langs[x.lang]) langs[x.lang][k] += x.n;
  }
  // Cases sent in the period: dates are stored in UTC, and a day in Santo Domingo starts at 04:00 UTC.
  const cases = all(`SELECT c.id, c.service_id, c.quote_accepted_at, c.payment_status, u.lang,
      EXISTS (SELECT 1 FROM documents d JOIN users du ON du.id = d.uploader_id WHERE d.case_id = c.id AND du.role <> 'admin'
              AND d.removed_at IS NULL AND COALESCE(d.label, '') NOT IN ('payment', 'voice')) AS has_doc
    FROM cases c JOIN users u ON u.id = c.user_id WHERE c.created_at >= ?`, from + 'T04:00:00Z');
  for (const c of cases) {
    const r = row(c.service_id), l = langs[['en', 'de'].includes(c.lang) ? c.lang : 'es'];
    for (const t of [r, l, total]) {
      t.sent++;
      if (c.has_doc) t.docs++;
      if (c.quote_accepted_at) t.hired++;
      if (c.payment_status === 'paid') t.paid++;
    }
  }
  const rows = Object.values(by).sort((a, b) => b.sent - a.sent || b.opened - a.opened || b.views - a.views);
  return { from, days, total, langs, rows, countingSince: counted && counted.d };
}

module.exports = { STEPS, BOT, count, report, since };
