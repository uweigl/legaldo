// Draws the law library's pictures (public/img/leyes/<name>.svg): one small Dominican scene per theme, each with Leo
// the owl in it, so a page about land shows a conuco, one about work a workshop, one about traffic a motoconcho.
// Our own drawings: no photos, no people's faces, no seals or coats of arms. Run: node scripts/law-art.js
// The names are config/leyes/index.js → ART.
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'public', 'img', 'leyes');
const NAVY = '#002d62', RED = '#ce1126', GOLD = '#e9c35a', BROWN = '#8a5a35', CREAM = '#fbf3e2', LEAF = '#3f8a5c', LEAF2 = '#6fae86';

const DEFS = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd5e4"/><stop offset=".7" stop-color="#e6f5f7"/><stop offset="1" stop-color="#fbf6e8"/></linearGradient>
<linearGradient id="hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cc49a"/><stop offset="1" stop-color="#5f9f73"/></linearGradient>
<linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9b98a"/><stop offset="1" stop-color="#b98f5e"/></linearGradient>
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdf9ee"/><stop offset="1" stop-color="#efe5d3"/></linearGradient>
<linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#74bdd6"/><stop offset="1" stop-color="#3f8fb0"/></linearGradient>
<radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6c8"/><stop offset=".5" stop-color="#ffe39a"/><stop offset="1" stop-color="#ffe39a" stop-opacity="0"/></radialGradient></defs>`;

// Leo: a round owl in a navy vest, at x, y (his feet), size s (1 = 70 px tall).
function leo(x, y, s = 1, flip = false) {
  const t = `translate(${x} ${y}) scale(${flip ? -s : s} ${s})`;
  return `<g transform="${t}">
<ellipse cx="0" cy="-2" rx="22" ry="5" fill="#000" opacity=".12"/>
<path d="M-24-34c0-20 10-34 24-34s24 14 24 34-8 32-24 32-24-12-24-32z" fill="${BROWN}"/>
<path d="M-24-62l6 12-12-2zM24-62l-6 12 12-2z" fill="#6b4226"/>
<path d="M-15-24c0-10 7-16 15-16s15 6 15 16-6 20-15 20-15-10-15-20z" fill="${CREAM}"/>
<path d="M-22-30c4 18 12 26 22 26s18-8 22-26l-2 22c-4 6-12 8-20 8s-16-2-20-8z" fill="${NAVY}"/>
<circle cx="-10" cy="-48" r="10" fill="#fff"/><circle cx="10" cy="-48" r="10" fill="#fff"/>
<circle cx="-9" cy="-47" r="5" fill="#1d1d1b"/><circle cx="9" cy="-47" r="5" fill="#1d1d1b"/>
<circle cx="-7.5" cy="-49" r="1.6" fill="#fff"/><circle cx="10.5" cy="-49" r="1.6" fill="#fff"/>
<path d="M-4-40l4 7 4-7z" fill="#f2a33a"/>
<path d="M-6-2l-3 4M0-2v4M6-2l3 4" stroke="#f2a33a" stroke-width="2.4" stroke-linecap="round"/>
</g>`;
}
const sky = () => `<rect width="480" height="300" fill="url(#sky)"/><circle cx="400" cy="58" r="46" fill="url(#sun)"/><circle cx="400" cy="58" r="20" fill="#ffe08a"/>`;
const cloud = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".9"><ellipse cx="0" cy="0" rx="26" ry="11"/><ellipse cx="18" cy="-6" rx="18" ry="12"/><ellipse cx="-16" cy="-3" rx="14" ry="9"/></g>`;
const hills = () => `<path d="M0 200 Q90 150 180 190 T360 180 T480 175 V300 H0z" fill="url(#hill)"/>`;
const palm = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q4-40 -2-80" stroke="#8a6a44" stroke-width="7" fill="none" stroke-linecap="round"/>
<g fill="${LEAF}"><path d="M-2-80 Q-30-92-50-74 Q-28-82-2-78z"/><path d="M-2-80 Q24-98 46-82 Q22-86-2-78z"/><path d="M-2-80 Q-22-70-30-46 Q-14-68-2-78z"/><path d="M-2-80 Q18-70 26-48 Q10-68-2-78z"/><path d="M-2-80 Q0-102 10-108 Q2-94-2-80z"/></g></g>`;
const plantain = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-50" stroke="#7aa35a" stroke-width="8"/><g fill="${LEAF2}"><path d="M0-48 Q-40-70-46-40 Q-24-56 0-46z"/><path d="M0-50 Q36-78 48-46 Q26-60 0-48z"/><path d="M0-52 Q-6-86 10-92 Q4-70 0-52z"/></g><g fill="#e3c34d"><path d="M4-40 q8 6 6 16 q-6-6-6-16z"/><path d="M-2-40 q-8 6-6 16 q6-6 6-16z"/><path d="M1-40 q2 10-1 18 q-3-8 1-18z"/></g></g>`;
const house = (x, y, wall = '#f6d0a8', roof = RED) => `<g transform="translate(${x} ${y})"><rect x="0" y="-60" width="90" height="60" fill="${wall}"/><path d="M-8-58 L45-96 L98-58z" fill="${roof}"/><rect x="36" y="-34" width="20" height="34" fill="#4a7fb0"/><rect x="10" y="-46" width="18" height="16" fill="#cfe9f2" stroke="#fff" stroke-width="2"/><rect x="62" y="-46" width="18" height="16" fill="#cfe9f2" stroke="#fff" stroke-width="2"/></g>`;
const paper = (x, y, w = 70, h = 90, rot = 0, lines = 5) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect width="${w}" height="${h}" rx="4" fill="#fffdf6" stroke="#d8ccb4"/>${Array.from({ length: lines }, (_, i) => `<rect x="10" y="${16 + i * 13}" width="${w - (i % 2 ? 26 : 20)}" height="4" rx="2" fill="#c9bea8"/>`).join('')}</g>`;
const ground = () => `<rect y="230" width="480" height="70" fill="url(#ground)"/>`;

const SCENES = {
  // A conuco: furrows, plantains, a small house, Leo with a hoe
  campo: () => `${sky()}${cloud(90, 50)}${hills()}${house(330, 205, '#f3e3b5', '#2f6b4f')}
