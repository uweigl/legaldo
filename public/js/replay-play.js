// Plays one recording (src/replays.js) over the public page shown in a frame without scripts (views/admin/replay.ejs):
// the window's size, scrolling, the pointer, taps, folds, the field in focus and typing as dots. Despacho only.
(function () {
  var root = document.querySelector('[data-replay]');
  if (!root) return;
  function q(s) { return root.querySelector(s); }
  var frame = q('[data-rp-frame]'), box = q('[data-rp-box]'), stage = q('[data-rp-stage]'), cursor = q('[data-rp-cursor]'), taps = q('[data-rp-taps]');
  var playBtn = q('[data-rp-play]'), speedSel = q('[data-rp-speed]'), skip = q('[data-rp-skip]'), seek = q('[data-rp-seek]'), timeEl = q('[data-rp-time]'), typing = q('[data-rp-typing]');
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
    var f = d.forms[Number(m[1])]; if (!f) return null;
    var el = f.elements[m[2]];
    if (el && el.length !== undefined && !el.tagName) { for (var i = 0; i < el.length; i++) if (m[3] == null || el[i].value.replace(/[^\w .@-]/g, '').slice(0, 40) === m[3]) return el[i]; return null; }
    return el || null;
  }
  function remember(el) {
    if (!touched.has(el)) touched.set(el, { value: el.value, checked: el.checked, index: el.selectedIndex, type: el.type, open: el.open, outline: el.style.outline });
  }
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
    else if (k === 'c') { if (!instant) tap(e[2], e[3]); }
    else if (k === 'f' && (el = field(e[2]))) {
      remember(el); el.style.outline = '3px solid #d4a017'; el.style.outlineOffset = '2px'; focused = el;
      typing.textContent = T('Escribe en: ', 'Typing in: ') + label(el);
    } else if (k === 'b' && (el = field(e[2]))) {
      remember(el); el.style.outline = touched.get(el).outline; if (focused === el) { focused = null; typing.textContent = ''; }
    } else if (k === 'k' && (el = field(e[2]))) {
      remember(el);
      if (el.tagName === 'INPUT' && !/^(text|password|search)$/.test(el.type)) try { el.type = 'text'; } catch (x) { /* old browsers */ }
      el.value = e[3] < 0 ? '••••••••' : new Array(e[3] + 1).join('●');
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
      if ('open' in el && el.tagName === 'DETAILS') { el.open = s.open; return; }
      try { el.type = s.type; } catch (x) { /* ignore */ }
      el.value = s.value; el.checked = s.checked; if (el.tagName === 'SELECT') el.selectedIndex = s.index; el.style.outline = s.outline;
    });
    touched.clear(); focused = null; typing.textContent = ''; idx = 0; sy = 0; cx = -1; cursor.hidden = true;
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
  frame.addEventListener('load', function () { asWithScript(); ready.frame = true; start(); });
  fetch(root.getAttribute('data-replay'), { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (d) {
    ev = d.events || []; total = Math.max(d.ms || 0, ev.length ? ev[ev.length - 1][0] : 0);
    seek.max = total;
    var v0 = ev.find(function (e) { return e[1] === 'v'; });
    layout(v0 ? v0[2] : d.w || 1024, v0 ? v0[3] : d.h || 768);
    frame.src = frame.getAttribute('data-src');   // only now, so the page is laid out at the visitor's width from the start
    ready.data = true; start();
  });
})();
