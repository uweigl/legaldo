// Finding the right service the way a worried non-lawyer types: everyday phrases, missing accents and typos,
// a calm way out when nothing fits, and the next step in reach on a service page.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'firm-find-'));
process.env.RATE_LIMIT = 'off';
const { app } = require('../server');

let server, base;
before(async () => { server = app.listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${server.address().port}`; });
after(() => { server.close(); fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true }); });
// A new connection each time: the ranking tests keep this process busy for longer than the server holds an idle one
const html = async (p) => (await fetch(base + p, { headers: { connection: 'close' } })).text();

// The matcher the quick search and the service lists share, taken from public/js/app.js and run as the browser would
function matcher() {
  const src = fs.readFileSync(path.join(__dirname, '../public/js/app.js'), 'utf8');
  const block = /window\.ldFind = \(function \(\) \{[\s\S]*?\n\}\)\(\);/.exec(src);
  assert.ok(block, 'window.ldFind is defined in app.js');
  const ctx = { window: {} };
  vm.runInNewContext(block[0], ctx);
  return ctx.window.ldFind;
}

test('the quick search finds services from everyday words, missing accents and typos', async () => {
  const F = matcher();
  const items = await (await fetch(base + '/buscar.json')).json();
  const top = (q, n = 3) => { const r = F.rank(q, items, (it) => ({ t: it.t, b: it.s + ' ' + (it.w || ''), h: it.h })); return r ? r.list.slice(0, n).map((x) => x.x.u) : null; };
  assert.ok(top('me botaron del trabajo').includes('/servicios#prestaciones-reclamo'));
  assert.ok(top('mi esposo no paga la manutención').includes('/servicios#hijos'));
  assert.ok(top('quiero vender mi casa').includes('/servicios#compraventa'));
  assert.ok(top('divorsio', 5).includes('/servicios#divorcio'));
  assert.ok(top('apostiyar un documento', 5).some((u) => /apostill/.test(u)));
  assert.ok(top('mi papa murio', 5).includes('/servicios#sucesion'));
  // Only small words: nothing to search for yet (the dialog keeps its suggestions)
  assert.equal(top('mi de la'), null);
  // Nonsense finds nothing, so the way to a lawyer shows
  assert.equal(top('xyzzy qwerty').length, 0);
});

test('the quick search also reads the laws, the answered questions and the official figures; the menu leads to them', async () => {
  // The law library's half: every question that has a page, every law, the official figures; only when asked for
  const lib = await (await fetch(base + '/buscar.json?parte=leyes')).json(), r0 = await fetch(base + '/buscar.json?parte=leyes&hl=de');
  assert.match(r0.headers.get('vary'), /cookie/i, 'a change of language never shows the other language from the browser’s store');
  const de = await r0.json(), A = require('../src/answers'), leyes = require('../config/leyes');
  assert.equal(lib.filter((x) => x.g === 'r').length, A.list.length);
  assert.equal(lib.filter((x) => x.g === 'l').length, leyes.laws.length);
  assert.ok(lib.every((x) => x.t && x.s && x.u) && de.length === lib.length);
  const idx0 = await (await fetch(base + '/buscar.json')).json(), F = matcher();
  assert.ok(!idx0.some((x) => /^\/(respuestas|cifras)/.test(x.u)), 'the first list, which Leo reads, is as it was');
  const top = (list, q) => F.rank(q, list, (it) => ({ t: it.t, b: it.s + ' ' + (it.k || '') + ' ' + (it.w || ''), h: it.h })).list[0].x.u;
  assert.equal(top(lib, 'salario mínimo'), '/cifras#salario-minimo');
  assert.equal(top(de, 'Mindestlohn'), '/cifras#salario-minimo');
  assert.equal(top(lib, 'ley 16-92'), '/leyes/ley-16-92-codigo-de-trabajo');
  assert.match(top(lib, 'despido embarazada'), /^\/respuestas\/.*embarazada/);
  const page = await (await fetch(base + '/cifras')).text(), nav = page.slice(page.indexOf('<nav id="nav"'), page.indexOf('</nav>', page.indexOf('<nav id="nav"')));
  for (const u of ['/respuestas', '/cifras', '/herramientas', '/guias', '/glosario', '/verificar', '/contacto', '/preguntas']) assert.ok(nav.includes('href="' + u + '"'), u);
  assert.match(nav, /href="\/cifras" aria-current="page"/);
});

test('the service lists search with everyday phrases and show the way to a lawyer when nothing fits', async () => {
  const page = await html('/servicios');
  assert.match(page, /id="cat-q" data-filter-input="#svc-all" data-filter-smart/);
  assert.match(page, /id="prestaciones-reclamo" data-filter-item data-h="[^"]*me botaron/);
  // The search words and phrasings stay out of the page: they come with /buscar.json on first use, once per language
  assert.doesNotMatch(page, /data-keywords=/);
  const r1 = await fetch(base + '/buscar.json'), idx = await r1.json();
  const row = idx.find((x) => x.u === '/servicios#prestaciones-reclamo');
  assert.ok(row && row.w && row.p.length, 'the index carries the search words and phrasings');
  const r2 = await fetch(base + '/buscar.json', { headers: { 'If-None-Match': r1.headers.get('etag') } });
  assert.equal(r2.status, 304);
  const enIdx = await (await fetch(base + '/buscar.json?hl=en')).json();
  assert.equal(enIdx.find((x) => x.u === '/servicios#prestaciones-reclamo').k, 'Service');
  const none = /<div class="search-none" data-filter-none hidden>[\s\S]*?<\/div>\s*<\/div>/.exec(page);
  assert.ok(none, 'a hidden no-results panel');
  assert.match(none[0], /href="\/empezar\?servicio=otro"/);
  assert.match(none[0], /href="\/consulta"/);

  const area = await html('/areas/trabajo');
  assert.match(area, /data-filter-input="#area-svc" data-filter-smart/);
  assert.match(area, /data-h="[^"]*me despidieron/);
  assert.match(area, /class="search-none" data-filter-none hidden/);
  // The intake's service cards: a long price (a percentage with its advance) goes under the name, not beside it
  const intake = await html('/empezar');
  assert.match(intake, /<strong>[^<]+<\/strong><em class="pk-long">30% [^<]+<\/em>/);
  assert.match(intake, /<strong>[^<]+<\/strong><em>RD\$15,000<\/em>/);
  // Reached with a service chosen: the form comes first (the choice on one line, no Leo bubble above it), and nothing asks to choose again
  assert.doesNotMatch(intake, /pk-is-pre/);
  const chosen = await html('/empezar?servicio=srl');
  assert.match(chosen, /class="field pk pk-is-pre"/);
  assert.match(chosen, /value="srl" required checked/);
  assert.doesNotMatch(chosen, /Son tres cosas: elija el servicio/);
  const en = await html('/servicios?hl=en');
  assert.match(en, /You do not need to know what the service is called/);
});

test('a service page says at a glance what you need and keeps the next step in reach', async () => {
  const page = await html('/servicios/divorcio');
  assert.match(page, /<p class="s2-docs"><small>Lo que necesita<\/small><a href="#lo-que-necesita">3 documentos<\/a><\/p>/);
  assert.match(page, /<details class="c2-fold" id="lo-que-necesita" open>/);
  const bar = /<div class="s2-sticky" data-s2-sticky hidden>[\s\S]*?<\/div>/.exec(page);
  assert.ok(bar, 'the phone bar starts hidden');
  assert.match(bar[0], /RD\$80,000/);
  assert.match(bar[0], /href="\/empezar\?servicio=divorcio"/);
  assert.match(page, /class="actions" data-s2-cta/);
  assert.match(page, /data-s2-end/);
  // A percentage fee is not shortened in the bar: the service name stands there instead
  const pct = await html('/servicios/prestaciones-reclamo');
  const bar2 = /<div class="s2-sticky"[\s\S]*?<\/div>/.exec(pct)[0];
  assert.match(bar2, /<b>Reclamación de prestaciones laborales<\/b>/);
  assert.doesNotMatch(bar2, /30%/);
});

test('a service page puts the button before the conditions, keeps the service in every "Empezar", and tells what each fee means', async () => {
  const page = await html('/servicios/divorcio');
  assert.ok(page.indexOf('data-s2-cta') < page.indexOf('class="s2-notes"'));
  assert.ok(!page.includes('href="/empezar"' + ' class="btn') && (page.match(/href="\/empezar\?servicio=divorcio"/g) || []).length >= 5);
  assert.match(page, /¿Cómo y cuándo pago\?/);
  // a recovery fee says what happens to the advance when nothing is recovered
  assert.match(await html('/servicios/prestaciones-reclamo'), /Si no se recupera nada, el anticipo no se devuelve y no hay más honorarios/);
  // a State step that is free says so, instead of "1 cargo, según el caso"
  const rnc = await html('/servicios/rnc');
  assert.match(rnc, /<span class="gov-sum"><strong>Sin costo<\/strong>/);
  // in danger: the emergency lines come before the price
  const v = await html('/servicios/violencia');
  assert.ok(v.indexOf('*212') > 0 && v.indexOf('*212') < v.indexOf('class="s2-facts"'));
});

test('the consultation’s page books a time: no case form, no halves, no document list', async () => {
  const page = await html('/servicios/consulta-inicial');
  assert.match(page, /class="btn btn-large" href="\/consulta"/);
  assert.doesNotMatch(page, /\/empezar\?servicio=consulta-inicial|la mitad \(|id="lo-que-necesita"/);
});

// The catalog and the area pages rank by the words and by Leo's finder together (ldFind.blend)
test('the catalog puts the right service near the top, for a sentence and for one word', () => {
  const F = matcher(), Leo = require('../public/js/leo-find'), { norm } = require('../public/js/leo-mind');
  const services = require('../config/services'), personal = require('../src/personal');
  const items = services.list.map((s) => ({ id: s.id, t: s.name.es, s: s.summary ? s.summary.es : '', u: '/servicios#' + s.id, w: personal.baseKeywords(s), p: personal.phrases(s), h: personal.INTENTS[s.id] || [] }));
  const idx = Leo.build(items, Object.fromEntries(items.map((it) => [it.id, it.p])));
  const ids = (q) => { const r = F.blend(q, F.rank(q, items, (it) => ({ t: it.t, b: it.s + ' ' + it.w + ' ' + it.p.join(' '), h: it.h })), idx.search(norm(q), 60).map((x) => ({ x: x.it, sc: x.sc, near: x.near })), (it) => it.t); return r ? r.list.map((x) => x.x.id) : null; };
  // One word: the plain service first; a word near another in spelling ("embargo") does not come before what it means
  for (const [q, id] of [['divorcio', 'divorcio'], ['contrato', 'contrato'], ['testamento', 'testamento'], ['alquiler', 'alquiler'], ['SRL', 'srl']]) assert.equal(ids(q)[0], id, q);
  assert.ok(ids('embarazada').slice(0, 2).includes('maternidad'));
  assert.ok(!ids('embarazada').some((id) => /embarg/.test(id)));
  assert.equal(ids('xyzzy qwerty').length, 0);
  assert.equal(ids('mi de la'), null);
  // Sentences: every sixth message of the finder's benchmark, right service in the first three (all 321 together: 0.88)
  const gold = require('./fixtures-leo-gold.json').filter((g) => g.lang === 'es').filter((g, i) => i % 6 === 0);
  const ok = gold.filter((g) => ids(g.q).slice(0, 3).some((id) => g.ok.includes(id))).length;
  assert.ok(ok / gold.length >= 0.78, 'top-3 share ' + (ok / gold.length).toFixed(3));
});

test('a search in the catalog has one results list, and an area page leads to the whole catalog', async () => {
  const page = await html('/servicios?hl=de');
  assert.match(page, /data-cat-results hidden[\s\S]*?<select id="cat-area-only"[\s\S]*?<ul class="cat-list"><\/ul>[\s\S]*?data-cat-rest hidden/);
  const area = await html('/areas/familia');
  assert.match(area, /data-search-wide hidden><a class="more" href="\/servicios"/);
  // The State's part stands beside the fee, as in the catalog
  assert.match(area, /class="cat-gov">\+ /);
  // Too few services to need a search box: no box and no link
  assert.doesNotMatch(await html('/areas/planes'), /data-search-wide/);
});

// "Ver los servicios para «…»" in the law library opens /servicios?q=…: app.js is deferred, so it runs before the
// filter (set up on DOMContentLoaded) listens; the search must wait for that event or all 670 services show
test('a link to /servicios?q= searches once the filter is listening', () => {
  const src = require('node:fs').readFileSync(require('node:path').join(__dirname, '../public/js/app.js'), 'utf8');
  const at = src.indexOf("new URLSearchParams(location.search).get('q')");
  const block = src.slice(at, at + 500);
  assert.match(block, /readyState === 'complete'[\s\S]*addEventListener\('DOMContentLoaded', preFind\)/);
});
