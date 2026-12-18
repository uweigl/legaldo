// The document scanner's picture logic (public/js/scan.js), on synthetic pictures: finding a paper turned at
// any angle, judging sharpness and light, and telling a page lying on its side.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Load the browser script with just enough of a window for it to export its functions.
const sandbox = { window: {}, matchMedia: () => ({ matches: false }), TextEncoder, Blob, Math, Float32Array, Uint8Array, Uint32Array, Int32Array, Uint8ClampedArray, Uint16Array };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../public/js/scan.js'), 'utf8'), sandbox);
const S = sandbox.window.LeoScan;

// A W×H picture: a brownish table with a white paper whose corners are `quad` (pixels).
function photo(W, H, quad) {
  const d = new Uint8ClampedArray(W * H * 4);
  const inside = (x, y) => {
    let c = false;
    for (let i = 0, j = 3; i < 4; j = i++) {
      const [xi, yi] = quad[i], [xj, yj] = quad[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = (y * W + x) * 4, on = inside(x + 0.5, y + 0.5);
    d[p] = on ? 240 : 110; d[p + 1] = on ? 238 : 78; d[p + 2] = on ? 232 : 50; d[p + 3] = 255;
  }
  return d;
}
const near = (got, want, W, H, tol) => got.every((p, i) => Math.hypot(p[0] * W - want[i][0], p[1] * H - want[i][1]) <= tol);
const turn = (cx, cy, r, deg) => [0, 1, 2, 3].map((k) => { const a = ((deg + 45 + 90 * k) * Math.PI) / 180; return [cx + r * Math.cos(a) * 1.0, cy + r * Math.sin(a) * 1.0]; });

test('scanner finds a straight, a tilted and a strongly turned paper, corners in order', () => {
  const W = 220, H = 160;
  const straight = [[50, 20], [170, 22], [168, 140], [52, 138]];
  assert.ok(near(S.detect(photo(W, H, straight), W, H), straight, W, H, 3));
  const tilted = [[70, 18], [175, 40], [150, 150], [45, 128]];
  assert.ok(near(S.detect(photo(W, H, tilted), W, H), tilted, W, H, 3));
  // a square-ish paper turned about 40 degrees: the old diagonal rule picked wrong points here
  const q = turn(110, 80, 70, 40).map((p) => [Math.round(p[0]), Math.round(p[1])]);
  const got = S.detect(photo(W, H, q), W, H);
  assert.ok(got, 'found');
  // the same four corners, whichever is called top-left
  for (const p of q) assert.ok(got.some((g) => Math.hypot(g[0] * W - p[0], g[1] * H - p[1]) <= 3), 'corner ' + p);
  // clockwise on screen: the signed area is positive with y pointing down
  let a = 0; for (let i = 0; i < 4; i++) { const p = got[i], r = got[(i + 1) % 4]; a += p[0] * r[1] - r[0] * p[1]; }
  assert.ok(a > 0);
  // nothing paper-like: no corners
  assert.equal(S.detect(photo(W, H, [[0, 0], [1, 0], [1, 1], [0, 1]]), W, H), null);
});

test('scanner sharpens the corners on a bigger picture', () => {
  // found on a 220px picture, each corner can be off by a few pixels at full size; refining brings it within 2
  const big = [[283.4, 71.2], [701.8, 163.5], [598.6, 602.3], [178.2, 509.7]];
  const small = photo(220, 160, big.map((p) => [p[0] / 4, p[1] / 4]));
  const rough = S.detect(small, 220, 160);
  const err = (q) => Math.max(...q.map((p, i) => Math.hypot(p[0] * 880 - big[i][0], p[1] * 640 - big[i][1])));
  const fine = S.refine(photo(880, 640, big), 880, 640, rough);
  assert.ok(err(fine) < 2, 'refined error ' + err(fine).toFixed(2) + ' (rough ' + err(rough).toFixed(2) + ')');
  assert.ok(err(fine) < err(rough));
});

test('scanner tells a sharp picture from a soft one, and notices dim light and glare', () => {
  const W = 120, H = 120, sharp = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = (y * W + x) * 4, v = (x >> 2) % 2 ? 230 : 30; sharp[p] = sharp[p + 1] = sharp[p + 2] = v; sharp[p + 3] = 255; }
  const soft = new Uint8ClampedArray(sharp);
  for (let pass = 0; pass < 4; pass++) for (let y = 0; y < H; y++) for (let x = 1; x < W - 1; x++) for (let c = 0; c < 3; c++) { const p = (y * W + x) * 4 + c; soft[p] = (soft[p - 4] + soft[p] + soft[p + 4]) / 3; }
  assert.ok(S.sharpness(sharp, W, H) > 4 * S.sharpness(soft, W, H));
  const dim = sharp.map((v, i) => (i % 4 === 3 ? 255 : v * 0.3));
  assert.ok(S.light(dim, W, H).mean < 60 && S.light(sharp, W, H).mean > 100);
  const glare = new Uint8ClampedArray(W * H * 4).fill(255);
  assert.ok(S.light(glare, W, H).glare > 0.9 && S.light(sharp, W, H).glare === 0);
});

test('scanner turns a page lying on its side or upside down upright, and leaves an upright page alone', () => {
  // an upright page: lines of "text" starting at the same left margin, ending ragged
  const W = 200, H = 260, page = new Uint8ClampedArray(W * H * 4).fill(245);
  const ends = [170, 150, 180, 120, 175, 160, 90, 178, 140, 165, 130, 172, 155, 100];
  ends.forEach((end, k) => { const y0 = 20 + k * 16; for (let y = y0; y < y0 + 6; y++) for (let x = 20; x < end; x++) { const p = (y * W + x) * 4; page[p] = page[p + 1] = page[p + 2] = 20; } });
  for (let i = 3; i < page.length; i += 4) page[i] = 255;
  assert.equal(S.orient(page, W, H), 0);
  // turned a quarter clockwise (the left margin now on top): it needs three quarters clockwise to come back
  const cw = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = (y * W + x) * 4, nx = H - 1 - y, ny = x, d = (ny * H + nx) * 4; for (let c = 0; c < 4; c++) cw[d + c] = page[s + c]; }
  assert.equal(S.orient(cw, H, W), 3);
  // turned a quarter counter-clockwise (the margin at the bottom): one quarter clockwise
  const ccw = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = (y * W + x) * 4, nx = y, ny = W - 1 - x, d = (ny * H + nx) * 4; for (let c = 0; c < 4; c++) ccw[d + c] = page[s + c]; }
  assert.equal(S.orient(ccw, H, W), 1);
  // upside down: two quarter turns
  const ud = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) for (let c = 0; c < 4; c++) ud[(W * H - 1 - i) * 4 + c] = page[i * 4 + c];
  assert.equal(S.orient(ud, W, H), 2);
  // justified text (every line the same length): no way to tell, so no turn
  const just = new Uint8ClampedArray(W * H * 4).fill(245);
  for (let k = 0; k < 14; k++) { const y0 = 20 + k * 16; for (let y = y0; y < y0 + 6; y++) for (let x = 20; x < 180; x++) { const p = (y * W + x) * 4; just[p] = just[p + 1] = just[p + 2] = 20; } }
  for (let i = 3; i < just.length; i += 4) just[i] = 255;
  assert.equal(S.orient(just, W, H), 0);
  // a blank page or a photo-like page: no turn
  assert.equal(S.orient(new Uint8ClampedArray(W * H * 4).fill(250), W, H), 0);
});

