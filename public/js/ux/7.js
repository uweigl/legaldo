// UX agent 7: template library, questionnaire, generated document, template admin
(function () {
  'use strict';
  var PREFIX = 'ld-tpl-draft-', KEEP_DAYS = 14;
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; } },
    del: function (k) { try { localStorage.removeItem(k); } catch (_) {} },
    keys: function () { try { return Object.keys(localStorage).filter(function (k) { return k.indexOf(PREFIX) === 0; }); } catch (_) { return []; } },
  };
  var session = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (_) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (_) {} },
    del: function (k) { try { sessionStorage.removeItem(k); } catch (_) {} },
  };
  var el = function (tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; };
  var fresh = function (d) { return d && d.t && Date.now() - d.t < KEEP_DAYS * 864e5 && d.v; };
  document.documentElement.classList.add('ux7-js');

  // Drafts past their keep time are dropped wherever the visitor lands
  store.keys().forEach(function (k) { if (!fresh(store.get(k))) store.del(k); });

  // ---------- Library index ----------
  (function () {
    var box = document.querySelector('[data-tpl-filter]');
    if (!box) return;
    var input = box.querySelector('#tpl-q'), count = box.querySelector('[data-ux7-count]'), form = box.querySelector('form');
    if (!input || !count) return;
    var cards = [].slice.call(document.querySelectorAll('.tpl-card'));
    var fire = function () { input.dispatchEvent(new Event('input', { bubbles: true })); };
    var tell = function () {
      var q = input.value.trim();
      count.textContent = '';
      if (q) {
        var n = cards.filter(function (c) { return !c.hidden; }).length;
        count.appendChild(document.createTextNode((n === 1 ? count.dataset.one : count.dataset.many.replace('{n}', n)) + ' '));
        var all = el('button', '', document.documentElement.lang === 'en' ? 'Show all' : 'Ver todas'); all.type = 'button';
        all.addEventListener('click', function () { input.value = ''; fire(); input.focus(); });
        count.appendChild(all);
      }
      var nav = box.querySelector('.filters'); if (nav) nav.hidden = false;
      try { history.replaceState(null, '', q ? '?q=' + encodeURIComponent(q) : location.pathname + location.hash); } catch (_) {}
    };
    // Runs after the main script has filtered the cards
    input.addEventListener('input', function () { setTimeout(tell, 0); });
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault(); input.blur();
      var first = cards.filter(function (c) { return !c.hidden; })[0];
      if (first) first.closest('.tpl-section').scrollIntoView({ block: 'start' });
    });
    box.addEventListener('click', function (e) {
      var a = e.target.closest('[data-ux7-q]');
      if (!a) return;
      e.preventDefault(); input.value = a.dataset.ux7Q; fire();
    });
    if (input.value.trim()) fire();
  })();

  // Index: templates started on this device and not finished
  (function () {
    var host = document.querySelector('[data-ux7-resume]');
    if (!host) return;
    var draw = function () {
      var items = store.keys().map(function (k) { return { k: k, id: k.slice(PREFIX.length), d: store.get(k) }; })
        .filter(function (x) { return fresh(x.d) && x.d.title && /^[a-z0-9-]+$/.test(x.id) && document.querySelector('.tpl-card[href="/plantillas/' + x.id + '"]'); })
        .sort(function (a, b) { return b.d.t - a.d.t; }).slice(0, 3);
      host.textContent = '';
      host.hidden = !items.length;
      if (!items.length) return;
      host.appendChild(el('h2', '', host.dataset.title));
      var ul = el('ul', 'ux7-resume-list');
      items.forEach(function (x) {
        var li = el('li'), left = el('div');
        left.appendChild(el('strong', '', x.d.title));
        left.appendChild(el('p', 'hint', host.dataset.note));
        var act = el('p', 'actions'), go = el('a', 'btn btn-small', host.dataset.go), drop = el('button', 'link', host.dataset.drop);
        go.href = '/plantillas/' + x.id; drop.type = 'button';
        drop.addEventListener('click', function () { store.del(x.k); draw(); });
        act.appendChild(go); act.appendChild(drop); li.appendChild(left); li.appendChild(act); ul.appendChild(li);
      });
      host.appendChild(ul);
    };
    draw();
  })();

  // ---------- Questionnaire ----------
  (function () {
    var form = document.querySelector('[data-ux7-form]');
    if (!form) return;
    var d = form.dataset, isDoc = d.ux7Form.indexOf('doc-') === 0, key = PREFIX + d.ux7Form, en = d.ux7Lang === 'en';
    var fields = [].slice.call(form.querySelectorAll('.field [name]'));
    var wrapOf = function (f) { return f.closest('.field'); };

    // The progress bar stays below the site header instead of sliding under it
    var header = document.querySelector('.site-header');
    var setTop = function () { if (header) form.style.setProperty('--ux7-top', (getComputedStyle(header).position === 'sticky' ? header.offsetHeight + 8 : 8) + 'px'); };
    setTop(); addEventListener('resize', setTop);

    // Money: currency in front, thousands separators, and the figure as it will be printed
    var parseMoney = function (s) { var n = Number(String(s).replace(/[,\s]/g, '')); return isFinite(n) && n > 0 && n <= 999999999 && /\d/.test(s) ? n : null; };
    var fmt = function (n) { return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
    var symbol = function (w) { var c = form.querySelector('[name="' + w.dataset.ux7Currency + '"]'); return c && c.value === 'USD' ? 'US$' : 'RD$'; };
    var readbacks = [];
    var addRead = function (w, f) {
      var p = el('p', 'ux7-read'); p.id = f.id + '-read';
      var anchor = w.querySelector('.ux7-money, .ux7-date') || f; anchor.after(p);
      f.setAttribute('aria-describedby', ((f.getAttribute('aria-describedby') || '') + ' ' + p.id).trim());
      return p;
    };
    form.querySelectorAll('.field[data-ux7-type="money"]').forEach(function (w) {
      var f = w.querySelector('input'), box = el('div', 'ux7-money'), sym = el('span', '', symbol(w));
      sym.setAttribute('aria-hidden', 'true');
      f.before(box); box.appendChild(sym); box.appendChild(f);
      var p = addRead(w, f);
      var show = function () {
        sym.textContent = symbol(w);
        var n = parseMoney(f.value);
        p.textContent = n == null ? '' : (en ? 'It will read: ' : 'Se escribirá: ') + symbol(w) + fmt(n) + (en ? ', also spelled out in words' : ', también en letras');
      };
      f.addEventListener('input', show);
      f.addEventListener('blur', function () { var n = parseMoney(f.value); if (n != null) { f.value = fmt(n); show(); } });
      readbacks.push(show); show();
    });
    form.addEventListener('change', function (e) { if (e.target.tagName === 'SELECT') readbacks.forEach(function (fn) { fn(); }); });

    // Dates: read back in words (the browser may show month/day order), and one tap for today on the signing date
    form.querySelectorAll('.field[data-ux7-type="date"]').forEach(function (w) {
      var f = w.querySelector('input');
      if (f.name === 'fecha' && d.ux7Todayval) {
        var box = el('div', 'ux7-date'), b = el('button', 'btn btn-ghost btn-small', d.ux7Today); b.type = 'button';
        f.before(box); box.appendChild(f); box.appendChild(b);
        b.addEventListener('click', function () { f.value = d.ux7Todayval; f.dispatchEvent(new Event('input', { bubbles: true })); f.dispatchEvent(new Event('change', { bubbles: true })); });
      }
      var p = addRead(w, f);
      var show = function () {
        var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(f.value);
        p.textContent = m ? new Intl.DateTimeFormat('es-DO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))) : '';
      };
      f.addEventListener('input', show); f.addEventListener('change', show);
      readbacks.push(show); show();
    });
    form.querySelectorAll('.field[data-ux7-type="number"] input').forEach(function (f) {
      f.addEventListener('input', function () { var v = f.value.replace(/\D/g, ''); if (v !== f.value) f.value = v; });
    });

    // Draft: answers are kept on this device until the document is created
    var note = form.querySelector('[data-ux7-draft]'), saved = el('p', 'ux7-saved');
    saved.setAttribute('aria-live', 'off');
    var snapshot = function () { var v = {}; fields.forEach(function (f) { if (f.value && !(f.tagName === 'SELECT' && f.selectedIndex === 0)) v[f.name] = f.value; }); return v; };
    var typed = function (v) { return Object.keys(v).length > 0; };
    if (!isDoc) {
      session.del('ux7-pending');
      var draft = store.get(key);
      if (fresh(draft) && !d.ux7Server && typed(draft.v)) {
        fields.forEach(function (f) { if (draft.v[f.name] != null && !f.value) f.value = draft.v[f.name]; if (f.tagName === 'SELECT' && draft.v[f.name] != null) f.value = draft.v[f.name]; });
        readbacks.forEach(function (fn) { fn(); });
        note.textContent = ''; note.appendChild(el('span', '', d.ux7Restored));
        var wipe = el('button', '', d.ux7Clear); wipe.type = 'button';
        wipe.addEventListener('click', function () {
          store.del(key);
          fields.forEach(function (f) { if (f.tagName === 'SELECT') f.selectedIndex = 0; else f.value = ''; });
          note.hidden = true; saved.textContent = ''; readbacks.forEach(function (fn) { fn(); });
          form.dispatchEvent(new Event('input', { bubbles: true }));
          fields[0].focus();
        });
        note.appendChild(wipe); note.hidden = false;
        form.dispatchEvent(new Event('input', { bubbles: true }));
      }
      var timer, keep = form.querySelector('[data-ux7-keep]');
      var save = function () {
        var v = snapshot();
        if (!typed(v)) { store.del(key); saved.textContent = ''; return; }
        if (store.set(key, { t: Date.now(), title: d.ux7Title, v: v })) { saved.textContent = '✓ ' + d.ux7Saved; if (keep) keep.hidden = false; }
      };
      var end = form.querySelector('button[type=submit]'); end = end ? end.parentNode : form.querySelector('.ux7-gate');
      if (end) end.before(saved);
      form.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(save, 500); });
      form.addEventListener('change', save);
      form.querySelectorAll('[data-ux7-leave]').forEach(function (a) { a.addEventListener('click', save); });
      addEventListener('pagehide', function () { if (typed(snapshot())) save(); });
      if (keep && typed(snapshot())) keep.hidden = false;
    }

    // Checks before sending: every problem is shown at its own field, and the first one takes focus
    form.noValidate = true;
    var clearErr = function (f) {
      var w = wrapOf(f), p = w.querySelector('.field-error');
      if (p) { var ids = (f.getAttribute('aria-describedby') || '').split(' ').filter(function (x) { return x && x !== p.id; }); if (ids.length) f.setAttribute('aria-describedby', ids.join(' ')); else f.removeAttribute('aria-describedby'); p.remove(); }
      w.classList.remove('has-error'); f.removeAttribute('aria-invalid');
    };
    var setErr = function (f, msg) {
      clearErr(f);
      var w = wrapOf(f), p = el('p', 'field-error', msg); p.id = f.id + '-err';
      w.appendChild(p); w.classList.add('has-error'); f.setAttribute('aria-invalid', 'true');
      f.setAttribute('aria-describedby', ((f.getAttribute('aria-describedby') || '') + ' ' + p.id).trim());
    };
    var problem = function (f) {
      var type = wrapOf(f).dataset.ux7Type, v = f.value.trim();
      if (type === 'date' && f.validity && f.validity.badInput) return d.ux7Baddate;
      if (!v) return f.required ? d.ux7Missing : '';
      if (type === 'money' && parseMoney(v) == null) return d.ux7Badmoney;
      if (type === 'number' && !/^\d{1,6}$/.test(v)) return d.ux7Badnumber;
      if (type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(v)) return d.ux7Baddate;
      return '';
    };
    form.addEventListener('input', function (e) { if (e.target.name && wrapOf(e.target) && wrapOf(e.target).classList.contains('has-error')) clearErr(e.target); });
    form.addEventListener('focusout', function (e) {
      var f = e.target; if (!f.name || !wrapOf(f) || !f.value.trim()) return;
      var msg = problem(f); if (msg) setErr(f, msg);
    });
    form.addEventListener('submit', function (e) {
      var bad = [];
      fields.forEach(function (f) { var msg = problem(f); if (msg) { setErr(f, msg); bad.push(f); } else clearErr(f); });
      if (bad.length) {
        e.preventDefault(); e.stopImmediatePropagation();
        document.querySelectorAll('.nav-prog').forEach(function (x) { x.remove(); });
        var old = document.querySelector('[data-errors]'); if (old) old.remove();
        note.textContent = (bad.length === 1 ? d.ux7Summary1 : d.ux7Summary.replace('{n}', bad.length));
        note.hidden = false; note.classList.add('ux7-draft-bad');
        bad[0].focus({ preventScroll: true });
        wrapOf(bad[0]).scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        return;
      }
      if (!isDoc) session.set('ux7-pending', key);
    }, true);
  })();

  // ---------- Generated document ----------
  (function () {
    if (!document.querySelector('[data-ux7-doc]')) return;
    // The document now exists in the account: the device copy of the answers is no longer needed
    var pending = session.get('ux7-pending');
    if (pending && pending.indexOf(PREFIX) === 0) { store.del(pending); session.del('ux7-pending'); }
  })();

  // ---------- Lawyer: template list ----------
  (function () {
    var form = document.querySelector('[data-ux7-bulk]');
    if (!form) return;
    var d = form.dataset, rows = [].slice.call(form.querySelectorAll('.tpl-admin-row')), groups = [].slice.call(form.querySelectorAll('.tpl-admin-group'));
    var count = form.querySelector('[data-ux7-count]'), btns = [].slice.call(form.querySelectorAll('.tpl-bulk button[name=action]'));
    var status = document.querySelector('[data-ux7-status]'), none = document.querySelector('[data-ux7-none]');
    var search = document.querySelector('[data-filter-input="#tpl-admin"]');
    var show = 'all';
    var visible = function (r) { return !r.hidden && !r.classList.contains('ux7-off') && !r.closest('.tpl-admin-group').classList.contains('ux7-shut'); };
    var checked = function () { return rows.filter(function (r) { return r.querySelector('input').checked; }); };

    // Categories fold: 300+ rows are too long to scroll on a phone
    var narrow = matchMedia('(max-width: 700px)').matches;
    groups.forEach(function (g) {
      var legend = g.querySelector('legend'), b = el('button', 'ux7-toggle'); b.type = 'button';
      var set = function (shut) { g.classList.toggle('ux7-shut', shut); b.textContent = shut ? d.open : d.close; b.setAttribute('aria-expanded', String(!shut)); };
      b.addEventListener('click', function () { set(!g.classList.contains('ux7-shut')); tell(); });
      legend.appendChild(b); g._set = set; set(narrow);
    });

    function tell() {
      var sel = checked(), n = sel.length, hid = sel.filter(function (r) { return !visible(r); }).length;
      count.textContent = '';
      count.appendChild(document.createTextNode(n === 0 ? d.none : (n === 1 ? d.one : d.many.replace('{n}', n)) + (hid ? ' ' + d.hidden.replace('{n}', hid) : '')));
      if (n) { var u = el('button', '', d.uncheck); u.type = 'button'; u.addEventListener('click', function () { rows.forEach(function (r) { r.querySelector('input').checked = false; }); tell(); }); count.appendChild(u); }
      var vis = rows.filter(visible);
      if ((show !== 'all' || (search && search.value.trim())) && vis.length && vis.some(function (r) { return !r.querySelector('input').checked; })) {
        var a = el('button', '', d.visible.replace('{n}', vis.length)); a.type = 'button';
        a.addEventListener('click', function () { vis.forEach(function (r) { r.querySelector('input').checked = true; }); tell(); });
        count.appendChild(a);
      }
      btns.forEach(function (b) { b.setAttribute('aria-disabled', String(n === 0)); });
    }
    function apply() {
      rows.forEach(function (r) {
        var ok = show === 'all' || (show === 'edited' ? r.hasAttribute('data-ux7-edited') : r.dataset.ux7State === show);
        r.classList.toggle('ux7-off', !ok);
      });
      var any = false;
      groups.forEach(function (g) {
        var has = !!g.querySelector('.tpl-admin-row:not(.ux7-off):not([hidden])');
        g.classList.toggle('ux7-empty', !has); if (has) any = true;
        // A filter or a search opens what it found
        if (has && (show !== 'all' || (search && search.value.trim()))) g._set(false);
      });
      if (none) none.hidden = any;
      tell();
    }
    if (status) {
      status.hidden = false;
      status.addEventListener('click', function (e) {
        var b = e.target.closest('[data-ux7-show]'); if (!b) return;
        show = b.dataset.ux7Show;
        status.querySelectorAll('[data-ux7-show]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        apply();
      });
    }
    if (search) search.addEventListener('input', function () { setTimeout(apply, 0); });
    form.addEventListener('change', tell);
    form.addEventListener('click', function (e) { if (e.target.closest('[data-check-all]')) setTimeout(tell, 0); });
    form.addEventListener('submit', function (e) {
      var n = checked().length, action = e.submitter && e.submitter.value;
      if (!n) { e.preventDefault(); e.stopImmediatePropagation(); document.querySelectorAll('.nav-prog').forEach(function (x) { x.remove(); }); count.scrollIntoView({ block: 'center' }); return; }
      var q = (action === 'publish' ? d.askPublish : d.askUnpublish).replace('{n}', n);
      if (n === 1) q = q.replace(/(\d+) plantillas/, '1 plantilla').replace(/(\d+) templates/, '1 template').replace('de cada una', '').replace('of each one', '');
      if (!window.confirm(q)) { e.preventDefault(); e.stopImmediatePropagation(); document.querySelectorAll('.nav-prog').forEach(function (x) { x.remove(); }); }
    }, true);
    apply();
  })();

  // ---------- Lawyer: template editor ----------
  (function () {
    var form = document.querySelector('[data-ux7-editor]');
    if (!form) return;
    var ta = form.querySelector('textarea[name=body]'), live = form.querySelector('[data-ux7-live]'), d = form.dataset;
    var names = d.names.split(' '), first = ta.value, dirty = Boolean(d.unsaved), leaving = false;
    var check = function () {
      dirty = Boolean(d.unsaved) || ta.value !== first;
      var body = ta.value, m, unknown = [], re = /\{\{(?:#if )?(\w+)(?:\|upper)?\}\}/g;
      while ((m = re.exec(body))) if (names.indexOf(m[1]) < 0 && unknown.indexOf(m[1]) < 0) unknown.push(m[1]);
      var opens = (body.match(/\{\{#if \w+\}\}/g) || []).length, closes = (body.match(/\{\{\/if\}\}/g) || []).length;
      var msg = unknown.length ? d.unknown + ' ' + unknown.map(function (n) { return '{{' + n + '}}'; }).join(', ')
        : opens !== closes ? '{{#if}}: ' + opens + ' · {{/if}}: ' + closes : '';
      live.classList.toggle('is-bad', Boolean(msg));
      live.textContent = msg || (dirty ? '● ' + d.dirty : '');
    };
    var t; ta.addEventListener('input', function () { clearTimeout(t); t = setTimeout(check, 250); });
    check();
    form.addEventListener('submit', function () { leaving = true; setTimeout(function () { leaving = false; }, 1500); });
    addEventListener('beforeunload', function (e) { if (dirty && !leaving) { e.preventDefault(); e.returnValue = d.leave; } });

    // Tap a field name to insert it at the cursor
    var hint = document.querySelector('[data-ux7-insert-hint]'); if (hint) hint.hidden = false;
    document.querySelectorAll('[data-ux7-field]').forEach(function (c) {
      c.setAttribute('role', 'button'); c.tabIndex = 0;
      var put = function () {
        var s = ta.selectionStart, e = ta.selectionEnd, txt = '{{' + c.dataset.ux7Field + '}}';
        ta.focus(); ta.setRangeText(txt, s, e, 'end'); check();
      };
      c.addEventListener('click', put);
      c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); put(); } });
    });
  })();
})();
