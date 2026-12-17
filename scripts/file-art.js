// Writes the small pieces of artwork for the client's case file (/portal/casos/:id), the "case file" room:
//   public/img/file-clip.svg    a steel paper clip, for the documents the firm still asks for
//   public/img/file-fiber.svg   faint manila fibres, a tile laid over the folder's colour
//   public/img/file-grain.svg   an ink grain mask, so the status stamp reads as pressed with a rubber stamp
// Our own drawings, no third-party art. Deterministic: same output on every run.
// Run: node scripts/file-art.js
'use strict';
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'public', 'img');

// A small seeded random generator, so the textures never change between runs
let seed = 20261217;
const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const f = (n) => Math.round(n * 10) / 10;

// 1. Paper clip: three straight runs of wire joined by round bends, a highlight and a soft shadow
const wire = 'M11 22V46a4 4 0 0 0 8 0V11a7 7 0 0 0-14 0V50a9 9 0 0 0 18 0V24';
const clip = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 64" width="28" height="64">
<defs><linearGradient id="st" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d8792"/><stop offset=".45" stop-color="#eef1f4"/><stop offset=".7" stop-color="#b9c1c9"/><stop offset="1" stop-color="#6b7580"/></linearGradient></defs>
<path d="${wire}" transform="translate(1.2 1.6)" fill="none" stroke="#2a1d0c" stroke-opacity=".22" stroke-width="2.6" stroke-linecap="round"/>
<path d="${wire}" fill="none" stroke="url(#st)" stroke-width="2.4" stroke-linecap="round"/>
<path d="${wire}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".6" stroke-linecap="round" transform="translate(-.5 0)"/>
</svg>\n`;

// 2. Manila fibres: short, slightly curved strokes, a few darker, a few lighter
let fib = '';
for (let i = 0; i < 70; i++) {
  const x = rnd() * 160, y = rnd() * 160, len = 6 + rnd() * 16, a = (rnd() - 0.5) * 0.9, bend = (rnd() - 0.5) * 4;
  const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
  const dark = rnd() < 0.62;
  fib += `<path d="M${f(x)} ${f(y)}Q${f((x + x2) / 2 + bend)} ${f((y + y2) / 2 - bend)} ${f(x2)} ${f(y2)}" stroke="${dark ? '#8f6a24' : '#fffaf0'}" stroke-opacity="${f(dark ? 0.06 + rnd() * 0.08 : 0.18 + rnd() * 0.2)}" stroke-width="${f(0.5 + rnd() * 0.6)}"/>`;
}
const fiber = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160"><g fill="none" stroke-linecap="round">${fib}</g></svg>\n`;

// 3. Ink grain: opaque everywhere except tiny specks and a few thin skips, used as a CSS mask
let holes = '';
for (let i = 0; i < 90; i++) holes += `<circle cx="${f(rnd() * 120)}" cy="${f(rnd() * 60)}" r="${f(0.3 + rnd() * 0.9)}"/>`;
for (let i = 0; i < 6; i++) { const x = rnd() * 120, y = rnd() * 60; holes += `<path d="M${f(x)} ${f(y)}l${f(4 + rnd() * 8)} ${f((rnd() - 0.5) * 2)}" stroke="#000" stroke-width="${f(0.4 + rnd() * 0.5)}" stroke-linecap="round"/>`; }
const grain = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60" width="120" height="60">
<defs><mask id="m"><rect width="120" height="60" fill="#fff"/><g fill="#000" fill-opacity=".75">${holes}</g></mask></defs>
<rect width="120" height="60" fill="#000" mask="url(#m)"/></svg>\n`;

fs.writeFileSync(path.join(OUT, 'file-clip.svg'), clip);
fs.writeFileSync(path.join(OUT, 'file-fiber.svg'), fiber);
fs.writeFileSync(path.join(OUT, 'file-grain.svg'), grain);
console.log('Wrote file-clip.svg, file-fiber.svg, file-grain.svg in public/img');
