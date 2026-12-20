// Scenes, one per law id: [time of day, () => svg body]. See kit.js for the pieces and the light.
// Batch E: tax, identity, land, water, building, family and the two library headers.
'use strict';
const k = require('./kit');

const { R, n1, mix, shade, lg, rg, cyl, vgrad, ball, f, shadow } = k;

// ---- Small pieces the kit lacks
// A close-up desk or counter top filling the lower picture: the top runs from y - depth to y, then the front edge
const desk = (y = 262, depth = 100, col = '#6a4a2e', front = 40) => k.table(-24, y, 528, { depth, front, col, legs: false });
// A polygon from a list of points
// a closer camera: the drawing scaled by z about (cx, cy)
const zoom = (z, cx, cy, svg) => `<g transform="translate(${cx} ${cy}) scale(${z}) translate(${-cx} ${-cy})">${svg}</g>`;
const poly = (pts, fill, extra = '') => `<path d="M${pts.map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}z" fill="${fill}"${extra}/>`;

// Reading glasses folded on a table
const glasses = (x, y, s = 1, rot = -8) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${shadow(-2, 4, 26, 3, 0.3)}<path d="M-17-2l-10-9M17-2l-6-10" stroke="#3a2416" stroke-width="1.6" fill="none"/>
<ellipse cx="-9" cy="0" rx="8.5" ry="6" fill="#d8e6ee" opacity=".3" stroke="#3a2416" stroke-width="1.6"/><ellipse cx="9" cy="0" rx="8.5" ry="6" fill="#d8e6ee" opacity=".3" stroke="#3a2416" stroke-width="1.6"/>
<path d="M-1-1q1-2.4 2 0" stroke="#3a2416" stroke-width="1.4" fill="none"/><path d="M-13-3q2-2 4-1.4M5-3q2-2 4-1.4" stroke="#fff" stroke-width=".8" opacity=".7" fill="none"/></g>`;

// A small booklet lying open (libreta de pensión, passport inside): cover colour, two pages with ruled entries
function booklet(x, y, w = 80, h = 54, col = '#2a4a3a', { rot = 0, stamp = null, photo = false } = {}) {
  let s = `<rect x="-3" y="1" width="${w + 6}" height="${h + 4}" rx="2" fill="#000" opacity=".3" filter="url(#b2)"/><rect x="-3" y="-1" width="${w + 6}" height="${h + 3}" rx="2" fill="${vgrad(col, 0.1, -0.2)}"/>`;
  s += f(`<rect x="0" y="0" width="${w / 2 - 0.5}" height="${h}" fill="${lg([[0, '#f4efe2'], [0.9, '#e8e0cc'], [1, '#cfc4a8']], 0, 0, 1, 0)}"/><rect x="${w / 2 + 0.5}" y="0" width="${w / 2 - 0.5}" height="${h}" fill="${lg([[0, '#cfc4a8'], [0.1, '#ece4d0'], [1, '#f6f1e4']], 0, 0, 1, 0)}"/>`, 'paper');
  // a guilloche of fine waves on the pages
  for (let i = 0; i < 5; i++) s += `<path d="M2 ${8 + i * 9}q${w / 8} -3 ${w / 4} 0t${w / 4 - 4} 0" stroke="${mix(col, '#ffffff', 0.55)}" stroke-width=".5" fill="none" opacity=".7"/>`;
  if (photo) s += `<rect x="5" y="9" width="${w * 0.17}" height="${h * 0.42}" fill="#c9cfd6"/>${[0.1, 0.2, 0.3].map((t) => `<path d="M6 ${n1(9 + h * t)}q${n1(w * 0.04)} 3 ${n1(w * 0.08)} 0t${n1(w * 0.08)} 0" stroke="#aab3bd" stroke-width=".7" fill="none"/>`).join('')}${[0, 1, 2, 3].map((i) => `<rect x="${8 + w * 0.17}" y="${11 + i * 5}" width="${w * 0.2}" height="1.3" fill="#4a4a4a" opacity=".55"/>`).join('')}`;
  else for (let i = 0; i < 6; i++) s += `<rect x="4" y="${7 + i * (h - 12) / 6}" width="${w / 2 - 9}" height=".9" fill="#5a5a5a" opacity=".45"/><rect x="${w / 2 + 4}" y="${7 + i * (h - 12) / 6}" width="${(w / 2 - 9) * (i % 3 === 2 ? 0.5 : 1)}" height=".9" fill="#5a5a5a" opacity=".45"/>`;
  for (let i = 0; i < 4; i++) s += `<path d="M${w / 2 + 5} ${10 + i * (h - 14) / 4}h${w * 0.28}" stroke="#1f2a5a" stroke-width=".6" opacity=".55"/>`;
  if (stamp) s += `<g transform="rotate(-14 ${w * 0.78} ${h * 0.62})"><rect x="${w * 0.64}" y="${h * 0.5}" width="${w * 0.28}" height="${h * 0.24}" rx="2" fill="none" stroke="${stamp}" stroke-width="1.2" opacity=".7"/><rect x="${w * 0.67}" y="${h * 0.58}" width="${w * 0.2}" height="1.4" fill="${stamp}" opacity=".6"/></g>`;
  s += `<path d="M${w / 2} 0v${h}" stroke="#8a7a5a" stroke-width=".8" opacity=".6"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot})">${s}</g>`;
}

// One wedding ring lying on the table, seen at a slant
const ring = (x, y, s = 1, tilt = 0) => `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${s})">${shadow(-2, 3, 9, 2.4, 0.4)}<ellipse cx="0" cy="0" rx="7" ry="3.6" fill="none" stroke="#8a6a1a" stroke-width="2.8"/><ellipse cx="0" cy="-.6" rx="7" ry="3.6" fill="none" stroke="${lg([[0, '#b88a2a'], [0.45, '#f8e49a'], [0.6, '#fff6c8'], [1, '#a87a20']], 0, 0, 1, 0)}" stroke-width="2.2"/><path d="M3.5-3.2q2.4.4 3.2 1.6" stroke="#fff" stroke-width=".8" fill="none" opacity=".9"/></g>`;

// A plain rosette with ribbon tails (no emblem): for a certificate
const rosette = (x, y, s = 1, c1 = '#1f3a7a', c2 = '#b81a1a') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 4l-7 22 5-3 3 6 4-22z" fill="${c1}"/><path d="M3 4l7 22-5-3-3 6-4-22z" fill="${c2}"/>${Array.from({ length: 16 }, (_, i) => `<circle cx="${n1(Math.cos(i * Math.PI / 8) * 8.4)}" cy="${n1(Math.sin(i * Math.PI / 8) * 8.4)}" r="2.8" fill="#c9a040"/>`).join('')}<circle r="8.5" fill="${ball('#d9b050')}"/><circle r="5.6" fill="none" stroke="#a8802a" stroke-width=".8"/></g>`;

// A chequebook lying open: the stub on the left, the cheque with its fine pattern, lines and the signature line
function chequebook(x, y, s = 1, rot = -4) {
  let p = `<rect x="2" y="4" width="160" height="60" rx="2" fill="#000" opacity=".35" filter="url(#b3)"/><rect x="-2" y="-2" width="164" height="64" rx="3" fill="${vgrad('#2a2a2e', 0.12, -0.1)}"/>`;
  p += f(`<rect width="44" height="60" fill="${lg([[0, '#e9efe6'], [1, '#d6ddd2']], 0, 0, 1, 0)}"/><rect x="46" width="114" height="60" fill="${lg([[0, '#e2ecdf'], [0.5, '#eef3ea'], [1, '#d8e4d6']], 0, 0, 1, 1)}"/>`, 'paper');
  for (let i = 0; i < 12; i++) p += `<path d="M46 ${4 + i * 4.8}q14 -3 28 0t28 0t28 0t30 0" stroke="#8aa89a" stroke-width=".5" fill="none" opacity=".55"/>`;
  p += `<path d="M44 0v60" stroke="#7a8a7a" stroke-width=".8" stroke-dasharray="1.6 1.4"/>`;
  for (let i = 0; i < 5; i++) p += `<rect x="5" y="${10 + i * 9}" width="${[30, 22, 34, 26, 18][i]}" height="1" fill="#3a4a3a" opacity=".5"/>`;
  p += `<rect x="52" y="6" width="40" height="2.4" fill="#2a4a3a" opacity=".7"/><rect x="122" y="14" width="32" height="9" fill="#f8faf6" stroke="#6a7a6a" stroke-width=".6"/><path d="M125 19.5q4-4 7 0t7-1t8 0" stroke="#1f2a5a" stroke-width=".9" fill="none"/>`;
  p += `<path d="M54 30h96M54 40h96" stroke="#5a6a5a" stroke-width=".6"/><path d="M58 28q6-5 12-1t14-2t16 1" stroke="#1f2a5a" stroke-width=".9" fill="none"/><path d="M110 54h42" stroke="#5a6a5a" stroke-width=".6"/><path d="M112 51q5-7 9-1q3 4 7-3q3-4 6 1t9-1" stroke="#1f2a5a" stroke-width="1" fill="none"/>`;
  p += `<rect x="54" y="48" width="44" height="4" fill="#3a4a3a" opacity=".25"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${p}</g>`;
}

// A bank statement: columns of figures
function statement(x, y, w = 80, h = 100, rot = 6) {
  let s = `<rect x="2" y="3" width="${w}" height="${h}" fill="#000" opacity=".25" filter="url(#b2)"/>` + f(`<rect width="${w}" height="${h}" fill="${lg([[0, '#fbfaf6'], [1, '#e9e6de']], 0, 0, 1, 1)}"/>`, 'paper');
  s += `<rect x="6" y="6" width="${w * 0.4}" height="4" fill="#1f3a5a" opacity=".85"/><rect x="${w * 0.6}" y="6" width="${w * 0.32}" height="1.6" fill="#4a4a4a" opacity=".5"/><rect x="6" y="18" width="${w - 12}" height="5" fill="#dfe6ee"/>`;
  for (let i = 0; i < 12; i++) { const yy = 28 + i * ((h - 36) / 12); s += `<rect x="6" y="${n1(yy)}" width="${w * 0.14}" height="1.2" fill="#4a4a4a" opacity=".5"/><rect x="${w * 0.26}" y="${n1(yy)}" width="${w * R(0.25, 0.38)}" height="1.2" fill="#4a4a4a" opacity=".45"/><rect x="${w * 0.74}" y="${n1(yy)}" width="${w * 0.18}" height="1.2" fill="${i % 4 === 1 ? '#a8281a' : '#4a4a4a'}" opacity=".55"/>`; }
  return `<g transform="translate(${x} ${y}) rotate(${rot})">${s}</g>`;
}