test('scanner finds the passport code lines (<<<) and turns them to the bottom', () => {
  // a passport-like page: a photo block, a few short fields, and two long lines of small even characters near one edge
  const W = 400, H = 282, page = new Uint8ClampedArray(W * H * 4).fill(235);
  const box = (x0, y0, x1, y1, v) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const p = (y * W + x) * 4; page[p] = page[p + 1] = page[p + 2] = v; } };
  box(20, 40, 120, 180, 90); // photo
  for (let k = 0; k < 6; k++) for (let x = 140; x < 140 + 120 + k * 15; x += 9) box(x, 45 + k * 22, x + 6, 53 + k * 22, 30); // fields
  for (const y0 of [222, 246]) for (let x = 12; x < W - 12; x += 8) box(x, y0, x + 5, y0 + 12, 25); // the code lines
  for (let i = 3; i < page.length; i += 4) page[i] = 255;
  const turn = (src, w, h) => { const out = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = (y * w + x) * 4, d = (x * h + (h - 1 - y)) * 4; for (let c = 0; c < 4; c++) out[d + c] = src[s + c]; } return out; }; // a quarter clockwise
  const r0 = S.mrz(page, W, H); assert.ok(r0 && r0.turns === 0 && r0.lines === 2, JSON.stringify(r0));
  const q1 = turn(page, W, H); // code lines now on the left
  assert.equal(S.mrz(q1, H, W).turns, 3);
  const q2 = turn(q1, H, W); // upside down
  assert.equal(S.mrz(q2, W, H).turns, 2);
  const q3 = turn(q2, W, H); // on the right
  assert.equal(S.mrz(q3, H, W).turns, 1);
  // an ordinary letter with ragged lines, and a blank page: no code lines
  const letter = new Uint8ClampedArray(W * H * 4).fill(245);
  [300, 250, 330, 180, 310, 270, 220, 320, 150, 290].forEach((end, k) => { for (let y = 20 + k * 25; y < 28 + k * 25; y++) for (let x = 30; x < end; x++) { if ((x >> 2) % 3 === 0) continue; const p = (y * W + x) * 4; letter[p] = letter[p + 1] = letter[p + 2] = 20; } });
  for (let i = 3; i < letter.length; i += 4) letter[i] = 255;
  assert.equal(S.mrz(letter, W, H), null);
  assert.equal(S.mrz(new Uint8ClampedArray(W * H * 4).fill(250), W, H), null);
});

