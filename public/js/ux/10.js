// UX agent 10: services catalog (/servicios) and the shared shell (tab bar, help bubble)
(function () {
  'use strict';
  var doc = document, body = doc.body;
  var en = doc.documentElement.lang === 'en';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Catalog: areas collapsed to a short list, hash links open the right area ----------
  var cat = doc.querySelector('[data-cat]');
  if (cat) {
    var groups = [].slice.call(cat.querySelectorAll('[data-cat-group]'));
    var setOpen = function (g, open) {
      g.classList.toggle('is-open', open);
      var btn = g.querySelector('[data-cat-more]');
      if (btn) { btn.setAttribute('aria-expanded', String(open)); btn.textContent = open ? btn.dataset.opened : btn.dataset.closed; }
    };
    groups.forEach(function (g) {
      var btn = g.querySelector('[data-cat-more]');
      if (!btn) return;
      btn.hidden = false;
      btn.addEventListener('click', function () {
        var open = !g.classList.contains('is-open');
        setOpen(g, open);
        if (open) { var next = g.querySelectorAll('.cat-row')[3]; var a = next && next.querySelector('a'); if (a) a.focus({ preventScroll: true }); }
        else if (g.getBoundingClientRect().top < 0) g.scrollIntoView({ block: 'start' });
      });
    });
    cat.classList.add('is-ready');

    var flashTimer;
    var go = function (smooth) {
      var id = decodeURIComponent(location.hash.slice(1));
      if (!id) return;
      var t = doc.getElementById(id);
      if (!t || !cat.contains(t)) return;
      var g = t.closest('[data-cat-group]');
      if (!g) return;
      // A search in progress would hide the target: clear it first
      var box = doc.getElementById('cat-q');
      if (box && box.value) { box.value = ''; box.dispatchEvent(new Event('input', { bubbles: true })); }
      setOpen(g, true);
      t.scrollIntoView({ block: 'start', behavior: smooth && !reduce ? 'smooth' : 'auto' });
      if (t !== g) {
        clearTimeout(flashTimer);
        cat.querySelectorAll('.is-target').forEach(function (x) { x.classList.remove('is-target'); });
        t.classList.add('is-target');
        flashTimer = setTimeout(function () { t.classList.remove('is-target'); }, 4000);
      }
      var focusEl = t === g ? g.querySelector('h2') : t.querySelector('a');
      if (focusEl) { if (t === g) focusEl.setAttribute('tabindex', '-1'); focusEl.focus({ preventScroll: true }); }
    };
    addEventListener('hashchange', function () { go(true); });
    if (location.hash) { go(false); addEventListener('load', function () { go(false); }); }

    // Search suggestions: one tap fills the box
    var try_ = doc.querySelector('[data-cat-try]'), q = doc.getElementById('cat-q');
    if (try_ && q) {
      try_.hidden = false;
      try_.addEventListener('click', function (e) {
        var b = e.target.closest('[data-cat-q]'); if (!b) return;
        q.value = b.dataset.catQ; q.dispatchEvent(new Event('input', { bubbles: true }));
        var first = cat.querySelector('[data-filter-item]:not([hidden]) a'); if (first) first.focus({ preventScroll: true });
        q.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
      });
      // A link such as /servicios?q=marca starts with the search filled in
      var pre = new URLSearchParams(location.search).get('q');
      if (pre && !location.hash) { q.value = pre.slice(0, 60); q.dispatchEvent(new Event('input', { bubbles: true })); }
      // Enter on a phone keyboard: put the results in view instead of doing nothing
      q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); q.blur(); var c = doc.querySelector('.cat-find .filter-count'); (c || cat).scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); } });
    }

    // The saved row follows the 🔖 buttons without reloading
    var row = doc.querySelector('[data-cat-saved]');
    if (row) {
      var paint = function () {
        var list = []; try { list = JSON.parse(localStorage.getItem('ld-saved')) || []; } catch (e) { /* private mode */ }
        [].slice.call(row.querySelectorAll('a')).forEach(function (a) { a.remove(); });
        while (row.lastChild && row.lastChild.nodeType === 3) row.removeChild(row.lastChild);
        list.slice(0, 6).forEach(function (x) { var a = doc.createElement('a'); a.className = 'saved-chip'; a.textContent = x.name; a.href = '#' + encodeURIComponent(x.id); row.append(' ', a); });
        row.hidden = !list.length;
      };
      setTimeout(paint, 0);
      cat.addEventListener('click', function (e) { if (e.target.closest('[data-save]')) setTimeout(paint, 0); });
    }
  }

  // ---------- Help bubble: close button, and a way to put it away for this visit ----------
  var lia = doc.querySelector('[data-lia]');
  if (lia) {
    var hiddenKey = 'ld-help-hidden', gone = false;
    try { gone = sessionStorage.getItem(hiddenKey) === '1'; } catch (e) { /* private mode */ }
    if (gone) lia.hidden = true;
    var sum = lia.querySelector('summary');
    lia.addEventListener('toggle', function () { if (sum) sum.setAttribute('aria-expanded', String(lia.open)); });
    lia.addEventListener('click', function (e) {
      if (e.target.closest('[data-lia-close]')) { lia.open = false; if (sum) sum.focus(); }
      var h = e.target.closest('[data-lia-hide]');
      if (h) {
        lia.open = false; lia.hidden = true;
        try { sessionStorage.setItem(hiddenKey, '1'); } catch (err) { /* private mode */ }
        var note = doc.createElement('p'); note.className = 'ux10-note'; note.setAttribute('role', 'status'); note.textContent = h.dataset.done;
        body.appendChild(note); setTimeout(function () { note.remove(); }, 5000);
      }
    });
  }

  // ---------- Phone: scrolling down tucks the help bubble into the edge; scrolling up brings it back ----------
  if (lia) {
    var lastY = scrollY, tick = false;
    addEventListener('scroll', function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () {
        tick = false;
        var y = scrollY, d = y - lastY;
        if (Math.abs(d) < 8) return;
        body.classList.toggle('ux10-down', d > 0 && y > 200);
        lastY = y;
      });
    }, { passive: true });
    lia.addEventListener('toggle', function () { if (lia.open) body.classList.remove('ux10-down'); });
  }

  // ---------- Phone: while the keyboard is up, the fixed bar and bubble step aside ----------
  var typing = function (el) { return el && el.matches && el.matches('input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=submit]):not([type=button]), textarea, select'); };
  doc.addEventListener('focusin', function (e) { if (typing(e.target)) body.classList.add('ux10-typing'); });
  doc.addEventListener('focusout', function () { setTimeout(function () { if (!typing(doc.activeElement)) body.classList.remove('ux10-typing'); }, 80); });

  // ---------- The "new message" pill and the help bubble never share a spot ----------
  if (window.MutationObserver) {
    new MutationObserver(function () { body.classList.toggle('ux10-pill', !!doc.querySelector('body > .new-pill')); }).observe(body, { childList: true });
  }
})();
