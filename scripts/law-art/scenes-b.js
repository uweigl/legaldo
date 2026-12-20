// Scenes, one per law id: [time of day, () => svg body]. See kit.js for the pieces and the light.
'use strict';
const k = require('./kit');
const { R, n1, shade, lg, cyl, vgrad, ball, f, shadow } = k;

// ---- Small pieces this file needs that the kit does not have
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
const label = (x, y, s, size, fill, extra = '') => `<text x="${x}" y="${y}" font-family="DejaVu Sans, Arial" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="middle"${extra ? ' ' + extra : ''}>${s}</text>`;
// A sheet lying flat on a table, foreshortened
const flat = (inner, x, y, sy = 0.45) => `<g transform="translate(${x} ${y}) scale(1 ${sy})">${inner}</g>`;
const flatPaper = (x, y, w, h, rot = 0, opts = {}, sy = 0.45) => flat(k.paper(0, 0, w, h, rot, opts), x, y, sy);

// A close-up table top that fills the picture from y down
function deskTop(y, col = '#6a4026') {
  return f(`<rect y="${y}" width="480" height="${300 - y}" fill="${lg([[0, shade(col, -0.22)], [1, shade(col, 0.1)]])}"/>`, 'wood', 'mt')
    + rect(0, y, 480, 2, shade(col, -0.5), 'opacity=".8"')
    + rect(200, y, 280, 300 - y, lg([[0, '#fff1d0', 0], [1, '#fff1d0', 0.1]], 0, 0, 1, 0));
}
// A thick bound volume lying flat, spine to us; y is the bottom of the spine
function tome(x, y, w, th, col = '#5a1a14', title = '', d = 7) {
  const top = y - th;
  let s = shadow(x + w / 2 - 8, y + 1, w / 2 + 8, 3, 0.45);
  s += `<path d="M${x} ${top}L${x + d} ${top - d}H${x + w + d}L${x + w} ${top}z" fill="${lg([[0, shade(col, 0.05)], [1, shade(col, 0.25)]], 0, 0, 1, 0)}"/>`;
  s += f(`<path d="M${x + w} ${top}L${x + w + d} ${top - d}V${y - d}L${x + w} ${y}z" fill="${lg([[0, '#e6dcc2'], [1, '#c9bc9c']], 0, 0, 1, 0)}"/>`, 'paper');
  for (let i = 1; i < th / 1.6; i++) s += `<path d="M${x + w} ${n1(top + i * 1.6)}l${d} ${-d}" stroke="#a8987a" stroke-width=".3" opacity=".6"/>`;
  s += f(`<rect x="${x}" y="${top}" width="${w}" height="${th}" rx="1.5" fill="${lg([[0, shade(col, 0.18)], [0.5, col], [1, shade(col, -0.35)]])}"/>`, 'grit');
  for (const t of [0.07, 0.13, 0.87, 0.93]) s += `<path d="M${n1(x + w * t)} ${top + 1}v${th - 2}" stroke="#c9a85a" stroke-width="1" opacity=".85"/>`;
  if (title) s += rect(x + w * 0.3, top + th * 0.22, w * 0.4, th * 0.56, shade(col, -0.45)) + `<text x="${x + w / 2}" y="${n1(top + th * 0.5 + th * 0.14)}" font-family="DejaVu Serif, Georgia" font-size="${n1(Math.min(7, th * 0.36))}" fill="#e0c070" text-anchor="middle" letter-spacing=".5">${title}</text>`;
  return s;
}
// A shop or office counter: a top with depth and a panelled wooden front
function counter(x0, x1, top, bot, col = '#6a4222', depth = 12) {
  let s = shadow((x0 + x1) / 2, bot, (x1 - x0) / 2 + 6, 4, 0.45);
  s += f(`<path d="M${x0} ${top}L${x0 + depth * 0.6} ${top - depth}H${x1 + 20}V${top}z" fill="${lg([[0, shade(col, 0.1)], [1, shade(col, 0.3)]], 0, 0, 1, 0)}"/>`, 'wood');
  s += f(rect(x0, top, x1 - x0, bot - top, vgrad(col, -0.05, -0.35)), 'woodv', 'mt');
  s += rect(x0, top, x1 - x0, 4, shade(col, 0.2));
  const n = Math.max(2, Math.round((x1 - x0) / 70)), pw = (x1 - x0) / n;
  for (let i = 0; i < n; i++) s += `<rect x="${n1(x0 + i * pw + 7)}" y="${top + 12}" width="${n1(pw - 14)}" height="${bot - top - 22}" fill="none" stroke="#000" stroke-width="1.2" opacity=".3"/><path d="M${n1(x0 + i * pw + 8)} ${bot - 10}h${n1(pw - 15)}" stroke="#fff" stroke-width=".7" opacity=".18"/>`;
  return s;
}
// A tall panelled double door with a glass transom; y is the floor
function tallDoor(x, y, w, h, col = '#5a3418') {
  let s = rect(x - 7, y - h - 7, w + 14, h + 7, vgrad('#efe6d2', 0.05, -0.1)) + rect(x - 7, y - h - 7, 3, h + 7, '#000', 'opacity=".12"');
  s += rect(x, y - h, w, 26, lg([[0, '#9ab8c8'], [0.5, '#4a6070'], [1, '#2a3640']], 0, 0, 1, 1)) + `<path d="M${x + w / 3} ${y - h}v26M${x + (2 * w) / 3} ${y - h}v26" stroke="#efe6d2" stroke-width="1.6"/>` + rect(x, y - h + 26, w, 3, '#efe6d2');
  for (const lx of [x, x + w / 2 + 1]) {
    const lw = w / 2 - 1, ly = y - h + 29;
    s += f(rect(lx, ly, lw, h - 29, lg([[0, shade(col, 0.12)], [1, shade(col, -0.2)]], 0, 0, 1, 0)), 'woodv');
    for (const [py, ph] of [[ly + 8, (h - 29) * 0.5], [ly + 16 + (h - 29) * 0.5, (h - 29) * 0.38]]) s += `<rect x="${n1(lx + 6)}" y="${n1(py)}" width="${n1(lw - 12)}" height="${n1(ph)}" fill="${shade(col, -0.08)}" stroke="#000" stroke-width="1" stroke-opacity=".35"/><path d="M${n1(lx + 6)} ${n1(py + ph)}h${n1(lw - 12)}V${n1(py)}" stroke="#fff" stroke-width=".8" opacity=".2" fill="none"/>`;
  }
  s += `<circle cx="${x + w / 2 - 5}" cy="${y - h * 0.42}" r="2" fill="${ball('#d9b050')}"/><circle cx="${x + w / 2 + 6}" cy="${y - h * 0.42}" r="2" fill="${ball('#d9b050')}"/>`;
  return s + shadow(x + w / 2, y, w / 2 + 6, 2.5, 0.35);
}
// A wooden lectern with an old open book on its sloping top and a blue-and-red ribbon hanging down
function lectern(x, y, s = 1) {
  const wood = '#6a3e1e';
  let g = shadow(-22, 0, 56, 5, 0.45);
  g += f(`<path d="M-42 0h84l-6-9h-72z" fill="${vgrad(wood, 0.1, -0.3)}"/>`, 'wood');
  g += f(`<path d="M-10-9L-7-80H7L10-9z" fill="${cyl(wood, 0.45)}"/>`, 'woodv');
  g += `<path d="M-15-80h30l-2-6h-26z" fill="${vgrad(shade(wood, 0.1))}"/>`;
  g += f(`<path d="M-64-86L-56-108H56L64-86z" fill="${lg([[0, shade(wood, -0.15)], [1, shade(wood, 0.25)]], 0, 0, 1, 0)}"/>`, 'wood');
  g += f(`<path d="M-65-86h130v7h-130z" fill="${vgrad(shade(wood, -0.05), 0.05, -0.35)}"/>`, 'wood');
  // the book: cover, then two pages curving into the gutter
  g += `<path d="M-58-87L-51-110Q-25-115 0-108Q25-115 51-110L58-87Q28-92 0-85Q-28-92-58-87z" fill="${vgrad('#4a1a10', 0.1, -0.2)}"/>`;
  g += f(`<path d="M-54-90L-48-110Q-23-115 0-109V-88Q-26-94-54-90z" fill="${lg([[0, '#efe3c4'], [0.85, '#e8dbb8'], [1, '#bfae86']], 0, 0, 1, 0)}"/><path d="M54-90L48-110Q23-115 0-109V-88Q26-94 54-90z" fill="${lg([[0, '#bfae86'], [0.12, '#ebdfc0'], [1, '#f6ecd6']], 0, 0, 1, 0)}"/>`, 'paper', 'stain');
  for (let i = 0; i < 7; i++) { const t = i / 7; g += `<path d="M${n1(-47 + t * 5)} ${n1(-106 + t * 15)}q20 -3 ${n1(42 - t * 2)} 1.5M${n1(5)} ${n1(-104.5 + t * 15)}q20 -4 ${n1(42 - t * 4)} -1.5" stroke="#4a3a2a" stroke-width=".8" opacity=".45" fill="none"/>`; }
  g += rect(-49, -112, 4, 2.5, '#d9c9a0');
  g += k.ribbon(-5.5, -88, 36);
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
// Wooden shop shelves with glass jars, bottles, tins and boxes
function jarShelves(x, y, w, h, rows = 3) {
  let s = f(rect(x, y, w, h, vgrad('#4a2e18', -0.05, -0.25)), 'wood');
  const rh = h / rows;
  for (let r = 0; r < rows; r++) {
    const by = y + (r + 1) * rh - 5;
    s += rect(x, y + r * rh, w, rh, '#000', 'opacity=".2"');
    for (let bx = x + 6; bx < x + w - 20;) {
      const kind = k.pick(['jar', 'jar', 'bottle', 'tin', 'box']);
      if (kind === 'jar') {
        const jw = R(13, 18), jh = R(rh * 0.42, rh * 0.58), c = k.pick(['#6a3a1a', '#e8dcc0', '#c9a040', '#3a2a1a', '#a83a1a', '#7a8a3a']);
        s += rect(bx, by - jh * 0.8, jw, jh * 0.8, c) + rect(bx, by - jh, jw, jh, cyl('#dfe8ea', 0.5), 'opacity=".3"') + rect(bx - 1, by - jh - 4, jw + 2, 4, cyl('#9a9088'));
        bx += jw + R(2, 4);
      } else if (kind === 'bottle') {
        const c = k.pick(['#3a5a2a', '#5a2a10', '#2a2a1a', '#7a3a1a']), bh = R(rh * 0.55, rh * 0.72);
        s += `<path d="M${n1(bx)} ${by}V${n1(by - bh * 0.6)}Q${n1(bx)} ${n1(by - bh * 0.72)} ${n1(bx + 3)} ${n1(by - bh * 0.78)}V${n1(by - bh)}H${n1(bx + 6)}V${n1(by - bh * 0.78)}Q${n1(bx + 9)} ${n1(by - bh * 0.72)} ${n1(bx + 9)} ${n1(by - bh * 0.6)}V${by}z" fill="${cyl(c, 0.5)}"/>` + rect(bx + 1, by - bh * 0.42, 7, bh * 0.2, '#efe6cc', 'opacity=".85"');
        bx += 9 + R(2, 4);
      } else if (kind === 'tin') {
        const c = k.pick(['#b8281a', '#d9a020', '#2a5a8a']), tw = R(11, 14), th = R(rh * 0.3, rh * 0.42);
        s += rect(bx, by - th, tw, th, cyl(c, 0.4)) + rect(bx, by - th * 0.7, tw, th * 0.4, '#f2ecdc', 'opacity=".7"');
        bx += tw + R(1, 3);
      } else {
        const bw = R(16, 24), bh = R(rh * 0.35, rh * 0.5), c = k.pick(['#c9a46a', '#e8d6a8', '#a8743a']);
        s += f(rect(bx, by - bh, bw, bh, vgrad(c, 0.05, -0.15)), 'grit') + rect(bx + 3, by - bh * 0.7, bw - 6, 2, '#5a3a1a', 'opacity=".5"');
        bx += bw + R(2, 5);
      }
    }
    s += f(rect(x, by, w, 5, vgrad('#7a5030', 0.2, -0.2)), 'wood') + rect(x, by + 5, w, 3, '#000', 'opacity=".25" filter="url(#b1)"');
  }
  return s;
}
// An envelope lying flat, seen from the front and above, with a red wax seal
function flatEnv(x, y, w, d, col = '#efe2bf', seal = true) {
  const o = d * 0.35;
  let s = rect(x, y, w, 2.6, shade(col, -0.3));
  s += f(`<path d="M${x} ${y}H${x + w}L${x + w + o} ${y - d}H${x + o}z" fill="${lg([[0, shade(col, -0.06)], [1, shade(col, 0.06)]], 0, 0, 1, 0)}"/>`, 'paper');
  s += `<path d="M${x + o} ${y - d}L${x + w / 2 + o / 2} ${y - d * 0.4}L${x + w + o} ${y - d}" stroke="${shade(col, -0.25)}" stroke-width=".8" fill="none"/>`;
  if (seal) s += `<ellipse cx="${x + w / 2 + o / 2}" cy="${y - d * 0.4}" rx="8" ry="4.6" fill="${ball('#a81a14')}"/><ellipse cx="${x + w / 2 + o / 2}" cy="${y - d * 0.4}" rx="4.6" ry="2.4" fill="none" stroke="#6a0a08" stroke-width=".7"/>`;
  return s;
}
// A school pupitre: tubular legs, a wooden seat and a writing board
const pupitre = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-2, 0, 22, 3, 0.35)}<path d="M-16 0V-24M12 0V-24M-16-24V-50M8-24L12-36" stroke="#4a4e52" stroke-width="2" fill="none"/>${f('<path d="M-20-26h34v-4h-34z" fill="#8a5a32"/><path d="M-18-52h12v-14h-12z" fill="#8a5a32"/><path d="M2-36h22l-2-4h-20z" fill="#9a6a3a"/>', 'wood')}</g>`;
// A row of joined waiting-room chairs on a metal beam
function waitChairs(x, y, n, s = 1, c = '#2a5a8a') {
  let g = shadow(n * 18, 0, n * 20, 3, 0.4) + `<path d="M6 0V-20M${n * 36 - 6} 0V-20" stroke="#5a5e62" stroke-width="3"/><path d="M0-20H${n * 36}" stroke="#7a8086" stroke-width="3"/>`;
  for (let i = 0; i < n; i++) {
    const cx = i * 36 + 2;
    g += `<path d="M${cx} -22h32l-3 5h-26z" fill="${vgrad(c, 0.15, -0.25)}"/><rect x="${cx + 3}" y="-52" width="26" height="28" rx="3" fill="${cyl(c, 0.3)}"/>`;
    for (let r = 0; r < 3; r++) for (let q = 0; q < 5; q++) g += `<circle cx="${cx + 8 + q * 4}" cy="${-46 + r * 6}" r=".9" fill="#000" opacity=".35"/>`;
  }
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
// A municipal garbage truck, facing right
function garbageTruck(x, y, s = 1) {
  const wheel = (wx) => `<circle cx="${wx}" cy="-10" r="11" fill="${k.rg([[0, '#3a3a3a'], [0.7, '#1a1a1a'], [1, '#0a0a0a']])}"/><circle cx="${wx}" cy="-10" r="5" fill="${k.rg([[0, '#e6e6e6'], [1, '#8a8e92']], 0.6, 0.4)}"/>`;
  let g = shadow(-6, 0, 92, 5, 0.55);
  g += rect(-96, -22, 176, 8, '#2a2c2e');
  g += f(`<path d="M-96-20V-78Q-96-84-90-84H28V-20z" fill="${lg([[0, '#f2f2ee'], [0.5, '#dcdcd6'], [1, '#a8aaa4']])}"/>`, 'grit', 'stain');
  g += `<path d="M-96-84L-108-70V-26L-96-20z" fill="${vgrad('#8a8e88', 0, -0.2)}"/>` + rect(-96, -50, 124, 9, '#2a7a3a') + rect(-96, -41, 124, 2, '#1f3a7a');
  for (let i = 0; i < 7; i++) g += `<path d="M${-88 + i * 17} -82v56" stroke="#000" stroke-width=".6" opacity=".12"/>`;
  g += f(`<path d="M30-20V-66Q30-72 36-72H58Q64-72 68-64L80-42V-20z" fill="${lg([[0, '#3a9a4a'], [0.5, '#2a7a3a'], [1, '#1a4a22']])}"/>`, 'grit');
  g += `<path d="M44-68H58Q62-68 64-62L72-46H44z" fill="${lg([[0, '#9ab8c8'], [0.5, '#3a5060'], [1, '#1a2530']], 0, 0, 1, 1)}"/>` + rect(74, -30, 6, 4, '#fff4d0') + rect(30, -26, 52, 4, '#1a1a1a');
  g += `<path d="M-100-74v-14" stroke="#e8a020" stroke-width="3"/><circle cx="-100" cy="-90" r="3" fill="#f0a020"/>`;
  g += wheel(-70) + wheel(-44) + wheel(56);
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
// Little houses for a town seen from far above: a box and a roof, lit from the right
function tinyHouse(x, y, w, h, wall, roof) {
  return rect(x, y - h, w, h, wall) + rect(x, y - h, w * 0.3, h, '#000', 'opacity=".22"') + `<path d="M${n1(x - 0.6)} ${n1(y - h)}L${n1(x + w / 2)} ${n1(y - h - h * 0.6)}L${n1(x + w + 0.6)} ${n1(y - h)}z" fill="${roof}"/>`;
}
// A plain wooden ballot box of the old kind: lid with a slot, brass hasp, a faded tag
function woodBallot(x, y, s = 1) {
  let g = shadow(0, 0, 40, 4, 0.5);
  g += f(`<path d="M-36 0V-46H36V0z" fill="${lg([[0, '#6a4a2a'], [0.6, '#8a6038'], [1, '#a8784a']], 0, 0, 1, 0)}"/>`, 'woodv', 'mt');
  g += f(`<path d="M-36-46L-28-56H44L36-46z" fill="${lg([[0, '#8a6a42'], [1, '#b8905a']], 0, 0, 1, 0)}"/>`, 'wood');
  g += `<path d="M36 0V-46L44-56V-10z" fill="${vgrad('#5a3a1e', 0, -0.2)}"/>`;
  g += `<path d="M-6-51h22" stroke="#1a0e06" stroke-width="2.4"/>`;
  g += rect(-4, -40, 8, 12, cyl('#b8903a', 0.4)) + `<circle cx="0" cy="-32" r="1.2" fill="#3a2a10"/>`;
  for (const cx of [-36, 30]) g += rect(cx, -46, 6, 6, '#a8803a', 'opacity=".85"') + rect(cx, -6, 6, 6, '#a8803a', 'opacity=".85"');
  g += f(rect(-28, -24, 22, 14, '#e6dcc0', 'transform="rotate(-4 -17 -17)"'), 'paper', 'stain');
  // dust on the lid
  g += `<path d="M-34-47L-27-55H43L36-47z" fill="#e8e0d0" opacity=".28" filter="url(#b05)"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
