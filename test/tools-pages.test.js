// Free tool pages as a search engine sees them: long-tail pages, redirects from old query links, structured data.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'firm-tools-'));
process.env.RATE_LIMIT = 'off';
const { app } = require('../server');

let server, base;
before(async () => { server = app.listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${server.address().port}`; });
after(() => { server.close(); fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true }); });
const get = (p) => fetch(base + p, { redirect: 'manual', headers: { 'accept-language': 'es' } });
const ld = (html) => JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)[1])['@graph'];

test('new calculators answer with sourced figures', async () => {
  const ot = await (await get('/herramientas/horas-extra?salario=30000&horas=72')).text();
  assert.match(ot, /RD\$157\.36/);
  assert.match(ot, /art\. 203/);
  const bo = await (await get('/herramientas/bonificacion?salario=23830&inicio=2024-06-01&cierre=2025-12-31')).text();
  assert.match(bo, /t8-total">RD\$45,000</);
  assert.match(bo, /31\/03\/2026/);
});

test('long-tail pages are indexable, have their own title and sit under their tool in the breadcrumb', async () => {
  const r = await get('/herramientas/prestaciones-laborales/5-anos');
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.match(html, /<h1>¿Cuánto me toca de prestaciones con 5 años de trabajo\?<\/h1>/);
  assert.match(html, /115 días/);
  assert.match(html, /rel="canonical" href="[^"]*\/herramientas\/prestaciones-laborales\/5-anos"/);
  const crumbs = ld(html).find((n) => n['@type'] === 'BreadcrumbList').itemListElement.map((i) => i.name);
  assert.deepEqual(crumbs.slice(2), ['Calculadora de prestaciones laborales', '¿Cuánto me toca de prestaciones con 5 años de trabajo?']);
  // FAQ markup only where the questions are shown: the main tool page, not its long-tail pages
  assert.ok(!ld(html).some((n) => n['@type'] === 'FAQPage'));
  const main = await (await get('/herramientas/prestaciones-laborales')).text();
  const faq = ld(main).find((n) => n['@type'] === 'FAQPage');
  assert.ok(faq && faq.mainEntity.length);
  faq.mainEntity.forEach((q) => assert.ok(main.includes(q.name.replace(/¿/g, '¿')), q.name));
  assert.match(main, /<title>Calculadora de prestaciones laborales \d{4} en RD<\/title>/);
  assert.match(main, /href="\/servicios\/prestaciones-reclamo"/);
});

test('old query links move to the page for that answer; minor country pages stay out of the index', async () => {
  for (const [from, to] of [['/herramientas/requisitos-tramites?tramite=pasaporte', '/herramientas/requisitos-tramites/pasaporte'], ['/herramientas/pension-alimentaria?caso=no-paga&hl=en', '/herramientas/pension-alimentaria/no-paga?hl=en'], ['/herramientas/plazos-para-reclamar?caso=despido', '/herramientas/plazos-para-reclamar/despido'], ['/herramientas/desde-el-exterior?tramite=vender&pais=us', '/herramientas/desde-el-exterior/vender/us']]) {
    const r = await get(from);
    assert.equal(r.status, 301, from);
    assert.equal(new URL(r.headers.get('location'), base).pathname + new URL(r.headers.get('location'), base).search, to);
  }
  assert.match(await (await get('/herramientas/plazos-para-reclamar?caso=despido&fecha=2026-11-01')).text(), /02\/01\/2027/);
  assert.match((await get('/herramientas/desde-el-exterior/vender/de')).headers.get('x-robots-tag'), /noindex/);
  assert.equal((await get('/herramientas/desde-el-exterior/vender/us')).headers.get('x-robots-tag'), null);
  const sitemap = await (await get('/sitemap-guias-es.xml')).text();
  assert.match(sitemap, /\/herramientas\/desde-el-exterior\/vender</);
  assert.match(sitemap, /\/herramientas\/horas-extra</);
  assert.doesNotMatch(sitemap, /desde-el-exterior\/vender\/de</);
});

test('tools say what is wrong or missing instead of showing nothing', async () => {
  const page = async (p) => (await get(p)).text();
  assert.match(await page('/herramientas/plazos-para-reclamar?caso=despido&fecha=99/99/2026'), /No pudimos leer la fecha/);
  assert.match(await page('/herramientas/plazos-para-reclamar?caso=despido&fecha=2999-01-01'), /aún no ha llegado/);
  assert.match(await page('/herramientas/quien-hereda?hijos=0&casado=no&testamento=no'), /href="#padres"/);
  assert.match(await page('/herramientas/quien-hereda?hijos=0&casado=no&testamento=si&padres=uno&hermanos=si'), /se reparten 3\/4/);
  assert.match(await page('/herramientas/salud-empresa?registro=si'), /Faltan preguntas por responder/);
  assert.match(await page('/herramientas/tipo-de-empresa?fin=si&extranjera=no&socios=uno&inversion=si&responsabilidad=si'), /al menos dos accionistas/);
  assert.match(await page('/herramientas/desde-el-exterior/testamento'), /Nadie puede hacer testamento por usted/);
  assert.match(await page('/herramientas/cartas?tipo=prestaciones&nombre=Ana&cedula=1&empresa=X&puesto=Y&fin=2026-12-01&ciudad=Z'), /1 de diciembre de 2026/);
});
