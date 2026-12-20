// Scenes, one per law id: [time of day, () => svg body]. See kit.js for the pieces and the light.
'use strict';
const k = require('./kit');
const { R, n1, shade, lg, rg, cyl, vgrad, ball, f, shadow } = k;

// ---- Small pieces this file needs that the kit does not have
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
const label = (x, y, s, size, fill, extra = '') => `<text x="${x}" y="${y}" font-family="DejaVu Sans, Arial" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="middle"${extra ? ' ' + extra : ''}>${s}</text>`;

// A wooden shipping crate on a pallet, its front boards taken off to show a new stainless-steel bakery oven inside.
// x, y: bottom left of the pallet. Stencilled arrows on the side, no words.
function crateOven(x, y, w = 150, h = 112) {
  const d = 26, top = y - 10 - h;
  let s = shadow(x + w / 2 - 6, y + 2, w / 2 + 14, 5, 0.5);
  // pallet
  s += f(rect(x - 4, y - 10, w + 8, 10, vgrad('#b8925e', 0.1, -0.25)), 'woodv', 'grit');
  for (let i = 0; i < 4; i++) s += rect(x + 6 + i * (w - 18) / 3, y - 8, 10, 8, '#1a120a', 'opacity=".55"');
  s += `<path d="M${x + w + 4} ${y - 10}l${d} ${-d * 0.5}v10l${-d} ${d * 0.5}z" fill="${vgrad('#8a6a3e', 0, -0.2)}"/>`;
  // crate: top, right side (boards), front frame
  s += f(`<path d="M${x} ${top}l${d} ${-d * 0.5}H${x + w + d}L${x + w} ${top}z" fill="${lg([[0, '#d9b47a'], [1, '#c9a064']], 0, 0, 1, 0)}"/>`, 'wood', 'grit');
  s += f(`<path d="M${x + w} ${top}l${d} ${-d * 0.5}V${y - 10 - d * 0.5}l${-d} ${d * 0.5}z" fill="${vgrad('#a8804a', 0, -0.25)}"/>`, 'wood', 'mt');
  for (let i = 1; i < 6; i++) s += `<path d="M${x + w} ${n1(top + (i * h) / 6)}l${d} ${-d * 0.5}" stroke="#3a2610" stroke-width=".7" opacity=".55"/>`;
  s += `<path d="M${x + w + 6} ${top + 40}v-14l-4 5m4-5 4 5M${x + w + 16} ${top + 35}v-14l-4 5m4-5 4 5" stroke="#1a1a1a" stroke-width="1.6" fill="none" opacity=".7"/>`;
  // the dark inside of the crate, then the oven standing in it
  s += rect(x + 8, top + 8, w - 16, h - 8, '#2a1c0e');
  const ox = x + 18, ow = w - 36, oy = top + 14, oh = h - 16;
  s += rect(ox, oy, ow, oh, cyl('#c9cfd4', 0.45));
  s += rect(ox + 8, oy + 10, ow - 16, oh * 0.5, lg([[0, '#3a2a1e'], [0.5, '#7a4a22'], [1, '#2a1a10']], 0, 0, 1, 1)) + rect(ox + 8, oy + 10, ow - 16, oh * 0.5, 'none', 'stroke="#8a9096" stroke-width="2.4"');
  s += `<rect x="${ox + 14}" y="${oy + 16}" width="${ow - 28}" height="${oh * 0.5 - 12}" fill="${rg([[0, '#ffb060', 0.55], [1, '#ff8a30', 0]])}"/>`;
  for (let i = 0; i < 3; i++) s += `<path d="M${ox + 14} ${n1(oy + 22 + i * 12)}h${ow - 28}" stroke="#d9d2c8" stroke-width="1" opacity=".55"/>`;
  s += rect(ox + 6, oy + 4, ow - 12, 3, cyl('#8a9096', 0.3));
  s += rect(ox + 12, oy + oh * 0.5 + 16, ow - 24, 5, cyl('#9aa0a6', 0.5));
  for (let i = 0; i < 3; i++) s += `<circle cx="${n1(ox + ow * 0.3 + i * ow * 0.2)}" cy="${n1(oy + oh * 0.82)}" r="3.6" fill="${ball('#2a2c2e')}"/>`;
  // front frame boards around the opening, and a board taken off, leaning on the pallet
  s += f(rect(x, top, w, 9, vgrad('#d0a86e', 0.1, -0.2)) + rect(x, y - 19, w, 9, vgrad('#c49c62', 0.05, -0.25)) + rect(x, top, 9, h, vgrad('#c9a064')) + rect(x + w - 9, top, 9, h, vgrad('#b8904e')), 'wood', 'grit');
  for (const [nx, ny] of [[x + 4, top + 4], [x + w - 5, top + 4], [x + 4, y - 15], [x + w - 5, y - 15]]) s += `<circle cx="${nx}" cy="${ny}" r=".9" fill="#2a2a2a"/>`;
  return s;
}

