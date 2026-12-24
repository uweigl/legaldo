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

const b = (es, en, de) => (de ? { es, en, de } : { es, en });
// Leo's questions are written once, in public/js/leo.js, and read from there so both places always agree.
const QUESTIONS = {};
fs.readFileSync(path.join(__dirname, '../public/js/leo.js'), 'utf8')
  .replace(/q_([a-z]+)_([a-z]+): \{ any: T\(\['((?:[^'\\]|\\.)+)'\], \['((?:[^'\\]|\\.)+)'\](?:, \['((?:[^'\\]|\\.)+)'\])?\)/g, (m, topic, fact, es, en, de) => { const un = (s) => s && s.replace(/\\'/g, "'"); (QUESTIONS[topic] = QUESTIONS[topic] || {})[fact] = b(un(es), un(en), un(de)); return m; });

const LABEL = { __proto__: null,
  tiempo: b('Tiempo', 'Length of time', 'Dauer'), salario: b('Salario mensual', 'Monthly salary', 'Monatsgehalt'), fecha: b('Fecha', 'Date', 'Datum'), motivo: b('Motivo que le dieron', 'Reason given', 'Genannter Grund'),
  contrato: b('Contrato', 'Contract', 'Vertrag'), monto: b('Monto', 'Amount', 'Betrag'), hijos: b('Hijos menores', 'Children under 18', 'Kinder unter 18'), acuerdo: b('¿Hay acuerdo?', 'Agreement?', 'Einigung?'),
  testamento: b('Testamento', 'Will', 'Testament'), bienes: b('Bienes', 'Assets', 'Vermögen'), herederos: b('Herederos', 'Heirs', 'Erben'), documento: b('Prueba de la deuda', 'Proof of the debt', 'Nachweis der Schuld'),
  acta: b('Acta o denuncia', 'Police report', 'Polizeibericht oder Anzeige'), seguro: b('Seguro', 'Insurance', 'Versicherung'), titulo: b('Título', 'Title', 'Eigentumstitel'), donde: b('Ubicación', 'Location', 'Lage'),
  actividad: b('Actividad del negocio', 'Business activity', 'Geschäftstätigkeit'), socios: b('Socios', 'Partners', 'Gesellschafter'), nacionalidad: b('Nacionalidad', 'Nationality', 'Staatsangehörigkeit'), estatus: b('Estatus migratorio', 'Immigration status', 'Aufenthaltsstatus'),
  partes: b('Partes', 'Parties', 'Parteien'), objeto: b('De qué trata', 'What it is about', 'Worum es geht'), plazo: b('Para cuándo', 'Needed by', 'Benötigt bis'), contraparte: b('La otra parte', 'The other party', 'Die Gegenseite'),
  pruebas: b('Pruebas que tiene', 'Evidence on hand', 'Vorhandene Beweise'), nombre: b('Nombre', 'Name', 'Name'), uso: b('¿Ya se usa?', 'Already in use?', 'Bereits in Gebrauch?'), pais: b('País', 'Country', 'Land'),
  documento: b('Documento', 'Document', 'Dokument'), empresa: b('Empresa', 'Company', 'Unternehmen'),
};
const TOPIC = { contratos: b('Contrato', 'Contract', 'Vertrag'), reclamos: b('Reclamo', 'Claim', 'Forderung'), pi: b('Propiedad intelectual', 'Intellectual property', 'Geistiges Eigentum'), exterior: b('Trámite desde el exterior', 'Matter from abroad', 'Angelegenheit aus dem Ausland'), inversion: b('Inversión', 'Investment', 'Investition'), operar: b('Empresa en marcha', 'Running company', 'Laufendes Unternehmen'), trabajo: b('Trabajo', 'Work', 'Arbeit'), alquiler: b('Alquiler', 'Rental', 'Miete'), familia: b('Familia', 'Family', 'Familie'), herencia: b('Herencia', 'Inheritance', 'Erbschaft'), deuda: b('Deuda', 'Debt', 'Schuld'), accidente: b('Accidente', 'Accident', 'Unfall'), inmueble: b('Inmueble', 'Property', 'Immobilie'), empresa: b('Empresa', 'Company', 'Unternehmen'), migracion: b('Migración', 'Immigration', 'Einwanderung'), violencia: b('Violencia', 'Violence', 'Gewalt') };
// The service the client chose decides the kind of matter when its area says it; the client's words only decide
// for areas that cover many kinds (claims, contracts...). Otherwise a trade name could get questions about a house sale.
const AREA_TOPIC = { trabajo: 'trabajo', familia: 'familia', migracion: 'migracion', formar: 'empresa', inmobiliario: 'inmueble', patrimonio: 'herencia' };
// Planning, powers and gifts sit in the same area as inheritances but nobody has died: those cases get no
// inheritance questions ("¿Dejó testamento?" on a power of attorney confuses the client).
const LIVING = new Set(['poder', 'testamento', 'plan-patrimonial', 'voluntad-anticipada', 'fideicomiso', 'donacion', 'planificacion-mayores', 'fideicomiso-testamentario', 'revocacion-donacion', 'beneficiarios', 'revocacion-poder', 'abuso-poder', 'fideicomiso-reclamo', 'legado-benefico', 'declaracion-patrimonio-funcionario', 'tutor-para-hijos', 'renta-vitalicia']);
const areaTopic = (service) => service && !LIVING.has(service.id) ? AREA_TOPIC[service.area] || null : null;
// Areas that cover many kinds of matter: the client's words decide when they clearly name one (a debt, an
// accident, a rental); otherwise Leo asks the first questions any lawyer in that area asks.
const AREA_INTAKE = { contratos: 'contratos', reclamos: 'reclamos', pi: 'pi', exterior: 'exterior', inversion: 'inversion', operar: 'operar' };
// Facts whose answer is a figure or a date, so Leo can read it and say back what he understood.
const RETRY = {
  money: b('Nos sirve una cifra, aunque sea aproximada. Por ejemplo: «RD$25,000» o «unos 40 mil pesos». Si no la sabe, escriba «no sé».', 'A figure helps us, even a rough one. For example: “RD$25,000” or “about 40 thousand pesos”. If you do not know, write “I do not know”.', 'Eine Zahl hilft uns, auch eine ungefähre. Zum Beispiel: „RD$25,000“ oder „etwa 40.000 Pesos“. Wenn Sie es nicht wissen, schreiben Sie „Weiß ich nicht“.'),
  span: b('¿Cuánto tiempo fue? Por ejemplo: «3 años», «8 meses» o «desde 2019».', 'How long was it? For example: “3 years”, “8 months” or “since 2019”.', 'Wie lange war es? Zum Beispiel: „3 Jahre“, „8 Monate“ oder „seit 2019“.'),
  unit: b('¿Años, meses o semanas? Por ejemplo: «3 años».', 'Years, months or weeks? For example: “3 years”.', 'Jahre, Monate oder Wochen? Zum Beispiel: „3 Jahre“.'),
  date: b('¿Qué fecha fue? Por ejemplo: «3 de noviembre», «15/10/2026» o «hace dos semanas». Si no la recuerda exacta, el mes basta.', 'What date was it? For example: “3 November”, “15/10/2026” or “two weeks ago”. If you do not remember exactly, the month is enough.', 'An welchem Datum war es? Zum Beispiel: „3. November“, „15.10.2026“ oder „vor zwei Wochen“. Wenn Sie es nicht genau wissen, genügt der Monat.'),
};
const FACTS = (topic) => Mind.factsOf(topic);

