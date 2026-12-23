// Scenes, one per law id: [time of day, () => svg body]. See kit.js for the pieces and the light.
'use strict';
const k = require('./kit');
const { n1, shade, lg, cyl, vgrad, f, shadow } = k;

const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
const label = (x, y, s, size, fill, extra = '') => `<text x="${x}" y="${y}" font-family="DejaVu Sans, Arial" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="middle"${extra ? ' ' + extra : ''}>${s}</text>`;

// An organisation chart pinned on the wall: one box on top, three under it, six under those, joined by lines
function orgChart(x, y, w, h) {
  let s = `<rect x="${x + 3}" y="${y + 4}" width="${w}" height="${h}" fill="#000" opacity=".25" filter="url(#b2)"/>`;
  s += f(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fbf8f0"/>`, 'paper');
  const box = (cx, cy, bw, bh, c) => f(`<rect x="${n1(cx - bw / 2)}" y="${n1(cy - bh / 2)}" width="${n1(bw)}" height="${n1(bh)}" rx="1.5" fill="${vgrad(c, 0.1, -0.1)}"/>`, 'grit')
    + `<rect x="${n1(cx - bw * 0.32)}" y="${n1(cy - 1)}" width="${n1(bw * 0.64)}" height="1.6" fill="#fff" opacity=".8"/>`;
  const top = [x + w / 2, y + h * 0.17], mid = [0.2, 0.5, 0.8].map((t) => [x + w * t, y + h * 0.47]), low = [0.1, 0.26, 0.42, 0.58, 0.74, 0.9].map((t) => [x + w * t, y + h * 0.78]);
  const st = 'stroke="#4a5058" stroke-width="1.1" fill="none"';
  s += `<path d="M${n1(top[0])} ${n1(top[1])}V${n1(y + h * 0.33)}M${n1(mid[0][0])} ${n1(y + h * 0.33)}H${n1(mid[2][0])}${mid.map(([mx, my]) => `M${n1(mx)} ${n1(y + h * 0.33)}V${n1(my)}`).join('')}" ${st}/>`;
  mid.forEach(([mx], i) => { const a = low[i * 2][0], b = low[i * 2 + 1][0]; s += `<path d="M${n1(mx)} ${n1(y + h * 0.47)}V${n1(y + h * 0.63)}M${n1(a)} ${n1(y + h * 0.63)}H${n1(b)}M${n1(a)} ${n1(y + h * 0.63)}V${n1(y + h * 0.78)}M${n1(b)} ${n1(y + h * 0.63)}V${n1(y + h * 0.78)}" ${st}/>`; });
  s += box(top[0], top[1], w * 0.26, h * 0.15, '#1f4a7a');
  s += mid.map(([mx, my]) => box(mx, my, w * 0.22, h * 0.13, '#2a7a8a')).join('');
  s += low.map(([lx, ly]) => box(lx, ly, w * 0.13, h * 0.12, '#c8902a')).join('');
  s += `<circle cx="${x + 6}" cy="${y + 5}" r="2" fill="#b81a1a"/><circle cx="${x + w - 6}" cy="${y + 5}" r="2" fill="#b81a1a"/>`;
  return s;
}
// A service window in a counter wall: glass, a number above, the speaking slot
function serviceWindow(x, y, w, h, n) {
  let s = rect(x - 4, y - 4, w + 8, h + 8, vgrad('#c9ccc8', 0.06, -0.12));
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${lg([[0, '#9ab4bc'], [1, '#6a8a94']])}"/>`;
  s += `<path d="M${x} ${y}L${x + w * 0.5} ${y}L${x} ${y + h * 0.7}z" fill="#fff" opacity=".18"/>`;
  s += rect(x + w * 0.3, y + h - 6, w * 0.4, 4, '#2a3a40', 'opacity=".6"');
  s += rect(x + w / 2 - 9, y - 20, 18, 14, vgrad('#1f4a7a', 0.1, -0.1)) + label(x + w / 2, y - 9, n, 10, '#ffffff');
  return s;
}

module.exports = {
  // Ley 247-12 Orgánica de la Administración Pública: a public office's waiting room: the organisation chart of the
  // State on the wall, ATENCIÓN AL CIUDADANO over three service windows, the turn board, a row of plastic chairs,
  // a stamped letter and a folder on the counter, palms through the window; Leo waits on the counter
  'ley-247-12-administracion-publica': ['indoor', () => k.room({ wall: '#e8e0cc', floorY: 222, floor: 'granito', floorCol: '#c6c0b2' })
    + k.wallWindow(22, 46, 92, 96, k.sky() + k.palma(40, 140, 0.5) + k.palma(80, 150, 0.36), '#f4efe6', '#2a7a8a')
    + orgChart(136, 34, 150, 104)
    + rect(300, 28, 174, 26, vgrad('#1f4a7a', 0.1, -0.12)) + label(387, 46, 'ATENCIÓN AL CIUDADANO', 10, '#f4f0e6', 'letter-spacing=".5"')
    + rect(318, 62, 136, 24, '#111418') + label(352, 79, 'TURNO', 9, '#e8c030') + label(412, 80, '027', 15, '#e8402a', 'letter-spacing="2"')
    // the counter wall with its windows
    + f(rect(300, 96, 180, 126, vgrad('#d8d2c2', 0.06, -0.1)), 'grit')
    + serviceWindow(312, 122, 40, 52, '1') + serviceWindow(368, 122, 40, 52, '2') + serviceWindow(424, 122, 40, 52, '3')
    + f(`<path d="M290 182h190v12H290z" fill="${lg([[0, '#9a7a52'], [1, '#6a4a2a']])}"/>`, 'wood') + rect(290, 194, 190, 28, vgrad('#b8ad98', 0.05, -0.15))
    + k.paper(330, 162, 34, 20, -6, { lines: 4, title: true, stamp: '#1f3a7a' }) + k.expediente(372, 172, 44, 9, 3) + k.stampTool(428, 182, 0.8)
    + k.owl(462, 182, 0.34, true)
    // the waiting chairs and a plant
    + [0, 1, 2, 3].map((i) => k.plasticChair(60 + i * 40, 262, 1.05, '#3a6a9a')).join('')
    + [0, 1, 2, 3].map((i) => k.plasticChair(48 + i * 46, 296, 1.25, '#3a6a9a')).join('')
    + k.pottedPlant(266, 286, 1.1) + k.clock(214, 172, 12, [9, 5])
    + `<rect y="222" width="480" height="78" fill="${lg([[0, '#fff6dc', 0.08], [1, '#fff6dc', 0]])}"/>`],

  // Ley 18-24 de la Cámara de Cuentas: an auditor's desk by the window: the open ledger of accounts with a magnifying
  // glass over its columns, invoices, a calculator with its paper tape, archive boxes marked AUDITORÍA; outside, the
  // public works being checked: a half-built school with scaffolding, block piles and a sand heap. Leo on the boxes
  'ley-18-24-camara-de-cuentas': ['indoor', () => k.room({ wall: '#dcd4bf', floorY: 250, floor: 'tile', floorCol: '#b8a88a' })
    + k.wallWindow(150, 22, 250, 138, k.sky() + k.cloud(260, 50, 70, 16) + k.cordillera(110) + k.ground(128, 'grass')
      + `<rect x="196" y="82" width="140" height="50" fill="${vgrad('#bdb6a8', 0.06, -0.12)}"/>` + Array.from({ length: 5 }, (_, i) => rect(204 + i * 27, 94, 14, 16, '#3a3c40', 'opacity=".75"')).join('')
      + k.scaffold(300, 132, 52, 60) + k.blocks(214, 140, 2, 3) + `<path d="M246 142q22-26 44 0z" fill="${lg([[0, '#e0c890'], [1, '#b89a5a']])}"/>`
      + k.signBoard(166, 96, 30, 14, 'OBRA', { bg: '#f4efe6', fg: '#1f4a7a', size: 7 }) + k.palma(380, 150, 0.4), '#f4efe6', '#7a5a3a')
    + k.cabinet(26, 250, 58, 118, true, '#6f7d80')
    + k.archiveBox(416, 250, 50, 34) + k.archiveBox(420, 216, 46, 30)
    + label(441, 238, 'AUDITORÍA', 6.4, '#3a2a1a') + label(443, 205, 'AUDITORÍA', 6, '#3a2a1a')
    + k.owl(446, 186, 0.36, true)
    // the desk, seen close, with the ledger and the tools of the audit
    + f(`<path d="M92 196h300l28 40H64z" fill="${lg([[0, '#7a4e2c'], [1, '#5a3418']])}"/>`, 'wood') + rect(64, 236, 356, 12, vgrad('#4a2a14', 0.1, -0.2))
    + k.openBook(156, 200, 150, 30, '#1f3a5a')
    + Array.from({ length: 6 }, (_, i) => `<path d="M${170 + i * 2} ${206 + i * 3.4}h${48 - i}M${240} ${206 + i * 3.4}h${50 - i}" stroke="#3a3a3a" stroke-width=".7" opacity=".6"/>`).join('')
    + `<path d="M204 204v22M276 204v22" stroke="#b81a1a" stroke-width=".6" opacity=".6"/>`
    + `<g transform="translate(262 214) rotate(-25)"><rect x="12" y="-3" width="34" height="6" rx="3" fill="${cyl('#2a2420', 0.4)}"/><circle r="14" fill="#cfe6ee" opacity=".35"/><circle r="14" fill="none" stroke="${cyl('#3a3a3a', 0.4)}" stroke-width="3"/><path d="M-8-6a10 10 0 0 1 8-6" stroke="#fff" stroke-width="1.6" opacity=".7" fill="none"/></g>`
    + k.paper(312, 200, 34, 26, 8, { lines: 5, title: true }) + k.paper(324, 206, 34, 26, -4, { lines: 5, title: true, sig: true })
    + `<path d="M108 206q10 8 30 6q14-2 12 10" stroke="#f6f2e6" stroke-width="6" fill="none"/>` + k.calculator(100, 206, 0.75)
    + k.pen(380, 230, 34, -20) + k.cup(372, 214, 0.8)
    + `<rect y="250" width="480" height="50" fill="${lg([[0, '#000', 0.18], [1, '#000', 0]])}"/>`],
};
