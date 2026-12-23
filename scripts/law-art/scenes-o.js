// Scenes, one per law id: [time of day, () => svg body]. See kit.js for the pieces and the light.
'use strict';
const k = require('./kit');
const { n1, shade, lg, rg, cyl, vgrad, f, shadow } = k;

const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;

// A standing fan, its round guard, blades and a white pedestal
function standFan(x, y, s = 1) {
  let g = shadow(0, 2, 20, 3, 0.35);
  g += `<path d="M-18 0Q0-6 18 0" stroke="${cyl('#e8e6e0', 0.3)}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  g += `<rect x="-2.5" y="-96" width="5" height="96" fill="${cyl('#d8d6d0', 0.35)}"/>`;
  g += `<ellipse cx="0" cy="-118" rx="26" ry="26" fill="${rg([[0, '#dfe8ee', 0.25], [1, '#9aa8b0', 0.35]])}"/>`;
  for (let i = 0; i < 3; i++) g += `<ellipse cx="0" cy="-131" rx="7" ry="12" fill="#7ab0c8" opacity=".85" transform="rotate(${i * 120 + 20} 0 -118)"/>`;
  for (let i = 0; i < 12; i++) g += `<path d="M0-118L${n1(26 * Math.cos(i * 0.52))} ${n1(-118 + 26 * Math.sin(i * 0.52))}" stroke="#c9ced2" stroke-width=".7"/>`;
  g += `<circle cx="0" cy="-118" r="26" fill="none" stroke="#e8eaec" stroke-width="2"/><circle cx="0" cy="-118" r="5" fill="${k.ball('#e8e6e0')}"/>`;
  g += `<rect x="-7" y="-102" width="14" height="10" rx="3" fill="${vgrad('#e8e6e0')}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
// A soft curtain hanging from a rod, gathered in folds
function curtain(x, y, w, h, c = '#e6b8c0') {
  let s = `<path d="M${x - 6} ${y}H${x + w + 6}" stroke="${cyl('#b89a6a', 0.3)}" stroke-width="4" stroke-linecap="round"/>`;
  const folds = Math.round(w / 12);
  let d = `M${x} ${y + 2}`;
  for (let i = 0; i <= folds; i++) d += `L${n1(x + (i * w) / folds)} ${y + 2}`;
  s += f(`<path d="M${x} ${y + 2}H${x + w}L${x + w + 4} ${y + h}H${x - 4}z" fill="${vgrad(c, 0.1, -0.1)}"/>`, 'grit');
  for (let i = 0; i < folds; i++) s += `<rect x="${n1(x + (i * w) / folds)}" y="${y + 2}" width="${n1(w / folds)}" height="${h - 2}" fill="${lg([[0, '#000', 0.14], [0.5, '#fff', 0.12], [1, '#000', 0.1]], 0, 0, 1, 0)}"/>`;
  return s;
}
// A folded baby blanket and a little pillow
const blanket = (x, y, c = '#bcd8ec') => f(`<rect x="${x}" y="${y - 10}" width="46" height="10" rx="3" fill="${vgrad(c, 0.15, -0.15)}"/><rect x="${x + 3}" y="${y - 18}" width="40" height="9" rx="3" fill="${vgrad(shade(c, 0.12), 0.15, -0.15)}"/>`, 'grit')
  + `<path d="M${x + 6} ${y - 13}h34M${x + 4} ${y - 5}h38" stroke="#fff" stroke-width=".8" stroke-dasharray="2 2" opacity=".7"/>`;
const glass = (x, y) => `<path d="M${x - 5} ${y - 16}L${x - 4} ${y}H${x + 4}L${x + 5} ${y - 16}z" fill="${lg([[0, '#cfe6f2', 0.5], [1, '#9ac4dc', 0.7]], 0, 0, 1, 0)}" stroke="#e8f4fa" stroke-width=".6"/><path d="M${x - 4.6} ${y - 10}H${x + 4.6}" stroke="#7ab0d0" stroke-width=".8"/>`;

// A telecom tower on a hill: a lattice mast with dishes and a red light
function mast(x, y, h = 120) {
  let s = `<path d="M${x - 9} ${y}L${x} ${y - h}L${x + 9} ${y}" stroke="#8a9298" stroke-width="1.4" fill="none"/>`;
  for (let i = 0; i < 10; i++) { const t = i / 10, t2 = (i + 1) / 10, w1 = 9 * (1 - t), w2 = 9 * (1 - t2), y1 = y - h * t, y2 = y - h * t2; s += `<path d="M${n1(x - w1)} ${n1(y1)}L${n1(x + w2)} ${n1(y2)}M${n1(x + w1)} ${n1(y1)}L${n1(x - w2)} ${n1(y2)}" stroke="#7a8288" stroke-width=".6"/>`; }
  s += `<ellipse cx="${x - 5}" cy="${y - h * 0.62}" rx="3" ry="5" fill="#d8dcde"/><ellipse cx="${x + 5}" cy="${y - h * 0.5}" rx="3" ry="5" fill="#c8ccce"/>`;
  s += `<circle cx="${x}" cy="${y - h - 2}" r="2.4" fill="#ff4a3a"/><circle cx="${x}" cy="${y - h - 2}" r="7" fill="#ff4a3a" opacity=".25"/>`;
  return s;
}
// A sealed letter tied with string, a wax seal
const sealedLetter = (x, y, rot = -6) => `<g transform="translate(${x} ${y}) rotate(${rot})">${shadow(0, 2, 34, 4, 0.35)}${f(`<rect x="-32" y="-22" width="64" height="40" fill="${vgrad('#efe2bf', 0.06, -0.1)}"/>`, 'paper')}<path d="M-32-22L0 2L32-22" stroke="#c9b48a" stroke-width="1" fill="none"/><path d="M-32-2H32M6-22V18" stroke="#9a6a3a" stroke-width="1.6"/><circle cx="6" cy="-2" r="6" fill="${k.ball('#a8201a')}"/></g>`;

// A big aluminium caldero on a wooden table, steam rising
const caldero = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 1, 30, 3, 0.4)}<path d="M-28-26Q-28 0 0 0Q28 0 28-26z" fill="${cyl('#b9c0c4', 0.45)}"/><ellipse cx="0" cy="-26" rx="28" ry="6" fill="#8a9296"/><ellipse cx="0" cy="-25" rx="24" ry="4.4" fill="${lg([[0, '#f4f0e6'], [1, '#e6dcc4']])}"/><path d="M-30-22h-6M30-22h6" stroke="#7a8286" stroke-width="3" stroke-linecap="round"/>${[-10, 2, 12].map((dx, i) => `<path d="M${dx}-34q-6-10 0-18q6-8 0-16" stroke="#fff" stroke-width="3" fill="none" opacity="${0.35 - i * 0.07}" filter="url(#b2)"/>`).join('')}</g>`;
// A bunch of green plantains hanging
const plantainBunch = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-30V0" stroke="#5a4a2a" stroke-width="2"/>${Array.from({ length: 12 }, (_, i) => { const a = (i % 4) * 0.5 - 0.75, r = Math.floor(i / 4); return `<path d="M0 ${-6 + r * 8}q${n1(18 * Math.sin(a))} 4 ${n1(22 * Math.sin(a))} ${n1(-10 + r * 2)}" stroke="${['#7a9a2a', '#8fa83a', '#6a8a22'][i % 3]}" stroke-width="5" fill="none" stroke-linecap="round"/>`; }).join('')}</g>`;

