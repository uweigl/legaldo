// Progressive enhancement only: every page works without this file.
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
  // ---- Sound: every kind of interaction has its own soft tone (see sound.js) ----
  const snd = (name) => { if (window.LegalSound) window.LegalSound.play(name); };
  document.addEventListener('pointerdown', (e) => {
    const t = e.target;
    if (t.closest('.guide-bird, .next-mascot, .guide-solo, .steps-leo')) return snd('hoot');
    if (t.closest('[data-lia] summary')) return;
    if (t.closest('.btn-xl, .btn-large, button[type=submit]')) return snd('select');
    if (t.closest('a, button, summary, .copy')) snd('tap');
  }, { passive: true });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.type === 'radio' || t.type === 'checkbox' || t.tagName === 'SELECT') snd(t.type === 'checkbox' && !t.checked ? 'close' : 'select');
  });
  document.addEventListener('submit', (e) => { if (!e.defaultPrevented) snd('send'); });
  document.addEventListener('toggle', (e) => { if (e.target.matches && e.target.matches('details')) snd(e.target.open ? 'pop' : 'close'); }, true);
  const flashEl = document.querySelector('.flash-lia');
  if (document.querySelector('.celebrate')) snd('fanfare');
  else if (flashEl) snd(flashEl.classList.contains('flash-error') ? 'error' : 'success');
  else if (document.querySelector('.flash-error')) snd('error');

  // ---- Leo reacts to what the visitor is doing ----
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const liaSet = (guide, pose, text) => {
    if (!guide) return;
    const img = guide.querySelector('.guide-bird'), out = guide.querySelector('[data-lia-text]');
    const src = '/img/mascota-' + pose + '.svg';
    if (text && out.textContent !== text) out.textContent = text;
    if (!img.src.endsWith(src)) img.src = src;
    guide.classList.remove('guide-pop'); void guide.offsetWidth; guide.classList.add('guide-pop');
  };
  const liaLine = (guide, key, x) => {
    if (!guide || !guide.dataset.lines) return false;
    const line = (guide._lines = guide._lines || JSON.parse(guide.dataset.lines))[key];
    if (!line) return false;
    liaSet(guide, line[0], line[1].replace('{x}', x || ''));
    const tone = { invalid: 'error', badfile: 'error', consent: 'good', written: 'good', over: 'pop', uploading: 'send', password: 'lock' }[key];
    if (tone) snd(tone);
    guide._key = key;
    return true;
  };
  document.querySelectorAll('[data-lia-guide][data-lines]').forEach((guide) => {
    const scope = guide.closest('section') || document;
    const img = guide.querySelector('.guide-bird'), out = guide.querySelector('[data-lia-text]');
    let before = null;
    scope.addEventListener('click', (e) => { if (e.target.closest('.area-tile')) liaLine(guide, 'area'); });
    scope.addEventListener('change', (e) => {
      const t = e.target;
      if (t.name === 'service') liaLine(guide, 'service');
      if (t.name === 'slot') liaLine(guide, 'slot', t.dataset.slotLabel);
      if (t.name === 'consent' && t.checked) liaLine(guide, 'consent');
    });
    scope.addEventListener('input', (e) => {
      const t = e.target;
      if (t.tagName !== 'TEXTAREA') return;
      const ok = t.value.trim().length >= (Number(t.getAttribute('minlength')) || 1);
      const key = ok ? 'written' : 'writing';
      if (guide._key !== key) liaLine(guide, key);
    });
    scope.addEventListener('focusin', (e) => {
      if (!e.target.closest('.pw-wrap input')) return;
      before = { src: img.getAttribute('src'), text: out.textContent, key: guide._key };
      liaLine(guide, 'password');
    });
    scope.addEventListener('focusout', (e) => {
      if (!e.target.closest('.pw-wrap input') || !before) return;
      img.src = before.src; out.textContent = before.text; guide._key = before.key; before = null;
    });
    scope.addEventListener('invalid', () => liaLine(guide, 'invalid'), true);
    scope.addEventListener('submit', (e) => { if (!e.target.matches('[data-drop]')) liaLine(guide, 'sending'); });
  });

  // A burst of confetti from an element, for moments worth celebrating
  const burst = (from, n) => {
    if (calm || !from) return;
    const r = from.getBoundingClientRect(), seen = r.bottom > 0 && r.top < innerHeight;
    const x = seen ? r.left + r.width / 2 : innerWidth / 2, y = seen ? r.top + r.height / 2 : innerHeight * 0.3;
    const colors = ['#ce1126', '#002d62', '#ffffff', '#5fc4d6', '#e6a23c'];
    for (let i = 0; i < n; i++) {
      const b = document.createElement('i'); b.className = 'bit'; b.setAttribute('aria-hidden', 'true');
      const ang = Math.random() * Math.PI * 2, dist = 60 + Math.random() * 180;
      b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.background = colors[i % colors.length];
      b.style.setProperty('--dx', Math.cos(ang) * dist + 'px'); b.style.setProperty('--dy', Math.sin(ang) * dist - 80 + 'px');
      b.style.setProperty('--rot', Math.random() * 720 - 360 + 'deg'); b.style.animationDelay = Math.random() * 120 + 'ms';
      if (i % 3 === 0) b.style.borderRadius = '50%';
      document.body.appendChild(b); setTimeout(() => b.remove(), 1700);
    }
  };
  setTimeout(() => { burst(document.querySelector('.flash-ok.flash-lia img'), 26); burst(document.querySelector('.celebrate img'), 70); }, 350);

  // A stamp earned since the last visit is revealed with its own moment. Only the count is remembered on this device.
  const stampBox = document.querySelector('[data-stamps]');
  if (stampBox) {
    const key = 'ld-stamps-' + stampBox.dataset.stamps, earned = Number(stampBox.dataset.earned);
    let seen = null;
    try { seen = localStorage.getItem(key); localStorage.setItem(key, String(earned)); } catch (e) { /* private mode */ }
    if (seen !== null && earned > Number(seen)) {
      const fresh = [...stampBox.querySelectorAll('.stamp-on')].slice(Number(seen));
      fresh.forEach((li) => li.classList.add('stamp-new'));
      const tag = document.createElement('span'); tag.className = 'stamp-toast'; tag.setAttribute('role', 'status'); tag.textContent = '⭐ ' + stampBox.dataset.new;
      stampBox.appendChild(tag);
      setTimeout(() => { snd('stamp'); burst(fresh[fresh.length - 1].querySelector('b'), 22); }, 700);
    }
  }
  // Show the number of pending items in the browser tab too
  const dot = document.querySelector('.dot-count');
  if (dot && !/^\(/.test(document.title)) document.title = '(' + parseInt(dot.textContent, 10) + ') ' + document.title;

  // Tap Leo and he celebrates for a moment
  document.addEventListener('click', (e) => {
    const bird = e.target.closest('.guide-bird, .next-mascot, .guide-solo, .steps-leo');
    if (!bird || bird._busy) return;
    const was = bird.getAttribute('src'); bird._busy = true;
    bird.src = '/img/mascota-fiesta.svg'; burst(bird, 14);
    setTimeout(() => { if (bird.getAttribute('src') === '/img/mascota-fiesta.svg') bird.src = was; bird._busy = false; }, 1600);
  });

  // On the home page Leo cycles through what the firm offers
  document.querySelectorAll('[data-lia-guide][data-rotate]').forEach((guide) => {
    if (calm) return;
    const lines = JSON.parse(guide.dataset.rotate); let i = 0, paused = false;
    guide.addEventListener('pointerenter', () => { paused = true; }); guide.addEventListener('pointerleave', () => { paused = false; });
    setInterval(() => { if (paused || document.hidden) return; const l = lines[i++ % lines.length]; liaSet(guide, l[0], l[1]); }, 4500);
  });

  // The help button's eyes follow the pointer
  const eyeSets = [...document.querySelectorAll('[data-lia-eyes]')];
  if (eyeSets.length && !calm) {
    let raf = 0;
    document.addEventListener('pointermove', (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        eyeSets.forEach((eyes) => {
          const r = eyes.ownerSVGElement.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 120);
          eyes.setAttribute('transform', 'translate(' + (dx / d * 4 * k).toFixed(1) + ' ' + (dy / d * 3.5 * k).toFixed(1) + ')');
        });
      });
    }, { passive: true });
  }

  // The page has depth as it scrolls: background shapes move slower than the content
  const hero = document.querySelector('.hero');
  if (hero && !calm) {
    let rafS = 0;
    addEventListener('scroll', () => { if (rafS) return; rafS = requestAnimationFrame(() => { rafS = 0; hero.style.setProperty('--sy', Math.min(scrollY, 900) + 'px'); }); }, { passive: true });
  }
  // Leo peeks over the footer when it comes into view
  const peek = document.querySelector('.peek');
  if (peek && 'IntersectionObserver' in window) new IntersectionObserver((en) => en.forEach((x) => peek.classList.toggle('peek-up', x.isIntersecting)), { threshold: 0.2 }).observe(peek.parentNode);

  // Cards lean toward the pointer, like objects with depth
  if (!calm && matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.area-tile, .stats a, .tile-filters a, .client-card, .tool-card, .stamps-box, .case-card, .card, .task, .steps li').forEach((el) => {
      el.classList.add('tilt');
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--ry', (px * 12).toFixed(1) + 'deg'); el.style.setProperty('--rx', (-py * 12).toFixed(1) + 'deg');
        el.style.setProperty('--gx', ((px + 0.5) * 100).toFixed(0) + '%'); el.style.setProperty('--gy', ((py + 0.5) * 100).toFixed(0) + '%');
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
  }

  // Leo turns toward the pointer, and the floating icons on the home page shift with depth
  const birds = [...document.querySelectorAll('[data-bird-3d]')], stage = document.querySelector('[data-stage]');
  if (!calm && matchMedia('(hover: hover)').matches && (birds.length || stage)) {
    let raf3 = 0;
    document.addEventListener('pointermove', (e) => {
      if (raf3) return;
      raf3 = requestAnimationFrame(() => {
        raf3 = 0;
        birds.forEach((el) => {
          const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
          const dx = (e.clientX - (r.left + r.width / 2)) / innerWidth, dy = (e.clientY - (r.top + r.height / 2)) / innerHeight;
          el.style.setProperty('--by', (Math.max(-1, Math.min(1, dx * 2)) * 22).toFixed(1) + 'deg'); el.style.setProperty('--bx', (Math.max(-1, Math.min(1, dy * 2)) * -12).toFixed(1) + 'deg');
        });
        if (stage) { stage.style.setProperty('--px', ((e.clientX / innerWidth - 0.5) * 2).toFixed(3)); stage.style.setProperty('--py', ((e.clientY / innerHeight - 0.5) * 2).toFixed(3)); }
      });
    }, { passive: true });
  }

  // For the biggest moments Leo flies across the screen
  const flyBy = () => {
    if (calm) return;
    const f = document.createElement('img'); f.src = '/img/mascota-vuela.svg'; f.alt = ''; f.className = 'fly-by'; f.setAttribute('aria-hidden', 'true');
    document.body.appendChild(f); setTimeout(() => f.remove(), 3200);
  };
  if (document.querySelector('.celebrate')) setTimeout(flyBy, 500);

  // While the next page loads, Leo flies along a bar at the top so a slow connection never looks frozen
  const startNav = () => {
    if (document.querySelector('.nav-prog')) return;
    const bar = document.createElement('div'); bar.className = 'nav-prog'; bar.setAttribute('aria-hidden', 'true');
    const fill = document.createElement('i'), leo = document.createElement('img'); leo.src = '/img/mascota-vuela.svg'; leo.alt = '';
    bar.appendChild(fill); bar.appendChild(leo); document.body.appendChild(bar);
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
    if (/^\/(portal\/archivos|admin\/archivos)/.test(u.pathname)) return;
    startNav();
  });
  document.addEventListener('submit', (e) => { if (!e.defaultPrevented) startNav(); });
  addEventListener('pageshow', () => document.querySelectorAll('.nav-prog').forEach((x) => x.remove()));

  // Touch: buttons ripple from the exact point pressed, and phones that can, answer with a short tick
  const buzz = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* not supported */ } };
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.btn, .tabbar a, .area-tile, .svc-card span, .slot span, .case-row, .task');
    if (!b) return;
    buzz(8);
    if (!b.classList.contains('btn')) return;
    const r = b.getBoundingClientRect(), w = document.createElement('span'), d = document.createElement('i');
    w.className = 'ripple'; d.style.left = (e.clientX - r.left) + 'px'; d.style.top = (e.clientY - r.top) + 'px';
    w.appendChild(d); b.appendChild(w); setTimeout(() => w.remove(), 650);
  }, { passive: true });
  if (document.querySelector('.flash-ok')) buzz([12, 60, 18]);
  if (document.querySelector('.flash-error')) buzz([40, 50, 40]);
  // The seal is pressed onto a signature record when it comes into view
  document.querySelectorAll('[data-seal]').forEach((s) => setTimeout(() => { s.classList.add('is-pressed'); snd('stamp'); buzz(25); }, 500));

  // ---- Context: what this visitor was doing, where their clock is, what language their device speaks ----
  // Everything here stays on the device (localStorage); nothing is sent to the server.
  const store = { get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }, del: (k) => { try { localStorage.removeItem(k); } catch (e) { /* private mode */ } } };
  const fresh = (o, days) => o && o.t && Date.now() - o.t < days * 864e5;
  const guideLive = document.querySelector('[data-lia-guide]');

  // The services page: Leo talks about the service under the pointer, and the last one looked at is remembered
  document.querySelectorAll('[data-svc-say]').forEach((card) => {
    const tell = () => liaSet(guideLive, 'idea', card.dataset.svcSay);
    card.addEventListener('pointerenter', tell); card.addEventListener('focusin', tell);
    card.addEventListener('click', () => { tell(); store.set('ld-last-service', { id: card.id, name: card.dataset.svcName, t: Date.now() }); });
  });
  document.querySelectorAll('.svc-card input[name="service"]').forEach((r) => r.addEventListener('change', () => {
    const name = r.parentNode.querySelector('strong'); if (name && r.value) store.set('ld-last-service', { id: r.value, name: name.textContent, t: Date.now() });
  }));
  const cont = document.querySelector('[data-continue]'), last = store.get('ld-last-service');
  if (cont && fresh(last, 14)) {
    cont.querySelector('span').textContent = cont.dataset.text.replace('{s}', last.name);
    cont.querySelector('a').href = '/empezar?servicio=' + encodeURIComponent(last.id);
    cont.querySelector('.x').addEventListener('click', () => { store.del('ld-last-service'); cont.hidden = true; });
    cont.hidden = false;
  }

  // A half-written case description survives a closed tab for a week, on this device only
  document.querySelectorAll('textarea[data-draft]').forEach((ta) => {
    const key = 'ld-draft-' + ta.dataset.draft, saved = store.get(key); let timer;
    if (!ta.value && fresh(saved, 7) && saved.v) {
      ta.value = saved.v; ta.dispatchEvent(new Event('input', { bubbles: true }));
      liaSet(guideLive, 'ok', ta.dataset.draftSay);
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-ghost btn-small draft-clear'; b.textContent = ta.dataset.draftClear;
      b.addEventListener('click', () => { store.del(key); ta.value = ''; ta.dispatchEvent(new Event('input', { bubbles: true })); b.remove(); ta.focus(); });
      ta.after(b);
    }
    ta.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => (ta.value.trim() ? store.set(key, { v: ta.value, t: Date.now() }) : store.del(key)), 500); });
    // The draft is kept through sign-in or an error; it is cleared once the case exists (see below)
    if (ta.value.trim()) store.set(key, { v: ta.value, t: Date.now() });
    const lastSvc = store.get('ld-last-service'), radios = document.querySelectorAll('input[name="service"]');
    if (radios.length && ![...radios].some((r) => r.checked) && fresh(lastSvc, 14)) { const r = [...radios].find((x) => x.value === lastSvc.id); if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } }
  });

  if (/^\/portal\/casos\/\d+/.test(location.pathname)) { store.del('ld-draft-intake'); store.del('ld-last-service'); }

  // Intake: the chosen service is always in sight above the description, and Leo acknowledges a preselected one
  const chosen = document.querySelector('[data-chosen]');
  if (chosen) {
    const show = (say) => {
      const r = document.querySelector('input[name="service"]:checked'); chosen.hidden = !r; if (!r) return;
      const s = r.parentNode.querySelector('strong'), em = r.parentNode.querySelector('em');
      chosen.querySelector('[data-chosen-text]').textContent = chosen.dataset.text + ': ' + s.textContent.trim() + (em ? ' · ' + em.textContent.trim() : '');
      if (say) liaLine(guideLive, 'service', s.textContent.trim());
    };
    document.querySelectorAll('input[name="service"]').forEach((r) => r.addEventListener('change', () => show(false)));
    show(true);
  }

  // Errors sent back by the server are brought into view
  // Each error also appears under its own field, and the first wrong field takes focus.
  document.querySelectorAll('[data-errors] li[data-field]').forEach((li, n) => {
    const el = document.querySelector('form [name="' + li.dataset.field + '"]');
    if (!el) return;
    const host = el.closest('.field, .check, fieldset') || el.parentNode;
    if (host.querySelector('.field-error') || (host.nextElementSibling && host.nextElementSibling.classList.contains('field-error'))) return;
    const p = document.createElement('p');
    p.className = 'field-error'; p.id = 'err-' + li.dataset.field; p.textContent = li.textContent;
    if (host.classList.contains('check')) host.after(p); else host.appendChild(p);
    host.classList.add('has-error');
    el.setAttribute('aria-invalid', 'true');
    el.setAttribute('aria-describedby', ((el.getAttribute('aria-describedby') || '') + ' ' + p.id).trim());
    const clear = () => { p.remove(); host.classList.remove('has-error'); el.removeAttribute('aria-invalid'); };
    (el.type === 'radio' ? host : el).addEventListener(el.type === 'radio' || el.type === 'checkbox' ? 'change' : 'input', clear, { once: true });
  });
  const errs = document.querySelector('[data-errors]');
  if (errs) { errs.scrollIntoView({ block: 'center' }); errs.focus({ preventScroll: true }); }

  // Visitors whose clock is not on Santo Domingo time are told both times
  const abroad = document.querySelector('[data-abroad]');
  if (abroad) {
    const loc = document.documentElement.lang === 'en' ? 'en-US' : 'es-DO', o = { hour: 'numeric', minute: '2-digit' }, now = new Date();
    const rd = new Intl.DateTimeFormat(loc, Object.assign({ timeZone: 'America/Santo_Domingo' }, o)).format(now), mine = new Intl.DateTimeFormat(loc, o).format(now);
    if (rd !== mine) { abroad.querySelector('span').textContent = abroad.dataset.text.replace('{local}', mine).replace('{rd}', rd); abroad.hidden = false; }
  }

  // A device set to English is offered the English site once
  const offer = document.querySelector('[data-lang-offer]');
  if (offer && /^en\b/i.test(navigator.language || '') && !store.get('ld-lang-offer')) {
    offer.hidden = false;
    offer.querySelector('.x').addEventListener('click', () => { store.set('ld-lang-offer', 1); offer.hidden = true; });
    offer.querySelector('a').addEventListener('click', () => store.set('ld-lang-offer', 1));
  }

  // Actions the other person is told about, or that cannot be undone, ask first
  document.addEventListener('submit', (e) => {
    const q = (e.submitter && e.submitter.dataset.confirm) || e.target.dataset.confirm;
    if (q && !window.confirm(q)) { e.preventDefault(); e.stopImmediatePropagation(); document.querySelectorAll('.nav-prog').forEach((x) => x.remove()); }
  }, true);
  // Result messages stay in view wherever the page lands, and can be closed
  document.querySelectorAll('.flash-toast').forEach((t) => {
    const x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.textContent = '✕'; x.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Close' : 'Cerrar');
    x.addEventListener('click', () => t.remove()); t.appendChild(x);
    if (t.classList.contains('flash-ok')) setTimeout(() => t.classList.add('is-leaving'), 9000);
  });
  // A call by WhatsApp or phone asks for the number; a video call does not
  document.querySelectorAll('[data-phone-for]').forEach((box) => {
    const input = box.querySelector('input'), sync = () => { const m = document.querySelector('input[name="mode"]:checked'); const on = !!m && box.dataset.phoneFor.split(' ').includes(m.value); box.hidden = !on; input.required = on; };
    document.querySelectorAll('input[name="mode"]').forEach((r) => r.addEventListener('change', sync)); sync();
  });

  // The office clock: Santo Domingo time, kept current for clients abroad
  const rdClock = document.querySelector('[data-rd-clock]');
  if (rdClock) {
    const f = new Intl.DateTimeFormat(document.documentElement.lang === 'en' ? 'en-US' : 'es-DO', { timeZone: 'America/Santo_Domingo', hour: 'numeric', minute: '2-digit' });
    const tick = () => { rdClock.textContent = f.format(new Date()); };
    tick(); setInterval(tick, 20000);
  }

  // Founding fathers' quotes take turns; they hold still while read (hover, focus) and for reduced motion
  document.querySelectorAll('[data-quotes]').forEach((stage) => {
    const qs = [...stage.children], dots = [...stage.parentNode.querySelectorAll('.patria-dots i')];
    if (qs.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let i = Math.max(0, qs.findIndex((q) => q.classList.contains('is-on'))), hold = false;
    stage.addEventListener('pointerenter', () => { hold = true; }); stage.addEventListener('pointerleave', () => { hold = false; });
    setInterval(() => {
      if (hold || document.hidden) return;
      qs[i].classList.remove('is-on'); if (dots[i]) dots[i].classList.remove('is-on');
      i = (i + 1) % qs.length;
      qs[i].classList.add('is-on'); if (dots[i]) dots[i].classList.add('is-on');
    }, 8000);
  });

  // The dark next-step card is lit from wherever the pointer is
  document.querySelectorAll('.next').forEach((el) => el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(0) + '%'); el.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(0) + '%');
  }, { passive: true }));

  // New passwords get an honest strength bar (length and variety), and Leo reacts to it
  document.querySelectorAll('input[autocomplete="new-password"]').forEach((input) => {
    const meter = document.createElement('div'); meter.className = 'pw-meter'; meter.setAttribute('aria-live', 'polite');
    const bar = document.createElement('i'), label = document.createElement('span'); meter.appendChild(bar); meter.appendChild(label);
    (input.closest('.pw-wrap') || input).after(meter);
    const en = document.documentElement.lang === 'en', min = Number(input.getAttribute('minlength')) || 10;
    input.addEventListener('input', () => {
      const v = input.value, kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^\w\s]/].filter((re) => re.test(v)).length;
      const level = !v ? 0 : v.length < min ? 1 : (v.length >= 14 && kinds >= 2) || (v.length >= 12 && kinds >= 3) ? 3 : 2;
      meter.className = 'pw-meter pw-' + level;
      label.textContent = ['', en ? 'Too short: ' + (min - v.length) + ' more' : 'Muy corta: faltan ' + (min - v.length), en ? 'Good' : 'Bien', en ? 'Strong' : 'Fuerte'][level];
    });
  });

  // A sent form shows it is working and cannot be sent twice
  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (form.matches('[data-drop]')) return;
    if (form._sent) { e.preventDefault(); return; }
    form._sent = true;
    const btn = e.submitter || form.querySelector('button[type=submit]');
    if (btn) btn.classList.add('is-busy');
    setTimeout(() => { form._sent = false; if (btn) btn.classList.remove('is-busy'); }, 8000);
  });
  addEventListener('pageshow', (e) => { if (e.persisted) document.querySelectorAll('.is-busy').forEach((b) => b.classList.remove('is-busy')); });

  // Numbers count up when a page opens
  if (!calm) document.querySelectorAll('.stats strong, .tile-filters strong, .client-count strong').forEach((el) => {
    const n = Number(el.textContent.trim());
    if (!Number.isInteger(n) || n < 2) return;
    const t0 = performance.now(), dur = Math.min(900, 300 + n * 40);
    const tick = (t) => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); };
    el.textContent = '0'; requestAnimationFrame(tick);
  });

  // If the visitor has been still for a while, Leo offers help once
  const liaBtn = document.querySelector('[data-lia]');
  if (liaBtn) {
    let timer = setTimeout(() => { if (!liaBtn.open) liaBtn.classList.add('lia-nudge'); }, 25000);
    const stop = () => { clearTimeout(timer); liaBtn.classList.remove('lia-nudge'); };
    liaBtn.addEventListener('toggle', stop);
    ['keydown', 'pointerdown'].forEach((t) => document.addEventListener(t, () => { clearTimeout(timer); }, { once: true, passive: true }));
  }

  // Search boxes that filter a list on the page
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  document.querySelectorAll('[data-filter-input]').forEach((box) => {
    const scope = document.querySelector(box.dataset.filterInput);
    if (!scope) return;
    const none = document.querySelector('[data-filter-none]');
    box.addEventListener('input', () => {
      const q = norm(box.value.trim());
      let shown = 0;
      scope.querySelectorAll('[data-filter-item]').forEach((el) => { const hit = !q || norm(el.textContent + ' ' + (el.dataset.keywords || '')).includes(q); el.hidden = !hit; if (hit) shown++; });
      scope.querySelectorAll('[data-check-group], [data-filter-group]').forEach((g) => { g.hidden = !g.querySelector('[data-filter-item]:not([hidden])'); });
      scope.classList.toggle('searching', !!q);
      // While searching, the browsing tiles step aside and a count sits right under the box
      document.body.classList.toggle('is-searching', !!q);
      let count = box.closest('label, .field, div').parentNode.querySelector('.filter-count');
      if (!count) { count = document.createElement('p'); count.className = 'filter-count'; count.setAttribute('aria-live', 'polite'); box.closest('label, .field, div').after(count); }
      const en = document.documentElement.lang === 'en';
      count.textContent = !q ? '' : shown === 0 ? (en ? 'No results. Try another word.' : 'Sin resultados. Pruebe con otra palabra.') : shown === 1 ? (en ? '1 result' : '1 resultado') : shown + (en ? ' results' : ' resultados');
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
      const guide = (form.closest('.panel') || document).querySelector('[data-lia-guide]');
      if (bad) { error.textContent = bad; error.hidden = false; input.value = ''; liaLine(guide, 'badfile'); return; }
      error.hidden = true;
      // Sharing with a client is announced by email, so the lawyer confirms the file first
      if (form.dataset.confirmUpload && !window.confirm(form.dataset.confirmUpload.replace('{f}', f.name))) { input.value = ''; return; }
      form.classList.add('busy');
      form.querySelector('.drop-icon').textContent = '⏳';
      title.textContent = (lang === 'en' ? 'Uploading ' : 'Subiendo ') + f.name + '…';
      liaLine(guide, 'uploading', f.name);
      form.submit();
    };
    input.addEventListener('change', send);
    ['dragenter', 'dragover'].forEach((t) => form.addEventListener(t, (e) => { e.preventDefault(); form.classList.add('over'); const g = (form.closest('.panel') || document).querySelector('[data-lia-guide]'); if (g && g._key !== 'over') liaLine(g, 'over'); }));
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
      b.textContent = b.dataset.done; b.classList.add('copied'); snd('good');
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
    const shut = (focus) => { if (!nav.classList.contains('open')) return; nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); if (focus) toggle.focus(); };
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(true); });
    document.addEventListener('click', (e) => { if (!nav.contains(e.target) && !toggle.contains(e.target)) shut(false); });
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
      if (g && scroll) g.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
      if (done === fields.length && !box.classList.contains('form-progress-done') && box._seen) { burst(box, 30); snd('success'); flyBy(); }
      box._seen = true;
      box.classList.toggle('form-progress-done', done === fields.length);
      const face = box.querySelector('[data-progress-lia]');
      if (face) { const src = '/img/mascota-' + (done === fields.length ? 'fiesta' : done ? 'firma' : 'docs') + '.svg'; if (!face.src.endsWith(src)) face.src = src; }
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
    row.addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (!b) return; box.value = box.value.trim() ? box.value.replace(/\s*$/, ' ') + b.textContent : b.textContent; box.focus(); box.setSelectionRange(box.value.length, box.value.length); });
  });

  // Leo's help bubble: close with Escape or a tap outside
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
      // If it is already another day where the client is, say which
      const drDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santo_Domingo' }).format(d), myDay = new Intl.DateTimeFormat('en-CA').format(d);
      el.textContent = '(' + (drDay !== myDay ? new Intl.DateTimeFormat(document.documentElement.lang, { weekday: 'short' }).format(d) + ' ' : '') + localFmt.format(d) + ')';
      differs = true;
    }
  });
  const note = document.getElementById('tz-note');
  if (note && differs) note.hidden = false;

  // Portal: append local time to consultation times for clients abroad
  const fullFmt = new Intl.DateTimeFormat(document.documentElement.lang, { dateStyle: 'medium', timeStyle: 'short' });
  document.querySelectorAll('time[data-local]').forEach((el) => {
    const d = new Date(el.dateTime);
    if (d.getTimezoneOffset() !== DR_OFFSET_MIN) { el.title = fullFmt.format(d); if (el.dataset.localLabel) { const s = document.createElement('span'); s.className = 'hint'; s.textContent = ' · ' + el.dataset.localLabel + ': ' + fullFmt.format(d); el.parentNode.appendChild(s); } }
  });
});

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-print]')) window.print();
});

