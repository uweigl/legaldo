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
  root.addEventListener('click', function (e) { if (e.target.closest('.hx-card > summary')) sound('page'); else if (e.target.closest('.hx-chips button, .hx-pill, .hx-q-dial button')) sound('tap'); });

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

  // ---------- one thread through the whole road ----------
  var th = $('[data-hx-threads]'), live = $('[data-hx-live]'), pill = null;
  if (th) {
    th.hidden = false;
    pill = document.createElement('button'); pill.type = 'button'; pill.className = 'hx-pill'; pill.hidden = true; rail.appendChild(pill);
    var follow = function (t) {
      var name = '', n = 0;
      $$('button', th).forEach(function (b) { var on = b.dataset.t === t; b.setAttribute('aria-pressed', on); if (on) name = b.textContent; });
      eras.forEach(function (e) {
        var cards = 0, rows = 0;
        $$('.hx-cards > li', e).forEach(function (li) { var ok = !t || li.dataset.t === t; li.hidden = !ok; if (ok) { cards++; li.classList.add('in'); } });
        $$('.lw-timeline > li', e).forEach(function (li) { var ok = !t || li.dataset.t === t; li.hidden = !ok; if (ok) rows++; });
        $('[data-hx-n]', e).textContent = rows; n += rows;
        $('[data-hx-none]', e).hidden = !!cards;
        var all = $('[data-hx-all]', e); all.hidden = !rows; if (!cards && rows) all.open = true;
      });
      pill.hidden = !t; pill.textContent = t ? name + ' ✕' : ''; pill.setAttribute('aria-label', name + ': ' + th.dataset.tOff);
      live.textContent = t ? fill(th.dataset.tLive, { t: name, n: n }) : th.dataset.tOff;
    };
    th.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) follow(b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.t); });
    pill.addEventListener('click', function () { follow(''); $('button', th).focus({ preventScroll: true }); });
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
      clearTimeout(say); say = setTimeout(function () { sum.textContent = fill(T.tSum, { y: y, n: n, m: rights.length }) + ' ' + fill(T.tLaws, { n: laws.filter(function (l) { return l <= y; }).length, m: laws.length }); }, sum.textContent ? 250 : 0);
    };
    slide.addEventListener('input', function () { num.value = slide.value; birth(+slide.value); });
    num.addEventListener('input', function () { var y = +num.value; if (y >= 1900 && y <= max) { slide.value = y; birth(y); } });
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
        next.textContent = at === rounds.length - 1 ? D.tEnd : D.tNext; next.hidden = false; next.focus({ preventScroll: true }); return;
      }
      if (!e.target.closest('[data-hx-dnext]')) return;
      if (over) { hits = 0; show(0, true); return; }
      if (at < rounds.length - 1) { show(at + 1, true); return; }
      over = true; says.textContent = fill(D.tScore, { n: hits, m: rounds.length, w: hits >= rounds.length - 1 ? D.tHigh : D.tLow }); next.textContent = D.tAgain;
    });
    show(0);
  }
})();
