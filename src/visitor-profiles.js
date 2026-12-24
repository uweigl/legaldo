// Visitor profiles (the owner's choice: every visitor, without asking; the privacy policy says so at /privacidad#perfil).
// Each visitor's browser gets a random ID in the first-party cookie `jv` (6 months) on its first page; the visits,
// pages, reading, searches and goals of that browser are kept on our own server, so the Despacho can see how one
// person moved through the site over several visits, and how a client came to send a case ("Cómo llegó").
// No IP address and no device fingerprint: only the random ID, whose hash is the key. Robots get no ID; private
// pages are only "/portal" (pageOf in src/site-stats.js); lawyers are never recorded. Events are deleted after 90
// days; a profile with no account goes 90 days after its last visit; for a client only the summary on the account
// stays. A client's history is deleted on request by a lawyer on the client page (forgetUser).
const crypto = require('crypto');
const { get, all, run } = require('./db');
const { BOT } = require('./funnel-stats');

const COOKIE = 'jv';
const COOKIE_DAYS = 180;
const KEEP_DAYS = 90;
const GAP = 30 * 60e3;
const TOKEN = /^[A-Za-z0-9_-]{22}$/;

const keyOf = (token) => crypto.createHash('sha256').update('jv|' + token).digest('hex').slice(0, 40);
const nowIso = () => new Date().toISOString();
const isLawyer = (req) => !!(req.user && req.user.role === 'admin');
const human = (req) => { const ua = String(req.get('user-agent') || ''); return !!ua && !BOT.test(ua); };

// This browser's random ID, or null (a robot, a lawyer, or the first response not sent yet).
const tokenOf = (req) => { const v = String((req.cookies && req.cookies[COOKIE]) || ''); return TOKEN.test(v) ? v : null; };

// Middleware: every visitor's browser gets its random ID on the first page (not robots, not lawyers).
function mark(req, res, next) {
  if (req.method === 'GET' && !req.replayView && !isLawyer(req) && human(req) && !tokenOf(req) && !/^\/(admin|salud|metricas-web|sw\.js)(\/|$)|\.[a-z0-9]{2,5}$/i.test(req.path)) {
    const token = crypto.randomBytes(16).toString('base64url').slice(0, 22);
    res.cookie(COOKIE, token, require('./security').cookieOpts({ maxAge: COOKIE_DAYS * 864e5 }));
    req.cookies[COOKIE] = token;
  }
  next();
}

function profileOf(req, create = false) {
  if (isLawyer(req) || !tokenOf(req)) return null;
  const key = keyOf(req.cookies[COOKIE]);
  let p = get('SELECT * FROM visitor_profiles WHERE key = ?', key);
  if (!p && create) {
    const at = nowIso();
    run('INSERT OR IGNORE INTO visitor_profiles (key, created_at, last_at) VALUES (?,?,?)', key, at, at);
    p = get('SELECT * FROM visitor_profiles WHERE key = ?', key);
  }
  return p || null;
}

const event = (p, kind, key, extra = {}) =>
  run('INSERT INTO visitor_events (profile_id, visit, at, kind, key, secs, scroll) VALUES (?,?,?,?,?,?,?)',
    p.id, Math.max(1, p.visits), nowIso(), kind, String(key || '').slice(0, 200), extra.secs == null ? null : extra.secs, extra.scroll == null ? null : extra.scroll);

// A client asked for their visit history to be deleted (the lawyer does it on the client page): every profile on the account.
function forgetUser(userId) {
  const ids = all('SELECT id FROM visitor_profiles WHERE user_id = ?', userId).map((p) => p.id);
  for (const id of ids) { run('DELETE FROM visitor_events WHERE profile_id = ?', id); run('DELETE FROM visitor_profiles WHERE id = ?', id); }
  return ids.length;
}