<path d="M0 230 H480 V300 H0z" fill="#8b6a43"/>${[238, 252, 266, 280, 294].map((y, i) => `<path d="M0 ${y} Q240 ${y - 6} 480 ${y}" stroke="#6d5131" stroke-width="5" fill="none" opacity="${0.6 + i * 0.08}"/>`).join('')}
${plantain(60, 250, 1.1)}${plantain(130, 246, 0.9)}${plantain(200, 252, 1)}${palm(440, 230, 0.9)}
<path d="M262 286 L300 214" stroke="#8a6a44" stroke-width="5" stroke-linecap="round"/><path d="M296 212 l14-6 4 10z" fill="#9aa3a8"/>${leo(268, 290, 0.95)}`,
  // A land plot: survey stakes, rope, a title paper
  tierra: () => `${sky()}${cloud(120, 46)}${hills()}${ground()}
<path d="M60 250 L200 236 L330 252 L190 282z" fill="#9fcf8a" stroke="#fff" stroke-width="2" stroke-dasharray="6 5"/>
${[[60, 250], [200, 236], [330, 252], [190, 282]].map(([x, y]) => `<path d="M${x} ${y} v-26" stroke="#b5452c" stroke-width="5"/><path d="M${x - 6} ${y - 26} h12" stroke="${RED}" stroke-width="5"/>`).join('')}
${paper(360, 150, 76, 96, 6)}<rect x="378" y="226" width="40" height="8" rx="2" fill="${GOLD}" transform="rotate(6 400 230)"/>${leo(420, 290, 0.9, true)}${palm(30, 236, 0.8)}`,
  // A river with an irrigation channel
  agua: () => `${sky()}${cloud(80, 54)}${hills()}<path d="M0 238 Q120 220 240 240 T480 232 V300 H0z" fill="#7fb86a"/>
