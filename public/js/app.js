// Progressive enhancement only: every page works without this file.
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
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