// Besides answers to facts, the same table keeps: "doc:<n>" = the client says they do not have that document
// (with their note), "_gathered" = the lawyer was told the file is complete, "_reminded" = last reminder sent.
const answersFor = (caseId) => { const out = {}; all('SELECT key, value FROM case_facts WHERE case_id = ?', caseId).forEach((r) => { out[r.key] = r.value; }); return out; };

// Leo reads the answer before he files it. Returns { ok } when filed (with `extra`: other questions the same
// answer settled), or { retry, hint } when a figure or a date was asked and none came; `force` files it as written.
function saveAnswer(c, key, value, service, force) {
  const v = String(value || '').replace(/\s+/g, ' ').trim().slice(0, 400);
  if (!v || !LABEL[key]) return { ok: false };
  const topic = topicFor(c, service);
  const read = Mind.readAnswer(topic, key, v);
  if (read.retry && !force) return { ok: false, retry: read.retry, hint: RETRY[read.retry] || null, value: v };
  const store = (k, val) => run(`INSERT INTO case_facts (case_id, key, value, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(case_id, key) DO UPDATE SET value = excluded.value, created_at = excluded.created_at`, c.id, k, String(val).slice(0, 400), now());
  store(key, read.retry ? v : read.value.slice(0, 400));
  // A later question the same answer already settles is filed too, unless the client answered it already.
  const have = answersFor(c.id), extra = [];
  Object.keys(read.extra).forEach((k) => { if (LABEL[k] && !have[k]) { store(k, read.extra[k]); extra.push({ key: k, label: LABEL[k], value: read.extra[k] }); } });
  return { ok: true, value: read.value, extra };
}

