// /respuestas (every question of the law library, by topic), /respuestas/<slug> (one question, answered; .md for AI
// assistants) and /cifras (official amounts and deadlines with their source and date). Texts: config/leyes and config/cifras.js.
const express = require('express');
const A = require('../answers');
const C = require('../../config/cifras');
const G = require('../../config/gov-fees');
const T = require('../tools');
const services = require('../../config/services');
const { BASE_URL } = require('../notify');
const firm = require('../../config/firm');

const r = express.Router();
const M = require('../law-markdown');
// The language of a text file: Spanish, or the one asked for (?hl=en, ?hl=de)
const langOf = (res) => (['en', 'de'].includes(res.locals.lang) ? res.locals.lang : 'es');
const hlOf = (lang) => (lang === 'es' ? '' : '?hl=' + lang);
const file = (res, lang, type, path) => res.type(`${type}; charset=utf-8`).set({ 'Cache-Control': 'public, max-age=3600', 'Content-Language': lang, ...(path ? M.canonical(path, lang) : {}) });
const laws = () => require('./laws');
const num = (n) => 'RD$' + Number(n).toLocaleString('en-US', Number.isInteger(n) ? {} : { minimumFractionDigits: 2 });

// What a short question leaves out ("¿Cuánto tiempo tengo para reclamar?") is said by its law's name; so is a question
// that two laws answer ("¿Qué cambió con la reforma de impuestos de 2026?"), or their pages would carry one same title
const isShort = (it) => it.q.es.length < 46;
const asked = new Map();
for (const it of A.list) for (const q of new Set(Object.values(it.q))) asked.set(q, (asked.get(q) || 0) + 1);
const full = (it, L) => (isShort(it) || asked.get(L(it.q)) > 1 ? `${L(it.q)} (${laws().label(it.law, L)}${it.law.kind === 'ley' ? ', ' + L(it.law.short) : ''})` : L(it.q));
const svcOf = (it) => A.serviceIds(it).map((id) => services.byId[id]).filter(Boolean).slice(0, 1);
const first = (s, n = 155) => { const t = String(s || '').replace(/\s+/g, ' '); return t.length <= n ? t : t.slice(0, n).replace(/\s+\S*$/, '') + '…'; };

// Deadlines and figures of the laws (config/cifras.js), each with the question it stands for
const rowsOf = (rows) => rows.map((x) => ({ ...x, it: A.list.find((y) => y.law.id === x.law && x.re.test(y.q.es)) })).filter((x) => x.it);
const deadlines = () => rowsOf(C.PLAZOS);
const legal = () => rowsOf(C.LEY);
const taxes = () => rowsOf(C.IMPUESTOS);
// A way in for whoever just looks around: one question of each part of life
const START = [
  ['ley-16-92-codigo-de-trabajo', /estoy embarazada/], ['ley-85-25-alquileres', /meses de dep/], ['ley-108-05-registro-inmobiliario', /carta de venta/], ['ley-136-03-codigo-de-ninos-ninas-y-adolescentes', /viajar con un solo padre/],
  ['codigo-civil', /escrito a mano/], ['ley-63-17-movilidad-y-transito', /pagar una multa/], ['ley-172-13-proteccion-de-datos', /saco mi nombre/], ['ley-590-16-policia', /detener sin orden/],
];
const starters = () => START.map(([id, re]) => A.list.find((x) => x.law.id === id && re.test(x.q.es))).filter(Boolean);

r.get('/respuestas', (req, res) => {
  const { tr } = res.locals;
  const calc = T.questionPages().filter((x) => x.index);
  const q = String(req.query.q || '').slice(0, 80).trim();
  res.render('answers', {
    title: tr('Preguntas legales dominicanas, respondidas', 'Dominican legal questions, answered', 'Rechtsfragen zur Dominikanischen Republik, beantwortet'),
    description: tr(`${A.list.length} preguntas de la gente sobre trabajo, alquiler, tierra, familia, tránsito y más, respondidas en palabras sencillas con la ley y su fuente oficial.`,
      `${A.list.length} questions people ask about work, renting, land, family, traffic and more, answered in plain words with the law and its official source.`,
      `${A.list.length} Fragen zu Arbeit, Miete, Grundstücken, Familie, Verkehr und mehr, einfach beantwortet, mit dem Gesetz und seiner amtlichen Quelle.`),
    noindex: Boolean(q), q, found: q ? A.search(q) : null, starters: starters(),
    groups: A.groups(), total: A.list.length, label: laws().label, tools: T.catalog.map((t) => ({ t, qs: calc.filter((x) => x.tool === t.id) })).filter((x) => x.qs.length),
  });
});

