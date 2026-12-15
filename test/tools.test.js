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

test('overtime: 35% more from 44 to 68 hours a week, double beyond (arts. 147 and 203)', () => {
  const r = T.overtime({ salario: '30000', horas: '72', semanas: '4' });
  assert.equal(r.hourly, 157.36);
  assert.equal(r.at35, 24); assert.equal(r.at100, 4);
  assert.equal(r.week, Math.round((24 * (30000 / 23.83 / 8) * 1.35 + 4 * (30000 / 23.83 / 8) * 2) * 100) / 100);
  assert.equal(r.total, Math.round(r.week * 4 * 100) / 100);
  assert.equal(T.overtime({ salario: '30000', horas: '40' }).week, 0);
  assert.equal(T.overtimeErrors({ salario: '30000', horas: '200' })[0].field, 'horas');
});
test('profit-sharing bonus: capped at 45 days under three years, 60 from three; paid 90-120 days after close', () => {
  const a = T.bonusCap({ salario: '23830', inicio: '2024-06-01', cierre: '2025-12-31' });
  assert.equal(a.days, 45); assert.equal(a.cap, 45000);
  assert.equal(a.from, '2026-03-31'); assert.equal(a.to, '2026-04-30');
  assert.equal(T.bonusCap({ salario: '23830', inicio: '2022-12-31', cierre: '2025-12-31' }).days, 60);
  assert.equal(T.bonusErrors({ salario: '30000', inicio: '' })[0].field, 'inicio');
});
test('severance by years: 28 days notice, 21 days a year under five, 23 from five (arts. 76 and 80)', () => {
  assert.equal(T.severanceByYears(3).cesantia, 63);
  assert.equal(T.severanceByYears(5).cesantia, 115);
  // the same figures as the full calculator for whole years
  const full = T.severance({ salario: '30000', inicio: '2020-01-15', fin: '2026-01-15', causa: 'desahucio' });
  const y = T.severanceByYears(6);
  assert.equal(full.items.find((i) => i.key === 'cesantia').days, y.cesantia);
  assert.equal(full.items.find((i) => i.key === 'preaviso').days, y.preaviso);
});
test('tool pages: related services exist, answers are complete in both languages, long-tail paths are unique', () => {
  const services = require('../config/services');
  for (const [id, r] of Object.entries(T.RELATED)) {
    assert.ok(T.catalog.find((t) => t.id === id) || id === 'tipo-de-empresa', id);
    assert.ok(services.byId[r.service], r.service);
    r.tools.forEach((t) => assert.ok(T.catalog.find((x) => x.id === t), t));
  }
  for (const list of Object.values(T.FAQS)) for (const x of list) for (const k of ['q', 'a']) assert.ok(x[k].es && x[k].en);
  const paths = T.questionPages().map((x) => x.path);
  assert.equal(new Set(paths).size, paths.length);
  // country pages repeat the task page with one sentence changed: only the main countries are indexed
  const abroad = T.questionPages().filter((x) => /desde-el-exterior\/[^/]+\/[^/]+$/.test(x.path));
  assert.ok(abroad.filter((x) => x.index).every((x) => T.ABROAD_INDEXED.includes(x.path.split('/').pop())));
  for (const id of Object.keys(T.SEO_TITLES)) assert.ok(T.seoTitle(id, 2026).es.length <= 60, id);
});