// A page the visitor opened (from site-stats.track, after the page was served).
function page(req, p, info = {}) {
  if (!human(req)) return;
  const pr = profileOf(req, true);
  if (!pr) return;
  const t = Date.now();
  if (!pr.visits || t - Date.parse(pr.last_at) > GAP) {
    pr.visits++;
    event(pr, 'visit', [info.src || 'direct', info.camp || '', info.device || '', info.lang || ''].join('|'));
    if (pr.visits === 1) run('UPDATE visitor_profiles SET first_src = ?, first_camp = ?, first_page = ?, device = ?, lang = ? WHERE id = ?',
      info.src || 'direct', info.camp || null, p || null, info.device || null, info.lang || null, pr.id);
  }
  let added = 0;
  if (info.service && require('../config/services').allById[info.service] &&
      !get("SELECT 1 FROM visitor_events WHERE profile_id = ? AND visit = ? AND kind = 'service' AND key = ?", pr.id, pr.visits, info.service)) event(pr, 'service', info.service);
  if (p) {
    const last = get("SELECT key FROM visitor_events WHERE profile_id = ? AND visit = ? AND kind = 'page' ORDER BY id DESC LIMIT 1", pr.id, pr.visits);
    if (!last || last.key !== p) { event(pr, 'page', p); added = 1; }
  }
  run('UPDATE visitor_profiles SET visits = ?, pages = pages + ?, last_at = ? WHERE id = ?', pr.visits, added, new Date(t).toISOString(), pr.id);
}

// How long a page was in view and how far down it was read (the browser's beacon).
function read(req, p, secs, scroll) {
  if (!p || p === '/portal') return;
  const pr = profileOf(req);
  if (pr && pr.visits) event(pr, 'read', p, { secs, scroll: Number.isFinite(scroll) ? scroll : null });
}

// A Leo chat this browser started: the profile points at it, so the lawyer can read it from the timeline.
function leoChat(req, chatId) {
  const pr = profileOf(req);
  if (pr && pr.visits && chatId) event(pr, 'leo_chat', String(chatId));
}

// Words searched in the site's search box (already cleaned by site-stats.searched), or the result opened.
function search(req, q, to) {
  const pr = profileOf(req);
  if (pr && pr.visits) event(pr, 'search', to ? q + ' › ' + to : q);
}

// Something the visit led to, once per visit. A first case also keeps a summary on the profile that outlives the
// 90 days of events: days and visits from the first visit, and the pages read before it.
function goal(req, name) {
  const pr = profileOf(req);
  if (!pr || !pr.visits) return;
  if (!get("SELECT 1 FROM visitor_events WHERE profile_id = ? AND visit = ? AND kind = 'goal' AND key = ?", pr.id, pr.visits, name)) event(pr, 'goal', name);
  if (name === 'case' && !pr.case_summary) {
    const pages = [];
    for (const e of all("SELECT key FROM visitor_events WHERE profile_id = ? AND kind = 'page' ORDER BY id", pr.id)) if (!pages.includes(e.key) && e.key !== '/portal') pages.push(e.key);
    const summary = { at: nowIso(), days: Math.round((Date.now() - Date.parse(pr.created_at)) / 864e5 * 10) / 10, visits: pr.visits, pages: pages.slice(0, 15), src: pr.first_src || null, camp: pr.first_camp || null };
    run('UPDATE visitor_profiles SET case_summary = ? WHERE id = ?', JSON.stringify(summary), pr.id);
  }
}

// Sign-up or sign-in in a browser that said yes: the profile becomes the client's. A lawyer's is deleted.
function link(req, userId, role) {
  if (!tokenOf(req)) return;
  const p = get('SELECT * FROM visitor_profiles WHERE key = ?', keyOf(req.cookies[COOKIE]));
  if (!p) return;
  if (role === 'admin') { run('DELETE FROM visitor_events WHERE profile_id = ?', p.id); run('DELETE FROM visitor_profiles WHERE id = ?', p.id); return; }
  if (p.user_id == null) run('UPDATE visitor_profiles SET user_id = ?, linked_at = ?, visits_at_account = ? WHERE id = ?', userId, nowIso(), p.visits, p.id);
}

