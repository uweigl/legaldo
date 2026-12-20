// Draws the Biblioteca Juris pictures (public/img/leyes/<name>.svg): one small Dominican scene per theme, each with
// Leo the owl in it. The look is the country's own: painted wooden casitas with zinc roofs and persianas, royal palms,
// flamboyanes in bloom, the Cordillera in the back, a conuco, a bohío, a colmado with its dominó table, a guagua and
// a motoconcho, the greca on the stove, the güira and the tambora, the Caribbean sea.
// Our own drawings: no photos, no people's faces, no brands, no seals or coats of arms. Run: node scripts/law-art.js
// The names are config/leyes/index.js → ART.
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'public', 'img', 'leyes');
const NAVY = '#002d62', RED = '#ce1126', GOLD = '#e9c35a', BROWN = '#8a5a35', CREAM = '#fbf3e2';
const LEAF = '#2f8a4f', LEAF2 = '#5fb36f', LEAF3 = '#1f6b3c';
// Caribbean house paints
const PAINT = { pink: '#f59bb0', turq: '#3fc1c0', yellow: '#f7cf4a', lime: '#a6d65a', lilac: '#b79be0', coral: '#f38a5e', sky: '#7cc6ef', mint: '#9fe0c4' };
const ZINC = '#a9b3ba';

const DEFS = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fb8e6"/><stop offset=".65" stop-color="#bfe8f5"/><stop offset="1" stop-color="#fdf3dc"/></linearGradient>
<linearGradient id="hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fbf68"/><stop offset="1" stop-color="#3f9a50"/></linearGradient>
<linearGradient id="far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5e9fb0"/><stop offset="1" stop-color="#9fcfc8"/></linearGradient>
<linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9a86a"/><stop offset="1" stop-color="#b9824a"/></linearGradient>
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4dc"/><stop offset="1" stop-color="#f6e2bc"/></linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2cc4d4"/><stop offset="1" stop-color="#138fb5"/></linearGradient>
<linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fc8dc"/><stop offset="1" stop-color="#2a93b8"/></linearGradient>
<pattern id="zinc" width="6" height="10" patternUnits="userSpaceOnUse"><rect width="6" height="10" fill="${ZINC}"/><rect width="2" height="10" fill="#8d979e"/></pattern>
<pattern id="tabla" width="10" height="9" patternUnits="userSpaceOnUse"><rect width="10" height="9" fill="none"/><rect y="8" width="10" height="1" fill="#000" opacity=".12"/></pattern>
<pattern id="cana" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#c9a256"/><path d="M0 8 L8 0" stroke="#a88236" stroke-width="2"/></pattern>
<radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6c8"/><stop offset=".5" stop-color="#ffe08a"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient></defs>`;

// Leo: a round owl in a navy vest, at x, y (his feet), size s (1 = 70 px tall). hat: a straw sombrero de cana.
function leo(x, y, s = 1, flip = false, hat = false) {
  const t = `translate(${x} ${y}) scale(${flip ? -s : s} ${s})`;
  const h = hat ? `<ellipse cx="0" cy="-62" rx="32" ry="7" fill="#e6c579"/><path d="M-16-63 q0-18 16-18 q16 0 16 18z" fill="#e6c579"/><path d="M-16-66 h32" stroke="${RED}" stroke-width="3.5"/><path d="M-30-62 h60" stroke="#c9a256" stroke-width="1.5"/>` : `<path d="M-24-62l6 12-12-2zM24-62l-6 12 12-2z" fill="#6b4226"/>`;
  return `<g transform="${t}">
<ellipse cx="0" cy="-2" rx="22" ry="5" fill="#000" opacity=".14"/>
<path d="M-24-34c0-20 10-34 24-34s24 14 24 34-8 32-24 32-24-12-24-32z" fill="${BROWN}"/>
<path d="M-15-24c0-10 7-16 15-16s15 6 15 16-6 20-15 20-15-10-15-20z" fill="${CREAM}"/>
<path d="M-22-30c4 18 12 26 22 26s18-8 22-26l-2 22c-4 6-12 8-20 8s-16-2-20-8z" fill="${NAVY}"/>
<circle cx="-10" cy="-48" r="10" fill="#fff"/><circle cx="10" cy="-48" r="10" fill="#fff"/>
<circle cx="-9" cy="-47" r="5" fill="#1d1d1b"/><circle cx="9" cy="-47" r="5" fill="#1d1d1b"/>
<circle cx="-7.5" cy="-49" r="1.6" fill="#fff"/><circle cx="10.5" cy="-49" r="1.6" fill="#fff"/>
<path d="M-4-40l4 7 4-7z" fill="#f2a33a"/>${h}
<path d="M-6-2l-3 4M0-2v4M6-2l3 4" stroke="#f2a33a" stroke-width="2.4" stroke-linecap="round"/>
</g>`;
}

