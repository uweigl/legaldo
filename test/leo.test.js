// Leo's mind: reading feelings, keeping a mood, choosing what to do.
const test = require('node:test');
const assert = require('node:assert');
const { analyze, createMind, REACTIONS } = require('../public/js/leo-mind');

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
  assert.equal(mind.event('leave:unfinished', 1000).expr, 'miss');
  assert.equal(mind.event('nudge:almost', 20000).line, 'nudgeAlmost');
  assert.equal(mind.event('visit:streak', 40000, { n: 3 }).data.n, 3);
  const hurt = createMind({ now: 0 });
  hurt.read('Mi esposo me amenaza y tengo miedo', 1000);
  for (const k of ['leave:intent', 'leave:unfinished', 'nudge:start', 'nudge:continue', 'nudge:almost', 'tab:back', 'visit:unfinished'])
    assert.equal(hurt.event(k, 60000), null, k);
  // and that carries to the next page
  const next = createMind({ now: 70000 }); next.restore(hurt.snapshot(65000), 70000);
  assert.equal(next.event('nudge:start', 200000), null);
});
