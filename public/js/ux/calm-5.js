// Calm layer 5: free resources (tools, templates, guides, glossary, questions, verifier).
// Everything here only folds what the page already shows; without this script the pages show it all.
(function () {
  'use strict';
  var OFF = 'c5-off';
  var plain = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var byHash = function (hash) {
    if (!hash || hash.length < 2) return null;
    var raw = hash.slice(1), el = document.getElementById(raw);
    if (!el) { try { el = document.getElementById(decodeURIComponent(raw)); } catch (e) { el = null; } }
    return el;
  };
  document.documentElement.classList.add('c5-js');

  // ---------- One group at a time ----------
  // A row of chips that used to jump down a long page now shows only the chosen group.
  var tabsets = [];
  document.querySelectorAll('nav[data-c5-tabs]').forEach(function (nav) {
    if (nav.hidden) return; // a search made on the server is already showing its own results
    var links = [].slice.call(nav.querySelectorAll('a[href^="#"]'));
    var panels = links.map(function (a) { return byHash(a.getAttribute('href')); });
    if (links.length < 2 || panels.some(function (p) { return !p; })) return;
    var set = { nav: nav, links: links, panels: panels, current: 0, paused: false };
    set.draw = function () {
      panels.forEach(function (p, i) { p.classList.toggle(OFF, !set.paused && i !== set.current); });
      links.forEach(function (a, i) { if (!set.paused && i === set.current) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    };
    set.pick = function (i) { set.current = i; set.draw(); };
    set.pause = function (on) { set.paused = on; set.draw(); };
    // A link to a group, or to something inside one, opens that group
    set.fromHash = function (scroll) {
      var el = byHash(location.hash);
      if (!el) return false;
      var i = panels.findIndex(function (p) { return p === el || p.contains(el); });
      if (i < 0) return false;
      set.pick(i);
      if (scroll && el !== panels[i]) {
        el.classList.add('c5-hit');
        el.scrollIntoView({ block: 'center' });
      }
      return true;
    };
    links.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        set.pick(i);
        try { history.replaceState(null, '', a.getAttribute('href')); } catch (_) { /* stays on the same address */ }
      });
    });
    nav.classList.add('c5-tabs');
    if (!set.fromHash(true)) set.draw();
    tabsets.push(set);
  });
  if (tabsets.length) addEventListener('hashchange', function () { tabsets.forEach(function (s) { s.fromHash(true); }); });
  // Printing shows every group (the stylesheet does it); nothing to undo here.

  // Template library: while a search is typed, every category with a match shows
  var tplBox = document.querySelector('[data-tpl-filter]'), tplSet = tabsets.filter(function (s) { return s.nav.dataset.c5Tabs === 'tpl'; })[0];
  if (tplBox && tplSet) {
    var tplInput = tplBox.querySelector('input[type=search]');
    var tplSync = function () { tplSet.pause(Boolean(tplInput.value.trim())); };
    tplInput.addEventListener('input', tplSync); tplSync();
  }

  // ---------- Glossary: find a word ----------
  var find = document.querySelector('[data-c5-find]');
  if (find) {
    var input = find.querySelector('input'), none = document.querySelector('[data-c5-none]');
    var set = tabsets[0];
    var rows = [].slice.call(document.querySelectorAll('.glossary dt')).map(function (dt) {
      var dd = dt.nextElementSibling;
      return { dt: dt, dd: dd, term: plain(dt.textContent), text: plain(dt.textContent + ' ' + (dd ? dd.textContent : '')) };
    });
    find.hidden = false;
    input.addEventListener('input', function () {
      var words = plain(input.value).split(/\s+/).filter(Boolean), shown = 0;
      // A word in the term itself counts first; if no term has it, the definitions are searched
      var inTerm = words.length && rows.some(function (r) { return words.every(function (w) { return r.term.indexOf(w) >= 0; }); });
      rows.forEach(function (r) {
        var hay = inTerm ? r.term : r.text;
        var on = !words.length || words.every(function (w) { return hay.indexOf(w) >= 0; });
        r.dt.classList.toggle(OFF, !on); if (r.dd) r.dd.classList.toggle(OFF, !on);
        if (on) shown++;
      });
      if (set) {
        set.pause(words.length > 0);
        if (words.length) set.panels.forEach(function (p) { p.classList.toggle(OFF, !p.querySelector('dt:not(.' + OFF + ')')); });
        set.nav.classList.toggle(OFF, words.length > 0);
      }
      if (none) none.hidden = shown > 0;
    });
  }

  // ---------- Questionnaires: one question at a time ----------
  document.querySelectorAll('form[data-c5-steps]').forEach(function (form) {
    var all = [].slice.call(form.querySelectorAll('fieldset'));
    var submit = form.querySelector('button[type=submit]');
    if (all.length < 3 || !submit) return;
    var submitRow = submit.parentNode, at = 0;
    var live = function () { return all.filter(function (f) { return !f.hidden; }); };
    var answered = function (f) { return Boolean(f.querySelector('input:checked')) || !f.querySelector('input[required]'); };

    var bar = document.createElement('div'); bar.className = 'c5-step-bar';
    var label = document.createElement('p'); label.className = 'c5-step-label'; label.setAttribute('aria-live', 'polite');
    var meter = document.createElement('progress'); meter.className = 'c5-step-meter'; meter.setAttribute('aria-hidden', 'true');
    bar.appendChild(label); bar.appendChild(meter);
    form.insertBefore(bar, all[0]);

    var nav = document.createElement('div'); nav.className = 'c5-step-nav';
    var back = document.createElement('button'); back.type = 'button'; back.className = 'btn btn-ghost'; back.textContent = '← ' + form.dataset.c5Back;
    var next = document.createElement('button'); next.type = 'button'; next.className = 'btn'; next.textContent = form.dataset.c5Next + ' →';
    nav.appendChild(back); nav.appendChild(next);
    form.insertBefore(nav, submitRow);
    nav.appendChild(submitRow);
    form.classList.add('c5-stepping');

    var draw = function (focus) {
      var list = live();
      if (at > list.length - 1) at = list.length - 1;
      all.forEach(function (f) { f.classList.toggle(OFF, f !== list[at]); });
      var last = at === list.length - 1;
      back.classList.toggle(OFF, at === 0);
      next.classList.toggle(OFF, last);
      submitRow.classList.toggle(OFF, !last);
      label.textContent = form.dataset.c5Of.replace('{n}', at + 1).replace('{m}', list.length);
      meter.max = list.length; meter.value = at + 1;
      if (focus) {
        var target = list[at].querySelector('input:checked') || list[at].querySelector('input');
        if (target) { try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); } }
      }
    };
    var go = function (n, focus) { at = Math.max(0, n); draw(focus); };
    var firstOpen = function () { var list = live(); for (var i = 0; i < list.length; i++) if (!answered(list[i])) return i; return -1; };

    back.addEventListener('click', function () { go(at - 1, true); });
    next.addEventListener('click', function () {
      var cur = live()[at];
      if (!answered(cur)) { cur.querySelector('input').reportValidity(); return; }
      go(at + 1, true);
    });
    // A tap on an answer moves on by itself; arrow keys only move between answers
    var byPointer = false;
    form.addEventListener('click', function (e) { byPointer = e.detail > 0 && Boolean(e.target.closest('fieldset label')); });
    form.addEventListener('change', function (e) {
      if (!e.target.matches('fieldset input[type=radio]')) return;
      var tapped = byPointer; byPointer = false;
      setTimeout(function () {
        var list = live(), i = list.indexOf(e.target.closest('fieldset'));
        if (tapped && i === at && i < list.length - 1) go(at + 1, true); else draw(false);
      }, tapped ? 220 : 0);
    });
    // Sending with a question left open goes back to that question instead of failing silently
    submit.addEventListener('click', function (e) {
      var i = firstOpen();
      if (i < 0) return;
      e.preventDefault(); go(i, false);
      live()[i].querySelector('input').reportValidity();
    });
    // Answers kept by the browser (back button): start at the first open question
    var start = firstOpen();
    go(start < 0 ? live().length - 1 : start, false);
  });

  // ---------- Results: the "change my answers" fold opens when a link points inside it ----------
  var again = document.querySelector('details.c5-again');
  if (again) {
    var inside = byHash(location.hash);
    if (inside && again.contains(inside)) again.open = true;
    // Printing a result never needs the form; the fold stays as the visitor left it.
  }
})();