// Backgrounds
const sky = (sun = true) => `<rect width="480" height="300" fill="url(#sky)"/>${sun ? '<circle cx="410" cy="54" r="48" fill="url(#sun)"/><circle cx="410" cy="54" r="20" fill="#ffd86b"/>' : ''}`;
const cloud = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".95"><ellipse cx="0" cy="0" rx="28" ry="11"/><ellipse cx="18" cy="-7" rx="18" ry="12"/><ellipse cx="-16" cy="-3" rx="14" ry="9"/></g>`;
// The Cordillera: a far blue-green range with a little mist, then near green hills
const cordillera = () => `<path d="M0 176 Q40 128 86 150 T170 118 T262 146 T350 112 T430 140 T480 126 V240 H0z" fill="url(#far)" opacity=".85"/>
<path d="M0 168 Q140 158 240 166 T480 160" stroke="#fff" stroke-width="10" opacity=".35" fill="none"/>`;
const hills = () => `${cordillera()}<path d="M0 204 Q90 168 180 196 T360 186 T480 180 V300 H0z" fill="url(#hill)"/>`;
const ground = (y = 236) => `<rect y="${y}" width="480" height="${300 - y}" fill="url(#ground)"/>`;
const seaBand = (y = 200) => `<rect y="${y}" width="480" height="${300 - y}" fill="url(#sea)"/>${[0, 1, 2].map((i) => `<path d="M${20 + i * 150} ${y + 14 + i * 8} q14-6 28 0" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7"/>`).join('')}`;

// Plants and animals
// Palm fronds drawn as real ones: a curved midrib (a quadratic from the crown through c to e) with many narrow
// leaflets on both sides, longest near the middle, shorter at the tip, each bent down by its own weight.
// droop: how much the leaflets hang (royal palm leaflets hang more than a coconut's).
const r1 = (v) => Math.round(v * 10) / 10;
function frond(cx, cy, ex, ey, { n = 16, len = 15, droop = 0.6, col = LEAF, dark = LEAF3, w = 1.5 } = {}) {
  const at = (t) => [2 * (1 - t) * t * cx + t * t * ex, 2 * (1 - t) * t * cy + t * t * ey];
  const tan = (t) => { const dx = 2 * (1 - t) * cx + 2 * t * (ex - cx), dy = 2 * (1 - t) * cy + 2 * t * (ey - cy), m = Math.hypot(dx, dy) || 1; return [dx / m, dy / m]; };
  let top = '', under = '';
  for (let i = 1; i <= n; i++) {
    const t = 0.06 + 0.94 * i / (n + 1), [px, py] = at(t), [tx, ty] = tan(t);
    const L0 = len * Math.sin(Math.PI * (0.18 + 0.72 * t)) * (1 - 0.35 * t);
    for (const side of [1, -1]) {
      const L = L0 * (0.82 + 0.3 * ((Math.sin((i * 12.9898 + side * 78.233 + cx) * 43758.5453) % 1 + 1) % 1)); // steady jitter, same every run
      let dx = tx * 0.6 - ty * side, dy = ty * 0.6 + tx * side;
      dy += droop; const m = Math.hypot(dx, dy); dx /= m; dy /= m;
      const qx = px + dx * L * 0.55, qy = py + dy * L * 0.55 - L * 0.12, fx = px + dx * L, fy = py + dy * L + L * droop * 0.25;
      const d = `M${r1(px)} ${r1(py)}Q${r1(qx)} ${r1(qy)} ${r1(fx)} ${r1(fy)}`;
      if (side === 1) top += d; else under += d;
    }
  }
  return `<path d="${under}" stroke="${dark}" stroke-width="${w}" fill="none" stroke-linecap="round"/><path d="${top}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"/>` +
    `<path d="M0 0Q${cx} ${cy} ${ex} ${ey}" stroke="${dark}" stroke-width="${w * 1.4}" fill="none" stroke-linecap="round"/>`;
}
// Palma real: tall smooth grey trunk swelling a little, green crownshaft, a full crown of arching fronds
const PALMA_CROWN = [[-26, -30, -60, -6], [26, -32, 62, -8], [-14, -36, -40, -40], [16, -38, 42, -38], [-4, -40, -10, -50], [6, -40, 14, -50],
  [-30, -8, -52, 22], [30, -8, 54, 20], [-16, 4, -26, 34], [18, 4, 28, 32]];
let palmaCrown = null;
const palma = (x, y, s = 1) => {
  if (!palmaCrown) palmaCrown = PALMA_CROWN.map(([cx, cy, ex, ey], i) => frond(cx, cy, ex, ey, { n: 18, len: 15, droop: 0.9, col: i < 6 ? LEAF2 : LEAF, dark: i < 6 ? LEAF : LEAF3, w: 1.3 })).join('');
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0 Q-9-40 -6-70 Q-3-100 -3-120 L3-120 Q3-100 6-70 Q9-40 5 0z" fill="#c9c4b8"/>
<path d="M-2-118 Q-5-60 -3 0" stroke="#e4e0d6" stroke-width="2" fill="none"/>${[-24, -48, -72, -96].map((v) => `<path d="M-6 ${v} q6 2 12 0" stroke="#aaa598" stroke-width="1" fill="none"/>`).join('')}
<path d="M-4-120 Q-5-132 -2-142 L2-142 Q5-132 4-120z" fill="#7fbf5a"/><g transform="translate(0 -142)">${palmaCrown}</g></g>`;
};
// Coconut palm, leaning, for the coast: a ringed, curved trunk, drooping fronds and a bunch of coconuts
const COCO_CROWN = [[-18, -14, -50, 6], [20, -18, 56, 2], [-6, -20, -22, -30], [10, -22, 28, -28], [-20, 2, -34, 30], [22, 2, 38, 28], [2, 8, 4, 36]];
let cocoCrown = null;
const coco = (x, y, s = 1, lean = 1) => {
  if (!cocoCrown) cocoCrown = COCO_CROWN.map(([cx, cy, ex, ey], i) => frond(cx, cy, ex, ey, { n: 14, len: 12, droop: 0.45, col: i < 4 ? LEAF2 : LEAF, dark: i < 4 ? LEAF : LEAF3, w: 1.4 })).join('');
  return `<g transform="translate(${x} ${y}) scale(${s * lean} ${s})"><path d="M0 0 Q6-50 22-96" stroke="#9a7a4e" stroke-width="8" fill="none" stroke-linecap="round"/>
<path d="M0 0 Q6-50 22-96" stroke="#7a5c36" stroke-width="8" fill="none" stroke-dasharray="1.5 7"/>
<g transform="translate(22 -96)">${cocoCrown}</g><circle cx="18" cy="-90" r="5" fill="#6b4a22"/><circle cx="26" cy="-89" r="5" fill="#6b4a22"/><circle cx="22" cy="-84" r="4.5" fill="#7d5a2c"/></g>`;
};
// Flamboyán: a wide umbrella crown in red-orange bloom
const flamboyan = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0 Q-4-30-2-46 L-30-70 M-2-46 L26-74 M-2-46 L0-78" stroke="#6b4a2e" stroke-width="8" fill="none" stroke-linecap="round"/>
<path d="M-74-74 Q-60-108 -10-108 Q50-114 76-84 Q84-66 56-62 Q0-56 -50-62 Q-80-62 -74-74z" fill="${LEAF3}"/>
<g fill="#ef4a1f">${[[-56, -84], [-36, -98], [-12, -100], [12, -104], [36, -96], [58, -82], [-44, -70], [-20, -78], [6, -84], [30, -76], [48, -68], [-62, -70]].map(([cx, cy], i) => `<circle cx="${cx}" cy="${cy}" r="${7 + (i % 3) * 2}"/>`).join('')}</g>
<g fill="#ff8a2a">${[[-48, -90], [-24, -90], [0, -96], [24, -90], [44, -78], [-6, -72]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="5"/>`).join('')}</g></g>`;
const plantain = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-52" stroke="#6f9a4a" stroke-width="9"/><g fill="${LEAF2}"><path d="M0-48 Q-42-72-48-40 Q-24-56 0-46z"/><path d="M0-50 Q38-80 50-46 Q26-60 0-48z"/><path d="M0-52 Q-6-88 10-94 Q4-72 0-52z"/></g><g fill="${LEAF}"><path d="M0-48 Q-30-60-40-44 Q-20-52 0-46z"/></g><g fill="#c9d65a"><path d="M4-40 q9 6 7 17 q-7-6-7-17z"/><path d="M-2-40 q-9 6-7 17 q7-6 7-17z"/><path d="M1-40 q2 11-1 19 q-3-9 1-19z"/></g><path d="M1-24 q4 8 0 12 q-4-4 0-12z" fill="#8a2a4a"/></g>`;
const mango = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-7" y="-50" width="14" height="50" fill="#6b4a2e"/><circle cx="0" cy="-84" r="44" fill="${LEAF}"/><circle cx="-28" cy="-66" r="26" fill="${LEAF2}"/><circle cx="30" cy="-68" r="28" fill="${LEAF3}"/>${[[-14, -70], [16, -60], [24, -92], [-26, -94], [4, -100]].map(([cx, cy]) => `<ellipse cx="${cx}" cy="${cy}" rx="5" ry="7" fill="#f2a01e"/>`).join('')}</g>`;
const pine = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="-20" width="8" height="20" fill="#6b4a2e"/><path d="M0-96 L22-56 H10 L28-24 H-28 L-10-56 H-22z" fill="${LEAF3}"/></g>`;
const rooster = (x, y, s = 1, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><path d="M-2-2 v-8 M6-2 v-8" stroke="#e0a030" stroke-width="2.5"/><path d="M-16-26 Q-14-12 2-10 Q16-10 18-24 Q10-30 0-26z" fill="#b5401f"/>
<path d="M-16-26 Q-34-44 -26-56 Q-22-40 -12-34 Q-30-58 -14-62 Q-14-44 -6-34z" fill="#1f4a3a"/><path d="M-14-30 Q-28-40 -24-48" stroke="#2f8a6a" stroke-width="3" fill="none"/>
<path d="M10-26 Q14-42 22-44 Q28-40 24-30z" fill="#e88a2a"/><circle cx="20" cy="-40" r="1.6" fill="#1d1d1b"/><path d="M27-40 l6 2 -6 2z" fill="#e0a030"/><path d="M17-46 q2-6 5-2 q2-5 4 0 q2-3 2 2" fill="${RED}"/><path d="M24-34 q2 5-1 6" fill="${RED}"/></g>`;
const goat = (x, y, s = 1, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><path d="M-22 0 v-14 M-12 0 v-14 M10 0 v-14 M18 0 v-14" stroke="#5a4a3a" stroke-width="4"/><ellipse cx="-2" cy="-22" rx="26" ry="13" fill="#f2ece0"/><ellipse cx="-8" cy="-22" rx="10" ry="8" fill="#8a6a4a"/>
<path d="M20-28 Q32-40 38-30 Q40-22 30-20z" fill="#f2ece0"/><path d="M28-38 q-2-10 6-14 M33-37 q2-10 10-10" stroke="#8a7a62" stroke-width="2.5" fill="none"/><path d="M34-21 q2 8-2 10" stroke="#f2ece0" stroke-width="3"/><circle cx="33" cy="-30" r="1.6" fill="#1d1d1b"/><path d="M-28-24 q-6-4-4-10" stroke="#f2ece0" stroke-width="3" fill="none"/></g>`;

// Buildings
// A painted wooden casita: board walls, zinc roof, persianas (louvred shutters), fretwork under the eave
function casita(x, y, wall = PAINT.turq, trim = '#fff', door = PAINT.coral, w = 110) {
  const h = 62;
  const shutter = (sx) => `<rect x="${sx}" y="${-h + 16}" width="20" height="24" fill="${door}"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${sx + 2}" y="${-h + 19 + i * 4.4}" width="16" height="1.6" fill="#000" opacity=".22"/>`).join('')}<rect x="${sx}" y="${-h + 16}" width="20" height="24" fill="none" stroke="${trim}" stroke-width="2"/>`;
  return `<g transform="translate(${x} ${y})"><rect x="0" y="${-h}" width="${w}" height="${h}" fill="${wall}"/><rect x="0" y="${-h}" width="${w}" height="${h}" fill="url(#tabla)"/>
<path d="M-12 ${-h + 2} L${w / 2} ${-h - 34} L${w + 12} ${-h + 2}z" fill="url(#zinc)"/><path d="M-12 ${-h + 2} L${w / 2} ${-h - 34} L${w + 12} ${-h + 2}" fill="none" stroke="#7d878e" stroke-width="2"/>
<path d="M-6 ${-h + 2} H${w + 6}" stroke="${trim}" stroke-width="4"/>${Array.from({ length: Math.floor(w / 12) + 1 }, (_, i) => `<path d="M${-4 + i * 12} ${-h + 4} q6 8 12 0" stroke="${trim}" stroke-width="2" fill="none"/>`).join('')}
${shutter(10)}${shutter(w - 30)}<rect x="${w / 2 - 11}" y="-36" width="22" height="36" fill="${door}"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${w / 2 - 9}" y="${-32 + i * 5}" width="18" height="1.6" fill="#000" opacity=".2"/>`).join('')}<rect x="${w / 2 - 11}" y="-36" width="22" height="36" fill="none" stroke="${trim}" stroke-width="2"/>
<rect x="-6" y="-4" width="${w + 12}" height="6" fill="#e9dcc6"/></g>`;
}
// A bohío: palm-board walls and a thatched roof of cana
const bohio = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="0" y="-50" width="90" height="50" fill="#c79a62"/>${[12, 24, 36, 48, 60, 72].map((bx) => `<path d="M${bx} -50 v50" stroke="#a87a44" stroke-width="2"/>`).join('')}
<path d="M-16-46 L45-92 L106-46z" fill="url(#cana)"/><path d="M-16-46 L45-92 L106-46" fill="none" stroke="#a88236" stroke-width="3"/><rect x="36" y="-32" width="20" height="32" fill="#5a3a1e"/><rect x="10" y="-38" width="16" height="14" fill="#5a3a1e"/></g>`;
// Window bars: the curled ironwork on Dominican windows and doors
const rejas = (x, y, w = 60, h = 70) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" fill="#bfe6f2"/><rect width="${w}" height="${h}" fill="none" stroke="#2a2f33" stroke-width="3"/>${Array.from({ length: Math.floor(w / 12) }, (_, i) => `<path d="M${12 + i * 12} 0 v${h}" stroke="#2a2f33" stroke-width="2"/>`).join('')}
${[0, 1, 2].map((i) => `<path d="M${w / 2} ${h / 2} q${-14 - i * 4} ${-10 - i * 4} ${-6} ${-22 - i * 6} q8-4 10 4 M${w / 2} ${h / 2} q${14 + i * 4} ${-10 - i * 4} ${6} ${-22 - i * 6} q-8-4-10 4" stroke="#2a2f33" stroke-width="2" fill="none" transform="translate(0 ${i * 14})"/>`).join('')}</g>`;
const paper = (x, y, w = 70, h = 90, rot = 0, lines = 5) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect width="${w}" height="${h}" rx="4" fill="#fffdf6" stroke="#d8ccb4"/>${Array.from({ length: lines }, (_, i) => `<rect x="10" y="${16 + i * 13}" width="${w - (i % 2 ? 26 : 20)}" height="4" rx="2" fill="#c9bea8"/>`).join('')}</g>`;

// Things
// The greca: the stovetop coffee pot of every Dominican kitchen
const greca = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-16 0 L-12-26 H12 L16 0z" fill="#b8c0c6"/><path d="M-12-26 L-16-30 H16 L12-26z" fill="#8d979e"/><path d="M-12-30 L-9-52 H9 L12-30z" fill="#ced5da"/><path d="M-9-52 Q0-60 9-52z" fill="#8d979e"/><circle cx="0" cy="-58" r="3" fill="#2a2f33"/><path d="M14-44 q12 2 10 16 q-2 6-8 6" stroke="#2a2f33" stroke-width="4" fill="none"/><path d="M-12-46 l-8-4" stroke="#8d979e" stroke-width="3"/>
<path d="M-4-66 q-4-6 0-12 M4-68 q4-6 0-12" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/></g>`;
const plasticChair = (x, y, c = '#f4f4f0', s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 0 L-12-22 M14 0 L12-22" stroke="${c}" stroke-width="4"/><rect x="-16" y="-26" width="32" height="6" rx="2" fill="${c}"/><path d="M-14-26 Q-16-52 0-52 Q16-52 14-26" fill="${c}" stroke="#d9d9d0"/><path d="M-8-44 h16 M-8-38 h16" stroke="#d9d9d0" stroke-width="2"/></g>`;
const dominoTable = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-38 0 L-30-30 M38 0 L30-30" stroke="#6b4a2e" stroke-width="5"/><rect x="-44" y="-36" width="88" height="8" fill="#8a5a35"/>
${[[-30, -44, 0], [-16, -44, 0], [-2, -46, 90], [12, -44, 0], [26, -44, 0]].map(([dx, dy, r]) => `<g transform="translate(${dx} ${dy}) rotate(${r})"><rect x="-5" y="-4" width="12" height="8" rx="1.5" fill="#fffdf6" stroke="#1d1d1b" stroke-width=".8"/><path d="M1-4 v8" stroke="#1d1d1b" stroke-width=".8"/><circle cx="-2" cy="0" r="1" fill="#1d1d1b"/><circle cx="4" cy="-1.5" r="1" fill="#1d1d1b"/><circle cx="4" cy="1.5" r="1" fill="#1d1d1b"/></g>`).join('')}</g>`;
// A guagua: a painted minibus with things tied on the roof
const guagua = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-90" y="-62" width="170" height="52" rx="12" fill="${PAINT.yellow}"/><rect x="-90" y="-28" width="170" height="10" fill="${RED}"/><rect x="-90" y="-34" width="170" height="4" fill="${NAVY}"/>
${[-80, -50, -20, 10].map((wx) => `<rect x="${wx}" y="-56" width="24" height="18" rx="3" fill="#bfe6f2"/>`).join('')}<path d="M40-56 h28 q8 0 8 10 v8 h-36z" fill="#bfe6f2"/>
<rect x="-70" y="-76" width="40" height="14" rx="3" fill="#c96a3a"/><rect x="-26" y="-72" width="28" height="10" rx="3" fill="#4a7fb0"/><path d="M-80-62 L-80-78 M50-62 L50-78" stroke="#2a2f33" stroke-width="2"/><path d="M-80-76 H50" stroke="#2a2f33" stroke-width="2"/>
<circle cx="-56" cy="-8" r="14" fill="#1f2326"/><circle cx="-56" cy="-8" r="6" fill="#9aa3a8"/><circle cx="46" cy="-8" r="14" fill="#1f2326"/><circle cx="46" cy="-8" r="6" fill="#9aa3a8"/><circle cx="78" cy="-22" r="4" fill="#ffe08a"/></g>`;
const moto = (x, y, s = 1, c = RED) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-36" cy="0" r="16" fill="#1f2326"/><circle cx="-36" cy="0" r="6" fill="#9aa3a8"/><circle cx="38" cy="0" r="16" fill="#1f2326"/><circle cx="38" cy="0" r="6" fill="#9aa3a8"/>
<path d="M-36 0 L-10-22 H24 L38 0" stroke="${c}" stroke-width="8" fill="none" stroke-linejoin="round"/><path d="M-16-26 h40" stroke="#1f2326" stroke-width="9" stroke-linecap="round"/><path d="M26-26 L36-46 h12" stroke="#3d4246" stroke-width="5" fill="none"/></g>`;
const guira = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-12" y="-70" width="24" height="70" rx="12" fill="#c9d0d5" stroke="#8d979e" stroke-width="2"/>${Array.from({ length: 24 }, (_, i) => `<circle cx="${-6 + (i % 3) * 6}" cy="${-62 + Math.floor(i / 3) * 8}" r="1.4" fill="#6d777e"/>`).join('')}<path d="M0-70 q0-14 12-14" stroke="#8d979e" stroke-width="4" fill="none"/></g>`;
const tambora = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-40" y="-30" width="80" height="60" fill="#b5652f"/><ellipse cx="-40" cy="0" rx="10" ry="30" fill="#f1e3c2" stroke="#6b3219" stroke-width="3"/><ellipse cx="40" cy="0" rx="10" ry="30" fill="#e8d6ae" stroke="#6b3219" stroke-width="3"/>
<path d="M-38-28 L-10 28 L18-28 L38 26" stroke="#f1e3c2" stroke-width="2.5" fill="none"/><path d="M-40-30 H40 M-40 30 H40" stroke="#6b3219" stroke-width="3"/></g>`;
const clothesline = (x1, x2, y) => `<path d="M${x1} ${y} Q${(x1 + x2) / 2} ${y + 12} ${x2} ${y}" stroke="#6b4a2e" stroke-width="1.5" fill="none"/>${[[0.25, PAINT.pink], [0.45, PAINT.sky], [0.68, PAINT.yellow]].map(([f, c]) => { const cx = x1 + (x2 - x1) * f; return `<path d="M${cx - 10} ${y + 6} h20 l-2 22 h-16z" fill="${c}"/>`; }).join('')}`;
// Power pole with the tangle of cables every barrio knows
const pole = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="-180" width="10" height="180" fill="#8d979e"/><rect x="-36" y="-168" width="72" height="7" fill="#6d777e"/><rect x="18" y="-150" width="20" height="28" rx="4" fill="#6d777e"/>
<g stroke="#1f2326" stroke-width="1.6" fill="none"><path d="M-36-164 Q-120-130 -200-150"/><path d="M36-164 Q120-120 220-150"/><path d="M-30-140 Q-60-100 -40-96 Q-10-100 -30-130 Q-50-120 -20-110"/><path d="M20-122 Q60-92 140-104"/><path d="M-10-150 Q-80-90 -160-120"/><path d="M6-130 q30 20 10 30 q-20 6-14-16"/></g></g>`;

const SCENES = {
  // The conuco: furrows of plátano, a bohío with a thatched roof, the Cordillera behind, a rooster
  campo: () => `${sky()}${cloud(90, 48)}${cloud(250, 34, 0.7)}${hills()}${palma(440, 214, 0.85)}${bohio(320, 214, 0.95)}
<path d="M0 226 H480 V300 H0z" fill="#8b5e34"/>${[236, 250, 264, 278, 292].map((y, i) => `<path d="M0 ${y} Q240 ${y - 6} 480 ${y}" stroke="#6d4626" stroke-width="5" fill="none" opacity="${0.55 + i * 0.08}"/>`).join('')}
${plantain(46, 250, 1.1)}${plantain(118, 246, 0.9)}${plantain(190, 252, 1)}${rooster(420, 290, 1.1, true)}
<path d="M268 286 L300 216" stroke="#8a6a44" stroke-width="5" stroke-linecap="round"/><path d="M296 214 l14-6 4 10z" fill="#9aa3a8"/>${leo(262, 290, 0.95, false, true)}`,
  // A plot in the hills: survey stakes, a title paper, a chivo grazing, royal palms
  tierra: () => `${sky()}${cloud(120, 44)}${hills()}${palma(34, 222, 0.8)}${palma(84, 226, 0.65)}
<path d="M60 254 L200 236 L330 254 L190 286z" fill="#a6d65a" stroke="#fff" stroke-width="2.5" stroke-dasharray="7 5"/>
${[[60, 254], [200, 236], [330, 254], [190, 286]].map(([x, y]) => `<path d="M${x} ${y} v-26" stroke="#8a5a35" stroke-width="5"/><path d="M${x - 6} ${y - 26} h12" stroke="${RED}" stroke-width="5"/>`).join('')}
${goat(160, 266, 0.8)}${paper(362, 146, 76, 96, 6)}<rect x="378" y="222" width="40" height="8" rx="2" fill="${GOLD}" transform="rotate(6 400 226)"/>${leo(424, 292, 0.9, true, true)}`,
  // The river: a canal to the rice fields of the Cibao, a little dam, plátanos on the bank
  agua: () => `${sky()}${cloud(80, 50)}${hills()}<path d="M0 226 Q120 212 240 228 T480 222 V300 H0z" fill="#8fd16a"/>
${[236, 246, 256].map((y) => `<path d="M0 ${y} H160" stroke="#5fb36f" stroke-width="3" stroke-dasharray="4 6"/>`).join('')}
<path d="M140 300 Q190 250 260 244 T480 236 V262 Q330 264 280 272 T190 300z" fill="url(#water)"/><path d="M300 266 L300 300 M330 264 L330 300" stroke="#8a8f95" stroke-width="4"/><rect x="292" y="258" width="46" height="10" fill="#9aa3a8"/>
<path d="M30 300 L120 252" stroke="#5fc8dc" stroke-width="10" stroke-linecap="round"/>${plantain(410, 236, 0.8)}${palma(456, 230, 0.7)}${leo(206, 292, 0.9, false, true)}`,
  // The mountain forest: criollo pines in the mist, broad trees below, a stream
  bosque: () => `${sky()}${cloud(150, 50)}${cordillera()}<path d="M0 196 Q120 150 240 186 T480 176 V300 H0z" fill="#4f9a5a"/>
${[[30, 200, 0.9], [70, 194, 1.1], [360, 190, 1], [404, 196, 1.2], [450, 192, 0.9]].map(([x, y, s]) => pine(x, y, s)).join('')}<path d="M0 182 Q240 166 480 180" stroke="#fff" stroke-width="12" opacity=".4" fill="none"/>
${mango(120, 262, 0.8)}${mango(380, 266, 0.85)}<path d="M240 300 Q260 270 300 262 T380 250" stroke="#5fc8dc" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M0 300 Q140 266 240 282 T480 274 V300z" fill="#3f7f48"/>${leo(226, 292, 0.95, false, true)}`,
  // The taller: tools on the wall, a clock, the greca on the bench, the pay envelope
  trabajo: () => `<rect width="480" height="300" fill="url(#wall)"/><rect y="236" width="480" height="64" fill="#c99a6a"/>
<rect x="34" y="44" width="196" height="122" rx="8" fill="${PAINT.turq}" opacity=".35"/><path d="M64 76 v60 M114 72 v66 M164 78 v56 M204 74 v62" stroke="#7a5233" stroke-width="5"/>
<path d="M54 74 h22 M102 68 h24 M156 76 h18 M194 72 h22" stroke="#9aa3a8" stroke-width="9" stroke-linecap="round"/>
<circle cx="344" cy="84" r="36" fill="#fff" stroke="${NAVY}" stroke-width="6"/><path d="M344 84 V62 M344 84 L362 94" stroke="${NAVY}" stroke-width="5" stroke-linecap="round"/>
<rect x="262" y="190" width="186" height="46" rx="6" fill="#8a5a35"/>${greca(290, 190, 0.85)}<g transform="translate(330 164) rotate(-6)"><rect width="84" height="50" rx="5" fill="#f2e2b6" stroke="#c9a66b"/><path d="M0 4 L42 28 L84 4" fill="none" stroke="#c9a66b" stroke-width="2"/><text x="42" y="44" font-family="Arial" font-size="14" font-weight="700" fill="${NAVY}" text-anchor="middle">RD$</text></g>
<path d="M52 236 l20-34 h30 l20 34z" fill="#f2a33a"/>${leo(170, 292, 1)}`,
  // The family casita: a turquoise house, a flamboyán in bloom, washing on the line, three owls
  familia: () => `${sky()}${cloud(100, 42)}${hills()}${ground(238)}${flamboyan(90, 240, 1)}${casita(170, 240, PAINT.turq, '#fff', PAINT.coral)}
${clothesline(300, 470, 160)}<path d="M300 160 v80 M470 160 v80" stroke="#6b4a2e" stroke-width="3"/>
<g fill="${RED}"><path d="M226 120 c0-7 11-7 11 0 c0-7 11-7 11 0 c0 7-11 12-11 16 c0-4-11-9-11-16z"/></g>
${leo(60, 292, 1)}${leo(370, 292, 0.62, true)}${leo(410, 292, 0.5, true)}`,
  // School: the chalkboard, a backpack, a pencil, the window with palms outside
  ninez: () => `<rect width="480" height="300" fill="url(#wall)"/><rect y="236" width="480" height="64" fill="#e0c79a"/>
<rect x="34" y="36" width="190" height="120" rx="6" fill="#2f5d4a" stroke="#8a5a35" stroke-width="8"/><text x="129" y="106" font-family="Georgia" font-size="34" fill="#fff" text-anchor="middle">A B C</text>
<g transform="translate(330 40)"><rect width="120" height="100" fill="#8fd6ef"/>${coco(30, 100, 0.6)}${coco(90, 100, 0.5, -1)}<rect width="120" height="100" fill="none" stroke="${PAINT.yellow}" stroke-width="8"/><path d="M60 0 v100" stroke="${PAINT.yellow}" stroke-width="5"/></g>
<g transform="translate(300 160)"><rect x="0" y="0" width="90" height="100" rx="20" fill="${NAVY}"/><rect x="14" y="44" width="62" height="40" rx="10" fill="#2b5aa0"/><path d="M20 0 Q45-30 70 0" fill="none" stroke="#1d3d6b" stroke-width="8"/></g>
<g transform="translate(240 226) rotate(-30)"><rect width="90" height="12" fill="${GOLD}"/><path d="M90 0 l18 6 -18 6z" fill="#f1d3a8"/><rect x="-10" width="10" height="12" fill="#f08a9a"/></g>
<circle cx="432" cy="264" r="20" fill="#fff" stroke="${RED}" stroke-width="4"/><path d="M415 254 Q432 264 449 254 M415 274 Q432 264 449 274" stroke="${RED}" stroke-width="3" fill="none"/>${leo(110, 292, 0.95)}`,
  // A row of painted casitas, one with the SE ALQUILA sign and the key
  casa: () => `${sky()}${cloud(80, 40)}${hills()}${ground(238)}${casita(10, 240, PAINT.pink, '#fff', PAINT.turq, 100)}${casita(130, 240, PAINT.yellow, '#fff', '#3a8fd0', 100)}${casita(250, 240, PAINT.lilac, '#fff', PAINT.lime, 100)}
<path d="M390 240 v-64" stroke="#7a5233" stroke-width="5"/><rect x="350" y="150" width="96" height="36" rx="4" fill="#fff" stroke="${RED}" stroke-width="3"/><text x="398" y="174" font-family="Arial" font-size="15" font-weight="700" fill="${RED}" text-anchor="middle">SE ALQUILA</text>
<g transform="translate(372 98) rotate(30)"><circle r="14" fill="none" stroke="${GOLD}" stroke-width="7"/><path d="M12 0 h40 M42 0 v11 M52 0 v9" stroke="${GOLD}" stroke-width="7"/></g>${leo(430, 292, 0.85, true)}`,
  // The family land: an old mango tree, grandma's casita, the will
  herencia: () => `${sky()}${cloud(110, 46)}${hills()}${ground(238)}${mango(80, 240, 1.05)}${casita(160, 240, PAINT.mint, '#fff', PAINT.pink)}
${paper(318, 134, 74, 94, -5)}<circle cx="370" cy="216" r="12" fill="${RED}" transform="rotate(-5 355 181)"/>${rooster(300, 290, 0.8)}${leo(430, 292, 0.9, true)}`,
  // The colmado: red awning, shelves, the dominó table and plastic chairs
  negocio: () => `${sky()}${cloud(70, 40)}<rect y="238" width="480" height="62" fill="#c9a77a"/>
<rect x="30" y="84" width="270" height="154" fill="${PAINT.yellow}"/><rect x="20" y="72" width="290" height="32" fill="${RED}"/><text x="165" y="95" font-family="Arial" font-size="20" font-weight="700" fill="#fff" text-anchor="middle">COLMADO</text>
${Array.from({ length: 7 }, (_, i) => `<path d="M${20 + i * 41.4} 104 h41.4 v14 a20.7 14 0 0 1-41.4 0z" fill="${i % 2 ? '#fff' : NAVY}"/>`).join('')}
<rect x="48" y="138" width="120" height="100" fill="#8a5a35"/>${[156, 178, 200].map((y) => `<rect x="54" y="${y}" width="108" height="4" fill="#5e3a20"/>`).join('')}
${[[58, 142], [82, 142], [108, 142], [134, 142], [62, 164], [90, 164], [118, 164], [142, 164], [58, 186], [88, 186], [118, 186]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="16" height="14" rx="2" fill="${['#e3c34d', RED, '#4a7fb0', LEAF2][i % 4]}"/>`).join('')}
<rect x="190" y="150" width="90" height="88" fill="#4a7fb0"/>${rejas(198, 158, 74, 72)}
<rect x="196" y="250" width="34" height="22" fill="${RED}"/>${[0, 1, 2].map((i) => `<rect x="${199 + i * 10}" y="244" width="6" height="10" rx="2" fill="#6b4a22"/>`).join('')}
${dominoTable(370, 290, 0.9)}${plasticChair(326, 290, '#fff', 0.9)}${plasticChair(414, 290, '#fff', 0.9)}${palma(458, 238, 0.7)}${leo(300, 292, 0.8)}`,
  // The papers on the desk: calculator, ITBIS at 18%, coins, a greca, a window with persianas
  impuestos: () => `<rect width="480" height="300" fill="url(#wall)"/><g transform="translate(340 30)"><rect width="110" height="110" fill="#8fd6ef"/>${coco(40, 110, 0.55)}${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="62" y="${6 + i * 13}" width="44" height="6" fill="${PAINT.turq}"/>`).join('')}<rect width="110" height="110" fill="none" stroke="#fff" stroke-width="6"/></g>
<rect y="220" width="480" height="80" fill="#8a5a35"/><rect y="220" width="480" height="10" fill="#6b4226"/>
<g transform="translate(70 106)"><rect width="110" height="140" rx="12" fill="${NAVY}"/><rect x="12" y="12" width="86" height="30" rx="4" fill="#cfe9f2"/><text x="90" y="34" font-family="Arial" font-size="16" fill="${NAVY}" text-anchor="end">18%</text>
${Array.from({ length: 12 }, (_, i) => `<rect x="${14 + (i % 3) * 30}" y="${52 + Math.floor(i / 3) * 21}" width="22" height="15" rx="3" fill="${i === 11 ? RED : '#2b5aa0'}"/>`).join('')}</g>
${paper(214, 90, 80, 120, 4, 7)}${[0, 1, 2, 3].map((i) => `<ellipse cx="340" cy="${214 - i * 9}" rx="24" ry="8" fill="${GOLD}" stroke="#a87b2a"/>`).join('')}${greca(396, 220, 0.8)}${leo(440, 292, 0.75, true)}`,
  // A pink bank under royal palms, and a cheque
  dinero: () => `${sky()}${cloud(380, 40)}<rect y="238" width="480" height="62" fill="#d9c09a"/>${palma(26, 238, 0.85)}
<g transform="translate(46 100)"><path d="M0 40 L90 4 L180 40z" fill="${PAINT.pink}"/><rect x="10" y="40" width="160" height="98" fill="#fde6ec"/>${[24, 60, 96, 132].map((x) => `<rect x="${x}" y="50" width="14" height="82" fill="#fff"/>`).join('')}<rect x="0" y="134" width="180" height="10" fill="#e9b7c4"/></g>
<g transform="translate(250 150) rotate(-4)"><rect width="190" height="80" rx="6" fill="#e6f2ea" stroke="#7fb89a" stroke-width="2"/><rect x="12" y="14" width="90" height="6" rx="3" fill="#7fb89a"/><rect x="12" y="34" width="166" height="4" fill="#a9cdb8"/><rect x="12" y="50" width="120" height="4" fill="#a9cdb8"/><path d="M128 66 q10-14 20 0 t20 0" stroke="${NAVY}" stroke-width="2" fill="none"/><text x="176" y="24" font-family="Arial" font-size="13" font-weight="700" fill="${NAVY}" text-anchor="end">RD$</text></g>${leo(420, 292, 0.85, true)}`,
  // The street: a guagua and a motoconcho, painted casitas behind, Leo in a helmet
  transito: () => `${sky()}${cloud(90, 40)}${cordillera()}${casita(0, 214, PAINT.lime, '#fff', PAINT.pink, 96)}${casita(300, 214, PAINT.coral, '#fff', PAINT.turq, 96)}${palma(222, 214, 0.75)}
<rect y="214" width="480" height="86" fill="#5b5f63"/><path d="M0 258 H480" stroke="#fff" stroke-width="5" stroke-dasharray="26 18"/>
${guagua(330, 250, 0.85)}${moto(120, 278, 0.9)}${leo(110, 256, 0.6)}<path d="M93 214 a17 13 0 0 1 34 0z" fill="${RED}"/><path d="M93 214 h34" stroke="#8a0a1a" stroke-width="3"/>`,
  // The clinic: a mint building with the red cross, a flamboyán, the insurance card
  salud: () => `${sky()}${cloud(380, 44)}${hills()}${ground(238)}${flamboyan(66, 240, 0.8)}<g transform="translate(130 238)"><rect width="170" height="110" y="-110" fill="${PAINT.mint}"/><rect width="170" height="110" y="-110" fill="url(#tabla)"/><rect x="-8" y="-122" width="186" height="14" fill="#3a8fd0"/><rect x="66" y="-60" width="38" height="60" fill="#3a8fd0"/>
<g transform="translate(85 -86)"><rect x="-8" y="-18" width="16" height="36" fill="${RED}"/><rect x="-18" y="-8" width="36" height="16" fill="${RED}"/></g>${rejas(12, -60, 40, 32)}${rejas(118, -60, 40, 32)}</g>
<g transform="translate(330 156) rotate(6)"><rect width="110" height="70" rx="8" fill="#fff" stroke="${NAVY}" stroke-width="3"/><rect y="12" width="110" height="12" fill="${NAVY}"/><rect x="10" y="34" width="30" height="26" rx="3" fill="#e6edf7"/><rect x="48" y="36" width="50" height="5" fill="#9aa3a8"/><rect x="48" y="48" width="36" height="5" fill="#9aa3a8"/></g>${leo(420, 292, 0.85, true)}`,
  // The Malecón: turquoise sea, a plane leaving, coconut palms, passport and suitcase
  viaje: () => `${sky()}${cloud(80, 56)}${cloud(260, 36, 0.8)}<path d="M150 104 l110-14 l36-22 q13-6 17 2 q2 7-11 13 l-28 20 l15 36 l-11 4 l-24-31 l-55 9 l-7 14 h-9 l2-22z" fill="#fff" stroke="#9aa3a8" stroke-width="2"/>
${seaBand(186)}<rect y="230" width="480" height="12" fill="#e9dcc6"/><rect y="242" width="480" height="58" fill="#d9c09a"/>${[30, 90, 150, 210, 270, 330, 390, 450].map((x) => `<rect x="${x}" y="222" width="6" height="10" fill="#e9dcc6"/>`).join('')}<rect y="220" width="480" height="4" fill="#e9dcc6"/>
${coco(20, 236, 0.9)}${coco(440, 236, 0.85, -1)}<g transform="translate(196 176)"><rect width="66" height="88" rx="6" fill="${NAVY}"/><circle cx="33" cy="38" r="15" fill="none" stroke="${GOLD}" stroke-width="3"/><rect x="15" y="64" width="36" height="5" fill="${GOLD}"/></g>
<g transform="translate(286 192)"><rect width="96" height="72" rx="10" fill="${RED}"/><rect x="32" y="-14" width="32" height="16" rx="6" fill="none" stroke="#7d0718" stroke-width="6"/><path d="M0 28 h96" stroke="#96091c" stroke-width="4"/></g>${leo(120, 292, 0.95)}`,
  // A phone with a padlock, in a room with a persiana window and a palm outside
  datos: () => `<rect width="480" height="300" fill="url(#wall)"/><rect y="236" width="480" height="64" fill="#e0c79a"/><g transform="translate(30 40)"><rect width="110" height="120" fill="#8fd6ef"/>${coco(50, 120, 0.6)}<rect width="110" height="120" fill="none" stroke="${PAINT.coral}" stroke-width="8"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<rect x="-26" y="${i * 13}" width="22" height="7" fill="${PAINT.coral}"/>`).join('')}</g>