// An ink pad, open, and a fingerprint card with ten printed squares and the whorls in them
const inkPad = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-2, 2, 30, 4, 0.45)}<rect x="-28" y="-20" width="56" height="20" rx="2" fill="${vgrad('#2a2c30', 0.15, -0.1)}"/><rect x="-24" y="-17" width="48" height="13" rx="1.4" fill="${rg([[0, '#2a2a32'], [1, '#0a0a10']], 0.6, 0.3, 0.7)}"/><path d="M-20-14h22" stroke="#5a5a6a" stroke-width=".6" opacity=".6"/><path d="M-28-20l-6-16h56l6 16" fill="${vgrad('#3a3c40', 0.2, -0.05)}"/><rect x="-26" y="-34" width="48" height="11" rx="1" fill="#1a1a1e" opacity=".55"/></g>`;
const whorl = (cx, cy, r = 6) => Array.from({ length: 6 }, (_, i) => `<path d="M${n1(cx - r * (1 - i * 0.15))} ${n1(cy + r * 0.3)}q0 ${n1(-r * 1.4 * (1 - i * 0.15))} ${n1(r * (1 - i * 0.15))} ${n1(-r * 1.3 * (1 - i * 0.15))}t${n1(r * (1 - i * 0.15))} ${n1(r * 1.3 * (1 - i * 0.15))}" stroke="#1a1a24" stroke-width=".7" fill="none" opacity=".75"/>`).join('');
function printCard(x, y, w = 150, h = 74, rot = -3) {
  let s = `<rect x="2" y="3" width="${w}" height="${h}" fill="#000" opacity=".25" filter="url(#b2)"/>` + f(`<rect width="${w}" height="${h}" fill="${lg([[0, '#fbf8f0'], [1, '#ebe4d4']], 0, 0, 1, 1)}"/>`, 'paper');
  s += `<rect x="6" y="5" width="${w * 0.45}" height="3" fill="#2a3a5a" opacity=".8"/>`;
  const cw = (w - 12) / 5;
  for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) { const bx = 6 + c * cw, by = 14 + r * 29; s += `<rect x="${n1(bx)}" y="${by}" width="${n1(cw - 2)}" height="26" fill="none" stroke="#6a7a8a" stroke-width=".6"/>`; if (r === 0 && c < 3) s += whorl(bx + cw / 2 - 1, by + 15, 6.5); }
  return `<g transform="translate(${x} ${y}) rotate(${rot})">${s}</g>`;
}

// A bulldozer facing left, blade down, on its tracks
function dozer(x, y, s = 1, c = '#e0a820') {
  let t = shadow(0, 0, 62, 5, 0.55);
  t += `<path d="M-46 0Q-54 0-54-8Q-54-18-44-18H40Q50-18 50-8Q50 0 42 0z" fill="#1c1c1c"/>`;
  for (let i = 0; i < 26; i++) t += `<path d="M${-50 + i * 3.8} -18v-2.4" stroke="#2c2c2c" stroke-width="2.2"/>`;
  t += [-40, -22, -4, 14, 32].map((wx) => `<circle cx="${wx}" cy="-9" r="6.6" fill="${rg([[0, '#6a6a6a'], [1, '#2a2a2a']], 0.6, 0.4)}"/>`).join('');
  t += f(`<path d="M-40-20V-44Q-40-48-36-48H4V-20z" fill="${lg([[0, shade(c, 0.25)], [0.5, c], [1, shade(c, -0.3)]])}"/><path d="M4-20V-80H38Q42-80 42-76V-20z" fill="${lg([[0, shade(c, 0.2)], [1, shade(c, -0.25)]])}"/>`, 'grit', 'mt');
  t += `<path d="M9-75H37V-50H9z" fill="${lg([[0, '#9ab8c8'], [0.5, '#2a3a48'], [1, '#121a22']], 0, 0, 1, 1)}"/><path d="M23-75v25" stroke="${shade(c, -0.2)}" stroke-width="2"/><rect x="2" y="-84" width="42" height="5" fill="${vgrad(shade(c, -0.1))}"/>`;
  t += `<rect x="-24" y="-62" width="4" height="15" fill="${cyl('#2a2a2a')}"/><ellipse cx="-22" cy="-62" rx="3" ry="1" fill="#111"/>`;
  t += `<path d="M-38-30L-60-28M-38-40L-58-34" stroke="#2a2a2a" stroke-width="4"/>`;
  t += `<path d="M-70 2Q-78-20-68-44H-60Q-66-22-60 2z" fill="${lg([[0, shade(c, -0.35)], [1, shade(c, 0.1)]], 0, 0, 1, 0)}"/><path d="M-72 2H-58" stroke="#5a5a5a" stroke-width="2.4"/>`;
  t += `<path d="M-90 2Q-84-12-72-10Q-70-4-70 2z" fill="${vgrad('#8a6a48', 0.1, -0.2)}"/>`;
  t += `<path d="M-36-44H2" stroke="#1a1a1a" stroke-width=".8" opacity=".4"/>${Array.from({ length: 5 }, (_, i) => `<path d="M${-34 + i * 6} -42v14" stroke="#1a1a1a" stroke-width="1" opacity=".35"/>`).join('')}`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${t}</g>`;
}

// A lorry with a container on its trailer, cab to the right
function truck(x, y, s = 1, cab = '#e6e8ea', box = '#b8401a') {
  const wheel = (wx) => `<circle cx="${wx}" cy="-8" r="8" fill="${rg([[0, '#3a3a3a'], [0.7, '#1a1a1a'], [1, '#0a0a0a']])}"/><circle cx="${wx}" cy="-8" r="3.6" fill="${rg([[0, '#d6d6d6'], [1, '#7a7e82']], 0.6, 0.4)}"/>`;
  let t = shadow(-10, 0, 110, 5, 0.5);
  t += `<rect x="-118" y="-20" width="146" height="5" fill="#2a2a2a"/>`;
  t += k.container(-118, -20, 140, 50, box);
  t += `<path d="M-118-70h140" stroke="#000" stroke-width=".8" opacity=".4"/><path d="M-116-66v42M-110-66v42" stroke="#000" stroke-width="1" opacity=".3"/>`;
  t += f(`<path d="M30-14V-54Q30-60 36-60H52Q58-60 62-52L70-36V-14z" fill="${lg([[0, shade(cab, 0.1)], [0.6, cab], [1, shade(cab, -0.35)]])}"/>`, 'grit');
  t += `<path d="M48-56H54L64-38H48z" fill="${lg([[0, '#9ab8c8'], [0.5, '#2a3a48'], [1, '#121a22']], 0, 0, 1, 1)}"/><rect x="36" y="-50" width="10" height="14" rx="1" fill="#2a3a48"/><rect x="66" y="-26" width="5" height="4" rx="1" fill="#fff4d0"/><rect x="28" y="-60" width="3" height="40" fill="${cyl('#9aa0a4')}"/>`;
  t += [-104, -88, 4, 56].map(wheel).join('');
  return `<g transform="translate(${x} ${y}) scale(${s})">${t}</g>`;
}

// A chain-link fence with posts; gap: [x0, x1] left open for a gate
function chainFence(x0, x1, y, h = 26, gap = null) {
  let s = '';
  const seg = (a, b) => {
    let m = `<rect x="${a}" y="${y - h}" width="${b - a}" height="${h}" fill="#9aa4aa" opacity=".08"/>`;
    for (let xx = a - h; xx < b; xx += 4) m += `<path d="M${xx} ${y}l${h} ${-h}M${xx + h} ${y}l${-h} ${-h}" stroke="#7a868c" stroke-width=".45" opacity=".75"/>`;
    const c = k.clip(`<rect x="${a}" y="${y - h}" width="${b - a}" height="${h}"/>`);
    return `<g clip-path="${c}">${m}</g><path d="M${a} ${y - h}H${b}" stroke="#8a949a" stroke-width="1.6"/>`;
  };
  if (gap) s += seg(x0, gap[0]) + seg(gap[1], x1); else s += seg(x0, x1);
  for (let xx = x0; xx <= x1; xx += 40) if (!gap || xx < gap[0] - 2 || xx > gap[1] + 2) s += `<rect x="${xx - 1.2}" y="${y - h - 2}" width="2.4" height="${h + 2}" fill="#6a747a"/>`;
  return s;
}

// A swimming pool seen from the side at a slant: coping, water, the light lines on the floor
function pool(x, y, w, h, glow = false) {
  const top = y - h;
  let s = poly([[x - 6, y + 4], [x + w + 6, y + 4], [x + w - 10, top - 4], [x + 10, top - 4]], vgrad('#e9e2d2', 0.05, -0.1));
  s += f(poly([[x, y], [x + w, y], [x + w - 14, top], [x + 14, top]], lg([[0, glow ? '#5ad8e8' : '#4ab8d0'], [1, glow ? '#1a98b8' : '#1f88b0']])), 'water');
  for (let i = 0; i < 7; i++) s += `<path d="M${n1(x + 20 + R(0, w - 40))} ${n1(top + R(3, h - 3))}q6 -2 12 0t12 0" stroke="#e8fbff" stroke-width=".8" fill="none" opacity=".6"/>`;
  if (glow) s += `<ellipse cx="${x + w / 2}" cy="${y - h / 2}" rx="${w / 2}" ry="${h}" fill="#7af0ff" opacity=".25" filter="url(#b8)"/>`;
  return s;
}

// Wrought-iron gate between two plastered pillars with lamps; leaves closed
function ironGate(x, y, w = 120, h = 60, paint = '#efe6d2') {
  let s = shadow(x + w / 2 - 10, y + 1, w / 2 + 20, 3, 0.4);
  for (let xx = x + 5; xx < x + w - 2; xx += 5) { const hh = h - 8 + 10 * Math.sin(((xx - x) / w) * Math.PI); s += `<path d="M${xx} ${y}v${n1(-hh)}" stroke="#1c1c1c" stroke-width="1.2"/><path d="M${xx} ${n1(y - hh)}l-1.6 3h3.2z" fill="#1c1c1c"/>`; }
  s += `<path d="M${x} ${y - h + 8}Q${x + w / 2} ${y - h - 12} ${x + w} ${y - h + 8}" stroke="#1c1c1c" stroke-width="2" fill="none"/><path d="M${x} ${y - 10}H${x + w}M${x} ${y - 30}H${x + w}" stroke="#1c1c1c" stroke-width="1.8"/><path d="M${x + w / 2} ${y}v${-h - 2}" stroke="#1c1c1c" stroke-width="2.4"/>`;
  for (let i = 0; i < 6; i++) { const cx = x + 10 + i * ((w - 20) / 5); s += `<path d="M${n1(cx)} ${y - 20}q-5-4-2-9q4-1 3 4M${n1(cx)} ${y - 20}q5-4 2-9q-4-1-3 4" stroke="#1c1c1c" stroke-width="1" fill="none"/>`; }
  for (const px of [x - 16, x + w]) s += f(`<rect x="${px}" y="${y - h - 14}" width="16" height="${h + 14}" fill="${lg([[0, shade(paint, -0.25)], [0.6, paint], [1, shade(paint, 0.1)]], 0, 0, 1, 0)}"/>`, 'mt', 'grit') + `<rect x="${px - 2}" y="${y - h - 18}" width="20" height="5" fill="${vgrad(shade(paint, 0.1))}"/><rect x="${px + 4}" y="${y - h - 30}" width="8" height="12" fill="${lg([[0, '#fff6d0'], [1, '#e8c070']])}"/><path d="M${px + 3} ${y - h - 30}h10l-2-4h-6z" fill="#1c1c1c"/>`;
  return s;
}

// A magnifying glass lying on the table
const magnifier = (x, y, s = 1, rot = 30) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${shadow(4, 6, 26, 6, 0.3)}<rect x="12" y="-3" width="32" height="6" rx="3" fill="${lg([[0, '#4a2a14'], [0.5, '#7a4a22'], [1, '#2a1408']])}"/><circle r="14" fill="${rg([[0, '#ffffff', 0.25], [0.8, '#cfe6f0', 0.18], [1, '#8ab0c0', 0.35]], 0.35, 0.35)}"/><circle r="14" fill="none" stroke="${lg([[0, '#e6e8ea'], [0.5, '#8a9096'], [1, '#5a6066']], 0, 0, 1, 1)}" stroke-width="2.6"/><path d="M-8-6q3-5 9-6" stroke="#fff" stroke-width="1.4" fill="none" opacity=".8"/></g>`;

// A quill pen and a glass inkwell; a candle burning
const quill = (x, y, s = 1, rot = -60) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0L84 0" stroke="#e8dcc0" stroke-width="1.4"/><path d="M14 0Q40-14 92-8Q98-4 92 0Q60 9 14 0z" fill="${lg([[0, '#f6f0e2'], [0.6, '#e2d6bc'], [1, '#b8a888']])}"/><path d="M14 0Q50-3 94-4" stroke="#a8987a" stroke-width=".7" fill="none"/>${Array.from({ length: 14 }, (_, i) => `<path d="M${20 + i * 5} ${-1 - i * 0.2}l${4} ${-6 + i * 0.1}M${20 + i * 5} ${0.4}l4 ${4 - i * 0.12}" stroke="#c8bca0" stroke-width=".5" opacity=".8"/>`).join('')}<path d="M0 0l5-1.2v2.4z" fill="#2a2018"/></g>`;
const inkwell = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-3, 0, 18, 3.4, 0.5)}<path d="M-14 0Q-16-14-10-18H10Q16-14 14 0z" fill="${lg([[0, '#0a0a14'], [0.6, '#1a2238'], [0.8, '#5a6a8a'], [1, '#141a2a']], 0, 0, 1, 0)}"/><rect x="-6" y="-24" width="12" height="7" fill="${cyl('#8a6a2a', 0.5)}"/><ellipse cx="0" cy="-24" rx="6" ry="1.6" fill="#0a0a0a"/><path d="M6-14q3 4 2 10" stroke="#fff" stroke-width="1" opacity=".5" fill="none"/></g>`;
const candle = (x, y, s = 1, h = 46) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="${-h - 10}" r="110" fill="${rg([[0, '#ffd890', 0.5], [0.3, '#ffb860', 0.18], [1, '#ff9a40', 0]])}"/>${shadow(-3, 0, 20, 3, 0.5)}<ellipse cx="0" cy="-2" rx="16" ry="4" fill="${cyl('#8a6a2a', 0.5)}"/><path d="M-16-2v-3h32v3" fill="${cyl('#a8802a', 0.5)}"/><rect x="-7" y="${-h}" width="14" height="${h - 4}" fill="${cyl('#efe4c8', 0.3)}"/><path d="M-7 ${-h}q3 6 2 12q2-8 5-12z" fill="#f6eed8"/><path d="M0 ${-h}v-4" stroke="#2a2018" stroke-width="1"/><path d="M0 ${-h - 18}q-5 8-1 14q3 2 4-2q2-6-3-12z" fill="${rg([[0, '#fffbe0'], [0.5, '#ffd060'], [1, '#ff8a20']], 0.5, 0.75, 0.7)}"/><ellipse cx="0" cy="${-h - 10}" rx="8" ry="12" fill="#ffd080" opacity=".35" filter="url(#b3)"/></g>`;

