// The drawing kit for the Biblioteca Juris pictures: painted, realistic pieces (light from the upper right, soft
// shadows to the left, texture through SVG noise filters, haze on far things) that scenes in scenes-*.js put
// together. Everything is drawn here: no photos, no people, no faces, no brands, no seals, flags or coats of arms.
// A scene is drawn in a 480 × 300 box; scripts/law-art.js renders it at 960 × 600 to WebP.
'use strict';
const W = 480, H = 300;

// ---- Steady randomness: every scene reseeds, so a picture comes out the same on every run
let S = 1;
const reseed = (n) => { S = n >>> 0 || 1; };
function rnd() { S = (S + 0x6D2B79F5) | 0; let t = Math.imul(S ^ (S >>> 15), 1 | S); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const R = (a, b) => a + (b - a) * rnd();
const pick = (a) => a[Math.floor(rnd() * a.length)];
const n1 = (v) => Math.round(v * 10) / 10;
const hashSeed = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

// ---- Colour
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.max(0, Math.min(255, Math.round(v + (y[i] - v) * t))).toString(16).padStart(2, '0')).join(''); };
const shade = (c, t) => (t < 0 ? mix(c, '#000000', -t) : mix(c, '#ffffff', t));

// ---- Per-picture definitions (gradients made on the fly)
let defs = [], uid = 0;
const stopsOf = (stops) => stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`).join('');
const lg = (stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1, user = false) => { const id = 'g' + (++uid); defs.push(`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${user ? ' gradientUnits="userSpaceOnUse"' : ''}>${stopsOf(stops)}</linearGradient>`); return `url(#${id})`; };
const rg = (stops, cx = 0.5, cy = 0.5, r = 0.5, fx = cx, fy = cy, user = false) => { const id = 'g' + (++uid); defs.push(`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" fx="${fx}" fy="${fy}"${user ? ' gradientUnits="userSpaceOnUse"' : ''}>${stopsOf(stops)}</radialGradient>`); return `url(#${id})`; };
const clip = (inner) => { const id = 'c' + (++uid); defs.push(`<clipPath id="${id}">${inner}</clipPath>`); return `url(#${id})`; };
// metal / glass / round things lit from the right
const cyl = (c, k = 0.35) => lg([[0, shade(c, -k)], [0.35, shade(c, -k * 0.2)], [0.72, shade(c, k * 0.55)], [0.86, shade(c, k)], [1, shade(c, -k * 0.3)]], 0, 0, 1, 0);
const vgrad = (c, top = 0.08, bot = -0.12) => lg([[0, shade(c, top)], [1, shade(c, bot)]]);
const ball = (c) => rg([[0, shade(c, 0.45)], [0.45, c], [1, shade(c, -0.45)]], 0.5, 0.5, 0.55, 0.68, 0.32);

// ---- Filters shared by every picture. mot(): a noise texture laid over a shape (inside its outline only)
const mot = (id, f, oct, a, b, col, seed = 3) => `<filter id="${id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="${oct}" seed="${seed}" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${a} ${b}" result="m"/><feFlood flood-color="${col}"/><feComposite in2="m" operator="in"/><feComposite in2="SourceGraphic" operator="in" result="d"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="d"/></feMerge></filter>`;
const blur = (id, s) => `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${s}"/></filter>`;
const FILTERS = [
  mot('mt', '.012 .02', 4, -0.7, 0.38, '#000'), // patchy shade
  mot('mtL', '.015 .025', 4, 0.7, -0.36, '#fff', 5), // patchy light
  mot('grit', '.5', 2, -0.55, 0.3, '#000', 8), // fine grit: soil, concrete, stucco
  mot('wood', '.006 .22', 3, -1.1, 0.6, '#2a1406', 2), // wood grain, along x
  mot('woodv', '.22 .006', 3, -1.1, 0.6, '#2a1406', 2), // wood grain, along y
  mot('rust', '.04 .06', 3, 1.6, -0.95, '#6e3415', 6), // rust on zinc and iron
  mot('peel', '.07', 3, 1.8, -1.12, '#efe8da', 11), // old paint flaking
  mot('stain', '.006 .012', 4, -0.6, 0.32, '#4a3a26', 4), // water stains on walls
  mot('paper', '.6', 2, -0.5, 0.27, '#8a7a5a', 12), // paper fibre
  mot('leaf', '.12', 3, -1.2, 0.66, '#0c1a06', 14), // inner shade of foliage
  '<filter id="leafy" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".2" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter>',
  '<filter id="leafy2" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="3" seed="9"/><feDisplacementMap in="SourceGraphic" scale="11" xChannelSelector="R" yChannelSelector="G"/></filter>',
  '<filter id="cloudF" x="-20%" y="-30%" width="140%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="4" seed="21"/><feDisplacementMap in="SourceGraphic" scale="10" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="1.3"/></filter>',
  '<filter id="water" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".01 .18" numOctaves="3" seed="31" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 2.4 -1.25" result="m"/><feComposite in="m" in2="SourceGraphic" operator="in" result="d"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="d"/></feMerge></filter>',
  blur('b05', 0.5), blur('b1', 1), blur('b2', 2), blur('b3', 3), blur('b5', 5), blur('b8', 8), blur('b14', 14),
  '<filter id="grainF" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".95" numOctaves="2" seed="17"/><feColorMatrix type="saturate" values="0"/></filter>',
].join('');
// Each picture gets the filters on its own shapes; a <g filter> stacks: f(x, 'mt', 'grit')
const f = (inner, ...ids) => ids.reduce((s, id) => `<g filter="url(#${id})">${s}</g>`, inner);

// ---- Light: the time of day sets the sky, the sun and a colour grade over the whole picture
const LIGHT = {
  morning: { sky: ['#6a9fcf', '#a9cbe4', '#f3e4cc'], sun: [400, 46], glow: '#fff3d6', grade: '#ffcf8a', gradeOp: 0.06, haze: '#e8eef0' },
  noon: { sky: ['#3f86c8', '#8dbfe3', '#e3eef2'], sun: [420, 20], glow: '#ffffff', grade: '#fff2d0', gradeOp: 0.04, haze: '#e4edf2' },
  golden: { sky: ['#5f8fc0', '#e8c49a', '#f7c98a'], sun: [410, 96], glow: '#ffe2a8', grade: '#ff9f43', gradeOp: 0.12, haze: '#f4d8b4' },
  dusk: { sky: ['#2c3e6e', '#b0698a', '#f3a465'], sun: [380, 150], glow: '#ffc27a', grade: '#ff7a3a', gradeOp: 0.14, haze: '#e7a98a' },
  night: { sky: ['#0b1328', '#1b2a4a', '#35406a'], sun: null, moon: [400, 50], glow: '#c8d6ff', grade: '#2a3a7a', gradeOp: 0.18, haze: '#2c3a5c' },
  overcast: { sky: ['#8c99a6', '#b7c0c8', '#d9dcdc'], sun: null, glow: '#ffffff', grade: '#9fb0c0', gradeOp: 0.08, haze: '#cfd6da' },
  storm: { sky: ['#3d4652', '#6a7480', '#9aa19f'], sun: null, glow: '#dfe6ea', grade: '#4a6070', gradeOp: 0.14, haze: '#8f9a9e' },
  indoor: { sky: null, grade: '#ffc98a', gradeOp: 0.08 },
  lamp: { sky: null, grade: '#ff9a40', gradeOp: 0.14 },
};
let light = LIGHT.noon;

function sky() {
  const outer = light; if (!light.sky) light = LIGHT.morning; // a window seen from a room shows the day outside
  try { return skyOf(); } finally { light = outer; }
}
function skyOf() {
  const [a, b, c] = light.sky;
  let s = `<rect width="${W}" height="${H}" fill="${lg([[0, a], [0.6, b], [1, c]])}"/>`;
  if (light.sun) { const [x, y] = light.sun; s += `<circle cx="${x}" cy="${y}" r="190" fill="${rg([[0, light.glow, 0.95], [0.07, light.glow, 0.8], [0.25, light.glow, 0.22], [1, light.glow, 0]])}"/>`; }
  if (light.moon) {
    const [x, y] = light.moon;
    for (let i = 0; i < 90; i++) s += `<circle cx="${n1(R(0, W))}" cy="${n1(R(0, 170))}" r="${n1(R(0.25, 0.9))}" fill="#fff" opacity="${n1(R(0.3, 0.9))}"/>`;
    s += `<circle cx="${x}" cy="${y}" r="70" fill="${rg([[0, '#c8d6ff', 0.35], [1, '#c8d6ff', 0]])}"/><circle cx="${x}" cy="${y}" r="13" fill="${rg([[0, '#fffdf0'], [1, '#e6e2cf']], 0.5, 0.5, 0.5, 0.4, 0.4)}"/>`;
  }
  return s;
}
// A cumulus cloud: puffs in two soft layers (the shaded underside, the sunlit top right), edges torn by noise
function cloud(x, y, w = 90, h = 30, op = 0.95) {
  if (light === LIGHT.night) op *= 0.25;
  const lit = light === LIGHT.dusk || light === LIGHT.golden ? '#ffe6c8' : '#ffffff';
  const base = light === LIGHT.storm || light === LIGHT.overcast ? '#6d7781' : light === LIGHT.dusk ? '#8a6a8a' : '#aab6c3';
  // a few broad lobes, each a soft ellipse: a shaded body, a lit crown shifted up and right, then a faint haze
  const n = Math.max(4, Math.round(w / Math.max(18, h * 0.9))), lobes = [];
  for (let i = 0; i < n; i++) { const u = n === 1 ? 0 : -1 + 2 * i / (n - 1) + R(-0.12, 0.12), k = 1 - 0.55 * u * u; lobes.push([x + u * w * 0.4, y - h * R(0.15, 0.45) * k, w / n * R(0.75, 1.05), h * R(0.32, 0.5) * k]); }
  const el = (fill, dx, dy, sx, sy) => lobes.map(([cx, cy, rx, ry]) => `<ellipse cx="${n1(cx + dx * rx)}" cy="${n1(cy + dy * ry)}" rx="${n1(rx * sx)}" ry="${n1(ry * sy)}" fill="${fill}"/>`).join('');
  return `<g opacity="${n1(op * 0.45)}" filter="url(#b5)"><ellipse cx="${x}" cy="${n1(y - h * 0.3)}" rx="${n1(w * 0.55)}" ry="${n1(h * 0.55)}" fill="${mix(lit, base, 0.4)}"/></g>`
    + `<g opacity="${op}" filter="url(#b3)"><g fill="${base}"><ellipse cx="${x}" cy="${n1(y - h * 0.05)}" rx="${n1(w * 0.48)}" ry="${n1(h * 0.18)}"/>${el(base, -0.05, 0.12, 1, 1)}</g>${el(mix(lit, base, 0.15), 0.12, -0.18, 0.86, 0.8)}<g opacity=".85">${el(lit, 0.22, -0.32, 0.55, 0.5)}</g></g>`;
}
// A low ceiling of grey cloud over the whole sky (storm, overcast): rows of dark puffs, lighter at the top
function cloudDeck(bottom = 150) {
  const dark = light === LIGHT.storm ? ['#2e353e', '#4a525c', '#6a727c', '#8a929a'] : ['#8a949e', '#a2acb5', '#bcc4cb', '#d2d8dc'];
  let s = '';
  for (let r = 0; r < 4; r++) for (let x = -40; x < W + 60; x += R(50, 90)) s += `<ellipse cx="${n1(x)}" cy="${n1(bottom * (0.15 + r * 0.25) + R(-8, 8))}" rx="${n1(R(50, 90))}" ry="${n1(R(14, 26))}" fill="${dark[r]}" opacity=".9"/>`;
  for (let i = 0; i < 14; i++) s += `<ellipse cx="${n1(R(0, W))}" cy="${n1(R(bottom * 0.5, bottom))}" rx="${n1(R(30, 60))}" ry="${n1(R(6, 12))}" fill="${dark[0]}" opacity=".6"/>`;
  return `<g filter="url(#b8)">${s}</g><g filter="url(#cloudF)" opacity=".5">${Array.from({ length: 10 }, () => `<ellipse cx="${n1(R(0, W))}" cy="${n1(R(20, bottom))}" rx="${n1(R(20, 50))}" ry="${n1(R(6, 12))}" fill="${dark[3]}"/>`).join('')}</g>`;
}
const wisp = (x, y, w = 120) => `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="3" fill="#fff" opacity=".45" filter="url(#b3)"/>`;

// ---- Land
// A mountain range: a smooth base line with peaks [x, height, width], torn by midpoint noise; far ones bluer
function range({ base = 170, peaks = [], amp = 14, rough = 0.56, col = '#6f8f86', bot = null, trees = 0, treeCol = null, haze = 0 }) {
  const N = 257, d = new Array(N).fill(0);
  d[0] = R(-amp, amp) * 0.4; d[N - 1] = R(-amp, amp) * 0.4;
  for (let step = N - 1, a = amp; step > 1; step /= 2, a *= rough) for (let i = step / 2; i < N; i += step) d[i] = (d[i - step / 2] + d[i + step / 2]) / 2 + R(-a, a);
  const xAt = (i) => -10 + (i * (W + 20)) / (N - 1);
  const yAt = (x) => base - peaks.reduce((s, [px, ph, pw]) => s + ph * Math.exp(-(((x - px) / pw) ** 2)), 0);
  const pts = d.map((v, i) => [xAt(i), yAt(xAt(i)) + v]);
  const top = Math.min(...pts.map((p) => p[1]));
  let s = f(`<path d="M${pts.map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}L${W + 10} ${H}L-10 ${H}z" fill="${lg([[0, shade(col, 0.08)], [1, bot || shade(col, -0.15)]], 0, top, 0, base + 40, true)}"/>`, 'mt');
  for (let i = 0; i < trees; i++) {
    const k = Math.floor(R(0, N)), [x, y] = pts[k];
    s += `<ellipse cx="${n1(x + R(-2, 2))}" cy="${n1(y + R(1.5, 26))}" rx="${n1(R(1.2, 3.4))}" ry="${n1(R(1, 2.6))}" fill="${treeCol || shade(col, -0.25)}" opacity="${n1(R(0.4, 0.85))}"/>`;
  }
  if (haze) s += `<rect y="${n1(base - 30)}" width="${W}" height="80" fill="${lg([[0, light.haze, 0], [0.55, light.haze, haze], [1, light.haze, 0]])}"/>`;
  return s;
}
// The Cordillera behind most outdoor scenes: three ranges, far to near
function cordillera(y = 180, near = '#4e7a3c') {
  return range({ base: y - 10, peaks: [[R(60, 160), R(40, 70), R(50, 90)], [R(260, 400), R(55, 85), R(60, 110)]], amp: 10, col: mix(light.haze || '#cfd6da', '#6f8fa8', 0.55), haze: 0.5 })
    + range({ base: y + 6, peaks: [[R(0, 200), R(20, 40), R(60, 120)], [R(260, 480), R(25, 45), R(70, 120)]], amp: 9, col: mix(light.haze || '#cfd6da', '#4f7a5a', 0.6), trees: 120, haze: 0.45 })
    + range({ base: y + 26, peaks: [[R(80, 400), R(10, 22), R(90, 160)]], amp: 6, col: near, trees: 260, treeCol: shade(near, -0.3), haze: 0.2 });
}
// Flat ground from y down, with texture; kind: grass, soil, dirt, sand, concrete, asphalt, tiles
const GROUND = { grass: ['#6f8f3a', '#4c6b28'], soil: ['#7a5a3a', '#5a3e26'], dirt: ['#b89a72', '#8f7352'], sand: ['#e3d2ae', '#cdb68c'], concrete: ['#b9b4aa', '#9a958b'], asphalt: ['#5a5c5e', '#3e4042'], red: ['#a8613a', '#7f452a'] };
function ground(y, kind = 'grass') {
  const [a, b] = GROUND[kind] || GROUND.grass;
  return f(`<rect y="${y}" width="${W}" height="${H - y}" fill="${lg([[0, mix(a, light.haze || a, 0.25)], [0.3, a], [1, b]], 0, y, 0, H, true)}"/>`, 'mt', 'grit');
}
// Grass tufts and blades in the foreground
function blades(y0, y1, n = 160, pal = ['#4f6e2a', '#6a8a36', '#3d5a22', '#86a244', '#2f4a1c'], hmax = 9) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = R(-5, W + 5), y = R(y0, y1), h = R(2, hmax) * (0.5 + (y - y0) / (y1 - y0 + 1)), b = R(-3, 3);
    s += `<path d="M${n1(x)} ${n1(y)}q${n1(b * 0.3)} ${n1(-h * 0.6)} ${n1(b)} ${n1(-h)}" stroke="${pick(pal)}" stroke-width="${n1(R(0.6, 1.3))}" fill="none" stroke-linecap="round"/>`;
  }
  return s;
}
// A road crossing the picture, seen from the side, with a centre line and a kerb
const road = (y, h = 50, line = true) => `${f(`<rect y="${y}" width="${W}" height="${h}" fill="${lg([[0, '#6a6c6e'], [1, '#444648']])}"/>`, 'mt', 'grit')}<rect y="${y - 4}" width="${W}" height="5" fill="#c9c4b8"/><rect y="${y}" width="${W}" height="2" fill="#000" opacity=".25"/>${line ? `<path d="M0 ${y + h / 2}H${W}" stroke="#e9dfb0" stroke-width="2.2" stroke-dasharray="22 16" opacity=".85"/>` : ''}`;
// The sea to the horizon at y, with glitter under the sun
function sea(y, h = H - y) {
  let s = f(`<rect y="${y}" width="${W}" height="${h}" fill="${lg([[0, mix('#3d8fb0', light.haze || '#cfe', 0.35)], [0.25, '#1f8fae'], [1, '#0f6a8a']], 0, y, 0, y + h, true)}"/>`, 'water');
  if (light.sun) { const [sx] = light.sun; s += `<ellipse cx="${sx}" cy="${y + 14}" rx="60" ry="10" fill="${light.glow}" opacity=".35" filter="url(#b5)"/>`; }
  return s;
}
// A soft contact shadow; cast(): a long shadow thrown to the left
const shadow = (cx, cy, rx, ry, op = 0.35) => `<ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="#120c06" opacity="${op}" filter="url(#b3)"/>`;
const cast = (x, y, w, len = 40, op = 0.28) => `<path d="M${x} ${y}h${w}l${-len} ${len * 0.18}h${-w}z" fill="#120c06" opacity="${op}" filter="url(#b3)"/>`;

