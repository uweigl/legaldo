// UX agent 6: the lawyer's working screens (one case, consultations)
(function () {
  'use strict';
  var en = document.documentElement.lang === 'en';
  var t = function (es, e) { return en ? e : es; };
  var store = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }, del: function (k) { try { sessionStorage.removeItem(k); } catch (e) {} } };
  var fmt = function (n, cur) { return (cur === 'USD' ? 'US$' : 'RD$') + new Intl.NumberFormat('en-US').format(n); };
  // Same reading of amounts as the server (src/format.js parseAmount)
  var parseAmount = function (v) {
    var raw = String(v || '').replace(/(rd|us)?\$|dop|usd|\s/gi, '');
    if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(raw)) raw = raw.replace(/\./g, '').replace(',', '.'); else raw = raw.replace(/,/g, '');
    return /^\d+(\.\d+)?$/.test(raw) ? Math.round(Number(raw)) : NaN;
  };

  // ---------- One case ----------
  var who = document.querySelector('[data-ux6-case]');
  if (who) (function () {
    var prefix = 'ux6:' + who.dataset.ux6Case + ':';

    // 1. What she typed in one form survives sending another form (each send reloads the page)
    var fields = [].slice.call(document.querySelectorAll('#amount, #currency, #qnote, #note, #notes, #ask-what, #msg-body, input[name="status"], .ux6-picks input'));
    var keyOf = function (el) { return prefix + (el.type === 'radio' ? 'status' : el.type === 'checkbox' ? 'pick' + el.value : el.id); };
    var initial = function (el) { return el.type === 'radio' ? (document.querySelector('input[name="status"][checked]') || {}).value || '' : el.type === 'checkbox' ? (el.defaultChecked ? '1' : '') : el.tagName === 'SELECT' ? (([].filter.call(el.options, function (o) { return o.defaultSelected; })[0] || el.options[0]).value) : el.defaultValue; };
    var current = function (el) { return el.type === 'radio' ? (document.querySelector('input[name="status"]:checked') || {}).value || '' : el.type === 'checkbox' ? (el.checked ? '1' : '') : el.value; };
    var failed = !!document.querySelector('.flash-error');
    // Fields of a form that was just sent: kept only if the server refused it
    var pending = (store.get(prefix + 'pending') || '').split('|').filter(Boolean);
    store.del(prefix + 'pending');
    if (!failed) pending.forEach(function (k) { store.del(k); });
    var restored = [];
    fields.forEach(function (el) {
      var k = keyOf(el), saved = store.get(k);
      if (saved === null || saved === initial(el)) { if (saved !== null) store.del(k); return; }
      if (el.type === 'radio') { if (el.value === saved) { el.checked = true; restored.push(el); } }
      else if (el.type === 'checkbox') { el.checked = saved === '1'; restored.push(el); }
      else { el.value = saved; restored.push(el); }
    });
    // A draft of the fee form must be visible, not folded away
    restored.forEach(function (el) {
      var d = el.closest('details'); if (d) d.open = true;
      if (el.type === 'radio' || el.type === 'checkbox' || el.dataset.ux6Noted) return;
      var form = el.closest('form'); if (!form || form.querySelector('.ux6-restored')) return;
      var p = document.createElement('p'); p.className = 'ux6-restored'; p.setAttribute('role', 'status');
      p.textContent = '↩︎ ' + t('Recuperamos lo que estaba escribiendo aquí; aún no se ha enviado. ', 'We brought back what you were writing here; it has not been sent yet. ');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'link'; b.textContent = t('Descartar', 'Discard');
      b.addEventListener('click', function () {
        [].forEach.call(form.querySelectorAll('input, textarea, select'), function (f) {
          if (fields.indexOf(f) < 0) return; store.del(keyOf(f));
          if (f.type === 'radio') f.checked = f.defaultChecked; else if (f.type === 'checkbox') f.checked = f.defaultChecked; else if (f.tagName === 'SELECT') f.value = initial(f); else f.value = f.defaultValue;
          f.dispatchEvent(new Event('input', { bubbles: true })); f.dispatchEvent(new Event('change', { bubbles: true }));
        });
        p.remove();
      });
      p.appendChild(b); form.insertBefore(p, form.firstChild);
    });
    var save = function (e) {
      var el = e.target; if (fields.indexOf(el) < 0) return;
      var v = current(el), k = keyOf(el);
      if (v === initial(el)) store.del(k); else store.set(k, v);
    };
    document.addEventListener('input', save); document.addEventListener('change', save);
    // Runs after app.js has asked for confirmation: a cancelled send keeps its draft as it is
    document.addEventListener('submit', function (e) {
      if (e.defaultPrevented && !e.target.matches('#mensajes form')) return;
      var keys = [].map.call(e.target.querySelectorAll('input, textarea, select'), function (f) { return fields.indexOf(f) >= 0 ? keyOf(f) : ''; }).filter(Boolean);
      if (keys.length) store.set(prefix + 'pending', keys.join('|'));
    });

    // 2. Fee: show exactly what the client will read, and ask before sending
    var fee = document.querySelector('[data-ux6-fee]');
    if (fee) {
      var amount = fee.querySelector('#amount'), cur = fee.querySelector('#currency'), out = fee.querySelector('.ux6-fee-preview'), btn = fee.querySelector('button[type=submit]');
      var prev = Number(fee.dataset.prev) || 0, prevCur = fee.dataset.prevCur, pub = Number(fee.dataset.published) || 0;
      var touched = false;
      var check = function () {
        var n = parseAmount(amount.value), c = cur.value === 'USD' ? 'USD' : 'DOP', warn = [];
        out.hidden = false; out.className = 'ux6-fee-preview';
        if (!amount.value.trim()) { out.hidden = true; delete btn.dataset.confirm; return; }
        if (!isFinite(n) || n <= 0 || n > 1e9) {
          out.classList.add('is-bad'); out.textContent = '✋ ' + t('No se entiende el monto. Escríbalo solo con números, por ejemplo 50000.', 'The amount is not clear. Type digits only, for example 50000.');
          amount.setAttribute('aria-invalid', 'true'); delete btn.dataset.confirm; return;
        }
        amount.removeAttribute('aria-invalid');
        var name = c === 'USD' ? t('dólares estadounidenses', 'US dollars') : t('pesos dominicanos', 'Dominican pesos');
        if (c === 'USD' && n >= 20000) warn.push(t('Es un monto alto para dólares. ¿Seguro que no son pesos?', 'That is a large amount for dollars. Are you sure it is not pesos?'));
        if (c === 'DOP' && n < 500) warn.push(t('Es un monto muy bajo para pesos. ¿Falta algún cero, o son dólares?', 'That is a very low amount for pesos. Is a zero missing, or is it dollars?'));
        var ref = prev && prevCur === c ? prev : (c === 'DOP' ? pub : 0);
        if (ref && (n >= ref * 5 || n * 5 <= ref)) warn.push(t('Es muy distinto de ' + fmt(ref, c) + (ref === prev ? ', el monto anterior.' : ', el precio publicado.'), 'It is very different from ' + fmt(ref, c) + (ref === prev ? ', the previous amount.' : ', the published price.')));
        if (prev && prevCur !== c && n === prev) warn.push(t('Cambió la moneda pero no el número.', 'You changed the currency but not the number.'));
        out.textContent = '👁 ' + t('El cliente verá: ', 'The client will see: ');
        var strong = document.createElement('strong'); strong.textContent = fmt(n, c); out.appendChild(strong);
        out.appendChild(document.createTextNode(' (' + name + ')'));
        warn.forEach(function (w) { var s = document.createElement('span'); s.className = 'ux6-fee-warn'; s.textContent = '⚠️ ' + w; out.appendChild(s); });
        if (warn.length) out.classList.add('is-warn');
        btn.dataset.confirm = t('¿Enviar a ' + fee.dataset.client + ' honorarios de ' + fmt(n, c) + ' (' + name + ')?', 'Send ' + fee.dataset.client + ' a fee of ' + fmt(n, c) + ' (' + name + ')?')
          + (warn.length ? '\n\n⚠️ ' + warn.join('\n⚠️ ') : '')
          + '\n\n' + (fee.dataset.accepted ? t('Ya había contratado: tendrá que aceptar de nuevo. ', 'They had already hired: they must accept again. ') : '') + t('Se le avisa por correo.', 'They are notified by email.');
      };
      amount.addEventListener('input', function () { touched = true; check(); }); cur.addEventListener('change', check);
      // Leaving the field tidies the number so a slip is easy to spot
      amount.addEventListener('blur', function () { var n = parseAmount(amount.value); if (touched && isFinite(n) && n > 0) { amount.value = new Intl.NumberFormat('en-US').format(n); amount.dispatchEvent(new Event('input', { bubbles: true })); } });
      check();
    }

    // 3. Status: say what the client will read, and ask before finishing a case
    var st = document.querySelector('[data-ux6-status]');
    if (st) {
      var hint = st.querySelector('[data-ux6-status-hint] b'), sbtn = st.querySelector('button[type=submit]'), note = st.querySelector('#note'), label = sbtn.textContent;
      var sync = function () {
        var r = st.querySelector('input[name="status"]:checked'); if (!r) return;
        if (hint) hint.textContent = r.dataset.sees;
        var changed = r.value !== st.dataset.current, hasNote = !!note.value.trim();
        sbtn.textContent = changed ? label : hasNote ? t('Publicar nota y avisar al cliente', 'Post note and notify the client') : label;
        sbtn.disabled = !changed && !hasNote;
        sbtn.title = sbtn.disabled ? t('Elija otro estado o escriba una nota', 'Choose another status or write a note') : '';
        if (changed && (r.value === 'closed' || r.value === 'completed')) st.dataset.confirm = t('¿Marcar el caso como «' + r.dataset.sees + '»? ' + st.dataset.client + ' lo verá así y recibe un correo. Puede volver a cambiarlo después.', 'Mark the case as “' + r.dataset.sees + '”? ' + st.dataset.client + ' will see it and gets an email. You can change it back later.');
        else delete st.dataset.confirm;
      };
      st.addEventListener('change', sync); st.addEventListener('input', sync); sync();
    }

    // 4. Asking for a document: needs something to ask, and says what will be sent
    var ask = document.querySelector('[data-ux6-ask]');
    if (ask) {
      var what = ask.querySelector('#ask-what'), abtn = ask.querySelector('button[type=submit]');
      var syncAsk = function () {
        var picks = [].map.call(ask.querySelectorAll('.ux6-picks input:checked'), function (i) { return i.parentNode.textContent.trim(); });
        if (what.value.trim()) picks.push(what.value.trim());
        abtn.disabled = !picks.length;
        if (picks.length) ask.dataset.confirm = t('¿Pedir esto al cliente?', 'Ask the client for this?') + '\n\n• ' + picks.join('\n• ') + '\n\n' + t('Se le avisa por correo y el caso pasa a «Esperando al cliente».', 'They are notified by email and the case moves to “Waiting on client”.');
        else delete ask.dataset.confirm;
      };
      ask.addEventListener('input', syncAsk); ask.addEventListener('change', syncAsk); syncAsk();
    }

    // 5. The section bar shows where she is
    var bar = document.querySelector('.ux6-jump');
    if (bar && 'IntersectionObserver' in window) {
      var links = [].slice.call(bar.querySelectorAll('a')), seen = {};
      var mark = function () {
        var best = null;
        links.forEach(function (a) { var id = a.getAttribute('href').slice(1); if (seen[id] && !best) best = a; });
        links.forEach(function (a) { if (a === best) { if (!a.hasAttribute('aria-current')) { a.setAttribute('aria-current', 'true'); if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: a.offsetLeft - bar.clientWidth / 2 + a.offsetWidth / 2, behavior: 'auto' }); } } else a.removeAttribute('aria-current'); });
      };
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { seen[e.target.id] = e.isIntersecting; }); mark(); }, { rootMargin: '-130px 0px -55% 0px' });
      links.forEach(function (a) { var s = document.getElementById(a.getAttribute('href').slice(1)); if (s) io.observe(s); });
    }
  })();

  // ---------- Consultations ----------
  var forms = document.querySelectorAll('[data-ux6-consult]');
  if (forms.length) [].forEach.call(forms, function (form) {
    var input = form.querySelector('input[type=url]'), go = form.querySelector('button[value=confirm]');
    if (!go) return;
    var help = form.querySelector('.ux6-linkhelp'), base = help ? help.textContent : '', label = go.textContent;
    var valid = function (v) { try { var u = new URL(v); return u.protocol === 'https:' && u.hostname.indexOf('.') > 0 && !/\s/.test(v); } catch (e) { return false; } };
    var sync = function () {
      var v = input ? input.value.trim() : '';
      if (input) {
        var bad = v && !valid(v);
        if (bad) { input.setAttribute('aria-invalid', 'true'); help.classList.add('is-bad'); help.textContent = '✋ ' + t('Ese enlace no está completo. Debe empezar con https:// y no llevar espacios.', 'That link is not complete. It must start with https:// and have no spaces.'); }
        else { input.removeAttribute('aria-invalid'); help.classList.remove('is-bad'); help.textContent = v && v !== input.dataset.saved ? '✅ ' + t('Enlace válido: ', 'Valid link: ') + new URL(v).hostname : base; }
        input.setCustomValidity(bad ? t('Pegue el enlace completo, que empiece con https://', 'Paste the full link, starting with https://') : '');
        if (form.dataset.status === 'confirmed') { go.disabled = v === input.dataset.saved; go.textContent = !v && input.dataset.saved ? t('Quitar enlace y avisar', 'Remove link and notify') : label; }
      }
      if (form.dataset.status === 'requested' && form.dataset.mode === 'video' && !v) go.dataset.confirm = t('¿Confirmar la videollamada con ' + form.dataset.client + ' sin enlace todavía? Se le avisa por correo ahora; podrá agregar el enlace después.', 'Confirm the video call with ' + form.dataset.client + ' with no link yet? They are notified by email now; you can add the link later.');
      else delete go.dataset.confirm;
    };
    if (input) {
      input.addEventListener('input', sync);
      // "meet.google.com/abc" pasted without the scheme is completed for her
      input.addEventListener('blur', function () { var v = input.value.trim(); if (v && !/^[a-z][a-z0-9+.-]*:/i.test(v) && /^[\w-]+(\.[\w-]+)+(\/|$|\?)/.test(v)) v = 'https://' + v; if (v !== input.value) { input.value = v; } sync(); });
      if (input.getAttribute('aria-invalid')) { input.focus(); }
    }
    sync();
  });
})();
