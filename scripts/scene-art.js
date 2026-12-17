// Draws the practice-area scenes (public/img/escena-<area>.svg), the four "how it works" step medallions
// (paso-1..4.svg) and the four audience medallions (publico-*.svg) as one family with the home office scene:
// navy, larimar, brass and mahogany, warm cream paper, red wax seals.
// Every scene is the same view: a colonial coral-stone arch over a balcony on the Caribbean, a mahogany desk in
// front, and on the desk the objects of that area of law. Run: node scripts/scene-art.js
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'public', 'img');
const NAVY = '#002d62', INK = '#1f3b63', RED = '#ce1126', BURG = '#8a0a1c';

const r1 = (n) => Math.round(n * 10) / 10;

// ---------- shared paint ----------
const DEFS = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fcfe2"/><stop offset=".55" stop-color="#d6eef3"/><stop offset="1" stop-color="#fbf3e2"/></linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb3cf"/><stop offset=".5" stop-color="#74bdd6"/><stop offset="1" stop-color="#a8dde8"/></linearGradient>
<radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe6"/><stop offset=".25" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
<linearGradient id="stone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf6e8"/><stop offset=".6" stop-color="#efe5d3"/><stop offset="1" stop-color="#d9c8a6"/></linearGradient>
<linearGradient id="desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a5530"/><stop offset="1" stop-color="#6e3519"/></linearGradient>
<linearGradient id="deskF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a2a13"/><stop offset="1" stop-color="#3a1a0b"/></linearGradient>
<linearGradient id="pad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a6b55"/><stop offset="1" stop-color="#244a3a"/></linearGradient>
<linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset=".7" stop-color="#fbf6e8"/><stop offset="1" stop-color="#efe5d3"/></linearGradient>
<linearGradient id="navy" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b5aa0"/><stop offset=".5" stop-color="#1f3b63"/><stop offset="1" stop-color="#001a3d"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe7a1"/><stop offset=".45" stop-color="#e9c35a"/><stop offset=".75" stop-color="#d4af37"/><stop offset="1" stop-color="#a87b2a"/></linearGradient>
<radialGradient id="wax" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f0606e"/><stop offset=".5" stop-color="#ce1126"/><stop offset="1" stop-color="#7d0718"/></radialGradient>
<linearGradient id="red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8414f"/><stop offset="1" stop-color="#9c0b1c"/></linearGradient>
<linearGradient id="wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a3b1e"/><stop offset=".5" stop-color="#a5603a"/><stop offset="1" stop-color="#6b3219"/></linearGradient>
<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2f3f6"/><stop offset="1" stop-color="#8fd3e2"/></linearGradient>
<linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6fae86"/><stop offset="1" stop-color="#2f6b4f"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe7a6" stop-opacity=".75"/><stop offset="1" stop-color="#ffe7a6" stop-opacity="0"/></radialGradient>
<filter id="lift" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="1.5" dy="2.5" stdDeviation="2" flood-color="#2a1205" flood-opacity=".3"/></filter>
<filter id="blur" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="2.5"/></filter>`;

const STYLE = `<style>@media (prefers-reduced-motion:no-preference){.cl{animation:cl 22s ease-in-out infinite alternate}.cl2{animation:cl 30s ease-in-out infinite alternate-reverse}.tw{animation:tw 5s ease-in-out infinite}.tw2{animation:tw 6.5s ease-in-out 2s infinite}}@keyframes cl{to{transform:translateX(14px)}}@keyframes tw{0%,100%{opacity:.15}50%{opacity:.85}}</style>`;

// Contact shadow under an object resting on the desk.
const foot = (cx, cy, rx, ry = 3.5, o = 0.35) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#2a1205" opacity="${o}" filter="url(#blur)"/>`;

// ---------- backdrop ----------
const ARCH_OUT = 'M84 240V182A156 156 0 0 1 396 182V240Z';
const ARCH_IN = 'M98 240V182A142 142 0 0 1 382 182V240Z';

function clouds() {
  return `<g class="cl" fill="#fff" opacity=".9"><path d="M128 92a12 12 0 0 1 22-6 10 10 0 0 1 17 5 8 8 0 0 1 1 15h-38a8 8 0 0 1-2-14z"/></g>
<g class="cl2" fill="#fff" opacity=".75"><path d="M262 66a9 9 0 0 1 17-4 7 7 0 0 1 12 4 6 6 0 0 1 0 11h-28a6 6 0 0 1-1-11z"/></g>`;
}

const SKYLINES = {
  // Santo Domingo's towers beyond the Malecón, faint with distance.
  city: () => {
    const t = [[106, 132, 18], [126, 112, 14], [142, 140, 20], [164, 122, 12], [178, 104, 16], [196, 134, 18], [216, 146, 14], [296, 138, 16], [314, 120, 12], [328, 146, 22], [352, 128, 14]];
    let s = `<g fill="#b9cfdd">`;
    for (const [x, y, w] of t) s += `<rect x="${x}" y="${y}" width="${w}" height="${172 - y}"/>`;
    s += `</g><g fill="#a1bccf">`;
    for (const [x, y, w] of t) s += `<rect x="${x + w * 0.62}" y="${y}" width="${r1(w * 0.38)}" height="${172 - y}"/>`;
    s += `</g><g stroke="#e8f4f8" stroke-width=".8" opacity=".8">`;
    for (const [x, y, w] of t) for (let yy = y + 6; yy < 168; yy += 7) s += `<path d="M${x + 2} ${yy}h${r1(w * 0.55)}"/>`;
    return s + `</g>`;
  },
  // A green coastline with low colonial houses.
  coast: () => `<path d="M98 168c30-18 58-24 92-14 26 8 44 2 70-6 30-9 60-6 122 14v10H98z" fill="#9cc3b0"/><path d="M98 172c40-10 76-10 120-2 40 7 90 2 164-6v8H98z" fill="#7fb09a"/>
<g><rect x="132" y="150" width="16" height="12" fill="#f6e3c1"/><path d="M130 151l10-7 10 7z" fill="#c0674a"/><rect x="156" y="154" width="14" height="10" fill="#cfe6ee"/><path d="M154 155l9-6 9 6z" fill="#c0674a"/><rect x="302" y="152" width="18" height="12" fill="#f3d4c4"/><path d="M300 153l11-7 11 7z" fill="#b65a3e"/><rect x="326" y="156" width="12" height="9" fill="#f6e3c1"/><path d="M324 157l8-5 8 5z" fill="#c0674a"/></g>`,
  // Open sea and an airliner climbing with its contrail.
  plane: () => `<path d="M110 128c50-30 110-48 176-52" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="1 5" stroke-linecap="round" opacity=".9"/>
<g transform="translate(300 72) rotate(-12)"><path d="M-16 0h26c4 0 7 1.5 7 3s-3 3-7 3h-26l-4-3z" fill="#fff"/><path d="M-2 3l-10 13h5l13-13zM-2 3l-6-9h4l10 9z" fill="#dbe7f0"/><path d="M-16 1l-4-8h4l6 8z" fill="${RED}"/><path d="M-8 2h14" stroke="#74bdd6" stroke-width="1" stroke-dasharray="1.5 1.5"/></g>`,
  none: () => '',
};

function backdrop(view = 'city', extra = '') {
  // coral stone texture: a few pores
  let pores = '';
  const P = [[92, 210], [90, 160], [106, 96], [140, 52], [190, 32], [252, 30], [306, 42], [356, 78], [386, 130], [390, 196], [96, 124], [372, 104]];
  for (const [x, y] of P) pores += `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="1" fill="#c9b48a" opacity=".7"/>`;
  return `<path d="${ARCH_OUT}" fill="url(#stone)"/>${pores}<path d="${ARCH_OUT}" fill="none" stroke="#c9b48a" stroke-width="1"/>
<g stroke="#cdb991" stroke-width="1" opacity=".8">${Array.from({ length: 11 }, (_, i) => { const a = Math.PI + (i + 1) * Math.PI / 12; return `<path d="M${r1(240 + Math.cos(a) * 142)} ${r1(182 + Math.sin(a) * 142)}L${r1(240 + Math.cos(a) * 156)} ${r1(182 + Math.sin(a) * 156)}"/>`; }).join('')}<path d="M84 202h14M84 222h14M382 202h14M382 222h14"/></g><path d="M101 240V182A139 139 0 0 1 379 182V240" fill="none" stroke="#b8a37a" stroke-width="2.5" opacity=".35"/>
<path d="M232 22h16l-2 16h-12z" fill="#f4ead6" stroke="#c9b48a" stroke-width="1"/>
<clipPath id="win"><path d="${ARCH_IN}"/></clipPath>
<g clip-path="url(#win)"><rect x="90" y="30" width="300" height="212" fill="url(#sky)"/>
<circle cx="336" cy="92" r="70" fill="url(#sun)"/><circle cx="336" cy="92" r="13" fill="#fff6d2"/>
${clouds()}${SKYLINES[view]()}
<rect x="90" y="170" width="300" height="72" fill="url(#sea)"/>
<g stroke="#fff" stroke-linecap="round"><path class="tw" d="M300 182h18M326 190h10" stroke-width="1.6"/><path class="tw2" d="M120 186h14M150 196h10M262 200h16" stroke-width="1.4"/></g>
${palm(366, 214, 1)}${palm(118, 214, -0.8)}
${extra}
<g fill="#fbf6e8"><rect x="90" y="192" width="300" height="7"/></g><path d="M90 199h300" stroke="#c9b48a" stroke-width="1"/>
<g fill="#f1e7d4" stroke="#d3c19c" stroke-width=".8">${Array.from({ length: 19 }, (_, i) => { const x = 104 + i * 15.4; return `<path d="M${r1(x - 3)} 199h6c0 3-3 4-3 7s3 4 3 7h-6c0-3 3-4 3-7s-3-4-3-7z"/>`; }).join('')}</g>
<path d="M98 182v58" stroke="#e7dcc6" stroke-width="6" opacity=".7"/></g>
<path d="${ARCH_IN}" fill="none" stroke="#fffaf0" stroke-width="2" opacity=".9"/>`;
}

