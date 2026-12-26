#!/usr/bin/env node
// Writes the sounds of public/js/sound-kit.js as WAV files to listen to: one each, and reel.wav with all of them in a
// row, one second apart.   node scripts/sound-demo.js <folder>      (… <folder> musica: only the museum's music)
const fs = require('node:fs');
const path = require('node:path');
const kit = require('../public/js/sound-kit');

const SR = 44100, dir = process.argv[2];
if (!dir) { console.error('Usage: node scripts/sound-demo.js <folder>'); process.exit(1); }
fs.mkdirSync(dir, { recursive: true });
const wav = (x) => {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  x.forEach((v, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2));
  return b;
};
// Stereo, each its own file: the scenes and card sounds of /leyes/historia (public/js/historia-ambiente.js), and the
// music of the museum's rooms (public/js/camino-musica.js)
const stereo = (from, tag) => {
  for (const name of from.names) {
    const t = process.hrtime.bigint(), [l, r] = from.render(name), ms = Number(process.hrtime.bigint() - t) / 1e6, x = new Float32Array(l.length * 2); l.forEach((v, i) => { x[i * 2] = v; x[i * 2 + 1] = r[i]; });
    const b = wav(x); b.writeUInt16LE(2, 22); b.writeUInt32LE(from.rate, 24); b.writeUInt32LE(from.rate * 4, 28); b.writeUInt16LE(4, 32);
    fs.writeFileSync(path.join(dir, tag + name + '.wav'), b); if (tag === 'musica-') console.log(name.padEnd(22), (l.length / from.rate).toFixed(1) + ' s long', ms.toFixed(0) + ' ms to make');
  }
};
stereo(require('../public/js/camino-musica'), 'musica-'); if (process.argv[3] === 'musica') process.exit(0);
const reel = [];
for (const name of kit.names) {
  const t = process.hrtime.bigint(), x = kit.render(name, SR), ms = Number(process.hrtime.bigint() - t) / 1e6;
  fs.writeFileSync(path.join(dir, name + '.wav'), wav(x));
  console.log(name.padEnd(9), (reel.reduce((n, a) => n + a.length, 0) / SR).toFixed(1).padStart(5) + ' s in the reel', (x.length / SR).toFixed(2) + ' s long', ms.toFixed(0) + ' ms to make');
  reel.push(x, new Float32Array(SR));
}
stereo(require('../public/js/historia-ambiente'), 'historia-');
const all = new Float32Array(reel.reduce((n, a) => n + a.length, 0));
reel.reduce((at, a) => { all.set(a, at); return at + a.length; }, 0);
fs.writeFileSync(path.join(dir, 'reel.wav'), wav(all));
