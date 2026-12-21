// Scenes, one per law id: [time of day, () => svg body]. See kit.js for the pieces and the light.
// Batch I: work done and not paid (Ley 3143), the construction workers' fund (Ley 6-86) and new businesses (Ley 688-16).
'use strict';
const k = require('./kit');

const { R, n1, shade, lg, cyl, vgrad, f, shadow } = k;

// ---- Small pieces the kit lacks
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
const label = (x, y, s, size, fill, extra = '') => `<text x="${x}" y="${y}" font-family="DejaVu Sans, Arial" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="middle"${extra ? ' ' + extra : ''}>${s}</text>`;
const hand = (x, y, s, size, fill, rot = 0) => `<text x="${x}" y="${y}" font-family="DejaVu Serif, Georgia, serif" font-style="italic" font-size="${size}" fill="${fill}" transform="rotate(${rot} ${x} ${y})">${s}</text>`;
const zoom = (z, cx, cy, svg) => `<g transform="translate(${cx} ${cy}) scale(${z}) translate(${-cx} ${-cy})">${svg}</g>`;

// A mason's trowel (cuchara) lying flat: the steel blade, its neck and a wooden handle
const trowel = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${shadow(4, 3, 26, 3, 0.4)}`
  + `<path d="M-26 0L4-9L8 0L4 9z" fill="${lg([[0, '#9aa2a8'], [0.5, '#e2e6e8'], [1, '#7a8288']], 0, 0, 0, 1)}"/><path d="M-26 0L8 0" stroke="#6a7278" stroke-width=".5"/>`
  + `<path d="M8 0q4-6 8-6h4" stroke="#5a5e62" stroke-width="2" fill="none"/><rect x="20" y="-9" width="22" height="6" rx="3" fill="${cyl('#8a5a2e', 0.4)}"/></g>`;
// A spirit level: an aluminium bar with a yellow bubble window
const level = (x, y, w = 90, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">${shadow(w / 2, 4, w / 2, 2.5, 0.4)}`
  + `<rect width="${w}" height="8" rx="1" fill="${lg([[0, '#e8c030'], [1, '#b8901a']])}"/><rect y="6" width="${w}" height="2" fill="#8a6a10"/>`
  + `<rect x="${w / 2 - 9}" y="1.5" width="18" height="5" rx="2.5" fill="#c8f0a0"/><ellipse cx="${w / 2 + 1}" cy="4" rx="3" ry="1.8" fill="#f8fff0"/><path d="M${w / 2 - 4} 1.5v5M${w / 2 + 4} 1.5v5" stroke="#2a2a2a" stroke-width=".5"/></g>`;
