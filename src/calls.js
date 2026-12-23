// Built-in video calls, without a third-party meeting platform.
//
// The browsers talk to each other directly (WebRTC): picture and sound are encrypted end to end between the two
// devices and never pass through our server. The server only relays the short setup messages ("signals") that let
// the two browsers find each other, and keeps who may enter each room: the room's client and the firm's lawyers.
//
// To find a path between two devices behind home routers, browsers ask a STUN server for their public address
// (no picture, sound or text goes there). Some networks (strict offices, some mobile carriers) also need a TURN
// relay, which forwards the still-encrypted stream. None is set up today; if one is added later, these settings use it:
//   TURN_URL     e.g. "turn:turn.example.com:3478?transport=udp,turn:turn.example.com:3478?transport=tcp"
//   TURN_SECRET  the relay's static-auth-secret: each room page gets a username and password valid for a few
//                hours (coturn's "TURN REST API"), so no lasting password is ever in a web page.
//   TURN_USER / TURN_PASS  a fixed account instead, if the relay is set up that way.
// STUN_URL replaces the default STUN server; ICE_SERVERS (JSON, as RTCPeerConnection expects) replaces it all.
const crypto = require('crypto');
const { get, all, run, now } = require('./db');

const KINDS = ['hello', 'offer', 'answer', 'ice', 'bye'];
const ACTIVE_HOURS = 3;
const TURN_HOURS = 8;

function turnCredentials(userId, secret = process.env.TURN_SECRET, nowMs = Date.now()) {
  const username = `${Math.floor(nowMs / 1000) + TURN_HOURS * 3600}:${userId}`;
  const credential = crypto.createHmac('sha1', secret).update(username).digest('base64');
  return { username, credential };
}

function iceServers(user) {
  if (process.env.ICE_SERVERS) { try { const x = JSON.parse(process.env.ICE_SERVERS); if (Array.isArray(x)) return x; } catch (e) { /* fall through */ } }
  const urls = (v) => String(v || '').split(',').map((s) => s.trim()).filter(Boolean);
  const list = [{ urls: urls(process.env.STUN_URL || 'stun:stun.cloudflare.com:3478') }];
  if (process.env.TURN_URL) {
    const cred = process.env.TURN_SECRET ? turnCredentials(user ? user.id : 0) : { username: process.env.TURN_USER || '', credential: process.env.TURN_PASS || '' };
    list.push({ urls: urls(process.env.TURN_URL), ...cred });
  }
  return list;
}

const newToken = () => crypto.randomBytes(18).toString('base64url');
const byToken = (token) => get('SELECT * FROM call_rooms WHERE token = ?', String(token || '').slice(0, 64));
// The client's side of a room: the person whose consultation or account it is or, on a case, whoever may open that case
// now (src/companies.js): the whole team on a company case, and nobody who has left it.
function isClientOf(room, userId) {
  if (room.case_id && !room.consultation_id) return require('./companies').canUse(get('SELECT user_id, company_id FROM cases WHERE id = ?', room.case_id), userId);
  return userId === room.client_id;
}
const canJoin = (room, user) => !!(room && user && (user.role === 'admin' || isClientOf(room, user.id)));
const isActive = (room) => !!room && !room.ended_at && Date.now() - Date.parse(room.created_at) < 24 * 3600e3;

// The consultation's room: one per consultation, made the first time someone opens it.
function forConsultation(k, by) {
  const had = get('SELECT * FROM call_rooms WHERE consultation_id = ?', k.id);
  if (had) return had;
  const { id } = run('INSERT INTO call_rooms (token, client_id, case_id, consultation_id, created_by, created_at) VALUES (?,?,?,?,?,?)', newToken(), k.user_id, k.case_id || null, k.id, by || null, now());
  return get('SELECT * FROM call_rooms WHERE id = ?', id);
}

// A call the lawyer starts from a case: reuses the case's room while it is still open, otherwise a new one.
function forCase(c, by) {
  const had = get(`SELECT * FROM call_rooms WHERE case_id = ? AND consultation_id IS NULL AND ended_at IS NULL AND created_at > ? ORDER BY id DESC LIMIT 1`,
    c.id, new Date(Date.now() - ACTIVE_HOURS * 3600e3).toISOString());
  if (had) return { room: had, fresh: false };
  const { id } = run('INSERT INTO call_rooms (token, client_id, case_id, created_by, created_at) VALUES (?,?,?,?,?)', newToken(), c.user_id, c.id, by || null, now());
  return { room: get('SELECT * FROM call_rooms WHERE id = ?', id), fresh: true };
}

