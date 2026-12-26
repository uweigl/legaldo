// /leyes/historia/camino: the 3D walk (trial: 1844). The page reads whole without this file: five cards in order.
// With it, "Caminar" opens the street: hold a finger (or the mouse, or ↑) to walk, let go to stop, drag to look round.
// Leo flies ahead from stop to stop and says one sentence; what can be looked at glows, and opens its card.
// Nothing of the street is loaded before the tap. camino-gl.js draws; the words are all in views/laws-walk.ejs.
(function () {
  'use strict';
  const root = document.querySelector('[data-cm]'); if (!root) return;
  const $ = (s, el) => (el || root).querySelector(s), $$ = (s, el) => Array.from((el || root).querySelectorAll(s));
  const D = root.dataset, box = $('[data-cm-stage]'), canvas = $('canvas', box), go = $('[data-cm-go]');
  const can = () => { try { return Boolean(window.WebGL2RenderingContext && box.showModal && document.createElement('canvas').getContext('webgl2')); } catch { return false; } };
  if (!can()) { $('[data-cm-old]').hidden = false; return; }
  go.hidden = false; root.classList.add('cm-on');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const sound = (n) => { if (window.LegalSound) window.LegalSound.play(n); };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t), step = (a, b, x) => ease(clamp((x - a) / (b - a), 0, 1)), mix3 = (a, b, t) => a.map((x, i) => mix(x, b[i], t));

  // ---------- the stops: where the visitor stands (metres along the street), what glows, where Leo lands ----------
  const X = 3.75, STOPS = [
    { s: 0, x: 0, thing: null, perch: [-3.36, 0.545, -5.9] },
    { s: 6.6, x: 0.5, thing: [-3.93, 1.62, -8.58], perch: [-3.28, 0.975, -9.75] },
    { s: 14.8, x: 0.5, thing: [3.22, 0.98, -16.47], perch: [3.34, 0.62, -17.02] },
    { s: 22.4, x: 0.3, thing: [-3.82, 1.24, -24.30], perch: [-3.70, 0.95, -24.92] },
    { s: 28.2, x: -0.3, thing: [3.33, 2.32, -30.35], perch: [3.36, 0.895, -29.55] },
    { s: 37.2, x: 0, thing: [1.15, 5.45, -47.2], perch: [-0.75, 0.92, -42.3] },
  ], END = 38, SCALE = 0.155;
  const spots = $$('[data-cm-spot]', box), cards = $$('[data-cm-card]', box), says = $$('[data-cm-say]', box), dots = $$('[data-cm-dot]', box);

  let E = null, M = null, leo = null, street = null, flat = null, art = {}, running = false, raf = 0, last = 0, T = 0, W = 0, H = 0, res = 1, slow = 0;
  let s = 0, v = 0, want = 0, auto = null, yaw = 0, pitch = 0, dy = 0, dp = 0, focus = 0, stop = 0, seen = new Set(), card = -1;
  const bird = { at: 0, from: null, to: null, t: 1, p: [0, 0, 0], turn: 0, open: 0, flap: 0, bank: 0, lid: 0, blink: 2, yaw: 0, pitch: 0, roll: 0, look: 0, puff: 0 };

  // ---------- loading ----------
  const bar = $('[data-cm-bar]', box), pct = $('[data-cm-pct]', box); let got = 0;
  const ALL = 20, tick = () => { got++; bar.style.transform = 'scaleX(' + got / ALL + ')'; pct.textContent = Math.round(got / ALL * 100) + ' %'; };
  const script = (src) => new Promise((ok, no) => { const x = document.createElement('script'); x.src = src; x.onload = () => { tick(); ok(); }; x.onerror = () => no(new Error(src)); document.head.append(x); });
  const file = (src) => fetch(src).then((r) => { if (!r.ok) throw new Error(src); return r.arrayBuffer(); }).then((b) => { tick(); return b; });
  const pic = (src) => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => { tick(); (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); }; i.onerror = () => no(new Error(src)); i.src = src; });
  async function load() {
    const F = JSON.parse(D.files), small = Math.min(screen.width, screen.height) * (devicePixelRatio || 1) < 700 ? 512 : 1024;
    const [, cb, lb, light, ...p] = await Promise.all([window.CaminoGL ? tick() : script(F.gl), file(F.calle), file(F.leo), pic(F.luz), ...F.pics.map(pic), ...F.highs.map(pic)]);
    E = window.CaminoGL(canvas); if (!E) throw new Error('webgl'); M = window.CaminoGL.M;
    const n = F.pics.length; street = E.street(cb, p.slice(0, n), p.slice(n), light, small); tick(); leo = E.leo(lb); flat = E.flat(); tick();
    try { await Promise.all([document.fonts.load('700 60px "Libre Caslon Text"'), document.fonts.load('italic 40px "Libre Caslon Text"')]); } catch { /* the page's other serif will do */ }
    art.door = flat.picture(doorSheet()); art.left = flat.picture(bookPage(0)); art.right = flat.picture(bookPage(1)); tick();
  }
  // The sheets one can read in the street, written with the page's own type
  const sheet = (w, h, bg, seed) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, w, h); let r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 34; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1), a = 0.05 * rnd(); g.addColorStop(0, 'rgba(120,80,30,' + a + ')'); g.addColorStop(1, 'rgba(120,80,30,0)'); x.save(); x.translate(rnd() * w, rnd() * h); x.scale(60 + rnd() * 200, 40 + rnd() * 160); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); } x.fillStyle = '#33200f'; x.textAlign = 'center'; return [c, x, rnd]; };
  const lines = (x, rnd, x0, x1, y0, y1, gap) => { x.strokeStyle = 'rgba(58,38,18,.72)'; x.lineWidth = 3; for (let y = y0; y < y1; y += gap) { x.beginPath(); let a = x0; const e = x1 - (rnd() < 0.2 ? (x1 - x0) * 0.4 * rnd() : 0); x.moveTo(a, y); while (a < e) { a += 9; x.lineTo(a, y + (rnd() - 0.5) * 7); if (rnd() < 0.16) { a += 13; x.moveTo(a, y); } } x.stroke(); } };
  function doorSheet() { const [c, x, r] = sheet(640, 900, '#eddcb2', 11), f = '"Libre Caslon Text", Georgia, serif'; x.font = '700 62px ' + f; x.fillText('CONSTITUCIÓN', 320, 120, 560); x.font = 'italic 40px ' + f; x.fillText('San Cristóbal', 320, 190); x.fillText('6 de noviembre de 1844', 320, 244); x.fillRect(250, 276, 140, 3); lines(x, r, 70, 570, 330, 850, 30); x.fillStyle = '#2a2622'; [[44, 36], [596, 36]].forEach((p) => { x.beginPath(); x.arc(p[0], p[1], 9, 0, 7); x.fill(); }); return c; }
  function bookPage(k) { const [c, x, r] = sheet(420, 600, '#efe2c2', 23 + k), f = '"Libre Caslon Text", Georgia, serif'; if (k) { lines(x, r, 40, 380, 70, 560, 26); } else { x.font = '700 58px ' + f; x.fillText('CODE', 210, 200); x.fillText('CIVIL', 210, 268); x.font = 'italic 32px ' + f; x.fillText('des Français', 210, 330); x.fillRect(160, 360, 100, 3); } return c; }

  // ---------- opening and leaving ----------
  let ready = null, back = null;
  async function enter() {
    back = document.activeElement; box.showModal(); document.documentElement.classList.add('cm-lock'); box.classList.remove('is-bad'); size();
    ready = ready || load();
    try { await ready; } catch (e) { ready = null; got = 0; box.classList.add('is-bad'); $('[data-cm-bad]', box).focus(); return; }
    if (!box.open) return;
    box.classList.add('is-in'); if (!seen.size) { s = 0; land(0, true); } hear(); running = true; last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); speak(stop); canvas.focus({ preventScroll: true });
  }
  function leave() { running = false; cancelAnimationFrame(raf); want = 0; auto = null; quiet(); document.documentElement.classList.remove('cm-lock'); shut(true); if (back && back.focus) back.focus(); }
  go.addEventListener('click', enter); $('[data-cm-again]', box).addEventListener('click', () => { box.close(); enter(); });
  $$('[data-cm-close]', box).forEach((b) => b.addEventListener('click', () => box.close())); box.addEventListener('close', leave);
  box.addEventListener('cancel', (e) => { if (card >= 0) { e.preventDefault(); shut(); } });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); running = false; ready = null; got = 0; seen.clear(); box.classList.remove('is-in'); box.classList.add('is-bad'); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { running = false; cancelAnimationFrame(raf); quiet(); } else if (box.open && box.classList.contains('is-in')) { running = true; last = 0; raf = requestAnimationFrame(frame); hear(); } });

  // ---------- walking and looking ----------
  let hold = null; const keys = new Set();
  canvas.addEventListener('pointerdown', (e) => { if (e.button) return; if (hold) return; canvas.setPointerCapture(e.pointerId); hold = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0, t: performance.now(), walk: 0 }; hold.walk = setTimeout(() => { if (hold && hold.far < 12) { hold.on = true; auto = null; shut(); used(); } }, 170); });
  canvas.addEventListener('pointermove', (e) => { if (!hold || e.pointerId !== hold.id) return; const x = e.clientX - hold.x, y = e.clientY - hold.y; hold.x = e.clientX; hold.y = e.clientY; hold.far += Math.abs(x) + Math.abs(y); const k = 2.4 / Math.max(320, Math.min(W, H) || 320) * (hold.on ? 0.6 : 1); dy = clamp(dy - x * k, -2.6, 2.6); dp = clamp(dp + y * k, -0.9, 1.0); });
  const up = (e) => { if (!hold || e.pointerId !== hold.id) return; clearTimeout(hold.walk); if (hold.far < 10 && !hold.on && performance.now() - hold.t < 400) tap(e.clientX, e.clientY); hold = null; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  box.addEventListener('wheel', (e) => { if (e.target.closest('[data-cm-card]') || !running) return; e.preventDefault(); auto = null; if (card >= 0) shut(); v = clamp(v + e.deltaY * (e.deltaMode ? 0.09 : 0.0032), -3.2, 3.2); used(); }, { passive: false });
  const KEY = { ArrowUp: 1, w: 1, W: 1, ArrowDown: -1, s: -1, S: -1 };
  box.addEventListener('keydown', (e) => { if (e.target.closest('[data-cm-card]') && e.key !== 'Escape') return; if (KEY[e.key]) { keys.add(KEY[e.key]); auto = null; shut(); used(); e.preventDefault(); } else if (e.key === 'ArrowLeft') { dy += 0.16; e.preventDefault(); } else if (e.key === 'ArrowRight') { dy -= 0.16; e.preventDefault(); } });
  box.addEventListener('keyup', (e) => { if (KEY[e.key]) keys.delete(KEY[e.key]); }); window.addEventListener('blur', () => keys.clear());
  const walk = (i) => { shut(); auto = clamp(i, 0, STOPS.length - 1); dy *= 0.3; dp = 0; used(); if (calm.matches) { s = STOPS[auto].s; auto = null; } };
  dots.forEach((b, i) => b.addEventListener('click', () => walk(i))); $('[data-cm-next]', box).addEventListener('click', () => { if (stop === STOPS.length - 1 && s > STOPS[stop].s - 0.5) { walk(0); return; } walk(s < STOPS[stop].s - 0.5 ? stop : stop + 1); });
  const used = () => { box.classList.add('is-used'); };
  function tap(x, y) { if (Math.hypot(x - bird.sx, y - bird.sy) < bird.sr * 1.1) { sound('hoot'); bird.look = 2.4; bird.puff = 1; bird.blink = 0.4; speak(bird.at); } else if (card >= 0) shut(); }

  // ---------- cards and Leo's words ----------
  spots.forEach((b, i) => b.addEventListener('click', () => open(i)));
  function open(i) { shut(); card = i; cards[i].hidden = false; auto = i + 1; box.classList.add('has-card'); seen.add(i + 1); spots[i].classList.add('is-seen'); dots[i + 1].classList.add('is-seen'); sound('page'); $('h3', cards[i]).focus({ preventScroll: true }); }
  function shut(silent) { if (card < 0) return; const i = card; cards[i].hidden = true; card = -1; box.classList.remove('has-card'); if (!silent) { sound('page'); spots[i].focus({ preventScroll: true }); if (document.activeElement !== spots[i]) canvas.focus({ preventScroll: true }); } }
  $$('[data-cm-shut]', box).forEach((b) => b.addEventListener('click', () => shut()));
  let said = -1; function speak(i) { if (said === i) return; says.forEach((p, k) => { p.hidden = k !== i; }); said = i; }

  // ---------- Leo: he waits at the next stop, takes off when the visitor comes past, and lands looking at them ----------
  const facing = (p) => Math.atan2(pathX(s) - p[0], -s - p[2]);
  function land(i, now) { bird.at = i; if (now || calm.matches) { bird.p = STOPS[i].perch.slice(); bird.t = 1; bird.turn = facing(bird.p); return; } bird.from = bird.p.slice(); bird.to = STOPS[i].perch; bird.t = 0; bird.far = Math.hypot(bird.to[0] - bird.from[0], bird.to[2] - bird.from[2]); speak(-1); }
  function fly(dt) {
    const b = bird, cam = eye;
    if (b.t < 1) {
      b.t = Math.min(1, b.t + dt / clamp(b.far / 4.6, 1.5, 3.4)); const t = b.t, k = ease(t), mid = Math.min(1, t * 5) * Math.min(1, (1 - t) * 4);
      const old = b.p.slice(); b.p = [mix(b.from[0], b.to[0], k) * (1 - 0.72 * Math.sin(Math.PI * k)), mix(b.from[1], b.to[1], k) + 1.25 * Math.sin(Math.PI * Math.pow(k, 0.85)), mix(b.from[2], b.to[2], k)];
      const vx = b.p[0] - old[0], vz = b.p[2] - old[2], head = t < 0.86 && Math.hypot(vx, vz) > 1e-4 ? Math.atan2(vx, vz) : facing(b.p), d = Math.atan2(Math.sin(head - b.turn), Math.cos(head - b.turn)); b.turn += d * Math.min(1, dt * 5); b.bank = mix(b.bank, clamp(-d * 0.9, -0.5, 0.5), Math.min(1, dt * 4));
      b.open = mix(b.open, mid > 0.12 ? 1 : 0, Math.min(1, dt * 7)); b.tilt = mix(b.tilt || 0, 0.62 * mid * (t > 0.8 ? -0.35 : 1), Math.min(1, dt * 5)); const beat = T * (t < 0.22 || t > 0.78 ? 17 : 10.5), amp = t > 0.35 && t < 0.62 ? 0.32 : 0.72; b.flap = Math.sin(beat) * amp + 0.12; b.bend = Math.sin(beat - 0.9) * 0.34; b.lift = -Math.sin(beat - 0.5) * 0.035 * mid; b.feet = mix(b.feet || 0, mid > 0.3 ? 0.5 : 0, Math.min(1, dt * 6)); b.yaw = mix(b.yaw, 0, dt * 3); b.pitch = mix(b.pitch, b.tilt * 0.8, dt * 5);
      if (t === 1) b.puff = 1;
    } else {
      b.open = mix(b.open, 0, Math.min(1, dt * 6)); b.tilt = mix(b.tilt || 0, 0, Math.min(1, dt * 7)); b.bank = mix(b.bank, 0, dt * 5); b.lift = 0; b.feet = mix(b.feet || 0, 0, dt * 8); b.flap = mix(b.flap, 0.4, dt * 5); b.p = STOPS[b.at].perch.slice();
      const f = facing(b.p), th = STOPS[b.at].thing, d = Math.atan2(Math.sin(f - b.turn), Math.cos(f - b.turn)); b.turn += clamp(d, -1, 1) * Math.min(1, dt * 1.6);
      // now and then he turns his head to what there is to see, then back to the visitor
      b.look -= dt; if (b.look < -5) b.look = 3.2; const show = th && b.look < 0 && b.look > -2.2 && b.at; let hy = Math.atan2(Math.sin(f - b.turn), Math.cos(f - b.turn)); if (show) hy = clamp(Math.atan2(Math.sin(Math.atan2(th[0] - b.p[0], th[2] - b.p[2]) - b.turn), Math.cos(Math.atan2(th[0] - b.p[0], th[2] - b.p[2]) - b.turn)), -1.25, 1.25);
      const dist = Math.hypot(cam[0] - b.p[0], cam[2] - b.p[2]); b.yaw = mix(b.yaw, clamp(hy, -1.3, 1.3), Math.min(1, dt * 5)); b.pitch = mix(b.pitch, show ? clamp((th[1] - b.p[1] - 0.35) * 0.4, -0.3, 0.45) : clamp(Math.atan2(cam[1] - b.p[1] - 0.35, dist), -0.2, 0.5) * 0.8, Math.min(1, dt * 4)); b.roll = mix(b.roll, Math.sin(T * 0.37) > 0.72 ? 0.22 : 0, dt * 2.5);
    }
    b.blink -= dt; if (b.blink < 0) b.blink = 1.8 + 3.4 * Math.abs(Math.sin(T * 7.3)); const c = b.blink < 0.16 ? Math.sin(Math.PI * b.blink / 0.16) : 0; b.lid = mix(0.36, 1, c); b.puff = Math.max(0, b.puff - dt * 0.9);
  }

  // ---------- sound: the night of 1844, and the road at first light, by the site's own speaker ----------
  const AC = window.AudioContext || window.webkitAudioContext; let ctx = null, wk = null; const amb = {};
  function hear() {
    const on = AC && window.Worker && window.LegalSound && window.LegalSound.on(); if (!on) { quiet(); return; }
    if (!ctx) { ctx = new AC(); wk = new Worker(D.amb); wk.onmessage = (e) => { const m = e.data, b = ctx.createBuffer(2, m.ch[0].length, m.rate); b.getChannelData(0).set(m.ch[0]); b.getChannelData(1).set(m.ch[1]); const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = b; src.loop = true; g.gain.value = 0; src.connect(g); g.connect(ctx.destination); src.start(); amb[m.name] = g; }; wk.postMessage('republica'); wk.postMessage('camino'); }
    ctx.resume().catch(() => {});
  }
  const quiet = () => { if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); };
  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-sound-switch]') && box.open) setTimeout(hear, 0); });
  const level = (dawn) => { if (!ctx || ctx.state !== 'running') return; const t = ctx.currentTime, k = card >= 0 ? 0.5 : 1; if (amb.republica) amb.republica.gain.setTargetAtTime(k * (1 - step(0.35, 0.95, dawn)), t, 0.6); if (amb.camino) amb.camino.gain.setTargetAtTime(k * step(0.3, 0.9, dawn), t, 0.6); };

  // ---------- one picture ----------
  let eye = [0, 1.62, 0];
  const pathX = (q) => { let i = 0; while (i < STOPS.length - 2 && q > STOPS[i + 1].s) i++; const a = STOPS[i], b = STOPS[i + 1]; return mix(a.x, b.x, step(a.s, b.s, q)); };
  function size() { const r = box.getBoundingClientRect(); W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height)); const d = Math.min(devicePixelRatio || 1, 2) * res; canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); }
  window.addEventListener('resize', () => { if (box.open) size(); });
  function frame(now) {
    if (!running) return; raf = requestAnimationFrame(frame); const real = last ? (now - last) / 1000 : 0.016, dt = Math.min(0.05, real); last = now; draw(dt);
    // a phone that cannot keep up gets fewer pixels, never a stutter
    if (real > 0.027 && real < 0.5) { if (++slow > 24 && res > 0.5) { res = Math.max(0.5, res - 0.15); slow = 0; size(); } } else slow = Math.max(0, slow - 0.5);
  }
  function draw(dt) {
    T += dt;
    // walking: a hold, a key, the wheel, or on its own to a chosen stop
    const near = STOPS.reduce((m, q, i) => (i && !seen.has('p' + i) ? Math.min(m, Math.abs(s - q.s)) : m), 9), pace = 2.35 * mix(0.55, 1, step(0, 1.6, near)); want = hold && hold.on ? pace : keys.has(1) ? pace : keys.has(-1) ? -2 : 0;
    if (auto !== null) { const d = STOPS[auto].s - s; want = clamp(d * 1.1, -4.2, 4.2); if (Math.abs(d) < 0.03) { auto = null; want = 0; } }
    v += (want - v) * Math.min(1, dt * (want ? 4 : 5)); if (Math.abs(v) < 0.004 && !want) v = 0; s = clamp(s + v * dt, 0, END); if (s === 0 || s === END) v = auto === null ? 0 : v;
    STOPS.forEach((q, i) => { if (s > q.s + 0.9) seen.add('p' + i); });
    let n = 0; for (let i = 1; i < STOPS.length; i++) if (s > (STOPS[i - 1].s * 0.62 + STOPS[i].s * 0.38)) n = i; if (n !== stop) { stop = n; }
    if (bird.at !== (s < 1.2 ? 0 : Math.max(1, stop)) && bird.t === 1) land(s < 1.2 ? 0 : Math.max(1, stop));
    dots.forEach((b, i) => { if (i === stop) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });

    // where the visitor stands and what draws their eyes
    const bob = calm.matches ? 0 : Math.min(1, Math.abs(v) / 2) * 0.022, x = pathX(s); eye = [x + Math.sin(s * 2.3) * bob * 0.6, 1.62 + Math.abs(Math.sin(s * 2.3)) * bob, -s];
    const ratio = W / H, tall = ratio < 0.85, fov = tall ? 1.08 : ratio < 1.4 ? 0.95 : 0.86; let ty = 0, tp = tall ? -0.03 : -0.01, w = 0; const st = STOPS[stop], f = st.thing ? 1 - step(0.4, 3.4, Math.abs(s - st.s)) : 0;
    if (st.thing) { const a = st.thing, b = st.perch, q = mix3(a, [b[0], b[1] + 0.28, b[2]], stop === 5 ? 0.52 : stop === 4 ? 0.45 : 0.42); ty = Math.atan2(q[0] - eye[0], -(q[2] - eye[2])); tp = Math.atan2(q[1] - eye[1], Math.hypot(q[0] - eye[0], q[2] - eye[2])); w = f * (Math.abs(v) > 1 && auto === null ? 0.55 : 1); }
    else { const b = STOPS[0].perch; ty = Math.atan2(b[0] - eye[0], -(b[2] - eye[2])) * 0.62; tp = -0.05; w = 1 - step(0.5, 4, s); }
    if (Math.abs(v) > 0.3 && !(hold && hold.far > 14)) { dy *= Math.exp(-dt * 0.9); dp *= Math.exp(-dt * 0.9); }
    const q = Math.min(1, dt * 2.4); yaw = mix(yaw, ty * w, q); pitch = mix(pitch, mix(tall ? -0.03 : 0, tp, w), q); const Y = yaw - dy, P = clamp(pitch + dp, -1.2, 1.35) - (tall && card >= 0 ? 0.20 : 0) - (H < 460 ? 0.15 * w : 0);
    fly(dt);

    // the hour: night until the last lantern, then day breaks
    const dawn = step(28.6, 36.6, s), out = step(26.6, 28.6, s), fl = 1 + 0.05 * Math.sin(T * 11) + 0.04 * Math.sin(T * 17.3 + 1) + 0.03 * Math.sin(T * 29); level(dawn);
    const root4 = M.all(M.move(bird.p[0], bird.p[1] + (bird.lift || 0), bird.p[2]), M.ry(bird.turn), M.rx(bird.tilt || 0), M.rz(bird.bank), M.size(SCALE)), flying = bird.t < 1, up1 = M.at(root4, [0, 0, 0]);
    const lp = flying ? [bird.p[0], bird.p[1] - 0.26, bird.p[2]] : [bird.p[0] + Math.cos(bird.turn) * 0.24, bird.p[1], bird.p[2] - Math.sin(bird.turn) * 0.24], lo = 1 - dawn * 0.85;
    if (bird.lp) { const k = Math.min(1, dt * (flying ? 9 : 6)); bird.lp = mix3(bird.lp, lp, k); } else bird.lp = lp; const lamp = [bird.lp[0], bird.lp[1] + 0.11, bird.lp[2]];
    const V = M.look(eye, Y, P), VP = M.mul(M.lens(fov, ratio, 0.08, 220), V), right = [Math.cos(Y), 0, Math.sin(Y)], upv = [V[1], V[5], V[9]];
    const view = { uVP: VP, uInv: M.inv(VP), uEye: eye, uTime: T, uSky: mix3([0.060, 0.092, 0.175], [0.50, 0.44, 0.52], dawn), uGround: mix3([0.026, 0.030, 0.045], [0.22, 0.17, 0.16], dawn), uSunDir: norm([0.52, 0.70, 0.38]), uSun: mix3([0.27, 0.36, 0.56], [0.10, 0.10, 0.14], dawn), uLamp: [lamp[0] + (eye[0] - lamp[0]) * 0.10, lamp[1] + 0.12, lamp[2] + (eye[2] - lamp[2]) * 0.10], uLampC: [1.35 * fl * lo, 0.66 * fl * lo, 0.23 * fl * lo], uWarm: [1.9 * fl * (1 - 0.75 * dawn), 0.92 * fl * (1 - 0.75 * dawn), 0.33 * fl * (1 - 0.75 * dawn)], uOut: out, uFogC: mix3([0.012, 0.018, 0.036], [0.42, 0.27, 0.24], dawn), uFog: mix(0.00022, 0.00030, dawn), uDawn: dawn, uDawnC: [0.95 * dawn, 0.52 * dawn, 0.30 * dawn], uDawnD: norm([0, 0.28, -1]), uZenith: mix3([0.004, 0.008, 0.024], [0.075, 0.125, 0.29], dawn), uHorizon: mix3([0.020, 0.034, 0.070], [0.52, 0.36, 0.36], dawn), uRight: right, uUp: upv };
    const gl = E.gl; gl.viewport(0, 0, canvas.width, canvas.height); gl.enable(gl.DEPTH_TEST); gl.clearColor(0.01, 0.015, 0.03, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    street.draw(view);
    const own = (c) => c.map((a) => a * (1 - 0.7 * dawn));
    if (s < 26) flat.sheet(view, M.all(M.move(-3.975, 1.62, -8.58), M.ry(Math.PI / 2), M.rz(-0.02), scale3(0.54, 0.76)), art.door, 0.62 * fl, own([1.0, 0.66, 0.36]));
    if (s > 12 && s < 38) { flat.sheet(view, M.all(M.move(-3.865, 1.002, -24.215), M.ry(Math.PI / 2), M.rx(-Math.PI / 2 + 0.10), scale3(0.18, 0.24)), art.left, 0.75 * fl, own([1.0, 0.62, 0.32])); flat.sheet(view, M.all(M.move(-3.865, 1.002, -24.40), M.ry(Math.PI / 2), M.rx(-Math.PI / 2 + 0.10), scale3(0.18, 0.24)), art.right, 0.75 * fl, own([1.0, 0.62, 0.32])); }
    const rise = step(31.5, 37, s); if (s > 24) flat.flag(view, M.all(M.move(0.05, mix(2.7, 6.45, rise), -47.2), M.ry(-0.12), scale3(2.7, 1.72, 1.9)));
    const pose = { root: root4, yaw: bird.yaw, pitch: bird.pitch, roll: bird.roll, open: bird.open, flap: bird.flap, bend: bird.bend || 0, feet: bird.feet || 0, lid: bird.lid, puff: bird.puff * 0.22 + 0.01 * Math.sin(T * 1.7), pupil: mix(0.33, 0.27, dawn), wind: flying ? 2.2 : 0.8, gaze: [clamp(-bird.roll, -0.2, 0.2), 0.04] };
    const face = { uLamp: [bird.p[0] + (eye[0] - bird.p[0]) * 0.36 + 0.12, bird.p[1] + 0.62, bird.p[2] + (eye[2] - bird.p[2]) * 0.36], uLampC: view.uLampC.map((c) => c * 1.7), uSky: mix3(view.uSky, [0.30, 0.25, 0.22], 0.22 * (1 - dawn)), uSun: view.uSun.map((c) => c * 1.2 + 0.02) };
    flat.shadow(view, M.all(M.move(bird.p[0], (flying ? 0.09 : bird.p[1]) + 0.006, bird.p[2]), M.rx(-Math.PI / 2), scale3(flying ? 0.7 : 0.42, flying ? 0.7 : 0.42)), flying ? 0.30 : 0.62);
    leo.draw(Object.assign({}, view, face), pose); flat.lantern(Object.assign({}, view), M.all(M.move(...bird.lp), M.ry(bird.turn)), lo * fl);
    street.sky(view);
    const hal = street.glows.map((g) => ({ p: [g[0], g[1], g[2]], s: g[3] * 1.7, c: [1.0, 0.50, 0.17], a: (g[4] === 4 ? 1 - out : 1) * fl * (1 - 0.6 * dawn) * 0.85 })).concat({ p: [lamp[0], lamp[1] - 0.04, lamp[2]], s: 0.62, c: [1, 0.5, 0.17], a: 0.75 * lo * fl }).filter((g) => g.a > 0.02 && g.p[2] < eye[2] + 1); flat.halos(view, hal);

    // what can be touched: the browser's own buttons, laid over the picture
    const put = (el, p, show) => { const c = M.at(VP, p), on = show && c[3] > 0.2, px = (c[0] / c[3] * 0.5 + 0.5) * W, py = (0.5 - c[1] / c[3] * 0.5) * H, ok = on && px > 6 && px < W - 6 && py > 40 && py < H - 60; if (el.hidden !== !ok) el.hidden = !ok; if (ok) el.style.transform = 'translate(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px)'; return c; };
    spots.forEach((b, i) => { const q = STOPS[i + 1]; put(b, q.thing, card < 0 && s > q.s - (i === 4 ? 1.6 : 6.5) && s < q.s + 2.4); });
    const c = M.at(VP, [bird.p[0], bird.p[1] + 0.26, bird.p[2]]); bird.sx = c[3] > 0 ? (c[0] / c[3] * 0.5 + 0.5) * W : -9999; bird.sy = (0.5 - c[1] / c[3] * 0.5) * H; bird.sr = 0.28 / Math.max(0.3, c[3]) * H / Math.tan(fov / 2) / 2 * 1.2;
    if (bird.t === 1 && Math.abs(s - STOPS[bird.at].s) < 6.2) speak(bird.at);
    box.classList.toggle('is-day', dawn > 0.6); box.classList.toggle('is-end', stop === STOPS.length - 1 && s > STOPS[stop].s - 1.2);
  }
  const norm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
  const scale3 = (x, y, z) => { const m = M.id(); m[0] = x; m[5] = y; m[10] = z || 1; return m; };
  // for our own checks: stand somewhere and draw one picture
  root.caminoTest = { at(q, frames, turn, tilt) { running = false; dy = turn || 0; dp = tilt || 0; cancelAnimationFrame(raf); auto = null; hold = null; v = 0; s = q; const k = frames || 90; for (let i = 0; i < k; i++) { if (i < k - 1) sim(1 / 20); else draw(1 / 20); } E.gl.finish(); return E.gl.getError(); } };
  function sim(dt) { const n = { street: street.draw, sky: street.sky, leo: leo.draw, f: { ...flat } }; street.draw = street.sky = leo.draw = () => {}; ['sheet', 'flag', 'lantern', 'halos', 'shadow'].forEach((k) => { flat[k] = () => {}; }); draw(dt); street.draw = n.street; street.sky = n.sky; leo.draw = n.leo; Object.assign(flat, n.f); }
})();
