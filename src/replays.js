// Recordings of how a visitor used a public page, to watch again in the Despacho (Estadísticas → Perfiles).
// The free tools (/herramientas) are never recorded: they promise that nothing entered is kept (the owner's rule), and their
// results show it as much as the typing does. NOT_RECORDED keeps the recorder off those pages, and save() refuses them.
// public/js/replay.js sends, every few seconds and when the page is left, a list of small events:
//   [t, 'v', width, height]      the window's size            [t, 's', y]              how far down the page
//   [t, 'm', x, y]               the pointer (page coords)     [t, 'c', x, y]           a tap or click
//   [t, 'f', field] / 'b'        a field got / lost focus
//   [t, 'y', field, start, removed, text]   typing: the text put in at start, replacing `removed` characters
//                                (removed -1: the field's whole text, sent the first time it changes)
//   [t, 'k', field, length]      something typed where the text is not read: -1 for passwords and sign-in codes
//                                (older recordings: every field, by its length)
//   [t, 'x', field, value]       a box ticked, a choice made (0/1 or the option's index)
//   [t, 'd', index, open]        a fold (<details>) opened or closed
//   [t, 'a', path, tag, attr, v] the page's script changed the class, hidden or CSS order of an element the server sent
//                                (path "r.1.0.3": its position among the elements the server sent)
//   [t, 'T', path, tag, text]    the page's script set the text of an element that holds only text ("21 resultados")
//   [t, 'o', path, tag, [i…]]    the page's script put an element's children in a new order (by their place as sent;
//                                one left out was taken off the page)
//   [t, 'S', path, top, left]    a box inside the page scrolled
//   [t, 't', visible]            the tab went to the background (0) or came back (1)
// A field is "<form index>:<name or id>" (radio "name=value"; 99 = outside a form). What is typed is kept (the owner's
// choice; /privacidad#grabacion says so); passwords and sign-in codes never leave the browser.
// Only public pages, only a browser with a visitor profile (src/visitor-profiles.js), never lawyers.
// Every event is checked and written again here; nothing the browser sent is stored as it came.
// Deleted after 30 days, and with the profile.
const { get, all, run } = require('./db');

const KEEP_DAYS = 30;
const MAX_BYTES = 1500 * 1024;   // per page view (a catalog search moves hundreds of rows)
const MAX_CHUNKS = 400;
const RID = /^[A-Za-z0-9_-]{16,32}$/;
const FIELD = /^\d{1,2}:[\w.[\]-]{1,40}(=[\w .@-]{0,40})?$/;
const PATH = /^r(\.\d{1,4}){0,60}$/;
const MAX_TEXT = 5000;
const int = (v, lo, hi) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : null; };

const okPath = (e) => typeof e[2] === 'string' && e[2].length <= 200 && PATH.test(e[2]) && typeof e[3] === 'string' && /^[a-z][a-z0-9-]{0,20}$/.test(e[3]);

