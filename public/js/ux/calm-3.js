/* Calm 3: starting a case and getting in. Loaded after app.js on every page; everything here is optional
   polish (without it the pages show everything). */
(function () {
  'use strict';
  var doc = document;

  // ---- The service picker on a phone: the 13 areas wait behind one control ----
  var tiles = doc.querySelector('[data-pk-tiles]'), fold = tiles && tiles.querySelector('[data-calm3-areas]');
  var pk = tiles && tiles.closest('[data-pk]');
  if (fold && pk && pk.classList.contains('pk-js')) {
    var open = function (on) {
      tiles.classList.toggle('is-open', on);
      fold.setAttribute('aria-expanded', on ? 'true' : 'false');
    };
    fold.hidden = false;
    tiles.classList.add('calm3-fold');
    open(false);
    fold.addEventListener('click', function () {
      var on = fold.getAttribute('aria-expanded') !== 'true';
      open(on);
      if (on) { var first = tiles.querySelector('.pk-tile'); if (first && first.offsetParent) first.focus({ preventScroll: true }); }
    });
    // Coming back from an area or from "no results" lands on the grid (the picker focuses a tile there), so it must be open.
    // Capture phase: this runs before the picker's own handler looks for the tile to focus.
    pk.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-pk-back]');
      if (b) open(true);
    }, true);
  }

  // ---- Leo's live bubble: full size where he is introduced, a slim strip once it sticks to the top ----
  var guide = doc.querySelector('.guide-live');
  if (guide && 'IntersectionObserver' in window) {
    var mark = doc.createElement('span'); mark.className = 'calm3-mark'; mark.setAttribute('aria-hidden', 'true');
    guide.before(mark);
    var stuck = false;
    var set = function (on) {
      if (on === stuck) return; stuck = on;
      if (on) {
        // keep the page from jumping: the room the full bubble took stays reserved below the slim one
        var before = guide.offsetHeight, mb = parseFloat(getComputedStyle(guide).marginBottom) || 0;
        guide.classList.add('is-stuck');
        guide.style.setProperty('margin-bottom', (mb + before - guide.offsetHeight) + 'px');
      } else {
        guide.classList.remove('is-stuck');
        guide.style.removeProperty('margin-bottom');
      }
    };
    var top = parseFloat(getComputedStyle(guide).top) || 72;
    var io = new IntersectionObserver(function (es) {
      var e = es[es.length - 1];
      set(!e.isIntersecting && e.boundingClientRect.top < top + 1);
    }, { rootMargin: '-' + Math.round(top) + 'px 0px 0px 0px', threshold: 0 });
    io.observe(mark);
  }
})();
