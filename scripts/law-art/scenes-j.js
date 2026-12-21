// Scenes, one per law id: [time of day, () => svg body]. See kit.js for the pieces and the light.
'use strict';
const k = require('./kit');
const { n1, shade, lg, cyl, vgrad, f, shadow } = k;

const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
const label = (x, y, s, size, fill, extra = '') => `<text x="${x}" y="${y}" font-family="DejaVu Sans, Arial" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="middle"${extra ? ' ' + extra : ''}>${s}</text>`;
const zoom = (z, cx, cy, svg) => `<g transform="translate(${cx} ${cy}) scale(${z}) translate(${-cx} ${-cy})">${svg}</g>`;

// A sale deed lying on a table, seen from above at a slant: a title, lines of text and TWO signature lines at the
// bottom, one already signed and one still empty, waiting for the other spouse
function deed(x, y, w = 120, h = 92, rot = -4) {
  let s = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(1 .7)"><rect x="3" y="5" width="${w}" height="${h}" fill="#000" opacity=".3" filter="url(#b2)"/>`;
  s += f(`<rect width="${w}" height="${h}" fill="${vgrad('#fbf7ec', 0.03, -0.06)}"/>`, 'paper');
  s += label(w / 2, 13, 'CONTRATO DE VENTA', 7.4, '#2a2a3a', 'letter-spacing=".6"');
  for (let i = 0; i < 7; i++) s += rect(10, 20 + i * 6.4, w - 20 - (i === 6 ? 30 : (i * 7) % 14), 1.8, '#4a4e5a', 'opacity=".55"');
  // the two signature lines
  s += `<path d="M10 ${h - 14}h${w / 2 - 18}M${w / 2 + 8} ${h - 14}h${w / 2 - 18}" stroke="#2a2a2a" stroke-width=".9"/>`;
  s += `<path d="M14 ${h - 17}q6-9 10-2t8-3q4-6 7 1t9-4" stroke="#1f3a7a" stroke-width="1.3" fill="none"/>`;
  s += rect(14, h - 10, w / 2 - 26, 1.4, '#6a6e7a', 'opacity=".6"') + rect(w / 2 + 12, h - 10, w / 2 - 26, 1.4, '#6a6e7a', 'opacity=".6"');
  return s + '</g>';
}
// A small wooden shack (rancho de tablas) with a rusty zinc lean-to roof, put up overnight on someone else's land
function rancho(x, y, w = 70, h = 46) {
  let s = shadow(x + w / 2, y + 2, w / 2 + 12, 5, 0.45);
  s += f(`<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${lg([[0, '#8a6a44'], [1, '#6a4e30']], 0, 0, 1, 0)}"/>`, 'woodv', 'grit');
  for (let i = 1; i < w / 9; i++) s += `<path d="M${n1(x + i * 9)} ${y - h}v${h}" stroke="#2a1a0c" stroke-width=".8" opacity=".55"/>`;
  s += rect(x + w * 0.58, y - h * 0.78, w * 0.24, h * 0.78, '#2a1a0e');
  s += f(`<path d="M${x - 8} ${y - h + 2}L${x + w + 8} ${y - h - 12}L${x + w + 10} ${y - h - 6}L${x - 6} ${y - h + 8}z" fill="${lg([[0, '#a8742e'], [0.5, '#8a8a86'], [1, '#7a4a22']], 0, 0, 1, 0)}"/>`, 'rust', 'grit');
  for (let i = 0; i < 8; i++) s += `<path d="M${n1(x - 6 + i * (w + 14) / 8)} ${n1(y - h + 6 - i * 1.8)}l2-6" stroke="#4a3a2a" stroke-width=".5" opacity=".5"/>`;
  return s;
}
// A cadastre map pinned to a board: parcels in soft colours with thin lot lines, one parcel marked in red
function cadastre(x, y, w = 150, h = 100) {
  let s = `<rect x="${x + 3}" y="${y + 4}" width="${w}" height="${h}" fill="#000" opacity=".3" filter="url(#b2)"/>`;
  s += f(rect(x, y, w, h, vgrad('#f2ead2', 0.03, -0.08)), 'paper');
  const pal = ['#d9e4c0', '#e8d9b0', '#cfdcd8', '#e4cfc0', '#dfe0b8', '#d4e2c8'];
  // a grid of corners pushed about a little, so the lots are uneven like real parcels
  const cols = 7, rows = 5, j = [3, -4, 5, -2, 4, -5, 2, -3, 5, -1, -4, 3];
  const P = (c, r) => [x + 8 + c * (w - 16) / cols + (c > 0 && c < cols ? j[(c * 5 + r * 3) % 12] : 0), y + 8 + r * (h - 16) / rows + (r > 0 && r < rows ? j[(c * 7 + r) % 12] * 0.7 : 0)];
  let i = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const q = [P(c, r), P(c + 1, r), P(c + 1, r + 1), P(c, r + 1)].map(([a, b]) => `${n1(a)} ${n1(b)}`).join('L');
    const mark = r === 2 && c === 3;
    s += `<path d="M${q}z" fill="${pal[(i++ * 5) % 6]}" stroke="${mark ? '#c8141e' : '#6a5a3a'}" stroke-width="${mark ? 1.8 : 0.6}"/>`;
    if (!mark && (c + r) % 3 === 0) { const [a, b] = P(c, r); s += `<text x="${n1(a + 5)}" y="${n1(b + 9)}" font-family="DejaVu Sans, Arial" font-size="5" fill="#5a4a3a" opacity=".8">${100 + c * 7 + r * 13}</text>`; }
  }
  // a road and a river across the parcels
  s += `<path d="M${x + 8} ${y + h * 0.42}L${x + w - 8} ${y + h * 0.36}" stroke="#f6f2e6" stroke-width="4"/><path d="M${x + 8} ${y + h * 0.42}L${x + w - 8} ${y + h * 0.36}" stroke="#8a7a5a" stroke-width=".5" stroke-dasharray="3 2"/>`;
  s += `<path d="M${x + 8} ${y + h * 0.82}Q${x + w * 0.4} ${y + h * 0.66} ${x + w - 8} ${y + h * 0.86}" stroke="#7aaac8" stroke-width="4" fill="none" opacity=".85"/>`;
  s += `<path d="M${x + w - 22} ${y + 12}l4 10l4-10m-4 10v-12" stroke="#3a3428" stroke-width="1" fill="none"/>`;
  return s + `<circle cx="${x + 6}" cy="${y + 5}" r="2" fill="${cyl('#c8141e')}"/><circle cx="${x + w - 6}" cy="${y + 5}" r="2" fill="${cyl('#c8141e')}"/>`;
}
// A document lying flat on the table: a heading, lines, a round stamp and a signature
function flatDoc(x, y, w, h, rot, title) {
  let s = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(1 .62)"><rect x="3" y="5" width="${w}" height="${h}" fill="#000" opacity=".3" filter="url(#b2)"/>`;
  s += f(`<rect width="${w}" height="${h}" fill="${vgrad('#fbf7ec', 0.03, -0.06)}"/>`, 'paper');
  s += label(w / 2, 13, title, 7.6, '#2a2a3a', 'letter-spacing=".6"');
  for (let i = 0; i < 7; i++) s += rect(10, 20 + i * 6.6, w - 20 - ((i * 9) % 22), 1.8, '#4a4e5a', 'opacity=".55"');
  s += `<circle cx="${w - 24}" cy="${h - 18}" r="10" fill="none" stroke="#1f3a7a" stroke-width="1.4" opacity=".8"/><circle cx="${w - 24}" cy="${h - 18}" r="6.5" fill="none" stroke="#1f3a7a" stroke-width=".7" opacity=".7"/>`;
  s += `<path d="M12 ${h - 14}q6-9 10-2t8-3q4-6 7 1t9-4" stroke="#1f3a7a" stroke-width="1.3" fill="none"/>`;
  return s + '</g>';
}

