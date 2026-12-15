// Leo's job on a case: gather everything the lawyer needs (the facts, the documents, the payment) and hand over
// a prepared file. This module works out, for one case, what is in and what is still missing. The client page
// shows it as Leo's list of things to bring; the lawyer's page shows it as the file Leo prepared.
//
// Leo does not judge the case and never decides anything legal: he only collects and orders. The facts come
// from what the client wrote (read with the same rules Leo uses in the browser, public/js/leo-mind.js) and
// from the answers the client gives to Leo's questions (table case_facts).
const fs = require('node:fs');
const path = require('node:path');
const Mind = require('../public/js/leo-mind');
const { all, run, now } = require('./db');

const b = (es, en) => ({ es, en });
// Leo's questions are written once, in public/js/leo.js, and read from there so both places always agree.
const QUESTIONS = {};
fs.readFileSync(path.join(__dirname, '../public/js/leo.js'), 'utf8')
  .replace(/q_([a-z]+)_([a-z]+): \{ any: T\(\['((?:[^'\\]|\\.)+)'\], \['((?:[^'\\]|\\.)+)'\]\)/g, (m, topic, fact, es, en) => { (QUESTIONS[topic] = QUESTIONS[topic] || {})[fact] = b(es.replace(/\\'/g, "'"), en.replace(/\\'/g, "'")); return m; });

const LABEL = {
  tiempo: b('Tiempo', 'Length of time'), salario: b('Salario mensual', 'Monthly salary'), fecha: b('Fecha', 'Date'), motivo: b('Motivo que le dieron', 'Reason given'),
  contrato: b('Contrato', 'Contract'), monto: b('Monto', 'Amount'), hijos: b('Hijos menores', 'Children under 18'), acuerdo: b('¿Hay acuerdo?', 'Agreement?'),
  testamento: b('Testamento', 'Will'), bienes: b('Bienes', 'Assets'), herederos: b('Herederos', 'Heirs'), documento: b('Prueba de la deuda', 'Proof of the debt'),
  acta: b('Acta o denuncia', 'Police report'), seguro: b('Seguro', 'Insurance'), titulo: b('Título', 'Title'), donde: b('Ubicación', 'Location'),
  actividad: b('Actividad del negocio', 'Business activity'), socios: b('Socios', 'Partners'), nacionalidad: b('Nacionalidad', 'Nationality'), estatus: b('Estatus migratorio', 'Immigration status'),
};
const TOPIC = { trabajo: b('Trabajo', 'Work'), alquiler: b('Alquiler', 'Rental'), familia: b('Familia', 'Family'), herencia: b('Herencia', 'Inheritance'), deuda: b('Deuda', 'Debt'), accidente: b('Accidente', 'Accident'), inmueble: b('Inmueble', 'Property'), empresa: b('Empresa', 'Company'), migracion: b('Migración', 'Immigration'), violencia: b('Violencia', 'Violence') };
// When the client's words do not show the kind of matter, the service's area does.
const AREA_TOPIC = { trabajo: 'trabajo', familia: 'familia', migracion: 'migracion', formar: 'empresa', inmobiliario: 'inmueble', patrimonio: 'herencia' };
const FACTS = { trabajo: ['tiempo', 'salario', 'fecha', 'motivo'], alquiler: ['contrato', 'tiempo', 'monto'], familia: ['hijos', 'acuerdo', 'tiempo'], herencia: ['testamento', 'bienes', 'herederos'], deuda: ['monto', 'documento', 'tiempo'], accidente: ['fecha', 'acta', 'seguro'], inmueble: ['titulo', 'monto', 'donde'], empresa: ['actividad', 'socios'], migracion: ['nacionalidad', 'estatus'] };

const answersFor = (caseId) => { const out = {}; all('SELECT key, value FROM case_facts WHERE case_id = ?', caseId).forEach((r) => { out[r.key] = r.value; }); return out; };

function saveAnswer(c, key, value) {
  const v = String(value || '').replace(/\s+/g, ' ').trim().slice(0, 400);
  if (!v || !LABEL[key]) return false;
  run(`INSERT INTO case_facts (case_id, key, value, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(case_id, key) DO UPDATE SET value = excluded.value, created_at = excluded.created_at`, c.id, key, v, now());
  return true;
}

// What the words themselves give for a fact, when they give it: "8 años", "RD$45,000", a date.
function fromStory(fact, v) {
  const money = v.money ? (v.money.cur === 'USD' ? 'US$' : 'RD$') + String(v.money.n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : null;
  const span = v.span ? { es: `${v.span.n} ${{ y: 'año', m: 'mes', w: 'semana', d: 'día' }[v.span.unit]}${v.span.n === 1 ? '' : v.span.unit === 'm' ? 'es' : 's'}`, en: `${v.span.n} ${{ y: 'year', m: 'month', w: 'week', d: 'day' }[v.span.unit]}${v.span.n === 1 ? '' : 's'}` } : null;
  const date = v.date ? v.date.split('-').reverse().join('/') : null;
  if (fact === 'tiempo') return span;
  if (fact === 'salario' || fact === 'monto') return money ? b(money, money) : null;
  if (fact === 'fecha') return date ? b(date, date) : null;
  return null;
}

function prepare(c, service, checklist) {
  const answers = answersFor(c.id);
  const at = Date.parse(c.created_at) || Date.now();
  const u = Mind.understand(c.description, null, at);
  const topic = u.topic || AREA_TOPIC[service && service.area] || null;
  const facts = (FACTS[topic] || []).map((key) => {
    const told = u.topic === topic && u.known.indexOf(key) >= 0;
    const value = answers[key] ? b(answers[key], answers[key]) : told ? fromStory(key, u.values) : null;
    return { key, label: LABEL[key], q: (QUESTIONS[topic] || {})[key] || LABEL[key], done: Boolean(answers[key] || told), value, from: answers[key] ? 'answer' : told ? 'story' : null };
  });
  // A way to reach the client is part of the file too.
  const contact = { key: 'telefono', label: b('Teléfono de contacto', 'Contact phone'), done: Boolean(c.client_phone), value: c.client_phone ? b(c.client_phone, c.client_phone) : null };
  const info = { topic, topicName: topic ? TOPIC[topic] : null, facts, contact, done: facts.filter((f) => f.done).length + (contact.done ? 1 : 0), total: facts.length + 1 };
  const docs = { items: checklist, done: checklist.filter((x) => x.files.length).length, total: checklist.length };
  const payState = c.payment_status === 'paid' ? 'paid' : c.payment_status === 'reported' ? 'reported' : c.quote_accepted_at ? 'due' : c.quote_amount ? 'hire' : 'price';
  const pay = { state: payState, done: payState === 'paid', inHand: payState === 'paid' || payState === 'reported' };
  // What Leo still has to bring, in the order he asks for it
  const missing = [];
  facts.filter((f) => !f.done).forEach((f) => missing.push({ kind: 'info', label: f.label }));
  if (!contact.done) missing.push({ kind: 'info', label: contact.label });
  checklist.filter((x) => !x.files.length).forEach((x) => missing.push({ kind: 'doc', label: x.label }));
  if (payState === 'hire') missing.push({ kind: 'pay', label: b('Que el cliente contrate', 'Client to hire') });
  if (payState === 'due') missing.push({ kind: 'pay', label: b('Pago', 'Payment') });
  if (payState === 'reported') missing.push({ kind: 'check', label: b('Verificar el comprobante de pago (le toca a usted)', 'Verify the payment receipt (yours to do)') });
  if (payState === 'price') missing.push({ kind: 'check', label: b('Fijar el precio del caso (le toca a usted)', 'Set the price for the case (yours to do)') });
  const total = info.total + docs.total + 1, got = info.done + docs.done + (pay.done ? 1 : pay.inHand ? 0.5 : 0);
  const clientLeft = missing.filter((m) => m.kind !== 'check').length;
  return {
    info, docs, pay, missing, clientLeft,
    pct: Math.round((got / total) * 100),
    ready: missing.length === 0,                     // everything in and the payment verified
    gathered: clientLeft === 0,                      // the client has brought everything; the rest is the lawyer's
    summary: { es: Mind.describe(Object.assign({}, u, { topic: u.topic }), false), en: Mind.describe(u, true) },
    calculator: Mind.calculator(u),
    deadline: u.deadline,
  };
}

module.exports = { prepare, saveAnswer, QUESTIONS, LABEL };
