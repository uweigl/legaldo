// The page shown without a connection (public/offline.html): one language at a time, what kind of failure it is,
// and back to the page asked for as soon as the site answers. Kept by the service worker with that page.
(function () {
  'use strict';
  var all = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var LIVE = ['es', 'en', 'de'];
  var show = function (l) {
    document.documentElement.lang = l;
    all('[data-l]').forEach(function (d) { d.hidden = d.dataset.l !== l; });
    all('[data-to]').forEach(function (b) { b.hidden = b.dataset.to === l; });
    var h = document.querySelector('[data-l="' + l + '"] h1 span:not([hidden]), [data-l="' + l + '"] h2 span:not([hidden])');
    if (h) document.title = h.textContent + ' · Juris';
  };
  // The site's own language choice is in a cookie no script can read: the address says it, or the device does
  var hl = new URLSearchParams(location.search).get('hl');
  var lang = [hl].concat(navigator.languages || [navigator.language]).map(function (x) { return String(x || '').slice(0, 2).toLowerCase(); }).filter(function (x) { return LIVE.indexOf(x) >= 0; })[0] || 'es';
  // The device has a network and yet the site did not answer: do not blame its internet
  var kind = function () { var net = !navigator.onLine; all('[data-net]').forEach(function (x) { x.hidden = !net; }); all('[data-site]').forEach(function (x) { x.hidden = net; }); show(lang); };
  all('[data-auto]').forEach(function (x) { x.hidden = false; });
  document.querySelector('.offline-langs').hidden = false;
  all('[data-to]').forEach(function (b) { b.addEventListener('click', function () { lang = b.dataset.to; show(lang); var go = document.querySelector('[data-l="' + lang + '"] .btn'); if (go) go.focus(); }); });

  var again = function () { if (location.pathname === '/offline.html') location.replace('/'); else location.reload(); };
  all('.btn').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); again(); }); });
  var busy = false;
  var look = function () {
    if (busy || document.hidden || !navigator.onLine) return;
    busy = true;
    fetch('/salud', { cache: 'no-store' }).then(function (r) { if (r.ok) again(); }).catch(function () {}).then(function () { busy = false; });
  };
  window.addEventListener('online', function () { kind(); look(); });
  window.addEventListener('offline', kind);
  document.addEventListener('visibilitychange', look);
  setInterval(look, 15000);
  kind();
})();
