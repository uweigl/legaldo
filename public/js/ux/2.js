// UX agent 2: the client's home in the portal (/portal)
(function () {
  var root = document.querySelector('[data-pd]');
  if (!root) return;

  // A tapped row dims at once, so a slow connection never looks like a missed tap.
  root.addEventListener('click', function (e) {
    var a = e.target.closest('.pd-row, .pd-todo-list a');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    a.classList.add('pd-opening');
    a.setAttribute('aria-busy', 'true');
  });
  // Coming back with the browser's back button must not leave it dimmed.
  window.addEventListener('pageshow', function () {
    root.querySelectorAll('.pd-opening').forEach(function (a) { a.classList.remove('pd-opening'); a.removeAttribute('aria-busy'); });
  });

  // Summary chips jump to a section on the same page: move focus there too, so keyboard and screen-reader users land with it.
  root.querySelectorAll('.pd-chip[href^="#"]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var t = document.getElementById(chip.getAttribute('href').slice(1));
      if (!t) return;
      var d = t.closest('details');
      if (d) d.open = true;
      t.setAttribute('tabindex', '-1');
      t.focus({ preventScroll: true });
    });
  });
})();
