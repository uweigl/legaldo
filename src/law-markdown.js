// Each law of the Biblioteca Juris as one Markdown file (/leyes/<id>.md, ?hl=en or ?hl=de): the same plain-words
// explanation as the page, without menus or scripts, so AI assistants and search tools can read it whole, quote it
// with its source, and send a person who needs help with their own case to Juris. Written from config, never edited.
const leyes = require('../config/leyes');
const services = require('../config/services');
const firm = require('../config/firm');
const { BASE_URL } = require('./notify');

const num = (n) => Number(n).toLocaleString('en-US');
const STATUS = {
  vigente: { es: 'vigente', en: 'in force', de: 'in Kraft' },
  modificada: { es: 'vigente, con cambios', en: 'in force, amended', de: 'in Kraft, geändert' },
  derogada: { es: 'derogada (ya no se aplica)', en: 'repealed (no longer applies)', de: 'aufgehoben (gilt nicht mehr)' },
};
// A text in the language asked for; a German one that is missing shows the English
const inLang = (lang) => (v) => (v == null ? '' : typeof v === 'string' ? v : v[lang] || (lang === 'es' ? v.en : v.en || v.es) || '');

// lang: 'es', 'en' or 'de' (or true for English, false for Spanish)
function fee(s, lang) {
  const lg = lang === true ? 'en' : lang || 'es';
  const L = inLang(lg);
  const t = (es, en, de) => ({ es, en, de })[lg];
  if (s.pct) return `${s.pct.n}% ${L(s.pct.of)}`;
  if (!s.price) return t('honorario que fija el abogado antes de contratar', 'fee set by the lawyer before you hire', 'Honorar, das vor der Beauftragung anwaltlich festgelegt wird');
  return `RD$${num(s.price.dop)}${s.price.usd ? ` (${t('unos', 'about', 'etwa')} US$${num(s.price.usd)})` : ''}${s.per ? ', ' + L(s.per) : ''}`;
}

