// Leo's mind: reading feelings, keeping a mood, choosing what to do.
const test = require('node:test');
const assert = require('node:assert');
const { analyze, understand, createMind, REACTIONS, norm, values, describe, calculator, rank } = require('../public/js/leo-mind');

test('leo reads what a person may be feeling', () => {
  const top = (t) => analyze(t).top;
  assert.equal(top('Mi papá falleció el mes pasado y dejó una casa'), 'grief');
  assert.equal(top('Mi esposo me golpea y me amenaza'), 'harm');
  assert.equal(top('Me despidieron ayer y tengo miedo de perder la casa'), 'fear');
  assert.equal(top('No me quieren pagar, es una injusticia'), 'anger');
  assert.equal(top('No sé qué hacer ni por dónde empezar'), 'confusion');
  assert.equal(top('Me da vergüenza, fue mi culpa'), 'shame');
  assert.equal(top('¡Nos casamos en marzo y vamos a comprar nuestra casa!'), 'joy');
  assert.equal(top('Quiero abrir mi propia empresa'), 'dream');
  assert.equal(top('My father passed away and left a house'), 'grief');
  assert.equal(top('I was fired and I am scared'), 'fear');
  assert.equal(top('Necesito un contrato de alquiler'), null);
  // a denial is not the feeling
  assert.equal(top('Nadie falleció, solo quiero un testamento'), null);
  assert.equal(top('No hay violencia, es un divorcio de mutuo acuerdo'), null);
  // a heavy feeling wins over a light one
  assert.equal(top('Nos íbamos a casar pero mi novio falleció'), 'grief');
  // emphasis raises intensity
  assert.ok(analyze('ES URGENTE!!! ME VAN A DESALOJAR').intensity > analyze('me van a desalojar').intensity);
  // writers in distress read as low warmth, good news as high
  assert.ok(analyze('me amenaza y tengo miedo').valence < -0.5);
  assert.ok(analyze('nos casamos').valence > 0.5);
});

test('leo answers a feeling instead of mirroring it, once, and settles afterwards', () => {
  const mind = createMind({ now: 0 });
  const r = mind.read('Mi mamá falleció', 1000);
  assert.equal(r.key, 'feel:grief'); assert.equal(r.expr, 'sorry'); assert.equal(r.line, 'grief');
  assert.equal(mind.read('Mi mamá falleció hace un mes', 2000), null, 'he does not repeat himself');
  assert.equal(mind.look(3000).expr, 'sorry');
  assert.ok(mind.look(3000).v < 0);
  // after the reaction he stays gentle for a while, then returns to himself
  assert.equal(mind.look(12000).expr, 'tender');
  assert.equal(mind.look(10 * 60000).expr, '');
  assert.ok(Math.abs(mind.look(10 * 60000).v - 0.25) < 0.01);
});

test('leo does not flicker or chatter: priorities, cooldowns and a limit on lines', () => {
  const mind = createMind({ now: 0 });
  assert.equal(mind.read('me amenaza', 1000).expr, 'tender');
  assert.equal(mind.event('form:choice', 1500), null, 'a small thing does not interrupt a serious one');
  assert.equal(mind.look(1600).expr, 'tender');
  const up = mind.event('form:upload', 20000); assert.equal(up.expr, 'proud');
  assert.equal(mind.event('form:upload', 21000), null, 'same event inside its cooldown');
  // lines are spaced out; expressions still happen
  const m2 = createMind({ now: 0 });
  assert.equal(m2.event('touch:pet', 1000).line, 'pet');
  assert.equal(m2.event('search:empty', 6000).line, null);
  let lines = 0;
  for (let i = 0; i < 40; i++) { const r = m2.event('page:success', 10000 + i * 8000); if (r && r.line) lines++; }
  assert.ok(lines <= 10, 'at most ten lines on one page');
});

