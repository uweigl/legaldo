// schema.org structured data (JSON-LD). Pure functions: they take the view's locals and return plain objects.
// Honesty rules apply here as everywhere: nothing is stated that the page itself does not show, placeholders in
// config/firm.js are never emitted, and there are no ratings, reviews or opening-hours claims.
const firm = require('../config/firm');
const services = require('../config/services');
const ready = require('./ready');
const { BASE_URL } = require('./notify');

const PRIVATE = /^\/(portal|admin|cuenta|documentos)(\/|$)/;
// Sections that have a page of their own, so a crumb can link to them. /areas has no index page.
const SECTIONS = {
  servicios: { es: 'Servicios y precios', en: 'Services & pricing', de: 'Leistungen und Preise' },
  guias: { es: 'Guías legales', en: 'Legal guides', de: 'Rechtsratgeber' },
  leyes: { es: 'Biblioteca Juris', en: 'Juris Library', de: 'Juris-Bibliothek' },
  glosario: { es: 'Glosario legal', en: 'Legal glossary', de: 'Rechtsglossar' },
  herramientas: { es: 'Herramientas gratuitas', en: 'Free tools', de: 'Kostenlose Werkzeuge' },
  plantillas: { es: 'Plantillas de documentos', en: 'Document templates', de: 'Dokumentvorlagen' },
  respuestas: { es: 'Preguntas legales', en: 'Legal questions', de: 'Rechtsfragen' },
  abogados: { es: 'Abogados por ciudad', en: 'Lawyers by city', de: 'Anwälte nach Stadt' },
  preguntas: { es: 'Preguntas frecuentes', en: 'Common questions', de: 'Häufige Fragen' },
};

const FIRM_ID = `${BASE_URL}/#firma`;
const SITE_ID = `${BASE_URL}/#sitio`;
const COUNTRY = { '@type': 'Country', name: 'República Dominicana', identifier: 'DO' };

// A bilingual {es, en} value or a plain string, as text in the page's language. Empty string when there is nothing.
const text = (v, lang) => {
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v).trim();
  if (typeof v === 'object') return String(v[lang] || (lang === 'de' ? v.en : '') || v.es || v.en || '').trim();
  return '';
};
// Drops undefined, null, '' and empty arrays so no property is emitted without a value.
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null && v !== '' && !(Array.isArray(v) && !v.length)));
const absolute = (path) => BASE_URL + (path === '/' ? '/' : String(path || '/').replace(/\/+$/, ''));
// The address of a page in one language, the same its canonical gives (src/seo.js): what a node says in German belongs to ?hl=de.
const inLang = (path, lang) => absolute(path) + (lang && lang !== 'es' ? '?hl=' + lang : '');

function lawyer(has) {
  const full = String((firm.lawyer && firm.lawyer.name) || '').trim();
  if (!full) return undefined;
  const m = /^(Lic(?:da|do)?\.|Dra?\.)\s+(.+)$/i.exec(full);
  return clean({
    '@type': 'Person',
    name: m ? m[2] : full,
    honorificPrefix: m ? m[1] : undefined,
    worksFor: { '@id': FIRM_ID },
    identifier: has.bar ? firm.lawyer.bar : undefined,
  });
}

function legalService(lang, has, place) {
  const areaServed = [COUNTRY];
  const placeName = place && text(place.name || place.title, lang);
  if (placeName) areaServed.push({ '@type': 'Place', name: placeName });
  return clean({
    '@type': 'LegalService',
    '@id': FIRM_ID,
    name: firm.name,
    alternateName: `${firm.name} · ${text(firm.descriptor, lang)}`,
    url: `${BASE_URL}/`,
    slogan: text(firm.claim, lang),
    logo: `${BASE_URL}/img/logo-mark.svg`,
    image: `${BASE_URL}/img/logo-mark.svg`,
    areaServed,
    availableLanguage: require('./i18n').LIVE,
    // The building and avenue from config/firm.js; the suite is added there once the office is assigned.
    address: { '@type': 'PostalAddress', streetAddress: firm.street, addressLocality: firm.city, addressCountry: 'DO' },
    telephone: has.phone ? `+${String(firm.whatsapp).replace(/\D/g, '')}` : undefined,
    email: has.email ? firm.email : undefined,
    employee: lawyer(has),
  });
}

