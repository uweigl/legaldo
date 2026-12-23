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
  assert.ok((await get('/sitemap.xml')).t.includes('/respuestas/' + it.slug));
  assert.ok((await get('/respuestas.txt')).t.includes(it.a.es));
});

test('an article is quoted only when it is this law’s own', () => {
  const A = require('../src/answers');
  const n = (es) => A.numbers({ a: { es } });
  assert.deepStrictEqual(n('No vale (artículo 233). Lo dice el artículo 40 de la Constitución y los artículos 5 y 6.'), ['233', '5', '6']);
  assert.deepStrictEqual(n('Está en el artículo 12 del Código Civil.'), []);
});

test('official figures: each with its source and date, taken from the fees of the services', async () => {
  const C = require('../config/cifras');
  C.WAGE.rows.forEach((x) => { assert.ok(x.dop > 0 && /^https:\/\/mt\.gob\.do\//.test(x.src.u) && x.since); });
  C.GROUPS.forEach((g) => g.rows.forEach((x) => { assert.ok(x.it.src.u && /^\d{4}-\d{2}/.test(x.checked)); assert.ok(x.it.what.de, x.it.what.es + ': German'); }));
  for (const q of ['', '?hl=en', '?hl=de']) {
    const t = await (await fetch(base + '/cifras' + q)).text();
    ['RD$29,988', 'RD$27,489.60', 'RD$13,000', 'id="plazos"'].forEach((x) => assert.ok(t.includes(x), q + x));
  }
  assert.strictEqual(require('../src/routes/answers').deadlines().length, 12, 'every deadline still finds its question');
  assert.ok((await (await fetch(base + '/cifras.md')).text()).includes('RD$24,633'));
});