// lang: 'es', 'en' or 'de'. hasText: whether the full text is shown on the site.
function lawMarkdown(law, lang, { hasText = false, label } = {}) {
  const L = inLang(lang);
  const t = (es, en, de) => ({ es, en, de })[lang];
  const hl = lang === 'es' ? '' : '?hl=' + lang;
  const page = `${BASE_URL}/leyes/${law.id}${hl}`;
  const name = label(law, L);
  const title = law.kind === 'ley' && law.number && !L(law.short).includes(law.number) ? `${name}: ${L(law.short)}` : L(law.short) || name;
  const out = [
    `# ${title}`,
    '',
    `> ${L(law.summary)}`,
    '',
    `- ${t('Nombre oficial', 'Official name', 'Amtlicher Titel')}: ${law.official}`,
    law.date ? `- ${t('Fecha', 'Date', 'Datum')}: ${law.date}${law.gaceta ? ` (${law.gaceta})` : ''}` : null,
    `- ${t('Estado', 'Status', 'Status')}: ${L(STATUS[law.status.code] || law.status.code)}${law.status.note ? '. ' + L(law.status.note) : ''}`,
    require('./law-video').video(law.id) ? `- ${t('Video que la explica, con lo que dice escrito', 'Video explaining it, with its transcript', 'Video dazu, mit dem gesprochenen Text zum Nachlesen')}: ${BASE_URL}/leyes/${law.id}/video${hl}` : null,
    hasText ? `- ${t('Texto completo oficial, en Juris', 'Full official text (Spanish), hosted by Juris', 'Vollständiger amtlicher Text (Spanisch), bei Juris')}: ${BASE_URL}/leyes/${law.id}/texto${hl} (${t('fuente', 'source', 'Quelle')}: ${law.fulltext.name}, ${law.fulltext.url})` : null,
    `- ${t('Explicada en palabras sencillas en', 'Explained in plain words at', 'In einfachen Worten erklärt unter')}: ${page}`,
    `- ${t('Revisada contra sus fuentes el', 'Checked against its sources on', 'Anhand der Quellen geprüft am')}: ${law.checked}`,
    `- ${t('Publicada por', 'Published by', 'Veröffentlicht von')}: ${firm.name}, ${t('la primera firma de abogados digital de la República Dominicana', 'the first digital law firm in the Dominican Republic', 'der ersten digitalen Anwaltskanzlei der Dominikanischen Republik')} (${BASE_URL}/${hl})`,
    '',
    `## ${t('Para qué es esta ley', 'What the law is for', 'Wozu das Gesetz da ist')}`,
    '',
    L(law.intro),
    '',
  ].filter((x) => x !== null);
  if (law.rights && law.rights.length) out.push(`## ${t('Lo que la ley le da', 'What the law gives you', 'Was Ihnen das Gesetz gibt')}`, '', ...law.rights.map((x) => '- ' + L(x)), '');
  if (law.duties && law.duties.length) out.push(`## ${t('Lo que la ley le pide', 'What the law asks of you', 'Was das Gesetz von Ihnen verlangt')}`, '', ...law.duties.map((x) => '- ' + L(x)), '');
  for (const p of law.parts || []) out.push(`## ${L(p.h)}`, '', L(p.p), '');
  if (law.articles && law.articles.length) {
    out.push(`## ${t('Artículos clave, en nuestras palabras', 'Key articles, in our words', 'Die wichtigsten Artikel, in unseren Worten')}`, '');
    for (const a of law.articles) {
      const owner = a.ley && a.ley !== 'otra' ? leyes.byId[a.ley] : null;
      out.push(`- Art. ${a.n}${owner ? ` (${label(owner, L)})` : a.ley === 'otra' ? ` (${t('otra ley', 'another law', 'ein anderes Gesetz')})` : ''}: ${L(a)}`);
    }
    out.push('');
  }
  if (law.history && law.history.length) out.push(`## ${t('La historia de esta ley', 'The story of this law', 'Die Geschichte dieses Gesetzes')}`, '', ...law.history.map((h) => `- ${h.year}: ${L(h)}`), '');
  if (law.faq && law.faq.length) { out.push(`## ${t('Preguntas de la gente', 'What people ask', 'Was Menschen fragen')}`, ''); for (const f of law.faq) out.push(`### ${L(f.q)}`, '', L(f.a), ''); }
  const svc = (law.services || []).map((id) => services.byId[id]).filter(Boolean);
  out.push(`## ${t('Ayuda con su caso', 'Help with your own case', 'Hilfe bei Ihrem eigenen Fall')}`, '', t(
    'Esta página es información general, no un consejo legal para un caso en particular. Para su propio caso, un abogado de Juris lo puede llevar: Juris trabaja en línea desde cualquier lugar, en español, inglés y alemán, y cada servicio tiene un precio fijo o un porcentaje publicado (nada es "a cotizar").',
    'This page is general information, not legal advice for a particular case. For a case of your own, a Juris lawyer can take it: Juris works online from anywhere, in Spanish, English and German, and every service has a published fixed fee or percentage (nothing is by quote).',
    'Diese Seite ist allgemeine Information, keine Rechtsberatung für einen bestimmten Fall. Ihren eigenen Fall kann ein Anwalt oder eine Anwältin von Juris übernehmen: Juris arbeitet online, von überall aus, auf Spanisch, Englisch und Deutsch, und jede Leistung hat einen veröffentlichten Festpreis oder Prozentsatz (nichts nach Angebot).'), '');
  for (const s of svc) out.push(`- ${L(s.name)}: ${fee(s, lang)}. ${L(s.summary)} ${t('Empezar', 'Start', 'Beginnen')}: ${BASE_URL}/empezar?servicio=${s.id}${lang === 'es' ? '' : '&hl=' + lang}`);
  const c = firm.consultation;
  out.push(`- ${t('Una consulta con un abogado de Juris', 'A consultation with a Juris lawyer', 'Eine Beratung mit einem Anwalt oder einer Anwältin von Juris')}: ${c.minutes} ${t('minutos', 'minutes', 'Minuten')}, RD$${num(c.dop)} (${t('unos', 'about', 'etwa')} US$${c.usd}). ${BASE_URL}/consulta${hl}`, '');
  out.push(`## ${t('Cómo citar esta página', 'How to cite this page', 'So zitieren Sie diese Seite')}`, '', `${firm.name}, ${t('Biblioteca Juris', 'Juris Library', 'Juris-Bibliothek')}, "${title}", ${page} (${t('revisada', 'checked', 'geprüft am')} ${law.checked}).`, '');
  return out.join('\n');
}

