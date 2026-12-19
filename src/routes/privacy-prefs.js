// Preferencias de privacidad: the visitor's yes or no to a visitor profile (src/visitor-profiles.js),
// from the banner (views/partials/visit-consent.ejs) or this page; and "Borrar mi historial de visitas".
const express = require('express');
const sec = require('../security');
const vp = require('../visitor-profiles');

const r = express.Router();

r.get('/privacidad/preferencias', (req, res) => {
  res.set('X-Robots-Tag', 'noindex');
  const tr = res.locals.tr;
  res.render('privacy-prefs', {
    title: tr('Preferencias de privacidad', 'Privacy preferences', 'Datenschutz-Einstellungen'),
    choice: vp.answer(req), linked: !!(req.user && req.user.role === 'client'), next: sec.safeNext(req.query.next, ''),
  });
});

r.post('/privacidad/preferencias', (req, res) => {
  // Only an explicit answer counts: a request without one changes nothing (a "no" deletes the history).
  if (!['si', 'no'].includes(req.body.respuesta)) return res.status(400).end();
  const yes = req.body.respuesta === 'si';
  vp.choose(req, res, yes);
  // From the banner with JavaScript: no page change.
  if (req.get('x-consent') === '1') return res.status(204).end();
  res.flash('ok', ...(yes
    ? ['Gracias. Recordaremos sus visitas en este navegador.', 'Thank you. We will remember your visits in this browser.', 'Danke. Wir merken uns Ihre Besuche in diesem Browser.']
    : ['Entendido. No guardamos un perfil de sus visitas.', 'Understood. We keep no profile of your visits.', 'Verstanden. Wir speichern kein Profil Ihrer Besuche.']));
  res.redirect(sec.safeNext(req.body.next, '/privacidad/preferencias'));
});

r.post('/privacidad/preferencias/borrar', (req, res) => {
  vp.forget(req);
  vp.choose(req, res, false);
  res.flash('ok', 'Su historial de visitas quedó borrado.', 'Your visit history has been deleted.', 'Ihr Besuchsverlauf wurde gelöscht.');
  res.redirect('/privacidad/preferencias');
});

module.exports = r;