<g transform="translate(190 46)"><rect width="120" height="210" rx="18" fill="#1f2326"/><rect x="10" y="22" width="100" height="160" rx="6" fill="#e6f2f7"/><circle cx="60" cy="196" r="7" fill="#3d4246"/>
<g transform="translate(60 102)"><rect x="-26" y="-6" width="52" height="40" rx="6" fill="${GOLD}"/><path d="M-16-6 v-12 a16 16 0 0 1 32 0 v12" stroke="#a87b2a" stroke-width="7" fill="none"/><circle cy="12" r="6" fill="#7a5200"/></g></g>
<g fill="#3a8fd0" opacity=".55"><circle cx="370" cy="110" r="8"/><circle cx="410" cy="64" r="5"/><circle cx="440" cy="140" r="6"/></g>${leo(400, 292, 1, true)}`,
  // The court: scales, law books, a tall louvred door
  justicia: () => `<rect width="480" height="300" fill="url(#wall)"/><g transform="translate(360 40)"><rect width="80" height="186" fill="${PAINT.turq}"/>${Array.from({ length: 16 }, (_, i) => `<rect x="6" y="${8 + i * 11}" width="68" height="4" fill="#000" opacity=".15"/>`).join('')}<rect width="80" height="186" fill="none" stroke="#fff" stroke-width="6"/></g>
