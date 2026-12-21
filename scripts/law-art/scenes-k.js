// Scenes, one per law id: [time of day, () => svg body]. See kit.js for the pieces and the light.
// Batch K: fishing and aquaculture (CODOPESCA), the Mining Law and the Risk Management Law.
'use strict';
const k = require('./kit');

const { R, n1, shade, lg, rg, cyl, vgrad, ball, f, shadow } = k;

// ---- Small pieces the kit lacks
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
const zoom = (z, cx, cy, svg) => `<g transform="translate(${cx} ${cy}) scale(${z}) translate(${-cx} ${-cy})">${svg}</g>`;

// A lobster trap (nasa) seen from the front: a wooden frame with slats and wire mesh, an entrance funnel. y is its foot.
function nasa(x, y, w = 58, h = 30, d = 14) {
  let s = shadow(x + w / 2 + 4, y + 1, w / 2 + 8, 3.5, 0.42);
  // the top, seen a little from above, and the right side
  s += f(`<path d="M${x} ${y - h}l${d} ${-d * 0.55}h${w}l${-d} ${d * 0.55}z" fill="${lg([[0, '#8a7a5e'], [1, '#6e5e44']])}"/>`, 'wood');
  s += f(`<path d="M${x + w} ${y - h}l${d} ${-d * 0.55}v${h}l${-d} ${d * 0.55}z" fill="#4e4030"/>`, 'woodv');
  // the front: mesh over a dark inside
  s += rect(x, y - h, w, h, lg([[0, '#2a2620'], [1, '#3a3428']]));
  let mesh = '';
  for (let i = 0; i <= w; i += 4) mesh += `M${n1(x + i)} ${y - h}V${y}`;
  for (let j = 0; j <= h; j += 4) mesh += `M${x} ${n1(y - h + j)}H${x + w}`;
  s += `<path d="${mesh}" stroke="#9aa2a6" stroke-width=".45" opacity=".8"/>`;
  // the entrance funnel
  s += `<ellipse cx="${x + w * 0.55}" cy="${y - h / 2}" rx="${w * 0.14}" ry="${h * 0.24}" fill="#120e0a"/><ellipse cx="${x + w * 0.55}" cy="${y - h / 2}" rx="${w * 0.14}" ry="${h * 0.24}" fill="none" stroke="#b8bcc0" stroke-width=".8"/>`;
  // the frame slats
  s += [[x, y - h, w, 3], [x, y - 3, w, 3], [x, y - h, 3, h], [x + w - 3, y - h, 3, h], [x + w / 2 - 1.5, y - h, 3, h]].map(([a, b, c, e]) => f(rect(a, b, c, e, vgrad('#a8916a', 0.12, -0.2)), 'wood')).join('');
  return s;
}
// A fishing net hung to dry over a sagging rope between two posts: green nylon falling in loose folds, uneven at
// the bottom, the floats along the rope. Returns the posts too.
function hungNet(x1, x2, top, sag = 34, drop = 46) {
  let s = '';
  for (const x of [x1, x2]) s += shadow(x - 6, top + drop + 52, 8, 2, 0.35) + rect(x - 2.5, top - 6, 5, drop + 58, cyl('#6a5038', 0.4));
  const ropeY = (t) => top + sag * 4 * t * (1 - t);
  const N = 46, strands = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, fold = Math.sin(t * Math.PI * 7) * 5, x = x1 + (x2 - x1) * t;
    strands.push([x, ropeY(t), x + fold * 0.6 + R(-1, 1), ropeY(t) + drop * (0.75 + 0.25 * Math.abs(Math.sin(t * Math.PI * 3.5))) + R(-4, 4)]);
  }
  // the body of the net: a translucent sheet between the rope and the ragged bottom edge
  s += `<path d="M${strands.map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}L${strands.slice().reverse().map(([, , x, y]) => `${n1(x)} ${n1(y)}`).join('L')}z" fill="${lg([[0, '#4a8a78', 0.55], [1, '#2a5a50', 0.75]])}"/>`;
  // folds: darker and lighter bands where the net bunches
  for (let i = 0; i < N; i += 1) { const [xa, ya, xb, yb] = strands[i]; const lightBand = Math.cos(i / N * Math.PI * 7) > 0.3; s += `<path d="M${n1(xa)} ${n1(ya)}Q${n1((xa + xb) / 2 + R(-2, 2))} ${n1((ya + yb) / 2)} ${n1(xb)} ${n1(yb)}" stroke="${lightBand ? '#9ad0b8' : '#1a3a34'}" stroke-width="${lightBand ? 0.7 : 1.1}" opacity="${lightBand ? 0.7 : 0.45}" fill="none"/>`; }
  // the mesh across, following the sag
  let mesh = '';
  for (let j = 0.08; j < 1; j += 0.07) mesh += `M${strands.map(([xa, ya, xb, yb]) => `${n1(xa + (xb - xa) * j)} ${n1(ya + (yb - ya) * j)}`).join('L')} `;
  s += `<path d="${mesh}" stroke="#b8e0cc" stroke-width=".4" fill="none" opacity=".55"/>`;
  s += `<path d="M${strands.map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}" stroke="#e8e0c8" stroke-width="1.3" fill="none"/>`;
  for (let i = 0.06; i < 0.97; i += 0.075) s += `<ellipse cx="${n1(x1 + (x2 - x1) * i)}" cy="${n1(ropeY(i) + 1)}" rx="3.4" ry="2.4" fill="${ball(Math.round(i * 13) % 2 ? '#e8701a' : '#f2c030')}"/>`;
  return s;
}
// A white ice cooler with a blue lid
const cooler = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(2, 0, 26, 3, 0.4)}${f(`<rect x="-22" y="-26" width="44" height="26" rx="3" fill="${vgrad('#f2f2ee', 0.04, -0.18)}"/>`, 'grit')}<rect x="-24" y="-31" width="48" height="7" rx="2.5" fill="${vgrad('#2a6aa8', 0.2, -0.2)}"/><path d="M-12-20h24" stroke="#c9ccd0" stroke-width="2.4" stroke-linecap="round"/></g>`;
// A fish lying on a board
const fish = (x, y, s = 1, c = '#c8505a') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-16 0Q-6-8 8-5Q14-3 16 0Q14 3 8 5Q-6 8-16 0z" fill="${lg([[0, shade(c, 0.25)], [1, shade(c, -0.3)]])}"/><path d="M16 0l8-6v12z" fill="${shade(c, -0.2)}"/><circle cx="-10" cy="-1.5" r="1.4" fill="#1a1a1a"/><path d="M-4-3q4 3 0 6" stroke="${shade(c, -0.4)}" stroke-width=".6" fill="none"/></g>`;

