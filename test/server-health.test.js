// What keeps the server up (memory per page view, forged form values, a full disk, the Despacho's speed) and what keeps
// its state right when things happen twice, late or cut off: payments, links, uploads, backups, people who left a team.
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
    upload: async (url, name, content, type = '') => {
      const fd = new FormData();
      fd.set('_csrf', jar.csrf);
      fd.set('file', new Blob([content], { type }), name);
      return absorb(await fetch(base + url, { method: 'POST', headers: headers(), body: fd, redirect: 'manual' }));
    },
    raw: async (url, body, type) => absorb(await fetch(base + url, { method: 'POST', headers: { ...headers(), 'content-type': type }, body, redirect: 'manual' })),
    jar, cookie: () => headers().cookie,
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

// ---------- twice, late or cut off ----------
const { outbox } = require('../src/notify');
const linkIn = (re) => { for (let i = outbox.length - 1; i >= 0; i--) { const m = re.exec(outbox[i].text || JSON.stringify(outbox[i])); if (m) return m[1]; } return null; };
let nth = 0;
async function client(service = 'srl') {
  const b = browser(), email = `cliente${++nth}@test.local`;
  assert.equal((await b.post('/empezar', intake(email, service))).status, 302);
  const id = get('SELECT MAX(id) AS id FROM cases').id;
  return { b, email, id, uid: get('SELECT user_id FROM cases WHERE id = ?', id).user_id };
}
const state = (id) => ({ ...get('SELECT payment_status AS first, balance_status AS balance FROM cases WHERE id = ?', id) });

test('confirming a payment twice never marks the second half paid', async () => {
  const law = await lawyer(), { b, id } = await client();
  await b.post(`/portal/casos/${id}/aceptar`, { pay: 'half' });
  await b.upload(`/portal/casos/${id}/pago`, 'recibo.jpg', 'x');
  assert.match(await (await law.get('/admin/cobros')).text(), new RegExp(`casos/${id}/pago"[^]*?name="part" value="first"`));
  await Promise.all([1, 2].map(() => law.post(`/admin/casos/${id}/pago`, { part: 'first', back: 'cobros' })));
  assert.deepEqual(state(id), { first: 'paid', balance: 'none' });
  await law.post(`/admin/casos/${id}/pago`);                              // a page from before the field
  assert.deepEqual(state(id), { first: 'paid', balance: 'none' });
  assert.equal(get("SELECT COUNT(*) AS n FROM case_events WHERE case_id = ? AND kind = 'paid'", id).n, 1);
  assert.match(await (await law.get('/admin/casos/' + id)).text(), /name="part" value="balance"/);
  await law.post(`/admin/casos/${id}/pago`, { part: 'balance' });
  assert.deepEqual(state(id), { first: 'paid', balance: 'paid' });
});

test('a receipt that finishes uploading after the payment was confirmed changes nothing', async () => {
  const law = await lawyer(), { b, id } = await client();
  await b.post(`/portal/casos/${id}/aceptar`, { pay: 'full' });
  const http = require('node:http'), port = server.address().port;
  const slow = new Promise((ok, no) => {
    const q = http.request({ port, method: 'POST', path: `/portal/casos/${id}/pago`, headers: { cookie: b.cookie(), 'content-type': 'multipart/form-data; boundary=XX' } }, (r) => { r.resume(); r.on('end', () => ok(r.statusCode)); });
    q.on('error', no);
    q.write(`--XX\r\nContent-Disposition: form-data; name="_csrf"\r\n\r\n${b.jar.csrf}\r\n--XX\r\nContent-Disposition: form-data; name="file"; filename="otro.jpg"\r\nContent-Type: image/jpeg\r\n\r\nabc`);
    setTimeout(async () => { await law.post(`/admin/casos/${id}/pago`, { part: 'first' }); q.end('def\r\n--XX--\r\n'); }, 300);
  });
  assert.equal(await slow, 302);
  assert.deepEqual(state(id), { first: 'paid', balance: 'none' });
});

test('a new fee in another currency starts without the consultation taken off the old one', async () => {
  const law = await lawyer(), { b, id, uid } = await client(), pay = require('../src/pay');
  const { id: k } = run("INSERT INTO consultations (user_id, starts_at, mode, topic, created_at, status, pay_status) VALUES (?, ?, 'video', 'Tema', ?, 'done', 'paid')", uid, new Date(Date.now() - 864e5).toISOString(), new Date().toISOString());
  if (all('PRAGMA table_info(consultations)').some((x) => x.name === 'paid_at')) run('UPDATE consultations SET paid_at = ? WHERE id = ?', new Date().toISOString(), k);
  await b.post(`/portal/casos/${id}/aceptar`, { pay: 'full' });
  const row = () => get('SELECT * FROM cases WHERE id = ?', id);
  assert.equal(row().consult_credit, 2500);
  await law.post(`/admin/casos/${id}/cotizacion`, { amount: '900', currency: 'USD' });
  assert.equal(row().quote_currency, 'USD');
  assert.equal(row().consult_credit, null);
  assert.equal(get('SELECT credited_case_id AS c FROM consultations WHERE id = ?', k).c, null);
  await b.post(`/portal/casos/${id}/aceptar`, { pay: 'half' });
  assert.ok(row().consult_credit > 0 && row().consult_credit < 100, 'taken off again, in dollars');
  assert.ok(pay.plan(row()).first > 0);
});

