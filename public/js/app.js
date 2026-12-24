// Progressive enhancement only: every page works without this file.
document.documentElement.classList.add('js');
// One text in the page's language: ldT('es', 'en', 'de'). German not written yet shows the English.
window.ldT = function (es, en, de) { var l = document.documentElement.lang; return l === 'es' ? es : l === 'de' && de ? de : en; };

// ---- Search in plain words: accents, typos and everyday phrasing ("me botaron del trabajo") ----
// Used by the quick search and the service lists. Everything runs in the browser; nothing typed is sent anywhere.
// Leo's scripts (his mind, the finder, the chat: a third of all the code) are not needed to read a page. They load once
// the page has loaded and rests, or at the visitor's first touch or key. leoReady() asks for them now and resolves when
// they have run. A tap on "talk to Leo" or a message sent before that waits for him and is then done.
window.leoReady = (function () {
  var meta = document.querySelector('meta[name="leo-js"]'), got = null, here = false;
  var ready = function () {
    return got || (got = meta ? Promise.all(meta.content.split(' ').map(function (src) {
      return new Promise(function (ok) { var s = document.createElement('script'); s.async = false; s.src = src; s.onload = s.onerror = ok; document.head.append(s); });
    })).then(function () { here = true; }) : Promise.resolve());
  };
  if (!meta) return ready;
  ['pointerdown', 'keydown', 'focusin'].forEach(function (t) { document.addEventListener(t, function () { if (!got) ready(); }, { once: true, capture: true, passive: true }); });
  var rest = function () { if (window.requestIdleCallback) requestIdleCallback(ready, { timeout: 2500 }); else setTimeout(ready, 400); };
  if (document.readyState === 'complete') rest(); else addEventListener('load', rest, { once: true });
  document.addEventListener('click', function (e) {
    if (here || !e.target.closest('[data-leo-talk]')) return;
    e.preventDefault(); ready().then(function () { if (window.LeoTalk) window.LeoTalk.open(); });
  });
  document.addEventListener('submit', function (e) {
    var f = e.target; if (here || !f.closest('[data-leo-chat]')) return;
    e.preventDefault(); e.stopPropagation(); ready().then(function () { if (window.LeoTalk) f.requestSubmit(); });
  }, true);
  return ready;
})();
window.ldFind = (function () {
  const plain = (v) => String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  // Words that carry no meaning on their own
  const STOP = new Set(('a al algo algun alguna alguien ante aqui asi ayuda ayudar como con cual cuando de del desde donde e el ella ellos en entre era es esa ese eso esta estan este esto estoy favor fue ha hace hacer hay hoy la las le les lo los mas me mi mis muy necesito nada ni no nos nuestra nuestro o os otra otro para pero por porque puede puedo que quien quiero se segun ser si sin sobre solo son su sus tambien tan tengo tiene tienen todo tu tus un una uno unas unos usted y ya yo ' +
    'abogado abogada abogados anwalt anwaltin rechtsanwalt lawyer attorney a about an and any are as at be can do does for from get have help how i in is it me my need of on or our please the to want we what with you your').split(' '));
  // Everyday words and the word the catalog uses for the same thing
  const ALSO = {
    botaron: 'despido', boto: 'despido', botado: 'despido', despidieron: 'despido', echaron: 'despido', cancelaron: 'despido', liquidacion: 'prestaciones', liquidaron: 'prestaciones', chiripa: 'trabajo', jefe: 'empleador', patron: 'empleador', fired: 'dismissal',
    esposo: 'conyuge', esposa: 'conyuge', marido: 'conyuge', pareja: 'conyuge', casarme: 'matrimonio', casarnos: 'matrimonio', boda: 'matrimonio', separarme: 'divorcio', separarnos: 'divorcio', separacion: 'divorcio', husband: 'spouse', wife: 'spouse',
    manutencion: 'alimenticia', mantencion: 'alimenticia', nino: 'menor', ninos: 'menores', hijo: 'hijos', hija: 'hijos', muchachos: 'hijos',
    papa: 'padre', mama: 'madre', murio: 'fallecido', fallecio: 'fallecido', muerto: 'fallecido', muerte: 'fallecido', difunto: 'fallecido', heredar: 'herencia', herede: 'herencia', died: 'deceased',
    casa: 'inmueble', apartamento: 'inmueble', apto: 'inmueble', vivienda: 'inmueble', solar: 'terreno', finca: 'terreno', carro: 'vehiculo', yipeta: 'vehiculo', guagua: 'vehiculo', car: 'vehicle', house: 'property', home: 'property',
    deben: 'cobro', debe: 'cobro', deuda: 'cobro', owes: 'debt', preso: 'penal', presa: 'penal', arrestaron: 'penal', carcel: 'penal', policia: 'penal',
    renta: 'alquiler', rentar: 'alquiler', inquilino: 'alquiler', dueno: 'propietario', casero: 'propietario',
    negocio: 'empresa', compania: 'empresa', colmado: 'negocio', papeles: 'documentos', grita: 'acoso', maltrato: 'acoso', abusa: 'acoso',
  };
  // Letters that sound the same in Spanish (b/v, c/s/z, ll/y, silent h) are compared as one
  const sound = (w) => w.replace(/([^c]|^)h/g, '$1').replace(/ll/g, 'y').replace(/v/g, 'b').replace(/z/g, 's').replace(/c([ei])/g, 's$1').replace(/qu([ei])/g, 'k$1').replace(/c/g, 'k').replace(/(.)\1+/g, '$1');
  const lev = (a, b, max) => {
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i]; let low = i;
      for (let j = 1; j <= b.length; j++) { cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (cur[j] < low) low = cur[j]; }
      if (low > max) return false; prev = cur;
    }
    return prev[b.length] <= max;
  };
  // One [word, its sound] for the whole index: the same few thousand words come back in every item
  const pairs = new Map(), pair = (w) => pairs.get(w) || (pairs.set(w, [w, sound(w)]), pairs.get(w));
  const words = (text) => [...new Set(plain(text).split(' ').filter((w) => w.length > 1))].map(pair);
  // How well one typed word matches one word of a page: 1 the same, less for a shared root, a sound-alike or a typo
  const near = (t, st, w, sw) => {
    if (w === t) return 1;
    if (t[0] !== w[0] && st[0] !== sw[0]) return 0;
    if (t.length >= 3 && w.startsWith(t)) return 0.9;
    if (t.length < 4) return 0;
    let p = 0; while (p < t.length && t[p] === w[p]) p++;
    if (p >= 5 || (p >= 4 && p >= Math.min(t.length, w.length) - 1)) return 0.75;
    if (st === sw || (st.length >= 4 && sw.startsWith(st))) return 0.7;
    if (t.length >= 6 && Math.abs(st.length - sw.length) <= 2 && lev(st, sw, t.length >= 8 ? 2 : 1)) return 0.6;
    return 0;
  };
  // A typed word (with its synonyms) is compared once with each word of the index, then remembered (alts.m)
  const best = (alts, list) => {
    const m = alts.m || (alts.m = new Map());
    let b = 0;
    for (const it of list) {
      let v = m.get(it);
      if (v === undefined) { v = 0; alts.forEach(([t, st], k) => { const s = near(t, st, it[0], it[1]) * (k ? 0.85 : 1); if (s > v) v = s; }); m.set(it, v); }
      if (v > b) { b = v; if (b === 1) break; }
    }
    return b;
  };
  const cache = new WeakMap();
  const prep = (x, fields) => { let P = cache.get(x); if (!P) { const f = fields(x); P = { t: words(f.t), b: words(f.t + ' ' + (f.b || '')), h: f.h || [] }; cache.set(x, P); } return P; };
  // warm: splits the items into words a few at a time, so the first letter typed does not wait for the whole list
  const warm = (items, fields, i = 0) => { const till = performance.now() + 8; while (i < items.length && performance.now() < till) prep(items[i++], fields); if (i < items.length) setTimeout(() => warm(items, fields, i), 0); };
  // query: what was typed. items: anything. fields(x) gives { t: title, b: other text, h: phrases that point straight to it }.
  // Returns null when nothing meaningful was typed, else { list: [{ x, sc }], loose } best first; loose means nothing
  // matched every important word and the list holds the closest items instead.
  const rank = (query, items, fields) => {
    const text = ' ' + plain(query) + ' ';
    if (text.length < 4) return null;   // one letter says nothing yet
    const toks = [...new Set(text.trim().split(' ').filter((w) => w && !STOP.has(w) && (w.length > 1 || /\d/.test(w))))]
      .map((t) => [t].concat(Object.prototype.hasOwnProperty.call(ALSO, t) ? ALSO[t].split(' ') : []).map((x) => [x, sound(x)]));
    const out = [];
    let top = 0;
    items.forEach((x) => {
      const P = prep(x, fields);
      const said = P.h.some((p) => text.includes(p.includes(' ') ? ' ' + p : p));
      let sc = said ? 6 : 0, hit = 0, sure = 0;
      toks.forEach((alts) => {
        const inT = best(alts, P.t), inB = inT >= 0.9 ? 0 : best(alts, P.b);
        if (inT || inB) { hit++; sure += Math.max(inT, inB); sc += Math.max(inT * 2, inB); }
      });
      if (!sc) return;
      if (toks.length) sc += (hit / toks.length) * 2;
      top = Math.max(top, hit);
      out.push({ x, sc, hit, said, sure: hit ? sure / hit : 1 });   // sure: 1 the very words, less for a guess
    });
    if (!toks.length && !out.length) return null;
    const need = toks.length <= 2 ? toks.length : Math.ceil(toks.length / 2);
    let list = out.filter((r) => r.said || r.hit >= need), loose = false;
    if (!list.length && top) { list = out.filter((r) => r.hit === top); loose = true; }
    return { list: list.sort((a, b) => b.sc - a.sc), loose };
  };
  // blend(query, found, hits): the list above together with the services Leo's finder (leo-find.js) puts first, for the
  // catalog and the area pages. found is rank()'s answer over { t: name } fields, hits is [{ x, sc, near }].
  // A sentence goes by Leo's finder, which knows how clients tell each story (right service in the first three for 282 of
  // the 321 test messages, 253 by the words alone); a word or two by both, so the plain name still counts.
  const blend = (query, found, hits, nameOf) => {
    if (!hits.length) return found;
    const sentence = plain(query).split(' ').filter((w) => w.length > 2 && !STOP.has(w)).length > 2;
    const near = hits.filter((r) => r.sc >= hits[0].sc * 0.3);
    if (sentence) return hits[0].near >= 0.3 || !found ? { list: near, loose: hits[0].near < 0.3 } : found;
    const top = found && !found.loose && found.list[0];
    // The words themselves point there: they start a word of the service's name, or are one of its everyday phrases
    const sure = top && (top.said || (' ' + plain(nameOf(top.x))).includes(' ' + plain(query)));
    if (!sure && hits[0].near >= 0.3) return { list: near, loose: false };
    if (!top) return found;
    const at = new Map();
    found.list.forEach((r, i) => at.set(r.x, (sure ? 1.5 : 0.33) / (i + 4)));
    near.forEach((r, i) => at.set(r.x, (at.get(r.x) || 0) + 1 / (i + 4)));
    return { list: [...at].sort((a, b) => b[1] - a[1]).map(([x, sc]) => ({ x, sc })), loose: false };
  };
  // forget(x): words were added to x after it was first ranked (the phrases load with the search index)
  return { plain, rank, blend, warm, forget: (x) => cache.delete(x) };
})();

