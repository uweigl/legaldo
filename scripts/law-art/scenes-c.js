// Scenes, one per law id: [time of day, () => svg body]. See kit.js for the pieces and the light.
'use strict';
const k = require('./kit');

const { R, n1, shade, mix, lg, rg, cyl, vgrad, ball, f, shadow } = k;

// ---- Small pieces this set needs that the kit does not have
// A flat thing lying on a surface, seen from above at an angle: squash it and lean it back
const flat = (x, y, inner, sy = 0.45, skew = -18, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) skewX(${skew}) scale(1 ${sy})">${inner}</g>`;
// A whole outdoor picture (480 × 300) fitted into a window
const view = (x, y, w, h, inner) => `<g transform="translate(${x} ${y}) scale(${n1(w / 480 * 1000) / 1000} ${n1(h / 300 * 1000) / 1000})">${inner}</g>`;
// A strip of tape over a corner
const tape = (x, y, rot = -30, w = 14) => `<rect x="${x - w / 2}" y="${y - 3}" width="${w}" height="6" fill="#efe6c4" opacity=".72" transform="rotate(${rot} ${x} ${y})"/>`;
// A paper taped to a wall or a shutter
const taped = (x, y, w, h, rot = 0, opt = {}) => `<g transform="translate(${x} ${y}) rotate(${rot})">${k.paper(0, 0, w, h, 0, opt)}${tape(2, 2, -35)}${tape(w - 2, 2, 35)}</g>`;
// A rolling metal shutter (the cortina de hierro) with its box on top and a padlock at the foot
function shutter(x, y, w, h) {
  let s = f(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${lg([[0, '#6f777d'], [0.45, '#a3abb1'], [0.8, '#c2c8cc'], [1, '#8a9296']], 0, 0, 1, 0)}"/>`, 'rust', 'mt', 'grit');
  for (let yy = y + 3; yy < y + h - 1; yy += 3.2) s += `<path d="M${x} ${n1(yy)}h${w}" stroke="#3e4448" stroke-width=".7" opacity=".5"/><path d="M${x} ${n1(yy + 1)}h${w}" stroke="#ffffff" stroke-width=".4" opacity=".22"/>`;
  s += `<rect x="${x - 5}" y="${y}" width="5" height="${h}" fill="#4a5054"/><rect x="${x + w}" y="${y}" width="5" height="${h}" fill="#5a6064"/>`;
  s += `<rect x="${x - 6}" y="${y - 9}" width="${w + 12}" height="10" rx="1.5" fill="${vgrad('#8a9298', 0.15, -0.25)}"/><rect x="${x - 6}" y="${y}" width="${w + 12}" height="3" fill="#000" opacity=".25" filter="url(#b1)"/>`;
  s += `<rect x="${x}" y="${y + h - 5}" width="${w}" height="5" fill="${vgrad('#7a8288')}"/>` + k.padlock(x + w / 2, y + h + 2, 0.7, '#b8b0a0');
  return s;
}
// Sugar cane: rows of tall stalks with long arching leaves, smaller and hazier towards the back
function caneField(x0, x1, y0, y1, n, hmax = 80) {
  const st = [];
  for (let i = 0; i < n; i++) st.push([R(x0, x1), R(y0, y1)]);
  st.sort((a, b) => a[1] - b[1]);
  let s = '';
  for (const [x, y] of st) {
    const t = (y - y0) / (y1 - y0 + 0.01), sc = 0.4 + 0.6 * t, h = R(0.75, 1.05) * hmax * sc, lean = R(-4, 4) * sc;
    const pal = t < 0.3 ? ['#8a9a5a', '#7a8e52', '#a3a868'] : ['#5f7f2a', '#7a9a3a', '#9aae4a', '#4f6e24', '#b8b060'];
    s += `<path d="M${n1(x)} ${n1(y)}l${n1(lean)} ${n1(-h)}" stroke="${t < 0.3 ? '#8a8a5a' : k.pick(['#8a7a3a', '#9a8a42', '#6f7a32'])}" stroke-width="${n1(1.6 * sc)}"/>`;
    for (let j = 0; j < 5; j++) {
      const hy = y - h * R(0.45, 1), hx = x + lean * ((y - hy) / h), side = j % 2 ? 1 : -1, L = R(16, 30) * sc;
      s += `<path d="M${n1(hx)} ${n1(hy)}q${n1(side * L * 0.5)} ${n1(-L * 0.45)} ${n1(side * L)} ${n1(L * R(0.05, 0.5))}" stroke="${k.pick(pal)}" stroke-width="${n1(R(0.8, 1.5) * sc)}" fill="none" stroke-linecap="round"/>`;
    }
  }
  return s;
}
// A wooden bench whose seat top shows, so things can lie on it; returns [svg, seatY]
function seatBench(x, y, w, depth = 18, c = '#8a5a32') {
  const ys = y - 24;
  let s = shadow(x + w / 2 - 14, y, w / 2 + 10, 4, 0.4) + `<path d="M${x + 12} ${ys}V${y}M${x + w - 14} ${ys}V${y}" stroke="${shade(c, -0.35)}" stroke-width="5"/><path d="M${x + 20} ${ys - depth}V${y - 6}M${x + w - 6} ${ys - depth}V${y - 6}" stroke="${shade(c, -0.5)}" stroke-width="4"/>`;
  s += f(`<path d="M${x} ${ys}h${w}l8 ${-depth}h${-w}z" fill="${lg([[0, shade(c, 0.1)], [1, shade(c, 0.25)]])}"/>`, 'wood', 'grit');
  for (let i = 1; i < 3; i++) s += `<path d="M${x + i * 8 / 3} ${n1(ys - (depth * i) / 3)}h${w}" stroke="#2a1406" stroke-width=".7" opacity=".45"/>`;
  s += f(`<rect x="${x}" y="${ys}" width="${w}" height="5" fill="${vgrad(c, -0.05, -0.3)}"/>`, 'wood');
  return s;
}
// A certificate with a double border and a gold seal (no emblem)
const certificate = (w = 60, h = 78, ink = '#2a4a3a') => `<rect x="2" y="3" width="${w}" height="${h}" fill="#000" opacity=".25" filter="url(#b2)"/>${f(`<rect width="${w}" height="${h}" fill="${lg([[0, '#fbf6e6'], [1, '#efe6cc']], 0, 0, 1, 1)}"/>`, 'paper')}<rect x="3" y="3" width="${w - 6}" height="${h - 6}" fill="none" stroke="${ink}" stroke-width="1.2"/><rect x="5" y="5" width="${w - 10}" height="${h - 10}" fill="none" stroke="${ink}" stroke-width=".5"/><rect x="${w * 0.22}" y="11" width="${w * 0.56}" height="3" fill="${ink}" opacity=".85"/>${[20, 25, 30, 35, 40, 45].map((yy, i) => `<rect x="10" y="${yy * h / 78}" width="${(w - 20) * (i === 5 ? 0.5 : 1)}" height="1.2" fill="#4a4a4a" opacity=".5"/>`).join('')}<circle cx="${w * 0.28}" cy="${h - 14}" r="6" fill="${ball('#c9a040')}"/><path d="M${w * 0.28 - 3} ${h - 9}l-2 8 3-2 1 3 1-8M${w * 0.28 + 3} ${h - 9}l2 8-3-2-1 3-1-8" fill="#a8261a"/><path d="M${w * 0.55} ${h - 12}q4-7 7-1t6-2t5 0" stroke="#1f2a5a" stroke-width=".8" fill="none"/>`;
// A car key with its black fob
const carKey = (x, y, rot = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${shadow(10, 4, 20, 4, 0.35)}<circle cx="-8" cy="0" r="5" fill="none" stroke="#b8c0c6" stroke-width="1.4"/><rect x="-2" y="-8" width="22" height="16" rx="7" fill="${lg([[0, '#3a3c40'], [1, '#0f1012']], 0, 0, 1, 1)}"/><circle cx="6" cy="-2" r="2.2" fill="#2a2c30" stroke="#55585c" stroke-width=".5"/><circle cx="13" cy="-2" r="2.2" fill="#2a2c30" stroke="#55585c" stroke-width=".5"/><rect x="20" y="-2.6" width="22" height="5.2" fill="${lg([[0, '#e6e8ea'], [1, '#8a9096']])}"/><path d="M24 2.6h16l2-2.6" stroke="#6a7076" stroke-width=".7" fill="none"/></g>`;
// A counter bell (timbre de mostrador)
const bell = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-2, 0, 13, 2.4, 0.4)}<ellipse cx="0" cy="-1.5" rx="12" ry="3" fill="${cyl('#2a2a2a', 0.4)}"/><path d="M-10-3Q-10-15 0-15Q10-15 10-3z" fill="${rg([[0, '#fff6c8'], [0.35, '#e0b850'], [1, '#8a6a22']], 0.65, 0.3)}"/><rect x="-1.2" y="-19" width="2.4" height="4" fill="#8a8e92"/><ellipse cx="0" cy="-19.5" rx="3" ry="1.4" fill="${ball('#d9dcde')}"/></g>`;
// A wire tray of forms
const tray = (x, y, w = 60) => `${shadow(x + w / 2 - 4, y, w / 2 + 4, 3, 0.35)}${flat(x + 6, y - 18, Array.from({ length: 4 }, (_, i) => k.paper(i * 1.5, -i * 1.2, w - 14, 40, 0, { lines: 6, title: i === 3 })).join(''), 0.42, -16)}<path d="M${x} ${y}h${w}l4-8h${-w - 8}z" fill="none" stroke="#3a3e42" stroke-width="1.2"/><path d="M${x} ${y}l-4-8M${x + w} ${y}l4-8" stroke="#3a3e42" stroke-width="1"/>`;
// A water bowl on the ground
const bowl = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-3, 1, 16, 3, 0.4)}<path d="M-14-8Q-12 0 0 0Q12 0 14-8z" fill="${cyl('#b8c0c6', 0.45)}"/><ellipse cx="0" cy="-8" rx="14" ry="3.6" fill="#8a9298"/><ellipse cx="0" cy="-7.6" rx="12" ry="2.8" fill="${lg([[0, '#6a9ab0'], [1, '#bfe0ea']], 0, 0, 1, 0)}"/></g>`;
// A sato, the Dominican street dog: lean, short-coated, tan with a darker saddle, half-folded ears, a sickle tail;
// standing side-on, facing right (flip: facing left). s = 1 is about 110 wide and 112 tall
function sato(x, y, s = 1, flip = false, c = '#b8844a') {
  const dark = shade(c, -0.35), pale = mix(c, '#f2e2bc', 0.55);
  const body = 'M-48-64C-30-67 4-66 24-68C32-74 38-84 44-91C48-95 54-97 58-95L63-92L80-87C83-86 84-81 81-79L66-77L55-78C53-74 51-70 50-66C49-58 48-52 46-46C44-41 42-38 39-35L38-6C39-3 43-2 44 0L30 0L30-8L29-33C14-33-2-36-14-42C-18-36-22-30-24-28C-28-22-33-16-36-10L-31-2C-30 0-29 0-28 0L-43 0L-45-6L-47-16C-52-22-56-32-57-42C-58-52-56-60-48-64Z';
  const cl = k.clip(`<path d="${body}"/>`);
  let fur = ''; for (let i = 0; i < 70; i++) { const fx = R(-52, 44), fy = R(-64, -40); fur += `<path d="M${n1(fx)} ${n1(fy)}l${n1(R(-3, -1.5))} ${n1(R(1, 2.4))}" stroke="${i % 3 ? dark : pale}" stroke-width=".6" opacity=".45"/>`; }
  let g = shadow(-4, 0, 58, 4, 0.45);
  // far legs, in shade
  g += `<path d="M24-36L24-4C25-1 28 0 30 0H17L17-6L16-34z" fill="${shade(c, -0.45)}"/><path d="M-30-36C-34-26-40-18-42-10L-38-2C-37 0-36 0-35 0H-49L-51-6L-52-16C-56-24-56-34-50-46z" fill="${shade(c, -0.45)}"/>`;
  // the tail, held low in a loose sickle
  g += `<path d="M-50-60C-64-60-72-72-68-88C-64-84-66-74-48-65z" fill="${lg([[0, shade(c, -0.3)], [1, c]], 0, 0, 1, 0)}"/>`;
  // body: base colour, then the dark saddle, the pale chest and belly, the muzzle, all clipped to the outline
  g += `<path d="${body}" fill="${lg([[0, shade(c, -0.12)], [0.7, c], [1, shade(c, 0.12)]], 0, 0, 1, 0)}"/>`;
  g += `<g clip-path="${cl}"><path d="M-60-72C-30-76 20-74 40-88L60-104L66-94L48-74C30-60-10-58-60-56z" fill="${dark}" opacity=".55" filter="url(#b3)"/>`
    + `<path d="M58-78C54-64 50-48 42-36L34-38C40-50 44-62 48-76z" fill="${pale}" opacity=".8" filter="url(#b2)"/><path d="M-20-40C0-36 20-36 34-38L34-30C10-30-10-32-22-36z" fill="${pale}" opacity=".7" filter="url(#b2)"/>`
    + `<path d="M66-90L84-86L84-76L66-75z" fill="${shade(c, -0.5)}" opacity=".7" filter="url(#b1)"/>`
    + `<path d="M-57-46C-57-58-50-62-40-63L-28-48L-44-16z" fill="#000" opacity=".2" filter="url(#b3)"/><path d="M29-32L30-2H33L32-34z" fill="#000" opacity=".25"/>`
    + `<path d="M-46-64C-30-67 4-66 24-68C32-74 38-84 44-91" stroke="#fff2d8" stroke-width="1.6" fill="none" opacity=".45" filter="url(#b05)"/>`
    + `<path d="M-8-52C-2-46 4-46 10-50M-4-58C2-52 8-52 14-56" stroke="${dark}" stroke-width=".7" fill="none" opacity=".45"/>${fur}</g>`;
  // the ear, half folded at the tip; the eye, the nose and the mouth line
  g += `<path d="M45-92C44-102 47-108 51-108C55-104 55-98 53-93z" fill="${lg([[0, shade(c, -0.4)], [1, shade(c, -0.1)]], 0, 0, 1, 0)}"/><path d="M49-107C53-108 57-106 58-101C55-102 52-103 50-102z" fill="${shade(c, -0.5)}"/>`;
  g += `<path d="M57-89Q60-92 63-89Q60-87 57-89z" fill="#1a0e06"/><circle cx="61" cy="-89.6" r=".6" fill="#fff"/><path d="M55-92q4-3 8 0" stroke="${shade(c, -0.4)}" stroke-width=".7" fill="none"/>`;
  g += `<ellipse cx="82" cy="-83" rx="2.6" ry="2.2" fill="#1a1210"/><ellipse cx="82.6" cy="-84" rx=".8" ry=".5" fill="#8a7a70"/><path d="M80-79Q74-77 67-78" stroke="#2a1810" stroke-width=".8" fill="none"/>`;
  g += `<path d="M37-3h7M-42-2h12" stroke="${shade(c, -0.5)}" stroke-width="1" opacity=".6"/>`;
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${g}</g>`;
}
// A short-haired tabby cat sitting side-on with its tail curled round its front paws, facing right (flip: left)
function tabby(x, y, s = 1, flip = false, c = '#d9a060') {
  const out = 'M-15 0C-30-2-30-28-16-38C-10-43-3-47 2-50C0-56 2-63 6-66L5-77L12-69C15-70 18-70 21-69L27-77L26-65C29-61 29-55 25-51C22-48 17-47 14-48C17-40 18-26 16-12L17-2C18 0 20 0 22 0z';
  const cl = k.clip(`<path d="${out}"/>`);
  let stripes = ''; for (let i = 0; i < 7; i++) stripes += `<path d="M${-18 + i * 3} ${-38 + i * 5}q8-2 14 3" stroke="${shade(c, -0.4)}" stroke-width="1.6" fill="none" opacity=".6"/>`;
  let g = shadow(-2, 0, 26, 3, 0.4);
  g += `<path d="${out}" fill="${lg([[0, shade(c, -0.25)], [0.6, c], [1, shade(c, 0.15)]], 0, 0, 1, 0)}"/>`;
  g += `<g clip-path="${cl}">${stripes}<path d="M6-58q8 4 16 0M8-62q6 2 12 0M10-66l2 4M16-66v4" stroke="${shade(c, -0.4)}" stroke-width="1" fill="none" opacity=".6"/>`
    + `<path d="M12-48C16-40 17-26 15-10L8-10C10-24 9-38 6-46z" fill="${mix(c, '#fbf0dc', 0.6)}" opacity=".85" filter="url(#b1)"/><path d="M-16-6C-22-14-22-30-12-38L-6-20z" fill="#000" opacity=".2" filter="url(#b3)"/>`
    + `<path d="M-12-41C-6-45 0-48 3-50M8-66L6-76" stroke="#fff2d8" stroke-width="1.2" fill="none" opacity=".4"/></g>`;
  g += `<path d="M7-74L11-69L7-68z" fill="#e8a090" opacity=".8"/><path d="M25-73L22-68L25-67z" fill="#e8a090" opacity=".6"/>`;
  g += `<path d="M14-58q3-2.6 6 0q-3 1.6-6 0z" fill="#8aa83a"/><path d="M16.6-59.4v2.6" stroke="#1a1a0a" stroke-width=".8"/><path d="M26-56l1.6 1.2-1.6 1z" fill="#c87a7a"/><path d="M27-54q-2 2-5 1M22-55l-9-1M22-54l-9 1" stroke="#f6f0e0" stroke-width=".35" opacity=".8" fill="none"/>`;
  g += `<path d="M-15 0C-8 5 14 5 26 1C24-2 10-1-9-3z" fill="${lg([[0, shade(c, -0.3)], [1, c]], 0, 0, 1, 0)}"/><path d="M-4 2q2-2 4 0M6 2q2-2 4 0" stroke="${shade(c, -0.45)}" stroke-width="1.2" fill="none"/>`;
  g += `<ellipse cx="19" cy="-1" rx="4" ry="2" fill="${mix(c, '#fbf0dc', 0.5)}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${g}</g>`;
}
// A server rack with blinking lights
function rack(x, y, w, h) {
  let s = shadow(x + w / 2 - 8, y, w / 2 + 8, 4, 0.5) + `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="2" fill="${lg([[0, '#1a1c1f'], [0.7, '#2a2d31'], [1, '#3a3e42']], 0, 0, 1, 0)}"/>`;
  for (let yy = y - h + 8; yy < y - 14; yy += 11) {
    s += `<rect x="${x + 5}" y="${yy}" width="${w - 10}" height="9" fill="${vgrad('#2e3236', 0.12, -0.2)}"/>`;
    for (let i = 0; i < 6; i++) { const c = k.pick(['#3ad07a', '#3ad07a', '#4aa8ff', '#f0b030', '#3ad07a']); s += `<circle cx="${x + 10 + i * 4}" cy="${yy + 4.5}" r=".9" fill="${c}"/><circle cx="${x + 10 + i * 4}" cy="${yy + 4.5}" r="2.6" fill="${c}" opacity=".25"/>`; }
    s += `<path d="M${x + w * 0.55} ${yy + 3}h${w * 0.3}M${x + w * 0.55} ${yy + 6}h${w * 0.3}" stroke="#15171a" stroke-width="1"/>`;
  }
  s += `<path d="M${x + 4} ${y - h + 4}L${x + w * 0.6} ${y - h + 4}L${x + 4} ${y - h * 0.4}z" fill="#fff" opacity=".05"/><rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="2" fill="none" stroke="#4a4e52" stroke-width="1.2"/>`;
  return s;
}
// A window of the night city: frame, sky and the lit windows of far blocks
function nightWindow(x, y, w, h) {
  const c = k.clip(`<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`);
  let city = ''; for (let bx = x - 5; bx < x + w; bx += R(14, 26)) { const bh = R(h * 0.2, h * 0.6), bw = R(12, 22); city += `<rect x="${n1(bx)}" y="${n1(y + h - bh)}" width="${n1(bw)}" height="${n1(bh)}" fill="#141a2a"/>`; for (let i = 0; i < bh / 5; i++) if (k.rnd() < 0.35) city += `<rect x="${n1(bx + R(2, bw - 4))}" y="${n1(y + h - bh + 3 + i * 5)}" width="2" height="2" fill="#ffd27a" opacity=".8"/>`; }
  return `<rect x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${h + 10}" fill="#2a2e34"/><g clip-path="${c}"><g transform="translate(${x} ${y}) scale(${w / 480} ${h / 300})">${k.sky()}</g>${city}</g><path d="M${x + w / 2} ${y}v${h}" stroke="#2a2e34" stroke-width="3"/>`;
}
// Simple stone steps seen from the front, widening downward
const steps = (x, y, w, n = 4, rise = 4, grow = 6) => Array.from({ length: n }, (_, i) => { const yy = y + i * rise, xx = x - i * grow, ww = w + 2 * i * grow; return f(`<rect x="${xx}" y="${yy}" width="${ww}" height="${rise}" fill="${vgrad('#d6d0c2', 0.12, -0.2)}"/>`, 'grit') + `<rect x="${xx}" y="${yy}" width="${ww}" height="1.2" fill="#fff" opacity=".45"/>`; }).join('');
// A street lamp
const streetLamp = (x, y, s = 1, on = true) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-6, 0, 8, 2, 0.4)}<rect x="-1.6" y="-90" width="3.2" height="90" fill="${cyl('#2a2e32')}"/><rect x="-4" y="-6" width="8" height="6" fill="#2a2e32"/><path d="M-6-90h12l-2-8h-8z" fill="#1f2226"/>${on ? `<circle cx="0" cy="-86" r="26" fill="${rg([[0, '#ffe2a0', 0.75], [1, '#ffe2a0', 0]])}"/><rect x="-4" y="-89" width="8" height="5" fill="#fff4d0"/>` : ''}</g>`;
// An exam couch with its paper sheet
const couch = (x, y, w = 150) => `${shadow(x + w / 2 - 10, y, w / 2 + 6, 4, 0.35)}<path d="M${x + 14} ${y}v-30M${x + w - 14} ${y}v-30M${x + 14} ${y - 10}h${w - 28}" stroke="#9aa0a4" stroke-width="3"/><rect x="${x}" y="${y - 44}" width="${w - 30}" height="14" rx="4" fill="${vgrad('#4a7a80', 0.15, -0.25)}"/><path d="M${x + w - 34} ${y - 44}l30-22 6 10-28 26z" fill="${vgrad('#4a7a80', 0.2, -0.2)}"/>${f(`<path d="M${x + 20} ${y - 45}h${w - 56}l26-19 3 5-24 18v2h${-w + 50}z" fill="#f6f6f0" opacity=".95"/>`, 'paper')}<rect x="${x}" y="${y - 31}" width="${w - 30}" height="3" fill="#000" opacity=".25"/>`;
// The red ribbon, pinned
const redRibbon = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 2C-9-8-8-20 0-20C8-20 9-8 0 2L-9 16M0 2L9 16" stroke="#000" stroke-width="4.2" fill="none" opacity=".25" transform="translate(1.5 2)" filter="url(#b1)"/><path d="M0 2C-9-8-8-20 0-20C8-20 9-8 0 2L-9 16M0 2L9 16" stroke="#c8141e" stroke-width="3.6" fill="none" stroke-linejoin="round"/><path d="M-4-14C-2-18 2-18 4-15" stroke="#ff6a6a" stroke-width="1" fill="none" opacity=".6"/><circle cx="0" cy="-20" r="2" fill="${ball('#e0d040')}"/></g>`;
// A cork board with pinned notices
const corkBoard = (x, y, w, h, extra = '') => `<rect x="${x + 3}" y="${y + 4}" width="${w}" height="${h}" fill="#000" opacity=".25" filter="url(#b3)"/>${f(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${vgrad('#6a4426')}"/>`, 'wood')}${f(`<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" fill="#c49a62"/>`, 'grit', 'mt')}${extra}`;
// A folding privacy screen (biombo)
const biombo = (x, y, pw = 44, h = 120, c = '#cfe2da') => [0, 1, 2].map((i) => { const x0 = x + i * pw, sk = i % 2 ? 4 : -4; return `<path d="M${x0} ${y - h}l${pw} ${sk}v${h - sk}h${-pw}z" fill="${lg([[0, shade(c, i === 1 ? -0.12 : 0.06)], [1, shade(c, i === 1 ? -0.2 : -0.04)]], 0, 0, 1, 0)}"/>${Array.from({ length: 6 }, (_, j) => `<path d="M${x0 + 4 + j * 7} ${y - h + 4}v${h - 6}" stroke="#000" stroke-width=".5" opacity=".08"/>`).join('')}<path d="M${x0} ${y - h}v${h + 4}" stroke="#9aa0a4" stroke-width="2.2"/>`; }).join('') + `<path d="M${x + 3 * pw} ${y - h - 4}v${h + 4}" stroke="#9aa0a4" stroke-width="2.2"/>` + shadow(x + pw * 1.2, y + 2, pw * 1.8, 3, 0.3);
// An office desk seen from the visitor's side: chair behind, monitor, a blank nameplate
function desk(x, y, s = 1, chair = '#2a2e34') {
  const w = 110 * s, ty = y - 32 * s, d = 16 * s;
  let o = shadow(x + w / 2 - 6, y, w / 2 + 6, 3 * s, 0.3);
  o += `<path d="M${x + w * 0.62} ${ty - d - 4 * s}q0-${34 * s} ${16 * s}-${36 * s}h${8 * s}q${16 * s} 2 ${16 * s} ${36 * s}z" fill="${vgrad(chair, 0.15, -0.1)}"/>`;
  o += f(`<path d="M${x} ${ty}h${w}l${10 * s} ${-d}h${-w}z" fill="${lg([[0, '#d9cfbc'], [1, '#c9bea8']])}"/>`, 'grit');
  o += `<rect x="${x + w * 0.35}" y="${ty - d - 26 * s}" width="${38 * s}" height="${24 * s}" rx="${1.5 * s}" fill="#1c1f23"/><rect x="${x + w * 0.35 + 2 * s}" y="${ty - d - 24 * s}" width="${34 * s}" height="${18 * s}" fill="${lg([[0, '#3a4a5a'], [1, '#1f2a36']], 0, 0, 1, 1)}"/><path d="M${x + w * 0.35 + 19 * s} ${ty - d - 2 * s}v${-4 * s}" stroke="#3a3e42" stroke-width="${3 * s}"/><path d="M${x + w * 0.35 + 11 * s} ${ty - d * 0.5}h${18 * s}" stroke="#4a4e52" stroke-width="${2.6 * s}"/>`;
  o += `<rect x="${x + w * 0.1}" y="${ty - 6 * s}" width="${24 * s}" height="${6 * s}" fill="${vgrad('#f4f1ea', 0.1, -0.1)}"/><rect x="${x + w * 0.1}" y="${ty - 1 * s}" width="${24 * s}" height="${1.2 * s}" fill="#3a3a3a"/>`;
  o += f(`<rect x="${x}" y="${ty}" width="${w}" height="${3 * s}" fill="#b8ad98"/><rect x="${x}" y="${ty + 3 * s}" width="${w}" height="${29 * s}" fill="${vgrad('#8a9096', 0.05, -0.2)}"/>`, 'grit');
  return o;
}
// An upholstered armchair seen from the side, facing right (flip: facing left)
const armchair = (x, y, s = 1, c = '#5a8a86', flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${shadow(0, 0, 38, 4, 0.4)}<path d="M-28 0v-6M26 0v-6" stroke="#3a2412" stroke-width="3"/>${f(`<path d="M-36-8L-40-84Q-38-92-28-90L-22-86L-18-8z" fill="${lg([[0, shade(c, -0.35)], [1, shade(c, -0.05)]], 0, 0, 1, 0)}"/><path d="M-32-6V-30H30Q34-30 34-24V-6z" fill="${vgrad(shade(c, -0.15), 0.05, -0.25)}"/><path d="M-22-30Q-22-40-14-40H28Q34-40 34-33V-30H-22z" fill="${vgrad(shade(c, 0.12))}"/><path d="M-30-24V-50Q-30-56-22-56H28Q36-56 36-48Q36-42 30-42H-14V-24z" fill="${lg([[0, shade(c, -0.05)], [1, shade(c, 0.18)]])}"/>`, 'grit', 'mt')}<ellipse cx="30" cy="-49" rx="5" ry="6" fill="${shade(c, 0.05)}"/></g>`;
// A deep upholstered armchair seen three-quarters from the front: rolled arms, a soft seat cushion, a rounded back
// with buttoned tufts and short tapered wooden legs; turned towards the right (flip: towards the left)
function easyChair(x, y, s = 1, c = '#5a8a86', flip = false) {
  const lit = shade(c, 0.16), mid = c, dk = shade(c, -0.28), dd = shade(c, -0.45);
  let g = shadow(-6, 0, 52, 5, 0.42);
  g += `<path d="M-34-8l-2 9h4l2-9zM30-8l1 9h4l-1-9zM-22-14l-1 6h3l1-6zM22-14v6h3v-6z" fill="#3a2414"/>`;
  // the back: a rounded slab rising behind the seat, buttoned
  g += f(`<path d="M-36-30C-38-58-34-80-14-84C2-87 22-86 32-80C40-74 40-54 36-30z" fill="${lg([[0, dk], [0.55, mid], [1, lit]], 0, 0, 1, 0)}"/>`, 'grit', 'mt');
  g += `<path d="M-30-74C-14-82 18-82 32-74" stroke="${dd}" stroke-width="1" fill="none" opacity=".4"/>`;
  const btn = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 5 - (r % 2); i++) btn.push([-24 + i * 12 + (r % 2) * 6, -74 + r * 10]);
  g += `<path d="${btn.map(([bx, by]) => `M${bx} ${by}l6 10M${bx} ${by}l-6 10`).join('')}" stroke="${dd}" stroke-width=".6" opacity=".35"/>` + btn.map(([bx, by]) => `<circle cx="${bx}" cy="${by}" r="1.1" fill="${dd}"/>`).join('');
  // the front skirt of the seat, then the cushion
  g += f(`<path d="M-34-30H34Q37-30 37-26V-10Q37-7 33-7H-33Q-37-7-37-10V-26Q-37-30-34-30z" fill="${vgrad(mid, -0.05, -0.3)}"/>`, 'grit');
  g += f(`<path d="M-30-42H30Q36-42 36-36V-30Q36-25 30-25H-30Q-36-25-36-30V-36Q-36-42-30-42z" fill="${lg([[0, lit], [0.5, mid], [1, dk]])}"/>`, 'grit');
  g += `<path d="M-32-28H32" stroke="${dd}" stroke-width=".8" opacity=".45"/><path d="M-28-41H28" stroke="#fff" stroke-width=".8" opacity=".25"/>`;
  // the two rolled arms: the far one darker, the near one catching the light
  for (const [ax, sh] of [[-44, -0.12], [32, 0.1]]) {
    g += f(`<path d="M${ax} -8V-46Q${ax} -54 ${ax + 7} -54Q${ax + 14} -54 ${ax + 14} -46V-8z" fill="${lg([[0, shade(mid, sh - 0.25)], [0.6, shade(mid, sh)], [1, shade(mid, sh + 0.08)]], 0, 0, 1, 0)}"/>`, 'grit');
    g += `<ellipse cx="${ax + 7}" cy="-47" rx="7.5" ry="6" fill="${lg([[0, shade(mid, sh - 0.1)], [1, shade(mid, sh + 0.2)]], 0, 0, 1, 0)}"/><path d="M${ax + 4} -47a3.2 3 0 1 0 6.4 0" stroke="${dd}" stroke-width=".7" fill="none" opacity=".5"/>`;
  }
  g += `<path d="M-36-8H46" stroke="${dd}" stroke-width="1.6" opacity=".5"/>`;
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s}) skewY(-5)">${g}</g>`;
}
// A surveyor's total station on its yellow tripod, seen close: wooden upper legs, aluminium lower legs with clamps and
// steel shoes, the levelling base, the instrument with its telescope, handle and small screen. s = 1 is about 100 tall
function station(x, y, s = 1) {
  const leg = (fx, fy, dk) => { const mx = fx * 0.55, my = -64 + (fy + 64) * 0.55;
    return `<path d="M${n1(-2 + fx * 0.05)} -62L${n1(mx - 2)} ${n1(my)}L${n1(mx + 2)} ${n1(my)}L${n1(2 + fx * 0.05)} -62z" fill="${dk ? '#a8801e' : '#e0b030'}"/>`
      + `<path d="M${n1(mx)} ${n1(my - 2)}L${fx} ${fy}" stroke="${dk ? '#7a8086' : '#c9ced2'}" stroke-width="2.2"/><path d="M${n1(mx + 0.8)} ${n1(my - 2)}L${fx + 0.8} ${fy}" stroke="#f2f4f6" stroke-width=".6" opacity="${dk ? 0.2 : 0.6}"/>`
      + `<rect x="${n1(mx - 2.6)}" y="${n1(my - 2)}" width="5.2" height="4" fill="#2a2a2a"/><path d="M${fx} ${fy}l${n1(fx * 0.04)} 4" stroke="#5a5e62" stroke-width="1.6"/>`; };
  let g = shadow(-6, 2, 44, 4, 0.45);
  g += leg(6, -4, true) + leg(-32, 2, false) + leg(30, 2, false);
  g += `<ellipse cx="0" cy="-63" rx="11" ry="3.2" fill="${cyl('#3a3c3e', 0.4)}"/><path d="M-9-67h18v4h-18z" fill="${cyl('#2a2c2e', 0.4)}"/>`;
  g += `<path d="M-8-67v-3M0-67v-3M8-67v-3" stroke="#8a8e92" stroke-width="2"/><path d="M-10-70h20v-3h-20z" fill="${cyl('#4a4e52', 0.4)}"/>`;
  // the instrument: a yoke of two uprights, the body between, the telescope, the carrying handle
  g += `<path d="M-11-73h22v-4h-22z" fill="${cyl('#d9dcdf', 0.35)}"/>`;
  g += `<path d="M-11-77V-96H-5V-77zM5-77V-96H11V-77z" fill="${cyl('#e8c030', 0.45)}"/>`;
  g += `<rect x="-5" y="-90" width="10" height="13" fill="${cyl('#e6e8ea', 0.35)}"/><rect x="-3.6" y="-87" width="7.2" height="5" fill="${lg([[0, '#4a6a5a'], [1, '#2a3a30']], 0, 0, 1, 1)}"/>`;
  g += `<g transform="rotate(-4 0 -98)"><rect x="-14" y="-101.5" width="30" height="7" rx="2" fill="${lg([[0, '#4a4e52'], [0.4, '#2a2c2e'], [1, '#121314']])}"/><ellipse cx="16" cy="-98" rx="1.6" ry="3.6" fill="${rg([[0, '#9ad0e0'], [1, '#2a4a5a']])}"/><rect x="-15" y="-100.5" width="2" height="5" fill="#1a1a1a"/></g>`;
  g += `<path d="M-8-102Q-8-110 0-110Q8-110 8-102" stroke="#2a2c2e" stroke-width="2.4" fill="none"/><path d="M-4-108q4-2 8 0" stroke="#8a8e92" stroke-width=".8" fill="none"/>`;
  g += `<path d="M10-96V-77" stroke="#fff6d0" stroke-width=".8" opacity=".6"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
// A box of tissues
const tissues = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-2, 0, 16, 2.4, 0.35)}<path d="M-14 0v-12h26v12z" fill="${vgrad('#e8eef0', 0.05, -0.2)}"/><path d="M-14-12l4-5h26l-4 5z" fill="#f6f8f8"/><path d="M-12-6h22" stroke="#9ac0c8" stroke-width="2.4" opacity=".7"/><path d="M-4-15q2-10 8-6q4 3-2 6z" fill="#ffffff" stroke="#d6dcdc" stroke-width=".5"/></g>`;
// A round side table on one foot
const sideTable = (x, y, r = 22, h = 46, c = '#6a4226') => `${shadow(x - 4, y, r, 3, 0.35)}<path d="M${x} ${y - h}V${y - 2}M${x - 12} ${y}h24" stroke="${shade(c, -0.25)}" stroke-width="3.4"/>${f(`<ellipse cx="${x}" cy="${y - h}" rx="${r}" ry="${r * 0.28}" fill="${lg([[0, shade(c, 0.1)], [1, shade(c, 0.3)]], 0, 0, 1, 0)}"/>`, 'wood')}<path d="M${x - r} ${y - h}v3a${r} ${r * 0.28} 0 0 0 ${2 * r} 0v-3" fill="${shade(c, -0.3)}"/>`;
// Archive shelving of grey angle iron with labelled boxes
function metalShelf(x, y, w, h, rows = 4) {
  let s = shadow(x + w / 2 - 8, y, w / 2 + 6, 4, 0.4);
  const rh = h / rows;
  for (let r = 0; r < rows; r++) {
    const by = y - h + (r + 1) * rh - 4;
    let bx = x + w - 6;
    while (bx > x + 14) { const bw = R(22, 30), bh = rh * R(0.6, 0.78); if (bx - bw < x + 8) break; s += k.archiveBox(bx - bw, by, bw, bh, true); bx -= bw + R(0.5, 3); }
    s += `<rect x="${x}" y="${by}" width="${w}" height="4" fill="${vgrad('#9aa2a6', 0.2, -0.2)}"/>`;
  }
  s += `<rect x="${x}" y="${y - h - 4}" width="5" height="${h + 4}" fill="${cyl('#8a9296', 0.3)}"/><rect x="${x + w - 5}" y="${y - h - 4}" width="5" height="${h + 4}" fill="${cyl('#8a9296', 0.3)}"/>`;
  for (let yy = y - h; yy < y; yy += 6) s += `<circle cx="${x + 2.5}" cy="${yy}" r=".6" fill="#3a3e42"/><circle cx="${x + w - 2.5}" cy="${yy}" r=".6" fill="#3a3e42"/>`;
  return s;
}
// A folded baby blanket
const blanket = (x, y, s = 1, c = '#bcd8ea') => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-4, 0, 34, 4, 0.35)}${[0, 1, 2].map((i) => f(`<path d="M-30 ${-i * 7}h58q4 0 4-3.5t-4-3.5h-58q-4 0-4 3.5t4 3.5z" fill="${lg([[0, shade(c, 0.15 - i * 0.05)], [1, shade(c, -0.12)]])}"/>`, 'grit')).join('')}<path d="M-30-21h58q3 0 3-2l-6-8h-50l-8 8q0 2 3 2z" fill="${lg([[0, shade(c, 0.25)], [1, shade(c, 0.05)]])}"/>${Array.from({ length: 8 }, (_, i) => `<circle cx="${-24 + i * 7}" cy="-25" r="1" fill="#fff" opacity=".7"/>`).join('')}</g>`;
// A knitted baby bootie with a little bow, seen from the side
const bootie = (x, y, s = 1, c = '#f2d2d8', flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${shadow(-2, 0, 15, 2.4, 0.4)}${f(`<path d="M-12 0Q-14-6-10-9L-8-22H6L7-11Q16-10 17-4Q17 0 12 0z" fill="${lg([[0, shade(c, -0.15)], [0.6, c], [1, shade(c, 0.2)]], 0, 0, 1, 0)}"/>`, 'grit')}<path d="M-9-22h16v4h-16z" fill="${shade(c, 0.12)}"/>${Array.from({ length: 5 }, (_, i) => `<path d="M${-8 + i * 3.4} -21.5v3" stroke="${shade(c, -0.2)}" stroke-width=".7"/>`).join('')}<path d="M-8-15q8 2 15 0" stroke="#fff" stroke-width="1.2" fill="none"/><path d="M0-15l-4-3v6zM0-15l4-3v6z" fill="#f6f6f2"/><path d="M-12 0h29" stroke="${shade(c, -0.3)}" stroke-width="1.2"/></g>`;
// A bank card: plain blue, a chip, no brand
const bankCard = (x, y, rot = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="2" y="3" width="80" height="50" rx="5" fill="#000" opacity=".4" filter="url(#b2)"/><rect width="80" height="50" rx="5" fill="${lg([[0, '#2a5a9a'], [0.6, '#1a3a6a'], [1, '#0f2448']], 0, 0, 1, 1)}"/><path d="M0 34Q40 18 80 30V50H0z" fill="#fff" opacity=".06"/><rect x="10" y="16" width="14" height="11" rx="2" fill="${lg([[0, '#f2d27a'], [1, '#b8902e']], 0, 0, 1, 1)}"/><path d="M10 21.5h14M17 16v11" stroke="#8a6a22" stroke-width=".5"/>${[0, 1, 2, 3].map((i) => `<rect x="${10 + i * 15}" y="34" width="12" height="2.4" fill="#dfe8f2" opacity=".75"/>`).join('')}<rect x="10" y="41" width="26" height="1.8" fill="#dfe8f2" opacity=".5"/></g>`;
// A loaf of bread (pan de agua / sobao)
const loaf = (x, y, s = 1) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})"><ellipse cx="0" cy="0" rx="9" ry="4" fill="${rg([[0, '#f2c27a'], [0.6, '#c98a3a'], [1, '#8a5420']], 0.6, 0.35)}"/><path d="M-4-2l2 3M0-3l2 3M4-2l2 3" stroke="#f6dca8" stroke-width=".8"/></g>`;
// A shop window full of bread on two glass shelves
function breadWindow(x, y, w, h) {
  let s = `<rect x="${x - 2}" y="${y - 2}" width="${w + 4}" height="${h + 4}" fill="#f4efe6"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${lg([[0, '#3a2a1e'], [1, '#5a4030']])}"/>`;
  for (const sy of [y + h * 0.48, y + h - 4]) { s += `<rect x="${x}" y="${sy}" width="${w}" height="2" fill="#d6e6ea" opacity=".8"/>`; for (let bx = x + 8; bx < x + w - 6; bx += R(13, 17)) s += loaf(bx, sy - 3, R(0.85, 1.05)); for (let bx = x + 14; bx < x + w - 10; bx += R(18, 24)) s += loaf(bx, sy - 8, 0.8); }
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${lg([[0, '#ffe8b0', 0.18], [1, '#ffe8b0', 0]])}"/><path d="M${x + w * 0.55} ${y}l${w * 0.2} 0l${-w * 0.5} ${h}h${-w * 0.2}z" fill="#fff" opacity=".14"/><path d="M${x + w / 2} ${y}v${h}" stroke="#f4efe6" stroke-width="1.6"/>`;
  return s;
}
// A balustrade (white concrete railing)
const balustrade = (x0, x1, y, h = 40) => `${f(`<rect x="${x0}" y="${y - h}" width="${x1 - x0}" height="6" fill="${vgrad('#f2ece0', 0.1, -0.15)}"/>`, 'grit')}${Array.from({ length: Math.floor((x1 - x0) / 13) }, (_, i) => { const bx = x0 + 6 + i * 13; return `<path d="M${bx - 3} ${y - 4}q-2-6 1-12q-3-6 0-12q-2-4 2-6h0q4 2 2 6q3 6 0 12q3 6 1 12z" fill="${cyl('#ece6da', 0.3)}"/>`; }).join('')}${f(`<rect x="${x0}" y="${y - 5}" width="${x1 - x0}" height="5" fill="${vgrad('#e6dfd2', 0.05, -0.2)}"/>`, 'grit')}`;
// A town church front, without symbols: pilasters, an arched door, a belfry with a little dome
function churchFront(x, y, w = 130, h = 100, c = '#efe2c4') {
  const tw = 36, tx = x + w / 2 - tw / 2;
  let s = k.cast(x - 4, y, w * 0.6, 40, 0.18);
  s += f(`<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${vgrad(c, 0.06, -0.12)}"/><rect x="${tx}" y="${y - h - 56}" width="${tw}" height="58" fill="${vgrad(c, 0.08, -0.08)}"/>`, 'mt', 'stain', 'grit');
  s += `<path d="M${x - 4} ${y - h}h${w + 8}v-5h${-w - 8}z" fill="${shade(c, 0.12)}"/><path d="M${x} ${y - h - 5}L${x + w / 2} ${y - h - 26}L${x + w} ${y - h - 5}z" fill="${vgrad(shade(c, -0.05))}"/>`;
  for (const px of [x + 4, x + 30, x + w - 38, x + w - 12]) s += `<rect x="${px}" y="${y - h + 4}" width="8" height="${h - 6}" fill="${cyl(shade(c, 0.05), 0.2)}"/>`;
  s += `<path d="M${x + w / 2 - 14} ${y}v-36a14 14 0 0 1 28 0v36z" fill="${vgrad('#6a3a1e')}"/><path d="M${x + w / 2} ${y}v-49" stroke="#3a1e0e" stroke-width=".8"/>`;
  for (const wx of [x + 18, x + w - 26]) s += `<path d="M${wx} ${y - h + 40}v-16a4 4 0 0 1 8 0v16z" fill="#3a3028"/>`;
  s += `<circle cx="${x + w / 2}" cy="${y - h + 18}" r="7" fill="#4a3a2a" stroke="${shade(c, 0.15)}" stroke-width="2"/>`;
  s += `<path d="M${tx + 8} ${y - h - 16}v-18a5 5 0 0 1 10 0v18zM${tx + 20} ${y - h - 16}v-18a5 5 0 0 1 10 0v18z" fill="#2a241e"/><rect x="${tx - 3}" y="${y - h - 58}" width="${tw + 6}" height="4" fill="${shade(c, 0.12)}"/><path d="M${tx + 2} ${y - h - 58}Q${tx + tw / 2} ${y - h - 80} ${tx + tw - 2} ${y - h - 58}z" fill="${lg([[0, '#8a6a4a'], [1, '#b89a72']], 0, 0, 1, 0)}"/>`;
  return s;
}
// The tower going up: finished floors below, bare slabs and columns above
function tower(x, y, w, floors, fh = 12) {
  const top = y - floors * fh, side = 26;
  let s = k.cast(x - 6, y, w * 0.7, 60, 0.18);
  s += f(`<path d="M${x} ${y}V${top + fh * 5}l${-side} -10V${y - 10}z" fill="${vgrad('#a8a398', -0.1, -0.3)}"/>`, 'mt', 'grit');
  for (let i = 0; i < floors; i++) {
    const fy = y - (i + 1) * fh, done = i < floors - 6;
    if (done) {
      s += f(`<rect x="${x}" y="${fy}" width="${w}" height="${fh}" fill="${vgrad('#efe6d6', 0.04, -0.08)}"/>`, 'grit');
      for (let j = 0; j < 4; j++) s += `<rect x="${x + 4 + j * (w / 4)}" y="${fy + 2.5}" width="${w / 4 - 8}" height="${fh - 5}" fill="${lg([[0, '#3a5a72'], [0.5, '#8ab0c4'], [1, '#2a4256']], 0, 0, 1, 1)}"/>`;
      s += `<rect x="${x - 2}" y="${fy + fh - 2}" width="${w + 4}" height="2" fill="#d9d2c4"/>`;
    } else {
      s += `<rect x="${x}" y="${fy}" width="${w}" height="${fh}" fill="#3a3c3e"/><rect x="${x - 3}" y="${fy + fh - 2.4}" width="${w + 6}" height="2.4" fill="${vgrad('#b8b4aa')}"/>`;
      for (let j = 0; j <= 4; j++) s += `<rect x="${x + j * (w / 4) - 2}" y="${fy}" width="4" height="${fh - 2}" fill="${cyl('#a8a49a', 0.3)}"/>`;
      if (i === floors - 6) s += `<rect x="${x + 4}" y="${fy + 2}" width="${w * 0.4}" height="${fh - 5}" fill="#f2f0ea" opacity=".6"/>`;
    }
  }
  for (let j = 0; j <= 8; j++) s += `<path d="M${x + j * (w / 8)} ${top}v-8" stroke="#6a4a3a" stroke-width=".8"/>`;
  s += k.scaffold(x + w * 0.55, top + fh * 3, w * 0.45, fh * 3);
  return s;
}
// One shelf side of a supermarket aisle in perspective (side: 1 left, -1 right)
function aisleSide(side) {
  const X = (x) => (side === 1 ? x : 480 - x), nx = 12, fx = 196, top = (x) => 30 + ((x - nx) / (fx - nx)) * 78, bot = (x) => 296 - ((x - nx) / (fx - nx)) * 146;
  let s = `<path d="M${X(nx)} ${top(nx)}L${X(fx)} ${top(fx)}L${X(fx)} ${bot(fx)}L${X(nx)} ${bot(nx)}z" fill="${lg([[0, '#d6dadc'], [1, '#aeb4b8']], 0, 0, 1, 0)}"/>`;
  const rows = 5, pal = ['#c8281a', '#e8c030', '#2a6a9a', '#3a8a4a', '#f2f2ec', '#e8862a', '#7a4a8a', '#c8141e', '#1f3a7a'];
  for (let r = 0; r < rows; r++) {
    const f0 = (r + 1) / rows - 0.02, rowH = (x) => (bot(x) - top(x)) / rows;
    for (let x = fx; x > nx + 2;) {
      const hh = bot(x) - top(x), bw = Math.max(1.2, hh * R(0.05, 0.08)), by = top(x) + hh * f0, bh = rowH(x) * R(0.55, 0.85), c = k.pick(pal);
      s += `<rect x="${n1(side === 1 ? x - bw : 480 - x)}" y="${n1(by - bh)}" width="${n1(bw * 0.92)}" height="${n1(bh)}" fill="${lg([[0, shade(c, side === 1 ? -0.25 : 0.15)], [1, shade(c, side === 1 ? 0.15 : -0.25)]], 0, 0, 1, 0)}"/><rect x="${n1(side === 1 ? x - bw : 480 - x)}" y="${n1(by - bh * 0.6)}" width="${n1(bw * 0.92)}" height="${n1(bh * 0.22)}" fill="#fff" opacity=".45"/>`;
      x -= bw;
    }
    s += `<path d="M${X(nx)} ${n1(top(nx) + (bot(nx) - top(nx)) * f0)}L${X(fx)} ${n1(top(fx) + (bot(fx) - top(fx)) * f0)}" stroke="#8a9296" stroke-width="3"/><path d="M${X(nx)} ${n1(top(nx) + (bot(nx) - top(nx)) * f0 + 2.4)}L${X(fx)} ${n1(top(fx) + (bot(fx) - top(fx)) * f0 + 1)}" stroke="#f0e04a" stroke-width="2" stroke-dasharray="6 16"/>`;
  }
  s += `<path d="M${X(nx - 12)} ${top(nx) - 8}L${X(nx)} ${top(nx)}V${bot(nx)}L${X(nx - 12)} ${bot(nx) + 4}z" fill="#c9ced2"/>`;
  return s;
}
// A long till receipt curling on the floor
const receipt = (x, y, rot = -8) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M2 4h46v86q-6 10-22 6t-24 4z" fill="#000" opacity=".3" filter="url(#b3)"/>${f('<path d="M0 0h46v84q-8 12-24 6t-22 4z" fill="#fbfbf6"/>', 'paper')}<path d="M0 0l3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3" stroke="#d6d6cc" stroke-width=".8" fill="none"/><rect x="12" y="7" width="22" height="2.4" fill="#3a3a3a" opacity=".75"/>${Array.from({ length: 11 }, (_, i) => `<rect x="5" y="${15 + i * 5.4}" width="${R(14, 24)}" height="1.3" fill="#4a4a4a" opacity=".55"/><rect x="34" y="${15 + i * 5.4}" width="8" height="1.3" fill="#4a4a4a" opacity=".55"/>`).join('')}<rect x="5" y="76" width="16" height="2.2" fill="#2a2a2a" opacity=".8"/><rect x="30" y="76" width="12" height="2.2" fill="#2a2a2a" opacity=".8"/></g>`;
// A red plastic shopping basket
const basket = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-4, 0, 34, 4, 0.45)}<path d="M-30-34h60l-5 34h-50z" fill="${vgrad('#c8281a', 0.15, -0.3)}"/>${Array.from({ length: 9 }, (_, i) => `<rect x="${-24 + i * 5.6}" y="-27" width="3" height="20" rx="1" fill="#6a0a06" opacity=".55"/>`).join('')}<path d="M-30-34q0-26 30-26t30 26" stroke="#2a2a2a" stroke-width="3" fill="none"/><rect x="-32" y="-37" width="64" height="4" rx="1.5" fill="${vgrad('#d9382a')}"/><ellipse cx="-10" cy="-38" rx="7" ry="5" fill="${ball('#e8862a')}"/><rect x="2" y="-48" width="10" height="14" rx="2" fill="${cyl('#2a6a9a', 0.35)}"/><rect x="14" y="-44" width="9" height="10" rx="1" fill="${cyl('#e8c030', 0.35)}"/></g>`;
// A survey line of string between stakes
const stringLine = (pts) => `<path d="M${pts.map(([x, y]) => `${x} ${y}`).join('L')}" stroke="#ff7a2a" stroke-width=".8" fill="none" opacity=".9"/>`;
// A wind ridge: a known profile so the turbines stand on it
const ridgeY = (x) => 186 - 62 * Math.exp(-(((x - 330) / 150) ** 2)) - 10 * Math.sin(x / 37);
const ridge = () => f(`<path d="M-10 ${n1(ridgeY(-10))}${Array.from({ length: 50 }, (_, i) => { const x = -10 + i * 10.2; return `L${n1(x)} ${n1(ridgeY(x))}`; }).join('')}L490 300H-10z" fill="${lg([[0, '#7a9a52'], [1, '#4e6e30']], 0, 110, 0, 220, true)}"/>`, 'mt', 'grit');
// A tall leather boardroom chair back
const boardChair = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 0v-14q0-4 4-4h36q4 0 4 4v14" stroke="#1a1210" stroke-width="4" fill="none"/><path d="M-17 0V-46Q-17-62 0-62Q17-62 17-46V0z" fill="${lg([[0, '#1a1210'], [0.55, '#3e2c22'], [0.85, '#6a4e3e'], [1, '#2a1c16']], 0, 0, 1, 0)}"/>${[-48, -36, -24].map((yy) => `<path d="M-12 ${yy}q12 3 24 0" stroke="#120c08" stroke-width=".9" fill="none" opacity=".7"/>`).join('')}${[-42, -30].map((yy) => [-6, 6].map((xx) => `<circle cx="${xx}" cy="${yy}" r=".9" fill="#0a0604"/>`).join('')).join('')}<path d="M8-58q6 2 7 10" stroke="#a88a72" stroke-width="1.4" fill="none" opacity=".5"/></g>`;
// The city seen from an office window at golden hour
const skyline = () => { let s = ''; for (let bx = -10; bx < 480; bx += R(30, 60)) { const bh = R(60, 170), bw = R(26, 52), c = k.pick(['#6a6a7a', '#7a7480', '#5a6270', '#8a7e7a']); s += `<rect x="${n1(bx)}" y="${n1(300 - bh)}" width="${n1(bw)}" height="${n1(bh)}" fill="${lg([[0, shade(c, -0.1)], [0.8, c], [1, mix(c, '#ffb070', 0.45)]], 0, 0, 1, 0)}"/>`; for (let wy = 300 - bh + 6; wy < 296; wy += 9) s += `<rect x="${n1(bx + 3)}" y="${n1(wy)}" width="${n1(bw - 6)}" height="2.4" fill="#ffd8a0" opacity="${n1(R(0.15, 0.5))}"/>`; } return s; };

