// Biblioteca Juris: the /leyes search box answers as the visitor types. The server ranks (src/law-search.js) and draws
// the results (views/partials/law-results.ejs, ?parcial=1); this swaps them in, keeps the address in step, finishes the
// word being typed (Tab or →), filters by topic, and moves through the results with the arrow keys. "/" focuses the box.
// Without this script the form still searches on the server.
(() => {
  const form = document.querySelector('[data-lw-search]');
  const out = document.getElementById('lw-results');
  if (!form || !out) return;
  const box = form.querySelector('#lw-q');
  const hl = form.querySelector('input[name="hl"]');
  const temaInput = form.querySelector('input[name="tema"]');
  const week = document.querySelector('[data-lw-week]'), band = document.querySelector('[data-lw-band]');
  const tries = document.querySelector('[data-lw-tries]'), pick = document.querySelector('[data-lw-pick]');
  const ghost = form.querySelector('.lw-ghost');
  const typed = ghost && ghost.querySelector('.lw-ghost-typed');
  const rest = ghost && ghost.querySelector('.lw-ghost-rest');
  const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  let tema = temaInput ? temaInput.value : '';
  let last = box.value.trim() + '|' + tema;
  let ctl = null, timer = 0, noteT = 0;

  const address = (q, part) => {
    const u = new URL('/leyes', location.origin);
    if (q.trim()) u.searchParams.set('q', part ? q : q.trim());
    if (tema && q.trim()) u.searchParams.set('tema', tema);
    if (hl) u.searchParams.set('hl', hl.value);
    if (part) u.searchParams.set('parcial', '1');
    return u;
  };

  async function run(force) {
    const q = box.value;
    const key = q.trim() + '|' + tema + (/\s$/.test(q) ? ' ' : '');
    if (key === last && !force) return;
    last = key;
    if (ctl) ctl.abort();
    ctl = new AbortController();
    out.classList.add('lw-busy');
    out.setAttribute('aria-busy', 'true');
    try {
      const r = await fetch(address(q, true), { signal: ctl.signal, credentials: 'same-origin' });
      if (!r.ok) throw new Error(String(r.status));
      const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
      const fresh = doc.getElementById('lw-results');
      if (!fresh) return;
      out.replaceChildren(...fresh.childNodes);
      out.dataset.n = fresh.dataset.n || '';
      out.classList.remove('lw-busy');
      out.removeAttribute('aria-busy');
      const on = Boolean(q.trim());
      if (week) week.hidden = on; if (band) band.hidden = on;
      // While searching, the page's picture and introduction fold away so the results come up under the box
      const head = document.querySelector('[data-lw-head]');
      if (head && head.classList.contains('lw-on') !== on) {
        head.classList.toggle('lw-on', on);
        if (on && box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: 'start' });
      }
      if (tries) tries.hidden = on; if (pick) pick.hidden = on;
      if (temaInput) temaInput.value = tema;
      history.replaceState(history.state, '', address(q, false).pathname + address(q, false).search);
      note(q);
    } catch (e) {
      if (e.name !== 'AbortError') { out.classList.remove('lw-busy'); out.removeAttribute('aria-busy'); }
    }
  }
  // The words searched, once the visitor stops, for the firm's statistics (no cookie; site-stats counts them)
  function note(q) {
    clearTimeout(noteT);
    if (!q.trim()) return;
    noteT = setTimeout(() => {
      if (box.value === q) fetch('/buscar/hecha?q=' + encodeURIComponent(q.trim()) + '&n=' + (out.dataset.n || 0), { credentials: 'omit' }).catch(() => {});
    }, 1800);
  }

  // ---------- finishing the word being typed ----------
  let words = null, hint = '';
  function loadWords() {
    if (words) return;
    words = [];
    fetch('/leyes/palabras.json' + (hl ? '?hl=' + hl.value : ''), { credentials: 'omit' }).then((r) => r.json()).then((list) => { words = list.map((w) => [fold(w), w]); paint(); }).catch(() => {});
  }
  function paint() {
    hint = '';
    if (ghost) {
      const v = box.value;
      const m = /(\S{2,})$/.exec(v);
      if (m && words && words.length && box.selectionStart === v.length && box.scrollWidth <= box.clientWidth + 1) {
        const f = fold(m[1]);
        const hit = words.find(([k]) => k.length > f.length && k.startsWith(f));
        if (hit) hint = hit[1].slice(f.length);
      }
      if (hint && !ghost.dataset.fit) {   // the same letters and padding as the box, so the rest of the word lines up
        const cs = getComputedStyle(box);
        ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing'].forEach((k) => { ghost.style[k] = cs[k]; });
        ghost.style.paddingLeft = (parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth)) + 'px';
        ghost.dataset.fit = '1';
      }
      typed.textContent = hint ? v : '';
      rest.textContent = hint;
      ghost.hidden = !hint;
    }
  }
  function accept() {
    if (!hint) return false;
    box.value += hint + ' ';
    hint = '';
    paint();
    run();
    return true;
  }

  box.addEventListener('focus', loadWords, { once: true });
  box.addEventListener('input', () => {
    paint();
    clearTimeout(timer);
    timer = setTimeout(run, box.value.length < 3 ? 220 : 110);
  });
  box.addEventListener('keydown', (e) => {
    if ((e.key === 'Tab' && !e.shiftKey && hint) || (e.key === 'ArrowRight' && hint && box.selectionStart === box.value.length)) {
      if (accept()) e.preventDefault();
    } else if (e.key === 'ArrowDown') {
      const first = out.querySelector('.lw-nav, .lw-card');
      if (first) { e.preventDefault(); first.focus(); }
    } else if (e.key === 'Escape' && box.value) {
      e.preventDefault();
      box.value = '';
      tema = '';
      paint();
      run();
    }
  });
  box.addEventListener('blur', () => { if (ghost) ghost.hidden = true; });
  box.addEventListener('focus', paint);
  form.addEventListener('submit', (e) => { e.preventDefault(); clearTimeout(timer); run(true); box.blur(); });

  // Example searches and topic filters: in place
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-lw-try]');
    const f = e.target.closest('#lw-results [data-tema]');
    const clear = e.target.closest('#lw-results [data-lw-clear]');
    if (t) { e.preventDefault(); box.value = t.dataset.lwTry; tema = ''; paint(); run(); box.focus(); }
    else if (f) { e.preventDefault(); tema = f.dataset.tema; run(true); }
    else if (clear) { e.preventDefault(); box.value = ''; tema = ''; paint(); run(); box.focus(); }
  });

  // Arrow keys move through the results; "/" anywhere (outside a field) comes back to the box
  out.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const all = [...out.querySelectorAll('.lw-nav, .lw-card')].filter((x) => x.getClientRects().length || !x.closest('details:not([open])'));
    const i = all.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    if (e.key === 'ArrowUp' && i === 0) { box.focus(); return; }
    const next = all[i + (e.key === 'ArrowDown' ? 1 : -1)];
    if (next) next.focus();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    const el = document.activeElement;
    if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
    e.preventDefault();
    box.focus();
    box.select();
  });
})();
