// Scenes, one per law id: [time of day, () => svg body]. See kit.js for the pieces and the light.
'use strict';
const k = require('./kit');
const { n1, shade, lg, cyl, vgrad, f, shadow } = k;

// ---- Small pieces this file needs that the kit does not have
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
const label = (x, y, s, size, fill, extra = '') => `<text x="${x}" y="${y}" font-family="DejaVu Sans, Arial" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="middle"${extra ? ' ' + extra : ''}>${s}</text>`;

// A two-storey Victorian-Caribbean chamber house seen from the street: an arcade of arches below, tall shuttered doors
// and a wooden balcony above, a cornice with a painted name band. x, y: bottom left; w, h: the front.
function chamberHouse(x, y, w, h, paint = '#e9d9b0') {
  const top = y - h, mid = y - h * 0.52, side = 30;
  let s = k.cast(x - 6, y, w * 0.55, 40, 0.22);
  s += f(`<path d="M${x} ${y}V${top}l${-side} ${-side * 0.42}V${y - side * 0.42}z" fill="${lg([[0, shade(paint, -0.38)], [1, shade(paint, -0.5)]])}"/>`, 'mt', 'grit');
  s += f(rect(x, top, w, h, lg([[0, shade(paint, 0.05)], [0.6, paint], [1, shade(paint, -0.12)]])), 'mt', 'stain', 'grit');
  // cornice and parapet, the name band
  s += rect(x - 4, top - 8, w + 8, 10, vgrad('#f4efe6', 0.05, -0.15)) + rect(x - 4, top + 1, w + 8, 3, '#000', 'opacity=".2" filter="url(#b1)"');
  s += `<path d="M${x - 4} ${top - 8}l${-side} ${-side * 0.42}v10l${side} ${side * 0.42}z" fill="#bdb6a6"/>`;
  s += rect(x + w * 0.05, top + 8, w * 0.9, 18, vgrad('#1f4a6a', 0.1, -0.15)) + label(x + w / 2, top + 21, 'CÁMARA DE COMERCIO Y PRODUCCIÓN', 8.8, '#f4ecd4', 'letter-spacing=".6"');
  // upper floor: tall doors with green persianas
  const n = 5;
  for (let i = 0; i < n; i++) {
    const dx = x + (w / n) * (i + 0.5) - 11;
    s += rect(dx - 2, top + 34, 26, mid - top - 34, '#f4efe6');
    s += k.windowEl(dx, top + 36, 22, mid - top - 38, 'persiana', '#2a6a4a', '#f4efe6');
  }
  // balcony: floor slab, balusters, rail
  s += rect(x - 6, mid - 2, w + 12, 6, vgrad('#d9d2c2', 0.05, -0.2)) + rect(x - 6, mid + 4, w + 12, 4, '#000', 'opacity=".25" filter="url(#b1)"');
  for (let bx = x - 2; bx < x + w + 4; bx += 5) s += `<path d="M${bx} ${mid - 2}v-16" stroke="#f4efe6" stroke-width="1.6"/>`;
  s += `<path d="M${x - 6} ${mid - 18}h${w + 12}" stroke="#efe9dc" stroke-width="3"/>`;
  // arcade: arches with dark depth, a glass door in the middle one
  const na = 5, aw = w / na;
  for (let i = 0; i < na; i++) {
    const ax = x + i * aw + 5, ww = aw - 10, ay = mid + 14;
    s += `<path d="M${ax} ${y}V${ay + ww / 2}A${ww / 2} ${ww / 2} 0 0 1 ${ax + ww} ${ay + ww / 2}V${y}z" fill="${lg([[0, '#3a3024'], [1, '#5a4a36']])}"/>`;
    if (i === 2) s += `<rect x="${ax + 6}" y="${ay + ww / 2 - 2}" width="${ww - 12}" height="${y - ay - ww / 2 + 2}" fill="${lg([[0, '#2a3a48'], [0.5, '#6a8a9a'], [1, '#1f2a33']], 0, 0, 1, 1)}"/><path d="M${ax + ww / 2} ${ay + ww / 2 - 2}V${y}" stroke="#d9d2c2" stroke-width="1.2"/>`;
    else s += `<rect x="${ax + 4}" y="${ay + ww / 2 + 4}" width="${ww - 8}" height="${y - ay - ww / 2 - 4}" fill="#2a2218" opacity=".6"/>`;
  }
  for (let i = 0; i <= na; i++) s += rect(x + i * aw - 5, mid + 8, 10, y - mid - 8, cyl('#efe9dc', 0.3));
  // steps
  s += rect(x - 8, y - 2, w + 16, 5, vgrad('#c9c2b4')) + rect(x - 14, y + 3, w + 28, 5, vgrad('#b8b2a4'));
  return s;
}

