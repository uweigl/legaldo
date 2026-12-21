// Scenes, one per law id: [time of day, () => svg body]. See kit.js for the pieces and the light.
'use strict';
const k = require('./kit');
const { R, n1, shade, lg, rg, cyl, vgrad, f, shadow } = k;

// ---- Small pieces this file needs that the kit does not have
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
const label = (x, y, s, size, fill, extra = '') => `<text x="${x}" y="${y}" font-family="DejaVu Sans, Arial" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="middle"${extra ? ' ' + extra : ''}>${s}</text>`;

// An orange traffic cone with its white reflective bands
const cone = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 13, 2.4, 0.45)}<path d="M-12 0h24v-3h-24z" fill="${vgrad('#c85a14', 0, -0.3)}"/>`
  + `<path d="M-9-3L-2.6-30h5.2L9-3z" fill="${cyl('#f07a1e', 0.35)}"/><path d="M-6.6-12h13.2l-1.2-6h-10.8zM-4.4-22h8.8l-.8-4h-7.2z" fill="${cyl('#f4f2ea', 0.25)}"/></g>`;
// A motorcycle lying on its side on the asphalt after a fall, a scrape mark behind it
const fallenMoto = (x, y, s = 1) => `<path d="M${x - 120 * s} ${y - 2}Q${x - 70 * s} ${y - 4} ${x - 30 * s} ${y - 3}" stroke="#2a2a2a" stroke-width="${n1(2.4 * s)}" opacity=".35" fill="none"/>`
  + `<g transform="translate(${x} ${y}) rotate(158) translate(0 ${n1(20 * s)})">${k.moto(0, 0, s, '#1f5a9a')}</g>`
  // bits of the broken mirror and the indicator glass on the road, and the helmet that rolled away
  + Array.from({ length: 9 }, (_, i) => `<path d="M${n1(x - 60 + i * 9 + R(-3, 3))} ${n1(y - R(0, 5))}l${n1(R(1.5, 3))} -1l-1 ${n1(R(1, 2))}z" fill="${i % 3 ? '#cfd6da' : '#f0a030'}"/>`).join('')
  + `<g transform="translate(${x + 56 * s} ${y})">${shadow(0, 0, 10 * s, 2, 0.45)}<path d="M${-9 * s} 0A${9 * s} ${10 * s} 0 0 1 ${9 * s} 0z" fill="${k.ball('#2a2c30')}"/><path d="M${-2 * s} ${-6 * s}h${10 * s}v${5 * s}h${-10 * s}z" fill="#5a7a8a" opacity=".8"/></g>`;
// A small bunch of flowers someone left by the road
function flowers(x, y, s = 1) {
  let g = `<path d="M0 0L-4-18M0 0L0-22M0 0L5-17M0 0L-8-14M0 0L8-13" stroke="#3a6a24" stroke-width="1.1"/>`;
  for (const [dx, dy, c] of [[-4, -19, '#f4f2ea'], [0, -23, '#e8c030'], [5, -18, '#f4f2ea'], [-8, -15, '#c8281a'], [8, -14, '#e86a9a']]) g += `<circle cx="${dx}" cy="${dy}" r="2.6" fill="${k.ball(c)}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 9, 1.6, 0.4)}<path d="M-4 0h8l-2-6h-4z" fill="#8a5a2a"/>${g}</g>`;
}
// The phone's screen: a group chat in which a photo arrived; the photo is hidden behind a blur, and a big red
// "do not forward" mark (a forward arrow inside a struck-through circle) sits over it
const scrNoForward = (w, h) => `<rect width="${w}" height="${h}" fill="#e8e2d6"/><rect width="${w}" height="${h * 0.12}" fill="#2a6a5e"/>`
  + `<circle cx="${w * 0.14}" cy="${h * 0.06}" r="${h * 0.032}" fill="#cfe0da"/><rect x="${w * 0.26}" y="${h * 0.04}" width="${w * 0.4}" height="${h * 0.02}" fill="#eaf4f0"/>`
  + `<rect x="${w * 0.08}" y="${h * 0.16}" width="${w * 0.6}" height="${h * 0.07}" rx="4" fill="#fbfbf8"/><rect x="${w * 0.12}" y="${h * 0.185}" width="${w * 0.44}" height="${h * 0.018}" fill="#8a8e90"/>`
  + `<rect x="${w * 0.08}" y="${h * 0.27}" width="${w * 0.78}" height="${h * 0.42}" rx="5" fill="#fbfbf8"/>`
  + `<rect x="${w * 0.12}" y="${h * 0.29}" width="${w * 0.7}" height="${h * 0.36}" rx="3" fill="${lg([[0, '#6a7a86'], [0.5, '#8a6e62'], [1, '#4a5258']], 0, 0, 1, 1)}"/>`
  + `<rect x="${w * 0.12}" y="${h * 0.29}" width="${w * 0.7}" height="${h * 0.36}" rx="3" fill="#b8bec4" opacity=".55"/>`
  + `<g transform="translate(${w * 0.47} ${h * 0.47})"><circle r="${w * 0.22}" fill="#fff" opacity=".9"/><circle r="${w * 0.2}" fill="none" stroke="#c81a1a" stroke-width="${w * 0.045}"/>`
  + `<path d="M${-w * 0.1} ${w * 0.06}Q${-w * 0.08} ${-w * 0.05} ${w * 0.04} ${-w * 0.05}V${-w * 0.1}L${w * 0.11} ${-w * 0.03}L${w * 0.04} ${w * 0.04}V${-w * 0.01}Q${-w * 0.05} ${-w * 0.01} ${-w * 0.1} ${w * 0.06}z" fill="#2a6a5e"/>`
  + `<path d="M${-w * 0.14} ${-w * 0.14}L${w * 0.14} ${w * 0.14}" stroke="#c81a1a" stroke-width="${w * 0.045}" stroke-linecap="round"/></g>`
  + `<rect x="${w * 0.36}" y="${h * 0.74}" width="${w * 0.56}" height="${h * 0.07}" rx="4" fill="#d6f0c8"/><rect x="${w * 0.4}" y="${h * 0.765}" width="${w * 0.4}" height="${h * 0.018}" fill="#6a8a62"/>`
  + `<rect x="${w * 0.04}" y="${h * 0.88}" width="${w * 0.72}" height="${h * 0.08}" rx="${h * 0.04}" fill="#fbfbf8"/><circle cx="${w * 0.87}" cy="${h * 0.92}" r="${h * 0.04}" fill="#2a6a5e"/>`;