// Template library: live search, and "select all" in the lawyer's list.
(function () {
  // On a phone each category opens with four templates; one tap shows the rest
  document.querySelectorAll('[data-tpl-more]').forEach((btn) => {
    const sec = btn.closest('.tpl-section'), more = btn.textContent;
    sec.classList.add('is-short');
    btn.addEventListener('click', () => {
      const open = sec.classList.toggle('is-short') === false;
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? btn.dataset.less : more;
      if (!open) sec.scrollIntoView({ block: 'start' });
    });
  });
  // A category reached from a link opens in full
  const openHash = () => { const s = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); const b = s && s.classList.contains('is-short') && s.querySelector('[data-tpl-more]'); if (b) b.click(); };
  openHash(); addEventListener('hashchange', openHash);

  // The lawyer's case page: unsaved internal notes are saved when another form on the page is sent
  const notes = document.getElementById('notes');
  if (notes && notes.form) {
    const first = notes.value;
    document.addEventListener('submit', (e) => {
      if (e.defaultPrevented || e.target === notes.form || notes.value === first) return;
      try { fetch(notes.form.action, { method: 'POST', body: new URLSearchParams(new FormData(notes.form)), keepalive: true, credentials: 'same-origin' }); } catch (_) {}
    });
  }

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
      document.body.classList.toggle('tpl-searching', words.length > 0);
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

// Document verifier: the fingerprint is computed in the browser, so the file itself is never uploaded.
(function () {
  const form = document.querySelector('[data-verify]');
  if (!form || !window.crypto || !crypto.subtle || !window.FileReader) return;
  const wrap = form.querySelector('[data-verify-file]'), status = form.querySelector('[data-verify-status]'), out = form.querySelector('[name=huella]');
  wrap.hidden = false;
  wrap.querySelector('input').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    status.textContent = form.dataset.working;
    wrap.classList.add('is-scanning');
    try {
      const hash = await crypto.subtle.digest('SHA-256', await f.arrayBuffer());
      const hex = [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
      // The fingerprint is typed out so the reader sees what is about to be sent
      const quick = matchMedia('(prefers-reduced-motion: reduce)').matches;
      for (let i = quick ? 64 : 4; i <= 64; i += 4) { out.value = hex.slice(0, i); if (!quick) await new Promise((r) => setTimeout(r, 22)); }
      form.submit();
    } catch (_) { status.textContent = ''; }
  });
})();

