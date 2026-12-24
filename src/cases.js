// Case operations shared by the client portal and the admin panel.
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const multer = require('multer');
const firm = require('../config/firm');
const services = require('../config/services');
const ADDED = require('../config/docs-added');
const { get, all, run, now, UPLOAD_DIR } = require('./db');
const { notify } = require('./notify');

const ALLOWED_EXT = new Set(['.pdf', '.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif', '.jfif', '.doc', '.docx', '.xls', '.xlsx', '.webm', '.ogg', '.m4a', '.mp3']);
const EXT_OF = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/heic': '.heic', 'image/heif': '.heif', 'application/pdf': '.pdf' };
// Voice notes recorded in the conversation (public/js/app.js): what the browser's recorder makes.
const VOICE_EXT = new Set(['.webm', '.ogg', '.m4a', '.mp3']);
const VOICE_MAX_SECONDS = 300;
const MAX_FILE_MB = 15;

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => cb(null, crypto.randomBytes(16).toString('hex')),
  }),
  limits: { fileSize: MAX_FILE_MB * 1024 * 1024, files: 1, fields: 20, fieldSize: 100 * 1024 },
  fileFilter: (req, file, cb) => {
    // Some Android phones hand over a photo or a PDF with no ending in its name: the type gives it one
    if (!path.extname(file.originalname) && EXT_OF[file.mimetype]) file.originalname += EXT_OF[file.mimetype];
    cb(null, ALLOWED_EXT.has(path.extname(file.originalname).toLowerCase()));
  },
}).single('file');

// Runs multer and never throws: the route decides how to report problems.
function receiveFile(req, res, next) {
  upload(req, res, (err) => {
    if (err) req.uploadError = err;
    // Nothing inside (a file still in the cloud): not a document, and the person must know
    else if (req.file && !req.file.size) { discardFile(req); req.file = undefined; req.uploadError = { code: 'EMPTY' }; }
    next();
  });
}

function discardFile(req) {
  if (req.file) fs.rm(req.file.path, { force: true }, () => {});
}

function adminEmail() {
  const a = get(`SELECT email FROM users WHERE role = 'admin' ORDER BY id LIMIT 1`);
  return a ? a.email : firm.email;
}
// Who at the firm gets the notice: the lawyer of this case (or of this client), else the firm's first lawyer.
function lawyerEmail(x) {
  const l = x && x.lawyer_id && get(`SELECT email FROM users WHERE id = ? AND role = 'admin' AND closed_at IS NULL`, x.lawyer_id);
  return l ? l.email : adminEmail();
}

function createCase(user, serviceId, description, companyId = null, { notifyClient = true } = {}) {
  const t = now();
  const { id } = run(
    'INSERT INTO cases (user_id, company_id, service_id, description, created_at, updated_at, unread_admin) VALUES (?,?,?,?,?,?,1)',
    user.id,
    companyId && require('./companies').membership(companyId, user.id) ? Number(companyId) : null,
    serviceId,
    description,
    t,
    t
  );
  const ref = `${firm.casePrefix}-${t.slice(0, 4)}-${String(id).padStart(4, '0')}`;
  run('UPDATE cases SET ref = ? WHERE id = ?', ref, id);
  // The case goes to the client's own lawyer (src/lawyers.js), the one they were given at sign-up.
  const lawyerId = require('./lawyers').assign(user.id);
  if (lawyerId) run('UPDATE cases SET lawyer_id = ? WHERE id = ?', lawyerId, id);
  addEvent(id, 'created');
  applyPrice(id, services.allById[serviceId]);
  notify(lawyerEmail({ lawyer_id: lawyerId }), 'new_case', { ref, name: user.name, caseId: id });
  if (user.email && notifyClient) notify(user.email, 'case_received', { ref, caseId: id });   // several at once: one email
  return id;
}

