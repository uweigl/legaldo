// Scenes, one per law id: [time of day, () => svg body]. See kit.js for the pieces and the light.
'use strict';
const k = require('./kit');
const { R, n1, shade, lg, rg, cyl, vgrad, f, shadow } = k;

const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
const label = (x, y, s, size, fill, extra = '') => `<text x="${x}" y="${y}" font-family="DejaVu Sans, Arial" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="middle"${extra ? ' ' + extra : ''}>${s}</text>`;

// A family sedan seen from the side, big, with panel lines, chrome, reflections and a SE VENDE card in the window
function sedan(x, y, s, c, sign) {
  const wheel = (wx) => `<circle cx="${wx}" cy="-15" r="19.5" fill="#0c0d0f"/><circle cx="${wx}" cy="-15" r="16" fill="${rg([[0, '#3c3e40'], [0.72, '#1e1f21'], [1, '#0b0b0c']])}"/><circle cx="${wx}" cy="-15" r="10.4" fill="${rg([[0, '#f2f4f5'], [0.6, '#b4babf'], [1, '#6c7278']], 0.65, 0.3)}"/>`
    + [0, 72, 144, 216, 288].map((a) => `<path d="M${wx - 1.8} -17.6L${wx - 1.2} -24.6H${wx + 1.2}L${wx + 1.8} -17.6z" fill="#3a3f44" transform="rotate(${a} ${wx} -15)"/>`).join('') + `<circle cx="${wx}" cy="-15" r="2.6" fill="#8d9398"/>`;
  const bodyD = 'M-106-16Q-110-30-104-41Q-98-48-74-50Q-52-70-34-75Q-6-79 18-75Q36-70 54-52Q86-49 99-41Q108-34 107-17L104-12H-102z';
  return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 2, 114, 7, 0.6)}`
    + `<path d="${bodyD}" fill="${lg([[0, shade(c, 0.5)], [0.3, shade(c, 0.12)], [0.52, c], [0.56, shade(c, -0.2)], [1, shade(c, -0.55)]])}"/>`
    + `<path d="M-68-50Q-48-68-33-71L-10-72V-50zM-5-50V-72Q10-73 17-71Q32-66 46-51z" fill="${lg([[0, '#b9d3df'], [0.45, '#4c6877'], [1, '#16222b']], 0, 0, 1, 1)}"/>`
    + `<path d="M-60-50L-40-69H-32L-50-50zM12-50L4-72H11L22-50z" fill="#fff" opacity=".22"/>`
    + `<path d="M-68-50Q-48-68-33-71H16Q32-66 46-51" stroke="#e8ecee" stroke-width="1" fill="none" opacity=".75"/>`
    + `<path d="M-70-48L-68-20M-7-50V-16M50-48Q47-32 42-22" stroke="#000" stroke-width=".8" fill="none" opacity=".4"/>`
    + `<path d="M-104-39Q0-46 101-38" stroke="#fff" stroke-width="1.6" fill="none" opacity=".45"/><path d="M-103-24Q0-28 105-23" stroke="#000" stroke-width="1" fill="none" opacity=".3"/>`
    + `<rect x="-20" y="-42" width="9" height="2.6" rx="1.3" fill="#dfe4e7"/><rect x="34" y="-42" width="9" height="2.6" rx="1.3" fill="#dfe4e7"/>`
    + `<path d="M92-41Q103-38 105-31L95-32z" fill="#fff6d8" stroke="#8a8f94" stroke-width=".6"/><path d="M-105-40L-97-40L-98-30L-107-30z" fill="#c81a1a"/>`
    + `<path d="M50-52q7-6 9 0l-1 4h-8z" fill="${shade(c, -0.15)}"/><rect x="98" y="-22" width="11" height="7" rx="2" fill="#2a2c2e"/><rect x="-110" y="-23" width="10" height="8" rx="2" fill="#2a2c2e"/>`
    + wheel(-66) + wheel(66)
    + (sign ? `<g transform="translate(-53 -66) rotate(-2)">${f('<rect width="42" height="17" rx="1" fill="#fbf6e4"/>', 'paper')}${label(21, 7.4, 'SE', 6.4, '#c8141e')}${label(21, 14.6, 'VENDE', 7.6, '#c8141e')}</g>` : '')
    + '</g>';
}

// ---- The pawnshop's window: plate glass, a velvet shelf, and what people left there
// A gold chain with a cross, laid in a loop on its velvet pad
function goldChain(x, y, w = 60) {
  const pts = []; for (let i = 0; i <= 44; i++) { const a = (i / 45) * Math.PI * 2; pts.push([x + Math.sin(a) * -w * 0.5, y + Math.cos(a) * w * 0.3]); }
  return `<g>${pts.map(([px, py], i) => `<ellipse cx="${n1(px)}" cy="${n1(py + 1.6)}" rx="2.2" ry="1.4" fill="#000" opacity=".35"/><ellipse cx="${n1(px)}" cy="${n1(py)}" rx="2.3" ry="1.5" fill="none" stroke="${i % 3 ? '#e8bf4a' : '#fff0b0'}" stroke-width="1.1" transform="rotate(${i * 23} ${n1(px)} ${n1(py)})"/>`).join('')}</g>`;
}
const ringBox = (x, y, s, gem) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 1, 15, 3, 0.5)}<path d="M-13-12L-10-28H10L13-12z" fill="${lg([[0, '#4a1020'], [1, '#7a1a30']])}"/><path d="M-13-12H13V0H-13z" fill="${vgrad('#5a1424', 0.1, -0.3)}"/><path d="M-10-12H10L8-16H-8z" fill="#efe6d8"/><ellipse cx="0" cy="-17" rx="5.5" ry="5" fill="none" stroke="#f0cc5a" stroke-width="1.8"/><path d="M-3.4-23L0-27L3.4-23L0-19.6z" fill="${gem}" stroke="#fff" stroke-width=".5"/></g>`;
const tag = (x, y, rot, n) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0l-7-9" stroke="#8a7a5a" stroke-width=".7"/>${f('<path d="M-3 0H15V11H-3L-6 5.5z" fill="#efe2bf"/>', 'paper')}<circle cx="-2" cy="5.5" r="1.1" fill="#6a5a3a"/>${label(6.5, 8, n, 6, '#5a2a1a')}</g>`;
// A flat television and a small generator, second-hand
const flatTv = (x, y, w, h) => shadow(x + w / 2, y + 1, w / 2, 4, 0.5) + rect(x + w / 2 - 3, y - 9, 6, 8, '#1a1c1f') + rect(x + w / 2 - 20, y - 3, 40, 3, '#24262a') + rect(x, y - 9 - h, w, h, '#15171a', 'rx="2"') + rect(x + 3, y - 6 - h, w - 6, h - 7, lg([[0, '#3a4a5a'], [0.5, '#1c262f'], [1, '#0c1116']], 0, 0, 1, 1)) + `<path d="M${x + 8} ${y - 12}L${x + w * 0.42} ${y - 6 - h}H${x + w * 0.6}L${x + w * 0.24} ${y - 12}z" fill="#fff" opacity=".08"/>`;
const generator = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 40, 4, 0.5)}<rect x="-30" y="-34" width="44" height="26" rx="3" fill="${cyl('#5a6066', 0.35)}"/>${[0, 1, 2, 3, 4, 5].map((i) => rect(-26 + i * 6, -30, 2, 18, '#22262a')).join('')}<rect x="-32" y="-50" width="60" height="16" rx="4" fill="${vgrad('#c8281a', 0.25, -0.3)}"/><circle cx="-4" cy="-50" r="4" fill="#1a1a1a"/><rect x="12" y="-32" width="18" height="22" rx="2" fill="${vgrad('#d9dcde')}"/><circle cx="21" cy="-25" r="3.4" fill="#2a2c2e"/><circle cx="21" cy="-16" r="3.4" fill="#2a2c2e"/><path d="M-38 0V-54H36V0M-38-6H36" stroke="${cyl('#2a2c2e', 0.4)}" stroke-width="3.4" fill="none"/></g>`;

module.exports = {
  // Ley 492-08 de Venta y Traspaso de Vehículos: a red sedan with its SE VENDE card, parked before two casitas; on the
  // low wall in front, the signed contract, the pen and the key that is about to change hands
  'ley-492-08-venta-y-traspaso-de-vehiculos': ['golden', () => k.sky() + k.cloud(110, 46, 120, 30) + k.cloud(330, 34, 90, 22) + k.cordillera(150)
    + k.ground(176, 'concrete')
    + k.building({ x: 14, y: 184, w: 118, h: 74, paint: '#7ac0b8', roof: 'zinc', wood: true, win: 'persiana', winCol: '#f0e6cc' })
    + k.building({ x: 330, y: 182, w: 134, h: 70, paint: '#f0b86a', roof: 'zinc', win: 'persiana', winCol: '#2a7a8a' })
    + k.flamboyan(232, 186, 1.05) + k.palma(306, 184, 0.8)
    + k.road(190, 244) + sedan(228, 236, 1.2, '#b8202a', true)
    // the near wall top, where the deal is signed
    + f(`<rect y="250" width="480" height="50" fill="${lg([[0, '#d9ccb0'], [0.8, '#cdbf9f'], [0.83, '#a8987a'], [1, '#857657']])}"/>`, 'grit', 'stain') + rect(0, 249, 480, 1.6, '#fff6de', 'opacity=".7"')
    + `<g transform="translate(176 254) scale(1 .56) skewX(-16)">${k.paper(0, 0, 84, 62, 0, { lines: 6, title: true, sig: true })}</g>` + k.pen(258, 282, 44, -14) + `<g transform="translate(330 266) scale(1 .62)">${k.keys(0, 0, 1.4, 4)}</g>`
    + k.owl(412, 262, 0.5, true)],

  // Ley 387 de Casas de Empeño: the pawnshop window from the street: the gold chain on its velvet, rings, a guitar and
  // a tambora, a television, a radio and a generator, each with its paper tag, and COMPRAVENTA lettered on the glass
  'ley-387-casas-de-empeno': ['indoor', () => rect(0, 0, 480, 300, lg([[0, '#5a4632'], [1, '#2e2218']]))
    + rect(0, 0, 480, 210, lg([[0, '#c49a5e'], [0.6, '#96703f'], [1, '#6a4a28']]))
    + Array.from({ length: 12 }, (_, i) => rect(i * 42, 0, 1.2, 210, '#3a2612', 'opacity=".45"')).join('')
    + rect(0, 0, 480, 210, rg([[0, '#ffe2a0', 0.42], [1, '#ffe2a0', 0]], 0.5, 0.28, 0.6))
    // the high shelf and what hangs on the wall
    + rect(0, 112, 480, 6, vgrad('#5a3a20')) + rect(0, 118, 480, 8, '#000', 'opacity=".25" filter="url(#b3)"')
    + flatTv(24, 112, 96, 56) + k.radio(172, 112, 0.92) + k.clock(238, 74, 17, [4, 20]) + generator(312, 112, 0.98) + k.typewriter(414, 112, 0.8)
    + tag(98, 100, 8, '214') + tag(196, 98, -6, '87') + tag(342, 96, 6, '305') + tag(442, 98, -8, '46')
    + k.guitar(62, 206, 0.8, -8) + k.tambora(134, 204, 1.05) + k.guira(186, 204, 0.95) + tag(150, 172, 10, '118')
    // the velvet display, in front
    + rect(0, 206, 480, 94, lg([[0, '#6a1426'], [0.35, '#8a1c34'], [1, '#4a0c1a']])) + `<path d="M0 214Q120 206 240 214T480 212" stroke="#c0405a" stroke-width="2" fill="none" opacity=".5" filter="url(#b2)"/>`
    + shadow(270, 268, 62, 10, 0.5) + `<path d="M204 266L216 196H324L336 266z" fill="${lg([[0, '#2a2f4a'], [0.5, '#1c2038'], [1, '#12152a']])}"/><path d="M216 196H324" stroke="#5a628a" stroke-width="1.4"/>`
    + goldChain(270, 226, 84) + `<path d="M270 248v18M264 253.500h12" stroke="#7a5a14" stroke-width="5.4" stroke-linecap="round" opacity=".5"/><path d="M270 247v18M264 252.500h12" stroke="#f2cc58" stroke-width="3.8" stroke-linecap="round"/><path d="M269 247.500v16" stroke="#fff4c0" stroke-width="1"/>`
    + tag(322, 250, 10, '172') + ringBox(376, 256, 1.15, '#8ad0f0') + ringBox(414, 262, 1.15, '#e84a5a') + ringBox(180, 262, 1.1, '#7ae0a0')
    + k.owl(446, 252, 0.52, true)
    + `<g transform="translate(58 262) scale(1 .6)">${k.paper(-34, -22, 92, 60, -6, { lines: 5, title: true, sig: true })}</g>`
    // the plate glass: its reflections, the painted letters, the frame
    + `<path d="M-20 300L120 0H176L36 300zM58 300L198 0H214L74 300z" fill="#fff" opacity=".07"/><path d="M330 300L470 0H510V60L398 300z" fill="#fff" opacity=".06"/>`
    + `<text x="240" y="34" font-family="DejaVu Serif, Georgia" font-size="25" font-weight="700" letter-spacing="5" text-anchor="middle" fill="#2a1408" opacity=".55" transform="translate(-2 2.5)">COMPRAVENTA</text><text x="240" y="34" font-family="DejaVu Serif, Georgia" font-size="25" font-weight="700" letter-spacing="5" text-anchor="middle" fill="${lg([[0, '#fff0b8'], [0.5, '#e8b840'], [1, '#b8821e']])}" stroke="#6a4210" stroke-width=".6">COMPRAVENTA</text>`
    + `<path d="M0 0H480V300H0zM7 7V293H473V7z" fill="${lg([[0, '#2f6a5e'], [1, '#17403a']])}" fill-rule="evenodd"/>`],
};
