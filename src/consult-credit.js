// Consulta descontada: a client who paid for a consultation and then hires a service within the period gets the
// consultation's price taken off the first payment of that case. Once per consultation, on the first case hired
// after it. The amount is the published consultation price in the case's currency (config/firm.js), so nothing is
// worked out from exchange rates. pay.plan() applies it (cases.consult_credit); this file decides when.
const firm = require('../config/firm');
const { get, run } = require('./db');

const DAYS = firm.consultation.creditDays || 60;
const amountFor = (currency) => (currency === 'USD' ? firm.consultation.usd : firm.consultation.dop);

// The oldest paid consultation of this person not yet credited, paid within the period.
function available(userId) {
  const from = new Date(Date.now() - DAYS * 864e5).toISOString();
  return get(`SELECT * FROM consultations WHERE user_id = ? AND pay_status = 'paid' AND status <> 'cancelled' AND credited_case_id IS NULL
    AND COALESCE(paid_at, created_at) >= ? ORDER BY COALESCE(paid_at, created_at) LIMIT 1`, userId, from) || null;
}

// At hire: take the consultation off this case's first payment. Only when the first payment stays larger than the
// credit whichever way the client pays (all or half), so a payment is never zero.
function apply(caseId, userId) {
  const c = get('SELECT * FROM cases WHERE id = ?', caseId);
  if (!c || c.consult_credit || c.payment_status !== 'none' || !c.quote_amount) return null;
  const k = available(userId);
  if (!k) return null;
  const amount = amountFor(c.quote_currency);
  const smallest = c.advance_pct ? (c.advance_min != null ? Math.ceil(c.advance_min / 2) : c.quote_amount) : Math.ceil(c.quote_amount / 2);
  if (!amount || amount >= smallest) return null;
  run('UPDATE cases SET consult_credit = ?, consult_credit_id = ? WHERE id = ?', amount, k.id, c.id);
  run('UPDATE consultations SET credited_case_id = ? WHERE id = ?', c.id, k.id);
  return { amount, consultation: k };
}

// Before hire, for the price card: what would be taken off if they hire now (null when nothing would).
function preview(c, userId) {
  if (c.quote_accepted_at || !c.quote_amount) return null;
  const k = available(userId);
  if (!k) return null;
  const amount = amountFor(c.quote_currency);
  const smallest = c.advance_pct ? (c.advance_min != null ? Math.ceil(c.advance_min / 2) : c.quote_amount) : Math.ceil(c.quote_amount / 2);
  return amount && amount < smallest ? { amount, currency: c.quote_currency } : null;
}

module.exports = { DAYS, amountFor, available, apply, preview };
