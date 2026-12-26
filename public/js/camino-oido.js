// How the 3D walk is heard (/leyes/historia/camino): one place that mixes everything. What happens somewhere sounds from
// there (with headphones: left, right, near, far, behind); every room answers with its own echo; the room's music plays
// softly, gives way to the guide and swells at a door; the neighbours speak a line aloud. The sounds are made in two
// workers (historia-ambiente.js, camino-musica.js); the only recordings are computer voices. All of it follows the
// site's own speaker. camino.js loads this with the first room and calls step() with every picture.
(function () {
  'use strict';
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  // the echo of each place: [seconds, how much of it, how bright]; a street answers a little, a hall a lot
  const ROOMS = { vestibulo: [2.3, 0.34, 3200], 'ciudad-trujillo': [0.75, 0.24, 2300], 'la-persona-primero': [1.0, 0.13, 3000] }, STREET = [0.9, 0.10, 2400];
  window.CaminoOido = function (o) {
    const { ctx: getCtx, on } = o; let ctx = null, wk = null, wm = null, dry, wet, rev, beds, tunes, place = '', now = null, wide = true;
    const bed = {}, near = {}, lastAt = {}, tune = {}, said = new Map(); let song = '', party = false;
    const alive = () => ctx && ctx.state === 'running';
    // the first echo, from noise that dies away; made again for each room
    const space = (id) => { const [sec, k, hi] = ROOMS[id] || STREET, n = Math.round(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate); let r = 7; for (let c = 0; c < 2; c++) { const x = b.getChannelData(c); let y = 0; const q = 1 - Math.exp(-6.283 * hi / ctx.sampleRate); for (let i = 0; i < n; i++) { r = (r * 16807) % 2147483647; y += (r / 1073741824 - 1 - y) * q; x[i] = y * Math.pow(1 - i / n, 3.2) * (i < 220 ? i / 220 : 1); } } rev.buffer = b; wet.gain.setTargetAtTime(k * 4, ctx.currentTime, 0.2); };
    function wire() {
      ctx = getCtx(); dry = ctx.createGain(); wet = ctx.createGain(); rev = ctx.createConvolver(); beds = ctx.createGain(); tunes = ctx.createGain(); tunes.gain.value = 0; const lid = ctx.createDynamicsCompressor(); lid.threshold.value = -14; lid.ratio.value = 6; lid.attack.value = 0.004;
      beds.connect(lid); tunes.connect(lid); dry.connect(lid); dry.connect(rev); rev.connect(wet); wet.connect(lid); lid.connect(ctx.destination);
      const cores = navigator.hardwareConcurrency || 4; wide = cores > 2;   // the finest placing costs a little work: a weak phone gets plain left and right
      const got = (m) => { const b = ctx.createBuffer(2, m.ch[0].length, m.rate); b.copyToChannel(m.ch[0], 0); b.copyToChannel(m.ch[1], 1); return b; }, loop = (b, to) => { const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = b; src.loop = true; g.gain.value = 0; src.connect(g); g.connect(to); src.start(); g.src = src; return g; };
      wk = new Worker(o.amb); wk.onmessage = (e) => { const m = e.data, b = got(m); if (/^[ptv]-/.test(m.name)) near[m.name] = b; else bed[m.name] = loop(b, beds); };
      wm = new Worker(o.musica); wm.onmessage = (e) => { const m = e.data; if (m.name === song) tune[m.name] = loop(got(m), tunes); else delete tune[m.name]; };
    }
    const want = (name) => { if (!(name in near)) { near[name] = null; wk.postMessage(name); } };
    const quiet = () => { if (alive()) ctx.suspend().catch(() => {}); };
    // the room one stands in: its sounds, its echo, its music
    function room(id, C, names) {
      place = id; now = C; if (!(window.AudioContext || window.webkitAudioContext) || !window.Worker || !on()) { quiet(); return; }
      if (!ctx) wire(); ctx.resume().catch(() => {}); space(id); C.sound.forEach((q) => { if (!(q[0] in bed)) { bed[q[0]] = null; wk.postMessage(q[0]); } }); want('p-' + C.ground); (names || []).forEach(want); music(party ? 'fiesta' : id);
    }
    function music(id) { if (!ctx || song === id) return; const old = tune[song]; if (old) { old.gain.setTargetAtTime(0, ctx.currentTime, 0.9); old.src.stop(ctx.currentTime + 5); delete tune[song]; } song = id; if (!(id in tune)) { tune[id] = null; wm.postMessage(id); } }
    // from its own place: a panner that knows the shape of a head, or left and right only
    function spot(node, x, y, z) {
      const e = o.eye(), d = Math.hypot(x - e[0], z - e[2]); let p; if (wide) { p = ctx.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 1.6; p.rolloffFactor = 1.15; p.maxDistance = 40; if (p.positionX) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z; } else p.setPosition(x, y, z); node.connect(p); p.connect(dry); return p; }
      const g = ctx.createGain(); g.gain.value = 1 / (1 + Math.pow(d / 3.2, 1.7)); node.connect(g); p = ctx.createStereoPanner ? ctx.createStereoPanner() : null; if (p) { p.pan.value = clamp(Math.sin(Math.atan2(x - e[0], e[2] - z) - o.heading()) * 0.85, -0.85, 0.85); g.connect(p); p.connect(dry); } else g.connect(dry); return g;
    }
    // one sound: made the first time it is needed
    function heard(name, x, z, loud, pitch, y) {
      if (!alive()) return; if (!near[name]) { want(name); return; } const b = near[name], e = o.eye(), d = Math.hypot(x - e[0], z - e[2]); if (d > 26) return;
      const t = ctx.currentTime; if (t - (lastAt[name] || -9) < Math.min(0.12, b.duration * 0.5) || (name === 'v-guitarra' && t - (lastAt[name] || -9) < 8.5)) return; lastAt[name] = t;
      const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = b; src.playbackRate.value = pitch || 1; g.gain.value = loud * (/^t-/.test(name) ? 1 : o.telling() ? 0.35 : o.busy() ? 0.4 : 1) * (wide ? 1.25 : 1); src.connect(g); spot(g, x, y === undefined ? (name[0] === 'p' ? 0.05 : 1) : y, z); src.start(); return src;
    }
    // a neighbour's line, spoken where they stand
    let voice = null; function line(src, at, pitch) {
      if (!alive() || !src) return; if (!said.has(src)) { const p = fetch(src).then((q) => { if (!q.ok) throw new Error(src); return q.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b)); said.set(src, p); p.catch(() => said.delete(src)); }
      const t0 = performance.now(); said.get(src).then((b) => { if (!alive() || o.telling() || performance.now() - t0 > 1500) return; hush(); const n = ctx.createBufferSource(), g = ctx.createGain(); n.buffer = b; n.playbackRate.value = pitch || 1; g.gain.value = 1.7; n.connect(g); spot(g, at[0], at[1] + 1.4, at[2]); n.start(); voice = { n, g }; n.onended = () => { if (voice && voice.n === n) voice = null; }; }).catch(() => {});
    }
    const hush = () => { if (!voice) return; try { voice.g.gain.setTargetAtTime(0, ctx.currentTime, 0.08); voice.n.stop(ctx.currentTime + 0.4); } catch { /* already over */ } voice = null; };
    // with every picture: where the ears are, how loud each layer is
    let was = 0; function step(q) {
      if (!alive() || !now) return; const t = ctx.currentTime, e = o.eye(), h = o.heading(), L = ctx.listener; if (L.positionX) { L.positionX.value = e[0]; L.positionY.value = e[1]; L.positionZ.value = e[2]; L.forwardX.value = Math.sin(h); L.forwardY.value = 0; L.forwardZ.value = -Math.cos(h); } else if (L.setPosition) { L.setPosition(e[0], e[1], e[2]); L.setOrientation(Math.sin(h), 0, -Math.cos(h), 0, 1, 0); }
      if (t - was < 0.08) return; was = t; const telling = o.telling(); if (telling) hush();
      const k = telling ? 0.3 : o.busy() ? 0.5 : 1, lv = {}; now.sound.forEach((z, i) => { const n = now.sound[i + 1]; lv[z[0]] = (i ? q.step(z[1] - 2, z[1] + 2, q.s) : 1) * (n ? 1 - q.step(n[1] - 2, n[1] + 2, q.s) : 1); }); if (q.rain > 0.01 && !('lluvia' in bed)) { bed.lluvia = null; wk.postMessage('lluvia'); } lv.lluvia = q.rain * 1.1;
      for (const n in bed) if (bed[n]) bed[n].gain.setTargetAtTime(q.going ? 0 : k * (lv[n] || 0) * (n === 'lluvia' ? 1 : 1 - 0.5 * q.rain), t, 0.5);
      const m = tune[song]; tunes.gain.setTargetAtTime(q.going ? 0 : telling ? 0.16 : (o.busy() ? 0.3 : 0.5) + 0.5 * q.door, t, telling ? 0.35 : 0.9); if (m) m.gain.setTargetAtTime(1, t, 1.2);
    }
    return { room, heard, line, hush, step, quiet, want, get party() { return party; }, set party(v) { party = v; if (v) music('fiesta'); }, get now() { return { place, song, playing: Boolean(tune[song]), beds: Object.keys(bed).filter((n) => bed[n] && bed[n].gain.value > 0.02), ready: Object.keys(near).filter((n) => near[n]) }; } };
  };
})();
