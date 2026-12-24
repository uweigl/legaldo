// Client data stays private: who gets into what, tried route by route, and what the site must not keep or pass on.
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


const PW = 'una-clave-larga-1';
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1';
let n = 0;
async function client() {
  const b = browser(), email = `privado-${++n}@test.local`;
  await b.post('/registro', { name: 'Ana Cliente', email, password: PW, phone: '8095550100', country: 'RD', consent: 'on' });
  return { b, email, id: get('SELECT id FROM users WHERE email = ?', email).id };
}
const newCase = (u) => { const c = require('../src/cases').createCase({ id: u.id }, 'srl', 'Quiero constituir una SRL con dos socios.'); return c.id || c; };
// Every route of a router, as [method, path]
const routesOf = (file) => require(file).stack.filter((l) => l.route && typeof l.route.path === 'string')
  .flatMap((l) => Object.keys(l.route.methods).map((m) => [m, l.route.path]));

test('no route of the office opens another client’s case, consultation, document or company', async () => {
  const a = await client(), s = await client(), c = newCase(a);
  await a.b.upload(`/portal/casos/${c}/documentos`, 'cedula.pdf', '%PDF-1.4 prueba');
  const doc = get('SELECT id FROM documents WHERE case_id = ?', c).id;
  await a.b.post('/portal/consulta', { slot: listSlots()[0].slots[0].iso || listSlots()[0].slots[0], mode: 'video', topic: 'Una consulta privada' });
  const k = get('SELECT id FROM consultations WHERE user_id = ?', a.id).id;
  await a.b.post('/portal/empresa', { name: 'Empresa Privada SRL' });
  const co = get('SELECT m.company_id AS id, m.id AS mid FROM company_members m WHERE m.user_id = ?', a.id);
  const state = () => JSON.stringify([get('SELECT * FROM cases WHERE id = ?', c), get('SELECT * FROM consultations WHERE id = ?', k), get('SELECT * FROM documents WHERE id = ?', doc),
    get('SELECT * FROM companies WHERE id = ?', co.id), get('SELECT * FROM company_members WHERE id = ?', co.mid),
    ...['messages', 'documents', 'case_events', 'case_shares', 'case_facts'].map((t) => get(`SELECT COUNT(*) AS n FROM ${t} WHERE case_id = ?`, c).n)]);
  const was = state();
  const secret = /cedula\.pdf|Empresa Privada|Una consulta privada|constituir una SRL con dos/;
  let tried = 0;
  for (const [m, p] of [...routesOf('../src/routes/portal'), ...routesOf('../src/routes/portal-extra')]) {
    if (!p.includes(':')) continue;
    const own = /^\/(archivos)/.test(p) ? doc : /^\/consultas/.test(p) ? k : c;
    const url = '/portal' + p.replace(':docId', doc).replace(':cid', co.id).replace(':mid', co.mid).replace(':part', 1).replace(':did', 1).replace(':id', own);
    const r = m === 'get' ? await s.b.get(url) : await s.b.post(url, { body: 'hola', name: 'X', email: 'x@y.do', role: 'admin', do: 'x' });
    const text = await r.text();
    assert.ok(!secret.test(text), `${m} ${url} shows something private`);
    // One that moves or cancels a consultation answers with a notice instead of a 404; it must have changed nothing.
    assert.ok(r.status === 404 || (r.status === 302 && /^\/consultas\/:id\/(reprogramar|cancelar)$/.test(p)), `${m} ${url}: ${r.status}`);
    tried += 1;
  }
  assert.ok(tried > 30, `${tried} routes tried`);
  assert.equal(state(), was, 'nothing of the other client changed');
  assert.ok((await a.b.get(`/portal/archivos/${doc}`)).ok, 'its owner still opens it');
});

test('every page of the Despacho is a 404 to a client and a sign-in to a visitor', async () => {
  const c = await client(), v = browser();
  let tried = 0;
  for (const f of ['../src/routes/admin', '../src/routes/admin-extra']) for (const [m, p] of routesOf(f)) {
    const url = ('/admin' + p.replace(/:\w+/g, '1')).replace(/\/$/, '');
    const r = m === 'get' ? await c.b.get(url) : await c.b.post(url), r2 = m === 'get' ? await v.get(url) : await v.post(url);
    assert.equal(r.status, 404, `${m} ${url}`);
    assert.match(r2.headers.get('location') || '', /^\/ingresar\?next=/, `${m} ${url}`);
    tried += 1;
  }
  assert.ok(tried > 70, `${tried} routes tried`);
});

