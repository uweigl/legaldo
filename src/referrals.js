// Recomendar Juris: each client has a personal link (/r/<code>). No rewards, no discounts.
// Whoever creates an account after opening it is noted as recommended by that client. Only the firm sees
// who recommended whom (Despacho → client page); the client who shared the link is never told who used it.
const crypto = require('crypto');
const { get, run, all } = require('./db');

const COOKIE = 'ref';
const DAYS = 30;
const ALPHA = 'abcdefghjkmnpqrstuvwxyz23456789';   // no 0/o, 1/l/i: easy to read aloud

const isCode = (c) => typeof c === 'string' && /^[a-z0-9]{8}$/.test(c);

function codeFor(userId) {
  const u = get(`SELECT ref_code FROM users WHERE id = ? AND role = 'client'`, userId);
  if (!u) return null;
  if (u.ref_code) return u.ref_code;
  for (let i = 0; i < 20; i++) {
    const code = Array.from(crypto.randomBytes(8), (b) => ALPHA[b % ALPHA.length]).join('');
    if (get('SELECT 1 AS x FROM users WHERE ref_code = ?', code)) continue;
    run('UPDATE users SET ref_code = ? WHERE id = ? AND ref_code IS NULL', code, userId);
    return get('SELECT ref_code FROM users WHERE id = ?', userId).ref_code;
  }
  return null;
}

// The client a code belongs to (only clients can recommend).
function byCode(code) {
  if (!isCode(code)) return null;
  const u = get(`SELECT id FROM users WHERE ref_code = ? AND role = 'client'`, code);
  return u ? u.id : null;
}

// Who recommended the visitor creating an account now, from the cookie /r/<code> set.
const fromReq = (req) => byCode(req.cookies && req.cookies[COOKIE]);

function note(newUserId, req, res) {
  const by = fromReq(req);
  if (by && by !== newUserId) run('UPDATE users SET referred_by = ? WHERE id = ? AND referred_by IS NULL', by, newUserId);
  if (req.cookies && req.cookies[COOKIE]) res.clearCookie(COOKIE, require('./security').cookieOpts());
}

// For the Despacho: who recommended this client, and whom this client recommended.
const recommendedBy = (userId) => get(`SELECT r.id, r.name FROM users u JOIN users r ON r.id = u.referred_by WHERE u.id = ?`, userId) || null;
const recommended = (userId) => all(`SELECT id, name, created_at FROM users WHERE referred_by = ? AND role = 'client' ORDER BY id DESC`, userId);

module.exports = { COOKIE, DAYS, isCode, codeFor, byCode, fromReq, note, recommendedBy, recommended };
