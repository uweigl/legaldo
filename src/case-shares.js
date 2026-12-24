// Family access: a client lets a relative or someone they trust follow one case, often because the client lives
// abroad and the relative handles papers in Santo Domingo. The client invites by email and chooses "see" or
// "see and upload documents". The invited person signs in (or creates an account) with that same email and accepts.
// They see the case's progress, dates, plan and documents, and may upload the missing ones; never the messages,
// the fees or anything to accept, pay or sign. The client can remove them at any time.
const crypto = require('crypto');
const { get, all, run, now } = require('./db');

const MAX_PER_CASE = 5;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean = (v, n) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, n);

function invite(c, owner, body) {
  const name = clean(body.name, 80), email = clean(body.email, 120).toLowerCase(), relation = clean(body.relation, 40);
  if (!name) return { error: 'name' };
  if (!EMAIL_RE.test(email)) return { error: 'email' };
  if (email === String(owner.email || '').toLowerCase()) return { error: 'self' };
  if (get('SELECT 1 AS x FROM case_shares WHERE case_id = ? AND email = ? AND revoked_at IS NULL', c.id, email)) return { error: 'dup' };
  if (get('SELECT COUNT(*) AS n FROM case_shares WHERE case_id = ? AND revoked_at IS NULL', c.id).n >= MAX_PER_CASE) return { error: 'many' };
  const token = crypto.randomBytes(24).toString('hex');
  const { id } = run(`INSERT INTO case_shares (case_id, owner_id, name, email, relation, can_upload, token, created_at) VALUES (?,?,?,?,?,?,?,?)`,
    c.id, owner.id, name, email, relation || null, body.can_upload ? 1 : 0, token, now());
  return { share: get('SELECT * FROM case_shares WHERE id = ?', id) };
}

const byToken = (token) => (/^[a-f0-9]{48}$/.test(String(token || '')) ? get('SELECT * FROM case_shares WHERE token = ? AND revoked_at IS NULL', String(token)) : null);

// Only the person the invitation was sent to can take it: the signed-in email must be the invited one.
function accept(share, user) {
  if (!share || share.revoked_at) return 'gone';
  if (String(user.email || '').toLowerCase() !== share.email) return 'other';
  if (share.user_id && share.user_id !== user.id) return 'gone';
  const owner = get('SELECT user_id FROM cases WHERE id = ?', share.case_id);
  if (owner && owner.user_id === user.id) return 'other';
  if (!share.user_id) run('UPDATE case_shares SET user_id = ?, accepted_at = ? WHERE id = ?', user.id, now(), share.id);
  return 'ok';
}

// The share that lets this person into this case, if any.
const access = (caseId, userId) => get('SELECT * FROM case_shares WHERE case_id = ? AND user_id = ? AND revoked_at IS NULL', caseId, userId);
const forCase = (caseId) => all('SELECT * FROM case_shares WHERE case_id = ? AND revoked_at IS NULL ORDER BY id', caseId);
// The cases someone else shared with this person.
const sharedWith = (userId) => all(`SELECT s.*, c.ref, c.service_id, c.status, u.name AS owner_name FROM case_shares s
  JOIN cases c ON c.id = s.case_id JOIN users u ON u.id = c.user_id WHERE s.user_id = ? AND s.revoked_at IS NULL ORDER BY s.id DESC`, userId);
// Everyone who can open one of this person's cases, or was invited to (Mi cuenta → Quién ve mis casos).
const givenBy = (userId) => all(`SELECT s.*, c.ref, c.service_id FROM case_shares s JOIN cases c ON c.id = s.case_id
  WHERE ${require('./companies').seeSql(userId)} AND s.revoked_at IS NULL ORDER BY c.id DESC, s.id`);
const revoke = (caseId, id) => run('UPDATE case_shares SET revoked_at = ? WHERE id = ? AND case_id = ? AND revoked_at IS NULL', now(), Number(id), caseId).changes > 0;

module.exports = { MAX_PER_CASE, invite, byToken, accept, access, forCase, sharedWith, givenBy, revoke };