// A call the lawyer starts from the client's page, with or without a case: reuses the client's open room while it lasts.
function forClient(clientId, by) {
  const had = get(`SELECT * FROM call_rooms WHERE client_id = ? AND case_id IS NULL AND consultation_id IS NULL AND ended_at IS NULL AND created_at > ? ORDER BY id DESC LIMIT 1`,
    clientId, new Date(Date.now() - ACTIVE_HOURS * 3600e3).toISOString());
  if (had) return { room: had, fresh: false };
  const { id } = run('INSERT INTO call_rooms (token, client_id, created_by, created_at) VALUES (?,?,?,?)', newToken(), clientId, by || null, now());
  return { room: get('SELECT * FROM call_rooms WHERE id = ?', id), fresh: true };
}

// "Ahora no" from the client: the lawyer's room says so until the client opens the room after all.
function decline(room) { run('UPDATE call_rooms SET declined_at = ? WHERE id = ?', now(), room.id); }
function undecline(room) { if (room.declined_at) run('UPDATE call_rooms SET declined_at = NULL WHERE id = ?', room.id); }

// How long the two talked, as the browsers measured it (the longest report wins; at most 6 hours).
function talked(room, secs) {
  const n = Math.min(Math.max(Math.round(Number(secs) || 0), 0), 6 * 3600);
  if (n > (room.talk_seconds || 0)) run('UPDATE call_rooms SET talk_seconds = ? WHERE id = ?', n, room.id);
  return Math.max(n, room.talk_seconds || 0);
}

// A case call the client should see right now: started by the lawyer in the last few hours and not ended.
function liveFor(userId) {
  return get(`SELECT r.*, c.ref FROM call_rooms r LEFT JOIN cases c ON c.id = r.case_id
    WHERE ((r.case_id IS NULL AND r.client_id = ?) OR ${require('./companies').seeSql(userId)}) AND r.consultation_id IS NULL AND r.ended_at IS NULL AND r.created_at > ? ORDER BY r.id DESC LIMIT 1`,
    userId, new Date(Date.now() - ACTIVE_HOURS * 3600e3).toISOString()) || null;
}

// Who is in the room: each poll says "I am here". Kept in memory; a single server process serves the firm.
const presence = new Map(); // room id -> Map(user id -> { at, role })
function here(room, user) {
  let m = presence.get(room.id);
  if (!m) presence.set(room.id, (m = new Map()));
  m.set(user.id, { at: Date.now(), role: user.role });
}
function leave(room, user) { const m = presence.get(room.id); if (m) m.delete(user.id); }
// Whether someone from the other side polled in the last few seconds.
function otherHere(room, user) {
  const m = presence.get(room.id);
  if (!m) return false;
  for (const [id, x] of m) if (id !== user.id && Date.now() - x.at < 8000 && (user.role === 'admin' ? x.role !== 'admin' : x.role === 'admin')) return true;
  return false;
}

function signal(room, user, kind, body) {
  if (!KINDS.includes(kind)) return false;
  const text = body == null ? null : String(body).slice(0, 60000);
  run('INSERT INTO call_signals (room_id, from_id, kind, body, created_at) VALUES (?,?,?,?,?)', room.id, user.id, kind, text, now());
  if (kind === 'bye') leave(room, user);
  return true;
}

// Signals from the other side after the given id. after < 0 asks only for the current position, so a browser
// that just arrived does not replay an earlier call's setup.
function signalsFor(room, user, after) {
  if (after < 0) return { signals: [], last: (get('SELECT MAX(id) AS id FROM call_signals WHERE room_id = ?', room.id).id || 0) };
  const rows = all('SELECT s.id, s.from_id, s.kind, s.body, u.role FROM call_signals s JOIN users u ON u.id = s.from_id WHERE s.room_id = ? AND s.id > ? ORDER BY s.id LIMIT 200', room.id, after);
  const last = rows.length ? rows[rows.length - 1].id : after;
  return { signals: rows.filter((x) => x.from_id !== user.id && (user.role === 'admin' || x.role === 'admin')).map((x) => ({ id: x.id, kind: x.kind, body: x.body })), last };
}

function end(room) {
  run('UPDATE call_rooms SET ended_at = ? WHERE id = ? AND ended_at IS NULL', now(), room.id);
  presence.delete(room.id);
}

// Setup messages are useless after the call: keep a day, then drop them.
setInterval(() => {
  try { run('DELETE FROM call_signals WHERE created_at < ?', new Date(Date.now() - 864e5).toISOString()); } catch (e) { /* db closed in tests */ }
  for (const [id, m] of presence) { for (const [u, x] of m) if (Date.now() - x.at > 60000) m.delete(u); if (!m.size) presence.delete(id); }
}, 10 * 60e3).unref();

module.exports = { iceServers, turnCredentials, byToken, canJoin, isActive, forConsultation, forCase, forClient, decline, undecline, talked, liveFor, here, otherHere, signal, signalsFor, end, KINDS };