// Wooden shop shelves of bottles, cans and packets (the colmado's wall)
function woodShelves(x, y, w, h, rows = 3) {
  let s = f(`<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${vgrad('#5a3a22', -0.1, -0.3)}"/>`, 'wood');
  const rh = h / rows;
  for (let r = 0; r < rows; r++) {
    const by = y - h + (r + 1) * rh - 4;
    for (let bx = x + 4; bx < x + w - 8;) {
      const kind = k.rnd(), c = k.pick(['#c8281a', '#e8c030', '#2a6a9a', '#3a8a4a', '#f2f2ec', '#e8862a', '#6a3a1a', '#2a2a2a']);
      if (kind < 0.4) { const bh = rh * R(0.6, 0.8); s += `<path d="M${n1(bx + 1)} ${by}v${n1(-bh * 0.6)}q0-4 2-6v${n1(-bh * 0.25)}h2v${n1(bh * 0.25)}q2 2 2 6v${n1(bh * 0.6)}z" fill="${cyl(k.pick(['#3a6a2a', '#6a3a1a', '#c9a040', '#8a2a1a', '#d9e2e6']), 0.4)}"/><rect x="${n1(bx + 1)}" y="${n1(by - bh * 0.45)}" width="6" height="${n1(bh * 0.2)}" fill="#f2ecdc" opacity=".8"/>`; bx += 8; }
      else if (kind < 0.7) { const bh = rh * R(0.3, 0.42); for (let j = 0; j < 2; j++) s += `<rect x="${n1(bx)}" y="${n1(by - bh * (j + 1))}" width="8" height="${n1(bh)}" rx="1" fill="${cyl(c, 0.4)}"/>`; bx += 9; }
      else { const bw = R(9, 14), bh = rh * R(0.5, 0.75); s += `<rect x="${n1(bx)}" y="${n1(by - bh)}" width="${n1(bw)}" height="${n1(bh)}" fill="${cyl(c, 0.25)}"/><rect x="${n1(bx + 2)}" y="${n1(by - bh * 0.6)}" width="${n1(bw - 4)}" height="${n1(bh * 0.25)}" fill="#fff" opacity=".5"/>`; bx += bw + 1; }
    }
    s += `<rect x="${x}" y="${by}" width="${w}" height="4" fill="${vgrad('#7a5232', 0.15)}"/><rect x="${x}" y="${by + 4}" width="${w}" height="3" fill="#000" opacity=".25" filter="url(#b1)"/>`;
  }
  return shadow(x + w / 2 - 8, y, w / 2, 3, 0.3) + s;
}

