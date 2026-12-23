// The Juris sound family, made here in plain JavaScript: no recordings, no files, no library. sound.js loads this on
// first need and asks for one sound at a time. The materials are those of a law office on the island: rosewood bars
// (a soft marimba), paper, a pen and a seal pressed on paper, all in one small wooden room and one key, D major
// pentatonic, so any two of them agree. The same code runs in Node: `node scripts/sound-demo.js <folder>` writes every
// sound as a WAV to listen to and measure. Seeded noise: a sound is the same samples every time.
(function (root) {
  'use strict';
  var D3 = 146.83, A3 = 220, D4 = 293.66, E4 = 329.63, Fs4 = 369.99, A4 = 440, B4 = 493.88, D5 = 587.33;
  var TAU = Math.PI * 2;

  // `out`: a growing score of `secs` seconds at `sr`; every instrument adds itself at a moment `at` (seconds)
  function Room(secs, sr) {
    var n = Math.ceil(secs * sr), out = new Float32Array(n), seed = 20260227;
    var rnd = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2147483648 - 1; };

    // One vibrating mode: a sine that dies away, with a rounded start (never a click)
    var mode = function (at, f, amp, tau, attack, glide) {
      var i0 = Math.round(at * sr), len = Math.min(n - i0, Math.ceil(tau * 7 * sr)), a = Math.max(1, attack * sr), ph = 0;
      if (glide) { // a struck thing starts a hair sharp
        for (var i = 0; i < len; i++) { ph += TAU * f * (1 + glide * Math.exp(-i / sr / 0.03)) / sr; out[i0 + i] += amp * Math.sin(ph) * Math.exp(-i / sr / tau) * (i < a ? 0.5 - 0.5 * Math.cos(Math.PI * i / a) : 1); }
        return;
      }
      // the same sine and decay by recurrence, a few multiplications a sample: a cheap phone makes it in no time
      var r = Math.exp(-1 / sr / tau), c1 = 2 * r * Math.cos(TAU * f / sr), c2 = r * r, y1 = 0, y2 = -amp * Math.sin(TAU * f / sr) / r, y;
      for (var k = 0; k < len; k++) { out[i0 + k] += k < a ? y1 * (0.5 - 0.5 * Math.cos(Math.PI * k / a)) : y1; y = c1 * y1 - c2 * y2; y2 = y1; y1 = y; }
    };
    // Noise through a band (two one-pole filters each way), shaped by env(0..1)
    var noise = function (at, dur, amp, lo, hi, env) {
      var i0 = Math.round(at * sr), len = Math.min(n - i0, Math.ceil(dur * sr));
      var kl = 1 - Math.exp(-TAU * hi / sr), kh = 1 - Math.exp(-TAU * lo / sr), a = 0, b = 0, c = 0, d = 0;
      for (var i = 0; i < len; i++) {
        a += kl * (rnd() - a); b += kl * (a - b); c += kh * (b - c); d += kh * (b - c - d);
        out[i0 + i] += amp * (b - c - d) * env(i / len);
      }
    };
    // A rosewood bar struck with a felt mallet: tuned 1 : 4 : 9.9 like a marimba; higher bars and partials die sooner
    var bar = function (at, f, vel, ring) {
      var t = (ring || 1) * 0.34 * Math.pow(300 / f, 0.55);
      mode(at, f, 0.5 * vel, t, 0.005);
      mode(at, f * 1.0012, 0.28 * vel, t * 1.15, 0.007);
      mode(at, f * 3.98, 0.17 * vel, t * 0.26, 0.0025);
      mode(at, f * 9.9 < 4200 ? f * 9.9 : f * 6.2, 0.03 * vel, t * 0.1, 0.002);
      noise(at, 0.03, 0.1 * vel, 200, 900, function (x) { return Math.sin(Math.PI * Math.sqrt(x)) * (1 - x); });
    };
    // A knuckle on a wooden desk
    var knock = function (at, vel) {
      mode(at, 196, 0.5 * vel, 0.028, 0.003, 0.12); mode(at, 392, 0.26 * vel, 0.018, 0.002); mode(at, 735, 0.1 * vel, 0.011, 0.002);
    };
    // A sheet of paper: it slides, crackles a little, and settles
    var paper = function (at, dur, vel) {
      var grains = [], k = Math.round(dur * 42);
      for (var g = 0; g < k; g++) grains.push([(rnd() + 1) / 2, 0.35 + 0.65 * Math.abs(rnd())]);
      noise(at, dur, 3.4 * vel, 700, 3000, function (x) {
        var e = 0; for (var i = 0; i < k; i++) { var u = (x - grains[i][0]) * dur; if (u > 0 && u < 0.04) e += grains[i][1] * Math.sin(Math.PI * Math.min(1, u / 0.006) / 2) * Math.exp(-u / 0.009); }
        return Math.sin(Math.PI * Math.pow(x, 0.7)) * (0.35 + 0.9 * e);
      });
    };
    // A nib writing: `strokes` short passes, each slowing at its end
    var pen = function (at, dur, vel, strokes) {
      noise(at, dur, 2.6 * vel, 1300, 3300, function (x) { var s = x * strokes % 1; return Math.pow(Math.sin(Math.PI * Math.pow(s, 0.8)), 1.4) * (0.75 + 0.25 * Math.sin(s * 60)); });
    };
    // The brass seal: its weight on the desk through the paper, then the metal, barely
    var seal = function (at, vel) {
      mode(at, 98, 1.15 * vel, 0.07, 0.005, 0.5); mode(at, 196, 0.6 * vel, 0.045, 0.004, 0.15); mode(at, 415, 0.2 * vel, 0.02, 0.003);
      noise(at, 0.11, 0.8 * vel, 250, 1500, function (x) { return Math.sin(Math.PI * Math.min(1, x * 12) / 2) * Math.pow(1 - x, 3); });
      mode(at + 0.012, D5, 0.05 * vel, 0.3, 0.012); mode(at + 0.012, D5 * 1.5, 0.026 * vel, 0.24, 0.01); mode(at + 0.012, D5 * 2.52, 0.01 * vel, 0.14, 0.008);
    };
    // An owl's breath: a round tone that swells
    var breath = function (at, f, vel, dur) {
      var i0 = Math.round(at * sr), len = Math.min(n - i0, Math.ceil(dur * sr)), ph = 0;
      for (var i = 0; i < len; i++) { var x = i / len; ph += TAU * f * (1 - 0.035 * x) / sr; out[i0 + i] += vel * (Math.sin(ph) + 0.12 * Math.sin(2 * ph)) * Math.pow(Math.sin(Math.PI * Math.pow(x, 0.6)), 2); }
    };

    // The room: early wood reflections and a short, dark tail; then the top is rounded off, rumble removed, ends faded
    var finish = function (gain, wet) {
      var line = function (s) { return { b: new Float32Array(Math.round(s * sr)), i: 0, lp: 0 }; }, d0 = line(0.0113), d1 = line(0.0171), d2 = line(0.0237), d3 = line(0.0293);
      var kd = 1 - Math.exp(-TAU * 2200 / sr), top = 1 - Math.exp(-TAU * 5200 / sr), low = 1 - Math.exp(-TAU * 45 / sr), t1 = 0, t2 = 0, h = 0;
      var feed = function (d, x, v) { d.lp += kd * (v * 0.8 - d.lp); d.b[d.i] = x * 0.5 + d.lp; d.i = d.i + 1 === d.b.length ? 0 : d.i + 1; };
      var fin = Math.round(0.03 * sr), start = Math.round(0.001 * sr);
      for (var i = 0; i < n; i++) {
        var x = out[i], y0 = d0.b[d0.i], y1 = d1.b[d1.i], y2 = d2.b[d2.i], y3 = d3.b[d3.i], sum = (y0 + y1 + y2 + y3) * 0.5;
        feed(d0, x, y0 - sum); feed(d1, x, y1 - sum); feed(d2, x, y2 - sum); feed(d3, x, y3 - sum);
        x += wet * (y0 - y1 + y2 - y3);
        t1 += top * (x - t1); t2 += top * (t1 - t2); h += low * (t2 - h);
        out[i] = (t2 - h) * gain * (i < start ? i / start : 1) * (i > n - fin ? 0.5 - 0.5 * Math.cos(Math.PI * (n - 1 - i) / fin) : 1);
      }
      return out;
    };
    return { bar: bar, knock: knock, paper: paper, pen: pen, seal: seal, breath: breath, finish: finish };
  }

  // The signature, B–A–D: a step down, then home. Sending a case plays it whole; the other sounds quote parts of it.
  var signature = function (r, at, vel) { r.bar(at, B4, 0.7 * vel); r.bar(at + 0.13, A4, 0.75 * vel); r.bar(at + 0.3, D5, vel, 1.5); r.bar(at + 0.3, D4, 0.6 * vel, 1.5); r.bar(at + 0.31, D3, 0.4 * vel, 1.1); };

  // name: [seconds, gain (set by measurement, see scripts/sound-demo.js), wet, score]
  var SCORES = {
    tap: [0.16, 0.194, 0.08, function (r) { r.knock(0, 0.6); r.bar(0, D4, 0.25, 0.12); }],
    page: [0.2, 0.15, 0.1, function (r) { r.paper(0, 0.15, 0.5); }],
    step: [0.75, 0.115, 0.22, function (r) { r.bar(0, D5, 0.8); r.bar(0, D4, 0.4, 0.7); }],
    sent: [0.85, 0.115, 0.22, function (r) { r.paper(0, 0.2, 0.3); r.bar(0.06, A4, 0.6); r.bar(0.19, D5, 0.75); }],
    arrive: [0.85, 0.0984, 0.24, function (r) { r.bar(0, A4, 0.7); r.bar(0.15, Fs4, 0.7); }],
    document: [1.05, 0.114, 0.2, function (r) { r.paper(0, 0.34, 0.6); r.knock(0.3, 0.25); r.bar(0.3, D4, 0.75); r.bar(0.3, D3, 0.6); }],
    case: [1.55, 0.0962, 0.24, function (r) { r.paper(0, 0.24, 0.4); signature(r, 0.16, 1); }],
    seal: [1.45, 0.165, 0.22, function (r) { r.paper(0, 0.14, 0.2); r.seal(0.18, 1); r.bar(0.36, A4, 0.45); r.bar(0.5, D5, 0.55, 1.4); r.bar(0.5, D4, 0.45, 1.4); }],
    receipt: [1.05, 0.116, 0.22, function (r) { r.paper(0, 0.24, 0.45); r.bar(0.2, Fs4, 0.65); r.bar(0.33, A4, 0.75); r.bar(0.33, D4, 0.35); }],
    paid: [1.3, 0.13, 0.22, function (r) { r.seal(0.18, 0.55); r.bar(0.22, A4, 0.6); r.bar(0.38, D5, 0.8, 1.3); r.bar(0.38, Fs4, 0.45, 1.3); }],
    sign: [1.75, 0.172, 0.22, function (r) { r.pen(0, 0.46, 0.4, 3); r.seal(0.64, 1); r.bar(0.82, A4, 0.4); r.bar(0.95, D5, 0.5, 1.4); r.bar(0.95, D4, 0.4, 1.4); }],
    scan: [0.32, 0.358, 0.12, function (r) { r.paper(0, 0.12, 0.45); r.knock(0.06, 0.5); }],
    error: [0.85, 0.1, 0.16, function (r) { r.bar(0, Fs4, 0.6, 0.7); r.bar(0.17, E4, 0.65, 0.9); r.bar(0.17, A3, 0.3, 0.7); }],
    ring: [2, 0.149, 0.26, function (r) { signature(r, 0, 0.9); signature(r, 0.8, 1); }],
    hoot: [0.85, 0.111, 0.24, function (r) { r.breath(0, A4, 0.35, 0.26); r.breath(0.3, Fs4, 0.4, 0.46); }],
  };
  var api = { names: Object.keys(SCORES), render: function (name, sr) { var s = SCORES[name], r = Room(s[0], sr || 44100); s[3](r); return r.finish(s[1], s[2]); } };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.LegalSoundKit = api;
})(typeof window === 'undefined' ? this : window);
