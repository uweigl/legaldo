// End-to-end flow over HTTP against a throwaway database.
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

const account = (email) => ({ name: 'Ana Cliente', email, password: 'una-clave-larga', phone: '8095550100', country: 'RD', consent: 'on' });
const intake = (email) => ({ ...account(email), service: 'srl', description: 'Quiero constituir una SRL con dos socios en Santo Domingo.' });

test('public pages render in Spanish and English', async () => {
  const b = browser();
  for (const url of ['/', '/servicios', '/empezar', '/ingresar', '/registro', '/privacidad', '/terminos']) {
    const res = await b.get(url);
    assert.equal(res.status, 200, url);
  }
  assert.match(await (await b.get('/')).text(), /Empezar mi caso/);
  await b.get('/lang/en');
  assert.match(await (await b.get('/')).text(), /Start my case/);
  assert.equal((await b.get('/no-existe')).status, 404);
});

test('language switch never redirects off-site', async () => {
  const res = await browser().get('/lang/en?next=//evil.example');
  assert.equal(res.headers.get('location'), '/');
});

test('POST without CSRF token is rejected', async () => {
  const b = browser();
  await b.get('/');
  const res = await b.post('/empezar', intake('nocsrf@test.local'), { csrf: false });
  assert.equal(res.status, 403);
  assert.equal(get('SELECT 1 AS x FROM users WHERE email = ?', 'nocsrf@test.local'), undefined);
});

test('portal and admin require sign-in', async () => {
  const b = browser();
  assert.match((await b.get('/portal')).headers.get('location'), /^\/ingresar/);
  assert.match((await b.get('/admin')).headers.get('location'), /^\/ingresar/);
});

test('intake errors: listed in page order, entries kept, fee summarised before sending', async () => {
  const b = browser();
  // Everything wrong at once: the summary reads top to bottom, with the consent box last
  let res = await b.post('/empezar', { service: '', description: 'corto', name: 'Ana Pérez', email: 'ana@', phone: '+1 809 555 0100', password: 'x' });
  assert.equal(res.status, 400);
  let html = await res.text();
  const order = [...html.matchAll(/<li data-field="([a-z]+)">/g)].map((m) => m[1]);
  assert.deepEqual(order, ['service', 'description', 'email', 'password', 'consent']);
  assert.match(html, /Revise 5 cosas para continuar/);
  // What was typed comes back (never the password)
  assert.match(html, /value="Ana Pérez"/);
  assert.match(html, /value="\+1 809 555 0100"/);
  assert.match(html, />corto<\/textarea>/);
  assert.doesNotMatch(html, /name="password"[^>]*value=/);
  // One error: no count line
  res = await b.post('/empezar', { ...intake('one-error@test.local'), consent: '' });
  html = await res.text();
  assert.equal(res.status, 400);
  assert.doesNotMatch(html, /cosas para continuar/);
  assert.match(html, /<input type="checkbox" id="consent" name="consent" required  aria-invalid="true"/);

  // The chosen service and its published fee are repeated by the send button, the catch-all included
  html = await (await b.get('/empezar?servicio=srl')).text();
  assert.match(html, /data-intake-sum-name>Constitución de SRL</);
  assert.match(html, /data-intake-sum-price>RD\$50,000</);
  html = await (await b.get('/empezar?servicio=otro')).text();
  assert.match(html, /data-intake-sum-price>RD\$2,500 por la evaluación de su asunto</);
  html = await (await b.get('/empezar')).text();
  assert.match(html, /data-intake-sum-name>Todavía no lo ha elegido</);
  // Contact fields ask phones for the right keyboard and leave email unchanged by autocorrect
  assert.match(html, /id="email"[^>]*autocapitalize="off"[^>]*spellcheck="false"/);
  assert.match(html, /id="phone"[^>]*type="tel"[^>]*inputmode="tel"/);
});

test('intake errors reach every visitor: under the field, linked, and saying what is missing', async () => {
  const b = browser();
  let html = await (await b.post('/empezar', { service: '', description: 'corto', name: 'Ana Pérez', email: 'ana@gmail', password: 'x' })).text();
  // written by the server, so they are there without JavaScript
  for (const f of ['service', 'description', 'email', 'password', 'consent']) assert.match(html, new RegExp(`<p class="field-error" id="err-${f}">`), f);
  assert.match(html, /<li data-field="service"><a href="#svc-picker">/);
  assert.match(html, /<li data-field="email"><a href="#email">El correo está incompleto/);
  assert.match(html, /id="email"[^>]*aria-invalid="true" aria-describedby="err-email"/);
  assert.match(html, /id="password"[^>]*aria-describedby="pw-hint err-password"/);
  html = await (await b.post('/empezar', { ...intake('x@test.local'), email: 'ana.gmail.com' })).text();
  assert.match(html, /falta la @/);
  // The password was fine but is never sent back: said beside its box
  assert.match(html, /id="pw-again">Por seguridad no conservamos/);
  assert.doesNotMatch(await (await b.get('/empezar')).text(), /field-error|aria-invalid|pw-again/);
  assert.match(await (await b.post('/empezar/varios', { evento: require('../config/life-events')[0].id, description: 'x' })).text(), /href="#ms-list"/);
});

test('a long story with many lines arrives whole', async () => {
  const b = browser(), text = Array(400).fill('Una línea.').join('\r\n') + ' FIN';   // 4,403 as the box counts, more as sent
  const long = 'x'.repeat(5000 - 4 - 400) + '\r\n'.repeat(400) + ' FIN';   // exactly 5,000 as the box counts
  for (const [i, t] of [text, long].entries()) {
    const res = await b.post('/empezar', i ? { service: 'srl', description: t, consent: 'on' } : { ...intake('largo@test.local'), description: t });
    const row = get('SELECT description AS d FROM cases WHERE id = ?', res.headers.get('location').split('/').pop());
    assert.match(row.d, / FIN$/); assert.doesNotMatch(row.d, /\r/);
  }
});

test('a first form sent twice opens the case it made; anyone else is told the email is taken', async () => {
  const form = intake('doble@test.local');
  const url = (await browser().post('/empezar', form)).headers.get('location');
  const second = browser(), res = await second.post('/empezar', form);
  assert.equal(res.headers.get('location'), url);
  assert.equal((await second.get(url)).status, 200);
  assert.equal(get("SELECT COUNT(*) AS n FROM cases c JOIN users u ON u.id = c.user_id WHERE u.email = 'doble@test.local'").n, 1);
  for (const other of [{ password: 'otra-clave-9' }, { description: 'Otra cosa muy distinta que contarles.' }]) {
    const r2 = await browser().post('/empezar', { ...form, ...other });
    assert.equal(r2.status, 400);
    assert.match(await r2.text(), /role="alert" tabindex="-1" data-existing/);
  }
});

test('correcting typos never uses up the attempts; complete forms do, and then nothing is told about an email', async () => {
  process.env.RATE_LIMIT = 'on';
  try {
    const b = browser(), taken = { ...intake('doble@test.local'), password: 'otra-clave-9' };
    for (let i = 0; i < 14; i++) assert.equal((await b.post('/empezar', { ...taken, email: 'mal' })).status, 400);
    for (let i = 0; i < 10; i++) assert.equal((await b.post('/empezar', taken)).status, 400);
    const res = await b.post('/empezar', taken), html = await res.text();
    assert.equal(res.status, 429);
    assert.match(html, /Espere una hora/);
    assert.doesNotMatch(html, /data-existing/);
  } finally { process.env.RATE_LIMIT = 'off'; }
});

test('full case lifecycle: intake, quote, acceptance, payment, documents, isolation', async () => {
  const ana = browser();
  let res = await ana.post('/empezar', intake('ana@test.local'));
  assert.equal(res.status, 302);
  const caseUrl = res.headers.get('location');
  assert.match(caseUrl, /^\/portal\/casos\/\d+$/);
  const caseId = caseUrl.split('/').pop();
  let html = await (await ana.get(caseUrl)).text();
  assert.match(html, /JR-\d{4}-\d{4}/);
  assert.match(html, /Constitución de SRL/);
  // Published price: no quote to wait for
  assert.match(html, /RD\$50,000/);
  assert.match(html, /Contratar no (le )?cobra nada/);
  assert.equal(get('SELECT status AS s FROM cases WHERE id = ?', caseId).s, 'quoted');
  // While deciding, the first document's upload box is right in Leo's card
  assert.match(html, /class="leo-pre-docs"[\s\S]*?<form method="post" action="\/portal\/casos\/\d+\/documentos" enctype="multipart\/form-data"[^>]*>\s*<input type="hidden" name="_csrf" value="[^"]+"><input type="hidden" name="slot" value="0">/);

  // Validation: weak password and duplicate email are refused
  res = await browser().post('/empezar', { ...intake('weak@test.local'), password: 'short' });
  assert.equal(res.status, 400);
  res = await browser().post('/empezar', { ...intake('ana@test.local'), password: 'otra-clave-larga' });
  assert.equal(res.status, 400);

  // Message + document from the client
  await ana.post(`${caseUrl}/mensajes`, { body: '<script>alert(1)</script> Hola' });
  res = await ana.upload(`${caseUrl}/documentos`, 'cédula.pdf', '%PDF-1.4 test');
  assert.equal(res.status, 302);
  html = await (await ana.get(caseUrl)).text();
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt; Hola/);
  assert.match(html, /cédula\.pdf/);
  const docUrl = html.match(/\/portal\/archivos\/\d+/)[0];

  // Uploads: bad type and missing CSRF are refused
  await ana.upload(`${caseUrl}/documentos`, 'virus.exe', 'MZ');
  assert.equal(get('SELECT COUNT(*) AS n FROM documents').n, 1);
  res = await ana.upload(`${caseUrl}/documentos`, 'x.pdf', 'x', { csrf: false });
  assert.equal(res.status, 403);
  assert.equal(get('SELECT COUNT(*) AS n FROM documents').n, 1);

  // Another client cannot see Ana's case, file, or the admin area
  const eve = browser();
  await eve.post('/registro', account('eve@test.local'));
  assert.equal((await eve.get(caseUrl)).status, 404);
  assert.equal((await eve.get(docUrl)).status, 404);
  assert.equal((await eve.post(`${caseUrl}/mensajes`, { body: 'hi' })).status, 404);
  assert.equal((await eve.get('/admin')).status, 404);
  assert.equal((await eve.post(`/admin/casos/${caseId}/estado`, { status: 'closed' })).status, 404);

  // Lawyer signs in, reviews, quotes
  const law = browser();
  res = await law.post('/ingresar', { email: 'lawyer@test.local', password: 'wrong-password' });
  assert.equal(res.status, 401);
  res = await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  assert.equal(res.headers.get('location'), '/admin');
  html = await (await law.get('/admin')).text();
  assert.match(html, /Ana Cliente/);
  assert.equal((await law.get(docUrl)).status, 200);
  await law.post(`/admin/casos/${caseId}/estado`, { status: 'in_progress', note: 'Revisando sus documentos.' });
  await law.post(`/admin/casos/${caseId}/notas`, { notes: 'NOTA-SECRETA-INTERNA' });

  // Client sees the quote (never the internal notes), accepts, reports payment
  html = await (await ana.get(caseUrl)).text();
  assert.match(html, /RD\$50,000/);
  assert.match(html, /Revisando sus documentos\./);
  assert.doesNotMatch(html, /NOTA-SECRETA-INTERNA/);
  assert.doesNotMatch(html, /Transfiera a esta cuenta|Datos para la transferencia/);
  await ana.post(`${caseUrl}/aceptar`);
  html = await (await ana.get(caseUrl)).text();
  assert.match(html, /Transfiera a esta cuenta|Datos para la transferencia/);
  assert.match(html, /Para empezar · 50%/);   // RD$50,000 goes in two halves
  assert.match(html, /RD\$25,000/);
  assert.equal(get('SELECT pay_split AS s FROM cases WHERE id = ?', caseId).s, 1);
  await ana.upload(`${caseUrl}/pago`, 'comprobante.png', 'png');
  assert.equal(get('SELECT payment_status AS p FROM cases WHERE id = ?', caseId).p, 'reported');

  // Lawyer confirms payment; case moves to in progress
  await law.post(`/admin/casos/${caseId}/pago`);
  const row = get('SELECT status, payment_status FROM cases WHERE id = ?', caseId);
  assert.deepEqual({ ...row }, { status: 'in_progress', payment_status: 'paid' });

  // Between the halves the client has nothing to pay; a stray report is ignored
  html = await (await ana.get(caseUrl)).text();
  assert.match(html, /No tiene nada que pagar ahora/);
  // When the case is finished the balance is asked for, reported and confirmed
  await law.post(`/admin/casos/${caseId}/estado`, { status: 'completed', note: 'Listo.' });
  html = await (await ana.get(caseUrl)).text();
  assert.match(html, /Pague la segunda mitad/);
  await ana.upload(`${caseUrl}/pago`, 'saldo.png', 'png');
  assert.equal(get('SELECT balance_status AS b FROM cases WHERE id = ?', caseId).b, 'reported');
  await law.post(`/admin/casos/${caseId}/pago`);
  assert.equal(get('SELECT balance_status AS b FROM cases WHERE id = ?', caseId).b, 'paid');
  html = await (await ana.get(caseUrl)).text();
  assert.match(html, /Honorarios pagados por completo/);

  // Receipts for both confirmed halves; an invoice with an NCF asked for, then sent from Cobros
  const ref = get('SELECT ref FROM cases WHERE id = ?', caseId).ref;
  html = await (await ana.get('/portal/pagos')).text();
  assert.match(html, new RegExp(`R-${ref}-1`)); assert.match(html, new RegExp(`R-${ref}-2`));
  html = await (await ana.get(`${caseUrl}/recibo/1`)).text();
  assert.match(html, /Recibo de pago/); assert.match(html, /RD\$25,000/); assert.match(html, /No es una factura con comprobante fiscal/);
  assert.equal((await ana.get(`${caseUrl}/recibo/3`)).status, 404);
  assert.equal((await eve.get(`${caseUrl}/recibo/1`)).status, 404);
  const asks = () => get('SELECT COUNT(*) AS n FROM invoice_requests').n;
  await eve.post('/portal/factura', { case_id: caseId, part: 1, billing_name: 'Eve SRL', billing_id: '101012345' });
  await ana.post('/portal/factura', { case_id: caseId, part: 1, billing_name: 'Ana SRL', billing_id: '12345' });
  assert.equal(asks(), 0);
  const { outbox } = require('../src/notify');
  const sent = outbox.length;
  await ana.post('/portal/factura', { case_id: caseId, part: 1, billing_name: 'Ana Consultores SRL', billing_id: '1-01-01234-5' });
  await ana.post('/portal/factura', { case_id: caseId, part: 1, billing_name: 'Ana Consultores SRL', billing_id: '101012345' });
  assert.equal(asks(), 1);
  assert.equal(get('SELECT billing_id AS t FROM users WHERE email = ?', 'ana@test.local').t, '101012345');
  const ask = outbox.slice(sent).find((m) => m.key === 'invoice_requested');
  assert.ok(ask && ask.to === 'lawyer@test.local'); assert.doesNotMatch(ask.text, /RD\$|Ana Consultores|101012345/);
  html = await (await law.get('/admin/cobros')).text();
  assert.match(html, /Ana Consultores SRL/); assert.match(html, /1-01-01234-5/);
  const qid = get('SELECT id FROM invoice_requests').id;
  res = await law.upload(`/admin/facturas/${qid}`, 'factura-B01.pdf', '%PDF-1.4 factura');
  assert.equal(res.status, 302);
  const q = get('SELECT done_at, doc_id FROM invoice_requests WHERE id = ?', qid);
  assert.ok(q.done_at && q.doc_id); assert.equal(get('SELECT label FROM documents WHERE id = ?', q.doc_id).label, 'invoice');
  const ready = outbox.slice(sent).find((m) => m.key === 'invoice_sent');
  assert.ok(ready && ready.to === 'ana@test.local'); assert.doesNotMatch(ready.text, /RD\$/);
  html = await (await ana.get('/portal/pagos')).text();
  assert.match(html, new RegExp(`/portal/archivos/${q.doc_id}`));
  assert.equal((await ana.get(`/portal/archivos/${q.doc_id}`)).status, 200);

  // Voice notes: audio only, on the client's own case, kept out of the document lists, played from the thread
  const notes = () => get('SELECT COUNT(*) AS n FROM messages WHERE doc_id IS NOT NULL').n;
  res = await ana.upload(`${caseUrl}/nota-de-voz`, 'nota.pdf', '%PDF-1.4', { fields: { secs: '5' } });
  assert.equal(res.status, 400);
  res = await eve.upload(`${caseUrl}/nota-de-voz`, 'nota.webm', 'webm', { fields: { secs: '5' } });
  assert.equal(res.status, 404);
  res = await ana.upload(`${caseUrl}/nota-de-voz`, 'nota.webm', 'webm', { csrf: false, fields: { secs: '5' } });
  assert.equal(res.status, 403);
  assert.equal(notes(), 0);
  res = await ana.upload(`${caseUrl}/nota-de-voz`, 'nota-de-voz.webm', 'webm-audio', { fields: { secs: '9999' } });
  assert.equal(res.status, 200);
  const note = get('SELECT body, doc_id FROM messages WHERE doc_id IS NOT NULL');
  assert.equal(note.body, '🎤 5:00');
  html = await (await ana.get(caseUrl)).text();
  assert.match(html, new RegExp(`/portal/archivos/${note.doc_id}\\?oir=1`));
  assert.doesNotMatch(await (await ana.get('/portal/documentos')).text(), /nota-de-voz\.webm/);
  res = await ana.get(`/portal/archivos/${note.doc_id}?oir=1`);
  assert.equal(res.headers.get('content-type'), 'audio/webm');
  res = await law.upload(`/admin/casos/${caseId}/nota-de-voz`, 'respuesta.m4a', 'm4a', { fields: { secs: '12' } });
  assert.equal(res.status, 200);
  assert.equal(notes(), 2);

  // Sign out ends the session
  await ana.post('/salir');
  assert.equal((await ana.get(caseUrl)).status, 302);
});

test('consultation booking: valid slots only, no double booking', async () => {
  const a = browser();
  const b = browser();
  await a.post('/registro', account('a@test.local'));
  await b.post('/registro', account('b@test.local'));
  const slot = listSlots()[0].slots[0];

  let res = await a.post('/portal/consulta', { slot: '2020-01-01T13:00:00.000Z', mode: 'video', topic: 'Consulta general' });
  assert.equal(get('SELECT COUNT(*) AS n FROM consultations').n, 0);

  res = await a.post('/portal/consulta', { slot, mode: 'whatsapp', topic: 'Consulta sobre herencia', lang: 'de' });
  assert.match(res.headers.get('location'), /^\/portal\/consultas\/\d+\/pago$/);
  await b.post('/portal/consulta', { slot, mode: 'video', topic: 'Otra consulta' });
  assert.equal(get('SELECT lang FROM consultations').lang, 'de');              // held in the language the client chose
  assert.equal(get('SELECT COUNT(*) AS n FROM consultations').n, 1);
  assert.ok(!listSlots().some((d) => d.slots.includes(slot)));

  const id = get('SELECT id FROM consultations').id;
  // Without bank details on the site, the client asks for them here: one task in the lawyer's plan, however often they tap
  assert.equal((await b.post(`/portal/consultas/${id}/datos`)).status, 404);
  await a.post(`/portal/consultas/${id}/datos`);
  await a.post(`/portal/consultas/${id}/datos`);
  assert.equal(get(`SELECT COUNT(*) AS n FROM reminders WHERE text LIKE ? AND done_at IS NULL`, `%consulta C-${id} %`).n, 1);
  // Cancelling frees the slot again
  await b.post(`/portal/consultas/${id}/cancelar`); // not the owner: no effect
  assert.equal(get('SELECT status AS s FROM consultations WHERE id = ?', id).s, 'requested');
  await a.post(`/portal/consultas/${id}/cancelar`);
  assert.ok(listSlots().some((d) => d.slots.includes(slot)));
});

test('a visitor sees the open times before any account, and books and signs up in one form', async () => {
  const v = browser();
  let res = await v.get('/portal/consulta?tema=herencia');
  assert.equal(res.headers.get('location'), '/consulta?tema=herencia');        // no sign-up wall
  res = await v.get('/consulta?tema=herencia');
  const html = await res.text();
  assert.equal(res.status, 200);
  assert.match(html, /name="slot"/);
  assert.match(html, /action="\/consulta"/);
  assert.match(html, />herencia<\/textarea>/);
  const slot = listSlots()[0].slots[0];
  // A missing piece re-shows the page with the chosen time still chosen, and creates nothing
  res = await v.post('/consulta', { slot, mode: 'video', topic: 'Consulta sobre una herencia', name: 'Ana Pérez', email: 'visita@test.local', password: 'clave-segura-1' });
  assert.equal(res.status, 400);
  assert.match(await res.text(), new RegExp('value="' + slot.replace(/\./g, '\\.') + '" required checked'));
  assert.equal(get('SELECT COUNT(*) AS n FROM users WHERE email = ?', 'visita@test.local').n, 0);
  res = await v.post('/consulta', { slot, mode: 'video', topic: 'Consulta sobre una herencia', name: 'Ana Pérez', email: 'visita@test.local', password: 'clave-segura-1', consent: 'on', lang: 'en' });
  assert.match(res.headers.get('location'), /^\/portal\/consultas\/\d+\/pago$/);
  const k = get('SELECT k.*, u.email FROM consultations k JOIN users u ON u.id = k.user_id WHERE k.starts_at = ? AND k.status = ?', slot, 'requested');
  assert.equal(k.email, 'visita@test.local');
  assert.equal(k.lang, 'en');
  assert.equal((await v.get(res.headers.get('location'))).status, 200);   // signed in, on the payment page
  // The same email again is offered the sign-in, not a second account
  const w = browser();
  res = await w.post('/consulta', { slot: listSlots()[0].slots[0], mode: 'video', topic: 'Otra consulta', name: 'Ana Pérez', email: 'visita@test.local', password: 'clave-segura-1', consent: 'on' });
  assert.equal(res.status, 400);
  const again = await res.text();
  assert.match(again, /ingresar\?correo=visita%40test.local/);
  // ...and the time picked comes along through the sign-in, or he is told it is gone
  const next = decodeURIComponent(/ingresar\?correo=[^"]*?next=([^"]+)"/.exec(again)[1]);
  assert.equal(new URL(next, 'http://x').searchParams.get('hora'), listSlots()[0].slots[0]);
  await w.post('/ingresar', { email: 'visita@test.local', password: 'clave-segura-1' });
  assert.match(await (await w.get(next)).text(), new RegExp(`value="${listSlots()[0].slots[0]}" required checked`));
  assert.match(await (await w.get('/portal/consulta?hora=2020-01-01T13:00:00.000Z')).text(), /ya no está libre/);
  delete w.jar.sid;   // signed out again
  // Changing a booked consultation still needs the account
  assert.match((await w.get('/portal/consulta?cambiar=' + k.id)).headers.get('location'), /^\/registro/);
  run('DELETE FROM consultations');
});

test('booking: what was chosen survives an error, a changed number is saved, a late receipt keeps a free time', async () => {
  const c = browser();
  await c.post('/registro', account('booking@test.local'));
  const free = () => listSlots().flatMap((d) => d.slots);
  const [one, two, three] = free().slice(-3);
  // An error brings back the time, the language and the topic
  let to = (await c.post('/portal/consulta', { slot: one, mode: 'phone', topic: 'Consulta sobre un terreno', lang: 'de', call_phone: '12' })).headers.get('location');
  let html = await (await c.get(to)).text();
  assert.match(html, new RegExp(`value="${one}" required checked`));
  assert.match(html, /name="lang" value="de" checked/);
  assert.match(html, />Consulta sobre un terreno<\/textarea>/);
  // Two unpaid holds: the page says so instead of a form that would be refused
  to = (await c.post('/portal/consulta', { slot: one, mode: 'video', topic: 'Consulta sobre un terreno' })).headers.get('location');
  html = await (await c.get('/portal/consulta')).text();
  assert.ok(html.includes(`href="${to}"`) && html.includes('data-ux4-book'));
  await c.post('/portal/consulta', { slot: two, mode: 'video', topic: 'Otra consulta más' });
  html = await (await c.get('/portal/consulta')).text();
  assert.doesNotMatch(html, /data-ux4-book/);
  // Moving an unpaid hold to a call saves the new number, goes on to the payment, and does not call the lawyer yet
  const { outbox } = require('../src/notify');
  const id = Number(/consultas\/(\d+)/.exec(to)[1]), asked = outbox.filter((m) => m.key === 'consult_requested').length;
  const moved = await c.post(`/portal/consultas/${id}/reprogramar`, { slot: three, mode: 'whatsapp', topic: 'Consulta sobre un terreno', call_phone: '+34 600 111 222' });
  assert.equal(moved.headers.get('location'), to);
  assert.equal(get('SELECT phone FROM users WHERE email = ?', 'booking@test.local').phone, '+34 600 111 222');
  assert.equal(outbox.filter((m) => m.key === 'consult_requested').length, asked);
  // The hold ran out, then the receipt arrives: the time is kept while nobody took it
  run('UPDATE consultations SET created_at = ? WHERE id = ?', new Date(Date.now() - 30 * 3600e3).toISOString(), id);
  await c.upload(to, 'comprobante.png', 'png');
  assert.deepEqual({ ...get('SELECT status, pay_status FROM consultations WHERE id = ?', id) }, { status: 'requested', pay_status: 'reported' });
  // ...but a hold whose time somebody else has now is not revived
  const late = get('SELECT id FROM consultations WHERE starts_at = ? AND status = ?', two, 'requested').id;
  run('UPDATE consultations SET created_at = ? WHERE id = ?', new Date(Date.now() - 30 * 3600e3).toISOString(), late);
  const d = browser();
  await d.post('/registro', account('booking2@test.local'));
  await d.post('/portal/consulta', { slot: two, mode: 'video', topic: 'Consulta de otra persona' });
  await c.upload(`/portal/consultas/${late}/pago`, 'comprobante.png', 'png');
  assert.equal(get('SELECT status FROM consultations WHERE id = ?', late).status, 'cancelled');
  // A confirmed consultation whose hour has come is no longer the client's to cancel
  run(`UPDATE consultations SET status = 'confirmed', starts_at = ? WHERE id = ?`, new Date(Date.now() - 60e3).toISOString(), id);
  await c.post(`/portal/consultas/${id}/cancelar`);
  assert.equal(get('SELECT status FROM consultations WHERE id = ?', id).status, 'confirmed');
  // A visitor's time in the address is kept, or said to be gone
  const v = browser();
  assert.match(await (await v.get('/consulta?hora=' + free()[0])).text(), new RegExp(`value="${free()[0]}" required checked`));
  assert.match(await (await v.get('/consulta?hora=2020-01-01T13:00:00.000Z')).text(), /ya no está libre/);
  run('DELETE FROM consultations');
});

test('consultation is paid to book: hold, receipt, lawyer verifies, then confirms; unpaid holds expire', async () => {
  const { expireHolds } = require('../src/slots');
  const c = browser();
  await c.post('/registro', account('pay@test.local'));
  const slot = listSlots()[0].slots[1];
  let res = await c.post('/portal/consulta', { slot, mode: 'video', topic: 'Consulta sobre un contrato' });
  const payUrl = res.headers.get('location');
  const k = get('SELECT * FROM consultations WHERE starts_at = ?', slot);
  assert.equal(k.pay_status, 'due');
  let html = await (await c.get(payUrl)).text();
  assert.match(html, /Pague para reservar/);
  assert.match(html, /C-\d+/);

  // The lawyer is not asked to confirm an unpaid hold, and cannot confirm it.
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  await law.post(`/admin/consultas/${k.id}`, { action: 'confirm', meeting_link: 'https://meet.google.com/abc-defg-hij' });
  assert.equal(get('SELECT status FROM consultations WHERE id = ?', k.id).status, 'requested');

  res = await c.upload(payUrl, 'comprobante.png', 'png');
  assert.equal(get('SELECT pay_status FROM consultations WHERE id = ?', k.id).pay_status, 'reported');
  res = await law.get(`/admin/consultas/${k.id}/comprobante`);
  assert.equal(res.status, 200);
  await law.post(`/admin/consultas/${k.id}`, { action: 'paid' });
  await law.post(`/admin/consultas/${k.id}`, { action: 'confirm', meeting_link: 'https://meet.google.com/abc-defg-hij' });
  assert.equal(get('SELECT status FROM consultations WHERE id = ?', k.id).status, 'confirmed');

  // Another client's hold that is never paid frees its time after the hold period.
  const d = browser();
  await d.post('/registro', account('nopay@test.local'));
  const slot2 = listSlots()[0].slots[1];
  await d.post('/portal/consulta', { slot: slot2, mode: 'video', topic: 'Consulta que no se paga' });
  assert.ok(!listSlots().some((x) => x.slots.includes(slot2)));
  // one calm note while a few hours of the hold are left (in the daytime), and one when the time is freed
  const { outbox } = require('../src/notify'), slots = require('../src/slots'), jobs = require('../src/office-jobs');
  const hold = get('SELECT * FROM consultations WHERE starts_at = ? ORDER BY id DESC', slot2), ends = slots.holdEnds(hold);
  const mine = (key) => outbox.filter((m) => m.to === 'nopay@test.local' && m.key === key).length;
  const local = (t) => new Date(t + require('../config/firm').utcOffsetHours * 3600e3).getUTCHours();
  let when = null;
  for (let t = ends - 5.5 * 3600e3; t < ends; t += 1800e3) if (local(t) >= 8 && local(t) < 21) { when = t; break; }
  jobs.tick(new Date(ends - 8 * 3600e3));
  assert.equal(mine('consult_hold_soon'), 0);                                  // not yet
  if (when) { jobs.tick(new Date(when)); jobs.tick(new Date(when + 60e3)); assert.equal(mine('consult_hold_soon'), 1); }
  expireHolds(new Date(Date.now() + 25 * 3600e3));
  assert.equal(get('SELECT status FROM consultations WHERE starts_at = ? ORDER BY id DESC', slot2).status, 'cancelled');
  assert.equal(mine('consult_hold_lapsed'), 1);
  expireHolds(new Date(Date.now() + 26 * 3600e3));
  assert.equal(mine('consult_hold_lapsed'), 1);                                // once
});

test('Leo plans the lawyer’s day: reminders in the plan and the calendar, done, and private to their author', async () => {
  const { todayDR } = require('../src/slots');
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  const day = todayDR();
  await law.post('/admin/recordatorios', { text: 'Preparar audiencia del lunes', due_on: day, back: '/admin' });
  let html = await (await law.get('/admin')).text();
  assert.match(html, /Su plan de hoy/);
  assert.match(html, /Preparar audiencia del lunes/);
  html = await (await law.get('/admin/agenda?dia=' + day)).text();
  assert.match(html, /Preparar audiencia del lunes/);
  const id = get(`SELECT id FROM reminders WHERE text = 'Preparar audiencia del lunes'`).id;
  html = await (await law.get('/admin/consultas?plan=1')).text();
  assert.match(html, /Volver a mi plan/);
  await law.post(`/admin/recordatorios/${id}/hecho`, {});
  assert.ok(get('SELECT done_at FROM reminders WHERE id = ?', id).done_at);
  html = await (await law.get('/admin')).text();
  assert.match(html, /Hecho hoy/);
  // Bad input is refused
  await law.post('/admin/recordatorios', { text: '', due_on: day });
  await law.post('/admin/recordatorios', { text: 'x', due_on: 'mañana' });
  assert.equal(get(`SELECT COUNT(*) AS n FROM reminders WHERE text NOT LIKE '%consulta C-%'`).n, 1);
});

test('agenda: reminders are moved, clashes and the next days are shown, days are blocked in a row, and each date is reminded', async () => {
  const work = require('../src/workday'), slots = require('../src/slots'), jobs = require('../src/office-jobs'), dates = require('../src/case-dates'), { outbox } = require('../src/notify');
  const { todayDR } = slots, today = todayDR();
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  const page = async (url) => (await law.get(url)).text();
  // An address with a day that does not exist opens the calendar, never an error; the reminder form refuses it.
  for (const q of ['dia=2026-13-45', 'dia=2026-02-31', 'mes=2026-99']) assert.equal((await law.get('/admin/agenda?' + q)).status, 200, q);
  assert.equal(dates.dayParam('2026-02-31'), null);

  // A reminder noted for one day is moved to another, with a time, and is notified for the new one.
  const d9 = work.addDays(today, 9), d10 = work.addDays(today, 10);
  await law.post('/admin/recordatorios', { text: 'Llevar el acta', due_on: d9 });
  const rem = get(`SELECT * FROM reminders WHERE text = 'Llevar el acta'`);
  run('UPDATE reminders SET notified_at = ? WHERE id = ?', new Date().toISOString(), rem.id);
  const r = await law.post(`/admin/recordatorios/${rem.id}/cambiar`, { text: 'Llevar el acta original', due_on: d10, at_time: '10:00', back: `/admin/agenda?dia=${d9}#dia` });
  assert.equal(r.headers.get('location'), `/admin/agenda?dia=${d10}#dia`);
  const moved = get('SELECT * FROM reminders WHERE id = ?', rem.id);
  assert.deepEqual([moved.text, moved.due_on, moved.at_time, moved.notified_at], ['Llevar el acta original', d10, '10:00', null]);
  await law.post(`/admin/recordatorios/${rem.id}/cambiar`, { text: '', due_on: d10 });
  assert.equal(get('SELECT text FROM reminders WHERE id = ?', rem.id).text, 'Llevar el acta original');
  // The file for the lawyer's own calendar says neither the words nor whose it is.
  const ics = await page('/admin/agenda/evento.ics?k=rem:' + rem.id);
  assert.match(ics, /SUMMARY:Recordatorio · Juris/); assert.doesNotMatch(ics, /acta/);
  assert.match(ics, /DTSTART:\d{8}T140000Z/);

  // A server that was down at the hour still sends the reminder within the hour, once.
  const at = (hm, day = d10) => new Date(Date.parse(`${day}T${hm}:00Z`) + 4 * 3600e3);
  const count = (key, to) => outbox.filter((m) => m.key === key && (!to || m.to === to)).length;
  let before = count('reminder_due');
  jobs.tick(at('10:40')); jobs.tick(at('10:45'));
  assert.equal(count('reminder_due'), before + 1);

  // A hearing over a consultation: shown on both pages before anything is confirmed.
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('agenda44@test.local'))).headers.get('location').split('#')[0], caseId = Number(caseUrl.split('/').pop());
  const uid = get(`SELECT id FROM users WHERE email = 'agenda44@test.local'`).id, lawyerId = get(`SELECT id FROM users WHERE email = 'lawyer@test.local'`).id;
  run('UPDATE cases SET lawyer_id = ? WHERE id = ?', lawyerId, caseId);
  let mon = work.addDays(today, 14); while (new Date(mon + 'T12:00Z').getUTCDay() !== 1) mon = work.addDays(mon, 1);
  while (slots.offDays().has(mon) || slots.offDays().has(work.addDays(mon, -3))) mon = work.addDays(mon, 7);
  const start = new Date(Date.parse(mon + 'T14:00:00Z')).toISOString();   // 10:00 in Santo Domingo
  const kid = Number(run(`INSERT INTO consultations (user_id, starts_at, mode, topic, created_at, pay_status, status, lang) VALUES (?,?,'video','Un contrato',?,'reported','requested','es')`, uid, start, new Date().toISOString()).id);
  dates.add(caseId, lawyerId, { kind: 'audiencia', on_date: mon, at_time: '10:15', title: 'Primera audiencia' });
  const did = get('SELECT id FROM case_dates WHERE case_id = ?', caseId).id;
  assert.match(await page('/admin/agenda?dia=' + mon), /Consulta por confirmar[^]*Se cruza con otra cita/);
  assert.match(await page('/admin/consultas'), /Se cruza con: <a[^>]*>Audiencia 10:15/);
  // The receipt is in the bank: one button verifies and confirms.
  await law.post('/admin/consultas/' + kid, { action: 'paid_confirm' });
  assert.deepEqual({ ...get('SELECT status, pay_status FROM consultations WHERE id = ?', kid) }, { status: 'confirmed', pay_status: 'paid' });
  assert.equal(count('consult_confirmed', 'agenda44@test.local'), 1);
  // Only the way to join changes: the client is told that, not that the consultation was confirmed again.
  await law.post('/admin/consultas/' + kid, { action: 'confirm', meeting_link: 'https://meet.example.com/abc' });
  assert.equal(count('consult_confirmed', 'agenda44@test.local'), 1); assert.equal(count('consult_link', 'agenda44@test.local'), 1);
  // Monday's hearing: the lawyer hears of it on Friday, the client of both on Sunday, each once and without details.
  run('UPDATE case_dates SET created_at = ? WHERE id = ?', '2026-01-01T12:00:00.000Z', did);
  before = count('case_dates_lawyer', 'lawyer@test.local');
  const fri = work.addDays(mon, -3), sun = work.addDays(mon, -1);
  jobs.tick(at('08:30', fri)); assert.equal(count('case_dates_lawyer', 'lawyer@test.local'), before);
  jobs.tick(at('09:05', fri)); jobs.tick(at('09:10', fri)); jobs.tick(at('09:05', sun)); jobs.tick(at('09:10', sun));
  assert.equal(count('case_dates_lawyer', 'lawyer@test.local'), before + 1);
  assert.ok(!/audiencia|Prueba|contrato/i.test(outbox.filter((m) => m.key === 'case_dates_lawyer').at(-1).text));
  assert.equal(count('consult_soon', 'agenda44@test.local'), 1);
  assert.equal(count('case_date_soon', 'agenda44@test.local'), 1);

  // A paid consultation whose hour passed is closed, never confirmed to the client.
  run(`UPDATE consultations SET status = 'requested', starts_at = ? WHERE id = ?`, new Date(Date.now() - 2 * 3600e3).toISOString(), kid);
  await law.post('/admin/consultas/' + kid, { action: 'confirm' });
  assert.equal(get('SELECT status FROM consultations WHERE id = ?', kid).status, 'requested');
  await law.post('/admin/consultas/' + kid, { action: 'done' });
  assert.equal(get('SELECT status FROM consultations WHERE id = ?', kid).status, 'done');

  // Two weeks away in one step: working days only, shown as one line, removed together.
  const from = work.addDays(mon, 7), until = work.addDays(mon, 18);
  await law.post('/admin/consultas/bloqueos', { action: 'add', date: from, until, note: 'Vacaciones 44' });
  const n = get(`SELECT COUNT(*) AS n FROM blocked_days WHERE note = 'Vacaciones 44'`).n;
  assert.ok(n >= 6 && n <= 10, String(n));
  assert.equal((await page('/admin/consultas')).split('Vacaciones 44').length - 1, 1);
  await law.post('/admin/consultas/bloqueos', { action: 'add', date: until, until: from });
  await law.post('/admin/consultas/bloqueos', { action: 'remove', date: from, until });
  assert.equal(get(`SELECT COUNT(*) AS n FROM blocked_days WHERE note = 'Vacaciones 44'`).n, 0);
  // Leave nothing behind for the other tests.
  run('DELETE FROM reminders WHERE id = ?', rem.id); run('DELETE FROM case_dates WHERE id = ?', did); run('DELETE FROM consultations WHERE id = ?', kid);
});