<path d="M140 300 Q190 250 260 246 T480 238 V262 Q330 264 280 272 T190 300z" fill="url(#water)"/>
<path d="M300 268 L300 300 M330 266 L330 300" stroke="#8a8f95" stroke-width="4"/><rect x="292" y="262" width="46" height="10" fill="#9aa3a8"/>
<path d="M40 300 L120 250" stroke="#5fa8c4" stroke-width="10" stroke-linecap="round" opacity=".8"/>${plantain(60, 262, 0.8)}${leo(200, 292, 0.9)}`,
  // Trees and a protected forest
  bosque: () => `${sky()}${cloud(150, 50)}<path d="M0 210 Q120 160 240 200 T480 190 V300 H0z" fill="#4f9668"/>
${[[60, 240, 1.2], [130, 225, 1], [380, 230, 1.15], [440, 245, 0.9], [300, 235, 0.8]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="-10" width="10" height="34" fill="#7a5233"/><circle cx="0" cy="-30" r="30" fill="${LEAF}"/><circle cx="-16" cy="-18" r="18" fill="${LEAF2}"/><circle cx="16" cy="-20" r="20" fill="#4f9668"/></g>`).join('')}
<path d="M0 300 Q140 262 240 280 T480 270 V300z" fill="#3f7f58"/>${leo(230, 292, 0.95)}`,
  // A workshop: tools on the wall, a clock, a pay envelope
  trabajo: () => `<rect width="480" height="300" fill="url(#wall)"/><rect y="236" width="480" height="64" fill="#c9a77a"/>
<rect x="40" y="50" width="200" height="120" rx="8" fill="#e8d8bb"/><path d="M70 80 v60 M120 76 v66 M170 82 v56 M210 78 v62" stroke="#7a5233" stroke-width="5"/>
<path d="M60 78 h22 M108 72 h24 M162 80 h18 M200 76 h22" stroke="#9aa3a8" stroke-width="9" stroke-linecap="round"/>
<circle cx="340" cy="90" r="38" fill="#fff" stroke="${NAVY}" stroke-width="6"/><path d="M340 90 V66 M340 90 L358 100" stroke="${NAVY}" stroke-width="5" stroke-linecap="round"/>
<rect x="270" y="190" width="160" height="46" rx="6" fill="#8a5a35"/><g transform="translate(300 168) rotate(-6)"><rect width="84" height="50" rx="5" fill="#f2e2b6" stroke="#c9a66b"/><path d="M0 4 L42 28 L84 4" fill="none" stroke="#c9a66b" stroke-width="2"/><text x="42" y="44" font-family="Arial" font-size="14" font-weight="700" fill="${NAVY}" text-anchor="middle">RD$</text></g>
<path d="M60 236 l20-34 h30 l20 34z" fill="#f2a33a"/>${leo(170, 292, 1)}`,
  // A house with hearts: family
  familia: () => `${sky()}${cloud(100, 50)}${hills()}${ground()}${house(170, 236, '#f6d0a8', RED)}
<g fill="${RED}"><path d="M120 120 c0-8 12-8 12 0 c0-8 12-8 12 0 c0 8-12 14-12 18 c0-4-12-10-12-18z"/><path d="M320 110 c0-6 9-6 9 0 c0-6 9-6 9 0 c0 6-9 10-9 13 c0-3-9-7-9-13z"/></g>
${leo(110, 292, 1)}${leo(360, 292, 0.62, true)}${leo(400, 292, 0.5, true)}${palm(450, 236, 0.8)}`,
  // School things: a backpack, a pencil, a ball
  ninez: () => `<rect width="480" height="300" fill="url(#wall)"/><rect y="236" width="480" height="64" fill="#d8c6a2"/>
<rect x="40" y="40" width="190" height="120" rx="6" fill="#2f5d4a" stroke="#8a5a35" stroke-width="8"/><text x="135" y="110" font-family="Georgia" font-size="34" fill="#fff" text-anchor="middle">A B C</text>
<g transform="translate(300 160)"><rect x="0" y="0" width="90" height="100" rx="20" fill="${NAVY}"/><rect x="14" y="44" width="62" height="40" rx="10" fill="#2b5aa0"/><path d="M20 0 Q45-30 70 0" fill="none" stroke="#1d3d6b" stroke-width="8"/></g>
<g transform="translate(250 230) rotate(-30)"><rect width="90" height="12" fill="${GOLD}"/><path d="M90 0 l18 6 -18 6z" fill="#f1d3a8"/><rect x="-10" width="10" height="12" fill="#f08a9a"/></g>
<circle cx="430" cy="262" r="22" fill="#fff" stroke="${RED}" stroke-width="4"/><path d="M412 252 Q430 262 448 252 M412 272 Q430 262 448 272" stroke="${RED}" stroke-width="3" fill="none"/>${leo(110, 292, 0.95)}`,
  // A house with a key and a "Se alquila" sign
  casa: () => `${sky()}${cloud(80, 46)}${hills()}${ground()}${house(150, 236, '#cfe0f2', NAVY)}
<path d="M300 236 v-60" stroke="#7a5233" stroke-width="5"/><rect x="262" y="150" width="96" height="36" rx="4" fill="#fff" stroke="${RED}" stroke-width="3"/><text x="310" y="174" font-family="Arial" font-size="15" font-weight="700" fill="${RED}" text-anchor="middle">SE ALQUILA</text>
<g transform="translate(380 140) rotate(30)"><circle r="16" fill="none" stroke="${GOLD}" stroke-width="7"/><path d="M14 0 h46 M48 0 v12 M58 0 v10" stroke="${GOLD}" stroke-width="7"/></g>${leo(420, 292, 0.95, true)}${palm(40, 236, 0.85)}`,
  // A tree, a house and a will
  herencia: () => `${sky()}${cloud(110, 50)}${hills()}${ground()}<g transform="translate(90 236)"><rect x="-8" y="-50" width="16" height="50" fill="#7a5233"/><circle cx="0" cy="-80" r="46" fill="${LEAF}"/><circle cx="-26" cy="-64" r="26" fill="${LEAF2}"/><circle cx="28" cy="-66" r="28" fill="#4f9668"/></g>
${house(180, 236, '#f3e3b5', RED)}${paper(320, 140, 74, 94, -5)}<circle cx="372" cy="222" r="12" fill="${RED}" transform="rotate(-5 357 187)"/>${leo(430, 292, 0.9, true)}`,
  // A colmado storefront
  negocio: () => `${sky()}${cloud(70, 44)}<rect y="236" width="480" height="64" fill="#c9b08a"/>
<rect x="70" y="80" width="300" height="156" fill="#f7e7c4"/><rect x="60" y="70" width="320" height="34" fill="${RED}"/><text x="220" y="94" font-family="Arial" font-size="20" font-weight="700" fill="#fff" text-anchor="middle">COLMADO</text>
${Array.from({ length: 8 }, (_, i) => `<path d="M${60 + i * 40} 104 h40 v14 a20 14 0 0 1-40 0z" fill="${i % 2 ? '#fff' : NAVY}"/>`).join('')}
<rect x="90" y="140" width="120" height="96" fill="#8a5a35"/>${[150, 172, 194].map((y) => `<rect x="96" y="${y}" width="108" height="4" fill="#5e3a20"/>`).join('')}
${[[100, 136], [124, 136], [150, 136], [176, 136], [104, 158], [132, 158], [160, 158], [184, 158], [100, 180], [130, 180], [160, 180]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="16" height="14" rx="2" fill="${['#e3c34d', RED, '#4a7fb0', LEAF2][i % 4]}"/>`).join('')}
<rect x="250" y="150" width="90" height="86" fill="#4a7fb0"/><rect x="258" y="158" width="74" height="70" fill="#cfe9f2"/>${plantain(420, 240, 0.9)}${leo(300, 292, 0.85)}`,
  // A calculator, coins and a receipt
  impuestos: () => `<rect width="480" height="300" fill="url(#wall)"/><rect y="220" width="480" height="80" fill="#8a5a35"/><rect y="220" width="480" height="10" fill="#6b4226"/>