// A hanging lamp with a cold white cone of light under it
const coldLamp = (x, y, w = 150) => `<path d="M${x - w} 300L${x - 24} ${y}H${x + 24}L${x + w} 300z" fill="${lg([[0, '#eaf4ff', 0.3], [1, '#eaf4ff', 0.04]])}" filter="url(#b5)"/><path d="M${x} 0V${y - 16}" stroke="#1a1c1e" stroke-width="1.4"/><path d="M${x - 28} ${y}L${x - 10} ${y - 18}H${x + 10}L${x + 28} ${y}z" fill="${cyl('#4a5258', 0.4)}"/><ellipse cx="${x}" cy="${y}" rx="24" ry="3.4" fill="#f6faff"/><ellipse cx="${x}" cy="${y + 4}" rx="44" ry="10" fill="#eaf4ff" opacity=".4" filter="url(#b5)"/>`;

// A cardboard evidence box: sealed with red tape across and down, a white label
const evidenceBox = (x, y, w = 70, h = 44) => k.archiveBox(x, y, w, h, false)
  + `<g transform="translate(${x} ${y})"><rect x="0" y="${-h * 0.56}" width="${w}" height="6" fill="#c8281a"/><text x="${w / 2}" y="${-h * 0.56 + 4.6}" font-family="DejaVu Sans, Arial" font-size="4.4" font-weight="700" fill="#fff" text-anchor="middle" letter-spacing=".5">EVIDENCIA · EVIDENCIA</text>
<path d="M${w * 0.5 - 3} ${-h}h6l-5 -4h-6z" fill="#b8241a"/><rect x="${w * 0.5 - 3}" y="${-h}" width="6" height="${h * 0.44}" fill="#c8281a"/><rect x="${w * 0.1}" y="${-h * 0.36}" width="${w * 0.34}" height="${h * 0.26}" fill="#f6f2e6"/><rect x="${w * 0.13}" y="${-h * 0.3}" width="${w * 0.26}" height="1.3" fill="#3a3a3a" opacity=".6"/><rect x="${w * 0.13}" y="${-h * 0.24}" width="${w * 0.2}" height="1.3" fill="#3a3a3a" opacity=".6"/><rect x="${w * 0.13}" y="${-h * 0.18}" width="${w * 0.24}" height="1.3" fill="#3a3a3a" opacity=".6"/></g>`;

// A furrowed field: lines that run to a vanishing point
function furrows(x0, x1, y0, y1, vx, col = '#6a4a2e', n = 22) {
  let s = f(`<path d="M${x0} ${y1}H${x1}L${x1} ${y0}H${x0}z" fill="${lg([[0, shade(col, 0.08)], [1, shade(col, -0.15)]])}"/>`, 'mt', 'grit');
  for (let i = 0; i <= n; i++) { const bx = x0 - 200 + i * ((x1 - x0 + 400) / n), tx = vx + (bx - vx) * 0.18; s += `<path d="M${n1(bx)} ${y1}L${n1(tx)} ${y0}" stroke="${shade(col, -0.35)}" stroke-width="${n1(2.4)}" opacity=".55"/><path d="M${n1(bx + 4)} ${y1}L${n1(tx + 0.8)} ${y0}" stroke="${shade(col, 0.25)}" stroke-width="1.2" opacity=".35"/>`; }
  const c = k.clip(`<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/>`);
  return `<g clip-path="${c}">${s}</g>`;
}

// A wooden porch on the front of a house: floor, posts, a rail
function porch(x, y, w, h, roofY) {
  let s = f(`<rect x="${x}" y="${y - 6}" width="${w}" height="8" fill="${vgrad('#8a6a48', 0.1, -0.2)}"/>`, 'wood');
  s += `<rect x="${x}" y="${roofY}" width="${w}" height="5" fill="${vgrad('#7a5a3a')}"/>`;
  for (let i = 0; i < 4; i++) { const px = x + 3 + i * ((w - 10) / 3); s += f(`<rect x="${n1(px)}" y="${roofY + 5}" width="4" height="${y - roofY - 11}" fill="${cyl('#e6dcc6', 0.3)}"/>`, 'woodv'); }
  s += `<path d="M${x} ${y - 22}H${x + w}" stroke="#e6dcc6" stroke-width="2.4"/>${Array.from({ length: Math.floor(w / 6) }, (_, i) => `<path d="M${x + 3 + i * 6} ${y - 6}v-15" stroke="#d9cdb4" stroke-width="1.4"/>`).join('')}`;
  return s;
}

// Rice paddies to the horizon: bands of bright green and water mirrors
function paddies(y0, y1) {
  let s = `<rect y="${y0}" width="${k.W}" height="${y1 - y0}" fill="${lg([[0, '#9ab85a'], [1, '#5a8a2a']])}"/>`;
  for (let yy = y0 + 2, d = 2; yy < y1; d *= 1.22, yy += d) {
    s += `<rect y="${n1(yy)}" width="${k.W}" height="${n1(d * 0.36)}" fill="${lg([[0, '#b8d4e0'], [0.5, '#e6eef0'], [1, '#a8c8d4']], 0, 0, 1, 0)}" opacity="${n1(0.25 + 0.3 * (1 - (yy - y0) / (y1 - y0)))}"/>`;
    s += `<path d="M0 ${n1(yy)}H${k.W}" stroke="#4a6a2a" stroke-width="${n1(0.4 + d * 0.06)}" opacity=".5"/>`;
  }
  for (let i = 0; i < 260; i++) { const yy = R(y0 + 8, y1), sc = (yy - y0) / (y1 - y0); s += `<path d="M${n1(R(0, k.W))} ${n1(yy)}v${n1(-1 - sc * 6)}" stroke="${k.pick(['#6a9a2a', '#8ab83a', '#4a7a1f'])}" stroke-width="${n1(0.5 + sc)}"/>`; }
  return f(s, 'mt');
}

// A concrete sluice gate across a canal: two walls, a steel plate on a screw with a hand wheel
function sluice(x, y, w = 70, s = 1) {
  let t = shadow(-10, 4, w * 0.8, 5, 0.45);
  t += f(`<rect x="${-w / 2 - 14}" y="-56" width="14" height="60" fill="${vgrad('#b9b4aa', 0.08, -0.2)}"/><rect x="${w / 2}" y="-56" width="14" height="60" fill="${vgrad('#c9c4ba', 0.1, -0.15)}"/><rect x="${-w / 2 - 16}" y="-62" width="${w + 32}" height="8" fill="${vgrad('#cfcac0', 0.1, -0.2)}"/>`, 'mt', 'grit', 'stain');
  t += f(`<rect x="${-w / 2}" y="-46" width="${w}" height="34" fill="${lg([[0, '#5a6a72'], [0.7, '#7a8a90'], [1, '#4a565c']], 0, 0, 1, 0)}"/>`, 'rust', 'grit');
  t += Array.from({ length: 4 }, (_, i) => `<path d="M${-w / 2} ${-40 + i * 8}h${w}" stroke="#2a3238" stroke-width=".8" opacity=".6"/>`).join('');
  t += `<rect x="-2" y="-92" width="4" height="34" fill="${cyl('#8a9096', 0.5)}"/><rect x="-7" y="-66" width="14" height="5" fill="#3a4248"/><ellipse cx="0" cy="-92" rx="16" ry="4.4" fill="none" stroke="#2a3238" stroke-width="2.4"/><path d="M-16-92H16M0-96.4V-87.6" stroke="#2a3238" stroke-width="1.4"/>`;
  t += `<path d="M${-w / 2} -12Q0 -6 ${w / 2} -12V4H${-w / 2}z" fill="#e8f4f6" opacity=".5"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${t}</g>`;
}

// A hallway in one-point perspective: projection of (X across, Y down, z depth) to the picture
const P = (X, Y, z, vx = 240, vy = 140) => [vx + (X * 240) / z, vy + (Y * 240) / z];

// A drafting board on its stand with a city plan, T-square, set square and pencil
function draftingBoard(x, y, w, h) {
  let s = `<path d="M${x + w * 0.3} ${y + h}L${x + w * 0.24} 300M${x + w * 0.7} ${y + h}L${x + w * 0.78} 300M${x + w * 0.27} ${y + h + 40}H${x + w * 0.74}" stroke="#3a3e42" stroke-width="4"/>`;
  s += `<rect x="${x + 4}" y="${y + 6}" width="${w}" height="${h}" fill="#000" opacity=".35" filter="url(#b5)"/>` + f(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${vgrad('#d9c8a4', 0.08, -0.12)}"/>`, 'wood');
  // the plan
  const px = x + 12, py = y + 8, pw = w - 24, ph = h - 22, c = k.clip(`<rect x="${px}" y="${py}" width="${pw}" height="${ph}"/>`);
  let m = `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="#f4f1e6"/>`;
  m += `<path d="M${px} ${py + ph * 0.86}Q${px + pw * 0.3} ${py + ph * 0.78} ${px + pw * 0.55} ${py + ph * 0.92}T${px + pw} ${py + ph * 0.8}V${py + ph}H${px}z" fill="#bcd6e0"/>`;
  m += `<path d="M${px + pw * 0.08} ${py}Q${px + pw * 0.18} ${py + ph * 0.4} ${px + pw * 0.1} ${py + ph * 0.84}" stroke="#9cc4d6" stroke-width="5" fill="none"/>`;
  for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const bx = px + pw * 0.16 + i * (pw * 0.093), by = py + 6 + j * (ph * 0.15); if (R(0, 1) < 0.85) m += `<rect x="${n1(bx)}" y="${n1(by)}" width="${n1(pw * 0.075)}" height="${n1(ph * 0.12)}" fill="${(i === 4 && j === 2) || (i === 5 && j === 2) ? '#a8c890' : k.pick(['#e8d8b8', '#e4cfa8', '#efe2c8', '#d9c4a0'])}" stroke="#8a7a5a" stroke-width=".4"/>`; }
  m += `<path d="M${px} ${py + ph * 0.46}L${px + pw} ${py + ph * 0.3}" stroke="#d98a5a" stroke-width="2.6"/><path d="M${px + pw * 0.62} ${py}V${py + ph}" stroke="#d98a5a" stroke-width="2"/>`;
  m += `<circle cx="${px + pw * 0.52}" cy="${py + ph * 0.42}" r="${ph * 0.16}" fill="none" stroke="#c8281a" stroke-width="1" stroke-dasharray="3 2"/>`;
  s += f(`<g clip-path="${c}">${m}</g>`, 'paper');
  // T-square and set square
  s += `<rect x="${x - 4}" y="${y + h * 0.62}" width="${w * 0.86}" height="5" fill="${lg([[0, '#f0d890', 0.9], [1, '#c8a850', 0.9]])}"/><rect x="${x - 8}" y="${y + h * 0.52}" width="5" height="${h * 0.3}" fill="#5a3a22"/>`;
  s += `<path d="M${x + w * 0.66} ${y + h * 0.6}l${w * 0.18} 0l${-w * 0.18} ${-h * 0.42}z" fill="#9ad0c8" opacity=".45" stroke="#5a8a84" stroke-width=".8"/>`;
  s += `<rect x="${x}" y="${y + h - 4}" width="${w}" height="7" fill="${vgrad('#7a5a3a')}"/>`;
  return s;
}

