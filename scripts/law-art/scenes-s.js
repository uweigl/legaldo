// Scenes, one per law id: [time of day, () => svg body]. See kit.js for the pieces and the light.
'use strict';
const k = require('./kit');
const { n1, shade, lg, rg, cyl, vgrad, f, shadow } = k;

const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
const label = (x, y, s, size, fill, extra = '') => `<text x="${x}" y="${y}" font-family="DejaVu Sans, Arial" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="middle"${extra ? ' ' + extra : ''}>${s}</text>`;

// The school circular: a letterhead with the title and a bar chart of the fee climbing, the new sum circled in red
function circular(x, y, rot, s = 1) {
  let g = `<rect x="3" y="4" width="104" height="138" fill="#000" opacity=".3" filter="url(#b3)"/>` + f(`<rect width="104" height="138" fill="${lg([[0, '#fffdf6'], [1, '#ece6d6']], 0, 0, 1, 1)}"/>`, 'paper');
  g += `<path d="M14 12l8-5 8 5v8h-16z" fill="#1f4a7a"/>` + label(66, 18, 'CIRCULAR', 9, '#1f3a5a');
  g += `<path d="M10 26H94" stroke="#1f4a7a" stroke-width="1"/>` + label(52, 39, 'Nueva tarifa', 8.5, '#3a3a3a');
  for (let i = 0; i < 3; i++) g += rect(12, 46 + i * 5, i === 2 ? 48 : 78, 1.6, '#6a6a6a', 'opacity=".6"');
  [18, 26, 38].forEach((h, i) => { g += rect(20 + i * 24, 106 - h, 15, h, vgrad(['#7aa8c8', '#4a86b0', '#c8402a'][i], 0.12, -0.15)); });
  g += `<path d="M14 106H92" stroke="#3a3a3a" stroke-width="1"/><path d="M20 78L44 70L74 56" stroke="#c8141e" stroke-width="2.4" fill="none"/><path d="M70 52l9 1.4-5 7.4z" fill="#c8141e"/>`;
  g += label(52, 124, 'RD$', 12, '#2a2a2a') + `<ellipse cx="52" cy="120" rx="24" ry="10" fill="none" stroke="#c8141e" stroke-width="1.8" transform="rotate(-4 52 120)"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${g}</g>`;
}
// A child's school shirt on a hanger, in the light blue of the uniform
const shirt = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-14q5-6 0-9q-5 0-4 4" stroke="#8a8e92" stroke-width="1.6" fill="none"/><path d="M0-14L-24 0H24z" stroke="#7a5a3a" stroke-width="2" fill="none"/>${f(`<path d="M-9-7L-27 3L-37 28L-25 33L-20 22V74H20V22L25 33L37 28L27 3L9-7Q0 3-9-7z" fill="${lg([[0, '#8ab8dc'], [0.5, '#b8d8ee'], [1, '#7aa8cc']], 0, 0, 1, 0)}"/>`, 'grit')}<path d="M-9-7L-2 7L0 2L2 7L9-7" fill="#d6e8f4" stroke="#6a98bc" stroke-width=".8"/><path d="M0 4V74" stroke="#6a98bc" stroke-width="1"/><rect x="7" y="20" width="10" height="11" fill="none" stroke="#6a98bc" stroke-width="1"/>${[14, 28, 42, 56].map((yy) => `<circle cx="0" cy="${yy}" r="1.2" fill="#fff"/>`).join('')}</g>`;