module.exports = {
  // Ley de Reestructuración y Liquidación: a shop on a quiet street with its iron shutter down, CERRADO and notices taped on
  'ley-141-15-reestructuracion-y-liquidacion': ['overcast', () => k.sky() + k.cloud(120, 46, 150, 30, 0.8) + k.cloud(380, 70, 120, 24, 0.7) + k.ground(200, 'concrete')
    + k.building({ x: 360, y: 252, w: 140, h: 120, paint: '#a9c4b0', side: 0, floors: 2, nwin: 2, win: 'bars', door: 'wood', roof: 'flat' })
    + k.building({ x: 96, y: 252, w: 264, h: 150, paint: '#e6d6b6', side: 0, floors: 2, nwin: 4, win: 'persiana', winCol: '#6a7a62', door: null, roof: 'flat', tank: true })
    + k.building({ x: -30, y: 252, w: 126, h: 104, paint: '#d9a88a', side: 0, roof: 'flat', win: 'bars', nwin: 2, door: 'wood' })
    + f(`<rect x="110" y="150" width="236" height="20" fill="${vgrad('#e8e2d2', 0.05, -0.12)}"/>`, 'grit', 'stain') + `<text x="228" y="164.5" font-family="DejaVu Sans, Arial" font-size="11" font-weight="700" fill="#5a6a7a" text-anchor="middle" opacity=".55" letter-spacing="1.5">MUEBLERÍA</text>`
    + shutter(114, 176, 228, 74)
    + taped(132, 186, 30, 40, -3, { lines: 7 }) + taped(296, 190, 28, 36, 4, { lines: 6, stamp: '#1f3a7a' }) + taped(170, 214, 24, 30, 2, { lines: 5 })
    + `<path d="M228 178l-22 14M228 178l22 14" stroke="#3a3a3a" stroke-width=".7"/><circle cx="228" cy="178" r="1.4" fill="#2a2a2a"/>` + k.signBoard(196, 192, 64, 20, 'CERRADO', { posts: false, size: 11.5 })
    + k.road(262, 40) + `<rect y="252" width="480" height="10" fill="${vgrad('#c9c3b6')}"/>` + k.pole(452, 262, 0.95)
    + `<path d="M60 258l6-2 3 2-5 2zM300 256l5 1-2 3-4-1zM330 259l3-2 4 1-3 2z" fill="#8a6a3a" opacity=".8"/>` + k.owl(382, 258, 0.42, true)],

  // Ley del Régimen Especial: the batey among the cane fields at golden hour; a certificate and an ID card on the bench of a wooden house
  'ley-169-14-regimen-especial': ['golden', () => k.sky() + k.cloud(140, 60, 130, 26, 0.8) + k.cloud(320, 40, 80, 18, 0.6)
    + k.range({ base: 168, peaks: [[120, 20, 120], [360, 26, 120]], amp: 6, col: '#9aa49a', haze: 0.6 }) + k.ground(180, 'soil')
    + caneField(-10, 490, 166, 214, 520, 70) + k.palma(410, 222, 0.8)
    + f(`<path d="M0 214H480V300H0z" fill="${lg([[0, '#b8946a', 0.0], [0.25, '#a8845a', 0.9], [1, '#8a6a46']])}"/>`, 'grit', 'mt')
    + k.building({ x: 250, y: 252, w: 120, h: 62, paint: '#7fb0a0', roof: 'zinc', rh: 22, wood: true, win: 'persiana', winCol: '#c9563a', door: 'wood', doorCol: '#8a3a22' })
    + k.blades(214, 250, 80, ['#8a8a42', '#a89a52', '#6a7a32'], 6) + caneField(400, 500, 250, 300, 40, 120)
    + seatBench(20, 300, 250, 30)
    + flat(58, 244, certificate(70, 84), 0.34, -24, -3) + flat(160, 250, k.idCard(0, 0, 0, 1.15), 0.4, -24, 4) + k.owl(246, 270, 0.42, true)],

  // Ley de Declaración Jurada de Patrimonio: on a desk at lamplight, a sealed folder, the inventory, the house and car keys, a calculator
  'ley-311-14-declaracion-jurada': ['lamp', () => f(`<rect width="480" height="126" fill="${vgrad('#4a4a3e', 0.05, -0.2)}"/>`, 'mt', 'grit') + k.bookshelf(280, 0, 190, 118, 2, '#3a2416')
    + f(`<rect y="120" width="480" height="180" fill="${lg([[0, '#4a2a16'], [1, '#7a4a2a']])}"/>`, 'wood', 'mt') + `<rect y="120" width="480" height="8" fill="#000" opacity=".35" filter="url(#b3)"/>`
    + k.lamp(56, 158, 1.35)
    + flat(130, 150, `<rect x="3" y="4" width="160" height="116" fill="#000" opacity=".35" filter="url(#b3)"/>${f(`<path d="M0 8h40l6-8h40v8h74v112H0z" fill="${vgrad('#d9b87a', 0.08, -0.1)}"/>`, 'paper')}<path d="M0 60h160M84 8v112" stroke="#9a1a1a" stroke-width="2.2"/><circle cx="84" cy="60" r="11" fill="${ball('#9a1a1a')}"/><circle cx="84" cy="60" r="7" fill="none" stroke="#6a0a0a" stroke-width="1"/>`, 0.62, -14)
    + flat(306, 140, `<g transform="rotate(5)">${f('<rect width="96" height="130" fill="#fbf8f0"/>', 'paper')}<rect x="3" y="4" width="96" height="130" fill="#000" opacity=".12" filter="url(#b2)"/><rect x="20" y="8" width="56" height="3" fill="#2a3a5a"/>${Array.from({ length: 11 }, (_, i) => `<rect x="8" y="${20 + i * 10}" width="6" height="6" fill="none" stroke="#3a3a3a" stroke-width=".8"/>${i < 7 ? `<path d="M9 ${23 + i * 10}l2 2 4-5" stroke="#1f3a8a" stroke-width="1.2" fill="none"/>` : ''}<rect x="18" y="${22 + i * 10}" width="${R(36, 52)}" height="1.4" fill="#4a4a4a" opacity=".6"/><rect x="76" y="${22 + i * 10}" width="14" height="1.4" fill="#4a4a4a" opacity=".6"/>`).join('')}</g>`, 0.6, -10)
    + k.keys(126, 252, 1.6, 12) + carKey(212, 262, -16, 1.5)
    + flat(352, 206, k.calculator(0, 0, 1.5).replace('>18%<', '>4,850,000<').replace('font-size="7"', 'font-size="5.4"'), 0.62, -12, 8)
    + k.pen(250, 220, 56, -30, '#1a1a1a') + k.owl(446, 176, 0.42, true)],

  // Ley de Derechos ante la Administración: a public office's service window, the counter bell, forms in a tray, a bench for waiting
  'ley-107-13-derechos-ante-la-administracion': ['indoor', () => k.room({ wall: '#e9e2d0', floor: 'granito', floorY: 236 })
    + `<rect x="60" y="48" width="360" height="112" fill="${vgrad('#7a786e', 0, -0.2)}"/>` + `<g transform="translate(70 60) scale(.55)">${k.bookshelf(0, 0, 160, 150, 3, '#5a4632')}</g>` + k.cabinet(330, 160, 44, 90, false, '#8a9296') + `<g opacity=".85">${k.plasticChair(250, 160, 0.9, '#2a2e34')}</g><rect x="150" y="128" width="190" height="34" fill="${vgrad('#c9bea8')}"/>` + `<g transform="translate(200 94) scale(.6)">${k.laptop(0, 56, 70, k.scrDoc(62, 36))}</g>`
    + `<rect x="60" y="48" width="360" height="112" fill="${lg([[0, '#dbe8ec', 0.35], [0.5, '#ffffff', 0.12], [1, '#dbe8ec', 0.3]], 0, 0, 1, 1)}"/><path d="M90 48l60 0-80 112H60V90zM300 48h30l-70 112h-30z" fill="#fff" opacity=".14"/>`
    + `<rect x="170" y="112" width="140" height="48" fill="#5a5a52" opacity=".55"/><path d="M60 48h360M60 160h360" stroke="#c9ced2" stroke-width="4"/><path d="M60 46v116M420 46v116M170 48v64M310 48v64M170 112h140" stroke="#b8bec2" stroke-width="3.6"/>`
    + f(`<path d="M50 160h380l-6 -10h-368z" fill="${lg([[0, '#9a7a5a'], [1, '#b89a72']])}"/>`, 'wood') + f(`<rect x="50" y="160" width="380" height="76" fill="${vgrad('#7a5a3e', 0.05, -0.25)}"/>`, 'woodv') + `<rect x="50" y="160" width="380" height="4" fill="#3a2414" opacity=".6"/>`
    + k.signBoard(176, 20, 128, 18, 'VENTANILLA 2', { posts: false, size: 9.5, bg: '#1f3a5a', fg: '#f4efe6' })
    + tray(110, 159, 58) + bell(338, 159, 1.1) + k.pen(214, 156, 30, -8, '#1f3a7a')
    + k.bench(40, 292, 170, 1, '#6a4428') + k.stanchion(300, 262, 1) + k.stanchion(390, 262, 1) + `<path d="M300 236q45 10 90 0" stroke="#8a1a1a" stroke-width="2.6" fill="none"/>`
    + k.owl(176, 276, 0.42, true)],

  // Ley de Protección de Datos: a dim office at night, a laptop showing the lock, the server cabinet blinking in the corner
  'ley-172-13-proteccion-de-datos': ['night', () => k.room({ wall: '#5a6470', floorY: 300, skirting: false }) + `<rect width="480" height="300" fill="#05080f" opacity=".5"/>`
    + nightWindow(316, 22, 140, 104) + `<path d="M306 126h160l-30 90h-140z" fill="#8aa0d0" opacity=".05" filter="url(#b8)"/>`
    + rack(18, 226, 96, 214) + `<path d="M114 160q36 4 50 50" stroke="#1a1c1e" stroke-width="2.4" fill="none"/>`
    + f(`<rect y="212" width="480" height="88" fill="${lg([[0, '#2a201a'], [1, '#4a382a']])}"/>`, 'wood', 'mt') + `<rect y="212" width="480" height="2" fill="#120c08"/>`
    + `<circle cx="260" cy="170" r="150" fill="${rg([[0, '#6ab0ff', 0.3], [1, '#6ab0ff', 0]])}"/>` + k.laptop(170, 252, 180, k.scrLock(180, 112))
    + `<ellipse cx="262" cy="256" rx="110" ry="8" fill="#9ad0ff" opacity=".16" filter="url(#b3)"/>` + k.cup(110, 262, 1.2)
    + flat(410, 288, k.paper(-40, -60, 60, 80, 0, { lines: 8 }), 0.4, -20) + k.owl(440, 262, 0.42, true)],

  // Ley de Discapacidad: an accessible entrance, a ramp with handrails up to the door, tactile paving and an empty wheelchair
  'ley-5-13-discapacidad': ['golden', () => {
    const A = [0, 292], B = [290, 248], D = [34, -32], LX = 410;
    const tube = (pts, w = 4.6) => `<path d="M${pts.map((p) => p.join(' ')).join('L')}" stroke="#3e444a" stroke-width="${w}" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M${pts.map((p) => `${p[0]} ${n1(p[1] - w * 0.28)}`).join('L')}" stroke="#e6eaee" stroke-width="${n1(w * 0.32)}" fill="none" opacity=".85" stroke-linejoin="round"/>`;
    const edgeY = (x) => x <= B[0] ? A[1] + (B[1] - A[1]) * (x - A[0]) / (B[0] - A[0]) : B[1];
    const rails = (ox, oy, w) => { let s = ''; for (let x = 8; x <= LX - 4; x += 46) { const y = edgeY(x); s += `<rect x="${n1(x + ox - w * 0.4)}" y="${n1(y + oy - 32)}" width="${n1(w * 0.8)}" height="32" fill="#3e444a"/><rect x="${n1(x + ox - w * 0.4 + w * 0.5)}" y="${n1(y + oy - 32)}" width="${n1(w * 0.22)}" height="32" fill="#c9d0d5"/>`; }
      const at = (h) => [[A[0] + ox, A[1] + oy - h], [B[0] + ox, B[1] + oy - h], [LX + ox, B[1] + oy - h]];
      return s + tube(at(32), w) + tube(at(16), w * 0.75); };
    let joints = ''; for (let i = 1; i < 12; i++) { const x = (B[0] * i) / 12; joints += `<path d="M${n1(x)} ${n1(edgeY(x))}l${D[0]} ${D[1]}" stroke="#8a8272" stroke-width=".7" opacity=".55"/>`; }
    return k.sky() + k.cloud(110, 50, 130, 26) + k.cordillera(160) + k.ground(196, 'concrete')
      + k.palma(60, 214, 0.9)
      + k.building({ x: 196, y: B[1] + D[1], w: 300, h: 168, paint: '#ead8b4', side: 0, floors: 2, win: 'glass', door: 'glass', roof: 'flat', nwin: 4 })
      + k.signBoard(366, 188, 18, 18, '♿', { posts: false, size: 13, bg: '#1f4a8a', fg: '#ffffff' })
      + rails(D[0], D[1], 3.6)
      + f(`<path d="M${A[0]} ${A[1]}L${B[0]} ${B[1]}L${LX} ${B[1]}L${LX + D[0]} ${B[1] + D[1]}L${B[0] + D[0]} ${B[1] + D[1]}L${A[0] + D[0]} ${A[1] + D[1]}z" fill="${lg([[0, '#efe8d8'], [1, '#cfc6b2']], 0, 0, 1, 0)}"/>`, 'grit', 'mt') + joints
      + f(`<path d="M${A[0]} ${A[1]}L${B[0]} ${B[1]}V300H${A[0]}z" fill="${vgrad('#a39a88', 0, -0.2)}"/><rect x="${B[0]}" y="${B[1]}" width="${LX - B[0]}" height="${300 - B[1]}" fill="${vgrad('#b0a794', 0.02, -0.18)}"/><path d="M${LX} ${B[1]}l${D[0]} ${D[1]}V300H${LX}z" fill="#8a8272"/>`, 'grit', 'stain')
      + `<path d="M${A[0]} ${A[1]}L${B[0]} ${B[1]}H${LX}" stroke="#f6f0e4" stroke-width="1.6" fill="none"/>`
      + f(`<path d="M${B[0] + 40} ${B[1] - 3}h56l22 -22h-56z" fill="#e8c030"/>`, 'grit')
      + `<g transform="rotate(-9 150 262)">${k.wheelchair(150, 268, 1.35)}</g>`
      + rails(0, 0, 4.6) + k.owl(462, 294, 0.42, true);
  }],

  // Ley de Protección Animal: a yard in the shade of a mango tree, a street dog and a cat by the water bowl
  'ley-248-12-proteccion-animal': ['noon', () => k.sky() + k.cloud(300, 46, 140, 28) + k.cordillera(150) + k.ground(196, 'dirt')
    + k.building({ x: 300, y: 212, w: 190, h: 84, paint: '#f0a890', roof: 'zinc', rh: 24, win: 'persiana', winCol: '#3a7a8a', door: 'wood' })
    + k.verja(-5, 300, 214, 22, '#e6d8be') + k.croton(-4, 296, 216)
    + `<ellipse cx="150" cy="268" rx="190" ry="30" fill="#120c06" opacity=".34" filter="url(#b8)"/>` + k.mango(78, 262, 1.9)
    + k.blades(222, 300, 90, ['#6a7a3a', '#8a8a4a', '#5a6a32'], 7)
    + sato(190, 286, 1.55, false, '#b8844a') + bowl(358, 290, 1.5) + tabby(432, 290, 1.25, true, '#d9a060')
    + k.owl(300, 292, 0.42, true)],

  // Ley de Fortalecimiento Recaudatorio: the shop counter, the cash register, receipts and the calculator at 18 %
  'ley-253-12-fortalecimiento-recaudatorio': ['indoor', () => k.room({ wall: '#e8cf9a', floor: 'tile', floorY: 250 })
    + woodShelves(10, 168, 300, 150, 3) + k.calendar(340, 40, 60, 70, [3, 2]) + k.clock(430, 50, 16, [10, 20]) + k.signBoard(330, 128, 90, 20, 'NO FÍO', { posts: false, size: 10 })
    + f(`<path d="M0 196h480v-28H0z" fill="${lg([[0, '#b89a72'], [1, '#d6bc94']])}"/>`, 'wood', 'grit') + f(`<rect y="196" width="480" height="104" fill="${vgrad('#7a4a2a', -0.05, -0.3)}"/>`, 'woodv') + `<rect y="196" width="480" height="5" fill="${vgrad('#5a3a1e')}"/>`
    + k.register(150, 192, 1.8).replace('font-size="6"', 'font-size="4.4"').replace('>0.00<', '>118.00<')
    + flat(250, 176, `<g transform="rotate(-6)">${f('<rect width="40" height="70" fill="#fbfbf4"/>', 'paper')}${Array.from({ length: 10 }, (_, i) => `<rect x="4" y="${6 + i * 6}" width="${R(20, 30)}" height="1.4" fill="#4a4a4a" opacity=".55"/>`).join('')}</g><g transform="translate(36 6) rotate(10)">${f('<rect width="36" height="58" fill="#f6f6ee"/>', 'paper')}${Array.from({ length: 8 }, (_, i) => `<rect x="4" y="${6 + i * 6}" width="${R(18, 26)}" height="1.4" fill="#4a4a4a" opacity=".55"/>`).join('')}</g>`, 0.36, -18)
    + flat(330, 168, k.calculator(0, 0, 1.6), 0.5, -14, 6) + k.pen(392, 190, 40, -10, '#c8141e') + k.owl(440, 188, 0.42, true)],

  // Ley Orgánica del Ministerio Público: the front of the prosecutor's office, steps, royal palms, a clear morning
  'ley-133-11-ministerio-publico': ['morning', () => k.sky() + k.cloud(90, 50, 130, 28) + k.cloud(300, 36, 80, 18, 0.7) + k.cordillera(176) + k.ground(214, 'concrete')
    + k.building({ x: 110, y: 230, w: 270, h: 124, paint: '#efe4cc', trim: '#fbf8f0', floors: 2, win: 'glass', door: 'glass', cols: 6, sign: 'FISCALÍA', signCol: '#1f3a5a', signText: '#f4efe6', roof: 'flat', peel: false })
    + steps(150, 230, 190, 5, 4, 6) + k.shrubs(64, 120, 252, 12) + k.shrubs(372, 440, 252, 12)
    + k.palma(70, 256, 1.05) + k.palma(420, 256, 1.05) + k.road(264, 36) + k.car(380, 294, 0.85, '#d9d6d0', true)
    + `<rect x="116" y="240" width="18" height="14" fill="${vgrad('#d6d0c2')}"/>` + k.owl(126, 240, 0.42)],

  // Ley sobre VIH y Sida: a calm consultation room, the couch, a cabinet, the red ribbon on the notice board, a privacy screen
  'ley-135-11-vih-sida': ['indoor', () => '<g transform="translate(-18.2 -48) scale(1.3)">' + k.room({ wall: '#dfe8e2', floor: 'tile', floorCol: '#cfd6d2' })
    + k.wallWindow(300, 46, 90, 76, view(300, 46, 90, 76, k.sky() + k.cloud(160, 80, 200, 50) + k.palma(330, 330, 1.6)), '#f6f6f2', null)
    + corkBoard(116, 40, 120, 76, k.paper(128, 50, 26, 34, -4, { lines: 6 }) + k.paper(158, 48, 30, 40, 3, { lines: 7, stamp: '#2a6a9a' }) + k.paper(196, 54, 26, 32, -2, { lines: 5 }) + redRibbon(212, 98, 1) + `<circle cx="140" cy="52" r="1.6" fill="#2a6a9a"/><circle cx="172" cy="50" r="1.6" fill="#c8141e"/>`)
    + `<rect x="24" y="96" width="70" height="132" fill="${vgrad('#f2f4f2', 0.05, -0.12)}"/><rect x="28" y="100" width="62" height="58" fill="${lg([[0, '#cfe0e6'], [1, '#a8c0c8']], 0, 0, 1, 1)}"/>${[0, 1].map((r) => Array.from({ length: 5 }, (_, i) => `<rect x="${32 + i * 11}" y="${116 + r * 26 - (i % 2) * 4}" width="7" height="${12 + (i % 2) * 4}" rx="1.4" fill="${cyl(k.pick(['#8a4a1a', '#f2f2ec', '#2a6a9a', '#3a8a4a']), 0.3)}"/>`).join('') + `<rect x="28" y="${129 + r * 26}" width="62" height="2" fill="#e6ece8"/>`).join('')}<path d="M59 100v58" stroke="#e8ecec" stroke-width="1.6"/><rect x="28" y="162" width="62" height="64" fill="${vgrad('#e6eae8')}"/><path d="M59 162v64" stroke="#c9ced2" stroke-width="1"/>` + shadow(54, 230, 40, 4, 0.35)
    + couch(110, 228, 160) + `<rect x="128" y="214" width="30" height="14" fill="${vgrad('#8a9296', 0.15)}"/>`
    + biombo(320, 230, 46, 124) + k.owl(56, 96, 0.32) + '</g>'],

  // Ley Orgánica del Tribunal Constitucional: a modern court with tall columns at dusk, its windows lit
  'ley-137-11-tribunal-constitucional': ['dusk', () => k.sky() + k.cloud(120, 60, 150, 24, 0.85) + k.cloud(330, 40, 90, 18, 0.7) + k.ground(222, 'concrete')
    + `<g opacity=".7">${k.palma(30, 222, 0.9) + k.palma(456, 222, 0.85)}</g>`
    + k.cast(60, 222, 260, 70, 0.2)
    + f(`<path d="M60 222V96l-24-10V212z" fill="${vgrad('#a89a90', -0.2, -0.4)}"/><rect x="60" y="96" width="360" height="126" fill="${lg([[0, '#2a3048'], [1, '#1a1e30']])}"/>`, 'mt')
    + [0, 1, 2].map((r) => Array.from({ length: 12 }, (_, i) => (k.rnd() < 0.8 ? k.litWindow(70 + i * 29, 108 + r * 36, 20, 24) : '')).join('')).join('')
    + `<path d="M60 136h360M60 172h360" stroke="#d9d2c4" stroke-width="2.4"/>`
    + f(`<path d="M44 96h392v-12H34z" fill="${vgrad('#efe8dc', 0.05, -0.15)}"/><path d="M34 84l-12-6h412l2 6z" fill="#d6cec2"/>`, 'grit') + `<rect x="44" y="96" width="392" height="5" fill="#000" opacity=".3" filter="url(#b1)"/>`
    + Array.from({ length: 12 }, (_, i) => `<rect x="${64 + i * 31.6 - 3.5}" y="98" width="7" height="118" fill="${cyl('#f2ece0', 0.3)}"/>`).join('')
    + steps(56, 216, 368, 4, 4, 8)
    + streetLamp(30, 270, 1) + streetLamp(452, 270, 1) + k.road(270, 30, false) + k.owl(70, 232, 0.42)],

  // Ley del Mercado Hipotecario y Fideicomiso: from the finished model flat, its keys on the sill; across, the tower going up with its crane
  'ley-189-11-mercado-hipotecario-y-fideicomiso': ['noon', () => k.sky() + k.cloud(90, 70, 120, 24) + k.cloud(260, 40, 90, 20, 0.8) + k.cordillera(190) + k.ground(230, 'dirt')
    + k.building({ x: 20, y: 236, w: 70, h: 80, paint: '#d9cbb0', roof: 'flat', floors: 3, win: 'glass', side: 10, door: null, peel: false })
    + tower(170, 236, 110, 16, 12) + k.crane(330, 236, 1.0) + k.blocks(360, 236, 2, 3) + `<rect x="0" y="228" width="480" height="10" fill="${vgrad('#2a5a8a', 0.1, -0.2)}"/>`
    + `<path d="M0 0H480V22H468V246H12V22H0z" fill="none"/>` + f(`<path d="M0 0H480V300H0zM24 18V244H456V18z" fill-rule="evenodd" fill="${lg([[0, '#e4dccb'], [1, '#cfc6b2']], 0, 0, 1, 0)}"/>`, 'grit', 'mt')
    + `<path d="M24 18h432v226H24z" fill="none" stroke="#e8e8e4" stroke-width="5"/><path d="M240 18v226" stroke="#e8e8e4" stroke-width="4"/>`
    + f(`<path d="M8 244h464l10 16H-2z" fill="${lg([[0, '#f2f0ea'], [1, '#d6d2c8']])}"/>`, 'grit') + `<rect x="-2" y="260" width="484" height="5" fill="#000" opacity=".25" filter="url(#b1)"/>`
    + k.keys(290, 252, 2.1, 6) + `<g transform="translate(366 250) rotate(14) scale(1.4)"><path d="M-8 2l-8 4" stroke="#c9a040" stroke-width=".8"/>${f('<rect x="0" y="-4" width="30" height="16" rx="2" fill="#f6efe0"/>', 'paper')}<circle cx="4" cy="4" r="1.6" fill="#8a8a82"/><rect x="9" y="1" width="16" height="2" fill="#1f3a5a" opacity=".8"/><rect x="9" y="6" width="12" height="1.4" fill="#4a4a4a" opacity=".5"/></g>`
    + k.owl(128, 252, 0.42)],

  // Ley de Función Pública: an open-plan government office, rows of desks with blank nameplates, an ID lanyard on a chair, the wall clock
  'ley-41-08-funcion-publica': ['indoor', () => k.room({ wall: '#e6e2d6', floor: 'tile', floorCol: '#bab6ac', floorY: 200 })
    + [44, 300].map((x) => `<rect x="${x}" y="34" width="120" height="86" fill="${lg([[0, '#a8c8dc'], [1, '#e4ece8']])}"/>${Array.from({ length: 17 }, (_, i) => `<path d="M${x} ${37 + i * 5}h120" stroke="#f4f4f0" stroke-width="2.6"/>`).join('')}<rect x="${x - 3}" y="31" width="126" height="92" fill="none" stroke="#d6d2c6" stroke-width="3"/>`).join('') + k.clock(232, 66, 18, [9, 5])
    + k.pottedPlant(244, 202, 1.1) + desk(46, 218, 0.82) + desk(300, 218, 0.82)
    + desk(36, 298, 1.6)
    + `<g transform="translate(410 300)">${shadow(-4, 0, 30, 4, 0.4)}<path d="M-20 0l6-24M20 0l-6-24M0-24v-14" stroke="#2a2a2a" stroke-width="3"/><path d="M-26-40h52l-4 8h-44z" fill="${vgrad('#2a2e34', 0.15)}"/><path d="M-22-44V-104Q-22-112 0-112Q22-112 22-104V-44z" fill="${lg([[0, '#1f2226'], [1, '#3a3e44']], 0, 0, 1, 0)}"/><path d="M-12-112q2 40 8 52M12-112q-2 40-8 52" stroke="#1f4a8a" stroke-width="3" fill="none"/><g transform="translate(-14 -62)"><rect x="2" y="2" width="28" height="38" rx="2" fill="#000" opacity=".3" filter="url(#b1)"/><rect width="28" height="38" rx="2" fill="${vgrad('#f6f4ee', 0.05, -0.1)}"/><rect width="28" height="7" rx="1.5" fill="#1f4a8a"/><rect x="8" y="11" width="12" height="13" fill="#c9cfd6"/><rect x="5" y="28" width="18" height="1.6" fill="#5a6470" opacity=".6"/><rect x="7" y="32" width="14" height="1.4" fill="#5a6470" opacity=".5"/></g></g>`
    + k.owl(196, 240, 0.42, true)],

  // Ley de Defensa de la Competencia: two colmados side by side on one street, each with its awning and its price board
  'ley-42-08-defensa-de-la-competencia': ['noon', () => k.sky() + k.cloud(100, 46, 120, 26) + k.cloud(380, 60, 100, 22, 0.8) + k.cordillera(172) + k.ground(210, 'concrete')
    + k.building({ x: 20, y: 250, w: 210, h: 104, paint: '#f2c94c', side: 0, roof: 'flat', win: 'bars', nwin: 3, door: 'glass', awning: '#c8281a', sign: 'COLMADO EL SOL', signCol: '#fbf6ea', signText: '#b81a1a' })
    + k.building({ x: 236, y: 250, w: 220, h: 110, paint: '#7ab8d0', side: 0, roof: 'flat', win: 'bars', nwin: 3, door: 'glass', awning: '#2a7a4a', sign: 'COLMADO LA FE', signCol: '#fbf6ea', signText: '#1f5a3a', tank: true })
    + `<rect x="230" y="140" width="6" height="110" fill="${vgrad('#c9c3b6')}"/>` + k.crate(40, 254, 50, 'platano') + k.crate(96, 254, 44, 'naranja') + k.plasticChair(300, 254, 0.8) + k.plasticChair(330, 254, 0.8)
    + k.road(262, 38) + k.signBoard(150, 186, 58, 26, 'ARROZ $38', { size: 9 }) + k.signBoard(380, 186, 58, 26, 'ARROZ $36', { size: 9, fg: '#1f5a3a' })
    + k.moto(220, 292, 0.9, '#2a4a8a') + k.owl(188, 260, 0.42, true)],

  // Ley de Sociedades Comerciales: a boardroom at golden hour, the company stamp, bound statutes and share certificates on the long table
  'ley-479-08-sociedades-comerciales': ['golden', () => k.room({ wall: '#d6c6a6', floor: 'wood', wainscot: '#5a3a22', floorY: 236 })
    + k.wallWindow(230, 26, 230, 120, view(230, 26, 230, 120, k.sky() + skyline()), '#3a2a1e', null)
    + [90, 180, 270, 360].map((x) => boardChair(x, 186, 1.1)).join('')
    + k.table(14, 222, 452, { depth: 44, col: '#3e2414', front: 12 })
    + k.book(54, 184, 60, 16, '#1f2f4a', { pages: 5 }) + k.book(58, 172, 54, 14, '#5a1a14', { pages: 4 }) + `<path d="M56 186h56" stroke="#c9a85a" stroke-width="1"/>`
    + flat(150, 186, certificate(60, 74, '#2a4a6a'), 0.4, -20, -4) + flat(206, 188, certificate(60, 74, '#2a4a6a'), 0.4, -20, 6)
    + k.stampTool(310, 210, 1.3, '#1f3a7a') + k.pen(250, 212, 40, -6, '#1a1a1a') + k.owl(432, 206, 0.42, true)],

  // Ley de las Mipymes: a small bakery in the morning, bread in the window, a moto parked outside
  'ley-488-08-mipymes': ['morning', () => k.sky() + k.cloud(140, 52, 130, 26) + k.cordillera(172) + k.ground(210, 'concrete')
    + k.building({ x: 100, y: 254, w: 270, h: 128, side: 0, paint: '#f3dcae', trim: '#fbf6ea', roof: 'flat', nwin: 0, door: 'glass', awning: '#8a3a1a', sign: 'PANADERÍA', signCol: '#6a2a12', signText: '#fbe8c8', tank: true })
    + breadWindow(118, 186, 94, 60) + breadWindow(258, 186, 94, 60)
    + k.palma(440, 262, 0.95) + k.road(262, 38) + `<rect y="254" width="480" height="8" fill="${vgrad('#c9c3b6')}"/>` + k.moto(70, 292, 1.15, '#b81a1a') + k.owl(52, 258, 0.42)],

  // Ley de lo Contencioso Administrativo: the archive, grey shelves of labelled boxes, a ladder, a desk under its lamp
  'ley-13-07-tribunal-contencioso': ['lamp', () => k.room({ wall: '#8e928a', floor: 'granito', floorCol: '#8a867c', floorY: 236 }) + `<rect width="480" height="300" fill="#0a0806" opacity=".28"/>`
    + metalShelf(16, 236, 150, 200, 5) + metalShelf(180, 236, 150, 200, 5)
    + `<path d="M196 238L240 50M226 238L270 50" stroke="#a8b0b4" stroke-width="3.2"/>${Array.from({ length: 9 }, (_, i) => { const t = (i + 0.5) / 9; return `<path d="M${n1(196 + 44 * t)} ${n1(238 - 188 * t)}h30" stroke="#8a9296" stroke-width="2.6"/>`; }).join('')}`
    + k.table(310, 230, 160, { col: '#5a3a22' }) + k.lamp(330, 226, 1.1) + k.expediente(370, 206, 70, 12, -4) + k.expediente(376, 196, 64, 11, 3, '#c9b27a') + k.paper(400, 210, 40, 14, -6, { lines: 2, title: false })
    + k.owl(456, 224, 0.42, true)],

  // Ley de Jubilados y Rentistas: a balcony at sunset over the sea, an empty rocking chair, a little table with a coffee, coconut palms
  'ley-171-07-jubilados-y-rentistas': ['dusk', () => k.sky() + k.cloud(110, 70, 160, 22, 0.8) + k.cloud(300, 46, 100, 16, 0.6) + k.sea(168)
    + k.range({ base: 172, peaks: [[30, 22, 60]], amp: 3, col: '#5a4a6a', haze: 0.4 })
    + k.coco(30, 310, 1.5, 1) + k.coco(470, 316, 1.55, -1)
    + f(`<path d="M0 246H480V300H0z" fill="${lg([[0, '#a8603a'], [1, '#8a4a2a']])}"/>`, 'grit', 'mt') + Array.from({ length: 9 }, (_, i) => `<path d="M${-160 + i * 80} 300L${80 + i * 40} 246" stroke="#5a2a14" stroke-width=".7" opacity=".5"/>`).join('') + [256, 270, 288].map((y) => `<path d="M0 ${y}H480" stroke="#5a2a14" stroke-width=".7" opacity=".5"/>`).join('')
    + balustrade(-4, 484, 248, 44) + `<rect y="246" width="480" height="6" fill="#000" opacity=".2" filter="url(#b2)"/>`
    + k.mecedora(170, 290, 1.25) + sideTable(300, 292, 20, 40, '#5a3a22') + k.cup(300, 253, 0.9) + k.owl(352, 204, 0.42, true)],

  // Ley de los Municipios: the town's central park in the morning, the glorieta, benches, flamboyanes, the old church front behind
  'ley-176-07-municipios': ['morning', () => k.sky() + k.cloud(80, 50, 120, 24) + k.cloud(400, 40, 80, 18, 0.7) + k.cordillera(170) + k.ground(196, 'concrete')
    + k.building({ x: 20, y: 204, w: 120, h: 60, paint: '#e8b8a0', side: 0, roof: 'flat', win: 'persiana', winCol: '#3a7a6a', door: 'wood' })
    + k.building({ x: 330, y: 204, w: 140, h: 56, paint: '#b8d0c0', side: 0, roof: 'flat', win: 'persiana', winCol: '#8a4a2a', door: 'wood' })
    + churchFront(176, 204, 130, 96)
    + f(`<rect y="204" width="480" height="96" fill="${lg([[0, '#c9bfa8'], [1, '#b0a68e']])}"/>`, 'grit', 'mt') + f('<path d="M0 222Q120 214 160 236Q140 270 0 268zM480 222Q360 214 320 236Q340 270 480 268z" fill="#6f8f3a"/>', 'mt', 'grit')
    + k.flamboyan(70, 246, 0.85) + k.flamboyan(412, 248, 0.82) + k.glorieta(240, 254, 1.05)
    + k.bench(60, 292, 84) + k.bench(330, 294, 84) + streetLamp(170, 268, 0.8) + streetLamp(310, 268, 0.8) + k.owl(88, 276, 0.42)],

  // Ley de Declaración Tardía de Nacimiento: the civil registry's table, the open book of births, a pair of baby shoes and a folded blanket
  'ley-218-07-declaracion-tardia': ['indoor', () => k.room({ wall: '#e6d8bc', floor: 'wood', floorY: 160 })
    + k.bookshelf(24, 10, 220, 140, 3, '#4a2e1a') + k.wallWindow(320, 26, 100, 86, view(320, 26, 100, 86, k.sky() + k.cloud(300, 90, 220, 50) + k.palma(140, 340, 1.5)), '#f4efe6', '#3a7a6a')
    + f(`<rect y="140" width="480" height="160" fill="${lg([[0, '#6a4226'], [1, '#8a5a34']])}"/>`, 'wood', 'mt') + `<rect y="140" width="480" height="8" fill="#000" opacity=".35" filter="url(#b3)"/>`
    + k.openBook(110, 170, 220, 96, '#2a4a3a') + `<path d="M150 200h50M260 196h48" stroke="#1f2a5a" stroke-width="1" opacity=".7"/>` + k.pen(300, 278, 50, -24, '#1f3a7a')
    + blanket(396, 216, 1.2) + bootie(372, 278, 2, '#f2d2d8') + bootie(416, 272, 1.9, '#f2d2d8', true) + k.stampTool(46, 262, 1.1) + k.owl(70, 212, 0.42)],

  // Ley de Crímenes de Alta Tecnología: at night on a table, a phone showing a warning, a bank card beside it, a laptop's glow
  'ley-53-07-alta-tecnologia': ['night', () => `<rect width="480" height="160" fill="${vgrad('#1a2030', 0, -0.3)}"/>` + nightWindow(280, 20, 170, 110)
    + f(`<rect y="150" width="480" height="150" fill="${lg([[0, '#2a1c14'], [1, '#4a3222']])}"/>`, 'wood', 'mt')
    + `<circle cx="110" cy="120" r="140" fill="${rg([[0, '#6ab0ff', 0.28], [1, '#6ab0ff', 0]])}"/>` + k.laptop(30, 196, 150, `<rect width="150" height="93" fill="${lg([[0, '#2a4a6a'], [1, '#1a2a40']])}"/>` + k.scrChart(150, 93, false))
    + `<circle cx="270" cy="236" r="110" fill="${rg([[0, '#ff8a3a', 0.3], [1, '#ff8a3a', 0]])}"/>`
    + bankCard(320, 226, 14, 1.05) + k.phone(230, 176, 62, 116, k.scrAlert(62, 116), -10)
    + k.owl(430, 216, 0.42, true)],

  // Ley de Energías Renovables: wind turbines on the ridge and a solar farm in the valley under a clear sky
  'ley-57-07-energias-renovables': ['noon', () => k.sky() + k.cloud(90, 60, 100, 20, 0.8) + k.wisp(300, 40, 160)
    + k.range({ base: 160, peaks: [[100, 40, 90], [420, 30, 80]], amp: 8, col: '#9ab0c0', haze: 0.6 })
    + ridge() + [[210, 0.5, 10], [262, 0.6, 40], [318, 0.68, 75], [372, 0.64, 20], [428, 0.58, 55], [470, 0.5, 90]].map(([x, s, a]) => k.turbine(x, ridgeY(x) + 4, s, a)).join('')
    + k.ground(214, 'grass')
    + [[222, 0.38, 20], [236, 0.5, 14], [254, 0.66, 8]].map(([y, s, x0]) => Array.from({ length: Math.ceil(480 / (64 * s)) }, (_, i) => `<path d="M${n1(x0 + i * 64 * s + 30 * s)} ${y}v${n1(-8 * s)}M${n1(x0 + i * 64 * s + 10 * s)} ${y}v${n1(-4 * s)}" stroke="#6a7076" stroke-width="${n1(1.4 * s)}"/>` + k.solarPanel(x0 + i * 64 * s + 6 * s, y - 34 * s, 58, 26, s)).join('')).join('')
    + k.blades(268, 300, 90) + k.alambrada(-10, 490, 296, 28) + `<path d="M62 298v-34" stroke="#6a4a2a" stroke-width="4"/>` + k.owl(62, 265, 0.42)],

  // Ley de Salud Mental: a calm counselling room, two armchairs, a plant, soft window light, a box of tissues on the side table
  'ley-12-06-salud-mental': ['overcast', () => k.room({ wall: '#e8dcc8', floor: 'wood', floorCol: '#9a6a42', floorY: 232 })
    + k.wallWindow(310, 40, 110, 96, view(310, 40, 110, 96, k.sky() + k.cloud(140, 90, 240, 60) + k.cordillera(250) + k.palma(330, 320, 1.4)), '#f4efe6', '#7a9a8a')
    + `<rect x="120" y="60" width="96" height="66" fill="#5a3a22"/><rect x="125" y="65" width="86" height="56" fill="${lg([[0, '#a8c0c8'], [1, '#e8dcc0']])}"/><path d="M125 108q20-18 40-8t46-10V121H125z" fill="#7a9a6a"/><path d="M125 114q30-10 86 0V121H125z" fill="#5a7a4a"/>`
    + f(`<ellipse cx="240" cy="272" rx="210" ry="26" fill="${vgrad('#b89a7a', 0.1, -0.1)}" opacity=".9"/>`, 'grit') + `<ellipse cx="240" cy="272" rx="200" ry="22" fill="none" stroke="#8a6a4a" stroke-width="1.4" opacity=".5"/>`
    + k.pottedPlant(36, 240, 1.6) + easyChair(130, 278, 1.45, '#5f8682') + easyChair(362, 278, 1.45, '#b08c64', true)
    + sideTable(246, 268, 24, 50) + tissues(234, 218, 1) + k.owl(260, 216, 0.42, true)],

  // Ley de Compras y Contrataciones (derogada): an old filing cabinet with a drawer open, dusty tender folders, a typewriter
  'ley-340-06-compras-y-contrataciones': ['lamp', () => k.room({ wall: '#c4b088', floor: 'wood', floorCol: '#6a5640', floorY: 234 }) + f('<rect width="480" height="234" fill="#7a5a2a" opacity=".18"/>', 'stain', 'mt')
    + `<rect x="330" y="22" width="80" height="54" fill="${lg([[0, '#f6e6c0'], [1, '#e6d2a0']])}"/><path d="M370 22v54M330 49h80" stroke="#5a4a32" stroke-width="2.4"/><rect x="326" y="18" width="88" height="62" fill="none" stroke="#5a4a32" stroke-width="3"/>` + k.shaft(330, 76, 80, 170, 0.22)
    + Array.from({ length: 40 }, () => `<circle cx="${n1(R(250, 400))}" cy="${n1(R(90, 220))}" r="${n1(R(0.4, 1))}" fill="#fff6d8" opacity="${n1(R(0.3, 0.8))}"/>`).join('')
    + `<path d="M0 0l60 40M0 0l30 60M0 0l66 14M0 0l12 64M14 10q8 4 12-4M24 18q10 6 18-6M8 22q8 6 12 0M36 34q14 6 22-10" stroke="#f2ecdc" stroke-width=".5" fill="none" opacity=".55"/>`
    + k.calendar(40, 60, 60, 70, [1, 4]) + k.cabinet(130, 236, 74, 156, true, '#6b7358')
    + k.table(250, 196, 180, { col: '#5a3a22' }) + k.typewriter(338, 194, 1.2)
    + k.archiveBox(30, 292, 56, 34) + k.expediente(36, 254, 70, 12, -6) + k.expediente(40, 244, 64, 11, 4, '#c9b27a')
    + k.owl(170, 80, 0.42)],

  // Ley de Registro Inmobiliario: a surveyor's theodolite on open land, stakes and a string line, the fence, the land title in front
  'ley-108-05-registro-inmobiliario': ['morning', () => k.sky() + k.cloud(120, 50, 140, 28) + k.cloud(360, 36, 90, 20, 0.7) + k.cordillera(150) + k.ground(176, 'grass')
    + k.alambrada(-10, 490, 196, 20) + k.mango(430, 192, 0.7) + k.palma(70, 194, 0.55)
    + k.blades(190, 300, 220, undefined, 10)
    + stringLine([[196, 292], [262, 236], [318, 206]]) + k.stake(196, 294, 2.2) + k.stake(262, 238, 1.4) + k.stake(318, 208, 0.9)
    + `<g transform="translate(40 202) rotate(-8)">${shadow(50, 92, 56, 5, 0.4)}<rect x="-6" y="-8" width="112" height="104" rx="3" fill="${vgrad('#8a5a32', 0.1, -0.2)}"/><rect x="34" y="-14" width="32" height="10" rx="2" fill="${cyl('#b8c0c6')}"/>${k.paper(0, 0, 100, 90, 0, { lines: 9, stamp: '#1f3a7a', sig: true, col: '#f8f2e0' })}</g>`
    + station(360, 290, 2.3)
    + k.owl(446, 292, 0.44, true)],

  // Ley de Protección al Consumidor: a supermarket aisle with its shelves and price labels, a basket, a receipt in front
  'ley-358-05-proteccion-al-consumidor': ['indoor', () => `<rect width="480" height="300" fill="#e8ece8"/>`
    + `<path d="M0 0H480L284 108H196z" fill="${lg([[0, '#f2f2ee'], [1, '#d6dad6']])}"/>` + [0.2, 0.45, 0.7].map((t) => { const y = 108 * (1 - t), x0 = 196 * (1 - t), x1 = 480 - x0; return `<rect x="${n1(x0 + (x1 - x0) * 0.42)}" y="${n1(y - 2 - t * 2)}" width="${n1((x1 - x0) * 0.16)}" height="${n1(3 + (1 - t) * 4)}" fill="#ffffff"/><rect x="${n1(x0 + (x1 - x0) * 0.42)}" y="${n1(y - 2 - t * 2)}" width="${n1((x1 - x0) * 0.16)}" height="${n1(14 * (1 - t) + 4)}" fill="#fffbe8" opacity=".25" filter="url(#b3)"/>`; }).join('')
    + `<rect x="196" y="106" width="88" height="46" fill="${vgrad('#c9d0d2')}"/><rect x="212" y="114" width="56" height="18" fill="#2a7a4a" opacity=".8"/>`
    + f(`<path d="M12 296L196 150H284L468 296V300H12z" fill="${lg([[0, '#c9ccc8'], [1, '#e6e8e2']])}"/>`, 'grit') + `<path d="M240 150V300M218 150L170 300M262 150L310 300" stroke="#fff" stroke-width="1" opacity=".5"/><path d="M200 165h80M180 190h120M150 230h180" stroke="#a8aca8" stroke-width=".6" opacity=".6"/><path d="M226 150l-20 150h68l-12-150z" fill="#fff" opacity=".18" filter="url(#b5)"/>`
    + aisleSide(1) + aisleSide(-1)
    + basket(330, 284, 1.1) + receipt(150, 214, -14) + k.owl(240, 268, 0.42)],
};