// ---- Plants
// A palm frond: a curved midrib with narrow leaflets on both sides, longest near the middle, hanging by weight
function frond(cx, cy, ex, ey, { n = 22, len = 15, droop = 0.8, pal = ['#3e5a22', '#4f6e2a', '#5f7f33', '#2f4a1c'], w = 1, dry = false } = {}) {
  const at = (t) => [2 * (1 - t) * t * cx + t * t * ex, 2 * (1 - t) * t * cy + t * t * ey];
  const tan = (t) => { const dx = 2 * (1 - t) * cx + 2 * t * (ex - cx), dy = 2 * (1 - t) * cy + 2 * t * (ey - cy), m = Math.hypot(dx, dy) || 1; return [dx / m, dy / m]; };
  if (dry) pal = ['#8a6a3a', '#a7834a', '#6e5430'];
  let s = '';
  for (let i = 1; i <= n; i++) {
    const t = 0.05 + (0.95 * i) / (n + 1), [px, py] = at(t), [tx, ty] = tan(t);
    const L0 = len * Math.sin(Math.PI * (0.16 + 0.74 * t)) * (1 - 0.3 * t);
    for (const side of [1, -1]) {
      const L = L0 * R(0.75, 1.15);
      let dx = tx * 0.55 - ty * side, dy = ty * 0.55 + tx * side; dy += droop; const m = Math.hypot(dx, dy); dx /= m; dy /= m;
      const qx = px + dx * L * 0.5, qy = py + dy * L * 0.5 - L * 0.12, fx = px + dx * L, fy = py + dy * L + L * droop * 0.3;
      const c = side === -1 ? shade(pick(pal), -0.25) : pick(pal);
      s += `<path d="M${n1(px)} ${n1(py)}Q${n1(qx)} ${n1(qy)} ${n1(fx)} ${n1(fy)}" stroke="${c}" stroke-width="${n1(w * R(0.8, 1.2))}" fill="none" stroke-linecap="round"/>`;
    }
  }
  return s + `<path d="M0 0Q${cx} ${cy} ${ex} ${ey}" stroke="${dry ? '#6e5430' : '#4a5a26'}" stroke-width="${w * 1.3}" fill="none" stroke-linecap="round"/>`;
}
// Palma real: smooth pale trunk, swollen a little, green crownshaft, a full crown; s = 1 is 170 px tall
function palma(x, y, s = 1) {
  const L = [], Rr = [];
  for (let i = 0; i <= 12; i++) { const t = i / 12, yy = -t * 130, w = 5.2 + 1.6 * Math.sin(Math.PI * t * 0.9) + (t < 0.08 ? (0.08 - t) * 30 : 0) - t * 1.2, xo = Math.sin(t * 2.2) * 2.5; L.push([xo - w, yy]); Rr.push([xo + w, yy]); }
  const trunk = `M${L.map(([a, b]) => `${n1(a)} ${n1(b)}`).join('L')}L${Rr.reverse().map(([a, b]) => `${n1(a)} ${n1(b)}`).join('L')}z`;
  let rings = ''; for (let yy = -6; yy > -128; yy -= R(4, 7)) rings += `<path d="M-7 ${n1(yy)}q7 1.6 14 0" stroke="#4e4a40" stroke-width=".5" fill="none" opacity=".35"/>`;
  const crown = [[-30, -26, -66, -2], [30, -28, 68, -4], [-18, -36, -46, -36], [18, -38, 48, -34], [-6, -42, -14, -56], [8, -42, 18, -56], [-34, -6, -58, 26], [34, -6, 60, 24], [-18, 6, -28, 38], [20, 6, 30, 36]];
  const fr = crown.map(([cx, cy, ex, ey], i) => frond(cx, cy, ex, ey, { n: 24, len: 16, droop: 0.95, w: 1.05, pal: i < 6 ? ['#4f6e2a', '#5f7f33', '#6f8f3a', '#3e5a22'] : ['#3a5420', '#2f4a1c', '#4a6626'] })).join('');
  return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-14, 0, 22, 3, 0.3)}${f(`<path d="${trunk}" fill="${cyl('#b8b2a2', 0.3)}"/>`, 'grit')}${rings}
<path d="M-5.5-128 Q-6.5-146 -3-160 L3-160 Q6.5-146 5.5-128z" fill="${cyl('#6f8f3a', 0.35)}"/><g transform="translate(0 -160)">${fr}</g></g>`;
}
// Coconut palm leaning over the beach: ringed curved trunk, drooping fronds, coconuts
function coco(x, y, s = 1, lean = 1) {
  const crown = [[-20, -14, -54, 8], [22, -18, 58, 4], [-8, -22, -26, -30], [12, -24, 30, -28], [-22, 2, -36, 32], [24, 2, 40, 30], [2, 8, 4, 38]];
  const fr = crown.map(([cx, cy, ex, ey], i) => frond(cx, cy, ex, ey, { n: 20, len: 13, droop: 0.55, w: 1.1, pal: i < 4 ? ['#5f7f33', '#6f8f3a', '#7f9a40'] : ['#3e5a22', '#4f6e2a'], dry: i === 6 })).join('');
  return `<g transform="translate(${x} ${y}) scale(${s * lean} ${s})">${shadow(-30, 0, 30, 3, 0.25)}<path d="M0 0 Q6-56 26-104" stroke="#8a7558" stroke-width="9" fill="none" stroke-linecap="round"/>
<path d="M0 0 Q6-56 26-104" stroke="#4e3e2a" stroke-width="9" fill="none" stroke-dasharray=".8 5" opacity=".5"/><g transform="translate(26 -104)">${fr}</g>
${[[22, -98, 5], [30, -97, 5], [26, -92, 4.6]].map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${ball('#6b5a22')}"/>`).join('')}</g>`;
}
// A broadleaf crown: many leaf clusters, lighter at the top right, darker inside, torn edges
function crown(cx, cy, rx, ry, pal = ['#24401a', '#35561f', '#4a6e28', '#628a34', '#7fa043'], n = 70, leaf = 7) {
  const cl = [];
  for (let i = 0; i < n; i++) { const a = R(0, Math.PI * 2), r = Math.sqrt(rnd()); const px = cx + Math.cos(a) * rx * r, py = cy + Math.sin(a) * ry * r; const k = Math.max(0, Math.min(0.999, ((px - cx) / rx * 0.5 + (cy - py) / ry * 0.8 + 1) / 2 + R(-0.15, 0.15))); cl.push([px, py, R(leaf * 1.2, leaf * 2.4), k]); }
  cl.sort((a, b) => a[3] - b[3]);
  const body = `<ellipse cx="${cx}" cy="${cy + ry * 0.1}" rx="${rx * 0.95}" ry="${ry * 0.9}" fill="${pal[0]}"/>` + cl.map(([x, y, r, k]) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${pal[Math.floor(k * pal.length)]}"/>`).join('');
  let specks = ''; for (let i = 0; i < n * 0.8; i++) { const a = R(-Math.PI * 0.95, 0.2), r = R(0.6, 1); specks += `<circle cx="${n1(cx + Math.cos(a) * rx * r)}" cy="${n1(cy + Math.sin(a) * ry * r)}" r="${n1(R(0.8, 1.8))}" fill="${pal[pal.length - 1]}" opacity=".8"/>`; }
  return `<g filter="url(#leafy)">${f(body, 'leaf')}${specks}</g>`;
}
// Trunk and branches: a tapered limb from (x, y) up to (ex, ey)
const limb = (x, y, ex, ey, w, c = '#5a4632') => `<path d="M${x - w / 2} ${y}Q${n1((x + ex) / 2 - w * 0.3)} ${n1((y + ey) / 2)} ${ex - w * 0.18} ${ey}L${ex + w * 0.18} ${ey}Q${n1((x + ex) / 2 + w * 0.3)} ${n1((y + ey) / 2)} ${x + w / 2} ${y}z" fill="${cyl(c, 0.35)}"/>`;
function mango(x, y, s = 1, fruit = true) {
  let fr = ''; if (fruit) for (let i = 0; i < 9; i++) fr += `<ellipse cx="${n1(R(-40, 40))}" cy="${n1(R(-80, -52))}" rx="3" ry="4" fill="${ball(pick(['#e0a020', '#c8b030', '#d9702a']))}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-16, 0, 52, 5, 0.32)}${f(limb(0, 0, -2, -58, 15) + limb(-2, -50, -30, -80, 7) + limb(0, -52, 28, -84, 7), 'grit')}${crown(0, -92, 62, 44)}${fr}</g>`;
}
function flamboyan(x, y, s = 1) {
  const reds = ['#7a1c0c', '#a8260e', '#c9361a', '#e04a22', '#f06a32', '#ff8f4a'];
  return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-20, 0, 70, 5, 0.3)}${f(limb(0, 0, 0, -44, 12) + limb(0, -40, -50, -66, 6) + limb(0, -40, 46, -70, 6) + limb(0, -40, 4, -74, 5), 'grit')}
${crown(0, -80, 90, 26, ['#1f3a16', '#2f4f1c', '#3f6624', '#557d2c'], 60, 6)}${crown(2, -84, 84, 22, reds, 90, 4.5)}</g>`;
}
function pine(x, y, s = 1) {
  let tufts = ''; for (let i = 0; i < 7; i++) { const yy = -60 - i * 14 + R(-4, 4), side = i % 2 ? 1 : -1, w = 26 - i * 2.4; tufts += crown(side * R(4, 12), yy, w, 8, ['#1a2e16', '#24401c', '#33562a', '#46703a'], 26, 3.2); }
  return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-10, 0, 20, 3, 0.3)}${f(limb(0, 0, 1, -150, 7, '#6a4a32'), 'grit')}${tufts}</g>`;
}
// A plantain (plátano) plant: pseudostem and long torn leaves, sometimes a hanging bunch with its purple flower
function plantain(x, y, s = 1, bunch = true) {
  const leaf = (ang, len, wid, col) => {
    const a = (ang * Math.PI) / 180, ex = Math.cos(a) * len, ey = -Math.sin(a) * len * 0.35 + len * 0.25, cx = ex * 0.45, cy = -len * 0.45 - Math.sin(a) * len * 0.2;
    const P = (t) => [2 * (1 - t) * t * cx + t * t * ex, 2 * (1 - t) * t * cy + t * t * ey];
    const up = [], dn = [];
    for (let i = 0; i <= 14; i++) { const t = i / 14, [px, py] = P(t), [qx, qy] = P(Math.min(1, t + 0.01)), m = Math.hypot(qx - px, qy - py) || 1, nx = -(qy - py) / m, ny = (qx - px) / m, w = wid * Math.sin(Math.PI * t) ** 0.7; up.push([px + nx * w, py + ny * w]); dn.push([px - nx * w * 0.8, py - ny * w * 0.8]); }
    let veins = ''; for (let i = 1; i < 14; i++) { const [px, py] = P(i / 14), [ux, uy] = up[i]; veins += `M${n1(px)} ${n1(py)}L${n1(ux)} ${n1(uy)}`; }
    return `<path d="M${up.map(([u, v]) => `${n1(u)} ${n1(v)}`).join('L')}L${dn.reverse().map(([u, v]) => `${n1(u)} ${n1(v)}`).join('L')}z" fill="${lg([[0, shade(col, 0.15)], [1, shade(col, -0.2)]])}"/><path d="${veins}" stroke="${shade(col, -0.3)}" stroke-width=".4" opacity=".6"/><path d="M0 0Q${n1(cx)} ${n1(cy)} ${n1(ex)} ${n1(ey)}" stroke="${shade(col, 0.3)}" stroke-width=".9" fill="none"/>`;
  };
  const leaves = [[160, 70, 11, '#4f7a2a'], [22, 74, 12, '#5f8a30'], [118, 64, 10, '#6f9a36'], [62, 58, 10, '#5a8530'], [190, 48, 8, '#8a7a3a'], [-8, 52, 8, '#4a7226'], [92, 50, 9, '#6a9535']];
  return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-8, 0, 18, 2.5, 0.3)}<path d="M-4 0 L-3-56 L3-56 L4 0z" fill="${cyl('#6f7f3a', 0.3)}"/><g transform="translate(0 -56)" filter="url(#leafy)">${leaves.map((l) => leaf(...l)).join('')}</g>
