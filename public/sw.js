// Juris service worker: makes the Oficina Digital installable, shows push notices, and offers a calm
// page when there is no connection. Pages are never stored: they hold private case data. Only the
// site's public files (styles, scripts, pictures, fonts) are kept, to open faster.
'use strict';
const VERSION = 'juris-1';
const SHELL = ['/offline.html', '/css/style.css', '/img/app-192.png', '/img/logo-mark.svg', '/img/mascota-cara.svg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const PUBLIC_FILE = /^\/(css|js|img|fonts)\//;

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    // Always from the network; without one, the offline page
    e.respondWith(fetch(req).catch(() => caches.match('/offline.html')));
    return;
  }
  if (PUBLIC_FILE.test(url.pathname)) {
    // The stored copy at once, refreshed in the background
    e.respondWith(caches.open(VERSION).then((c) => c.match(req).then((hit) => {
      const net = fetch(req).then((res) => { if (res.ok && res.type === 'basic') c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    })));
  }
});

// A notice says only that something is waiting; the details are behind the sign-in.
self.addEventListener('push', (e) => {
  let m = {};
  try { m = e.data ? e.data.json() : {}; } catch (x) { m = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(m.title || 'Juris', {
    body: m.body || 'Hay novedades en su Oficina Digital.',
    icon: '/img/app-192.png',
    badge: '/img/app-badge-96.png',
    tag: m.tag || undefined,
    renotify: !!m.tag,
    data: { url: m.url || '/portal' },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || '/portal', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const w of list) if (new URL(w.url).origin === self.location.origin && 'focus' in w) return w.focus().then((f) => (f && 'navigate' in f ? f.navigate(target) : f));
    return self.clients.openWindow(target);
  }));
});
