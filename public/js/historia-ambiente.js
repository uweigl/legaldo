// How each stop of /leyes/historia sounds: a quiet scene in stereo that repeats without a seam, and one sound of that
// time for the cards. Made here in plain JavaScript like sound-kit.js: no recordings, no files, no library, no voices.
// The page runs it in a worker (public/js/historia.js); in Node: `node scripts/sound-demo.js <folder>` writes the WAVs.
// Seeded: a scene is the same samples every time. The scenes imagine what the picture shows; they are not evidence.
(function (root) {
  'use strict';
  var TAU = Math.PI * 2, SR = 32000;

  function Place(secs, loop, seed) {
    var n = Math.round(secs * SR), L = new Float32Array(n), R = new Float32Array(n);
    var rnd = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    var pick = function (a, b) { return a + (b - a) * rnd(); };
    // Adds a sample at i; past the end it comes round again, so a sound may cross the seam
    var add = function (i, v, gl, gr) { if (i >= n) { if (!loop) return; i %= n; } L[i] += v * gl; R[i] += v * gr; };
    var pan = function (p) { var a = ((p || 0) + 1) * Math.PI / 4; return [Math.cos(a), Math.sin(a)]; };
    var ease = function (x, a, b) { return Math.min(1, x / a) * Math.min(1, (1 - x) / b); };

    // Something struck: a sine that dies away
    var mode = function (at, f, amp, tau, p, glide) {
      var i0 = Math.round(at * SR), len = Math.ceil(tau * 6.5 * SR), g = pan(p), ph = 0, att = 0.0012 * SR;
      for (var i = 0; i < len; i++) { ph += TAU * f * (1 + (glide || 0) * Math.exp(-i / SR / 0.03)) / SR; add(i0 + i, amp * Math.sin(ph) * Math.exp(-i / SR / tau) * Math.min(1, i / att), g[0], g[1]); }
    };
    // Something that sings: pitch f(x) and loudness env(x) over x = 0..1, with harmonics h = [1, 0.5, …]
    var tone = function (at, dur, amp, p, f, env, h) {
      var i0 = Math.round(at * SR), len = Math.ceil(dur * SR), g = pan(p), ph = 0; h = h || [1];
      for (var i = 0; i < len; i++) { var x = i / len, fr = f(x), s = 0; ph += TAU * fr / SR; for (var k = 0; k < h.length; k++) if (fr * (k + 1) < 12000) s += h[k] * Math.sin(ph * (k + 1)); add(i0 + i, amp * s * env(x), g[0], g[1]); }
    };
    // Air through a band of pitches, shaped by env
    var puff = function (at, dur, amp, p, lo, hi, env) {
      var i0 = Math.round(at * SR), len = Math.ceil(dur * SR), g = pan(p), kl = 1 - Math.exp(-TAU * hi / SR), kh = 1 - Math.exp(-TAU * lo / SR), a = 0, b = 0, c = 0, d = 0;
      for (var i = 0; i < len; i++) { a += kl * (rnd() * 2 - 1 - a); b += kl * (a - b); c += kh * (b - c); d += kh * (b - c - d); add(i0 + i, amp * (b - c - d) * env(i / len), g[0], g[1]); }
    };
    // The air of the place, all along: each ear its own; its end is folded over its start so the loop has no seam
    var air = function (amp, lo, hi, swell) {
      [L, R].forEach(function (out, side) {
        var x = Math.round(1.5 * SR), kl = 1 - Math.exp(-TAU * hi / SR), kh = 1 - Math.exp(-TAU * lo / SR), a = 0, b = 0, c = 0, d = 0;
        for (var i = 0; i < n + x; i++) {
          a += kl * (rnd() * 2 - 1 - a); b += kl * (a - b); c += kh * (b - c); d += kh * (b - c - d);
          var w = i < x ? Math.sin(i / x * Math.PI / 2) : i >= n ? Math.cos((i - n) / x * Math.PI / 2) : 1, k = i % n;
          out[k] += amp * (b - c - d) * w * (swell ? swell(k / n, side) : 1);
        }
      });
    };
    // Space around it: four echoes that feed each other; round twice in a loop so the tail is already there at the start
    var finish = function (gain, wet, size, damp) {
      var len = [0.0297, 0.0371, 0.0411, 0.0533].map(function (s) { return Math.round(s * size * SR); }), b = len.map(function (m) { return new Float32Array(m); }), at = [0, 0, 0, 0], lp = [0, 0, 0, 0];
      var kd = 1 - Math.exp(-TAU * damp / SR), low = 1 - Math.exp(-TAU * 70 / SR), hl = 0, hr = 0, wl = new Float32Array(n), wr = new Float32Array(n), y = [0, 0, 0, 0];
      for (var turn = loop ? 0 : 1; turn < 2; turn++) for (var i = 0; i < n; i++) {
        var s = 0, j; for (j = 0; j < 4; j++) { y[j] = b[j][at[j]]; s += y[j]; } s *= 0.5;
        for (j = 0; j < 4; j++) { lp[j] += kd * ((y[j] - s) * 0.82 - lp[j]); b[j][at[j]] = (j & 1 ? R[i] : L[i]) * 0.5 + lp[j]; if (++at[j] === len[j]) at[j] = 0; }
        wl[i] = y[0] - y[2] + y[1] * 0.4; wr[i] = y[1] - y[3] + y[0] * 0.4;
      }
      for (turn = loop ? 0 : 1; turn < 2; turn++) for (i = 0; i < n; i++) {   // the lowest rumble out; it too goes round twice
        var l = L[i] + wet * wl[i], r = R[i] + wet * wr[i]; hl += low * (l - hl); hr += low * (r - hr);
        if (turn) { var e = loop ? 1 : Math.min(1, i / 60) * Math.min(1, (n - 1 - i) / (0.08 * SR)); L[i] = Math.tanh((l - hl) * gain) * e; R[i] = Math.tanh((r - hr) * gain) * e; }
      }
      return [L, R];
    };

    // ---- The things heard ----
    var o = { secs: secs, rnd: rnd, pick: pick, air: air, finish: finish, tone: tone, puff: puff, mode: mode };
    o.cricket = function (at, f, amp, p) { for (var k = 0; k < 3; k++) tone(at + k * 0.034, 0.024, amp, p, function () { return f; }, function (x) { return Math.sin(Math.PI * x); }); };
    o.crickets = function (every, f, amp, p) { var k = Math.round(secs / every); for (var i = 0; i < k; i++) o.cricket((i + 0.1 * rnd()) * secs / k, f, amp * pick(0.7, 1), p); };
    o.frog = function (at, amp, p) { tone(at, 0.1, amp, p, function (x) { return 1750 + 60 * x; }, function (x) { return Math.sin(Math.PI * x); }); tone(at + 0.14, 0.17, amp * 1.2, p, function (x) { return 2350 + 380 * x; }, function (x) { return Math.pow(Math.sin(Math.PI * Math.pow(x, 0.7)), 1.5); }); };
    o.bell = function (at, f, amp, p, ring) { [[0.5, 0.5, 1.5], [1, 1, 1], [1.19, 0.55, 0.8], [1.5, 0.35, 0.7], [2, 0.5, 0.55], [2.67, 0.22, 0.35], [4.1, 0.1, 0.18]].forEach(function (m) { mode(at, f * m[0], amp * m[1], ring * m[2], p); mode(at, f * m[0] * 1.003, amp * m[1] * 0.5, ring * m[2] * 0.9, -(p || 0) * 0.4); }); };
    o.crackle = function (count, amp, p) { for (var i = 0; i < count; i++) { var s = pick(0.2, 1); puff(rnd() * secs, 0.004 + 0.01 * s, amp * s * s, p, 900, pick(3000, 7000), function (x) { return Math.pow(1 - x, 2); }); } };
    o.pen = function (at, strokes, amp, p) { for (var i = 0; i < strokes; i++) { var d = pick(0.09, 0.2); puff(at, d, amp * pick(0.6, 1), p, 1800, 6000, function (x) { return Math.pow(Math.sin(Math.PI * Math.pow(x, 0.7)), 1.3) * (0.7 + 0.3 * Math.sin(x * 90)); }); at += d + pick(0.03, 0.09); } };
    o.lap = function (at, amp, p) { puff(at, 0.55, amp, p, 250, 1300, function (x) { return Math.pow(Math.sin(Math.PI * Math.pow(x, 0.5)), 2); }); for (var i = 0; i < 5; i++) o.bubble(at + pick(0.05, 0.4), amp * 0.35, p); };
    o.bubble = function (at, amp, p) { var f = pick(330, 820); tone(at, 0.055, amp, p, function (x) { return f * (1 + 0.55 * x); }, function (x) { return Math.min(1, x * 9) * Math.pow(1 - x, 1.6); }); };
    o.creak = function (at, dur, amp, p) { var t = 0; while (t < dur) { var x = t / dur, e = Math.sin(Math.PI * x); mode(at + t, 420 + 130 * x, amp * e, 0.012, p); mode(at + t, 980 + 200 * x, amp * 0.6 * e, 0.007, p); t += 1 / (34 + 46 * Math.sin(Math.PI * x * 0.8) + pick(-4, 4)); } };
    o.gull = function (at, amp, p) { for (var i = 0; i < 4; i++) { var top = 1650 - i * 60, d = i ? 0.24 : 0.42; tone(at, d, amp * (i ? 0.8 : 1), p + i * 0.06, function (x) { return top * (x < 0.18 ? 0.78 + 1.2 * x : 1.0 - 0.3 * (x - 0.18)) * (1 + 0.012 * Math.sin(x * 70)); }, function (x) { return ease(x, 0.12, 0.4); }, [0.6, 1, 0.45, 0.25, 0.12]); at += d + 0.09; } };
    o.key = function (at, amp, p) { puff(at, 0.012, amp * 2.6, p, 1500, 7000, function (x) { return 1 - x; }); mode(at, pick(1650, 1950), amp * 0.5, 0.009, p); mode(at + 0.004, 640, amp * 0.6, 0.014, p); mode(at + 0.006, 175, amp * 0.9, 0.022, p); puff(at + 0.075, 0.008, amp * 0.7, p, 2000, 6000, function (x) { return 1 - x; }); };
    o.typing = function (at, keys, amp, p) { for (var i = 0; i < keys; i++) { o.key(at, amp * pick(0.65, 1), p + i * 0.006); at += rnd() < 0.17 ? pick(0.26, 0.4) : pick(0.1, 0.17); } return at; };
    o.ding = function (at, amp, p) { mode(at, 2230, amp, 0.45, p); mode(at, 2236, amp * 0.6, 0.5, p); mode(at, 5400, amp * 0.3, 0.12, p); };
    o.carriage = function (at, amp, p) { for (var i = 0; i < 26; i++) { var x = i / 26; puff(at + 0.62 * Math.pow(x, 0.85), 0.007, amp * 1.5, p + 0.35 * (0.5 - x), 1700, 6000, function (y) { return 1 - y; }); mode(at + 0.62 * Math.pow(x, 0.85), 900, amp * 0.25, 0.006, p); } mode(at + 0.66, 150, amp * 1.6, 0.04, p); puff(at + 0.66, 0.03, amp * 1.6, p, 500, 3000, function (y) { return Math.pow(1 - y, 2); }); };
    o.clock = function (amp, p) { for (var t = 0; t < secs; t++) { var hi = t % 2; mode(t + 0.5, hi ? 1450 : 1180, amp, 0.012, p); mode(t + 0.5, hi ? 2900 : 2500, amp * 0.5, 0.006, p); mode(t + 0.502, 330, amp * 0.5, 0.02, p); } };
    o.rooster = function (at, amp, p) {
      var h = [0.5, 0.9, 1, 0.8, 0.5, 0.34, 0.2, 0.1], rasp = function (x) { return 1 + 0.18 * Math.sin(x * 210); };
      [[0, 0.17, 520, 640], [0.23, 0.13, 690, 720], [0.41, 0.22, 700, 860], [0.68, 0.95, 880, 610]].forEach(function (m, i) {
        tone(at + m[0], m[1], amp * (i === 3 ? 1 : 0.8), p, function (x) { return i === 3 ? (x < 0.6 ? 860 + 60 * Math.sin(Math.PI * x / 0.6) : 860 - 270 * (x - 0.6) / 0.4) : m[2] + (m[3] - m[2]) * x; }, function (x) { return ease(x, 0.1, i === 3 ? 0.35 : 0.2) * rasp(x); }, h);
      });
    };
    o.bird = function (at, amp, p, kind) {
      var f = pick(3000, 3900), k = kind ? 5 : 3; for (var i = 0; i < k; i++) { var up = kind ? 0.12 : i % 2 ? -0.22 : 0.26; tone(at, kind ? 0.055 : 0.1, amp, p, (function (g, u) { return function (x) { return g * (1 + u * x); }; })(f * (1 + (i % 2) * 0.1), up), function (x) { return Math.pow(Math.sin(Math.PI * x), 1.4); }); at += kind ? 0.085 : 0.15; }
    };
    o.dove = function (at, amp, p) { for (var i = 0; i < 4; i++) { tone(at, 0.26, amp, p, function (x) { return 455 + 75 * Math.sin(Math.PI * x * 0.7); }, function (x) { return Math.pow(Math.sin(Math.PI * Math.pow(x, 0.8)), 1.6); }, [1, 0.16, 0.05]); at += 0.62; } };
    o.hoe = function (at, amp, p) { mode(at, 105, amp * 1.5, 0.045, p, 0.6); puff(at, 0.05, amp * 2.2, p, 150, 1100, function (x) { return Math.pow(1 - x, 2); }); puff(at + 0.05, 0.28, amp * 0.8, p, 900, 4200, function (x) { return Math.pow(1 - x, 2) * (0.4 + 0.6 * Math.abs(Math.sin(x * 47))); }); };
    o.step = function (at, amp, p) { puff(at, 0.09, amp, p, 200, 1500, function (x) { return Math.pow(Math.sin(Math.PI * Math.sqrt(x)), 2); }); puff(at + 0.05, 0.13, amp * 0.7, p, 1000, 4500, function (x) { return Math.sin(Math.PI * x) * (0.5 + 0.5 * Math.abs(Math.sin(x * 40))); }); };
    o.hammer = function (at, amp, p) { [[0, 1, p], [0.19, 0.16, -p]].forEach(function (e) { var t = at + e[0], a = amp * e[1]; mode(t, 1130, a, 0.03, e[2]); mode(t, 2380, a * 0.8, 0.045, e[2]); mode(t, 3960, a * 0.4, 0.03, e[2]); mode(t, 210, a * 1.3, 0.03, e[2]); puff(t, 0.012, a * 2, e[2], 800, 6000, function (x) { return 1 - x; }); }); };
    o.trowel = function (at, amp, p) { puff(at, 0.42, amp, p, 1700, 6500, function (x) { return Math.pow(Math.sin(Math.PI * Math.pow(x, 0.6)), 1.5) * (0.6 + 0.4 * Math.abs(Math.sin(x * 60))); }); mode(at + 0.46, 2700, amp * 0.25, 0.06, p); mode(at + 0.46, 4350, amp * 0.13, 0.05, p); };
    o.horn = function (at, amp, p) { [0, 0.2].forEach(function (d) { [415, 523].forEach(function (f) { tone(at + d, 0.12, amp, p, function () { return f; }, function (x) { return ease(x, 0.1, 0.15); }, [1, 0.7, 0.5, 0.3, 0.2]); }); }); };
    o.pass = function (at, dur, amp, from) { [-1, 1].forEach(function (s) { puff(at, dur, amp, s, 90, 900, function (x) { var e = Math.exp(-Math.pow((x - 0.5) / 0.19, 2)); return e * (0.5 + 0.5 * s * from * (x * 2 - 1)); }); }); };
    o.schoolbell = function (at, dur, amp, p) { for (var t = 0; t < dur; t += 0.047) { var a = amp * pick(0.8, 1); mode(at + t, 1870, a, 0.12, p); mode(at + t, 2960, a * 0.6, 0.07, p); mode(at + t, 4300, a * 0.35, 0.03, p); } };
    o.ball = function (at, times, amp, p) { var gap = 0.62; for (var i = 0; i < times; i++) { mode(at, 125, amp * 1.7, 0.05, p, 0.8); mode(at, 390, amp * 0.5, 0.022, p); mode(at, 830, amp * 0.22, 0.03, p); puff(at, 0.02, amp, p, 500, 2500, function (x) { return 1 - x; }); at += gap; gap *= 0.86; amp *= 0.86; } };
    o.page = function (at, amp, p) { puff(at, 0.4, amp, p, 900, 6000, function (x) { return Math.pow(Math.sin(Math.PI * Math.pow(x, 0.6)), 1.4) * (0.45 + 0.55 * Math.pow(Math.abs(Math.sin(x * 23 + 4 * x * x)), 3)); }); puff(at + 0.38, 0.05, amp * 0.8, p, 300, 2000, function (x) { return Math.pow(1 - x, 2); }); };
    o.buzz = function (at, amp, p) { [0, 0.34].forEach(function (d) { tone(at + d, 0.22, amp, p, function () { return 172; }, function (x) { return ease(x, 0.08, 0.1); }, [1, 0.6, 0.7, 0.3, 0.3, 0.12]); }); };
    o.chime = function (at, amp, p) { mode(at, 1174.7, amp, 0.16, p); mode(at + 0.11, 1760, amp * 0.9, 0.24, p); };
    // ---- Close by, for the 3D walk: animals, tools, a guitar ----
    o.call = function (at, dur, amp, p, f, env, h) { tone(at, dur, amp, p, f, env, h); };
    o.bark = function (at, amp) { tone(at, 0.17, amp, 0, function (x) { return 330 + 250 * Math.sin(Math.PI * Math.pow(x, 0.6)); }, function (x) { return ease(x, 0.08, 0.55) * (1 + 0.35 * Math.sin(x * 260)); }, [0.6, 1, 0.9, 0.55, 0.4, 0.25, 0.12]); puff(at, 0.12, amp * 1.6, 0, 500, 2600, function (x) { return Math.pow(1 - x, 1.6) * Math.min(1, x * 14); }); };
    o.cluck = function (at, amp, up) { tone(at, up ? 0.26 : 0.075, amp, 0, function (x) { return up ? 540 + 420 * Math.sin(Math.PI * x * 0.8) : 620 - 170 * x; }, function (x) { return ease(x, 0.12, 0.5) * (1 + 0.3 * Math.sin(x * 190)); }, [0.7, 1, 0.6, 0.35, 0.2]); };
    o.pluck = function (at, f, amp, p, tau) { [1, 0.62, 0.38, 0.27, 0.14, 0.1, 0.05].forEach(function (a, k) { mode(at, f * (k + 1) * (1 + 0.0004 * k * k), amp * a, (tau || 0.55) / (1 + k * 0.55), p); }); puff(at, 0.008, amp * 1.4, p, 1200, 6000, function (x) { return 1 - x; }); };
    o.wood = function (at, amp) { mode(at, 410, amp, 0.035, 0); mode(at, 920, amp * 0.6, 0.02, 0); mode(at, 1730, amp * 0.3, 0.012, 0); puff(at, 0.014, amp * 1.6, 0, 600, 5000, function (x) { return 1 - x; }); };
    o.flap = function (at, amp) { puff(at, 0.055, amp, pick(-0.4, 0.4), 250, 2600, function (x) { return Math.pow(Math.sin(Math.PI * Math.sqrt(x)), 2); }); };
    return o;
  }

  var slow = function (turns, deep, off) { return function (x, side) { return 1 - deep * (0.5 + 0.5 * Math.cos(TAU * (turns * x + (off || 0) + (side || 0) * 0.12))); }; };

  // name: [seconds, gain (set by measurement, see scripts/sound-demo.js), wet, size of the space, brightness of its echo, score]
  var SCENES = {
    // The road at first light: palms, a far rooster (the steps are the visitor's own)
    camino: [16, 0.923, 0.12, 1.8, 2500, function (r) { r.air(0.065, 500, 3400, slow(2, 0.75)); r.crickets(0.9, 4150, 0.02, -0.7); r.rooster(9.2, 0.03, 0.75); r.bird(3.1, 0.07, -0.6); r.bird(7.4, 0.05, 0.5, 1); r.bird(12.3, 0.06, 0.8); r.bird(14.2, 0.05, -0.4, 1); }],
    // The museum's hall: a big quiet room, a clock, somebody's steps far off, doves on the skylight
    vestibulo: [18, 0.6, 0.42, 2.1, 2800, function (r) { r.air(0.10, 140, 900, slow(2, 0.4)); r.clock(0.05, 0.6); r.dove(3.1, 0.05, -0.5); r.dove(12.4, 0.035, 0.6); [6.2, 6.8, 7.42, 8.0, 8.63].forEach(function (t, i) { r.mode(t, 240, 0.09, 0.03, -0.7 + i * 0.2); r.puff(t, 0.03, 0.14, -0.7 + i * 0.2, 700, 4000, function (x) { return 1 - x; }); }); r.page(15.2, 0.3, 0.4); }],
    // 1822: a grey morning behind closed shutters, a bell, a hoe outside the walls, a quill
    'ocupacion-haitiana': [18, 0.675, 0.26, 1.7, 2600, function (r) { r.air(0.2, 160, 1000, slow(2, 0.7)); r.air(0.05, 700, 3000, slow(3, 0.8, 0.3)); r.bell(0.8, 294, 0.05, 0.6, 1.6); r.bell(4.6, 294, 0.045, 0.6, 1.6); r.dove(2.9, 0.055, -0.55); r.dove(11.8, 0.04, 0.7); [7.1, 8.5, 9.95, 14.2, 15.6].forEach(function (t) { r.hoe(t, 0.3, -0.4); }); r.creak(6.1, 0.9, 0.12, 0.35); r.pen(10.6, 6, 0.55, 0.2); r.pen(12.9, 5, 0.5, 0.2); r.page(16.4, 0.4, 0.2); r.rooster(13.2, 0.016, 0.8); }],
    // 1844: night, a lantern, a quill, a bell far away
    republica: [16, 0.596, 0.34, 1.5, 2600, function (r) { r.air(0.2, 200, 1100, slow(2, 0.6)); r.crickets(0.62, 4420, 0.03, -0.75); r.crickets(1.07, 3950, 0.022, 0.8); [1.2, 4.9, 7.7, 11.6, 14.1].forEach(function (t, i) { r.frog(t, 0.05, i % 2 ? 0.7 : -0.55); }); r.crackle(64, 0.7, -0.35); r.pen(2.3, 7, 0.75, 0.2); r.pen(5.2, 9, 0.7, 0.24); r.pen(9.9, 6, 0.75, 0.2); r.bell(12, 392, 0.075, 0.5, 1.3); }],
    // 1884: the harbour
    codigos: [18, 0.385, 0.12, 2, 3000, function (r) { r.air(0.45, 130, 800, slow(3, 0.85)); r.air(0.096, 900, 4200, slow(3, 0.95, 0.12)); [0.9, 3.8, 6.6, 9.7, 13.1, 15.8].forEach(function (t, i) { r.lap(t, 0.6, i % 2 ? 0.55 : -0.5); }); r.creak(2.2, 0.9, 0.3, -0.3); r.creak(8.4, 1.2, 0.26, -0.35); r.creak(14.4, 0.8, 0.28, 0.2); r.gull(5, 0.05, 0.5); r.gull(11.5, 0.035, -0.8); r.bell(16.2, 1150, 0.05, -0.55, 0.5); r.bell(16.6, 1150, 0.045, -0.55, 0.5); }],
    // 1930: an office at night, the machine that writes the laws
    'ciudad-trujillo': [18, 0.653, 0.3, 0.8, 3200, function (r) { r.air(0.12, 120, 600); r.crickets(1.2, 4300, 0.01, 0.9); r.clock(0.12, 0.75); var t = r.typing(0.6, 26, 0.32, -0.2); r.ding(t, 0.07, -0.05); r.carriage(t + 0.35, 0.3, -0.1); t = r.typing(t + 1.7, 30, 0.32, -0.2); r.ding(t, 0.07, -0.05); r.carriage(t + 0.35, 0.3, -0.1); r.typing(Math.min(t + 2, 14), 12, 0.28, -0.2); }],
    // 1962: dawn in the conuco
    'tierra-y-palabra': [18, 0.376, 0.12, 2.1, 2600, function (r) { r.air(0.118, 600, 3800, slow(3, 0.8)); r.crickets(1.3, 4100, 0.012, 0.85); r.rooster(1.4, 0.075, -0.45); r.rooster(10.7, 0.03, 0.8); [4.2, 5.55, 6.95, 8.3, 13.2, 14.6, 16].forEach(function (t) { r.hoe(t, 0.42, 0.25); }); [3.4, 7.7, 12.6, 15.3].forEach(function (t, i) { r.bird(t, 0.07, i % 2 ? -0.8 : 0.65, i % 2); }); r.dove(8.6, 0.05, -0.7); }],
    // 1980: the city is being built
    'trabajo-y-escuela': [18, 0.501, 0.16, 1.5, 3000, function (r) { r.air(0.42, 80, 420, slow(2, 0.35)); r.air(0.0504, 700, 2600, slow(3, 0.7)); [1, 1.52, 2.03, 2.56, 9.3, 9.8, 10.32, 10.84, 11.35].forEach(function (t) { r.hammer(t, 0.17 * r.pick(0.8, 1), 0.4); }); [4.2, 5.1, 6.05, 13.3, 14.3].forEach(function (t) { r.trowel(t, 0.6, -0.4); }); r.horn(7.4, 0.016, -0.75); r.horn(15.7, 0.012, 0.8); r.pass(6.4, 4.2, 1.1, 1); r.pass(14.5, 4, 0.9, -1); r.bird(3.2, 0.03, 0.8, 1); }],
    // 2000: the bench outside the school
    'todos-cuentan': [18, 0.543, 0.16, 1.6, 3200, function (r) { r.air(0.109, 500, 3200, slow(3, 0.75)); r.schoolbell(1, 1.5, 0.022, 0.65); r.ball(4.2, 8, 0.36, -0.45); r.ball(11.4, 6, 0.3, -0.7); [3.3, 8.7, 10.1, 15.4].forEach(function (t, i) { r.bird(t, 0.06, i % 2 ? 0.7 : -0.6, i % 2); }); r.page(9.3, 0.55, 0.25); r.page(16, 0.5, 0.25); r.dove(12.8, 0.035, 0.8); }],
    // 2010: shutters open to the garden
    'la-persona-primero': [18, 0.437, 0.26, 1.3, 3000, function (r) { r.air(0.124, 450, 3000, slow(3, 0.8)); r.air(0.189, 110, 500, slow(2, 0.8, 0.3)); r.dove(2.2, 0.075, -0.6); r.dove(11, 0.05, 0.75); r.page(6.1, 0.7, 0.15); r.page(15.1, 0.65, 0.15); r.pen(8, 6, 0.55, 0.2); [5, 9.9, 13.9, 16.7].forEach(function (t, i) { r.bird(t, 0.055, i % 2 ? 0.8 : -0.5, i % 2); }); r.creak(10.2, 0.5, 0.07, 0.8); }],
    // Today: a roof over the city at dusk, coffee on, a phone that wakes up
    hoy: [18, 0.556, 0.18, 1.8, 2800, function (r) { r.air(0.462, 75, 380, slow(2, 0.3)); r.crickets(0.8, 4380, 0.018, -0.8); r.frog(3.3, 0.03, 0.75); r.frog(9.6, 0.03, 0.75); r.pass(3.5, 5, 1.1, -1); r.pass(11.5, 4.5, 1, 1); for (var i = 0; i < 46; i++) r.bubble(5.2 + 4.2 * Math.sqrt(r.rnd()), 0.11 * r.pick(0.4, 1), -0.35); r.puff(6, 3.6, 0.35, -0.35, 1500, 6000, function (x) { return x * x * (1 - x) * 5; }); r.horn(1.7, 0.011, 0.7); r.buzz(13.1, 0.08, 0.3); r.chime(14, 0.05, 0.3); }],
    // One sound of each time, for the cards
    'c-ocupacion-haitiana': [1.8, 0.547, 0.28, 1.4, 2800, function (r) { [2350, 3120, 1830].forEach(function (f, i) { r.mode(0.02 + i * 0.09, f, 0.12, 0.09, 0.1 * i); r.mode(0.03 + i * 0.09, f * 1.52, 0.05, 0.05, 0); }); r.page(0.5, 0.5, 0); }],
    'c-republica': [3.4, 0.457, 0.3, 1.6, 2600, function (r) { r.pen(0, 2, 0.5, 0.1); r.bell(0.3, 392, 0.12, 0, 0.9); }],
    'c-codigos': [1.9, 0.422, 0.16, 1.6, 3000, function (r) { r.bell(0, 1150, 0.12, -0.1, 0.32); r.bell(0.34, 1150, 0.12, -0.1, 0.32); r.lap(0.7, 0.5, 0.3); }],
    'c-ciudad-trujillo': [1.7, 0.543, 0.24, 0.8, 3200, function (r) { r.typing(0, 4, 0.3, -0.1); r.ding(0.62, 0.09, 0); r.carriage(0.74, 0.3, 0); }],
    'c-tierra-y-palabra': [2, 0.263, 0.16, 2, 2600, function (r) { r.rooster(0, 0.1, 0); }],
    'c-trabajo-y-escuela': [1.3, 0.525, 0.16, 1.4, 3000, function (r) { r.hammer(0, 0.2, 0.15); r.hammer(0.27, 0.2, 0.15); r.hammer(0.54, 0.22, 0.15); }],
    'c-todos-cuentan': [1.6, 0.653, 0.18, 1.5, 3200, function (r) { r.schoolbell(0, 0.65, 0.05, 0.1); }],
    'c-la-persona-primero': [1.9, 0.394, 0.24, 1.3, 3000, function (r) { r.page(0, 0.7, 0); r.dove(0.5, 0.0, 0); r.bird(0.62, 0.08, 0.4); }],
    'c-hoy': [1.5, 0.537, 0.16, 1, 2800, function (r) { r.buzz(0, 0.12, 0.1); r.chime(0.62, 0.09, 0.1); }],
    // Near ones for the 3D walk: v- a neighbour, an animal or a tool; p- the visitor's own steps on that ground
    'v-perro': [0.9, 0.306, 0.16, 1.2, 3400, function (r) { r.bark(0.02, 0.3); r.bark(0.34, 0.24); }],
    'v-gato': [1.1, 0.659, 0.14, 1.1, 3600, function (r) { r.call(0.02, 0.72, 0.2, 0, function (x) { return 520 + 330 * Math.sin(Math.PI * Math.pow(x, 0.7)) - 60 * x; }, function (x) { return Math.pow(Math.sin(Math.PI * Math.pow(x, 0.75)), 1.3); }, [0.8, 1, 0.7, 0.5, 0.22, 0.1]); }],
    'v-gallina': [1.6, 0.459, 0.14, 1.3, 3200, function (r) { [0, 0.16, 0.31, 0.47].forEach(function (t) { r.cluck(t + 0.01, 0.2 * r.pick(0.7, 1)); }); r.cluck(0.66, 0.26, true); for (var i = 0; i < 7; i++) r.flap(0.05 + i * 0.085, 0.35); }],
    'v-pollito': [0.8, 1.3, 0.1, 1, 4200, function (r) { [0, 0.17, 0.38].forEach(function (t) { r.call(t + 0.01, 0.08, 0.2, 0, function (x) { return 3300 + 900 * Math.sin(Math.PI * x); }, function (x) { return Math.sin(Math.PI * x); }); }); }],
    'v-gallo': [2.2, 0.435, 0.2, 2, 2800, function (r) { r.rooster(0.02, 0.2, 0); }],
    'v-burro': [3.2, 0.365, 0.2, 1.8, 2400, function (r) { for (var i = 0; i < 4; i++) { r.puff(0.02 + i * 0.68, 0.3, 0.5 - 0.06 * i, 0, 500, 2600, function (x) { return Math.sin(Math.PI * x); }); r.call(0.32 + i * 0.68, 0.36, 0.2 - 0.03 * i, 0, function (x) { return 390 - 150 * x; }, function (x) { return Math.min(1, x * 9) * Math.pow(1 - x, 0.6) * (1 + 0.55 * Math.sin(x * 150)); }, [0.6, 0.9, 1, 0.8, 0.6, 0.4, 0.25, 0.15]); } }],
    'v-gaviota': [2, 0.819, 0.2, 2, 3000, function (r) { r.gull(0.02, 0.2, 0); }],
    'v-alas': [1.3, 1.254, 0.14, 1.6, 3000, function (r) { for (var i = 0; i < 26; i++) r.flap(0.01 + i * 0.036 + r.pick(0, 0.015), 0.5 * Math.pow(1 - i / 27, 1.2)); }],
    'v-martillo': [0.6, 0.413, 0.14, 1.3, 3000, function (r) { r.hammer(0.005, 0.3, 0); }], 'v-madera': [0.35, 0.489, 0.16, 1.1, 2800, function (r) { r.wood(0.005, 0.4); }],
    'v-azada': [0.6, 0.622, 0.1, 1.4, 2600, function (r) { r.hoe(0.005, 0.4, 0); }], 'v-escoba': [0.7, 1.353, 0.08, 1, 4000, function (r) { r.puff(0.01, 0.55, 0.6, 0, 1800, 6500, function (x) { return Math.pow(Math.sin(Math.PI * Math.pow(x, 0.7)), 1.6) * (0.7 + 0.3 * Math.sin(x * 75)); }); }],
    'v-paleta': [0.9, 1.244, 0.12, 1.2, 3400, function (r) { r.trowel(0.01, 0.6, 0); }], 'v-sello': [0.4, 0.486, 0.2, 0.9, 2600, function (r) { r.mode(0.005, 128, 0.5, 0.05, 0, 0.5); r.mode(0.005, 340, 0.3, 0.025, 0); r.puff(0.005, 0.03, 0.8, 0, 300, 2600, function (x) { return Math.pow(1 - x, 2); }); }],
    'v-mecedora': [0.75, 0.805, 0.12, 0.9, 2800, function (r) { r.creak(0.02, 0.5, 0.3, 0); }], 'v-domino': [0.4, 0.347, 0.12, 1, 4200, function (r) { r.wood(0.004, 0.5); r.mode(0.004, 2650, 0.25, 0.02, 0); r.wood(0.055, 0.12); }],
    'v-pelota': [0.4, 0.483, 0.1, 1.3, 2600, function (r) { r.mode(0.005, 118, 0.6, 0.05, 0, 0.9); r.mode(0.005, 390, 0.2, 0.022, 0); r.puff(0.005, 0.025, 0.5, 0, 400, 2500, function (x) { return 1 - x; }); }],
    // Two chords and a walk down, strummed off the beat; a tune of our own
    'v-guitarra': [8.6, 0.314, 0.2, 1.1, 3000, function (r) { var A = [110, 220, 261.6, 329.6, 440], D = [146.8, 220, 293.7, 349.2, 440], E7 = [82.4, 246.9, 293.7, 415.3, 493.9], b = 0.25; [A, A, D, D, E7, E7, A, A].forEach(function (c, k) { var t = 0.02 + k * 4 * b; r.pluck(t, c[0], 0.24, -0.2, 0.7); [1, 2, 3, 4, 3, 2].forEach(function (n, i) { r.pluck(t + b * (0.5 + i * 0.58) + r.pick(0, 0.008), c[n], 0.13 * r.pick(0.8, 1), 0.2, 0.42); }); }); [440, 415.3, 392, 349.2, 329.6].forEach(function (f, i) { r.pluck(7.1 + i * 0.125, f * 2, 0.12, 0.3, 0.3); }); }],
    'p-piedra': [0.3, 0.623, 0.16, 1.3, 3200, function (r) { r.mode(0.005, 165, 0.25, 0.022, 0); r.mode(0.005, 720, 0.10, 0.01, 0); r.puff(0.005, 0.05, 0.6, 0, 500, 3800, function (x) { return Math.pow(1 - x, 2); }); r.puff(0.075, 0.06, 0.3, 0, 1400, 5200, function (x) { return Math.sin(Math.PI * x); }); }],
    'p-tierra': [0.35, 1.331, 0.06, 1.3, 3200, function (r) { r.step(0.005, 0.6, 0); }],
    'p-loza': [0.32, 0.493, 0.3, 1.1, 3400, function (r) { r.mode(0.005, 235, 0.3, 0.018, 0); r.mode(0.005, 1180, 0.14, 0.009, 0); r.puff(0.005, 0.02, 0.6, 0, 700, 5000, function (x) { return 1 - x; }); r.mode(0.08, 310, 0.12, 0.014, 0); r.puff(0.08, 0.02, 0.25, 0, 900, 5000, function (x) { return 1 - x; }); }],
    // The pieces of the museum, moving while the guide speaks of them (public/js/camino-vivo.js)
    't-tecla': [0.22, 0.323, 0.14, 0.9, 3600, function (r) { r.key(0.004, 0.5, 0); }], 't-carro': [1.5, 0.32, 0.16, 0.9, 3600, function (r) { r.ding(0.01, 0.16, 0); r.carriage(0.18, 0.4, 0); }],
    't-pluma': [1.7, 0.841, 0.12, 1, 3600, function (r) { r.pen(0.01, 9, 0.5, 0); }], 't-hoja': [0.6, 0.412, 0.12, 1, 3600, function (r) { r.page(0.01, 0.6, 0); }],
    't-llave': [1.1, 0.335, 0.2, 1.1, 5200, function (r) { [2350, 3120, 1830, 2780].forEach(function (f, i) { r.mode(0.01 + i * 0.075, f, 0.16, 0.1, 0); r.mode(0.012 + i * 0.075, f * 1.52, 0.08, 0.05, 0); }); }],
    't-hierro': [1.4, 0.242, 0.24, 1.4, 3800, function (r) { [0, 0.31, 0.5, 0.62, 0.69].forEach(function (at, i) { var a = 0.4 * Math.pow(0.55, i); r.mode(at + 0.005, 610, a, 0.16, 0); r.mode(at + 0.005, 1480, a * 0.7, 0.11, 0); r.mode(at + 0.005, 2730, a * 0.4, 0.06, 0); r.puff(at + 0.005, 0.02, a, 0, 300, 3000, function (x) { return 1 - x; }); }); }],
    't-candado': [0.7, 0.403, 0.16, 1, 4200, function (r) { r.mode(0.01, 1250, 0.2, 0.012, 0); r.mode(0.13, 760, 0.45, 0.03, 0); r.mode(0.13, 2150, 0.25, 0.05, 0); r.puff(0.13, 0.02, 0.8, 0, 500, 4500, function (x) { return 1 - x; }); r.wood(0.3, 0.22); }],
    't-urna': [0.8, 0.531, 0.24, 0.9, 2600, function (r) { r.puff(0.01, 0.16, 0.35, 0, 1200, 5200, function (x) { return Math.sin(Math.PI * x); }); r.mode(0.2, 190, 0.35, 0.05, 0); r.wood(0.2, 0.2); r.puff(0.21, 0.05, 0.4, 0, 500, 2600, function (x) { return 1 - x; }); }],
    't-agua': [4.2, 0.447, 0.16, 1.4, 3000, function (r) { r.creak(0.01, 0.6, 0.25, 0); r.puff(0.4, 3.7, 0.5, -0.2, 300, 1700, function (x) { return Math.min(1, x * 5) * Math.pow(1 - x, 1.2) * (0.8 + 0.2 * Math.sin(x * 47)); }); r.puff(0.4, 3.7, 0.4, 0.2, 700, 4200, function (x) { return Math.min(1, x * 5) * Math.pow(1 - x, 1.2) * (0.8 + 0.2 * Math.sin(x * 61)); }); for (var i = 0; i < 46; i++) r.bubble(r.pick(0.6, 3.6), 0.10, r.pick(-0.5, 0.5)); }],
    't-tiza': [1.3, 0.767, 0.14, 1.2, 4200, function (r) { [0, 0.3, 0.52, 0.86].forEach(function (at) { r.mode(at + 0.005, 1900, 0.14, 0.008, 0); r.puff(at + 0.01, 0.2, 0.4, 0, 2200, 7000, function (x) { return Math.sin(Math.PI * x) * (0.7 + 0.3 * Math.sin(x * 130)); }); }); }],
    't-tapa': [0.6, 0.442, 0.16, 1, 3000, function (r) { r.creak(0.01, 0.22, 0.2, 0); r.mode(0.3, 240, 0.5, 0.05, 0); r.puff(0.3, 0.04, 0.7, 0, 300, 2400, function (x) { return 1 - x; }); }],
    't-luz': [0.5, 1.18, 0.1, 1, 4200, function (r) { r.mode(0.01, 2100, 0.3, 0.007, 0); r.mode(0.013, 620, 0.3, 0.012, 0); r.tone(0.06, 0.4, 0.02, 0, function () { return 120; }, function (x) { return 1 - x; }, [1, 0.7, 0.6, 0.4]); }],
    't-brillo': [1.3, 0.229, 0.3, 1.4, 6000, function (r) { [1174.7, 1480, 1760].forEach(function (f, i) { r.mode(0.01 + i * 0.09, f, 0.10, 0.3, -0.2 + 0.2 * i); }); }],
    't-radio': [3.2, 0.501, 0.08, 0.9, 2400, function (r) { r.mode(0.01, 900, 0.3, 0.01, 0); r.puff(0.03, 3.1, 0.22, 0, 700, 3000, function (x) { return Math.pow(1 - x, 1.4) * (0.6 + 0.4 * Math.sin(x * 33)); }); r.tone(0.1, 0.9, 0.05, 0, function (x) { return 1900 - 1300 * x; }, function (x) { return Math.sin(Math.PI * x); }); [392, 440, 493.9, 440, 392, 329.6].forEach(function (f, i) { r.tone(1 + i * 0.32, 0.3, 0.11, 0, function () { return f; }, function (x) { return Math.min(1, x * 8) * Math.pow(1 - x, 0.6); }, [0.5, 1, 0.7, 0.5, 0.3]); }); }],
    't-telefono': [1.2, 0.417, 0.12, 1, 4200, function (r) { r.buzz(0.01, 0.12, 0); r.chime(0.62, 0.16, 0); }],
    't-gota': [0.5, 0.636, 0.3, 1.2, 4200, function (r) { r.tone(0.005, 0.09, 0.4, 0, function (x) { return 620 * (1 + 0.8 * x); }, function (x) { return Math.min(1, x * 9) * Math.pow(1 - x, 1.4); }); r.bubble(0.1, 0.2, 0.2); }],
    't-trueno': [6.5, 2.54, 0.3, 2.6, 900, function (r) { [[0.02, 1.4, 0.9, -0.4], [0.7, 2.6, 1, 0.1], [2.1, 4, 0.7, 0.5]].forEach(function (q) { r.puff(q[0], q[1], q[2], q[3], 45, 260, function (x) { return Math.min(1, x * 9) * Math.pow(1 - x, 1.6) * (0.6 + 0.4 * Math.sin(x * 37 + 6 * x * x)); }); }); }],
    // Rain on a zinc roof: the wash of it, drops that ring on the metal, the gutter
    lluvia: [14, 0.276, 0.16, 1.5, 3600, function (r) { r.air(0.30, 900, 5200, slow(2, 0.25)); r.air(0.16, 250, 1200, slow(3, 0.3, 0.4)); for (var i = 0; i < 900; i++) { var p = r.pick(-1, 1), a = r.pick(0.3, 1); r.mode(r.pick(0, 14), r.pick(1300, 3400), 0.045 * a * a, r.pick(0.006, 0.022), p); } for (i = 0; i < 40; i++) r.bubble(r.pick(0, 14), 0.05, 0.6); }],
  };
  var api = { rate: SR, names: Object.keys(SCENES), render: function (name) { var s = SCENES[name], cue = /^[cptv]-/.test(name), r = Place(s[0], !cue, 18440227); s[5](r); return r.finish(s[1], s[2], s[3], s[4]); } };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  root.onmessage = function (e) { if (!SCENES[e.data]) return; var x = api.render(e.data); root.postMessage({ name: e.data, rate: SR, ch: x }, [x[0].buffer, x[1].buffer]); };
})(typeof self === 'undefined' ? this : self);
