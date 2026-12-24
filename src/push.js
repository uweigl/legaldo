// Push notifications for the installed Oficina Digital (Web Push, RFC 8030/8291/8292).
//
// Each browser or phone that turns notices on stores one row in push_subs. A notice says only what
// an email says: that something is waiting in the Oficina Digital. Never case details or amounts.
// The browser vendor's push service (Apple, Google, Mozilla) carries it, encrypted for that device.
//
// Keys: VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY from the environment, or a pair made once and kept in
// the database (table app_keys), so subscriptions survive restarts wherever the database does.
'use strict';
const { db, get, all, run, now } = require('./db');
const firm = require('../config/firm');

db.exec(`
CREATE TABLE IF NOT EXISTS app_keys (
  name TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS push_subs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  device TEXT,
  created_at TEXT NOT NULL,
  last_ok_at TEXT
);
CREATE INDEX IF NOT EXISTS push_subs_user ON push_subs(user_id);
`);

const TEST = process.env.NODE_ENV === 'test';
const outbox = []; // filled in tests only

let lib = null;
const webpush = () => lib || (lib = require('web-push')); // an ES module; Node 22 loads it with require

function keys() {
  if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) return { publicKey: process.env.VAPID_PUBLIC_KEY, privateKey: process.env.VAPID_PRIVATE_KEY };
  const pub = get("SELECT value FROM app_keys WHERE name = 'vapid_public'");
  const priv = get("SELECT value FROM app_keys WHERE name = 'vapid_private'");
  if (pub && priv) return { publicKey: pub.value, privateKey: priv.value };
  const k = webpush().generateVAPIDKeys();
  run("INSERT OR REPLACE INTO app_keys (name, value) VALUES ('vapid_public', ?), ('vapid_private', ?)", k.publicKey, k.privateKey);
  return k;
}

// The contact push services may use about our sender: the site's https address, else the firm's mailbox.
function subject() {
  const base = require('./notify').BASE_URL;
  return process.env.VAPID_SUBJECT || (/^https:\/\//.test(base) ? base : 'mailto:' + firm.email);
}

// Our server writes to this address, so it must be a push service on the open internet: a host name (never a number or
// a name of a private network), the usual port, no user name.
function publicHost(endpoint) {
  try {
    const u = new URL(endpoint), h = u.hostname.toLowerCase().replace(/\.$/, '');
    return !u.port && !u.username && !u.password && /^[a-z0-9.-]+\.[a-z][a-z0-9-]*$/.test(h) && !/(^|\.)(internal|local|localhost|localdomain|lan|home|corp|intranet|arpa|flycast|invalid)$/.test(h);
  } catch { return false; }
}

const B64URL = /^[A-Za-z0-9_-]+=*$/;
// A subscription as the browser gives it. Only https push services, sane sizes.
function clean(b) {
  const endpoint = String(b.endpoint || ''), p256dh = String(b.p256dh || ''), auth = String(b.auth || '');
  if (!/^https:\/\/[^\s]+$/.test(endpoint) || endpoint.length > 1000) return null;
  if (!publicHost(endpoint)) return null;
  if (!B64URL.test(p256dh) || p256dh.length < 40 || p256dh.length > 200) return null;
  if (!B64URL.test(auth) || auth.length < 10 || auth.length > 60) return null;
  return { endpoint, p256dh, auth, device: String(b.device || '').slice(0, 60) };
}

function subscribe(userId, s) {
  // One endpoint belongs to one device: if someone else signs in on it, the notices follow the new person
  run('DELETE FROM push_subs WHERE endpoint = ? AND user_id != ?', s.endpoint, userId);
  run(`INSERT INTO push_subs (user_id, endpoint, p256dh, auth, device, created_at) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth, device = excluded.device`,
  userId, s.endpoint, s.p256dh, s.auth, s.device, now());
  // A person's twenty newest devices; without a limit one account could make every notice go out thousands of times
  run('DELETE FROM push_subs WHERE user_id = ? AND id NOT IN (SELECT id FROM push_subs WHERE user_id = ? ORDER BY id DESC LIMIT 20)', userId, userId);
}

const unsubscribe = (userId, endpoint) => run('DELETE FROM push_subs WHERE user_id = ? AND endpoint = ?', userId, String(endpoint || ''));
const list = (userId) => all('SELECT id, device, created_at, last_ok_at FROM push_subs WHERE user_id = ? ORDER BY created_at', userId);
const remove = (userId, id) => run('DELETE FROM push_subs WHERE user_id = ? AND id = ?', userId, Number(id) || 0).changes;
const count = (userId) => get('SELECT COUNT(*) AS n FROM push_subs WHERE user_id = ?', userId).n;

// msg: { title, body, url, tag, ttl }: ttl (seconds) only for what matters right now, like a call; it is also sent at once. Fire and forget; a subscription the push service no longer knows is removed.
function send(userId, msg) {
  if (!userId) return;
  const subs = all('SELECT * FROM push_subs WHERE user_id = ?', userId);
  if (!subs.length) return;
  if (TEST) return void subs.forEach((s) => outbox.push({ userId, endpoint: s.endpoint, ...msg }));
  let k;
  try { k = keys(); } catch (e) { return console.error('[push] no keys: ' + e.message); }
  const payload = JSON.stringify({ title: msg.title, body: msg.body, url: msg.url, tag: msg.tag });
  for (const s of subs) {
    webpush()
      .sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, {
        TTL: msg.ttl || 3 * 24 * 3600,
        urgency: msg.ttl ? 'high' : 'normal',
        vapidDetails: { subject: subject(), publicKey: k.publicKey, privateKey: k.privateKey },
      })
      .then(() => run('UPDATE push_subs SET last_ok_at = ? WHERE id = ?', now(), s.id))
      .catch((e) => {
        if (e && (e.statusCode === 404 || e.statusCode === 410)) run('DELETE FROM push_subs WHERE id = ?', s.id);
        else console.error(`[push failed] sub=${s.id} :: ${(e && (e.statusCode || e.message)) || e}`);
      });
  }
}

module.exports = { keys, clean, subscribe, unsubscribe, count, list, remove, send, outbox };
