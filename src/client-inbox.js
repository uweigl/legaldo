// Mensajes in the Oficina Digital (/portal/mensajes): every conversation a client has with the firm, in one place.
const { get, all, run } = require('./db');

const UNREAD = `(SELECT COUNT(*) FROM messages m JOIN users u ON u.id = m.author_id
   WHERE m.case_id = c.id AND u.role = 'admin' AND m.id > COALESCE(c.client_read_id, 0))`;
const see = (userId) => require('./companies').seeSql(userId);

// How many messages from the firm this client has not opened yet. `unread_client` is 0 once the case was opened,
// also for cases older than the read marks.
function unreadFor(user) {
  if (!user || user.role === 'admin') return 0;
  return get(`SELECT COALESCE(SUM(${UNREAD}), 0) AS n FROM cases c WHERE ${see(user.id)} AND c.unread_client > 0`).n;
}

// Open cases first (also those without a message yet: one can write there), then finished ones that have messages.
// Within each, unread first, then the latest word.
function conversations(user) {
  const rows = all(`SELECT c.id, c.ref, c.service_id, c.status, m.body AS last_body, m.created_at AS last_at, m.doc_id AS last_voice, u.role AS last_role,
        CASE WHEN c.unread_client > 0 THEN ${UNREAD} ELSE 0 END AS unread
      FROM cases c LEFT JOIN messages m ON m.id = (SELECT MAX(x.id) FROM messages x WHERE x.case_id = c.id) LEFT JOIN users u ON u.id = m.author_id
     WHERE ${see(user.id)}`).map((r) => ({ ...r, over: ['completed', 'closed'].includes(r.status) }));
  const at = (r) => r.last_at || '';
  return rows.filter((r) => !r.over || r.last_at)
    .sort((a, b) => (b.unread > 0) - (a.unread > 0) || a.over - b.over || (at(a) < at(b) ? 1 : at(a) > at(b) ? -1 : b.id - a.id));
}

// The conversation is on screen: its messages are read. Other news of the case (a price, a document) stays news.
function opened(c, user, unread) {
  if (unread) run('UPDATE cases SET unread_client = MAX(0, unread_client - ?) WHERE id = ?', unread, c.id);
  require('./cases').markSeen(c, user);
}

module.exports = { unreadFor, conversations, opened };