module.exports = {
  // Ley 189-01, los bienes en el matrimonio: the porch of a couple's block casita with a zinc roof at golden hour: two
  // mecedoras side by side, and on the little table the sale deed with two signature lines (one signed, one empty),
  // the two wedding rings and the house keys
  'ley-189-01-bienes-en-el-matrimonio': ['golden', () => k.sky() + k.cloud(90, 50, 100, 26) + k.cordillera(168)
    + k.ground(212, 'grass') + k.palma(36, 220, 0.8) + k.flamboyan(440, 214, 0.75)
    + zoom(1.25, 240, 300,
      k.building({ x: 120, y: 252, w: 250, h: 92, paint: '#9ad0c0', roof: 'zinc', win: 'persiana', winCol: '#c86a3a', door: 'wood' })
      + rect(100, 252, 290, 10, vgrad('#c9c2b2')) + [112, 378].map((x) => rect(x - 3, 150, 6, 104, vgrad('#e8e2d4'))).join('')
      + k.mecedora(170, 252, 0.9) + k.mecedora(222, 252, 0.9, true) + k.pottedPlant(358, 252, 0.8))
    + k.table(196, 300, 270, { depth: 56, col: '#6a4226', legs: false })
    + deed(250, 238, 110, 80, -3) + k.pen(346, 286, 34, -16) + k.rings(400, 262, 9, 1.2) + k.keys(222, 270, 0.85, 14)
    + k.owl(452, 268, 0.44, true)],

  // Ley 5869, violación de propiedad: a cacao and plantain plot below the Cordillera, barbed wire around it, a
  // PROPIEDAD PRIVADA sign on a post, and in the lower corner a rancho de tablas and fresh stakes put up by intruders
  'ley-5869-violacion-de-propiedad': ['morning', () => k.sky() + k.cloud(140, 56, 120, 30) + k.cloud(360, 38, 80, 22) + k.cordillera(172, '#3e6a30')
    + k.ground(206, 'grass')
    + [30, 90, 150, 380, 440].map((x, i) => k.plantain(x, 214 + (i % 2) * 6, 0.7 + (i % 3) * 0.08, i % 2 === 0)).join('')
    + k.mango(250, 214, 0.75, false)
    + k.ground(236, 'soil') + k.blades(236, 300, 140)
    + k.alambrada(0, 480, 248, 26)
    + k.signBoard(36, 196, 92, 20, 'PROPIEDAD PRIVADA', { size: 7.6, fg: '#b81a1a' })
    + `<path d="M230 266L254 270L278 266M404 266L430 270" stroke="#c8141e" stroke-width="1" opacity=".75" fill="none"/>`
    + [230, 254, 278, 404, 430].map((x, i) => k.stake(x, 286 + (i % 2) * 4, 0.9)).join('') + rancho(300, 282, 76, 48)
    + k.owl(150, 250, 0.42)],

  // Ley 1832, Bienes Nacionales: an office with a big cadastre map on the wall, a table with title deeds, an archive box
  // of expedientes, the keys of a State house with its tag, a rubber stamp, and a window onto royal palms
  'ley-1832-bienes-nacionales': ['indoor', () => k.room({ wall: '#e4dcc6', floorY: 236, floor: 'granito', floorCol: '#bdb6a8' })
    + k.wallWindow(330, 40, 120, 96, k.sky() + k.palma(360, 170, 0.4) + k.palma(420, 176, 0.34) + k.building({ x: 360, y: 150, w: 70, h: 40, paint: '#f0e6d0', roof: 'flat' }), '#f4efe6', '#2a6a5a')
    + cadastre(40, 30, 200, 130) + rect(36, 26, 208, 4, vgrad('#6a4a2e')) + label(140, 178, 'CATASTRO DE BIENES DEL ESTADO', 8.4, '#3a3428', 'letter-spacing=".8"')
    + k.cabinet(262, 236, 50, 110, false, '#6a7a7e')
    + k.table(70, 262, 320, { depth: 16, col: '#5a3a22' })
    + flatDoc(112, 236, 96, 74, -5, 'TÍTULO') + flatDoc(196, 240, 96, 74, 4, 'ARRENDAMIENTO')
    + k.archiveBox(300, 250, 50, 30, true) + k.expediente(260, 258, 70, 12, -3) + k.stampTool(96, 252, 1)
    + k.keys(276, 238, 1, 18) + `<path d="M292 244l10 8" stroke="#8a6a3a" stroke-width=".8"/><rect x="300" y="248" width="16" height="10" rx="1.5" fill="#f2e2b0" transform="rotate(30 308 253)"/>`
    + k.owl(410, 262, 0.44, true)],
};