// A service with a published price needs no quote: the client can hire right away.
function applyPrice(id, svc) {
  if (svc && svc.price) {
    run(`UPDATE cases SET quote_amount = ?, quote_currency = 'DOP', status = 'quoted' WHERE id = ?`, svc.price.dop, id);
    addEvent(id, 'price');
  } else if (svc && svc.pct && svc.pct.recovery && svc.pct.min) {
    // A recovery case: the client can hire right away; the advance is the published minimum.
    run(`UPDATE cases SET quote_amount = ?, quote_currency = 'DOP', advance_pct = ?, status = 'quoted' WHERE id = ?`, svc.pct.min, svc.pct.n, id);
    addEvent(id, 'price');
  } else if (svc && svc.pct && svc.pct.min) {
    // A percentage on a deal: the client can hire right away; half the published minimum starts the work.
    run(`UPDATE cases SET quote_amount = ?, quote_currency = 'DOP', advance_pct = ?, advance_min = ?, status = 'quoted' WHERE id = ?`, Math.ceil(svc.pct.min / 2), svc.pct.n, svc.pct.min, id);
    addEvent(id, 'price');
  }
}

// "Cambiar el servicio": before hiring and with no payment, the lawyer moves a case to the service that fits.
// The price becomes the new service's published one (or waits for the lawyer's fee); documents already
// uploaded stay on the case as other documents, since the new list asks for different papers.
function changeService(c, serviceId) {
  const svc = services.byId[serviceId];
  if (!svc || svc.id === c.service_id) return 'same';
  if (c.quote_accepted_at || (c.payment_status && c.payment_status !== 'none') || c.consult_credit || ['closed', 'completed'].includes(c.status)) return 'locked';
  const old = services.allById[c.service_id];
  run(`UPDATE cases SET service_id = ?, quote_amount = NULL, quote_currency = NULL, quote_note = NULL, advance_pct = NULL, advance_min = NULL,
       pay_split = 0, status = 'received', unread_client = unread_client + 1, updated_at = ? WHERE id = ?`, svc.id, now(), c.id);
  run(`UPDATE documents SET label = NULL WHERE case_id = ? AND label LIKE 'req:%' AND CAST(substr(label, 5) AS INTEGER) < ?`, c.id, EXTRA_SLOT);
  run(`DELETE FROM case_facts WHERE case_id = ? AND key LIKE 'doc:%' AND CAST(substr(key, 5) AS INTEGER) < ?`, c.id, EXTRA_SLOT);
  run(`DELETE FROM case_facts WHERE case_id = ? AND key = '_gathered'`, c.id);
  addEvent(c.id, 'service', { body: (old ? old.name.es : c.service_id) + ' → ' + svc.name.es });
  applyPrice(c.id, svc);
  return 'ok';
}

// The documents the client must deliver: the service's list, then what the lawyer asked for on this case.
// Each item: i (the upload slot), n (its place in the list, from 1), label ({es,en,de}), files (the client's).
// A document added to a service's list later (config/docs-added.js) is not asked for on a case opened before.
const EXTRA_SLOT = 1000;
function docsFor(service, createdAt) {
  if (!service || !service.docs) return [];
  const cut = ADDED.filter((x) => String(createdAt || '9') < x.since && x.had[service.id] != null).map((x) => x.had[service.id]);
  return cut.length ? service.docs.slice(0, Math.min(...cut)) : service.docs;
}
function checklist(c) {
  const service = services.allById[c.service_id];
  const mine = (c.documents || []).filter((d) => d.uploader_role !== 'admin');
  const items = docsFor(service, c.created_at).map((label, i) => ({ i, label }))
    .concat((c.docRequests || []).map((x) => ({ i: EXTRA_SLOT + x.id, label: { es: x.label, en: x.label, de: x.label }, extra: x.id })));
  return items.map((x, k) => ({ ...x, n: k + 1, files: mine.filter((d) => d.label === `req:${x.i}`) }));
}
const hasSlot = (c, i) => Number.isInteger(i) && checklist(c).some((x) => x.i === i);

