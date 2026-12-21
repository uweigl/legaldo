// Scenes, one per law id: [time of day, () => svg body]. See kit.js for the pieces and the light.
'use strict';
const k = require('./kit');
const { R, n1, shade, lg, rg, cyl, vgrad, ball, f, shadow } = k;

// ---- Small pieces this file needs that the kit does not have
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
const label = (x, y, s, size, fill, extra = '') => `<text x="${x}" y="${y}" font-family="DejaVu Sans, Arial" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="middle"${extra ? ' ' + extra : ''}>${s}</text>`;

// A painted plank outfield fence along y, boards of alternating colour with a rail on top
function outfieldFence(y, h = 22) {
  let s = rect(0, y - h, 480, h, lg([[0, '#2a6a4a'], [1, '#1d4a34']]));
  for (let x = 0; x < 480; x += 12) s += `<path d="M${x} ${y - h}v${h}" stroke="#123222" stroke-width=".7" opacity=".7"/>`;
  s = f(s, 'woodv', 'grit');
  s += rect(0, y - h - 3, 480, 3, vgrad('#e8e2d2', 0.1, -0.2)) + rect(0, y - 1, 480, 2, '#0e2418', 'opacity=".6"');
  return s;
}
// A tall stadium light tower: a lattice mast with a bank of lamps on top
function lightTower(x, y, h = 120, s = 1) {
  let g = `<path d="M-4 0L-1.5 ${-h}M4 0L1.5 ${-h}" stroke="#5a6064" stroke-width="1.6"/>`;
  for (let i = 0; i < h; i += 8) g += `<path d="M${n1(-4 + (i / h) * 2.5)} ${-i}L${n1(4 - ((i + 8) / h) * 2.5)} ${-i - 8}" stroke="#5a6064" stroke-width=".7"/>`;
  g += rect(-14, -h - 16, 28, 16, '#3a4044');
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) g += `<circle cx="${-10.5 + c * 7}" cy="${-h - 12 + r * 8}" r="2.6" fill="${rg([[0, '#fffbe8'], [1, '#e8d8a0']])}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
// A painted scoreboard on posts, with the inning boxes
function scoreboard(x, y, w = 110, h = 44) {
  let s = `<path d="M${x + 14} ${y + h}v30M${x + w - 14} ${y + h}v30" stroke="#3a3e42" stroke-width="3"/>`;
  s += f(rect(x, y, w, h, vgrad('#1f3a2a', 0.08, -0.12)), 'grit', 'stain');
  s += rect(x + 2, y + 2, w - 4, h - 4, 'none', 'stroke="#e8e2d2" stroke-width="1" opacity=".7"');
  s += label(x + 26, y + 15, 'LOCAL', 7.5, '#f2ecdc') + label(x + 26, y + 33, 'VISITA', 7.5, '#f2ecdc');
  for (let i = 0; i < 6; i++) {
    const bx = x + 50 + i * 9.5;
    s += label(bx + 3.5, y + 9, String(i + 1), 4.5, '#c9c4b0');
    s += rect(bx, y + 11, 7, 7, '#0e1a12') + rect(bx, y + 27, 7, 7, '#0e1a12');
    const a = ['0', '1', '0', '2', '0', ''][i], b = ['1', '0', '0', '1', '0', ''][i];
    if (a) s += label(bx + 3.5, y + 17, a, 6, '#f2d04a'); if (b) s += label(bx + 3.5, y + 33, b, 6, '#f2d04a');
  }
  return s;
}
// A baseball diamond in perspective: grass, the dirt infield, bases, the pitcher's mound and chalk lines
function diamond(cx, homeY) {
  const home = [cx, homeY], first = [cx + 118, homeY - 42], second = [cx, homeY - 70], third = [cx - 118, homeY - 42];
  let s = f(`<path d="M${cx - 190} ${homeY - 30}Q${cx} ${homeY - 128} ${cx + 190} ${homeY - 30}L${cx + 40} ${homeY + 22}H${cx - 40}z" fill="${lg([[0, '#c49a6a'], [1, '#a87c50']])}"/>`, 'mt', 'grit');
  s += f(`<path d="M${cx - 88} ${homeY - 42}L${cx} ${homeY - 66 + 22}L${cx + 88} ${homeY - 42}L${cx} ${homeY - 14}z" fill="${lg([[0, '#5f8a34'], [1, '#4c7428']])}"/>`, 'mt', 'grit');
  s += `<path d="M${home[0]} ${home[1]}L${third[0] - 80} ${third[1] - 30}M${home[0]} ${home[1]}L${first[0] + 80} ${first[1] - 30}" stroke="#f4f0e4" stroke-width="1.4" opacity=".9"/>`;
  s += `<ellipse cx="${cx}" cy="${homeY - 40}" rx="16" ry="5" fill="${lg([[0, '#d2a878'], [1, '#a87c50']])}"/><rect x="${cx - 4}" y="${homeY - 42}" width="8" height="1.6" fill="#f4f0e4"/>`;
  for (const [bx, by] of [first, second, third]) s += `<path d="M${bx - 6} ${by}l6-2.4l6 2.4l-6 2.4z" fill="#f8f6ee"/>` + shadow(bx, by + 2, 6, 1, 0.25);
  s += `<path d="M${cx - 6} ${homeY}h12v2l-6 3l-6-3z" fill="#f8f6ee"/>`;
  return s;
}
// A wooden baseball bat lying at an angle, and a leather glove with a ball in it
const bat = (x, y, len = 70, rot = -8) => `<g transform="translate(${x} ${y}) rotate(${rot})">${shadow(len / 2, 3, len / 2, 2, 0.35)}<path d="M0 -1.4L${len * 0.45} -1.6Q${len * 0.8} -4 ${len} -4.6Q${len + 2} 0 ${len} 4.6Q${len * 0.8} 4 ${len * 0.45} 1.6L0 1.4z" fill="${lg([[0, '#e8c48a'], [0.5, '#c8965a'], [1, '#a8763e']], 0, 0, 0, 1)}"/><ellipse cx="0" cy="0" rx="1.6" ry="2.8" fill="#8a5a2a"/><path d="M4 -1.4v2.8M8 -1.4v2.8M12 -1.4v2.8" stroke="#2a2a2a" stroke-width="1.2" opacity=".6"/></g>`;
function glove(x, y, s = 1) {
  let g = shadow(0, 2, 18, 3, 0.4);
  g += f(`<path d="M-16 0Q-20-14-12-24Q-10-30-4-28Q-2-34 4-32Q8-34 11-29Q16-28 16-20Q20-10 14 0Q0 6-16 0z" fill="${lg([[0, '#b8642a'], [1, '#7a3a14']], 0, 0, 1, 1)}"/>`, 'grit');
  g += `<path d="M-4-28Q-3-16-2-8M4-32Q4-20 3-8M11-29Q9-18 7-8" stroke="#5a280c" stroke-width=".8" fill="none"/>`;
  g += `<path d="M-16 0Q0 5 14 0" stroke="#3a1a08" stroke-width="1.2" fill="none"/>`;
  g += `<circle cx="-3" cy="-10" r="7.5" fill="${ball('#f6f2e6')}"/><path d="M-8-14q3 4 0 8M2-14q-3 4 0 8" stroke="#c8281a" stroke-width=".8" fill="none"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