document.addEventListener('DOMContentLoaded', () => {
  // The sign-in link from the email posts itself once (a link scanner that only opens the page never signs in).
  const auto = document.querySelector('form[data-autosubmit]');
  if (auto && !auto.dataset.sent) { auto.dataset.sent = '1'; setTimeout(() => auto.requestSubmit ? auto.requestSubmit() : auto.submit(), 300); }
  // ---- Sound: only a few moments have one (sound.js decides when, sound-kit.js holds the sounds) ----
  const snd = (name) => { if (window.LegalSound) window.LegalSound.play(name); };
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (t.closest('.guide-bird, .next-mascot, .guide-solo, .steps-leo')) return snd('hoot');
    if (t.closest('.btn-xl, .btn-large, .area-tile')) snd('tap');
  });
  document.addEventListener('change', (e) => { if (e.isTrusted && (e.target.type === 'radio' || e.target.type === 'checkbox')) snd('tap'); });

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
    const tone = { invalid: 'error', badfile: 'error', written: 'step' }[key];
    if (tone) snd(tone);
    guide._key = key;
    return true;
  };
  document.querySelectorAll('[data-lia-guide][data-lines]').forEach((guide) => {
    const scope = guide.closest('section') || document;
    const img = guide.querySelector('.guide-bird'), out = guide.querySelector('[data-lia-text]');
    let before = null;
    scope.addEventListener('click', (e) => { if (e.target.closest('.area-tile')) liaLine(guide, 'area'); });
    // Changing the service takes back his "good choice": he goes back to helping them pick
    scope.addEventListener('click', (e) => { if (e.target.closest('[data-pk-change]') && guide._key === 'service') liaLine(guide, 'area'); });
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

  // A burst of confetti from an element. Kept for one moment only: a finished case.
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
  setTimeout(() => { burst(document.querySelector('.celebrate img'), 36); }, 350);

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
    bird.src = '/img/mascota-fiesta.svg';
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
  // The office on the home page follows the visitor's own hour: dawn, day, sunset, night. Leo's lamp stays on.
  const streets = document.querySelectorAll('.c1-office');
  if (streets.length) {
    const phase = () => { const h = new Date().getHours(); return h >= 5 && h < 7 ? 'alba' : h >= 7 && h < 17 ? 'dia' : h >= 17 && h < 19 ? 'tarde' : 'noche'; };
    const set = () => { const p = phase(); streets.forEach((img) => { if (img.dataset.sky !== p) { img.src = `/img/oficina-${p}.svg`; img.dataset.sky = p; } }); };
    set(); setInterval(set, 10 * 60e3);
  }
  if (hero && !calm) {
    let rafS = 0;
    addEventListener('scroll', () => { if (rafS) return; rafS = requestAnimationFrame(() => { rafS = 0; hero.style.setProperty('--sy', Math.min(scrollY, 900) + 'px'); }); }, { passive: true });
  }
  // Leo joins the landscape once its picture is there: he never stands in an empty sky
  const land = document.querySelector('.paisaje'), landPic = land && land.querySelector('picture img');
  if (landPic) { const on = () => land.classList.add('pj-on', 'pj-lands'); land.addEventListener('animationend', (e) => { if (e.animationName === 'pj-posa') land.classList.remove('pj-lands'); }); if (landPic.complete && landPic.naturalWidth) on(); else landPic.addEventListener('load', on, { once: true }); }

  // Cards lean toward the pointer, like objects with depth
  if (!calm && matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.area-tile, .stats a, .tile-filters a, .client-card, .tool-card, .stamps-box, .case-card, .card, .task').forEach((el) => {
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
  // A finished case has its card and its confetti; he no longer also flies across the page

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
    // The Oficina Digital ticks from its own handler (touch only, none with reduced motion): see "Touch and feel" at the end
    if (!document.documentElement.classList.contains('touch-office')) buzz(8);
    if (!b.classList.contains('btn')) return;
    const r = b.getBoundingClientRect(), w = document.createElement('span'), d = document.createElement('i');
    w.className = 'ripple'; d.style.left = (e.clientX - r.left) + 'px'; d.style.top = (e.clientY - r.top) + 'px';
    w.appendChild(d); b.appendChild(w); setTimeout(() => w.remove(), 650);
  }, { passive: true });
  // The seal is pressed onto a signature record as it opens (right after signing, sound.js times it with its sound)
  document.querySelectorAll('[data-seal]').forEach((s) => setTimeout(() => s.classList.add('is-pressed'), window.LegalSound && window.LegalSound.answer ? 1000 : 500));

  // ---- Context: what this visitor was doing, where their clock is, what language their device speaks ----
  // Everything here stays on the device (localStorage); nothing is sent to the server.
  const store = { get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }, del: (k) => { try { localStorage.removeItem(k); } catch (e) { /* private mode */ } } };
  const fresh = (o, days) => o && o.t && Date.now() - o.t < days * 864e5;
  // The services page's own Leo (beside the list), not the "for you" one a chosen profile adds above it
  const guideLive = document.querySelector('.svc-guide [data-lia-guide]') || document.querySelector('[data-lia-guide]');

  // The services page: Leo talks about the service under the pointer, and the last one looked at is remembered
  document.querySelectorAll('[data-svc-say]').forEach((card) => {
    // What the person points at comes before his own chatter: the hint cuts in and keeps him quiet for a while
    const tell = () => { if (!guideLive) return; guideLive._hintAt = Date.now(); guideLive.dispatchEvent(new CustomEvent('lia:hint')); liaSet(guideLive, 'idea', card.dataset.svcSay); };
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

  // A message sent from the previous page: keep its draft if it bounced, clear it only once a page shows it arrived
  // (it is the latest of the client's own messages in the thread, or its reply box is gone from the dashboard)
  try {
    const sent = JSON.parse(sessionStorage.getItem('ld-draft-sent') || 'null');
    if (sent && sent.k) {
      const kept = store.get(sent.k), flat = (s) => String(s || '').replace(/\s+/g, ' ').trim();
      const own = [...document.querySelectorAll('[data-thread] .msg-mine .msg-body')].pop();
      const arrived = (own && flat(own.textContent) === flat(sent.v)) || (/^ld-draft-msg-pd-/.test(sent.k) && location.pathname === '/portal' && !document.querySelector('[data-draft="' + sent.k.slice(9) + '"]'));
      if (!kept || kept.v !== sent.v) sessionStorage.removeItem('ld-draft-sent'); // a newer draft stays
      else if (document.querySelector('.err-page')) { sessionStorage.removeItem('ld-draft-sent'); sessionStorage.setItem('ld-draft-bounced', sent.k); }
      else if (arrived) { sessionStorage.removeItem('ld-draft-sent'); store.del(sent.k); }
    }
  } catch (x) {}
  let bounced = null;
  try { bounced = sessionStorage.getItem('ld-draft-bounced'); } catch (x) {}
  // A half-written case description survives a closed tab for a week, on this device only
  document.querySelectorAll('textarea[data-draft]').forEach((ta) => {
    const key = 'ld-draft-' + ta.dataset.draft, saved = store.get(key); let timer;
    if (!ta.value && fresh(saved, 7) && saved.v) {
      ta.value = saved.v; ta.dispatchEvent(new Event('input', { bubbles: true }));
      liaSet(guideLive, 'ok', ta.dataset.draftSay);
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-ghost btn-small draft-clear'; b.textContent = ta.dataset.draftClear;
      b.addEventListener('click', () => { store.del(key); ta.value = ''; ta.dispatchEvent(new Event('input', { bubbles: true })); b.remove(); ta.focus(); });
      ta.addEventListener('input', () => { if (!ta.value) b.remove(); });   // sent or emptied: nothing left to clear
      ta.after(b);
      // Back from a message that bounced: open its tab and put the cursor in the box
      if (bounced === key) {
        try { sessionStorage.removeItem('ld-draft-bounced'); } catch (x) {}
        const sec = ta.closest('section[id]');
        const open = () => {
          const tab = sec && document.querySelector('.case-jump a[href="#' + sec.id + '"]');
          if (tab && !ta.getClientRects().length) tab.click();
          ta.scrollIntoView({ block: 'center' }); ta.focus({ preventScroll: true });
        };
        if (document.readyState === 'complete') setTimeout(open, 50); else addEventListener('load', () => setTimeout(open, 50));
      }
    }
    const keep = () => { clearTimeout(timer); timer = 0; if (ta.value.trim()) store.set(key, { v: ta.value, t: Date.now() }); else store.del(key); };
    ta.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(keep, 500); });
    // Leaving right after the last letter (a call, another app, a closed tab) keeps that letter too
    const leaving = () => { if (timer) keep(); };
    addEventListener('pagehide', leaving); document.addEventListener('visibilitychange', () => { if (document.hidden) leaving(); });
    // A message draft is done once it has arrived: on submit it is only marked, and the next page clears it,
    // unless that page is the "open too long" error, where the client goes back and finds the text again
    if ('draftSent' in ta.dataset && ta.form) ta.form.addEventListener('submit', () => { clearTimeout(timer); timer = 0; if (!ta.value.trim()) return; store.set(key, { v: ta.value, t: Date.now() }); try { sessionStorage.setItem('ld-draft-sent', JSON.stringify({ k: key, v: ta.value })); } catch (x) {} });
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
    let p = document.getElementById('err-' + li.dataset.field);   // written by the server (partials/field-error.ejs)
    if (!p) {
      if (host.querySelector('.field-error') || (host.nextElementSibling && host.nextElementSibling.classList.contains('field-error'))) return;
      p = document.createElement('p');
      p.className = 'field-error'; p.id = 'err-' + li.dataset.field; p.textContent = li.textContent;
      if (host.classList.contains('check')) host.after(p); else host.appendChild(p);
    }
    host.classList.add('has-error');
    el.setAttribute('aria-invalid', 'true');
    const ids = (el.getAttribute('aria-describedby') || '').split(' ').filter((x) => x && x !== p.id);
    el.setAttribute('aria-describedby', ids.concat(p.id).join(' '));
    // The line in the summary becomes a link that takes the visitor straight to the field
    const go = document.createElement('a');
    go.href = '#' + (el.id || host.id || ''); go.textContent = li.textContent; li.textContent = ''; li.appendChild(go);
    go.addEventListener('click', (e) => {
      e.preventDefault();
      const target = el.type === 'radio' ? (host.querySelector('[data-pk-find]:not([hidden]) input') || el) : el;
      host.scrollIntoView({ block: 'center' }); target.focus({ preventScroll: true });
    });
    const clear = () => { p.remove(); host.classList.remove('has-error'); el.removeAttribute('aria-invalid'); if (ids.length) el.setAttribute('aria-describedby', ids.join(' ')); else el.removeAttribute('aria-describedby'); };
    (el.type === 'radio' ? host : el).addEventListener(el.type === 'radio' || el.type === 'checkbox' ? 'change' : 'input', clear, { once: true });
  });
  const again = document.getElementById('pw-again');   // "type your password again" goes once it is being typed
  if (again) document.getElementById('password').addEventListener('input', () => again.remove(), { once: true });
  const errs = document.querySelector('[data-errors], [data-existing]');
  // "That email already has an account" has its own box with the ways out, not a line in the summary
  const taken = document.querySelector('[data-existing]') && document.getElementById('email');
  if (taken) {
    const host = taken.closest('.field'), p = document.getElementById('err-email');
    host.classList.add('has-error');
    taken.addEventListener('input', () => { if (p) p.remove(); host.classList.remove('has-error'); taken.removeAttribute('aria-invalid'); }, { once: true });
  }
  if (errs) { errs.scrollIntoView({ block: 'center' }); errs.focus({ preventScroll: true }); }

  // Visitors whose clock is not on Santo Domingo time are told both times
  const abroad = document.querySelector('[data-abroad]');
  if (abroad) {
    const loc = ({ en: 'en-US', de: 'de-DE' })[document.documentElement.lang] || 'es-DO', o = { hour: 'numeric', minute: '2-digit' }, now = new Date();
    const rd = new Intl.DateTimeFormat(loc, Object.assign({ timeZone: 'America/Santo_Domingo' }, o)).format(now), mine = new Intl.DateTimeFormat(loc, o).format(now);
    if (rd !== mine) { abroad.querySelector('span').textContent = abroad.dataset.text.replace('{local}', mine).replace('{rd}', rd); abroad.hidden = false; }
  }

  // A device set to English or German is offered that site once
  const devLang = (navigator.language || '').slice(0, 2).toLowerCase();
  const offer = document.querySelector('[data-lang-offer="' + devLang + '"]');
  // One notice at a time: the offer waits while another notice (national day, a call, a plan task) is showing
  if (offer && !store.get('ld-lang-offer') && !document.querySelector('.patria-day, .call-banner, .plan-strip')) {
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
    const x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.textContent = '✕'; x.setAttribute('aria-label', ldT('Cerrar', 'Close', 'Schließen'));
    x.addEventListener('click', () => t.remove()); t.appendChild(x);
    if (t.classList.contains('flash-ok')) setTimeout(() => t.classList.add('is-leaving'), t.querySelector('.flash-now') ? 11000 : 6000);
    t.addEventListener('animationend', (e) => { if (e.animationName === 'toast-out' && t.classList.contains('is-leaving')) t.remove(); });
  });
  // A call by WhatsApp or phone asks for the number; a video call does not
  document.querySelectorAll('[data-phone-for]').forEach((box) => {
    const input = box.querySelector('input'), sync = () => { const m = document.querySelector('input[name="mode"]:checked'); const on = !!m && box.dataset.phoneFor.split(' ').includes(m.value); box.hidden = !on; input.required = on; };
    document.querySelectorAll('input[name="mode"]').forEach((r) => r.addEventListener('change', sync)); sync();
  });

  // The office clock: Santo Domingo time, kept current for clients abroad
  const rdClock = document.querySelector('[data-rd-clock]');
  if (rdClock) {
    const f = new Intl.DateTimeFormat(({ en: 'en-US', de: 'de-DE' })[document.documentElement.lang] || 'es-DO', { timeZone: 'America/Santo_Domingo', hour: 'numeric', minute: '2-digit' });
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
    const min = Number(input.getAttribute('minlength')) || 10;
    input.addEventListener('input', () => {
      const v = input.value, kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^\w\s]/].filter((re) => re.test(v)).length;
      // The site's rule (src/password.js): at least 8 characters with a number or a symbol. The bar never says
      // "Bien" for a password the form will refuse, and the browser's bubble says what is missing.
      const needsMark = v && v.length >= min && !/[\p{N}]|[^\p{L}\p{N}\s]/u.test(v);
      const level = !v ? 0 : v.length < min || needsMark ? 1 : (v.length >= 14 && kinds >= 2) || (v.length >= 12 && kinds >= 3) ? 3 : 2;
      meter.className = 'pw-meter pw-' + level;
      const missing = ldT('Falta un número o un símbolo', 'Add a number or a symbol', 'Es fehlt eine Zahl oder ein Sonderzeichen');
      label.textContent = ['', needsMark ? missing : ldT('Muy corta: faltan ' + (min - v.length), 'Too short: ' + (min - v.length) + ' more', 'Zu kurz: noch ' + (min - v.length) + ' Zeichen'), ldT('Bien', 'Good', 'Gut'), ldT('Fuerte', 'Strong', 'Stark')][level];
      input.setCustomValidity(needsMark ? missing : '');
    });
  });

  // A sent form shows it is working and cannot be sent twice
  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (form.matches('[data-drop], [data-chat-form]')) return;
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
    // data-filter-smart: plain words, typos and everyday phrases count too, and the best matches come first
    const smart = box.hasAttribute('data-filter-smart') && window.ldFind;
    const nameOf = (el) => el.querySelector('strong, h3, dt');
    // How clients describe each service is too long to print in the page; it comes with the quick-search index on first use
    let phrased = false, finder = null, backTo = null;
    const idOf = (el) => { const a = el.querySelector('a[href^="/servicios/"]'); return el.id || (a ? a.getAttribute('href').split('/')[2] : ''); };
    const addPhrases = () => {
      if (phrased || !window.ldIndex) return; phrased = true;
      Promise.all([window.ldIndex(), smart && window.leoReady()]).then(([items]) => {   // Leo's finder and his German glossary come with leoReady
        const by = {}; items.forEach((it) => { if (it.u && (it.p || it.w)) by[it.u.split('#')[1]] = (it.w || '') + ' ' + (it.p || []).join(' '); });
        scope.querySelectorAll('[data-filter-item]').forEach((el) => {
          const id = idOf(el);
          if (by[id]) { el.dataset.keywords = (el.dataset.keywords || '') + ' ' + by[id]; if (window.ldFind) window.ldFind.forget(el); }
        });
        if (smart && window.LeoFind && window.LeoMind) {
          const els = {}; scope.querySelectorAll('[data-filter-item]').forEach((el) => { els[idOf(el)] = el; });
          const mine = items.filter((it) => it.u && it.u.startsWith('/servicios#') && els[it.u.slice(11)]), say = {};
          mine.forEach((it) => { say[it.u.slice(11)] = it.p || []; });
          const built = window.LeoFind.build(mine, say);
          finder = (text) => built.search(window.LeoMind.norm(text), 60).map((r) => ({ x: els[r.id], sc: r.sc, near: r.near }));
        }
        if (box.value.trim()) { box.dispatchEvent(new Event('input')); if (backTo) { backTo(); backTo = null; } }
      }).catch(() => { phrased = false; });
    };
    box.addEventListener('focus', addPhrases);
    // The results of a service search, best first in the page itself, so the keyboard and a screen reader meet them in that
    // order too. In the catalog they leave their areas for one list ([data-cat-results]) with the area's name on each.
    const flat = scope.querySelector('[data-cat-results]'), home = smart ? [...scope.querySelectorAll('[data-filter-item]')].map((el) => [el, el.parentNode]) : [];
    const homeOf = new Map(home), FIRST = 12;
    let moved = false, areaOn = '', allOn = false, ranked = [], words = '';
    const areaOf = new Map(flat ? home.map(([el, ul]) => { const g = ul.closest('[data-filter-group]'); return [el, { id: g.id, name: g.querySelector('h2').firstChild.textContent.trim() }]; }) : []);
    const goHome = () => { if (!moved) return; const lost = new Set(ranked.map((el) => homeOf.get(el))); home.forEach(([el, ul]) => { if (lost.has(ul)) ul.append(el); }); ranked.forEach((el) => { const tag = el.querySelector('.cat-in'); if (tag) tag.remove(); }); if (flat) flat.hidden = true; moved = false; };
    const layResults = (next) => {
      goHome(); if (next) ranked = next; moved = true;
      if (!flat) { ranked.forEach((el) => scope.append(el)); return; }
      const ul = flat.querySelector('ul'), only = flat.querySelector('[data-cat-in]'), more = flat.querySelector('[data-cat-rest]');
      const per = new Map(); ranked.forEach((el) => { const a = areaOf.get(el); per.set(a.id, { name: a.name, n: ((per.get(a.id) || {}).n || 0) + 1 }); });
      if (!per.has(areaOn)) areaOn = '';
      const list = ranked.filter((el) => !areaOn || areaOf.get(el).id === areaOn), cut = allOn || list.length <= FIRST + 2 ? list.length : FIRST;
      ranked.forEach((el) => { el.hidden = true; });
      list.forEach((el, i) => {
        el.hidden = i >= cut; ul.append(el);
        const tag = document.createElement('small'); tag.className = 'cat-in'; tag.textContent = areaOf.get(el).name; el.querySelector('.cat-main').append(tag);
      });
      only.hidden = per.size < 2 || ranked.length < 6;
      const sel = only.querySelector('select'); sel.textContent = '';
      [['', { name: ldT('Todas las áreas', 'All areas', 'Alle Gebiete'), n: ranked.length }], ...[...per].sort((a, b) => b[1].n - a[1].n)].forEach(([id, a]) => sel.append(new Option(a.name + ' (' + a.n + ')', id, false, id === areaOn)));
      more.hidden = cut === list.length; more.textContent = ldT('Ver los ' + list.length + ' resultados', 'See all ' + list.length + ' results', 'Alle ' + list.length + ' Ergebnisse ansehen');
      flat.hidden = !ranked.length;
    };
    // The words stay in this browser's history entry only (never in the address): Back from a service finds the search as it was
    const keep = () => { if (smart) try { history.replaceState(Object.assign({}, history.state, { svcQ: box.value, svcIn: areaOn, svcAll: allOn, svcY: Math.round(scrollY) }), ''); } catch (e) { /* not kept */ } };
    if (flat) {
      flat.querySelector('select').addEventListener('change', (e) => { areaOn = e.target.value; allOn = false; layResults(); keep(); });
      flat.querySelector('[data-cat-rest]').addEventListener('click', () => { const next = flat.querySelector('[data-filter-item][hidden]'); allOn = true; layResults(); keep(); if (next) next.querySelector('a').focus({ preventScroll: true }); });
    }
    const was = smart && history.state;
    if (was && typeof was.svcQ === 'string') {
      box.value = was.svcQ; words = norm(was.svcQ.trim()); areaOn = was.svcIn || ''; allOn = Boolean(was.svcAll);
      if (words) {
        // Back where they were reading: the list comes in two steps (the words, then Leo's finder), so the browser's own guess misses
        const y = was.svcY || 0; let left = false;
        ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach((t) => addEventListener(t, () => { left = true; }, { once: true, passive: true }));
        backTo = () => { if (!left) scrollTo({ top: y, behavior: 'instant' }); };
        setTimeout(() => { box.dispatchEvent(new Event('input')); if (backTo) backTo(); }, 0);
        addEventListener('load', () => setTimeout(() => { if (backTo) backTo(); }, 0), { once: true });
      }
    }
    if (smart) scope.addEventListener('click', (e) => { if (box.value.trim() && e.target.closest('a[href]')) keep(); });
    // Typing: a service search waits for a short pause, so a slow phone never lags behind the keys
    let pause = 0;
    if (smart) box.addEventListener('input', (e) => { clearTimeout(pause); if (e.isTrusted && box.value.trim()) { e.stopImmediatePropagation(); pause = setTimeout(() => box.dispatchEvent(new Event('input')), 140); } });
    box.addEventListener('input', () => {
      addPhrases();
      let q = norm(box.value.trim()), loose = false;
      let shown = 0;
      if (q !== words) { words = q; areaOn = ''; allOn = false; }
      goHome(); keep();
      // "How much is a divorce?" is about the divorce: every service shows its price
      const asked = smart ? box.value.replace(/(^|[^\p{L}])(cu[aá]nto (me |les? )?(cuestan?|costar[ií]a|valen?|sale|cobran?)|(qu[eé] )?(precios?|tarifas?|honorarios) (de|del|tienen?|para)|how much (is|are|does|do|for)|what does|prices? (of|for)|wie ?viel kostet|was kostet|preise? f[uü]r)(?=[^\p{L}]|$)/giu, '$1').trim() : box.value;
      const onlyPrice = smart && q && (!norm(asked).replace(/[^a-z0-9]/g, '') || /^\W*(precios?|costos?|tarifas?|honorarios|prices?|costs?|fees?|preise?|kosten)\W*$/.test(norm(asked)));
      const all = [...scope.querySelectorAll('[data-filter-item]')];
      // German is read through Leo's glossary too, against the English phrasings each service carries: a sentence by the
      // English first, then the German names (99 of 150 German test messages right in the top two, against 23 without);
      // a word or two by both together, so the German names still count (test/fixtures-leo-gold-de.json)
      const fields = (el) => ({ t: nameOf(el) ? nameOf(el).textContent : '', b: el.textContent + ' ' + (el.dataset.keywords || ''), h: el.dataset.h ? el.dataset.h.split('|') : [] });
      const gl = smart && q && document.documentElement.lang === 'de' && window.LeoDE ? window.LeoDE.gloss(asked) : '';
      let found = smart && q && !onlyPrice ? window.ldFind.rank(asked, all, fields) : null;
      if (gl && norm(gl) !== q) {
        if (q.split(' ').length < 3) found = window.ldFind.rank(asked + ' ' + gl, all, fields) || found;
        else { const g = window.ldFind.rank(gl, all, fields); if (g && !g.loose) { const seen = new Set(g.list.map((r) => r.x)); found = { loose: false, list: g.list.concat(found ? found.list.filter((r) => !seen.has(r.x)) : []) }; } }
      }
      if (finder && found) found = window.ldFind.blend(asked, found, finder(gl ? (q.split(' ').length < 3 ? asked + ' ' + gl : gl) : asked), (el) => nameOf(el).textContent);
      const unsaid = smart && q.length > 2 && !found;
      if (smart && q && !found) q = '';   // only small words such as "mi" or "de": show everything, and ask for the matter
      if (found) {
        loose = found.loose;
        const at = new Map(found.list.map((r, i) => [r.x, i]));
        all.forEach((el) => { el.hidden = !at.has(el); });
        shown = at.size;
        layResults(found.list.map((r) => r.x));
      } else {
        scope.querySelectorAll('[data-filter-item]').forEach((el) => { const hit = !q || norm(el.textContent + ' ' + (el.dataset.keywords || '')).includes(q); el.hidden = !hit; if (hit) shown++; });
        // Matches in the name come first; matches found only in the description or keywords follow
        scope.querySelectorAll('[data-filter-item]').forEach((el) => { const name = nameOf(el); el.style.setProperty('order', q && name && !norm(name.textContent).includes(q) ? '1' : '0'); });
      }
      scope.querySelectorAll('[data-check-group], [data-filter-group]').forEach((g) => { g.hidden = !g.querySelector('[data-filter-item]:not([hidden])'); });
      scope.classList.toggle('searching', !!q);
      // Folded groups open while there is a search and go back to how they were
      scope.querySelectorAll('details[data-filter-group]').forEach((d) => { if (q) { if (d.dataset.was === undefined) d.dataset.was = d.open ? '1' : ''; d.open = true; } else if (d.dataset.was !== undefined) { d.open = d.dataset.was === '1'; delete d.dataset.was; } });
      // While searching, the browsing tiles step aside and a count sits right under the box
      document.body.classList.toggle('is-searching', !!q);
      let count = box.closest('label, .field, div').parentNode.querySelector('.filter-count');
      if (!count) { count = document.createElement('p'); count.className = 'filter-count'; count.setAttribute('aria-live', 'polite'); box.closest('label, .field, div').after(count); }
      count.textContent = unsaid ? ldT('Escriba el trámite o lo que le pasó, por ejemplo «divorcio». El precio sale junto a cada servicio.', 'Type the matter or what happened, for example “divorce”. The price is next to each service.', 'Schreiben Sie, worum es geht oder was passiert ist, zum Beispiel „Scheidung“. Der Preis steht bei jeder Leistung.')
        : !q ? '' : shown === 0 ? ldT('Sin resultados. Pruebe con otra palabra.', 'No results. Try another word.', 'Keine Ergebnisse. Versuchen Sie ein anderes Wort.')
        : loose ? ldT('Nada coincide con todas sus palabras. Esto es lo más parecido:', 'Nothing matches every word. These come closest:', 'Nichts passt zu allen Wörtern. Dies kommt am nächsten:')
        : shown === 1 ? ldT('1 resultado', '1 result', '1 Ergebnis') : shown + ldT(' resultados', ' results', ' Ergebnisse');
      // With only near matches, the way to a lawyer shows too
      if (none) none.hidden = !q || (shown > 0 && !loose);
      // An area page looks in its own services only: the same words can go to the whole catalog
      const wide = document.querySelector('[data-search-wide]');
      if (wide) { wide.hidden = !q; const a = wide.querySelector('a'); a.href = '/servicios?q=' + encodeURIComponent(box.value.trim().slice(0, 60)); a.querySelector('b').textContent = box.value.trim().slice(0, 60); }
    });
  });

  // Uploads: tap or drop a file and it sends itself. The file is held in memory until our server says it has it, so a
  // connection that drops asks for one tap ("Intentar de nuevo"), never for the photo again.
  const okExt = /\.(pdf|jpe?g|jfif|png|webp|hei[cf]|docx?|xlsx?)$/i;
  const EXT_OF = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/heic': '.heic', 'image/heif': '.heif', 'application/pdf': '.pdf', 'application/msword': '.doc', 'application/vnd.ms-excel': '.xls',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx' };
  // The whole file, read now: one still in the cloud, or erased by the camera app, is noticed here and not halfway up
  const readFile = (f, how) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r[how](f); });
  // Any photo this browser can open, as a JPEG of up to 3000 pixels. Only where the browser keeps a photo upright.
  const asJpeg = async (blob) => {
    if (!window.CSS || !CSS.supports || !CSS.supports('image-orientation', 'from-image')) return null;
    const im = new Image(), up = new Promise((ok, no) => { im.onload = ok; im.onerror = no; });
    im.src = await readFile(blob, 'readAsDataURL');   // (blob: pictures are outside the page's rules)
    await up;
    const k = Math.min(1, 3000 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
    return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.85));
  };
  let sending = 0;
  addEventListener('beforeunload', (e) => { if (sending) { e.preventDefault(); e.returnValue = ''; } });
  document.querySelectorAll('form[data-drop]').forEach((form) => {
    const input = form.querySelector('input[type=file]');
    const title = form.querySelector('.drop-title');
    const error = form.querySelector('.drop-error');
    const mb = Number(form.dataset.max || 15), max = mb * 1024 * 1024;
    // The form's own list of types decides (a receipt takes a photo or PDF; case documents also Word and Excel)
    const exts = (input.accept || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
    const typeOk = (n) => okExt.test(n) && (!exts.length || /\.(jpe?g|jfif|png|webp|hei[cf])$/i.test(n) || exts.some((x) => n.toLowerCase().endsWith(x)));
    const office = exts.includes('.docx');
    // The client's side: photos may be made lighter and, for documents, several go in one after another
    const path = new URL(form.action, location.href).pathname, client = path.startsWith('/portal/'), many = client && /\/documentos$/.test(path);
    if (client && exts.length) input.accept += ',image/*';   // some Android phones offer the camera only for this
    input.multiple = many;
    const icon = form.querySelector('.drop-icon'), icon0 = icon.textContent, title0 = title.textContent;
    let queue = [], total = 0, xhr = null, watch = 0, offline = false;
    const retry = document.createElement('button');
    retry.type = 'button'; retry.className = 'btn drop-again'; retry.hidden = true;
    retry.textContent = '↻ ' + ldT('Intentar de nuevo', 'Try again', 'Noch einmal versuchen');
    error.after(retry);
    const rest = () => {
      form.classList.remove('busy'); sending = Math.max(0, sending - 1); clearInterval(watch); xhr = null;
      icon.textContent = icon0; title.textContent = title0; input.value = '';
      const bar = form.querySelector('.drop-progress'); if (bar) bar.remove();
    };
    // again: the files stay here and one tap sends them; without it the person chooses another
    const fail = (msg, again) => {
      rest(); if (!again) queue = [];
      error.textContent = msg; error.hidden = false; retry.hidden = !again;
      snd('error');
    };
    const dropped = () => {
      offline = true;
      const left = queue.length > 1 ? ldT('Sus ' + queue.length + ' archivos siguen aquí', 'Your ' + queue.length + ' files are still here', 'Ihre ' + queue.length + ' Dateien sind noch da') : ldT('Su archivo sigue aquí', 'Your file is still here', 'Ihre Datei ist noch da');
      fail(ldT('No hay buena conexión y todavía no llegó. ', 'The connection is poor and it has not arrived yet. ', 'Die Verbindung ist schlecht, es ist noch nicht angekommen. ') + left + ldT(': no cierre esta página. Cuando vuelva el internet, toque «Intentar de nuevo».', ': do not close this page. When the internet is back, tap “Try again”.', ': Schließen Sie diese Seite nicht. Wenn das Internet wieder da ist, tippen Sie auf „Noch einmal versuchen“.'), true);
    };
    // Send with a progress bar; the server answers with the page to open next (its message waits there)
    const upload = () => {
      const f = queue[0], last = queue.length === 1, n = total - queue.length + 1;
      offline = false;
      icon.textContent = '⏳';
      const name = f.name.length > 40 ? f.name.slice(0, 30) + '…' + f.name.slice(-8) : f.name;
      title.textContent = ldT('Subiendo ', 'Uploading ', 'Wird hochgeladen: ') + (total > 1 ? n + ldT(' de ', ' of ', ' von ') + total + ': ' : '') + name;
      let bar = form.querySelector('.drop-progress');
      if (!bar) {
        bar = document.createElement('span');
        bar.className = 'drop-progress'; bar.setAttribute('aria-hidden', 'true');
        bar.innerHTML = '<progress max="100" value="0"></progress><small>0%</small>';
        title.parentNode.appendChild(bar);
      }
      bar.firstChild.value = 0; bar.lastChild.textContent = '0%';
      const data = new FormData();
      form.querySelectorAll('input:not([type=file]), select, textarea').forEach((i) => { if (i.name && !i.disabled && (!/^(checkbox|radio)$/.test(i.type) || i.checked)) data.append(i.name, i.value); });
      if (!last) data.append('espera', '1');   // more to come: answered with a plain "received"
      else if (total > 1) data.append('varios', String(total));
      data.append('file', f.blob, f.name);
      const x = xhr = new XMLHttpRequest();
      x.open('POST', form.action);
      x.setRequestHeader('X-Upload', '1');
      // A line that is open but moves nothing for a minute is as good as cut (a phone may wait for ever)
      let moved = Date.now();
      clearInterval(watch);
      watch = setInterval(() => { if (xhr === x && Date.now() - moved > 60000) { x.onabort = dropped; x.abort(); } }, 5000);
      x.upload.addEventListener('progress', (e) => {
        moved = Date.now();
        if (!e.lengthComputable) return;
        const pct = Math.min(100, Math.round((e.loaded / e.total) * 100));
        bar.firstChild.value = pct; bar.lastChild.textContent = pct + '%';
        if (pct === 100 && last) title.textContent = ldT('Guardándolo de forma segura…', 'Saving it safely…', 'Wird sicher gespeichert…');
      });
      x.addEventListener('load', async () => {
        let re = {};
        try { re = JSON.parse(x.responseText) || {}; } catch { /* not our answer */ }
        const ok = x.status >= 200 && x.status < 300, to = re.to;
        if (ok && !last && re.ok) { f.sent(); queue.shift(); return upload(); }
        if (ok && to) {
          clearInterval(watch);
          await Promise.race([f.sent(), new Promise((go) => setTimeout(go, 500))]);
          sending = 0;
          if (window.LegalSound) window.LegalSound.next();
          const u = new URL(to, location.href);
          // Uploaded from the documents list: come back to it, at the next missing document
          if (form.closest('#documentos') && u.pathname === location.pathname && u.hash === '#expediente') u.hash = '#doc-next';
          if (u.pathname + u.search === location.pathname + location.search) { history.scrollRestoration = 'manual'; history.replaceState(null, '', u.href); location.reload(); }
          else location.assign(u.href);
          return;
        }
        if (x.status === 403) return fail(ldT('La página llevaba mucho tiempo abierta y el archivo no se guardó. Recargue la página e inténtelo de nuevo.', 'The page had been open for a long time, so the file was not saved. Reload the page and try again.', 'Die Seite war lange geöffnet, daher wurde die Datei nicht gespeichert. Laden Sie die Seite neu und versuchen Sie es noch einmal.'));
        fail(client
          ? ldT('El archivo no se guardó. Toque «Intentar de nuevo»; si se repite, escríbanos por mensaje.', 'The file was not saved. Tap “Try again”; if it happens again, send us a message.', 'Die Datei wurde nicht gespeichert. Tippen Sie auf „Noch einmal versuchen“; falls es wieder passiert, schreiben Sie uns eine Nachricht.')
          : ldT('El archivo no se guardó. Inténtelo de nuevo.', 'The file was not saved. Please try again.', 'Die Datei wurde nicht gespeichert. Bitte versuchen Sie es noch einmal.'), true);
      });
      x.addEventListener('error', dropped);
      x.send(data);
    };
    const begin = () => { error.hidden = retry.hidden = true; if (!form.classList.contains('busy')) { sending++; form.classList.add('busy'); } };
    retry.addEventListener('click', () => { if (!queue.length || form.classList.contains('busy')) return; begin(); title.focus(); upload(); });
    // Back online with a file still here: it goes by itself
    addEventListener('online', () => { if (offline && queue.length && !retry.hidden) retry.click(); });
    // One chosen file, ready to send: read, named, and a photo made lighter when that helps it arrive.
    // An error with .say is told to the person.
    const no = (say) => Object.assign(new Error(say), { say });
    const ready = async (f) => {
      let name = f.name || 'foto';
      if (!/\.[a-z0-9]{2,5}$/i.test(name) && EXT_OF[f.type]) name += EXT_OF[f.type];   // Android can hand over a photo with no ending
      // Every phone photo is called "image.jpg": it takes the name of the paper it is for, or the day
      if (client && /^(image|photo|foto)?[\d _-]*\.\w+$/i.test(name)) {
        const what = form.closest('.md-need, .req'), label = what && what.querySelector('h3, .md-t strong, strong');
        const base = label && label.textContent.replace(/[—–].*$/, '').replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 60);
        name = (base || 'foto-' + new Date().toISOString().slice(0, 10)) + (total > 1 ? '-' + (queue.length + 1) : '') + /\.\w+$/.exec(name)[0].toLowerCase();
      }
      const photo = /^image\//.test(f.type) || /\.(jpe?g|jfif|png|webp|hei[cf]|gif|bmp|avif|tiff?)$/i.test(name);
      const q = '«' + name + '»: ';
      const bad = () => no((total > 1 ? q : '') + ldT('ese tipo de archivo no se acepta aquí. Use una foto o un PDF' + (office ? ', o un Word o Excel.' : '.'), 'that file type is not accepted here. Use a photo or a PDF' + (office ? ', or a Word or Excel file.' : '.'), 'Dieser Dateityp wird hier nicht angenommen. Verwenden Sie ein Foto oder ein PDF' + (office ? ' oder eine Word- oder Excel-Datei.' : '.')));
      if (!typeOk(name) && !(client && photo)) throw bad();
      let blob;
      try { blob = f.size > 60 * 1024 * 1024 ? f : new Blob([await readFile(f, 'readAsArrayBuffer')], { type: f.type }); } catch { blob = null; }
      if (!blob || !blob.size) throw no((total > 1 ? q : '') + ldT('no pudimos abrir ese archivo. Si está en la nube (Drive, iCloud), descárguelo primero a su teléfono y elíjalo de nuevo.', 'we could not open that file. If it is in the cloud (Drive, iCloud), download it to your phone first and choose it again.', 'Wir konnten diese Datei nicht öffnen. Wenn sie in der Cloud liegt (Drive, iCloud), laden Sie sie zuerst auf Ihr Handy und wählen Sie sie erneut.'));
      const send = { name, blob, sent: () => form.dispatchEvent(new CustomEvent('drop:sent', { detail: { name, wait: (p) => { send.wait = p; } } })) && send.wait };
      if (client && photo) {
        // A paper of the list goes lighter from 2.5 MB. Any other photo may be proof: it goes untouched, with its date, if it fits.
        const listed = form.querySelector('[name=slot]') || !many, odd = !/\.(jpe?g|jfif|png|webp)$/i.test(name);
        if (odd || blob.size > (listed ? 2.5 * 1024 * 1024 : max)) {
          let j = null; try { j = await asJpeg(blob); } catch { /* not a photo this browser opens: it goes as it is */ }
          if (j && (odd || j.size < blob.size)) { send.blob = j; send.name = name.replace(/\.[a-z0-9]{2,5}$/i, '') + '.jpg'; }
        }
        if (!typeOk(send.name)) throw bad();
      }
      if (send.blob.size > max) throw no((total > 1 ? q : '') + (photo
        ? ldT('esa foto pasa de ' + mb + ' MB. Tómela otra vez con la cámara, desde esta página.', 'that photo is over ' + mb + ' MB. Take it again with the camera, from this page.', 'Dieses Foto ist größer als ' + mb + ' MB. Nehmen Sie es noch einmal mit der Kamera auf, direkt von dieser Seite.')
        : ldT('ese archivo pasa de ' + mb + ' MB. Súbalo en dos partes, o tome fotos de las páginas.', 'that file is over ' + mb + ' MB. Upload it in two parts, or take photos of the pages.', 'Diese Datei ist größer als ' + mb + ' MB. Laden Sie sie in zwei Teilen hoch oder fotografieren Sie die Seiten.')));
      return send;
    };
    const send = async (files) => {
      files = Array.from(files || []); if (!many) files = files.slice(0, 1);
      if (!files.length || form.classList.contains('busy')) return;
      const guide = (form.closest('.panel') || document).querySelector('[data-lia-guide]');
      // Sharing with a client is announced by email, so the lawyer confirms the file first
      if (form.dataset.confirmUpload && !window.confirm(form.dataset.confirmUpload.replace('{f}', files[0].name))) { input.value = ''; return; }
      queue = []; total = files.length; begin();
      icon.textContent = '⏳'; title.textContent = ldT('Preparando…', 'Getting it ready…', 'Wird vorbereitet…');
      try {
        for (const f of files) queue.push(await ready(f));
      } catch (e) {
        const msg = e.say || ldT('No pudimos abrir ese archivo. Elija otro.', 'We could not open that file. Choose another.', 'Wir konnten diese Datei nicht öffnen. Wählen Sie eine andere.');
        rest(); queue = [];
        error.textContent = total > 1 ? msg + ldT(' No se subió ninguno: elija los demás otra vez.', ' None was uploaded: choose the others again.', ' Es wurde keine hochgeladen: Wählen Sie die anderen erneut.') : msg[0].toUpperCase() + msg.slice(1);
        error.hidden = false; if (!liaLine(guide, 'badfile')) snd('error');
        return;
      }
      liaLine(guide, 'uploading', queue[0].name);
      upload();
    };
    title.tabIndex = -1;
    input.addEventListener('change', () => send(input.files));
    // While one goes up the keyboard cannot open the box again (the mouse already cannot)
    input.addEventListener('click', (e) => { if (form.classList.contains('busy')) e.preventDefault(); });
    ['dragenter', 'dragover'].forEach((t) => form.addEventListener(t, (e) => { e.preventDefault(); form.classList.add('over'); const g = (form.closest('.panel') || document).querySelector('[data-lia-guide]'); if (g && g._key !== 'over') liaLine(g, 'over'); }));
    ['dragleave', 'drop'].forEach((t) => form.addEventListener(t, (e) => { e.preventDefault(); form.classList.remove('over'); }));
    form.addEventListener('drop', (e) => { if (e.dataTransfer) send(e.dataTransfer.files); });
  });

  // A link to share (Recomendar): one tap selects all of it
  document.querySelectorAll('input[data-select-all]').forEach((i) => i.addEventListener('focus', () => i.select()));

  // Copy buttons for bank details
  if (navigator.clipboard) document.querySelectorAll('.copy').forEach((b) => {
    b.hidden = false;
    const label = b.textContent;
    b.addEventListener('click', () => navigator.clipboard.writeText(b.dataset.copy).then(() => {
      b.textContent = b.dataset.done; b.classList.add('copied'); snd('step');
      setTimeout(() => { b.textContent = label; b.classList.remove('copied'); }, 1800);
    }));
  });

  // Cards fade in a little before they scroll into view. Headings never do: whoever scrolls must find the titles there
  const items = document.querySelectorAll('.grid-4 > *, .steps > li, .tpl-grid > *, .service');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches && items.length < 400) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px 160px 0px' });
    // The first report on each item says where it is without forcing a layout: only those below the screen fade in later
    const first = new IntersectionObserver((entries) => entries.forEach((e) => {
      first.unobserve(e.target);
      if (!e.isIntersecting && e.boundingClientRect.top > innerHeight) { e.target.classList.add('reveal'); io.observe(e.target); }
    }));
    items.forEach((el) => first.observe(el));
  }

  // Mobile menu
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open'); document.body.classList.toggle('nav-on', open);
      toggle.setAttribute('aria-expanded', String(open));
    });
    const shut = (focus) => { if (!nav.classList.contains('open')) return; nav.classList.remove('open'); document.body.classList.remove('nav-on'); toggle.setAttribute('aria-expanded', 'false'); if (focus) toggle.focus(); };
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(true); });
    document.addEventListener('click', (e) => { if (!nav.contains(e.target) && !toggle.contains(e.target)) shut(false); });
    // Tab past its last link: the menu closes instead of staying open over the page the focus is now in
    nav.addEventListener('focusout', (e) => { if (e.relatedTarget && !nav.contains(e.relatedTarget) && !toggle.contains(e.relatedTarget)) shut(false); });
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
      if (g && scroll) g.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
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
      out.textContent = out.dataset.full && box.value.length >= box.maxLength ? '✋ ' + out.dataset.full : n >= min ? '✅ ' + out.dataset.ok : '✍️ ' + out.dataset.short;
      out.classList.toggle('cheer-ok', n >= min);
      box.classList.toggle('is-enough', n >= min);   // its ring turns from red to green (style.css)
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
      if (done === fields.length && !box.classList.contains('form-progress-done') && box._seen) { snd('step'); }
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
  document.querySelectorAll('input[type=password]').forEach((input) => {
    const wrap = document.createElement('div'); wrap.className = 'pw-wrap';
    input.parentNode.insertBefore(wrap, input); wrap.appendChild(input);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pw-toggle';
    const set = (shown) => { input.type = shown ? 'text' : 'password'; b.textContent = shown ? '🙈' : '👁️'; b.setAttribute('aria-label', shown ? ldT('Ocultar contraseña', 'Hide password', 'Passwort verbergen') : ldT('Mostrar contraseña', 'Show password', 'Passwort anzeigen')); b.setAttribute('aria-pressed', String(shown)); };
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
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && lia.open) { lia.open = false; document.body.classList.remove('ux10-typing'); lia.querySelector('summary').focus(); } });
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
        d.querySelector('h2').hidden = true;
      });
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.day === date)));
    };
    tabs.hidden = false;
    buttons.forEach((b) => b.addEventListener('click', () => show(b.dataset.day)));
    if (buttons[0]) show(buttons[0].dataset.day);
  }

  // Booking: add the visitor's own local time when it differs from Santo Domingo
  const DR_OFFSET_MIN = 240; // UTC-4, no daylight saving
  const localFmt = new Intl.DateTimeFormat({ es: 'es-DO', en: 'en-US', de: 'de-DE' }[document.documentElement.lang] || 'es-DO', { hour: 'numeric', minute: '2-digit' }); // the same clock as the server's times (src/i18n.js locales)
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
  const fullFmt = new Intl.DateTimeFormat({ es: 'es-DO', en: 'en-US', de: 'de-DE' }[document.documentElement.lang] || 'es-DO', { dateStyle: 'medium', timeStyle: 'short' });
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
    } catch (_) { out.value = ''; wrap.classList.remove('is-scanning'); status.textContent = form.dataset.failed; }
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
    const loc = ({ en: 'en-US', de: 'de-DE' })[document.documentElement.lang] || 'es-DO';
    const t = d.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' });
    const dn = d.toLocaleDateString(loc, { weekday: 'long' });
    const msg = h >= 20 || h < 5 ? chip.dataset.night.replace('{t}', t) : h < 8 ? chip.dataset.early.replace('{t}', t) : day === 0 || day === 6 ? chip.dataset.weekend.replace('{d}', dn) : null;
    if (msg) { chip.lastChild.textContent = msg; chip.classList.add('is-live'); }
  }

  let idx = null;
  window.ldIndex = () => idx || (idx = fetch('/buscar.json', { credentials: 'same-origin' }).then((r) => { if (!r.ok) throw 0; return r.json(); }));

  // Quick search: one box for services, tools, guides, templates, legal terms and, from their own list
  // (/buscar.json?parte=leyes, read when the box opens), the laws, the answered questions and the official figures
  const btn = document.querySelector('[data-find]');
  if (btn && window.HTMLDialogElement) {
    const T = btn.dataset; let items = null, lib = [], rows = [], at = -1, missT = 0;
    const dlg = el('dialog', 'find');
    const head = el('div', 'find-head');
    const face = el('img'); face.src = '/img/mascota-lupa.svg'; face.alt = ''; face.width = 56; face.height = 56;
    const input = el('input'); input.type = 'search'; input.placeholder = T.findPh; input.setAttribute('aria-label', T.findTitle); input.autocomplete = 'off';
    const close = el('button', 'find-x', '×'); close.type = 'button'; close.setAttribute('aria-label', T.findClose);
    head.append(face, input, close);
    const list = el('div', 'find-list'); list.setAttribute('role', 'listbox');
    const foot = el('p', 'find-foot', T.findHint);
    dlg.append(head, list, foot); document.body.appendChild(dlg);
    const pics = {}, tpl = document.querySelector('[data-find-icons]');
    if (tpl) ['⚖️', '🧮', '📖', '📄', '🔤', '➡️', '📚', '❓', '📊'].forEach((e, n) => { pics[e] = tpl.content.children[n]; });
    const row = (it, n) => {
      const a = el('a', 'find-row'); a.href = it.u; a.setAttribute('role', 'option'); if (!still) a.style.animationDelay = Math.min(n, 8) * 28 + 'ms';
      const ic = el('span', 'find-ic'), pic = pics[it.i] && pics[it.i].firstElementChild; ic.append(pic ? pic.cloneNode(true) : it.i); ic.setAttribute('aria-hidden', 'true');
      const tx = el('span', 'find-tx'); const small = el('small'); if (it.k) small.append(el('span', 'find-k', it.k + ' · ')); small.append(it.s); tx.append(el('strong', '', it.t), small);
      a.append(ic, tx); if (it.k) a.append(el('span', 'find-kind', it.k));
      // Which result was opened for these words (only the words and the page; Despacho → Estadísticas)
      a.addEventListener('click', () => { if (input.value.trim()) fetch('/buscar/hecha?q=' + encodeURIComponent(input.value) + '&to=' + encodeURIComponent(it.u), { credentials: 'omit', keepalive: true }).catch(() => {}); });
      return a;
    };
    // After a pause, the words and how many results they found are counted (nothing else)
    let doneT = 0;
    const noteSearch = (n) => { clearTimeout(doneT); const said = input.value; doneT = setTimeout(() => { if (input.value === said && dlg.open && said.trim()) fetch('/buscar/hecha?q=' + encodeURIComponent(said) + '&n=' + n, { credentials: 'omit' }).catch(() => {}); }, 1800); };
    const mark = (i) => { rows.forEach((r, n) => r.classList.toggle('on', n === i)); at = i; if (rows[i]) rows[i].scrollIntoView({ block: 'nearest' }); };
    const ofItem = (it) => ({ t: it.t, b: it.s + ' ' + (it.w || '') + ' ' + (it.p || []).join(' '), h: it.h }), ofLib = (it) => ({ t: it.t, b: it.s + ' ' + (it.k || '') + ' ' + (it.w || ''), h: it.h });
    const draw = () => {
      const q = plain(input.value).split(/\s+/).filter(Boolean);
      list.textContent = ''; rows = [];
      if (!items) return;
      let found;
      // Plain words, typos and everyday phrases ("me botaron del trabajo") count; services win a tie
      const res = q.length ? window.ldFind.rank(input.value, items, ofItem) : null;
      if (!res) {
        // Nothing typed yet: start from what this visitor looked at or said about themselves
        const last = lsGet('ld-last-service'), prof = (T.findProf || '').split(',').filter(Boolean);
        const pickSvc = (id) => items.find((x) => x.u === '/servicios#' + id);
        const lastIt = last && pickSvc(last.id);
        if (lastIt) { list.append(el('p', 'find-group', T.findLast)); const r = row(lastIt, 0); list.append(r); rows.push(r); }
        const saved = (lsGet('ld-saved') || []).map((x) => pickSvc(x.id)).filter((x) => x && x !== lastIt);
        if (saved.length) { list.append(el('p', 'find-group', T.findSaved)); saved.slice(0, 4).forEach((it, n) => { const r = row(it, n); list.append(r); rows.push(r); }); }
        list.append(el('p', 'find-group', T.findSug));
        found = prof.map(pickSvc).filter(Boolean).filter((x) => x !== lastIt).concat(items.filter((x) => ['/empezar', '/portal/consulta', '/herramientas/prestaciones-laborales'].includes(x.u)), lib.filter((x) => ['/respuestas', '/cifras'].includes(x.u)));
      } else {
        // The library's words for the same thing: at most three questions and three laws or figures, each under its name.
        // They go first only when they answer better than any service or tool ("salario mínimo", "ley 16-92").
        const hit = lib.length ? window.ldFind.rank(input.value, lib, ofLib) : null;
        const near = hit && !hit.loose ? hit.list.filter((r) => r.said || r.sure >= 0.8) : [], qs = near.filter((r) => r.x.g === 'r').slice(0, 3);
        const books0 = near.filter((r) => r.x.g !== 'r'), ls = (books0.some((r) => r.said) ? books0.filter((r) => r.said) : books0).slice(0, 3);   // a law's number asks for that law
        const main = res.list.map((r) => ({ x: r.x, sc: r.sc + (r.x.u.startsWith('/servicios#') ? 0.4 : 0) })).sort((a, b) => b.sc - a.sc).slice(0, near.length ? 10 : 12);
        const put = (its, title) => { if (!its.length) return; if (title) list.append(el('p', 'find-group', title)); its.forEach((x) => { const r = row(x.x, rows.length); list.append(r); rows.push(r); }); };
        const top = (g) => (g.length ? g[0].sc : 0);
        const books = [[qs, ldT('Preguntas respondidas', 'Answered questions', 'Beantwortete Fragen')], [ls, ldT('Leyes y cifras', 'Laws and figures', 'Gesetze und Zahlen')]].sort((a, b) => top(b[0]) - top(a[0]));
        const inLaws = () => {   // the words themselves, in the text of every law
          const a = el('a', 'find-row find-more'), ic = el('span', 'find-ic'), pic = pics['📚'] && pics['📚'].firstElementChild; a.href = '/leyes?q=' + encodeURIComponent(input.value.trim()); a.setAttribute('role', 'option');
          ic.append(pic ? pic.cloneNode(true) : '📚'); ic.setAttribute('aria-hidden', 'true');
          const tx = el('span', 'find-tx'); tx.append(el('strong', '', ldT('Buscar «', 'Search the laws for “', '„') + input.value.trim() + ldT('» en las leyes', '”', '“ in den Gesetzen suchen')));
          a.append(ic, tx); list.append(a); rows.push(a);
        };
        const total = near.length ? main.length + qs.length + ls.length : main.length;
        noteSearch(total);
        if (!main.length || (res.loose && !near.length)) {
          if (near.length) { books.forEach(([g, name]) => put(g, name)); inLaws(); mark(0); return; }
          put(main, main.length ? T.findLoose : '');
          // Nothing (or only something close): the way to a person is always here, in plain words
          const none = el('div', 'find-none' + (main.length ? ' find-none-after' : '')); const im = el('img'); im.src = '/img/mascota-idea.svg'; im.alt = ''; im.width = 72; im.height = 72;
          const a = el('a', 'btn', T.findStart); a.href = '/empezar?servicio=otro';
          const c = el('a', 'find-consult', T.findConsult); c.href = '/portal/consulta';
          none.append(im, el('p', '', T.findNone), el('p', 'find-none-sub', T.findNoneSub), a, c);
          // After a pause, the words (nothing else) are noted so the firm learns what is missing
          clearTimeout(missT); const said = input.value; missT = setTimeout(() => { if (input.value === said && dlg.open) fetch('/buscar/falta?q=' + encodeURIComponent(said), { credentials: 'omit' }).catch(() => {}); }, 1800);
          list.append(none); rows.push(a, c); mark(main.length ? 0 : -1);
          return;
        }
        const first = near.length ? books.filter(([g]) => res.loose || top(g) > main[0].sc) : [], cut = near.length ? 4 : 12;
        first.forEach(([g, name]) => put(g, name));
        put(main.slice(0, cut), first.length ? (res.loose ? T.findLoose : ldT('Servicios y herramientas', 'Services and tools', 'Leistungen und Werkzeuge')) : '');
        books.filter((b) => !first.includes(b)).forEach(([g, name]) => put(g, name));
        if (!res.loose) put(main.slice(cut), ldT('Más resultados', 'More results', 'Weitere Ergebnisse'));
        inLaws(); mark(0);
        return;
      }
      found.forEach((it, n) => { const r = row(it, n); list.append(r); rows.push(r); });
      mark(-1);
    };
    const open = (said) => {
      if (dlg.open) return;
      dlg.showModal(); input.value = said || ''; input.focus();
      if (items) return draw();
      list.append(el('p', 'find-load', '…'));
      window.ldIndex().then((j) => { items = j; draw(); window.ldFind.warm(items, ofItem); if (!lib.length) fetch('/buscar.json?parte=leyes', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : [])).then((l) => { lib = l; window.ldFind.warm(lib, ofLib); if (dlg.open && at < 1) draw(); }).catch(() => {}); }).catch(() => { location.href = btn.href; });
    };
    btn.addEventListener('click', (e) => { e.preventDefault(); open(); });
    // The search box of the page that was not found (views/error.ejs) looks through the whole site here
    document.querySelectorAll('[data-find-form]').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); open(f.elements.q.value); }));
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
  // (checked once the page is idle, so measuring its height does not hold up the first paint)
  (window.requestIdleCallback || ((f) => setTimeout(f, 200)))(() => {
  if (document.documentElement.scrollHeight > innerHeight * 3 && !document.querySelector('form.form')) {
    const bar = el('i', 'read-prog'); bar.setAttribute('aria-hidden', 'true'); document.querySelector('.site-header').appendChild(bar);
    let tick = false;
    const set = () => { tick = false; const max = document.documentElement.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')'; };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(set); } }, { passive: true }); set();
  }
  });
})();

