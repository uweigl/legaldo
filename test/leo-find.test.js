const test = require('node:test');
const assert = require('node:assert');
const F = require('../public/js/leo-find');
const { norm } = require('../public/js/leo-mind');
const services = require('../config/services');
const personal = require('../src/personal');

// The same items /buscar.json gives the browser, in Spanish
const items = services.list.map((s) => ({ t: s.name.es, s: s.summary ? s.summary.es : '', u: '/servicios#' + s.id, w: personal.baseKeywords(s), p: personal.phrases(s) }));
const idx = F.build(items, Object.fromEntries(items.map((it) => [it.u.slice(11), it.p])));
const en = services.list.map((s) => ({ t: s.name.en, s: s.summary ? s.summary.en : '', u: '/servicios#' + s.id, w: personal.baseKeywords(s), p: personal.phrases(s) }));
const idxEn = F.build(en, Object.fromEntries(en.map((it) => [it.u.slice(11), it.p])));
const top2 = (q) => idx.search(norm(q), 2).map((r) => r.id);

test("leo's finder: every service has everyday phrases", () => {
  for (const s of services.list) if (s.id !== 'otro') assert.ok(personal.phrases(s).length >= 3, s.id);   // 'otro' is the catch-all
});

test("leo's finder: plain words, texting and English find the service", () => {
  const cases = [
    ['el inquilino no me paga hace tres meses y no se quiere ir', 'desalojo'],
    ['kiero divorsiarme y mi esposa esta de acuerdo', 'divorcio'],
    ['me botaron del trabajo y no me quieren pagar lo mio', 'prestaciones-reclamo'],
    ['quiero registrar el nombre de mi negocio para que nadie me lo copie', 'marca'],
    ['my father passed away and left a house in Santiago', 'sucesion'],
  ];
  for (const [q, id] of cases) assert.ok(top2(q).includes(id), q + ' -> ' + top2(q).join(','));
});

test("leo's finder: words alike in sound are one word", () => {
  assert.deepStrictEqual(F.terms('kiero alkiler oras'), F.terms('quiero alquiler horas'));
});

// Messages as people write them, each with the services that would be right
// (test/fixtures-leo-gold.json). The finder alone must keep at least this share right in its first two.
test("leo's finder: the held-out benchmark does not slip", () => {
  const gold = require('./fixtures-leo-gold.json');
  let ok = 0;
  for (const g of gold) if ((g.lang === 'en' ? idxEn : idx).search(norm(g.q), 2).some((r) => g.ok.includes(r.id))) ok++;
  const share = ok / gold.length;
  assert.ok(share >= 0.9, 'top-2 share ' + share.toFixed(3));
});

// Sixty Spanish messages kept apart: read only the score, never tune on them, so the score stays honest.
test("leo's finder: Spanish messages it was never tuned on", () => {
  const gold = require('./fixtures-leo-gold-es2.json');
  const ok = gold.filter((g) => idx.search(norm(g.q), 2).some((r) => g.ok.includes(r.id))).length;
  assert.ok(ok / gold.length >= 0.55, 'top-2 share ' + (ok / gold.length).toFixed(3));
});

// The same for English: sixty messages of expats, Dominicans abroad, investors and tourists. Only the score is read.
test("leo's finder: English messages it was never tuned on", () => {
  const gold = require('./fixtures-leo-gold-en2.json');
  const ok = gold.filter((g) => idxEn.search(norm(g.q), 2).some((r) => g.ok.includes(r.id))).length;
  assert.ok(ok / gold.length >= 0.6, 'top-2 share ' + (ok / gold.length).toFixed(3));
});

test("leo's finder: an English contraction is the same with or without its apostrophe", () => {
  assert.deepStrictEqual(F.terms("my tenant won't pay the rent"), F.terms('my tenant wont pay the rent'));
});

test("leo's finder: a Spanish verb is one word in every person and tense", () => {
  assert.deepStrictEqual(F.terms('me vendieron el terreno'), F.terms('quiero venderlo, el terreno'));
  assert.notDeepStrictEqual(F.terms('la casa'), F.terms('casarme'));
  assert.ok(!F.terms('quiero vender mi solar').includes('energi'), 'a solar is a plot of land, not solar energy');
});

test('spelling repair leaves real words alone', () => {
  for (const w of ['empleado', 'empleados', 'constructor', 'residencial', 'residente', 'contratar', 'cajero']) assert.strictEqual(norm(w), w);
  assert.ok(F.terms('el constructor').every((t) => /^[a-z]+$/.test(t)));
});