test('scanner finds a coloured card on a light table, where the card is darker than the table', () => {
  // the card fades from light blue to pale yellow; its pale end is close to the table's colour
  const big = [[118, 37], [546, 59], [533, 328], [104, 307]], W = 640, H = 360;
  const scene = (w, h, k) => {
    const d = new Uint8ClampedArray(w * h * 4), q = big.map((p) => [p[0] * k, p[1] * k]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let inside = false;
      for (let i = 0, j = 3; i < 4; j = i++) { const [xi, yi] = q[i], [xj, yj] = q[j]; if ((yi > y + 0.5) !== (yj > y + 0.5) && x + 0.5 < ((xj - xi) * (y + 0.5 - yi)) / (yj - yi) + xi) inside = !inside; }
      const p = (y * w + x) * 4, t = Math.min(1, Math.max(0, (x / k - 104) / 442));
      const c = inside ? [159 + 73 * t, 195 + 16 * t, 230 - 76 * t] : [217, 210, 195];
      if (inside && x / k > 140 && x / k < 240 && y / k > 110 && y / k < 250) c.splice(0, 3, 125, 135, 148); // photo
      d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = 255;
    }
    return d;
  };
  const rough = S.detect(scene(220, 124, 220 / 640), 220, 124);
  assert.ok(rough, 'found');
  const fine = S.refine(scene(W, H, 1), W, H, rough);
  const err = Math.max(...fine.map((p, i) => Math.hypot(p[0] * W - big[i][0], p[1] * H - big[i][1])));
  assert.ok(err < 4, 'corner error ' + err.toFixed(1));
});

// a text page: lines of "words" whose lengths come from a seed, so two seeds give two different pages with the same layout
function textPage(W, H, seed, dx = 0, dy = 0) {
  const d = new Uint8ClampedArray(W * H * 4).fill(246);
  let r = seed;
  const rnd = () => { r = (r * 1103515245 + 12345) % 2147483648; return r / 2147483648; };
  for (let line = 0; line < 22; line++) {
    const y0 = 30 + line * 22 + dy;
    for (let x = 24 + dx; x < W - 24 + dx;) {
      const len = 8 + Math.floor(rnd() * 40);
      for (let y = y0; y < y0 + 8; y++) for (let xx = x; xx < Math.min(x + len, W - 24 + dx); xx++) { const p = (y * W + xx) * 4; d[p] = d[p + 1] = d[p + 2] = 30; }
      x += len + 6 + Math.floor(rnd() * 6);
    }
  }
  for (let i = 3; i < d.length; i += 4) d[i] = 255;
  return d;
}