<g transform="translate(80 110)"><rect width="110" height="140" rx="12" fill="${NAVY}"/><rect x="12" y="12" width="86" height="30" rx="4" fill="#cfe9f2"/><text x="90" y="34" font-family="Arial" font-size="16" fill="${NAVY}" text-anchor="end">18%</text>
${Array.from({ length: 12 }, (_, i) => `<rect x="${14 + (i % 3) * 30}" y="${52 + Math.floor(i / 3) * 21}" width="22" height="15" rx="3" fill="${i === 11 ? RED : '#2b5aa0'}"/>`).join('')}</g>
${paper(230, 90, 80, 120, 4, 7)}${[0, 1, 2, 3].map((i) => `<ellipse cx="370" cy="${216 - i * 9}" rx="26" ry="8" fill="${GOLD}" stroke="#a87b2a"/>`).join('')}${leo(430, 292, 0.8, true)}`,
  // A cheque and a bank
  dinero: () => `${sky()}${cloud(380, 44)}<rect y="236" width="480" height="64" fill="#c9b08a"/>
<g transform="translate(40 100)"><path d="M0 40 L90 0 L180 40z" fill="#e8d8bb"/><rect x="10" y="40" width="160" height="96" fill="#fdf9ee"/>${[24, 60, 96, 132].map((x) => `<rect x="${x}" y="50" width="14" height="80" fill="#e8d8bb"/>`).join('')}<rect x="0" y="134" width="180" height="10" fill="#d9c8a6"/></g>
<g transform="translate(250 150) rotate(-4)"><rect width="190" height="80" rx="6" fill="#e6f2ea" stroke="#7fb89a" stroke-width="2"/><rect x="12" y="14" width="90" height="6" rx="3" fill="#7fb89a"/><rect x="12" y="34" width="166" height="4" fill="#a9cdb8"/><rect x="12" y="50" width="120" height="4" fill="#a9cdb8"/><path d="M128 66 q10-14 20 0 t20 0" stroke="${NAVY}" stroke-width="2" fill="none"/><text x="176" y="24" font-family="Arial" font-size="13" font-weight="700" fill="${NAVY}" text-anchor="end">RD$</text></g>${leo(410, 292, 0.85, true)}`,
  // A road, a traffic light and a motorcycle
  transito: () => `${sky()}${cloud(90, 48)}${hills()}<rect y="226" width="480" height="74" fill="#5b5f63"/><path d="M0 262 H480" stroke="#fff" stroke-width="5" stroke-dasharray="26 18"/>