// A small painted chair for a toddler
const tinyChair = (x, y, s, c, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${shadow(0, 1, 14, 2.5, 0.35)}<path d="M-9 0V-15M9 0V-15M-6-3V-15M6-3V-15" stroke="${shade(c, -0.25)}" stroke-width="2.4"/>${f(`<path d="M-11-17h22v4h-22z" fill="${vgrad(c, 0.15, -0.15)}"/><path d="M-10-17V-37Q-10-40-7-40H-4V-17z" fill="${vgrad(c, 0.12, -0.2)}"/>`, 'grit')}</g>`;
// Letter blocks of painted wood, stacked
const toyBlock = (x, y, w, c, ch) => `<g transform="translate(${x} ${y})">${shadow(w / 2, 1, w / 2 + 3, 2, 0.35)}<path d="M0 ${-w}l${w * 0.28} ${-w * 0.22}h${w}l${-w * 0.28} ${w * 0.22}z" fill="${shade(c, 0.35)}"/><path d="M${w} ${-w}l${w * 0.28} ${-w * 0.22}v${w}l${-w * 0.28} ${w * 0.22}z" fill="${shade(c, -0.3)}"/>${f(`<rect y="${-w}" width="${w}" height="${w}" fill="${vgrad(c, 0.1, -0.1)}"/>`, 'wood')}<rect x="${w * 0.12}" y="${-w * 0.88}" width="${w * 0.76}" height="${w * 0.76}" fill="#fbf4e2"/>${label(w / 2, -w * 0.24, ch, w * 0.62, shade(c, -0.15))}</g>`;
// The row of low lockers with a little bag hung in each
function cubbies(x, y, n, w = 34, h = 62) {
  let s = shadow(x + (n * w) / 2, y, (n * w) / 2 + 8, 4, 0.35) + f(`<rect x="${x - 4}" y="${y - h - 4}" width="${n * w + 8}" height="${h + 4}" fill="${vgrad('#c99a62', 0.05, -0.18)}"/>`, 'wood');
  const pal = ['#e0503a', '#3a86b8', '#4a9a4a', '#e8b030', '#8a5aa8'];
  for (let i = 0; i < n; i++) { const cx = x + i * w; s += rect(cx + 2, y - h, w - 4, h - 4, lg([[0, '#4a3220'], [1, '#7a5636']])) + k.backpack(cx + w / 2, y - 6, 0.46, pal[i % 5]) + `<circle cx="${cx + w / 2}" cy="${y - h + 7}" r="3.4" fill="${pal[(i + 2) % 5]}"/>`; }
  return s;
}
// The growth chart on the wall: a painted palm trunk with its centimetres
function growthPalm(x, y, h) {
  let s = `<path d="M${x - 5} ${y}Q${x - 2} ${y - h / 2} ${x - 4} ${y - h}h8Q${x + 6} ${y - h / 2} ${x + 7} ${y}z" fill="${cyl('#b88a52', 0.25)}"/>`;
  for (let i = 1; i < 9; i++) s += `<path d="M${x - 4} ${n1(y - i * (h / 9))}h${i % 2 ? 6 : 10}" stroke="#5a3a1a" stroke-width="1"/>`;
  for (const [dx, dy] of [[-30, -4], [-24, -20], [-6, -28], [16, -26], [30, -12], [30, 4], [-28, 12]]) s += `<path d="M${x} ${y - h}Q${x + dx * 0.5} ${y - h + dy - 8} ${x + dx} ${y - h + dy + 8}Q${x + dx * 0.4} ${y - h + dy + 2} ${x} ${y - h}z" fill="${shade('#4a9a4a', dy / 90)}"/>`;
  return s;
}

// A bench saw: cast table on an iron stand, the blade under its clear guard, and the red stop button
const benchSaw = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 2, 74, 7, 0.4)}<path d="M-56-48L-64 0M56-48L64 0M-30-48L-34 0M30-48L34 0" stroke="${cyl('#3a5a4a', 0.4)}" stroke-width="6"/><path d="M-60-14h120" stroke="#2a4236" stroke-width="4"/>${f(`<rect x="-40" y="-50" width="80" height="30" rx="3" fill="${vgrad('#4a7a62', 0.15, -0.25)}"/>`, 'grit')}<circle cx="-24" cy="-35" r="6.5" fill="${k.ball('#d02a1e')}"/><circle cx="-8" cy="-35" r="4" fill="${k.ball('#3a9a4a')}"/><circle cx="20" cy="-35" r="9" fill="none" stroke="#1e2e26" stroke-width="3"/><path d="M20-44v18M11-35h18" stroke="#1e2e26" stroke-width="2"/><path d="M-20-58A22 22 0 0 1 24-58z" fill="${lg([[0, '#f2f4f4'], [0.5, '#a8b0b2'], [1, '#d8dcdc']], 0, 0, 1, 1)}"/>${Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1 + (i + 0.5) / 11), cx = 2 + 22 * Math.cos(a), cy = -58 + 22 * Math.sin(a); return `<path d="M${n1(cx - 2)} ${n1(cy)}L${n1(cx + 2 * Math.cos(a) + 1)} ${n1(cy + 3.4 * Math.sin(a))}L${n1(cx + 2)} ${n1(cy + 1)}z" fill="#8a9294"/>`; }).join('')}<path d="M-28-60Q-26-88 4-88Q34-86 36-60z" fill="#f0c020" opacity=".55" stroke="#c8941a" stroke-width="1.6"/><path d="M36-74h16v16" stroke="#8a9094" stroke-width="3" fill="none"/>${f(`<rect x="-76" y="-60" width="152" height="8" rx="1.5" fill="${lg([[0, '#dfe3e2'], [1, '#8e9696']])}"/>`, 'grit')}<path d="M-76-60h152" stroke="#fff" stroke-width=".8" opacity=".7"/></g>`;
// The white first-aid box with its green cross on the wall
const firstAid = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(27, 45, 26, 4, 0.25)}${f(`<rect width="54" height="42" rx="3" fill="${vgrad('#f6f4ee', 0, -0.12)}"/>`, 'paper')}<path d="M0 2h54" stroke="#fff"/><path d="M22 9h10v8h8v10h-8v8h-10v-8h-8v-10h8z" fill="#2a8a4a"/><rect x="48" y="17" width="3" height="9" rx="1" fill="#8a8e90"/></g>`;

module.exports = {
  // Ley 86-00 de Tarifas de Colegios Privados: the kitchen table the night the circular arrived: the letter with the fee
  // climbing, circled in red, the calculator, the counted notes and coins, the backpack and notebooks, the uniform shirt
  // on its hanger, and out of the window the colegio with its fence and royal palms
  'ley-86-00-tarifas-de-colegios-privados': ['golden', () => k.room({ wall: '#e9d3a4', floorY: 300, floor: 'tile' })
    + k.wallWindow(158, 26, 176, 104, k.sky() + k.cordillera(84, '#5a8a44') + k.ground(100, 'grass')
      + k.building({ x: 186, y: 118, w: 122, h: 44, paint: '#f2e6c8', trim: '#b8402a', roof: 'flat', floors: 2, win: 'persiana', winCol: '#2a6a9a', nwin: 5 })
      + rect(208, 62, 78, 12, '#1f4a7a') + label(247, 71.6, 'COLEGIO', 9, '#fff') + k.verja(158, 334, 128, 14) + k.palma(176, 126, 0.5) + k.palma(322, 126, 0.46), '#f4efe6', '#2a7a8a')
    + shirt(58, 50, 1.12)
    + f(`<rect y="196" width="480" height="104" fill="${lg([[0, '#a06a3c'], [1, '#6a3e20']])}"/>`, 'wood', 'mt') + rect(0, 194, 480, 3, '#3a2010', 'opacity=".6"')
    + k.backpack(410, 236, 1.5, '#1f3a7a')
    + k.notebook(296, 214, 46, 58, -14, '#2a6a4a') + k.pencil(306, 284, 52, -8)
    + circular(150, 136, -7, 1.12)
    + k.calculator(82, 206, 1.15) + k.notes(24, 262, 4, -14) + k.coins(66, 288, 5, 9) + k.coins(92, 292, 3, 9)
    + k.owl(356, 288, 0.46, true)],

  // Ley 342-22 de Primera Infancia: a CAIPI room before the children come in: the low round table with painted chairs
  // and lunch bowls, letter blocks on a foam rug, the lockers with little bags, the growth chart painted as a palm, and
  // the yard with its slide through the window
  'ley-342-22-primera-infancia': ['morning', () => k.room({ wall: '#f4e6b8', floorY: 208, floor: 'tile', floorCol: '#dcd2c0', wainscot: '#8ec4c0' })
    + k.wallWindow(176, 34, 134, 88, k.cordillera(62, '#5a8a44') + k.ground(96, 'grass') + k.palma(196, 116, 0.44) + k.slide(258, 122, 0.62) + k.shrubs(176, 310, 122, 7), '#fbf6ea', '#e0803a')
    + k.signBoard(190, 6, 106, 18, 'SALA CAIPI', { posts: false, bg: '#fbf6ea', fg: '#c8502a', size: 10 })
    + growthPalm(144, 204, 118) + cubbies(322, 208, 4, 36, 66)
    + k.crib(66, 214, 0.82) + `<path d="M66 34v28" stroke="#8a8e92" stroke-width="1"/><path d="M40 62Q66 50 92 62" stroke="#c99a62" stroke-width="2.4" fill="none"/>` + [[40, 62, '#e0503a'], [57, 56, '#e8b030'], [75, 56, '#3a86b8'], [92, 62, '#4a9a4a']].map(([x, y, c]) => `<path d="M${x} ${y}v18" stroke="#8a8e92" stroke-width=".8"/><circle cx="${x}" cy="${y + 23}" r="6" fill="${k.ball(c)}"/>`).join('')
    // the rug of foam squares
    + Array.from({ length: 5 }, (_, i) => `<path d="M${20 + i * 34} 250h34l-8 40h-38z" fill="${['#e0705a', '#5aa0c8', '#e8c050', '#6ab070', '#a07ab8'][i]}"/>`).join('') + rect(10, 248, 190, 44, 'none')
    + toyBlock(46, 282, 24, '#e0503a', 'A') + toyBlock(76, 286, 24, '#3a86b8', 'B') + toyBlock(60, 257, 24, '#e8a020', 'C') + k.basketball(136, 276, 9)
    // the low table
    + tinyChair(262, 232, 1.05, '#e8b030') + tinyChair(392, 232, 1.05, '#4a9a4a', true)
    + shadow(326, 286, 76, 7, 0.35) + `<path d="M278 246L270 286M374 246L382 286M326 250V290" stroke="${cyl('#b8844a', 0.3)}" stroke-width="6"/>` + f(`<ellipse cx="326" cy="246" rx="74" ry="17" fill="#8a5a30"/><ellipse cx="326" cy="241" rx="74" ry="17" fill="${lg([[0, '#e2b67a'], [1, '#c8925a']], 0, 0, 1, 1)}"/>`, 'wood')
    + [[290, 240, '#e0503a'], [326, 248, '#3a86b8'], [362, 240, '#4a9a4a']].map(([x, y, c]) => `<ellipse cx="${x}" cy="${y + 2}" rx="13" ry="3.4" fill="#000" opacity=".25"/><path d="M${x - 12} ${y - 8}Q${x - 9} ${y + 2} ${x} ${y + 2}Q${x + 9} ${y + 2} ${x + 12} ${y - 8}z" fill="${cyl(c, 0.3)}"/><ellipse cx="${x}" cy="${y - 8}" rx="12" ry="3" fill="#f6ecd0"/><circle cx="${x - 3}" cy="${y - 9}" r="2" fill="#e8a020"/><circle cx="${x + 3}" cy="${y - 8}" r="2" fill="#c8402a"/>`).join('')
    + tinyChair(250, 288, 1.2, '#3a86b8') + tinyChair(408, 288, 1.2, '#e0503a', true)
    + k.owl(446, 134, 0.42, true)],

  // Ley 397-19 (IDOPPRIL): a cabinet workshop where nobody gets hurt today: the bench saw with its guard on, the hard
  // hats and gloves on their pegs, the first-aid box, the accident report on the desk with crutches beside it, and the
  // road to work through the open door
  'ley-397-19-riesgos-laborales-idoppril': ['afternoon', () => k.room({ wall: '#d8cfae', floorY: 204, floor: 'cement', wainscot: '#6a8a94' })
    + k.wallWindow(20, 40, 116, 92, k.cordillera(56, '#5a8240') + k.ground(80, 'grass') + k.road(96, 30, true) + k.palma(40, 100, 0.4) + k.moto(92, 122, 0.52, '#b8281a'), '#efe6d2', '#3a7a6a')
    + k.signBoard(150, 22, 144, 24, 'SEGURIDAD PRIMERO', { posts: false, bg: '#f0c020', fg: '#1a1a1a', size: 10.5 })
    // pegboard with the gear
    + f(`<rect x="160" y="58" width="124" height="72" rx="2" fill="${vgrad('#b98a55', 0.05, -0.15)}"/>`, 'wood') + [178, 222, 264].map(x => `<circle cx="${x}" cy="68" r="2.2" fill="#4a4e50"/>`).join('')
    + k.hardhat(182, 92, 0.72, '#f0c020') + k.hardhat(224, 92, 0.72, '#f2f0ea') + `<path d="M252 70Q264 60 276 70" stroke="#2a2e30" stroke-width="3" fill="none"/><rect x="247" y="69" width="9" height="15" rx="4" fill="#d02a1e"/><rect x="272" y="69" width="9" height="15" rx="4" fill="#d02a1e"/>`
    + [[186, 104], [208, 104]].map(([x, y]) => `<path d="M${x} ${y}h12v8l5-3 2 3-7 7v6h-12z" fill="${vgrad('#c87a2a', 0.1, -0.2)}"/><rect x="${x - 1}" y="${y + 17}" width="14" height="5" rx="1" fill="#7a4212"/>`).join('') + `<rect x="238" y="104" width="38" height="13" rx="6" fill="#cfe4ea" opacity=".85" stroke="#2a3a40" stroke-width="1.6"/><path d="M257 105v11" stroke="#2a3a40" stroke-width="1.4"/>`
    + firstAid(312, 56, 1.1)
    + benchSaw(132, 262, 1.18) + f(`<path d="M58 184l92-5 4 6-92 6z" fill="${lg([[0, '#c98a4a'], [1, '#e2b070']], 0, 0, 1, 0)}"/>`, 'wood')
    + Array.from({ length: 70 }, () => `<ellipse cx="${n1(k.R(60, 220))}" cy="${n1(k.R(262, 280))}" rx="${n1(k.R(1, 3))}" ry=".9" fill="${k.pick(['#d9b070', '#c2924e', '#e8cc96'])}"/>`).join('')
    // the desk with the report, and the crutches leaning on it
    + k.table(262, 226, 190, { depth: 18, col: '#8a5a34' }) + k.paper(286, 158, 62, 72, -4, { lines: 7, title: true, sig: true }) + label(317, 176, 'ACCIDENTE', 7, '#b8281a', 'transform="rotate(-4 317 176)"') + k.pen(356, 224, 30, -16)
    + k.phone(376, 172, 28, 52, `<rect width="28" height="52" fill="#e8e0d0"/><rect x="4" y="8" width="16" height="9" rx="2.5" fill="#fff"/><rect x="8" y="21" width="17" height="13" rx="2.5" fill="#bfe6b0"/><rect x="4" y="38" width="13" height="7" rx="2.5" fill="#fff"/>`, 5)
    + [[424, 118, 416, 286], [446, 118, 462, 286]].map(([a, b, c, d]) => `<path d="M${a - 5} ${b + 8}L${c} ${d}M${a + 5} ${b + 8}L${c} ${d}" stroke="${cyl('#b98448', 0.3)}" stroke-width="4"/><path d="M${a - 10} ${b + 6}q10-8 20 0v4h-20z" fill="#3a4a54"/><path d="M${a - 5} ${b + 66}h11" stroke="#3a4a54" stroke-width="5"/><ellipse cx="${c}" cy="${d}" rx="4" ry="2.4" fill="#222"/>`).join('')
    + k.owl(424, 78, 0.42, true) + f(`<rect x="396" y="78" width="60" height="5" fill="${vgrad('#8a5a34', 0.1, -0.2)}"/>`, 'wood')],
};
