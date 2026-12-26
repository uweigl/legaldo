// /leyes/historia: the page reads whole without this file. With it: the year rail follows the scroll and can be dragged,
// the scenes move with a little depth, one topic can be followed, the birth-year dial and the "which came first" game.
(function () {
  'use strict';
  var root = document.querySelector('[data-hx]');
  if (!root) return;
  var $ = function (s, el) { return (el || root).querySelector(s); }, $$ = function (s, el) { return Array.prototype.slice.call((el || root).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var fill = function (t, v) { return t.replace(/\{(\w)\}/g, function (m, k) { return k in v ? v[k] : m; }); };
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  root.classList.add('hx-on');
  var sound = function (n) { if (window.LegalSound) window.LegalSound.play(n); };
  root.addEventListener('click', function (e) { if (e.target.closest('.hx-card > summary')) { var c = e.target.closest('details'); if (c.open || !cue(c.closest('[data-hx-era]'))) sound('page'); } else if (e.target.closest('.hx-chips button, .hx-pill, .hx-q-dial button')) sound('tap'); });

  // ---------- how each time sounds (public/js/historia-ambiente.js makes it, in a worker) ----------
  // On by default, and switched only by the site's own speaker (sound.js). It starts as the page opens where the browser
  // allows it, else at the reader's first tap or key: browsers let no page sound earlier. The road, then each era, melts
  // into the next as it comes into view: full over the picture, half under the cards, silent past the last era, in a
  // hidden tab and after three minutes without a move. It steps back while one of the site's own sounds plays.
  var hear = function () {}, cue = function () { return false; };
  (function () {
    var AC = window.AudioContext || window.webkitAudioContext, LS = window.LegalSound;
    if (!AC || !LS || !window.Worker || !root.dataset.amb) return;
    var ctx = null, out = null, wk = null, bufs = {}, asked = {}, on = null, want = '', level = 0, begun = false, rest = 0, gone = 0;
    var fade = function (g, v, secs) { var t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v, t, secs / 3); };
    var ask = function (n) {
      if (!n || bufs[n] || asked[n]) return; asked[n] = 1;
      if (!wk) { wk = new Worker(root.dataset.amb); wk.onmessage = got; wk.onerror = function () { begun = false; }; }
      wk.postMessage(n);
    };
    var got = function (e) {
      var m = e.data, b = ctx.createBuffer(2, m.ch[0].length, m.rate); b.getChannelData(0).set(m.ch[0]); b.getChannelData(1).set(m.ch[1]);
      delete asked[m.name]; bufs[m.name] = b; if (m.name.slice(0, 2) !== 'c-') tune(); else if (m.name === due.name && performance.now() - due.t < 700) strike(b);
    };
    var tune = function () {   // the scene that should be heard now, at the level it should have
      if (!ctx) return; var name = begun && LS.on() && !document.hidden && level && !rest ? want : '';
      if (on && on.name !== name) { var old = on; on = null; fade(old.g, 0, 1.6); old.src.stop(ctx.currentTime + 3.2); }
      clearTimeout(gone);
      if (!name) { gone = setTimeout(function () { if (!on && ctx.state === 'running') ctx.suspend().catch(function () {}); }, 3600); return; }
      if (ctx.state !== 'running') ctx.resume().catch(function () {});
      if (!bufs[name]) { ask(name); return; }
      if (!on) {
        var src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = bufs[name]; src.loop = true; g.gain.value = 0; src.connect(g); g.connect(out); src.start(); on = { name: name, src: src, g: g };
        // Keep what is near on the road, let go of the rest: a scene is a few megabytes
        var order = scenes.indexOf(name); Object.keys(bufs).forEach(function (k) { var i = scenes.indexOf(k); if (i >= 0 && Math.abs(i - order) > 1) delete bufs[k]; });
        ask(scenes[order + 1]); if (order) ask('c-' + name);
      }
      fade(on.g, level, 1.4);
    };
    var scenes = ['camino'].concat(eras0().map(function (e) { return e.id; }));
    function eras0() { return $$('[data-hx-era]'); }
    var last = eras0().slice(-1)[0], lead = $('.hx-hero');
    hear = function (now, sy) {
      var end = last.offsetTop + last.offsetHeight + (root.offsetTop || 0), n = now < 0 ? 'camino' : scenes[now + 1], l;
      if (sy + vh * 0.35 > end) l = 0;
      else if (now < 0) l = sy < lead.offsetHeight ? 0.8 : 0.35;
      else l = sy < pts[now * 3 + 1].y ? 1 : 0.5;
      if (begun) awake();
      if (n === want && l === level) return; want = n; level = l; tune();
    };
    var napping = 0, awake = function () { clearTimeout(napping); napping = setTimeout(function () { rest = 1; tune(); }, 180000); if (rest) { rest = 0; tune(); } };
    var begin = function () {
      if (begun || !LS.on()) return; begun = true;
      open(); ctx.resume().catch(function () {});
      awake(); tune();
    };
    var open = function () { if (ctx) return; ctx = new AC(); out = ctx.createGain(); out.connect(ctx.destination); };
    // Someone who has already used the site may hear it at once: ask the browser, and draw no scene until it says yes
    var early = function () {
      if (ctx || !LS.on() || document.hidden) return;
      open(); var ok = function () { if (ctx.state === 'running') begin(); };
      ctx.addEventListener('statechange', ok); ctx.resume().then(ok, function () {});
    };
    (window.requestIdleCallback || function (f) { setTimeout(f, 400); })(early);
    var due = { name: '', t: 0 }, strike = function (b) { var s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(); duck(b.duration); };
    var duck = function (secs) { if (!on) return; var t = ctx.currentTime; out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(0.35, t, 0.05); out.gain.setTargetAtTime(1, t + secs * 0.8, 0.5); };
    cue = function (era) {
      if (!era || !LS.on()) return false; begin(); if (!ctx) return false;
      var n = 'c-' + era.id, t = performance.now(); if (t - due.t < 350) return true; due = { name: n, t: t };
      if (ctx.state !== 'running') ctx.resume().catch(function () {});
      if (bufs[n]) strike(bufs[n]); else ask(n); return true;
    };
    ['pointerup', 'keydown'].forEach(function (t) { document.addEventListener(t, function f(e) {
      if (e.isTrusted === false || e.target.closest && e.target.closest('[data-sound-switch]') || t === 'keydown' && /^(Tab|Shift|Control|Alt|Meta|Escape)$/.test(e.key)) return;
      if (begun) { awake(); return; } begin();
    }, { passive: true }); });
    document.addEventListener('ld-sound', function () { if (ctx) duck(0.6); });
    document.addEventListener('ld-sound-set', function (e) { if (e.detail && !begun) begin(); if (ctx) { if (e.detail) awake(); tune(); } });
    document.addEventListener('visibilitychange', tune); addEventListener('pagehide', function () { if (ctx) ctx.suspend().catch(function () {}); });
    addEventListener('pageshow', function (e) { if (e.persisted) tune(); });
  })();

  // ---------- the rail: years against the page's own height ----------
  var rail = $('[data-hx-rail]'), track = $('[data-hx-track]'), odo = $('[data-hx-odo]');
  var links = $$('a', track), eras = $$('[data-hx-era]');
  var head = document.querySelector('.site-header');
  var pts = [], vh = 0, ticking = false, shown = '', cur = -1, topGap = 0;   // pts: [{ y: scroll position, year, at: 0–1 along the track }]
  odo.textContent = '';
  var cols = [0, 1, 2, 3].map(function () {
    var c = document.createElement('span'), s = document.createElement('span'); s.className = 'hx-reel';
    for (var i = 0; i < 10; i++) { var d = document.createElement('i'); d.textContent = i; s.appendChild(d); }
    c.appendChild(s); odo.appendChild(c); return s;
  });
  function measure() {
    vh = innerHeight; topGap = (head ? head.offsetHeight : 0);
    root.style.setProperty('--hx-top', topGap + 'px');
    var sy = scrollY; pts = []; var n = eras.length;
    eras.forEach(function (e, i) {
      var a = e.getBoundingClientRect(), m = $('[data-hx-moments]', e).getBoundingClientRect(), from = +e.dataset.from, to = +e.dataset.to;
      pts.push({ y: a.top + sy - topGap, year: from, at: i / n }, { y: m.top + sy - vh * 0.55, year: from, at: (i + 0.25) / n }, { y: a.bottom + sy - vh * 0.75, year: to, at: (i + 0.98) / n });
    });
    for (var k = 1; k < pts.length; k++) if (pts[k].y <= pts[k - 1].y) pts[k].y = pts[k - 1].y + 1;
    depth.forEach(function (d) { var b = d.box.getBoundingClientRect(); d.top = b.top + sy; d.h = b.height; });
    paint();
  }
  function between(x, kx, kv) {   // pts as a broken line from one key to another
    if (!pts.length || x <= pts[0][kx]) return pts.length ? pts[0][kv] : 0;
    for (var i = 1; i < pts.length; i++) if (x <= pts[i][kx]) { var a = pts[i - 1], b = pts[i]; return a[kv] + (b[kv] - a[kv]) * ((x - a[kx]) / (b[kx] - a[kx] || 1)); }
    return pts[pts.length - 1][kv];
  }
  function setYear(y) {
    y = String(Math.round(y)); if (y === shown) return; shown = y;
    cols.forEach(function (s, i) { s.style.setProperty('--d', y[i]); });
  }
  var depth = $$('[data-depth]').map(function (p) { return { box: p.parentNode, el: p, top: 0, h: 0, last: '' }; });
  function paint() {
    ticking = false; var sy = scrollY;
    var at = between(sy, 'y', 'at'); setYear(between(sy, 'y', 'year'));
    track.style.setProperty('--at', at.toFixed(4));
    var now = -1; for (var i = 0; i < eras.length; i++) if (sy >= pts[i * 3].y - 12) now = i;   // a few pixels early: a jump lands on the edge
    hear(now, sy);
    if (now !== cur) { cur = now; links.forEach(function (a, i) { if (i === now) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); }); }
    if (calm.matches) return;
    depth.forEach(function (d) {
      if (d.top > sy + vh * 1.2 || d.top + d.h < sy - 200) return;
      var p = clamp((sy + vh - d.top) / (d.h + vh), 0, 1).toFixed(3);
      if (p !== d.last) { d.last = p; d.el.style.setProperty('--p', p); }
    });
  }
  var tick = function () { if (!ticking) { ticking = true; requestAnimationFrame(paint); } };
  addEventListener('scroll', tick, { passive: true });
  var again = 0, remeasure = function () { cancelAnimationFrame(again); again = requestAnimationFrame(measure); };
  addEventListener('resize', remeasure);
  if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe(root); else root.addEventListener('toggle', remeasure, true);
  remeasure();

  var jump = function (y, smooth) { scrollTo({ top: y, behavior: smooth && !calm.matches ? 'smooth' : 'instant' }); };
  // Dragging anywhere on the track moves along the road; a plain tap on a year is its link
  var drag = null;
  function toX(x) { var r = track.getBoundingClientRect(); return clamp((x - r.left) / r.width, 0, 0.995); }
  track.addEventListener('pointerdown', function (e) { if (e.button) return; drag = { x: e.clientX, on: false, id: e.pointerId }; });
  addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.on) { if (Math.abs(e.clientX - drag.x) < 5) return; drag.on = true; try { track.setPointerCapture(drag.id); } catch (x) { /* gone */ } rail.classList.add('is-drag'); }
    e.preventDefault(); jump(between(toX(e.clientX), 'at', 'y'));
  });
  var stop = function (e) { if (!drag || e.pointerId !== drag.id) return; var on = drag.on; drag = on ? { done: true } : null; rail.classList.remove('is-drag'); if (on) setTimeout(function () { drag = null; }, 0); };
  addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
  track.addEventListener('dragstart', function (e) { e.preventDefault(); });
  track.addEventListener('click', function (e) {
    if (drag && drag.done) { e.preventDefault(); return; }
    var a = e.target.closest('a'); if (a) return;
    jump(between(toX(e.clientX), 'at', 'y'), true);
  });

  // ---------- links to a year (#y1992, also from a law's page) open its folded list ----------
  function openHash() {
    var m = /^#y(\d{4})$/.exec(location.hash), el = m && document.getElementById('y' + m[1]);
    if (!el) return;
    var d = el.closest('details'); if (d && !d.open) d.open = true;
    requestAnimationFrame(function () { el.scrollIntoView({ block: 'center', behavior: 'instant' }); el.classList.add('hx-found'); });
  }
  addEventListener('hashchange', openHash); openHash(); if (document.readyState !== 'complete') addEventListener('load', openHash, { once: true });

  // ---------- cards and scenes arrive as they come into view ----------
  if ('IntersectionObserver' in window && !calm.matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('.hx-cards > li, .hx-say, .hx-name, .hx-rights > li').forEach(function (el) { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('hx-wait'); io.observe(el); } });
  }

  // ---------- windows in time: the shutters open and the scene moves while it is in view ----------
  // The clip loads only when its window is near. With reduced motion or data saving nothing moves until asked.
  var quiet = function () { var c = navigator.connection; return calm.matches || (c && c.saveData); };
  $$('[data-hx-win]').forEach(function (win) {
    var v = $('video', win), b = $('[data-hx-play]', win), want = !quiet(), seen = false;
    var say = function () { var on = !v.paused; b.textContent = on ? b.dataset.on : b.dataset.off; b.classList.toggle('is-on', on); };
    var go = function () { if (!v.src) v.src = v.dataset.src; var p = v.play(); if (p) p.catch(function () { say(); }); };
    v.muted = true; b.hidden = false; say();
    v.addEventListener('play', say); v.addEventListener('pause', say);
    b.addEventListener('click', function () { win.classList.add('is-open'); want = v.paused; if (want) go(); else v.pause(); });
    if (!('IntersectionObserver' in window) || calm.matches) return;
    if (win.getBoundingClientRect().top > innerHeight * 0.6) win.classList.add('is-shut');
    new IntersectionObserver(function (es) {
      seen = es[es.length - 1].isIntersecting;
      if (seen) win.classList.add('is-open');
      if (seen && want) go(); else if (!seen && !v.paused) v.pause();
    }, { threshold: 0.35 }).observe($('.hx-frame', win));
    if (want) new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { o.disconnect(); if (!v.src) { v.preload = 'auto'; v.src = v.dataset.src; } } }, { rootMargin: '60% 0px' }).observe(win);
  });

  // ---------- one thread through the whole road ----------
  var th = $('[data-hx-threads]'), live = $('[data-hx-live]'), pill = null;
  if (th) {
    th.hidden = false;
    pill = document.createElement('button'); pill.type = 'button'; pill.className = 'hx-pill'; pill.hidden = true; rail.appendChild(pill);
    var follow = function (t) {
      var name = '', n = 0;
      // The page above the reader grows or shrinks: hold on to the part they are in
      var here = eras.concat($$('.hx-ask, .hx-duel')).filter(function (e) { return e.getBoundingClientRect().top < topGap + 80; }).pop(), was = here && here.getBoundingClientRect().top;
      $$('button', th).forEach(function (b) { var on = b.dataset.t === t; b.setAttribute('aria-pressed', on); if (on) name = b.textContent; });
      eras.forEach(function (e) {
        var cards = 0, rows = 0;
        $$('.hx-cards > li', e).forEach(function (li) { var ok = !t || li.dataset.t === t; li.hidden = !ok; if (ok) { cards++; li.classList.add('in'); } });
        $$('[data-hx-win]', e).forEach(function (w) { w.hidden = Boolean(t) && w.dataset.t !== t; });
        $$('.lw-timeline > li', e).forEach(function (li) { var ok = !t || li.dataset.t === t; li.hidden = !ok; if (ok) rows++; });
        $('[data-hx-n]', e).textContent = rows; n += rows;
        $('[data-hx-none]', e).hidden = !!cards || !rows; $('[data-hx-gone]', e).hidden = !!rows; var tip = $('.hx-m-h small', e); if (tip) tip.hidden = !cards;
        // A short list opens by itself where the stop has no card, and closes again with the next choice
        var all = $('[data-hx-all]', e); all.hidden = !rows;
        if (!cards && rows && rows <= 6) { if (!all.open) { all.open = true; all.dataset.auto = ''; } } else if ('auto' in all.dataset) { all.open = false; delete all.dataset.auto; }
      });
      if (here) requestAnimationFrame(function () { requestAnimationFrame(function () { var d = here.getBoundingClientRect().top - was; if (Math.abs(d) > 4) scrollBy({ top: d, behavior: 'instant' }); }); });
      pill.hidden = !t; pill.textContent = t ? name + ' ✕' : ''; pill.setAttribute('aria-label', name + ': ' + th.dataset.tOff);
      live.textContent = t ? fill(th.dataset.tLive, { t: name, n: n }) : th.dataset.tOff;
    };
    th.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) follow(b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.t); });
    pill.addEventListener('click', function () { follow(''); (cur >= 0 ? links[cur] : $('button', th)).focus({ preventScroll: true }); });
  }

  // ---------- the year you were born ----------
  var dial = $('[data-hx-dial]');
  if (dial) {
    var num = $('#hx-year'), slide = $('#hx-slide'), sum = $('[data-hx-sum]'), go = $('[data-hx-travel]'), T = dial.dataset;
    var rights = $$('.hx-rights > li'), laws = T.lawYears.split(',').map(Number), max = +num.max, say = 0;
    dial.hidden = sum.hidden = go.hidden = false; root.classList.add('hx-dialled');
    var birth = function (y) {
      var n = 0;
      rights.forEach(function (li) {
        var d = +li.dataset.y - y, had = d <= 0; if (had) n++;
        li.classList.toggle('is-had', had);
        $('[data-s]', li).textContent = d < 0 ? T.tHad : d === 0 ? T.tSame : d === 1 ? T.tOne : fill(T.tWait, { n: d });
      });
      slide.style.setProperty('--v', clamp((y - slide.min) / (slide.max - slide.min), 0, 1));
      var a = $('a', go), e = eras.filter(function (x) { return y >= +x.dataset.from; }).pop() || eras[0];
      a.textContent = fill(T.tGo, { y: y }) + ' ↓'; a.href = '#' + e.id; a.dataset.y = y;
      clearTimeout(say); say = setTimeout(function () { sum.textContent = fill(!n ? T.tNone : n === 1 ? T.tSingle : n === rights.length ? T.tEvery : T.tSum, { y: y, n: n, m: rights.length }) + ' ' + fill(T.tLaws, { n: laws.filter(function (l) { return l <= y; }).length, m: laws.length }); }, sum.textContent ? 250 : 0);
    };
    slide.addEventListener('input', function () { num.value = slide.value; birth(+slide.value); });
    num.addEventListener('input', function () { if (num.value.length > 4) num.value = num.value.slice(0, 4); var y = +num.value; if (y >= 1900 && y <= max) { slide.value = y; birth(y); } });
    num.addEventListener('click', function () { num.select(); });   // typing a year replaces the one that stands there
    num.addEventListener('change', function () { var y = clamp(+num.value || 1985, 1900, max); num.value = slide.value = y; num.value = y; birth(y); });
    go.addEventListener('click', function (e) {   // to that very year inside its era, with the year on the counter
      var a = e.target.closest('a'); if (!a) return; e.preventDefault();
      var y = +a.dataset.y, era = document.querySelector(a.getAttribute('href')), i = eras.indexOf(era);
      jump(pts[i * 3].y + 2, true); $('h2', era).setAttribute('tabindex', '-1'); $('h2', era).focus({ preventScroll: true });
      history.replaceState(null, '', '#' + era.id);
      $$('.hx-card', era).forEach(function (c) { c.classList.toggle('is-near', +c.dataset.y === y); });
    });
    birth(+num.value);
  }

  // ---------- the same question, another year ----------
  var ask = $('[data-hx-ask]');
  if (ask) {
    var qs = $$('.hx-q', ask), nowY = +root.dataset.now, bar2 = document.createElement('p'); ask.classList.add('is-live');
    bar2.className = 'hx-chips hx-tabs'; bar2.setAttribute('role', 'group'); bar2.setAttribute('aria-label', ask.dataset.tTabs);
    $('.hx-qs', ask).before(bar2);
    var pickQ = function (i) { qs.forEach(function (q, k) { q.hidden = k !== i; bar2.children[k].setAttribute('aria-pressed', k === i); if (k !== i && q._stop) q._stop(); }); };
    qs.forEach(function (q, i) {
      var tab = document.createElement('button'); tab.type = 'button'; tab.textContent = q.dataset.tab; tab.addEventListener('click', function () { pickQ(i); }); bar2.appendChild(tab);
      var li = $$('li', q), from = +li[0].dataset.y, box = document.createElement('div'), was = -1, run = 0;
      box.className = 'hx-q-dial';
      box.innerHTML = '<output class="hx-q-now"></output><div class="hx-q-line"><input type="range"><span class="hx-q-ticks"></span></div><button type="button" class="btn btn-ghost"></button>';
      var out = $('output', box), r = $('input', box), ticks = $('.hx-q-ticks', box), play = $('button', box);
      r.min = from; r.max = nowY; r.value = from; r.setAttribute('aria-label', ask.dataset.tYear + ': ' + $('h3', q).textContent); play.textContent = ask.dataset.tPlay;
      var at2 = function (y) { return (y - from) / (nowY - from); };
      li.slice(1).forEach(function (x) { var t = document.createElement('i'); t.style.setProperty('--v', at2(+x.dataset.y)); ticks.appendChild(t); });
      var set = function (y) {
        var n = 0; li.forEach(function (x, k) { if (y >= +x.dataset.y) n = k; });
        out.textContent = y; r.style.setProperty('--v', at2(y)); r.setAttribute('aria-valuetext', y + ': ' + $('.hx-q-m', li[n]).textContent);
        if (n === was) return;
        if (was >= 0) sound('page');
        was = n; li.forEach(function (x, k) { x.hidden = k !== n; });
      };
      q._stop = function () { cancelAnimationFrame(run); run = 0; };
      r.addEventListener('input', function () { q._stop(); set(+r.value); });
      play.addEventListener('click', function () {
        q._stop(); if (calm.matches) { var nx = li[(was + 1) % li.length]; r.value = nx.dataset.y; set(+r.value); return; }
        var t0 = 0, span = 4200; r.value = from; set(from);
        var go2 = function (t) { t0 = t0 || t; var p = clamp((t - t0 - 500) / span, 0, 1), y = Math.round(from + (nowY - from) * p); r.value = y; set(y); run = p < 1 ? requestAnimationFrame(go2) : 0; };
        run = requestAnimationFrame(go2);
      });
      $('ol', q).before(box); $('ol', q).setAttribute('aria-live', 'polite'); set(from);
    });
    pickQ(0);
  }

  // ---------- which came first? ----------
  var duel = $('[data-hx-duel]');
  if (duel) {
    var D = duel.dataset, rounds = $$('.hx-round', duel), bar = $('[data-hx-dbar]'), says = $('[data-hx-dsay]'), next = $('[data-hx-dnext]'), at = 0, hits = 0, over = false;
    duel.classList.add('is-game'); bar.hidden = false;
    $$('.hx-pick', duel).forEach(function (p) {
      var b = document.createElement('button'); b.type = 'button'; b.className = p.className; b.dataset.first = p.dataset.first;
      while (p.firstChild) b.appendChild(p.firstChild); p.replaceWith(b);
    });
    var show = function (i, focus) {
      at = i; over = false; next.hidden = true;
      rounds.forEach(function (r, k) { r.hidden = k !== i; $('.hx-ans', r).hidden = true; $('.hx-ans', r).open = false; $$('.hx-pick', r).forEach(function (b) { b.disabled = false; b.classList.remove('is-right', 'is-wrong'); $('[data-year]', b).hidden = true; }); });
      $('.hx-ans', rounds[i]).before(bar);   // the verdict stands right under the pictures, the explanation after it
      says.textContent = fill(D.tCount, { n: i + 1, m: rounds.length });
      if (focus) $('.hx-pick', rounds[i]).focus({ preventScroll: true });
    };
    duel.addEventListener('click', function (e) {
      var b = e.target.closest('button.hx-pick');
      if (b) {
        var r = rounds[at], ok = b.dataset.first === '1'; if (ok) hits++; sound(ok ? 'step' : 'tap');
        $$('.hx-pick', r).forEach(function (x) { x.disabled = true; $('[data-year]', x).hidden = false; x.classList.add(x.dataset.first === '1' ? 'is-right' : 'is-wrong'); });
        var ans = $('.hx-ans', r); ans.hidden = false; ans.open = true;
        says.textContent = ok ? D.tRight : D.tWrong;
        next.textContent = at === rounds.length - 1 ? D.tEnd : D.tNext; next.hidden = false; next.focus({ preventScroll: true }); next.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'instant' : 'smooth' }); return;
      }
      if (!e.target.closest('[data-hx-dnext]')) return;
      if (over) { hits = 0; show(0, true); return; }
      if (at < rounds.length - 1) { show(at + 1, true); return; }
      over = true; says.textContent = fill(D.tScore, { n: hits, m: rounds.length, w: hits >= rounds.length - 1 ? D.tHigh : D.tLow }); next.textContent = D.tAgain;
    });
    show(0);
  }

  // ---------- the museum guide's words on an era: one voice at a time, its text beside it, only when asked ----------
  var voice = null, telling = null, still = function () { if (!telling) return; voice.pause(); telling.setAttribute('aria-expanded', 'false'); telling = null; };
  document.querySelectorAll('[data-hx-hear]').forEach(function (b) {
    if (!b.dataset.hxHear) return; b.hidden = false; var told = document.getElementById(b.getAttribute('aria-controls'));
    b.addEventListener('click', function () {
      if (telling === b) { still(); return; } still(); if (!voice) { voice = new Audio(); voice.addEventListener('ended', still); voice.addEventListener('error', still); }
      telling = b; b.setAttribute('aria-expanded', 'true'); told.hidden = false; voice.src = b.dataset.hxHear; voice.play().catch(still);
    });
  });
  addEventListener('pagehide', still);
})();