// ---------- Quick search, live office line, stamps and reading progress ----------
(function () {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const plain = (v) => String(v || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const lsGet = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } };

  // The office line on the home page speaks to the visitor's own hour
  const chip = document.querySelector('[data-live-office]');
  if (chip) {
    const d = new Date(), h = d.getHours(), day = d.getDay();
    const loc = (document.documentElement.lang || 'es').startsWith('en') ? 'en-US' : 'es-DO';
    const t = d.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' });
    const dn = d.toLocaleDateString(loc, { weekday: 'long' });
    const msg = h >= 20 || h < 5 ? chip.dataset.night.replace('{t}', t) : h < 8 ? chip.dataset.early.replace('{t}', t) : day === 0 || day === 6 ? chip.dataset.weekend.replace('{d}', dn) : null;
    if (msg) { chip.lastChild.textContent = msg; chip.classList.add('is-live'); }
  }

  let idx = null;
  window.ldIndex = () => idx || (idx = fetch('/buscar.json', { credentials: 'same-origin' }).then((r) => { if (!r.ok) throw 0; return r.json(); }));

  // Quick search: one box for services, tools, guides, templates and legal terms
  const btn = document.querySelector('[data-find]');
  if (btn && window.HTMLDialogElement) {
    const T = btn.dataset; let items = null, rows = [], at = -1, missT = 0;
    const dlg = el('dialog', 'find');
    const head = el('div', 'find-head');
    const face = el('img'); face.src = '/img/mascota-lupa.svg'; face.alt = ''; face.width = 56; face.height = 56;
    const input = el('input'); input.type = 'search'; input.placeholder = T.findPh; input.setAttribute('aria-label', T.findTitle); input.autocomplete = 'off';
    const close = el('button', 'find-x', '×'); close.type = 'button'; close.setAttribute('aria-label', T.findClose);
    head.append(face, input, close);
    const list = el('div', 'find-list'); list.setAttribute('role', 'listbox');
    const foot = el('p', 'find-foot', T.findHint);
    dlg.append(head, list, foot); document.body.appendChild(dlg);
    const row = (it, n) => {
      const a = el('a', 'find-row'); a.href = it.u; a.setAttribute('role', 'option'); if (!still) a.style.animationDelay = Math.min(n, 8) * 28 + 'ms';
      const ic = el('span', 'find-ic', it.i); ic.setAttribute('aria-hidden', 'true');
      const tx = el('span', 'find-tx'); tx.append(el('strong', '', it.t), el('small', '', it.s));
      a.append(ic, tx, el('span', 'find-kind', it.k)); return a;
    };
    const mark = (i) => { rows.forEach((r, n) => r.classList.toggle('on', n === i)); at = i; if (rows[i]) rows[i].scrollIntoView({ block: 'nearest' }); };
    const draw = () => {
      const q = plain(input.value).split(/\s+/).filter(Boolean);
      list.textContent = ''; rows = [];
      if (!items) return;
      let found;
      if (!q.length) {
        // Nothing typed yet: start from what this visitor looked at or said about themselves
        const last = lsGet('ld-last-service'), prof = (T.findProf || '').split(',').filter(Boolean);
        const pickSvc = (id) => items.find((x) => x.u === '/servicios#' + id);
        const lastIt = last && pickSvc(last.id);
        if (lastIt) { list.append(el('p', 'find-group', T.findLast)); const r = row(lastIt, 0); list.append(r); rows.push(r); }
        const saved = (lsGet('ld-saved') || []).map((x) => pickSvc(x.id)).filter((x) => x && x !== lastIt);
        if (saved.length) { list.append(el('p', 'find-group', T.findSaved)); saved.slice(0, 4).forEach((it, n) => { const r = row(it, n); list.append(r); rows.push(r); }); }
        list.append(el('p', 'find-group', T.findSug));
        found = prof.map(pickSvc).filter(Boolean).filter((x) => x !== lastIt).concat(items.filter((x) => ['/empezar', '/portal/consulta', '/herramientas/prestaciones-laborales'].includes(x.u)));
      } else {
        found = items.map((it) => { const t = plain(it.t), all = t + ' ' + plain(it.s) + ' ' + plain(it.w); return q.every((w) => all.includes(w)) ? { it, sc: (q.every((w) => t.includes(w)) ? 2 : 0) + (t.startsWith(q[0]) ? 1 : 0) } : null; })
          .filter(Boolean).sort((a, b) => b.sc - a.sc).slice(0, 12).map((x) => x.it);
        if (!found.length) {
          const none = el('div', 'find-none'); const im = el('img'); im.src = '/img/mascota-idea.svg'; im.alt = ''; im.width = 72; im.height = 72;
          const a = el('a', 'btn', T.findStart); a.href = '/empezar';
          none.append(im, el('p', '', T.findNone), a); list.append(none); rows = [a]; at = -1;
          // After a pause, the words (nothing else) are noted so the firm learns what is missing
          clearTimeout(missT); const said = input.value; missT = setTimeout(() => { if (input.value === said && dlg.open) fetch('/buscar/falta?q=' + encodeURIComponent(said), { credentials: 'omit' }).catch(() => {}); }, 1800);
          return;
        }
      }
      found.forEach((it, n) => { const r = row(it, n); list.append(r); rows.push(r); });
      mark(q.length ? 0 : -1);
    };
    const open = () => {
      if (dlg.open) return;
      dlg.showModal(); input.value = ''; input.focus();
      if (items) return draw();
      list.append(el('p', 'find-load', '…'));
      window.ldIndex().then((j) => { items = j; draw(); }).catch(() => { location.href = btn.href; });
    };
    btn.addEventListener('click', (e) => { e.preventDefault(); open(); });
    close.addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    input.addEventListener('input', draw);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); mark(Math.min(at + 1, rows.length - 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); mark(Math.max(at - 1, 0)); }
      else if (e.key === 'Enter' && rows[Math.max(at, 0)]) { e.preventDefault(); rows[Math.max(at, 0)].click(); }
    });
    // Same-page results (a service while already on /servicios) still need the dialog closed
    list.addEventListener('click', (e) => { if (e.target.closest('a')) dlg.close(); });
    document.addEventListener('keydown', (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
      if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); open(); }
    });
  }

  // Seals press in one after another when the promises come into view
  const pledges = document.querySelector('.pledges');
  if (pledges && !still && 'IntersectionObserver' in window) {
    pledges.classList.add('will-stamp');
    new IntersectionObserver((en, io) => { if (en[0].isIntersecting) { pledges.classList.add('stamped'); io.disconnect(); } }, { threshold: 0.3 }).observe(pledges);
  }

  // Long reading pages show how far along the reader is
  if (document.documentElement.scrollHeight > innerHeight * 3 && !document.querySelector('form.form')) {
    const bar = el('i', 'read-prog'); bar.setAttribute('aria-hidden', 'true'); document.querySelector('.site-header').appendChild(bar);
    let tick = false;
    const set = () => { tick = false; const max = document.documentElement.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')'; };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(set); } }, { passive: true }); set();
  }
})();

