// Emails and app notices (src/notify.js): what they say, who gets them, where each one opens, and how many go out.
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
const { notify, texts, BASE_URL } = require('../src/notify');
const push = require('../src/push');
const P = { ref: 'JR-2026-0001', name: 'Ana', code: '123456', n: 2, mins: 40, days: 30, time: '10:00', day: '24/12', dayEn: '12/24' };
// Only lawyers receive these: Spanish and English
const OFFICE = ['new_case', 'account_close_request', 'case_withdrawn', 'quote_accepted', 'payment_reported', 'consult_bank', 'request_answered', 'consult_cancelled_client', 'consult_requested',
  'file_ready', 'daily_plan', 'call_soon', 'reminder_due', 'invoice_requested', 'doc_signed', 'case_dates_lawyer'];

test('every text: all its languages, a short subject, no amounts, no address of its own', () => {
  for (const [key, t] of Object.entries(texts)) {
    for (const lang of OFFICE.includes(key) ? ['es', 'en'] : ['es', 'en', 'de']) {
      assert.ok(t[lang], `${key} has no ${lang}`);
      const [subject, body] = t[lang].map((f) => f(P));
      assert.ok(subject.length <= 75, `${key} ${lang}: subject of ${subject.length}`);
      assert.doesNotMatch(subject + ' ' + body, /undefined|NaN|RD\$|US\$|\bDOP\b|\bUSD\b|https?:|!|¡|urgente|urgent|dringend/i, `${key} ${lang}`);
    }
  }
});

test('one link in each email, and the closing line fits who reads it', async () => {
  const a = await client();
  const mail = (to, key, p) => { notify(to, key, p); return outbox().at(-1); };
  for (const key of Object.keys(texts)) assert.equal(mail(a.email, key, P).text.match(/https?:\/\/\S+/g).length, 1, key);
  assert.match(mail(a.email, 'new_message', P).text, /use su Oficina Digital/);
  // Someone who may not be able to enter is not sent to the Oficina Digital
  assert.match(mail(a.email, 'email_changed').text, /página de contacto/);
  assert.equal(mail(a.email, 'email_changed').url, BASE_URL + '/contacto');
  assert.doesNotMatch(mail('invitada@test.local', 'share_invite', { name: 'Ana', path: '/invitacion/x' }).text, /use su Oficina Digital/);
  assert.match(mail('lawyer@test.local', 'new_case', P).text, /en el Despacho/);
  // A lawyer who reads German gets a text without German all in English
  run("UPDATE users SET lang = 'de' WHERE email = 'lawyer@test.local'");
  assert.doesNotMatch(mail('lawyer@test.local', 'new_case', P).text, /Öffnen|Abogados|Antworten/);
  run("UPDATE users SET lang = 'es' WHERE email = 'lawyer@test.local'");
});

test('each notice opens the part it is about, and a part that is on the page', async () => {
  const a = await client(), c = newCase(a), law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  run("UPDATE cases SET quote_accepted_at = '2026-01-01T00:00:00.000Z' WHERE id = ?", c);
  run("INSERT INTO case_dates (case_id, kind, on_date, created_at) VALUES (?, 'audiencia', '2099-01-05', '2026-01-01T00:00:00.000Z')", c);
  const page = await html(a.b, `/portal/casos/${c}`), office = await html(law, `/admin/casos/${c}`);
  const check = (to, body, keys) => { for (const [key, part] of Object.entries(keys)) {
    notify(to, key, { ref: 'x', caseId: c });
    assert.equal(new URL(outbox().at(-1).url).hash, '#' + part, key);
    assert.match(body, new RegExp(`id="${part}"`), `${key}: #${part} is not on the page`);
  } };
  check(a.email, page, { new_message: 'mensajes', case_request: 'expediente', leo_reminder: 'expediente', payment_confirmed: 'honorarios', sign_request: 'documentos', new_document: 'documentos', case_date: 'fechas' });
  check('lawyer@test.local', office, { new_message: 'mensajes', payment_reported: 'honorarios', request_answered: 'documentos', doc_signed: 'documentos', file_ready: 'expediente' });
});

test('several messages in a row are one email until they are read; the app notice still comes', async () => {
  const a = await client(), c = newCase(a), law = browser(), url = `/admin/casos/${c}/mensajes`;
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  push.subscribe(a.id, { endpoint: 'https://push.example.test/rafaga', p256dh: 'B'.repeat(87), auth: 'a'.repeat(22), device: 'android' });
  const mails = () => outbox().filter((m) => m.to === a.email && m.key === 'new_message').length, rings = () => push.outbox.filter((m) => m.userId === a.id && /mensaje/.test(m.body)).length;
  for (const body of ['Uno', 'Dos', 'Tres']) await law.post(url, { body });
  assert.equal(mails(), 1); assert.equal(rings(), 3);
  await a.b.get(`/portal/casos/${c}`);                                             // read
  await law.post(url, { body: 'Cuatro' });
  assert.equal(mails(), 2);
  run("UPDATE messages SET created_at = '2026-01-01T00:00:00.000Z' WHERE case_id = ?", c);   // long ago, still unread
  await law.post(url, { body: 'Cinco' });
  assert.equal(mails(), 3);
  // The client's own message in between is no reason to keep quiet to the lawyer
  const firm = () => outbox().filter((m) => m.to === 'lawyer@test.local' && m.key === 'new_message').length, had = firm();
  await a.b.post(`/portal/casos/${c}/mensajes`, { body: 'Gracias' });
  assert.equal(firm(), had + 1);
});