const webSite = () => ({
  '@type': 'WebSite',
  '@id': SITE_ID,
  url: `${BASE_URL}/`,
  name: firm.name,
  inLanguage: require('./i18n').LIVE,
  publisher: { '@id': FIRM_ID },
});

// Home > section (when it has its own page) > this page. Nothing on the home page itself.
function breadcrumbs(path, lang, title) {
  const parts = String(path || '/').split('/').filter(Boolean);
  if (!parts.length) return null;
  const items = [{ name: lang === 'en' ? 'Home' : lang === 'de' ? 'Startseite' : 'Inicio', url: inLang('/', lang) }];
  parts.forEach((seg, i) => {
    const url = inLang('/' + parts.slice(0, i + 1).join('/'), lang);
    const last = i === parts.length - 1;
    if (i === 0 && SECTIONS[seg] && !last) items.push({ name: text(SECTIONS[seg], lang), url });
    else if (i === 1 && parts[0] === 'herramientas' && !last) {
      // A tool's long-tail page sits under the tool itself.
      const t = require('./tools').catalog.find((x) => x.id === seg);
      if (t) items.push({ name: text(t.name, lang), url });
    }
    else if (i === 1 && parts[0] === 'leyes' && !last) {
      // The full text and the video of a law sit under its explanation.
      const l = require('../config/leyes').byId[seg];
      if (l) items.push({ name: text(l.short, lang), url });
    }
    else if (last) {
      const name = text(title, lang) || (i === 0 && SECTIONS[seg] ? text(SECTIONS[seg], lang) : '');
      if (name) items.push({ name, url });
    }
  });
  if (items.length < 2) return null;
  return {
    '@type': 'BreadcrumbList',
    '@id': `${inLang(path, lang)}#migas`,
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })),
  };
}

function service(s, lang, url) {
  if (!s || !s.id || !text(s.name, lang)) return null;
  const area = services.areas.find((a) => a.id === s.area);
  const dop = s.price && Number(s.price.dop);
  const per = text(s.per, lang);
  return clean({
    '@type': 'Service',
    '@id': `${url}#servicio`,
    name: text(s.name, lang),
    description: text(s.summary, lang),
    serviceType: area ? text(area.name, lang) : undefined,
    url,
    provider: { '@id': FIRM_ID },
    areaServed: COUNTRY,
    // Only a published fee becomes an offer; "by quote" services carry none. Government fees are billed apart.
    offers: dop > 0 ? clean({
      '@type': 'Offer',
      url,
      price: dop,
      priceCurrency: 'DOP',
      priceSpecification: per ? { '@type': 'UnitPriceSpecification', price: dop, priceCurrency: 'DOP', unitText: per } : undefined,
    }) : undefined,
  });
}

// No dates and no personal author: the guides carry neither, so none is claimed.
function article(g, lang, url) {
  if (!g || !text(g.title, lang)) return null;
  return clean({
    '@type': 'Article',
    '@id': `${url}#articulo`,
    headline: text(g.title, lang).slice(0, 110),
    description: text(g.summary, lang),
    inLanguage: lang,
    url,
    mainEntityOfPage: url,
    image: `${BASE_URL}/img/social.png`,
    articleSection: Array.isArray(g.sections) ? g.sections.map((sec) => text(Array.isArray(sec) ? sec[0] : sec && sec.title, lang)).filter(Boolean) : undefined,
    author: { '@id': FIRM_ID },
    publisher: { '@id': FIRM_ID },
    isPartOf: { '@id': SITE_ID },
  });
}

// The law itself is one thing in every language: one @id, on its Spanish page.
const lawId = (l) => `${BASE_URL}/leyes/${l.id}#ley`;

