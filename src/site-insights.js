// Estadísticas → Comportamiento and → Leo: how visitors move through the site, read, search and ask, from the
// anonymous daily totals in site_daily (src/site-stats.js) and the firm's own Leo chat copies. Nothing here
// follows a person: every figure is a count of visits, pages or chats.
const { all } = require('./db');
const { todayDR } = require('./slots');
const { since } = require('./funnel-stats');

function sums(from, to, kinds) {
  const t = {};
  for (const k of kinds) t[k] = {};
  for (const r of all(`SELECT kind, key, SUM(n) AS n FROM site_daily WHERE day BETWEEN ? AND ? AND kind IN (${kinds.map(() => '?').join(',')}) GROUP BY kind, key`, from, to, ...kinds)) t[r.kind][r.key] = r.n;
  return t;
}
const one = (o) => o[''] || 0;
const top = (o, n = 12) => Object.entries(o || {}).map(([key, v]) => ({ key, n: v })).sort((a, b) => b.n - a.n || a.key.localeCompare(b.key)).slice(0, n);
const GOALS = ['intake', 'case', 'consult', 'leo', 'account', 'whatsapp', 'phone', 'email'];

function behaviour(days) {
  require('./site-stats').flush();
  const to = todayDR(), from = since(days);
  const s = sums(from, to, ['visits', 'bounce', 'visit_pages', 'visit_secs', 'views', 'page', 'journey', 'step', 'exit',
    'read_secs', 'read_n', 'scroll', 'search', 'search_none', 'search_pick', 'goal', 'goal_src', 'goal_camp', 'visit_src', 'campaign',
    'os', 'browser', 'screen', 'edge']);
  const visits = one(s.visits), views = one(s.views);

  // After each of the most viewed pages: where people went next, and how often they left there.
  const nextOf = {};
  for (const [k, n] of Object.entries(s.step)) { const [a, b] = k.split(' › '); (nextOf[a] = nextOf[a] || {})[b] = n; }
  const flows = top(s.page, 8).map((p) => {
    const next = top(nextOf[p.key], 3), exits = s.exit[p.key] || 0;
    return { page: p.key, views: p.n, next, exits, exitRate: p.n ? exits / p.n : 0 };
  });

  // Reading: seconds in view and how far down people got, for the pages read most.
  const scrollBy = {};
  for (const [k, n] of Object.entries(s.scroll)) { const i = k.lastIndexOf('|'); const p = k.slice(0, i), b = k.slice(i + 1); (scrollBy[p] = scrollBy[p] || { n: 0, deep: 0 }).n += n; if (b === '75' || b === '100') scrollBy[p].deep += n; }
  const reading = top(s.read_n, 15).map((r) => ({ page: r.key, n: r.n, secs: Math.round((s.read_secs[r.key] || 0) / r.n), deep: scrollBy[r.key] && scrollBy[r.key].n ? scrollBy[r.key].deep / scrollBy[r.key].n : null }));

  // Sources and campaigns: visits, and what those visits led to.
  const goalBy = (obj) => { const o = {}; for (const [k, n] of Object.entries(obj)) { const i = k.lastIndexOf('|'); (o[k.slice(0, i)] = o[k.slice(0, i)] || {})[k.slice(i + 1)] = n; } return o; };
  const gs = goalBy(s.goal_src), gc = goalBy(s.goal_camp);
  const sources = top(s.visit_src, 15).map((r) => ({ src: r.key, visits: r.n, goals: gs[r.key] || {} }));
  const campaigns = top(s.campaign, 15).map((r) => { const camp = r.key.split(' / ')[2]; return { key: r.key, visits: r.n, goals: camp && camp !== '-' ? gc[camp] || {} : {} }; });

  return {
    days, from, to,
    visits, open: require('./site-stats').openVisits(), views, bounce: one(s.bounce), perVisit: visits ? views / visits : null,
    pagesDist: ['1', '2', '3-4', '5-9', '10+'].map((k) => ({ key: k, n: s.visit_pages[k] || 0 })),
    secsDist: ['0-10s', '10-60s', '1-3m', '3-10m', '10-30m', '30m+'].map((k) => ({ key: k, n: s.visit_secs[k] || 0 })),
    journeys: top(s.journey, 12), flows, exits: top(s.exit, 10), reading,
    searches: top(s.search, 20), searchNone: top(s.search_none, 12), picks: top(s.search_pick, 12), searchTotal: Object.values(s.search).reduce((a, b) => a + b, 0),
    goals: GOALS.map((g) => ({ key: g, n: s.goal[g] || 0 })), sources, campaigns,
    os: top(s.os, 8), browsers: top(s.browser, 8), screens: ['<360', '360-479', '480-767', '768-1023', '1024-1439', '1440+'].map((k) => ({ key: k, n: s.screen[k] || 0 })), edges: top(s.edge, 10),
  };
}