// auto: the site wrote it, not a lawyer (see case_events.auto in src/db.js)
function addEvent(caseId, kind, { status = null, body = null, auto = false } = {}) {
  const t = now();
  run('INSERT INTO case_events (case_id, kind, status, body, created_at, auto) VALUES (?,?,?,?,?,?)', caseId, kind, status, body, t, auto ? 1 : null);
  run('UPDATE cases SET updated_at = ? WHERE id = ?', t, caseId);
}

// "Esperando al cliente" ends by itself once the client delivered what was asked: the case is paid, the whole document
// list is in, and a document arrived after the request. A question the client must answer in writing stays with the lawyer.
// A paper asked for only in some cases ("…, si ya la tiene") does not hold the case back.
const onlyIf = (x) => /, si /.test(x.label.es) && !x.extra;
function settleRequest(caseId) {
  const c = loadCase(caseId);
  if (!c || c.status !== 'waiting_client' || c.payment_status !== 'paid') return false;
  const list = checklist(c), asked = c.events.find((e) => e.kind === 'status' && e.status === 'waiting_client');
  if (!list.length || list.some((x) => !x.files.length && !onlyIf(x))) return false;
  if (asked && !list.some((x) => x.files.some((f) => f.created_at >= asked.created_at))) return false;
  run(`UPDATE cases SET status = 'in_progress' WHERE id = ? AND status = 'waiting_client'`, c.id);
  addEvent(c.id, 'status', { status: 'in_progress', auto: true });
  return true;
}

function loadCase(id) {
  const c = get(
    `SELECT c.*, u.name AS client_name, u.email AS client_email, u.phone AS client_phone, u.country AS client_country, u.profile AS client_profile, u.currency AS client_currency, u.contact_pref AS client_contact_pref, u.lang AS client_lang
       FROM cases c JOIN users u ON u.id = c.user_id WHERE c.id = ?`,
    id
  );
  if (!c) return null;
  c.events = all('SELECT * FROM case_events WHERE case_id = ? ORDER BY id DESC', id);
  c.steps = all('SELECT * FROM case_steps WHERE case_id = ? ORDER BY pos, id', id);
  c.dates = require('./case-dates').forCase(id);
  c.renewals = require('./renewals').forCase(id);
  c.docRequests = all('SELECT * FROM doc_requests WHERE case_id = ? AND cancelled_at IS NULL ORDER BY id', id);
  c.feedback = get('SELECT * FROM case_feedback WHERE case_id = ?', id) || null;
  c.messages = all(
    `SELECT m.*, u.name AS author_name, u.role AS author_role FROM messages m JOIN users u ON u.id = m.author_id
      WHERE m.case_id = ? ORDER BY m.id`,
    id
  );
  c.documents = all(
    `SELECT d.*, u.role AS uploader_role FROM documents d JOIN users u ON u.id = d.uploader_id WHERE d.case_id = ? AND d.removed_at IS NULL AND d.label IS NOT 'voice' ORDER BY d.id DESC`,
    id
  );
  // Files the client took back: hidden from the client, kept for the lawyer, who can restore them.
  c.removedDocs = all(
    `SELECT d.*, u.role AS uploader_role FROM documents d JOIN users u ON u.id = d.uploader_id WHERE d.case_id = ? AND d.removed_at IS NOT NULL AND d.label IS NOT 'voice' ORDER BY d.removed_at DESC`,
    id
  );
  return c;
}

// On a bad connection a message can arrive while its answer gets lost; the browser then sends it again with the same
// key. Returns the message that key already made, so it is neither stored nor announced twice.
const sendKey = (key) => (/^[\w-]{8,64}$/.test(String(key || '')) ? String(key) : null);
function sentBefore(c, author, key) {
  const k = sendKey(key), m = k && get('SELECT id FROM messages WHERE case_id = ? AND author_id = ? AND send_key = ?', c.id, author.id, k);
  return m ? m.id : null;
}

