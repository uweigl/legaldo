// The site's sounds: made in public/js/sound-kit.js, played by public/js/sound.js, named by the server (res.moment)
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'firm-sound-'));
process.env.RATE_LIMIT = 'off';
const { app } = require('../server');
const kit = require('../public/js/sound-kit');
const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

let server, base;
before(async () => { server = app.listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${server.address().port}`; });
after(() => { server.close(); fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true }); });
const page = async (p, cookie = '') => (await fetch(base + p, { headers: { 'accept-language': 'es', cookie } })).text();

test('every sound is quiet, short, dark and starts and ends at zero', () => {
  for (const name of kit.names) {
    const x = kit.render(name, 44100), n = x.length;
    let peak = 0, all = 0, high = 0, lp = 0;
    const k = 1 - Math.exp(-2 * Math.PI * 6000 / 44100);
    for (const v of x) { assert.ok(Number.isFinite(v), name); peak = Math.max(peak, Math.abs(v)); lp += k * (v - lp); all += v * v; high += (v - lp) ** 2; }
    assert.ok(peak > 0.02 && peak < 0.3, `${name}: peak ${peak}`);
    assert.ok(n / 44100 <= 2, `${name} is too long`);
    assert.ok(Math.abs(x[0]) < 1e-4 && Math.abs(x[n - 1]) < 1e-4, `${name} would click`);
    assert.ok(high / all < 0.2, `${name}: too bright (${high / all})`);
  }
  assert.deepEqual(kit.render('case', 44100), kit.render('case', 44100));
  assert.ok(Buffer.byteLength(read('public/js/sound-kit.js')) < 12e3);
});

test('the player knows the same names, and the pages and the server ask only for those', () => {
  const player = read('public/js/sound.js');
  const names = [.../PRI = \{([^}]+)\}/.exec(player)[1].matchAll(/(\w+):/g)].map((m) => m[1]);
  assert.deepEqual([...names].sort(), [...kit.names].sort());
  const asked = [...read('public/js/app.js').matchAll(/\bsnd\('(\w+)'\)/g)].map((m) => m[1]);
  const moments = ['portal', 'admin', 'public'].flatMap((f) => [...read(`src/routes/${f}.js`).matchAll(/res\.moment\('(\w+)'\)/g)].map((m) => m[1]));
  for (const n of [...asked, ...moments]) assert.ok(names.includes(n), n);
  for (const n of ['case', 'document', 'seal', 'receipt', 'sign', 'paid', 'sent']) assert.ok(moments.includes(n), n);
  assert.match(player, /ALIAS = \{ pop: 'arrive', good: 'arrive' \}/);   // public/js/leo-talk.js
});

test('the switch is on every page, and a message carries its moment only when it is a plain word', async () => {
  const home = await page('/');
  assert.match(home, /<button class="snd-btn[^>]+role="switch"[^>]+aria-checked="true"[^>]+aria-label="Sonidos"/);
  assert.match(home, /<script src="\/js\/sound\.js[^>]+data-kit="\/js\/sound-kit\.js/);
  assert.doesNotMatch(home, /<script src="\/js\/sound-kit/);
  const flash = (o) => 'flash=' + encodeURIComponent(JSON.stringify({ type: 'ok', es: 'Listo', en: 'Done', de: 'Fertig', ...o }));
  assert.match(await page('/faq', flash({ moment: 'case' })), /flash-lia" role="status" data-moment="case"/);
  assert.doesNotMatch(await page('/faq', flash({ moment: '"><b>' })), /data-moment/);
});