// The parchment, an old-style chart of an imaginary coast: torn edges, a coastline with hatching, a rose of lines
function parchment(x, y, w, h, rot = -3) {
  const edge = [];
  for (let i = 0; i <= 20; i++) edge.push([i * w / 20, R(-2, 2)]);
  for (let i = 1; i <= 12; i++) edge.push([w + R(-2, 2), i * h / 12]);
  for (let i = 19; i >= 0; i--) edge.push([i * w / 20, h + R(-2, 2)]);
  for (let i = 11; i >= 1; i--) edge.push([R(-2, 2), i * h / 12]);
  let s = poly(edge.map(([a, b]) => [a + 3, b + 4]), '#000', ' opacity=".4" filter="url(#b3)"');
  s += f(poly(edge, rg([[0, '#f0dfb4'], [0.7, '#dcc08a'], [1, '#a8824a']], 0.55, 0.45, 0.75)), 'paper', 'stain', 'mt');
  const coast = `M${w * 0.06} ${h * 0.5}Q${w * 0.16} ${h * 0.3} ${w * 0.3} ${h * 0.36}T${w * 0.5} ${h * 0.28}Q${w * 0.62} ${h * 0.2} ${w * 0.72} ${h * 0.34}T${w * 0.9} ${h * 0.4}Q${w * 0.86} ${h * 0.6} ${w * 0.66} ${h * 0.62}T${w * 0.4} ${h * 0.7}Q${w * 0.2} ${h * 0.74} ${w * 0.06} ${h * 0.5}z`;
  s += `<path d="${coast}" fill="#cdb07a" opacity=".7"/><path d="${coast}" fill="none" stroke="#5a3a1a" stroke-width="1.2" opacity=".85"/><path d="${coast}" fill="none" stroke="#5a3a1a" stroke-width="5" opacity=".12"/>`;
  for (let i = 0; i < 18; i++) { const mx = w * R(0.25, 0.7), my = h * R(0.38, 0.56); s += `<path d="M${n1(mx - 5)} ${n1(my + 3)}l5 -6 5 6" stroke="#6a4a22" stroke-width=".8" fill="none" opacity=".7"/>`; }
  const rx = w * 0.82, ry = h * 0.78;
  for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8; s += `<path d="M${n1(rx)} ${n1(ry)}L${n1(rx + Math.cos(a) * w * 0.5)} ${n1(ry + Math.sin(a) * w * 0.5)}" stroke="#7a5a2a" stroke-width=".4" opacity=".35"/>`; }
  s += `<circle cx="${rx}" cy="${ry}" r="11" fill="none" stroke="#6a4a22" stroke-width=".8"/><path d="M${rx} ${ry - 16}l3 14-3 18-3-18z" fill="#6a4a22" opacity=".8"/><path d="M${rx - 16} ${ry}l14 3 18-3-18-3z" fill="#6a4a22" opacity=".6"/>`;
  s += `<path d="M${w * 0.12} ${h * 0.86}Q${w * 0.3} ${h * 0.8} ${w * 0.5} ${h * 0.9}" stroke="#7a2a1a" stroke-width=".9" stroke-dasharray="3 2.4" fill="none" opacity=".7"/>`;
  const c = k.clip(poly(edge, '#000'));
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><g>${s}</g><rect width="${w}" height="${h}" fill="${rg([[0, '#000', 0], [0.75, '#000', 0], [1, '#3a2008', 0.35]])}" clip-path="${c}"/></g>`;
}

// Shelves of old civil-registry books: thick volumes in vellum and leather, numbered labels, some lying flat
function registryShelf(x, y, w, h, rows = 4) {
  let s = f(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${vgrad('#4a3220', -0.1, -0.3)}"/>`, 'wood');
  const rh = h / rows;
  for (let r = 0; r < rows; r++) {
    const by = y + r * rh + rh - 5;
    s += `<rect x="${x}" y="${y + r * rh}" width="${w}" height="${rh}" fill="#000" opacity=".22"/>`;
    for (let bx = x + 4; bx < x + w - 14;) {
      if (R(0, 1) < 0.1) { // a pile lying flat
        for (let j = 0; j < 3; j++) s += f(`<rect x="${n1(bx)}" y="${n1(by - 8 - j * 8)}" width="34" height="7.4" fill="${vgrad(k.pick(['#c9b48a', '#6a4a2a', '#8a6a42']), 0.12, -0.2)}"/>`, 'grit') + `<rect x="${n1(bx + 2)}" y="${n1(by - 2 - j * 8)}" width="30" height="1.2" fill="#efe4c6" opacity=".7"/>`;
        bx += 38; continue;
      }
      const bw = R(10, 16), bh = R(rh * 0.68, rh * 0.86), c = k.pick(['#c9b48a', '#b89a6a', '#6a4a2a', '#7a3a22', '#8a6a42', '#d9c8a0', '#4a3a2a']);
      s += f(`<rect x="${n1(bx)}" y="${n1(by - bh)}" width="${n1(bw)}" height="${n1(bh)}" fill="${cyl(c, 0.3)}"/>`, 'grit') + `<path d="M${n1(bx)} ${n1(by - bh + 5)}h${n1(bw)}M${n1(bx)} ${n1(by - 6)}h${n1(bw)}" stroke="#3a2412" stroke-width="1" opacity=".55"/><rect x="${n1(bx + bw * 0.2)}" y="${n1(by - bh * 0.62)}" width="${n1(bw * 0.6)}" height="${n1(bh * 0.16)}" fill="#efe6cc" opacity=".85"/><rect x="${n1(bx + bw * 0.3)}" y="${n1(by - bh * 0.56)}" width="${n1(bw * 0.4)}" height="1" fill="#3a3a3a" opacity=".6"/>`;
      bx += bw + R(0.4, 1.4);
    }
    s += `<rect x="${x}" y="${by}" width="${w}" height="5" fill="${vgrad('#6a4a2e', 0.1, -0.1)}"/>`;
  }
  return s + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d9c8a0" opacity=".08"/>`;
}

// A chest of drawers (cómoda)
function comoda(x, y, w = 110, h = 80, col = '#efe6d6') {
  let s = shadow(x + w / 2 - 8, y, w / 2 + 8, 4, 0.4) + f(`<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${lg([[0, shade(col, -0.12)], [0.7, col], [1, shade(col, 0.05)]], 0, 0, 1, 0)}"/>`, 'wood');
  s += `<rect x="${x - 4}" y="${y - h - 5}" width="${w + 8}" height="6" fill="${vgrad(shade(col, 0.05), 0.05, -0.15)}"/>`;
  for (let i = 0; i < 3; i++) { const dy = y - h + 6 + i * ((h - 10) / 3); s += `<rect x="${x + 5}" y="${n1(dy)}" width="${w - 10}" height="${n1((h - 10) / 3 - 4)}" fill="none" stroke="${shade(col, -0.25)}" stroke-width="1"/><circle cx="${x + w * 0.3}" cy="${n1(dy + (h - 10) / 6 - 2)}" r="2" fill="${ball('#c9a85a')}"/><circle cx="${x + w * 0.7}" cy="${n1(dy + (h - 10) / 6 - 2)}" r="2" fill="${ball('#c9a85a')}"/>`; }
  return s;
}

// A wooden coffee rake, flat on the patio
const rake = (x, y, s = 1, rot = -18) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${shadow(30, 3, 40, 2, 0.35)}<path d="M0 0H90" stroke="#8a6a42" stroke-width="2.6" stroke-linecap="round"/><rect x="88" y="-10" width="5" height="22" rx="1" fill="${vgrad('#7a5a36')}"/></g>`;

// Long open-fronted farm shed: zinc roof on posts, the dark inside
function openShed(x, y, w, h, roofCol = '#9aa3aa') {
  let s = k.cast(x - 4, y, w * 0.7, h * 0.5, 0.25);
  s += f(`<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${lg([[0, '#2a2420'], [1, '#4a4038']])}"/>`, 'mt', 'grit');
  s += f(`<path d="M${x - 14} ${y - h + 2}L${x + 6} ${y - h - 22}H${x + w + 12}L${x + w + 4} ${y - h + 2}z" fill="${lg([[0, shade(roofCol, 0.15)], [1, shade(roofCol, -0.15)]])}"/>`, 'rust', 'grit');
  for (let i = 0; i < w / 6; i++) s += `<path d="M${x - 12 + i * 6} ${y - h + 1}l20 -22" stroke="#000" stroke-width=".5" opacity=".25"/>`;
  s += `<rect x="${x - 14}" y="${y - h + 2}" width="${w + 18}" height="3" fill="${shade(roofCol, -0.3)}"/><rect x="${x}" y="${y - h + 5}" width="${w}" height="10" fill="#000" opacity=".35" filter="url(#b2)"/>`;
  for (let i = 0; i < 5; i++) { const px = x + i * ((w - 5) / 4); s += f(`<rect x="${n1(px)}" y="${y - h + 4}" width="5" height="${h - 4}" fill="${cyl('#8a6a42', 0.3)}"/>`, 'woodv'); }
  return s;
}

// A concrete frame going up: columns and floor slabs, rebar sticking up from the top
function concreteFrame(x, y, w, floors = 3, fh = 34) {
  let s = k.cast(x - 4, y, w * 0.7, fh * floors * 0.4, 0.22);
  for (let fl = 0; fl < floors; fl++) {
    const yy = y - fl * fh;
    for (let i = 0; i < 4; i++) s += f(`<rect x="${x + i * ((w - 8) / 3)}" y="${yy - fh + 6}" width="8" height="${fh - 6}" fill="${lg([[0, '#9a958b'], [0.7, '#c9c4b8'], [1, '#aaa598']], 0, 0, 1, 0)}"/>`, 'grit', 'mt');
    s += f(`<rect x="${x - 6}" y="${yy - fh}" width="${w + 12}" height="7" fill="${vgrad('#c4bfb4', 0.08, -0.25)}"/>`, 'grit', 'stain') + `<rect x="${x}" y="${yy - fh + 7}" width="${w}" height="6" fill="#000" opacity=".25" filter="url(#b2)"/>`;
    if (fl === 0) s += k.blocks(x + 10, yy, 3, 5).replace(/^/, '') ;
  }
  const top = y - floors * fh;
  for (let i = 0; i < 4; i++) { const cx = x + 4 + i * ((w - 8) / 3); s += `<path d="M${cx - 2} ${top}v-16M${cx} ${top}v-18M${cx + 2} ${top}v-15" stroke="#6a3a22" stroke-width=".9"/>`; }
  return s;
}