// A big floor globe on a wooden stand with a brass meridian, the Caribbean turned toward us
function floorGlobe(x, y, s = 1) {
  const r = 46;
  let g = shadow(0, 0, 40, 5, 0.45);
  g += `<path d="M-22 0L-6-26M22 0L6-26M0 0V-28" stroke="#5a3418" stroke-width="5" stroke-linecap="round"/>`;
  g += `<ellipse cx="0" cy="-28" rx="16" ry="4" fill="${cyl('#6a3e1e', 0.4)}"/>`;
  const cl = k.clip(`<circle cx="0" cy="-80" r="${r}"/>`);
  g += `<circle cx="0" cy="-80" r="${r}" fill="${rg([[0, '#9ad0e8'], [0.5, '#3a8ab0'], [1, '#14405e']], 0.62, 0.38, 0.7)}"/>`;
  // land: North America at top left, the arc of the islands, South America below, Africa and Europe at the right edge
  g += `<g clip-path="${cl}" fill="${lg([[0, '#a8b86a'], [1, '#6a8a3a']])}" opacity=".95">`
    + '<path d="M-52-126Q-30-134-8-150Q4-140-6-132Q-16-128-20-122Q-30-118-34-110Q-42-108-48-116Q-56-130-52-150z"/>'
    + '<path d="M-36-108Q-28-80-30-98Q-34-96-38-100z"/>'
    + '<path d="M-18-110q8-2 14 0q-2 3-8 3q-5 0-6-3zM-2-108q5-1 9 1q-3 2-9 1zM10-106q3 0 4 2q-2 1-4 0z"/>'
    + '<path d="M14-100q2 2 1 5M17-94q1 2 0 4" stroke="#8aa050" stroke-width="1.6"/>'
    + '<path d="M-4-90Q12-92 20-82Q26-70 18-58Q12-50 8-62Q0-74-6-80Q-10-86-4-90z"/>'
    + '<path d="M36-140Q48-136 52-120Q50-96 44-84Q38-92 36-80Q30-118 36-140z"/></g>';
  g += `<circle cx="0" cy="-80" r="${r}" fill="${rg([[0, '#fff', 0.45], [0.25, '#fff', 0.05], [1, '#000', 0.35]], 0.68, 0.3, 0.75)}"/>`;
  g += `<path d="M${-r - 6} -80A${r + 6} ${r + 6} 0 0 1 ${r + 6} -80" stroke="${cyl('#c9a040', 0.5)}" stroke-width="3.4" fill="none" transform="rotate(-20 0 -80)"/>`;
  g += `<circle cx="0" cy="-80" r="${r}" fill="none" stroke="#0a2030" stroke-width=".8" opacity=".5"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
// An airmail envelope lying on the desk, its striped border, a postmark ring and a stamp with a palm on it
function airmail(x, y, w = 92, h = 52, rot = -6) {
  let s = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(1 .62)"><rect x="3" y="4" width="${w}" height="${h}" fill="#000" opacity=".3" filter="url(#b2)"/>`;
  s += f(`<rect width="${w}" height="${h}" fill="${vgrad('#f4efe2', 0.04, -0.06)}"/>`, 'paper');
  const c = k.clip(`<path d="M0 0H${w}V${h}H0zM5 5V${h - 5}H${w - 5}V5z" fill-rule="evenodd"/>`);
  s += `<g clip-path="${c}">${Array.from({ length: Math.ceil((w + h) / 9) + 4 }, (_, i) => `<path d="M${i * 9 - 10} 0l9 0-${h} ${h}h-9z" fill="${i % 2 ? '#2a4a8a' : '#b8281e'}"/>`).join('')}</g>`;
  s += rect(w - 22, 9, 14, 17, '#e8dcc0') + rect(w - 20, 11, 10, 13, '#4a8a9a') + `<path d="M${w - 15} 23v-8m0 0q-3-2-5 0m5 0q3-2 5 0m-5 0q-2-3 0-4m0 4q2-3 0-4" stroke="#2a4a1a" stroke-width=".9" fill="none"/>`;
  s += `<circle cx="${w - 30}" cy="20" r="9" fill="none" stroke="#3a3a4a" stroke-width=".7" opacity=".6"/><path d="M${w - 44} 16q6-3 12 0t12 0M${w - 44} 21q6-3 12 0t12 0" stroke="#3a3a4a" stroke-width=".6" fill="none" opacity=".5"/>`;
  for (let i = 0; i < 3; i++) s += rect(16, 22 + i * 7, 40 - i * 6, 2.4, '#3a4050', 'opacity=".55"');
  return s + '</g>';
}
// An old-style iron key ring with two house keys, lying flat
const twoKeys = (x, y, s = 1) => k.keys(x, y, s, 8) + k.keys(x + 34 * s, y + 6 * s, s * 0.9, -24);

