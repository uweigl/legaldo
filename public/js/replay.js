// Records how this public page is used, to watch again in the Despacho (src/replays.js says what each event means):
// the window's size, scrolling (the page and boxes inside it), the pointer, taps and clicks, folds opened, menus and
// panels the page's own script opens or closes, which form field has the focus, and what is typed in it (the owner's
// choice). Passwords and sign-in codes are never read: only that something was typed. Fields are named by their form's
// position and the name the firm gave them.
// Loaded only on public pages, never in the free tools, the Oficina Digital or the Despacho; the server keeps it only for a browser
// with a visitor profile. Runs before app.js, so it can tell the page the server sent from what scripts add later.
// Sent every few seconds, on a link or send button, and when the page is left; stops after 30 minutes or ~1.4 MB.
(function () {
  if (!navigator.sendBeacon || !window.JSON || !window.performance || !window.WeakMap || !window.WeakSet) return;
  var abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', rid = '', rnd = new Uint8Array(22);
  (window.crypto || window.msCrypto).getRandomValues(rnd);
  for (var i = 0; i < rnd.length; i++) rid += abc[rnd[i] & 63];
  // The address without its query, except a chosen service (/empezar?servicio=…), which changes the page.
  var sv = /[?&]servicio=([a-z0-9-]{1,60})(&|$)/.exec(location.search), page = location.pathname + (sv ? '?servicio=' + sv[1] : '');
  var t0 = performance.now(), ev = [], evBytes = 0, seq = 0, bytes = 0, stopped = false;
  function T() { return Math.round(performance.now() - t0); }
  function push(e) {
    if (stopped) return;
    if (e[0] > 30 * 60e3) { stopped = true; flush(); return; }
    ev.push(e); evBytes += JSON.stringify(e).length + 1;
    if (ev.length >= 500 || evBytes > 40000) flush();   // a beacon carries at most 64 KB
  }
  function flush() {
    if (!ev.length) return;
    var body = JSON.stringify({ r: rid, p: page, l: document.documentElement.lang, w: innerWidth, h: innerHeight, s: seq++, e: ev });
    ev = []; evBytes = 0;
    bytes += body.length;
    if (bytes > 1450000) stopped = true;
    var ok = false;
    try { ok = navigator.sendBeacon('/grabacion', new Blob([body], { type: 'text/plain' })); } catch (e) { /* below */ }
    if (!ok && window.fetch) fetch('/grabacion', { method: 'POST', body: body, headers: { 'content-type': 'text/plain' }, keepalive: body.length < 60000, credentials: 'same-origin' }).catch(function () {});
  }
  var R = Math.round;

  // The elements the server sent, before any script ran. The player's frame has exactly these, so an element is
  // found again by its place among them as sent ("r.1.0.3": the root, then the n-th child at each level), even after
  // a script moved it.
  var sent = new WeakSet(), origIdx = new WeakMap(), origText = new WeakMap(), every = document.getElementsByTagName('*');
  for (var j = 0; j < every.length; j++) {
    sent.add(every[j]);
    if (!every[j].firstElementChild) origText.set(every[j], every[j].textContent);
    for (var c0 = every[j].firstElementChild, k0 = 0; c0; c0 = c0.nextElementSibling, k0++) origIdx.set(c0, k0);
  }
  var paths = new WeakMap();
  function path(el) {
    if (!el || !sent.has(el)) return null;
    if (paths.has(el)) return paths.get(el);
    var parts = [], n = el;
    while (n !== document.documentElement) {
      var p = n.parentElement; if (!p || !sent.has(p) || !origIdx.has(n)) return null;
      parts.unshift(origIdx.get(n)); n = p;
    }
    var s = parts.length ? 'r.' + parts.join('.') : 'r';
    if (s.length > 200) return null;
    paths.set(el, s);
    return s;
  }

  // A field by its form's position and its own name or id (a radio also by its value). Outside a form: "99:<name or id>".
  function key(el) {
    if (!el || !/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || /^(hidden|submit|button|reset|file|image)$/.test(el.type)) return null;
    var nm = String(el.name || el.id || '').replace(/[^\w.[\]-]/g, '').slice(0, 40); if (!nm) return null;
    var fi = el.form ? Array.prototype.indexOf.call(document.forms, el.form) : 99;
    if (fi < 0 || fi > 99) return null;
    var k = fi + ':' + nm;
    if (el.type === 'radio') k += '=' + String(el.value).replace(/[^\w .@-]/g, '').slice(0, 40);
    return k;
  }
  // Never read: passwords and one-time sign-in codes.
  function masked(el) {
    return el.type === 'password' || /one-time-code|cc-/.test(el.getAttribute('autocomplete') || '') || /^(code|codigo|otp|token)$/i.test(el.name || '');
  }
  // Typing: the first time a field changes, its whole text ([t,'y',field,0,-1,text]); then only the change
  // ([t,'y',field,start,removed,inserted]). A masked field only says that it changed ([t,'k',field,-1]).
  var last = new WeakMap(), MAXT = 5000;
  function typed(el, k) {
    if (masked(el)) { push([T(), 'k', k, -1]); return; }
    var v = String(el.value || '');
    if (v.length > MAXT) { if (last.get(el) !== false) push([T(), 'k', k, v.length]); last.set(el, false); return; }
    var o = last.get(el);
    if (o === v) return;
    if (typeof o !== 'string') { push([T(), 'y', k, 0, -1, v]); last.set(el, v); return; }
    var a = 0, ol = o.length, vl = v.length;
    while (a < ol && a < vl && o.charCodeAt(a) === v.charCodeAt(a)) a++;
    var b = 0;
    while (b < ol - a && b < vl - a && o.charCodeAt(ol - 1 - b) === v.charCodeAt(vl - 1 - b)) b++;
    push([T(), 'y', k, a, ol - a - b, v.slice(a, vl - b)]);
    last.set(el, v);
  }
  function choice(el, k) {
    if (el.type === 'checkbox' || el.type === 'radio') push([T(), 'x', k, el.checked ? 1 : 0]);
    else push([T(), 'x', k, el.selectedIndex]);
  }
  function anyField(el) {
    var k = key(el); if (!k) return;
    if (el.type === 'checkbox' || el.type === 'radio' || el.tagName === 'SELECT') choice(el, k); else typed(el, k);
  }
  // What a script filled in by itself (a draft kept on the device, a chosen option): the frame shows the page as sent.
  function sweep() {
    var f = document.querySelectorAll('input, textarea, select');
    for (var i = 0; i < f.length; i++) {
      var el = f[i], k = key(el); if (!k) continue;
      if (el.type === 'checkbox' || el.type === 'radio') { if (el.checked !== el.defaultChecked) choice(el, k); }
      else if (el.tagName === 'SELECT') {
        var d = 0; for (var o = 0; o < el.options.length; o++) if (el.options[o].defaultSelected) d = o;
        if (el.selectedIndex !== d) choice(el, k);
      } else if (!masked(el) && !last.has(el) && el.value) typed(el, k);   // also what the server filled in for a signed-in client
    }
  }

  push([0, 'v', innerWidth, innerHeight]);
  push([0, 's', R(scrollY)]);
  var lastM = 0, lastS = 0, sPending = false, boxT = new WeakMap();
  addEventListener('mousemove', function (e) { var t = T(); if (t - lastM < 80) return; lastM = t; push([t, 'm', R(e.pageX), R(e.pageY)]); }, { passive: true });
  addEventListener('scroll', function (e) {
    var el = e.target;
    if (el && el.nodeType === 1 && el !== document.documentElement && el !== document.body) {   // a box inside the page
      var t = T(); if (t - (boxT.get(el) || -1e9) < 100) return; boxT.set(el, t);
      var p = path(el); if (p) push([t, 'S', p, R(el.scrollTop), R(el.scrollLeft)]);
      return;
    }
    if (sPending) return; sPending = true;
    requestAnimationFrame(function () { sPending = false; var t = T(); if (t - lastS < 60) return; lastS = t; push([t, 's', R(scrollY)]); });
  }, { passive: true, capture: true });
  addEventListener('resize', function () { push([T(), 'v', innerWidth, innerHeight]); });
  addEventListener('pointerdown', function (e) { push([T(), 'c', R(e.pageX), R(e.pageY)]); if (e.pointerType !== 'mouse') push([T(), 'm', R(e.pageX), R(e.pageY)]);
    // A link or a send button may leave the page at once: send what there is now, not only at pagehide.
    if (e.target.closest && e.target.closest('a[href], button[type=submit], input[type=submit]')) flush(); }, { capture: true, passive: true });
  addEventListener('submit', function () { sweep(); flush(); }, true);
  document.addEventListener('focusin', function (e) { var k = key(e.target); if (k) push([T(), 'f', k]); }, true);
  document.addEventListener('focusout', function (e) { var k = key(e.target); if (k) push([T(), 'b', k]); }, true);
  document.addEventListener('input', function (e) { anyField(e.target); }, true);
  document.addEventListener('change', function (e) { anyField(e.target); }, true);
  document.addEventListener('toggle', function (e) {
    var d = e.target; if (!d || d.tagName !== 'DETAILS') return;
    push([T(), 'd', Array.prototype.indexOf.call(document.querySelectorAll('details'), d), d.open ? 1 : 0]);
  }, true);
  // What the page's script changes in elements the server sent: their class and hidden (menus, panels, notices,
  // filtered lists), the text of an element that holds only text ("21 resultados"), and the order of an element's
  // children (a list sorted again, sections moved). What a script builds new is not recorded.
  var nA = 0, seenA = new WeakMap();
  function once(el, k, v) { var m = seenA.get(el) || {}; if (m[k] === v) return false; m[k] = v; seenA.set(el, m); return true; }
  if (window.MutationObserver) new MutationObserver(function (list) {
    var inner = [];
    for (var i = 0; i < list.length && nA < 20000; i++) {
      var r = list[i];
      if (r.type === 'attributes') {
        var el = r.target, at = r.attributeName, p = path(el); if (!p) continue;
        if (at === 'style') { at = 'order'; if (!once(el, at, el.style.order || '')) continue; }   // only a list's sort order
        var v = at === 'order' ? el.style.order || '' : at === 'class' ? String(el.getAttribute('class') || '').replace(/[^\w :-]/g, '').slice(0, 300) : (el.hasAttribute(at) ? 1 : 0);
        if (at === 'order' || once(el, at, v)) { nA++; push([T(), 'a', p, el.tagName.toLowerCase(), at, v]); }
      } else {
        var t = r.type === 'characterData' ? r.target.parentElement : r.target;
        if (t && sent.has(t) && inner.indexOf(t) < 0) inner.push(t);
      }
    }
    for (var n = 0; n < inner.length && nA < 20000; n++) {
      var e = inner[n], pe = path(e); if (!pe || /^(SCRIPT|STYLE|SVG|TEXTAREA|OPTION|TITLE)$/i.test(e.tagName)) continue;
      if (!e.firstElementChild) {
        var tx = String(e.textContent || '').slice(0, 300), m0 = seenA.get(e);
        if (!(m0 && '#text' in m0) && tx === String(origText.get(e) || '').slice(0, 300)) continue;   // set again to the same words
        if (once(e, '#text', tx)) { nA++; push([T(), 'T', pe, e.tagName.toLowerCase(), tx]); }
      } else {
        var order = [];
        for (var ch = e.firstElementChild; ch; ch = ch.nextElementSibling) if (sent.has(ch) && origIdx.has(ch)) order.push(origIdx.get(ch));
        if (order.length > 2000) continue;
        var same = true; for (var q = 0; q < order.length; q++) if (order[q] !== q) same = false;
        if (once(e, '#order', order.join(',')) && !(same && !seenA.get(e)['#moved'])) {
          if (!same) seenA.get(e)['#moved'] = 1;
          nA++; push([T(), 'o', pe, e.tagName.toLowerCase(), order]);
        }
      }
    }
  }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style'], childList: true, characterData: true });
  document.addEventListener('visibilitychange', function () {
    push([T(), 't', document.visibilityState === 'hidden' ? 0 : 1]);
    if (document.visibilityState === 'hidden') flush();
  });
  addEventListener('load', function () { setTimeout(sweep, 600); });
  setInterval(flush, 5000);
  addEventListener('pagehide', flush);
})();
