// UX agent 1: the first-time visitor's path (intake picker, sign-in, register, forgot, reset)
(function () {
  'use strict';
  var en = document.documentElement.lang === 'en';
  var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  var session = {
    get: function (k) { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* private mode */ } },
  };
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Intake: finding one service among a few hundred ----------
  // Without this script the picker is a plain list of radio buttons by area. With it: a search that ranks,
  // areas that open one at a time, and a summary of the choice that folds the list away.
  (function picker() {
    var pk = document.querySelector('[data-pk]');
    if (!pk) return;
    var q = function (sel) { return pk.querySelector(sel); };
    var body = q('[data-pk-body]'), chosen = q('[data-pk-chosen]'), find = q('[data-pk-find]'), input = q('[data-pk-input]');
    var clear = q('[data-pk-clear]'), status = q('[data-pk-status]'), tiles = q('[data-pk-tiles]'), results = q('[data-pk-results]');
    var list = q('[data-pk-list]'), more = q('[data-pk-more]'), none = q('[data-pk-none]'), other = q('.pk-other'), quick = q('[data-pk-quick]');
    if (!body || !chosen || !find || !input || !tiles || !results || !list || !other) return;
    var groups = [].slice.call(pk.querySelectorAll('.pk-group'));
    var radios = [].slice.call(pk.querySelectorAll('input[name="service"]'));
    var form = pk.closest('form');
    var T = pk.dataset;
    var STOP = {}; 'de del la las el los un una unos unas y o a en con por para que mi mis su sus me se lo le al es quiero necesito tengo como hacer the an of to for my i in on and or need want how do with'.split(' ').forEach(function (w) { STOP[w] = 1; });

    var items = [];
    groups.forEach(function (g) {
      [].slice.call(g.querySelectorAll('.pk-card')).forEach(function (label, i) {
        var r = label.querySelector('input');
        var sub = el('small', 'pk-sub');
        sub.appendChild(el('b', '', r.dataset.areaName)); sub.appendChild(document.createTextNode(r.dataset.sum ? ' · ' + r.dataset.sum : ''));
        label.querySelector('span').appendChild(sub);
        items.push({ r: r, label: label, home: g.querySelector('.svc-cards'), i: i, name: norm(r.dataset.name), sum: norm(r.dataset.sum), kw: norm(label.dataset.kw), hints: (label.dataset.hints || '').split('|').filter(Boolean) });
      });
    });

    // A polite announcement that survives the list being folded away
    var live = el('p', 'sr-only'); live.setAttribute('role', 'status'); pk.appendChild(live);
    var say = function (t) { live.textContent = ''; setTimeout(function () { live.textContent = t; }, 60); };

    var mode = 'browse', openArea = '', showAll = false, lastArrow = 0;
    var checked = function () { return radios.filter(function (r) { return r.checked; })[0] || null; };
    var syncValidity = function () { input.setCustomValidity(checked() ? '' : T.tNeed); };
    var goTo = function (node) { if (node && node.scrollIntoView) node.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); };

    var sendHome = function () {
      // Cards borrowed by the results list go back to their area, in catalog order
      items.forEach(function (it) { if (it.label.parentNode !== it.home) it.moved = true; });
      groups.forEach(function (g) {
        var home = g.querySelector('.svc-cards');
        if (!items.some(function (it) { return it.home === home && it.moved; })) return;
        items.filter(function (it) { return it.home === home; }).forEach(function (it) { home.appendChild(it.label); it.moved = false; });
      });
    };

    var setMode = function (m, area) {
      mode = m; openArea = m === 'area' ? area : '';
      if (m !== 'search') sendHome();
      pk.dataset.mode = m;
      tiles.hidden = m !== 'browse';
      results.hidden = m !== 'search';
      if (quick) quick.hidden = m === 'search';
      groups.forEach(function (g) {
        var on = m === 'area' && g.dataset.area === area;
        g.classList.toggle('is-open', on);
        var back = g.querySelector('[data-pk-back]'); if (back) back.hidden = !on;
      });
      if (m === 'search') results.after(other); else find.after(other);
      if (m !== 'search') status.textContent = '';
    };

    var score = function (it, tokens, whole) {
      var total = 0, hint = false;
      for (var h = 0; h < it.hints.length; h++) {
        var w = it.hints[h];
        if (whole.indexOf(w) > -1 || (whole.length >= 4 && w.indexOf(whole) === 0) || (tokens.length > 1 && tokens.every(function (x) { return x.length > 3 && w.indexOf(x) > -1; }))) { hint = true; break; }
      }
      for (var t = 0; t < tokens.length; t++) {
        var tok = tokens[t], alt = tok.length > 4 && /s$/.test(tok) ? tok.replace(/e?s$/, '') : tok, best = 0;
        [tok, alt].forEach(function (x) {
          var at = it.name.indexOf(x);
          if (at > -1) best = Math.max(best, at === 0 || /[^a-z0-9]/.test(it.name.charAt(at - 1)) ? 30 : 20);
          else if (it.sum.indexOf(x) > -1) best = Math.max(best, 8);
          else if (it.kw.indexOf(x) > -1) best = Math.max(best, 2);
        });
        if (!best && !hint) return 0;
        total += best;
      }
      return total / tokens.length + (hint ? 60 : 0);
    };

    var search = function () {
      var raw = input.value.trim(), whole = norm(raw).replace(/[^a-z0-9ñ]+/g, ' ').trim();
      clear.hidden = !raw;
      if (!whole) { if (mode === 'search') setMode('browse'); return; }
      var tokens = whole.split(' ').filter(function (w) { return !STOP[w] && w.length > 1; });
      if (!tokens.length) tokens = whole.split(' ');
      var hits = items.map(function (it) { return { it: it, sc: score(it, tokens, whole) }; }).filter(function (x) { return x.sc > 0; })
        .sort(function (a, b) { return b.sc - a.sc; });
      // Close matches first; loose ones (found only in an area's general words) wait behind "show more"
      var strong = hits.filter(function (x) { return x.sc >= 20; });
      var first = (strong.length ? strong : hits).slice(0, 6);
      var shown = showAll ? hits.slice(0, 40) : first;
      setMode('search');
      sendHome();
      shown.forEach(function (x) { list.appendChild(x.it.label); });
      var rest = Math.min(hits.length, 40) - shown.length;
      more.hidden = rest <= 0; if (rest > 0) more.textContent = T.tMore.replace('{n}', rest);
      none.hidden = hits.length > 0;
      if (!hits.length) none.querySelector('[data-pk-none-text]').textContent = T.tNone.replace('{q}', raw);
      status.textContent = !hits.length ? '' : hits.length === 1 ? T.tOne : T.tResults.replace('{n}', hits.length);
      if (!hits.length) say(T.tNone.replace('{q}', raw));
    };

    var fold = function (focus) {
      var r = checked(); if (!r) return;
      q('[data-pk-name]').textContent = r.dataset.name;
      q('[data-pk-price]').textContent = r.dataset.price || '';
      var time = q('[data-pk-time]'); time.textContent = r.dataset.time || ''; time.hidden = !r.dataset.time;
      var sum = q('[data-pk-sum]'); sum.textContent = r.dataset.sum || ''; sum.hidden = !r.dataset.sum;
      chosen.hidden = false; body.hidden = true; pk.classList.add('is-chosen');
      syncValidity();
      // The sign-in detour comes back to this same service
      document.querySelectorAll('a[data-pk-signin]').forEach(function (a) {
        try { var u = new URL(a.href); u.searchParams.set('next', '/empezar?servicio=' + r.value); a.href = u.pathname + u.search; } catch (e) { /* keep the link as it is */ }
      });
      if (r.value !== 'otro') {
        var seen = (store.get('ld-ux1-recent') || []).filter(function (x) { return x && x.id !== r.value; });
        seen.unshift({ id: r.value, t: Date.now() }); store.set('ld-ux1-recent', seen.slice(0, 4));
      }
      if (focus) {
        say(T.tPicked.replace('{s}', r.dataset.name));
        chosen.classList.remove('pk-pop'); void chosen.offsetWidth; chosen.classList.add('pk-pop');
        chosen.focus({ preventScroll: true }); goTo(pk);
      }
    };

    var unfold = function () {
      chosen.hidden = true; body.hidden = false; pk.classList.remove('is-chosen');
      input.value = ''; clear.hidden = true; showAll = false; sendHome();
      var r = checked(), g = r && r.closest('.pk-group');
      if (g) { setMode('area', g.dataset.area); r.focus(); }
      else { setMode('browse'); input.focus(); }
    };

    var pick = function (id, focus) {
      var r = radios.filter(function (x) { return x.value === id; })[0]; if (!r) return;
      r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true }));
      fold(focus);
    };

    // ---- wiring ----
    radios.forEach(function (r) { r.required = false; });
    pk.classList.add('pk-js');
    find.hidden = false;

    var timer = 0;
    input.addEventListener('input', function () { showAll = false; syncValidity(); clearTimeout(timer); timer = setTimeout(search, 90); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && input.value) { e.preventDefault(); input.value = ''; search(); return; }
      if (e.key !== 'Enter' && e.key !== 'ArrowDown') return;
      if (e.key === 'Enter') e.preventDefault(); // never send the whole form from the search box
      clearTimeout(timer); search();
      var target = mode === 'search' ? (list.querySelector('input') || none.querySelector('button')) : null;
      if (target) { e.preventDefault(); target.focus(); }
    });
    clear.addEventListener('click', function () { input.value = ''; search(); input.focus(); });
    more.addEventListener('click', function () {
      var n = list.children.length; showAll = true; search();
      var next = list.children[n]; if (next) next.querySelector('input').focus();
    });

    pk.addEventListener('keydown', function (e) {
      if (!e.target.matches || !e.target.matches('input[name="service"]')) return;
      if (/^Arrow/.test(e.key)) lastArrow = Date.now();
      if (e.key === 'Enter') { e.preventDefault(); if (!e.target.checked) { e.target.checked = true; e.target.dispatchEvent(new Event('change', { bubbles: true })); } fold(true); }
    });
    pk.addEventListener('click', function (e) {
      var t = e.target;
      if (t.matches('input[name="service"]')) {
        // Arrow keys move the selection one by one without folding the list; a tap, click, Space or Enter confirms
        if (Date.now() - lastArrow > 150) fold(true);
        return;
      }
      var b = t.closest('button'); if (!b || !pk.contains(b)) return;
      if (b.matches('.pk-tile')) {
        setMode('area', b.dataset.area);
        var g = groups.filter(function (x) { return x.dataset.area === b.dataset.area; })[0], h = g && g.querySelector('h3');
        if (h) { say(T.tIn.replace('{n}', g.querySelectorAll('.pk-card').length).replace('{a}', h.textContent.trim())); h.focus({ preventScroll: true }); goTo(pk); }
      } else if (b.hasAttribute('data-pk-back')) {
        var was = openArea; input.value = ''; clear.hidden = true; setMode('browse');
        var tile = was && tiles.querySelector('.pk-tile[data-area="' + was + '"]');
        if (tile) tile.focus({ preventScroll: true }); else input.focus({ preventScroll: true });
        goTo(pk);
      } else if (b.dataset.pkPick) {
        pick(b.dataset.pkPick, true);
      } else if (b.dataset.pkQ) {
        input.value = b.dataset.pkQ; showAll = false; search();
        var firstHit = list.querySelector('input'); if (firstHit) firstHit.focus({ preventScroll: true });
        goTo(pk);
      } else if (b.hasAttribute('data-pk-change')) {
        unfold(); goTo(pk);
      }
    });
    // A choice made elsewhere (Leo's proposal under the description, a remembered service) folds the list too
    pk.addEventListener('change', function (e) {
      if (!e.target.matches('input[name="service"]')) return;
      syncValidity();
      if (!pk.contains(document.activeElement) || body.hidden) fold(false);
    });
    // Leaving the list by keyboard with something selected folds it
    body.addEventListener('focusout', function (e) {
      if (!checked() || body.hidden) return;
      var to = e.relatedTarget; if (to && !pk.contains(to)) fold(false);
    });

    // Seen before on this device (never sent to the server)
    var recentBox = q('[data-pk-recent]');
    if (recentBox) {
      var ids = (store.get('ld-ux1-recent') || []).filter(function (x) { return x && x.t && Date.now() - x.t < 30 * 864e5; }).map(function (x) { return x.id; });
      var lastSvc = store.get('ld-last-service'); if (lastSvc && lastSvc.id && Date.now() - lastSvc.t < 14 * 864e5 && ids.indexOf(lastSvc.id) < 0) ids.unshift(lastSvc.id);
      var known = ids.map(function (id) { return radios.filter(function (r) { return r.value === id && id !== 'otro'; })[0]; }).filter(Boolean).slice(0, 3);
      if (known.length) {
        recentBox.appendChild(el('span', 'pk-quick-k', T.tRecent + ':'));
        known.forEach(function (r) { var b = el('button', 'chip pk-chip', r.dataset.name); b.type = 'button'; b.dataset.pkPick = r.value; recentBox.appendChild(document.createTextNode(' ')); recentBox.appendChild(b); });
        recentBox.hidden = false;
      }
    }

    setMode('browse');
    if (checked()) fold(false);
    else if (pk.dataset.open) setMode('area', pk.dataset.open);
    syncValidity();
    if (form) form.addEventListener('submit', function () { syncValidity(); }, true);
  })();

  // ---------- Account forms: sign in, register, forgot, reset, and the account step of intake ----------
  (function account() {
    var forms = [].slice.call(document.querySelectorAll('form[action="/empezar"], form[action="/registro"], form[action="/ingresar"], form[action="/recuperar"], form[action^="/restablecer/"]'));
    if (!forms.length && !document.querySelector('[data-ux1-sent]')) return;

    forms.forEach(function (form) {
      var pw = form.querySelector('input[name="password"]');
      if (pw) {
        // Caps Lock is the usual reason a correct password is refused
        var caps = el('p', 'ux1-caps', en ? 'Caps Lock is on.' : 'Las mayúsculas están activadas (Bloq Mayús).');
        caps.hidden = true; caps.setAttribute('role', 'status');
        var hostField = pw.closest('.field') || pw.parentNode; hostField.appendChild(caps);
        var check = function (e) { if (e.getModifierState) caps.hidden = !e.getModifierState('CapsLock'); };
        pw.addEventListener('keydown', check); pw.addEventListener('keyup', check);
        pw.addEventListener('blur', function () { caps.hidden = true; });
        // After an error the password box comes back empty: say so instead of leaving it to be discovered
        if (document.querySelector('[data-errors]') && !pw.value && pw.autocomplete === 'new-password') {
          var again = el('p', 'ux1-again', en ? 'For your security we did not keep the password: please type it again.' : 'Por seguridad no conservamos la contraseña: escríbala de nuevo.');
          again.id = 'ux1-again'; hostField.appendChild(again);
          pw.setAttribute('aria-describedby', ((pw.getAttribute('aria-describedby') || '') + ' ux1-again').trim());
          pw.addEventListener('input', function () { again.remove(); }, { once: true });
        }
      }
      // The email typed at sign-in follows the visitor to "forgot my password" and back
      var email = form.querySelector('input[name="email"]');
      if (email && /^\/(ingresar|recuperar)$/.test(form.getAttribute('action'))) {
        if (!email.value && session.get('ld-ux1-email')) email.value = session.get('ld-ux1-email');
        var keep = function () { if (email.value.trim()) session.set('ld-ux1-email', email.value.trim()); };
        email.addEventListener('change', keep); form.addEventListener('submit', keep);
        document.querySelectorAll('a[href="/recuperar"], a[href^="/ingresar"]').forEach(function (a) { a.addEventListener('click', keep); });
      }
    });

    // "We sent a link": name the address, so a typo is noticed right away
    var sent = document.querySelector('[data-ux1-sent]'), addr = session.get('ld-ux1-email');
    if (sent && addr) { sent.querySelector('strong').textContent = addr; sent.hidden = false; }
  })();
})();