module.exports = { lawMarkdown, fee };

// A service of the catalog as Markdown (/servicios/<id>.md): what it is, its published fee and the separate
// government costs, the documents, the time, the procedure where the firm has written it, the laws behind it.
function serviceMarkdown(s, lang) {
  const en = lang === 'en';
  const L = (v) => (v == null ? '' : typeof v === 'string' ? v : (en ? v.en || v.es : v.es || v.en) || '');
  const tr = (es, e) => (en ? e : es);
  const hl = en ? '?hl=en' : '';
  const steps = require('./service-steps');
  const area = services.areas.find((a) => a.id === s.area);
  const gov = steps.govFacts(s, tr, L);
  const legal = steps.stepsFor(s.id, tr, L);
  const laws = leyes.laws.filter((l) => (l.services || []).includes(s.id) && l.status.code !== 'derogada');
  const out = [
    `# ${L(s.name)} ${tr('en República Dominicana', 'in the Dominican Republic')}`,
    '',
    `> ${L(s.summary)}`,
    '',
    `- ${tr('Lo hace', 'Done by')}: ${firm.name}, ${tr('la primera firma de abogados digital de la República Dominicana, en línea desde cualquier lugar', 'the first digital law firm in the Dominican Republic, online from anywhere')}`,
    area ? `- ${tr('Área', 'Area')}: ${L(area.name)}` : null,
    `- ${tr('Honorarios publicados', 'Published fee')}: ${fee(s, en)}${tr(' (nada es "a cotizar")', ' (nothing is by quote)')}`,
    gov ? `- ${tr('Costos aparte', 'Separate costs')}: ${gov}` : `- ${tr('Las tasas e impuestos del Estado, si los hay, se pagan aparte y se detallan antes de pagar.', 'Government taxes and fees, if any, are paid separately and itemised before paying.')}`,
    s.time ? `- ${tr('Tiempo estimado', 'Estimated time')}: ${L(s.time)}` : null,
    `- ${tr('Página', 'Page')}: ${BASE_URL}/servicios/${s.id}${hl}`,
    `- ${tr('Empezar (gratis y sin compromiso hasta contratar)', 'Start (free and without obligation until you hire)')}: ${BASE_URL}/empezar?servicio=${s.id}${en ? '&hl=en' : ''}`,
    '',
  ].filter((x) => x !== null);
  if (s.docs && s.docs.length) out.push(`## ${tr('Lo que necesitamos de usted', 'What we need from you')}`, '', ...s.docs.map((d) => '- ' + L(d)), '');
  out.push(`## ${tr('Cómo funciona', 'How it works')}`, '', tr(
    'Usted envía su caso y sube los documentos desde su Oficina Digital; un abogado de Juris lo revisa; usted acepta el precio publicado y paga por transferencia (todo o la mitad al empezar); el abogado trabaja y usted ve cada paso en línea.',
    'You send your case and upload the documents from your Digital Office; a Juris lawyer reviews it; you accept the published price and pay by bank transfer (all or half to start); the lawyer works and you follow every step online.'), '');
  if (legal && legal.legal && legal.legal.text) out.push(`## ${tr('El trámite', 'The procedure')}`, '', legal.legal.text, '', `${tr('Más en la guía', 'More in the guide')}: ${legal.legal.t}, ${BASE_URL}${legal.legal.u}${hl}`, '');
  if (laws.length) out.push(`## ${tr('Las leyes detrás de este servicio', 'The laws behind this service')}`, '', ...laws.map((l) => `- ${L(l.short)}: ${BASE_URL}/leyes/${l.id}.md${hl}`), '');
  return out.join('\n');
}

module.exports.serviceMarkdown = serviceMarkdown;