// An industrial-park bay (nave): a low block-and-zinc shed with a saw-tooth roof, a roll-up door and a painted sign.
// x, y: bottom left; w, h: the front wall.
function nave(x, y, w, h, paint = '#e4ddcf', sign = null, door = '#8a9aa4') {
  let s = k.cast(x - 6, y, w * 0.5, h * 0.6, 0.22);
  const teeth = 4, tw = w / teeth;
  let roof = '';
  for (let i = 0; i < teeth; i++) roof += `<path d="M${n1(x + i * tw)} ${y - h}L${n1(x + i * tw)} ${y - h - 16}L${n1(x + (i + 1) * tw)} ${y - h}z" fill="${lg([[0, '#b8bfc4'], [1, '#7f878c']], 0, 0, 1, 0)}"/>`
    + rect(x + i * tw + 1, y - h - 15, 3, 14, '#a9c6d4', 'opacity=".8"');
  s += roof + f(rect(x, y - h, w, h, vgrad(paint)), 'grit');
  s += rect(x, y - h, w, 4, shade(paint, -0.2));
  const dw = w * 0.34, dh = h * 0.62, dx = x + w * 0.1;
  s += rect(dx, y - dh, dw, dh, door);
  for (let yy = y - dh + 3; yy < y; yy += 3.2) s += `<path d="M${n1(dx)} ${n1(yy)}h${n1(dw)}" stroke="${shade(door, -0.25)}" stroke-width=".7"/>`;
  s += rect(dx + dw * 0.1, y - dh * 0.35, dw * 0.8, dh * 0.35, '#3a2a1a', 'opacity=".55"');
  const px = x + w * 0.56; s += rect(px, y - h * 0.62, w * 0.12, h * 0.62, '#5a3e26') + rect(px + w * 0.016, y - h * 0.58, w * 0.088, h * 0.25, '#bcd8e4');
  s += k.windowEl(x + w * 0.74, y - h * 0.72, w * 0.18, h * 0.3, 'persiana', '#2a6a8a', '#f4efe6');
  if (sign) s += rect(x + w * 0.08, y - h + 8, w * 0.84, 15, '#f4efe6') + label(x + w / 2, y - h + 19, sign, 9, '#a8281a');
  return s;
}