test('the bond only grows, and warmth carries from page to page for a while', () => {
  const mind = createMind({ now: 0 });
  for (let i = 0; i < 5; i++) mind.event('touch:pet', i * 9000);
  const snap = mind.snapshot(50000);
  assert.ok(snap.bond >= 0.14);
  const next = createMind({ now: 60000 }); next.restore(snap, 60000);
  assert.ok(next.look(60000).bond >= 0.14);
  assert.ok(next.look(60000).v > 0.25, 'still warm a moment later');
  const later = createMind({ now: 0 }); later.restore(Object.assign({}, snap, { at: 0 }), 3600000);
  assert.ok(Math.abs(later.look(3600000).v - 0.25) < 0.01, 'an hour later he is himself again');
  assert.ok(later.look(3600000).bond >= 0.14, 'but he has not forgotten');
  for (const k of Object.keys(REACTIONS)) assert.ok(!(REACTIONS[k].bond < 0), `${k} must not lower the bond`);
});

test('leo asks people to stay and finish, but never presses someone who is hurting', () => {
  const mind = createMind({ now: 0 });
  assert.equal(mind.event('leave:unfinished', 1000).expr, 'bye');
  assert.equal(mind.event('nudge:almost', 20000).line, 'nudgeAlmost');
  assert.equal(mind.event('visit:streak', 40000, { n: 3 }).data.n, 3);
  const hurt = createMind({ now: 0 });
  hurt.read('Mi esposo me amenaza y tengo miedo', 1000);
  for (const k of ['nudge:start', 'nudge:continue', 'nudge:almost', 'tab:back', 'visit:unfinished'])
    assert.equal(hurt.event(k, 60000), null, k);
  // and that carries to the next page
  const next = createMind({ now: 70000 }); next.restore(hurt.snapshot(65000), 70000);
  assert.equal(next.event('nudge:start', 200000), null);
});

test('leo understands what a matter is about, what is already told and what is missing', () => {
  let u = understand('Me despidieron de la empresa donde trabajé 8 años');
  assert.equal(u.topic, 'trabajo'); assert.deepEqual(u.known, ['tiempo']); assert.deepEqual(u.missing, ['salario', 'fecha', 'motivo']);
  u = understand('Me despidieron ayer sin motivo después de 8 años, ganaba 45,000 pesos mensuales');
  assert.equal(u.topic, 'trabajo'); assert.ok(u.complete);
  assert.equal(understand('Mi casero no me devuelve el depósito').topic, 'alquiler');
  assert.equal(understand('Quiero divorciarme, tenemos dos hijos').topic, 'familia');
  assert.deepEqual(understand('Quiero divorciarme, tenemos dos hijos').known, ['hijos']);
  assert.equal(understand('Mi padre falleció y dejó una casa en Santiago').topic, 'herencia');
  assert.equal(understand('Un amigo me debe 200,000 pesos y tengo el pagaré').missing.join(), 'tiempo');
  assert.equal(understand('I was fired after three years').topic, 'trabajo');
  assert.equal(understand('I want to start a company with my partner to sell coffee').complete, true);
  assert.equal(understand('Mi esposo me golpea y quiero divorciarme').topic, 'violencia');
  assert.ok(understand('Me notificaron y tengo audiencia el 3 de marzo').deadline);
  assert.equal(understand('Hola, buenas tardes').topic, null);
});

test('leo says the one most useful thing: safety first, then deadlines, then the next missing fact', () => {
  const mind = createMind({ now: 0 });
  assert.equal(mind.advise('Mi esposo me golpea y quiero divorciarme', 10000).line, 'safety');
  const m2 = createMind({ now: 0 });
  assert.equal(m2.advise('Me despidieron y tengo audiencia la semana que viene', 10000).line, 'deadline');
  assert.equal(m2.advise('Me despidieron y tengo audiencia la semana que viene', 12000), null, 'he waits before speaking again');
  assert.equal(m2.advise('Me despidieron y tengo audiencia la semana que viene', 30000).line, 'q_trabajo_tiempo');
  assert.equal(m2.advise('Me despidieron y tengo audiencia la semana que viene, trabajé 8 años', 50000).line, 'q_trabajo_salario');
  assert.equal(m2.advise('Me despidieron y tengo audiencia la semana que viene, trabajé 8 años', 70000).line, 'q_trabajo_fecha', 'he does not repeat a question');
  assert.equal(m2.advise('Me despidieron y tengo audiencia la semana que viene, trabajé 8 años', 90000), null, 'three questions at most');
  const m3 = createMind({ now: 0 });
  assert.equal(m3.advise('Me despidieron ayer sin motivo después de 8 años, ganaba 45,000 pesos mensuales', 10000).line, 'complete');
});

