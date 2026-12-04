// Progressive enhancement only: every page works without this file.
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
  // Fade sections in as they scroll into view
  const items = document.querySelectorAll('.grid-4 > *, .steps > li, .tpl-grid > *, .service, main h2');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches && items.length < 400) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -40px 0px' });
    items.forEach((el) => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('reveal'); io.observe(el); } });
  }

  // Mobile menu
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  // Booking: show one day at a time
  const tabs = document.getElementById('day-tabs');
  if (tabs) {
    const days = [...document.querySelectorAll('.day')];
    const buttons = [...tabs.querySelectorAll('.day-tab')];
    const show = (date) => {
      days.forEach((d) => {
        d.hidden = d.dataset.day !== date;
        d.querySelector('h3').hidden = true;
      });
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.day === date)));
    };
    tabs.hidden = false;
    buttons.forEach((b) => b.addEventListener('click', () => show(b.dataset.day)));
    if (buttons[0]) show(buttons[0].dataset.day);
  }

  // Booking: add the visitor's own local time when it differs from Santo Domingo
  const DR_OFFSET_MIN = 240; // UTC-4, no daylight saving
  const localFmt = new Intl.DateTimeFormat(document.documentElement.lang, { hour: 'numeric', minute: '2-digit' });
  let differs = false;
  document.querySelectorAll('.slot-local').forEach((el) => {
    const d = new Date(el.dataset.iso);
    if (d.getTimezoneOffset() !== DR_OFFSET_MIN) {
      el.textContent = '(' + localFmt.format(d) + ')';
      differs = true;
    }
  });
  const note = document.getElementById('tz-note');
  if (note && differs) note.hidden = false;

  // Portal: append local time to consultation times for clients abroad
  const fullFmt = new Intl.DateTimeFormat(document.documentElement.lang, { dateStyle: 'medium', timeStyle: 'short' });
  document.querySelectorAll('time[data-local]').forEach((el) => {
    const d = new Date(el.dateTime);
    if (d.getTimezoneOffset() !== DR_OFFSET_MIN) el.title = fullFmt.format(d);
  });
});

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-print]')) window.print();
});

// Template library: live search, and "select all" in the lawyer's list.
(function () {
  const box = document.querySelector('[data-tpl-filter]');
  if (box) {
    const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const cards = [...document.querySelectorAll('.tpl-card')].map((el) => ({ el, text: plain(el.textContent) }));
    box.querySelector('input').addEventListener('input', (e) => {
      const words = plain(e.target.value).split(/\s+/).filter(Boolean);
      let shown = 0;
      cards.forEach((c) => { c.el.hidden = !words.every((w) => c.text.includes(w)); if (!c.el.hidden) shown++; });
      document.querySelectorAll('.tpl-section').forEach((s) => { s.hidden = !s.querySelector('.tpl-card:not([hidden])'); });
      box.querySelector('[data-tpl-none]').hidden = shown > 0;
    });
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-check-all]');
    if (!b) return;
    const boxes = [...b.closest('[data-check-group]').querySelectorAll('input[type=checkbox]')];
    const on = boxes.some((x) => !x.checked);
    boxes.forEach((x) => { x.checked = on; });
  });
})();

// Questionnaires: show follow-up questions only when their parent answer is "sí".
document.querySelectorAll('fieldset[data-only-if]').forEach((fs) => {
  const parent = fs.dataset.onlyIf;
  const sync = () => {
    const on = (document.querySelector(`input[name="${parent}"]:checked`) || {}).value === 'si';
    fs.hidden = !on;
    fs.querySelectorAll('input').forEach((i) => { i.required = on; if (!on) i.checked = false; });
  };
  document.querySelectorAll(`input[name="${parent}"]`).forEach((i) => i.addEventListener('change', sync));
  sync();
});
