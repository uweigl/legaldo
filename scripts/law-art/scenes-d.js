// Scenes, one per law id: [time of day, () => svg body]. See kit.js for the pieces and the light.
'use strict';
const k = require('./kit');
const { f, lg, rg, cyl, vgrad, ball, shade, mix, shadow, n1, R, pick } = k;

// ---- Small pieces the kit lacks
// a flipped copy (mirror around x)
// a closer camera: the drawing scaled by z about (cx, cy)
const zoom = (z, cx, cy, svg) => `<g transform="translate(${cx} ${cy}) scale(${z}) translate(${-cx} ${-cy})">${svg}</g>`;
const mirror = (x, svg) => `<g transform="translate(${2 * x} 0) scale(-1 1)">${svg}</g>`;
// a reflection in still water around the line y
const reflect = (y, svg, op = 0.28) => `<g transform="matrix(1 0 0 -1 0 ${2 * y})" opacity="${op}" filter="url(#b05)">${svg}</g>`;
// a counter seen from the front: a top surface from y-depth to y, a front panel down to the floor
function counter(x, y, w, { depth = 14, top = '#cfc6b4', front = '#8a6a4a', bottom = 300, grain = true } = {}) {
  return f(`<path d="M${x + 6} ${y - depth}h${w - 12}l6 ${depth}h${-w}z" fill="${lg([[0, shade(top, -0.04)], [1, shade(top, 0.14)]])}"/>`, 'grit')
    + `<rect x="${x}" y="${y}" width="${w}" height="3" fill="${shade(top, -0.2)}"/>`
    + f(`<rect x="${x}" y="${y + 3}" width="${w}" height="${bottom - y - 3}" fill="${lg([[0, shade(front, -0.05)], [1, shade(front, -0.3)]])}"/>`, ...(grain ? ['wood', 'mt'] : ['mt', 'grit']))
    + `<rect x="${x}" y="${y + 3}" width="${w}" height="8" fill="#000" opacity=".25" filter="url(#b2)"/>`;
}
// an open manila folder lying on a desk, papers on both leaves; (x, y) its near left corner
function folderOpen(x, y, w = 120, d = 34) {
  const sk = 10;
  let s = shadow(x + w / 2 - 4, y + 2, w / 2 + 6, 4, 0.35);
  s += f(`<path d="M${x} ${y}L${x + sk} ${y - d}H${x + w + sk}L${x + w} ${y}z" fill="${lg([[0, '#c9a868'], [1, '#e2c88e']], 0, 0, 1, 0)}"/>`, 'paper');
  s += `<path d="M${x + w / 2} ${y}l${sk} ${-d}" stroke="#a8884a" stroke-width="1"/>`;
  for (const [ox, n] of [[4, 3], [w / 2 + 4, 2]]) for (let i = 0; i < n; i++) {
    const px = x + ox + i * 1.4, py = y - 3 - i * 1.2;
    s += f(`<path d="M${px} ${py}L${px + sk * 0.8} ${py - d + 7}H${px + w / 2 - 10 + sk * 0.8}L${px + w / 2 - 10} ${py}z" fill="${lg([[0, '#f2ede0'], [1, '#fbf8f0']], 0, 0, 1, 0)}"/>`, 'paper');
  }
  for (let i = 0; i < 6; i++) {
    const t = (i + 1.4) / 8;
    for (const ox of [10, w / 2 + 10]) s += `<path d="M${n1(x + ox + sk * 0.8 * (1 - t))} ${n1(y - 5 - (d - 10) * (1 - t))}h${n1(R(20, w / 2 - 26))}" stroke="#4a4a4a" stroke-width=".8" opacity=".45"/>`;
  }
  return s + `<path d="M${x + 14 + sk * 0.7} ${y - d + 9}h${w / 2 - 30}" stroke="#2a3a5a" stroke-width="1.6" opacity=".7"/>`;
}
// an aluminium frame with glass panes (window, partition): panes are [x, y, w, h]
function glazing(x, y, w, h, cols = 3, rows = 1, frame = '#b9bfc3', bar = 4) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${lg([[0, '#dfeaf0', 0.1], [0.5, '#ffffff', 0.05], [1, '#cfe0ea', 0.16]], 0, 0, 1, 1)}"/>`;
  for (let i = 0; i < 5; i++) { const sx = x + R(0, w); s += `<path d="M${n1(sx)} ${y + h}l${n1(h * 0.5)} ${-h}h${n1(R(6, 18))}l${n1(-h * 0.5)} ${h}z" fill="#fff" opacity="${n1(R(0.04, 0.1))}"/>`; }
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${frame}" stroke-width="${bar + 1}"/>`;
  for (let i = 1; i < cols; i++) s += `<rect x="${n1(x + (w * i) / cols - bar / 2)}" y="${y}" width="${bar}" height="${h}" fill="${frame}"/>`;
  for (let i = 1; i < rows; i++) s += `<rect x="${x}" y="${n1(y + (h * i) / rows - bar / 2)}" width="${w}" height="${bar}" fill="${frame}"/>`;
  return s;
}
// a red mangrove: arching stilt roots from the trunk down into the water, a dark rounded crown
function mangrove(x, y, s = 1) {
  let roots = '';
  for (let i = 0; i < 9; i++) { const ex = R(-34, 34), h = R(18, 30); roots += `<path d="M${n1(ex * 0.25)} ${n1(-h)}Q${n1(ex * 0.8)} ${n1(-h - 6)} ${n1(ex)} 0" stroke="${pick(['#4a3a2a', '#5a4632', '#3a2e22'])}" stroke-width="${n1(R(1.2, 2.2))}" fill="none"/>`; }
  return `<g transform="translate(${x} ${y}) scale(${s})">${roots}${k.limb(0, -24, -2, -50, 5, '#4a3a2a')}${k.crown(0, -62, 46, 26, ['#16280e', '#203a14', '#2f4f1c', '#3f6624', '#557d2c'], 60, 6)}</g>`;
}
// a columnar cactus (cayuco) of the dry south-west
function cactus(x, y, h = 50, s = 1) {
  const col = (cx, ch, w) => `<path d="M${cx - w} 0V${-ch + w}Q${cx - w} ${-ch} ${cx} ${-ch}Q${cx + w} ${-ch} ${cx + w} ${-ch + w}V0z" fill="${cyl('#5a7a4a', 0.4)}"/>${[-0.5, 0, 0.5].map((d) => `<path d="M${n1(cx + d * w)} ${-ch + 3}V-2" stroke="#2f4a26" stroke-width=".5" opacity=".6"/>`).join('')}`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-8, 0, 12, 2, 0.35)}${col(-8, h * 0.6, 3.4)}${col(0, h, 4.4)}${col(9, h * 0.75, 3.6)}</g>`;
}
// a passport-control booth: a panelled box with a glass screen on top and a number
function booth(x, y, n, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-8, 0, 48, 5, 0.4)}`
    + f(`<rect x="-40" y="-48" width="80" height="48" fill="${lg([[0, '#6a7884'], [0.7, '#8a98a2'], [1, '#56626c']], 0, 0, 1, 0)}"/>`, 'grit')
    + `<path d="M-52-48V0H-40V-48z" fill="#4a5660"/><rect x="-44" y="-52" width="88" height="5" fill="${vgrad('#d6dadc', 0.1, -0.1)}"/>`
    + `<rect x="-40" y="-90" width="80" height="38" fill="#cfe2ea" opacity=".28"/><path d="M-40-90h80v38" stroke="#c9ced2" stroke-width="1.6" fill="none"/><path d="M-30-88l14 34M8-88l10 34" stroke="#fff" stroke-width="3" opacity=".18"/>`
    + `<rect x="-14" y="-104" width="28" height="12" rx="1.5" fill="#1f3a5a"/><text x="0" y="-95" font-family="DejaVu Sans, Arial" font-size="9" font-weight="700" fill="#f2f2ea" text-anchor="middle">${n}</text>`
    + `<rect x="-30" y="-58" width="20" height="4" fill="#2a2c2e"/><path d="M-36-30h72" stroke="#000" stroke-width=".6" opacity=".25"/></g>`;
}
// a metal-framed office chair seen from the side, facing right: tubular frame, padded seat and back
function chair(x, y, s = 1, seat = '#3a4652') {
  return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 20, 3, 0.4)}<path d="M-14 0L-12-34L-16-72M16 0L14-34M-12-34H16" stroke="#2a2c2e" stroke-width="2.6" fill="none" stroke-linejoin="round"/>`
    + `<path d="M-16-38H18Q21-38 20-33H-15z" fill="${vgrad(seat, 0.2, -0.2)}"/><path d="M-19-72Q-17-74-15-72L-12-46Q-13-43-16-44z" fill="${cyl(seat, 0.3)}"/></g>`;
}
// a bleached log of driftwood on the sand
const driftwood = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(10, 2, 46, 4, 0.5)}${f(`<path d="M-30 0Q-26-10-10-11L40-13Q52-13 52-6Q52 1 40 1z" fill="${lg([[0, '#cfc2a8'], [0.6, '#a89878'], [1, '#6a5a44']])}"/>`, 'wood', 'grit')}<ellipse cx="46" cy="-6" rx="5" ry="6.5" fill="#8a7a5e"/><ellipse cx="46" cy="-6" rx="3" ry="4" fill="none" stroke="#6a5a44" stroke-width=".6"/><path d="M-6-9l-10-14M24-11l6-12" stroke="#a89a82" stroke-width="2.4" stroke-linecap="round"/></g>`;
// a cardboard parcel seen a little from the left: front, side, top, brown tape and a plain white label
function parcel(x, y, w = 70, h = 44, d = 16) {
  const dx = -d * 0.7, dy = -d * 0.5;
  return shadow(x + w / 2 - 10, y, w / 2 + 10, 4, 0.45)
    + f(`<path d="M${x} ${y}V${y - h}l${dx} ${dy}V${y + dy}z" fill="#9a7444"/><rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${lg([[0, '#c49a62'], [1, '#b0864e']], 0, 0, 1, 0)}"/><path d="M${x} ${y - h}l${dx} ${dy}h${w}l${-dx} ${-dy}z" fill="#d4ae78"/>`, 'grit', 'mt')
    + `<path d="M${x + w / 2} ${y - h}v${h * 0.4}M${x + w / 2} ${y - h}l${dx} ${dy}" stroke="#8a6a3a" stroke-width="6" opacity=".55"/>`
    + `<path d="M${x + w / 2} ${y - h}v${h * 0.4}" stroke="#c9a46a" stroke-width="5" opacity=".6"/>`
    + `<rect x="${x + w * 0.58}" y="${y - h * 0.5}" width="${w * 0.32}" height="${h * 0.36}" fill="#f6f4ee"/>${[0, 1, 2].map((i) => `<rect x="${x + w * 0.62}" y="${n1(y - h * 0.44 + i * 4)}" width="${n1(w * (0.22 - i * 0.04))}" height="1.3" fill="#3a3a3a" opacity=".6"/>`).join('')}`;
}
// a painted community wall with a plain mural: sea, sun, hills and palms in flat colours, worn by sun and rain
function muralWall(x0, x1, y, h) {
  const top = y - h;
  let m = `<rect x="${x0}" y="${top}" width="${x1 - x0}" height="${h}" fill="#e8dcc0"/>`
    + `<rect x="${x0 + 20}" y="${top + 8}" width="${x1 - x0 - 40}" height="${h - 16}" fill="${lg([[0, '#8ec4dc'], [1, '#d8ecf0']])}"/>`
    + `<circle cx="${x0 + 120}" cy="${top + 22}" r="11" fill="#f2c040"/>`
    + `<path d="M${x0 + 20} ${y - 22}Q${x0 + 90} ${top + 20} ${x0 + 170} ${y - 24}T${x1 - 20} ${y - 22}V${y - 8}H${x0 + 20}z" fill="#5a9a4a"/>`
    + `<path d="M${x0 + 20} ${y - 14}H${x1 - 20}V${y - 8}H${x0 + 20}z" fill="#2a7aa8"/>`;
  for (const px of [x0 + 60, x0 + 230, x1 - 70]) m += `<path d="M${px} ${y - 14}q2-14 0-26" stroke="#6a4a2a" stroke-width="2" fill="none"/>${[-1, 1].map((sd) => `<path d="M${px} ${y - 40}q${sd * 8}-4 ${sd * 12} 4M${px} ${y - 40}q${sd * 6}-8 ${sd * 6} -10" stroke="#2f6a2a" stroke-width="2" fill="none"/>`).join('')}`;
  return f(m, 'mt', 'stain', 'peel', 'grit') + `<rect x="${x0}" y="${top - 3}" width="${x1 - x0}" height="4" fill="#d6ccb4"/>` + shadow((x0 + x1) / 2, y, (x1 - x0) / 2, 3, 0.35);
}
// a coast-guard beacon: a white lattice post with a light burning at the top
const beacon = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-34" r="40" fill="${rg([[0, '#fff1c0', 0.7], [0.15, '#ffd890', 0.35], [1, '#ffd890', 0]])}"/><path d="M-5 0L-2-30H2L5 0zM-4-8h8M-3-18h6" stroke="#eae6dc" stroke-width="1.2" fill="none"/><rect x="-3" y="-36" width="6" height="6" fill="#fff8d8"/><path d="M-4-36h8l-4-3z" fill="#c8281a"/></g>`;
// a galvanised swing set, its paint long gone: A-frame legs, a top beam, chains and rubber seats
function swingSet(x, y, s = 1) {
  const steel = '#8e969a';
  let g = shadow(0, 0, 60, 4, 0.35) + `<path d="M-58 0L-46-70L-34 0M58 0L46-70L34 0" stroke="${steel}" stroke-width="3.4" fill="none" stroke-linejoin="round"/><path d="M-58 0L-46-70L-34 0M58 0L46-70L34 0" stroke="#3a3e40" stroke-width="3.4" fill="none" opacity=".25" stroke-dasharray="1 9"/>`
    + `<rect x="-50" y="-73" width="100" height="5" fill="${vgrad(steel, 0.25, -0.25)}"/>`;
  for (const [sx, dy] of [[-20, 0], [18, 3]]) g += `<path d="M${sx - 8} -68v${54 + dy}M${sx + 8} -68v${54 + dy}" stroke="#4a4e50" stroke-width=".9" stroke-dasharray="1.6 .8"/><path d="M${sx - 10} ${-14 + dy}q10 5 20 0v3q-10 5-20 0z" fill="#1e2022"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${f(g, 'rust')}</g>`;
}
// a steel slide: a ladder of round rungs, a stainless chute with raised sides
function steelSlide(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(10, 0, 50, 4, 0.35)}<path d="M-36 0V-62M-26 0V-62" stroke="#7a8286" stroke-width="2.6"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M-36 ${-8 - i * 10}h10" stroke="#8e969a" stroke-width="2"/>`).join('')}`
    + `<path d="M-30-62h10" stroke="#7a8286" stroke-width="3"/><path d="M-26-60Q8-52 30-8Q36 0 48 0" stroke="${'#c9ced2'}" stroke-width="8" fill="none"/><path d="M-26-64Q8-56 30-12Q36-4 48-4" stroke="#e6eaec" stroke-width="2" fill="none"/><path d="M-26-56Q8-48 30-4Q36 3 48 3" stroke="#6a7276" stroke-width="1.4" fill="none"/><path d="M40 0v-4" stroke="#7a8286" stroke-width="2"/></g>`;
}
// a red reflective warning triangle on the road
const warnTriangle = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 10, 1.6, 0.4)}<path d="M-9 0L0-16L9 0z" fill="none" stroke="#d8241a" stroke-width="2.6" stroke-linejoin="round"/><path d="M-9 0h18" stroke="#3a3a3a" stroke-width="1"/></g>`;
// bundles of banknotes held by a paper band, stacked
function bundles(x, y, n = 3, c = '#6a8a6a') {
  let s = shadow(x + 20, y, 30, 3, 0.45);
  for (let i = 0; i < n; i++) {
    const yy = y - i * 9;
    s += `<path d="M${x} ${yy - 8}h46l8-8h-46z" fill="${shade(c, 0.25)}"/><rect x="${x}" y="${yy - 8}" width="46" height="8" fill="${lg([[0, shade(c, 0.1)], [1, shade(c, -0.2)]])}"/>`
      + Array.from({ length: 6 }, (_, j) => `<path d="M${x} ${n1(yy - 1 - j * 1.2)}h46" stroke="#f2efe2" stroke-width=".4" opacity=".6"/>`).join('')
      + `<rect x="${x + 18}" y="${yy - 8}" width="9" height="8" fill="#f2ecd8"/><path d="M${x + 18} ${yy - 8}l8-8h9l-8 8z" fill="#e2dcc6"/>`;
  }
  return s;
}
// a row of electricity meters on a board, round glass faces, cables dropping from above
function meters(x, y, n = 3) {
  let s = `<rect x="${x - 4}" y="${y - 4}" width="${n * 22 + 6}" height="34" fill="${vgrad('#7a6a52', 0.1, -0.2)}"/>`;
  for (let i = 0; i < n; i++) { const cx = x + 9 + i * 22; s += `<path d="M${cx} ${y - 4}V${y - 40 - i * 6}" stroke="#141414" stroke-width="1"/><rect x="${cx - 8}" y="${y}" width="16" height="24" rx="2" fill="${cyl('#c9ced2', 0.3)}"/><circle cx="${cx}" cy="${y + 9}" r="6" fill="${rg([[0, '#f2f6f8'], [1, '#a8b4bc']], 0.6, 0.4)}"/><rect x="${cx - 4}" y="${y + 6}" width="8" height="3" fill="#2a2a2a"/><rect x="${cx - 3}" y="${y + 18}" width="6" height="3" fill="#3a3a3a"/>`; }
  return s;
}
// a mortarboard (birrete) left on a bench: the square board seen a little from above, the tassel hanging
const birrete = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 16, 2.4, 0.4)}<path d="M-10 0V-7Q0-10 10-7V0Q0 2-10 0z" fill="${vgrad('#1a1c22', 0.15)}"/><path d="M-20-8L0-14L20-8L0-2z" fill="${lg([[0, '#2a2c34'], [1, '#121418']], 0, 0, 1, 1)}"/><circle cx="0" cy="-8" r="1.2" fill="#c9a040"/><path d="M0-8Q12-6 14 2" stroke="#d9b040" stroke-width="1" fill="none"/><path d="M13 2l-1 6h3z" fill="#d9b040"/></g>`;
// a beach umbrella of woven palm (a palapa) or cloth, and a lounger
const palapa = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-14, 0, 30, 3, 0.35)}<rect x="-1.6" y="-56" width="3.2" height="56" fill="${cyl('#8a6a42')}"/>${f(`<path d="M-36-44Q0-70 36-44Q20-46 0-48Q-20-46-36-44z" fill="${lg([[0, '#c9a868'], [1, '#8a6a3a']], 0, 0, 1, 1)}"/>`, 'woodv', 'grit')}<path d="M-36-44q4 4 6 0q4 5 7 0q4 4 7 0q4 5 6 0q4 4 7 0q4 5 6 0q4 4 7 0q4 5 6 0q4 4 7 0q4 5 6 0" stroke="#a8864a" stroke-width="1" fill="none"/></g>`;
const lounger = (x, y, s = 1, c = '#f2f2ea') => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 30, 2.6, 0.35)}<path d="M-26 0v-6M18 0v-6M-26-6H14L28-22" stroke="#8a8e92" stroke-width="1.6" fill="none"/><path d="M-26-11H13L27-29l4 3-15 18H-26z" fill="${vgrad(c, 0.15, -0.2)}"/><path d="M-26-8H16" stroke="#e8eaea" stroke-width="1.6"/><path d="M-22-6v-2M-14-6v-2M-6-6v-2M2-6v-2M10-6v-2" stroke="${shade(c, -0.25)}" stroke-width=".6"/></g>`;
// a complaints box on a stand, a slot in its lid
const buzon = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-4, 0, 16, 3, 0.4)}<rect x="-2" y="-70" width="4" height="70" fill="${cyl('#3a3e42')}"/><ellipse cx="0" cy="-1" rx="12" ry="3" fill="${cyl('#3a3e42')}"/>${f(`<rect x="-20" y="-108" width="40" height="40" fill="${lg([[0, '#2a4a6a'], [1, '#1a2e44']], 0, 0, 1, 0)}"/>`, 'grit')}<path d="M-20-108l-6-4h40l6 4z" fill="#3a5a7a"/><path d="M-26-112V-72L-20-68V-108z" fill="#14243a"/><rect x="-8" y="-104" width="16" height="2.4" fill="#0a0e14"/><rect x="-15" y="-94" width="30" height="10" fill="#f2f0e8"/><text x="0" y="-86.6" font-family="DejaVu Sans, Arial" font-size="5.6" font-weight="700" fill="#1f3a5a" text-anchor="middle">QUEJAS</text></g>`;
// an ambulance van, white with an orange band and a light bar, facing right
function ambulance(x, y, s = 1) {
  const wheel = (wx) => `<circle cx="${wx}" cy="-9" r="9" fill="${rg([[0, '#3a3a3a'], [0.7, '#1a1a1a'], [1, '#0a0a0a']])}"/><circle cx="${wx}" cy="-9" r="4.6" fill="${rg([[0, '#e6e6e6'], [1, '#8a8e92']], 0.6, 0.4)}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 66, 5, 0.5)}<path d="M-62-10V-60Q-62-64-58-64H30Q36-64 40-56L52-36Q60-34 62-28V-10z" fill="${lg([[0, '#ffffff'], [0.5, '#eef0f0'], [1, '#b8bec2']])}"/>`
    + `<path d="M34-58H38L50-38H34z" fill="${lg([[0, '#9ab8c8'], [1, '#1a2530']], 0, 0, 1, 1)}"/><rect x="-62" y="-34" width="124" height="7" fill="#e8742a"/><rect x="-62" y="-26" width="124" height="2" fill="#1f3a7a"/>`
    + `<rect x="-20" y="-70" width="30" height="6" rx="2" fill="#c8281a"/><rect x="-6" y="-70" width="6" height="6" fill="#2a5ab8"/><path d="M8-58v30M-30-58v30" stroke="#9aa0a4" stroke-width=".6"/><rect x="58" y="-24" width="5" height="4" rx="1" fill="#fff4d0"/>`
    + `<text x="-18" y="-42" font-family="DejaVu Sans, Arial" font-size="8" font-weight="700" fill="#c8281a" text-anchor="middle">AMBULANCIA</text>${wheel(-38)}${wheel(40)}</g>`;
}
// a health-insurance card: plain, a green band, a chip and typed lines, no face and no seal
const insCard = (x, y, rot = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="2" y="3" width="56" height="34" rx="3" fill="#000" opacity=".3" filter="url(#b2)"/><rect width="56" height="34" rx="3" fill="${lg([[0, '#f6f4ee'], [1, '#dce8e0']], 0, 0, 1, 1)}"/><rect width="56" height="8" rx="2" fill="#2a7a4a"/><rect x="6" y="13" width="10" height="8" rx="1.4" fill="${lg([[0, '#e8d08a'], [1, '#b8963a']], 0, 0, 1, 1)}"/>${[13, 18, 23, 28].map((yy, i) => `<rect x="21" y="${yy}" width="${[28, 22, 26, 16][i]}" height="1.8" fill="#4a5460" opacity=".6"/>`).join('')}</g>`;
// a bottle and a jar with plain labels in their own colour
const bottle = (x, y, h = 40, c = '#3a6a8a', lab = '#f2ece0') => `<g transform="translate(${x} ${y})">${shadow(-2, 0, 9, 2, 0.4)}<path d="M-8 0V${-h * 0.62}Q-8 ${-h * 0.74} -3 ${-h * 0.8}V${-h}h6V${-h * 0.8}Q8 ${-h * 0.74} 8 ${-h * 0.62}V0z" fill="${cyl(c, 0.45)}"/><rect x="-3.6" y="${-h - 4}" width="7.2" height="5" fill="${cyl('#2a2a2a')}"/><rect x="-8" y="${-h * 0.5}" width="16" height="${h * 0.3}" fill="${cyl(lab, 0.2)}"/><rect x="-5" y="${-h * 0.42}" width="10" height="1.6" fill="${shade(c, -0.2)}"/><rect x="-4" y="${-h * 0.33}" width="8" height="1" fill="#5a5a5a" opacity=".6"/></g>`;
const jar = (x, y, w = 22, h = 26, c = '#c98a3a', lid = '#b8281a') => `<g transform="translate(${x} ${y})">${shadow(-2, 0, w / 2 + 3, 2, 0.4)}<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="3" fill="${cyl(c, 0.4)}"/><rect x="${-w / 2 - 1}" y="${-h - 6}" width="${w + 2}" height="7" rx="1.5" fill="${cyl(lid, 0.4)}"/><rect x="${-w / 2}" y="${-h * 0.72}" width="${w}" height="${h * 0.44}" fill="${cyl('#f4efe2', 0.2)}"/><rect x="${-w / 2 + 3}" y="${-h * 0.62}" width="${w - 6}" height="2" fill="${shade(lid, -0.1)}"/><rect x="${-w / 2 + 4}" y="${-h * 0.5}" width="${w - 8}" height="1.2" fill="#5a5a5a" opacity=".6"/></g>`;
// a chain-link fence, a court's painted lines
function chainLink(x0, x1, y, h) {
  let s = '';
  for (let x = x0 - h; x < x1; x += 5) s += `<path d="M${x} ${y}l${h} ${-h}M${x + h} ${y}l${-h} ${-h}" stroke="#9aa0a4" stroke-width=".45" opacity=".7"/>`;
  s = `<g clip-path="${k.clip(`<rect x="${x0}" y="${y - h}" width="${x1 - x0}" height="${h}"/>`)}">${s}</g>`;
  for (let x = x0; x <= x1; x += 80) s += `<rect x="${x - 1.4}" y="${y - h - 2}" width="2.8" height="${h + 2}" fill="${cyl('#8a9296')}"/>`;
  return s + `<path d="M${x0} ${y - h}H${x1}" stroke="#8a9296" stroke-width="2"/>`;
}
// a river rock, a fern
const rock = (x, y, w = 40, h = 20, c = '#8a8478') => `${shadow(x - 4, y, w * 0.6, 3, 0.45)}${f(`<path d="M${x - w / 2} ${y}Q${x - w / 2 - 2} ${y - h * 0.7} ${x - w * 0.2} ${y - h}Q${x + w * 0.2} ${y - h * 1.08} ${x + w / 2} ${y - h * 0.5}Q${x + w / 2 + 2} ${y} ${x + w * 0.4} ${y}z" fill="${lg([[0, shade(c, -0.3)], [0.6, c], [1, shade(c, 0.25)]], 0, 0, 1, 0)}"/>`, 'mt', 'grit')}<path d="M${x - w * 0.1} ${y - h * 0.96}Q${x + w * 0.25} ${y - h} ${x + w * 0.42} ${y - h * 0.55}" stroke="#fff" stroke-width="1.2" fill="none" opacity=".3"/>`;
function fern(x, y, s = 1) {
  let g = '';
  for (const [ex, ey] of [[-30, -8], [-22, -26], [-6, -34], [12, -32], [28, -20], [34, -4]]) g += k.frond(ex * 0.3, ey * 0.6, ex, ey, { n: 12, len: 5, droop: 0.3, w: 0.8, pal: ['#3e6a22', '#4f8a2a', '#2f5a1c', '#6a9a3a'] });
  return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 20, 2, 0.3)}${g}</g>`;
}
// a music stand with a sheet of music on it
const musicStand = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 16, 2.4, 0.4)}<path d="M0 0V-62M-12 0L0-14L12 0" stroke="#2a2a2a" stroke-width="1.6" fill="none"/><path d="M-22-62h44l-3 30h-38z" fill="#2a2a2a"/>${f(`<rect x="-19" y="-88" width="36" height="46" fill="#f8f4e8" transform="rotate(-3)"/>`, 'paper')}<g transform="rotate(-3)">${[0, 1, 2, 3, 4].map((i) => `<g transform="translate(0 ${-82 + i * 8})">${[0, 1, 2, 3, 4].map((j) => `<path d="M-16 ${j * 1.1}h30" stroke="#5a5a5a" stroke-width=".25"/>`).join('')}${[0, 1, 2, 3].map((j) => `<circle cx="${-11 + j * 7 + R(-1, 1)}" cy="${n1(R(0, 4.4))}" r=".9" fill="#1a1a1a"/>`).join('')}</g>`).join('')}</g></g>`;
// a walking cane, a straw hat hanging on a nail
const cane = (x, y, len = 70, rot = 12) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0V${-len}q0-8 8-8t7 8" stroke="${'#6a4426'}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-.8 0V${-len}" stroke="#a87a4a" stroke-width=".8"/></g>`;
const sombrero = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-2" r="1.2" fill="#3a3a3a"/><path d="M-2 0q-6 4-10 18" stroke="#000" stroke-width="2" opacity=".15" filter="url(#b2)"/>${f(`<ellipse cx="0" cy="12" rx="22" ry="20" fill="${lg([[0, '#e8d49a'], [1, '#b8984e']], 0, 0, 1, 1)}"/><ellipse cx="1" cy="12" rx="11" ry="10" fill="${rg([[0, '#e2cc8a'], [1, '#a88a44']])}"/>`, 'grit', 'woodv')}<ellipse cx="1" cy="12" rx="11" ry="10" fill="none" stroke="#6a2a1a" stroke-width="2"/></g>`;
// a school desk (pupitre): a slanted wooden top on a steel frame, the seat attached; seen from the front
const pupitre = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 22, 3, 0.35)}<path d="M-16 0V-30M16 0V-30M-16-12H16" stroke="#4a5054" stroke-width="2"/>${f(`<path d="M-20-30L-17-36H17L20-30z" fill="${lg([[0, '#b8864e'], [1, '#d9a868']])}"/><rect x="-20" y="-30" width="40" height="3" fill="#8a5a2e"/>`, 'wood')}<rect x="-14" y="-22" width="28" height="7" fill="#3a3e42" opacity=".55"/></g>`;
const chairSeat = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 0V-16M12 0V-16" stroke="#4a5054" stroke-width="2"/>${f(`<rect x="-14" y="-18" width="28" height="3" fill="${vgrad('#b8864e')}"/><rect x="-13" y="-34" width="26" height="10" rx="1" fill="${vgrad('#c9945a')}"/>`, 'wood')}<path d="M-10-24v6M10-24v6" stroke="#4a5054" stroke-width="2"/></g>`;
// a terrestrial globe on its stand
const globe = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 14, 2.4, 0.4)}<ellipse cx="0" cy="-2" rx="9" ry="2.6" fill="${cyl('#5a3a22')}"/><path d="M0-3V-8" stroke="#8a6a3a" stroke-width="2"/><circle cx="0" cy="-26" r="17" fill="${ball('#3a7aa8')}"/><path d="M-10-34q6-4 10 2t8 4q2 6-4 8t-6-4q-6 2-8-4zM2-18q6-2 8 4l-4 6q-4-4-4-10z" fill="#7a9a4a" opacity=".9"/><path d="M-14-40A20 20 0 0 1 14-10" stroke="#c9a040" stroke-width="1.6" fill="none"/></g>`;
// a queue belt between two stanchion tops
const belt = (x1, x2, y, c = '#1f3a7a') => `<path d="M${x1} ${y}Q${(x1 + x2) / 2} ${y + 5} ${x2} ${y}" stroke="${c}" stroke-width="2.4" fill="none"/>`;
// a playground football, a leather ball
const footBall = (x, y, r = 7) => `${shadow(x - 3, y + r, r + 2, 1.8, 0.4)}<circle cx="${x}" cy="${y}" r="${r}" fill="${ball('#efece4')}"/><path d="M${x - 2} ${y - 3}l3 -1 2 2-1 3h-3z" fill="#2a2a2a" opacity=".8"/><path d="M${x - r * 0.8} ${y + 1}l2 2M${x + r * 0.7} ${y - 2}l-2 1M${x - 1} ${y + r * 0.8}l1-2" stroke="#2a2a2a" stroke-width="1.2" opacity=".6"/>`;

// a barrio mural painted across a whole block wall: sunset, sea, hills, palms, hibiscus and a band of bright triangles; no people, no words
function barrioMural(x0, x1, top, y) {
  const w = x1 - x0, h = y - top;
  let m = `<rect x="${x0}" y="${top}" width="${w}" height="${h}" fill="${lg([[0, '#f4a04a'], [0.4, '#f2c86a'], [0.62, '#f8e0a0']])}"/>`;
  m += `<circle cx="${x0 + w * 0.56}" cy="${top + h * 0.5}" r="${h * 0.26}" fill="#ffd23a"/>` + Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2, r0 = h * 0.3, r1 = h * 0.42, cx = x0 + w * 0.56, cy = top + h * 0.5; return `<path d="M${n1(cx + Math.cos(a) * r0)} ${n1(cy + Math.sin(a) * r0)}L${n1(cx + Math.cos(a + 0.08) * r1)} ${n1(cy + Math.sin(a + 0.08) * r1)}L${n1(cx + Math.cos(a - 0.08) * r1)} ${n1(cy + Math.sin(a - 0.08) * r1)}z" fill="#ffb02a"/>`; }).join('');
  m += `<path d="M${x0} ${y - h * 0.36}Q${x0 + w * 0.2} ${top + h * 0.3} ${x0 + w * 0.42} ${y - h * 0.4}T${x0 + w * 0.8} ${y - h * 0.42}T${x1} ${y - h * 0.38}V${y}H${x0}z" fill="#4a9a4a"/>`;
  m += `<path d="M${x0} ${y - h * 0.3}Q${x0 + w * 0.3} ${y - h * 0.5} ${x0 + w * 0.6} ${y - h * 0.32}T${x1} ${y - h * 0.34}V${y}H${x0}z" fill="#2f7a3a"/>`;
  for (let i = 0; i < 4; i++) m += `<path d="M${x0} ${n1(y - h * (0.22 - i * 0.055))}${Array.from({ length: 12 }, (_, j) => `q${n1(w / 24)} ${j % 2 ? 5 : -5} ${n1(w / 12)} 0`).join('')}V${y}H${x0}z" fill="${['#2a8ac0', '#1f6aa8', '#3aa8d0', '#185a90'][i]}"/>`;
  const palm = (px, ph, sd) => `<path d="M${px} ${y - h * 0.2}q${sd * 8} ${-ph * 0.5} ${sd * 4} ${-ph}" stroke="#6a3a1a" stroke-width="5" fill="none"/>` + [-150, -110, -70, -30, 10, 40].map((a) => { const r = (a * Math.PI) / 180, ex = px + sd * 4 + Math.cos(r) * 34, ey = y - h * 0.2 - ph + Math.sin(r) * 26 + 10; return `<path d="M${px + sd * 4} ${y - h * 0.2 - ph}Q${n1((px + ex) / 2)} ${n1(ey - 18)} ${n1(ex)} ${n1(ey)}" stroke="#1f6a2a" stroke-width="6" fill="none" stroke-linecap="round"/>`; }).join('');
  m += palm(x0 + w * 0.2, h * 0.5, 1) + palm(x0 + w * 0.84, h * 0.44, -1);
  const hib = (cx, cy, r, c) => Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2 - 1.2; return `<ellipse cx="${n1(cx + Math.cos(a) * r * 0.6)}" cy="${n1(cy + Math.sin(a) * r * 0.6)}" rx="${n1(r * 0.62)}" ry="${n1(r * 0.42)}" transform="rotate(${n1((a * 180) / Math.PI)} ${n1(cx + Math.cos(a) * r * 0.6)} ${n1(cy + Math.sin(a) * r * 0.6)})" fill="${c}"/>`; }).join('') + `<circle cx="${cx}" cy="${cy}" r="${n1(r * 0.25)}" fill="#f8e060"/>`;
  m += hib(x0 + w * 0.06, y - h * 0.16, 16, '#d8243a') + hib(x0 + w * 0.36, y - h * 0.12, 12, '#e8508a') + hib(x0 + w * 0.68, y - h * 0.14, 14, '#d8243a');
  m += Array.from({ length: Math.ceil(w / 20) }, (_, i) => `<path d="M${x0 + i * 20} ${top}l10 14l10-14z" fill="${['#c8141e', '#1f3a7a', '#2a9a5a', '#f0c020', '#e8742a', '#8a3a9a'][i % 6]}"/>`).join('');
  m += Array.from({ length: 10 }, () => { const dx = R(x0, x1); return `<path d="M${n1(dx)} ${top + 14}v${n1(R(4, 12))}" stroke="${k.pick(['#c8141e', '#1f3a7a', '#f0c020'])}" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>`; }).join('');
  return f(m, 'mt', 'stain', 'peel', 'grit') + `<rect x="${x0}" y="${top - 5}" width="${w}" height="6" fill="#d6ccb4"/><rect x="${x0}" y="${y - 6}" width="${w}" height="6" fill="#9a9282"/>`;
}

// the pharmacy's back shelves: white bays, rows of tidy white medicine boxes with a coloured band, a few amber bottles
function pharmShelves(x, y, w, h, rows = 5, bays = 3) {
  const top = y - h, rh = h / rows;
  let s = `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${vgrad('#f4f6f4', 0.02, -0.12)}"/>`;
  for (let r = 0; r < rows; r++) {
    const by = top + (r + 1) * rh - 4;
    s += `<rect x="${x}" y="${top + r * rh}" width="${w}" height="${rh}" fill="${lg([[0, '#000', 0.12], [1, '#000', 0]])}"/>`;
    for (let bx = x + 3; bx < x + w - 10;) {
      if (k.rnd() < 0.12) { const bw = R(7, 9), bh = rh * R(0.45, 0.6); s += `<rect x="${n1(bx)}" y="${n1(by - bh)}" width="${n1(bw)}" height="${n1(bh)}" rx="2" fill="${cyl('#a8601a', 0.4)}"/><rect x="${n1(bx)}" y="${n1(by - bh - 2.4)}" width="${n1(bw)}" height="2.6" fill="#f2f2ec"/><rect x="${n1(bx + 1)}" y="${n1(by - bh * 0.6)}" width="${n1(bw - 2)}" height="${n1(bh * 0.3)}" fill="#f6f2e6"/>`; bx += bw + 1.2; continue; }
      const bw = R(9, 15), bh = rh * R(0.5, 0.72), c = k.pick(['#f6f6f2', '#eaf0f4', '#e4f0e8', '#f4eee2', '#eeeef2']), band = k.pick(['#3a8ac0', '#2a9a6a', '#c8504a', '#7a6ab0', '#e0a030', '#3a8ac0', '#2a9a6a']);
      s += `<rect x="${n1(bx)}" y="${n1(by - bh)}" width="${n1(bw)}" height="${n1(bh)}" fill="${lg([[0, shade(c, -0.1)], [0.3, c], [1, shade(c, -0.04)]], 0, 0, 1, 0)}"/><rect x="${n1(bx)}" y="${n1(by - bh * 0.62)}" width="${n1(bw)}" height="${n1(bh * 0.2)}" fill="${band}" opacity=".85"/><rect x="${n1(bx)}" y="${n1(by - bh)}" width=".8" height="${n1(bh)}" fill="#000" opacity=".12"/>`;
      bx += bw + 0.6;
    }
    s += `<rect x="${x}" y="${by}" width="${w}" height="4" fill="${vgrad('#e8ece8', 0.1, -0.2)}"/><rect x="${x}" y="${by + 4}" width="${w}" height="3" fill="#000" opacity=".1"/>`;
  }
  for (let i = 0; i <= bays; i++) s += `<rect x="${n1(x + (i * (w - 6)) / bays)}" y="${top}" width="6" height="${h}" fill="${vgrad('#f2f4f2', 0.05, -0.15)}"/>`;
  return shadow(x + w / 2, y, w / 2 + 6, 4, 0.3) + s + `<rect x="${x - 4}" y="${top - 8}" width="${w + 8}" height="8" fill="${vgrad('#f4f6f4', 0.05, -0.2)}"/>`;
}
// the green pharmacy cross, lit
const greenCross = (x, y, r = 14) => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="${rg([[0, '#8af0a8', 0.45], [1, '#8af0a8', 0]])}"/><path d="M${x - r / 3} ${y - r}h${n1((r * 2) / 3)}v${n1((r * 2) / 3)}h${n1((r * 2) / 3)}v${n1((r * 2) / 3)}h${n1((-r * 2) / 3)}v${n1((r * 2) / 3)}h${n1((-r * 2) / 3)}v${n1((-r * 2) / 3)}h${n1((-r * 2) / 3)}v${n1((-r * 2) / 3)}h${n1((r * 2) / 3)}z" fill="${lg([[0, '#4ad07a'], [1, '#1f9a4a']])}" stroke="#1a7a3a" stroke-width="1.2"/>`;

module.exports = {
  // Acceso a la Información Pública: the archive counter behind glass, an open folder of public records and a request form
  'ley-200-04-acceso-a-la-informacion': ['indoor', () => k.room({ wall: '#ddd5c2', floor: 'granito', floorY: 250 })
    + `<rect x="60" y="46" width="360" height="128" fill="${lg([[0, '#8a8478'], [1, '#a8a294']], 0, 0, 1, 0)}"/>`
    + [0, 1, 2].map((r) => `<rect x="70" y="${78 + r * 34}" width="340" height="3" fill="#6a6e70"/>` + Array.from({ length: 9 }, (_, i) => k.archiveBox(78 + i * 37, 78 + r * 34, 30, 24, (i + r) % 3 !== 1)).join('')).join('')
    + [70, 186, 302, 406].map((x) => `<rect x="${x}" y="50" width="4" height="124" fill="#5a5e62"/>`).join('')
    + `<rect x="60" y="46" width="360" height="128" fill="#d9d2c0" opacity=".28" filter="url(#b05)"/>`
    + glazing(60, 46, 360, 128, 3) + `<ellipse cx="240" cy="150" rx="18" ry="6" fill="#2a3a44" opacity=".25"/><rect x="200" y="166" width="80" height="8" fill="#5a6066" opacity=".5"/>`
    + k.signBoard(170, 22, 140, 16, 'INFORMACIÓN PÚBLICA', { posts: false, size: 9, bg: '#f2efe6', fg: '#1f3a5a' })
    + counter(30, 196, 420, { depth: 22, top: '#d8d0c0', front: '#7a5a3e' })
    + folderOpen(110, 192, 130, 26) + k.paper(280, 168, 44, 26, 4, { lines: 4, title: true }) + k.pen(300, 184, 28, -24, '#1f3a7a')
    + k.stampTool(350, 190, 0.8) + k.owl(408, 192, 0.46, true)],

  // Áreas Protegidas: a salt lagoon of the south-west at golden hour, mangroves, flamingos and dry cactus hills
  'ley-202-04-areas-protegidas': ['golden', () => k.sky() + k.cloud(120, 62, 130, 22) + k.cloud(300, 40, 80, 16, 0.8)
    + k.range({ base: 172, peaks: [[90, 46, 90], [330, 62, 110]], amp: 8, col: '#a88866', haze: 0.45 })
    + k.range({ base: 190, peaks: [[220, 22, 150]], amp: 5, col: '#8c7050', trees: 160, treeCol: '#4e5a30', haze: 0.2 })
    + f(`<rect y="190" width="480" height="70" fill="${lg([[0, '#a6c4b6'], [0.4, '#6ea2a0'], [1, '#3f7a7a']])}"/>`, 'water')
    + `<ellipse cx="400" cy="196" rx="90" ry="6" fill="#ffe2a8" opacity=".5" filter="url(#b3)"/>`
    + [[150, 236, 0.85, false], [178, 232, 0.8, true], [206, 238, 0.9, false], [246, 230, 0.72, false], [270, 234, 0.8, true], [312, 228, 0.66, false], [118, 230, 0.7, true]]
      .map(([x, y, s, fl]) => reflect(y, k.flamingo(x, y, s, fl)) + k.flamingo(x, y, s, fl) + `<ellipse cx="${x + 2}" cy="${y}" rx="${7 * s}" ry="1" fill="#fff" opacity=".35"/>`).join('')
    + reflect(246, mangrove(410, 246, 1.1) + mangrove(460, 242, 0.9), 0.3) + mangrove(410, 246, 1.1) + mangrove(460, 242, 0.9) + mangrove(372, 240, 0.7)
    + f(`<path d="M0 252Q120 246 240 256T480 262V300H0z" fill="${lg([[0, '#e2d4b2'], [1, '#b8a27a']])}"/>`, 'mt', 'grit')
    + `<path d="M0 252Q120 246 240 256T480 262" stroke="#f4ecd8" stroke-width="1.6" fill="none" opacity=".7"/>`
    + cactus(40, 272, 54) + cactus(96, 262, 34, 0.8) + k.blades(258, 300, 40, ['#8a7a4a', '#6a6a3a', '#a8945a'], 6)
    + driftwood(150, 284, 1.2) + k.owl(174, 270, 0.46, true)],

  // Defensa Pública: a plain interview room, two chairs facing across a table, the case file, a barred window
  'ley-277-04-defensa-publica': ['indoor', () => zoom(1.3, 240, 180, k.room({ wall: '#cdd0c4', floor: 'tile', floorCol: '#a9a597', wainscot: '#8a9488' })
    + k.wallWindow(320, 52, 96, 66, k.sky() + k.cloud(370, 76, 50, 12) + k.building({ x: 350, y: 124, w: 60, h: 34, paint: '#d8c8a8', side: 6, win: 'bars' }), '#d9d6cc', null)
    + k.barsOver(320, 52, 96, 66, 7) + k.shaft(320, 120, 96, 170, 0.14)
    + k.clock(120, 70, 13, [10, 20])
    + chair(104, 292, 1.25) + mirror(376, chair(376, 292, 1.25))
    + k.table(128, 226, 224, { depth: 34, col: '#6a5a48' })
    + k.expediente(160, 206, 84, 16, -4, '#cdb27a') + k.paper(262, 194, 44, 24, 6, { lines: 5, title: false }) + k.pen(272, 214, 28, -10)
    + `<path d="M318 220l2-18h11l2 18z" fill="#dfeaf0" opacity=".55"/><path d="M320 209h11l1 11h-13z" fill="#9ac0d0" opacity=".5"/>`)
    + k.owl(372, 234, 0.46, true)],

  // Migración: the passport-control hall of the airport, booths and queue belts, a plane waiting outside the glass
  'ley-285-04-migracion': ['indoor', () => k.sky() + k.cloud(100, 56, 110, 20) + k.cloud(340, 44, 70, 14)
    + k.range({ base: 150, peaks: [[120, 12, 120], [380, 16, 140]], amp: 4, col: '#8aa0a8', haze: 0.6 })
    + f(`<rect y="146" width="480" height="30" fill="${lg([[0, '#8a8e90'], [1, '#6a6e70']])}"/>`, 'grit') + `<path d="M0 160H480" stroke="#e8d070" stroke-width="1" opacity=".7"/>`
    + k.palma(30, 148, 0.28) + k.palma(56, 150, 0.24) + k.palma(452, 148, 0.3) + k.plane(260, 138, 1.7, 0)
    + glazing(0, 26, 480, 150, 6, 1, '#6e767c', 5)
    + `<rect width="480" height="26" fill="${lg([[0, '#2e3236'], [1, '#4a4e52']])}"/>${[60, 180, 300, 420].map((x) => `<rect x="${x - 30}" y="10" width="60" height="4" fill="#fffbe8" opacity=".9"/>`).join('')}`
    + f(`<rect y="174" width="480" height="126" fill="${lg([[0, '#b8b2a6'], [1, '#d6d0c4']])}"/>`, 'mt')
    + Array.from({ length: 9 }, (_, i) => `<path d="M${-200 + i * 110} 300L${100 + i * 40} 174" stroke="#000" stroke-width=".5" opacity=".15"/>`).join('')
    + [0, 80, 160, 240, 320, 400].map((x) => `<rect x="${x + 10}" y="178" width="58" height="40" fill="#ffffff" opacity=".12" filter="url(#b5)"/>`).join('')
    + `<path d="M230 26V36M250 26V36" stroke="#2a2a2a" stroke-width="1"/>` + k.signBoard(170, 36, 140, 16, 'CONTROL MIGRATORIO', { posts: false, size: 8.6, bg: '#1f3a5a', fg: '#f2f2ea' })
    + booth(110, 232, '1', 0.78) + booth(240, 232, '2', 0.78) + booth(370, 232, '3', 0.78)
    + `<path d="M20 246H460" stroke="#d9b020" stroke-width="2.4" opacity=".85"/>`
    + belt(50, 130, 236 + 0) + belt(130, 210, 236) + belt(210, 290, 236)
    + [50, 130, 210, 290].map((x) => k.stanchion(x, 270, 1)).join('') + [50, 130, 210, 290].slice(0, 3).map((x) => belt(x, x + 80, 235)).join('')
    + [90, 170, 250, 330].map((x) => k.stanchion(x, 296, 1.1)).join('') + [90, 170, 250].map((x) => belt(x, x + 80, 258)).join('')
    + k.suitcase(420, 292, 0.75, '#2a4a6a') + k.owl(258, 191, 0.45, true)],

  // Ley contra Ruidos: a colmado at night with its tower of loudspeakers out front, the sound rolling over the neighbours' windows
  'ley-287-04-ruidos': ['night', () => k.sky() + k.ground(252, 'concrete')
    + k.building({ x: 300, y: 252, w: 80, h: 64, paint: '#e0b0c0', roof: 'zinc', win: 'persiana', winCol: '#3a6a8a', nwin: 2 })
    + k.building({ x: 402, y: 250, w: 76, h: 72, paint: '#e8d28a', floors: 2, win: 'bars' })
    + k.building({ x: 24, y: 256, w: 176, h: 86, paint: '#4f9a7a', awning: '#a8281a', sign: 'COLMADO', door: 'glass', win: 'bars', tank: true })
    + k.pole(266, 254, 0.9)
    + `<rect width="480" height="300" fill="#0a1226" opacity=".55"/>`
    + k.litWindow(311, 200, 18, 30) + k.litWindow(351, 200, 18, 30) + k.litWindow(427, 192, 22, 17)
    + k.litWindow(100, 216, 24, 40) + `<ellipse cx="112" cy="266" rx="70" ry="12" fill="#ffd890" opacity=".35" filter="url(#b8)"/><rect x="24" y="205" width="176" height="6" fill="#fff6d8" opacity=".5" filter="url(#b3)"/>`
    + k.plasticChair(160, 274, 0.6) + k.plasticChair(184, 276, 0.6) + k.crate(40, 276, 44, 'naranja')
    + k.speaker(214, 280, 0.95) + k.speaker(246, 280, 0.95) + k.speaker(230, 227, 0.95)
    + k.soundWaves(244, 210, 5, '#ffe6a0') + k.soundWaves(262, 250, 5, '#ffe6a0')
    + `<path d="M0 238Q50 248 100 238" stroke="#141414" stroke-width=".8" fill="none"/>` + k.owl(456, 178, 0.42, true)],

  // Código de Niños, Niñas y Adolescentes: the barrio playground, swings and a slide, a ball, a flamboyán over the painted wall
  'ley-136-03-codigo-de-ninos-ninas-y-adolescentes': ['morning', () => k.sky() + zoom(1.3, 240, 250, k.cloud(120, 60, 110, 24) + k.cloud(360, 42, 80, 18) + k.cordillera(160)
    + k.flamboyan(400, 196, 1.05)
    + muralWall(0, 480, 214, 52) + k.ground(214, 'dirt')
    + k.blades(214, 230, 60) + k.blades(270, 300, 60)
    + steelSlide(120, 270, 1.15) + swingSet(338, 274, 1.15) + footBall(226, 282, 7))
    + k.owl(326, 175, 0.45)],

  // Trata de Personas: a quiet beach at dusk, a yola pulled up on the sand, the coast-guard light burning on the point
  'ley-137-03-trata-de-personas': ['dusk', () => k.sky() + zoom(1.35, 300, 250, k.cloud(110, 96, 170, 16, 0.75) + k.cloud(300, 120, 110, 12, 0.6)
    + k.sea(176)
    + f(`<path d="M330 184Q360 150 400 146Q440 140 480 150V236H330z" fill="${lg([[0, '#2a3a2e'], [1, '#1a241c']])}"/>`, 'mt')
    + `<path d="M330 184Q360 150 400 146Q440 140 480 150V236H330z" fill="#1a241c" opacity=".2"/>`
    + beacon(410, 147, 0.7)
    + `<path d="M0 230Q140 214 300 222T480 214V300H0z" fill="#c8a890" opacity=".5"/>`
    + f(`<path d="M0 236Q140 222 300 230T480 222V300H0z" fill="${lg([[0, '#b89a82'], [1, '#7a604c']])}"/>`, 'mt', 'grit')
    + `<path d="M0 236Q140 222 300 230T480 222" stroke="#f4e6e0" stroke-width="1.4" fill="none" opacity=".7"/>`
    + `<g transform="rotate(-4 200 266)">${k.yola(200, 266, 1.5, '#2e5a6a')}</g><path d="M140 250Q110 268 96 276" stroke="#6a5a48" stroke-width="1" fill="none"/>${k.stake(96, 280, 0.8)}`)
    + k.owl(330, 276, 0.46, true)],

  // Casas de Acogida: a calm house at evening behind its wall and gate, one warm window lit, the garden quiet
  'ley-88-03-casas-de-acogida': ['dusk', () => k.sky() + k.cloud(140, 70, 120, 16, 0.7) + k.cordillera(176)
    + k.mango(70, 236, 0.9, false) + k.palma(430, 236, 0.95)
    + k.building({ x: 150, y: 240, w: 180, h: 80, paint: '#e8d6b0', roof: 'tile', win: 'persiana', winCol: '#4a6a5a' })
    + `<rect width="480" height="300" fill="#2a1e3a" opacity=".25"/>` + k.litWindow(289, 176, 22, 30)
    + k.ground(258, 'grass') + k.verja(0, 480, 266, 30, '#efe4cc', false) + k.croton(0, 200, 238) + k.shrubs(280, 480, 238)
    + `<rect x="204" y="226" width="72" height="42" fill="#3a3a3a" opacity=".35"/>${Array.from({ length: 17 }, (_, i) => `<path d="M${206 + i * 4} 228v38" stroke="#1e2022" stroke-width="1.2"/>`).join('')}<path d="M204 230H276M204 262H276M240 230V266" stroke="#1e2022" stroke-width="2"/>`
    + `<rect x="196" y="218" width="10" height="50" fill="${vgrad('#e6dac2')}"/><rect x="274" y="218" width="10" height="50" fill="${vgrad('#e6dac2')}"/>`
    + `<ellipse cx="240" cy="276" rx="60" ry="5" fill="#ffd890" opacity=".15" filter="url(#b5)"/>` + k.blades(268, 300, 80)
    + k.owl(201, 218, 0.46)],

  // Comercio Electrónico: a laptop showing a signed document, the parcel taped and labelled, the phone confirming it
  'ley-126-02-comercio-electronico': ['indoor', () => k.room({ wall: '#e6e0d2', floor: 'wood' })
    + k.wallWindow(56, 40, 90, 74, k.sky() + k.palma(70, 110, 0.4))
    + k.bookshelf(330, 40, 110, 80, 2)
    + k.table(20, 236, 440, { depth: 50, col: '#8a6a4a' })
    + k.laptop(120, 226, 130, k.scrDoc(130, 80.6))
    + parcel(300, 220, 88, 52, 20) + k.phone(410, 160, 26, 50, `<rect width="26" height="50" fill="#f2f6f4"/><circle cx="13" cy="20" r="7" fill="#2a8a4a"/><path d="M9.5 20l2.4 2.6 4.6-5" stroke="#fff" stroke-width="1.6" fill="none"/><rect x="6" y="32" width="14" height="1.6" fill="#5a6470"/><rect x="8" y="36" width="10" height="1.4" fill="#9aa4ae"/>`, 6)
    + k.cup(72, 224, 0.9) + k.owl(344, 166, 0.46, true)],

  // Seguros y Fianzas: a car with a dented fender pulled over on the shoulder, the insurance papers on its hood, the warning triangle out
  'ley-146-02-seguros-y-fianzas': ['overcast', () => k.sky() + k.cloudDeck(120) + k.cordillera(178, '#4e6e3c')
    + k.palma(60, 210, 0.7) + k.palma(410, 206, 0.6) + k.shrubs(0, 480, 214, 10)
    + k.ground(212, 'grass') + k.road(236, 46) + f(`<rect y="278" width="480" height="22" fill="${lg([[0, '#b8a888'], [1, '#9a8a6a']])}"/>`, 'grit', 'mt')
    + k.car(250, 282, 2.1, '#c8cfd4')
    + `<g transform="translate(250 282) scale(2.1)"><path d="M34-24q5 6 12 2l1 8q-8 4-14-2z" fill="#20282c" opacity=".75" filter="url(#b05)"/><path d="M36-21l4 3 3-2 3 3" stroke="#fff" stroke-width=".6" fill="none" opacity=".8"/><path d="M31-21q6 4 12 1" stroke="#f6f8f8" stroke-width=".5" fill="none" opacity=".8"/><path d="M28-14l9 1.5M30-12l6 1M33-19l6 .5" stroke="#5a6266" stroke-width=".5" opacity=".9"/><path d="M41-12l5-1" stroke="#1a1e20" stroke-width=".9"/></g>`
    + `<g transform="translate(-20 5)"><path d="M314 226l26-3 10 2-26 3z" fill="#f4f0e4"/><path d="M318 224l22-2.6 8 1.6-22 2.8z" fill="#fbf8f0"/><path d="M322 223.6l16-1.8M323 225l14-1.6" stroke="#4a4a4a" stroke-width=".5" opacity=".6"/><path d="M314 226l26-3 10 2-26 3z" fill="none" stroke="#000" stroke-width=".3" opacity=".3"/></g>`
    + warnTriangle(110, 270, 1.1) + k.signBoard(420, 214, 30, 14, 'KM 12', { posts: true, size: 7, bg: '#f2f2ea', fg: '#2a2a2a' })
    + k.owl(434, 214, 0.45, true)],

  // Monetaria y Financiera: the bank vault, its round door swung half open on stacked coins and banknote bundles
  'ley-183-02-monetaria-y-financiera': ['lamp', () => k.room({ wall: '#8e8c84', floor: 'granito', floorCol: '#a8a49a', floorY: 236 })
    + `<circle cx="200" cy="138" r="96" fill="${rg([[0, '#9aa0a4'], [1, '#5a5e62']])}"/><circle cx="200" cy="138" r="86" fill="#2a2620"/>`
    + `<g clip-path="${k.clip('<circle cx="200" cy="138" r="86"/>')}"><rect x="110" y="50" width="180" height="180" fill="${rg([[0, '#6a5a40'], [1, '#1e1a14']], 0.45, 0.5, 0.6)}"/>`
    + [92, 132, 172].map((yy) => `<rect x="110" y="${yy}" width="180" height="4" fill="#5a5e62"/>` + k.coins(140, yy, 6, 8) + k.coins(160, yy - 1, 4, 8) + bundles(190, yy, 2, '#6a8a6a') + k.coins(260, yy, 5, 8)).join('') + `</g>`
    + `<path d="M296 138m0-96 v192" stroke="#3a3e42" stroke-width="8"/>`
    + `<g transform="translate(330 138) scale(.4 1)">${k.vaultDoor(0, 0, 90)}</g><path d="M294 44Q300 40 312 44V232Q300 236 294 232z" fill="${cyl('#6a7076', 0.4)}"/>`
    + `<rect x="306" y="80" width="10" height="20" fill="${cyl('#b8bec2')}"/><rect x="306" y="176" width="10" height="20" fill="${cyl('#b8bec2')}"/>`
    + k.table(70, 252, 230, { depth: 28, col: '#5a4a3a' })
    + bundles(96, 246, 3, '#7a6a9a') + bundles(152, 244, 2, '#6a8a6a') + k.coins(226, 244, 8, 10) + k.coins(252, 246, 5, 10) + k.coins(240, 236, 3, 9)
    + `<ellipse cx="200" cy="150" rx="160" ry="120" fill="#ffd890" opacity=".12" filter="url(#b14)"/>` + k.owl(276, 238, 0.46, true)],

  // Registro Mercantil: the chamber-of-commerce counter seen close, a registration certificate being stamped, forms in their tray
  'ley-3-02-registro-mercantil': ['indoor', () => k.room({ wall: '#d6dce0', floor: 'tile', floorY: 200, skirting: false })
    + `<rect x="20" y="30" width="440" height="140" fill="#000" opacity=".06"/>` + k.cabinet(40, 170, 46, 120, false, '#8a969c') + k.cabinet(90, 170, 46, 120, false, '#8a969c')
    + k.wallWindow(330, 40, 110, 80, k.sky() + k.building({ x: 352, y: 124, w: 56, h: 50, paint: '#e8dcc4', roof: 'flat', win: 'glass', side: 6 }) + k.palma(424, 124, 0.42), '#e6eaec', null)
    + k.signBoard(170, 46, 130, 18, 'REGISTRO MERCANTIL', { posts: false, size: 9, bg: '#f4f2ec', fg: '#1f3a5a' })
    + `<rect width="480" height="200" fill="#d6dce0" opacity=".25" filter="url(#b2)"/>`
    + counter(0, 220, 480, { depth: 50, top: '#e2ddd2', front: '#6a5444' })
    + k.paper(150, 150, 96, 64, -3, { lines: 7, title: true, stamp: '#1f3a7a', sig: true, col: '#fbf6e6' })
    + `<g transform="translate(150 150) rotate(-3)"><rect x="6" y="5" width="84" height="54" fill="none" stroke="#b8963a" stroke-width="1.4"/><rect x="9" y="8" width="78" height="48" fill="none" stroke="#b8963a" stroke-width=".5"/></g>`
    + k.stampTool(276, 206, 1.3) + `<rect x="300" y="198" width="34" height="10" rx="2" fill="${vgrad('#2a2a2a', 0.2)}"/><rect x="303" y="199" width="28" height="4" fill="#1f3a7a"/>`
    + `<path d="M40 214l12-40h76l-4 40z" fill="${cyl('#5a5e62', 0.3)}"/>` + k.paper(54, 172, 62, 40, -2, { lines: 5 }) + k.paper(58, 170, 62, 40, 1, { lines: 6 })
    + k.pen(360, 208, 40, -16, '#1a1a1a') + k.owl(420, 214, 0.46, true)],

  // Código Procesal Penal de 2002 (derogado): an old courtroom gone quiet, dust in the light, the clerk's typewriter left on its desk
  'ley-76-02-codigo-procesal-penal': ['indoor', () => k.room({ wall: '#cbb894', floor: 'wood', floorCol: '#6a4a2e', wainscot: '#5a3a22', floorY: 232 })
    + `<rect x="340" y="24" width="74" height="96" fill="${lg([[0, '#f4e8c8'], [1, '#c9b88a']])}"/><path d="M377 24v96M340 72h74" stroke="#5a3a22" stroke-width="3"/><rect x="336" y="20" width="82" height="104" fill="none" stroke="#5a3a22" stroke-width="5"/>`
    + `<path d="M340 120L414 120L320 300L150 300z" fill="#fff2d0" opacity=".16" filter="url(#b8)"/>`
    + `<path d="M0 0q30 6 44 30M0 0q14 16 16 40M0 0q34 0 60 14M6 10q12-2 20 8M14 26q10-6 22 2" stroke="#f2ecdc" stroke-width=".5" fill="none" opacity=".55"/>`
    + f(`<path d="M196 130V70Q196 56 214 56H262Q280 56 280 70V130z" fill="${lg([[0, '#3a1612'], [0.7, '#6a2a20'], [1, '#4a1c16']], 0, 0, 1, 0)}"/>`, 'mt', 'grit')
    + Array.from({ length: 12 }, (_, i) => `<circle cx="${206 + (i % 4) * 21}" cy="${70 + Math.floor(i / 4) * 18}" r="1.4" fill="#c9a060" opacity=".7"/>`).join('')
    + f(`<rect x="100" y="126" width="280" height="76" fill="${vgrad('#5a3a22', 0.08, -0.25)}"/><rect x="94" y="120" width="292" height="8" fill="${vgrad('#6a4426', 0.15)}"/>`, 'wood')
    + [0, 1, 2, 3].map((i) => `<rect x="${112 + i * 66}" y="138" width="54" height="52" fill="none" stroke="#3a2412" stroke-width="1.6" opacity=".7"/><rect x="${115 + i * 66}" y="141" width="48" height="46" fill="#000" opacity=".08"/>`).join('')
    + k.book(150, 106, 46, 11, '#4a1a14') + k.gavel(300, 120, 0.75) + `<rect x="94" y="119" width="292" height="2" fill="#e8dcc0" opacity=".35"/>`
    + k.table(16, 240, 180, { depth: 24, col: '#5a3a22' }) + k.typewriter(84, 234, 1.15)
    + k.expediente(140, 214, 52, 10, 0, '#c9b27a') + k.expediente(138, 204, 52, 10, -3, '#bfa670') + k.expediente(142, 194, 52, 10, 2, '#d4bc86')
    + Array.from({ length: 9 }, (_, i) => `<rect x="${244 + i * 28}" y="256" width="6" height="44" fill="${cyl('#5a3a22', 0.4)}"/>`).join('') + f(`<rect x="232" y="248" width="248" height="9" fill="${vgrad('#6a4426', 0.2)}"/>`, 'wood')
    + Array.from({ length: 70 }, () => `<circle cx="${n1(R(190, 410))}" cy="${n1(R(120, 290))}" r="${n1(R(0.4, 1.1))}" fill="#fff8e0" opacity="${n1(R(0.2, 0.7))}"/>`).join('')
    + `<rect width="480" height="300" fill="#8a6a3a" opacity=".2" style="mix-blend-mode:multiply"/>`
    + k.owl(262, 248, 0.46, true)],

  // Ley General de Electricidad: the barrio pole with its tangle of cables and its transformer, the meters on a casita wall
  'ley-125-01-electricidad': ['noon', () => k.sky() + k.cloud(90, 50, 110, 24) + k.cloud(360, 70, 80, 18) + k.cordillera(170)
    + k.ground(246, 'concrete')
    + k.building({ x: 220, y: 248, w: 200, h: 92, paint: '#f0c8a0', roof: 'zinc', win: 'persiana', winCol: '#3a7a8a', nwin: 2, door: 'wood' })
    + k.building({ x: 30, y: 244, w: 100, h: 70, paint: '#a8c8e0', roof: 'zinc', win: 'bars', side: 12 })
    + meters(292, 166, 3)
    + k.pole(170, 262, 1.05) + `<path d="M180 105Q260 140 340 150M180 110Q280 150 352 146M182 112Q300 150 374 142" stroke="#141414" stroke-width=".9" fill="none"/>`
    + k.road(262, 38, false) + k.moto(70, 292, 0.9, '#2a4a8a') + k.owl(146, 82, 0.46)],

  // Educación Superior: the steps of a university building, a mortarboard left on a bench with the books
  'ley-139-01-educacion-superior': ['morning', () => k.sky() + k.cloud(80, 46, 90, 20) + k.cloud(300, 30, 70, 14)
    + k.building({ x: 110, y: 200, w: 300, h: 130, side: 22, paint: '#e8dcc4', roof: 'flat', win: 'glass', floors: 2, cols: 6, door: 'glass', sign: 'FACULTAD DE DERECHO', signCol: '#f4efe6', signText: '#3a2a1a' })
    + k.palma(36, 218, 1.0) + k.palma(456, 212, 0.9)
    + [0, 1, 2, 3].map((i) => f(`<rect x="${100 - i * 8}" y="${200 + i * 7}" width="${320 + i * 16}" height="7" fill="${vgrad('#d9d2c2', 0.08, -0.15)}"/>`, 'grit') + `<rect x="${100 - i * 8}" y="${200 + i * 7}" width="${320 + i * 16}" height="1" fill="#fff" opacity=".4"/>`).join('')
    + k.ground(228, 'concrete') + k.shrubs(0, 70, 232, 12) + k.shrubs(420, 480, 232, 12)
    + k.bench(150, 282, 150, 1.2, '#6a4a2e') + birrete(210, 262, 1.3) + k.book(240, 252, 40, 8, '#1f3a5a') + k.book(244, 244, 36, 8, '#6a1f1a')
    + k.owl(330, 286, 0.46, true)],

  // Turismo: a resort beach, palm umbrellas and loungers on white sand, coconut palms, the turquoise sea and the hotel low behind
  'ley-158-01-turismo': ['noon', () => k.sky() + k.cloud(120, 36, 120, 22) + k.cloud(380, 26, 90, 16)
    + k.sea(124) + `<rect y="124" width="480" height="40" fill="#5ac8c8" opacity=".35"/>`
    + k.building({ x: 318, y: 150, w: 156, h: 44, paint: '#f2ece0', roof: 'tile', rh: 14, floors: 2, win: 'glass', balcony: true, side: 12, door: false, peel: false })
    + k.coco(306, 158, 0.6) + k.coco(476, 156, 0.55, -1)
    + `<g transform="translate(150 146) scale(.45)"><path d="M-40-14Q-20 0 0 0Q24 0 44-18L40-20H-38z" fill="${vgrad('#e8742a', 0.15, -0.2)}"/><path d="M-38-20H40" stroke="#f2f2ea" stroke-width="2.4"/></g>`
    + f(`<path d="M0 168Q200 150 480 160V300H0z" fill="${lg([[0, '#f2ead6'], [1, '#e0d2b2']])}"/>`, 'mt', 'grit')
    + `<path d="M0 168Q200 150 480 160" stroke="#ffffff" stroke-width="3" fill="none" opacity=".8"/><path d="M0 163Q200 145 480 155V160Q200 150 0 168z" fill="#8ad8d0" opacity=".5"/>`
    + Array.from({ length: 40 }, () => `<ellipse cx="${n1(R(0, 480))}" cy="${n1(R(176, 300))}" rx="${n1(R(2, 6))}" ry="${n1(R(0.6, 1.6))}" fill="#c9b48a" opacity=".45"/>`).join('')
    + palapa(390, 208, 0.9) + lounger(402, 222, 0.9, '#e8742a') + palapa(262, 206, 0.75) + lounger(276, 218, 0.75, '#3a8ab0')
    + palapa(150, 262, 1.75) + lounger(120, 284, 1.6, '#3a8ab0') + lounger(214, 290, 1.6, '#3a8ab0')
    + `<g transform="translate(330 276) rotate(-6)">${shadow(0, 4, 46, 4, 0.25)}<rect x="-44" y="-12" width="88" height="22" fill="#f2c040"/>${[0, 1, 2, 3].map((i) => `<rect x="${-44 + i * 22}" y="-12" width="10" height="22" fill="#e85a3a"/>`).join('')}</g>`
    + `<g transform="translate(372 262)">${shadow(0, 0, 16, 2.4, 0.35)}<ellipse cx="0" cy="-3" rx="16" ry="4" fill="${vgrad('#d9b878')}"/><ellipse cx="0" cy="-6" rx="8" ry="5" fill="${vgrad('#e2c488', 0.1, -0.15)}"/><path d="M-8-5h16" stroke="#8a2a1a" stroke-width="1.6"/></g>`
    + k.coco(16, 300, 1.25) + k.coco(476, 300, 0.95, -1) + k.owl(196, 273, 0.46, true)],

  // Defensor del Pueblo: an open office door, a row of waiting chairs and the complaints box on its stand
  'ley-19-01-defensor-del-pueblo': ['indoor', () => k.room({ wall: '#e2dccb', floor: 'granito', wainscot: '#b8a888' })
    + `<rect x="250" y="70" width="90" height="160" fill="${lg([[0, '#fff6e0'], [1, '#e8dcc0']])}"/><rect x="262" y="96" width="60" height="44" fill="#d9e8ee"/><path d="M262 118h60M292 96v44" stroke="#efe6d4" stroke-width="2"/><rect x="250" y="190" width="90" height="40" fill="${vgrad('#a8946a')}"/>`
    + f(`<path d="M250 70L222 60V244L250 230z" fill="${lg([[0, '#6a4426'], [1, '#8a5a32']], 0, 0, 1, 0)}"/>`, 'woodv') + `<circle cx="228" cy="152" r="2" fill="#d9c080"/>`
    + `<rect x="244" y="64" width="102" height="6" fill="#f2ecde"/><rect x="244" y="64" width="6" height="168" fill="#f2ecde"/><rect x="340" y="64" width="6" height="168" fill="#f2ecde"/>`
    + `<path d="M250 230L190 300H400L340 230z" fill="#fff4d8" opacity=".25" filter="url(#b5)"/>`
    + k.signBoard(256, 36, 78, 16, 'ATENCIÓN', { posts: false, size: 8.4, bg: '#1f3a5a', fg: '#f2f2ea' })
    + [40, 80, 120, 160].map((x) => k.plasticChair(x, 260, 0.95, '#3a5a7a')).join('')
    + buzon(410, 262, 0.95) + k.pottedPlant(206, 248, 0.8) + k.owl(120, 236, 0.46, true)],

  // Ley General de Salud: a public hospital entrance at noon, the ambulance at the door, royal palms
  'ley-42-01-salud': ['noon', () => k.sky() + k.cloud(100, 40, 110, 22) + k.cloud(330, 56, 80, 16) + k.cordillera(176)
    + k.building({ x: 80, y: 236, w: 320, h: 120, paint: '#e6ecee', roof: 'flat', floors: 3, win: 'glass', door: 'glass', sign: 'HOSPITAL', signCol: '#f4f8fa', signText: '#1f4a7a', peel: false })
    + `<path d="M196 196h88v-6h-88z" fill="${vgrad('#c9d0d4')}"/><path d="M200 196v40M280 196v40" stroke="#c9d0d4" stroke-width="3"/>`
    + k.palma(40, 252, 1.05) + k.palma(446, 250, 1.0) + k.ground(236, 'concrete') + k.shrubs(80, 180, 240, 8) + k.shrubs(300, 400, 240, 8)
    + ambulance(250, 276, 1.15) + k.bench(370, 270, 60, 0.9)
    + k.owl(396, 252, 0.46, true)],

  // Seguridad Social: a pharmacy counter, medicine boxes and bottles on the shelves behind, the insurance card on the counter
  'ley-87-01-seguridad-social': ['indoor', () => k.room({ wall: '#e2ece8', floor: 'tile', floorY: 230 })
    + pharmShelves(40, 206, 400, 158, 5, 3)
    + k.signBoard(160, 14, 160, 22, 'FARMACIA', { posts: false, size: 12, bg: '#2a8a4a', fg: '#f6f6ee' }) + greenCross(110, 26, 11) + greenCross(370, 26, 11)
    + counter(-10, 222, 500, { depth: 34, top: '#eef0ec', front: '#dfe6e2', grain: false })
    + `<rect x="-10" y="232" width="500" height="6" fill="#2a8a4a" opacity=".85"/>` + `<rect x="30" y="246" width="420" height="44" fill="${lg([[0, '#cfe6ea', 0.5], [1, '#9ab8c0', 0.35]])}"/><path d="M30 246h420M30 290h420" stroke="#e8f2f2" stroke-width="2"/>` + Array.from({ length: 14 }, (_, i) => `<rect x="${40 + i * 29}" y="${266 + (i % 3) * 2}" width="20" height="${20 - (i % 3) * 2}" fill="${['#f6f6f2', '#eaf0f4', '#e4f0e8'][i % 3]}" opacity=".8"/>`).join('') + `<path d="M40 246l30 44M180 246l24 44M330 246l26 44" stroke="#fff" stroke-width="5" opacity=".18"/>`
    + k.paper(60, 180, 62, 40, -5, { lines: 5, title: true, sig: true }) + insCard(146, 186, -8, 1.2) + k.pills(262, 214, 1.2)
    + `<g transform="translate(330 214)">${shadow(0, 0, 18, 2.4, 0.4)}<path d="M-16 0V-30L-12-34H12L16-30V0z" fill="${lg([[0, '#f6f2e6'], [1, '#e0d8c4']], 0, 0, 1, 0)}"/><path d="M-12-34L-8-38H8L12-34" fill="#e8e0cc"/>${greenCross(0, -16, 5).replace(/<circle[^>]*\/>/, '')}</g>`
    + k.owl(410, 216, 0.46, true)],

  // Propiedad Industrial: house-brand bottles and jars on a shelf with plain coloured labels, one tagged ™, the stamped registration beside them
  'ley-20-00-propiedad-industrial': ['indoor', () => k.room({ wall: '#efe6d6', floor: 'wood', floorY: 270 })
    + k.wallWindow(370, 24, 80, 70, k.sky() + k.cloud(30, 30, 40, 10), '#f4efe6', '#6a8a5a')
    + f(`<rect x="20" y="150" width="440" height="8" fill="${vgrad('#8a5a32', 0.15, -0.2)}"/>`, 'wood') + `<rect x="20" y="158" width="440" height="6" fill="#000" opacity=".2" filter="url(#b2)"/>`
    + bottle(50, 150, 52, '#5a3a22', '#f2e2b8') + bottle(72, 150, 52, '#5a3a22', '#f2e2b8') + jar(104, 150, 26, 30, '#c9a04a', '#2a6a4a') + jar(134, 150, 26, 30, '#c9a04a', '#2a6a4a')
    + bottle(170, 150, 60, '#2a5a3a', '#f4efe2') + bottle(194, 150, 60, '#2a5a3a', '#f4efe2') + jar(230, 150, 30, 36, '#a8401e', '#e0b030') + jar(264, 150, 30, 36, '#a8401e', '#e0b030')
    + bottle(300, 150, 46, '#7a2a3a', '#f6efe4') + bottle(322, 150, 46, '#7a2a3a', '#f6efe4') + jar(356, 150, 24, 26, '#e8dcc0', '#3a5a8a') + jar(384, 150, 24, 26, '#e8dcc0', '#3a5a8a') + bottle(420, 150, 56, '#3a4a7a', '#f2ece0')
    + `<path d="M230 120q6 6 4 16" stroke="#8a6a3a" stroke-width=".6" fill="none"/><g transform="translate(234 136) rotate(10)"><rect x="-8" y="0" width="16" height="11" rx="1.4" fill="#f6f0dc" stroke="#b8963a" stroke-width=".6"/><text x="0" y="8.6" font-family="DejaVu Sans, Arial" font-size="8" font-weight="700" fill="#1f3a5a" text-anchor="middle">™</text></g>`
    + k.table(40, 250, 400, { depth: 40, col: '#7a5236' })
    + k.paper(120, 196, 120, 48, -2, { lines: 6, title: true, stamp: '#b8281a', sig: true, col: '#fbf6e6' })
    + `<g transform="translate(120 196) rotate(-2)"><rect x="5" y="4" width="110" height="40" fill="none" stroke="#b8963a" stroke-width="1"/></g>`
    + k.stampTool(282, 240, 1.2, '#b8281a') + jar(340, 240, 30, 34, '#c9a04a', '#2a6a4a') + k.owl(396, 244, 0.46, true)],

  // Ley de la Juventud: a barrio basketball court in the late afternoon, the hoop, the ball, the fence and the painted wall
  'ley-49-00-juventud': ['golden', () => k.sky() + k.cloud(120, 24, 120, 18)
    + k.mango(70, 70, 0.8, false) + k.building({ x: 180, y: 66, w: 96, h: 34, paint: '#e8a07a', roof: 'zinc', rh: 14, side: 12, door: false }) + k.mango(330, 66, 0.75, false)
    + barrioMural(-2, 482, 62, 214)
    + f(`<rect y="214" width="480" height="86" fill="${lg([[0, '#8a9a8a'], [1, '#6a7a6e']])}"/>`, 'mt', 'grit')
    + `<path d="M0 230H480M240 214L196 300M50 300Q240 248 430 300" stroke="#f2f2ea" stroke-width="2.2" fill="none" opacity=".75"/>`
    + `<path d="M0 214h480v86H0z" fill="#ff9f43" opacity=".08"/>` + `<path d="M0 214h480v26H0z" fill="#000" opacity=".12" filter="url(#b3)"/>` + k.cast(330, 262, 60, 120, 0.25)
    + k.hoop(380, 262, 1.25) + k.basketball(290, 274, 10) + k.owl(408, 84, 0.45, true)],

  // Medio Ambiente y Recursos Naturales: a clear mountain river among rocks, ferns and trees, birds over the valley
  'ley-64-00-medio-ambiente': ['morning', () => k.sky() + k.cloud(120, 50, 100, 22) + k.cloud(380, 36, 70, 14) + k.cordillera(150, '#3e6a32')
    + k.crown(60, 150, 90, 40, undefined, 90, 7) + k.crown(420, 146, 100, 40, undefined, 90, 7) + k.pine(330, 160, 0.6) + k.pine(120, 170, 0.7)
    + f(`<path d="M0 180Q240 160 480 182V300H0z" fill="${lg([[0, '#4a6a2a'], [1, '#2f4a1c']])}"/>`, 'mt', 'grit')
    + f(`<path d="M226 178Q248 174 266 178Q290 196 284 214Q276 236 330 262Q380 284 410 300H80Q140 270 170 246Q206 216 200 200Q204 184 226 178z" fill="${lg([[0, '#9ad0d8'], [0.4, '#5aa0b0'], [1, '#2f7a8a']])}"/>`, 'water')
    + `<path d="M150 270q40-6 80 0M200 240q30-4 60 0M226 206q16-2 34 0" stroke="#fff" stroke-width="1.2" fill="none" opacity=".55"/>`
    + rock(150, 284, 70, 30) + rock(352, 290, 80, 34, '#7a7468') + rock(250, 252, 34, 14, '#9a948a') + rock(196, 230, 26, 10) + rock(300, 220, 22, 9, '#8a8478')
    + `<path d="M224 252q26 4 52 0" stroke="#fff" stroke-width="2" opacity=".6" fill="none"/>`
    + fern(60, 270, 1.4) + fern(440, 262, 1.3) + fern(110, 226, 0.9) + k.shrubs(0, 90, 200, 14) + k.shrubs(380, 480, 202, 14)
    + k.birds(4, 240, 70) + k.owl(150, 254, 0.46, true)],

  // Derecho de Autor: a musician's corner, the guitar against the wall, sheet music on its stand, the microphone, books
  'ley-65-00-derecho-de-autor': ['lamp', () => k.room({ wall: '#b89878', floor: 'wood', floorCol: '#5a3a22', floorY: 240 })
    + k.bookshelf(30, 40, 120, 150, 4, '#4a2e1a') + `<rect x="30" y="190" width="120" height="50" fill="${vgrad('#3a2414')}"/>`
    + k.guitar(210, 236, 1.25, -12) + musicStand(300, 240, 1.4) + k.mic(390, 244, 1.3)
    + f(`<rect x="250" y="50" width="70" height="50" fill="${vgrad('#3a2a1a')}"/><rect x="254" y="54" width="62" height="42" fill="#d9c49a"/>`, 'wood') + `<path d="M262 64h46M262 72h46M262 80h46M262 88h46" stroke="#3a2a1a" stroke-width=".4"/><circle cx="274" cy="70" r="1.6" fill="#1a1a1a"/><circle cx="292" cy="76" r="1.6" fill="#1a1a1a"/><circle cx="300" cy="66" r="1.6" fill="#1a1a1a"/>`
    + `<circle cx="420" cy="80" r="120" fill="${rg([[0, '#ffd890', 0.35], [1, '#ffd890', 0]])}"/><path d="M420 0v40" stroke="#1a1a1a" stroke-width="1"/><path d="M408 40h24l8 14h-40z" fill="${cyl('#2a3a2a', 0.4)}"/><ellipse cx="420" cy="54" rx="20" ry="3" fill="#fff2c0"/>`
    + k.book(60, 254, 50, 10, '#1f3a5a') + k.book(64, 244, 44, 10, '#6a1f1a') + k.owl(86, 244, 0.46, true)],

  // Personas Envejecientes: a campo porch in the late afternoon, the mecedora, the cane, the straw hat on its nail, the greca on a small table
  'ley-352-98-personas-envejecientes': ['golden', () => k.sky() + k.cloud(150, 70, 110, 18) + k.cordillera(176)
    + k.plantain(60, 214, 0.7) + k.palma(110, 210, 0.7) + k.ground(206, 'grass')
    + f(`<rect x="0" y="0" width="480" height="40" fill="${vgrad('#8a5a32', 0.1, -0.3)}"/>`, 'wood') + `<rect y="40" width="480" height="6" fill="#000" opacity=".3" filter="url(#b2)"/>`
    + f(`<rect x="200" y="40" width="280" height="190" fill="${vgrad('#4a9a9a', 0.05, -0.15)}"/>`, 'mt', 'peel', 'grit') + Array.from({ length: 28 }, (_, i) => `<path d="M200 ${46 + i * 7}h280" stroke="#000" stroke-width=".6" opacity=".22"/>`).join('')
    + `<rect x="380" y="70" width="70" height="80" fill="${vgrad('#2a5a5a')}"/>${Array.from({ length: 26 }, (_, i) => `<path d="M380 ${73 + i * 3}h70" stroke="#000" stroke-width=".6" opacity=".3"/>`).join('')}`
    + f(`<path d="M0 230H480V300H0z" fill="${lg([[0, '#8a6a42'], [1, '#6a4a2a']])}"/>`, 'wood') + Array.from({ length: 6 }, (_, i) => `<path d="M0 ${236 + i * 11}H480" stroke="#2a1406" stroke-width=".7" opacity=".4"/>`).join('')
    + [20, 190].map((x) => f(`<rect x="${x}" y="40" width="10" height="190" fill="${cyl('#7a5232', 0.3)}"/>`, 'woodv')).join('')
    + `<path d="M0 196H200M0 210H200" stroke="#6a4426" stroke-width="3"/>` + Array.from({ length: 12 }, (_, i) => `<path d="M${30 + i * 14} 196v34" stroke="#6a4426" stroke-width="2"/>`).join('')
    + k.cast(260, 280, 80, 60, 0.25) + k.mecedora(300, 284, 1.55) + cane(340, 284, 76, 14) + sombrero(250, 96, 1.0)
    + f(`<rect x="384" y="236" width="44" height="6" fill="${vgrad('#6a4426', 0.2)}"/>`, 'wood') + `<path d="M390 242v40M422 242v40" stroke="#5a3a22" stroke-width="3"/>` + k.greca(398, 236, 0.75) + k.cup(418, 236, 0.6)
    + k.owl(120, 196, 0.46, true)],

  // Días Feriados: a wall calendar with the Monday circled, the beach bag and the rolled towel waiting by the sunny door
  'ley-139-97-dias-feriados': ['indoor', () => k.room({ wall: '#f0e2c4', floor: 'tile', floorCol: '#d0b89a' })
    + `<rect x="270" y="50" width="96" height="178" fill="${lg([[0, '#fff8e6'], [1, '#f2e6c8']])}"/>` + `<g clip-path="${k.clip('<rect x="270" y="50" width="96" height="178"/>')}">${k.sky()}<rect x="270" y="180" width="96" height="48" fill="#e2d2ae"/><rect x="270" y="160" width="96" height="22" fill="#1f8fae"/>${k.coco(350, 196, 0.5)}</g>`
    + f(`<path d="M366 50L398 40V238L366 228z" fill="${lg([[0, '#3a7a8a'], [1, '#2a5a6a']], 0, 0, 1, 0)}"/>`, 'woodv') + `<rect x="264" y="44" width="108" height="6" fill="#f6efe2"/><rect x="264" y="44" width="6" height="186" fill="#f6efe2"/>`
    + `<path d="M270 228L190 300H420L366 228z" fill="#fff4d0" opacity=".35" filter="url(#b5)"/>`
    + k.calendar(90, 56, 110, 120, [2, 0])
    + `<g transform="translate(200 276)">${shadow(0, 0, 30, 3, 0.4)}${f(`<path d="M-28 0L-24-40H24L28 0z" fill="${lg([[0, '#d8c28a'], [1, '#b89a5a']], 0, 0, 1, 0)}"/>`, 'woodv', 'grit')}<path d="M-16-40q0-18 16-18t16 18" stroke="#8a5a2a" stroke-width="2.4" fill="none"/><rect x="-28" y="-22" width="56" height="5" fill="#2a8ab0"/></g>`
    + `<g transform="translate(236 284)">${shadow(0, 0, 26, 3, 0.4)}<rect x="-22" y="-24" width="46" height="24" rx="12" fill="${lg([[0, '#f2a03a'], [0.5, '#f8f2e4'], [1, '#e8742a']])}"/><ellipse cx="24" cy="-12" rx="6" ry="12" fill="#e8d6b0"/><path d="M24-20a4 8 0 0 1 0 16" stroke="#f2a03a" stroke-width="1.4" fill="none"/></g>`
    + `<g transform="translate(178 296)"><ellipse cx="0" cy="-2" rx="6" ry="12" transform="rotate(70)" fill="#2a6ab0"/><ellipse cx="16" cy="-4" rx="6" ry="12" transform="rotate(80 16 -4)" fill="#2a6ab0"/></g>`
    + `<rect x="100" y="196" width="90" height="5" fill="${vgrad('#8a5a32', 0.2)}"/>` + k.pottedPlant(176, 196, 0.6) + k.owl(120, 196, 0.46, true)],

  // Ley 24-97 contra la Violencia Intrafamiliar (sustituida): a calm, safe corner at night, the lamp lit, the phone within reach, the door closed and locked
  'ley-24-97-violencia-intrafamiliar': ['lamp', () => k.room({ wall: '#d8c8b0', floor: 'wood', floorCol: '#7a5a3a', floorY: 236 })
    + f(`<rect x="40" y="58" width="100" height="178" fill="${vgrad('#7a5232', 0.08, -0.15)}"/>`, 'woodv') + `<rect x="34" y="52" width="112" height="6" fill="#efe4d0"/><rect x="34" y="52" width="6" height="184" fill="#efe4d0"/><rect x="140" y="52" width="6" height="184" fill="#efe4d0"/>`
    + `<rect x="50" y="72" width="80" height="66" fill="none" stroke="#3a2412" stroke-width="1.4" opacity=".6"/><rect x="50" y="152" width="80" height="70" fill="none" stroke="#3a2412" stroke-width="1.4" opacity=".6"/><circle cx="128" cy="146" r="3" fill="${ball('#d9c080')}"/><rect x="124" y="122" width="8" height="5" rx="1" fill="${cyl('#c9a040')}"/><path d="M128 124q-14 6-22 2" stroke="#b8963a" stroke-width="1" fill="none"/>`
    + `<rect x="300" y="40" width="110" height="80" fill="#1b2a4a"/>${k.f('<rect x="300" y="40" width="110" height="80" fill="#2a3a5a"/>', 'mtL')}<circle cx="380" cy="62" r="7" fill="#f2ecd0" opacity=".85"/><path d="M300 40h110v80H300zM355 40v80M300 80h110" stroke="#efe4d0" stroke-width="4" fill="none"/><path d="M296 36q10 60 0 92M414 36q-10 60 0 92" stroke="#b8a08a" stroke-width="10" fill="none" opacity=".8"/>`
    + `<path d="M150 300L190 252H460L480 300z" fill="${lg([[0, '#8a3a2a'], [1, '#6a2a1e']])}" opacity=".85"/><path d="M162 292L196 258H452" stroke="#d9a86a" stroke-width="2" fill="none" opacity=".6"/>`
    + `<circle cx="270" cy="180" r="170" fill="${rg([[0, '#ffd890', 0.35], [1, '#ffd890', 0]])}"/>`
    + k.table(176, 214, 196, { depth: 24, col: '#6a4426', front: 10 })
    + `<g transform="translate(212 212) scale(1.3)">${shadow(0, 0, 14, 2.4, 0.4)}<ellipse cx="0" cy="-2" rx="9" ry="2.4" fill="${cyl('#c9b08a')}"/><rect x="-2" y="-34" width="4" height="32" fill="${cyl('#c9b08a')}"/><path d="M-16-34h32l-6-24h-20z" fill="${lg([[0, '#fff2d0'], [1, '#e8c890']])}"/><ellipse cx="0" cy="-34" rx="16" ry="3" fill="#fff6dc"/></g>`
    + k.book(256, 202, 46, 9, '#4a5a7a', { rot: -2 })
    + `<circle cx="292" cy="178" r="30" fill="${rg([[0, '#bfe0ff', 0.45], [1, '#bfe0ff', 0]])}"/>`
    + k.phone(278, 150, 30, 54, `<rect width="30" height="54" fill="${lg([[0, '#2a4a6a'], [1, '#1a2a3a']])}"/>${[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => `<circle cx="${8 + c * 7}" cy="${14 + r * 7.4}" r="2.6" fill="#e8f0f8" opacity=".85"/>`).join('')).join('')}<circle cx="15" cy="45" r="3.6" fill="#3ac06a"/>`, -4)
    + `<path d="M280 204l-4 0 4-8h8z" fill="#2a2a2a"/>`
    + k.mecedora(424, 292, 1.45, true) + k.owl(344, 210, 0.46, true)],

  // Ley General de Educación 66-97: a classroom, letters on the chalkboard, rows of desks, the globe, the window onto the schoolyard
  'ley-66-97-educacion': ['indoor', () => k.room({ wall: '#e8e0b8', floor: 'granito', wainscot: '#5a8a6a', floorY: 210 })
    + k.chalkboard(110, 44, 200, 100, 'Aa  Bb  Cc')
    + k.wallWindow(366, 50, 90, 80, k.sky() + k.ground(112, 'dirt') + k.flamboyan(430, 118, 0.42) + k.palma(384, 120, 0.4), '#f2ecde', '#3a7a5a')
    + k.clock(70, 64, 12, [8, 5])
    + f(`<rect x="320" y="184" width="70" height="6" fill="${vgrad('#7a4a2a', 0.2)}"/>`, 'wood') + `<path d="M326 190v26M384 190v26" stroke="#5a3a22" stroke-width="3"/>` + globe(340, 184, 0.9) + k.book(360, 178, 22, 6, '#6a1f1a')
    + [[234, 0.85], [262, 1.15], [298, 1.55]].map(([y, sc]) => [-1.5, -0.5, 0.5, 1.5].map((i) => pupitre(230 + i * 90 * sc, y, sc) + chairSeat(230 + i * 90 * sc, y + 10 * sc, sc)).join('')).join('')
    + k.owl(372, 182, 0.45, true)],
};