test('password reset by emailed link, and account settings', async () => {
  const { outbox } = require('../src/notify');
  const u = browser();
  await u.post('/registro', account('reset@test.local'));
  await u.post('/salir');

  // Unknown email gets the same answer and no email
  const before = outbox.length;
  assert.equal((await u.post('/recuperar', { email: 'nobody@test.local' })).status, 200);
  assert.equal(outbox.length, before);

  await u.post('/recuperar', { email: 'reset@test.local' });
  const mail = outbox.at(-1);
  assert.equal(mail.key, 'password_reset');
  const link = new URL(mail.url).pathname;
  assert.equal((await u.get(link)).status, 200);
  assert.equal((await u.post(link, { password: 'short' })).status, 400);
  assert.equal((await u.post(link, { password: 'nueva-clave-segura' })).status, 302);
  assert.equal((await u.post(link, { password: 'otra-clave-segura' })).status, 400); // single use

  assert.equal((await u.post('/ingresar', { email: 'reset@test.local', password: 'una-clave-larga' })).status, 401);
  assert.equal((await u.post('/ingresar', { email: 'reset@test.local', password: 'nueva-clave-segura' })).status, 302);

  // Account: update details, change password (wrong current password refused)
  assert.equal((await u.get('/cuenta')).status, 200);
  await u.post('/cuenta', { name: 'Ana Renombrada', phone: '1', country: 'USA', lang: 'en' });
  assert.equal(get('SELECT lang FROM users WHERE email = ?', 'reset@test.local').lang, 'en');
  assert.equal((await u.post('/cuenta/clave', { current: 'mala', password: 'clave-numero-tres' })).status, 400);
  assert.equal((await u.post('/cuenta/clave', { current: 'nueva-clave-segura', password: 'clave-numero-tres' })).status, 302);
  assert.equal((await u.get('/cuenta')).status, 200); // still signed in on this device
});

test('notifications go to the right person without case details', async () => {
  const { outbox } = require('../src/notify');
  const c = browser();
  const res = await c.post('/empezar', { ...intake('notify@test.local'), description: 'DETALLE-CONFIDENCIAL sobre mi empresa y mis socios.' });
  const mail = outbox.at(-2);
  assert.equal(mail.to, 'lawyer@test.local');
  assert.equal(mail.key, 'new_case');
  assert.match(mail.url, /\/admin\/casos\/\d+$/);
  assert.doesNotMatch(mail.text, /DETALLE-CONFIDENCIAL/);
  // the client gets a detail-free note that the case is in their Digital Office
  const mine = outbox.at(-1);
  assert.equal(mine.to, 'notify@test.local');
  assert.equal(mine.key, 'case_received');
  assert.match(mine.url, /\/portal\/casos\/\d+$/);
  assert.doesNotMatch(mine.text, /DETALLE-CONFIDENCIAL|RD\$/);
  assert.equal(res.status, 302);
});

test('a client can turn off optional notices by email; the important ones still go out', async () => {
  const { outbox } = require('../src/notify');
  const c = browser();
  const id = (await c.post('/empezar', intake('quiet@test.local'))).headers.get('location').split('/').pop();
  let html = await (await c.get('/cuenta')).text();
  assert.match(html, /name="messages_email" checked/);                       // everything on by default
  await c.post('/cuenta/avisos', { messages_push: 'on', news_email: 'on', news_push: 'on', reminders_email: 'on', reminders_push: 'on' });
  html = await (await c.get('/cuenta')).text();
  assert.doesNotMatch(html, /name="messages_email" checked/);
  assert.match(html, /name="messages_push" checked/);
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  let sent = outbox.length;
  await law.post(`/admin/casos/${id}/mensajes`, { body: 'Hola, ¿me confirma un dato?' });
  assert.ok(!outbox.slice(sent).some((m) => m.to === 'quiet@test.local'));     // no email for a message
  sent = outbox.length;
  await browser().post('/recuperar', { email: 'quiet@test.local' });
  assert.ok(outbox.slice(sent).some((m) => m.to === 'quiet@test.local' && m.key === 'password_reset'));
});

test('sign in without a password: a 6-digit code by email, once, with few tries', async () => {
  const { outbox } = require('../src/notify');
  await browser().post('/registro', { ...account('codigo@test.local'), consent: 'on' });
  const v = browser();
  let sent = outbox.length;
  let res = await v.post('/ingresar/codigo', { email: 'nadie@test.local' });
  assert.equal(res.status, 200);                                                   // same answer, nothing sent
  assert.equal(outbox.length, sent);
  res = await v.post('/ingresar/codigo', { email: 'codigo@test.local', next: '/portal/pagos' });
  assert.match(await res.text(), /name="code"/);
  const mail = outbox.at(-1);
  assert.equal(mail.key, 'login_code');
  const code = /(\d{6})/.exec(mail.subject)[1];
  assert.doesNotMatch(mail.text, /RD\$/);
  res = await v.post('/ingresar/codigo/verificar', { email: 'codigo@test.local', code: code === '000000' ? '111111' : '000000' });
  assert.equal(res.status, 401);
  res = await v.post('/ingresar/codigo/verificar', { email: 'codigo@test.local', code, next: '/portal/pagos' });
  assert.equal(res.headers.get('location'), '/portal/pagos');
  assert.equal((await v.get('/portal')).status, 200);
  // used once
  assert.equal((await browser().post('/ingresar/codigo/verificar', { email: 'codigo@test.local', code })).status, 401);
  // five wrong tries end a code
  await v.post('/ingresar/codigo', { email: 'codigo@test.local' });
  const code2 = /(\d{6})/.exec(outbox.at(-1).subject)[1], bad = code2 === '123456' ? '654321' : '123456';
  for (let i = 0; i < 5; i++) await browser().post('/ingresar/codigo/verificar', { email: 'codigo@test.local', code: bad });
  assert.equal((await browser().post('/ingresar/codigo/verificar', { email: 'codigo@test.local', code: code2 })).status, 401);
  // The old address of the code page now opens the one sign-in page.
  res = await browser().get('/ingresar/codigo?correo=codigo%40test.local');
  assert.equal(res.headers.get('location'), '/ingresar?codigo=1&correo=codigo%40test.local');
});

test('the code email also carries a one-click sign-in link, used once, ended by the code', async () => {
  const { outbox } = require('../src/notify');
  await browser().post('/registro', { ...account('enlace@test.local'), consent: 'on' });
  await browser().post('/ingresar/codigo', { email: 'enlace@test.local' });
  const link = /https?:\/\/[^\s]*(\/ingresar\/enlace\/[A-Za-z0-9_-]+)/.exec(outbox.at(-1).text)[1];
  const v = browser();
  let res = await v.get(link);                                                     // opening it signs nobody in
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('referrer-policy'), 'no-referrer');
  const html = await res.text();
  assert.match(html, /data-autosubmit/);
  assert.equal((await v.get('/portal')).status, 302);
  const token = link.split('/').pop();
  res = await v.post('/ingresar/enlace', { token });
  assert.equal(res.headers.get('location'), '/portal');
  assert.equal((await v.get('/portal')).status, 200);
  assert.equal((await browser().post('/ingresar/enlace', { token })).status, 401);   // once
  // the code ends the link too
  await browser().post('/ingresar/codigo', { email: 'enlace@test.local' });
  const m = outbox.at(-1), code = /(\d{6})/.exec(m.subject)[1], tok2 = /\/ingresar\/enlace\/([A-Za-z0-9_-]+)/.exec(m.text)[1];
  await browser().post('/ingresar/codigo/verificar', { email: 'enlace@test.local', code });
  assert.equal((await browser().post('/ingresar/enlace', { token: tok2 })).status, 401);
  assert.equal((await browser().post('/ingresar/enlace', { token: 'x'.repeat(43) })).status, 401);
});

test('signing in never dead-ends: reloads, opened links, too many codes, and back to where one was going', async () => {
  const { outbox } = require('../src/notify');
  const mail = 'atasco@test.local';
  const c = browser();
  await c.post('/registro', { ...account(mail), consent: 'on' });
  // The step after a form can be opened again: language links and the address bar carry a page, not a form's address
  let html = await (await browser().post('/ingresar', { email: mail, next: '/portal/pagos' })).text();
  const here = '/ingresar?codigo=1&correo=atasco%40test.local&next=%2Fportal%2Fpagos';
  assert.ok(html.includes('data-lc-here="' + here.replaceAll('&', '&amp;') + '"'));
  assert.ok(html.includes('/lang/en?next=' + encodeURIComponent(here)));
  const sent = outbox.length;
  assert.match(await (await browser().get(here)).text(), /name="code"/);
  assert.equal(outbox.length, sent);                                               // and sends no new code
  for (const u of ['/ingresar/enlace', '/ingresar/codigo/verificar']) assert.equal((await browser().get(u)).headers.get('location'), '/ingresar');
  // The link goes on to where they were going, on this site only
  const token = () => /\/ingresar\/enlace\/([A-Za-z0-9_-]+)/.exec(outbox.at(-1).text)[1];
  const v = browser(), tok = token();
  assert.equal((await v.post('/ingresar/enlace', { token: tok, next: '/portal/pagos' })).headers.get('location'), '/portal/pagos');
  // Opened twice by the same person: already in. By anyone else: nothing.
  assert.equal((await v.post('/ingresar/enlace', { token: tok })).headers.get('location'), '/portal');
  assert.equal((await browser().post('/ingresar/enlace', { token: tok })).status, 401);
  assert.equal((await v.get('/bienvenida/' + 'x'.repeat(43))).headers.get('location'), '/portal');
  assert.equal((await browser().get('/bienvenida/' + 'x'.repeat(43))).headers.get('location'), '/ingresar');
  await browser().post('/ingresar', { email: mail });
  assert.equal((await browser().post('/ingresar/enlace', { token: token(), next: '//otro.example' })).headers.get('location'), '/portal');
  // Signing up again with the same address says why it stopped, and offers the way in
  assert.match(await (await browser().post('/registro', { ...account(mail), consent: 'on' })).text(), /Ya existe una cuenta con ese correo[\s\S]*href="\/ingresar\?correo=atasco%40test\.local"/);
  // Too many codes: the box for the last one stays open, with the same answer for an address without an account
  const off = process.env.RATE_LIMIT;
  delete process.env.RATE_LIMIT;
  try {
    for (const email of [mail, 'nadie-atasco@test.local']) {
      let r;
      for (let i = 0; i < 5; i++) r = await browser().post('/ingresar', { email });
      assert.equal(r.status, 429);
      html = await r.text();
      assert.match(html, /name="code"/);
      assert.match(html, /Ya pidió varios códigos/);
    }
  } finally { if (off !== undefined) process.env.RATE_LIMIT = off; }
  // Already signed in, the sign-in page goes on to the page asked for
  assert.equal((await v.get('/ingresar?next=/portal/pagos')).headers.get('location'), '/portal/pagos');
  assert.equal((await v.get('/ingresar?next=//otro.example')).headers.get('location'), '/portal');
  // "Forgot my password" from sign-up brings the address along
  assert.match(await (await browser().get('/recuperar?correo=atasco%40test.local')).text(), /name="email"[^>]*value="atasco@test\.local"/);
});

test('Despacho → Textos de leyes: a lawyer corrects an OCR text and publishes it; withdrawing hides it again', async () => {
  const leyes = require('../config/leyes');
  const law = leyes.laws.find((l) => l.fulltext && l.fulltext.ocr && !l.fulltext.checkedBy);
  assert.ok(law, 'an OCR text waiting for a check');
  const pub = browser();
  assert.equal((await pub.get(`/leyes/${law.id}/texto`)).status, 404);              // hidden until checked
  assert.equal((await browser().get('/admin/textos')).status, 302);                  // lawyers only
  const lw = browser();
  await lw.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  let html = await (await lw.get('/admin/textos')).text();
  assert.match(html, new RegExp(`/admin/textos/${law.id}`));
  html = await (await lw.get(`/admin/textos/${law.id}`)).text();
  assert.match(html, /name="text"/);
  const original = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'config', 'leyes', 'texto', law.id + '.txt'), 'utf8');
  // something that looks like code is refused
  await lw.post(`/admin/textos/${law.id}`, { text: original + '\n<script>x</script>', action: 'guardar' });
  assert.equal(require('../src/db').get('SELECT text FROM law_text_reviews WHERE law_id = ?', law.id)?.text || null, null);
  // a corrected text, saved without publishing, stays hidden
  const fixed = original.trim() + '\n\nLÍNEA CORREGIDA EN LA PRUEBA\n';
  await lw.post(`/admin/textos/${law.id}`, { text: fixed, action: 'guardar' });
  assert.equal((await pub.get(`/leyes/${law.id}/texto`)).status, 404);
  // published: the page, the .txt and the sitemap show the corrected text
  await lw.post(`/admin/textos/${law.id}`, { text: fixed, action: 'publicar' });
  html = await (await pub.get(`/leyes/${law.id}/texto`)).text();
  assert.match(html, /LÍNEA CORREGIDA EN LA PRUEBA/);
  assert.match(await (await pub.get(`/leyes/${law.id}/texto.txt`)).text(), /LÍNEA CORREGIDA EN LA PRUEBA/);
  assert.match(await (await pub.get('/sitemap-leyes-es.xml')).text(), new RegExp(`/leyes/${law.id}/texto`));
  // withdrawn: hidden again
  await lw.post(`/admin/textos/${law.id}`, { action: 'retirar' });
  assert.equal((await pub.get(`/leyes/${law.id}/texto`)).status, 404);
  require('../src/db').run('DELETE FROM law_text_reviews WHERE law_id = ?', law.id);
  require('../src/routes/laws').forget(law.id);
});

test('blocked days remove consultation slots; engagement record needs acceptance', async () => {
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  const day = listSlots().at(-1).date;
  await law.post('/admin/consultas/bloqueos', { date: day, note: 'Feriado', action: 'add' });
  assert.ok(!listSlots().some((d) => d.date === day));
  await law.post('/admin/consultas/bloqueos', { date: day, action: 'remove' });
  assert.ok(listSlots().some((d) => d.date === day));

  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('record@test.local'))).headers.get('location');
  const id = caseUrl.split('/').pop();
  assert.equal((await c.get(`${caseUrl}/contratacion`)).status, 302); // nothing accepted yet
  await c.post(`${caseUrl}/aceptar`, { currency: 'USD' });
  let html = await (await c.get(`${caseUrl}/contratacion`)).text();
  assert.match(html, /US\$835/); // published price, paid in dollars (RD$50,000 at 60 per dollar)
  // The lawyer can still change the fee before payment; it needs fresh acceptance
  await law.post(`/admin/casos/${id}/cotizacion`, { amount: '20000', currency: 'USD' });
  assert.equal((await c.get(`${caseUrl}/contratacion`)).status, 302);
  await c.post(`${caseUrl}/aceptar`);
  html = await (await c.get(`${caseUrl}/contratacion`)).text();
  assert.match(html, /US\$20,000/);
  // A recovery case starts with the published advance; a percentage on a deal starts with half its minimum
  const q = (await c.post('/empezar', { service: 'prestaciones-reclamo', description: 'Me despidieron y no me han pagado mis prestaciones.', consent: 'on' })).headers.get('location');
  assert.deepEqual({ ...get('SELECT quote_amount AS a, advance_pct AS p FROM cases WHERE id = ?', q.split('/').pop()) }, { a: 35000, p: 30 });
  const q2 = (await c.post('/empezar', { service: 'compraventa', description: 'Quiero comprar un apartamento en Santo Domingo.', consent: 'on' })).headers.get('location');
  assert.deepEqual({ ...get('SELECT quote_amount AS a, advance_pct AS p, advance_min AS m FROM cases WHERE id = ?', q2.split('/').pop()) }, { a: 30000, p: 1.5, m: 60000 });
  assert.equal((await law.get(`/admin/casos/${id}/contratacion`)).status, 200);
});

test('every service in the catalog is complete and can be started', async () => {
  const services = require('../config/services');
  const ids = new Set();
  for (const s of services.list) {
    assert.ok(!ids.has(s.id), `duplicate id ${s.id}`);
    ids.add(s.id);
    for (const f of ['name', 'summary', 'time']) assert.ok(s[f].es && s[f].en, `${s.id}.${f}`);
    assert.ok(s.id === 'otro' || services.areas.some((a) => a.id === s.area), `${s.id} area`);
  }
  for (const a of services.areas) assert.ok(services.list.some((s) => s.area === a.id), `empty area ${a.id}`);
  const html = await (await browser().get('/servicios')).text();
  for (const s of services.list) if (s.area) assert.ok(html.includes(`/empezar?servicio=${s.id}"`), s.id);
  assert.equal((await browser().get('/robots.txt')).status, 200);
  assert.match(await (await browser().get('/sitemap.xml')).text(), /<sitemapindex/);
});

test('electronic signature: only the client signs, once, with a matching name', async () => {
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  const c = browser();
  const caseUrl = (await c.post('/empezar', { ...intake('firma@test.local'), name: 'José Núñez' })).headers.get('location');
  const id = caseUrl.split('/').pop();

  const fd = new FormData();
  fd.set('_csrf', law.jar.csrf);
  fd.set('sign', 'on');
  fd.set('file', new Blob(['%PDF contrato']), 'contrato.pdf');
  await fetch(base + `/admin/casos/${id}/documentos`, { method: 'POST', body: fd, redirect: 'manual', headers: { cookie: Object.entries(law.jar).map(([k, v]) => `${k}=${v}`).join('; ') } });
  const doc = get('SELECT * FROM documents WHERE case_id = ?', id);
  assert.equal(doc.sign_requested, 1);
  assert.match(doc.sha256, /^[a-f0-9]{64}$/);

  const signUrl = `${caseUrl}/firmar/${doc.id}`;
  assert.match(await (await c.get(caseUrl)).text(), new RegExp(signUrl));
  assert.equal((await c.get(`/portal/archivos/${doc.id}/constancia`)).status, 404); // not signed yet
  assert.equal((await c.post(signUrl, { name: 'Otra Persona', agree: 'on' })).status, 400);
  assert.equal((await c.post(signUrl, { name: 'jose nunez' })).status, 400); // no consent
  assert.equal((await c.post(signUrl, { name: 'jose  nunez', agree: 'on' })).status, 302);
  assert.ok(get('SELECT signed_at FROM documents WHERE id = ?', doc.id).signed_at);

  const other = browser();
  await other.post('/registro', account('ajeno@test.local'));
  assert.equal((await other.get(signUrl)).status, 404);
  assert.equal((await other.get(`/portal/archivos/${doc.id}/constancia`)).status, 404);
  assert.match(await (await law.get(`/portal/archivos/${doc.id}/constancia`)).text(), new RegExp(doc.sha256));
});