// ---------- Legal terms explained in place, saved services, and a service suggested from what is typed ----------
(function () {
  const plain = (v) => String(v || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const ls = { get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} } };

  // Saved services stay on this device only
  const saved = () => ls.get('ld-saved') || [];
  document.querySelectorAll('[data-save]').forEach((b) => {
    const paint = () => { const on = saved().some((x) => x.id === b.dataset.save); b.setAttribute('aria-pressed', String(on)); b.querySelector('b').textContent = on ? b.dataset.on : b.dataset.off; };
    b.hidden = false; paint();
    b.addEventListener('click', () => {
      const cur = saved(), on = cur.some((x) => x.id === b.dataset.save);
      ls.set('ld-saved', on ? cur.filter((x) => x.id !== b.dataset.save) : [{ id: b.dataset.save, name: b.dataset.name }].concat(cur).slice(0, 12));
      paint(); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
      if (!on && typeof snd === 'function') snd('ok');
    });
  });
  const rowS = document.querySelector('[data-saved-row]');
  if (rowS && saved().length) {
    saved().slice(0, 4).forEach((x) => { const a = el('a', 'saved-chip', x.name); a.href = '/servicios#' + encodeURIComponent(x.id); rowS.append(a, ' '); });
    rowS.hidden = false;
  }

  // Legal words in service descriptions, guides and answers open a short definition where they stand
  const zones = document.querySelectorAll('.service p, article.wrap.narrow > p, #preguntas details p, .case-next p');
  if (zones.length && !location.pathname.startsWith('/glosario') && window.ldIndex) {
    window.ldIndex().then((items) => {
      const terms = items.filter((x) => x.u.startsWith('/glosario#') && x.t.length > 4).sort((a, b) => b.t.length - a.t.length);
      let made = 0; const used = new Set();
      const pop = el('div', 'term-pop'); pop.setAttribute('role', 'tooltip'); pop.id = 'term-pop'; pop.hidden = true; document.body.appendChild(pop);
      let cur = null;
      const hide = () => { if (cur) cur.setAttribute('aria-expanded', 'false'); cur = null; pop.hidden = true; };
      const show = (b) => {
        if (cur === b) return hide();
        hide(); cur = b; b.setAttribute('aria-expanded', 'true');
        pop.textContent = ''; const more = el('a', '', '→'); more.href = b.dataset.u; more.setAttribute('aria-label', b.dataset.t);
        pop.append(el('strong', '', b.dataset.t), el('span', '', b.dataset.s), more);
        pop.hidden = false;
        const place = () => {
          if (cur !== b) return;
          const r = b.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
          const left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
          const above = r.top > h + 90;
          pop.style.left = left + scrollX + 'px'; pop.style.top = (above ? r.top - h - 10 : r.bottom + 10) + scrollY + 'px';
          pop.classList.toggle('below', !above);
        };
        // The page can still be settling (a card opening, a smooth scroll), so the place is checked again
        place(); setTimeout(place, 260); setTimeout(place, 700);
        pop.classList.remove('in'); void pop.offsetWidth; pop.classList.add('in');
      };
      for (const zone of zones) {
        if (made >= 8) break;
        const walker = document.createTreeWalker(zone, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentNode.closest('a, button, .term, h1, h2, h3, summary') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
        const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
        for (const node of nodes) {
          if (made >= 8) break;
          const hay = plain(node.nodeValue);
          if (hay.length !== node.nodeValue.length) continue; // accents changed the length: positions would not line up
          for (const t of terms) {
            if (used.has(t.t)) continue;
            const needle = plain(t.t), i = hay.indexOf(needle);
            if (i < 0 || /[a-z0-9]/.test(hay[i - 1] || ' ') || /[a-z0-9]/.test(hay[i + needle.length] || ' ')) continue;
            const mid = node.splitText(i); mid.splitText(needle.length);
            const b = el('button', 'term', mid.nodeValue); b.type = 'button'; b.dataset.t = t.t; b.dataset.s = t.s; b.dataset.u = t.u; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-describedby', 'term-pop');
            mid.parentNode.replaceChild(b, mid); used.add(t.t); made++;
            b.addEventListener('click', (e) => { e.stopPropagation(); show(b); });
            break;
          }
        }
      }
      if (!made) return pop.remove();
      document.addEventListener('click', (e) => { if (!pop.contains(e.target)) hide(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
      addEventListener('resize', hide);
    }).catch(() => {});
  }

  // Intake: when no service is chosen yet, Leo proposes one from the words typed
  const ta = document.querySelector('textarea[data-suggest]');
  if (ta && window.ldIndex) {
    const radios = [...document.querySelectorAll('input[name="service"]')];
    const box = el('p', 'suggest'); box.hidden = true; box.setAttribute('aria-live', 'polite'); ta.after(box);
    const STOP = new Set('para como pero porque tengo quiero necesito sobre desde hasta entre cuando donde tiene tener hacer puede puedo mucho ellos ellas nuestro nuestra estoy esta este esto estos estas with that this have need want from about what when where there their would could should'.split(' '));
    let svc = null, timer = 0, dismissed = false;
    const think = () => {
      if (dismissed || radios.some((r) => r.checked) || !svc) { box.hidden = true; return; }
      const text = ' ' + plain(ta.value).replace(/[^a-z0-9]+/g, ' ') + ' ';
      if (text.length < 22) { box.hidden = true; return; }
      // Only unmistakable everyday phrases count, and two services tied for first means no proposal
      const scored = svc.map((it) => ({ it, sc: it.h.filter((w) => text.includes(w.includes(' ') ? ' ' + w : w)).length })).filter((x) => x.sc).sort((a, b) => b.sc - a.sc);
      const best = scored[0];
      if (!best || (scored[1] && scored[1].sc === best.sc)) { box.hidden = true; return; }
      const id = best.it.u.split('#')[1], radio = radios.find((r) => r.value === id);
      if (!radio || box.dataset.id === id && !box.hidden) return;
      box.dataset.id = id; box.textContent = '';
      const pick = el('button', 'btn btn-small', ta.dataset.suggestPick); pick.type = 'button';
      const no = el('button', 'x', '✕'); no.type = 'button'; no.setAttribute('aria-label', 'OK');
      box.append(el('span', '', '💡 ' + ta.dataset.suggest + ' '), el('strong', '', best.it.t), ' ', pick, no);
      box.hidden = false; box.classList.remove('in'); void box.offsetWidth; box.classList.add('in');
      pick.addEventListener('click', () => {
        radio.checked = true; radio.dispatchEvent(new Event('change', { bubbles: true }));
        box.textContent = '✅ ' + ta.dataset.suggestDone.replace('{s}', best.it.t); dismissed = true;
        if (typeof snd === 'function') snd('ok');
      });
      no.addEventListener('click', () => { dismissed = true; box.hidden = true; });
    };
    window.ldIndex().then((items) => { svc = items.filter((x) => x.u.startsWith('/servicios#') && x.h); think(); }).catch(() => {});
    ta.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(think, 600); });
    radios.forEach((r) => r.addEventListener('change', () => { if (!dismissed) box.hidden = true; }));
  }
})();

// ---------- Live conversation on the case page ----------
(function () {
  const list = document.querySelector('[data-thread]');
  if (!list || !window.fetch) return;
  const form = list.parentNode.querySelector('form'), box = form && form.querySelector('textarea'), send = form && form.querySelector('button[type=submit]');
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  let last = Number(list.dataset.last) || 0, rev = null, busy = false, pill = null, wait = 12000;
  const live = el('p', 'live-dot'); live.append(el('i'), document.createTextNode(list.dataset.live)); list.before(live);
  const seen = () => { const r = list.getBoundingClientRect(); return r.bottom > 80 && r.bottom < innerHeight + 40; };
  const add = (m) => {
    if (m.id <= last) return; last = m.id;
    const empty = list.parentNode.querySelector('.empty'); if (empty) empty.remove();
    const li = el('li', 'msg msg-new' + (m.mine ? ' msg-mine' : '')); li.dataset.id = m.id;
    const meta = el('p', 'msg-meta'); meta.append(el('strong', '', m.who), document.createTextNode(' · ' + m.when));
    li.append(meta, el('p', 'msg-body', m.body)); list.appendChild(li);
    if (!m.mine) {
      if (typeof snd === 'function') snd('ok');
      if (!seen() && !pill) { pill = el('button', 'new-pill', '💬 ' + list.dataset.new + ' ↓'); pill.type = 'button'; document.body.appendChild(pill); pill.addEventListener('click', () => { li.scrollIntoView({ behavior: 'smooth', block: 'center' }); pill.remove(); pill = null; }); }
    }
  };
  const news = () => {
    if (document.querySelector('.case-news')) return;
    const p = el('p', 'case-news'); const a = el('a', 'btn btn-small', list.dataset.reload); a.href = location.pathname;
    p.append(document.createTextNode('🔔 ' + list.dataset.changed + ' '), a); (document.querySelector('.next') || list.parentNode).before(p);
    if (typeof snd === 'function') snd('ok');
  };
  const poll = () => {
    if (busy || document.hidden) return Promise.resolve();
    busy = true;
    return fetch(list.dataset.thread + '?after=' + last, { credentials: 'same-origin', headers: { Accept: 'application/json' } })
      .then((r) => { if (!r.ok || !/json/.test(r.headers.get('content-type') || '')) throw 0; return r.json(); })
      .then((j) => { j.messages.forEach(add); if (rev !== null && j.rev !== rev) news(); rev = j.rev; live.classList.remove('off'); wait = 12000; })
      .catch(() => { live.classList.add('off'); wait = Math.min(wait * 2, 120000); })
      .then(() => { busy = false; });
  };
  const loop = () => setTimeout(() => poll().then(loop), wait);
  poll().then(loop);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });
  addEventListener('scroll', () => { if (pill && seen()) { pill.remove(); pill = null; } }, { passive: true });

  // Sending keeps the reader on the page; if anything fails the form is sent the ordinary way
  if (form && box && send) {
    form.addEventListener('submit', (e) => {
      if (e.defaultPrevented || !box.value.trim()) return;
      e.preventDefault();
      const label = send.textContent; send.disabled = true; send.textContent = list.dataset.sending;
      fetch(form.action, { method: 'POST', body: new URLSearchParams(new FormData(form)), credentials: 'same-origin' })
        .then((r) => { if (!r.ok) throw 0; box.value = ''; box.dispatchEvent(new Event('input', { bubbles: true })); return poll(); })
        .then(() => { send.disabled = false; send.textContent = label; const mine = list.lastElementChild; if (mine) mine.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); if (typeof snd === 'function') snd('ok'); })
        .catch(() => { send.disabled = false; send.textContent = label; form.submit(); });
    });
    // Enter with Ctrl or ⌘ sends
    box.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); form.requestSubmit(); } });
  }
})();
