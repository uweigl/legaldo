// UX agent 4: booking, signing, signature record, public verifier
(function () {
  'use strict';
  const lang = document.documentElement.lang === 'en' ? 'en' : 'es';
  const DR_OFFSET_MIN = 240; // Santo Domingo is UTC-4 all year
  const DR_TZ = 'America/Santo_Domingo';
  const zoneName = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) { return ''; } };
  const zoneCity = () => zoneName().split('/').pop().replace(/_/g, ' ');
  const dayKey = (d, tz) => new Intl.DateTimeFormat('en-CA', tz ? { timeZone: tz } : {}).format(d);
  const timeFmt = new Intl.DateTimeFormat(lang, { hour: 'numeric', minute: '2-digit' });
  const fullFmt = new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
  const away = (d) => d.getTimezoneOffset() !== DR_OFFSET_MIN;
  // Deferred scripts run before DOMContentLoaded: wait for it, so this runs after the main script has set the page up
  const ready = (fn) => (document.readyState === 'complete' ? fn() : document.addEventListener('DOMContentLoaded', fn));

  // ---------- Booking ----------
  ready(function booking() {
    const form = document.querySelector('[data-ux4-book]');
    // The consultation being changed: add the visitor's own time
    document.querySelectorAll('time[data-ux4-local]').forEach((el) => {
      const d = new Date(el.dateTime);
      if (isNaN(d) || !away(d)) return;
      const s = document.createElement('span'); s.className = 'hint';
      s.textContent = ' · ' + el.dataset.ux4Local + ': ' + fullFmt.format(d);
      el.parentNode.parentNode.appendChild(s);
    });
    if (!form) return;

    // 1. Say plainly whose clock the times are on
    const slots = [...form.querySelectorAll('input[name="slot"]')];
    const tz = document.getElementById('ux4-tz');
    const first = slots[0] && new Date(slots[0].value);
    let isAway = false;
    form.querySelectorAll('.ux4-mine').forEach((el) => {
      const d = new Date(el.dataset.iso);
      if (!away(d)) return;
      isAway = true;
      const other = dayKey(d, DR_TZ) !== dayKey(d);
      el.textContent = (other ? new Intl.DateTimeFormat(lang, { weekday: 'short' }).format(d) + ' ' : '') + timeFmt.format(d) + ' ' + (tz ? tz.dataset.mine : '');
    });
    if (tz && first) {
      const diff = DR_OFFSET_MIN - first.getTimezoneOffset(); // minutes the visitor is ahead of Santo Domingo
      if (diff === 0) tz.textContent = '🌎 ' + tz.textContent.replace(/^🌎\s*/, '') + ' ' + tz.dataset.same;
      else {
        const abs = Math.abs(diff), h = Math.floor(abs / 60), m = abs % 60;
        const dur = (h ? h + ' ' + (lang === 'en' ? (h === 1 ? 'hour' : 'hours') : (h === 1 ? 'hora' : 'horas')) : '') + (m ? (h ? ' ' : '') + m + ' min' : '');
        tz.textContent = '🌎 ' + (diff > 0 ? tz.dataset.ahead : tz.dataset.behind).replace('{d}', dur).replace('{z}', zoneCity() || '?');
        tz.classList.add('is-away');
      }
    }

    // 2. Fewer day buttons at once: the first six, the rest one tap away
    const tabs = document.getElementById('day-tabs');
    const buttons = tabs ? [...tabs.querySelectorAll('.day-tab')] : [];
    const days = [...form.querySelectorAll('.day')];
    const showDay = (date) => {
      days.forEach((d) => { d.hidden = d.dataset.day !== date; const h = d.querySelector('h3'); if (h) h.hidden = true; });
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.day === date)));
    };
    let more = null;
    const revealAll = () => { buttons.forEach((b) => { b.hidden = false; }); if (more) { more.remove(); more = null; } };
    if (tabs) {
      tabs.hidden = false;
      buttons.forEach((b) => b.addEventListener('click', () => showDay(b.dataset.day)));
      const LIMIT = 6;
      if (buttons.length > LIMIT + 2) {
        buttons.slice(LIMIT).forEach((b) => { b.hidden = true; });
        more = document.createElement('button');
        more.type = 'button'; more.className = 'ux4-more-days';
        more.textContent = tabs.dataset.more + ' (' + (buttons.length - LIMIT) + ')';
        more.addEventListener('click', () => { const next = buttons[LIMIT]; revealAll(); if (next) next.focus(); });
        tabs.appendChild(more);
      }
      if (buttons[0]) showDay(buttons[0].dataset.day);
    }
    // A required radio hidden in another day cannot show the browser's own message: open its day first
    form.addEventListener('invalid', (e) => {
      if (e.target.name !== 'slot' || form.querySelector('input[name="slot"]:checked')) return;
      const open = days.find((d) => !d.hidden) || days[0];
      if (open) open.scrollIntoView({ block: 'center' });
    }, true);

    // 3. The summary repeats day, time, both clocks and the way to meet
    const sum = document.getElementById('ux4-summary');
    const paint = () => {
      const s = form.querySelector('input[name="slot"]:checked');
      if (!sum || !s) return;
      const d = new Date(s.value);
      sum.querySelector('[data-when]').textContent = s.dataset.slotLabel;
      sum.querySelector('[data-dr-label]').textContent = '(' + sum.dataset.dr + ')';
      const mine = sum.querySelector('[data-mine-line]');
      mine.hidden = !away(d);
      if (away(d)) mine.textContent = sum.dataset.mine + ': ' + fullFmt.format(d) + (zoneCity() ? ' (' + zoneCity() + ')' : '');
      const mode = form.querySelector('input[name="mode"]:checked');
      const label = mode && mode.closest('label');
      sum.querySelector('[data-mode-line]').textContent = label ? label.textContent.replace(/\s+/g, ' ').trim() : '';
      sum.hidden = false;
    };
    form.addEventListener('change', (e) => { if (e.target.name === 'slot' || e.target.name === 'mode') paint(); });

    // 4. If the request bounces (time just taken, missing number), come back to the same day with the same answers
    const KEY = 'ux4-book';
    const store = (() => { try { return window.sessionStorage; } catch (_) { return null; } })();
    form.addEventListener('submit', () => {
      const s = form.querySelector('input[name="slot"]:checked'), c = form.querySelector('#case_id'), ph = form.querySelector('#book-phone');
      const day = s && s.closest('.day');
      try { store && store.setItem(KEY, JSON.stringify({ day: day ? day.dataset.day : '', caseId: c ? c.value : '', phone: ph ? ph.value : '', at: Date.now() })); } catch (_) { /* private mode */ }
    });
    let saved = null;
    try { saved = store && JSON.parse(store.getItem(KEY)); store && store.removeItem(KEY); } catch (_) { saved = null; }
    if (saved && Date.now() - saved.at < 10 * 60e3 && document.querySelector('.flash-error')) {
      const b = buttons.find((x) => x.dataset.day === saved.day);
      if (b) { if (b.hidden) revealAll(); showDay(saved.day); }
      const c = form.querySelector('#case_id'), ph = form.querySelector('#book-phone');
      if (c && !c.disabled && saved.caseId && [...c.options].some((o) => o.value === saved.caseId)) c.value = saved.caseId;
      if (ph && saved.phone) ph.value = saved.phone;
    }
  });

  // ---------- Portal home: let the client change a consultation, and ask before cancelling ----------
  ready(function upcoming() {
    document.querySelectorAll('form[action^="/portal/consultas/"][action$="/cancelar"]').forEach((f) => {
      const id = (f.getAttribute('action').match(/consultas\/(\d+)\/cancelar/) || [])[1];
      if (!id || f.querySelector('.ux4-change')) return;
      if (!f.dataset.confirm) f.dataset.confirm = lang === 'en' ? 'Cancel this consultation? The time will be offered to other clients.' : '¿Cancelar esta consulta? El horario quedará libre para otros clientes.';
      const a = document.createElement('a');
      a.className = 'ux4-change'; a.href = '/portal/consulta?cambiar=' + id;
      a.textContent = lang === 'en' ? 'Change day or time' : 'Cambiar día u hora';
      const btn = f.querySelector('button');
      f.insertBefore(a, btn);
    });
  });

  // ---------- Signing ----------
  ready(function signing() {
    // Phones whose browser cannot show a PDF inside a page (Chrome on Android): no empty grey box
    const view = document.querySelector('[data-ux4-pdf]');
    if (view && navigator.pdfViewerEnabled === false) {
      view.hidden = true;
      const hint = document.querySelector('[data-ux4-pdf-hint]'), off = document.querySelector('[data-ux4-pdf-off]'), open = document.querySelector('[data-ux4-open]');
      if (hint) hint.hidden = true;
      if (off) off.hidden = false;
      if (open) { open.classList.remove('btn-ghost'); }
    }
    const form = document.querySelector('[data-ux4-sign]');
    if (!form) return;
    const input = form.querySelector('#name'), out = form.querySelector('#name-match');
    if (!input || !out) return;
    const norm = (v) => String(v || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
    const want = norm(input.dataset.expect);
    const check = (final) => {
      const got = norm(input.value);
      const ok = got === want;
      out.classList.toggle('is-ok', ok);
      // While typing, only good news; the "not yet" note waits until the field is left
      const no = !ok && got && (final || !want.startsWith(got));
      out.classList.toggle('is-no', !!no);
      out.textContent = ok ? out.dataset.ok : no ? out.dataset.no : '';
    };
    input.addEventListener('input', () => check(false));
    input.addEventListener('blur', () => check(true));
    if (input.value) check(true);
  });

  // ---------- Verifier ----------
  ready(function verifier() {
    const input = document.querySelector('.ux4-verify #huella'), count = document.querySelector('[data-ux4-count]');
    if (!input || !count) return;
    const paint = () => {
      const n = input.value.replace(/\s/g, '').length;
      count.textContent = n && n !== 64 ? count.dataset.tpl.replace('{n}', n) : '';
    };
    input.addEventListener('input', paint);
    input.addEventListener('paste', () => setTimeout(() => { input.value = input.value.replace(/\s/g, ''); paint(); }));
  });
})();
