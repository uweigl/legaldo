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
const laws = () => require('./laws');
const num = (n) => 'RD$' + Number(n).toLocaleString('en-US', Number.isInteger(n) ? {} : { minimumFractionDigits: 2 });

// What a short question leaves out ("¿Cuánto tiempo tengo para reclamar?") is said by its law's name
const isShort = (it) => it.q.es.length < 46;
const full = (it, L) => (isShort(it) ? `${L(it.q)} (${laws().label(it.law, L)}${it.law.kind === 'ley' ? ', ' + L(it.law.short) : ''})` : L(it.q));
const svcOf = (law) => (law.services || []).map((id) => services.byId[id]).filter(Boolean).slice(0, 2);
const first = (s, n = 155) => { const t = String(s || '').replace(/\s+/g, ' '); return t.length <= n ? t : t.slice(0, n).replace(/\s+\S*$/, '') + '…'; };

// The deadlines people ask about: each one is a question of the library, found by its law and its words
const DEADLINES = [
  ['ley-16-92-codigo-de-trabajo', /reclamar mis prestaciones/], ['ley-137-11-tribunal-constitucional', /interponer un amparo/], ['codigo-de-procedimiento-civil', /apelar una sentencia civil/],
  ['ley-2-23-casacion', /recurrir en casaci/], ['ley-13-07-tribunal-contencioso', /Tribunal Superior Administrativo/], ['ley-4-23-actos-del-estado-civil', /declarar a un reci/],
  ['ley-63-17-movilidad-y-transito', /pagar una multa/], ['ley-200-04-acceso-a-la-informacion', /responder una solicitud/], ['ley-107-13-derechos-ante-la-administracion', /responder mi solicitud/],
  ['ley-397-19-riesgos-laborales-idoppril', /accidente de trabajo/], ['ley-172-13-proteccion-de-datos', /dura una deuda/], ['ley-85-25-alquileres', /desalojarme/],
];
const deadlines = () => DEADLINES.map(([id, re]) => A.list.find((x) => x.law.id === id && re.test(x.q.es))).filter(Boolean);

r.get('/respuestas', (req, res) => {
  const { tr } = res.locals;
  const calc = T.questionPages().filter((x) => x.index);
  res.render('answers', {
    title: tr('Preguntas legales dominicanas, respondidas', 'Dominican legal questions, answered', 'Rechtsfragen zur Dominikanischen Republik, beantwortet'),
    description: tr(`${A.list.length} preguntas de la gente sobre trabajo, alquiler, tierra, familia, tránsito y más, respondidas en palabras sencillas con la ley y su fuente oficial.`,
      `${A.list.length} questions people ask about work, renting, land, family, traffic and more, answered in plain words with the law and its official source.`,
      `${A.list.length} Fragen zu Arbeit, Miete, Grundstücken, Familie, Verkehr und mehr, einfach beantwortet, mit dem Gesetz und seiner amtlichen Quelle.`),
    groups: A.groups(), total: A.list.length, label: laws().label, tools: T.catalog.map((t) => ({ t, qs: calc.filter((x) => x.tool === t.id) })).filter((x) => x.qs.length),
  });
});

function page(it) {
  const text = laws().fullText(it.law);
  return { it, law: it.law, part: A.partOf(it), arts: A.articles(it, text), more: A.others(it), svc: svcOf(it.law), hasText: Boolean(text), label: laws().label };
}
r.get(/^\/respuestas\/([a-z0-9-]+)\.md$/, (req, res) => {
  const it = A.bySlug[req.params[0]];
  if (!it) return res.status(404).type('text').send('No encontrado');
  const lang = res.locals.lang && res.locals.lang !== 'es' ? 'en' : 'es', en = lang === 'en', hl = en ? '?hl=en' : '';
  const L = (v) => (v && typeof v === 'object' ? (en ? v.en || v.es : v.es) : v || '');
  const p = page(it), name = p.label(it.law, L), url = `${BASE_URL}/respuestas/${it.slug}${hl}`;
  const out = [`# ${full(it, L)}`, '', L(it.a), '',
    `- ${en ? 'Law' : 'Ley'}: ${it.law.official} (${BASE_URL}/leyes/${it.law.id}${hl})`,
    `- ${en ? 'Checked against its sources on' : 'Revisada contra sus fuentes el'}: ${it.law.checked}`,
    `- ${en ? 'Cite as' : 'Para citarla'}: ${firm.name}, "${L(it.q)}", ${url}`, ''];
  for (const a of p.arts) out.push(`## ${en ? `Article ${a.n}, official text (Spanish)` : `Artículo ${a.n}, texto oficial`}`, '', `> ${a.t}${a.cut ? ' […]' : ''}`, '');
  if (p.part) out.push(`## ${L(p.part.h)}`, '', L(p.part.p), '');
  out.push(`## ${en ? 'Sources' : 'Fuentes'}`, '', ...it.law.sources.map((s) => `- ${s.name}: ${s.url}`), '');
  if (p.svc.length) out.push(`## ${en ? 'Help with your own case' : 'Ayuda con su caso'}`, '', ...p.svc.map((s) => `- ${L(s.name)}: ${BASE_URL}/servicios/${s.id}${hl}`), '');
  out.push(en ? 'General information, not legal advice for a particular case.' : 'Información general, no asesoría para un caso particular.', '');
  res.type('text/markdown; charset=utf-8').set({ 'Cache-Control': 'public, max-age=3600', 'Content-Language': lang }).send(out.join('\n'));
});
r.get('/respuestas/:slug', (req, res) => {
  const it = A.bySlug[req.params.slug];
  if (!it) {
    const near = A.closest(req.params.slug);
    if (near) return res.redirect(301, `/respuestas/${near.slug}${req.query.hl ? '?hl=' + encodeURIComponent(String(req.query.hl).slice(0, 2)) : ''}`);
    return res.status(404).render('error', { title: '404', code: 404 });
  }
  const { L, lang } = res.locals;
  res.set('Link', `<${BASE_URL}/respuestas/${it.slug}.md${lang !== 'es' ? '?hl=en' : ''}>; rel="alternate"; type="text/markdown"`);
  const p = page(it);
  res.render('answer', {
    title: full(it, L), description: first(L(it.a)), ...p, leyes: require('../../config/leyes'), ogImage: `/img/leyes/${it.law.id}.webp`,
    tabStart: '/empezar?servicio=' + (p.svc[0] ? p.svc[0].id : 'otro'),
    faqs: [{ q: { [lang]: full(it, L) }, a: { [lang]: L(it.a) } }], answer: it,
  });
});

