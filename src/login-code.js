// Sign in with a code sent by email, on the same page as the password (/ingresar).
// Six digits, valid 15 minutes, five tries, one at a time per account. The page answers the same whether or not
// the account exists. The same email carries a one-click link (/ingresar/enlace/<token>, 32 random bytes, only its
// hash kept) that signs in without typing: it lives and dies with the code, and using either one ends both.
const crypto = require('node:crypto');
const sec = require('./security');
const { get, run, now } = require('./db');
const { notify } = require('./notify');

const CODE_MINUTES = 15, CODE_TRIES = 5;
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const codeHash = (userId, code) => sha256(userId + ':' + code);

// 'limited' when too many codes were asked for; otherwise 'sent' (also when there is no such account).
function send(email, ip) {
  if (sec.rateLimited('code:' + (ip || ''), 8, 60 * 60e3) || sec.rateLimited('code:' + email, 4, 60 * 60e3)) return 'limited';
  const u = get('SELECT id, email FROM users WHERE email = ? AND closed_at IS NULL', email);
  if (u) {
    const code = String(crypto.randomInt(0, 1e6)).padStart(6, '0');
    const token = crypto.randomBytes(32).toString('base64url');
    run('INSERT OR REPLACE INTO login_codes (user_id, code_hash, expires_at, tries, link_hash) VALUES (?,?,?,0,?)', u.id, codeHash(u.id, code), new Date(Date.now() + CODE_MINUTES * 60e3).toISOString(), sha256('link:' + token));
    notify(u.email, 'login_code', { code, path: '/ingresar/enlace/' + token });
  }
  return 'sent';
}

// The user the code signs in, or null. A wrong code counts as a try; a used code is gone.
function check(email, rawCode, ip) {
  const code = String(rawCode || '').replace(/\D/g, '');
  if (sec.rateLimited('codecheck:' + (ip || ''), 20, 15 * 60e3)) return null;
  const u = get('SELECT id, role FROM users WHERE email = ?', email);
  const row = u && get('SELECT * FROM login_codes WHERE user_id = ? AND expires_at > ?', u.id, now());
  if (!row || row.tries >= CODE_TRIES) return null;
  const a = Buffer.from(codeHash(u.id, code)), b = Buffer.from(row.code_hash);
  if (code.length !== 6 || !crypto.timingSafeEqual(a, b)) {
    run('UPDATE login_codes SET tries = tries + 1 WHERE user_id = ?', u.id);
    return null;
  }
  run('DELETE FROM login_codes WHERE user_id = ?', u.id);
  return u;
}

// The user the email's link signs in, or null. The link works once, within the code's 15 minutes.
function checkLink(rawToken, ip) {
  const token = String(rawToken || '');
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(token) || sec.rateLimited('linkcheck:' + (ip || ''), 20, 15 * 60e3)) return null;
  const row = get('SELECT user_id FROM login_codes WHERE link_hash = ? AND expires_at > ?', sha256('link:' + token), now());
  if (!row) return null;
  run('DELETE FROM login_codes WHERE user_id = ?', row.user_id);
  return get('SELECT id, role FROM users WHERE id = ? AND closed_at IS NULL', row.user_id) || null;
}

module.exports = { send, check, checkLink, CODE_MINUTES };
