// Draws the home page's office scene: Leo at his desk in the firm's office, law books, diploma, scales and a signed
// document with the firm's seal, the Santo Domingo skyline through the window. One file per time of day
// (public/img/oficina-<phase>.svg); app.js shows the visitor's own hour. The lamp is always on: the office never closes.
// Run: node scripts/office-scene.js
const fs = require('fs');
const path = require('path');

const PHASES = {
  alba: { sky: ['#f2b59c', '#fde3c6'], city: '#8a7f93', lit: 0.35, shade: 0.12, sun: { x: 300, y: 205, r: 20, c: ['#fff3d6', '#ffb980'] } },
  dia: { sky: ['#7fc3d8', '#e2f3f6'], city: '#8aa3bd', lit: 0, shade: 0, sun: { x: 500, y: 80, r: 22, c: ['#fff6d2', '#ffd060'] } },
  tarde: { sky: ['#e17a55', '#f9cd86'], city: '#6c5a6e', lit: 0.5, shade: 0.16, sun: { x: 520, y: 200, r: 22, c: ['#ffe9b8', '#ff944a'] } },
  noche: { sky: ['#0b1f3d', '#1f3e6c'], city: '#13243f', lit: 1, shade: 0.42, moon: true },
};

// The skyline: towers of different heights; their windows light up from dusk
const TOWERS = [[262, 150, 34], [298, 120, 26], [326, 168, 40], [368, 96, 30], [400, 140, 36], [438, 110, 28], [468, 160, 42], [512, 128, 30], [544, 150, 22]];
const skyline = (P) => TOWERS.map(([x, top, w]) => {
  let win = '';
  if (P.lit) for (let yy = top + 8; yy < 236; yy += 12) for (let xx = x + 5; xx < x + w - 4; xx += 9) if ((xx * 7 + yy * 3) % 5 < 3) win += `<rect x="${xx}" y="${yy}" width="4" height="5" fill="#ffd98a" opacity="${(0.5 + ((xx + yy) % 4) / 8) * P.lit}"/>`;
  return `<rect x="${x}" y="${top}" width="${w}" height="${250 - top}" fill="${P.city}"/>${win}`;
}).join('');

// Law books on a shelf: spines in deep colours with gold bands
const BOOKS = ['#7a1f2b', '#1f3b63', '#2f5d4a', '#8a6a2f', '#5a2236', '#24456e', '#6b2a1f', '#2c4a3a'];
const shelf = (y0, h, seed) => {
  let x = 30, i = seed, out = '';
  while (x < 158) {
    const w = 9 + ((i * 5) % 6), bh = h - 4 - ((i * 3) % 9), c = BOOKS[i % BOOKS.length];
    if (x + w > 160) break;
    out += `<rect x="${x}" y="${y0 + h - bh}" width="${w}" height="${bh}" fill="${c}"/><path d="M${x} ${y0 + h - bh + 6}h${w}M${x} ${y0 + h - 8}h${w}" stroke="#d4af37" stroke-width="1.4" opacity=".85"/>`;
    x += w + 1; i++;
  }
  return out;
};