// A high-backed upholstered chair seen from the front, behind a table (only the part above the table top shows)
function highChair(x, top, w = 44, h = 64, c = '#5a2a1e') {
  let s = f(`<path d="M${x} ${top + h}V${top + 10}Q${x} ${top} ${x + 10} ${top}H${x + w - 10}Q${x + w} ${top} ${x + w} ${top + 10}V${top + h}z" fill="${lg([[0, shade(c, -0.25)], [0.6, c], [0.85, shade(c, 0.18)], [1, shade(c, -0.15)]], 0, 0, 1, 0)}"/>`, 'grit');
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) s += `<circle cx="${n1(x + 10 + i * (w - 20) / 2)}" cy="${n1(top + 12 + j * 12)}" r=".9" fill="#1a0a06" opacity=".55"/>`;
  return s + `<path d="M${x + 2} ${top + 6}Q${x + w / 2} ${top - 2} ${x + w - 2} ${top + 6}" stroke="#d9b060" stroke-width="1" fill="none" opacity=".6"/>`;
}
// A plain chair seen from behind, its back toward us, in front of a table
function backChair(x, y, s = 1, c = '#4a2c16') {
  return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 22, 3, 0.4)}<path d="M-16 0V-46M16 0V-46" stroke="${shade(c, -0.2)}" stroke-width="4"/>${f(`<path d="M-19-74Q0-80 19-74V-44H-19z" fill="${lg([[0, shade(c, -0.2)], [0.7, c], [1, shade(c, 0.2)]], 0, 0, 1, 0)}"/>`, 'woodv')}<rect x="-19" y="-48" width="38" height="5" fill="${shade(c, -0.35)}"/><path d="M-12-70v20M-4-72v22M4-72v22M12-70v20" stroke="#000" stroke-width="1" opacity=".25"/></g>`;
}
// A glass water carafe with two glasses on a tray
function carafe(x, y, s = 1) {
  let g = shadow(4, 0, 30, 3, 0.35) + `<ellipse cx="4" cy="-2" rx="30" ry="5" fill="${cyl('#b8bcc0', 0.4)}"/>`;
  g += `<path d="M-6-4Q-14-12-12-24Q-10-32-4-36V-48H4V-36Q10-32 12-24Q14-12 6-4z" fill="${lg([[0, '#cfe6ee', 0.5], [0.6, '#eef8fa', 0.35], [0.85, '#ffffff', 0.8], [1, '#9ab8c4', 0.5]], 0, 0, 1, 0)}" stroke="#9ab0b8" stroke-width=".6"/>`;
  g += `<path d="M-11-18Q0-16 11-18Q12-10 6-4H-6Q-12-10-11-18z" fill="#9ad0e0" opacity=".45"/>`;
  for (const gx of [20, 32]) g += `<path d="M${gx - 4}-4L${gx - 5}-20H${gx + 5}L${gx + 4}-4z" fill="${lg([[0, '#dfeff4', 0.4], [0.8, '#ffffff', 0.85], [1, '#a8c4cc', 0.5]], 0, 0, 1, 0)}" stroke="#9ab0b8" stroke-width=".5"/><rect x="${gx - 4.6}" y="-12" width="9.2" height="7" fill="#9ad0e0" opacity=".4"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
// A closed folder with papers peeking out, lying flat on the table
function flatFolder(x, y, w = 80, c = '#2a4a6a', rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(1 .4)"><rect x="3" y="5" width="${w}" height="${w * 0.75}" fill="#000" opacity=".35" filter="url(#b2)"/>${f(`<rect x="4" y="-4" width="${w - 6}" height="${w * 0.75}" fill="#f6f2e6"/>`, 'paper')}${f(`<rect width="${w}" height="${w * 0.75}" rx="2" fill="${vgrad(c, 0.12, -0.15)}"/>`, 'grit')}<rect x="${w * 0.3}" y="${w * 0.25}" width="${w * 0.4}" height="${w * 0.12}" fill="#f2ecdc"/></g>`;
}

