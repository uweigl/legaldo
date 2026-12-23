// Error pages lead somewhere, and a private address gives nothing away.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'firm-errors-'));
process.env.RATE_LIMIT = 'off';
process.env.ADMIN_EMAIL = 'lawyer@test.local';
process.env.ADMIN_PASSWORD = 'correct-horse-battery';
const { app, bootstrapAdmin } = require('../server');
const { closest } = require('../src/lost');
// A page that fails, before the 404 that answers everything else
app.get('/prueba-que-falla', () => { throw new Error('prueba'); });
const stack = (app.router || app._router).stack;
stack.splice(stack.length - 3, 0, stack.pop());

let server, base;
before(async () => { bootstrapAdmin(); server = app.listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${server.address().port}`; });
after(() => { server.close(); fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true }); });
const main = (html) => html.slice(html.indexOf('err-page'), html.indexOf('</main>'));
const get = async (url, headers = {}) => { const res = await fetch(base + url, { headers: { 'accept-language': 'es', ...headers }, redirect: 'manual' }); return { res, html: await res.text() }; };

test('a mistyped address offers the pages it was probably meant for', async () => {
  const urls = (p) => closest(p).map((x) => x.url);
  assert.ok(urls('/servicios/divorsio').includes('/servicios/divorcio'));
  assert.equal(urls('/leyes/16-92')[0], '/leyes/ley-16-92-codigo-de-trabajo');
  assert.deepEqual(urls('/contact-us'), ['/contacto']);
  assert.deepEqual(urls('/sevicios'), ['/servicios']);
  for (const p of ['/no-existe-tal', '/wp-login.php', '/.env', '/leyes/%E0%A4%A', '/portal/casos/divorcio', '/admin/casos/divorcio']) assert.deepEqual(urls(p), [], p);
  const { res, html } = await get('/servicios/divorsio');
  assert.equal(res.status, 404);
  assert.match(main(html), /¿Buscaba esto\?/);
  assert.match(main(html), /href="\/servicios\/divorcio"/);
  assert.match(main(html), /<form[^>]+action="\/leyes"[^>]+data-find-form/);
  for (const u of urls('/leyes/ley-de-divorsio')) assert.equal((await get(u)).res.status, 200, u);
});

test('a private 404 suggests nothing, whatever its address', async () => {
  const jar = {}, absorb = (r) => r.headers.getSetCookie().forEach((c) => { const [p] = c.split(';'), i = p.indexOf('='); jar[p.slice(0, i)] = p.slice(i + 1); });
  const cookie = () => Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ');
  absorb(await fetch(base + '/ingresar'));
  absorb(await fetch(base + '/ingresar', { method: 'POST', redirect: 'manual', headers: { cookie: cookie(), 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ _csrf: decodeURIComponent(jar.csrf), email: 'lawyer@test.local', password: 'correct-horse-battery' }) }));
  const { res, html } = await get('/admin/casos/9999', { cookie: cookie() });
  assert.equal(res.status, 404);
  assert.doesNotMatch(main(html), /¿Buscaba esto\?/);
  assert.match(main(html), /href="\/admin\/casos"/);
});

test('an expired form leads back to its page, and a failure to the same address again', async () => {
  const post = (headers) => fetch(base + '/ingresar', { method: 'POST', headers: { 'accept-language': 'es', 'content-type': 'application/x-www-form-urlencoded', ...headers }, body: 'email=a' });
  let r = await post({ referer: base + '/ingresar?next=/portal' });
  assert.equal(r.status, 403);
  assert.match(main(await r.text()), /class="btn" href="\/ingresar\?next=\/portal"/);
  r = await post({ referer: 'https://otro.example/x' });
  assert.doesNotMatch(main(await r.text()), /otro\.example/);
  const err = console.error; console.error = () => {};
  const f = await get('/prueba-que-falla'); console.error = err;
  assert.equal(f.res.status, 500);
  assert.match(main(f.html), /class="btn" href="\/prueba-que-falla"/);
});

test('without a connection the asked-for address stays, and no page is ever stored', async () => {
  const sw = (await get('/sw.js')).html, off = (await get('/offline.html')).html;
  for (const u of JSON.parse(/const SHELL = (\[.*?\]);/.exec(sw)[1].replace(/'/g, '"'))) assert.equal((await get(u)).res.status, 200, u);
  assert.match(sw, /PUBLIC_FILE = \/\^\\\/\(css\|js\|img\|fonts\)\\\/\//);
  assert.doesNotMatch(off, /href="\/portal"/);
  for (const l of ['es', 'en', 'de']) assert.ok(off.includes(`data-l="${l}"`));
});