// Every question with its answer in one plain text, for AI assistants (named in /llms.txt)
r.get('/respuestas.txt', (req, res) => {
  const lang = res.locals.lang && res.locals.lang !== 'es' ? 'en' : 'es', en = lang === 'en', L = (v) => (v && typeof v === 'object' ? (en ? v.en || v.es : v.es) : v || '');
  const out = [en ? `# ${firm.name}: questions about Dominican law, answered` : `# ${firm.name}: preguntas sobre las leyes dominicanas, respondidas`, '', en ? 'General information, not legal advice. Each answer names its law; sources and the date it was checked are on its page.' : 'Información general, no asesoría. Cada respuesta dice su ley; las fuentes y la fecha de revisión están en su página.', ''];
  for (const g of A.groups()) { out.push(`## ${L(g.name)}`, ''); for (const x of g.laws) for (const it of x.items) out.push(`### ${full(it, L)}`, '', L(it.a), '', `${laws().label(it.law, L)} · ${BASE_URL}/respuestas/${it.slug}${en ? '?hl=en' : ''}`, ''); }
  res.type('text/plain; charset=utf-8').set({ 'Cache-Control': 'public, max-age=3600', 'Content-Language': lang }).send(out.join('\n'));
});

r.get('/cifras', (req, res) => {
  const { tr } = res.locals;
  res.set('Link', `<${BASE_URL}/cifras.md${res.locals.lang !== 'es' ? '?hl=en' : ''}>; rel="alternate"; type="text/markdown"`);
  res.render('figures', {
    title: tr('Cifras oficiales dominicanas de 2026: salario mínimo, tasas e impuestos', 'Official Dominican figures for 2026: minimum wage, fees and taxes', 'Amtliche dominikanische Zahlen 2026: Mindestlohn, Gebühren und Steuern'),
    description: tr('Cuánto es el salario mínimo, cuánto cuesta un acta, una marca o el Registro Mercantil, y en qué plazo se reclama. Cada cifra con su fuente y su fecha.', 'The minimum wage, what a certificate, a trademark or the Mercantile Registry costs, and how long you have to claim. Every figure with its source and date.', 'Mindestlohn, Kosten für Urkunden, Marken und Handelsregister und Fristen für Ansprüche. Jede Zahl mit Quelle und Datum.'),
    wage: C.WAGE, groups: C.GROUPS, amount: (it) => G.lines({ items: [it] }, res.locals.L)[0], num, deadlines: deadlines(), label: laws().label,
  });
});

// The same figures as text, for AI assistants
r.get('/cifras.md', (req, res) => {
  const lang = res.locals.lang && res.locals.lang !== 'es' ? 'en' : 'es', en = lang === 'en', L = (v) => (v && typeof v === 'object' ? (en ? v.en || v.es : v.es) : v || '');
  const checked = (m) => (en ? `checked ${m}` : `revisado ${m}`);
  const out = [en ? '# Official Dominican figures' : '# Cifras oficiales dominicanas', '', `${BASE_URL}/cifras${en ? '?hl=en' : ''}`, '', `## ${L(C.WAGE.title)}`, '',
    ...C.WAGE.rows.map((x) => `- ${L(x.what)}: ${num(x.dop)} ${L(x.per)}, ${en ? 'since' : 'desde'} ${x.since} (${x.src.t}: ${x.src.u}; ${checked(C.WAGE.checked)})`), '', L(C.WAGE.note), ''];
  for (const g of C.GROUPS) out.push(`## ${L(g.title)}`, '', ...g.rows.map((x) => { const y = G.lines({ items: [x.it] }, L)[0]; return `- ${y.what}${y.when ? ` (${y.when})` : ''}: ${y.amount} (${y.by}; ${y.src.t}: ${y.src.u}; ${checked(x.checked)})`; }), '');
  out.push(`## ${en ? 'Deadlines' : 'Plazos'}`, '', ...deadlines().flatMap((x) => [`### ${L(x.q)}`, '', L(x.a), '', `${laws().label(x.law, L)} · ${BASE_URL}/respuestas/${x.slug}${en ? '?hl=en' : ''}`, '']));
  res.type('text/markdown; charset=utf-8').set({ 'Cache-Control': 'public, max-age=3600', 'Content-Language': lang }).send(out.join('\n'));
});

const paths = () => ['/respuestas', '/cifras', ...A.list.map((x) => ({ path: `/respuestas/${x.slug}`, lastmod: x.law.checked }))];
module.exports = { router: r, paths, full, deadlines };
