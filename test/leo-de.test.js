const test = require('node:test');
const assert = require('node:assert');
const DE = require('../public/js/leo-de');
const F = require('../public/js/leo-find');
const { norm } = require('../public/js/leo-mind');
const services = require('../config/services');
const personal = require('../src/personal');

// On the German site Leo matches a glossed German message against the English catalog (/buscar.json?hl=en)
const en = services.list.map((s) => ({ t: s.name.en, s: s.summary ? s.summary.en : '', u: '/servicios#' + s.id, w: personal.baseKeywords(s), p: personal.phrases(s) }));
const idxEn = F.build(en, Object.fromEntries(en.map((it) => [it.u.slice(11), it.p])));

test('leo reads German: the questions his rules know come out in their English form', () => {
  const cases = [
    ['Was kostet eine Scheidung?', /how much does it cost/],
    ['Welche Unterlagen brauche ich?', /what documents do i need/],
    ['Wie lange dauert das?', /how long does it take/],
    ['Was ist im Preis enthalten?', /what is included/],
    ['und wenn jemand den Namen schon hat?', /^and if someone/],
    ['Ich wurde vor 2 Wochen entlassen', /2 weeks ago/],
    ['Mein Mann schlägt mich', /hit me/],
    ['Was ist eine Apostille?', /^what is apostille/],
    ['Sprechen Sie Deutsch?', /german/],
  ];
  for (const [q, re] of cases) assert.match(DE.gloss(q), re, q + ' -> ' + DE.gloss(q));
});

test('leo reads German: compound words, typed umlauts and slips of one letter', () => {
  assert.match(DE.gloss('Scheidungsanwalt'), /divorce lawyer/);
  assert.match(DE.gloss('kuendigung'), /dismissal/);
  assert.match(DE.gloss('der vermiter'), /landlord/);
  assert.match(DE.gloss('Grundstück'), /land/);
});

test('leo reads German: he tells German from Spanish and English', () => {
  const gold = require('./fixtures-leo-gold.json');
  assert.strictEqual(gold.filter((g) => DE.isGerman(g.q)).length, 0, 'a Spanish or English message read as German');
  const de = require('./fixtures-leo-gold-de.json');
  assert.ok(de.filter((g) => DE.isGerman(g.q)).length >= de.length - 3, 'German messages not recognised');
});

// 150 German messages written apart from Leo's code (test/fixtures-leo-gold-de.json), each with the services that
// would be right. Glossed, the finder must keep at least this share right in its first two (Spanish: about 0.76).
test("leo reads German: the held-out German benchmark does not slip", () => {
  const gold = require('./fixtures-leo-gold-de.json');
  const ok = gold.filter((g) => idxEn.search(norm(DE.gloss(g.q)), 2).some((r) => g.ok.includes(r.id))).length;
  assert.ok(ok / gold.length >= 0.65, 'top-2 share ' + (ok / gold.length).toFixed(3));
});
