// Mi cuenta and what hangs on it: who can see a client's cases, and that every way in ends when it should.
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
let n = 0;
async function client(email = `cuenta-${++n}@test.local`) {
  const b = browser();
  await b.post('/registro', { name: 'Ana Cliente', email, password: PW, phone: '8095550100', country: 'RD', consent: 'on' });
  return { b, email, id: get('SELECT id FROM users WHERE email = ?', email).id };
}
const newCase = (u, company) => { const c = require('../src/cases').createCase({ id: u.id }, 'srl', 'Quiero constituir una SRL con dos socios.', company); return c.id || c; };
const outbox = () => require('../src/notify').outbox;
const html = async (b, url) => (await b.get(url)).text();
const share = async (o, c, email, extra = {}) => { await o.b.post(`/portal/casos/${c}/familia`, { name: 'Rosa', email, ...extra }); return get('SELECT * FROM case_shares WHERE case_id = ? AND email = ? AND revoked_at IS NULL', c, email); };

test('a new password ends an email change and a reset link asked for before it', async () => {
  const a = await client();
  await a.b.post('/cuenta/correo', { email: 'intruso@test.local', mail_password: PW });
  const link = /\/cuenta\/correo\/[0-9a-f]{64}/.exec(outbox().filter((m) => m.key === 'email_change_confirm').at(-1).text)[0];
  assert.match(await html(a.b, '/cuenta'), /Falta un paso[^]*intruso@test\.local/);
  await browser().post('/recuperar', { email: a.email });
  await a.b.post('/cuenta/clave', { current: PW, password: 'otra-clave-larga-2' });
  await browser().post(link);
  assert.equal(get('SELECT email FROM users WHERE id = ?', a.id).email, a.email);
  assert.equal(get('SELECT COUNT(*) AS n FROM password_resets WHERE user_id = ?', a.id).n, 0);
});

test('an email change that fails says so in its section and keeps the address; a pending one can be cancelled', async () => {
  const a = await client();
  const r = await a.b.post('/cuenta/correo', { email: 'nuevo@test.local', mail_password: 'no-es-esta-1' });
  assert.equal(r.status, 400);
  const page = await r.text();
  assert.match(page, /data-field="mail_password"/);
  assert.match(page, /id="new-email"[^>]*value="nuevo@test\.local"/);
  await a.b.post('/cuenta/correo', { email: 'nuevo@test.local', mail_password: PW });
  await a.b.post('/cuenta/correo', { do: 'cancelar' });
  assert.equal(get('SELECT COUNT(*) AS n FROM email_changes WHERE user_id = ?', a.id).n, 0);
});

test('an account without a password is offered a link to create one, not a field it cannot fill', async () => {
  const a = await client();
  run("UPDATE users SET password_hash = '!' WHERE id = ?", a.id);
  const page = await html(a.b, '/cuenta');
  assert.match(page, /Crear una contraseña/);
  assert.doesNotMatch(page, /name="current"|name="mail_password"/);
});

