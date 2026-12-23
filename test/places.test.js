// /abogados and its pages: every place shows its own public offices, from named official sources, in three languages.
process.env.NODE_ENV = 'test'; process.env.LANGS = 'es,en,de';
const test = require('node:test');
const assert = require('node:assert');
const places = require('../config/places');
const { officesFor, JCE, HERE, ABROAD, PLACE_OF } = require('../config/public-offices');

const texts = (o) => (!o || typeof o !== 'object' ? [] : typeof o.es === 'string' ? [o] : Object.values(o).flatMap(texts));

test('every place has its own offices, with a source and the three languages', () => {
  assert.deepEqual(places.map((p) => p.slug).sort(), [...Object.keys(HERE), ...Object.keys(ABROAD)].sort());
  const seen = new Set();
  for (const p of places) {
    const o = officesFor(p.slug);
    assert.ok(o.sources.length && o.sources.every((s) => /^https:\/\/[^/]*\.go[bv]\.do\//.test(s.url)), p.slug);
    texts(o).forEach((t) => assert.ok(t.es && t.en && t.de, p.slug + ' ' + t.es));
    [...(o.offices || []), ...(o.more || []), ...(o.blocks || []).flatMap((x) => x.offices || [])].forEach((x) => assert.ok(x && x.address, p.slug));
    const own = JSON.stringify(o.blocks || [o.offices, o.note]);
    assert.ok(!seen.has(own), p.slug + ' repeats another place');
    seen.add(own);
  }
  assert.equal(new Set(JCE.map((x) => x.id)).size, JCE.length);
  Object.values(PLACE_OF).flat().forEach((s) => assert.ok(places.some((p) => p.slug === s), s));
});

test('no page claims what other clients asked, and the firm’s languages are all three', () => {
  for (const p of places) for (const t of texts([p.intro, p.needs, p.description])) {
    assert.doesNotMatch(t.es, /nos (consultan|escriben|piden)|suelen llegarnos/, p.slug);
    assert.doesNotMatch(t.en + t.de, /in Spanish (or|and in) English\b(?!.*German)|auf Spanisch (oder|und auf) Englisch\./, p.slug);
  }
});