// The kind of matter for a case: the service area decides when it names one; the client's words decide when
// the area covers many kinds and the words clearly name one; otherwise the area's own first questions.
function topicFor(c, service) {
  const area = service && service.area;
  if (areaTopic(service)) return areaTopic(service);
  if (service && LIVING.has(service.id)) return null;
  const u = Mind.understand(c.description || '', null);
  // "Cobrar" alone is too broad to call a matter a debt; the service name has to say it too.
  const clear = u.topic && u.topic !== 'violencia' && Mind.factsOf(u.topic).length && (u.topic !== 'deuda' || /deuda|cobro|pagare|prestamo|cheque/.test((service && service.id) || ''));
  if (clear) return u.topic;
  return AREA_INTAKE[area] || u.topic || null;
}

// What the words themselves give for a fact, when they give it: "8 años", "RD$45,000", a date.
function fromStory(fact, v) {
  const money = v.money ? (v.money.cur === 'USD' ? 'US$' : 'RD$') + String(v.money.n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : null;
  const span = v.span ? { es: `${v.span.n} ${{ y: 'año', m: 'mes', w: 'semana', d: 'día' }[v.span.unit]}${v.span.n === 1 ? '' : v.span.unit === 'm' ? 'es' : 's'}`, en: `${v.span.n} ${{ y: 'year', m: 'month', w: 'week', d: 'day' }[v.span.unit]}${v.span.n === 1 ? '' : 's'}`, de: `${v.span.n} ${(v.span.n === 1 ? { y: 'Jahr', m: 'Monat', w: 'Woche', d: 'Tag' } : { y: 'Jahre', m: 'Monate', w: 'Wochen', d: 'Tage' })[v.span.unit]}` } : null;
  const date = v.date ? v.date.split('-').reverse().join('/') : null;
  if (fact === 'tiempo') return span;
  if (fact === 'salario' || fact === 'monto') return money ? b(money, money) : null;
  if (fact === 'fecha' || fact === 'plazo') return date ? b(date, date) : null;
  return null;
}

function prepare(c, service, checklist) {
  const answers = answersFor(c.id);
  const at = Date.parse(c.created_at) || Date.now();
  const u = Mind.understand(c.description, null, at);
  const topic = topicFor(c, service);
  // The story read against this case's own questions, so Leo never asks what the client already wrote.
  const as = Mind.understandAs(c.description || '', topic, null, at);
  const facts = FACTS(topic).map((key) => {
    const told = as.known.indexOf(key) >= 0;
    const value = answers[key] ? b(answers[key], answers[key]) : told ? fromStory(key, as.values) : null;
    return { key, options: require('../public/js/leo-options').facts(topic, key), label: LABEL[key], q: (QUESTIONS[topic] || {})[key] || LABEL[key], done: Boolean(answers[key] || told), value, from: answers[key] ? 'answer' : told ? 'story' : null };
  });
  // A way to reach the client is part of the file too.
  const contact = { key: 'telefono', label: b('Teléfono de contacto', 'Contact phone', 'Telefon für Rückfragen'), done: Boolean(c.client_phone), value: c.client_phone ? b(c.client_phone, c.client_phone) : null };
  const info = { topic, topicName: topic ? TOPIC[topic] : null, facts, contact, done: facts.filter((f) => f.done).length + (contact.done ? 1 : 0), total: facts.length + 1 };
  // A document the client says they do not have is settled for Leo (he stops asking) and flagged for the lawyer.
  const items = checklist.map((x) => Object.assign({}, x, { skipped: !x.files.length && answers['doc:' + x.i] ? answers['doc:' + x.i] : null }));
  const docs = { items, done: items.filter((x) => x.files.length).length, settled: items.filter((x) => x.files.length || x.skipped).length, total: items.length, skipped: items.filter((x) => x.skipped) };
  const payState = c.payment_status === 'paid' ? 'paid' : c.payment_status === 'reported' ? 'reported' : c.quote_accepted_at ? 'due' : c.quote_amount ? 'hire' : 'price';
  const plan = require('./pay').plan(c);
  let told = null; try { told = answers._paid_amount ? JSON.parse(answers._paid_amount) : null; } catch (e) { told = null; }
  if (told && told.phase !== plan.phase) told = null;   // said for an earlier payment
  const pay = { state: payState, done: payState === 'paid', inHand: payState === 'paid' || payState === 'reported', split: plan.split, advance: Boolean(plan.advance), deal: Boolean(plan.deal), min: plan.min || null, pct: plan.pct || null, first: plan.first, credit: plan.credit, balance: plan.balance, due: plan.due, told };
  // What Leo still has to bring, in the order he asks for it
  const missing = [];
  facts.filter((f) => !f.done).forEach((f) => missing.push({ kind: 'info', label: f.label }));
  if (!contact.done) missing.push({ kind: 'info', label: contact.label });
  items.filter((x) => !x.files.length && !x.skipped).forEach((x) => missing.push({ kind: 'doc', label: x.label, i: x.i }));
  if (payState === 'hire') missing.push({ kind: 'pay', label: b('Que el cliente contrate', 'Client to hire', 'Beauftragung durch den Mandanten') });
  if (payState === 'due') missing.push({ kind: 'pay', label: plan.split ? b('Pago inicial (50%)', 'Starting payment (50%)', 'Startzahlung (50%)') : plan.advance ? b('Anticipo', 'Advance', 'Vorschuss') : b('Pago', 'Payment', 'Zahlung') });
  if (payState === 'reported') missing.push({ kind: 'check', label: b('Verificar el comprobante de pago (le toca a usted)', 'Verify the payment receipt (yours to do)', 'Zahlungsbeleg prüfen (Ihre Aufgabe)') });
  if (payState === 'price') missing.push({ kind: 'check', label: b('Fijar el precio del caso (le toca a usted)', 'Set the price for the case (yours to do)', 'Preis für den Fall festlegen (Ihre Aufgabe)') });
  const total = info.total + docs.total + 1, got = info.done + docs.settled + (pay.done ? 1 : pay.inHand ? 0.5 : 0);
  // The one thing to do now. Hiring comes first once there is a price; then Leo's questions and the documents;
  // the starting payment is asked for last, when everything else is in and the case is ready to be worked on.
  const ask = facts.find((x) => !x.done), nextDoc = items.find((x) => !x.files.length && !x.skipped);
  const step = payState === 'hire' ? { kind: 'hire' } : ask ? { kind: 'ask', fact: ask } : nextDoc ? { kind: 'doc', item: nextDoc } : !contact.done ? { kind: 'phone' } : payState === 'due' ? { kind: 'pay' } : { kind: 'wait', why: payState };
  const clientLeft = missing.filter((m) => m.kind !== 'check').length;
  return {
    info, docs, pay, missing, clientLeft, step, reminded: answers._reminded || null, autoReminders: Number(answers._auto_reminders || 0),
    pct: Math.round((got / total) * 100),
    ready: missing.length === 0,                     // everything in and the payment verified
    gathered: clientLeft === 0,                      // the client has brought everything; the rest is the lawyer's
    // One line for the lawyer: the kind of matter and every fact Leo has, from the story or from answers.
    summary: ['es', 'en', 'de'].reduce((o, l) => {
      const bits = topic ? [TOPIC[topic][l] || TOPIC[topic].en] : [];
      facts.filter((x) => x.value).forEach((x) => bits.push(`${x.label[l] || x.label.en}: ${x.value[l] || x.value.en}`));
      o[l] = bits.length > 1 || !u.topic ? bits.join(' · ') : Mind.describe(u, l);
      return o;
    }, {}),
    calculator: Mind.calculator(u),
    deadline: u.deadline || as.deadline,
    claim: claimDeadline(topic, service, answers, as, at),
    world: worldFor(c, u, topic, answers, at, service),
    evidence: evidenceIn(c.description || ''),
  };
}

// Leo's picture of the case, for the lawyer: who, where, what happened when and what is coming, the sums and
// what they are for; where the story and the answers disagree; and whether the story fits the service chosen.
// Dates are read as of the day the client wrote; "days" is counted from today.
const todayISO = () => new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 10);
const daysTo = (iso) => Math.round((Date.parse(iso + 'T12:00:00Z') - Date.parse(todayISO() + 'T12:00:00Z')) / 864e5);
function worldFor(c, u, topic, answers, at, service) {
  const w = Mind.worldOf(c.description || '', at);
  w.events.forEach((e) => { e.days = daysTo(e.date); e.future = e.days > 0; e.name = e.what ? b(Mind.EVENT_NAME[e.what][0], Mind.EVENT_NAME[e.what][1], Mind.EVENT_NAME[e.what][2]) : null; });
  const ahead = w.events.filter((e) => e.days >= 0 && (e.what === 'audiencia' || e.what === 'vencimiento' || e.what === 'desalojo' || e.what === 'notificacion' || e.future));
  const urgent = ahead.find((e) => e.days <= 14) || null;
  const real = {};
  Object.keys(answers).forEach((k) => { if (LABEL[k]) real[k] = answers[k]; });
  const conflicts = Mind.conflicts(c.description || '', real, at).map((x) => Object.assign(x, { label: LABEL[x.key] }));
  // The words name a different kind of matter than the service: the lawyer may want to suggest another service.
  const fixed = areaTopic(service);
  const mismatch = fixed && u.topic && u.topic !== 'violencia' && u.topic !== fixed && !Mind.mentions(c.description || '', fixed) && !(fixed === 'empresa' && u.topic === 'inmueble') ? { story: TOPIC[u.topic], service: TOPIC[fixed] } : null;
  return { people: w.people.map((r) => b(Mind.ROLE_NAME[r][0], Mind.ROLE_NAME[r][1], Mind.ROLE_NAME[r][2])), orgs: w.orgs, places: w.places, children: w.children,
    amounts: w.amounts.map((a) => ({ text: (a.cur === 'USD' ? 'US$' : 'RD$') + String(a.n).replace(/\B(?=(\d{3})+(?!\d))/g, ','), what: a.what ? b(Mind.PURPOSE_NAME[a.what][0], Mind.PURPOSE_NAME[a.what][1], Mind.PURPOSE_NAME[a.what][2]) : null })),
    events: w.events,
    ahead, urgent, conflicts, mismatch, safety: u.topic === 'violencia',
    empty: !w.people.length && !w.orgs.length && !w.places.length && w.children === null && !w.amounts.length && !w.events.length };
}

