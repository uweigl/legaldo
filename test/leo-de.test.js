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

test('leo reads German: verbs that split go back together', () => {
  assert.match(DE.gloss('Der Chef bietet mir Geld an, damit ich die Klage zurückziehe'), /offer.*withdraw/);
  assert.match(DE.gloss('Die Bank lehnt meinen Antrag ab'), /reject/);
  assert.match(DE.gloss('Er bringt mich um'), /kill/);
  assert.match(DE.gloss('Ich habe vergessen, die Firma anzumelden'), /register/);
});

test('leo reads German: Swiss and Austrian words, everyday words that a slip turned into something else', () => {
  for (const [q, re] of [['Salär', /^salary$/], ['Verlassenschaft', /inheritance/], ['Töff', /motorcycle/], ['Führerausweis', /driver license/], ['Firmenkonto', /company bank account/], ['Bibliothek', /library/], ['Termin verschieben', /reschedule/]]) assert.match(DE.gloss(q), re, q + ' -> ' + DE.gloss(q));
  assert.doesNotMatch(DE.gloss('Vielleicht sucht einer überall einige Sachen'), /easy|addiction|robbery|settlement|in kind/);
  assert.doesNotMatch(DE.gloss('sogar bloß lieber drohen Schengen bellen'), /solar|employer|song|drone|donation|police/);
});

test('leo reads German: dates, lengths of time and the follow-up questions of a chat', () => {
  for (const [q, re] of [['vorgestern', /^2 days ago$/], ['letzte Woche', /^1 week ago$/], ['am 3. November 2025', /november 3 2025/], ['anderthalb Jahre', /18 months/], ['vor einem Jahr', /a year ago/], ['ein Jahr', /^a year$/], ['40 Tausend Pesos', /40 thousand pesos/],
    ['Wie lang dauert’s?', /how long does it take/], ['Welche Papiere braucht ihr von mir?', /what documents do i need/], ['was brauch ich alles?', /what documents do i need/], ['Okay, wie fangen wir an?', /^how do i start/], ['Gut, dann legen wir los', /^lets start/],
    ['Wer macht das bei euch?', /who handles my case/], ['Bist du ein Roboter?', /are you a robot/], ['Kann ich mit einem echten Menschen reden?', /talk to a real person/], ['Das ist mir zu teuer', /^i have no money/], ['Muss ich dafür hinfliegen?', /travel/], ['Mit meinem Chef', /^work$/]]) assert.match(DE.gloss(q), re, q + ' -> ' + DE.gloss(q));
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