test('no form is taken without its token, uploads included', async () => {
  const a = await client(), c = newCase(a);
  for (const f of ['../src/routes/portal', '../src/routes/portal-extra']) for (const [m, p] of routesOf(f)) {
    if (m !== 'post' || !/^\/casos\/:id/.test(p)) continue;
    const r = await a.b.post('/portal' + p.replace(':id', c).replace(/:\w+/g, '1'), { body: 'hola' }, { csrf: false });
    assert.equal(r.status, 403, p);
  }
  for (const p of ['documentos', 'nota-de-voz']) assert.equal((await a.b.upload(`/portal/casos/${c}/${p}`, 'nota.webm', 'x', { csrf: false })).status, 403, p);
  assert.equal(get('SELECT COUNT(*) AS n FROM documents WHERE case_id = ?', c).n, 0);
  assert.equal(get('SELECT COUNT(*) AS n FROM messages WHERE case_id = ?', c).n, 0);
});

test('private addresses and one-use links are neither counted by name nor recorded', async () => {
  const st = require('../src/site-stats'), token = 'ab'.repeat(32);
  for (const p of ['/portal/casos/12', '/Portal/casos/12', '/documentos/7', '/documentos/7/editar', '/restablecer/' + token, '/cuenta/correo/' + token, '/bienvenida/' + token, '/invitacion/' + token, '/empresa/invitacion/' + token, '/sala/abc', '/ingresar/enlace/abc'])
    assert.equal(st.pageOf(p), '/portal', p);
  for (const p of ['/servicios/divorcio', '/portales', '/plantillas/x', '/ingresar']) assert.equal(st.pageOf(p), p);

  const hdr = { headers: { 'user-agent': UA }, redirect: 'manual' };
  const reset = await fetch(base + '/restablecer/' + token, hdr), html = await reset.text();
  assert.equal(reset.status, 200);
  assert.ok(!html.includes('/js/replay.js'), 'no recorder on the page that carries a reset link');
  assert.match(reset.headers.get('x-robots-tag'), /noindex/);
  assert.ok((await (await fetch(base + '/servicios', hdr)).text()).includes('/js/replay.js'), 'public pages keep it');
  st.flush();
  assert.equal(get("SELECT COUNT(*) AS n FROM site_daily WHERE key LIKE '%' || ? || '%'", token).n, 0);
  assert.equal(get("SELECT COUNT(*) AS n FROM visitor_events WHERE key LIKE '%' || ? || '%'", token).n, 0);
});

test('a page picture is asked for again every time, so it does not outlive the access', async () => {
  const a = await client(), c = newCase(a);
  await a.b.upload(`/portal/casos/${c}/documentos`, 'foto.png', Buffer.from('89504e470d0a1a0a', 'hex'));
  const url = `/portal/archivos/${get('SELECT id FROM documents WHERE case_id = ?', c).id}/vista`;
  const r = await a.b.get(url);
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('cache-control'), 'private, no-cache');
  assert.ok(r.headers.get('etag'), 'so asking again costs nothing');
  await a.b.post('/salir');
  assert.equal((await a.b.get(url)).status, 302);
});

test('no redirect or “back” link leaves the site', async () => {
  const sec = require('../src/security');
  for (const bad of ['//otro.example', '/\\otro.example', '/\t/otro.example', '/\n/otro.example', 'https://otro.example', 'javascript:alert(1)', '']) assert.equal(sec.safeNext(bad, '/portal'), '/portal', JSON.stringify(bad));
  for (const ok of ['/', '/portal/casos/3?x=1#mensajes', '/leyes?q=año']) assert.equal(sec.safeNext(ok), ok);
  const req = (referer) => ({ protocol: 'https', get: (h) => ({ referer, host: 'juris.do' })[h] });
  assert.equal(sec.backTo(req('https://juris.do//otro.example/x')), '/otro.example/x');
  assert.equal(sec.backTo(req('https://juris.do/empezar?servicio=srl')), '/empezar?servicio=srl');
  assert.equal(sec.backTo(req('https://otro.example/x')), null);
});

test('app notices go only to push services on the open internet, for twenty devices at most', async () => {
  const push = require('../src/push'), s = { p256dh: 'B'.repeat(87), auth: 'a'.repeat(22) };
  for (const h of ['fcm.googleapis.com/fcm/send/x', 'web.push.apple.com/x', 'updates.push.services.mozilla.com/wpush/v2/x', 'wns2-by3p.notify.windows.com/w/?t=x']) assert.ok(push.clean({ ...s, endpoint: 'https://' + h }), h);
  for (const h of ['127.0.0.1/x', '10.0.0.8/x', '2130706433/x', '[::1]/x', 'localhost/x', 'app.internal/x', 'app.internal./x', 'nas.local/x', 'a:b@push.example.com/x', 'push.example.com:8443/x']) assert.equal(push.clean({ ...s, endpoint: 'https://' + h }), null, h);
  const a = await client();
  for (let i = 0; i < 23; i++) push.subscribe(a.id, push.clean({ ...s, endpoint: 'https://push.example.com/' + i }));
  assert.equal(push.count(a.id), 20);
  assert.ok(get('SELECT 1 AS x FROM push_subs WHERE endpoint = ?', 'https://push.example.com/22'), 'the newest stay');
});

