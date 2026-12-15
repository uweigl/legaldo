// Leo's answers about each service come from that service's own data, for every service in the catalog.
const test = require('node:test');
const assert = require('node:assert');
const services = require('../config/services');
const st = require('../src/service-steps');

const es = [(a) => a, (o) => o && o.es], en = [(a, b) => b, (o) => o && o.en];

test('every service has its steps and its common answers, in both languages', () => {
  for (const s of services.list) for (const [tr, L] of [es, en]) {
    const d = st.stepsFor(s.id, tr, L);
    assert.ok(d && d.steps.length >= 6, s.id);
    for (const k of ['price', 'time', 'docs', 'includes', 'fees', 'pay', 'abroad', 'guarantee']) assert.ok(d.facts[k] && !/\b(undefined|NaN|null)\b/.test(d.facts[k]), s.id + ' ' + k);
    assert.ok(!d.steps.some((x) => /\b(undefined|NaN|null)\b/.test(x)), s.id);
  }
});

test('the steps say what the payment rules really charge', () => {
  const [tr, L] = es, pay = require('../src/pay');
  const srl = st.stepsFor('srl', tr, L);
  assert.ok(srl.steps.some((x) => x.includes('primera mitad (RD$' + pay.half(services.byId.srl.price.dop).toLocaleString('en-US'))));
  const rec = services.list.find((s) => s.pct && s.pct.recovery);
  assert.ok(st.stepsFor(rec.id, tr, L).steps.some((x) => /anticipo de RD\$/.test(x)));
  assert.match(st.stepsFor('srl', tr, L).legal.text, /ONAPI/);   // a written guide gives the legal procedure
  assert.equal(st.stepsFor('no-such-service', tr, L), null);
});