// A baseball cap lying on the bench
const cap = (x, y, s = 1, c = '#1f3a7a') => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(2, 1, 14, 2, 0.35)}<path d="M-10 0Q-10-14 2-14Q14-14 14 0z" fill="${lg([[0, shade(c, 0.3)], [1, shade(c, -0.3)]], 0, 0, 1, 0)}"/><path d="M12 0q8 1 14 4q-8 1-14-1z" fill="${shade(c, -0.2)}"/><circle cx="2" cy="-14" r="1.4" fill="${shade(c, -0.4)}"/></g>`;
// Wooden bleachers seen from the side-front: three stepped rows on a frame
function bleachers(x, y, w = 150) {
  let s = shadow(x + w / 2, y + 2, w / 2 + 10, 5, 0.4);
  for (let r = 0; r < 3; r++) {
    const ry = y - 14 - r * 16, rx = x + r * 10;
    s += `<path d="M${rx + 6} ${ry + 3}V${y}M${rx + w - 26} ${ry + 3}V${y}" stroke="#4a4e52" stroke-width="2"/>`;
    s += f(rect(rx, ry, w - 20, 5, vgrad(['#2a6aa0', '#c8281a', '#e8c030'][r], 0.15, -0.25)), 'grit');
    s += rect(rx, ry + 5, w - 20, 2, '#000', 'opacity=".25"');
  }
  return s;
}

// El Morro of Montecristi: a flat-topped mesa rising from the coast, its steep flanks in shade
function morro(x, y, w = 190, h = 74) {
  const top = y - h;
  let s = f(`<path d="M${x} ${y}Q${x + 14} ${y - 10} ${x + 26} ${top + 18}Q${x + 34} ${top + 2} ${x + 52} ${top}H${x + w - 46}Q${x + w - 30} ${top + 2} ${x + w - 22} ${top + 20}Q${x + w - 10} ${y - 12} ${x + w} ${y}z" fill="${lg([[0, '#8a9a6a'], [0.45, '#7a8a5a'], [1, '#5a6a44']], 0, 0, 1, 0)}"/>`, 'mt', 'grit');
  s += `<path d="M${x + 26} ${top + 18}Q${x + 34} ${top + 2} ${x + 52} ${top}L${x + 60} ${y}H${x}Q${x + 14} ${y - 10} ${x + 26} ${top + 18}z" fill="#3a4430" opacity=".35"/>`;
  for (let i = 0; i < 14; i++) s += `<path d="M${n1(x + 40 + i * ((w - 80) / 13))} ${top + 2}l${n1(R(-6, 6))} ${n1(R(30, h - 6))}" stroke="#4a5a38" stroke-width="${n1(R(0.6, 1.4))}" opacity=".35"/>`;
  s += `<rect x="${x + 50}" y="${top - 1}" width="${w - 96}" height="3" fill="#a8b47e" opacity=".7"/>`;
  return s;
}
// A columnar cactus (cayuco) of the dry northwest, with a few arms
function cayuco(x, y, s = 1) {
  const arm = (dx, h, dir) => `<path d="M0 ${-h}h${dir * 8}q${dir * 5} 0 ${dir * 5} -5v-${n1(R(12, 22))}" stroke="${cyl('#4a7a44', 0.4)}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  let g = shadow(4, 0, 9, 2, 0.35) + `<rect x="-3.5" y="-64" width="7" height="64" rx="3.5" fill="${cyl('#4f824a', 0.45)}"/>`;
  g += arm(0, 30, 1) + arm(0, 40, -1);
  for (let i = -2; i <= 2; i += 2) g += `<path d="M${i * 0.9} -62v60" stroke="#2f5a2c" stroke-width=".5" opacity=".7"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
// A wooden pallet stacked with sacks of cassava
function yucaPallet(x, y) {
  let s = f(rect(x - 30, y - 6, 60, 6, vgrad('#b8925e', 0.1, -0.25)), 'woodv', 'grit');
  s += k.sack(x - 16, y - 6, 0.7, '#c9b48a', 'YUCA') + k.sack(x + 14, y - 6, 0.7, '#bfa87e', 'YUCA') + k.sack(x, y - 30, 0.66, '#cdb990', 'YUCA');
  return s;
}
// A green road sign on two posts with two lines of destinations and arrows
function roadSign(x, y, w = 130, h = 40) {
  let s = `<path d="M${x + 18} ${y + h}v46M${x + w - 18} ${y + h}v46" stroke="${cyl('#9aa0a4', 0.4)}" stroke-width="3"/>`;
  s += rect(x + 2, y + 3, w, h, '#000', 'opacity=".3" filter="url(#b2)"') + f(rect(x, y, w, h, vgrad('#1f6a3a', 0.08, -0.12)), 'grit');
  s += rect(x + 2, y + 2, w - 4, h - 4, 'none', 'stroke="#f4f4ee" stroke-width="1"');
  s += `<text x="${x + 10}" y="${y + 17}" font-family="DejaVu Sans, Arial" font-size="9" font-weight="700" fill="#f4f4ee">← DAJABÓN</text>`;
  s += `<text x="${x + w - 10}" y="${y + 32}" font-family="DejaVu Sans, Arial" font-size="9" font-weight="700" fill="#f4f4ee" text-anchor="end">MONTECRISTI →</text>`;
  return s;
}

// A corrugated metal warehouse (nave) seen from the gable end, with a big opening
function nave(x, y, w = 90, h = 60) {
  let s = k.cast(x - 4, y, w * 0.6, 30, 0.22);
  s += f(`<path d="M${x} ${y}V${y - h + 18}L${x + w / 2} ${y - h}L${x + w} ${y - h + 18}V${y}z" fill="${lg([[0, '#c4cacd'], [1, '#8e969b']], 0, 0, 1, 0)}"/>`, 'rust', 'grit');
  for (let i = 4; i < w; i += 5) s += `<path d="M${x + i} ${y}V${n1(y - h + 18 - (i < w / 2 ? i : w - i) * (18 / (w / 2)) + 1)}" stroke="#6a7276" stroke-width=".6" opacity=".6"/>`;
  s += rect(x + w * 0.28, y - 34, w * 0.44, 34, lg([[0, '#2a2c2e'], [1, '#4a4c4e']]));
  return s;
}
// A metal roll-up shutter over a doorway
function shutter(x, y, w = 30, h = 34) {
  let s = rect(x, y - h, w, h, vgrad('#b8bec2', 0.1, -0.15));
  for (let i = 3; i < h; i += 3) s += `<path d="M${x} ${y - h + i}h${w}" stroke="#7a8286" stroke-width=".6"/>`;
  return s + rect(x - 2, y - h - 4, w + 4, 4, '#6a7074');
}

// A pallet of brown cardboard boxes, taped, stacked in a few rows
function cartonPallet(x, y, cols = 3, rows = 2, bw = 22, bh = 16) {
  let s = k.cast(x - 4, y, cols * bw * 0.6, 16, 0.25) + f(rect(x - 2, y - 5, cols * bw + 4, 5, vgrad('#b8925e', 0.1, -0.25)), 'woodv', 'grit');
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols - (r === rows - 1 && rows > 1 ? 1 : 0); c++) {
    const bx = x + c * bw + (r === rows - 1 && rows > 1 ? bw / 2 : 0), by = y - 5 - (r + 1) * bh;
    s += f(rect(bx, by, bw - 1, bh - 1, vgrad(['#c49a62', '#b88c56', '#caa46c'][(r + c) % 3], 0.1, -0.2)), 'grit');
    s += rect(bx + bw / 2 - 2, by, 3, bh - 1, '#d8c08e', 'opacity=".8"') + rect(bx + 3, by + 4, 7, 4, '#f2eee4', 'opacity=".85"');
  }
  return s;
}
// A hand pallet jack, parked
function palletJack(x, y) {
  return `<path d="M${x} ${y - 4}h40" stroke="#c8141e" stroke-width="4"/><path d="M${x + 2} ${y - 4}V${y - 40}l-8 -6" stroke="#333" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="${x + 6}" cy="${y - 1}" r="3" fill="#222"/><circle cx="${x + 36}" cy="${y - 1}" r="2.4" fill="#222"/>`;
}

module.exports = {
  // Ley 356-05 General de Deportes: a barrio ballpark in the golden hour: the dirt infield and its bases, a green plank
  // outfield fence with a hand-painted scoreboard, light towers, royal palms and a flamboyán, the Cordillera behind;
  // in front, painted bleachers with a bat, a glove holding a ball and a cap left on them, a basketball hoop at the side
  'ley-356-05-deportes': ['golden', () => k.sky() + k.cloud(110, 50, 110, 28) + k.cloud(330, 36, 90, 22) + k.birds(3, 220, 60)
    + k.cordillera(140)
    + k.palma(36, 176, 0.7) + k.palma(70, 172, 0.55) + k.flamboyan(420, 176, 0.75) + k.palma(458, 172, 0.6)
    + lightTower(110, 170, 112, 1) + lightTower(372, 170, 118, 1)
    + k.ground(168, 'grass')
    + outfieldFence(180, 20) + scoreboard(186, 128, 108, 42)
    + diamond(240, 270)
    + k.blades(176, 200, 60)
    + k.hoop(424, 262, 0.62) + k.basketball(410, 274, 5)
    + bleachers(6, 292, 170)
    + bat(28, 254, 74, -6) + glove(132, 256, 0.9) + cap(96, 240, 0.9, '#c8141e')
    + k.owl(156, 226, 0.42)],
  // Ley 12-21 de la Zona Especial de Desarrollo Fronterizo: the dry northwest at noon: El Morro of Montecristi over a
  // strip of sea, cayuco cacti and thorn scrub, a new cassava-processing plant with a zinc roof beside the road, sacks
  // of yuca on a pallet, a pickup at the door, a green road sign pointing to Dajabón and Montecristi
  'ley-12-21-zona-fronteriza': ['noon', () => k.sky() + k.cloud(300, 44, 120, 26) + k.cloud(420, 70, 70, 18) + k.birds(2, 120, 50)
    + k.range({ base: 170, peaks: [[330, 26, 120], [440, 34, 90]], amp: 5, col: '#9ab0b8', haze: 0.55 })
    + `<rect y="152" width="230" height="22" fill="${lg([[0, '#5aa8c0'], [1, '#2e7e9a']])}"/><path d="M0 156h230M0 163h230" stroke="#e8f4f8" stroke-width=".6" opacity=".5"/>`
    + morro(12, 174, 196, 76)
    + k.ground(172, 'dirt')
    + k.shrubs(0, 480, 182, 10, ['#6a7a3a', '#7a8a44', '#5a6a32', '#8a9450'])
    + cayuco(36, 214, 0.9) + cayuco(206, 204, 0.7) + cayuco(462, 220, 0.95)
    + nave(392, 236, 84, 58)
    + k.building({ x: 252, y: 240, w: 176, h: 60, paint: '#ece6d6', roof: 'zinc', rh: 22, win: 'persiana', winCol: '#2a6a8a', nwin: 4, door: 'metal', sign: 'PROCESADORA DE YUCA', signCol: '#f4efe6', signText: '#1f4a2a', peel: false, tank: true })
    + shutter(327, 240, 27, 34)
    + yucaPallet(226, 244)
    + k.road(258, 42)
    + k.car(370, 282, 0.9, '#d8d4cc', true, 'pickup')
    + roadSign(42, 192, 136, 40)
    + k.owl(196, 257, 0.42)],
  // Ley 173 sobre agentes importadores: a distributor's warehouse on the edge of San Francisco de Macorís in the morning:
  // a wide cream building with a zinc roof and a plain sign, its roll-up door open, a shipping container on the lot,
  // pallets of taped cardboard boxes and a pallet jack in front, a pickup loading, palms and the Cordillera behind
  'ley-173-agentes-importadores': ['morning', () => k.sky() + k.cloud(90, 46, 110, 26) + k.cloud(360, 60, 90, 20) + k.birds(3, 260, 52)
    + k.cordillera(150)
    + k.palma(24, 182, 0.7) + k.palma(458, 178, 0.66) + k.flamboyan(70, 186, 0.6)
    + k.ground(176, 'dirt')
    + k.building({ x: 236, y: 246, w: 300, h: 74, paint: '#efe7d4', roof: 'zinc', rh: 24, win: 'persiana', winCol: '#2a5a8a', nwin: 4, door: 'metal', sign: 'DISTRIBUIDORA Y ALMACÉN', signCol: '#1f3a6a', signText: '#f4efe6', peel: false })
    + shutter(206, 246, 46, 44) + `<rect x="208" y="214" width="42" height="30" fill="#2a2c2e" opacity=".75"/>`
    + k.container(388, 278, 90, 34, '#b8401a')
    + k.road(286, 18)
    + cartonPallet(150, 268, 3, 3) + cartonPallet(16, 274, 3, 2)
    + palletJack(92, 274)
    + k.car(300, 292, 0.95, '#e6e2da', false, 'pickup')
    + k.owl(183, 216, 0.4)],
};