// Several messages in a row are one email: another one within 15 minutes, while the last is still unread, only updates
// the notice on the phone. Once the other side has read them, the next message is an email again.
// Kept in memory who had the last email: a case handed to another lawyer meanwhile is news to them.
const BURST_MIN = 15;
const mailedTo = new Map();   // case and side -> address
function tellMessage(c, author, id) {
  const firmSide = author.role === 'admin', read = get('SELECT client_read_id AS client, firm_read_id AS firm FROM cases WHERE id = ?', c.id);
  const before = get(`SELECT m.id FROM messages m JOIN users u ON u.id = m.author_id WHERE m.case_id = ? AND m.id < ? AND m.created_at > ? AND (u.role = 'admin') = ? ORDER BY m.id DESC LIMIT 1`,
    c.id, id, new Date(Date.now() - BURST_MIN * 60e3).toISOString(), firmSide ? 1 : 0);
  const to = firmSide ? c.client_email : lawyerEmail(c), side = c.id + (firmSide ? ' client' : ' firm');
  const waiting = Boolean(before && before.id > ((firmSide ? read.client : read.firm) || 0) && mailedTo.get(side) === to);
  mailedTo.set(side, to);
  notify(to, 'new_message', { ref: c.ref, caseId: c.id, noEmail: waiting });
}

function addMessage(c, author, body, key) {
  const text = String(body || '').trim().slice(0, 5000);
  if (!text) return false;
  const { id } = run('INSERT INTO messages (case_id, author_id, body, created_at, send_key) VALUES (?,?,?,?,?)', c.id, author.id, text, now(), sendKey(key));
  const col = author.role === 'admin' ? 'unread_client' : 'unread_admin';
  run(`UPDATE cases SET ${col} = ${col} + 1, updated_at = ? WHERE id = ?`, now(), c.id);
  tellMessage(c, author, id);
  return id || true;
}