// Proof the client mentions in their story that can be uploaded: Leo asks for it, as optional, once the listed
// documents are in. Witnesses are not a file, so they are left to the lawyer.
const EVIDENCE = [
  ['chat', /\b(whatsapp|mensajes?|chats?|messages?|texts?)\b/, b('los mensajes o chats (capturas de pantalla)', 'the messages or chats (screenshots)', 'die Nachrichten oder Chats (Screenshots)')],
  ['carta', /\b(carta|comunicacion|notificacion|aviso|letter|notice)\b/, b('la carta o notificación que recibió', 'the letter or notice you received', 'das Schreiben oder die Mitteilung, die Sie erhalten haben')],
  ['contrato', /\b(contrato|acuerdo firmado|pagare|contract|agreement)\b/, b('el contrato o acuerdo', 'the contract or agreement', 'den Vertrag oder die Vereinbarung')],
  ['recibos', /\b(recibos?|facturas?|comprobantes?|transferencias?|volantes?|receipts?|invoices?|pay ?slips?)\b/, b('los recibos, facturas o transferencias', 'the receipts, invoices or transfers', 'die Quittungen, Rechnungen oder Überweisungen')],
  ['fotos', /\b(fotos?|videos?|grabacion\w*|audio|photos?|pictures?|recording)\b/, b('las fotos, videos o grabaciones', 'the photos, videos or recordings', 'die Fotos, Videos oder Aufnahmen')],
  ['correo', /\b(correos?|emails?|e-mails?)\b/, b('los correos', 'the emails', 'die E-Mails')],
];
function evidenceIn(text) {
  const t = Mind.norm(text);
  return EVIDENCE.filter((e) => e[1].test(t)).map((e) => ({ key: e[0], label: e[2] }));
}