// The laptop's screen: an inbox full of unwanted advertising: rows with a red tag, the top one ticked for removal,
// a counter badge and a big "darse de baja" style button with a crossed envelope
const scrSpam = (w, h) => {
  let s = `<rect width="${w}" height="${h}" fill="#f2f4f6"/><rect width="${w}" height="${h * 0.12}" fill="#33485e"/><rect x="${w * 0.04}" y="${h * 0.035}" width="${w * 0.3}" height="${h * 0.05}" rx="2" fill="#5a7088"/>`
    + `<circle cx="${w * 0.9}" cy="${h * 0.06}" r="${h * 0.045}" fill="#d42a1e"/>` + label(w * 0.9, h * 0.08, '99+', h * 0.045, '#fff');
  s += `<rect x="0" y="${h * 0.12}" width="${w * 0.2}" height="${h * 0.88}" fill="#e2e6ea"/>`;
  for (let i = 0; i < 4; i++) s += `<rect x="${w * 0.03}" y="${n1(h * (0.18 + i * 0.08))}" width="${w * 0.13}" height="${h * 0.03}" rx="1" fill="${i ? '#9aa4ae' : '#33485e'}"/>`;
  for (let i = 0; i < 9; i++) {
    const y = h * (0.15 + i * 0.09);
    s += `<rect x="${w * 0.22}" y="${n1(y)}" width="${w * 0.76}" height="${n1(h * 0.08)}" fill="${i % 2 ? '#ffffff' : '#f7f8fa'}"/>`
      + `<rect x="${w * 0.25}" y="${n1(y + h * 0.025)}" width="${w * 0.16}" height="${n1(h * 0.035)}" rx="1.5" fill="#d42a1e"/>`
      + `<rect x="${w * 0.44}" y="${n1(y + h * 0.028)}" width="${n1(w * (0.3 + (i % 3) * 0.07))}" height="${n1(h * 0.022)}" fill="#5a6470"/>`
      + `<rect x="${w * 0.9}" y="${n1(y + h * 0.028)}" width="${w * 0.05}" height="${n1(h * 0.022)}" fill="#a8b0b8"/>`;
  }
  return s;

};
// A zinc mailbox on a post at the yard gate, stuffed so full of leaflets that they spill onto the ground
function stuffedMailbox(x, y, s = 1) {
  let g = shadow(4, 0, 22, 3, 0.4) + `<rect x="-3" y="-64" width="6" height="64" fill="${vgrad('#6a4a2e')}"/>`;
  g += f(`<path d="M-22-64V-86Q-22-98 0-98Q22-98 22-86V-64z" fill="${cyl('#a8b2b8', 0.4)}"/>`, 'rust', 'grit');
  g += `<path d="M22-92v-14h10v6h-10" fill="#c8281a" stroke="#8a1a10" stroke-width=".6"/>`;
  g += `<path d="M-22-64h44v-26q-22-6-44 0z" fill="#2a2e32" opacity=".6"/>`;
  const cols = ['#f4e8c8', '#f2c84a', '#e86a3a', '#ffffff', '#9ac8e8', '#f4a8c0'];
  for (let i = 0; i < 9; i++) g += `<rect x="${n1(-20 + i * 4.4)}" y="${n1(-96 + (i % 3) * 3)}" width="9" height="20" fill="${cols[i % 6]}" transform="rotate(${n1(-20 + i * 5)} ${n1(-16 + i * 4.4)} -80)" stroke="#00000022" stroke-width=".5"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`
    + Array.from({ length: 10 }, (_, i) => `<g transform="translate(${n1(x - 40 + i * 9 + R(-3, 3))} ${n1(y + R(-2, 4))}) rotate(${n1(R(-40, 40))})"><rect x="-6" y="-4" width="12" height="8" fill="${cols[i % 6]}" stroke="#0000001a" stroke-width=".5"/></g>`).join('');
}

