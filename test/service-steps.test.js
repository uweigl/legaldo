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
  assert.ok(srl.steps.some((x) => x.includes('la mitad (RD$' + pay.half(services.byId.srl.price.dop).toLocaleString('en-US') + ') o todo (RD$' + services.byId.srl.price.dop.toLocaleString('en-US'))));
  const rec = services.list.find((s) => s.pct && s.pct.recovery);
  assert.ok(st.stepsFor(rec.id, tr, L).steps.some((x) => /anticipo de RD\$/.test(x)));
  assert.match(st.stepsFor('srl', tr, L).legal.text, /ONAPI/);   // a written guide gives the legal procedure
  assert.equal(st.stepsFor('no-such-service', tr, L), null);
});

test('the steps speak of a Juris lawyer before hiring, and never announce State fees where there are none', () => {
  const none = services.list.find((s) => (require('../config/gov-fees').get(s.id) || {}).none);
  for (const [tr, L] of [es, en]) for (const s of services.list) {
    const d = st.stepsFor(s.id, tr, L);
    assert.doesNotMatch(d.steps.join(' ') + Object.values(d.facts).join(' '), /\b(su abogado|your lawyer)\b(?! (de fuera|abroad))/i, s.id);
  }
  assert.match(st.stepsFor(none.id, ...es).steps[1], /No hay tasas del Estado/);
});

test('Leo’s answers about each step of working with the firm match how the portal works', () => {
  const proc = require('../config/leo-process'), { rank } = require('../public/js/leo-mind');
  assert.ok(/15 MB/.test(proc.find((p) => p.id === 'subir-docs').a.es));
  assert.equal(require('../src/cases').MAX_FILE_MB, 15);   // the upload limit he quotes
  const docs = [];
  proc.forEach((p) => { assert.ok(p.a.es && p.a.en && p.q.length >= 2, p.id); p.q.forEach((q) => docs.push({ q, a: p.a.es, id: p.id })); });
  for (const [q, id] of [['¿cuándo tengo que pagar?', 'cuando-pago'], ['me falta un papel', 'no-tengo'], ['¿puedo firmar desde mi celular?', 'firmar'],
    ['¿qué significa esperando por usted?', 'estados'], ['ya pagué, ¿dónde subo el comprobante?', 'como-reporto'], ['can I pay by card?', 'tarjeta']]) {
    const r = rank(q, docs);
    assert.ok(r && r.sure && r.doc.id === id, q + ' → ' + (r && r.doc.id));
  }
});

test('family and estate services say what to bring, and nothing the law forbids', () => {
  const own = services.list.filter((s) => s.area === 'familia' || s.area === 'patrimonio');
  // Someone reporting violence or abuse is asked for no papers first; every other service has its list.
  assert.deepEqual(own.filter((s) => !s.docs.length).map((s) => s.id).sort(), ['agresion-sexual', 'proteccion-menores', 'violencia']);
  for (const s of own) {
    assert.equal(new Set(s.docs.map((d) => d.es)).size, s.docs.length, s.id + ' asks for a document twice');
    for (const d of s.docs) assert.ok(d.es && d.en && d.de, s.id);
  }
  // Código Civil art. 1395: the marriage contract cannot change after the wedding. Ley 4-23 art. 149: nobody marries before 18.
  assert.match(services.byId['regimen-matrimonial'].summary.es, /antes de casarse.*ya no se cambia/);
  assert.match(services.byId.emancipacion.summary.es, /prohíbe antes de los 18/);
});

test('every real estate service says which papers it needs, one to five, in three languages', () => {
  for (const s of require('../config/services').list.filter((x) => x.area === 'inmobiliario')) {
    assert.ok(s.docs.length >= 1 && s.docs.length <= 5, `${s.id}: ${s.docs.length} documents`);
    for (const d of s.docs) assert.ok(d.es && d.en && d.de, `${s.id}: a document without its three languages`);
    assert.equal(new Set(s.docs.map((d) => d.es)).size, s.docs.length, `${s.id}: the same paper twice`);
  }
});

