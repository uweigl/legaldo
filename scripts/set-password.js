// Create the lawyer's admin account, or reset any user's password.
//
//   node scripts/set-password.js admin  abogado@firma.do "Nombre"   (create or promote an admin)
//   node scripts/set-password.js reset  cliente@correo.com          (reset a password)
//
// The new password is read from the terminal so it never lands in shell history.
const readline = require('node:readline');
const { get, run, now } = require('../src/db');
const { hashPassword } = require('../src/security');

const [mode, email, name] = process.argv.slice(2);
if (!['admin', 'reset'].includes(mode) || !email) {
  console.error('Usage: node scripts/set-password.js <admin|reset> <email> [name]');
  process.exit(1);
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.question('New password (min 12 characters): ', (password) => {
  rl.close();
  if (password.length < 12) {
    console.error('Password too short.');
    process.exit(1);
  }
  const user = get('SELECT id FROM users WHERE email = ?', email);
  if (user) {
    run('UPDATE users SET password_hash = ? WHERE id = ?', hashPassword(password), user.id);
    if (mode === 'admin') run(`UPDATE users SET role = 'admin' WHERE id = ?`, user.id);
    run('DELETE FROM sessions WHERE user_id = ?', user.id); // sign out everywhere
    console.log(`Password updated for ${email}.`);
  } else if (mode === 'admin') {
    run(`INSERT INTO users (email, password_hash, name, role, created_at) VALUES (?,?,?,'admin',?)`, email, hashPassword(password), name || 'Admin', now());
    console.log(`Admin account created for ${email}.`);
  } else {
    console.error('No user with that email.');
    process.exit(1);
  }
});
