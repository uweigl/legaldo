// Harder synthetic camera photos for the document scanner (test/scan.test.js): a page on wood, granite, tiles, a
// white table, a bed sheet or a tablecloth, with light falling off, shadows, glare, a hand, a mug or a book beside
// it, noise and soft focus; and empty tables where nothing should be found. Drawn at 880 × 640, then shrunk the way
// the camera preview is. Deterministic (seeded). q: the page's true corners in pixels (null: no page). limit: a case
// the scanner is known not to get exactly (see the test).
function rng(seed) { let r = seed >>> 0 || 1; return () => { r ^= r << 13; r >>>= 0; r ^= r >> 17; r ^= r << 5; r >>>= 0; return r / 4294967296; }; }
function inside(q, x, y) {
  let c = false;
  for (let i = 0, j = 3; i < 4; j = i++) { const [xi, yi] = q[i], [xj, yj] = q[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; }
  return c;
}
// bilinear position inside the quad (u,v in 0..1) — approximate, for drawing text lines on the paper
function uv(q, x, y) {
  // invert by a few Newton steps of the bilinear map
  let u = 0.5, v = 0.5;
  for (let k = 0; k < 8; k++) {
    const px = (1 - u) * (1 - v) * q[0][0] + u * (1 - v) * q[1][0] + u * v * q[2][0] + (1 - u) * v * q[3][0];
    const py = (1 - u) * (1 - v) * q[0][1] + u * (1 - v) * q[1][1] + u * v * q[2][1] + (1 - u) * v * q[3][1];
    const xu = (1 - v) * (q[1][0] - q[0][0]) + v * (q[2][0] - q[3][0]), yu = (1 - v) * (q[1][1] - q[0][1]) + v * (q[2][1] - q[3][1]);
    const xv = (1 - u) * (q[3][0] - q[0][0]) + u * (q[2][0] - q[1][0]), yv = (1 - u) * (q[3][1] - q[0][1]) + u * (q[2][1] - q[1][1]);
    const det = xu * yv - xv * yu || 1e-9, ex = x - px, ey = y - py;
    u += (ex * yv - xv * ey) / det; v += (xu * ey - ex * yu) / det;
  }
  return [u, v];
}
// opts: table(x,y,rand)->[r,g,b]; paper [r,g,b]; light(x,y)->factor; shadow(x,y)->factor; glare [{x,y,r,k}];
// over(x,y)->[r,g,b]|null drawn on top (hand, mug); text true; noise sigma; blur passes
function render(W, H, quad, o) {
  const R = rng(o.seed || 7), d = new Float32Array(W * H * 3);
  const words = []; { const r2 = rng(99); for (let line = 0; line < 26; line++) { let u = 0.09; while (u < 0.88) { const len = 0.03 + r2() * 0.12; words.push([u, Math.min(0.91, u + len), 0.08 + line * 0.032]); u += len + 0.02; } } }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x + 0.5, Y = y + 0.5;
    let c;
    const top = o.over && o.over(X, Y);
    if (top) c = top.slice();
    else if (quad && inside(quad, X, Y)) {
      c = (o.paper || [242, 240, 234]).slice();
      if (o.text !== false) {
        const [u, v] = uv(quad, X, Y);
        for (const wd of words) if (v > wd[2] && v < wd[2] + 0.011 && u > wd[0] && u < wd[1]) { c = [40, 40, 45]; break; }
        if (o.band && v > 0.02 && v < 0.07 && u > 0.05 && u < 0.95) c = o.band.slice();
      }
    } else c = o.table(X, Y, R);
    const L = (o.light ? o.light(X / W, Y / H) : 1) * (o.shadow ? o.shadow(X / W, Y / H) : 1);
    for (let k = 0; k < 3; k++) c[k] *= L;
    if (o.glare) for (const g of o.glare) { const t = Math.exp(-((X / W - g.x) ** 2 + (Y / H - g.y) ** 2) / (g.r * g.r)); for (let k = 0; k < 3; k++) c[k] += (255 - c[k]) * t * g.k; }
    const p = (y * W + x) * 3; d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2];
  }
  for (let pass = 0; pass < (o.blur || 1); pass++) { // soft focus: 3×3 box
    const t = d.slice();
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) for (let k = 0; k < 3; k++) { let s = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += t[((y + dy) * W + x + dx) * 3 + k]; d[(y * W + x) * 3 + k] = s / 9; }
  }
  const out = new Uint8ClampedArray(W * H * 4), ns = o.noise || 3;
  for (let i = 0; i < W * H; i++) { const n0 = (R() + R() + R() - 1.5) * ns * 1.4; for (let k = 0; k < 3; k++) out[i * 4 + k] = d[i * 3 + k] + n0 + (R() - 0.5) * ns; out[i * 4 + 3] = 255; }
  return out;
}
function shrink(img, W, H, w, h) {
  const out = new Uint8ClampedArray(w * h * 4), fx = W / w, fy = H / h;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const s = [0, 0, 0]; let c = 0;
    for (let yy = Math.floor(y * fy); yy < Math.floor((y + 1) * fy); yy++) for (let xx = Math.floor(x * fx); xx < Math.floor((x + 1) * fx); xx++) { const p = (yy * W + xx) * 4; s[0] += img[p]; s[1] += img[p + 1]; s[2] += img[p + 2]; c++; }
    const p = (y * w + x) * 4; out[p] = s[0] / c; out[p + 1] = s[1] / c; out[p + 2] = s[2] / c; out[p + 3] = 255;
  }
  return out;
}
const wood = (X, Y, R) => { const g = Math.sin(Y * 0.09 + Math.sin(X * 0.011) * 3) * 0.5 + 0.5; const v = 0.75 + 0.25 * g + (R() - 0.5) * 0.08; return [120 * v, 80 * v, 48 * v]; };
const lightWood = (X, Y, R) => { const g = Math.sin(Y * 0.05 + Math.sin(X * 0.007) * 4) * 0.5 + 0.5; const v = 0.9 + 0.1 * g + (R() - 0.5) * 0.04; return [215 * v, 185 * v, 145 * v]; };
const whiteTable = (X, Y, R) => { const v = 1 + (R() - 0.5) * 0.03; return [222 * v, 222 * v, 218 * v]; };
const sheet = (X, Y, R) => { const g = Math.sin(X * 0.21 + Y * 0.13) * 0.5 + 0.5; const v = 0.94 + 0.05 * g + (R() - 0.5) * 0.03; return [232 * v, 230 * v, 226 * v]; };
const granite = (X, Y, R) => { const v = R(); const b = v > 0.93 ? 200 : v > 0.8 ? 40 : 95; return [b, b * 0.97, b * 0.94]; };
const tiles = (X, Y, R) => { const line = (X % 160 < 4) || (Y % 160 < 4); const v = 1 + (R() - 0.5) * 0.04; return line ? [150, 150, 145] : [205 * v, 200 * v, 192 * v]; };
const skin = [196, 140, 112];
// a hand reaching in from the side, holding the page's edge
const handAt = (cx, cy, ang) => (X, Y) => {
  const dx = X - cx, dy = Y - cy, ca = Math.cos(ang), sa = Math.sin(ang), u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
  if (u > -18 && u < 400 && Math.abs(v) < 70 + u * 0.15) return skin; // palm/arm going out of frame
  if (u > -60 && u <= -18 && Math.abs(v) < 22) return skin; // thumb onto the page
  return null;
};

