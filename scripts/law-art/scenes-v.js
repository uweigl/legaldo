// Scenes, one per law id: [time of day, () => svg body]. See kit.js for the pieces and the light.
'use strict';
const k = require('./kit');
const { R, n1, shade, lg, cyl, vgrad, ball, f, shadow } = k;

const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;

// ---- Autism (34-23): the calm corner of a classroom
// A picture card of a day's routine: a little drawing on a white card with a coloured edge
const card = (x, y, c, inner, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="2" y="3" width="44" height="46" rx="3" fill="#000" opacity=".25" filter="url(#b2)"/>${f(`<rect width="44" height="46" rx="3" fill="#fbf8f0"/>`, 'paper')}<rect x="1.5" y="1.5" width="41" height="43" rx="2" fill="none" stroke="${c}" stroke-width="3"/>${inner}</g>`;
const picSun = '<circle cx="22" cy="24" r="8" fill="#f2b020"/><path d="M22 10v4M22 34v4M8 24h4M32 24h4M12 14l3 3M29 31l3 3M32 14l-3 3M15 31l-3 3" stroke="#e09a10" stroke-width="2.4" stroke-linecap="round"/>';
const picPlate = '<circle cx="22" cy="24" r="12" fill="#dfe6ea" stroke="#9aa6ae" stroke-width="1.2"/><circle cx="22" cy="24" r="7.5" fill="#fff"/><ellipse cx="19" cy="24" rx="4.6" ry="3.4" fill="#f4f0e0" stroke="#cfc8b0" stroke-width=".6"/><ellipse cx="25" cy="25" rx="3.4" ry="3" fill="#6a2f1c"/>';
const picBook = '<path d="M9 15q7-3 13 1q6-4 13-1v18q-7-3-13 1q-6-4-13-1z" fill="#3a78b0"/><path d="M11 16.500q6-2 11 1.500v14q-5-3-11-1.500z M33 16.500q-6-2-11 1.500v14q5-3 11-1.500z" fill="#fdfaf2"/>';
const picHouse = '<path d="M9 24L22 12l13 12z" fill="#b8402a"/><rect x="12" y="24" width="20" height="13" fill="#7ab8c8"/><rect x="19" y="28" width="6" height="9" fill="#6a4226"/>';
const picSwing = '<path d="M12 37L16 11H28L32 37" stroke="#2a7a4a" stroke-width="2.4" fill="none"/><path d="M19 11v17M25 11v17" stroke="#555" stroke-width="1"/><rect x="17" y="28" width="10" height="2.600" fill="#c8402a"/>';
// Big ear defenders lying open on the table
const headphones = (x, y, s = 1, c = '#1f6aa8') => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-4, 1, 52, 6, 0.45)}`
  + `<path d="M-38-24Q-40-84 0-86Q40-84 38-24" fill="none" stroke="#1a1f26" stroke-width="11"/><path d="M-37-26Q-39-82 0-84Q39-82 37-26" fill="none" stroke="${lg([[0, shade(c, 0.35)], [1, shade(c, -0.1)]])}" stroke-width="7"/><path d="M-20-77Q0-86 20-77" fill="none" stroke="#fff" stroke-width="2" opacity=".5" stroke-linecap="round"/>`
  + [-1, 1].map((d) => `<g transform="scale(${d} 1)"><rect x="33" y="-44" width="8" height="16" rx="3" fill="#8a9298"/>${f(`<path d="M22-46Q46-52 48-24Q46 2 22-2Q14-24 22-46z" fill="${lg([[0, shade(c, d > 0 ? 0.25 : -0.05)], [1, shade(c, -0.4)]])}"/>`, 'grit')}<path d="M24-46Q12-46 12-24Q12-2 24-2Q19-24 24-46z" fill="#20242a"/><ellipse cx="36" cy="-26" rx="5" ry="12" fill="#fff" opacity="${d > 0 ? 0.22 : 0.1}"/></g>`).join('') + '</g>';
// A little toy car, seen from the side
const toyCar = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-2, 0, 17, 2.4, 0.4)}<path d="M-16-4V-11Q-16-14-11-14L-7-21H6L11-14Q17-13 17-9V-4z" fill="${lg([[0, shade(c, 0.35)], [0.5, c], [1, shade(c, -0.35)]])}"/><path d="M-6-19.500H-.5V-14H-9zM1-19.500H5L8.500-14H1z" fill="#cfe4ee"/><path d="M-14-11H14" stroke="#fff" stroke-width=".8" opacity=".5"/><circle cx="-8.500" cy="-4" r="4.200" fill="#1a1a1a"/><circle cx="9" cy="-4" r="4.200" fill="#1a1a1a"/><circle cx="-8.500" cy="-4" r="1.700" fill="#c9ced2"/><circle cx="9" cy="-4" r="1.700" fill="#c9ced2"/></g>`;
// A beanbag seat
const puff = (x, y, s = 1, c = '#2a8a7a') => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-6, 0, 50, 6, 0.4)}${f(`<path d="M-46-6Q-50-30-28-44Q-20-66 2-66Q24-64 30-44Q50-30 46-6Q30 2 0 2Q-30 2-46-6z" fill="${ball(c)}"/>`, 'mt', 'grit')}<path d="M-28-44Q0-30 30-44M0-37Q-4-14-2 1" stroke="${shade(c, -0.4)}" stroke-width="1.2" fill="none" opacity=".7"/></g>`;

