// Everything the firm has written that Leo can answer from, as one list of { q, a, ... } entries for /leo.json.
// Leo matches a question against q (and a) in the visitor's browser: nothing they write is sent anywhere.
//
// Nothing here is new law: each answer is a text the site already publishes (FAQ, glossary, area pages, the tools'
// questions and sourced rules, the guides, the law library), with a link to where it is published.
//   p: 1   the steps of working with the firm and questions about the firm (config/leo-process.js), asked first
//   g: 1   a glossary term
//   d: 1   a passage of a guide: tried last, because a passage answers less directly than a written question
//   s      when a service is being talked about, which of that service's facts to add (src/service-steps.js)
//   id     entries with the same id are ways of asking the same thing, never rivals
const T = require('./tools');
const guides = require('../config/guides');
const glossary = require('../config/glossary');
const faq = require('../config/faq');
const areas = require('../config/area-content');
const services = require('../config/services');

// Other ways people ask questions the site already answers (keyed by the Spanish question in the FAQ, an area page or a tool)
const ALSO = {
  '¿Quién puede ver mis documentos?': ['¿Quién ve mis datos?', '¿Quién ve mis documentos?', '¿Es seguro enviar mis documentos?', '¿Cómo protegen mis documentos?', 'How do you protect my documents?', '¿Mis datos están seguros?', '¿Qué hacen con mis datos?', '¿Es seguro subir mi cédula?', 'Who sees my data?', 'Is it safe to send my documents?', 'Is my data safe?'],
  '¿Lo que cuento es confidencial?': ['¿Mi información es privada?', '¿Mis datos son privados?', '¿Es confidencial?', '¿Lo que le escribo es privado?', '¿Alguien más se va a enterar?', 'Is this confidential?', 'Is what I write private?', 'Is my information safe?', 'Is my information private?', 'Is my data safe?', 'Who can see my information?'],
  '¿En qué horario está abierta la oficina?': ['¿Trabajan los domingos?', '¿Trabajan los fines de semana?', '¿Están abiertos?', '¿A qué hora abren?', '¿A qué hora cierran?', '¿Atienden de noche?', 'Are you open on Sundays?', 'Are you open today?', 'What are your hours?', 'Are you open at night?'],
  '¿Cuánto dura y cuánto cuesta la consulta?': ['¿Cuánto cobran por la primera consulta?', '¿La consulta es gratis?', '¿Cuánto cuesta hablar con un abogado?', '¿Cobran la consulta?', 'Is the consultation free?', 'How much does it cost to talk to a lawyer?'],
  '¿Cómo sé que los datos bancarios son los correctos?': ['¿Cómo sé que la cuenta es de ustedes?', 'How do I know the bank account is yours?'],
  '¿La consulta es por videollamada o por teléfono?': ['¿La consulta es por zoom?', '¿Me llaman por teléfono?', 'Is the consultation by video?'],
  '¿Atienden en inglés o en alemán?': ['¿Atienden en inglés?', '¿En qué idiomas atienden?', '¿Hablan inglés?', '¿Hablan alemán?', 'Do you speak German?', 'Sprechen Sie Deutsch?', 'Do you speak English?', 'What languages do you speak?'],
  '¿Me pagan las vacaciones que no tomé?': ['¿Me tienen que pagar las vacaciones si renuncio?', '¿Me pagan las vacaciones si renuncio?', '¿Pierdo mis vacaciones si me voy?', 'Do they pay my vacation if I resign?'],
  'Mi asunto no aparece en la lista de servicios. ¿Qué hago?': ['No encuentro mi caso en la lista', 'No veo mi servicio', 'My matter is not on the list']
};

