// Scenes, one per law id: [time of day, () => svg body]. See kit.js for the pieces and the light.
'use strict';
const k = require('./kit');
const { n1, shade, lg, rg, cyl, vgrad, f, shadow } = k;

const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;

// A diablo cojuelo carnival mask (careta) of painted papier-mâché: horns, bulging eyes, a toothy grin, little mirrors
function careta(x, y, s = 1, c = '#c8141e', horn = '#f2c84a', rot = 0) {
  let g = `<rect x="-2" y="10" width="4" height="${n1(40 / s)}" fill="${cyl('#6a4a2e', 0.4)}"/><ellipse cx="0" cy="${n1(50 / s)}" rx="10" ry="3" fill="#4a3220"/>`;
  // horns, curving out and up
  g += f(`<path d="M-14-22C-24-34-30-50-24-66C-22-52-14-40-6-30z" fill="${lg([[0, shade(horn, 0.2)], [1, shade(horn, -0.3)]], 0, 0, 1, 0)}"/><path d="M14-22C24-34 30-50 24-66C22-52 14-40 6-30z" fill="${lg([[0, shade(horn, -0.3)], [1, shade(horn, 0.2)]], 0, 0, 1, 0)}"/>`, 'grit');
  g += `<path d="M-22-58l6 3M-20-48l7 2M22-58l-6 3M20-48l-7 2" stroke="${shade(horn, -0.45)}" stroke-width="1.4"/>`;
  // face
  g += f(`<path d="M-24-20C-26-38-12-44 0-44C12-44 26-38 24-20C24 0 14 26 0 28C-14 26-24 0-24-20z" fill="${rg([[0, shade(c, 0.25)], [0.7, c], [1, shade(c, -0.4)]], 0.4, 0.35, 0.8)}"/>`, 'grit');
  // painted brows and cheeks
  g += `<path d="M-19-26q8-9 16-2M19-26q-8-9-16-2" stroke="#1a1a1a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  g += `<circle cx="-15" cy="2" r="5" fill="#f2c84a" opacity=".8"/><circle cx="15" cy="2" r="5" fill="#f2c84a" opacity=".8"/>`;
  // bulging eyes with dark holes
  g += `<ellipse cx="-10" cy="-16" rx="7" ry="6" fill="#f6f2e4"/><ellipse cx="10" cy="-16" rx="7" ry="6" fill="#f6f2e4"/><circle cx="-9" cy="-15" r="3" fill="#111"/><circle cx="11" cy="-15" r="3" fill="#111"/>`;
  // nose and the grin with teeth
  g += `<path d="M0-12l-5 12h10z" fill="${shade(c, -0.3)}"/>`;
  g += `<path d="M-15 8Q0 24 15 8Q0 15-15 8z" fill="#2a0a0a"/>` + [-10, -5, 0, 5, 10].map((tx) => `<path d="M${tx - 2} ${9 + Math.abs(tx) * 0.1}l2 5l2-5z" fill="#f6f2e4"/>`).join('');
  // small round mirrors and a fringe of ribbons below
  g += [[-20, -34], [20, -34], [0, -38], [-21, -6], [21, -6]].map(([mx, my]) => `<circle cx="${mx}" cy="${my}" r="2.6" fill="${rg([[0, '#ffffff'], [1, '#9ab8c8']])}" stroke="#d9b040" stroke-width=".8"/>`).join('');
  g += ['#2a8a4a', '#f2c84a', '#1f4a9a', '#f6f2e4', '#c8141e'].map((rc, i) => `<path d="M${-12 + i * 6} 24q${i % 2 ? 2 : -2} 10 0 18" stroke="${rc}" stroke-width="3" fill="none"/>`).join('');
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${g}</g>`;
}
// A low wooden work table seen from the front, with paint jars and brushes
function workTable(x, y, w) {
  let s = shadow(x + w / 2, y + 46, w / 2 + 10, 5, 0.35);
  s += `<path d="M${x + 10} ${y + 8}v38M${x + w - 10} ${y + 8}v38" stroke="${vgrad('#5a3a20')}" stroke-width="6"/>`;
  s += f(`<path d="M${x + 6} ${y - 18}h${w - 12}l6 18h${-w}z" fill="${lg([[0, '#9a6a3a'], [1, '#c08a50']])}"/>`, 'wood', 'grit');
  s += f(`<rect x="${x}" y="${y}" width="${w}" height="9" fill="${vgrad('#7a4a26')}"/>`, 'wood');
  return s;
}
const jar = (x, y, c) => `<rect x="${x - 5}" y="${y - 12}" width="10" height="12" rx="1.5" fill="${cyl('#e6ecef', 0.5)}" opacity=".9"/><rect x="${x - 4.5}" y="${y - 8}" width="9" height="7.5" fill="${cyl(c, 0.35)}"/><rect x="${x - 5.5}" y="${y - 14}" width="11" height="3" fill="#3a3a3a"/>`;
const brush = (x, y, rot, c = '#c8141e') => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-1.2" y="-30" width="2.4" height="24" fill="${cyl('#b07a3a', 0.4)}"/><rect x="-1.6" y="-8" width="3.2" height="4" fill="#9aa2a8"/><path d="M-1.6-4h3.2l-1 5h-1.2z" fill="${c}"/></g>`;

