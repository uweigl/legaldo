// Interface sounds, synthesised in the browser (no audio files): soft bell and felt-mallet tones
// in one key, through a gentle hall reverb, so every interaction sounds calm and related. Anything that
// stores or protects something (signing in, uploading, paying, signing) adds a soft latch, like a well-made
// door closing. The site offers no switch for these; the visitor's own device volume still applies.
(() => {
  'use strict';
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null, out = null, wet = null;

  const setup = () => {
    if (ctx || !AC) return;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 3;
    out = ctx.createGain(); out.gain.value = 0.55;
    // A small hall: decaying filtered noise as the impulse response.
    const len = Math.floor(ctx.sampleRate * 1.8), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let last = 0;
      for (let i = 0; i < len; i++) { const white = Math.random() * 2 - 1; last = last * 0.82 + white * 0.18; d[i] = last * Math.pow(1 - i / len, 3.2); } }
    const verb = ctx.createConvolver(); verb.buffer = ir;
    wet = ctx.createGain(); wet.gain.value = 0.9;
    out.connect(comp); wet.connect(verb); verb.connect(comp); comp.connect(ctx.destination);
  };

  // One note: a sine with a quiet octave and fifth above it, a fast soft attack and a long tail.
  const note = (freq, at, dur, vol, opts = {}) => {
    const t = ctx.currentTime + at, g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + (opts.attack || 0.012));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = opts.bright || 3200;
    [[1, 1], [2, 0.22], [3, 0.07], [1.003, 0.5]].forEach(([mult, level]) => {
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.type = opts.type || 'sine'; o.frequency.setValueAtTime(freq * mult, t);
      if (opts.glide) o.frequency.exponentialRampToValueAtTime(freq * mult * opts.glide, t + dur * 0.6);
      og.gain.value = level; o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + 0.05);
    });
    g.connect(lp); lp.connect(out);
    const send = ctx.createGain(); send.gain.value = opts.wet === undefined ? 0.35 : opts.wet; lp.connect(send); send.connect(wet);
  };
  // A breath of air, for things being sent on their way.
  const air = (at, dur, vol, from, to) => {
    const t = ctx.currentTime + at, n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(from, t); bp.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp); bp.connect(g); g.connect(out); g.connect(wet); src.start(t);
  };

  // A well-damped latch: two soft mechanical clicks over a low, felt thump.
  const latch = (at) => {
    const click = (t0, f) => { const t = ctx.currentTime + t0, n = Math.floor(ctx.sampleRate * 0.03), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4);
      const src = ctx.createBufferSource(); src.buffer = buf; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 2.5;
      const g = ctx.createGain(); g.gain.value = 0.16; src.connect(bp); bp.connect(g); g.connect(out); src.start(t); };
    click(at, 1400); click(at + 0.07, 900);
    note(73.42, at + 0.07, 0.28, 0.2, { wet: 0.08, bright: 400 });
  };

  // Paper: a short, dry rustle of a sheet (bandpassed noise with a fast fall), quieter than any tone.
  const rustle = (at, dur, vol, f) => {
    const t = ctx.currentTime + at, n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) { const x = i / n; d[i] = (Math.random() * 2 - 1) * Math.pow(1 - x, 2.5) * (0.6 + 0.4 * Math.sin(x * 40)); }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 0.9;
    const g = ctx.createGain(); g.gain.value = vol;
    const send = ctx.createGain(); send.gain.value = 0.1;
    src.connect(bp); bp.connect(g); g.connect(out); g.connect(send); send.connect(wet); src.start(t);
  };

  // One wing beat: a soft, low "whup" of air.
  const puff = (at, dur, vol, freq) => {
    const t = ctx.currentTime + at, n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) { const x = i / n; d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * Math.pow(x, 0.6)) * (1 - x); }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.8;
    lp.frequency.setValueAtTime(freq * 1.6, t); lp.frequency.exponentialRampToValueAtTime(freq * 0.6, t + dur);
    const g = ctx.createGain(); g.gain.value = vol;
    const send = ctx.createGain(); send.gain.value = 0.12;
    src.connect(lp); lp.connect(g); g.connect(out); g.connect(send); send.connect(wet); src.start(t);
  };
  // Several beats in a row, never perfectly even, getting softer as he settles.
  const beats = (n, gap, vol, at = 0) => { for (let i = 0; i < n; i++) puff(at + i * gap * (0.9 + Math.random() * 0.2), 0.1, vol * (1 - i / (n * 1.8)), 520 + Math.random() * 260); };

  // D major pentatonic: every sound is consonant with every other.
  const D4 = 293.66, A4 = 440, B4 = 493.88, D5 = 587.33, E5 = 659.25, Fs5 = 739.99, A5 = 880, B5 = 987.77, D6 = 1174.66, Fs6 = 1479.98;
  const sounds = {
    tap: () => { note(D5, 0, 0.09, 0.05, { wet: 0.12, bright: 2200 }); note(D4 / 2, 0, 0.07, 0.06, { wet: 0 }); },
    select: () => { note(A5, 0, 0.5, 0.09); note(D4, 0, 0.12, 0.05, { wet: 0 }); },
    good: () => { note(Fs5, 0, 0.5, 0.08); note(A5, 0.07, 0.7, 0.08); },
    pop: () => note(A4, 0, 0.16, 0.09, { glide: 1.8, wet: 0.2 }),
    close: () => note(A5, 0, 0.14, 0.06, { glide: 0.55, wet: 0.2 }),
    send: () => { air(0, 0.5, 0.05, 500, 4200); note(D5, 0.05, 0.6, 0.06); note(A5, 0.16, 0.9, 0.07); },
    lock: () => { latch(0); note(A4, 0.1, 0.9, 0.05, { bright: 1800 }); note(D5, 0.1, 1.1, 0.05, { bright: 1800 }); },
    success: () => { latch(0); note(D5, 0.12, 0.9, 0.09); note(Fs5, 0.21, 0.9, 0.09); note(A5, 0.3, 1.1, 0.09); note(D6, 0.42, 1.6, 0.08); note(D4, 0.12, 1.4, 0.06, { wet: 0.1 }); },
    fanfare: () => { [D5, Fs5, A5, D6, Fs6].forEach((f, i) => note(f, i * 0.1, 1.6, 0.085)); [D4, A4, D5, Fs5].forEach((f) => note(f, 0.62, 2.4, 0.05, { attack: 0.05 })); air(0.5, 1.2, 0.025, 3000, 9000); },
    error: () => { note(B4, 0, 0.45, 0.08, { bright: 1500 }); note(A4 * 0.84, 0.13, 0.7, 0.08, { bright: 1300 }); },
    drop: () => { note(D4 / 2, 0, 0.18, 0.12, { wet: 0.05 }); note(E5, 0.02, 0.4, 0.05); },
    hoot: () => { [0, 0.34].forEach((at, i) => { note(i ? 370 : 392, at, i ? 0.5 : 0.26, 0.11, { glide: 0.9, bright: 900, attack: 0.05, wet: 0.45 }); note(i ? 185 : 196, at, i ? 0.5 : 0.26, 0.05, { glide: 0.9, bright: 600, attack: 0.05, wet: 0.3 }); }); },
    chirp: () => { note(B5 * 2, 0, 0.09, 0.05, { glide: 1.5, wet: 0.25 }); note(B5 * 2.2, 0.11, 0.1, 0.05, { glide: 1.35, wet: 0.25 }); note(D6 * 2, 0.24, 0.14, 0.04, { glide: 0.8, wet: 0.3 }); },
    // Leo's own sounds: his wings, his feathers, and the small noises he makes
    flap: () => beats(1, 0.1, 0.5),
    flutter: () => beats(5, 0.085, 0.42),
    flurry: () => beats(9, 0.07, 0.4),
    ruffle: () => { air(0, 0.28, 0.03, 2200, 900); beats(3, 0.05, 0.16); },
    coo: () => { note(330, 0, 0.36, 0.06, { glide: 1.09, bright: 800, attack: 0.07, wet: 0.4 }); note(352, 0.3, 0.5, 0.06, { glide: 0.93, bright: 800, attack: 0.07, wet: 0.4 }); },
    giggle: () => [B5, D6, Fs6, D6 * 1.5].forEach((f, i) => note(f, i * 0.07, 0.1, 0.035, { glide: 1.15, wet: 0.25 })),
    peep: () => note(B5 * 1.5, 0, 0.13, 0.055, { glide: 1.55, wet: 0.25 }),
    whimper: () => { note(520, 0, 0.42, 0.045, { glide: 0.8, bright: 1200, attack: 0.06, wet: 0.45 }); note(440, 0.38, 0.6, 0.04, { glide: 0.78, bright: 1100, attack: 0.06, wet: 0.45 }); },
    hmm: () => note(294, 0, 0.55, 0.055, { glide: 1.13, bright: 700, attack: 0.09, wet: 0.35 }),
    yawn: () => { note(470, 0, 0.95, 0.045, { glide: 0.55, bright: 900, attack: 0.28, wet: 0.4 }); air(0.1, 0.8, 0.018, 900, 380); },
    sigh: () => air(0, 0.7, 0.03, 1300, 340),
    tick: () => note(D6, 0, 0.05, 0.03, { wet: 0.1 }),
    // The Oficina Digital: turning to a section of a case file, and opening a case folder (a sheet over a soft felt thump)
    paper: () => { rustle(0, 0.12, 0.05, 3200); rustle(0.05, 0.09, 0.03, 5200); },
    folder: () => { rustle(0, 0.16, 0.05, 2600); note(D4 / 2, 0.02, 0.14, 0.06, { wet: 0.04, bright: 500 }); rustle(0.08, 0.12, 0.03, 4400); },
    stamp: () => { note(D4 / 2, 0, 0.16, 0.14, { wet: 0.05, type: 'triangle' }); note(A5, 0.03, 0.8, 0.07); },
  };

  const play = (name) => {
    if (!AC || !sounds[name]) return;
    // Before the visitor's first tap or key press the browser keeps audio muted, so a sound asked for on page
    // load could never be heard. Skip building the audio graph (and its reverb buffer) until then.
    if (!ctx && navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    setup();
    const go = () => { try { sounds[name](); } catch (e) { /* never let a sound break the page */ } };
    if (ctx.state === 'running') return go();
    // Browsers hold audio until the visitor has interacted; play only if that is granted right away.
    const asked = performance.now();
    ctx.resume().then(() => { if (performance.now() - asked < 600) go(); }).catch(() => {});
  };
  window.LegalSound = { play };
})();