function prune() {
  const cut = new Date(Date.now() - KEEP_DAYS * 864e5).toISOString();
  run('DELETE FROM visitor_events WHERE at < ?', cut);
  const old = all('SELECT id FROM visitor_profiles WHERE user_id IS NULL AND last_at < ?', cut);
  for (const p of old) { run('DELETE FROM visitor_events WHERE profile_id = ?', p.id); run('DELETE FROM visitor_profiles WHERE id = ?', p.id); }
}

// ---------- reading (Despacho) ----------
const parse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const median = (a) => { if (!a.length) return null; const x = a.slice().sort((p, q) => p - q); return x[Math.floor((x.length - 1) / 2)]; };

// "Cómo llegó" on a client's page.
function forUser(userId) {
  const ps = all('SELECT * FROM visitor_profiles WHERE user_id = ? ORDER BY created_at', userId);
  if (!ps.length) return null;
  const first = ps[0];
  const summary = ps.map((p) => parse(p.case_summary)).find(Boolean) || null;
  return {
    firstAt: first.created_at, src: first.first_src, camp: first.first_camp, page: first.first_page,
    visitsBefore: first.visits_at_account, visits: ps.reduce((s, p) => s + p.visits, 0), summary,
    profiles: ps.map((p) => ({ id: p.id, events: (get('SELECT COUNT(*) AS n FROM visitor_events WHERE profile_id = ?', p.id) || {}).n || 0 })),
  };
}

// One profile's visits, each with its pages, reading, searches and goals.
function timeline(id) {
  const p = get('SELECT vp.*, u.name AS user_name FROM visitor_profiles vp LEFT JOIN users u ON u.id = vp.user_id WHERE vp.id = ?', id);
  if (!p) return null;
  const visits = new Map();
  for (const e of all('SELECT * FROM visitor_events WHERE profile_id = ? ORDER BY id', id)) {
    if (!visits.has(e.visit)) visits.set(e.visit, { n: e.visit, at: e.at, src: '', camp: '', device: '', lang: '', pages: [], searches: [], goals: [], chats: [], services: [] });
    const v = visits.get(e.visit);
    if (e.kind === 'visit') { const [src, camp, device, lang] = e.key.split('|'); Object.assign(v, { at: e.at, src, camp, device, lang }); }
    else if (e.kind === 'page') v.pages.push({ path: e.key, at: e.at, secs: null, scroll: null });
    else if (e.kind === 'read') { const pg = [...v.pages].reverse().find((x) => x.path === e.key && x.secs == null); if (pg) { pg.secs = e.secs; pg.scroll = e.scroll; } }
    else if (e.kind === 'search') v.searches.push(e.key);
    else if (e.kind === 'goal') v.goals.push(e.key);
    else if (e.kind === 'leo_chat' && !v.chats.includes(Number(e.key))) v.chats.push(Number(e.key));
    else if (e.kind === 'service') { const s = require('../config/services').byId[e.key]; if (s && !v.services.some((x) => x.id === e.key)) v.services.push({ id: e.key, name: s.name }); }
    v.last = e.at;
  }
  return { profile: { ...p, summary: parse(p.case_summary) }, visits: [...visits.values()].reverse() };
}