// Leo: what people ask him about, from the chats copied to our server (src/leo-chats.js). Leo's suggestion lines
// read "→ <service name> (price …)"; the name is matched to the catalog in any of the three languages.
let names = null;
function nameIndex() {
  if (names) return names;
  names = new Map();
  for (const s of require('../config/services').list) for (const l of ['es', 'en', 'de']) if (s.name && s.name[l]) names.set(s.name[l].toLowerCase(), s.id);
  return names;
}
function leoTopics(days) {
  const from = since(days), fromIso = new Date(Date.parse(from + 'T04:00:00Z')).toISOString();
  const chats = all(`SELECT c.id, c.user_id, c.lang, c.page, c.started_at,
      (SELECT COUNT(*) FROM leo_chat_lines x WHERE x.chat_id = c.id AND x.who = 'me') AS mine,
      (SELECT COUNT(*) FROM leo_chat_lines x WHERE x.chat_id = c.id AND x.who = 'lawyer') AS lawyer,
      EXISTS (SELECT 1 FROM cases k WHERE c.user_id IS NOT NULL AND k.user_id = c.user_id AND k.created_at >= c.started_at
              AND k.created_at <= datetime(c.started_at, '+7 days')) AS led
    FROM leo_chats c WHERE c.started_at >= ?`, fromIso);
  const idx = nameIndex(), bySvc = {}, pages = {}, langs = {};
  let suggested = 0, withLawyer = 0, clients = 0, led = 0, mine = 0;
  const lines = all(`SELECT x.chat_id, x.body FROM leo_chat_lines x JOIN leo_chats c ON c.id = x.chat_id WHERE c.started_at >= ? AND x.who = 'leo' AND x.body LIKE '%→%'`, fromIso);
  const perChat = {};
  // The longest catalog name each "→ …" line starts with (a name may itself hold brackets).
  const byStart = new Map();
  for (const [n, id] of idx) { const k = n.slice(0, 8); if (!byStart.has(k)) byStart.set(k, []); byStart.get(k).push([n, id]); }
  for (const l of lines) for (const m of l.body.matchAll(/→\s*([^\n]+)/g)) {
    const text = m[1].trim().toLowerCase();
    let best = null;
    for (const [n, id] of byStart.get(text.slice(0, 8)) || []) if (text.startsWith(n) && (!best || n.length > best[0].length)) best = [n, id];
    if (best) (perChat[l.chat_id] = perChat[l.chat_id] || new Set()).add(best[1]);
  }
  for (const c of chats) {
    mine += c.mine;
    if (c.lawyer) withLawyer++;
    if (c.user_id) { clients++; if (c.led) led++; }
    const p = require('./site-stats').pageOf(String(c.page || '').split('?')[0]) || '';
    if (p) pages[p] = (pages[p] || 0) + 1;
    langs[c.lang || 'es'] = (langs[c.lang || 'es'] || 0) + 1;
    const set = perChat[c.id];
    if (set && set.size) { suggested++; for (const id of set) bySvc[id] = (bySvc[id] || 0) + 1; }
  }
  return {
    days, n: chats.length, suggested, withLawyer, clients, visitors: chats.length - clients, led,
    avgMine: chats.length ? mine / chats.length : null,
    services: top(bySvc, 15), pages: top(pages, 10), langs: top(langs, 3),
  };
}

module.exports = { behaviour, leoTopics, GOALS };