module.exports = {
  // Ley 16-95 de Inversión Extranjera: a new bakery in a town street at golden hour, a crate on its pallet opened in
  // front of it to show the new stainless oven that came from abroad, palms and the Cordillera behind
  'ley-16-95-inversion-extranjera': ['golden', () => {
    let kerb = ''; for (let i = 0; i < 12; i++) kerb += `<path d="M${i * 44} 252h40" stroke="#8a857a" stroke-width="1" opacity=".5"/>`;
    return k.sky() + k.cloud(110, 60, 130, 28) + k.cloud(330, 40, 90, 20) + k.cordillera(176)
      + k.ground(212, 'concrete') + kerb
      + k.building({ x: 8, y: 226, w: 70, h: 52, paint: '#9ac8b0', roof: 'zinc', rh: 14, win: 'persiana', winCol: '#2a6a7a', nwin: 1 })
      + k.building({ x: 196, y: 230, w: 220, h: 92, paint: '#f2c27a', trim: '#fbf4e4', roof: 'flat', win: 'glass', door: 'glass', nwin: 4, sign: 'PANADERÍA', signCol: '#fbf4e4', signText: '#8a2a14', awning: '#b8281e', peel: false, tank: true })
      + k.palma(164, 236, 0.92) + k.palma(448, 238, 0.98)
      + crateOven(30, 290, 128, 96)
      + k.blocks(330, 284, 2, 3) + k.wheelbarrow(420, 292, 1.1)
      + k.owl(104, 184, 0.44, true);
  }],
  // Ley 544-14 de Derecho Internacional Privado: an evening desk by a window over the rooftops with a plane crossing
  // the sky; a big floor globe turned to the Caribbean, an airmail envelope, two house keys and a pile of books
  'ley-544-14-derecho-internacional-privado': ['lamp', () => {
    const outside = k.sky() + k.cloud(300, 70, 70, 16) + k.plane(330, 52, 0.5, -8)
        + k.range({ base: 150, peaks: [[300, 30, 80]], amp: 6, col: '#6a6a8a', haze: 0.3 })
        + k.building({ x: 236, y: 176, w: 56, h: 40, paint: '#f0b26a', roof: 'zinc', rh: 10, nwin: 1, door: null })
        + k.building({ x: 300, y: 180, w: 64, h: 52, paint: '#e8dcc4', roof: 'flat', nwin: 2, door: null, tank: true })
        + k.palma(350, 196, 0.5);
    let books = ''; const cols = ['#5a1a14', '#1f3a5a', '#2f4a2a', '#6a4a1a'];
    for (let i = 0; i < 4; i++) books += k.book(318 + R(-3, 3), 252 - i * 12, 92 - i * 6, 12, cols[i], { pages: 3 });
    return k.room({ wall: '#cfd8d0', floorY: 300, skirting: false })
      + k.wallWindow(220, 34, 160, 118, outside, '#f4efe6', '#2a6a7a')
      + k.bookshelf(20, 40, 120, 150, 4)
      + f(`<rect y="214" width="480" height="86" fill="${lg([[0, '#3a2414'], [1, '#6a4428']])}"/>`, 'wood', 'mt') + rect(0, 214, 480, 2, '#1a0e06', 'opacity=".8"')
      + floorGlobe(150, 262, 0.82)
      + airmail(196, 232, 96, 54, -8)
      + twoKeys(214, 278, 1.2)
      + books
      + k.lamp(446, 214, 1.1)
      + k.owl(364, 214, 0.44, true);
  }],
  // Ley 489-08 de Arbitraje Comercial: a quiet hearing room; three high-backed chairs behind a long table for the
  // arbitrators, the two parties' chairs with their backs to us, a carafe of water, two folders, a sign ARBITRAJE
  'ley-489-08-arbitraje-comercial': ['indoor', () => {
    const outside = k.sky() + k.cloud(380, 60, 60, 14) + k.cordillera(150) + k.ground(160, 'grass') + k.palma(400, 186, 0.45) + k.palma(440, 190, 0.4);
    return k.room({ wall: '#e9dfc8', floorY: 232, floor: 'wood', wainscot: '#6a4426' })
      + k.wallWindow(368, 40, 84, 100, outside, '#f4efe6', null)
      + rect(150, 30, 180, 26, '#f6f0e0') + rect(150, 30, 180, 26, 'none', 'stroke="#5a3a1e" stroke-width="1.4"') + label(240, 49, 'ARBITRAJE', 15, '#3a2410', 'letter-spacing="2"')
      + k.clock(86, 66, 16, [3, 10])
      + highChair(126, 96, 50, 74, '#6a2a1e') + highChair(215, 88, 52, 82, '#5a2018') + highChair(306, 96, 50, 74, '#6a2a1e')
      + k.table(70, 178, 340, { depth: 22, col: '#5a3418', front: 14 })
      + carafe(232, 172, 1.05)
      + flatFolder(108, 168, 74, '#2a4a6a', -4) + flatFolder(318, 168, 74, '#6a2a2a', 3)
      + k.pen(170, 172, 30, -14) + k.pen(300, 174, 30, 12, '#1f3a7a')
      + backChair(150, 296, 1.25) + backChair(330, 296, 1.25, '#3e2412')
      + k.pottedPlant(40, 238, 1.2)
      + k.owl(424, 147, 0.42, true);
  }],
};
