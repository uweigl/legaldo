// One page per question (/respuestas) and the official figures (/cifras): src/answers.js, config/cifras.js
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'firm-answers-'));
process.env.RATE_LIMIT = 'off';
process.env.LANGS = 'es,en,de';
const { app } = require('../server');
let server, base;
before(async () => { server = app.listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${server.address().port}`; });
after(() => { server.close(); fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true }); });

test('every question of a law in force has its own page, with its answer, its law, its source and its structured data', async () => {
  const A = require('../src/answers'), leyes = require('../config/leyes');
  const want = leyes.laws.filter((l) => l.status.code !== 'derogada').reduce((n, l) => n + l.faq.length, 0);
  assert.strictEqual(A.list.length, want);
  assert.strictEqual(new Set(A.list.map((x) => x.slug)).size, want, 'one address each');
  A.list.forEach((x) => assert.match(x.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/));
  const it = A.bySlug['me-pueden-botar-del-trabajo-si-estoy-embarazada'];
  const get = async (p) => { const r = await fetch(base + p, { redirect: 'manual', headers: { 'accept-language': 'es' } }); return { r, t: await r.text() }; };
  const { r, t } = await get('/respuestas/' + it.slug);
  assert.strictEqual(r.status, 200);
  assert.match(r.headers.get('link') || '', /\.md>; rel="alternate"/);
  assert.ok(t.includes('Todo despido por el hecho del embarazo es nulo'), 'the article, word for word');
  assert.ok(t.includes('/leyes/ley-16-92-codigo-de-trabajo/texto#art-233'));
  assert.match(t, /"@type":"FAQPage"/); assert.match(t, /"citation":\[/);
  const md = await get(`/respuestas/${it.slug}.md?hl=en`);
  assert.strictEqual(md.r.status, 200); assert.match(md.t, /^# Can I be fired/);
  const old = await get('/respuestas/me-pueden-botar-si-estoy-embarazada');
  assert.strictEqual(old.r.status, 301); assert.strictEqual(old.r.headers.get('location'), '/respuestas/' + it.slug);
  assert.strictEqual((await get('/respuestas/algo-que-nadie-pregunta')).r.status, 404);
  const hub = (await get('/respuestas')).t;
  A.list.forEach((x) => assert.ok(hub.includes(`href="/respuestas/${x.slug}"`), x.slug));
  assert.ok((await get('/sitemap-respuestas-es.xml')).t.includes('/respuestas/' + it.slug));
  assert.ok((await get('/respuestas.txt')).t.includes(it.a.es));
});

test('an article is quoted only when it is this law’s own', () => {
  const A = require('../src/answers');
  const n = (es) => A.numbers({ a: { es } });
  assert.deepStrictEqual(n('No vale (artículo 233). Lo dice el artículo 40 de la Constitución y los artículos 5 y 6.'), ['233', '5', '6']);
  assert.deepStrictEqual(n('Está en el artículo 12 del Código Civil.'), []);
  assert.deepStrictEqual(A.numbers({ law: { number: '150-14' }, a: { es: 'Lo dice el artículo 33 de la Ley 150-14, no el artículo 8 de la Ley 5-07 ni el artículo 369-6.' } }), ['33']);
});

test('the article shown has its body, not only its title, and never a wording a later law changed', () => {
  const A = require('../src/answers'), laws = require('../src/routes/laws');
  let shown = 0;
  for (const it of A.list) for (const a of A.articles(it, laws.fullText(it.law))) { shown++; assert.ok(a.paras.length && a.t.length > 60, it.slug + ' ' + a.n + ': ' + a.t); assert.ok(!/PROMULGO/.test(a.t), it.slug); }
  assert.ok(shown > 380, String(shown));
  const law = { number: '1-00' }, body = ['Artículo 5.- El impuesto es de uno por ciento.'];
  assert.strictEqual(A.outdated(law, { es: 'Desde la Ley 30-26, el impuesto es de dos por ciento.' }, body), true);
  assert.strictEqual(A.outdated(law, { es: 'El impuesto es de uno por ciento.' }, body), false);
});

test('what was chosen for a question exists: its address, its article, its service', () => {
  const A = require('../src/answers'), laws = require('../src/routes/laws'), P = require('../config/respuestas'), { byId } = require('../config/services');
  const gone = Object.keys(P).filter((s) => !A.bySlug[s]);
  assert.ok(gone.length < 25, 'config/respuestas.js: questions reworded since: ' + gone.join(', '));
  for (const [s, x] of Object.entries(P)) {
    if (x.svc) assert.ok(byId[x.svc], s + ': ' + x.svc);
    if (x.part && A.bySlug[s]) assert.ok(A.bySlug[s].law.parts.some((p) => p.h.es.startsWith(x.part)), s + ': ' + x.part);
    const it = A.bySlug[s], text = it && x.art && laws.fullText(it.law);
    if (text) x.art.forEach((n) => assert.ok(A.showable(it.law, text, n), `${s}: article ${n}`));
  }
  const id = (s) => A.serviceIds(A.bySlug[s])[0];
  assert.strictEqual(id('un-testamento-escrito-a-mano-es-valido'), 'testamento');
  assert.strictEqual(id('que-significa-que-la-uasd-sea-autonoma'), undefined);
});

test('the hub: a filter that works as you type, folds by topic, and a search without script', async () => {
  const get = async (p) => (await fetch(base + p, { headers: { 'accept-language': 'es' } })).text();
  const t = await get('/respuestas');
  assert.match(t, /data-filter-input="#an-all"/); assert.match(t, /<details class="fold an-topic" id="trabajo" data-filter-group>/);
  const f = await get('/respuestas?q=' + encodeURIComponent('me botaron embarazada'));
  assert.match(f, /noindex/); assert.ok(f.indexOf('me-pueden-botar-del-trabajo-si-estoy-embarazada') < f.indexOf('id="an-all"'));
  assert.ok(!(await get('/respuestas?q=%3Cscript%3Ex')).includes('<script>x'));
});

test('official figures: each with its source and date, taken from the fees of the services', async () => {
  const C = require('../config/cifras');
  C.WAGE.rows.forEach((x) => { assert.ok(x.dop > 0 && /^https:\/\/mt\.gob\.do\//.test(x.src.u) && x.since); });
  C.GROUPS.forEach((g) => g.rows.forEach((x) => { assert.ok(x.it.src.u && /^\d{4}-\d{2}/.test(x.checked)); assert.ok(x.it.what.de, x.it.what.es + ': German'); }));
  for (const q of ['', '?hl=en', '?hl=de']) {
    const t = await (await fetch(base + '/cifras' + q)).text();
    ['RD$29,988', 'RD$27,489.60', 'RD$13,000', 'id="plazos"'].forEach((x) => assert.ok(t.includes(x), q + x));
  }
  assert.strictEqual(require('../src/routes/answers').deadlines().length, C.PLAZOS.length, 'every deadline still finds its question');
  assert.strictEqual(require('../src/routes/answers').legal().length, C.LEY.length);
  const taxes = require('../src/routes/answers').taxes();
  assert.strictEqual(taxes.length, C.IMPUESTOS.length);
  taxes.forEach((x) => assert.ok(x.it.law.sources.some((s) => /^https:\/\/(www\.)?dgii\.gov\.do\//.test(s.url)), x.what.es + ': DGII source'));
  // The short of it says the same number as the answer it stands for
  const said = { 2: /\b(?:2|dos)\b/i, 60: /\b60\b|sesenta/i, 1: /\bun\b/i, 20: /\b20\b|veinte/i, 30: /\b30\b|treinta/i, 15: /\b15\b/, 5: /\b5\b|cinco/i };
  for (const x of [...require('../src/routes/answers').deadlines(), ...require('../src/routes/answers').legal(), ...taxes]) for (const n of x.short.es.match(/\d[\d,.]*\d|\d/g) || []) assert.match(x.it.a.es, said[n] || new RegExp('(?:^|\\D)' + n.replace(/[.,]/g, '\\$&') + '(?!\\d)'), x.what.es);
  
  assert.ok((await (await fetch(base + '/cifras.md')).text()).includes('RD$24,633'));
});