test('opening the links in emails changes nothing until the page sends itself', async () => {
  const law = await lawyer();
  await law.post('/admin/clientes/nuevo', { name: 'Invitada Uno', email: 'invitada@test.local', lang: 'es' });
  const token = linkIn(/bienvenida\/([a-f0-9]{64})/);
  assert.ok(token);
  const page = await (await browser().get('/bienvenida/' + token)).text();     // the mail scanner
  assert.match(page, new RegExp(`action="/bienvenida/${token}" data-autosubmit>\\s*<input type="hidden" name="_csrf"`));
  // The sign-in link's page carries the token too (without it every link in the email ended on a 403 page)
  assert.match(await (await browser().get('/ingresar/enlace/' + 'a'.repeat(40))).text(), /action="\/ingresar\/enlace" data-autosubmit>\s*<input type="hidden" name="_csrf"/);
  const p = browser();
  assert.equal((await p.get('/bienvenida/' + token)).status, 200);
  assert.equal((await p.post('/bienvenida/' + token)).headers.get('location'), '/bienvenida');
  assert.equal((await browser().post('/bienvenida/' + token)).headers.get('location'), '/ingresar');

  const { b, uid, email } = await client();
  await browser().post('/recuperar', { email });
  const reset = linkIn(/restablecer\/([a-f0-9]{64})/);
  await b.post('/cuenta/correo', { email: 'nuevo-correo@test.local', password: 'una-clave-larga-1' });
  const change = linkIn(/cuenta\/correo\/([a-f0-9]{64})/);
  const mail = () => get('SELECT email FROM users WHERE id = ?', uid).email;
  assert.equal((await browser().get('/cuenta/correo/' + change)).status, 200);
  assert.equal(mail(), email);
  await browser().post('/cuenta/correo/' + change);
  assert.equal(mail(), 'nuevo-correo@test.local');
  assert.doesNotMatch(await (await browser().get('/restablecer/' + reset)).text(), /name="password"/, 'the reset link in the old mailbox no longer works');
});

test('someone removed from a team leaves the call, the people they let in and the copy of the data', async () => {
  const law = await lawyer(), boss = await client(), member = await client();
  await boss.b.post('/portal/empresa', { name: 'Prueba SRL' });
  const cid = get('SELECT MAX(id) AS id FROM companies').id;
  await boss.b.post(`/portal/empresa/${cid}/invitar`, { name: 'Miembro', email: member.email, role: 'member' });
  const m = get('SELECT * FROM company_members WHERE email = ?', member.email);
  await member.b.get('/empresa/invitacion/' + m.token);
  const c = require('../src/cases').createCase({ id: member.uid, name: 'Ana', email: member.email }, 'srl', 'Un caso de la empresa.', cid);
  await member.b.post(`/portal/casos/${c}/familia`, { name: 'Tercero', email: 'tercero@test.local' });
  const share = get('SELECT * FROM case_shares WHERE case_id = ?', c);
  assert.ok(share && !share.revoked_at);
  const room = (await law.post(`/admin/casos/${c}/videollamada`)).headers.get('location');
  const rings = async (x) => Boolean((await (await x.get('/sala/activa.json')).json()).call);
  assert.equal((await member.b.get(room)).status, 200);
  assert.equal((await boss.b.get(room)).status, 200);                     // the whole team is the client of its case
  assert.ok(await rings(boss.b));
  await boss.b.post(`/portal/empresa/${cid}/miembros/${m.id}/quitar`);
  assert.equal((await member.b.get(room)).status, 404);
  assert.equal(await rings(member.b), false);
  assert.equal((await boss.b.get(room)).status, 200);
  assert.ok(get('SELECT revoked_at FROM case_shares WHERE id = ?', share.id).revoked_at);
  const refs = async (x) => (await (await x.get('/cuenta/mis-datos.json')).json()).cases.map((y) => y.ref);
  const ref = get('SELECT ref FROM cases WHERE id = ?', c).ref;
  assert.ok(!(await refs(member.b)).includes(ref));
  assert.ok((await refs(boss.b)).includes(ref));
});

test('a person holds two unpaid consultations at most, and paying or cancelling one makes room', async () => {
  const { book, listSlots } = require('../src/slots'), { uid } = await client(), user = get('SELECT * FROM users WHERE id = ?', uid);
  const free = listSlots().flatMap((d) => d.slots), at = (i) => ({ slot: free[i], mode: 'video', topic: 'Consulta sobre empresa' });
  const a = book(user, at(1));
  assert.ok(a.id && book(user, at(2)).id);
  assert.match(book(user, at(3)).error[0], /dos consultas/);
  run("UPDATE consultations SET pay_status = 'reported' WHERE id = ?", a.id);
  assert.ok(book(user, at(3)).id);
});