<g transform="translate(400 226)"><rect x="-4" y="-130" width="8" height="130" fill="#3d4246"/><rect x="-18" y="-180" width="36" height="76" rx="8" fill="#1f2326"/><circle cy="-166" r="9" fill="${RED}"/><circle cy="-142" r="9" fill="#e3c34d" opacity=".35"/><circle cy="-118" r="9" fill="#3fbf6a" opacity=".35"/></g>
<g transform="translate(140 252)"><circle cx="-40" cy="20" r="20" fill="#1f2326"/><circle cx="-40" cy="20" r="8" fill="#9aa3a8"/><circle cx="50" cy="20" r="20" fill="#1f2326"/><circle cx="50" cy="20" r="8" fill="#9aa3a8"/><path d="M-40 20 L-10-6 H30 L50 20" stroke="${RED}" stroke-width="9" fill="none" stroke-linejoin="round"/><path d="M-14-8 h40" stroke="#1f2326" stroke-width="10" stroke-linecap="round"/><path d="M36-10 L48-34 h14" stroke="#3d4246" stroke-width="5" fill="none"/></g>
${leo(126, 232, 0.62)}<path d="M108 182 a18 14 0 0 1 36 0z" fill="${RED}"/>${palm(30, 226, 0.8)}`,
  // A clinic with a cross and an insurance card
  salud: () => `${sky()}${cloud(380, 50)}${hills()}${ground()}<g transform="translate(110 236)"><rect width="170" height="110" y="-110" fill="#fdf9ee"/><rect x="-6" y="-120" width="182" height="14" fill="#4a7fb0"/><rect x="66" y="-60" width="38" height="60" fill="#4a7fb0"/>