function page(it) {
  const text = laws().fullText(it.law);
  return { it, law: it.law, part: A.partOf(it), arts: A.articles(it, text), more: A.others(it), svc: svcOf(it), hasText: Boolean(text), label: laws().label };
}
r.get(/^\/respuestas\/([a-z0-9-]+)\.md$/, (req, res) => {
  const it = A.bySlug[req.params[0]];
  if (!it) return res.status(404).type('text').send('No encontrado');
  const lang = langOf(res), hl = hlOf(lang), t = M.say(lang), L = M.inLang(lang);
  const p = page(it), url = `${BASE_URL}/respuestas/${it.slug}${hl}`;
  const out = [`# ${full(it, L)}`, '', L(it.a), '',
    `- ${t('Ley', 'Law', 'Gesetz')}: ${it.law.official} (${BASE_URL}/leyes/${it.law.id}${hl})`,
    `- ${t('Revisada contra sus fuentes el', 'Checked against its sources on', 'Anhand der Quellen geprüft am')}: ${it.law.checked}`,
    `- ${t('Para citarla', 'Cite as', 'Zitieren als')}: ${firm.name}, "${L(it.q)}", ${url}`, ''];
  for (const a of p.arts) {
    out.push(`## ${t(`Artículo ${a.n}, texto oficial`, `Article ${a.n}, official text (Spanish)`, `Artikel ${a.n}, amtlicher Text (Spanisch)`)}`, '', a.paras.map((x) => `> ${x}`).join('\n>\n'), '');
    if (a.gist) out.push(`${t('En palabras sencillas', 'In plain words', 'In einfachen Worten')}: ${L(a.gist)}`, '');
  }
  if (p.part) out.push(`## ${L(p.part.h)}`, '', L(p.part.p), '');
  out.push(`## ${t('Fuentes', 'Sources', 'Quellen')}`, '', ...it.law.sources.map((s) => `- ${s.name}: ${s.url}`), '');
  if (p.svc.length) out.push(`## ${t('Ayuda con su caso', 'Help with your own case', 'Hilfe bei Ihrem eigenen Fall')}`, '', ...p.svc.map((s) => `- ${L(s.name)}: ${M.fee(s, lang)}. ${BASE_URL}/servicios/${s.id}${hl}`), '');
  out.push(t('Información general, no asesoría para un caso particular.', 'General information, not legal advice for a particular case.', 'Allgemeine Information, keine Rechtsberatung für einen bestimmten Fall.'), '');
  file(res, lang, 'text/markdown', `/respuestas/${it.slug}`).send(out.join('\n'));
});
r.get('/respuestas/:slug', (req, res) => {
  const it = A.bySlug[req.params.slug];
  if (!it) {
    const near = A.closest(req.params.slug);
    if (near) return res.redirect(301, `/respuestas/${near.slug}${req.query.hl ? '?hl=' + encodeURIComponent(String(req.query.hl).slice(0, 2)) : ''}`);
    return res.status(404).render('error', { title: '404', code: 404 });
  }
  const { L, lang } = res.locals;
  res.set('Link', `<${BASE_URL}/respuestas/${it.slug}.md${hlOf(langOf(res))}>; rel="alternate"; type="text/markdown"`);
  const p = page(it);
  res.render('answer', {
    title: full(it, L), description: first(L(it.a)), ...p, leyes: require('../../config/leyes'), ogImage: `/img/leyes/${it.law.id}.webp`,
    tabStart: '/empezar?servicio=' + (p.svc[0] ? p.svc[0].id : 'otro'),
    faqs: [{ q: { [lang]: full(it, L) }, a: { [lang]: L(it.a) } }], answer: it,
  });
});

