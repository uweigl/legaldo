// "Cerrar mi cuenta". A client asks in Mi cuenta; nothing is deleted at once. Leo puts the request in the lawyer's
// plan; the lawyer reviews it on the client's page and closes the account there. Closing ends every way in (password,
// sign-in code, sessions, app notices) and the email notices; the client's cases, documents and receipts stay with
// the firm as the case record. What the firm must keep, and for how long, is the lawyer's call, not the site's.
const { get, all, run, now } = require('./db');

function request(userId, note) {
  run('UPDATE users SET close_requested_at = ?, close_note = ? WHERE id = ? AND role = ? AND closed_at IS NULL',
    now(), String(note || '').trim().slice(0, 500) || null, userId, 'client');
}

function cancel(userId) {
  run('UPDATE users SET close_requested_at = NULL, close_note = NULL WHERE id = ? AND closed_at IS NULL', userId);
}

// Open requests, for Leo's plan (src/workday.js)
function open() {
  return all(`SELECT id, name, lawyer_id, close_requested_at FROM users
    WHERE role = 'client' AND close_requested_at IS NOT NULL AND closed_at IS NULL`);
}

// The lawyer closes the account: no password, no sign-in by code (the email becomes a placeholder, so the address
// can sign up again later as a new account), no sessions, no app notices. The name stays on the case record.
function close(userId) {
  const u = get(`SELECT id, email FROM users WHERE id = ? AND role = 'client' AND closed_at IS NULL`, userId);
  if (!u) return false;
  run(`UPDATE users SET closed_at = ?, password_hash = '!', email = ?, close_requested_at = COALESCE(close_requested_at, ?) WHERE id = ?`,
    now(), `cerrada-${u.id}@cuenta-cerrada.invalid`, now(), u.id);
  run('DELETE FROM sessions WHERE user_id = ?', u.id);
  run('DELETE FROM login_codes WHERE user_id = ?', u.id);
  for (const t of ['email_changes', 'password_resets']) run(`DELETE FROM ${t} WHERE user_id = ?`, u.id);
  endAccess(u.id);
  try { run('DELETE FROM push_subs WHERE user_id = ?', u.id); } catch (e) { /* the push table may not exist yet */ }
  return true;
}

// Nobody keeps following a case through a closed account: the people the client had let into their cases, the cases
// others shared with them, and their place on company teams end with it. A team that would be left without an
// administrator gets its longest-standing member as one, so the others can go on managing it.
function endAccess(userId) {
  const shares = require('./case-shares'), co = require('./companies');
  for (const s of all('SELECT id, case_id, name FROM case_shares WHERE (owner_id = ? OR user_id = ?) AND revoked_at IS NULL', userId, userId))
    if (shares.revoke(s.case_id, s.id)) require('./cases').addEvent(s.case_id, 'share_removed', { body: s.name });
  for (const x of co.forUser(userId)) {
    if (co.remove(x.id, x.member_id) !== 'last-admin') continue;
    const next = co.members(x.id).find((m) => m.accepted_at && m.id !== x.member_id);
    if (next) co.setRole(x.id, next.id, 'admin');
    co.remove(x.id, x.member_id);
  }
}

module.exports = { request, cancel, open, close };