// A steel workbench with a vice; a red rolling tool chest
const vice = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(-2, 0, 16, 3, 0.4)}<rect x="-14" y="-6" width="28" height="6" fill="${cyl('#3a5a7a', 0.4)}"/><rect x="-10" y="-20" width="9" height="14" fill="${cyl('#3a5a7a', 0.4)}"/><rect x="1" y="-20" width="9" height="14" fill="${cyl('#3a5a7a', 0.4)}"/><rect x="10" y="-15" width="18" height="2.6" fill="${cyl('#c9ced2')}"/><rect x="26" y="-20" width="2.4" height="12" fill="${cyl('#c9ced2')}"/></g>`;
function toolChest(x, y, w = 70, h = 90, c = '#b81a1a') {
  let s = shadow(x + w / 2 - 6, y, w / 2 + 6, 4, 0.45) + `<rect x="${x}" y="${y - h}" width="${w}" height="${h - 8}" fill="${lg([[0, shade(c, -0.25)], [0.7, c], [1, shade(c, 0.12)]], 0, 0, 1, 0)}"/>`;
  for (let i = 0; i < 6; i++) { const dy = y - h + 4 + i * ((h - 16) / 6); s += `<rect x="${x + 3}" y="${n1(dy)}" width="${w - 6}" height="${n1((h - 16) / 6 - 2)}" fill="${vgrad(c, 0.12, -0.12)}"/><rect x="${x + w * 0.2}" y="${n1(dy + 2)}" width="${w * 0.6}" height="2" fill="${cyl('#c9ced2')}"/>`; }
  s += `<circle cx="${x + 8}" cy="${y - 4}" r="4" fill="#1a1a1a"/><circle cx="${x + w - 8}" cy="${y - 4}" r="4" fill="#1a1a1a"/>`;
  return s;
}
// Spanners hung by size on a shadow board
function spanners(x, y, n = 8) {
  let s = f(`<rect x="${x}" y="${y}" width="${n * 16 + 12}" height="80" fill="${vgrad('#e6e0d0', 0.05, -0.1)}"/>`, 'grit') + `<rect x="${x + 2}" y="${y + 3}" width="${n * 16 + 12}" height="80" fill="#000" opacity=".2" filter="url(#b2)"/>`;
  for (let i = 0; i < n; i++) { const cx = x + 12 + i * 16, len = 30 + i * 5; s += `<g transform="translate(${cx} ${y + 8})"><path d="M2 3v${len}" stroke="#000" stroke-width="4" opacity=".18" filter="url(#b1)"/><rect x="-2" y="2" width="4" height="${len}" rx="2" fill="${cyl('#b8c0c6', 0.5)}"/><circle cy="2" r="5" fill="${cyl('#c9d0d5', 0.5)}"/><rect x="-2" y="-4" width="4" height="5" fill="#e6e0d0"/><circle cy="${len + 2}" r="4" fill="${cyl('#c9d0d5', 0.5)}"/><circle cy="${len + 2}" r="1.8" fill="#e6e0d0"/></g>`; }
  return s;
}

// The plan's skyline seen through a window
const skyline = (y, pal = ['#c9c4bc', '#d9d0c0', '#b8b4ac', '#e2dccc']) => { let s = ''; for (let x = -10; x < 500;) { const w = R(16, 34), h = R(24, 80); s += `<rect x="${n1(x)}" y="${n1(y - h)}" width="${n1(w)}" height="${n1(h)}" fill="${k.pick(pal)}"/>${Array.from({ length: Math.floor(h / 8) }, (_, i) => `<rect x="${n1(x + 3)}" y="${n1(y - h + 4 + i * 8)}" width="${n1(w - 6)}" height="2" fill="#6a7a8a" opacity=".35"/>`).join('')}`; x += w + R(1, 6); } return s; };

// ---- Pieces for the closer scenes
// A coffee bush (cafeto): a dark glossy crown with clusters of red and green cherries
function cafeto(x, y, s = 1) {
  let t = `<path d="M${x - 1.5 * s} ${y}l${n1(1 * s)} ${n1(-14 * s)}h${n1(1.4 * s)}l${n1(1 * s)} ${n1(14 * s)}z" fill="#4a3422"/>` + k.crown(x, y - 18 * s, 20 * s, 16 * s, ['#132a10', '#1f3a16', '#2e5220', '#3f6a2a', '#5a8a36'], 46, 4.6 * s);
  for (let i = 0; i < 16; i++) { const a = R(0, Math.PI * 2), r = Math.sqrt(k.rnd()); t += `<circle cx="${n1(x + Math.cos(a) * 16 * s * r)}" cy="${n1(y - 18 * s + Math.sin(a) * 12 * s * r)}" r="${n1(1.6 * s)}" fill="${ball(k.pick(['#b8141a', '#d0281e', '#9a1012', '#6a8a2a']))}"/>`; }
  return t;
}
// Drying coffee cherries spread on a patio, raked into long ridges; (x0..x1, y0..y1) the area, ridges across
function coffeeBed(x0, x1, y0, y1) {
  let s = f(`<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${lg([[0, '#6a3a20'], [1, '#4a2412']])}"/>`, 'grit', 'mt');
  for (let i = 0; i < 2600; i++) { const t = Math.pow(k.rnd(), 0.8), yy = y0 + t * (y1 - y0), r = 0.6 + t * 1.8; s += `<ellipse cx="${n1(R(x0, x1))}" cy="${n1(yy)}" rx="${n1(r)}" ry="${n1(r * 0.75)}" fill="${k.pick(['#7a2a14', '#5a1a0e', '#8a3a1a', '#6a3a1e', '#9a4a22', '#3a1a0c'])}"/>`; }
  for (let yy = y0 + 4, d = 4; yy < y1; d *= 1.28, yy += d) s += `<path d="M${x0} ${n1(yy)}Q${(x0 + x1) / 2} ${n1(yy - d * 0.25)} ${x1} ${n1(yy)}" stroke="#2a0e06" stroke-width="${n1(0.4 + d * 0.08)}" opacity=".3" fill="none"/><path d="M${x0} ${n1(yy - d * 0.3)}Q${(x0 + x1) / 2} ${n1(yy - d * 0.55)} ${x1} ${n1(yy - d * 0.3)}" stroke="#c9703a" stroke-width="${n1(0.4 + d * 0.06)}" opacity=".35" fill="none"/>`;
  return s;
}
// A ship-to-shore gantry crane of the port: two portal legs, the boom out over the water, the trolley and its cables
function gantry(x, y, s = 1, c = '#c84a22') {
  const leg = (lx) => `<rect x="${lx - 3}" y="-128" width="6" height="128" fill="${cyl(c, 0.35)}"/>`;
  let t = leg(-34) + leg(34) + `<rect x="-38" y="-70" width="76" height="6" fill="${shade(c, -0.15)}"/>`;
  t += `<path d="M-34-70L34-12M34-70L-34-12" stroke="${shade(c, -0.25)}" stroke-width="2.4"/>`;
  t += `<rect x="-170" y="-134" width="236" height="8" fill="${vgrad(c, 0.15, -0.2)}"/><rect x="-38" y="-176" width="8" height="50" fill="${cyl(c, 0.3)}"/><rect x="30" y="-176" width="8" height="50" fill="${cyl(c, 0.3)}"/>`;
  t += `<path d="M-34-176L-160-134M34-176L60-134" stroke="${shade(c, -0.3)}" stroke-width="1.4"/><path d="M-34-176L-100-134" stroke="${shade(c, -0.3)}" stroke-width="1"/>`;
  t += `<rect x="-30" y="-124" width="28" height="18" fill="${vgrad('#e8e4da', 0.1, -0.2)}"/><rect x="-26" y="-120" width="20" height="6" fill="#2a3a48"/>`;
  t += `<rect x="-132" y="-130" width="14" height="8" fill="#3a3c3e"/><path d="M-128-122V-72M-122-122V-72" stroke="#2a2a2a" stroke-width=".6"/><rect x="-136" y="-72" width="22" height="5" fill="#d9a020"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${t}</g>`;
}
// A cargo ship lying at the quay, seen side-on, bow to the left: the hull, stacked containers and the white bridge aft
function ship(x, y, w = 240, s = 1) {
  let t = f(`<path d="M0-26H${w}L${w - 10} 0H14Q4-10 0-26z" fill="${lg([[0, '#2a3a4a'], [0.75, '#1a2632'], [0.76, '#8a2a1e'], [1, '#6a1e16']])}"/>`, 'rust', 'grit');
  t += `<rect x="0" y="-27" width="${w}" height="2.4" fill="#e8e4da"/>`;
  const pal = ['#2a6a9a', '#b8401a', '#3a7a4a', '#d9a020', '#8a2a2a', '#5a6a7a', '#e6e2d8'];
  for (let bx = 26; bx < w - 70; bx += 24) for (let r = 0; r < 3 + ((bx / 24) % 2); r++) { const c = k.pick(pal); t += f(`<rect x="${bx}" y="${-38 - r * 11}" width="23" height="11" fill="${vgrad(c, 0.12, -0.2)}"/>`, 'grit') + `<rect x="${bx}" y="${-38 - r * 11}" width="23" height="11" fill="none" stroke="#000" stroke-width=".4" opacity=".4"/>`; }
  t += f(`<rect x="${w - 62}" y="-74" width="44" height="47" fill="${vgrad('#efece4', 0.05, -0.15)}"/><rect x="${w - 66}" y="-82" width="52" height="9" fill="${vgrad('#efece4', 0.08, -0.12)}"/>`, 'mt', 'grit');
  for (let r = 0; r < 3; r++) t += `<rect x="${w - 58}" y="${-68 + r * 13}" width="36" height="4" fill="#2a3a48" opacity=".85"/>`;
  t += `<rect x="${w - 64}" y="-79" width="48" height="3.4" fill="#2a3a48"/><rect x="${w - 34}" y="-100" width="7" height="18" fill="${cyl('#d9d4c8', 0.3)}"/><rect x="${w - 35}" y="-102" width="9" height="4" fill="#2a2a2a"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${t}</g>`;
}
// Rice in rows running to a vanishing point (vx, vy) between x0 and x1, from y0 to the bottom; water shining between the rows
function riceField(x0, x1, y0, vx, vy, flip = false) {
  const c = k.clip(`<path d="M${x0} 300V${y0}H${x1}V300z"/>`);
  let s = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${300 - y0}" fill="${lg([[0, '#a8c868'], [0.25, '#7aa83a'], [1, '#4f7f22']])}"/>`;
  for (let i = -40; i <= 40; i++) {
    const bx = vx + i * 22;
    s += `<path d="M${vx} ${vy}L${n1(bx)} 300" stroke="#cfe0e4" stroke-width="${n1(1.2)}" opacity=".35"/>`;
    for (let t = 0.04; t < 1.02; t *= 1.13) {
      const px = vx + (bx - vx) * t, py = vy + (300 - vy) * t; if (py < y0 + 2 || px < x0 - 10 || px > x1 + 10) continue;
      const h = 1.4 + t * 12, w = 0.8 + t * 5;
      s += `<path d="M${n1(px - w)} ${n1(py)}q${n1(w * 0.4)} ${n1(-h * 0.6)} ${n1(-w * 0.2)} ${n1(-h)}M${n1(px)} ${n1(py)}q${n1(w * 0.2)} ${n1(-h * 0.7)} ${n1(w * 0.5)} ${n1(-h * 1.1)}M${n1(px + w)} ${n1(py)}q${n1(-w * 0.2)} ${n1(-h * 0.5)} ${n1(w * 0.6)} ${n1(-h * 0.85)}" stroke="${k.pick(['#5a8a2a', '#7aaa3a', '#8cbc44', '#4a7a22', '#9ac850'])}" stroke-width="${n1(0.4 + t * 1.3)}" fill="none" stroke-linecap="round"/>`;
    }
  }
  return `<g clip-path="${c}">${f(s, 'mt')}</g>`;
}

