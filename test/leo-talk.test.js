// The conversation itself, turn by turn: the real scripts of the chat run against the running site (leo-chat.js).
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'firm-talk-'));
process.env.RATE_LIMIT = 'off';
process.env.LANGS = 'es,en,de';
const { app } = require('../server');

let server, open;
before(async () => {
  server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  open = require('./leo-chat')(`http://127.0.0.1:${server.address().port}`);
});
after(() => { server.close(); server.closeAllConnections(); fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true }); });

const first = async (lang, text) => (await open(lang).say(text));

test('a greeting in front of a message is not the message; alone, it is answered', async () => {
  for (const [l, q, id] of [['es', 'hola, me botaron del trabajo', 'prestaciones-reclamo'], ['es', 'hola quiero divorciarme', 'divorcio'], ['en', 'hello, i got fired', 'prestaciones-reclamo'],
    ['en', 'hi, i want to buy a condo in punta cana', 'compra-extranjeros'], ['de', 'Hallo, ich möchte eine Wohnung kaufen', 'compra-extranjeros'], ['es', 'Buenos días Leo, ¿cómo está? Me botaron', 'prestaciones-reclamo']])
    assert.equal((await first(l, q)).services[0], id, q);
  for (const [l, q] of [['es', 'hola'], ['es', 'hola leo, como esta?'], ['en', 'good morning'], ['de', 'Hallo']]) {
    const r = await first(l, q);
    assert.deepEqual([r.services, r.links], [[], []], q);
    assert.match(r.text, /^¡Hola!|^Hello!|^Hallo!/, q);
  }
  const c = open('es');
  await c.say('hola, me botaron del trabajo');
  assert.deepEqual(c.state().brief, ['hola, me botaron del trabajo'], 'the lawyer reads it as written');
});

test('while he waits for an answer, a question, a money worry and "let us start" are not taken as that answer', async () => {
  for (const [l, story, question, money, start] of [['es', 'me botaron', 'y cuanto me toca', 'no tengo dinero ahora', 'ok como empieso'],
    ['en', 'i got fired', 'how long does it take', 'i have no money', 'ok lets do it'], ['de', 'mir wurde gekündigt', 'wie lange dauert das', 'ich habe kein Geld', 'ok ich möchte anfangen']]) {
    const c = open(l);
    await c.say(story);
    const held = c.state().pending, brief = c.state().brief;
    assert.ok(held && held.q, story);
    let r = await c.say(question);
    assert.ok(r.services.includes('prestaciones-reclamo'), question);
    assert.ok(r.text.endsWith(held.q), 'he asks his question again after ' + question);
    r = await c.say(money);
    assert.match(r.text, /pagar la mitad|pay half|die Hälfte/, money);
    assert.ok(r.text.endsWith(held.q), money);
    r = await c.say(start);
    assert.ok(r.links.includes('/empezar?servicio=prestaciones-reclamo'), start);
    assert.deepEqual(c.state().brief, brief, 'none of it is kept as an answer');
    assert.deepEqual(c.state().pending, held);
    // the real answer still is
    await c.say(l === 'es' ? 'el 3 de noviembre' : l === 'en' ? 'november 3' : 'am 3. November');
    assert.equal(c.state().brief.length, brief.length + 1);
  }
  const c = open('es');
  await c.say('me botaron');
  assert.doesNotMatch((await c.say('me pueden deportar?')).text, /deporte/);
});

test('a debt they cannot pay is their case, not a question about our price', async () => {
  assert.equal((await first('es', 'no puedo pagar la tarjeta')).services[0], 'deudas');
});

test('the service he found goes along to the intake form', async () => {
  const c = open('es');
  await c.say('mi papa murio y dejo una casa');
  assert.deepEqual(c.send(), { url: '/empezar?servicio=sucesion#description', draft: 'mi papa murio y dejo una casa' });
  const none = open('es');
  await none.say('tengo un problema');
  assert.equal(none.send().url, '/empezar#description');
  for (const [l, q, go] of [['en', 'i want to buy a house in the dominican republic', 'how do i start'], ['de', 'Ich will in die Dominikanische Republik auswandern', 'wie fange ich an']]) {
    const d = open(l), s = (await d.say(q)).services[0];
    assert.equal((await d.say(go)).links[0], '/empezar?servicio=' + s, go);
  }
});

test('when a message does not say what it is about, he asks one short question and names no service', async () => {
  for (const [l, q] of [['es', 'tengo un problema'], ['es', 'algo legal'], ['es', 'es urgente'], ['en', 'ok lets do it'], ['en', 'ok lets start'], ['en', 'i have a legal problem'], ['de', 'ich habe ein Problem']]) {
    const r = await first(l, q);
    assert.deepEqual(r.services, [], q);
    assert.match(r.text, /^¿Es de trabajo, familia|^Is it about work, family|^Geht es um Arbeit, Familie/, q);
  }
  const c = open('es');
  await c.say('tengo un problema');
  assert.match((await c.say('trabajo')).text, /^Cuénteme un poco más/);
  assert.equal((await c.say('no me pagaron')).services[0], 'salarios-atrasados');
});