test('company type tool recommends a service', async () => {
  const b = browser();
  const page = async (q) => (await b.get('/herramientas/tipo-de-empresa?' + new URLSearchParams(q))).text();
  assert.match(await page({ fin: 'si', extranjera: 'no', socios: 'varios', inversion: 'no', responsabilidad: 'si' }), /servicio=srl"/);
  assert.match(await page({ fin: 'si', extranjera: 'no', socios: 'uno', inversion: 'no', responsabilidad: 'si' }), /servicio=eirl"/);
  assert.match(await page({ fin: 'no' }), /servicio=asfl"/);
  assert.doesNotMatch(await page({}), /id="resultado"/);
});

test('amounts and dates are written out in Spanish', () => {
  const t = require('../src/templates');
  assert.equal(t.numberToWords(0), 'cero');
  assert.equal(t.numberToWords(21), 'veintiún');
  assert.equal(t.numberToWords(100), 'cien');
  assert.equal(t.numberToWords(101), 'ciento un');
  assert.equal(t.numberToWords(1000), 'mil');
  assert.equal(t.numberToWords(31500), 'treinta y un mil quinientos');
  assert.equal(t.numberToWords(1250000), 'un millón doscientos cincuenta mil');
  assert.equal(t.moneyText(50000, 'DOP'), 'RD$50,000.00 (cincuenta mil pesos dominicanos con 00/100)');
  assert.equal(t.moneyText(2000000, 'USD'), 'US$2,000,000.00 (dos millones de dólares estadounidenses con 00/100)');
  assert.equal(t.moneyText(1500.5, 'DOP'), 'RD$1,500.50 (mil quinientos pesos dominicanos con 50/100)');
  assert.equal(t.dateText('2026-12-03'), '3 de diciembre de 2026');
});

test('every template is well formed and renders completely', () => {
  const t = require('../src/templates');
  const ids = new Set();
  assert.ok(t.defs.length >= 16);
  for (const d of t.defs) {
    assert.ok(!ids.has(d.id), `duplicate ${d.id}`);
    ids.add(d.id);
    assert.ok(t.categories.some((c) => c.id === d.category), `${d.id} category`);
    assert.deepEqual(t.unknownPlaceholders(d, d.body), [], `${d.id} placeholders`);
    const names = t.fieldsOf(d).map((f) => f.name);
    assert.equal(new Set(names).size, names.length, `${d.id} duplicate field`);
    const signers = (d.signatures || []).map(([field]) => field);
    for (const f of t.fieldsOf(d)) if (f.required && f.name !== 'moneda') assert.ok(d.body.includes(`{{${f.name}`) || signers.includes(f.name), `${d.id}: ${f.name} unused`);
    for (const [field] of d.signatures || []) assert.ok(names.includes(field), `${d.id} signature ${field}`);
    const html = t.renderHtml(d, t.sampleValues(d));
    assert.doesNotMatch(html, /\{\{|\}\}/, `${d.id} left placeholders`);
    assert.match(html, /<p>/);
    assert.doesNotMatch(html, /\[A\]|\[B\]/, `${d.id} left role tokens`);
  }
});

test('template library: approval gate, generation, ownership, editing, review request', async () => {
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  const c = browser();
  await c.post('/registro', account('tpl@test.local'));

  // Nothing is public until the lawyer publishes it
  assert.equal((await c.get('/plantillas/nda-mutuo')).status, 404);
  assert.doesNotMatch(await (await c.get('/plantillas')).text(), /plantillas\/nda-mutuo/);
  assert.equal((await law.get('/plantillas/nda-mutuo')).status, 200); // lawyer preview
  assert.equal((await c.get('/admin/plantillas')).status, 404);

  // Lawyer edits: unknown field refused, valid edit + publish accepted
  const original = require('../src/templates').getTemplate('nda-mutuo').body;
  assert.equal((await law.post('/admin/plantillas/nda-mutuo', { body: original + '\n\n{{inventado}}', action: 'publish' })).status, 400);
  assert.equal((await law.post('/admin/plantillas/nda-mutuo', { body: original + '\n\nCLAUSULA-DEL-ABOGADO.', action: 'publish' })).status, 302);
  assert.match(await (await c.get('/plantillas')).text(), /plantillas\/nda-mutuo/);

  // Anonymous visitors see the template but must sign in to generate
  assert.equal((await browser().get('/plantillas/nda-mutuo')).status, 200);
  assert.match((await browser().post('/plantillas/nda-mutuo', {})).headers.get('location'), /^\/ingresar/);

  const answers = {
    a_nombre: 'Ana <b>Uno</b>', a_doc: '001-0000000-1', a_domicilio: 'Santo Domingo',
    b_nombre: 'Beta SRL', b_doc: '1-31-00000-1', b_domicilio: 'Santiago',
    proposito: 'evaluar una alianza', anos: '3', ciudad: 'Santo Domingo', fecha: '2026-12-03',
  };
  assert.equal((await c.post('/plantillas/nda-mutuo', { ...answers, anos: 'tres' })).status, 400);
  assert.equal((await c.post('/plantillas/nda-mutuo', { ...answers, b_nombre: '' })).status, 400);
  const res = await c.post('/plantillas/nda-mutuo', answers);
  const docUrl = res.headers.get('location');
  assert.match(docUrl, /^\/documentos\/\d+$/);
  let html = await (await c.get(docUrl)).text();
  assert.match(html, /ANA &lt;B&gt;UNO&lt;\/B&gt;/); // escaped and upper-cased
  assert.match(html, /tres \(3\) años/);
  assert.match(html, /3 de diciembre de 2026/);
  assert.match(html, /CLAUSULA-DEL-ABOGADO/);

  // Word download, edit, isolation
  const word = await c.get(`${docUrl}/word`);
  assert.match(word.headers.get('content-type'), /wordprocessingml/);
  assert.match(word.headers.get('content-disposition'), /\.docx/);
  assert.match(await word.text(), /BETA SRL/); // stored, not compressed: the text can be read in the file
  await c.post(`${docUrl}/editar`, { ...answers, b_nombre: 'Gamma SAS' });
  assert.match(await (await c.get(docUrl)).text(), /GAMMA SAS/);
  const other = browser();
  await other.post('/registro', account('tpl2@test.local'));
  assert.equal((await other.get(docUrl)).status, 404);
  assert.equal((await other.get(`${docUrl}/word`)).status, 404);
  assert.equal((await other.post(`${docUrl}/eliminar`)).status, 404);

  // Unpublishing hides the template but the client keeps the document
  await law.post('/admin/plantillas/nda-mutuo', { body: original, action: 'unpublish' });
  assert.equal((await c.get('/plantillas/nda-mutuo')).status, 404);
  assert.equal((await c.get(docUrl)).status, 200);

  // Review request opens a case with the document attached
  assert.match(await (await c.get(docUrl)).text(), /15,000/); // the published price, before sending
  const review = await c.post(`${docUrl}/revision`, { duda: 'La duración me preocupa' });
  const caseUrl = review.headers.get('location');
  assert.match(caseUrl, /^\/portal\/casos\/\d+$/);
  html = await (await c.get(caseUrl)).text();
  assert.match(html, /Gamma SAS\.docx/);
  assert.match(html, /La duración me preocupa/);
  // Sent again: the same case, never a second one; a changed document goes there as a new file
  assert.equal((await c.post(`${docUrl}/revision`)).headers.get('location'), caseUrl);
  assert.ok((await (await c.get(docUrl)).text()).includes(`href="${caseUrl}"`));
  await law.post('/admin/plantillas/nda-mutuo', { body: original, action: 'publish' });
  await c.post(`${docUrl}/editar`, { ...answers, b_nombre: 'Delta SAS' });
  assert.equal((await c.post(`${docUrl}/revision`)).headers.get('location'), caseUrl);
  assert.match(await (await c.get(caseUrl)).text(), /Delta SAS\.docx/);
  await law.post('/admin/plantillas/nda-mutuo', { body: original, action: 'unpublish' });

  await c.post(`${docUrl}/eliminar`);
  assert.equal((await c.get(docUrl)).status, 404);

  // Bulk approval from the admin list
  assert.equal((await law.post('/admin/plantillas', { action: 'publish', ids: ['factura', 'pagare-cuotas', 'no-existe'] })).status, 302);
  assert.equal((await c.get('/plantillas/factura')).status, 200);
  assert.equal((await c.get('/plantillas/pagare-cuotas')).status, 200);
  await law.post('/admin/plantillas', { action: 'unpublish', ids: 'factura' });
  assert.equal((await c.get('/plantillas/factura')).status, 404);
});

test('template library: what people type reads well, impossible answers are refused, every law cited is in force', () => {
  const t = require('../src/templates');
  const sample = (id, v) => { const d = t.getTemplate(id); return t.renderHtml(d, { ...t.sampleValues(d), ...v }); };
  // Full stops and headings
  assert.match(sample('alquiler-vivienda', { inmueble: 'Apartamento 3-B' }), /inmueble: Apartamento 3-B\. El inmueble/);
  assert.match(sample('alquiler-vivienda', { inmueble: 'Apartamento 3-B.' }), /inmueble: Apartamento 3-B\. El inmueble/);
  assert.match(sample('alquiler-comercial', { a_nombre: 'Beta S.R.L.' }), /BETA S\.R\.L\., titular/);
  assert.doesNotMatch(sample('contrato-obra', { obra: 'Casa.\n\n# Otro título' }), /<h1>Otro/);
  assert.match(sample('pagare-cuotas', { interes: '2 %' }), /interés de 2 % mensual/);
  // Numbers agree with their noun
  assert.match(sample('pagare-cuotas', { cuotas: '21' }), /veintiuna \(21\) cuotas/);
  assert.match(sample('alquiler-vivienda', { meses: '1', dia_pago: '1' }), /un \(1\) mes a partir[\s\S]*día uno \(1\)/);
  // Amounts as people write them
  for (const [typed, n] of [['25,000.00', 25000], ['RD$25,000', 25000], ['25.000,50', 25000.5], ['25.000', 25000], ['1500.5', 1500.5]]) assert.equal(t.parseMoney(typed), n, typed);
  assert.ok(Number.isNaN(t.parseMoney('mil pesos')));
  assert.match(t.moneyText(9.999), /diez pesos dominicanos con 00\/100/);
  // Dates in order, a home's deposit within the law
  const lease = t.getTemplate('alquiler-vivienda');
  assert.equal(t.crossCheck(lease, { renta: '10000', deposito: '20000' }).length, 0);
  assert.equal(t.crossCheck(lease, { renta: '10000', deposito: '30000' })[0].field, 'deposito');
  assert.equal(t.crossCheck(t.getTemplate('subalquiler'), { inicio: '2026-02-01', fin: '2026-01-01' })[0].field, 'fin');
  // Signatures carry the document number
  assert.match(sample('alquiler-comercial', { a_doc: '001-1' }), /sig-id">Documento núm\. 001-1</);
  // Laws
  const { laws, byId } = require('../config/leyes');
  const gone = laws.filter((l) => l.status.code === 'derogada').map((l) => (/^ley-(\d+)-?(\d\d)?-/.exec(l.id) || []).slice(1).filter(Boolean).join('-')).filter(Boolean);
  assert.ok(gone.includes('4314'));
  for (const d of t.defs) {
    for (const [, n] of d.body.matchAll(/Ley núm\. ([\d-]+)/g)) assert.ok(!gone.includes(n), `${d.id} cites the repealed Law ${n}`);
    if (d.aviso) assert.ok(byId[d.aviso.law] && byId[d.aviso.law].status.code !== 'derogada', d.id);
  }
  for (const id of Object.keys(require('../templates/_avisos'))) assert.ok(t.getTemplate(id).aviso, id);
});

test('free tools: calculations and pages', async () => {
  const T = require('../src/tools');
  // 3 years 2 months, RD$23,830 monthly => daily 1,000
  const s = T.severance({ salario: '23830', inicio: '2023-01-10', fin: '2026-03-10', causa: 'desahucio' });
  assert.equal(s.daily, 1000);
  assert.deepEqual(s.items.map((i) => i.days), [28, 63, 0, null]);
  assert.equal(T.severance({ salario: '23830', inicio: '2026-01-01', fin: '2026-05-01', causa: 'desahucio' }).items[1].days, 6);
  assert.equal(T.severance({ salario: '23830', inicio: '2019-01-01', fin: '2026-01-01', causa: 'desahucio' }).items[1].days, 161);
  assert.deepEqual(T.severance({ salario: '23830', inicio: '2023-01-10', fin: '2026-03-10', causa: 'renuncia' }).items.slice(0, 2).map((i) => i.days), [0, 0]);
  assert.equal(T.severance({ salario: 'x', inicio: '2023-01-10', fin: '2026-03-10' }), null);
  assert.equal(T.NICE.length, 45);
  assert.equal(T.findClasses('restaurante')[0].n, 43);
  assert.equal(T.findClasses('ropa deportiva')[0].n, 25);
  assert.ok(T.checkName('Banco Popular Dos', 'srl').notes.some((n) => n.level === 'warn'));
  assert.ok(T.checkName('Servicios Comercial', 'srl').notes.some((n) => n.level === 'bad'));
  assert.equal(T.checkName('Larimar Tech', 'srl').full, 'Larimar Tech, S. R. L.');
  const services = require('../config/services');
  for (const x of [...T.businessCheck, ...T.estateCheck, ...T.bylawsCheck, ...T.formalitiesCheck, ...T.employerCheck, ...T.booksCheck]) if (x.service) assert.ok(services.byId[x.service], `service ${x.service}`);
  for (const f of Object.values(T.formation)) assert.ok(services.byId[f.service]);
  for (const g of require('../config/guides')) assert.ok(services.byId[g.service]);
  for (const g of T.calendar) for (const i of g.items) assert.ok(services.byId[i.service], i.service);
  for (const t of require('../config/glossary')) if (t.service) assert.ok(services.byId[t.service], t.service);

  const b = browser();
  for (const p of require('../src/routes/tools').paths) assert.equal((await b.get(p)).status, 200, p);
  assert.match(await (await b.get('/herramientas/prestaciones-laborales?salario=23830&inicio=2023-01-10&fin=2026-03-10&causa=desahucio')).text(), /63 días/);
  assert.match(await (await b.get('/herramientas/clase-marca?q=restaurante')).text(), /Clase 43/);
  assert.match(await (await b.get('/herramientas/requisitos-constitucion?tipo=srl')).text(), /Registro Mercantil/);
  assert.match(await (await b.get('/herramientas/nombre-empresa?palabra=larimar&sector=cafe&tipo=srl')).text(), /Larimar Cafe, S\. R\. L\./);
  const answers = Object.fromEntries(T.estateCheck.map((x) => [x.id, 'si']));
  assert.match(await (await b.get('/herramientas/plan-patrimonial?' + new URLSearchParams({ ...answers, testamento: 'no' }))).text(), /6 de 7/);
  // a single-owner company is not asked the partner questions
  const solo = Object.fromEntries(T.bylawsCheck.filter((x) => !x.onlyIf).map((x) => [x.id, x.id === 'varios' ? 'no' : 'si']));
  assert.match(await (await b.get('/herramientas/estatutos-socios?' + new URLSearchParams(solo))).text(), /4 de 4/);
  assert.match(await (await b.get('/herramientas/calendario-cumplimiento')).text(), /IT-1/);
  assert.match(await (await b.get('/glosario')).text(), /Deslinde/);
  assert.equal((await b.get('/guias/no-existe')).status, 404);
  // AI review stays off unless explicitly enabled
  assert.equal((await b.get('/herramientas/revisar-documento')).status, 404);
  assert.match(await (await b.get('/sitemap-guias-es.xml')).text(), /\/guias\/registrar-marca/);
});

test('the lawyer gets Leo’s printable brief; clients cannot open it', async () => {
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  const id = get('SELECT MIN(id) AS id FROM cases').id;
  const res = await law.get(`/admin/casos/${id}/informe-leo`);
  assert.equal(res.status, 200);
  assert.match(await res.text(), /Informe de Leo/);
  const cl = browser();
  await cl.post('/registro', account('brief@test.local'));
  assert.notEqual((await cl.get(`/admin/casos/${id}/informe-leo`)).status, 200);
});

test('Leo answers a client message at once from the case itself, and leaves legal questions to the lawyer', async () => {
  const c = browser();
  let res = await c.post('/empezar', intake('leomsg@test.local'));
  const caseUrl = res.headers.get('location').split('#')[0];
  const caseId = Number(caseUrl.split('/').pop());
  const last = () => get('SELECT body, leo_reply FROM messages WHERE case_id = ? ORDER BY id DESC LIMIT 1', caseId);
  await c.post(`${caseUrl}/mensajes`, { body: '¿Cómo le pago?' });
  assert.match(JSON.parse(last().leo_reply).es, /RD\$50,000/);                  // the published price, and how to hire first
  await c.post(`${caseUrl}/mensajes`, { body: '¿Puedo demandar a mi socio?' });
  assert.match(JSON.parse(last().leo_reply).es, /pregunta para un abogado de Juris/); // not hired yet: never "su abogado"
  assert.doesNotMatch(last().leo_reply, /su abogado|your lawyer|Ihre Anwältin/);
  await c.post(`${caseUrl}/mensajes`, { body: 'Gracias!' });
  assert.equal(last().leo_reply, null);
  const html = await (await c.get(caseUrl)).text();
  assert.match(html, /Leo:/); // the owl emoji became nothing in the office (src/icons.js)
  const j = await (await c.get(`${caseUrl}/mensajes.json?after=0`)).json();
  assert.ok(j.messages.some((m) => m.leo && /RD\$50,000/.test(m.leo)));
});

test('a message that answers the question Leo is waiting on goes into the case file, and Leo says so', async () => {
  const c = browser();
  const res = await c.post('/empezar', { ...account('leofact@test.local'), service: 'prestaciones-reclamo', description: 'Me despidieron de la empresa donde trabajaba.' });
  const caseUrl = res.headers.get('location').split('#')[0];
  const caseId = Number(caseUrl.split('/').pop());
  await c.post(`${caseUrl}/mensajes`, { body: 'Fue el 3 de noviembre' });
  assert.ok(get("SELECT value FROM case_facts WHERE case_id = ? AND key = 'fecha'", caseId));
  const r = JSON.parse(get('SELECT leo_reply FROM messages WHERE case_id = ? ORDER BY id DESC LIMIT 1', caseId).leo_reply);
  assert.match(r.es, /Lo anoté en su expediente \(Fecha:/);
});

test('no subscriptions: monthly and yearly services are not offered, and their old pages redirect', async () => {
  const services = require('../config/services');
  assert.ok(services.list.every((s) => !(s.per && s.per.every)));
  assert.ok(services.allById['plan-negocio'] && !services.byId['plan-negocio']);
  const res = await browser().get('/servicios/plan-negocio');
  assert.equal(res.status, 301);
  assert.equal(res.headers.get('location'), '/servicios');
});

test('the lawyer cannot quote under a published minimum, and charging under a published price takes a tick', async () => {
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  const quote = (id) => get('SELECT quote_amount FROM cases WHERE id = ?', id).quote_amount;
  const c = browser();
  let url = (await c.post('/empezar', { ...account('minfee@test.local'), service: 'compraventa', description: 'Compro un apartamento en Santo Domingo por 3 millones.' })).headers.get('location').split('#')[0];
  let id = Number(url.split('/').pop());
  assert.equal(quote(id), 30000);                                 // half the RD$60,000 minimum, to start
  await law.post(`/admin/casos/${id}/cotizacion`, { amount: '45000', currency: 'DOP' });
  assert.equal(quote(id), 30000);                                 // the published advance cannot be changed
  const d = browser();
  url = (await d.post('/empezar', intake('below@test.local'))).headers.get('location').split('#')[0];
  id = Number(url.split('/').pop());
  await law.post(`/admin/casos/${id}/cotizacion`, { amount: '30000', currency: 'DOP' });
  assert.equal(quote(id), 50000);                                 // the published SRL price stays
  await law.post(`/admin/casos/${id}/cotizacion`, { amount: '30000', currency: 'DOP', below: '1' });
  assert.equal(quote(id), 30000);
});

test('a percentage on a deal: half the minimum to start, then the share of the value, never below the minimum', async () => {
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  const cl = browser();
  const url = (await cl.post('/empezar', { ...account('deal@test.local'), service: 'compraventa', description: 'Compro un apartamento en Santo Domingo.' })).headers.get('location').split('#')[0];
  const id = Number(url.split('/').pop());
  let html = await (await cl.get(url)).text();
  assert.match(html, /RD\$30,000/);
  await cl.post(`${url}/aceptar`);
  await cl.upload(`${url}/pago`, 'anticipo.png', 'png');
  await law.post(`/admin/casos/${id}/pago`);
  const pay = require('../src/pay');
  const plan = () => pay.plan(get('SELECT * FROM cases WHERE id = ?', id));
  assert.equal(plan().phase, 'between');
  await law.post(`/admin/casos/${id}/recuperado`, { amount: '0' });
  assert.equal(plan().recovered, null);                                     // a deal has a value: 0 is refused
  await law.post(`/admin/casos/${id}/recuperado`, { amount: '2000000' });
  assert.deepEqual([plan().owed, plan().balance, plan().phase], [60000, 30000, 'balance']);   // 1.5% is 30,000: the minimum applies
  await law.post(`/admin/casos/${id}/recuperado`, { amount: '10000000' });
  assert.deepEqual([plan().owed, plan().balance], [150000, 120000]);
  html = await (await cl.get(url)).text();
  assert.match(html, /Valor de la operación/);
});

test('a recovery case: the client pays the advance, the lawyer records what was recovered, the balance follows', async () => {
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  const cl = browser();
  const url = (await cl.post('/empezar', { ...account('advance@test.local'), service: 'prestaciones-reclamo', description: 'Me despidieron sin pagarme las prestaciones.' })).headers.get('location').split('#')[0];
  const id = Number(url.split('/').pop());
  const row = () => get('SELECT payment_status, balance_status, recovered_amount FROM cases WHERE id = ?', id);
  let html = await (await cl.get(url)).text();
  assert.match(html, /Para empezar · anticipo/);
  assert.match(html, /RD\$35,000/);
  // The card with the hire button names the share, not only the advance
  assert.match(/Su precio está listo[\s\S]*?<form/.exec(html)[0], /30% de lo que se recupere/);
  await cl.post(`${url}/aceptar`);
  await law.post(`/admin/casos/${id}/recuperado`, { amount: '300000' });
  assert.equal(row().recovered_amount, null);                               // not before the advance is paid
  await cl.upload(`${url}/pago`, 'anticipo.png', 'png');
  await law.post(`/admin/casos/${id}/pago`);
  assert.equal(row().payment_status, 'paid');
  await law.post(`/admin/casos/${id}/pago`);
  assert.equal(row().balance_status, 'none');                               // no balance to confirm while nothing is recovered
  html = await (await cl.get(url)).text();
  assert.match(html, /Anticipo confirmado/);
  await law.post(`/admin/casos/${id}/recuperado`, { amount: '300,000' });
  assert.equal(row().recovered_amount, 300000);
  const { outbox } = require('../src/notify');
  const mail = outbox.filter((m) => m.to === 'advance@test.local' && m.key === 'balance_due').at(-1);
  assert.ok(mail);
  assert.doesNotMatch(mail.text, /RD\$|300,000|55,000|prestaciones/i);                // no amounts or case details by email
  html = await (await cl.get(url)).text();
  assert.match(html, /Saldo sobre lo recuperado: RD\$55,000/);
  await cl.upload(`${url}/pago`, 'saldo.png', 'png');
  assert.equal(row().balance_status, 'reported');
  await law.post(`/admin/casos/${id}/pago`);
  assert.equal(row().balance_status, 'paid');
  assert.equal(require('../src/pay').plan(get('SELECT * FROM cases WHERE id = ?', id)).phase, 'done');
});

test('the home page notice of a deadline: through its last day in Santo Domingo, then gone; its link leads to the right part', async () => {
  const { current, NOTICES } = require('../config/home-notice');
  assert.ok(current(new Date('2026-12-28T12:00:00Z'))); assert.ok(current(new Date('2027-01-01T03:59:00Z')), 'still 31 December there'); assert.equal(current(new Date('2027-01-01T04:01:00Z')), null);
  const home = await (await browser().get('/')).text(); assert.equal(home.includes('class="ho-notice"'), Boolean(current()));
  for (const n of NOTICES) { const [path, id] = n.href.split('#'), r = await browser().get(path); assert.equal(r.status, 200); assert.match((await r.text()).split(`id="${id}"`)[1].slice(0, 400), /amnist/i); for (const l of ['es', 'en', 'de']) assert.ok(n.say[l] && n.more[l]); }
});

test('the home page holds the first step: text, papers and prices; without scripts it opens the intake with the text', async () => {
  const b = browser();
  const home = await (await b.get('/')).text();
  assert.match(home, /<form class="st" method="post" action="\/empezar\/inicio" data-start/);
  assert.match(home, /<textarea id="st-text" name="description"[^>]*data-draft="intake"/);
  assert.match(home, /<div class="pp" data-papers\n/, 'the papers box is sent in place, so nothing moves');
  assert.match(require('node:fs').readFileSync(require('node:path').join(__dirname, '../public/css/public.css'), 'utf8'), /@media \(scripting: none\) \{[^}]*\.pp\b/, 'and hidden where scripts are off');
  assert.ok(home.indexOf('data-start') < home.indexOf('id="precios"') && home.indexOf('id="precios"') < home.indexOf('id="biblioteca"'), 'the case comes first, the library later');
  assert.match(home, /Cédula o pasaporte/, 'each price shows the papers it takes');
  assert.match(home, /RD\$45,000 <small>por clase<\/small>/, 'a fee per class or stage says so beside the amount');
  assert.match(home, /data-st-chip="prestaciones-reclamo"[^>]*data-price="30%[^"]*para empezar se pagan RD\$/, 'a percentage comes with what is paid to start');
  const steps = await (await b.get('/leo-pasos/divorcio')).json();
  assert.ok(steps.docs.includes('Acta de matrimonio'), 'the papers of the service picked, by name, for the box above "Añadir una foto"');
  const text = 'Me despidieron después de cuatro años y no me han pagado.';
  const res = await b.post('/empezar/inicio', { description: text, service: '' });
  assert.equal(res.status, 200);
  const page = await res.text();
  assert.ok(page.includes(text));
  assert.match(page, /value="otro" required checked/);
  assert.match(await (await b.post('/empezar/inicio', { description: text, service: 'srl' })).text(), /value="srl" required checked/);
  assert.equal((await b.get('/empezar/inicio')).status, 302);
});

test('papers that waited in the browser go into the case one by one, answered as data', async () => {
  const b = browser();
  const url = (await b.post('/empezar', intake('espera@test.local'))).headers.get('location');
  assert.match(await (await b.get(url)).text(), /data-papers-case="\/portal\/casos\/\d+\/documentos" hidden/);
  const send = (name, body) => {
    const fd = new FormData(); fd.set('_csrf', b.jar.csrf); fd.set('espera', '1'); fd.set('file', new Blob([body]), name);
    return fetch(base + url + '/documentos', { method: 'POST', body: fd, redirect: 'manual', headers: { cookie: Object.entries(b.jar).map(([k, v]) => `${k}=${v}`).join('; '), 'x-upload': '1' } });
  };
  assert.deepEqual(await (await send('acta.pdf', '%PDF-1.4 uno')).json(), { ok: true });
  assert.deepEqual(await (await send('carta.pdf', '%PDF-1.4 dos')).json(), { ok: true });
  assert.deepEqual(await (await send('carta.pdf', '%PDF-1.4 dos')).json(), { ok: true }, 'the same file again counts as delivered');
  assert.equal((await (await send('virus.exe', 'MZ')).json()).ok, undefined);
  assert.equal(get("SELECT COUNT(*) AS n FROM documents WHERE case_id = ? AND removed_at IS NULL", url.split('/').pop()).n, 2);
});

test('portal uploads sent with a progress bar get the next address, and the message waits for that page', async () => {
  const b = browser();
  const res0 = await b.post('/empezar', intake('progress@test.local'));
  const caseUrl = res0.headers.get('location');
  const send = async (name, content, extra = {}) => {
    const fd = new FormData();
    fd.set('_csrf', b.jar.csrf);
    fd.set('slot', '0');
    fd.set('file', new Blob([content]), name);
    const cookie = Object.entries(b.jar).map(([k, v]) => `${k}=${v}`).join('; ');
    const res = await fetch(base + caseUrl + '/documentos', { method: 'POST', body: fd, redirect: 'manual', headers: { cookie, 'x-upload': '1', ...extra } });
    for (const c of res.headers.getSetCookie()) { const [pair] = c.split(';'); const i = pair.indexOf('='); if (pair.slice(i + 1)) b.jar[pair.slice(0, i)] = pair.slice(i + 1); }
    return res;
  };
  let res = await send('pasaporte.pdf', '%PDF-1.4 progress');
  assert.equal(res.status, 200);
  const { to } = await res.json();
  assert.match(to, new RegExp('^' + caseUrl + '#'));
  assert.match(decodeURIComponent(b.jar.flash || ''), /Recibido/);
  const html = await (await b.get(caseUrl)).text();
  assert.match(html, /pasaporte\.pdf/);
  assert.match(html, /Recibido/);                        // the message shows on the page the browser opens next
  // A refused file answers the same way, with its reason waiting on the next page
  res = await send('virus.exe', 'MZ');
  assert.equal(res.status, 200);
  assert.match(decodeURIComponent(b.jar.flash || ''), /no se acepta/);
  // Without the header nothing changes: a plain form post still redirects
  res = await b.upload(caseUrl + '/documentos', 'otro.pdf', '%PDF-1.4 plain');
  assert.equal(res.status, 302);
});

test('the client sees at a glance what is paid and what is left, on the case and in the portal', async () => {
  const { run } = require('../src/db');
  const b = browser();
  const res0 = await b.post('/empezar', intake('tally@test.local'));
  const caseUrl = res0.headers.get('location');
  const id = Number(caseUrl.split('/').pop());
  let html = await (await b.get(caseUrl)).text();
  assert.doesNotMatch(html, /class="pay-tally/);           // nothing to tally before hiring
  await b.post(caseUrl + '/aceptar', { currency: 'DOP' });
  html = await (await b.get(caseUrl)).text();
  assert.match(html, /Por pagar ahora: <strong>RD\$25,000<\/strong> · Al terminar: RD\$25,000/);
  run(`UPDATE cases SET payment_status = 'paid', status = 'in_progress' WHERE id = ?`, id);
  html = await (await b.get(caseUrl)).text();
  assert.match(html, /Pagado: <strong>RD\$25,000<\/strong> de RD\$50,000 · Al terminar: <strong>RD\$25,000<\/strong>/);
  assert.match(html, /class="case-where"><strong[^>]*>Paso 3 de 4<\/strong>/);   // where the case stands, in one line on phones
  html = await (await b.get('/portal')).text();
  assert.match(html, /pay-tally-inline[\s\S]*Pagado: <strong>RD\$25,000<\/strong>/);
});

test('every client gets their own lawyer at sign-up and sees the lawyer’s card', async () => {
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  // The lawyer fills the card clients see; the login email stays private unless written as the contact email.
  let res = await law.post('/cuenta/ficha', { law_title: 'abogada', bar_no: '12345-678-90', law_langs: ['es', 'de'], law_bio: 'Derecho inmobiliario y de familia.', law_email: 'contacto@test.local', law_phone: '+1 809 555 0101' });
  assert.equal(res.status, 302);
  const lawyer = get("SELECT id, name FROM users WHERE email = 'lawyer@test.local'");

  const c = browser();
  res = await c.post('/registro', account('assigned@test.local'));
  assert.equal(res.status, 302);
  const client = get("SELECT id, lawyer_id FROM users WHERE email = 'assigned@test.local'");
  assert.equal(client.lawyer_id, lawyer.id);

  const html = await (await c.get('/portal')).text();
  assert.match(html, /id="mi-abogado"/);
  assert.match(html, /Su abogada/);
  assert.ok(html.includes(lawyer.name));
  assert.match(html, /12345-678-90/);
  assert.match(html, /español, alemán/);
  assert.doesNotMatch(html, /class="ml-bio"/); // the introduction is on the full profile, not the dashboard card
  assert.match(html, /mailto:contacto@test\.local/);
  assert.match(html, /href="tel:\+18095550101"/);
  assert.match(html, /wa\.me\/18095550101/);
  assert.ok(!html.includes('mailto:lawyer@test.local'));

  // Their cases go to that same lawyer.
  const caseId = require('../src/cases').createCase({ id: client.id }, 'srl', 'Quiero constituir una SRL con dos socios.');
  const kase = get('SELECT lawyer_id FROM cases WHERE id = ?', typeof caseId === 'object' ? caseId.id : caseId);
  assert.equal(kase.lawyer_id, lawyer.id);

  // The full profile: the card, the consultation hours from the firm's calendar, and the cases with this lawyer.
  const prof = await (await c.get('/portal/mi-abogado')).text();
  assert.match(prof, /Su abogada · Juris/);
  assert.match(prof, /Matrícula 12345-678-90/);
  assert.match(prof, /Derecho inmobiliario y de familia\./);
  assert.match(prof, /lunes a viernes, 09:00–17:00/);
  assert.match(prof, /class="lp-cases"/);
  // The case page names the lawyer and links to the profile.
  const caseHtml = await (await c.get('/portal/casos/' + (typeof caseId === 'object' ? caseId.id : caseId))).text();
  assert.match(caseHtml, /<a href="\/portal\/mi-abogado" class="case-lw">/);
  assert.match(caseHtml, /Su abogada en este caso/);
  // The card links to the profile; the header's red button is the Oficina Digital, and the account
  // (Mi cuenta, Mis pagos, Salir) is under the client's initials at the top right, not inside the office.
  assert.match(html, /<a href="\/portal\/mi-abogado">Ver perfil completo/);
  assert.match(html, /class="btn btn-small nav-office"[^>]*href="\/portal"|href="\/portal"[^>]*class="btn btn-small nav-office"/);
  const me = html.slice(html.indexOf('class="dd me-dd'), html.indexOf('</header>'));
  for (const bit of ['href="/portal"', 'href="/portal/pagos"', 'href="/cuenta"', 'action="/salir"']) assert.ok(me.includes(bit), bit);
  assert.doesNotMatch(html, /class="pd-acct"/);
  assert.match(await (await c.get('/cuenta')).text(), /action="\/salir"/);

  // A client may not save a lawyer card.
  res = await c.post('/cuenta/ficha', { bar_no: 'x' });
  assert.equal(get('SELECT bar_no FROM users WHERE id = ?', client.id).bar_no, null);
});

test('the Oficina Digital installs as an app and sends detail-free push notices', async () => {
  // Manifest and service worker are served from the site root
  const man = await (await fetch(base + '/manifest.webmanifest')).json();
  assert.equal(man.display, 'standalone');
  assert.equal(man.start_url.split('?')[0], '/portal');
  assert.ok(man.icons.some((i) => i.purpose === 'maskable'));
  const sw = await fetch(base + '/sw.js');
  assert.equal(sw.status, 200);
  assert.match(await sw.text(), /addEventListener\('push'/);
  const home = await (await fetch(base + '/')).text();
  assert.match(home, /<link rel="manifest" href="\/manifest.webmanifest">/);
  assert.match(home, /rel="apple-touch-icon"/);
  const key = await (await fetch(base + '/push/clave')).json();
  assert.match(key.key, /^[A-Za-z0-9_-]{80,}$/);

  const c = browser();
  await c.post('/registro', account('push@test.local'));
  const client = get('SELECT id FROM users WHERE email = ?', 'push@test.local');
  const page = await (await c.get('/portal/app')).text();
  assert.match(page, /iPhone o iPad/);
  assert.match(page, /data-push/);
  assert.match((await (await c.get('/cuenta')).text()), /href="\/portal\/app"/); // the install page is linked from Mi cuenta

  // Subscribing: only well-formed https subscriptions, and only for a signed-in person
  const sub = { endpoint: 'https://push.example.test/abc123', p256dh: 'B'.repeat(87), auth: 'a'.repeat(22), device: 'android' };
  assert.equal((await c.post('/push/alta', { ...sub, endpoint: 'http://evil.test/x' })).status, 400);
  assert.equal((await browser().post('/push/alta', sub)).status, 302);
  assert.equal((await c.post('/push/alta', sub)).status, 200);
  assert.equal(get('SELECT COUNT(*) AS n FROM push_subs WHERE user_id = ?', client.id).n, 1);

  // A notice to this client goes to the device too, with the email's detail-free text
  const { outbox } = require('../src/push');
  require('../src/notify').notify('push@test.local', 'new_message', { ref: 'LD-TEST-1', caseId: 99 });
  const n = outbox.at(-1);
  assert.equal(n.userId, client.id);
  assert.equal(n.url, '/portal/casos/99#mensajes');
  assert.match(n.body, /mensaje nuevo/);
  require('../src/notify').notify('push@test.local', 'password_reset', { path: '/restablecer/x' });
  assert.equal(outbox.at(-1), n);

  // The install page lists the device and can remove it; the QR code is an SVG of the page's address
  const qr = await fetch(base + '/app/qr.svg');
  assert.match(qr.headers.get('content-type'), /image\/svg\+xml/);
  assert.match(await qr.text(), /<svg[\s\S]*<path/);
  const devPage = await (await c.get('/portal/app')).text();
  assert.match(devPage, /class="pa-devs"[\s\S]*Android/);
  const subId = get('SELECT id FROM push_subs WHERE user_id = ?', client.id).id;
  const stranger = browser(); await stranger.post('/registro', account('stranger-push@test.local'));
  await stranger.post('/push/quitar', { id: subId });
  assert.equal(get('SELECT COUNT(*) AS n FROM push_subs WHERE user_id = ?', client.id).n, 1);
  assert.equal((await c.post('/push/quitar', { id: subId })).status, 302);
  assert.equal(get('SELECT COUNT(*) AS n FROM push_subs WHERE user_id = ?', client.id).n, 0);
  await c.post('/push/alta', sub);

  // Test notice once a minute; turning off removes the device
  assert.equal((await c.post('/push/prueba')).status, 200);
  assert.equal((await c.post('/push/prueba')).status, 429);
  await c.post('/push/baja', { endpoint: sub.endpoint });
  assert.equal(get('SELECT COUNT(*) AS n FROM push_subs WHERE user_id = ?', client.id).n, 0);

  // A confirmed consultation goes into the client's own calendar, without its topic; nobody else's
  const { run } = require('../src/db');
  const when = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 14) + '00:00.000Z';
  const k = run("INSERT INTO consultations (user_id, starts_at, mode, topic, status, created_at) VALUES (?, ?, 'video', 'TEMA-PRIVADO', 'confirmed', ?)", client.id, when, new Date().toISOString());
  const ics = await c.get('/portal/consultas/' + k.id + '/calendario.ics');
  assert.equal(ics.status, 200);
  assert.match(ics.headers.get('content-type'), /text\/calendar/);
  const body = await ics.text();
  assert.match(body, /BEGIN:VEVENT[\s\S]*DTSTART:\d{8}T\d{6}Z[\s\S]*END:VEVENT/);
  assert.doesNotMatch(body, /TEMA-PRIVADO/);
  assert.match(await (await c.get('/portal')).text(), new RegExp('/portal/consultas/' + k.id + '/calendario.ics'));
  const other = browser();
  await other.post('/registro', account('other-ics@test.local'));
  assert.equal((await other.get('/portal/consultas/' + k.id + '/calendario.ics')).status, 404);
  run("UPDATE consultations SET status = 'cancelled' WHERE id = ?", k.id);
});

// ---------- what a client does must arrive, and be seen (audit 3, Oficina Digital) ----------
const deskIn = async () => { const law = browser(); await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' }); return law; };
const openCase = async (email, more = {}) => {
  const c = browser();
  const url = (await c.post('/empezar', { ...intake(email), ...more })).headers.get('location').split('#')[0];
  return { c, url, id: Number(url.split('/').pop()) };
};
// Leo's own questions answered, so the next step is what comes after them
const answerFacts = (id) => { const cases = require('../src/cases'), c = cases.loadCase(id); require('../src/leo-file').prepare(c, require('../config/services').allById[c.service_id], cases.checklist(c)).info.facts.filter((f) => !f.done).forEach((f) => run('INSERT OR REPLACE INTO case_facts (case_id, key, value, created_at) VALUES (?,?,?,?)', id, f.key, 'No lo sé', new Date().toISOString())); };
const portalStep = (id) => { const cases = require('../src/cases'), p = require('../src/routes/portal'), c = cases.loadCase(id); return p.nextStep(c, p.checklistFor(c)); };
const sentTo = (key, from) => require('../src/notify').outbox.slice(from).filter((m) => m.key === key);
const outboxNow = () => require('../src/notify').outbox.length;

test('a form sent after the session ended comes back, once signed in, to the page it was on', async () => {
  const { url } = await openCase('of-sesion@test.local');
  const b = browser(); await b.get('/');
  const cookie = Object.entries(b.jar).map(([k, v]) => `${k}=${v}`).join('; ');
  const send = (path, referer) => fetch(base + path, { method: 'POST', redirect: 'manual', headers: { cookie, ...(referer ? { referer } : {}) }, body: new URLSearchParams({ _csrf: b.jar.csrf, body: 'Hola' }) });
  const to = async (...a) => decodeURIComponent((await send(...a)).headers.get('location'));
  assert.equal(await to(`${url}/mensajes`, base + url), `/ingresar?next=${url}`);
  assert.equal(await to('/portal/consultas/1/cancelar', base + '/portal'), '/ingresar?next=/portal');
  assert.equal(await to(`${url}/mensajes`), '/ingresar?next=/portal');
  assert.equal(await to(`${url}/mensajes`, 'https://otro.example/x'), '/ingresar?next=/portal');
  assert.equal(await to('/admin/casos/1/estado'), '/ingresar?next=/admin');
  assert.equal(decodeURIComponent((await b.get(url)).headers.get('location')), `/ingresar?next=${url}`);
});

test('what the lawyer asks for comes first until the client answers; then the case is ours and the lawyer hears once', async () => {
  const { c, url, id } = await openCase('of-pedido@test.local');
  const law = await deskIn();
  await c.post(`${url}/aceptar`, { currency: 'DOP' });
  // Hired, unpaid, documents missing: the question still shows, on the case and the dashboard
  await law.post(`/admin/casos/${id}/pedir`, { what: '¿Cuál es el nombre completo de sus socios?' });
  assert.equal(portalStep(id).icon, '💬');
  assert.match(await (await c.get(url)).text(), /Su abogado le pide: «¿Cuál es el nombre completo de sus socios\?»/);
  assert.match(await (await c.get('/portal')).text(), /Necesitamos algo de usted/);
  let from = outboxNow();
  await c.post(`${url}/mensajes`, { body: 'Son Ana Pérez y Luis Gómez' });
  assert.notEqual(portalStep(id).icon, '💬');
  assert.equal(sentTo('new_message', from).length, 1);
  assert.equal(sentTo('request_answered', from).length, 0);   // the message is notice enough

  // Paid, with everything else in; the lawyer asks for one more paper
  const cases = require('../src/cases');
  run("UPDATE cases SET payment_status = 'paid' WHERE id = ?", id);
  answerFacts(id);
  cases.checklist(cases.loadCase(id)).forEach((x) => require('../src/leo-file').skipDocument(cases.loadCase(id), null, String(x.i), 'no'));
  await law.post(`/admin/casos/${id}/pedir`, { what: 'Copia del  registro mercantil', as_doc: '1' });
  const item = cases.checklist(cases.loadCase(id)).pop();
  const step = portalStep(id);
  assert.equal(step.slot, item.i);
  assert.match(step.cta.es, /Subir/);
  const card = /class="leo-now[^]*?<\/div>\s*<div|class="leo-now[^]*$/.exec(await (await c.get(url)).text())[0];
  assert.match(card, new RegExp(`name="slot" value="${item.i}"`));
  // A file for something else does not answer it; the paper does
  from = outboxNow();
  await c.upload(`${url}/documentos`, 'otra.pdf', '%PDF otra cosa');
  assert.equal(portalStep(id).icon, '💬');
  assert.equal(sentTo('request_answered', from).length, 0);
  await c.upload(`${url}/documentos`, 'registro.pdf', '%PDF registro', { fields: { slot: String(item.i) } });
  assert.ok(portalStep(id).wait);
  if (cases.loadCase(id).status === 'waiting_client') assert.match(portalStep(id).title.es, /Recibimos lo que envió/);
  assert.doesNotMatch(/<li class="current"[^]*?<\/li>/.exec(await (await c.get(url)).text())[0], /Esperando por usted/);
  await c.upload(`${url}/documentos`, 'registro2.pdf', '%PDF registro 2', { fields: { slot: String(item.i) } });
  const told = sentTo('request_answered', from);
  assert.equal(told.length, 1);
  assert.equal(told[0].to, 'lawyer@test.local');
  assert.doesNotMatch(told[0].text + told[0].subject, /registro/i);
});

test('a company case: the signature record names the account that signed, not the one that opened the case', async () => {
  const { c, id, url } = await openCase('of-abre@test.local');
  const mate = browser(); await mate.post('/registro', { ...account('of-firma2@test.local'), name: 'Pedro Socio' });
  const co = require('../src/companies').create(get('SELECT * FROM users WHERE email = ?', 'of-abre@test.local'), { name: 'Prueba SRL' }).company;
  const u = get('SELECT id, name FROM users WHERE email = ?', 'of-firma2@test.local');
  run("INSERT INTO company_members (company_id, user_id, email, name, role, created_at, accepted_at) VALUES (?,?,?,?,'member',?,?)", co.id, u.id, 'of-firma2@test.local', u.name, new Date().toISOString(), new Date().toISOString());
  run('UPDATE cases SET company_id = ? WHERE id = ?', co.id, id);
  const law = await deskIn();
  await law.upload(`/admin/casos/${id}/documentos`, 'poder.pdf', '%PDF poder', { fields: { sign: 'on' } });
  const doc = get('SELECT id FROM documents WHERE case_id = ? AND sign_requested = 1', id);
  assert.equal((await mate.post(`${url}/firmar/${doc.id}`, { name: 'Pedro Socio', agree: 'on' })).status, 302);
  const rec = await (await law.get(`/portal/archivos/${doc.id}/constancia`)).text();
  assert.match(rec, /Pedro Socio<br>of-firma2@test\.local/);
  assert.doesNotMatch(rec, /of-abre@test\.local/);
  // A signature from before the column names the case's account, as it did
  run('UPDATE documents SET signed_by = NULL WHERE id = ?', doc.id);
  assert.match(await (await c.get(`/portal/archivos/${doc.id}/constancia`)).text(), /of-abre@test\.local/);
});

test('a client cancels a paid consultation: the lawyer is told, Mis pagos says it, and only once', async () => {
  const { c } = await openCase('of-cancela@test.local');
  const u = get('SELECT id FROM users WHERE email = ?', 'of-cancela@test.local');
  const at = new Date(Date.now() + 5 * 864e5).toISOString();
  const k = run("INSERT INTO consultations (user_id, starts_at, mode, topic, status, pay_status, paid_at, created_at) VALUES (?,?,'video','','confirmed','paid',?,?)", u.id, at, new Date().toISOString(), new Date().toISOString()).id;
  const from = outboxNow();
  await c.post(`/portal/consultas/${k}/cancelar`);
  assert.equal(get('SELECT status FROM consultations WHERE id = ?', k).status, 'cancelled');
  assert.match(await (await c.get('/portal')).text(), /Juris le escribe sobre el pago/);
  const html = await (await c.get('/portal/pagos')).text();
  assert.match(html, /Cancelada · Juris le escribe sobre el pago/);
  await c.post(`/portal/consultas/${k}/cancelar`);
  assert.match(await (await c.get('/portal')).text(), /ya no se puede cancelar/);
  const told = sentTo('consult_cancelled_client', from);
  assert.equal(told.length, 1);
  assert.doesNotMatch(told[0].text, /RD\$/);
  run('DELETE FROM consultations WHERE id = ?', k);   // other tests count the paid ones that were cancelled
});

test('a closed case asks for no payment and cannot be hired from a page left open', async () => {
  const { c, url, id } = await openCase('of-cerrado@test.local');
  await c.post(`${url}/retirar`, { why: 'resuelto' });
  await c.post(`${url}/aceptar`, { currency: 'DOP' });
  assert.equal(get('SELECT quote_accepted_at FROM cases WHERE id = ?', id).quote_accepted_at, null);
  assert.match(await (await c.get(url)).text(), /Este caso está cerrado, así que no se contrató/);
  const two = await openCase('of-cerrado2@test.local');
  await two.c.post(`${two.url}/aceptar`, { currency: 'DOP' });
  run("UPDATE cases SET status = 'closed' WHERE id = ?", two.id);
  const html = await (await two.c.get('/portal/pagos')).text();
  assert.match(html, /Caso cerrado/);
  assert.doesNotMatch(html, /Por pagar ahora<\/small><strong>RD|Ver cómo pagar/);
});

test('Mis pagos: what to pay now comes first, a credited consultation is explained, and Cobros agrees', async () => {
  const { c, id } = await openCase('of-suma@test.local');
  const u = get('SELECT id FROM users WHERE email = ?', 'of-suma@test.local').id, at = new Date().toISOString();
  const k = run("INSERT INTO consultations (user_id, starts_at, mode, topic, status, pay_status, paid_at, credited_case_id, created_at) VALUES (?,?,'video','','done','paid',?,?,?)", u, at, at, id, at).id;
  run("UPDATE cases SET quote_amount = 80000, quote_currency = 'DOP', pay_split = 1, quote_accepted_at = ?, consult_credit = 2500, consult_credit_id = ? WHERE id = ?", at, k, id);
  let html = await (await c.get('/portal/pagos')).text();
  assert.match(html, /id="pay-now">Por pagar ahora: <strong>RD\$37,500</);
  assert.match(html, /Honorarios:\s*<strong>RD\$80,000</);
  assert.match(html, /Su primer pago baja RD\$2,500/);
  assert.match(html, new RegExp(`descontada del caso <a href="/portal/casos/${id}"`));
  // A receipt for less than what is due: the lawyer sees it beside the button that confirms
  run("UPDATE cases SET payment_status = 'reported' WHERE id = ?", id);
  run("INSERT INTO case_facts (case_id, key, value, created_at) VALUES (?, '_paid_amount', ?, ?)", id, JSON.stringify({ n: 30000, cur: 'DOP', due: 37500, phase: 'first' }), at);
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  assert.match(await (await law.get('/admin/cobros?quien=todos')).text(), /transfirió <strong>RD\$30,000<\/strong>: faltan <strong>RD\$7,500/);
  html = await (await c.get('/portal/pagos')).text();
  assert.doesNotMatch(html, /id="pay-now"/);
  assert.match(html, /En revisión<\/small><strong>RD\$37,500/);
  // Closed without a payment: neither side asks for it
  run("UPDATE cases SET payment_status = 'none', status = 'closed' WHERE id = ?", id);
  assert.doesNotMatch(await (await law.get('/admin/cobros?quien=todos')).text(), new RegExp(`/admin/casos/${id}#`));
  run('UPDATE cases SET consult_credit_id = NULL WHERE id = ?', id); run('DELETE FROM consultations WHERE id = ?', k);
});

test('the case page has one next step in every state, the same one as the dashboard', async () => {
  const { c, url, id } = await openCase('of-estados@test.local');
  const cases = require('../src/cases'), page = async () => (await c.get(url)).text();
  const now = async () => /class="leo-now[^]*?<div class="leo-parts">/.exec(await page())[0];
  await c.post(`${url}/aceptar`, { currency: 'DOP', pay: 'half' });
  // Work under way with a question still open: the page and the dashboard ask for the same thing
  run("UPDATE cases SET payment_status = 'paid', status = 'in_progress' WHERE id = ?", id);
  assert.equal(portalStep(id).icon, '📝');
  assert.match(await page(), /para completar su expediente/);
  answerFacts(id);
  cases.checklist(cases.loadCase(id)).forEach((x) => require('../src/leo-file').skipDocument(cases.loadCase(id), null, String(x.i), 'no'));
  run("UPDATE users SET phone = '+1 809 555 0123' WHERE email = 'of-estados@test.local'");
  assert.match(await now(), /Su abogado tiene todo para trabajar/);
  // A hearing the client must go to is said in the card too
  const day = require('../src/workday').addDays(require('../src/case-dates').todayDR(), 3);
  run("INSERT INTO case_dates (case_id, kind, on_date, at_time, attend, created_at) VALUES (?, 'audiencia', ?, '09:30', 1, ?)", id, day, new Date().toISOString());
  assert.match(await now(), /Recuerde esta fecha[^]*Usted debe ir en persona/);
  // With an outside office: where it is, not "we are working on it"
  run("UPDATE cases SET outside_at = 'dgii', outside_since = '2026-12-01' WHERE id = ?", id);
  assert.match(await now(), /Ahora le toca a esa oficina[^]*Su expediente está en: DGII/);
  assert.match(portalStep(id).title.es, /DGII/);
  // Money recovered: the card asks for the balance instead of saying there is nothing to do
  run('UPDATE cases SET outside_at = NULL, pay_split = 0, advance_pct = 20, quote_amount = 10000, recovered_amount = 300000 WHERE id = ?', id);
  assert.match(await now(), /Ahora, solo esto[^]*pague el saldo[^]*href="[^"]*#honorarios"/);
  assert.doesNotMatch(await now(), /No tiene que hacer nada ahora/);
  // Finished with the second half due: that comes before the closing file and the opinion
  run("UPDATE cases SET advance_pct = NULL, recovered_amount = NULL, pay_split = 1, status = 'completed' WHERE id = ?", id);
  let html = await page();
  assert.ok(html.indexOf('Su caso terminó: pague el saldo') > 0 && html.indexOf('Su caso terminó: pague el saldo') < html.indexOf('id="cf-h"'));
  // Closed after hiring: no payment is asked for
  run("UPDATE cases SET status = 'closed', payment_status = 'none' WHERE id = ?", id);
  html = await page();
  assert.match(html, /aquí no se le pide ningún pago/);
  assert.doesNotMatch(html, new RegExp(`action="${url}/pago"`));
  // Withdrawn before hiring: start again, nothing to hire or pay
  const two = await openCase('of-retira@test.local');
  await two.c.post(`${two.url}/retirar`, { why: 'ahora_no' });
  html = await (await two.c.get(two.url)).text();
  assert.match(html, /Usted retiró este caso[^]*Empezar de nuevo/);
  assert.doesNotMatch(html, new RegExp(`action="${two.url}/aceptar"|Ver el expediente final`));
});

test('one file may answer two papers of the list; the same file twice for one paper is kept once', async () => {
  const { c, url, id } = await openCase('of-mismo@test.local');
  const put = (slot) => c.upload(`${url}/documentos`, 'cedulas.pdf', '%PDF cedulas', { fields: slot == null ? {} : { slot: String(slot) } });
  const n = () => get('SELECT COUNT(*) AS n FROM documents WHERE case_id = ?', id).n;
  await put(0); await put(0); assert.equal(n(), 1);
  await put(1); assert.equal(n(), 2);
  await put(null); assert.equal(n(), 2);
  assert.match(await (await c.get(url)).text(), /Añadir otra página o archivo/);
});

test('Leo answers questions, not statements; "ya lo subí" is answered from the case', async () => {
  const { asks } = require('../src/leo-reply');
  for (const q of ['cuanto cuesta un divorcio', 'Hola, como funciona', 'quiero saber si atienden sábados', 'Do you work with foreigners', 'Kann ich in Dollar zahlen', '¿Y ahora?']) assert.ok(asks(q), q);
  for (const s of ['El título está a nombre de mi esposo.', 'Es un apartamento en Bávaro', 'La casa es de mi madre, que murió en 2019', 'Ya le subí el título del apartamento.']) assert.ok(!asks(s), s);
  const { c, url, id } = await openCase('of-yasubi@test.local');
  const last = () => JSON.parse(get('SELECT leo_reply FROM messages WHERE case_id = ? ORDER BY id DESC LIMIT 1', id).leo_reply);
  await c.post(`${url}/mensajes`, { body: 'Ya le subí las cédulas' });
  assert.match(last().es, /Todavía no veo en el caso ningún documento de su lista/);
  await c.upload(`${url}/documentos`, 'ced.pdf', '%PDF ced', { fields: { slot: '0' } });
  await c.post(`${url}/mensajes`, { body: 'Ya le subí las cédulas' });
  assert.match(last().es, /De su lista ya tengo: .+\. Me falta: /);
  assert.doesNotMatch(last().es, /preguntas#/);
});

test('the shared page: no paper the client does not have, the status, and never the payment', async () => {
  const { c, url, id } = await openCase('of-comparte@test.local');
  await c.post(`${url}/no-tengo`, { slot: '0', note: 'se perdió' });
  await c.post(`${url}/familia`, { name: 'Rosa', email: 'of-rosa@test.local', relation: 'hermana' });
  const rosa = browser(); await rosa.post('/registro', { ...account('of-rosa@test.local'), name: 'Rosa Prueba' });
  const r = get('SELECT id FROM users WHERE email = ?', 'of-rosa@test.local');
  run('UPDATE case_shares SET user_id = ?, accepted_at = ? WHERE case_id = ?', r.id, new Date().toISOString(), id);
  const label = require('../src/cases').checklist(require('../src/cases').loadCase(id))[0].label.es;
  let html = await (await rosa.get(`/portal/compartidos/${id}`)).text();
  assert.ok(!html.includes(`<strong>${label}</strong>`));
  assert.match(html, /badge-quoted">Recibido/);
  run("UPDATE cases SET status = 'waiting_client' WHERE id = ?", id);
  assert.match(await (await rosa.get(`/portal/compartidos/${id}`)).text(), /Esperando por Ana/);
  // With no cases of her own, the ones she follows come before "start your first case"
  html = await (await rosa.get('/portal')).text();
  assert.ok(html.indexOf('Casos que usted sigue') > 0 && html.indexOf('Casos que usted sigue') < html.indexOf('Empiece su primer caso'));
  // A finished case with a document still to sign says so
  run("UPDATE cases SET status = 'completed' WHERE id = ?", id);
  await (await deskIn()).upload(`/admin/casos/${id}/documentos`, 'acta.pdf', '%PDF acta', { fields: { sign: 'on' } });
  assert.equal(portalStep(id).icon, '✍️');
});

test('a company number that is wrong gives the form back as it was typed', async () => {
  const c = browser(); await c.post('/registro', account('of-rncmal@test.local'));
  const to = (await c.post('/portal/empresa', { name: 'Colmado "El Sol" SRL', rnc: '12' })).headers.get('location');
  assert.match(to, /#crear$/);
  assert.match(await (await c.get(to.split('#')[0])).text(), /id="co-name"[^>]*value="Colmado &#34;El Sol&#34; SRL"/);
});

test('the message box keeps a draft per case', async () => {
  const c = browser();
  await c.post('/registro', account('draft@test.local'));
  const u = get('SELECT id FROM users WHERE email = ?', 'draft@test.local');
  const id = require('../src/cases').createCase({ id: u.id }, 'srl', 'Quiero constituir una SRL con dos socios.');
  const html = await (await c.get('/portal/casos/' + (typeof id === 'object' ? id.id : id))).text();
  assert.match(html, /<textarea id="msg-body"[^>]*data-draft="msg--portal-casos-\d+"[^>]*data-draft-sent/);
});

test('a client removes a file they uploaded; the lawyer still has it and can restore it', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('quitar@test.local'))).headers.get('location');
  const id = caseUrl.split('/').pop();
  await c.get(caseUrl);
  await c.upload(`${caseUrl}/documentos`, 'equivocado.pdf', '%PDF-1.4 equivocado');
  const doc = get('SELECT * FROM documents WHERE case_id = ?', id);
  assert.match(await (await c.get(caseUrl)).text(), /\/documentos\/\d+\/quitar/);

  await c.post(`${caseUrl}/documentos/${doc.id}/quitar`);
  assert.ok(get('SELECT removed_at FROM documents WHERE id = ?', doc.id).removed_at); // hidden, not deleted
  let html = await (await c.get(caseUrl)).text();
  assert.doesNotMatch(html, /equivocado\.pdf<\/a>/);
  assert.match(html, /Documento quitado por el cliente/);
  assert.equal((await c.get(`/portal/archivos/${doc.id}`)).status, 404);

  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  html = await (await law.get(`/admin/casos/${id}`)).text();
  assert.match(html, /Quitados por el cliente/);
  assert.equal((await law.get(`/portal/archivos/${doc.id}`)).status, 200);

  await law.post(`/admin/casos/${id}/documentos/${doc.id}/restaurar`);
  assert.equal(get('SELECT removed_at FROM documents WHERE id = ?', doc.id).removed_at, null);
  html = await (await c.get(caseUrl)).text();
  assert.match(html, /equivocado\.pdf/);
  assert.match(html, /Documento restaurado por la firma/);

  // someone else's file or a receipt cannot be removed by the client
  const other = browser();
  await other.post('/empezar', intake('otro-quitar@test.local'));
  await other.post(`${caseUrl}/documentos/${doc.id}/quitar`);
  assert.equal(get('SELECT removed_at FROM documents WHERE id = ?', doc.id).removed_at, null);
});

test('the dashboard shows the lawyer\'s latest message with a reply box, and the next document\'s upload box', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('escritorio@test.local'))).headers.get('location');
  const id = caseUrl.split('/').pop();
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  await law.post(`/admin/casos/${id}/mensajes`, { body: 'MENSAJE-DEL-ABOGADO: ¿me confirma el nombre de la empresa?' });
  let html = await (await c.get('/portal')).text();
  assert.match(html, /id="pd-msg"/);
  assert.match(html, /MENSAJE-DEL-ABOGADO/);
  assert.match(html, /data-tour-step/); // Leo's first-visit tour is on the page

  const res = await c.post(`${caseUrl}/mensajes`, { body: 'RESPUESTA-DESDE-EL-ESCRITORIO', back: 'portal' });
  assert.equal(res.headers.get('location'), '/portal');
  assert.ok(get('SELECT 1 FROM messages WHERE case_id = ? AND body = ?', id, 'RESPUESTA-DESDE-EL-ESCRITORIO'));
  html = await (await c.get('/portal')).text();
  assert.doesNotMatch(html, /id="pd-msg"/); // the client wrote last: nothing waits for them

  // Hired and paid: a document is next, and its upload box sits under the first task
  await c.post(`${caseUrl}/aceptar`);
  answerFacts(Number(id));
  const paid = await c.upload(`${caseUrl}/pago`, 'comprobante.png', 'png');
  assert.equal(paid.status, 302);
  assert.match(await (await c.get(caseUrl)).text(), /class="flash-now"[^<]*<span[^>]*><svg class="ico"[^]*?<\/svg><\/span> Lo siguiente: Mientras verificamos su pago, suba sus documentos\./); // what happens now, under the message
  await law.post(`/admin/casos/${id}/pago`);
  html = await (await c.get('/portal')).text();
  const m = html.match(/class="drop pd-quick-drop"[\s\S]*?name="slot" value="(\d+)"/);
  assert.ok(m, 'quick upload box on the dashboard');
  assert.doesNotMatch(html.match(/<ol class="[^"]*pd-todo-list[\s\S]*?<\/ol>/)[0], /Paso \d de \d/); // the task names what to do; the step stands on the case
  assert.match(await (await c.get(caseUrl)).text(), /class="case-where"[\s\S]*?Paso 3 de 4/);
  assert.match(html, /drop-photo-tip/);
  // The documents list always offers the next missing document (the upload comes back to it)
  assert.match(await (await c.get(caseUrl)).text(), /id="doc-next"[\s\S]*?\/documentos"/);
  const up = await c.upload(`${caseUrl}/documentos`, 'cedula.pdf', '%PDF-1.4 cedula-escritorio', { fields: { slot: m[1], back: 'portal' } });
  assert.equal(up.headers.get('location'), '/portal');
  assert.ok(get("SELECT 1 FROM documents WHERE case_id = ? AND original_name = 'cedula.pdf'", id));
});

test('a form sent from a page open too long offers the way back to that page, not to the form address', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('vieja@test.local'))).headers.get('location');
  const res = await fetch(base + `${caseUrl}/mensajes`, {
    method: 'POST', redirect: 'manual',
    headers: { cookie: Object.entries(c.jar).map(([k, v]) => `${k}=${v}`).join('; '), 'accept-language': 'es', referer: base + caseUrl + '#mensajes', 'content-type': 'application/x-www-form-urlencoded' },
    body: 'body=hola&_csrf=caducado',
  });
  assert.equal(res.status, 403);
  const html = await res.text();
  assert.match(html, new RegExp(`href="${caseUrl}#mensajes">Volver a la página`));
  assert.doesNotMatch(html, /href="[^"]*\/mensajes">Volver/);
  // A referer from another site is ignored
  const other = await fetch(base + `${caseUrl}/mensajes`, { method: 'POST', redirect: 'manual', headers: { cookie: Object.entries(c.jar).map(([k, v]) => `${k}=${v}`).join('; '), referer: 'https://example.com/x', 'content-type': 'application/x-www-form-urlencoded' }, body: 'body=hola&_csrf=caducado' });
  assert.match(await other.text(), /href="\/portal">/);
});

