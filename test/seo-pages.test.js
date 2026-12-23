// Public pages as a search engine sees them: language versions reachable by links, sitemap alternates,
// service, guide and template pages that lead to a published fee.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'firm-seo-'));
process.env.RATE_LIMIT = 'off';
const { app } = require('../server');

let server, base;
before(async () => { server = app.listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${server.address().port}`; });
after(() => { server.close(); fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true }); });
const get = (p) => fetch(base + p, { redirect: 'manual' });
const ld = (html) => JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)[1])['@graph'];
const hrefs = (html) => [...html.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)].map((m) => m[1].replace(/&amp;/g, '&'));

test('an English page asked for with ?hl=en keeps hl=en on its links to public pages', async () => {
  const html = await (await get('/servicios/srl?hl=en')).text();
  assert.match(html, /<html lang="en"/);
  const links = hrefs(html).filter((h) => h.startsWith('/'));
  assert.ok(links.includes('/servicios?hl=en'));
  assert.ok(links.includes('/empezar?servicio=srl&hl=en'));
  assert.ok(links.some((h) => /^\/glosario\?hl=en#/.test(h)));
  // Private areas, the language switch and files are left alone.
  for (const h of links.filter((x) => /^\/(portal|admin|lang|ingresar|registro|css|img|js)\b/.test(x))) assert.ok(!/hl=/.test(h), h);
  // Every public link keeps the language, and none gets it twice.
  for (const h of links.filter((x) => !/^\/(portal|admin|lang|ingresar|registro|css|img|js|documentos|salir)\b/.test(x) && !/\.[a-z0-9]+(\?|$)/i.test(x))) {
    assert.match(h, /[?&]hl=en(#|$)/, h);
    assert.equal((h.match(/hl=/g) || []).length, 1, h);
  }
  // The Spanish page is not touched.
  const es = await (await get('/servicios/srl')).text();
  assert.ok(!hrefs(es).some((h) => /hl=/.test(h)));
});

test('the sitemap names the same Spanish address the page declares as its alternate', async () => {
  const xml = await (await get('/sitemap.xml')).text();
  assert.ok(!/hl=es/.test(xml));
  const entry = /<url>\s*<loc>([^<]*\/servicios\/srl)<\/loc>([\s\S]*?)<\/url>/.exec(xml);
  assert.ok(entry);
  assert.match(entry[2], new RegExp(`hreflang="es" href="${entry[1]}"`));
  assert.match(entry[2], new RegExp(`hreflang="en" href="${entry[1]}\\?hl=en"`));
  const page = await (await get('/servicios/srl')).text();
  assert.match(page, /<link rel="alternate" hreflang="es" href="[^"]*\/servicios\/srl">/);
});

test('a service page marks up the questions it shows and links the free tools that lead to it', async () => {
  const html = await (await get('/servicios/prestaciones-reclamo')).text();
  const faq = ld(html).find((n) => n['@type'] === 'FAQPage');
  assert.ok(faq && faq.mainEntity.length >= 3);
  for (const q of faq.mainEntity) {
    assert.ok(html.includes(`<summary>${q.name}</summary>`), q.name);
    assert.ok(html.includes(q.acceptedAnswer.text), q.acceptedAnswer.text);
  }
  assert.match(html, /href="\/herramientas\/prestaciones-laborales"/);
  const srl = await (await get('/servicios/srl')).text();
  assert.match(srl, /¿Cuánto cuesta el servicio de constitución de SRL\?/);
  assert.match(srl, /href="\/herramientas\/tipo-de-empresa"/);
});

test('a guide shows the fee of its service, its free tools and its glossary terms', async () => {
  const services = require('../config/services');
  const html = await (await get('/guias/constituir-srl')).text();
  assert.ok(html.includes(`RD$${new Intl.NumberFormat('en-US').format(services.byId.srl.price.dop)}`));
  assert.match(html, /href="\/herramientas\/tipo-de-empresa"/);
  assert.match(html, /href="\/glosario#SRL"/);
  // A guide that names its own tools keeps them.
  assert.match(await (await get('/guias/prestaciones-por-despido')).text(), /href="\/herramientas\/prestaciones-laborales"/);
});

test('a published template page has one h1 and a title of its own', async () => {
  require('../src/templates').saveState('politica-privacidad', { published: true, body: null }, null);
  const html = await (await get('/plantillas/politica-privacidad')).text();
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
  assert.match(html, /<title>Modelo de política de privacidad/);
  assert.match(html, /class="paper-title"/);
  const site = await (await get('/privacidad')).text();
  assert.notEqual(/<title>([^<]*)/.exec(site)[1], /<title>([^<]*)/.exec(html)[1]);
  assert.match(await (await get('/plantillas/politica-privacidad?hl=en')).text(), /<title>[^<]*template/i);
});

test('a service merged into another sends its old address to the one kept, which alone is in the sitemap', async () => {
  const res = await fetch(base + '/servicios/conductores-plataformas', { redirect: 'manual' });
  assert.equal(res.status, 301);
  assert.match(res.headers.get('location'), /\/servicios\/trabajo-plataformas$/);
  const xml = await (await get('/sitemap.xml')).text();
  assert.ok(!xml.includes('/servicios/conductores-plataformas<'));
  assert.ok(xml.includes('/servicios/trabajo-plataformas<'));
});

test('pointing at a service on /servicios, Leo tells its fee, time and the first documents', async () => {
  const html = await (await get('/servicios')).text();
  const say = (id) => new RegExp(`id="${id}"[^>]*data-svc-say="([^"]*)"`).exec(html)[1].replace(/&#39;/g, "'").replace(/&amp;/g, '&');
  const srl = say('srl');
  assert.match(srl, /RD\$50,000/);
  assert.match(srl, /Tiempo: /);
  assert.match(srl, /Le pediremos: /);
  // A share of what is recovered says what is paid to start
  assert.match(say('prestaciones-reclamo'), /30% .*RD\$35,000/);
});