<rect y="226" width="480" height="74" fill="#8a5a35"/><rect y="226" width="480" height="10" fill="#6b4226"/>
<g transform="translate(220 70)"><rect x="-5" y="0" width="10" height="150" fill="${GOLD}"/><rect x="-40" y="146" width="80" height="12" rx="4" fill="#a87b2a"/><path d="M-90 20 H90" stroke="${GOLD}" stroke-width="7" stroke-linecap="round"/>
<path d="M-90 20 L-118 90 M-90 20 L-62 90 M90 20 L62 82 M90 20 L118 82" stroke="#a87b2a" stroke-width="2"/><path d="M-124 90 a34 14 0 0 0 68 0z" fill="${GOLD}"/><path d="M56 82 a34 14 0 0 0 68 0z" fill="${GOLD}"/><circle r="10" fill="${GOLD}"/></g>
${[[30, 196, NAVY], [58, 190, RED], [86, 200, '#2f6b4f']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="26" height="${226 - y}" fill="${c}"/>`).join('')}${leo(410, 292, 0.95, true)}`,
  // The big book in the colours of the flag (no coat of arms), with the Cordillera and royal palms
  constitucion: () => `${sky()}${cloud(90, 42)}${hills()}${ground(238)}${palma(46, 240, 0.95)}${palma(96, 240, 0.7)}<g transform="translate(150 80)"><path d="M0 10 Q90-10 90 10 V170 Q0 150 0 170z" fill="#fffdf6" stroke="#d8ccb4" stroke-width="2"/><path d="M180 10 Q90-10 90 10 V170 Q180 150 180 170z" fill="#fffdf6" stroke="#d8ccb4" stroke-width="2"/>
${[30, 50, 70, 90, 110, 130].map((y) => `<path d="M16 ${y} q30-6 60 0 M104 ${y} q30-6 60 0" stroke="#c9bea8" stroke-width="4" fill="none"/>`).join('')}
<rect x="-8" y="168" width="196" height="16" rx="4" fill="${NAVY}"/><rect x="70" y="168" width="40" height="16" fill="${RED}"/></g>${flamboyan(420, 240, 0.6)}${leo(400, 292, 0.95, true)}`,
  // The barrio pole with its tangle of cables, a casita with a solar panel and an inverter
  energia: () => `${sky()}${cloud(110, 40)}${hills()}${ground(238)}${pole(220, 240, 1)}${casita(270, 240, PAINT.sky, '#fff', PAINT.yellow, 104)}
<g transform="translate(284 150) skewX(-18)"><rect width="66" height="30" fill="#1d3d6b" stroke="#9aa3a8" stroke-width="2"/><path d="M22 0 v30 M44 0 v30 M0 15 h66" stroke="#4a7fb0" stroke-width="2"/></g>
<rect x="400" y="206" width="26" height="32" rx="3" fill="#3d4246"/><circle cx="413" cy="218" r="4" fill="#5fdc7a"/>${palma(40, 240, 0.85)}${leo(120, 292, 0.95)}`,
  // A casita with curled ironwork on the windows and door, a shield
  seguridad: () => `${sky()}${cloud(100, 40)}${hills()}${ground(238)}<g transform="translate(40 240)"><rect y="-110" width="200" height="110" fill="${PAINT.lilac}"/><rect y="-110" width="200" height="110" fill="url(#tabla)"/><path d="M-10-108 L100-140 L210-108z" fill="url(#zinc)"/>${rejas(16, -86, 54, 56)}${rejas(130, -86, 54, 56)}<rect x="80" y="-74" width="40" height="74" fill="#fff"/>${rejas(80, -74, 40, 74)}</g>
<g transform="translate(330 150)"><path d="M0-84 L62-60 V-8 Q62 40 0 70 Q-62 40-62-8 V-60z" fill="${NAVY}"/><path d="M0-68 L48-48 V-10 Q48 30 0 54 Q-48 30-48-10 V-48z" fill="#2b5aa0"/><path d="M-22 0 l15 15 l30-34" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>${leo(430, 292, 0.85, true)}`,
  // Ideas and music: a light bulb, the güira and the tambora of merengue
  ideas: () => `<rect width="480" height="300" fill="url(#wall)"/><rect y="236" width="480" height="64" fill="#e0c79a"/>
<g transform="translate(120 110)"><circle r="54" fill="#fff3b8"/><circle r="40" fill="#ffe08a"/><rect x="-16" y="38" width="32" height="26" rx="4" fill="#9aa3a8"/><path d="M-10 0 q10 20 20 0" stroke="#a87b2a" stroke-width="4" fill="none"/>${[0, 45, 90, 135, 180].map((a) => `<path d="M0-70 v-16" stroke="${GOLD}" stroke-width="5" stroke-linecap="round" transform="rotate(${a - 90})"/>`).join('')}</g>
${tambora(300, 226, 1.1)}${guira(392, 212, 1, 18)}<path d="M380 150 l20-24" stroke="#8d979e" stroke-width="3"/>${[[250, 120], [280, 96], [430, 110]].map(([x, y]) => `<g transform="translate(${x} ${y})" fill="${NAVY}"><ellipse cx="0" cy="0" rx="7" ry="5"/><path d="M6 0 v-26 l10 4" stroke="${NAVY}" stroke-width="2.5" fill="none"/></g>`).join('')}${leo(56, 292, 0.85)}`,
  // A public office in pastel with columns, a palm and a paper
  gobierno: () => `${sky()}${cloud(80, 42)}<rect y="238" width="480" height="62" fill="#d9c09a"/>${palma(40, 238, 0.85)}<g transform="translate(110 90)"><path d="M-10 40 L130 2 L270 40z" fill="${PAINT.yellow}"/><rect x="0" y="40" width="260" height="108" fill="#fff4cf"/>${[20, 70, 120, 170, 220].map((x) => `<rect x="${x}" y="48" width="20" height="98" fill="#fff"/>`).join('')}<rect x="-10" y="144" width="280" height="10" fill="#e9d39a"/><rect x="110" y="96" width="40" height="52" fill="#3a8fd0"/></g>
${paper(392, 150, 56, 74, 8, 4)}${leo(440, 292, 0.8, true)}`,
  // A fruit carretilla: mangos, piñas, aguacates, and the receipt
  consumo: () => `${sky()}${cloud(380, 40)}<rect y="230" width="480" height="70" fill="#c9a77a"/>${casita(310, 230, PAINT.pink, '#fff', PAINT.turq, 104)}
<g transform="translate(150 228)"><path d="M-110-60 h180 l-10 40 h-160z" fill="#3a8fd0"/><path d="M-110-60 h180" stroke="#1f5f90" stroke-width="5"/><circle cx="-50" cy="0" r="18" fill="#1f2326"/><circle cx="-50" cy="0" r="7" fill="#9aa3a8"/><path d="M70-40 l40-10" stroke="#6b4a2e" stroke-width="6" stroke-linecap="round"/><path d="M-100-20 v20 M60-20 v20" stroke="#6b4a2e" stroke-width="5"/>
${[[-92, -70], [-72, -72], [-52, -70], [-32, -72]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="8" fill="#f2a01e"/><ellipse cx="${x + 3}" cy="${y - 2}" rx="4" ry="3" fill="#e2502a" opacity=".7"/>`).join('')}
${[[-6, -74], [18, -72]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="14" fill="#d9a02a"/><path d="M${x - 6} ${y - 12} l6-14 l6 14 M${x - 2} ${y - 14} l-6-10 M${x + 2} ${y - 14} l6-10" stroke="${LEAF}" stroke-width="3" fill="none"/>`).join('')}
${[[42, -70], [56, -72]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="11" fill="#3f6b2a"/>`).join('')}</g>
<g transform="translate(250 86) rotate(4)"><path d="M0 0 h60 v100 l-7.5-5 -7.5 5 -7.5-5 -7.5 5 -7.5-5 -7.5 5 -7.5-5 -7.5 5z" fill="#fffdf6" stroke="#d8ccb4"/>${[14, 26, 38, 50, 64].map((y) => `<rect x="8" y="${y}" width="${y === 64 ? 44 : 38}" height="4" fill="${y === 64 ? NAVY : '#c9bea8'}"/>`).join('')}</g>${leo(70, 292, 0.8)}`,
};

fs.mkdirSync(OUT, { recursive: true });
for (const [name, draw] of Object.entries(SCENES)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300" width="480" height="300" role="img" aria-label="">${DEFS}${draw()}</svg>\n`;
  fs.writeFileSync(path.join(OUT, `${name}.svg`), svg);
}
console.log(`${Object.keys(SCENES).length} drawings in public/img/leyes/`);
module.exports = { names: Object.keys(SCENES) };
