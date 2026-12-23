// The free calculators: the figures they give must follow the rules they cite.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const T = require('../src/tools');

test('christmas salary: a full year is one month of salary', () => {
  assert.equal(T.christmas({ salario: '30,000' }, 2026).amount, 30000);
});
test('christmas salary: pro rata for part of the year, by the dates', () => {
  const r = T.christmas({ salario: '30000', inicio: '01/04/2026' }, 2026);
  assert.equal(r.months, 9);
  assert.equal(r.amount, 22500); // nine whole months, not 275/365 of a year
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
  assert.deepEqual(T.ABROAD_COUNTRIES.filter((c) => c.way === 'legalize').map((c) => c.id), ['de', 'at', 'be']);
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
  // art. 704: overtime is counted from the end of the contract too; a month without the day ends on its last one
  assert.equal(T.deadlineFor('horas-extra', '2026-11-01', '2026-12-15').end, '2026-12-02');
  assert.equal(T.deadlineFor('despido', '2026-12-30', '2026-12-31').end, '2027-02-28');
  assert.ok(T.deadlineFor('accidente', '2026-01-01', '2026-12-15').left < 0);
});
test('heirs: children share equally; a will frees 1/2, 1/3 or 1/4', () => {
  assert.deepEqual([1, 2, 5].map((n) => T.heirs({ hijos: String(n), testamento: 'si' }).free), ['1/2', '1/3', '1/4']);
  assert.equal(T.heirs({ hijos: '3' }).perChild, '1/3');
});
test('heirs without children: parents and siblings share by arts. 746 to 753; a will by arts. 915 and 916', () => {
  const h = (padres, hermanos) => { const r = T.heirs({ hijos: '0', padres, hermanos }); return [r.group, r.eachParent, r.siblings, r.free]; };
  assert.deepEqual(h('dos', 'si'), ['padres-hermanos', '1/4', '1/2', '1/2']);
  assert.deepEqual(h('uno', 'si'), ['padres-hermanos', '1/4', '3/4', '3/4']);
  assert.deepEqual(h('dos', 'no'), ['padres', '1/2', null, '1/2']);
  assert.deepEqual(h('no', 'si'), ['hermanos', null, '1', null]);
  assert.deepEqual(h('no', 'no'), ['otros', null, null, null]);
  // with children the parents and siblings do not matter; without children both must be answered
  assert.deepEqual(T.heirsErrors({ hijos: '2', casado: 'no', testamento: 'no' }), []);
  assert.deepEqual(T.heirsErrors({ hijos: '0', casado: 'no', testamento: 'no' }).map((e) => e.field), ['padres', 'hermanos']);
});
test('deadlines: a missing day ends the month, overtime runs from the end of the contract, contract liability is two years', () => {
  assert.equal(T.deadlineFor('despido', '2026-12-30', '2027-01-01').end, '2027-02-28');
  assert.equal(T.deadlineFor('horas-extra', '2026-11-10', '2026-11-20').end, '2026-12-11');
  assert.equal(T.deadlineFor('contrato', '2025-03-01', '2026-12-01').end, '2027-03-01');
});
test('trademark classes: short words match whole, German compounds are found', () => {
  const first = (q) => (T.findClasses(q)[0] || {}).n;
  for (const [q, n] of [['ron', 33], ['pan', 30], ['bar', 43], ['Sportbekleidung', 25], ['ropa deportiva', 25], ['sportswear', 25], ['Restaurant', 43], ['Kaffee', 30], ['zapatos', 25]]) assert.equal(first(q), n, q);
  assert.deepEqual(T.findClasses('de la para'), []);
});
test('coming dates: working days, holidays and weekends move them; Christmas pay stays on the 20th', () => {
  const at = (d) => T.comingDates(d).map((x) => x.date);
  assert.deepEqual(at('2026-12-23'), ['2027-01-07', '2027-01-11', '2027-01-15', '2027-01-20', '2027-03-31', '2027-04-30']);
  const may = T.comingDates('2027-05-06').find((x) => x.due.day === 15);
  assert.equal(may.date, '2027-05-17'); assert.equal(may.moved, true);
  assert.ok(T.comingDates('2026-12-19', 9).some((x) => x.date === '2026-12-20'));
});
test('forming an association goes to the Ministerio de Justicia; an EIRL has no formation tax', () => {
  assert.ok(T.formation.asfl.steps.some((x) => /Ministerio de Justicia/.test(x.es)));
  assert.ok(!T.formation.eirl.steps.some((x) => /1 %/.test(x.es)));
});

