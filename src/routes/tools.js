// Free tools, guides, contact page and optional AI document review.
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const services = require('../../config/services');
const guides = require('../../config/guides');
const leyes = require('../../config/leyes');
const linkName = require('../guide-links');
const glossary = require('../../config/glossary');
const sec = require('../security');
const T = require('../tools');
const { PLACE_OF } = require('../../config/public-offices');
const ai = require('../ai-review');

// What the State charges for a service, with its source (views/partials/gov-fees.ejs), next to a tool's result.
const govFees = require('../../config/gov-fees');
const govOf = (id, L, skip) => { const gov = govFees.get(id); return gov ? { s: services.byId[id], gov, govLines: govFees.lines(gov, L).filter((x) => !skip || !skip.test(x.amount)) } : null; };
const r = express.Router();
const tr = (res) => res.locals.tr;
const tool = (id) => T.catalog.find((t) => t.id === id);
const yearNow = () => Number(require('../i18n').dateFormat('en', { timeZone: 'America/Santo_Domingo', year: 'numeric' }).format(new Date()));
// Every tool page gets the same footing: its search title, the related tools and service, the common questions
// (shown on the page and marked up only there) and its long-tail pages. A long-tail page keeps its own title.
const render = (res, id, view, data = {}) => {
  const main = !data.question, L = res.locals.L, seoTitle = main && T.seoTitle(id, yearNow());
  res.render(view, { title: L(tool(id).name), metaTitle: seoTitle ? L(seoTitle) : undefined, tool: tool(id), services, questions: T.questionPages().filter((x) => x.tool === id && x.index), faqs: main ? T.FAQS[id] || null : null, related: T.RELATED[id] ? { service: T.RELATED[id].service, tools: T.RELATED[id].tools.map(tool).filter(Boolean) } : null, ...data });
};

// Everything a visitor can look for, in one small list the quick search reads once.
// The same for everyone in a language: built and compressed once every few minutes (src/perf.js → sendShared).
// ?parte=leyes: the law library's half (laws, answered questions, official figures), which only the search box reads:
// Leo and the service pickers load the first list alone.
r.get('/buscar.json', (req, res) => (req.query.parte === 'leyes' ? require('../perf').sendShared(req, res, 'buscar-leyes:' + res.locals.tr('es', 'en', 'de'), () => libraryIndex(res)) : require('../perf').sendShared(req, res, 'buscar:' + res.locals.tr('es', 'en', 'de') + ':' + (res.locals.hasTemplates ? 1 : 0), () => searchIndex(req, res))));
function searchIndex(req, res) {
  const L = res.locals.L, t = tr(res);
  const items = [];
  // p: how clients describe the situation (config/service-phrases.json), which the quick search and Leo's finder weigh apart
  services.list.forEach((s) => items.push({ k: t('Servicio', 'Service', 'Leistung'), i: '⚖️', t: L(s.name), s: L(s.summary), u: `/servicios#${s.id}`, $: res.locals.price(s.price || s.pct) + (s.per ? ' ' + L(s.per) : ''), w: require('../personal').baseKeywords(s), p: require('../personal').phrases(s), h: require('../personal').INTENTS[s.id] }));
  T.catalog.forEach((x) => items.push({ k: t('Herramienta gratuita', 'Free tool', 'Kostenloses Tool'), i: '🧮', t: L(x.name), s: L(x.text), u: `/herramientas/${x.id}` }));
  guides.forEach((g) => items.push({ k: t('Guía', 'Guide', 'Ratgeber'), i: '📖', t: L(g.title), s: L(g.summary), u: `/guias/${g.id}` }));
  if (res.locals.hasTemplates) require('../templates').listTemplates({ publishedOnly: true }).forEach((x) => items.push({ k: t('Plantilla', 'Template', 'Vorlage'), i: '📄', t: L(x.title), s: L(x.summary), u: `/plantillas/${x.id}` }));
  glossary.forEach((g) => items.push({ k: t('Glosario', 'Glossary', 'Glossar'), i: '🔤', t: g.term, s: L(g.def), u: '/glosario#' + encodeURIComponent(g.term), w: [g.en, g.de, g.also].filter(Boolean).join(' ') }));
  [['/empezar', t('Empezar mi caso', 'Start my case', 'Meinen Fall beginnen'), t('Cuéntenos su situación y reciba el precio.', 'Tell us your situation and get the price.', 'Schildern Sie uns Ihre Situation und erhalten Sie den Preis.')], ['/portal/consulta', t('Agendar una consulta', 'Book a consultation', 'Beratung buchen'), t('Hable con un abogado por video, teléfono o WhatsApp.', 'Talk to a lawyer by video, phone or WhatsApp.', 'Sprechen Sie per Video, Telefon oder WhatsApp mit einem Anwalt oder einer Anwältin von Juris.')], ['/verificar', t('Verificar un documento firmado', 'Verify a signed document', 'Ein unterschriebenes Dokument prüfen'), t('Compruebe que un archivo es el que se firmó.', 'Check that a file is the one that was signed.', 'Prüfen Sie, ob eine Datei die unterschriebene ist.')], ['/seguridad', t('Seguridad', 'Security', 'Sicherheit'), t('Cómo protegemos su información.', 'How we protect your information.', 'Wie wir Ihre Daten schützen.')], ['/nosotros', t('Sobre la firma', 'About the firm', 'Über die Kanzlei'), t('Quién responde por su caso.', 'Who is responsible for your case.', 'Wer für Ihren Fall verantwortlich ist.')], ['/contacto', t('Contacto', 'Contact', 'Kontakt'), t('Cómo escribirnos.', 'How to reach us.', 'So erreichen Sie uns.')]]
    .forEach(([u, title, s]) => items.push({ k: t('Página', 'Page', 'Seite'), i: '➡️', t: title, s, u }));
  return items;
}

