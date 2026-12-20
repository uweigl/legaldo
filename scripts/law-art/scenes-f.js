// Scenes, one per law id: [time of day, () => svg body]. See kit.js for the pieces and the light.
// Batch F: the old credit-bureau law, telecommunications and civil aviation.
'use strict';
const k = require('./kit');

const { R, n1, shade, lg, rg, cyl, vgrad, ball, f, shadow } = k;

// ---- Small pieces the kit lacks
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
const label = (x, y, s, size, fill, extra = '') => `<text x="${x}" y="${y}" font-family="DejaVu Sans, Arial" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="middle"${extra ? ' ' + extra : ''}>${s}</text>`;

// An old wooden card-index cabinet: a grid of small drawers with brass label holders and knobs; one drawer pulled out
// towards us, full of index cards, one card standing up with a red tab. y is the floor.
function cardCabinet(x, y, w, h, cols, rows, open = [3, 2]) {
  const wood = '#6e4226', top = y - h, side = 16, legH = 14;
  const bodyB = y - legH;
  let s = k.cast(x - 6, y, w * 0.7, 46, 0.3) + shadow(x + w / 2 - 8, y + 1, w / 2 + 14, 4, 0.5);
  // legs
  for (const lx of [x + 6, x + w - 14]) s += rect(lx, bodyB, 8, legH, cyl(shade(wood, -0.2), 0.4));
  s += `<path d="M${x - side + 4} ${bodyB - side * 0.42 + 2}v${legH - 2}h6v${-legH + 2}z" fill="${shade(wood, -0.55)}"/>`;
  // side face (in shade) and the top slab
  s += f(`<path d="M${x} ${bodyB}V${top}l${-side} ${-side * 0.42}V${bodyB - side * 0.42}z" fill="${lg([[0, shade(wood, -0.5)], [1, shade(wood, -0.38)]])}"/>`, 'woodv', 'mt');
  s += f(`<path d="M${x - 4} ${top}l${-side} ${-side * 0.42}H${x + w - side + 4}l${side} ${side * 0.42}z" fill="${lg([[0, shade(wood, -0.05)], [1, shade(wood, 0.25)]], 0, 0, 1, 0)}"/>`, 'wood');
  s += rect(x - 4, top, w + 8, 6, vgrad(shade(wood, 0.1), 0.15, -0.25));
  // the front, then the drawers
  s += f(rect(x, top + 6, w, bodyB - top - 6, lg([[0, shade(wood, 0.06)], [0.6, wood], [1, shade(wood, -0.16)]], 0, 0, 1, 0)), 'woodv', 'mt');
  const gx = x + 6, gy = top + 12, gw = w - 12, gh = bodyB - top - 22, cw = gw / cols, ch = gh / rows;
  let open3d = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const dx = gx + c * cw + 1.5, dy = gy + r * ch + 1.5, dw = cw - 3, dh = ch - 3;
    if (c === open[0] && r === open[1]) {
      // the empty slot, deep and dark
      s += rect(dx, dy, dw, dh, lg([[0, '#0e0703'], [1, '#2a170a']]));
      // the pulled drawer, nearer to us: its open top full of cards, then its front, a little larger and lower
      const pull = 30, sc = 1.16, fw = dw * sc, fh = dh * sc, fx = dx + dw / 2 - fw / 2 - 4, fy = dy + pull;
      open3d += `<path d="M${n1(dx)} ${n1(dy + 2)}L${n1(fx)} ${n1(fy)}H${n1(fx + fw)}L${n1(dx + dw)} ${n1(dy + 2)}z" fill="${lg([[0, '#3a2414'], [1, '#5a3a20']])}"/>`;
      for (let i = 0; i < 13; i++) {
        const t = i / 12, cy = dy + 4 + t * (pull - 4), lx = dx + 2 + (fx - dx) * t, rx = dx + dw - 2 + (fx + fw - dx - dw) * t, lift = i === 6 ? 13 : R(0, 1.2);
        open3d += `<path d="M${n1(lx + 1)} ${n1(cy - lift)}H${n1(rx - 1)}v${n1(lift + 2.6)}H${n1(lx + 1)}z" fill="${lg([[0, '#f7f1e2'], [1, '#d9ceb4']])}"/><path d="M${n1(lx + 1)} ${n1(cy - lift)}H${n1(rx - 1)}" stroke="#a89a7a" stroke-width=".5"/>`;
        if (i === 6) open3d += rect(rx - 9, cy - lift - 4, 7, 4.5, '#c8281e') + `<path d="M${n1(lx + 4)} ${n1(cy - lift + 4)}h${n1((rx - lx) * 0.6)}M${n1(lx + 4)} ${n1(cy - lift + 7)}h${n1((rx - lx) * 0.45)}" stroke="#6a6a7a" stroke-width=".6" opacity=".7"/>`;
      }
      open3d += `<path d="M${n1(fx)} ${n1(fy)}L${n1(dx)} ${n1(dy + 2)}V${n1(dy + dh)}L${n1(fx)} ${n1(fy + fh)}z" fill="${shade(wood, -0.45)}"/>`;
      open3d += shadow(fx + fw / 2, fy + fh + 2, fw / 2 + 4, 3, 0.5);
      open3d += f(rect(fx, fy, fw, fh, vgrad(shade(wood, 0.08), 0.12, -0.2)), 'wood');
      open3d += rect(fx + fw / 2 - 7, fy + fh * 0.22, 14, 7, lg([[0, '#e8c870'], [1, '#9a7a30']])) + rect(fx + fw / 2 - 5.5, fy + fh * 0.22 + 1.5, 11, 4, '#f6efdc');
      open3d += `<circle cx="${n1(fx + fw / 2)}" cy="${n1(fy + fh * 0.7)}" r="2.6" fill="${ball('#d9b050')}"/>`;
      continue;
    }
    s += f(rect(dx, dy, dw, dh, vgrad(shade(wood, R(-0.06, 0.06)), 0.1, -0.18)), 'wood');
    s += `<path d="M${n1(dx)} ${n1(dy + dh)}h${n1(dw)}V${n1(dy)}" stroke="#000" stroke-width=".8" opacity=".35" fill="none"/><path d="M${n1(dx)} ${n1(dy + dh)}V${n1(dy)}h${n1(dw)}" stroke="#fff" stroke-width=".5" opacity=".18" fill="none"/>`;
    s += rect(dx + dw / 2 - 6, dy + dh * 0.2, 12, 6, lg([[0, '#e0c070'], [1, '#8a6a28']])) + rect(dx + dw / 2 - 4.6, dy + dh * 0.2 + 1.3, 9.2, 3.4, '#efe6cc');
    s += `<circle cx="${n1(dx + dw / 2)}" cy="${n1(dy + dh * 0.68)}" r="2.2" fill="${ball('#c9a04a')}"/>`;
  }
  return s + open3d;
}

