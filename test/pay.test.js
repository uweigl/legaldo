const test = require('node:test');
const assert = require('node:assert');
const pay = require('../src/pay');

test('fees split in two halves only when fixed and at or above the minimum', () => {
  assert.equal(pay.splits({}, 35000, 'DOP'), true);
  assert.equal(pay.splits({}, pay.MIN.DOP, 'DOP'), true);
  assert.equal(pay.splits({}, pay.MIN.DOP - 1, 'DOP'), false);
  assert.equal(pay.splits({}, 100, 'USD'), false);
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
