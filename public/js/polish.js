/* Finishing polish for the public pages. Everything here is optional: without it the pages work and show everything.
   No scroll listeners and no layout reads in loops. */
(function () {
  'use strict';
  var doc = document;

  // Cards that rose into view drop their stagger delay once they have arrived, so hover and press respond at once.
  doc.addEventListener('transitionend', function (e) {
    var t = e.target;
    if (t.classList && t.classList.contains('reveal') && t.classList.contains('in')) t.classList.add('mo-done');
  }, true);

  // Starting a case: a two-part bar (one per fieldset) that fills as required fields become valid.
  var form = doc.querySelector('form[data-calm-steps]');
  var sets = form ? form.querySelectorAll('fieldset') : [];
  if (sets.length > 1) {
    var bar = doc.createElement('div');
    bar.className = 'mo-prog';
    bar.setAttribute('aria-hidden', 'true');
    var segs = [].map.call(sets, function () { var i = doc.createElement('i'); bar.appendChild(i); return i; });
    form.insertBefore(bar, form.firstElementChild);
    // Each part is named under its bar, so the bar reads as "where am I" and not as decoration.
    var names = doc.createElement('ol');
    names.className = 'mo-prog-names';
    names.setAttribute('aria-hidden', 'true');
    var tags = [].map.call(sets, function (s) {
      var li = doc.createElement('li'), lg = s.querySelector('legend');
      li.textContent = lg ? lg.textContent.trim() : '';
      names.appendChild(li); return li;
    });
    bar.after(names);
    var fields = [].map.call(sets, function (s) {
      var seen = {};
      return [].filter.call(s.querySelectorAll('input[required], select[required], textarea[required]'), function (f) {
        if (f.type !== 'radio') return true;
        if (seen[f.name]) return false;
        seen[f.name] = true; return true;
      });
    });
    var ok = function (f) {
      if (f.type === 'radio') return !!form.querySelector('input[type=radio][name="' + f.name + '"]:checked');
      if (f.type === 'checkbox') return f.checked;
      // minlength is only enforced by the browser after an edit, so a short text sent back by the server is checked here
      return f.value.trim() !== '' && f.checkValidity() && !(f.minLength > 0 && f.value.trim().length < f.minLength);
    };
    var paint = function () {
      var now = sets.length > 1 && !sets[1].classList.contains('calm-off') && fields[0].every(ok) ? 1 : 0;   // where the visitor is
      fields.forEach(function (list, n) {
        segs[n].classList.toggle('is-now', n === now); tags[n].classList.toggle('is-now', n === now);
        // a part with nothing required fills once the visitor has reached it
        var done = list.length ? list.filter(ok).length / list.length : (n === 0 || !sets[n].classList.contains('calm-off') ? 1 : 0);
        segs[n].style.setProperty('--mo-fill', String(done));
        segs[n].classList.toggle('is-full', done === 1);
        tags[n].classList.toggle('is-full', done === 1);
      });
    };
    var queued = false;
    var later = function () { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; paint(); }); };
    form.addEventListener('input', later);
    form.addEventListener('change', later);
    form.addEventListener('click', later);
    paint();
  }

  // The summary by the send button follows the service chosen in the picker.
  var sum = form && form.querySelector('[data-intake-sum]');
  if (sum) {
    var sumName = sum.querySelector('[data-intake-sum-name]'), sumPrice = sum.querySelector('[data-intake-sum-price]');
    var sumStart = sum.querySelector('[data-intake-sum-start]'), sumGov = sum.querySelector('[data-intake-sum-gov]');
    var fill = function () {
      var r = form.querySelector('input[name="service"]:checked');
      sumName.textContent = r ? r.dataset.name : sum.dataset.tNone;
      sumPrice.textContent = r ? r.dataset.price : '—';
      if (sumStart) sumStart.textContent = r && r.dataset.start ? r.dataset.start : '—';
      if (sumGov) sumGov.textContent = r && r.dataset.gov ? r.dataset.gov : '—';
    };
    form.addEventListener('change', function (e) { if (e.target.name === 'service') fill(); });
    fill();
  }
})();
