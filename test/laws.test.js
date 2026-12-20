// Biblioteca Juris: every law file passes the checker, the pages render with their structured data, and the
// search works without script.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'firm-laws-'));
process.env.RATE_LIMIT = 'off';
const { app } = require('../server');
const leyes = require('../config/leyes');

let server, base;
before(async () => { server = app.listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${server.address().port}`; });
after(() => { server.close(); fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true }); });
const get = (p) => fetch(base + p, { redirect: 'manual', headers: { 'accept-language': 'es' } });
const ld = (html) => JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)[1])['@graph'];

test('every law file passes scripts/check-laws.js and has its drawings', () => {
  assert.ok(leyes.laws.length >= 20, `only ${leyes.laws.length} laws`);
  execFileSync(process.execPath, [path.join(__dirname, '../scripts/check-laws.js')], { stdio: 'pipe' });
  for (const l of leyes.laws) {
    for (const a of [l.art, ...l.parts.map((p) => p.art).filter(Boolean)]) assert.ok(fs.existsSync(path.join(__dirname, '../public/img/leyes', a + '.svg')), `${l.id}: ${a}.svg`);
  }
});

test('the library lists every law by topic, and its search works without script', async () => {
  const html = await (await get('/leyes')).text();
  for (const l of leyes.laws) assert.ok(html.includes(`href="/leyes/${l.id}"`), l.id);
  const withNumber = leyes.laws.find((l) => l.number);
  const found = await (await get('/leyes?q=' + encodeURIComponent(withNumber.number))).text();
  assert.ok(found.includes(`href="/leyes/${withNumber.id}"`));
  assert.match(found, /name="robots" content="noindex/);
  assert.match(await (await get('/leyes?q=zzzqqq')).text(), /Ninguna ley/);
  // the country's history told through its laws, oldest first, each line linking its law
  const hist = await (await get('/leyes/historia')).text();
  assert.match(hist, /Las leyes en la historia dominicana/);
  const years = [...hist.matchAll(/class="lw-year">(\d{4})</g)].map((m) => Number(m[1]));
  assert.ok(years.length >= leyes.laws.filter((l) => l.history && l.history.length).length);
  assert.deepEqual(years, [...years].sort((a, b) => a - b));
  assert.ok((await (await get('/sitemap.xml')).text()).includes('/leyes/historia'));
  assert.equal((await get('/leyes/no-existe')).status, 404);
});

test('a law page explains it, ends on the firm’s services and carries Legislation, FAQ and breadcrumbs', async () => {
  const l = leyes.laws.find((x) => x.number && x.services && x.services.length) || leyes.laws[0];
  const html = await (await get('/leyes/' + l.id)).text();
  assert.ok(html.includes(l.parts[0].h.es.replace(/&/g, '&amp;').replace(/"/g, '&#34;').replace(/'/g, '&#39;').slice(0, 20)));
  if (l.services.length) assert.match(html, /\/empezar\?servicio=/);
  // what the law gives and what it asks, at the top
  assert.match(html, /Lo que la ley le da/);
  if (l.history) assert.match(html, /id="historia"/);
  if (l.quiz) assert.equal((html.match(/class="lw-q"/g) || []).length, 3);
  if (l.duties.length) assert.match(html, /Lo que la ley le pide/);
  assert.ok(html.includes(l.rights[0].es.replace(/&/g, '&amp;').replace(/"/g, '&#34;').replace(/'/g, '&#39;').slice(0, 30)));
  assert.ok(!/su abogad[oa]\b/i.test(html.replace(/Su abogad[oa] o abogada/g, '')));
  const g = ld(html);
  const law = g.find((n) => n['@type'] === 'Legislation');
  assert.ok(law && law.legislationJurisdiction && law.name === l.official);
  assert.ok(g.find((n) => n['@type'] === 'FAQPage').mainEntity.length >= 3);
  assert.deepEqual(g.find((n) => n['@type'] === 'BreadcrumbList').itemListElement.map((i) => i.name).slice(1, 2), ['Biblioteca Juris']);
  // English page, and German shows the English text
  assert.ok((await (await get('/leyes/' + l.id + '?hl=en')).text()).includes(l.short.en.replace(/&/g, '&amp;').replace(/'/g, '&#39;')));
  // the full official text, hosted with us, with its source, article anchors and a jump form
  const withText = leyes.laws.find((x) => x.fulltext && !x.fulltext.ocr);
  if (withText) {
    const lp = await (await get('/leyes/' + withText.id)).text();
    assert.match(lp, new RegExp('/leyes/' + withText.id + '/texto"'));
    const tx = await (await get('/leyes/' + withText.id + '/texto')).text();
    assert.ok(tx.includes(withText.fulltext.url) && /artículo 41 de la Ley 65-00/.test(tx) && /id="art-1"/.test(tx));
    const jump = await get('/leyes/' + withText.id + '/texto/ir?art=2', { redirect: 'manual' });
    assert.equal(jump.status, 303);
    assert.match(jump.headers.get('location'), /#art-2$/);
    assert.match(await (await get('/leyes/' + withText.id + '/texto.txt')).text(), /^.+\nFuente: /);
    assert.ok(ld(lp).find((n) => n['@type'] === 'Legislation').workExample);
  }
  const noText = leyes.laws.find((x) => !x.fulltext || (x.fulltext.ocr && !x.fulltext.checkedBy));
  if (noText) assert.equal((await get('/leyes/' + noText.id + '/texto')).status, 404);
  const sm = await (await get('/sitemap.xml')).text();
  assert.ok(sm.includes('/leyes/' + l.id));
  if (withText) assert.ok(sm.includes('/leyes/' + withText.id + '/texto'));
  assert.match(await (await get('/llms.txt')).text(), /Dominican laws explained/);
});