// ---- Livestock theft (61-23): the cut fence at dawn
// A round fence post with a pale cut top
const post = (x, y, h = 62, w = 8) => `${shadow(x - 6, y, w + 4, 2.4, 0.45)}${f(`<path d="M${x - w / 2} ${y}L${x - w / 2 + 0.8} ${y - h}h${w - 1.6}L${x + w / 2} ${y}z" fill="${cyl('#8a6a48', 0.4)}"/>`, 'grit')}<ellipse cx="${x}" cy="${y - h}" rx="${w / 2 - 0.8}" ry="1.6" fill="#c9a878"/>`;
// One strand of barbed wire, with its little knots
const strand = (x0, y0, x1, y1, sag = 3) => `<path d="M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag} ${x1} ${y1}" stroke="#4a4a4a" stroke-width="1.3" fill="none"/>${Array.from({ length: Math.floor((x1 - x0) / 13) }, (_, i) => { const t = (i + 0.6) * 13 / (x1 - x0), x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + sag * 2 * t * (1 - t); return `<path d="M${n1(x - 2)} ${n1(y - 2)}l4 4m0-4l-4 4" stroke="#3a3a3a" stroke-width=".8"/>`; }).join('')}`;
// A cut end, curling away from its post (d: 1 to the right, -1 to the left)
const curl = (x, y, d, len) => `<path d="M${x} ${y}q${d * len * 0.5} 2 ${d * len * 0.8} 16q${d * 5} 11 ${d * -4} 11q${d * -8}-2 ${d * -3}-8" stroke="#4a4a4a" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
// A cow's hoof print: two half moons
const hoof = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s} ${s * 0.55})"><path d="M-1 5Q-7 3-5-4Q-3-8-1-6zM1 5Q7 3 5-4Q3-8 1-6z" fill="#2a180c" opacity=".75"/></g>`;

