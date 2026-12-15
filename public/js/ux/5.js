// UX agent 5: lawyer overview lists (cases, clients). Search as you type and instant filters; without this
// script the same form works with its buttons.
(function () {
  var form = document.querySelector('[data-ux5-form]');
  var results = document.querySelector('[data-ux5-results]');
  if (!form || !results || !window.fetch || !window.DOMParser) return;
  document.documentElement.classList.add('ux5-js');

  var more = form.querySelector('[data-ux5-more]');
  if (more && window.matchMedia('(min-width: 900px)').matches) more.open = true;

  var seq = 0, timer = null;
  function urlFor() {
    var p = new URLSearchParams();
    new FormData(form).forEach(function (v, k) { if (v && !(k === 'orden' && v === 'prioridad')) p.set(k, v); });
    var s = p.toString();
    return form.getAttribute('action') + (s ? '?' + s : (form.querySelector('[name=ver]') ? '?ver=activos' : ''));
  }
  function load(url, keepFocus) {
    var mine = ++seq;
    results.classList.add('ux5-loading');
    results.setAttribute('aria-busy', 'true');
    fetch(url, { credentials: 'same-origin', headers: { 'X-Requested-With': 'fetch' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (html) {
        if (mine !== seq) return;
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var next = doc.querySelector('[data-ux5-results]');
        if (!next) { location.href = url; return; }
        results.innerHTML = next.innerHTML;
        // Tabs and their counts depend on the search too.
        var tabs = form.querySelector('.ux5-tabs'), newTabs = doc.querySelector('.ux5-tabs');
        if (tabs && newTabs) tabs.innerHTML = newTabs.innerHTML;
        document.querySelectorAll('.ux5-export, .ux5-export-foot a').forEach(function (a) {
          var n = doc.querySelector('.ux5-export'); if (n) a.setAttribute('href', n.getAttribute('href'));
        });
        try { history.replaceState(null, '', url); } catch (e) { /* ignore */ }
      })
      .catch(function () { if (!keepFocus) location.href = url; })
      .then(function () { if (mine === seq) { results.classList.remove('ux5-loading'); results.removeAttribute('aria-busy'); } });
  }

  var q = form.querySelector('[data-ux5-q]');
  if (q) q.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(function () { load(urlFor(), true); }, 220);
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(timer); load(urlFor(), true); if (q) q.blur(); });
  form.querySelectorAll('[data-ux5-auto]').forEach(function (sel) {
    sel.addEventListener('change', function () { load(urlFor(), true); });
  });
  // "Show more" keeps her place in the list instead of reloading the page.
  results.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-ux5-swap]');
    if (!a) return;
    e.preventDefault();
    load(a.getAttribute('href'), true);
  });
})();
