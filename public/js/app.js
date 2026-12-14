// Progressive enhancement only: every page works without this file.
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
  // Search boxes that filter a list on the page
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  document.querySelectorAll('[data-filter-input]').forEach((box) => {
    const scope = document.querySelector(box.dataset.filterInput);
    if (!scope) return;
    const none = document.querySelector('[data-filter-none]');
    box.addEventListener('input', () => {
      const q = norm(box.value.trim());
      let shown = 0;
      scope.querySelectorAll('[data-filter-item]').forEach((el) => { const hit = !q || norm(el.textContent).includes(q); el.hidden = !hit; if (hit) shown++; });
      scope.querySelectorAll('[data-check-group], [data-filter-group]').forEach((g) => { g.hidden = !g.querySelector('[data-filter-item]:not([hidden])'); });
      scope.classList.toggle('searching', !!q);
      if (none) none.hidden = shown > 0;
    });
  });

  // Uploads: tap or drop a file and it sends itself
  const lang = document.documentElement.lang === 'en' ? 'en' : 'es';
  const okExt = /\.(pdf|jpe?g|png|webp|heic|docx?|xlsx?)$/i;
  document.querySelectorAll('form[data-drop]').forEach((form) => {
    const input = form.querySelector('input[type=file]');
    const title = form.querySelector('.drop-title');
    const error = form.querySelector('.drop-error');
    const max = Number(form.dataset.max || 15) * 1024 * 1024;
    const send = () => {
      const f = input.files[0];
      if (!f) return;
      const bad = !okExt.test(f.name)
        ? (lang === 'en' ? 'That file type is not accepted. Use a photo, PDF, Word or Excel file.' : 'Ese tipo de archivo no se acepta. Use una foto, PDF, Word o Excel.')
        : f.size > max ? (lang === 'en' ? 'That file is over 15 MB. Try a smaller photo or a PDF.' : 'Ese archivo pasa de 15 MB. Pruebe con una foto más pequeña o un PDF.') : '';
      if (bad) { error.textContent = bad; error.hidden = false; input.value = ''; return; }
      error.hidden = true;
      form.classList.add('busy');
      form.querySelector('.drop-icon').textContent = '⏳';
      title.textContent = (lang === 'en' ? 'Uploading ' : 'Subiendo ') + f.name + '…';
      form.submit();
    };
    input.addEventListener('change', send);
    ['dragenter', 'dragover'].forEach((t) => form.addEventListener(t, (e) => { e.preventDefault(); form.classList.add('over'); }));
    ['dragleave', 'drop'].forEach((t) => form.addEventListener(t, (e) => { e.preventDefault(); form.classList.remove('over'); }));
    form.addEventListener('drop', (e) => {
      if (!e.dataTransfer || !e.dataTransfer.files.length) return;
      const dt = new DataTransfer();
      dt.items.add(e.dataTransfer.files[0]);
      input.files = dt.files;
      send();
    });
  });

  // Copy buttons for bank details
  if (navigator.clipboard) document.querySelectorAll('.copy').forEach((b) => {
    b.hidden = false;
    const label = b.textContent;
    b.addEventListener('click', () => navigator.clipboard.writeText(b.dataset.copy).then(() => {
      b.textContent = b.dataset.done; b.classList.add('copied');
      setTimeout(() => { b.textContent = label; b.classList.remove('copied'); }, 1800);
    }));
  });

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

  // Intake: pick an area tile first, then a service card
  document.querySelectorAll('[data-picker]').forEach((picker) => {
    const tiles = picker.querySelector('[data-area-tiles]');
    const buttons = [...tiles.querySelectorAll('.area-tile')];
    const groups = [...picker.querySelectorAll('.svc-group')];
    const open = (area, scroll) => {
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.area === area)));
      groups.forEach((g) => g.classList.toggle('active', g.dataset.area === area));
      const g = groups.find((x) => x.dataset.area === area);
      if (g && scroll) g.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    tiles.hidden = false;
    picker.classList.add('js');
    buttons.forEach((b) => b.addEventListener('click', () => open(b.dataset.area, true)));
    if (picker.dataset.open) open(picker.dataset.open, false);
  });

  // Encouragement under a text box as the visitor writes
  document.querySelectorAll('[data-encourage]').forEach((box) => {
    const out = document.getElementById(box.dataset.encourage);
    if (!out) return;
    const upd = () => {
      const n = box.value.trim().length, min = Number(box.getAttribute('minlength')) || 1;
      out.hidden = n === 0;
      out.textContent = n >= min ? '✅ ' + out.dataset.ok : '✍️ ' + out.dataset.short;
      out.classList.toggle('cheer-ok', n >= min);
    };
    box.addEventListener('input', upd); upd();
  });

  // Booking: confirm the chosen day and time in words
  const slotSummary = document.getElementById('slot-summary');
  if (slotSummary) document.addEventListener('change', (e) => {
    if (e.target.name !== 'slot') return;
    slotSummary.querySelector('strong').textContent = e.target.dataset.slotLabel;
    slotSummary.hidden = false;
  });

  // Long forms: show how much is filled in and tick finished sections
  document.querySelectorAll('[data-progress-form]').forEach((form) => {
    const box = form.querySelector('[data-progress]');
    const fields = [...form.querySelectorAll('input[required], textarea[required], select[required]')].filter((f) => f.type !== 'hidden');
    if (!box || !fields.length) return;
    const bar = box.querySelector('progress'), text = box.querySelector('[data-progress-text]');
    bar.max = fields.length;
    const upd = () => {
      const done = fields.filter((f) => f.value.trim()).length;
      bar.value = done;
      text.textContent = done === fields.length ? '🎉 ' + box.dataset.done : done + ' ' + box.dataset.of + ' ' + fields.length + ' ' + box.dataset.left;
      box.classList.toggle('form-progress-done', done === fields.length);
      form.querySelectorAll('fieldset').forEach((fs) => {
        const req = [...fs.querySelectorAll('[required]')];
        fs.classList.toggle('fieldset-done', req.length > 0 && req.every((f) => f.value.trim()));
      });
    };
    box.hidden = false;
    form.addEventListener('input', upd); form.addEventListener('change', upd); upd();
  });

  // Password boxes: a button to show what was typed
  const es = document.documentElement.lang !== 'en';
  document.querySelectorAll('input[type=password]').forEach((input) => {
    const wrap = document.createElement('div'); wrap.className = 'pw-wrap';
    input.parentNode.insertBefore(wrap, input); wrap.appendChild(input);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pw-toggle';
    const set = (shown) => { input.type = shown ? 'text' : 'password'; b.textContent = shown ? '🙈' : '👁️'; b.setAttribute('aria-label', shown ? (es ? 'Ocultar contraseña' : 'Hide password') : (es ? 'Mostrar contraseña' : 'Show password')); b.setAttribute('aria-pressed', String(shown)); };
    b.addEventListener('click', () => set(input.type === 'password')); set(false);
    wrap.appendChild(b);
  });

  // Message box: tap a suggestion to start writing
  document.querySelectorAll('[data-quick]').forEach((row) => {
    const box = document.querySelector(row.dataset.quick);
    if (!box) return;
    row.hidden = false;
    row.addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (!b) return; box.value = b.textContent; box.focus(); box.setSelectionRange(box.value.length, box.value.length); });
  });

  // Lía's help bubble: close with Escape or a tap outside
  const lia = document.querySelector('[data-lia]');
  if (lia) {
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && lia.open) { lia.open = false; lia.querySelector('summary').focus(); } });
    document.addEventListener('click', (e) => { if (lia.open && !lia.contains(e.target)) lia.open = false; });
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