// A steel storage rack: uprights and shelves
function rack(x0, x1, top, bot, levels) {
  let s = '';
  for (const ux of [x0, x1 - 5]) s += rect(ux, top, 5, bot - top, cyl('#5a5e5a', 0.35)) + Array.from({ length: Math.floor((bot - top) / 6) }, (_, i) => `<circle cx="${ux + 2.5}" cy="${top + 3 + i * 6}" r=".8" fill="#1a1a1a"/>`).join('');
  for (const ly of levels) s += rect(x0 - 2, ly, x1 - x0 + 4, 5, vgrad('#6a6e68', 0.2, -0.2)) + rect(x0, ly + 5, x1 - x0, 4, '#000', 'opacity=".3" filter="url(#b1)"');
  return s;
}
// A black lawyer's robe on a wooden hanger, hanging from a hook
function robe(x, y, s = 1) {
  let g = `<circle cx="0" cy="-4" r="2.6" fill="${ball('#b8903a')}"/><path d="M0-2v8" stroke="#8a8e92" stroke-width="1.4"/><path d="M0 6q4 0 3 4" stroke="#8a8e92" stroke-width="1.2" fill="none"/>`;
  g += `<path d="M-60 0L-28 22H28L60 0" stroke="#3a2a1a" stroke-width="5" fill="none" transform="translate(0 6) scale(.6)"/>`;
  g += `<path d="M-22 18Q-36 22-44 40L-58 128Q-52 134-44 130L-34 70L-38 180Q0 190 38 180L34 70L44 130Q52 134 58 128L44 40Q36 22 22 18Q12 26 0 26Q-12 26-22 18z" fill="${lg([[0, '#0e0e10'], [0.55, '#1f1f24'], [0.8, '#34343a'], [1, '#18181c']], 0, 0, 1, 0)}"/>`;
  for (const fx of [-24, -12, 0, 12, 24]) g += `<path d="M${fx} ${40 + Math.abs(fx) * 0.3}Q${fx + 3} 110 ${fx * 1.1} 182" stroke="#000" stroke-width="2" opacity=".45" fill="none"/><path d="M${fx + 3} ${44 + Math.abs(fx) * 0.3}Q${fx + 6} 110 ${fx * 1.1 + 4} 182" stroke="#55555c" stroke-width=".8" opacity=".5" fill="none"/>`;
  g += `<path d="M-12 22Q0 32 12 22" stroke="#2a2a30" stroke-width="3" fill="none"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-12, 186, 50, 6, 0.2)}${g}</g>`;
}
// A bond certificate: cream paper with a green guilloche border and lines
function bond(col = '#2a6a4a') {
  let s = `<rect x="2" y="3" width="110" height="70" fill="#000" opacity=".3" filter="url(#b2)"/>` + f(`<rect width="110" height="70" fill="${lg([[0, '#f6f0dc'], [1, '#e6dcc0']], 0, 0, 1, 1)}"/>`, 'paper');
  s += `<rect x="4" y="4" width="102" height="62" fill="none" stroke="${col}" stroke-width="3" stroke-dasharray="1.2 .8"/><rect x="8" y="8" width="94" height="54" fill="none" stroke="${col}" stroke-width=".8"/>`;
  s += rect(30, 13, 50, 4, col, 'opacity=".85"') + [24, 30, 36, 42].map((ly) => rect(16, ly, 78 - (ly % 12) * 2, 1.4, '#4a4a4a', 'opacity=".5"')).join('');
  s += `<circle cx="88" cy="52" r="7" fill="none" stroke="${col}" stroke-width="1.2"/><circle cx="88" cy="52" r="4" fill="${col}" opacity=".25"/>`;
  return s;
}

// A Hispaniolan pine seen at a distance: a tall straight trunk and a loose crown of needle tufts near the top
function farPine(x, y, h, c = '#2a4a22') {
  let s = shadow(x - h * 0.08, y, h * 0.12, h * 0.02, 0.3) + `<path d="M${n1(x)} ${n1(y)}L${n1(x + h * 0.01)} ${n1(y - h * 0.97)}" stroke="#5a4030" stroke-width="${n1(Math.max(0.7, h * 0.035))}"/>`;
  let tufts = '';
  for (let i = 0; i < 7; i++) {
    const t = 0.5 + i * 0.075, yy = y - h * t, w = h * (0.2 - i * 0.022) * R(0.75, 1.2), side = i % 2 ? 1 : -1;
    tufts += `<ellipse cx="${n1(x + side * w * 0.3)}" cy="${n1(yy)}" rx="${n1(w * 0.75)}" ry="${n1(h * 0.05)}" fill="${shade(c, R(-0.12, 0.05))}"/><ellipse cx="${n1(x + side * w * 0.3 + w * 0.2)}" cy="${n1(yy - h * 0.018)}" rx="${n1(w * 0.4)}" ry="${n1(h * 0.025)}" fill="${shade(c, 0.22)}"/>`;
  }
  tufts += `<ellipse cx="${n1(x)}" cy="${n1(y - h)}" rx="${n1(h * 0.05)}" ry="${n1(h * 0.06)}" fill="${c}"/>`;
  return s + (h > 30 ? `<g filter="url(#leafy)">${tufts}</g>` : tufts);
}

