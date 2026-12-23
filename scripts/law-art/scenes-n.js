// Scenes, one per law id: [time of day, () => svg body]. See kit.js for the pieces and the light.
'use strict';
const k = require('./kit');
const { R, n1, shade, lg, cyl, vgrad, f, shadow } = k;

// ---- Small pieces this file needs that the kit does not have
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
const label = (x, y, s, size, fill, extra = '') => `<text x="${x}" y="${y}" font-family="DejaVu Sans, Arial" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="middle"${extra ? ' ' + extra : ''}>${s}</text>`;


// A tall shelf of bound registry volumes (libros de registro): big spines in leather tones with a gilt band and a year
function registryShelf(x, y, w, h, rows = 3, years = []) {
  let s = f(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${vgrad('#4a2e18', -0.05, -0.3)}"/>`, 'wood');
  const rh = h / rows; let k = 0;
  for (let r = 0; r < rows; r++) {
    const top = y + r * rh + 4, by = y + (r + 1) * rh - 4;
    s += `<rect x="${x}" y="${top - 4}" width="${w}" height="${rh}" fill="#000" opacity=".18"/>`;
    for (let bx = x + 4; bx < x + w - 14;) {
      const bw = R(11, 15), bh = R(rh * 0.74, rh * 0.9), c = ['#5a1f16', '#3a2a1a', '#6a3a1a', '#2a3a2a', '#4a1a1a', '#5a4a2a'][k % 6];
      s += f(`<rect x="${n1(bx)}" y="${n1(by - bh)}" width="${n1(bw)}" height="${n1(bh)}" fill="${cyl(c, 0.35)}"/>`, 'grit');
      s += `<rect x="${n1(bx)}" y="${n1(by - bh + 6)}" width="${n1(bw)}" height="2" fill="#c9a040" opacity=".8"/><rect x="${n1(bx)}" y="${n1(by - 10)}" width="${n1(bw)}" height="2" fill="#c9a040" opacity=".7"/>`;
      if (years[k]) s += `<text x="${n1(bx + bw / 2 + 2)}" y="${n1(by - bh / 2)}" font-family="DejaVu Serif, Georgia" font-size="6.5" fill="#e8d08a" text-anchor="middle" transform="rotate(-90 ${n1(bx + bw / 2 + 2)} ${n1(by - bh / 2)})">${years[k]}</text>`;
      bx += bw + R(0.5, 1.5); k++;
    }
    s += `<rect x="${x}" y="${n1(by)}" width="${w}" height="5" fill="${vgrad('#6a4426', 0.1, -0.2)}"/>`;
  }
  return s;
}
// A big registry book lying open on the counter, its two pages ruled in columns with entries written by hand
function bigRegister(x, y, w = 150, h = 56) {
  let s = shadow(x + w / 2, y + h + 2, w / 2 + 8, 4, 0.45);
  s += f(`<path d="M${x - 4} ${y + h + 2}L${x - 2} ${y - 2}H${x + w + 2}L${x + w + 4} ${y + h + 2}z" fill="${vgrad('#4a1a12', 0.1, -0.2)}"/>`, 'grit');
  s += f(`<path d="M${x} ${y + 3}Q${x + w / 4} ${y - 3} ${x + w / 2} ${y + 2}Q${x + w * 0.75} ${y - 3} ${x + w} ${y + 3}V${y + h}Q${x + w * 0.75} ${y + h - 4} ${x + w / 2} ${y + h}Q${x + w / 4} ${y + h - 4} ${x} ${y + h}z" fill="${lg([[0, '#efe6cc'], [0.48, '#d8ccaa'], [0.52, '#d8ccaa'], [1, '#f2ead2']], 0, 0, 1, 0)}"/>`, 'paper');
  for (let i = 0; i < 8; i++) {
    const yy = y + 9 + i * 5.6;
    s += `<path d="M${x + 5} ${n1(yy)}H${x + w / 2 - 4}M${x + w / 2 + 4} ${n1(yy)}H${x + w - 5}" stroke="#a89a78" stroke-width=".4"/>`;
    if (i < 7) s += `<path d="M${x + 7} ${n1(yy + 3.6)}q3-2 6 0t6 0t6 0q6-1 ${n1(R(10, 30))} 0M${x + w / 2 + 7} ${n1(yy + 3.6)}q3-2 6 0t6 0q8-1 ${n1(R(14, 34))} 0" stroke="#2a2f5a" stroke-width=".6" fill="none" opacity=".85"/>`;
  }
  s += `<path d="M${x + 22} ${y + 4}V${y + h - 2}M${x + w / 2 + 22} ${y + 4}V${y + h - 2}" stroke="#b87a6a" stroke-width=".5"/>`;
  return s;
}

// A fuel pump island: the pump body with its display, the hose hanging, on a concrete island
function fuelPump(x, y, s = 1, c = '#c8281a', grade = 'PREMIUM') {
  let g = shadow(0, 0, 26, 3, 0.45);
  g += f(`<rect x="-30" y="-6" width="60" height="6" fill="${vgrad('#c9c4b8', 0.1, -0.2)}"/>`, 'grit');
  g += f(`<rect x="-18" y="-72" width="36" height="66" rx="3" fill="${lg([[0, shade(c, 0.12)], [1, shade(c, -0.25)]], 0, 0, 1, 0)}"/>`, 'grit');
  g += `<rect x="-14" y="-66" width="28" height="18" rx="1.5" fill="#1a1e22"/><rect x="-12" y="-64" width="24" height="6" fill="#9ac86a" opacity=".85"/><rect x="-12" y="-56" width="24" height="5" fill="#9ac86a" opacity=".6"/>`;
  g += `<rect x="-14" y="-44" width="28" height="9" fill="#f4f0e6"/><text x="0" y="-37.5" font-family="DejaVu Sans, Arial" font-size="5.4" font-weight="700" fill="${c}" text-anchor="middle">${grade}</text>`;
  g += `<rect x="12" y="-32" width="6" height="12" rx="1.5" fill="#2a2a2a"/><path d="M18-26q14 4 10 26" stroke="#1a1a1a" stroke-width="2.2" fill="none"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
// The station's canopy on two columns, seen from the front
function canopy(x, w, y, h = 14) {
  let s = `<path d="M${x + 40} ${y + h}V252M${x + w - 40} ${y + h}V252" stroke="${cyl('#e8e4da', 0.3)}" stroke-width="9"/>`;
  s += f(rect(x, y, w, h, lg([[0, '#f4f2ec'], [1, '#c9c6be']])), 'grit') + rect(x, y + h - 4, w, 4, '#1f5a8a');
  s += `<rect x="${x}" y="${y + h}" width="${w}" height="6" fill="#000" opacity=".2" filter="url(#b2)"/>`;
  for (let i = 0; i < 4; i++) s += `<rect x="${x + 30 + i * (w - 60) / 3 - 8}" y="${y + h}" width="16" height="2.4" fill="#fffbe8"/>`;
  return s;
}
// The tall price board with three fuel rows and blank, plain digits
function priceBoard(x, y) {
  let s = `<path d="M${x} ${y}V${y + 120}" stroke="${cyl('#6a6e72', 0.4)}" stroke-width="6"/>`;
  s += f(rect(x - 34, y - 84, 68, 84, vgrad('#1f3a5a', 0.1, -0.15)), 'grit');
  [['PREMIUM', '#c8281a'], ['REGULAR', '#2a8a4a'], ['GASOIL', '#e8b020']].forEach(([t, c], i) => {
    const yy = y - 76 + i * 26;
    s += rect(x - 30, yy, 60, 22, '#0e1418') + rect(x - 30, yy, 4, 22, c);
    s += `<text x="${x - 23}" y="${yy + 8.5}" font-family="DejaVu Sans, Arial" font-size="6" font-weight="700" fill="#f2f0e8">${t}</text>`;
    s += `<text x="${x + 26}" y="${yy + 19}" font-family="DejaVu Sans Mono, monospace" font-size="10" fill="#ffb03a" text-anchor="end">RD$ ···</text>`;
  });
  return s;
}
// A household LPG cylinder (tanque de gas), painted, with its valve and handle ring
const gasTank = (x, y, s = 1, c = '#2a6a9a') => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 14, 2.5, 0.45)}<rect x="-12" y="-38" width="24" height="36" rx="10" fill="${cyl(c, 0.4)}"/><rect x="-12" y="-6" width="24" height="6" fill="${cyl('#3a3e42', 0.3)}"/><path d="M-8-38q8-8 16 0" stroke="${shade(c, -0.2)}" stroke-width="3" fill="none"/><rect x="-2.5" y="-46" width="5" height="8" fill="${cyl('#c9a040', 0.4)}"/></g>`;

module.exports = {
  // Ley 112-00 de impuesto a los combustibles: a small gas station at the edge of a country town at golden hour; the
  // pumps under the canopy, a motoconcho filling up, a guagua waiting its turn, the weekly price board with the three
  // fuels, a stack of household gas cylinders by the shop, royal palms and the hills behind
  'ley-112-00-impuesto-a-los-combustibles': ['golden', () => {
    return k.sky() + k.cloud(90, 46, 110, 22) + k.cloud(300, 30, 80, 16)
      + k.cordillera(168) + k.ground(204, 'concrete')
      + k.palma(30, 214, 0.8) + k.palma(456, 210, 0.9)
      + k.building({ x: 318, y: 238, w: 110, h: 56, paint: '#f2e2b8', roof: 'flat', win: 'glass', door: 'glass', nwin: 1, awning: '#1f5a8a', peel: false })
      + canopy(70, 250, 112)
      + fuelPump(150, 252, 1, '#c8281a', 'PREMIUM') + fuelPump(250, 252, 1, '#2a8a4a', 'REGULAR')
      + k.guagua(330, 286, 0.9)
      + k.moto(178, 264, 0.85, '#1f3a7a', true)
      + gasTank(418, 252, 0.8, '#2a6a9a') + gasTank(438, 254, 0.8, '#c8281a') + gasTank(428, 266, 0.85, '#2a6a9a')
      + priceBoard(40, 190)
      + k.owl(40, 106, 0.4, true);
  }],
  // Ley 2334 de 1885 de Registro de Actos: the counter of a town hall's Registro Civil y Conservaduría de Hipotecas;
  // tall shelves of bound registry volumes with their years since 1885, the big register open on the counter, a sales
  // contract just stamped with its date, the rubber stamp and ink pad, a window on the town square with its palms
  'ley-2334-registro-de-actos': ['indoor', () => {
    const outside = k.sky() + k.cloud(380, 80, 60, 14) + k.cordillera(124) + k.ground(134, 'concrete')
      + k.building({ x: 352, y: 160, w: 62, h: 44, paint: '#f2c27a', roof: 'zinc', rh: 10, nwin: 1, door: 'wood' })
      + k.palma(430, 166, 0.42) + k.flamboyan(345, 168, 0.32);
    return k.room({ wall: '#e6dcc2', floorY: 236, floor: 'granito', wainscot: '#7a8a7a' })
      + registryShelf(14, 40, 150, 180, 3, ['1885', '1886', '1890', '', '1902', '', '1920', '', '1944', '1961', '', '1978', '1985', '', '2002', '2009', '', '2017', '', '2025', '2026'])
      + k.wallWindow(330, 60, 132, 100, outside, '#f4efe6', '#3a7a6a')
      + rect(166, 28, 166, 42, vgrad('#1f3a5a', 0.1, -0.1)) + rect(169, 31, 160, 36, 'none', 'stroke="#e8e2d2" stroke-width=".8" opacity=".6"')
      + label(249, 46, 'REGISTRO CIVIL Y', 9.5, '#f2f0e8', 'letter-spacing=".6"') + label(249, 60, 'CONSERVADURÍA DE HIPOTECAS', 7.6, '#f2f0e8')
      + k.clock(250, 100, 14, [9, 40])
      // the counter, its top and its panelled front
      + f(`<path d="M0 196H480V206H0z" fill="${lg([[0, '#a8743e'], [1, '#7a4a22']])}"/>`, 'wood')
      + f(rect(0, 206, 480, 94, lg([[0, '#6a4022'], [1, '#4a2a14']])), 'wood', 'grit')
      + Array.from({ length: 6 }, (_, i) => rect(14 + i * 80, 218, 66, 70, 'none', 'stroke="#2a160a" stroke-width="1.2" opacity=".55"')).join('')
      + bigRegister(40, 150, 150, 46)
      + k.paper(232, 140, 66, 56, -4, { lines: 8, stamp: '#7a1f3a', sig: true })
      + k.stampTool(330, 198, 1.1, '#7a1f3a')
      + k.pen(220, 200, 38, -10, '#1a1a1a')
      + k.owl(410, 197, 0.42, true);
  }],
};