// A claw hammer
const hammer = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${shadow(0, 3, 22, 3, 0.4)}`
  + `<rect x="-24" y="-2.5" width="40" height="5" rx="2" fill="${cyl('#a8743a', 0.4)}"/><path d="M16-8h8v16h-8z" fill="${cyl('#3a3c3e', 0.4)}"/><path d="M16-8q-6-4-4-10" stroke="#3a3c3e" stroke-width="3" fill="none"/></g>`;
// A page torn from a notebook, with the hand-written bill of the job and an unpaid stamp
function owedNote(x, y, rot = 0) {
  const w = 96, h = 120;
  let s = `<rect x="3" y="4" width="${w}" height="${h}" fill="#000" opacity=".3" filter="url(#b2)"/>`;
  s += f(`<rect width="${w}" height="${h}" fill="${lg([[0, '#fbf8ee'], [1, '#ece4cc']], 0, 0, 1, 1)}"/>`, 'paper');
  for (let i = 0; i < 9; i++) s += `<path d="M0 ${20 + i * 11}H${w}" stroke="#8fb0d0" stroke-width=".6" opacity=".7"/>`;
  s += `<path d="M14 0V${h}" stroke="#d07070" stroke-width=".8" opacity=".8"/>`;
  s += Array.from({ length: 6 }, (_, i) => `<circle cx="${8 + i * 16}" cy="2" r="2" fill="#d8d0b8"/>`).join('');
  s += hand(18, 17, 'Obra casa', 9.5, '#1f2a5a', -1) + hand(18, 39, 'Varilla', 7.6, '#1f2a5a') + hand(18, 50, 'Blocks', 7.6, '#1f2a5a') + hand(18, 61, 'Mano de obra', 7.6, '#1f2a5a');
  s += hand(70, 39, '6 sem.', 7, '#1f2a5a') + hand(70, 50, '4 hom.', 7, '#1f2a5a');
  s += `<path d="M18 68H${w - 8}" stroke="#1f2a5a" stroke-width=".8"/>` + hand(18, 81, 'Total: RD$', 8.6, '#1f2a5a');
  s += `<g transform="rotate(-14 ${w / 2} ${h - 22})"><rect x="${w / 2 - 42}" y="${h - 33}" width="84" height="20" rx="2" fill="none" stroke="#c0201a" stroke-width="2" opacity=".85"/>`
    + label(w / 2, h - 19, 'NO PAGADO', 9.6, '#c0201a', 'opacity=".85" letter-spacing="1"') + '</g>';
  return `<g transform="translate(${x} ${y}) rotate(${rot})">${s}</g>`;
}
// A board laid on two blocks as a makeshift table, seen from the front
function plank(x, y, w) {
  let s = shadow(x + w / 2, y + 30, w / 2 + 6, 5, 0.4);
  for (const bx of [x + 10, x + w - 46]) s += k.blocks(bx, y + 30, 3, 2);
  s += f(`<path d="M${x + 6} ${y - 14}h${w - 12}l6 14h${-w}z" fill="${lg([[0, '#b8925a'], [1, '#d4ae72']])}"/>`, 'wood');
  s += f(rect(x, y, w, 7, vgrad('#9a7444', 0, -0.3)), 'wood');
  return s;
}

// A glass jar with coins and a few rolled notes inside and a paper label on its front
function jar(x, y, s = 1, text = '1%') {
  let g = shadow(0, 0, 26, 4, 0.45);
  g += `<path d="M-22 0V-58Q-22-66-14-68H14Q22-66 22-58V0z" fill="#d8ecf0" opacity=".28"/>`;
  for (let i = 0; i < 9; i++) g += `<ellipse cx="${n1(R(-12, 12))}" cy="${n1(-4 - i * 3.2)}" rx="9" ry="3" fill="${lg([[0, '#f2d27a'], [1, '#a8802a']], 0, 0, 1, 1)}"/>`;
  g += `<g transform="rotate(-20 0 -38)"><rect x="-14" y="-44" width="26" height="9" rx="4" fill="${cyl('#6a9a5a', 0.3)}"/></g><g transform="rotate(14 4 -46)"><rect x="-8" y="-52" width="24" height="8" rx="4" fill="${cyl('#a86a8a', 0.3)}"/></g>`;
  g += `<path d="M-22 0V-58Q-22-66-14-68H14Q22-66 22-58V0z" fill="none" stroke="#e8f4f6" stroke-width="1.6" opacity=".8"/><path d="M-16-6V-56" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/>`;
  g += `<rect x="-16" y="-74" width="32" height="7" rx="2" fill="${cyl('#8a8e92', 0.4)}"/>`;
  g += f(`<rect x="-15" y="-30" width="30" height="18" fill="#f6f0dc"/>`, 'paper') + label(0, -16.5, text, 11, '#1f3a6a');
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
// A hard hat hanging from a nail on a wall, seen from the side a little, with its strap down
const hangHat = (x, y, s = 1, c = '#f0c020') => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="1.6" fill="#5a5e62"/><path d="M-12 22q12 12 24 0" stroke="#3a3a3a" stroke-width="1.2" fill="none"/>`
  + `<ellipse cx="2" cy="22" rx="18" ry="4" fill="#000" opacity=".25" filter="url(#b2)"/><path d="M-14 18Q-14 0 0 0Q14 0 14 18z" fill="${k.ball(c)}"/><path d="M-18 18h36v3h-36z" fill="${shade(c, -0.18)}"/><path d="M0 0v18" stroke="${shade(c, 0.25)}" stroke-width="2.6"/></g>`;

