// Draws the home page's office scene: Leo at his desk in the firm's office. Law books, a framed diploma, brass scales,
// a signed document with the firm's seal and a cafecito; through the window the Santo Domingo skyline and the palms of
// the Malecón. One file per time of day (public/img/oficina-<phase>.svg); app.js shows the visitor's own hour.
// Leo sits in a tufted leather wing chair; the desk has wood grain, raised panels and a stamp pad, an orchid stands
// on the sill, and by day the window's light falls across the desk top (seeded grain: same file on every run).
// The banker's lamp is always on: the office never closes. Run: node scripts/office-scene.js
const fs = require('fs');
const path = require('path');

const PHASES = {
  alba: { sky: ['#f0ae98', '#fde3c6'], city: '#857a90', far: '#a99bab', palm: '#5a4a5e', lit: 0.35, shade: 0.1, beam: { c: '#ffd6b0', o: 0.3, dx: -6 }, clouds: '#fff3ea', sun: { x: 300, y: 196, r: 18, c: ['#fff3d6', '#ffb980'] } },
  dia: { sky: ['#74bdd6', '#e2f3f6'], city: '#8aa3bd', far: '#b3c6d8', palm: '#3f6a55', lit: 0, shade: 0, beam: { c: '#fffbe6', o: 0.32, dx: -34 }, clouds: '#ffffff', sun: { x: 505, y: 78, r: 20, c: ['#fff6d2', '#ffd060'] } },
  tarde: { sky: ['#dc7552', '#f9cd86'], city: '#6a586c', far: '#9a7f86', palm: '#3e2f3f', lit: 0.5, shade: 0.14, beam: { c: '#ffc47e', o: 0.42, dx: -64 }, clouds: '#ffd9b8', sun: { x: 522, y: 196, r: 20, c: ['#ffe9b8', '#ff944a'] } },
  noche: { sky: ['#0a1c38', '#1f3e6c'], city: '#13243f', far: '#1b3050', palm: '#0b1629', lit: 1, shade: 0.4, moon: true },
};

// A small seeded generator, so the wood grain is the same on every run
const prng = (seed) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const r1 = (n) => Math.round(n * 10) / 10;

// Wood grain: long, gently wavy lines inside a box, always the same for the same seed
const grain = (x, y, w, h, n, seed, colour, op) => {
  const rnd = prng(seed);
  let d = '';
  for (let k = 0; k < n; k++) {
    const yy = y + ((k + 0.5) * h) / n + (rnd() - 0.5) * (h / n) * 0.6;
    const a = (rnd() - 0.5) * 5, b = (rnd() - 0.5) * 5;
    d += `M${x} ${r1(yy)}c${r1(w * 0.3)} ${r1(a)} ${r1(w * 0.6)} ${r1(b)} ${w} ${r1((a + b) / 3)}`;
  }
  return `<path d="${d}" stroke="${colour}" stroke-width=".8" fill="none" opacity="${op}"/>`;
};

const TOWERS = [[262, 150, 34], [298, 120, 26], [326, 168, 40], [368, 96, 30], [400, 140, 36], [438, 110, 28], [468, 160, 42], [512, 128, 30], [544, 150, 22]];
const FAR = [[258, 186, 30], [290, 176, 22], [340, 190, 34], [420, 182, 26], [458, 192, 30], [500, 178, 24], [532, 188, 30]];
const skyline = (P) => {
  const far = FAR.map(([x, top, w]) => `<rect x="${x}" y="${top}" width="${w}" height="${250 - top}" fill="${P.far}"/>`).join('');
  const near = TOWERS.map(([x, top, w], i) => {
    let win = '';
    if (P.lit) for (let yy = top + 8; yy < 236; yy += 11) for (let xx = x + 5; xx < x + w - 4; xx += 8) if ((xx * 7 + yy * 3) % 5 < 3) win += `<rect x="${xx}" y="${yy}" width="3.5" height="5" fill="#ffd98a" opacity="${(0.5 + ((xx + yy) % 4) / 8) * P.lit}"/>`;
    const roof = i % 3 === 0 ? `<path d="M${x + w / 2} ${top - 14}v14" stroke="${P.city}" stroke-width="2"/>${P.lit ? `<circle cx="${x + w / 2}" cy="${top - 14}" r="2" fill="#ff5a4a" opacity="${P.lit}"/>` : ''}` : '';
    // a lighter edge where the sky catches each tower
    return `<rect x="${x}" y="${top}" width="${w}" height="${250 - top}" fill="${P.city}"/><rect x="${x}" y="${top}" width="3" height="${250 - top}" fill="#fff" opacity="${P.lit ? 0.04 : 0.14}"/>${win}${roof}`;
  }).join('');
  return far + near;
};