// A mine entrance cut into a hillside: dark mouth, square timber frame, a lamp hook. x, y: the middle of its sill.
function bocamina(x, y, w = 54, h = 62) {
  let s = `<path d="M${x - w / 2 - 6} ${y}V${y - h + 8}Q${x} ${y - h - 10} ${x + w / 2 + 6} ${y - h + 8}V${y}z" fill="${rg([[0, '#050403'], [0.7, '#140e08'], [1, '#2a1c10']], 0.5, 0.7, 0.7)}"/>`;
  const post = (px) => f(rect(px - 4, y - h, 8, h, cyl('#7a5a36', 0.4)), 'woodv');
  s += post(x - w / 2) + post(x + w / 2);
  s += f(rect(x - w / 2 - 8, y - h - 8, w + 16, 10, vgrad('#8a6a42', 0.15, -0.25)), 'wood');
  s += `<path d="M${x - w / 2 + 4} ${y - h + 2}L${x - w / 2 + 16} ${y - h + 14}M${x + w / 2 - 4} ${y - h + 2}L${x + w / 2 - 16} ${y - h + 14}" stroke="#6a4c2e" stroke-width="3.4"/>`;
  s += `<path d="M${x + 6} ${y - h + 2}v8" stroke="#2a2a2a" stroke-width="1"/><circle cx="${x + 6}" cy="${y - h + 13}" r="3" fill="${rg([[0, '#fff2b0'], [0.5, '#f2b040'], [1, '#f2b040', 0]])}"/>`;
  return s;
}
// Rails coming out of the mine towards us, in perspective: from (x0,y0) narrow to (x1,y1) wide; sleepers and rails
// share the same points
function rails(x0, y0, x1, y1, g0 = 14, g1 = 46) {
  const at = (t) => { const tt = t * t; return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * tt, g0 + (g1 - g0) * tt, tt]; };
  let s = '';
  for (let t = 0; t <= 1.001; t += 0.1) { const [x, y, g, tt] = at(t); s += f(rect(x - g * 0.8, y - 1.5 - tt * 2, g * 1.6, 3 + tt * 4, vgrad('#6a4c2e', 0.1, -0.2)), 'wood'); }
  for (const side of [-1, 1]) {
    const pts = Array.from({ length: 21 }, (_, i) => { const [x, y, g] = at(i / 20); return `${n1(x + side * g / 2)} ${n1(y - 1)}`; }).join('L');
    s += `<path d="M${pts}" stroke="#4a4e52" stroke-width="2.6" fill="none"/><path d="M${pts}" stroke="#c8ccd0" stroke-width=".8" fill="none" transform="translate(0 -1)"/>`;
  }
  return s;
}
// A small mine cart (vagoneta) full of ore, on its wheels. y is the rail.
function minecart(x, y, s = 1) {
  let g = shadow(0, 0, 34, 4, 0.45);
  for (const wx of [-18, 18]) g += `<circle cx="${wx}" cy="-6" r="7" fill="${rg([[0, '#6a6e72'], [1, '#1a1c1e']])}"/><circle cx="${wx}" cy="-6" r="2" fill="#9aa0a4"/>`;
  // the ore heaped above the rim
  let ore = '';
  for (let i = 0; i < 26; i++) ore += `<circle cx="${n1(R(-24, 24))}" cy="${n1(-42 - R(0, 10) * (1 - Math.abs(R(-1, 1)) * 0.4))}" r="${n1(R(3, 6.5))}" fill="${ball(k.pick(['#7a5a42', '#8a6a4a', '#6a6a64', '#a08060', '#5a4a3a']))}"/>`;
  g += ore;
  g += f(`<path d="M-30-44H30L24-10H-24z" fill="${lg([[0, '#8a4a2a'], [0.5, '#a8603a'], [1, '#6a3a22']], 0, 0, 1, 0)}"/>`, 'rust', 'grit');
  g += `<path d="M-30-44H30" stroke="#5a301a" stroke-width="2.4"/><path d="M-27-30H27M-25-18H25" stroke="#5a301a" stroke-width="1" opacity=".6"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
// A wooden gold pan (batea) seen at an angle, a little gravel and a few gold flecks in it
function batea(x, y, s = 1) {
  let g = shadow(0, 2, 30, 4, 0.4);
  g += f(`<ellipse cx="0" cy="-6" rx="28" ry="9" fill="${lg([[0, '#9a6a3a'], [1, '#5a3a1e']])}"/>`, 'wood');
  g += f(`<ellipse cx="0" cy="-7" rx="23" ry="6.4" fill="${rg([[0, '#3a2a1a'], [0.7, '#6a4a2a'], [1, '#8a5e32']], 0.5, 0.55, 0.6)}"/>`, 'wood');
  for (let i = 0; i < 18; i++) g += `<circle cx="${n1(R(-10, 10))}" cy="${n1(R(-9, -5))}" r="${n1(R(0.5, 1.3))}" fill="${i < 6 ? '#f2c840' : '#5a5a54'}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
// A piece of raw amber, glowing in the sun
const amber = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 1, 12, 2.5, 0.45)}<path d="M-11-2Q-13-10-6-14Q2-18 9-12Q14-6 10 0Q2 3-11-2z" fill="${rg([[0, '#ffd77a'], [0.45, '#e8901a'], [1, '#8a3e08']], 0.55, 0.45, 0.6, 0.62, 0.32)}"/><path d="M-4-11Q2-14 6-10" stroke="#fff4c8" stroke-width="1.2" fill="none" opacity=".8"/><circle cx="1" cy="-6" r="1.2" fill="#5a2a06" opacity=".6"/></g>`;
// A pickaxe leaning on something: handle from (x,y) up to the head
const pickaxe = (x, y, s = 1, rot = -24) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0V-62" stroke="#9a7444" stroke-width="4.4" stroke-linecap="round"/><path d="M1 0V-62" stroke="#c8a070" stroke-width="1.2"/><path d="M-24-56Q0-70 24-56Q0-64-24-56z" fill="${lg([[0, '#8a9096'], [1, '#3a3e42']])}" stroke="#2a2e32" stroke-width="1"/></g>`;
// A rough boulder
const boulder = (x, y, w, h, c = '#7a7268') => shadow(x, y, w * 0.6, 3.5, 0.45) + f(`<path d="M${x - w / 2} ${y}Q${x - w / 2 - 4} ${y - h * 0.7} ${x - w * 0.15} ${y - h}Q${x + w * 0.3} ${y - h - 3} ${x + w / 2} ${y - h * 0.4}Q${x + w / 2 + 3} ${y} ${x + w / 2 - 4} ${y}z" fill="${lg([[0, shade(c, 0.2)], [1, shade(c, -0.3)]], 0, 0, 1, 1)}"/>`, 'grit', 'mt');

