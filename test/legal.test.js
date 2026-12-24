'use strict';
// The privacy policy and the terms (config/legal.js): the three languages say the same, and the summary leads to the text.
const test = require('node:test');
const assert = require('node:assert/strict');
const { privacy, terms } = require('../config/legal');

const LANGS = ['es', 'en', 'de'];
const flat = (d) => [...(d.intro ? [d.intro] : []), ...d.sections.flatMap((s) => [s.title, ...s.body.flatMap((p) => p.list || [p])])];
const numbers = (s) => (s.match(/\d+/g) || []).sort().join(' ');

test('every paragraph of the legal texts stands in Spanish, English and German, with the same numbers', () => {
  for (const d of [privacy, terms]) for (const t of flat(d)) {
    for (const l of LANGS) assert.ok(t[l] && t[l].trim(), `${l} missing: ${t.es.slice(0, 60)}`);
    // the Spanish law keeps its number twice in German; a paragraph half translated is much shorter
    if (!/172-13/.test(t.es)) for (const l of ['en', 'de']) assert.equal(numbers(t[l]), numbers(t.es), `${l}: ${t.es.slice(0, 60)}`);
    if (t.es.length > 80) for (const l of ['en', 'de']) assert.ok(t[l].length > t.es.length * 0.65, `${l} too short: ${t.es.slice(0, 60)}`);
  }
});

test('the summary points at sections, and repeats only periods those sections give', () => {
  for (const d of [privacy, terms]) {
    const by = Object.fromEntries(d.sections.map((s) => [s.id, s]));
    assert.equal(Object.keys(by).length, d.sections.length);
    for (const [id] of d.short) assert.ok(by[id], id);
    for (const [id, , time] of d.keep || []) {
      assert.ok(by[id], id);
      for (const l of LANGS) for (const n of time[l].match(/\d+ \p{L}+/gu) || []) assert.ok(flat({ sections: [by[id]] }).some((t) => t[l].includes(n)), `${id} ${l}: ${n}`);
    }
  }
  // addresses other pages link to
  for (const id of ['leo', 'perfil', 'grabacion', 'terceros']) assert.ok(privacy.sections.some((s) => s.id === id), id);
});

test('the periods the policy names are the ones the code keeps', () => {
  const says = (id, es) => assert.ok(flat({ sections: privacy.sections.filter((s) => s.id === id) }).some((t) => t.es.includes(es)), `${id}: ${es}`);
  says('leo', `${require('../src/leo-chats').KEEP_DAYS} días después`);
  says('perfil', `a los ${require('../src/visitor-profiles').KEEP_DAYS} días`);
  says('grabacion', `a los ${require('../src/replays').KEEP_DAYS} días`);
  says('datos', `como máximo ${require('../src/came-from').DAYS} días`);
});
