// Cuentas de empresa: a company (name, optional RNC) with a team of people who each sign in with their own account.
// A case opened "for the company" (cases.company_id) is the whole team's: every active member sees it and works on it
// as its client would (messages, documents, payment, signing), and gets its notices. Someone removed from the team
// loses it at once, even a case they opened themselves. Administrators also manage the team; that is the only difference.
// Personal cases stay personal: the team never sees them.
const crypto = require('crypto');
const { get, all, run, now } = require('./db');

const MAX_MEMBERS = 20;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean = (v, n) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, n);
const ROLES = ['admin', 'member'];

// RNC: 9 digits; a sole trader may use their cédula, 11. Blank is allowed.
const cleanRnc = (v) => String(v || '').replace(/\D/g, '');
const rncOk = (d) => !d || d.length === 9 || d.length === 11;

const ACTIVE = 'm.removed_at IS NULL AND m.accepted_at IS NOT NULL';

function create(user, body) {
  const name = clean(body.name, 120), rnc = cleanRnc(body.rnc);
  if (name.length < 2) return { error: 'name' };
  if (!rncOk(rnc)) return { error: 'rnc' };
  const t = now();
  const { id } = run('INSERT INTO companies (name, rnc, created_by, created_at) VALUES (?,?,?,?)', name, rnc || null, user.id, t);
  run(`INSERT INTO company_members (company_id, user_id, email, name, role, created_at, accepted_at) VALUES (?,?,?,?,'admin',?,?)`,
    id, user.id, String(user.email || '').toLowerCase(), user.name, t, t);
  return { company: get('SELECT * FROM companies WHERE id = ?', id) };
}

function update(companyId, body) {
  const name = clean(body.name, 120), rnc = cleanRnc(body.rnc);
  if (name.length < 2) return { error: 'name' };
  if (!rncOk(rnc)) return { error: 'rnc' };
  run('UPDATE companies SET name = ?, rnc = ? WHERE id = ?', name, rnc || null, companyId);
  return { ok: true };
}

// The companies this person is an active member of, with their role.
const forUser = (userId) => all(`SELECT c.*, m.role, m.id AS member_id FROM company_members m JOIN companies c ON c.id = m.company_id
  WHERE m.user_id = ? AND ${ACTIVE} ORDER BY c.name`, userId);
const membership = (companyId, userId) => get(`SELECT m.* FROM company_members m WHERE m.company_id = ? AND m.user_id = ? AND ${ACTIVE}`, Number(companyId), userId);
const isAdmin = (companyId, userId) => { const m = membership(companyId, userId); return Boolean(m && m.role === 'admin'); };
const ids = (userId) => all(`SELECT m.company_id FROM company_members m WHERE m.user_id = ? AND ${ACTIVE}`, userId).map((x) => x.company_id);

// May this person open this case? Their own personal case, or a company case while they are on that team.
function canUse(c, userId) {
  if (!c) return false;
  if (c.company_id) return Boolean(membership(c.company_id, userId));
  return c.user_id === userId;
}

// The same rule as SQL, for lists (`a` is the cases table's alias). Only integers go into the text.
function seeSql(userId, a = 'c') {
  const p = a ? a + '.' : '';
  const list = ids(userId).map(Number).filter(Number.isInteger);
  const uid = Number(userId) | 0;
  return list.length
    ? `((${p}user_id = ${uid} AND ${p}company_id IS NULL) OR ${p}company_id IN (${list.join(',')}))`
    : `(${p}user_id = ${uid} AND ${p}company_id IS NULL)`;
}

// The team, pending invitations included (the newest invitation last).
const members = (companyId) => all(`SELECT m.*, u.name AS user_name, u.email AS user_email FROM company_members m LEFT JOIN users u ON u.id = m.user_id
  WHERE m.company_id = ? AND m.removed_at IS NULL ORDER BY m.accepted_at IS NULL, m.role, m.id`, companyId);

function invite(company, by, body) {
  const name = clean(body.name, 80), email = clean(body.email, 120).toLowerCase();
  const role = body.role === 'admin' ? 'admin' : 'member';
  if (!name) return { error: 'name' };
  if (!EMAIL_RE.test(email)) return { error: 'email' };
  if (get('SELECT 1 AS x FROM company_members WHERE company_id = ? AND email = ? AND removed_at IS NULL', company.id, email)) return { error: 'dup' };
  if (get('SELECT COUNT(*) AS n FROM company_members WHERE company_id = ? AND removed_at IS NULL', company.id).n >= MAX_MEMBERS) return { error: 'many' };
  const token = crypto.randomBytes(24).toString('hex');
  const { id } = run(`INSERT INTO company_members (company_id, email, name, role, token, invited_by, created_at) VALUES (?,?,?,?,?,?,?)`,
    company.id, email, name, role, token, by.id, now());
  return { member: get('SELECT * FROM company_members WHERE id = ?', id) };
}