// The laptop's screen: a virtual hearing: the court's bench in the big tile (dark wood, the judge's empty high chair,
// a gavel and scales, a red LIVE dot), and a strip of small tiles below with the parties' cameras off (initials only)
const scrHearing = (w, h) => {
  let s = `<rect width="${w}" height="${h}" fill="#1c232b"/>`;
  const bw = w * 0.96, bh = h * 0.66, bx = w * 0.02, by = h * 0.03;
  s += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="${lg([[0, '#d8ccb4'], [1, '#b8a88c']])}"/>`;
  s += `<rect x="${bx + bw * 0.38}" y="${by + bh * 0.1}" width="${bw * 0.24}" height="${bh * 0.5}" rx="3" fill="${lg([[0, '#6a2a1e'], [1, '#3a160e']], 0, 0, 1, 0)}"/>`;
  s += `<rect x="${bx}" y="${by + bh * 0.52}" width="${bw}" height="${bh * 0.48}" fill="${lg([[0, '#7a4a28'], [1, '#4a2a14']])}"/><rect x="${bx}" y="${by + bh * 0.52}" width="${bw}" height="${bh * 0.05}" fill="#9a6a3e"/>`;
  for (let i = 0; i < 5; i++) s += `<rect x="${n1(bx + bw * (0.06 + i * 0.19))}" y="${n1(by + bh * 0.62)}" width="${n1(bw * 0.12)}" height="${n1(bh * 0.3)}" fill="none" stroke="#3a1e0c" stroke-width=".6" opacity=".7"/>`;
  s += `<g transform="translate(${bx + bw * 0.24} ${by + bh * 0.52}) scale(${h / 260})">${k.gavel(0, 0, 1, -20)}</g><g transform="translate(${bx + bw * 0.78} ${by + bh * 0.52}) scale(${h / 330})">${k.scales(0, 0, 1)}</g>`;
  s += `<circle cx="${bx + 7}" cy="${by + 7}" r="2.6" fill="#e0281e"/>` + `<rect x="${bx + 12}" y="${by + 5}" width="${bw * 0.18}" height="4" rx="1" fill="#1c232b" opacity=".75"/>`;
  const tw = (w - 10) / 4;
  ['MR', 'JP', 'AL', 'TS'].forEach((t, i) => { const x = 2 + i * (tw + 2), y = by + bh + 3; s += `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(tw)}" height="${n1(h - y - 3)}" rx="1.5" fill="#2c3640"/><circle cx="${n1(x + tw / 2)}" cy="${n1(y + (h - y - 3) / 2)}" r="${n1((h - y) * 0.26)}" fill="${['#2a7a6a', '#8a5a2a', '#3a5a9a', '#9a3a4a'][i]}"/>` + label(n1(x + tw / 2), n1(y + (h - y - 3) / 2 + (h - y) * 0.1), t, n1((h - y) * 0.26), '#ffffff'); });
  return s;
};
// The phone's screen: a map with streets, a red pin and a GPS fix line under it (the bailiff's geo-tagged notice)
const scrMap = (w, h) => {
  let s = `<rect width="${w}" height="${h}" fill="#e8eee2"/>`;
  for (let i = 0; i < 6; i++) s += `<path d="M${n1(-5 + i * w * 0.22)} 0L${n1(i * w * 0.18 + 6)} ${h}" stroke="#ffffff" stroke-width="${i % 2 ? 2 : 3.4}"/>`;
  for (let i = 0; i < 7; i++) s += `<path d="M0 ${n1(h * 0.1 + i * h * 0.13)}L${w} ${n1(h * 0.16 + i * h * 0.12)}" stroke="#ffffff" stroke-width="${i % 3 ? 1.6 : 3}"/>`;
  s += `<rect x="${w * 0.6}" y="${h * 0.62}" width="${w * 0.3}" height="${h * 0.14}" fill="#b8d8a8"/>`;
  s += `<circle cx="${w * 0.48}" cy="${h * 0.46}" r="${w * 0.2}" fill="#2a7ad0" opacity=".15"/><path d="M${w * 0.48} ${h * 0.47}c-${w * 0.1}-${h * 0.09}-${w * 0.12}-${h * 0.12}-${w * 0.12}-${h * 0.17}a${w * 0.12} ${w * 0.12} 0 0 1 ${w * 0.24} 0c0 ${h * 0.05}-${w * 0.02} ${h * 0.08}-${w * 0.12} ${h * 0.17}z" fill="#d42a1e"/><circle cx="${w * 0.48}" cy="${h * 0.3}" r="${w * 0.045}" fill="#fff"/>`;
  s += `<rect x="0" y="${h * 0.84}" width="${w}" height="${h * 0.16}" fill="#ffffff"/><rect x="${w * 0.08}" y="${h * 0.88}" width="${w * 0.6}" height="${h * 0.025}" fill="#3a4a5a"/><rect x="${w * 0.08}" y="${h * 0.93}" width="${w * 0.42}" height="${h * 0.02}" fill="#8a9aa8"/>`;
  return s;
};