const scene = (p) => {
  const P = PHASES[p];
  const stars = [[270, 60], [330, 48], [390, 70], [450, 52], [520, 64], [300, 90], [480, 92]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.2 : 1.8}" fill="#fff" opacity=".85"/>`).join('');
  const body = P.moon
    ? `${stars}<path d="M520 58a20 20 0 1 0 17 31a17 17 0 1 1-17-31Z" fill="#f4f1e4"/>`
    : `<circle cx="${P.sun.x}" cy="${P.sun.y}" r="${P.sun.r * 2}" fill="url(#halo)"/><circle cx="${P.sun.x}" cy="${P.sun.y}" r="${P.sun.r}" fill="url(#sun)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400" aria-hidden="true">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sky[0]}"/><stop offset="1" stop-color="${P.sky[1]}"/></linearGradient>
${P.sun ? `<radialGradient id="sun" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="${P.sun.c[0]}"/><stop offset="1" stop-color="${P.sun.c[1]}"/></radialGradient><radialGradient id="halo"><stop offset=".45" stop-color="${P.sun.c[0]}" stop-opacity=".6"/><stop offset="1" stop-color="${P.sun.c[0]}" stop-opacity="0"/></radialGradient>` : ''}
<radialGradient id="lamp"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".95"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></radialGradient>
<linearGradient id="desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4126"/><stop offset="1" stop-color="#4a2514"/></linearGradient>
<linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d27a"/><stop offset="1" stop-color="#a87b2a"/></linearGradient>
<linearGradient id="suit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#243a63"/><stop offset="1" stop-color="#14243f"/></linearGradient>
<clipPath id="win"><rect x="256" y="40" width="300" height="210"/></clipPath>
</defs>
<rect width="600" height="400" fill="#eee4d2"/>
<path d="M0 250h600v150H0Z" fill="#5b3a24"/><path d="M0 250h600" stroke="#3e2617" stroke-width="5"/>
<g fill="none" stroke="#4a2d1b" stroke-width="2">${[20, 130, 240, 350, 460].map((x) => `<rect x="${x}" y="266" width="96" height="40" rx="2"/>`).join('')}</g>
<g clip-path="url(#win)"><rect x="256" y="40" width="300" height="210" fill="url(#sky)"/>${body}${skyline(P)}</g>
<g fill="none" stroke="#3b2618"><rect x="251" y="35" width="310" height="220" stroke-width="10"/><path d="M406 40v210M256 145h300" stroke-width="6"/></g>
<path d="M226 26h34l-4 236h-36Z" fill="#1f3b63"/><path d="M552 26h34l6 236h-36Z" fill="#1f3b63"/><path d="M236 30v228M248 30v228M566 30v228M578 30v228" stroke="#14294a" stroke-width="2"/>
<path d="M220 22h372" stroke="#a87b2a" stroke-width="5" stroke-linecap="round"/>
<rect x="20" y="30" width="150" height="230" fill="#4a2e1c"/><rect x="26" y="36" width="138" height="218" fill="#3a2214"/>
${shelf(36, 50, 0)}<rect x="26" y="86" width="138" height="5" fill="#5b3a24"/>
${shelf(91, 52, 3)}<rect x="26" y="143" width="138" height="5" fill="#5b3a24"/>
${shelf(148, 50, 6)}<rect x="26" y="198" width="138" height="5" fill="#5b3a24"/>
${shelf(203, 51, 2)}
<g><rect x="180" y="60" width="38" height="50" fill="url(#brass)"/><rect x="184" y="64" width="30" height="42" fill="#fbf6e8"/><path d="M189 74h20M189 80h20M189 86h14" stroke="#9a8f7a" stroke-width="1.4"/><circle cx="205" cy="98" r="4.5" fill="#ce1126"/></g>
<rect x="0" y="0" width="600" height="400" fill="#0b1f3d" opacity="${P.shade}"/>

<g>
<path d="M352 300c0-44 24-66 53-66s53 22 53 66Z" fill="url(#suit)"/>
<path d="M392 238l13 30 13-30Z" fill="#fff"/><path d="M402 246h6l2 7-5 26-5-26Z" fill="#ce1126"/>
<path d="M392 238l13 30-8 4-9-30ZM418 238l-13 30 8 4 9-30Z" fill="#30497a"/>
<ellipse cx="405" cy="198" rx="42" ry="38" fill="#7a5230"/>
<path d="M368 176l-12-20 22 8ZM442 176l12-20-22 8Z" fill="#7a5230"/>
<circle cx="389" cy="200" r="17" fill="#d9b88f"/><circle cx="421" cy="200" r="17" fill="#d9b88f"/>
<circle cx="389" cy="201" r="7" fill="#2a1a10"/><circle cx="421" cy="201" r="7" fill="#2a1a10"/><circle cx="391" cy="198" r="2.2" fill="#fff"/><circle cx="423" cy="198" r="2.2" fill="#fff"/>
<g fill="none" stroke="#2b2b33" stroke-width="3"><circle cx="389" cy="200" r="13"/><circle cx="421" cy="200" r="13"/><path d="M402 200h6"/></g>
<path d="M400 212h10l-5 9Z" fill="#e9b13c"/>
</g>
<path d="M40 300h560v12H40Z" fill="#8a4c2c"/><path d="M40 312h560v88H40Z" fill="url(#desk)"/>
<g fill="none" stroke="#3a1c0e" stroke-width="2" opacity=".7"><rect x="70" y="328" width="180" height="56" rx="3"/><rect x="390" y="328" width="180" height="56" rx="3"/></g>
<ellipse cx="374" cy="300" rx="14" ry="6" fill="#6a4526"/><ellipse cx="436" cy="300" rx="14" ry="6" fill="#6a4526"/>
<ellipse cx="190" cy="292" rx="${70 + P.lit * 30}" ry="${26 + P.lit * 10}" fill="url(#lamp)" opacity="${0.45 + P.lit * 0.5}"/>
<g><path d="M300 300l10-22h58l-6 22Z" fill="#fbf6e8"/><path d="M316 284h40M313 290h34" stroke="#9a8f7a" stroke-width="1.4"/><circle cx="352" cy="294" r="5" fill="#ce1126"/></g>
<g><rect x="168" y="294" width="44" height="7" rx="2" fill="url(#brass)"/><path d="M190 294v-34" stroke="#a87b2a" stroke-width="4"/><path d="M160 262h60l-8-22h-44Z" fill="#1f6b4a"/><path d="M168 240h44" stroke="#f3d27a" stroke-width="2"/><path d="M162 262h56" stroke="#fff1c2" stroke-width="2" opacity=".9"/></g>
<g stroke="url(#brass)" fill="none" stroke-width="3"><path d="M540 298v-56M516 248h48M522 248l-10 22M522 248l10 22M558 248l-10 22M558 248l10 22"/><path d="M506 270a12 5 0 0 0 26 0M544 270a12 5 0 0 0 26 0" fill="#c9a24a"/><path d="M528 298h24" stroke-width="5"/></g>
<g><path d="M440 320h104v22H440Z" fill="url(#brass)"/><text x="492" y="336" text-anchor="middle" font-family="Georgia,serif" font-size="12.5" font-weight="700" fill="#3b2618">LeoDO · 24/7</text></g>
</svg>
`;
};

for (const p of Object.keys(PHASES)) fs.writeFileSync(path.join(__dirname, '..', 'public', 'img', `oficina-${p}.svg`), scene(p));
console.log('wrote', Object.keys(PHASES).map((p) => `oficina-${p}.svg`).join(', '));
