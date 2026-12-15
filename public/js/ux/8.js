// UX agent 8: free tools (/herramientas). Print/share buttons, focus on results, small input helpers.
(function () {
  'use strict';
  var root = document.querySelector('.t8-tool');
  if (!root) return;

  // Results and errors: move focus there so screen readers and keyboards land on the answer.
  var target = root.querySelector('#errores') || (location.hash && root.querySelector(location.hash + '[tabindex="-1"]'));
  if (target) { try { target.focus({ preventScroll: !root.querySelector('#errores') }); } catch (e) { /* older browsers */ } }

  // Print and share
  root.querySelectorAll('[data-t8-share]').forEach(function (box) {
    box.hidden = false;
    var msg = box.querySelector('.t8-share-msg');
    var say = function (t) { if (msg) msg.textContent = t; };
    var print = box.querySelector('[data-t8-print]');
    if (print) print.addEventListener('click', function () {
      // The full list of classes or limits should print open
      root.querySelectorAll('details.t8-limits').forEach(function (d) { d.open = true; });
      window.print();
    });
    var link = box.querySelector('[data-t8-link]');
    if (link) link.addEventListener('click', function () {
      var url = location.href.split('#')[0] + (box.closest('[id]') ? '#' + box.closest('[id]').id : '');
      var copy = function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () { say(link.dataset.done); }, function () { say(link.dataset.fail); });
        } else {
          var ta = document.createElement('textarea'); ta.value = url; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
          ta.remove(); say(ok ? link.dataset.done : link.dataset.fail);
        }
      };
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
        navigator.share({ title: link.dataset.title || document.title, url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); });
      } else copy();
    });
  });

  // Severance: show how the salary was understood, and keep the end date after the start date.
  var sev = root.querySelector('[data-t8-severance]');
  if (sev) {
    var sal = sev.querySelector('#salario'), echo = sev.querySelector('[data-t8-echo]');
    var en = document.documentElement.lang === 'en';
    var parse = function (v) { // mirrors src/format.js parseAmount
      var raw = String(v || '').replace(/(rd|us)?\$|dop|usd|\s/gi, '');
      if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(raw)) raw = raw.replace(/\./g, '').replace(',', '.'); else raw = raw.replace(/,/g, '');
      return /^\d+(\.\d+)?$/.test(raw) ? Number(raw) : NaN;
    };
    var show = function () {
      if (!sal.value.trim()) { echo.textContent = ''; sal.setCustomValidity(''); return; }
      var n = parse(sal.value);
      if (isFinite(n) && n > 0) {
        echo.textContent = (en ? 'We read it as: RD$' : 'Lo entendemos como: RD$') + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + (en ? ' per month' : ' al mes');
        sal.setCustomValidity('');
      } else {
        echo.textContent = '';
        sal.setCustomValidity(en ? 'Enter only the monthly amount, for example 45,000' : 'Escriba solo el monto mensual, por ejemplo 45,000');
      }
    };
    sal.addEventListener('input', show); show();
    var a = sev.querySelector('#inicio'), z = sev.querySelector('#fin');
    var dates = function () {
      z.setCustomValidity(a.value && z.value && z.value <= a.value ? (en ? 'The end date must be after the start date' : 'La fecha de salida debe ser posterior a la de ingreso') : '');
    };
    a.addEventListener('change', dates); z.addEventListener('change', dates); dates();
  }

  // Questionnaires: "3 of 12 answered", so a long list on a phone shows how much is left.
  var check = root.querySelector('[data-t8-check]'), prog = check && check.querySelector('[data-t8-progress]');
  if (prog) {
    var count = function () {
      var sets = [].slice.call(check.querySelectorAll('fieldset')).filter(function (f) { return !f.hidden; });
      var done = sets.filter(function (f) { return f.querySelector('input:checked'); }).length;
      prog.textContent = done + ' ' + prog.dataset.of + ' ' + sets.length + ' ' + prog.dataset.label;
      prog.hidden = false;
    };
    check.addEventListener('change', function () { setTimeout(count, 0); });
    count();
  }
})();