// A grey navy patrol boat seen side-on: hull, wheelhouse, mast and radar, a bow wave
function patrolBoat(x, y, s = 1) {
  let g = `<ellipse cx="0" cy="2" rx="70" ry="4" fill="#0a3a4a" opacity=".35" filter="url(#b2)"/>`;
  g += f(`<path d="M-66-12H64L74-22L70-4Q30 4-56 2z" fill="${lg([[0, '#8a949c'], [1, '#4a545c']])}"/>`, 'grit');
  g += `<path d="M-64-10H66" stroke="#2a3238" stroke-width="1.2"/><path d="M-60-4H60" stroke="#c8141e" stroke-width="1.4" opacity=".7"/>`;
  g += f(`<path d="M-30-12V-30H18L26-12z" fill="${lg([[0, '#b4bcc2'], [1, '#7a848c']])}"/>`, 'grit');
  g += Array.from({ length: 4 }, (_, i) => `<rect x="${-26 + i * 11}" y="-27" width="8" height="6" fill="#1f2a33"/>`).join('');
  g += `<path d="M-6-30V-52M-14-46H2" stroke="#5a646a" stroke-width="1.6"/><ellipse cx="-6" cy="-54" rx="6" ry="1.6" fill="#3a4248"/>`;
  g += `<path d="M-46-12V-18h10v6M40-12l10-8" stroke="#4a545c" stroke-width="2" fill="none"/>`;
  g += `<path d="M66-2q10 2 18-2q-6 6-18 6z" fill="#eaf4f6" opacity=".8"/><path d="M-60 2q-16 2-26-2" stroke="#eaf4f6" stroke-width="1.6" opacity=".7" fill="none"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
// A painted concrete sentry box (garita) with a small zinc roof and a dark window slot
function garita(x, y, s = 1) {
  let g = shadow(0, 0, 22, 3, 0.4);
  g += f(`<rect x="-16" y="-64" width="32" height="64" fill="${lg([[0, '#f2ecdc'], [1, '#c8c0ac']], 0, 0, 1, 0)}"/>`, 'mt', 'stain', 'grit');
  g += `<rect x="-16" y="-10" width="32" height="10" fill="#3a6a3a"/><rect x="-10" y="-50" width="20" height="10" fill="#1a2024"/>`;
  g += f(`<path d="M-22-62L0-76L22-62z" fill="${lg([[0, '#b4bcc2'], [1, '#7d878e']])}"/>`, 'rust', 'grit');
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
// A pair of black combat boots standing side by side
function boots(x, y, s = 1) {
  const boot = (dx) => `<path d="M${dx - 7}-30h13v20q0 4 4 6l8 3q3 1 3 5h-28z" fill="${lg([[0, '#3a3a3a'], [1, '#0e0e0e']], 0, 0, 1, 0)}"/><path d="M${dx - 7} 0h28" stroke="#1a1a1a" stroke-width="2.4"/>` + Array.from({ length: 5 }, (_, i) => `<path d="M${dx - 5} ${-28 + i * 4}l9 2" stroke="#9a9a92" stroke-width=".7"/>`).join('');
  return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(10, 1, 28, 3, 0.45)}${boot(0)}${boot(20)}</g>`;
}
// A folded camouflage uniform with a combat helmet on top
function uniformStack(x, y, s = 1) {
  const blots = (w, h, oy) => Array.from({ length: 22 }, (_, i) => `<ellipse cx="${n1(-w / 2 + ((i * 37) % w))}" cy="${n1(oy + ((i * 13) % h))}" rx="${3 + (i % 3)}" ry="${2 + (i % 2)}" fill="${['#3a4a2a', '#6a5a3a', '#1f2a18', '#8a8a5a'][i % 4]}"/>`).join('');
  let g = shadow(0, 2, 40, 4, 0.45);
  g += `<rect x="-36" y="-14" width="72" height="14" rx="3" fill="#5a6a3a"/>${blots(68, 12, -13)}<rect x="-34" y="-26" width="66" height="12" rx="3" fill="#4e5e34"/>${blots(62, 10, -25)}`;
  g += `<rect x="-36" y="-26" width="72" height="26" rx="3" fill="${lg([[0, '#fff', 0.12], [1, '#000', 0.2]])}"/>`;
  g += f(`<path d="M-24-26Q-24-56 0-56Q24-56 24-26z" fill="${rg([[0, '#6a7a4a'], [1, '#2e3a1e']], 0.35, 0.3, 0.8)}"/>`, 'grit') + `<path d="M-27-26h54" stroke="#2a3418" stroke-width="3" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}

module.exports = {
  // Ley 41-00 de Cultura: the plaza of a town's Casa de la Cultura at golden hour: an arcaded colonial building, a
  // flamboyan, pennants; in front, a mask-maker's table with diablo cojuelo carnival masks, paints, a tambora, a güira,
  // a guitar and an open book
  'ley-41-00-cultura': ['golden', () => k.sky() + k.cloud(110, 48, 110, 26) + k.cloud(370, 36, 90, 22) + k.cordillera(168)
    + k.ground(204, 'concrete')
    + k.building({ x: 120, y: 214, w: 250, h: 92, paint: '#e8b860', trim: '#f6efe0', roof: 'tile', rh: 22, cols: 7, win: 'persiana', winCol: '#2a6a7a', nwin: 5, sign: 'CASA DE LA CULTURA', signCol: '#f6efe0', signText: '#7a2a1a' })
    + k.building({ x: 14, y: 216, w: 84, h: 56, paint: '#9ac8c0', roof: 'zinc', wood: true, win: 'persiana', winCol: '#c8603a' })
    + k.palma(400, 214, 0.62) + k.flamboyan(446, 230, 0.85)
    + k.bench(30, 246, 60, 0.9)
    // the work table and what is on it
    + workTable(120, 252, 240)
    + careta(170, 214, 0.72, '#c8141e', '#f2c84a', -8) + careta(232, 206, 0.8, '#1f6a9a', '#f6f2e4', 4) + careta(298, 214, 0.7, '#2a8a4a', '#c8141e', 10)
    + jar(144, 248, '#e8c030') + jar(156, 250, '#1f4a9a') + brush(338, 248, 70) + brush(330, 250, 80, '#2a8a4a')
    + k.openBook(318, 240, 40, 16, '#5a1a14')
    // music beside the table
    + k.tambora(68, 266, 0.55) + k.guira(36, 286, 0.5, -16) + k.guitar(420, 290, 0.62, 12)
    + k.owl(392, 260, 0.42, true)],
  // Ley 139-13 de las Fuerzas Armadas: a coastal post at morning: a cream barracks with a sentry box and a mast
  // without a flag, a grey patrol boat in the bay, a plane high up; in front, a bench with a folded camouflage uniform,
  // a helmet and boots, and the barracks rooster
  'ley-139-13-fuerzas-armadas': ['morning', () => k.sky() + k.cloud(90, 50, 120, 28) + k.cloud(300, 40, 90, 22) + k.plane(330, 70, 0.32, -6)
    + k.cordillera(158) + k.sea(170, 40) + patrolBoat(330, 196, 0.9)
    + k.ground(206, 'grass')
    + k.building({ x: 30, y: 230, w: 210, h: 58, paint: '#ede4cc', trim: '#3a6a3a', roof: 'flat', win: 'persiana', winCol: '#3a6a3a', nwin: 5, door: 'wood' })
    + garita(268, 238, 0.9) + k.palma(300, 236, 0.55) + k.palma(456, 240, 0.7)
    + k.verja(240, 480, 250, 12, '#ede4cc', false)
    + k.bench(150, 288, 140, 1.1) + uniformStack(210, 259, 0.9) + boots(304, 292, 0.95)
    + k.rooster(84, 286, 0.6) + k.owl(408, 286, 0.42, true)],
};