// Palms of the Malecón, in silhouette in front of the city
const palm = (x, h, lean, c) => {
  const top = 250 - h, tx = x + lean;
  const fronds = [[-26, -4], [-20, 8], [-8, 14], [10, 13], [22, 6], [26, -6], [0, -10]].map(([dx, dy]) => `<path d="M${tx} ${top}q${dx / 2} ${dy - 8} ${dx} ${dy}" stroke="${c}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`).join('');
  return `<path d="M${x} 250q${lean / 2} ${-h / 2} ${lean} ${-h}" stroke="${c}" stroke-width="3.4" fill="none"/>${fronds}`;
};

const clouds = (P) => P.moon ? '' : `<g fill="${P.clouds}" opacity=".85"><ellipse cx="300" cy="78" rx="26" ry="7"/><ellipse cx="316" cy="72" rx="16" ry="7"/><ellipse cx="452" cy="104" rx="30" ry="7"/><ellipse cx="438" cy="99" rx="14" ry="6"/></g>`;

// Law books on a shelf: spines in deep colours with gold bands; one leaning, one small stack lying flat
const BOOKS = ['#7a1f2b', '#1f3b63', '#2f5d4a', '#8a6a2f', '#5a2236', '#24456e', '#6b2a1f', '#2c4a3a'];
const shelf = (y0, h, seed) => {
  let x = 30, i = seed, out = '';
  const stackAt = seed % 2 ? 128 : 999;
  while (x < 158) {
    if (x >= stackAt) { // a small stack lying flat, then stop
      for (let k = 0; k < 3; k++) out += `<rect x="${x + (k % 2) * 2}" y="${y0 + h - 7 * (k + 1)}" width="${28 - k * 3}" height="6.5" fill="${BOOKS[(i + k) % BOOKS.length]}"/><path d="M${x + (k % 2) * 2 + 3} ${y0 + h - 7 * (k + 1) + 3}h${20 - k * 3}" stroke="#d4af37" stroke-width="1" opacity=".7"/>`;
      break;
    }
    const w = 9 + ((i * 5) % 6), bh = h - 4 - ((i * 3) % 9), c = BOOKS[i % BOOKS.length];
    if (x + w > 160) break;
    const lean = i === seed + 4 ? ` transform="rotate(-12 ${x + w} ${y0 + h})"` : '';
    out += `<g${lean}><rect x="${x}" y="${y0 + h - bh}" width="${w}" height="${bh}" fill="${c}"/><rect x="${x + w - 2}" y="${y0 + h - bh}" width="2" height="${bh}" fill="#000" opacity=".22"/><rect x="${x + 1}" y="${y0 + h - bh}" width="1.6" height="${bh}" fill="#fff" opacity=".14"/><rect x="${x}" y="${y0 + h - bh}" width="${w}" height="2" fill="#000" opacity=".25"/><path d="M${x} ${y0 + h - bh + 6}h${w}M${x} ${y0 + h - 8}h${w}" stroke="#d4af37" stroke-width="1.4" opacity=".85"/>${i % 3 ? `<path d="M${x} ${y0 + h - bh + 9}h${w}M${x} ${y0 + h - 11}h${w}" stroke="#d4af37" stroke-width=".6" opacity=".6"/>` : ''}<rect x="${x + 2}" y="${y0 + h - bh + 13}" width="${w - 4}" height="5" fill="${i % 4 === 1 ? '#1a1a1a' : '#f3e3b5'}" opacity="${i % 4 === 1 ? 0.45 : 0.55}"/></g>`;
    x += w + (lean ? 6 : 1); i++;
  }
  return out;
};

