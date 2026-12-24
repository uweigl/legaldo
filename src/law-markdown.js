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

// The Markdown copy says which page it is a copy of, so a search engine keeps the page and not the file
const pageUrl = (path, lang) => `${BASE_URL}${path}${lang === 'es' ? '' : '?hl=' + lang}`;
const canonical = (path, lang) => ({ Link: `<${pageUrl(path, lang)}>; rel="canonical"` });
const say = (lang) => (es, en, de) => ({ es, en, de })[lang] || en;

// A service of the catalog as Markdown (/servicios/<id>.md, ?hl=en or ?hl=de): what it is, its published fee and the
// separate government costs, the documents, the time, how it is paid, the procedure where the firm has written it, the
// guides and the laws behind it.
function serviceMarkdown(s, lang) {
  const L = inLang(lang), tr = say(lang), hl = lang === 'es' ? '' : '?hl=' + lang;
  const steps = require('./service-steps');
  const area = services.areas.find((a) => a.id === s.area);
  const gov = steps.govFacts(s, tr, L);
  const how = steps.stepsFor(s.id, tr, L);
  const legal = how && how.legal;
  const laws = leyes.laws.filter((l) => (l.services || []).includes(s.id) && l.status.code !== 'derogada');
  const guides = require('../config/guides').filter((g) => g.service === s.id);
  const booking = s.id === 'consulta-inicial';
  const out = [
    `# ${L(s.name)} ${tr('en República Dominicana', 'in the Dominican Republic', 'in der Dominikanischen Republik')}`,
    '',
    `> ${L(s.summary)}`,
    '',
    `- ${tr('Lo hace', 'Done by', 'Ausgeführt von')}: ${firm.name}, ${tr('la primera firma de abogados digital de la República Dominicana, en línea desde cualquier lugar', 'the first digital law firm in the Dominican Republic, online from anywhere', 'der ersten digitalen Anwaltskanzlei der Dominikanischen Republik, online von überall aus')}`,
    area ? `- ${tr('Área', 'Area', 'Bereich')}: ${L(area.name)}` : null,
    `- ${tr('Honorarios publicados', 'Published fee', 'Veröffentlichtes Honorar')}: ${fee(s, lang)}${tr(' (nada es "a cotizar")', ' (nothing is by quote)', ' (nichts nach Angebot)')}`,
    gov ? `- ${tr('Costos aparte', 'Separate costs', 'Gesonderte Kosten')}: ${gov}` : `- ${tr('Las tasas e impuestos del Estado, si los hay, se pagan aparte y se detallan antes de pagar.', 'Government taxes and fees, if any, are paid separately and itemised before paying.', 'Steuern und Gebühren des Staates, falls welche anfallen, werden gesondert gezahlt und vor der Zahlung einzeln aufgeführt.')}`,
    s.time ? `- ${tr('Tiempo estimado', 'Estimated time', 'Geschätzte Dauer')}: ${L(s.time)}` : null,
    `- ${tr('Página', 'Page', 'Seite')}: ${BASE_URL}/servicios/${s.id}${hl}`,
    booking ? `- ${tr('Agendar', 'Book', 'Buchen')}: ${BASE_URL}/consulta${hl}`
      : `- ${tr('Empezar (gratis y sin compromiso hasta contratar)', 'Start (free and without obligation until you hire)', 'Beginnen (kostenlos und unverbindlich bis zur Beauftragung)')}: ${BASE_URL}/empezar?servicio=${s.id}${hl.replace('?', '&')}`,
    '',
  ].filter((x) => x !== null);
  if (s.docs && s.docs.length) out.push(`## ${tr('Lo que necesitamos de usted', 'What we need from you', 'Was wir von Ihnen brauchen')}`, '', ...s.docs.map((d) => '- ' + L(d)), '');
  if (!booking) out.push(`## ${tr('Cómo funciona', 'How it works', 'So funktioniert es')}`, '', tr(
    'Usted envía su caso y sube los documentos desde su Oficina Digital; un abogado de Juris lo revisa; usted acepta el precio publicado y paga; el abogado trabaja y usted ve cada paso en línea.',
    'You send your case and upload the documents from your Digital Office; a Juris lawyer reviews it; you accept the published price and pay; the lawyer works and you follow every step online.',
    'Sie senden Ihren Fall und laden die Dokumente in Ihrem Digitalen Büro hoch; ein Anwalt oder eine Anwältin von Juris prüft ihn; Sie nehmen den veröffentlichten Preis an und zahlen; dann beginnt die Arbeit, und Sie verfolgen jeden Schritt online.'), '');
  if (!booking && how && how.facts && how.facts.pay) out.push(`${tr('Cómo se paga', 'How it is paid', 'So wird gezahlt')}: ${how.facts.pay}`, '');
  if (legal && legal.text) out.push(`## ${tr('El trámite', 'The procedure', 'Das Verfahren')}`, '', legal.text, '');
  if (guides.length) out.push(`## ${tr('Guías', 'Guides', 'Ratgeber')}`, '', ...guides.map((g) => `- ${L(g.title)}: ${BASE_URL}/guias/${g.id}.md${hl}`), '');
  else if (legal && legal.u) out.push(`${tr('Más en la guía', 'More in the guide', 'Mehr im Ratgeber')}: ${legal.t}, ${BASE_URL}${legal.u}${hl}`, '');
  if (laws.length && !booking) out.push(`## ${tr('Las leyes detrás de este servicio', 'The laws behind this service', 'Die Gesetze hinter dieser Leistung')}`, '', ...laws.map((l) => `- ${L(l.short)}: ${BASE_URL}/leyes/${l.id}.md${hl}`), '');
  return out.join('\n');
}