test('common sentences reach their service, and it leads', async () => {
  for (const [l, q, id] of [['en', 'i want to buy a house in the dominican republic', 'compra-extranjeros'], ['en', 'im buying a condo from a developer, is it safe', 'compra-extranjeros'],
    ['de', 'Ich will in die Dominikanische Republik auswandern', 'relocalizacion'], ['de', 'auswandern', 'relocalizacion'], ['de', 'ich bin Rentner', 'residencia-inversion'], ['de', 'Rentner Aufenthalt', 'residencia-inversion'],
    ['es', 'se metio en mi solar', 'invasion'], ['es', 'me quieren kitar la gasa por deuda del banco', 'ejecucion-hipotecaria']])
    assert.equal((await first(l, q)).services[0], id, q);
  // still their own services
  assert.ok((await first('en', 'I want to buy a house at a court auction')).services.includes('subasta-judicial'));
  assert.ok((await first('en', 'As a retired American living in Sosua, do I pay Dominican tax on my pension?')).services.includes('impuestos-pensionados'));
  for (const [l, q] of [['es', 'mi dinero esta seguro con ustedes?'], ['en', 'is my money safe with you'], ['de', 'ist mein Geld bei Ihnen sicher']]) {
    const r = await first(l, q);
    assert.deepEqual(r.services, [], q);
    assert.ok(r.links.includes('/seguridad'), q);
  }
});

test('English: expats, Dominicans abroad, buyers and tourists reach their own service, and it leads', async () => {
  for (const [q, id] of [['i bought a used jeep and the engine died after a week', 'vehiculo-defectuoso'], ['my mother died on vacation in bavaro, how do we bring her home', 'repatriacion-restos'],
    ['do i pay tax in dr on the rent from my apartment if i live in boston', 'impuestos-diaspora'], ['i worked 10 years in dr and 20 in spain, where do i collect my pension', 'convenio-seguridad-social'],
    ['i got divorced in new york, need it to be valid in santo domingo', 'exequatur'], ['i want to cancel the power of attorney i gave my uncle', 'revocacion-poder'], ['can i get a mortgage in the dr as a foreigner', 'prestamo-hipotecario'],
    ['a motorbike hit me and took off', 'accidente-sin-seguro'], ['i cant pay my credit cards anymore', 'deudas'], ['how much child support do i have to pay for two kids', 'hijos'],
    // and the plain cases beside them stay where they were
    ['i need a power of attorney', 'poder'], ['i want to make a will', 'testamento'], ['what documents do i need for a divorce', 'divorcio'], ['i want to buy a villa in las terrenas', 'compra-extranjeros'], ['my wife hits me', 'violencia'], ['my father died and left a house', 'sucesion']])
    assert.equal((await first('en', q)).services[0], id, q);
  assert.doesNotMatch((await first('en', 'a motorbike hit me and took off')).text, /911/);
  for (const m of ['in the car he hit me', 'my husband is a taxi driver and hit me', 'we were in the car and my boyfriend hit me', 'my husband hit me'])
    assert.match((await first('en', m)).text, /911/, m);   // a person hit them: the emergency line stays
  assert.match((await first('en', 'how can i pay you')).text, /bank transfer/i);
});

test('a phone or a court date in a story is not a request to call us', async () => {
  for (const [q, id] of [['me robaron el telefono', 'robo-recuperacion'], ['me llego una cita del tribunal', 'defensa-demanda'], ['me amenazan de muerte por whatsapp', 'amenazas-acoso']])
    assert.equal((await first('es', q)).services[0], id, q);
  for (const [l, q] of [['es', 'quiero una cita'], ['es', 'cita'], ['en', 'whats your phone number'], ['en', 'i want to book a call']])
    assert.ok((await first(l, q)).links.includes('/consulta'), q);
});

