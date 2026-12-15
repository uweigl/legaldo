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

test('vacation and notice follow arts. 76, 177 and 180', () => {
  const a = T.vacationNotice({ salario: '30000', inicio: '2025-03-10', fin: '2026-12-15' });
  assert.equal(a.vacDays, 14); assert.equal(a.noticeDays, 28);
  const b = T.vacationNotice({ salario: '30000', inicio: '2026-05-01', fin: '2026-12-15' });
  assert.equal(b.vacDays, 8); assert.equal(b.noticeDays, 14);
  assert.equal(T.vacationNotice({ salario: '30000', inicio: '2019-01-01', fin: '2026-12-15' }).vacDays, 18);
  assert.equal(T.vacationNotice({ salario: '30000', inicio: '2026-11-01', fin: '2026-12-15' }).noticeDays, 0);
});
test('deadlines: labour periods start the day after the contract ends', () => {
  const r = T.deadlineFor('despido', '2026-11-01', '2026-12-15');
  assert.equal(r.end, '2027-01-02'); assert.equal(r.left, 18);
  assert.ok(T.deadlineFor('accidente', '2026-01-01', '2026-12-15').left < 0);
});
test('heirs: children share equally; a will frees 1/2, 1/3 or 1/4', () => {
  assert.deepEqual([1, 2, 5].map((n) => T.heirs({ hijos: String(n), testamento: 'si' }).free), ['1/2', '1/3', '1/4']);
  assert.equal(T.heirs({ hijos: '3' }).perChild, '1/3');
  assert.equal(T.heirs({ hijos: '0', padres: 'si' }).group, 'padres');
});
