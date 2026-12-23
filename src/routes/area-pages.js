// One indexable hub page per practice area: /areas/:id.
const express = require('express');
const services = require('../../config/services');
const guides = require('../../config/guides');
const content = require('../../config/area-content');
const T = require('../tools');
const govFees = require('../../config/gov-fees');

const r = express.Router();

// The State's part beside each fee, as in the catalog: a sum when it is fixed, 'var' when it depends on the case
const govFixed = {};
for (const s of services.list) { const g = govFees.get(s.id), t = govFees.fixedTotal(g); if (t) govFixed[s.id] = t; else if (g && !g.none && t == null) govFixed[s.id] = 'var'; }

r.get('/areas/:id', (req, res, next) => {
  const area = services.areas.find((a) => a.id === req.params.id);
  const copy = area && content[area.id];
  if (!copy) return next(); // falls through to the site's 404
  const L = res.locals.L;
  const list = services.list.filter((s) => s.area === area.id);
  const ids = new Set(list.map((s) => s.id));
  res.render('area', {
    title: L(copy.h1),
    description: L(copy.description),
    area,
    copy,
    faqs: copy.faqs,
    services,
    areaServices: list,
    govFixed,
    areaGuides: guides.filter((g) => ids.has(g.service)),
    areaTools: (copy.tools || []).map((id) => T.catalog.find((t) => t.id === id)).filter(Boolean),
    otherAreas: services.areas.filter((a) => a.id !== area.id),
  });
});

module.exports = r;
