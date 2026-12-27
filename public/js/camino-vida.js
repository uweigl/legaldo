// What lives in the 3D walk: neighbours without a face (clay dolls, as Dominican potters make them: nobody's portrait),
// animals, moving things and the air. The bodies come from scripts/camino/vida.py (public/camino/vida.bin); this file
// says who is where in each era, how they move and how they answer the visitor. camino.js loads it after the street is
// open, so it never makes anyone wait. Places are (x, s): metres to the side, metres walked; everybody faces the start.
// The years of the dictatorship are quiet on purpose: few people, nobody greets.
(function () {
  'use strict';
  const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, sin = Math.sin, cos = Math.cos;
  const wrap = (a) => Math.atan2(sin(a), cos(a)), hex = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)), rnd = (n) => { const x = sin(n * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };

  const OUT = 0.5, HAND = (() => { const x = -0.254 + 0.172, y = 0.735 - 1.285, c = cos(-OUT), d = sin(-OUT); return (dy) => [-0.172 + c * x - d * (y + dy), 1.285 + d * x + c * (y + dy), 0.035]; })();
  // ---------- who is where ----------
  const SK = ['#8a5a3c', '#6a4129', '#a5704a', '#4f3120', '#b98258'], N = (o) => ({ ...o });
  const man = (x, s, yaw, act, o) => N({ m: 'hombre', x, s, yaw, act, skin: 0, top: '#e9e2d2', low: '#5b4a3c', hair: '#17110e', wear: ['pelo'], ...o });
  const woman = (x, s, yaw, act, o) => N({ m: act === 'sit' ? 'sentada' : 'mujer', x, s, yaw, act, skin: 0, top: '#d8543c', low: '#d8543c', hair: '#17110e', wear: ['mono'], ...o });
  const modern = (...q) => ({ ...woman(...q), m: 'moderna' });
  const kid = (o) => ({ k: 0.68, headK: 1.22, ...o });
  const HAT = { wear: ['pelo', 'sombrero'], x2: '#e2c78c' }, W0 = 0, E0 = PI / 2, S0 = PI, O0 = -PI / 2;                     // faces the start, east, the end, west
  const thing = (m, x, s, y, fn, o) => N({ m, x, s, y, fn, thing: true, ...o });
  const dog = (o) => N({ m: 'perro', act: 'dog', x: 1.3, s: 4.5, top: '#a87444', low: '#efe4d0', r: 0.5, snd: 'v-perro', ...o });
  const hen = (x, s, o) => N({ m: 'gallina', act: 'hen', x, s, home: [x, s], top: '#a4542a', low: '#7d3c1e', x2: '#b8692f', r: 0.3, snd: 'v-gallina', ...o });
  const chicks = (x, s, n) => Array.from({ length: n }, (_, i) => N({ m: 'pollito', act: 'chick', x: x + rnd(i) * 0.5, s: s + rnd(i + 9) * 0.5, home: [x, s], i, r: 0.15, snd: 'v-pollito' }));
  const flock = (x, s, n, o) => Array.from({ length: n }, (_, i) => N({ m: 'ave', act: 'bird', x: x + (rnd(i + s) - 0.5) * 1.7, s: s + (rnd(i * 3 + x) - 0.5) * 1.7, yaw: rnd(i) * 6, i, k: 1.15, top: '#7d8794', low: '#5d6673', x2: '#4d7468', hair: '#39414c', flock: s, r: 0.3, snd: 'v-alas', ...o }));
  const gulls = (x, s, y, n, r, o) => Array.from({ length: n }, (_, i) => N({ m: 'vuela', act: 'glide', x, s, y: y + rnd(i) * 1.6, rad: r * (0.7 + 0.6 * rnd(i + 5)), i, k: 2.1, top: '#f4f1ea', low: '#cfd3d6', x2: '#f7f5ef', hair: '#53585e', ...o }));
  const flies = (x, s, y, n, cols, o) => Array.from({ length: n }, (_, i) => N({ m: 'mariposa', act: 'flutter', x, s, y, i, k: 1.35, top: cols[i % cols.length], ...o }));
  const ERAS = {
    'ocupacion-haitiana': {
      cast: () => [
        N({ ...woman(2.1, 10, 0, 'walk', { way: [[2.1, 12], [2.0, 2.4]], v: 0.55, top: '#e6dcc6', low: '#5f6f7c', skin: 0, wear: ['panuelo', 'canasta'], x2: '#efe6d0', carry: 1, say: 'buenas' }), m: 'dama' }),
        N({ m: 'gato', act: 'cat', x: -3.42, s: 2.6, y: 0.155, yaw: 0.9, top: '#6d6259', low: '#efe6d6', r: 0.35, say: 'gato', snd: 'v-gato' }),
        man(-6.1, 27.6, O0 - 0.6, 'hoe', { hold: ['azada'], ...HAT, top: '#efe6d2', low: '#6a5844', skin: 3, say: 'siembra', snd: 'v-azada' }), woman(-7.6, 28.6, 0.5, 'talk', { top: '#c98a4a', low: '#7a4a34', skin: 1, wear: ['panuelo'], x2: '#efe6d0' }), kid(man(-6.9, 29.2, 0.3, 'talk', { t: 1, top: '#e6dcc4', low: '#6d5a44', skin: 3 })),
        N({ m: 'burro', act: 'donkey', x: 3.1, s: 24.2, yaw: -0.7, top: '#857468', low: '#e8dfce', wear: ['arganas'], x2: '#8a5a34', r: 0.9, snd: 'v-burro' }),
        man(4.12, 30.9, O0, 'sit', { y: 0.22, seat: 0.47, top: '#4a5058', low: '#33302c', skin: 0, hair: '#8d8780', in: 1, say: 'tinta' }), N({ ...woman(4.2, 28.6, 0.35, 'talk', { y: 0.22, top: '#efe4cc', low: '#8a4a3a', skin: 4, wear: ['panuelo'], x2: '#d9b45c', in: 1 }), m: 'dama' }),
        hen(2.6, 34.2), hen(3.1, 34.9, { top: '#efe6d4', low: '#cfc4ae', x2: '#f4eee0' }),
        man(-5.44, 37.6, E0 + 0.25, 'sit', { y: 0.2, seat: 0.48, top: '#e9e2d2', low: '#3a3430', skin: 0, in: 1, say: 'velada' }), man(-5.44, 38.55, E0, 'sit', { y: 0.2, seat: 0.48, t: 1.4, top: '#8a5a44', low: '#33302c', skin: 1, in: 1 }), man(-5.44, 39.5, E0 - 0.25, 'sit', { y: 0.2, seat: 0.48, t: 2.6, top: '#5f6b74', low: '#3a3430', skin: 4, in: 1 }),
        ...flock(0.2, 15.2, 5),
      ],
      air: [[1, 40, [-9, 0.3, -34], [9, 2.4, -20], [1, 0.95, 0.75], 0.5], [2, 22, [-9, 0.3, -52], [9, 2.2, -36], [0.9, 1, 0.35], 1]],
    },
    republica: {
      cast: () => [
        man(1.7, 25, 0, 'walk', { way: [[1.75, 30.5], [1.55, 17]], v: 0.62, hold: ['farol'], arm: 1, ...HAT, top: '#d9d2c0', low: '#3f352c', skin: 1, say: 'sereno', glow: HAND(-0.175) }),
        N({ ...woman(-1.6, 21, 0, 'walk', { way: [[-2.15, 12.2], [-2.35, 27.4]], v: 0.55, top: '#e8dcc4', low: '#7a3b2e', skin: 3, wear: ['panuelo'], x2: '#d9a441', say: 'noches' }), m: 'dama' }),
        N({ m: 'gato', act: 'cat', x: -3.3, s: 11.6, yaw: 0.9, top: '#8b6b47', low: '#efe6d6', r: 0.35, y: 0.13, say: 'gato', snd: 'v-gato' }),
        N({ m: 'burro', act: 'donkey', x: 2.75, s: 21.4, yaw: -0.5, top: '#7d7068', low: '#e4dccb', wear: ['arganas'], x2: '#a63f2d', r: 0.9, snd: 'v-burro' }),
        man(-2.15, 41.4, S0 - 0.25, 'proud', { top: '#f2ecdc', low: '#4a3c30', skin: 1, say: 'bandera' }),
        N({ ...woman(-2.95, 42.2, S0 - 0.35, 'proud', { top: '#f0e6d0', low: '#2f5d74', skin: 2, wear: ['mono'] }), m: 'dama' }), man(-1.72, 42.45, S0 - 0.15, 'proud', kid({ top: '#e6d8bd', low: '#6d5a44', skin: 1 })),
        N({ ...woman(2.15, 39.2, S0 + 0.35, 'proud', { top: '#d9c39a', low: '#8a4a2c', skin: 0, wear: ['panuelo'], x2: '#f2ecdc' }), m: 'dama' }), man(2.8, 40.1, S0 + 0.4, 'proud', { top: '#cfc6b0', low: '#33404a', skin: 4, wear: ['pelo'] }),
        N({ m: 'gallo', act: 'cock', x: -3.6, s: 37.6, y: 0, yaw: 0.9, top: '#8e2f1c', low: '#3a2a20', x2: '#d58a2c', hair: '#123a33', r: 0.4, k: 1.15, snd: 'v-gallo' }),
        ...gulls(0, 12, 6.2, 5, 5, { m: 'vuela', k: 0.62, top: '#14100f', low: '#14100f', x2: '#14100f', hair: '#14100f', bat: 1, v: 2.6, to: 30 }),
        ...flock(-0.4, 44.6, 7, { rise: 34.5 }),
      ],
      air: [[2, 26, [-9, 0.3, -52], [9, 2.4, -36], [0.9, 1, 0.35], 1]],
    },
    codigos: {
      cast: () => [
        N({ ...woman(-1.6, 10, 0, 'walk', { way: [[-1.55, 27.5], [-1.35, 3.4]], v: 0.72, top: '#f0e4c8', low: '#b0432f', skin: 1, wear: ['panuelo', 'canasta'], x2: '#e0b04a', say: 'marchanta', carry: 1 }), m: 'dama' }),
        man(2.0, 20.6, 0, 'walk', { way: [[1.75, 19.6], [1.55, 1.9]], v: 0.95, top: '#c9bfa8', low: '#46525c', skin: 3, wear: ['pelo', 'saco'], load: 1, say: 'muelle' }),
        man(-3.25, 17.75, 2.2, 'hammer', { hold: ['martillo'], top: '#d8c9a8', low: '#5a4632', skin: 0, ...HAT, say: 'bote', snd: 'v-madera' }),
        man(3.72, 33.6, E0, 'fish', { y: 0.04, top: '#e8dfc8', low: '#6d5a44', skin: 1, ...HAT, say: 'pesca', seat: 0.02 }),
        kid(woman(1.5, 39.2, 0, 'rope', { top: '#e7c35a', low: '#e7c35a', skin: 1, wear: ['trenzas'], x2: '#c8322a', say: 'brinca' })),
        man(-2.35, 26.2, E0 - 0.5, 'talk', { top: '#efe8d8', low: '#efe8d8', skin: 4, ...HAT, say: 'buenas' }), man(-1.75, 26.9, O0 - 0.6, 'talk', { t: 2, top: '#54606a', low: '#3a3430', skin: 0, wear: ['pelo'] }),
        dog({ top: '#6a4a30', low: '#e0cdb0' }),
        ...gulls(13, 24, 5.5, 6, 9, { snd: 'v-gaviota' }), ...gulls(4, 48, 8, 4, 8), ...flock(0.9, 13.6, 5, { top: '#f1eee6', low: '#a9b0b5', x2: '#f7f5ef', hair: '#4a5056', k: 1.35, snd: 'v-gaviota' }),
        thing('yola', 9.5, 34, -1.42, (t, M) => [M.move(9.5 + sin(t * 0.11) * 2, -1.42 + 0.06 * sin(t * 1.3), -36 + cos(t * 0.11) * 1.5), M.ry(0.7 + 0.25 * sin(t * 0.13)), M.rz(0.06 * sin(t * 1.1)), M.rx(0.04 * sin(t * 1.5))]),
        man(9.5, 36, 0, 'row', { on: (t) => [9.5 + sin(t * 0.11) * 2, -1.12 + 0.06 * sin(t * 1.3), -36 + cos(t * 0.11) * 1.5, 0.7 + 0.25 * sin(t * 0.13)], top: '#f2ead6', low: '#4a3c30', skin: 3, ...HAT }),
        thing('yola', 15, 44, -1.42, (t, M) => [M.move(16, -1.42 + 0.06 * sin(t * 1.1 + 2), -46), M.ry(-0.9 + 0.1 * sin(t * 0.3)), M.rz(0.07 * sin(t * 1.2 + 1))]),
        ...flies(-3.2, 29.4, 0.9, 2, ['#e8a52c', '#f1e6c8']),
      ],
      air: [[1, 40, [-4, 0.2, -44], [4, 3.2, 0], [1, 0.85, 0.6], 0.4]],
    },
    'ciudad-trujillo': {
      quiet: true,
      cast: () => [
        ...[5.4, 19.8, 34.2].map((s, i) => thing('ventilador', 0, s, 3.25, (t, M) => [M.move(0, 3.25, -s), M.ry(-t * (1.5 + 0.2 * i))], { in: 1 })),
        man(-1.35, 10, 0, 'walk', { way: [[1.25, 31.5], [1.45, 9.6]], v: 0.55, top: '#cfc7b4', low: '#cfc7b4', skin: 0, ...HAT, hold: ['libro'], x3: '#6d2a20' }),
        woman(-3.62, 17.6, E0, 'sit', { seat: 0.47, top: '#5d6b72', low: '#5d6b72', skin: 2, wear: ['mono'], in: 1 }), kid(man(-3.66, 18.25, E0, 'sit', { seat: 0.47, top: '#e6dfcf', low: '#4a4a4a', skin: 1, in: 1 })),
        man(-3.42, 23.1, E0 + 0.2, 'stamp', { top: '#e9e4d6', low: '#33302c', skin: 4, in: 1, snd: 'v-sello' }),
        woman(3.3, 12.4, E0, 'window', { top: '#7a4a4c', low: '#4d4a50', skin: 1, wear: ['mono'], in: 1 }),
        N({ m: 'lagarto', act: 'gecko', x: -4.18, s: 13.2, top: '#a89c7c', in: 1, r: 0.25 }),
        ...flies(0, 16.2, 2.75, 3, ['#cfc3a4', '#b3a27c'], { k: 0.8, rad: 0.35, v: 2 }),
      ],
      air: [[1, 110, [0.4, 0.1, -42], [4, 3, -1], [1, 0.9, 0.66], 1]],
    },
    'tierra-y-palabra': {
      cast: () => [
        man(4.75, 7.2, O0 - 0.5, 'hoe', { hold: ['azada'], ...HAT, top: '#7f9aa8', low: '#5a4a38', skin: 1, say: 'conuco', snd: 'v-azada' }), man(6.9, 8.4, O0 + 0.5, 'hoe', { t: 1.3, hold: ['azada'], ...HAT, top: '#e6dcc4', low: '#4b4038', skin: 3 }),
        thing('mecedora', -4.45, 17.75, 0.34, (t, M) => [M.move(-4.45, 0.34, -17.75), M.ry(1.05), M.rx(0.09 * sin(t * 1.9))], { in: 1 }), man(-4.45, 17.75, 1.05, 'rock', { y: 0.34, seat: 0.45, top: '#efe8d6', low: '#7a6a54', skin: 0, hair: '#d8d4cc', wear: ['pelo'], in: 1, say: 'abuelo', snd: 'v-mecedora' }),
        woman(-3.35, 19.9, 0.4, 'sweep', { y: 0.34, hold: ['escoba'], top: '#e0a63c', low: '#e0a63c', dots: '#fff4d8', skin: 1, wear: ['panuelo'], x2: '#c8322a', in: 1, say: 'barrer', snd: 'v-escoba' }),
        N({ m: 'gallo', act: 'cock', x: -2.2, s: 9.4, yaw: 0.7, top: '#8e2f1c', low: '#3a2a20', x2: '#d58a2c', hair: '#123a33', r: 0.4, k: 1.15, snd: 'v-gallo', say: 'gallo' }),
        hen(-1.7, 7.4), hen(-2.3, 8.1, { top: '#efe6d4', low: '#cfc4ae', x2: '#f4eee0' }), hen(1.9, 5.6, { top: '#3a2c26', low: '#251b18', x2: '#54382a' }), ...chicks(-1.6, 7.2, 6),
        N({ m: 'burro', act: 'donkey', x: -2.9, s: 11.4, yaw: 0.8, top: '#8a7a6c', low: '#eee6d6', wear: ['arganas'], x2: '#c8562a', r: 0.9, snd: 'v-burro' }),
        kid(man(2.9, 26.4, S0 + 0.3, 'kite', { top: '#c8322a', low: '#5d6b72', skin: 1, say: 'chichigua' })), kid(woman(2.1, 27.3, S0 + 0.1, 'cheer', { top: '#f1d25a', low: '#3f7f9a', skin: 0, wear: ['trenzas'], x2: '#f7f2e2' })),
        thing('chichigua', 6, 40, 8, (t, M) => [M.move(6.5 + sin(t * 0.5) * 1.8, 8.6 + sin(t * 0.8) * 0.9, -39 + cos(t * 0.4)), M.ry(0.25), M.rz(0.35 * sin(t * 0.9)), M.rx(-0.35), M.size(1.7)], { string: 1 }),
        man(-2.2, 35.3, 0.5, 'guitar', { seat: 0.46, hold: ['guitarra'], ...HAT, top: '#f2ecdc', low: '#3f4a52', skin: 2, say: 'son', snd: 'v-guitarra' }),
        woman(-3.95, 34.3, E0 + 0.3, 'clap', { top: '#c8452f', low: '#c8452f', dots: '#ffe7c0', skin: 3, wear: ['panuelo'], x2: '#f2ecdc' }),
        dog({ top: '#caa268', low: '#f4ead6' }), ...flock(1.4, 20.2, 5, { top: '#b08a6c', low: '#8c6a50', x2: '#b99678', hair: '#5d4636', k: 0.95 }), ...gulls(3, 30, 9, 4, 11, { m: 'vuela', k: 1.4, top: '#2c2624', low: '#2c2624', x2: '#8a3a30', hair: '#17120f', v: 0.6 }),
        ...flies(-2.4, 13, 0.7, 4, ['#f0b429', '#f6f0dc', '#e06a3a']),
      ],
      air: [[2, 60, [-10, 0.2, -46], [12, 2.6, -26], [0.85, 1, 0.3], 1, 27], [3, 14, [-3.7, 1.9, -36], [-3.1, 6.2, -35.2], [0.62, 0.62, 0.66], 0.55], [1, 40, [-4, 0.2, -30], [4, 2.6, -2], [1, 0.9, 0.6], 0.5]],
    },
    'trabajo-y-escuela': {
      cast: () => [
        man(-2.75, 17.75, O0 + 0.1, 'mason', { wear: ['pelo', 'casco'], x2: '#f2c21a', top: '#4d7fa6', low: '#53606b', skin: 1, say: 'pared', snd: 'v-paleta' }), man(-2.3, 24.2, 2.4, 'hoe', { hold: ['azada'], wear: ['pelo', 'casco'], x2: '#f2f0e8', top: '#c8602c', low: '#4a4f57', skin: 3, say: 'mezcla', snd: 'v-azada' }),
        man(3.35, 9.6, O0 - 0.2, 'hammer', { hold: ['martillo'], wear: ['pelo', 'casco'], x2: '#e8742a', top: '#e8dfca', low: '#3f5a78', skin: 0, snd: 'v-martillo' }),
        modern(-1.5, 11.2, 0.4, 'talk', { wear: ['mono', 'casco'], x2: '#f7f4ec', top: '#f2ede0', low: '#39506b', skin: 2, hold: ['libro'], x3: '#24507c', say: 'plano' }), man(-0.95, 12.0, O0 - 0.7, 'talk', { t: 2.2, wear: ['pelo', 'casco'], x2: '#f2c21a', top: '#7c9a52', low: '#4d4238', skin: 1 }),
        man(1.8, 20, 0, 'walk', { way: [[1.6, 28], [1.7, 13]], v: 0.9, wear: ['pelo', 'casco', 'saco'], x2: '#2f7fb8', top: '#d9c9a4', low: '#5a4c40', skin: 3, load: 1 }),
        ...[['#f4f0e4', 'trenzas', 1, -0.85], ['#f4f0e4', 'pelo', 0, -1.45]].map((q, i) => kid((q[1] === 'pelo' ? man : woman)(q[3], 28 + i, 0, 'walk', { way: [[q[3], 40.2], [q[3] - 0.1, 24.5]], at: 0.3 + 0.03 * i, v: 0.8, top: q[0], low: '#8a6a44', wear: [q[1], 'mochila'], hair: '#17110e', x2: '#c8322a', x3: i ? '#2a7f5a' : '#c8322a', skin: q[2], say: 'escuela' }))),
        kid(woman(1.4, 33.4, 0.3, 'rope', { top: '#5fa8c8', low: '#5fa8c8', skin: 3, wear: ['trenzas'], x2: '#f2c21a', say: 'brinca' })),
        woman(3.3, 32.2, -0.5, 'greet', { top: '#8a4a8c', low: '#8a4a8c', dots: '#f4dff0', skin: 1, wear: ['mono'], say: 'maestra' }),
        dog({ top: '#3a2f2a', low: '#d9c6a6' }), ...flock(0.5, 16, 6), ...flock(-0.8, 31, 5, { top: '#8d7f78' }), N({ m: 'gato', act: 'cat', x: -3.0, s: 5.6, yaw: 0.7, top: '#4a4542', low: '#f2ede4', r: 0.35, say: 'gato', snd: 'v-gato' }),
        ...gulls(0, 34, 12, 5, 12, { top: '#59606a', low: '#4a515b', x2: '#59606a', hair: '#30353c', k: 1.4 }),
      ],
      air: [[1, 90, [-4, 0.1, -30], [4, 2.6, 0], [1, 0.9, 0.72], 0.6]],
    },
    'todos-cuentan': {
      cast: () => [
        kid(man(1.55, 10.9, 0, 'kick', { side: -1, top: '#2a7fc0', low: '#f2ede0', skin: 1, say: 'gol' })), kid(woman(-1.55, 10.5, 0, 'kick', { side: 1, top: '#f0b429', low: '#2f7f5a', skin: 3, wear: ['trenzas'], x2: '#c8322a' })), thing('pelota', 0, 11.5, 0.11, null, { act: 'ball', snd: 'v-pelota' }),
        kid(woman(1.35, 17.4, 0, 'hop', { top: '#e2527a', low: '#e2527a', dots: '#ffe6ee', skin: 0, wear: ['trenzas'], x2: '#ffe27a', say: 'trucano' })),
        woman(-3.55, 11.3, 0.8, 'greet', { y: 0.13, top: '#3f7f9a', low: '#22485c', skin: 2, wear: ['afro'], hold: ['libro'], x3: '#c8322a', in: 1, say: 'maestra' }),
        kid(man(-3.75, 13.6, E0, 'sit', { y: 0.13, seat: 0.45, top: '#f4f0e4', low: '#8a6a44', skin: 1, in: 1, hold: ['libro'], x3: '#2a7f5a' })),
        modern(2.8, 26.35, E0 - 0.15, 'talk', { top: '#f2ede0', low: '#d8743a', dots: '#ffe7c0', skin: 1, wear: ['afro'], x2: '#c8322a', say: 'colmado' }), man(4.75, 26.0, O0, 'talk', { y: 0.05, t: 1.2, top: '#f0c43a', low: '#4a4f57', skin: 3, wear: ['pelo', 'gorra'], x2: '#c0301f', in: 1 }),
        thing('domino', 2.05, 29.7, 0, (t, M) => [M.move(2.05, 0, -29.7), M.ry(0.3)], { flat: 1 }), ...[[0, 1, '#f2ede0', '#3f5a78'], [1, 3, '#7fb0c8', '#5a4c40'], [2, 0, '#c8602c', '#4a4238'], [3, 2, '#e6dcc4', '#5d6b72']].flatMap((q) => { const a = 0.3 + q[0] * E0, x = 2.05 + sin(a) * 0.86, s = 29.7 - cos(a) * 0.86; return [thing('silla', x, s, 0, (t, M) => [M.move(x, 0, -s), M.ry(a + PI)]), man(x - sin(a) * 0.02, s, a + PI, 'domino', { i: q[0], t: q[0] * 1.7, seat: 0.43, skin: q[1], top: q[2], low: q[3], wear: q[0] === 2 ? ['pelo', 'gorra'] : ['pelo'], x2: '#2a2622', hair: q[0] === 3 ? '#cfcac2' : '#17110e', say: 'capicua', snd: 'v-domino' })]; }),
        kid(woman(-1.55, 27, 0, 'run', { way: [[-1.4, 24.5], [-2.1, 33.5]], v: 1.9, top: '#8fc24a', low: '#8fc24a', skin: 1, wear: ['trenzas'], x2: '#f7f2e2' })), kid(man(-1.1, 25, 0, 'run', { way: [[-0.9, 24], [-1.7, 32.6]], at: 0.12, v: 1.9, top: '#c8322a', low: '#39506b', skin: 0 })),
        hen(2.4, 20.6), hen(-2.3, 36.5, { top: '#efe6d4', low: '#cfc4ae', x2: '#f4eee0' }), ...chicks(-2.2, 36, 5), dog({ top: '#b5834e', low: '#f7efe0' }), ...flock(0.4, 37.5, 6, { top: '#efeae0', low: '#cfd0d0', x2: '#f3efe6' }),
        thing('chichigua', -7, 40, 9, (t, M) => [M.move(-7 + sin(t * 0.5) * 2, 9.5 + sin(t * 0.8), -44 + cos(t * 0.4)), M.ry(-0.2), M.rz(0.35 * sin(t * 0.9)), M.rx(-0.35), M.size(1.8)]), thing('chichigua', 5, 40, 9, (t, M) => [M.move(6 + sin(t * 0.43 + 2) * 2, 11 + sin(t * 0.7), -50), M.rz(0.35 * sin(t * 0.8 + 1)), M.rx(-0.3), M.size(1.8)]),
        ...flies(3.9, 17.6, 0.95, 5, ['#f0b429', '#f6f0dc', '#e06a3a']), ...flies(-3.4, 31, 0.9, 3, ['#f6f0dc', '#6fb0d8']),
      ],
      air: [[0, 26, [-9, 0, -12], [-1, 4, 2], [0.82, 0.18, 0.06], 1], [1, 40, [-4, 0.2, -40], [4, 2.6, -2], [1, 0.95, 0.7], 0.4]],
    },
    'la-persona-primero': {
      cast: () => [
        man(2.52, 34.5, 0, 'sit', { y: 0.54 + 0.46, seat: 0.50, chair: 1, top: '#2f7f8a', low: '#33404a', skin: 1, say: 'rampa' }),
        N({ ...dog({ x: -2.35, s: 25.35, yaw: O0 - 0.5, act: 'eat', y: 0.54, top: '#c08a4c', low: '#f7efe0', in: 1, say: 'perro' }) }),
        modern(1.5, 14, 0, 'walk', { way: [[1.25, 40.5], [1.35, 9]], v: 0.8, top: '#c8452f', low: '#26323c', skin: 2, wear: ['mono'], hold: ['libro'], x3: '#1c3f73', in: 1, say: 'buenosdias' }),
        man(-1.75, 30.5, 0.5, 'talk', { top: '#f4f0e6', low: '#2b3a4c', skin: 3, in: 1, wear: ['pelo'], say: 'tribunal' }), modern(-1.1, 31.1, O0 - 0.5, 'talk', { t: 2, top: '#e6b84a', low: '#4a3a5c', skin: 0, wear: ['afro'], in: 1 }),
        kid(woman(3.7, 21.4, O0, 'sit', { y: 0.54, seat: 0.04, floor: 1, top: '#8fb8dc', low: '#8fb8dc', skin: 1, wear: ['trenzas'], x2: '#f2c21a', hold: ['libro'], x3: '#c8322a', in: 1, say: 'leer' })),
        man(-6.4, 14.5, 0.8, 'sweep', { hold: ['escoba'], ...HAT, top: '#6f8f4a', low: '#5a4c40', skin: 1, snd: 'v-escoba' }),
        ...flock(0.6, 3.1, 6, { top: '#efeae0', low: '#cfd0d0', x2: '#f3efe6' }), ...flock(0.9, 26.6, 4, { y: 0.54 }), N({ m: 'gato', act: 'cat', x: 3.55, s: 24.6, y: 0.54, yaw: -0.8, top: '#d08a44', low: '#f7efe0', in: 1, r: 0.35, say: 'gato', snd: 'v-gato' }),
        ...flies(-5.4, 11.5, 1.2, 5, ['#f0b429', '#6fb0d8', '#f6f0dc']), ...flies(5.4, 24, 1.2, 4, ['#e06a3a', '#f6f0dc']), ...gulls(-12, 24, 8, 4, 8, { top: '#f4f1ea', k: 1.5 }),
      ],
      air: [[0, 34, [-12, 0, -40], [-5, 5, -4], [0.8, 0.25, 0.42], 1], [1, 60, [-4, 0.6, -42], [4, 3.6, -7], [1, 0.95, 0.75], 0.5]],
    },
    // the museum's hall: who keeps it, and other visitors
    vestibulo: {
      cast: () => [
        woman(2.1, 3.62, 0.36, 'talk', { top: '#2f5f52', low: '#2f5f52', skin: 1, hair: '#2a1c14', wear: ['mono'], in: 1, say: 'museo' }),
        man(-3.32, 3.1, E0, 'sit', { seat: 0.44, top: '#efe8d6', low: '#6a5a44', skin: 2, hair: '#d8d4cc', wear: ['pelo'], in: 1, say: 'descanso' }),
        modern(2.3, 11.2, -0.75, 'talk', { top: '#e6b84a', low: '#31425c', skin: 3, wear: ['afro'], in: 1, say: 'puertas' }), kid(man(2.75, 10.75, -0.75, 'cheer', { top: '#2a7fc0', low: '#c8602c', skin: 1, wear: ['pelo'], in: 1 })),
        man(-0.35, 33, 0, 'walk', { way: [[-0.3, 33], [0.35, 27]], v: 0.5, top: '#c9bfa8', low: '#3a4650', skin: 0, wear: ['pelo'], in: 1, say: 'buenosdias' }),
        N({ m: 'gato', act: 'cat', x: -2.95, s: 6.2 + 9.2, yaw: E0 - 0.4, top: '#d08a44', low: '#f7efe0', in: 1, r: 0.35, say: 'gato', snd: 'v-gato' }),
      ],
      air: [[1, 90, [-1.6, 0.3, -33], [1.6, 4.4, 1], [1, 0.95, 0.75], 0.9]],
      // the finale: people of every room have come out into the hall, each group between two doors, clear of the way
      fiesta: { cast: () => [
        woman(2.1, 3.62, 0.36, 'greet', { top: '#2f5f52', low: '#2f5f52', skin: 1, hair: '#2a1c14', wear: ['mono'], in: 1, say: 'museo' }), man(-3.32, 3.1, E0, 'sit', { seat: 0.44, top: '#efe8d6', low: '#6a5a44', skin: 2, hair: '#d8d4cc', wear: ['pelo'], in: 1, say: 'descanso' }),
        N({ ...woman(-2.9, 8.0, 0.5, 'clap', { top: '#e6dcc6', low: '#5f6f7c', skin: 0, wear: ['panuelo'], x2: '#efe6d0', in: 1 }), m: 'dama' }), man(-1.25, 8.4, 0.35, 'greet', { ...HAT, top: '#efe6d2', low: '#6a5844', skin: 3, in: 1 }), man(1.3, 5.0, -0.45, 'clap', { top: '#f2ecdc', low: '#4a3c30', skin: 1, in: 1 }),
        N({ ...woman(2.7, 11.2, -0.4, 'greet', { top: '#f0e4c8', low: '#b0432f', skin: 1, wear: ['panuelo'], x2: '#e0b04a', in: 1 }), m: 'dama' }), man(1.3, 11.8, -0.4, 'clap', { t: 1, ...HAT, top: '#d8c9a8', low: '#5a4632', skin: 0, in: 1 }), modern(2.2, 12.0, -0.3, 'talk', { top: '#e6b84a', low: '#31425c', skin: 3, wear: ['afro'], in: 1, say: 'puertas' }),
        woman(-1.3, 15.2, 0.4, 'greet', { top: '#5d6b72', low: '#5d6b72', skin: 2, wear: ['mono'], in: 1 }), man(-2.6, 15.3, 0.4, 'talk', { ...HAT, top: '#cfc7b4', low: '#cfc7b4', skin: 0, in: 1 }), N({ m: 'gato', act: 'cat', x: -2.3, s: 14.4, yaw: 0.7, top: '#d08a44', low: '#f7efe0', in: 1, r: 0.35, say: 'gato', snd: 'v-gato' }),
        man(3.3, 18.4, -0.8, 'guitar', { stand: 1, hold: ['guitarra'], ...HAT, top: '#f2ecdc', low: '#3f4a52', skin: 2, in: 1, snd: 'v-guitarra' }), woman(1.3, 18.6, -0.4, 'clap', { top: '#e0a63c', low: '#e0a63c', dots: '#fff4d8', skin: 1, wear: ['panuelo'], x2: '#c8322a', in: 1 }),
        man(-3.3, 21.6, 0.6, 'clap', { t: 0.4, wear: ['pelo', 'casco'], x2: '#f2c21a', top: '#4d7fa6', low: '#53606b', skin: 1, in: 1 }), kid(woman(-1.75, 22.6, 0.4, 'cheer', { top: '#f4f0e4', low: '#8a6a44', skin: 3, wear: ['trenzas'], x2: '#c8322a', in: 1 })), woman(-2.6, 22.3, 0.4, 'greet', { top: '#8a4a8c', low: '#8a4a8c', dots: '#f4dff0', skin: 1, wear: ['mono'], in: 1 }),
        kid(man(2.5, 24.9, -0.4, 'cheer', { t: 0.8, top: '#2a7fc0', low: '#c8602c', skin: 1, wear: ['pelo', 'gorra'], x2: '#f0b429', in: 1 })), man(3.3, 25.4, -0.6, 'clap', { t: 0.9, top: '#8fc24a', low: '#5a4c40', skin: 2, in: 1 }), modern(1.45, 29.2, -0.5, 'greet', { top: '#f2ede0', low: '#d8743a', dots: '#ffe7c0', skin: 1, wear: ['afro'], x2: '#c8322a', in: 1 }),
        man(-3.3, 28.4, 0.6, 'greet', { top: '#f4f0e6', low: '#2b3a4c', skin: 3, in: 1 }), modern(-1.3, 28.8, 0.4, 'clap', { t: 0.2, top: '#c8452f', low: '#26323c', skin: 2, wear: ['mono'], in: 1 }),
        man(0, 35, 0, 'dance', { top: '#f4f0e6', low: '#26303a', skin: 1, turn: 1, in: 1 }), woman(0, 35, 0, 'dance', { top: '#d8322a', low: '#d8322a', skin: 4, wear: ['afro'], turn: -1, in: 1 }), woman(1.9, 34.6, -0.4, 'clap', { t: 0.5, top: '#8a6ab0', low: '#8a6ab0', dots: '#efe4ff', skin: 1, hair: '#d4d0c8', wear: ['mono'], in: 1 }), kid(woman(-1.9, 34.8, 0.4, 'cheer', { t: 1.4, top: '#e2527a', low: '#e2527a', skin: 0, wear: ['trenzas'], x2: '#ffe27a', in: 1 })),
        ...flies(0, 16, 2.6, 4, ['#f0b429', '#f6f0dc', '#e06a3a']),
      ], air: [[1, 90, [-1.6, 0.3, -33], [1.6, 4.4, 1], [1, 0.95, 0.75], 0.9], [0, 22, [-2.6, 0, -36], [2.6, 4.6, 0], [0.92, 0.62, 0.12], 1], [0, 22, [-2.6, 0, -36], [2.6, 4.6, 0], [0.85, 0.28, 0.12], 1], [0, 18, [-2.6, 0, -36], [2.6, 4.6, 0], [0.2, 0.5, 0.3], 1]] },
    },
    hoy: {
      cast: () => [
        kid(man(1.35, 17.2, -0.5, 'greet', { top: '#e2527a', low: '#2b3a4c', skin: 1, wear: ['pelo', 'gorra'], x2: '#2a7fc0', say: 'juega' })),
        man(3.6, 14.2, E0, 'lean', { top: '#2f7f8a', low: '#26303a', skin: 2, say: 'vista' }), modern(3.55, 15.1, E0 - 0.3, 'lean', { t: 1, top: '#f0b429', low: '#31425c', skin: 3, wear: ['afro'], x2: '#fff' }),
        woman(-2.5, 27.35, -0.5, 'sit', { seat: 0.43, top: '#8a6ab0', low: '#8a6ab0', dots: '#efe4ff', skin: 1, hair: '#d4d0c8', wear: ['mono'], say: 'abuela' }),
        man(1.45, 30.7, 0, 'dance', { top: '#f4f0e6', low: '#26303a', skin: 1, turn: 1, say: 'baile', snd: 'v-guitarra' }), woman(1.45, 30.7, 0, 'dance', { top: '#d8322a', low: '#d8322a', skin: 4, wear: ['afro'], turn: -1 }),
        man(3.45, 28.6, O0 + 0.3, 'guitar', { hold: ['guitarra'], top: '#c8a24a', low: '#33404a', skin: 3, wear: ['pelo', 'sombrero'], x2: '#efe3c8', stand: 1 }),
        man(-2.6, 37.7, 2.2, 'lean', { top: '#5fa8c8', low: '#39506b', skin: 0 }), kid(woman(-1.95, 37.3, 1.9, 'cheer', { top: '#f2c21a', low: '#c8602c', skin: 1, wear: ['trenzas'], x2: '#fff' })),
        N({ m: 'gato', act: 'cat', x: -4.42, s: 20.9, y: 1.03, yaw: E0 - 0.5, top: '#3f3a38', low: '#f2ede4', r: 0.35, say: 'gato', snd: 'v-gato' }), dog({ top: '#e0c79a', low: '#fbf5e8' }),
        ...gulls(0, 26, 7, 4, 6, { k: 0.6, top: '#17131a', low: '#17131a', x2: '#17131a', hair: '#17131a', bat: 1, v: 2.4 }), ...flies(-3.3, 28.4, 1.7, 2, ['#cfc3a4'], { k: 0.8, rad: 0.3, v: 2 }),
      ],
      air: [[1, 24, [-4, 0.2, -38], [4, 3, -2], [1, 0.8, 0.55], 0.3]], plane: true,
    },
  };

  // ---------- drawing: a body bent by its bones ----------
  const V = (HEAD) => HEAD + `
layout(location=0) in vec3 p; layout(location=1) in uvec2 ab; layout(location=2) in vec3 n; layout(location=3) in float w; layout(location=4) in vec4 c; layout(location=5) in uvec2 sm;
uniform mat4 uVP, uB[18]; uniform float uP, uFlatY; uniform vec3 uCast; out vec3 vP, vN, vC, vR; out float vA; flat out uvec2 vS;
void main() { vec4 q = vec4(p / uP, 1); mat4 a = uB[ab.x], b = uB[ab.y]; vec3 w3 = (a * q * w + b * q * (1. - w)).xyz; vN = mat3(a) * n * w + mat3(b) * n * (1. - w); vR = q.xyz; vC = c.rgb; vA = c.a; vS = sm;
  if (uCast.y > 0.) w3 -= uCast * ((w3.y - uFlatY) / uCast.y); vP = w3; gl_Position = uVP * vec4(w3, 1); }`;
  const F = (HEAD, LIGHT, SHADE) => HEAD + 'precision mediump sampler2DArray;\n' + LIGHT + SHADE + `
in vec3 vC, vR; uniform sampler2DArray uTela; in float vA; flat in uvec2 vS; out vec4 o; uniform vec3 uPal[6], uNearP, uNearC, uDots, uCast, uDawnC, uDawnD; uniform float uAlpha, uRough[9], uShine[9], uSoft[9];
float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0, 1); return mix(mix(mix(h3(i), h3(i + e.yxx), f.x), mix(h3(i + e.xyx), h3(i + e.yyx), f.x), f.y), mix(mix(h3(i + e.xxy), h3(i + e.yxy), f.x), mix(h3(i + e.xyy), h3(i + 1.), f.x), f.y), f.z); }
void main() {
  if (uCast.y > 0.) { o = vec4(0, 0, 0, uAlpha); return; }
  int m = int(vS.y); vec3 n = normalize(vN), c = lin(vC) * uPal[int(vS.x)], v = normalize(uEye - vP); float near = 1. - smoothstep(4., 9., distance(uEye, vP));
  if (vS.x == 3u && uDots.r > 0.) { vec3 g = vR * 15.; vec2 a = vec2(atan(vR.x, vR.z) * 5., vR.y * 15.); vec2 i = floor(a), f = fract(a) - .5 - (vec2(h3(vec3(i, 1)), h3(vec3(i, 2))) - .5) * .5; c = mix(c, uDots, smoothstep(.24, .18, length(f)) * .9); }
  // scanned stuffs (scripts/camino/telas.py): weave and creases, pores, curls, straw; laid round the body, on arms and shoulders from the side
  vec2 at = abs(vR.x) > .21 && m != 2 ? vec2(vR.z, vR.y) : vec2(atan(vR.x, vR.z) * .16, vR.y); if (abs(n.y) > .75 && m != 1 && m != 3) at = vR.xz; float t = .5, rough = uRough[m];
  if (m == 1 || m == 3) { float w = texture(uTela, vec3(at * 5.5, 0)).r, k = texture(uTela, vec3(at * 1.35 + vec2(vC.r * 3., 0), 2)).r, h = texture(uTela, vec3(at.x * 1.6, at.y * .25, 5)).r; bool low = vS.x == 3u; float f = low ? mix(k, h, .45) : k; n = bump(n, vP, (f - .5) * (low ? .026 : .022) + (w - .5) * .0009 * near, 1.); c *= mix(.66, 1.10, smoothstep(.05, .75, f)) * mix(1., .80 + .40 * w, near); c = mix(c, vec3(dot(c, vec3(.3, .6, .1))), .22); }
  else if (vS.x == 4u) { float k = texture(uTela, vec3(at * 7., 3)).r, k2 = texture(uTela, vec3(at * 17. + .3, 3)).r; n = bump(n, vP, k * .010 + k2 * .004, 1.); c *= mix(.35, 1.25, k * .6 + k2 * .4); rough = .30; }
  else if (m == 4) { t = texture(uTela, vec3(at * 4., 4)).r; n = bump(n, vP, t * .0030 * near, 1.); c *= mix(.55, 1.15, t); }
  else if (vS.x == 1u) { t = texture(uTela, vec3(at * 6., 1)).r; n = bump(n, vP, t * .0008 * near, 1.); c *= mix(.86, 1.08, t) * (.92 + .16 * n3(vR * 9.)); }
  else { t = m == 2 ? n3(vR * vec3(120, 160, 60)) : n3(vR * 38.); c *= mix(1., .80 + .40 * t, .35 + .65 * near); if (m == 2) n = bump(n, vP, t * .004 * near, 1.); }
  vec3 r = lit(c, n, vA, uSoft[m], rough, uShine[m]), l = uNearP - vP; float d = dot(l, l); l *= inversesqrt(max(d, 1e-4)); r += c * uNearC / (.35 + d) * max(0., (dot(n, l) + .35) / 1.35) * vA;
  if (vS.x == 1u) r += c * vec3(1.1, .28, .14) * (uSun * .22 * smoothstep(-.35, .1, dot(n, uSunDir)) * smoothstep(.45, .05, dot(n, uSunDir)) + uSky * .05) * vA;     // light goes a little way into skin
  r += c * uDawnC * max(0., dot(n, uDawnD) * .55 + .45) * vA * .8; r += (c + .03) * uSky * pow(1. - max(0., dot(n, v)), 3.) * (m == 1 || m == 2 || m == 3 ? .55 : .2) * vA;
  o = vec4(film(fog(r, vP)), 1);
}`;
  // the air: petals, dust in the light, fireflies, smoke; nothing but a number per piece
  const AV = (HEAD) => HEAD + `
uniform mat4 uVP; uniform vec3 uLo, uHi, uRight, uUp, uEye; uniform float uTime, uGo; uniform int uKind; out vec2 vG; out float vA; out vec3 vP; flat out float vI;
float h(float n) { return fract(sin(n * 12.9898 + 3.3) * 43758.5453); }
void main() { float i = float(gl_InstanceID); vec2 g = vec2(gl_VertexID & 1, gl_VertexID >> 1); vG = g * 2. - 1.; vI = h(i * 7.7); vec3 r = vec3(h(i), h(i + 31.), h(i + 57.)), S = uHi - uLo; float t = uTime * uGo; vec3 p; float z = .012; vA = 1.;
  if (uKind == 0) { float f = fract(r.y - t * (.06 + .05 * vI)); p = uLo + S * vec3(r.x, f, r.z) + vec3(sin(t * 1.3 + i) * .35, 0, cos(t * .9 + i * 2.) * .3); z = .028; float a = t * (1.2 + vI * 2.) + i; vec2 q = vG; vG = q; q = vec2(q.x * cos(a) - q.y * sin(a) * .5, q.x * sin(a) + q.y * cos(a) * (.4 + .6 * abs(sin(a * .7)))); vP = p + (uRight * q.x + uUp * q.y) * z; gl_Position = uVP * vec4(vP, 1); return; }
  if (uKind == 1) { p = uLo + S * fract(r + vec3(t * .004 * (vI - .5), t * .006 * (r.x - .3), t * .003)) + .12 * sin(t * .3 + r * 20.); z = .0045 + .004 * vI; vA = (.35 + .65 * sin(t * (.4 + vI) + i)); }
  if (uKind == 2) { p = uLo + S * r + vec3(sin(t * .5 + i) * .7, sin(t * .8 + i * 3.) * .25, cos(t * .4 + i * 2.) * .7); z = .055; vA = pow(max(0., sin(t * (.7 + .5 * vI) + i * 5.)), 3.); }
  if (uKind == 3) { float f = fract(r.y + t * .07); vec3 m = mix(uLo, uHi, .5); p = vec3(m.x + sin(f * 5. + i) * .12 * f + f * f * .9, uLo.y + S.y * f, m.z + cos(f * 4. + i * 2.) * .15 * f); z = .12 + .65 * f; vA = smoothstep(0., .12, f) * (1. - f) * (1. - f); }
  vP = p + (uRight * vG.x + uUp * vG.y) * z; gl_Position = uVP * vec4(vP, 1); }`;
  const AF = (HEAD, LIGHT) => HEAD + LIGHT + `
in vec2 vG; in float vA; in vec3 vP; flat in float vI; out vec4 o; uniform vec3 uCol, uRight; uniform float uGive; uniform int uKind;
void main() { float r = length(vG); if (uKind == 0) { if (r * (1. + .5 * vG.y) > .95) discard; o = vec4(film(fog(uCol * (.7 + .6 * vI) * (uSky * .8 + uSun * .5), vP)), 1); return; } float a = max(0., 1. - r) * vA * uGive; if (uKind == 3) { o = vec4(film(uCol * (uSky + uSun * .3) * .8), a * .32); return; } if (uKind == 1) o = vec4(film(uCol * (uSky * .6 + uSun * .6)), a * .5); else o = vec4(uCol * (pow(a, 2.) + smoothstep(.75, 1., a) * 1.5), 1); }`;

  window.CaminoVida = (E, ab, SHADE, telas) => {
    const gl = E.gl, M = E.M, h = E.open(ab), Q = E.prog(V(E.HEAD), F(E.HEAD, E.LIGHT, SHADE)), A = E.prog(AV(E.HEAD), AF(E.HEAD, E.LIGHT)), nov = gl.createVertexArray(), va = gl.createVertexArray(), st = h.stride;
    gl.bindVertexArray(va); E.buf(h.bufs[0]); E.attr(0, 3, gl.SHORT, false, st, 0); gl.enableVertexAttribArray(1); gl.vertexAttribIPointer(1, 2, gl.UNSIGNED_BYTE, st, 6); E.attr(2, 3, gl.BYTE, true, st, 8); E.attr(3, 1, gl.UNSIGNED_BYTE, true, st, 11); E.attr(4, 4, gl.UNSIGNED_BYTE, true, st, 12); gl.enableVertexAttribArray(5); gl.vertexAttribIPointer(5, 2, gl.UNSIGNED_BYTE, st, 16); E.buf(h.bufs[1], gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null);
    // every body's first corner stands in the file; its faces count from there, so the pointers move with it
    const own = {}; for (const n in h.models) { const m = h.models[n], v = gl.createVertexArray(), o = m.v * st; gl.bindVertexArray(v); own[n] = v; const b = own.buf || (own.buf = E.buf(h.bufs[0])), x = own.ix || (own.ix = E.buf(h.bufs[1], gl.ELEMENT_ARRAY_BUFFER)); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, x);
      E.attr(0, 3, gl.SHORT, false, st, o); gl.enableVertexAttribArray(1); gl.vertexAttribIPointer(1, 2, gl.UNSIGNED_BYTE, st, o + 6); E.attr(2, 3, gl.BYTE, true, st, o + 8); E.attr(3, 1, gl.UNSIGNED_BYTE, true, st, o + 11); E.attr(4, 4, gl.UNSIGNED_BYTE, true, st, o + 12); gl.enableVertexAttribArray(5); gl.vertexAttribIPointer(5, 2, gl.UNSIGNED_BYTE, st, o + 16); m.ix = {}; m.bones.forEach((q, i) => { m.ix[q[0]] = i; }); }
    gl.bindVertexArray(null); gl.deleteVertexArray(va);
    const tela = gl.createTexture(), stuff = () => { gl.activeTexture(gl.TEXTURE0 + 14); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tela); gl.activeTexture(gl.TEXTURE0); }; stuff(); gl.activeTexture(gl.TEXTURE0 + 14); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.R8, 512, 512, 6, 0, gl.RED, gl.UNSIGNED_BYTE, telas); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.activeTexture(gl.TEXTURE0);
    const tables = { uTela: 14, uRough: new Float32Array([.36, .12, .34, .12, .30, .74, .80, .42, .3]), uShine: new Float32Array([.22, .04, .16, .05, .14, .6, .8, .2, .2]), uSoft: new Float32Array([.35, .4, .3, .45, .2, .1, .05, .1, .4]) };
    const R = new Float32Array(16);
    // the bones of a body: each turns about its joint, and carries the next ones
    const bend = (m, pose, root, B, headK) => { m.bones.forEach((q, i) => {
      const P = q[2] < 0 ? root : B.subarray(q[2] * 16, q[2] * 16 + 16), a = pose[q[0]], o = q[1], O = B.subarray(i * 16, i * 16 + 16), k = q[0] === 'head' ? headK || 1 : 1; if (!a && k === 1 && !/^arm[LR]$/.test(q[0])) { O.set(P); return; }
      const [x, y, z0] = a || [0, 0, 0], z = z0 + (q[0] === 'armL' ? -OUT : q[0] === 'armR' ? OUT : 0), cx = cos(x), sx = sin(x), cy = cos(y), sy = sin(y), cz = cos(z), sz = sin(z);   // ry · rx · rz
      R[0] = (cy * cz + sy * sx * sz) * k; R[1] = cx * sz * k; R[2] = (-sy * cz + cy * sx * sz) * k; R[4] = (-cy * sz + sy * sx * cz) * k; R[5] = cx * cz * k; R[6] = (sy * sz + cy * sx * cz) * k; R[8] = sy * cx * k; R[9] = -sx * k; R[10] = cy * cx * k;
      if (q[0] === 'foreL' || q[0] === 'foreR') {   // the arms are sculpted OUT from the body: the elbow bends in the arm's own frame
        const g = q[0] === 'foreL' ? OUT : -OUT, c = cos(g), d = sin(g); for (let j = 0; j < 12; j += 4) { const u = R[j], v = R[j + 1]; R[j] = c * u - d * v; R[j + 1] = d * u + c * v; } for (let r = 0; r < 3; r++) { const u = R[r], v = R[4 + r]; R[r] = u * c - v * d; R[4 + r] = u * d + v * c; } }
      const tx = o[0] - R[0] * o[0] - R[4] * o[1] - R[8] * o[2], ty = o[1] - R[1] * o[0] - R[5] * o[1] - R[9] * o[2], tz = o[2] - R[2] * o[0] - R[6] * o[1] - R[10] * o[2];
      for (let r = 0; r < 4; r++) { const p0 = P[r], p1 = P[4 + r], p2 = P[8 + r]; O[r] = p0 * R[0] + p1 * R[1] + p2 * R[2]; O[4 + r] = p0 * R[4] + p1 * R[5] + p2 * R[6]; O[8 + r] = p0 * R[8] + p1 * R[9] + p2 * R[10]; O[12 + r] = p0 * tx + p1 * ty + p2 * tz + P[12 + r]; }
    }); };
    let cast = [], era = null, scene = null, T = 0, hiAt = -9, talk = null;

    // ---------- how they move ----------
    const WALK = (a, p, ph, amp, load) => {
      const c = cos(ph), sn = sin(ph); p.legL = [-sn * amp, 0, 0]; p.legR = [sn * amp, 0, 0]; p.shinL = [0.08 + amp * 1.7 * Math.pow(Math.max(0, c), 1.4), 0, 0]; p.shinR = [0.08 + amp * 1.7 * Math.pow(Math.max(0, -c), 1.4), 0, 0]; p.footL = [-(p.legL[0] + p.shinL[0]) * 0.6, 0, 0]; p.footR = [-(p.legR[0] + p.shinR[0]) * 0.6, 0, 0];
      p.hip = [0.03, sn * 0.10, c * 0.025]; p.chest = [0.02, -sn * 0.17, -c * 0.03]; p.head = [0, sn * 0.07, 0]; a.dy = (Math.abs(c) - 1) * 0.022 * amp / 0.42; if (!load) { p.armL = [sn * amp * 0.9, 0, 0.06]; p.armR = [-sn * amp * 0.9, 0, -0.06]; p.foreL = [-0.28 - 0.2 * Math.max(0, -sn), 0, 0]; p.foreR = [-0.28 - 0.2 * Math.max(0, sn), 0, 0]; }
    };
    const breathe = (a, p, t) => { const b = sin(t * 1.5); p.chest = [0.012 * b, 0.05 * sin(t * 0.37), 0.02 * sin(t * 0.29)]; p.hip = [0, 0, 0.025 * sin(t * 0.33)]; p.armL = [0.03 * b, 0, 0.07 + 0.02 * b]; p.armR = [-0.02, 0, -0.07 - 0.02 * b]; p.foreL = [-0.18, 0, 0]; p.foreR = [-0.22, 0, 0]; p.head = [0.03 * sin(t * 0.5), 0.35 * sin(t * 0.23 + a.seed) * sm(0.2, 0.6, sin(t * 0.17 + a.seed)), 0]; };
    const seated = (a, p) => { const g = a.floor; a.dy = a.seat - 0.80 * a.k; p.legL = [g ? -1.52 : -1.5, 0, 0.09]; p.legR = [g ? -1.52 : -1.5, 0, -0.09]; p.shinL = p.shinR = [g ? 0.06 : 1.45, 0, 0]; p.armL = [-0.22, 0, 0.12]; p.armR = [-0.22, 0, -0.12]; p.foreL = [-0.78, 0, -0.32]; p.foreR = [-0.78, 0, 0.32]; };
    const beat = (a, t, period) => { const n = Math.floor(t / period); if (a.beat !== n) { const first = a.beat === undefined; a.beat = n; return !first; } return false; };
    const DO = {
      walk(a, p, t, c) { stroll(a, p, c); if (a.arm) { p.armR = [-0.35, 0, -0.12]; p.foreR = [-0.5, 0, 0]; } if (a.carry) { p.armL = [-2.75, 0, 0.42]; p.foreL = [-0.35, 0, -0.55]; p.head = [0, 0, 0]; } if (a.load) { p.chest = [0.24, 0, 0]; p.armL = [-2.5, 0, 0.55]; p.armR = [-2.5, 0, -0.55]; p.foreL = [-1.2, 0, -0.4]; p.foreR = [-1.2, 0, 0.4]; p.head = [-0.2, 0, 0]; } if (a.hold && a.hold[0] === 'libro') { p.armL = [-0.25, 0, 0.05]; p.foreL = [-1.35, 0, -0.5]; } },
      run(a, p, t, c) { stroll(a, p, c, 0.85); p.chest = [0.16, p.chest[1], 0]; p.foreL = [-1.3, 0, 0]; p.foreR = [-1.3, 0, 0]; a.dy = Math.abs(sin(a.ph)) * 0.07; },
      talk(a, p, t) { breathe(a, p, t); const g = sm(0, 0.5, sin(t * 0.7 + a.seed * 9)); p.armR = [-0.55 * g + 0.1 * sin(t * 3.1) * g, 0, -0.12 - 0.12 * g]; p.foreR = [-0.25 - 1.15 * g + 0.25 * sin(t * 4.3) * g, 0, 0.2 * g]; p.head = [0.05 * sin(t * 2.3) * g, 0.12 * sin(t * 0.6), 0.05 * sin(t * 0.9)]; if (a.hold) { p.armL = [-0.35, 0, 0.05]; p.foreL = [-1.35, 0, -0.55]; p.head[0] += 0.22 * (1 - g); } },
      greet(a, p, t) { breathe(a, p, t); if (a.hold) { p.armL = [-0.3, 0, 0.05]; p.foreL = [-1.3, 0, -0.5]; } },
      proud(a, p, t) { breathe(a, p, t); p.armR = [-0.55, 0, 0.1]; p.foreR = [-1.75, 0.5, 0.75]; p.head = [-0.26, 0, 0]; },
      window(a, p, t) { breathe(a, p, t); p.armL = [-0.75, 0, 0.12]; p.foreL = [-0.55, 0, 0]; p.head = [0.12 + 0.05 * sin(t * 0.3), 0.12 * sin(t * 0.21), 0]; },
      lean(a, p, t) { breathe(a, p, t); p.chest = [0.34, 0, 0]; p.armL = [-0.95, 0, 0.12]; p.armR = [-0.95, 0, -0.12]; p.foreL = [-0.45, 0, -0.3]; p.foreR = [-0.45, 0, 0.3]; p.legR = [0.22, 0, 0]; p.shinR = [0.25, 0, 0]; p.head = [-0.22, 0.25 * sin(t * 0.35 + a.seed * 4), 0]; },
      sit(a, p, t) { breathe(a, p, t); seated(a, p); if (a.chair) { p.armL = [-0.42, 0, 0.22]; p.armR = [-0.42, 0, -0.22]; } if (a.hold) { p.foreL = [-1.35, 0, -0.35]; p.head = [0.34, 0, 0]; } },
      rock(a, p, t) { breathe(a, p, t); seated(a, p); const r = sin(t * 1.9) * 0.09; a.tilt = r; p.legL[0] -= r; p.legR[0] -= r; if (beat(a, t, PI / 1.9)) a.ding = 0.5; },
      row(a, p, t) { seated(Object.assign(a, { seat: 0.05, floor: 0 }), p); const r = sin(t * 1.4); p.chest = [0.18 + 0.3 * r, 0, 0]; p.armL = [-1.0 - 0.35 * r, 0, 0.2]; p.armR = [-1.0 - 0.35 * r, 0, -0.2]; p.foreL = p.foreR = [-0.6 + 0.4 * r, 0, 0]; },
      fish(a, p, t) { breathe(a, p, t); seated(a, p); p.armR = [-0.85 + 0.04 * sin(t), 0, 0]; p.foreR = [-0.5, 0, 0.1]; p.chest = [0.12, 0, 0]; },
      hoe(a, p, t) { const u = (t / 1.5) % 1, r = u < 0.55 ? sm(0, 0.55, u) : 1 - sm(0.55, 0.72, u); breathe(a, p, t); p.chest = [0.62 - 0.44 * r, 0.12, 0]; p.hip = [0.10, 0, 0]; p.armR = [-0.62 - 1.35 * r, 0.1, 0.05]; p.foreR = [-0.32 - 0.5 * r, 0, 0.12]; p.armL = [-0.85 - 1.3 * r, 0, -0.42]; p.foreL = [-0.5 - 0.4 * r, 0, -0.25]; p.legL = [-0.42, 0, 0.04]; p.shinL = [0.35, 0, 0]; p.legR = [0.22, 0, -0.04]; p.shinR = [0.18, 0, 0]; p.head = [0.12, 0, 0]; if (beat(a, t + 1.5 * 0.30, 1.5)) a.ding = 1; },
      hammer(a, p, t) { const rest = sin(t * 0.55 + a.seed) > 0.55, u = (t / 0.62) % 1, r = rest ? 0.2 : u < 0.6 ? sm(0, 0.6, u) : 1 - sm(0.6, 0.8, u); breathe(a, p, t); p.chest = [0.34, 0, 0]; p.armR = [-0.5 - 0.45 * r, 0, -0.05]; p.foreR = [-0.45 - 1.15 * r, 0, 0]; p.armL = [-0.75, 0, 0]; p.foreL = [-0.35, 0, -0.2]; p.head = [0.28, 0, 0]; if (beat(a, t + 0.62 * 0.25, 0.62) && !rest) a.ding = 0.8; },
      mason(a, p, t) { const u = sin(t * 1.3), l = sm(-0.2, 0.6, sin(t * 0.32)); breathe(a, p, t); p.chest = [0.22 + 0.22 * l, 0.25 * u, 0]; p.armR = [-1.05, 0, -0.1 - 0.35 * u]; p.foreR = [-0.35 - 0.15 * u, 0, 0.1]; p.armL = [-0.95, 0, 0.18]; p.foreL = [-0.7, 0, -0.3]; p.head = [0.22, 0.12 * u, 0]; if (beat(a, t, 2 * PI / 1.3)) a.ding = 0.7; },
      stamp(a, p, t) { const u = (t / 2.6) % 1, r = u < 0.25 ? sm(0, 0.25, u) : 1 - sm(0.25, 0.33, u); breathe(a, p, t); p.chest = [0.16, 0, 0]; p.armR = [-0.6 - 0.35 * r, 0, 0]; p.foreR = [-0.75 - 0.5 * r, 0, 0.1]; p.armL = [-0.6, 0, 0.05]; p.foreL = [-0.75, 0, -0.25]; p.head = [0.32, 0, 0]; if (beat(a, t - 2.6 * 0.33, 2.6)) a.ding = 0.6; },
      sweep(a, p, t) { const u = sin(t * 2.3); breathe(a, p, t); p.chest = [0.26, 0.28 * u, 0]; p.armR = [-0.5, 0, 0.1 + 0.18 * u]; p.foreR = [-0.35, 0, 0.1]; p.armL = [-0.95, 0, -0.35 + 0.15 * u]; p.foreL = [-1.15, 0, -0.3]; p.head = [0.24, 0, 0]; a.dx = 0.12 * sin(t * 0.4); if (beat(a, t, 2 * PI / 2.3)) a.ding = 0.6; },
      guitar(a, p, t) { breathe(a, p, t); if (!a.stand) seated(a, p); const u = sin(t * 8.4); p.armL = [-0.55, 0, 0.12]; p.foreL = [-1.1, 0, -0.85]; p.armR = [-0.55, 0, -0.62]; p.foreR = [-1.35 + 0.10 * u, 0, 0.9 + 0.2 * u]; p.chest = [0.08, 0, 0.05 * sin(t * 2.1)]; p.head = [0.18, 0.2, 0.08 * sin(t * 2.1)]; if (beat(a, t, 9)) a.ding = 0.8; },
      clap(a, p, t) { breathe(a, p, t); const u = Math.abs(sin(t * 4.2)); p.armL = [-0.85, 0, 0.16]; p.armR = [-0.85, 0, -0.16]; p.foreL = [-0.95, 0, -0.42 - 0.35 * (1 - u)]; p.foreR = [-0.95, 0, 0.42 + 0.35 * (1 - u)]; p.hip = [0, 0, 0.05 * sin(t * 4.2)]; p.head = [0, 0, 0.07 * sin(t * 4.2)]; },
      cheer(a, p, t) { breathe(a, p, t); const u = Math.abs(sin(t * 3.4)) * sm(0, 0.4, sin(t * 0.6)); a.dy = 0.13 * u; p.armL = [-2.6 * u - 0.2, 0, 0.3]; p.armR = [-2.6 * u - 0.2, 0, -0.3]; p.head = [-0.35, 0, 0]; },
      kite(a, p, t) { breathe(a, p, t); p.armR = [-1.75 + 0.18 * sin(t * 1.4), 0, -0.08]; p.foreR = [-0.45 - 0.2 * sin(t * 2.2), 0, 0]; p.armL = [-1.35, 0, -0.1]; p.foreL = [-0.75, 0, -0.2]; p.head = [-0.5, 0.1 * sin(t * 0.5), 0]; p.chest = [-0.1, 0, 0]; },
      rope(a, p, t) { const w = t * 6.4, u = Math.max(0, cos(w)); breathe(a, p, t); a.dy = 0.17 * Math.pow(u, 0.8) - 0.02; const k = 0.34 * (1 - u); p.legL = p.legR = [-k, 0, 0]; p.shinL = p.shinR = [k * 2, 0, 0]; p.footL = p.footR = [-k + 0.35 * u, 0, 0]; p.armL = [0.1, 0, 0.42]; p.armR = [0.1, 0, -0.42]; p.foreL = [-0.55 + 0.2 * cos(w), 0, 0.5]; p.foreR = [-0.55 + 0.2 * cos(w), 0, -0.5]; if (beat(a, w, 2 * PI)) a.ding = 0.35; },
      hop(a, p, t) { const n = Math.floor(t / 0.62), u = (t / 0.62) % 1, k = n % 12, i = k < 6 ? k : 11 - k, back = k >= 6; breathe(a, p, t); const from = back ? Math.min(5, i + 1) : Math.max(0, i - 1), go = sm(0.15, 0.8, u); a.s = 16.1 + 0.42 * mix(from, i, go); a.want = back ? 0 : PI; a.dy = 0.20 * sin(PI * clamp((u - 0.1) / 0.75, 0, 1)); p.legR = [-0.25, 0, 0]; p.shinR = [1.25, 0, 0]; p.legL = [-0.14, 0, 0]; p.shinL = [0.28, 0, 0]; p.armL = [0, 0, 0.9 + 0.2 * sin(t * 5)]; p.armR = [0, 0, -0.9 + 0.2 * sin(t * 5)]; },
      kick(a, p, t) { breathe(a, p, t); const b = scene.ball, mine = b && b.to === a.side ? 1 : 0, u = b ? b.u : 0, w = !mine && u < 0.28 ? 1 - u / 0.28 : 0, back = mine && u > 0.72 ? (u - 0.72) / 0.28 : 0; p.legR = [0.75 * back - 1.15 * w, 0, 0]; p.shinR = [0.9 * back + 0.1, 0, 0]; p.armL = [-0.6 * back + 0.5 * w, 0, 0.5 * (w + back) + 0.12]; p.armR = [0.4 * back - 0.4 * w, 0, -0.5 * (w + back) - 0.12]; p.chest = [0.1 * back - 0.12 * w, 0, 0]; if (!w && !back) { a.dy = 0.03 * Math.abs(sin(t * 5)); p.legL = [-0.15, 0, 0.12]; p.shinL = [0.3, 0, 0]; p.legR = [-0.15, 0, -0.12]; p.shinR = [0.3, 0, 0]; } },
      domino(a, p, t) { breathe(a, p, t); seated(a, p); const u = (t / 6.8 + a.i * 0.25) % 1, r = u < 0.10 ? sm(0, 0.10, u) : u < 0.14 ? 1 - sm(0.10, 0.14, u) : 0; p.chest = [0.14 + 0.1 * (u < 0.2 ? 1 : 0) * sm(0, 0.05, u), 0, 0]; p.armR = [-0.75 - 1.25 * r, 0, -0.06]; p.foreR = [-0.72 - 0.6 * r, 0, 0.12]; p.head = [0.3 - 0.35 * r, 0.12 * sin(t * 0.8 + a.i), 0]; if (beat(a, t + a.i * 1.7 - 6.8 * 0.14, 6.8)) a.ding = 1; },
      dance(a, p, t) { const w = t * 4.2, sp = t * 0.55, c = a.turn; breathe(a, p, t); a.x = a.x0 + sin(sp + (c > 0 ? 0 : PI)) * 0.24; a.s = a.s0 - cos(sp + (c > 0 ? 0 : PI)) * 0.24; a.yaw = a.want = sp + (c > 0 ? PI : 0); const u = sin(w) * c; p.hip = [0, 0, 0.13 * u]; p.chest = [0.02, 0, -0.12 * u]; p.legL = [-0.12 - 0.2 * Math.max(0, u), 0, 0.03]; p.shinL = [0.2 + 0.4 * Math.max(0, u), 0, 0]; p.legR = [-0.12 - 0.2 * Math.max(0, -u), 0, -0.03]; p.shinR = [0.2 + 0.4 * Math.max(0, -u), 0, 0]; p.armR = c > 0 ? [-0.95, 0, -0.05] : [-1.25, 0, -0.75]; p.foreR = c > 0 ? [-0.7, 0, 0.5] : [-0.85, 0, 0.3]; p.armL = c > 0 ? [-1.25, 0, 0.75] : [-1.45, 0, 0.1]; p.foreL = c > 0 ? [-0.85, 0, -0.3] : [-0.5, 0, -0.4]; p.head = [0, 0.15, 0.04 * u]; if (c > 0 && beat(a, t, 9)) a.ding = 0.8; },
      // ---------- animals ----------
      dog(a, p, t, c) {
        const side = c.leo[0] > c.x + 0.15 ? -1 : 1, still = Math.abs(c.v) < 0.15; a.rest = still ? (a.rest || 0) + c.dt : 0; const far = a.rest > 5 ? 0.55 * sin(t * 0.35) : 0, tx = clamp(c.x + side * 1.28, -2, 2) + far * 0.4, ts = clamp(c.s + 4.3 + far, 0.8, c.end - 0.7), dx = tx - a.x, ds = ts - a.s, d = Math.hypot(dx, ds), sp = a.jump > 0 ? 0 : clamp((d - 0.16) * 2.4, 0, Math.abs(c.v) * 1.15 + 1.5);
        a.sp = mix(a.sp || 0, sp, Math.min(1, c.dt * 5)); if (d > 0.01) { a.x += dx / d * a.sp * c.dt; a.s += ds / d * a.sp * c.dt; } if (a.sp > 0.12) a.want = Math.atan2(dx, -ds); else a.want = Math.atan2(c.eye[0] - a.x, c.eye[2] + a.s) + 0.35 * side;
        a.ph = (a.ph || 0) + a.sp * c.dt * 2 * PI / 0.78; const g = Math.min(1, a.sp / 0.7), A2 = 0.26 + 0.12 * Math.min(1, a.sp / 2), leg = (n, m, f, q) => { const u = sin(a.ph + q), l = Math.max(0, cos(a.ph + q)); p[n] = [-u * A2 * g, 0, 0]; p[m] = [f * l * 0.75 * g, 0, 0]; }; leg('armL', 'foreL', 1, 0); leg('armR', 'foreR', 1, PI); leg('legL', 'shinL', 1, PI); leg('legR', 'shinR', 1, 0); p.footL = [-p.shinL[0] * 0.8, 0, 0]; p.footR = [-p.shinR[0] * 0.8, 0, 0];
        a.dy = 0.018 * Math.abs(sin(a.ph)) * g; const j = a.jump > 0 ? sin(PI * clamp(1 - (a.jump % 0.5) / 0.5, 0, 1)) : 0; a.dy += 0.16 * j; tailHead(a, p, t, g, j); },
      eat(a, p, t) { const u = sm(0.0, 0.35, sin(t * 0.45)) * (a.hi > 0 ? 0 : 1); p.neck = [1.05 * u, 0, 0]; p.head = [0.25 * u + 0.10 * sin(t * 9) * u, 0, 0]; p.armL = p.armR = [0.10 * u, 0, 0]; const q = 0.45 * sin(t * 11) * (0.35 + (a.hi > 0 ? 1 : 0.2)); p.tail = [0, q, 0]; p.tail2 = [0, q * 0.7, 0]; if (!u) p.head = [0, 0, 0.12 * sin(t)]; },
      cat(a, p, t) { const l = sm(0.55, 0.8, sin(t * 0.31 + a.seed)); p.tail2 = [0, 0.25 * sin(t * 1.4), 0]; p.tail3 = [0, 0.55 * sin(t * 1.4 - 0.7), 0]; p.armR = [-1.15 * l, 0, 0.35 * l]; p.head = [0.35 * l + 0.08 * sin(t * 6) * l, 0, -0.18 * l]; p.body = [0.012 * sin(t * 2.2), 0, 0]; },
      donkey(a, p, t) { const e = (q) => sm(0.8, 1, sin(t * 0.9 + q)); p.earL = [0.7 * e(0), 0, 0.2 * e(1)]; p.earR = [0.7 * e(2), 0, -0.2 * e(1)]; const d = sm(0.2, 0.7, sin(t * 0.21 + a.seed)) * (a.hi > 0 ? 0 : 1); p.neck = [0.62 * d, 0.12 * sin(t * 0.3), 0]; p.head = [0.22 * d + 0.03 * sin(t * 5) * d - (a.hi > 0 ? 0.35 : 0), 0, 0]; p.tail = [0.15, 0, 0.5 * sin(t * 2.1) * sm(0.2, 0.8, sin(t * 0.6))]; p.legL = [0.06, 0, 0]; p.shinL = [0.10, 0, 0]; p.body = [0.006 * sin(t * 1.6), 0, 0]; },
      hen(a, p, t, c) { const d = Math.hypot(a.x - c.x, a.s - c.s), scared = d < 1.9 || a.hi > 0, n = Math.floor(t / 2.2 + a.seed * 7); if (scared && !(a.flee > 0)) { a.flee = 1.5; a.ding = 0.6; const s2 = a.x >= c.x ? 1 : -1; a.go = [clamp(a.home[0] + s2 * 0.9, -3.4, 3.4), a.s + (rnd(n) - 0.2) * 2]; } else if (a.n !== n && !(a.flee > 0)) { a.n = n; a.go = [a.home[0] + (rnd(n + a.seed * 99) - 0.5) * 2.2, a.home[1] + (rnd(n * 3 + a.seed * 31) - 0.5) * 2.2]; a.pause = rnd(n * 7) > 0.45; }
        a.flee = Math.max(0, (a.flee || 0) - c.dt); trot(a, c, a.flee > 0 ? 2.3 : a.pause ? 0 : 0.42, a.flee > 0 ? 6 : 3); const g = Math.min(1, a.sp / 0.3), w = a.ph * 24, f = a.flee > 0 ? 1 : 0; p.legL = [-sin(w) * 0.6 * g, 0, 0]; p.legR = [sin(w) * 0.6 * g, 0, 0]; const peck = !f && a.pause ? sm(0.1, 0.5, sin(t * 1.7 + a.seed * 20)) : 0; p.body = [0.55 * peck, 0, 0.04 * sin(w) * g]; p.neck = [0.95 * peck + 0.18 * sin(w * 2) * g, 0, 0]; p.head = [0.2 * peck + 0.25 * Math.max(0, sin(t * 14)) * peck, peck ? 0 : 0.7 * Math.sign(sin(t * 1.3 + a.seed * 9)) * (1 - g), 0]; p.legL[0] -= 0.55 * peck; p.legR[0] -= 0.55 * peck; const fl = f * (0.9 + 0.7 * sin(t * 38)); p.wingL = [0, 0, fl]; p.wingR = [0, 0, -fl]; a.dy = f * 0.10 * Math.abs(sin(t * 9)); },
      cock(a, p, t, c) { const u = (t / 11 + a.seed) % 1, k = a.hi > 0 ? 1 : sm(0, 0.03, u) * (1 - sm(0.13, 0.16, u)); if (beat(a, t + a.seed * 11, 11) && Math.hypot(a.x - c.x, a.s - c.s) < 16) a.ding = 1; p.body = [-0.42 * k, 0, 0]; p.legL = [0.42 * k, 0, 0]; p.legR = [0.42 * k, 0, 0]; p.neck = [-0.35 * k + 0.05 * sin(t * 2), 0, 0]; p.head = [-0.3 * k + 0.06 * sin(t * 40) * k, (1 - k) * 0.6 * Math.sign(sin(t * 1.1)), 0]; const fl = 0.5 * k * (0.5 + 0.5 * sin(t * 30)); p.wingL = [0, 0, fl]; p.wingR = [0, 0, -fl]; p.tail = [0.12 * sin(t * 1.3), 0, 0]; },
      chick(a, p, t, c) { const h2 = scene.hen, o = h2 || { x: a.home[0], s: a.home[1] }, an = a.i * 1.05 + 0.4 * sin(t * 0.7 + a.i), r2 = 0.30 + 0.10 * (a.i % 3); a.go = [o.x + sin(an) * r2, o.s + cos(an) * r2]; trot(a, c, 1.7, 7); const g = Math.min(1, a.sp / 0.3), w = a.ph * 60; p.legL = [-sin(w) * 0.7 * g, 0, 0]; p.legR = [sin(w) * 0.7 * g, 0, 0]; const k = sm(0.3, 0.8, sin(t * 2.6 + a.i * 2)) * (1 - g); p.body = [0.6 * k, 0, 0]; p.head = [0.4 * k, 0, 0]; },
      bird(a, p, t, c) {
        const d = Math.hypot(a.x - c.x, a.s - c.s), up = a.rise !== undefined ? c.s > a.rise : d < 2.5 || a.hi > 0; if (!a.fly && up) { a.fly = 0.001 + rnd(a.i) * 0.25; if (a.i === 0) a.ding = 1; a.out = [a.x >= c.x ? 1 : -1, rnd(a.i + 3)]; a.hi = 0; }
        if (a.fly) { a.fly += c.dt; const f = a.fly - 0.25, u = Math.max(0, f); a.body = 'vuela'; a.off = [a.out[0] * (u * 1.6 + u * u * 0.9), 0.16 * Math.min(1, u * 4) + u * 1.9 + u * u * 0.25, -(u * (0.9 + a.out[1] * 1.6))]; a.want = Math.atan2(a.out[0] * (1.6 + 1.8 * u), -(0.9 + a.out[1] * 1.6)); const w = sin(t * 34 + a.i) * (u < 1.6 ? 1.0 : 0.6); p.wingL = [0, 0, w]; p.wingR = [0, 0, -w]; const w2 = sin(t * 34 + a.i - 0.9) * 0.6; p.tipL = [0, 0, w2]; p.tipR = [0, 0, -w2]; p.body = [-0.35, 0, 0]; if (u > 6) { a.gone = true; if (a.rise === undefined && d > 9) { a.fly = 0; a.gone = false; a.off = null; a.body = null; } } return; }
        const n = Math.floor(t * 0.8 + a.seed * 9); if (a.n !== n) { a.n = n; a.want = rnd(n + a.i * 7) * 6; a.hop = 1; } a.hop = Math.max(0, (a.hop || 0) - c.dt * 4); a.dy = 0.03 * sin(PI * a.hop); const k = sm(0.1, 0.5, sin(t * 2.1 + a.i * 3)); p.body = [0.5 * k, 0, 0]; p.legs = [-0.5 * k, 0, 0]; p.head = [0.5 * k + 0.3 * Math.max(0, sin(t * 13 + a.i)) * k, (1 - k) * 0.6 * Math.sign(sin(t * 1.7 + a.i)), 0]; },
      glide(a, p, t) { const w = (a.v || 0.42) * (1 + 0.2 * rnd(a.i)) * (a.i % 2 ? 1 : -1), q = t * w + a.i * 1.9, along = a.to ? a.s + (a.to - a.s) * (0.5 + 0.5 * sin(t * 0.09 + a.i)) : a.s; a.off = [sin(q) * a.rad, sin(t * 0.5 + a.i * 2) * 0.7 + (a.bat ? 0.5 * sin(t * 4.3 + a.i) : 0), -(along - a.s) + cos(q) * a.rad]; a.yaw = a.want = q + (w > 0 ? E0 : -E0); a.roll = w > 0 ? 0.35 : -0.35; const on = a.bat ? 1 : sm(0.1, 0.5, sin(t * 0.6 + a.i * 2)), f = sin(t * (a.bat ? 26 : 8.5) + a.i) * (a.bat ? 0.8 : 0.45) * on; p.wingL = [0, 0, 0.1 + f]; p.wingR = [0, 0, -0.1 - f]; const g = sin(t * (a.bat ? 26 : 8.5) + a.i - 0.9) * 0.4 * on - 0.12; p.tipL = [0, 0, g]; p.tipR = [0, 0, -g]; if (a.snd && a.i === 0 && beat(a, t, 13)) a.ding = 0.8; },
      flutter(a, p, t) { const v = a.v || 1, r = a.rad || 0.75, q = t * 0.55 * v + a.i * 2.4; a.off = [sin(q) * r + 0.12 * sin(t * 3.1 + a.i), 0.28 * sin(t * 0.9 * v + a.i) + 0.07 * sin(t * 7 + a.i), cos(q * 1.3) * r]; a.want = a.yaw = Math.atan2(cos(q), -1.3 * sin(q * 1.3)); const f = 0.35 + 1.05 * Math.abs(sin(t * 11 + a.i * 2)); p.wingL = [0, 0, f]; p.wingR = [0, 0, -f]; },
      gecko(a, p, t) { const n = Math.floor(t / 3.5), u = sm(0, 0.12, (t / 3.5) % 1), pt = (i) => [rnd(i) * 1.6 - 0.8, 1.75 + rnd(i + 40) * 0.9], A1 = pt(n), B1 = pt(n + 1); a.wall = [mix(A1[0], B1[0], u), mix(A1[1], B1[1], u), Math.atan2(B1[0] - A1[0], B1[1] - A1[1])]; const w = u > 0 && u < 1 ? sin(t * 26) : 0; p.tail = [0, 0.4 * w + 0.15 * sin(t), 0]; p.tail2 = [0, -0.5 * w, 0]; p.head = [0, -0.2 * w, 0]; },
      ball() {},
    };
    const tailHead = (a, p, t, g, j) => { const e = a.hi > 0 || j ? 1 : 0.55, q = 0.6 * e * sin(t * (9 + 5 * e)); p.tail = [0.12, q, 0]; p.tail2 = [0, q * 0.8, 0]; p.body = [0, 0.05 * q, 0]; p.neck = [-0.12 * (1 - g) + 0.05 * sin(a.ph * 2) * g - 0.3 * j, 0, 0]; p.head = [-0.1 * (1 - g), 0, 0.22 * sin(t * 0.5) * (1 - g)]; p.jaw = [0.22 + 0.10 * sin(t * 13), 0, 0]; };
    const trot = (a, c, v, turn) => { const dx = a.go[0] - a.x, ds = a.go[1] - a.s, d = Math.hypot(dx, ds), sp = d > 0.06 ? v * Math.min(1, d * 3) : 0; a.sp = mix(a.sp || 0, sp, Math.min(1, c.dt * 6)); if (d > 0.01) { a.x += dx / d * a.sp * c.dt; a.s += ds / d * a.sp * c.dt; } a.ph = (a.ph || 0) + a.sp * c.dt; if (a.sp > 0.05) a.want = Math.atan2(dx, -ds); a.turnK = turn; };
    // Nobody stops between the visitor and what they are looking at: walkers wait, or pass quickly
    const between = (x, s, c) => { if (!c.focus.length) return false; const dx = x - c.eye[0], ds = s - c.s, d = Math.hypot(dx, ds); if (d < 0.75) return true; const an = Math.atan2(dx, ds); return c.focus.some((q) => { const fx = q[0] - c.eye[0], fs = -q[2] - c.s; return d < Math.hypot(fx, fs) + 0.2 && Math.abs(wrap(an - Math.atan2(fx, fs))) < Math.atan(0.42 / d) + 0.07; }); };
    const stroll = (a, p, c, amp) => {
      const A1 = a.way[a.leg % 2], B1 = a.way[(a.leg + 1) % 2], L = Math.hypot(B1[0] - A1[0], B1[1] - A1[1]), at = (u) => [mix(A1[0], B1[0], u / L), mix(A1[1], B1[1], u / L)]; if (a.wait > 0) a.wait -= c.dt;
      const nx = at(Math.min(L, a.u + 0.35)), here = between(a.x, a.s, c), there = between(nx[0], nx[1], c), near = Math.hypot(nx[0] - c.x, nx[1] - c.s) < 0.8, v = a.wait > 0 || (there && !here) || (near && !here) || (a.hi > 0 && !here) ? 0 : a.v * (here ? 1.7 : 1);
      a.sp = mix(a.sp || 0, v, Math.min(1, c.dt * 5)); a.u += a.sp * c.dt; if (a.u >= L) { a.u = 0; a.leg++; a.wait = amp ? 0.3 : 2.2; } const q = at(a.u); if (!(a.u === 0 && a.wait > 0)) { a.x = q[0]; a.s = q[1]; } a.want = a.wait > 0 ? a.want : Math.atan2(B1[0] - A1[0], -(B1[1] - A1[1])); a.ph += a.sp * c.dt / a.k * 2 * PI / (amp ? 2.4 : 1.42);
      const g = Math.min(1, a.sp / (a.v * 0.7)); breathe(a, p, T); if (g > 0.05) { WALK(a, p, a.ph, (amp || 0.40) * g, a.load || a.carry); }
    };

    // ---------- an era begins ----------
    const pal = (a) => { const w = [1, 1, 1], x = (q, d) => (q ? hex(q) : d || w); return new Float32Array([...w, ...x(a.skin !== undefined ? SK[a.skin] : null), ...x(a.top), ...x(a.low), ...x(a.hair), ...x(a.x2)]); };
    const stand = (id, party) => {
      const e = party && ERAS[id].fiesta ? { ...ERAS[id], ...ERAS[id].fiesta } : ERAS[id]; era = id; talk = null; hiAt = T - 2; scene = { ...e, met: new Set() }; cast = e.cast().map((q, i) => { const a = { k: 1, y: 0, yaw: 0, r: 0.55, ...q, seed: rnd(i + 1), hi: 0, dy: 0, B: new Float32Array(18 * 16), P: null }; a.x0 = a.x; a.s0 = a.s; a.want = a.yaw; if (a.way) { a.leg = 0; const L = Math.hypot(a.way[1][0] - a.way[0][0], a.way[1][1] - a.way[0][1]); a.u = L * (a.at === undefined ? 0.35 : a.at); a.ph = i; a.x = mix(a.way[0][0], a.way[1][0], a.u / L); a.s = mix(a.way[0][1], a.way[1][1], a.u / L); } a.pal = pal(a); if (a.x3) { a.pal3 = a.pal.slice(); a.pal3.set(hex(a.x3), 15); } a.dotC = a.dots ? hex(a.dots) : [0, 0, 0]; a.live = a.m === 'hombre' || a.m === 'mujer' || a.m === 'moderna' || a.m === 'dama'; return a; });
      scene.hen = cast.find((a) => a.act === 'hen'); scene.kiter = cast.find((a) => a.act === 'kite'); scene.ball = cast.some((a) => a.act === 'ball') ? { u: 0, to: 1, n: 0 } : null; scene.ropes = cast.filter((a) => a.act === 'rope'); scene.rod = cast.find((a) => a.act === 'fish');
    };
    const hello = (a, c, asked) => { if (a.hi > 0 && !asked) return; a.hi = c.still ? 0 : a.live ? 2.4 : 1.6; if (a.act === 'dog') a.jump = 1.0; if (a.snd && !a.live) c.sound(a.snd, a, 1); if (a.say && !scene.quiet) { talk = { a, until: performance.now() + 3400, key: a.say }; if (c.line) c.line(a); } hiAt = T; };

    // ---------- one moment ----------
    // c: s, v, x, dt, still (reduced motion), eye, end, view, floor(s), leo [x, y, z], focus [points], glows, sound(name, body, loud), flat
    const step = (c) => {
      const dt = c.dt; T += dt; if (scene.ball) { const b = scene.ball; b.u += dt / 1.5; if (b.u >= 1) { b.u = 0; b.to *= -1; b.n++; } }
      for (const a of cast) {
        a.hi = Math.max(0, a.hi - dt); if (a.jump) a.jump = Math.max(0, a.jump - dt); const p = {}; a.dy = 0; a.dx = 0; a.ding = 0; const t = T + (a.t || 0) + (a.act === 'domino' || a.act === 'dance' ? 0 : a.seed * 3); if (a.act) DO[a.act](a, p, t, c);
        const d = Math.hypot(a.x - c.x, a.s - c.s); a.d = d; const turn = wrap(a.want - a.yaw); a.yaw += turn * Math.min(1, dt * (a.turnK || (a.act === 'dog' ? 7 : 3.2)));
        if (a.live) {   // they notice who comes: the head turns, a hand goes up
          const y = wrap(Math.atan2(c.eye[0] - a.x, c.eye[2] + a.s) - a.yaw), n = (scene.quiet ? 0.45 : 1) * sm(8, 5.5, d) * (Math.abs(y) < 1.9 ? 1 : 0) * (a.act === 'dance' || a.act === 'proud' || a.act === 'window' ? 0.4 : 1) * (a.hi > 0 ? 1 : 0.75 * sm(-0.2, 0.3, sin(T * 0.8 + a.seed * 7))); a.look = mix(a.look || 0, n, Math.min(1, dt * 3)); const q = p.head || [0, 0, 0]; p.head = [mix(q[0], 0.02, a.look), mix(q[1], clamp(y, -1.0, 1.0), a.look), q[2]];
          const w = sm(0, 0.35, a.hi) * sm(2.4, 2.1, a.hi); if (w > 0.01) { if (scene.quiet || a.load || a.act === 'guitar' || a.act === 'dance') p.head[0] += 0.4 * w * Math.max(0, sin(T * 6)); else if (a.carry || a.arm || (a.hold && a.hold[0] !== 'libro')) { p.armL = mix3(p.armL, [-0.25, 0, 2.15], w); p.foreL = mix3(p.foreL, [0, 0, 0.55 + 0.4 * sin(T * 9)], w); if (a.carry) { p.armR = mix3(p.armR, [-0.2, 0, -2.15], w); p.foreR = mix3(p.foreR, [0, 0, -0.55 + 0.4 * sin(T * 9)], w); p.armL = [-2.75, 0, 0.42]; p.foreL = [-0.35, 0, -0.55]; } } else { p.armR = mix3(p.armR, [-0.25, 0, -2.15], w); p.foreR = mix3(p.foreR, [0, 0, -0.55 + 0.4 * sin(T * 9)], w); } }
          if (a.say && !scene.quiet && d < 7 && !scene.met.has(a.say) && T - hiAt > 5 && !c.busy && c.sees(a) && !(a.act === 'proud' && c.s < 35)) { scene.met.add(a.say); hello(a, c); }
        } else if (a.m === 'gato' || a.m === 'burro') { const y = wrap(Math.atan2(c.eye[0] - a.x, c.eye[2] + a.s) - a.yaw), b = a.m === 'gato' ? 'head' : 'neck', q = p[b] || [0, 0, 0]; a.look = mix(a.look || 0, sm(4, 2.4, d) * (Math.abs(y) < 1.8 ? 1 : 0), Math.min(1, dt * 3)); p[b] = [q[0] * (1 - a.look), mix(q[1], clamp(y, -0.9, 0.9), a.look), q[2]]; }
        if (a.ding && a.snd) c.sound(a.snd, a, a.ding); a.P = p;
      }
      if (scene.ball && cast.length) { const b = scene.ball, B = cast.find((a) => a.act === 'ball'), K = cast.filter((a) => a.act === 'kick'), to = K.find((a) => a.side === b.to), from = K.find((a) => a !== to); if (from && to) { const u = b.u, x = mix(from.x, to.x, u) + 0.12, s2 = mix(from.s, to.s, u) - 0.28; B.x = x; B.s = s2; B.y = 0.0 + 0.45 * Math.abs(sin(PI * u * 1.5)) * (1 - 0.6 * u); B.spin = (B.spin || 0) + dt * 9 * b.to; to.want = to.yaw = Math.atan2(from.x - to.x, -(from.s - to.s)); from.want = from.yaw = Math.atan2(to.x - from.x, -(to.s - from.s)); if (b.n !== b.last) { b.last = b.n; if (B.d < 12) c.sound('v-pelota', B, 0.8); } } }
      if (talk && performance.now() > talk.until) talk = null;
    };
    const mix3 = (a, b, t) => { const q = a || [0, 0, 0]; return [mix(q[0], b[0], t), mix(q[1], b[1], t), mix(q[2], b[2], t)]; };
    const rootOf = (a, c) => {
      if (a.act === 'ball') return M.all(M.move(a.x, a.y + 0.11, -a.s), M.rz(-(a.spin || 0) * 0.7), M.rx(a.spin || 0), M.move(0, -0.11, 0)); if (a.fn) return M.all(...a.fn(T, M)); if (a.wall) { const [w, y, q] = a.wall; return M.all(M.move(a.x, y, -(a.s + w)), M.ry(E0), M.rx(-E0), M.ry(PI + q)); }
      if (a.on) { const q = a.on(T); return M.all(M.move(q[0], q[1] + a.dy, q[2]), M.ry(q[3]), M.size(a.k)); }
      const o = a.off || [0, 0, 0], y = (a.y || (a.live || a.act === 'dog' ? c.floor(a.s) : 0)) + a.dy + o[1], m = M.all(M.move(a.x + a.dx + o[0], y, -a.s + o[2]), M.ry(a.yaw), M.rz(a.roll || 0), a.tilt ? M.all(M.move(0, 0.1, 0), M.rx(a.tilt), M.move(0, -0.1, 0)) : M.id(), M.size(a.k)); return m;
    };
    const paint = (a, m, P, extra) => { Q.set('uPal', P); Q.set('uP', h.P); gl.bindVertexArray(own[m]); gl.drawElements(gl.TRIANGLES, h.models[m].n, gl.UNSIGNED_SHORT, h.models[m].i * 2); };
    // hats, tools and loads hang from the bones of who carries them
    const B2 = new Float32Array(18 * 16); const dress = (a, m) => { const x = h.models[m], y = h.models[a.m]; x.bones.forEach((q, i) => { const j = y.ix[q[0]]; B2.set(a.B.subarray((j || 0) * 16, (j || 0) * 16 + 16), i * 16); }); Q.set('uB', B2); };
    const whole = (a, shadow) => { const body = a.body || a.m; Q.set('uB', a.B); paint(a, body, a.pal); for (const w of (a.wear || []).concat(a.hold || [])) { if (w === 'mono' && a.wear.includes('casco')) { dress(a, 'pelo'); paint(a, 'pelo', a.pal); continue; } dress(a, w); paint(a, w, (w === 'libro' || w === 'mochila') && a.pal3 ? a.pal3 : a.pal); } };
    const draw = (c) => {
      const v = c.view, halos = [], seen = [], sunUp = v.uSunDir[1], cast3 = sunUp > 0.2 ? v.uSunDir : null, dark = clamp((v.uSun[0] - 0.05) * 0.35, 0, 0.42);
      for (const a of cast) { if (a.gone) continue; const root = rootOf(a, c), m = h.models[a.body || a.m]; a.at = [root[12], root[13], root[14]]; const q = M.at(v.uVP, [a.at[0], a.at[1] + 0.7, a.at[2]]), far = q[3]; if (far < -1.2 || Math.abs(q[0]) > q[3] + 2.6 * 2 || far > 75 || (far > 34 && (a.r < 0.36 && a.act !== 'glide'))) { a.shown = false; continue; } a.shown = true; bend(m, a.P || {}, root, a.B, a.headK); seen.push(a); }
      // shadows first: soft under the feet, and long ones away from the sun (the finer picture has those from its own map)
      if (!c.cast) for (const a of seen) if (!a.off && !a.on && !a.wall && a.m !== 'ventilador' && a.m !== 'chichigua' && a.m !== 'yola' && a.act !== 'ball') { const w = a.m === 'burro' ? [1.0, 1.7] : a.m === 'perro' ? [0.42, 0.85] : a.m === 'domino' ? [1.3, 1.3] : a.live ? [0.75 * a.k, a.seat ? 1.0 : 0.6 * a.k] : [0.34 * a.k, 0.4 * a.k], y = a.at[1] - a.dy; c.flat.shadow(v, M.all(M.move(a.at[0], y + 0.008, a.at[2]), M.ry(a.yaw), M.rx(-PI / 2), c.scale(w[0], w[1])), c.sunny ? 0.30 : 0.42); }
      if (cast3 && dark > 0.02 && c.stencil && !c.cast && !c.sunny) {
        gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); stuff(); Q.use(Object.assign({}, v, tables, { uCast: cast3, uAlpha: dark }));
        for (const a of seen) if (!a.in && !a.on && !a.wall && a.m !== 'yola' && a.m !== 'chichigua' && a.act !== 'glide' && a.act !== 'flutter' && !(a.fly > 1.2)) { Q.set('uFlatY', (a.off ? 0 : a.at[1] - a.dy - (a.act === 'ball' ? a.y : 0)) + 0.012); whole(a, true); } gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST);
      }
      stuff(); Q.use(Object.assign({}, v, tables, { uCast: [0, 0, 0], uAlpha: 1 })); const half = [v.uSun.map((q) => q * 0.10), v.uSky.map((q) => q * 0.72)]; let ins = null;
      for (const a of seen) {
        const inside = !!a.in; if (inside !== ins) { ins = inside; Q.set('uSun', inside ? half[0] : v.uSun); Q.set('uSky', inside ? half[1] : v.uSky); }
        // the lamp that hangs nearest warms them as they pass
        let L = null, best = 30; for (const g of c.glows) { const d = (g[0] - a.at[0]) ** 2 + (g[2] - a.at[2]) ** 2; if (d < best) { best = d; L = g; } } const wm = v.uWarm; if (a.glow) { const q = M.at(a.B.subarray(h.models[a.m].ix.foreR * 16, h.models[a.m].ix.foreR * 16 + 16), a.glow); a.fire = [q[0], q[1], q[2]]; halos.push({ p: a.fire, s: 1.1, c: [1, 0.5, 0.17], a: 0.9 * c.lamp }); Q.set('uNearP', a.fire); Q.set('uNearC', [1.3 * c.lamp, 0.62 * c.lamp, 0.22 * c.lamp]); } else if (L) { Q.set('uNearP', [L[0], L[1] + 0.1, L[2]]); Q.set('uNearC', [wm[0] * 0.9, wm[1] * 0.9, wm[2] * 0.9]); } else Q.set('uNearC', [0, 0, 0]);
        Q.set('uDots', a.dotC); whole(a);
      }
      Q.set('uSun', v.uSun); Q.set('uSky', v.uSky); Q.set('uDots', [0, 0, 0]); Q.set('uNearC', [0, 0, 0]); const white = pal({}); const line = (m, mat) => { B2.set(mat, 0); Q.set('uB', B2); paint(null, m, white); };
      for (const a of scene.ropes) if (a.shown) { const w = (T + a.seed * 3) * 6.4, y = a.at[1] - a.dy + 0.60; line('cuerda', M.all(M.move(a.at[0], y, a.at[2]), M.ry(a.yaw), M.rx(-w), c.scale(0.36, 0.66, 0.66))); }
      const hand = (a) => { const q = M.at(a.B.subarray(h.models[a.m].ix.foreR * 16, h.models[a.m].ix.foreR * 16 + 16), HAND(0)); return [q[0], q[1], q[2]]; }, reach = (p, q, thin) => { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d); return M.all(M.move(...p), M.ry(Math.atan2(d[0], d[2]) + PI), M.rx(Math.atan2(d[1], Math.hypot(d[0], d[2]))), c.scale(thin, thin, l / 2.6)); };
      if (scene.kiter && scene.kiter.shown) { const k = cast.find((a) => a.string), p = hand(scene.kiter); if (k && k.at) line('canuto', reach(p, k.at, 0.16)); }
      if (scene.rod && scene.rod.shown) { const p = hand(scene.rod), tip = [p[0] + 1.9, p[1] + 1.25, p[2]]; line('canuto', reach(p, tip, 1)); line('canuto', reach(tip, [tip[0] + 0.3 + 0.05 * sin(T), -1.25, tip[2]], 0.1)); }
      return halos;
    };
    const AIR = [[0, gl.ONE, gl.ZERO], [1, gl.SRC_ALPHA, gl.ONE], [2, gl.ONE, gl.ONE], [3, gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA]];
    const air = (c) => { gl.bindVertexArray(nov); for (const [kind, n, lo, hi, col, give, from] of scene.air) { const g = from ? sm(from, from + 3, c.s) : 1; if (g < 0.02) continue; if (kind) { gl.enable(gl.BLEND); gl.blendFunc(AIR[kind][1], AIR[kind][2]); gl.depthMask(false); } A.use(Object.assign({}, c.view, { uKind: kind, uLo: [lo[0], lo[1], Math.min(lo[2], hi[2])], uHi: [hi[0], hi[1], Math.max(lo[2], hi[2])], uCol: col, uGive: give * g, uGo: 1, uTime: T })); gl.bindVertexArray(nov); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.depthMask(true); gl.disable(gl.BLEND); } if (!scene.plane) return []; const u = (T / 46 + 0.35) % 1, p = [mix(-120, 120, u), 46 + 8 * u, -110]; return [{ p, s: 1.6, c: [1, 1, 0.95], a: 0.5 }, { p: [p[0] - 1.5, p[1] - 0.2, p[2]], s: 2.4, c: [1, 0.1, 0.06], a: Math.max(0, sin(T * 5)) > 0.8 ? 1.2 : 0 }]; };
    return {
      stand, step, draw, air, get cast() { return cast; }, get talk() { return talk; }, set sky(q) { T = q; },
      // who is under the finger: px, py in the page, put(point) → [x, y, depth]
      touch(px, py, put) { let best = null, bd = 1e9; for (const a of cast) { if (!a.shown || a.gone || a.thing || a.wall) continue; const hgt = a.live ? (a.seat ? 0.75 : 0.95) * a.k : a.m === 'burro' ? 0.9 : a.m === 'perro' ? 0.45 : 0.2, q = put([a.at[0], a.at[1] + hgt, a.at[2]]); if (!q || q[2] > 16) continue; const r = Math.max(24, (a.live ? 0.62 * a.k : a.r) * q[3]), d = Math.hypot(px - q[0], (py - q[1]) * (a.live ? 0.62 : 1)); if (d < r && q[2] < bd) { bd = q[2]; best = a; } } return best; },
      hello, near(c) { let b = null; for (const a of cast) if (a.shown && !a.thing && !a.gone && a.d < 6 && (!b || a.d < b.d)) b = a; return b; },
    };
  };
  window.CaminoVida.ERAS = ERAS;
})();
