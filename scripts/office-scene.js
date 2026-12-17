// Draws the home page's office scene: Leo at his desk in the firm's office. Law books, a framed diploma, brass scales,
// a signed document with the firm's seal and a cafecito; through the window the Santo Domingo skyline and the palms of
// the Malecón. One file per time of day (public/img/oficina-<phase>.svg); app.js shows the visitor's own hour.
// The banker's lamp is always on: the office never closes. Run: node scripts/office-scene.js
const fs = require('fs');
const path = require('path');

const PHASES = {
  alba: { sky: ['#f0ae98', '#fde3c6'], city: '#857a90', far: '#a99bab', palm: '#5a4a5e', lit: 0.35, shade: 0.1, clouds: '#fff3ea', sun: { x: 300, y: 196, r: 18, c: ['#fff3d6', '#ffb980'] } },
  dia: { sky: ['#74bdd6', '#e2f3f6'], city: '#8aa3bd', far: '#b3c6d8', palm: '#3f6a55', lit: 0, shade: 0, clouds: '#ffffff', sun: { x: 505, y: 78, r: 20, c: ['#fff6d2', '#ffd060'] } },
  tarde: { sky: ['#dc7552', '#f9cd86'], city: '#6a586c', far: '#9a7f86', palm: '#3e2f3f', lit: 0.5, shade: 0.14, clouds: '#ffd9b8', sun: { x: 522, y: 196, r: 20, c: ['#ffe9b8', '#ff944a'] } },
  noche: { sky: ['#0a1c38', '#1f3e6c'], city: '#13243f', far: '#1b3050', palm: '#0b1629', lit: 1, shade: 0.4, moon: true },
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
    out += `<g${lean}><rect x="${x}" y="${y0 + h - bh}" width="${w}" height="${bh}" fill="${c}"/><rect x="${x + w - 2}" y="${y0 + h - bh}" width="2" height="${bh}" fill="#000" opacity=".18"/><path d="M${x} ${y0 + h - bh + 6}h${w}M${x} ${y0 + h - 8}h${w}" stroke="#d4af37" stroke-width="1.4" opacity=".85"/><rect x="${x + 2}" y="${y0 + h - bh + 12}" width="${w - 4}" height="5" fill="#f3e3b5" opacity=".55"/></g>`;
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
<path d="M240 255h332v9H240Z" fill="#6b4329"/><path d="M240 255h332" stroke="#8f5e3c" stroke-width="2"/>
${curtain(222, 36, 1)}${curtain(554, 36, -1)}
<path d="M216 22h380" stroke="url(#brass)" stroke-width="6" stroke-linecap="round"/><circle cx="214" cy="22" r="6" fill="#e9c35a"/><circle cx="598" cy="22" r="6" fill="#e9c35a"/>
<rect x="20" y="30" width="150" height="230" fill="url(#shelfwood)"/><rect x="26" y="36" width="138" height="218" fill="#2f1b0f"/><path d="M16 26h158v8H16Z" fill="#5b3a24"/>
${shelf(36, 50, 0)}<rect x="26" y="86" width="138" height="5" fill="#5b3a24"/>
${shelf(91, 52, 3)}<rect x="26" y="143" width="138" height="5" fill="#5b3a24"/>
${shelf(148, 50, 6)}<rect x="26" y="198" width="138" height="5" fill="#5b3a24"/>
${shelf(203, 51, 1)}
<g><path d="M140 26v-4h14v4Z" fill="url(#brass)"/><circle cx="147" cy="10" r="10" fill="#3f7aa0"/><path d="M140 6q6 4 4 10M150 2q-2 6 4 12" stroke="#5f9a5a" stroke-width="3" fill="none"/><path d="M137 10a10 10 0 0 0 20 0" stroke="url(#brass)" stroke-width="1.6" fill="none"/></g>
<g><path d="M44 26l3-10h14l3 10Z" fill="#b5673e"/><path d="M54 16c-6-8-12-6-14-4 4 0 8 2 14 4ZM54 16c4-10 10-10 13-8-4 1-8 4-13 8ZM54 16c0-8 3-12 6-13-2 4-3 8-6 13Z" fill="#3f7a4f"/></g>
<g><rect x="178" y="58" width="42" height="56" fill="url(#brass)"/><rect x="182" y="62" width="34" height="48" fill="#f3ead2"/><rect x="185" y="65" width="28" height="42" fill="#fbf7ea"/>
<path d="M190 72h18" stroke="#3b2618" stroke-width="1.6"/><path d="M190 78h18M190 83h18M192 88h14" stroke="#9a8f7a" stroke-width="1.1"/>
<path d="M203 96l-4 10M207 96l4 10" stroke="#ce1126" stroke-width="2.2"/><circle cx="205" cy="96" r="5" fill="#ce1126"/><circle cx="205" cy="96" r="2.4" fill="#e9b13c"/></g>
<rect x="0" y="0" width="600" height="400" fill="#0b1f3d" opacity="${P.shade}"/>
<path d="M162 262h56l40 40H122Z" fill="url(#cone)" opacity="${0.35 + P.lit * 0.5}"/>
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
<path d="M30 312l26-24h540v24Z" fill="url(#top)"/><path d="M56 288h540" stroke="#a96a42" stroke-width="2"/>
<path d="M30 312h570v88H30Z" fill="url(#desk)"/><path d="M30 312h570" stroke="#2e150a" stroke-width="2"/>
<g fill="none" stroke="#3a1c0e" stroke-width="2" opacity=".7"><rect x="66" y="328" width="180" height="58" rx="3"/><rect x="390" y="328" width="180" height="58" rx="3"/></g>
<g fill="none" stroke="#5a2d16" stroke-width="1.2" opacity=".5"><path d="M80 344q40-6 80 2t70-2M84 366q50 6 100-2M404 346q46-6 92 2t60-2M410 370q40 4 120-2"/></g>
<g fill="url(#brass)"><rect x="140" y="355" width="32" height="5" rx="2.5"/><rect x="464" y="355" width="32" height="5" rx="2.5"/></g>
<ellipse cx="374" cy="296" rx="14" ry="6" fill="#6a4526"/><ellipse cx="436" cy="296" rx="14" ry="6" fill="#6a4526"/>
<path d="M300 306l14-14h184l-10 14Z" fill="#2c4a3c"/><path d="M300 306l14-14h184l-10 14Z" fill="none" stroke="#c99a32" stroke-width="1.4"/>
<ellipse cx="190" cy="292" rx="${72 + P.lit * 30}" ry="${18 + P.lit * 8}" fill="url(#pool)" opacity="${0.45 + P.lit * 0.5}"/>
<g><path d="M326 303l10-14h54l-8 14Z" fill="#fbf6e8"/><path d="M340 294h40M337 298h30" stroke="#9a8f7a" stroke-width="1.2"/><circle cx="376" cy="300" r="4.2" fill="#ce1126"/><circle cx="376" cy="300" r="2" fill="#e9b13c"/>
<path d="M352 303l34-10" stroke="#151515" stroke-width="3" stroke-linecap="round"/><path d="M378 295.5l8-2.5" stroke="url(#brass)" stroke-width="3.2" stroke-linecap="round"/></g>
<g><path d="M470 300l-2-10h16l-2 10Z" fill="#5b7fa8" opacity=".85"/><rect x="471" y="286" width="10" height="4" fill="#1a1a1a"/><path d="M476 286l8-22" stroke="#efe2c6" stroke-width="1.6"/></g>
<g><path d="M78 304l8-12h52l-6 12Z" fill="#d9b25c"/><path d="M80 300l8-12h52l-6 12Z" fill="#e6c47a"/><path d="M82 296l8-12h52l-6 12Z" fill="#f0d293"/><rect x="128" y="283" width="10" height="4" fill="#ce1126"/></g>
<g><ellipse cx="256" cy="302" rx="17" ry="4" fill="#efe9de"/><path d="M246 290h20l-2 11h-16Z" fill="#fff"/><path d="M266 293q7 0 5 6-2 3-6 2" stroke="#fff" stroke-width="2.4" fill="none"/><ellipse cx="256" cy="290" rx="10" ry="2.4" fill="#5a3218"/>
<path class="steam" d="M252 286q-4-6 0-11t0-10" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/><path class="steam s2" d="M260 286q4-6 0-11t0-10" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/></g>
<g><rect x="166" y="292" width="48" height="8" rx="3" fill="url(#brass)"/><path d="M190 292v-30" stroke="#a87b2a" stroke-width="4"/><path d="M160 262h60l-8-22h-44Z" fill="#1f6b4a"/><path d="M168 240h44" stroke="#f3d27a" stroke-width="2"/><path d="M164 250h52" stroke="#2f8a62" stroke-width="2" opacity=".7"/><path d="M162 262h56" stroke="#fff1c2" stroke-width="2.4"/><path d="M204 262v10" stroke="#a87b2a" stroke-width="1.4"/><circle cx="204" cy="274" r="2.2" fill="url(#brass)"/></g>
<ellipse cx="540" cy="300" rx="22" ry="3" fill="#000" opacity=".2"/>
<g stroke="url(#brass)" fill="none" stroke-width="3"><path d="M540 296v-54M516 248h48M522 248l-10 22M522 248l10 22M558 248l-10 22M558 248l10 22"/><path d="M506 270a12 5 0 0 0 26 0M544 270a12 5 0 0 0 26 0" fill="#c9a24a"/><path d="M526 297h28" stroke-width="5"/></g><circle cx="540" cy="240" r="3.4" fill="#e9c35a"/>
<g><path d="M440 322h104v22H440Z" fill="url(#brass)"/><path d="M440 322h104" stroke="#fff3c4" stroke-width="1.2"/><text x="492" y="338" text-anchor="middle" font-family="Georgia,serif" font-size="12.5" font-weight="700" fill="#3b2618">LeoDO · 24/7</text></g>
<rect width="600" height="400" fill="url(#vignette)" opacity="${0.25 + P.lit * 0.6}"/>
</svg>
`;
};

for (const p of Object.keys(PHASES)) fs.writeFileSync(path.join(__dirname, '..', 'public', 'img', `oficina-${p}.svg`), scene(p));
console.log('wrote', Object.keys(PHASES).map((p) => `oficina-${p}.svg`).join(', '));