test('uploads from phones: several at once, a photo with no ending, an empty file, and taking one back from Mis documentos', async () => {
  const b = browser();
  const url = (await b.post('/empezar', intake('telefono@test.local'))).headers.get('location'), id = url.split('/').pop();
  const send = async (name, body, type, fields = {}) => {
    const fd = new FormData(); fd.set('_csrf', b.jar.csrf); for (const k in fields) fd.set(k, fields[k]); fd.set('file', new Blob([body], { type }), name);
    const res = await fetch(base + url + '/documentos', { method: 'POST', body: fd, redirect: 'manual', headers: { cookie: Object.entries(b.jar).map(([k, v]) => `${k}=${v}`).join('; '), 'x-upload': '1' } });
    const c = res.headers.getSetCookie().filter((x) => x.startsWith('flash=')).pop();
    return { json: await res.json(), flash: c ? decodeURIComponent(c) : '' };
  };
  assert.deepEqual((await send('frente.jpg', 'uno', 'image/jpeg', { slot: '0', espera: '1' })).json, { ok: true });
  const last = await send('reverso.jpg', 'dos'.repeat(9000), 'image/jpeg', { slot: '0', varios: '2', back: 'documentos' });
  assert.match(last.flash, /Sus 2 archivos quedaron guardados/);
  assert.equal(last.json.to, '/portal/documentos#faltan');
  await send('image', 'tres', 'image/jpeg');                                   // Android: no ending, only a type
  assert.match((await send('nube.pdf', '', 'application/pdf')).flash, /llegó vacío/);
  const names = require('../src/db').all('SELECT original_name AS n FROM documents WHERE case_id = ? ORDER BY id', id).map((d) => d.n);
  assert.deepEqual(names, ['frente.jpg', 'reverso.jpg', 'image.jpg']);
  const html = await (await b.get('/portal/documentos')).text(), rm = html.match(/action="(\/portal\/casos\/\d+\/documentos\/\d+\/quitar)"/);
  assert.ok(rm, 'a file can be taken back from Mis documentos');
  assert.equal((await b.post(rm[1], { back: 'documentos' })).headers.get('location'), '/portal/documentos');
  assert.equal(get('SELECT COUNT(*) AS n FROM documents WHERE case_id = ? AND removed_at IS NULL', id).n, 2);
});

test('Mis documentos lists what is missing, with its upload box, and what the client delivered', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('misdocs@test.local'))).headers.get('location');
  const id = caseUrl.split('/').pop();
  let html = await (await c.get('/portal/documentos')).text();
  assert.match(html, /Le falta entregar/);
  const m = html.match(/action="\/portal\/casos\/(\d+)\/documentos"[\s\S]*?name="slot" value="(\d+)"/);
  assert.ok(m && m[1] === id, 'upload box for the case');
  const up = await c.upload(`${caseUrl}/documentos`, 'pasaporte-largo-nombre.pdf', '%PDF-1.4 misdocs', { fields: { slot: m[2], back: 'documentos' } });
  assert.equal(up.headers.get('location'), '/portal/documentos#faltan');
  html = await (await c.get('/portal/documentos')).text();
  assert.match(html, /Lo que usted entregó/);
  assert.match(html, /pasaporte-largo-nombre\.pdf/);
  assert.doesNotMatch(html, /su abogado ya puede verlo/i); // pre-hire wording
  // only one's own papers
  const other = browser();
  await other.post('/empezar', intake('otro-misdocs@test.local'));
  assert.doesNotMatch(await (await other.get('/portal/documentos')).text(), /pasaporte-largo-nombre/);
  // the dashboard links here; its banner keeps only "Mi cuenta"
  html = await (await c.get('/portal')).text();
  assert.match(html, /href="\/portal\/documentos"/);
  assert.doesNotMatch(html, /data-ts-cycle/);
});

test('the document scanner script loads only for signed-in visitors', async () => {
  const anon = browser();
  assert.doesNotMatch(await (await anon.get('/')).text(), /\/js\/scan\.js/);
  const c = browser();
  await c.post('/empezar', intake('escaner@test.local'));
  const html = await (await c.get('/portal/documentos')).text();
  const src = html.match(/src="(\/js\/scan\.js[^"]*)"/);
  assert.ok(src, 'scan.js on the page');
  const js = await (await c.get(src[1])).text();
  assert.match(js, /function makePdf/);
  assert.doesNotMatch(js, /https?:\/\//); // nothing from elsewhere
});

test('the lawyer’s Mensajes inbox lists who waits for a reply, answers from there, and offers their saved replies', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('bandeja@test.local'))).headers.get('location').split('#')[0];
  const id = Number(caseUrl.split('/').pop());
  await c.post(`${caseUrl}/mensajes`, { body: 'PREGUNTA-EN-BANDEJA sobre mi caso' });
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  let html = await (await law.get('/admin/mensajes')).text();
  assert.match(html, /PREGUNTA-EN-BANDEJA/);
  assert.match(html, new RegExp(`href="/admin/mensajes\\?c=${id}#mensajes"`));
  assert.match(html, /href="\/admin\/mensajes"[^>]*><span class="nav-i".*?<\/span>Mensajes <span class="dot-count/); // the menu counts who waits

  // A saved reply, with the client's first name filled in, under the conversation's message box.
  await law.post('/admin/respuestas', { body: 'Hola, {nombre}. RESPUESTA-GUARDADA.', lang: '' });
  html = await (await law.get(`/admin/mensajes?c=${id}`)).text();
  assert.match(html, /class="chip chip-own"><span class="chip-t">Hola, Ana\. RESPUESTA-GUARDADA\.</);
  assert.match(html, /name="back" value="mensajes"/);

  const res = await law.post(`/admin/casos/${id}/mensajes`, { body: 'RESPUESTA-DESDE-BANDEJA', back: 'mensajes' });
  assert.equal(res.headers.get('location'), `/admin/mensajes?c=${id}#mensajes`);
  assert.ok(get('SELECT 1 FROM messages WHERE case_id = ? AND body = ?', id, 'RESPUESTA-DESDE-BANDEJA'));
  html = await (await law.get('/admin/mensajes')).text();
  assert.doesNotMatch(html, /PREGUNTA-EN-BANDEJA/); // answered: no longer waiting
  assert.match(await (await law.get('/admin')).text(), /Tiempo típico de respuesta \(30 días\)/);
  html = await (await law.get('/admin/mensajes?ver=todas')).text();
  assert.match(html, /Usted: RESPUESTA-DESDE-BANDEJA/);

  // A thank-you needs no reply: marked so, it stops waiting until the client writes again.
  await c.post(`${caseUrl}/mensajes`, { body: 'GRACIAS-SIN-PREGUNTA' });
  assert.match(await (await law.get('/admin/mensajes')).text(), /GRACIAS-SIN-PREGUNTA/);
  await law.post(`/admin/mensajes/${id}/resuelto`);
  html = await (await law.get('/admin/mensajes')).text();
  assert.doesNotMatch(html, /GRACIAS-SIN-PREGUNTA/);
  await c.post(`${caseUrl}/mensajes`, { body: 'OTRA-PREGUNTA-DESPUES' });
  assert.match(await (await law.get('/admin/mensajes')).text(), /OTRA-PREGUNTA-DESPUES/);

  // Saved replies are the author's own; another lawyer cannot delete them.
  const rep = get('SELECT id FROM saved_replies WHERE body LIKE ?', '%RESPUESTA-GUARDADA%');
  await c.post(`/admin/respuestas/${rep.id}/borrar`);
  assert.ok(get('SELECT 1 FROM saved_replies WHERE id = ?', rep.id));
  await law.post(`/admin/respuestas/${rep.id}/borrar`);
  assert.equal(get('SELECT 1 FROM saved_replies WHERE id = ?', rep.id), undefined);
});

test('the lawyer’s client page shows the person’s cases, messages and documents, and keeps a private note', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('ficha@test.local'))).headers.get('location').split('#')[0];
  await c.post(`${caseUrl}/mensajes`, { body: 'MENSAJE-PARA-LA-FICHA' });
  const uid = get('SELECT id FROM users WHERE email = ?', 'ficha@test.local').id;
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  let html = await (await law.get('/admin/clientes')).text();
  assert.match(html, new RegExp(`href="/admin/clientes/${uid}"`));
  html = await (await law.get(`/admin/clientes/${uid}`)).text();
  assert.match(html, /Ana Cliente/);
  assert.match(html, /MENSAJE-PARA-LA-FICHA/);
  assert.match(html, /Le espera una respuesta/);
  await law.post(`/admin/clientes/${uid}/notas`, { note: 'NOTA-PRIVADA-DE-LA-FIRMA' });
  html = await (await law.get(`/admin/clientes/${uid}`)).text();
  assert.match(html, /NOTA-PRIVADA-DE-LA-FIRMA/);
  // The client never sees it, and cannot open the page or write the note.
  assert.doesNotMatch(await (await c.get('/portal')).text(), /NOTA-PRIVADA-DE-LA-FIRMA/);
  assert.notEqual((await c.get(`/admin/clientes/${uid}`)).status, 200);
  await c.post(`/admin/clientes/${uid}/notas`, { note: 'CAMBIADA' });
  assert.equal(get('SELECT firm_note FROM users WHERE id = ?', uid).firm_note, 'NOTA-PRIVADA-DE-LA-FIRMA');
  assert.equal((await law.get('/admin/clientes/999999')).status, 404);
});

test('built-in video calls: the lawyer opens a room from a case, only that client and the firm get in, setup messages pass between them', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('video@test.local'))).headers.get('location').split('#')[0];
  const id = Number(caseUrl.split('/').pop());
  const other = browser();
  await other.post('/empezar', intake('otro-video@test.local'));
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  const { outbox } = require('../src/notify');
  const before = outbox.length;
  const res = await law.post(`/admin/casos/${id}/videollamada`);
  const room = res.headers.get('location');
  assert.match(room, /^\/sala\/[\w-]{20,}$/);
  // The client is invited without details, and sees the invitation at the top of their pages.
  const mail = outbox.slice(before).find((m) => m.to === 'video@test.local');
  assert.ok(mail && mail.key === 'video_call' && !/SRL|Ana/.test(mail.text));
  assert.match(await (await c.get('/portal')).text(), new RegExp(`class="call-banner[^]*href="${room}"`));
  assert.doesNotMatch(await (await other.get('/portal')).text(), /call-banner/);
  // Starting again while the room is open reuses it, without a second invitation.
  assert.equal((await law.post(`/admin/casos/${id}/videollamada`)).headers.get('location'), room);

  // Who gets in: the room's client and the firm. Another client and visitors do not.
  assert.equal((await c.get(room)).status, 200);
  assert.equal((await law.get(room)).status, 200);
  assert.equal((await other.get(room)).status, 404);
  assert.equal((await browser().get(room)).status, 302);
  assert.equal((await other.post(room + '/s', { kind: 'hello' })).status, 404);

  // Setup messages: each side reads only the other's, from where it joined.
  const start = (await (await c.get(room + '/s?after=-1')).json()).last;
  await law.post(room + '/s', { kind: 'offer', body: JSON.stringify({ sid: 'x', d: { type: 'offer', sdp: 'v=0' } }) });
  await law.post(room + '/s', { kind: 'nonsense', body: '1' });
  let j = await (await c.get(room + '/s?after=' + start)).json();
  assert.deepEqual(j.signals.map((s) => s.kind), ['offer']);
  assert.equal(j.peer, true);
  j = await (await law.get(room + '/s?after=' + start)).json();
  assert.deepEqual(j.signals, []); // not its own

  // A sent form without the CSRF token is refused.
  assert.equal((await c.post(room + '/s', { kind: 'hello' }, { csrf: false })).status, 403);

  // The lawyer closes it for both: the banner goes, the room says so.
  await law.post(room + '/terminar');
  assert.doesNotMatch(await (await c.get('/portal')).text(), /call-banner/);
  assert.match(await (await c.get(room)).text(), /Esta videollamada ya terminó/);
  assert.equal((await c.post(room + '/s', { kind: 'hello' })).status, 410);

  // A confirmed video consultation has its own room, the same one each time, for its client and the firm.
  const { run } = require('../src/db');
  const uid = get('SELECT id FROM users WHERE email = ?', 'video@test.local').id;
  const k = run(`INSERT INTO consultations (user_id, starts_at, mode, topic, status, created_at) VALUES (?,?,?,?,?,?)`,
    uid, new Date(Date.now() + 864e5 * 40).toISOString(), 'video', 'Tema', 'confirmed', new Date().toISOString()).id;
  const kr = (await c.get(`/sala/consulta/${k}`)).headers.get('location');
  assert.match(kr, /^\/sala\//);
  assert.equal((await law.get(`/sala/consulta/${k}`)).headers.get('location'), kr);
  assert.equal((await other.get(`/sala/consulta/${k}`)).status, 404);
});

test('video calls at any time: the lawyer calls a client without a case, the pages ring, "Ahora no" shows in the room, hanging up logs the length', async () => {
  const c = browser();
  await c.post('/registro', account('sin-caso-video@test.local'));
  const uid = get('SELECT id FROM users WHERE email = ?', 'sin-caso-video@test.local').id;
  const other = browser();
  await other.post('/registro', account('otro-sin-caso@test.local'));
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  // Nothing rings before a call; the button is on the client's page.
  assert.deepEqual(await (await c.get('/sala/activa.json')).json(), { call: null });
  assert.match(await (await law.get(`/admin/clientes/${uid}`)).text(), new RegExp(`action="/admin/clientes/${uid}/videollamada"`));
  const { outbox } = require('../src/notify');
  const before = outbox.length;
  const room = (await law.post(`/admin/clientes/${uid}/videollamada`)).headers.get('location');
  assert.match(room, /^\/sala\/[\w-]{20,}$/);
  assert.ok(outbox.slice(before).some((m) => m.to === 'sin-caso-video@test.local' && m.key === 'video_call'));
  assert.equal((await law.post(`/admin/clientes/${uid}/videollamada`)).headers.get('location'), room);
  assert.notEqual((await other.post(`/admin/clientes/${uid}/videollamada`)).headers.get('location'), room);
  // Every client page can ring: the room is reported to its client only, and the dialog is on the page.
  assert.equal((await (await c.get('/sala/activa.json')).json()).call.url, room);
  assert.equal((await (await other.get('/sala/activa.json')).json()).call, null);
  assert.match(await (await c.get('/portal')).text(), /dialog class="ring[^"]*" data-ring="\/sala\/activa.json"/);
  assert.doesNotMatch(await (await law.get('/admin')).text(), /data-ring=/);
  // The lawyer's room links back to the client's page.
  assert.match(await (await law.get(room)).text(), new RegExp(`href="/admin/clientes/${uid}"`));
  // "Ahora no": the lawyer's room hears it; opening the room afterwards clears it. Only the room's client can say it.
  assert.equal((await other.post(room + '/rechazar', { next: '/portal' })).status, 404);
  const no = await c.post(room + '/rechazar', { next: 'https://example.com/' });
  assert.equal(no.headers.get('location'), '/portal');
  assert.equal((await (await law.get(room + '/s?after=-1')).json()).declined, true);
  await c.get(room);
  assert.equal((await (await law.get(room + '/s?after=-1')).json()).declined, false);
  // Hanging up ends it for both and keeps how long they talked.
  const done = await law.post(room + '/terminar', { secs: '754', ajax: '1' });
  assert.deepEqual(await done.json(), { ok: true });
  assert.equal(get('SELECT talk_seconds FROM call_rooms WHERE token = ?', room.split('/').pop()).talk_seconds, 754);
  assert.equal((await (await c.get('/sala/activa.json')).json()).call, null);

  // From a case, the length goes to the case history.
  const caseUrl = (await c.post('/empezar', intake('sin-caso-video@test.local'))).headers.get('location').split('#')[0];
  const id = Number(caseUrl.split('/').pop());
  const r2 = (await law.post(`/admin/casos/${id}/videollamada`)).headers.get('location');
  await law.post(r2 + '/terminar', { secs: '125', ajax: '1' });
  const ev = get(`SELECT body FROM case_events WHERE case_id = ? AND kind = 'video_call_end'`, id);
  assert.equal(ev && ev.body, '2 min');
  assert.match(await (await c.get(caseUrl)).text(), /Videollamada terminada/);
});

test('case dates: the lawyer adds a hearing, the client sees it and gets a calendar file and a reminder the day before', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('fechas@test.local'))).headers.get('location').split('#')[0];
  const id = Number(caseUrl.split('/').pop());
  const other = browser();
  await other.post('/empezar', intake('otro-fechas@test.local'));
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  const dates = require('../src/case-dates');
  const work = require('../src/workday');
  const tomorrow = work.addDays(dates.todayDR(), 1);
  const { outbox } = require('../src/notify');
  let before = outbox.length;
  // A day in the past is refused.
  await law.post(`/admin/casos/${id}/fechas`, { action: 'add', kind: 'audiencia', on_date: '2020-01-01' });
  assert.equal(get('SELECT COUNT(*) AS n FROM case_dates WHERE case_id = ?', id).n, 0);
  await law.post(`/admin/casos/${id}/fechas`, { action: 'add', kind: 'audiencia', on_date: tomorrow, at_time: '09:30', title: 'Audiencia de conciliación', place: 'Palacio de Justicia, sala 3', attend: '1' });
  const d = get('SELECT * FROM case_dates WHERE case_id = ?', id);
  assert.equal(d.kind, 'audiencia'); assert.equal(d.at_time, '09:30'); assert.equal(d.attend, 1);
  // The client gets a detail-free notice and sees the date on the case and the dashboard.
  const mail = outbox.slice(before).find((m) => m.to === 'fechas@test.local');
  assert.ok(mail && mail.key === 'case_date' && !/conciliaci|Palacio|09:30/.test(mail.text + mail.subject));
  const page = await (await c.get(caseUrl)).text();
  assert.match(page, /id="fechas"[^]*Audiencia de conciliación[^]*Palacio de Justicia, sala 3[^]*debe ir en persona/);
  assert.match(await (await c.get('/portal')).text(), new RegExp(`href="/portal/casos/${id}#fechas"`));
  assert.match(await (await law.get('/admin/agenda?dia=' + tomorrow)).text(), /Audiencia de conciliación/);
  // The calendar file: its own client only; kind, time and place, never the lawyer's title.
  const ics = await c.get(`/portal/casos/${id}/fechas/${d.id}.ics`);
  assert.match(ics.headers.get('content-type'), /text\/calendar/);
  const body = await ics.text();
  assert.match(body, /SUMMARY:Audiencia · Juris/);
  assert.match(body, /LOCATION:Palacio de Justicia\\, sala 3/);
  assert.match(body, /DTSTART:\d{8}T133000Z/); // 9:30 in Santo Domingo is 13:30 UTC
  assert.doesNotMatch(body, /conciliaci/);
  assert.equal((await other.get(`/portal/casos/${id}/fechas/${d.id}.ics`)).status, 404);
  // The day before, from 9:00 Santo Domingo, one reminder.
  before = outbox.length;
  const jobs = require('../src/office-jobs');
  const atNine = new Date(Date.parse(dates.todayDR() + 'T13:05:00Z'));
  jobs.tick(atNine); jobs.tick(atNine);
  assert.equal(outbox.slice(before).filter((m) => m.to === 'fechas@test.local' && m.key === 'case_date_soon').length, 1);
  // Cancelling tells the client and takes the date off their page.
  before = outbox.length;
  await law.post(`/admin/casos/${id}/fechas`, { action: 'cancel', date: String(d.id) });
  assert.ok(outbox.slice(before).some((m) => m.to === 'fechas@test.local' && m.key === 'case_date_cancelled'));
  assert.doesNotMatch(await (await c.get(caseUrl)).text(), /id="fechas"/);
  assert.equal((await c.get(`/portal/casos/${id}/fechas/${d.id}.ics`)).status, 404);
  // Clients cannot add dates.
  assert.notEqual((await c.post(`/admin/casos/${id}/fechas`, { action: 'add', kind: 'cita', on_date: tomorrow })).status, 200);
  assert.equal(get('SELECT COUNT(*) AS n FROM case_dates WHERE case_id = ? AND cancelled_at IS NULL', id).n, 0);
});

test('renewals: the lawyer notes when a residency expires; the client sees it, gets notices at 60, 30 and 7 days, and starts it in one tap', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('renueva@test.local'))).headers.get('location').split('#')[0];
  const id = Number(caseUrl.split('/').pop());
  const { run } = require('../src/db');
  run(`UPDATE cases SET service_id = 'residencia-temporal', status = 'completed' WHERE id = ?`, id);
  const other = browser();
  await other.post('/empezar', intake('otro-renueva@test.local'));
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  const rn = require('../src/renewals');
  const work = require('../src/workday');
  const today = require('../src/case-dates').todayDR();
  const { outbox } = require('../src/notify');
  // The form suggests the renewing service for a temporary residency.
  assert.match(await (await law.get(`/admin/casos/${id}`)).text(), /id="renovacion"[^]*<option value="residencia-renovacion" selected>/);
  // Past days and unknown services are refused.
  await law.post(`/admin/casos/${id}/renovacion`, { action: 'add', due_on: '2020-01-01', service_id: 'residencia-renovacion' });
  await law.post(`/admin/casos/${id}/renovacion`, { action: 'add', due_on: work.addDays(today, 90), service_id: 'no-existe' });
  assert.equal(get('SELECT COUNT(*) AS n FROM case_renewals WHERE case_id = ?', id).n, 0);
  let before = outbox.length;
  const due = work.addDays(today, 90);
  await law.post(`/admin/casos/${id}/renovacion`, { action: 'add', due_on: due, service_id: 'residencia-renovacion', note: 'Residencia temporal, carnet 123' });
  const x = get('SELECT * FROM case_renewals WHERE case_id = ?', id);
  assert.equal(x.due_on, due);
  const mail = outbox.slice(before).find((m) => m.to === 'renueva@test.local');
  assert.ok(mail && mail.key === 'renewal_added' && !/carnet|123|Residencia temporal/.test(mail.text + mail.subject));
  // The client sees it on the dashboard and the case, with the button to start; another client does not.
  const dash = await (await c.get('/portal')).text();
  assert.match(dash, /id="renovaciones"[^]*Residencia temporal, carnet 123[^]*faltan 90 días/);
  assert.match(dash, new RegExp(`href="/empezar\\?servicio=residencia-renovacion&amp;renueva=${x.id}"`));
  assert.match(await (await c.get(caseUrl)).text(), /id="renovaciones"/);
  assert.doesNotMatch(await (await other.get('/portal')).text(), /id="renovaciones"/);
  // Notices: none at 90 days; at 60, 30 and 7 days one each, from 9:00, never twice.
  const jobs = require('../src/office-jobs');
  const at = (left) => new Date(Date.parse(work.addDays(due, -left) + 'T13:05:00Z'));
  const sentFor = () => outbox.filter((m) => m.to === 'renueva@test.local' && m.key === 'renewal_soon');
  jobs.tick(at(90)); assert.equal(sentFor().length, 0);
  jobs.tick(at(60)); jobs.tick(at(59)); assert.equal(sentFor().length, 1);
  assert.match(sentFor()[0].text, /60/); assert.doesNotMatch(sentFor()[0].text, /carnet|Residencia temporal/);
  jobs.tick(at(30)); jobs.tick(at(7)); jobs.tick(at(3)); assert.equal(sentFor().length, 3);
  // Leo puts it in the lawyer's plan 30 days before, not earlier.
  const input = { cases: [], consultations: [], reminders: [], renewals: rn.open(), userId: 1, blocked: new Set() };
  assert.ok(!work.planFor({ ...input, today: work.addDays(due, -31) }).main.concat(work.planFor({ ...input, today: work.addDays(due, -31) }).extra).some((t) => t.key === 'renew:' + x.id));
  const p30 = work.planFor({ ...input, today: work.addDays(due, -30) });
  assert.ok(p30.main.concat(p30.extra).some((t) => t.key === 'renew:' + x.id));
  // The intake opened from the renewal: the description is ready; another client cannot use it.
  const form = await (await c.get(`/empezar?servicio=residencia-renovacion&renueva=${x.id}`)).text();
  assert.match(form, new RegExp(`name="renueva" value="${x.id}"`));
  assert.doesNotMatch(await (await other.get(`/empezar?servicio=residencia-renovacion&renueva=${x.id}`)).text(), /name="renueva"/);
  await other.post('/empezar', { service: 'residencia-renovacion', description: 'Quiero renovar mi residencia temporal ahora.', consent: 'on', renueva: String(x.id) });
  assert.equal(get('SELECT started_case_id FROM case_renewals WHERE id = ?', x.id).started_case_id, null);
  const loc = (await c.post('/empezar', { service: 'residencia-renovacion', description: 'Quiero renovar lo que Juris tramitó en mi caso.', consent: 'on', renueva: String(x.id) })).headers.get('location');
  const newId = Number(loc.split('#')[0].split('/').pop());
  assert.equal(get('SELECT started_case_id FROM case_renewals WHERE id = ?', x.id).started_case_id, newId);
  assert.doesNotMatch(await (await c.get('/portal')).text(), /id="renovaciones"/);
  assert.ok(get(`SELECT 1 AS x FROM case_events WHERE case_id = ? AND kind = 'renewal_started'`, id));
  // Clients cannot add renewals; the lawyer can remove one.
  assert.notEqual((await c.post(`/admin/casos/${id}/renovacion`, { action: 'add', due_on: due, service_id: 'marca-gestion' })).status, 200);
  await law.post(`/admin/casos/${id}/renovacion`, { action: 'add', due_on: due, service_id: 'marca-gestion' });
  const y = get('SELECT id FROM case_renewals WHERE case_id = ? AND service_id = ?', id, 'marca-gestion');
  await law.post(`/admin/casos/${id}/renovacion`, { action: 'cancel', renewal: String(y.id) });
  assert.ok(get('SELECT cancelled_at FROM case_renewals WHERE id = ?', y.id).cancelled_at);
});