<g transform="translate(85 -86)"><rect x="-8" y="-20" width="16" height="40" fill="${RED}"/><rect x="-20" y="-8" width="40" height="16" fill="${RED}"/></g><rect x="14" y="-58" width="34" height="26" fill="#cfe9f2"/><rect x="122" y="-58" width="34" height="26" fill="#cfe9f2"/></g>
<g transform="translate(320 160) rotate(6)"><rect width="110" height="70" rx="8" fill="#fff" stroke="${NAVY}" stroke-width="3"/><rect y="12" width="110" height="12" fill="${NAVY}"/><rect x="10" y="34" width="30" height="26" rx="3" fill="#e6edf7"/><rect x="48" y="36" width="50" height="5" fill="#9aa3a8"/><rect x="48" y="48" width="36" height="5" fill="#9aa3a8"/></g>${leo(60, 292, 0.9)}`,
  // A plane, a passport and a suitcase
  viaje: () => `${sky()}${cloud(80, 60)}${cloud(260, 40, 0.8)}<path d="M120 110 l120-16 l40-24 q14-6 18 2 q2 8-12 14 l-30 22 l16 40 l-12 4 l-26-34 l-60 10 l-8 16 h-10 l2-24z" fill="#fff" stroke="#9aa3a8" stroke-width="2"/>
${hills()}${ground()}<g transform="translate(200 170)"><rect width="70" height="94" rx="6" fill="${NAVY}"/><circle cx="35" cy="40" r="16" fill="none" stroke="${GOLD}" stroke-width="3"/><rect x="16" y="68" width="38" height="5" fill="${GOLD}"/></g>
<g transform="translate(300 186)"><rect width="100" height="76" rx="10" fill="${RED}"/><rect x="34" y="-14" width="32" height="16" rx="6" fill="none" stroke="#7d0718" stroke-width="6"/><path d="M0 30 h100" stroke="#96091c" stroke-width="4"/></g>${leo(110, 292, 0.95)}`,
  // A phone with a padlock
  datos: () => `<rect width="480" height="300" fill="url(#wall)"/><rect y="236" width="480" height="64" fill="#d8c6a2"/>
<g transform="translate(180 50)"><rect width="120" height="210" rx="18" fill="#1f2326"/><rect x="10" y="22" width="100" height="160" rx="6" fill="#e6f2f7"/><circle cx="60" cy="196" r="7" fill="#3d4246"/>
<g transform="translate(60 102)"><rect x="-26" y="-6" width="52" height="40" rx="6" fill="${GOLD}"/><path d="M-16-6 v-12 a16 16 0 0 1 32 0 v12" stroke="#a87b2a" stroke-width="7" fill="none"/><circle cy="12" r="6" fill="#7a5200"/></g></g>
<g fill="#4a7fb0" opacity=".6"><circle cx="90" cy="90" r="6"/><circle cx="380" cy="120" r="8"/><circle cx="410" cy="70" r="5"/><circle cx="70" cy="170" r="5"/></g>${leo(380, 292, 1, true)}`,
  // Scales and books (no gavel-and-seal imagery)
  justicia: () => `<rect width="480" height="300" fill="url(#wall)"/><rect y="226" width="480" height="74" fill="#8a5a35"/><rect y="226" width="480" height="10" fill="#6b4226"/>