test('asking the client for something says so, and speaks of "un abogado de Juris" before hiring', async () => {
  const a = await client(), c = newCase(a), law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  await law.post(`/admin/casos/${c}/pedir`, { what: 'Copia del pasaporte' });
  let mail = outbox().at(-1);
  assert.equal(mail.key, 'case_request'); assert.match(mail.subject, /Necesitamos algo de usted/);
  assert.match(mail.text, /^Un abogado de Juris le pidió/); assert.doesNotMatch(mail.text, /pasaporte|su abogado/i);
  run("UPDATE cases SET quote_accepted_at = '2026-01-01T00:00:00.000Z' WHERE id = ?", c);
  await law.post(`/admin/casos/${c}/pedir`, { what: 'Otra cosa' });
  mail = outbox().at(-1);
  assert.equal(mail.key, 'case_request'); assert.match(mail.text, /^Su abogado le pidió/);
});

test('a payment confirmation taken back is told to the client', async () => {
  const a = await client(), c = newCase(a), law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  run("UPDATE cases SET quote_accepted_at = '2026-01-01T00:00:00.000Z', payment_status = 'paid' WHERE id = ?", c);
  await law.post(`/admin/casos/${c}/pago/deshacer`);
  const mail = outbox().at(-1);
  assert.equal(mail.key, 'payment_review'); assert.equal(mail.to, a.email); assert.match(mail.url, /#honorarios$/);
  const n0 = outbox().length;
  await law.post(`/admin/casos/${c}/pago/deshacer`);                               // nothing left to undo: no notice
  assert.equal(outbox().length, n0);
});

test('a changed password is told to its owner, from Mi cuenta and from the reset link', async () => {
  const a = await client(), told = () => outbox().filter((m) => m.to === a.email && m.key === 'password_changed');
  await a.b.post('/cuenta/clave', { current: 'no-es-esta-1', password: 'otra-clave-larga-2' });
  assert.equal(told().length, 0);
  await a.b.post('/cuenta/clave', { current: PW, password: 'otra-clave-larga-2' });
  assert.equal(told().length, 1); assert.match(told()[0].url, /\/recuperar$/);
  await browser().post('/recuperar', { email: a.email });
  await browser().post(new URL(outbox().at(-1).url).pathname, { password: 'tercera-clave-larga-3' });
  assert.equal(told().length, 2);
});

test('a company case: its renewal and its video call reach the team, by the reference alone too', async () => {
  const a = await client(), b = await client(), co = require('../src/companies');
  co.create({ id: a.id, email: a.email, name: 'Ana Cliente' }, { name: 'Prueba SRL', rnc: '' });
  const id = get('SELECT MAX(id) AS id FROM companies').id;
  run("INSERT INTO company_members (company_id, user_id, email, name, token, created_at, accepted_at) VALUES (?,?,?,'Berta','t0','2026-01-01T00:00:00.000Z','2026-01-01T00:00:00.000Z')", id, b.id, b.email);
  const c = newCase(a, id), n0 = outbox().length;
  notify(a.email, 'renewal_soon', { ref: get('SELECT ref FROM cases WHERE id = ?', c).ref, days: 30, path: '/portal#renovaciones' });
  assert.deepEqual(outbox().slice(n0).map((m) => m.to).sort(), [a.email, b.email].sort());
  const law = browser(), n1 = outbox().length;
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  await law.post(`/admin/casos/${c}/videollamada`);
  assert.deepEqual(outbox().slice(n1).filter((m) => m.key === 'video_call').map((m) => m.to).sort(), [a.email, b.email].sort());
});

test('what matters only now does not ring a phone days later; a document to sign is not covered by news', async () => {
  const a = await client(), c = newCase(a);
  push.subscribe(a.id, { endpoint: 'https://push.example.test/ahora', p256dh: 'B'.repeat(87), auth: 'a'.repeat(22), device: 'android' });
  const sent = (key, p) => { notify(a.email, key, p); return push.outbox.at(-1); };
  assert.ok(sent('video_call', { caseId: c, path: '/sala/x' }).ttl <= 3600);
  assert.equal(sent('case_update', { ref: 'x', caseId: c }).ttl, undefined);
  assert.equal(sent('case_update', { ref: 'x', caseId: c }).tag, sent('case_status', { ref: 'x', caseId: c }).tag);
  assert.notEqual(sent('sign_request', { ref: 'x', caseId: c }).tag, sent('case_update', { ref: 'x', caseId: c }).tag);
});