function palm(x, y, s) {
  const k = s < 0 ? -1 : 1, a = Math.abs(s);
  return `<g transform="translate(${x} ${y}) scale(${k * a} ${a})" opacity=".85"><path d="M0 0c-2-24-6-44-16-60" fill="none" stroke="#6e7f6a" stroke-width="4" stroke-linecap="round"/>
<g fill="#4f8a68"><path d="M-16-60c-14-4-28 2-36 12 12-6 24-8 36-12z"/><path d="M-16-60c-4-14-16-22-28-22 12 6 20 12 28 22z"/><path d="M-16-60c8-12 22-14 32-10-12 0-22 4-32 10z"/><path d="M-16-60c14 0 26 8 30 18-10-8-20-12-30-18z"/><path d="M-16-60c-12 6-18 18-18 30 4-12 10-22 18-30z"/></g></g>`;
}

function desk(pad) {
  return `${foot(240, 284, 214, 8, 0.28)}
<path d="M60 214H420L452 242H28Z" fill="url(#desk)"/>
<path d="M60 214H420" stroke="#c07a4c" stroke-width="1.5" opacity=".7"/>
<g stroke="#5e2c14" stroke-width=".8" opacity=".35" fill="none"><path d="M70 222c80 2 180-2 340 1M52 232c120 2 220-3 380 0"/></g>
<path d="M28 242H452V266a6 6 0 0 1-6 6H34a6 6 0 0 1-6-6Z" fill="url(#deskF)"/>
<path d="M28 242H452" stroke="#d4af37" stroke-width="2"/>
<path d="M28 246H452" stroke="#2a1205" stroke-width="1" opacity=".5"/>
<rect x="196" y="252" width="88" height="11" rx="2" fill="none" stroke="#8a4a26" stroke-width="1"/><rect x="226" y="256" width="28" height="3" rx="1.5" fill="url(#gold)"/>
${pad ? `<path d="M${pad[0] + 8} 217H${pad[1] - 8}L${pad[1] + 8} 238H${pad[0] - 8}Z" fill="url(#pad)"/><path d="M${pad[0] + 8} 217H${pad[1] - 8}L${pad[1] + 8} 238H${pad[0] - 8}Z" fill="none" stroke="#d4af37" stroke-width=".8" opacity=".7"/>` : ''}`;
}

// ---------- props ----------
// Wax seal with ribbon tails: the firm's mark on a finished document.
function seal(cx, cy, r, ribbon = true) {
  let d = '';
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2, rr = i % 2 ? r * 0.9 : r;
    d += (i ? 'L' : 'M') + r1(cx + Math.cos(a) * rr) + ' ' + r1(cy + Math.sin(a) * rr);
  }
  const rib = ribbon ? `<path d="M${cx - r * 0.3} ${cy}l${-r * 0.7} ${r * 2}l${r * 0.45} ${-r * 0.3}l${r * 0.35} ${r * 0.45}l${r * 0.35} ${-r * 1.9}z" fill="${BURG}"/><path d="M${cx + r * 0.3} ${cy}l${r * 0.7} ${r * 2}l${-r * 0.45} ${-r * 0.3}l${-r * 0.35} ${r * 0.45}l${-r * 0.35} ${-r * 1.9}z" fill="${RED}"/>` : '';
  return `${rib}<path d="${d}Z" fill="url(#wax)"/><circle cx="${cx}" cy="${cy}" r="${r1(r * 0.62)}" fill="none" stroke="${BURG}" stroke-width="${r1(r * 0.12)}" opacity=".8"/><path d="M${r1(cx - r * 0.3)} ${cy}l${r1(r * 0.22)} ${r1(r * 0.24)}l${r1(r * 0.4)} ${r1(-r * 0.46)}" fill="none" stroke="${BURG}" stroke-width="${r1(r * 0.14)}" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="${r1(cx - r * 0.35)}" cy="${r1(cy - r * 0.45)}" rx="${r1(r * 0.35)}" ry="${r1(r * 0.16)}" fill="#fff" opacity=".35" transform="rotate(-30 ${r1(cx - r * 0.35)} ${r1(cy - r * 0.45)})"/>`;
}

// A legal document: cream paper, ruled border, text, signature line(s) and optionally a seal.
function doc({ x, y, w, h, rot = 0, lines = 6, sigs = 1, sealAt = 'br', head = true, ribbon = true }) {
  const cx = x + w / 2, cy = y + h / 2;
  let s = `<g transform="rotate(${rot} ${cx} ${cy})"><g filter="url(#lift)"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="url(#paper)"/></g>`;
  s += `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="1" fill="none" stroke="#d4af37" stroke-width=".9" opacity=".8"/>`;
  let ly = y + 12;
  if (head) {
    s += `<circle cx="${cx}" cy="${y + 13}" r="4.5" fill="url(#gold)"/><path d="M${cx - 2.5} ${y + 13}h5M${cx} ${y + 10.5}v5" stroke="#a87b2a" stroke-width=".9"/><path d="M${cx - w * 0.28} ${y + 23}h${w * 0.56}" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;
    ly = y + 32;
  }
  const lw = [0.78, 0.7, 0.76, 0.62, 0.74, 0.5, 0.7, 0.66, 0.72];
  for (let i = 0; i < lines; i++) s += `<path d="M${x + 10} ${ly + i * 7}h${r1((w - 20) * lw[i % lw.length])}" stroke="#b9ad97" stroke-width="1.7" stroke-linecap="round"/>`;
  const sy = y + h - 14;
  if (sigs >= 1) s += `<path d="M${x + 10} ${sy}h${w * 0.32}" stroke="#9a8f7c" stroke-width=".9"/><path d="M${x + 12} ${sy - 2}c3-8 6-8 6-2s4 2 6-4 4 2 6 1 4-3 6-2" fill="none" stroke="${NAVY}" stroke-width="1.4" stroke-linecap="round"/>`;
  if (sigs >= 2) s += `<path d="M${x + w * 0.42} ${sy}h${w * 0.3}" stroke="#9a8f7c" stroke-width=".9"/><path d="M${x + w * 0.44} ${sy - 2}c2-6 5-9 6-4s-1 5 3 2 5-6 7-3 3 2 6-1" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>`;
  if (sealAt) {
    const r = Math.min(w, h) * 0.12;
    const sx = sealAt === 'br' ? x + w - r - 6 : cx, syy = y + h - r - 8;
    s += seal(r1(sx), r1(syy), r1(r), ribbon);
  }
  return s + '</g>';
}

// Fountain pen lying at an angle; (x,y) is the nib tip.
function pen(x, y, ang, len = 70) {
  return `<g transform="translate(${x} ${y}) rotate(${ang})" filter="url(#lift)"><path d="M0 0l10-3.2v6.4z" fill="url(#gold)"/><path d="M1.5 0h6" stroke="#6b4a12" stroke-width=".6"/><rect x="10" y="-3.6" width="${len * 0.42}" height="7.2" rx="1.5" fill="url(#navy)"/><rect x="${10 + len * 0.42}" y="-4.2" width="3.5" height="8.4" fill="url(#gold)"/><rect x="${13.5 + len * 0.42}" y="-4.2" width="${len * 0.5}" height="8.4" rx="4" fill="url(#navy)"/><rect x="${18 + len * 0.42}" y="-5.6" width="${len * 0.3}" height="1.8" rx=".9" fill="url(#gold)"/><path d="M14 -2h${len * 0.36}" stroke="#fff" stroke-width="1" opacity=".35"/></g>`;
}

// Brass key; (x,y) is the bow's centre.
function key(x, y, ang, s = 1, tag = false) {
  return `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s})" filter="url(#lift)">${tag ? `<path d="M-7 0c-10 4-14 12-12 20" fill="none" stroke="#7a5a2a" stroke-width="1"/><g transform="translate(-20 20) rotate(12)"><path d="M0 0h14l5 5-5 5H0z" fill="url(#red)"/><circle cx="14" cy="5" r="1.5" fill="#fbf6e8"/></g>` : ''}<circle r="9" fill="url(#gold)"/><circle r="4" fill="#6e3519" opacity=".55"/><circle r="9" fill="none" stroke="#a87b2a" stroke-width="1"/><rect x="8" y="-2.2" width="32" height="4.4" rx="1.5" fill="url(#gold)"/><path d="M28 2v6h4V2M35 2v4h4V2" fill="url(#gold)" stroke="#a87b2a" stroke-width=".6"/><path d="M10-1h26" stroke="#fff" stroke-width=".8" opacity=".5"/></g>`;
}