test('the home and service pages promise a licensed lawyer on each case, and a placeholder bar number is never shown', async () => {
  const firm = require('../config/firm');
  for (const p of ['/', '/servicios/srl']) {
    const html = await (await get(p)).text();
    assert.ok(html.includes(firm.lawyer.trust.es), p);
    const line = html.match(/<p class="lawyer-line">[\s\S]*?<\/p>/)[0];
    assert.ok(!line.includes(firm.lawyer.name), p); // several lawyers: the promise names no one
    assert.ok(!html.includes('[00000-000-00]'), p);
  }
  assert.ok((await (await get('/?hl=en')).text()).includes(firm.lawyer.trust.en));
});

test('AI indexing: llms.txt and llms-full.txt list the firm and every service with its published fee; IndexNow has its key file', async () => {
  const short = await (await get('/llms.txt')).text();
  assert.match(short, /^# Juris\n\n> /);
  assert.match(short, /## Service areas/);
  assert.match(short, /\/servicios\/compraventa\?hl=en\) \(\[md\]\([^)]+\/servicios\/compraventa\.md\?hl=en\)\): 1\.5% of the purchase price/);
  assert.doesNotMatch(short, /\[(RNC|Banco)\]|example\.com|0000/, 'no placeholder firm details');
  const full = await (await get('/llms-full.txt')).text();
  const services = require('../config/services');
  const dup = require('../src/routes/service-pages').DUPLICATE_OF;
  for (const s of services.list.filter((x) => x.area && x.id !== 'otro' && !dup[x.id])) assert.ok(full.includes(`/servicios/${s.id}?hl=en) ([md](`), s.id);
  const indexnow = require('../src/indexnow');
  const key = indexnow.key();
  assert.match(key, /^[a-f0-9]{32}$/);
  const r = await get(`/${key}.txt`);
  assert.equal(r.status, 200);
  assert.equal(await r.text(), key);
  assert.equal((await get('/0123456789abcdef0123456789abcdef.txt')).status, 404);
  const urls = indexnow.urls();
  assert.ok(urls.some((u) => u.endsWith('/servicios/srl?hl=en')) && urls.some((u) => u.endsWith('/servicios/srl')));
  assert.equal(indexnow.live(), false, 'never submits from tests or a laptop');
});

test('public.css is style.css without the office-only rules, and up to date (scripts/split-css.js)', () => {
  const { execFileSync } = require('node:child_process');
  const path = require('node:path');
  // Throws when public.css was not made again after a change to style.css: run `node scripts/split-css.js`.
  execFileSync(process.execPath, [path.join(__dirname, '../scripts/split-css.js'), '--check'], { stdio: 'pipe' });
});

test('the glossary names for each term a service and a law of the library that exist, and an article that is in its text', () => {
  const glossary = require('../config/glossary'), laws = require('../config/leyes').byId, services = require('../config/services').byId;
  const path = require('node:path'), seen = new Set();
  for (const t of glossary) {
    assert.ok(!seen.has(t.term), 'twice: ' + t.term); seen.add(t.term);
    if (t.service) assert.ok(services[t.service], t.term);
    if (!t.law) continue;
    assert.ok(laws[t.law.id], t.term);
    assert.notEqual(laws[t.law.id].status.code, 'derogada', t.term + ' points at a repealed law');
    if (t.law.art) assert.match(fs.readFileSync(path.join(__dirname, '../config/leyes/texto', t.law.id + '.txt'), 'utf8'), new RegExp(`^Art[^0-9\\n]*${t.law.art}\\b`, 'm'), t.term);
  }
  for (const term of Object.keys(glossary.READ)) assert.ok(seen.has(term), term);
});

test('each question has an address of its own, and the FAQ says what the site really keeps', async () => {
  const faq = require('../config/faq'), items = faq.groups.flatMap((g) => g.items);
  const ids = faq.groups.map((g) => g.id).concat(items.map((x) => x.id));
  assert.equal(new Set(ids).size, ids.length);
  for (const k of Object.keys(faq.ALSO)) assert.ok(ids.includes(k), k);
  for (const x of items) assert.ok(x.q.de && x.a.de, x.q.es);
  const html = await (await get('/preguntas')).text();
  for (const x of items) assert.ok(html.includes(`<details id="${x.id}"`), x.id);
  // Public pages are recorded, with what is typed (public/js/replay.js): the FAQ may not say nothing is kept.
  const a = (id) => items.find((x) => x.id === id).a.es;
  assert.match(a('el-sitio-usa-publicidad-o-rastreadores'), /lo que se escribe/);
  assert.match(a('las-herramientas-gratuitas-guardan-lo-que-escribo'), /grabación de la visita/);
});
