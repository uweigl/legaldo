// Pages for where clients are: /abogados (index) and /abogados/:slug.
// The firm works online from Santo Domingo; the content in config/places.js never claims a local office.
const express = require('express');
const places = require('../../config/places');
const services = require('../../config/services');
const { officesFor } = require('../../config/public-offices');

const r = express.Router();
const bySlug = new Map(places.map((p) => [p.slug, p]));
const areaById = Object.fromEntries(services.areas.map((a) => [a.id, a]));

r.get('/abogados', (req, res) => {
  const { tr } = res.locals;
  res.render('places', {
    title: tr('Abogados en línea, esté donde esté', 'Lawyers online, wherever you are', 'Anwälte online, wo immer Sie sind'),
    description: tr(
      'Firma de abogados dominicana que trabaja en línea desde Santo Domingo, para personas en cualquier ciudad del país y para dominicanos e inversionistas en el exterior. Solo derecho dominicano.',
      'Dominican law firm working online from Santo Domingo, for people in any Dominican city and for Dominicans and investors abroad. Dominican law only.',
      'Dominikanische Anwaltskanzlei, die online von Santo Domingo aus arbeitet, für Menschen in jeder Stadt des Landes und für Dominikaner und Investoren im Ausland. Nur dominikanisches Recht.',
    ),
    places,
  });
});

r.get('/abogados/:slug', (req, res, next) => {
  const place = bySlug.get(req.params.slug);
  if (!place) return next();
  const { L } = res.locals;
  res.render('place', {
    title: L(place.h1),
    description: L(place.description),
    place,
    local: officesFor(place.slug),
    placeServices: place.services.map((id) => services.byId[id]).filter(Boolean),
    placeAreas: place.areas.map((id) => areaById[id]).filter(Boolean),
    others: places.filter((p) => p.kind === place.kind && p.slug !== place.slug),
  });
});

module.exports = r;