test('extra document requests: the lawyer adds a paper to the client\'s list; the client uploads it in its own box', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('extra-doc@test.local'))).headers.get('location').split('#')[0];
  const id = Number(caseUrl.split('/').pop());
  const other = browser();
  await other.post('/empezar', intake('otro-extra@test.local'));
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  const cases = require('../src/cases');
  const nBase = cases.checklist(cases.loadCase(id)).length;
  const { outbox } = require('../src/notify');
  const before = outbox.length;
  await law.post(`/admin/casos/${id}/pedir`, { what: 'Carta de no objeción del banco', as_doc: '1' });
  const x = get('SELECT * FROM doc_requests WHERE case_id = ?', id);
  assert.equal(x.label, 'Carta de no objeción del banco');
  const list = cases.checklist(cases.loadCase(id));
  assert.equal(list.length, nBase + 1);
  const item = list[list.length - 1];
  assert.equal(item.i, 1000 + x.id); assert.equal(item.n, nBase + 1);
  const mail = outbox.slice(before).find((m) => m.to === 'extra-doc@test.local');
  assert.ok(mail && !/no objeci/.test(mail.text + mail.subject));
  // Without the box ticked, it is a message only.
  await law.post(`/admin/casos/${id}/pedir`, { what: 'Una aclaración sobre la fecha' });
  assert.equal(get('SELECT COUNT(*) AS n FROM doc_requests WHERE case_id = ?', id).n, 1);
  // The client sees it in their list with an upload box for that slot.
  const page = await (await c.get(caseUrl)).text();
  assert.match(page, /Carta de no objeción del banco/);
  assert.match(page, new RegExp(`name="slot" value="${item.i}"`) );
  const docsPage = await (await c.get('/portal/documentos')).text();
  assert.match(docsPage, /Carta de no objeción del banco/);
  // Uploading to that slot files it there; another client cannot.
  const page2 = await (await c.get(caseUrl)).text();
  const csrf = /name="_csrf" value="([^"]+)"/.exec(page2)[1];
  assert.equal((await c.upload(`/portal/casos/${id}/documentos`, 'carta.pdf', '%PDF-1.4 carta', { csrf, fields: { slot: String(item.i) } })).status, 302);
  assert.ok(get('SELECT 1 AS x FROM documents WHERE case_id = ? AND label = ?', id, 'req:' + item.i));
  assert.ok(cases.checklist(cases.loadCase(id)).find((y) => y.i === item.i).files.length);
  // "No lo tengo" works for it too.
  assert.ok(require('../src/leo-file').skipDocument(cases.loadCase(id), null, String(item.i), 'Lo pido al banco'));
  // A slot number that is not on this case's list is filed without a slot.
  const otherId = get('SELECT c.id FROM cases c JOIN users u ON u.id = c.user_id WHERE u.email = ?', 'otro-extra@test.local').id;
  const op = await (await other.get(`/portal/casos/${otherId}`)).text();
  const ocsrf = /name="_csrf" value="([^"]+)"/.exec(op)[1];
  await other.upload(`/portal/casos/${otherId}/documentos`, 'x.pdf', '%PDF-1.4 x', { csrf: ocsrf, fields: { slot: String(item.i) } });
  assert.ok(!get('SELECT 1 AS x FROM documents WHERE case_id = ? AND label = ?', otherId, 'req:' + item.i));
  // The lawyer sees it marked and can remove a pending one.
  await law.post(`/admin/casos/${id}/pedir`, { what: 'Copia del contrato anterior', as_doc: '1' });
  const y = get('SELECT id FROM doc_requests WHERE case_id = ? AND label = ?', id, 'Copia del contrato anterior');
  assert.match(await (await law.get(`/admin/casos/${id}`)).text(), new RegExp(`/pedidos/${y.id}/quitar`));
  await law.post(`/admin/casos/${id}/pedidos/${y.id}/quitar`);
  assert.ok(get('SELECT cancelled_at FROM doc_requests WHERE id = ?', y.id).cancelled_at);
  assert.doesNotMatch(await (await c.get(caseUrl)).text(), /Copia del contrato anterior<\/h3>/);
  assert.notEqual((await c.post(`/admin/casos/${id}/pedidos/${x.id}/quitar`)).status, 200);
  assert.equal(get('SELECT cancelled_at FROM doc_requests WHERE id = ?', x.id).cancelled_at, null);
});

test('family access: the client invites someone they trust, who signs up with that email and follows the case', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('duena@test.local'))).headers.get('location').split('#')[0];
  const id = Number(caseUrl.split('/').pop());
  const { run } = require('../src/db');
  const owner = get('SELECT id FROM users WHERE email = ?', 'duena@test.local');
  run('INSERT INTO messages (case_id, author_id, body, created_at) VALUES (?,?,?,?)', id, owner.id, 'Mensaje privado sobre el dinero', new Date().toISOString());
  const { outbox } = require('../src/notify');
  let before = outbox.length;
  // Own email and bad email are refused.
  await c.post(`/portal/casos/${id}/familia`, { name: 'Yo', email: 'duena@test.local' });
  await c.post(`/portal/casos/${id}/familia`, { name: 'X', email: 'no-es-correo' });
  assert.equal(get('SELECT COUNT(*) AS n FROM case_shares WHERE case_id = ?', id).n, 0);
  await c.post(`/portal/casos/${id}/familia`, { name: 'Rosa', email: 'Hermana@Test.local', relation: 'hermana', can_upload: '1' });
  const sh = get('SELECT * FROM case_shares WHERE case_id = ?', id);
  assert.equal(sh.email, 'hermana@test.local'); assert.equal(sh.can_upload, 1);
  const mail = outbox.slice(before).find((m) => m.to === 'hermana@test.local');
  assert.ok(mail && mail.key === 'share_invite' && !/SRL|socios/.test(mail.text + mail.subject));
  assert.match(await (await c.get(caseUrl)).text(), /id="familia"[^]*Rosa[^]*todavía no aceptó/);
  // Signed out, the invitation explains; another account cannot take it.
  const rosa = browser();
  assert.match(await (await rosa.get('/invitacion/' + sh.token)).text(), /hermana@test\.local/);
  assert.equal((await rosa.get('/invitacion/' + 'f'.repeat(48))).status, 404);
  const intruder = browser();
  await intruder.post('/registro', account('intruso@test.local'));
  assert.equal((await intruder.get('/invitacion/' + sh.token)).status, 403);
  assert.equal((await intruder.get(`/portal/compartidos/${id}`)).status, 404);
  // Rosa creates her account with the invited email and lands on the shared case.
  await rosa.post('/registro', { ...account('hermana@test.local'), next: '/invitacion/' + sh.token });
  const go = await rosa.get('/invitacion/' + sh.token);
  assert.equal(go.headers.get('location'), `/portal/compartidos/${id}`);
  const page = await (await rosa.get(`/portal/compartidos/${id}`)).text();
  assert.match(page, /Caso de Ana que usted sigue/);
  assert.doesNotMatch(page, /Mensaje privado|RD\$/);
  assert.match(await (await rosa.get('/portal')).text(), new RegExp(`href="/portal/compartidos/${id}"`));
  // She cannot open the owner's own case page or act on it.
  assert.equal((await rosa.get(caseUrl)).status, 404);
  // She uploads a missing document into its slot; the owner is told without details.
  before = outbox.length;
  const csrf = /name="_csrf" value="([^"]+)"/.exec(page)[1];
  const slot = /name="slot" value="(\d+)"/.exec(page)[1];
  assert.equal((await rosa.upload(`/portal/compartidos/${id}/documentos`, 'cedula.pdf', '%PDF-1.4 rosa', { csrf, fields: { slot } })).status, 302);
  const doc = get('SELECT * FROM documents WHERE case_id = ? AND label = ?', id, 'req:' + slot);
  assert.ok(doc);
  assert.ok(outbox.slice(before).some((m) => m.to === 'duena@test.local' && m.key === 'share_uploaded'));
  assert.equal((await rosa.get('/portal/archivos/' + doc.id)).status, 200);
  // View-only: no upload.
  run('UPDATE case_shares SET can_upload = 0 WHERE id = ?', sh.id);
  assert.doesNotMatch(await (await rosa.get(`/portal/compartidos/${id}`)).text(), /compartidos\/\d+\/documentos/);
  assert.equal((await rosa.upload(`/portal/compartidos/${id}/documentos`, 'b.pdf', '%PDF-1.4 b', { csrf, fields: { slot } })).status, 403);
  // The lawyer sees who has access; the owner removes it and the door closes.
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  assert.match(await (await law.get(`/admin/casos/${id}`)).text(), /Personas de confianza del cliente[^]*Rosa/);
  await c.post(`/portal/casos/${id}/familia`, { action: 'remove', share: String(sh.id) });
  assert.equal((await rosa.get(`/portal/compartidos/${id}`)).status, 404);
  assert.equal((await rosa.get('/portal/archivos/' + doc.id)).status, 404);
});

test('search my office: the client finds words in their own cases, messages and documents, accent-blind, never another client\'s', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('busca@test.local'))).headers.get('location').split('#')[0];
  const id = Number(caseUrl.split('/').pop());
  const other = browser();
  const otherUrl = (await other.post('/empezar', { ...intake('otro-busca@test.local'), description: 'Necesito una notaría para firmar un poder especial.' })).headers.get('location').split('#')[0];
  const { run } = require('../src/db');
  const u = get('SELECT id FROM users WHERE email = ?', 'busca@test.local');
  run('INSERT INTO messages (case_id, author_id, body, created_at) VALUES (?,?,?,?)', id, u.id, 'Mañana llevo la copia de la Cédula a la Notaría <b>Pérez</b>.', new Date().toISOString());
  run('INSERT INTO documents (case_id, uploader_id, original_name, stored_name, label, created_at) VALUES (?,?,?,?,?,?)', id, u.id, 'cedula-frente.pdf', 'x1.pdf', 'req:0', new Date().toISOString());
  run('INSERT INTO documents (case_id, uploader_id, original_name, stored_name, label, created_at, removed_at) VALUES (?,?,?,?,?,?,?)', id, u.id, 'cedula-vieja.pdf', 'x2.pdf', 'req:0', new Date().toISOString(), new Date().toISOString());
  const page = await (await c.get('/portal/buscar?q=notaria+cedula')).text();
  assert.match(page, /<mark>Cédula<\/mark> a la <mark>Notaría<\/mark> &lt;b&gt;Pérez/);
  assert.match(page, new RegExp(`href="/portal/casos/${id}#m\\d+"`));
  assert.doesNotMatch(page, /poder especial/);
  const docs = await (await c.get('/portal/buscar?q=CEDULA')).text();
  assert.match(docs, /<mark>cedula<\/mark>-frente\.pdf/);
  assert.doesNotMatch(docs, /cedula-vieja/);
  assert.match(await (await c.get('/portal/buscar?q=SRL')).text(), new RegExp(`href="/portal/casos/${id}"`));
  assert.match(await (await c.get('/portal/buscar?q=zzzqqq')).text(), /No encontramos/);
  assert.match(await (await other.get('/portal/buscar?q=notaria')).text(), new RegExp(`href="${otherUrl}"`));
  assert.doesNotMatch(await (await other.get('/portal/buscar?q=cedula')).text(), /cedula-frente|Pérez/);
  assert.match(await (await c.get('/portal')).text(), /href="\/portal\/buscar"/);
  // A sentence and a plural find the same; a document made from a template is found too, and only by its owner.
  assert.match(await (await c.get('/portal/buscar?q=' + encodeURIComponent('¿dónde está mi cédula?'))).text(), /<mark>cedula<\/mark>-frente/);
  assert.match(await (await other.get('/portal/buscar?q=poderes')).text(), /<mark>poder<\/mark> especial/);
  run("INSERT INTO generated_docs (user_id, template_id, title, data, html, created_at, updated_at) VALUES (?, 'x', 'Contratos de alquiler', '{}', '', ?, ?)", u.id, new Date().toISOString(), new Date().toISOString());
  assert.match(await (await c.get('/portal/buscar?q=contrato+alquiler')).text(), /href="\/documentos\/\d+"><strong><mark>Contratos<\/mark> de <mark>alquiler/);
  assert.doesNotMatch(await (await other.get('/portal/buscar?q=alquiler')).text(), /Contratos/);
});

test('the front page of the office never says "all done" with something waiting: a consultation to pay, a message, an old case', async () => {
  const { run } = require('../src/db');
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('portada@test.local'))).headers.get('location').split('#')[0];
  const id = Number(caseUrl.split('/').pop()), u = get('SELECT id FROM users WHERE email = ?', 'portada@test.local');
  run("UPDATE cases SET quote_amount = NULL, quote_accepted_at = NULL WHERE id = ?", id);
  assert.match(await (await c.get('/portal')).text(), /Usted está al día/);
  const law = get("SELECT id FROM users WHERE role = 'admin'");
  run('INSERT INTO messages (case_id, author_id, body, created_at) VALUES (?,?,?,?)', id, law.id, '¿Tiene socios?', new Date().toISOString());
  let html = await (await c.get('/portal')).text();
  assert.match(html, /id="pd-todo-h">Tiene un mensaje</); assert.doesNotMatch(html, /Usted está al día|No tiene nada pendiente\. Su caso/);
  const k = run("INSERT INTO consultations (user_id, starts_at, mode, topic, status, pay_status, created_at) VALUES (?,?,'video','x','requested','due',?)", u.id, new Date(Date.now() + 40 * 864e5 + 123).toISOString(), new Date().toISOString());
  html = await (await c.get('/portal')).text();
  assert.match(html, new RegExp(`id="pd-todo-h">Hoy le toca 1 cosa<[^]*class="pd-lead">\\s*<a href="/portal/consultas/${k.id}/pago"`));
  run("UPDATE consultations SET status = 'cancelled' WHERE id = ?", k.id);
  // Twenty-five newer cases do not hide that the oldest one needs a decision; past the first five they fold.
  run("UPDATE cases SET quote_amount = 1000, updated_at = '2020-01-01T00:00:00.000Z' WHERE id = ?", id);
  for (let i = 0; i < 25; i++) run("INSERT INTO cases (ref, user_id, service_id, description, status, created_at, updated_at) VALUES (?,?,'srl','x','received',?,?)", 'PORT-' + i, u.id, new Date().toISOString(), new Date().toISOString());
  html = await (await c.get('/portal')).text();
  assert.match(html, new RegExp(`Hoy le toca 1 cosa<[^]*class="pd-lead">\\s*<a href="${caseUrl}`));
  assert.match(html, /Ver los otros 20 casos/);
});

test('en trámite: the lawyer notes the file is with an outside office; the case waits on it, the client sees where, Leo plans a follow-up', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('tramite@test.local'))).headers.get('location').split('#')[0];
  const id = Number(caseUrl.split('/').pop());
  const { run } = require('../src/db');
  // Hired, paid, documents in: the lawyer's turn.
  run(`UPDATE cases SET service_id = 'vecinos', created_at = '2026-12-01T12:00:00.000Z', quote_accepted_at = ?, payment_status = 'paid', status = 'in_progress', unread_admin = 0 WHERE id = ?`, new Date().toISOString(), id);   // opened before its list grew (config/docs-added.js)
  const office = require('../src/routes/admin-extra');
  const stepNow = () => office.loadCases().find((x) => x.id === id);
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  const { outbox } = require('../src/notify');
  let before = outbox.length;
  // "Otra oficina" needs its name.
  await law.post(`/admin/casos/${id}/tramite`, { action: 'set', office: 'otra' });
  assert.equal(get('SELECT outside_at FROM cases WHERE id = ?', id).outside_at, null);
  const since = require('../src/workday').addDays(require('../src/case-dates').todayDR(), -20);
  await law.post(`/admin/casos/${id}/tramite`, { action: 'set', office: 'titulos', since, ref: 'EXP-2026-0042' });
  const x = stepNow();
  assert.equal(x.step, 'outside'); assert.equal(x.turn, 'out');
  assert.ok(outbox.slice(before).some((m) => m.to === 'tramite@test.local' && m.key === 'case_update' && !/T[ií]tulos|EXP-/.test(m.text)));
  // The client sees where and since when; the Despacho lists it apart.
  assert.match(await (await c.get(caseUrl)).text(), /Dónde está su expediente[^]*Registro de Títulos[^]*EXP-2026-0042/);
  assert.match(await (await law.get('/admin')).text(), /id="tramite-afuera"/);
  assert.match(await (await law.get('/admin/casos?ver=tramite')).text(), new RegExp(`/admin/casos/${id}`));
  // Twenty days out: Leo's plan has a follow-up that is due.
  const work = require('../src/workday');
  const today = require('../src/case-dates').todayDR();
  const task = work.caseTasks(x, today, new Set()).find((t) => t.kind === 'follow');
  assert.ok(task && task.due <= today && /Registro de Títulos/.test(task.title.es));
  // "Ya pregunté" moves the next follow-up 14 days ahead.
  await law.post(`/admin/casos/${id}/tramite`, { action: 'checked' });
  assert.equal(work.caseTasks(stepNow(), today, new Set()).find((t) => t.kind === 'follow').due, work.addDays(today, 14));
  // Leo answers "¿cómo va?" with the office.
  const { replyTo } = require('../src/leo-reply');
  const r = replyTo({ ...stepNow(), steps: [], dates: [] }, { step: { kind: 'wait' }, pay: { state: 'paid' }, missing: [] }, null, '¿Cómo va mi caso?');
  assert.match(r.es, /su expediente está en Registro de Títulos/);
  // The office replied: back to the lawyer's turn, in the client's history.
  before = outbox.length;
  await law.post(`/admin/casos/${id}/tramite`, { action: 'back' });
  assert.equal(stepNow().step, 'work');
  assert.ok(get(`SELECT 1 AS x FROM case_events WHERE case_id = ? AND kind = 'outside_back'`, id));
  assert.doesNotMatch(await (await c.get(caseUrl)).text(), /Dónde está su expediente/);
  // Clients cannot set it.
  await c.post(`/admin/casos/${id}/tramite`, { action: 'set', office: 'dgii' });
  assert.equal(get('SELECT outside_at FROM cases WHERE id = ?', id).outside_at, null);
});

test('opinions: a completed case asks the client once for 1–5; the firm reads it, and a low score puts a call in Leo’s plan', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('opinion@test.local'))).headers.get('location').split('#')[0];
  const id = Number(caseUrl.split('/').pop());
  const other = browser();
  await other.post('/empezar', intake('otro-opinion@test.local'));
  // Not completed yet: no question, and a post is ignored.
  assert.doesNotMatch(await (await c.get(caseUrl)).text(), /id="opinion"/);
  await c.post(`${caseUrl}/opinion`, { score: '5' });
  assert.equal(get('SELECT COUNT(*) AS n FROM case_feedback WHERE case_id = ?', id).n, 0);
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  await law.post(`/admin/casos/${id}/estado`, { status: 'completed' });
  assert.match(await (await c.get(caseUrl)).text(), /id="opinion"[^]*name="score"/);
  // Another client cannot rate it; a score outside 1–5 is refused.
  await other.post(`${caseUrl}/opinion`, { score: '1' });
  await c.post(`${caseUrl}/opinion`, { score: '9' });
  assert.equal(get('SELECT COUNT(*) AS n FROM case_feedback WHERE case_id = ?', id).n, 0);
  await c.post(`${caseUrl}/opinion`, { score: '2', comment: 'Tardaron en responder' });
  await c.post(`${caseUrl}/opinion`, { score: '5' }); // once only
  assert.equal(get('SELECT score FROM case_feedback WHERE case_id = ?', id).score, 2);
  assert.match(await (await c.get(caseUrl)).text(), /Gracias por su opinión[^]*Tardaron en responder/);
  // The firm's page, the case page, and Leo's plan.
  const page = await (await law.get('/admin/opiniones')).text();
  assert.match(page, new RegExp(`id="op-${id}"[^]*2/5[^]*Tardaron en responder[^]*Ya hablé con el cliente`));
  assert.match(await (await law.get(`/admin/casos/${id}`)).text(), /Opinión del cliente[^]*2\/5/);
  const office = require('../src/routes/admin-extra');
  const today = require('../src/case-dates').todayDR();
  const tasks = () => require('../src/workday').caseTasks(office.loadCases().find((x) => x.id === id), today, new Set());
  assert.ok(tasks().some((t) => t.kind === 'feedback'));
  const fid = get('SELECT id FROM case_feedback WHERE case_id = ?', id).id;
  await law.post(`/admin/opiniones/${fid}/atendida`);
  assert.ok(!tasks().some((t) => t.kind === 'feedback'));
  // Clients cannot open the firm's page.
  assert.notEqual((await c.get('/admin/opiniones')).status, 200);
});

test('video calls: short-lived relay passwords follow the TURN REST format, and the check page is for lawyers only', async () => {
  const crypto = require('node:crypto');
  const { turnCredentials } = require('../src/calls');
  const cr = turnCredentials(7, 'secreto', Date.UTC(2026, 0, 1));
  const [exp, uid] = cr.username.split(':');
  assert.equal(uid, '7');
  assert.equal(Number(exp), Date.UTC(2026, 0, 1) / 1000 + 8 * 3600);
  assert.equal(cr.credential, crypto.createHmac('sha1', 'secreto').update(cr.username).digest('base64'));
  const c = browser();
  await c.post('/empezar', intake('prueba-video@test.local'));
  assert.equal((await c.get('/admin/prueba-video')).status === 200, false);
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  const page = await law.get('/admin/prueba-video');
  assert.equal(page.status, 200);
  assert.match(await page.text(), /data-vt/);
});

test('read receipts: each side sees whether the other has seen its latest message', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('visto@test.local'))).headers.get('location').split('#')[0];
  const id = Number(caseUrl.split('/').pop());
  await c.post(`${caseUrl}/mensajes`, { body: 'Hola, tengo una pregunta.' });
  assert.match(await (await c.get(caseUrl)).text(), /class="msg-seen" data-msg-seen>[^<]*<span aria-hidden="true">✓<\/span> Enviado/);
  let j = await (await c.get(`${caseUrl}/mensajes.json?after=0`)).json();
  assert.equal(j.seen.seen, false);
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  await law.get(`/admin/casos/${id}`);
  j = await (await c.get(`${caseUrl}/mensajes.json?after=0`)).json();
  assert.equal(j.seen.seen, true);
  assert.match(await (await c.get(caseUrl)).text(), /msg-seen is-seen[^]*Visto en Juris/);
  await law.post(`/admin/casos/${id}/mensajes`, { body: 'Con gusto. ¿Cuál es su pregunta?' });
  assert.match(await (await law.get(`/admin/casos/${id}`)).text(), /el cliente aún no lo ha visto/);
  await c.get(caseUrl);
  const lj = await (await law.get(`/admin/casos/${id}/mensajes.json?after=0`)).json();
  assert.equal(lj.seen.seen, true);
  assert.match(await (await law.get(`/admin/mensajes?c=${id}`)).text(), /Visto por el cliente/);
});

test('Mis pagos: each fee with what is confirmed and what is due, and nothing of other clients', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('pagos@test.local'))).headers.get('location').split('#')[0];
  const id = Number(caseUrl.split('/').pop());
  let html;
  const fresh = browser(); await fresh.post('/registro', account('pagos-nuevo@test.local'));
  assert.match(await (await fresh.get('/portal/pagos')).text(), /Todavía no hay pagos/);
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  html = await (await c.get('/portal/pagos')).text();
  assert.match(html, /aún sin contratar/);
  assert.doesNotMatch(html, /Por pagar ahora/);
  await c.post(`${caseUrl}/aceptar`, { currency: 'DOP' });
  html = await (await c.get('/portal/pagos')).text();
  assert.match(html, /Primera mitad, para empezar[^]*RD\$25,000[^]*Por pagar/);
  assert.match(html, /Por pagar ahora: <strong>RD\$25,000/);
  await law.post(`/admin/casos/${id}/pago`, { action: 'paid' });
  html = await (await c.get('/portal/pagos')).text();
  assert.match(html, /Pagado y confirmado<\/small><strong>RD\$25,000/);
  assert.match(html, /<svg class="ico ico-gap"[^]*?<\/svg>Confirmado/);
  const other = browser();
  await other.post('/empezar', intake('pagos-otro@test.local'));
  assert.doesNotMatch(await (await other.get('/portal/pagos')).text(), new RegExp(`/portal/casos/${id}`));
});

test('Cobros: a reported receipt waits on the lawyer, confirming it from there returns to the page and counts it as collected', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('cobros@test.local'))).headers.get('location').split('#')[0];
  const id = Number(caseUrl.split('/').pop());
  await c.post(`${caseUrl}/aceptar`, { currency: 'DOP' });
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  let html = await (await law.get('/admin/cobros')).text();
  assert.match(html, new RegExp(`Contrataron y aún no pagan[^]*/admin/casos/${id}#honorarios`));
  await c.upload(`${caseUrl}/pago`, 'comprobante.png', 'png');
  html = await (await law.get('/admin/cobros')).text();
  assert.match(html, new RegExp(`Comprobantes por verificar</h2>[^]*action="/admin/casos/${id}/pago"`));
  const res = await law.post(`/admin/casos/${id}/pago`, { back: 'cobros' });
  assert.equal(res.headers.get('location'), '/admin/cobros');
  html = await (await law.get('/admin/cobros')).text();
  assert.match(html, /Cobrado este mes[^<]*<\/small><strong>RD\$[1-9]/);
  assert.match(html, /Pagos confirmados recientes[^]*Primera mitad/);
  assert.equal((await c.get('/admin/cobros')).status === 200, false);
});

test('pre-hire wording: a case not hired yet never says "su abogado" outside the own-lawyer card', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('prehire-page@test.local'))).headers.get('location').split('#')[0];
  for (const hl of ['es', 'en', 'de']) {
    const html = (await (await c.get(`${caseUrl}?hl=${hl}`)).text()).replace(/<(a|div)[^>]*class="case-lw"[^]*?<\/\1>/, '');
    assert.doesNotMatch(html, /su abogad[oa]\b|your lawyer\b|Ihre Anwältin oder Ihr Anwalt|Ihrer Anwältin oder Ihrem Anwalt/i, hl);
  }
  await c.post(`${caseUrl}/mensajes`, { body: 'Hola' });
  assert.doesNotMatch(await (await c.get(caseUrl)).text(), /Mensajes con su abogado/);
});

test('Despacho pulse: the waiting-conversation count is available as JSON for lawyers only', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('pulso@test.local'))).headers.get('location').split('#')[0];
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  const before = (await (await law.get('/admin/pulso.json')).json()).inbox;
  await c.post(`${caseUrl}/mensajes`, { body: '¿Me confirma que recibió todo?' });
  assert.equal((await (await law.get('/admin/pulso.json')).json()).inbox, before + 1);
  assert.notEqual((await c.get('/admin/pulso.json')).status, 200);
});

test('a copy of my data: the client downloads their own cases and messages, without the firm\'s internal notes', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('misdatos@test.local'))).headers.get('location').split('#')[0];
  const id = Number(caseUrl.split('/').pop());
  await c.post(`${caseUrl}/mensajes`, { body: 'Mensaje para la copia.' });
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  await law.post(`/admin/casos/${id}/notas`, { notes: 'NOTA-INTERNA-SECRETA' });
  assert.match(await (await c.get('/cuenta')).text(), /href="\/cuenta\/mis-datos.json"/);
  const res = await c.get('/cuenta/mis-datos.json');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-disposition') || '', /attachment/);
  const text = await res.text();
  const j = JSON.parse(text);
  assert.equal(j.account.email, 'misdatos@test.local');
  assert.equal(j.cases.length, 1);
  assert.ok(j.cases[0].messages.some((m) => m.body === 'Mensaje para la copia.'));
  assert.doesNotMatch(text, /NOTA-INTERNA-SECRETA|password_hash|internal_notes|firm_note/);
  assert.equal((await law.get('/cuenta/mis-datos.json')).status, 404);
});

test('plan del caso: the lawyer writes and ticks steps, the client sees the progress and the history, a new case can reuse the plan', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('plan@test.local'))).headers.get('location').split('#')[0];
  const id = Number(caseUrl.split('/').pop());
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  assert.doesNotMatch(await (await c.get(caseUrl)).text(), /El plan de su caso/);
  for (const t of ['Revisar los documentos', 'Redactar los estatutos', 'Registrar la sociedad']) await law.post(`/admin/casos/${id}/plan`, { action: 'add', text: t });
  let html = await (await c.get(caseUrl)).text();
  assert.match(html, /El plan de su caso[^]*Paso 1 de 3[^]*Revisar los documentos[^]*Redactar los estatutos/);
  const { all } = require('../src/db');
  const steps = all('SELECT * FROM case_steps WHERE case_id = ? ORDER BY pos', id);
  const { outbox } = require('../src/notify');
  const mails = () => outbox.filter((m) => m.to === 'plan@test.local' && /Novedades/.test(m.subject)).length;
  const m0 = mails();
  await law.post(`/admin/casos/${id}/plan`, { action: 'done', step: String(steps[0].id) });
  await law.post(`/admin/casos/${id}/plan`, { action: 'done', step: String(steps[1].id) });
  await law.post(`/admin/casos/${id}/plan`, { action: 'undo', step: String(steps[1].id) });
  assert.equal(mails(), m0 + 1);
  html = await (await c.get(caseUrl)).text();
  assert.match(html, /Paso 2 de 3/);
  assert.match(html, /Paso cumplido[^]*Revisar los documentos/);
  await law.post(`/admin/casos/${id}/plan`, { action: 'up', step: String(steps[2].id) });
  assert.deepEqual(all('SELECT text FROM case_steps WHERE case_id = ? ORDER BY pos, id', id).map((x) => x.text), ['Revisar los documentos', 'Registrar la sociedad', 'Redactar los estatutos']);
  // another client's case of the same service can start from this plan; a client cannot change a plan
  const d = browser();
  const url2 = (await d.post('/empezar', intake('plan2@test.local'))).headers.get('location').split('#')[0];
  const id2 = Number(url2.split('/').pop());
  assert.match(await (await law.get(`/admin/casos/${id2}`)).text(), /Empezar con el último plan de la firma para este servicio/);
  await law.post(`/admin/casos/${id2}/plan`, { action: 'copy' });
  assert.equal(all('SELECT COUNT(*) AS n FROM case_steps WHERE case_id = ? AND done_at IS NULL', id2)[0].n, 3);
  assert.notEqual((await d.post(`/admin/casos/${id2}/plan`, { action: 'add', text: 'x' })).headers.get('location'), `/admin/casos/${id2}#plan-caso`);
});

test('Leo answers "¿cómo va mi caso?" with the step of the plan the lawyer wrote', () => {
  const { replyTo } = require('../src/leo-reply');
  const c = { id: 9, quote_accepted_at: '2026-01-01', quote_amount: 1000, quote_currency: 'DOP', payment_status: 'paid', status: 'in_progress',
    steps: [{ text: 'Revisar los documentos', done_at: '2026-01-02' }, { text: 'Presentar la instancia', done_at: null }, { text: 'Retirar el certificado', done_at: null }] };
  const f = { step: { kind: 'wait' }, pay: { state: 'paid' }, clientLeft: false, missing: [] };
  const r = replyTo(c, f, null, '¿Cómo va mi caso?');
  assert.match(r.es, /paso 2 de 3: «Presentar la instancia»/);
  assert.match(r.en, /step 2 of 3/);
  const none = replyTo({ ...c, steps: [] }, f, null, '¿Cómo va mi caso?');
  assert.doesNotMatch(none.es, /plan/);
  // The next date the lawyer set comes along, with day and time.
  const day = require('../src/workday').addDays(require('../src/case-dates').todayDR(), 5);
  const dated = replyTo({ ...c, dates: [{ kind: 'audiencia', on_date: '2020-01-01' }, { kind: 'audiencia', on_date: day, at_time: '09:30', title: 'Audiencia de fondo' }] }, f, null, '¿Cómo va mi caso?');
  assert.match(dated.es, new RegExp(`próxima fecha: audiencia «Audiencia de fondo», el ${day.split('-').reverse().join('/')} a las 09:30`));
  assert.match(dated.de, /nächster Termin/);
});

test('inbox: the lawyer sends a document from the conversation and comes back to it', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('inbox-doc@test.local'))).headers.get('location').split('#')[0];
  const id = Number(caseUrl.split('/').pop());
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  assert.match(await (await law.get(`/admin/mensajes?c=${id}`)).text(), /Enviar un documento a/);
  const res = await law.upload(`/admin/casos/${id}/documentos`, 'borrador.pdf', '%PDF-1.4 borrador', { fields: { back: 'mensajes' } });
  assert.equal(res.headers.get('location'), `/admin/mensajes?c=${id}#mensajes`);
  assert.match(await (await c.get(caseUrl)).text(), /borrador\.pdf/);
});

test('pay all or half: the client chooses at hire and can change it until a payment is sent', async () => {
  const pay = require('../src/pay');
  const c = browser();
  let res = await c.post('/empezar', intake('choice@test.local'));
  const url = res.headers.get('location'), id = url.split('/').pop();
  let html = await (await c.get(url)).text();
  assert.match(html, /¿Cómo prefiere pagar\?/);
  assert.match(html, /La mitad para empezar/);
  assert.match(html, /Todo al empezar/);
  await c.post(`${url}/aceptar`, { pay: 'full' });
  assert.match(await (await c.get(url)).text(), /Prefiere dejar el pago inicial hecho/);   // paying early is offered, quietly
  const row = () => get('SELECT * FROM cases WHERE id = ?', id);
  assert.equal(row().pay_split, 0);
  assert.equal(pay.plan(row()).due, row().quote_amount);                 // all of it to start
  html = await (await c.get(url)).text();
  assert.match(html, /Prefiero pagar la mitad/);
  await c.post(`${url}/forma-de-pago`, { pay: 'half' });
  assert.equal(row().pay_split, 1);
  assert.equal(pay.plan(row()).due, pay.half(row().quote_amount));
  await c.upload(`${url}/pago`, 'comprobante.png', 'png');
  assert.equal(row().payment_status, 'reported');
  await c.post(`${url}/forma-de-pago`, { pay: 'full' });                 // too late: a receipt is in
  assert.equal(row().pay_split, 1);
});

test('document previews: the page picture is served only to who may open the file, and the lists show it', async () => {
  const a = browser();
  const res = await a.post('/empezar', intake('preview@test.local'));
  const url = res.headers.get('location'), id = url.split('/').pop();
  const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(30, 7), Buffer.from([0xff, 0xd9])]).toString('latin1');
  await a.upload(`${url}/documentos`, 'foto.jpg', jpg);
  const doc = get('SELECT id FROM documents WHERE case_id = ? ORDER BY id DESC', id);
  let r = await a.get(`/portal/archivos/${doc.id}/vista?t=1`);
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type'), /image\/jpeg/);
  assert.match(r.headers.get('content-security-policy'), /default-src 'none'/);
  const html = await (await a.get(url)).text();
  assert.match(html, new RegExp(`class="doc-thumb" href="/portal/archivos/${doc.id}" data-dv="${doc.id}" data-dv-n="1"`));
  const b = browser();
  await b.post('/empezar', intake('stranger@test.local'));
  r = await b.get(`/portal/archivos/${doc.id}/vista?t=1`);
  assert.equal(r.status, 404);
});

test('expediente final: a finished case has a printable record and all its documents in one ZIP, only for its client', async () => {
  const a = browser();
  const res = await a.post('/empezar', intake('closing@test.local'));
  const url = res.headers.get('location'), id = url.split('/').pop();
  await a.upload(`${url}/documentos`, 'carta.pdf', '%PDF-1.4 one');
  await a.upload(`${url}/documentos`, 'carta.pdf', '%PDF-1.4 two');
  // not finished yet: no closing file
  let r = await a.get(`${url}/expediente-final`);
  assert.equal(r.status, 302);
  run("UPDATE cases SET status = 'completed' WHERE id = ?", id);
  run("INSERT INTO case_events (case_id, kind, status, created_at) VALUES (?, 'status', 'completed', ?)", id, new Date().toISOString());
  run("INSERT INTO case_steps (case_id, pos, text, done_at, created_at) VALUES (?, 1, 'Se presentó la solicitud', ?, ?)", id, new Date().toISOString(), new Date().toISOString());
  const page = await (await a.get(url)).text();
  assert.match(page, /Su expediente final/);
  const html = await (await a.get(`${url}/expediente-final`)).text();
  assert.match(html, /Expediente final/);
  assert.match(html, /Se presentó la solicitud/);
  assert.match(html, /carta\.pdf/);
  r = await a.get(`${url}/expediente-final.zip`);
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type'), /application\/zip/);
  const z = Buffer.from(await r.arrayBuffer());
  assert.equal(z.readUInt32LE(0), 0x04034b50);
  const s = z.toString('latin1');
  assert.ok(s.includes('Mis documentos/carta.pdf') && s.includes('Mis documentos/carta (2).pdf') && s.includes('LEAME.txt'));
  assert.ok(s.includes('%PDF-1.4 one') && s.includes('%PDF-1.4 two'));
  // each entry's checksum matches its data
  const { crc32 } = require('../src/zip');
  assert.equal(z.readUInt32LE(14), crc32(z.subarray(30 + z.readUInt16LE(26), 30 + z.readUInt16LE(26) + z.readUInt32LE(18))));
  const b = browser();
  await b.post('/empezar', intake('closing-stranger@test.local'));
  assert.equal((await b.get(`${url}/expediente-final.zip`)).status, 404);
  assert.equal((await b.get(`${url}/expediente-final`)).status, 404);
});