// Two gold wedding rings, one lying flat and one standing against it
function goldRings(x, y, s = 1) {
  const g = () => lg([[0, '#8a6a20'], [0.45, '#f6e08a'], [0.7, '#c9a040'], [1, '#7a5a18']], 0, 0, 1, 0);
  return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(4, 1, 16, 2.4, 0.45)}<ellipse cx="0" cy="-1.6" rx="8" ry="3.2" fill="none" stroke="${g()}" stroke-width="2.6"/><ellipse cx="12" cy="-8" rx="5.4" ry="7.4" fill="none" stroke="${g()}" stroke-width="2.4" transform="rotate(14 12 -8)"/><path d="M14.5-14.4q3 2 2.4 6" stroke="#fff8d0" stroke-width=".7" fill="none"/><path d="M3-4.4q3 0 4.6 1.4" stroke="#fff8d0" stroke-width=".6" fill="none"/></g>`;
}

module.exports = {
  // Constitución: an old leather-bound book open on a wooden lectern in a plaza with royal palms at golden hour, a blue-and-red ribbon hanging from it
  'constitucion-dominicana': ['golden', () => {
    let tiles = ''; for (let i = -14; i <= 14; i++) tiles += `<path d="M${240 + i * 14} 214L${240 + i * 64} 300" stroke="#5a4a3a" stroke-width=".6" opacity=".22"/>`;
    for (let yy = 218, s = 4; yy < 300; s *= 1.3, yy += s) tiles += `<path d="M0 ${n1(yy)}H480" stroke="#5a4a3a" stroke-width=".6" opacity=".22"/>`;
    return k.sky() + k.cloud(120, 74, 130, 30) + k.cloud(300, 46, 80, 20) + k.cordillera(176)
      + k.ground(212, 'concrete') + tiles
      + k.building({ x: 60, y: 220, w: 140, h: 44, paint: '#e2c48e', roof: 'tile', rh: 14, win: 'persiana', winCol: '#6a4a2e', nwin: 3 })
      + k.building({ x: 300, y: 218, w: 120, h: 48, paint: '#efe0c4', roof: 'tile', rh: 14, win: 'persiana', winCol: '#3a6a8a', nwin: 3 })
      + k.palma(150, 230, 0.62) + k.palma(342, 228, 0.58)
      + k.palma(40, 266, 1.15) + k.palma(446, 262, 1.1)
      + lectern(240, 286, 1.35) + k.owl(330, 290, 0.42, true);
  }],
  // Código Civil: on a wooden table, the thick civil-code volumes, two wedding rings, a ring of house keys and a deed; a window behind
  'codigo-civil': ['indoor', () => k.room({ wall: '#e4d6b8', floorY: 300, skirting: false })
    + k.wallWindow(236, 30, 130, 112, k.sky() + k.cloud(300, 64, 60, 16) + k.cordillera(118) + k.ground(124, 'grass') + k.building({ x: 262, y: 150, w: 60, h: 36, paint: '#f0b26a', roof: 'zinc', rh: 12 }) + k.palma(340, 160, 0.6), '#f4efe6', '#3a7a6a')
    + deskTop(196, '#5e3a20')
    + tome(34, 270, 160, 24, '#5a1a14', 'CÓDIGO CIVIL') + tome(42, 246, 148, 22, '#1f3a5a', 'CÓDIGO CIVIL') + tome(38, 224, 154, 22, '#2f4a2a', 'CÓDIGO CIVIL')
    + flatPaper(222, 224, 96, 110, -6, { lines: 10, sig: true, stamp: '#2a4a8a' }, 0.4)
    + goldRings(342, 278, 2.2) + k.keys(388, 236, 1.3, 14)
    + k.owl(452, 266, 0.42, true)],
  // Código de Comercio: an old merchant's counter with the ledger open, brass scales, sacks of coffee and cacao, shelves of jars behind
  'codigo-de-comercio': ['indoor', () => k.room({ wall: '#d6c29c', floorY: 250, floor: 'tile', floorCol: '#a8683e' })
    + jarShelves(150, 24, 330, 140, 3)
    + counter(160, 480, 186, 262, '#6a4222')
    + k.openBook(212, 150, 124, 34, '#2a3a2a') + k.pen(300, 182, 34, -12)
    + k.scales(420, 184, 0.62)
    + k.sack(118, 284, 1.45, '#a8865a', 'CACAO') + k.sack(52, 294, 1.55, '#bca070', 'CAFÉ')
    + k.owl(118, 222, 0.42)],
  // Código de Procedimiento Civil: a courthouse corridor, a bench piled with tied case files, the wall clock and tall doors
  'codigo-de-procedimiento-civil': ['indoor', () => k.room({ wall: '#e6dbc2', floorY: 240, floor: 'tile', floorCol: '#bdb3a2', wainscot: '#5e4028' })
    + tallDoor(46, 240, 104, 180) + k.signBoard(66, 34, 64, 13, 'SALA 2', { posts: false, size: 8, fg: '#2a2a2a' })
    + tallDoor(400, 240, 104, 180)
    + k.clock(284, 74, 20, [10, 40])
    + k.bench(196, 270, 150, 1.3)
    + k.expediente(206, 236, 86, 14, -1) + k.expediente(212, 222, 80, 14, 2) + k.expediente(204, 208, 86, 14, -2) + k.expediente(220, 195, 74, 13, 3)
    + k.expediente(298, 236, 62, 14, 1, '#8ab0c8') + k.expediente(300, 222, 58, 14, -3, '#e0cc96')
    + k.owl(378, 250, 0.42, true)],
  // Ley 47-25 de Contrataciones Públicas: sealed bid envelopes stacked on an office table beside a locked box marked OFERTAS
  'ley-47-25-contrataciones-publicas': ['indoor', () => {
    let env = ''; for (let i = 0; i < 6; i++) env += flatEnv(46 + R(-3, 3), 270 - i * 5, 150, 34, i % 2 ? '#efe2bf' : '#e6d6ae', i === 5);
    const bx = 262, by = 272, bw = 150, bh = 92;
    const box = shadow(bx + bw / 2 - 8, by + 2, bw / 2 + 10, 5, 0.5)
      + `<path d="M${bx} ${by - bh}L${bx + 14} ${by - bh - 20}H${bx + bw + 14}L${bx + bw} ${by - bh}z" fill="${lg([[0, '#6a7a86'], [1, '#9aaab4']], 0, 0, 1, 0)}"/>`
      + `<path d="M${bx + 40} ${by - bh - 8}h66l3-5h-66z" fill="#141a1e"/>`
      + f(rect(bx, by - bh, bw, bh, lg([[0, '#5a6a76'], [0.7, '#7a8a96'], [1, '#4a5864']], 0, 0, 1, 0)), 'grit', 'mt')
      + `<path d="M${bx + bw} ${by - bh}L${bx + bw + 14} ${by - bh - 20}V${by - 20}L${bx + bw} ${by}z" fill="${vgrad('#3e4a54', 0, -0.2)}"/>`
      + rect(bx + 30, by - bh + 20, 90, 22, '#f2ecdc') + rect(bx + 30, by - bh + 20, 90, 22, 'none', 'stroke="#2a2a2a" stroke-width=".8"')
      + label(bx + 75, by - bh + 36, 'OFERTAS', 13, '#1f2a3a')
      + k.padlock(bx + 75, by - 18, 1.1);
    return k.room({ wall: '#dcdfda', floorY: 300, skirting: false })
      + k.calendar(60, 34, 70, 80, [2, 4]) + k.cabinet(390, 182, 70, 150)
      + deskTop(186, '#8a6a46')
      + env + box + k.pen(200, 280, 40, -8, '#1f3a7a')
      + k.owl(352, 168, 0.42, true);
  }],
  // Ley 74-25, Código Penal: a quiet cell-block corridor in one-point perspective, barred cells on both sides,
  // a high barred window at the far end throwing a shaft of light along the polished floor; calm, empty
  'ley-74-25-codigo-penal': ['indoor', () => {
    const VX = 250, VY = 142, HW = 262, CE = -168, FL = 168, ZB = 3.4;
    const px = (side, z) => n1(VX + (side * HW) / z), py = (yo, z) => n1(VY + yo / z);
    const quad = (side, z0, z1, y0, y1) => `M${px(side, z0)} ${py(y0, z0)}L${px(side, z1)} ${py(y0, z1)}L${px(side, z1)} ${py(y1, z1)}L${px(side, z0)} ${py(y1, z0)}z`;
    // shell: ceiling, floor, the two walls (cream above, green-grey below), the back wall
    let s = rect(0, 0, 480, 300, '#3a3a34');
    s += f(`<path d="M${px(-1, 0.9)} ${py(CE, 0.9)}H${px(1, 0.9)}L${px(1, ZB)} ${py(CE, ZB)}H${px(-1, ZB)}z" fill="${vgrad('#bdb7a6', -0.25, 0.05)}"/>`, 'stain', 'grit');
    s += f(`<path d="M${px(-1, 0.9)} ${py(FL, 0.9)}H${px(1, 0.9)}L${px(1, ZB)} ${py(FL, ZB)}H${px(-1, ZB)}z" fill="${lg([[0, '#8e8a80'], [1, '#6e6a62']])}"/>`, 'mt', 'grit');
    for (const side of [-1, 1]) {
      const lit = side < 0 ? 0.04 : -0.1;
      s += f(`<path d="${quad(side, 0.9, ZB, CE, 40)}" fill="${shade('#d6ceb6', lit)}"/>`, 'stain', 'mt', 'grit');
      s += f(`<path d="${quad(side, 0.9, ZB, 40, FL)}" fill="${shade('#6f8478', lit)}"/>`, 'mt', 'grit', 'peel');
      s += `<path d="M${px(side, 0.9)} ${py(40, 0.9)}L${px(side, ZB)} ${py(40, ZB)}" stroke="#3e4a42" stroke-width="2"/>`;
    }
    // floor joints running back, and cross joints closing up with distance
    for (let i = -6; i <= 6; i++) s += `<path d="M${n1(VX + i * 90)} 310L${n1(VX + (i * 90) / ZB)} ${py(FL, ZB)}" stroke="#2a2824" stroke-width=".6" opacity=".25"/>`;
    for (let z = 1; z < ZB; z += 0.35) s += `<path d="M${px(-1, z)} ${py(FL, z)}H${px(1, z)}" stroke="#2a2824" stroke-width=".6" opacity=".2"/>`;
    // the back wall with its high barred window and a steel door
    const bx0 = px(-1, ZB), bx1 = px(1, ZB), by0 = py(CE, ZB), by1 = py(FL, ZB);
    s += f(rect(bx0, by0, bx1 - bx0, by1 - by0, vgrad('#d0c8b0', 0, -0.1)), 'stain', 'grit') + rect(bx0, VY + 40 / ZB, bx1 - bx0, by1 - VY - 40 / ZB, '#5f7468');
    s += rect(232, 116, 40, by1 - 116, vgrad('#4a5450', 0.05, -0.2)) + rect(236, 120, 32, 10, '#22282a') + `<circle cx="265" cy="${n1((116 + by1) / 2 + 4)}" r="1.4" fill="#c9ced2"/>`;
    s += rect(212, 98, 80, 10, '#f2ecdc') + label(252, 106, 'PABELLÓN B', 7, '#2a2a2a');
    s += k.wallWindow(272, 64, 46, 26, k.sky() + k.cloud(300, 74, 40, 10), '#b8ae9a', null) + k.barsOver(272, 64, 46, 26, 5);
    // the shaft of light from the far window, spreading down the corridor to a bright patch on the floor
    s += `<path d="M272 90H318L360 262H170z" fill="#fff2d0" opacity=".16" filter="url(#b8)"/>`;
    s += `<path d="M196 216H330L366 270H150z" fill="#fff0c8" opacity=".32" filter="url(#b5)"/>`;
    for (let i = 0; i < 5; i++) s += `<path d="M${n1(206 + i * 28)} 218L${n1(186 + i * 40)} 268" stroke="#2a2418" stroke-width="3.6" opacity=".18" filter="url(#b1)"/>`;
    // reflections of the light on the polished floor
    s += `<ellipse cx="295" cy="${py(FL, ZB) + 4}" rx="34" ry="3" fill="#fff6dc" opacity=".35" filter="url(#b2)"/>`;
    // three cells a side: a dark opening, a bunk glimpsed inside, then the bars on the wall plane
    for (const side of [-1, 1]) for (const [z0, z1] of [[0.92, 1.42], [1.6, 2.15], [2.32, 2.85]]) {
      s += `<path d="${quad(side, z0, z1, -112, FL)}" fill="${lg([[0, '#1a1c1a'], [1, '#2e302a']])}"/>`;
      s += `<path d="${quad(side, z0 + 0.04, z1 - 0.04, 52, 66)}" fill="${side < 0 ? '#5a5448' : '#4a463c'}" opacity=".9"/>`;
      s += `<path d="${quad(side, z0 + 0.04, z1 - 0.04, 66, 72)}" fill="#1a1a16" opacity=".6"/>`;
      s += `<path d="M${px(side, z0)} ${py(-112, z0)}L${px(side, z1)} ${py(-112, z1)}" stroke="#2a2c2c" stroke-width="${n1(5 / z0)}"/>`;
      const n = Math.round(9 * (z1 - z0) / 0.5);
      for (let i = 0; i <= n; i++) {
        const z = 1 / (1 / z0 + ((1 / z1 - 1 / z0) * i) / n), x = px(side, z), w = n1(3.4 / z);
        s += rect(x - w / 2, py(-112, z), w, py(FL, z) - py(-112, z), '#24272a') + rect(x - w / 2 + (side < 0 ? w * 0.55 : 0), py(-112, z), w * 0.35, py(FL, z) - py(-112, z), '#7a8288', 'opacity=".7"');
      }
      for (const yo of [-60, 100]) s += `<path d="M${px(side, z0)} ${py(yo, z0)}L${px(side, z1)} ${py(yo, z1)}" stroke="#2a2c2e" stroke-width="${n1(4 / z0)}"/>`;
    }
    // ceiling lamps along the middle, and their glow
    for (const z of [1.25, 1.9, 2.7]) s += `<ellipse cx="${VX}" cy="${py(CE + 6, z)}" rx="${n1(70 / z)}" ry="${n1(16 / z)}" fill="#fff6dc" opacity=".22" filter="url(#b5)"/>` + rect(VX - 34 / z, py(CE + 4, z), 68 / z, 6 / z, '#f6f2e2');
    s += `<rect width="480" height="300" fill="${lg([[0, '#000', 0.25], [0.5, '#000', 0], [1, '#000', 0.15]], 0, 0, 1, 0)}"/>`;
    return s + k.owl(302, 286, 0.44, true);
  }],
  // Ley 82-25 de Bien de Familia: a modest family house with a porch, plants and laundry, behind a fence with a padlocked gate
  'ley-82-25-bien-de-familia': ['morning', () => {
    const hx = 150, hw = 176, top = 172;
    const porch = `<path d="M${hx - 14} ${top + 10}H${hx + hw + 14}l-4 12H${hx - 10}z" fill="${vgrad('#a8b0b6', 0.1, -0.2)}"/>` + Array.from({ length: 26 }, (_, i) => `<path d="M${hx - 12 + i * 7.6} ${top + 10}v12" stroke="#000" stroke-width=".5" opacity=".25"/>`).join('')
      + rect(hx - 10, top + 22, hw + 20, 4, '#000', 'opacity=".25" filter="url(#b1)"')
      + [hx - 6, hx + 54, hx + hw - 54, hx + hw + 2].map((px) => rect(px, top + 22, 5, 54, cyl('#e8e0cc', 0.3))).join('')
      + f(rect(hx - 14, top + 74, hw + 28, 6, vgrad('#c9c2b2')), 'grit');
    const gate = rect(188, 238, 12, 50, vgrad('#ece4d0', 0.05, -0.15)) + rect(274, 238, 12, 50, vgrad('#ece4d0', 0.05, -0.15)) + rect(186, 235, 16, 4, '#f6f0e2') + rect(272, 235, 16, 4, '#f6f0e2')
      + Array.from({ length: 18 }, (_, i) => `<path d="M${202 + i * 4} 286V248" stroke="#1f2224" stroke-width="1.2"/>`).join('') + `<path d="M200 250H274M200 284H274M237 248V286" stroke="#1f2224" stroke-width="2"/><path d="M210 262q8-10 16 0q8 10 16 0q8-10 16 0" stroke="#1f2224" stroke-width="1" fill="none"/>`
      + k.padlock(240, 278, 0.75);
    return k.sky() + k.cloud(90, 60, 120, 28) + k.cloud(330, 40, 80, 20) + k.cordillera(172) + k.ground(214, 'grass')
      + k.mango(62, 238, 0.85, true)
      + k.building({ x: hx, y: top + 78, w: hw, h: 78, paint: '#9ccfc0', roof: 'zinc', rh: 24, win: 'persiana', winCol: '#2a6a8a', nwin: 3 })
      + porch + k.mecedora(206, top + 76, 0.55) + k.pottedPlant(hx + 12, top + 76, 0.75) + k.pottedPlant(hx + hw - 10, top + 76, 0.7)
      + k.clothesline(360, 456, 202)
      + k.croton(130, 340, 262)
      + k.verja(0, 188, 286, 16, '#e6ddc8') + k.verja(286, 480, 286, 16, '#e6ddc8') + gate
      + k.blades(286, 300, 60)
      + k.owl(194, 236, 0.42);
  }],
  // Ley 97-25, Código Procesal Penal: a courtroom with the judge's bench and gavel, microphones, the witness stand and the wooden railing
  'ley-97-25-codigo-procesal-penal': ['indoor', () => {
    let rail = shadow(240, 300, 260, 4, 0.3);
    for (let x = 6; x < 480; x += 14) rail += `<path d="M${x - 2.4} 300V270Q${x - 4} 266 ${x} 264Q${x + 4} 266 ${x + 2.4} 270V300z" fill="${cyl('#6a3e1e', 0.45)}"/>`;
    rail += f(rect(0, 256, 480, 9, vgrad('#7a4a24', 0.2, -0.3)), 'wood');
    const dais = f(`<path d="M214 136L222 126H470L462 136z" fill="${lg([[0, '#6a3e1e'], [1, '#9a6a3a']], 0, 0, 1, 0)}"/>`, 'wood') + counter(214, 462, 136, 236, '#5a3418', 0);
    const witness = counter(36, 140, 178, 236, '#62391c', 0) + f(rect(32, 172, 112, 7, vgrad('#7a4a24', 0.2, -0.2)), 'wood');
    return k.room({ wall: '#e4d4b4', floorY: 236, floor: 'wood', wainscot: '#4e321c' })
      + f(rect(250, 26, 180, 96, vgrad('#5a3418', 0.05, -0.2)), 'woodv') + `<rect x="258" y="34" width="164" height="80" fill="none" stroke="#c9a85a" stroke-width="1.2" opacity=".6"/>`
      + `<path d="M316 126V84Q316 74 326 74H354Q364 74 364 84V126z" fill="${lg([[0, '#1a1210'], [0.6, '#3a2418'], [1, '#22160e']], 0, 0, 1, 0)}"/>`
      + dais + k.gavel(286, 132, 1.25) + k.mic(392, 132, 0.95) + flatPaper(330, 120, 40, 30, 4, { lines: 5 }, 0.3)
      + witness + k.mic(118, 176, 0.7)
      + rail + k.owl(92, 258, 0.42);
  }],
  // Ley 2-23 de Casación: a large neoclassical court building with columns and wide steps, in the morning
  'ley-2-23-casacion': ['morning', () => {
    const x0 = 116, x1 = 364, floor = 214, ent = 124;
    let b = '';
    // side wings
    for (const [wx, ww] of [[40, 80], [360, 80]]) b += f(rect(wx, 146, ww, 90, vgrad('#e6dcc6', 0.05, -0.15)), 'mt', 'grit') + rect(wx - 3, 140, ww + 6, 7, vgrad('#f2ead8')) + [0, 1].map((r) => [0, 1, 2].map((c) => k.windowEl(wx + 10 + c * 24, 158 + r * 36, 12, 24, 'glass', '#3a5a6a', '#f2ead8')).join('')).join('');
    b += k.cast(40, 236, 120, 30, 0.2);
    // the dark wall behind the columns, with doors
    b += rect(x0 + 6, ent + 6, x1 - x0 - 12, floor - ent - 6, vgrad('#7a6e5a', -0.1, -0.35)) + [0, 1, 2].map((i) => rect(x0 + 44 + i * 70, 164, 22, 50, vgrad('#3a2a1a'))).join('');
    // columns
    for (let i = 0; i < 8; i++) { const cx = x0 + 12 + i * ((x1 - x0 - 24) / 7); b += shadow(cx - 6, floor, 6, 2, 0.3) + rect(cx - 6, ent + 10, 12, floor - ent - 12, cyl('#f2ecdc', 0.35)) + rect(cx - 8, ent + 6, 16, 5, vgrad('#ece4d0')) + rect(cx - 8, floor - 4, 16, 4, vgrad('#e2dac6')); for (let fl = -3; fl <= 3; fl += 2) b += `<path d="M${cx + fl} ${ent + 12}V${floor - 5}" stroke="#000" stroke-width=".4" opacity=".18"/>`; }
    // entablature and pediment
    b += f(rect(x0 - 6, ent - 8, x1 - x0 + 12, 16, vgrad('#efe6d2', 0.05, -0.12)), 'grit') + `<path d="M${x0 - 8} ${ent - 8}L${(x0 + x1) / 2} ${ent - 46}L${x1 + 8} ${ent - 8}z" fill="${vgrad('#ece2cc', 0.08, -0.08)}"/><path d="M${x0 + 10} ${ent - 11}L${(x0 + x1) / 2} ${ent - 39}L${x1 - 10} ${ent - 11}z" fill="#d6ccb4"/><path d="M${x0 - 10} ${ent - 8}L${(x0 + x1) / 2} ${ent - 48}L${x1 + 10} ${ent - 8}" stroke="#f6f0e0" stroke-width="3" fill="none"/>`;
    b += label((x0 + x1) / 2, ent + 3.5, 'PALACIO DE JUSTICIA', 8, '#5a5040', 'letter-spacing="1.2"');
    // the wide steps
    for (let i = 0; i < 7; i++) { const sy = floor + i * 3.8, inset = 10 - i * 4; b += f(rect(x0 + inset - i * 2, sy, x1 - x0 - 2 * inset + i * 4, 4, vgrad('#e8e0ce', 0.1, -0.2)), 'grit') + rect(x0 + inset - i * 2, sy + 3.4, x1 - x0 - 2 * inset + i * 4, 0.8, '#000', 'opacity=".2"'); }
    return k.sky() + k.cloud(110, 56, 120, 26) + k.cloud(380, 72, 90, 22) + k.cordillera(184) + k.ground(222, 'concrete')
      + b + k.palma(18, 262, 1.2) + k.palma(462, 258, 1.15) + k.shrubs(30, 116, 244) + k.shrubs(364, 450, 244)
      + k.owl(300, 244, 0.42, true);
  }],
  // Ley 20-23 del Régimen Electoral: a school classroom used as a polling place, seen close: the clear ballot box with
  // folded ballots and a cardboard voting booth standing on the table, the chalkboard and pennants behind
  'ley-20-23-regimen-electoral': ['indoor', () => {
    const bt = 214;
    const booth = shadow(360, bt, 84, 5, 0.45)
      + f(`<path d="M300 ${bt}L304 92H414L418 ${bt}z" fill="${lg([[0, '#a8824e'], [0.6, '#c49c62'], [1, '#d6b078']], 0, 0, 1, 0)}"/>`, 'grit', 'mt')
      + f(`<path d="M304 92L268 112V${bt + 6}L300 ${bt}z" fill="${vgrad('#8a6638', 0.04, -0.2)}"/><path d="M414 92L452 110V${bt + 8}L418 ${bt}z" fill="${vgrad('#d9b47c', 0.06, -0.1)}"/>`, 'grit')
      + `<path d="M304 92H414L420 99H298z" fill="#e0be86"/><path d="M359 99V${bt}" stroke="#8a6a3a" stroke-width=".8" opacity=".5"/><path d="M304 92L268 112" stroke="#6a4a24" stroke-width="1"/>`
      + rect(334, 112, 50, 18, '#f2ecdc') + rect(334, 112, 50, 18, 'none', 'stroke="#1f3a7a" stroke-width="1"') + label(359, 125.5, 'VOTO', 12, '#1f3a7a');
    let ballots = ''; for (let i = 0; i < 5; i++) ballots += flatPaper(36 + i * 1.5, 206 - i * 2.2, 70, 50, -4 + i * 2, { lines: 5, title: true }, 0.4);
    return k.room({ wall: '#efe2bf', floorY: 284, floor: 'tile', floorCol: '#cbb89c', wainscot: '#5a8a84' })
      + k.chalkboard(22, 40, 196, 104, 'MESA 12') + k.pennants(-10, 490, 12, ['#c8141e', '#f2ecdc', '#1f3a7a', '#e8c030', '#2a8a4a'])
      + k.wallWindow(392, 40, 66, 80, k.sky() + k.ground(104, 'dirt') + k.flamboyan(424, 126, 0.5), '#f4efe6', '#3a7a8a')
      + k.table(6, 236, 468, { depth: 46, col: '#8a6038', front: 16 })
      + k.ballotBox(184, bt + 2, 2.1) + booth + ballots + k.pencil(232, 228, 50, -8)
      + k.owl(250, bt + 4, 0.42, true);
  }],
  // Ley 4-23 de los Actos del Estado Civil: the civil registry desk with the big open registry book, a rubber stamp, ink pad and pen; old registers behind
  'ley-4-23-actos-del-estado-civil': ['indoor', () => {
    let reg = rect(30, 150, 420, 6, vgrad('#7a5030', 0.2, -0.2)) + rect(30, 156, 420, 4, '#000', 'opacity=".25" filter="url(#b1)"');
    for (let x = 40, i = 0; x < 360; i++) { const w = R(18, 24), h = R(56, 66), c = k.pick(['#2a4a3a', '#5a1a14', '#1f3a5a', '#3a2a1a', '#4a3a1a']); reg += rect(x, 150 - h, w, h, cyl(c, 0.35)) + rect(x + 3, 150 - h + 10, w - 6, 12, '#e6dcc0', 'opacity=".85"') + `<text x="${n1(x + w / 2)}" y="${n1(150 - h + 19)}" font-family="DejaVu Sans" font-size="5" fill="#2a2a2a" text-anchor="middle">${1961 + i * 4}</text><path d="M${n1(x)} ${n1(150 - h + 30)}h${n1(w)}M${n1(x)} ${n1(150 - 8)}h${n1(w)}" stroke="#c9a85a" stroke-width=".8"/>`; x += w + R(0.5, 2); }
    let ledger = k.openBook(70, 206, 250, 62, '#1f3a2a');
    for (const px of [84, 110, 150, 214, 238, 280]) ledger += `<path d="M${px} ${210}V${266}" stroke="#a8323a" stroke-width=".6" opacity=".55"/>`;
    for (let i = 0; i < 9; i++) ledger += `<path d="M${n1(88 + R(0, 6))} ${n1(216 + i * 5.6)}q6-3 10 0t10-1t9 1" stroke="#1f3a8a" stroke-width=".7" fill="none" opacity=".8"/><path d="M${n1(220 + R(0, 6))} ${n1(218 + i * 5.6)}q6-3 10 0t12 0" stroke="#1f3a8a" stroke-width=".7" fill="none" opacity=".75"/>`;
    return k.room({ wall: '#e2ddd0', floorY: 300, skirting: false })
      + reg + deskTop(184, '#7a5030')
      + ledger + k.ribbon(193, 268, 20, '#7a1a14', '#7a1a14')
      + k.stampTool(366, 262, 1.35, '#1f3a7a') + k.pen(340, 290, 52, -8, '#1f2a5a')
      + flatPaper(350, 212, 70, 70, 8, { lines: 6, stamp: '#1f3a7a' }, 0.4)
      + k.owl(410, 150, 0.42, true);
  }],
  // Ley 368-22 de Ordenamiento Territorial: an elevated view over a valley town, the river, tidy blocks of houses, patchwork fields and the mountains
  'ley-368-22-ordenamiento-territorial': ['noon', () => {
    const hz = 130, X = (u, y) => 240 + (u - 0.5) * (560 + (y - hz) * 5);
    let fields = f(rect(0, hz, 480, 300 - hz, lg([[0, '#8aa070'], [1, '#5a7a32']])), 'mt');
    const rows = 11, cols = 9, Y = (j) => hz + 170 * (j / rows) ** 1.45;
    const pal = ['#6f8f3a', '#86a244', '#a8b45a', '#5a7a2a', '#8a6a44', '#9a8a4a', '#4c6b28', '#b8b070'];
    const town = new Set(['4,3', '4,4', '5,3', '5,4', '5,5', '6,4', '6,5', '3,4', '6,3']);
    let houses = '';
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const y0 = Y(j), y1 = Y(j + 1), u0 = i / cols, u1 = (i + 1) / cols, g = 0.6 + (y1 - hz) * 0.02;
      const key = `${j},${i}`;
      if (town.has(key)) {
        fields += `<path d="M${n1(X(u0, y0) + g)} ${n1(y0 + g)}L${n1(X(u1, y0) - g)} ${n1(y0 + g)}L${n1(X(u1, y1) - g)} ${n1(y1 - g)}L${n1(X(u0, y1) + g)} ${n1(y1 - g)}z" fill="#b8aa90"/>`;
        const hs = 2.2 + (y1 - hz) * 0.05;
        for (let r = 0; r < 3; r++) { const yy = y0 + (y1 - y0) * (0.4 + r * 0.3); for (let q = 0; q < 6; q++) { const uu = u0 + (u1 - u0) * (0.08 + q * 0.15); if (k.rnd() < 0.12) continue; houses += tinyHouse(X(uu, yy), yy, hs * R(1, 1.5), hs, k.pick(['#f2ecde', '#e8c890', '#9ad0c0', '#f0b090', '#e8e0a0', '#c8d8e8']), k.pick(['#9aa3aa', '#a8552e', '#8a929a', '#b8603a'])); } }
      } else fields += `<path d="M${n1(X(u0, y0))} ${n1(y0)}L${n1(X(u1, y0))} ${n1(y0)}L${n1(X(u1, y1))} ${n1(y1)}L${n1(X(u0, y1))} ${n1(y1)}z" fill="${k.pick(pal)}" stroke="#3a4a1e" stroke-width="${n1(0.4 + (y1 - hz) * 0.012)}" stroke-opacity=".7"/>`;
    }
    for (let j = 1; j < rows; j++) { const y = Y(j); for (let i = 0; i < 26; i++) houses += `<circle cx="${n1(X(R(0, 1), y))}" cy="${n1(y + R(-0.5, 0.5))}" r="${n1(0.6 + (y - hz) * 0.02)}" fill="#2f4a1c" opacity=".8"/>`; }
    // church tower in the town
    houses += rect(X(0.52, Y(5.5)) - 3, Y(5.5) - 16, 6, 16, '#f2ecde') + `<path d="M${n1(X(0.52, Y(5.5)) - 4)} ${n1(Y(5.5) - 16)}l4 -7 4 7z" fill="#8a929a"/>`;
    const riv = `M290 ${hz}C280 150 330 160 300 182S190 214 210 240S120 280 90 305`;
    return k.sky() + k.cloud(100, 50, 120, 24) + k.cloud(360, 70, 90, 20)
      + k.range({ base: 112, peaks: [[100, 50, 80], [330, 64, 100]], amp: 8, col: '#8aa0b4', haze: 0.5 })
      + k.range({ base: 132, peaks: [[40, 22, 80], [420, 28, 90]], amp: 6, col: '#6a8a6a', trees: 160, haze: 0.4 })
      + fields + `<path d="${riv}" stroke="#2f4a1c" stroke-width="16" fill="none" opacity=".5" filter="url(#b2)"/>` + k.river(riv, 10) + houses
      + rect(0, hz - 4, 480, 40, lg([[0, '#e4edf2', 0.6], [1, '#e4edf2', 0]]))
      + f(`<path d="M300 300Q330 262 400 252T480 244V300z" fill="${lg([[0, '#5a7a2a'], [1, '#3a5a1a']])}"/>`, 'mt', 'grit') + k.blades(252, 300, 70)
      + f(`<path d="M392 262Q394 248 410 246Q428 246 432 258Q434 266 412 266Q394 266 392 262z" fill="${vgrad('#9a948a', 0.15, -0.25)}"/>`, 'grit')
      + k.owl(414, 252, 0.42, true);
  }],
  // Ley 1-21 contra el matrimonio infantil: a school desk with notebooks, pencils and a backpack by an open window onto a schoolyard with a flamboyán
  'ley-1-21-matrimonio-infantil': ['indoor', () => k.room({ wall: '#f0dfa8', floorY: 300, skirting: false })
    + k.wallWindow(170, 28, 250, 132, k.sky() + k.cloud(250, 60, 90, 22) + k.cordillera(112) + k.ground(122, 'dirt') + k.verja(170, 420, 130, 8, '#f2ece0', false) + k.flamboyan(330, 150, 0.95) + k.swings(220, 152, 0.5), '#f4efe6', '#2a6a9a')
    + deskTop(196, '#a8784a')
    + k.backpack(84, 262, 1.25, '#1f4a8a')
    + flat(k.notebook(0, 0, 70, 90, -8, '#c8281a'), 150, 214, 0.42) + flat(k.notebook(0, 0, 70, 90, 6, '#2a6a4a'), 190, 222, 0.42) + flat(k.notebook(0, 0, 66, 88, -2, '#e8c030'), 260, 218, 0.42)
    + k.pencil(320, 262, 58, -8) + k.pencil(330, 278, 48, 12)
    + k.owl(392, 162, 0.42, true)],
  // Ley 160-21 del Ministerio de la Vivienda: a concrete-block house going up, with rebar, a wheelbarrow, a scaffold and the permit pinned on a board
  'ley-160-21-vivienda': ['noon', () => {
    const wall = (x0, x1, yb, yt, gaps = []) => { let s = ''; for (let r = 0, y = yb; y > yt; r++, y -= 9) for (let x = x0 - (r % 2) * 9; x < x1; x += 18) { const bx = Math.max(x, x0), bw = Math.min(x + 17.4, x1) - bx; if (bw <= 0 || gaps.some(([gx0, gx1, gy0, gy1]) => bx + bw > gx0 && bx < gx1 && y - 9 < gy1 && y > gy0)) continue; s += rect(bx, y - 8.6, bw, 8.6, vgrad('#aaa69c', 0.06, -0.1)); } return f(s, 'grit', 'mt'); };
    const col = (x, yb, yt) => f(rect(x, yt, 12, yb - yt, cyl('#a8a49a', 0.3)), 'grit') + [2, 6, 10].map((dx) => `<path d="M${x + dx} ${yt}v-22" stroke="#7a4a2a" stroke-width="1.1"/>`).join('');
    const board = `<g transform="translate(76 4)"><path d="M44 222v44M86 222v44" stroke="#6a4a2e" stroke-width="3"/>` + f(rect(36, 186, 58, 44, vgrad('#c9a46a', 0.05, -0.1)), 'woodv', 'grit') + k.paper(44, 192, 42, 33, 0, { lines: 6, stamp: '#b81a1a', sig: true }) + `<circle cx="65" cy="194" r="1.6" fill="#c8141e"/></g>`;
    // the camera close on the house going up: the whole yard drawn as before, then framed 1.4× nearer
    return `<g transform="translate(-140 -120.4) scale(1.4)">` + k.sky() + k.cloud(220, 120, 110, 26) + k.cloud(400, 100, 70, 18) + k.cordillera(176) + k.ground(216, 'dirt')
        + k.cast(150, 252, 240, 50, 0.22)
      + wall(150, 400, 252, 160, [[196, 236, 190, 222], [300, 352, 192, 252]]) + rect(196, 222, 40, 3, '#9a968c')
      + col(146, 252, 148) + col(266, 252, 148) + col(394, 252, 148)
      + k.scaffold(404, 252, 60, 110)
      + f(`<path d="M100 288Q130 248 170 290z" fill="${vgrad('#d9c39a', 0.1, -0.15)}"/>`, 'grit') + k.wheelbarrow(214, 292, 1.25)
      + k.blocks(300, 290, 3, 4) + board + k.blades(250, 300, 30, ['#6a7a3a', '#8a8a4a'])
      + k.owl(336, 263, 0.3, true) + '</g>';
  }],
  // Ley 167-21 de Mejora Regulatoria: a government service hall with counter windows, a ticket-number display, stanchions and empty chairs
  'ley-167-21-mejora-regulatoria': ['indoor', () => {
    let win = '';
    for (const [i, wx] of [[1, 30], [2, 180], [3, 330]]) win += rect(wx, 70, 120, 84, lg([[0, '#a8bcc6'], [0.5, '#6a8494'], [1, '#4a5e6a']], 0, 0, 1, 1), 'opacity=".85"') + `<path d="M${wx} 70L${wx + 50} 70L${wx} 130z" fill="#fff" opacity=".14"/>` + rect(wx - 3, 66, 126, 5, '#c9ced2') + rect(wx - 3, 66, 5, 90, '#c9ced2') + rect(wx + 118, 66, 5, 90, '#c9ced2') + rect(wx + 40, 140, 40, 12, '#2a3a44', 'opacity=".6"') + `<circle cx="${wx + 60}" cy="112" r="7" fill="none" stroke="#dfe6ea" stroke-width="1" opacity=".7"/>`
      + rect(wx + 48, 40, 24, 20, '#1f4a7a') + label(wx + 60, 55, String(i), 14, '#fff');
    const disp = rect(186, 6, 108, 26, '#141618') + rect(190, 10, 100, 18, '#0a0a0a') + `<text x="218" y="25" font-family="DejaVu Sans Mono, monospace" font-size="15" font-weight="700" fill="#ff3a2a">A024</text><text x="276" y="25" font-family="DejaVu Sans Mono, monospace" font-size="15" font-weight="700" fill="#3ad07a">2</text><path d="M260 19h8m-3-3 3 3-3 3" stroke="#3ad07a" stroke-width="1.4" fill="none"/>` + rect(186, 6, 108, 26, '#ff3a2a', 'opacity=".12" filter="url(#b3)"');
    const posts = [140, 220, 300, 380];
    let belt = ''; for (let i = 0; i < 3; i++) belt += `<path d="M${posts[i]} 236Q${(posts[i] + posts[i + 1]) / 2} 240 ${posts[i + 1]} 236" stroke="#1f4a9a" stroke-width="3" fill="none"/>`;
    return k.room({ wall: '#d6dde0', floorY: 226, floor: 'granito', floorCol: '#cfc9bd' })
      + rect(0, 60, 480, 100, '#7a8288', 'opacity=".45"') + win + disp
      + counter(0, 480, 160, 226, '#b89a6a', 8)
      + belt + posts.map((px) => k.stanchion(px, 272, 1.1)).join('')
      + waitChairs(14, 296, 3, 1.15) + waitChairs(330, 296, 3, 1.15)
      + k.owl(94, 270, 0.42, true);
  }],
  // Ley 225-20 de Residuos Sólidos: a clean street corner with green, yellow and blue recycling bins, a royal palm and the garbage truck at the curb
  'ley-225-20-residuos-solidos': ['morning', () => k.sky() + k.cloud(100, 50, 120, 28) + k.cloud(320, 70, 80, 20) + k.cordillera(168) + k.ground(214, 'concrete')
    + k.building({ x: 20, y: 232, w: 110, h: 60, paint: '#f2b070', roof: 'zinc', rh: 20, win: 'persiana', winCol: '#2a6a8a' })
    + k.building({ x: 160, y: 232, w: 120, h: 70, paint: '#a8d0e0', roof: 'flat', win: 'bars', door: 'wood' })
    + k.building({ x: 310, y: 232, w: 150, h: 62, paint: '#f2e2a0', roof: 'flat', win: 'persiana', winCol: '#7a3a2a', awning: '#2a7a4a' })
    + f(rect(0, 232, 480, 22, vgrad('#c9c4b8')), 'grit') + k.road(258, 42, false)
    + k.palma(148, 252, 0.95)
    + k.bin(194, 254, 1.5, '#2a7a3a') + k.bin(236, 254, 1.5, '#e0b020') + k.bin(278, 254, 1.5, '#2a5aa8')
    + garbageTruck(396, 292, 0.95)
    + k.owl(194, 190, 0.42, true)],
  // Ley 45-20 de Garantías Mobiliarias: a pickup truck and a tractor in a farm yard, a paper tag hanging on the windshield
  'ley-45-20-garantias-mobiliarias': ['golden', () => k.sky() + k.cloud(140, 66, 120, 26) + k.cloud(360, 48, 80, 18) + k.cordillera(176) + k.ground(214, 'dirt')
    + k.building({ x: 286, y: 230, w: 150, h: 58, paint: '#9a5a3a', roof: 'zinc', rh: 22, wood: true, win: 'none', nwin: 0, door: 'wood', doorCol: '#4a3020' })
    + k.palma(40, 236, 0.9) + k.palma(462, 240, 0.85)
    + k.alambrada(0, 280, 238, 20)
    + k.car(150, 284, 1.75, '#d8d2c6', false, 'pickup')
    + `<g transform="translate(166 219) rotate(6)"><path d="M3-6v6" stroke="#3a3a3a" stroke-width=".6"/><rect x="-2" y="0" width="11" height="14" fill="#f6f2e2"/><rect x="0" y="3" width="7" height="1" fill="#c8141e"/><rect x="0" y="6" width="6" height=".8" fill="#4a4a4a"/><rect x="0" y="8.5" width="7" height=".8" fill="#4a4a4a"/></g>`
    + k.tractor(374, 290, 1.7, '#c8281a') + k.blades(250, 300, 50, ['#8a7a3a', '#6a6a2a'])
    + k.owl(100, 238, 0.42, true)],
  // Ley 15-19 del Régimen Electoral (repealed): an old wooden ballot box archived on a storage shelf among cardboard boxes, in dim dusty light
  'ley-15-19-regimen-electoral': ['lamp', () => {
    let dust = ''; for (let i = 0; i < 70; i++) { const t = k.rnd(); dust += `<circle cx="${n1(400 - t * 140 + R(-30, 30))}" cy="${n1(70 + t * 200)}" r="${n1(R(0.4, 1.1))}" fill="#fff6d8" opacity="${n1(R(0.3, 0.8))}"/>`; }
    const web = `<path d="M44 52L84 52M44 52L44 90M44 52L80 82M44 52L66 88M44 52L82 66" stroke="#e6e0d0" stroke-width=".4" opacity=".5"/><path d="M54 52Q56 60 44 62M64 52Q66 68 44 72M74 52Q76 78 44 82" stroke="#e6e0d0" stroke-width=".4" fill="none" opacity=".45"/>`;
    return k.room({ wall: '#6e6656', floorY: 262, floor: 'granito', floorCol: '#5e594e' })
      + k.wallWindow(384, 30, 58, 38, k.sky(), '#7a7262', null) + k.shaft(384, 70, 58, 210, 0.22)
      + rack(40, 360, 50, 262, [108, 180, 252])
      + k.archiveBox(56, 108, 44, 34) + k.archiveBox(108, 108, 44, 34) + k.archiveBox(164, 108, 44, 30, false) + k.archiveBox(262, 108, 44, 34) + k.archiveBox(312, 108, 40, 30)
      + k.archiveBox(56, 180, 44, 34) + woodBallot(182, 180, 1.15) + k.archiveBox(300, 180, 46, 34, false)
      + k.archiveBox(60, 252, 46, 36) + k.archiveBox(116, 252, 46, 36) + k.archiveBox(176, 252, 46, 32, false) + k.archiveBox(236, 252, 46, 36) + k.archiveBox(300, 252, 46, 36)
      + web + dust
      + rect(0, 0, 480, 300, k.rg([[0, '#000', 0], [0.7, '#000', 0.15], [1, '#000', 0.45]], 0.55, 0.45, 0.7))
      + k.owl(262, 180, 0.42, true);
  }],
  // Ley 3-19 del Colegio de Abogados: a lawyer's office with the black robe on its hanger, law books on the shelves, a framed diploma and the desk
  'ley-3-19-colegio-de-abogados': ['indoor', () => k.room({ wall: '#d6cab0', floorY: 250, floor: 'wood' })
    + k.bookshelf(16, 24, 170, 226, 5)
    + rect(262, 46, 84, 64, vgrad('#2a1a10', 0.1, -0.2)) + shadow(300, 112, 40, 3, 0.3) + f(rect(268, 52, 72, 52, '#f4eedc'), 'paper') + rect(286, 58, 36, 3, '#2a3a5a', 'opacity=".75"') + [66, 72, 78, 84].map((ly, i) => rect(278 - i, ly, 52 + i * 2, 1.2, '#4a4a4a', 'opacity=".45"')).join('') + `<path d="M318 92q4-4 8 0t8 0" stroke="#1f2a5a" stroke-width=".8" fill="none"/><path d="M276 90l4 10 3-6 3 6 4-10" fill="#c9a040"/>`
    + robe(412, 40, 0.9)
    + k.table(200, 236, 200, { col: '#5a3418' })
    + tome(214, 224, 80, 14, '#5a1a14') + tome(220, 210, 70, 12, '#1f3a5a') + flatPaper(300, 210, 56, 40, 6, { lines: 6, sig: true }, 0.4) + k.pen(310, 230, 36, -10) + k.cup(370, 230)
    + k.owl(240, 197, 0.42, true)],
  // Ley 33-18 de Partidos Políticos: a town street strung with plain coloured pennants and blank coloured posters pasted on a wall
  'ley-33-18-partidos-politicos': ['noon', () => {
    let posters = ''; const cols = ['#c8281a', '#1f4a9a', '#2a8a4a', '#e8c030', '#7a3a8a', '#e8862a', '#f2ecdc', '#c8281a', '#1f4a9a', '#2a8a4a'];
    for (let i = 0; i < 10; i++) { const px = 40 + i * 25 + R(-4, 4), py = 208 + (i % 2) * 8 + R(-3, 3), c = cols[i]; posters += `<g transform="rotate(${n1(R(-3, 3))} ${n1(px + 14)} ${n1(py + 18)})">${f(rect(px, py, 28, 36, lg([[0, shade(c, 0.12)], [1, shade(c, -0.12)]], 0, 0, 1, 1)), 'paper', 'stain')}${rect(px + 4, py + 5, 20, 4, '#fff', 'opacity=".3"')}<path d="M${n1(px + 28)} ${n1(py + 30)}l-6 6h6z" fill="#d9d2c2"/></g>`; }
    return k.sky() + k.cloud(140, 50, 120, 26) + k.cloud(380, 70, 80, 20) + k.cordillera(168) + k.ground(212, 'concrete')
      + k.building({ x: 30, y: 226, w: 120, h: 62, paint: '#e8a0a8', roof: 'zinc', rh: 20, win: 'persiana', winCol: '#3a7a6a' })
      + k.building({ x: 180, y: 226, w: 120, h: 70, paint: '#f2d27a', roof: 'flat', win: 'bars' })
      + k.building({ x: 330, y: 226, w: 130, h: 64, paint: '#8ac0d8', roof: 'zinc', rh: 20, win: 'persiana', winCol: '#7a3a2a' })
      + `<path d="M18 262V100M470 262V100" stroke="#5a5048" stroke-width="4"/>` + k.shadow(12, 262, 8, 2, 0.4) + k.shadow(464, 262, 8, 2, 0.4)
      + k.pennants(18, 470, 112) + k.pennants(18, 470, 130, ['#2a8a4a', '#e8c030', '#1f4a9a', '#f2ecdc', '#c8281a', '#7a3a8a']) + k.pennants(18, 470, 150, ['#e8862a', '#1f4a9a', '#f2ecdc', '#2a8a4a'])
      + f(rect(30, 200, 280, 64, vgrad('#e6ddc8', 0.05, -0.15)), 'mt', 'stain', 'grit') + rect(28, 196, 284, 5, '#f2ecde') + k.cast(30, 264, 160, 30, 0.25)
      + posters
      + k.road(268, 32, false)
      + k.owl(290, 198, 0.42, true);
  }],
  // Ley 57-18 Forestal: a Hispaniolan pine forest on a mountain slope, and a nursery of pine seedlings in bags in front
  'ley-57-18-forestal': ['morning', () => {
    const slope = (x) => 212 - x * 0.28 - 20 * Math.sin(x / 70);
    const spots = []; for (let i = 0; i < 90; i++) { const x = R(-10, 490); spots.push([x, slope(x) + R(6, 70)]); }
    spots.sort((a, b) => a[1] - b[1]);
    let pines = ''; for (const [x, y] of spots) if (y < 248) pines += farPine(x, y, 14 + (y - 70) * 0.42, k.pick(['#2a4a22', '#24401c', '#33562a']));
    let bags = '';
    for (let r = 0; r < 4; r++) { const y = 252 + r * 14 + r * r * 1.5, s = 0.85 + r * 0.2; for (let x = 150 - r * 16 + (r % 2) * 6; x < 476; x += 12 * s + 1) bags += shadow(x - 2, y, 5 * s, 1.2, 0.35) + rect(x - 4.5 * s, y - 9 * s, 9 * s, 9 * s, cyl('#1f1f1f', 0.45)) + `<path d="M${n1(x)} ${n1(y - 9 * s)}v${n1(-5 * s)}" stroke="#5a4a2a" stroke-width="${n1(0.8 * s)}"/>` + `<path d="M${n1(x)} ${n1(y - 16 * s)}l${n1(-4 * s)} ${n1(4 * s)}M${n1(x)} ${n1(y - 16 * s)}l${n1(4 * s)} ${n1(4 * s)}M${n1(x)} ${n1(y - 17 * s)}v${n1(5 * s)}M${n1(x)} ${n1(y - 14 * s)}l${n1(-3 * s)} ${n1(3.4 * s)}M${n1(x)} ${n1(y - 14 * s)}l${n1(3 * s)} ${n1(3.4 * s)}" stroke="${k.pick(['#4a8a32', '#5a9a3a', '#3a7a2a'])}" stroke-width="${n1(0.8 * s)}"/>`; }
    const frame = [140, 300, 470].map((px) => `<path d="M${px} 300V226" stroke="#7a5a3a" stroke-width="3.2"/>`).join('') + `<path d="M130 226H480" stroke="#7a5a3a" stroke-width="3"/>` + rect(130, 222, 350, 8, '#1f3a2a', 'opacity=".55"');
    // framed 1.35× nearer, on the nursery and the young pine wood behind it
    return `<g transform="translate(-167.4 -105.3) scale(1.35)">` + k.sky() + k.cloud(260, 100, 110, 22)
      + k.range({ base: 120, peaks: [[220, 40, 90], [380, 60, 120]], amp: 8, col: '#8ea4b4', haze: 0.5 })
      + f(`<path d="M0 ${n1(slope(0))}${Array.from({ length: 25 }, (_, i) => `L${i * 20} ${n1(slope(i * 20))}`).join('')}L480 300H0z" fill="${lg([[0, '#4a6a3a'], [1, '#3a5a28']])}"/>`, 'mt', 'grit')
      + pines + rect(0, 120, 480, 80, lg([[0, '#e8eef0', 0], [0.6, '#e8eef0', 0.28], [1, '#e8eef0', 0]]))
      + f(rect(0, 240, 480, 60, lg([[0, '#6a4a30'], [1, '#4a3420']])), 'mt', 'grit')
      + frame + bags + k.signBoard(272, 212, 60, 16, 'VIVERO', { size: 9, fg: '#2a4a2a', posts: false })
      + k.owl(196, 224, 0.31, true) + '</g>';
  }],
  // Ley 155-17 contra el Lavado de Activos: an open suitcase of banknote bundles under a desk lamp, and a money-counting machine
  'ley-155-17-lavado-de-activos': ['lamp', () => {
    const cx = 120, cy = 282, cw = 220, cd = 44, fw = 24, rim = cy - fw, back = rim - cd;
    let c = shadow(cx + cw / 2, cy + 2, cw / 2 + 16, 6, 0.6);
    // the lid, open and leaning back: leather outside, quilted lining inside
    c += `<path d="M${cx + 8} ${back}L${cx + 22} ${back - 98}Q${cx + 24} ${back - 108} ${cx + 36} ${back - 108}H${cx + cw}Q${cx + cw + 14} ${back - 108} ${cx + cw + 16} ${back - 98}L${cx + cw + 14} ${back}z" fill="${lg([[0, '#3a2010'], [1, '#6a4020']], 0, 0, 1, 0)}"/>`;
    let quilt = ''; for (let i = -6; i < 14; i++) quilt += `<path d="M${cx + 20 + i * 18} ${back - 4}l${40} -90M${cx + 20 + i * 18} ${back - 94}l${40} 90" stroke="#5a4a3a" stroke-width=".6" opacity=".5"/>`;
    c += `<g clip-path="${k.clip(`<path d="M${cx + 18} ${back - 4}L${cx + 30} ${back - 96}H${cx + cw + 4}L${cx + cw + 6} ${back - 4}z"/>`)}">${rect(cx, back - 110, cw + 40, 120, lg([[0, '#6a5a48'], [1, '#9a8a72']], 0, 0, 1, 0))}${quilt}${rect(cx + 20, back - 34, cw, 24, '#4a3a2a', 'opacity=".55"')}</g>`;
    // the inside of the case, filled with banknote bundles
    c += `<path d="M${cx} ${rim}L${cx + 12} ${back}H${cx + cw + 12}L${cx + cw} ${rim}z" fill="#2a1e16"/>`;
    for (let r = 0; r < 3; r++) for (let q = 0; q < 5; q++) {
      const t0 = r / 3, t1 = (r + 0.86) / 3, y0 = back + t0 * cd + 1, y1 = back + t1 * cd, o0 = 12 * (1 - t0), o1 = 12 * (1 - t1), w = (cw - 8) / 5, a = cx + 4 + o0 + q * w, b = cx + 4 + o1 + q * w;
      c += `<path d="M${n1(b + 1)} ${n1(y1)}H${n1(b + w - 2)}v6H${n1(b + 1)}z" fill="${lg([[0, '#e6e0c8'], [1, '#8aa08a']])}"/>` + Array.from({ length: 3 }, (_, i) => `<path d="M${n1(b + 1)} ${n1(y1 + 1.5 + i * 1.6)}H${n1(b + w - 2)}" stroke="#5a7a5a" stroke-width=".4"/>`).join('');
      c += `<path d="M${n1(a + 1)} ${n1(y0)}H${n1(a + w - 2)}L${n1(b + w - 2)} ${n1(y1)}H${n1(b + 1)}z" fill="${lg([[0, '#a8c0a0'], [1, '#6a8a6a']], 0, 0, 1, 1)}"/><path d="M${n1(a + w * 0.42)} ${n1(y0)}L${n1(b + w * 0.42)} ${n1(y1)}v6" stroke="#efe6cc" stroke-width="4"/><circle cx="${n1((a + b) / 2 + w * 0.75)}" cy="${n1((y0 + y1) / 2)}" r="2.4" fill="#fff" opacity=".25"/>`;
    }
    // the front wall with its handle and brass latches
    c += f(`<path d="M${cx} ${rim}H${cx + cw}V${cy - 4}Q${cx + cw} ${cy} ${cx + cw - 4} ${cy}H${cx + 4}Q${cx} ${cy} ${cx} ${cy - 4}z" fill="${vgrad('#6a4020', 0.12, -0.3)}"/>`, 'grit') + rect(cx, rim, cw, 3, '#8a5a30');
    c += `<path d="M${cx + cw / 2 - 18} ${rim + 8}q18 -14 36 0" stroke="#2a1a0e" stroke-width="4" fill="none"/>` + [cx + 30, cx + cw - 44].map((lx) => rect(lx, rim + 6, 14, 9, cyl('#c9a040', 0.4))).join('');
    const m = `<g transform="translate(392 282)">${shadow(0, 0, 44, 4, 0.5)}<path d="M-38 0V-34H38V0z" fill="${vgrad('#7a8086', 0.15, -0.3)}"/><path d="M-30-34L-22-56H22L30-34z" fill="${vgrad('#5a6066', 0.1, -0.2)}"/>${rect(-14, -64, 34, 10, lg([[0, '#9ab89a'], [1, '#6a8a6a']]), 'transform="rotate(-12)"')}${rect(-30, -26, 30, 12, '#0f1a12')}<text x="-15" y="-16.5" font-family="DejaVu Sans Mono, monospace" font-size="9" fill="#6ad07a" text-anchor="middle">100</text>${[8, 18, 28].map((bx) => `<circle cx="${bx}" cy="-20" r="3" fill="${ball('#d9dcde')}"/>`).join('')}${rect(-24, -6, 48, 4, '#1a1a1a')}</g>`;
    return k.room({ wall: '#3e3630', floorY: 300, skirting: false })
      + deskTop(198, '#4a2a16')
      + `<g transform="translate(120 0) scale(-1 1)">${k.lamp(60, 244, 1.5)}</g>` + c + m + k.notes(352, 296, 2, -12)
      + k.owl(456, 278, 0.42, true);
  }],
  // Ley 249-17 del Mercado de Valores: a desk at a city window at dusk, a laptop with a stock chart, printed bond certificates and a cup of coffee
  'ley-249-17-mercado-de-valores': ['dusk', () => {
    let city = k.sky() + k.sea(150);
    for (let i = 0; i < 16; i++) { const bx = 40 + i * 26 + R(-6, 6), bw = R(14, 24), bh = R(30, 96), far = i % 2 === 0; const c = far ? '#5a4a6a' : '#3a3048'; city += rect(bx, 150 - bh, bw, bh, c, far ? 'opacity=".75"' : ''); for (let wy = 150 - bh + 4; wy < 146; wy += 5) for (let wx = bx + 2; wx < bx + bw - 2; wx += 4) if (k.rnd() < 0.4) city += rect(wx, wy, 2, 2.4, '#ffd27a', `opacity="${far ? 0.5 : 0.9}"`); }
    return k.room({ wall: '#cbbfae', floorY: 300, skirting: false })
      + k.wallWindow(40, 24, 400, 136, city, '#e8e2d6', null)
      + deskTop(200, '#3a2618')
      + flat(`<g transform="rotate(-10)">${bond('#2a6a4a')}</g>`, 40, 238, 0.5) + flat(`<g transform="rotate(4)">${bond('#6a3a2a')}</g>`, 60, 236, 0.5)
      + k.laptop(220, 282, 160, k.scrChart(152, 92, true))
      + k.cup(428, 282, 1.2)
      + k.owl(172, 268, 0.42, true);
  }],
  // Ley 63-17 de Movilidad y Tránsito: an intersection with a traffic light at red, the zebra crossing, a guagua and a motoconcho waiting, casitas behind
  'ley-63-17-movilidad-y-transito': ['noon', () => {
    let zebra = ''; const top = 236, bot = 288;
    for (let i = 0; i < 7; i++) { const t0 = i / 7, t1 = (i + 0.55) / 7, y0 = top + (bot - top) * t0, y1 = top + (bot - top) * t1, xl = (t) => 300 - t * 30, xr = (t) => 370 + t * 30; zebra += `<path d="M${n1(xl(t0))} ${n1(y0)}H${n1(xr(t0))}L${n1(xr(t1))} ${n1(y1)}H${n1(xl(t1))}z" fill="#efeee6" opacity=".92"/>`; }
    return k.sky() + k.cloud(90, 56, 110, 24) + k.cloud(300, 40, 80, 18) + k.cordillera(166) + k.ground(212, 'concrete')
      + k.building({ x: 16, y: 226, w: 110, h: 60, paint: '#f2a0a0', roof: 'zinc', rh: 20, win: 'persiana', winCol: '#2a6a8a' })
      + k.building({ x: 150, y: 226, w: 120, h: 64, paint: '#f6e08a', roof: 'flat', win: 'bars', awning: '#c8281a', sign: 'COLMADO', signCol: '#1f4a9a', signText: '#fff' })
      + k.building({ x: 300, y: 226, w: 110, h: 58, paint: '#a8d8b0', roof: 'zinc', rh: 20, win: 'persiana', winCol: '#7a3a2a' })
      + k.palma(440, 230, 0.85)
      + f(rect(0, 226, 480, 10, vgrad('#c9c4b8')), 'grit') + k.road(236, 52, true) + zebra
      + f(rect(0, 288, 480, 12, vgrad('#cfcabe')), 'grit') + rect(0, 288, 480, 2, '#e6e0d2')
      + k.guagua(160, 276, 0.95) + k.moto(40, 278, 0.9, '#b81a1a')
      + k.trafficLight(440, 298, 1.1, 'red')
      + k.owl(262, 297, 0.42, true);
  }],
  // Ley 590-16 de la Policía Nacional: a small blue-and-white police booth on a street corner at evening, a patrol motorbike beside it
  'ley-590-16-policia': ['dusk', () => {
    const bx = 216, by = 262, bw = 84, bh = 94, sd = 14;
    let b = k.cast(bx - 4, by, 60, 40, 0.3);
    b += f(`<path d="M${bx} ${by}V${by - bh}l${-sd} ${-sd * 0.42}V${by - sd * 0.42}z" fill="${lg([[0, '#163060'], [0.55, '#163060'], [0.551, '#c9ccd0'], [1, '#c9ccd0']], 0, 1, 0, 0)}"/>`, 'grit');
    b += f(rect(bx, by - bh * 0.45, bw, bh * 0.45, vgrad('#1f4a9a', 0.05, -0.2)) + rect(bx, by - bh, bw, bh * 0.55, vgrad('#f2f2ee', 0.02, -0.1)), 'grit', 'stain');
    b += k.litWindow(bx + 8, by - bh + 14, bw - 40, bh * 0.36) + `<path d="M${bx + 8 + (bw - 40) / 2} ${by - bh + 14}v${bh * 0.36}" stroke="#f2f2ee" stroke-width="1.4"/>`;
    b += rect(bx + bw - 26, by - bh + 14, 20, bh - 14, lg([[0, '#3a4a5a'], [1, '#1a2430']])) + rect(bx + bw - 24, by - bh + 18, 16, 30, '#ffc060', 'opacity=".55"');
    b += rect(bx - sd - 4, by - bh - 14, bw + sd + 8, 14, vgrad('#163a7a', 0.15, -0.2)) + label(bx + bw / 2 - 4, by - bh - 3.6, 'POLICÍA', 9, '#ffffff', 'letter-spacing="1"');
    b += rect(bx - sd - 4, by - bh - 18, bw + sd + 8, 4, '#e6e6e2') + shadow(bx + bw / 2, by, bw / 2 + 8, 2.5, 0.4);
    const lampPost = `<path d="M396 262V120Q396 110 406 110H424" stroke="#2a2c2e" stroke-width="3.4" fill="none"/><path d="M418 106h16l-3 6h-10z" fill="#2a2c2e"/><circle cx="426" cy="114" r="40" fill="${k.rg([[0, '#ffd890', 0.6], [1, '#ffd890', 0]])}"/><ellipse cx="426" cy="113" rx="6" ry="2.4" fill="#fff2c8"/>`;
    return k.sky() + k.cloud(120, 60, 110, 24) + k.cordillera(176) + k.ground(220, 'concrete')
      + k.building({ x: 30, y: 234, w: 120, h: 58, paint: '#d9a080', roof: 'zinc', rh: 20, win: 'persiana' }) + k.litWindow(60, 196, 14, 18)
      + k.building({ x: 340, y: 234, w: 120, h: 66, paint: '#b8c8a0', roof: 'flat', win: 'glass' }) + k.litWindow(392, 186, 12, 16)
      + k.palma(170, 240, 0.8)
      + f(rect(0, 234, 480, 30, vgrad('#bdb8ac')), 'grit') + k.road(266, 34, false)
      + b + lampPost + `<ellipse cx="410" cy="262" rx="40" ry="5" fill="#ffd890" opacity=".25" filter="url(#b3)"/>`
      + k.moto(150, 268, 0.95, '#1f4a9a') + `<rect x="133" y="236" width="5" height="3.4" rx="1" fill="#3a7aff"/><circle cx="135.5" cy="237.7" r="5" fill="#3a7aff" opacity=".4" filter="url(#b2)"/>`
      + k.owl(266, 150, 0.42, true);
  }],
  // Ley 631-16 de Armas: a closed steel safe in a quiet room with a permit card lying on top; no guns shown
  'ley-631-16-armas': ['indoor', () => {
    const sx = 170, sy = 272, sw = 130, sh = 150;
    const top = `<path d="M${sx} ${sy - sh}L${sx - 14} ${sy - sh - 8}H${sx + sw - 14}L${sx + sw} ${sy - sh}z" fill="${lg([[0, '#3a4046'], [1, '#6a7076']], 0, 0, 1, 0)}"/>` + `<path d="M${sx} ${sy}V${sy - sh}L${sx - 14} ${sy - sh - 8}V${sy - 8}z" fill="${vgrad('#22262a', 0, -0.2)}"/>`;
    const card = `<g transform="translate(${sx + 34} ${sy - sh - 5}) scale(1 .32) rotate(-8)"><rect x="2" y="3" width="64" height="40" rx="3" fill="#000" opacity=".4"/><rect width="64" height="40" rx="3" fill="${lg([[0, '#e8f0e0'], [1, '#c8d8c0']], 0, 0, 1, 1)}"/><rect width="64" height="8" rx="2" fill="#2a6a4a"/><rect x="5" y="13" width="16" height="20" rx="1" fill="#a8b4a8"/>${[14, 19, 24, 29].map((yy, i) => rect(26, yy, [30, 22, 28, 16][i], 2.4, '#4a5a4a', 'opacity=".7"')).join('')}</g>`;
    return k.room({ wall: '#c9cdc6', floorY: 246, floor: 'wood', floorCol: '#7a5434' })
      + k.wallWindow(370, 50, 76, 92, k.sky() + k.palma(420, 150, 0.5), '#eef0ea', '#5a7a8a')
      + f(`<path d="M100 276H380L350 252H130z" fill="${vgrad('#7a2a22', 0.1, -0.2)}"/>`, 'grit') + `<path d="M100 276H380L350 252H130z" fill="none" stroke="#c9a060" stroke-width="1.4" opacity=".6"/>`
      + top + k.safe(sx, sy, sw, sh) + card
      + k.pottedPlant(64, 256, 1.2)
      + k.owl(270, 118, 0.42, true);
  }],
  // Ley 140-15 del Notariado: a notary's desk under the lamp, the bound protocol book, a fountain pen, the stamp and signed papers on a leather blotter
  'ley-140-15-notariado': ['lamp', () => {
    let panels = ''; for (let i = 0; i < 4; i++) panels += `<rect x="${14 + i * 118}" y="20" width="100" height="70" fill="none" stroke="#000" stroke-width="1.4" opacity=".3"/><rect x="${14 + i * 118}" y="104" width="100" height="70" fill="none" stroke="#000" stroke-width="1.4" opacity=".3"/><path d="M${14 + i * 118} 90h100v-70M${14 + i * 118} 174h100v-70" stroke="#c9905a" stroke-width=".8" opacity=".3" fill="none"/>`;
    const blotter = f(`<path d="M120 286L150 212H408L420 286z" fill="${lg([[0, '#1f3a2a'], [1, '#2f5a3e']], 0, 0, 1, 0)}"/>`, 'grit') + `<path d="M120 286L150 212H408L420 286z" fill="none" stroke="#c9a85a" stroke-width="1.2" opacity=".7"/>`;
    return k.room({ wall: '#5a3a24', floorY: 300, skirting: false })
      + f(rect(0, 0, 480, 190, vgrad('#5a3820', 0.05, -0.2)), 'woodv') + panels
      + shadow(372, 140, 80, 5, 0.4) + rect(292, 22, 160, 112, lg([[0, '#8a6a2a'], [0.5, '#e0c070'], [1, '#7a5a20']], 0, 0, 1, 1)) + `<g clip-path="${k.clip('<rect x="304" y="34" width="136" height="88"/>')}">${k.sky()}${k.cloud(350, 56, 60, 14)}${k.range({ base: 104, peaks: [[340, 30, 50], [420, 24, 40]], amp: 4, col: '#7a9a8a', haze: 0.4 })}${k.ground(104, 'grass')}${k.building({ x: 330, y: 116, w: 40, h: 20, paint: '#e8d0a0', roof: 'zinc', rh: 8, nwin: 1 })}${k.palma(410, 124, 0.42)}${k.palma(316, 122, 0.36)}</g>` + rect(304, 34, 136, 88, '#3a2010', 'opacity=".18"')
      + deskTop(190, '#3e2210') + blotter
      + tome(20, 262, 150, 30, '#3a1a10', 'PROTOCOLO') + k.ribbon(84, 262, 24, '#8a1a14', '#8a1a14')
      + flatPaper(196, 226, 96, 120, -6, { lines: 9, sig: true }, 0.4) + flatPaper(232, 222, 96, 120, 5, { lines: 9, sig: true, stamp: '#8a1a14' }, 0.4)
      + k.pen(220, 280, 64, -10, '#1a1a1a') + k.stampTool(352, 242, 1.1, '#6a1a14')
      + `<g transform="translate(860 0) scale(-1 1)">${k.lamp(430, 232, 1.45)}</g>`
      + k.owl(70, 226, 0.42, true);
  }],
};