module.exports = {
  // Código Tributario: a tax-office desk by louvred windows: forms with a stamp, the ledger, a calculator, the rubber stamp
  'ley-11-92-codigo-tributario': ['indoor', () => k.room({ wall: '#e2d8c0', floor: 'granito' })
    + k.calendar(40, 34, 60, 70, [3, 2])
    + k.wallWindow(300, 30, 120, 92, k.sky() + k.cloud(330, 50, 40, 12) + k.building({ x: 318, y: 124, w: 56, h: 30, paint: '#e8b07a', roof: 'zinc', rh: 12, peel: false }) + k.palma(398, 126, 0.42), '#eee6d4', '#4a6a5a')
    + desk(276, 128, '#5a3a24', 24)
    + k.paper(20, 168, 92, 66, -7, { stamp: '#1f3a7a', lines: 8 }) + k.paper(32, 164, 92, 66, 3, { lines: 9, sig: true })
    + k.openBook(140, 170, 160, 64, '#1f3a2a') + Array.from({ length: 3 }, (_, i) => `<path d="M${182 + i * 40} 176v58" stroke="#a8281a" stroke-width=".7" opacity=".5"/>`).join('')
    + k.calculator(326, 168, 1.25) + k.stampTool(410, 236, 1.7) + k.pen(150, 258, 64, -8, '#1f2a5a')
    + k.owl(404, 126, 0.46, true)],

  // Ley de la Cédula: the identity card and the fingerprint card with its ink pad on the registry counter
  'ley-8-92-cedula': ['indoor', () => k.room({ wall: '#cdd6cf', floor: 'tile', wainscot: '#8a9a8e' })
    + k.signBoard(150, 36, 180, 26, 'REGISTRO · CÉDULAS', { posts: false, size: 12, fg: '#1f3a5a', bg: '#f2f0e8' })
    + k.clock(410, 60, 15, [9, 40])
    + desk(258, 88, '#c4ae86', 42)
    + printCard(36, 184, 150, 70, -4) + k.idCard(214, 190, -6, 1.6, '#1f3a7a')
    + inkPad(370, 238, 1.15) + k.pen(250, 254, 56, -14, '#2a2a2a')
    + k.owl(450, 250, 0.46, true)],

  // Ley de Zonas Francas: an industrial park behind its fence: long sheds, stacked containers, a lorry leaving the gate
  'ley-8-90-zonas-francas': ['overcast', () => k.sky() + k.cloud(120, 40, 150, 24, 0.7) + k.cordillera(146, '#5a7a52') + k.ground(166, 'concrete')
    + k.building({ x: 214, y: 220, w: 250, h: 70, paint: '#dcd8ce', roof: 'zinc', rh: 16, win: 'glass', nwin: 5, door: 'shutter', peel: false, side: 30 })
    + k.container(4, 250, 100, 38, '#2a6a9a') + k.container(104, 250, 100, 38, '#b8401a') + k.container(20, 212, 100, 38, '#3a7a4a') + k.container(120, 212, 80, 38, '#d9a020') + k.container(50, 174, 100, 38, '#8a2a2a')
    + chainFence(0, 480, 268, 30, [196, 344])
    + `<rect x="192" y="190" width="7" height="80" fill="#6a747a"/><rect x="341" y="190" width="7" height="80" fill="#6a747a"/>` + k.signBoard(200, 176, 140, 22, 'ZONA FRANCA', { posts: false, size: 12, fg: '#1f3a5a' })
    + truck(300, 298, 1.15)
    + k.owl(318, 176, 0.46, true)],

  // Impuesto a la vivienda: a large villa with its pool and garden, behind wrought-iron gates, golden light
  'ley-18-88-impuesto-a-la-vivienda': ['golden', () => k.sky() + k.cloud(140, 70, 120, 24) + k.cordillera(190, '#56783e') + k.ground(214, 'grass')
    + k.palma(140, 232, 1.05) + k.palma(456, 230, 0.95)
    + k.building({ x: 190, y: 236, w: 230, h: 80, paint: '#f2e4cc', roof: 'tile', rh: 30, floors: 2, win: 'glass', door: 'glass', cols: 6, balcony: true, peel: false, side: 34 })
    + k.shrubs(180, 430, 240, 10) + k.croton(150, 200, 244)
    + pool(260, 266, 200, 22)
    + poly([[60, 300], [150, 300], [196, 240], [176, 240]], vgrad('#c9b89a', 0.05, -0.1))
    + ironGate(36, 288, 150, 62)
    + k.blades(240, 300, 60)
    + k.owl(28, 210, 0.46)],

  // Ley de Drogas: sealed evidence boxes and the case file on a steel table under a cold hanging lamp
  'ley-50-88-drogas': ['indoor', () => k.room({ wall: '#7a868c', floor: 'granito', floorCol: '#8a9094' })
    + `<rect width="480" height="300" fill="#0a1420" opacity=".35"/>`
    + `<rect x="20" y="60" width="4" height="168" fill="#5a6268"/><rect x="126" y="60" width="4" height="168" fill="#5a6268"/>` + [100, 150, 200].map((y) => `<rect x="20" y="${y}" width="110" height="4" fill="#6a7278"/>`).join('')
    + k.archiveBox(30, 100, 40, 30) + k.archiveBox(78, 100, 40, 26) + k.archiveBox(34, 150, 44, 32) + k.archiveBox(84, 150, 36, 24) + k.archiveBox(30, 200, 40, 30) + k.archiveBox(76, 200, 46, 34)
    + `<rect x="10" y="50" width="130" height="182" fill="#0a1420" opacity=".25"/>`
    + coldLamp(260, 70, 200)
    + k.table(120, 236, 290, { depth: 30, front: 9, col: '#8a949a' })
    + evidenceBox(150, 228, 80, 50) + evidenceBox(244, 222, 66, 40) + evidenceBox(250, 182, 54, 34)
    + k.expediente(326, 214, 70, 14, -4) + k.paper(330, 186, 44, 30, 6, { lines: 4, stamp: '#b81a1a' })
    + k.owl(388, 210, 0.46, true)],

  // Pensiones del Estado: the pension booklet, a few coins and the reading glasses on a table by the window
  'ley-379-81-pensiones-del-estado': ['indoor', () => k.room({ wall: '#ead8b4', floor: 'tile' })
    + k.wallWindow(270, 28, 170, 112, k.sky() + k.cloud(320, 46, 60, 16) + k.cordillera(120) + k.building({ x: 300, y: 138, w: 74, h: 40, paint: '#9ac8b8', roof: 'zinc', rh: 14, wood: true }) + k.mango(410, 140, 0.45), '#f2ead8', '#6a8a5a')
    + k.pottedPlant(80, 170, 0.9)
    + desk(276, 112, '#7a4a2a', 26)
    + booklet(70, 182, 160, 80, '#7a2a1a', { rot: -6, stamp: '#1f3a7a' })
    + k.coins(290, 232, 7, 13) + k.coins(326, 248, 3, 12) + k.coins(262, 254, 2, 12)
    + glasses(380, 210, 1.7, -10) + k.cup(440, 256, 1.3)
    + k.owl(424, 143, 0.46, true)],

  // INFOTEP: the training workshop: an engine on its stand, spanners on a shadow board, the vice, a red tool chest, a hard hat
  'ley-116-80-infotep': ['indoor', () => k.room({ wall: '#c9c4b4', floor: 'granito', floorCol: '#8e8a82' })
    + spanners(40, 50, 9)
    + `<rect x="290" y="28" width="150" height="6" rx="3" fill="#f4f8ff"/><ellipse cx="365" cy="40" rx="90" ry="16" fill="#f4f8ff" opacity=".35" filter="url(#b8)"/>`
    + k.table(16, 196, 190, { depth: 14, front: 10, col: '#6a6e72' }) + vice(56, 182, 1.2) + k.hardhat(160, 182, 1.1) + k.pen(96, 186, 30, -4, '#c8281a')
    + toolChest(378, 262, 76, 104)
    + k.engine(292, 270, 1.7)
    + `<ellipse cx="272" cy="286" rx="40" ry="5" fill="#1a1612" opacity=".35" filter="url(#b3)"/>`
    + k.owl(416, 156, 0.46, true)],

  // Ley de Cooperativas: a mountain coffee cooperative: beans drying on the concrete patio, the sacks stacked by the shed
  'ley-127-64-cooperativas': ['morning', () => k.sky() + k.cloud(110, 40, 100, 20) + k.cordillera(132, '#3e6a32')
    + k.range({ base: 160, peaks: [[90, 24, 130], [330, 16, 110]], amp: 6, col: '#4a7a36', trees: 240, treeCol: '#2a4a1f' })
    + `<rect y="112" width="480" height="40" fill="${lg([[0, '#eef2f0', 0], [0.5, '#eef2f0', 0.6], [1, '#eef2f0', 0]])}" filter="url(#b5)"/>`
    + k.ground(168, 'red')
    + [12, 44, 80, 116, 150, 186, 222].map((x, i) => cafeto(x, 182 + (i % 2) * 3, 0.8)).join('')
    + k.building({ x: 268, y: 214, w: 196, h: 80, paint: '#c9a878', roof: 'zinc', rh: 22, wood: true, win: 'persiana', winCol: '#3a6a5a', side: 26, sign: 'CAFÉ', signCol: '#f2ead8', signText: '#5a2a14' })
    + f(`<path d="M-10 300L28 192H262L300 300z" fill="${vgrad('#c4beb0', 0.05, -0.1)}"/>`, 'grit', 'mt')
    + `<g clip-path="${k.clip('<path d="M2 300L34 198H256L288 300z"/>')}">${coffeeBed(0, 300, 198, 300)}</g>`
    + `<path d="M-10 300L28 192H262L300 300" stroke="#d9d4c8" stroke-width="3" fill="none"/>`
    + rake(70, 276, 1.5, -10)
    + k.sack(318, 292, 1.35, '#b89a6a', 'CAFÉ') + k.sack(372, 296, 1.35, '#a88a5a') + k.sack(426, 292, 1.35, '#b89a6a') + k.sack(344, 248, 1.25, '#a88a5a') + k.sack(398, 250, 1.25, '#b8a070')
    + cafeto(462, 236, 1.1)
    + k.owl(400, 196, 0.46, true)],

  // Divorcio: two wedding rings far apart on a dark table, the signed papers between them, a lamp
  'ley-1306-bis-divorcio': ['lamp', () => k.room({ wall: '#5a4a3e', floor: 'wood', wainscot: '#3a2a1e' })
    + `<rect width="480" height="300" fill="#0a0604" opacity=".35"/>`
    + `<rect x="150" y="30" width="170" height="104" fill="${vgrad('#8a6a32', 0.15, -0.2)}"/><rect x="160" y="40" width="150" height="84" fill="${lg([[0, '#6a8aa0'], [0.55, '#c9b890'], [0.56, '#3a6a7a'], [1, '#2a4a5a']])}"/><path d="M160 86Q200 78 240 84T310 80V90H160z" fill="#4a5a3a" opacity=".8"/><rect x="160" y="40" width="150" height="84" fill="#000" opacity=".25"/><rect x="154" y="134" width="170" height="6" fill="#000" opacity=".3" filter="url(#b2)"/>`
    + desk(282, 132, '#3a2214', 20)
    + k.lamp(400, 190, 1.5)
    + `<ellipse cx="300" cy="226" rx="170" ry="54" fill="#ffd890" opacity=".14" filter="url(#b8)"/>`
    + k.paper(180, 168, 84, 76, -3, { lines: 10, sig: true }) + k.paper(206, 176, 84, 76, 5, { lines: 10, sig: true, stamp: '#1f3a7a' })
    + k.pen(170, 262, 60, -6, '#1a1a1a')
    + ring(84, 238, 2.6, -8) + ring(396, 246, 2.3, 12)
    + k.book(20, 192, 80, 16, '#4a1a12') + k.book(26, 178, 74, 14, '#1f2a3a')
    + k.owl(60, 178, 0.46)],

  // Naturalización: the open passport and a certificate with its rosette, a pen, by a window onto a Zona Colonial street
  'ley-1683-naturalizacion': ['indoor', () => k.room({ wall: '#e8dcc6', floor: 'wood' })
    + k.wallWindow(120, 24, 240, 130, k.sky() + k.cloud(300, 44, 70, 18)
      + k.building({ x: 130, y: 156, w: 70, h: 90, paint: '#e6b84a', roof: 'flat', floors: 2, win: 'bars', balcony: true, door: 'wood', side: 8 })
      + k.building({ x: 206, y: 156, w: 74, h: 76, paint: '#5a9ab8', roof: 'flat', floors: 2, win: 'persiana', winCol: '#f2ecdc', door: 'wood', side: 6 })
      + k.building({ x: 286, y: 156, w: 70, h: 86, paint: '#d9785a', roof: 'flat', floors: 2, win: 'persiana', winCol: '#3a6a4a', balcony: true, side: 6 }) + k.flamboyan(356, 160, 0.4), '#f4efe2', '#2a5a7a')
    + desk(272, 96, '#6a3a1e', 28)
    + k.paper(40, 184, 110, 76, -5, { lines: 7, title: true, sig: true }) + rosette(70, 238, 1.2)
    + booklet(196, 196, 110, 62, '#1f2f5a', { rot: 4, photo: true, stamp: '#7a2a5a' })
    + k.pen(330, 252, 64, -22, '#1a1a1a')
    + k.owl(420, 206, 0.46, true)],

  // Impuesto sucesoral: the old family house in the campo under its mango tree, the will in an envelope on the porch table
  'ley-2569-impuesto-sucesoral': ['golden', () => k.sky() + k.cloud(330, 50, 100, 22) + k.cordillera(186, '#4a6e34') + k.ground(220, 'grass')
    + k.building({ x: 200, y: 254, w: 250, h: 92, paint: '#7aaea0', roof: 'zinc', rh: 30, wood: true, win: 'persiana', winCol: '#c97a3a', nwin: 4, side: 40 })
    + porch(196, 260, 258, 90, 174)
    + k.mango(96, 250, 1.25)
    + k.mecedora(250, 256, 0.8)
    + `<rect x="330" y="230" width="60" height="4" fill="${vgrad('#7a5a3a')}"/><path d="M336 234v22M384 234v22" stroke="#5a3a22" stroke-width="2.6"/>`
    + k.envelope(340, 214, 38, 18, -6, '#f2e6c4')
    + k.rooster(120, 286, 0.6) + k.blades(250, 300, 120)
    + k.owl(426, 238, 0.46, true)],

  // Ley de Cheques: an open chequebook on a leather desk pad, a pen, the bank statement, lamplight
  'ley-2859-cheques': ['lamp', () => k.room({ wall: '#6a5a48', floor: 'wood', wainscot: '#4a3626' })
    + `<rect width="480" height="300" fill="#0a0604" opacity=".25"/>`
    + desk(280, 136, '#4a2a16', 20)
    + poly([[120, 170], [430, 170], [450, 262], [100, 262]], vgrad('#1f3a2a', 0.08, -0.12)) + `<path d="M120 170H430L450 262H100z" fill="none" stroke="#c9a85a" stroke-width=".8" opacity=".6"/>`
    + statement(30, 160, 80, 104, -8)
    + chequebook(160, 186, 1.5, -3)
    + k.pen(300, 262, 80, -16, '#1a1a1a')
    + k.lamp(440, 178, 1.3)
    + k.owl(126, 262, 0.46)],

  // Honorarios de abogados: the lawyer's desk with the fee receipt, law books, a fountain pen and coffee, shelves behind
  'ley-302-honorarios-de-abogados': ['lamp', () => k.room({ wall: '#7a6250', floor: 'wood' })
    + k.bookshelf(20, 20, 200, 170, 4) + k.bookshelf(240, 20, 110, 170, 4)
    + `<rect width="480" height="300" fill="#0a0604" opacity=".2"/>`
    + k.table(-10, 238, 500, { depth: 44, front: 14, col: '#5a2e18' })
    + k.book(30, 214, 90, 14, '#6a1f1a') + k.book(36, 200, 84, 14, '#1f3a5a') + k.book(28, 186, 92, 14, '#2f4a2a')
    + k.paper(150, 200, 70, 42, -4, { lines: 5, title: true, sig: true, stamp: '#1f3a7a' })
    + k.pen(240, 230, 54, -10, '#1a1a1a') + k.cup(310, 232, 1.2)
    + k.lamp(380, 230, 1.3)
    + k.owl(74, 186, 0.46)],

  // Ley de Expropiación: a new road being cut beside a fenced lot with a small house, survey stakes marking the line
  'ley-344-expropiacion': ['overcast', () => k.sky() + zoom(1.3, 260, 262, k.cloud(100, 60, 150, 26, 0.7) + k.cloud(360, 50, 120, 20, 0.6) + k.cordillera(184, '#5a7a46') + k.ground(214, 'grass')
    + poly([[-10, 300], [250, 300], [250, 214], [150, 214]], k.lg([[0, '#b89a72'], [1, '#8f7352']]))
    + f(poly([[-10, 300], [250, 300], [250, 214], [150, 214]], '#a8885e'), 'mt', 'grit')
    + k.building({ x: 330, y: 246, w: 90, h: 50, paint: '#e8a0a8', roof: 'zinc', rh: 18, win: 'persiana', winCol: '#3a7a8a', side: 16 })
    + k.palma(452, 248, 0.75)
    + k.alambrada(270, 470, 266, 22)
    + [262, 258, 254, 250, 246].map((y, i) => k.stake(262 - i * 4, y + 30 - i * 10, 1 - i * 0.12)).join('')
    + k.theodolite(214, 290, 0.8)
    + dozer(120, 270, 1.05))
    + k.owl(302, 244, 0.46, true)],

  // Depósitos de alquiler: the bank counter behind glass: a deposit slip and a set of house keys pushed under the window
  'ley-4314-depositos-de-alquiler': ['indoor', () => k.room({ wall: '#c9b48e', floor: 'granito', wainscot: '#6a4a2e' })
    + k.vaultDoor(370, 120, 62) + k.cabinet(40, 200, 46, 110, false, '#8a8e86') + k.clock(150, 60, 15, [11, 5])
    + `<rect width="480" height="230" fill="#1a2a30" opacity=".18"/>`
    + `<rect x="16" y="14" width="448" height="200" fill="${lg([[0, '#d8ecf4', 0.32], [1, '#8ab8c8', 0.22]], 0, 0, 1, 1)}"/><path d="M50 14L150 214M90 14L190 214M310 14L380 150" stroke="#fff" stroke-width="12" opacity=".16"/><path d="M16 14V214M240 14V214M464 14V214M16 14H464" stroke="${'#9aa2a8'}" stroke-width="5"/>`
    + `<circle cx="128" cy="150" r="15" fill="#e6f2f6" opacity=".3" stroke="#8a9096" stroke-width="1.6"/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${n1(128 + Math.cos(i * 0.52) * 8)}" cy="${n1(150 + Math.sin(i * 0.52) * 8)}" r="1.1" fill="#5a6066"/>`).join('')}`
    + desk(280, 72, '#2f4a40', 50)
    + `<path d="M0 208H480" stroke="#e8f0ea" stroke-width="1.4" opacity=".5"/><rect x="70" y="208" width="120" height="10" rx="3" fill="#0a1210" opacity=".7"/>`
    + k.paper(96, 222, 130, 44, -3, { lines: 5, title: true, sig: true }) + k.keys(290, 246, 2.1, 15) + k.pen(60, 266, 48, -10, '#1f2a5a')
    + k.owl(432, 270, 0.46, true)],

  // Sanidad vegetal: crates of mangoes and avocados on the port inspection table, the stamp and a magnifying glass
  'ley-4990-sanidad-vegetal': ['noon', () => k.sky() + k.cloud(110, 44, 110, 22) + k.cloud(330, 30, 70, 14) + k.sea(132)
    + ship(30, 156, 250)
    + gantry(392, 168, 0.85)
    + k.container(300, 168, 60, 24, '#2a6a9a') + k.container(330, 144, 60, 24, '#e0a020')
    + k.ground(162, 'concrete') + `<rect y="160" width="480" height="4" fill="#e6e2d8"/>`
    + desk(270, 96, '#7a5a3a', 30)
    + k.crate(150, 222, 110, 'naranja') + k.crate(4, 250, 140, 'mango') + k.crate(150, 258, 126, 'aguacate') + k.crate(282, 226, 96, 'pina')
    + k.paper(330, 222, 72, 46, -6, { lines: 5, stamp: '#2a7a3a' }) + k.stampTool(432, 262, 1.5, '#2a7a3a')
    + magnifier(300, 262, 1.5, 20)
    + `<g transform="translate(290 270)">${shadow(0, 2, 12, 3, 0.4)}<ellipse cx="0" cy="-7" rx="11" ry="8" fill="${ball('#e0a020')}"/><ellipse cx="-3" cy="-10" rx="3" ry="2" fill="#fff" opacity=".35"/></g>`
    + k.owl(320, 202, 0.46, true)],

  // Ley de Condominios: the condominium tower at night, lit balconies, the pool glowing and royal palms in front
  'ley-5038-condominios': ['night', () => k.sky() + k.ground(230, 'concrete')
    + k.building({ x: 170, y: 240, w: 130, h: 220, paint: '#d9d2c4', floors: 9, win: 'glass', balcony: true, door: 'glass', peel: false, side: 30 })
    + Array.from({ length: 16 }, (_, i) => { const fl = 1 + (i * 5) % 8, c = i % 3; return k.litWindow(170 + 130 / 3 * (c + 0.5) - 8, 20 + fl * 24.4 + 5, 16, 11); }).join('')
    + k.building({ x: 360, y: 236, w: 90, h: 150, paint: '#c9c2b4', floors: 6, win: 'glass', balcony: true, peel: false, side: 20 })
    + `<rect width="480" height="300" fill="#0a1020" opacity=".25"/>`
    + pool(110, 286, 270, 30, true)
    + k.palma(80, 270, 1) + k.palma(420, 274, 0.9)
    + k.owl(392, 290, 0.46, true)],

  // Dominio de aguas: an irrigation canal with its sluice gate running through rice paddies, the Cordillera behind
  'ley-5852-dominio-de-aguas': ['morning', () => k.sky() + k.cloud(110, 50, 110, 22) + k.cloud(350, 34, 70, 16) + k.cordillera(150, '#4a7a3c')
    + k.range({ base: 160, peaks: [[400, 10, 90]], amp: 4, col: '#5a8a3e', trees: 120, treeCol: '#2a4a1f' })
    + riceField(0, 480, 158, 248, 152)
    + k.palma(70, 168, 0.4) + k.palma(96, 170, 0.36) + k.palma(410, 166, 0.42)
    + f(poly([[146, 300], [338, 300], [252, 156], [244, 156]], lg([[0, '#c8e0e8'], [0.4, '#8ab8c8'], [1, '#3a7a94']])), 'water')
    + poly([[146, 300], [126, 300], [243, 156], [244, 156]], lg([[0, '#9a958b'], [1, '#c9c4ba']], 0, 0, 1, 0)) + poly([[338, 300], [358, 300], [253, 156], [252, 156]], lg([[0, '#d9d4ca'], [1, '#aaa59b']], 0, 0, 1, 0))
    + `<path d="M196 300L246 170M288 300L250 170" stroke="#fff" stroke-width="1.2" opacity=".35" filter="url(#b1)"/>`
    + sluice(242, 236, 120, 1.15)
    + k.owl(314, 165, 0.46, true)],

  // Reforma agraria: a family plot with a thatched bohío, new furrows, a barbed-wire fence and the small tractor, rain coming
  'ley-5879-reforma-agraria': ['storm', () => k.sky() + zoom(1.35, 220, 250, k.cloudDeck(140) + k.cordillera(182, '#3e5a32') + k.ground(214, 'grass')
    + furrows(0, 480, 228, 300, 300, '#6a4a2e')
    + k.building({ x: 60, y: 238, w: 110, h: 46, paint: '#c9b48a', roof: 'thatch', rh: 30, wood: true, win: 'persiana', winCol: '#5a4a32', side: 18, peel: false })
    + k.plantain(196, 236, 0.55, false) + k.plantain(222, 240, 0.6) 
    + k.alambrada(0, 480, 232, 18)
    + k.palma(398, 224, 0.75) + k.tractor(350, 272, 1.1, '#2a6a3a'))
    + k.owl(318, 246, 0.46, true)],

  // Expresión del pensamiento: newspapers, an old radio and a microphone on the editor's desk
  'ley-6132-expresion-del-pensamiento': ['lamp', () => k.room({ wall: '#b8a888', floor: 'wood' })
    + k.paper(40, 40, 60, 80, -4, { lines: 10 }) + k.paper(110, 34, 60, 80, 3, { lines: 10 }) + `<circle cx="72" cy="44" r="2.4" fill="#c8281a"/><circle cx="140" cy="38" r="2.4" fill="#2a4a8a"/>`
    + k.clock(410, 56, 16, [6, 25])
    + desk(278, 110, '#5a3a22', 22)
    + k.newspapers(120, 252, 1.6)
    + k.radio(268, 246, 1.6)
    + k.mic(380, 250, 1.6)
    + k.lamp(424, 204, 1.1)
    + k.owl(268, 175, 0.46)],

  // Fomento agrícola: the open farm shed with seed sacks and a parked tractor, a field being ploughed beyond
  'ley-6186-fomento-agricola': ['noon', () => k.sky() + k.cloud(340, 44, 120, 24) + k.cordillera(160, '#4e7a3c') + k.ground(184, 'grass')
    + furrows(240, 480, 186, 222, 400, '#7a5a3a', 30) + k.palma(462, 194, 0.5) + k.alambrada(240, 480, 224, 14)
    + openShed(14, 262, 280, 124)
    + k.sack(52, 262, 1.25, '#d9cdb0') + k.sack(100, 262, 1.25, '#cfc0a0', 'ABONO') + k.sack(148, 262, 1.25, '#d9cdb0') + k.sack(196, 262, 1.25, '#cfc0a0')
    + k.sack(76, 210, 1.2, '#cfc0a0') + k.sack(124, 210, 1.2, '#d9cdb0', 'SEMILLA') + k.sack(172, 210, 1.2, '#cfc0a0')
    + k.blades(262, 300, 120)
    + k.tractor(390, 290, 1.7, '#c8281a')
    + k.owl(124, 158, 0.46, true)],

  // Planeamiento urbano: the drafting board with a city plan, T-square and set square, a window over the city
  'ley-6232-planeamiento-urbano': ['indoor', () => k.room({ wall: '#dcdad2', floor: 'wood' })
    + k.wallWindow(330, 30, 120, 110, k.sky() + skyline(110) + skyline(150, ['#a8a49c', '#bdb6aa', '#cfc8ba']), '#f4f2ea', null)
    + draftingBoard(60, 90, 250, 140)
    + k.pencil(150, 150, 44, 16)
    + `<path d="M320 70l-22 40" stroke="#3a3a3a" stroke-width="2.4"/><path d="M290 104l18 10-10 10z" fill="${cyl('#2a4a3a')}"/>`
    + k.owl(282, 226, 0.46, true)],

  // Actos del estado civil (repealed): an old archive of civil-registry books, a shaft of dusty light from a high window
  'ley-659-actos-del-estado-civil': ['indoor', () => k.room({ wall: '#8a7a62', floor: 'wood', floorCol: '#5a4028' })
    + `<rect width="480" height="300" fill="#140a04" opacity=".4"/>`
    + registryShelf(14, 16, 250, 210, 4)
    + `<rect x="380" y="20" width="60" height="44" fill="${lg([[0, '#fff6dc'], [1, '#e8d8b0']])}"/>` + k.barsOver(380, 20, 60, 44, 4)
    + k.shaft(380, 64, 60, 240, 0.3)
    + Array.from({ length: 60 }, () => { const t = R(0, 1); return `<circle cx="${n1(380 - t * 120 + R(0, 60 + t * 20))}" cy="${n1(64 + t * 230)}" r="${n1(R(0.3, 0.9))}" fill="#fff6dc" opacity="${n1(R(0.3, 0.8))}"/>`; }).join('')
    + k.table(270, 236, 190, { depth: 20, front: 10, col: '#4a2e1a' })
    + k.openBook(300, 196, 120, 34, '#6a4a2a')
    + k.archiveBox(240, 300, 50, 34)
    + k.owl(440, 232, 0.46, true)],

  // Urbanización y ornato: a tidy residential street: painted houses behind verjas, sidewalk trees, a clean kerb
  'ley-675-urbanizacion-y-ornato': ['morning', () => k.sky() + k.cloud(120, 50, 110, 24) + k.cordillera(184) + k.ground(222, 'concrete')
    + k.building({ x: 20, y: 236, w: 110, h: 58, paint: '#f2d8a0', roof: 'flat', win: 'bars', side: 18, peel: false })
    + k.building({ x: 180, y: 236, w: 120, h: 62, paint: '#b8d8c8', roof: 'tile', rh: 20, win: 'persiana', winCol: '#3a6a8a', side: 18, peel: false })
    + k.building({ x: 350, y: 236, w: 110, h: 56, paint: '#f0b8a8', roof: 'flat', win: 'bars', tank: true, side: 18, peel: false })
    + k.verja(0, 480, 256, 12, '#ebe6da')
    + k.shrubs(0, 480, 244, 6)
    + `<rect y="256" width="480" height="18" fill="${vgrad('#cfcabe', 0.05, -0.1)}"/>${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 32} 256v18" stroke="#9a958b" stroke-width=".6"/>`).join('')}`
    + k.flamboyan(160, 268, 0.55) + k.limb(330, 268, 330, 220, 5) + k.crown(330, 206, 30, 24)
    + k.road(278, 30, false)
    + k.owl(240, 268, 0.46)],

  // Reglamentos de construcción: a concrete frame going up inside scaffolding, the crane, a hard hat on a pile of blocks
  'ley-687-reglamentos-de-construccion': ['noon', () => k.sky() + k.crane(404, 200, 0.9) + zoom(1.3, 240, 270, k.cloud(110, 56, 120, 24) + k.cordillera(186, '#567a40') + k.ground(214, 'dirt')
    + concreteFrame(150, 252, 180, 4, 34)
    + k.scaffold(140, 252, 90, 130)
    + k.blocks(30, 284, 4, 5) + k.hardhat(70, 248, 1.2)
    + k.wheelbarrow(390, 286, 1.1))
    + k.owl(74, 241, 0.46, true)],

  // Organización judicial: a long courthouse hallway: doors in a row, wooden benches, ceiling lights going into the distance
  'ley-821-organizacion-judicial': ['indoor', () => {
    const z1 = 0.9, zb = 4.2;
    let s = '';
    s += poly([P(-1, -0.6, z1), P(1, -0.6, z1), P(1, -0.6, zb), P(-1, -0.6, zb)], vgrad('#d9d2c2', 0.05, -0.15)); // ceiling
    s += f(poly([P(-1, 0.6, z1), P(1, 0.6, z1), P(1, 0.6, zb), P(-1, 0.6, zb)], lg([[0, '#9a8a70'], [1, '#c9b894']])), 'mt'); // floor
    for (let i = -6; i <= 6; i++) s += `<path d="M${P(i / 3, 0.6, z1).join(' ')}L${P(i / 3, 0.6, zb).join(' ')}" stroke="#5a4a32" stroke-width=".6" opacity=".4"/>`;
    for (let z = 1; z < zb; z *= 1.18) s += `<path d="M${P(-1, 0.6, z).join(' ')}L${P(1, 0.6, z).join(' ')}" stroke="#5a4a32" stroke-width=".5" opacity=".35"/>`;
    s += `<path d="M${P(-0.3, 0.6, 1.1).join(' ')}L${P(-0.1, 0.6, zb).join(' ')}L${P(0.1, 0.6, zb).join(' ')}L${P(0.4, 0.6, 1.1).join(' ')}z" fill="#fff6dc" opacity=".18" filter="url(#b5)"/>`;
    for (const side of [-1, 1]) {
      s += f(poly([P(side, -0.6, z1), P(side, -0.6, zb), P(side, 0.6, zb), P(side, 0.6, z1)], side < 0 ? '#cdbf9e' : '#e6dbbf'), 'mt', 'grit');
      s += poly([P(side, 0.2, z1), P(side, 0.2, zb), P(side, 0.6, zb), P(side, 0.6, z1)], side < 0 ? '#5a3a22' : '#6a4628', ' opacity=".9"');
      for (const [za, zz] of [[1.25, 1.55], [2.0, 2.2], [2.7, 2.85], [3.35, 3.45]]) {
        s += f(poly([P(side, -0.25, za), P(side, -0.25, zz), P(side, 0.6, zz), P(side, 0.6, za)], side < 0 ? '#4a2a16' : '#5a3418'), 'woodv');
        s += poly([P(side, -0.25, za), P(side, -0.25, zz), P(side, -0.3, zz), P(side, -0.3, za)], '#efe6d0');
        const h = P(side, 0.2, side < 0 ? zz - 0.04 : za + 0.04); s += `<circle cx="${n1(h[0])}" cy="${n1(h[1])}" r="${n1(4 / za)}" fill="#c9a85a"/>`;
      }
      for (const [za, zz] of [[1.62, 1.95], [2.28, 2.62]]) {
        const X = side * 0.78, Y = 0.3;
        s += poly([P(side, Y, za), P(side, Y, zz), P(X, Y, zz), P(X, Y, za)], vgrad('#8a5a32', 0.1, -0.1));
        s += poly([P(X, Y, za), P(X, Y, zz), P(X, Y + 0.05, zz), P(X, Y + 0.05, za)], '#5a3a1e');
        s += `<path d="M${P(X, Y + 0.05, za).join(' ')}L${P(X, 0.6, za).join(' ')}M${P(X, Y + 0.05, zz).join(' ')}L${P(X, 0.6, zz).join(' ')}" stroke="#3a2412" stroke-width="${n1(5 / za)}"/>`;
        const B = side * 0.95, T = Y - 0.34; // the backrest: a slatted panel leaning a little off the wall
        s += f(poly([P(B, T, za), P(B, T, zz), P(B, Y, zz), P(B, Y, za)], side < 0 ? '#6a3e1e' : '#8a5a30'), 'woodv');
        for (const yy of [T + 0.02, T + 0.12, T + 0.22]) s += poly([P(B, yy, za), P(B, yy, zz), P(B, yy + 0.06, zz), P(B, yy + 0.06, za)], side < 0 ? '#8a5a30' : '#a8703e', ' opacity=".9"');
        s += `<path d="M${P(B, T, za).join(' ')}L${P(B, T, zz).join(' ')}" stroke="#3a2412" stroke-width="${n1(3 / za)}"/>`;
        for (const z of [za, zz]) s += poly([P(B, Y - 0.15, z), P(X, Y - 0.15, z), P(X, Y - 0.1, z), P(B, Y - 0.1, z)], '#3a2412') + `<path d="M${P(X, Y - 0.12, z).join(' ')}L${P(X, Y, z).join(' ')}" stroke="#3a2412" stroke-width="${n1(4 / z)}"/>`;
      }
    }
    s += f(poly([P(-1, -0.6, zb), P(1, -0.6, zb), P(1, 0.6, zb), P(-1, 0.6, zb)], '#e2d6b8'), 'mt');
    const [wx0, wy0] = P(-0.4, -0.35, zb), [wx1, wy1] = P(0.4, 0.15, zb);
    s += `<rect x="${n1(wx0)}" y="${n1(wy0)}" width="${n1(wx1 - wx0)}" height="${n1(wy1 - wy0)}" fill="${lg([[0, '#fff8e6'], [1, '#e8d8b0']])}"/><path d="M${n1((wx0 + wx1) / 2)} ${n1(wy0)}v${n1(wy1 - wy0)}" stroke="#a8987a" stroke-width="1.4"/><rect x="${n1(wx0 - 20)}" y="${n1(wy0 - 20)}" width="${n1(wx1 - wx0 + 40)}" height="${n1(wy1 - wy0 + 40)}" fill="#fff6dc" opacity=".25" filter="url(#b8)"/>`;
    for (const z of [1.2, 1.7, 2.4, 3.3]) { const [lx, ly] = P(0, -0.6, z); s += `<ellipse cx="${n1(lx)}" cy="${n1(ly + 2 / z)}" rx="${n1(30 / z)}" ry="${n1(4 / z)}" fill="#fffbe8"/><ellipse cx="${n1(lx)}" cy="${n1(ly + 10 / z)}" rx="${n1(60 / z)}" ry="${n1(16 / z)}" fill="#fff6dc" opacity=".3" filter="url(#b5)"/>`; }
    const [ox, oy] = P(-0.86, 0.3, 1.78);
    return s + k.owl(ox, oy - 1, 0.46)
  }],

  // Filiación: the nursery: a crib with a blanket, small shoes and the birth certificate on the chest of drawers
  'ley-985-filiacion': ['indoor', () => k.room({ wall: '#e6d8cc', floor: 'wood', floorCol: '#a87a52', floorY: 214 })
    + k.wallWindow(40, 34, 96, 96, k.sky() + k.cloud(70, 56, 40, 12) + k.flamboyan(96, 130, 0.42), '#f6f0e6', null)
    + `<path d="M24 20H156" stroke="#8a6a4a" stroke-width="2.4"/>` + [[16, 1], [140, -1]].map(([cx, d]) => `<path d="M${cx} 20h24q${d * 4} 60 ${d > 0 ? -8 : 8} 122h-12q${-d * 4}-60-4-122z" fill="${lg([[0, '#e8c8c8'], [0.5, '#f6e2e0'], [1, '#d9b4b4']], 0, 0, 1, 0)}" opacity=".95"/>${[6, 12, 18].map((o) => `<path d="M${cx + o} 22q${d * 2} 60 ${d > 0 ? -4 : 4} 118" stroke="#c9a0a0" stroke-width=".8" fill="none" opacity=".6"/>`).join('')}`).join('')
    + `<rect x="333" y="35" width="116" height="80" fill="#000" opacity=".25" filter="url(#b2)"/>` + f(`<rect x="328" y="30" width="116" height="80" fill="${vgrad('#c9a46a', 0.15, -0.2)}"/>`, 'wood')
    + `<g clip-path="${k.clip('<rect x="336" y="38" width="100" height="64"/>')}"><rect x="336" y="38" width="100" height="64" fill="${lg([[0, '#f2d8b0'], [0.55, '#f8e8cc'], [0.56, '#7ab0c0'], [1, '#4a8aa0']])}"/><circle cx="410" cy="60" r="8" fill="#f8e0a0" opacity=".9"/><path d="M336 74Q360 62 384 72T436 70V76H336z" fill="#6a8a5a" opacity=".8"/></g>`
    + `<path d="M222 0v34M206 34h32M206 34v14M222 34v20M238 34v12" stroke="#8a7a6a" stroke-width=".8"/>` + [[206, 52, '#f2c8d0'], [222, 58, '#bcd8ee'], [238, 50, '#f6e2a0']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="${ball(c)}"/>`).join('')
    + k.crib(214, 282, 1.75)
    + `<path d="M150 240q30-14 64-4t60 2l-4 10q-40 8-116 4z" fill="${lg([[0, '#cfe2f2'], [1, '#9ac0e0']])}" opacity=".9"/>`
    + comoda(300, 276, 164, 100)
    + k.paper(316, 146, 66, 48, -5, { lines: 5, title: true, sig: true, stamp: '#1f3a7a' })
    + k.babyShoes(424, 174, 1.4, '#e8a8b8')
    + k.owl(400, 175, 0.46, true)],

  // Biblioteca Juris: tall shelves of law books, the reading table with an open book and its lamp, Leo on top of the shelf
  'biblioteca': ['lamp', () => k.room({ wall: '#6a5240', floor: 'wood' })
    + k.bookshelf(6, 34, 152, 196, 5) + k.bookshelf(164, 34, 152, 196, 5) + k.bookshelf(322, 34, 152, 196, 5)
    + `<rect x="0" y="22" width="480" height="13" fill="${vgrad('#4a2e1a', 0.15, -0.15)}"/><rect x="0" y="35" width="480" height="5" fill="#000" opacity=".3" filter="url(#b1)"/>`
    + `<rect width="480" height="300" fill="#0a0604" opacity=".22"/>`
    + `<g>${[[392, 30], [430, 30]].map(([x]) => `<path d="M${x} 36L${x + 26} 236" stroke="#3a2210" stroke-width="5"/>`).join('')}${Array.from({ length: 9 }, (_, i) => `<path d="M${394 + i * 2.9} ${52 + i * 22}h38" stroke="#4a2c14" stroke-width="3.4"/>`).join('')}</g>`
    + k.table(14, 266, 452, { depth: 46, front: 18, col: '#5a3018' })
    + k.openBook(158, 214, 156, 44, '#5a1a14')
    + k.lamp(372, 252, 1.4)
    + k.book(44, 252, 84, 13, '#1f3a5a') + k.book(50, 239, 76, 13, '#6a1f1a') + k.book(46, 226, 80, 13, '#2f4a2a')
    + glasses(330, 258, 0.9, -12) + k.cup(140, 262, 1)
    + k.owl(90, 226, 0.46, true)],

  // Leyes en la historia: an old chart on parchment, the quill in its inkwell, a candle and old books
  'historia': ['lamp', () => k.room({ wall: '#4a3a2c', floor: 'wood' })
    + Array.from({ length: 9 }, (_, r) => `<path d="M0 ${12 + r * 18}H480" stroke="#1a120a" stroke-width="1.2" opacity=".45"/>` + Array.from({ length: 9 }, (_, i) => `<path d="M${n1(i * 58 + (r % 2) * 29 + R(-4, 4))} ${12 + r * 18}v18" stroke="#1a120a" stroke-width="1.2" opacity=".4"/>`).join('')).join('')
    + `<path d="M262 154V70A62 62 0 0 1 386 70V154z" fill="${vgrad('#7a6650', 0.1, -0.2)}"/>`
    + `<g clip-path="${k.clip('<path d="M272 150V72A52 52 0 0 1 376 72V150z"/>')}"><rect x="272" y="18" width="104" height="132" fill="${lg([[0, '#3a3a6a'], [0.45, '#b8607a'], [0.75, '#f0a050'], [1, '#f8d090']])}"/><circle cx="350" cy="128" r="12" fill="#ffe0a0" opacity=".9" filter="url(#b2)"/><rect x="272" y="134" width="104" height="16" fill="${lg([[0, '#4a5a7a'], [1, '#2a3450']])}"/><path d="M272 134q20-8 34-2t30-6 40 4v4H272z" fill="#2a2018"/></g>`
    + [298, 324, 350].map((x) => `<rect x="${x - 1.6}" y="${x === 324 ? 20 : 30}" width="3.2" height="${x === 324 ? 130 : 120}" fill="#1a1410"/>`).join('') + `<rect x="270" y="100" width="108" height="3" fill="#1a1410"/>`
    + `<rect x="230" y="40" width="190" height="140" fill="${rg([[0, '#f8b060', 0.22], [1, '#f8b060', 0]])}"/>`
    + `<rect width="480" height="300" fill="${rg([[0, '#0a0502', 0.15], [1, '#0a0502', 0.6]], 0.3, 0.75, 0.8)}"/>`
    + desk(286, 150, '#3a2010', 18)
    + parchment(110, 146, 250, 116, -3)
    + k.book(384, 196, 84, 16, '#5a2a14') + k.book(390, 182, 74, 14, '#3a2a1a') + k.book(386, 168, 80, 14, '#2a3a2a')
    + candle(70, 230, 1.2)
    + inkwell(390, 284, 1.3) + quill(390, 252, 1, -66)
    + k.owl(440, 168, 0.46, true)],
};