test('the same intake sent twice makes one case; another text makes another', async () => {
  const { b, id } = await client(), form = { service: 'poder', consent: 'on', description: 'Necesito un poder para vender mi carro.' }, n = cases();
  const [x, y] = await Promise.all([1, 2].map(() => b.post('/empezar', form)));
  assert.equal(cases(), n + 1);
  assert.equal(x.headers.get('location'), y.headers.get('location'));
  assert.notEqual(x.headers.get('location'), `/portal/casos/${id}`);
  await b.post('/empezar', { ...form, description: 'Necesito otro poder, para mi hermana.' });
  assert.equal(cases(), n + 2);
});

test('a receipt is shown by its name, not by the type its sender claimed', async () => {
  const law = await lawyer(), { b } = await client(), { listSlots } = require('../src/slots');
  const res = await b.post('/portal/consulta', { slot: listSlots().at(-1).slots[0], mode: 'video', topic: 'Consulta sobre empresa' });
  const k = Number(/\d+/.exec(res.headers.get('location'))[0]);
  await b.upload(`/portal/consultas/${k}/pago`, 'recibo.png', '<svg xmlns="http://www.w3.org/2000/svg"/>', 'image/svg+xml');
  const got = await law.get(`/admin/consultas/${k}/comprobante`);
  assert.equal(got.status, 200);
  assert.equal(got.headers.get('content-type'), 'image/png');
});

test('confirming a payment needs the form token in every kind of form', async () => {
  const law = await lawyer(), { b, id } = await client();
  await b.post(`/portal/casos/${id}/aceptar`, { pay: 'full' });
  const fd = new FormData(); fd.set('part', 'first');
  assert.equal((await fetch(base + `/admin/casos/${id}/pago`, { method: 'POST', headers: { cookie: law.cookie() }, body: fd, redirect: 'manual' })).status, 403);
  assert.deepEqual(state(id), { first: 'none', balance: 'none' });
});

test('a request nobody could answer is a 4xx, not a failure of the server', async () => {
  const b = browser(), form = 'application/x-www-form-urlencoded';
  for (const url of ['/leyes/%E0%A4%A', '/servicios/%E0%A4%A']) assert.equal((await b.get(url)).status, 400, url);
  assert.equal((await b.raw('/ingresar', 'a=' + 'x'.repeat(2e6), form)).status, 413);
  await b.get('/ingresar');
  assert.equal((await b.raw('/ingresar', '_csrf=' + encodeURIComponent('ñ'.repeat(48)), form)).status, 403);
});

test("on Fly the visitor's address is the one Fly names; elsewhere that header is ignored", () => {
  const { clientAddress } = require('../src/security');
  const ipOf = (header) => { const req = Object.create({ ip: '66.241.125.10' }); req.get = () => header; clientAddress(req, {}, () => {}); return req.ip; };
  const had = process.env.FLY_APP_NAME;
  try {
    delete process.env.FLY_APP_NAME;
    assert.equal(ipOf('1.2.3.4'), '66.241.125.10');
    process.env.FLY_APP_NAME = 'prueba';
    assert.equal(ipOf('1.2.3.4'), '1.2.3.4');
    assert.equal(ipOf('2001:db8::1'), '2001:db8::1');
    for (const x of [undefined, '', 'no-es-una-direccion', '1.2.3.4, 5.6.7.8']) assert.equal(ipOf(x), '66.241.125.10');
  } finally { if (had === undefined) delete process.env.FLY_APP_NAME; else process.env.FLY_APP_NAME = had; }
});

test('a backup download that is cut off leaves no copy of the database behind', async () => {
  const backup = require('../src/backup'), { Writable } = require('node:stream');
  const { DATA_DIR, UPLOAD_DIR } = require('../src/db'), left = () => fs.readdirSync(DATA_DIR).filter((n) => /^backup-/.test(n));
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  fs.writeFileSync(path.join(UPLOAD_DIR, 'grande.pdf'), Buffer.alloc(1 << 20));
  const stuck = new Writable({ write() { /* the browser stopped reading */ } });
  stuck.on('error', () => {});
  setTimeout(() => stuck.destroy(), 100);
  await assert.rejects(backup.write(stuck, { id: 1 }, 'Juris'), /cut off/);
  assert.deepEqual(left(), []);
  fs.writeFileSync(path.join(DATA_DIR, 'backup-12-345.db'), 'x');
  backup.sweep();
  assert.deepEqual(left(), []);
  assert.ok(fs.existsSync(path.join(DATA_DIR, 'firm.db')));
  assert.match(backup.readme('Juris', 'hoy'), /borre[^]*firm\.db-wal[^]*delete firm\.db-wal/);
});

test('the law search read in steps finds the same as read at once', async () => {
  const ls = require('../src/law-search'), ask = () => ls.search('despido injustificado', { lang: 'es' }).rows.map((r) => r.law.id);
  ls.reset();
  const once = ask();
  assert.ok(once.length);
  ls.reset(); ls.warm();
  await new Promise((r) => setTimeout(r, 3100));   // some laws read, a search finishes the rest
  assert.deepEqual(ask(), once);
});
