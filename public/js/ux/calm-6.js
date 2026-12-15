// calm-6: lawyer's Digital Office + firm information pages. Everything here only folds what the page
// already shows without JavaScript.
(function () {
  'use strict';
  var doc = document;
  var byHash = function (hash) {
    if (!hash || hash.length < 2) return null;
    try { return doc.getElementById(decodeURIComponent(hash.slice(1))); } catch (_) { return null; }
  };
  // A link or address that points inside a fold opens it
  var unfold = function (t) {
    var opened = false;
    [].forEach.call(t.querySelectorAll ? t.querySelectorAll('details[data-c6-auto]') : [], function (d) { if (!d.open) { d.open = true; opened = true; } });
    for (var d = t; d; d = d.parentElement && d.parentElement.closest('details')) {
      if (d.tagName === 'DETAILS' && !d.open && (d.classList.contains('c6-fold') || d.classList.contains('c6-panel-fold'))) { d.open = true; opened = true; }
    }
    return opened;
  };

  // ---------- One case on a phone: its sections become tabs, one on screen at a time ----------
  var nav = doc.querySelector('[data-c6-tabs]'), show = null, paneOf = function () { return null; };
  if (nav && matchMedia('(max-width: 700px)').matches) {
    var links = [].slice.call(nav.querySelectorAll('a[data-c6-tab]'));
    var panes = [].slice.call(doc.querySelectorAll('[data-c6-pane]'));
    var mark = doc.createElement('span'); nav.parentNode.insertBefore(mark, nav);
    nav.classList.add('is-on');
    paneOf = function (hash) { var t = byHash(hash), p = t && t.closest('[data-c6-pane]'); return p ? p.dataset.c6Pane : null; };
    show = function (name) {
      panes.forEach(function (p) {
        var on = p.dataset.c6Pane === name;
        p.classList.toggle('c6-off', !on);
        if (on) [].forEach.call(p.querySelectorAll('details[data-c6-auto]'), function (d) { d.open = true; });
      });
      links.forEach(function (a) {
        if (a.dataset.c6Tab === name) { a.setAttribute('aria-current', 'true'); if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = a.offsetLeft - nav.clientWidth / 2 + a.offsetWidth / 2; }
        else a.removeAttribute('aria-current');
      });
    };
    var first = paneOf(location.hash);
    show(first || 'resumen');
    if (first) setTimeout(function () { var t = byHash(location.hash); if (t) { unfold(t); t.scrollIntoView(); } }, 0);
    nav.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-c6-tab]'); if (!a) return;
      e.preventDefault();
      show(a.dataset.c6Tab);
      try { history.replaceState(null, '', a.getAttribute('href')); } catch (_) {}
      // The new section starts at its top, right under the bar
      var top = mark.getBoundingClientRect().top, bar = nav.getBoundingClientRect().top;
      if (top < bar) window.scrollTo(0, window.pageYOffset + top - bar);
    });
  }

  var go = function (hash) {
    var t = byHash(hash); if (!t) return;
    var name = show && paneOf(hash);
    if (name) show(name);
    return unfold(t);
  };
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute('data-c6-tab')) return;
    go(a.getAttribute('href'));
  });
  addEventListener('hashchange', function () { go(location.hash); });
  if (location.hash && !show) { if (go(location.hash)) setTimeout(function () { var t = byHash(location.hash); if (t) t.scrollIntoView(); }, 0); }

  // ---------- Folds that start open on a wide screen and closed on a phone ----------
  if (matchMedia('(max-width: 640px)').matches) {
    [].forEach.call(doc.querySelectorAll('details[data-c6-phone-shut]'), function (d) { if (!d.querySelector(':target')) d.open = false; });
  }

  // ---------- Lawyer's template list: categories start folded on every screen ----------
  var bulk = doc.querySelector('[data-ux7-bulk]');
  if (bulk) {
    var q = doc.querySelector('[data-filter-input="#tpl-admin"]');
    if (!(q && q.value.trim())) [].forEach.call(bulk.querySelectorAll('.tpl-admin-group'), function (g) {
      if (typeof g._set === 'function' && !g.classList.contains('ux7-shut') && !g.querySelector('input[name="ids"]:checked')) g._set(true);
    });
  }
})();
