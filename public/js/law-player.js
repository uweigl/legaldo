// The players of the law videos (views/partials/law-player.ejs): one big play button over the picture, one video at a
// time, and sharing by the phone's own menu or by copying the link. Nothing is loaded from anywhere else.
(function () {
  'use strict';
  var all = [].slice.call(document.querySelectorAll('[data-vp]'));
  all.forEach(function (box) {
    var v = box.querySelector('video'), b = box.querySelector('[data-vp-play]');
    if (!v || !b) return;
    v.controls = false; b.hidden = false;
    var start = function () {
      v.controls = true; b.hidden = true;
      var p = v.play(); if (p && p.catch) p.catch(function () { b.hidden = false; v.controls = false; });
      // A small one in a list opens on the whole screen of a phone (an iPhone does that by itself)
      if (box.classList.contains('vp-tile') && matchMedia('(max-width: 760px)').matches && v.requestFullscreen) v.requestFullscreen().catch(function () {});
      try { v.focus({ preventScroll: true }); } catch (e) {}
    };
    b.addEventListener('click', start);
    v.addEventListener('play', function () { v.controls = true; b.hidden = true; all.forEach(function (o) { var w = o.querySelector('video'); if (w && w !== v) w.pause(); }); });
    v.addEventListener('ended', function () {
      if (document.fullscreenElement === v) document.exitFullscreen().catch(function () {});
      v.controls = false; b.hidden = false; v.load();   // back to its picture, ready to be played again
      var s = box.parentNode.querySelector('[data-vp-share]'); if (s) s.classList.add('is-now');
    });
  });
  document.querySelectorAll('[data-vp-share]').forEach(function (s) {
    var msg = s.querySelector('[data-vp-msg]'), nat = s.querySelector('[data-vp-native]'), cp = s.querySelector('[data-vp-copy]');
    var url = s.dataset.url;
    var tag = function (src) { var u = new URL(url); u.searchParams.set('utm_source', src); return u.toString(); };
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      nat.hidden = false;
      nat.addEventListener('click', function () { navigator.share({ title: s.dataset.title, text: s.dataset.text, url: tag('compartir') }).catch(function () {}); });
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      cp.hidden = false;
      cp.addEventListener('click', function () { navigator.clipboard.writeText(tag('enlace')).then(function () { msg.textContent = cp.dataset.done; }, function () { msg.textContent = cp.dataset.fail; }); });
    }
  });
})();
