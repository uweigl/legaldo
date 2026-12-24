// Juris document scanner (Oficina Digital, phones): find the paper in the camera picture, straighten it,
// clean it up and put several pages into one PDF, all on the phone. Nothing is sent anywhere until the
// client uploads the finished PDF through the upload box it was opened from (public/js/app.js does the upload).
// No libraries: edge finding, perspective correction, shadow removal and the PDF writer are written here.
(() => {
  'use strict';
  const T = (es, en, de) => (window.ldT ? window.ldT(es, en, de) : es);
  const coarse = matchMedia('(pointer: coarse)').matches;
  const FW = 128, FH = 176; // page fingerprint size (see fingerprint)
  const canDT = (() => { try { return !!new DataTransfer(); } catch (e) { return false; } })();
  // for checks in a desktop browser (the functions below are hoisted)
  window.LeoScan = { detect, shrinkInto, colours, judge, lineQuads, detectRegion, refine, trueAspect, pageFormat, fitLine, mrz, inkShare, fingerprint, pageDiff, gutter, warp, enhance, makePdf, homography, hull, bestQuad, sharpness, orient, light };
  if (!coarse || !canDT || !window.HTMLCanvasElement) return;

  const MAX_PAGES = 20, LONG = 1700, Q = 0.82;
  // Pages scanned but not yet uploaded are kept on this phone (IndexedDB, never sent anywhere), so a phone call or
  // a reloaded tab does not lose them. Deleted after the upload, when the person discards them, at sign-out, or after a day.
  const DAY = 24 * 3600 * 1000;
  const drafts = (() => {
    let dbp = null;
    const db = () => dbp || (dbp = new Promise((ok, no) => {
      const r = indexedDB.open('leodo-scan', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('drafts');
      r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
    }));
    const run = (mode, fn) => db().then((d) => new Promise((ok, no) => {
      const t = d.transaction('drafts', mode), req = fn(t.objectStore('drafts'));
      t.oncomplete = () => ok(req && req.result); t.onerror = () => no(t.error); t.onabort = () => no(t.error);
    })).catch(() => null);
    return {
      get: (k) => run('readonly', (st) => st.get(k)),
      put: (k, v) => run('readwrite', (st) => st.put(v, k)),
      del: (k) => run('readwrite', (st) => st.delete(k)),
      sweep: () => run('readwrite', (st) => { const c = st.openCursor(); c.onsuccess = () => { const cur = c.result; if (!cur) return; if (!cur.value || Date.now() - cur.value.at > DAY) cur.delete(); cur.continue(); }; return null; }),
    };
  })();
  if (window.indexedDB) {
    drafts.sweep();
    // signing out on a shared phone takes the unsent pages with it
    document.addEventListener('submit', (e) => { if (e.target.matches && e.target.matches('form[action="/salir"]')) try { indexedDB.deleteDatabase('leodo-scan'); } catch (x) { /* none */ } }, true);
  }
  const buzz = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* none */ } };
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const btn = (cls, text, label) => { const b = el('button', cls, text); b.type = 'button'; if (label) b.setAttribute('aria-label', label); return b; };

  // ---------- finding the paper ----------
  // Two ways to find it, and a judge. (1) regions: the paper as the bright, colourless region in the middle.
  // (2) edges: the four longest straight edges of the picture that close a four-sided shape. Uneven light, glare,
  // a white page on a white table or a bright mug beside it can fool the first; the second does not care about
  // brightness. Each outline found is then judged by its four sides: along each, the colour just inside must
  // differ from the colour just outside, as it does at the paper's edge. A thin line (text, tile joints, wood
  // grain) has the same colour on both sides and does not count. The best-judged outline wins.
  function detect(img, w, h) {
    const C = colours(img, w, h);
    // judge them all as they are; then the best few again, each side free to move a few pixels onto the edge
    // (an outline found from a region or from a crowded set of lines can sit just beside the true edge)
    const first = lineQuads(C, w, h).map((q) => ({ q, j: judge(C, w, h, q, null, 10) }));
    first.sort((x, y) => y.j - x.j);
    const short = first.slice(0, 6);
    // the region way costs more: only when the edges gave no clear page
    if (!first.length || first[0].j < 0.9) { const r = detectRegion(img, w, h); if (r) short.push({ q: r, j: 1 }); }
    let best = null, top = 0;
    for (const c of short) {
      if (c.j < 0.12) continue;
      const out = {}, j = judge(C, w, h, c.q, out);
      if (j > top) { top = j; best = out.q || c.q; }
    }
    detect.last = top;
    return top >= 0.7 ? best : null;
  }
  // How well an outline (corners 0..1) sits on a real edge: for each side, the share of points along it where the
  // colour just inside differs from the colour just outside, and agrees with its neighbours along the side on which
  // way it differs. The weakest side counts most: a paper has four. A larger outline, and one over the middle of the
  // picture, wins a near tie. With `fit`, each side may move up to 3 pixels in or out to where it fits best;
  // fit.q is then the outline with its sides there. pts: points along each side (28; fewer for a quick look).
  function judge(C, w, h, qN, fit, pts) {
    if (!sane(qN, w / h)) return 0;
    const q = qN.map((p) => [p[0] * w, p[1] * h]);
    // a page seen from above has corners near 90°; a sharp one (under about 63°) counts against the outline
    let sq = 1;
    for (let i = 0; i < 4; i++) {
      const a = q[(i + 3) % 4], b = q[i], c = q[(i + 1) % 4], v1 = [a[0] - b[0], a[1] - b[1]], v2 = [c[0] - b[0], c[1] - b[1]];
      const cos = Math.abs(v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(...v1) * Math.hypot(...v2) || 1);
      if (cos > 0.45) sq = Math.min(sq, 1 - (cos - 0.45) * 1.2);
    }
    const cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, cy = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4;
    const at = (x, y) => { const X = x < 0 ? 0 : x > w - 1 ? w - 1 : (x + 0.5) | 0, Y = y < 0 ? 0 : y > h - 1 ? h - 1 : (y + 0.5) | 0; return (Y * w + X) * 3; };
    const N = pts || 28, D = new Float32Array(N * 6), ok = new Uint8Array(N), v2s = new Float32Array(6);
    // the colour step across a line parallel to the side, s pixels further out
    const stepAt = (px, py, nx, ny, s) => {
      let d0 = 0, d1 = 0, d2 = 0;
      for (let o = 2; o <= 5; o++) {
        const i = at(px + nx * (s - o), py + ny * (s - o)), j = at(px + nx * (s + o), py + ny * (s + o));
        d0 += C[i] - C[j]; d1 += C[i + 1] - C[j + 1]; d2 += C[i + 2] - C[j + 2];
      }
      return (Math.abs(d0) + Math.abs(d1) + Math.abs(d2)) / 4;
    };
    // the colour step from just inside to well outside (8–11 pixels): beyond a thin line (a tile joint) the colour
    // is the inside's again; beyond a paper's edge it is the table's
    const farStep = (px, py, nx, ny) => {
      let d0 = 0, d1 = 0, d2 = 0;
      for (let o = 2; o <= 5; o++) {
        const i = at(px - nx * o, py - ny * o), j = at(px + nx * (o + 6), py + ny * (o + 6));
        d0 += C[i] - C[j]; d1 += C[i + 1] - C[j + 1]; d2 += C[i + 2] - C[j + 2];
      }
      return (Math.abs(d0) + Math.abs(d1) + Math.abs(d2)) / 4;
    };
    // one side from a to b, with n pointing out of the paper. Per point (D, 6 numbers): the colour step inside
    // minus outside (3), how busy the inside band is (3), its middle brightness (4), a thin line outside (5).
    const side = (a, b, nx, ny) => {
      const sIn = [0, 0, 0], sOut = [0, 0, 0]; let seen = 0;
      for (let k = 0; k < N; k++) {
        const t = 0.06 + (0.88 * (k + 0.5)) / N, px = a[0] + (b[0] - a[0]) * t, py = a[1] + (b[1] - a[1]) * t;
        ok[k] = 0;
        if (px < 1 || py < 1 || px > w - 2 || py > h - 2) continue; // runs off the picture
        ok[k] = 1; seen++;
        // the average over a band 2–5 pixels deep on each side: lines of text, whose rows are a few pixels apart,
        // average out to the same colour on both sides. Just inside a paper's edge is its margin, plain; the edge
        // of a block of text has text inside: busy. The outside band may be textured (wood, granite) but not
        // crossed by a thin line (tile joints, a ruled line): that makes a step out of nothing.
        let d0 = 0, d1 = 0, d2 = 0, lo = 1e9, hi = -1e9;
        for (let o = 2; o <= 5; o++) {
          const i = at(px - nx * o, py - ny * o), j = at(px + nx * o, py + ny * o);
          d0 += C[i] - C[j]; d1 += C[i + 1] - C[j + 1]; d2 += C[i + 2] - C[j + 2];
          sIn[0] += C[i]; sIn[1] += C[i + 1]; sIn[2] += C[i + 2]; sOut[0] += C[j]; sOut[1] += C[j + 1]; sOut[2] += C[j + 2];
          const v = C[i] + C[i + 1] + C[i + 2]; if (v < lo) lo = v; if (v > hi) hi = v;
          v2s[o - 2] = C[j] + C[j + 1] + C[j + 2];
        }
        for (let o = 6; o <= 7; o++) { const j = at(px + nx * o, py + ny * o); v2s[o - 2] = C[j] + C[j + 1] + C[j + 2]; }
        // a line: a point between the band's ends darker (or lighter) than both of them; a step to another colour
        // (the next square of a tablecloth) is not one
        let dip = 0;
        for (let q2 = 1; q2 < 5; q2++) { const e1 = v2s[q2] - v2s[0], e2 = v2s[q2] - v2s[5]; if (e1 * e2 > 0) dip = Math.max(dip, Math.min(Math.abs(e1), Math.abs(e2))); }
        const o6 = k * 6; D[o6] = d0 / 4; D[o6 + 1] = d1 / 4; D[o6 + 2] = d2 / 4; D[o6 + 3] = hi - lo; D[o6 + 4] = (lo + hi) / 2; D[o6 + 5] = dip;
      }
      let good = 0, jumps = 0, prev = -1;
      for (let k = 0; k < N; k++) { // the inside along a paper's edge is its margin, one colour; a check pattern jumps
        if (!ok[k]) continue;
        if (prev >= 0 && Math.abs(D[k * 6 + 4] - D[prev * 6 + 4]) > 90) jumps++;
        prev = k;
      }
      // agrees with a neighbour on which way the colour changes
      const agree = (k, e) => {
        if (e < 0 || e >= N || !ok[e]) return false;
        const p = k * 6, r = e * 6, dot = D[p] * D[r] + D[p + 1] * D[r + 1] + D[p + 2] * D[r + 2];
        return dot > 0.5 * Math.hypot(D[p], D[p + 1], D[p + 2]) * Math.hypot(D[r], D[r + 1], D[r + 2]);
      };
      for (let k = 0; k < N; k++) {
        if (!ok[k]) continue;
        // a step of 40 (summed over red, green and blue) counts fully; a faint one, as light fading across the
        // page, only a little
        const p = k * 6, m = Math.abs(D[p]) + Math.abs(D[p + 1]) + Math.abs(D[p + 2]); if (m < 8) continue;
        if (!(agree(k, k - 1) || agree(k, k + 1))) continue;
        let wt = Math.min(1, (m - 8) / 32);
        // A faint step (white paper on a white table, near the light where both go almost pure white) counts fully
        // when it is sharp: here, and not as much 7 pixels further in or further out (whichever is calmer: the
        // other may be a line of text), and still there well outside. Light fading across a page is the same faint
        // step everywhere; a tile joint is gone again beyond it.
        if (wt < 1) {
          const t = 0.06 + (0.88 * (k + 0.5)) / N, px = a[0] + (b[0] - a[0]) * t, py = a[1] + (b[1] - a[1]) * t;
          if (Math.min(stepAt(px, py, nx, ny, -7), stepAt(px, py, nx, ny, 7)) * 1.8 < m && farStep(px, py, nx, ny) > m * 0.6) wt = 1;
        }
        good += wt * (D[p + 3] > m * 0.6 || D[p + 5] > m * 0.5 ? 0.3 : 1);
      }
      return {
        // a side mostly outside the picture (a page cut off) is not judged by its missing part
        cov: seen < N * 0.3 ? 0.5 : (good / seen) * (jumps > 2 ? 2 / jumps : 1),
        in: seen ? sIn.map((v) => v / (seen * 4)) : null, out: seen ? sOut.map((v) => v / (seen * 4)) : null,
      };
    };
    const cov = [], ins = [], outs = [], lines = [];
    for (let i = 0; i < 4; i++) {
      const a = q[i], b = q[(i + 1) % 4], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      let nx = (b[1] - a[1]) / len, ny = -(b[0] - a[0]) / len;
      if (((a[0] + b[0]) / 2 - cx) * nx + ((a[1] + b[1]) / 2 - cy) * ny < 0) { nx = -nx; ny = -ny; }
      let best = null, at = 0;
      // nearest first, and a move only when it clearly fits better: it corrects a side that sits beside the edge,
      // but does not jump to a stronger edge nearby (a book or a folder next to the page)
      for (const s of fit ? [0, -1, 1, -2, 2, -3, 3] : [0]) {
        const r = side([a[0] + nx * s, a[1] + ny * s], [b[0] + nx * s, b[1] + ny * s], nx, ny);
        if (!best || r.cov > best.cov + 0.05) { best = r; at = s; }
        if (s === 0 && r.cov >= 0.85) break; // it already sits on the edge
      }
      cov.push(best.cov); ins.push(best.in); outs.push(best.out);
      lines.push({ x: a[0] + nx * at, y: a[1] + ny * at, dx: (b[0] - a[0]) / len, dy: (b[1] - a[1]) / len });
    }
    // The paper's colour is inside every side, the table's outside. A side whose inside has the table's colour
    // (seen outside the other sides) has taken in a strip of table: the edge of a book or a folder beside the page.
    const dist = (x, y) => Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1]) + Math.abs(x[2] - y[2]);
    for (let i = 0; i < 4; i++) {
      if (!ins[i]) continue;
      const others = [0, 1, 2, 3].filter((j) => j !== i && ins[j]);
      const likeTable = others.some((j) => outs[j] && dist(ins[i], outs[j]) < 30);
      const unlikePaper = others.length && others.every((j) => dist(ins[i], ins[j]) > 50);
      if (likeTable && unlikePaper) cov[i] *= 0.3;
    }
    let qq = qN;
    if (fit) {
      const m = [0, 1, 2, 3].map((i) => meet(lines[(i + 3) % 4], lines[i]));
      if (m.every(Boolean)) {
        const n2 = m.map((p) => [Math.min(1, Math.max(0, p[0] / w)), Math.min(1, Math.max(0, p[1] / h))]);
        if (sane(n2, w / h)) qq = n2;
      }
      fit.q = qq;
    }
    const mean = (cov[0] + cov[1] + cov[2] + cov[3]) / 4, low = Math.min(...cov);
    const inMid = pointIn(q, w / 2, h / 2) ? 0.04 : 0;
    return mean * Math.min(1, low / 0.55) * sq + 0.06 * quadArea(qq) + inMid;
  }
  // the picture's colours as floats, softly blurred (3×3, twice): camera noise and print dots out
  function colours(img, w, h) {
    const n = w * h, C = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { C[i * 3] = img[i * 4]; C[i * 3 + 1] = img[i * 4 + 1]; C[i * 3 + 2] = img[i * 4 + 2]; }
    for (let pass = 0; pass < 2; pass++) {
      const t = C.slice();
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) for (let k = 0; k < 3; k++) {
        let v = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) v += t[((y + dy) * w + x + dx) * 3 + k];
        C[(y * w + x) * 3 + k] = v / 9;
      }
    }
    return C;
  }
  function pointIn(q, x, y) {
    let c = false;
    for (let i = 0, j = 3; i < 4; j = i++) { const [xi, yi] = q[i], [xj, yj] = q[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; }
    return c;
  }
  // Straight edges by a Hough transform: every edge pixel votes for the lines through it that run across its
  // gradient. The strongest lines, paired into two nearly parallel pairs that cross each other, give outlines.
  function lineQuads(C, w, h) {
    const n = w * h, mag = new Float32Array(n), ang = new Float32Array(n), gxs = new Float32Array(n), gys = new Float32Array(n);
    const W3 = w * 3;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      let bm = 0, bx = 0, by = 0;
      for (let k = 0; k < 3; k++) { // the colour channel that changes most here
        const c = (y * w + x) * 3 + k, tl = C[c - W3 - 3], t = C[c - W3], tr = C[c - W3 + 3], l = C[c - 3], r = C[c + 3], bl = C[c + W3 - 3], b = C[c + W3], br = C[c + W3 + 3];
        const gx = tr + 2 * r + br - tl - 2 * l - bl, gy = bl + 2 * b + br - tl - 2 * t - tr;
        const m = gx * gx + gy * gy; if (m > bm) { bm = m; bx = gx; by = gy; }
      }
      const m = Math.sqrt(bm) / 4; mag[y * w + x] = m;
      if (m >= 2.5) { ang[y * w + x] = Math.atan2(by, bx); gxs[y * w + x] = bx / (4 * m); gys[y * w + x] = by / (4 * m); }
    }
    const TB = 90, diag = Math.ceil(Math.hypot(w, h)), RB = 2 * diag + 1, acc = new Float32Array(TB * RB);
    const cs = new Float32Array(TB), sn = new Float32Array(TB);
    for (let t = 0; t < TB; t++) { cs[t] = Math.cos((t * Math.PI) / TB); sn[t] = Math.sin((t * Math.PI) / TB); }
    for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
      const i = y * w + x, m = mag[i]; if (m < 2.5) continue;
      // keep only the crest of the edge (thin it across the gradient)
      const ex = Math.round(gxs[i]), ey = Math.round(gys[i]);
      if (mag[i + ey * w + ex] > m || mag[i - ey * w - ex] >= m) continue;
      let a = ang[i]; if (a < 0) a += Math.PI; if (a >= Math.PI) a -= Math.PI;
      const t0 = Math.round((a / Math.PI) * TB), wt = m >= 4 ? 1 : m / 4;
      for (let dt = -3; dt <= 3; dt++) {
        let t = t0 + dt; if (t < 0) t += TB; else if (t >= TB) t -= TB;
        acc[t * RB + ((x * cs[t] + y * sn[t] + 0.5) | 0) + diag] += wt;
      }
    }
    // the strongest lines, each far from the others
    const lines = [];
    for (let pick = 0; pick < 14; pick++) {
      let bi = -1, bv = Math.max(w, h) * 0.07;
      for (let i = 0; i < acc.length; i++) if (acc[i] > bv) { bv = acc[i]; bi = i; }
      if (bi < 0) break;
      const t = (bi / RB) | 0, rho = (bi % RB) - diag;
      lines.push({ t, rho, x: rho * cs[t], y: rho * sn[t], dx: -sn[t], dy: cs[t] });
      for (let dt = -5; dt <= 5; dt++) { // clear its neighbourhood (wrapping at 180°, where the distance turns over)
        const tt = t + dt, wrap = tt < 0 || tt >= TB, T2 = (tt + TB) % TB, r0 = wrap ? -rho : rho;
        for (let dr = -6; dr <= 6; dr++) { const rr = r0 + dr + diag; if (rr >= 0 && rr < RB) acc[T2 * RB + rr] = 0; }
      }
    }
    const angle = (A, B) => { const d = Math.abs(A.t - B.t) % TB; return (Math.min(d, TB - d) * 180) / TB; };
    const gap = (A, B) => Math.abs((B.x - A.x) * A.dy - (B.y - A.y) * A.dx);
    const pairs = [];
    for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) {
      if (angle(lines[i], lines[j]) < 32 && gap(lines[i], lines[j]) > Math.min(w, h) * 0.15) pairs.push([lines[i], lines[j]]);
    }
    const out = [];
    for (let i = 0; i < pairs.length; i++) for (let j = i + 1; j < pairs.length; j++) {
      const [A, B] = pairs[i], [D, E] = pairs[j];
      if (angle(A, D) < 40 || angle(B, E) < 40) continue;
      const pts = [meet(A, D), meet(D, B), meet(B, E), meet(E, A)];
      if (pts.some((p) => !p || p[0] < -w * 0.04 || p[1] < -h * 0.04 || p[0] > w * 1.04 || p[1] > h * 1.04)) continue;
      const q = order(pts).map((p) => [Math.min(1, Math.max(0, p[0] / w)), Math.min(1, Math.max(0, p[1] / h))]);
      if (sane(q, w / h)) out.push(q);
    }
    return out;
  }
  // corners ordered from the one nearest the top-left, clockwise on screen
  function order(pick) {
    const cx = pick.reduce((s, p) => s + p[0], 0) / 4, cy = pick.reduce((s, p) => s + p[1], 0) / 4;
    const P = pick.slice().sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx));
    let s0 = 0; for (let i = 1; i < 4; i++) if (P[i][0] + P[i][1] < P[s0][0] + P[s0][1]) s0 = i;
    return [0, 1, 2, 3].map((i) => P[(s0 + i) % 4]);
  }
  // (1) Paper is bright and has little colour; the table behind it usually is darker or more coloured.
  // Score each pixel, blur, split with Otsu's threshold, keep the bright region in the middle.
  function detectRegion(img, w, h) {
    const n = w * h, s = new Float32Array(n);
    for (let i = 0, p = 0; i < n; i++, p += 4) {
      const r = img[p], g = img[p + 1], b = img[p + 2];
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      s[i] = 0.299 * r + 0.587 * g + 0.114 * b - 0.7 * (mx - mn);
    }
    const blur = (a) => { // two box passes, radius 2
      const t = new Float32Array(n);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0, c = 0; for (let k = -2; k <= 2; k++) { const xx = x + k; if (xx >= 0 && xx < w) { v += a[y * w + xx]; c++; } } t[y * w + x] = v / c; }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0, c = 0; for (let k = -2; k <= 2; k++) { const yy = y + k; if (yy >= 0 && yy < h) { v += t[yy * w + x]; c++; } } a[y * w + x] = v / c; }
    };
    const otsu = (a) => {
      const hist = new Uint32Array(256);
      for (let i = 0; i < n; i++) hist[Math.max(0, Math.min(255, a[i] | 0))]++;
      let sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i];
      let sB = 0, wB = 0, best = 0, th = 128;
      for (let i = 0; i < 256; i++) {
        wB += hist[i]; if (!wB) continue; const wF = n - wB; if (!wF) break;
        sB += i * hist[i]; const mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) * (mB - mF);
        if (v > best) { best = v; th = i; }
      }
      return th;
    };
    // connected regions on one side of the threshold. The paper is the one under the middle of the picture, or the
    // largest; a region that runs along the picture's edges is the table, not the paper.
    const lab = new Int32Array(n), stack = new Int32Array(n), centre = ((h >> 1) * w) + (w >> 1), rim = 2 * (w + h);
    let id = 0;
    const regions = (a, th, want) => {
      const found = [], on = (j) => (a[j] > th) === want;
      for (let i = 0; i < n; i++) {
        if (!on(i) || lab[i]) continue;
        id++; let sp = 0, area = 0, edge = 0; stack[sp++] = i; lab[i] = id;
        while (sp) {
          const j = stack[--sp]; area++;
          const x = j % w, y = (j / w) | 0;
          if (x === 0 || y === 0 || x === w - 1 || y === h - 1) edge++;
          if (x > 0 && !lab[j - 1] && on(j - 1)) { lab[j - 1] = id; stack[sp++] = j - 1; }
          if (x < w - 1 && !lab[j + 1] && on(j + 1)) { lab[j + 1] = id; stack[sp++] = j + 1; }
          if (y > 0 && !lab[j - w] && on(j - w)) { lab[j - w] = id; stack[sp++] = j - w; }
          if (y < h - 1 && !lab[j + w] && on(j + w)) { lab[j + w] = id; stack[sp++] = j + w; }
        }
        found.push({ id, area, edge });
      }
      const ok = found.filter((r) => r.area >= n * 0.05 && r.area <= n * 0.93 && r.edge < rim * 0.25);
      return ok.find((r) => r.id === lab[centre]) || ok.sort((x, y) => y.area - x.area)[0] || null;
    };
    // 1. paper: bright and with little colour
    blur(s); let th = otsu(s);
    let choice = regions(s, th, true);
    const bright = th, score = s.slice();
    if (!choice) {
      // 2. whatever differs from the table: the table's colour is read along the picture's border
      // (a coloured card on a light table, whose colours straddle the brightness split)
      const R = [], G = [], B = [];
      for (let i = 0; i < n; i++) { const x = i % w, y = (i / w) | 0; if (x && y && x < w - 1 && y < h - 1) continue; R.push(img[i * 4]); G.push(img[i * 4 + 1]); B.push(img[i * 4 + 2]); }
      const med = (a) => a.sort((x, y) => x - y)[a.length >> 1], r0 = med(R), g0 = med(G), b0 = med(B);
      for (let i = 0, p = 0; i < n; i++, p += 4) s[i] = Math.min(255, (Math.abs(img[p] - r0) + Math.abs(img[p + 1] - g0) + Math.abs(img[p + 2] - b0)) * 1.2);
      blur(s);
      // "different" means clearly more than the table differs from itself along the border
      const rimD = []; for (let i = 0; i < n; i++) { const x = i % w, y = (i / w) | 0; if (!x || !y || x === w - 1 || y === h - 1) rimD.push(s[i]); }
      th = Math.max(30, med(rimD) * 3 + 12); lab.fill(0); id = 0;
      choice = regions(s, th, true);
    }
    // 3. last, a darker object on a light table by brightness alone
    if (!choice) { s.set(score); th = bright; lab.fill(0); id = 0; choice = regions(s, th, false); }
    if (!choice) return null;
    const pick = choice.id;
    // corners: the four points of the region's outline that span the largest quadrilateral. Works for a
    // paper turned at any angle (the old "outermost along the diagonals" missed tilted pages).
    const edge = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const j = y * w + x;
      if (lab[j] !== pick) continue;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1 || lab[j - 1] !== pick || lab[j + 1] !== pick || lab[j - w] !== pick || lab[j + w] !== pick) edge.push([x + 0.5, y + 0.5]);
    }
    const q4 = bestQuad(simplify(hull(edge), Math.max(w, h) * 0.012));
    if (!q4) return null;
    // the corners where the four straight sides meet: a folded or rounded corner, or a thumb on the edge, then does
    // not pull a corner inwards. Along each side, walk in from just outside until the paper starts; fit a line.
    const inR = (x, y) => { const X = Math.round(x), Y = Math.round(y); return X >= 0 && Y >= 0 && X < w && Y < h && lab[Y * w + X] === pick; };
    const cx = (q4[0][0] + q4[1][0] + q4[2][0] + q4[3][0]) / 4, cy = (q4[0][1] + q4[1][1] + q4[2][1] + q4[3][1]) / 4;
    const sideLines = q4.map((a, i) => {
      const b = q4[(i + 1) % 4], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, band = Math.max(4, len * 0.12);
      let nx = (b[1] - a[1]) / len, ny = -(b[0] - a[0]) / len;
      if (((a[0] + b[0]) / 2 - cx) * nx + ((a[1] + b[1]) / 2 - cy) * ny < 0) { nx = -nx; ny = -ny; }
      const pts = [];
      for (let k = 1; k < 40; k++) {
        const t = 0.04 + (0.92 * k) / 40, px = a[0] + (b[0] - a[0]) * t, py = a[1] + (b[1] - a[1]) * t;
        for (let s2 = band; s2 >= -band * 2; s2 -= 0.5) if (inR(px + nx * s2, py + ny * s2)) { pts.push([px + nx * s2, py + ny * s2]); break; }
      }
      return pts.length >= 8 ? fitLine(pts) : null;
    });
    const short = Math.min(...q4.map((a, i) => Math.hypot(q4[(i + 1) % 4][0] - a[0], q4[(i + 1) % 4][1] - a[1])));
    const q = q4.map((c, i) => {
      const A = sideLines[(i + 3) % 4], B = sideLines[i], m = A && B && A.n >= 8 && B.n >= 8 && meet(A, B);
      const p = m && Math.hypot(m[0] - c[0], m[1] - c[1]) < short * 0.25 ? m : c;
      return [Math.min(1, Math.max(0, p[0] / w)), Math.min(1, Math.max(0, p[1] / h))];
    });
    return sane(q, w / h) ? q : null;
  }
  // Sharper corners: the paper was found on a small picture. On a bigger one, look across each side for the step
  // from table to paper, fit a straight line through those points, and meet the lines at the corners.
  // A corner that would move far is left where it was.
  // check: { C, w, h } of the small picture (colours()); a refined outline that moved far and sits clearly worse there
  // than the one it started from (a line of the tablecloth beside the page) is not taken.
  function refine(img, w, h, quadN, reach, check) {
    const q = quadN.map((p) => [p[0] * w, p[1] * h]), r = Math.max(6, Math.round(Math.max(w, h) * (reach || 0.02)));
    const cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, cy = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4;
    const at = (x, y) => {
      const X = Math.max(1, Math.min(w - 2, Math.round(x))), Y = Math.max(1, Math.min(h - 2, Math.round(y)));
      let v = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const p = ((Y + dy) * w + X + dx) * 4, R = img[p], G = img[p + 1], B = img[p + 2];
        v += 0.299 * R + 0.587 * G + 0.114 * B - 0.7 * (Math.max(R, G, B) - Math.min(R, G, B));
      }
      return v / 9;
    };
    const lines = [];
    for (let i = 0; i < 4; i++) {
      const a = q[i], b = q[(i + 1) % 4], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      let nx = (b[1] - a[1]) / len, ny = -(b[0] - a[0]) / len;
      if (((a[0] + b[0]) / 2 - cx) * nx + ((a[1] + b[1]) / 2 - cy) * ny < 0) { nx = -nx; ny = -ny; } // pointing out of the paper
      // Across each of 23 places along the side: every clear step from inside to outside (either way: paper on a dark
      // table, a card on a light one), as [x, y, which way, how much, how far out].
      const S = [];
      for (let k = 1; k < 24; k++) {
        const t = 0.08 + (0.84 * k) / 24, px = a[0] + (b[0] - a[0]) * t, py = a[1] + (b[1] - a[1]) * t;
        const st = [];
        for (let d = -r; d <= r; d++) st.push(at(px + (d - 2) * nx, py + (d - 2) * ny) - at(px + (d + 2) * nx, py + (d + 2) * ny));
        let M = 0; for (const v of st) M = Math.max(M, Math.abs(v));
        const c = [];
        for (let j = 0; j < st.length; j++) {
          const v = st[j], m = Math.abs(v);
          if (m < 5 || m < M * 0.3) continue;
          if ((j > 0 && Math.abs(st[j - 1]) > m && Math.sign(st[j - 1]) === Math.sign(v)) || (j < st.length - 1 && Math.abs(st[j + 1]) > m && Math.sign(st[j + 1]) === Math.sign(v))) continue;
          c.push([px + (j - r) * nx, py + (j - r) * ny, Math.sign(v), m, j - r]);
        }
        S.push(c.sort((x, y) => y[3] - x[3]).slice(0, 4));
      }
      // Lines through two steps of the same kind at different places; the line most places agree with is the edge.
      // Among lines nearly as well supported, the outermost wins: a dark band printed just inside the page's edge
      // (a header, a card's stripe) is a straight step too, and often a stronger one, but it is not the edge.
      // Wood grain or a pattern on the table gives no line that many places agree with.
      let cands = [];
      for (let i1 = 0; i1 < S.length; i1++) for (let i2 = i1 + 5; i2 < S.length; i2++) for (const p1 of S[i1]) for (const p2 of S[i2]) {
        if (p1[2] !== p2[2]) continue;
        const L = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) || 1, ux = (p2[0] - p1[0]) / L, uy = (p2[1] - p1[1]) / L;
        let n = 0, w2 = 0, out = 0; const inl = [];
        for (const c of S) {
          let bestP = null, bd = 1.6;
          for (const p of c) { if (p[2] !== p1[2]) continue; const dd = Math.abs((p[0] - p1[0]) * uy - (p[1] - p1[1]) * ux); if (dd < bd) { bd = dd; bestP = p; } }
          if (bestP) { n++; w2 += bestP[3]; out += bestP[4]; inl.push(bestP); }
        }
        cands.push({ n, w: w2, out: out / (n || 1), inl });
      }
      if (!cands.length) { lines.push(null); continue; }
      const most = Math.max(...cands.map((c) => c.n));
      cands = cands.filter((c) => c.n >= Math.max(8, most * 0.75));
      if (!cands.length) { lines.push(null); continue; }
      const strongest = Math.max(...cands.map((c) => c.w / c.n));
      cands = cands.filter((c) => c.w / c.n >= strongest * 0.4);
      cands.sort((x, y) => y.out - x.out || y.w - x.w);
      const pts = cands[0].inl;
      lines.push(fitLine(pts));
    }
    const out = q.map((c, i) => {
      const A = lines[(i + 3) % 4], B = lines[i], m = A && B && meet(A, B);
      return !m || Math.hypot(m[0] - c[0], m[1] - c[1]) > r * 1.5 ? [c[0] / w, c[1] / h] : [Math.min(1, Math.max(0, m[0] / w)), Math.min(1, Math.max(0, m[1] / h))];
    });
    const moved = Math.max(...out.map((p, i) => Math.hypot((p[0] - quadN[i][0]) * w, (p[1] - quadN[i][1]) * h))) / Math.max(w, h);
    if (check && moved > 0.018 && judge(check.C, check.w, check.h, out) < judge(check.C, check.w, check.h, quadN) - 0.1) return quadN;
    return out;
  }
  // A straight line through points (least squares, perpendicular distance), then again through the points that sit
  // on it: a folded corner, a thumb on the edge or a stray mark does not pull it away.
  function fitLine(pts) {
    const once = (P) => {
      const n = P.length, mx = P.reduce((s, p) => s + p[0], 0) / n, my = P.reduce((s, p) => s + p[1], 0) / n;
      let sxx = 0, sxy = 0, syy = 0; for (const p of P) { const dx = p[0] - mx, dy = p[1] - my; sxx += dx * dx; sxy += dx * dy; syy += dy * dy; }
      const a = 0.5 * Math.atan2(2 * sxy, sxx - syy);
      return { x: mx, y: my, dx: Math.cos(a), dy: Math.sin(a) };
    };
    const off = (L, p) => Math.abs((p[0] - L.x) * L.dy - (p[1] - L.y) * L.dx);
    let P = pts, L = once(P);
    for (let k = 0; k < 3; k++) {
      const r = P.map((p) => off(L, p)).sort((a, b) => a - b), cut = Math.max(1.2, r[r.length >> 1] * 2.5);
      const keep = P.filter((p) => off(L, p) <= cut);
      if (keep.length < 5 || keep.length === P.length) break;
      P = keep; L = once(P);
    }
    L.n = P.length;
    return L;
  }
  function meet(A, B) { const det = A.dx * B.dy - A.dy * B.dx; if (Math.abs(det) < 1e-3) return null; const t = ((B.x - A.x) * B.dy - (B.y - A.y) * B.dx) / det; return [A.x + A.dx * t, A.y + A.dy * t]; }
  // The paper's true width ÷ height, from its four corners in a photo taken at an angle (the camera's focal length is
  // worked out from the same corners; Zhang & He, "Whiteboard scanning and image enhancement", 2007). Corners in
  // pixels, top-left, top-right, bottom-right, bottom-left; w × h the picture. Falls back to the sides' lengths when
  // the photo is taken almost straight on (then the sides already tell).
  function trueAspect(q, w, h) {
    const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const plain = ((d(q[0], q[1]) + d(q[3], q[2])) / 2) / ((d(q[0], q[3]) + d(q[1], q[2])) / 2);
    const u0 = w / 2, v0 = h / 2, m1 = [q[0][0], q[0][1], 1], m2 = [q[1][0], q[1][1], 1], m3 = [q[3][0], q[3][1], 1], m4 = [q[2][0], q[2][1], 1];
    const X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], D = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const k2 = D(X(m1, m4), m3) / D(X(m2, m4), m3), k3 = D(X(m1, m4), m2) / D(X(m3, m4), m2);
    const n2 = m2.map((v, i) => k2 * v - m1[i]), n3 = m3.map((v, i) => k3 * v - m1[i]);
    const zz = n2[2] * n3[2];
    if (!isFinite(k2) || !isFinite(k3) || Math.abs(zz) < 1e-6) return plain;
    const f2 = -((n2[0] * n3[0] - (n2[0] * n3[2] + n2[2] * n3[0]) * u0 + zz * u0 * u0) + (n2[1] * n3[1] - (n2[1] * n3[2] + n2[2] * n3[1]) * v0 + zz * v0 * v0)) / zz;
    const big = Math.max(w, h);
    if (!(f2 > 0) || Math.sqrt(f2) < 0.3 * big || Math.sqrt(f2) > 5 * big) return plain;
    const f = Math.sqrt(f2), g = (n) => ((n[0] - u0 * n[2]) / f) ** 2 + ((n[1] - v0 * n[2]) / f) ** 2 + n[2] * n[2];
    const r = Math.sqrt(g(n2) / g(n3));
    return isFinite(r) && r > 0.2 && r < 5 ? r : plain;
  }
  // Paper sizes a page usually is: ISO A (A4, A5, A3 share one shape), US Letter, US Legal and 8½ × 13.
  // ratio is long side ÷ short side; pts the PDF page size in points (portrait).
  function pageFormat(ratio) {
    const F = [
      { id: 'a4', ratio: Math.SQRT2, pts: [595.28, 841.89] },
      { id: 'letter', ratio: 11 / 8.5, pts: [612, 792] },
      { id: 'legal', ratio: 14 / 8.5, pts: [612, 1008] },
      { id: 'folio', ratio: 13 / 8.5, pts: [612, 936] },
    ];
    const r = ratio >= 1 ? ratio : 1 / ratio; let best = null;
    for (const f of F) { const e = Math.abs(r - f.ratio) / f.ratio; if (e < 0.03 && (!best || e < best.e)) best = Object.assign({ e }, f); }
    return best;
  }
  // Convex hull (monotone chain), counter-clockwise in screen coordinates.
  function hull(pts) {
    if (pts.length < 3) return pts.slice();
    const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of P) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    lo.pop(); up.pop();
    return lo.concat(up);
  }
  // Drop hull points that lie almost on the line between their neighbours, until few are left.
  function simplify(poly, eps) {
    let P = poly.slice();
    const dist = (p, a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / L; };
    for (let e = eps; P.length > 24 && e < eps * 64; e *= 1.6) {
      let changed = true;
      while (changed && P.length > 4) {
        changed = false;
        for (let i = 0; i < P.length && P.length > 4; i++) {
          const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length];
          if (dist(P[i], a, b) < e) { P.splice(i, 1); changed = true; i--; }
        }
      }
    }
    return P;
  }
  // The largest-area quadrilateral with corners on the polygon, ordered top-left, top-right, bottom-right, bottom-left.
  function bestQuad(P) {
    const n = P.length;
    if (n < 4) return null;
    const tri = (a, b, c) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2;
    let best = 0, pick = null;
    for (let i = 0; i < n; i++) for (let k = i + 2; k < n; k++) {
      let j1 = -1, a1 = 0, j2 = -1, a2 = 0;
      for (let j = i + 1; j < k; j++) { const t = tri(P[i], P[j], P[k]); if (t > a1) { a1 = t; j1 = j; } }
      for (let j = k + 1; j < n + i; j++) { const t = tri(P[i], P[k], P[j % n]); if (t > a2) { a2 = t; j2 = j % n; } }
      if (j1 >= 0 && j2 >= 0 && a1 + a2 > best) { best = a1 + a2; pick = [P[i], P[j1], P[k], P[j2]]; }
    }
    return pick ? order(pick) : null;
  }
  // ---------- checking the picture ----------
  // Sharpness: how much the brightness changes from one pixel to the next (variance of the Laplacian).
  // A shaky or out-of-focus photo has soft edges and scores low. Only compared with itself or a loose floor.
  function sharpness(img, w, h) {
    const g = new Float32Array(w * h);
    for (let i = 0, p = 0; i < g.length; i++, p += 4) g[i] = 0.299 * img[p] + 0.587 * img[p + 1] + 0.114 * img[p + 2];
    let s = 0, s2 = 0, n = 0;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, v = g[i - 1] + g[i + 1] + g[i - w] + g[i + w] - 4 * g[i];
      s += v; s2 += v * v; n++;
    }
    return n ? s2 / n - (s / n) * (s / n) : 0;
  }
  // Light: the page's average brightness, and the share of burnt-out white (a lamp or window reflected on it).
  function light(img, w, h) {
    let sum = 0, burnt = 0; const n = w * h;
    for (let p = 0; p < n * 4; p += 4) {
      const l = 0.299 * img[p] + 0.587 * img[p + 1] + 0.114 * img[p + 2]; sum += l;
      if (img[p] > 250 && img[p + 1] > 250 && img[p + 2] > 250) burnt++;
    }
    return { mean: sum / n, glare: burnt / n };
  }
  // Sideways text: lines of text make the ink pile up in rows. When it piles up in columns instead, the page is
  // on its side; the side where the lines start together (the left margin) tells which way to turn it.
  // Returns the quarter turns (clockwise) that put it upright: 0, 1, 2 or 3. Upside down: the lines end together
  // on the left and start ragged on the right. Centred or justified text gives no clear answer: then no turn.
  function orient(img, w, h) {
    const g = new Float32Array(w * h); let mean = 0;
    for (let i = 0, p = 0; i < g.length; i++, p += 4) { g[i] = 0.299 * img[p] + 0.587 * img[p + 1] + 0.114 * img[p + 2]; mean += g[i]; }
    mean /= g.length;
    const ink = (i) => g[i] < Math.min(mean - 50, 150);
    const rows = new Float32Array(h), cols = new Float32Array(w); let total = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (ink(y * w + x)) { rows[y]++; cols[x]++; total++; }
    if (total < w * h * 0.004 || total > w * h * 0.35) return 0;
    const peaky = (a) => { let m = 0; for (const v of a) m += v; m /= a.length; let v2 = 0; for (const v of a) v2 += (v - m) * (v - m); return m ? Math.sqrt(v2 / a.length) / m : 0; };
    const pr = peaky(rows), pc = peaky(cols);
    const sd = (a) => { const m = a.reduce((s, v) => s + v, 0) / a.length; return Math.sqrt(a.reduce((s, v) => s + (v - m) * (v - m), 0) / a.length); };
    if (!(pc > pr * 1.5 && pc > 0.8)) {
      if (!(pr > pc * 1.2 && pr > 0.6)) return 0;
      // upright or upside down: each line of text, where its ink starts and ends
      const starts = [], ends = [];
      for (let y = 0; y < h;) {
        if (rows[y] < 2) { y++; continue; }
        let y2 = y; while (y2 < h && rows[y2] >= 2) y2++;
        let a = w, b = -1;
        for (let yy = y; yy < y2; yy++) for (let x = 0; x < w; x++) if (ink(yy * w + x)) { if (x < a) a = x; if (x > b) b = x; }
        if (b - a > w * 0.15) { starts.push(a); ends.push(b); }
        y = y2;
      }
      if (starts.length < 5) return 0;
      const ss = sd(starts), se = sd(ends);
      return se * 2 < ss && se < w * 0.03 ? 2 : 0;
    }
    // the page is on its side: compare how evenly the text columns start at the top and end at the bottom
    const first = [], last = [];
    for (let x = 0; x < w; x++) {
      if (cols[x] < 2) continue;
      let a = -1, b = -1; for (let y = 0; y < h; y++) if (ink(y * w + x)) { if (a < 0) a = y; b = y; }
      first.push(a); last.push(b);
    }
    return sd(first) <= sd(last) ? 3 : 1;
  }
  // The machine-readable lines of a passport (and of many ID cards): two or three lines of small, even characters
  // across nearly the whole width, next to one long edge. Looks along each edge; returns how many quarter turns
  // (clockwise) bring them to the bottom, and how many such lines it saw, or null when there are none.
  function mrz(img, w, h) {
    const g = new Float32Array(w * h); let mean = 0;
    for (let i = 0, p = 0; i < g.length; i++, p += 4) { g[i] = 0.299 * img[p] + 0.587 * img[p + 1] + 0.114 * img[p + 2]; mean += g[i]; }
    mean /= g.length;
    const cut = Math.min(mean - 45, 140), ink = (x, y) => g[y * w + x] < cut;
    // side 0 bottom, 1 right, 2 top, 3 left: walk "rows" parallel to that edge, from the edge inwards
    const TURNS = [0, 1, 2, 3];
    let best = null;
    for (let side = 0; side < 4; side++) {
      const along = side % 2 ? h : w, deep = Math.round((side % 2 ? w : h) * 0.3);
      const at = (u, v) => (side === 0 ? ink(u, h - 1 - v) : side === 2 ? ink(u, v) : side === 1 ? ink(w - 1 - v, u) : ink(v, u));
      let lines = 0, run = 0;
      for (let v = 0; v < deep; v++) {
        let a = -1, b = -1, flips = 0, prev = false;
        for (let u = 0; u < along; u++) { const k = at(u, v); if (k) { if (a < 0) a = u; b = u; } if (k !== prev) flips++; prev = k; }
        const code = a >= 0 && (b - a) > along * 0.72 && flips > along * 0.14;
        if (code) run++; else { if (run >= 2) lines++; run = 0; }
      }
      if (run >= 2) lines++;
      if (lines >= 2 && (!best || lines > best.lines)) best = { turns: TURNS[side], lines };
    }
    return best;
  }
  // Draw src (a canvas, an image or the video) into ctx at w × h, halving it step by step first: one big step skips
  // most pixels, and the lines of text on a page turn into harsh noise that hides the paper's edges. Halving averages
  // them, as a real shrink does. The in-between canvases are kept for the next frame.
  const halves = [];
  function shrinkInto(ctx, src, sw, sh, w, h) {
    let from = src, fw = sw, fh = sh, i = 0;
    while (fw > w * 2.2 && fh > h * 2.2) {
      const nw = Math.round(fw / 2), nh = Math.round(fh / 2);
      const c = halves[i] || (halves[i] = el('canvas')); if (c.width !== nw || c.height !== nh) { c.width = nw; c.height = nh; }
      const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'medium'; x.drawImage(from, 0, 0, fw, fh, 0, 0, nw, nh);
      from = c; fw = nw; fh = nh; i++;
    }
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium'; ctx.drawImage(from, 0, 0, fw, fh, 0, 0, w, h);
  }
  function smallData(canvas, long) {
    const k = Math.min(1, long / Math.max(canvas.width, canvas.height)), w = Math.max(8, Math.round(canvas.width * k)), h = Math.max(8, Math.round(canvas.height * k));
    const c = el('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); shrinkInto(x, canvas, canvas.width, canvas.height, w, h);
    return { d: x.getImageData(0, 0, w, h).data, w, h };
  }

  function quadArea(q) { let a = 0; for (let i = 0; i < 4; i++) { const p = q[i], r = q[(i + 1) % 4]; a += p[0] * r[1] - r[0] * p[1]; } return Math.abs(a) / 2; }
  // ar: the picture's width ÷ height, so the corners' angles are measured as they look (0..1 squashes them)
  function sane(q, ar) {
    if (quadArea(q) < 0.04) return false;
    const k = ar || 1;
    for (let i = 0; i < 4; i++) { // convex, with no corner sharper than about 45°
      const a = q[(i + 3) % 4], b = q[i], c = q[(i + 1) % 4];
      const v1 = [(a[0] - b[0]) * k, a[1] - b[1]], v2 = [(c[0] - b[0]) * k, c[1] - b[1]];
      const cos = (v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(...v1) * Math.hypot(...v2) || 1);
      if (cos > 0.72 || cos < -0.72) return false;
    }
    return true;
  }
  const fullQuad = () => [[0.04, 0.04], [0.96, 0.04], [0.96, 0.96], [0.04, 0.96]];
  function detectCanvas(src) {
    const k = 220 / Math.max(src.width, src.height), w = Math.max(8, Math.round(src.width * k)), h = Math.max(8, Math.round(src.height * k));
    const c = el('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true });
    shrinkInto(x, src, src.width, src.height, w, h);
    return detect(x.getImageData(0, 0, w, h).data, w, h);
  }

  // the corners found on a small picture, made exact on a bigger one
  function refineCanvas(src, q, reach) {
    const k = Math.min(1, 1200 / Math.max(src.width, src.height)), w = Math.max(8, Math.round(src.width * k)), h = Math.max(8, Math.round(src.height * k));
    const c = el('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(src, 0, 0, w, h);
    const sm = smallData(src, 220);
    const r = refine(x.getImageData(0, 0, w, h).data, w, h, q, reach, { C: colours(sm.d, sm.w, sm.h), w: sm.w, h: sm.h });
    return sane(r, w / h) ? r : q;
  }
  // a rough fingerprint of the picture (16×12 grey cells), to notice when the next page is in place
  function sig(img, w, h) {
    const out = new Float32Array(192), cnt = new Uint16Array(192);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4, c = ((y * 12 / h) | 0) * 16 + ((x * 16 / w) | 0);
      out[c] += 0.299 * img[p] + 0.587 * img[p + 1] + 0.114 * img[p + 2]; cnt[c]++;
    }
    for (let i = 0; i < 192; i++) out[i] /= cnt[i] || 1;
    return out;
  }
  // share of the page that is ink (a blank back side has almost none)
  function inkShare(img, w, h) {
    let mean = 0; const n = w * h, g = new Float32Array(n);
    for (let i = 0, p = 0; i < n; i++, p += 4) { g[i] = 0.299 * img[p] + 0.587 * img[p + 1] + 0.114 * img[p + 2]; mean += g[i]; }
    mean /= n; let k = 0; for (let i = 0; i < n; i++) if (g[i] < Math.min(mean - 50, 150)) k++;
    return k / n;
  }
  // a small grey copy of a finished page (128 × 176), to notice the same page taken twice. Tested: the same page
  // cropped a few pixels differently scores under 12; a different page with the same line layout over 21
  function fingerprint(img, w, h) {
    const sum = new Float32Array(FW * FH), cnt = new Uint16Array(FW * FH);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { // each cell: the average of its pixels
      const p = (y * w + x) * 4, c = Math.min(FH - 1, (y * FH / h) | 0) * FW + Math.min(FW - 1, (x * FW / w) | 0);
      sum[c] += 0.299 * img[p] + 0.587 * img[p + 1] + 0.114 * img[p + 2]; cnt[c]++;
    }
    for (let i = 0; i < sum.length; i++) sum[i] /= cnt[i] || 1;
    // softened a little (3×3), so a crop off by a pixel or two still matches, while words still show
    const f = new Uint8Array(FW * FH);
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
      let v = 0, k = 0;
      for (let j = -2; j <= 2; j++) for (let i = -1; i <= 1; i++) { const yy = y + j, xx = x + i; if (yy >= 0 && xx >= 0 && yy < FH && xx < FW) { v += sum[yy * FW + xx]; k++; } }
      f[y * FW + x] = v / k;
    }
    return f;
  }
  // how different two pages look, allowing a slightly different crop (shifts of up to 3 cells, about 2% of the page);
  // every second cell is enough
  function pageDiff(a, b) {
    let best = 1e9;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      let d = 0, n = 0;
      for (let y = 4; y < FH - 4; y += 2) for (let x = 4; x < FW - 4; x += 2) { d += Math.abs(a[y * FW + x] - b[(y + dy) * FW + x + dx]); n++; }
      best = Math.min(best, d / n);
    }
    return best;
  }
  // where an open book or register folds: the darkest column near the middle, if it stands out; else the middle
  function gutter(img, w, h) {
    const col = new Float32Array(w);
    for (let y = Math.round(h * 0.1); y < h * 0.9; y++) for (let x = 0; x < w; x++) { const p = (y * w + x) * 4; col[x] += 0.299 * img[p] + 0.587 * img[p + 1] + 0.114 * img[p + 2]; }
    const a = Math.round(w * 0.4), b = Math.round(w * 0.6); let m = a;
    for (let x = a; x <= b; x++) if (col[x] < col[m]) m = x;
    const mid = Array.from(col.slice(a, b + 1)).sort((x, y) => x - y)[(b - a) >> 1];
    return col[m] < mid * 0.93 ? m / w : 0.5;
  }
  const sigDiff = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - b[i]); return d / a.length; };

  // ---------- straightening ----------
  // The homography that takes the output rectangle to the four corners in the photo.
  function homography(from, to) {
    const A = [], B = [];
    for (let i = 0; i < 4; i++) {
      const [x, y] = from[i], [u, v] = to[i];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); B.push(v);
    }
    for (let c = 0; c < 8; c++) { // Gaussian elimination
      let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]]; [B[c], B[p]] = [B[p], B[c]];
      for (let r = 0; r < 8; r++) { if (r === c) continue; const f = A[r][c] / A[c][c]; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; B[r] -= f * B[c]; }
    }
    return B.map((b, i) => b / A[i][i]).concat(1);
  }
  // the shapes a photo is squared to: ID cards (ID-1, 85.6 × 54 mm), passport pages (ID-3, 125 × 88 mm), A4 and Letter
  const SHAPES = { card: [85.6 / 54], passport: [125 / 88, 176 / 125], doc: [Math.SQRT2, 11 / 8.5] };
  function warp(src, quadN, kind) {
    const W = src.width, H = src.height, q = quadN.map((p) => [p[0] * W, p[1] * H]);
    const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    let ow = Math.max(d(q[0], q[1]), d(q[3], q[2])), oh = Math.max(d(q[0], q[3]), d(q[1], q[2]));
    // the paper's true shape, worked out from the perspective; a page close to a known paper size takes that size
    const est = trueAspect(q, W, H), long = Math.max(ow, oh), wide = est >= 1;
    let ratio = wide ? est : 1 / est, fmt = null;
    if (!kind || kind === 'doc') { fmt = pageFormat(ratio); if (fmt) ratio = fmt.ratio; }
    else for (const std of SHAPES[kind]) if (Math.abs(ratio - std) / std < 0.06) { ratio = std; break; }
    if (wide) { ow = long; oh = long / ratio; } else { oh = long; ow = long / ratio; }
    const k = Math.min(1, LONG / Math.max(ow, oh)); ow = Math.max(16, Math.round(ow * k)); oh = Math.max(16, Math.round(oh * k));
    // a hair inside the found edges, so no table shows along the border
    const e = Math.round(Math.max(ow, oh) * 0.007);
    const m = homography([[-e, -e], [ow + e, -e], [ow + e, oh + e], [-e, oh + e]], q);
    const sctx = src.getContext('2d', { willReadFrequently: true }), sd = sctx.getImageData(0, 0, W, H).data;
    const out = el('canvas'); out.width = ow; out.height = oh;
    const octx = out.getContext('2d'), od = octx.createImageData(ow, oh), o = od.data;
    for (let y = 0, p = 0; y < oh; y++) {
      for (let x = 0; x < ow; x++, p += 4) {
        const z = m[6] * x + m[7] * y + 1, sx = (m[0] * x + m[1] * y + m[2]) / z, sy = (m[3] * x + m[4] * y + m[5]) / z;
        const x0 = Math.max(0, Math.min(W - 2, sx | 0)), y0 = Math.max(0, Math.min(H - 2, sy | 0)), fx = Math.min(1, Math.max(0, sx - x0)), fy = Math.min(1, Math.max(0, sy - y0));
        const i00 = (y0 * W + x0) * 4, i10 = i00 + 4, i01 = i00 + W * 4, i11 = i01 + 4;
        for (let c = 0; c < 3; c++) {
          const top = sd[i00 + c] + (sd[i10 + c] - sd[i00 + c]) * fx, bot = sd[i01 + c] + (sd[i11 + c] - sd[i01 + c]) * fx;
          o[p + c] = top + (bot - top) * fy;
        }
        o[p + 3] = 255;
      }
    }
    octx.putImageData(od, 0, 0);
    out.fmt = fmt && fmt.id; // the paper size found, for the PDF page
    return out;
  }

  // ---------- cleaning up ----------
  // "Documento": estimate the paper's own light (text removed by taking the brightest nearby pixels,
  // then smoothed), divide by it to lift shadows, and whiten the paper. "B/N": the same in grey, firmer.
  function enhance(src, mode) {
    const w = src.width, h = src.height, out = el('canvas'); out.width = w; out.height = h;
    const ctx = out.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(src, 0, 0);
    if (mode === 'orig') return out;
    const sw = Math.max(4, Math.round(w / 24)), sh = Math.max(4, Math.round(h / 24));
    const sm = el('canvas'); sm.width = sw; sm.height = sh; const sx = sm.getContext('2d', { willReadFrequently: true });
    sx.drawImage(src, 0, 0, sw, sh);
    const s = sx.getImageData(0, 0, sw, sh), a = s.data, t = new Uint8ClampedArray(a);
    for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) { // brightest within 2 cells: the paper, not the ink
      for (let c = 0; c < 3; c++) {
        let m = 0;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < sw && yy < sh) m = Math.max(m, a[(yy * sw + xx) * 4 + c]); }
        t[(y * sw + x) * 4 + c] = m;
      }
    }
    s.data.set(t); sx.putImageData(s, 0, 0);
    const bg = el('canvas'); bg.width = w; bg.height = h; const bx = bg.getContext('2d', { willReadFrequently: true });
    bx.imageSmoothingEnabled = true; bx.imageSmoothingQuality = 'high'; bx.drawImage(sm, 0, 0, w, h);
    const B = bx.getImageData(0, 0, w, h).data, img = ctx.getImageData(0, 0, w, h), P = img.data;
    const bw = mode === 'bw';
    for (let i = 0; i < P.length; i += 4) {
      let r = Math.min(255, (P[i] / Math.max(40, B[i])) * 255), g = Math.min(255, (P[i + 1] / Math.max(40, B[i + 1])) * 255), b = Math.min(255, (P[i + 2] / Math.max(40, B[i + 2])) * 255);
      if (bw) { const l = 0.299 * r + 0.587 * g + 0.114 * b; const v = l > 200 ? 255 : Math.max(0, (l - 60) * 1.6); r = g = b = v; }
      else { // a gentle curve: paper to white, ink a little darker
        const f = (v) => (v > 235 ? 255 : Math.max(0, Math.pow(v / 255, 1.25) * 262));
        r = f(r); g = f(g); b = f(b);
      }
      P[i] = r; P[i + 1] = g; P[i + 2] = b;
    }
    // crisper letters: add back a little of the difference from the 3×3 average (unsharp mask)
    const O = new Uint8ClampedArray(P), amt = bw ? 0.35 : 0.55, W4 = w * 4;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) {
        const j = i + c, avg = (O[j - W4 - 4] + O[j - W4] + O[j - W4 + 4] + O[j - 4] + O[j] + O[j + 4] + O[j + W4 - 4] + O[j + W4] + O[j + W4 + 4]) / 9;
        P[j] = O[j] + amt * (O[j] - avg);
      }
    }
    ctx.putImageData(img, 0, 0);
    return out;
  }
  function rotate(src, turns) {
    turns = ((turns % 4) + 4) % 4; if (!turns) return src;
    const out = el('canvas'); out.width = turns % 2 ? src.height : src.width; out.height = turns % 2 ? src.width : src.height;
    const c = out.getContext('2d'); c.translate(out.width / 2, out.height / 2); c.rotate(turns * Math.PI / 2); c.drawImage(src, -src.width / 2, -src.height / 2);
    return out;
  }
  const toJpeg = (canvas, q) => new Promise((ok) => canvas.toBlob((b) => b.arrayBuffer().then((x) => ok(new Uint8Array(x))), 'image/jpeg', q || Q));
  // a kept page back on a canvas (to turn it or make it smaller)
  async function unpack(p) {
    const bmp = await createImageBitmap(new Blob([p.jpg], { type: 'image/jpeg' })); // (blob: images are outside the page's CSP)
    const c = el('canvas'); c.width = bmp.width; c.height = bmp.height; c.getContext('2d').drawImage(bmp, 0, 0); bmp.close();
    return c;
  }
  // Cédula or other card: front and back on one A4 page, about 1.6 times real size, one above the other.
  // Passport page: one per A4 page, about 1.4 times real size. Always lying flat (landscape), as they are read.
  function idPage(sides, kind) {
    const W = 1240, H = 1754, out = el('canvas'); out.width = W; out.height = H;
    const c = out.getContext('2d'); c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H);
    const cw = Math.round(W * (kind === 'passport' ? 0.83 : 0.65)); let y = Math.round(H * 0.08);
    sides.filter(Boolean).forEach((side) => {
      const s = side.height > side.width ? rotate(side, 1) : side, h = Math.round(cw * s.height / s.width), x = Math.round((W - cw) / 2);
      c.drawImage(s, x, y, cw, h); c.lineWidth = 2; c.strokeStyle = '#c8c8c8'; c.strokeRect(x - 1, y - 1, cw + 2, h + 2);
      y += h + Math.round(H * 0.06);
    });
    return out;
  }
  function thumb(canvas) {
    const k = 160 / Math.max(canvas.width, canvas.height), t = el('canvas');
    t.width = Math.round(canvas.width * k); t.height = Math.round(canvas.height * k); t.getContext('2d').drawImage(canvas, 0, 0, t.width, t.height);
    return t.toDataURL('image/jpeg', 0.7);
  }

  // ---------- the PDF: one JPEG per page, each page A4 wide ----------
  function makePdf(pages, title) {
    const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
    const push = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
    const n = pages.length, total = 3 + 3 * n;
    push('%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n');
    const obj = (i, body) => { offs[i] = len; push(`${i} 0 obj\n${body}\nendobj\n`); };
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, `<< /Type /Pages /Count ${n} /Kids [${pages.map((_, i) => `${3 + 3 * i} 0 R`).join(' ')}] >>`);
    pages.forEach((p, i) => {
      const pg = 3 + 3 * i, ct = pg + 1, im = pg + 2;
      // a page of a known paper size gets that size (turned with the page); otherwise A4 wide, as tall as it is
      const known = { a4: [595.28, 841.89], letter: [612, 792], legal: [612, 1008], folio: [612, 936] }[p.fmt];
      const pw = known ? (p.w > p.h ? known[1] : known[0]) : 595.28, ph = known ? (p.w > p.h ? known[0] : known[1]) : +(pw * p.h / p.w).toFixed(2);
      obj(pg, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${ct} 0 R >>`);
      const cs = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
      obj(ct, `<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`);
      offs[im] = len;
      push(`${im} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpg.length} >>\nstream\n`);
      push(p.jpg); push('\nendstream\nendobj\n');
    });
    // the file's properties: its name, made by the Juris scanner, and when (UTF-16 so accents survive)
    const u16 = (t) => '<FEFF' + Array.from(String(t || '')).map((ch) => { const c = ch.codePointAt(0); return c > 0xffff ? '003F' : c.toString(16).toUpperCase().padStart(4, '0'); }).join('') + '>';
    const d = new Date(), z = (v) => String(v).padStart(2, '0');
    const stamp = `D:${d.getUTCFullYear()}${z(d.getUTCMonth() + 1)}${z(d.getUTCDate())}${z(d.getUTCHours())}${z(d.getUTCMinutes())}${z(d.getUTCSeconds())}Z`;
    obj(total, `<< /Title ${u16(title)} /Creator ${u16('Juris · escáner')} /Producer ${u16('Juris')} /CreationDate (${stamp}) >>`);
    const xref = len;
    let x = `xref\n0 ${total + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= total; i++) x += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
    push(x + `trailer\n<< /Size ${total + 1} /Root 1 0 R /Info ${total} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(parts, { type: 'application/pdf' });
  }

  // ---------- the scanner screen ----------
  function open(form, start) {
    const input = form.querySelector('input[type=file]'), max = Number(form.dataset.max || 15) * 1024 * 1024;
    const where = form.closest('.md-need, .req, .leo-now, li, .panel');
    const what = where && where.querySelector('h3, .md-t strong, strong');
    const baseName = ((what && what.textContent) || T('Documento', 'Document', 'Dokument')).replace(/[—–].*$/, '').replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 60) || 'Documento';
    const pages = []; let camFailed = false, stream = null, timer = 0, smooth = null, still = 0, auto = true, busy = false, lastFocus = document.activeElement;
    // peak: the sharpest recent frame; shot: how sharp the photo taken was next to it; card: front + back mode
    let peak = 0, lastSharp = 0, shot = null, torch = false, cardFront = null, fast = false;
    // what is being scanned: 'doc' (papers), 'card' (cédula: front and back) or 'passport' (one page at a time).
    // An upload box that asks for a cédula or a passport opens in that mode.
    const need = ((what && what.textContent) || '').toLowerCase();
    let kind = start || (/c[ée]dula|id card|ausweis/.test(need) ? 'card' : /pasaporte|passport|reisepass/.test(need) ? 'passport' : 'doc');

    const box = el('div', 'scan'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', T('Escanear documento', 'Scan document', 'Dokument scannen'));
    const say = el('p', 'scan-say'); say.setAttribute('aria-live', 'polite');
    const close = btn('scan-x', '✕', T('Cerrar el escáner', 'Close the scanner', 'Scanner schließen'));
    const top = el('div', 'scan-top'); top.append(close, say);
    const stage = el('div', 'scan-stage');
    const bar = el('div', 'scan-bar');
    box.append(top, stage, bar);
    document.body.append(box); document.documentElement.classList.add('scan-open');
    close.focus();
    // The phone's Back button closes the scanner, instead of leaving the page (a "no" to losing the pages keeps it open)
    let inHistory = false;
    const onBack = () => { if (!inHistory) return; inHistory = false; quit(); if (box.isConnected) enter(); };
    const enter = () => { try { history.pushState({ scan: 1 }, ''); inHistory = true; } catch (e) { /* none */ } };
    const leave = () => { removeEventListener('popstate', onBack); if (inHistory) { inHistory = false; history.back(); } };
    enter(); addEventListener('popstate', onBack);

    const stop = () => { clearInterval(timer); timer = 0; if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; } };
    const quit = () => {
      if (pages.length && !window.confirm(T('¿Cerrar sin subir las páginas escaneadas? Se borran de este teléfono.', 'Close without uploading the scanned pages? They are deleted from this phone.', 'Ohne Hochladen der gescannten Seiten schließen? Sie werden von diesem Handy gelöscht.'))) return;
      if (pages.length) forget();
      leave(); stop(); box.remove(); document.documentElement.classList.remove('scan-open'); if (lastFocus && lastFocus.focus) lastFocus.focus();
    };
    close.addEventListener('click', quit);
    box.addEventListener('keydown', (e) => { if (e.key === 'Escape') quit(); });
    const strip = () => {
      const s = el('div', 'scan-strip');
      pages.forEach((p, i) => { const im = el('img'); im.src = p.thumb; im.alt = T('Página ', 'Page ', 'Seite ') + (i + 1); s.append(im); });
      return s;
    };

    const autoPage = (src, q) => { const flat = warp(src, q, 'doc'), l = smallData(flat, 360), c = rotate(enhance(flat, 'doc'), orient(l.d, l.w, l.h)); c.fmt = flat.fmt; return c; };
    // a finished page, with what the review needs to spot a blank or repeated page
    const pageOf = async (c, fmt) => { const l = smallData(c, 400); return { fmt: fmt || null, jpg: await toJpeg(c), w: c.width, h: c.height, thumb: thumb(c), ink: inkShare(l.d, l.w, l.h), fp: fingerprint(l.d, l.w, l.h) }; };
    const keepPage = async (c, fmt) => { pages.push(await pageOf(c, fmt)); save(); };
    const key = form.action + '|' + baseName; let saveT = 0;
    const save = () => { if (!window.indexedDB) return; clearTimeout(saveT); saveT = setTimeout(() => (pages.length ? drafts.put(key, { at: Date.now(), kind, pages: pages.slice() }) : drafts.del(key)), 250); };
    const forget = () => { clearTimeout(saveT); if (window.indexedDB) drafts.del(key); };
    // card mode left with only the front: keep the front alone
    const flushCard = () => { if (cardFront) { const f = cardFront; cardFront = null; return keepPage(idPage([f], 'card'), 'a4'); } return Promise.resolve(); };

    // 1. camera
    async function camera() {
      stage.textContent = ''; bar.textContent = ''; smooth = null; still = 0;
      const video = el('video', 'scan-video'); video.playsInline = true; video.muted = true; video.setAttribute('playsinline', '');
      const over = el('canvas', 'scan-over');
      const ring = el('span', 'scan-ring'); ring.hidden = true;
      stage.append(video, over, ring);
      const shutter = btn('scan-shutter', '', T('Tomar la foto', 'Take the photo', 'Foto aufnehmen'));
      const autoB = btn('scan-chip' + (auto ? ' on' : ''), auto ? T('Auto ✓', 'Auto ✓', 'Auto ✓') : T('Auto', 'Auto', 'Auto'), T('Foto automática', 'Automatic photo', 'Automatisches Foto'));
      autoB.setAttribute('aria-pressed', String(auto));
      autoB.addEventListener('click', () => { auto = !auto; autoB.classList.toggle('on', auto); autoB.textContent = auto ? 'Auto ✓' : 'Auto'; autoB.setAttribute('aria-pressed', String(auto)); still = 0; });
      const done = btn('scan-chip scan-done', pages.length ? T('Listo', 'Done', 'Fertig') + ' (' + pages.length + ')' : T('Elegir foto', 'Pick a photo', 'Foto wählen'));
      const cardB = btn('scan-chip' + (kind === 'card' ? ' on' : ''), '🪪 ' + T('Cédula', 'ID card', 'Ausweis'), T('Cédula o tarjeta: frente y reverso en una sola página', 'ID or card: front and back on one page', 'Ausweis oder Karte: Vorder- und Rückseite auf einer Seite'));
      cardB.setAttribute('aria-pressed', String(kind === 'card'));
      const passB = btn('scan-chip' + (kind === 'passport' ? ' on' : ''), '🛂 ' + T('Pasaporte', 'Passport', 'Reisepass'), T('Pasaporte: la página de la foto, y otras si hacen falta', 'Passport: the photo page, and others if needed', 'Reisepass: die Seite mit dem Foto und weitere, wenn nötig'));
      passB.setAttribute('aria-pressed', String(kind === 'passport'));
      const hello = () => (fast
        ? T('Modo rápido: ponga la primera hoja. Cuando la guarde, ponga la siguiente encima.', 'Fast mode: lay the first sheet. When it is kept, lay the next one on top.', 'Schnellmodus: Legen Sie das erste Blatt hin. Ist es gespeichert, legen Sie das nächste darauf.')
        : kind === 'card'
        ? (cardFront ? T('Ahora el reverso: dele la vuelta, dentro del marco.', 'Now the back: turn it over, inside the frame.', 'Jetzt die Rückseite: Drehen Sie sie um, im Rahmen.') : T('Ponga el frente de la cédula dentro del marco, sobre una mesa oscura.', 'Put the front of the ID card inside the frame, on a dark table.', 'Legen Sie die Vorderseite des Ausweises in den Rahmen, auf einen dunklen Tisch.'))
        : kind === 'passport'
        ? T('Abra el pasaporte en la página de la foto, dentro del marco. Que se vean las líneas con <<<.', 'Open the passport at the photo page, inside the frame. The lines with <<< must show.', 'Öffnen Sie den Pass auf der Fotoseite, im Rahmen. Die Zeilen mit <<< müssen zu sehen sein.')
        : T('Ponga el papel sobre una mesa, con buena luz. Lo busco yo.', 'Lay the paper on a table, in good light. I will find it.', 'Legen Sie das Papier auf einen Tisch, bei gutem Licht. Ich finde es.'));
      cardB.addEventListener('click', () => setMode(false, kind === 'card' ? 'doc' : 'card'));
      passB.addEventListener('click', () => setMode(false, kind === 'passport' ? 'doc' : 'passport'));
      const fastB = btn('scan-chip' + (fast ? ' on' : ''), '⚡ ' + T('Rápido', 'Fast', 'Schnell'), T('Modo rápido: guarda cada página sola; usted solo pasa las hojas', 'Fast mode: keeps each page by itself; you just turn the sheets', 'Schnellmodus: Jede Seite wird von selbst behalten; Sie blättern nur um'));
      fastB.setAttribute('aria-pressed', String(fast));
      const galB = btn('scan-chip', '🖼 ' + T('Galería', 'Gallery', 'Galerie'), T('Elegir fotos que ya tiene en el teléfono', 'Choose photos already on the phone', 'Fotos wählen, die schon auf dem Handy sind'));
      galB.addEventListener('click', gallery);
      const setMode = (f, c) => {
        fast = f; if (kind === 'card' && c !== 'card') flushCard().then(refresh); kind = c;
        [[fastB, fast], [cardB, kind === 'card'], [passB, kind === 'passport']].forEach(([b, on]) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
        say.textContent = hello(); still = 0;
      };
      fastB.addEventListener('click', () => setMode(!fast, 'doc'));
      const opts = el('div', 'scan-opts'); opts.append(autoB, fastB, cardB, passB, galB);
      stage.append(opts);
      const left = el('div', 'scan-left');
      const right = el('div', 'scan-right');
      const refresh = () => {
        left.textContent = ''; if (pages.length) left.append(strip());
        done.textContent = pages.length || cardFront ? T('Listo', 'Done', 'Fertig') + ' (' + pages.length + ')' : T('Elegir foto', 'Pick a photo', 'Foto wählen');
      };
      right.append(done); refresh();
      bar.append(left, shutter, right);
      done.addEventListener('click', () => { if (camFailed) picker(); else if (pages.length || cardFront) { stop(); review(); } else picker(); });
      say.textContent = hello();
      try {
        stream = stream || await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
      } catch (e) {
        stop(); say.textContent = T('No pude abrir la cámara. Tome la foto con la cámara del teléfono.', 'I could not open the camera. Take the photo with the phone camera.', 'Ich konnte die Kamera nicht öffnen. Machen Sie das Foto mit der Handykamera.');
        camFailed = true; shutter.remove(); autoB.remove(); fastB.remove(); done.textContent = T('Tomar foto', 'Take photo', 'Foto aufnehmen');
        if (pages.length) { const fin = btn('scan-chip', T('Listo', 'Done', 'Fertig') + ' (' + pages.length + ')'); fin.addEventListener('click', review); left.append(fin); }
        return;
      }
      video.srcObject = stream; await video.play().catch(() => {});
      const track = stream.getVideoTracks()[0], caps = (track && track.getCapabilities && track.getCapabilities()) || {};
      const setTorch = (on) => track.applyConstraints({ advanced: [{ torch: on }] }).then(() => true, () => false);
      if (caps.torch) { // the phone's flashlight, where the browser lets us switch it
        const torchB = btn('scan-chip scan-torch' + (torch ? ' on' : ''), '🔦', T('Linterna', 'Flashlight', 'Taschenlampe'));
        torchB.setAttribute('aria-pressed', String(torch));
        torchB.addEventListener('click', async () => { if (await setTorch(!torch)) { torch = !torch; torchB.classList.toggle('on', torch); torchB.setAttribute('aria-pressed', String(torch)); } });
        opts.append(torchB);
        if (torch) setTorch(true);
      }
      const dim = () => T(' Hay poca luz', ' The light is low', ' Es ist wenig Licht') + (caps.torch && !torch ? T(': encienda la linterna 🔦.', ': turn on the flashlight 🔦.', ': Schalten Sie die Taschenlampe ein 🔦.') : T(': acérquese a una lámpara o ventana.', ': move near a lamp or window.', ': Gehen Sie näher an eine Lampe oder ein Fenster.'));
      const mid = el('canvas'), mctx = mid.getContext('2d', { willReadFrequently: true }); peak = 0;
      const small = el('canvas'), sctx = small.getContext('2d', { willReadFrequently: true });
      const fit = () => { // where the picture sits inside the stage (object-fit: contain)
        const r = stage.getBoundingClientRect(), vw = video.videoWidth || 1, vh = video.videoHeight || 1, k = Math.min(r.width / vw, r.height / vh);
        return { x: (r.width - vw * k) / 2, y: (r.height - vh * k) / 2, w: vw * k, h: vh * k, sw: r.width, sh: r.height };
      };
      // cédula and passport: a frame of the right shape in the middle, to show where to put it
      const frame = () => {
        const vw = video.videoWidth || 16, vh = video.videoHeight || 9, ratio = kind === 'card' ? 85.6 / 54 : 125 / 88;
        let fw = vw * 0.72, fh = fw / ratio; if (fh > vh * 0.72) { fh = vh * 0.72; fw = fh * ratio; }
        const x0 = (vw - fw) / 2 / vw, y0 = (vh - fh) / 2 / vh, x1 = 1 - x0, y1 = 1 - y0;
        return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      };
      const draw = (q) => {
        const f = fit(), dpr = devicePixelRatio || 1; over.width = f.sw * dpr; over.height = f.sh * dpr;
        const c = over.getContext('2d'); c.scale(dpr, dpr); c.clearRect(0, 0, f.sw, f.sh);
        if (!q && kind !== 'doc') {
          const g = frame().map((p) => [f.x + p[0] * f.w, f.y + p[1] * f.h]);
          c.setLineDash([10, 8]); c.lineWidth = 3; c.strokeStyle = 'rgba(255, 255, 255, 0.9)';
          c.beginPath(); g.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.stroke(); c.setLineDash([]);
        }
        if (!q) return;
        c.beginPath(); q.forEach((p, i) => { const X = f.x + p[0] * f.w, Y = f.y + p[1] * f.h; if (i) c.lineTo(X, Y); else c.moveTo(X, Y); }); c.closePath();
        c.fillStyle = 'rgba(29, 79, 143, 0.22)'; c.fill(); c.lineWidth = 3; c.strokeStyle = still > 4 ? '#f3c96a' : '#ffffff'; c.stroke();
      };
      const snap = async () => {
        if (busy || !video.videoWidth) return; busy = true; buzz(30); if (window.LegalSound) window.LegalSound.play('scan');
        const full = el('canvas'); full.width = video.videoWidth; full.height = video.videoHeight; full.getContext('2d').drawImage(video, 0, 0);
        const found = detectCanvas(full);
        // a card on a light table may not stand out: then look for its edges near the frame
        const q = found ? refineCanvas(full, found) : smooth || (kind !== 'doc' ? refineCanvas(full, frame(), 0.08) : fullQuad());
        shot = peak ? lastSharp / peak : null;
        if (fast && found) { // keep it as it is and wait for the next sheet
          const pg = autoPage(full, q); await keepPage(pg, pg.fmt);
          buzz([15, 40, 15]); stage.classList.remove('scan-flash'); void stage.offsetWidth; stage.classList.add('scan-flash');
          before = lastSig; still = 0; smooth = null; busy = false; ring.hidden = true; draw(null); refresh();
          say.textContent = T('Página ', 'Page ', 'Seite ') + pages.length + T(' guardada. Ponga la siguiente hoja.', ' kept. Lay the next sheet.', ' gespeichert. Legen Sie das nächste Blatt hin.');
          if (pages.length >= MAX_PAGES) { stop(); review(); }
          return;
        }
        clearInterval(timer); timer = 0; busy = false;
        adjust(full, q);
      };
      let before = null, lastSig = null; // fast mode: the picture when the last page was kept
      shutter.addEventListener('click', snap);
      timer = setInterval(() => {
        if (!video.videoWidth || busy) return;
        const k = 220 / Math.max(video.videoWidth, video.videoHeight); small.width = Math.round(video.videoWidth * k); small.height = Math.round(video.videoHeight * k);
        shrinkInto(sctx, video, video.videoWidth, video.videoHeight, small.width, small.height);
        const data = sctx.getImageData(0, 0, small.width, small.height).data, q = detect(data, small.width, small.height);
        const lit = light(data, small.width, small.height), dark = lit.mean < 55;
        // laminated cards and passport pages shine: say so while there is time to tilt
        const shine = kind !== 'doc' && lit.glare > 0.008 ? T(' Hay un reflejo: incline un poco el teléfono.', ' There is a reflection: tilt the phone a little.', ' Es gibt eine Spiegelung: Neigen Sie das Handy etwas.') : '';
        lastSig = sig(data, small.width, small.height);
        if (before) { // fast mode: wait until the picture has changed (the next sheet is on top)
          if (sigDiff(before, lastSig) < 14) { ring.hidden = true; still = 0; draw(null); return; }
          before = null;
        }
        if (!q) { smooth = null; still = 0; ring.hidden = true; draw(null); say.textContent = (kind === 'doc' ? T('Buscando el papel…', 'Looking for the paper…', 'Ich suche das Papier…') : hello()) + (dark ? dim() : ''); return; }
        // sharpness on a mid-size frame: wait for a frame about as sharp as the best of the last seconds
        const km = 360 / Math.max(video.videoWidth, video.videoHeight); mid.width = Math.round(video.videoWidth * km); mid.height = Math.round(video.videoHeight * km);
        mctx.drawImage(video, 0, 0, mid.width, mid.height);
        lastSharp = sharpness(mctx.getImageData(0, 0, mid.width, mid.height).data, mid.width, mid.height);
        peak = Math.max(peak * 0.96, lastSharp);
        const crisp = lastSharp >= peak * 0.85;
        const moved = smooth ? Math.max(...q.map((p, i) => Math.hypot(p[0] - smooth[i][0], p[1] - smooth[i][1]))) : 1;
        smooth = smooth ? smooth.map((p, i) => [p[0] * 0.6 + q[i][0] * 0.4, p[1] * 0.6 + q[i][1] * 0.4]) : q;
        still = moved < 0.02 ? still + 1 : 0;
        draw(smooth);
        if (smooth.some((p) => p[0] < 0.012 || p[0] > 0.988 || p[1] < 0.012 || p[1] > 0.988)) { // a side runs off the picture
          still = 0; ring.hidden = true;
          say.textContent = T('Aléjese un poco: parte del papel queda fuera.', 'Move back a little: part of the paper is cut off.', 'Gehen Sie etwas zurück: Ein Teil des Papiers fehlt.');
          return;
        }
        if (kind === 'doc' && quadArea(smooth) < 0.14) { // found, but too small to read well once straightened
          still = 0; ring.hidden = true;
          say.textContent = T('Lo veo. Acérquese un poco para que se lea bien.', 'I see it. Come a little closer so it reads well.', 'Ich sehe es. Gehen Sie etwas näher heran, damit es gut lesbar ist.');
          return;
        }
        if (auto && still >= 3) { ring.hidden = false; ring.classList.toggle('go', true); say.textContent = T('¡Quieto! Tomando la foto…', 'Hold still! Taking the photo…', 'Stillhalten! Foto wird aufgenommen…'); }
        else { ring.hidden = true; say.textContent = T('Lo veo. ', 'I see it. ', 'Ich sehe es. ') + (auto ? T('Mantenga el teléfono quieto.', 'Hold the phone still.', 'Halten Sie das Handy still.') : T('Toque el botón para tomar la foto.', 'Tap the button to take the photo.', 'Tippen Sie auf den Knopf für das Foto.')) + (dark ? dim() : shine); }
        if (auto && still >= 9 && (crisp || still >= 24)) snap();
      }, 130);
    }

    // fallback: the phone's own camera or gallery
    function picker() {
      const f = el('input'); f.type = 'file'; f.accept = 'image/*'; f.setAttribute('capture', 'environment');
      f.addEventListener('change', () => {
        const file = f.files[0]; if (!file) return;
        const rd = new FileReader();
        rd.onload = () => {
          const im = new Image();
          im.onload = () => {
            const k = Math.min(1, 2400 / Math.max(im.naturalWidth, im.naturalHeight)), c = el('canvas');
            c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
            stop(); shot = null; const d = detectCanvas(c); adjust(c, d ? refineCanvas(c, d) : fullQuad());
          };
          im.onerror = () => { say.textContent = T('No pude leer esa foto. Pruebe con otra.', 'I could not read that photo. Try another one.', 'Ich konnte das Foto nicht lesen. Versuchen Sie ein anderes.'); };
          im.src = rd.result;
        };
        rd.readAsDataURL(file);
      });
      f.click();
    }

    // photos already on the phone: one goes to the corners screen; several are straightened by themselves
    function gallery() {
      const f = el('input'); f.type = 'file'; f.accept = 'image/*'; f.multiple = true;
      f.addEventListener('change', async () => {
        const files = Array.from(f.files || []).slice(0, MAX_PAGES - pages.length); if (!files.length) return;
        stop(); stage.textContent = ''; bar.textContent = '';
        let bad = 0;
        for (let i = 0; i < files.length; i++) {
          say.textContent = T('Preparando la foto ', 'Preparing photo ', 'Foto wird vorbereitet: ') + (i + 1) + T(' de ', ' of ', ' von ') + files.length + '…';
          let bmp; try { bmp = await createImageBitmap(files[i]); } catch (e) { bad++; continue; }
          const k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height)), c = el('canvas');
          c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); bmp.close();
          const d = detectCanvas(c), q = d ? refineCanvas(c, d) : [[0, 0], [1, 0], [1, 1], [0, 1]];
          if (files.length === 1) { shot = null; return adjust(c, d ? q : fullQuad()); }
          const pg = autoPage(c, q); await keepPage(pg, pg.fmt);
        }
        if (!pages.length) { say.textContent = T('No pude leer esas fotos. Pruebe con otras.', 'I could not read those photos. Try others.', 'Ich konnte die Fotos nicht lesen. Versuchen Sie andere.'); return camera(); }
        await review();
        if (bad) say.textContent = bad + T(' foto(s) no se pudieron leer. ', ' photo(s) could not be read. ', ' Foto(s) konnten nicht gelesen werden. ') + say.textContent;
      });
      f.click();
    }

    // 2. corners: drag them onto the paper's corners, with a magnifier under the finger
    function adjust(src, quad) {
      stop(); stage.textContent = ''; bar.textContent = '';
      say.textContent = T('Mueva los puntos a las esquinas del papel.', 'Move the dots onto the corners of the paper.', 'Ziehen Sie die Punkte auf die Ecken des Papiers.');
      const cv = el('canvas', 'scan-adjust'); stage.append(cv);
      // handles 0–3 are the corners; 4–7 the middles of the sides, which move a whole side
      let q = quad.map((p) => p.slice()), drag = -1, at = null, from = null, startQ = null;
      const mids = () => [0, 1, 2, 3].map((i) => [(q[i][0] + q[(i + 1) % 4][0]) / 2, (q[i][1] + q[(i + 1) % 4][1]) / 2]);
      const geo = () => { const r = stage.getBoundingClientRect(), k = Math.min(r.width / src.width, r.height / src.height) * 0.94; return { k, x: (r.width - src.width * k) / 2, y: (r.height - src.height * k) / 2, w: r.width, h: r.height }; };
      const paint = () => {
        const g = geo(), dpr = devicePixelRatio || 1; cv.width = g.w * dpr; cv.height = g.h * dpr;
        const c = cv.getContext('2d'); c.scale(dpr, dpr); c.clearRect(0, 0, g.w, g.h);
        c.drawImage(src, g.x, g.y, src.width * g.k, src.height * g.k);
        const P = q.map((p) => [g.x + p[0] * src.width * g.k, g.y + p[1] * src.height * g.k]);
        c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath();
        c.fillStyle = 'rgba(29, 79, 143, 0.18)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#f3c96a'; c.stroke();
        mids().forEach((m, i) => { const X = g.x + m[0] * src.width * g.k, Y = g.y + m[1] * src.height * g.k; c.beginPath(); c.arc(X, Y, drag === 4 + i ? 11 : 8, 0, Math.PI * 2); c.fillStyle = 'rgba(243, 201, 106, 0.95)'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#1d4f8f'; c.stroke(); });
        P.forEach((p, i) => { c.beginPath(); c.arc(p[0], p[1], i === drag ? 15 : 12, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.9)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#1d4f8f'; c.stroke(); });
        if (drag >= 0 && at) { // magnifier above the finger
          const R = 52, cx = Math.min(g.w - R - 4, Math.max(R + 4, at[0])), cy = Math.max(R + 4, at[1] - 95);
          const hp = drag < 4 ? q[drag] : mids()[drag - 4], sx = hp[0] * src.width, sy = hp[1] * src.height;
          c.save(); c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.clip();
          c.fillStyle = '#000'; c.fillRect(cx - R, cy - R, 2 * R, 2 * R);
          c.drawImage(src, sx - R / (g.k * 2.4), sy - R / (g.k * 2.4), (2 * R) / (g.k * 2.4), (2 * R) / (g.k * 2.4), cx - R, cy - R, 2 * R, 2 * R);
          c.restore(); c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
          c.beginPath(); c.moveTo(cx - 9, cy); c.lineTo(cx + 9, cy); c.moveTo(cx, cy - 9); c.lineTo(cx, cy + 9); c.strokeStyle = '#d21f3c'; c.lineWidth = 2; c.stroke();
        }
      };
      const local = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      cv.addEventListener('pointerdown', (e) => {
        const g = geo(), p = local(e); let best = 1e9;
        q.concat(mids()).forEach((c, i) => { const d = Math.hypot(g.x + c[0] * src.width * g.k - p[0], g.y + c[1] * src.height * g.k - p[1]) + (i > 3 ? 6 : 0); if (d < best) { best = d; drag = i; } });
        if (best > 70) { drag = -1; return; }
        from = p; startQ = q.map((v) => v.slice());
        cv.setPointerCapture(e.pointerId); at = p; buzz(10); paint(); e.preventDefault();
      });
      cv.addEventListener('pointermove', (e) => {
        if (drag < 0) return; const g = geo(), p = local(e); at = p;
        const cl = (v) => Math.min(1, Math.max(0, v));
        if (drag < 4) q[drag] = [cl((p[0] - g.x) / (src.width * g.k)), cl((p[1] - g.y) / (src.height * g.k))];
        else { // a side: both its corners move with the finger
          const dx = (p[0] - from[0]) / (src.width * g.k), dy = (p[1] - from[1]) / (src.height * g.k), a = drag - 4, b = (a + 1) % 4;
          q[a] = [cl(startQ[a][0] + dx), cl(startQ[a][1] + dy)]; q[b] = [cl(startQ[b][0] + dx), cl(startQ[b][1] + dy)];
        }
        paint(); e.preventDefault();
      });
      const up = () => { drag = -1; at = null; paint(); };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      addEventListener('resize', paint, { once: true });
      const again = btn('scan-chip', T('Repetir', 'Retake', 'Wiederholen'));
      const whole = btn('scan-chip', T('Toda la foto', 'Whole photo', 'Ganzes Foto'));
      const next = btn('btn scan-go', T('Recortar', 'Crop', 'Zuschneiden') + ' ✓');
      again.addEventListener('click', () => camera());
      whole.addEventListener('click', () => { q = [[0, 0], [1, 0], [1, 1], [0, 1]]; paint(); });
      next.addEventListener('click', () => {
        if (!sane(q)) { say.textContent = T('Las esquinas se cruzan. Póngalas en las 4 esquinas del papel.', 'The corners cross. Put them on the paper’s 4 corners.', 'Die Ecken überkreuzen sich. Setzen Sie sie auf die 4 Ecken des Papiers.'); return; }
        say.textContent = T('Enderezando…', 'Straightening…', 'Wird begradigt…');
        setTimeout(() => preview(warp(src, q, kind), src, q), 30);
      });
      const l = el('div', 'scan-left'); l.append(again);
      const r = el('div', 'scan-right'); r.append(whole, next);
      bar.append(l, r);
      requestAnimationFrame(paint);
    }

    // 3. look: Documento / B y N / Original, and turn
    function preview(flat, src, q) {
      stage.textContent = ''; bar.textContent = '';
      // IDs keep their true colours: the shadow removal would wash out the photo on them
      let mode = kind === 'doc' ? 'doc' : 'orig', turns = 0, shown = null;
      // look at the straightened page: sideways text, blur, dim light, a reflection
      const look = smallData(flat, 360), lit = light(look.d, look.w, look.h), notes = [];
      const code = kind === 'doc' ? null : mrz(look.d, look.w, look.h);
      turns = kind === 'doc' ? orient(look.d, look.w, look.h) : code ? code.turns : 0;
      const sizeName = { a4: 'A4', letter: T('Carta (8½ × 11)', 'Letter (8½ × 11)', 'Letter (8½ × 11)'), legal: T('Legal (8½ × 14)', 'Legal (8½ × 14)', 'Legal (8½ × 14)'), folio: '8½ × 13' }[flat.fmt];
      if (turns) notes.push(T('La giré para que quede derecha.', 'I turned it upright.', 'Ich habe sie aufgerichtet.'));
      if (shot != null && shot < 0.6) notes.push(T('Salió algo borrosa: si no se lee bien, repítala.', 'It came out a little blurry: if it is hard to read, retake it.', 'Sie ist etwas unscharf: Wenn sie schwer lesbar ist, wiederholen Sie sie.'));
      if (kind === 'passport' && !code) notes.push(T('No veo bien las dos líneas con <<< de abajo: deben leerse completas, sin reflejo. Si salieron cortadas, repita la foto.', 'I cannot see the two lines with <<< at the bottom clearly: they must be complete and without glare. If they are cut off, retake the photo.', 'Ich sehe die zwei Zeilen mit <<< unten nicht deutlich: Sie müssen vollständig und ohne Spiegelung sein. Wenn sie abgeschnitten sind, wiederholen Sie das Foto.'));
      if (lit.mean < 90) notes.push(T('Salió oscura: si cuesta leerla, repítala con más luz.', 'It came out dark: if it is hard to read, retake it with more light.', 'Sie ist dunkel: Wenn sie schwer lesbar ist, wiederholen Sie sie mit mehr Licht.'));
      else if (lit.glare > (kind === 'doc' ? 0.06 : 0.02)) notes.push(T('Hay un reflejo de luz: si tapa algo, incline un poco el teléfono y repítala.', 'There is a reflection: if it hides something, tilt the phone a little and retake it.', 'Es gibt eine Spiegelung: Wenn sie etwas verdeckt, neigen Sie das Handy etwas und wiederholen Sie das Foto.'));
      const img = el('canvas', 'scan-result'); stage.append(img);
      const render = () => { shown = rotate(enhance(flat, mode), turns); img.width = shown.width; img.height = shown.height; img.getContext('2d').drawImage(shown, 0, 0); };
      const modes = el('div', 'scan-modes'); modes.setAttribute('role', 'group'); modes.setAttribute('aria-label', T('Aspecto', 'Look', 'Aussehen'));
      [['doc', T('Documento', 'Document', 'Dokument')], ['bw', T('Blanco y negro', 'Black & white', 'Schwarzweiß')], ['orig', T('Original', 'Original', 'Original')]].forEach(([m, label]) => {
        const b = btn('scan-chip' + (m === mode ? ' on' : ''), label); b.setAttribute('aria-pressed', String(m === mode));
        b.addEventListener('click', () => { mode = m; modes.querySelectorAll('button').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); }); render(); });
        modes.append(b);
      });
      // an open book or register: one photo, two pages
      if (kind === 'doc' && flat.width > flat.height * 1.15) {
        const split = btn('scan-chip', '✂ ' + T('2 páginas', '2 pages', '2 Seiten'), T('Libro abierto: separar en dos páginas', 'Open book: split into two pages', 'Offenes Buch: in zwei Seiten teilen'));
        split.addEventListener('click', async () => {
          split.disabled = true; say.textContent = T('Separando las páginas…', 'Splitting the pages…', 'Seiten werden geteilt…');
          const l = smallData(flat, 400), g = Math.round(gutter(l.d, l.w, l.h) * flat.width);
          for (const [x0, x1] of [[0, g], [g, flat.width]]) {
            const half = el('canvas'); half.width = x1 - x0; half.height = flat.height; half.getContext('2d').drawImage(flat, -x0, 0);
            const s2 = smallData(half, 360); await keepPage(rotate(enhance(half, mode), orient(s2.d, s2.w, s2.h)));
          }
          buzz([15, 40, 15]);
          if (pages.length >= MAX_PAGES) return review();
          more();
        });
        modes.append(split);
      }
      const turn = btn('scan-chip', '↻', T('Girar la página', 'Turn the page', 'Seite drehen'));
      turn.addEventListener('click', () => { turns++; render(); });
      modes.append(turn);
      stage.append(modes);
      const back = btn('scan-chip', T('Corregir esquinas', 'Fix corners', 'Ecken korrigieren'));
      back.addEventListener('click', () => adjust(src, q));
      const again = btn('scan-chip', T('Repetir', 'Retake', 'Wiederholen'));
      again.addEventListener('click', () => (camFailed ? picker() : camera()));
      const keep = btn('btn scan-go', T('Guardar página', 'Keep page', 'Seite behalten') + ' ✓');
      keep.addEventListener('click', async () => {
        keep.disabled = true; say.textContent = T('Guardando la página…', 'Saving the page…', 'Seite wird gespeichert…');
        if (kind === 'card' && !cardFront) { cardFront = shown; buzz(15); return camFailed ? (say.textContent = T('Ahora tome la foto del reverso.', 'Now take the photo of the back.', 'Machen Sie jetzt das Foto der Rückseite.'), picker()) : camera(); }
        const pg = kind === 'card' ? idPage([cardFront, shown], 'card') : kind === 'passport' ? idPage([shown], 'passport') : shown; cardFront = null;
        await keepPage(pg, kind === 'doc' ? flat.fmt : 'a4');
        buzz([15, 40, 15]);
        if (pages.length >= MAX_PAGES) return review();
        more();
      });
      if (kind === 'card' && !cardFront) keep.textContent = T('Seguir con el reverso', 'Go on to the back', 'Weiter zur Rückseite') + ' →';
      const l = el('div', 'scan-left'); l.append(notes.length > (turns ? 1 : 0) ? again : back);
      const r = el('div', 'scan-right'); r.append(keep);
      bar.append(l, r);
      say.textContent = (notes.length ? notes.join(' ') : T('Así se verá. Elija el aspecto o gírela si hace falta.', 'This is how it will look. Choose the look or turn it if needed.', 'So wird es aussehen. Wählen Sie das Aussehen oder drehen Sie die Seite.')) + (sizeName ? T(' Tamaño: ', ' Size: ', ' Format: ') + sizeName + '.' : '');
      setTimeout(render, 20);
    }

    // after a page: another one, or finish
    function more() {
      stage.textContent = ''; bar.textContent = '';
      const card = el('div', 'scan-more');
      card.append(el('p', 'scan-more-t', pages.length === 1 ? T('1 página lista.', '1 page ready.', '1 Seite fertig.') : pages.length + T(' páginas listas.', ' pages ready.', ' Seiten fertig.')), strip());
      card.append(el('p', 'scan-more-q', kind === 'card'
        ? T('¿Hay otra cédula, por ejemplo de la otra persona? Escanéela ahora: todo va en un solo PDF.', 'Is there another ID card, for example the other person’s? Scan it now: it all goes in one PDF.', 'Gibt es einen weiteren Ausweis, zum Beispiel der anderen Person? Scannen Sie ihn jetzt: Alles kommt in ein PDF.')
        : kind === 'passport'
        ? T('¿Hace falta otra página del pasaporte (una visa, un sello) u otro pasaporte? Escanéela ahora: todo va en un solo PDF.', 'Is another passport page needed (a visa, a stamp), or another passport? Scan it now: it all goes in one PDF.', 'Wird eine weitere Passseite (ein Visum, ein Stempel) oder ein weiterer Pass gebraucht? Scannen Sie sie jetzt: Alles kommt in ein PDF.')
        : T('¿El documento tiene otra página? Escanéela ahora: todas van juntas en un solo PDF.', 'Does the document have another page? Scan it now: they all go together in one PDF.', 'Hat das Dokument noch eine Seite? Scannen Sie sie jetzt: Alle kommen zusammen in ein PDF.')));
      const add = btn('btn scan-go', '➕ ' + (kind === 'card' ? T('Escanear otra cédula', 'Scan another ID card', 'Weiteren Ausweis scannen') : T('Escanear otra página', 'Scan another page', 'Weitere Seite scannen')));
      const fin = btn('btn btn-ghost scan-fin', T('Terminar y revisar', 'Finish and review', 'Fertig und prüfen'));
      add.addEventListener('click', () => camera());
      fin.addEventListener('click', review);
      card.append(add, fin); stage.append(card); add.focus();
      say.textContent = '';
    }

    // 4. review: order, remove, upload as one PDF
    async function review() {
      stop(); await flushCard(); stage.textContent = ''; bar.textContent = '';
      say.textContent = T('Revise las páginas. Puede cambiar el orden o quitar una.', 'Check the pages. You can change the order or remove one.', 'Prüfen Sie die Seiten. Sie können die Reihenfolge ändern oder eine entfernen.');
      const list = el('ol', 'scan-pages');
      const intro = say.textContent;
      // the same page taken twice; each pair is compared once
      const seen = new WeakMap(), same = (a, b) => { let m = seen.get(a); if (!m) seen.set(a, (m = new WeakMap())); if (!m.has(b)) m.set(b, pageDiff(a, b) < 16); return m.get(b); };
      const draw = () => {
        list.textContent = ''; save();
        const warn = [];
        pages.forEach((p, i) => {
          const li = el('li', 'scan-page'); const im = el('img'); im.src = p.thumb; im.alt = T('Página ', 'Page ', 'Seite ') + (i + 1);
          const n = el('span', 'scan-page-n', String(i + 1));
          // a page that looks blank (a back side), or the same as the one before it
          const blank = kind === 'doc' && p.ink != null && p.ink < 0.0015, twice = i > 0 && p.fp && pages[i - 1].fp && same(pages[i - 1].fp, p.fp);
          if (blank || twice) {
            const t = blank ? T('¿En blanco?', 'Blank?', 'Leer?') : T('¿Repetida?', 'Repeated?', 'Doppelt?');
            const b = el('span', 'scan-page-warn', t); b.setAttribute('data-tip', blank ? T('Parece una página en blanco. Quítela si sobra.', 'It looks like a blank page. Remove it if it is not needed.', 'Sieht aus wie eine leere Seite. Entfernen Sie sie, wenn sie nicht gebraucht wird.') : T('Parece igual a la página anterior. Quítela si la tomó dos veces.', 'It looks the same as the page before. Remove it if you took it twice.', 'Sieht aus wie die Seite davor. Entfernen Sie sie, wenn Sie sie doppelt aufgenommen haben.')); b.tabIndex = 0;
            li.append(b); warn.push((i + 1) + ' ' + t);
          }
          const acts = el('span', 'scan-page-acts');
          const upB = btn('scan-mini', '↑', T('Subir de lugar la página ', 'Move up page ', 'Seite nach oben: ') + (i + 1)); upB.disabled = i === 0;
          const dnB = btn('scan-mini', '↓', T('Bajar de lugar la página ', 'Move down page ', 'Seite nach unten: ') + (i + 1)); dnB.disabled = i === pages.length - 1;
          const rmB = btn('scan-mini scan-rm', '🗑', T('Quitar la página ', 'Remove page ', 'Seite entfernen: ') + (i + 1));
          const tuB = btn('scan-mini', '↻', T('Girar la página ', 'Turn page ', 'Seite drehen: ') + (i + 1));
          tuB.addEventListener('click', async () => {
            tuB.disabled = true; pages[i] = await pageOf(rotate(await unpack(pages[i]), 1), pages[i].fmt); draw();
          });
          upB.addEventListener('click', () => { [pages[i - 1], pages[i]] = [pages[i], pages[i - 1]]; draw(); });
          dnB.addEventListener('click', () => { [pages[i + 1], pages[i]] = [pages[i], pages[i + 1]]; draw(); });
          rmB.addEventListener('click', () => { pages.splice(i, 1); if (!pages.length) return camera(); draw(); });
          acts.append(tuB, upB, dnB, rmB); li.append(n, im, acts); list.append(li);
        });
        say.textContent = warn.length ? T('Revise: página ', 'Check: page ', 'Prüfen: Seite ') + warn.join(', ') + T(' Quite la que sobre.', ' Remove any that is not needed.', ' Entfernen Sie überflüssige.') : intro;
        send.textContent = '⬆ ' + T('Subir PDF', 'Upload PDF', 'PDF hochladen') + ' · ' + pages.length + ' ' + (pages.length === 1 ? T('página', 'page', 'Seite') : T('páginas', 'pages', 'Seiten'));
      };
      const add = btn('scan-chip', '➕ ' + T('Otra página', 'Another page', 'Weitere Seite'));
      add.disabled = pages.length >= MAX_PAGES;
      add.addEventListener('click', () => camera());
      const send = btn('btn scan-go', '');
      send.addEventListener('click', async () => {
        let pdf = makePdf(pages, baseName);
        // too big: make every page a little smaller and lighter, up to three times, before giving up
        for (let t = 0; pdf.size > max && t < 3; t++) {
          send.disabled = add.disabled = true; say.textContent = T('El PDF pesa mucho. Lo hago más liviano…', 'The PDF is heavy. Making it lighter…', 'Das PDF ist groß. Ich mache es kleiner…');
          const k = Math.min(0.9, Math.sqrt(max / pdf.size) * 0.95), quality = [0.72, 0.64, 0.56][t];
          for (let i = 0; i < pages.length; i++) {
            const big = await unpack(pages[i]), c = el('canvas'); c.width = Math.max(16, Math.round(big.width * k)); c.height = Math.max(16, Math.round(big.height * k));
            const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(big, 0, 0, c.width, c.height);
            pages[i] = Object.assign({}, pages[i], { jpg: await toJpeg(c, quality), w: c.width, h: c.height });
          }
          pdf = makePdf(pages, baseName);
        }
        send.disabled = false; add.disabled = pages.length >= MAX_PAGES;
        if (pdf.size > max) { say.textContent = T('El PDF pasa del tamaño permitido. Quite algunas páginas y súbalas en un segundo PDF.', 'The PDF is over the size limit. Remove some pages and upload them in a second PDF.', 'Das PDF ist zu groß. Entfernen Sie einige Seiten und laden Sie sie in einem zweiten PDF hoch.'); return; }
        const file = new File([pdf], baseName + ' - ' + T('escaneado', 'scanned', 'gescannt') + '.pdf', { type: 'application/pdf' });
        const dt = new DataTransfer(); dt.items.add(file); input.files = dt.files;
        stop(); box.remove(); document.documentElement.classList.remove('scan-open');
        // the pages stay on this phone until the firm's server has them (app.js says so)
        form.addEventListener('drop:sent', function gone(e) { if (e.detail.name !== file.name) return; form.removeEventListener('drop:sent', gone); clearTimeout(saveT); e.detail.wait(window.indexedDB ? drafts.del(key) : null); });
        leave();
        const d = form.closest('details'); if (d) d.open = true;
        input.dispatchEvent(new Event('change', { bubbles: true }));
      });
      stage.append(list);
      const l = el('div', 'scan-left'); l.append(add);
      const r = el('div', 'scan-right'); r.append(send);
      bar.append(l, r);
      draw(); send.focus();
    }

    const begin = () => (navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? camera() : picker());
    // pages from before (the phone rang, the tab reloaded): offer to go on with them
    (window.indexedDB ? drafts.get(key) : Promise.resolve(null)).then((d) => {
      if (!d || !d.pages || !d.pages.length || Date.now() - d.at > DAY) return begin();
      const card = el('div', 'scan-more');
      card.append(el('p', 'scan-more-t', d.pages.length === 1 ? T('Tiene 1 página escaneada de antes.', 'You have 1 page scanned earlier.', 'Sie haben 1 früher gescannte Seite.') : T('Tiene ', 'You have ', 'Sie haben ') + d.pages.length + T(' páginas escaneadas de antes.', ' pages scanned earlier.', ' früher gescannte Seiten.')));
      const s0 = el('div', 'scan-strip'); d.pages.forEach((pg, i) => { const im = el('img'); im.src = pg.thumb; im.alt = T('Página ', 'Page ', 'Seite ') + (i + 1); s0.append(im); });
      card.append(s0, el('p', 'scan-more-q', T('Quedaron guardadas solo en este teléfono, sin subir.', 'They were kept only on this phone, not uploaded.', 'Sie sind nur auf diesem Handy gespeichert, nicht hochgeladen.')));
      const go = btn('btn scan-go', T('Seguir con ellas', 'Go on with them', 'Damit weitermachen'));
      const fresh = btn('btn btn-ghost scan-fin', T('Empezar de nuevo', 'Start again', 'Neu beginnen'));
      go.addEventListener('click', () => { pages.push(...d.pages); if (d.kind) kind = d.kind; review(); });
      fresh.addEventListener('click', () => { forget(); begin(); });
      card.append(go, fresh); stage.append(card); go.focus();
    });
  }

  // A "Scan" button under every upload box on a phone
  document.querySelectorAll('form[data-drop]').forEach((form) => {
    const input = form.querySelector('input[type=file]');
    if (!input || form.querySelector('.scan-open-btn') || !/(\.pdf|application\/pdf)/i.test(input.accept || '.pdf')) return;
    const wrap = el('p', 'scan-entry');
    const b = btn('btn btn-ghost scan-open-btn', '📄 ' + T('Escanear con la cámara', 'Scan with the camera', 'Mit der Kamera scannen'));
    const hint = el('small', 'scan-entry-hint', T('Encuentra el papel, lo endereza y junta varias páginas en un solo PDF.', 'Finds the paper, straightens it and puts several pages into one PDF.', 'Findet das Papier, begradigt es und fügt mehrere Seiten zu einem PDF zusammen.'));
    b.addEventListener('click', () => open(form));
    wrap.append(b, hint);
    const zone = form.querySelector('.drop-zone');
    (zone || input).after(wrap);
  });

})();