// g: r a question, l a law, c official figures, p a page of the library. w: more words to find it by (outside Spanish,
// the Spanish ones, since people type "desahucio" in any language). h: the law's number, which points straight to it.
function libraryIndex(res) {
  const L = res.locals.L, t = tr(res), es = res.locals.lang === 'es';
  const { label } = require('./laws'), C = require('../../config/cifras'), leyes = require('../../config/leyes');
  const items = [];
  const repealed = t('Derogada', 'Repealed', 'Aufgehoben');
  leyes.laws.forEach((l) => {
    const name = label(l, L), short = L(l.short);
    items.push({ g: 'l', i: '📚', t: name === short ? short : `${name}: ${short}`, s: (l.status.code === 'derogada' ? repealed + ' · ' : '') + L(l.summary), u: `/leyes/${l.id}`,
      w: [l.official, es ? '' : l.short.es].filter(Boolean).join(' '), h: l.number ? [l.number.toLowerCase().replace(/[^a-z0-9]+/g, ' ')] : undefined });
  });
  require('../answers').list.forEach((x) => { const a = L(x.a).replace(/\s+/g, ' '); items.push({ g: 'r', i: '❓', k: label(x.law, L), t: L(x.q), s: a.length > 170 ? a.slice(0, 170).replace(/\s+\S*$/, '') + '…' : a, u: `/respuestas/${x.slug}`, w: es ? undefined : x.q.es }); });
  const names = (rows) => rows.flatMap((x) => { const w = x.it ? x.it.what : x.what; return es ? [w.es] : [L(w), w.es]; });
  const cost = t('cuánto cuesta costo precio tasa', 'how much cost price fee', 'wie viel kostet kosten preis gebühr');
  [{ id: C.WAGE.id, title: C.WAGE.title, rows: C.WAGE.rows, w: t('sueldo mínimo', 'lowest pay', 'Gehalt') + ' salario minimo sueldo' }, ...C.GROUPS].forEach((x) => items.push({ g: 'c', i: '📊', t: L(x.title), s: [...new Set(x.rows.map((y) => L((y.it || y).what)))].slice(0, 4).join(' · '), u: `/cifras#${x.id}`, w: (x.w || cost) + ' ' + names(x.rows).join(' ') }));
  items.push({ g: 'p', i: '❓', t: t('Preguntas legales', 'Legal questions', 'Rechtsfragen'), s: t('Lo que más se pregunta, respondido con la ley y su artículo.', 'What people ask most, answered with the law and its article.', 'Was am häufigsten gefragt wird, beantwortet mit Gesetz und Artikel.'), u: '/respuestas' },
    { g: 'p', i: '📊', t: t('Cifras oficiales', 'Official figures', 'Amtliche Zahlen'), s: t('Salario mínimo, tasas, impuestos y plazos, con su fuente.', 'Minimum wage, fees, taxes and deadlines, with their source.', 'Mindestlohn, Gebühren, Steuern und Fristen, mit Quelle.'), u: '/cifras', w: t('plazo plazos tarifa', 'deadline deadlines tariff', 'Frist Tarif') },
    { g: 'p', i: '📚', t: t('Biblioteca Juris', 'Juris Library', 'Juris-Bibliothek'), s: t('Las leyes dominicanas en palabras sencillas.', 'Dominican laws in plain words.', 'Dominikanische Gesetze in einfachen Worten.'), u: '/leyes', w: 'leyes laws gesetze' });
  return items;
}

// The legal terms only, for the definitions that open where a term stands in a page (public/js/app.js)
r.get('/glosario.json', (req, res) => {
  const L = res.locals.L;
  res.vary('Cookie').set('Cache-Control', 'private, max-age=300').json(glossary.map((g) => ({ t: g.term, s: L(g.def), u: '/glosario#' + encodeURIComponent(g.term) })));
});

// What Leo can answer on his own: the questions and glossary the firm has already written and the lawyer reviews.
// He matches a visitor's question against these in the browser; the visitor's words are never sent here.
r.get('/leo.json', (req, res) => {
  // Everything the firm has written that Leo answers from (src/leo-library.js); matched in the browser
  const L = res.locals.L, lib = require('../leo-library');
  res.vary('Cookie');
  return require('../perf').sendShared(req, res, 'leo:' + tr(res)('es', 'en', 'de'), () => lib.pack(lib.build(L)));
});

