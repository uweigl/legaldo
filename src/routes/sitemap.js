// Crawl hygiene: robots.txt, the sitemaps and one canonical spelling per path (no trailing slash).
// Mounted first in server.js, so these answer before any other router.
const express = require('express');
const services = require('../../config/services');
const guides = require('../../config/guides');
const T = require('../tools');
const ai = require('../ai-review');
const tpl = require('../templates');
const sec = require('../security');
const { BASE_URL } = require('../notify');
const i18n = require('../i18n');

const r = express.Router();

// ---------- one URL per page ----------
// Express answers /servicios/ and /servicios alike, which gives search engines two addresses for one page.
// A single permanent redirect to the form without the slash settles it. Only GET and HEAD: a redirected POST would lose its body.
r.use((req, res, next) => {
  if ((req.method !== 'GET' && req.method !== 'HEAD') || req.path.length < 2 || !req.path.endsWith('/')) return next();
  // Rebuilt from a single leading slash so that //otro-sitio.com/ can never become a redirect off the site.
  const clean = '/' + req.path.replace(/^[/\\]+/, '').replace(/\/+$/, '');
  if (clean === '/' || clean.includes('\\')) return next();
  const q = req.originalUrl.indexOf('?');
  res.redirect(301, clean + (q === -1 ? '' : req.originalUrl.slice(q)));
});

// ---------- robots.txt ----------
// Private areas, account pages, search results and the language switch (a redirect) are not worth a crawler's time.
// The private ones also carry X-Robots-Tag: noindex from server.js.
const DISALLOW = ['/portal', '/admin', '/cuenta', '/documentos', '/buscar', '/buscar.json', '/glosario.json', '/leo.json', '/leo-pasos', '/ingresar', '/registro', '/recuperar', '/restablecer', '/salir', '/lang/'];

// Training and answer crawlers of the AI assistants (OpenAI, Anthropic, Google, Perplexity, Apple, Common Crawl, Meta…).
const AI_CRAWLERS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'anthropic-ai', 'Google-Extended', 'PerplexityBot', 'Perplexity-User', 'Applebot-Extended', 'CCBot', 'meta-externalagent', 'Amazonbot', 'DuckAssistBot', 'MistralAI-User', 'cohere-ai'];

r.get('/robots.txt', (req, res) => {
  // Outside production (a laptop, a preview or staging copy) nothing should be crawled: a second copy of the
  // site in a search index would compete with the real one. Production is NODE_ENV=production, as render.yaml sets.
  // AI crawlers are welcome on the public pages (the owner's choice): they are named so that it is explicit, and each
  // gets the same private paths closed, since a named group replaces the * group for that crawler.
  const rules = DISALLOW.map((p) => `Disallow: ${p}`).join('\n');
  const body = sec.PROD
    ? `User-agent: *\n${rules}\n\n${AI_CRAWLERS.map((a) => `User-agent: ${a}`).join('\n')}\nAllow: /\n${rules}\n\nSitemap: ${BASE_URL}/sitemap.xml\n`
    : 'User-agent: *\nDisallow: /\n';
  res.type('text/plain').send(body);
});

// ---------- sitemaps ----------
// /sitemap.xml is an index; the pages are in /sitemap-<section>-<language>.xml. Each language version has its own <url>
// with all its alternates, as Google asks, so one file with everything would pass 4 MB; split, a search console also
// says how many pages of each section and language are indexed.
// Pages for places come from config/places.js when it exists; read at request time so a missing or broken file costs nothing.
function places() {
  try {
    const p = require('../../config/places');
    const list = Array.isArray(p) ? p : (p && (p.list || p.places)) || [];
    return list.filter((x) => x && typeof x.slug === 'string' && x.slug);
  } catch {
    return [];
  }
}