// ---------- Legal terms explained in place, saved services, and a service suggested from what is typed ----------
(function () {
  const snd = (name) => { if (window.LegalSound) window.LegalSound.play(name); };
  const plain = (v) => String(v || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const ls = { get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} } };

  // Saved services stay on this device only
  const saved = () => ls.get('ld-saved') || [];
  const savedAtStart = new Set(saved().map((x) => x.id));   // read once: the catalog has over 600 of these buttons
  document.querySelectorAll('[data-save]').forEach((b) => {
    const paint = () => { const on = saved().some((x) => x.id === b.dataset.save); b.setAttribute('aria-pressed', String(on)); b.querySelector('b').textContent = on ? b.dataset.on : b.dataset.off; };
    if (savedAtStart.has(b.dataset.save)) paint();   // the server sends the others as not saved
    b.addEventListener('click', () => {
      const cur = saved(), on = cur.some((x) => x.id === b.dataset.save);
      ls.set('ld-saved', on ? cur.filter((x) => x.id !== b.dataset.save) : [{ id: b.dataset.save, name: b.dataset.name }].concat(cur).slice(0, 12));
      paint(); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
      if (!on) snd('step');
      // Say where it went: the saved row is often far above the button tapped.
      const rowNow = document.querySelector('[data-saved-row]');
      if (!on && rowNow && rowNow.getBoundingClientRect().bottom < 0) {
        document.querySelectorAll('.ux10-note.save-note').forEach((n) => n.remove());
        const note = el('p', 'ux10-note save-note', ldT('Guardado. Lo encuentra arriba, en «Sus guardados».', 'Saved. You will find it at the top, under “Your saved services”.', 'Gemerkt. Sie finden es oben unter „Ihre gemerkten Leistungen“.'));
        note.setAttribute('role', 'status'); document.body.appendChild(note); setTimeout(() => note.remove(), 4000);
      }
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
    // perf: the search index is large; fetch it once the page has loaded and the browser is idle, so it never
    // competes with the page's own CSS, fonts and images on a slow connection.
    new Promise((ok) => {
      const idle = () => (window.requestIdleCallback ? requestIdleCallback(ok, { timeout: 3000 }) : setTimeout(ok, 300));
      if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
    }).then(() => fetch('/glosario.json', { credentials: 'same-origin' }).then((r) => { if (!r.ok) throw 0; return r.json(); })).then((items) => {
      const terms = items.filter((x) => x.t.length > 4).sort((a, b) => b.t.length - a.t.length);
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
        snd('step');
      });
      no.addEventListener('click', () => { dismissed = true; box.hidden = true; });
    };
    // The search index loads only once someone types here with no service chosen (it is the page's heaviest file)
    let asked = false;
    const load = () => { if (asked || radios.some((r) => r.checked)) return; asked = true; window.ldIndex().then((items) => { svc = items.filter((x) => x.u.startsWith('/servicios#') && x.h); think(); }).catch(() => {}); };
    ta.addEventListener('input', () => { load(); clearTimeout(timer); timer = setTimeout(think, 600); });
    radios.forEach((r) => r.addEventListener('change', () => { if (!dismissed) box.hidden = true; }));
  }
})();

// ---------- Despacho: a box that is needed once a choice is made (the new client's first case) ----------
document.querySelectorAll('[data-needed-with]').forEach((box) => {
  const pick = document.getElementById(box.dataset.neededWith);
  if (!pick) return;
  const set = () => { box.required = Boolean(pick.value); };
  pick.addEventListener('change', set); set();
});

// ---------- Despacho: private notes typed and not saved: ask before leaving ----------
document.querySelectorAll('form[data-ask-unsaved]').forEach((form) => {
  let sending = false;
  form.addEventListener('submit', () => { sending = true; setTimeout(() => { sending = false; }, 1500); });
  addEventListener('beforeunload', (e) => {
    if (sending || ![...form.querySelectorAll('textarea')].some((t) => t.value !== t.defaultValue)) return;
    e.preventDefault(); e.returnValue = '';
  });
});

// ---------- Despacho: the Mensajes count stays current while the office is open ----------
(function () {
  const link = document.querySelector('a[data-pulse]');
  if (!link || !window.fetch) return;
  const url = link.dataset.pulse, sr = link.dataset.pulseSr || '';
  const base = document.title.replace(/^\(\d+\) /, '');
  const paint = (n) => {
    // The menu's link and the phone's bottom bar only: other links to Mensajes on a page carry their own words
    document.querySelectorAll('.site-header a[href="/admin/mensajes"], .tabbar a[href="/admin/mensajes"]').forEach((a) => {
      let dot = a.querySelector('.dot-count');
      if (!n) { if (dot) dot.remove(); return; }
      if (!dot) { dot = document.createElement('span'); dot.className = 'dot-count' + (a === link ? ' dot-inline' : ''); if (a === link) a.append(' '); a.append(dot); }
      dot.textContent = n; const s2 = document.createElement('span'); s2.className = 'sr-only'; s2.textContent = ' ' + sr; dot.append(s2);
    });
    document.title = (n ? '(' + n + ') ' : '') + base;
  };
  const tick = () => {
    if (document.hidden) return;
    fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' } })
      .then((r) => (r.ok && /json/.test(r.headers.get('content-type') || '') ? r.json() : null))
      .then((j) => { if (j && typeof j.inbox === 'number') paint(j.inbox); })
      .catch(() => {});
  };
  const shown = link.querySelector('.dot-count'); if (shown) paint(parseInt(shown.textContent, 10) || 0);
  setInterval(tick, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
})();

// ---------- Live conversation on the case page ----------
(function () {
  const snd = (name) => { if (window.LegalSound) window.LegalSound.play(name); };
  const list = document.querySelector('[data-thread]');
  if (!list || !window.fetch) return;
  const form = list.parentNode.querySelector('form'), box = form && form.querySelector('textarea'), send = form && form.querySelector('button[type=submit]');
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  let last = Number(list.dataset.last) || 0, rev = null, busy = null, pill = null, wait = 12000, held = null;
  const live = el('p', 'live-dot'); live.append(el('i'), document.createTextNode(list.dataset.live)); list.before(live);
  const seen = () => { const r = list.getBoundingClientRect(); return r.bottom > 80 && r.bottom < innerHeight + 40; };
  const add = (m) => {
    if (m.id <= last) return; last = m.id;
    const empty = list.parentNode.querySelector('.empty'); if (empty) empty.remove();
    const li = el('li', 'msg msg-new' + (m.mine ? ' msg-mine' : '')); li.dataset.id = m.id;
    const meta = el('p', 'msg-meta'); meta.append(el('strong', '', m.who), document.createTextNode(' · ' + m.when));
    if (m.voice) {
      const vp = el('p', 'msg-voice'), au = document.createElement('audio');
      au.controls = true; au.preload = 'none'; au.src = m.voice; au.setAttribute('aria-label', (list.dataset.voiceLabel || '') + ' · ' + m.who);
      vp.append(el('span', 'msg-voice-t', '🎤 ' + (list.dataset.voiceLabel || '') + ' · ' + String(m.body).replace(/^🎤\s*/, '')), au);
      li.append(meta, vp);
    } else li.append(meta, el('p', 'msg-body', m.body));
    if (m.leo) { const lp = el('p', 'msg-leo'); lp.append(el('strong', '', '🦉 Leo: '), document.createTextNode(m.leo)); li.append(lp); }
    list.appendChild(li);
    if (!m.mine) {
      snd('arrive');
      if (!seen() && !pill) { pill = el('button', 'new-pill', '💬 ' + list.dataset.new + ' ↓'); pill.type = 'button'; document.body.appendChild(pill); pill.addEventListener('click', () => { li.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); pill.remove(); pill = null; }); }
    }
  };
  // Read receipt under the latest message of this side: ✓ sent, ✓✓ seen by the other side.
  const receipt = (r) => {
    if (!r || !list.dataset.seenYes) return;
    const li = list.querySelector('li[data-id="' + r.id + '"]'); if (!li) return;
    const words = r.seen ? list.dataset.seenYes + (r.when ? ' · ' + r.when : '') : list.dataset.seenNo;
    list.querySelectorAll('[data-msg-seen]').forEach((x) => { if (x.parentNode !== li) x.remove(); });
    let p = li.querySelector('[data-msg-seen]');
    if (!p) { p = el('p', 'msg-seen'); p.setAttribute('data-msg-seen', ''); li.append(p); }
    if (p.dataset.words === words) return;
    const mark = el('span', '', r.seen ? '✓✓' : '✓'); mark.setAttribute('aria-hidden', 'true');
    p.textContent = ''; p.append(mark, document.createTextNode(' ' + words)); p.dataset.words = words; p.classList.toggle('is-seen', !!r.seen);
  };
  const news = () => {
    if (document.querySelector('.case-news')) return;
    const p = el('p', 'case-news'); const a = el('a', 'btn btn-small', list.dataset.reload); a.href = location.pathname;
    p.append(document.createTextNode('🔔 ' + list.dataset.changed + ' '), a);
    (document.querySelector('.next') || document.getElementById('expediente') || list.parentNode).before(p);   // it stays under the header while scrolling (style.css)
    snd('arrive');
  };
  // A request that hangs on a bad connection counts as failed, so the page can say so and try again
  const timed = (url, opt, ms) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); return fetch(url, Object.assign({ signal: c.signal }, opt)).finally(() => clearTimeout(t)); };
  const poll = () => {
    if (busy) return busy;
    if (document.hidden) return Promise.resolve();
    busy = timed(list.dataset.thread + '?after=' + last, { credentials: 'same-origin', headers: { Accept: 'application/json' } }, 20000)
      .then((r) => { if (!r.ok || !/json/.test(r.headers.get('content-type') || '')) throw 0; return r.json(); })
      .then((j) => { j.messages.forEach(add); receipt(j.seen); if (rev !== null && j.rev !== rev) news(); rev = j.rev; live.classList.remove('off'); wait = 12000; if (held) setTimeout(held.again, 0); })
      .catch(() => { live.classList.add('off'); wait = Math.min(wait * 2, 120000); if (held) { clearTimeout(held.timer); held.timer = setTimeout(poll, 15000); } })
      .then(() => { busy = null; });
    return busy;
  };
  const fresh = () => (busy || Promise.resolve()).then(poll);   // a check already under way may have left before our message
  const loop = () => setTimeout(() => poll().then(loop), wait);
  poll().then(loop);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });
  addEventListener('online', poll);
  list.addEventListener('ld:check', fresh);   // a voice note was sent (below)
  addEventListener('scroll', () => { if (pill && seen()) { pill.remove(); pill = null; } }, { passive: true });

  // Sending keeps the reader on the page. A message that could not go stays in the box and goes by itself once the
  // connection is back (unless the person changes it); its key makes a repeated send one message. Once the session
  // ended, the text waits for the sign-in. An error page of ours (a form open too long) is shown the ordinary way.
  if (form && box && send) {
    const inbox = !!form.querySelector('input[name="back"][value="mensajes"]');
    const keyIn = el('input'); keyIn.type = 'hidden'; keyIn.name = 'key'; form.append(keyIn);
    const tryId = 'ld-msg-try-' + box.dataset.draft, label = send.textContent;
    const newKey = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
    const keyFor = (v) => {   // the same text tried again keeps its key, also after a reload
      let t = null; try { t = JSON.parse(sessionStorage.getItem(tryId) || 'null'); } catch (x) {}
      if (!t || t.v !== v) t = { v, k: newKey() };
      try { sessionStorage.setItem(tryId, JSON.stringify(t)); } catch (x) {}
      return t.k;
    };
    const unsent = () => { try { sessionStorage.removeItem('ld-draft-sent'); } catch (x) {} };
    const ready = () => { send.disabled = false; send.textContent = label; send.classList.remove('is-busy'); form._sent = false; };   // the next one can go at once
    const unhold = () => { if (!held) return; clearTimeout(held.timer); held.note.remove(); held = null; };
    const hold = (v) => {
      unsent();
      if (!held) {
        const note = el('p', 'msg-held', list.dataset.offline); note.setAttribute('role', 'alert'); form.querySelector('.msg-send').before(note);
        held = { v, note, tries: 0, again: () => { if (held && !send.disabled && box.value === held.v && held.tries <= 6 && !document.hidden) form.requestSubmit(); } };
      }
      clearTimeout(held.timer); held.timer = setTimeout(poll, Math.min(5000 * 2 ** held.tries, 60000)); held.tries++;
    };
    box.addEventListener('input', () => { if (held && box.value !== held.v) unhold(); });
    form.addEventListener('submit', (e) => {
      if (e.defaultPrevented || !box.value.trim()) return;
      const v = box.value; keyIn.value = keyFor(v);
      // From the Despacho inbox the page reloads, so the list of who is waiting updates too.
      if (inbox) { if (navigator.onLine === false) { e.preventDefault(); setTimeout(() => { ready(); hold(v); }, 0); } return; }
      e.preventDefault();
      const body = new URLSearchParams(new FormData(form)), hadFocus = document.activeElement === send;
      send.disabled = true; send.textContent = list.dataset.sending;
      const back = () => { ready(); if (hadFocus && (document.activeElement === document.body || !document.activeElement)) send.focus({ preventScroll: true }); };
      timed(form.action, { method: 'POST', body, credentials: 'same-origin' }, 30000)
        .then((r) => {
          if (r.redirected && new URL(r.url).pathname === '/ingresar') {
            unsent(); try { sessionStorage.setItem('ld-draft-bounced', 'ld-draft-' + box.dataset.draft); } catch (x) {}
            location.assign('/ingresar?next=' + encodeURIComponent(location.pathname + location.search + '#mensajes'));
            return new Promise(() => {});
          }
          if (!r.ok) throw r;
          unhold(); try { sessionStorage.removeItem(tryId); } catch (x) {}
          // What was typed while the message was on its way is the next message: it stays
          box.value = box.value.startsWith(v) ? box.value.slice(v.length).trimStart() : box.value;
          box.dispatchEvent(new Event('input', { bubbles: true })); return fresh();
        })
        .then(() => { back(); const mine = list.lastElementChild; if (mine) mine.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' }); snd('sent'); })
        .catch((why) => {
          back();
          if (why && why.status && why.status < 500) return form.submit();
          hold(v);
        });
    });
    // Enter with Ctrl or ⌘ sends
    box.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); form.requestSubmit(); } });
  }
})();


/* ===== Merged UX layers (one section per review area) ===== */

/* --- UX layer 1 --- */
try {
// UX agent 1: the first-time visitor's path (intake picker, sign-in, register, forgot, reset)
(function () {
  'use strict';
  var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  var session = {
    get: function (k) { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* private mode */ } },
  };
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Intake: finding one service among a few hundred ----------
  // Without this script the picker is a plain list of radio buttons by area. With it: a search that ranks,
  // areas that open one at a time, and a summary of the choice that folds the list away.
  (function picker() {
    var pk = document.querySelector('[data-pk]');
    if (!pk) return;
    var q = function (sel) { return pk.querySelector(sel); };
    var body = q('[data-pk-body]'), chosen = q('[data-pk-chosen]'), find = q('[data-pk-find]'), input = q('[data-pk-input]');
    var clear = q('[data-pk-clear]'), status = q('[data-pk-status]'), tiles = q('[data-pk-tiles]'), results = q('[data-pk-results]');
    var list = q('[data-pk-list]'), more = q('[data-pk-more]'), none = q('[data-pk-none]'), other = q('.pk-other'), quick = q('[data-pk-quick]');
    if (!body || !chosen || !find || !input || !tiles || !results || !list || !other) return;
    var groups = [].slice.call(pk.querySelectorAll('.pk-group'));
    var radios = [].slice.call(pk.querySelectorAll('input[name="service"]'));
    var form = pk.closest('form');
    var T = pk.dataset;
    var STOP = {}; 'de del la las el los un una unos unas y o a en con por para que mi mis su sus me se lo le al es quiero necesito tengo como hacer the an of to for my i in on and or need want how do with'.split(' ').forEach(function (w) { STOP[w] = 1; });

    var items = [];
    groups.forEach(function (g) {
      [].slice.call(g.querySelectorAll('.pk-card')).forEach(function (label, i) {
        var r = label.querySelector('input');
        items.push({ r: r, label: label, home: g.querySelector('.svc-cards'), i: i, name: norm(r.dataset.name), sum: norm(r.dataset.sum), kw: '', hints: (label.dataset.hints || '').split('|').filter(Boolean) });
      });
    });

    // The line under a name (its area and what it is) shows only among search results: made the first time it is one
    var withSub = function (it) {
      if (it.sub) return; it.sub = el('small', 'pk-sub');
      it.sub.appendChild(el('b', '', it.r.dataset.areaName)); it.sub.appendChild(document.createTextNode(it.r.dataset.sum ? ' · ' + it.r.dataset.sum : ''));
      it.label.querySelector('span').appendChild(it.sub);
    };

    // The clients' phrases per service come with the quick-search index the first time the search is used
    var phrased = false;
    var addPhrases = function () {
      if (phrased || !window.ldIndex) return; phrased = true;
      window.ldIndex().then(function (all) {
        var by = {}; all.forEach(function (it) { if (it.u && (it.p || it.w)) by[it.u.split('#')[1]] = (it.w || '') + ' ' + (it.p || []).join(' '); });
        items.forEach(function (it) { if (by[it.r.value]) it.kw += ' ' + norm(by[it.r.value]); });
        if (input.value.trim()) input.dispatchEvent(new Event('input'));
      }).catch(function () { phrased = false; });
    };

    // A polite announcement that survives the list being folded away
    var live = el('p', 'sr-only'); live.setAttribute('role', 'status'); pk.appendChild(live);
    var say = function (t) { live.textContent = ''; setTimeout(function () { live.textContent = t; }, 60); };

    var mode = 'browse', openArea = '', showAll = false, lastArrow = 0;
    var checked = function () { return radios.filter(function (r) { return r.checked; })[0] || null; };
    var syncValidity = function () { input.setCustomValidity(checked() ? '' : T.tNeed); };
    var goTo = function (node) { if (node && node.scrollIntoView) node.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); };

    var sendHome = function () {
      // Cards borrowed by the results list go back to their area, in catalog order
      items.forEach(function (it) { if (it.label.parentNode !== it.home) it.moved = true; });
      groups.forEach(function (g) {
        var home = g.querySelector('.svc-cards');
        if (!items.some(function (it) { return it.home === home && it.moved; })) return;
        items.filter(function (it) { return it.home === home; }).forEach(function (it) { home.appendChild(it.label); it.moved = false; });
      });
    };

    var setMode = function (m, area) {
      mode = m; openArea = m === 'area' ? area : '';
      if (m !== 'search') sendHome();
      pk.dataset.mode = m;
      tiles.hidden = m !== 'browse';
      results.hidden = m !== 'search';
      if (quick) quick.hidden = m !== 'browse';
      groups.forEach(function (g) {
        var on = m === 'area' && g.dataset.area === area;
        g.classList.toggle('is-open', on);
        var back = g.querySelector('[data-pk-back]'); if (back) back.hidden = !on;
      });
      if (m === 'search') results.after(other); else find.after(other);
      if (m !== 'search') status.textContent = '';
    };

    var score = function (it, tokens, whole) {
      var total = 0, hint = false;
      for (var h = 0; h < it.hints.length; h++) {
        var w = it.hints[h];
        if (whole.indexOf(w) > -1 || (whole.length >= 4 && w.indexOf(whole) === 0) || (tokens.length > 1 && tokens.every(function (x) { return x.length > 3 && w.indexOf(x) > -1; }))) { hint = true; break; }
      }
      for (var t = 0; t < tokens.length; t++) {
        var tok = tokens[t], alt = tok.length > 4 && /s$/.test(tok) ? tok.replace(/e?s$/, '') : tok, best = 0;
        [tok, alt].forEach(function (x) {
          var at = it.name.indexOf(x);
          if (at > -1) best = Math.max(best, at === 0 || /[^a-z0-9]/.test(it.name.charAt(at - 1)) ? 30 : 20);
          else if (it.sum.indexOf(x) > -1) best = Math.max(best, 8);
          else if (it.kw.indexOf(x) > -1) best = Math.max(best, 2);
        });
        if (!best && !hint) return 0;
        total += best;
      }
      return total / tokens.length + (hint ? 60 : 0);
    };

    var search = function () {
      var raw = input.value.trim(), whole = norm(raw).replace(/[^a-z0-9ñ]+/g, ' ').trim();
      clear.hidden = !raw;
      if (!whole) { if (mode === 'search') setMode('browse'); return; }
      var tokens = whole.split(' ').filter(function (w) { return !STOP[w] && w.length > 1; });
      if (!tokens.length) tokens = whole.split(' ');
      var hits = items.map(function (it) { return { it: it, sc: score(it, tokens, whole) }; }).filter(function (x) { return x.sc > 0; })
        .sort(function (a, b) { return b.sc - a.sc; });
      // Close matches first; loose ones (found only in an area's general words) wait behind "show more"
      var strong = hits.filter(function (x) { return x.sc >= 20; });
      var first = (strong.length ? strong : hits).slice(0, 6);
      var shown = showAll ? hits.slice(0, 40) : first;
      setMode('search');
      sendHome();
      shown.forEach(function (x) { withSub(x.it); list.appendChild(x.it.label); });
      var rest = Math.min(hits.length, 40) - shown.length;
      more.hidden = rest <= 0; if (rest > 0) more.textContent = T.tMore.replace('{n}', rest);
      none.hidden = hits.length > 0;
      if (!hits.length) none.querySelector('[data-pk-none-text]').textContent = T.tNone.replace('{q}', raw);
      status.textContent = !hits.length ? '' : hits.length === 1 ? T.tOne : T.tResults.replace('{n}', hits.length);
      if (!hits.length) say(T.tNone.replace('{q}', raw));
    };

    var fold = function (focus) {
      var r = checked(); if (!r) return;
      q('[data-pk-name]').textContent = r.dataset.name;
      q('[data-pk-price]').textContent = r.dataset.price || '';
      var time = q('[data-pk-time]'); time.textContent = r.dataset.time ? ldT('Tiempo estimado: ', 'Estimated time: ', 'Geschätzte Dauer: ') + r.dataset.time.replace(/^⏱\s*/, '') : ''; time.hidden = !r.dataset.time;
      var sum = q('[data-pk-sum]'); sum.textContent = r.dataset.sum || ''; sum.hidden = !r.dataset.sum;
      chosen.hidden = false; body.hidden = true; pk.classList.add('is-chosen');
      syncValidity();
      // The sign-in detour comes back to this same service
      document.querySelectorAll('a[data-pk-signin]').forEach(function (a) {
        try { var u = new URL(a.href); u.searchParams.set('next', '/empezar?servicio=' + r.value); a.href = u.pathname + u.search; } catch (e) { /* keep the link as it is */ }
      });
      if (r.value !== 'otro') {
        var seen = (store.get('ld-ux1-recent') || []).filter(function (x) { return x && x.id !== r.value; });
        seen.unshift({ id: r.value, t: Date.now() }); store.set('ld-ux1-recent', seen.slice(0, 4));
      }
      if (focus) {
        say(T.tPicked.replace('{s}', r.dataset.name));
        chosen.classList.remove('pk-pop'); void chosen.offsetWidth; chosen.classList.add('pk-pop');
        chosen.focus({ preventScroll: true }); goTo(pk);
      }
    };

    var unfold = function () {
      chosen.hidden = true; body.hidden = false; pk.classList.remove('is-chosen');
      input.value = ''; clear.hidden = true; showAll = false; sendHome();
      var r = checked(), g = r && r.closest('.pk-group');
      if (g) { setMode('area', g.dataset.area); r.focus(); }
      else { setMode('browse'); input.focus(); }
    };

    var pick = function (id, focus) {
      var r = radios.filter(function (x) { return x.value === id; })[0]; if (!r) return;
      r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true }));
      fold(focus);
    };

    // ---- wiring ----
    radios.forEach(function (r) { r.required = false; });
    pk.classList.add('pk-js');
    find.hidden = false;

    var timer = 0;
    input.addEventListener('focus', addPhrases);
    input.addEventListener('input', function () { addPhrases(); showAll = false; syncValidity(); clearTimeout(timer); timer = setTimeout(search, 90); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && input.value) { e.preventDefault(); input.value = ''; search(); return; }
      if (e.key !== 'Enter' && e.key !== 'ArrowDown') return;
      if (e.key === 'Enter') e.preventDefault(); // never send the whole form from the search box
      clearTimeout(timer); search();
      var target = mode === 'search' ? (list.querySelector('input') || none.querySelector('button')) : null;
      if (target) { e.preventDefault(); target.focus(); }
    });
    clear.addEventListener('click', function () { input.value = ''; search(); input.focus(); });
    more.addEventListener('click', function () {
      var n = list.children.length; showAll = true; search();
      var next = list.children[n]; if (next) next.querySelector('input').focus();
    });

    pk.addEventListener('keydown', function (e) {
      if (!e.target.matches || !e.target.matches('input[name="service"]')) return;
      if (/^Arrow/.test(e.key)) lastArrow = Date.now();
      if (e.key === 'Enter') { e.preventDefault(); if (!e.target.checked) { e.target.checked = true; e.target.dispatchEvent(new Event('change', { bubbles: true })); } fold(true); }
    });
    pk.addEventListener('click', function (e) {
      var t = e.target;
      if (t.matches('input[name="service"]')) {
        // Arrow keys move the selection one by one without folding the list; a tap, click, Space or Enter confirms
        if (Date.now() - lastArrow > 150) fold(true);
        return;
      }
      var b = t.closest('button'); if (!b || !pk.contains(b)) return;
      if (b.matches('.pk-tile')) {
        setMode('area', b.dataset.area);
        var g = groups.filter(function (x) { return x.dataset.area === b.dataset.area; })[0], h = g && g.querySelector('.pk-h');
        if (h) { say(T.tIn.replace('{n}', g.querySelectorAll('.pk-card').length).replace('{a}', h.textContent.trim())); h.focus({ preventScroll: true }); goTo(g); }
      } else if (b.hasAttribute('data-pk-back')) {
        var was = openArea; input.value = ''; clear.hidden = true; setMode('browse');
        var tile = was && tiles.querySelector('.pk-tile[data-area="' + was + '"]');
        if (tile) tile.focus({ preventScroll: true }); else input.focus({ preventScroll: true });
        goTo(pk);
      } else if (b.dataset.pkPick) {
        pick(b.dataset.pkPick, true);
      } else if (b.dataset.pkQ) {
        input.value = b.dataset.pkQ; showAll = false; search();
        var firstHit = list.querySelector('input'); if (firstHit) firstHit.focus({ preventScroll: true });
        goTo(pk);
      } else if (b.hasAttribute('data-pk-change')) {
        // a page that came with one service chosen carries only that card: fetch the page with all of them
        if (pk.dataset.pkLite) { location.href = pk.dataset.pkLite; return; }
        unfold(); goTo(pk);
      }
    });
    // A choice made elsewhere (Leo's proposal under the description, a remembered service) folds the list too
    pk.addEventListener('change', function (e) {
      if (!e.target.matches('input[name="service"]')) return;
      syncValidity();
      if (!pk.contains(document.activeElement) || body.hidden) fold(false);
    });
    // Leaving the list by keyboard with something selected folds it
    body.addEventListener('focusout', function (e) {
      if (!checked() || body.hidden) return;
      var to = e.relatedTarget; if (to && !pk.contains(to)) fold(false);
    });

    // Seen before on this device (never sent to the server)
    var recentBox = q('[data-pk-recent]');
    if (recentBox) {
      var ids = (store.get('ld-ux1-recent') || []).filter(function (x) { return x && x.t && Date.now() - x.t < 30 * 864e5; }).map(function (x) { return x.id; });
      var lastSvc = store.get('ld-last-service'); if (lastSvc && lastSvc.id && Date.now() - lastSvc.t < 14 * 864e5 && ids.indexOf(lastSvc.id) < 0) ids.unshift(lastSvc.id);
      var known = ids.map(function (id) { return radios.filter(function (r) { return r.value === id && id !== 'otro'; })[0]; }).filter(Boolean).slice(0, 3);
      if (known.length) {
        recentBox.appendChild(el('span', 'pk-quick-k', T.tRecent + ':'));
        known.forEach(function (r) { var b = el('button', 'chip pk-chip', r.dataset.name); b.type = 'button'; b.dataset.pkPick = r.value; recentBox.appendChild(document.createTextNode(' ')); recentBox.appendChild(b); });
        recentBox.hidden = false;
      }
    }

    setMode('browse');
    if (checked()) fold(false);
    else if (pk.dataset.open) setMode('area', pk.dataset.open);
    syncValidity();
    if (form) form.addEventListener('submit', function () { syncValidity(); }, true);
  })();

  // ---------- Account forms: sign in, register, forgot, reset, and the account step of intake ----------
  (function account() {
    var forms = [].slice.call(document.querySelectorAll('form[action="/empezar"], form[action="/registro"], form[action="/ingresar"], form[action="/recuperar"], form[action^="/restablecer/"], form[action="/bienvenida"]'));
    if (!forms.length && !document.querySelector('[data-ux1-sent]')) return;

    forms.forEach(function (form) {
      var pw = form.querySelector('input[name="password"]');
      if (pw) {
        // Caps Lock is the usual reason a correct password is refused
        var caps = el('p', 'ux1-caps', ldT('Las mayúsculas están activadas (Bloq Mayús).', 'Caps Lock is on.', 'Die Feststelltaste ist aktiviert.'));
        caps.hidden = true; caps.setAttribute('role', 'status');
        var hostField = pw.closest('.field') || pw.parentNode; hostField.appendChild(caps);
        var check = function (e) { if (e.getModifierState) caps.hidden = !e.getModifierState('CapsLock'); };
        pw.addEventListener('keydown', check); pw.addEventListener('keyup', check);
        pw.addEventListener('blur', function () { caps.hidden = true; });
        // After an error the password box comes back empty: say so instead of leaving it to be discovered
        if (!document.querySelector('#pw-again, #err-password') && document.querySelector('[data-errors]') && !pw.value && pw.autocomplete === 'new-password') {
          var again = el('p', 'ux1-again', ldT('Por seguridad no conservamos la contraseña: escríbala de nuevo.', 'For your security we did not keep the password: please type it again.', 'Zu Ihrer Sicherheit haben wir das Passwort nicht gespeichert: Bitte geben Sie es erneut ein.'));
          again.id = 'ux1-again'; hostField.appendChild(again);
          pw.setAttribute('aria-describedby', ((pw.getAttribute('aria-describedby') || '') + ' ux1-again').trim());
          pw.addEventListener('input', function () { again.remove(); }, { once: true });
        }
      }
      // The email typed at sign-in follows the visitor to "forgot my password" and back
      var email = form.querySelector('input[name="email"]');
      if (email && /^\/(ingresar|recuperar)$/.test(form.getAttribute('action'))) {
        if (!email.value && session.get('ld-ux1-email')) email.value = session.get('ld-ux1-email');
        var keep = function () { if (email.value.trim()) session.set('ld-ux1-email', email.value.trim()); };
        email.addEventListener('change', keep); form.addEventListener('submit', keep);
        document.querySelectorAll('a[href="/recuperar"], a[href^="/ingresar"]').forEach(function (a) { a.addEventListener('click', keep); });
      }
    });

    // "We sent a link": name the address, so a typo is noticed right away
    var sent = document.querySelector('[data-ux1-sent]'), addr = session.get('ld-ux1-email');
    if (sent && addr) { sent.querySelector('strong').textContent = addr; sent.hidden = false; }
  })();
})();
} catch (e) { if (window.console) console.error("ux layer 1", e); }

/* --- UX layer 2 --- */
try {
// UX agent 2: the client's home in the Digital Office (/portal)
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
} catch (e) { if (window.console) console.error("ux layer 2", e); }

/* --- UX layer 3 --- */
try {
// UX agent 3: message thread on the case pages
(function () {
  var list = document.querySelector('[data-thread]');
  if (!list) return;

  // A long conversation scrolls inside its own box and opens on the newest message, so the reply box stays close.
  var LONG = 7, hint = null;
  var nearEnd = function () { return list.scrollHeight - list.scrollTop - list.clientHeight < 140; };
  var toEnd = function () { list.scrollTop = list.scrollHeight; };
  var fit = function (stick) {
    if (list.children.length < LONG) return;
    var first = !list.classList.contains('thread-long');
    list.classList.add('thread-long'); list.tabIndex = 0;   // the keyboard can scroll it
    if (first && list.dataset.ux3Earlier) {
      hint = document.createElement('p'); hint.className = 'thread-hint'; hint.textContent = list.dataset.ux3Earlier;
      list.before(hint);
    }
    if (first || stick) toEnd();
  };
  fit(true);
  if (window.MutationObserver) {
    var wasNear = true;
    list.addEventListener('scroll', function () { wasNear = nearEnd(); }, { passive: true });
    new MutationObserver(function () { var mine = list.lastElementChild && list.lastElementChild.classList.contains('msg-mine'); fit(wasNear || mine); }).observe(list, { childList: true });
  }

  // Count down only when the limit is near
  var box = document.querySelector('#msg-body[data-ux3-count]'), out = document.getElementById('msg-count');
  if (box && out) {
    var max = Number(box.getAttribute('maxlength')) || 5000;
    box.addEventListener('input', function () {
      var left = max - box.value.length;
      out.hidden = left > 500;
      out.classList.toggle('is-low', left <= 50);
      if (left <= 500) out.textContent = box.dataset.ux3Count.replace('{n}', left);
    });
  }
})();
} catch (e) { if (window.console) console.error("ux layer 3", e); }