// For a dismissal, the time to claim is counted from the end of the job (Labour Code art. 702, two months).
// Leo works it out from the end date the client gave, and only for the services that claim it.
const CLAIMS = { 'prestaciones-reclamo': 'despido', 'despido-revision': 'despido', 'demanda-laboral': 'despido', 'salarios-atrasados': 'laboral-otro' };
function claimDeadline(topic, service, answers, as, at) {
  const id = service && CLAIMS[service.id];
  if (topic !== 'trabajo' || !id) return null;
  const end = answers.fecha ? Mind.values(answers.fecha, at).date : as.known.indexOf('fecha') >= 0 ? as.values.date : null;
  if (!end) return null;
  const today = new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 10);
  const d = require('./tools').deadlineFor(id, end, today);
  return d ? { end: d.end, left: d.left, art: d.d.art, from: end } : null;
}

// The same deadline without preparing the whole file, for the lawyer's plan and the case list.
function claimOf(c, service) {
  if (!service || !CLAIMS[service.id]) return null;
  const topic = topicFor(c, service), at = Date.parse(c.created_at) || Date.now();
  return claimDeadline(topic, service, answersFor(c.id), Mind.understandAs(c.description || '', topic, null, at), at);
}

const put = (c, key, value) => run(`INSERT INTO case_facts (case_id, key, value, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(case_id, key) DO UPDATE SET value = excluded.value, created_at = excluded.created_at`, c.id, key, value, now());

