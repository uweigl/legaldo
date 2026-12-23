// The egrets over the landscape above the footer (views/partials/paisaje.ejs): small flocks cross the bay on their way to the
// trees. Each bird is a tiny 3D model drawn on a canvas: arm and hand of the wing beat one after the other, the hand folds on
// the way up, the body rides on each stroke, and between beats it glides. Nothing runs while the landscape is out of sight.
(function () {
  'use strict';
  var land = document.querySelector('.paisaje'), cv = land && land.querySelector('.pj-garzas'), g = cv && cv.getContext && cv.getContext('2d');
  if (!g || !('IntersectionObserver' in window)) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // [upper side of the wing, its underside, body, bill, legs] in the light of the hour
  var C = land.classList.contains('pj-tarde') ? ['#f3cfc4', '#a87a8c', '#dcaeb0', '#a85a4a', '#4a2c44']
    : land.classList.contains('pj-alba') ? ['#fbeeea', '#b9a6b4', '#e6d6d8', '#c98d62', '#5c5062'] : ['#ffffff', '#bccbd0', '#f1f3ef', '#e39a3b', '#4c5358'];
  var W = 0, H = 0, flock = null, wait = 0.9, last = 0, raf = 0, seen = false;
  var R = function (a, b) { return a + Math.random() * (b - a); };
  var size = function () {
    var r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0);
  };

  // A new flock: near or far, from either side, on a slow curve; the birds in a loose, uneven line behind the first
  var gather = function () {
    var small = W < 700, k = R(0.68, 1), span = (small ? 36 : Math.max(46, Math.min(74, W * 0.041))) * k, n = Math.round(small ? R(3, 5) : R(4, 7)), arm = Math.random() < 0.5 ? 1 : -1;
    var f = { dir: Math.random() < 0.65 ? 1 : -1, span: span, v: span * 2.6, x: 0, y: H * R(0.42, 0.62), rise: H * R(-0.2, 0.08), wave: H * R(0.03, 0.07), wl: W * R(0.5, 0.9), ph: R(0, 6.3), yaw: R(0.42, 0.85) * (Math.random() < 0.5 ? 1 : -1), birds: [] };
    for (var i = 0; i < n; i++) {
      var side = i % 3 === 2 ? -arm : arm;
      f.birds.push({ dx: i ? span * (0.95 * i + R(-0.2, 0.25)) : 0, dy: i ? side * span * (0.3 * i + R(-0.12, 0.16)) * 0.62 : 0, s: R(0.93, 1.06), hz: R(2.7, 3.15), a: R(0, 6.3), w: R(0.3, 0.6), wp: R(0, 6.3), amp: 1, to: 1, next: R(1.2, 2.6) + i * 0.12 });
    }
    f.len = f.birds[n - 1].dx + span;
    return f;
  };
  var height = function (f, x) { var u = x / W; return f.y + f.rise * u + f.wave * Math.sin(x / f.wl * 6.283 + f.ph); };

  // One bird at (x, y): x forward, y to its left, z up; half a wingspan is 1
  var bird = function (x, y, u, dir, yaw, tilt, roll, th, amp) {
    var cy = Math.cos(yaw), sy = Math.sin(yaw), ce = 0.955, se = 0.296, cr = Math.cos(roll), sr = Math.sin(roll);
    var P = function (a, b, c) { var b2 = b * cr - c * sr, c2 = b * sr + c * cr; return [(a * cy - b2 * sy) * u, -(c2 * ce + (a * sy + b2 * cy) * se) * u]; };
    var sin = Math.sin(th), up = Math.max(0, -sin) * amp;
    var a1 = 0.13 + 0.6 * Math.cos(th) * amp, a2 = 0.03 + 0.86 * Math.cos(th - 0.85) * amp, tw = 0.07 * sin * amp;   // the hand follows the arm; the trailing edge gives way to the air
    var wing = function (s) {
      var c1 = Math.cos(a1), s1 = Math.sin(a1), c2 = Math.cos(a2), s2 = Math.sin(a2), L1 = 0.42 - 0.05 * up, L2 = 0.56 - 0.16 * up, sw = -0.24 - 0.5 * up, fw = 0.07 + 0.07 * up;
      var q = function (d, a, z) { return P(a + fw * d / L1, s * (0.05 + c1 * d), 0.03 + s1 * d + z); };
      var h = function (d, a, z) { return P(a + fw + sw * d, s * (0.05 + c1 * L1 + c2 * d), 0.03 + s1 * L1 + s2 * d + z); };
      var pts = [q(0, 0.13, 0), q(L1 * 0.55, 0.14, 0.012), q(L1, 0.12, 0), h(L2 * 0.55, 0.1, 0), h(L2, 0, 0), h(L2 * 0.72, -0.13, tw), h(L2 * 0.3, -0.17, tw), q(L1 * 0.9, -0.17, tw), q(L1 * 0.4, -0.19, tw * 0.6), q(0, -0.17, 0)];
      var ar = 0, i, n = pts.length; for (i = 0; i < n; i++) { var A = pts[i], B = pts[(i + 1) % n]; ar += A[0] * B[1] - B[0] * A[1]; }
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
      for (i = 1; i < n - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
      g.lineTo(pts[n - 1][0], pts[n - 1][1]); g.closePath();
      g.fillStyle = ar * s < 0 ? C[0] : C[1]; g.fill();   // which side of the wing we see
    };
    g.save(); g.translate(x, y); g.scale(dir, 1); g.rotate(tilt);
    var far = cy > 0 ? 1 : -1;
    wing(far);
    var line = function (pts, w, c) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
    g.lineCap = 'round'; g.lineJoin = 'round';
    line([P(-0.2, 0, -0.02), P(-0.47, 0, 0)], Math.max(0.6, 0.028 * u), C[4]);
    line([P(0.35, 0, 0.055), P(0.48, 0, 0.03)], Math.max(0.7, 0.04 * u), C[3]);
    var t = P(-0.3, 0, 0.02), b1 = P(-0.1, 0, -0.1), b2 = P(0.2, 0, -0.13), n = P(0.37, 0, 0.03), t1 = P(0.26, 0, 0.13), t2 = P(0, 0, 0.08);
    g.beginPath(); g.moveTo(t[0], t[1]); g.bezierCurveTo(b1[0], b1[1], b2[0], b2[1], n[0], n[1]); g.bezierCurveTo(t1[0], t1[1], t2[0], t2[1], t[0], t[1]); g.closePath(); g.fillStyle = C[2]; g.fill();
    wing(-far);
    g.restore();
  };

  var draw = function (dt, now) {
    g.clearRect(0, 0, W, H);
    if (!flock) return;
    var f = flock; f.x += f.v * dt;
    f.birds.forEach(function (b) {
      // Beats for a few seconds, then a short glide; those behind take it up a moment later
      b.next -= dt; if (b.next < 0) { b.to = b.to ? 0 : 1; b.next = b.to ? R(1.8, 4.2) : R(0.45, 1.1); }
      b.amp += ((b.to ? 1 : 0.05) - b.amp) * Math.min(1, dt * 5);
      b.a += dt * 6.283 * b.hz * (0.35 + 0.65 * b.amp);
      var along = f.x - b.dx - f.span + Math.sin(now * b.w + b.wp) * f.span * 0.16;
      if (along < -f.span || along > W + f.span) return;
      var y = height(f, along), slope = (height(f, along + 4) - y) / 4;
      y += b.dy + Math.sin(now * b.w * 1.3 + b.wp * 2) * f.span * 0.13 - Math.sin(b.a) * -0.035 * f.span * b.amp;
      bird(f.dir > 0 ? along : W - along, y, f.span / 2 * b.s, f.dir, f.yaw, Math.max(-0.3, Math.min(0.3, slope * 0.9)) - 0.05 * b.amp, 0.1 * Math.sin(now * b.w + b.wp), b.a, b.amp);
    });
    if (f.x - f.len - f.span > W) { flock = null; wait = R(6, 13); }
  };
  var tick = function (ms) {
    raf = 0; if (!seen) return;
    var now = ms / 1000, dt = last ? Math.min(0.05, now - last) : 0; last = now;
    if (!flock) { wait -= dt; if (wait <= 0) flock = gather(); }
    draw(dt, now); raf = requestAnimationFrame(tick);
  };
  var still = function () { flock = gather(); flock.dir = 1; flock.x = W * 0.45; flock.birds.forEach(function (b, i) { b.a = 0.6 + i * 1.3; b.next = 9; }); draw(0, 0); };   // reduced motion: a flock in the sky, not moving
  new IntersectionObserver(function (es) {
    seen = es[es.length - 1].isIntersecting; if (!seen) return;
    if (!W) { size(); if (calm) still(); }
    if (!calm) { last = 0; if (!raf) raf = requestAnimationFrame(tick); }
  }).observe(land);
  var again; window.addEventListener('resize', function () { clearTimeout(again); again = setTimeout(function () { if (W && Math.abs(cv.getBoundingClientRect().width - W) > 1) { size(); flock = null; wait = 0.5; if (calm) still(); } }, 200); });
})();