test('who sees my cases: listed for the owner only; send again; remove; the follower can leave', async () => {
  const a = await client(), rosa = await client(), other = await client();
  const c = newCase(a), s = await share(a, c, rosa.email);
  assert.match(await html(a.b, '/cuenta'), new RegExp(`Quién ve mis casos[^]*${rosa.email}`));
  assert.doesNotMatch(await html(other.b, '/cuenta'), new RegExp(rosa.email));
  const sent = outbox().length;
  await a.b.post(`/portal/casos/${c}/familia`, { action: 'resend', share: String(s.id), back: 'cuenta' });
  assert.ok(outbox().slice(sent).some((m) => m.key === 'share_invite' && m.to === rosa.email && m.url.endsWith(s.token)));
  // neither the invited person nor a stranger can manage the access or use the invitation of another
  for (const x of [rosa, other]) assert.equal((await x.b.post(`/portal/casos/${c}/familia`, { action: 'remove', share: String(s.id) })).status, 404);
  const wrong = await other.b.get('/invitacion/' + s.token);
  assert.equal(wrong.status, 403);
  assert.match(await wrong.text(), /name="next" value="\/invitacion\//);
  assert.equal((await other.b.post('/salir', { next: '/invitacion/' + s.token })).headers.get('location'), '/invitacion/' + s.token);
  assert.equal((await rosa.b.get('/invitacion/' + s.token)).headers.get('location'), `/portal/compartidos/${c}`);
  assert.equal((await rosa.b.get(`/portal/compartidos/${c}`)).status, 200);
  assert.equal((await rosa.b.get(`/portal/casos/${c}`)).status, 404);
  await rosa.b.post(`/portal/compartidos/${c}/salir`);
  assert.equal((await rosa.b.get(`/portal/compartidos/${c}`)).status, 404);
  const back = await share(a, c, rosa.email);
  assert.equal((await a.b.post(`/portal/casos/${c}/familia`, { action: 'remove', share: String(back.id), back: 'cuenta' })).headers.get('location'), '/cuenta#acceso');
  assert.equal((await rosa.b.get('/invitacion/' + back.token)).status, 404);
});

test('signing out never sends anyone off the site', async () => {
  const a = await client();
  assert.equal((await a.b.post('/salir', { next: '//evil.example' })).headers.get('location'), '/');
});

test('company: errors stay in their form, roles are said, and someone removed sees nothing of the company anywhere', async () => {
  const boss = await client(), m = await client(), later = await client();
  await boss.b.post('/portal/empresa', { name: 'Colmado La Prueba SRL' });
  const co = get('SELECT MAX(id) AS id FROM companies').id;
  const bad = await boss.b.post(`/portal/empresa/${co}/invitar`, { name: 'Luis', email: 'sin-arroba' });
  assert.equal(bad.status, 400);
  assert.match(await bad.text(), /class="co-more" open[^]*correo electrónico válido[^]*value="Luis"[^]*value="sin-arroba"/);
  for (const x of [m, later]) await boss.b.post(`/portal/empresa/${co}/invitar`, { name: 'Luis', email: x.email });
  const row = (x) => get('SELECT * FROM company_members WHERE company_id = ? AND email = ?', co, x.email);
  const sent = outbox().length;
  await boss.b.post(`/portal/empresa/${co}/miembros/${row(m).id}/reenviar`);
  assert.ok(outbox().slice(sent).some((x) => x.key === 'company_invite' && x.to === m.email));
  await m.b.get('/empresa/invitacion/' + row(m).token);
  assert.equal((await m.b.post(`/portal/empresa/${co}/miembros/${row(later).id}/reenviar`)).status, 404);   // a member does not manage the team
  const c = newCase(m, co), ref = get('SELECT ref FROM cases WHERE id = ?', c).ref;
  assert.match(await html(m.b, '/portal/mi-abogado'), new RegExp(ref));
  await boss.b.post(`/portal/empresa/${co}/miembros/${row(m).id}/quitar`);
  for (const url of ['/portal', '/portal/mi-abogado', '/portal/consulta', '/portal/empresa', '/cuenta', '/portal/documentos', '/portal/pagos', `/portal/buscar?q=${ref}`, '/cuenta/mis-datos.json'])
    assert.doesNotMatch((await html(m.b, url)).replaceAll(`q=${ref}`, '').replaceAll(`value="${ref}"`, ''), new RegExp(`/casos/${c}\\b|<option value="${c}"|<small>${ref}`), url);
  const { listSlots, book } = require('../src/slots');
  assert.match(book({ id: m.id }, { slot: listSlots()[0].slots[0], mode: 'video', topic: 'Consulta', caseId: c }).error[0], /Caso no válido/);
});

test('closing an account ends the access of the people it let in, and the team keeps an administrator', async () => {
  const boss = await client(), m = await client(), rosa = await client();
  await boss.b.post('/portal/empresa', { name: 'Cierre SRL' });
  const co = get('SELECT MAX(id) AS id FROM companies').id;
  await boss.b.post(`/portal/empresa/${co}/invitar`, { name: 'Luis', email: m.email });
  await m.b.get('/empresa/invitacion/' + get('SELECT token FROM company_members WHERE email = ?', m.email).token);
  const c = newCase(boss), s = await share(boss, c, rosa.email);
  await rosa.b.get('/invitacion/' + s.token);
  assert.match(await html(boss.b, '/cuenta'), /Tiene 1 caso sin terminar/);
  // asked twice: one request, one notice
  const sent = outbox().length;
  await boss.b.post('/cuenta/cerrar'); await boss.b.post('/cuenta/cerrar');
  assert.equal(outbox().slice(sent).filter((x) => x.key === 'account_close_request').length, 1);
  assert.equal((await rosa.b.get(`/portal/compartidos/${c}`)).status, 200);   // asking changes nothing yet
  require('../src/account-close').close(boss.id);
  assert.equal((await rosa.b.get(`/portal/compartidos/${c}`)).status, 404);
  assert.ok(require('../src/companies').isAdmin(co, m.id));
  assert.equal(require('../src/companies').membership(co, boss.id), undefined);
});

test('expiry dates: a day that does not exist is refused; the answer promises only a reminder that will go out', async () => {
  const a = await client();
  const save = async (body) => { const r = await a.b.post('/cuenta/vencimientos', body); return r.status === 400 ? r.text() : html(a.b, '/cuenta'); };
  assert.match(await save({ passport_expires: '2031-02-31' }), /ese día no existe/);
  assert.equal(get('SELECT passport_expires AS d FROM users WHERE id = ?', a.id).d, null);
  assert.match(await save({ passport_expires: '2031-02-28' }), /Le avisaremos antes de que venza/);
  assert.match(await save({ passport_expires: '2021-02-28' }), /Esa fecha ya pasó/);
  assert.match(await save({}), /No tiene fechas anotadas/);
  await a.b.post('/cuenta/avisos', { messages_email: 'on' });
  assert.match(await save({ cedula_expires: '2031-02-28' }), /Tiene apagados los recordatorios/);
});
