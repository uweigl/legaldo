// The first step of a case on the home page ([data-start]): what the visitor writes finds the services it may be about
// (leo-find.js, the same search Leo uses, on this device), one tap picks one with its price, and Empezar opens /empezar
// with the service, the text (the intake's own draft, kept on this device) and the papers (papers.js) already in place.
// Without JavaScript the form posts to /empezar/inicio, which opens the same page with the text in it.
(function () {
  'use strict';
  var form = document.querySelector('[data-start]');
  if (!form) return;
  var T = form.dataset, ta = form.querySelector('textarea'), hidden = form.querySelector('[name=service]'), row = form.querySelector('[data-st-found]'), opts = form.querySelector('[data-st-opts]'), chips = [].slice.call(form.querySelectorAll('[data-st-chip]'));
  var chosen = form.querySelector('[data-st-chosen]'), finder = null, asked = null, needs = {}, timer = 0, own = false, turn = 0;
  // The plain service of each matter goes before its special cases when the words fit both about as well
  var PLAIN = { 'prestaciones-reclamo': 1, sucesion: 1, divorcio: 1, srl: 1, cobro: 1, 'residencia-temporal': 1, deslinde: 1, marca: 1, desalojo: 1, testamento: 1 };
  var sound = function (n) { if (window.LegalSound) window.LegalSound.play(n); };
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  // own: the visitor tapped it themselves; a service the text suggested gives way when the text changes
  function pick(id, name, price, byHand) {
    own = Boolean(byHand && id); hidden.value = id || '';
    chosen.hidden = !id; row.hidden = Boolean(id) || !opts.children.length;
    if (id) { chosen.querySelector('strong').textContent = name; var fee = String(price || '').split(';'); chosen.querySelector('[data-st-price]').textContent = fee[0]; chosen.querySelector('[data-st-rest]').textContent = fee.slice(1).join(';').trim(); papersOf(id); }
    chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.stChip === id)); });
    form.querySelector('[data-st-chips]').hidden = Boolean(id) || !row.hidden;
  }
  // The papers that service asks for, by name, right above the button that adds them (the list of its own page)
  function papersOf(id) {
    var line = chosen.querySelector('[data-st-docs]'); line.hidden = true;
    (needs[id] || (needs[id] = fetch('/leo-pasos/' + encodeURIComponent(id), { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }))).then(function (j) {
      if (hidden.value !== id || !j.docs || !j.docs.length) return;
      line.querySelector('span').textContent = j.docs.join(' · '); line.hidden = false;
    }).catch(function () { delete needs[id]; /* said again in the next step */ });
  }
  function load() {
    if (!asked) asked = Promise.resolve(window.leoReady && window.leoReady()).then(function () { return window.ldIndex && window.LeoFind ? window.ldIndex() : []; }).then(function (items) {
      var svc = items.filter(function (x) { return x.u.indexOf('/servicios#') === 0; });
      if (svc.length) finder = window.LeoFind.build(svc, svc.reduce(function (m, it) { m[it.u.replace('/servicios#', '')] = it.p || []; return m; }, {}));
    }).catch(function () { asked = null; });
    return asked;
  }
  var read = function (t) { return window.LeoDE && document.documentElement.lang === 'de' ? window.LeoDE.gloss(t) : t; };   // German is glossed first, as in Leo's chat
  var short = function (t) { return String(t || '').split(';')[0].trim(); };
  function look() {
    var mine = ++turn, text = ta.value.trim();
    if (own) return Promise.resolve();
    return load().then(function () {
      if (mine !== turn || own) return;
      var hits = finder && text.length > 7 ? finder.search(read(text), 12).map(function (h) { return { id: h.id, it: h.it, near: h.near, sc: h.sc * (PLAIN[h.id] ? 1.3 : 1) }; }).sort(function (x, y) { return y.sc - x.sc; }).filter(function (h, i, a) { return h.near >= 0.3 && h.sc >= a[0].sc * 0.75; }).slice(0, 3) : [];
      opts.textContent = '';
      hits.forEach(function (h) {
        var b = el('button', 'st-opt'); b.type = 'button'; b.append(el('span', '', h.it.t), el('em', '', short(h.it.$)));
        b.addEventListener('click', function () { pick(h.id, h.it.t, h.it.$, true); chosen.querySelector('button').focus(); sound('step'); });
        opts.append(b);
      });
      pick('', '', '', false);
    });
  }
  ta.addEventListener('focus', load, { once: true });
  // Enough written: the box's whole outline, both lines, turns from red to green (.is-enough, as in the intake)
  var enough = function () { ta.classList.toggle('is-enough', ta.value.trim().length >= 20); };
  ta.addEventListener('input', enough); enough();
  ta.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(look, 450); });
  chips.forEach(function (c) { c.setAttribute('role', 'button'); c.addEventListener('click', function (e) { e.preventDefault(); pick(c.dataset.stChip, c.dataset.name, c.dataset.price, true); ta.focus({ preventScroll: true }); sound('tap'); }); c.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); c.click(); } }); });
  chosen.querySelector('button').addEventListener('click', function () { own = false; pick('', '', '', false); look(); ta.focus({ preventScroll: true }); });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); clearTimeout(timer);
    var text = ta.value.trim();
    try { if (text) localStorage.setItem('ld-draft-intake', JSON.stringify({ v: ta.value, t: Date.now() })); sessionStorage.setItem('juris-inicio', '1'); } catch (x) { form.submit(); return; }
    // Said in their own words and nothing picked: the lawyer decides which service it is
    var to = '/empezar' + (hidden.value ? '?servicio=' + encodeURIComponent(hidden.value) : text.length >= 20 ? '?servicio=otro' : '');
    // Photos just added are still being kept on this device: leave once they are (four seconds at most)
    Promise.race([Promise.resolve(window.JurisPapers && window.JurisPapers.kept()), new Promise(function (ok) { setTimeout(ok, 4000); })]).then(function () { location.assign(to); });
  });
  if (ta.value.trim()) look();
})();
