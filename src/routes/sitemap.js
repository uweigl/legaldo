// Crawl hygiene: robots.txt, sitemap.xml and one canonical spelling per path (no trailing slash).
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

// ---------- sitemap.xml ----------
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

// Every indexable public page. `lastmod` is given only where a real content date is stored.
function entries() {
  const published = tpl.listTemplates({ publishedOnly: true });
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
    ...published.map((t) => ({ path: `/plantillas/${t.id}`, lastmod: t.updated_at })),
    '/verificar',
    '/empezar',
    '/empezar/varios',
    '/nosotros',
    '/seguridad',
    '/contacto',
    '/privacidad',
    '/terminos',
  ].map((e) => (typeof e === 'string' ? { path: e } : e));
}

const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const day = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(iso || '') ? iso.slice(0, 10) : null);

r.get('/sitemap.xml', (req, res) => {
  const seen = new Set();
  const urls = entries()
    .filter((e) => !seen.has(e.path) && seen.add(e.path))
    .map((e) => {
      const loc = BASE_URL + e.path.split('/').map(encodeURIComponent).join('/');
      const alt = (lang, href) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${xml(href)}"/>`;
      const lastmod = day(e.lastmod);
      return [
        '  <url>',
        `    <loc>${xml(loc)}</loc>`,
        ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
        // The same alternates the page itself prints (src/seo.js): Spanish is the bare address.
        ...i18n.LIVE.map((l) => alt(l, l === 'es' ? loc : `${loc}?hl=${l}`)),
        alt('x-default', loc),
        '  </url>',
      ].join('\n');
    });
  res
    .type('application/xml')
    .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
});

module.exports = r;
module.exports.entries = entries;