// A red-and-white lattice telecom tower: legs, cross bracing, platforms, panel antennas and two dishes. y is its foot.
function towerLattice(x, y, h, s = 1) {
  const wb = 30, wt = 7; // half widths at the base and the top
  const at = (t) => [wb + (wt - wb) * t]; // half width at height fraction t
  const bands = 7;
  let g = shadow(-14, 0, 40, 4, 0.4);
  // the legs, banded red and white
  for (const side of [-1, 1]) {
    for (let i = 0; i < bands; i++) {
      const t0 = i / bands, t1 = (i + 1) / bands;
      g += `<path d="M${n1(side * at(t0))} ${n1(-h * t0)}L${n1(side * at(t1))} ${n1(-h * t1)}" stroke="${i % 2 ? '#f2f0ea' : '#c8281e'}" stroke-width="${side < 0 ? 2.4 : 2.1}"/>`;
    }
  }
  // the bracing: an X in every bay, and a horizontal at each joint
  const bays = 14;
  let br = '';
  for (let i = 0; i < bays; i++) {
    const t0 = i / bays, t1 = (i + 1) / bays, y0 = -h * t0, y1 = -h * t1, w0 = at(t0), w1 = at(t1);
    br += `<path d="M${n1(-w0)} ${n1(y0)}L${n1(w1)} ${n1(y1)}M${n1(w0)} ${n1(y0)}L${n1(-w1)} ${n1(y1)}M${n1(-w1)} ${n1(y1)}H${n1(w1)}" />`;
  }
  g += `<g stroke="#8a8e92" stroke-width=".7" fill="none" opacity=".9">${br}</g>`;
  // two platforms with railings
  for (const t of [0.62, 0.9]) {
    const yy = -h * t, w = at(t) + 8;
    g += rect(-w, yy - 1.4, w * 2, 2.8, '#6a6e72') + `<path d="M${n1(-w)} ${n1(yy - 6)}H${n1(w)}M${n1(-w)} ${n1(yy - 6)}v6M${n1(w)} ${n1(yy - 6)}v6M0 ${n1(yy - 6)}v6" stroke="#7a7e82" stroke-width=".6"/>`;
  }
  // panel antennas around the top, three to a side
  for (const [px, ph] of [[-15, 20], [-9, 22], [9, 22], [15, 20], [0, 22]]) {
    const yy = -h * 0.9 - 4;
    g += rect(px - 2.2, yy - ph, 4.4, ph, lg([[0, '#d9dcde'], [0.6, '#f4f5f4'], [1, '#a8adb0']], 0, 0, 1, 0)) + `<path d="M${px} ${yy}v4" stroke="#6a6e72" stroke-width=".7"/>`;
  }
  // two microwave dishes lower down
  for (const [dx, dy, r, flip] of [[-at(0.62) - 7, -h * 0.66, 7, -1], [at(0.5) + 6, -h * 0.5, 6, 1]]) {
    g += `<g transform="translate(${n1(dx)} ${n1(dy)}) scale(${flip} 1)"><ellipse rx="${r * 0.42}" ry="${r}" fill="${lg([[0, '#f2f2ee'], [1, '#b8bcbf']], 0, 0, 1, 0)}"/><ellipse cx="-1" rx="${r * 0.32}" ry="${r * 0.82}" fill="#d9dcdc"/><path d="M${r * 0.42} 0h4" stroke="#6a6e72" stroke-width="1.2"/></g>`;
  }
  // the beacon on the top, and the lightning rod
  g += `<path d="M0 ${-h - 26}v-10" stroke="#5a5e62" stroke-width=".8"/><circle cy="${-h - 28}" r="2.2" fill="#e8281e"/><circle cy="${-h - 28}" r="6" fill="#ff5a3a" opacity=".25" filter="url(#b2)"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
// The small equipment shelter at the foot of the tower, inside a chain-link fence
function shelter(x, y) {
  let s = shadow(x + 24, y, 34, 3, 0.4);
  s += f(`<path d="M${x} ${y}V${y - 26}l-8 -3.4V${y - 3.4}z" fill="${shade('#d9d6cc', -0.4)}"/>`, 'grit');
  s += f(rect(x, y - 26, 48, 26, vgrad('#e6e2d6', 0.05, -0.15)), 'grit', 'stain');
  s += rect(x - 9, y - 30, 58, 4, vgrad('#9a9a94')) + rect(x + 30, y - 20, 11, 20, vgrad('#8a8e8a')) + rect(x + 6, y - 18, 16, 7, '#7a7e7a', 'opacity=".7"');
  return s;
}
function chainFence(x0, x1, y, h = 16) {
  let s = '';
  for (let x = x0; x <= x1; x += 18) s += `<path d="M${x} ${y}v${-h}" stroke="#7a7e80" stroke-width="1.3"/>`;
  s += `<path d="M${x0} ${y - h}H${x1}" stroke="#8a8e90" stroke-width="1"/>`;
  let mesh = ''; for (let x = x0; x < x1; x += 3) mesh += `<path d="M${x} ${y}l3 ${-h}M${x + 3} ${y}l-3 ${-h}"/>`;
  s += `<g stroke="#9aa0a2" stroke-width=".35" opacity=".55">${mesh}</g>`;
  return s;
}

// A parked airliner seen from the side, no markings: fuselage, cabin windows, the wing root, an engine and the doors.
// x is the nose; y the ground under the wheels.
function airliner(x, y, len) {
  const r = len * 0.075, cy = y - r - 24; // fuselage radius and centre line
  let s = shadow(x + len * 0.45, y + 1, len * 0.5, 5, 0.45);
  // the tail fin rising at the far right (cropped by the frame)
  s += f(`<path d="M${x + len * 0.86} ${cy - r * 0.6}L${x + len * 0.98} ${cy - r * 3.2}H${x + len * 1.08}L${x + len * 1.04} ${cy - r * 0.4}z" fill="${lg([[0, '#e8ecef'], [1, '#b8c0c6']], 0, 0, 1, 0)}"/>`, 'grit');
  // the far wing, in shade, then the fuselage
  s += `<path d="M${x + len * 0.42} ${cy + r * 0.5}L${x + len * 0.62} ${cy - r * 0.2}L${x + len * 0.66} ${cy - r * 0.05}L${x + len * 0.5} ${cy + r * 0.6}z" fill="#9aa4ac"/>`;
  const body = `<path d="M${x + r * 1.6} ${cy - r}H${x + len * 0.9}Q${x + len * 1.05} ${cy - r * 0.9} ${x + len * 1.1} ${cy - r * 0.3}V${cy + r * 0.2}Q${x + len * 0.98} ${cy + r} ${x + len * 0.86} ${cy + r}H${x + r * 1.6}Q${x - r * 0.2} ${cy + r} ${x} ${cy + r * 0.1}Q${x + r * 0.2} ${cy - r} ${x + r * 1.6} ${cy - r}z"`;
  s += `${body} fill="${lg([[0, '#ffffff'], [0.45, '#eef1f3'], [0.75, '#c9d0d6'], [1, '#8a949c']])}"/>`;
  // a soft grey belly line and a thin cheat line along the windows
  s += `<path d="M${x + r * 0.8} ${cy + r * 0.55}H${x + len * 0.9}" stroke="#a8b2ba" stroke-width="${r * 0.5}" opacity=".35"/>`;
  s += `<path d="M${x + r * 2.2} ${cy - r * 0.08}H${x + len * 0.92}" stroke="#2a5a8a" stroke-width="1.1" opacity=".55"/>`;
  // cockpit windows, cabin windows
  s += `<path d="M${x + r * 0.9} ${cy - r * 0.52}l${r * 0.5} -${r * 0.1}l${r * 0.1} ${r * 0.3}h-${r * 0.75}z" fill="#1a2a3a"/>`;
  for (let wx = x + r * 3.2; wx < x + len * 0.86; wx += 6.4) s += `<rect x="${n1(wx)}" y="${n1(cy - r * 0.42)}" width="2.8" height="4" rx="1.2" fill="#22303e"/>`;
  // doors: front passenger door and the cargo hold door (open, dark)
  s += `<rect x="${x + r * 2.2}" y="${cy - r * 0.62}" width="${r * 0.55}" height="${r * 1.1}" rx="2" fill="none" stroke="#8a949c" stroke-width=".9"/>`;
  s += rect(x + len * 0.24, cy + r * 0.12, r * 1.1, r * 0.72, lg([[0, '#0e141a'], [1, '#2a3640']]));
  // the near wing and its engine
  s += `<path d="M${x + len * 0.4} ${cy + r * 0.3}L${x + len * 0.74} ${cy + r * 1.2}L${x + len * 0.8} ${cy + r * 1.18}L${x + len * 0.58} ${cy + r * 0.2}z" fill="${lg([[0, '#dfe4e8'], [1, '#9aa4ac']])}"/>`;
  const ex = x + len * 0.44, ey = cy + r * 1.35;
  s += `<path d="M${ex + 6} ${ey - r * 0.6}h${r * 1.2}" stroke="#b8c0c6" stroke-width="${r * 0.3}"/>`;
  s += `<rect x="${ex}" y="${ey - r * 0.5}" width="${r * 2.2}" height="${r}" rx="${r * 0.48}" fill="${cyl('#cdd3d8', 0.4)}" transform="rotate(90 ${ex + r * 1.1} ${ey}) rotate(-90 ${ex + r * 1.1} ${ey})"/>`;
  s += `<ellipse cx="${ex + 1}" cy="${ey}" rx="${r * 0.22}" ry="${r * 0.48}" fill="#2a3036"/><ellipse cx="${ex + 1}" cy="${ey}" rx="${r * 0.12}" ry="${r * 0.3}" fill="#4a525a"/>`;
  // landing gear: nose wheel and main wheels
  const gear = (gx) => `<path d="M${gx} ${cy + r * 0.8}V${y - 7}" stroke="#4a4e52" stroke-width="2.2"/><circle cx="${gx - 3}" cy="${y - 5.5}" r="5.5" fill="#1a1a1a"/><circle cx="${gx + 4}" cy="${y - 5.5}" r="5.5" fill="#222"/><circle cx="${gx + 4}" cy="${y - 5.5}" r="2" fill="#6a6e72"/>`;
  s += gear(x + r * 2.6) + gear(x + len * 0.58);
  return s;
}
// The belt loader: a sloping conveyor on a small truck, from the apron up to the hold door, bags riding up it
function beltLoader(x0, y0, x1, y1) {
  let s = shadow((x0 + x1) / 2, y0 + 2, (x1 - x0) / 2 + 10, 3, 0.45);
  // the truck chassis under the low end
  s += rect(x0 - 6, y0 - 16, 46, 12, vgrad('#e0b020', 0.1, -0.25)) + rect(x0 - 2, y0 - 24, 16, 9, lg([[0, '#3a4a5a'], [1, '#1a2430']])) + rect(x0 - 3, y0 - 25, 18, 2, '#c89a18');
  for (const wx of [x0 + 2, x0 + 32]) s += `<circle cx="${wx}" cy="${y0 - 4}" r="4.4" fill="#1a1a1a"/><circle cx="${wx}" cy="${y0 - 4}" r="1.6" fill="#7a7e80"/>`;
  // supports and the belt
  s += `<path d="M${x0 + 30} ${y0 - 16}L${(x0 + x1) / 2} ${(y0 + y1) / 2 - 6}" stroke="#5a5e62" stroke-width="2.4"/>`;
  s += `<path d="M${x0} ${y0 - 18}L${x1} ${y1}L${x1} ${y1 + 5}L${x0} ${y0 - 13}z" fill="#2a2c2e"/><path d="M${x0} ${y0 - 18}L${x1} ${y1}" stroke="#c89a18" stroke-width="1.6"/>`;
  // two bags riding up the belt
  const ang = (Math.atan2(y1 - (y0 - 18), x1 - x0) * 180) / Math.PI;
  for (const [t, c] of [[0.35, '#2a5a8a'], [0.68, '#6a2a5a']]) {
    const bx = x0 + (x1 - x0) * t, by = y0 - 18 + (y1 - y0 + 18) * t;
    s += `<g transform="translate(${n1(bx)} ${n1(by)}) rotate(${n1(ang)})"><rect x="-9" y="-11" width="18" height="11" rx="2" fill="${lg([[0, shade(c, 0.25)], [1, shade(c, -0.3)]])}"/><path d="M-3-11v-2h6v2" stroke="#1a1a1a" stroke-width="1" fill="none"/></g>`;
  }
  return s;
}
// A low baggage cart: flat bed on four small wheels and a drawbar, piled with suitcases
function bagCart(x, y, w) {
  let s = shadow(x + w / 2, y + 1, w / 2 + 10, 3.5, 0.5);
  s += `<path d="M${x - 26} ${y - 12}L${x} ${y - 10}" stroke="#3a3e42" stroke-width="2.4"/><circle cx="${x - 27}" cy="${y - 12}" r="2.6" fill="none" stroke="#3a3e42" stroke-width="1.4"/>`;
  s += rect(x, y - 16, w, 7, vgrad('#4a6a8a', 0.15, -0.3)) + rect(x, y - 16, w, 2, '#7a9ab8');
  for (const sx of [x, x + w - 3]) s += rect(sx, y - 34, 3, 20, '#4a6a8a');
  s += `<path d="M${x + 1} ${y - 32}H${x + w - 1}" stroke="#4a6a8a" stroke-width="1.4"/>`;
  for (const wx of [x + 12, x + w - 12]) s += `<circle cx="${wx}" cy="${y - 5}" r="5" fill="#1a1a1a"/><circle cx="${wx}" cy="${y - 5}" r="1.8" fill="#8a8e90"/>`;
  return s;
}

module.exports = {
  // Ley 288-05 de los burós de crédito (derogada): an old wooden card-index cabinet in a quiet records room, one drawer
  // pulled out with its cards and a red-tabbed card standing up; a louvred window onto a royal palm, dust in the light
  'ley-288-05-buros-de-credito': ['indoor', () => {
    const shaft = `<path d="M372 64H442L300 300H150z" fill="${lg([[0, '#fff3d0', 0.28], [1, '#fff3d0', 0]])}" filter="url(#b5)"/>`;
    let dust = ''; for (let i = 0; i < 40; i++) { const t = k.rnd(), yy = 70 + t * 220, xx = 372 - t * 210 + k.rnd() * (70 + t * 80); dust += `<circle cx="${n1(xx)}" cy="${n1(yy)}" r="${n1(R(0.4, 1))}" fill="#fff6dc" opacity="${n1(R(0.3, 0.8))}"/>`; }
    return k.room({ wall: '#d8cba6', floorY: 252, floor: 'wood', floorCol: '#7a5030' })
      + k.wallWindow(372, 64, 70, 96, k.sky() + k.cloud(400, 90, 50, 12) + k.palma(420, 178, 0.55) + k.shrubs(372, 442, 162, 10), '#efe6d2', '#4a7a6a')
      + k.calendar(48, 74, 58, 70, [1, 2])
      + shaft
      + cardCabinet(150, 274, 176, 176, 5, 6, [3, 3])
      + k.archiveBox(60, 262, 54, 30) + k.archiveBox(66, 232, 46, 28)
      + dust
      + k.owl(196, 97, 0.44, true);
  }],
  // Ley 153-98 General de Telecomunicaciones: a red-and-white lattice phone tower on a green hill above a village of
  // zinc-roofed casitas, its small shelter and fence at the foot, the Cordillera behind, a morning sky
  'ley-153-98-telecomunicaciones': ['morning', () => {
    const hill = f(`<path d="M120 214Q190 150 268 146Q350 142 420 196Q450 212 480 214V300H120z" fill="${lg([[0, '#6a9a44'], [1, '#3e6a28']])}"/>`, 'mt', 'grit');
    return k.sky() + k.cloud(90, 58, 120, 26) + k.cloud(360, 40, 80, 18) + k.wisp(200, 30)
      + k.cordillera(176) + k.ground(214, 'grass')
      + hill + k.shrubs(130, 220, 196, 12) + k.shrubs(330, 440, 190, 10)
      + chainFence(232, 318, 160, 14)
      + shelter(286, 156)
      + towerLattice(262, 158, 118)
      + k.palma(150, 222, 0.75) + k.palma(446, 214, 0.62)
      + k.building({ x: 16, y: 262, w: 96, h: 50, paint: '#f2c8a0', roof: 'zinc', rh: 18, win: 'persiana', winCol: '#2a6a8a' })
      + k.building({ x: 182, y: 270, w: 104, h: 54, paint: '#a8d4c8', roof: 'zinc', rh: 18, win: 'bars', awning: '#1f6a9a', sign: 'COLMADO', signCol: '#c8281e', signText: '#fff' })
      + k.building({ x: 330, y: 266, w: 92, h: 48, paint: '#f4e08a', roof: 'zinc', rh: 18, win: 'persiana', winCol: '#7a3a2a' })
      + k.blades(270, 300, 140)
      + k.alambrada(0, 480, 290)
      + shadow(122, 293, 26, 4, 0.5) + f(`<path d="M98 293Q100 276 114 272Q132 268 144 278Q150 286 148 293z" fill="${lg([[0, '#b8b0a0'], [1, '#6a645a']])}"/>`, 'grit', 'mt')
      + k.owl(122, 276, 0.44);
  }],
  // Ley 491-06 de Aviación Civil: on the apron of a Dominican airport in the golden afternoon, a white airliner with no
  // markings, the belt loader carrying bags up to its hold, a baggage cart piled with suitcases in front, the control
  // tower and royal palms behind the airport fence
  'ley-491-06-aviacion-civil': ['golden', () => {
    const towerCtl = `${shadow(68, 214, 16, 2, 0.3)}${f(rect(60, 120, 16, 94, vgrad('#e6e2d6', 0.05, -0.15)), 'grit')}<path d="M52 120h32l-4-20H56z" fill="${lg([[0, '#3a5a70'], [0.5, '#8ab0c8'], [1, '#2a4050']], 0, 0, 1, 0)}"/>${rect(50, 98, 36, 4, '#d9d6cc')}${rect(54, 120, 28, 4, '#cfcbc0')}<path d="M68 98v-10" stroke="#5a5e62" stroke-width="1"/><circle cx="68" cy="87" r="1.6" fill="#e8281e"/>`;
    const terminal = f(rect(96, 176, 170, 38, vgrad('#ece6d8', 0.04, -0.14)), 'grit') + rect(96, 172, 170, 5, '#d0cabc') + rect(104, 186, 154, 16, lg([[0, '#4a6a80'], [1, '#2a3a4a']]), 'opacity=".85"');
    let marks = ''; for (let i = 0; i < 6; i++) marks += `<path d="M${-40 + i * 110} 300L${150 + i * 50} 232" stroke="#f0d040" stroke-width="2" opacity=".55"/>`;
    return k.sky() + k.cloud(120, 54, 120, 24) + k.cloud(330, 44, 90, 18)
      + k.cordillera(184) + k.ground(214, 'concrete')
      + towerCtl + terminal
      + k.palma(292, 214, 0.62) + k.palma(318, 216, 0.55) + k.palma(30, 216, 0.58)
      + chainFence(0, 480, 222, 12)
      + f(rect(0, 222, 480, 78, lg([[0, '#9a958a'], [1, '#c9c3b6']])), 'grit', 'mt') + marks
      + airliner(150, 262, 360)
      + beltLoader(130, 278, 236, 236)
      + bagCart(28, 292, 112)
      + k.suitcase(50, 276, 0.42, '#8a1f1a') + k.suitcase(82, 276, 0.46, '#1f4a7a') + k.suitcase(116, 276, 0.4, '#2a6a3a')
      + k.suitcase(66, 256, 0.38, '#c8902a')
      + k.owl(66, 238, 0.44, true);
  }],
};