// A voice note in the conversation: the audio goes with the case's documents, the message points at it and reads
// "🎤 m:ss" wherever only text fits (lists, previews, the data export). Leo does not answer it: he reads text only.
function addVoice(c, author, file, seconds, key) {
  const secs = Math.max(1, Math.min(VOICE_MAX_SECONDS, Math.round(Number(seconds) || 0)));
  addDocument(c, author, file, 'voice');
  const doc = get('SELECT id FROM documents WHERE case_id = ? AND stored_name = ?', c.id, file.filename);
  const { id } = run('INSERT INTO messages (case_id, author_id, body, created_at, doc_id, send_key) VALUES (?,?,?,?,?,?)', c.id, author.id, `🎤 ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, now(), doc.id, sendKey(key));
  // addDocument counted one unread item already; the note is one message, not two.
  tellMessage(c, author, id);
  return id;
}
const isVoiceFile = (file) => Boolean(file) && VOICE_EXT.has(path.extname(file.originalname).toLowerCase());

function addDocument(c, uploader, file, label = null, signRequested = false) {
  // Browsers send the filename as UTF-8 but multer reads it as latin1.
  const name = Buffer.from(file.originalname, 'latin1').toString('utf8').slice(0, 200);
  run(
    'INSERT INTO documents (case_id, uploader_id, original_name, stored_name, mime, size, label, created_at, sign_requested, sha256) VALUES (?,?,?,?,?,?,?,?,?,?)',
    c.id,
    uploader.id,
    name,
    file.filename,
    file.mimetype,
    file.size,
    label,
    now(),
    signRequested ? 1 : 0,
    // Fingerprint of the exact file, so a signature can be tied to its content.
    crypto.createHash('sha256').update(fs.readFileSync(file.path)).digest('hex')
  );
  if (uploader.role !== 'admin') {
    run('UPDATE cases SET unread_admin = unread_admin + 1, updated_at = ? WHERE id = ?', now(), c.id);
    if (/^req:/.test(label || '')) settleRequest(c.id);
  }
  else run('UPDATE cases SET unread_client = unread_client + 1, updated_at = ? WHERE id = ?', now(), c.id);
}

function markRead(c, user) {
  const col = user.role === 'admin' ? 'unread_admin' : 'unread_client';
  if (c[col]) run(`UPDATE cases SET ${col} = 0 WHERE id = ?`, c.id);
  markSeen(c, user);
}

function markSeen(c, user) {
  // The conversation was on this side's screen: every message up to the latest counts as read.
  const side = user.role === 'admin' ? 'firm' : 'client';
  const top = (c.messages || []).reduce((n, m) => Math.max(n, m.id), 0);
  if (top && (c[side + '_read_id'] || 0) < top) {
    c[side + '_read_id'] = top; c[side + '_read_at'] = now();
    run(`UPDATE cases SET ${side}_read_id = ?, ${side}_read_at = ? WHERE id = ?`, top, c[side + '_read_at'], c.id);
  }
}

// What the other side has read of this side's own messages: the latest of ours, and whether they saw it.
// Ours means the firm's for a lawyer (any lawyer's message) and the client's own for the client.
function receipt(c, user) {
  const firmSide = user.role === 'admin';
  const ours = (c.messages || []).filter((m) => (m.author_role === 'admin') === firmSide);
  const last = ours[ours.length - 1];
  if (!last) return null;
  const readId = firmSide ? c.client_read_id : c.firm_read_id;
  const seen = (readId || 0) >= last.id;
  return { id: last.id, seen, at: seen ? (firmSide ? c.client_read_at : c.firm_read_at) : null };
}

function leoText(m, lang) { try { const r = m.leo_reply ? JSON.parse(m.leo_reply) : null; return r ? (lang === 'es' ? r.es : r[lang] || r.en) : null; } catch (e) { return null; } }

// The open case page asks for this every few seconds: messages newer than the last one it shows, plus a
// short fingerprint of the case so the page can tell when something else changed.
function threadJson(req, res) {
  const c = req.case, after = Number(req.query.after) || 0;
  const messages = c.messages.filter((m) => m.id > after).map((m) => ({
    id: m.id,
    mine: m.author_id === req.user.id,
    who: m.author_role === 'admin' ? firm.name : m.author_name,
    when: res.locals.fmtDateTime(m.created_at),
    body: m.body,
    voice: m.doc_id ? `/portal/archivos/${m.doc_id}?oir=1` : undefined,
    leo: leoText(m, req.lang),
  }));
  if (messages.some((m) => !m.mine)) markRead(c, req.user);
  const rc = receipt(c, req.user);
  const docs = get('SELECT COUNT(*) AS n, COALESCE(SUM(signed_at IS NOT NULL), 0) AS s FROM documents WHERE case_id = ? AND removed_at IS NULL AND label IS NOT ?', c.id, 'voice');   // a voice note is a message, not news
  res.set('Cache-Control', 'no-store').json({ messages, seen: rc && { id: rc.id, seen: rc.seen, when: rc.at ? res.locals.fmtDateTime(rc.at) : '' }, rev: [c.status, c.payment_status, c.quote_amount, c.quote_accepted_at, docs.n, docs.s, (c.events.find((e) => e.kind === 'status' || e.kind === 'note') || {}).id].join('|') });
}

module.exports = { changeService, docsFor, checklist, onlyIf, hasSlot, EXTRA_SLOT, leoText, receipt, markSeen, threadJson, receiveFile, discardFile, createCase, addEvent, loadCase, addMessage, sentBefore, addDocument, addVoice, isVoiceFile, VOICE_MAX_SECONDS, markRead, MAX_FILE_MB, adminEmail, lawyerEmail, settleRequest };