// A Dominican law page: the law itself (schema.org Legislation) and our plain-words explanation of it (an Article
// about it). Only what the page shows: number, official title, date and status when the sources give them.
function legislation(l, lang, url) {
  if (!l || !l.id) return null;
  const status = { vigente: 'https://schema.org/InForce', modificada: 'https://schema.org/InForce', derogada: 'https://schema.org/NotInForce' }[l.status && l.status.code];
  const law = clean({
    '@type': 'Legislation',
    '@id': lawId(l),
    name: l.official,
    alternateName: text(l.short, 'es'),
    legislationIdentifier: l.number ? `Ley ${l.number}` : undefined,
    legislationType: { ley: 'Ley', codigo: 'Código', constitucion: 'Constitución' }[l.kind],
    legislationDate: l.date || undefined,
    legislationJurisdiction: COUNTRY,
    legislationLegalForce: status,
    inLanguage: 'es',
    sameAs: (l.sources || []).map((s) => s.url).filter((u) => /^https:/.test(u)).slice(0, 3),
    // the full text we host (/leyes/<id>/texto), once it is shown (an OCR copy waits for a person's check)
    workExample: l.fulltext && !(l.fulltext.ocr && !l.fulltext.checkedBy) ? {
      '@type': 'LegislationObject', url: `${BASE_URL}/leyes/${l.id}/texto`, encodingFormat: 'text/html', inLanguage: 'es',
      legislationLegalValue: 'https://schema.org/UnofficialLegalValue', isBasedOn: l.fulltext.url,
    } : undefined,
  });
  const explained = clean({
    '@type': 'Article',
    '@id': `${url}#articulo`,
    headline: text(l.short, lang).slice(0, 110),
    description: text(l.summary, lang),
    inLanguage: lang === 'de' && !require('../config/leyes').hasGerman(l) ? 'en' : lang,
    url,
    mainEntityOfPage: url,
    image: `${BASE_URL}/img/leyes/${l.id}.webp`,
    about: { '@id': lawId(l) },
    articleSection: (l.parts || []).map((p) => text(p.h, lang)).filter(Boolean),
    dateModified: l.checked || undefined,
    citation: (l.sources || []).map((s) => s.url),
    author: { '@id': FIRM_ID },
    publisher: { '@id': FIRM_ID },
    isPartOf: { '@id': SITE_ID },
  });
  return [law, explained];
}

// One question of the library on its own page (/respuestas/<slug>): what it rests on and when it was checked
function answerPage(it, title, lang, url) {
  const l = it.law;
  return clean({
    '@type': 'Article', '@id': `${url}#articulo`, headline: String(title).slice(0, 110), description: text(it.a, lang), inLanguage: lang === 'de' && !it.a.de ? 'en' : lang, url, mainEntityOfPage: url,
    image: `${BASE_URL}/img/leyes/${l.id}.webp`,
    about: clean({ '@type': 'Legislation', '@id': lawId(l), name: l.official, legislationIdentifier: l.number ? `Ley ${l.number}` : undefined, legislationJurisdiction: COUNTRY }),
    dateModified: l.checked || undefined, citation: (l.sources || []).map((s) => s.url),
    author: { '@id': FIRM_ID }, publisher: { '@id': FIRM_ID }, isPartOf: { '@id': SITE_ID },
  });
}

function faqPage(faqs, lang, url) {
  if (!Array.isArray(faqs)) return null;
  const mainEntity = faqs
    .map((f) => ({ q: f && text(f.q, lang), a: f && text(f.a, lang) }))
    .filter((f) => f.q && f.a)
    .map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }));
  if (!mainEntity.length) return null;
  return { '@type': 'FAQPage', '@id': `${url}#preguntas`, inLanguage: lang, mainEntity };
}

function termSet(terms, lang, url, title) {
  if (!Array.isArray(terms)) return null;
  const set = `${url}#glosario`;
  const hasDefinedTerm = terms
    .filter((t) => t && t.term && text(t.def, lang))
    .map((t) => clean({
      '@type': 'DefinedTerm',
      // The Spanish term is the legal one; in English it is shown with its translation.
      name: lang !== 'es' && (t[lang] || t.en) ? t[lang] || t.en : t.term,
      alternateName: lang !== 'es' && (t[lang] || t.en) ? t.term : undefined,
      description: text(t.def, lang),
      url: `${url}#${encodeURIComponent(t.term)}`,
      inDefinedTermSet: set,
    }));
  if (!hasDefinedTerm.length) return null;
  return clean({ '@type': 'DefinedTermSet', '@id': set, name: text(title, lang) || text(SECTIONS.glosario, lang), inLanguage: lang, url, hasDefinedTerm });
}

