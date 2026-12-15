/* ===== Calm 4: the signed-in client's portal (case, booking, account) ===== */
(function () {
  'use strict';
  var doc = document;
  var phone = matchMedia('(max-width: 760px)').matches;
  var calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var store = (function () { try { return window.sessionStorage; } catch (_) { return null; } })();

  // ---------- A case: its sections are tabs on every screen, opening on the one that matters now ----------
  var jump = doc.querySelector('.case-jump');
  if (jump) {
    var all = [].slice.call(jump.querySelectorAll('a[href^="#"]'));
    var links = all, panels;
    if (!phone) {
      // wide screen: the main column becomes tabs; what sits in the side column (the history) stays in view
      links = all.filter(function (a) { var p = doc.getElementById(a.getAttribute('href').slice(1)); return p && p.closest('.col-main'); });
      all.forEach(function (a) { if (links.indexOf(a) < 0) a.classList.add('calm4-side'); });
    }
    panels = links.map(function (a) { return doc.getElementById(a.getAttribute('href').slice(1)); });
    if (links.length > 1 && panels.every(Boolean)) {
      var show = function (i) {
        panels.forEach(function (p, j) { p.classList.toggle('calm-off', j !== i); });
        links.forEach(function (a, j) { if (j === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      };
      var find = function (hash) {
        var t = null;
        try { t = hash && hash.length > 1 && doc.getElementById(decodeURIComponent(hash.slice(1))); } catch (_) { t = null; }
        if (!t) return -1;
        for (var i = 0; i < panels.length; i++) if (panels[i] === t || panels[i].contains(t)) return i;
        return -1;
      };
      var fromHash = find(location.hash);
      var wanted = find('#' + (jump.getAttribute('data-calm4-tab') || ''));
      if (phone) {
        // app.js already made the tabs here; it only needs to open on the right one
        if (fromHash < 0 && wanted >= 0) show(wanted);
      } else {
        jump.classList.add('is-tabs');
        show(fromHash >= 0 ? fromHash : wanted >= 0 ? wanted : 0);
        if (fromHash >= 0) setTimeout(function () { var t = doc.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView(); }, 0);
        doc.addEventListener('click', function (e) {
          var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
          var i = find(a.getAttribute('href')); if (i < 0) return;
          show(i);
          if (jump.contains(a)) { e.preventDefault(); history.replaceState(null, '', a.getAttribute('href')); }
        });
        addEventListener('hashchange', function () { var i = find(location.hash); if (i >= 0) show(i); });
      }
    }

    // A file given to Leo in his "right now" card: come back to that card, where the next thing is waiting
    var KEY = 'calm4-now', now = doc.querySelector('.leo-now'), file = doc.getElementById('expediente');
    if (now && store) {
      var mark = function () { try { store.setItem(KEY, String(Date.now())); } catch (_) { /* private mode */ } };
      now.addEventListener('change', function (e) { if (e.target.type === 'file') mark(); });
      now.addEventListener('submit', function (e) { if (e.target.matches && e.target.matches('form.drop')) mark(); }, true);
    }
    if (store && file) {
      var at = 0;
      try { at = Number(store.getItem(KEY)) || 0; store.removeItem(KEY); } catch (_) { at = 0; }
      if (at && Date.now() - at < 2 * 60e3 && location.hash === '#documentos' && !doc.querySelector('.flash-error')) {
        history.replaceState(null, '', '#expediente');
        setTimeout(function () { file.scrollIntoView(); }, 60);
      }
    }
  }

  // ---------- Booking: first the time; how to meet and the topic come once a time is chosen ----------
  var book = doc.querySelector('form[data-ux4-book]');
  if (book) {
    var later = [].slice.call(book.querySelectorAll('[data-calm4-later]'));
    var pick = book.querySelector('[data-calm4-pick]');
    var chosen = function () { return book.querySelector('input[name="slot"]:checked'); };
    if (later.length && !chosen() && !doc.querySelector('.flash-error, [data-errors]')) {
      later.forEach(function (el) { el.classList.add('calm-off'); });
      if (pick) pick.hidden = false;
      var reveal = function (move) {
        if (!later[0].classList.contains('calm-off')) return;
        later.forEach(function (el) { el.classList.remove('calm-off'); el.classList.add('calm-in'); });
        if (pick) pick.hidden = true;
        if (move) {
          var r = later[0].getBoundingClientRect();
          if (r.top > innerHeight * 0.55) later[0].scrollIntoView({ block: 'center', behavior: calmMotion ? 'auto' : 'smooth' });
        }
      };
      book.addEventListener('change', function (e) { if (e.target.name === 'slot') reveal(true); });
      book.addEventListener('submit', function () { reveal(false); }, true);
      // a browser that restores a chosen time on "back" shows the rest at once
      addEventListener('pageshow', function () { if (chosen()) reveal(false); });
    }
  }

  // ---------- Account: one section open at a time ----------
  var acct = doc.querySelector('.acct');
  var parts = acct ? [].slice.call(acct.querySelectorAll('.form[id]')).filter(function (f) { return f.querySelector('fieldset > legend h2'); }) : [];
  if (parts.length > 1) {
    var rows = parts.map(function (part) {
      var set = part.querySelector('fieldset'), legend = set.querySelector('legend'), h = legend.querySelector('h2');
      var body = doc.createElement('div'); body.className = 'calm4-acc-body'; body.id = part.id + '-body';
      [].slice.call(set.childNodes).forEach(function (n) { if (n !== legend) body.appendChild(n); });
      set.appendChild(body);
      var btn = doc.createElement('button'); btn.type = 'button'; btn.className = 'calm4-acc-btn'; btn.setAttribute('aria-controls', body.id);
      var label = doc.createElement('span'); while (h.firstChild) label.appendChild(h.firstChild);
      btn.appendChild(label); h.appendChild(btn);
      return { part: part, body: body, btn: btn };
    });
    var open = function (i, anim) {
      rows.forEach(function (r, j) {
        var on = j === i;
        r.btn.setAttribute('aria-expanded', String(on));
        r.body.classList.toggle('calm-off', !on);
        r.body.classList.toggle('calm-in', on && !!anim);
      });
    };
    var which = function (hash) {
      var t = null;
      try { t = hash && hash.length > 1 && doc.getElementById(decodeURIComponent(hash.slice(1))); } catch (_) { t = null; }
      if (!t) return -1;
      for (var i = 0; i < rows.length; i++) if (rows[i].part === t || rows[i].part.contains(t)) return i;
      return -1;
    };
    // open on: the section with the error, else the one in the address, else the first
    var start = -1, bad = doc.querySelector('[data-errors] li[data-field]');
    if (bad) {
      var field = acct.querySelector('[name="' + bad.getAttribute('data-field') + '"]');
      if (field) for (var k = 0; k < rows.length; k++) if (rows[k].part.contains(field)) start = k;
    }
    if (start < 0) start = which(location.hash);
    acct.classList.add('calm4-acc');
    var nav = acct.querySelector('.acct-jump'); if (nav) nav.classList.add('calm-off'); // the section headings are the menu now
    open(start < 0 ? 0 : start, false);
    rows.forEach(function (r, i) {
      r.btn.addEventListener('click', function () {
        var isOpen = r.btn.getAttribute('aria-expanded') === 'true';
        open(isOpen ? -1 : i, true);
        if (!isOpen) {
          var top = r.part.getBoundingClientRect().top;
          if (top < 70 || top > innerHeight * 0.6) r.part.scrollIntoView({ block: 'start', behavior: calmMotion ? 'auto' : 'smooth' });
        }
      });
    });
    doc.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
      var i = which(a.getAttribute('href')); if (i >= 0) open(i, true);
    });
    addEventListener('hashchange', function () { var i = which(location.hash); if (i >= 0) open(i, true); });
    // a required field in a closed section can never block a form: each section is its own form
  }
})();