const byToken = (token) => (/^[a-f0-9]{48}$/.test(String(token || ''))
  ? get(`SELECT m.*, c.name AS company_name FROM company_members m JOIN companies c ON c.id = m.company_id WHERE m.token = ? AND m.removed_at IS NULL`, String(token))
  : null);

// Only the person invited can join: the signed-in email must be the invited one, and it must be a client account.
function accept(m, user) {
  if (!m || m.removed_at) return 'gone';
  if (user.role !== 'client' || String(user.email || '').toLowerCase() !== m.email) return 'other';
  if (m.user_id && m.user_id !== user.id) return 'gone';
  if (!m.user_id) {
    if (membership(m.company_id, user.id)) { run('UPDATE company_members SET removed_at = ? WHERE id = ?', now(), m.id); return 'ok'; }
    run('UPDATE company_members SET user_id = ?, accepted_at = ? WHERE id = ?', user.id, now(), m.id);
    // A team left without an administrator (the last one left before anyone accepted): the person joining takes it on.
    if (!admins(m.company_id)) run(`UPDATE company_members SET role = 'admin' WHERE id = ?`, m.id);
  }
  return 'ok';
}

function admins(companyId) { return get(`SELECT COUNT(*) AS n FROM company_members m WHERE m.company_id = ? AND m.role = 'admin' AND ${ACTIVE}`, companyId).n; }

// Remove someone (or an invitation). The team always keeps one administrator while anyone else is on it.
function remove(companyId, memberId) {
  const m = get('SELECT * FROM company_members WHERE id = ? AND company_id = ? AND removed_at IS NULL', Number(memberId), companyId);
  if (!m) return 'gone';
  const others = get(`SELECT COUNT(*) AS n FROM company_members m WHERE m.company_id = ? AND m.id <> ? AND ${ACTIVE}`, companyId, m.id).n;
  if (m.accepted_at && m.role === 'admin' && admins(companyId) <= 1 && others > 0) return 'last-admin';
  run('UPDATE company_members SET removed_at = ? WHERE id = ?', now(), m.id);
  // The people they let into the company's cases go with them; the history of each case says so, and the team can invite again.
  if (m.user_id) {
    for (const s of all(`SELECT s.id, s.case_id, s.name FROM case_shares s JOIN cases c ON c.id = s.case_id
      WHERE c.company_id = ? AND s.owner_id = ? AND s.revoked_at IS NULL`, companyId, m.user_id)) {
      if (require('./case-shares').revoke(s.case_id, s.id)) require('./cases').addEvent(s.case_id, 'share_removed', { body: s.name });
    }
  }
  return 'ok';
}

function setRole(companyId, memberId, role) {
  if (!ROLES.includes(role)) return 'bad';
  const m = get(`SELECT * FROM company_members m WHERE m.id = ? AND m.company_id = ? AND m.removed_at IS NULL`, Number(memberId), companyId);
  if (!m) return 'gone';
  if (m.role === 'admin' && role !== 'admin' && m.accepted_at && admins(companyId) <= 1) return 'last-admin';
  run('UPDATE company_members SET role = ? WHERE id = ?', role, m.id);
  return 'ok';
}

// Notices about a company case go to the whole team instead of only the person who opened it.
// Returns null when the notice is not a client notice about a company case (the caller sends it as usual).
function teamFor(caseId, toEmail) {
  const c = get('SELECT company_id FROM cases WHERE id = ?', Number(caseId));
  if (!c || !c.company_id) return null;
  const u = get('SELECT role FROM users WHERE email = ?', toEmail);
  if (u && u.role === 'admin') return null;
  return all(`SELECT u.email FROM company_members m JOIN users u ON u.id = m.user_id WHERE m.company_id = ? AND ${ACTIVE}`, c.company_id).map((x) => x.email);
}

const byId = (id) => get('SELECT * FROM companies WHERE id = ?', Number(id));

// An invitation not accepted yet, to send again.
const pending = (companyId, memberId) => get('SELECT * FROM company_members WHERE id = ? AND company_id = ? AND removed_at IS NULL AND accepted_at IS NULL', Number(memberId), companyId);

module.exports = { MAX_MEMBERS, pending, ROLES, rncOk, cleanRnc, create, update, forUser, membership, isAdmin, ids, canUse, seeSql, members, invite, byToken, accept, remove, setRole, teamFor, byId };
