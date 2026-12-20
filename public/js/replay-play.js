// Plays one recording (src/replays.js) over the public page shown in a frame without scripts (views/admin/replay.ejs):
// the window's size, scrolling (the page and boxes in it), the pointer, taps, folds, menus and panels the page's script
// opened, the field in focus and what was typed (dots for a password, a sign-in code or an older recording). Despacho only.
(function () {
  var root = document.querySelector('[data-replay]');
  if (!root) return;
  function q(s) { return root.querySelector(s); }
  var frame = q('[data-rp-frame]'), box = q('[data-rp-box]'), stage = q('[data-rp-stage]'), cursor = q('[data-rp-cursor]'), taps = q('[data-rp-taps]');
  var playBtn = q('[data-rp-play]'), speedSel = q('[data-rp-speed]'), skip = q('[data-rp-skip]'), seek = q('[data-rp-seek]'), timeEl = q('[data-rp-time]'), typing = q('[data-rp-typing]'), note = q('[data-rp-note]');
  var next = document.querySelector('[data-rp-next]');
  var lang = document.documentElement.lang || 'es';
  function T(es, en) { return lang === 'es' ? es : en; }
  var ev = [], total = 0, idx = 0, clock = 0, playing = false, last = 0, vw = 1024, vh = 768, sy = 0, cx = -1, cy = -1;
  var ready = { data: false, frame: false }, touched = new Map(), focused = null;

  function fmt(ms) { var s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function doc() { try { return frame.contentDocument; } catch (e) { return null; } }
  function layout(w, h) {
    vw = w || vw; vh = h || vh;
    var scale = Math.min(1, stage.clientWidth / vw);
    frame.style.width = vw + 'px'; frame.style.height = vh + 'px';
    box.style.width = vw + 'px'; box.style.height = vh + 'px';
    box.style.transform = 'scale(' + scale + ')';
    box.style.left = Math.max(0, Math.floor((stage.clientWidth - vw * scale) / 2)) + 'px';
    stage.style.height = Math.ceil(vh * scale) + 'px';
  }
  addEventListener('resize', function () { layout(); });
  function moveCursor() {
    if (cx < 0) return;
    cursor.hidden = false;
    cursor.style.transform = 'translate(' + cx + 'px,' + (cy - sy) + 'px)';
  }
  function tap(x, y) {
    var d = document.createElement('div');
    d.className = 'rp-tap';
    d.style.transform = 'translate(' + x + 'px,' + (y - sy) + 'px)';
    taps.appendChild(d);
    setTimeout(function () { d.remove(); }, 700);
  }
  // A field from "<form index>:<name>[=<radio value>]", in the framed page.
  function field(k) {
    var d = doc(); if (!d) return null;
    var m = /^(\d+):([^=]+)(?:=(.*))?$/.exec(k); if (!m) return null;
    var el;
    if (m[1] === '99') {   // outside a form: by name, else by id
      var byName = Array.prototype.filter.call(d.getElementsByName(m[2]), function (x) { return !x.form; });
      el = byName.length > 1 ? byName : byName[0] || d.getElementById(m[2]);
    } else { var f = d.forms[Number(m[1])]; if (!f) return null; el = f.elements[m[2]]; }
    if (el && el.length !== undefined && !el.tagName) { for (var i = 0; i < el.length; i++) if (m[3] == null || el[i].value.replace(/[^\w .@-]/g, '').slice(0, 40) === m[3]) return el[i]; return null; }
    return el || null;
  }
  function remember(el) {
    if (!touched.has(el)) touched.set(el, { value: el.value, checked: el.checked, index: el.selectedIndex, type: el.type, open: el.open, outline: el.style.outline,
      cls: el.getAttribute('class'), hidden: el.hidden, order: el.style.order, top: el.scrollTop, left: el.scrollLeft,
      text: el.firstElementChild ? null : el.textContent, kids: asSent(el) });
  }
  // An element the server sent, by its position among them ("r.1.0.3"), if it is still the same kind of element.
  function byPath(p, tag) {
    var d = doc(); if (!d) return null;
    var el = d.documentElement, parts = p.split('.').slice(1);
    for (var i = 0; i < parts.length && el; i++) el = asSent(el)[Number(parts[i])];
    return el && (!tag || el.tagName.toLowerCase() === tag) ? el : null;
  }
  // Each element's children as the server sent them, noted before the first change, so moves do not shift the places.
  var sentKids = new WeakMap();
  function asSent(el) { if (!sentKids.has(el)) sentKids.set(el, Array.prototype.slice.call(el.children)); return sentKids.get(el); }
  function setValue(el, v) {
    if (el.tagName === 'INPUT' && !/^(text|search|email|tel|url|password)$/.test(el.type)) { el.value = v; if (el.value !== v) try { el.type = 'text'; } catch (x) { /* old browsers */ } }
    el.value = v;
  }
  // Taps that come fast on the same spot (three within a second): something did not answer.
  var recentTaps = [];
  function sayNote(s) { note.textContent = s; }
  function label(el) {
    var d = doc(), l = el.id && d && d.querySelector('label[for="' + el.id + '"]');
    var t = (l && l.textContent) || el.getAttribute('aria-label') || el.placeholder || el.name || '';
    return t.replace(/\s+/g, ' ').trim().slice(0, 60);
  }
  function apply(e, instant) {
    var k = e[1], el;
    if (k === 'v') layout(e[2], e[3]);
    else if (k === 's') { sy = e[2]; try { frame.contentWindow.scrollTo(0, sy); } catch (x) { /* not loaded yet */ } moveCursor(); }
    else if (k === 'm') { cx = e[2]; cy = e[3]; moveCursor(); }
    else if (k === 'c') {
      if (!instant) tap(e[2], e[3]);
      recentTaps = recentTaps.filter(function (c) { return e[0] - c[0] < 1000 && Math.abs(c[1] - e[2]) < 30 && Math.abs(c[2] - e[3]) < 30; });
      recentTaps.push([e[0], e[2], e[3]]);
      if (recentTaps.length >= 3) sayNote(T('Toques repetidos en el mismo lugar: puede que algo no respondiera.', 'Repeated taps on the same spot: something may not have responded.'));
    }
    else if (k === 'f' && (el = field(e[2]))) {
      remember(el); el.style.outline = '3px solid #d4a017'; el.style.outlineOffset = '2px'; focused = el;
      typing.textContent = T('Escribe en: ', 'Typing in: ') + label(el);
    } else if (k === 'b' && (el = field(e[2]))) {
      remember(el); el.style.outline = touched.get(el).outline; if (focused === el) { focused = null; typing.textContent = ''; }
    } else if (k === 'k' && (el = field(e[2]))) {
      remember(el);
      if (el.tagName === 'INPUT' && !/^(text|password|search)$/.test(el.type)) try { el.type = 'text'; } catch (x) { /* old browsers */ }
      el.value = e[3] < 0 ? '••••••••' : new Array(e[3] + 1).join('●');
    } else if (k === 'y' && (el = field(e[2]))) {
      remember(el);
      var cur = String(el.value || '');
      setValue(el, e[4] < 0 ? e[5] : cur.slice(0, e[3]) + e[5] + cur.slice(e[3] + e[4]));
      if (el.tagName === 'TEXTAREA') el.scrollTop = el.scrollHeight;
    } else if (k === 'a' && (el = byPath(e[2], e[3]))) {
      remember(el);
      if (e[4] === 'class') el.setAttribute('class', e[5]); else if (e[4] === 'order') el.style.order = e[5]; else el.hidden = !!e[5];
    } else if (k === 'T' && (el = byPath(e[2], e[3])) && !el.firstElementChild) {
      remember(el); el.textContent = e[4];
    } else if (k === 'o' && (el = byPath(e[2], e[3]))) {
      remember(el);
      var kids = touched.get(el).kids, want = [];
      for (var i = 0; i < e[4].length; i++) if (kids[e[4][i]]) want.push(kids[e[4][i]]);
      kids.forEach(function (c) { if (want.indexOf(c) < 0) c.remove(); });
      want.forEach(function (c) { el.appendChild(c); });
    } else if (k === 'S' && (el = byPath(e[2]))) {
      remember(el); el.scrollTop = e[3]; el.scrollLeft = e[4];
    } else if (k === 't') {
      sayNote(e[2] ? T('Volvió a la pestaña.', 'Came back to the tab.') : T('La pestaña quedó en segundo plano (cambió de app o de pestaña).', 'The tab went to the background (another app or tab).'));
    } else if (k === 'x' && (el = field(e[2]))) {
      remember(el);
      if (el.tagName === 'SELECT') el.selectedIndex = e[3]; else el.checked = !!e[3];
    } else if (k === 'd') {
      var d = doc(), det = d && d.querySelectorAll('details')[e[2]];
      if (det) { remember(det); det.open = !!e[3]; }
    }
  }
  function reset() {
    touched.forEach(function (s, el) {
      if (s.kids.length !== el.children.length || s.kids.some(function (c, i) { return el.children[i] !== c; })) s.kids.forEach(function (c) { el.appendChild(c); });
      if (s.text != null && !el.firstElementChild) el.textContent = s.text;
      if (s.cls != null) el.setAttribute('class', s.cls); else el.removeAttribute('class');
      el.hidden = s.hidden; el.style.order = s.order; el.scrollTop = s.top; el.scrollLeft = s.left;
      if (el.tagName === 'DETAILS') { el.open = s.open; return; }
      if (!/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      try { el.type = s.type; } catch (x) { /* ignore */ }
      el.value = s.value; el.checked = s.checked; if (el.tagName === 'SELECT') el.selectedIndex = s.index; el.style.outline = s.outline;
    });
    touched.clear(); focused = null; typing.textContent = ''; note.textContent = ''; recentTaps = []; idx = 0; sy = 0; cx = -1; cursor.hidden = true;
  }
  function goTo(t) {
    reset(); clock = t;
    while (idx < ev.length && ev[idx][0] <= clock) apply(ev[idx++], true);
    show();
  }
  function show() { seek.value = clock; timeEl.textContent = fmt(clock) + ' / ' + fmt(total); }
  function tick(now) {
    if (!playing) return;
    clock += (now - last) * Number(speedSel.value || 1); last = now;
    if (skip.checked && idx < ev.length && ev[idx][0] - clock > 2000) clock = ev[idx][0] - 300;
    while (idx < ev.length && ev[idx][0] <= clock) apply(ev[idx++], false);
    if (clock >= total) { clock = total; show(); stop(); if (next && /[?&]seguir=1/.test(location.search)) setTimeout(function () { location.href = next.href + '?seguir=1'; }, 1500); return; }
    show();
    requestAnimationFrame(tick);
  }
  function play() { if (!ready.data || !ready.frame) return; if (clock >= total) goTo(0); playing = true; last = performance.now(); playBtn.textContent = T('Pausa', 'Pause'); requestAnimationFrame(tick); }
  function stop() { playing = false; playBtn.textContent = T('Reproducir', 'Play'); }
  playBtn.addEventListener('click', function () { if (playing) stop(); else play(); });
  seek.addEventListener('input', function () { goTo(Number(seek.value)); });
  if (next) next.addEventListener('click', function () { if (playing) next.href += '?seguir=1'; });

  function start() {
    if (!ready.data || !ready.frame) return;
    goTo(0);
    if (/[?&]seguir=1/.test(location.search)) play();
  }
  // The frame runs no scripts, so give the page the classes and finished reveals that its own script gives it,
  // so it is laid out as the visitor saw it (menu closed, cards visible).
  function asWithScript() {
    var d = doc(); if (!d) return;
    d.documentElement.classList.add('js', 'ux5-js', 'ux7-js', 'c5-js');
    d.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in', 'mo-done'); });
  }
  frame.addEventListener('load', function () { sentKids = new WeakMap(); asWithScript(); ready.frame = true; start(); });
  fetch(root.getAttribute('data-replay'), { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (d) {
    ev = d.events || []; total = Math.max(d.ms || 0, ev.length ? ev[ev.length - 1][0] : 0);
    seek.max = total;
    var v0 = ev.find(function (e) { return e[1] === 'v'; });
    layout(v0 ? v0[2] : d.w || 1024, v0 ? v0[3] : d.h || 768);
    frame.src = frame.getAttribute('data-src');   // only now, so the page is laid out at the visitor's width from the start
    ready.data = true; start();
  });
})();