// Every question with its answer in one plain text, for AI assistants (named in /llms.txt)
r.get('/respuestas.txt', (req, res) => {
  const lang = langOf(res), hl = hlOf(lang), t = M.say(lang), L = M.inLang(lang);
  const out = [`# ${firm.name}: ${t('preguntas sobre las leyes dominicanas, respondidas', 'questions about Dominican law, answered', 'Fragen zum dominikanischen Recht, beantwortet')}`, '',
    t('Información general, no asesoría. Cada respuesta dice su ley; las fuentes y la fecha de revisión están en su página.', 'General information, not legal advice. Each answer names its law; sources and the date it was checked are on its page.', 'Allgemeine Information, keine Rechtsberatung. Jede Antwort nennt ihr Gesetz; Quellen und Prüfdatum stehen auf ihrer Seite.'), ''];
  for (const g of A.groups()) { out.push(`## ${L(g.name)}`, ''); for (const x of g.laws) for (const it of x.items) out.push(`### ${full(it, L)}`, '', L(it.a), '', `${laws().label(it.law, L)} · ${BASE_URL}/respuestas/${it.slug}${hl}`, ''); }
  file(res, lang, 'text/plain').send(out.join('\n'));
});

r.get('/cifras', (req, res) => {
  const { tr } = res.locals;
  res.set('Link', `<${BASE_URL}/cifras.md${hlOf(langOf(res))}>; rel="alternate"; type="text/markdown"`);
  res.render('figures', {
    title: tr('Cifras oficiales dominicanas de 2026: salario mínimo, tasas e impuestos', 'Official Dominican figures for 2026: minimum wage, fees and taxes', 'Amtliche dominikanische Zahlen 2026: Mindestlohn, Gebühren und Steuern'),
    description: tr('Cuánto es el salario mínimo, cuánto cuesta un acta, una marca o el Registro Mercantil, y en qué plazo se reclama. Cada cifra con su fuente y su fecha.', 'The minimum wage, what a certificate, a trademark or the Mercantile Registry costs, and how long you have to claim. Every figure with its source and date.', 'Mindestlohn, Kosten für Urkunden, Marken und Handelsregister und Fristen für Ansprüche. Jede Zahl mit Quelle und Datum.'),
    wage: C.WAGE, groups: C.GROUPS, amount: (it) => G.lines({ items: [it] }, res.locals.L)[0], num, deadlines: deadlines(), legal: legal(), taxes: taxes(), label: laws().label,
  });
});

// The same figures as text, for AI assistants
r.get('/cifras.md', (req, res) => {
  const lang = langOf(res), hl = hlOf(lang), t = M.say(lang), L = M.inLang(lang);
  const checked = (m) => t(`revisado ${m}`, `checked ${m}`, `geprüft ${m}`);
  const out = [`# ${t('Cifras oficiales dominicanas', 'Official Dominican figures', 'Amtliche dominikanische Zahlen')}`, '', `${BASE_URL}/cifras${hl}`, '', `## ${L(C.WAGE.title)}`, '',
    ...C.WAGE.rows.map((x) => `- ${L(x.what)}: ${num(x.dop)} ${L(x.per)}, ${t('desde', 'since', 'seit')} ${x.since} (${x.src.t}: ${x.src.u}; ${checked(C.WAGE.checked)})`), '', L(C.WAGE.note), ''];
  for (const g of C.GROUPS) out.push(`## ${L(g.title)}`, '', ...g.rows.map((x) => { const y = G.lines({ items: [x.it] }, L)[0]; return `- ${y.what}${y.when ? ` (${y.when})` : ''}: ${y.amount} (${y.by}; ${y.src.t}: ${y.src.u}; ${checked(x.checked)})`; }), '');
  const table = (title, rows) => out.push(`## ${title}`, '', ...rows.map((x) => `- ${L(x.what)}: ${L(x.short)}${x.note ? ` (${L(x.note)})` : ''}. ${laws().label(x.it.law, L)}, ${checked(x.it.law.checked)}: ${BASE_URL}/respuestas/${x.it.slug}${hl}`), '');
  table(t('Plazos', 'Deadlines', 'Fristen'), deadlines());
  table(t('Lo que fija la ley', 'What the law sets', 'Was das Gesetz festlegt'), legal());
  table(t('Impuestos', 'Taxes', 'Steuern'), taxes());
  file(res, lang, 'text/markdown', '/cifras').send(out.join('\n'));
});

const paths = () => ['/respuestas', '/cifras', ...A.list.map((x) => ({ path: `/respuestas/${x.slug}`, lastmod: x.law.checked }))];
module.exports = { router: r, paths, full, deadlines, legal, taxes };