/* --- UX layer 4 --- */
try {
// UX agent 4: booking, signing, signature record, public verifier
(function () {
  'use strict';
  const lang = (document.documentElement.lang === 'es' ? 'es' : document.documentElement.lang);
  const DR_OFFSET_MIN = 240; // Santo Domingo is UTC-4 all year
  const DR_TZ = 'America/Santo_Domingo';
  const zoneName = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) { return ''; } };
  const zoneCity = () => zoneName().split('/').pop().replace(/_/g, ' ');
  const dayFmts = {};   // one formatter per zone: making a new one for each date is slow
  const dayKey = (d, tz) => (dayFmts[tz || ''] || (dayFmts[tz || ''] = new Intl.DateTimeFormat('en-CA', tz ? { timeZone: tz } : {}))).format(d);
  const loc = { es: 'es-DO', en: 'en-US', de: 'de-DE' }[lang] || lang;   // the same clock as the server's times: never 3:00 p. m. above 15:00
  const timeFmt = new Intl.DateTimeFormat(loc, { hour: 'numeric', minute: '2-digit' });
  const fullFmt = new Intl.DateTimeFormat(loc, { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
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
    // The payment page: the consultation and the deadline in the visitor's own time
    document.querySelectorAll('[data-mine-time]').forEach((el) => {
      const d = new Date(el.dataset.mineTime);
      if (isNaN(d) || !away(d)) return;
      el.querySelector('strong').textContent = fullFmt.format(d) + (el.tagName === 'P' && zoneCity() ? ' (' + zoneCity() + ')' : '');
      el.hidden = false;
    });
    if (!form) return;
    // Signing in from here keeps the time, the way to meet and the topic
    const signin = form.querySelector('[data-book-signin]');
    if (signin) form.addEventListener('focusout', () => {
      const v = (n) => { const x = form.querySelector('[name="' + n + '"]:checked') || form.querySelector('textarea[name="' + n + '"]'); return x ? x.value.trim() : ''; };
      const q = [['hora', v('slot')], ['modo', v('mode')], ['idioma', v('lang')], ['tema', v('topic')]].filter((x) => x[1]).map((x) => x[0] + '=' + encodeURIComponent(x[1])).join('&');
      signin.href = '/ingresar?next=' + encodeURIComponent('/portal/consulta' + (q ? '?' + q : ''));
    });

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
      // two pieces that never break inside: "vie 1:00 a. m." and, on the next line when it does not fit, "su hora"
      [(other ? new Intl.DateTimeFormat(lang, { weekday: 'short' }).format(d) + ' ' : '') + timeFmt.format(d), tz ? tz.dataset.mine : ''].forEach((t, i) => {
        const s = document.createElement('bdi'); s.className = 'ux4-bit'; s.textContent = t;
        if (i) el.append(' '); el.append(s);
      });
    });
    if (tz && first) {
      const diff = DR_OFFSET_MIN - first.getTimezoneOffset(); // minutes the visitor is ahead of Santo Domingo
      if (diff === 0) tz.textContent = tz.textContent.trim() + ' ' + tz.dataset.same;
      else {
        const abs = Math.abs(diff), h = Math.floor(abs / 60), m = abs % 60;
        const dur = (h ? h + ' ' + (h === 1 ? ldT('hora', 'hour', 'Stunde') : ldT('horas', 'hours', 'Stunden')) : '') + (m ? (h ? ' ' : '') + m + ' min' : '');
        tz.textContent = (diff > 0 ? tz.dataset.ahead : tz.dataset.behind).replace('{d}', dur).replace('{z}', zoneCity() || '?');
        tz.classList.add('is-away');
      }
    }

    // 2. Fewer day buttons at once: the first six, the rest one tap away
    const tabs = document.getElementById('day-tabs');
    const buttons = tabs ? [...tabs.querySelectorAll('.day-tab')] : [];
    const days = [...form.querySelectorAll('.day')];
    const showDay = (date) => {
      days.forEach((d) => { d.hidden = d.dataset.day !== date; const h = d.querySelector('h2'); if (h) h.hidden = true; });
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
      const pre = form.querySelector('input[name="slot"]:checked');
      const preDay = pre && pre.closest('.day');
      if (preDay) { const b = buttons.find((x) => x.dataset.day === preDay.dataset.day); if (b && b.hidden) revealAll(); showDay(preDay.dataset.day); }
      else if (buttons[0]) showDay(buttons[0].dataset.day);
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
    paint();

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
      if (!f.dataset.confirm) f.dataset.confirm = ldT('¿Cancelar esta consulta? El horario quedará libre para otros clientes.', 'Cancel this consultation? The time will be offered to other clients.', 'Diese Beratung absagen? Der Termin wird dann für andere Mandanten frei.');
      const a = document.createElement('a');
      a.className = 'ux4-change'; a.href = '/portal/consulta?cambiar=' + id;
      a.textContent = ldT('Cambiar día u hora', 'Change day or time', 'Tag oder Uhrzeit ändern');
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
} catch (e) { if (window.console) console.error("ux layer 4", e); }

/* --- UX layer 5 --- */
try {
// UX agent 5: lawyer overview lists (cases, clients). Search as you type and instant filters; without this
// script the same form works with its buttons.
(function () {
  var form = document.querySelector('[data-ux5-form]');
  var results = document.querySelector('[data-ux5-results]');
  if (!form || !results || !window.fetch || !window.DOMParser) return;
  document.documentElement.classList.add('ux5-js');

  var more = form.querySelector('[data-ux5-more]');
  if (more && window.matchMedia('(min-width: 900px)').matches) more.open = true;

  var seq = 0, timer = null;
  function urlFor() {
    var p = new URLSearchParams();
    new FormData(form).forEach(function (v, k) { if (v && !(k === 'orden' && v === 'prioridad')) p.set(k, v); });
    var s = p.toString();
    return form.getAttribute('action') + (s ? '?' + s : (form.querySelector('[name=ver]') ? '?ver=activos' : ''));
  }
  function load(url, keepFocus) {
    var mine = ++seq;
    results.classList.add('ux5-loading');
    results.setAttribute('aria-busy', 'true');
    fetch(url, { credentials: 'same-origin', headers: { 'X-Requested-With': 'fetch' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (html) {
        if (mine !== seq) return;
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var next = doc.querySelector('[data-ux5-results]');
        if (!next) { location.href = url; return; }
        results.innerHTML = next.innerHTML;
        // Tabs and their counts depend on the search too.
        var tabs = form.querySelector('.ux5-tabs'), newTabs = doc.querySelector('.ux5-tabs');
        if (tabs && newTabs) tabs.innerHTML = newTabs.innerHTML;
        document.querySelectorAll('.ux5-export, .ux5-export-foot a').forEach(function (a) {
          var n = doc.querySelector('.ux5-export'); if (n) a.setAttribute('href', n.getAttribute('href'));
        });
        try { history.replaceState(null, '', url); } catch (e) { /* ignore */ }
      })
      .catch(function () { if (!keepFocus) location.href = url; })
      .then(function () { if (mine === seq) { results.classList.remove('ux5-loading'); results.removeAttribute('aria-busy'); } });
  }

  var q = form.querySelector('[data-ux5-q]');
  // The header's 🔎 in the Despacho lands here: the cursor waits in the search box.
  if (q && location.hash === '#ux5-q') { q.focus(); q.select(); }
  if (q) q.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(function () { load(urlFor(), true); }, 220);
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(timer); load(urlFor(), true); if (q) q.blur(); });
  form.querySelectorAll('[data-ux5-auto]').forEach(function (sel) {
    sel.addEventListener('change', function () { load(urlFor(), true); });
  });
  // "Show more" keeps her place in the list instead of reloading the page.
  results.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-ux5-swap]');
    if (!a) return;
    e.preventDefault();
    load(a.getAttribute('href'), true);
  });
})();
} catch (e) { if (window.console) console.error("ux layer 5", e); }

/* --- UX layer 6 --- */
try {
// UX agent 6: the lawyer's working screens (one case, consultations)
(function () {
  'use strict';
  var store = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }, del: function (k) { try { sessionStorage.removeItem(k); } catch (e) {} } };
  var fmt = function (n, cur) { return (cur === 'USD' ? 'US$' : 'RD$') + new Intl.NumberFormat('en-US').format(n); };
  // Same reading of amounts as the server (src/format.js parseAmount)
  var parseAmount = function (v) {
    var raw = String(v || '').replace(/(rd|us)?\$|dop|usd|\s/gi, '');
    if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(raw)) raw = raw.replace(/\./g, '').replace(',', '.'); else raw = raw.replace(/,/g, '');
    return /^\d+(\.\d+)?$/.test(raw) ? Math.round(Number(raw)) : NaN;
  };

  // ---------- One case ----------
  var who = document.querySelector('[data-ux6-case]');
  if (who) (function () {
    var prefix = 'ux6:' + who.dataset.ux6Case + ':';

    // 1. What she typed in one form survives sending another form (each send reloads the page)
    var fields = [].slice.call(document.querySelectorAll('#amount, #currency, #qnote, #note, #notes, #ask-what, #msg-body, input[name="status"], .ux6-picks input'));
    var keyOf = function (el) { return prefix + (el.type === 'radio' ? 'status' : el.type === 'checkbox' ? 'pick' + el.value : el.id); };
    var initial = function (el) { return el.type === 'radio' ? (document.querySelector('input[name="status"][checked]') || {}).value || '' : el.type === 'checkbox' ? (el.defaultChecked ? '1' : '') : el.tagName === 'SELECT' ? (([].filter.call(el.options, function (o) { return o.defaultSelected; })[0] || el.options[0]).value) : el.defaultValue; };
    var current = function (el) { return el.type === 'radio' ? (document.querySelector('input[name="status"]:checked') || {}).value || '' : el.type === 'checkbox' ? (el.checked ? '1' : '') : el.value; };
    var failed = !!document.querySelector('.flash-error');
    // Fields of a form that was just sent: kept only if the server refused it
    var pending = (store.get(prefix + 'pending') || '').split('|').filter(Boolean);
    store.del(prefix + 'pending');
    if (!failed) pending.forEach(function (k) { store.del(k); });
    var restored = [];
    fields.forEach(function (el) {
      var k = keyOf(el), saved = store.get(k);
      if (saved === null || saved === initial(el)) { if (saved !== null) store.del(k); return; }
      if (el.type === 'radio') { if (el.value === saved) { el.checked = true; restored.push(el); } }
      else if (el.type === 'checkbox') { el.checked = saved === '1'; restored.push(el); }
      else { el.value = saved; restored.push(el); }
    });
    // A draft of the fee form must be visible, not folded away
    restored.forEach(function (el) {
      var d = el.closest('details'); if (d) d.open = true;
      if (el.type === 'radio' || el.type === 'checkbox' || el.dataset.ux6Noted) return;
      var form = el.closest('form'); if (!form || form.querySelector('.ux6-restored')) return;
      var p = document.createElement('p'); p.className = 'ux6-restored'; p.setAttribute('role', 'status');
      p.textContent = '↩︎ ' + ldT('Recuperamos lo que estaba escribiendo aquí; aún no se ha enviado. ', 'We brought back what you were writing here; it has not been sent yet. ', 'Wir haben wiederhergestellt, was Sie hier geschrieben hatten; es wurde noch nicht gesendet. ');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'link'; b.textContent = ldT('Descartar', 'Discard', 'Verwerfen');
      b.addEventListener('click', function () {
        [].forEach.call(form.querySelectorAll('input, textarea, select'), function (f) {
          if (fields.indexOf(f) < 0) return; store.del(keyOf(f));
          if (f.type === 'radio') f.checked = f.defaultChecked; else if (f.type === 'checkbox') f.checked = f.defaultChecked; else if (f.tagName === 'SELECT') f.value = initial(f); else f.value = f.defaultValue;
          f.dispatchEvent(new Event('input', { bubbles: true })); f.dispatchEvent(new Event('change', { bubbles: true }));
        });
        p.remove();
      });
      p.appendChild(b); form.insertBefore(p, form.firstChild);
    });
    var save = function (e) {
      var el = e.target; if (fields.indexOf(el) < 0) return;
      var v = current(el), k = keyOf(el);
      if (v === initial(el)) store.del(k); else store.set(k, v);
    };
    document.addEventListener('input', save); document.addEventListener('change', save);
    // Runs after app.js has asked for confirmation: a cancelled send keeps its draft as it is
    document.addEventListener('submit', function (e) {
      if (e.defaultPrevented && !e.target.matches('#mensajes form')) return;
      var keys = [].map.call(e.target.querySelectorAll('input, textarea, select'), function (f) { return fields.indexOf(f) >= 0 ? keyOf(f) : ''; }).filter(Boolean);
      if (keys.length) store.set(prefix + 'pending', keys.join('|'));
    });

    // 2. Fee: show exactly what the client will read, and ask before sending
    var fee = document.querySelector('[data-ux6-fee]');
    if (fee) {
      var amount = fee.querySelector('#amount'), cur = fee.querySelector('#currency'), out = fee.querySelector('.ux6-fee-preview'), btn = fee.querySelector('button[type=submit]');
      var prev = Number(fee.dataset.prev) || 0, prevCur = fee.dataset.prevCur, pub = Number(fee.dataset.published) || 0;
      var touched = false;
      var check = function () {
        var n = parseAmount(amount.value), c = cur.value === 'USD' ? 'USD' : 'DOP', warn = [];
        out.hidden = false; out.className = 'ux6-fee-preview';
        if (!amount.value.trim()) { out.hidden = true; delete btn.dataset.confirm; return; }
        if (!isFinite(n) || n <= 0 || n > 1e9) {
          out.classList.add('is-bad'); out.textContent = '✋ ' + ldT('No se entiende el monto. Escríbalo solo con números, por ejemplo 50000.', 'The amount is not clear. Type digits only, for example 50000.', 'Der Betrag ist nicht eindeutig. Geben Sie nur Ziffern ein, zum Beispiel 50000.');
          amount.setAttribute('aria-invalid', 'true'); delete btn.dataset.confirm; return;
        }
        amount.removeAttribute('aria-invalid');
        var name = c === 'USD' ? ldT('dólares estadounidenses', 'US dollars', 'US-Dollar') : ldT('pesos dominicanos', 'Dominican pesos', 'Dominikanische Pesos');
        if (c === 'USD' && n >= 20000) warn.push(ldT('Es un monto alto para dólares. ¿Seguro que no son pesos?', 'That is a large amount for dollars. Are you sure it is not pesos?', 'Das ist ein hoher Betrag für Dollar. Sind Sie sicher, dass es nicht Pesos sind?'));
        if (c === 'DOP' && n < 500) warn.push(ldT('Es un monto muy bajo para pesos. ¿Falta algún cero, o son dólares?', 'That is a very low amount for pesos. Is a zero missing, or is it dollars?', 'Das ist ein sehr niedriger Betrag für Pesos. Fehlt eine Null, oder sind es Dollar?'));
        var ref = prev && prevCur === c ? prev : (c === 'DOP' ? pub : 0);
        if (ref && (n >= ref * 5 || n * 5 <= ref)) warn.push(ldT('Es muy distinto de ' + fmt(ref, c) + (ref === prev ? ', el monto anterior.' : ', el precio publicado.'), 'It is very different from ' + fmt(ref, c) + (ref === prev ? ', the previous amount.' : ', the published price.'), 'Das weicht stark von ' + fmt(ref, c) + (ref === prev ? ' ab, dem bisherigen Betrag.' : ' ab, dem veröffentlichten Preis.')));
        if (prev && prevCur !== c && n === prev) warn.push(ldT('Cambió la moneda pero no el número.', 'You changed the currency but not the number.', 'Sie haben die Währung geändert, aber nicht die Zahl.'));
        out.textContent = '👁 ' + ldT('El cliente verá: ', 'The client will see: ', 'Der Mandant sieht: ');
        var strong = document.createElement('strong'); strong.textContent = fmt(n, c); out.appendChild(strong);
        out.appendChild(document.createTextNode(' (' + name + ')'));
        warn.forEach(function (w) { var s = document.createElement('span'); s.className = 'ux6-fee-warn'; s.textContent = '⚠️ ' + w; out.appendChild(s); });
        if (warn.length) out.classList.add('is-warn');
        btn.dataset.confirm = ldT('¿Enviar a ' + fee.dataset.client + ' honorarios de ' + fmt(n, c) + ' (' + name + ')?', 'Send ' + fee.dataset.client + ' a fee of ' + fmt(n, c) + ' (' + name + ')?', 'An ' + fee.dataset.client + ' ein Honorar von ' + fmt(n, c) + ' (' + name + ') senden?')
          + (warn.length ? '\n\n⚠️ ' + warn.join('\n⚠️ ') : '')
          + '\n\n' + (fee.dataset.accepted ? ldT('Ya había contratado: tendrá que aceptar de nuevo. ', 'They had already hired: they must accept again. ', 'Der Auftrag war bereits erteilt: Er muss erneut angenommen werden. ') : '') + ldT('Se le avisa por correo.', 'They are notified by email.', 'Die Benachrichtigung erfolgt per E-Mail.');
      };
      amount.addEventListener('input', function () { touched = true; check(); }); cur.addEventListener('change', check);
      // Leaving the field tidies the number so a slip is easy to spot
      amount.addEventListener('blur', function () { var n = parseAmount(amount.value); if (touched && isFinite(n) && n > 0) { amount.value = new Intl.NumberFormat('en-US').format(n); amount.dispatchEvent(new Event('input', { bubbles: true })); } });
      check();
    }

    // 3. Status: say what the client will read, and ask before finishing a case
    var st = document.querySelector('[data-ux6-status]');
    if (st) {
      var hint = st.querySelector('[data-ux6-status-hint] b'), sbtn = st.querySelector('button[type=submit]'), note = st.querySelector('#note'), label = sbtn.textContent, ends = st.querySelector('[data-c6-ends]');
      var sync = function () {
        var r = st.querySelector('input[name="status"]:checked'); if (!r) return;
        if (hint) hint.textContent = r.dataset.sees;
        var changed = r.value !== st.dataset.current, hasNote = !!note.value.trim();
        sbtn.textContent = changed ? label : hasNote ? ldT('Publicar nota y avisar al cliente', 'Post note and notify the client', 'Notiz veröffentlichen und Mandanten benachrichtigen') : label;
        sbtn.disabled = !changed && !hasNote;
        sbtn.title = sbtn.disabled ? ldT('Elija otro estado o escriba una nota', 'Choose another status or write a note', 'Wählen Sie einen anderen Status oder schreiben Sie eine Notiz') : '';
        var finishing = changed && (r.value === 'closed' || r.value === 'completed'), open = [];
        // What is still open shows only when the lawyer picks a status that finishes the case
        if (ends) {
          ends.hidden = !finishing;
          [].forEach.call(ends.querySelectorAll('li'), function (li) { li.hidden = !!li.dataset.only && li.dataset.only !== r.value; if (!li.hidden) open.push(li.querySelector('span').textContent); });
          var h = ends.querySelector('.c6-ends-h'); if (h) h.hidden = !open.length;
        }
        if (finishing) st.dataset.confirm = (open.length ? ldT('Todavía queda abierto:', 'Still open:', 'Noch offen:') + '\n• ' + open.join('\n• ') + '\n\n' : '') + ldT('¿Marcar el caso como «' + r.dataset.sees + '»? ' + st.dataset.client + ' lo verá así y recibe un correo. Puede volver a cambiarlo después.', 'Mark the case as “' + r.dataset.sees + '”? ' + st.dataset.client + ' will see it and gets an email. You can change it back later.', 'Den Fall als „' + r.dataset.sees + '“ markieren? ' + st.dataset.client + ' sieht ihn so und erhält eine E-Mail. Sie können es später wieder ändern.');
        else delete st.dataset.confirm;
      };
      st.addEventListener('change', sync); st.addEventListener('input', sync); sync();
    }

    // 4. Asking for a document: needs something to ask, and says what will be sent
    var ask = document.querySelector('[data-ux6-ask]');
    if (ask) {
      var what = ask.querySelector('#ask-what'), abtn = ask.querySelector('button[type=submit]');
      var syncAsk = function () {
        var picks = [].map.call(ask.querySelectorAll('.ux6-picks input:checked'), function (i) { return i.parentNode.textContent.trim(); });
        if (what.value.trim()) picks.push(what.value.trim());
        abtn.disabled = !picks.length;
        if (picks.length) ask.dataset.confirm = ldT('¿Pedir esto al cliente?', 'Ask the client for this?', 'Dies beim Mandanten anfordern?') + '\n\n• ' + picks.join('\n• ') + '\n\n' + ldT('Se le avisa por correo y el caso pasa a «Esperando al cliente».', 'They are notified by email and the case moves to “Waiting on client”.', 'Die Benachrichtigung erfolgt per E-Mail, und der Fall wechselt zu „Wartet auf Mandanten“.');
        else delete ask.dataset.confirm;
      };
      ask.addEventListener('input', syncAsk); ask.addEventListener('change', syncAsk); syncAsk();
    }

    // 5. The section bar shows where she is
    var bar = document.querySelector('.ux6-jump');
    if (bar && 'IntersectionObserver' in window) {
      var links = [].slice.call(bar.querySelectorAll('a')), seen = {};
      var mark = function () {
        var best = null;
        links.forEach(function (a) { var id = a.getAttribute('href').slice(1); if (seen[id] && !best) best = a; });
        links.forEach(function (a) { if (a === best) { if (!a.hasAttribute('aria-current')) { a.setAttribute('aria-current', 'true'); if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: a.offsetLeft - bar.clientWidth / 2 + a.offsetWidth / 2, behavior: 'auto' }); } } else a.removeAttribute('aria-current'); });
      };
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { seen[e.target.id] = e.isIntersecting; }); mark(); }, { rootMargin: '-130px 0px -55% 0px' });
      links.forEach(function (a) { var s = document.getElementById(a.getAttribute('href').slice(1)); if (s) io.observe(s); });
    }
  })();

  // ---------- Consultations ----------
  var forms = document.querySelectorAll('[data-ux6-consult]');
  if (forms.length) [].forEach.call(forms, function (form) {
    var input = form.querySelector('input[type=url]'), go = form.querySelector('button[value=confirm]');
    if (!go) return;
    var help = form.querySelector('.ux6-linkhelp'), base = help ? help.textContent : '', label = go.textContent;
    var valid = function (v) { try { var u = new URL(v); return u.protocol === 'https:' && u.hostname.indexOf('.') > 0 && !/\s/.test(v); } catch (e) { return false; } };
    var sync = function () {
      var v = input ? input.value.trim() : '';
      if (input) {
        var bad = v && !valid(v);
        if (bad) { input.setAttribute('aria-invalid', 'true'); help.classList.add('is-bad'); help.textContent = '✋ ' + ldT('Ese enlace no está completo. Debe empezar con https:// y no llevar espacios.', 'That link is not complete. It must start with https:// and have no spaces.', 'Dieser Link ist nicht vollständig. Er muss mit https:// beginnen und darf keine Leerzeichen enthalten.'); }
        else { input.removeAttribute('aria-invalid'); help.classList.remove('is-bad'); help.textContent = v && v !== input.dataset.saved ? '✅ ' + ldT('Enlace válido: ', 'Valid link: ', 'Gültiger Link: ') + new URL(v).hostname : base; }
        input.setCustomValidity(bad ? ldT('Pegue el enlace completo, que empiece con https://', 'Paste the full link, starting with https://', 'Fügen Sie den vollständigen Link ein, beginnend mit https://') : '');
        if (form.dataset.status === 'confirmed') { go.disabled = v === input.dataset.saved; go.textContent = !v && input.dataset.saved ? ldT('Quitar enlace y avisar', 'Remove link and notify', 'Link entfernen und benachrichtigen') : label; }
      }
      // A video consultation without a link takes place in the built-in video room: nothing to warn about.
      delete go.dataset.confirm;
    };
    if (input) {
      input.addEventListener('input', sync);
      // "meet.google.com/abc" pasted without the scheme is completed for her
      input.addEventListener('blur', function () { var v = input.value.trim(); if (v && !/^[a-z][a-z0-9+.-]*:/i.test(v) && /^[\w-]+(\.[\w-]+)+(\/|$|\?)/.test(v)) v = 'https://' + v; if (v !== input.value) { input.value = v; } sync(); });
      if (input.getAttribute('aria-invalid')) { input.focus(); }
    }
    sync();
  });
})();
} catch (e) { if (window.console) console.error("ux layer 6", e); }

