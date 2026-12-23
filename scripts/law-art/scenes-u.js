// Scenes, one per law id: [time of day, () => svg body]. See kit.js for the pieces and the light.
'use strict';
const k = require('./kit');
const { R, n1, shade, lg, rg, cyl, vgrad, f, shadow } = k;

// ---- Small pieces this file needs that the kit does not have
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
const text = (x, y, s, size, fill, extra = '') => `<text x="${x}" y="${y}" font-family="DejaVu Sans, Arial" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="middle"${extra ? ' ' + extra : ''}>${s}</text>`;
const glow = (x, y, r, c, op = 0.8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${rg([[0, c, op], [0.35, c, op * 0.4], [1, c, 0]])}"/>`;

// An emergency ambulance side-on, facing right: box body, cab, orange band, warning lights lit. 200 wide at s = 1.
function rescueVan(x, y, s = 1) {
  const wheel = (wx) => `<path d="M${wx - 17} -14A17 17 0 0 1 ${wx + 17} -14V-8H${wx - 17}z" fill="#0c0e10"/><circle cx="${wx}" cy="-12" r="13" fill="${rg([[0, '#34383c'], [0.75, '#16181a'], [1, '#050607']])}"/><circle cx="${wx}" cy="-12" r="7.4" fill="${rg([[0, '#f0f2f4'], [0.6, '#a8aeb4'], [1, '#5a6066']], 0.6, 0.35)}"/>${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="${n1(wx + 4.6 * Math.cos(a * Math.PI / 180))}" cy="${n1(-12 + 4.6 * Math.sin(a * Math.PI / 180))}" r=".9" fill="#2a2e32"/>`).join('')}`;
  let g = shadow(0, 0, 108, 7, 0.6);
  // body, cab, windscreen
  g += f(`<path d="M-100-12V-88Q-100-94-94-94H36Q40-94 40-90V-12z" fill="${lg([[0, '#ffffff'], [0.45, '#eceff0'], [1, '#a4acb2']])}"/>`, 'mt');
  g += f(`<path d="M40-12V-74H58Q66-74 71-66L84-44L98-39Q104-36 104-28V-12z" fill="${lg([[0, '#f8fafa'], [0.5, '#e4e8ea'], [1, '#9aa2a8']])}"/>`, 'mt');
  g += `<path d="M46-69H57Q62-69 66-63L76-45H46z" fill="${lg([[0, '#a8c0d0'], [0.4, '#4a6274'], [1, '#141c24']], 0, 0, 1, 1)}"/><path d="M58-69L68-45" stroke="#e4e8ea" stroke-width="2.4"/><path d="M50-66l8 0-8 14z" fill="#fff" opacity=".25"/>`;
  // bands
  g += `<path d="M-100-50H40V-40H-100zM40-41H103V-31H40z" fill="${vgrad('#e8642a', 0.08, -0.2)}"/><path d="M-100-37H40v3h-140zM40-28H104v3H40z" fill="#1f3a7a"/>`;
  // rear box windows, doors, handles
  g += rect(-88, -84, 34, 20, lg([[0, '#8aa4b4'], [0.5, '#3a4e5c'], [1, '#1a242c']], 0, 0, 1, 1)) + `<path d="M-44-92V-14M4-92V-14M40-74V-14M64-44V-14" stroke="#7a8288" stroke-width=".9"/>` + rect(-3, -58, 5, 2, '#3a3e42') + rect(57, -46, 5, 1.8, '#3a3e42');
  g += text(-20, -72, 'EMERGENCIAS', 5.6, '#b8281a', 'letter-spacing=".4"') + text(-20, -56, '9-1-1', 13, '#1f3a7a');
  // light bar
  g += rect(-24, -99, 60, 5, '#2a2e32') + rect(-22, -103, 26, 6, vgrad('#ff3a28', 0.3, -0.1), 'rx="2"') + rect(8, -103, 26, 6, vgrad('#3a78ff', 0.35, -0.1), 'rx="2"');
  g += rect(-99, -90, 5, 7, '#ff4a2a') + rect(99, -34, 5, 6, '#fff6d8', 'rx="1.5"') + rect(-100, -14, 204, 4, '#2a2e32');
  g += wheel(-62) + wheel(70);
  g += glow(-9, -100, 44, '#ff4a30', 0.75) + glow(21, -100, 44, '#4a80ff', 0.75) + glow(103, -31, 26, '#fff2c0', 0.9);
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
// A public security camera on an arm
const streetCam = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-150" width="6" height="150" fill="${cyl('#6a7076', 0.4)}"/>${shadow(0, 0, 9, 2, 0.4)}<path d="M0-144H-26" stroke="#5a6066" stroke-width="3"/><path d="M-26-144v5" stroke="#5a6066" stroke-width="3"/><path d="M-46-140l28-4 2 11-28 5z" fill="${vgrad('#e8ecee', 0.1, -0.3)}"/><path d="M-49-138l5 9-6 1-3-8z" fill="#14181c"/><circle cx="-49" cy="-132" r="1.6" fill="#7ab0d8"/></g>`;
// A smartphone held up large, a red call screen reading 9-1-1 (no hand)
function callPhone(x, y, w, h, rot) {
  const scr = rect(0, 0, w, h, lg([[0, '#1c2636'], [1, '#0a0f18']])) + glow(w / 2, h * 0.36, w * 0.62, '#ff5a40', 0.35)
    + text(w / 2, h * 0.4, '9-1-1', w * 0.27, '#ffffff') + rect(w * 0.3, h * 0.48, w * 0.4, 2, '#8a9ab0', 'opacity=".7"')
    + `<circle cx="${w / 2}" cy="${h * 0.76}" r="${w * 0.17}" fill="${rg([[0, '#5ae07a'], [1, '#1f9a46']])}"/><path d="M${w / 2 - w * 0.08} ${h * 0.75}q${w * 0.01} ${w * 0.09} ${w * 0.1} ${w * 0.1}l${w * 0.045}-${w * 0.04}-${w * 0.045}-${w * 0.035}-${w * 0.025} ${w * 0.018}q-${w * 0.035}-${w * 0.02}-${w * 0.045}-${w * 0.05}l${w * 0.02}-${w * 0.022}-${w * 0.03}-${w * 0.045}z" fill="#fff"/>`;
  return k.phone(x, y, w, h, scr, rot);
}

