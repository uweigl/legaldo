// Paying in two halves: half to start, half when the case is finished. Recovery cases pay an advance instead
// (advancePlan below).
// Applies to fixed fees at or above the minimum in config/firm.js. Monthly plans and percentage fees
// (charged on what is recovered) are not split, and small fees are paid in one go.
const firm = require('../config/firm');

const MIN = (firm.split && firm.split.min) || { DOP: 10000, USD: 170 };
const enabled = !firm.split || firm.split.enabled !== false;

// May this fee be paid in two halves? Every one-off fixed fee may: the client chooses to pay it all at the
// start, or half to start and half when the case is finished. Monthly or yearly fees and percentages may not.
function splits(service, amount) {
  if (!enabled || !amount) return false;
  if (service && ((service.per && service.per.every) || service.pct)) return false;
  return true;
}

// For public pages: does this service's published price go in two halves?
const listed = (service) => Boolean(service && service.price && splits(service, service.price.dop));

const half = (amount) => Math.ceil(amount / 2);

// The client's choice of how much to pay to start, all or half:
//   fixed fee: all of it, or half now and half at the end (pay_split)
//   percentage on a deal: the whole published minimum as the advance, or half of it (quote_amount)
// A recovery advance has no choice. null when there is none.
//   half/full: the starting payment either way; isHalf: what the case holds now (half until the client says otherwise)
function options(c, service) {
  if (c.advance_pct) {
    if (c.advance_min == null) return null;
    return { kind: 'deal', half: half(c.advance_min), full: c.advance_min, isHalf: c.quote_amount !== c.advance_min };
  }
  if (!splits(service, c.quote_amount)) return null;
  return { kind: 'fixed', half: half(c.quote_amount), full: c.quote_amount, isHalf: !c.quote_accepted_at || Boolean(c.pay_split) };
}
// The choice can still change while nothing has been paid or reported.
const canChoose = (c, service) => Boolean(options(c, service)) && c.payment_status === 'none';
// The columns to write for a choice ('full' or 'half')
function choose(c, service, want) {
  const o = options(c, service);
  if (!o) return null;
  const full = want === 'full';
  return o.kind === 'deal' ? { quote_amount: full ? o.full : o.half } : { pay_split: full ? 0 : 1 };
}

// Where a case stands with its payments.
//   phase: 'first'   the starting payment is the one to make (all of it when the fee is not split)
//          'between' the first half is in and the work is under way; nothing to pay now
//          'balance' the case is finished and the second half is due
//          'done'    everything is paid
function plan(c) {
  if (c.advance_pct) return advancePlan(c);
  // A paid consultation taken off the first payment (src/consult-credit.js); the balance stays the same.
  const fee = c.quote_amount || 0, split = Boolean(c.pay_split), credit = c.consult_credit || 0;
  const firstFull = split ? half(fee) : fee, balance = fee - firstFull;
  const first = firstFull - credit, total = fee - credit;
  const firstPaid = c.payment_status === 'paid';
  const balanceState = c.balance_status || 'none';
  const phase = !firstPaid ? 'first' : !split || balanceState === 'paid' ? 'done' : c.status === 'completed' || balanceState === 'reported' ? 'balance' : 'between';
  return {
    split, total, first, balance, credit, currency: c.quote_currency, phase,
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
  const advance = c.quote_amount || 0, pct = c.advance_pct, credit = c.consult_credit || 0;
  const first = advance - credit;   // the advance less a credited consultation; the advance still counts in full
  const recovered = c.recovered_amount == null ? null : c.recovered_amount;
  const deal = c.advance_min != null;
  const owed = recovered == null ? null : Math.max(deal ? c.advance_min : 0, Math.round(recovered * pct / 100));
  const balance = owed == null ? 0 : Math.max(0, owed - advance);
  const balanceState = c.balance_status || 'none';
  const phase = c.payment_status !== 'paid' ? 'first' : owed == null ? 'between' : balance === 0 || balanceState === 'paid' ? 'done' : 'balance';
  return {
    split: false, advance: true, deal, min: deal ? c.advance_min : null, pct, recovered, owed, total: first + balance, first, balance, credit, currency: c.quote_currency, phase,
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
  // Paid in two halves and nothing paid yet: "now" is the first half, the rest comes at the end (as Mis pagos says).
  const now = !paid && total != null && p.balance && p.first < total ? p.first : null;
  return { paid, total, open: total == null ? (paid ? null : p.first) : Math.max(0, total - paid), now, later: now != null ? total - now : null, checking: p.state === 'reported', currency: p.currency, phase: p.phase, deal: Boolean(p.deal), over: over(c) };
}

// A closed case asks for nothing more: not hired money that never came, nor a second half. A percentage balance already
// recorded, or a receipt still being checked, stays open.
function over(c) {
  if (c.status !== 'closed') return false;
  const p = plan(c);
  return p.phase === 'first' ? p.state === 'none' : p.phase === 'between' && !p.advance;
}

// Does the client owe a balance now (a second half, or the rest of a recovery share)?
const owes = (c) => plan(c).phase === 'balance';

module.exports = { splits, listed, half, options, canChoose, choose, plan, owes, over, tally, MIN };
