const test = require('node:test');
const assert = require('node:assert');
const { rank, openLibrary } = require('../public/js/leo-mind');
const { build, pack, ALSO } = require('../src/leo-library');
const faq = require('../config/faq');
const T = require('../src/tools');

const es = build((o) => (o && typeof o === 'object' ? o.es : o));
const en = build((o) => (o && typeof o === 'object' ? o.en : o));
const main = (docs) => docs.filter((d) => !d.d && !d.lw);
const laws = (docs) => docs.filter((d) => d.lw);
const guides = (docs) => docs.filter((d) => d.d);

test("leo's library: every answer is written, and links only to the site's own pages", () => {
  for (const docs of [es, en]) {
    assert.ok(docs.length > 500);
    for (const d of docs) {
      assert.ok(typeof d.q === 'string' && d.q.trim(), 'question');
      assert.ok(typeof d.a === 'string' && d.a.trim().length > 10, 'answer to ' + d.q);
      assert.doesNotMatch(d.a, /undefined|\[object/, d.q);
      for (const l of [{ u: d.u }].concat(d.l || [])) if (l.u) assert.match(l.u, /^\/[a-z]/, d.q);
    }
  }
  // the other ways of asking point at written questions that exist
  const asked = faq.flat.map((x) => x.q.es).concat(Object.values(require('../config/area-content')).flatMap((a) => (a.faqs || []).map((f) => f.q.es)), Object.values(T.FAQS).flat().map((f) => f.q.es));
  Object.keys(ALSO).forEach((q) => assert.ok(asked.includes(q), q));
  // how long one has to claim is the deadlines tool's own rule
  T.DEADLINES.forEach((x) => assert.ok(es.some((d) => d.id === 'dl:' + x.id && d.a.includes(x.art.es)), x.id));
});

test('leo finds the written answer to common questions, asked in other words', () => {
  const cases = [
    ['¿cuántos días de vacaciones me tocan?', /vacaciones/i],
    ['¿qué es la regalía pascual?', /regal/i],
    ['¿cuánto me toca de cesantía?', /cesant/i],
    ['¿me tienen que pagar las vacaciones si renuncio?', /vacaciones/i],
    ['¿hasta cuándo tienen que pagar el doble sueldo?', /doble sueldo/i],
    ['¿cuánto tiempo tengo para reclamar las horas extra?', /horas extra/i],
    ['¿cuánto tiempo tengo para reclamar un accidente?', /accidente/i],
    ['¿quién paga el impuesto de transferencia?', /impuesto de transferencia/i],
    ['¿cómo saco un acta de nacimiento?', /acta/i],
    ['¿cómo renuevo mi pasaporte?', /pasaporte/i],
    ['¿qué hago si no me pagan la pensión?', /pensi[oó]n/i],
    ['¿puedo dejarle mis bienes a quien yo quiera?', /bienes/i],
    ['¿los extranjeros pueden tener empresa en RD?', /extranjero/i],
    ['¿qué pasa si alguien muere sin testamento?', /testamento/i],
    ['¿dónde están ubicados?', /ubicados|d[oó]nde/i],
    ['¿quién ve mis datos?', /datos|documentos/i],
    ['¿trabajan los domingos?', /domingos|horario/i],
    ['¿cuánto cobran por la primera consulta?', /consulta/i],
    ['¿puedo pagar en cuotas?', /cuotas/i],
    ['¿cuándo pago?', /cu[aá]ndo/i],
    ['¿me devuelven el dinero si cancelo?', /cancel/i],
    ['¿cómo sé que no es una estafa?', /estafa/i],
    ['no tengo dinero para un abogado', /dinero|gratis/i],
    ['¿cuál es el salario mínimo?', /salario m[ií]nimo/i],
    ['¿qué significa usufructo?', /usufructo/i]
  ];
  for (const [q, re] of cases) {
    const r = rank(q, main(es));
    assert.ok(r && r.sure, 'answers: ' + q);
    assert.match(r.doc.q, re, q + ' → ' + (r && r.doc.q));
  }
  const r = rank('What is a deslinde?', main(en));
  assert.ok(r && r.sure && /deslinde/i.test(r.doc.q));
  assert.match(rank('When do I pay?', main(en)).doc.q, /when/i);
  // a guide passage when no written question fits
  assert.match(rank('¿cuál es la diferencia entre SRL y EIRL?', guides(es)).doc.u, /persona-fisica-eirl-o-srl|srl-eirl-sas/);
  // the law library answers in its own pool, never from a repealed law
  assert.match(rank('¿qué dice la ley de alquileres?', laws(es)).doc.u, /^\/leyes\/ley-85-25/);
  assert.ok(!laws(es).some((d) => /ley-4314|ley-659-|ley-76-02/.test(d.u)));
  // what a law gives and asks, as a list
  const d = rank('¿qué derechos me da el código de trabajo?', laws(es)).doc;
  assert.match(d.u, /^\/leyes\/ley-16-92/);
  assert.match(d.a, /^• /);
  // where to read the law word for word
  assert.match(rank('¿dónde leo el texto completo de la ley de alquileres?', laws(es)).doc.u, /^\/leyes\/ley-85-25[^/]*\/texto$/);
});

test('leo does not answer what he has not got written, and the most specific word decides', () => {
  for (const q of ['¿quién ganó la serie del caribe?', '¿se puede pagar desde el extranjero?', 'hola como estas']) {
    const r = rank(q, main(es));
    assert.ok(!r || !r.sure, q + ' → ' + (r && r.doc.q));
  }
  // "¿cuánto tarda una apostilla?" is not answered with how long a residency takes
  const r = rank('¿cuánto tarda una apostilla?', main(es));
  assert.ok(!r || !/residencia/i.test(r.doc.q));
});

test("not having something is read as missing it, not as the thing itself", () => {
  // "¿y si no tengo cédula?" is about a missing document, not about whether uploading the cédula is safe
  const r = rank('¿y si no tengo cédula?', main(es));
  assert.ok(r && r.sure, 'answers');
  assert.match(r.doc.a, /marcar que no lo tiene/);
  assert.ok(!/seguro/i.test(rank('me falta la cédula', main(es))?.doc.q || ''));
});

test("a general question about a landlord finds the guide's passage", () => {
  const r = rank('¿el casero me puede cambiar la cerradura?', guides(es));
  assert.ok(r && r.sure && r.score >= 0.7, 'found');
  assert.match(r.doc.a, /cerraduras/);
});

test('spelling the way it sounds still finds the answer, and English words keep their k', () => {
  const { norm } = require('../public/js/leo-mind');
  assert.equal(norm('kuanto kuesta un divorsio'), 'cuanto cuesta un divorcio');
  assert.equal(norm('nesesito un abogao'), 'necesito un abogado');
  assert.equal(norm('how long does a trademark take'), 'how long does a trademark take');
  // "demandar" asks the same as "reclamar": the deadline for a dismissal
  const r = rank('¿cuánto tiempo tengo para demandar si me despidieron?', main(es));
  assert.ok(r && r.sure && /reclamar un despido/.test(r.doc.q), r && r.doc.q);
  assert.match(rank('¿el bufete está en Santo Domingo?', main(es)).doc.a, /Santo Domingo/);
});

test("leo's library: company types compared from the formation tool, and the firm's price apart from the State's", () => {
  const top = (docs, q) => rank(q, main(docs)).doc;
  const cmp = es.find((d) => d.id === 'w:tipos-empresa');
  assert.ok(cmp && cmp.a.includes(T.formation.eirl.who.es) && cmp.a.includes(T.formation.srl.who.es));
  assert.strictEqual(top(es, '¿SRL o EIRL?').id, 'w:tipos-empresa');
  assert.strictEqual(top(es, '¿El precio incluye los impuestos?').id, 'p:precio-y-tasas');
  assert.strictEqual(top(en, 'When does the lawyer start working?').id, 'p:cuando-empieza');
});

test('/leo.json goes out lighter and opens to the very same list', () => {
  for (const lang of ['es', 'en', 'de']) {
    const docs = JSON.parse(JSON.stringify(build((o) => (o && typeof o === 'object' ? o[lang] || o.en : o)))), wire = JSON.stringify(pack(docs));
    assert.ok(wire.length < JSON.stringify(docs).length * 0.8, lang);
    assert.deepStrictEqual(openLibrary(JSON.parse(wire)), docs, lang);
  }
});

test("how the site works today: each question gets its own answer, in the firm's pre-hire wording", () => {
  const cases = [
    ['¿puedo subir mis papeles antes de enviar el caso?', 'papeles'], ['¿se puede pagar en dos partes?', 'cuotas'], ['¿cómo creo una cuenta de empresa?', 'empresa'],
    ['¿mi mamá puede ver mi caso?', 'confianza'], ['¿cómo agendo una cita?', 'consulta-agendar'], ['¿puedo cambiar la cita?', 'consulta-cambiar'], ['¿la consulta se descuenta?', 'consulta-descuento'],
    ['¿qué es la biblioteca?', 'biblioteca'], ['¿qué son las cifras oficiales?', 'cifras'], ['¿dónde hay respuestas a preguntas legales?', 'respuestas'], ['¿cuál es el sueldo mínimo?', 'salario-minimo'],
    ['olvidé la contraseña', 'entrar'], ['¿dan comprobante fiscal?', 'factura'], ['¿quién lee lo que escribo aquí?', 'chat-leo'], ['¿cómo retiro mi caso?', 'cancelar'], ['¿cuándo empieza a trabajar el abogado?', 'cuando-empieza'],
  ];
  for (const [q, id] of cases) { const r = rank(q, main(es)); assert.ok(r && r.sure && r.doc.id === 'p:' + id, q + ' → ' + (r && (r.doc.id || r.doc.q))); }
  for (const [q, id] of [['Can my wife see my case?', 'confianza'], ['How do I reschedule my consultation?', 'consulta-cambiar'], ['Can my company have an account?', 'empresa'], ['Is the library free?', 'biblioteca']]) assert.strictEqual(rank(q, main(en)).doc.id, 'p:' + id, q);
  const P = require('../config/leo-process'), qs = P.flatMap((p) => p.q);
  assert.strictEqual(new Set(qs).size, qs.length, 'no question has two answers');
  for (const p of P) {
    for (const l of ['es', 'en', 'de']) assert.ok(p.a[l] && p.a[l].length < 620, p.id + ' ' + l);
    assert.doesNotMatch(p.a.es + p.a.en + p.a.de, /\bsu abogad[oa]|\byour lawyer|\bIhre?n? Anw[aä]lt/i, p.id);
  }
  // the minimum wage is the one of Cifras oficiales
  const large = require('../config/cifras').WAGE.rows[0].dop.toLocaleString('en-US');
  assert.ok(P.find((p) => p.id === 'salario-minimo').a.es.includes(large));
});

test('a client asking inside the case gets how the office works, in German too, and legal questions stay with the lawyer', () => {
  const { replyTo, intentOf } = require('../src/leo-reply');
  const c = { id: 5, status: 'in_progress', quote_accepted_at: 'x', quote_amount: 100, quote_currency: 'DOP', payment_status: 'paid', steps: [], dates: [] };
  const f = { step: { kind: 'wait' }, pay: { state: 'paid' }, missing: [], docs: { items: [] } };
  const say = (t) => (replyTo(c, f, null, t) || {});
  assert.match(say('¿Puede mi hermana ver mi caso?').es, /Solo si usted la invita/);
  assert.match(say('Can I get an invoice?').en, /My payments/);
  assert.match(say('Kann ich meine Beratung verschieben?').de, /andere freie Uhrzeit/);
  for (const q of ['Can I sell the house?', 'Kann ich meinen Chef verklagen?', '¿Puedo vender la casa?']) assert.match(say(q).en, /question for your lawyer/, q);
  assert.strictEqual(replyTo(c, f, null, '¿Firmo el contrato con mi hermana?'), null);
  for (const [q, i] of [['Wann ist es fertig?', 'when'], ['Welche Dokumente brauchen Sie?', 'docs'], ['Wie bezahle ich?', 'pay'], ['Gibt es Neuigkeiten?', 'status'], ['Vielen Dank!', 'thanks'], ['Kann ich mit der Anwältin sprechen?', 'call']]) assert.strictEqual(intentOf(q).intent, i, q);
});
