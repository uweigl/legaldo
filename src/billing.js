// Receipts and invoice requests for confirmed payments.
//
// Recibo: for each payment the firm has confirmed (the first payment or advance, the balance, a consultation) the
// client can open a printable receipt (views/receipt.ejs). It records that the money was received; it is not a
// fiscal invoice with an NCF (comprobante fiscal), and says so.
// Factura con NCF: a client who needs one asks for it from Mis pagos, with the name and the RNC or cédula it must
// carry (kept on the account for next time). The request shows in the Despacho's Cobros; the lawyer uploads the
// invoice there, which shares it on the case, or marks it as sent another way. The client gets a detail-free notice.
const { db, get, all, run } = require('./db');
const pay = require('./pay');

db.exec(`CREATE TABLE IF NOT EXISTS invoice_requests (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  case_id INTEGER REFERENCES cases(id) ON DELETE CASCADE,
  consultation_id INTEGER REFERENCES consultations(id) ON DELETE CASCADE,
  part INTEGER NOT NULL DEFAULT 1,
  billing_name TEXT NOT NULL,
  billing_id TEXT,
  created_at TEXT NOT NULL,
  done_at TEXT,
  done_by INTEGER REFERENCES users(id),
  doc_id INTEGER REFERENCES documents(id)
)`);

const eventAt = (caseId, kind) => { const e = get('SELECT created_at FROM case_events WHERE case_id = ? AND kind = ? ORDER BY id DESC LIMIT 1', caseId, kind); return e ? e.created_at : null; };

// The confirmed payments of a case, as receipts: part 1 is the first payment (all of it, the first half or the
// advance), part 2 the balance.
function caseReceipts(c) {
  const p = pay.plan(c), out = [];
  const cur = c.quote_currency || 'DOP';
  if (c.payment_status === 'paid' && p.first) out.push({ part: 1, no: `R-${c.ref}-1`, what: p.advance ? 'advance' : p.split ? 'first' : 'full', amount: p.first, currency: cur, at: eventAt(c.id, 'paid') || c.updated_at });
  if (c.balance_status === 'paid' && p.balance) out.push({ part: 2, no: `R-${c.ref}-2`, what: p.advance ? 'share' : 'second', amount: p.balance, currency: cur, at: eventAt(c.id, 'balance_paid') || c.updated_at });
  return out;
}
const consultReceipt = (k, price) => (k.pay_status === 'paid' && k.status !== 'cancelled'
  ? { part: 1, no: `R-C-${k.id}`, what: 'consult', amount: price, currency: 'DOP', at: k.paid_at || k.receipt_at || k.created_at }
  : null);

// RNC: 9 digits. Cédula: 11 digits. Written with or without dashes or spaces; kept as digits.
function cleanTaxId(s) {
  const d = String(s || '').replace(/[\s.-]/g, '');
  if (!d) return { ok: true, value: null };
  return /^(\d{9}|\d{11})$/.test(d) ? { ok: true, value: d } : { ok: false };
}
const showTaxId = (d) => (!d ? '' : d.length === 11 ? `${d.slice(0, 3)}-${d.slice(3, 10)}-${d.slice(10)}` : `${d.slice(0, 1)}-${d.slice(1, 3)}-${d.slice(3, 8)}-${d.slice(8)}`);

// One request per payment: on a company's case, the one a colleague made counts for everyone who sees the case.
const requestFor = (userId, { caseId, consultId, part }) => (caseId
  ? get('SELECT * FROM invoice_requests WHERE case_id = ? AND part = ? ORDER BY id DESC LIMIT 1', caseId, part)
  : get('SELECT * FROM invoice_requests WHERE user_id = ? AND consultation_id = ? ORDER BY id DESC LIMIT 1', userId, consultId));

function request(user, { caseId, consultId, part, name, taxId, now }) {
  const prev = requestFor(user.id, { caseId, consultId, part });
  if (prev) return { already: prev };
  run('UPDATE users SET billing_name = ?, billing_id = ? WHERE id = ?', name, taxId, user.id);
  const r = run('INSERT INTO invoice_requests (user_id, case_id, consultation_id, part, billing_name, billing_id, created_at) VALUES (?,?,?,?,?,?,?)',
    user.id, caseId || null, consultId || null, caseId ? part : 1, name, taxId, now);
  return { id: r.id };
}

// Open requests for Cobros, oldest first, with what they are for.
function open() {
  return all(`SELECT r.*, u.name AS client_name, u.email AS client_email, c.ref AS case_ref, c.lawyer_id, k.starts_at AS consult_at, k.case_id AS consult_case_id
                FROM invoice_requests r JOIN users u ON u.id = r.user_id
                LEFT JOIN cases c ON c.id = r.case_id LEFT JOIN consultations k ON k.id = r.consultation_id
               WHERE r.done_at IS NULL ORDER BY r.created_at`);
}
const done = (id, by, docId, now) => run('UPDATE invoice_requests SET done_at = ?, done_by = ?, doc_id = ? WHERE id = ? AND done_at IS NULL', now, by, docId || null, id);

module.exports = { caseReceipts, consultReceipt, cleanTaxId, showTaxId, requestFor, request, open, done };
