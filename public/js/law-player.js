// The players of the law videos (views/partials/law-player.ejs): one big play button over the picture, one video at a
// time, a line of the transcript to play from there, and sharing by the phone's own menu or by copying the link.
// Nothing is loaded from anywhere else.
(function () {
  'use strict';
  var all = [].slice.call(document.querySelectorAll('[data-vp]'));
  var ready = function (box) {
    var v = box.querySelector('video'), b = box.querySelector('[data-vp-play]'), err = box.querySelector('[data-vp-err]');
    if (!v || !b) return null;
    v.controls = false; b.hidden = false;
    var rest = function () { v.controls = false; b.hidden = false; };
    // The file did not come (no signal): say so, and the button tries again
    var failed = function () {
      if (document.fullscreenElement === v) document.exitFullscreen().catch(function () {});
      rest(); if (err) err.textContent = err.dataset.msg;
    };
    var start = function (at) {
      if (err) err.textContent = '';
      if (v.error) v.load();
      v.controls = true; b.hidden = true;
      if (at !== undefined) {
        var go = function () { v.currentTime = at; };
        if (v.readyState) go(); else v.addEventListener('loadedmetadata', go, { once: true });
      }
      var p = v.play(); if (p && p.catch) p.catch(function () { if (v.paused) rest(); });
      // A small one in a list opens on the whole screen of a phone (an iPhone does that by itself)
      if (box.classList.contains('vp-tile') && matchMedia('(max-width: 760px)').matches && v.requestFullscreen) v.requestFullscreen().catch(function () {});
      try { v.focus({ preventScroll: true }); } catch (e) {}
    };
    b.addEventListener('click', function () { start(); });
    v.addEventListener('error', failed);
    v.addEventListener('play', function () { v.controls = true; b.hidden = true; document.querySelectorAll('video').forEach(function (w) { if (w !== v) w.pause(); }); });
    v.addEventListener('ended', function () {
      if (document.fullscreenElement === v) document.exitFullscreen().catch(function () {});
      rest(); v.load();   // back to its picture, ready to be played again
      var s = box.parentNode.querySelector('[data-vp-share]'); if (s) s.classList.add('is-now');
    });
    return { v: v, box: box, start: start };
  };
  var players = all.map(ready);
  // The transcript follows the video, and each line's button plays it from there
  var lines = [].slice.call(document.querySelectorAll('[data-vp-line]')), main = players[0];
  if (lines.length && main) {
    lines.forEach(function (p) {
      var b = p.querySelector('button'); b.hidden = false;
      b.addEventListener('click', function () {
        main.start(Number(p.dataset.vpLine));
        var r = main.box.getBoundingClientRect();
        if (r.top < 0 || r.bottom > innerHeight) main.box.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      });
    });
    var mark = function () { var t = main.v.currentTime; lines.forEach(function (p) { p.classList.toggle('is-now', t >= Number(p.dataset.vpLine) && t < Number(p.dataset.vpTo)); }); };
    main.v.addEventListener('timeupdate', mark); main.v.addEventListener('emptied', mark);
  }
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