${bunch ? `<path d="M2-50 q10 6 8 20" stroke="#5f6a2a" stroke-width="1.5" fill="none"/>${[0, 1, 2, 3].map((i) => `<ellipse cx="${8 + (i % 2) * 3}" cy="${-42 + i * 4}" rx="5" ry="2.4" fill="${ball('#8fa03a')}"/>`).join('')}<ellipse cx="10" cy="-24" rx="2.6" ry="4.5" fill="${ball('#6a2440')}"/>` : ''}</g>`;
}
// Low shrubs and a croton hedge along a wall or fence
function shrubs(x0, x1, y, h = 12, pal = ['#24401a', '#35561f', '#4a6e28', '#628a34']) {
  let s = ''; for (let x = x0; x < x1; x += R(10, 18)) s += crown(x, y - h * 0.5, R(8, 13), h * 0.6, pal, 14, 3.2);
  return `${shadow((x0 + x1) / 2 - 6, y, (x1 - x0) / 2, 3, 0.3)}${s}`;
}
const croton = (x0, x1, y) => shrubs(x0, x1, y, 12, ['#3a4a18', '#8a2a14', '#c9a020', '#4f6e2a', '#d9682a']);

// ---- Buildings
// A building seen a little from the left: front face (lit), left side (in shade), and a roof.
// roof: 'zinc' (gable, corrugated, a little rust), 'tile' (clay), 'flat' (concrete with parapet), 'thatch' (cana)
// win: 'persiana' (louvred shutters), 'glass', 'bars' (curled iron rejas), 'none'; floors stack windows
function building({ x, y, w = 120, h = 70, paint = '#e8dcc4', trim = '#f4efe6', side = null, roof = 'flat', rh = 26, floors = 1, win = 'persiana', winCol = null, nwin = null,
  door = 'wood', doorCol = null, cols = 0, sign = null, signCol = '#f4efe6', signText = '#2a2a2a', wood = false, tank = false, balcony = false, awning = null, peel = true, base = true }) {
  side = side ?? Math.round(w * 0.16);
  const dx = -side, dy = -side * 0.42, top = y - h;
  const wc = winCol || shade(paint, -0.35), dc = doorCol || '#6a4a2e';
  let s = cast(x - 4, y, w * 0.6, h * 0.5, 0.22);
  // side face
  s += f(`<path d="M${x} ${y}V${top}l${dx} ${dy}V${y + dy}z" fill="${lg([[0, shade(paint, -0.38)], [1, shade(paint, -0.5)]])}"/>`, 'mt', 'grit');
  // front face
  let face = `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${lg([[0, shade(paint, 0.04)], [0.6, paint], [1, shade(paint, -0.12)]])}"/>`;
  if (wood) for (let yy = top + 5; yy < y; yy += 5) face += `<path d="M${x} ${yy}h${w}" stroke="#000" stroke-width=".6" opacity=".2"/><path d="M${x} ${yy + 0.8}h${w}" stroke="#fff" stroke-width=".4" opacity=".15"/>`;
  s += f(face, ...(peel ? ['mt', 'stain', 'peel', 'grit'] : ['mt', 'grit']));
  // eave shadow
  s += `<rect x="${x}" y="${top}" width="${w}" height="${roof === 'flat' ? 4 : 9}" fill="#000" opacity=".22" filter="url(#b1)"/>`;
  // windows per floor
  const fh = h / floors;
  for (let fl = 0; fl < floors; fl++) {
    const n = nwin ?? Math.max(1, Math.floor(w / 46)), ww = Math.min(22, (w / n) * 0.45), wh = Math.min(fh * 0.5, 30), wy = top + fl * fh + fh * 0.2;
    for (let i = 0; i < n; i++) {
      const wx = x + (w / n) * (i + 0.5) - ww / 2;
      if (fl === floors - 1 && door && Math.abs(wx + ww / 2 - (x + w / 2)) < ww) continue;
      s += windowEl(wx, wy, ww, wh, win, wc, trim);
    }
    if (balcony && fl > 0) s += `<rect x="${x + 4}" y="${top + fl * fh - 2}" width="${w - 8}" height="3" fill="${shade(trim, -0.1)}"/>${Array.from({ length: Math.floor((w - 8) / 4) }, (_, i) => `<path d="M${x + 6 + i * 4} ${top + fl * fh - 2}v-9" stroke="#3a3a3a" stroke-width=".7"/>`).join('')}<path d="M${x + 4} ${top + fl * fh - 11}h${w - 8}" stroke="#3a3a3a" stroke-width="1.2"/>`;
  }
  // door
  if (door) {
    const dw = Math.min(24, w * 0.2), dh = Math.min(fh * 0.72, 40), dx0 = x + w / 2 - dw / 2;
    s += `<rect x="${dx0 - 2}" y="${y - dh - 2}" width="${dw + 4}" height="${dh + 2}" fill="${trim}"/>`;
    s += door === 'glass' ? `<rect x="${dx0}" y="${y - dh}" width="${dw}" height="${dh}" fill="${lg([[0, '#2a3a48'], [0.5, '#5a7a8a'], [1, '#1f2a33']], 0, 0, 1, 1)}"/><path d="M${dx0 + dw / 2} ${y - dh}v${dh}" stroke="${trim}" stroke-width="1"/>`
      : door === 'shutter' ? `<rect x="${dx0}" y="${y - dh}" width="${dw}" height="${dh}" fill="${cyl('#9aa0a4', 0.2)}"/>${Array.from({ length: Math.floor(dh / 2.5) }, (_, i) => `<path d="M${dx0} ${y - dh + i * 2.5}h${dw}" stroke="#5a5e62" stroke-width=".5"/>`).join('')}`
        : f(`<rect x="${dx0}" y="${y - dh}" width="${dw}" height="${dh}" fill="${vgrad(dc)}"/>`, 'woodv') + `<rect x="${dx0 + 3}" y="${y - dh + 3}" width="${dw / 2 - 4}" height="${dh / 2 - 4}" fill="none" stroke="#000" stroke-width=".6" opacity=".35"/><rect x="${dx0 + dw / 2 + 1}" y="${y - dh + 3}" width="${dw / 2 - 4}" height="${dh / 2 - 4}" fill="none" stroke="#000" stroke-width=".6" opacity=".35"/><circle cx="${dx0 + dw - 4}" cy="${y - dh / 2}" r=".9" fill="#d9c080"/>`;
  }
  // columns (portico)
  if (cols) for (let i = 0; i < cols; i++) { const cx = x + 6 + (i * (w - 12)) / (cols - 1); s += `<rect x="${cx - 3.5}" y="${top + 4}" width="7" height="${h - 6}" fill="${cyl('#efe9dc', 0.3)}"/><rect x="${cx - 5}" y="${top + 2}" width="10" height="3" fill="#e2dccc"/><rect x="${cx - 5}" y="${y - 3}" width="10" height="3" fill="#d6d0c0"/>`; }
  if (awning) s += `<path d="M${x - 2} ${top + h * 0.28}h${w + 4}l-6 12h${-w + 8}z" fill="${vgrad(awning, 0.1, -0.25)}"/>${Array.from({ length: Math.floor(w / 14) }, (_, i) => `<path d="M${x + i * 14 + 4} ${top + h * 0.28}l-1 12" stroke="#fff" stroke-width="4" opacity=".55"/>`).join('')}<rect x="${x}" y="${top + h * 0.28 + 12}" width="${w}" height="5" fill="#000" opacity=".25" filter="url(#b1)"/>`;
  if (sign) s += `<rect x="${x + w * 0.15}" y="${top + 3}" width="${w * 0.7}" height="12" rx="1" fill="${signCol}" stroke="${shade(signCol, -0.3)}" stroke-width=".6"/><text x="${x + w / 2}" y="${top + 12.3}" font-family="DejaVu Sans, Arial" font-size="8.5" font-weight="700" fill="${signText}" text-anchor="middle" letter-spacing=".4">${sign}</text>`;
  // roof
  if (roof === 'flat') {
    s += `<path d="M${x - 2} ${top}h${w + 4}v-6h${-w - 4}z" fill="${vgrad(trim, 0.05, -0.1)}"/><path d="M${x - 2} ${top - 6}l${dx} ${dy}V${top + dy}l${-dx} ${-dy}z" fill="${shade(trim, -0.35)}"/>`;
    if (tank) s += `<g transform="translate(${x + w * 0.7} ${top - 6})"><rect x="-8" y="-16" width="16" height="16" rx="2" fill="${cyl('#2a2c2e', 0.4)}"/><ellipse cx="0" cy="-16" rx="8" ry="2" fill="#3a3c3e"/></g>`;
  } else {
    const ex = 7, rx0 = x - ex, rx1 = x + w + ex, ry0 = top + 3, ridge = [x + w / 2, top - rh];
    const mat = roof === 'tile' ? '#a8552e' : roof === 'thatch' ? '#b08a4a' : '#9aa3aa';
    // the roof slope on the left, receding
    let plane = `<path d="M${rx0} ${ry0}L${ridge[0]} ${ridge[1]}l${dx} ${dy}L${rx0 + dx} ${ry0 + dy}z" fill="${lg([[0, shade(mat, -0.25)], [1, shade(mat, 0.05)]], 0, 0, 1, 0)}"/>`;
    const lines = roof === 'thatch' ? 40 : 16;
    for (let i = 0; i <= lines; i++) { const t = i / lines, ax = rx0 + (ridge[0] - rx0) * t, ay = ry0 + (ridge[1] - ry0) * t; plane += `<path d="M${n1(ax)} ${n1(ay)}l${dx} ${dy}" stroke="${roof === 'thatch' ? '#6e5228' : '#000'}" stroke-width="${roof === 'thatch' ? 0.8 : 0.5}" opacity="${roof === 'thatch' ? 0.5 : 0.22}"/>`; }
    s += f(plane, ...(roof === 'zinc' ? ['rust', 'grit'] : ['mt', 'grit']));
    // the gable over the front
    s += f(`<path d="M${x} ${top}L${ridge[0]} ${ridge[1] + 4}L${x + w} ${top}z" fill="${roof === 'thatch' ? '#8a6a3a' : vgrad(shade(paint, -0.08))}"/>`, 'mt', 'grit');
    s += `<path d="M${rx0} ${ry0}L${ridge[0]} ${ridge[1]}L${rx1} ${ry0}" stroke="${roof === 'thatch' ? '#8a6a32' : roof === 'tile' ? '#8a4422' : '#7d878e'}" stroke-width="${roof === 'thatch' ? 4 : 2.4}" fill="none" stroke-linejoin="round"/>`;
    if (roof === 'zinc' && trim) s += Array.from({ length: Math.floor(w / 8) }, (_, i) => `<path d="M${x + 2 + i * 8} ${top + 1}q4 5 8 0" stroke="${trim}" stroke-width="1.1" fill="none"/>`).join('');
  }
  if (base) s += f(`<rect x="${x - 2}" y="${y - 4}" width="${w + 4}" height="5" fill="${vgrad('#b8b2a6')}"/>`, 'grit') + shadow(x + w / 2, y + 1, w / 2 + 4, 2, 0.4);
  return s;
}
function windowEl(x, y, w, h, kind = 'persiana', col = '#3a6a8a', trim = '#f4efe6') {
  let s = `<rect x="${x - 1.6}" y="${y - 1.6}" width="${w + 3.2}" height="${h + 3.2}" fill="${trim}"/><rect x="${x - 1.6}" y="${y + h + 1}" width="${w + 3.2}" height="2" fill="#000" opacity=".25"/>`;
  if (kind === 'persiana') { s += f(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${vgrad(col)}"/>`, 'grit'); for (let yy = y + 2; yy < y + h - 1; yy += 2.4) s += `<path d="M${x + 0.5} ${n1(yy)}h${w - 1}" stroke="#000" stroke-width=".7" opacity=".35"/><path d="M${x + 0.5} ${n1(yy + 0.8)}h${w - 1}" stroke="#fff" stroke-width=".4" opacity=".3"/>`; s += `<path d="M${x + w / 2} ${y}v${h}" stroke="${trim}" stroke-width="1"/>`; }
  else if (kind === 'glass' || kind === 'bars') {
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${lg([[0, '#1f2c38'], [0.45, '#4a6a80'], [0.55, '#8aa8b8'], [1, '#22303c']], 0, 0, 1, 1)}"/><path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="${trim}" stroke-width=".9"/>`;
    if (kind === 'bars') { for (let xx = x + 3; xx < x + w; xx += 4) s += `<path d="M${n1(xx)} ${y}v${h}" stroke="#1f2224" stroke-width=".9"/>`; s += `<path d="M${x + w / 2} ${y + h * 0.65}q-6-4-3-10q4-2 4 3M${x + w / 2} ${y + h * 0.65}q6-4 3-10q-4-2-4 3" stroke="#1f2224" stroke-width=".9" fill="none"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#1f2224" stroke-width="1.2"/>`; }
  }
  return s;
}
// A cement-block wall or fence (verja) with ironwork on top
function verja(x0, x1, y, h = 14, paint = '#d9d2c2', iron = true) {
  let s = f(`<rect x="${x0}" y="${y - h}" width="${x1 - x0}" height="${h}" fill="${vgrad(paint)}"/>`, 'mt', 'stain', 'grit') + `<rect x="${x0}" y="${y - h - 2}" width="${x1 - x0}" height="3" fill="${shade(paint, 0.15)}"/>`;
  for (let x = x0; x < x1; x += 36) s += `<rect x="${x}" y="${y - h - 4}" width="6" height="${h + 4}" fill="${vgrad(shade(paint, -0.05))}"/>`;
  if (iron) { for (let x = x0 + 4; x < x1; x += 4) s += `<path d="M${x} ${y - h - 2}v-12" stroke="#222" stroke-width=".9"/>`; s += `<path d="M${x0} ${y - h - 14}H${x1}" stroke="#222" stroke-width="1.4"/>`; }
  return s + shadow((x0 + x1) / 2, y, (x1 - x0) / 2, 2.5, 0.35);
}

// ---- Interiors
// A room: a plastered wall, a floor (tiles, wood or granito), daylight from a window on the right
function room({ wall = '#efe3c8', floorY = 228, floor = 'tile', floorCol = null, wainscot = null, skirting = true } = {}) {
  let s = f(`<rect width="${W}" height="${floorY}" fill="${lg([[0, shade(wall, -0.18)], [0.55, wall], [1, shade(wall, 0.08)]], 0, 0, 1, 0)}"/>`, 'stain', 'mt', 'grit');
  s += `<rect width="${W}" height="${floorY}" fill="${lg([[0, '#000', 0.3], [0.3, '#000', 0], [0.85, '#000', 0], [1, '#000', 0.18]])}"/><rect width="${W}" height="${floorY}" fill="${lg([[0, '#000', 0], [0.7, '#000', 0], [1, '#000', 0.22]])}"/><rect width="${W}" height="${floorY}" fill="${lg([[0, '#000', 0.25], [0.35, '#000', 0]], 0, 0, 1, 0)}"/>`;
  if (wainscot) s += f(`<rect y="${floorY - 70}" width="${W}" height="70" fill="${vgrad(wainscot)}"/>`, 'mt', 'grit') + `<rect y="${floorY - 72}" width="${W}" height="3" fill="${shade(wainscot, 0.2)}"/>`;
  const fc = floorCol || (floor === 'wood' ? '#8a5a35' : floor === 'granito' ? '#c9c1b2' : '#d8cfc0');
  let fl = `<rect y="${floorY}" width="${W}" height="${H - floorY}" fill="${lg([[0, shade(fc, -0.12)], [1, shade(fc, 0.05)]])}"/>`;
  if (floor === 'tile') { for (let i = 0; i < 9; i++) fl += `<path d="M${-200 + i * 110} ${H}L${120 + i * 40} ${floorY}" stroke="#000" stroke-width=".6" opacity=".2"/>`; for (let yy = floorY + 8, k = 8; yy < H; k *= 1.35, yy += k) fl += `<path d="M0 ${n1(yy)}H${W}" stroke="#000" stroke-width=".6" opacity=".2"/>`; }
  if (floor === 'wood') for (let yy = floorY + 5, k = 5; yy < H; k *= 1.25, yy += k) fl += `<path d="M0 ${n1(yy)}H${W}" stroke="#2a1406" stroke-width=".7" opacity=".4"/>`;
  s += f(fl, ...(floor === 'wood' ? ['wood', 'mt'] : ['mt', 'grit']));
  s += `<rect y="${floorY}" width="${W}" height="14" fill="#000" opacity=".16" filter="url(#b3)"/>`;
  if (skirting) s += `<rect y="${floorY - 5}" width="${W}" height="5" fill="${shade(wall, -0.3)}"/>`;
  return s;
}
// A window in the wall with louvres open on the outside world (a picture inside: pass outside())
function wallWindow(x, y, w, h, outside = '', frame = '#f4efe6', shutters = '#3a8a8a') {
  const c = clip(`<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`);
  let s = `<rect x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${h + 10}" fill="${shade(frame, -0.08)}"/><g clip-path="${c}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${lg([[0, '#8fc0e0'], [1, '#e8f0ea']])}"/>${outside}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" opacity=".12"/></g>`;
  s += `<path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="${frame}" stroke-width="2.4"/><rect x="${x - 2}" y="${y + h + 3}" width="${w + 4}" height="4" fill="${frame}"/>`;
  if (shutters) for (const sx of [x - 5 - w * 0.32, x + w + 5]) { s += f(`<rect x="${sx}" y="${y - 3}" width="${w * 0.32}" height="${h + 6}" fill="${vgrad(shutters)}"/>`, 'grit', 'peel'); for (let yy = y; yy < y + h + 2; yy += 3) s += `<path d="M${sx + 1} ${yy}h${w * 0.32 - 2}" stroke="#000" stroke-width=".6" opacity=".3"/>`; }
  // a patch of sunlight thrown on the floor/wall to the lower left
  s += `<rect x="${x - w * 0.5}" y="${y - 30}" width="${w * 2}" height="${h + 60}" fill="${rg([[0, '#fff6dc', 0.35], [1, '#fff6dc', 0]])}"/>`;
  s += `<path d="M${x} ${y + h + 8}h${w}l-60 ${H - y - h}h${-w * 1.2}z" fill="#fff3d0" opacity=".2" filter="url(#b8)"/>`;
  return s;
}
// A wooden table top seen from the front; returns the svg; the top surface runs from y-depth to y
function table(x, y, w, { depth = 16, col = '#7a4a2a', legs = true, front = 10 } = {}) {
  let s = shadow(x + w / 2 - 10, y + front + 60, w / 2, 6, 0.25);
  if (legs) s += `<rect x="${x + 8}" y="${y + front}" width="6" height="64" fill="${cyl(shade(col, -0.2))}"/><rect x="${x + w - 14}" y="${y + front}" width="6" height="64" fill="${cyl(shade(col, -0.2))}"/>`;
  s += f(`<path d="M${x + 8} ${y - depth}h${w - 16}l8 ${depth}h${-w}z" fill="${lg([[0, shade(col, 0.05)], [1, shade(col, 0.2)]])}"/>`, 'wood');
  s += f(`<rect x="${x}" y="${y}" width="${w}" height="${front}" fill="${vgrad(col, -0.05, -0.3)}"/>`, 'wood');
  return s;
}
// Shelves of books: spines in leather tones with gilt bands
function bookshelf(x, y, w, h, rows = 4, col = '#5a3a22') {
  let s = f(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${vgrad(col, -0.1, -0.3)}"/>`, 'wood');
  const rh = h / rows;
  for (let r = 0; r < rows; r++) {
    const by = y + r * rh + rh - 4;
    s += `<rect x="${x}" y="${by}" width="${w}" height="4" fill="${vgrad(shade(col, 0.1))}"/><rect x="${x}" y="${y + r * rh}" width="${w}" height="${rh}" fill="#000" opacity=".12"/>`;
    for (let bx = x + 3; bx < x + w - 6;) { const bw = R(4, 8), bh = R(rh * 0.6, rh * 0.86), c = pick(['#6a1f1a', '#1f3a5a', '#2f4a2a', '#5a3a1a', '#7a5a2a', '#3a2a3a', '#8a6a3a', '#1a1a1a']); s += `<rect x="${n1(bx)}" y="${n1(by - bh)}" width="${n1(bw)}" height="${n1(bh)}" fill="${cyl(c, 0.3)}"/><path d="M${n1(bx)} ${n1(by - bh + 4)}h${n1(bw)}M${n1(bx)} ${n1(by - 5)}h${n1(bw)}" stroke="#c9a85a" stroke-width=".7" opacity=".8"/>`; bx += bw + R(0, 1.2); if (rnd() < 0.06) bx += 8; }
  }
  return s;
}

// ---- Things
// Leo, a real burrowing owl (the cucú of the Dominican savanna): long legs, spotted brown back, pale barred breast,
// white brows, yellow eyes. s = 1 is about 50 px tall; flip faces left.
function owl(x, y, s = 1, flip = false) {
  s *= 1.3; // Leo reads as a speck on the library's cards below this; scenes keep their own scale numbers
  let spots = ''; for (let i = 0; i < 22; i++) { const a = R(0, Math.PI * 2), r = Math.sqrt(rnd()); spots += `<circle cx="${n1(Math.cos(a) * 9 * r)}" cy="${n1(-50 + Math.sin(a) * 6 * r)}" r="${n1(R(0.4, 0.8))}" fill="#f2e6cc"/>`; }
  for (let i = 0; i < 16; i++) spots += `<circle cx="${n1(R(7, 11.5))}" cy="${n1(R(-38, -18))}" r="${n1(R(0.5, 1))}" fill="#efe2c4"/>`;
  let bars = ''; for (let yy = -33; yy < -15; yy += 2.6) bars += `<path d="M${n1(R(-6.5, -4))} ${n1(yy + R(-0.5, 0.5))}q3 1 ${n1(R(4, 6))} 0M${n1(R(0.5, 2))} ${n1(yy + R(-0.5, 0.5))}q3 1 ${n1(R(3.5, 5))} 0" stroke="#7a5a3a" stroke-width=".9" fill="none" opacity=".8"/>`;
  const eye = (ex) => `<circle cx="${ex}" cy="-50" r="3.4" fill="${rg([[0, '#fff27a'], [0.6, '#f5c400'], [1, '#b88a00']])}"/><circle cx="${ex + 0.3}" cy="-50" r="1.8" fill="#0d0d0b"/><circle cx="${ex + 1.1}" cy="-51" r=".6" fill="#fff"/>`;
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${shadow(-4, 0, 11, 2, 0.4)}
<path d="M-3 0v-14M3 0v-14" stroke="#cfc3a6" stroke-width="1.6"/><path d="M-5.5 0h5M.5 0h5" stroke="#bfb396" stroke-width="1.1" stroke-linecap="round"/>
<path d="M-11-16C-14-26-13-38-7-43L7-43C13-38 14-26 11-16C7-11-7-11-11-16Z" fill="${lg([[0, '#5a4330'], [0.6, '#7d5f42'], [1, '#9a7a56']], 0, 0, 1, 0)}"/>
<path d="M-7-17C-9-25-8-34-3-38L3-38C8-34 9-25 7-17C3-14-3-14-7-17Z" fill="${lg([[0, '#e7dcc2'], [1, '#d4c4a0']])}"/>${bars}
<path d="M7-40C12-36 13-26 10-16L6-15C8-24 8-32 5-39Z" fill="#6a4e36"/>${spots}
<ellipse cx="0" cy="-50" rx="11.5" ry="9.5" fill="${lg([[0, '#5a4330'], [1, '#8a6a48']], 0, 0, 1, 0)}"/>
<ellipse cx="-4.4" cy="-49.4" rx="4.6" ry="4.2" fill="#d8c7a2"/><ellipse cx="4.4" cy="-49.4" rx="4.6" ry="4.2" fill="#e2d2ae"/>
<path d="M-8.5-54q4.2-3.4 7.8-.6M8.5-54q-4.2-3.4-7.8-.6" stroke="#fbf6ea" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M-5-43.4q5 2.6 10 0" stroke="#fbf6ea" stroke-width="1.8" fill="none"/>
${eye(-4.4)}${eye(4.4)}<path d="M-1.1-47.6L0-44.2L1.1-47.6Z" fill="#9a8a5a"/></g>`;
}
// A sheet of paper (or a few), with typed lines; title: a heading line in navy
function paper(x, y, w = 60, h = 80, rot = 0, { lines = 9, title = true, stamp = null, sig = false, col = '#fbf8f0' } = {}) {
  let s = `<rect x="2" y="3" width="${w}" height="${h}" fill="#000" opacity=".25" filter="url(#b2)"/>` + f(`<rect width="${w}" height="${h}" fill="${lg([[0, col], [1, shade(col, -0.06)]], 0, 0, 1, 1)}"/>`, 'paper');
  if (title) s += `<rect x="${w * 0.2}" y="7" width="${w * 0.6}" height="2.6" fill="#2a3a5a" opacity=".8"/>`;
  for (let i = 0; i < lines; i++) { const ly = 15 + i * ((h - 24) / lines); if (ly > h - 8) break; s += `<rect x="6" y="${n1(ly)}" width="${n1((w - 12) * (i === lines - 1 ? 0.5 : R(0.82, 1)))}" height="1.3" fill="#4a4a4a" opacity=".55"/>`; }
  if (sig) s += `<path d="M${w * 0.5} ${h - 8}q4-8 7-1t6-2t6 0" stroke="#1f2a5a" stroke-width=".9" fill="none"/>`;
  if (stamp) s += `<circle cx="${w * 0.25}" cy="${h - 12}" r="7" fill="none" stroke="${stamp}" stroke-width="1.3" opacity=".75"/><circle cx="${w * 0.25}" cy="${h - 12}" r="4.6" fill="none" stroke="${stamp}" stroke-width=".6" opacity=".7"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot})">${s}</g>`;
}
// A closed book lying flat (w × h as seen), or standing (stand = true: the spine faces us)
function book(x, y, w, h, col = '#6a1f1a', { rot = 0, pages = 4, gilt = true } = {}) {
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="2" y="3" width="${w}" height="${h}" fill="#000" opacity=".3" filter="url(#b2)"/>${f(`<rect width="${w}" height="${h}" rx="1" fill="${vgrad(col, 0.12, -0.2)}"/>`, 'grit')}<rect x="2" y="${h}" width="${w - 3}" height="${pages}" fill="${lg([[0, '#efe6d0'], [1, '#c9bca0']])}"/>${gilt ? `<rect x="4" y="3" width="${w - 8}" height="${h - 6}" fill="none" stroke="#c9a85a" stroke-width=".7" opacity=".8"/>` : ''}</g>`;
}
// An open book on a surface
function openBook(x, y, w = 110, h = 60, col = '#5a1a14') {
  let s = shadow(x + w / 2 - 6, y + h + 4, w / 2 + 4, 6, 0.4) + `<path d="M${x - 3} ${y + 4}Q${x + w / 4} ${y - 2} ${x + w / 2} ${y + 6}Q${x + w * 0.75} ${y - 2} ${x + w + 3} ${y + 4}V${y + h + 6}Q${x + w * 0.75} ${y + h} ${x + w / 2} ${y + h + 8}Q${x + w / 4} ${y + h} ${x - 3} ${y + h + 6}z" fill="${vgrad(col)}"/>`;
  s += f(`<path d="M${x} ${y + 2}Q${x + w / 4} ${y - 4} ${x + w / 2} ${y + 4}V${y + h + 4}Q${x + w / 4} ${y + h - 4} ${x} ${y + h + 2}z" fill="${lg([[0, '#f6efdc'], [0.85, '#efe6cc'], [1, '#cfc2a2']], 0, 0, 1, 0)}"/><path d="M${x + w} ${y + 2}Q${x + w * 0.75} ${y - 4} ${x + w / 2} ${y + 4}V${y + h + 4}Q${x + w * 0.75} ${y + h - 4} ${x + w} ${y + h + 2}z" fill="${lg([[0, '#cfc2a2'], [0.15, '#efe6cc'], [1, '#faf4e4']], 0, 0, 1, 0)}"/>`, 'paper');
  for (let i = 0; i < 10; i++) { const ly = y + 10 + i * ((h - 14) / 10); s += `<path d="M${x + 6} ${n1(ly)}q${w / 8} -2 ${w / 2 - 14} 2M${x + w / 2 + 8} ${n1(ly + 2)}q${w / 8} -3 ${w / 2 - 14} -1" stroke="#4a4a4a" stroke-width=".9" opacity=".45" fill="none"/>`; }
  return s;
}
const ribbon = (x, y, len = 26, c1 = '#002d62', c2 = '#ce1126') => `<path d="M${x} ${y}v${len}l2.5-3 2.5 3v${-len}z" fill="${c1}"/><path d="M${x + 6} ${y}v${len - 4}l2.5-3 2.5 3v${-len + 4}z" fill="${c2}"/>`;
// A desk lamp throwing a warm pool of light
const lamp = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="18" cy="10" r="70" fill="${rg([[0, '#ffe2a0', 0.45], [1, '#ffe2a0', 0]])}"/>${shadow(0, 0, 12, 2.5, 0.4)}<ellipse cx="0" cy="-2" rx="11" ry="3" fill="${cyl('#2a2a2a')}"/><path d="M0-3 L-6-40 L16-56" stroke="#3a3a3a" stroke-width="2.6" fill="none"/><path d="M8-62 l20 6 l-6 14 z" fill="${cyl('#1f3a2a', 0.4)}"/><ellipse cx="23" cy="-48" rx="5" ry="2.4" fill="#fff6d0" transform="rotate(24 23 -48)"/></g>`;
// A wall clock
const clock = (x, y, r = 16, t = [10, 10]) => { const [hh, mm] = t, ha = ((hh % 12) + mm / 60) * 30 - 90, ma = mm * 6 - 90, p = (a, l) => `${n1(Math.cos((a * Math.PI) / 180) * l)} ${n1(Math.sin((a * Math.PI) / 180) * l)}`; return `<g transform="translate(${x} ${y})">${shadow(-3, 4, r, r, 0.3)}<circle r="${r + 2.5}" fill="${cyl('#5a3a22', 0.4)}"/><circle r="${r}" fill="${rg([[0, '#fffdf6'], [1, '#e6ddc8']], 0.6, 0.35)}"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${p(i * 30, r * 0.78)}L${p(i * 30, r * 0.92)}" stroke="#222" stroke-width="${i % 3 ? 0.6 : 1.3}"/>`).join('')}<path d="M0 0L${p(ha, r * 0.5)}" stroke="#1a1a1a" stroke-width="1.6" stroke-linecap="round"/><path d="M0 0L${p(ma, r * 0.76)}" stroke="#1a1a1a" stroke-width="1" stroke-linecap="round"/><circle r="1.2" fill="#8a1a1a"/></g>`; };
// The greca, the Dominican stovetop coffee pot, in aluminium
const greca = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-4, 0, 14, 3, 0.4)}<path d="M-12 0 L-9-20 H9 L12 0z" fill="${cyl('#b8c0c6', 0.4)}"/><path d="M-9-20 L-12-23 H12 L9-20z" fill="#7d878e"/><path d="M-9-23 L-7-40 H7 L9-23z" fill="${cyl('#c9d0d5', 0.4)}"/><path d="M-7-40 Q0-46 7-40z" fill="#8d979e"/><circle cx="0" cy="-45" r="2.2" fill="#1f2224"/><path d="M10-34 q9 2 8 12 q-1 5-6 5" stroke="#1f2224" stroke-width="3" fill="none"/><path d="M-9-35 l-7-3" stroke="#8d979e" stroke-width="2.4"/><path d="M-3-50 q-3-5 0-10 M3-52 q3-5 0-10" stroke="#fff" stroke-width="1.2" fill="none" opacity=".5" filter="url(#b1)"/></g>`;
// A coffee cup on a saucer
const cup = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 12, 2.5, 0.35)}<ellipse cx="0" cy="-1" rx="11" ry="2.6" fill="${cyl('#f2eee6', 0.2)}"/><path d="M-7-12 Q-7-2 0-2 Q7-2 7-12z" fill="${cyl('#f6f2ea', 0.25)}"/><ellipse cx="0" cy="-12" rx="7" ry="1.8" fill="#3a2212"/><path d="M7-10 q4 0 3 4 q-1 2-4 1" stroke="#eae4d8" stroke-width="1.3" fill="none"/></g>`;
// A pen / fountain pen lying at an angle
const pen = (x, y, len = 40, rot = -20, c = '#1a1a1a') => `<g transform="translate(${x} ${y}) rotate(${rot})">${shadow(len / 2, 3, len / 2, 1.5, 0.35)}<rect x="0" y="-1.8" width="${len}" height="3.6" rx="1.6" fill="${lg([[0, shade(c, 0.4)], [0.5, c], [1, shade(c, -0.3)]])}"/><path d="M${len} -1.6 l7 1.6 -7 1.6z" fill="#c9a85a"/><rect x="${len * 0.3}" y="-2" width="2" height="4" fill="#c9a85a"/></g>`;
// A rubber stamp with its handle, and an ink pad
const stampTool = (x, y, s = 1, ink = '#1f3a7a') => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-2, 0, 14, 3, 0.4)}<rect x="-11" y="-6" width="22" height="6" rx="1" fill="${cyl('#3a3a3a')}"/><rect x="-11" y="-1.5" width="22" height="1.5" fill="${ink}"/><path d="M-3-6 L-4-16 Q0-22 4-16 L3-6z" fill="${cyl('#6a3a1a', 0.4)}"/><ellipse cx="0" cy="-20" rx="6" ry="5" fill="${ball('#7a4a22')}"/></g>
<g transform="translate(${x + 30 * s} ${y}) scale(${s})">${shadow(0, 0, 16, 3, 0.35)}<rect x="-15" y="-5" width="30" height="5" rx="1" fill="${cyl('#2a2a2a')}"/><rect x="-13" y="-6" width="26" height="1.8" fill="${ink}"/></g>`;
// Gold coins in a stack
const coins = (x, y, n = 5, r = 9) => `<g transform="translate(${x} ${y})">${shadow(-2, 1, r + 3, 3, 0.4)}${Array.from({ length: n }, (_, i) => `<ellipse cx="${n1(R(-0.8, 0.8))}" cy="${-i * 2.6}" rx="${r}" ry="${r * 0.32}" fill="${cyl('#c9a040', 0.4)}"/><ellipse cx="0" cy="${-i * 2.6 - 1}" rx="${r}" ry="${r * 0.32}" fill="${lg([[0, '#f2d27a'], [1, '#b8902e']], 0, 0, 1, 1)}"/>`).join('')}</g>`;
// Banknotes: a fanned stack, in the colours of peso notes but no portraits or seals
const notes = (x, y, n = 4, rot = -8, pal = ['#7a5a8a', '#3a7a5a', '#a86a3a', '#4a6a9a']) => `<g transform="translate(${x} ${y})">${Array.from({ length: n }, (_, i) => `<g transform="rotate(${rot + i * 7})"><rect x="0" y="-14" width="56" height="26" rx="1.5" fill="#000" opacity=".2" filter="url(#b1)"/><rect x="-1" y="-16" width="56" height="26" rx="1.5" fill="${lg([[0, shade(pal[i % pal.length], 0.35)], [1, pal[i % pal.length]]], 0, 0, 1, 1)}"/><rect x="3" y="-12" width="48" height="18" rx="1" fill="none" stroke="#fff" stroke-width=".5" opacity=".5"/><circle cx="40" cy="-3" r="6" fill="#fff" opacity=".22"/><rect x="6" y="-9" width="16" height="2" fill="#fff" opacity=".4"/></g>`).join('')}</g>`;
// An envelope, closed
const envelope = (x, y, w = 50, h = 32, rot = 0, col = '#efe2bf') => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="2" y="3" width="${w}" height="${h}" fill="#000" opacity=".25" filter="url(#b2)"/>${f(`<rect width="${w}" height="${h}" fill="${lg([[0, col], [1, shade(col, -0.08)]], 0, 0, 1, 1)}"/>`, 'paper')}<path d="M0 0 L${w / 2} ${h * 0.55} L${w} 0" stroke="${shade(col, -0.25)}" stroke-width=".8" fill="none"/><path d="M0 ${h} L${w * 0.38} ${h * 0.45}M${w} ${h} L${w * 0.62} ${h * 0.45}" stroke="${shade(col, -0.18)}" stroke-width=".6"/></g>`;
// A calculator
const calculator = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="2" y="3" width="40" height="56" rx="4" fill="#000" opacity=".3" filter="url(#b2)"/><rect width="40" height="56" rx="4" fill="${vgrad('#2a2c30', 0.15, -0.2)}"/><rect x="4" y="4" width="32" height="11" rx="1" fill="${lg([[0, '#b8c4a8'], [1, '#98a688']])}"/><text x="34" y="13" font-family="DejaVu Sans Mono, monospace" font-size="7" fill="#2a3a2a" text-anchor="end">18%</text>${Array.from({ length: 16 }, (_, i) => `<rect x="${4 + (i % 4) * 8.2}" y="${19 + Math.floor(i / 4) * 9}" width="6.4" height="6.4" rx="1" fill="${i === 15 ? '#c9561e' : i % 4 === 3 ? '#5a5e66' : '#e6e2d8'}"/>`).join('')}</g>`;
// A mobile phone lying or standing; screen: inner svg drawn in a 0..w × 0..h box
const phone = (x, y, w = 40, h = 80, screen = '', rot = 0) => { const c = clip(`<rect x="3" y="5" width="${w - 6}" height="${h - 10}" rx="2"/>`); return `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="3" y="4" width="${w}" height="${h}" rx="6" fill="#000" opacity=".35" filter="url(#b3)"/><rect width="${w}" height="${h}" rx="6" fill="${lg([[0, '#3a3c40'], [1, '#121314']], 0, 0, 1, 1)}"/><rect x="3" y="5" width="${w - 6}" height="${h - 10}" rx="2" fill="${lg([[0, '#1f3a5a'], [1, '#0f1c2c']])}"/><g clip-path="${c}">${screen}<path d="M0 0L${w} ${h * 0.5}V0z" fill="#fff" opacity=".07"/></g></g>`; };
// A padlock (closed)
const padlock = (x, y, s = 1, c = '#c9a040') => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-2, 0, 12, 2, 0.35)}<path d="M-7-14 V-21 a7 7 0 0 1 14 0 V-14" stroke="#b8c0c6" stroke-width="3" fill="none"/><rect x="-10" y="-15" width="20" height="15" rx="2" fill="${cyl(c, 0.4)}"/><circle cx="0" cy="-9" r="1.8" fill="#3a2a10"/><path d="M0-8v4" stroke="#3a2a10" stroke-width="1.2"/></g>`;
// Keys on a ring
const keys = (x, y, s = 1, rot = 20) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${shadow(10, 4, 18, 3, 0.3)}<circle r="6" fill="none" stroke="#b8c0c6" stroke-width="1.4"/><g transform="rotate(10)"><circle cx="13" cy="0" r="5" fill="none" stroke="#c9a040" stroke-width="2.6"/><path d="M18 0h18v3M30 0v3.5M26 0v2.5" stroke="#c9a040" stroke-width="2.4" fill="none"/></g><g transform="rotate(70)"><circle cx="12" cy="0" r="4.5" fill="none" stroke="#9aa3aa" stroke-width="2.4"/><path d="M16 0h14v2.5M25 0v3" stroke="#9aa3aa" stroke-width="2.2" fill="none"/></g></g>`;
// A plastic chair (the white one of every colmado), a wooden one, a bench
const plasticChair = (x, y, s = 1, c = '#f1f0ea') => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-3, 0, 16, 3, 0.35)}<path d="M-13 0L-11-20M13 0L11-20M-8 0L-7-18M8 0L7-18" stroke="${shade(c, -0.12)}" stroke-width="3"/><path d="M-15-24h30l-2 5h-26z" fill="${vgrad(c, 0.05, -0.15)}"/><path d="M-13-24Q-15-50 0-50Q15-50 13-24z" fill="${cyl(c, 0.2)}"/><path d="M-8-43h16M-8-37h16M-8-31h16" stroke="${shade(c, -0.18)}" stroke-width="1.6"/></g>`;
const woodChair = (x, y, s = 1, c = '#6a4226') => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-3, 0, 14, 3, 0.35)}<path d="M-11 0v-50M11 0v-22M-6 0v-20M6 0v-20" stroke="${c}" stroke-width="2.6"/><rect x="-13" y="-24" width="26" height="4" fill="${vgrad(c)}"/><path d="M-11-48h10M-11-40h10M-11-32h10" stroke="${c}" stroke-width="2"/></g>`;
// A rocking chair (mecedora) of wood and woven cane
const mecedora = (x, y, s = 1, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${shadow(0, 2, 26, 3, 0.35)}<path d="M-26 0Q0 8 26-2" stroke="#5a3a22" stroke-width="3" fill="none"/><path d="M-16 2V-24M12 1V-24M-16-24L-22-70M-14-24H14" stroke="#5a3a22" stroke-width="3" fill="none"/><path d="M-15-26 L-21-66 L-10-68 L-6-27z" fill="#c9a86a" opacity=".85"/><path d="M-12-26h24v-4h-24z" fill="#c9a86a"/>${Array.from({ length: 8 }, (_, i) => `<path d="M${-14 - i * 0.7} ${-30 - i * 4.6}h8" stroke="#8a6a3a" stroke-width=".5"/>`).join('')}<path d="M-20-44H10q4 0 4 6" stroke="#5a3a22" stroke-width="2.4" fill="none"/></g>`;
// A wooden bench (park or waiting room)
const bench = (x, y, w = 70, s = 1, c = '#7a4a2a') => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(w / 2 - 6, 0, w / 2, 3, 0.35)}<path d="M4 0v-14M${w - 4} 0v-14" stroke="#2a2a2a" stroke-width="3"/>${f(`<rect y="-16" width="${w}" height="4" fill="${vgrad(c)}"/><rect y="-30" width="${w}" height="4" fill="${vgrad(c)}"/><rect y="-24" width="${w}" height="4" fill="${vgrad(c)}"/>`, 'wood')}<path d="M6-14V-30M${w - 6}-14V-30" stroke="#2a2a2a" stroke-width="2"/></g>`;
// A rooster, a hen
function rooster(x, y, s = 1, flip = false) {
  let tail = ''; for (let i = 0; i < 9; i++) tail += `<path d="M-10-22Q${n1(-22 - i * 2)} ${n1(-40 - i * 2)} ${n1(-14 - i * 3)} ${n1(-46 + i * 4)}" stroke="${pick(['#0f2a22', '#1f4a3a', '#123a4a', '#0a1a14', '#2f5a2a'])}" stroke-width="${n1(R(1.6, 2.6))}" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${shadow(0, 0, 14, 2.5, 0.35)}<path d="M-3 0v-9M4 0v-9" stroke="#c9a030" stroke-width="1.8"/>${tail}<path d="M-14-22Q-12-8 2-8Q14-8 16-20Q10-28 0-24z" fill="${lg([[0, '#8a2a10'], [1, '#c9561e']], 0, 0, 1, 1)}"/>
<path d="M8-22Q11-38 18-40Q24-37 21-27z" fill="${lg([[0, '#e0782a'], [1, '#f2a040']], 0, 0, 1, 0)}"/><path d="M-4-18q8-6 16-2" stroke="#3a1a0a" stroke-width="1" fill="none" opacity=".4"/><circle cx="17.5" cy="-35" r="1.2" fill="#1a1208"/><path d="M22-35 l5 1.6 -5 1.6z" fill="#d9b040"/>
<path d="M14-41q1.6-5 4-2q1.6-4.6 3.6 0q2-3 2.4 1.6z" fill="#c8141e"/><path d="M21-31q2 4-1 5" stroke="#c8141e" stroke-width="2" fill="none"/></g>`;
}
// A goat (chivo) grazing
const goat = (x, y, s = 1, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${shadow(0, 0, 26, 3, 0.35)}<path d="M-18 0v-14M-11 0v-14M10 0v-14M17 0v-14" stroke="#4a3a2a" stroke-width="3"/><ellipse cx="0" cy="-21" rx="24" ry="11" fill="${lg([[0, '#efe6d6'], [1, '#c9bca4']])}"/><ellipse cx="-8" cy="-22" rx="9" ry="7" fill="#7a5a3a" opacity=".85" filter="url(#b05)"/>
<path d="M20-26Q32-26 36-14Q36-10 32-10Q24-16 18-18z" fill="${lg([[0, '#efe6d6'], [1, '#bfb29a']])}"/><path d="M24-26q-2-8 5-12M27-25q3-7 9-7" stroke="#6a5a42" stroke-width="1.8" fill="none"/><path d="M22-22q-6 2-7 6" stroke="#d9ccb4" stroke-width="2.4" fill="none"/><circle cx="29" cy="-19" r="1" fill="#1a1208"/><path d="M33-11q1 5-2 7" stroke="#e6dccb" stroke-width="2" fill="none"/></g>`;
// A dog (a Dominican street dog, the viralata), sitting; a cat
const dog = (x, y, s = 1, flip = false, c = '#b8844a') => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${shadow(0, 0, 20, 3, 0.38)}<path d="M-14-2Q-20-16-10-26Q-2-30 6-24L10-4Q4 2-14-2z" fill="${lg([[0, shade(c, -0.25)], [1, shade(c, 0.1)]], 0, 0, 1, 0)}"/><path d="M-16-4q-10 0-10-6" stroke="${shade(c, -0.2)}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M4-4v-14M9-4v-14" stroke="${c}" stroke-width="3.4"/><path d="M2 0h4M7 0h4" stroke="${shade(c, -0.2)}" stroke-width="2"/>
<path d="M2-26Q2-40 12-40Q20-40 21-33L27-30Q27-26 22-25Q16-22 8-22z" fill="${lg([[0, shade(c, -0.1)], [1, shade(c, 0.2)]], 0, 0, 1, 0)}"/><path d="M6-38l-3-9 7 5z" fill="${shade(c, -0.35)}"/><circle cx="14" cy="-34" r="1.3" fill="#120c06"/><circle cx="26.4" cy="-30" r="1.4" fill="#120c06"/><path d="M22-26q-2 2-5 1" stroke="#3a2010" stroke-width=".7" fill="none"/></g>`;
const cat = (x, y, s = 1, flip = false, c = '#e0a060') => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${shadow(0, 0, 12, 2, 0.35)}<path d="M-8 0Q-12-12-4-18Q4-20 7-12L8 0z" fill="${lg([[0, shade(c, -0.25)], [1, shade(c, 0.1)]], 0, 0, 1, 0)}"/><path d="M-8-1q-8 2-9-8" stroke="${shade(c, -0.15)}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="4" cy="-21" r="6" fill="${lg([[0, shade(c, -0.1)], [1, shade(c, 0.2)]], 0, 0, 1, 0)}"/><path d="M0-25l-1-6 4 3zM6-26l2-6 2 5z" fill="${shade(c, -0.2)}"/><path d="M2-22h1.6M6-22h1.6" stroke="#2a3a10" stroke-width="1.2"/><path d="M-4-10q4 2 8 0M-3-14q4 2 8 0" stroke="${shade(c, -0.3)}" stroke-width=".7" fill="none"/></g>`;
// Cars and the guagua; c = body colour
function car(x, y, s = 1, c = '#8a1f1a', flip = false, kind = 'car') {
  const pickup = kind === 'pickup';
  const body = pickup ? 'M-46-8V-22L-40-26H-8L0-40H22L30-26H44L46-22V-8z' : 'M-46-8V-20Q-44-26-34-27L-22-28L-10-42H18L30-28L42-26Q47-24 47-18V-8z';
  const glass = pickup ? 'M2-37H20L26-27H-4z' : 'M-8-39H16L26-28H-18z';
  const wheel = (wx) => `<circle cx="${wx}" cy="-8" r="9" fill="${rg([[0, '#3a3a3a'], [0.7, '#1a1a1a'], [1, '#0a0a0a']])}"/><circle cx="${wx}" cy="-8" r="5" fill="${rg([[0, '#e6e6e6'], [1, '#8a8e92']], 0.6, 0.4)}"/><circle cx="${wx}" cy="-8" r="1.4" fill="#5a5e62"/>`;
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${shadow(0, 0, 50, 4, 0.55)}<path d="${body}" fill="${lg([[0, shade(c, 0.35)], [0.35, c], [0.7, shade(c, -0.15)], [1, shade(c, -0.4)]])}"/><path d="${glass}" fill="${lg([[0, '#9ab8c8'], [0.5, '#3a5060'], [1, '#1a2530']], 0, 0, 1, 1)}"/><path d="M-46-17H47" stroke="#000" stroke-width=".6" opacity=".35"/><path d="M-42-24H40" stroke="#fff" stroke-width=".8" opacity=".35"/><rect x="40" y="-22" width="6" height="3" rx="1" fill="#fff4d0"/><rect x="-46" y="-21" width="3" height="3" fill="#b01a1a"/>${wheel(-30)}${wheel(30)}</g>`;
}
function guagua(x, y, s = 1, c = '#e8c340', stripe = '#c8141e') {
  const wheel = (wx) => `<circle cx="${wx}" cy="-9" r="10" fill="${rg([[0, '#3a3a3a'], [0.7, '#1a1a1a'], [1, '#0a0a0a']])}"/><circle cx="${wx}" cy="-9" r="5" fill="${rg([[0, '#e6e6e6'], [1, '#8a8e92']], 0.6, 0.4)}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 80, 5, 0.55)}${f(`<path d="M-80-12V-58Q-80-64-72-64H54Q66-64 72-50L80-30V-12z" fill="${lg([[0, shade(c, 0.3)], [0.4, c], [1, shade(c, -0.35)]])}"/>`, 'grit')}
<rect x="-80" y="-32" width="160" height="6" fill="${stripe}"/><rect x="-80" y="-25" width="160" height="2" fill="#1f3a7a"/>${[-72, -46, -20, 6, 32].map((wx) => `<rect x="${wx}" y="-58" width="22" height="18" rx="2" fill="${lg([[0, '#8aa8b8'], [0.5, '#2a3a48'], [1, '#121a22']], 0, 0, 1, 1)}"/>`).join('')}<path d="M58-58H66L76-40H58z" fill="${lg([[0, '#8aa8b8'], [1, '#1a2530']], 0, 0, 1, 1)}"/>
<path d="M-66-64v-8h70v8" stroke="#2a2a2a" stroke-width="1.6" fill="none"/>${f(`<rect x="-60" y="-78" width="34" height="12" rx="2" fill="${vgrad('#4a6a8a')}"/><rect x="-22" y="-76" width="22" height="10" rx="2" fill="${vgrad('#8a5a3a')}"/>`, 'grit')}<rect x="74" y="-24" width="5" height="4" rx="1" fill="#fff4d0"/>${wheel(-52)}${wheel(50)}</g>`;
}
// A motorcycle (the motoconcho's), parked on its stand
const moto = (x, y, s = 1, c = '#b81a1a', flip = false) => { const wheel = (wx) => `<circle cx="${wx}" cy="-12" r="11" fill="none" stroke="#151515" stroke-width="4"/><circle cx="${wx}" cy="-12" r="7.6" fill="none" stroke="#9aa0a4" stroke-width=".6"/>${[0, 30, 60, 90, 120, 150].map((a) => `<path d="M${wx} -12l${n1(Math.cos((a * Math.PI) / 180) * 7.6)} ${n1(Math.sin((a * Math.PI) / 180) * 7.6)}M${wx} -12l${n1(-Math.cos((a * Math.PI) / 180) * 7.6)} ${n1(-Math.sin((a * Math.PI) / 180) * 7.6)}" stroke="#b8bec2" stroke-width=".4"/>`).join('')}<circle cx="${wx}" cy="-12" r="2" fill="#9aa0a4"/>`;
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${shadow(0, 0, 34, 3, 0.5)}${wheel(-26)}${wheel(28)}<path d="M-26-12L-8-24H14L28-12" stroke="#2a2a2a" stroke-width="3" fill="none"/><path d="M-6-26Q4-36 16-28L12-22H-4z" fill="${lg([[0, shade(c, 0.4)], [1, shade(c, -0.3)]])}"/><path d="M-24-30H0Q2-26-2-24H-22z" fill="${vgrad('#1a1a1a', 0.2)}"/><path d="M14-28L22-44M18-46h10" stroke="#2a2a2a" stroke-width="2.2" stroke-linecap="round"/><path d="M28-12L20-40" stroke="#5a5e62" stroke-width="2"/><path d="M-30-22L-14-20" stroke="#b8bec2" stroke-width="2.6"/><circle cx="24" cy="-38" r="2.6" fill="#fff4d0"/></g>`; };
// The barrio pole with its tangle of cables, transformer and meters
function pole(x, y, s = 1) {
  let cab = ''; for (let i = 0; i < 9; i++) { const yy = R(-170, -120); cab += `<path d="M0 ${n1(yy)}Q${n1(R(-120, -60))} ${n1(yy + R(20, 50))} ${n1(R(-320, -200))} ${n1(yy + R(-10, 20))}M0 ${n1(yy + R(-6, 6))}Q${n1(R(60, 120))} ${n1(yy + R(20, 50))} ${n1(R(200, 320))} ${n1(yy + R(-10, 20))}" stroke="#141414" stroke-width="${n1(R(0.5, 1.1))}" fill="none"/>`; }
  cab += `<path d="M2-140q24 6 10 20q-16 8-6-10q12-10 14 4" stroke="#141414" stroke-width=".8" fill="none"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-16, 0, 20, 3, 0.35)}${f(`<path d="M-4 0L-2.6-180H2.6L4 0z" fill="${cyl('#9a958b', 0.35)}"/>`, 'grit', 'stain')}<rect x="-30" y="-172" width="60" height="4" fill="${cyl('#5a5e62')}"/><g transform="translate(9 -150)"><rect x="0" y="0" width="16" height="24" rx="4" fill="${cyl('#7a8288', 0.35)}"/><rect x="2" y="-4" width="3" height="5" fill="#3a3a3a"/><rect x="10" y="-4" width="3" height="5" fill="#3a3a3a"/></g>${cab}</g>`;
}
// A solar panel on a frame, a wind turbine
const solarPanel = (x, y, w = 60, h = 34, s = 1) => `<g transform="translate(${x} ${y}) scale(${s}) skewX(-16)"><rect x="2" y="3" width="${w}" height="${h}" fill="#000" opacity=".3" filter="url(#b2)"/><rect width="${w}" height="${h}" fill="${lg([[0, '#3a5a8a'], [0.45, '#1a2a4a'], [0.55, '#6a8ab0'], [1, '#14203a']], 0, 0, 1, 1)}"/>${Array.from({ length: 5 }, (_, i) => `<path d="M${(i + 1) * (w / 6)} 0v${h}" stroke="#a8b8c8" stroke-width=".5" opacity=".6"/>`).join('')}${Array.from({ length: 2 }, (_, i) => `<path d="M0 ${(i + 1) * (h / 3)}h${w}" stroke="#a8b8c8" stroke-width=".5" opacity=".6"/>`).join('')}<rect width="${w}" height="${h}" fill="none" stroke="#c9ced2" stroke-width="1.2"/></g>`;
const turbine = (x, y, s = 1, a = 20) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2.4 0L-1.2-100H1.2L2.4 0z" fill="${cyl('#e6e8ea', 0.25)}"/><g transform="translate(0 -102)">${[0, 120, 240].map((r) => `<path d="M0 0L-3-4Q0-60 2-64L3-4z" fill="${cyl('#f2f4f4', 0.25)}" transform="rotate(${a + r})"/>`).join('')}<circle r="3" fill="${ball('#e6e8ea')}"/></g></g>`;
// A plane taking off
const plane = (x, y, s = 1, rot = -10) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-46 0Q-46-6-38-7H34Q46-6 50 0Q46 5 34 5H-38Q-46 5-46 0z" fill="${lg([[0, '#ffffff'], [0.6, '#e6eaee'], [1, '#a8b0b8']])}"/><path d="M-6 2L-22 24H-14L12 3zM-6-4L-16-18H-10L8-5z" fill="${lg([[0, '#dfe4e8'], [1, '#9aa4ac']])}"/><path d="M-40-6L-48-22H-40L-30-6z" fill="#c9d0d6"/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${-28 + i * 5}" cy="-2" r=".9" fill="#2a3a4a"/>`).join('')}<path d="M40-4q5 1 7 4" stroke="#2a3a4a" stroke-width="1.4" fill="none"/></g>`;
// A suitcase, a passport (navy, gold lettering, no seal), an ID card (no face: a silhouette placeholder)
const suitcase = (x, y, s = 1, c = '#8a1f1a') => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 34, 4, 0.45)}<path d="M-10-50v-8h20v8" stroke="#2a2a2a" stroke-width="3" fill="none"/>${f(`<rect x="-32" y="-50" width="64" height="48" rx="5" fill="${lg([[0, shade(c, 0.25)], [1, shade(c, -0.3)]], 0, 0, 1, 1)}"/>`, 'grit')}<path d="M-32-28H32" stroke="#000" stroke-width="1" opacity=".3"/><path d="M-18-50v48M18-50v48" stroke="${shade(c, -0.3)}" stroke-width="1.6"/><circle cx="-24" cy="0" r="2.4" fill="#1a1a1a"/><circle cx="24" cy="0" r="2.4" fill="#1a1a1a"/></g>`;
const passport = (x, y, rot = -8, s = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="2" y="3" width="34" height="48" rx="2" fill="#000" opacity=".3" filter="url(#b2)"/>${f(`<rect width="34" height="48" rx="2" fill="${vgrad('#1f2f5a', 0.12, -0.2)}"/>`, 'grit')}<rect x="7" y="6" width="20" height="2" fill="#c9a85a"/><circle cx="17" cy="22" r="7" fill="none" stroke="#c9a85a" stroke-width="1"/><rect x="8" y="36" width="18" height="1.6" fill="#c9a85a"/><rect x="11" y="40" width="12" height="1.4" fill="#c9a85a"/></g>`;
const idCard = (x, y, rot = 0, s = 1, band = '#1f3a7a') => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="2" y="3" width="64" height="40" rx="3" fill="#000" opacity=".3" filter="url(#b2)"/><rect width="64" height="40" rx="3" fill="${lg([[0, '#f6f2ea'], [1, '#d9e2ea']], 0, 0, 1, 1)}"/><rect width="64" height="7" rx="2" fill="${band}"/><rect x="5" y="11" width="18" height="23" rx="1" fill="#c9cfd6"/><path d="M7 15q7 4 14 0M7 20q7 4 14 0M7 25q7 4 14 0M7 30q7 4 14 0" stroke="#aab3bd" stroke-width=".7" fill="none"/>${[13, 18, 23, 28].map((yy, i) => `<rect x="27" y="${yy}" width="${[30, 24, 28, 18][i]}" height="2" fill="#5a6470" opacity=".6"/>`).join('')}<circle cx="54" cy="33" r="4" fill="none" stroke="#a8b4c0" stroke-width=".8"/></g>`;
// The scales of justice in brass
const scales = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-4, 0, 34, 4, 0.4)}<path d="M-22 0h44l-4-7h-36z" fill="${cyl('#8a6a2a', 0.4)}"/><rect x="-2.4" y="-96" width="4.8" height="90" fill="${cyl('#c9a040', 0.45)}"/><circle cx="0" cy="-99" r="4" fill="${ball('#d9b050')}"/><path d="M-50-88H50" stroke="#c9a040" stroke-width="3.6" stroke-linecap="round"/>
<path d="M-50-88L-66-46M-50-88L-34-46M50-88L34-50M50-88L66-50" stroke="#8a6a2a" stroke-width=".8"/><path d="M-70-46a20 8 0 0 0 40 0z" fill="${cyl('#c9a040', 0.5)}"/><path d="M30-50a20 8 0 0 0 40 0z" fill="${cyl('#c9a040', 0.5)}"/></g>`;
// A judge's gavel and its block
const gavel = (x, y, s = 1, rot = -25) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 26, 3, 0.4)}<ellipse cx="0" cy="-3" rx="14" ry="4" fill="${cyl('#5a3218', 0.4)}"/><rect x="-14" y="-6" width="28" height="4" fill="${cyl('#4a2810', 0.4)}"/><g transform="translate(8 -14) rotate(${rot})"><rect x="0" y="-1.6" width="38" height="3.2" rx="1.5" fill="${vgrad('#6a3a1a', 0.3)}"/><rect x="-6" y="-7" width="12" height="14" rx="2.5" fill="${cyl('#5a3218', 0.45)}"/><rect x="-6" y="-2" width="12" height="1.6" fill="#c9a040"/></g></g>`;
// A ballot box of clear plastic with folded ballots inside
const ballotBox = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 36, 4, 0.4)}<rect x="-30" y="-50" width="60" height="50" fill="#dfeaf0" opacity=".35"/>${Array.from({ length: 14 }, () => { const bx = n1(R(-26, 16)), by = n1(R(-14, -7)); return `<rect x="${bx}" y="${by}" width="10" height="6" fill="${pick(['#fbf8f0', '#efe9da', '#f6f2e6'])}" transform="rotate(${n1(R(-40, 40))} ${bx + 5} ${by + 3})" opacity=".95"/>`; }).join('')}<rect x="-30" y="-50" width="60" height="50" fill="none" stroke="#b8c8d2" stroke-width="1.2"/><path d="M-30-50l8-6h60l-8 6z" fill="#c9d6de" opacity=".8"/><rect x="-6" y="-54" width="16" height="2" fill="#2a3a4a"/><path d="M-28-48v46" stroke="#fff" stroke-width="2" opacity=".5"/></g>`;
// A cardboard archive box, a file folder tied with red tape (the expediente)
const archiveBox = (x, y, w = 40, h = 28, label = true) => `<g transform="translate(${x} ${y})">${f(`<rect y="${-h}" width="${w}" height="${h}" fill="${vgrad('#b8925e', 0.08, -0.18)}"/>`, 'grit', 'mt')}<path d="M0 ${-h}l-6-4h${w}l6 4z" fill="#9a7748"/><path d="M-6 ${-h - 4}V-4L0 0V${-h}z" fill="#8a6a3e"/>${label ? `<rect x="${w * 0.25}" y="${-h * 0.7}" width="${w * 0.5}" height="${h * 0.3}" fill="#f2ecdc"/><rect x="${w * 0.3}" y="${-h * 0.62}" width="${w * 0.4}" height="1.2" fill="#4a4a4a" opacity=".6"/>` : ''}<ellipse cx="${w / 2}" cy="${-h * 0.25}" rx="4" ry="2" fill="#5a4026"/></g>`;
const expediente = (x, y, w = 70, h = 14, rot = 0, c = '#d9c28a') => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="2" y="2" width="${w}" height="${h}" fill="#000" opacity=".3" filter="url(#b2)"/>${f(`<rect width="${w}" height="${h}" fill="${vgrad(c, 0.1, -0.15)}"/>`, 'paper')}${Array.from({ length: 4 }, (_, i) => `<path d="M2 ${3 + i * 2.6}h${w - 4}" stroke="#fbf8f0" stroke-width=".8" opacity=".8"/>`).join('')}<path d="M${w * 0.3} 0v${h}" stroke="#b81a1a" stroke-width="1.6"/><path d="M${w * 0.3} ${h / 2}q-6-4-3 6M${w * 0.3} ${h / 2}q6-4 3 6" stroke="#b81a1a" stroke-width="1.2" fill="none"/></g>`;
// A filing cabinet, open drawer optional
const cabinet = (x, y, w = 50, h = 110, open = false, c = '#7a8a8e') => { let s = shadow(x + w / 2 - 6, y, w / 2 + 6, 4, 0.4) + `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${cyl(c, 0.25)}"/>`; for (let i = 0; i < 4; i++) { const dy = y - h + 4 + i * (h - 8) / 4; s += `<rect x="${x + 3}" y="${dy}" width="${w - 6}" height="${(h - 8) / 4 - 3}" fill="${vgrad(c, 0.12, -0.1)}"/><rect x="${x + w / 2 - 7}" y="${dy + 6}" width="14" height="3" rx="1" fill="${cyl('#d9dcde')}"/><rect x="${x + w / 2 - 5}" y="${dy + 12}" width="10" height="5" fill="#f2ecdc"/>`; } if (open) { const dy = y - h + 4 + (h - 8) / 4; s += `<path d="M${x + 3} ${dy}l-12 8h${w - 6}l12-8z" fill="${shade(c, -0.3)}"/><rect x="${x - 9}" y="${dy + 8}" width="${w - 6}" height="${(h - 8) / 4 - 3}" fill="${vgrad(c, 0.15)}"/>${Array.from({ length: 8 }, (_, i) => `<path d="M${x - 6 + i * 4.6} ${dy + 9}l2-12h3l-2 12z" fill="${pick(['#d9c28a', '#c9b27a', '#e6d6a8', '#8ab0c8'])}"/>`).join('')}`; } return s; };
// A computer: laptop open with a screen picture (0..w × 0..h), a monitor
const laptop = (x, y, w = 90, screen = '', s = 1) => { const h = w * 0.62, c = clip(`<rect x="4" y="4" width="${w - 8}" height="${h - 8}"/>`); return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(w / 2, 0, w / 2 + 10, 5, 0.45)}<path d="M-8 0h${w + 16}l-6-8h${-w - 4}z" fill="${lg([[0, '#9aa0a6'], [1, '#c9ced2']])}"/><g transform="translate(0 ${-8 - h})"><rect width="${w}" height="${h}" rx="3" fill="#1a1c1e"/><rect x="4" y="4" width="${w - 8}" height="${h - 8}" fill="#0f1a26"/><g clip-path="${c}">${screen}</g><path d="M4 4L${w * 0.6} 4L4 ${h * 0.6}z" fill="#fff" opacity=".06"/></g></g>`; };
// Screen contents
const scrChart = (w, h, up = true) => { let p = '', yy = h * 0.6; for (let i = 0; i <= 12; i++) { yy += R(-h * 0.12, h * 0.1) * (up ? 1 : -0.6) - (up ? h * 0.025 : -h * 0.02); p += `${i ? 'L' : 'M'}${n1(6 + (i * (w - 12)) / 12)} ${n1(Math.max(8, Math.min(h - 8, yy)))}`; } return `<path d="${p}" stroke="${up ? '#3ad07a' : '#e04a3a'}" stroke-width="1.4" fill="none"/>${Array.from({ length: 4 }, (_, i) => `<path d="M6 ${10 + i * (h - 20) / 3}H${w - 6}" stroke="#fff" stroke-width=".3" opacity=".2"/>`).join('')}`; };
const scrLock = (w, h) => `<rect width="${w}" height="${h}" fill="${lg([[0, '#1f3a5a'], [1, '#0a1622']])}"/><g transform="translate(${w / 2} ${h / 2 + 8})"><path d="M-7-14V-20a7 7 0 0 1 14 0v6" stroke="#9ad0ff" stroke-width="2.4" fill="none"/><rect x="-10" y="-15" width="20" height="15" rx="2" fill="#9ad0ff"/></g>`;
const scrDoc = (w, h) => `<rect width="${w}" height="${h}" fill="#eef2f6"/><rect x="${w * 0.2}" y="6" width="${w * 0.6}" height="${h - 6}" fill="#fff"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${w * 0.25}" y="${12 + i * (h - 24) / 8}" width="${w * 0.5 * R(0.6, 1)}" height="1.4" fill="#5a6470" opacity=".6"/>`).join('')}<path d="M${w * 0.5} ${h - 12}q4-6 7-1t6-2" stroke="#1f3a8a" stroke-width="1" fill="none"/>`;
const scrAlert = (w, h) => `<rect width="${w}" height="${h}" fill="${lg([[0, '#2a1a1a'], [1, '#120a0a']])}"/><path d="M${w / 2} ${h / 2 - 14}l14 24h-28z" fill="#e0a020"/><rect x="${w / 2 - 1.2}" y="${h / 2 - 6}" width="2.4" height="9" fill="#2a1a0a"/><circle cx="${w / 2}" cy="${h / 2 + 6}" r="1.4" fill="#2a1a0a"/>`;
// The light bulb, the güira, the tambora, the guitar
const bulb = (x, y, s = 1, on = true) => `<g transform="translate(${x} ${y}) scale(${s})">${on ? `<circle r="60" fill="${rg([[0, '#fff2b0', 0.6], [1, '#fff2b0', 0]])}"/>` : ''}<path d="M0-40v20" stroke="#1a1a1a" stroke-width="1"/><path d="M-6-20h12v8h-12z" fill="${cyl('#a8acb0')}"/><circle cx="0" cy="2" r="15" fill="${on ? rg([[0, '#ffffff'], [0.4, '#fff6c8'], [1, '#f2d27a']]) : rg([[0, '#ffffff', 0.6], [1, '#c9d0d6', 0.5]])}" stroke="#e6e2d0" stroke-width=".5"/><path d="M-4 2q2-6 4 0t4 0" stroke="#c97a20" stroke-width="1" fill="none"/></g>`;
const guira = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${shadow(0, 2, 12, 3, 0.35)}<rect x="-10" y="-64" width="20" height="64" rx="10" fill="${cyl('#c9d0d5', 0.45)}"/>${Array.from({ length: 30 }, (_, i) => `<circle cx="${-6 + (i % 4) * 4}" cy="${-58 + Math.floor(i / 4) * 7.5}" r=".9" fill="#4a5056"/>`).join('')}<path d="M0-64q0-12 10-12" stroke="#9aa3aa" stroke-width="3" fill="none"/></g>`;
const tambora = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 30, 44, 5, 0.4)}${f(`<rect x="-38" y="-26" width="76" height="52" fill="${lg([[0, '#8a4a22'], [0.5, '#c97a3a'], [1, '#6a3216']])}"/>`, 'woodv')}<path d="M-36-24L-12 24L12-24L36 24" stroke="#efe0c0" stroke-width="1.6" fill="none"/><ellipse cx="-38" cy="0" rx="9" ry="26" fill="${lg([[0, '#efe2c4'], [1, '#c9b48a']], 0, 0, 1, 0)}" stroke="#4a2412" stroke-width="2.4"/><ellipse cx="38" cy="0" rx="9" ry="26" fill="${lg([[0, '#d9c8a0'], [1, '#f2e8d0']], 0, 0, 1, 0)}" stroke="#4a2412" stroke-width="2.4"/></g>`;
const guitar = (x, y, s = 1, rot = -14) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${shadow(0, 4, 24, 4, 0.35)}<rect x="-3" y="-110" width="6" height="66" fill="${vgrad('#3a2010')}"/><path d="M-4-120h8l1 10h-10z" fill="#2a1408"/>${f(`<path d="M0-48C-14-48-16-36-12-28C-22-22-24-2-12 4C-4 8 4 8 12 4C24-2 22-22 12-28C16-36 14-48 0-48z" fill="${lg([[0, '#c98a42'], [1, '#8a4a1a']], 0, 0, 1, 1)}"/>`, 'wood')}<circle cx="0" cy="-22" r="6" fill="#1a0e06"/><rect x="-6" y="-6" width="12" height="3" fill="#2a1408"/><path d="M-1.5-110V-4M1.5-110V-4" stroke="#e6e2d8" stroke-width=".35"/></g>`;
// A chalkboard with chalk lines
const chalkboard = (x, y, w = 150, h = 90, text = '') => `<g transform="translate(${x} ${y})"><rect x="3" y="4" width="${w}" height="${h}" fill="#000" opacity=".3" filter="url(#b3)"/>${f(`<rect width="${w}" height="${h}" fill="${vgrad('#6a4426')}"/>`, 'wood')}${f(`<rect x="5" y="5" width="${w - 10}" height="${h - 10}" fill="${lg([[0, '#2f4a3e'], [1, '#22382e']], 0, 0, 1, 1)}"/>`, 'mtL', 'grit')}${text ? `<text x="${w / 2}" y="${h / 2 + 8}" font-family="DejaVu Serif, Georgia" font-size="22" fill="#f2f2ea" opacity=".85" text-anchor="middle">${text}</text>` : ''}<rect x="${w * 0.6}" y="${h - 6}" width="12" height="2.4" fill="#fbfbf2"/></g>`;
// A school backpack, pencils, notebooks
const backpack = (x, y, s = 1, c = '#1f3a7a') => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 28, 4, 0.45)}<path d="M-10-60q10-14 20 0" stroke="${shade(c, -0.3)}" stroke-width="4" fill="none"/>${f(`<path d="M-26 0V-46Q-26-62 0-62Q26-62 26-46V0z" fill="${lg([[0, shade(c, -0.3)], [0.6, c], [1, shade(c, 0.2)]], 0, 0, 1, 0)}"/>`, 'grit')}<rect x="-18" y="-28" width="36" height="24" rx="6" fill="${vgrad(shade(c, 0.12))}"/><path d="M-18-22h36" stroke="#d9c040" stroke-width="1.4"/></g>`;
const pencil = (x, y, len = 50, rot = 20) => `<g transform="translate(${x} ${y}) rotate(${rot})">${shadow(len / 2, 3, len / 2, 1.4, 0.3)}<rect x="0" y="-2.2" width="${len}" height="4.4" fill="${lg([[0, '#f6d04a'], [0.5, '#e8b020'], [1, '#b8801a']])}"/><path d="M${len} -2.2l8 2.2-8 2.2z" fill="#e6c89a"/><path d="M${len + 5.4} -.8l2.6.8-2.6.8z" fill="#2a2a2a"/><rect x="-6" y="-2.2" width="6" height="4.4" fill="#e88a9a"/><rect x="-1" y="-2.4" width="2" height="4.8" fill="#b8bec2"/></g>`;
const notebook = (x, y, w = 50, h = 66, rot = -6, c = '#2a6a4a') => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="2" y="3" width="${w}" height="${h}" fill="#000" opacity=".3" filter="url(#b2)"/>${f(`<rect width="${w}" height="${h}" rx="1" fill="${vgrad(c, 0.12, -0.18)}"/>`, 'grit')}${Array.from({ length: Math.floor(h / 6) }, (_, i) => `<circle cx="3" cy="${4 + i * 6}" r="1.2" fill="#c9ced2"/>`).join('')}<rect x="${w * 0.3}" y="${h * 0.2}" width="${w * 0.55}" height="${h * 0.18}" fill="#f6f2e6"/></g>`;
// A crate of fruit (mangos, piñas, aguacates, chinolas)
function crate(x, y, w = 60, fruit = 'mango') {
  const pal = { mango: ['#e0a020', '#d9702a', '#c8b030'], aguacate: ['#3a5a22', '#2a4a1a'], pina: ['#c99a2a'], chinola: ['#d9b030', '#8a4a6a'], tomate: ['#c8281a', '#d9401a'], platano: ['#8fa03a', '#a8b040'], naranja: ['#e8862a', '#f09a3a'] }[fruit] || ['#e0a020'];
  let fr = ''; for (let i = 0; i < w / 5; i++) { const fx = R(4, w - 4), fy = R(-6, 2); fr += fruit === 'platano' ? `<path d="M${n1(fx - 8)} ${n1(fy)}q8 6 16 0" stroke="${pick(pal)}" stroke-width="4" fill="none" stroke-linecap="round"/>` : `<ellipse cx="${n1(fx)}" cy="${n1(fy)}" rx="${fruit === 'pina' ? 5 : 4.4}" ry="${fruit === 'pina' ? 7 : 3.8}" fill="${ball(pick(pal))}"/>`; }
  return `<g transform="translate(${x} ${y})">${shadow(w / 2 - 4, 0, w / 2 + 4, 3, 0.4)}<g transform="translate(0 -22)">${fr}</g>${f(`<rect y="-22" width="${w}" height="22" fill="${vgrad('#b8925e')}"/>`, 'woodv', 'grit')}${[0, 1, 2].map((i) => `<path d="M0 ${-20 + i * 7}h${w}" stroke="#6a4a26" stroke-width="1.4" opacity=".7"/>`).join('')}</g>`;
}
// A burlap sack (coffee, rice, cacao)
const sack = (x, y, s = 1, c = '#b89a6a', label = '') => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 22, 3, 0.4)}${f(`<path d="M-18 0Q-24-20-16-38Q-14-44-8-44H8Q14-44 16-38Q24-20 18 0Q0 4-18 0z" fill="${lg([[0, shade(c, -0.25)], [0.6, c], [1, shade(c, 0.12)]], 0, 0, 1, 0)}"/>`, 'grit', 'mt')}<path d="M-8-44q8-6 16 0" stroke="${shade(c, -0.35)}" stroke-width="2" fill="none"/>${label ? `<text x="0" y="-18" font-family="DejaVu Sans, Arial" font-size="7" font-weight="700" fill="#3a2a1a" opacity=".7" text-anchor="middle">${label}</text>` : ''}</g>`;
// A painted sign board on two posts or on a wall
const signBoard = (x, y, w, h, text, { bg = '#f4efe6', fg = '#b81a1a', posts = true, size = 11, rot = 0 } = {}) => `<g transform="translate(${x} ${y}) rotate(${rot})">${posts ? `<path d="M${w * 0.2} ${h}v40M${w * 0.8} ${h}v40" stroke="#6a4a2e" stroke-width="3"/>` : ''}<rect x="2" y="3" width="${w}" height="${h}" fill="#000" opacity=".3" filter="url(#b2)"/>${f(`<rect width="${w}" height="${h}" rx="1.5" fill="${vgrad(bg, 0.05, -0.1)}"/>`, 'grit', 'peel')}<text x="${w / 2}" y="${h / 2 + size * 0.36}" font-family="DejaVu Sans, Arial" font-size="${size}" font-weight="700" fill="${fg}" text-anchor="middle">${text}</text></g>`;
// Laundry on a line between two posts
const clothesline = (x1, x2, y, pal = ['#e88a9a', '#7ab0d8', '#f2d050', '#f4f2ec', '#9ad0a0']) => { let s = `<path d="M${x1} ${y + 50}v-50M${x2} ${y + 50}v-50" stroke="#6a4a2e" stroke-width="2.4"/><path d="M${x1} ${y}Q${(x1 + x2) / 2} ${y + 10} ${x2} ${y}" stroke="#3a3a3a" stroke-width=".7" fill="none"/>`; for (let i = 1; i < 5; i++) { const t = i / 5, cx = x1 + (x2 - x1) * t, cy = y + 10 * 4 * t * (1 - t) * 0.95, c = pal[i % pal.length]; s += f(`<path d="M${n1(cx - 8)} ${n1(cy)}h16l-1 ${n1(R(14, 22))}h-14z" fill="${lg([[0, shade(c, 0.1)], [1, shade(c, -0.2)]], 0, 0, 1, 0)}"/>`, 'grit') + `<path d="M${n1(cx - 6)} ${n1(cy - 1)}v3M${n1(cx + 6)} ${n1(cy - 1)}v3" stroke="#c9a060" stroke-width="1.2"/>`; } return s; };
// A boat (yola) on the water or the sand
const yola = (x, y, s = 1, c = '#2a7a9a') => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 2, 40, 4, 0.4)}<path d="M-40-14Q-20 0 0 0Q24 0 44-18L40-20H-38z" fill="${lg([[0, shade(c, 0.3)], [1, shade(c, -0.3)]])}"/><path d="M-38-20H40" stroke="#f2ecdc" stroke-width="2.4"/><path d="M-36-14Q0-6 40-17" stroke="#c8141e" stroke-width="1.4" fill="none"/></g>`;
// The dominó table with tiles
const dominoTable = (x, y, s = 1) => { let t = ''; for (let i = 0; i < 9; i++) { const tx = -34 + i * 8 + R(-1, 1), ty = -38 + R(-1.5, 1.5), r = i === 4 ? 90 : 0; t += `<g transform="translate(${n1(tx)} ${n1(ty)}) rotate(${r})"><rect x="-3.6" y="-2" width="7.2" height="4" rx=".8" fill="#fbf8ee" stroke="#2a2a2a" stroke-width=".3"/><path d="M0-2v4" stroke="#2a2a2a" stroke-width=".3"/><circle cx="-1.8" cy="0" r=".55" fill="#1a1a1a"/><circle cx="1.8" cy="-1" r=".55" fill="#1a1a1a"/><circle cx="1.8" cy="1" r=".55" fill="#1a1a1a"/></g>`; } return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 44, 4, 0.4)}<path d="M-36 0L-30-30M36 0L30-30M-24 0l-2-30M24 0l2-30" stroke="#4a2a14" stroke-width="3"/>${f(`<path d="M-40-36h80l4 6h-88z" fill="${lg([[0, '#8a5a32'], [1, '#6a4020']])}"/>`, 'wood')}${t}</g>`; };
// A loudspeaker tower (the colmado's bocina)
const speaker = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 18, 3, 0.45)}<rect x="-16" y="-56" width="32" height="56" rx="2" fill="${vgrad('#1a1a1c', 0.15, -0.1)}"/><circle cx="0" cy="-20" r="11" fill="${rg([[0, '#3a3a3e'], [0.7, '#121214'], [1, '#2a2a2e']])}"/><circle cx="0" cy="-20" r="3.6" fill="#2a2a2e"/><circle cx="0" cy="-45" r="6" fill="${rg([[0, '#3a3a3e'], [1, '#121214']])}"/></g>`;
// A traffic light on a pole
const trafficLight = (x, y, s = 1, on = 'red') => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-8, 0, 10, 2, 0.4)}<rect x="-2" y="-110" width="4" height="110" fill="${cyl('#5a5e62')}"/><rect x="-8" y="-140" width="16" height="40" rx="3" fill="${vgrad('#1f2224', 0.15)}"/>${[['red', '#e02a1a', -130], ['amber', '#f0a020', -120], ['green', '#2ad06a', -110]].map(([k, c, cy]) => `<circle cx="0" cy="${cy}" r="4" fill="${on === k ? c : shade(c, -0.7)}"/>${on === k ? `<circle cx="0" cy="${cy}" r="12" fill="${c}" opacity=".35" filter="url(#b3)"/>` : ''}`).join('')}</g>`;
// Sacks, barrels, a wheelbarrow, concrete blocks, rebar: the building site
const wheelbarrow = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 26, 3, 0.4)}<circle cx="18" cy="-7" r="7" fill="#1a1a1a"/><circle cx="18" cy="-7" r="2.4" fill="#8a8e92"/><path d="M-26-20L18-7M-20-2l2-16" stroke="#3a3a3a" stroke-width="2"/><path d="M-20-30h36l-6 16h-24z" fill="${lg([[0, '#3a7a4a'], [1, '#1f4a2a']])}"/><path d="M-18-30q16-6 32 0" fill="#8a8a82"/></g>`;
const blocks = (x, y, rows = 3, cols = 4) => { let s = shadow(x + cols * 9, y, cols * 10, 3, 0.4); for (let r = 0; r < rows; r++) for (let c = 0; c < cols - (r % 2); c++) s += f(`<rect x="${x + c * 18 + (r % 2) * 9}" y="${y - (r + 1) * 9}" width="17.4" height="8.6" fill="${vgrad('#a8a49a', 0.06, -0.1)}"/>`, 'grit') + `<rect x="${x + c * 18 + (r % 2) * 9 + 4}" y="${y - (r + 1) * 9 + 2.4}" width="4" height="4" fill="#5a5850" opacity=".6"/><rect x="${x + c * 18 + (r % 2) * 9 + 10}" y="${y - (r + 1) * 9 + 2.4}" width="4" height="4" fill="#5a5850" opacity=".6"/>`; return s; };
const scaffold = (x, y, w, h) => { let s = ''; for (let xx = x; xx <= x + w; xx += w / 3) s += `<path d="M${n1(xx)} ${y}v${-h}" stroke="#8a8e92" stroke-width="1.4"/>`; for (let yy = y - 20; yy > y - h; yy -= 24) s += `<path d="M${x} ${yy}h${w}" stroke="#8a8e92" stroke-width="1.4"/><rect x="${x}" y="${yy - 2}" width="${w}" height="2.4" fill="${vgrad('#a8743a')}"/><path d="M${x} ${yy}l${w / 3} -24" stroke="#8a8e92" stroke-width=".8"/>`; return s; };
const crane = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0V-200M4 0V-200" stroke="#d9a020" stroke-width="2"/>${Array.from({ length: 20 }, (_, i) => `<path d="M-4 ${-i * 10}L4 ${-i * 10 - 10}" stroke="#d9a020" stroke-width="1"/>`).join('')}<path d="M-60-200H120M-60-196H120" stroke="#d9a020" stroke-width="2"/>${Array.from({ length: 18 }, (_, i) => `<path d="M${-60 + i * 10} -196l10-4" stroke="#d9a020" stroke-width=".8"/>`).join('')}<rect x="-56" y="-196" width="18" height="12" fill="#5a5e62"/><path d="M90-196v70" stroke="#2a2a2a" stroke-width=".6"/><rect x="86" y="-126" width="8" height="5" fill="#2a2a2a"/></g>`;
// A hard hat
const hardhat = (x, y, s = 1, c = '#f0c020') => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 16, 2.5, 0.4)}<path d="M-14-2Q-14-20 0-20Q14-20 14-2z" fill="${ball(c)}"/><path d="M-18-2h36v2h-36z" fill="${shade(c, -0.15)}"/><path d="M-2-20v18" stroke="${shade(c, 0.25)}" stroke-width="2.4"/></g>`;
// A survey stake with a red top; a theodolite on its tripod
const stake = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-4, 0, 5, 1.4, 0.4)}<path d="M-1.6 0l.6-26h2l.6 26z" fill="${vgrad('#a8845a')}"/><rect x="-1.4" y="-26" width="2.8" height="5" fill="#c8141e"/></g>`;
const theodolite = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-6, 0, 22, 3, 0.4)}<path d="M0-50L-18 0M0-50L18 0M0-50L2 0" stroke="#c99a3a" stroke-width="2.4"/><rect x="-7" y="-58" width="14" height="10" fill="${cyl('#e8c030', 0.4)}"/><rect x="-4" y="-72" width="8" height="14" fill="${cyl('#e6e8ea', 0.3)}"/><rect x="-10" y="-70" width="20" height="5" rx="2" fill="${cyl('#2a2a2a')}"/></g>`;
// A fence of wooden posts and barbed wire (a finca's alambrada)
function alambrada(x0, x1, y, h = 22) { let s = ''; for (let x = x0; x <= x1; x += R(24, 32)) s += `<path d="M${n1(x)} ${y + 2}l${n1(R(-1, 1))} ${-h}" stroke="#7a5a3a" stroke-width="2.4"/>`; for (let k = 0; k < 3; k++) s += `<path d="M${x0} ${y - h + 4 + k * 6}Q${(x0 + x1) / 2} ${y - h + 7 + k * 6} ${x1} ${y - h + 4 + k * 6}" stroke="#4a4a4a" stroke-width=".5" fill="none" stroke-dasharray="3 1"/>`; return s; }
// A cow
const cow = (x, y, s = 1, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${shadow(0, 0, 32, 3.5, 0.4)}<path d="M-24 0v-18M-16 0v-18M14 0v-18M22 0v-18" stroke="#3a2a1a" stroke-width="3.6"/><path d="M-30-30Q-30-42-14-42H18Q30-42 30-28Q30-18 20-16H-22Q-30-18-30-30z" fill="${lg([[0, '#6a4026'], [1, '#a8683a']], 0, 0, 1, 0)}"/><path d="M28-36Q40-40 44-28Q44-22 38-20Q32-22 28-26z" fill="${lg([[0, '#6a4026'], [1, '#b8784a']], 0, 0, 1, 0)}"/><path d="M30-38l-4-6M36-39l2-6" stroke="#e6dcc6" stroke-width="1.6"/><ellipse cx="42" cy="-22" rx="3" ry="2.4" fill="#d9a890"/><circle cx="37" cy="-31" r="1" fill="#120c06"/><path d="M-30-32q-6 4-4 16" stroke="#5a3418" stroke-width="1.6" fill="none"/></g>`;
// A tractor
const tractor = (x, y, s = 1, c = '#c8281a') => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 40, 4, 0.5)}<path d="M-24-22H18L22-10H-30z" fill="${lg([[0, shade(c, 0.3)], [1, shade(c, -0.3)]])}"/><path d="M-30-22V-52H-6V-22" stroke="#2a2a2a" stroke-width="2" fill="none"/><path d="M-32-52H-4" stroke="#2a2a2a" stroke-width="3"/><rect x="10" y="-36" width="3" height="16" fill="#2a2a2a"/><circle cx="-18" cy="-14" r="15" fill="none" stroke="#151515" stroke-width="6"/><circle cx="-18" cy="-14" r="6" fill="${cyl('#d9b020')}"/><circle cx="22" cy="-8" r="8" fill="none" stroke="#151515" stroke-width="4"/><circle cx="22" cy="-8" r="3" fill="${cyl('#d9b020')}"/></g>`;
// A park gazebo (glorieta) and a church front, for town squares
const glorieta = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 50, 5, 0.4)}<path d="M-44 0h88v-6h-88z" fill="${vgrad('#d9d2c2')}"/>${[-36, -12, 12, 36].map((cx) => `<rect x="${cx - 2}" y="-46" width="4" height="40" fill="${cyl('#f2ecde')}"/>`).join('')}<path d="M-40-26h80" stroke="#f2ecde" stroke-width="1.4"/>${Array.from({ length: 16 }, (_, i) => `<path d="M${-40 + i * 5.3} -26v-8" stroke="#f2ecde" stroke-width=".8"/>`).join('')}<path d="M-50-46Q0-50 50-46L0-78z" fill="${lg([[0, '#2a5a4a'], [1, '#4a8a6a']], 0, 0, 1, 0)}"/><path d="M-50-46h100" stroke="#f2ecde" stroke-width="2"/><circle cx="0" cy="-80" r="2.6" fill="${ball('#c9a040')}"/></g>`;
// A flag-free pennant string (banderines), plain colours
const pennants = (x1, x2, y, pal = ['#c8141e', '#1f3a7a', '#f2ecdc', '#2a8a4a', '#e8c030']) => { let s = `<path d="M${x1} ${y}Q${(x1 + x2) / 2} ${y + 16} ${x2} ${y}" stroke="#2a2a2a" stroke-width=".6" fill="none"/>`; for (let i = 0; i < 14; i++) { const t = (i + 0.5) / 14, cx = x1 + (x2 - x1) * t, cy = y + 16 * 4 * t * (1 - t) * 0.95; s += `<path d="M${n1(cx - 5)} ${n1(cy)}h10l-5 10z" fill="${pal[i % pal.length]}" opacity=".95"/>`; } return s; };
// A playground: swings and a slide
const swings = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 50, 4, 0.35)}<path d="M-46 0L-38-60L-30 0M46 0L38-60L30 0" stroke="#c8281a" stroke-width="3" fill="none"/><path d="M-40-60H40" stroke="#d9a020" stroke-width="4"/>${[-18, 14].map((sx, i) => `<path d="M${sx - 7} -58v${42 + i * 2}M${sx + 7} -58v${42 + i * 2}" stroke="#6a6e72" stroke-width=".8"/><rect x="${sx - 9}" y="${-16 + i * 2}" width="18" height="3" fill="${vgrad('#1f3a7a')}"/>`).join('')}</g>`;
const slide = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 40, 4, 0.35)}<path d="M-30 0V-56M-20 0V-56" stroke="#2a7a4a" stroke-width="2.6"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M-30 ${-10 - i * 10}h10" stroke="#2a7a4a" stroke-width="2"/>`).join('')}<path d="M-22-56Q10-50 40 0" stroke="#e8c030" stroke-width="7" fill="none"/></g>`;
// A basketball hoop and ball
const hoop = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-6, 0, 12, 2, 0.4)}<path d="M0 0V-110L10-118" stroke="#3a3e42" stroke-width="4" fill="none"/>${f(`<rect x="8" y="-142" width="44" height="30" fill="${vgrad('#f2f2ec')}"/>`, 'grit', 'stain')}<rect x="22" y="-132" width="16" height="12" fill="none" stroke="#c8281a" stroke-width="1.2"/><ellipse cx="30" cy="-114" rx="9" ry="2" fill="none" stroke="#e0601a" stroke-width="1.4"/><path d="M22-114l3 12h10l3-12M26-114l1 12M34-114l-1 12" stroke="#f2f2ec" stroke-width=".5" fill="none"/></g>`;
const basketball = (x, y, r = 6) => `${shadow(x - 2, y + r, r, 1.6, 0.4)}<circle cx="${x}" cy="${y}" r="${r}" fill="${ball('#d9601a')}"/><path d="M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}M${x - r * 0.7} ${y - r * 0.7}q${r * 0.7} ${r * 0.7} 0 ${r * 1.4}M${x + r * 0.7} ${y - r * 0.7}q${-r * 0.7} ${r * 0.7} 0 ${r * 1.4}" stroke="#2a1408" stroke-width=".5" fill="none"/>`;
// Recycling bins in their colours
const bin = (x, y, s = 1, c = '#2a7a3a') => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-2, 0, 14, 2.5, 0.4)}<path d="M-12 0L-14-38H14L12 0z" fill="${cyl(c, 0.35)}"/><path d="M-16-38h32v-5h-32z" fill="${vgrad(shade(c, -0.1), 0.15)}"/><path d="M-4-26l4-6 4 6M-2-18h4" stroke="#fff" stroke-width="1.2" fill="none" opacity=".8"/></g>`;
// A pharmacy cross, a medicine bottle, a pill box
const pills = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 18, 3, 0.4)}<rect x="-14" y="-28" width="16" height="28" rx="2" fill="${lg([[0, '#8a4a1a', 0.85], [1, '#5a2a0a', 0.9]], 0, 0, 1, 0)}"/><rect x="-15" y="-33" width="18" height="6" rx="1" fill="${cyl('#f2f2ec')}"/><rect x="-12" y="-20" width="12" height="9" fill="#f2ecdc"/><rect x="6" y="-12" width="22" height="12" rx="1" fill="${vgrad('#eef2f4')}"/>${[0, 1, 2, 3].map((i) => `<ellipse cx="${10 + i * 5}" cy="-6" rx="1.8" ry="2.4" fill="${ball('#f2f2ec')}"/>`).join('')}</g>`;
// The wheelchair (empty) and a handrail ramp
const wheelchair = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 24, 3, 0.4)}<circle cx="-4" cy="-17" r="17" fill="none" stroke="#2a2a2a" stroke-width="2.4"/><circle cx="-4" cy="-17" r="14" fill="none" stroke="#9aa0a4" stroke-width="1"/><circle cx="18" cy="-5" r="5" fill="none" stroke="#2a2a2a" stroke-width="2"/><path d="M-14-46V-22H14L20-8M-14-22L-14-10M-14-46h-6" stroke="#9aa0a4" stroke-width="2.6" fill="none"/><path d="M-12-26H12V-30H-12zM-12-44V-26H-8V-44z" fill="#1f3a7a"/></g>`;
// A container (shipping) and a forklift-free stack
const container = (x, y, w = 80, h = 34, c = '#2a6a9a') => { let s = cast(x - 2, y, w * 0.6, 20, 0.25) + f(`<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${vgrad(c, 0.1, -0.25)}"/>`, 'rust', 'grit'); for (let xx = x + 3; xx < x + w; xx += 3.2) s += `<path d="M${n1(xx)} ${y - h + 1}v${h - 2}" stroke="#000" stroke-width=".6" opacity=".2"/>`; return s + `<rect x="${x}" y="${y - h}" width="${w}" height="2" fill="${shade(c, 0.2)}"/>`; };
// Water: a river or canal band between two banks, flowing across the picture
const river = (pts, w = 26) => `<path d="${pts}" stroke="#5aa0b8" stroke-width="${w}" fill="none" stroke-linecap="round" filter="url(#water)"/><path d="${pts}" stroke="#fff" stroke-width="${w * 0.08}" fill="none" stroke-dasharray="6 18" opacity=".45"/>`;
// Flamingos (the Lago Enriquillo's)
const flamingo = (x, y, s = 1, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><path d="M0 0v-22M3 0l1-12-1-10" stroke="#d9607a" stroke-width=".9" fill="none"/><ellipse cx="2" cy="-26" rx="8" ry="5" fill="${lg([[0, '#f8a0a8'], [1, '#e86a7a']], 0, 0, 1, 1)}"/><path d="M8-28Q14-34 10-42Q8-48 13-49" stroke="#f090a0" stroke-width="1.8" fill="none"/><path d="M13-49l4 2-2 3" fill="#1a1a1a"/></g>`;
// Small birds in the sky
const birds = (n = 4, x0 = 100, y0 = 50) => Array.from({ length: n }, () => { const x = x0 + R(-60, 60), y = y0 + R(-20, 20), w = R(3, 6); return `<path d="M${n1(x - w)} ${n1(y)}q${n1(w / 2)} ${n1(-w / 2)} ${n1(w)} 0q${n1(w / 2)} ${n1(-w / 2)} ${n1(w)} 0" stroke="#2a2a2a" stroke-width=".7" fill="none" opacity=".7"/>`; }).join('');
// Waves of sound from a point (for the noise law)
const soundWaves = (x, y, n = 4, c = '#f2d27a') => Array.from({ length: n }, (_, i) => `<path d="M${x + 10 + i * 10} ${y - 12 - i * 6}q${8 + i * 3} ${12 + i * 6} 0 ${24 + i * 12}" stroke="${c}" stroke-width="${2 - i * 0.3}" fill="none" opacity="${0.8 - i * 0.15}"/>`).join('');
// Night windows: a warm lit window glow
const litWindow = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${lg([[0, '#ffd27a'], [1, '#f0a040']])}"/><rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" fill="#ffc060" opacity=".25" filter="url(#b5)"/>`;
// A wall calendar with one day circled
const calendar = (x, y, w = 70, h = 80, mark = [2, 3]) => { let s = `<g transform="translate(${x} ${y})"><rect x="2" y="3" width="${w}" height="${h}" fill="#000" opacity=".25" filter="url(#b2)"/>${f(`<rect width="${w}" height="${h}" fill="#fbf8f0"/>`, 'paper')}<rect width="${w}" height="16" fill="#b81a1a"/><circle cx="${w / 2}" cy="-2" r="2" fill="#3a3a3a"/>`; const cw = (w - 8) / 7; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { const cx = 4 + c * cw + cw / 2, cy = 24 + r * ((h - 28) / 5) + 4; s += `<rect x="${n1(cx - 2)}" y="${n1(cy - 2)}" width="4" height="3" fill="${c === 6 ? '#b81a1a' : '#4a4a4a'}" opacity=".6"/>`; if (r === mark[0] && c === mark[1]) s += `<circle cx="${n1(cx)}" cy="${n1(cy - 0.5)}" r="5.6" fill="none" stroke="#c8141e" stroke-width="1.3"/>`; } return s + '</g>'; };
// A typewriter (old courts and old laws)
const typewriter = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 40, 4, 0.45)}<path d="M-36 0L-30-22H30L36 0z" fill="${lg([[0, '#3a3c3a'], [1, '#1a1c1a']])}"/><rect x="-40" y="-30" width="80" height="8" rx="4" fill="${cyl('#2a2c2a', 0.4)}"/><rect x="-22" y="-50" width="44" height="22" fill="#f6f2e6"/>${Array.from({ length: 4 }, (_, i) => `<rect x="-18" y="${-46 + i * 4}" width="${R(20, 36)}" height="1" fill="#3a3a3a" opacity=".6"/>`).join('')}${Array.from({ length: 22 }, (_, i) => `<circle cx="${-26 + (i % 11) * 5.2}" cy="${-14 + Math.floor(i / 11) * 6}" r="1.8" fill="${ball('#e6e2d6')}"/>`).join('')}</g>`;
// A microphone on a stand, an old radio
const mic = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 14, 2.5, 0.4)}<ellipse cx="0" cy="-2" rx="11" ry="3" fill="${cyl('#2a2a2a')}"/><path d="M0-2V-50" stroke="#5a5e62" stroke-width="2"/><rect x="-5" y="-70" width="10" height="20" rx="5" fill="${cyl('#3a3c3e', 0.4)}"/>${Array.from({ length: 5 }, (_, i) => `<path d="M-5 ${-66 + i * 3}h10" stroke="#8a8e92" stroke-width=".4"/>`).join('')}</g>`;
const radio = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 32, 4, 0.45)}${f(`<path d="M-30 0V-34Q-30-44-20-44H20Q30-44 30-34V0z" fill="${vgrad('#7a4a22', 0.12, -0.2)}"/>`, 'wood')}<rect x="-24" y="-36" width="28" height="30" rx="3" fill="#c9b48a"/>${Array.from({ length: 6 }, (_, i) => `<path d="M-22 ${-32 + i * 4.6}h24" stroke="#5a4026" stroke-width=".7"/>`).join('')}<circle cx="16" cy="-28" r="4" fill="${ball('#e6d6a8')}"/><circle cx="16" cy="-14" r="4" fill="${ball('#e6d6a8')}"/></g>`;
// The sun-dried coffee: a concrete patio covered in beans
const coffeePatio = (x, y, w, h) => { let s = f(`<path d="M${x} ${y}h${w}l-20 ${-h}h${-w + 40}z" fill="${vgrad('#b8b2a4')}"/>`, 'grit'); for (let i = 0; i < w * h / 6; i++) { const t = rnd(), yy = y - t * h, xx = x + 20 * t + R(0, w - 40 * t); s += `<ellipse cx="${n1(xx)}" cy="${n1(yy)}" rx="${n1(1.3 - t * 0.6)}" ry="${n1(0.9 - t * 0.4)}" fill="${pick(['#6a3a1a', '#8a4a22', '#5a2a12', '#9a5a2a'])}"/>`; } return s; };
// The waiting-room ticket display and stanchions
const stanchion = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 8, 1.6, 0.4)}<ellipse cx="0" cy="-1" rx="6" ry="1.6" fill="${cyl('#9aa0a4')}"/><rect x="-1.4" y="-34" width="2.8" height="33" fill="${cyl('#c9ced2', 0.4)}"/><circle cx="0" cy="-35" r="2" fill="${ball('#c9ced2')}"/></g>`;
// A safe (caja fuerte)
const safe = (x, y, w = 60, h = 70) => `<g transform="translate(${x} ${y})">${shadow(w / 2 - 6, 0, w / 2 + 6, 4, 0.5)}<rect y="${-h}" width="${w}" height="${h}" rx="3" fill="${lg([[0, '#4a5056'], [0.6, '#2a2e32'], [1, '#1a1c1e']], 0, 0, 1, 1)}"/><rect x="5" y="${-h + 5}" width="${w - 10}" height="${h - 10}" rx="2" fill="none" stroke="#5a6066" stroke-width="1"/><circle cx="${w * 0.55}" cy="${-h / 2}" r="9" fill="${rg([[0, '#d9dcde'], [1, '#7a8086']], 0.6, 0.4)}"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${w * 0.55} ${-h / 2}m${n1(Math.cos((i * Math.PI) / 6) * 7)} ${n1(Math.sin((i * Math.PI) / 6) * 7)}l${n1(Math.cos((i * Math.PI) / 6) * 2)} ${n1(Math.sin((i * Math.PI) / 6) * 2)}" stroke="#2a2a2a" stroke-width=".6"/>`).join('')}<rect x="${w * 0.8}" y="${-h / 2 - 10}" width="4" height="20" rx="1.4" fill="${cyl('#c9ced2')}"/></g>`;
// A crib (cuna) and a baby blanket; tiny shoes
const crib = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 50, 4, 0.4)}${f(`<rect x="-48" y="-50" width="96" height="5" fill="${vgrad('#f2ecde')}"/><rect x="-48" y="-18" width="96" height="6" fill="${vgrad('#f2ecde')}"/>`, 'wood')}${Array.from({ length: 13 }, (_, i) => `<rect x="${-46 + i * 7.6}" y="-46" width="2.6" height="30" fill="${cyl('#f2ecde', 0.2)}"/>`).join('')}<path d="M-50 0V-62M50 0V-62" stroke="#efe6d4" stroke-width="4"/><path d="M-40-20Q-20-34 0-26Q20-34 40-22V-18H-40z" fill="${lg([[0, '#a8d0e8'], [1, '#78a8c8']])}"/></g>`;
const babyShoes = (x, y, s = 1, c = '#f2c8d0') => `<g transform="translate(${x} ${y}) scale(${s})">${[0, 16].map((dx) => `${shadow(dx, 0, 8, 1.6, 0.35)}<path d="M${dx - 7} 0Q${dx - 8}-7 ${dx - 2}-8L${dx + 2}-8Q${dx + 6}-6 ${dx + 8}-2L${dx + 8} 0z" fill="${lg([[0, shade(c, 0.2)], [1, shade(c, -0.15)]])}"/><path d="M${dx - 3}-8h4" stroke="#fff" stroke-width="1"/>`).join('')}</g>`;
// Rings (alianzas)
const rings = (x, y, gap = 10, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(gap / 2, 2, gap + 8, 2, 0.35)}<ellipse cx="0" cy="0" rx="6" ry="3.4" fill="none" stroke="#f6e08a" stroke-width="2"/><ellipse cx="${gap}" cy="0.5" rx="5" ry="2.8" fill="none" stroke="#f6e08a" stroke-width="1.8"/></g>`;
// A cash register / caja of the colmado
const register = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 30, 3, 0.45)}<path d="M-28 0V-16H28V0z" fill="${vgrad('#3a3c3e', 0.15)}"/><path d="M-26-16L-22-34H22L26-16z" fill="${lg([[0, '#4a4c4e'], [1, '#2a2c2e']])}"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${-18 + (i % 6) * 6}" y="${-30 + Math.floor(i / 6) * 6}" width="4.4" height="4" rx=".8" fill="#e6e2d8"/>`).join('')}<rect x="-10" y="-46" width="20" height="10" fill="#1a2a1a"/><text x="0" y="-38.6" font-family="DejaVu Sans Mono, monospace" font-size="6" fill="#6ad07a" text-anchor="middle">0.00</text><path d="M14-34l6 0 0-8" stroke="#2a2c2e" stroke-width="1.6" fill="none"/><rect x="10" y="-60" width="14" height="22" fill="#f6f2e6"/></g>`;
// Supermarket shelves with goods
function shelves(x, y, w, h, rows = 4) {
  let s = `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${vgrad('#e6e8ea', 0.05, -0.15)}"/>`; const rh = h / rows;
  for (let r = 0; r < rows; r++) { const by = y - h + (r + 1) * rh - 3; s += `<rect x="${x}" y="${y - h + r * rh}" width="${w}" height="${rh}" fill="#000" opacity=".1"/>`; for (let bx = x + 2; bx < x + w - 6;) { const bw = R(5, 9), bh = R(rh * 0.45, rh * 0.8), c = pick(['#c8281a', '#e8c030', '#2a6a9a', '#3a8a4a', '#f2f2ec', '#e8862a', '#7a4a8a']); s += `<rect x="${n1(bx)}" y="${n1(by - bh)}" width="${n1(bw)}" height="${n1(bh)}" rx="1" fill="${cyl(c, 0.3)}"/><rect x="${n1(bx + 1)}" y="${n1(by - bh * 0.6)}" width="${n1(bw - 2)}" height="${n1(bh * 0.25)}" fill="#fff" opacity=".55"/>`; bx += bw + 0.8; } s += `<rect x="${x}" y="${by}" width="${w}" height="4" fill="${vgrad('#c9ced2')}"/>`; for (let px = x + 10; px < x + w; px += 24) s += `<rect x="${px}" y="${by}" width="9" height="3.6" fill="#f6e04a"/>`; }
  return shadow(x + w / 2 - 8, y, w / 2 + 6, 4, 0.35) + s;
}
// A printing press block of newspapers
const newspapers = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 36, 4, 0.45)}${Array.from({ length: 6 }, (_, i) => f(`<rect x="${-30 + R(-2, 2)}" y="${-6 - i * 5}" width="60" height="5" fill="${vgrad('#e6e0d0', 0.06, -0.1)}"/>`, 'paper')).join('')}<g transform="translate(-26 -40) rotate(-6)">${f('<rect width="56" height="40" fill="#f2ecdc"/>', 'paper')}<rect x="4" y="4" width="48" height="6" fill="#1a1a1a" opacity=".8"/>${Array.from({ length: 3 }, (_, c) => Array.from({ length: 6 }, (_, r) => `<rect x="${4 + c * 16.4}" y="${14 + r * 4}" width="14" height="1.2" fill="#3a3a3a" opacity=".55"/>`).join('')).join('')}</g></g>`;
// The vault door of a bank
const vaultDoor = (x, y, r = 60) => `<g transform="translate(${x} ${y})"><circle r="${r + 8}" fill="${rg([[0, '#5a6066'], [1, '#2a2e32']])}"/><circle r="${r}" fill="${rg([[0, '#c9ced2'], [0.7, '#8a9096'], [1, '#5a6066']], 0.6, 0.4)}"/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${n1(Math.cos((i * Math.PI) / 6) * (r - 8))}" cy="${n1(Math.sin((i * Math.PI) / 6) * (r - 8))}" r="3" fill="${ball('#d9dcde')}"/>`).join('')}<circle r="${r * 0.32}" fill="${rg([[0, '#e6e8ea'], [1, '#7a8086']], 0.6, 0.4)}"/>${[0, 60, 120].map((a) => `<rect x="-2" y="${-r * 0.6}" width="4" height="${r * 1.2}" rx="2" fill="${cyl('#d9dcde')}" transform="rotate(${a})"/>`).join('')}</g>`;
// An engine on a stand (the training workshop)
const engine = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 40, 4, 0.45)}<path d="M-30 0V-10H30V0M-26-10V-20M26-10V-20" stroke="#c8281a" stroke-width="3" fill="none"/><rect x="-34" y="-56" width="60" height="36" rx="3" fill="${lg([[0, '#6a7076'], [1, '#2a2e32']], 0, 0, 1, 1)}"/>${[0, 1, 2, 3].map((i) => `<rect x="${-30 + i * 14}" y="-68" width="10" height="14" fill="${cyl('#8a9096')}"/>`).join('')}<circle cx="34" cy="-38" r="12" fill="${rg([[0, '#9aa0a6'], [1, '#3a3e42']], 0.6, 0.4)}"/><path d="M-34-30h-8v12" stroke="#1a1a1a" stroke-width="2" fill="none"/></g>`;
// A light shaft through a barred or open window (dust in the air)
const shaft = (x, y, w, len = 160, op = 0.18) => `<path d="M${x} ${y}h${w}l${-len * 0.5} ${len}h${-w * 1.4}z" fill="#fff2d0" opacity="${op}" filter="url(#b8)"/>`;
// Bars across a window opening
const barsOver = (x, y, w, h, n = 6) => Array.from({ length: n }, (_, i) => `<rect x="${n1(x + ((i + 0.5) * w) / n - 1.6)}" y="${y}" width="3.2" height="${h}" fill="${cyl('#2a2c2e', 0.5)}"/>`).join('') + `<rect x="${x}" y="${y + h * 0.3}" width="${w}" height="3" fill="${cyl('#2a2c2e')}"/>`;
// A tropical plant in a clay pot
const pottedPlant = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 16, 3, 0.4)}<path d="M-12 0L-14-22H14L12 0z" fill="${cyl('#b8603a', 0.35)}"/><rect x="-15" y="-26" width="30" height="5" fill="${cyl('#a8502a')}"/>${crown(0, -44, 22, 20, ['#1f3a16', '#2f5a1f', '#4a7a2a', '#6a9a3a'], 30, 4)}</g>`;

