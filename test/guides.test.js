// The guides: every step, law and link they name exists, in three languages, and the page shows them.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'firm-guides-'));
process.env.RATE_LIMIT = 'off';
const { app } = require('../server');
const guides = require('../config/guides');
const extra = require('../config/guide-steps');
const leyes = require('../config/leyes');
const linkName = require('../src/guide-links');

let server, base;
before(async () => { server = app.listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${server.address().port}`; });
after(() => { server.close(); fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true }); });

test('every guide has its laws, and every step its three languages and a page that exists', () => {
  const ids = new Set(guides.map((g) => g.id));
  assert.equal(ids.size, guides.length);
  for (const id of Object.keys(extra)) assert.ok(ids.has(id), id);
  for (const g of guides) {
    assert.ok(g.laws.length, g.id);
    for (const l of g.laws) { assert.ok(leyes.byId[l], `${g.id}: ${l}`); assert.notEqual(leyes.byId[l].status.code, 'derogada', l); }
    for (const [h, t] of g.sections) for (const x of [h, t]) assert.ok(x.es && x.en && x.de, `${g.id}: ${h.es}`);
    for (const s of g.steps) {
      assert.ok(s.text.es && s.text.en && s.text.de, `${g.id}: ${s.text.es}`);
      if (s.href) assert.ok(linkName(s.href), `${g.id}: ${s.href}`);
      assert.doesNotMatch(s.text.es, /\bsu abogad[oa]\b/i);
    }
    for (const [, u] of g.sources) assert.match(u, /^https:\/\/[^/]+\.go[bv]\.do\//, u);
  }
});

test('the guides carry the deadlines of the law files', () => {
  const text = (id) => { const g = guides.find((x) => x.id === id); return g.sections.map((s) => s[1].es).concat(g.steps.map((s) => s.text.es)).join('\n'); };
  assert.match(text('herencia'), /90 días/);
  assert.match(text('desalojo-por-falta-de-pago'), /Ley 85-25/);
  assert.match(text('pension-alimenticia'), /fiscalía del juzgado de paz/);
  assert.match(text('prestaciones-por-despido'), /dos meses/);
});

test('Leo tells the numbered steps of the guide of a service', () => {
  const tr = (es) => es, L = (x) => (x && x.es) || x;
  const s = require('../src/service-steps').stepsFor('vehiculo', tr, L);
  assert.equal(s.legal.u, '/guias/vender-o-comprar-un-vehiculo');
  assert.match(s.legal.text, /^1\) .* 2\) /);
});

test('a guide page shows its steps, its laws and its official pages', async () => {
  const html = await (await fetch(base + '/guias/vender-o-comprar-un-vehiculo')).text();
  assert.match(html, /<ol class="guide-steps">/);
  assert.match(html, /href="\/leyes\/ley-492-08-venta-y-traspaso-de-vehiculos"/);
  assert.match(html, /href="https:\/\/www\.dgii\.gov\.do\/servicios/);
  // A guide that compares options has no steps
  assert.doesNotMatch(await (await fetch(base + '/guias/srl-eirl-sas')).text(), /class="guide-steps"/);
});
