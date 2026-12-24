const path = require('node:path');
const fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const db = new DatabaseSync(path.join(DATA_DIR, 'firm.db'));

db.exec(`
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  country TEXT,
  role TEXT NOT NULL DEFAULT 'client' CHECK (role IN ('client','admin')),
  lang TEXT NOT NULL DEFAULT 'es',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS search_misses (
  q TEXT PRIMARY KEY,
  n INTEGER NOT NULL DEFAULT 1,
  last_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS logins (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  at TEXT NOT NULL,
  ip TEXT,
  agent TEXT
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS cases (
  id INTEGER PRIMARY KEY,
  ref TEXT UNIQUE,
  user_id INTEGER NOT NULL REFERENCES users(id),
  service_id TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'received',
  quote_amount INTEGER,
  quote_currency TEXT,
  quote_note TEXT,
  quote_accepted_at TEXT,
  payment_status TEXT NOT NULL DEFAULT 'none' CHECK (payment_status IN ('none','reported','paid')),
  internal_notes TEXT NOT NULL DEFAULT '',
  unread_client INTEGER NOT NULL DEFAULT 0,
  unread_admin INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS cases_user ON cases(user_id);

CREATE TABLE IF NOT EXISTS case_events (
  id INTEGER PRIMARY KEY,
  case_id INTEGER NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  status TEXT,
  body TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY,
  case_id INTEGER NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  author_id INTEGER NOT NULL REFERENCES users(id),
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS documents (
  id INTEGER PRIMARY KEY,
  case_id INTEGER NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  uploader_id INTEGER NOT NULL REFERENCES users(id),
  original_name TEXT NOT NULL,
  stored_name TEXT NOT NULL,
  mime TEXT,
  size INTEGER,
  label TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS consultations (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  case_id INTEGER REFERENCES cases(id),
  starts_at TEXT NOT NULL,
  mode TEXT NOT NULL,
  topic TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','confirmed','cancelled','done')),
  meeting_link TEXT,
  created_at TEXT NOT NULL
);
-- One live booking per time slot.
CREATE UNIQUE INDEX IF NOT EXISTS consult_slot ON consultations(starts_at)
  WHERE status IN ('requested','confirmed');
`);

db.exec(`
CREATE TABLE IF NOT EXISTS login_codes (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  tries INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS password_resets (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS email_changes (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  new_email TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS invites (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS blocked_days (
  date TEXT PRIMARY KEY,
  note TEXT
);
CREATE TABLE IF NOT EXISTS leo_chats (
  id INTEGER PRIMARY KEY,
  token_hash TEXT UNIQUE NOT NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  lang TEXT,
  page TEXT,
  started_at TEXT NOT NULL,
  last_at TEXT NOT NULL,
  last_visitor_at TEXT,
  notified_at TEXT,
  seen_line INTEGER NOT NULL DEFAULT 0,
  joined_by INTEGER
);
CREATE TABLE IF NOT EXISTS leo_chat_lines (
  id INTEGER PRIMARY KEY,
  chat_id INTEGER NOT NULL REFERENCES leo_chats(id) ON DELETE CASCADE,
  who TEXT NOT NULL CHECK (who IN ('me','leo','lawyer')),
  lawyer_id INTEGER,
  body TEXT NOT NULL,
  at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS leo_chat_lines_chat ON leo_chat_lines(chat_id, id);
CREATE INDEX IF NOT EXISTS leo_chats_last ON leo_chats(last_at);
`);

db.exec(`
CREATE TABLE IF NOT EXISTS template_state (
  id TEXT PRIMARY KEY,
  published INTEGER NOT NULL DEFAULT 0,
  body TEXT,
  updated_at TEXT,
  updated_by INTEGER
);
CREATE TABLE IF NOT EXISTS generated_docs (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  template_id TEXT NOT NULL,
  title TEXT NOT NULL,
  data TEXT NOT NULL,
  html TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS generated_docs_user ON generated_docs(user_id);
CREATE TABLE IF NOT EXISTS authorized_contacts (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  relation TEXT NOT NULL,
  contact TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS authorized_contacts_user ON authorized_contacts(user_id);
`);

