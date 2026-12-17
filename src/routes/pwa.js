// The Oficina Digital as an installable app: the install-and-notices page, and the push subscription endpoints.
// The manifest (public/manifest.webmanifest) and the service worker (public/sw.js) are static files.
'use strict';
const express = require('express');
const sec = require('../security');
const push = require('../push');

const r = express.Router();

// The public half of the server's push key, for PushManager.subscribe
r.get('/push/clave', (req, res) => {
  res.set('Cache-Control', 'no-store');
  try { res.json({ key: push.keys().publicKey }); } catch (e) { res.status(503).json({ error: 'push-off' }); }
});

r.post('/push/alta', sec.requireAuth, (req, res) => {
  const s = push.clean(req.body || {});
  if (!s) return res.status(400).json({ ok: false });
  push.subscribe(req.user.id, s);
  res.json({ ok: true, devices: push.count(req.user.id) });
});

r.post('/push/baja', sec.requireAuth, (req, res) => {
  push.unsubscribe(req.user.id, req.body && req.body.endpoint);
  res.json({ ok: true, devices: push.count(req.user.id) });
});

// "Send me a test notice": only to this person's own devices, at most once a minute
const lastTest = new Map();
r.post('/push/prueba', sec.requireAuth, (req, res) => {
  const t = lastTest.get(req.user.id) || 0;
  if (Date.now() - t < 60 * 1000) return res.status(429).json({ ok: false });
  lastTest.set(req.user.id, Date.now());
  const tr = res.locals.tr;
  push.send(req.user.id, {
    title: require('../../config/firm').name,
    body: tr('Los avisos funcionan en este dispositivo. Así le avisaremos cuando haya algo nuevo en su Oficina Digital.', 'Notices work on this device. This is how we will tell you when something new is in your Digital Office.', 'Benachrichtigungen funktionieren auf diesem Gerät. So sagen wir Ihnen Bescheid, wenn es in Ihrem Digitalen Büro etwas Neues gibt.'),
    url: '/portal/app',
    tag: 'test',
  });
  res.json({ ok: true });
});

r.get('/portal/app', sec.requireAuth, (req, res) => {
  res.render('portal/app', { title: res.locals.tr('Su Oficina Digital como app', 'Your Digital Office as an app', 'Ihr Digitales Büro als App'), devices: push.count(req.user.id) });
});

module.exports = r;