test('every option can be tapped all the way: area, situation, its service, his questions, the way to a lawyer', async () => {
  const O = require('../public/js/leo-options');
  for (const [i, l] of ['es', 'en', 'de'].entries()) {
    const c = open(l), label = (o) => o.map((x) => x.textContent);
    assert.deepEqual(label(c.options()).slice(0, O.AREAS.length), O.AREAS.map((a) => a.t[i]), l);
    for (const a of O.AREAS) for (const s of a.in) {
      if (l !== 'es' && s !== a.in[0]) continue;
      const k = open(l);
      await k.tap(a.t[i]);
      if (a.in.indexOf(s) >= O.FIRST) await k.tap('Más situaciones');
      let r = await k.tap(s.t[i]);
      assert.equal(r.svc, s.sv, s.t[i]);
      assert.deepEqual(r.state.brief, [s.t[i]], 'the lawyer reads what they tapped');
      let n = 0;
      while (r.state.pending) {
        const p = r.state.pending; assert.ok(++n <= 4, s.t[i]);
        r = await k.tap(label(k.options())[0]);
        assert.notDeepEqual(r.state.pending, p, s.t[i] + ': ' + p.q);
        assert.equal(r.svc, s.sv, s.t[i] + ' keeps its service');
      }
      assert.ok(label(k.options()).length >= 3, s.t[i]);
      assert.equal(k.send().url, '/empezar?servicio=' + s.sv + '#description');
    }
  }
});

test('who cannot explain it taps too, and "not that service" brings the questions of the new one', async () => {
  const O = require('../public/js/leo-options');
  for (const [i, l] of ['es', 'en', 'de'].entries()) {
    const c = open(l);
    await c.tap(['No sé cómo explicarlo', 'I do not know how to put it', 'Ich weiß nicht, wie ich es sagen soll'][i]);
    assert.equal((await c.tap(O.sit('cobro').t[i])).svc, 'cobro');
  }
  const c = open('es');
  await c.tap('Trabajo'); await c.tap('Me despidieron'); await c.tap('No es ese servicio');
  const r = await c.tap('Tuve un accidente en el trabajo');
  assert.equal(r.svc, 'accidente-trabajo'); assert.equal(r.state.pending.topic, 'accidente');
});

test('a tapped estimate, "not that service", a question in between, and a new matter', async () => {
  const c = open('es');
  await c.tap('Trabajo'); await c.tap('Me despidieron');
  await c.tap('Hace 1 mes'); await c.tap('2 años');
  const r = await c.tap('Unos RD$30,000');
  assert.match(r.text, /estimado de sus prestaciones/);
  assert.ok(r.state.turns.some((t) => (t.links || []).some((x) => /salario=30000/.test(x.u))));
  let n = await c.tap('No es ese servicio');
  assert.match(n.text, /¿Es alguno de estos\?/);
  const other = c.options()[0].textContent;
  n = await c.tap(other);
  assert.notEqual(n.svc, 'prestaciones-reclamo'); assert.ok(n.svc);
  await c.tap(c.options().map((x) => x.textContent).includes('Es otra cosa') ? 'Es otra cosa' : 'No es ese servicio');
  const d = open('es');
  await d.say('me botaron del trabajo');
  assert.ok(d.options().some((x) => x.textContent === 'Ayer'));
  const held = d.state().pending;
  await d.say('¿cuánto cuesta?');
  assert.deepEqual(d.state().pending, held);
  assert.ok(d.options().some((x) => x.textContent === 'Ayer'), 'the answers to his question come back with it');
  // on a service's page the first options are about that service
  const s = open('es', '/servicios/divorcio');
  assert.equal(s.options()[0].textContent, '¿Cuánto cuesta?');
  assert.ok((await s.tap('¿Qué documentos necesito?')).text);
  assert.equal(s.state().asked.lastSvc, 'divorcio');
  // the state of a case is behind the sign-in
  assert.ok((await open('es').say('¿cómo va mi caso?')).links.includes('/ingresar'));
});

test('German, turn by turn: the follow-up questions stay with the service he found', async () => {
  const c = open('de');
  assert.equal((await c.say('Grüezi, ich möchte eine Wohnung in Sosua kaufen')).services[0], 'compra-extranjeros');
  for (const q of ['Was kostet mich das?', 'Wie lange geht das ungefähr?', 'Welche Papiere braucht ihr von mir?', 'Kann ich das in Raten zahlen?', 'Wie geht es jetzt weiter?']) assert.equal((await c.say(q)).services[0], 'compra-extranjeros', q);
  assert.ok((await c.say('Gut, dann legen wir los')).links.includes('/empezar?servicio=compra-extranjeros'));
  const d = open('de');
  await d.say('ich wurde gekündigt');
  await d.say('vorgestern');
  assert.match((await d.say('drei Jahre')).text, /verdient/);
  assert.match((await d.say('35000 Pesos im Monat')).links.join(' '), /salario=35000/);
  const e = open('de');
  await e.say('ich hab ein Problem');
  assert.deepEqual((await e.say('mit meinem Vermieter')).services, []);
  assert.equal((await e.say('er gibt mir die Kaution nicht zurück')).services[0], 'inquilino');
  assert.equal((await open('de').say('Kann ich einen Termin ausmachen?')).links[0], '/consulta');
});
