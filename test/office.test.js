// The places of the Oficina Digital (src/office-tabs.js) and Mensajes (src/client-inbox.js).
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');


process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'firm-test-'));
process.env.RATE_LIMIT = 'off';
process.env.ADMIN_EMAIL = 'lawyer@test.local';
process.env.ADMIN_PASSWORD = 'correct-horse-battery';
const { app, bootstrapAdmin } = require('../server');
const { get, run } = require('../src/db');
const { listSlots } = require('../src/slots');

let server, base;
before(async () => {
  bootstrapAdmin();
  server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => {
  server.close();
  fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true });
});

// Minimal browser: keeps cookies, submits forms with the CSRF token.
function browser() {
  const jar = {};
  const headers = () => ({ cookie: Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; '), 'accept-language': 'es' });
  const absorb = (res) => {
    for (const c of res.headers.getSetCookie()) {
      const [pair] = c.split(';');
      const i = pair.indexOf('=');
      const v = pair.slice(i + 1);
      if (v) jar[pair.slice(0, i)] = v;
      else delete jar[pair.slice(0, i)];
    }
    return res;
  };
  const b = {
    jar,
    get: async (url) => absorb(await fetch(base + url, { headers: headers(), redirect: 'manual' })),
    post: async (url, fields = {}, { csrf = true } = {}) => {
      if (!jar.csrf) await b.get('/');
      const body = new URLSearchParams(csrf ? { _csrf: jar.csrf } : {});
      for (const [k, v] of Object.entries(fields)) for (const x of [].concat(v)) body.append(k, x);
      return absorb(await fetch(base + url, { method: 'POST', headers: headers(), body, redirect: 'manual' }));
    },
    upload: async (url, name, content, { csrf = true, fields = {} } = {}) => {
      const fd = new FormData();
      if (csrf) fd.set('_csrf', jar.csrf);
      for (const [k, v] of Object.entries(fields)) fd.set(k, v);
      fd.set('file', new Blob([content]), name);
      return absorb(await fetch(base + url, { method: 'POST', headers: headers(), body: fd, redirect: 'manual' }));
    },
  };
  return b;
}

const start = (b, email, name) => b.post('/empezar', { name, email, password: 'una-clave-larga-1', phone: '8095550100', country: 'RD', consent: 'on', service: 'srl', description: 'Quiero constituir una SRL con dos socios en Santo Domingo.' })
  .then((r) => Number(r.headers.get('location').match(/casos\/(\d+)/)[1]));
const html = async (b, url) => (await b.get(url)).text();
const waits = (page) => { const m = page.match(/<nav class="of-nav[\s\S]*?<\/nav>/)[0].match(/portal\/mensajes"[\s\S]*?<\/a>/)[0].match(/dot-inline">(\d+)/); return m ? Number(m[1]) : 0; };

test('Mensajes: every conversation in one place, counted until opened, answered there, and nobody else’s', async () => {
  const ana = browser(), eve = browser(), law = browser();
  const one = await start(ana, 'ana@test.local', 'Ana Cliente'), hers = await start(eve, 'eve@test.local', 'Eva Otra');
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  assert.equal(waits(await html(ana, '/portal')), 0);
  await law.post(`/admin/casos/${one}/mensajes`, { body: 'Buenos días. ¿Tiene ya el nombre de la empresa?' });
  run('UPDATE cases SET unread_client = unread_client + 1 WHERE id = ?', one);   // other news of the case, not a message
  assert.equal(waits(await html(ana, '/portal')), 1);
  const page = await html(ana, '/portal/mensajes');
  assert.match(page, /Tiene ya el nombre de la empresa/);
  assert.equal(waits(page), 0);
  assert.equal(get('SELECT unread_client AS n FROM cases WHERE id = ?', one).n > 0, true);   // that news is still news
  assert.equal((await ana.post(`/portal/casos/${one}/mensajes`, { body: 'Sí: Colmado La Fe.', back: 'mensajes' })).headers.get('location'), `/portal/mensajes?c=${one}#mensajes`);
  assert.match(await html(ana, `/portal/mensajes?c=${one}`), /Colmado La Fe/);
  await law.post(`/admin/casos/${hers}/mensajes`, { body: 'Mensaje solo para Eva.' });
  const tried = await html(ana, `/portal/mensajes?c=${hers}`);
  assert.doesNotMatch(tried, /solo para Eva|Eva Otra/);
  assert.equal(waits(await html(eve, '/portal')), 1);   // and Ana's try did not mark it read
  assert.match((await browser().get('/portal/mensajes')).headers.get('location'), /^\/ingresar/);
});

test('the office shows the same places in the same order on a phone and on a wide screen', async () => {
  const b = browser(); await start(b, 'luis@test.local', 'Luis Cliente');
  const page = await html(b, '/portal'), links = (cls) => [...page.match(new RegExp(`<nav class="${cls}[\\s\\S]*?</nav>`))[0].matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(links('of-nav'), ['/portal', '/portal/mensajes', '/portal/documentos', '/portal/pagos', '/empezar']);
  assert.deepEqual(links('tabbar').filter((x) => !x.startsWith('/empezar')), ['/portal', '/portal/mensajes', '/portal/documentos', '/portal/pagos']);
});

test('a finished case counts no steps', async () => {
  const b = browser(), id = await start(b, 'rosa@test.local', 'Rosa Cliente');
  assert.match(await html(b, `/portal/casos/${id}`), /class="case-where"/);
  run("UPDATE cases SET status = 'completed' WHERE id = ?", id);
  run('INSERT INTO case_steps (case_id, text, pos, created_at) VALUES (?, ?, 1, ?)', id, 'Paso que quedó sin marcar', new Date().toISOString());
  const done = await html(b, `/portal/casos/${id}`);
  assert.doesNotMatch(done, /class="case-where"|Paso que quedó sin marcar/);
});
