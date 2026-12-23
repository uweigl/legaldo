// The options people tap (public/js/leo-options.js): every one leads somewhere real and is read as meant.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const O = require('../public/js/leo-options'), Mind = require('../public/js/leo-mind'), { byId } = require('../config/services');
const leo = fs.readFileSync('public/js/leo.js', 'utf8');

test('each situation names a service of the catalog and a kind of matter with questions, in three languages', () => {
  const said = new Set(), by = {};
  for (const a of O.AREAS) {
    assert.equal(a.t.length, 3); assert.ok(a.in.length > O.FIRST && a.in.length <= 16, a.id);
    for (const s of a.in) {
      assert.ok(byId[s.sv], s.sv);
      assert.ok(s.t.length === 3 && s.t.every((x) => x && x.length <= 58), s.t[0]);
      assert.ok(!said.has(s.t[0]), 'twice: ' + s.t[0]); said.add(s.t[0]);
      by[s.sv] = by[s.sv] || s; assert.deepEqual([s.tp, s.knows], [by[s.sv].tp, by[s.sv].knows], 'two areas, two readings: ' + s.sv);
      if (s.tp && s.tp !== 'violencia') { const f = Mind.factsOf(s.tp); assert.ok(f.length, s.tp); (s.knows || []).forEach((k) => assert.ok(f.includes(k), s.t[0] + ' ' + k)); }
    }
  }
  for (const sv of O.COMMON) assert.ok(O.sit(sv), sv);
});

test('ready answers belong to a question Leo asks, and he can read each one', () => {
  const now = Date.parse('2026-12-23T15:00:00Z'), KIND = { salario: 'money', monto: 'money', fecha: 'date' };
  for (const [tp, facts] of Object.entries(O.FACTS)) for (const [fact, list] of Object.entries(facts)) {
    assert.ok(Mind.factsOf(tp).includes(fact), tp + ' ' + fact);
    assert.ok(leo.includes(`q_${tp}_${fact}:`), 'no question: ' + tp + ' ' + fact);
    assert.ok(list.length >= 2 && list.length <= 8, tp + ' ' + fact);
    for (const o of list) {
      assert.equal(o.length, 3);
      for (const x of o.slice(0, 2)) {
        const r = Mind.readAnswer(tp, fact, x, now);
        assert.equal(r.retry, null, `${tp} ${fact}: ${x}`);
        if (KIND[fact] === 'money' && !/dinero|money/.test(x)) assert.ok(Mind.values(x, now).money, x);
        if (KIND[fact] === 'date' && !/Sigue|still/.test(x)) assert.ok(Mind.values(x, now).date, x);
      }
    }
  }
});
