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
// Written today (Santo Domingo noon): "mañana" in a story stays ahead whatever day the tests run
const WRITTEN = new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 10) + 'T16:00:00.000Z';
const mkCase = (description, extra = {}) => {
  run(`INSERT OR IGNORE INTO users (id, email, password_hash, name, created_at) VALUES (1, 'c@test.local', 'x', 'Ana', ?)`, now());
  run(`INSERT INTO cases (user_id, service_id, description, created_at, updated_at) VALUES (1, ?, ?, ?, ?)`, svc.id, description, WRITTEN, now());
  return Object.assign({ id: get('SELECT MAX(id) AS id FROM cases').id, description, created_at: WRITTEN, payment_status: 'none', client_phone: null }, extra);
};
const list = (got = []) => svc.docs.map((label, i) => ({ i, label, files: got.includes(i) ? [{}] : [] }));

test('leo knows what a new case still needs: facts, documents, payment', () => {
  const c = mkCase('Me despidieron de la empresa');
  const f = file.prepare(c, svc, list());
  assert.equal(f.info.topic, 'trabajo');
  assert.deepEqual(f.info.facts.map((x) => x.done), [false, false, false, false]);
  assert.match(f.info.facts[0].q.es, /Qué día terminó/);      // the end date first: the time limit runs from it                     // his own question, read from leo.js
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
  assert.equal(file.saveAnswer(d, 'tiempo', '  tres   años ', svc).ok, true);
  assert.equal(file.saveAnswer(d, 'tiempo', '', svc).ok, false);
  assert.equal(file.saveAnswer(d, 'no-such-fact', 'x', svc).ok, false);
  f = file.prepare(d, svc, list());
  const t = f.info.facts.find((x) => x.key === 'tiempo');
  assert.equal(t.done, true); assert.equal(t.value.es, '3 años'); assert.equal(t.from, 'answer');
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

test('leo asks for one thing at a time: hiring first, then his questions and documents, and payment only when the rest is in', () => {
  const c = mkCase('Me despidieron de la empresa', { client_phone: '8095550100', client_email: 'c@test.local', ref: 'T-1' });
  assert.equal(file.prepare(c, svc, list()).step.kind, 'ask');            // no price yet: he uses the time to ask
  c.quote_amount = 1000;
  assert.equal(file.prepare(c, svc, list()).step.kind, 'hire');
  c.quote_accepted_at = 'x';
  assert.equal(file.prepare(c, svc, list()).step.kind, 'ask');
  ['tiempo', 'salario', 'fecha', 'motivo'].forEach((k) => file.saveAnswer(c, k, 'no sé'));
  const f = file.prepare(c, svc, list());
  assert.equal(f.step.kind, 'doc'); assert.equal(f.step.item.i, 0);
  assert.equal(file.prepare(c, svc, list(svc.docs.map((x, i) => i))).step.kind, 'pay');   // everything in: now the payment
  c.payment_status = 'reported';
  assert.equal(file.prepare(c, svc, list(svc.docs.map((x, i) => i))).step.kind, 'wait');
});

test('"no lo tengo" settles a document for leo and flags it for the lawyer', () => {
  const c = mkCase('Me despidieron ayer sin motivo después de 8 años, ganaba 45,000 pesos mensuales', { client_phone: '8095550100', client_email: 'c@test.local', ref: 'T-2', quote_amount: 1, quote_accepted_at: 'x', payment_status: 'paid' });
  const rest = svc.docs.map((x, i) => i).slice(1);
  assert.equal(file.prepare(c, svc, list(rest)).clientLeft, 1);
  assert.equal(file.skipDocument(c, svc, 99, 'x'), false);
  assert.equal(file.skipDocument(c, svc, 0, 'La perdí en una mudanza'), true);
  const f = file.prepare(c, svc, list(rest));
  assert.equal(f.clientLeft, 0); assert.equal(f.gathered, true);
  assert.equal(f.docs.skipped[0].skipped, 'La perdí en una mudanza');
  assert.equal(f.step.kind, 'wait');
});

test('the lawyer is told once when the file is complete, and reminders are not repeated within a day', () => {
  process.env.NODE_ENV = 'test';
  const c = mkCase('Me despidieron de la empresa', { client_phone: '8095550100', client_email: 'c@test.local', ref: 'T-3' });
  let f = file.prepare(c, svc, list());
  assert.equal(file.announce(c, f), false);                               // not complete: nothing sent
  assert.equal(file.remind(c, f), 'sent');
  assert.equal(file.remind(c, file.prepare(c, svc, list())), 'recent');
  ['tiempo', 'salario', 'fecha', 'motivo'].forEach((k) => file.saveAnswer(c, k, 'x', svc, true));
  Object.assign(c, { quote_amount: 1, quote_accepted_at: 'x', payment_status: 'reported' });
  f = file.prepare(c, svc, list(svc.docs.map((x, i) => i)));
  assert.equal(file.announce(c, f), true);
  assert.equal(file.announce(c, f), false);                               // only once
  assert.equal(file.remind(c, f), 'nothing');
});

test('the chosen service decides Leo questions: a trade name never gets asked about a house price', () => {
  const tn = services.byId['nombre-comercial'];
  const c = mkCase('Compré una casa y quiero registrar el nombre comercial de mi negocio');
  const f = file.prepare(c, tn, tn.docs.map((label, i) => ({ i, label, files: [] })));
  assert.equal(f.info.topic, 'empresa');
  assert.deepEqual(f.info.facts.map((x) => x.key), ['actividad', 'socios']);
  assert.ok(!f.info.facts.some((x) => /precio|price/i.test(x.q.es + x.q.en)));
});

test('leo reads an answer: asks again when a figure is missing, keeps "no sé", and files what else it settles', () => {
  const c = mkCase('Me despidieron de la empresa', { client_phone: '8095550100' });
  let out = file.saveAnswer(c, 'salario', 'bastante poco', svc);
  assert.equal(out.ok, false); assert.equal(out.retry, 'money'); assert.match(out.hint.es, /RD\$25,000/);
  assert.equal(get('SELECT COUNT(*) AS n FROM case_facts WHERE case_id = ?', c.id).n, 0);
  assert.equal(file.saveAnswer(c, 'salario', 'bastante poco', svc, true).ok, true);      // the second time it is filed as written
  out = file.saveAnswer(c, 'tiempo', '8 años, y ganaba 30 mil al mes', svc);
  assert.equal(out.ok, true);
  assert.deepEqual(out.extra, []);                                                        // salary already answered: not overwritten
  const d = mkCase('Me despidieron de la empresa', { client_phone: '8095550100' });
  out = file.saveAnswer(d, 'tiempo', '8 años, y ganaba 30 mil al mes', svc);
  assert.deepEqual(out.extra.map((x) => [x.key, x.value]), [['salario', 'RD$30,000']]);
  const f = file.prepare(d, svc, list());
  assert.equal(f.step.fact.key, 'fecha');                                                 // he does not ask the salary again
  assert.equal(file.saveAnswer(d, 'fecha', 'no sé', svc).value, 'No lo sabe (no sé)');
});

test('every kind of service gets its first questions, and the story already answers some', () => {
  const claim = services.byId['banco-reclamo'];
  const c = mkCase('El banco me cobró RD$12,000 de más y tengo los mensajes del gerente');
  const f = file.prepare(c, claim, claim.docs.map((label, i) => ({ i, label, files: [] })));
  assert.equal(f.info.topic, 'reclamos');
  assert.deepEqual(f.info.facts.map((x) => [x.key, x.done]), [['contraparte', true], ['fecha', false], ['monto', true], ['pruebas', true]]);
  assert.equal(f.info.facts.find((x) => x.key === 'monto').value.es, 'RD$12,000');
  assert.equal(f.step.fact.key, 'fecha');
  const deal = services.byId['contrato'];
  const k = mkCase('Necesito un contrato');
  assert.equal(file.prepare(k, deal, []).info.topic, 'contratos');
  assert.match(file.prepare(k, deal, []).step.fact.q.es, /Entre quiénes/);
});

test('for a dismissal leo works out the time limit to claim from the end date', () => {
  const c = mkCase('Me despidieron de la empresa', { client_phone: '8095550100' });
  file.saveAnswer(c, 'fecha', '1 de diciembre de 2026', svc);
  const f = file.prepare(c, svc, list());
  assert.equal(f.claim.from, '2026-12-01');
  assert.equal(f.claim.end, '2027-02-02');
  assert.match(f.claim.art.es, /702/);
});

test('leo builds a picture of the case from the words: who, where, sums with their purpose, and a timeline', () => {
  const Mind = require('../public/js/leo-mind');
  const now = Date.parse('2026-12-15T12:00:00');
  const w = Mind.worldOf('Trabajé 8 años en la empresa Ferretería Ochoa SRL en Santiago, ganaba RD$35,000 al mes. Me despidieron el 1 de diciembre y tengo una audiencia el 20 de enero.', now);
  assert.deepEqual(w.people, ['employer']);
  assert.deepEqual(w.orgs, ['Ferretería Ochoa SRL']);
  assert.deepEqual(w.places, ['santiago']);
  assert.deepEqual(w.amounts, [{ n: 35000, cur: 'DOP', what: 'salario' }]);
  assert.deepEqual(w.events.map((e) => [e.date, e.what, e.future]), [['2026-12-01', 'despido', false], ['2027-01-20', 'audiencia', true]]);
  const r = Mind.worldOf('Mi casero me quiere desalojar, pago 15 mil de alquiler y le di un depósito de 30,000 pesos. El alguacil vino ayer. Tengo dos hijos.', now);
  assert.deepEqual(r.amounts.map((a) => a.what), ['alquiler', 'deposito']);
  assert.equal(r.children, 2);
  assert.deepEqual(r.events.map((e) => [e.date, e.what]), [['2026-12-14', 'notificacion']]);
  assert.equal(Mind.worldOf('Me demandaron y la audiencia es mañana', now).ahead[0].date, '2026-12-16');
});

test('leo flags for the lawyer what the story and the answers disagree on, a near hearing, and a service that does not fit', () => {
  const c = mkCase('Trabajé 8 años y ganaba 35 mil. Tengo audiencia mañana.', { client_phone: '8095550100' });
  file.saveAnswer(c, 'tiempo', '3 años', svc);
  const f = file.prepare(c, svc, list());
  assert.deepEqual(f.world.conflicts.map((x) => [x.key, x.story, x.answer]), [['tiempo', '8 años', '3 años']]);
  assert.equal(f.world.urgent.what, 'audiencia');
  const rent = mkCase('Mi casero no me devuelve el depósito del apartamento');
  assert.equal(file.prepare(rent, svc, list()).world.mismatch.story.es, 'Alquiler');
});

test('leo checks uploads and the amount the client says they paid', () => {
  const tmp = path.join(os.tmpdir(), 'leo-up-' + Date.now());
  fs.writeFileSync(tmp, 'same-bytes');
  const c = mkCase('Me despidieron, tengo los mensajes de WhatsApp y la carta', { client_phone: '8095550100' });
  let seen = file.checkUpload(c, { path: tmp, mimetype: 'image/jpeg', size: 9000 });
  assert.equal(seen.dup, null); assert.equal(seen.small, true);
  const hash = require('node:crypto').createHash('sha256').update('same-bytes').digest('hex');
  run(`INSERT INTO documents (case_id, uploader_id, original_name, stored_name, mime, size, created_at, sha256) VALUES (?, 1, 'cedula.jpg', 'x', 'image/jpeg', 9000, ?, ?)`, c.id, now(), hash);
  seen = file.checkUpload(c, { path: tmp, mimetype: 'application/pdf', size: 90000 });
  assert.equal(seen.dup.original_name, 'cedula.jpg'); assert.equal(seen.small, false);
  assert.deepEqual(file.prepare(c, svc, list()).evidence.map((e) => e.key), ['chat', 'carta']);

  Object.assign(c, { quote_amount: 40000, quote_currency: 'DOP', quote_accepted_at: 'x', pay_split: 1, payment_status: 'reported' });
  assert.equal(file.reportPaid(c, 'no sé').ok, false);
  const out = file.reportPaid(c, 'RD$15,000');
  assert.equal(out.due, 20000); assert.equal(out.short, 5000);
  assert.equal(file.prepare(c, svc, list()).pay.told.n, 15000);
});

test('a short message that answers the question Leo is waiting on is filed in the case', () => {
  const c = mkCase('Me despidieron de la empresa', { quote_amount: 40000, quote_accepted_at: now(), quote_currency: 'DOP' });
  let f = file.prepare(c, svc, list());
  assert.equal(f.step.fact.key, 'fecha');
  assert.equal(file.fileFromMessage(c, f, svc, '¿Cuánto tarda el caso?'), null);      // a question is not an answer
  assert.equal(file.fileFromMessage(c, f, svc, 'Gracias'), null);                    // nothing that reads as a date
  const got = file.fileFromMessage(c, f, svc, 'fue el 3 de noviembre');
  assert.equal(got.key, 'fecha');
  f = file.prepare(c, svc, list());
  assert.notEqual(f.step.fact.key, 'fecha');                                         // and Leo does not ask it again
  assert.equal(file.fileFromMessage(c, f, svc, 'Me despidió el gerente porque sí, sin carta ni nada'), null);  // a reason is not read from free text
});

test('Leo follows up on his own with a quiet client, spaced out and only a few times', () => {
  const { outbox } = require('../src/notify');
  run(`INSERT OR IGNORE INTO users (id, email, password_hash, name, created_at) VALUES (2, 'quiet@test.local', 'x', 'Luis', ?)`, now());
  const t0 = Date.parse('2026-12-01T14:00:00.000Z'), day = 864e5;
  run(`INSERT INTO cases (user_id, service_id, description, created_at, updated_at, quote_amount, quote_currency, quote_accepted_at) VALUES (2, ?, 'Me despidieron', ?, ?, 40000, 'DOP', ?)`, svc.id, new Date(t0).toISOString(), now(), new Date(t0).toISOString());
  const c = require('../src/cases').loadCase(get('SELECT MAX(id) AS id FROM cases').id);
  const f = () => file.prepare(c, svc, list());
  const mails = () => outbox.filter((m) => m.to === 'quiet@test.local').length;
  assert.equal(file.autoRemind(c, f(), t0 + 2 * day), 'wait');                       // not before three quiet days
  assert.equal(file.autoRemind(c, f(), t0 + 3.1 * day), 'sent');
  assert.equal(mails(), 1);
  assert.doesNotMatch(outbox[outbox.length - 1].text, /despid/i);                    // no case details in the email
  assert.equal(file.autoRemind(c, f(), t0 + 5 * day), 'wait');                       // spaced out
  assert.equal(file.autoRemind(c, f(), t0 + 7.2 * day), 'sent');
  assert.equal(file.autoRemind(c, f(), t0 + 11.3 * day), 'sent');
  assert.equal(file.autoRemind(c, f(), t0 + 20 * day), 'max');                       // three times at most
  assert.equal(mails(), 3);
  const fresh = mkCase('Me despidieron', { status: 'received' });                    // not hired yet: no follow-ups
  assert.equal(file.autoRemind(fresh, file.prepare(fresh, svc, list()), Date.now() + 10 * day), 'no');
});

test('a case sent but not hired gets at most two calm notices, and none once the client comes back', () => {
  const { outbox } = require('../src/notify');
  run(`INSERT OR IGNORE INTO users (id, email, password_hash, name, created_at) VALUES (3, 'undecided@test.local', 'x', 'Rosa', ?)`, now());
  const t0 = Date.parse('2026-12-01T14:00:00.000Z'), day = 864e5;
  const mk = () => {
    run(`INSERT INTO cases (user_id, service_id, description, created_at, updated_at, quote_amount, quote_currency, status, ref) VALUES (3, ?, 'Me despidieron', ?, ?, 40000, 'DOP', 'quoted', 'JR-2026-9' || abs(random() % 1000))`, svc.id, new Date(t0).toISOString(), now());
    return require('../src/cases').loadCase(get('SELECT MAX(id) AS id FROM cases').id);
  };
  const mails = () => outbox.filter((m) => m.to === 'undecided@test.local').length;
  const c = mk(), f = () => file.prepare(c, svc, list()), before = mails();
  assert.equal(file.autoRemind(c, f(), t0 + 1 * day), 'wait');
  assert.equal(file.autoRemind(c, f(), t0 + 2.1 * day), 'sent');
  assert.doesNotMatch(outbox[outbox.length - 1].text, /despid|40,000|RD\$/i);       // no details, no amounts
  assert.equal(file.autoRemind(c, f(), t0 + 5 * day), 'wait');
  assert.equal(file.autoRemind(c, f(), t0 + 7.2 * day), 'sent');
  assert.equal(file.autoRemind(c, f(), t0 + 30 * day), 'max');
  assert.equal(mails() - before, 2);
  // the client wrote after the first notice: no second one
  const d = mk();
  assert.equal(file.autoRemind(d, file.prepare(d, svc, list()), t0 + 2.1 * day), 'sent');
  run(`INSERT INTO case_facts (case_id, key, value, created_at) VALUES (?, 'fecha', 'x', ?)`, d.id, new Date(t0 + 3 * day).toISOString());
  assert.equal(file.autoRemind(d, file.prepare(d, svc, list()), t0 + 9 * day), 'back');
});
