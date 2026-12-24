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

test('a change of mind changes the service, and a correction keeps it', async () => {
  for (const [l, a, b, id] of [['es', 'quiero abrir una empresa', 'olvidalo, primero quiero registrar la marca', 'marca'], ['es', 'quiero divorciarme', 'mejor no, lo que quiero es la pension de mis hijos', 'hijos'],
    ['en', 'i had a car accident', 'forget it, i want to register a trademark', 'marca'], ['en', 'someone owes me money', 'no wait, i owe them', 'deudas'], ['de', 'ich möchte eine Firma gründen', 'eigentlich möchte ich eine Marke eintragen', 'marca']]) {
    const c = open(l); await c.say(a);
    assert.equal((await c.say(b)).services[0], id, b);
    assert.equal(c.send().url, `/empezar?servicio=${id}#description`, b);
  }
  // "I resigned" and "it was urgent" are facts of the same matter: noted, and his question stays
  const c = open('es'); await c.say('me botaron del trabajo'); const held = c.state().pending;
  const r = await c.say('no perdon, en realidad yo renuncie');
  assert.ok(r.text.startsWith('Anotado.') && r.text.endsWith(held.q));
  assert.deepEqual(c.state().pending, held);
  assert.equal(c.state().asked.lastSvc, 'prestaciones-reclamo');
  assert.equal((await c.say('es urgente')).text, 'Anotado. ' + held.q);
});

test('two matters in one message: he asks which first, and the other stays one tap away', async () => {
  const c = open('es');
  let r = await c.say('me botaron y ademas me chocaron el carro');
  assert.deepEqual(r.services, ['prestaciones-reclamo', 'accidente-transito']);
  assert.match(r.text, /¿Con cuál empezamos\?/);
  r = await c.say('el choque');
  assert.deepEqual(r.services, ['accidente-transito']);
  await c.say('ayer'); await c.say('no hay acta'); await c.say('no se');
  assert.equal((await c.tap('Ver el otro asunto')).svc, 'prestaciones-reclamo');
  const e = open('en'); await e.say('i want a divorce and i also need residency');
  assert.deepEqual((await e.say('the residency first')).services, ['residencia-temporal']);
  // one matter told with "and" is not two
  assert.doesNotMatch((await first('es', 'me botaron y no me pagaron')).text, /dos asuntos/);
});

test('danger comes before any service: 911, then the legal side once they are safe', async () => {
  for (const [l, q, ok, id] of [['es', 'mi marido me esta golpeando ahora mismo', 'ya estoy a salvo', 'violencia'], ['es', 'alguien esta intentando entrar a mi casa con un cuchillo', 'ya se fue, que hago', 'querella'], ['de', 'mein Mann schlägt mich gerade', 'ich bin in Sicherheit', 'violencia']]) {
    const c = open(l); let r = await c.say(q);
    assert.deepEqual([r.links, r.services], [['tel:911'], []], q);
    r = await c.say(ok);
    assert.equal(r.services[0], id, ok);
  }
  for (const [l, q] of [['es', 'me quiero morir'], ['en', 'i want to end my life'], ['de', 'ich will nicht mehr leben'], ['es', 'voy a matar a mi vecino']]) {
    const r = await first(l, q);
    assert.deepEqual([r.links, r.services], [['tel:911'], []], q);
  }
  // told afterwards, it is a case
  assert.equal((await first('es', 'me asaltaron anoche con una pistola')).services[0], 'robo-recuperacion');
  assert.equal((await first('es', 'mi esposo me pega y me quiero divorciar')).services[0], 'violencia');
  assert.doesNotMatch((await first('es', 'mi hija de 14 esta embarazada de un hombre de 30')).text, /alegra|Felicidades|buena noticia/);
});

test('money worries, trust and small talk keep the service in hand', async () => {
  const c = open('es'); await c.say('cuanto cuesta un divorcio');
  for (const q of ['es muy caro', 'no tengo esa cantidad']) { const r = await c.say(q); assert.match(r.text, /mitad/, q); assert.ok(r.links.includes('/empezar?servicio=divorcio'), q); }
  for (const q of ['ustedes son estafadores?', 'como se que son abogados de verdad']) assert.ok((await c.say(q)).links.includes('/seguridad'), q);
  assert.equal(c.send().url, '/empezar?servicio=divorcio#description');
  // a law answer in between does not change what the story is about
  const d = open('es'); await d.say('detuvieron a mi hermano anoche'); await d.say('en que carcel esta?');
  assert.match((await d.say('cuanto cuesta')).text, /Familiar arrestado/);
  // "sí" to his offer is the way to start
  const e = open('en'); await e.say('my brother was arrested in santo domingo'); await e.say('he is american');
  assert.ok((await e.say('yes please')).links.includes('/empezar?servicio=familiar-detenido'));
});