/* --- UX layer 7 --- */
try {
// UX agent 7: template library, questionnaire, generated document, template admin
(function () {
  'use strict';
  var PREFIX = 'ld-tpl-draft-', KEEP_DAYS = 14;
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; } },
    del: function (k) { try { localStorage.removeItem(k); } catch (_) {} },
    keys: function () { try { return Object.keys(localStorage).filter(function (k) { return k.indexOf(PREFIX) === 0; }); } catch (_) { return []; } },
  };
  var session = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (_) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (_) {} },
    del: function (k) { try { sessionStorage.removeItem(k); } catch (_) {} },
  };
  var el = function (tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; };
  var fresh = function (d) { return d && d.t && Date.now() - d.t < KEEP_DAYS * 864e5 && d.v; };
  document.documentElement.classList.add('ux7-js');

  // Drafts past their keep time are dropped wherever the visitor lands
  store.keys().forEach(function (k) { if (!fresh(store.get(k))) store.del(k); });

  // ---------- Library index ----------
  (function () {
    var box = document.querySelector('[data-tpl-filter]');
    if (!box) return;
    var input = box.querySelector('#tpl-q'), count = box.querySelector('[data-ux7-count]'), form = box.querySelector('form');
    if (!input || !count) return;
    var cards = [].slice.call(document.querySelectorAll('.tpl-card'));
    var fire = function () { input.dispatchEvent(new Event('input', { bubbles: true })); };
    var tell = function () {
      var q = input.value.trim();
      count.textContent = '';
      if (q) {
        var n = cards.filter(function (c) { return !c.hidden; }).length;
        count.appendChild(document.createTextNode((n === 1 ? count.dataset.one : count.dataset.many.replace('{n}', n)) + ' '));
        var all = el('button', '', ldT('Ver todas', 'Show all', 'Alle anzeigen')); all.type = 'button';
        all.addEventListener('click', function () { input.value = ''; fire(); input.focus(); });
        count.appendChild(all);
      }
      var nav = box.querySelector('.filters'); if (nav) nav.hidden = false;
      try { history.replaceState(null, '', q ? '?q=' + encodeURIComponent(q) : location.pathname + location.hash); } catch (_) {}
    };
    // Runs after the main script has filtered the cards
    input.addEventListener('input', function () { setTimeout(tell, 0); });
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault(); input.blur();
      var first = cards.filter(function (c) { return !c.hidden; })[0];
      if (first) first.closest('.tpl-section').scrollIntoView({ block: 'start' });
    });
    box.addEventListener('click', function (e) {
      var a = e.target.closest('[data-ux7-q]');
      if (!a) return;
      e.preventDefault(); input.value = a.dataset.ux7Q; fire();
    });
    if (input.value.trim()) fire();
  })();

  // Index: templates started on this device and not finished
  (function () {
    var host = document.querySelector('[data-ux7-resume]');
    if (!host) return;
    var draw = function () {
      var items = store.keys().map(function (k) { return { k: k, id: k.slice(PREFIX.length), d: store.get(k) }; })
        .filter(function (x) { return fresh(x.d) && x.d.title && /^[a-z0-9-]+$/.test(x.id) && document.querySelector('.tpl-card[href="/plantillas/' + x.id + '"]'); })
        .sort(function (a, b) { return b.d.t - a.d.t; }).slice(0, 3);
      host.textContent = '';
      host.hidden = !items.length;
      if (!items.length) return;
      host.appendChild(el('h2', '', host.dataset.title));
      var ul = el('ul', 'ux7-resume-list');
      items.forEach(function (x) {
        var li = el('li'), left = el('div');
        left.appendChild(el('strong', '', x.d.title));
        left.appendChild(el('p', 'hint', host.dataset.note));
        var act = el('p', 'actions'), go = el('a', 'btn btn-small', host.dataset.go), drop = el('button', 'link', host.dataset.drop);
        go.href = '/plantillas/' + x.id; drop.type = 'button';
        drop.addEventListener('click', function () { store.del(x.k); draw(); });
        act.appendChild(go); act.appendChild(drop); li.appendChild(left); li.appendChild(act); ul.appendChild(li);
      });
      host.appendChild(ul);
    };
    draw();
  })();

  // ---------- Questionnaire ----------
  (function () {
    var form = document.querySelector('[data-ux7-form]');
    if (!form) return;
    var d = form.dataset, isDoc = d.ux7Form.indexOf('doc-') === 0, key = PREFIX + d.ux7Form;
    var fields = [].slice.call(form.querySelectorAll('.field [name]'));
    var wrapOf = function (f) { return f.closest('.field'); };

    // The progress bar stays below the site header instead of sliding under it
    var header = document.querySelector('.site-header');
    var setTop = function () { if (header) form.style.setProperty('--ux7-top', (getComputedStyle(header).position === 'sticky' ? header.offsetHeight + 8 : 8) + 'px'); };
    setTop(); addEventListener('resize', setTop);

    // Money: currency in front, thousands separators, and the figure as it will be printed
    // (read the same way as parseMoney in src/templates.js: "25,000.00", "RD$25,000", "25.000,00")
    var parseMoney = function (s) {
      var v = String(s).replace(/^\s*(RD|US)?\$/i, '').replace(/\s/g, '');
      if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(v)) v = v.replace(/\./g, '').replace(',', '.');
      else if (/^\d+,\d{1,2}$/.test(v)) v = v.replace(',', '.');
      else v = v.replace(/,/g, '');
      var n = /^\d+(\.\d*)?$/.test(v) ? Number(v) : NaN;
      return n > 0 && n <= 999999999 ? n : null;
    };
    var fmt = function (n) { return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
    var symbol = function (w) { var c = form.querySelector('[name="' + w.dataset.ux7Currency + '"]'); return c && c.value === 'USD' ? 'US$' : 'RD$'; };
    var readbacks = [];
    var addRead = function (w, f) {
      var p = el('p', 'ux7-read'); p.id = f.id + '-read';
      var anchor = w.querySelector('.ux7-money, .ux7-date') || f; anchor.after(p);
      f.setAttribute('aria-describedby', ((f.getAttribute('aria-describedby') || '') + ' ' + p.id).trim());
      return p;
    };
    form.querySelectorAll('.field[data-ux7-type="money"]').forEach(function (w) {
      var f = w.querySelector('input'), box = el('div', 'ux7-money'), sym = el('span', '', symbol(w));
      sym.setAttribute('aria-hidden', 'true');
      f.before(box); box.appendChild(sym); box.appendChild(f);
      var p = addRead(w, f);
      var show = function () {
        sym.textContent = symbol(w);
        var n = parseMoney(f.value);
        p.textContent = n == null ? '' : ldT('Se escribirá: ', 'It will read: ', 'So wird es geschrieben: ') + symbol(w) + fmt(n) + ldT(', también en letras', ', also spelled out in words', ', auch in Worten');
      };
      f.addEventListener('input', show);
      f.addEventListener('blur', function () { var n = parseMoney(f.value); if (n != null) { f.value = fmt(n); show(); } });
      readbacks.push(show); show();
    });
    form.addEventListener('change', function (e) { if (e.target.tagName === 'SELECT') readbacks.forEach(function (fn) { fn(); }); });

    // Dates: read back in words (the browser may show month/day order), and one tap for today on the signing date
    form.querySelectorAll('.field[data-ux7-type="date"]').forEach(function (w) {
      var f = w.querySelector('input');
      if (f.name === 'fecha' && d.ux7Todayval) {
        var box = el('div', 'ux7-date'), b = el('button', 'btn btn-ghost btn-small', d.ux7Today); b.type = 'button';
        f.before(box); box.appendChild(f); box.appendChild(b);
        b.addEventListener('click', function () { f.value = d.ux7Todayval; f.dispatchEvent(new Event('input', { bubbles: true })); f.dispatchEvent(new Event('change', { bubbles: true })); });
      }
      var p = addRead(w, f);
      var show = function () {
        var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(f.value);
        p.textContent = m ? new Intl.DateTimeFormat('es-DO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))) : '';
      };
      f.addEventListener('input', show); f.addEventListener('change', show);
      readbacks.push(show); show();
    });
    form.querySelectorAll('.field[data-ux7-type="number"] input').forEach(function (f) {
      f.addEventListener('input', function () { var v = f.value.replace(/\D/g, ''); if (v !== f.value) f.value = v; });
    });

    // The sample above the form fills in with the answers as they are typed; all of it on this device
    (function () {
      var box = document.querySelector('[data-ux7-sample]'), look = form.querySelector('[data-ux7-look]');
      if (!box) return;
      var spots = [].slice.call(box.querySelectorAll('[data-v]'));
      spots.forEach(function (x) { x._blank = x.textContent; });
      var text = function (f) {
        var type = wrapOf(f).dataset.ux7Type, v = f.value.trim();
        if (!v) return '';
        if (type === 'money') { var n = parseMoney(v); return n == null ? '' : symbol(wrapOf(f)) + fmt(n); }
        if (type === 'date') { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v); return m ? new Intl.DateTimeFormat('es-DO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))) : ''; }
        if (type === 'select') { var o = f.options[f.selectedIndex]; return o ? o.dataset.t || o.textContent : ''; }
        return v;
      };
      var paint = function () {
        var now = {}; fields.forEach(function (f) { now[f.name] = text(f); });
        spots.forEach(function (x) {
          var v = now[x.dataset.v];
          // A blank still shows what goes there; sample amounts and dates give way to the name of the detail
          var f = form.elements[x.dataset.v], label = f && f.type !== 'select-one' && !v ? wrapOf(f).querySelector('label') : null;
          // "Santiago." before the sentence's own full stop keeps one
          var next = x.nextSibling && x.nextSibling.nodeType === 3 ? x.nextSibling.data : '';
          if (v && /^\./.test(next)) v = v.replace(/\.$/, '');
          x.textContent = v ? (x.hasAttribute('data-up') ? v.toLocaleUpperCase('es') : v) : /^\[/.test(x._blank) || !label ? x._blank : '[' + label.firstChild.textContent.trim() + ']';
          x.classList.toggle('is-blank', !v);
        });
      };
      var later;
      form.addEventListener('input', function () { clearTimeout(later); later = setTimeout(paint, 150); });
      form.addEventListener('change', paint);
      readbacks.push(paint); paint();
      box.querySelector('[data-ux7-live-note]').hidden = false;
      if (look) {
        look.hidden = false;
        look.querySelector('button').addEventListener('click', function () { paint(); box.open = true; var s = box.querySelector('summary'); s.focus({ preventScroll: true }); box.scrollIntoView({ block: 'start' }); });
      }
    })();

    // Draft: answers are kept on this device until the document is created
    var note = form.querySelector('[data-ux7-draft]'), saved = el('p', 'ux7-saved');
    saved.setAttribute('aria-live', 'off');
    var snapshot = function () { var v = {}; fields.forEach(function (f) { if (f.value && !(f.tagName === 'SELECT' && f.selectedIndex === 0)) v[f.name] = f.value; }); return v; };
    var typed = function (v) { return Object.keys(v).length > 0; };
    if (!isDoc) {
      session.del('ux7-pending');
      var draft = store.get(key);
      if (fresh(draft) && !d.ux7Server && typed(draft.v)) {
        fields.forEach(function (f) { if (draft.v[f.name] != null && !f.value) f.value = draft.v[f.name]; if (f.tagName === 'SELECT' && draft.v[f.name] != null) f.value = draft.v[f.name]; });
        readbacks.forEach(function (fn) { fn(); });
        note.textContent = ''; note.appendChild(el('span', '', d.ux7Restored));
        var wipe = el('button', '', d.ux7Clear); wipe.type = 'button';
        wipe.addEventListener('click', function () {
          store.del(key);
          fields.forEach(function (f) { if (f.tagName === 'SELECT') f.selectedIndex = 0; else f.value = ''; });
          note.hidden = true; saved.textContent = ''; readbacks.forEach(function (fn) { fn(); });
          form.dispatchEvent(new Event('input', { bubbles: true }));
          fields[0].focus();
        });
        note.appendChild(wipe); note.hidden = false;
        form.dispatchEvent(new Event('input', { bubbles: true }));
      }
      var timer, keep = form.querySelector('[data-ux7-keep]');
      var save = function () {
        var v = snapshot();
        if (!typed(v)) { store.del(key); saved.textContent = ''; return; }
        if (store.set(key, { t: Date.now(), title: d.ux7Title, v: v })) { saved.textContent = '✓ ' + d.ux7Saved; if (keep) keep.hidden = false; }
      };
      var end = form.querySelector('button[type=submit]'); end = end ? end.parentNode : form.querySelector('.ux7-gate');
      if (end) end.before(saved);
      form.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(save, 500); });
      form.addEventListener('change', save);
      form.querySelectorAll('[data-ux7-leave]').forEach(function (a) { a.addEventListener('click', save); });
      addEventListener('pagehide', function () { if (typed(snapshot())) save(); });
      if (keep && typed(snapshot())) keep.hidden = false;
    }

    // Checks before sending: every problem is shown at its own field, and the first one takes focus
    form.noValidate = true;
    var clearErr = function (f) {
      var w = wrapOf(f), p = w.querySelector('.field-error');
      if (p) { var ids = (f.getAttribute('aria-describedby') || '').split(' ').filter(function (x) { return x && x !== p.id; }); if (ids.length) f.setAttribute('aria-describedby', ids.join(' ')); else f.removeAttribute('aria-describedby'); p.remove(); }
      w.classList.remove('has-error'); f.removeAttribute('aria-invalid');
    };
    var setErr = function (f, msg) {
      clearErr(f);
      var w = wrapOf(f), p = el('p', 'field-error', msg); p.id = f.id + '-err';
      w.appendChild(p); w.classList.add('has-error'); f.setAttribute('aria-invalid', 'true');
      f.setAttribute('aria-describedby', ((f.getAttribute('aria-describedby') || '') + ' ' + p.id).trim());
    };
    var problem = function (f) {
      var type = wrapOf(f).dataset.ux7Type, v = f.value.trim();
      if (type === 'date' && f.validity && f.validity.badInput) return d.ux7Baddate;
      if (!v) return f.required ? d.ux7Missing : '';
      if (type === 'money' && parseMoney(v) == null) return d.ux7Badmoney;
      if (type === 'number' && !/^\d{1,6}$/.test(v)) return d.ux7Badnumber;
      if (type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(v)) return d.ux7Baddate;
      return '';
    };
    form.addEventListener('input', function (e) { if (e.target.name && wrapOf(e.target) && wrapOf(e.target).classList.contains('has-error')) clearErr(e.target); });
    form.addEventListener('focusout', function (e) {
      var f = e.target; if (!f.name || !wrapOf(f) || !f.value.trim()) return;
      var msg = problem(f); if (msg) setErr(f, msg);
    });
    form.addEventListener('submit', function (e) {
      var bad = [];
      fields.forEach(function (f) { var msg = problem(f); if (msg) { setErr(f, msg); bad.push(f); } else clearErr(f); });
      if (bad.length) {
        e.preventDefault(); e.stopImmediatePropagation();
        document.querySelectorAll('.nav-prog').forEach(function (x) { x.remove(); });
        var old = document.querySelector('[data-errors]'); if (old) old.remove();
        note.textContent = (bad.length === 1 ? d.ux7Summary1 : d.ux7Summary.replace('{n}', bad.length));
        note.hidden = false; note.classList.add('ux7-draft-bad');
        bad[0].focus({ preventScroll: true });
        wrapOf(bad[0]).scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        return;
      }
      if (!isDoc) session.set('ux7-pending', key);
    }, true);
  })();

  // ---------- Generated document ----------
  (function () {
    if (!document.querySelector('[data-ux7-doc]')) return;
    // The document now exists in the account: the device copy of the answers is no longer needed
    var pending = session.get('ux7-pending');
    if (pending && pending.indexOf(PREFIX) === 0) { store.del(pending); session.del('ux7-pending'); }
  })();

  // ---------- Lawyer: template list ----------
  (function () {
    var form = document.querySelector('[data-ux7-bulk]');
    if (!form) return;
    var d = form.dataset, rows = [].slice.call(form.querySelectorAll('.tpl-admin-row')), groups = [].slice.call(form.querySelectorAll('.tpl-admin-group'));
    var count = form.querySelector('[data-ux7-count]'), btns = [].slice.call(form.querySelectorAll('.tpl-bulk button[name=action]'));
    var status = document.querySelector('[data-ux7-status]'), none = document.querySelector('[data-ux7-none]');
    var search = document.querySelector('[data-filter-input="#tpl-admin"]');
    var show = 'all';
    var visible = function (r) { return !r.hidden && !r.classList.contains('ux7-off') && !r.closest('.tpl-admin-group').classList.contains('ux7-shut'); };
    var checked = function () { return rows.filter(function (r) { return r.querySelector('input').checked; }); };

    // Categories fold: 300+ rows are too long to scroll on a phone
    var narrow = matchMedia('(max-width: 700px)').matches;
    groups.forEach(function (g) {
      var legend = g.querySelector('legend'), b = el('button', 'ux7-toggle'); b.type = 'button';
      var set = function (shut) { g.classList.toggle('ux7-shut', shut); b.textContent = shut ? d.open : d.close; b.setAttribute('aria-expanded', String(!shut)); };
      b.addEventListener('click', function () { set(!g.classList.contains('ux7-shut')); tell(); });
      legend.appendChild(b); g._set = set; set(narrow);
    });

    function tell() {
      var sel = checked(), n = sel.length, hid = sel.filter(function (r) { return !visible(r); }).length;
      count.textContent = '';
      count.appendChild(document.createTextNode(n === 0 ? d.none : (n === 1 ? d.one : d.many.replace('{n}', n)) + (hid ? ' ' + d.hidden.replace('{n}', hid) : '')));
      if (n) { var u = el('button', '', d.uncheck); u.type = 'button'; u.addEventListener('click', function () { rows.forEach(function (r) { r.querySelector('input').checked = false; }); tell(); }); count.appendChild(u); }
      var vis = rows.filter(visible);
      if ((show !== 'all' || (search && search.value.trim())) && vis.length && vis.some(function (r) { return !r.querySelector('input').checked; })) {
        var a = el('button', '', d.visible.replace('{n}', vis.length)); a.type = 'button';
        a.addEventListener('click', function () { vis.forEach(function (r) { r.querySelector('input').checked = true; }); tell(); });
        count.appendChild(a);
      }
      btns.forEach(function (b) { b.setAttribute('aria-disabled', String(n === 0)); });
    }
    function apply() {
      rows.forEach(function (r) {
        var ok = show === 'all' || (show === 'edited' ? r.hasAttribute('data-ux7-edited') : r.dataset.ux7State === show);
        r.classList.toggle('ux7-off', !ok);
      });
      var any = false;
      groups.forEach(function (g) {
        var has = !!g.querySelector('.tpl-admin-row:not(.ux7-off):not([hidden])');
        g.classList.toggle('ux7-empty', !has); if (has) any = true;
        // A filter or a search opens what it found
        if (has && (show !== 'all' || (search && search.value.trim()))) g._set(false);
      });
      if (none) none.hidden = any;
      tell();
    }
    if (status) {
      status.hidden = false;
      status.addEventListener('click', function (e) {
        var b = e.target.closest('[data-ux7-show]'); if (!b) return;
        show = b.dataset.ux7Show;
        status.querySelectorAll('[data-ux7-show]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        apply();
      });
    }
    if (search) search.addEventListener('input', function () { setTimeout(apply, 0); });
    form.addEventListener('change', tell);
    form.addEventListener('click', function (e) { if (e.target.closest('[data-check-all]')) setTimeout(tell, 0); });
    form.addEventListener('submit', function (e) {
      var n = checked().length, action = e.submitter && e.submitter.value;
      if (!n) { e.preventDefault(); e.stopImmediatePropagation(); document.querySelectorAll('.nav-prog').forEach(function (x) { x.remove(); }); count.scrollIntoView({ block: 'center' }); return; }
      var q = (action === 'publish' ? d.askPublish : d.askUnpublish).replace('{n}', n);
      if (n === 1) q = q.replace(/(\d+) plantillas/, '1 plantilla').replace(/(\d+) templates/, '1 template').replace('de cada una', '').replace('of each one', '');
      if (!window.confirm(q)) { e.preventDefault(); e.stopImmediatePropagation(); document.querySelectorAll('.nav-prog').forEach(function (x) { x.remove(); }); }
    }, true);
    apply();
  })();

  // ---------- Lawyer: template editor ----------
  (function () {
    var form = document.querySelector('[data-ux7-editor]');
    if (!form) return;
    var ta = form.querySelector('textarea[name=body]'), live = form.querySelector('[data-ux7-live]'), d = form.dataset;
    var names = d.names.split(' '), first = ta.value, dirty = Boolean(d.unsaved), leaving = false;
    var check = function () {
      dirty = Boolean(d.unsaved) || ta.value !== first;
      var body = ta.value, m, unknown = [], re = /\{\{(?:#if )?(\w+)(?:\|upper)?\}\}/g;
      while ((m = re.exec(body))) if (names.indexOf(m[1]) < 0 && unknown.indexOf(m[1]) < 0) unknown.push(m[1]);
      var opens = (body.match(/\{\{#if \w+\}\}/g) || []).length, closes = (body.match(/\{\{\/if\}\}/g) || []).length;
      var msg = unknown.length ? d.unknown + ' ' + unknown.map(function (n) { return '{{' + n + '}}'; }).join(', ')
        : opens !== closes ? '{{#if}}: ' + opens + ' · {{/if}}: ' + closes : '';
      live.classList.toggle('is-bad', Boolean(msg));
      live.textContent = msg || (dirty ? '● ' + d.dirty : '');
    };
    var t; ta.addEventListener('input', function () { clearTimeout(t); t = setTimeout(check, 250); });
    check();
    form.addEventListener('submit', function () { leaving = true; setTimeout(function () { leaving = false; }, 1500); });
    addEventListener('beforeunload', function (e) { if (dirty && !leaving) { e.preventDefault(); e.returnValue = d.leave; } });

    // Tap a field name to insert it at the cursor
    var hint = document.querySelector('[data-ux7-insert-hint]'); if (hint) hint.hidden = false;
    document.querySelectorAll('[data-ux7-field]').forEach(function (c) {
      c.setAttribute('role', 'button'); c.tabIndex = 0;
      var put = function () {
        var s = ta.selectionStart, e = ta.selectionEnd, txt = '{{' + c.dataset.ux7Field + '}}';
        ta.focus(); ta.setRangeText(txt, s, e, 'end'); check();
      };
      c.addEventListener('click', put);
      c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); put(); } });
    });
  })();
})();
} catch (e) { if (window.console) console.error("ux layer 7", e); }

/* --- UX layer 8 --- */
try {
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
    var parse = function (v) { // mirrors src/format.js parseAmount
      var raw = String(v || '').replace(/(rd|us)?\$|dop|usd|\s/gi, '');
      if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(raw)) raw = raw.replace(/\./g, '').replace(',', '.'); else raw = raw.replace(/,/g, '');
      return /^\d+(\.\d+)?$/.test(raw) ? Number(raw) : NaN;
    };
    var show = function () {
      if (!sal.value.trim()) { echo.textContent = ''; sal.setCustomValidity(''); return; }
      var n = parse(sal.value);
      if (isFinite(n) && n > 0) {
        echo.textContent = ldT('Lo entendemos como: RD$', 'We read it as: RD$', 'Wir lesen: RD$') + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ldT(' al mes', ' per month', ' pro Monat');
        sal.setCustomValidity('');
      } else {
        echo.textContent = '';
        sal.setCustomValidity(ldT('Escriba solo el monto mensual, por ejemplo 45,000', 'Enter only the monthly amount, for example 45,000', 'Geben Sie nur den Monatsbetrag ein, zum Beispiel 45,000'));
      }
    };
    sal.addEventListener('input', show); show();
    var a = sev.querySelector('#inicio'), z = sev.querySelector('#fin');
    var dates = function () {
      z.setCustomValidity(a.value && z.value && z.value <= a.value ? ldT('La fecha de salida debe ser posterior a la de ingreso', 'The end date must be after the start date', 'Das Austrittsdatum muss nach dem Eintrittsdatum liegen') : '');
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
} catch (e) { if (window.console) console.error("ux layer 8", e); }

/* --- UX layer 9 --- */
try {
// UX agent 9: accessibility stopgaps applied at runtime. Each block names the source fix for the file's owner.
(function () {
  'use strict';
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // One polite live region for announcements that the page shows only visually
  var live = document.createElement('div');
  live.className = 'a11y9-live'; live.setAttribute('aria-live', 'polite'); live.setAttribute('role', 'status');
  document.body.appendChild(live);
  var sayT = 0;
  var say = function (text) { clearTimeout(sayT); live.textContent = ''; sayT = setTimeout(function () { live.textContent = text; }, 120); };

  // Reduced motion: scripted "smooth" scrolling becomes instant (source: app.js scrollIntoView calls)
  if (calm && Element.prototype.scrollIntoView) {
    var siv = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (o) {
      if (o && typeof o === 'object' && o.behavior === 'smooth') o = Object.assign({}, o, { behavior: 'auto' });
      return siv.call(this, o);
    };
  }

  // Landmarks: content outside header/main/footer gets a named region (source: top.ejs, bottom.ejs)
  var region = function (sel, role, label) { document.querySelectorAll(sel).forEach(function (n) { if (!n.getAttribute('role')) n.setAttribute('role', role); if (label && !n.getAttribute('aria-label')) n.setAttribute('aria-label', label); }); };
  region('.lang-offer', 'region', 'Language');
  region('.secure-strip', 'region', ldT('Área segura', 'Secure area', 'Sicherer Bereich'));
  var lia = document.querySelector('body > details.lia');
  if (lia) { var aside = document.createElement('aside'); aside.setAttribute('aria-label', lia.getAttribute('aria-label') || ldT('Ayuda', 'Help', 'Hilfe')); lia.parentNode.insertBefore(aside, lia); aside.appendChild(lia); }
  // A preview that scrolls must be reachable with the keyboard (source: library template views, #vista-previa)
  document.querySelectorAll('#vista-previa').forEach(function (n) { if (n.scrollHeight > n.clientHeight + 4 && !n.hasAttribute('tabindex')) { n.tabIndex = 0; n.setAttribute('role', 'region'); n.setAttribute('aria-label', ldT('Vista previa del documento', 'Document preview', 'Dokumentvorschau')); } });

  // Result message present at page load is not read by screen readers: repeat it (source: top.ejs flash)
  var flash = document.querySelector('.flash-toast .flash-text') || document.querySelector('.flash-toast p');
  if (flash) setTimeout(function () { say(flash.textContent.trim()); }, 600);

  // Quick search: the header control behaves as a button and results are announced (source: top.ejs, app.js)
  var findBtn = document.querySelector('[data-find]');
  if (findBtn) {
    findBtn.setAttribute('role', 'button'); findBtn.setAttribute('aria-haspopup', 'dialog');
    findBtn.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); findBtn.click(); } });
    document.querySelectorAll('[data-open-find]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); findBtn.click(); }); });
    var wired = false;
    var wire = function () {
      var dlg = document.querySelector('dialog.find'); if (!dlg || wired) return; wired = true;
      var input = dlg.querySelector('input'), list = dlg.querySelector('.find-list');
      dlg.setAttribute('aria-label', findBtn.dataset.findTitle || ldT('Buscar', 'Search', 'Suchen'));
      list.id = list.id || 'find-list';
      input.setAttribute('role', 'combobox'); input.setAttribute('aria-controls', list.id); input.setAttribute('aria-expanded', 'true'); input.setAttribute('aria-autocomplete', 'list');
      var sync = function () {
        var rows = list.querySelectorAll('.find-row'), on = null;
        list.querySelectorAll('.find-group').forEach(function (g) { g.setAttribute('role', 'presentation'); });
        rows.forEach(function (r, i) { r.id = 'find-row-' + i; var sel = r.classList.contains('on'); r.setAttribute('aria-selected', String(sel)); if (sel) on = r; });
        if (on) input.setAttribute('aria-activedescendant', on.id); else input.removeAttribute('aria-activedescendant');
        if (list.querySelector('.find-none')) list.removeAttribute('role'); else list.setAttribute('role', 'listbox');
        return rows.length;
      };
      var countT = 0;
      new MutationObserver(function (muts) {
        var n = sync();
        if (!muts.some(function (m) { return m.type === 'childList'; })) return;
        clearTimeout(countT);
        countT = setTimeout(function () {
          var none = list.querySelector('.find-none p');
          say(none ? none.textContent : n === 1 ? ldT('1 resultado', '1 result', '1 Ergebnis') : n + ldT(' resultados', ' results', ' Ergebnisse'));
        }, 500);
      }).observe(list, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
      sync();
    };
    new MutationObserver(wire).observe(document.body, { childList: true });
    wire();
  }

  // Legal-term popovers: the definition is announced, and its link is reachable with Tab (source: app.js "term-pop")
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button.term'); if (!b) return;
    setTimeout(function () { var pop = document.getElementById('term-pop'); if (pop && !pop.hidden && b.getAttribute('aria-expanded') === 'true') say(b.dataset.t + ': ' + b.dataset.s); }, 60);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var pop = document.getElementById('term-pop'); if (!pop || pop.hidden) return;
    var a = pop.querySelector('a'), cur = document.querySelector('button.term[aria-expanded="true"]');
    if (!a || !cur) return;
    if (document.activeElement === cur && !e.shiftKey) { e.preventDefault(); a.focus(); }
    else if (document.activeElement === a) { e.preventDefault(); cur.focus(); if (!e.shiftKey) cur.click(); }
  });
  var tp = function () { var pop = document.getElementById('term-pop'); if (pop) pop.querySelectorAll('a').forEach(function (a) { if (a.textContent.trim() === '→') a.setAttribute('aria-label', ldT('Ver en el glosario: ', 'See in the glossary: ', 'Im Glossar ansehen: ') + (a.getAttribute('aria-label') || '').replace(/^.*: /, '')); }); };
  document.addEventListener('click', function () { setTimeout(tp, 80); });

  // Live conversation: new messages, "news on this case" and a lost connection are announced in words,
  // so the chime is never the only signal (source: app.js live conversation, partials/thread.ejs)
  var thread = document.querySelector('[data-thread]');
  if (thread) {
    new MutationObserver(function (muts) {
      muts.forEach(function (m) { m.addedNodes.forEach(function (li) {
        if (li.nodeType !== 1 || !li.classList.contains('msg')) return;
        var who = li.querySelector('.msg-meta strong'), body = li.querySelector('.msg-body');
        say((li.classList.contains('msg-mine') ? ldT('Mensaje enviado', 'Message sent', 'Nachricht gesendet') : ldT('Mensaje nuevo de ', 'New message from ', 'Neue Nachricht von ') + (who ? who.textContent : '')) + (body && !li.classList.contains('msg-mine') ? ': ' + body.textContent.slice(0, 300) : ''));
      }); });
    }).observe(thread, { childList: true });
    var dot = thread.parentNode.querySelector('.live-dot');
    if (dot) {
      var note = document.createElement('span'); note.hidden = true; note.textContent = ldT(' (sin conexión: reintentando; recargue la página si continúa)', ' (offline: retrying; reload the page if it continues)', ' (offline: neuer Versuch läuft; laden Sie die Seite neu, falls es anhält)'); dot.appendChild(note);
      new MutationObserver(function () { var off = dot.classList.contains('off'); if (off === !note.hidden) return; note.hidden = !off; if (off) say(ldT('Se perdió la conexión en vivo con la conversación.', 'The live connection to the conversation was lost.', 'Die Live-Verbindung zum Gespräch wurde unterbrochen.')); }).observe(dot, { attributes: true, attributeFilter: ['class'] });
    }
    new MutationObserver(function (muts) { muts.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1 && n.classList.contains('case-news')) n.setAttribute('role', 'status'); if (n.nodeType === 1 && n.classList.contains('new-pill')) say(n.textContent.replace(/[^\p{L}\p{N} ]/gu, '').trim()); }); }); }).observe(document.body, { childList: true, subtree: true });
  }

  // Uploads: "uploading…" is announced (source: app.js uploads; add aria-live to .drop-title)
  document.querySelectorAll('form[data-drop] .drop-title').forEach(function (n) { n.setAttribute('aria-live', 'polite'); });

  // Success messages wait while they are being read: hovering or focusing keeps them (source: app.js flash-toast)
  document.querySelectorAll('.flash-toast').forEach(function (n) {
    var keep = function () { n.classList.remove('is-leaving'); };
    new MutationObserver(function () { if (n.classList.contains('is-leaving') && (n.matches(':hover') || n.contains(document.activeElement))) keep(); }).observe(n, { attributes: true, attributeFilter: ['class'] });
    n.addEventListener('pointerenter', keep); n.addEventListener('focusin', keep);
  });
})();
} catch (e) { if (window.console) console.error("ux layer 9", e); }

/* --- UX layer 10 --- */
try {
// UX agent 10: services catalog (/servicios) and the shared shell (tab bar, help bubble)
(function () {
  'use strict';
  var doc = document, body = doc.body;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Catalog: areas collapsed to a short list, hash links open the right area ----------
  var cat = doc.querySelector('[data-cat]');
  if (cat) {
    var groups = [].slice.call(cat.querySelectorAll('[data-cat-group]'));
    var setOpen = function (g, open) {
      g.classList.toggle('is-open', open);
      var btn = g.querySelector('[data-cat-more]');
      if (btn) { btn.setAttribute('aria-expanded', String(open)); btn.textContent = open ? btn.dataset.opened : btn.dataset.closed; }
    };
    groups.forEach(function (g) {
      var btn = g.querySelector('[data-cat-more]');
      if (!btn) return;
      btn.hidden = false;
      btn.addEventListener('click', function () {
        var open = !g.classList.contains('is-open');
        setOpen(g, open);
        if (open) { var next = g.querySelectorAll('.cat-row')[3]; var a = next && next.querySelector('a'); if (a) a.focus({ preventScroll: true }); }
        else if (g.getBoundingClientRect().top < 0) g.scrollIntoView({ block: 'start' });
      });
    });
    cat.classList.add('is-ready'); document.body.classList.add('h-cat-ready');

    var flashTimer;
    var go = function (smooth) {
      var id = decodeURIComponent(location.hash.slice(1));
      if (!id) return;
      var t = doc.getElementById(id);
      if (!t || !cat.contains(t)) return;
      // A search in progress holds the target in its results, or hides it: clear it first
      var box = doc.getElementById('cat-q');
      if (box && box.value) { box.value = ''; box.dispatchEvent(new Event('input', { bubbles: true })); }
      var g = t.closest('[data-cat-group]');
      if (!g) return;
      setOpen(g, true);
      t.scrollIntoView({ block: 'start', behavior: smooth && !reduce ? 'smooth' : 'auto' });
      if (t !== g) {
        clearTimeout(flashTimer);
        cat.querySelectorAll('.is-target').forEach(function (x) { x.classList.remove('is-target'); });
        t.classList.add('is-target');
        flashTimer = setTimeout(function () { t.classList.remove('is-target'); }, 4000);
      }
      var focusEl = t === g ? g.querySelector('h2') : t.querySelector('a');
      if (focusEl) { if (t === g) focusEl.setAttribute('tabindex', '-1'); focusEl.focus({ preventScroll: true }); }
    };
    addEventListener('hashchange', function () { go(true); });
    if (location.hash && !(history.state && history.state.svcQ)) { go(false); addEventListener('load', function () { go(false); }); }

    // Search suggestions: one tap fills the box
    var try_ = doc.querySelector('[data-cat-try]'), q = doc.getElementById('cat-q');
    if (try_ && q) {
      try_.hidden = false;
      try_.addEventListener('click', function (e) {
        var b = e.target.closest('[data-cat-q]'); if (!b) return;
        q.value = b.dataset.catQ; q.dispatchEvent(new Event('input', { bubbles: true }));
        var first = cat.querySelector('[data-filter-item]:not([hidden]) a'); if (first) first.focus({ preventScroll: true });
        q.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
      });
      // A link such as /servicios?q=marca starts with the search filled in
      // (on the way back to a search changed since, the filter above restores the words from the history entry)
      var kept = history.state && typeof history.state.svcQ === 'string';
      var pre = kept ? '' : new URLSearchParams(location.search).get('q');
      // (this deferred script runs before DOMContentLoaded, when the filter above starts listening: search after it)
      if (pre && !location.hash) {
        q.value = pre.slice(0, 60);
        var preFind = function () { q.dispatchEvent(new Event('input', { bubbles: true })); };
        if (doc.readyState === 'complete') preFind(); else doc.addEventListener('DOMContentLoaded', preFind);
      }
      // Enter on a phone keyboard: put the results in view instead of doing nothing
      q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); q.blur(); var c = doc.querySelector('.cat-find .filter-count'); (c || cat).scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); } });
    }

    // The saved row follows the 🔖 buttons without reloading
    var row = doc.querySelector('[data-cat-saved]');
    if (row) {
      var paint = function () {
        var list = []; try { list = JSON.parse(localStorage.getItem('ld-saved')) || []; } catch (e) { /* private mode */ }
        [].slice.call(row.querySelectorAll('a')).forEach(function (a) { a.remove(); });
        while (row.lastChild && row.lastChild.nodeType === 3) row.removeChild(row.lastChild);
        list.slice(0, 6).forEach(function (x) { var a = doc.createElement('a'); a.className = 'saved-chip'; a.textContent = x.name; a.href = '#' + encodeURIComponent(x.id); row.append(' ', a); });
        row.hidden = !list.length;
      };
      setTimeout(paint, 0);
      cat.addEventListener('click', function (e) { if (e.target.closest('[data-save]')) setTimeout(paint, 0); });
    }
  }

  // ---------- Help bubble: close button, and a way to put it away for this visit ----------
  var lia = doc.querySelector('[data-lia]');
  if (lia) {
    var hiddenKey = 'ld-help-hidden', gone = false;
    try { gone = sessionStorage.getItem(hiddenKey) === '1'; } catch (e) { /* private mode */ }
    if (gone) lia.hidden = true;
    var sum = lia.querySelector('summary');
    lia.addEventListener('toggle', function () { if (sum) sum.setAttribute('aria-expanded', String(lia.open)); });
    lia.addEventListener('click', function (e) {
      if (e.target.closest('[data-lia-close]')) { lia.open = false; if (sum) sum.focus(); }
      var h = e.target.closest('[data-lia-hide]');
      if (h) {
        lia.open = false; lia.hidden = true;
        try { sessionStorage.setItem(hiddenKey, '1'); } catch (err) { /* private mode */ }
        var note = doc.createElement('p'); note.className = 'ux10-note'; note.setAttribute('role', 'status'); note.textContent = h.dataset.done;
        body.appendChild(note); setTimeout(function () { note.remove(); }, 5000);
      }
    });
  }

  // ---------- Phone: scrolling down tucks the help bubble into the edge; scrolling up brings it back ----------
  if (lia) {
    var lastY = scrollY, tick = false;
    addEventListener('scroll', function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () {
        tick = false;
        var y = scrollY, d = y - lastY;
        if (Math.abs(d) < 8) return;
        body.classList.toggle('ux10-down', d > 0 && y > 200);
        lastY = y;
      });
    }, { passive: true });
    lia.addEventListener('toggle', function () { if (lia.open) body.classList.remove('ux10-down'); });
  }

  // ---------- Phone: while the keyboard is up, the fixed bar and bubble step aside ----------
  var typing = function (el) { return el && el.matches && el.matches('input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=submit]):not([type=button]), textarea, select'); };
  doc.addEventListener('focusin', function (e) { if (typing(e.target)) body.classList.add('ux10-typing'); });
  doc.addEventListener('focusout', function () { setTimeout(function () { if (!typing(doc.activeElement)) body.classList.remove('ux10-typing'); }, 80); });

  // ---------- The "new message" pill and the help bubble never share a spot ----------
  if (window.MutationObserver) {
    new MutationObserver(function () { body.classList.toggle('ux10-pill', !!doc.querySelector('body > .new-pill')); }).observe(body, { childList: true });
  }
})();
} catch (e) { if (window.console) console.error("ux layer 10", e); }


/* ===== Leo alive: the inline owl reacts to the visitor ===== */
(function () {
  'use strict';
  var stages = [].slice.call(document.querySelectorAll('[data-leo]'));
  if (!stages.length) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var snd = function (n) { if (window.LegalSound) window.LegalSound.play(n); };
  var SAY = {
    pet: ldT(['Uh-uh… ¡gracias!', 'Justo ahí.', 'Qué amable. Ahora dígame, ¿en qué le ayudo?'], ['Hoo-hoo… thank you!', 'That is the spot.', 'You are kind. Now, how can I help?'], ['Hu-hu… danke!', 'Genau da.', 'Wie freundlich. Nun sagen Sie mir: Wie kann ich helfen?']),
    wake: ldT(['¡Solo descansaba los ojos!', '¡Despierto! Nuestra oficina nunca cierra.'], ['I was only resting my eyes!', 'Awake! Our office never closes.'], ['Ich habe nur kurz die Augen ausgeruht!', 'Wach! Unser Büro schließt nie.']),
    dizzy: ldT(['Uy… todo me da vueltas.', '¡Una más y salgo volando!'], ['Whoa… everything is spinning.', 'One more and I take off!'], ['Oh… alles dreht sich.', 'Noch einmal, und ich fliege davon!']),
    pass: ldT(['No miro. Su contraseña es solo suya.'], ['I am not looking. Your password is yours alone.'], ['Ich schaue nicht hin. Ihr Passwort gehört nur Ihnen.']),
    drag: ldT(['¡Eh, que yo vuelo solo!', 'Bájeme con cuidado, por favor.'], ['Hey, I can fly on my own!', 'Put me down gently, please.'], ['He, ich kann allein fliegen!', 'Bitte setzen Sie mich sanft ab.']),
    worry: ldT(['Falta algo. Mire el campo marcado en rojo.'], ['Something is missing. Look at the field marked in red.'], ['Es fehlt etwas. Sehen Sie sich das rot markierte Feld an.'])
  };
  var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };

  stages.forEach(function (stage) {
    var leo = stage.querySelector('.leo-live'), img = stage.querySelector('.guide-bird');
    if (!leo) return;
    var guide = stage.closest('[data-lia-guide]'), text = guide && guide.querySelector('[data-lia-text]');
    var set = function (k, v) { leo.style.setProperty(k, v); };
    var timers = {};
    var flash = function (cls, ms) {
      leo.classList.remove(cls); void leo.getBoundingClientRect(); leo.classList.add(cls);
      clearTimeout(timers[cls]); timers[cls] = setTimeout(function () { leo.classList.remove(cls); }, ms);
    };
    // A line in his speech bubble that gives way to the page's own text again
    var saidAt = 0, original = null;
    var say = function (kind) {
      if (window.Leo && window.Leo.event) return;   // his mind (leo.js) decides what he says
      if (!text || Date.now() - saidAt < 3500 || (guide && Date.now() - (guide._hintAt || 0) < 10000)) return;
      saidAt = Date.now();
      if (original === null) original = text.textContent;
      var mine = pick(SAY[kind]); text.textContent = mine;
      setTimeout(function () { if (text.textContent === mine) { text.textContent = original; } original = null; }, 3200);
    };

    // Other code swaps the picture for a special pose (celebrating, reading…).
    if (img) {
      new MutationObserver(function () {
        // He stays alive: the pose becomes an expression (leo.js reads data-pose)
        var m = /mascota-([a-z]+)\.svg/.exec(img.getAttribute('src') || '');
        if (m) stage.dataset.pose = m[1];
      }).observe(img, { attributes: true, attributeFilter: ['src'] });
    }

    // --- Eyes and head follow the pointer, or the field being typed in ---
    var look = function (x, y) {
      var r = leo.getBoundingClientRect(); if (!r.width) return;
      var cx = r.left + r.width / 2, cy = r.top + r.height * 0.38;
      var dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, reach = Math.min(1, d / 160);
      set('--px', (dx / d * 3.4 * reach).toFixed(2) + 'px'); set('--py', (dy / d * 2.6 * reach).toFixed(2) + 'px');
      set('--hr', (Math.max(-1, Math.min(1, dx / 260)) * 6).toFixed(2) + 'deg');
      set('--hy', (Math.max(-1, Math.min(1, dy / 300)) * 2).toFixed(2) + 'px');
      leo.classList.toggle('is-curious', d < 150);
    };
    var lastMove = 0;
    if (!calm) {
      document.addEventListener('pointermove', function (e) {
        if (e.timeStamp - lastMove < 40) return; lastMove = e.timeStamp;
        if (!focusLook) look(e.clientX, e.clientY);
        wake();
      }, { passive: true });
    }

    // --- Blinking, at uneven intervals, sometimes twice ---
    var blink = function () {
      if (!leo.classList.contains('is-asleep')) {
        flash('blink', 130);
        if (Math.random() < 0.25) setTimeout(function () { flash('blink', 110); }, 260);
      }
      var pace = (window.Leo && window.Leo.state) ? window.Leo.state().blink : 4100;   // livelier mood, quicker blinks
      setTimeout(blink, pace * 0.55 + Math.random() * pace * 0.9);
    };
    if (!calm) setTimeout(blink, 1500);

    // --- Falls asleep when nothing happens, wakes with a start ---
    var idle, deep;
    var wake = function () {
      var was = leo.classList.contains('is-asleep');
      leo.classList.remove('is-sleepy', 'is-asleep');
      if (was) { flash('is-startle', 500); snd('hoot'); say('wake'); }
      clearTimeout(idle); clearTimeout(deep);
      if (calm) return;
      idle = setTimeout(function () { leo.classList.add('is-sleepy'); }, 30000);
      deep = setTimeout(function () { leo.classList.remove('is-sleepy'); leo.classList.add('is-asleep'); }, 42000);
    };
    wake();
    ['keydown', 'scroll', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, wake, { passive: true }); });

    // --- A wave the first time he comes into view ---
    if (!calm && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en2) { if (en2.isIntersecting) { setTimeout(function () { flash('is-wave', 1600); }, 500); io.disconnect(); } });
      }, { threshold: 0.6 });
      io.observe(leo);
    }

    // --- Petting (rubbing back and forth), tapping, and picking him up ---
    var strokes = 0, lastX = null, dir = 0, strokeTimer, down = null, dragged = false, taps = 0, tapTimer;
    var heart = function () {
      var h = document.createElement('span'); h.className = 'leo-heart'; h.textContent = pick(['💛', '💙', '❤️']);
      h.setAttribute('aria-hidden', 'true'); h.style.setProperty('--hx', (Math.random() * 60 - 30).toFixed(0) + 'px');
      stage.appendChild(h); setTimeout(function () { h.remove(); }, 1150);
    };
    leo.addEventListener('pointermove', function (e) {
      if (down) {
        var mx = e.clientX - down.x, my = e.clientY - down.y;
        if (!dragged && Math.hypot(mx, my) > 8) { dragged = true; leo.classList.add('is-drag'); say('drag'); }
        if (dragged) {
          var lim = 70, k = function (v) { return Math.max(-lim, Math.min(lim, v)); };
          var s = 200 / leo.getBoundingClientRect().width;
          set('--dx', (k(mx) * s).toFixed(1) + 'px'); set('--dy', (k(my) * s).toFixed(1) + 'px'); set('--dr', (k(mx) / 6).toFixed(1) + 'deg');
        }
        return;
      }
      if (lastX !== null) {
        var d = Math.sign(e.clientX - lastX);
        if (d && d !== dir && Math.abs(e.clientX - lastX) > 1) { dir = d; strokes++; }
      }
      lastX = e.clientX;
      clearTimeout(strokeTimer); strokeTimer = setTimeout(function () { strokes = 0; leo.classList.remove('is-happy'); }, 900);
      if (strokes >= 4 && !calm) {
        if (!leo.classList.contains('is-happy')) { leo.classList.add('is-happy'); snd('hoot'); say('pet'); }
        if (strokes % 2 === 0) heart();
      }
    });
    leo.addEventListener('pointerleave', function () { lastX = null; });
    leo.addEventListener('pointerdown', function (e) {
      if (calm) return;
      down = { x: e.clientX, y: e.clientY }; dragged = false;
      try { leo.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
      leo.classList.remove('is-back');
    });
    var release = function () {
      if (!down) return; down = null;
      if (dragged) {
        leo.classList.remove('is-drag'); leo.classList.add('is-back');
        set('--dx', '0px'); set('--dy', '0px'); set('--dr', '0deg');
        setTimeout(function () { leo.classList.remove('is-back'); }, 650);
        return;
      }
      // A tap: hop. Three quick taps: a full spin, and he gets dizzy.
      taps++; clearTimeout(tapTimer); tapTimer = setTimeout(function () { taps = 0; }, 700);
      snd('hoot');
      if (taps >= 3) { taps = 0; flash('is-spin', 950); setTimeout(function () { flash('is-dizzy', 1500); say('dizzy'); }, 950); } else { flash('is-hop', 600); }
    };
    leo.addEventListener('pointerup', release); leo.addEventListener('pointercancel', release);

    // --- Forms: he watches what is typed, nods along, never looks at passwords, worries about mistakes ---
    var focusLook = false, keys = 0;
    document.addEventListener('focusin', function (e) {
      var f = e.target;
      if (!f.matches || !f.matches('input, textarea, select')) return;
      if (f.type === 'password') { leo.classList.add('is-cover'); say('pass'); focusLook = true; return; }
      if (calm) return;
      focusLook = true; var r = f.getBoundingClientRect(); look(r.left + Math.min(r.width, 160), r.top + r.height / 2);
    });
    document.addEventListener('focusout', function (e) {
      if (e.target.type === 'password') leo.classList.remove('is-cover', 'is-peek');
      focusLook = false;
    });
    document.addEventListener('input', function (e) {
      var f = e.target; if (!f.matches || !f.matches('input, textarea')) return;
      if (f.type === 'password') {
        // "Show password" buttons turn the field into text: then he may peek
        return;
      }
      if (calm) return;
      // He nods when a thought lands (the end of a sentence, or a pause), not to the rhythm of the keys
      keys++; clearTimeout(timers.beat);
      if (/[.!?…\n]/.test(e.data || '') || e.inputType === 'insertLineBreak') { if (keys > 8) flash('is-nod', 520); keys = 0; }
      else timers.beat = setTimeout(function () { if (keys > 14) { flash('is-nod', 520); keys = 0; } }, 1300);
      var r = f.getBoundingClientRect(), frac = Math.min(1, (f.value || '').length / 40);
      look(r.left + r.width * (0.15 + 0.7 * frac), r.top + r.height / 2);
    });
    document.addEventListener('invalid', function () { if (!calm) flash('is-worried', 1400); say('worry'); }, true);
    if (document.querySelector('.errors li, .field-error')) setTimeout(function () { if (!calm) flash('is-worried', 1400); }, 600);

    // --- Fast scrolling ruffles his feathers and he follows the page with his eyes ---
    var lastY = window.scrollY, lastT = 0;
    if (!calm) {
      window.addEventListener('scroll', function () {
        var now = Date.now(), dy = window.scrollY - lastY;
        if (now - lastT < 80) return;
        var speed = Math.abs(dy) / (now - lastT || 1);
        set('--py', (Math.sign(dy) * 2.4).toFixed(1) + 'px');
        if (speed > 2.2) flash('is-wind', 700);
        lastY = window.scrollY; lastT = now;
      }, { passive: true });
    }
  });
})();