// A curtain gathered by a gold tieback: full at the rail, pinched at the rope, flaring to the floor
const curtain = (x, w, dir) => {
  const pinch = x + (dir > 0 ? w - 6 : 6);
  return `<path d="M${x} 26h${w}c${dir > 0 ? -4 : 4} 60 ${dir > 0 ? -10 : 10} 110 ${pinch - x - w + (dir > 0 ? 0 : 0)} 146c${dir > 0 ? 6 : -6} 30 ${dir > 0 ? 14 : -14} 60 ${dir > 0 ? 12 : -12} 90H${x}Z" fill="url(#drape)"/>
<path d="M${x + w * 0.3} 30c-2 50 ${dir * 6} 100 ${dir * 10} 142M${x + w * 0.65} 30c0 50 ${dir * 4} 100 ${dir * 5} 142" stroke="#0f2342" stroke-width="2" opacity=".6" fill="none"/>
<path d="M${x - 2} 172q${w / 2 + 2} 8 ${w + 4} 0" stroke="#d4af37" stroke-width="3" fill="none"/><circle cx="${dir > 0 ? x + w + 2 : x - 2}" cy="173" r="4" fill="#e9c35a"/><path d="M${dir > 0 ? x + w : x - 4} 176h4l1 12h-6Z" fill="#c99a32"/>`;
};

