// Records how this public page is used, to watch again in the Despacho (src/replays.js says what each event means):
// the window's size, scrolling, the pointer, taps and clicks, folds opened, which form field has the focus, and how many
// characters are in it. Never what is typed: a field's value is not read except for its length (and not even that
// for a password), and a field is named by its form's position and the name the firm gave it.
// Loaded only on public pages, never in the Oficina Digital or the Despacho; the server keeps it only for a browser
// with a visitor profile. Sent every few seconds and when the page is left; stops after 30 minutes or ~550 KB.
(function () {
  if (!navigator.sendBeacon || !window.JSON || !window.performance) return;
  var abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', rid = '', rnd = new Uint8Array(22);
  (window.crypto || window.msCrypto).getRandomValues(rnd);
  for (var i = 0; i < rnd.length; i++) rid += abc[rnd[i] & 63];
  // The address without its query, except a chosen service (/empezar?servicio=…), which changes the page.
  var sv = /[?&]servicio=([a-z0-9-]{1,60})(&|$)/.exec(location.search), page = location.pathname + (sv ? '?servicio=' + sv[1] : '');
  var t0 = performance.now(), ev = [], seq = 0, bytes = 0, stopped = false;
  function T() { return Math.round(performance.now() - t0); }
  function push(e) {
    if (stopped) return;
    if (e[0] > 30 * 60e3) { stopped = true; flush(); return; }
    ev.push(e);
    if (ev.length >= 500) flush();
  }
  function flush() {
    if (!ev.length) return;
    var body = JSON.stringify({ r: rid, p: page, l: document.documentElement.lang, w: innerWidth, h: innerHeight, s: seq++, e: ev });
    ev = [];
    bytes += body.length;
    if (bytes > 550000) stopped = true;
    try { navigator.sendBeacon('/grabacion', new Blob([body], { type: 'text/plain' })); } catch (e) { stopped = true; }
  }
  // A field by its form's position and its own name (a radio also by its value): never its contents.
  function key(el) {
    if (!el || !el.name || !el.form || /^(hidden|submit|button|reset|file)$/.test(el.type)) return null;
    var fi = Array.prototype.indexOf.call(document.forms, el.form);
    if (fi < 0 || fi > 99) return null;
    var k = fi + ':' + String(el.name).replace(/[^\w.[\]-]/g, '').slice(0, 40);
    if (el.type === 'radio') k += '=' + String(el.value).replace(/[^\w .@-]/g, '').slice(0, 40);
    return k;
  }
  var R = Math.round;
  push([0, 'v', innerWidth, innerHeight]);
  push([0, 's', R(scrollY)]);
  var lastM = 0, lastS = 0, sPending = false;
  addEventListener('mousemove', function (e) { var t = T(); if (t - lastM < 80) return; lastM = t; push([t, 'm', R(e.pageX), R(e.pageY)]); }, { passive: true });
  addEventListener('scroll', function () {
    if (sPending) return; sPending = true;
    requestAnimationFrame(function () { sPending = false; var t = T(); if (t - lastS < 60) return; lastS = t; push([t, 's', R(scrollY)]); });
  }, { passive: true });
  addEventListener('resize', function () { push([T(), 'v', innerWidth, innerHeight]); });
  addEventListener('pointerdown', function (e) { push([T(), 'c', R(e.pageX), R(e.pageY)]); if (e.pointerType !== 'mouse') push([T(), 'm', R(e.pageX), R(e.pageY)]);
    // A link or a send button may leave the page at once: send what there is now, not only at pagehide.
    if (e.target.closest && e.target.closest('a[href], button[type=submit], input[type=submit]')) flush(); }, { capture: true, passive: true });
  addEventListener('submit', flush, true);
  document.addEventListener('focusin', function (e) { var k = key(e.target); if (k) push([T(), 'f', k]); }, true);
  document.addEventListener('focusout', function (e) { var k = key(e.target); if (k) push([T(), 'b', k]); }, true);
  document.addEventListener('input', function (e) {
    var el = e.target, k = key(el); if (!k) return;
    if (el.type === 'checkbox' || el.type === 'radio') push([T(), 'x', k, el.checked ? 1 : 0]);
    else if (el.tagName === 'SELECT') push([T(), 'x', k, el.selectedIndex]);
    else push([T(), 'k', k, el.type === 'password' ? -1 : Math.min(5000, String(el.value || '').length)]);
  }, true);
  document.addEventListener('toggle', function (e) {
    var d = e.target; if (!d || d.tagName !== 'DETAILS') return;
    push([T(), 'd', Array.prototype.indexOf.call(document.querySelectorAll('details'), d), d.open ? 1 : 0]);
  }, true);
  setInterval(flush, 5000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });
  addEventListener('pagehide', flush);
})();