// A row of sandbags at a doorway, two layers
function sandbags(x, y, n = 5, s = 1) {
  let g = '';
  for (let r = 0; r < 2; r++) for (let i = 0; i < n - r; i++) {
    const cx = i * 20 + r * 10, cy = -r * 9;
    g += f(`<path d="M${cx - 10} ${cy}Q${cx - 12} ${cy - 10} ${cx - 4} ${cy - 11}H${cx + 5}Q${cx + 12} ${cy - 10} ${cx + 10} ${cy}Q${cx} ${cy + 2} ${cx - 10} ${cy}z" fill="${lg([[0, '#d8c8a0'], [1, '#9a8a64']])}"/>`, 'grit');
  }
  return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(n * 10 - 10, 1, n * 11, 3, 0.4)}${g}</g>`;
}
// Slanting rain over the whole picture
const rain = (n = 260, op = 0.35) => `<g stroke="#dfe8ee" stroke-width=".7" opacity="${op}" stroke-linecap="round">${Array.from({ length: n }, () => { const x = R(-40, k.W + 20), y = R(-10, k.H), l = R(8, 18); return `<path d="M${n1(x)} ${n1(y)}l${n1(l * 0.45)} ${n1(l)}"/>`; }).join('')}</g>`;
// A royal palm bent by the wind: the kit's palm, sheared to the left
const bentPalm = (x, y, s, sk = -16) => `<g transform="translate(${x} ${y}) skewX(${sk}) translate(${-x} ${-y})">${k.palma(x, y, s)}</g>`;
// A plastic water jug (botellón)
const jug = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 11, 2, 0.35)}<path d="M-9 0V-22Q-9-28-4-29V-33H4V-29Q9-28 9-22V0z" fill="${lg([[0, '#7ab8d8', 0.85], [0.6, '#bfe0f0', 0.7], [1, '#5a98b8', 0.85]], 0, 0, 1, 0)}"/><rect x="-4.5" y="-36" width="9" height="4" rx="1" fill="#2a5aa8"/><path d="M-6-14h12" stroke="#fff" stroke-width=".6" opacity=".6"/></g>`;
// A flashlight lying down
const flashlight = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 1, 16, 2, 0.4)}<rect x="-14" y="-7" width="20" height="7" rx="2" fill="${cyl('#c8281e', 0.4)}"/><path d="M6-8h6v9h-6z" fill="${cyl('#3a3c3e', 0.4)}"/><ellipse cx="12" cy="-3.5" rx="1.4" ry="4.4" fill="#f6f0c8"/></g>`;

module.exports = {
  // Ley 307-04 (CODOPESCA): a fishing beach on the south coast at morning: yolas pulled up on the sand, a net hung to
  // dry between two posts with its floats, lobster traps stacked by the ranchito, a cooler and the day's fish on a board
  'ley-307-04-pesca-y-acuicultura': ['morning', () => k.sky() + k.cloud(110, 56, 130, 26) + k.cloud(330, 40, 90, 18) + k.cloud(440, 70, 60, 14, 0.7)
    + k.range({ base: 150, peaks: [[60, 26, 70], [150, 14, 60]], amp: 5, col: '#7a98a2', haze: 0.5 })
    + k.sea(150)
    + k.yola(120, 166, 0.36, '#c8281e') + k.yola(300, 160, 0.3, '#2a6a9a')
    // the beach
    + f(`<path d="M0 206Q120 196 240 202T480 196V300H0z" fill="${lg([[0, '#e8d8b4'], [1, '#c8ad80']])}"/>`, 'mt', 'grit')
    + `<path d="M0 206Q120 196 240 202T480 196" stroke="#ffffff" stroke-width="2" fill="none" opacity=".75"/><path d="M0 210Q120 201 240 207T480 201" stroke="#d8ccb0" stroke-width="3" fill="none" opacity=".6"/>`
    + k.coco(30, 236, 1.05, 1) + k.coco(460, 230, 0.9, -1)
    // the ranchito: posts and a palm-thatch roof
    + [352, 456].map((x) => rect(x - 3, 150, 6, 92, vgrad('#7a5a3a'))).join('')
    + f(`<path d="M334 154L404 128L474 154L468 162H340z" fill="${lg([[0, '#b8965a'], [1, '#8a6a3a']])}"/>`, 'grit') + Array.from({ length: 30 }, (_, i) => `<path d="M${340 + i * 4.4} 162l${n1(R(-1, 1))} ${n1(R(3, 7))}" stroke="#7a5a2e" stroke-width="1"/>`).join('')
    + nasa(360, 240, 54, 26, 12) + nasa(372, 214, 48, 24, 11) + nasa(420, 244, 50, 26, 12)
    + hungNet(150, 300, 150, 14, 60) + k.birds(4, 220, 70)
    + `<g transform="rotate(-6 120 262)">${k.yola(120, 262, 1.55, '#2a8a6a')}</g>` + `<g transform="rotate(3 300 280)">${k.yola(290, 282, 1.3, '#e8b830')}</g>`
    + cooler(236, 252, 1) + f(rect(196, 262, 70, 6, vgrad('#9a7a52')), 'wood') + fish(214, 259, 0.75, '#c8505a') + fish(246, 259, 0.7, '#7a9aa8')
    + k.owl(399, 189, 0.44, true)],

  // Ley 146-71 Minera: a small mine in the Cordillera Central: a hillside cut in red earth with its timbered entrance,
  // rails bringing out a cart of ore, a river at the foot where a gold pan rests on a rock, a lump of amber in the sun
  'ley-146-71-mineria': ['golden', () => k.sky() + k.cloud(90, 60, 120, 24) + k.cloud(360, 40, 90, 18)
    + k.cordillera(168, '#46703a')
    // the mountainside, green, and the open cut in it: red earth in benches, rock showing
    + f(`<path d="M120 236Q200 150 300 118Q400 92 480 100V240z" fill="${lg([[0, '#4e7a3a'], [1, '#2e5226']])}"/>`, 'mt', 'leaf')
    + f(`<path d="M170 232L210 170Q270 132 340 136Q410 140 470 176L480 236z" fill="${lg([[0, '#c0703e'], [0.5, '#a05a32'], [1, '#6e361c']])}"/>`, 'mt', 'grit')
    + [[196, 196, 474, 196], [214, 172, 470, 176], [238, 152, 440, 156]].map(([xa, ya, xb, yb], i) => `<path d="M${xa} ${ya}L${xb} ${yb}" stroke="#e0a06a" stroke-width="${2.4 - i * 0.5}" opacity=".75"/><path d="M${xa} ${ya + 2.5}L${xb} ${yb + 2.5}" stroke="#5a2a14" stroke-width="1.4" opacity=".5"/>`).join('')
    + Array.from({ length: 26 }, () => { const x = R(200, 470), y = R(150, 228); return `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(R(2, 6))}" ry="${n1(R(1.5, 3.5))}" fill="${ball('#8a7e72')}" opacity=".85"/>`; }).join('')
    + `<path d="M210 170Q270 132 340 136Q410 140 470 176" stroke="#3a6a2e" stroke-width="5" fill="none" filter="url(#leafy)"/>`
    + bocamina(300, 216, 50, 56)
    + k.ground(222, 'dirt')
    + rails(300, 216, 250, 292, 12, 60)
    + minecart(282, 246, 0.95)
    + k.shrubs(0, 150, 232, 16) + k.pine(40, 226, 0.6) + k.pine(96, 230, 0.5)
    // the river at the foot, from the left
    + k.f(`<path d="M0 262Q60 252 120 262T220 300H0z" fill="${lg([[0, '#6a9aa0'], [1, '#3a6a74']])}"/>`, 'water')
    + `<path d="M0 262Q60 252 120 262T220 300" stroke="#e8f0e8" stroke-width="1.2" fill="none" opacity=".6"/>`
    + boulder(96, 280, 60, 24) + batea(96, 266, 0.75)
    + k.wheelbarrow(400, 262, 1.05) + pickaxe(436, 262, 0.9, 20) + k.hardhat(360, 270, 0.9, '#f0b020')
    + boulder(176, 288, 34, 14, '#8a7a6a') + amber(176, 276, 0.9)
    + k.owl(212, 290, 0.44, true)],

  // Ley 147-02 de Gestión de Riesgos: a barrio as a hurricane comes in: the sky dark, royal palms bent by the wind,
  // rain slanting, the river brown and high; casitas with zinc roofs, sandbags at a door, the school open as REFUGIO,
  // and on its gallery the emergency kit: water jugs, a radio, a flashlight
  'ley-147-02-gestion-de-riesgos': ['storm', () => k.sky() + k.cloudDeck(150)
    + k.cordillera(176, '#3a5530')
    + bentPalm(60, 226, 0.95, -18) + bentPalm(110, 232, 0.8, -22)
    + k.building({ x: 140, y: 236, w: 92, h: 56, paint: '#e8c070', roof: 'zinc', wood: true, win: 'persiana', winCol: '#3a7a8a' })
    + k.building({ x: 250, y: 238, w: 196, h: 76, paint: '#eae2cc', roof: 'flat', win: 'persiana', winCol: '#2a5a8a', nwin: 4 })
    + k.signBoard(300, 156, 96, 18, 'REFUGIO', { posts: false, bg: '#1f6a3a', fg: '#ffffff', size: 12 })
    + k.ground(236, 'soil')
    // the gallery floor of the school, with the kit on it
    + f(rect(250, 236, 196, 8, vgrad('#a8a49a', 0.1, -0.2)), 'grit')
    + jug(278, 236, 0.75) + jug(294, 236, 0.75) + k.radio(330, 236, 0.45) + flashlight(362, 236, 0.8)
    + sandbags(144, 244, 5, 0.9)
    // the swollen river crossing the front
    + k.f(`<path d="M0 256Q120 248 240 258T480 252V300H0z" fill="${lg([[0, '#8a6e4a'], [1, '#5a4430']])}"/>`, 'water')
    + `<path d="M0 256Q120 248 240 258T480 252" stroke="#c8b08a" stroke-width="1.4" fill="none" opacity=".7"/>`
    + Array.from({ length: 14 }, () => `<path d="M${n1(R(0, 470))} ${n1(R(262, 296))}q8-3 16 0" stroke="#d8c8a8" stroke-width=".8" fill="none" opacity=".5"/>`).join('')
    + k.signBoard(36, 236, 70, 16, 'PELIGRO', { bg: '#f2c020', fg: '#1a1a1a', size: 9, rot: -8 })
    + rain(300, 0.4)
    + k.owl(432, 236, 0.42, true)],
};
