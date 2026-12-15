// One indexable landing page per service: /servicios/:id. Everything is generated from the catalog
// (config/services.js) plus the guides and glossary entries that point at the service.
const express = require('express');
const services = require('../../config/services');
const guides = require('../../config/guides');
const glossary = require('../../config/glossary');

const r = express.Router();

// "What usually comes next" lives in src/personal.js; it is used only if that module exports it.
const NEXT = require('../personal').NEXT || {};

const RELATED_MAX = 6;

// Other services worth showing: suggested next steps first, then neighbours from the same practice area
// (the ones listed right after this one in the catalog, wrapping around, so links spread evenly).
function related(s) {
  const out = [];
  const add = (x) => {
    if (x && x.id !== s.id && x.id !== 'otro' && x.area && !out.includes(x) && out.length < RELATED_MAX) out.push(x);
  };
  (NEXT[s.id] || []).forEach((id) => add(services.byId[id]));
  const same = services.list.filter((x) => x.area === s.area);
  const at = same.indexOf(s);
  for (let i = 1; i < same.length; i++) add(same[(at + i) % same.length]);
  return out;
}

// Meta description: the service summary plus a short true sentence about how the firm works, 120-160 characters.
function describe(s, lang) {
  const sum = s.summary[lang].trim();
  const fee = lang === 'en'
    ? (s.price || s.pct ? 'Fee published up front.' : 'Fee quoted in writing before you hire.')
    : (s.price || s.pct ? 'Honorarios publicados de antemano.' : 'Honorarios por escrito antes de contratar.');
  // Longest first: the first one that fits is used.
  const tails = lang === 'en'
    ? [
        `${fee} Online lawyers in the Dominican Republic, with progress you can follow in your portal.`,
        `${fee} Online lawyers in the Dominican Republic.`,
        'Online lawyers in the Dominican Republic, with progress you can follow in your portal.',
        'Online lawyers in the Dominican Republic.',
        'Dominican Republic.',
      ]
    : [
        `${fee} Abogados en línea en República Dominicana, con seguimiento desde su portal.`,
        `${fee} Abogados en línea en República Dominicana.`,
        'Abogados en línea en República Dominicana, con seguimiento desde su portal.',
        'Abogados en línea en República Dominicana.',
        'República Dominicana.',
      ];
  let out = sum;
  for (const t of tails) {
    if (`${sum} ${t}`.length <= 160) {
      out = `${sum} ${t}`;
      break;
    }
  }
  if (out.length > 160) out = out.slice(0, 160).replace(/\s+\S*$/, '').replace(/[,;:]$/, '') + '…';
  return out;
}

r.get('/servicios/:id', (req, res, next) => {
  const s = services.byId[req.params.id];
  if (!s && services.allById[req.params.id]) return res.redirect(301, '/servicios');   // retired (no subscriptions for now)
  // Unknown ids and the catch-all "otro" fall through to the normal 404.
  if (!s || s.id === 'otro' || !s.area) return next();
  const { L, lang } = res.locals;
  const name = L(s.name);
  // "X en República Dominicana" reads well for short names; long names, or names that already speak of
  // another country, take the country after a comma instead.
  const named = /dominican/i.test(name);
  const awkward = name.length > 48 || /pa[ií]s|exterior|extranjer|abroad|country|foreign|overseas/i.test(name);
  const title = named ? name
    : awkward ? `${name}, ${lang === 'en' ? 'Dominican Republic' : 'República Dominicana'}`
    : `${name} ${lang === 'en' ? 'in the Dominican Republic' : 'en República Dominicana'}`;
  res.render('service', {
    title,
    description: describe(s, lang === 'en' ? 'en' : 'es'),
    service: s,
    area: services.areas.find((a) => a.id === s.area),
    related: related(s),
    guides: guides.filter((g) => g.service === s.id),
    terms: glossary.filter((t) => t.service === s.id),
  });
});

module.exports = r;
