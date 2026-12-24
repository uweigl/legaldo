// What the State and third parties charge per service (config/gov-fees): every entry is well formed and sourced,
// and the service page and Leo show it, with the total when every cost is fixed.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'firm-gov-'));
process.env.RATE_LIMIT = 'off';
const govFees = require('../config/gov-fees');
const services = require('../config/services');
const { stepsFor } = require('../src/service-steps');
const { app } = require('../server');

let server, base;
before(async () => { server = app.listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${server.address().port}`; });
after(() => { server.close(); fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true }); });

const text = (x) => x && ['es', 'en', 'de'].every((k) => typeof x[k] === 'string' && x[k].trim());

test('every government-fee entry names a real service, is checked, and every amount has a source', () => {
  for (const [id, e] of Object.entries(govFees.all)) {
    const where = `${e.file}: ${id}`;
    assert.ok(services.byId[id], `${where}: no such service`);
    assert.match(e.checked || '', /^20\d\d-(0[1-9]|1[0-2])$/, `${where}: checked`);
    if (e.none) { assert.ok(!e.items || !e.items.length, `${where}: none with items`); continue; }
    assert.ok(Array.isArray(e.items) && e.items.length, `${where}: items`);
    for (const it of e.items) {
      assert.ok(text(it.what), `${where}: what`);
      assert.ok(['state', 'third'].includes(it.kind), `${where}: kind`);
      assert.ok(typeof it.by === 'string' && it.by.trim(), `${where}: by`);
      const fixed = typeof it.dop === 'number' && it.dop >= 0;
      const range = Array.isArray(it.dop) && it.dop.length === 2 && it.dop[0] >= 0 && it.dop[1] > it.dop[0];
      const pct = typeof it.pct === 'number' && it.pct > 0 && it.pct <= 100 && text(it.of);
      assert.ok([fixed, range, pct].filter(Boolean).length === 1, `${where}: one of dop, a dop range, or pct with of`);
      for (const k of ['per', 'when']) if (it[k]) assert.ok(text(it[k]), `${where}: ${k}`);
      if (it.until !== undefined) assert.match(it.until, /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, `${where}: until`);
      assert.ok(it.src && typeof it.src.t === 'string' && it.src.t.trim(), `${where}: source`);
      if (it.src.u) assert.match(it.src.u, /^https:\/\//, `${where}: source link`);
    }
    for (const k of ['note', 'why']) if (e[k]) assert.ok(text(e[k]), `${where}: ${k}`);
  }
});

test('a tax the law has ended leaves the list by itself on the day after its last one', () => {
  const es = (o) => o.es, names = (id, day) => govFees.lines(govFees.get(id), es, day).map((r) => `${r.what} ${r.amount}`).join('\n');
  // Ley 30-26, art. 59: 2% in 2026, 1% in 2027, nothing from 2028
  assert.match(names('hipoteca', '2026-12-31'), /hipoteca 2% del monto/);
  assert.doesNotMatch(names('hipoteca', '2027-01-01'), /hipoteca 2%/);
  assert.match(names('hipoteca', '2027-12-31'), /hipoteca 1% del monto/);
  assert.doesNotMatch(names('hipoteca', '2028-01-01'), /Impuesto por inscripción/);
  // Art. 58: no company formation or capital increase tax from 2027
  assert.match(names('srl', '2026-12-31'), /Impuesto de constitución de compañías 1%/);
  assert.doesNotMatch(names('srl', '2027-01-01'), /Impuesto de constitución/);
  for (const [id, e] of Object.entries(govFees.all)) assert.doesNotMatch(names(id, '2027-01-01'), /aumento de capital|constitución de compañías/, `${e.file}: ${id}`);
  const C = require('../config/cifras'), of = (day) => C.groups(day).flatMap((g) => g.rows.map((r) => r.it.what.es + ' ' + (r.it.pct || '')));
  assert.ok(of('2026-12-31').includes('Impuesto por inscripción de hipoteca 2'));
  assert.ok(!of('2027-01-01').includes('Impuesto por inscripción de hipoteca 2') && of('2027-01-01').includes('Impuesto por inscripción de hipoteca 1'));
  assert.ok(!of('2028-01-01').some((x) => /inscripción de hipoteca|constitución de compañías/.test(x)));
});

test('a contract with a price shows the notary’s scale, never only the RD$2,000 of an act without amounts', () => {
  for (const id of ['compraventa', 'compra-extranjeros', 'compraventa-mejora', 'inmueble-hipotecado-venta', 'donacion-inmueble', 'permuta-aporte-terreno', 'hipoteca']) {
    const e = govFees.get(id), n = e.items.filter((it) => it.kind === 'third' && /Honorarios del notario/.test(it.what.es));
    assert.deepEqual(n.map((it) => it.dop), [[3000, 200000]], id);
    assert.match(e.note.es, /RD\$30,000 hasta RD\$5 millones/, id);
  }
});

test('the service page and Leo show what is paid on top, its source, and the total when every cost is fixed', async () => {
  const keep = govFees.all.srl;
  govFees.all.srl = {
    checked: '2026-12',
    items: [
      { what: { es: 'Tasa de prueba', en: 'Test fee' }, by: 'ONAPI', kind: 'state', dop: 1000, src: { t: 'Fuente de prueba', u: 'https://example.gob.do/tarifa' } },
      { what: { es: 'Notario de prueba', en: 'Test notary' }, by: 'Notario', kind: 'third', dop: 500, src: { t: 'Tarifa de prueba' } },
    ],
  };
  try {
    const html = await (await fetch(base + '/servicios/srl')).text();
    assert.match(html, /Lo que se paga aparte, al Estado y a terceros/);
    assert.match(html, /Tasa de prueba <small>\(ONAPI\)<\/small>/);
    assert.match(html, /href="https:\/\/example.gob.do\/tarifa"/);
    const fee = services.byId.srl.price.dop;
    assert.match(html, new RegExp('Total de este servicio: <strong>RD\\$' + (fee + 1500).toLocaleString('en-US')));
    assert.doesNotMatch(html, /son aparte y se los indicamos/);
    const L = (o) => (o && typeof o === 'object' ? o.es : o), tr = (es) => es;
    assert.match(stepsFor('srl', tr, L).facts.fees, /Tasa de prueba \(ONAPI\): RD\$1,000; Notario de prueba \(Notario\): RD\$500\. En total/);

    govFees.all.srl = { checked: '2026-12', none: true };
    const none = await (await fetch(base + '/servicios/srl')).text();
    assert.match(none, /Costos del Estado y de terceros/);
    assert.match(stepsFor('srl', tr, L).facts.fees, /no tiene tasas del Estado/);
  } finally {
    if (keep) govFees.all.srl = keep; else delete govFees.all.srl;
  }
  // a service not researched yet keeps the general note
  const other = await (await fetch(base + '/servicios/srl')).text();
  if (!govFees.all.srl) assert.match(other, /son aparte y se los indicamos/);
});