// ---- Sign language (43-23): a school wall with a mural of signing hands
// A painted hand, palm to us, thumb to the left: up = which of [index, middle, ring, little] are raised; thumb out or folded
const hand = (x, y, s, c, up, thumb = true, rot = 0) => { const X = [-15, -5, 5, 15], L = [36, 41, 37, 28], d = shade(c, -0.38);
  const paint = (w, col) => `<g fill="none" stroke="${col}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${w}">${X.map((fx, i) => (up[i] ? `<path d="M${fx} -26L${fx * 1.25} ${-26 - L[i]}"/>` : '')).join('')}${thumb ? '<path d="M-12 -4Q-26 -12 -34 -25"/>' : ''}<path d="M-14 -24H14L12 0H-11z" fill="${col}"/><path d="M-6 0V26M6 0V26" stroke-width="${w + 4}" stroke-linecap="butt"/></g>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${paint(13, d)}${paint(9.6, c)}${X.map((fx, i) => (up[i] ? '' : `<path d="M${fx - 4.2} -21q0-8 4.2-8t4.2 8v9q-4.2 4-8.4 0z" fill="${shade(c, 0.12)}" stroke="${d}" stroke-width="1.5"/>`)).join('')}${thumb ? '' : `<path d="M-15 -4Q-6 -12 8 -11" stroke="${d}" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M-15 -4Q-6 -12 8 -11" stroke="${shade(c, 0.12)}" stroke-width="8" stroke-linecap="round" fill="none"/>`}<path d="M-8 4Q0 8 9 3" stroke="${d}" stroke-width="1.2" fill="none" opacity=".6"/></g>`; };

// ---- Newborn hearing test (22-23)
// A hospital bassinet: a clear tub on a trolley, a sleeping baby in a knitted cap, one small plug in the ear
const bassinet = (x, y) => `<g transform="translate(${x} ${y})">${shadow(-4, 0, 96, 6, 0.45)}<path d="M-72-8V-66M72-8V-66M-72-30H72" stroke="#c4ccd0" stroke-width="5"/><path d="M-84-6H84" stroke="#aab4ba" stroke-width="5" stroke-linecap="round"/>${[-78, 78].map((c) => `<circle cx="${c}" cy="-2" r="5" fill="#2a2e32"/>`).join('')}`
  + `<path d="M-84-124H84L74-64H-74z" fill="#dff0f4" opacity=".55"/>${f(`<path d="M-76-82H76L73-65H-73z" fill="${vgrad('#fbfaf6', 0, -0.12)}"/>`, 'grit')}`
  + `${f(`<path d="M-34-84Q-30-116 8-117Q58-116 68-84Q66-78 60-78H-30z" fill="${lg([[0, '#f6d468'], [1, '#d9a83a']])}"/>`, 'grit')}<path d="M-20-88Q18-104 64-90M-26-80Q20-94 66-82" stroke="#fff" stroke-width="2.4" fill="none" opacity=".6"/>`
  + `<ellipse cx="-46" cy="-98" rx="21" ry="19" fill="${ball('#a8704a')}"/><path d="M-33-113Q-48-124-62-110Q-68-100-65-92Q-56-108-33-113z" fill="#fff" opacity="0"/><path d="M-66-94Q-72-122-46-121Q-30-120-27-106Q-46-112-66-94z" fill="${lg([[0, '#5ab0b0'], [1, '#2a7a80']])}"/><path d="M-66-93Q-47-112-27-105" stroke="#bfe4e0" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="-62" cy="-119" r="5.500" fill="#f2d068"/>`
  + `<path d="M-40-97q4 3 8 0M-54-96q4 3 7.500 .5" stroke="#4a2814" stroke-width="1.500" fill="none" stroke-linecap="round"/><path d="M-43-86q3 2.500 6 0" stroke="#6a3020" stroke-width="1.400" fill="none" stroke-linecap="round"/><circle cx="-40.500" cy="-91" r="1.500" fill="#8a5434"/><ellipse cx="-62" cy="-93" rx="4" ry="5.500" fill="#96603c"/><circle cx="-62" cy="-92" r="2.600" fill="#e84a3a"/>`
  + `<path d="M-84-124H84L74-64H-74z" fill="none" stroke="#9ac0ca" stroke-width="2"/><path d="M-76-118L-68-70M40-120L46-100" stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round"/></g>`;
// The little hearing tester: a hand-held screen with a sound wave and a tick
const tester = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-4, 0, 34, 5, 0.45)}<path d="M-26 0L-22-84Q-21-90-14-90H20Q27-90 28-84L32 0z" fill="${lg([[0, '#fdfdfb'], [1, '#c4ccd2']])}"/><rect x="-15" y="-82" width="37" height="42" rx="2.500" fill="#0e2a30"/><path d="M-12-60h4l3-10 4 20 4-26 4 28 3-14h9" stroke="#5af0a0" stroke-width="2.200" fill="none" stroke-linejoin="round"/><path d="M8-48l3 3 6-7" stroke="#f2d050" stroke-width="2.600" fill="none"/>${[['#2a8a4a', -8], ['#2a72b8', 4], ['#c8402a', 16]].map(([c, bx]) => `<circle cx="${bx}" cy="-26" r="4.600" fill="${ball(c)}"/>`).join('')}<rect x="-14" y="-14" width="36" height="5" rx="2" fill="#9aa6ae"/></g>`;

module.exports = {
  // Ley 34-23 de Autismo: the calm corner of a public school classroom: ear defenders on the table, toy cars lined up by
  // colour, the day's routine in picture cards on the wall, a beanbag and a window onto a palm
  'ley-34-23-autismo': ['indoor', () => k.room({ wall: '#cfe0dc', floorY: 214, floor: 'tile' })
    + k.wallWindow(336, 28, 116, 112, k.sky() + k.cordillera(118) + k.ground(122) + k.palma(396, 142, 0.62) + k.flamboyan(344, 138, 0.34), '#f4efe6', null)
    + k.shaft(330, 40, 90, 200, 0.2)
    + rect(18, 40, 272, 74, vgrad('#b98a58', 0.05, -0.1), 'rx="3"') + rect(23, 45, 262, 64, lg([[0, '#e9d8b4'], [1, '#d9c498']]))
    + [['#e0a020', picSun], ['#3a78b0', picBook], ['#c8402a', picPlate], ['#2a7a4a', picSwing], ['#7a5aa0', picHouse]].map(([c, i], n) => card(29 + n * 51, 54, c, i)).join('')
    + [0, 1, 2, 3].map((n) => `<path d="M${74.5 + n * 51} 77h4.500l-2-2.500m2 2.500l-2 2.500" stroke="#7a5a3a" stroke-width="1.300" fill="none"/>`).join('')
    + puff(398, 246, 1.12, '#2a8a7a') + k.table(12, 238, 316, { depth: 46, col: '#c9965a', legs: true })
    + ['#c8281a', '#e0701a', '#e8b820', '#3a9a4a', '#2a72b8', '#6a4aa0'].map((c, i) => toyCar(144 + i * 31, 230 - (i % 2) * 0, c, 0.86)).join('')
    + headphones(78, 226, 1.02) + k.owl(398, 175, 0.42, true)],
  // Ley 61-23 de Abigeato: a farmyard at first light: the fence cut open, the wire curling, hoof prints and tyre tracks
  // going out through the gap, a rope left on the ground, and the one cow that stayed, looking at the gap
  'ley-61-23-robo-de-ganado': ['dusk', () => k.sky() + k.cordillera(150) + k.ground(158) + k.palma(438, 170, 0.8) + k.mango(48, 176, 0.62, false)
    + k.building({ x: 92, y: 176, w: 62, h: 30, paint: '#7ab0a8', roof: 'zinc', rh: 14 })
    + k.blades(170, 210, 120)
    + f(`<path d="M214 172L262 172Q300 220 372 300H150Q208 226 214 172z" fill="${lg([[0, '#a07a50'], [1, '#7a5634']])}"/>`, 'mt', 'grit')
    + '<path d="M224 173Q216 232 178 300M250 173Q276 232 336 300" stroke="#4a3018" stroke-width="7" opacity=".55" fill="none" stroke-dasharray="3 2.5"/>'
    + [[238, 184, 0.5, 4], [244, 194, 0.6, -6], [236, 206, 0.75, 6], [250, 218, 0.9, -4], [238, 234, 1.1, 5], [260, 250, 1.35, -8], [240, 272, 1.6, 4]].map((a) => hoof(...a)).join('')
    + k.cow(392, 212, 1.15, true)
    + [0, 1, 2].map((i) => strand(-4, 196 + i * 15, 70, 197 + i * 15) + strand(70, 197 + i * 15, 142, 198 + i * 15) + strand(346, 198 + i * 15, 418, 197 + i * 15) + strand(418, 197 + i * 15, 486, 196 + i * 15)).join('')
    + [70, 142, 346, 418].map((x) => post(x, 246)).join('')
    + [0, 1, 2].map((i) => curl(146, 198 + i * 15, 1, 34 - i * 5) + curl(342, 198 + i * 15, -1, 30 + i * 4)).join('')
    + '<path d="M284 262q26-12 34 2q2 12-20 12q-24 0-20-11q6-12 32-8q30 4 44 20" stroke="#d9b878" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M284 262q26-12 34 2q2 12-20 12q-24 0-20-11q6-12 32-8q30 4 44 20" stroke="#8a6a38" stroke-width="3.4" stroke-dasharray="1 3" fill="none" opacity=".6"/>'
    + k.blades(262, 298, 90) + k.owl(70, 185, 0.62)],
  // Ley 43-23 de la lengua de señas: the yard wall of a public school with a mural of signing hands under a painted sun,
  // paint tins and a ladder still there, a bench and a flamboyán in flower
  'ley-43-23-lengua-de-senas': ['morning', () => k.sky() + k.cordillera(70) + k.palma(456, 120, 0.7) + k.flamboyan(26, 130, 0.72)
    + f(rect(0, 62, 480, 164, vgrad('#ece2cc', 0.04, -0.1)), 'mt', 'grit') + rect(0, 58, 480, 7, '#c8a878') + rect(0, 65, 480, 3, '#000', 'opacity=".16"') + rect(0, 212, 480, 14, '#3a6a9a')
    + f(`<path d="M54 206V96Q54 80 72 80H408Q426 80 426 96V206z" fill="${lg([[0, '#2a86a8'], [0.6, '#5ab0b8'], [1, '#f0c868']])}"/>`, 'grit')
    + `<g fill="#f7d060">${Array.from({ length: 13 }, (_, i) => `<path d="M240 206L${n1(240 + 180 * Math.cos(Math.PI + (i + 0.3) * Math.PI / 13))} ${n1(206 + 118 * Math.sin(Math.PI + (i + 0.3) * Math.PI / 13))}L${n1(240 + 180 * Math.cos(Math.PI + (i + 0.65) * Math.PI / 13))} ${n1(206 + 118 * Math.sin(Math.PI + (i + 0.65) * Math.PI / 13))}z" opacity=".2"/>`).join('')}</g>`
    + hand(104, 176, 1.12, '#c8402a', [1, 1, 1, 1], true, -6) + hand(196, 178, 1.12, '#7a4a2a', [1, 0, 0, 1], true, 3) + hand(286, 176, 1.12, '#e8a020', [1, 1, 0, 0], false, -3) + hand(376, 178, 1.12, '#5a3a8a', [1, 0, 0, 0], true, 5)
    + k.ground(226, 'dirt') + rect(0, 224, 480, 6, '#000', 'opacity=".22" filter="url(#b3)"')
    + k.bench(150, 262, 130, 1, '#8a5a34') + k.owl(262, 249, 0.62, true)
    + [['#c8402a', 40, 262], ['#e8a020', 66, 268], ['#2a86a8', 92, 260]].map(([c, x, y]) => `${shadow(x - 4, y, 13, 3, 0.45)}<path d="M${x - 10} ${y - 20}h20v18q-10 5-20 0z" fill="${cyl('#b8bec2', 0.4)}"/><path d="M${x - 10} ${y - 20}h20v6q-3 7-6 2q-3 8-6 0q-4 5-8-2z" fill="${c}"/><ellipse cx="${x}" cy="${y - 20}" rx="10" ry="3" fill="${shade(c, 0.15)}" stroke="#8a9094" stroke-width="1.2"/>`).join('')
    + k.croton(330, 474, 262)],
  // Ley 22-23 de detección auditiva: a maternity ward in the morning: the baby asleep in the bassinet with a soft plug in
  // the ear, its lead running to the little tester with a sound wave on the screen, the vaccination card beside it
  'ley-22-23-deteccion-auditiva': ['indoor', () => k.room({ wall: '#d4e6e0', floorY: 216, floor: 'tile', wainscot: '#a8ccc4' })
    + k.wallWindow(40, 26, 128, 104, k.sky() + k.cordillera(104) + k.ground(112) + k.palma(76, 128, 0.52) + k.flamboyan(136, 126, 0.38), '#f4efe6', null)
    + k.shaft(60, 40, 90, 190, 0.18)
    + rect(236, 34, 74, 56, '#fbf8f0', 'rx="2" stroke="#b98a58" stroke-width="4"') + `<path d="M272 48q-14-2-15 12q0 8 5 12q2 8 8 7q6-2 5-9q7-4 7-11q0-10-10-11z" fill="#d99a70"/><path d="M272 53q-9 0-9 9q5-3 8 1q2 4-1 8" stroke="#8a4a2a" stroke-width="1.800" fill="none"/>` + [0, 1, 2].map((i) => `<path d="M${286 + i * 6} ${54 - i * 2}q${5 + i} ${8 + i * 2} 0 ${16 + i * 4}" stroke="#2a8a8a" stroke-width="2.200" fill="none" stroke-linecap="round"/>`).join('')
    + bassinet(180, 262)
    + k.table(326, 246, 146, { depth: 30, col: '#c9a070', legs: true })
    + '<path d="M118 170Q104 206 170 214Q262 222 316 196Q344 184 366 212" stroke="#2a3a44" stroke-width="2.200" fill="none"/>'
    + tester(384, 236, 0.92) + `<g transform="translate(414 217) rotate(-7)"><rect x="2" y="3" width="36" height="24" fill="#000" opacity=".28" filter="url(#b2)"/>${f('<rect width="36" height="24" rx="1.500" fill="#f6e2a0"/>', 'paper')}<path d="M4 7h28M4 12h28M4 17h28M14 5v16M23 5v16" stroke="#8a6a2a" stroke-width=".8" opacity=".7"/></g>`
    + k.owl(461, 226, 0.56, true)],
};