<g transform="translate(240 70)"><rect x="-5" y="0" width="10" height="150" fill="${GOLD}"/><rect x="-40" y="146" width="80" height="12" rx="4" fill="#a87b2a"/><path d="M-90 20 H90" stroke="${GOLD}" stroke-width="7" stroke-linecap="round"/>
<path d="M-90 20 L-118 90 M-90 20 L-62 90 M90 20 L62 82 M90 20 L118 82" stroke="#a87b2a" stroke-width="2"/><path d="M-124 90 a34 14 0 0 0 68 0z" fill="${GOLD}"/><path d="M56 82 a34 14 0 0 0 68 0z" fill="${GOLD}"/><circle r="10" fill="${GOLD}"/></g>
${[[40, 196, NAVY], [70, 190, RED], [100, 200, '#2f6b4f']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="26" height="${226 - y}" fill="${c}"/>`).join('')}${leo(410, 292, 0.95, true)}`,
  // A big book in the colours of the flag (no coat of arms)
  constitucion: () => `${sky()}${cloud(90, 46)}${hills()}${ground()}<g transform="translate(150 80)"><path d="M0 10 Q90-10 90 10 V170 Q0 150 0 170z" fill="#fffdf6" stroke="#d8ccb4" stroke-width="2"/><path d="M180 10 Q90-10 90 10 V170 Q180 150 180 170z" fill="#fffdf6" stroke="#d8ccb4" stroke-width="2"/>
${[30, 50, 70, 90, 110, 130].map((y) => `<path d="M16 ${y} q30-6 60 0 M104 ${y} q30-6 60 0" stroke="#c9bea8" stroke-width="4" fill="none"/>`).join('')}
<rect x="-8" y="168" width="196" height="16" rx="4" fill="${NAVY}"/><rect x="70" y="168" width="40" height="16" fill="${RED}"/></g>${leo(400, 292, 0.95, true)}${palm(50, 236, 0.85)}`,
  // A power pole and solar panels
  energia: () => `${sky()}${cloud(110, 44)}${hills()}${ground()}<g transform="translate(110 236)"><rect x="-5" y="-170" width="10" height="170" fill="#7a5233"/><rect x="-40" y="-160" width="80" height="8" fill="#7a5233"/></g>
<path d="M70 80 Q200 120 480 96 M150 80 Q300 130 480 110" stroke="#1f2326" stroke-width="2" fill="none"/>${house(250, 236, '#f6d0a8', '#6b4226')}
<g transform="translate(262 156) skewX(-18)"><rect width="70" height="34" fill="#1d3d6b" stroke="#9aa3a8" stroke-width="2"/><path d="M23 0 v34 M46 0 v34 M0 17 h70" stroke="#4a7fb0" stroke-width="2"/></g>${leo(410, 292, 0.95, true)}`,
  // A shield and a padlocked door
  seguridad: () => `<rect width="480" height="300" fill="url(#wall)"/><rect y="236" width="480" height="64" fill="#c9b08a"/>
<g transform="translate(240 150)"><path d="M0-100 L76-72 V-10 Q76 50 0 86 Q-76 50-76-10 V-72z" fill="${NAVY}"/><path d="M0-80 L58-58 V-12 Q58 36 0 64 Q-58 36-58-12 V-58z" fill="#2b5aa0"/><path d="M-26 0 l18 18 l36-40" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>${leo(90, 292, 1)}${leo(400, 292, 0.8, true)}`,
  // A light bulb and a guitar: ideas, inventions, music
  ideas: () => `<rect width="480" height="300" fill="url(#wall)"/><rect y="236" width="480" height="64" fill="#d8c6a2"/>
<g transform="translate(150 120)"><circle r="54" fill="#fff3b8"/><circle r="40" fill="#ffe08a"/><rect x="-16" y="38" width="32" height="26" rx="4" fill="#9aa3a8"/><path d="M-10 0 q10 20 20 0" stroke="#a87b2a" stroke-width="4" fill="none"/>${[0, 45, 90, 135, 180].map((a) => `<path d="M0-70 v-16" stroke="${GOLD}" stroke-width="5" stroke-linecap="round" transform="rotate(${a - 90})"/>`).join('')}</g>
<g transform="translate(330 240) rotate(-25)"><ellipse cx="0" cy="-30" rx="34" ry="40" fill="#b5652f"/><ellipse cx="0" cy="-80" rx="26" ry="30" fill="#b5652f"/><circle cx="0" cy="-46" r="12" fill="#3a1a0b"/><rect x="-5" y="-200" width="10" height="120" fill="#6b3219"/></g>${leo(70, 292, 0.9)}`,
  // A public office: a building with columns and papers (no seal)
  gobierno: () => `${sky()}${cloud(80, 46)}<rect y="236" width="480" height="64" fill="#c9b08a"/><g transform="translate(110 90)"><path d="M-10 40 L130 0 L270 40z" fill="#f3ead6"/><rect x="0" y="40" width="260" height="106" fill="#fdf9ee"/>${[20, 70, 120, 170, 220].map((x) => `<rect x="${x}" y="48" width="20" height="96" fill="#efe5d3"/>`).join('')}<rect x="-10" y="142" width="280" height="10" fill="#d9c8a6"/><rect x="110" y="96" width="40" height="50" fill="#4a7fb0"/></g>
${paper(30, 150, 56, 74, -8, 4)}${leo(430, 292, 0.85, true)}`,
  // A shopping basket and a receipt
  consumo: () => `<rect width="480" height="300" fill="url(#wall)"/><rect y="226" width="480" height="74" fill="#c9b08a"/>
<g transform="translate(150 150)"><path d="M-70 0 h140 l-18 76 h-104z" fill="#b5652f"/><path d="M-60 12 h120 M-56 34 h112 M-52 56 h104" stroke="#8a4a22" stroke-width="4"/><path d="M-40 0 Q0-70 40 0" stroke="#8a4a22" stroke-width="7" fill="none"/>
<circle cx="-30" cy="-8" r="14" fill="${RED}"/><ellipse cx="6" cy="-12" rx="10" ry="18" fill="#e3c34d" transform="rotate(30)"/><rect x="18" y="-24" width="20" height="26" rx="3" fill="#4a7fb0"/></g>
<g transform="translate(300 80) rotate(4)"><path d="M0 0 h80 v130 l-10-6 -10 6 -10-6 -10 6 -10-6 -10 6 -10-6 -10 6z" fill="#fffdf6" stroke="#d8ccb4"/>${[16, 30, 44, 58, 72, 92].map((y) => `<rect x="10" y="${y}" width="${y === 92 ? 60 : 50}" height="4" fill="${y === 92 ? NAVY : '#c9bea8'}"/>`).join('')}</g>${leo(420, 292, 0.85, true)}`,
};

fs.mkdirSync(OUT, { recursive: true });
for (const [name, draw] of Object.entries(SCENES)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300" width="480" height="300" role="img" aria-label="">${DEFS}${draw()}</svg>\n`;
  fs.writeFileSync(path.join(OUT, `${name}.svg`), svg);
}
console.log(`${Object.keys(SCENES).length} drawings in public/img/leyes/`);
module.exports = { names: Object.keys(SCENES) };