// "No lo tengo": Leo stops asking for that document and tells the lawyer what the client said about it.
function skipDocument(c, service, slot, note) {
  const i = Number(slot);
  if (!(service && Number.isInteger(i) && service.docs[i]) && !require('./cases').hasSlot(c, i)) return false;
  put(c, 'doc:' + i, String(note || '').replace(/\s+/g, ' ').trim().slice(0, 300) || '-');
  return true;
}

// Tell the lawyer, once, that the client has delivered everything.
function announce(c, f) {
  if (!f.gathered || answersFor(c.id)._gathered) return false;
  put(c, '_gathered', now());
  const { notify } = require('./notify');
  notify(require('./cases').lawyerEmail(c), 'file_ready', { ref: c.ref, caseId: c.id });
  return true;
}

// The lawyer asks Leo to nudge the client. At most once every 20 hours per case.
function remind(c, f) {
  if (!f.clientLeft) return 'nothing';
  const last = Date.parse(answersFor(c.id)._reminded || '') || 0;
  if (Date.now() - last < 20 * 3600e3) return 'recent';
  put(c, '_reminded', new Date().toISOString());
  require('./notify').notify(c.client_email, 'leo_reminder', { ref: c.ref, caseId: c.id });
  return 'sent';
}

// Leo looks at a file before he files it: the same file sent twice is not kept twice; a photo so small it
// may not be readable is kept, and the client is asked to check it. One file may answer two papers of the list, so for a
// paper only what was already sent for that same paper counts as the same file.
function checkUpload(c, file, label = null) {
  const hash = require('node:crypto').createHash('sha256').update(fs.readFileSync(file.path)).digest('hex');
  const dup = require('./db').get('SELECT original_name, label FROM documents WHERE case_id = ? AND sha256 = ? AND removed_at IS NULL AND (? IS NULL OR label = ?)', c.id, hash, label, label) || null;
  const small = /^image\//.test(file.mimetype || '') && file.size < 25 * 1024;
  return { dup, small };
}

// The client says how much they transferred. Leo compares it with what is due, in the case's currency.
function reportPaid(c, text) {
  const v = Mind.values(String(text || ''));
  if (!v.money) return { ok: false };
  const plan = require('./pay').plan(c);
  put(c, '_paid_amount', JSON.stringify({ n: v.money.n, cur: v.money.cur, due: plan.due, dueCur: c.quote_currency, phase: plan.phase, at: now() }));
  const same = v.money.cur === c.quote_currency;
  return { ok: true, n: v.money.n, cur: v.money.cur, due: plan.due, short: same && v.money.n < plan.due ? plan.due - v.money.n : 0, other: !same };
}