test('overtime: 35% more from 44 to 68 hours a week, double beyond (arts. 147 and 203)', () => {
  const r = T.overtime({ salario: '30000', horas: '72', semanas: '4' });
  assert.equal(r.hourly, 157.36);
  assert.equal(r.at35, 24); assert.equal(r.at100, 4);
  assert.equal(r.pay35, 5098.62); assert.equal(r.pay100, 1258.92); assert.equal(r.week, Math.round((r.pay35 + r.pay100) * 100) / 100); // the lines shown add up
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

const days = (inicio, fin, more) => T.severance({ salario: '23830', inicio, fin, causa: 'desahucio', ...more }).items.slice(0, 3).map((i) => i.days);
test('time worked: the first and the last day count, so January to December is a full year', () => {
  assert.deepEqual(T.timeWorked('2023-01-01', '2025-12-31'), { months: 36, years: 3, rest: 0, days: 0 });
  assert.deepEqual(T.timeWorked('2026-01-31', '2026-02-28'), { months: 1, years: 0, rest: 1, days: 0 });
  assert.equal(T.timeWorked('2020-02-29', '2025-02-28').years, 5);
  assert.equal(T.timeWorked('2020-02-29', '2025-02-27').years, 4);
});
test('severance at the edges of arts. 76, 80 and 180', () => {
  assert.deepEqual(days('2026-01-01', '2026-03-30'), [0, 0, 0]);
  assert.deepEqual(days('2026-01-01', '2026-03-31'), [7, 6, 0]); // exactly 3 months: "no menor de tres"
  assert.deepEqual(days('2026-01-01', '2026-05-31'), [7, 6, 0]); // vacation needs MORE than 5 months
  assert.deepEqual(days('2026-01-01', '2026-06-01'), [7, 6, 6]);
  assert.deepEqual(days('2026-01-01', '2026-06-30'), [7, 13, 6]); // exactly 6 months
  assert.deepEqual(days('2026-01-01', '2026-07-01'), [14, 13, 7]);
  assert.deepEqual(days('2025-01-01', '2025-12-31'), [14, 21, 0]); // exactly a year: notice is 28 only "después de un año"
  assert.deepEqual(days('2025-01-01', '2026-01-01'), [28, 21, 0]);
  assert.deepEqual(days('2023-01-01', '2025-03-31'), [28, 42, 0]); // a part year must be MORE than three months
  assert.deepEqual(days('2023-01-01', '2025-04-01'), [28, 48, 0]);
  assert.deepEqual(days('2020-01-01', '2024-12-31'), [28, 115, 0]); // five years: 23 days for each
  assert.equal(days('1985-06-01', '2026-06-30')[1], 6 * 15 + 35 * 23); // years before 29 May 1992 at 15 days
});
test('severance: notice given, last full vacation, short jobs and the totals add up', () => {
  assert.deepEqual(days('2023-01-10', '2026-03-10', { aviso: 'si', vacaciones: 'si' }), [0, 63, 14]);
  assert.equal(days('2020-01-01', '2026-06-30', { vacaciones: 'si' })[2], 18 + 6);
  // hired and gone in the same year: 22/31 + 2 + 15/30 months
  const r = T.severance({ salario: '30000', inicio: '2026-03-10', fin: '2026-06-15', causa: 'renuncia' });
  assert.equal(r.items[3].amount, 8024.19);
  assert.equal(r.noticeValue, 8812.42);
  const f = T.severance({ salario: '30000', inicio: '2023-01-01', fin: '2025-12-31', causa: 'despido' });
  assert.equal(f.items[3].amount, 30000); // never more than a month's salary
  assert.equal(f.indemnity, 35249.69 + 79311.79);
  assert.equal(f.payBy, '2026-01-10');
});
test('christmas salary: five minimum wages is the legal cap, shown only when it can matter', () => {
  assert.deepEqual(T.christmas({ salario: '200000' }, 2026).caps.map((c) => c.cap), [149940, 137448, 92106, 84966]);
  assert.equal(T.christmas({ salario: '60000' }, 2026).caps, null);
});
test('bonus: three exact years give 60 days; a part year is proportional (art. 223)', () => {
  assert.equal(T.bonusCap({ salario: '23830', inicio: '2023-01-01', cierre: '2025-12-31' }).days, 60);
  const p = T.bonusCap({ salario: '23830', inicio: '2025-07-01', cierre: '2025-12-31' });
  assert.equal(p.worked, 6); assert.equal(p.cap, 45000); assert.equal(p.share, 22500);
  assert.equal(T.bonusErrors({ salario: '30000', inicio: '2026-02-01', cierre: '2025-12-31' })[0].field, 'cierre');
});
test('vacation: the part year after the last full one is shown apart; each wrong field is named', () => {
  assert.equal(T.vacationNotice({ salario: '30000', inicio: '2024-01-01', fin: '2026-08-15' }).extraDays, 8);
  assert.deepEqual(T.vacationErrors({ salario: 'x', inicio: '', fin: 'z' }).map((e) => e.field), ['salario', 'inicio', 'fin']);
});
