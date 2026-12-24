const test = require('node:test');
const assert = require('node:assert');
const pay = require('../src/pay');

test('every one-off fixed fee may be paid in two halves', () => {
  assert.equal(pay.splits({}, 35000, 'DOP'), true);
  assert.equal(pay.splits({}, 3000, 'DOP'), true);                                          // small fees too: the client chooses
  assert.equal(pay.splits({}, 100, 'USD'), true);
  assert.equal(pay.splits({ per: { es: 'al mes', en: 'a month', every: true } }, 35000, 'DOP'), false);   // plans
  assert.equal(pay.splits({ per: { es: 'por persona', en: 'per person' } }, 150000, 'DOP'), true);   // a one-off fee per person still splits
  assert.equal(pay.splits({ pct: { es: '20%', en: '20%' } }, 35000, 'DOP'), false);           // percentage fees
  assert.equal(pay.splits({}, 0, 'DOP'), false);
});

test('the payment plan follows the case: first half, nothing, balance, done', () => {
  const c = { quote_amount: 35001, quote_currency: 'DOP', pay_split: 1, payment_status: 'none', balance_status: 'none', status: 'quoted' };
  let p = pay.plan(c);
  assert.deepEqual([p.phase, p.first, p.balance, p.due], ['first', 17501, 17500, 17501]);
  c.payment_status = 'paid'; c.status = 'in_progress';
  p = pay.plan(c); assert.deepEqual([p.phase, p.due], ['between', 0]);
  c.status = 'completed';
  p = pay.plan(c); assert.deepEqual([p.phase, p.due, p.state], ['balance', 17500, 'none']);
  c.balance_status = 'paid';
  assert.equal(pay.plan(c).phase, 'done');
  const whole = { quote_amount: 5000, quote_currency: 'DOP', pay_split: 0, payment_status: 'paid', status: 'in_progress' };
  assert.equal(pay.plan(whole).phase, 'done');
  assert.equal(pay.plan({ ...whole, payment_status: 'none' }).due, 5000);
});

test('a recovery case: advance to start, then the share of what is recovered less the advance', () => {
  const c = { quote_amount: 35000, quote_currency: 'DOP', advance_pct: 30, payment_status: 'none', balance_status: 'none', status: 'quoted' };
  let p = pay.plan(c);
  assert.deepEqual([p.phase, p.due, p.advance, p.split], ['first', 35000, true, false]);
  c.payment_status = 'paid';
  p = pay.plan(c);
  assert.deepEqual([p.phase, p.due], ['between', 0]);                // nothing known yet about what is recovered
  assert.equal(pay.owes(c), false);
  c.recovered_amount = 300000;
  p = pay.plan(c);
  assert.deepEqual([p.phase, p.owed, p.balance, p.due], ['balance', 90000, 55000, 55000]);
  assert.equal(pay.owes(c), true);
  c.balance_status = 'paid';
  assert.equal(pay.plan(c).phase, 'done');
  c.balance_status = 'none'; c.recovered_amount = 100000;            // 30% is less than the advance
  p = pay.plan(c);
  assert.deepEqual([p.phase, p.balance], ['done', 0]);
  c.recovered_amount = 0;                                            // nothing recovered: nothing more to pay
  assert.equal(pay.plan(c).phase, 'done');
});

test('the tally says what is paid and what is left, counting only payments the firm confirmed', () => {
  const c = { quote_amount: 50000, quote_currency: 'DOP', pay_split: 1, payment_status: 'none', balance_status: 'none', status: 'quoted' };
  assert.deepEqual([pay.tally(c).paid, pay.tally(c).total, pay.tally(c).open], [0, 50000, 50000]);
  c.payment_status = 'reported';
  assert.deepEqual([pay.tally(c).paid, pay.tally(c).checking], [0, true]);   // a receipt being checked is not counted yet
  c.payment_status = 'paid'; c.status = 'in_progress';
  assert.deepEqual([pay.tally(c).paid, pay.tally(c).open, pay.tally(c).phase, pay.tally(c).checking], [25000, 25000, 'between', false]);
  c.status = 'completed'; c.balance_status = 'paid';
  assert.deepEqual([pay.tally(c).paid, pay.tally(c).open], [50000, 0]);
  // a recovery case: the rest is unknown until the amount recovered is recorded
  const r = { quote_amount: 35000, quote_currency: 'DOP', advance_pct: 30, payment_status: 'paid', balance_status: 'none', status: 'in_progress' };
  assert.deepEqual([pay.tally(r).paid, pay.tally(r).total, pay.tally(r).open], [35000, null, null]);
  r.recovered_amount = 300000;                       // 30% is 90,000; less the advance leaves 55,000
  assert.deepEqual([pay.tally(r).paid, pay.tally(r).total, pay.tally(r).open], [35000, 90000, 55000]);
  r.recovered_amount = 50000;                        // 30% is 15,000: the advance already covers it
  assert.deepEqual([pay.tally(r).paid, pay.tally(r).open], [35000, 0]);
});