test('expired sessions, codes and links leave the database', async () => {
  const a = await client(), old = '2020-01-01T00:00:00.000Z';
  run('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?,?,?)', 'vieja', a.id, old);
  run('INSERT INTO password_resets (token_hash, user_id, expires_at) VALUES (?,?,?)', 'viejo', a.id, old);
  run('INSERT INTO email_changes (token_hash, user_id, new_email, expires_at) VALUES (?,?,?,?)', 'viejo', a.id, 'x@y.do', old);
  require('../src/office-jobs').sweepExpired();
  for (const t of ['sessions', 'password_resets', 'email_changes']) assert.equal(get(`SELECT COUNT(*) AS n FROM ${t} WHERE expires_at < '2021'`).n, 0, t);
  assert.equal((await a.b.get('/portal')).status, 200, 'an open session stays');
});

test('only our own pages may ask for the camera, the microphone or the screen', async () => {
  const p = (await fetch(base + '/')).headers.get('permissions-policy');
  for (const f of ['camera', 'microphone', 'display-capture']) assert.ok(p.includes(f + '=(self)'), f);
  assert.ok(p.includes('geolocation=()'));
});

test('an address or a form with nonsense in it is answered, never with an error of ours', async () => {
  const a = await client(), c = newCase(a), l = browser();
  await l.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  for (const x of ['constructor', '__proto__', 'toString', '2026-99-99', '2026-99']) {
    for (const u of ['/herramientas/cartas?tipo=', '/herramientas/nombre-empresa?tipo=', '/leyes?tema=']) assert.equal((await a.b.get(u + x)).status, 200, u + x);
    for (const u of ['/admin/casos?ver=', '/admin/casos.csv?ver=', '/admin/clientes?orden=', '/admin/agenda?dia=', '/admin/agenda?mes=']) assert.equal((await l.get(u + x)).status, 200, u + x);
    await a.b.post(`/portal/casos/${c}/datos`, { key: x, value: 'hola', force: '1' });
    await l.post('/admin/recordatorios', { due_on: x, text: 'Llamar', due: x, day: x });
    await l.post('/cuenta/ficha', { away_until: x });
    await l.post(`/admin/casos/${c}/tramite`, { office: x, since: x });
  }
  assert.equal(get('SELECT COUNT(*) AS n FROM case_facts WHERE case_id = ? AND value = ?', c, 'hola').n, 0);
  assert.equal(get("SELECT COUNT(*) AS n FROM reminders WHERE due_on = '2026-99-99'").n, 0);
  assert.equal(get("SELECT COUNT(*) AS n FROM users WHERE away_until = '2026-99-99'").n, 0);
  for (const u of ['/admin', '/admin/agenda', `/admin/casos/${c}`]) assert.equal((await l.get(u)).status, 200, u);
  for (const u of ['/portal', `/portal/casos/${c}`]) assert.equal((await a.b.get(u)).status, 200, u);
});

test('too many passwords for one account are refused from any connection, and the code by email still works', () => {
  // The limits are off in tests and in memory: checked in a process of its own, with a new address for each try
  const src = `
    process.env.DATA_DIR = require('fs').mkdtempSync(require('path').join(require('os').tmpdir(), 'firm-test-'));
    process.env.FLY_APP_NAME = 'prueba'; delete process.env.RATE_LIMIT;
    const { app } = require('./server'), s = app.listen(0, async () => {
      const base = 'http://127.0.0.1:' + s.address().port, csrf = 'a'.repeat(48);
      const go = (i, f) => fetch(base + '/ingresar', { method: 'POST', redirect: 'manual', headers: { cookie: 'csrf=' + csrf, 'fly-client-ip': '203.0.113.' + i }, body: new URLSearchParams({ _csrf: csrf, email: 'ana@test.local', ...f }) }).then((r) => r.status);
      const out = [];
      for (let i = 1; i <= 31; i++) out.push(await go(i, { password: 'mala-' + i }));
      console.log(JSON.stringify([out[0], out[29], out[30], await go(40, { password: '' })]));
      require('fs').rmSync(process.env.DATA_DIR, { recursive: true, force: true }); process.exit(0);
    });`;
  const out = require('node:child_process').execFileSync(process.execPath, ['--disable-warning=ExperimentalWarning', '-e', src], { cwd: path.join(__dirname, '..'), env: { ...process.env, NODE_ENV: 'test' }, encoding: 'utf8' });
  assert.deepEqual(JSON.parse(out.trim().split('\n').pop()), [401, 401, 429, 200]);
});
