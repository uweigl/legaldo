// Copia de seguridad (Despacho → /admin/respaldo): everything the firm keeps, in one ZIP a lawyer downloads and
// stores somewhere safe. It holds a consistent snapshot of the database (taken with VACUUM INTO while the site
// runs; open sessions and sign-in codes left out) and every uploaded file. The previews are left out: they are
// drawn again on demand. Restoring is putting firm.db and the uploads folder back in DATA_DIR (see LEAME.txt).
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const { db, get, all, run, now, DATA_DIR, UPLOAD_DIR } = require('./db');

const REMIND_DAYS = 7;
const MAX_BYTES = 3.5 * 1024 ** 3;   // a plain ZIP stops at 4 GB

db.exec(`CREATE TABLE IF NOT EXISTS backups (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  bytes INTEGER,
  files INTEGER,
  created_at TEXT NOT NULL
)`);

function uploads() {
  let names = [];
  try { names = fs.readdirSync(UPLOAD_DIR); } catch { return []; }
  return names.map((n) => path.join(UPLOAD_DIR, n)).filter((f) => { try { return fs.statSync(f).isFile(); } catch { return false; } });
}

// What a backup would hold now, for the page.
function size() {
  const files = uploads();
  let bytes = 0;
  for (const f of files) bytes += fs.statSync(f).size;
  try { bytes += fs.statSync(path.join(DATA_DIR, 'firm.db')).size; } catch { /* new install */ }
  return { files: files.length, bytes, tooBig: bytes > MAX_BYTES };
}

// A snapshot of the database without the secrets of open sessions. Returns its path; the caller deletes it.
function snapshot() {
  const file = path.join(DATA_DIR, `backup-${process.pid}-${Date.now()}.db`);
  db.exec(`VACUUM INTO '${file.replace(/'/g, "''")}'`);
  const copy = new DatabaseSync(file);
  for (const t of ['sessions', 'login_codes', 'password_resets', 'email_changes', 'invites']) { try { copy.exec(`DELETE FROM ${t}`); } catch { /* table not there */ } }
  copy.exec('VACUUM');
  copy.close();
  return file;
}

// Copies left behind when the server stopped in the middle of a download. Run at start, when none is being written.
function sweep() {
  let names = [];
  try { names = fs.readdirSync(DATA_DIR).filter((n) => /^backup-\d+-\d+\.db(-journal|-wal|-shm)?$/.test(n)); } catch { return 0; }
  for (const n of names) fs.rmSync(path.join(DATA_DIR, n), { force: true });
  return names.length;
}

const readme = (firmName, at) => [
  `Copia de seguridad de ${firmName} · ${at}`,
  '',
  'Contiene:',
  '  firm.db   la base de datos (clientes, casos, mensajes, pagos, plantillas...)',
  '  uploads/  todos los documentos subidos',
  '',
  'Guárdela en un lugar seguro: tiene datos confidenciales de los clientes.',
  'No incluye las sesiones abiertas ni las vistas previas (se vuelven a dibujar solas).',
  '',
  'Para restaurar: con el sitio detenido, ponga firm.db y la carpeta uploads/ dentro de la carpeta de datos',
  '(DATA_DIR; en Fly, el volumen montado) y vuelva a iniciar el sitio. Todos tendrán que volver a entrar.',
  'IMPORTANTE: antes de iniciar, borre de esa carpeta firm.db-wal y firm.db-shm si están: son de la base anterior',
  'y con ellos el sitio puede no arrancar.',
  '',
  `Backup of ${firmName}. firm.db is the database and uploads/ the documents. To restore, with the site stopped,`,
  'put both into DATA_DIR and start it again. Everyone will have to sign in again.',
  'IMPORTANT: before starting, delete firm.db-wal and firm.db-shm from that folder if they are there: they belong to',
  'the previous database and can keep the site from starting.',
  '',
].join('\r\n');

// Writes the whole backup to `out` (the response) and notes it. Resolves with { bytes, files }.
async function write(out, user, firmName) {
  const at = now();
  const snap = snapshot();
  try {
    const files = uploads();
    const items = [
      { name: 'LEAME.txt', data: Buffer.from('\ufeff' + readme(firmName, at.slice(0, 16).replace('T', ' ') + ' UTC'), 'utf8') },
      { name: 'firm.db', file: snap },
      ...files.map((f) => ({ name: 'uploads/' + path.basename(f), file: f, date: fs.statSync(f).mtime })),
    ];
    const bytes = await require('./zip').writeZip(out, items);
    run('INSERT INTO backups (user_id, bytes, files, created_at) VALUES (?,?,?,?)', user.id, bytes, files.length, at);
    return { bytes, files: files.length };
  } finally {
    fs.rmSync(snap, { force: true });
  }
}

const last = () => get('SELECT b.*, u.name AS user_name FROM backups b JOIN users u ON u.id = b.user_id ORDER BY b.id DESC LIMIT 1') || null;
const history = () => all('SELECT b.*, u.name AS user_name FROM backups b JOIN users u ON u.id = b.user_id ORDER BY b.id DESC LIMIT 10');
// Time for a new one: none yet (once there is something to keep), or the last is older than REMIND_DAYS.
function due() {
  const l = last();
  if (!l) return Boolean(get(`SELECT 1 AS x FROM cases LIMIT 1`));
  return Date.now() - new Date(l.created_at).getTime() > REMIND_DAYS * 864e5;
}

module.exports = { sweep, readme, REMIND_DAYS, MAX_BYTES, size, snapshot, write, last, history, due };
