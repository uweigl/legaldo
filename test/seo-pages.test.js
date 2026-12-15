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
