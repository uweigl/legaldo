/* calm-1: home page folds. Everything here only hides or reveals; without JS the page shows it all. */
(() => {
  'use strict';
  const phone = matchMedia('(max-width: 640px)');

  // A block that waits behind a button on a phone (the CSS only folds it there)
  document.querySelectorAll('[data-c1-fold]').forEach((el, n) => {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'c1-fold-btn'; btn.textContent = el.dataset.c1Fold;
    if (!el.id) el.id = 'c1-fold-' + n;
    btn.setAttribute('aria-controls', el.id);
    const set = (open) => { btn.setAttribute('aria-expanded', String(open)); el.classList.toggle('c1-folded', !open); };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    el.before(btn); set(false);
  });

  // A long grid shows its first rows (six items on a phone, eight wider); one button brings the rest
  document.querySelectorAll('[data-c1-more]').forEach((grid) => {
    if (grid.children.length <= 9) return;
    const folded = () => [...grid.children].filter((c) => getComputedStyle(c).display === 'none');
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'c1-more-btn'; btn.textContent = grid.dataset.c1More;
    btn.setAttribute('aria-expanded', 'false');
    if (grid.id) btn.setAttribute('aria-controls', grid.id);
    btn.addEventListener('click', () => {
      const first = folded()[0];
      grid.classList.add('c1-all'); btn.hidden = true;
      const next = first && first.querySelector('a, button');
      if (next) next.focus({ preventScroll: true });
    });
    grid.classList.add('c1-more-ready'); grid.after(btn);
  });

  // Title-first lists on a phone: the title is the button, the detail opens under it
  const accs = [...document.querySelectorAll('[data-c1-acc] > li')].map((li, n) => ({ li, head: li.querySelector('strong'), body: li.querySelector('span'), n })).filter((a) => a.head && a.body);
  const syncAcc = () => accs.forEach((a) => {
    const btn = a.head.querySelector('.c1-acc-btn');
    if (phone.matches && !btn) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'c1-acc-btn';
      const label = document.createElement('span'); label.textContent = a.head.textContent; b.append(label);
      if (!a.body.id) a.body.id = 'c1-acc-' + a.n;
      b.setAttribute('aria-controls', a.body.id); b.setAttribute('aria-expanded', 'false');
      b.addEventListener('click', () => { const open = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(open)); a.li.classList.toggle('c1-acc-closed', !open); });
      a.head.textContent = ''; a.head.append(b); a.li.classList.add('c1-acc-closed');
    } else if (!phone.matches && btn) {
      a.head.textContent = btn.textContent; a.li.classList.remove('c1-acc-closed');
    }
  });
  if (accs.length) { syncAcc(); phone.addEventListener('change', syncAcc); }

  // Quotes change only when the reader asks
  document.querySelectorAll('[data-c1-quotes]').forEach((stage) => {
    const qs = [...stage.children], nav = stage.parentNode.querySelector('.c1-quote-nav');
    if (qs.length < 2 || !nav) return;
    const dots = [...nav.querySelectorAll('.c1-dots i')];
    let i = Math.max(0, qs.findIndex((q) => q.classList.contains('is-on')));
    stage.setAttribute('aria-live', 'polite');
    nav.querySelectorAll('[data-c1-quote-step]').forEach((btn) => {
      btn.hidden = false;
      btn.addEventListener('click', () => {
        qs[i].classList.remove('is-on'); if (dots[i]) dots[i].classList.remove('is-on');
        i = (i + Number(btn.dataset.c1QuoteStep) + qs.length) % qs.length;
        qs[i].classList.add('is-on'); if (dots[i]) dots[i].classList.add('is-on');
      });
    });
  });
})();
