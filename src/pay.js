// Paying in two halves: half to start, half when the case is finished. Recovery cases pay an advance instead
// (advancePlan below).
// Applies to fixed fees at or above the minimum in config/firm.js. Monthly plans and percentage fees
// (charged on what is recovered) are not split, and small fees are paid in one go.
const firm = require('../config/firm');

const MIN = (firm.split && firm.split.min) || { DOP: 10000, USD: 170 };
const enabled = !firm.split || firm.split.enabled !== false;

// Is a fee of this size, for this service, paid in two halves?
function splits(service, amount, currency) {
  if (!enabled || !amount) return false;
  if (service && ((service.per && service.per.every) || service.pct)) return false;   // a monthly or yearly fee, or a percentage
  return amount >= (MIN[currency] || MIN.DOP);
}

// For public pages: does this service's published price go in two halves?
const listed = (service) => Boolean(service && service.price && splits(service, service.price.dop, 'DOP'));

const half = (amount) => Math.ceil(amount / 2);

// Where a case stands with its payments.
//   phase: 'first'   the starting payment is the one to make (all of it when the fee is not split)
//          'between' the first half is in and the work is under way; nothing to pay now
//          'balance' the case is finished and the second half is due
//          'done'    everything is paid
function plan(c) {
  if (c.advance_pct) return advancePlan(c);
  const total = c.quote_amount || 0, split = Boolean(c.pay_split);
  const first = split ? half(total) : total, balance = total - first;
  const firstPaid = c.payment_status === 'paid';
  const balanceState = c.balance_status || 'none';
  const phase = !firstPaid ? 'first' : !split || balanceState === 'paid' ? 'done' : c.status === 'completed' || balanceState === 'reported' ? 'balance' : 'between';
  return {
    split, total, first, balance, currency: c.quote_currency, phase,
    due: phase === 'first' ? first : phase === 'balance' ? balance : 0,
    state: phase === 'first' ? c.payment_status : phase === 'balance' ? balanceState : 'paid',
  };
}

// A percentage fee paid with an advance (quote_amount) to start, credited toward the share.
// Recovery: the share of what is recovered; nothing more is owed if nothing is recovered.
// Deal (advance_min set): the share of the transaction's value, never less than the published minimum;
// the advance is half that minimum.
// Both use recovered_amount for the sum the share is worked out on.
// Once the lawyer records the amount recovered, the balance is the share minus the advance, never below zero.
//   phase: 'first'    the advance is due
//          'between'  the advance is in; nothing is known yet about what will be recovered
//          'balance'  the amount recovered is recorded and the share is more than the advance
//          'done'     the share is paid, or the advance already covers it
function advancePlan(c) {
  const first = c.quote_amount || 0, pct = c.advance_pct;
  const recovered = c.recovered_amount == null ? null : c.recovered_amount;
  const deal = c.advance_min != null;
  const owed = recovered == null ? null : Math.max(deal ? c.advance_min : 0, Math.round(recovered * pct / 100));
  const balance = owed == null ? 0 : Math.max(0, owed - first);
  const balanceState = c.balance_status || 'none';
  const phase = c.payment_status !== 'paid' ? 'first' : owed == null ? 'between' : balance === 0 || balanceState === 'paid' ? 'done' : 'balance';
  return {
    split: false, advance: true, deal, min: deal ? c.advance_min : null, pct, recovered, owed, total: first + balance, first, balance, currency: c.quote_currency, phase,
    due: phase === 'first' ? first : phase === 'balance' ? balance : 0,
    state: phase === 'first' ? c.payment_status : phase === 'balance' ? balanceState : 'paid',
  };
}

// What the client has paid and what is still open, for the one-line summaries in the Digital Office.
//   paid      confirmed by the firm (a receipt still being checked does not count yet)
//   total     the whole fee; null on a recovery case until the amount recovered is known
//   open      what is left to pay; null when that depends on what is recovered
//   checking  a receipt is with the firm and not confirmed yet
function tally(c) {
  const p = plan(c);
  const paid = (c.payment_status === 'paid' ? p.first : 0) + (p.balance && c.balance_status === 'paid' ? p.balance : 0);
  const unknown = p.advance && p.recovered == null;
  const total = unknown ? null : p.total;
  return { paid, total, open: total == null ? (paid ? null : p.first) : Math.max(0, total - paid), checking: p.state === 'reported', currency: p.currency, phase: p.phase, deal: Boolean(p.deal) };
}

// Does the client owe a balance now (a second half, or the rest of a recovery share)?
const owes = (c) => plan(c).phase === 'balance';

module.exports = { splits, listed, half, plan, owes, tally, MIN };