/* ===== Calm: show only what is needed, when it is needed ===== */
(function () {
  'use strict';
  var doc = document, phone = matchMedia('(max-width: 760px)').matches;

  // The footer's link lists fold away on a phone (the tab bar already takes people where they go most)
  if (matchMedia('(max-width: 640px)').matches) [].forEach.call(doc.querySelectorAll('details.foot-fold'), function (d) { d.open = false; });
  // On wider screens the lists stay open and their titles are plain headings: no tab stop, and Enter cannot fold them
  var foldMq = matchMedia('(max-width: 640px)');
  var foldKeys = function () { [].forEach.call(doc.querySelectorAll('details.foot-fold > summary'), function (s) { if (foldMq.matches) s.removeAttribute('tabindex'); else { s.setAttribute('tabindex', '-1'); s.parentNode.open = true; } }); };
  foldKeys(); if (foldMq.addEventListener) foldMq.addEventListener('change', foldKeys);
  doc.addEventListener('click', function (e) { var s = e.target.closest && e.target.closest('details.foot-fold > summary'); if (s && !foldMq.matches) e.preventDefault(); });

  // One Leo at a time: while he is on the page ready to talk, his floating button steps aside
  var pill = doc.querySelector('[data-lia]');
  if (pill && 'IntersectionObserver' in window) {
    var seen = 0, away = function () { pill.classList.toggle('is-away', seen > 0 && !pill.open); };
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var was = !!e.target._seen; e.target._seen = e.isIntersecting; seen += (e.isIntersecting ? 1 : 0) - (was ? 1 : 0); }); away(); }, { threshold: 0.6 });
    [].forEach.call(doc.querySelectorAll('[data-lia-guide]'), function (g) { if (g.querySelector('[data-leo-talk]')) io.observe(g); });
    pill.addEventListener('toggle', away);
  }

  // A case on a phone: its sections become tabs, one on screen at a time, opening on the one that matters now
  var jump = doc.querySelector('.case-jump');
  if (jump && phone) {
    var links = [].slice.call(jump.querySelectorAll('a[href^="#"]'));
    var panels = links.map(function (a) { return doc.getElementById(a.getAttribute('href').slice(1)); });
    if (links.length > 1 && panels.every(Boolean)) {
      jump.classList.add('is-tabs');
      var show = function (i) {
        panels.forEach(function (p, j) { p.classList.toggle('calm-off', j !== i); });
        links.forEach(function (a, j) { if (j === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      };
      var find = function (hash) {
        var t = hash && hash.length > 1 && doc.getElementById(decodeURIComponent(hash.slice(1)));
        if (!t) return -1;
        for (var i = 0; i < panels.length; i++) if (panels[i] === t || panels[i].contains(t)) return i;
        return -1;
      };
      var first = find(location.hash);
      if (first < 0) { var lead = doc.querySelector('.leo-now a[href^="#"]'); first = lead ? find(lead.getAttribute('href')) : -1; }
      show(first < 0 ? 0 : first);
      if (find(location.hash) >= 0) setTimeout(function () { var t = doc.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView(); }, 0);
      doc.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
        var i = find(a.getAttribute('href')); if (i < 0) return;
        show(i);
        if (jump.contains(a)) { e.preventDefault(); history.replaceState(null, '', a.getAttribute('href')); }
      });
      addEventListener('hashchange', function () { var i = find(location.hash); if (i >= 0) show(i); });
    }
  }

  // Starting a case: first the case, then (one tap later) the person's details. Nothing is hidden if there
  // is anything there to see: an error, something already filled in, or no second part at all.
  var form = doc.querySelector('form[data-calm-steps]');
  var fromHome = false; if (form) try { fromHome = sessionStorage.getItem('juris-inicio') === '1'; sessionStorage.removeItem('juris-inicio'); } catch (x) { /* storage off */ }
  if (form) {
    var sets = form.querySelectorAll('fieldset');
    var rest = sets.length > 1 ? [].filter.call(form.children, function (el) { return el !== sets[0] && el.tagName !== 'INPUT' && (sets[0].compareDocumentPosition(el) & 4); }) : [];
    var filled = rest.some(function (el) { return [].some.call(el.querySelectorAll('input:not([type=hidden]):not([type=checkbox]), select'), function (f) { return f.value; }) || el.querySelector('input[type=checkbox]:checked'); });
    if (rest.length && !filled && !doc.querySelector('[data-errors], .errors, .pk-existing, .field-error')) {
      var bar = doc.createElement('div'); bar.className = 'calm-next';
      var btn = doc.createElement('button'); btn.type = 'button'; btn.className = 'btn btn-block'; btn.textContent = form.dataset.calmNext + ' →';
      var note = doc.createElement('p'); note.className = 'hint'; note.textContent = form.dataset.calmThen;
      bar.append(btn, note); sets[0].after(bar);
      rest.forEach(function (el) { el.classList.add('calm-off'); });
      var reveal = function (focus) {
        if (!bar.parentNode) return;
        bar.remove(); rest.forEach(function (el) { el.classList.remove('calm-off'); el.classList.add('calm-in'); });
        if (focus) { var f = rest[0].querySelector('input, select, textarea'); if (f) f.focus({ preventScroll: true }); rest[0].scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
      };
      btn.addEventListener('click', function () {
        // the case comes first: if no service is chosen yet, the form's own message says so
        var need = sets[0].querySelector(':invalid');
        if (need && need.reportValidity && !need.reportValidity()) return;
        reveal(true);
      });
      form.addEventListener('invalid', function (e) { if (!sets[0].contains(e.target)) reveal(false); }, true);
      form.addEventListener('submit', function () { reveal(false); }, true);
      // The case was already told on the home page (home-start.js): straight to the person's details
      if (fromHome) { var onward = function () { if (!sets[0].querySelector(':invalid')) reveal(true); }; if (doc.readyState === 'complete') onward(); else addEventListener('load', function () { setTimeout(onward, 0); }); }
    }
  }
})();


/* ===== Calm layer 1: home page ===== */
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


/* ===== Calm layer 2: services, areas and a service ===== */
// Calm 2: finding and reading about a service.
(function () {
  'use strict';
  var doc = document;
  var phone = window.matchMedia ? matchMedia('(max-width: 640px)') : { matches: false };

  // Catalogue on a phone: a closed area shows one service, so "show more" continues at the second
  var cat = doc.querySelector('[data-cat]');
  if (cat) {
    cat.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('[data-cat-more]');
      if (!btn || !phone.matches) return;
      var g = btn.closest('[data-cat-group]');
      if (!g || !g.classList.contains('is-open')) return;
      var next = g.querySelectorAll('.cat-row')[1];
      var a = next && next.querySelector('a');
      if (a) a.focus({ preventScroll: true });
    });
  }

  // Area page: the first few services, the rest on request
  var list = doc.querySelector('[data-a2-list]');
  var more = doc.querySelector('[data-a2-more]');
  if (list && more) {
    list.classList.add('is-ready');
    more.hidden = false;
    more.addEventListener('click', function () {
      var open = !list.classList.contains('is-open');
      var rows = [].slice.call(list.querySelectorAll('.a2-row'));
      var firstNew = open ? rows.filter(function (r) { return !r.offsetParent; })[0] : null;
      list.classList.toggle('is-open', open);
      more.setAttribute('aria-expanded', String(open));
      more.textContent = open ? more.dataset.opened : more.dataset.closed;
      if (open) { var a = firstNew && firstNew.querySelector('a'); if (a) a.focus({ preventScroll: true }); }
      else if (list.getBoundingClientRect().top < 0) (doc.getElementById('servicios') || list).scrollIntoView({ block: 'start' });
    });
  }

  // A link straight to a folded section opens it
  var openHash = function () {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    var t; try { t = doc.getElementById(id); } catch (e) { return; }
    var d = t && t.closest('details.c2-fold, details.fold');
    if (d) d.open = true;
  };
  addEventListener('hashchange', openHash);
  openHash();
})();


/* ===== Calm layer 3: starting a case and getting in ===== */
/* Calm 3: starting a case and getting in. Loaded after app.js on every page; everything here is optional
   polish (without it the pages show everything). */
(function () {
  'use strict';
  var doc = document;

  // ---- The service picker on a phone: the 13 areas wait behind one control ----
  var tiles = doc.querySelector('[data-pk-tiles]'), fold = tiles && tiles.querySelector('[data-calm3-areas]');
  var pk = tiles && tiles.closest('[data-pk]');
  if (fold && pk && pk.classList.contains('pk-js')) {
    var open = function (on) {
      tiles.classList.toggle('is-open', on);
      fold.setAttribute('aria-expanded', on ? 'true' : 'false');
    };
    fold.hidden = false;
    tiles.classList.add('calm3-fold');
    open(false);
    fold.addEventListener('click', function () {
      var on = fold.getAttribute('aria-expanded') !== 'true';
      open(on);
      if (on) { var first = tiles.querySelector('.pk-tile'); if (first && first.offsetParent) first.focus({ preventScroll: true }); }
    });
    // Coming back from an area or from "no results" lands on the grid (the picker focuses a tile there), so it must be open.
    // Capture phase: this runs before the picker's own handler looks for the tile to focus.
    pk.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-pk-back]');
      if (b) open(true);
    }, true);
  }

  // ---- Leo's live bubble: full size where he is introduced, a slim strip once it sticks to the top ----
  var guide = doc.querySelector('.guide-live');
  if (guide && 'IntersectionObserver' in window) {
    var mark = doc.createElement('span'); mark.className = 'calm3-mark'; mark.setAttribute('aria-hidden', 'true');
    guide.before(mark);
    var stuck = false;
    var set = function (on) {
      if (on === stuck) return; stuck = on;
      if (on) {
        // keep the page from jumping: the room the full bubble took stays reserved below the slim one
        var before = guide.offsetHeight, mb = parseFloat(getComputedStyle(guide).marginBottom) || 0;
        guide.classList.add('is-stuck');
        guide.style.setProperty('margin-bottom', (mb + before - guide.offsetHeight) + 'px');
      } else {
        guide.classList.remove('is-stuck');
        guide.style.removeProperty('margin-bottom');
      }
    };
    var top = parseFloat(getComputedStyle(guide).top) || 72;
    var io = new IntersectionObserver(function (es) {
      var e = es[es.length - 1];
      set(!e.isIntersecting && e.boundingClientRect.top < top + 1);
    }, { rootMargin: '-' + Math.round(top) + 'px 0px 0px 0px', threshold: 0 });
    io.observe(mark);
  }
})();


/* ===== Calm layer 4: the client portal ===== */
/* ===== Calm 4: the signed-in client's portal (case, booking, account) ===== */
(function () {
  'use strict';
  var doc = document;
  var phone = matchMedia('(max-width: 760px)').matches;
  var calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var store = (function () { try { return window.sessionStorage; } catch (_) { return null; } })();

  // ---------- A case: its sections are tabs on every screen, opening on the one that matters now ----------
  var jump = doc.querySelector('.case-jump');
  if (jump) {
    var all = [].slice.call(jump.querySelectorAll('a[href^="#"]'));
    var links = all, panels;
    if (!phone) {
      // wide screen: the main column becomes tabs; what sits in the side column (the history) stays in view
      links = all.filter(function (a) { var p = doc.getElementById(a.getAttribute('href').slice(1)); return p && p.closest('.col-main'); });
      all.forEach(function (a) { if (links.indexOf(a) < 0) a.classList.add('calm4-side'); });
    }
    panels = links.map(function (a) { return doc.getElementById(a.getAttribute('href').slice(1)); });
    if (links.length > 1 && panels.every(Boolean)) {
      var show = function (i) {
        panels.forEach(function (p, j) { p.classList.toggle('calm-off', j !== i); });
        links.forEach(function (a, j) { if (j === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      };
      var find = function (hash) {
        var t = null;
        try { t = hash && hash.length > 1 && doc.getElementById(decodeURIComponent(hash.slice(1))); } catch (_) { t = null; }
        if (!t) return -1;
        for (var i = 0; i < panels.length; i++) if (panels[i] === t || panels[i].contains(t)) return i;
        return -1;
      };
      var fromHash = find(location.hash);
      var wanted = find('#' + (jump.getAttribute('data-calm4-tab') || ''));
      if (phone) {
        // app.js already made the tabs here; it only needs to open on the right one
        if (fromHash < 0 && wanted >= 0) show(wanted);
      } else {
        jump.classList.add('is-tabs');
        show(fromHash >= 0 ? fromHash : wanted >= 0 ? wanted : 0);
        if (fromHash >= 0) setTimeout(function () { var t = doc.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView(); }, 0);
        doc.addEventListener('click', function (e) {
          var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
          var i = find(a.getAttribute('href')); if (i < 0) return;
          show(i);
          if (jump.contains(a)) { e.preventDefault(); history.replaceState(null, '', a.getAttribute('href')); }
        });
        addEventListener('hashchange', function () { var i = find(location.hash); if (i >= 0) show(i); });
      }
    }

    // A file given to Leo in his "right now" card: come back to that card, where the next thing is waiting
    var KEY = 'calm4-now', now = doc.querySelector('.leo-now'), file = doc.getElementById('expediente');
    if (now && store) {
      var mark = function () { try { store.setItem(KEY, String(Date.now())); } catch (_) { /* private mode */ } };
      now.addEventListener('change', function (e) { if (e.target.type === 'file') mark(); });
      now.addEventListener('submit', function (e) { if (e.target.matches && e.target.matches('form.drop')) mark(); }, true);
    }
    if (store && file) {
      var at = 0;
      try { at = Number(store.getItem(KEY)) || 0; store.removeItem(KEY); } catch (_) { at = 0; }
      if (at && Date.now() - at < 2 * 60e3 && location.hash === '#documentos' && !doc.querySelector('.flash-error')) {
        history.replaceState(null, '', '#expediente');
        setTimeout(function () { file.scrollIntoView(); }, 60);
      }
    }
  }

  // ---------- Booking: first the time; how to meet and the topic come once a time is chosen ----------
  var book = doc.querySelector('form[data-ux4-book]');
  if (book) {
    var later = [].slice.call(book.querySelectorAll('[data-calm4-later]'));
    var pick = book.querySelector('[data-calm4-pick]');
    var chosen = function () { return book.querySelector('input[name="slot"]:checked'); };
    if (later.length && !chosen() && !doc.querySelector('.flash-error, [data-errors]')) {
      later.forEach(function (el) { el.classList.add('calm-off'); });
      if (pick) pick.hidden = false;
      var reveal = function (move) {
        if (!later[0].classList.contains('calm-off')) return;
        later.forEach(function (el) { el.classList.remove('calm-off'); el.classList.add('calm-in'); });
        if (pick) pick.hidden = true;
        if (move) {
          var r = later[0].getBoundingClientRect();
          if (r.top > innerHeight * 0.55) later[0].scrollIntoView({ block: 'start', behavior: calmMotion ? 'auto' : 'smooth' });
        }
      };
      book.addEventListener('change', function (e) { if (e.target.name === 'slot') reveal(true); });
      book.addEventListener('submit', function () { reveal(false); }, true);
      // a browser that restores a chosen time on "back" shows the rest at once
      addEventListener('pageshow', function () { if (chosen()) reveal(false); });
    }
  }

  // ---------- Account: one section open at a time ----------
  var acct = doc.querySelector('.acct');
  var parts = acct ? [].slice.call(acct.querySelectorAll('.form[id]')).filter(function (f) { return f.querySelector('fieldset > legend h2'); }) : [];
  if (parts.length > 1) {
    var rows = parts.map(function (part) {
      var set = part.querySelector('fieldset'), legend = set.querySelector('legend'), h = legend.querySelector('h2');
      var body = doc.createElement('div'); body.className = 'calm4-acc-body'; body.id = part.id + '-body';
      [].slice.call(set.childNodes).forEach(function (n) { if (n !== legend) body.appendChild(n); });
      set.appendChild(body);
      var btn = doc.createElement('button'); btn.type = 'button'; btn.className = 'calm4-acc-btn'; btn.setAttribute('aria-controls', body.id);
      var label = doc.createElement('span'); while (h.firstChild) label.appendChild(h.firstChild);
      btn.appendChild(label); h.appendChild(btn);
      return { part: part, body: body, btn: btn };
    });
    var open = function (i, anim) {
      rows.forEach(function (r, j) {
        var on = j === i;
        r.btn.setAttribute('aria-expanded', String(on));
        r.body.classList.toggle('calm-off', !on);
        r.body.classList.toggle('calm-in', on && !!anim);
      });
    };
    var which = function (hash) {
      var t = null;
      try { t = hash && hash.length > 1 && doc.getElementById(decodeURIComponent(hash.slice(1))); } catch (_) { t = null; }
      if (!t) return -1;
      for (var i = 0; i < rows.length; i++) if (rows[i].part === t || rows[i].part.contains(t)) return i;
      return -1;
    };
    // open on: the section with the error, else the one in the address, else the first
    var start = -1, bad = doc.querySelector('[data-errors] li[data-field]');
    if (bad) {
      var field = acct.querySelector('[name="' + bad.getAttribute('data-field') + '"]');
      if (field) for (var k = 0; k < rows.length; k++) if (rows[k].part.contains(field)) start = k;
    }
    if (start < 0) start = which(location.hash);
    acct.classList.add('calm4-acc');
    var nav = acct.querySelector('.acct-jump'); if (nav) nav.classList.add('calm-off'); // the section headings are the menu now
    // On a phone the page opens as a list, each heading with how it stands; a wide screen shows the first section too
    open(start < 0 ? (matchMedia('(max-width: 700px)').matches ? -1 : 0) : start, false);
    if (start >= 0) setTimeout(function () { rows[start].part.scrollIntoView(); }, 0);
    rows.forEach(function (r, i) {
      r.btn.addEventListener('click', function () {
        var isOpen = r.btn.getAttribute('aria-expanded') === 'true';
        open(isOpen ? -1 : i, true);
        if (!isOpen) {
          var top = r.part.getBoundingClientRect().top;
          if (top < 70 || top > innerHeight * 0.6) r.part.scrollIntoView({ block: 'start', behavior: calmMotion ? 'auto' : 'smooth' });
        }
      });
    });
    doc.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
      var i = which(a.getAttribute('href')); if (i >= 0) open(i, true);
    });
    addEventListener('hashchange', function () { var i = which(location.hash); if (i >= 0) open(i, true); });
    // a required field in a closed section can never block a form: each section is its own form
  }
})();


/* ===== Calm layer 5: free resources ===== */
// Calm layer 5: free resources (tools, templates, guides, glossary, questions, verifier).
// Everything here only folds what the page already shows; without this script the pages show it all.
(function () {
  'use strict';
  var OFF = 'c5-off';
  var plain = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var byHash = function (hash) {
    if (!hash || hash.length < 2) return null;
    var raw = hash.slice(1), el = document.getElementById(raw);
    if (!el) { try { el = document.getElementById(decodeURIComponent(raw)); } catch (e) { el = null; } }
    return el;
  };
  document.documentElement.classList.add('c5-js');

  // ---------- One group at a time ----------
  // A row of chips that used to jump down a long page now shows only the chosen group.
  var tabsets = [];
  document.querySelectorAll('nav[data-c5-tabs]').forEach(function (nav) {
    if (nav.hidden) return; // a search made on the server is already showing its own results
    var links = [].slice.call(nav.querySelectorAll('a[href^="#"]'));
    var panels = links.map(function (a) { return byHash(a.getAttribute('href')); });
    if (links.length < 2 || panels.some(function (p) { return !p; })) return;
    var set = { nav: nav, links: links, panels: panels, current: 0, paused: false };
    set.draw = function () {
      panels.forEach(function (p, i) { p.classList.toggle(OFF, !set.paused && i !== set.current); });
      links.forEach(function (a, i) { if (!set.paused && i === set.current) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    };
    set.pick = function (i) { set.current = i; set.draw(); };
    set.pause = function (on) { set.paused = on; set.draw(); };
    // A link to a group, or to something inside one, opens that group
    set.fromHash = function (scroll) {
      var el = byHash(location.hash);
      if (!el) return false;
      var i = panels.findIndex(function (p) { return p === el || p.contains(el); });
      if (i < 0) return false;
      set.pick(i);
      if (scroll && el !== panels[i]) {
        if (el.tagName === 'DETAILS') el.open = true; else el.classList.add('c5-hit');
        el.scrollIntoView({ block: 'center' });
      }
      return true;
    };
    links.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        set.pick(i);
        try { history.replaceState(null, '', a.getAttribute('href')); } catch (_) { /* stays on the same address */ }
      });
    });
    nav.classList.add('c5-tabs');
    if (!set.fromHash(true)) set.draw();
    tabsets.push(set);
  });
  if (tabsets.length) addEventListener('hashchange', function () { tabsets.forEach(function (s) { s.fromHash(true); }); });
  // Printing shows every group (the stylesheet does it); nothing to undo here.

  // Template library: while a search is typed, every category with a match shows
  var tplBox = document.querySelector('[data-tpl-filter]'), tplSet = tabsets.filter(function (s) { return s.nav.dataset.c5Tabs === 'tpl'; })[0];
  if (tplBox && tplSet) {
    var tplInput = tplBox.querySelector('input[type=search]');
    var tplSync = function () { tplSet.pause(Boolean(tplInput.value.trim())); };
    tplInput.addEventListener('input', tplSync); tplSync();
  }

  // A question opened leaves its own address, ready to be shared
  document.querySelectorAll('.c5-faq > details[id] > summary').forEach(function (sm) {
    sm.addEventListener('click', function () {
      if (!sm.parentNode.open) try { history.replaceState(null, '', '#' + sm.parentNode.id); } catch (_) { /* stays on the same address */ }
    });
  });

  // ---------- Glossary and questions: find a word ----------
  // data-c5-find names the rows: a term (dt, with its dd) or a question (details).
  var find = document.querySelector('[data-c5-find]');
  if (find) {
    var input = find.querySelector('input'), none = document.querySelector('[data-c5-none]'), count = document.querySelector('[data-c5-count]');
    var set = tabsets[0], rowSel = find.dataset.c5Find, laws = document.querySelector('[data-c5-laws]');
    // Words that only build the question ("¿qué es un…?", "how do I…")
    var FILLER = / (a|al|como|con|cual|cuando|de|del|donde|el|en|es|esta|hay|la|las|le|lo|los|me|mi|mis|o|para|por|puedo|que|quien|se|si|significa|son|su|sus|tengo|un|una|y|yo|an|and|are|can|do|does|for|how|i|if|in|is|it|mean|means|my|of|or|the|to|what|when|where|who|you|your|ist|bei|das|der|die|den|ein|eine|einen|fur|ich|ihr|kann|mein|meine|mit|sie|sind|und|was|wer|wie|wo|zu) /;
    var rows = [].slice.call(document.querySelectorAll(rowSel)).map(function (el) {
      var more = el.tagName === 'DT' ? el.nextElementSibling : null, head = (more ? el : el.querySelector('summary')).textContent + ' ' + (el.dataset.also || '');
      return { el: el, more: more, head: plain(head), text: plain(head + ' ' + (more || el).textContent) };
    });
    var wordsOf = function (v) {
      var all = plain(v).split(/[^a-z0-9]+/).filter(Boolean);
      var said = all.filter(function (w) { return !FILLER.test(' ' + w + ' '); });
      // Long words are matched by their beginning, so "divorciarme" also finds "divorcio"
      return (said.length ? said : all).map(function (w) { return w.length > 7 ? w.slice(0, 7) : w.length > 4 ? w.replace(/s$/, '') : w; });
    };
    find.hidden = false;
    input.addEventListener('input', function () {
      var words = wordsOf(input.value), searching = words.length > 0, shown = 0;
      var hits = function (hay) { return words.filter(function (w) { return hay.indexOf(w) >= 0; }).length; };
      // The term or question itself counts first; then the text under it; then whatever holds most of the words
      var best = 0, by = 'head';
      if (searching) ['head', 'text'].forEach(function (k) { rows.forEach(function (r) { var n = hits(r[k]); if (n > best) { best = n; by = k; } }); });
      rows.forEach(function (r) {
        var on = !searching || (best > 0 && hits(r[by]) === best);
        r.el.classList.toggle(OFF, !on); if (r.more) r.more.classList.toggle(OFF, !on);
        if (on) shown++;
      });
      if (set) {
        set.pause(searching);
        if (searching) set.panels.forEach(function (p) { p.classList.toggle(OFF, ![].some.call(p.querySelectorAll(rowSel), function (el) { return !el.classList.contains(OFF); })); });
        set.nav.classList.toggle(OFF, searching);
      }
      if (count) { count.hidden = !searching || !shown; count.textContent = shown === 1 ? count.dataset.one : count.dataset.many.replace('{n}', shown); }
      if (none) none.hidden = shown > 0;
      if (laws) laws.search = '?q=' + encodeURIComponent(input.value.trim()) + (/[?&]hl=/.test(location.search) ? '&hl=' + document.documentElement.lang : '');
    });
  }

  // ---------- Questionnaires: one question at a time ----------
  document.querySelectorAll('form[data-c5-steps]').forEach(function (form) {
    var all = [].slice.call(form.querySelectorAll('fieldset'));
    var submit = form.querySelector('button[type=submit]');
    if (all.length < 3 || !submit) return;
    var submitRow = submit.parentNode, at = 0;
    var live = function () { return all.filter(function (f) { return !f.hidden; }); };
    var answered = function (f) { return Boolean(f.querySelector('input:checked')) || !f.querySelector('input[required]'); };

    var bar = document.createElement('div'); bar.className = 'c5-step-bar';
    var label = document.createElement('p'); label.className = 'c5-step-label'; label.setAttribute('aria-live', 'polite');
    var meter = document.createElement('progress'); meter.className = 'c5-step-meter'; meter.setAttribute('aria-hidden', 'true');
    bar.appendChild(label); bar.appendChild(meter);
    form.insertBefore(bar, all[0]);

    var nav = document.createElement('div'); nav.className = 'c5-step-nav';
    var back = document.createElement('button'); back.type = 'button'; back.className = 'btn btn-ghost'; back.textContent = '← ' + form.dataset.c5Back;
    var next = document.createElement('button'); next.type = 'button'; next.className = 'btn'; next.textContent = form.dataset.c5Next + ' →';
    nav.appendChild(back); nav.appendChild(next);
    form.insertBefore(nav, submitRow);
    nav.appendChild(submitRow);
    form.classList.add('c5-stepping');

    var draw = function (focus) {
      var list = live();
      if (at > list.length - 1) at = list.length - 1;
      all.forEach(function (f) { f.classList.toggle(OFF, f !== list[at]); });
      var last = at === list.length - 1;
      back.classList.toggle(OFF, at === 0);
      next.classList.toggle(OFF, last);
      submitRow.classList.toggle(OFF, !last);
      label.textContent = form.dataset.c5Of.replace('{n}', at + 1).replace('{m}', list.length);
      meter.max = list.length; meter.value = at + 1;
      if (focus) {
        var target = list[at].querySelector('input:checked') || list[at].querySelector('input');
        if (target) { try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); } }
      }
    };
    var go = function (n, focus) { at = Math.max(0, n); draw(focus); };
    var firstOpen = function () { var list = live(); for (var i = 0; i < list.length; i++) if (!answered(list[i])) return i; return -1; };

    back.addEventListener('click', function () { go(at - 1, true); });
    next.addEventListener('click', function () {
      var cur = live()[at];
      if (!answered(cur)) { cur.querySelector('input').reportValidity(); return; }
      go(at + 1, true);
    });
    // A tap on an answer moves on by itself; arrow keys only move between answers
    var byPointer = false;
    form.addEventListener('click', function (e) { byPointer = e.detail > 0 && Boolean(e.target.closest('fieldset label')); });
    form.addEventListener('change', function (e) {
      if (!e.target.matches('fieldset input[type=radio]')) return;
      var tapped = byPointer; byPointer = false;
      setTimeout(function () {
        var list = live(), i = list.indexOf(e.target.closest('fieldset'));
        if (tapped && i === at && i < list.length - 1) go(at + 1, true); else draw(false);
      }, tapped ? 220 : 0);
    });
    // Sending with a question left open goes back to that question instead of failing silently
    submit.addEventListener('click', function (e) {
      var i = firstOpen();
      if (i < 0) return;
      e.preventDefault(); go(i, false);
      live()[i].querySelector('input').reportValidity();
    });
    // Answers kept by the browser (back button): start at the first open question
    var start = firstOpen();
    go(start < 0 ? live().length - 1 : start, false);
  });

  // ---------- Results: the "change my answers" fold opens when a link points inside it ----------
  var again = document.querySelector('details.c5-again');
  if (again) {
    var inside = byHash(location.hash);
    if (inside && again.contains(inside)) again.open = true;
    // Printing a result never needs the form; the fold stays as the visitor left it.
  }
})();


