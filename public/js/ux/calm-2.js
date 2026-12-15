// Calm 2: finding and reading about a service.
(function () {
  'use strict';
  var doc = document;
  var phone = window.matchMedia ? matchMedia('(max-width: 640px)') : { matches: false };

  // Catalogue on a phone: a closed area shows one service, so "show more" continues at the second
  var cat = doc.querySelector('[data-cat]');
  if (cat) {
    cat.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('[data-cat-more]');
      if (!btn || !phone.matches) return;
      var g = btn.closest('[data-cat-group]');
      if (!g || !g.classList.contains('is-open')) return;
      var next = g.querySelectorAll('.cat-row')[1];
      var a = next && next.querySelector('a');
      if (a) a.focus({ preventScroll: true });
    });
  }

  // Area page: the first few services, the rest on request
  var list = doc.querySelector('[data-a2-list]');
  var more = doc.querySelector('[data-a2-more]');
  if (list && more) {
    list.classList.add('is-ready');
    more.hidden = false;
    more.addEventListener('click', function () {
      var open = !list.classList.contains('is-open');
      var rows = [].slice.call(list.querySelectorAll('.a2-row'));
      var firstNew = open ? rows.filter(function (r) { return !r.offsetParent; })[0] : null;
      list.classList.toggle('is-open', open);
      more.setAttribute('aria-expanded', String(open));
      more.textContent = open ? more.dataset.opened : more.dataset.closed;
      if (open) { var a = firstNew && firstNew.querySelector('a'); if (a) a.focus({ preventScroll: true }); }
      else if (list.getBoundingClientRect().top < 0) (doc.getElementById('servicios') || list).scrollIntoView({ block: 'start' });
    });
  }

  // A link straight to a folded section opens it
  var openHash = function () {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    var t; try { t = doc.getElementById(id); } catch (e) { return; }
    var d = t && t.closest('details.c2-fold');
    if (d) d.open = true;
  };
  addEventListener('hashchange', openHash);
  openHash();
})();