function clean(e) {
  if (!Array.isArray(e) || e.length < 2) return null;
  const t = int(e[0], 0, 3600e3), k = e[1];
  if (t == null) return null;
  const xy = () => { const x = int(e[2], 0, 20000), y = int(e[3], 0, 200000); return x == null || y == null ? null : [t, k, x, y]; };
  switch (k) {
    case 'v': { const w = int(e[2], 1, 10000), h = int(e[3], 1, 10000); return w && h ? [t, k, w, h] : null; }
    case 's': { const y = int(e[2], 0, 200000); return y == null ? null : [t, k, y]; }
    case 'm': case 'c': return xy();
    case 'f': case 'b': return typeof e[2] === 'string' && FIELD.test(e[2]) ? [t, k, e[2]] : null;
    case 'k': { const n = int(e[3], -1, 5000); return typeof e[2] === 'string' && FIELD.test(e[2]) && n != null ? [t, k, e[2], n] : null; }
    case 'x': { const v = int(e[3], 0, 500); return typeof e[2] === 'string' && FIELD.test(e[2]) && v != null ? [t, k, e[2], v] : null; }
    case 'd': { const i = int(e[2], 0, 500), o = e[3] ? 1 : 0; return i == null ? null : [t, k, i, o]; }
    case 'y': {
      const s = int(e[3], 0, 100000), r = int(e[4], -1, 100000);
      if (typeof e[2] !== 'string' || !FIELD.test(e[2]) || s == null || r == null || typeof e[5] !== 'string') return null;
      return [t, k, e[2], s, r, e[5].replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').slice(0, MAX_TEXT)];
    }
    case 'a': {
      if (typeof e[2] !== 'string' || e[2].length > 200 || !PATH.test(e[2]) || typeof e[3] !== 'string' || !/^[a-z][a-z0-9-]{0,20}$/.test(e[3])) return null;
      if (e[4] === 'class') return typeof e[5] === 'string' ? [t, k, e[2], e[3], 'class', e[5].replace(/[^\w :-]/g, '').slice(0, 300)] : null;
      if (e[4] === 'hidden') return [t, k, e[2], e[3], 'hidden', e[5] ? 1 : 0];
      if (e[4] === 'order') { if (e[5] === '') return [t, k, e[2], e[3], 'order', '']; const o = int(e[5], -100000, 100000); return o == null ? null : [t, k, e[2], e[3], 'order', String(o)]; }
      return null;
    }
    case 'S': { const a = int(e[3], 0, 200000), b = int(e[4], 0, 200000); return typeof e[2] === 'string' && e[2].length <= 200 && PATH.test(e[2]) && a != null && b != null ? [t, k, e[2], a, b] : null; }
    case 't': return [t, k, e[2] ? 1 : 0];
    case 'T': return okPath(e) && typeof e[4] === 'string' ? [t, k, e[2], e[3], e[4].replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').slice(0, 300)] : null;
    case 'o': {
      if (!okPath(e) || !Array.isArray(e[4]) || e[4].length > 2000) return null;
      const order = e[4].map((i) => int(i, 0, 5000));
      return order.includes(null) ? null : [t, k, e[2], e[3], order];
    }
    default: return null;
  }
}

const NOT_RECORDED = /^\/herramientas(\/|$)/i;

// One chunk from the browser. Returns true when it was kept.
function save(req, body) {
  let o;
  try { o = typeof body === 'string' ? JSON.parse(body) : body; } catch { return false; }
  if (!o || !RID.test(String(o.r || '')) || !Array.isArray(o.e)) return false;
  const [path, qs] = String(o.p || '').split('?');
  let page = require('./site-stats').pageOf(path);
  if (!page || page === '/portal' || NOT_RECORDED.test(page)) return false;
  const svc = /^servicio=([a-z0-9-]{1,60})$/.exec(qs || '');   // the one query kept: a chosen service changes the page
  if (svc && require('../config/services').byId[svc[1]]) page += '?servicio=' + svc[1];
  const vp = require('./visitor-profiles');
  const pr = vp.profileOf(req);
  if (!pr || !pr.visits) return false;
  const events = o.e.slice(0, 2000).map(clean).filter(Boolean);
  if (!events.length) return false;
  const at = new Date().toISOString();
  let rp = get('SELECT * FROM visitor_replays WHERE rid = ?', o.r);
  if (rp && rp.profile_id !== pr.id) return false;
  if (!rp) {
    if ((get("SELECT COUNT(*) AS n FROM visitor_replays WHERE profile_id = ? AND started_at >= ?", pr.id, new Date(Date.now() - 864e5).toISOString()) || {}).n >= 300) return false;
    const lang = ['es', 'en', 'de'].includes(o.l) ? o.l : null;
    run('INSERT OR IGNORE INTO visitor_replays (profile_id, rid, visit, page, lang, w, h, started_at, last_at) VALUES (?,?,?,?,?,?,?,?,?)',
      pr.id, o.r, pr.visits, page, lang, int(o.w, 1, 10000), int(o.h, 1, 10000), at, at);
    rp = get('SELECT * FROM visitor_replays WHERE rid = ?', o.r);
  }
  const seq = int(o.s, 0, MAX_CHUNKS);
  const data = JSON.stringify(events);
  if (seq == null || rp.bytes + data.length > MAX_BYTES) return false;
  run('INSERT OR IGNORE INTO replay_chunks (replay_id, seq, data) VALUES (?,?,?)', rp.id, seq, data);
  const last = events.reduce((m, e) => Math.max(m, e[0]), rp.ms);
  run('UPDATE visitor_replays SET last_at = ?, ms = ?, n = n + ?, bytes = bytes + ? WHERE id = ?', at, last, events.length, data.length, rp.id);
  return true;
}

// The recordings of one profile, newest visit first.
const forProfile = (profileId) => all('SELECT id, visit, page, lang, w, h, started_at, ms, n FROM visitor_replays WHERE profile_id = ? AND n > 0 ORDER BY id', profileId);

// One recording with its events in order, and the ones before and after it for the same browser.
function one(id) {
  const rp = get(`SELECT r.*, vp.user_id, u.name AS user_name, vp.device FROM visitor_replays r JOIN visitor_profiles vp ON vp.id = r.profile_id
    LEFT JOIN users u ON u.id = vp.user_id WHERE r.id = ?`, id);
  if (!rp) return null;
  const events = [];
  for (const c of all('SELECT data FROM replay_chunks WHERE replay_id = ? ORDER BY seq', id)) { try { events.push(...JSON.parse(c.data)); } catch { /* skip */ } }
  events.sort((a, b) => a[0] - b[0]);
  const prev = get('SELECT id, page FROM visitor_replays WHERE profile_id = ? AND id < ? AND n > 0 ORDER BY id DESC LIMIT 1', rp.profile_id, id) || null;
  const next = get('SELECT id, page FROM visitor_replays WHERE profile_id = ? AND id > ? AND n > 0 ORDER BY id LIMIT 1', rp.profile_id, id) || null;
  // The Leo chats of the same visit: the chat's messages are drawn by script, so the player links to them instead.
  const chats = all("SELECT DISTINCT key FROM visitor_events WHERE profile_id = ? AND visit = ? AND kind = 'leo_chat'", rp.profile_id, rp.visit)
    .map((c) => Number(c.key)).filter((n) => n > 0);
  return { ...rp, events, prev, next, chats };
}

function prune() {
  const cut = new Date(Date.now() - KEEP_DAYS * 864e5).toISOString();
  // Private pages are never recorded; an older recording of one (the documents written with a template) goes at once.
  for (const r of all("SELECT id FROM visitor_replays WHERE last_at < ? OR page LIKE '/documentos/%' OR page LIKE '/restablecer/%'", cut)) { run('DELETE FROM replay_chunks WHERE replay_id = ?', r.id); run('DELETE FROM visitor_replays WHERE id = ?', r.id); }
}

module.exports = { KEEP_DAYS, NOT_RECORDED, save, forProfile, one, prune, clean };