// A legal guide as Markdown (/guias/<id>.md): the same text, steps, laws and official pages as the page
function guideMarkdown(g, lang) {
  const L = inLang(lang), tr = say(lang), hl = lang === 'es' ? '' : '?hl=' + lang;
  const s = services.byId[g.service], page = pageUrl(`/guias/${g.id}`, lang);
  const out = [`# ${L(g.title)}`, '', `> ${L(g.summary)}`, '', `- ${tr('Página', 'Page', 'Seite')}: ${page}`, `- ${tr('Escrita por', 'Written by', 'Verfasst von')}: ${firm.name}, ${L(firm.descriptor)}, ${tr('República Dominicana', 'Dominican Republic', 'Dominikanische Republik')}`, ''];
  for (const [h, p] of g.sections) out.push(`## ${L(h)}`, '', L(p), '');
  if (g.steps && g.steps.length) out.push(`## ${tr('Paso a paso', 'Step by step', 'Schritt für Schritt')}`, '', ...g.steps.map((x, i) => `${i + 1}. ${L(x.text)}`), '');
  const laws = (g.laws || []).map((id) => leyes.byId[id]).filter(Boolean);
  if (laws.length) out.push(`## ${tr('Las leyes de esta guía', 'The laws in this guide', 'Die Gesetze zu diesem Ratgeber')}`, '', ...laws.map((l) => `- ${L(l.short)}: ${BASE_URL}/leyes/${l.id}.md${hl}`), '');
  if (g.sources && g.sources.length) out.push(`## ${tr('Páginas oficiales consultadas', 'Official pages consulted', 'Eingesehene amtliche Seiten')}`, '', ...g.sources.map(([t, u]) => `- ${L(t)}: ${u}`), '');
  if (s && s.area) out.push(`## ${tr('Ayuda con su caso', 'Help with your own case', 'Hilfe bei Ihrem eigenen Fall')}`, '', `- ${L(s.name)}: ${fee(s, lang)}. ${L(s.summary)} ${BASE_URL}/servicios/${s.id}${hl}`, '');
  out.push(tr('Información general, no asesoría para un caso particular.', 'General information, not legal advice for a particular case.', 'Allgemeine Information, keine Rechtsberatung für einen bestimmten Fall.'), '');
  return out.join('\n');
}

module.exports = { lawMarkdown, serviceMarkdown, guideMarkdown, canonical, inLang, say, fee };