function coins(x, y, n, rx = 14) {
  let s = foot(x, y + 2, rx + 4, 3.5);
  for (let i = 0; i < n; i++) {
    const yy = y - i * 4.2;
    s += `<path d="M${x - rx} ${yy - 4}v4a${rx} 4.5 0 0 0 ${rx * 2} 0v-4z" fill="#b88a2c"/><path d="M${x - rx} ${yy - 2}h${rx * 2}" stroke="#e9c35a" stroke-width=".6" opacity=".7"/>`;
  }
  const ty = y - (n - 1) * 4.2 - 4;
  return s + `<ellipse cx="${x}" cy="${ty}" rx="${rx}" ry="4.5" fill="url(#gold)"/><ellipse cx="${x}" cy="${ty}" rx="${rx * 0.65}" ry="2.8" fill="none" stroke="#a87b2a" stroke-width=".8"/>`;
}

// Brass scales of justice standing on the desk; (cx, base) is the foot.
function scales(cx, base, s = 1) {
  return `<g transform="translate(${cx} ${base}) scale(${s})">${foot(0, 0, 30, 4)}<path d="M-22 0q22-10 44 0z" fill="url(#gold)"/><path d="M-26 0h52v4h-52z" fill="#a87b2a"/><rect x="-3" y="-108" width="6" height="104" fill="url(#gold)"/><circle cy="-112" r="6" fill="url(#gold)"/><path d="M-50-98Q0-108 50-98" stroke="url(#gold)" stroke-width="5" fill="none" stroke-linecap="round"/><circle cy="-100" r="3.5" fill="#a87b2a"/>
<g stroke="#a87b2a" stroke-width="1.1" fill="none"><path d="M-48-96l-16 44M-48-96l16 44M48-96l-16 44M48-96l16 44"/></g><circle cx="-48" cy="-96" r="2.5" fill="url(#gold)"/><circle cx="48" cy="-96" r="2.5" fill="url(#gold)"/>
<path d="M-70-52h44a22 10 0 0 1-44 0z" fill="url(#gold)"/><path d="M26-52h44a22 10 0 0 1-44 0z" fill="url(#gold)"/><path d="M-70-52h44M26-52h44" stroke="#fbe7a1" stroke-width="1.2"/><path d="M-1-104v96" stroke="#fff" stroke-width="1" opacity=".45"/></g>`;
}

// Hardback books lying flat; list of [width, height, colour] from the bottom.
function bookStack(x, base, list) {
  let s = foot(x + list[0][0] / 2, base + 1, list[0][0] / 2 + 6, 3.5), y = base;
  for (const [w, h, c, dx = 0] of list) {
    y -= h;
    s += `<g><rect x="${x + dx}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}"/><rect x="${x + dx + 3}" y="${y + 1.5}" width="${w - 6}" height="${h - 3}" fill="#fbf6e8" opacity=".0"/><path d="M${x + dx + w - 4} ${y + 1.5}v${h - 3}" stroke="#fbf6e8" stroke-width="2.2" opacity=".85"/><path d="M${x + dx + 8} ${y + 2}v${h - 4}M${x + dx + 13} ${y + 2}v${h - 4}" stroke="#e9c35a" stroke-width="1.4"/><path d="M${x + dx + 2} ${y + 1.5}h${w - 6}" stroke="#fff" stroke-width=".8" opacity=".3"/></g>`;
  }
  return s;
}

function inkwell(x, base) {
  return `${foot(x, base, 16)}<g filter="url(#lift)"><path d="M${x - 13} ${base}h26l-3-16h-20z" fill="url(#navy)"/><path d="M${x - 9} ${base - 3}l-2-11" stroke="#fff" stroke-width="1.5" opacity=".3"/><rect x="${x - 7}" y="${base - 22}" width="14" height="6" rx="1.5" fill="url(#gold)"/></g><path d="M${x + 2} ${base - 22}l18-40" stroke="#fbf6e8" stroke-width="1.4"/><path d="M${x + 20} ${base - 62}c-12 10-17 22-16 34 4-4 10-14 16-34z" fill="#fbf6e8" stroke="#c9b48a" stroke-width=".8"/>`;
}

// Colonial house model: pastel walls, clay tile roof, arched door, shuttered windows.
function house(x, base, s = 1, wall = '#f6dfb4') {
  return `<g transform="translate(${x} ${base}) scale(${s})">${foot(0, 0, 50, 4)}<g filter="url(#lift)"><rect x="-46" y="-6" width="92" height="6" fill="#d9c8a6"/><rect x="-40" y="-52" width="80" height="46" fill="${wall}"/><rect x="-40" y="-52" width="80" height="46" fill="url(#glow)" opacity=".5"/><path d="M-48-50L0-82 48-50z" fill="#b4533a"/><g stroke="#8c3a25" stroke-width="1" opacity=".7"><path d="M-36-58l36-24M-22-50l22-26M0-50v-30M22-50l-22-26M36-58l-36-24"/></g><path d="M-50-50h100" stroke="#8c3a25" stroke-width="3" stroke-linecap="round"/>
<path d="M-8-6v-22a8 8 0 0 1 16 0v22z" fill="url(#navy)"/><circle cx="4" cy="-16" r="1.2" fill="#e9c35a"/>
<g><rect x="-32" y="-40" width="14" height="16" fill="#cfe9f1"/><rect x="-36" y="-40" width="4" height="16" fill="#2f7d8f"/><rect x="-18" y="-40" width="4" height="16" fill="#2f7d8f"/><rect x="18" y="-40" width="14" height="16" fill="#cfe9f1"/><rect x="14" y="-40" width="4" height="16" fill="#2f7d8f"/><rect x="32" y="-40" width="4" height="16" fill="#2f7d8f"/><path d="M-34-24h20M16-24h20" stroke="#fbf6e8" stroke-width="2"/></g>
<path d="M-40-52h80" stroke="#fff" stroke-width="1" opacity=".6"/></g></g>`;
}

function plant(x, base, flowers = '#c2307a') {
  let petals = '';
  const pts = [[-14, -44], [-6, -52], [4, -50], [12, -42], [-10, -36], [8, -34], [0, -42], [-18, -30], [16, -30]];
  for (const [px, py] of pts) petals += `<ellipse cx="${x + px + 3}" cy="${base + py + 3}" rx="5" ry="3.5" fill="#3f7d5a" transform="rotate(30 ${x + px + 3} ${base + py + 3})"/><circle cx="${x + px}" cy="${base + py}" r="4" fill="${flowers}"/><circle cx="${x + px - 1}" cy="${base + py - 1}" r="1.5" fill="#f37bb3"/>`;
  return `${foot(x, base, 16)}<g fill="url(#leaf)"><path d="M${x} ${base - 18}c-10-6-20-16-22-28 8 4 16 12 22 28zM${x} ${base - 18}c10-8 18-20 20-30-8 6-16 16-20 30zM${x} ${base - 18}c0-14 2-24 6-34-6 8-8 20-6 34z"/></g>${petals}<path d="M${x - 12} ${base - 20}h24l-3 20h-18z" fill="#c0674a"/><path d="M${x - 13} ${base - 22}h26v4h-26z" fill="#a8533a"/><path d="M${x - 9} ${base - 16}v12" stroke="#fff" stroke-width="1.4" opacity=".3"/>`;
}

function lamp(x, base) {
  return `<ellipse cx="${x}" cy="${base - 40}" rx="60" ry="40" fill="url(#glow)" opacity=".7"/>${foot(x, base, 20)}<path d="M${x - 16} ${base}h32l-4-6h-24z" fill="url(#gold)"/><rect x="${x - 2}" y="${base - 40}" width="4" height="34" fill="url(#gold)"/><path d="M${x - 26} ${base - 36}h52l-6-14h-40z" fill="#2f6b4f"/><path d="M${x - 26} ${base - 36}h52" stroke="url(#gold)" stroke-width="2.5"/><path d="M${x - 16} ${base - 48}h20" stroke="#fff" stroke-width="1.6" opacity=".35"/><path d="M${x + 10} ${base - 36}v10" stroke="#a87b2a" stroke-width="1"/><circle cx="${x + 10}" cy="${base - 25}" r="1.8" fill="url(#gold)"/>`;
}

function globe(x, base, s = 1) {
  return `<g transform="translate(${x} ${base}) scale(${s})">${foot(0, 0, 22, 4)}<path d="M-14 0h28l-4-6h-20z" fill="url(#wood)"/><rect x="-2" y="-14" width="4" height="9" fill="url(#gold)"/><circle cy="-40" r="24" fill="url(#sea)"/><g fill="#7fb09a"><path d="M-16-54c6-4 14-2 16 4s-6 6-6 12-8 4-10-2-4-10 0-14z"/><path d="M6-30c6-2 12 2 10 8s-8 6-12 2 0-8 2-10z"/><path d="M8-58c4 0 8 3 6 6s-6 1-6-2z"/></g><path d="M-24-40a24 24 0 0 0 48 0M0-64v48" fill="none" stroke="#fff" stroke-width=".8" opacity=".6"/><path d="M-27-40a27 27 0 0 1 54 0" fill="none" stroke="url(#gold)" stroke-width="3"/><path d="M0-67v3M0-16v2" stroke="#a87b2a" stroke-width="2"/><ellipse cx="-9" cy="-52" rx="8" ry="4" fill="#fff" opacity=".35" transform="rotate(-30 -9 -52)"/></g>`;
}