// The step-by-step of one service, for Leo (src/service-steps.js). Only the service id comes in, never the visitor's words.
r.get('/leo-pasos/:id', (req, res) => {
  const st = require('../service-steps'), id = String(req.params.id);
  const out = id === 'general' ? st.general(tr(res)) : st.stepsFor(id, tr(res), res.locals.L);
  if (!out) return res.status(404).json(null);
  res.vary('Cookie').set('Cache-Control', 'private, max-age=300').json(out);
});

// A search that found nothing is the best hint of a missing service. Only the words are kept, with a count:
// no account, no address, and nothing that looks like a name, number or email.
// Every search (words only, the same rules) and the result opened, as counts for Estadísticas → Comportamiento.
r.get('/buscar/hecha', (req, res) => { if (!sec.rateLimited('srch:' + (req.ip || ''), 120, 60 * 60e3)) require('../site-stats').searched(req, req.query.to ? 'pick' : 'search'); res.status(204).end(); });

r.get('/buscar/falta', (req, res) => {
  const q = String(req.query.q || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const ipKey = 'miss:' + (req.ip || '');
  // Anything carrying a number or an address is dropped whole rather than cleaned
  if (!/[\d@]/.test(String(req.query.q || '')) && q.length >= 4 && q.length <= 50 && q.split(' ').length <= 6 && !sec.rateLimited(ipKey, 15, 60 * 60e3)) {
    const { run, get } = require('../db');
    if (get('SELECT 1 AS x FROM search_misses WHERE q = ?', q) || get('SELECT COUNT(*) AS n FROM search_misses').n < 500)
      run('INSERT INTO search_misses (q, n, last_at) VALUES (?, 1, ?) ON CONFLICT(q) DO UPDATE SET n = n + 1, last_at = excluded.last_at', q, new Date().toISOString());
  }
  res.status(204).end();
});

r.get('/herramientas', (req, res) => res.render('tools/index', { title: tr(res)('Herramientas gratuitas', 'Free tools', 'Kostenlose Tools'), catalog: T.catalog, groups: T.GROUPS, aiEnabled: ai.enabled() }));

r.get('/herramientas/requisitos-constitucion', (req, res) =>
  render(res, 'requisitos-constitucion', 'tools/requirements', { formation: T.formation, pick: Object.hasOwn(T.formation, req.query.tipo) ? req.query.tipo : null, fees: Object.hasOwn(T.formation, req.query.tipo) ? govOf(T.formation[req.query.tipo].service, res.locals.L) : null }));

r.get('/herramientas/nombre-empresa', (req, res) => {
  const type = T.DESIGNATORS[req.query.tipo] ? req.query.tipo : '';
  render(res, 'nombre-empresa', 'tools/name', {
    q: req.query, designators: T.DESIGNATORS, sectors: T.SECTORS,
    check: req.query.nombre ? T.checkName(req.query.nombre, type) : null,
    ideas: req.query.palabra ? T.suggestNames(req.query.palabra, req.query.sector).map((n) => T.checkName(n, type).full) : null,
  });
});

r.get('/herramientas/clase-marca', (req, res) =>
  render(res, 'clase-marca', 'tools/class', { q: String(req.query.q || '').slice(0, 120), results: req.query.q ? T.findClasses(req.query.q) : null, all: T.NICE }));

const check = (id, questions, intro) => (req, res) => render(res, id, 'tools/check', { questions, intro, q: req.query, result: T.runCheck(questions, req.query), incomplete: questions.some((x) => req.query[x.id] !== undefined) && !T.runCheck(questions, req.query) });
r.get('/herramientas/salud-empresa', check('salud-empresa', T.businessCheck, { es: 'Responda con sinceridad; no guardamos sus respuestas.', en: 'Answer honestly; we do not store your answers.', de: 'Antworten Sie ehrlich; wir speichern Ihre Antworten nicht.' }));
r.get('/herramientas/plan-patrimonial', check('plan-patrimonial', T.estateCheck, { es: 'Siete preguntas sobre lo esencial para proteger a su familia.', en: 'Seven questions on the essentials to protect your family.', de: 'Sieben Fragen zum Wesentlichen, um Ihre Familie zu schützen.' }));

r.get('/herramientas/estatutos-socios', check('estatutos-socios', T.bylawsCheck, { es: 'Revise sus estatutos mientras responde.', en: 'Have your bylaws at hand while you answer.', de: 'Halten Sie beim Antworten Ihre Satzung bereit.' }));
r.get('/herramientas/formalidades-societarias', check('formalidades-societarias', T.formalitiesCheck, { es: 'Ocho hábitos que protegen la responsabilidad limitada.', en: 'Eight habits that protect limited liability.', de: 'Acht Gewohnheiten, die die beschränkte Haftung schützen.' }));
r.get('/herramientas/registro-empleador', check('registro-empleador', T.employerCheck, { es: 'Marque lo que ya tiene resuelto.', en: 'Mark what you already have in place.', de: 'Markieren Sie, was Sie bereits erledigt haben.' }));
r.get('/herramientas/salud-contable', check('salud-contable', T.booksCheck, { es: 'Responda pensando en los últimos doce meses.', en: 'Answer with the last twelve months in mind.', de: 'Antworten Sie mit Blick auf die letzten zwölf Monate.' }));
r.get('/herramientas/salario-de-navidad', (req, res) => {
  const q = req.query, tried = q.salario !== undefined;
  const errors = tried ? T.christmasErrors(q) : [];
  const year = Number(require('../i18n').dateFormat('en', { timeZone: 'America/Santo_Domingo', year: 'numeric' }).format(new Date()));
  render(res, 'salario-de-navidad', 'tools/christmas', { q: { ...q, inicio: T.isoDate(q.inicio) || q.inicio, fin: T.isoDate(q.fin) || q.fin }, year, errors, result: tried && !errors.length ? T.christmas(q, year) : null });
});
r.get('/herramientas/costos-compra-inmueble', (req, res) => {
  const q = req.query, tried = q.precio !== undefined;
  const errors = tried ? T.propertyErrors(q) : [];
  render(res, 'costos-compra-inmueble', 'tools/property', { fees: govOf('compraventa', res.locals.L, /%/), q, errors, rate: T.TRANSFER_RATE, result: tried && !errors.length ? T.propertyCosts(q) : null });
});
// The same tools, answered for one common case each: an indexable page per question people actually type.
const fmtN = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const questionOf = (path) => T.questionPages().find((x) => x.path === path);
// Old query links move to the page for that answer; a pinned language (?hl=en) travels with them.
const moved = (req, res, target) => res.redirect(301, target + (require('../i18n').isLive(req.query.hl) ? `?hl=${req.query.hl}` : ''));
r.get('/herramientas/salario-de-navidad/:monto', (req, res, next) => {
  const qp = questionOf(req.path); if (!qp) return next();
  const n = Number(req.params.monto), year = yearNow();
  render(res, 'salario-de-navidad', 'tools/christmas', { title: qp.title, question: qp, description: { es: `Con un salario de RD$${fmtN(n)} al mes, el salario de Navidad de ${year} es RD$${fmtN(n)} si trabajó todo el año. Vea cuánto le toca si empezó a mitad de año.`, en: `With a monthly salary of RD$${fmtN(n)}, the ${year} Christmas salary is RD$${fmtN(n)} for a full year. See what you get if you started mid-year.`, de: `Bei einem Monatsgehalt von RD$${fmtN(n)} beträgt das Weihnachtsgeld ${year} RD$${fmtN(n)}, wenn Sie das ganze Jahr gearbeitet haben. Sehen Sie, was Ihnen zusteht, wenn Sie im Lauf des Jahres angefangen haben.` },
    q: { salario: String(n) }, year, errors: [], result: T.christmas({ salario: String(n) }, year),
    byMonth: Array.from({ length: 12 }, (_, m) => ({ m, r: T.christmas({ salario: String(n), inicio: `${year}-${String(m + 1).padStart(2, '0')}-01` }, year) })) });
});
r.get('/herramientas/costos-compra-inmueble/:precio', (req, res, next) => {
  const qp = questionOf(req.path); if (!qp) return next();
  const n = Number(req.params.precio), r0 = T.propertyCosts({ precio: String(n) });
  render(res, 'costos-compra-inmueble', 'tools/property', { title: qp.title, question: qp, description: { es: `Para una casa o apartamento de RD$${fmtN(n)}, el impuesto de transferencia (3%) es RD$${fmtN(r0.tax)}, si la tasación de la DGII no es mayor. Vea el desglose completo.`, en: `For a RD$${fmtN(n)} home, the 3% transfer tax is RD$${fmtN(r0.tax)}, unless the DGII appraisal is higher. See the full breakdown.`, de: `Bei einem Haus oder einer Wohnung für RD$${fmtN(n)} beträgt die Grunderwerbsteuer (3 %) RD$${fmtN(r0.tax)}, sofern die Schätzung der DGII nicht höher ist. Sehen Sie die ganze Aufstellung.` },
    fees: govOf('compraventa', res.locals.L, /%/), q: { precio: String(n) }, errors: [], rate: T.TRANSFER_RATE, result: r0 });
});
// Our pages for people living in that country: they carry the address and fees of the JCE's office there.
const placesFor = (country) => (PLACE_OF[country] || []).map((slug) => require('../../config/places').find((p) => p.slug === slug)).filter(Boolean);
r.get('/herramientas/desde-el-exterior/:tramite/:pais', (req, res, next) => {
  const qp = questionOf(req.path); if (!qp) return next();
  const task = T.ABROAD_TASKS.find((t) => t.id === req.params.tramite), country = T.ABROAD_COUNTRIES.find((c) => c.id === req.params.pais);
  render(res, 'desde-el-exterior', 'tools/abroad', { title: qp.title, question: qp, noindex: !qp.index, tasks: T.ABROAD_TASKS, countries: T.ABROAD_COUNTRIES, task, country, livingThere: placesFor(country.id),
    description: { es: `${task.name.es} viviendo en ${country.name.es}: cómo firmar el poder, ${country.way === 'legalize' ? 'legalizarlo en el consulado' : 'apostillarlo'} y qué hacemos por usted en la República Dominicana.`, en: `${task.name.en} while living in ${country.name.en}: how to sign the power of attorney, ${country.way === 'legalize' ? 'have it legalized at the consulate' : 'get it apostilled'}, and what we do for you in the DR.`, de: `${task.name.de || task.name.en}, mit Wohnsitz im Ausland (${country.name.de || country.name.en}): wie Sie die Vollmacht unterschreiben, ${country.way === 'legalize' ? 'beim Konsulat legalisieren lassen' : 'apostillieren lassen'} und was wir in der Dominikanischen Republik für Sie erledigen.` } });
});
r.get('/herramientas/desde-el-exterior/:tramite', (req, res, next) => {
  const qp = questionOf(req.path); if (!qp) return next();
  const task = T.ABROAD_TASKS.find((t) => t.id === req.params.tramite);
  render(res, 'desde-el-exterior', 'tools/abroad', { title: qp.title, question: qp, tasks: T.ABROAD_TASKS, countries: T.ABROAD_COUNTRIES, task, country: null,
    description: { es: `${task.name.es} viviendo fuera de la República Dominicana: qué hacemos con un poder, si el poder lleva apostilla o legalización según el país, y el precio.`, en: `${task.name.en} while living outside the Dominican Republic: what we do with a power of attorney, apostille or legalization by country, and the price.`, de: `${task.name.de || task.name.en}, während Sie außerhalb der Dominikanischen Republik leben: was wir mit einer Vollmacht erledigen, Apostille oder Legalisation je nach Land, und der Preis.` } });
});
// A filled-in form lands on the page for that answer, which can be shared and has a title of its own.
r.get('/herramientas/desde-el-exterior', (req, res) => {
  const task = T.ABROAD_TASKS.find((t) => t.id === req.query.tramite) || null;
  const country = T.ABROAD_COUNTRIES.find((c) => c.id === req.query.pais) || null;
  const target = task && (country ? `/herramientas/desde-el-exterior/${task.id}/${country.id}` : `/herramientas/desde-el-exterior/${task.id}`);
  if (target && questionOf(target)) return moved(req, res, target);
  render(res, 'desde-el-exterior', 'tools/abroad', { tasks: T.ABROAD_TASKS, countries: T.ABROAD_COUNTRIES, task, country });
});
r.get('/herramientas/revisar-alquiler', check('revisar-alquiler', T.leaseCheck, { es: 'Tenga el contrato a mano. Sirve para inquilinos y propietarios.', en: 'Have the contract at hand. It works for tenants and landlords.', de: 'Halten Sie den Vertrag bereit. Das Tool eignet sich für Mieter und Vermieter.' }));
r.get('/herramientas/revisar-contrato-trabajo', check('revisar-contrato-trabajo', T.jobContractCheck, { es: 'Tenga el contrato a mano. Sirve para el trabajador y el empleador.', en: 'Have the contract at hand. It works for the worker and the employer.', de: 'Halten Sie den Vertrag bereit. Das Tool eignet sich für Arbeitnehmer und Arbeitgeber.' }));
r.get('/herramientas/cartas', (req, res) => {
  const type = T.LETTERS[req.query.tipo] ? req.query.tipo : null;
  const tried = Boolean(type) && T.LETTERS[type].fields.some(([k]) => req.query[k] !== undefined);
  render(res, 'cartas', 'tools/letters', { letters: T.LETTERS, type, q: req.query, out: tried ? T.letterFor(type, req.query) : null });
});
const today = () => require('../i18n').dateFormat('en-CA', { timeZone: 'America/Santo_Domingo' }).format(new Date());
r.get('/herramientas/vacaciones-preaviso', (req, res) => {
  const q = req.query, tried = q.salario !== undefined;
  const errors = tried ? T.vacationErrors(q) : [], result = tried && !errors.length ? T.vacationNotice({ ...q, fin: q.fin || today() }) : null;
  render(res, 'vacaciones-preaviso', 'tools/vacation', { q: { ...q, inicio: T.isoDate(q.inicio) || q.inicio, fin: T.isoDate(q.fin) || q.fin }, errors, result });
});
r.get('/herramientas/plazos-para-reclamar', (req, res) => {
  const pick = T.DEADLINES.find((x) => x.id === req.query.caso) || null;
  if (pick && !req.query.fecha) return moved(req, res, `/herramientas/plazos-para-reclamar/${pick.id}`);
  const day = T.isoDate(req.query.fecha), errors = [];
  if (pick && !day) errors.push({ field: 'fecha', es: 'No pudimos leer la fecha. Escriba día, mes y año, por ejemplo 15/03/2026.', en: 'We could not read the date. Enter day, month and year, for example 15/03/2026.', de: 'Wir konnten das Datum nicht lesen. Geben Sie Tag, Monat und Jahr ein, zum Beispiel 15/03/2026.' });
  else if (pick && day > today()) errors.push({ field: 'fecha', es: 'Esa fecha aún no ha llegado. Escriba el día en que pasó o en que terminó el contrato.', en: 'That date has not come yet. Enter the day it happened or the contract ended.', de: 'Dieses Datum liegt in der Zukunft. Geben Sie den Tag ein, an dem es passiert ist oder der Vertrag endete.' });
  render(res, 'plazos-para-reclamar', 'tools/deadlines', { deadlines: T.DEADLINES, pick, errors, q: { ...req.query, fecha: day || req.query.fecha }, result: pick && !errors.length ? T.deadlineFor(pick.id, day, today()) : null });
});
r.get('/herramientas/plazos-para-reclamar/:caso', (req, res, next) => {
  const qp = questionOf(req.path); if (!qp) return next();
  const pick = T.DEADLINES.find((x) => x.id === req.params.caso);
  const span = pick.months >= 12 ? (pick.months / 12) + (pick.months === 12 ? ' año' : ' años') : pick.months + (pick.months === 1 ? ' mes' : ' meses');
  const spanEn = pick.months >= 12 ? (pick.months / 12) + (pick.months === 12 ? ' year' : ' years') : pick.months + (pick.months === 1 ? ' month' : ' months');
  const spanDe = pick.months >= 12 ? (pick.months / 12) + (pick.months === 12 ? ' Jahr' : ' Jahre') : pick.months + (pick.months === 1 ? ' Monat' : ' Monate');
  render(res, 'plazos-para-reclamar', 'tools/deadlines', { title: qp.title, question: qp, deadlines: T.DEADLINES, pick, errors: [], q: { caso: pick.id }, result: null,
    description: { es: `El plazo es de ${span}, contado desde ${pick.from.es} (${pick.art.es}). Escriba la fecha y vea su último día para reclamar.`, en: `The deadline is ${spanEn}, counted from ${pick.from.en} (${pick.art.en}). Enter the date and see your last day to claim.`, de: `Die Frist beträgt ${spanDe}, gerechnet ab ${pick.from.de || pick.from.en} (${pick.art.de || pick.art.en}). Geben Sie das Datum ein und sehen Sie Ihren letzten Tag für die Geltendmachung.` } });
});
r.get('/herramientas/pension-alimentaria', (req, res) => {
  const pick = T.SUPPORT_CASES.find((x) => x.id === req.query.caso);
  if (pick) return moved(req, res, `/herramientas/pension-alimentaria/${pick.id}`);
  render(res, 'pension-alimentaria', 'tools/support', { cases: T.SUPPORT_CASES, pick: null });
});
r.get('/herramientas/pension-alimentaria/:caso', (req, res, next) => {
  const qp = questionOf(req.path); if (!qp) return next();
  render(res, 'pension-alimentaria', 'tools/support', { title: qp.title, description: qp.description, question: qp, cases: T.SUPPORT_CASES, pick: T.SUPPORT_CASES.find((x) => x.id === req.params.caso) });
});
r.get('/herramientas/quien-hereda', (req, res) => {
  const tried = req.query.hijos !== undefined, errors = tried ? T.heirsErrors(req.query) : [];
  render(res, 'quien-hereda', 'tools/heirs', { q: req.query, errors, result: tried && !errors.length ? T.heirs(req.query) : null });
});
r.get('/herramientas/requisitos-tramites', (req, res) => {
  const pick = T.PROCEDURES.find((x) => x.id === req.query.tramite);
  if (pick) return moved(req, res, `/herramientas/requisitos-tramites/${pick.id}`);
  render(res, 'requisitos-tramites', 'tools/procedures', { procedures: T.PROCEDURES, pick: null });
});
r.get('/herramientas/requisitos-tramites/:tramite', (req, res, next) => {
  const qp = questionOf(req.path); if (!qp) return next();
  const pick = T.PROCEDURES.find((x) => x.id === req.params.tramite);
  render(res, 'requisitos-tramites', 'tools/procedures', { title: qp.title, question: qp, procedures: T.PROCEDURES, pick,
    description: { es: `${qp.title.es}: ${pick.fee.es} Qué llevar, dónde se hace y el enlace oficial.`, en: `${qp.title.en}: ${pick.fee.en} What to bring, where to go and the official link.`, de: `${qp.title.de || qp.title.en}: ${pick.fee.de || pick.fee.en} Was Sie mitbringen, wohin Sie gehen und der offizielle Link.` } });
});
r.get('/herramientas/horas-extra', (req, res) => {
  const q = req.query, tried = q.salario !== undefined || q.horas !== undefined;
  const errors = tried ? T.overtimeErrors(q) : [];
  render(res, 'horas-extra', 'tools/overtime', { q, errors, result: tried && !errors.length ? T.overtime(q) : null, week: T.WEEK_HOURS, cap: T.OVERTIME_CAP });
});
r.get('/herramientas/bonificacion', (req, res) => {
  const q = req.query, tried = q.salario !== undefined;
  const errors = tried ? T.bonusErrors({ ...q, cierre: q.cierre || `${yearNow() - 1}-12-31` }) : [];
  // Without a closing date, the company's fiscal year is taken to end on 31 December of last year.
  const cierre = T.isoDate(q.cierre) || `${yearNow() - 1}-12-31`;
  render(res, 'bonificacion', 'tools/bonus', { q: { ...q, inicio: T.isoDate(q.inicio) || q.inicio, cierre }, errors, result: tried && !errors.length ? T.bonusCap({ ...q, cierre }) : null });
});
r.get('/herramientas/calendario-cumplimiento', (req, res) => render(res, 'calendario-cumplimiento', 'tools/calendar', { calendar: T.calendar, agencies: T.AGENCIES, coming: T.comingDates(today()) }));

r.get('/herramientas/prestaciones-laborales', (req, res) => {
  const str = (v) => (typeof v === 'string' ? v.slice(0, 40) : '');
  // A link without a cause is worked out as the page shows it: ended by the employer without stating a cause.
  const q = { salario: str(req.query.salario), inicio: str(req.query.inicio), fin: str(req.query.fin), causa: ['desahucio', 'dimision', 'renuncia', 'despido'].includes(req.query.causa) ? req.query.causa : 'desahucio',
    aviso: req.query.aviso === 'si' ? 'si' : '', vacaciones: req.query.vacaciones === 'si' ? 'si' : '' };
  const tried = Boolean(q.salario || q.inicio || q.fin);
  const errors = tried ? T.severanceErrors(q) : [];
  const result = tried && !errors.length ? T.severance(q) : null;
  render(res, 'prestaciones-laborales', 'tools/severance', { salary: require('../format').parseAmount(q.salario), q: { ...q, inicio: T.isoDate(q.inicio) || q.inicio, fin: T.isoDate(q.fin) || q.fin }, result, tried, errors, example: T.severanceByYears(3) });
});

r.get('/herramientas/prestaciones-laborales/:anos', (req, res, next) => {
  const qp = questionOf(req.path); if (!qp) return next();
  const y = T.severanceByYears(qp.years), ex = y.rows[1];
  render(res, 'prestaciones-laborales', 'tools/severance', { title: qp.title, question: qp, byYears: y, q: { causa: 'desahucio' }, result: null, tried: false, errors: [],
    description: { es: `Con ${qp.years} ${qp.years === 1 ? 'año' : 'años'} de trabajo y desahucio: 28 días de preaviso y ${y.cesantia} días de cesantía. Con RD$${fmtN(ex.salary)} al mes son unos RD$${fmtN(Math.round(ex.total))}. Vea su caso.`, en: `With ${qp.years} ${qp.years === 1 ? 'year' : 'years'} of work and dismissal without cause: 28 days of notice and ${y.cesantia} days of severance. On RD$${fmtN(ex.salary)} a month, about RD$${fmtN(Math.round(ex.total))}.`, de: `Nach ${qp.years} ${qp.years === 1 ? 'Jahr' : 'Jahren'} Arbeit und Kündigung ohne Grund (desahucio): 28 Tage Kündigungsfrist und ${y.cesantia} Tage Abfindung. Bei RD$${fmtN(ex.salary)} im Monat etwa RD$${fmtN(Math.round(ex.total))}. Berechnen Sie Ihren Fall.` } });
});

// ---------- AI document review (optional) ----------
const reviewPage = (res, status, data) => res.status(status).render('tools/ai-review', { title: tr(res)('Revisión de documento con IA', 'AI document review'), max: ai.MAX_CHARS, text: '', errors: [], result: null, ...data });
r.get('/herramientas/revisar-documento', (req, res) => (ai.enabled() ? reviewPage(res, 200, {}) : res.status(404).render('error', { title: '404', code: 404 })));
r.post('/herramientas/revisar-documento', sec.requireAuth, async (req, res) => {
  if (!ai.enabled()) return res.status(404).render('error', { title: '404', code: 404 });
  const text = String(req.body.text || '').trim();
  const errors = [];
  if (sec.rateLimited(`ai:${req.user.id}`, 10, 24 * 60 * 60 * 1000)) errors.push({ es: 'Alcanzó el máximo de revisiones por hoy.', en: 'You reached today’s review limit.', de: 'Sie haben die Höchstzahl an Prüfungen für heute erreicht.' });
  if (text.length < 200) errors.push({ es: 'Pegue el texto completo del documento.', en: 'Paste the full text of the document.', de: 'Fügen Sie den vollständigen Text des Dokuments ein.' });
  if (text.length > ai.MAX_CHARS) errors.push({ es: `El documento supera los ${ai.MAX_CHARS} caracteres. Pida la revisión de un abogado para documentos largos.`, en: `The document exceeds ${ai.MAX_CHARS} characters. Request a lawyer review for long documents.`, de: `Das Dokument hat mehr als ${ai.MAX_CHARS} Zeichen. Lassen Sie lange Dokumente von einem Anwalt oder einer Anwältin prüfen.` });
  if (req.body.consent !== 'si') errors.push({ es: 'Debe aceptar el envío del texto al servicio de IA.', en: 'You must agree to send the text to the AI service.', de: 'Sie müssen zustimmen, dass der Text an den KI-Dienst gesendet wird.' });
  if (errors.length) return reviewPage(res, 400, { text, errors });
  try {
    const result = await ai.review(text, res.locals.lang);
    if (result.refused) return reviewPage(res, 200, { text, errors: [{ es: 'El servicio no pudo analizar este documento. Pida la revisión de un abogado.', en: 'The service could not analyse this document. Request a lawyer review.', de: 'Der Dienst konnte dieses Dokument nicht analysieren. Lassen Sie es von einem Anwalt oder einer Anwältin prüfen.' }] });
    reviewPage(res, 200, { text, result });
  } catch (err) {
    const E = ai.Anthropic;
    const busy = err instanceof E.RateLimitError || (err instanceof E.APIError && err.status >= 500) || err instanceof E.APIConnectionError;
    if (!busy) console.error('AI review failed:', err instanceof E.APIError ? `${err.status} ${err.name}` : err);
    reviewPage(res, 503, { text, errors: [busy ? { es: 'El servicio está ocupado. Intente de nuevo en unos minutos.', en: 'The service is busy. Try again in a few minutes.', de: 'Der Dienst ist ausgelastet. Versuchen Sie es in ein paar Minuten noch einmal.' } : { es: 'La revisión automática no está disponible ahora.', en: 'Automatic review is unavailable right now.', de: 'Die automatische Prüfung ist gerade nicht verfügbar.' }] });
  }
});

// ---------- guides and contact ----------
r.get('/guias', (req, res) => res.render('guides', { title: tr(res)('Guías legales', 'Legal guides', 'Rechtsratgeber'), guides, guide: null, services }));
// The same guide as Markdown, for AI assistants (src/law-markdown.js)
r.get(/^\/guias\/([a-z0-9-]+)\.md$/, (req, res) => {
  const guide = guides.find((x) => x.id === req.params[0]), lang = res.locals.lang || 'es', M = require('../law-markdown');
  if (!guide) return res.status(404).type('text').send('No encontrado');
  res.type('text/markdown; charset=utf-8').set({ 'Cache-Control': 'public, max-age=3600', 'Content-Language': lang, ...M.canonical(`/guias/${guide.id}`, lang) }).send(M.guideMarkdown(guide, lang));
});
r.get('/guias/:id', (req, res) => {
  const guide = guides.find((x) => x.id === req.params.id);
  if (!guide) return res.status(404).render('error', { title: '404', code: 404 });
  res.set('Link', `<${require('../notify').BASE_URL}/guias/${guide.id}.md${res.locals.lang !== 'es' ? '?hl=' + res.locals.lang : ''}>; rel="alternate"; type="text/markdown"`);
  // Free tools: the ones the guide names, else those whose next step is the guide's service (src/tools.js RELATED).
  const own = (guide.tools || []).map(([href, label]) => ({ href, label }));
  const derived = T.catalog.filter((t) => T.RELATED[t.id] && T.RELATED[t.id].service === guide.service).map((t) => ({ href: `/herramientas/${t.id}`, label: t.name }));
  const steps = guide.steps.map((s) => ({ text: s.text, link: s.href ? { href: s.href, label: linkName(s.href) } : null }));
  res.render('guides', { steps, guideLaws: guide.laws.map((id) => leyes.byId[id]), title: res.locals.L(guide.title), description: res.locals.L(guide.summary), guides, guide, services, guideTools: own.length ? own : derived, terms: glossary.filter((t) => t.service === guide.service) });
});
r.get('/glosario', (req, res) => res.render('glossary', { title: tr(res)('Glosario legal', 'Legal glossary', 'Rechtsglossar'), terms: glossary, services, laws: require('../../config/leyes').byId }));
// Real photos are optional: drop abogada.jpg and oficina.jpg (or .webp/.png) into public/img.
const photo = (name) => ['jpg', 'webp', 'png'].map((e) => `${name}.${e}`).find((f) => fs.existsSync(path.join(__dirname, '../../public/img', f)));
const photos = () => ({ lawyer: photo('abogada') && `/img/${photo('abogada')}`, office: photo('oficina') && `/img/${photo('oficina')}` });
r.get('/nosotros', (req, res) => res.render('about', { title: tr(res)('Sobre la firma', 'About the firm', 'Über die Kanzlei'), photos: photos() }));
r.get('/seguridad', (req, res) => res.render('security', { title: tr(res)('Seguridad y confidencialidad', 'Security and confidentiality', 'Sicherheit und Vertraulichkeit') }));
r.get('/contacto', (req, res) => res.render('contact', { title: tr(res)('Contacto', 'Contact', 'Kontakt') }));

const paths = ['/herramientas', ...T.questionPages().filter((x) => x.index).map((x) => x.path), ...T.catalog.filter((t) => t.id !== 'tipo-de-empresa').map((t) => `/herramientas/${t.id}`), '/guias', ...guides.map((x) => `/guias/${x.id}`), '/contacto', '/glosario', '/nosotros', '/seguridad'];
module.exports = { router: r, paths };