// A round layer cake on a glass stand: white frosting, pink piping and a few cherries
function cake(x, y, s = 1) {
  let g = shadow(0, 0, 30, 4, 0.4) + `<path d="M-6 0h12l-3-14h-6z" fill="#e8f0f2" opacity=".7"/><ellipse cx="0" cy="-14" rx="30" ry="5" fill="${lg([[0, '#f4fbfc'], [1, '#c8d8dc']])}" opacity=".9"/>`;
  g += `<path d="M-26-16V-44Q0-50 26-44V-16Q0-10-26-16z" fill="${k.cyl('#fbf6f0', 0.25)}"/><ellipse cx="0" cy="-45" rx="26" ry="5.5" fill="${lg([[0, '#fffdfa'], [1, '#efe6dc']])}"/>`;
  g += `<path d="M-26-30Q0-24 26-30" stroke="#e890b0" stroke-width="2.4" fill="none"/>` + Array.from({ length: 9 }, (_, i) => `<circle cx="${-24 + i * 6}" cy="${n1(-45 + Math.sin(i / 8 * Math.PI) * 3)}" r="2.2" fill="#f0a8c0"/>`).join('');
  g += [-12, 0, 12].map((cx) => `<circle cx="${cx}" cy="-50" r="3" fill="${k.ball('#c81a2a')}"/><path d="M${cx} -53q2-5 5-6" stroke="#3a5a1a" stroke-width=".8" fill="none"/>`).join('');
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
// A screen with a sales chart and the first orders ticked off
const scrSales = (w, h) => `<rect width="${w}" height="${h}" fill="#f4f6f8"/><rect width="${w}" height="${h * 0.16}" fill="#2a7a5a"/>`
  + label(w / 2, h * 0.12, 'PEDIDOS', h * 0.1, '#ffffff')
  + [0.3, 0.42, 0.38, 0.55, 0.62, 0.8].map((v, i) => rect(w * (0.08 + i * 0.145), h * (0.92 - v * 0.7), w * 0.1, h * v * 0.7, i === 5 ? '#2a9a5a' : '#8ac0a0')).join('');

module.exports = {
  // Ley 3143, trabajo realizado y no pagado: a two-storey house just finished in a Cibao town at golden hour, the
  // masons' tools left on a board on blocks in front, and on it the hand-written bill of the job stamped NO PAGADO
  'ley-3143-trabajo-realizado-y-no-pagado': ['golden', () => k.sky() + k.cloud(110, 50, 120, 26) + k.cloud(330, 70, 90, 20) + k.cordillera(176, '#4e7a3c')
    + k.ground(206, 'dirt')
    + k.building({ x: 24, y: 214, w: 70, h: 44, paint: '#e9b8a0', roof: 'zinc', win: 'persiana', winCol: '#2a6a7a' })
    + k.palma(120, 214, 0.7)
    + k.building({ x: 214, y: 230, w: 200, h: 120, floors: 2, paint: '#f2e4a8', trim: '#fbf6e6', roof: 'flat', win: 'persiana', winCol: '#2a7a8a', balcony: true, tank: true, peel: false })
    + k.blocks(424, 236, 4, 3) + k.sack(186, 232, 0.8, '#a3a39a', 'CEMENTO') + k.wheelbarrow(448, 262, 0.9)
    + plank(40, 250, 270)
    + shadow(200, 252, 12, 3, 0.4) + f(rect(193, 128, 14, 124, lg([[0, '#7a5a34'], [0.5, '#a07a4a'], [1, '#6a4a2a']], 0, 0, 1, 0)), 'woodv')
    + owedNote(152, 146, -4) + `<circle cx="${200}" cy="${152}" r="2.4" fill="${k.ball('#8a8e92')}"/>`
    + trowel(80, 244, 1.1, 8) + level(226, 232, 80, -3) + hammer(118, 252, 0.8, 160)
    + k.owl(354, 286, 0.46, true)],
  // Ley 6-86, fondo de pensiones de la construcción: the workers' shed on a building site at dusk, hard hats hung on
  // nails on its plank wall, and on the table the jar where the 1 % goes, a stack of coins and a pay envelope; the block
  // walls and the scaffold of the building behind, palms against the evening sky
  'ley-6-86-fondo-trabajadores-de-la-construccion': ['dusk', () => k.sky() + k.cloud(90, 60, 110, 22) + k.cloud(300, 40, 140, 26) + k.cordillera(180, '#3e5a34')
    + k.ground(212, 'dirt') + k.palma(452, 218, 0.62) + k.palma(36, 216, 0.5)
    + (() => { let s = ''; for (let fl = 0; fl < 3; fl++) { const yb = 222 - fl * 40; s += rect(250, yb - 4, 190, 5, vgrad('#a8a49a', 0.1, -0.2)); for (const cx of [252, 316, 380, 432]) s += f(rect(cx, yb - 40, 8, 36, k.cyl('#b0aca2', 0.3)), 'grit'); if (fl < 2) for (const [x0, x1, rows] of [[260, 316, 4], [324, 380, fl ? 2 : 4], [388, 432, fl ? 0 : 3]]) for (let r = 0; r < rows; r++) for (let bx = x0 - (r % 2) * 7; bx < x1; bx += 14) { const a = Math.max(bx, x0), w = Math.min(bx + 13.4, x1) - a; if (w > 1) s += f(rect(a, yb - 4 - (r + 1) * 7.4, w, 6.8, vgrad(shade('#a8a49a', R(-0.06, 0.04)), 0.06, -0.12)), 'grit'); } } return s + k.scaffold(380, 222, 60, 120); })()
    // the shed: plank wall, zinc roof edge, its door
    + f(rect(0, 70, 230, 180, lg([[0, '#8a6a44'], [1, '#6a4e30']], 0, 0, 1, 0)), 'woodv', 'mt') + Array.from({ length: 16 }, (_, i) => `<path d="M${i * 14.6} 70V250" stroke="#2a1a0c" stroke-width="1" opacity=".5"/>`).join('')
    + f(`<path d="M-6 74L240 58L246 70L-6 86z" fill="${lg([[0, '#b4bcc2'], [1, '#6d777e']])}"/>`, 'rust', 'grit') + rect(0, 84, 230, 6, '#000', 'opacity=".3" filter="url(#b2)"')
    + rect(150, 110, 60, 140, lg([[0, '#3a2a1a'], [1, '#1a120a']])) + rect(150, 110, 60, 140, 'none', 'stroke="#5a4028" stroke-width="3"')
    + `<path d="M8 104H140" stroke="#4a3420" stroke-width="3"/>` + [24, 60, 96, 128].map((x, i) => hangHat(x, 104, 1, ['#f0c020', '#f2f2ec', '#e07020', '#2a6ab0'][i])).join('')
    + k.signBoard(20, 150, 112, 26, 'PENSIONES', { posts: false, bg: '#f4efe6', fg: '#1f3a6a', size: 13 })
    + k.table(70, 262, 330, { depth: 30, col: '#6a4226' })
    + jar(200, 250, 1.15) + k.coins(150, 254, 6, 11) + k.coins(126, 256, 3, 10) + k.envelope(262, 226, 54, 30, 6) + k.hardhat(352, 252, 1.1, '#f0c020')
    + k.owl(442, 268, 0.44, true)],
  // Ley 688-16 de Emprendimiento: a home bakery just opened on the galería of a casita in Moca, on a bright morning: a
  // hand-painted BIZCOCHOS sign, a red ribbon still tied across the porch posts, a frosted cake on the table and a laptop
  // with the first orders going up; a flamboyán and a royal palm, the Cordillera behind
  'ley-688-16-emprendimiento': ['morning', () => k.sky() + k.cloud(380, 56, 130, 28) + k.cloud(120, 40, 80, 18) + k.cordillera(172)
    + k.ground(212, 'grass') + k.palma(450, 220, 0.72) + k.flamboyan(40, 228, 0.85)
    + k.building({ x: 96, y: 240, w: 300, h: 120, side: 30, paint: '#9ad0c8', trim: '#fbf6ea', roof: 'zinc', rh: 30, win: 'persiana', winCol: '#e0703a', door: 'wood', doorCol: '#6a3a1e', peel: false })
    // the galería: floor, posts and a ribbon tied across
    + f(`<path d="M86 240H406L420 262H72z" fill="${lg([[0, '#c86a4a'], [1, '#a8502e']])}"/>`, 'grit') + rect(72, 262, 348, 6, vgrad('#8a3a22'))
    + [104, 250, 392].map((x) => rect(x - 3, 126, 6, 114, k.cyl('#f4efe6', 0.3))).join('')
    + `<path d="M104 176Q177 192 250 176" stroke="#c81a2a" stroke-width="3.2" fill="none"/><path d="M250 176q-10 6-14 18M250 176q8 8 8 20" stroke="#c81a2a" stroke-width="2.4" fill="none"/><circle cx="250" cy="176" r="4" fill="${k.ball('#d8202e')}"/>`
    + k.signBoard(150, 132, 140, 26, 'BIZCOCHOS', { posts: false, bg: '#fbf0dc', fg: '#b8306a', size: 15 })
    + k.pottedPlant(86, 262, 0.9) + k.pottedPlant(410, 262, 0.9)
    + k.table(170, 280, 220, { depth: 26, col: '#7a4a2a' })
    + cake(220, 270, 1.05) + k.laptop(290, 272, 74, scrSales(66, 38), 1) + k.cup(370, 274, 0.9)
    + k.owl(132, 296, 0.44)],
};