// A client's message that answers the question Leo is waiting on ("trabajé 5 años", "unos 30 mil") is filed
// in the case too. Only for figures, lengths of time and dates, where Leo can tell the message really answers.
function fileFromMessage(c, f, service, text) {
  const t = String(text || '').trim();
  const ask = f.info.facts.find((x) => !x.done);
  if (!ask || t.length > 160 || /\?/.test(t)) return null;
  const key = ask.key, topic = f.info.topic;
  const kind = { salario: 'money', monto: 'money', tiempo: 'span', fecha: 'date' }[key];
  if (!kind) return null;
  const v = Mind.values(t);
  if ((kind === 'money' && !v.money) || (kind === 'span' && !v.span) || (kind === 'date' && !v.date)) return null;
  const read = Mind.readAnswer(topic, key, t);
  if (read.retry) return null;
  const out = saveAnswer(c, key, t, service);
  return out.ok ? { key, label: LABEL[key], value: out.value, extra: out.extra } : null;
}

// Leo follows up on his own when the client has gone quiet with something still to bring (an answer, a
// document, the starting payment): after 3 quiet days, then at most every 4 days, at most 3 times. Not while
// the client is still deciding whether to hire, and not when nothing is theirs to do. The email names no
// case details, like every email the firm sends.
const NUDGE = { quietDays: 3, everyDays: 4, max: 3 };
function lastClientActivity(c) {
  const r = require('./db').get(`SELECT MAX(t) AS t FROM (
      SELECT m.created_at AS t FROM messages m JOIN users u ON u.id = m.author_id WHERE m.case_id = ? AND u.role <> 'admin'
      UNION ALL SELECT d.created_at FROM documents d JOIN users u ON u.id = d.uploader_id WHERE d.case_id = ? AND u.role <> 'admin' AND d.removed_at IS NULL
      UNION ALL SELECT created_at FROM case_facts WHERE case_id = ? AND substr(key, 1, 1) <> '_'
      UNION ALL SELECT ? )`, c.id, c.id, c.id, c.created_at);
  return r && r.t ? r.t : c.created_at;
}
// A case sent but not hired yet: at most two calm notices, 2 and 7 days after the client was last there.
// Nothing after the client hires, closes it or comes back after a notice. No urgency, no details.
const HIRE_NUDGE = { firstDays: 2, secondDays: 7, max: 2 };
function hireRemind(c, at) {
  if (c.quote_accepted_at || !c.quote_amount || c.status !== 'quoted') return 'no';
  const answers = answersFor(c.id);
  const count = Number(answers._hire_reminders || 0);
  if (count >= HIRE_NUDGE.max) return 'max';
  const last = Date.parse(lastClientActivity(c));
  const prev = Date.parse(answers._hire_reminded || '') || 0;
  if (prev && last > prev) return 'back';                     // the client came back after a notice: no more
  const quiet = (at - last) / 864e5;
  if (quiet < (count ? HIRE_NUDGE.secondDays : HIRE_NUDGE.firstDays)) return 'wait';
  put(c, '_hire_reminded', new Date(at).toISOString());
  put(c, '_hire_reminders', String(count + 1));
  require('./notify').notify(c.client_email, 'hire_reminder', { ref: c.ref, caseId: c.id });
  return 'sent';
}
function autoRemind(c, f, at = Date.now()) {
  if (c.status === 'quoted' && !c.quote_accepted_at) return hireRemind(c, at);
  if (c.status === 'closed' || c.status === 'completed' || !c.quote_accepted_at || !f.clientLeft || f.step.kind === 'hire' || f.step.kind === 'wait') return 'no';
  const answers = answersFor(c.id);
  const count = Number(answers._auto_reminders || 0);
  if (count >= NUDGE.max) return 'max';
  const quiet = (at - Date.parse(lastClientActivity(c))) / 864e5;
  const since = (at - (Date.parse(answers._reminded || '') || 0)) / 864e5;
  if (quiet < NUDGE.quietDays || since < NUDGE.everyDays) return 'wait';
  put(c, '_reminded', new Date(at).toISOString());
  put(c, '_auto_reminders', String(count + 1));
  require('./notify').notify(c.client_email, 'leo_reminder', { ref: c.ref, caseId: c.id });
  return 'sent';
}

// Checklist slots the client said they do not have.
const skippedSlots = (caseId) => new Set(all("SELECT key FROM case_facts WHERE case_id = ? AND key LIKE 'doc:%'", caseId).map((r) => Number(r.key.slice(4))));
module.exports = { claimOf, skippedSlots, fileFromMessage, autoRemind, lastClientActivity, NUDGE, HIRE_NUDGE, checkUpload, reportPaid, worldFor, prepare, saveAnswer, topicFor, skipDocument, announce, remind, QUESTIONS, LABEL };
