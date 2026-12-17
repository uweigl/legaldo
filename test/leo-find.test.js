const test = require('node:test');
const assert = require('node:assert');
const F = require('../public/js/leo-find');
const { norm } = require('../public/js/leo-mind');
const services = require('../config/services');
const personal = require('../src/personal');

// The same items /buscar.json gives the browser, in Spanish
const items = services.list.map((s) => ({ t: s.name.es, s: s.summary ? s.summary.es : '', u: '/servicios#' + s.id, w: personal.baseKeywords(s), p: personal.phrases(s) }));
const idx = F.build(items, Object.fromEntries(items.map((it) => [it.u.slice(11), it.p])));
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

// 300 messages written by someone who never saw Leo's code, each with the services that would be right
// (test/fixtures-leo-gold.json). The finder alone must keep at least this share right in its first two.
test("leo's finder: the held-out benchmark does not slip", () => {
  const gold = require('./fixtures-leo-gold.json');
  const en = services.list.map((s) => ({ t: s.name.en, s: s.summary ? s.summary.en : '', u: '/servicios#' + s.id, w: personal.baseKeywords(s), p: personal.phrases(s) }));
  const idxEn = F.build(en, Object.fromEntries(en.map((it) => [it.u.slice(11), it.p])));
  let ok = 0;
  for (const g of gold) if ((g.lang === 'en' ? idxEn : idx).search(norm(g.q), 2).some((r) => g.ok.includes(r.id))) ok++;
  const share = ok / gold.length;
  assert.ok(share >= 0.79, 'top-2 share ' + share.toFixed(3));
});
