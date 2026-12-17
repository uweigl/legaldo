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

// Two sets of 150 German messages, written apart from Leo's code, each with the services that would be right.
// fixtures-leo-gold-de.json is the tuning set; fixtures-leo-gold-de2.json is held out (its source messages, the odd
// rows of fixtures-leo-gold.json, place about 0.85 in Spanish and English). Glossed, the finder must keep at least
// these shares right in its first two.
const share = (file) => { const gold = require(file); return gold.filter((g) => idxEn.search(norm(DE.gloss(g.q)), 2).some((r) => g.ok.includes(r.id))).length / gold.length; };
test('leo reads German: the German tuning set does not slip', () => {
  const s = share('./fixtures-leo-gold-de.json');
  assert.ok(s >= 0.80, 'top-2 share ' + s.toFixed(3));
});
test('leo reads German: the held-out German set does not slip', () => {
  const s = share('./fixtures-leo-gold-de2.json');
  assert.ok(s >= 0.74, 'top-2 share ' + s.toFixed(3));
});
// 800 German messages translated from the catalog's English phrasings (note: the English source). Its source phrasings
// are in the index, so a perfect gloss finds nearly all; it measures how much meaning the gloss keeps.
test('leo reads German: the translated phrasings set does not slip', () => {
  const s = share('./fixtures-leo-gold-de3.json');
  assert.ok(s >= 0.78, 'top-2 share ' + s.toFixed(3));
});
