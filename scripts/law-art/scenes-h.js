// Scenes, one per law id: [time of day, () => svg body]. See kit.js for the pieces and the light.
'use strict';
const k = require('./kit');
const { R, n1, shade, lg, cyl, vgrad, f, shadow } = k;

const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
const label = (x, y, s, size, fill, extra = '') => `<text x="${x}" y="${y}" font-family="DejaVu Sans, Arial" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="middle"${extra ? ' ' + extra : ''}>${s}</text>`;
const zoom = (z, cx, cy, svg) => `<g transform="translate(${cx} ${cy}) scale(${z}) translate(${-cx} ${-cy})">${svg}</g>`;

// A hanging sign board under a ceiling, on two thin rods
function hangSign(x, y, w, h, text, bg, fg, size = 11) {
  return `<path d="M${x + 8} 0V${y}M${x + w - 8} 0V${y}" stroke="#5a5e62" stroke-width="1.2"/>`
    + `<rect x="${x + 2}" y="${y + 3}" width="${w}" height="${h}" fill="#000" opacity=".3" filter="url(#b2)"/>`
    + f(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${vgrad(bg, 0.08, -0.12)}"/>`, 'grit')
    + `<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="1.5" fill="none" stroke="#fff" stroke-width=".8" opacity=".6"/>`
    + label(x + w / 2, y + h / 2 + size * 0.36, text, size, fg, 'letter-spacing=".6"');
}
// The stainless inspection bench, seen from the front: the top from y-depth to y, a skirt and legs
function steelBench(x, y, w, depth = 26) {
  let s = shadow(x + w / 2, y + 74, w / 2 + 10, 6, 0.3);
  s += `<path d="M${x + 14} ${y + 12}v62M${x + w - 14} ${y + 12}v62M${x + 40} ${y + 12}v58M${x + w - 40} ${y + 12}v58" stroke="${cyl('#9aa2a8', 0.4)}" stroke-width="5"/>`;
  s += `<path d="M${x + 14} ${y + 56}H${x + w - 14}" stroke="#8a9298" stroke-width="3"/>`;
  s += f(`<path d="M${x + 10} ${y - depth}h${w - 20}l10 ${depth}h${-w}z" fill="${lg([[0, '#b9c0c4'], [0.5, '#dfe4e6'], [1, '#c4cacd']], 0, 0, 1, 0)}"/>`, 'mtL', 'grit');
  s += `<path d="M${x + 10} ${y - depth}h${w - 20}" stroke="#eef2f4" stroke-width="1"/>`;
  s += rect(x, y, w, 12, lg([[0, '#d6dcdf'], [1, '#8e969b']]));
  return s;
}
// An open suitcase lying on a table: the shell with the things packed in it, the lid standing up behind
function openCase(x, y, w = 150, h = 34, c = '#2a4a6a') {
  const lidH = 70;
  let s = shadow(x + w / 2, y + 2, w / 2 + 8, 5, 0.45);
  // lid, standing up and leaning back, its lining
  s += f(`<path d="M${x + 6} ${y - h}L${x + 14} ${y - h - lidH}H${x + w - 14}L${x + w - 6} ${y - h}z" fill="${lg([[0, shade(c, 0.2)], [1, shade(c, -0.25)]], 0, 0, 1, 1)}"/>`, 'grit');
  s += `<path d="M${x + 12} ${y - h - 4}L${x + 19} ${y - h - lidH + 6}H${x + w - 19}L${x + w - 12} ${y - h - 4}z" fill="${lg([[0, '#6a6e8a'], [1, '#4a4e66']])}"/>`;
  s += `<path d="M${x + 22} ${y - h - 24}H${x + w - 22}" stroke="#3a3e52" stroke-width="1.4" opacity=".7"/><path d="M${x + 40} ${y - h - 24}v-12h${w - 80}v12" stroke="#3a3e52" stroke-width="1" fill="none" opacity=".6"/>`;
  // the inside of the shell, then what is packed in it
  s += `<path d="M${x + 4} ${y - h}h${w - 8}l-4 8h${-w + 16}z" fill="#2a2c3a"/>`;
  const folds = [['#e8e2d4', 0, 34], ['#c8402a', 30, 30], ['#3a6a9a', 56, 34], ['#f2c84a', 86, 26]];
  for (const [col, dx, ww] of folds) for (let i = 0; i < 3; i++) s += f(`<rect x="${x + 10 + dx}" y="${n1(y - h + 2 - i * 4)}" width="${ww}" height="6" rx="2.5" fill="${vgrad(shade(col, -i * 0.06), 0.15, -0.2)}"/>`, 'grit');
  // a wrapped gift with its bow
  const gx = x + w - 40, gy = y - h - 12;
  s += f(`<rect x="${gx}" y="${gy - 16}" width="28" height="22" fill="${vgrad('#c8141e', 0.15, -0.2)}"/>`, 'grit') + `<path d="M${gx + 14} ${gy - 16}v22M${gx} ${gy - 6}h28" stroke="#f2d06a" stroke-width="3"/><path d="M${gx + 14} ${gy - 16}q-9-9-11-1q2 3 11 1q9-9 11-1q-2 3-11 1" fill="#f2d06a" stroke="#c9a030" stroke-width=".6"/>`;
  // the shell's front: the near wall of the case, with its zip and handle
  s += f(`<rect x="${x}" y="${y - h + 6}" width="${w}" height="${h - 6}" rx="5" fill="${lg([[0, shade(c, 0.1)], [1, shade(c, -0.35)]])}"/>`, 'grit');
  s += `<path d="M${x + 4} ${y - h + 10}H${x + w - 4}" stroke="#c9ccd0" stroke-width="1.2" stroke-dasharray="2 1"/><rect x="${x + w / 2 - 16}" y="${y - h + 14}" width="32" height="5" rx="2.5" fill="#1a1c22"/>`;
  return s;
}
// A cardboard courier box, taped
function parcel(x, y, w = 46, h = 32, d = 14) {
  let s = shadow(x + w / 2, y + 1, w / 2 + 6, 3, 0.4);
  s += f(`<path d="M${x} ${y - h}l${d} ${-d * 0.6}h${w}l${-d} ${d * 0.6}z" fill="${lg([[0, '#d9b07a'], [1, '#c89c66']])}"/>`, 'paper');
  s += f(`<path d="M${x + w} ${y - h}l${d} ${-d * 0.6}v${h}l${-d} ${d * 0.6}z" fill="#9a7244"/>`, 'paper');
  s += f(`<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${vgrad('#c4925a', 0.06, -0.14)}"/>`, 'paper');
  s += `<path d="M${x + w / 2 + d / 2} ${y - h - d * 0.6}l${-d / 2} ${d * 0.3}V${y}" stroke="#d8c8a0" stroke-width="5" opacity=".85" fill="none"/>`;
  s += `<rect x="${x + 5}" y="${y - h + 6}" width="${w * 0.42}" height="${h * 0.42}" fill="#f6f4ee"/><path d="M${x + 7} ${y - h + 10}h${w * 0.32}M${x + 7} ${y - h + 13}h${w * 0.26}M${x + 7} ${y - h + 16}h${w * 0.3}" stroke="#3a3a3a" stroke-width=".6"/>`;
  return s;
}

// The screen of a phone showing an electronic invoice the DGII accepted: a short form and a big green tick
const scrInvoice = (w, h) => `<rect width="${w}" height="${h}" fill="#f4f6f8"/><rect width="${w}" height="${h * 0.16}" fill="#1f4a7a"/>`
  + label(w / 2, h * 0.11, 'e-CF', h * 0.075, '#ffffff')
  + Array.from({ length: 6 }, (_, i) => `<rect x="${w * 0.12}" y="${n1(h * (0.22 + i * 0.055))}" width="${n1(w * (i % 2 ? 0.5 : 0.68))}" height="${n1(h * 0.018)}" fill="#7a828a"/><rect x="${w * 0.74}" y="${n1(h * (0.22 + i * 0.055))}" width="${w * 0.14}" height="${n1(h * 0.018)}" fill="#3a4048"/>`).join('')
  + `<path d="M${w * 0.12} ${h * 0.56}H${w * 0.88}" stroke="#b8c0c8" stroke-width="1"/>`
  + `<circle cx="${w / 2}" cy="${h * 0.73}" r="${w * 0.2}" fill="#2a9a4a"/><path d="M${w * 0.4} ${h * 0.73}l${w * 0.07} ${w * 0.07}l${w * 0.14} ${-w * 0.15}" stroke="#fff" stroke-width="${w * 0.055}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  + label(w / 2, h * 0.92, 'ACEPTADO', h * 0.045, '#2a7a3a');
// A paint can, a pipe rack and a hardware wall
const paintCan = (x, y, s = 1, c = '#2a6a9a') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-9" y="-22" width="18" height="22" fill="${cyl('#c9ced2', 0.4)}"/><rect x="-9" y="-17" width="18" height="11" fill="${cyl(c, 0.35)}"/><ellipse cx="0" cy="-22" rx="9" ry="2" fill="#aeb4b8"/></g>`;

module.exports = {
  // Ley 168-21 de Aduanas: the arrivals customs bench: an open suitcase with folded clothes and a wrapped Christmas
  // gift, a courier box beside it, the two lanes' hanging signs (NADA QUE DECLARAR, DECLARAR) and ADUANA on the wall
  'ley-168-21-aduanas': ['indoor', () => k.room({ wall: '#dcd8cc', floorY: 214, floor: 'granito', floorCol: '#c2bcb0' })
    + rect(0, 0, 480, 30, lg([[0, '#9aa0a2'], [1, '#c8ccca']])) + Array.from({ length: 5 }, (_, i) => rect(30 + i * 96, 12, 60, 6, '#fbfbf2', 'opacity=".9"')).join('')
    + rect(150, 52, 180, 30, vgrad('#2a3a4a', 0.1, -0.1)) + label(240, 74, 'ADUANA', 20, '#f2f0e8', 'letter-spacing="3"')
    + hangSign(14, 40, 128, 24, 'NADA QUE DECLARAR', '#2a8a4a', '#ffffff', 8.4) + hangSign(352, 40, 102, 24, 'DECLARAR', '#b81a1a', '#ffffff', 11)
    + k.f(`<rect x="0" y="94" width="480" height="70" fill="${lg([[0, '#3a4a58'], [1, '#2a3640']])}"/>`, 'grit') + Array.from({ length: 6 }, (_, i) => rect(i * 82, 94, 4, 70, '#8a9298')).join('')
    + `<rect y="94" width="480" height="70" fill="${lg([[0, '#9ab8c8', 0.25], [1, '#9ab8c8', 0]], 0, 0, 1, 0)}"/>` + k.palma(70, 176, 0.42) + k.palma(410, 180, 0.36)
    + k.suitcase(62, 262, 0.9, '#8a1f1a') + k.stanchion(420, 236, 1.3) + k.stanchion(470, 236, 1.3) + `<path d="M420 210Q445 216 470 210" stroke="#1f3a7a" stroke-width="3" fill="none"/>`
    + steelBench(120, 214, 290) + openCase(150, 212, 160, 32, '#2a4a6a') + parcel(330, 212, 40, 28, 12) + k.passport(116, 206, -70, 0.5)
    + k.owl(395, 213, 0.44, true)],

  // Ley 32-23 de Facturación Electrónica: a ferretería counter seen close: a phone on its stand shows the e-invoice with
  // the green tick, a short paper copy beside it, paint cans and pipes on the wall behind, a cement sack on the counter
  'ley-32-23-facturacion-electronica': ['indoor', () => k.room({ wall: '#e6d8b8', floorY: 300, floor: 'tile' })
    + rect(20, 20, 240, 140, '#c9a878') + Array.from({ length: 200 }, (_, i) => `<circle cx="${30 + (i % 20) * 11.6}" cy="${30 + Math.floor(i / 20) * 13}" r="1.1" fill="#4a3220" opacity=".5"/>`).join('')
    + [[50, 60, '#b8c0c6'], [90, 60, '#c9a040'], [130, 60, '#b8c0c6'], [170, 60, '#8a9298'], [210, 60, '#c9a040']].map(([x, y, c], i) => `<path d="M${x} ${y}v${30 + (i % 2) * 14}" stroke="${c}" stroke-width="${i % 2 ? 3 : 5}" stroke-linecap="round"/><rect x="${x - 6}" y="${y - 4}" width="12" height="8" rx="1" fill="${cyl('#3a3c3e', 0.3)}"/>`).join('')
    + rect(20, 112, 240, 5, vgrad('#7a5a3a')) + [40, 66, 92, 118, 144, 170, 196, 222, 246].map((x, i) => paintCan(x, 112, 1, ['#2a6a9a', '#c8281a', '#f2f2ec', '#3a8a4a', '#e8c030'][i % 5])).join('')
    + rect(20, 154, 240, 5, vgrad('#7a5a3a')) + [36, 60, 84, 108].map((x) => `<rect x="${x}" y="126" width="20" height="28" rx="2" fill="${cyl('#d8d2c2', 0.3)}"/>`).join('')
    + Array.from({ length: 7 }, (_, i) => `<rect x="300" y="${34 + i * 9}" width="170" height="7" rx="3.5" fill="${cyl(i % 3 ? '#f0f0ec' : '#d9dee2', 0.25)}" transform="rotate(${-2 + i * 0.4} 300 ${34 + i * 9})"/>`).join('')
    + rect(290, 30, 6, 140, vgrad('#6a4a2e')) + rect(290, 100, 190, 4, vgrad('#6a4a2e'))
    + k.sack(330, 168, 1.1, '#9a9a92', 'CEMENTO') + k.sack(380, 170, 1.1, '#a3a39a', 'CEMENTO') + k.sack(430, 168, 1.1, '#9a9a92', 'CEMENTO')
    + f(`<rect y="172" width="480" height="128" fill="${lg([[0, '#8a5a32'], [1, '#5a361c']])}"/>`, 'wood', 'mt') + rect(0, 172, 480, 3, '#3a2010', 'opacity=".7"')
    + rect(0, 175, 480, 125, lg([[0, '#fff1d0', 0], [1, '#fff1d0', 0.08]], 0, 0, 1, 0))
    + shadow(232, 262, 46, 7, 0.45) + `<path d="M206 262l14-26h24l14 26z" fill="${cyl('#2a2c30', 0.3)}"/>`
    + k.phone(198, 96, 70, 140, scrInvoice(64, 130), 0)
    + k.paper(300, 200, 46, 70, 8, { lines: 8, title: true }) + k.pen(130, 250, 50, -18)
    + k.owl(410, 262, 0.44, true)],

  // Ley 122-05 de Asociaciones sin Fines de Lucro: a barrio assembly about to start under a zinc-roofed enramada: rows
  // of white plastic chairs, the board's table with the open minutes book, an ASAMBLEA sign, a mango tree and casitas
  'ley-122-05-asociaciones-sin-fines-de-lucro': ['golden', () => k.sky() + k.cloud(120, 54, 120, 30) + k.cloud(380, 40, 80, 22) + k.cordillera(170)
    + k.ground(206, 'concrete')
    + k.building({ x: 20, y: 214, w: 96, h: 58, paint: '#9ac8c0', roof: 'zinc', wood: true, win: 'persiana', winCol: '#c8603a' })
    + k.building({ x: 344, y: 212, w: 110, h: 62, paint: '#f0c07a', roof: 'zinc', win: 'persiana', winCol: '#2a7a8a' })
    + k.mango(430, 236, 0.9)
    // the enramada: posts and a sloped zinc roof seen from below
    + [96, 384].map((x) => `<rect x="${x - 3}" y="118" width="6" height="${248 - 118}" fill="${vgrad('#7a5a3a')}"/>`).join('')
    + f(`<path d="M74 122L240 96L406 122L396 132H84z" fill="${lg([[0, '#b4bcc2'], [1, '#7d878e']])}"/>`, 'rust', 'grit') + Array.from({ length: 22 }, (_, i) => `<path d="M${84 + i * 14.6} 132L${n1(240 + (i - 10.5) * 7.2)} 98" stroke="#5a646a" stroke-width=".6" opacity=".5"/>`).join('')
    + rect(84, 132, 312, 6, '#000', 'opacity=".25" filter="url(#b3)"')
    + [0, 1, 2].map((r) => [0, 1, 2, 3, 4, 5].map((c) => k.plasticChair(128 + c * 46 + (r % 2) * 8, 180 + r * 20, 0.62 + r * 0.06)).join('')).join('')
    + k.signBoard(184, 140, 112, 22, 'ASAMBLEA', { posts: false, bg: '#f4efe6', fg: '#1f4a7a', size: 13 })
    + k.table(150, 262, 190, { depth: 14, col: '#6a4226' }) + k.openBook(206, 252, 84, 32, '#2a4a6a') + k.pen(262, 256, 30, -10)
    + k.cup(178, 256, 0.8) + k.archiveBox(300, 254, 34, 20, false)
    + k.owl(320, 234, 0.44, true)],
};