// ---- The picture
// draw(name, lightName, body) → a full SVG with its defs, a colour grade, vignette and fine film grain
function picture(name, lightName, body) {
  defs = []; uid = 0; reseed(hashSeed(name)); light = LIGHT[lightName] || LIGHT.noon;
  const content = body();
  const grade = `<rect width="${W}" height="${H}" fill="${light.grade}" opacity="${light.gradeOp}" style="mix-blend-mode:soft-light"/>`;
  const vign = `<rect width="${W}" height="${H}" fill="${rg([[0, '#000', 0], [0.62, '#000', 0], [1, '#000', 0.34]], 0.5, 0.5, 0.75)}"/>`;
  const grain = `<rect width="${W}" height="${H}" filter="url(#grainF)" opacity=".13" style="mix-blend-mode:overlay"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${FILTERS}${defs.join('')}</defs>${content}${grade}${vign}${grain}</svg>`;
}

module.exports = {
  W, H, R, pick, n1, mix, shade, lg, rg, clip, cyl, vgrad, ball, f, LIGHT, picture, rnd,
  sky, cloud, cloudDeck, wisp, range, cordillera, ground, blades, road, sea, shadow, cast,
  frond, palma, coco, crown, limb, mango, flamboyan, pine, plantain, shrubs, croton,
  building, windowEl, verja, room, wallWindow, table, bookshelf,
  owl, paper, book, openBook, ribbon, lamp, clock, greca, cup, pen, stampTool, coins, notes, envelope, calculator, phone, padlock, keys,
  plasticChair, woodChair, mecedora, bench, rooster, goat, dog, cat, car, guagua, moto, pole, solarPanel, turbine, plane, suitcase, passport, idCard,
  scales, gavel, ballotBox, archiveBox, expediente, cabinet, laptop, scrChart, scrLock, scrDoc, scrAlert, bulb, guira, tambora, guitar,
  chalkboard, backpack, pencil, notebook, crate, sack, signBoard, clothesline, yola, dominoTable, speaker, trafficLight, wheelbarrow, blocks,
  scaffold, crane, hardhat, stake, theodolite, alambrada, cow, tractor, glorieta, pennants, swings, slide, hoop, basketball, bin, pills,
  wheelchair, container, river, flamingo, birds, soundWaves, litWindow, calendar, typewriter, mic, radio, coffeePatio, stanchion, safe,
  crib, babyShoes, rings, register, shelves, newspapers, vaultDoor, engine, shaft, barsOver, pottedPlant,
};