module.exports = {
  // Ley 8-95 de Lactancia Materna: the breastfeeding room of a factory: a rocking chair with a cushion by a louvred
  // window onto royal palms, a curtain for privacy, a standing fan, a side table with a folded baby blanket, a glass of
  // water and little shoes, a cot, the wall clock that keeps the three breaks and the SALA DE LACTANCIA sign
  'ley-8-95-lactancia-materna': ['morning', () => k.room({ wall: '#f2dfd6', floorY: 226, floor: 'tile', floorCol: '#d9d2c6', wainscot: '#d7b8b0' })
    + k.wallWindow(196, 52, 112, 92, k.cordillera(70, '#5a8a44') + k.ground(128, 'grass') + k.palma(226, 150, 0.5) + k.palma(282, 156, 0.4) + k.shrubs(196, 308, 140, 10), '#f4efe6', '#4a9a9a')
    + curtain(336, 34, 112, 186, '#e7b9c2')
    + k.signBoard(40, 34, 128, 26, 'SALA DE LACTANCIA', { posts: false, bg: '#fbf6ee', fg: '#a8325a', size: 10.5 })
    + k.clock(102, 98, 17, [12, 4])
    + standFan(56, 262, 0.95)
    + k.crib(400, 262, 0.62) + blanket(378, 252, '#f4cfd6')
    + k.mecedora(256, 260, 1.45)
    + `<path d="M234 222q20-8 40 0l-2 9h-36z" fill="${vgrad('#e88aa0', 0.2, -0.2)}"/>`
    + k.table(130, 226, 70, { depth: 12, col: '#8a5a3a' }) + blanket(140, 218, '#bcd8ec') + glass(188, 218) + k.babyShoes(150, 222, 0.9)
    + k.owl(285, 150, 0.4, true)],

  // Ley 589-16 de Soberanía y Seguridad Alimentaria: a barrio comedor económico at midday under a zinc-roofed enramada:
  // two steaming calderos on a long table, crates of mangoes, avocados, tomatoes and plantains, rice sacks, a plantain
  // bunch hanging from a beam, a conuco with plantain plants and the Cordillera behind, Leo on a crate
  'ley-589-16-seguridad-alimentaria': ['noon', () => k.sky() + k.cloud(90, 46, 110, 28) + k.cloud(370, 36, 90, 24) + k.cordillera(150)
    + k.ground(176, 'grass') + k.plantain(34, 196, 0.8) + k.plantain(80, 190, 0.6) + k.plantain(440, 194, 0.75) + k.palma(400, 186, 0.55)
    + k.building({ x: 300, y: 200, w: 120, h: 60, paint: '#f2c46a', roof: 'zinc', win: 'persiana', winCol: '#2a7a6a', door: 'wood' })
    + k.ground(222, 'concrete')
    + [120, 360].map((x) => `<rect x="${x - 3}" y="92" width="6" height="${236 - 92}" fill="${vgrad('#7a5a3a')}"/>`).join('')
    + f(`<path d="M96 96L240 78L384 96L376 106H104z" fill="${lg([[0, '#b4bcc2'], [1, '#7d878e']])}"/>`, 'rust', 'grit')
    + rect(104, 106, 272, 5, '#000', 'opacity=".25" filter="url(#b3)"')
    + plantainBunch(330, 112, 0.9)
    + k.signBoard(148, 112, 144, 22, 'COMEDOR ECONÓMICO', { posts: false, bg: '#f6f0e2', fg: '#2a6a3a', size: 10 })
    + k.table(110, 230, 260, { depth: 14, col: '#7a4a2a' }) + caldero(176, 222, 1) + caldero(256, 222, 0.9)
    + k.cup(214, 222, 0.8) + k.cup(300, 222, 0.8) + k.cup(320, 222, 0.8)
    + k.sack(52, 290, 1.1, '#d8ccae', 'ARROZ') + k.sack(92, 292, 1, '#cdbf9e', 'ARROZ')
    + k.crate(150, 292, 56, 'mango') + k.crate(214, 294, 56, 'aguacate') + k.crate(278, 292, 56, 'tomate') + k.crate(342, 294, 64, 'platano')
    + k.owl(430, 270, 0.42, true)],
};