module.exports = {
  // Ley 50-87 de las Cámaras de Comercio y Producción: a provincial town's chamber house in the morning, its name band
  // over an arcade and a wooden balcony; on the sidewalk the region's production waits (cacao and coffee sacks, crates
  // of fruit), a colmado next door, a flamboyán, the Cordillera behind and a guagua at the corner
  'ley-50-87-camaras-de-comercio': ['morning', () => k.sky() + k.cloud(90, 48, 110, 28) + k.cloud(330, 36, 90, 24) + k.cordillera(160)
    + k.ground(212, 'concrete')
    + k.building({ x: 6, y: 222, w: 84, h: 62, paint: '#f2c27a', roof: 'zinc', win: 'persiana', winCol: '#2a7a8a', awning: '#c8281a', sign: 'COLMADO', signCol: '#f4efe6', signText: '#b81a1a' })
    + k.flamboyan(430, 214, 0.95)
    + chamberHouse(130, 226, 250, 152)
    + k.road(258, 42)
    + k.guagua(330, 296, 0.62)
    + k.sack(118, 246, 0.85, '#a8865a', 'CACAO') + k.sack(160, 248, 0.85, '#b89a6a', 'CAFÉ') + k.sack(138, 254, 0.9, '#9a7a4e', 'CACAO')
    + k.crate(300, 250, 50, 'platano') + k.crate(336, 252, 46, 'aguacate')
    + k.owl(226, 228, 0.42, true)],
  // Ley 44-18: a farm in the Cordillera Central that keeps its pine woods; a spring rises under the pines and runs
  // down past the coffee and the casita to the valley. Leo sits on a fence post by the stream.
  'ley-44-18-pago-por-servicios-ambientales': ['morning', () => {
    const hill = `<path d="M-10 236C40 150 120 118 200 122C270 126 320 170 360 214C380 232 400 236 420 238H-10z" fill="${lg([[0, '#3f6a30'], [1, '#2a4a22']], 0, 0, 0, 1)}"/>`;
    let pines = '';
    for (const [x, y, sc] of [[30, 206, 0.62], [58, 190, 0.7], [88, 176, 0.66], [118, 166, 0.72], [150, 160, 0.68], [182, 158, 0.7], [214, 164, 0.66], [244, 176, 0.62], [272, 192, 0.58],
      [44, 226, 0.7], [76, 214, 0.74], [106, 204, 0.7], [196, 200, 0.7], [232, 212, 0.66], [262, 222, 0.6], [16, 236, 0.66]]) pines += k.pine(x, y, sc);
    const stream = 'M160 190C150 210 172 222 168 238C164 256 196 262 214 276C232 290 262 296 300 312';
    const coffee = k.shrubs(250, 330, 262, 14, ['#1f3a16', '#2e5220', '#3f6a28', '#55823a']);
    return k.sky() + k.cloud(80, 44, 100, 26) + k.cloud(360, 34, 110, 26) + k.birds(3, 330, 70) + k.cordillera(150)
      + k.ground(230, 'grass') + f(hill, 'grit') + pines
      + `<ellipse cx="160" cy="192" rx="10" ry="3.4" fill="#5aa0b8" opacity=".9"/>`
      + `<path d="${stream}" stroke="#2f4a1c" stroke-width="12" fill="none" opacity=".45" filter="url(#b2)"/>` + k.river(stream, 7)
      + k.building({ x: 360, y: 262, w: 86, h: 52, paint: '#8ccfc4', roof: 'zinc', win: 'persiana', winCol: '#c8581a', wood: true })
      + k.coffeePatio(340, 290, 110, 18)
      + coffee + k.plantain(236, 266, 0.7) + k.palma(470, 240, 0.9)
      + k.alambrada(10, 140, 286, 24) + `<path d="M150 288l0.6 -28" stroke="#7a5a3a" stroke-width="3.4"/>`
      + k.owl(150, 262, 0.4);
  }],
  // Ley 392-07: a small sweets factory in a Proindustria park near Baní: a nave with its roll-up door half open, sacks of
  // sugar and a crate of chinolas on a pallet, a second bay behind, the park's lamp post and a flamboyán. Leo on the sacks.
  'ley-392-07-proindustria': ['golden', () => k.sky() + k.cloud(120, 40, 120, 28) + k.cloud(380, 56, 90, 22) + k.cordillera(166)
    + k.ground(222, 'concrete')
    + nave(300, 230, 160, 62, '#d8d2c4')
    + nave(40, 270, 250, 92, '#f1e4c2', 'FÁBRICA DE DULCES', '#7f95a2')
    + k.road(276, 30) + k.pole(20, 278, 1)
    + k.flamboyan(440, 262, 0.9)
    + rect(296, 262, 86, 5, '#8a6a42') + rect(300, 267, 78, 3, '#6a4a2a')
    + k.sack(316, 262, 1.0, '#e8e0cc', 'AZÚCAR') + k.sack(358, 262, 1.0, '#e8e0cc', 'AZÚCAR')
    + k.crate(392, 266, 40, 'chinola')
    + k.wheelbarrow(262, 272, 0.7)
    + k.owl(318, 219, 0.4)],
};
