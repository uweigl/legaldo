// Paying in two halves: half to start, half when the case is finished.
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

module.exports = { splits, listed, half, plan, MIN };