test('a case opened before a service asked for more documents keeps the list it had', () => {
  const { docsFor } = require('../src/cases'), [last] = require('../config/docs-added');
  for (const [id, n] of Object.entries(last.had)) assert.ok(services.byId[id] && services.byId[id].docs.length > n, id);
  const s = services.byId[Object.keys(last.had)[0]];
  assert.equal(docsFor(s, '2026-12-01T10:00:00.000Z').length, last.had[s.id]);
  assert.equal(docsFor(s, last.since + 'T10:00:00.000Z').length, s.docs.length);
});

test('company services say what papers they start with, in three languages, and the rules behind them hold', () => {
  const ours = services.list.filter((s) => s.area === 'formar' || s.area === 'operar');
  for (const s of ours) {
    assert.ok(s.docs.length, s.id + ' has no documents');
    for (const d of s.docs) assert.ok(d && d.es && d.en && d.de, s.id);
    assert.equal(new Set(s.docs.map((d) => d.es)).size, s.docs.length, s.id + ' asks twice for the same paper');
  }
  const say = (id) => { const s = services.byId[id]; return [s.summary.es, ...s.docs.map((d) => d.es)].join(' '); };
  assert.match(say('srl'), /sin capital mínimo/);             // Ley 68-19
  assert.doesNotMatch(say('rnc'), /RNC de la empresa/);       // the company cannot hand over the number it is applying for
  assert.match(say('cooperativa'), /quince/);                 // Ley 127-64
  assert.match(say('asfl'), /mínimo cinco/);                  // Ley 122-05
});

test('every work and claims service says what to bring, in three languages', () => {
  const mine = services.list.filter((s) => ['trabajo', 'reclamos'].includes(s.area));
  assert.ok(mine.length > 150);
  for (const s of mine) {
    assert.ok(s.docs.length >= 2 && s.docs.length <= 5, s.id + ' asks for ' + s.docs.length);
    for (const l of ['es', 'en', 'de']) {
      assert.ok(s.docs.every((d) => d && d[l]), s.id + ' ' + l);
      assert.equal(new Set(s.docs.map((d) => d[l])).size, s.docs.length, s.id + ' repeats a paper in ' + l);
    }
  }
  const said = st.stepsFor('prestaciones-reclamo', ...en).steps.join(' ');
  assert.match(said, /: ID or passport/);
});

test('contracts, trademark and consultation services say what to bring, and what the official pages ask for', () => {
  const mine = services.list.filter((s) => ['contratos', 'pi', 'planes'].includes(s.area));
  // A consultation starts with a conversation: no paper is asked for first.
  assert.deepEqual(mine.filter((s) => !s.docs.length).map((s) => s.id).sort(), ['consulta-inicial', 'consulta-urgente']);
  for (const s of mine) {
    assert.ok(s.docs.length <= 5, s.id + ' asks for ' + s.docs.length);
    for (const l of ['es', 'en', 'de']) {
      assert.ok(s.docs.every((d) => d && d[l]), s.id + ' ' + l);
      assert.equal(new Set(s.docs.map((d) => d[l])).size, s.docs.length, s.id + ' repeats a paper in ' + l);
    }
    // "if …" in one language is "if …" in the others: Leo does not hold a case back for these.
    for (const d of s.docs) if (/, si /.test(d.es)) { assert.match(d.en, /, (if|with your|noting) ?/, s.id + ': ' + d.en); assert.match(d.de, /, (falls|wenn)|falls /, s.id + ': ' + d.de); }
  }
  const say = (id) => [services.byId[id].summary.es, ...services.byId[id].docs.map((d) => d.es)].join(' ');
  assert.match(say('derecho-autor'), /cada autor.*cedió sus derechos/);           // ONDA, requisitos
  assert.match(say('lema-rotulo'), /marca que acompaña/);                         // ONAPI: a slogan goes with a mark
  assert.match(say('marca-gestion'), /seis meses antes hasta seis después.*usa la marca/);  // Ley 20-00, art. 83
  assert.match(say('marca-cancelacion'), /tres años/);                            // Ley 20-00, art. 93
  assert.match(say('sorteos'), /21 días.*Ley 86-26/);                             // Pro Consumidor; Ley 86-26, art. 112
});