// Additive migrations for databases created by earlier versions.
// What the client answers to Leo's questions about a case (one answer per fact).
db.exec(`CREATE TABLE IF NOT EXISTS case_facts (
  case_id INTEGER NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  key TEXT NOT NULL,
  value TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (case_id, key)
)`);
function addColumn(table, column, type) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all();
  if (cols.some((c) => c.name === column)) return false;
  db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
  return true;
}
addColumn('cases', 'quote_accepted_ip', 'TEXT');
addColumn('login_codes', 'link_hash', 'TEXT');
// The case a generated document was sent to for a lawyer's review, and when
addColumn('generated_docs', 'review_case_id', 'INTEGER REFERENCES cases(id) ON DELETE SET NULL');
addColumn('generated_docs', 'review_at', 'TEXT');
// Biblioteca Juris: a lawyer's check of a law's OCR text (Despacho → Textos de leyes). `text` is the corrected text
// (null keeps the file's), `checked_by` set means it was compared with the source and is shown on the site.
db.exec(`CREATE TABLE IF NOT EXISTS law_text_reviews (
  law_id TEXT PRIMARY KEY,
  text TEXT,
  edited_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  edited_at TEXT,
  checked_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  checked_at TEXT
)`); // the one-click sign-in link in the code's email (sha256 of its token)
addColumn('documents', 'removed_at', 'TEXT'); // set when the client takes a file back; the lawyer can restore it
// Half to start, half at the end: whether this case's fee is split, and where the second half stands.
addColumn('cases', 'pay_split', 'INTEGER NOT NULL DEFAULT 0');
addColumn('cases', 'balance_status', "TEXT NOT NULL DEFAULT 'none'");
// Recovery cases: the client pays an advance to start (quote_amount); advance_pct is the share of what is
// recovered, and the balance is worked out once the lawyer records the amount recovered.
addColumn('cases', 'advance_pct', 'REAL');
addColumn('cases', 'recovered_amount', 'INTEGER');
// Percentage fees on a deal (a purchase, a sale, a merger): half the published minimum is paid to start, and
// advance_min holds that minimum; recovered_amount then holds the value of the transaction.
addColumn('cases', 'advance_min', 'INTEGER');
addColumn('cases', 'recovered_at', 'TEXT');
// Leo, the office manager: which lawyer a case belongs to (NULL: shared by all), the lawyers' own reminders,
// what each lawyer's plan held on a day (to show progress), tasks moved to a later day, and the morning email.
addColumn('cases', 'lawyer_id', 'INTEGER REFERENCES users(id)');
db.exec(`
-- Built-in video calls (src/calls.js). A room joins one client and the firm's lawyers, for a consultation or a case.
-- The picture and sound go straight between the two browsers; the server only passes the short setup messages.
CREATE TABLE IF NOT EXISTS call_rooms (
  id INTEGER PRIMARY KEY,
  token TEXT NOT NULL UNIQUE,
  client_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  case_id INTEGER REFERENCES cases(id) ON DELETE CASCADE,
  consultation_id INTEGER REFERENCES consultations(id) ON DELETE CASCADE,
  created_by INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL,
  ended_at TEXT
);
CREATE TABLE IF NOT EXISTS call_signals (
  id INTEGER PRIMARY KEY,
  room_id INTEGER NOT NULL REFERENCES call_rooms(id) ON DELETE CASCADE,
  from_id INTEGER NOT NULL,
  kind TEXT NOT NULL,
  body TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS call_signals_room ON call_signals(room_id, id);

-- A lawyer's own ready-made replies, shown as chips under the message box. {nombre} becomes the client's first name.
CREATE TABLE IF NOT EXISTS saved_replies (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lang TEXT,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reminders (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  case_id INTEGER REFERENCES cases(id) ON DELETE CASCADE,
  due_on TEXT NOT NULL,
  at_time TEXT,
  text TEXT NOT NULL,
  done_at TEXT,
  notified_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS reminders_due ON reminders(user_id, due_on);
CREATE TABLE IF NOT EXISTS day_tasks (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  key TEXT NOT NULL,
  icon TEXT, title TEXT, who TEXT, href TEXT,
  added_at TEXT NOT NULL,
  done_at TEXT,
  moved INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day, key)
);
CREATE TABLE IF NOT EXISTS task_snoozes (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  key TEXT NOT NULL,
  until_day TEXT NOT NULL,
  PRIMARY KEY (user_id, key)
);
CREATE TABLE IF NOT EXISTS lawyer_days (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  mailed_at TEXT,
  PRIMARY KEY (user_id, day)
);
CREATE TABLE IF NOT EXISTS call_alerts (
  consultation_id INTEGER PRIMARY KEY,
  sent_at TEXT NOT NULL
);
`);
// Personalisation: what the client told us about themselves, and when they were last here.
addColumn('users', 'profile', 'TEXT');
addColumn('users', 'currency', 'TEXT');
addColumn('users', 'contact_pref', 'TEXT');
addColumn('users', 'last_seen_at', 'TEXT');
addColumn('users', 'prev_seen_at', 'TEXT');
// Each client's own lawyer (src/lawyers.js), and the card each lawyer shows their clients.
addColumn('users', 'lawyer_id', 'INTEGER REFERENCES users(id)');
addColumn('users', 'law_title', 'TEXT');
addColumn('users', 'bar_no', 'TEXT');
addColumn('users', 'law_langs', 'TEXT');
addColumn('users', 'law_bio', 'TEXT');
addColumn('users', 'law_email', 'TEXT');
addColumn('users', 'law_phone', 'TEXT');
// The last client message a lawyer marked as needing no reply ("Gracias"): the conversation stops waiting.
addColumn('cases', 'msg_settled_id', 'INTEGER');
// The firm's private note about a client (never shown to the client).
addColumn('users', 'firm_note', 'TEXT');
// Recomendar Juris (src/referrals.js): the client's own link code, and who recommended a new client.
addColumn('users', 'ref_code', 'TEXT');
addColumn('users', 'referred_by', 'INTEGER REFERENCES users(id)');
// Cómo nos encontró (src/came-from.js): the first channel a new client came from (utm_source or the linking site).
addColumn('users', 'came_from', 'TEXT');
db.exec('CREATE UNIQUE INDEX IF NOT EXISTS users_ref_code ON users(ref_code)');
// Cuentas de empresa (src/companies.js): a company, its team, and the cases opened for it.
db.exec(`CREATE TABLE IF NOT EXISTS companies (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  rnc TEXT,
  created_by INTEGER NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL
)`);
db.exec(`CREATE TABLE IF NOT EXISTS company_members (
  id INTEGER PRIMARY KEY,
  company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id),
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member',
  token TEXT UNIQUE,
  invited_by INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL,
  accepted_at TEXT,
  removed_at TEXT
)`);
db.exec('CREATE INDEX IF NOT EXISTS company_members_user ON company_members(user_id)');
db.exec('CREATE INDEX IF NOT EXISTS company_members_co ON company_members(company_id)');
addColumn('cases', 'company_id', 'INTEGER REFERENCES companies(id)');
// Embudo por servicio (src/funnel-stats.js): anonymous counts per day, step, service and page language.
db.exec(`CREATE TABLE IF NOT EXISTS funnel_daily (
  day TEXT NOT NULL,
  step TEXT NOT NULL,
  service_id TEXT NOT NULL DEFAULT '',
  lang TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, step, service_id, lang)
)`);
// Estadísticas (src/site-stats.js): anonymous counts per day, kind (views, visitors, page, source…) and key.
db.exec(`CREATE TABLE IF NOT EXISTS site_daily (
  day TEXT NOT NULL,
  kind TEXT NOT NULL,
  key TEXT NOT NULL DEFAULT '',
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, kind, key)
)`);
// Monthly goals on Estadísticas (src/site-stats.js): one target per month and metric.
db.exec(`CREATE TABLE IF NOT EXISTS stat_goals (
  month TEXT NOT NULL,
  metric TEXT NOT NULL,
  target INTEGER NOT NULL,
  set_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  set_at TEXT NOT NULL,
  PRIMARY KEY (month, metric)
)`);
// Visitor profiles, only for visitors who accepted (src/visitor-profiles.js): one random ID in the first-party
// cookie jv; its hash is the key. Events are the visits, pages, reading, searches and goals; deleted after 90 days.
db.exec(`CREATE TABLE IF NOT EXISTS visitor_profiles (
  id INTEGER PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  last_at TEXT NOT NULL,
  visits INTEGER NOT NULL DEFAULT 0,
  pages INTEGER NOT NULL DEFAULT 0,
  first_src TEXT, first_camp TEXT, first_page TEXT, device TEXT, lang TEXT,
  linked_at TEXT, visits_at_account INTEGER,
  case_summary TEXT
)`);
db.exec(`CREATE TABLE IF NOT EXISTS visitor_events (
  id INTEGER PRIMARY KEY,
  profile_id INTEGER NOT NULL REFERENCES visitor_profiles(id) ON DELETE CASCADE,
  visit INTEGER NOT NULL,
  at TEXT NOT NULL,
  kind TEXT NOT NULL,
  key TEXT NOT NULL DEFAULT '',
  secs INTEGER,
  scroll INTEGER
)`);
db.exec('CREATE INDEX IF NOT EXISTS visitor_events_profile ON visitor_events (profile_id, id)');
db.exec('CREATE INDEX IF NOT EXISTS visitor_events_at ON visitor_events (at)');
db.exec('CREATE INDEX IF NOT EXISTS visitor_profiles_user ON visitor_profiles (user_id)');
db.exec('CREATE INDEX IF NOT EXISTS visitor_profiles_last ON visitor_profiles (last_at)');
// Recordings of how a visitor used one public page (src/replays.js): pointer, scroll, taps, which field was typed in and
// how many characters (never the text). Kept 30 days.
db.exec(`CREATE TABLE IF NOT EXISTS visitor_replays (
  id INTEGER PRIMARY KEY,
  profile_id INTEGER NOT NULL REFERENCES visitor_profiles(id) ON DELETE CASCADE,
  rid TEXT NOT NULL UNIQUE,
  visit INTEGER NOT NULL,
  page TEXT NOT NULL,
  lang TEXT,
  w INTEGER, h INTEGER,
  started_at TEXT NOT NULL,
  last_at TEXT NOT NULL,
  ms INTEGER NOT NULL DEFAULT 0,
  n INTEGER NOT NULL DEFAULT 0,
  bytes INTEGER NOT NULL DEFAULT 0
)`);
db.exec(`CREATE TABLE IF NOT EXISTS replay_chunks (
  replay_id INTEGER NOT NULL REFERENCES visitor_replays(id) ON DELETE CASCADE,
  seq INTEGER NOT NULL,
  data TEXT NOT NULL,
  PRIMARY KEY (replay_id, seq)
)`);
db.exec('CREATE INDEX IF NOT EXISTS visitor_replays_profile ON visitor_replays (profile_id, id)');
db.exec('CREATE INDEX IF NOT EXISTS visitor_replays_last ON visitor_replays (last_at)');
// The plan of a case: steps the lawyer writes and ticks; the client sees them on the case page.
db.exec(`CREATE TABLE IF NOT EXISTS case_steps (
  id INTEGER PRIMARY KEY,
  case_id INTEGER NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  pos INTEGER NOT NULL DEFAULT 0,
  text TEXT NOT NULL,
  done_at TEXT,
  created_at TEXT NOT NULL
)`);
db.exec('CREATE INDEX IF NOT EXISTS case_steps_case ON case_steps(case_id, pos)');
// Dates of a case the client must know (src/case-dates.js): hearing, signing, appointment, deadline.
db.exec(`CREATE TABLE IF NOT EXISTS case_dates (
  id INTEGER PRIMARY KEY,
  case_id INTEGER NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  on_date TEXT NOT NULL,
  at_time TEXT,
  title TEXT,
  place TEXT,
  attend INTEGER NOT NULL DEFAULT 0,
  created_by INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL,
  cancelled_at TEXT,
  reminded_at TEXT
)`);
db.exec('CREATE INDEX IF NOT EXISTS case_dates_case ON case_dates(case_id, on_date)');
addColumn('case_dates', 'lawyer_reminded_at', 'TEXT');   // the lawyer's own reminder, the working day before
addColumn('consultations', 'reminded_for', 'TEXT');        // the starts_at the client was reminded of: a moved consultation is reminded again
// Family access (src/case-shares.js): someone the client invited to follow one case.
db.exec(`CREATE TABLE IF NOT EXISTS case_shares (
  id INTEGER PRIMARY KEY,
  case_id INTEGER NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  owner_id INTEGER NOT NULL REFERENCES users(id),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  relation TEXT,
  can_upload INTEGER NOT NULL DEFAULT 0,
  token TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  user_id INTEGER REFERENCES users(id),
  accepted_at TEXT,
  revoked_at TEXT
)`);
db.exec('CREATE INDEX IF NOT EXISTS case_shares_case ON case_shares(case_id)');
db.exec('CREATE INDEX IF NOT EXISTS case_shares_user ON case_shares(user_id)');
// Documents the lawyer asked for beyond the service's list: each one is a slot of the case's checklist
// (slot number 1000 + id, files labelled req:<slot>), with its own upload box for the client.
db.exec(`CREATE TABLE IF NOT EXISTS doc_requests (
  id INTEGER PRIMARY KEY,
  case_id INTEGER NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  created_by INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL,
  cancelled_at TEXT
)`);
db.exec('CREATE INDEX IF NOT EXISTS doc_requests_case ON doc_requests(case_id)');
// Renewals the lawyer noted on a case (src/renewals.js): the day a permit, trademark or lease must be renewed.
db.exec(`CREATE TABLE IF NOT EXISTS case_renewals (
  id INTEGER PRIMARY KEY,
  case_id INTEGER NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  due_on TEXT NOT NULL,
  service_id TEXT NOT NULL,
  note TEXT,
  created_by INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL,
  notified_60 TEXT,
  notified_30 TEXT,
  notified_7 TEXT,
  started_case_id INTEGER,
  cancelled_at TEXT
)`);
db.exec('CREATE INDEX IF NOT EXISTS case_renewals_case ON case_renewals(case_id, due_on)');
// The client's opinion when a case is completed: 1 to 5 and an optional comment. Only the firm reads it.
// followed_at: a lawyer talked to the client about a low score (Leo plans that call, src/workday.js).
db.exec(`CREATE TABLE IF NOT EXISTS case_feedback (
  id INTEGER PRIMARY KEY,
  case_id INTEGER NOT NULL UNIQUE REFERENCES cases(id) ON DELETE CASCADE,
  score INTEGER NOT NULL,
  comment TEXT,
  created_at TEXT NOT NULL,
  followed_at TEXT
)`);
// Read receipts: the last message id each side has had on screen, and when.
addColumn('cases', 'client_read_id', 'INTEGER');
addColumn('cases', 'client_read_at', 'TEXT');
addColumn('cases', 'firm_read_id', 'INTEGER');
addColumn('cases', 'firm_read_at', 'TEXT');
// Electronic signature of documents shared by the firm.
addColumn('documents', 'sign_requested', 'INTEGER NOT NULL DEFAULT 0');
addColumn('documents', 'sha256', 'TEXT');
addColumn('documents', 'signed_at', 'TEXT');
addColumn('documents', 'signed_name', 'TEXT');
addColumn('documents', 'signed_ip', 'TEXT');
addColumn('documents', 'signed_by', 'INTEGER REFERENCES users(id)');   // the account that signed: on a company case, not always the one that opened it
// Consultations are paid to book. Rows from before this rule count as paid.
// Leo's instant reply to a client's message, kept under it: { es, en } as JSON.
addColumn('messages', 'leo_reply', 'TEXT');
// A voice note: the message points at its audio file, kept with the case's documents (label 'voice').
addColumn('messages', 'doc_id', 'INTEGER REFERENCES documents(id)');
addColumn('consultations', 'pay_status', "TEXT NOT NULL DEFAULT 'paid'");
addColumn('consultations', 'receipt_stored', 'TEXT');
addColumn('consultations', 'receipt_name', 'TEXT');
// The language the consultation is held in: Spanish, English or German (src/format.js CALL_LANGS).
addColumn('consultations', 'lang', 'TEXT');
addColumn('consultations', 'receipt_mime', 'TEXT');
addColumn('consultations', 'receipt_at', 'TEXT');
// Billing details for invoices (src/billing.js), and when a consultation's payment was confirmed.
addColumn('users', 'billing_name', 'TEXT');
addColumn('users', 'billing_id', 'TEXT');
addColumn('consultations', 'paid_at', 'TEXT');
addColumn('consultations', 'hold_notice_at', 'TEXT');
addColumn('consultations', 'refund_done_at', 'TEXT');   // a paid one that was cancelled: when a lawyer noted the money as returned or credited
// Consulta descontada (src/consult-credit.js): the consultation taken off a case's first payment.
addColumn('consultations', 'credited_case_id', 'INTEGER REFERENCES cases(id)');
addColumn('cases', 'consult_credit', 'INTEGER');
addColumn('cases', 'consult_credit_id', 'INTEGER REFERENCES consultations(id)');
addColumn('call_rooms', 'declined_at', 'TEXT');
addColumn('messages', 'send_key', 'TEXT');   // made by the sender's browser: the same send tried twice is one message
addColumn('call_rooms', 'talk_seconds', 'INTEGER');
// "En trámite" (src/outside.js): the outside office holding the case's file, since when, and its file number.
addColumn('cases', 'outside_at', 'TEXT');
addColumn('cases', 'outside_name', 'TEXT');
addColumn('cases', 'outside_since', 'TEXT');
addColumn('cases', 'outside_ref', 'TEXT');
addColumn('cases', 'outside_checked', 'TEXT');
addColumn('users', 'notice_prefs', 'TEXT');
addColumn('users', 'passport_expires', 'TEXT');   // the client's own documents (src/id-expiry.js), optional
addColumn('users', 'cedula_expires', 'TEXT');
addColumn('users', 'passport_notified', 'INTEGER');
addColumn('users', 'cedula_notified', 'INTEGER');
// "Cerrar mi cuenta": the client asks (Mi cuenta), a lawyer reviews and closes it from the client's page (src/account-close.js)
addColumn('users', 'close_requested_at', 'TEXT');
addColumn('users', 'close_note', 'TEXT');
addColumn('users', 'closed_at', 'TEXT');
// The lawyer's "Fuera de la oficina hasta" (Mi cuenta → Mi ficha): clients see it on the lawyer's card until that day
addColumn('users', 'away_until', 'TEXT');
// "Nuevo cliente" (src/invites.js): an account a lawyer opened; the person accepts the terms at /bienvenida first
addColumn('users', 'terms_pending', 'INTEGER NOT NULL DEFAULT 0');
addColumn('users', 'invited_by', 'INTEGER REFERENCES users(id)');   // JSON: which optional notices a client wants, by email and by app notice (src/notice-prefs.js)

