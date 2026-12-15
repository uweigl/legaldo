// Leo's case file: what is gathered and what is missing, for the client's list and the lawyer's brief.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'firm-leofile-'));
const { run, get, now } = require('../src/db');
const file = require('../src/leo-file');
const services = require('../config/services');

const svc = services.byId['prestaciones-reclamo'];
const mkCase = (description, extra = {}) => {
  run(`INSERT OR IGNORE INTO users (id, email, password_hash, name, created_at) VALUES (1, 'c@test.local', 'x', 'Ana', ?)`, now());
  run(`INSERT INTO cases (user_id, service_id, description, created_at, updated_at) VALUES (1, ?, ?, ?, ?)`, svc.id, description, '2026-12-15T10:00:00.000Z', now());
  return Object.assign({ id: get('SELECT MAX(id) AS id FROM cases').id, description, created_at: '2026-12-15T10:00:00.000Z', payment_status: 'none', client_phone: null }, extra);
};
const list = (got = []) => svc.docs.map((label, i) => ({ i, label, files: got.includes(i) ? [{}] : [] }));

test('leo knows what a new case still needs: facts, documents, payment', () => {
  const c = mkCase('Me despidieron de la empresa');
  const f = file.prepare(c, svc, list());
  assert.equal(f.info.topic, 'trabajo');
  assert.deepEqual(f.info.facts.map((x) => x.done), [false, false, false, false]);
  assert.match(f.info.facts[0].q.es, /Cuánto tiempo/);                     // his own question, read from leo.js
  assert.equal(f.docs.done, 0);
  assert.equal(f.pay.state, 'price');
  assert.equal(f.ready, false);
  assert.equal(f.gathered, false);
  assert.equal(f.clientLeft, 4 + 1 + svc.docs.length);                     // four facts, a phone, the documents
});

test('what the client wrote and what they answer leo both count, with the actual figures', () => {
  const c = mkCase('Me despidieron ayer sin motivo después de 8 años, ganaba 45,000 pesos mensuales', { client_phone: '8095550100' });
  let f = file.prepare(c, svc, list());
  assert.equal(f.info.done, f.info.total);
  assert.equal(f.info.facts.find((x) => x.key === 'tiempo').value.es, '8 años');
  assert.equal(f.info.facts.find((x) => x.key === 'salario').value.es, 'RD$45,000');
  assert.match(f.calculator, /salario=45000/);

  const d = mkCase('Me despidieron de la empresa', { client_phone: '8095550100' });
  assert.equal(file.saveAnswer(d, 'tiempo', '  tres   años '), true);
  assert.equal(file.saveAnswer(d, 'tiempo', ''), false);
  assert.equal(file.saveAnswer(d, 'no-such-fact', 'x'), false);
  f = file.prepare(d, svc, list());
  const t = f.info.facts.find((x) => x.key === 'tiempo');
  assert.equal(t.done, true); assert.equal(t.value.es, 'tres años'); assert.equal(t.from, 'answer');
  assert.equal(get('SELECT COUNT(*) AS n FROM case_facts WHERE case_id = ?', d.id).n, 1);
});

test('the file is ready only when everything is in and the payment is verified', () => {
  const all = svc.docs.map((x, i) => i);
  const c = mkCase('Me despidieron ayer sin motivo después de 8 años, ganaba 45,000 pesos mensuales', { client_phone: '8095550100', quote_amount: 1000, quote_accepted_at: 'x', payment_status: 'reported' });
  let f = file.prepare(c, svc, list(all));
  assert.equal(f.gathered, true);               // the client has brought everything
  assert.equal(f.ready, false);                 // the receipt is still the lawyer's to verify
  assert.equal(f.missing.length, 1); assert.equal(f.missing[0].kind, 'check');
  c.payment_status = 'paid';
  f = file.prepare(c, svc, list(all));
  assert.equal(f.ready, true); assert.equal(f.pct, 100);
});