test('the client chooses to pay all or half to start, and can change it until a payment is sent', () => {
  const fixed = { quote_amount: 80000, quote_currency: 'DOP', payment_status: 'none', quote_accepted_at: 'x', pay_split: 1 };
  assert.deepEqual(pay.options(fixed, {}), { kind: 'fixed', half: 40000, full: 80000, isHalf: true });
  assert.deepEqual(pay.choose(fixed, {}, 'full'), { pay_split: 0 });
  assert.deepEqual(pay.choose(fixed, {}, 'half'), { pay_split: 1 });
  assert.equal(pay.canChoose(fixed, {}), true);
  assert.equal(pay.canChoose({ ...fixed, payment_status: 'reported' }, {}), false);
  assert.equal(pay.options({ ...fixed }, { per: { es: 'al mes', en: 'a month', every: true } }), null);   // monthly: no halves
  const deal = { quote_amount: 30000, advance_pct: 3, advance_min: 60000, payment_status: 'none' };
  assert.deepEqual(pay.options(deal, {}), { kind: 'deal', half: 30000, full: 60000, isHalf: true });
  assert.deepEqual(pay.choose(deal, {}, 'full'), { quote_amount: 60000 });
  assert.equal(pay.options({ quote_amount: 35000, advance_pct: 30, advance_min: null }, {}), null);       // recovery advance: fixed
});

test('every sum adds up, in every combination of fee, currency, credit and stage', () => {
  let n = 0;
  for (const cur of ['DOP', 'USD']) for (const credit of [0, cur === 'USD' ? 40 : 2500])
    for (const fee of [{ quote_amount: 80000 }, { quote_amount: 80000, pay_split: 1 }, { quote_amount: 35001, pay_split: 1 }, { quote_amount: 35000, advance_pct: 30 },
      { quote_amount: 30000, advance_pct: 1.5, advance_min: 60000 }, { quote_amount: 60000, advance_pct: 1.5, advance_min: 60000 }])
      for (const payment_status of ['none', 'reported', 'paid']) for (const balance_status of payment_status === 'paid' ? ['none', 'reported', 'paid'] : ['none'])
        for (const recovered_amount of fee.advance_pct && payment_status === 'paid' ? [null, 1, 50000, 6000000] : [null])
          for (const status of ['in_progress', 'completed', 'closed']) {
            const c = { ref: 'X', quote_currency: cur, consult_credit: credit || null, quote_accepted_at: 'x', payment_status, balance_status, recovered_amount, status, ...fee };
            const p = pay.plan(c), t = pay.tally(c), what = JSON.stringify(c); n++;
            assert.equal(p.first + p.balance, p.total, what);
            if (!p.advance) assert.equal(p.total + credit, c.quote_amount, what);                   // payments and consultation: the fee
            else if (p.owed != null) assert.equal(p.total + credit, Math.max(p.owed, c.quote_amount), what);   // the advance counts in full
            assert.ok(p.due === 0 || p.due === (p.phase === 'first' ? p.first : p.balance), what);
            if (t.total != null) assert.equal(t.paid + t.open, t.total, what);
            if (t.now != null) assert.equal(t.now + t.later, t.total, what);
            if (p.phase === 'done') assert.equal(t.open, 0, what);
            if (pay.over(c)) assert.ok(status === 'closed' && !(p.phase === 'balance' || p.state === 'reported'), what);
          }
  assert.ok(n > 200, String(n));
});

test('a closed case asks for nothing, except a percentage balance already recorded or a receipt being checked', () => {
  const c = { quote_amount: 50000, quote_currency: 'DOP', pay_split: 1, payment_status: 'none', status: 'closed' };
  assert.equal(pay.over(c), true);
  assert.equal(pay.over({ ...c, payment_status: 'reported' }), false);
  assert.equal(pay.over({ ...c, payment_status: 'paid' }), true);
  assert.equal(pay.over({ ...c, status: 'in_progress' }), false);
  assert.equal(pay.over({ quote_amount: 35000, advance_pct: 30, payment_status: 'paid', recovered_amount: 300000, status: 'closed' }), false);
});
