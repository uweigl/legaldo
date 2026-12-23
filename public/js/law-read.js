// Reading a law (views/law-text.ejs and the quiz of views/law.ejs). The page works without this file: the index, the
// article numbers and "Ir" are plain links and a plain form. Here: the article in view named in the bar, going to an
// article without loading the page again, copying it with its citation, sharing it, and coming back.
(function () {
  'use strict';
  var root = document.querySelector('[data-lw-text]');
  if (root) text(root);
  document.querySelectorAll('[data-lw-quiz]').forEach(quiz);

  function text(root) {
    var body = root.querySelector('[data-lw-body]'), arts = [].slice.call(body.querySelectorAll('p[data-n]'));
    if (!arts.length) return;
    var at = function (s) { return root.querySelector('[data-lw-' + s + ']'); };
    var here = at('here'), tools = at('tools'), index = document.getElementById('indice');
    var head = document.querySelector('.site-header'), html = document.documentElement;
    var setTop = function () { if (head) html.style.setProperty('--hdr-h', head.offsetHeight + 'px'); };
    setTop(); addEventListener('resize', setTop, { passive: true });
    var tip = at('tip'); if (tip) tip.hidden = false;

    // ---------- the article in view: the last one whose top has passed the line under the bar ----------
    var count = here && here.textContent, now = null, tick = 0, key = 'lw-' + root.dataset.lwText;
    var inView = function () {
      var line = Math.max(html.clientHeight * 0.3, 270), lo = 0, hi = arts.length;
      while (lo < hi) { var mid = (lo + hi) >> 1; if (arts[mid].getBoundingClientRect().top <= line) lo = mid + 1; else hi = mid; }
      return lo ? arts[lo - 1] : null;
    };
    var see = function () {
      tick = 0;
      var a = body.getBoundingClientRect().top > Math.max(html.clientHeight * 0.3, 270) ? null : inView();
      if (a === now) return;
      now = a;
      if (here) here.textContent = a ? 'Art. ' + a.dataset.n : count;
      // Where the reader was, for this tab only: it is forgotten when the tab is closed
      if (a) try { sessionStorage.setItem(key, a.id); } catch (e) { /* storage off */ }
    };
    var last = null;
    try { last = sessionStorage.getItem(key); } catch (e) { /* storage off */ }
    var resume = at('resume'), was = last && document.getElementById(last);
    if (resume && was && !location.hash && scrollY < 200 && was !== arts[0]) {
      resume.querySelector('a').href = '#' + was.id; resume.querySelector('span').textContent = was.dataset.n; resume.hidden = false;
    }
    addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(see); }, { passive: true });

    // ---------- the tools under the article that is open ----------
    var open = null, from = null;
    // An article with its paragraphs, up to the next article or heading
    var blocks = function (a) {
      var out = [a], n = a.nextElementSibling;
      while (n && (n === tools || (n.tagName === 'P' && !n.dataset.n && !n.classList.contains('lw-text-sub')))) { if (n !== tools) out.push(n); n = n.nextElementSibling; }
      return out;
    };
    var url = function (a) { return root.dataset.url + '#' + a.id; };
    var cite = function (a) { return 'Art. ' + a.dataset.n + ', ' + root.dataset.name; };
    var words = function (a) { return blocks(a).map(function (p) { return p.textContent.trim(); }).join('\n\n'); };
    var show = function (a) {
      open = a;
      var all = blocks(a);
      all[all.length - 1].after(tools); tools.hidden = false;
      var easy = at('easy'); if (easy) { easy.hidden = easy.dataset.lwEasy.split(' ').indexOf(a.id) < 0; easy.href = easy.href.split('#')[0] + '#' + a.id; }
      var t = words(a);
      at('wa').href = 'https://wa.me/?text=' + encodeURIComponent((t.length > 600 ? t.slice(0, 600).replace(/\s+\S*$/, '') + '…' : t) + '\n\n' + cite(a) + '\n' + url(a));
      var back = at('back'); back.hidden = !from || from === a; if (!back.hidden) back.querySelector('span').textContent = from.dataset.n;
    };
    var arrive = function () {
      var a = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (a && a.dataset.n && body.contains(a)) show(a);
      if (a === index && index) index.open = true;
    };
    // The place left behind, kept before the page moves: the article opened, while it is on the screen, or the one in view
    var left = function () { var r = open && !tools.hidden && open.getBoundingClientRect(); return r && r.bottom > 0 && r.top < html.clientHeight ? open : now; };
    root.addEventListener('click', function (e) {
      var l = e.target.closest('a[href^="#"]'); if (!l) return;
      if (l.getAttribute('href') === '#indice' && index) { index.open = true; from = left(); return; }
      if (l.closest('.lw-bar, .lw-fold')) { if (left()) from = left(); } else from = null;
    });
    addEventListener('hashchange', arrive); arrive(); see();
    at('back').addEventListener('click', function () { if (from) { var a = from; from = null; go(a); } });
    var go = function (a) {
      if (location.hash === '#' + a.id) { a.scrollIntoView(); arrive(); } else location.hash = a.id;
      a.setAttribute('tabindex', '-1'); a.focus({ preventScroll: true });
    };

    var form = at('goto');
    if (form) form.addEventListener('submit', function (e) {
      var i = form.elements.art, n = i.value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^\s*art(iculos?|\.)?\s*/, '').replace(/[^0-9a-z]/g, ' ').trim().replace(/\s+/g, '-');
      if (!n) { e.preventDefault(); i.focus(); return; }
      var a = document.getElementById('art-' + n);
      if (!a || document.getElementById('art-' + n + '_2')) return;   // none, or several: the server says so
      e.preventDefault(); e.stopPropagation();   // app.js would show the button as sending
      from = left(); if (from === a) from = null;
      i.value = ''; i.blur(); go(a);
    });

    // ---------- copy and share ----------
    var say = function (b, ok) {
      if (!b.dataset.label) b.dataset.label = b.textContent;
      b.textContent = ok ? b.dataset.done : b.dataset.fail; at('msg').textContent = b.textContent;
      clearTimeout(b.lwT); b.lwT = setTimeout(function () { b.textContent = b.dataset.label; at('msg').textContent = ''; }, 2200);
    };
    var put = function (b, t) {
      if (!navigator.clipboard) return say(b, false);
      navigator.clipboard.writeText(t).then(function () { say(b, true); }, function () { say(b, false); });
    };
    at('copy').addEventListener('click', function (e) { if (open) put(e.currentTarget, words(open) + '\n\n' + cite(open) + ' (' + root.dataset.source + ')\n' + url(open)); });
    var share = at('share'), native = navigator.share && matchMedia('(pointer: coarse)').matches;
    if (native) share.textContent = share.dataset.native;
    share.addEventListener('click', function () {
      if (!open) return;
      if (native) navigator.share({ title: cite(open), text: cite(open), url: url(open) }).catch(function () {}); else put(share, url(open));
    });
  }

  // ---------- the quiz: answer first, then the reason ----------
  function quiz(box) {
    var qs = [].slice.call(box.querySelectorAll('.lw-q')), done = 0, good = 0, score = box.querySelector('[data-lw-score]');
    box.classList.add('lw-play');
    box.querySelectorAll('[data-lw-how]').forEach(function (p) { p.hidden = !p.hidden; });
    qs.forEach(function (q) {
      var tf = q.querySelector('.lw-tf'), res = q.querySelector('[data-lw-res]'), why = q.querySelector('.lw-why');
      why.hidden = true; why.open = true; tf.hidden = false;
      tf.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b || q.dataset.done) return;
        var ok = b.value === q.dataset.lwAnswer;
        q.dataset.done = '1'; done += 1; if (ok) good += 1;
        tf.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); if (x !== b) x.disabled = true; });
        b.classList.add(ok ? 'lw-ok' : 'lw-miss');
        res.textContent = ok ? box.dataset.ok : box.dataset.miss; why.hidden = false;
        if (done === qs.length && score) { score.textContent = score.dataset.t.replace('{n}', good).replace('{t}', qs.length); score.hidden = false; }
      });
    });
  }
})();