module.exports = {
  // Ley 192-19, fotos y videos de fallecidos y accidentados: a highway at dusk outside a town in the south: a fallen
  // motorcycle on the asphalt, cones and a stopped car with its hazard light, flowers by the kerb; in front, on the
  // low wall of a colmado's gallery, a phone in a group chat with the photo blurred and a big "do not forward" mark
  'ley-192-19-fotos-de-fallecidos-y-accidentados': ['dusk', () => k.sky() + k.cloud(90, 60, 110, 26) + k.cloud(300, 44, 90, 22) + k.cordillera(168)
    + k.ground(176, 'grass') + k.palma(40, 196, 0.62) + k.palma(120, 190, 0.5) + k.palma(446, 194, 0.58)
    + k.building({ x: 180, y: 192, w: 84, h: 44, paint: '#e6b07a', roof: 'zinc', win: 'persiana', winCol: '#2a7a8a' })
    + k.building({ x: 286, y: 190, w: 70, h: 40, paint: '#a8cfc4', roof: 'zinc', wood: true, win: 'persiana', winCol: '#c8603a' })
    + k.road(204, 52) + `<rect y="204" width="480" height="52" fill="${lg([[0, '#ffb070', 0.14], [1, '#ffb070', 0]], 0, 0, 1, 0)}"/>`
    + k.car(370, 236, 0.86, '#d8d8d2', true) + `<circle cx="408" cy="217" r="9" fill="${rg([[0, '#ffb030', 0.85], [1, '#ffb030', 0]])}"/><circle cx="332" cy="217" r="7" fill="${rg([[0, '#ffb030', 0.7], [1, '#ffb030', 0]])}"/>`
    + fallenMoto(220, 246, 0.9) + cone(150, 250, 0.9) + cone(286, 252, 0.9)
    + flowers(96, 206, 0.9)
    // the colmado's gallery wall in the foreground, painted, with a phone left on top of it
    + f(`<rect y="262" width="480" height="38" fill="${lg([[0, '#e8d6b8'], [1, '#b89a74']])}"/>`, 'grit', 'mt') + rect(0, 258, 480, 6, vgrad('#f4ead6', 0.1, -0.2))
    + rect(0, 264, 480, 3, '#000', 'opacity=".2" filter="url(#b2)"')
    + `<g transform="translate(330 262) scale(1 .5) rotate(-6)"><rect x="-2" y="-2" width="86" height="160" rx="9" fill="#000" opacity=".35" filter="url(#b3)"/></g>`
    + k.phone(302, 112, 70, 148, scrNoForward(64, 138), 4)
    + k.cup(420, 262, 0.9) + k.owl(60, 262, 0.42)],

  // Ley 310-14 contra el spam: a galería in Moca in the morning: on the table a laptop whose inbox is a wall of red
  // advertising tags (99+), envelopes flying out of it, a phone with one more; behind, at the yard gate, a zinc mailbox
  // so stuffed with leaflets that they spill on the ground, a casita and royal palms
  'ley-310-14-correos-basura-spam': ['morning', () => k.sky() + k.cloud(110, 50, 100, 26) + k.cloud(360, 70, 80, 20) + k.cordillera(160, '#4a7a3a')
    + k.ground(170, 'grass') + k.palma(60, 176, 0.5) + k.palma(430, 180, 0.56)
    + k.building({ x: 300, y: 196, w: 110, h: 54, paint: '#f2a8b8', roof: 'zinc', wood: true, win: 'persiana', winCol: '#2a7a6a' })
    + stuffedMailbox(150, 214, 1)
    + k.shrubs(0, 480, 214, 10)
    // the galería: a tiled floor, two pillars and the edge of the roof above
    + f(`<rect y="218" width="480" height="82" fill="${lg([[0, '#c86a4a'], [1, '#9a4a32']])}"/>`, 'grit', 'mt') + Array.from({ length: 12 }, (_, i) => `<path d="M${i * 44} 218L${i * 52 - 40} 300" stroke="#7a3a26" stroke-width=".8" opacity=".5"/>`).join('')
    + rect(0, 0, 480, 16, lg([[0, '#6a4a2e'], [1, '#8a6a46']])) + rect(0, 16, 480, 3, '#000', 'opacity=".25" filter="url(#b2)"')
    + rect(12, 16, 14, 206, cyl('#f4efe6', 0.25)) + rect(454, 16, 14, 206, cyl('#f4efe6', 0.25))
    + k.mecedora(410, 262, 0.8)
    + k.table(110, 254, 260, { depth: 18, col: '#7a4a2a' })
    + k.laptop(170, 246, 130, scrSpam(122, 73), 1)
    + [[312, 110, -18, '#f4e8c8'], [338, 78, 12, '#f2d27a'], [290, 66, -8, '#ffffff'], [364, 118, 24, '#f4e8c8'], [258, 92, 6, '#e8f0f6']].map(([x, y, r, c]) => k.envelope(x, y, 30, 19, r, c)).join('')
    + `<path d="M285 170Q300 140 312 120M290 168Q320 120 340 90" stroke="#ffffff" stroke-width="1" opacity=".5" stroke-dasharray="3 4" fill="none"/>`
    + k.phone(322, 196, 30, 56, scrSpam(24, 46), -8) + k.cup(140, 250, 0.9)
    + k.owl(70, 280, 0.42)],
  // Ley 339-22 de justicia digital: a kitchen table in a campo house: a laptop open on a virtual hearing (the court's
  // bench with gavel and scales, the parties' tiles with cameras off), a phone with the bailiff's GPS pin on a map, a
  // court file and the cafecito; through the window, royal palms and the Cordillera
  'ley-339-22-justicia-digital': ['indoor', () => k.room({ wall: '#cfe2d8', floorY: 236, floor: 'tile', floorCol: '#c9b8a0' })
    + k.wallWindow(44, 40, 124, 92, k.sky() + k.cordillera(120, '#4a7a3a') + k.ground(150, 'grass') + k.palma(74, 160, 0.42) + k.palma(140, 156, 0.36) + k.building({ x: 104, y: 150, w: 26, h: 14, paint: '#f2c07a', roof: 'zinc', rh: 10 }), '#f4efe6', '#2a7a8a')
    + k.calendar(390, 36, 54, 62, [3, 2]) + k.clock(300, 52, 15, [9, 0])
    + k.pottedPlant(440, 236, 0.9)
    + k.table(30, 238, 420, { depth: 26, col: '#8a5a32' })
    + k.laptop(150, 228, 170, scrHearing(162, 97), 1)
    + k.expediente(54, 230, 76, 12, -4, '#d9c28a') + k.expediente(58, 220, 70, 12, 3, '#b8d0e0')
    + k.phone(350, 152, 38, 74, scrMap(32, 64), 6) + k.greca(410, 232, 0.9) + k.cup(380, 234, 0.85)
    + k.owl(118, 226, 0.4)],
};
