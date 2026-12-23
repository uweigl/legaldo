// What keeps the server up: memory per page view, forged form values, a disk that fills up, and the Despacho's speed.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'firm-health-'));
process.env.RATE_LIMIT = 'off';
process.env.ADMIN_EMAIL = 'lawyer@test.local';
process.env.ADMIN_PASSWORD = 'correct-horse-battery';
const { app, bootstrapAdmin } = require('../server');
const { db, get, all, run } = require('../src/db');

let server, base;
before(async () => {
  bootstrapAdmin();
  server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => { server.close(); fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true }); });

// Minimal browser: keeps cookies, submits forms with the CSRF token.
function browser() {
  const jar = {};
  const headers = () => ({ cookie: Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; '), 'accept-language': 'es', 'user-agent': 'Mozilla/5.0 Chrome/120' });
  const absorb = (res) => {
    for (const c of res.headers.getSetCookie()) { const [p] = c.split(';'), i = p.indexOf('='); if (p.slice(i + 1)) jar[p.slice(0, i)] = p.slice(i + 1); else delete jar[p.slice(0, i)]; }
    return res;
  };
  const b = {
    get: async (url) => absorb(await fetch(base + url, { headers: headers(), redirect: 'manual' })),
    post: async (url, fields = {}) => {
      if (!jar.csrf) await b.get('/ingresar');
      return absorb(await fetch(base + url, { method: 'POST', headers: headers(), body: new URLSearchParams({ _csrf: jar.csrf, ...fields }), redirect: 'manual' }));
    },
  };
  return b;
}
const lawyer = async () => { const b = browser(); const r = await b.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' }); assert.equal(r.status, 302); return b; };
const intake = (email, service) => ({ name: 'Ana Cliente', email, password: 'una-clave-larga-1', phone: '8095550100', country: 'RD', consent: 'on', service, description: 'Quiero constituir una SRL con dos socios en Santo Domingo.' });
const cases = () => get('SELECT COUNT(*) AS n FROM cases').n;

test('a page full of dates builds no new formatter once it has been shown', async () => {
  const b = browser();
  assert.equal((await b.get('/consulta')).status, 200);
  const real = Intl.DateTimeFormat;
  let made = 0;
  Intl.DateTimeFormat = new Proxy(real, { construct: (T, a) => { made += 1; return new T(...a); } });
  try { assert.equal((await b.get('/consulta')).status, 200); } finally { Intl.DateTimeFormat = real; }
  assert.ok(made < 5, made + ' date formatters were built for one view of /consulta');
});

test('a forged service name makes no case', async () => {
  for (const [i, service] of ['__proto__', 'constructor', 'toString', 'hasOwnProperty'].entries()) {
    const n = cases();
    assert.equal((await browser().post('/empezar', intake(`forged${i}@test.local`, service))).status, 400, service);
    assert.equal(cases(), n, service);
  }
  assert.equal((await browser().get('/leyes/__proto__')).status, 404);
});

test('a case whose service is unknown breaks no page, for the client or the lawyer', async () => {
  const c = browser();
  assert.equal((await c.post('/empezar', intake('stored@test.local', 'srl'))).status, 302);
  const id = get('SELECT MAX(id) AS id FROM cases').id, uid = get('SELECT user_id FROM cases WHERE id = ?', id).user_id;
  const law = await lawyer();
  for (const service of ['__proto__', 'constructor', 'un-servicio-que-ya-no-existe']) {
    run('UPDATE cases SET service_id = ? WHERE id = ?', service, id);
    for (const url of ['/admin', '/admin/casos?ver=todos', '/admin/clientes', '/admin/clientes/' + uid, '/admin/cobros', '/admin/mensajes', '/admin/casos.csv', '/admin/pulso.json', '/admin/agenda',
      '/admin/embudo', '/admin/estadisticas', '/admin/plan', '/admin/casos/' + id]) assert.ok((await law.get(url)).status < 500, service + ' ' + url);
    for (const url of ['/portal', '/portal/casos', '/portal/documentos', '/portal/pagos', '/portal/mi-abogado', '/portal/buscar?q=caso', '/portal/consulta', '/cuenta', '/cuenta/mis-datos.json', '/portal/casos/' + id])
      assert.ok((await c.get(url)).status < 500, service + ' ' + url);
    require('../src/office-jobs').tick();
    assert.deepEqual(Object.keys(Object.prototype), [], service + ' wrote into every object');
  }
  assert.equal((await law.get('/admin')).status, 200);
  assert.equal((await c.get('/portal/casos/' + id)).status, 200);
});

test('a case the firm has finished, with an unknown service, still opens for the client', async () => {
  const c = browser();
  assert.equal((await c.post('/empezar', intake('finished@test.local', 'srl'))).status, 302);
  const id = get('SELECT MAX(id) AS id FROM cases').id;
  run("UPDATE cases SET service_id = 'constructor', status = 'completed' WHERE id = ?", id);
  for (const url of ['/portal', '/portal/casos/' + id]) assert.equal((await c.get(url)).status, 200, url);
});

test('a write that fails after a page has gone out does not end the server', async () => {
  const profiles = require('../src/visitor-profiles'), page = profiles.page, error = console.error;
  const said = [];
  let thrown = 0;
  profiles.page = () => { thrown += 1; throw new Error('database or disk is full'); };
  console.error = (...a) => said.push(a.join(' '));
  try {
    for (let i = 0; i < 3; i++) { assert.equal((await browser().get('/')).status, 200); await new Promise((r) => setImmediate(r)); }
  } finally { profiles.page = page; console.error = error; }
  assert.equal(thrown, 3);
  assert.equal(said.filter((x) => /site-stats/.test(x)).length, 1, 'logged once, not once per visit');
});

test('a failed write of the daily counts is logged, not thrown', () => {
  const stats = require('../src/site-stats'), error = console.error;
  console.error = () => {};
  db.exec('CREATE TEMP TRIGGER full BEFORE INSERT ON site_daily BEGIN SELECT RAISE(ROLLBACK, \'full\'); END');
  try { assert.doesNotThrow(() => stats.flush()); } finally { db.exec('DROP TRIGGER full'); console.error = error; }
  assert.doesNotThrow(() => stats.flush());
});

test("the Despacho finds a case's messages, documents and events by index", () => {
  for (const t of ['messages', 'documents', 'case_events']) {
    const plan = all(`EXPLAIN QUERY PLAN SELECT * FROM ${t} WHERE case_id = 1 ORDER BY id DESC LIMIT 1`).map((x) => x.detail).join('; ');
    assert.match(plan, new RegExp(`SEARCH ${t} USING INDEX ${t}_case`), plan);
  }
});