const W = 880, H = 640;
const SCENES = [
  { name: 'dark wood, tilted, text', q: [[230, 90], [640, 120], [660, 560], [200, 540]], o: { table: wood } },
  { name: 'white paper on white table', q: [[220, 80], [650, 95], [640, 570], [230, 560]], o: { table: whiteTable, light: (x, y) => 1 - 0.12 * Math.hypot(x - 0.5, y - 0.5) } },
  { name: 'white sheet / bed, low contrast', q: [[240, 70], [630, 110], [600, 590], [210, 560]], o: { table: sheet } },
  { name: 'light wood, strong light falloff', q: [[200, 100], [620, 60], [690, 520], [250, 580]], o: { table: lightWood, light: (x) => 1.15 - 0.7 * x } },
  { name: 'phone shadow on paper, dark table', q: [[220, 80], [660, 90], [650, 570], [210, 560]], o: { table: wood, shadow: (x, y) => (y > 0.15 && y < 0.62 && x > 0.3 && x < 0.95 ? 0.6 : 1) } },
  { name: 'glare spots', q: [[220, 80], [660, 100], [640, 570], [200, 550]], o: { table: lightWood, glare: [{ x: 0.75, y: 0.3, r: 0.12, k: 0.95 }, { x: 0.15, y: 0.8, r: 0.1, k: 0.9 }] } },
  { name: 'hand holding the page', q: [[180, 90], [620, 70], [640, 540], [200, 570]], o: { table: wood, over: handAt(660, 330, 0) } },
  { name: 'granite counter', q: [[230, 90], [640, 110], [650, 560], [210, 540]], o: { table: granite } },
  { name: 'floor tiles, lines near page', q: [[250, 70], [660, 85], [650, 570], [240, 555]], o: { table: tiles } },
  { name: 'page fills the frame', q: [[40, 25], [845, 35], [835, 615], [30, 605]], o: { table: wood } },
  { name: 'dim and noisy, soft focus', q: [[230, 90], [640, 120], [660, 560], [200, 540]], o: { table: wood, light: () => 0.35, noise: 10, blur: 3 } },
  { name: 'dark header band on a light table', q: [[220, 80], [650, 95], [640, 570], [230, 560]], o: { table: lightWood, band: [30, 50, 90] } },
  { name: 'strong perspective', q: [[300, 120], [580, 120], [760, 590], [120, 590]], o: { table: wood } },
  { name: 'white paper, white table, side light', q: [[260, 60], [690, 120], [620, 600], [190, 540]], o: { table: whiteTable, light: (x, y) => 1.1 - 0.45 * y } },
  { name: 'white mug next to the page', q: [[260, 90], [640, 100], [630, 570], [250, 560]], o: { table: wood, over: (X, Y) => (Math.hypot(X - 150, Y - 200) < 85 ? [236, 236, 236] : null) } },
  { name: 'receipt, long and narrow', q: [[360, 40], [500, 50], [480, 610], [340, 600]], o: { table: wood } },
  { name: 'blue card on beige table', q: [[200, 150], [690, 170], [680, 480], [190, 460]], o: { table: (X, Y, R) => { const v = 1 + (R() - 0.5) * 0.03; return [218 * v, 205 * v, 182 * v]; }, paper: [120, 160, 205], band: [200, 60, 60] } },
  { name: 'checkered tablecloth', limit: 16, q: [[240, 90], [640, 110], [630, 560], [230, 545]], o: { table: (X, Y) => (((X / 30) | 0) + ((Y / 30) | 0)) % 2 ? [200, 40, 40] : [235, 235, 230] } },
  { name: 'turned 40 degrees on light wood', q: [[440, 40], [760, 320], [440, 610], [120, 330]].map(([x, y]) => [x, y]), o: { table: lightWood } },
  { name: 'small page far away', q: [[360, 230], [530, 235], [525, 450], [355, 445]], o: { table: wood } },
  { name: 'dark book beside the page', q: [[300, 90], [680, 100], [670, 560], [290, 550]], o: { table: lightWood, over: (X, Y) => (X > 40 && X < 270 && Y > 60 && Y < 600 ? [50, 40, 70] : null) } },
  { name: 'warm lamp light, white on beige', q: [[220, 80], [650, 95], [640, 570], [230, 560]], o: { table: (X, Y, R) => { const v = 1 + (R() - 0.5) * 0.03; return [230 * v, 214 * v, 186 * v]; }, paper: [250, 236, 205], light: (x, y) => 1.05 - 0.3 * Math.hypot(x - 0.3, y - 0.2) } },
  { name: 'page lying on another page', limit: Infinity, q: [[300, 120], [640, 140], [620, 560], [280, 540]], o: { table: wood, over: (X, Y) => {
    const top = [[300, 120], [640, 140], [620, 560], [280, 540]];
    if (!(X > 150 && X < 560 && Y > 60 && Y < 600) || inside(top, X, Y)) return null;
    // the top page casts a soft shadow on the one under it, along its left and top edges
    let near = 99; for (let k = 1; k <= 14; k++) if (inside(top, X + k, Y + k * 0.4)) { near = k; break; }
    const f = near <= 14 ? 0.8 + 0.2 * (near / 14) : 1;
    return [236 * f, 235 * f, 230 * f];
  } } },
  { name: 'straight shadow line across page and table', q: [[230, 90], [640, 110], [650, 560], [210, 540]], o: { table: lightWood, shadow: (x, y) => (y > 0.25 + 0.6 * x ? 0.62 : 1) } },
  { name: 'yellow paper on white table', q: [[230, 90], [640, 110], [650, 560], [210, 540]], o: { table: whiteTable, paper: [245, 228, 140] } },
  { name: 'page cut off on the right', q: [[300, 90], [900, 100], [890, 560], [290, 550]], cut: true, o: { table: wood } },
  { name: 'turned 25 degrees on granite', q: [[330, 40], [720, 220], [560, 590], [170, 410]], o: { table: granite } },
  { name: 'grey recycled paper on grey desk', q: [[230, 90], [640, 110], [650, 560], [210, 540]], o: { table: (X, Y, R) => { const v = 1 + (R() - 0.5) * 0.04; return [170 * v, 172 * v, 175 * v]; }, paper: [205, 203, 196] } },
  { name: 'EMPTY wood table', q: null, o: { table: wood } },
  { name: 'EMPTY floor tiles', q: null, o: { table: tiles } },
  { name: 'EMPTY checkered cloth', q: null, o: { table: (X, Y) => (((X / 30) | 0) + ((Y / 30) | 0)) % 2 ? [200, 40, 40] : [235, 235, 230] } },
  { name: 'EMPTY bed sheet', q: null, o: { table: sheet } },
  { name: 'EMPTY light wood, shadow line', q: null, o: { table: lightWood, shadow: (x, y) => (y > 0.25 + 0.6 * x ? 0.62 : 1) } },
  { name: 'EMPTY white table', q: null, o: { table: whiteTable, light: (x, y) => 1 - 0.15 * Math.hypot(x - 0.5, y - 0.5) } },
  { name: 'EMPTY granite', q: null, o: { table: granite } },
];
module.exports = { render, shrink, SCENES, W, H, rng };