function build(L) {
  const docs = [];
  // one written question, and the other ways of asking it
  const add = (q, d) => {
    d.q = L(q);
    const also = ALSO[q.es];
    if (also) { d.id = 'w:' + q.es; also.forEach((x) => docs.push(Object.assign({}, d, { q: x }))); }
    docs.push(d);
  };
  // (a FAQ question that config/leo-process.js answers too is left to that answer, so it never has a rival)
  const steps = new Set(require('../config/leo-process').flatMap((p) => p.q));
  faq.groups.forEach((g) => g.items.filter((it) => ALSO[it.q.es] || !steps.has(it.q.es)).forEach((it) => add(it.q, { a: L(it.a), u: '/preguntas#' + it.id, l: (it.links || []).map((x) => ({ u: x.href, t: L(x.label) })) })));
  glossary.forEach((g) => docs.push({ q: L({ es: g.term, en: g.en && g.en !== g.term ? g.en + ' (' + g.term + ')' : g.term, de: g.de && g.de !== g.term ? g.de + ' (' + g.term + ')' : undefined }), k: g.term, t: g.term, a: L(g.def), u: '/glosario#' + encodeURIComponent(g.term), g: 1 }));
  // How each step of working with the firm goes, and questions about the firm: one entry per way of asking
  require('../config/leo-process').forEach((p) => p.q.forEach((q) => docs.push({ q, a: L(p.a), id: 'p:' + p.id, s: p.svc || null, p: 1, l: (p.l || []).map((x) => ({ u: x.u, t: L(x.t) })) })));
  // Company types side by side, in the words of the "¿Qué tipo de empresa me conviene?" tool
  {
    const f = T.formation, line = (k) => L(f[k].name) + ': ' + L(f[k].who);
    const a = L({ es: 'Así se diferencian: ', en: 'This is how they differ: ', de: 'So unterscheiden sie sich: ' }) + ['srl', 'eirl', 'sas', 'persona-fisica'].map(line).join(' ') + L({ es: ' Si va a trabajar solo, encajan la EIRL o el negocio como persona física; la herramienta le ayuda a elegir con cinco preguntas.', en: ' If you will work alone, the EIRL or a sole proprietorship fit; the tool helps you choose with five questions.', de: ' Wenn Sie allein arbeiten, passen die EIRL oder ein Einzelunternehmen; das Tool hilft Ihnen mit fünf Fragen bei der Wahl.' });
    ['¿Cuál es la diferencia entre una SRL y una EIRL?', '¿Qué diferencia hay entre SRL, EIRL y SAS?', '¿SRL o EIRL?', '¿Qué tipo de empresa me conviene?', '¿Qué empresa me conviene si voy a trabajar solo?', 'What is the difference between an SRL and an EIRL?', 'Which company type should I choose?', 'SRL or EIRL?']
      .forEach((q) => docs.push({ q, a, id: 'w:tipos-empresa', p: 1, l: [{ u: '/herramientas/tipo-de-empresa', t: L(T.catalog.find((t) => t.id === 'tipo-de-empresa').name) }] }));
  }
  // The questions answered on each practice area's page
  Object.entries(areas).forEach(([id, area]) => {
    const name = (services.areas.find((a) => a.id === id) || {}).name;
    (area.faqs || []).forEach((f) => add(f.q, { a: L(f.a), k: name ? L(name) : '', u: '/areas/' + id, l: [{ u: '/areas/' + id, t: name ? L(name) : L(area.h1) }] }));
  });
  // The questions answered on each free tool's page, with their sources (Labour Code articles and so on)
  const tool = (id) => T.catalog.find((t) => t.id === id);
  Object.entries(T.FAQS).forEach(([id, list]) => list.forEach((f) => add(f.q, { a: L(f.a), k: tool(id) ? L(tool(id).name) : '', u: '/herramientas/' + id, l: tool(id) ? [{ u: '/herramientas/' + id, t: L(tool(id).name) }] : [] })));
  const pages = T.questionPages();
  // How long one has to claim, by kind of claim (the same rule and article the deadlines tool uses)
  T.DEADLINES.forEach((x) => {
    const page = pages.find((p) => p.tool === 'plazos-para-reclamar' && p.id === x.id), u = page ? page.path : '/herramientas/plazos-para-reclamar';
    const span = x.months % 12 ? L({ es: x.months + (x.months === 1 ? ' mes' : ' meses'), en: x.months + (x.months === 1 ? ' month' : ' months'), de: x.months + (x.months === 1 ? ' Monat' : ' Monate') }) : L({ es: x.months / 12 + (x.months === 12 ? ' año' : ' años'), en: x.months / 12 + (x.months === 12 ? ' year' : ' years'), de: x.months / 12 + (x.months === 12 ? ' Jahr' : ' Jahre') });
    const svc = services.byId && services.byId[x.service];
    docs.push({ q: (page ? L(page.title) + ' ' : '') + L(x.name), id: 'dl:' + x.id, u, k: svc ? L(svc.name) : '',
      a: L({ es: `${x.name.es}: por regla general, ${span} desde ${x.from.es} (${x.art.es}). Hay casos en que el plazo se cuenta distinto o se interrumpe: si está cerca, no espere y cuénteselo al abogado.`,
        en: `${x.name.en}: as a general rule, ${span} from ${x.from.en} (${x.art.en}). In some cases the period is counted differently or interrupted: if you are close to it, do not wait and tell the lawyer.`,
        de: `${x.name.de}: in der Regel ${span}, gerechnet ab ${x.from.de} (${x.art.de}). In manchen Fällen wird die Frist anders berechnet oder unterbrochen: Ist sie bald vorbei, warten Sie nicht und schildern Sie es dem Juris-Anwaltsteam.` }),
      l: [{ u, t: L({ es: '¿Hasta cuándo puedo reclamar?', en: 'How long do I have to claim?', de: 'Bis wann kann ich Ansprüche geltend machen?' }) }] });
  });
  // Government procedures: where each is done and what it costs (the requirements tool, with the official link)
  T.PROCEDURES.forEach((x) => {
    const page = pages.find((p) => p.tool === 'requisitos-tramites' && p.id === x.id), u = page ? page.path : '/herramientas/requisitos-tramites';
    docs.push({ q: (page ? L(page.title) + ' ' : '') + L(x.name), u,
      a: L({ es: `${x.name.es}: se tramita en ${x.office.es}. Costo: ${x.fee.es}`, en: `${x.name.en}: handled by ${x.office.en}. Cost: ${x.fee.en}`, de: `${x.name.de}. Zuständig: ${x.office.de}. Kosten: ${x.fee.de}` }),
      l: [{ u, t: L({ es: 'Ver los requisitos', en: 'See the requirements', de: 'Voraussetzungen ansehen' }) }] });
  });
  pages.filter((p) => p.tool === 'pension-alimentaria' && p.description).forEach((p) => docs.push({ q: L(p.title), u: p.path, l: [{ u: p.path, t: L(p.title) }],
    a: L({ es: 'Lo explicamos paso a paso en esta página: ', en: 'We explain it step by step on this page: ', de: 'Auf dieser Seite erklären wir es Schritt für Schritt: ' }) + L(p.description).replace(/\s*(Paso a paso|Qué hacer|Step by step|What to do)\.?\s*$/i, '') }));
  // The guides, passage by passage
  guides.forEach((g) => g.sections.forEach((s) => docs.push({ q: L(s[0]) + ' · ' + L(g.title), a: L(s[1]), u: '/guias/' + g.id, d: 1, sv: g.service || null,
    l: [{ u: '/guias/' + g.id, t: L(g.title) }] })));
  // The law library (/leyes): what each law is about, and the questions its page answers. Repealed laws are left
  // out, so Leo never answers from a law that no longer applies. Their own pool (lw), tried after the guides.
  const shownText = require('./routes/laws').shown;
  require('../config/leyes').laws.filter((l) => l.status.code !== 'derogada').forEach((l) => {
    const name = (l.kind === 'ley' && l.number ? L({ es: 'Ley', en: 'Law', de: 'Gesetz' }) + ' ' + l.number + ' · ' : '') + L(l.short);
    const link = [{ u: '/leyes/' + l.id, t: name }];
    docs.push({ q: L({ es: '¿Qué dice la ', en: 'What does the ' }) + name + '?', a: L(l.intro).split(/\n\s*\n/)[0], k: name, u: '/leyes/' + l.id, lw: 1, sv: (l.services || [])[0] || null, l: link });
    // What the law gives a person and what it asks of them, one line each, read as a short list
    const lines = (xs) => xs.map((x) => '• ' + L(x)).join('\n');
    if (l.rights && l.rights.length) docs.push({ q: L({ es: '¿Qué derechos me da la ', en: 'What rights does the ' }) + name + L({ es: '? ¿Qué me toca?', en: ' give me? What am I entitled to?' }), a: lines(l.rights), k: name, u: '/leyes/' + l.id, lw: 1, lk: 'rights', sv: (l.services || [])[0] || null, l: link });
    // ...and each right on its own, so "¿me pueden sacar de la casa sin un juez?" finds the line that answers it
    (l.rights || []).forEach((x) => docs.push({ q: L(x), a: L(x) + ' (' + name + ')', k: name, u: '/leyes/' + l.id, lw: 1, lk: 'right', sv: (l.services || [])[0] || null, l: link }));
    if (l.history && l.history.length) docs.push({ q: L({ es: '¿Cuál es la historia de la ', en: 'What is the history of the ' }) + name + L({ es: '? ¿De dónde viene?', en: '? Where does it come from?' }), a: l.history.map((h) => '• ' + h.year + ': ' + L(h)).join('\n'), k: name, u: '/leyes/' + l.id + '#historia', lw: 1, sv: null, l: link });
    if (l.duties && l.duties.length) docs.push({ q: L({ es: '¿Qué me obliga la ', en: 'What does the ' }) + name + L({ es: '? ¿Qué tengo que hacer?', en: ' require of me? What must I do?' }), a: lines(l.duties), k: name, u: '/leyes/' + l.id, lw: 1, sv: (l.services || [])[0] || null, l: link });
    // Where to read the law word for word: only when its official text is shown on the site
    if (shownText(l)) docs.push({ q: L({ es: '¿Dónde leo el texto completo de la ', en: 'Where can I read the full text of the ' }) + name + L({ es: '? ¿Qué dice la ley palabra por palabra?', en: '? What does the law say word for word?' }),
      a: L({ es: 'El texto completo está en Juris, tal como lo publica ', en: 'The full text is on Juris, as published by ', de: 'Der vollständige Text (auf Spanisch) steht bei Juris, wie veröffentlicht von: ' }) + l.fulltext.name + L({ es: '. Al lado está la explicación fácil.', en: '. The plain-words explanation is right beside it.', de: '. Die einfache Erklärung finden Sie direkt daneben.' }),
      k: name, u: '/leyes/' + l.id + '/texto', lw: 1, sv: null, l: [{ u: '/leyes/' + l.id + '/texto', t: L({ es: 'Texto completo', en: 'Full text', de: 'Vollständiger Text' }) + ' · ' + name }] });
    l.faq.forEach((f) => docs.push({ q: L(f.q) + ' · ' + name, a: L(f.a).split(/\n\s*\n/)[0], k: name, u: '/leyes/' + l.id, lw: 1, sv: (l.services || [])[0] || null, l: link }));
  });
  return docs;
}

// What goes to the browser: the same list without what can be worked out from the rest, because it is large. Ways of
// asking that share one answer go as one entry with q as a list, and a law's entries leave out the link to their own page.
// LeoMind.openLibrary() (public/js/leo-mind.js) puts it all back; a test holds the two together.
function pack(docs) {
  const out = [];
  let last = null, lastKey = '';
  for (const d of docs) {
    const { q, ...rest } = d;
    if (d.lw) {
      if (d.l.length === 1 && d.l[0].u === d.u.split('#')[0] && d.l[0].t === d.k) delete rest.l;
      out.push(d.lk === 'right' && d.a === q + ' (' + d.k + ')' ? rest : { q, ...rest });
      last = null;
      continue;
    }
    const key = d.id ? JSON.stringify(rest) : '';
    if (last && key && key === lastKey) { last.q = [].concat(last.q, q); continue; }
    last = { q, ...rest }; lastKey = key; out.push(last);
  }
  return out;
}

module.exports = { build, pack, ALSO };
