// "Nuevo cliente": a lawyer opens an account for someone who called or came to the office (Despacho → Clientes).
// The account has no password and is marked terms_pending: the person gets a one-use link (7 days) to
// /bienvenida/:token, which signs them in; before anything else they accept the privacy policy and terms
// (and may choose a password) at /bienvenida. Until then every Oficina Digital page sends them there.
const crypto = require('node:crypto');
const { get, run, now } = require('./db');
const { notify } = require('./notify');

const DAYS = 7;
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');

function create(lawyer, { name, email, phone, country, lang }) {
  const { id } = run(`INSERT INTO users (email, password_hash, name, phone, country, lang, created_at, lawyer_id, terms_pending, invited_by)
                      VALUES (?, '!', ?, ?, ?, ?, ?, ?, 1, ?)`, email, name, phone || null, country || null, lang, now(), lawyer.id, lawyer.id);
  send({ id, email, lang });
  return id;
}

// A fresh link (the old one stops working); also "Enviar el enlace otra vez".
function send(u) {
  const token = crypto.randomBytes(32).toString('hex');
  run('DELETE FROM invites WHERE user_id = ?', u.id);
  run('INSERT INTO invites (token_hash, user_id, expires_at) VALUES (?,?,?)', sha256(token), u.id, new Date(Date.now() + DAYS * 864e5).toISOString());
  notify(u.email, 'account_invite', { path: '/bienvenida/' + token, lang: u.lang });
}

// The account the link opens, once.
function use(token) {
  if (!/^[a-f0-9]{64}$/.test(String(token || ''))) return null;
  const row = get('SELECT * FROM invites WHERE token_hash = ? AND expires_at > ?', sha256(token), now());
  if (!row) return null;
  run('DELETE FROM invites WHERE user_id = ?', row.user_id);
  return get('SELECT id, role FROM users WHERE id = ? AND terms_pending = 1 AND closed_at IS NULL', row.user_id);
}

module.exports = { create, send, use, DAYS };