/* ===== Calm layer 6: the lawyer office and the firm pages ===== */
// calm-6: lawyer's Despacho + firm information pages. Everything here only folds what the page
// already shows without JavaScript.
(function () {
  'use strict';
  var doc = document;
  var byHash = function (hash) {
    if (!hash || hash.length < 2) return null;
    try { return doc.getElementById(decodeURIComponent(hash.slice(1))); } catch (_) { return null; }
  };
  // A link or address that points inside a fold opens it
  var unfold = function (t) {
    var opened = false;
    [].forEach.call(t.querySelectorAll ? t.querySelectorAll('details[data-c6-auto]') : [], function (d) { if (!d.open) { d.open = true; opened = true; } });
    for (var d = t; d; d = d.parentElement && d.parentElement.closest('details')) {
      if (d.tagName === 'DETAILS' && !d.open && (d.classList.contains('c6-fold') || d.classList.contains('c6-panel-fold'))) { d.open = true; opened = true; }
    }
    return opened;
  };

  // ---------- One case on a phone: its sections become tabs, one on screen at a time ----------
  var nav = doc.querySelector('[data-c6-tabs]'), show = null, paneOf = function () { return null; };
  if (nav && matchMedia('(max-width: 700px)').matches) {
    var links = [].slice.call(nav.querySelectorAll('a[data-c6-tab]'));
    var panes = [].slice.call(doc.querySelectorAll('[data-c6-pane]'));
    var mark = doc.createElement('span'); nav.parentNode.insertBefore(mark, nav);
    nav.classList.add('is-on');
    paneOf = function (hash) { var t = byHash(hash), p = t && t.closest('[data-c6-pane]'); return p ? p.dataset.c6Pane : null; };
    show = function (name) {
      panes.forEach(function (p) {
        var on = p.dataset.c6Pane === name;
        p.classList.toggle('c6-off', !on);
        if (on) [].forEach.call(p.querySelectorAll('details[data-c6-auto]'), function (d) { d.open = true; });
      });
      links.forEach(function (a) {
        if (a.dataset.c6Tab === name) { a.setAttribute('aria-current', 'true'); if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = a.offsetLeft - nav.clientWidth / 2 + a.offsetWidth / 2; }
        else a.removeAttribute('aria-current');
      });
    };
    var first = paneOf(location.hash);
    show(first || 'resumen');
    if (first) setTimeout(function () { var t = byHash(location.hash); if (t) { unfold(t); t.scrollIntoView(); } }, 0);
    nav.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-c6-tab]'); if (!a) return;
      e.preventDefault();
      show(a.dataset.c6Tab);
      try { history.replaceState(null, '', a.getAttribute('href')); } catch (_) {}
      // The new section starts at its top, right under the bar
      var top = mark.getBoundingClientRect().top, bar = nav.getBoundingClientRect().top;
      if (top < bar) window.scrollTo(0, window.pageYOffset + top - bar);
    });
  }

  // A wide screen: every section stays on the page; the bar stays under the header and marks the section in view
  if (nav && !show) {
    var head = doc.querySelector('.site-header');
    var setTop = function () { if (head) doc.documentElement.style.setProperty('--hdr-h', head.offsetHeight + 'px'); };
    requestAnimationFrame(setTop); addEventListener('resize', setTop, { passive: true });
    var tabs = [].slice.call(nav.querySelectorAll('a[href^="#"]'));
    // The section in view: one whose top has passed the line just under the bar (read on scroll only)
    var spyTick = false, picked = null;
    // A clicked link stays marked until the lawyer scrolls by hand (near the page's end a section cannot reach the bar)
    nav.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) { picked = a; requestAnimationFrame(spy); } });
    ['wheel', 'touchmove', 'keydown'].forEach(function (ev) { addEventListener(ev, function () { picked = null; }, { passive: true }); });
    var spy = function () {
      spyTick = false;
      if (picked) { tabs.forEach(function (a) { if (a === picked) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); return; }
      // (two columns: the passed section whose top is nearest the line, not the last one in the page's order)
      var line = nav.getBoundingClientRect().bottom + 90, best = null, bestTop = -Infinity;
      tabs.forEach(function (a) { var t = byHash(a.getAttribute('href')), top = t ? t.getBoundingClientRect().top : Infinity; if (top <= line && top > bestTop) { best = a; bestTop = top; } });
      if (!best && tabs.length) best = tabs[0];
      tabs.forEach(function (a) { if (a === best) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    };
    addEventListener('scroll', function () { if (!spyTick) { spyTick = true; requestAnimationFrame(spy); } }, { passive: true });
    requestAnimationFrame(spy);
  }

  var go = function (hash) {
    var t = byHash(hash); if (!t) return;
    var name = show && paneOf(hash);
    if (name) show(name);
    return unfold(t);
  };
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute('data-c6-tab')) return;
    go(a.getAttribute('href'));
  });
  addEventListener('hashchange', function () { go(location.hash); });
  if (location.hash && !show) { if (go(location.hash)) setTimeout(function () { var t = byHash(location.hash); if (t) t.scrollIntoView(); }, 0); }

  // ---------- Folds that start open on a wide screen and closed on a phone ----------
  if (matchMedia('(max-width: 640px)').matches) {
    [].forEach.call(doc.querySelectorAll('details[data-c6-phone-shut]'), function (d) { if (!d.querySelector(':target')) d.open = false; });
  }

  // ---------- Lawyer's template list: categories start folded on every screen ----------
  var bulk = doc.querySelector('[data-ux7-bulk]');
  if (bulk) {
    var q = doc.querySelector('[data-filter-input="#tpl-admin"]');
    if (!(q && q.value.trim())) [].forEach.call(bulk.querySelectorAll('.tpl-admin-group'), function (g) {
      if (typeof g._set === 'function' && !g.classList.contains('ux7-shut') && !g.querySelector('input[name="ids"]:checked')) g._set(true);
    });
  }
})();

// ---------- Service pages: the next step stays in reach on a phone, and "N documents" opens the list ----------
(function () {
  const bar = document.querySelector('[data-s2-sticky]'), cta = document.querySelector('[data-s2-cta]'), end = document.querySelector('[data-s2-end]');
  if (bar && cta && 'IntersectionObserver' in window) {
    let past = false, atEnd = false;
    const set = () => { const on = past && !atEnd; bar.hidden = !on; document.body.classList.toggle('s2-sticky-on', on); };
    // Shown whenever the first "Start" button is out of view (below the first screen too), and not while the closing "Start" is on screen
    new IntersectionObserver(([e]) => { past = !e.isIntersecting; set(); }).observe(cta);
    if (end) new IntersectionObserver(([e]) => { atEnd = e.isIntersecting; set(); }).observe(end);
  }
  const docs = document.querySelector('.s2-docs a'), fold = document.getElementById('lo-que-necesita');
  if (docs && fold) { docs.addEventListener('click', () => { fold.open = true; }); if (location.hash === '#lo-que-necesita') fold.open = true; }
})();

// The language menu (views/partials/lang-menu.ejs) closes on Escape, on a click outside it, and when the
// main menu opens, like any other popover; the focus returns to its button.
(function () {
  var menu = document.querySelector('[data-lang-menu]');
  if (!menu) return;
  var btn = menu.querySelector('summary');
  document.addEventListener('click', function (e) { if (menu.open && !menu.contains(e.target)) menu.open = false; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.open) { menu.open = false; btn.focus(); } });
  var toggle = document.querySelector('.nav-toggle');
  if (toggle) toggle.addEventListener('click', function () { menu.open = false; });
  menu.addEventListener('toggle', function () { if (menu.open) { var nav = document.getElementById('nav'); if (nav && nav.classList.contains('open') && toggle) toggle.click(); } });
})();


// Tooltips in the Oficina Digital: an element with data-tip explains what it is or how it works.
// Mouse: hover. Keyboard: focus. Touch: a long press (the press then does not also open the link).
(() => {
  if (!document.querySelector('[data-tip]')) return;
  const pop = document.createElement('div');
  pop.className = 'tip-pop'; pop.id = 'tip-pop'; pop.setAttribute('role', 'tooltip'); pop.hidden = true;
  document.body.appendChild(pop);
  let cur = null, timer = 0, start = null, swallow = false;
  const hide = () => { if (cur) cur.removeAttribute('aria-describedby'); cur = null; pop.hidden = true; };
  const show = (t) => {
    if (cur === t) return;
    hide(); cur = t; pop.textContent = t.dataset.tip; pop.hidden = false; t.setAttribute('aria-describedby', 'tip-pop');
    const r = t.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    const left = Math.max(8, Math.min(document.documentElement.clientWidth - w - 8, r.left + r.width / 2 - w / 2));
    const above = r.top > h + 24 && !t.closest('.site-header');
    pop.style.left = left + scrollX + 'px'; pop.style.top = (above ? r.top - h - 10 : r.bottom + 10) + scrollY + 'px';
    pop.style.setProperty('--tip-x', Math.max(14, Math.min(w - 14, r.left + r.width / 2 - left)) + 'px');
    pop.classList.toggle('below', !above);
    pop.classList.remove('in'); void pop.offsetWidth; pop.classList.add('in');
  };
  const tipOf = (e) => e.target.closest && e.target.closest('[data-tip]');
  document.addEventListener('pointerover', (e) => { const t = tipOf(e); if (e.pointerType === 'mouse' && t) show(t); });
  document.addEventListener('pointerout', (e) => { const t = tipOf(e); if (e.pointerType === 'mouse' && t && t === cur && !t.contains(e.relatedTarget)) hide(); });
  document.addEventListener('focusin', (e) => { const t = tipOf(e); if (t && t.matches(':focus-visible')) show(t); });
  document.addEventListener('focusout', (e) => { if (tipOf(e) === cur) hide(); });
  // Touch: hold about half a second without moving
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    const t = tipOf(e);
    if (cur && t !== cur) hide();
    clearTimeout(timer); swallow = false; start = t ? [e.clientX, e.clientY] : null;
    if (t) timer = setTimeout(() => { show(t); swallow = true; if (navigator.vibrate) navigator.vibrate(12); }, 480);
  });
  document.addEventListener('pointermove', (e) => { if (start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 10) { clearTimeout(timer); start = null; } });
  ['pointerup', 'pointercancel'].forEach((n) => document.addEventListener(n, () => { clearTimeout(timer); start = null; }));
  document.addEventListener('click', (e) => { if (swallow) { swallow = false; e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener('contextmenu', (e) => { if (tipOf(e) && e.pointerType !== 'mouse' && (swallow || cur)) e.preventDefault(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
  addEventListener('resize', hide);
  // The one-line hint that tips exist, until the client closes it
  const hint = document.querySelector('[data-tip-hint]');
  try {
    if (hint && !localStorage.getItem('ld-tip-hint')) {
      // Leo's first-visit tour goes first; the hint waits until it ends
      const tour = document.querySelector('[data-tour]');
      if (tour && !localStorage.getItem('ld-tour')) document.addEventListener('ld-tour-done', () => { hint.hidden = false; }, { once: true });
      else hint.hidden = false;
      hint.querySelector('button').addEventListener('click', () => { hint.hidden = true; try { localStorage.setItem('ld-tip-hint', '1'); } catch (x) {} });
    }
  } catch (x) {}
})();

// The Oficina Digital as an installable app (manifest + /sw.js) with push notices. Page: /portal/app.
(() => {
  if (!('serviceWorker' in navigator)) return;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (standalone) document.documentElement.classList.add('is-app');
  const swReady = navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready).catch(() => null);

  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const plat = ios ? 'ios' : /Android/.test(ua) ? 'android' : /Macintosh/.test(ua) ? 'mac' : /Windows|Linux|CrOS/.test(ua) ? 'windows' : '';

  // The browser's own install prompt, where it offers one (Chrome, Edge, Android)
  let deferred = null;
  const installBtns = () => document.querySelectorAll('[data-install]');
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; installBtns().forEach((b) => { b.hidden = false; }); });
  addEventListener('appinstalled', () => { deferred = null; installBtns().forEach((b) => { b.hidden = true; }); document.querySelectorAll('[data-installed]').forEach((x) => { x.hidden = false; }); });
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-install]');
    if (!b || !deferred) return;
    deferred.prompt(); deferred.userChoice.finally(() => { deferred = null; b.hidden = true; });
  });
  if (standalone) document.querySelectorAll('[data-installed]').forEach((x) => { x.hidden = false; });

  // Install steps: the visitor's own device first, open
  const plats = document.querySelector('[data-plats]');
  if (plats && plat) {
    const mine = plats.querySelector('[data-plat="' + plat + '"]');
    if (mine) { plats.prepend(mine); mine.open = !standalone; const y = mine.querySelector('.pa-yours'); if (y) y.hidden = false; }
  }

  const b64 = (s) => { const p = '='.repeat((4 - (s.length % 4)) % 4); const raw = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(raw, (c) => c.charCodeAt(0)); };
  const csrf = () => { const i = document.querySelector('input[name="_csrf"]'); return i ? i.value : ''; };
  const post = (url, data, keepalive) => fetch(url, { method: 'POST', credentials: 'same-origin', keepalive: !!keepalive, headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(Object.assign({ _csrf: csrf() }, data)) });
  const pushOK = 'PushManager' in window && 'Notification' in window;
  const subOf = () => swReady.then((reg) => (reg && reg.pushManager ? reg.pushManager.getSubscription() : null));
  const save = (sub) => { const j = sub.toJSON(); return post('/push/alta', { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, device: plat }); };

  // Signed in with notices allowed: keep this device's subscription known to the server (it can change)
  if (pushOK && document.querySelector('.tabbar') && !document.querySelector('.tabbar-guest') && Notification.permission === 'granted' && !document.querySelector('[data-push]')) {
    subOf().then((sub) => { if (sub && csrf()) save(sub); });
  }

  // Signing out stops notices on this device, so the next person using it does not get them
  document.addEventListener('submit', (e) => {
    const f = e.target;
    if (e.defaultPrevented || !pushOK || f.dataset.leaving || !/\/salir$/.test(f.getAttribute('action') || '')) return;
    e.preventDefault(); f.dataset.leaving = '1';
    const go = () => f.submit();
    const t = setTimeout(go, 1500);
    subOf().then((sub) => (sub ? post('/push/baja', { endpoint: sub.endpoint }, true).then(() => sub.unsubscribe()) : null)).catch(() => {}).then(() => { clearTimeout(t); go(); });
  }); // bubble phase: runs after the ask-first handler (capture), and not at all when the person says no

  // The notices panel on /portal/app
  const box = document.querySelector('[data-push]');
  if (!box) return;
  const state = (s) => box.querySelectorAll('[data-st]').forEach((x) => { x.hidden = x.dataset.st !== s; });
  const refresh = () => {
    if (!pushOK) return state(ios && !standalone ? 'ios-install' : 'unsupported');
    if (Notification.permission === 'denied') return state('denied');
    subOf().then((sub) => state(sub && Notification.permission === 'granted' ? 'on' : 'off'));
  };
  refresh();
  box.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.matches('[data-push-on]')) {
      const failed = box.querySelector('[data-push-failed]'); if (failed) failed.hidden = true;
      t.disabled = true;
      Notification.requestPermission().then((perm) => {
        if (perm !== 'granted') return refresh();
        return Promise.all([swReady, fetch('/push/clave').then((r) => { if (!r.ok) throw 0; return r.json(); })])
          .then(([reg, k]) => reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(k.key) }))
          .then(save).then((r) => { if (!r.ok) throw 0; refresh(); });
      }).catch(() => subOf().then((sub) => sub && sub.unsubscribe()).catch(() => {}).then(() => { refresh(); if (failed) failed.hidden = false; }))   // our server does not know this device: do not say it is on.finally(() => { t.disabled = false; });
    } else if (t.matches('[data-push-off]')) {
      subOf().then((sub) => sub && post('/push/baja', { endpoint: sub.endpoint }).then(() => sub.unsubscribe())).finally(refresh);
    } else if (t.matches('[data-push-test]')) {
      t.disabled = true;
      const told = (sel) => box.querySelectorAll('[data-push-sent], [data-push-wait]').forEach((x) => { x.hidden = !x.matches(sel); });
      post('/push/prueba', {}).then((r) => told(r.ok ? '[data-push-sent]' : '[data-push-wait]')).catch(() => told('[data-push-wait]')).finally(() => setTimeout(() => { t.disabled = false; }, 5000));
    }
  });
})();

// Signing out clears unsent message drafts on this device (a shared computer keeps nothing private)
document.addEventListener('submit', (e) => {
  if (e.defaultPrevented || !/\/salir$/.test(e.target.getAttribute('action') || '')) return;
  try { indexedDB.deleteDatabase('juris-papeles'); indexedDB.deleteDatabase('juris-voz'); } catch (x) { /* none kept (papers.js) */ }
  try { Object.keys(localStorage).filter((k) => k.startsWith('ld-draft-msg-')).forEach((k) => localStorage.removeItem(k)); } catch (x) { /* storage off */ }
}); // bubble phase: after the ask-first handler, and skipped when the person says no

// Installed app: its icon shows how many things wait for the client (the same count as the red header button)
(() => {
  if (!('setAppBadge' in navigator) || !document.querySelector('.nav-office, .tabbar:not(.tabbar-guest)')) return;
  const dot = document.querySelector('.nav-office .dot-count, .tabbar .dot-count');
  const n = dot ? parseInt(dot.textContent, 10) || 0 : 0;
  (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {});
})();

// Signing out asks first, so nobody leaves the Oficina Digital or the Despacho by a slip of the finger.
// Uses the site's ask-first handler (data-confirm, above), which runs before the sign-out clean-up.
document.querySelectorAll('form[action="/salir"]').forEach((f) => {
  if (!f.dataset.confirm) f.dataset.confirm = ldT('¿Cerrar la sesión? Sus casos y documentos quedan guardados. Para volver a entrar necesitará su correo y su contraseña.', 'Sign out? Your cases and documents stay saved. To come back in you will need your email and password.', 'Abmelden? Ihre Fälle und Dokumente bleiben gespeichert. Um wieder hineinzukommen, brauchen Sie Ihre E-Mail-Adresse und Ihr Passwort.');
});

// Text size on this device (Mi cuenta → Tamaño del texto): Normal, Grande, Muy grande. Stored locally, never sent.
(() => {
  const root = document.documentElement;
  const apply = (n) => { root.classList.remove('ts-1', 'ts-2'); if (n === '1' || n === '2') root.classList.add('ts-' + n); };
  let cur = '0';
  try { cur = localStorage.getItem('ld-textsize') || '0'; } catch (x) { /* storage off */ }
  apply(cur);
  const box = document.querySelector('[data-textsize]');
  if (!box) return;
  box.hidden = false;
  box.querySelectorAll('input[name="ts"]').forEach((r) => {
    r.checked = r.value === cur;
    r.addEventListener('change', () => { apply(r.value); try { localStorage.setItem('ld-textsize', r.value); } catch (x) { /* storage off */ } });
  });
})();

// Touch and feel in the Oficina Digital: a very short haptic tick when a finger presses a key, a tab or a file tab
// (Android; other phones ignore it), never with reduced motion. Opening a case file and turning to one of its
// sections sound like paper (sound.js). The look of a press is CSS (OFFICE:TOUCH in style.css). Nothing here
// cancels a default, so a long press on a [data-tip] still shows its tip, and a short tap still follows the link.
(() => {
  const root = document.documentElement;
  const office = !!document.querySelector('main :is(.pd, .case-office, .lp-hero, .pa, .acct)');
  if (!office) return;
  root.classList.add('touch-office');
  // iOS Safari only shows :active while a page listens for touches
  document.addEventListener('touchstart', () => {}, { passive: true });
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const KEYS = '.btn, .tabbar a';
  const SOFT = '.pd-chip, .pd-acct a, .pd-acct .link, .pd-lw-chip, .case-jump a, .ml-contact a, .pd-todo-list a, .pd-list a, .drop-zone';
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch' || calm.matches || !navigator.vibrate || !e.target.closest) return;
    const t = e.target.closest(KEYS + ', ' + SOFT);
    if (!t || t.matches('[disabled], [aria-disabled="true"], .is-busy')) return;
    try { navigator.vibrate(t.matches(KEYS) ? 9 : 5); } catch (x) { /* not supported */ }
  }, { passive: true });
  // Paper: a click that reached the page (the tooltip's long press stops its click in the capture phase, so no sound then)
  const snd = (n) => { if (window.LegalSound) window.LegalSound.play(n); };
  document.addEventListener('click', (e) => {
    if (e.button || !e.target.closest) return;
    const a = e.target.closest('a[href]');
    if (!a) return;
    if (a.closest('.case-jump')) return snd('page'); // its tabs may switch in place (default prevented): still a page turned
    if (e.defaultPrevented) return;
    const u = new URL(a.href, location.href);
    if (u.origin === location.origin && /^\/portal\/casos\/\d+$/.test(u.pathname) && u.pathname !== location.pathname) snd('page');
  });
})();

// "Letra más grande" on the dashboard: Normal → Grande → Muy grande → Normal, the same setting as Mi cuenta → Tamaño del texto.
(() => {
  const btn = document.querySelector('[data-ts-cycle]');
  if (!btn) return;
  const root = document.documentElement, label = btn.querySelector('[data-ts-label]');
  const read = () => { try { return localStorage.getItem('ld-textsize') || '0'; } catch (x) { return '0'; } };
  const show = (n) => {
    label.textContent = n === '2' ? ldT('Letra normal', 'Normal text', 'Normale Schrift') : n === '1' ? ldT('Letra aún más grande', 'Even bigger text', 'Noch größere Schrift') : ldT('Letra más grande', 'Bigger text', 'Größere Schrift');
    btn.setAttribute('aria-pressed', n === '0' ? 'false' : 'true');
    btn.setAttribute('aria-label', label.textContent); btn.dataset.tip = label.textContent;
  };
  btn.hidden = false;
  show(read());
  btn.addEventListener('click', () => {
    const n = String((Number(read()) + 1) % 3);
    root.classList.remove('ts-1', 'ts-2'); if (n !== '0') root.classList.add('ts-' + n);
    try { localStorage.setItem('ld-textsize', n); } catch (x) { /* storage off */ }
    show(n);
  });
})();

// Leo's first-visit tour of the Oficina Digital: a few short stops, once per device. Text lives in views/portal/dashboard.ejs.
(() => {
  const box = document.querySelector('[data-tour]');
  if (!box) return;
  let seen = '1';
  try { seen = localStorage.getItem('ld-tour'); } catch (x) {}
  if (seen) return;
  const visible = (el) => el && el.getClientRects().length > 0;
  const stops = [...box.querySelectorAll('[data-tour-step]')].map((p) => ({ el: document.querySelector(p.dataset.tourStep), text: p.textContent.trim() })).filter((s) => visible(s.el));
  if (!stops.length) return;
  const text = box.querySelector('[data-tour-text]'), n = box.querySelector('[data-tour-n]'), next = box.querySelector('[data-tour-next]');
  let i = -1, on = null;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const end = () => {
    if (on) on.classList.remove('tour-on');
    box.hidden = true; document.documentElement.classList.remove('has-tour');
    try { localStorage.setItem('ld-tour', '1'); } catch (x) {}
    document.dispatchEvent(new Event('ld-tour-done'));
  };
  const go = () => {
    i += 1;
    if (i >= stops.length) return end();
    if (on) on.classList.remove('tour-on');
    on = stops[i].el; on.classList.add('tour-on');
    text.textContent = stops[i].text;
    n.textContent = (i + 1) + ' ' + n.dataset.of + ' ' + stops.length;
    next.textContent = i === stops.length - 1 ? next.dataset.done : next.dataset.next;
    const r = on.getBoundingClientRect();
    if (r.top < 0 || r.top > innerHeight * 0.55) on.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
  };
  next.addEventListener('click', go);
  box.querySelector('[data-tour-skip]').addEventListener('click', end);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) end(); });
  // Someone moving with Tab who reaches something under Leo's card has left the tour: it must not hide where they are
  document.addEventListener('focusin', (e) => {
    if (box.hidden || box.contains(e.target)) return;
    const a = e.target.getBoundingClientRect(), b = box.getBoundingClientRect();
    if (a.bottom > b.top && a.top < b.bottom && a.right > b.left && a.left < b.right) end();
  });
  // Start once the page has settled, so the first stop is where the client is looking
  setTimeout(() => { box.hidden = false; document.documentElement.classList.add('has-tour'); go(); }, 700);
})();

// ---------- Oficina Digital: the page rings when the firm opens a video call ----------
// The lawyer can call at any time (Despacho → client or case → 📹). Every client page asks every few seconds whether a
// room is open for them; a new one shows "Juris le llama" once, with the firm's own three notes (sound.js).
(function () {
  const dlg = document.querySelector('dialog[data-ring]');
  if (!dlg || !window.fetch || typeof dlg.showModal !== 'function') return;
  const KEY = 'leodo-ring-seen';
  const seen = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
  const mark = (t) => { try { localStorage.setItem(KEY, JSON.stringify(seen().concat(t).slice(-20))); } catch (e) { /* private mode */ } };
  const join = dlg.querySelector('[data-ring-join]'), no = dlg.querySelector('[data-ring-no]'), ref = dlg.querySelector('[data-ring-ref]');
  const baseTitle = document.title;
  let beat = null, flash = null, stopAt = 0;
  const shake = (p) => { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); };

  function tone() {
    if (Date.now() > stopAt) return quiet();
    if (window.LegalSound) window.LegalSound.play('ring');
    shake([300, 150, 300]);
  }
  function quiet() {
    clearInterval(beat); clearInterval(flash); beat = flash = null; document.title = baseTitle;
    shake(0);
  }
  function ring(call) {
    mark(call.token);
    join.href = call.url; no.action = call.url + '/rechazar';
    if (call.ref) { ref.textContent = call.ref; ref.hidden = false; }
    const banner = document.querySelector('.call-banner'); if (banner) banner.hidden = true;
    if (!dlg.open) dlg.showModal();
    stopAt = Date.now() + 45000; tone(); beat = setInterval(tone, 3200);
    const t = dlg.dataset.tTitle || '';
    flash = setInterval(() => { document.title = document.title === t ? baseTitle : t; }, 1200);
  }
  dlg.addEventListener('close', quiet);
  join.addEventListener('click', quiet);
  no.addEventListener('submit', quiet);
  function check() {
    fetch(dlg.dataset.ring, { credentials: 'same-origin', headers: { Accept: 'application/json' }, cache: 'no-store' })
      .then((r) => (r.ok && /json/.test(r.headers.get('content-type') || '') ? r.json() : null))
      .then((j) => {
        if (j && j.call && !seen().includes(j.call.token) && !dlg.open) ring(j.call);
        else if (j && !j.call && dlg.open) dlg.close();
      })
      .catch(() => {});
  }
  check();
  let wait = null;
  const loop = () => { wait = setTimeout(() => { check(); loop(); }, document.hidden ? 30000 : 12000); };
  loop();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { clearTimeout(wait); check(); loop(); } });
})();

// "País donde vive" (views/partials/country-pick.ejs): the <select> becomes a button with the country's flag and a
// panel with a search box, the five places where most Dominicans live, then every country A–Z. The <select> stays
// in the form and is what is sent. Where the system has no flag emoji (Windows shows two letters), the two-letter
// code is shown in a small badge instead.
(function () {
  var sels = document.querySelectorAll('select[data-country-pick]');
  if (!sels.length) return;
  var flags = (function () {
    try {
      var c = document.createElement('canvas').getContext('2d');
      c.font = '32px sans-serif';
      return c.measureText('\uD83C\uDDE9\uD83C\uDDF4').width < c.measureText('\uD83C\uDDE9').width * 1.5;
    } catch (e) { return false; }
  })();
  var norm = function (s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' '); };
  var mark = function (o) {
    var s = document.createElement('span');
    if (!o || !o.dataset.code) { s.className = 'cpick-flag cpick-none'; s.textContent = '🌎'; }
    else if (flags) { s.className = 'cpick-flag'; s.textContent = o.dataset.flag; }
    else { s.className = 'cpick-flag cpick-code'; s.textContent = o.dataset.code; }
    s.setAttribute('aria-hidden', 'true');
    return s;
  };
  var label = function (o) { return o ? o.textContent.replace(o.dataset.flag || '', '').trim() : ''; };
  var n = 0;
  sels.forEach(function (sel) {
    var id = sel.id, k = ++n;
    var wrap = document.createElement('div'); wrap.className = 'cpick';
    sel.parentNode.insertBefore(wrap, sel);
    sel.id = id + '-native'; sel.className = 'cpick-native'; sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    var btn = document.createElement('button');
    btn.type = 'button'; btn.id = id; btn.className = 'cpick-btn';
    btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
    var panel = document.createElement('div'); panel.className = 'cpick-panel'; panel.hidden = true;
    var search = document.createElement('input');
    search.type = 'search'; search.className = 'cpick-search'; search.placeholder = sel.dataset.search; search.setAttribute('aria-label', sel.dataset.search);
    search.autocomplete = 'off'; search.setAttribute('role', 'combobox'); search.setAttribute('aria-expanded', 'true');
    var list = document.createElement('ul'); list.className = 'cpick-list'; list.id = 'cpick-list-' + k; list.setAttribute('role', 'listbox');
    search.setAttribute('aria-controls', list.id);
    var none = document.createElement('p'); none.className = 'cpick-empty'; none.textContent = sel.dataset.none; none.hidden = true;
    panel.append(search, list, none);
    wrap.append(btn, panel, sel);
    var items = [];
    var addOpt = function (o, ul) {
      if (!o.value) return;
      var li = document.createElement('li');
      li.setAttribute('role', 'option'); li.id = 'cpick-' + k + '-' + items.length; li.className = 'cpick-opt';
      li.append(mark(o), document.createTextNode(label(o)));
      li.dataset.value = o.value;
      li.addEventListener('mousedown', function (e) { e.preventDefault(); });
      li.addEventListener('click', function () { pick(li); });
      ul.appendChild(li);
      items.push({ li: li, key: norm(label(o) + ' ' + o.value + ' ' + (o.dataset.code || '')) });
    };
    // The 240 rows are made the first time the list opens, not while the page loads
    var built = false;
    var build = function () { if (built) return; built = true; Array.prototype.forEach.call(sel.children, function (ch) {
      if (ch.tagName === 'OPTGROUP') {
        var g = document.createElement('li'); g.setAttribute('role', 'group'); g.className = 'cpick-group';
        var h = document.createElement('p'); h.className = 'cpick-head'; h.id = 'cpick-' + k + '-g' + list.children.length; h.textContent = ch.label;
        var ul = document.createElement('ul'); ul.setAttribute('role', 'presentation');
        g.setAttribute('aria-labelledby', h.id); g.append(h, ul); list.appendChild(g);
        Array.prototype.forEach.call(ch.children, function (o) { addOpt(o, ul); });
      } else addOpt(ch, list);
    }); chosenRow(); };
    var active = null;
    var chosenRow = function () { items.forEach(function (it) { it.li.setAttribute('aria-selected', it.li.dataset.value === sel.value ? 'true' : 'false'); }); };
    var show = function () {
      var o = sel.selectedOptions[0];
      btn.textContent = '';
      var t = document.createElement('span'); t.className = 'cpick-name';
      t.textContent = o && o.value ? label(o) : sel.dataset.empty;
      btn.classList.toggle('is-empty', !(o && o.value));
      btn.append(mark(o && o.value ? o : null), t);
      btn.insertAdjacentHTML('beforeend', '<svg class="cpick-chev" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>');
      chosenRow();
    };
    var setActive = function (li) {
      if (active) active.classList.remove('is-active');
      active = li;
      if (li) { li.classList.add('is-active'); search.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); }
      else search.removeAttribute('aria-activedescendant');
    };
    var visible = function () { return items.filter(function (it) { return !it.li.hidden; }).map(function (it) { return it.li; }); };
    var filter = function () {
      var q = norm(search.value.trim());
      items.forEach(function (it) { it.li.hidden = !!q && it.key.indexOf(q) !== 0 && it.key.indexOf(' ' + q) < 0; });
      list.querySelectorAll('.cpick-group').forEach(function (g) { g.hidden = !g.querySelector('.cpick-opt:not([hidden])'); });
      var v = visible(); none.hidden = v.length > 0;
      setActive(q ? v[0] || null : null);
    };
    var open = function () {
      build(); panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); search.value = ''; filter();
      var cur = items.filter(function (it) { return it.li.dataset.value === sel.value; })[0];
      if (cur) { setActive(cur.li); cur.li.scrollIntoView({ block: 'center' }); } else list.scrollTop = 0;
      // keep the whole panel on screen, above the phone's bottom bar
      var r = panel.getBoundingClientRect(), bar = document.querySelector('.tabbar'), room = innerHeight - (bar && bar.offsetHeight ? bar.offsetHeight : 0) - 12;
      if (r.bottom > room) scrollBy({ top: Math.min(r.bottom - room, btn.getBoundingClientRect().top - 80), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      if (matchMedia('(pointer: fine)').matches) search.focus({ preventScroll: true }); else panel.focus({ preventScroll: true });
    };
    var close = function (back) { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); setActive(null); if (back) btn.focus(); };
    var pick = function (li) {
      if (sel.value !== li.dataset.value) { sel.value = li.dataset.value; sel.dispatchEvent(new Event('change', { bubbles: true })); }
      show(); close(true);
    };
    panel.tabIndex = -1;
    btn.addEventListener('click', function () { if (panel.hidden) open(); else close(true); });
    btn.addEventListener('keydown', function (e) { if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && panel.hidden) { e.preventDefault(); open(); } });
    search.addEventListener('input', filter);
    search.addEventListener('keydown', function (e) {
      var v = visible(), i = v.indexOf(active);
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(v[Math.min(v.length - 1, i + 1)] || null); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(v[Math.max(0, i - 1)] || null); }
      else if (e.key === 'Home' && !search.value) { e.preventDefault(); setActive(v[0] || null); }
      else if (e.key === 'End' && !search.value) { e.preventDefault(); setActive(v[v.length - 1] || null); }
      else if (e.key === 'Enter') { e.preventDefault(); if (active) pick(active); }
      else if (e.key === 'Escape') { e.preventDefault(); close(true); }
      else if (e.key === 'Tab') close(false);
    });
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); close(true); } });
    document.addEventListener('click', function (e) { if (!panel.hidden && !wrap.contains(e.target)) close(false); });
    sel.addEventListener('change', show);
    show();
  });
})();