function envelope(x, y, w, h, rot = 0) {
  const cx = x + w / 2, cy = y + h / 2;
  let stripes = '';
  for (let i = 0; i < w; i += 10) stripes += `<path d="M${x + i} ${y}l5 0-3 4h-5z" fill="${i % 20 ? NAVY : RED}"/><path d="M${x + i} ${y + h}l5 0-3 -4h-5z" fill="${i % 20 ? RED : NAVY}"/>`;
  return `<g transform="rotate(${rot} ${cx} ${cy})"><g filter="url(#lift)"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="url(#paper)"/></g><clipPath id="env${x}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/></clipPath><g clip-path="url(#env${x})">${stripes}</g><path d="M${x + 2} ${y + 4}L${cx} ${cy + 4}L${x + w - 2} ${y + 4}" fill="none" stroke="#c9b48a" stroke-width="1.2"/><rect x="${x + w - 18}" y="${y + 8}" width="11" height="13" fill="#74bdd6" stroke="#fff" stroke-width="1.5" stroke-dasharray="1.5 1"/>${seal(cx, cy + 4, 7, false)}</g>`;
}

function passport(x, y, rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><g filter="url(#lift)"><rect x="-30" y="-42" width="60" height="84" rx="4" fill="url(#navy)"/></g><path d="M-26-42v84" stroke="#001a3d" stroke-width="2"/><circle cy="-6" r="14" fill="none" stroke="url(#gold)" stroke-width="2.2"/><path d="M-14-6h28M0-20c-6 5-6 23 0 28M0-20c6 5 6 23 0 28" fill="none" stroke="url(#gold)" stroke-width="1.4"/><path d="M-14 18h28M-10 24h20" stroke="url(#gold)" stroke-width="2" stroke-linecap="round"/><rect x="-8" y="30" width="16" height="6" rx="1" fill="none" stroke="url(#gold)" stroke-width="1"/><path d="M-22-38h40" stroke="#fff" stroke-width="1.2" opacity=".2"/></g>`;
}

function stamp(x, base) {
  return `${foot(x, base, 18)}<g filter="url(#lift)"><rect x="${x - 16}" y="${base - 9}" width="32" height="9" rx="1.5" fill="${RED}"/><rect x="${x - 14}" y="${base - 15}" width="28" height="6" fill="url(#wood)"/><rect x="${x - 3.5}" y="${base - 30}" width="7" height="15" fill="url(#wood)"/><circle cx="${x}" cy="${base - 36}" r="9" fill="url(#wood)"/><ellipse cx="${x - 3}" cy="${base - 39}" rx="3.5" ry="2" fill="#fff" opacity=".3"/></g>`;
}

function clock(x, base, r = 20) {
  return `${foot(x, base, r + 4)}<g filter="url(#lift)"><path d="M${x - r * 0.8} ${base}h${r * 1.6}l-4-6h${-(r * 1.6 - 8)}z" fill="url(#wood)"/><circle cx="${x}" cy="${base - r - 6}" r="${r}" fill="url(#gold)"/><circle cx="${x}" cy="${base - r - 6}" r="${r - 4}" fill="#fffdf6"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<circle cx="${r1(x + Math.cos(a) * (r - 7))}" cy="${r1(base - r - 6 + Math.sin(a) * (r - 7))}" r="${i % 3 ? 0.8 : 1.4}" fill="${INK}"/>`; }).join('')}<path d="M${x} ${base - r - 6}v${-(r - 9)}M${x} ${base - r - 6}l${r * 0.4} ${r * 0.2}" stroke="${NAVY}" stroke-width="2" stroke-linecap="round"/><circle cx="${x}" cy="${base - r - 6}" r="1.8" fill="${RED}"/></g>`;
}

function hourglass(x, base) {
  return `${foot(x, base, 16)}<g filter="url(#lift)"><rect x="${x - 15}" y="${base - 5}" width="30" height="5" rx="1" fill="url(#wood)"/><rect x="${x - 15}" y="${base - 52}" width="30" height="5" rx="1" fill="url(#wood)"/><path d="M${x - 10} ${base - 47}h20c0 12-8 14-8 18s8 6 8 18h-20c0-12 8-14 8-18s-8-6-8-18z" fill="url(#glass)" opacity=".85"/><path d="M${x - 7} ${base - 5}c2-8 5-10 7-11 2 1 5 3 7 11z" fill="#e9c35a"/><path d="M${x - 5} ${base - 40}h10c-2 5-4 7-5 9-1-2-3-4-5-9z" fill="#e9c35a"/><path d="M${x} ${base - 29}v12" stroke="#e9c35a" stroke-width="1"/><path d="M${x - 13} ${base - 47}v42M${x + 13} ${base - 47}v42" stroke="url(#gold)" stroke-width="2.4"/></g>`;
}

function rings(x, base) {
  return `${foot(x, base, 26)}<path d="M${x - 24} ${base}c0-10 10-14 24-14s24 4 24 14z" fill="url(#navy)"/><path d="M${x - 20} ${base - 6}c6-4 30-4 40 0" stroke="#fff" stroke-width="1" opacity=".25" fill="none"/><g fill="none" stroke-width="5"><circle cx="${x - 7}" cy="${base - 26}" r="13" stroke="url(#gold)"/><circle cx="${x + 8}" cy="${base - 24}" r="13" stroke="url(#gold)"/></g><path d="M${x - 16} ${base - 34}a12 12 0 0 1 10-4" stroke="#fff" stroke-width="1.4" fill="none" opacity=".6"/><path d="M${x + 4} ${base - 44}l4-6 4 6-4 4z" fill="#cfe9f1" stroke="#74bdd6" stroke-width="1"/>`;
}

function chart(x, y, w, h) {
  return `<g filter="url(#lift)"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="url(#wood)"/><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" fill="#fffdf6"/></g><g fill="#74bdd6">${[0.3, 0.45, 0.4, 0.62, 0.8].map((v, i) => `<rect x="${x + 10 + i * ((w - 20) / 5)}" y="${r1(y + h - 8 - (h - 22) * v)}" width="${r1((w - 20) / 5 - 4)}" height="${r1((h - 22) * v)}" ${i === 4 ? 'fill="#2f7d8f"' : ''}/>`).join('')}</g><path d="M${x + 12} ${y + h - 20}L${x + w * 0.4} ${y + h * 0.5}L${x + w * 0.6} ${y + h * 0.56}L${x + w - 14} ${y + 14}" fill="none" stroke="${RED}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x + w - 22} ${y + 13}h8v8" fill="none" stroke="${RED}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x + w / 2 - 12} ${y + h}l-6 14M${x + w / 2 + 12} ${y + h}l6 14" stroke="#6e3519" stroke-width="3"/>`;
}

function tower(x, base) {
  let win = '';
  for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) win += `<rect x="${x - 15 + c * 10}" y="${base - 96 + r * 11}" width="7" height="7" fill="${(r + c) % 3 ? '#cfe9f1' : '#ffe9a8'}"/>`;
  return `${foot(x, base, 30)}<g filter="url(#lift)"><rect x="-22" y="-6" width="44" height="6" transform="translate(${x} ${base})" fill="#d9c8a6"/><path d="M${x - 20} ${base - 6}V${base - 104}l20-10 20 10V${base - 6}z" fill="url(#navy)"/>${win}<path d="M${x + 6} ${base - 112}v${106}" stroke="#fff" stroke-width="1" opacity=".15"/><path d="M${x} ${base - 114}v-12" stroke="url(#gold)" stroke-width="2"/></g>`;
}

