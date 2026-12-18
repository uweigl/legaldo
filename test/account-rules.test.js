const test = require('node:test');
const assert = require('node:assert');
const pw = require('../src/password');
const c = require('../src/countries');

test('password: 8+ characters with a number or a symbol', () => {
  for (const ok of ['casa1234', 'abcdefg7', 'mi-clave', 'clave!con', 'Árbol#año', 'correct-horse-battery', '12345678']) assert.ok(pw.ok(ok), ok);
  for (const bad of ['', 'abc1', 'abcdefgh', 'Contraseña', 'mi clave larga', 'clave1', 'ab!']) assert.ok(!pw.ok(bad), bad);
  assert.match(pw.message.es, /8 caracteres/);
  // the browser's pattern agrees with the server for these
  const re = new RegExp('^(?:' + pw.pattern + ')$', 'v');
  for (const s of ['casa1234', 'mi-clave', 'abcdefgh', 'mi clave larga', 'abc1']) assert.strictEqual(re.test(s), pw.ok(s), s);
});

test('countries: the five where most Dominicans live first, then everyone A–Z with flags', () => {
  for (const lang of ['es', 'en', 'de']) {
    const l = c.list(lang);
    assert.deepStrictEqual(l.top.map((x) => x.code), ['DO', 'US', 'ES', 'PR', 'IT']);
    assert.ok(l.rest.length > 230 && !l.rest.some((x) => c.TOP.includes(x.code)));
    const coll = new Intl.Collator(lang);
    for (let i = 1; i < l.rest.length; i++) assert.ok(coll.compare(l.rest[i - 1].name, l.rest[i].name) <= 0, lang + ' ' + l.rest[i].name);
    assert.strictEqual(new Set(l.rest.map((x) => x.value)).size, l.rest.length, 'stored names are unique');
  }
  assert.strictEqual(c.list('es').top[0].flag, '🇩🇴');
  assert.strictEqual(c.list('de').top[0].name, 'Dominikanische Republik');
  assert.strictEqual(c.list('de').top[0].value, 'República Dominicana');
  // older free text maps to a country where it can, and stays as written where it cannot
  assert.strictEqual(c.valueOf('USA'), 'Estados Unidos');
  assert.strictEqual(c.valueOf('  germany '), 'Alemania');
  assert.strictEqual(c.valueOf('republica dominicana'), 'República Dominicana');
  assert.strictEqual(c.valueOf('Nueva York'), 'Nueva York');
  assert.strictEqual(c.flagOf('España'), '🇪🇸');
  assert.strictEqual(c.flagOf('Nueva York'), '🌎');
});