// Every indexable public page. `lastmod` is given only where a real content date is stored; `langs` only for a page that
// is indexed in fewer languages than the site has (a law's official text: Spanish).
function entries() {
  const published = tpl.listTemplates({ publishedOnly: true }), first = tpl.firstOf(published);
  return [
    '/',
    '/servicios',
    ...services.list.filter((s) => s.id !== 'otro' && !require('./service-pages').DUPLICATE_OF[s.id]).map((s) => `/servicios/${s.id}`),
    ...services.areas.map((a) => `/areas/${a.id}`),
    ...(places().length ? ['/abogados'] : []),
    ...places().map((p) => `/abogados/${p.slug}`),
    '/preguntas',
    '/guias',
    ...guides.map((g) => `/guias/${g.id}`),
    '/glosario',
    ...require('./laws').paths(),
    ...require('./answers').paths(),
    '/herramientas',
    // The document review tool answers 404 unless it is switched on.
    ...T.catalog.filter((t) => t.id !== 'revisar-documento' || ai.enabled()).map((t) => `/herramientas/${t.id}`),
    ...T.questionPages().filter((x) => x.index).map((x) => x.path),
    // The template library is only listed once something is published in it.
    ...(published.length ? ['/plantillas'] : []),
    ...published.filter((t) => first[t.id] === t.id).map((t) => ({ path: `/plantillas/${t.id}`, lastmod: t.updated_at })),
    '/verificar',
    '/empezar',
    '/empezar/varios',
    '/consulta',
    '/nosotros',
    '/seguridad',
    '/contacto',
    '/privacidad',
    '/terminos',
  ].map((e) => (typeof e === 'string' ? { path: e } : e));
}

const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const day = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(iso || '') ? iso.slice(0, 10) : null);

// Which file a page goes in: the first that matches
const SECTIONS = [
  ['servicios', /^\/(servicios|areas|abogados)(\/|$)/],
  ['leyes', /^\/leyes(\/|$)/],
  ['respuestas', /^\/(respuestas|cifras)(\/|$)/],
  ['plantillas', /^\/plantillas(\/|$)/],
  ['guias', /^\/(guias|glosario|preguntas|herramientas)(\/|$)/],
  ['firma', /./],
];
const sectionOf = (p) => SECTIONS.find(([, re]) => re.test(p))[0];
const langsOf = (e) => (e.langs ? i18n.LIVE.filter((l) => e.langs.includes(l)) : i18n.LIVE);
const once = (list) => { const seen = new Set(); return list.filter((e) => !seen.has(e.path) && seen.add(e.path)); };
const address = (p) => BASE_URL + p.split('/').map(encodeURIComponent).join('/');
const inLang = (loc, l) => (l === 'es' ? loc : `${loc}?hl=${l}`);
const latest = (list) => list.map((e) => day(e.lastmod)).filter(Boolean).sort().pop();

r.get('/sitemap.xml', (req, res) => {
  const all = once(entries()), files = [];
  for (const [name] of SECTIONS) for (const l of i18n.LIVE) {
    const list = all.filter((e) => sectionOf(e.path) === name && langsOf(e).includes(l));
    if (!list.length) continue;
    const mod = latest(list);
    files.push(`  <sitemap><loc>${xml(`${BASE_URL}/sitemap-${name}-${l}.xml`)}</loc>${mod ? `<lastmod>${mod}</lastmod>` : ''}</sitemap>`);
  }
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${files.join('\n')}\n</sitemapindex>\n`);
});

r.get(/^\/sitemap-([a-z]+)-([a-z]{2})\.xml$/, (req, res, next) => {
  const [name, lang] = [req.params[0], req.params[1]];
  const list = once(entries()).filter((e) => sectionOf(e.path) === name && langsOf(e).includes(lang));
  if (!list.length) return next();
  const urls = list.map((e) => {
    const loc = address(e.path), lastmod = day(e.lastmod), langs = langsOf(e);
    const alt = (l, href) => `<xhtml:link rel="alternate" hreflang="${l}" href="${xml(href)}"/>`;
    return [
      `<url><loc>${xml(inLang(loc, lang))}</loc>`,
      ...(lastmod ? [`<lastmod>${lastmod}</lastmod>`] : []),
      // The same alternates the page itself prints (src/seo.js): Spanish is the bare address.
      ...(langs.length > 1 ? [...langs.map((l) => alt(l, inLang(loc, l))), alt('x-default', loc)] : []),
      '</url>',
    ].join('\n');
  });
  res.type('application/xml')
    .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
});

module.exports = r;
module.exports.entries = entries;
module.exports.langsOf = langsOf;
module.exports.address = address;