const scene = (p) => {
  const P = PHASES[p];
  const stars = [[270, 60], [330, 48], [390, 70], [450, 52], [520, 64], [300, 90], [480, 92], [355, 112], [420, 84]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.1 : 1.7}" fill="#fff" opacity="${i % 2 ? 0.65 : 0.95}"/>`).join('');
  const body = P.moon
    ? `${stars}<circle cx="522" cy="72" r="34" fill="#f4f1e4" opacity=".08"/><path d="M520 54a20 20 0 1 0 17 31a17 17 0 1 1-17-31Z" fill="#f4f1e4"/>`
    : `<circle cx="${P.sun.x}" cy="${P.sun.y}" r="${P.sun.r * 2.2}" fill="url(#halo)"/><circle cx="${P.sun.x}" cy="${P.sun.y}" r="${P.sun.r}" fill="url(#sun)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400" aria-hidden="true">
<style>
@media (prefers-reduced-motion: no-preference) {
  .steam { animation: rise 4.5s ease-in-out infinite; transform-box: fill-box; transform-origin: center bottom; }
  .steam.s2 { animation-delay: 1.6s; }
  .drift { animation: drift 40s ease-in-out infinite alternate; }
}
@keyframes rise { 0% { opacity: 0; transform: translateY(4px) scaleY(.8); } 35% { opacity: .75; } 100% { opacity: 0; transform: translateY(-10px) scaleY(1.1); } }
@keyframes drift { from { transform: translateX(-10px); } to { transform: translateX(12px); } }
</style>
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sky[0]}"/><stop offset="1" stop-color="${P.sky[1]}"/></linearGradient>
${P.sun ? `<radialGradient id="sun" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="${P.sun.c[0]}"/><stop offset="1" stop-color="${P.sun.c[1]}"/></radialGradient><radialGradient id="halo"><stop offset=".45" stop-color="${P.sun.c[0]}" stop-opacity=".6"/><stop offset="1" stop-color="${P.sun.c[0]}" stop-opacity="0"/></radialGradient>` : ''}
<pattern id="paper" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#efe5d3"/><path d="M8 0v16" stroke="#e5d8bf" stroke-width="3"/><circle cx="0" cy="8" r="1.3" fill="#e2d3b6"/><circle cx="16" cy="8" r="1.3" fill="#e2d3b6"/></pattern>
<radialGradient id="pool"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".95"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></radialGradient>
<linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c0" stop-opacity=".75"/><stop offset="1" stop-color="#fff0c0" stop-opacity="0"/></linearGradient>
<linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e3a20"/><stop offset="1" stop-color="#8f5130"/></linearGradient>
<linearGradient id="desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4126"/><stop offset="1" stop-color="#43200f"/></linearGradient>
<linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6d985"/><stop offset=".55" stop-color="#d0a445"/><stop offset="1" stop-color="#9c7024"/></linearGradient>
<linearGradient id="suit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a4370"/><stop offset="1" stop-color="#14243f"/></linearGradient>
<radialGradient id="head" cx=".42" cy=".35" r=".75"><stop offset="0" stop-color="#9a6a3e"/><stop offset="1" stop-color="#6a4426"/></radialGradient>
<linearGradient id="drape" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1a335a"/><stop offset=".5" stop-color="#2a4a7c"/><stop offset="1" stop-color="#18304f"/></linearGradient>
<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="shelfwood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3f2717"/><stop offset=".5" stop-color="#56351f"/><stop offset="1" stop-color="#3a2214"/></linearGradient>
<radialGradient id="vignette" cx=".55" cy=".55" r=".75"><stop offset=".6" stop-color="#0b1f3d" stop-opacity="0"/><stop offset="1" stop-color="#0b1f3d" stop-opacity=".55"/></radialGradient>
<radialGradient id="leather" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#7c2b20"/><stop offset=".6" stop-color="#561a13"/><stop offset="1" stop-color="#34100b"/></radialGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
<radialGradient id="soft"><stop offset="0" stop-color="#1a0a03" stop-opacity=".55"/><stop offset="1" stop-color="#1a0a03" stop-opacity="0"/></radialGradient>
<linearGradient id="under" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0a03" stop-opacity=".5"/><stop offset="1" stop-color="#1a0a03" stop-opacity="0"/></linearGradient>
<linearGradient id="field" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e3a20"/><stop offset="1" stop-color="#4c2512"/></linearGradient>
${P.beam ? `<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.beam.c}" stop-opacity="${P.beam.o}"/><stop offset="1" stop-color="${P.beam.c}" stop-opacity="${P.beam.o * 0.35}"/></linearGradient>` : ''}
<clipPath id="win"><rect x="256" y="40" width="300" height="210"/></clipPath>
</defs>
<rect width="600" height="400" fill="url(#paper)"/>
<path d="M0 0h600v16H0Z" fill="#dccbaa"/><path d="M0 16h600" stroke="#b9a37b" stroke-width="2"/><path d="M0 11h600" stroke="#efe2c6" stroke-width="1.5"/>
<path d="M0 250h600v150H0Z" fill="#5b3a24"/><path d="M0 250h600" stroke="#3e2617" stroke-width="5"/><path d="M0 256h600" stroke="#7a5236" stroke-width="1.5"/>
<g fill="none" stroke="#4a2d1b" stroke-width="2">${[20, 130, 240, 350, 460].map((x) => `<rect x="${x}" y="266" width="96" height="40" rx="2"/>`).join('')}</g>
<g clip-path="url(#win)"><rect x="256" y="40" width="300" height="210" fill="url(#sky)"/>${body}<g class="drift">${clouds(P)}</g>${skyline(P)}${palm(282, 58, 6, P.palm)}${palm(372, 46, -5, P.palm)}${palm(530, 62, 7, P.palm)}
<path d="M276 40l60 0-100 210h-60Z" fill="url(#glass)"/><path d="M430 40l30 0-80 210h-30Z" fill="url(#glass)"/></g>
<g fill="none" stroke="#3b2618"><rect x="251" y="35" width="310" height="220" stroke-width="10"/><path d="M406 40v210M256 145h300" stroke-width="6"/></g>
<path d="M256 40h300" stroke="#000" stroke-opacity=".25" stroke-width="3"/>
<g fill="none" stroke-width="1.2"><path d="M246 30h320M246 30v230" stroke="#6e4a30"/><path d="M256 250h300M556 40v210" stroke="#5e3e28" opacity=".8"/><path d="M403 40v210M256 142h300" stroke="#5e3e28" opacity=".8"/></g>
<rect x="401" y="152" width="10" height="5" rx="1.5" fill="url(#brass)"/>
<path d="M240 255h332v9H240Z" fill="#6b4329"/><path d="M240 255h332" stroke="#8f5e3c" stroke-width="2"/><path d="M240 264h332" stroke="#2e1a0d" stroke-width="1.4"/><rect x="240" y="265" width="332" height="6" fill="url(#under)"/>
<g><ellipse cx="300" cy="255" rx="11" ry="2" fill="#000" opacity=".25"/><path d="M291 243h18l-2 12h-14Z" fill="#f4efe6"/><path d="M291 243h18" stroke="#d8cfbf" stroke-width="1.6"/><path d="M293 246h14" stroke="#3a6a8a" stroke-width="1.2" opacity=".7"/>
<path d="M300 243c-12-2-16 4-16 4 6 1 11 0 16-4ZM300 243c11-4 16 0 17 3-6 1-12 0-17-3ZM300 243c-4-6-12-6-14-4 4 2 9 3 14 4Z" fill="#3d7a4a"/>
<path d="M300 242c0-14 2-22 10-28M300 236c-2-8-6-14-12-16" stroke="#4a6a3a" stroke-width="1.2" fill="none"/>
${[[310, 214, 1], [316, 220, 0.9], [289, 220, 0.9], [305, 210, 0.8], [284, 226, 0.75]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0c-4-4-6 0-5 1 1 2 3 1 5-1ZM0 0c4-4 6 0 5 1-1 2-3 1-5-1ZM0 0c-3 5 0 6 0 6s3-1 0-6ZM0 0c-2-5 2-5 0 0Z" fill="#fbf4f6"/><circle r="1.5" fill="#c23a6a"/></g>`).join('')}</g>
${curtain(222, 36, 1)}${curtain(554, 36, -1)}
<path d="M216 22h380" stroke="url(#brass)" stroke-width="6" stroke-linecap="round"/><circle cx="214" cy="22" r="6" fill="#e9c35a"/><circle cx="598" cy="22" r="6" fill="#e9c35a"/>
<rect x="20" y="30" width="150" height="230" fill="url(#shelfwood)"/>${grain(20, 30, 6, 230, 2, 7, '#24140a', 0.5)}<rect x="26" y="36" width="138" height="218" fill="#2f1b0f"/><rect x="26" y="36" width="6" height="218" fill="#000" opacity=".25"/><path d="M16 26h158v8H16Z" fill="#5b3a24"/><path d="M16 26h158" stroke="#8a5d3c" stroke-width="1.4"/><path d="M18 34h154" stroke="#2a1608" stroke-width="1.4"/>
<rect x="26" y="36" width="138" height="7" fill="url(#under)"/>${shelf(36, 50, 0)}<rect x="26" y="86" width="138" height="5" fill="#5b3a24"/><path d="M26 86.6h138" stroke="#8a5d3c" stroke-width="1"/><rect x="26" y="91" width="138" height="7" fill="url(#under)"/>
${shelf(91, 52, 3)}<rect x="26" y="143" width="138" height="5" fill="#5b3a24"/><path d="M26 143.6h138" stroke="#8a5d3c" stroke-width="1"/><rect x="26" y="148" width="138" height="7" fill="url(#under)"/>
${shelf(148, 50, 6)}<rect x="26" y="198" width="138" height="5" fill="#5b3a24"/><path d="M26 198.6h138" stroke="#8a5d3c" stroke-width="1"/><rect x="26" y="203" width="138" height="7" fill="url(#under)"/>
${shelf(203, 51, 1)}
<g><path d="M140 26v-4h14v4Z" fill="url(#brass)"/><circle cx="147" cy="10" r="10" fill="#3f7aa0"/><path d="M140 6q6 4 4 10M150 2q-2 6 4 12" stroke="#5f9a5a" stroke-width="3" fill="none"/><path d="M137 10a10 10 0 0 0 20 0" stroke="url(#brass)" stroke-width="1.6" fill="none"/></g>
<g><path d="M44 26l3-10h14l3 10Z" fill="#b5673e"/><path d="M54 16c-6-8-12-6-14-4 4 0 8 2 14 4ZM54 16c4-10 10-10 13-8-4 1-8 4-13 8ZM54 16c0-8 3-12 6-13-2 4-3 8-6 13Z" fill="#3f7a4f"/></g>
<g><rect x="178" y="58" width="42" height="56" fill="url(#brass)"/><rect x="182" y="62" width="34" height="48" fill="#f3ead2"/><rect x="185" y="65" width="28" height="42" fill="#fbf7ea"/>
<path d="M190 72h18" stroke="#3b2618" stroke-width="1.6"/><path d="M190 78h18M190 83h18M192 88h14" stroke="#9a8f7a" stroke-width="1.1"/>
<path d="M203 96l-4 10M207 96l4 10" stroke="#ce1126" stroke-width="2.2"/><circle cx="205" cy="96" r="5" fill="#ce1126"/><circle cx="205" cy="96" r="2.4" fill="#e9b13c"/></g>
<rect x="0" y="0" width="600" height="400" fill="#0b1f3d" opacity="${P.shade}"/>
<ellipse cx="190" cy="262" rx="${90 + P.lit * 40}" ry="${70 + P.lit * 30}" fill="url(#glow)" opacity="${0.25 + P.lit * 0.6}"/>
<path d="M162 262h56l40 40H122Z" fill="url(#cone)" opacity="${0.35 + P.lit * 0.5}"/>
<g><path d="M332 300V198a73 52 0 0 1 146 0V300Z" fill="url(#leather)"/><path d="M332 300V198a73 52 0 0 1 146 0V300" fill="none" stroke="#2a0b06" stroke-width="2"/>
<path d="M346 300V204a59 40 0 0 1 118 0V300" fill="none" stroke="#2a0b06" stroke-width="1.2" opacity=".55"/>
<g stroke="#2a0b06" stroke-width="1" opacity=".5" fill="none"><path d="M339 214l9 14-9 14 9 14-9 14M471 214l-9 14 9 14-9 14 9 14M372 160l12 8 12-8M414 160l12 8 12-8"/></g>
<g fill="#2a0b06" opacity=".7">${[[348, 228], [339, 242], [348, 256], [339, 270], [462, 228], [471, 242], [462, 256], [471, 270], [384, 168], [426, 168], [405, 158]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4"/>`).join('')}</g>
<g fill="#e9c35a">${Array.from({ length: 27 }, (_, k) => { const a = Math.PI * (1 + k / 26); return `<circle cx="${r1(405 + 68 * Math.cos(a))}" cy="${r1(198 + 47 * Math.sin(a))}" r="1.2"/>`; }).join('')}${[214, 230, 246, 262, 278, 294].map((y) => `<circle cx="337" cy="${y}" r="1.2"/><circle cx="473" cy="${y}" r="1.2"/>`).join('')}</g>
<path d="M352 186a58 40 0 0 1 40-30" stroke="#fff" stroke-width="2.5" fill="none" opacity=".12" stroke-linecap="round"/>${P.shade ? `<path d="M332 300V198a73 52 0 0 1 146 0V300Z" fill="#0b1f3d" opacity="${P.shade * 0.7}"/>` : ''}</g>
<ellipse cx="412" cy="206" rx="50" ry="44" fill="url(#soft)" opacity=".8"/><path d="M350 300c0-40 24-62 62-62s58 24 60 62Z" fill="url(#soft)" opacity=".7"/>
<g>
<path d="M346 300c0-46 26-68 59-68s59 22 59 68Z" fill="url(#suit)"/>
<path d="M390 238l15 32 15-32Z" fill="#f7f3ea"/><path d="M402 246h6l2 7-5 27-5-27Z" fill="#ce1126"/><path d="M402 246h6l-1 4h-4Z" fill="#9c0b1d"/>
<path d="M390 238l15 32-9 6-14-34ZM420 238l-15 32 9 6 14-34Z" fill="#1c3157"/>
<path d="M383 244l6 14-6 3ZM427 244l-6 14 6 3Z" fill="#30497a"/>
<path d="M428 268l12-2-2 8Z" fill="#e9c35a"/><path d="M425 272h18" stroke="#14243f" stroke-width="1.5"/>
<circle cx="405" cy="284" r="2.2" fill="#0e1a30"/><circle cx="405" cy="294" r="2.2" fill="#0e1a30"/>
<path d="M368 178l-14-22 24 9ZM442 178l14-22-24 9Z" fill="#6a4426"/><path d="M366 172l-6-10 12 5ZM444 172l6-10-12 5Z" fill="#b48a5e"/>
<ellipse cx="405" cy="198" rx="43" ry="39" fill="url(#head)"/>
<g stroke="#5a3a1e" stroke-width="1.4" fill="none" opacity=".6"><path d="M378 230q4 4 8 0M394 234q4 4 8 0M410 234q4 4 8 0M426 230q4 4 8 0"/></g>
<circle cx="389" cy="201" r="18" fill="#dcbb92"/><circle cx="421" cy="201" r="18" fill="#dcbb92"/>
<g stroke="#c49e72" stroke-width="1" fill="none"><path d="M374 201a15 15 0 0 1 8-13M436 201a15 15 0 0 0-8-13"/></g>
<circle cx="389" cy="202" r="7.5" fill="#2a1a10"/><circle cx="421" cy="202" r="7.5" fill="#2a1a10"/><circle cx="391.5" cy="199" r="2.4" fill="#fff"/><circle cx="423.5" cy="199" r="2.4" fill="#fff"/>
<g fill="none" stroke="#24242c" stroke-width="3"><circle cx="389" cy="201" r="13.5"/><circle cx="421" cy="201" r="13.5"/><path d="M402.5 200h5M375.5 199l-8-3M434.5 199l8-3"/></g>
<path d="M381 192a9 9 0 0 1 8-4M413 192a9 9 0 0 1 8-4" stroke="#fff" stroke-width="1.6" opacity=".7" fill="none"/>
<path d="M376 183q12-8 24 0M410 183q12-8 24 0" stroke="#4a2c15" stroke-width="3.4" fill="none" stroke-linecap="round"/>
<path d="M400 213h10l-5 10Z" fill="#e9b13c"/><path d="M400 213h10l-5 4Z" fill="#f6cf6a"/>
</g>
<path d="M30 312l26-24h540v24Z" fill="url(#top)"/>${grain(44, 289, 552, 22, 7, 11, '#5a2d16', 0.45)}<path d="M56 288h540" stroke="#a96a42" stroke-width="2"/><rect x="56" y="289" width="540" height="4" fill="#000" opacity=".12"/>
${P.beam ? (() => {
  // Light from the two window panes falls across the desk top; Leo's shoulders leave a shadow in it
  const B = P.beam, front = (x) => r1(405 + (x - 405) * 1.12 + B.dx);
  const quad = (a, b) => `M${a} 290H${b}L${front(b)} 311H${front(a)}Z`;
  return `<path d="${quad(258, 401)}${quad(409, 554)}" fill="url(#beam)"/><path d="${quad(352, 458)}" fill="#2e150a" opacity="${r1(B.o * 0.5 * 100) / 100}"/>`;
})() : ''}
<path d="M30 312h570v88H30Z" fill="url(#desk)"/>${grain(30, 324, 570, 76, 9, 23, '#2e150a', 0.35)}
<path d="M30 312h570v8H30Z" fill="#83472a"/><path d="M30 312.8h570" stroke="#b77a4e" stroke-width="1.4"/><path d="M30 320h570" stroke="#2e150a" stroke-width="1.6"/><rect x="30" y="321" width="570" height="8" fill="url(#under)" opacity=".8"/>
${[66, 390].map((x, k) => `<g><rect x="${x}" y="332" width="180" height="58" rx="3" fill="#2e150a" opacity=".55"/><rect x="${x + 2}" y="334" width="176" height="54" rx="2" fill="url(#field)"/>${grain(x + 6, 338, 168, 46, 4, 31 + k, '#2e150a', 0.4)}<path d="M${x + 2} 387V336a2 2 0 0 1 2-2h174" stroke="#a5683f" stroke-width="1.2" fill="none" opacity=".8"/><path d="M${x + 178} 336v50a2 2 0 0 1-2 2H${x + 4}" stroke="#1f0d04" stroke-width="1.4" fill="none"/></g>`).join('')}
<g><path d="M318 352a4 4 0 1 1 0 .1Z" fill="url(#brass)"/><path d="M318 350.5v5" stroke="#2a1608" stroke-width="1.6" stroke-linecap="round"/></g>
<g>${[156, 480].map((cx) => `<ellipse cx="${cx - 16}" cy="361" rx="3" ry="4" fill="#9c7024"/><ellipse cx="${cx + 16}" cy="361" rx="3" ry="4" fill="#9c7024"/><path d="M${cx - 16} 361q16 7 32 0" stroke="url(#brass)" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="${cx}" cy="368" rx="18" ry="2" fill="#000" opacity=".2"/>`).join('')}</g>
<ellipse cx="374" cy="296" rx="14" ry="6" fill="#6a4526"/><ellipse cx="436" cy="296" rx="14" ry="6" fill="#6a4526"/>
<path d="M300 306l14-14h184l-10 14Z" fill="#2c4a3c"/><path d="M300 306l14-14h184l-10 14Z" fill="none" stroke="#c99a32" stroke-width="1.4"/>
<ellipse cx="190" cy="292" rx="${72 + P.lit * 30}" ry="${18 + P.lit * 8}" fill="url(#pool)" opacity="${0.45 + P.lit * 0.5}"/>
<g fill="url(#soft)"><ellipse cx="112" cy="304" rx="36" ry="4"/><ellipse cx="190" cy="300" rx="30" ry="4"/><ellipse cx="258" cy="304" rx="21" ry="3.5"/><ellipse cx="476" cy="300" rx="11" ry="2.5"/><ellipse cx="56" cy="308" rx="18" ry="2.5"/></g>
<g><path d="M38 307l4-6h22l-3 6Z" fill="#1d2b44"/><path d="M38 307h23v2H38Z" fill="#0f1828"/><path d="M43 305.6l2.4-3.2h15l-2 3.2Z" fill="#9c1a24"/><path d="M68 305l-1-7h6l-1 7Z" fill="#2a1608"/><ellipse cx="70" cy="296" rx="3.6" ry="3.2" fill="#6e3a20"/><ellipse cx="69" cy="295" rx="1.4" ry="1" fill="#fff" opacity=".3"/><path d="M66 305h8v2.6h-8Z" fill="url(#brass)"/></g>
<g><path d="M326 303l10-14h54l-8 14Z" fill="#fbf6e8"/><path d="M340 294h40M337 298h30" stroke="#9a8f7a" stroke-width="1.2"/><circle cx="376" cy="300" r="4.2" fill="#ce1126"/><circle cx="376" cy="300" r="2" fill="#e9b13c"/>
<path d="M352 303l34-10" stroke="#151515" stroke-width="3" stroke-linecap="round"/><path d="M378 295.5l8-2.5" stroke="url(#brass)" stroke-width="3.2" stroke-linecap="round"/></g>
<g><path d="M470 300l-2-10h16l-2 10Z" fill="#5b7fa8" opacity=".85"/><rect x="471" y="286" width="10" height="4" fill="#1a1a1a"/><path d="M476 286l8-22" stroke="#efe2c6" stroke-width="1.6"/></g>
<g><path d="M78 304l8-12h52l-6 12Z" fill="#d9b25c"/><path d="M80 300l8-12h52l-6 12Z" fill="#e6c47a"/><path d="M82 296l8-12h52l-6 12Z" fill="#f0d293"/><rect x="128" y="283" width="10" height="4" fill="#ce1126"/></g>
<g><ellipse cx="256" cy="302" rx="17" ry="4" fill="#efe9de"/><path d="M246 290h20l-2 11h-16Z" fill="#fff"/><path d="M266 293q7 0 5 6-2 3-6 2" stroke="#fff" stroke-width="2.4" fill="none"/><ellipse cx="256" cy="290" rx="10" ry="2.4" fill="#5a3218"/>
<path class="steam" d="M252 286q-4-6 0-11t0-10" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/><path class="steam s2" d="M260 286q4-6 0-11t0-10" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/></g>
<g><rect x="166" y="292" width="48" height="8" rx="3" fill="url(#brass)"/><path d="M190 292v-30" stroke="#a87b2a" stroke-width="4"/><path d="M160 262h60l-8-22h-44Z" fill="#1f6b4a"/><path d="M168 240h44" stroke="#f3d27a" stroke-width="2"/><path d="M164 250h52" stroke="#2f8a62" stroke-width="2" opacity=".7"/><path d="M162 262h56" stroke="#fff1c2" stroke-width="2.4"/><path d="M204 262v10" stroke="#a87b2a" stroke-width="1.4"/><circle cx="204" cy="274" r="2.2" fill="url(#brass)"/></g>
<ellipse cx="540" cy="300" rx="22" ry="3" fill="#000" opacity=".2"/>
<g stroke="url(#brass)" fill="none" stroke-width="3"><path d="M540 296v-54M516 248h48M522 248l-10 22M522 248l10 22M558 248l-10 22M558 248l10 22"/><path d="M506 270a12 5 0 0 0 26 0M544 270a12 5 0 0 0 26 0" fill="#c9a24a"/><path d="M526 297h28" stroke-width="5"/></g><circle cx="540" cy="240" r="3.4" fill="#e9c35a"/>
<g><path d="M440 322h104v22H440Z" fill="url(#brass)"/><path d="M440 322h104" stroke="#fff3c4" stroke-width="1.2"/><text x="492" y="338" text-anchor="middle" font-family="Georgia,serif" font-size="12.5" font-weight="700" fill="#3b2618">Abogado 24/7</text></g>
<rect width="600" height="400" fill="url(#vignette)" opacity="${0.25 + P.lit * 0.6}"/>
</svg>
`;
};

for (const p of Object.keys(PHASES)) fs.writeFileSync(path.join(__dirname, '..', 'public', 'img', `oficina-${p}.svg`), scene(p));
console.log('wrote', Object.keys(PHASES).map((p) => `oficina-${p}.svg`).join(', '));