test('recomendar: a client’s link notes who recommended a new client, for the firm only', async () => {
  const a = browser();
  await a.post('/empezar', intake('refiere@test.local'));
  const page = await (await a.get('/portal/recomendar')).text();
  const code = (page.match(/\/r\/([a-z0-9]{8})/) || [])[1];
  assert.ok(code, 'the page shows the link');
  assert.match(page, /No damos premios/);
  assert.equal((await (await a.get('/portal/recomendar')).text()).match(/\/r\/([a-z0-9]{8})/)[1], code, 'the same link every time');
  const b = browser();
  let r = await b.get('/r/' + code);
  assert.equal(r.status, 302);
  await b.post('/empezar', intake('recomendado@test.local'));
  const nu = get('SELECT id, referred_by FROM users WHERE email = ?', 'recomendado@test.local');
  const ref = get('SELECT id FROM users WHERE email = ?', 'refiere@test.local');
  assert.equal(nu.referred_by, ref.id);
  // an unknown code sets nothing
  const c = browser();
  await c.get('/r/zzzzzzzz');
  await c.post('/empezar', intake('sin-ref@test.local'));
  assert.equal(get('SELECT referred_by FROM users WHERE email = ?', 'sin-ref@test.local').referred_by, null);
  // the firm sees it on both client pages; the client who shared the link does not see who used it
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  assert.match(await (await law.get(`/admin/clientes/${nu.id}`)).text(), new RegExp(`Le recomendó <a href="/admin/clientes/${ref.id}"`));
  assert.match(await (await law.get(`/admin/clientes/${ref.id}`)).text(), /Recomendó a 1 cliente/);
  assert.doesNotMatch(await (await a.get('/portal/recomendar')).text(), /recomendado@test/);
});

test('cómo nos encontró: the first link tag or linking site is noted on a new account and counted for the firm', async () => {
  const cf = require('../src/came-from');
  const fake = (query, referer) => ({ query, hostname: 'juris.do', get: (h) => (h === 'referer' ? referer : '') });
  assert.equal(cf.sourceOf(fake({}, 'https://www.google.com.do/')), 'google');
  assert.equal(cf.sourceOf(fake({}, 'https://l.facebook.com/l.php')), 'facebook');
  assert.equal(cf.sourceOf(fake({}, 'https://juris.do/servicios')), '', 'our own pages are not a source');
  assert.equal(cf.sourceOf(fake({}, '')), '');
  assert.equal(cf.sourceOf(fake({ utm_source: 'Grupo NY <b>' }, 'https://google.com/')), 'grupo-ny-b', 'the tag wins, cleaned');
  // AI assistants: by their address, by the tag they put themselves, and never taken for Google's search
  for (const [ref, name] of [['https://chatgpt.com/', 'chatgpt'], ['https://www.perplexity.ai/search', 'perplexity'], ['https://claude.ai/', 'claude'], ['https://gemini.google.com/app', 'gemini'], ['https://copilot.microsoft.com/', 'copilot']]) {
    assert.equal(cf.sourceOf(fake({}, ref)), name);
    assert.equal(cf.channelOf(name), 'ai');
  }
  assert.equal(cf.sourceOf(fake({ utm_source: 'chatgpt.com' }, '')), 'chatgpt', 'ChatGPT’s own tag is the same source');
  assert.equal(cf.sourceOf(fake({}, 'https://mail.google.com/')), 'correo', 'a link in an email is not a search');
  const b = browser();
  await b.get('/?utm_source=Grupo%20NY');
  assert.equal(b.jar.origen, 'grupo-ny');
  await b.get('/?utm_source=otro');
  assert.equal(b.jar.origen, 'grupo-ny', 'the first source is kept');
  await b.post('/empezar', intake('vino-de-ny@test.local'));
  const u = get('SELECT id, came_from FROM users WHERE email = ?', 'vino-de-ny@test.local');
  assert.equal(u.came_from, 'grupo-ny');
  assert.equal(b.jar.origen, undefined, 'the cookie is cleared once noted');
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  assert.match(await (await law.get(`/admin/clientes/${u.id}`)).text(), /Llegó desde grupo-ny/);
  const fn = await (await law.get('/admin/embudo')).text();
  assert.match(fn, /Cómo llegaron los clientes nuevos/);
  assert.match(fn, /<strong>grupo-ny<\/strong>\s*<span>1 cuenta · 1 caso /);
});

test('oficina digital: emojis become line icons, headings keep only their words, attributes and scripts stay clean', async () => {
  const { swap } = require('../src/icons');
  const out = swap('<h1>💳 Mis pagos</h1><a title="📅 Cita">📄Recibo</a><option>💬 Chat</option><script>x="📅"</script><p>✓ 🙂 🇩🇴 👋 hola</p>');
  assert.match(out, /<h1>Mis pagos<\/h1>/);
  assert.match(out, /title="Cita"><svg class="ico ico-gap"[^]*?<\/svg>Recibo<\/a>/);
  assert.match(out, /<option>Chat<\/option><script>x="📅"<\/script>/);
  assert.match(out, /<p>✓ 🙂 🇩🇴 hola<\/p>/);
  const a = browser();
  await a.post('/empezar', intake('iconos@test.local'));
  const page = await (await a.get('/portal')).text();
  const text = page.replace(/<script[^]*?<\/script>/g, '').replace(/<[^>]*>/g, ' ');
  assert.deepEqual(text.match(/\p{Extended_Pictographic}/gu)?.filter((e) => !'✓✕➤☰©®™'.includes(e)) || [], []);
  assert.match(page, /<svg class="ico"/);
});

test('cuentas de empresa: the team shares the company cases and their notices, never personal ones; leaving ends access', async () => {
  const { outbox } = require('../src/notify');
  const a = browser();
  const personal = (await a.post('/empezar', intake('co-admin@test.local'))).headers.get('location').split('#')[0];
  await a.post('/portal/empresa', { name: 'Ferretería Ejemplo SRL', rnc: '1-01-1234' });
  assert.equal(get('SELECT COUNT(*) AS n FROM companies WHERE name = ?', 'Ferretería Ejemplo SRL').n, 0, 'an RNC has 9 digits');
  await a.post('/portal/empresa', { name: 'Ferretería Ejemplo SRL', rnc: '1-01-12345-6' });
  const co = get('SELECT * FROM companies WHERE name = ?', 'Ferretería Ejemplo SRL');
  assert.equal(co.rnc, '101123456');
  // invite a colleague
  const sent = outbox.length;
  await a.post(`/portal/empresa/${co.id}/invitar`, { name: 'Berta', email: 'co-berta@test.local', role: 'member' });
  const mail = outbox.slice(sent).find((m) => m.key === 'company_invite');
  assert.ok(mail && mail.to === 'co-berta@test.local');
  const token = mail.url.split('/').pop();
  const b = browser();
  await b.post('/registro', { ...account('co-berta@test.local'), next: '/empresa/invitacion/' + token });
  let r = await b.get('/empresa/invitacion/' + token);
  assert.equal(r.status, 302);
  assert.ok(get('SELECT accepted_at FROM company_members WHERE email = ? AND company_id = ?', 'co-berta@test.local', co.id).accepted_at);
  // someone else cannot use the same invitation
  const x = browser();
  await x.post('/registro', account('co-outsider@test.local'));
  assert.equal((await x.get('/empresa/invitacion/' + token)).status, 403);
  // a case for the company; the intake offers the choice
  assert.match(await (await a.get('/empezar?para=' + co.id)).text(), /Para Ferretería Ejemplo SRL/);
  const caseUrl = (await a.post('/empezar', { service: 'srl', description: 'Necesitamos registrar la marca de la ferretería.', para: String(co.id), consent: 'on' })).headers.get('location').split('#')[0];
  const cid = Number(caseUrl.split('/').pop());
  assert.equal(get('SELECT company_id FROM cases WHERE id = ?', cid).company_id, co.id);
  // the colleague sees and works on it; the outsider does not; the colleague never sees the personal case
  r = await b.get(caseUrl);
  assert.equal(r.status, 200);
  assert.match(await r.text(), /Ferretería Ejemplo SRL/);
  assert.match(await (await b.get('/portal')).text(), new RegExp(`/portal/casos/${cid}`));
  await b.post(`${caseUrl}/mensajes`, { body: 'MENSAJE-DE-BERTA' });
  assert.ok(get('SELECT 1 AS x FROM messages WHERE case_id = ? AND body = ?', cid, 'MENSAJE-DE-BERTA'));
  assert.equal((await b.get(personal)).status, 404);
  assert.equal((await x.get(caseUrl)).status, 404);
  // a client notice about the company case reaches the whole team
  const before = outbox.length;
  require('../src/notify').notify('co-admin@test.local', 'share_uploaded', { ref: 'X', caseId: cid });
  assert.deepEqual(outbox.slice(before).map((m) => m.to).sort(), ['co-admin@test.local', 'co-berta@test.local']);
  // a member cannot manage the team
  await b.post(`/portal/empresa/${co.id}/invitar`, { name: 'Otro', email: 'co-otro@test.local' });
  assert.equal(get('SELECT 1 AS x FROM company_members WHERE email = ?', 'co-otro@test.local'), undefined);
  // the only administrator cannot leave while others remain
  const me = get('SELECT id FROM company_members WHERE company_id = ? AND email = ?', co.id, 'co-admin@test.local');
  await a.post(`/portal/empresa/${co.id}/miembros/${me.id}/quitar`);
  assert.equal(get('SELECT removed_at FROM company_members WHERE id = ?', me.id).removed_at, null);
  // removed: access ends at once, and the notices stop
  const bm = get('SELECT id FROM company_members WHERE company_id = ? AND email = ?', co.id, 'co-berta@test.local');
  await a.post(`/portal/empresa/${co.id}/miembros/${bm.id}/quitar`);
  assert.equal((await b.get(caseUrl)).status, 404);
  const after = outbox.length;
  require('../src/notify').notify('co-admin@test.local', 'share_uploaded', { ref: 'X', caseId: cid });
  assert.deepEqual(outbox.slice(after).map((m) => m.to), ['co-admin@test.local']);
  // the lawyer sees whose case it is
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  assert.match(await (await law.get(`/admin/casos/${cid}`)).text(), /Caso de la empresa/);
});

test('embudo por servicio: anonymous visits and opened forms per service and language, robots and lawyers not counted', async () => {
  const { get: g } = require('../src/db');
  const before = (step, id) => (g('SELECT SUM(n) AS n FROM funnel_daily WHERE step = ? AND service_id = ?', step, id) || {}).n || 0;
  const v0 = before('service_view', 'divorcio'), o0 = before('intake_open', 'divorcio');
  const a = browser();
  await a.get('/servicios/divorcio');
  await a.get('/empezar?servicio=divorcio');
  assert.equal(before('service_view', 'divorcio'), v0 + 1);
  assert.equal(before('intake_open', 'divorcio'), o0 + 1);
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  await law.get('/servicios/divorcio');
  assert.equal(before('service_view', 'divorcio'), v0 + 1, 'the firm’s own visits do not count');
  assert.equal(require('../src/funnel-stats').BOT.test('Mozilla/5.0 (compatible; Googlebot/2.1)'), true);
  const html = await (await law.get('/admin/embudo?dias=7')).text();
  assert.match(html, /Del inicio al cobro, por servicio/);
  assert.match(html, /Divorcio/);
  // clients cannot open it
  assert.notEqual((await a.get('/admin/embudo')).status, 200);
});

