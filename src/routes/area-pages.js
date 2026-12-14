// One indexable hub page per practice area: /areas/:id.
const express = require('express');
const services = require('../../config/services');
const guides = require('../../config/guides');
const content = require('../../config/area-content');
const T = require('../tools');

const r = express.Router();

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
    areaGuides: guides.filter((g) => ids.has(g.service)),
    areaTools: (copy.tools || []).map((id) => T.catalog.find((t) => t.id === id)).filter(Boolean),
    otherAreas: services.areas.filter((a) => a.id !== area.id),
  });
});

module.exports = r;