function calendar(x, y, w, h) {
  let cells = '';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
    const cx = x + 10 + c * ((w - 20) / 5), cy = y + 32 + r * ((h - 40) / 4);
    cells += `<rect x="${r1(cx)}" y="${r1(cy)}" width="${r1((w - 20) / 5 - 4)}" height="${r1((h - 40) / 4 - 4)}" rx="1.5" fill="#efe5d3"/>`;
  }
  const ck = (c, r, col) => { const cx = x + 10 + c * ((w - 20) / 5) + ((w - 20) / 5 - 4) / 2, cy = y + 32 + r * ((h - 40) / 4) + ((h - 40) / 4 - 4) / 2; return `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="6" fill="${col}"/><path d="M${r1(cx - 3)} ${r1(cy)}l2 2.2 4-4.4" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; };
  return `<g filter="url(#lift)"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="url(#paper)"/></g><path d="M${x} ${y + 22}v-18a4 4 0 0 1 4-4h${w - 8}a4 4 0 0 1 4 4v18z" fill="url(#red)"/><path d="M${x + 6} ${y + 6}h${w - 12}" stroke="#fff" stroke-width="1" opacity=".3"/>${[0.28, 0.72].map((f) => `<rect x="${x + w * f - 3}" y="${y - 8}" width="6" height="16" rx="3" fill="url(#gold)"/>`).join('')}${cells}${ck(1, 0, '#2f7d8f')}${ck(3, 1, '#2f7d8f')}${ck(0, 2, '#2f7d8f')}${ck(2, 3, RED)}`;
}

function clipboard(x, y, w, h, rot = 0) {
  let rows = '';
  for (let i = 0; i < 4; i++) {
    const yy = y + 26 + i * ((h - 34) / 4);
    rows += `<rect x="${x + 9}" y="${r1(yy - 4)}" width="8" height="8" rx="1.5" fill="#fff" stroke="${INK}" stroke-width="1.2"/>${i < 3 ? `<path d="M${x + 10.5} ${r1(yy)}l2 2 4-5" stroke="#2f7d8f" stroke-width="1.8" fill="none" stroke-linecap="round"/>` : ''}<path d="M${x + 22} ${r1(yy)}h${w - 34 - (i % 2) * 8}" stroke="#b9ad97" stroke-width="1.7" stroke-linecap="round"/>`;
  }
  return `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"><g filter="url(#lift)"><rect x="${x - 4}" y="${y - 6}" width="${w + 8}" height="${h + 10}" rx="4" fill="url(#wood)"/></g><rect x="${x}" y="${y + 2}" width="${w}" height="${h}" rx="1.5" fill="url(#paper)"/><rect x="${x + w / 2 - 12}" y="${y - 10}" width="24" height="10" rx="2.5" fill="url(#gold)"/><circle cx="${x + w / 2}" cy="${y - 7}" r="1.8" fill="#6e3519"/>${rows}</g>`;
}

function briefcase(x, base, w = 110, h = 66) {
  return `${foot(x, base, w / 2 + 6, 4.5)}<g filter="url(#lift)"><path d="M${x - 16} ${base - h}v-10a5 5 0 0 1 5-5h22a5 5 0 0 1 5 5v10" fill="none" stroke="#5a2a13" stroke-width="5"/><rect x="${x - w / 2}" y="${base - h}" width="${w}" height="${h}" rx="7" fill="url(#wood)"/><rect x="${x - w / 2}" y="${base - h}" width="${w}" height="${h}" rx="7" fill="url(#desk)" opacity=".4"/><path d="M${x - w / 2} ${base - h + 22}h${w}" stroke="#5a2a13" stroke-width="2"/><path d="M${x - w / 2 + 5} ${base - h + 5}h${w - 10}" stroke="#fff" stroke-width="1.4" opacity=".25"/><g stroke="#e9c35a" stroke-width="1" stroke-dasharray="2 2" opacity=".8" fill="none"><rect x="${x - w / 2 + 4}" y="${base - h + 4}" width="${w - 8}" height="${h - 8}" rx="5"/></g><rect x="${x - 34}" y="${base - h + 17}" width="12" height="10" rx="2" fill="url(#gold)"/><rect x="${x + 22}" y="${base - h + 17}" width="12" height="10" rx="2" fill="url(#gold)"/><path d="M${x - 40} ${base - h}v${h}M${x + 40} ${base - h}v${h}" stroke="#5a2a13" stroke-width="1.2" opacity=".5"/></g>`;
}

function laptop(x, base, w = 150, h = 92) {
  return `${foot(x, base, w / 2 + 10, 4.5)}<g filter="url(#lift)"><path d="M${x - w / 2 - 12} ${base}h${w + 24}l-8-8h${-(w + 8)}z" fill="#c9cfd8"/><path d="M${x - w / 2 - 12} ${base}h${w + 24}" stroke="#8d97a6" stroke-width="2"/><rect x="${x - w / 2}" y="${base - 8 - h}" width="${w}" height="${h}" rx="5" fill="url(#navy)"/><rect x="${x - w / 2 + 6}" y="${base - 2 - h}" width="${w - 12}" height="${h - 12}" rx="2" fill="#e2f3f6"/></g>
<g><rect x="${x - w / 2 + 10}" y="${base + 2 - h}" width="${w * 0.56}" height="${h - 20}" rx="2" fill="#cfe9f1"/><circle cx="${x - w / 2 + 10 + w * 0.28}" cy="${base - h + 26}" r="9" fill="${INK}"/><path d="M${x - w / 2 + 10 + w * 0.28 - 17} ${base - 18}c0-14 8-20 17-20s17 6 17 20z" fill="${INK}"/><path d="M${x - w / 2 + 10 + w * 0.28 - 4} ${base - 37}l4 6 4-6" fill="#fff"/><path d="M${x - w / 2 + 10 + w * 0.28} ${base - 33}v12" stroke="${RED}" stroke-width="2"/>
<rect x="${x + w * 0.1}" y="${base + 2 - h}" width="${w * 0.33}" height="${(h - 26) / 2}" rx="2" fill="#fbf6e8"/><circle cx="${x + w * 0.1 + w * 0.165}" cy="${base + 2 - h + 12}" r="5" fill="#9aa9bd"/><path d="M${x + w * 0.1 + w * 0.165 - 9} ${base + 2 - h + (h - 26) / 2}c0-7 4-9 9-9s9 2 9 9z" fill="#9aa9bd"/>
<rect x="${x + w * 0.1}" y="${base - 2 - h + (h - 26) / 2 + 10}" width="${w * 0.33}" height="${(h - 26) / 2 - 4}" rx="2" fill="#fbf6e8"/>${seal(r1(x + w * 0.1 + w * 0.165), r1(base - h + (h - 26) * 0.75 + 6), 6, false)}</g>`;
}

function bubble(x, y, w, h, fill = 'url(#gold)') {
  return `<g filter="url(#lift)"><path d="M${x + 8} ${y}h${w - 16}a8 8 0 0 1 8 8v${h - 16}a8 8 0 0 1-8 8h${-(w - 30)}l-10 10v-10h-6a8 8 0 0 1-8-8v${-(h - 16)}a8 8 0 0 1 8-8z" fill="${fill}"/></g><g fill="${NAVY}">${[0.3, 0.5, 0.7].map((f) => `<circle cx="${r1(x + w * f)}" cy="${y + h / 2}" r="3"/>`).join('')}</g>`;
}

function bulb(x, base) {
  return `<circle cx="${x}" cy="${base - 48}" r="40" fill="url(#glow)"/>${foot(x, base, 18)}<path d="M${x - 14} ${base}h28v-6h-28z" fill="url(#wood)"/><rect x="${x - 9}" y="${base - 20}" width="18" height="14" rx="2" fill="url(#gold)"/><path d="M${x - 9} ${base - 15}h18M${x - 9} ${base - 10}h18" stroke="#a87b2a" stroke-width="1"/><path d="M${x - 10} ${base - 20}c0-8-12-14-12-30a22 22 0 0 1 44 0c0 16-12 22-12 30z" fill="#fff6d2" stroke="#e9c35a" stroke-width="1.5"/><path d="M${x - 5} ${base - 22}v-12l5-6 5 6v12" fill="none" stroke="#d4af37" stroke-width="1.6"/><path d="M${x - 14} ${base - 54}a14 14 0 0 1 10-12" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
}

function shield(x, base) {
  return `${foot(x, base, 22)}<g filter="url(#lift)"><path d="M${x} ${base - 2}c-20-8-28-22-28-40v-20l28-10 28 10v20c0 18-8 32-28 40z" fill="url(#navy)"/><path d="M${x} ${base - 8}c-15-7-22-18-22-33v-16l22-8 22 8v16c0 15-7 26-22 33z" fill="none" stroke="url(#gold)" stroke-width="2"/><path d="M${x - 10} ${base - 40}l7 7 13-14" fill="none" stroke="#e9c35a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}

// Gold rosette carrying the registered-mark R, drawn as strokes (no font).
function rosette(x, y, r) {
  let d = '';
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2, rr = i % 2 ? r * 0.88 : r;
    d += (i ? 'L' : 'M') + r1(x + Math.cos(a) * rr) + ' ' + r1(y + Math.sin(a) * rr);
  }
  const k = r * 0.034;
  return `<path d="M${x - r * 0.45} ${y + r * 0.5}l-8 ${r * 1.1}l8-4 5 8 6-${r * 0.9}z" fill="${NAVY}"/><path d="M${x + r * 0.45} ${y + r * 0.5}l8 ${r * 1.1}l-8-4-5 8-6-${r * 0.9}z" fill="${RED}"/><path d="${d}Z" fill="url(#gold)" filter="url(#lift)"/><circle cx="${x}" cy="${y}" r="${r * 0.7}" fill="#fffdf6"/><circle cx="${x}" cy="${y}" r="${r * 0.7}" fill="none" stroke="${NAVY}" stroke-width="${r1(r * 0.08)}"/><path d="M${r1(x - 7 * k)} ${r1(y + 10 * k)}V${r1(y - 10 * k)}h${r1(8 * k)}a${r1(5 * k)} ${r1(5 * k)} 0 0 1 0 ${r1(10 * k)}H${r1(x - 7 * k)}M${r1(x + 1 * k)} ${r1(y)}l${r1(7 * k)} ${r1(10 * k)}" fill="none" stroke="${RED}" stroke-width="${r1(r * 0.13)}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function bonsai(x, base) {
  return `${foot(x, base, 22)}<path d="M${x - 20} ${base - 12}h40l-4 12h-32z" fill="url(#navy)"/><path d="M${x - 22} ${base - 14}h44v4h-44z" fill="#d4af37"/><path d="M${x} ${base - 14}c-2-16 6-22 2-40M${x + 1} ${base - 34}c8-4 14-10 16-18M${x + 2} ${base - 40}c-8-4-14-8-18-16" fill="none" stroke="#6e3519" stroke-width="4" stroke-linecap="round"/><g fill="url(#leaf)"><ellipse cx="${x - 18}" cy="${base - 60}" rx="16" ry="11"/><ellipse cx="${x + 18}" cy="${base - 56}" rx="15" ry="10"/><ellipse cx="${x + 2}" cy="${base - 74}" rx="18" ry="12"/></g><g fill="#e9c35a">${[[-22, -62], [14, -58], [6, -78], [-4, -70], [22, -54]].map(([a, b]) => `<circle cx="${x + a}" cy="${base + b}" r="2.2"/>`).join('')}</g><ellipse cx="${x - 4}" cy="${base - 80}" rx="8" ry="3" fill="#fff" opacity=".25"/>`;
}

function pocketWatch(x, y) {
  return `<path d="M${x} ${y - 14}c-10-10-24-6-34 6" fill="none" stroke="#d4af37" stroke-width="1.4" stroke-dasharray="2 1.2"/><circle cx="${x}" cy="${y}" r="13" fill="url(#gold)" filter="url(#lift)"/><circle cx="${x}" cy="${y}" r="9.5" fill="#fffdf6"/><path d="M${x} ${y}v-6M${x} ${y}l4 2" stroke="${NAVY}" stroke-width="1.4" stroke-linecap="round"/><rect x="${x - 2}" y="${y - 17}" width="4" height="4" rx="1" fill="url(#gold)"/>`;
}

function ticket(x, y, rot) {
  return `<g transform="rotate(${rot} ${x + 40} ${y + 17})"><g filter="url(#lift)"><rect x="${x}" y="${y}" width="80" height="34" rx="3" fill="url(#paper)"/></g><rect x="${x + 56}" y="${y}" width="24" height="34" rx="3" fill="url(#red)"/><path d="M${x + 56} ${y + 2}v30" stroke="#fff" stroke-width="1.4" stroke-dasharray="2 2"/><path d="M${x + 8} ${y + 10}h26M${x + 8} ${y + 18}h18M${x + 8} ${y + 26}h30" stroke="#b9ad97" stroke-width="1.8" stroke-linecap="round"/><path d="M${x + 62} ${y + 17}h12M${x + 70} ${y + 12}l4 5-4 5" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/><g transform="translate(${x + 44} ${y + 17}) rotate(-20)" fill="none" stroke="${RED}" stroke-width="1.4" opacity=".75"><circle r="9"/><circle r="6"/></g></g>`;
}

function folder(x, y, w, h, rot = 0) {
  return `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"><g filter="url(#lift)"><path d="M${x} ${y + 6}h${w * 0.35}l4-6h${w * 0.65 - 4}v${h}h${-w}z" fill="#b88a5a"/></g><rect x="${x + 4}" y="${y + 2}" width="${w - 10}" height="${h - 6}" fill="url(#paper)"/><path d="M${x + 10} ${y + 10}h${w * 0.5}M${x + 10} ${y + 16}h${w * 0.6}" stroke="#b9ad97" stroke-width="1.6" stroke-linecap="round"/><path d="M${x} ${y + 14}h${w}v${h - 14}h${-w}z" fill="#d6a56d"/><path d="M${x} ${y + 14}h${w}" stroke="#f0cfa0" stroke-width="1.2"/><path d="M${x + w * 0.6} ${y + 14}v${h - 14}" stroke="${RED}" stroke-width="3"/><path d="M${x + w * 0.6 - 7} ${y + h * 0.62}l7-4 7 4-7 4z" fill="${RED}"/></g>`;
}

function coffee(x, base) {
  return `${foot(x, base, 18)}<ellipse cx="${x}" cy="${base - 2}" rx="17" ry="4" fill="#fffdf6" stroke="#d9c8a6" stroke-width=".8"/><path d="M${x - 10} ${base - 18}h20l-2 14a8 3 0 0 1-16 0z" fill="#fffdf6" stroke="#d9c8a6" stroke-width=".8"/><path d="M${x + 10} ${base - 15}a5 5 0 0 1 0 8" stroke="#d9c8a6" stroke-width="2" fill="none"/><ellipse cx="${x}" cy="${base - 18}" rx="10" ry="2.5" fill="#6e3519"/><path d="M${x - 9} ${base - 14}h18" stroke="${NAVY}" stroke-width="1.2"/>`;
}

function phone(x, base, rot = 0) {
  return `<g transform="rotate(${rot} ${x} ${base})">${foot(x, base, 18)}<g filter="url(#lift)"><rect x="${x - 15}" y="${base - 56}" width="30" height="56" rx="5" fill="${NAVY}"/><rect x="${x - 12}" y="${base - 51}" width="24" height="44" rx="2" fill="#e2f3f6"/></g>${[0, 1, 2].map((i) => `<circle cx="${x - 6}" cy="${base - 44 + i * 12}" r="3" fill="${i < 2 ? '#2f7d8f' : RED}"/><path d="M${x - 1} ${base - 44 + i * 12}h9" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`).join('')}<path d="M${x - 6} ${base - 41}v6M${x - 6} ${base - 29}v6" stroke="#2f7d8f" stroke-width="1.2"/></g>`;
}

// ---------- scenes ----------
const SCENES = {
  // Contracts: a contract signed by both parties under the firm's seal, the pen just set down, ink and a reference book.
  contratos: () => backdrop('city') + desk([150, 330]) +
    bookStack(56, 232, [[78, 13, '#1f3b63'], [70, 11, '#7a1f2b', 4], [64, 12, '#2f5a46', 2]]) +
    inkwell(100, 206) +
    doc({ x: 168, y: 92, w: 120, h: 140, rot: -4, lines: 9, sigs: 2 }) +
    pen(298, 236, -10, 62) + lamp(394, 232),
  // From abroad: a power of attorney sent home by air, a globe, a sealed letter.
  exterior: () => backdrop('plane') + desk([160, 330]) +
    globe(96, 232, 1.05) +
    doc({ x: 180, y: 96, w: 112, h: 132, rot: 3, lines: 8, sigs: 1 }) +
    envelope(300, 176, 92, 56, -8) + pen(318, 232, -4, 64),
  // Family: the house, the rings, the family record under seal, bougainvillea.
  familia: () => backdrop('coast') + desk(null) +
    plant(88, 232) + house(196, 232, 0.95, '#cfe9f1') +
    doc({ x: 262, y: 122, w: 92, h: 108, rot: 5, lines: 6, sigs: 2 }) + rings(388, 234),
  // Forming a company: the new business, its registered articles, the corporate stamp.
  formar: () => backdrop('city') + desk([230, 360]) +
    shop(140, 234) +
    doc({ x: 250, y: 98, w: 108, h: 130, rot: -3, lines: 8, sigs: 2 }) + stamp(392, 232) + pen(232, 236, -12, 54),
  // Real estate: the title deed under seal, the keys with their tag, the house.
  inmobiliario: () => backdrop('coast') + desk([236, 380]) +
    house(150, 232, 1.2, '#f6dfb4') +
    doc({ x: 236, y: 96, w: 116, h: 136, rot: 3, lines: 9, sigs: 1 }) + key(364, 214, -6, 1.05, true) + key(388, 238, 12, 0.8),
  // Investment: the tower, the verified title, the chart going up, the coins.
  inversion: () => backdrop('city') + desk([186, 312]) +
    tower(118, 232) + chart(196, 82, 100, 76) +
    doc({ x: 204, y: 168, w: 96, h: 64, rot: -2, lines: 3, sigs: 1, head: false, ribbon: false }) + coins(352, 232, 6, 14) + coins(392, 234, 3, 13),
  // Immigration: the passport, a residence card, the boarding pass, an entry stamp.
  migracion: () => backdrop('plane') + desk([150, 360]) +
    passport(196, 176, -8) + idCard(258, 124, -6) + ticket(246, 186, 6) + stamp(380, 232) + globe(92, 232, 0.9),
  // Keeping a company in order: the compliance calendar, the checklist, the hourglass.
  operar: () => backdrop('city') + desk([150, 330]) +
    calendar(170, 92, 118, 132) + clipboard(304, 128, 74, 96, 6) + hourglass(104, 232) + pen(178, 238, -6, 56),
  // Estate planning: the sealed will, the family's keys, a tree that keeps growing, the time it all takes.
  patrimonio: () => backdrop('coast') + desk([160, 330]) +
    bonsai(96, 232) +
    doc({ x: 150, y: 94, w: 114, h: 136, rot: -3, lines: 9, sigs: 1 }) +
    envelope(282, 170, 92, 56, 5) + key(312, 240, -4, 0.85) + pocketWatch(400, 222),
  // Intellectual property: the registration certificate with its rosette, the idea, the shield.
  pi: () => backdrop('city') + desk([180, 320]) +
    bulb(98, 232) +
    doc({ x: 184, y: 94, w: 112, h: 136, rot: 2, lines: 6, sigs: 1, sealAt: null }) + rosette(240, 176, 22) + shield(372, 232),
  // Plans: the lawyer on a video call, messages answered, the agreed document, a cafecito.
  planes: () => backdrop('city') + desk(null) +
    laptop(206, 234, 156, 100) + bubble(300, 90, 66, 40) + coffee(332, 232) + phone(394, 232, 6),
  // Claims: the scales, the case file tied in red, the law books.
  reclamos: () => backdrop('city') + desk([250, 400]) +
    bookStack(56, 232, [[92, 14, '#7a1f2b'], [86, 13, '#1f3b63', 3], [80, 12, '#2f5a46', 6], [72, 12, '#a87b2a', 4]]) +
    scales(236, 234, 1.15) + folder(318, 160, 90, 70, -3),
  // Employment: the briefcase, the employment contract under seal, the clock that counts the hours.
  trabajo: () => backdrop('city') + desk([250, 360]) +
    clock(92, 232, 22) + briefcase(186, 232) +
    doc({ x: 262, y: 102, w: 104, h: 128, rot: 5, lines: 8, sigs: 2 }) + coins(394, 232, 3, 13),
};

function shop(x, base) {
  let aw = '';
  for (let i = 0; i < 6; i++) aw += `<path d="M${x - 54 + i * 18} ${base - 92}h18v12a9 9 0 0 1-18 0z" fill="${i % 2 ? '#fffdf6' : RED}" stroke="${BURG}" stroke-width=".8"/>`;
  return `${foot(x, base, 62, 4)}<g filter="url(#lift)"><rect x="-58" y="-6" width="116" height="6" transform="translate(${x} ${base})" fill="#d9c8a6"/><rect x="${x - 52}" y="${base - 112}" width="104" height="106" fill="#f3e3c3"/><path d="M${x - 52} ${base - 80}h104" stroke="#d9c8a6" stroke-width="1"/><rect x="${x - 56}" y="${base - 120}" width="112" height="16" rx="2" fill="url(#navy)"/><rect x="${x - 30}" y="${base - 116}" width="60" height="8" rx="1.5" fill="url(#gold)"/>${aw}<path d="M${x - 46} ${base - 6}v-48h36v48z" fill="url(#navy)"/><rect x="${x - 42}" y="${base - 50}" width="28" height="22" fill="#cfe9f1"/><circle cx="${x - 15}" cy="${base - 24}" r="1.6" fill="#e9c35a"/><rect x="${x - 2}" y="${base - 62}" width="46" height="40" fill="#cfe9f1" stroke="${INK}" stroke-width="3"/><path d="M${x + 21} ${base - 62}v40M${x - 2} ${base - 42}h46" stroke="${INK}" stroke-width="2"/><path d="M${x + 2} ${base - 58}l14 0-12 14z" fill="#fff" opacity=".6"/><g transform="translate(${x + 30} ${base - 14})"><rect x="-12" y="-4" width="24" height="10" fill="#2f6b4f"/><circle cx="-6" cy="-6" r="4" fill="#4f8a68"/><circle cx="2" cy="-8" r="5" fill="#6fae86"/><circle cx="8" cy="-5" r="3.5" fill="#4f8a68"/></g></g>`;
}

function idCard(x, y, rot) {
  return `<g transform="rotate(${rot} ${x + 36} ${y + 22})"><g filter="url(#lift)"><rect x="${x}" y="${y}" width="72" height="46" rx="4" fill="#fffdf6"/></g><rect x="${x}" y="${y}" width="72" height="10" rx="4" fill="url(#navy)"/><rect x="${x}" y="${y + 6}" width="72" height="4" fill="url(#navy)"/><rect x="${x + 6}" y="${y + 15}" width="18" height="22" rx="2" fill="#cfe9f1"/><circle cx="${x + 15}" cy="${y + 23}" r="4.5" fill="#9aa9bd"/><path d="M${x + 8} ${y + 37}c0-6 3-8 7-8s7 2 7 8z" fill="#9aa9bd"/><path d="M${x + 30} ${y + 19}h30M${x + 30} ${y + 26}h22M${x + 30} ${y + 33}h26" stroke="#b9ad97" stroke-width="1.7" stroke-linecap="round"/><circle cx="${x + 62}" cy="${y + 38}" r="5" fill="url(#gold)"/></g>`;
}

function scene(name) {
  const body = SCENES[name]();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320" role="img" aria-label=""><defs>${DEFS}</defs>${STYLE}${body}</svg>\n`;
}

// ---------- medallions (steps and audiences), 64x64 ----------
const MDEFS = `<radialGradient id="md" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="#fffdf6"/><stop offset=".6" stop-color="#f6efe0"/><stop offset="1" stop-color="#e3d6bb"/></radialGradient>
<linearGradient id="mr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe7a1"/><stop offset=".5" stop-color="#d4af37"/><stop offset="1" stop-color="#a87b2a"/></linearGradient>
<linearGradient id="mn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b5aa0"/><stop offset=".55" stop-color="#1f3b63"/><stop offset="1" stop-color="#001a3d"/></linearGradient>
<linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe7a1"/><stop offset=".5" stop-color="#e9c35a"/><stop offset="1" stop-color="#c0902e"/></linearGradient>
<linearGradient id="mp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#f3ead8"/></linearGradient>
<radialGradient id="mw" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f0606e"/><stop offset=".55" stop-color="#ce1126"/><stop offset="1" stop-color="#7d0718"/></radialGradient>
<linearGradient id="ml" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6ef"/><stop offset="1" stop-color="#74bdd6"/></linearGradient>
<filter id="mf" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx=".6" dy="1.4" stdDeviation="1" flood-color="#2a1205" flood-opacity=".3"/></filter>`;

const medal = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="${NAVY}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><defs>${MDEFS}</defs><circle cx="32" cy="32" r="31" fill="url(#mr)" stroke="none"/><circle cx="32" cy="32" r="28.6" fill="url(#md)" stroke="none"/><circle cx="32" cy="32" r="28.6" stroke="#a87b2a" stroke-width=".7" opacity=".7"/><circle cx="32" cy="32" r="26.4" stroke="#d4af37" stroke-width=".6" stroke-dasharray="1 2.2" opacity=".8"/><g filter="url(#mf)">${inner}</g><path d="M10 24a24 24 0 0 1 20-16" stroke="#fff" stroke-width="2.4" opacity=".55"/></svg>\n`;

// Small wax seal for medallions.
const mseal = (cx, cy, r, mark = 'check') => {
  let d = '';
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, rr = i % 2 ? r * 0.9 : r; d += (i ? 'L' : 'M') + r1(cx + Math.cos(a) * rr) + ' ' + r1(cy + Math.sin(a) * rr); }
  const m = mark === 'check' ? `<path d="M${r1(cx - r * 0.4)} ${cy}l${r1(r * 0.28)} ${r1(r * 0.3)}l${r1(r * 0.52)} ${r1(-r * 0.6)}" stroke="#fff" stroke-width="${r1(r * 0.24)}"/>` : mark === 'up' ? `<path d="M${cx} ${r1(cy + r * 0.45)}v${r1(-r * 0.9)}M${r1(cx - r * 0.4)} ${r1(cy - r * 0.05)}l${r1(r * 0.4)} ${r1(-r * 0.4)} ${r1(r * 0.4)} ${r1(r * 0.4)}" stroke="#fff" stroke-width="${r1(r * 0.22)}"/>` : '';
  return `<path d="${d}Z" fill="url(#mw)" stroke="none"/><circle cx="${cx}" cy="${cy}" r="${r1(r * 0.66)}" stroke="#8a0a1c" stroke-width=".8" opacity=".7"/>${m}`;
};

const MEDALS = {
  // 1. Tell us your case: a phone with the short form, and the conversation starts.
  'paso-1': medal(`<rect x="15" y="12" width="22" height="40" rx="4" fill="url(#mn)" stroke="none"/><rect x="17.5" y="16" width="17" height="30" rx="1.5" fill="url(#mp)" stroke="none"/><path d="M20.5 21h10M20.5 27h8M20.5 33h11" stroke="#9aa9bd" stroke-width="2"/><rect x="20" y="38" width="12" height="4.5" rx="2.2" fill="#ce1126" stroke="none"/><circle cx="26" cy="49" r="1.2" fill="#e9c35a" stroke="none"/><path d="M34 15h14a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5h-5l-6 5v-5h-3a5 5 0 0 1-5-5v-8a5 5 0 0 1 5-5z" fill="url(#mg)" stroke="#a87b2a" stroke-width="1.2"/><g fill="${NAVY}" stroke="none"><circle cx="37.5" cy="24" r="1.6"/><circle cx="42" cy="24" r="1.6"/><circle cx="46.5" cy="24" r="1.6"/></g>`),
  // 2. Confirm the price: the published fixed price on a brass tag, confirmed under seal.
  'paso-2': medal(`<rect x="14" y="15" width="26" height="34" rx="2" fill="url(#mp)" stroke="#c9b48a" stroke-width="1" transform="rotate(-8 27 32)"/><path d="M18 24h14M18 29h16M18 34h10" stroke="#b9ad97" stroke-width="1.8" transform="rotate(-8 27 32)"/><path d="M24 30l12-12h13a2 2 0 0 1 2 2v13L39 45a3 3 0 0 1-4 0l-11-11a3 3 0 0 1 0-4z" fill="url(#mg)" stroke="#a87b2a" stroke-width="1.4"/><circle cx="45" cy="24" r="2.6" fill="#fffdf6" stroke="#a87b2a" stroke-width="1"/><path d="M45 21.4c-3-6-10-6-12-2" stroke="#8a0a1c" stroke-width="1.2"/><path d="M33 33l6-6M36 37l6-6" stroke="#a87b2a" stroke-width="1.8"/>${mseal(44, 45, 8.5)}`),
  // 3. Upload your documents: a photo of the document goes up from the phone into the case file.
  'paso-3': medal(`<path d="M20 11h17l8 8v26a2 2 0 0 1-2 2H20a2 2 0 0 1-2-2V13a2 2 0 0 1 2-2z" fill="url(#mp)" stroke="#c9b48a" stroke-width="1.2"/><path d="M37 11v8h8" fill="#efe5d3" stroke="#c9b48a" stroke-width="1.2"/><path d="M23 21h9M23 27h15M23 32h13M23 37h9" stroke="#b9ad97" stroke-width="1.8"/><rect x="11" y="31" width="19" height="23" rx="3.5" fill="url(#mn)" stroke="none"/><rect x="13" y="34.5" width="15" height="15" rx="1" fill="url(#ml)" stroke="none"/><path d="M16 44l3-4 3 3 2-2 3 3v2H16z" fill="#fffdf6" stroke="none" opacity=".9"/><circle cx="25" cy="38" r="1.4" fill="#ffe9a8" stroke="none"/>${mseal(45, 44, 9.5, 'up')}`),
  // 4. Follow every step: the case timeline in the Digital Office, steps checked off, a message from the lawyer.
  'paso-4': medal(`<rect x="13" y="13" width="30" height="40" rx="4" fill="url(#mn)" stroke="none"/><rect x="16" y="17" width="24" height="31" rx="1.5" fill="url(#mp)" stroke="none"/><path d="M22 22v20" stroke="#c9b48a" stroke-width="1.6"/><g stroke="none"><circle cx="22" cy="22" r="3.2" fill="#2f7d8f"/><circle cx="22" cy="31" r="3.2" fill="#2f7d8f"/><circle cx="22" cy="41" r="3.2" fill="#fffdf6" stroke="#ce1126" stroke-width="1.6"/></g><path d="M20.6 22l1 1 2-2M20.6 31l1 1 2-2" stroke="#fff" stroke-width="1.2"/><path d="M28 22h8M28 31h6M28 41h8" stroke="#9aa9bd" stroke-width="2"/><path d="M38 34h12a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-3l-4 4v-4h-5a4 4 0 0 1-4-4v-6a4 4 0 0 1 4-4z" fill="url(#mg)" stroke="#a87b2a" stroke-width="1.2"/><g fill="${NAVY}" stroke="none"><circle cx="40.5" cy="41" r="1.4"/><circle cx="44.5" cy="41" r="1.4"/><circle cx="48.5" cy="41" r="1.4"/></g>`),
  // I live in the DR: a colonial house with clay tiles and a palm, marked on the map.
  'publico-pais': medal(`<path d="M8 49c8-3 16-3 24-1s16 2 24-1v4H8z" fill="url(#ml)" stroke="none"/><path d="M47 47c0-10-2-18-6-24" stroke="#6e7f6a" stroke-width="2.2"/><path d="M41 23c-5-2-10 0-12 3 4-1 8-2 12-3zM41 23c0-5-4-8-8-9 3 3 6 5 8 9zM41 23c3-4 8-5 11-3-4 0-8 1-11 3zM41 23c5 1 8 4 9 8-3-3-6-6-9-8z" fill="#4f8a68" stroke="none"/><rect x="15" y="32" width="24" height="16" fill="#f6dfb4" stroke="none"/><path d="M12 33l15-10 15 10z" fill="#b4533a" stroke="#8c3a25" stroke-width="1.2"/><path d="M24 48v-7a3 3 0 0 1 6 0v7z" fill="url(#mn)" stroke="none"/><rect x="17.5" y="36" width="4.5" height="5" fill="#cfe9f1" stroke="#2f7d8f" stroke-width="1"/><rect x="32" y="36" width="4.5" height="5" fill="#cfe9f1" stroke="#2f7d8f" stroke-width="1"/><path d="M27 7c-5 0-9 4-9 9 0 6 9 12 9 12s9-6 9-12c0-5-4-9-9-9z" fill="url(#mw)" stroke="#8a0a1c" stroke-width="1"/><circle cx="27" cy="16" r="3.2" fill="#fffdf6" stroke="none"/>`),
  // Dominican abroad: the airliner flying home over the globe, with the way back marked.
  'publico-exterior': medal(`<circle cx="30" cy="36" r="17" fill="url(#ml)" stroke="#2f7d8f" stroke-width="1.2"/><path d="M19 28c4-3 9-2 10 2s-4 4-3 8-5 3-7 0-3-7 0-10zM34 39c4-1 8 1 7 5s-5 4-8 2 0-6 1-7z" fill="#7fb09a" stroke="none"/><path d="M13 36h34M30 19c-6 5-6 29 0 34M30 19c6 5 6 29 0 34" stroke="#fff" stroke-width="1" opacity=".7"/><path d="M12 22c6-10 20-14 32-8" stroke="#ce1126" stroke-width="1.6" stroke-dasharray="1 3.4"/><g transform="translate(46 16) rotate(28)"><path d="M-10 0h15c3 0 5 1 5 2s-2 2-5 2h-15l-2-2z" fill="#fffdf6" stroke="${NAVY}" stroke-width="1.3"/><path d="M-1 2l-6 9h3.5l8-9zM-1 2l-4-7h3l6 7z" fill="url(#mn)" stroke="none"/><path d="M-10 0l-3-5h3l3 5z" fill="#ce1126" stroke="none"/></g>`),
  // Foreigner or investor: the verified title and the key to the property, on a stack of gold.
  'publico-inversionista': medal(`<path d="M14 49V22l9-5 9 5v27z" fill="url(#mn)" stroke="none"/><g fill="#ffe9a8" stroke="none">${[0, 1, 2, 3].map((r) => `<rect x="17" y="${24 + r * 6}" width="4" height="3.4"/><rect x="25" y="${24 + r * 6}" width="4" height="3.4"/>`).join('')}</g><path d="M32 22v27" stroke="#fff" stroke-width="1" opacity=".2"/>${[0, 1, 2, 3].map((i) => `<path d="M34 ${49 - i * 4}v-3a10 3.2 0 0 0 20 0v3a10 3.2 0 0 1-20 0z" fill="#b88a2c" stroke="none"/>`).join('')}<ellipse cx="44" cy="34" rx="10" ry="3.2" fill="url(#mg)" stroke="#a87b2a" stroke-width=".8"/><g transform="translate(40 18) rotate(-35)"><circle r="5.5" fill="url(#mg)" stroke="#a87b2a" stroke-width="1"/><circle r="2.2" fill="#6e3519" stroke="none" opacity=".6"/><path d="M5 0h14M15 0v4M18 0v3" stroke="#a87b2a" stroke-width="2.4"/></g>`),
  // A business: the shop with its striped awning, open for trade.
  'publico-negocio': medal(`<rect x="14" y="26" width="36" height="24" fill="#f3e3c3" stroke="#c9b48a" stroke-width="1"/><rect x="12" y="13" width="40" height="7" rx="1.5" fill="url(#mn)" stroke="none"/><rect x="22" y="15" width="20" height="3" rx="1" fill="url(#mg)" stroke="none"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${12 + i * 8} 20h8v5a4 4 0 0 1-8 0z" fill="${i % 2 ? '#fffdf6' : '#ce1126'}" stroke="#8a0a1c" stroke-width=".7"/>`).join('')}<path d="M12 20h40" stroke="#8a0a1c" stroke-width="1"/><path d="M18 50V35h11v15z" fill="url(#mn)" stroke="none"/><circle cx="26.5" cy="43" r=".9" fill="#e9c35a" stroke="none"/><rect x="32" y="33" width="14" height="10" fill="url(#ml)" stroke="${NAVY}" stroke-width="1.6"/><path d="M39 33v10" stroke="${NAVY}" stroke-width="1.2"/><path d="M10 50h44" stroke="#c9b48a" stroke-width="2"/>`),
};

if (require.main === module) {
  for (const name of Object.keys(SCENES)) fs.writeFileSync(path.join(OUT, `escena-${name}.svg`), scene(name));
  for (const [name, svg] of Object.entries(MEDALS)) fs.writeFileSync(path.join(OUT, `${name}.svg`), svg);
  console.log('Wrote', Object.keys(SCENES).length, 'scenes and', Object.keys(MEDALS).length, 'medallions to', OUT);
}

module.exports = { scene, MEDALS };