module.exports = {
  // Ley 184-17 del Sistema 9-1-1: a hill town at dusk, the ambulance arriving with its lights on over a wet street,
  // a street camera on its post, a phone on the wall in front with 9-1-1 on the screen
  'ley-184-17-sistema-9-1-1': ['dusk', () => {
    let wet = ''; for (let i = 0; i < 34; i++) { const x = R(20, 470), c = x < 250 ? '#ff6a4a' : x < 330 ? '#5a88ff' : '#ffdca0'; wet += `<rect x="${n1(x)}" y="${n1(R(238, 262))}" width="${n1(R(14, 46))}" height="${n1(R(0.8, 2))}" fill="${c}" opacity="${n1(R(0.1, 0.45))}"/>`; }
    return k.sky() + k.cloud(130, 60, 130, 24) + k.cloud(300, 40, 110, 18) + k.cordillera(168)
      + k.building({ x: 24, y: 206, w: 74, h: 50, paint: '#e8b06a', roof: 'zinc', rh: 16, nwin: 2 }) + k.litWindow(34, 168, 11, 14)
      + k.building({ x: 120, y: 206, w: 92, h: 56, paint: '#7ab8b0', roof: 'zinc', rh: 18, nwin: 2 }) + k.litWindow(132, 166, 12, 15) + k.litWindow(186, 166, 12, 15)
      + k.building({ x: 320, y: 206, w: 116, h: 66, paint: '#d98a7a', roof: 'flat', nwin: 3, sign: 'FARMACIA', signCol: '#2a7a4a', signText: '#f4f4ea', tank: true })
      + k.palma(108, 210, 0.78) + k.palma(458, 212, 0.9)
      + f(rect(0, 204, 480, 10, vgrad('#a8a298')), 'grit') + k.road(212, 88, false)
      + `<path d="M0 250H480" stroke="#e8c860" stroke-width="1.6" stroke-dasharray="26 18" opacity=".55"/>`
      + streetCam(300, 214, 0.98)
      + rescueVan(224, 262, 1.02) + `<g filter="url(#b1)">${wet}</g>`
      + f(rect(0, 280, 480, 20, vgrad('#c4b8a4', 0.05, -0.35)), 'grit', 'mt') + rect(0, 280, 480, 1.4, '#efe6d2', 'opacity=".6"') + `<rect y="274" width="480" height="6" fill="#000" opacity=".35" filter="url(#b2)"/>`
      + callPhone(392, 162, 66, 126, 7)
      + k.owl(352, 284, 0.62);
  }],

  // Ley 113-21 del sistema penitenciario: the classroom of a correctional centre in the morning, a barred window onto the
  // mountains and palms, a board, two school desks, a carpenter's half-made chair and a book left open in the sun
  'ley-113-21-sistema-penitenciario': ['indoor', () => {
    const out = k.sky() + k.cloud(140, 46, 70, 18) + k.cordillera(112) + rect(40, 112, 180, 40, vgrad('#6f8f42')) + k.palma(82, 134, 0.42) + k.palma(158, 138, 0.5);
    const desk = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 40, 4, 0.45)}<path d="M-32 0L-28-44M32 0L28-44M-24-4L-21-44M24-4L21-44" stroke="#4a4e52" stroke-width="3"/>${f(`<path d="M-40-50h80l5 8h-90z" fill="${vgrad('#b8803e', 0.15, -0.05)}"/><rect x="-45" y="-42" width="90" height="5" fill="${vgrad('#8a5a28')}"/>`, 'wood')}</g>`;
    return k.room({ wall: '#e4dcc0', floorY: 222, floor: 'tile', wainscot: '#6a9a92' })
      + k.wallWindow(62, 36, 122, 92, out, '#d8d2c0', null) + k.barsOver(62, 36, 122, 92, 6) + rect(62, 80, 122, 3, '#2a2c2e')
      + k.shaft(62, 134, 122, 170, 0.16)
      + k.chalkboard(236, 40, 142, 82, 'Hoy: leer') + k.clock(428, 58, 17, [9, 10])
      + k.bookshelf(398, 116, 66, 108, 4)
      + desk(196, 226, 0.8) + k.woodChair(236, 232, 0.72)
      + desk(330, 230, 0.8) + k.notebook(304, 180, 24, 9, 0)
      + desk(118, 276, 1.25) + k.openBook(88, 190, 58, 21) + k.pencil(144, 217, 17, -6)
      + k.woodChair(298, 286, 1.2, '#a8743c')
      + k.table(360, 258, 116, { col: '#8a5a30' }) + k.owl(436, 258, 0.6);
  }],
};
