// Leo's conversations, seen by the firm's lawyers (Despacho → Chats con Leo, /admin/leo).
// Leo still answers in the visitor's browser, from the firm's own text; the browser copies each turn here so a
// lawyer can read along and join. A lawyer's message goes back to the chat on the visitor's next check. The
// chat itself tells the visitor that Juris lawyers can read it. Nothing goes to any third party; conversations
// are kept 90 days (src/office-jobs.js). Every lawyer gets one detail-free notice when a conversation starts.
const crypto = require('node:crypto');
const { get, all, run, now } = require('./db');

const KEEP_DAYS = 90;
const LIVE_MS = 3 * 60e3;   // "en vivo": the visitor wrote within the last 3 minutes
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const MAX = { me: 600, leo: 3000, lawyer: 2000 };
const EMAIL_EVERY_MS = 60 * 60e3;
let lastEmail = 0;

const byToken = (t) => (/^[a-f0-9]{48}$/.test(String(t || '')) ? get('SELECT * FROM leo_chats WHERE token_hash = ?', sha256(t)) : null);

function start({ userId, lang, page }) {
  const token = crypto.randomBytes(24).toString('hex');
  const t = now();
  const { id } = run('INSERT INTO leo_chats (token_hash, user_id, lang, page, started_at, last_at) VALUES (?,?,?,?,?,?)',
    sha256(token), userId || null, lang, String(page || '').slice(0, 200), t, t);
  return { token, id };
}

// The turns the browser sends: what the visitor wrote and what Leo answered. Returns the chat.
function add(chat, lines, userId) {
  const t = now();
  let mine = 0;
  for (const x of lines.slice(0, 12)) {
    const who = x && (x.who === 'me' || x.who === 'leo') ? x.who : null;
    const body = who ? String(x.text || '').replace(/\s+\n/g, '\n').trim().slice(0, MAX[who]) : '';
    if (!body) continue;
    run('INSERT INTO leo_chat_lines (chat_id, who, body, at) VALUES (?,?,?,?)', chat.id, who, body, t);
    if (who === 'me') mine++;
  }
  run('UPDATE leo_chats SET last_at = ?' + (mine ? ', last_visitor_at = ?' : '') + (userId && !chat.user_id ? ', user_id = ' + Number(userId) : '') + ' WHERE id = ?', ...(mine ? [t, t, chat.id] : [t, chat.id]));
  // The first thing the visitor writes: every lawyer hears about it once, without the words. The app notice goes
  // for every chat; the email at most once an hour, so a busy day does not use up the mail plan's daily emails
  // (Brevo's free plan sends 300 a day) that clients' sign-in codes and case notices need.
  if (mine && !chat.notified_at) {
    run('UPDATE leo_chats SET notified_at = ? WHERE id = ?', t, chat.id);
    const { notify } = require('./notify');
    const email = Date.now() - lastEmail > EMAIL_EVERY_MS;
    if (email) lastEmail = Date.now();
    for (const l of all(`SELECT email FROM users WHERE role = 'admin' AND closed_at IS NULL`)) notify(l.email, 'leo_chat', { path: '/admin/leo/' + chat.id, noEmail: !email });
  }
  return mine;
}

// What the lawyers wrote after line `after`, for the visitor's chat.
const lawyerLines = (chat, after) => all(`SELECT x.id, x.body, x.at, u.name, u.law_title FROM leo_chat_lines x LEFT JOIN users u ON u.id = x.lawyer_id
  WHERE x.chat_id = ? AND x.who = 'lawyer' AND x.id > ? ORDER BY x.id LIMIT 20`, chat.id, Number(after) || 0);

function reply(chatId, lawyer, body) {
  const text = String(body || '').trim().slice(0, MAX.lawyer);
  if (!text) return false;
  run('INSERT INTO leo_chat_lines (chat_id, who, lawyer_id, body, at) VALUES (?,?,?,?,?)', chatId, 'lawyer', lawyer.id, text, now());
  run('UPDATE leo_chats SET joined_by = COALESCE(joined_by, ?) WHERE id = ?', lawyer.id, chatId);
  return true;
}

// The Despacho's list: newest first, with what the lawyers have not read yet.
function list(limit = 100) {
  return all(`SELECT c.*, u.name AS client_name,
      (SELECT COUNT(*) FROM leo_chat_lines x WHERE x.chat_id = c.id AND x.who = 'me') AS n_me,
      (SELECT COUNT(*) FROM leo_chat_lines x WHERE x.chat_id = c.id AND x.who = 'me' AND x.id > c.seen_line) AS unseen,
      (SELECT body FROM leo_chat_lines x WHERE x.chat_id = c.id AND x.who = 'me' ORDER BY x.id LIMIT 1) AS first_words,
      (SELECT name FROM users l WHERE l.id = c.joined_by) AS joined_name
    FROM leo_chats c LEFT JOIN users u ON u.id = c.user_id
    WHERE c.last_visitor_at IS NOT NULL ORDER BY c.last_at DESC LIMIT ?`, limit);
}
const unseenCount = () => get(`SELECT COUNT(*) AS n FROM leo_chats c WHERE c.last_visitor_at IS NOT NULL
  AND EXISTS (SELECT 1 FROM leo_chat_lines x WHERE x.chat_id = c.id AND x.who = 'me' AND x.id > c.seen_line)`).n;
const isLive = (c) => Boolean(c.last_visitor_at) && Date.now() - Date.parse(c.last_visitor_at) < LIVE_MS;

function lines(chatId, after = 0) {
  return all(`SELECT x.id, x.who, x.body, x.at, u.name FROM leo_chat_lines x LEFT JOIN users u ON u.id = x.lawyer_id
    WHERE x.chat_id = ? AND x.id > ? ORDER BY x.id`, chatId, Number(after) || 0);
}
function markSeen(chatId) {
  run('UPDATE leo_chats SET seen_line = COALESCE((SELECT MAX(id) FROM leo_chat_lines WHERE chat_id = ?), 0) WHERE id = ?', chatId, chatId);
}
function prune() {
  const old = new Date(Date.now() - KEEP_DAYS * 864e5).toISOString();
  run('DELETE FROM leo_chat_lines WHERE chat_id IN (SELECT id FROM leo_chats WHERE last_at < ?)', old);
  run('DELETE FROM leo_chats WHERE last_at < ?', old);
}

module.exports = { start, add, byToken, lawyerLines, reply, list, unseenCount, isLive, lines, markSeen, prune, KEEP_DAYS, LIVE_MS };