// Estadísticas → Perfiles.
// Which recent profiles to list: everybody, those who opened the form and sent nothing, those who sent a case, or
// those an AI assistant brought.
const WHO = ['todos', 'sin-enviar', 'caso', 'ia'];
function report(days, who = 'todos') {
  const from = new Date(Date.now() - days * 864e5).toISOString();
  const active = all('SELECT id, created_at, visits FROM visitor_profiles WHERE last_at >= ?', from);
  const fresh = all('SELECT id, created_at FROM visitor_profiles WHERE created_at >= ?', from);
  // Came back: a later visit within 7 / 30 days of the first; counted only for profiles old enough to have had the chance.
  const back = (win) => {
    const old = fresh.filter((p) => Date.now() - Date.parse(p.created_at) >= win * 864e5);
    if (!old.length) return null;
    let n = 0;
    for (const p of old) if (get("SELECT 1 FROM visitor_events WHERE profile_id = ? AND kind = 'visit' AND visit > 1 AND at <= ?", p.id, new Date(Date.parse(p.created_at) + win * 864e5).toISOString())) n++;
    return { n, of: old.length };
  };
  const dist = {};
  for (const p of active) { const b = p.visits >= 10 ? '10+' : p.visits >= 5 ? '5-9' : p.visits >= 3 ? '3-4' : String(p.visits || 1); dist[b] = (dist[b] || 0) + 1; }
  const sums = all('SELECT case_summary FROM visitor_profiles WHERE case_summary IS NOT NULL').map((r) => parse(r.case_summary)).filter((s) => s && s.at >= from);
  // Pages read by the profiles that sent a case in the period, against those that did not.
  // Only what they opened before sending it, and without the steps of the form itself, which everybody who sends one opens.
  const caseAt = new Map(all("SELECT profile_id, MAX(id) AS id FROM visitor_events WHERE kind = 'goal' AND key = 'case' AND at >= ? GROUP BY profile_id", from).map((r) => [r.profile_id, r.id]));
  const seen = new Map();
  for (const r of all("SELECT profile_id, key, MIN(id) AS id FROM visitor_events WHERE kind = 'page' AND at >= ? GROUP BY profile_id, key", from)) {
    if (/^\/(portal|empezar|ingresar|registro|recuperar|restablecer)(\/|$)/.test(r.key) || (caseAt.has(r.profile_id) && r.id > caseAt.get(r.profile_id))) continue;
    if (!seen.has(r.key)) seen.set(r.key, { yes: 0, no: 0 });
    seen.get(r.key)[caseAt.has(r.profile_id) ? 'yes' : 'no']++;
  }
  const nYes = caseAt.size, nNo = Math.max(0, active.length - nYes);
  const pages = [...seen.entries()].map(([path, c]) => ({ path, yes: nYes ? c.yes / nYes : 0, no: nNo ? c.no / nNo : 0, yesN: c.yes, noN: c.no }))
    .filter((r) => r.yesN).sort((a, b) => (b.yes - b.no) - (a.yes - a.no) || b.yesN - a.yesN).slice(0, 12);
  const { channelOf } = require('./came-from');
  const recent = all(`SELECT vp.id, vp.created_at, vp.last_at, vp.visits, vp.pages, vp.first_src, vp.first_camp, vp.device, vp.lang, vp.user_id, u.name AS user_name,
      (SELECT GROUP_CONCAT(DISTINCT key) FROM visitor_events e WHERE e.profile_id = vp.id AND e.kind = 'goal') AS goals
    FROM visitor_profiles vp LEFT JOIN users u ON u.id = vp.user_id WHERE vp.last_at >= ? ORDER BY vp.last_at DESC LIMIT ${who === 'todos' ? 40 : 2000}`, from)
    .filter((p) => { const g = (p.goals || '').split(','); return who === 'caso' ? g.includes('case') : who === 'sin-enviar' ? g.includes('intake') && !g.includes('case') : who !== 'ia' || channelOf(p.first_src) === 'ai'; }).slice(0, 40);
  return {
    active: active.length, fresh: fresh.length, dist, back7: back(7), back30: back(30),
    toCase: { n: sums.length, days: median(sums.map((s) => s.days)), visits: median(sums.map((s) => s.visits)) },
    cases: nYes, others: nNo, pages, recent, who,
  };
}

module.exports = { COOKIE, KEEP_DAYS, mark, forgetUser, page, read, search, goal, leoChat, link, prune, forUser, timeline, report, WHO, profileOf, tokenOf };