test('scanner review: tells a blank page, the same page taken twice, and two different pages apart', () => {
  const W = 360, H = 520;
  const a = textPage(W, H, 7), again = textPage(W, H, 7, 4, -3), other = textPage(W, H, 99);
  for (let i = 0; i < again.length; i += 4) { const n = ((i * 2654435761) % 13) - 6; again[i] += n; again[i + 1] += n; again[i + 2] += n; } // camera noise
  const fp = (d) => S.fingerprint(d, W, H);
  const same = S.pageDiff(fp(a), fp(again)), diff = S.pageDiff(fp(a), fp(other));
  assert.ok(same < 16 && diff > 16, 'same ' + same.toFixed(1) + ', different ' + diff.toFixed(1));
  const blank = new Uint8ClampedArray(W * H * 4).fill(244);
  assert.ok(S.inkShare(blank, W, H) < 0.0015 && S.inkShare(a, W, H) > 0.05);
});

test('scanner splits an open book at its fold, or in the middle when no fold shows', () => {
  const W = 400, H = 260, d = new Uint8ClampedArray(W * H * 4).fill(240);
  for (let y = 0; y < H; y++) for (let x = 212; x < 218; x++) { const p = (y * W + x) * 4; d[p] = d[p + 1] = d[p + 2] = 150; }
  assert.ok(Math.abs(S.gutter(d, W, H) * W - 214) < 4);
  assert.equal(S.gutter(new Uint8ClampedArray(W * H * 4).fill(240), W, H), 0.5);
});

test('scanner PDF: pages, file properties with accents, and a cross-reference table that points at every object', async () => {
  const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
  const blob = S.makePdf([{ jpg, w: 10, h: 14 }, { jpg, w: 14, h: 10 }], 'Cédula de quien otorga');
  const txt = Buffer.from(await blob.arrayBuffer()).toString('latin1');
  assert.match(txt, /\/Count 2/);
  assert.match(txt, /\/Title <FEFF004300E90064/); // "Cé..." in UTF-16
  assert.match(txt, /\/Info 9 0 R/);
  const start = Number(txt.match(/startxref\n(\d+)/)[1]), xref = txt.slice(start).split('\n');
  const count = Number(xref[1].split(' ')[1]);
  assert.equal(count, 10);
  for (let i = 1; i < count; i++) { const off = Number(xref[2 + i].slice(0, 10)); assert.ok(txt.startsWith(i + ' 0 obj', off), 'object ' + i); }
});

// a W×H-unit rectangle on a table, seen by a camera (focal length f, picture w×h) tilted by ax, ay, az radians
function project(Wd, Hd, ax, ay, az, dist, f, w, h) {
  const R = (p) => {
    let [x, y, z] = p;
    [y, z] = [y * Math.cos(ax) - z * Math.sin(ax), y * Math.sin(ax) + z * Math.cos(ax)];
    [x, z] = [x * Math.cos(ay) + z * Math.sin(ay), -x * Math.sin(ay) + z * Math.cos(ay)];
    [x, y] = [x * Math.cos(az) - y * Math.sin(az), x * Math.sin(az) + y * Math.cos(az)];
    return [x, y, z + dist];
  };
  return [[-Wd / 2, -Hd / 2, 0], [Wd / 2, -Hd / 2, 0], [Wd / 2, Hd / 2, 0], [-Wd / 2, Hd / 2, 0]].map((c) => { const [x, y, z] = R(c); return [w / 2 + (f * x) / z, h / 2 + (f * y) / z]; });
}

