// The free calculators: the figures they give must follow the rules they cite.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const T = require('../src/tools');

test('christmas salary: a full year is one month of salary', () => {
  assert.equal(T.christmas({ salario: '30,000' }, 2026).amount, 30000);
});
test('christmas salary: pro rata for part of the year, by the dates', () => {
  const r = T.christmas({ salario: '30000', inicio: '01/04/2026' }, 2026);
  assert.equal(r.months, 9.04);
  assert.equal(r.amount, 22600);
  assert.equal(T.christmas({ salario: '24000', fin: '2026-06-30' }, 2026).left, true);
  assert.equal(T.christmas({ salario: '24000', fin: '2025-06-30' }, 2026).amount, 0);
  assert.equal(T.christmasErrors({ salario: 'abc' })[0].field, 'salario');
});
test('property costs: 3% on the higher of price and DGII appraisal', () => {
  assert.equal(T.propertyCosts({ precio: '6,500,000' }).tax, 195000);
  const r = T.propertyCosts({ precio: '6500000', tasacion: '7,000,000' });
  assert.equal(r.tax, 210000);
  assert.equal(r.baseIsAppraisal, true);
  assert.equal(T.propertyCosts({ precio: '6500000', tasacion: '5000000' }).tax, 195000);
  assert.equal(T.propertyErrors({ precio: '' })[0].field, 'precio');
});
test('from abroad: every task points to real services; objecting countries need legalization', () => {
  const services = require('../config/services');
  T.ABROAD_TASKS.forEach((t) => t.services.forEach((id) => assert.ok(services.byId[id], id)));
  assert.deepEqual(T.ABROAD_COUNTRIES.filter((c) => c.way === 'legalize').map((c) => c.id), ['de', 'at', 'be', 'nl']);
});