// The Despacho asks for each case's last message, document and event; without these, every case reads the whole tables.
db.exec('CREATE INDEX IF NOT EXISTS messages_case ON messages(case_id, id)');
db.exec('CREATE INDEX IF NOT EXISTS documents_case ON documents(case_id, id)');
db.exec('CREATE INDEX IF NOT EXISTS case_events_case ON case_events(case_id, id)');

// A status line the site wrote by itself (the payment was confirmed, the client delivered what was asked): it is not
// contact from the firm, so Leo's plan does not take it for the lawyer having started. The status line written right
// after each confirmed payment is marked in records from before this column.
if (addColumn('case_events', 'auto', 'INTEGER')) {
  db.exec(`UPDATE case_events SET auto = 1 WHERE kind = 'status' AND status = 'in_progress' AND body IS NULL
    AND EXISTS (SELECT 1 FROM case_events p WHERE p.id = case_events.id - 1 AND p.case_id = case_events.case_id AND p.kind = 'paid')`);
}

const get = (sql, ...p) => db.prepare(sql).get(...p);
const all = (sql, ...p) => db.prepare(sql).all(...p);
const run = (sql, ...p) => {
  const r = db.prepare(sql).run(...p);
  return { id: Number(r.lastInsertRowid), changes: Number(r.changes) };
};
const now = () => new Date().toISOString();

module.exports = { db, get, all, run, now, DATA_DIR, UPLOAD_DIR };
