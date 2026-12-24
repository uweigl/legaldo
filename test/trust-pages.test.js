// The trust pages (/nosotros, /seguridad, /contacto, /verificar): what they say must stay true of the code, and a
// placeholder of config/firm.js must never reach a visitor.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'firm-trust-'));
process.env.RATE_LIMIT = 'off';
const { app } = require('../server');
const firm = require('../config/firm');

let server, base;
before(async () => { server = app.listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${server.address().port}`; });
after(() => { server.close(); fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true }); });
const page = async (p) => { const r = await fetch(base + p); assert.equal(r.status, 200, p); return r.text(); };
const main = (html) => html.slice(html.indexOf('<main'), html.indexOf('</main>'));

test('no placeholder of config/firm.js on the trust pages, in any language', async () => {
  const has = require('../src/ready')();
  const secret = [[has.bar, firm.lawyer.bar], [has.rnc, firm.rnc], [has.phone, firm.phoneDisplay], [has.phone, firm.whatsapp], [has.email, firm.email], [has.bank, firm.bank.bank]].filter(([real]) => !real).map(([, v]) => v);
  for (const l of ['es', 'en', 'de']) for (const p of ['nosotros', 'seguridad', 'contacto', 'verificar']) {
    const html = await page(`/${p}?hl=${l}`);
    for (const v of secret) assert.ok(!html.includes(v), `${p} ${l} shows ${v}`);
  }
});

test('the figures the pages state are the ones the code uses', async () => {
  const sec = main(await page('/seguridad?hl=es'));
  assert.match(sec, new RegExp(`vence en ${require('../src/login-code').CODE_MINUTES} minutos`));
  assert.match(fs.readFileSync(path.join(__dirname, '../src/replays.js'), 'utf8'), /KEEP_DAYS = 30;/);
  assert.match(sec, /se borra a los 30 días/);
  // The free tools promise to keep nothing: no recorder there, and the page says so.
  assert.match(sec, /En las herramientas gratuitas y en la Oficina Digital no se graba nada/);
  // People the client invites, and a company's team, can open files too.
  assert.match(sec, /las personas a quienes usted dé acceso/);
  const contact = main(await page('/contacto?hl=es'));
  assert.ok(contact.includes(firm.consultation.dop.toLocaleString('en-US')) && contact.includes(`${firm.consultation.minutes} minutos`));
});

test('every link on the trust pages opens, and each anchor exists', async () => {
  const seen = new Set();
  for (const p of ['nosotros', 'seguridad', 'contacto', 'verificar']) for (const m of main(await page(`/${p}?hl=es`)).matchAll(/href="(\/[^"]*)"/g)) seen.add(m[1]);
  assert.ok(seen.has('/verificar') && seen.has('/privacidad#terceros'));
  for (const u of seen) { const html = await page(u); const id = u.split('#')[1]; if (id) assert.ok(html.includes(`id="${id}"`), u); }
});

test('the tab titles are in German on the German site', async () => {
  for (const [p, t] of [['nosotros', 'Über die Kanzlei'], ['seguridad', 'Sicherheit und Vertraulichkeit'], ['contacto', 'Kontakt']])
    assert.ok((await page(`/${p}?hl=de`)).includes(`<title>${t}`), p);
});
