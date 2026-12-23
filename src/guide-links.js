// The name of a page of ours, from its address, for the links in a guide's steps (config/guide-steps.js): the same name
// that page carries in the catalog, so a renamed service or tool never leaves an old name behind. Null when there is none.
const services = require('../config/services');
const guides = require('../config/guides');
const T = require('./tools');

const pages = new Map(T.questionPages().map((p) => [p.path, p.title]));
module.exports = (href) => {
  const [, kind, id] = href.split('/');
  if (pages.has(href)) return pages.get(href);
  if (href.split('/').length !== 3) return null;
  if (kind === 'servicios') return (services.byId[id] || {}).name || null;
  if (kind === 'areas') return (services.areas.find((a) => a.id === id) || {}).name || null;
  if (kind === 'herramientas') return (T.catalog.find((t) => t.id === id) || {}).name || null;
  if (kind === 'guias') return (guides.find((g) => g.id === id) || {}).title || null;
  return null;
};