// Voice notes in a case conversation (views/partials/thread.ejs): record with the phone's or computer's microphone,
// then send. Only shown where the browser can record. The recording is not played back here (the page's security
// rules allow no in-memory media). Until it is sent it is kept on this device only (IndexedDB "juris-voz", up to a
// week, every few seconds while recording), so a call, a closed tab or a new sign-in does not lose it; "Borrar",
// sending it and signing out delete it.
(function () {
  // A note this browser cannot play (some older iPhones and the .webm format): offer the file instead
  document.addEventListener('error', function (e) {
    var au = e.target, box = au && au.tagName === 'AUDIO' && au.closest('.msg-voice'), ol = au && au.closest && au.closest('[data-thread]');
    if (!box || !ol || !ol.dataset.voiceNoplay || !navigator.onLine || box.querySelector('.msg-voice-dl')) return;
    var p = document.createElement('span'), a = document.createElement('a');
    p.className = 'msg-voice-dl hint'; p.setAttribute('role', 'status'); a.href = au.getAttribute('src').split('?')[0]; a.textContent = ol.dataset.voiceDl;
    p.append(ol.dataset.voiceNoplay + ' ', a); box.append(p);
  }, true);

  var box = document.querySelector('[data-voice-rec]');
  if (!box || !window.MediaRecorder || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.fetch) return;
  var t = function (k) { return box.getAttribute('data-t-' + k) || ''; };
  // First the format every phone plays; the others where the browser cannot record it
  var TYPES = [['audio/mp4;codecs=mp4a.40.2', '.m4a'], ['audio/webm;codecs=opus', '.webm'], ['audio/webm', '.webm'], ['audio/mp4', '.m4a'], ['audio/ogg;codecs=opus', '.ogg']];
  var pick = TYPES.filter(function (x) { return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x[0]); })[0];
  if (!pick) return;
  var max = Number(box.dataset.max) || 300, form = box.closest('form'), csrf = form && form.querySelector('input[name=_csrf]');
  var rec = null, stream = null, chunks = [], started = 0, timer = 0, note = null, asking = false;   // note: { blob, secs, ext, key, t }
  var mmss = function (n) { n = Math.max(0, Math.round(n)); return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'); };
  var btn = function (cls, label) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = label; return b; };

  // The unsent note on this device, one per conversation
  var id = box.dataset.url;
  var db = function (fn) {
    return new Promise(function (ok) {
      if (!window.indexedDB) return ok(null);
      try {
        var r = indexedDB.open('juris-voz', 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('n'); };
        r.onerror = r.onblocked = function () { ok(null); };
        r.onsuccess = function () {
          var d = r.result, got = null, done = function () { d.close(); ok(got); };
          try { var tx = d.transaction('n', 'readwrite'), q = fn(tx.objectStore('n')); tx.oncomplete = function () { got = q.result; done(); }; tx.onerror = tx.onabort = done; } catch (e) { done(); }
        };
      } catch (e) { ok(null); }
    });
  };
  var keep = function (n) { return db(function (s) { return s.put(n, id); }); };
  var forget = function () { note = null; return db(function (s) { return s.delete(id); }); };

  var startB = btn('btn btn-ghost voice-start', '🎤 ' + t('start'));
  startB.setAttribute('aria-describedby', 'voice-max');
  // The running clock is for the eye only: read aloud, it would talk over the recording twice a second
  var clock = document.createElement('p'); clock.className = 'voice-state voice-clock'; clock.setAttribute('aria-hidden', 'true');
  var state = document.createElement('p'); state.className = 'voice-state'; state.setAttribute('role', 'status');
  var hint = document.createElement('span'); hint.className = 'voice-max sr-only'; hint.id = 'voice-max'; hint.textContent = t('max');
  var stopB = btn('btn voice-stop', '■ ' + t('stop')), sendB = btn('btn voice-send', '➤ ' + t('send')), dropB = btn('link voice-drop', t('drop'));
  var show = function (mode, words) {
    startB.hidden = mode !== 'idle'; stopB.hidden = clock.hidden = mode !== 'rec'; sendB.hidden = dropB.hidden = mode !== 'ready';
    box.classList.toggle('is-rec', mode === 'rec');
    state.classList.toggle('sr-only', mode === 'rec');
    state.textContent = words || '';
  };
  var showReady = function (words) { show('ready', '🎤 ' + (words || t('ready')) + ' · ' + mmss(note.secs)); };
  box.append(startB, clock, state, stopB, sendB, dropB, hint);
  box.hidden = false; show('idle');
  db(function (s) { return s.get(id); }).then(function (n) {
    if (!n || !n.blob || !n.blob.size || note || rec || asking) return;
    if (Date.now() - n.t > 7 * 864e5) { forget(); return; }
    note = n; showReady(t('kept'));
  });

  var release = function () { if (stream) stream.getTracks().forEach(function (tr) { tr.stop(); }); stream = null; clearInterval(timer); };
  var stop = function () { if (rec && rec.state !== 'inactive') rec.stop(); };
  var soFar = function () { note.blob = new Blob(chunks, { type: pick[0].split(';')[0] }); note.secs = Math.min(max, (Date.now() - started) / 1000); };
  startB.addEventListener('click', function () {
    if (asking || rec) return;
    asking = true; state.textContent = '';
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
      asking = false; stream = s; chunks = [];
      rec = new MediaRecorder(s, { mimeType: pick[0] });
      note = { blob: null, secs: 0, ext: pick[1], key: 'v' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12), t: Date.now() };
      rec.ondataavailable = function (e) { if (!e.data || !e.data.size || !note) return; chunks.push(e.data); if (chunks.length % 5 === 0) { soFar(); keep(note); } };
      rec.onstop = function () {   // the button, five minutes, or the microphone taken away by a phone call
        rec = null; release(); soFar();
        if (!note.blob.size || note.secs < 0.5) { forget(); show('idle'); startB.focus(); return; }
        keep(note); showReady(); sendB.focus();
      };
      rec.start(1000); started = Date.now(); show('rec', t('rec')); stopB.focus();
      var tick = function () { var n = (Date.now() - started) / 1000; clock.textContent = '● ' + t('rec') + ' ' + mmss(n) + ' / ' + mmss(max); if (n >= max) stop(); };
      tick(); timer = setInterval(tick, 500);
    }).catch(function (e) {
      asking = false; rec = null; note = null; release();
      var n = e && e.name; show('idle', t(n === 'NotFoundError' ? 'nomic' : n === 'NotReadableError' || n === 'AbortError' ? 'busy' : 'denied'));
    });
  });
  stopB.addEventListener('click', stop);
  dropB.addEventListener('click', function () { forget(); show('idle'); startB.focus(); });
  sendB.addEventListener('click', function () {
    if (!note || sendB.disabled) return;
    var fd = new FormData();
    fd.append('_csrf', csrf ? csrf.value : '');
    fd.append('secs', String(Math.round(note.secs)));
    fd.append('key', note.key);
    fd.append('file', note.blob, 'nota-de-voz-' + new Date(note.t).toISOString().slice(0, 16).replace(/\D/g, '') + note.ext);
    sendB.disabled = dropB.disabled = true; state.textContent = t('sending');
    var c = new AbortController(), late = setTimeout(function () { c.abort(); }, 180000);   // a slow phone line still gets five minutes of sound through
    fetch(id, { method: 'POST', body: fd, credentials: 'same-origin', signal: c.signal, headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (r.redirected && new URL(r.url).pathname === '/ingresar') { location.assign('/ingresar?next=' + encodeURIComponent(location.pathname + location.search + '#mensajes')); return new Promise(function () {}); }
        if (!r.ok) throw new Error(r.status);
        return r.json();
      })
      .then(function () {
        forget(); show('idle', t('sent')); startB.focus({ preventScroll: true });
        if (window.LegalSound) window.LegalSound.play('sent');
        // From the Despacho inbox the page reloads, so the list of who is waiting updates too
        if (form.querySelector('input[name="back"][value="mensajes"]')) return location.reload();
        document.querySelector('[data-thread]').dispatchEvent(new Event('ld:check'));
      })
      .catch(function () { showReady(t('failed')); })
      .then(function () { clearTimeout(late); var lost = document.activeElement === document.body; sendB.disabled = dropB.disabled = false; if (lost && !sendB.hidden) sendB.focus({ preventScroll: true }); });
  });
  // Leaving while recording: ask first where the browser can, and keep what was said so far
  addEventListener('beforeunload', function (e) { if (rec) { e.preventDefault(); e.returnValue = ''; } });
  addEventListener('pagehide', function () { if (rec) { soFar(); keep(note); } stop(); release(); });
})();

// A link to a section folded in <details> (the state costs on a service page) opens it
(function () {
  var open = function () {
    var id = location.hash.length > 1 && decodeURIComponent(location.hash.slice(1)), t = id && document.getElementById(id);
    for (var e = t; e; e = e.parentElement) if (e.tagName === 'DETAILS') e.open = true;
  };
  open(); addEventListener('hashchange', open);
})();

// Full-screen document viewer: a tap on a preview ([data-dv], views/partials/doc-thumb.ejs) shows the document
// over the blurred page, one page at a time, drawn by our own server (/portal/archivos/:id/vista, src/previews.js).
// Turn pages with the arrows, the keyboard or a swipe; rotate; tap the page to zoom; download the file.
(function () {
  var doc = document, T = window.ldT, box, img, stage, nameEl, countEl, prev, next, dl, state = null, back = null, inHistory = false;
  var btn = function (cls, label, text) { var b = doc.createElement('button'); b.type = 'button'; b.className = cls; b.setAttribute('aria-label', label); b.title = label; b.textContent = text; return b; };
  var build = function () {
    box = doc.createElement('div'); box.className = 'dv'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.hidden = true;
    var bar = doc.createElement('div'); bar.className = 'dv-bar';
    nameEl = doc.createElement('strong'); nameEl.className = 'dv-name';
    countEl = doc.createElement('span'); countEl.className = 'dv-count'; countEl.setAttribute('aria-live', 'polite');
    var rot = btn('dv-btn dv-rot', T('Girar la página', 'Rotate the page', 'Seite drehen'), '⟳');
    dl = doc.createElement('a'); dl.className = 'dv-btn dv-dl'; dl.setAttribute('download', ''); dl.textContent = '⬇'; var dlt = doc.createElement('span'); dlt.className = 'dv-dl-t'; dlt.textContent = T('Descargar', 'Download', 'Herunterladen'); dl.append(dlt); dl.title = dlt.textContent;
    var x = btn('dv-btn dv-x', T('Cerrar', 'Close', 'Schließen'), '✕');
    bar.append(nameEl, countEl, rot, dl, x);
    stage = doc.createElement('div'); stage.className = 'dv-stage';
    img = doc.createElement('img'); img.className = 'dv-img'; img.alt = '';
    var msg = doc.createElement('p'); msg.className = 'dv-msg'; msg.textContent = T('No se pudo mostrar esta página. Puede descargar el archivo.', 'This page could not be shown. You can download the file.', 'Diese Seite konnte nicht angezeigt werden. Sie können die Datei herunterladen.');
    stage.append(img, msg);
    prev = btn('dv-nav dv-prev', T('Página anterior', 'Previous page', 'Vorherige Seite'), '‹');
    next = btn('dv-nav dv-next', T('Página siguiente', 'Next page', 'Nächste Seite'), '›');
    box.append(bar, stage, prev, next);
    doc.body.append(box);
    x.addEventListener('click', close);
    rot.addEventListener('click', function () { state.rot = (state.rot + 90) % 360; fit(); });
    prev.addEventListener('click', function () { go(state.p - 1); });
    next.addEventListener('click', function () { go(state.p + 1); });
    box.addEventListener('click', function (e) { if (e.target === box || e.target === stage) close(); });
    img.addEventListener('click', function () { stage.classList.toggle('dv-zoom'); fit(); });
    img.addEventListener('load', function () { stage.classList.remove('dv-loading', 'dv-fail'); fit(); });
    img.addEventListener('error', function () { stage.classList.remove('dv-loading'); stage.classList.add('dv-fail'); });
    var sx = null, sy = 0;
    stage.addEventListener('touchstart', function (e) { if (e.touches.length === 1 && !stage.classList.contains('dv-zoom')) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; } }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (sx == null) return; var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(state.p + (dx < 0 ? 1 : -1));
    });
    doc.addEventListener('keydown', function (e) {
      if (!state) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(state.p + 1); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(state.p - 1); }
      else if (e.key === 'Tab') {   // keep the focus inside the viewer
        var f = [].slice.call(box.querySelectorAll('button:not([hidden]), a[href]')).filter(function (el) { return el.offsetParent; });
        if (!f.length) return;
        if (e.shiftKey && doc.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && doc.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    addEventListener('resize', function () { if (state) fit(); });
  };
  // the page fills the screen whichever way it is turned
  var fit = function () {
    if (!state || !img.naturalWidth) return;
    var turned = state.rot % 180 !== 0, zoom = stage.classList.contains('dv-zoom');
    var w = stage.clientWidth - 16, h = stage.clientHeight - 16, iw = img.naturalWidth, ih = img.naturalHeight;
    var s = zoom ? Math.max(1, Math.min(w / iw, h / ih) * 2) : Math.min(w / (turned ? ih : iw), h / (turned ? iw : ih));
    img.style.width = Math.round(iw * s) + 'px'; img.style.height = Math.round(ih * s) + 'px';
    img.style.transform = state.rot ? 'rotate(' + state.rot + 'deg)' : '';
    img.style.margin = turned ? Math.round((iw - ih) * s / 2) + 'px ' + Math.round((ih - iw) * s / 2) + 'px' : '';
  };
  var src = function (p) { return '/portal/archivos/' + state.id + '/vista?p=' + p; };
  var go = function (p) {
    if (!state || p < 1 || p > state.n) return;
    state.p = p; state.rot = 0; stage.classList.remove('dv-zoom', 'dv-fail'); stage.classList.add('dv-loading');
    img.src = src(p);
    countEl.textContent = state.n > 1 ? T('Página ' + p + ' de ' + state.n, 'Page ' + p + ' of ' + state.n, 'Seite ' + p + ' von ' + state.n) : '';
    prev.hidden = state.n < 2 || p === 1; next.hidden = state.n < 2 || p === state.n;
    if (p < state.n) { var pre = new Image(); pre.src = src(p + 1); }
  };
  var open = function (a) {
    if (!box) build();
    back = a;
    state = { id: a.getAttribute('data-dv'), n: Math.max(1, Number(a.getAttribute('data-dv-n')) || 1), p: 1, rot: 0 };
    nameEl.textContent = a.getAttribute('data-dv-name') || '';
    box.setAttribute('aria-label', nameEl.textContent);
    dl.href = '/portal/archivos/' + state.id;
    box.hidden = false; doc.documentElement.classList.add('dv-open');
    go(1);
    try { history.pushState({ dv: 1 }, ''); inHistory = true; } catch (e) { /* none */ }   // the phone's Back button closes it, instead of leaving the page
    box.querySelector('.dv-x').focus();
  };
  var close = function () {
    if (!state) return;
    if (inHistory) { inHistory = false; history.back(); }
    state = null; box.hidden = true; img.removeAttribute('src'); doc.documentElement.classList.remove('dv-open');
    if (back && back.focus) back.focus({ preventScroll: true });
  };
  addEventListener('popstate', function () { if (state && inHistory) { inHistory = false; close(); } });
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-dv]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault(); open(a);
  });
})();

// Read aloud (🔊) in the Oficina Digital: the firm's messages and Leo's "Ahora, solo esto" card, for anyone who
// prefers to listen. Only a voice that runs on the device itself (voice.localService): some browsers also offer
// online voices that send the text to the browser maker, and the client's case text never goes to a third party.
// With no such voice for the page's language, no button shows.
(function () {
  if (location.pathname.indexOf('/portal') !== 0 || !('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) return;
  var T = window.ldT, lang = (document.documentElement.lang || 'es').slice(0, 2), syn = window.speechSynthesis, voice = null, playing = null;
  var PREFER = { es: /-(DO|US|419|MX|CO|PR)/i, en: /-US/i, de: /-DE/i };
  function pick() {
    var vs = syn.getVoices().filter(function (v) { return v.localService && v.lang && v.lang.toLowerCase().indexOf(lang) === 0; });
    voice = vs.filter(function (v) { return PREFER[lang] && PREFER[lang].test(v.lang); })[0] || vs[0] || null;
    return voice;
  }
  function textOf(el) {
    var c = el.cloneNode(true);
    [].forEach.call(c.querySelectorAll('form, button, input, select, textarea, .say-btn, .drop, [hidden], [aria-hidden="true"]'), function (x) { x.remove(); });
    return c.textContent.replace(/\s+/g, ' ').trim();
  }
  function stop() {
    syn.cancel();
    if (playing) { playing.setAttribute('aria-pressed', 'false'); playing.textContent = '🔊 ' + T('Escuchar', 'Listen', 'Anhören'); playing = null; }
  }
  function say(el, b) {
    var was = playing === b; stop(); if (was) return;
    var u = new SpeechSynthesisUtterance(textOf(el)); u.voice = voice; u.lang = voice.lang; u.rate = 0.95;
    u.onend = u.onerror = function () { if (playing === b) stop(); };
    playing = b; b.setAttribute('aria-pressed', 'true'); b.textContent = '⏹ ' + T('Parar', 'Stop', 'Stopp');
    syn.speak(u);
  }
  function add() {
    if (!voice && !pick()) return;
    [].forEach.call(document.querySelectorAll('.msg:not(.msg-mine) .msg-body, .leo-now'), function (el) {
      if (el.getAttribute('data-say')) return; el.setAttribute('data-say', '1');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'say-btn'; b.setAttribute('aria-pressed', 'false');
      b.textContent = '🔊 ' + T('Escuchar', 'Listen', 'Anhören');
      b.setAttribute('aria-label', el.classList.contains('leo-now') ? T('Escuchar lo que dice Leo', 'Listen to what Leo says', 'Anhören, was Leo sagt') : T('Escuchar este mensaje', 'Listen to this message', 'Diese Nachricht anhören'));
      b.addEventListener('click', function () { say(el, b); });
      if (el.classList.contains('leo-now')) { var tag = el.querySelector('.leo-now-tag'); (tag || el).append(b); } else el.after(b);
    });
  }
  add();
  if (syn.addEventListener) syn.addEventListener('voiceschanged', add); else syn.onvoiceschanged = add;
  // messages that arrive while the page is open
  var list = document.querySelector('.thread, .msgs, ol.msg-list') || document.querySelector('.msg') && document.querySelector('.msg').parentNode;
  if (list && window.MutationObserver) new MutationObserver(function () { add(); }).observe(list, { childList: true });
  addEventListener('pagehide', stop);
})();

// Varios trámites a la vez (/empezar/varios): the sum of the fixed fees ticked, in both currencies.
(function () {
  var f = document.querySelector('form[data-ms]'), out = f && f.querySelector('[data-ms-total]');
  if (!f || !out) return;
  var n = function (x) { return x.toLocaleString('en-US'); };
  var show = function () {
    var dop = 0, usd = 0, min = 0, other = false, any = false, unit = false, q = 'evento=' + encodeURIComponent(f.elements.evento.value);
    [].forEach.call(f.querySelectorAll('input[name="servicios"]:checked'), function (c) {
      any = true; q += '&servicios=' + encodeURIComponent(c.value);
      if (c.dataset.unit) unit = true;
      if (c.dataset.dop) { dop += Number(c.dataset.dop); usd += Number(c.dataset.usd); } else { other = true; min += Number(c.dataset.min || 0); }
    });
    // The paper list and the sign-in detour carry what is ticked
    var papers = f.querySelector('[data-ms-papers]'); if (papers) papers.href = '/empezar/varios/lista?' + q;
    [].forEach.call(document.querySelectorAll('a[data-ms-signin]'), function (a) {
      var u = new URL(a.href); u.searchParams.set('next', '/empezar/varios?' + q); a.href = u.pathname + u.search;
    });
    out.hidden = false;
    if (!any) { out.textContent = out.dataset.none; return; }
    out.textContent = (dop ? out.dataset.sum.replace('{dop}', 'RD$' + n(dop)).replace('{usd}', 'US$' + n(usd)) : '') + (other ? (dop ? out.dataset.other : out.dataset.only) + (min ? out.dataset.min.replace('{min}', 'RD$' + n(min)) : '') : '') + '.';
    if (unit) { var sm = document.createElement('small'); sm.textContent = out.dataset.unit; out.append(sm); }
  };
  f.addEventListener('change', show);
  // The draft goes once the cases exist: marked here, cleared on the page of the Oficina Digital that follows (below)
  f.addEventListener('submit', function () { try { sessionStorage.setItem('ld-varios-sent', '1'); } catch (e) { /* storage off */ } });
  addEventListener('pageshow', show);   // the browser puts the ticks back after "Atrás"
  show();
})();
(function () {
  try {
    if (!sessionStorage.getItem('ld-varios-sent')) return;
    if (/^\/portal(\/casos\/\d+)?$/.test(location.pathname)) localStorage.removeItem('ld-draft-varios');
    if (!document.querySelector('form[data-ms]')) sessionStorage.removeItem('ld-varios-sent');
  } catch (e) { /* storage off */ }
})();

// Lista para reunir sus papeles: the ticks stay in this browser only, one entry per list, none when nothing is ticked.
(function () {
  var page = document.querySelector('[data-sl-key]');
  if (!page) return;
  var key = 'ld-lista-' + page.dataset.slKey, boxes = [].slice.call(page.querySelectorAll('input[data-sl]')), had = [];
  try { had = JSON.parse(localStorage.getItem(key)) || []; localStorage.setItem('ld-lista-x', '1'); localStorage.removeItem('ld-lista-x'); } catch (e) { return; }
  boxes.forEach(function (b) { b.checked = had.indexOf(b.dataset.sl) >= 0; });
  var kept = page.querySelector('[data-sl-kept]'); if (kept) kept.hidden = false;
  page.addEventListener('change', function (e) {
    if (!e.target.matches('input[data-sl]')) return;
    // Papers of the same moment that this selection does not show keep their tick
    var here = boxes.map(function (b) { return b.dataset.sl; });
    had = had.filter(function (d) { return here.indexOf(d) < 0; }).concat(boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.dataset.sl; }));
    try { if (had.length) localStorage.setItem(key, JSON.stringify(had)); else localStorage.removeItem(key); } catch (x) { /* storage full */ }
  });
})();

// Despacho header menus ("Más" and the lawyer's account, views/partials/top.ejs): a button opens its panel;
// Escape, a click outside, opening another menu or the language menu close it. ↓/↑ move through the items.
(function () {
  var dds = Array.prototype.slice.call(document.querySelectorAll('[data-dd]'));
  if (!dds.length) return;
  var lang = document.querySelector('[data-lang-menu]');
  function items(dd) { return Array.prototype.slice.call(dd.querySelectorAll('.dd-item')); }
  function shut(dd, focus) {
    if (!dd.classList.contains('open')) return;
    dd.classList.remove('open');
    var b = dd.querySelector('.dd-btn'); b.setAttribute('aria-expanded', 'false');
    if (focus) b.focus();
  }
  function open(dd) {
    dds.forEach(function (o) { if (o !== dd) shut(o); });
    if (lang) lang.open = false;
    dd.classList.add('open');
    dd.querySelector('.dd-btn').setAttribute('aria-expanded', 'true');
  }
  dds.forEach(function (dd) {
    var b = dd.querySelector('.dd-btn');
    b.addEventListener('click', function () { if (dd.classList.contains('open')) shut(dd); else open(dd); });
    b.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown') return;
      e.preventDefault(); open(dd); var it = items(dd); if (it[0]) it[0].focus();
    });
    dd.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && dd.classList.contains('open')) { e.stopPropagation(); shut(dd, true); return; }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' || e.target === b) return;
      var it = items(dd), i = it.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      it[(i + (e.key === 'ArrowDown' ? 1 : -1) + it.length) % it.length].focus();
    });
    dd.addEventListener('focusout', function (e) { if (e.relatedTarget && !dd.contains(e.relatedTarget)) shut(dd); });
  });
  document.addEventListener('click', function (e) { dds.forEach(function (dd) { if (!dd.contains(e.target)) shut(dd); }); });
  if (lang) lang.addEventListener('toggle', function () { if (lang.open) dds.forEach(function (dd) { shut(dd); }); });
  var toggle = document.querySelector('.nav-toggle');
  if (toggle) toggle.addEventListener('click', function () { dds.forEach(function (dd) { shut(dd); }); });
})();

// ---------- Endless animations rest while they are off the screen ----------
// Leo's moving figures and the footer's landscape are SVG drawings: each frame of them restyles the page, so they pause out of sight
(function () {
  if (!('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { e.target.classList.toggle('anim-off', !e.isIntersecting); });
  }, { rootMargin: '80px 0px' });
  var watch = function (root) { (root || document).querySelectorAll('svg.leo-live, .paisaje, .lia-face, .cta-leo').forEach(function (n) { if (!n.dataset.animWatch) { n.dataset.animWatch = '1'; io.observe(n); } }); };
  var go = function () { watch(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

// A slip in the email's address ("gmial.com", "hotmail.con") means no code, no link and no notice ever arrives:
// under the box, one tap puts it right. Only a suggestion; nothing is blocked and nothing is sent.
(function () {
  var names = { gmail: /^(gmial|gmai|gmal|gmil|gamil|gmali|gmaill|gmeil|gnail|gimail|ggmail)$/, hotmail: /^(hotmial|hotmai|hotmal|hotmil|hotamil|hotnail|hotmaill|hotmeil|homail|hormail|otmail)$/, outlook: /^(outlok|outloook|outllook|oulook|outook|outlock|autlook)$/, yahoo: /^(yaho|yahooo|yhoo|yahho|yhaoo|yajoo)$/, icloud: /^(iclud|icoud|iclod|icluod|iclould)$/ };
  var fix = function (value) {
    var m = /^([^@\s]+)@([a-z]+)\.?([a-z.]*)$/i.exec(String(value).trim());
    if (!m) return '';
    var name = m[2].toLowerCase(), end = m[3].toLowerCase(), glued = /^(gmail|hotmail|outlook|yahoo|icloud)com$/.exec(name);
    if (glued && !end) return m[1] + '@' + glued[1] + '.com';
    if (!end) return '';
    var good = names[name] ? name : Object.keys(names).filter(function (k) { return names[k].test(name); })[0];
    if (!good) return '';
    if (/^(con|cm|co|om|comm|coom|cim|cpm|vom|xom|ocm|cmo)$/.test(end)) end = 'com';
    var out = good + '.' + end;
    return out === name + '.' + m[3].toLowerCase() ? '' : m[1] + '@' + out;
  };
  var ask = function (right) { return ldT('¿Quiso decir ' + right + '?', 'Did you mean ' + right + '?', 'Meinten Sie ' + right + '?'); };
  document.querySelectorAll('input[type=email][autocomplete=email], input[type=email][autocomplete=username]').forEach(function (box) {
    var note = document.createElement('p'), b = document.createElement('button'), timer;
    note.className = 'mail-fix'; note.setAttribute('role', 'status'); b.type = 'button'; b.className = 'link';
    box.after(note);
    var look = function () {
      var right = fix(box.value);
      if (!right) { note.textContent = ''; return; }
      b.textContent = ask(right); b.dataset.to = right;
      if (!b.isConnected) note.appendChild(b);
    };
    b.addEventListener('click', function () { box.value = b.dataset.to; note.textContent = ''; box.dispatchEvent(new Event('input', { bubbles: true })); box.dispatchEvent(new Event('change', { bubbles: true })); box.focus(); });
    // a moment after the typing stops, so the page does not move under a finger on its way to the button
    box.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(look, 700); });
    if (box.value) look();
  });
  // On the code step the address is already sent: offer to start again with the right one
  var sentTo = document.querySelector('form[data-lc-form] input[name=email]'), right = sentTo && fix(sentTo.value);
  if (right) {
    var p = document.createElement('p'), a = document.createElement('a');
    p.className = 'mail-fix'; a.textContent = ask(right);
    a.href = '/ingresar?correo=' + encodeURIComponent(right) + (sentTo.form.next.value ? '&next=' + encodeURIComponent(sentTo.form.next.value) : '');
    p.appendChild(a); document.getElementById('code-hint').after(p);
  }
})();

// One sign-in page (views/login.ejs): with the password left empty the button sends a code instead; a password
// filled by the browser counts as typed. On the code step a full code signs in by itself, and "Pedir otro
// código" rests for 30 seconds so the first email has time to arrive.
(function () {
  var doc = document;
  // A link from a notice opens a part of a page (…/casos/3#mensajes). The server never sees that part, so the forms
  // here carry it: after signing in, the person lands on the message or the document, not at the top.
  if (location.pathname === '/ingresar' && location.hash.length > 1 && location.hash !== '#password') {
    doc.querySelectorAll('form input[name=next]').forEach(function (i) { if (i.value && i.value.indexOf('#') < 0) i.value += location.hash; });
  }
  var login = doc.querySelector('form[data-lc-login]');
  if (login) {
    var pw = login.querySelector('#password'), btn = login.querySelector('button[type=submit]');
    var filled = function () { try { return pw.value !== '' || pw.matches(':autofill'); } catch (e) { try { return pw.matches(':-webkit-autofill'); } catch (e2) { return false; } } };
    var sync = function () { btn.textContent = filled() ? btn.dataset.pw : btn.dataset.code + ' →'; };
    ['input', 'change'].forEach(function (k) { pw.addEventListener(k, sync); });
    sync(); setTimeout(sync, 400); setTimeout(sync, 1500);   // password managers fill a little after load
    if (location.hash === '#password') pw.focus();
    var linkFail = login.closest('section').querySelector('[data-errors]');
    if (linkFail && location.pathname !== '/ingresar') history.replaceState(null, '', login.dataset.lcHere);
  }
  var codeForm = doc.querySelector('form[data-lc-form]');
  if (codeForm) {
    var code = codeForm.querySelector('input[name=code]'), sent = false;
    // The page came from a form. On a phone the browser often reloads it after a look at the email: this address
    // opens the same step again instead of asking for another code, which would end the one just sent.
    history.replaceState(null, '', codeForm.dataset.lcHere);
    // Where they were going, for the email's link, which opens in another tab. It stays on this device.
    try {
      var going = codeForm.querySelector('input[name=next]').value;
      if (going) localStorage.setItem('ld-lc-next', JSON.stringify({ to: going, at: Date.now() })); else localStorage.removeItem('ld-lc-next');
    } catch (e) { /* private mode */ }
    code.addEventListener('input', function () {
      var d = code.value.replace(/\D/g, '');
      if (d.length === 6 && !sent) { sent = true; code.value = d; if (codeForm.requestSubmit) codeForm.requestSubmit(); else codeForm.submit(); }
      else if (d.length < 6) sent = false;
    });
  }
  var linkNext = doc.querySelector('input[data-lc-next]');
  if (linkNext) try {
    var kept = JSON.parse(localStorage.getItem('ld-lc-next'));
    localStorage.removeItem('ld-lc-next');
    if (kept && Date.now() - kept.at < 15 * 60e3) linkNext.value = kept.to;
  } catch (e) { /* nothing kept */ }
  var again = doc.querySelector('form[data-lc-again] button');
  if (again && !doc.querySelector('.errors, [data-errors]')) {
    var label = again.textContent, left = 30;
    again.disabled = true;
    var tick = function () {
      if (left <= 0) { again.disabled = false; again.textContent = label; return; }
      again.textContent = again.dataset.wait + ' 0:' + (left < 10 ? '0' : '') + left; left--; setTimeout(tick, 1000);
    };
    tick();
  }
})();

// Chat con Leo en el Despacho (views/admin/leo-chat.ejs): new lines arrive as the person writes, and the lawyer's
// message is sent without leaving the page.
(function () {
  var thread = document.querySelector('[data-lc-thread]');
  if (!thread) return;
  var names = {}; try { names = JSON.parse(thread.dataset.lcNames || '{}'); } catch (e) { /* defaults */ }
  var after = Number(thread.dataset.lcAfter) || 0, src = thread.dataset.lcSrc, live = document.querySelector('[data-lc-live]');
  var form = document.querySelector('[data-lc-reply]'), busy = false;
  var add = function (x) {
    if (thread.querySelector('[data-id="' + x.id + '"]')) return;
    var li = document.createElement('li'); li.className = 'lc-line lc-' + x.who + ' lc-fresh'; li.dataset.id = x.id;
    var who = document.createElement('p'); who.className = 'lc-who';
    who.textContent = (x.who === 'lawyer' ? x.name : names[x.who] || x.who) + ' · ';
    var when = document.createElement('span'); when.className = 'hint'; when.textContent = x.when; who.append(when);
    var body = document.createElement('div'); body.className = 'lc-body'; body.textContent = x.text;
    li.append(who, body); thread.append(li);
    after = Math.max(after, x.id);
  };
  var nearEnd = function () { return window.innerHeight + window.scrollY > document.body.scrollHeight - 300; };
  var check = function () {
    if (busy || document.hidden) return Promise.resolve();
    busy = true;
    return fetch(src + '?after=' + after, { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j) return;
      if (live) live.hidden = !j.live;
      document.querySelectorAll('[data-lc-here]').forEach(function (x) { x.hidden = (x.dataset.lcHere === '1') !== !!j.here; });
      var end = nearEnd();
      j.lines.forEach(add);
      if (j.lines.length && end && form) form.scrollIntoView({ block: 'end', behavior: 'smooth' });
    }).catch(function () { /* next time */ }).then(function () { busy = false; });
  };
  setInterval(check, 4000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  if (form) form.addEventListener('submit', function (e) {
    var ta = form.querySelector('textarea'); if (!ta.value.trim()) return;
    e.preventDefault();
    var btn = form.querySelector('button[type=submit]'); btn.disabled = true;
    fetch(form.action, { method: 'POST', credentials: 'same-origin', headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)) })
      .then(function (r) { if (!r.ok) throw 0; form.reset(); return check(); })   // reset, not an empty value: that would show as an error
      .catch(function () { form.submit(); })
      .then(function () { btn.disabled = false; btn.classList.remove('is-busy'); form._sent = false; ta.focus(); });   // the next one can go at once
  });
})();

// ---------- Page speed and reading, as visitors feel it (Despacho → Estadísticas) ----------
// Sent once as plain numbers when the page is left: the three Core Web Vitals the browser measures (how long the
// main content took to show, how fast a tap answered, how much the page jumped), how many seconds the page was in
// view, how far down it was scrolled, the screen width, and whether a WhatsApp, phone or email link was used.
// Nothing typed and nothing about the person. Not in the Despacho.
(function () {
  if (!navigator.sendBeacon || /^\/admin(\/|$)/.test(location.pathname)) return;
  var v = { lcp: null, inp: null, cls: 0 }, sent = false, hasLcp = false, hasCls = false;
  function watch(type, fn, opts) { try { new PerformanceObserver(function (l) { l.getEntries().forEach(fn); }).observe(Object.assign({ type: type, buffered: true }, opts || {})); return true; } catch (e) { return false; } }
  if ('PerformanceObserver' in window) {
    hasLcp = watch('largest-contentful-paint', function (e) { v.lcp = Math.round(e.renderTime || e.startTime); });
    hasCls = watch('layout-shift', function (e) { if (!e.hadRecentInput) v.cls += e.value; });
    watch('event', function (e) { if (e.interactionId && (v.inp == null || e.duration > v.inp)) v.inp = Math.round(e.duration); }, { durationThreshold: 40 });
  }
  // Seconds in view (a hidden tab does not count) and the deepest point reached
  var shown = 0, since = document.visibilityState === 'visible' ? Date.now() : 0, deep = 0, clicks = {};
  function depth() {
    var h = document.documentElement.scrollHeight - innerHeight;
    var d = h <= 0 ? 100 : Math.round(Math.min(100, (scrollY / h) * 100));
    if (d > deep) deep = d;
  }
  addEventListener('scroll', function () { if (!depth.t) depth.t = requestAnimationFrame(function () { depth.t = 0; depth(); }); }, { passive: true });
  addEventListener('load', function () { requestAnimationFrame(depth); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/^https?:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//.test(h) || /^whatsapp:/.test(h)) clicks.whatsapp = 1;
    else if (/^tel:/.test(h)) clicks.phone = 1;
    else if (/^mailto:/.test(h)) clicks.email = 1;
  }, true);
  function send(e) {
    if (since) { shown += Date.now() - since; since = 0; }
    if (e.type === 'visibilitychange' && document.visibilityState === 'visible') { since = Date.now(); return; }
    if (sent) return;
    sent = true;
    var b = new URLSearchParams();
    if (hasLcp && v.lcp != null) b.set('lcp', v.lcp);
    if (v.inp != null) b.set('inp', v.inp);
    if (hasCls) b.set('cls', v.cls.toFixed(3));
    b.set('page', location.pathname); b.set('secs', Math.round(shown / 1000)); b.set('scroll', deep); b.set('w', innerWidth);
    var c = Object.keys(clicks); if (c.length) b.set('clicks', c.join(','));
    navigator.sendBeacon('/metricas-web', b);
  }
  document.addEventListener('visibilitychange', send);
  window.addEventListener('pagehide', send);
})();