test('leo reads the way people really type: texting shortcuts and misspellings', () => {
  assert.equal(norm('xq me botaron d mi trabago'), 'porque me botaron de mi trabajo');
  assert.equal(understand('mi kasero me kiere desalogar del alkiler').topic, 'alquiler');
  assert.equal(understand('kiero el divorsio').topic, 'familia');
  assert.equal(understand('mi papa fallesio y dejo una erencia').topic, 'herencia');
  assert.equal(analyze('mi papa fallesio').top, 'grief');
  // real words one letter away from a legal word are left alone
  assert.equal(norm('el cheque de la gerencia'), 'el cheque de la gerencia');
  assert.equal(understand('sin embargo todo bien').topic, null);
});

test('leo takes the actual figures out of a story, and only when the words give them', () => {
  const now = new Date(2026, 11, 15, 10).getTime();
  let v = values('Me despidieron ayer después de 8 años, ganaba 45 mil pesos', now);
  assert.deepEqual(v.money, { n: 45000, cur: 'DOP' });
  assert.equal(v.span.days, 2920);
  assert.equal(v.date, '2026-12-14');
  assert.equal(values('Me deben US$2,500 desde el 3 de marzo', now).money.cur, 'USD');
  assert.equal(values('Me deben US$2,500 desde el 3 de marzo', now).date, '2026-03-03');
  assert.equal(values('trabajé desde 2019 y vale 1.5 millones', now).money.n, 1500000);
  assert.equal(values('pasó el 15/11/2026', now).date, '2026-11-15');
  assert.equal(values('hace 2 semanas', now).date, '2026-12-01');
  assert.equal(values('hace 2 semanas', now).span, undefined);          // a date, not a length of time
  assert.deepEqual(values('no sé qué hacer', now), {});
  const u = understand('Me despidieron ayer sin motivo después de 8 años, ganaba 45,000 pesos mensuales', null, now);
  assert.equal(describe(u), 'un asunto de trabajo · 8 años · RD$45,000 · fecha 14/12/2026');
  assert.equal(calculator(u), '/herramientas/prestaciones-laborales?salario=45000&inicio=2018-12-14&fin=2026-12-14&causa=desahucio');
  assert.equal(calculator(understand('Me despidieron ayer', null, now)), null);
});

test('a short reply counts as the answer to what leo asked', () => {
  assert.deepEqual(understand('Quiero divorciarme. no').missing, ['hijos', 'acuerdo', 'tiempo']);
  const u = understand('Quiero divorciarme. no. sí, de acuerdo. 5 años', ['hijos']);
  assert.equal(u.complete, true);
});

test('leo finds the written answer to a general question, or stays quiet', () => {
  const docs = require('../config/faq').flat.map((x) => ({ q: x.q.es, a: x.a.es }));
  assert.match(rank('como pago', docs).doc.q, /pago/i);
  assert.match(rank('cuanto cuesta la consulta?', docs).doc.q, /consulta/i);
  assert.match(rank('vivo fuera del pais, me pueden atender?', docs).doc.q, /fuera/i);
  assert.equal(rank('hola como estas', docs), null);
  assert.equal(rank('me despidieron ayer', docs), null);
  const en = require('../config/faq').flat.map((x) => ({ q: x.q.en, a: x.a.en }));
  assert.match(rank('how do I pay?', en).doc.q, /pay/i);
});