test('a greeting is greeted back, and where someone is from does not change the service', async () => {
  const c = open('es');
  assert.match((await c.say('hola leo')).text, /Hola/);
  await c.say('el precio de la residencia');
  const svc = c.state().asked.lastSvc;
  assert.match(svc, /residencia/);
  await c.say('soy cubano');
  assert.equal(c.state().asked.lastSvc, svc);
});

test('severance, time limits and jail for a debt: the written answer that fits their story', async () => {
  // someone who was fired never reads the "No" about resigning
  for (const [l, fired, quit, q] of [['es', 'me botaron del trabajo', 'renuncié a mi trabajo', '¿me tocan prestaciones?'], ['en', 'I was just fired', 'I quit my job', 'do I get severance?'], ['de', 'mir wurde gerade gekündigt', 'ich habe gekündigt', 'Bekomme ich eine Abfindung?']]) {
    let c = open(l); await c.say(fired); let r = await c.say(q);
    assert.match(r.text, /desahucio/, q); assert.doesNotMatch(r.text, /\b(No|Nein)\. /, q);
    assert.ok(r.links.includes('/herramientas/prestaciones-laborales'), q);
    c = open(l); await c.say(quit); r = await c.say(q);
    assert.match(r.text, /^(Si usted renunció: No|If you resigned: No|Wenn Sie selbst gekündigt haben: Nein)\./, q);
  }
  // the two months are said of a job that ended, and of nothing else
  const two = /2 meses|dos meses|2 months|two months|2 Monate|zwei Monate/i;
  for (const [l, q, fired, crash, lease] of [['es', '¿qué plazo tengo?', 'me botaron del trabajo', 'me chocaron el carro', 'mi casero no me devuelve el deposito'], ['en', 'how long do I have to claim?', 'I was just fired', 'I was in a car accident', 'my landlord will not return my deposit'], ['de', 'Welche Frist habe ich?', 'mir wurde gerade gekündigt', 'ich hatte einen Autounfall', 'mein Vermieter gibt mir die Kaution nicht zurück']]) {
    for (const [story, is] of [[fired, true], [crash, false], [lease, false], [null, false]]) {
      const c = open(l); if (story) await c.say(story);
      const r = await c.say(q);
      assert.equal(two.test(r.text), is, `${story}: ${r.text}`);
      assert.ok(r.links.some((u) => u.startsWith(is ? '/leyes/ley-16-92' : '/herramientas/plazos-para-reclamar')), `${story}: ${r.links}`);
    }
  }
  assert.doesNotMatch((await (async () => { const c = open('es'); await c.say('mi casero no me devuelve el deposito'); return c.say('¿qué plazo tengo para demandar?'); })()).text, /laboral/);
  // the Constitution's answer about debts, and the debt's own service
  for (const [l, q] of [['es', '¿me pueden meter preso por deudas?'], ['en', 'can I go to jail for debt?'], ['de', 'Kann ich wegen Schulden ins Gefängnis kommen?']]) {
    const r = await first(l, q);
    assert.ok(r.links.includes('/leyes/constitucion-dominicana'), q); assert.equal(r.services[0], 'deudas', q);
  }
  const c = open('en'); await c.say('I owe the bank money');
  assert.ok((await c.say('can they put me in jail for this?')).links.includes('/leyes/constitucion-dominicana'));
  const d = open('es'); await d.say('mi hermano esta preso');
  assert.ok(!(await d.say('puedo ir preso yo?')).links.includes('/leyes/constitucion-dominicana'));
});

test('a signed-in client is sent to the page that shows it', async () => {
  const cases = [{ id: 7, ref: 'JR-2026-0007', service: 'Divorcio', title: 'Suba el acta', text: '', href: '/portal/casos/7', cta: 'Abrir', wait: false }];
  const c = open('es', '/', cases);
  assert.match((await c.say('como va mi caso?')).shown, /JR-2026-0007/);
  assert.ok((await c.say('ya pague, lo recibieron?')).links.includes('/portal/pagos'));
  assert.ok((await c.say('quiero hablar con mi abogado')).links.includes('/portal/mi-abogado'));
  assert.match((await c.say('cuando es mi audiencia?')).shown, /fechas/);
  assert.ok(!JSON.stringify(c.state().turns).includes('JR-2026-0007'), 'their case is not kept in the browser');
  assert.equal((await c.say('tambien quiero hacer un testamento')).services[0], 'testamento');
});