test('estadísticas: anonymous visitors, pages, sources and page speed; lawyers and robots not counted', async () => {
  const st = require('../src/site-stats');
  const { get: g } = require('../src/db');
  const n = (kind, key = '') => { st.flush(); return (g('SELECT SUM(n) AS n FROM site_daily WHERE kind = ? AND key = ?', kind, key) || {}).n || 0; };
  const v0 = n('views'), p0 = n('page', '/guias'), s0 = n('source', 'grupo-x'), d0 = n('device', 'phone'), nf0 = n('notfound', '/no-existe-aqui');
  const phone = { 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Mobile Safari', 'accept-language': 'es-US,es;q=0.9' };
  await fetch(base + '/guias?utm_source=grupo-x', { headers: phone });
  await fetch(base + '/guias', { headers: phone });
  await fetch(base + '/no-existe-aqui', { headers: phone });
  await fetch(base + '/guias', { headers: { 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1)' } });
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(n('views'), v0 + 2, 'two pages by a person; the robot is not counted');
  assert.equal(n('page', '/guias'), p0 + 2);
  assert.equal(n('source', 'grupo-x'), s0 + 1);
  assert.equal(n('notfound', '/no-existe-aqui'), nf0 + 1);
  assert.ok(n('device', 'phone') <= d0 + 1, 'the same visitor counts once a day');
  assert.equal(st.pageOf('/portal/casos/12'), '/portal', 'private pages only as their area');
  assert.equal(st.region('es-US,es;q=0.9'), 'US');
  // page speed from the browser, rated with Google's limits
  const g0 = n('vital', 'lcp:good'), p1 = n('vital', 'cls:poor');
  const r = await fetch(base + '/metricas-web', { method: 'POST', headers: { ...phone, 'content-type': 'application/x-www-form-urlencoded' }, body: 'lcp=1800&cls=0.4&inp=abc' });
  assert.equal(r.status, 204);
  assert.equal(n('vital', 'lcp:good'), g0 + 1);
  assert.equal(n('vital', 'cls:poor'), p1 + 1);
  // the lawyer's own visits do not count, and the page shows the numbers
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  const v1 = n('views');
  await law.get('/guias');
  assert.equal(n('views'), v1);
  for (const d of [7, 30, 90, 365]) assert.equal((await law.get('/admin/estadisticas?dias=' + d)).status, 200);
  const html = await (await law.get('/admin/estadisticas?dias=30&ver=visitantes')).text();
  assert.match(html, /Estadísticas/);
  assert.match(html, /Páginas más vistas/);
  assert.match(html, /Estados Unidos/);
  const rep = st.report(30);
  assert.ok(rep.sources.some((x) => x.key === 'grupo-x'));
  assert.ok(rep.vitals.lcp && rep.vitals.lcp.good >= 1);
  assert.match(await (await law.get('/admin/estadisticas?dias=30')).text(), /<svg class="mc mc-cols"/);
  assert.doesNotMatch(html, / style="/);
  const csv = await law.get('/admin/estadisticas.csv?dias=7');
  assert.match(csv.headers.get('content-type'), /text\/csv/);
  const lines = (await csv.text()).trim().split('\n');
  assert.match(lines[0], /^day,visitors,page_views,new_accounts,cases_sent,hired/);
  assert.equal(lines.length, 8, 'one row per day');
  // clients cannot open it
  const a = browser();
  await a.post('/registro', account('stats-' + Date.now() + '@test.local'));
  assert.notEqual((await a.get('/admin/estadisticas')).status, 200);
});

test('estadísticas tabs: robots by name, entry pages, hours, services, cases and monthly goals', async () => {
  const st = require('../src/site-stats');
  const { get: g } = require('../src/db');
  const n = (kind, key = '') => { st.flush(); return (g('SELECT SUM(n) AS n FROM site_daily WHERE kind = ? AND key = ?', kind, key) || {}).n || 0; };
  const c0 = n('crawler', 'GPTBot'), f0 = n('crawlfile', 'GPTBot /llms.txt'), v0 = n('views'), e0 = n('entry', '/servicios');
  const bot = { 'user-agent': 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)' };
  await fetch(base + '/llms.txt', { headers: bot });
  await fetch(base + '/servicios', { headers: bot });
  await fetch(base + '/servicios', { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0) Firefox/130', referer: 'https://www.google.com/' } });
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(n('crawler', 'GPTBot'), c0 + 1, 'a robot page counts for the robot');
  assert.equal(n('crawlfile', 'GPTBot /llms.txt'), f0 + 1);
  assert.equal(n('views'), v0 + 1, 'robots are not visitors');
  assert.equal(n('entry', '/servicios'), e0 + 1, 'a page reached from another site starts a visit');
  assert.equal(st.crawlerOf('Mozilla/5.0 (compatible; Googlebot/2.1)').group, 'search');
  assert.equal(st.crawlerOf('ClaudeBot/1.0').group, 'ai');
  assert.ok(st.liveNow().thirty >= 1);
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  for (const ver of ['resumen', 'visitantes', 'servicios', 'casos', 'buscadores', 'velocidad']) {
    const r = await law.get('/admin/estadisticas?dias=30&ver=' + ver);
    assert.equal(r.status, 200, ver);
    const html = await r.text();
    assert.doesNotMatch(html, / style="/, ver);
    if (ver === 'buscadores') assert.match(html, /GPTBot/);
    if (ver === 'visitantes') assert.match(html, /mc-heat/);
    if (ver === 'casos') assert.match(html, /Por abogado/);
    if (ver === 'servicios') assert.match(html, /Por área/);
  }
  // monthly goals: set, shown with the pace, cleared when left blank
  const r = await law.post('/admin/estadisticas/metas', { visitors: '1.000', cases: '40', hired: '', money_DOP: 'RD$500,000', money_USD: '' });
  assert.equal(r.status, 302);
  const goals = st.goals();
  assert.equal(goals.rows.find((x) => x.key === 'visitors').target, 1000);
  assert.equal(goals.rows.find((x) => x.key === 'money_DOP').target, 500000);
  assert.equal(goals.rows.find((x) => x.key === 'hired').target, null);
  assert.match(await (await law.get('/admin/estadisticas')).text(), /mc-goal/);
  await law.post('/admin/estadisticas/metas', { visitors: '', cases: '', hired: '', money_DOP: '', money_USD: '' });
  assert.equal(st.goals().set, false);
  // clients cannot set goals
  const a = browser();
  await a.post('/registro', account('goals-' + Date.now() + '@test.local'));
  assert.notEqual((await a.post('/admin/estadisticas/metas', { visitors: '5' })).status, 302);
});

test('estadísticas behaviour: visits, journeys, reading, searches, campaigns and Leo topics, as totals only', async () => {
  const st = require('../src/site-stats'), ins = require('../src/site-insights');
  const { get: g } = require('../src/db');
  const n = (kind, key = '') => { st.flush(); return (g('SELECT SUM(n) AS n FROM site_daily WHERE kind = ? AND key = ?', kind, key) || {}).n || 0; };
  st.sweepVisits(true);
  const ua = { 'user-agent': 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36', 'accept-language': 'es-DO' };
  const j0 = n('journey', '/ › /servicios › /servicios/srl'), c0 = n('campaign', 'facebook / grupo / prueba-x'), s0 = n('step', '/servicios › /servicios/srl');
  const i0 = n('goal_src', 'facebook|intake'), gc0 = n('goal_camp', 'prueba-x|intake'), os0 = n('os', 'Android');
  await fetch(base + '/?utm_source=facebook&utm_medium=grupo&utm_campaign=prueba-x', { headers: ua });
  await fetch(base + '/servicios', { headers: { ...ua, referer: base + '/' } });
  await fetch(base + '/servicios/srl', { headers: { ...ua, referer: base + '/servicios' } });
  await fetch(base + '/empezar?servicio=srl', { headers: { ...ua, referer: base + '/servicios/srl' } });
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(n('step', '/servicios › /servicios/srl'), s0 + 1, 'page to page');
  assert.equal(n('campaign', 'facebook / grupo / prueba-x'), c0 + 1);
  assert.equal(n('goal_src', 'facebook|intake'), i0 + 1, 'the form opened, counted for the visit’s source');
  assert.equal(n('goal_camp', 'prueba-x|intake'), gc0 + 1);
  assert.ok(n('os', 'Android') <= os0 + 1);
  // reading and a WhatsApp tap from the browser
  const w0 = n('goal', 'whatsapp'), r0 = n('read_n', '/servicios/srl');
  await fetch(base + '/metricas-web', { method: 'POST', headers: { ...ua, 'content-type': 'application/x-www-form-urlencoded' }, body: 'page=/servicios/srl&secs=42&scroll=80&w=412&clicks=whatsapp' });
  assert.equal(n('read_n', '/servicios/srl'), r0 + 1);
  assert.equal(n('goal', 'whatsapp'), w0 + 1);
  await fetch(base + '/metricas-web', { method: 'POST', headers: { ...ua, 'content-type': 'application/x-www-form-urlencoded' }, body: 'clicks=whatsapp' });
  assert.equal(n('goal', 'whatsapp'), w0 + 1, 'once per visit');
  // searches: words only; numbers and emails are dropped whole
  const q0 = n('search', 'sociedad srl'), p0 = n('search_pick', 'sociedad srl › /servicios/srl');
  await fetch(base + '/buscar/hecha?q=Sociedad%20SRL&n=4', { headers: ua });
  await fetch(base + '/buscar/hecha?q=Sociedad%20SRL&to=/servicios/srl', { headers: ua });
  await fetch(base + '/buscar/hecha?q=cedula%20001-1234567-8&n=0', { headers: ua });
  assert.equal(n('search', 'sociedad srl'), q0 + 1);
  assert.equal(n('search_pick', 'sociedad srl › /servicios/srl'), p0 + 1);
  assert.equal(n('search', 'cedula'), 0);
  // when the visit ends, only totals remain
  st.sweepVisits(true);
  assert.equal(n('journey', '/ › /servicios › /servicios/srl'), j0 + 1);
  const b = ins.behaviour(7);
  assert.ok(b.visits >= 1 && b.sources.some((x) => x.src === 'facebook'));
  // Leo topics come from Leo's own suggestion lines
  const { run } = require('../src/db'), t = new Date().toISOString();
  const chat = run('INSERT INTO leo_chats (token_hash, lang, page, started_at, last_at) VALUES (?,?,?,?,?)', 'stats-' + Date.now(), 'es', '/servicios', t, t).id;
  run('INSERT INTO leo_chat_lines (chat_id, who, body, at) VALUES (?,?,?,?)', chat, 'leo', 'Por lo que me cuenta:\n→ ' + require('../config/services').allById.srl.name.es + ' (RD$1 · Ver qué incluye →)', t);
  assert.ok(ins.leoTopics(7).services.some((x) => x.key === 'srl'));
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  for (const ver of ['comportamiento', 'leo', 'visitantes']) {
    const html = await (await law.get('/admin/estadisticas?dias=7&ver=' + ver)).text();
    assert.doesNotMatch(html, / style="/, ver);
    if (ver === 'comportamiento') { assert.match(html, /prueba-x/); assert.match(html, /sociedad srl/); }
    if (ver === 'leo') assert.match(html, /\/servicios\/srl/);
    if (ver === 'visitantes') assert.match(html, /Android/);
  }
});

test('estadísticas: what brings cases, visits from AI assistants, one row per day, and no private address kept', async () => {
  const st = require('../src/site-stats'), ins = require('../src/site-insights');
  assert.equal(st.pageOf('/documentos/12/editar'), '/portal', 'a client’s own document is private');
  assert.equal(st.pageOf('/restablecer/0123456789abcdef'), '/portal', 'the one-time key of a password link is never counted');
  assert.doesNotMatch(await (await browser().get('/restablecer/0123456789abcdef')).text(), /js\/replay\.js/);
  st.sweepVisits(true);
  const row = (t, id) => t.find((r) => r.id === id) || { n: 0, case: 0, intake: 0 };
  const before = ins.leads(7), ai0 = (ins.fromAI(7).rows.find((r) => r.src === 'perplexity') || { visits: 0 }).visits;
  const answer = '/respuestas/' + require('../src/answers').list[0].slug;
  const a = browser();
  await a.get(answer + '?utm_source=perplexity.ai');
  await a.post('/empezar', intake('desde-ia@test.local'));
  await a.get('/cifras');   // after the case: it did not lead to it
  await new Promise((r) => setTimeout(r, 50));
  const after = ins.leads(7);
  assert.equal(row(after.channels, 'ai').case, row(before.channels, 'ai').case + 1);
  assert.equal(row(after.ai, 'perplexity').case, row(before.ai, 'perplexity').case + 1);
  assert.equal(row(after.parts, 'answers').case, row(before.parts, 'answers').case + 1);
  assert.equal(row(after.parts, 'figures').n, row(before.parts, 'figures').n + 1);
  assert.equal(row(after.parts, 'figures').case, row(before.parts, 'figures').case, 'only what was opened before counts');
  assert.ok(after.aiPages.some((p) => p.key === answer), 'the page the assistant linked to');
  assert.equal(ins.fromAI(7).rows.find((r) => r.src === 'perplexity').visits, ai0 + 1);
  assert.equal(ins.partOf('/leyes/ley-16-92-codigo-de-trabajo/video'), 'videos');
  assert.equal(ins.partOf('/leyes/ley-16-92-codigo-de-trabajo'), 'laws');
  assert.equal(st.csv(365).trim().split('\n').length, 366, 'one row per day, also for a year');
  assert.equal(st.report(30).siteBefore, false, 'no comparison with days that were not counted');
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  assert.match(await (await law.get('/admin/estadisticas?dias=7')).text(), /Asistentes de IA/);
  const ia = await (await law.get('/admin/estadisticas?dias=7&ver=buscadores')).text();
  assert.match(ia, /<th scope="row">Perplexity<\/th>/);
  assert.ok(ia.includes('href="' + answer + '"'));
  const id = get("SELECT p.id FROM visitor_profiles p JOIN users u ON u.id = p.user_id WHERE u.email = 'desde-ia@test.local'").id;
  const shows = async (quienes) => (await (await law.get('/admin/estadisticas?dias=7&ver=perfiles&quienes=' + quienes)).text()).includes('/perfil/' + id + '"');
  assert.deepEqual([await shows('ia'), await shows('caso'), await shows('sin-enviar')], [true, true, false]);
});

test('visitor profiles: every visitor without asking; pages, reading, searches and goals; linked at sign-up; robots and lawyers never', async () => {
  const { get: g, all: al } = require('../src/db');
  const vp = require('../src/visitor-profiles');
  require('../src/site-stats').sweepVisits(true);   // test browsers share one IP and agent: start a fresh visit
  // No banner: the first page gives the browser its random ID, and the visit is recorded with its source.
  const a = browser();
  const first = await (await a.get('/?utm_source=instagram&utm_campaign=perfil-prueba')).text();
  assert.doesNotMatch(first, /data-consent|privacidad\/preferencias/);
  assert.match(a.jar.jv, /^[A-Za-z0-9_-]{22}$/);
  const p = g('SELECT * FROM visitor_profiles ORDER BY id DESC LIMIT 1');
  assert.equal(p.first_src, 'instagram');
  assert.equal(p.first_camp, 'perfil-prueba');
  assert.equal(p.first_page, '/');
  await a.get('/servicios/srl');
  await fetch(base + '/metricas-web', { method: 'POST', headers: { cookie: 'jv=' + a.jar.jv, 'content-type': 'application/x-www-form-urlencoded' }, body: 'page=/servicios/srl&secs=37&scroll=80&w=400' });
  await fetch(base + '/buscar/hecha?q=Sociedad%20anonima&n=3', { headers: { cookie: 'jv=' + a.jar.jv } });
  await fetch(base + '/buscar/hecha?q=cedula%20001-1234567-8&n=0', { headers: { cookie: 'jv=' + a.jar.jv } });
  const ev = al('SELECT kind, key, secs, scroll FROM visitor_events WHERE profile_id = ? ORDER BY id', p.id);
  assert.ok(ev.some((e) => e.kind === 'page' && e.key === '/servicios/srl'));
  assert.ok(ev.some((e) => e.kind === 'read' && e.key === '/servicios/srl' && e.secs === 37 && e.scroll === 80));
  assert.ok(ev.some((e) => e.kind === 'search' && e.key === 'sociedad anonima'));
  assert.ok(!ev.some((e) => e.kind === 'search' && /\d/.test(e.key)), 'numbers never kept');
  // Robots get no ID and no profile.
  const n0 = (g('SELECT COUNT(*) AS n FROM visitor_profiles') || {}).n;
  const bot = await fetch(base + '/servicios', { headers: { 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' } });
  assert.ok(!bot.headers.getSetCookie().some((c) => c.startsWith('jv=')));
  assert.equal((g('SELECT COUNT(*) AS n FROM visitor_profiles') || {}).n, n0);
  // The case is sent: the account takes the profile, and a summary of the way to it is kept.
  const res = await a.post('/empezar', intake('perfil@test.local'));
  await a.get(res.headers.get('location').split('#')[0]);
  const uid = g('SELECT id FROM users WHERE email = ?', 'perfil@test.local').id;
  const linked = g('SELECT * FROM visitor_profiles WHERE id = ?', p.id);
  assert.equal(linked.user_id, uid);
  const sum = JSON.parse(linked.case_summary);
  assert.ok(sum.visits >= 1 && sum.pages.includes('/servicios/srl'));
  assert.ok(!al("SELECT key FROM visitor_events WHERE profile_id = ? AND kind = 'page'", p.id).some((e) => /^\/portal\/./.test(e.key)), 'private pages only as /portal');
  // The Despacho: the client page, the Perfiles tab, the timeline.
  const count = () => (g('SELECT COUNT(*) AS n FROM visitor_profiles') || {}).n;
  const law = browser();
  await law.get('/');
  const withLawyer = count();   // before signing in, a lawyer is a visitor like any other
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  assert.equal(count(), withLawyer - 1, 'signing in as a lawyer deletes that browser’s profile');
  await law.get('/servicios');
  assert.equal(count(), withLawyer - 1, 'and a signed-in lawyer is never recorded');
  const cl = await (await law.get('/admin/clientes/' + uid)).text();
  assert.match(cl, /Cómo llegó/);
  assert.match(cl, /instagram · perfil-prueba/);
  const tab = await (await law.get('/admin/estadisticas?dias=7&ver=perfiles')).text();
  assert.match(tab, new RegExp('/admin/estadisticas/perfil/' + p.id));
  assert.doesNotMatch(tab, / style="/);
  const tl = await (await law.get('/admin/estadisticas/perfil/' + p.id)).text();
  assert.match(tl, /sociedad anonima/);
  assert.match(tl, /Envió un caso/);
  assert.doesNotMatch(tl, / style="/);
  // A client who asks: the lawyer deletes their history.
  assert.equal((await law.post('/admin/clientes/' + uid + '/historial-visitas/borrar')).status, 302);
  assert.equal(g('SELECT id FROM visitor_profiles WHERE id = ?', p.id), undefined);
  assert.equal((g('SELECT COUNT(*) AS n FROM visitor_events WHERE profile_id = ?', p.id) || {}).n, 0);
  assert.doesNotMatch(await (await law.get('/admin/clientes/' + uid)).text(), /Cómo llegó/);
  // Old details go after 90 days.
  const { run } = require('../src/db'), old = new Date(Date.now() - 100 * 864e5).toISOString();
  const k = run('INSERT INTO visitor_profiles (key, created_at, last_at, visits) VALUES (?,?,?,1)', 'old-' + Date.now(), old, old).id;
  run("INSERT INTO visitor_events (profile_id, visit, at, kind, key) VALUES (?,1,?,'page','/')", k, old);
  vp.prune();
  assert.equal(g('SELECT id FROM visitor_profiles WHERE id = ?', k), undefined);
  // The privacy policy explains it in every language; the preferences page is gone.
  for (const hl of ['es', 'en', 'de']) assert.match(await (await fetch(base + '/privacidad?hl=' + hl)).text(), /id="perfil"/, hl);
  assert.equal((await fetch(base + '/privacidad/preferencias')).status, 404);
});

test('grabaciones: a visitor’s pointer, taps, scroll, menus and typing are recorded on public pages, never passwords; lawyers watch them signed out', async () => {
  const { get: g, run: r } = require('../src/db');
  const rec = require('../src/replays');
  require('../src/site-stats').sweepVisits(true);
  const a = browser();
  const page = await (await a.get('/empezar?servicio=srl')).text();
  assert.match(page, /\/js\/replay(\.[0-9a-f]+)?\.js/, 'the recorder is on public pages');
  const send = (body, jv = a.jar.jv) => fetch(base + '/grabacion', { method: 'POST', headers: { cookie: 'jv=' + jv, 'content-type': 'text/plain' }, body: JSON.stringify(body) });
  const rid = 'rec' + Date.now() + 'abcdefgh';
  const ev = [[0, 'v', 390, 800], [120, 'm', 50, 60], [300, 'c', 52, 61], [400, 's', 900], [500, 'f', '0:description'], [700, 'y', '0:description', 0, -1, 'Quiero abrir una SRL'],
    [800, 'k', '0:password', -1], [900, 'x', '0:consent', 1], [950, 'd', 2, 1], [960, 'y', '0:description', 20, 0, ' con mi socio'],
    [970, 'a', 'r.1.0', 'header', 'class', 'top nav-open'], [980, 'S', 'r.1.2', 40, 0], [990, 't', 0], [995, 'y', '99:q', 0, -1, 'divorcio'],
    [996, 'T', 'r.1.2.0', 'p', '21 resultados'], [997, 'o', 'r.1.2', 'div', [1, 0, 2]], [998, 'a', 'r.1.2.1', 'li', 'order', '3'], [999, 'a', 'r.1.2.1', 'li', 'order', 'x'],
    [1000, 'k', '0:description', 'texto donde va un número'], [1050, 'a', 'r.1;alert(1)', 'div', 'class', 'x'], [1060, 'a', 'r.1', 'div', 'style', 'color:red'],
    [1100, 'f', 'Mi texto secreto que no es un campo'], [1200, 'zz', 1, 2], 'basura'];
  assert.equal((await send({ r: rid, s: 0, p: '/empezar?servicio=srl', l: 'es', w: 390, h: 800, e: ev })).status, 204);
  const rp = g('SELECT * FROM visitor_replays WHERE rid = ?', rid);
  assert.ok(rp, 'stored');
  assert.equal(rp.page, '/empezar?servicio=srl', 'only a chosen service is kept from the query');
  await send({ r: 'q' + rid, s: 0, p: '/servicios?q=cedula%20001-1234567-8', e: [[0, 'v', 390, 800]] });
  assert.equal(g('SELECT page FROM visitor_replays WHERE rid = ?', 'q' + rid).page, '/servicios');
  assert.equal(rp.n, 17, 'only well-formed events');
  const raw = g('SELECT data FROM replay_chunks WHERE replay_id = ?', rp.id).data;
  assert.match(raw, /Quiero abrir una SRL/, 'what is typed is kept (the owner’s choice)');
  assert.match(raw, /divorcio/, 'also outside a form (the search box, Leo’s chat)');
  assert.doesNotMatch(raw, /secreto|basura|alert|color:red|texto donde/, 'nothing else as it came');
  // The Oficina Digital, a browser with no profile and someone else’s recording are refused.
  await send({ r: 'portal' + rid, s: 0, p: '/portal/casos/1', e: ev });
  assert.equal(g('SELECT id FROM visitor_replays WHERE rid = ?', 'portal' + rid), undefined);
  // The free tools promise to keep nothing: no recorder on any of their pages, and a recording sent anyway is refused.
  for (const p of ['/herramientas', ...require('../src/tools').catalog.map((x) => '/herramientas/' + x.id)]) {
    const res = await a.get(p);
    assert.equal(res.status, 200, p);
    assert.doesNotMatch(await res.text(), /\/js\/replay(\.[0-9a-f]+)?\.js/, p);
  }
  for (const [i, p] of ['/herramientas', '/herramientas/prestaciones-laborales', '/Herramientas/cartas/', '/herramientas/bonificacion?salario=50000'].entries()) {
    await send({ r: 'tool' + i + rid, s: 0, p, e: ev });
    assert.equal(g('SELECT id FROM visitor_replays WHERE rid = ?', 'tool' + i + rid), undefined, p);
  }
  await send({ r: 'nojv' + rid, s: 0, p: '/', e: ev }, 'x'.repeat(22));
  assert.equal(g('SELECT id FROM visitor_replays WHERE rid = ?', 'nojv' + rid), undefined);
  const b = browser();
  await b.get('/');
  await send({ r: rid, s: 1, p: '/', e: [[2000, 'm', 1, 1]] }, b.jar.jv);
  assert.equal(g('SELECT n FROM visitor_replays WHERE id = ?', rp.id).n, 17, 'another browser cannot add to it');
  // The lawyer watches it from the profile; the recorded page is framed signed out, uncounted, with no cookie.
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  assert.doesNotMatch(await (await law.get('/')).text(), /\/js\/replay(\.[0-9a-f]+)?\.js/, 'a lawyer is never recorded');
  const tl = await (await law.get('/admin/estadisticas/perfil/' + rp.profile_id)).text();
  assert.match(tl, new RegExp('/admin/estadisticas/grabacion/' + rp.id));
  r("INSERT INTO visitor_events (profile_id, visit, at, kind, key) VALUES (?,?,?,'leo_chat','4242')", rp.profile_id, rp.visit, new Date().toISOString());
  assert.match(await (await law.get('/admin/estadisticas/perfil/' + rp.profile_id)).text(), /\/admin\/leo\/4242/, 'the visit’s Leo chat is linked');
  const pl = await (await law.get('/admin/estadisticas/grabacion/' + rp.id)).text();
  assert.match(pl, /\/admin\/leo\/4242/);
  assert.match(pl, /data-replay/);
  assert.match(pl, /sandbox="allow-same-origin"/);
  assert.doesNotMatch(pl, / style="/);
  const js = await (await law.get('/admin/estadisticas/grabacion/' + rp.id + '.json')).json();
  assert.equal(js.events.length, 17);
  assert.equal(js.events[0][1], 'v');
  assert.notEqual((await a.get('/admin/estadisticas/grabacion/' + rp.id + '.json')).status, 200, 'not for visitors');
  const views0 = g("SELECT COUNT(*) AS n FROM visitor_events WHERE kind = 'page'").n;
  const fr = await law.get('/empezar?servicio=srl&grabacion=1');
  const frame = await fr.text();
  assert.match(fr.headers.get('content-security-policy'), /frame-ancestors 'self'/);
  assert.doesNotMatch(frame, /Salir|\/admin"/, 'shown as a visitor sees it');
  assert.doesNotMatch(frame, /\/js\/replay(\.[0-9a-f]+)?\.js/);
  assert.ok(!fr.headers.getSetCookie().some((c) => c.startsWith('jv=')));
  assert.equal(g("SELECT COUNT(*) AS n FROM visitor_events WHERE kind = 'page'").n, views0, 'not counted');
  assert.doesNotMatch(String((await a.get('/?grabacion=1')).headers.get('content-security-policy')), /frame-ancestors 'self'/, 'nothing special for visitors');
  // After 30 days it is gone.
  r('UPDATE visitor_replays SET last_at = ? WHERE id = ?', new Date(Date.now() - 31 * 864e5).toISOString(), rp.id);
  rec.prune();
  assert.equal(g('SELECT id FROM visitor_replays WHERE id = ?', rp.id), undefined);
  assert.equal(g('SELECT COUNT(*) AS n FROM replay_chunks WHERE replay_id = ?', rp.id).n, 0);
  for (const hl of ['es', 'en', 'de']) assert.match(await (await fetch(base + '/privacidad?hl=' + hl)).text(), /id="grabacion"/, hl);
});

test('consulta descontada: a paid consultation comes off the first payment of the next case hired, once', async () => {
  const pay = require('../src/pay');
  const firm = require('../config/firm');
  const a = browser();
  const url = (await a.post('/empezar', intake('credito@test.local'))).headers.get('location').split('#')[0];
  const id = Number(url.split('/').pop());
  const uid = get('SELECT id FROM users WHERE email = ?', 'credito@test.local').id;
  // no paid consultation: nothing to take off
  const t = new Date().toISOString();
  run(`INSERT INTO consultations (user_id, starts_at, mode, topic, status, created_at, pay_status, paid_at) VALUES (?, ?, 'video', 'Tema de prueba', 'done', ?, 'paid', ?)`,
    uid, new Date(Date.now() - 864e5).toISOString(), t, t);
  const k = get('SELECT id FROM consultations WHERE user_id = ?', uid);
  // before hiring, the price card says what will come off
  assert.match(await (await a.get(url)).text(), /al contratar, le descontamos RD\$2,500 del primer pago/);
  await a.post(`${url}/aceptar`, { currency: 'DOP', pay: 'half' });
  const c = get('SELECT * FROM cases WHERE id = ?', id);
  assert.equal(c.consult_credit, firm.consultation.dop);
  assert.equal(get('SELECT credited_case_id FROM consultations WHERE id = ?', k.id).credited_case_id, id);
  const p = pay.plan(c);
  assert.equal(p.first, pay.half(c.quote_amount) - firm.consultation.dop);
  assert.equal(p.balance, c.quote_amount - pay.half(c.quote_amount), 'the balance does not change');
  assert.equal(p.total, c.quote_amount - firm.consultation.dop);
  assert.match(await (await a.get(url)).text(), /Consulta descontada del primer pago/);
  // a second case does not get it again
  const url2 = (await a.post('/empezar', { service: 'srl', description: 'Otra sociedad para un negocio distinto, con tres socios.', consent: 'on' })).headers.get('location').split('#')[0];
  await a.post(`${url2}/aceptar`, { currency: 'DOP', pay: 'full' });
  assert.equal(get('SELECT consult_credit FROM cases WHERE id = ?', Number(url2.split('/').pop())).consult_credit, null);
  // switching to paying all at the start keeps the credit on the first payment
  await a.post(`${url}/forma-de-pago`, { pay: 'full' });
  const full = pay.plan(get('SELECT * FROM cases WHERE id = ?', id));
  assert.equal(full.first, c.quote_amount - firm.consultation.dop);
  assert.equal(full.balance, 0);
});

test('consulta descontada: an advance keeps counting in full toward the share', () => {
  const pay = require('../src/pay');
  const p = pay.plan({ advance_pct: 30, quote_amount: 35000, consult_credit: 2500, payment_status: 'paid', recovered_amount: 200000, quote_currency: 'DOP' });
  assert.equal(p.first, 32500);
  assert.equal(p.balance, 60000 - 35000);
});

test('copia de seguridad: a lawyer downloads the database and every document in one ZIP, without open sessions', async () => {
  const c = browser();
  const url = (await c.post('/empezar', intake('respaldo@test.local'))).headers.get('location').split('#')[0];
  await c.upload(`${url}/documentos`, 'cedula.pdf', '%PDF-1.4 RESPALDO-DOC');
  assert.notEqual((await c.post('/admin/respaldo/descargar')).status, 200, 'not for clients');
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  assert.match(await (await law.get('/admin/respaldo')).text(), /Descargar la copia completa/);
  const r = await law.post('/admin/respaldo/descargar');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-disposition'), /juris-copia-\d{4}-\d{2}-\d{2}\.zip/);
  const z = Buffer.from(await r.arrayBuffer());
  // walk the local entries
  const entries = {};
  for (let o = 0; z.readUInt32LE(o) === 0x04034b50;) {
    const n = z.readUInt16LE(26 + o), size = z.readUInt32LE(18 + o), name = z.subarray(o + 30, o + 30 + n).toString('utf8');
    entries[name] = z.subarray(o + 30 + n, o + 30 + n + size);
    assert.equal(z.readUInt32LE(14 + o), require('../src/zip').crc32(entries[name]));
    o += 30 + n + size;
  }
  assert.ok(entries['LEAME.txt'] && entries['firm.db']);
  assert.ok(Object.entries(entries).some(([k, v]) => k.startsWith('uploads/') && v.toString().includes('RESPALDO-DOC')));
  const tmp = path.join(os.tmpdir(), `bk-${process.pid}.db`);
  fs.writeFileSync(tmp, entries['firm.db']);
  const { DatabaseSync } = require('node:sqlite');
  const copy = new DatabaseSync(tmp);
  assert.ok(copy.prepare('SELECT id FROM users WHERE email = ?').get('respaldo@test.local'));
  assert.equal(copy.prepare('SELECT COUNT(*) AS n FROM sessions').get().n, 0);
  copy.close(); fs.rmSync(tmp, { force: true });
  assert.ok(get('SELECT 1 AS x FROM backups'));
  assert.equal(require('../src/backup').due(), false);
});

test('varios trámites a la vez: one form opens a case per ticked service, one email, nothing ticked for the visitor', async () => {
  const events = require('../config/life-events'), svcs = require('../config/services');
  for (const e of events) for (const id of e.services) assert.ok(svcs.byId[id], `${e.id}: ${id} is in the catalog`);
  for (const e of events) for (const id of Object.keys(e.notes || {})) assert.ok(e.services.includes(id), `${e.id}: the note on ${id} belongs to a listed service`);
  const a = browser();
  const page = await (await a.get('/empezar/varios?evento=empresa')).text();
  assert.match(page, /Abrir mi empresa/);
  assert.doesNotMatch(page, /name="servicios" value="[^"]+" checked/, 'nothing is ticked for the visitor');
  // nothing ticked: asked to tick one
  let r = await a.post('/empezar/varios', { ...account('varios@test.local'), evento: 'empresa', description: 'Queremos abrir una SRL con dos socios y registrar la marca.', consent: 'on' });
  assert.equal(r.status, 400);
  const { outbox } = require('../src/notify');
  const sent = outbox.length;
  r = await a.post('/empezar/varios', { ...account('varios@test.local'), evento: 'empresa', servicios: ['srl', 'marca', 'no-existe'], description: 'Queremos abrir una SRL con dos socios y registrar la marca.', consent: 'on' });
  assert.equal(r.status, 302);
  assert.equal(r.headers.get('location'), '/portal');
  const uid = get('SELECT id FROM users WHERE email = ?', 'varios@test.local').id;
  const made = require('../src/db').all('SELECT service_id, description, quote_amount FROM cases WHERE user_id = ? ORDER BY id', uid);
  assert.deepEqual(made.map((c) => c.service_id), ['srl', 'marca']);
  assert.match(made[0].description, /Abrir mi empresa: Constitución de SRL, Registro de marca/);
  assert.equal(made[0].quote_amount, svcs.byId.srl.price.dop, 'each at its published price');
  assert.equal(outbox.slice(sent).filter((m) => m.key === 'case_received').length, 1, 'one email for the client');
  // The same form sent twice does not open the cases again; the visitor's own ticks come back from the sign-in page
  const again = { evento: 'empresa', servicios: ['srl', 'ncf'], description: 'Una segunda sociedad, con sus comprobantes fiscales.', consent: 'on' };
  await a.post('/empezar/varios', again);
  await a.post('/empezar/varios', again);
  assert.equal(get('SELECT COUNT(*) AS n FROM cases WHERE user_id = ?', uid).n, 4);
  const back = await (await browser().get('/empezar/varios?evento=empresa&servicios=marca&servicios=no-existe')).text();
  assert.deepEqual([...back.matchAll(/name="servicios" value="([^"]+)" checked/g)].map((m) => m[1]), ['marca']);
  // An email that already has an account: the way through keeps the ticks
  const known = await (await browser().post('/empezar/varios', { ...account('varios@test.local'), evento: 'empresa', servicios: ['marca'], description: 'Quiero registrar la marca de mi negocio.', consent: 'on' })).text();
  assert.match(known, /Ese correo ya tiene una cuenta/);
  assert.ok(known.includes(encodeURIComponent('/empezar/varios?evento=empresa&servicios=marca')));
});

test('lista para reunir sus papeles: printable per service, shares carry the list, out of search', async () => {
  const svcs = require('../config/services');
  const s = svcs.byId.srl;
  const a = browser();
  const svc = await (await a.get('/servicios/srl')).text();
  assert.match(svc, /href="\/servicios\/srl\/lista"/);
  const r = await a.get('/servicios/srl/lista');
  assert.equal(r.status, 200);
  const page = await r.text();
  assert.match(page, /Lista para reunir sus papeles/);
  assert.match(page, /noindex/);
  assert.match(page, /data-print/);
  assert.match(page, /href="\/empezar\?servicio=srl"/);
  const wa = page.match(/href="(https:\/\/wa\.me\/\?text=[^"]+)"/)[1].replace(/&amp;/g, '&');
  const text = decodeURIComponent(wa.split('text=')[1]);
  for (const d of s.docs) assert.ok(text.includes('☐ ' + d.es), 'WhatsApp text lists ' + d.es);
  assert.match(text, /\/servicios\/srl$/);
  const en = await (await a.get('/servicios/srl/lista?hl=en')).text();
  assert.match(en, /Checklist to gather your papers/);
  assert.equal((await a.get('/servicios/no-existe/lista')).status, 404);
  assert.equal((page.match(/data-sl="/g) || []).length, s.docs.length, 'a real box to tick for each paper');
  // Several services together: a paper two of them ask for is listed once
  const many = await (await a.get('/empezar/varios/lista?evento=mudarme&servicios=residencia-temporal&servicios=cuenta-bancaria&hl=es')).text();
  assert.match(many, /noindex/);
  assert.match(many, /Para varios trámites/);
  assert.equal((many.match(/data-sl="Pasaporte vigente"/g) || []).length, 1);
  assert.ok(many.includes('href="/empezar/varios?evento=mudarme&amp;servicios=residencia-temporal&amp;servicios=cuenta-bancaria"'));
  assert.doesNotMatch(many, /Licencia de conducir extranjera/, 'only what was ticked');
  assert.match(await (await a.get('/empezar/varios/lista?evento=mudarme&hl=es')).text(), /Licencia de conducir extranjera/, 'nothing ticked: the whole list');
});

test('despacho: says plainly when emails are not being sent, and when the latest one failed', () => {
  const n = require('../src/notify');
  assert.deepEqual(n.mailStatus(), { configured: false }, 'tests run without SMTP');
  return (async () => {
    const law = browser();
    await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
    const page = await (await law.get('/admin')).text();
    assert.match(page, /Los correos no se están enviando/);
    assert.match(page, /mail-off[^]*href="\/admin\/correo"/);
  })();
});

test('probar el correo: the Despacho shows what is set up, never the password, and says when sending is off', async () => {
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  const page = await (await law.get('/admin/correo')).text();
  assert.match(page, /Probar el correo/);
  assert.match(page, /SMTP_USER/);
  assert.match(page, /action="\/admin\/correo\/probar"/);
  const r = await law.post('/admin/correo/probar', {});
  assert.equal(r.status, 200);
  assert.match(await r.text(), /no está configurado/);
  const client = browser();
  await client.post('/empezar', intake('mailtest-client@test.local'));
  assert.notEqual((await client.get('/admin/correo')).status, 200, 'not for clients');
});

test('despacho header: five main links, the rest under "Más", the account under the initials', async () => {
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  const page = await (await law.get('/admin/cobros')).text();
  const nav = page.slice(page.indexOf('<nav id="nav"'), page.indexOf('</nav>', page.indexOf('<nav id="nav"')));
  const more = nav.slice(nav.indexOf('id="dd-more"'));
  const main = nav.slice(0, nav.indexOf('class="dd dd-more"'));
  for (const href of ['/admin"', '/admin/casos"', '/admin/mensajes"', '/admin/agenda"', '/admin/clientes"']) assert.ok(main.includes('href="' + href), href);
  for (const href of ['/admin/consultas', '/admin/cobros', '/admin/plantillas', '/admin/respuestas', '/admin/correo', '/admin/respaldo']) assert.ok(more.includes('href="' + href + '"'), href);
  assert.match(more, /href="\/admin\/cobros" aria-current="page"/, 'the current page is marked inside "Más"');
  assert.match(nav, /class="dd-btn is-current"/, '"Más" shows that one of its pages is open');
  const me = page.slice(page.indexOf('class="dd me-dd'), page.indexOf('</header>'));
  assert.match(me, /href="\/cuenta"/);
  assert.match(me, /href="\/portal\/app"/);
  assert.match(me, /action="\/salir"/);
  assert.doesNotMatch(nav, /action="\/salir"/, 'sign-out lives in the account menu');
});

test('client usability: the right questions per service, a skipped paper is settled everywhere, phone in the card, search by what a paper is', async () => {
  const c = browser();
  let res = await c.post('/empezar', { ...account('usab-poder@test.local'), service: 'poder', description: 'Quiero dar un poder a mi hermano para vender una casa en Santiago.' });
  assert.equal(res.status, 302);
  const id = Number(/casos\/(\d+)/.exec(res.headers.get('location'))[1]);
  const leo = require('../src/leo-file');
  const svc = require('../config/services').allById.poder;
  assert.equal(leo.topicFor(get('SELECT * FROM cases WHERE id = ?', id), svc), null, 'a power of attorney gets no inheritance questions');
  assert.equal(leo.topicFor({ description: '' }, require('../config/services').allById.sucesion), 'herencia');
  let html = await (await c.get(`/portal/casos/${id}`)).text();
  assert.doesNotMatch(html, /testamento\?/i);
  assert.match(html, /<details class="leo-pre-docs">[\s\S]*?action="\/portal\/casos\/\d+\/no-tengo"/, '"No tengo este documento" before hiring too');
  // Upload the first paper as a phone photo name, say the second one is missing.
  const csrf = /name="_csrf" value="([^"]+)"/.exec(html)[1];
  await c.upload(`/portal/casos/${id}/documentos`, 'IMG_1234.pdf', '%PDF-1.4 x', { csrf, fields: { slot: '0' } });
  await c.post(`/portal/casos/${id}/no-tengo`, { slot: '1', note: 'Se lo explico por mensaje' });
  const dash = await (await c.get('/portal')).text();
  assert.doesNotMatch(dash, /Falta 1 documento/);
  const docs = await (await c.get('/portal/documentos')).text();
  assert.doesNotMatch(docs, /Qué gestiones debe cubrir[\s\S]{0,400}Subir/);
  // Search finds the photo by what it is on the list.
  const found = await (await c.get('/portal/buscar?q=cedula')).text();
  assert.match(found, /IMG_1234\.pdf/);
  // The phone is saved from the case and the client stays there.
  res = await c.post(`/portal/casos/${id}/telefono`, { phone: '+1 809 555 1234' });
  assert.match(res.headers.get('location'), new RegExp(`/portal/casos/${id}#expediente`));
  assert.equal(get("SELECT phone FROM users WHERE email = 'usab-poder@test.local'").phone, '+1 809 555 1234');
  assert.equal((await c.post(`/portal/casos/${id}/telefono`, { phone: '12' })).status, 302);
  assert.equal(get("SELECT phone FROM users WHERE email = 'usab-poder@test.local'").phone, '+1 809 555 1234', 'a too-short number is refused');
});

test('before hiring, a client can withdraw a case they no longer need; the lawyer is told without details', async () => {
  const c = browser();
  const res = await c.post('/empezar', intake('withdraw@test.local'));
  const caseUrl = res.headers.get('location'), caseId = caseUrl.split('/').pop();
  let html = await (await c.get(caseUrl)).text();
  assert.match(html, /id="retirar"/);
  const { outbox } = require('../src/notify'), sent = outbox.length;
  const out = await c.post(caseUrl + '/retirar', { why: 'ahora_no', note: 'Lo haremos el año que viene' });
  assert.equal(out.headers.get('location'), '/portal');
  const row = get('SELECT status FROM cases WHERE id = ?', caseId);
  assert.equal(row.status, 'closed');
  const ev = get("SELECT body FROM case_events WHERE case_id = ? AND kind = 'status' ORDER BY id DESC LIMIT 1", caseId);
  assert.match(ev.body, /Retirado por el cliente.*Por ahora no lo necesito.*año que viene/);
  const mail = outbox.slice(sent).find((m) => m.key === 'case_withdrawn');
  assert.ok(mail);
  assert.ok(!JSON.stringify(mail).includes('año que viene'));   // the reason stays in the Despacho
  html = await (await c.get(caseUrl)).text();
  assert.doesNotMatch(html, /id="retirar"/);
  // A hired case cannot be withdrawn from the Oficina Digital
  const d = browser();
  const r2 = await d.post('/empezar', intake('withdraw2@test.local'));
  const id2 = r2.headers.get('location').split('/').pop();
  require('../src/db').run('UPDATE cases SET quote_accepted_at = ? WHERE id = ?', new Date().toISOString(), id2);
  await d.post('/portal/casos/' + id2 + '/retirar', {});
  assert.notEqual(get('SELECT status FROM cases WHERE id = ?', id2).status, 'closed');
});

test('a client asks to close their account; Leo plans the review; the lawyer closes it and every way in ends', async () => {
  const c = browser();
  await c.post('/registro', account('closeme@test.local'));
  const u = get('SELECT id FROM users WHERE email = ?', 'closeme@test.local');
  let html = await (await c.get('/cuenta')).text();
  assert.match(html, /id="cerrar"/);
  const { outbox } = require('../src/notify'), sent = outbox.length;
  await c.post('/cuenta/cerrar', { note: 'Me mudo de país' });
  assert.ok(get('SELECT close_requested_at FROM users WHERE id = ?', u.id).close_requested_at);
  assert.ok(outbox.slice(sent).some((m) => m.key === 'account_close_request'));
  html = await (await c.get('/cuenta')).text();
  assert.match(html, /Ya no quiero cerrarla/);
  // Leo puts it in the lawyer's plan
  const ac = require('../src/account-close');
  const work = require('../src/workday');
  const tasks = work.allTasks({ cases: [], consultations: [], reminders: [], closings: ac.open(), userId: get('SELECT lawyer_id FROM users WHERE id = ?', u.id).lawyer_id, today: '2026-12-19', blocked: new Set(['2026-01-01', '2027-01-01']) });
  assert.ok(tasks.some((t) => t.key === 'close:' + u.id));
  // The lawyer closes it: the client is signed out and cannot sign in again
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  html = await (await law.get('/admin/clientes/' + u.id)).text();
  assert.match(html, /Me mudo de país/);
  await law.post('/admin/clientes/' + u.id + '/cierre', { do: 'cerrar' });
  const row = get('SELECT closed_at, email FROM users WHERE id = ?', u.id);
  assert.ok(row.closed_at);
  assert.notEqual(row.email, 'closeme@test.local');
  assert.equal((await c.get('/portal')).status, 302);
  const again = browser();
  const res = await again.post('/ingresar', { email: 'closeme@test.local', password: 'una-clave-larga' });
  assert.notEqual(res.headers.get('location'), '/portal');
});

test('a client changes their sign-in email by a link sent to the new address; the old one is told', async () => {
  const c = browser();
  await c.post('/registro', account('oldmail@test.local'));
  const u = get('SELECT id FROM users WHERE email = ?', 'oldmail@test.local');
  const { outbox } = require('../src/notify'), sent = outbox.length;
  await c.post('/cuenta/correo', { email: 'newmail@test.local', password: 'wrong-password-1' });
  assert.equal(get('SELECT COUNT(*) AS n FROM email_changes WHERE user_id = ?', u.id).n, 0);
  await c.post('/cuenta/correo', { email: 'newmail@test.local', password: 'una-clave-larga' });
  const mail = outbox.slice(sent).find((m) => m.key === 'email_change_confirm');
  assert.ok(mail);
  assert.equal(mail.to, 'newmail@test.local');
  assert.equal(get('SELECT email FROM users WHERE id = ?', u.id).email, 'oldmail@test.local');   // not until confirmed
  const link = /\/cuenta\/correo\/[0-9a-f]{64}/.exec(mail.text)[0];
  await c.get(link);   // a mail scanner opens it too: nothing changes until the page sends itself
  assert.equal(get('SELECT email FROM users WHERE id = ?', u.id).email, 'oldmail@test.local');
  await c.post(link);
  assert.equal(get('SELECT email FROM users WHERE id = ?', u.id).email, 'newmail@test.local');
  assert.ok(outbox.slice(sent).some((m) => m.key === 'email_changed' && m.to === 'oldmail@test.local'));
  // The link works once
  await c.post(link);
  assert.equal(get('SELECT email FROM users WHERE id = ?', u.id).email, 'newmail@test.local');
});

test('a lawyer can show clients they are out of the office until a day', async () => {
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  const lawyer = get("SELECT id FROM users WHERE email = 'lawyer@test.local'");
  const c = browser();
  await c.post('/registro', account('away-client@test.local'));
  run("UPDATE users SET lawyer_id = ? WHERE email = 'away-client@test.local'", lawyer.id);
  const today = require('../src/slots').todayDR();
  const later = new Date(Date.parse(today + 'T12:00:00Z') + 5 * 86400000).toISOString().slice(0, 10);
  assert.match(await (await law.get('/cuenta')).text(), /name="away_until"/);
  await law.post('/cuenta/ficha', { law_title: 'abogada', away_until: later });
  assert.equal(get('SELECT away_until FROM users WHERE id = ?', lawyer.id).away_until, later);
  assert.match(await (await c.get('/portal')).text(), /class="ml-away"[\s\S]*Fuera de la oficina hasta el/);
  assert.match(await (await c.get('/portal/mi-abogado')).text(), /class="ml-away"/);
  // A past day is not saved; an empty field clears it.
  await law.post('/cuenta/ficha', { law_title: 'abogada', away_until: '2020-01-01' });
  assert.equal(get('SELECT away_until FROM users WHERE id = ?', lawyer.id).away_until, null);
  assert.doesNotMatch(await (await c.get('/portal')).text(), /class="ml-away"/);
});

test('before hiring, a lawyer can move a case to the service that fits; the price and list follow it', async () => {
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  const c = browser();
  await c.post('/registro', account('svc-change@test.local'));
  const u = get("SELECT id FROM users WHERE email = 'svc-change@test.local'");
  const services = require('../config/services');
  let id = require('../src/cases').createCase(u, 'srl', 'Quiero abrir un negocio a mi nombre.');
  id = typeof id === 'object' ? id.id : id;
  run('INSERT INTO documents (case_id, uploader_id, original_name, stored_name, label, created_at) VALUES (?,?,?,?,?,?)', id, u.id, 'cedula.pdf', 'svc1.pdf', 'req:0', new Date().toISOString());
  assert.match(await (await law.get('/admin/casos/' + id)).text(), /action="\/admin\/casos\/\d+\/servicio"/);
  const { outbox } = require('../src/notify');
  const sent = outbox.length;
  await law.post(`/admin/casos/${id}/servicio`, { service_id: 'eirl' });
  const k = get('SELECT service_id, quote_amount, status FROM cases WHERE id = ?', id);
  assert.equal(k.service_id, 'eirl');
  assert.equal(k.quote_amount, services.byId.eirl.price ? services.byId.eirl.price.dop : null);
  assert.equal(get("SELECT label FROM documents WHERE stored_name = 'svc1.pdf'").label, null);   // kept, as another document
  const note = outbox.slice(sent).find((m) => m.key === 'case_service');
  assert.ok(note && note.to === 'svc-change@test.local');
  assert.doesNotMatch(note.text, /RD\$|EIRL|SRL/);
  // Once hired, it cannot be moved.
  run("UPDATE cases SET quote_accepted_at = ? WHERE id = ?", new Date().toISOString(), id);
  await law.post(`/admin/casos/${id}/servicio`, { service_id: 'srl' });
  assert.equal(get('SELECT service_id FROM cases WHERE id = ?', id).service_id, 'eirl');
  assert.doesNotMatch(await (await law.get('/admin/casos/' + id)).text(), /\/servicio"/);
  // A client cannot do it.
  run('UPDATE cases SET quote_accepted_at = NULL WHERE id = ?', id);
  await c.post(`/admin/casos/${id}/servicio`, { service_id: 'srl' });
  assert.equal(get('SELECT service_id FROM cases WHERE id = ?', id).service_id, 'eirl');
});

test('one sign-in page: email alone sends a code typed on the same page; with a password it signs in', async () => {
  const { outbox } = require('../src/notify');
  await browser().post('/registro', { ...account('combo@test.local'), consent: 'on' });
  const v = browser();
  let html = await (await v.get('/ingresar')).text();
  assert.match(html, /data-code="Enviarme un código"/);
  assert.doesNotMatch(html, /id="password"[^>]*required/);   // the password may stay empty
  const sent = outbox.length;
  let res = await v.post('/ingresar', { email: 'combo@test.local', password: '', next: '/portal/pagos' });
  assert.equal(res.status, 200);
  html = await res.text();
  assert.match(html, /action="\/ingresar\/codigo\/verificar"/);
  assert.match(html, /autocomplete="one-time-code"/);
  const mail = outbox.slice(sent).find((m) => m.key === 'login_code');
  assert.ok(mail && /\/ingresar\/enlace\/[A-Za-z0-9_-]{40,}$/.test(mail.url));             // the one-click link
  const code = /(\d{6})/.exec(mail.subject)[1];
  res = await v.post('/ingresar/codigo/verificar', { email: 'combo@test.local', code, next: '/portal/pagos' });
  assert.equal(res.headers.get('location'), '/portal/pagos');
  // The code-box address still works; an unknown email gets the same page and nothing is sent.
  assert.match(await (await browser().get('/ingresar?codigo=1&correo=combo%40test.local')).text(), /name="code"/);
  const before = outbox.length;
  assert.match(await (await browser().post('/ingresar', { email: 'nobody-here@test.local' })).text(), /name="code"/);
  assert.equal(outbox.length, before);
  // A wrong password offers the code instead; the right one signs in as before.
  html = await (await browser().post('/ingresar', { email: 'combo@test.local', password: 'not-it-1' })).text();
  assert.match(html, /class="lc-instead"/);
  res = await browser().post('/ingresar', { email: 'combo@test.local', password: 'una-clave-larga' });
  assert.equal(res.headers.get('location'), '/portal');
});

test('a lawyer opens an account for a client who called; the client accepts the terms before anything else', async () => {
  const { outbox } = require('../src/notify');
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  assert.match(await (await law.get('/admin/clientes')).text(), /action="\/admin\/clientes\/nuevo"/);
  const sent = outbox.length;
  let res = await law.post('/admin/clientes/nuevo', { name: 'Rosa Llamada', email: 'rosa-llamo@test.local', phone: '8095550111', lang: 'en', service_id: 'srl', description: 'Quiere abrir una SRL con su hermano.' });
  const u = get("SELECT id, password_hash, terms_pending, lawyer_id FROM users WHERE email = 'rosa-llamo@test.local'");
  assert.equal(res.headers.get('location'), '/admin/clientes/' + u.id);
  assert.equal(u.terms_pending, 1);
  assert.equal(u.password_hash, '!');
  assert.equal(get('SELECT COUNT(*) AS n FROM cases WHERE user_id = ? AND service_id = ?', u.id, 'srl').n, 1);
  const mail = outbox.slice(sent).find((m) => m.key === 'account_invite');
  assert.ok(mail && mail.to === 'rosa-llamo@test.local');
  assert.match(mail.subject, /Digital Office/);   // in the language the lawyer chose
  assert.ok(!outbox.slice(sent).some((m) => m.key === 'case_received'));   // one email, not two
  // The link signs in, and the office waits for the terms.
  const c = browser();
  assert.equal((await c.get(new URL(mail.url).pathname)).status, 200);
  res = await c.post(new URL(mail.url).pathname);
  assert.equal(res.headers.get('location'), '/bienvenida');
  assert.equal((await c.get('/portal')).headers.get('location'), '/bienvenida');
  assert.equal((await browser().get(new URL(mail.url).pathname)).headers.get('location'), '/ingresar');   // used once
  assert.equal((await c.get(new URL(mail.url).pathname)).headers.get('location'), '/portal');   // already in: no error, on they go
  res = await c.post('/bienvenida', { password: '' });
  assert.equal(res.status, 400);
  res = await c.post('/bienvenida', { consent: 'on', password: 'una-clave-larga' });
  assert.equal(res.headers.get('location'), '/portal');
  assert.equal((await c.get('/portal')).status, 200);
  assert.equal((await browser().post('/ingresar', { email: 'rosa-llamo@test.local', password: 'una-clave-larga' })).headers.get('location'), '/portal');
  // A second case, opened from the client's page.
  res = await law.post(`/admin/clientes/${u.id}/caso`, { service_id: 'eirl', description: 'También una EIRL para su tienda.' });
  assert.match(res.headers.get('location'), /^\/admin\/casos\/\d+$/);
  assert.equal(get('SELECT COUNT(*) AS n FROM cases WHERE user_id = ?', u.id).n, 2);
  // An email that already has an account is not taken over.
  await law.post('/admin/clientes/nuevo', { name: 'Otra Persona', email: 'rosa-llamo@test.local' });
  assert.equal(get("SELECT name FROM users WHERE email = 'rosa-llamo@test.local'").name, 'Rosa Llamada');
});

test('Despacho: finding a client and answering: phone numbers as written, any message, first message, edited replies, a repeated phone', async () => {
  const law = await lawyerIn();
  const c = browser();
  const id = Number((await c.post('/empezar', intake('busca-cliente@test.local'))).headers.get('location').split('#')[0].split('/').pop());
  const uid = get('SELECT user_id FROM cases WHERE id = ?', id).user_id;
  run("UPDATE users SET name = 'Zoila Buscada', phone = '+1 809 555 7431' WHERE id = ?", uid);
  const inbox = async (q) => (await law.get('/admin/mensajes?ver=todas&q=' + encodeURIComponent(q))).text();
  // No messages yet: the lawyer can still find them and write first.
  assert.match(await inbox('zoila'), /Aún sin mensajes[\s\S]*Zoila Buscada/);
  for (const q of ['(809) 555-7431', '809-555-7431', '18095557431', '555 7431']) {
    const html = await (await law.get('/admin/clientes?q=' + encodeURIComponent(q))).text();
    assert.ok(html.includes(`<a href="/admin/clientes/${uid}">Zoila Buscada</a>`), q);
    assert.match(await inbox(q), /Zoila Buscada/, q);
  }
  // Words of an older message, not only the last one.
  await c.post(`/portal/casos/${id}/mensajes`, { body: 'Mi hermana guarda el ACORDEÓN de la herencia.' });
  await c.post(`/portal/casos/${id}/mensajes`, { body: 'Y otra cosa más.' });
  assert.match(await inbox('acordeon'), /inbox-preview">[^<]*ACORDEÓN/);
  assert.match(await (await law.get('/admin/clientes?q=zoila')).text(), /2 mensajes sin responder/);
  // "No necesita respuesta" stays on the conversation; the next message is counted alone.
  assert.equal((await law.post(`/admin/mensajes/${id}/resuelto`)).headers.get('location'), `/admin/mensajes?c=${id}#mensajes`);
  assert.match(await (await law.get(`/admin/mensajes?c=${id}`)).text(), /No espera respuesta\./);
  await c.post(`/portal/casos/${id}/mensajes`, { body: 'Una pregunta nueva.' });
  assert.match(await inbox('zoila'), />1 mensaje sin responder</);
  // A saved reply is corrected in place, by its author only.
  await law.post('/admin/respuestas', { body: 'Texto con un eror.', lang: '' });
  const rep = get("SELECT id, user_id FROM saved_replies WHERE body = 'Texto con un eror.'");
  await c.post('/admin/respuestas/' + rep.id, { body: 'No es mía' });
  await law.post('/admin/respuestas/' + rep.id, { body: '' });
  assert.equal(get('SELECT body FROM saved_replies WHERE id = ?', rep.id).body, 'Texto con un eror.');
  await law.post('/admin/respuestas/' + rep.id, { body: 'Texto sin error.', lang: 'de' });
  assert.deepEqual({ ...get('SELECT body, lang FROM saved_replies WHERE id = ?', rep.id) }, { body: 'Texto sin error.', lang: 'de' });
  // The same phone: asked once, created on the second try.
  const v = { name: 'Zoilo Hermano', email: 'zoilo@test.local', phone: '809-555-7431', lang: 'es' };
  await law.post('/admin/clientes/nuevo', v);
  assert.equal(get("SELECT 1 AS x FROM users WHERE email = 'zoilo@test.local'"), undefined);
  assert.match(await (await law.get('/admin/clientes')).text(), new RegExp(`name="twin_ok" value="${uid}"`));
  await law.post('/admin/clientes/nuevo', { ...v, twin_ok: String(uid) });
  assert.ok(get("SELECT 1 AS x FROM users WHERE email = 'zoilo@test.local'"));
  // A case sent back keeps its words.
  await law.post(`/admin/clientes/${uid}/caso`, { service_id: '', description: 'Quiere vender un solar en Baní.' });
  assert.match(await (await law.get('/admin/clientes/' + uid)).text(), /id="nuevo-caso" open[\s\S]*Quiere vender un solar en Baní\.<\/textarea>/);
});

test('chats with Leo: the visitor’s turns reach the Despacho, lawyers are told once without the words, and a lawyer can join', async () => {
  const { outbox } = require('../src/notify');
  const sent = outbox.length;
  const v = browser();
  await v.get('/');
  // Leo's hello alone keeps nothing.
  let j = await (await v.post('/leo-chat', { lines: JSON.stringify([{ who: 'leo', text: 'Soy Leo.' }]), page: '/' })).json();
  assert.ok(j.ok && !j.t);
  // Without the CSRF token nothing is taken.
  assert.equal((await v.post('/leo-chat', { lines: JSON.stringify([{ who: 'me', text: 'hola' }]) }, { csrf: false })).status, 403);
  j = await (await v.post('/leo-chat', { lines: JSON.stringify([{ who: 'me', text: 'Me despidieron sin pagarme la cesantía' }, { who: 'leo', text: 'Lo siento. Esto le puede servir: Prestaciones laborales' }]), page: '/servicios' })).json();
  assert.match(j.t, /^[a-f0-9]{48}$/);
  const t = j.t;
  await v.post('/leo-chat', { t, lines: JSON.stringify([{ who: 'me', text: '¿Cuánto cuesta?' }, { who: 'evil', text: 'x' }]) });
  const chat = get('SELECT * FROM leo_chats ORDER BY id DESC LIMIT 1');
  assert.equal(get('SELECT COUNT(*) AS n FROM leo_chat_lines WHERE chat_id = ?', chat.id).n, 3);
  assert.equal(chat.page, '/servicios');
  // Every lawyer gets one notice, without what the visitor wrote.
  const notes = outbox.slice(sent).filter((m) => m.key === 'leo_chat');
  assert.equal(notes.length, 1);
  assert.ok(!/cesant|despid|cuesta/i.test(notes[0].subject + notes[0].text));
  assert.match(notes[0].url, new RegExp('/admin/leo/' + chat.id + '$'));
  // Clients and visitors cannot open the Despacho's list.
  assert.notEqual((await v.get('/admin/leo')).status, 200);
  // The lawyer sees it, reads it and joins.
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  let res = await law.get('/admin');
  assert.match(await res.text(), /chat con Leo sin leer/);
  res = await law.get('/admin/leo');
  assert.match(await res.text(), /Me despidieron sin pagarme/);
  res = await law.get('/admin/leo/' + chat.id);
  const page = await res.text();
  assert.match(page, /¿Cuánto cuesta\?/);
  assert.match(page, /data-lc-thread/);
  assert.equal(require('../src/leo-chats').unseenCount(), 0);
  res = await law.post('/admin/leo/' + chat.id, { body: 'Hola, soy abogado de Juris. Le ayudo con su cesantía.' });
  assert.equal(res.status, 302);
  // The visitor's chat gets the lawyer's message; a wrong token gets nothing.
  j = await (await v.get('/leo-chat/nuevos?t=' + t + '&after=0')).json();
  assert.equal(j.lines.length, 1);
  assert.match(j.lines[0].text, /Le ayudo con su cesantía/);
  assert.ok(j.lines[0].name);
  j = await (await v.get('/leo-chat/nuevos?t=' + t + '&after=' + j.lines[0].id)).json();
  assert.equal(j.lines.length, 0);
  j = await (await v.get('/leo-chat/nuevos?t=' + 'a'.repeat(48))).json();
  assert.equal(j.lines.length, 0);
  // The polled thread carries new lines for the lawyer.
  await v.post('/leo-chat', { t, lines: JSON.stringify([{ who: 'me', text: 'Gracias, sí' }]) });
  j = await (await law.get('/admin/leo/' + chat.id + '.json?after=0')).json();
  assert.equal(j.lines.at(-1).text, 'Gracias, sí');
  assert.ok(j.live);
  // The lawyer knows whether the person still has the chat open; it is kept in memory only.
  assert.equal(j.here, true);
  const leoChats = require('../src/leo-chats');
  assert.equal(leoChats.isHere({ id: 999999 }), false);
  // The list by what the lawyer needs, and all of them read at once, except lines the page had not shown.
  await v.post('/leo-chat', { t, lines: JSON.stringify([{ who: 'me', text: 'Una cosa más' }]) });
  assert.match(await (await law.get('/admin/leo?ver=sin-leer')).text(), new RegExp('/admin/leo/' + chat.id + '"'));
  assert.doesNotMatch(await (await law.get('/admin/leo?ver=clientes')).text(), new RegExp('/admin/leo/' + chat.id + '"'));
  const shown = leoChats.lastLine();
  await v.post('/leo-chat', { t, lines: JSON.stringify([{ who: 'me', text: 'Y otra' }]) });
  await law.post('/admin/leo/leidos', { hasta: shown });
  assert.equal(leoChats.unseenCount(), 1);
  await law.post('/admin/leo/leidos', { hasta: leoChats.lastLine() });
  assert.equal(leoChats.unseenCount(), 0);
  // No second notice for the same chat.
  assert.equal(outbox.slice(sent).filter((m) => m.key === 'leo_chat').length, 1);
  // A second chat within the hour: no second email (the app notice still goes).
  await browser().post('/leo-chat', { lines: JSON.stringify([{ who: 'me', text: 'Otra consulta' }]) });
  assert.equal(outbox.slice(sent).filter((m) => m.key === 'leo_chat').length, 1);
  assert.ok(get("SELECT notified_at FROM leo_chats ORDER BY id DESC LIMIT 1").notified_at);
  // Old conversations go after 90 days.
  run('UPDATE leo_chats SET last_at = ? WHERE id = ?', new Date(Date.now() - 91 * 864e5).toISOString(), chat.id);
  require('../src/leo-chats').prune();
  assert.equal(get('SELECT COUNT(*) AS n FROM leo_chat_lines WHERE chat_id = ?', chat.id).n, 0);
});

test('home page: the example case is one of twenty real services, with dates counted back from today', async () => {
  const ex = require('../config/case-examples'), services = require('../config/services');
  assert.equal(ex.length, 20);
  assert.equal(new Set(ex.map((e) => e.service)).size, 20);
  for (const e of ex) {
    assert.ok(services.allById[e.service], e.service);
    assert.equal(e.steps.length, 5, e.service);
    assert.ok(e.at >= 2 && e.at <= 5, e.service);
    assert.equal(e.days.length, e.at - 1, e.service);
    assert.ok(e.days.every((d, i) => i === 0 || d <= e.days[i - 1]), e.service);
    for (const t of [e.title, ...e.steps]) assert.ok(t.es && t.en && t.de, e.service);
  }
  const page = await (await fetch(base + '/?ejemplo=marca', { headers: { 'accept-language': 'es' } })).text();
  assert.match(page, /Registro de marca/);
  assert.match(page, /cp-at-3/);
  assert.match(page, /<li class="current"><span>Solicitud depositada en ONAPI/);
});

test('consultations are never offered on official Dominican holidays (config/feriados.js)', () => {
  const feriados = Object.values(require('../config/feriados')).flat();
  // From a Monday a week before Christmas 2026, far enough to cover the new year's first holidays
  const days = listSlots(new Date('2026-12-14T12:00:00Z')).map((d) => d.date);
  for (const f of feriados) assert.ok(!days.includes(f), f + ' is offered');
  assert.ok(days.includes('2026-12-24'), 'Christmas Eve is a working day unless a lawyer blocks it');
});

// ---------- the Despacho's plan follows what really happened ----------
const PDF = (n) => Buffer.from('%PDF-1.4\n% ' + n + '\n%%EOF');
async function lawyerIn(email = 'lawyer@test.local') {
  const b = browser();
  await b.post('/ingresar', { email, password: 'correct-horse-battery' });
  return b;
}
// A client's case taken over HTTP up to a point: sent, hired, every listed document in, receipt sent, payment confirmed.
async function caseUpTo(email, stop, law, service = 'srl') {
  const c = browser();
  const url = (await c.post('/empezar', { ...intake(email), service })).headers.get('location').split('#')[0];
  const id = Number(url.split('/').pop());
  const order = ['sent', 'hired', 'docs', 'reported', 'paid'], n = order.indexOf(stop);
  if (n >= 1) await c.post(`${url}/aceptar`, { pay: 'half' });
  if (n >= 2) for (const x of require('../src/cases').checklist(require('../src/cases').loadCase(id))) await c.upload(`${url}/documentos`, `d${x.i}.pdf`, PDF(email + x.i), { fields: { slot: String(x.i) } });
  if (n >= 3) await c.upload(`${url}/pago`, 'recibo.pdf', PDF(email + 'pago'));
  if (n >= 4) await law.post(`/admin/casos/${id}/pago`);
  return { c, url, id };
}
const inPlan = (id) => {
  const office = require('../src/routes/admin-extra'), lawyer = get(`SELECT id FROM users WHERE email = 'lawyer@test.local'`).id;
  const p = require('../src/workday').planFor(office.leoInput(lawyer));
  return [...p.main, ...p.extra].filter((t) => t.key === 'do:' + id).map((t) => t.kind)[0];
};

test('plan: a confirmed payment asks the lawyer to start; opening a case answers nobody; the list shows the amount due', async () => {
  const law = await lawyerIn();
  const k = await caseUpTo('plan-inicio@test.local', 'reported', law);
  assert.equal(inPlan(k.id), 'pay');
  const p = require('../src/pay').plan(get('SELECT * FROM cases WHERE id = ?', k.id));
  const list = await (await law.get('/admin/casos?ver=todos&q=plan-inicio')).text();
  assert.ok(list.includes('Verifique el pago · RD$' + p.due.toLocaleString('en-US')), 'the half to verify, not the whole fee');
  await law.post(`/admin/casos/${k.id}/pago`);
  assert.equal(inPlan(k.id), 'start');
  await law.get(`/admin/casos/${k.id}`);
  assert.equal(inPlan(k.id), 'start');
  await law.post(`/admin/casos/${k.id}/estado`, { status: 'in_progress', note: 'Empezamos con la reserva del nombre.' });
  assert.notEqual(inPlan(k.id), 'start');
  // The client writes; the lawyer opens the case and leaves without answering.
  await k.c.post(`${k.url}/mensajes`, { body: '¿Cuándo firmamos los estatutos?' });
  const page = await (await law.get(`/admin/casos/${k.id}`)).text();
  assert.match(page, /Responda al cliente/);
  assert.equal(inPlan(k.id), 'reply');
  assert.match(await (await law.get(`/admin/casos/${k.id}`)).text(), /Responda al cliente/);
  // "No necesita respuesta", from the case itself.
  assert.equal((await law.post(`/admin/mensajes/${k.id}/resuelto`, { back: 'caso' })).headers.get('location'), `/admin/casos/${k.id}`);
  assert.notEqual(inPlan(k.id), 'reply');
});

const requestsOf = (id) => require('../src/db').all('SELECT id FROM doc_requests WHERE case_id = ? ORDER BY id', id).map((x) => x.id);
test('a document asked for ends "Esperando al cliente" by itself, only when the case is paid and the whole list is in', async () => {
  const law = await lawyerIn();
  const k = await caseUpTo('pedido@test.local', 'paid', law);
  const status = () => get('SELECT status FROM cases WHERE id = ?', k.id).status;
  const ask = (what) => law.post(`/admin/casos/${k.id}/pedir`, { what, as_doc: 'on' });
  await ask('Acta de matrimonio'); await ask('Poder del socio');
  assert.equal(status(), 'waiting_client');
  const [a, b] = requestsOf(k.id);
  const send = (r, n) => k.c.upload(`${k.url}/documentos`, n + '.pdf', PDF(n), { fields: { slot: String(1000 + r) } });
  await send(a, 'acta-matrimonio');
  assert.equal(status(), 'waiting_client', 'one is still missing');
  await send(b, 'poder-socio');
  assert.equal(status(), 'in_progress');
  await law.get(`/admin/casos/${k.id}`);
  assert.equal(inPlan(k.id), 'start', 'the case is back with the lawyer, also after opening it');
  assert.match(await (await law.get('/admin')).text(), /Siga con el caso|Empiece el caso/);
  // Not paid yet: it stays with the client until the payment is confirmed.
  const u = await caseUpTo('pedido-sin-pago@test.local', 'docs', law);
  await law.post(`/admin/casos/${u.id}/pedir`, { what: 'Certificado de nombre', as_doc: 'on' });
  await u.c.upload(`${u.url}/documentos`, 'nombre.pdf', PDF('nombre'), { fields: { slot: String(1000 + requestsOf(u.id)[0]) } });
  const st = () => get('SELECT status FROM cases WHERE id = ?', u.id).status;
  assert.equal(st(), 'waiting_client');
  await u.c.upload(`${u.url}/pago`, 'recibo.pdf', PDF('recibo-u'));
  await law.post(`/admin/casos/${u.id}/pago`);
  assert.equal(st(), 'in_progress');
});

test('a paper needed only in some cases ("…, si ya la tiene") does not keep the case waiting; a required one does', async () => {
  const cases = require('../src/cases'), { run } = require('../src/db');
  const law = await lawyerIn();
  const k = await caseUpTo('si-la-tiene@test.local', 'paid', law);
  run("UPDATE cases SET service_id = 'confotur-comprador', created_at = '2027-01-10T12:00:00.000Z' WHERE id = ?", k.id);
  await law.post(`/admin/casos/${k.id}/pedir`, { what: 'Recibo del último pago', as_doc: 'on' });
  const status = () => get('SELECT status FROM cases WHERE id = ?', k.id).status;
  const list = cases.checklist(cases.loadCase(k.id)), optional = list.filter((x) => /, si /.test(x.label.es));
  assert.equal(optional.length, 1);
  const need = list.filter((x) => !optional.includes(x) && !x.files.length);
  for (const [n, x] of need.entries()) {
    assert.equal(status(), 'waiting_client', x.label.es);
    await k.c.upload(`${k.url}/documentos`, `papel-${n}.pdf`, PDF('papel-' + n), { fields: { slot: String(x.i) } });
  }
  assert.equal(status(), 'in_progress');
  const lawyer = get(`SELECT id FROM users WHERE email = 'lawyer@test.local'`).id;
  assert.equal(require('../src/routes/admin-extra').leoInput(lawyer).cases.find((x) => x.id === k.id).step, 'work', 'the lawyer’s turn, in the list too');
  assert.match(await (await law.get(`/admin/casos/${k.id}`)).text(), /Trabaje el caso/);
});

test('migration, abroad and investment: every service says which papers to bring, in three languages, none twice', () => {
  for (const s of require('../config/services').list.filter((x) => ['migracion', 'exterior', 'inversion'].includes(x.area))) {
    assert.ok(s.docs.length, `${s.id} has no document list`);
    assert.equal(new Set(s.docs.map((d) => d.es)).size, s.docs.length, `${s.id} asks for a paper twice`);
    for (const d of [...s.docs, s.summary, s.name]) for (const l of ['es', 'en', 'de']) assert.ok(d[l], `${s.id} ${l}`);
  }
});

test('several lawyers: each case’s notices go to its own lawyer, and to the first one when it has none', async () => {
  const { outbox } = require('../src/notify');
  const two = run(`INSERT INTO users (email, password_hash, name, role, created_at) VALUES ('segunda@test.local', 'x', 'Licda. Dos', 'admin', ?)`, new Date().toISOString()).id;
  try {
    const law = await lawyerIn();
    const k = await caseUpTo('de-la-segunda@test.local', 'sent', law);
    const owner = get('SELECT user_id FROM cases WHERE id = ?', k.id).user_id;
    run('UPDATE users SET lawyer_id = ? WHERE id = ?', two, owner);
    run('UPDATE cases SET lawyer_id = ? WHERE id = ?', two, k.id);
    let from = outbox.length;
    const got = (key) => outbox.slice(from).filter((m) => m.key === key).map((m) => m.to);
    await k.c.post(`${k.url}/mensajes`, { body: 'Una pregunta sobre mi caso.' });
    await k.c.post(`${k.url}/aceptar`, { pay: 'half' });
    await k.c.upload(`${k.url}/pago`, 'recibo.pdf', PDF('recibo-dos'));
    assert.deepEqual([got('new_message'), got('quote_accepted'), got('payment_reported')], [['segunda@test.local'], ['segunda@test.local'], ['segunda@test.local']]);
    from = outbox.length;
    run('UPDATE cases SET lawyer_id = NULL WHERE id = ?', k.id);
    await k.c.post(`${k.url}/mensajes`, { body: 'Otra pregunta más.' });
    assert.deepEqual(got('new_message'), ['lawyer@test.local']);
  } finally {
    run('UPDATE cases SET lawyer_id = NULL WHERE lawyer_id = ?', two);
    run('UPDATE users SET lawyer_id = NULL WHERE lawyer_id = ?', two);
    run('DELETE FROM users WHERE id = ?', two);
  }
});

test('cobros asks before confirming; a fee or a new client sent back keeps what was typed', async () => {
  const law = await lawyerIn();
  const k = await caseUpTo('cobro-pregunta@test.local', 'reported', law);
  const due = require('../src/pay').plan(get('SELECT * FROM cases WHERE id = ?', k.id)).due;
  assert.ok((await (await law.get('/admin/cobros')).text()).includes(`/admin/casos/${k.id}/pago" data-confirm="¿Confirmar que recibió RD$${due.toLocaleString('en-US')} de `));
  // Below the published price without the tick: nothing sent, the amount and the note come back once.
  const f = await caseUpTo('nota-honorarios@test.local', 'sent', law);
  await law.post(`/admin/casos/${f.id}/cotizacion`, { amount: '41,000', currency: 'DOP', note: 'Incluye la reserva del nombre; impuestos aparte.' });
  let html = await (await law.get(`/admin/casos/${f.id}`)).text();
  assert.match(html, /name="amount"[^>]*value="41,000"/);
  assert.match(html, /Incluye la reserva del nombre; impuestos aparte\./);
  assert.doesNotMatch(await (await law.get(`/admin/casos/${f.id}`)).text(), /Incluye la reserva del nombre/);
  // New client: a description that is too short
  await law.post('/admin/clientes/nuevo', { name: 'Pedro Llamó', email: 'pedro-llamo@test.local', phone: '8095550177', country: 'España', lang: 'de', service_id: 'srl', description: 'srl' });
  assert.equal(get('SELECT 1 AS x FROM users WHERE email = ?', 'pedro-llamo@test.local'), undefined);
  html = await (await law.get('/admin/clientes')).text();
  for (const re of [/id="nuevo" open/, /value="Pedro Llamó"/, /value="pedro-llamo@test\.local"/, /value="8095550177"/, /<option value="de" selected>/, /<option value="srl" selected>/, />srl<\/textarea>/]) assert.match(html, re);
  assert.doesNotMatch(await (await law.get('/admin/clientes')).text(), /Pedro Llamó/);
});

test('WhatsApp buttons carry the country code: 10 digits get their 1, other countries stay as typed', () => {
  const { waNumber } = require('../src/format');
  assert.deepEqual(['809-555-1013', '(829) 555 1013', '+1 809 555 1013', '+809 555 1013', '+34 612 345 678', '0034612345678', '555 1013', '', null].map(waNumber),
    ['18095551013', '18295551013', '18095551013', '18095551013', '34612345678', '34612345678', null, null, null]);
});

test('consultations: a paid one that is cancelled stays under "devolver o acreditar" until settled; new bookings always show', async () => {
  const law = await lawyerIn();
  const user = get(`SELECT user_id FROM cases WHERE ref IS NOT NULL ORDER BY id DESC LIMIT 1`).user_id;
  const iso = (d) => new Date(Date.now() + d * 864e5).toISOString();
  const add = (starts, status, pay, paid = null) => run(`INSERT INTO consultations (user_id, starts_at, mode, topic, status, created_at, pay_status, paid_at) VALUES (?,?,'video','Tema',?,?,?,?)`, user, starts, status, iso(-40), pay, paid).id;
  const id = add(iso(45.01), 'confirmed', 'paid', iso(-1)), old = add(iso(-30), 'cancelled', 'paid');   // the old one was never charged
  const tasks = () => require('../src/workday').allTasks(require('../src/routes/admin-extra').leoInput(get(`SELECT id FROM users WHERE email = 'lawyer@test.local'`).id)).filter((t) => t.kind === 'refund').map((t) => t.key);
  const { outbox } = require('../src/notify');
  await law.post(`/admin/consultas/${id}`, { action: 'cancel' });
  assert.deepEqual(tasks(), ['back:' + id]);
  assert.match(await (await law.get('/admin/consultas')).text(), new RegExp(`id="devolver"[^]*id="k-${id}"[^]*devolver o acreditar[^]*value="refund_done"`));
  assert.match(await (await law.get('/admin/cobros')).text(), /Consultas canceladas ya pagadas/);
  const n = outbox.length;
  await law.post(`/admin/consultas/${id}`, { action: 'refund_done' });
  assert.equal(outbox.length, n, 'the client is told nothing');
  assert.deepEqual(tasks(), []);
  assert.doesNotMatch(await (await law.get('/admin/consultas')).text(), /id="devolver"/);
  await law.post(`/admin/consultas/${old}`, { action: 'refund_undo' });
  assert.deepEqual(tasks(), []);
  // 420 old consultations do not push out the next booking.
  for (let i = 0; i < 420; i++) add(new Date(Date.UTC(2020, 0, 1) + i * 36e5).toISOString(), 'done', 'paid');
  const next = add(iso(3.01), 'requested', 'reported');
  assert.match(await (await law.get('/admin/consultas')).text(), new RegExp(`id="k-${next}"`));
  run(`DELETE FROM consultations WHERE topic = 'Tema' AND user_id = ?`, user);
});

test('each lawyer’s badge is their own plan, the case card agrees with the list, and a company case names the company’s team', async () => {
  const law = await lawyerIn(), office = require('../src/routes/admin-extra'), work = require('../src/workday');
  const me = get(`SELECT id FROM users WHERE email = 'lawyer@test.local'`).id;
  const k = await caseUpTo('insignia@test.local', 'paid', law);
  const two = run(`INSERT INTO users (email, password_hash, name, role, created_at) VALUES ('tercera@test.local', 'x', 'Licda. Tres', 'admin', ?)`, new Date().toISOString()).id;
  try {
    const count = (id) => { const n = office.openCount(id); assert.equal(n, work.planFor(office.leoInput(id)).left); return n; };
    count(me);
    run('UPDATE cases SET lawyer_id = NULL WHERE lawyer_id IS NULL OR id = ?', k.id);
    const hers = count(two);
    run('UPDATE cases SET lawyer_id = ? WHERE lawyer_id IS NULL', me);   // nothing is hers or shared any more
    assert.ok(count(two) < hers);
    const page = (await (await law.get('/admin')).text()).match(/class="dot-count">(\d+)/);
    assert.equal(Number(page[1]), count(me));
    run('UPDATE cases SET lawyer_id = ? WHERE id = ?', me, k.id);
    // Filed outside: the page says so, as the list does.
    await law.post(`/admin/casos/${k.id}/tramite`, { action: 'set', office: 'dgii' });
    let html = await (await law.get(`/admin/casos/${k.id}`)).text();
    assert.match(html, /En trámite en /);
    assert.doesNotMatch(html, /Trabaje el caso/);
    await law.post(`/admin/casos/${k.id}/tramite`, { action: 'back' });
    await law.post(`/admin/casos/${k.id}/estado`, { status: 'waiting_client' });
    assert.match(await (await law.get(`/admin/casos/${k.id}`)).text(), /Esperando la respuesta del cliente/);
    // The company's people, not the firm's lawyers.
    await k.c.post('/portal/empresa', { action: 'create', name: 'Colmado La Fe SRL', rnc: '' });
    const co = get('SELECT id FROM companies ORDER BY id DESC LIMIT 1');
    run('UPDATE cases SET company_id = ? WHERE id = ?', co.id, k.id);
    html = await (await law.get(`/admin/casos/${k.id}`)).text();
    const team = html.match(/Caso de la empresa[^]*?<\/p>/)[0];
    assert.match(team, new RegExp(`/admin/clientes/${get('SELECT user_id FROM cases WHERE id = ?', k.id).user_id}"`));
    assert.doesNotMatch(team, /Licda\. Tres/);
  } finally {
    run('UPDATE cases SET lawyer_id = NULL WHERE lawyer_id = ?', two);
    run('UPDATE users SET lawyer_id = NULL WHERE lawyer_id = ?', two);
    run('DELETE FROM users WHERE id = ?', two);
  }
});

test('Despacho: a task put off is listed with the day it returns and can be brought back to today', async () => {
  const law = await lawyerIn(), me = get(`SELECT id FROM users WHERE email = 'lawyer@test.local'`).id;
  run('INSERT INTO reminders (user_id, due_on, text, created_at) VALUES (?,?,?,?)', me, require('../src/case-dates').todayDR(), 'Copias certificadas', new Date().toISOString());
  const id = get(`SELECT MAX(id) AS id FROM reminders WHERE user_id = ?`, me).id, key = 'rem:' + id;
  const later = () => require('../src/workday').planFor(require('../src/routes/admin-extra').leoInput(me)).later.map((t) => t.key);
  await law.post('/admin/plan/posponer', { key });
  assert.ok(later().includes(key));
  assert.match(await (await law.get('/admin')).text(), /Pospuestas[^]*Copias certificadas[^]*Traer a hoy/);
  await law.post('/admin/plan/posponer', { key, hoy: '1' });
  assert.ok(!later().includes(key));
  run('DELETE FROM reminders WHERE id = ?', id);
});

test('case page: an old tab cannot undo what happened since; the plan drives the next step; what is open shows before finishing', async () => {
  const law = await lawyerIn(), row = (id) => get('SELECT * FROM cases WHERE id = ?', id);
  const { outbox } = require('../src/notify');
  // The lawyer's page showed "quoted"; the payment was confirmed meanwhile. A note goes out, the status stays.
  const k = await caseUpTo('pestana@test.local', 'paid', law);
  assert.equal(row(k.id).status, 'in_progress');
  await law.post(`/admin/casos/${k.id}/estado`, { was: 'quoted', status: 'quoted', note: 'NOTA-DESDE-PESTANA-VIEJA' });
  assert.equal(row(k.id).status, 'in_progress');
  assert.ok(get('SELECT 1 AS x FROM case_events WHERE case_id = ? AND body = ?', k.id, 'NOTA-DESDE-PESTANA-VIEJA'));
  const sent = outbox.length;
  await law.post(`/admin/casos/${k.id}/estado`, { was: 'quoted', status: 'closed' });
  assert.equal(row(k.id).status, 'in_progress');
  assert.equal(outbox.length, sent, 'nothing goes to the client');

  // The next step is the lawyer's own plan, ticked from the card.
  for (const text of ['Redactar', 'Registrar']) await law.post(`/admin/casos/${k.id}/plan`, { action: 'add', text });
  let html = await (await law.get(`/admin/casos/${k.id}`)).text();
  assert.match(html, /c6-next[^]*<h2>Redactar<\/h2>[^]*Paso 1 de 2/);
  const step = get('SELECT id FROM case_steps WHERE case_id = ? ORDER BY pos', k.id);
  assert.equal((await law.post(`/admin/casos/${k.id}/plan`, { action: 'done', step: String(step.id), back: 'resumen' })).headers.get('location'), `/admin/casos/${k.id}#resumen`);
  // Before finishing: the open step, and that closing gives up the second half.
  html = await (await law.get(`/admin/casos/${k.id}`)).text();
  assert.match(html, /<h2>Registrar<\/h2>/);
  assert.match(html, /Todavía queda abierto[^]*data-only="closed"[^]*no se le pide la segunda mitad[^]*Queda 1 paso del plan sin marcar/);
  await law.post(`/admin/casos/${k.id}/plan`, { action: 'done', step: String(step.id + 1) });
  assert.match(await (await law.get(`/admin/casos/${k.id}`)).text(), /Plan cumplido: ¿termina el caso\?/);

  // A message on a finished case is still the lawyer's turn, on the card and in the list.
  await law.post(`/admin/casos/${k.id}/estado`, { status: 'completed' });
  await k.c.post(`${k.url}/mensajes`, { body: '¿Cuándo recojo el original?' });
  assert.match(await (await law.get(`/admin/casos/${k.id}`)).text(), /<h2>Responda al cliente<\/h2>/);
  assert.match(await (await law.get('/admin/casos?ver=mio')).text(), new RegExp(`/admin/casos/${k.id}#mensajes|/admin/casos/${k.id}"`));

  // The client hired while the fee form was open: the fee is not sent, their hiring stands.
  const h = await caseUpTo('contrato-mientras@test.local', 'hired', law);
  await law.post(`/admin/casos/${h.id}/cotizacion`, { hired: '0', amount: '90000', currency: 'DOP' });
  assert.ok(row(h.id).quote_accepted_at);
  assert.notEqual(row(h.id).quote_amount, 90000);
  await law.post(`/admin/casos/${h.id}/cotizacion`, { hired: '1', amount: '90000', currency: 'DOP' });
  assert.equal(row(h.id).quote_amount, 90000);
});

test('case page: a paper the client says they do not have, or an answered request, is the lawyer’s turn; a German client is asked in German', async () => {
  const law = await lawyerIn(), office = require('../src/routes/admin-extra'), cases = require('../src/cases');
  const step = (id) => { const l = get(`SELECT id FROM users WHERE email = 'lawyer@test.local'`).id; return office.leoInput(l).cases.find((c) => c.id === id).step; };
  const k = await caseUpTo('no-tengo@test.local', 'hired', law);
  await law.post(`/admin/casos/${k.id}/pago`);
  assert.equal(step(k.id), 'docs');
  for (const x of cases.checklist(cases.loadCase(k.id))) require('../src/leo-file').skipDocument(cases.loadCase(k.id), null, String(x.i), 'Se me perdió');
  assert.equal(step(k.id), 'work');
  assert.match(await (await law.get(`/admin/casos/${k.id}`)).text(), /Trabaje el caso[^]*El cliente dice que no tiene/);

  run(`UPDATE users SET lang = 'de' WHERE email = 'no-tengo@test.local'`);
  const x = cases.checklist(cases.loadCase(k.id))[0];
  await law.post(`/admin/casos/${k.id}/pedir`, { items: String(x.i) });
  assert.equal(get('SELECT body FROM case_events WHERE case_id = ? ORDER BY id DESC LIMIT 1', k.id).body, x.label.de);
  const c = cases.loadCase(k.id), rq = require('../src/client-request');
  assert.deepEqual(rq.open(c, cases.checklist(c)).slots, [x.i]);
  assert.equal(step(k.id), 'answer');
  // Said again after the request: answered, so it comes back to the lawyer, who carries on in one tap.
  run(`UPDATE case_events SET created_at = '2026-01-01T00:00:00.000Z' WHERE case_id = ? AND body = ?`, k.id, x.label.de);
  assert.equal(step(k.id), 'work');
  assert.match(await (await law.get(`/admin/casos/${k.id}`)).text(), /Revise lo que envió el cliente[^]*Seguir con el caso/);
  await law.post(`/admin/casos/${k.id}/estado`, { was: 'waiting_client', status: 'in_progress' });
  assert.equal(get('SELECT status FROM cases WHERE id = ?', k.id).status, 'in_progress');
});

test('Despacho: the way back to the plan survives a form; clients come by pages but are searched whole; a receipt on a closed case is still verified', async () => {
  const law = await lawyerIn();
  const k = await caseUpTo('vuelta-al-plan@test.local', 'reported', law);
  const send = async (url, from, fields = {}) => (await fetch(base + url, { method: 'POST', redirect: 'manual', headers: { cookie: Object.entries(law.jar).map(([n, v]) => `${n}=${v}`).join('; '), referer: base + from }, body: new URLSearchParams({ _csrf: law.jar.csrf, ...fields }) })).headers.get('location');
  assert.equal(await send(`/admin/casos/${k.id}/notas`, `/admin/casos/${k.id}?plan=1`, { notes: 'x' }), `/admin/casos/${k.id}?plan=1#notas`);
  assert.equal(await send(`/admin/casos/${k.id}/notas`, `/admin/casos/${k.id}`, { notes: 'x' }), `/admin/casos/${k.id}#notas`);
  assert.equal(await send('/admin/plan/posponer', '/admin?plan=1', { key: 'nada' }), '/admin?plan=1#plan');
  await law.post(`/admin/casos/${k.id}/estado`, { status: 'closed' });
  assert.equal(inPlan(k.id), 'pay');
  assert.match(await (await law.get(`/admin/casos/${k.id}`)).text(), /Verifique el pago/);

  const stamp = new Date().toISOString();
  for (let i = 0; i < 45; i++) run(`INSERT INTO users (email, password_hash, name, role, created_at) VALUES (?, 'x', ?, 'client', ?)`, `zz${i}@lista.test`, `Zz Lista ${i}`, stamp);
  const cards = (h) => (h.match(/class="ux5-client[ "]/g) || []).length;
  const first = await (await law.get('/admin/clientes?orden=nombre')).text();
  assert.equal(cards(first), 40);
  assert.match(first, /mostrar=80" data-ux5-swap/);
  assert.equal(cards(await (await law.get('/admin/clientes?q=zz44@lista.test')).text()), 1);
  run(`DELETE FROM users WHERE email LIKE 'zz%@lista.test'`);
});

test('Leo tells a client where their case stands, only to them, and his question can be answered with a tap', async () => {
  const b = browser();
  assert.equal((await b.get('/portal/leo.json')).status, 302, 'a visitor signs in first');
  assert.doesNotMatch(await (await b.get('/')).text(), /data-client="1"/);
  await b.post('/empezar', { ...account('leo-tap@test.local'), service: 'prestaciones-reclamo', description: 'Me despidieron de la empresa y quiero reclamar.' });
  const res = await b.get('/portal/leo.json'), j = await res.json();
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.equal(j.cases.length, 1);
  assert.ok(j.cases[0].title && j.cases[0].cta && j.cases[0].href.startsWith('/'));
  assert.doesNotMatch(JSON.stringify(j), /quiero reclamar/, 'never what they wrote');
  const url = `/portal/casos/${j.cases[0].id}`;
  // taps wait for the price to be accepted when there is one
  run('UPDATE cases SET quote_accepted_at = ? WHERE id = ?', new Date().toISOString(), j.cases[0].id);
  let page = await (await b.get(url)).text();
  assert.match(page, /data-client="1"/);
  assert.match(page, /<button type="submit" class="chat-opt" name="value" value="Hace 1 mes">/);
  await b.post(url + '/datos', { key: 'fecha', value: 'Hace 1 mes' });
  assert.equal(get('SELECT COUNT(*) AS n FROM case_facts WHERE case_id = ? AND key = ?', j.cases[0].id, 'fecha').n, 1);
  page = await (await b.get(url)).text();
  assert.match(page, /name="value" value="2 años"/);
  const other = browser();
  await other.post('/empezar', intake('leo-otro@test.local'));
  assert.ok((await (await other.get('/portal/leo.json')).json()).cases.every((c) => c.id !== j.cases[0].id));
});

test('a message or voice note sent twice with the same key (its answer was lost on a bad line) is kept and announced once', async () => {
  const c = browser();
  const caseUrl = (await c.post('/empezar', intake('dos-veces@test.local'))).headers.get('location').split('#')[0];
  const id = Number(caseUrl.split('/').pop());
  const { outbox } = require('../src/notify');
  const n = () => get('SELECT COUNT(*) AS n FROM messages WHERE case_id = ?', id).n;
  const notices = () => outbox.filter((m) => m.key === 'new_message').length;
  const had = n(), told = notices();
  for (let i = 0; i < 2; i++) assert.equal((await c.post(`${caseUrl}/mensajes`, { body: 'Una sola vez', key: 'abc12345-x' })).headers.get('location'), `${caseUrl}#mensajes`);
  assert.equal(n(), had + 1); assert.equal(notices(), told + 1);
  // Another key, or none (no scripts), is another message, even with the same words
  await c.post(`${caseUrl}/mensajes`, { body: 'Una sola vez', key: 'abc12345-y' });
  await c.post(`${caseUrl}/mensajes`, { body: 'Una sola vez' });
  await c.post(`${caseUrl}/mensajes`, { body: 'Una sola vez' });
  assert.equal(n(), had + 4);
  // The key is the sender's own: the lawyer's message with the same one still goes in, once
  const law = browser();
  await law.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  for (let i = 0; i < 2; i++) await law.post(`/admin/casos/${id}/mensajes`, { body: 'Respuesta', key: 'abc12345-x' });
  assert.equal(n(), had + 5);
  const docs = () => get('SELECT COUNT(*) AS n FROM documents WHERE case_id = ?', id).n, files = docs();
  const rev = async () => (await (await c.get(`${caseUrl}/mensajes.json?after=0`)).json()).rev, before = await rev();
  for (let i = 0; i < 2; i++) assert.equal((await c.upload(`${caseUrl}/nota-de-voz`, 'nota.webm', 'webm', { fields: { secs: '5', key: 'voz-12345678' } })).status, 200);
  assert.equal(n(), had + 6); assert.equal(docs(), files + 1);
  assert.equal(await rev(), before); // a voice note is a message, not "news on this case"
});

test('Despacho: the payment figures agree with Cobros, an unpaid client can be reminded there, and the time to claim is shown', async () => {
  const office = require('../src/routes/admin-extra'), work = require('../src/workday'), { todayDR } = require('../src/case-dates');
  const law = await lawyerIn(), c = browser(), me = get(`SELECT id FROM users WHERE email = 'lawyer@test.local'`).id;
  const id = Number((await c.post('/empezar', intake('cobro65@test.local'))).headers.get('location').split('#')[0].split('/').pop());
  run(`UPDATE cases SET lawyer_id = ?, service_id = 'demanda-laboral', quote_amount = 7777, quote_currency = 'DOP', quote_accepted_at = ?, status = 'quoted' WHERE id = ?`, me, new Date().toISOString(), id);
  // The job ended about seven weeks ago: the two months run out within three weeks
  const left = work.addDays(todayDR(), -50);
  run(`INSERT INTO case_facts (case_id, key, value, created_at) VALUES (?, 'fecha', ?, ?)`, id, left.split('-').reverse().join('/'), new Date().toISOString());
  const x = office.loadCases().find((y) => y.id === id);
  assert.ok(x.claim && x.claim.left > 0 && x.claim.left <= 21, JSON.stringify(x.claim));
  const task = work.allTasks(office.leoInput(me)).find((t) => t.key.startsWith(`claim:${id}:`));
  assert.ok(task && task.asap);
  const home = await (await law.get('/admin')).text(), cobros = await (await law.get('/admin/cobros')).text(), list = await (await law.get('/admin/casos')).text();
  assert.match(home, /El plazo para reclamar vence el/); assert.match(home, /Cobrado este mes/); assert.match(list, /Vence el plazo para reclamar/);
  const sums = (html, re) => { const m = re.exec(html), t = {}; for (const x of m ? m[1].match(/(RD|US)\$[\d,.]+/g) || [] : []) t[x.slice(0, 2)] = Number(x.slice(3).replace(/,/g, '')); return t; };
  const due = sums(home, /Por cobrar[^]*?<strong>([^<]+)</), owed = sums(cobros, /Saldos por cobrar · ([^<]+)</), unpaid = sums(cobros, /aún no pagan · ([^<]+)</);
  assert.ok(unpaid.RD >= 7777);
  for (const cur of ['RD', 'US']) assert.equal(due[cur] || 0, (owed[cur] || 0) + (unpaid[cur] || 0), cur);
  const r = await law.post(`/admin/casos/${id}/recordar`, { back: 'cobros' });
  assert.equal(r.headers.get('location'), '/admin/cobros');
  // Dealt with: it leaves the plan for good
  await law.post('/admin/plan/posponer', { key: task.key, never: '1' });
  assert.ok(!work.planFor(office.leoInput(me)).main.concat(work.planFor(office.leoInput(me)).later).some((t) => t.key === task.key));
});