test('scanner works out the paper’s true shape from a photo taken at an angle, and knows the paper sizes', () => {
  const w = 1280, h = 720, f = 1000;
  for (const [Wd, Hd, name] of [[8.5, 11, 'letter'], [8.5, 14, 'legal'], [21, 29.7, 'a4'], [8.5, 13, 'folio']]) {
    for (const [ax, ay, az] of [[0.5, 0.1, 0.2], [-0.4, 0.3, -0.1], [0.6, -0.25, 1.2], [0.05, 0.02, 0.4]]) {
      const q = project(Wd, Hd, ax, ay, az, 30, f, w, h);
      const est = S.trueAspect(q, w, h), truth = Wd / Hd;
      assert.ok(Math.abs(est - truth) / truth < 0.02, name + ' ' + [ax, ay, az] + ': ' + est.toFixed(3) + ' vs ' + truth.toFixed(3));
      assert.equal(S.pageFormat(est).id, name);
    }
  }
  // the plain side lengths are clearly off at a steep angle: that is why the shape is worked out
  const q = project(8.5, 11, 0.6, 0, 0, 30, 1000, w, h), d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const plain = ((d(q[0], q[1]) + d(q[3], q[2])) / 2) / ((d(q[0], q[3]) + d(q[1], q[2])) / 2);
  assert.ok(Math.abs(plain - 8.5 / 11) / (8.5 / 11) > 0.1);
  assert.equal(S.pageFormat(1.0), null); // a square note: no paper size
});

test('scanner finds the true corners of a page with a folded corner and a thumb on its edge', () => {
  const W = 220, H = 160, quad = [[52, 18], [178, 30], [166, 148], [40, 136]];
  const d = photo(W, H, quad);
  // fold the top-left corner over (table shows through a triangle) and put a thumb on the right edge
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = (y * W + x) * 4;
    if ((x - 52) + (y - 18) * 1.1 < 16 && x > 40 && y > 10) { d[p] = 110; d[p + 1] = 78; d[p + 2] = 50; }
    if (Math.hypot(x - 175, y - 90) < 9) { d[p] = 170; d[p + 1] = 120; d[p + 2] = 95; }
  }
  const got = S.detect(d, W, H);
  assert.ok(got, 'found');
  const err = Math.max(...got.map((p, i) => Math.hypot(p[0] * W - quad[i][0], p[1] * H - quad[i][1])));
  assert.ok(err < 3, 'corner error ' + err.toFixed(1) + ' ' + JSON.stringify(got.map((p) => [Math.round(p[0] * W), Math.round(p[1] * H)])));
});

// Harder photos (test/scan-scenes.js): found on the small preview picture, made exact on the big one, every corner
// within 9 pixels of 880 (about 1%); nothing found on an empty table. Known limits: on a red-and-white checked cloth
// the corners are a little off; a page lying on another page with no shadow along most of its edge is taken with the
// page under it (both look like one paper).
test('scanner finds the page in hard light and on busy tables, and nothing on an empty one', () => {
  const { render, shrink, SCENES, W, H } = require('./scan-scenes');
  const misses = [];
  for (const sc of SCENES) {
    const big = render(W, H, sc.q, sc.o), small = shrink(big, W, H, 220, 160);
    const rough = S.detect(small, 220, 160);
    if (!sc.q) { if (rough) misses.push(sc.name + ': found a page'); continue; }
    if (sc.limit === Infinity) continue;
    if (!rough) { misses.push(sc.name + ': not found'); continue; }
    const fine = S.refine(big, W, H, rough, 0, { C: S.colours(small, 220, 160), w: 220, h: 160 });
    const T = sc.q.map((p) => [Math.min(W, Math.max(0, p[0])), Math.min(H, Math.max(0, p[1]))]);
    const err = Math.min(...[0, 1, 2, 3].map((s) => Math.max(...T.map((p, i) => Math.hypot(fine[(i + s) % 4][0] * W - p[0], fine[(i + s) % 4][1] * H - p[1])))));
    if (err > (sc.cut ? 40 : sc.limit || 9)) misses.push(sc.name + ': ' + err.toFixed(1) + 'px off');
  }
  assert.deepEqual(misses, []);
});
