// What moves in the museum besides its people (/leyes/historia/camino): each piece does its small thing at the very word
// of the guide (a key is laid on the tray, the machine types, the ballot drops), the room dims and a warm light falls on
// it, the visitor can do some of it with their own finger, and the weather goes over (a passing storm in 1884, rain on
// the zinc in the sixties). camino.js loads this with the first room. Where the things stand is written in
// scripts/camino/<era>.py; places here are in its axes: x across, y along the street, z up, turns in degrees.
(function () {
  'use strict';
  const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hex = (h) => [1, 3, 5].map((i) => Math.min(0.88, Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)));   // over .9 the shader takes a colour for a light
  const GOLD = hex('#d1a23c'), IRON = hex('#6d675f'), PAPER = hex('#f1e6c8'), LEAF = hex('#5f9a3c'), WOOD = hex('#9a6f45'), INK = hex('#26313f'), SMOOTH = [0.7, 0.75], DULL = [0.25, 0.12];
  // a thing dropped: how high it still is, u seconds after it was let go (it bounces twice)
  const drop = (u, h) => { const T = 0.42; if (u <= 0) return h; if (u < T) return h * (1 - (u / T) ** 2); const a = u - T; return a < 0.3 ? h * 0.16 * (1 - (a / 0.15 - 1) ** 2) : a < 0.46 ? h * 0.04 * (1 - ((a - 0.3) / 0.08 - 1) ** 2) : 0; };

  window.CaminoVivo = function (o) {
    const { E, flat, calm } = o, M = E.M, gl = E.gl; let era = '', stops = [], sheets = {}, list = [], art = {}, cur = -1, T = 0, heat = 0, view = null, halos = [], wx = { rain: 0, flash: 0, next: 9, boom: 0 }, born = '';
    const scale = (x, y, z) => { const m = M.id(); m[0] = x; m[5] = y; m[10] = z; return m; }, rad = PI / 180;
    const at = (x, y, z, turn) => M.all(M.move(x, z, -y), M.ry((turn || 0) * rad));
    // ---------- a small hand for building ----------
    // P: a place; then width, depth, height as in the scenes
    const box = (P, x, y, z, w, d, h, col, mat) => flat.solid(view, M.all(P, M.move(x, z, -y), scale(w, h, d)), 'box', col, mat || DULL);
    const rod = (P, a, b, r, col, mat) => { const d = [b[0] - a[0], b[2] - a[2], -(b[1] - a[1])], l = Math.hypot(...d), yaw = Math.atan2(d[0], d[2]), tip = Math.acos(clamp(d[1] / l, -1, 1)); flat.solid(view, M.all(P, M.move((a[0] + b[0]) / 2, (a[2] + b[2]) / 2, -(a[1] + b[1]) / 2), M.ry(yaw), M.rx(tip), scale(r * 2, l, r * 2)), 'cyl', col, mat || SMOOTH); };
    const disc = (P, x, y, z, r, h, col, mat) => flat.solid(view, M.all(P, M.move(x, z, -y), scale(r * 2, h, r * 2)), 'cyl', col, mat || SMOOTH);
    const ring = (P, x, y, z, r, col, mat) => flat.solid(view, M.all(P, M.move(x, z, -y), scale(r * 2, r * 2, r * 2)), 'ring', col, mat || SMOOTH);
    const paper = (m, w, h, name, own) => { if (art[name]) flat.sheet(view, M.all(m, scale(w, h, 1)), art[name], own || 0, [1, 0.9, 0.7], 0.4); };
    const glint = (x, y, z, a, s) => halos.push({ p: [x, z, -y], s: s || 0.5, c: [1, 0.74, 0.34], a });
    const shade = (x, y, z, r, a) => flat.shadow(view, M.all(M.move(x, z + 0.004, -y), M.rx(-PI / 2), scale(r, r, 1)), a);
    const key = (P, col) => { ring(P, 0, -0.034, 0, 0.044, col); rod(P, [0, 0, 0], [0, 0.22, 0], 0.008, col); box(P, 0.027, 0.165, 0, 0.046, 0.02, 0.011, col, SMOOTH); box(P, 0.031, 0.2, 0, 0.054, 0.02, 0.011, col, SMOOTH); };
    const coins = (x, y, z, n, u, r) => { for (let i = 0; i < n; i++) { const h = drop(u - i * 0.42, 0.5); if (h < 0.499) disc(at(x + 0.004 * Math.sin(i * 5), y + 0.004 * Math.cos(i * 7), z), 0, 0, 0.007 + i * 0.013 + h, r || 0.045, 0.011, GOLD, SMOOTH); } };
    const coinSound = (n) => Array.from({ length: n }, (q, i) => [0.42 + i * 0.42, 't-llave', 0.5]);
    const sprout = (x, y, z, k, h) => { if (k <= 0) return; const P = at(x, y, z), H2 = h * k, w = 0.4 * Math.sin(T * 1.3 + x * 9) * 0.05; rod(P, [0, 0, 0], [w, 0, H2], 0.006, LEAF, DULL); for (let i = 0; i < 4; i++) { const g = clamp(k * 2 - i * 0.35, 0, 1), a = i * 2.2; flat.solid(view, M.all(P, M.move(w * (0.5 + i / 8), H2 * (0.5 + i * 0.16), 0), M.ry(a), M.rz(0.5), M.move(0.055 * g, 0, 0), scale(0.11 * g + 0.001, 0.006, 0.045 * g + 0.001)), 'cyl', LEAF, DULL); } };
    // a leaf of an open book turns over its spine: P stands on the spine, across is the way it turns
    const leaf = (P, w, h, k, name) => { if (k <= 0 || k >= 1) return; const a = PI * k; flat.sheet(view, M.all(P, M.rz(a), M.move(w / 2, 0.004, 0), M.rx(-PI / 2), scale(w, h, 1)), art[name], 0, [1, 0.9, 0.7], 1.6 * Math.sin(a)); };
    // a sheet that is being written: rows between two heights of the page; a pen, a quill or chalk goes with the hand
    const write = (u, dur, y0, h, rows) => ({ ink: [y0, h, rows, u < 0 ? 0 : u >= dur ? 1.01 : u / dur] });
    const hand = (name, u, dur, y0, h, rows, kind) => { const q = sheets[name]; if (!q || u < 0 || u > dur) return; const k = u / dur * rows, row = Math.floor(Math.min(k, rows - 0.001)), x = 0.1 + 0.8 * (k - row), y = y0 + h * (row + 0.62) / rows, m = q.m, p = M.at(m, [x - 0.5, 0.5 - y, 0]), n = M.at(m, [x - 0.5, 0.5 - y, 1]), nn = [n[0] - p[0], n[1] - p[1], n[2] - p[2]], l = Math.hypot(...nn), side = M.at(m, [x, 0.9 - y, 0]), sd = [side[0] - p[0], side[1] - p[1], side[2] - p[2]], sl = Math.hypot(...sd), b = [0, 1, 2].map((i) => p[i] + nn[i] / l * 0.10 + sd[i] / sl * 0.09), id = M.id(), B2 = (v) => [v[0], -v[2], v[1]];
      if (kind === 'tiza') rod(id, B2(p), B2([0, 1, 2].map((i) => mix(p[i], b[i], 0.45))), 0.008, hex('#f4efe2'), DULL); else { rod(id, B2(p), B2(b), 0.0042, kind === 'pluma' ? hex('#e9e2d2') : INK, DULL); if (kind === 'pluma') rod(id, B2([0, 1, 2].map((i) => mix(p[i], b[i], 0.45))), B2([0, 1, 2].map((i) => mix(p[i], b[i], 1.5))), 0.013, hex('#efe9dc'), DULL); } };
    const written = (name, cue, dur, y0, h, rows, kind) => ({ cue, dur, end: dur, sheet: { [name]: (u) => write(u, dur, y0, h, rows) }, draw: (u) => hand(name, u, dur, y0, h, rows, kind || 'pluma'), snd: kind === 'tiza' ? Array.from({ length: Math.ceil(dur / 1.4) }, (q, i) => [i * 1.4, 't-tiza', 0.8]) : Array.from({ length: Math.ceil(dur / 1.8) }, (q, i) => [i * 1.8, 't-pluma', 0.7]) });
    // a ballot goes down its slot; x, y, z the middle of the box's lid, turned
    const ballot = (x, y, z, turn, cue) => ({ cue, dur: 2.2, end: 2.2, draw(u) { if (u < 0 || u > 2) return; const h = u < 0.9 ? 0.34 - 0.05 * sm(0, 0.9, u) : mix(0.29, -0.09, sm(0.9, 1.75, u)), a = 0.10 * Math.sin(u * 5) * (1 - sm(0.6, 0.95, u)); paper(M.all(at(x, y, z + h, turn), M.move(0, 0, 0.0065), M.rz(a)), 0.125, 0.165, 'voto'); }, snd: [[1.35, 't-urna', 1]] });

    const FL = 0.54;   // the paving of 2010 lies this high (la-persona-primero.py)
    // ---------- the pieces, room by room: cue = [sentence, how far into it] of the guide's text ----------
    const seal = (name, y0, h, cue, x, y, z) => ({ cue, dur: 1.6, end: 1.6, sheet: { [name]: (u) => ({ ink: [y0, h, 1, u > 0.62 ? 1.01 : 0] }) }, draw(u) { if (u < 0 || u > 1.6) return; const h2 = u < 0.6 ? 0.30 * (1 - sm(0.1, 0.6, u)) : 0.34 * sm(0.8, 1.5, u), P = at(x, y, z + h2); disc(P, 0, 0, 0.012, 0.036, 0.024, hex('#5b3a22')); rod(P, [0, 0, 0.024], [0, 0, 0.09], 0.012, hex('#7a5330')); disc(P, 0, 0, 0.098, 0.021, 0.03, hex('#7a5330')); }, snd: [[0.6, 'v-sello', 1.2]] });
    const PIECES = {
      'ocupacion-haitiana': {
        1: { cue: [1, 0.6], dur: 1.6, end: 1.6, draw(u) { if (u < 0) return; const h = drop(u, 0.5); key(M.all(at(-3.25, 8.62, 1.165 + h, 196 + h * 260)), hex('#8a744e')); glint(-3.22, 8.5, 1.2, 0.8 * sm(0.4, 0.6, u) * (1 - sm(0.8, 1.6, u))); }, snd: [[0.42, 't-llave', 1.2]] },
        2: { cue: [2, 0.3], dur: 5, end: 5, draw(u) { [[2.86, 14.35, 0.3], [2.83, 14.62, 0.26], [2.87, 15.3, 0.28], [2.84, 15.52, 0.22]].forEach((q, i) => sprout(q[0], q[1], 0.60, sm(i * 0.6, 3 + i * 0.6, u), q[2])); }, snd: [[0.1, 't-brillo', 0.6]] },
        3: { cue: [2, 0], dur: 3.4, end: 3.4, draw(u) { [[-2.9, 25.7], [-2.2, 25.8], [-1.5, 25.9]].forEach((q, i) => { const v = u - i * 0.9; if (v <= 0) return; const k = v < 0.3 ? 0 : v < 0.6 ? 0.5 : 1; const P = at(q[0], q[1], -0.28 * k + 0.55 * (1 - sm(0, 0.25, v))); rod(P, [0, 0, 0], [0, 0, 1.05], 0.032, WOOD, DULL); box(P, 0, 0, 0.98, 0.075, 0.075, 0.08, hex('#a3261f')); }); }, snd: [0.3, 0.6, 1.2, 1.5, 2.1, 2.4].map((t) => [t, 'v-madera', 1]) },
        4: written('acte', [1, 0.2], 7, 0.31, 0.60, 11),
        5: { ...written('juramento', [1, 0], 6.5, 0.40, 0.52, 8), glow: [-3.95, 38.3, 1.24, 0.9] },
      },
      republica: {
        1: written('constitucion', [1, 0], 9, 0.34, 0.62, 18),
        2: { cue: [1, 0.3], dur: 1.6, end: 1.6, draw(u) { if (u <= 0) return; const h = drop(u, 0.45), P = at(3.02, 16.05, 0.635 + h); flat.solid(view, M.all(P, M.rz(h * 5), scale(0.11, 0.11, 0.11)), 'ring', IRON, SMOOTH); glint(3.02, 16.05, 0.7, 0.7 * sm(0.4, 0.5, u) * (1 - sm(0.6, 1.5, u)), 0.4); }, snd: [[0.42, 't-hierro', 1.1]] },
        3: { cue: [2, 0.2], dur: 1.6, end: 1.6, draw(u) { leaf(M.all(at(-3.865, 24.308, 1.01), M.ry(PI / 2)), 0.18, 0.24, sm(0, 1.5, u), 'code2'); }, snd: [[0.15, 't-hoja', 1]] },
        4: { cue: [3, 0], dur: 0.4, end: 0.4, draw() {}, snd: [] }, 5: { cue: [3, 0.4], dur: 0.4, end: 0.4, draw() {}, snd: [] },
      },
      codigos: {
        1: { cue: [1, 0.1], dur: 3, end: 3, draw(u) { if (u <= 0) return; const k = sm(0, 2.2, u), z = mix(0.5, 1.02, k) + 0.012 * Math.sin(T * 1.6) * k, P = M.all(at(2.42, 8.6, z, -96 + 70 * (1 - k)), M.rx(-0.42 * k)); box(P, 0, 0, 0, 0.25, 0.062, 0.35, hex('#7a2b22')); box(P, 0.006, 0, 0, 0.246, 0.05, 0.336, PAPER); paper(M.all(P, M.move(0, 0, 0.033)), 0.245, 0.345, 'civil', 0); glint(2.42, 8.6, z, 0.35 * k * (1 - sm(2.2, 3, u)), 0.9); }, snd: [[0.1, 'v-madera', 0.6], [0.5, 't-hoja', 0.9]] },
        2: { cue: [0, 0.3], dur: 2.4, end: 2.4, draw(u) { coins(-2.36, 18.42, 0.50, 5, u); }, snd: coinSound(5) },
        3: { ...written('plano', [0, 0.4], 7, 0.02, 0.96, 7, 'lapiz') },
        4: ballot(-3.28, 30.8, 1.23, 90, [2, 0.3]),
        5: { cue: [3, 0.2], dur: 2.8, end: 2.8, tryEnd: true, draw(u) { if (u <= 0 || u > 3.4) return; const k = sm(0, 0.9, u) - sm(2.7, 3.4, u), a = 90 * sm(1.1, 1.6, u); key(M.all(at(mix(-3.45, -3.68, k), 36.6, 1.13), M.rx(a * rad), M.ry(PI / 2)), GOLD); glint(-3.8, 36.6, 1.16, sm(1.5, 1.7, u) * (1 - sm(2, 2.9, u)), 0.8); }, snd: [[1.45, 't-candado', 1.2]] },
      },
      'ciudad-trujillo': {
        1: { cue: [0, 0.2], dur: 8, end: 8, sheet: { hoja: (u) => write(u, 8, 0.296, 0.295, 4) }, draw() {}, snd: Array.from({ length: 46 }, (q, i) => [i * 0.17 + 0.05 * Math.sin(i * 7), i % 12 === 11 ? 't-carro' : 't-tecla', i % 12 === 11 ? 0.7 : 0.8]) },
        2: ballot(2.9, 16.0, 1.25, -90, [0, 0.55]),
        3: written('libro', [1, 0.1], 7, 0.21, 0.74, 12),
        4: { cue: [1, 0.55], dur: 3.2, end: 3.2, draw(u) { coins(3.32, 29.35, 0.475, 6, u, 0.05); coins(3.28, 30.52, 0.33, 3, u, 0.05); }, snd: coinSound(6) },
        5: { cue: [0, 0.2], dur: 2.6, end: 2.6, draw(u) { if (u <= 0 || u > 3) return; const k = sm(0, 1.0, u) - sm(1.7, 2.7, u); paper(M.all(at(-3.98, 36.9, mix(1.42, 1.72, k)), M.ry(PI / 2)), 0.13, 0.20, 'horas'); }, snd: [[1.05, 't-carro', 1]] },
      },
      'tierra-y-palabra': {
        1: { cue: [0, 0.3], dur: 4, end: 4, fix: true, draw(u) { const k = 0.62 * sm(0, 3.6, u), P = at(5.98, 12.1, k), a = 7 * sm(0, 3.6, u), W2 = ['#c09a68', '#b38b58', '#c7a270', '#ad8655', '#bd9562']; for (let i = 0; i < 5; i++) box(P, 0, 0, -0.163 + i * 0.174, 0.08, 1.66, 0.168, hex(W2[i])); rod(P, [0, 0, 0.6], [0, 0, 2.05 - k * 0.6], 0.028, hex('#4a4643')); const R = M.all(at(5.96, 12.1, 1.9), M.rx(a)); flat.solid(view, M.all(R, M.rz(PI / 2), scale(0.62, 0.16, 0.62)), 'ring', hex('#8f2d22'), DULL); for (let i = 0; i < 3; i++) flat.solid(view, M.all(R, M.rx(i * PI / 3), scale(0.026, 0.58, 0.026)), 'cyl', hex('#8f2d22'), DULL); }, snd: [[0.1, 't-agua', 1.3]] },
        2: seal('titulo', 0.755, 0.19, [1, 0.1], -3.64, 15.31, 1.13),
        3: { cue: [0, 0], dur: 3.4, end: 3.4, glow: [-3.36, 22.86, 1.21, 0.42], draw() {}, snd: [[0.1, 't-radio', 1]] },
        4: { cue: [0, 0], dur: 5.5, end: 5.5, draw(u) { for (let i = 0; i < 6; i++) { const v = u - i * 0.75; if (v <= 0 || v > 2.6) continue; const k = v / 2.6; paper(M.all(at(-4.98 + 0.25 * k + 0.10 * Math.sin(v * 4 + i), 25 + 0.18 * Math.sin(v * 3 + i), 1.86 - 1.35 * k * k - 0.1 * k), M.ry(PI / 2 + 0.7 * Math.sin(v * 3.1 + i)), M.rx(-1.2 * k)), 0.16, 0.2, 'hojita'); } }, snd: [0, 0.75, 1.5, 2.25, 3, 3.75].map((t) => [t, 't-hoja', 0.7]) },
        5: { cue: [0, 0], dur: 0.6, end: 0.6, before: true, draw(u) { const on = u < 0 ? 1 : u < 0.12 ? 0.2 : u < 0.2 ? 0.8 : 0; if (on) { flat.solid(view, M.all(at(-3.0, 34.8, 1.885), scale(0.062, 0.075, 0.062)), 'cyl', [1, 1, 1], DULL, 0.55 * on); glint(-3.0, 34.8, 1.88, 0.9 * on, 1.6); } }, snd: [[0.02, 't-luz', 1.3]] },
      },
      'trabajo-y-escuela': {
        1: { cue: [0, 0.2], dur: 2.6, end: 2.6, draw(u) { const hit = [0.5, 1.1, 1.7], d = hit.filter((t) => u > t).length; if (u > -0.5) rod(at(2.55, 8.86, 0.86), [0, 0, 0], [0, 0, 0.075 - d * 0.02], 0.004, IRON); if (u <= 0 || u > 2.5) return; const v = hit.reduce((m, t) => Math.min(m, Math.abs(u - t)), 9), a = Math.min(1, v / 0.3) * 62, P = M.all(at(2.55, 9.12, 0.93 - d * 0.02), M.rx(-a * rad)); rod(P, [0, 0.06, 0], [0, -0.26, 0], 0.013, WOOD, DULL); rod(P, [0, -0.26, -0.045], [0, -0.26, 0.045], 0.022, IRON); }, snd: [0.5, 1.1, 1.7].map((t) => [t, 'v-martillo', 0.9]) },
        2: { cue: [2, 0.2], dur: 2.4, end: 2.4, draw(u) { coins(-2.78, 15.62, 0.82, 4, u); }, snd: coinSound(4) },
        3: { cue: [1, 0.2], dur: 2.6, end: 2.6, sheet: { plano: (u) => { const k = u < 0 ? 0.16 : mix(0.16, 1, sm(0, 2.3, u)); return { crop: k }; } }, draw(u) { const k = u < 0 ? 0.16 : mix(0.16, 1, sm(0, 2.3, u)), q = sheets.plano; if (!q || k >= 0.999) return; const r = 0.012 + 0.030 * (1 - k); flat.solid(view, M.all(q.at, M.move(q.w * (k - 0.5), 0, r), scale(r * 2, q.h, r * 2)), 'cyl', hex('#c9dbe8'), DULL); }, snd: [[0.1, 't-hoja', 1.1], [1.3, 't-hoja', 0.7]] },
        4: { cue: [2, 0.2], dur: 2.6, end: 2.6, sheet: { viejos: (u) => ({ to: ['nueva', sm(0, 1.1, u), -0.002] }), carne: (u) => ({ to: ['nueva', sm(0.3, 1.4, u), -0.001] }), nueva: (u) => ({ up: 0.09 * sm(1.3, 1.7, u) * (1 - sm(2, 2.5, u)) }) }, draw(u) { glint(-2.98, 29.36, 0.68, 0.7 * sm(1.4, 1.7, u) * (1 - sm(1.9, 2.6, u)), 0.6); }, snd: [[0.1, 't-hoja', 0.6], [0.4, 't-hoja', 0.6], [1.5, 't-brillo', 1]] },
        5: written('pizarra', [0, 0.1], 7, 0.03, 0.94, 3, 'tiza'),
      },
      'todos-cuentan': {
        1: { cue: [0, 0.2], dur: 5, end: 5, draw(u) { [[2.55, 8.05, 0.30], [2.62, 8.72, 0.26], [3.28, 8.02, 0.28], [2.42, 8.4, 0.22]].forEach((q, i) => sprout(q[0], q[1], 0.05, sm(i * 0.5, 2.6 + i * 0.6, u), q[2])); for (let i = 0; i < 14; i++) { const v = (u - 0.2 - i * 0.12); if (v > 0 && v < 0.5) flat.solid(view, M.all(at(2.42 + 0.35 * v / 0.5 + 0.02 * Math.sin(i * 9), 7.75 + 0.3 * v / 0.5, 0.34 - 1.1 * v * v), scale(0.013, 0.022, 0.013)), 'cyl', hex('#9fc7d4'), SMOOTH); } }, snd: [[0.2, 't-agua', 0.5]] },
        2: { cue: [1, 0.4], dur: 4.5, end: 4.5, draw(u) { [0, 1.5, 3].forEach((t, i) => glint(-3.86, 14.72 + i * 0.22, 0.92, sm(t, t + 0.4, u) * (1 - 0.55 * sm(t + 0.5, t + 1.4, u)) * (1 - sm(4.6, 6, u)), 0.46)); }, snd: [0, 1.5, 3].map((t) => [t, 't-brillo', 0.9]) },
        3: { cue: [3, 0.1], dur: 2.8, end: 2.8, draw(u) { [20.06, 20.62, 21.14].forEach((y) => coins(-3.86, y + 0.27, 0.625, 4, u, 0.036)); }, snd: coinSound(4) },
        4: { cue: [1, 0.3], dur: 2.2, end: 2.2, draw(u) { const y0 = 24.55 + 0.35 * 0, P = at(3.72, 24.85, 1.09), h = u < 0 ? 0.5 : drop(u, 0.5), v = u - 0.42, a = v < 0 ? 0 : 2.1 * (1 - Math.exp(-v * 2.4) * Math.cos(v * 9)); if (u > 0) { disc(at(3.80, 24.85 + y0 * 0, 1.385 + h), 0, 0, 0.045, 0.06, 0.09, hex('#c98a4a'), DULL); disc(at(3.80, 24.85, 1.385 + h), 0, 0, 0.097, 0.03, 0.02, hex('#8a5a2c'), DULL); } const D = M.all(P, M.move(-0.002, 0.15, 0), M.rz(PI / 2)); flat.solid(view, M.all(D, scale(0.118, 0.004, 0.118)), 'cyl', hex('#f7f2e2'), DULL); flat.solid(view, M.all(P, M.move(-0.007, 0.15, 0), M.rx(-a), M.move(0, 0.026, 0), scale(0.004, 0.056, 0.007)), 'box', hex('#b3261e'), DULL); }, snd: [[0.42, 'v-madera', 0.8]] },
        5: written('acta', [0, 0.1], 6.5, 0.30, 0.62, 9, 'boli'),
      },
      'la-persona-primero': {
        1: { cue: [0, 0.3], dur: 1.6, end: 1.6, draw(u) { leaf(M.all(at(-2.7, 10.6, FL + 1.084), M.ry(62 * rad)), 0.27, 0.40, sm(0, 1.5, u), 'const2'); }, snd: [[0.15, 't-hoja', 1.1]] },
        2: { ...written('silla', [0, 0.3], 3, 0.02, 0.96, 2, 'boli'), glow: [2.45, 17.0, FL + 0.62, 0.9] },
        3: { cue: [0, 0.1], dur: 3.4, end: 3.4, draw(u) { [0, 1.1, 2.2].forEach((t) => { const v = u - t; if (v > 0 && v < 0.35) disc(at(-3.15, 24.6, FL + 0.5 - 3.6 * v * v), 0, 0, 0, 0.012, 0.024, hex('#9fd0dc')); const r = (v - 0.35) / 0.8; if (r > 0 && r < 1) flat.solid(view, M.all(at(-3.15, 24.6, FL + 0.064), scale(0.26 * r + 0.02, 0.012 * (1 - r), 0.26 * r + 0.02)), 'ring', hex('#cfe9ee'), SMOOTH); }); }, snd: [0.35, 1.45, 2.55].map((t) => [t, 't-gota', 1]) },
        4: { cue: [1, 0.2], dur: 4, end: 4, draw(u) { if (u > 0 && u < 4.2) { const y = mix(28.8, 34.6, u / 4); glint(1.46, y, FL + 0.92 + 0.45 * clamp((y - 29) / 4.4, 0, 1), 0.9, 0.5); glint(3.64, y, FL + 0.92 + 0.45 * clamp((y - 29) / 4.4, 0, 1), 0.9, 0.5); } }, snd: [[0.1, 't-brillo', 0.9]] },
        5: { cue: [2, 0.2], dur: 2.6, end: 2.6, draw(u) { glint(-2.66, 37.14, FL + 0.92, 0.9 * sm(0, 0.4, u) * (1 - sm(1.4, 2.6, u)), 0.6); }, snd: [[0.1, 't-llave', 0.9], [0.8, 't-candado', 0.9]] },
      },
      hoy: {
        1: { cue: [0, 0], dur: 4.4, end: 4.4, fix: true, draw(u) { ['#2468a8', '#d9a21b', '#2f7d46'].forEach((c, i) => { const y = 8.0 + i * 0.74, v = u - i * 1.3, k = u < 0 ? 0 : sm(0, 0.35, v) * (1 - sm(1.3, 1.7, v)), P = at(4.05, y, 0.06, -90), L = M.all(P, M.move(0, 0.865, -0.31), M.rx(-1.5 * k), M.move(0, 0, 0.32)), col = hex(c).map((q) => Math.min(0.88, q * 1.25)); box(P, 0, 0, 0.72, 0.5, 0.5, 0.01, [0.004, 0.004, 0.004], [0, 0]); box(L, 0, 0, 0, 0.62, 0.64, 0.05, col, [0.45, 0.3]); box(L, 0, 0.02, 0.04, 0.5, 0.44, 0.03, col, [0.45, 0.3]); const f = v - 0.45; if (f > 0 && f < 0.62) { const Q = M.all(at(4.0, y, 1.62 - 2.3 * f * f), M.rz(f * 4 + i), M.rx(f * 3)); if (i === 0) box(Q, 0, 0, 0, 0.16, 0.13, 0.05, PAPER); else if (i === 1) { disc(Q, 0, 0, 0, 0.038, 0.17, hex('#8fd0dc')); disc(Q, 0, 0, 0.10, 0.017, 0.05, hex('#2f6fb0')); } else { disc(Q, 0, 0, 0, 0.05, 0.06, hex('#c8322a')); rod(Q, [0, 0, 0.03], [0.01, 0, 0.07], 0.005, hex('#5b3a22')); } } }); }, snd: [0.95, 2.25, 3.55].map((t) => [t, 't-tapa', 1]) },
        2: { cue: [2, 0.3], dur: 2, end: 2, draw(u) { glint(-2.6, 15.4, 0.3, 0.8 * sm(0, 0.5, u) * (1 - sm(1.2, 2.2, u)), 1.1); }, snd: [[0.05, 'v-mecedora', 0.8], [1.1, 'v-mecedora', 0.6]] },
        3: { cue: [1, 0.1], dur: 1.6, end: 1.6, draw(u) { leaf(M.all(at(3.5, 22.3, 0.982), M.ry(-PI / 2)), 0.225, 0.335, sm(0, 1.5, u), 'const2'); }, snd: [[0.15, 't-hoja', 1.1]] },
        4: { ...written('contrato', [2, 0], 5, 0.30, 0.62, 8, 'boli'), },
        5: { cue: [0, 0.3], dur: 2.2, end: 2.2, draw(u) { if (u > 0) glint(0.16, 38.8, 1.15, (0.35 + 0.35 * Math.abs(Math.sin(u * 3))) * (1 - sm(1.6, 2.6, u)), 0.9); }, snd: [[0.05, 't-telefono', 1]] },
      },
    };

    // ---------- weather: metres along the street where it comes and goes, how hard ----------
    const SKY = { codigos: [[7.8, 11], [18.6, 21.2], 0.9, true], 'tierra-y-palabra': [[24.6, 27.5], [99, 100], 0.55, true] };
    const RV = E.HEAD + `
uniform mat4 uVP; uniform vec3 uEye, uRight; uniform float uTime, uKind; out vec2 vG; out float vA;
float h(float n) { return fract(sin(n * 12.9898 + 3.3) * 43758.5453); }
void main() { float i = float(gl_InstanceID); vec2 g = vec2(gl_VertexID & 1, gl_VertexID >> 1); vG = g * 2. - 1.; vec3 S = vec3(15, 8, 15), r = vec3(h(i), h(i + 31.), h(i + 57.)), c = uEye + vec3(0, 1.2, 0), p; vA = 1.;
  if (uKind < .5) { p = r * S; p.y -= uTime * (9. + 2. * r.x); p.x += uTime * .9; p = c + mod(p - c, S) - S * .5; float d = distance(p, uEye); vA = smoothstep(.5, 1.6, d) * smoothstep(8., 4., d); p += uRight * vG.x * (.0035 + .0012 * d) + vec3(-.03, .30, 0) * vG.y; if (p.y < 0.) vA = 0.; }
  else { float t = uTime * 1.6 + r.y * 9., n = floor(t), f = fract(t); vec3 q = vec3(h(i + n * 3.1), 0, h(i * 1.7 + n)) * S; c.y = 0.; q = c + mod(q - c, S) - S * .5; q.y = .012; p = q + vec3(vG.x, 0, vG.y) * (.02 + .09 * f); vA = (1. - f) * smoothstep(7., 3., distance(q, uEye)); }
  gl_Position = uVP * vec4(p, 1); }`, RF = E.HEAD + `in vec2 vG; in float vA; out vec4 o; uniform float uKind, uGive; uniform vec3 uCol; void main() { float a = uKind < .5 ? (1. - abs(vG.x)) * smoothstep(1., -.4, abs(vG.y)) * .62 : smoothstep(.25, 0., abs(length(vG) - .72)) * .7; o = vec4(uCol, a * vA * uGive); }`;
    let rp = null; const nov = gl.createVertexArray();
    function rain(v, eye) { if (wx.rain < 0.02) return; if (!rp) rp = E.prog(RV, RF); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.bindVertexArray(nov); const c = [0.62, 0.68, 0.74].map((q, i) => q * clamp(0.35 + v.uSky[i] * 0.9, 0, 1)); for (const kind of [1, 0]) { rp.use({ uVP: v.uVP, uEye: eye, uRight: v.uRight, uTime: calm ? 3 : T, uKind: kind, uGive: wx.rain, uCol: c }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, kind ? 420 : Math.round(1500 * wx.rain)); } gl.bindVertexArray(null); gl.depthMask(true); gl.disable(gl.BLEND); }

    // ---------- with every picture ----------
    const start = (n, led) => { const a = list[n]; if (!a) return; a.u = 0; a.told = !!led; a.i = 0; if (calm) { a.u = a.end; a.i = 99; } };
    const api = {
      stand(id, q, h, pics) { era = id; stops = q; art = pics; cur = -1; heat = 0; sheets = {}; const P = PIECES[id] || {}; list = q.map((x, n) => (P[n] ? { ...P[n], n, u: -1, i: 0 } : null)); wx.rain = wx.flash = 0; wx.next = 6; h.sheets.forEach((s) => { const r = s.turn * rad, m = s.face === 'up' ? M.all(M.move(...s.at), M.ry(r), M.rx(-PI / 2)) : M.all(M.move(...s.at), M.ry({ s: 0, e: 1, n: 2, w: -1 }[s.face] * PI / 2), M.rz(r)); if (!sheets[s.n]) sheets[s.n] = { at: m, w: s.w, h: s.h, m: M.all(m, scale(s.w, s.h, 1)) }; }); },
      // the sounds this room will want, made ahead of the word
      get sounds() { return [...new Set(list.flatMap((a) => (a ? a.snd.map((q) => q[1]) : [])).concat(SKY[era] ? ['t-trueno'] : []))]; },
      // c: dt, s, stop, card, now (what the guide is saying: k, t), at (when each of its sentences starts), sec, sound(name, place, loud)
      step(c) {
        T += c.dt; halos = []; const said = c.now && c.now.n > 0 && c.now.n === c.stop ? c.stop : 0;
        if (said) { const a = list[said]; if (a) { const [i, f] = a.cue, t0 = c.at[Math.min(i, c.at.length - 1)], t1 = i + 1 < c.at.length ? c.at[i + 1] : c.sec, t = mix(t0, t1, f); if (a.talk !== c.now.id) { a.talk = c.now.id; if (!a.mine) { a.u = -1; a.i = 0; } } if (a.u < 0 && c.now.t >= t) start(said, true); } }
        list.forEach((a, n) => { if (!a || a.u < 0) return; a.u = Math.min(a.end + 8, a.u + c.dt); while (a.i < a.snd.length && a.u >= a.snd[a.i][0]) { const q = a.snd[a.i++]; if (Math.abs(c.s - stops[n].s) < 6) c.sound(q[1], stops[n].thing, q[2]); } if (a.mine && a.u >= a.dur) { a.mine = false; if (a.then) { const f = a.then; a.then = null; f(); } } });
        const lit = said || (c.card >= 0 ? c.card + 1 : 0), k = calm ? 1 : Math.min(1, c.dt * 1.4); if (lit) cur = lit; heat = mix(heat, lit && stops[lit] && stops[lit].thing ? 1 : 0, k);
        const w = SKY[era]; wx.rain = w ? w[2] * sm(w[0][0], w[0][1], c.s) * (1 - sm(w[1][0], w[1][1], c.s)) : 0; wx.flash = Math.max(0, wx.flash - c.dt * 1.7);
        // far lightning: one soft swell of the sky, never quicker than every eleven seconds; the thunder follows
        if (w && w[3] && wx.rain > 0.25 && !calm) { wx.next -= c.dt; if (wx.next < 0) { wx.next = 11 + 9 * Math.abs(Math.sin(T * 3.7)); wx.flash = 1; wx.boom = 1.3; } } if (wx.boom > 0 && (wx.boom -= c.dt) <= 0) c.sound('t-trueno', [6, 5, -c.s - 9], wx.rain + 0.4);
      },
      // the hour as the story wants it: dimmer round the piece, greyer in the rain, a cloud now and then
      light(g) {
        const dim = 1 - (g.night > 0.5 ? 0.30 : 0.48) * heat, r = wx.rain, cloud = g.sun[0] > 1.2 && !calm ? 1 - 0.30 * sm(0.1, 0.8, Math.sin(T * 0.13) * Math.sin(T * 0.071 + 1)) : 1, f = Math.sin(PI * Math.min(1, wx.flash)) * 0.5, grey = (q, k) => { const m = (q[0] + q[1] + q[2]) / 3; return q.map((x, i) => mix(x, m * [0.92, 1, 1.08][i], k)); }, by = (q, k) => q.map((x) => x * k), n = { ...g };
        n.sky = grey(by(g.sky, dim * (1 - 0.30 * r) + f), 0.6 * r); n.ground = by(g.ground, dim * (1 - 0.35 * r) + f * 0.4); n.sun = by(g.sun, dim * cloud * (1 - 0.86 * r)); n.warm = g.warm * mix(1, 0.72, heat); n.fogC = grey(by(g.fogC, mix(1, 0.8, heat) * (1 - 0.35 * r) + f * 0.3), 0.8 * r); n.fog = g.fog + 0.0004 * r; n.zenith = grey(by(g.zenith, mix(1, 0.62, heat) * (1 - 0.35 * r) + f * 0.5), 0.8 * r); n.horizon = grey(by(g.horizon, mix(1, 0.62, heat) * (1 - 0.35 * r) + f * 0.5), 0.8 * r); n.cloud = mix(g.cloud, 0.9, r); n.cloudC = by(g.cloudC, mix(1, 0.62, heat) * (1 - 0.45 * r)); n.disc = g.disc * (1 - r); n.dawn = g.dawn * mix(1, 0.6, heat) * (1 - 0.6 * r); n.hillC = by(g.hillC, mix(1, 0.62, heat));
        const th = cur > 0 && stops[cur] && stops[cur].thing; n.spot = th || [0, -99, 0]; n.spotC = by([1.55, 1.12, 0.66], heat * (g.night > 0.5 ? 0.8 : 1.25)); return n;
      },
      get rain() { return wx.rain; }, get halos() { return halos; }, get heat() { return heat; },
      // how a paper of the street lies and what stands on it right now
      sheet(q) {
        let r = null; for (const a of list) if (a && a.sheet && a.sheet[q.n]) { r = a.sheet[q.n](a.u); break; } if (!r) return null; const me = sheets[q.n]; if (!me) return null; let m = me.at, w = q.w;
        if (r.to) { const to = sheets[r.to[0]].at, k = r.to[1], b = m.slice(); m = m.map((x, i) => mix(x, to[i], k)); m[13] = mix(b[13], to[13] + r.to[2], k) + 0.03 * Math.sin(PI * k); } if (r.up) m = M.all(M.move(0, r.up, 0), m); if (r.crop !== undefined) { m = M.all(m, M.move(q.w * (r.crop - 1) / 2, 0, 0)); w = q.w * r.crop; }
        return { m: M.all(m, scale(w, q.h, 1)), ink: r.ink, paper: r.ink && (q.paper || (q.paper = o.blank(q.n))) };
      },
      draw(v, s) { view = v; list.forEach((a, n) => { if (a && a.draw && (a.u >= 0 || a.fix || a.before) && Math.abs(s - stops[n].s) < (a.fix ? 14 : 9)) a.draw(a.u < 0 ? -1 : a.u); if (a && a.glow && Math.abs(s - stops[n].s) < 9) { const k = a.u < 0 ? 0 : sm(0, 0.8, a.u) * (0.85 + 0.15 * Math.sin(T * 9)); if (k) glint(a.glow[0], a.glow[1], a.glow[2], 0.55 * k, a.glow[3]); } }); return halos; },
      rain_: rain, wet(v, eye) { rain(v, eye); },
      // the visitor's own hand: the piece does it again, for them
      go(n, then) { const a = list[n]; if (!a) return; start(n); a.mine = true; a.then = then; if (calm && then) { a.mine = false; a.then = null; then(); } },
      at(n, u) { const a = list[n]; if (a) { a.u = u; a.i = 99; a.mine = false; } }, has: (n) => Boolean(list[n]), state: () => list.map((a) => a && +a.u.toFixed(2)),
    };
    return api;
  };
})();