// The whole graph for one page, or null when the page must carry no structured data (private areas, error pages).
function graph(locals = {}) {
  const path = String(locals.path || '/');
  if (PRIVATE.test(path) || locals.code) return null;
  const lang = require('./i18n').isLive(locals.lang) ? locals.lang : 'es';
  const has = locals.has || ready();
  const url = inLang(path, lang);
  const place = /^\/abogados\/[^/]+\/?$/.test(path) ? locals.place : null;
  const nodes = [legalService(lang, has, place), webSite(), breadcrumbs(path, lang, locals.title)];
  if (/^\/servicios\/[^/]+\/?$/.test(path)) nodes.push(service(locals.service, lang, url));
  if (/^\/guias\/[^/]+\/?$/.test(path)) nodes.push(article(locals.guide, lang, url));
  if (/^\/leyes\/[^/]+\/?$/.test(path) && locals.law) nodes.push(...(legislation(locals.law, lang, url) || []));
  if (/^\/leyes\/[^/]+\/texto\/?$/.test(path) && locals.law) nodes.push((legislation(locals.law, lang, url) || [])[0]);
  if ((/^\/leyes\/[^/]+\/?$/.test(path) && locals.law && locals.video) || (/^\/leyes\/[^/]+\/video\/?$/.test(path) && locals.law && locals.v)) nodes.push(videoObject(locals.law, locals.video || locals.v, lang));
  if (/^\/respuestas\/[^/]+\/?$/.test(path) && locals.answer) nodes.push(answerPage(locals.answer, locals.title, lang, url));
  const toolId = (/^\/herramientas\/([a-z0-9-]+)/.exec(path) || [])[1];
  const tool = toolId && require('./tools').catalog.find((t) => t.id === toolId);
  if (tool) nodes.push({ '@type': 'WebApplication', '@id': `${inLang('/herramientas/' + tool.id, lang)}#app`, name: text(tool.name, lang), description: text(tool.text, lang), url: inLang('/herramientas/' + tool.id, lang), applicationCategory: 'UtilitiesApplication', operatingSystem: 'Web', inLanguage: lang, isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'DOP' }, publisher: { '@id': FIRM_ID } });
  if (/^\/glosario\/?$/.test(path)) nodes.push(termSet(locals.terms, lang, url, locals.title));
  // The questions marked up must be the ones the page shows, so this only fires where a route passes `faqs`.
  if (path === '/' || /^\/preguntas\/?$/.test(path) || /^\/servicios\/[^/]+\/?$/.test(path) || /^\/areas\/[^/]+\/?$/.test(path) || /^\/leyes\/[^/]+\/?$/.test(path) || /^\/respuestas\/[^/]+\/?$/.test(path) || (tool && path === '/herramientas/' + tool.id)) nodes.push(faqPage(locals.faqs, lang, url));
  return { '@context': 'https://schema.org', '@graph': nodes.filter(Boolean) };
}

// A law's explainer video (config/law-videos.js), on its own page and on the law's: served from our site, with the
// transcript it speaks (src/law-video.js), about the law it explains
function videoObject(l, v, lang) {
  if (!l || !v || !v.file) return null;
  const abs = (p) => (/^https?:/.test(p) ? p : `${BASE_URL}${p}`);
  const vl = v.lang || 'es', page = `${BASE_URL}/leyes/${l.id}/video${vl === 'es' ? '' : '?hl=' + vl}`;
  const name = l.kind === 'ley' && l.number ? `${{ es: 'Ley', en: 'Law', de: 'Gesetz' }[vl]} ${l.number}: ${text(l.short, vl)}` : text(l.short, vl);
  return clean({
    '@type': 'VideoObject',
    '@id': `${page}#video`,
    name: `${name}, ${{ es: 'explicada fácil', en: 'explained simply', de: 'einfach erklärt' }[vl]}`,
    description: text(l.summary, v.lang || 'es'),
    thumbnailUrl: abs(v.poster || `/img/leyes/${l.id}.webp`),
    uploadDate: v.uploaded || undefined,
    duration: v.seconds ? `PT${Math.floor(v.seconds / 60)}M${v.seconds % 60}S` : undefined,
    contentUrl: abs(v.file),
    url: page,
    inLanguage: v.lang || 'es',
    transcript: require('./law-video').transcript(l, v),
    about: { '@id': `${BASE_URL}/leyes/${l.id}#ley` },
    publisher: { '@id': FIRM_ID },
    isAccessibleForFree: true,
  });
}

// Safe inside <script>: no "<" survives, so "</script>" and "<!--" cannot end or confuse the block.
const serialize = (obj) => JSON.stringify(obj).replace(/[<\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));

function script(locals) {
  let g = null;
  try { g = graph(locals); } catch { g = null; }
  return g ? `<script type="application/ld+json">${serialize(g)}</script>` : '';
}

module.exports = { graph, script, serialize, breadcrumbs, legalService, webSite, service, article, legislation, videoObject, faqPage, termSet };
