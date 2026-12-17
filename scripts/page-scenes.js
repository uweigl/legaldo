// Draws the page illustrations (public/img/ilustracion-*.svg): small scenes from the firm's office, in the same hand as
// the home page office (scripts/office-scene.js). Each sits in an arched frame, like a window into the office: cream
// walls, a mahogany desk, a banker's lamp, law books, fountain pens, brass scales and documents closed with the firm's
// red wax seal. Text is kept to a few letters and numbers, since these images are not translated.
// Run: node scripts/page-scenes.js
const fs = require('fs');
const path = require('path');

const r1 = (n) => Math.round(n * 10) / 10;
const HAITI = 'M218.8 135.1C220.1 136.0 218.0 139.5 218.8 143.7C219.7 147.9 223.5 154.7 223.8 160.2C224.1 165.7 221.7 171.2 220.7 176.7C219.7 182.2 220.2 187.9 217.6 193.2C215.0 198.5 206.7 204.3 205.2 208.4C203.6 212.4 205.9 214.1 208.3 217.6C210.7 221.1 217.9 224.6 219.5 229.5C221.0 234.4 226.0 246.4 217.6 247.3C209.2 248.2 186.3 237.3 169.2 234.8C152.2 232.3 129.7 230.8 115.3 232.1C100.9 233.5 93.4 243.5 83.1 242.7C72.7 241.9 58.8 232.6 53.3 227.5C47.8 222.5 47.3 215.9 50.2 212.3C53.1 208.8 63.7 206.3 70.7 206.4C77.6 206.5 81.1 210.8 91.7 213.0C102.4 215.2 122.6 219.1 134.5 219.6C146.4 220.2 155.3 217.4 163.0 216.3C170.8 215.2 178.8 215.8 181.0 213.0C183.2 210.2 179.8 205.9 176.1 199.8C172.3 193.8 161.8 184.4 158.7 176.7C155.6 169.0 162.6 159.3 157.5 153.6C152.3 147.9 134.5 146.2 127.7 142.4C120.9 138.5 112.7 134.0 116.5 130.5C120.4 127.0 138.4 120.9 150.6 121.3C162.8 121.6 179.6 129.6 189.7 132.5C199.8 135.3 206.5 138.0 211.4 138.4C216.3 138.9 217.6 134.2 218.8 135.1z';
const DR = 'M217.6 247.3C216.6 242.5 221.0 234.4 219.5 229.5C217.9 224.6 210.7 221.1 208.3 217.6C205.9 214.1 203.6 212.4 205.2 208.4C206.7 204.3 215.0 198.5 217.6 193.2C220.2 187.9 219.7 182.2 220.7 176.7C221.7 171.2 224.1 165.7 223.8 160.2C223.5 154.7 219.7 147.9 218.8 143.7C218.0 139.5 218.0 138.1 218.8 135.1C219.7 132.2 218.8 127.3 223.8 125.9C228.8 124.4 241.4 126.9 248.6 126.5C255.8 126.2 261.4 123.2 267.2 123.9C273.0 124.6 277.6 128.9 283.3 130.5C289.0 132.1 295.0 132.2 301.3 133.8C307.6 135.5 316.0 139.0 321.1 140.4C326.3 141.8 329.9 139.4 332.3 142.4C334.7 145.3 331.6 155.0 335.4 158.2C339.2 161.4 347.8 160.6 355.2 161.5C362.7 162.4 378.0 162.0 380.0 163.5C382.1 165.0 372.7 169.7 367.6 170.8C362.6 171.9 354.3 169.4 349.7 170.1C345.0 170.8 337.3 173.1 339.7 174.7C342.2 176.4 357.0 178.4 364.5 180.0C372.1 181.6 376.4 181.5 385.0 184.6C393.6 187.7 408.5 194.3 416.0 198.5C423.5 202.7 428.4 206.5 430.3 209.7C432.1 212.9 428.5 215.1 427.2 217.6C425.8 220.2 427.2 223.6 422.2 224.9C417.2 226.2 406.2 226.4 397.4 225.5C388.6 224.7 380.4 220.7 369.5 219.6C358.6 218.5 341.6 216.6 332.3 218.9C323.0 221.2 320.4 230.7 313.7 233.5C307.0 236.2 297.4 236.8 292.0 235.4C286.6 234.1 286.9 225.4 281.5 225.5C276.0 225.7 264.1 231.6 259.1 236.1C254.2 240.6 255.2 246.2 251.7 252.6C248.2 259.0 242.4 273.4 238.1 274.4C233.7 275.4 229.1 263.1 225.7 258.5C222.2 254.0 218.6 252.2 217.6 247.3z';

const DEFS = `<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdf9ee"/><stop offset="1" stop-color="#efe5d3"/></linearGradient>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd5e4"/><stop offset=".7" stop-color="#e6f5f7"/><stop offset="1" stop-color="#fbf6e8"/></linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3e2"/><stop offset="1" stop-color="#4fa3be"/></linearGradient>
<linearGradient id="navy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e5487"/><stop offset=".5" stop-color="#1f3b63"/><stop offset="1" stop-color="#002d62"/></linearGradient>
<linearGradient id="navyH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a7cab"/><stop offset=".35" stop-color="#1f3b63"/><stop offset="1" stop-color="#001a3d"/></linearGradient>
<radialGradient id="wax" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#f0606e"/><stop offset=".45" stop-color="#ce1126"/><stop offset="1" stop-color="#7d0718"/></radialGradient>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7e29a"/><stop offset=".45" stop-color="#e9c35a"/><stop offset="1" stop-color="#a87b2a"/></linearGradient>
<linearGradient id="goldH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a87b2a"/><stop offset=".4" stop-color="#f3d77a"/><stop offset=".6" stop-color="#e9c35a"/><stop offset="1" stop-color="#a87b2a"/></linearGradient>
<linearGradient id="paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf7"/><stop offset="1" stop-color="#f3ead6"/></linearGradient>
<linearGradient id="woodTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b0704a"/><stop offset="1" stop-color="#8a4f2e"/></linearGradient>
<linearGradient id="woodFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e3822"/><stop offset="1" stop-color="#4a2414"/></linearGradient>
<linearGradient id="wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5e2f1a"/><stop offset=".5" stop-color="#8a4f2e"/><stop offset="1" stop-color="#5e2f1a"/></linearGradient>
<linearGradient id="green" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f9c74"/><stop offset="1" stop-color="#1f5a3f"/></linearGradient>
<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d4eef3"/><stop offset="1" stop-color="#74bdd6"/></linearGradient>
<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a6" stop-opacity=".75"/><stop offset="1" stop-color="#ffe7a6" stop-opacity="0"/></linearGradient>
<linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7cb98a"/><stop offset="1" stop-color="#2f6b4f"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#ffe7a6" stop-opacity=".8"/><stop offset="1" stop-color="#ffe7a6" stop-opacity="0"/></radialGradient>
<radialGradient id="floor"><stop offset="0" stop-color="#1a0f08" stop-opacity=".28"/><stop offset="1" stop-color="#1a0f08" stop-opacity="0"/></radialGradient>
<pattern id="pin" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M7 0v14" stroke="#e6d9bd" stroke-width="1.2"/></pattern>
<clipPath id="arch"><path d="${'M52 252V132A188 110 0 0 1 428 132V252Z'}"/></clipPath>
<filter id="lift" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#2a1608" flood-opacity=".24"/></filter>
<filter id="soft" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2" stdDeviation="1.6" flood-color="#2a1608" flood-opacity=".22"/></filter>`;

const STYLE = `<style>@media (prefers-reduced-motion:no-preference){
.steam{animation:steam 4s ease-in-out infinite}.steam2{animation-delay:1.6s}@keyframes steam{0%,100%{opacity:0;transform:translateY(3px)}50%{opacity:.7;transform:translateY(-3px)}}
.tw{transform-box:fill-box;transform-origin:center;animation:tw 3.2s ease-in-out infinite}.tw2{animation-delay:1.6s}@keyframes tw{50%{transform:scale(.6);opacity:.55}}
.lit{animation:lit 7s ease-in-out infinite}@keyframes lit{50%{opacity:.75}}
.dash{animation:dash 4s linear infinite}@keyframes dash{to{stroke-dashoffset:-26}}
}</style>`;

const ARCH = 'M52 252V132A188 110 0 0 1 428 132V252Z';
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320" role="img" aria-label=""><defs>${DEFS}${STONE}${STYLE}</defs>${body}</svg>\n`;

// ---------- the room ----------
const officeWall = (wainscot = true) => `<rect x="40" y="10" width="400" height="250" fill="url(#wall)"/><rect x="40" y="10" width="400" height="250" fill="url(#pin)" opacity=".7"/>` +
  (wainscot ? `<rect x="40" y="198" width="400" height="60" fill="#e6d5b3"/><path d="M40 202h400M40 226h400" stroke="#d4c09a" stroke-width="1.2"/><rect x="40" y="194" width="400" height="5" fill="url(#woodTop)"/>` : '');
const skyWall = () => `<rect x="40" y="10" width="400" height="250" fill="url(#sky)"/>`;
const cloud = (x, y, s = 1, o = 0.9) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity="${o}"><ellipse cx="0" cy="0" rx="26" ry="7"/><ellipse cx="-8" cy="-5" rx="12" ry="8"/><ellipse cx="8" cy="-7" rx="14" ry="10"/></g>`;
const sun = (x, y, r = 16) => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="url(#glow)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#ffe08a"/><circle cx="${x - r * 0.25}" cy="${y - r * 0.25}" r="${r * 0.55}" fill="#fff6d2" opacity=".7"/>`;
// The arch: the scene clipped inside, then a brass hairline and a soft rim
const frame = (inside) => `<ellipse cx="240" cy="278" rx="214" ry="10" fill="url(#floor)"/><g clip-path="url(#arch)">${inside}</g>` +
  `<path d="M60 252V133A180 102 0 0 1 420 133V252" fill="none" stroke="#d4af37" stroke-width="1.6" opacity=".55"/><path d="${ARCH}" fill="none" stroke="#c9b48a" stroke-width="2.5" opacity=".7"/>`;
// The mahogany desk: a slab that reaches a little past the arch
const desk = (top = '#woodTop', front = '#woodFront', edge = '#c98a5a') => `<g filter="url(#lift)"><path d="M30 240H450a6 6 0 0 1 6 6v5H24v-5a6 6 0 0 1 6-6z" fill="url(${top})"/>` +
  `<path d="M24 251H456v11a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6z" fill="url(${front})"/></g><path d="M32 241.6H448" stroke="${edge}" stroke-width="1.4" opacity=".7"/>` +
  `<path d="M60 257c40-2 70 2 110 0M250 260c50-2 90 1 150-1" stroke="#000" stroke-width="1" opacity=".12" fill="none"/>`;
const stoneSlab = () => desk('#stoneTop', '#stoneFront', '#fff8e6');
const STONE = `<linearGradient id="stoneTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1e2c2"/><stop offset="1" stop-color="#ddc697"/></linearGradient><linearGradient id="stoneFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d2b682"/><stop offset="1" stop-color="#b8975e"/></linearGradient>`;

// ---------- objects ----------
// The firm's wax seal: scalloped red wax, an inner ring and a check, as on public/img/sello.svg
const seal = (cx, cy, r, tails = false) => {
  const pts = [];
  for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; const rr = i % 2 ? r * 0.9 : r; pts.push(`${r1(cx + rr * Math.cos(a))} ${r1(cy + rr * Math.sin(a))}`); }
  const t = tails ? `<path d="M${r1(cx - r * 0.55)} ${r1(cy + r * 0.5)}l${r1(-r * 0.35)} ${r1(r * 1.5)} ${r1(r * 0.38)}-${r1(r * 0.3)} ${r1(r * 0.3)} ${r1(r * 0.42)}l${r1(r * 0.22)}-${r1(r * 1.4)}zM${r1(cx + r * 0.55)} ${r1(cy + r * 0.5)}l${r1(r * 0.35)} ${r1(r * 1.5)}-${r1(r * 0.38)}-${r1(r * 0.3)}-${r1(r * 0.3)} ${r1(r * 0.42)}l-${r1(r * 0.22)}-${r1(r * 1.4)}z" fill="#9c0b1c"/>` : '';
  return `${t}<path d="M${pts.join('L')}Z" fill="url(#wax)"/><circle cx="${cx}" cy="${cy}" r="${r1(r * 0.66)}" fill="none" stroke="#8a0a1c" stroke-width="${r1(Math.max(1, r * 0.08))}"/>` +
    `<path d="M${r1(cx - r * 0.3)} ${r1(cy + r * 0.02)}l${r1(r * 0.2)} ${r1(r * 0.2)} ${r1(r * 0.38)}-${r1(r * 0.42)}" fill="none" stroke="#8a0a1c" stroke-width="${r1(Math.max(1.2, r * 0.15))}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<ellipse cx="${r1(cx - r * 0.35)}" cy="${r1(cy - r * 0.42)}" rx="${r1(r * 0.36)}" ry="${r1(r * 0.17)}" fill="#fff" opacity=".28" transform="rotate(-28 ${r1(cx - r * 0.35)} ${r1(cy - r * 0.42)})"/>`;
};
const lines = (x, y, w, n, gap = 10, c = '#cbbd9f', sw = 2.2) => { let d = ''; for (let i = 0; i < n; i++) d += `M${x} ${y + i * gap}h${r1(i % 3 === 2 ? w * 0.62 : i % 2 ? w * 0.86 : w)}`; return `<path d="${d}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/>`; };
const squiggle = (x, y, s = 1, c = '#1f3b63') => `<path d="M${x} ${y}c${4 * s}-${10 * s} ${8 * s}-${10 * s} ${7 * s} 0s${5 * s} ${7 * s} ${9 * s}-${3 * s} ${6 * s}-${6 * s} ${12 * s}-${1 * s}" fill="none" stroke="${c}" stroke-width="${r1(1.4 + s * 0.3)}" stroke-linecap="round"/>`;
// A document on cream paper, folded corner, lines, a signature and the seal
const doc = (x, y, w, h, o = {}) => {
  const cx = x + w / 2, cy = y + h / 2;
  let s = `<path d="M${x} ${y}h${w - 14}l14 14v${h - 14}h-${w}z" fill="url(#paper)" stroke="#dccdae" stroke-width="1"/><path d="M${x + w - 14} ${y}v14h14z" fill="#e8dcc0"/>`;
  let ly = y + 16;
  if (o.header) { s += `<rect x="${x + 10}" y="${y + 11}" width="${r1(w * 0.46)}" height="6" rx="3" fill="#1f3b63"/>`; ly = y + 30; }
  const n = o.lines ?? Math.max(1, Math.floor((h - (ly - y) - (o.sig ? 34 : 14)) / 10));
  s += lines(x + 10, ly, w - 30, n);
  if (o.sig) s += `<path d="M${x + 10} ${y + h - 13}h${r1(w * 0.42)}" stroke="#cbbd9f" stroke-width="1.4"/>` + squiggle(x + 12, y + h - 17, 1);
  if (o.seal) s += seal(x + w - 17, y + h - 18, o.seal, o.tails);
  if (o.extra) s += o.extra;
  return `<g transform="rotate(${o.rot || 0} ${r1(cx)} ${r1(cy)})" filter="url(#${o.f || 'soft'})">${s}</g>`;
};
// A fountain pen: cap end at the origin, the nib at len, along angle a
const pen = (x, y, a, len = 110, body = 'url(#navyH)') => `<g transform="translate(${x} ${y}) rotate(${a})" filter="url(#soft)">` +
  `<path d="M4 -5H${r1(len * 0.72)}V5H4a5 5 0 0 1 0-10z" fill="${body}"/><rect x="${r1(len * 0.4)}" y="-5" width="3" height="10" fill="url(#gold)"/><rect x="${r1(len * 0.69)}" y="-5" width="3" height="10" fill="url(#gold)"/>` +
  `<path d="M8 -6.5H${r1(len * 0.36)}" stroke="#e9c35a" stroke-width="2" stroke-linecap="round"/><path d="M${r1(len * 0.72)} -3.6H${r1(len * 0.86)}V3.6H${r1(len * 0.72)}z" fill="#001a3d"/>` +
  `<path d="M${r1(len * 0.86)} -3.6Q${r1(len * 0.95)} -2.4 ${len} 0Q${r1(len * 0.95)} 2.4 ${r1(len * 0.86)} 3.6z" fill="url(#gold)"/><path d="M${r1(len * 0.9)} 0H${len - 1}" stroke="#a87b2a" stroke-width=".8"/><circle cx="${r1(len * 0.9)}" cy="0" r="1" fill="#a87b2a"/></g>`;
// Banker's lamp, always on: the office never closes
const lamp = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="lit" d="M-36 -46L-66 2H66L36 -46Z" fill="url(#beam)"/><ellipse class="lit" cx="0" cy="2" rx="62" ry="6" fill="url(#glow)"/>` +
  `<g filter="url(#soft)"><path d="M-22 0Q-20 -8 -9 -9H9Q20 -8 22 0Z" fill="url(#gold)"/><rect x="-2.5" y="-46" width="5" height="38" fill="url(#goldH)"/>` +
  `<path d="M-40 -44Q-38 -64 0 -67Q38 -64 40 -44Z" fill="url(#green)"/><path d="M-30 -50Q-27 -61 0 -63" stroke="#fff" stroke-width="2.5" fill="none" opacity=".3" stroke-linecap="round"/><rect x="-41" y="-46" width="82" height="4" rx="2" fill="url(#goldH)"/>` +
  `<path d="M16 -42v14" stroke="#c9a24a" stroke-width="1.2" stroke-dasharray="1.5 1.5"/><circle cx="16" cy="-27" r="2" fill="url(#gold)"/></g></g>`;
const bookUp = (x, yb, w, h, c, lean = 0) => `<g transform="rotate(${lean} ${x + w / 2} ${yb})"><rect x="${x}" y="${yb - h}" width="${w}" height="${h}" rx="1.5" fill="${c}"/><rect x="${x}" y="${yb - h}" width="${r1(w * 0.22)}" height="${h}" fill="#fff" opacity=".12"/>` +
  `<rect x="${x}" y="${yb - h + 7}" width="${w}" height="2.4" fill="#e9c35a"/><rect x="${x}" y="${yb - h + 11}" width="${w}" height="1.2" fill="#e9c35a"/><rect x="${x}" y="${yb - 12}" width="${w}" height="2.4" fill="#e9c35a"/>` +
  `<rect x="${r1(x + w * 0.2)}" y="${r1(yb - h * 0.62)}" width="${r1(w * 0.6)}" height="${r1(Math.min(16, h * 0.18))}" rx="1" fill="#f3e6c4" opacity=".85"/></g>`;
const bookFlat = (x, yb, w, h, c) => `<rect x="${x}" y="${yb - h}" width="${w}" height="${h}" rx="2" fill="${c}"/><rect x="${x + 2}" y="${yb - h}" width="${w - 4}" height="${r1(h * 0.28)}" fill="#fff" opacity=".12"/>` +
  `<rect x="${x + 7}" y="${yb - h}" width="2.4" height="${h}" fill="#e9c35a"/><rect x="${x + w - 10}" y="${yb - h}" width="2.4" height="${h}" fill="#e9c35a"/><rect x="${r1(x + w * 0.36)}" y="${r1(yb - h * 0.7)}" width="${r1(w * 0.28)}" height="${r1(h * 0.4)}" rx="1" fill="#f3e6c4" opacity=".8"/>`;
const BOOK = ['#7a1f2b', '#1f3b63', '#2f5d4a', '#8a6a2f', '#5a2236', '#24456e'];
// Brass scales of justice, with whatever sits in each pan
const scales = (cx, yb, s = 1, left = '', right = '') => `<g transform="translate(${cx} ${yb}) scale(${s})" filter="url(#soft)">` +
  `<path d="M-34 0H34L28 -7H-28Z" fill="url(#gold)"/><path d="M-16 -7H16L10 -14H-10Z" fill="url(#gold)"/><rect x="-3.5" y="-108" width="7" height="96" fill="url(#goldH)"/>` +
  `<path d="M-72 -100Q0 -112 72 -100" stroke="url(#gold)" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M0 -122l7 9-7 9-7-9z" fill="url(#gold)"/><circle cx="0" cy="-104" r="5" fill="#a87b2a"/><circle cx="0" cy="-104" r="2.4" fill="#ce1126"/>` +
  `<path d="M-68 -100L-90 -52M-68 -100L-46 -52M68 -100L46 -52M68 -100L90 -52" stroke="#a87b2a" stroke-width="1.3"/><circle cx="-68" cy="-100" r="3" fill="#a87b2a"/><circle cx="68" cy="-100" r="3" fill="#a87b2a"/>` +
  `${left}${right}<path d="M-96 -52H-40Q-44 -38 -68 -38Q-92 -38 -96 -52Z" fill="url(#gold)"/><path d="M40 -52H96Q92 -38 68 -38Q44 -38 40 -52Z" fill="url(#gold)"/><path d="M-92 -50H-44M44 -50H92" stroke="#fff6d2" stroke-width="1.2" opacity=".7"/></g>`;
const cup = (x, y) => `<g transform="translate(${x} ${y})"><path class="steam" d="M-4 -24q-4 -6 0 -11t0 -11" stroke="#b9a98a" stroke-width="1.6" fill="none" stroke-linecap="round"/><path class="steam steam2" d="M4 -22q-4 -6 0 -11t0 -10" stroke="#b9a98a" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
  `<g filter="url(#soft)"><ellipse cx="0" cy="0" rx="20" ry="4" fill="#f3ead6"/><path d="M-13 -18H13Q12 -3 0 -2Q-12 -3 -13 -18Z" fill="#fffdf7"/><path d="M12 -14a5.5 5.5 0 0 1 0 9" stroke="#fffdf7" stroke-width="3" fill="none"/>` +
  `<ellipse cx="0" cy="-18" rx="13" ry="2.6" fill="#6b3a1f"/><path d="M-12 -12H12" stroke="#1f3b63" stroke-width="2" opacity=".85"/></g></g>`;
const plant = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#soft)"><g fill="url(#leaf)"><path d="M0 -26C-10 -40 -22 -44 -30 -40C-20 -34 -10 -30 0 -26Z"/><path d="M0 -26C-6 -44 -2 -58 6 -64C8 -50 6 -38 0 -26Z"/><path d="M0 -26C10 -42 24 -46 32 -40C20 -36 10 -30 0 -26Z"/><path d="M0 -26C-14 -32 -24 -26 -28 -18C-16 -22 -8 -24 0 -26Z"/><path d="M0 -26C14 -30 24 -24 26 -16C16 -20 8 -24 0 -26Z"/></g>` +
  `<path d="M-14 -26H14L10 0H-10Z" fill="#c4683f"/><rect x="-16" y="-28" width="32" height="6" rx="2" fill="#d9825a"/></g>`;
const padlock = (cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M-14 -4V-16A14 14 0 0 1 14 -16V-4" fill="none" stroke="#d9dee6" stroke-width="7"/><path d="M-14 -4V-16A14 14 0 0 1 14 -16V-4" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>` +
  `<rect x="-22" y="-6" width="44" height="36" rx="7" fill="url(#gold)"/><rect x="-18" y="-2" width="36" height="3" rx="1.5" fill="#fff6d2" opacity=".6"/><circle cx="0" cy="9" r="5" fill="#002d62"/><path d="M0 11v10" stroke="#002d62" stroke-width="4" stroke-linecap="round"/></g>`;
const shield = (cx, cy, s = 1, inner = '') => `<g transform="translate(${cx} ${cy}) scale(${s})" filter="url(#lift)"><path d="M0 -60L50 -44V-6C50 30 26 52 0 62C-26 52 -50 30 -50 -6V-44Z" fill="url(#gold)"/>` +
  `<path d="M0 -53L44 -39V-6C44 26 22 46 0 55C-22 46 -44 26 -44 -6V-39Z" fill="url(#navy)"/><path d="M0 -53L44 -39V-20C20 -12 -20 -12 -44 -18V-39Z" fill="#fff" opacity=".1"/>${inner}</g>`;
const magnifier = (cx, cy, r, a, inner = '') => `<g filter="url(#soft)"><g transform="rotate(${a} ${cx} ${cy})"><rect x="${cx - 5}" y="${cy + r + 2}" width="10" height="${r1(r * 1.3)}" rx="5" fill="url(#wood)"/><rect x="${cx - 6}" y="${cy + r - 2}" width="12" height="8" rx="2" fill="url(#goldH)"/></g>` +
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#e8f6f9" opacity=".75"/>${inner}<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="url(#gold)" stroke-width="6"/><path d="M${r1(cx - r * 0.6)} ${r1(cy - r * 0.2)}A${r1(r * 0.65)} ${r1(r * 0.65)} 0 0 1 ${r1(cx - r * 0.15)} ${r1(cy - r * 0.62)}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/></g>`;
const spark = (x, y, r, c, cls = 'tw') => `<path class="${cls}" fill="${c}" d="M${x} ${y - r}Q${r1(x + r * 0.2)} ${r1(y - r * 0.2)} ${x + r} ${y}Q${r1(x + r * 0.2)} ${r1(y + r * 0.2)} ${x} ${y + r}Q${r1(x - r * 0.2)} ${r1(y + r * 0.2)} ${x - r} ${y}Q${r1(x - r * 0.2)} ${r1(y - r * 0.2)} ${x} ${y - r}Z"/>`;
const frameOnWall = (x, y, w, h, inner = '') => `<g filter="url(#soft)"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="url(#gold)"/><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" fill="#fffdf7"/>${inner}</g>`;
const diploma = (x, y, w, h) => frameOnWall(x, y, w, h, `<rect x="${x + 9}" y="${y + 9}" width="${w - 18}" height="${h - 18}" fill="none" stroke="#d9c6a0" stroke-width="1"/>` +
  `<path d="M${r1(x + w * 0.3)} ${y + 15}h${r1(w * 0.4)}M${x + 13} ${y + 23}h${w - 26}M${x + 15} ${y + 29}h${w - 30}" stroke="#9aa6b8" stroke-width="1.5" stroke-linecap="round"/>` + seal(r1(x + w / 2), y + h - 15, 6, true));
const clock = (cx, cy, r) => `<g filter="url(#soft)"><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#gold)"/><circle cx="${cx}" cy="${cy}" r="${r - 4}" fill="#fffdf7"/>` +
  Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; const r0 = r - (i % 3 ? 7 : 9); return `M${r1(cx + Math.sin(a) * r0)} ${r1(cy - Math.cos(a) * r0)}L${r1(cx + Math.sin(a) * (r - 6))} ${r1(cy - Math.cos(a) * (r - 6))}`; }).reduce((a, d) => a + d, `<path stroke="#1f3b63" stroke-width="1.6" stroke-linecap="round" d="`) + `"/>` +
  `<path d="M${cx} ${cy}V${r1(cy - r * 0.55)}M${cx} ${cy}L${r1(cx + r * 0.42)} ${r1(cy + r * 0.12)}" stroke="#1f3b63" stroke-width="2.4" stroke-linecap="round"/><path d="M${cx} ${cy}L${r1(cx - r * 0.3)} ${r1(cy + r * 0.55)}" stroke="#ce1126" stroke-width="1.2"/><circle cx="${cx}" cy="${cy}" r="2.4" fill="#a87b2a"/></g>`;
const flag = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0v-44" stroke="#8a6a3e" stroke-width="2.4" stroke-linecap="round"/><circle cx="0" cy="-45" r="2" fill="url(#gold)"/>` +
  `<path fill="#002d62" d="M1-42h12v8H1zM15-32h12v8H15z"/><path fill="#ce1126" d="M15-42h12v8H15zM1-32h12v8H1z"/><path fill="#fff" d="M13-42h2v18h-2zM1-34h26v2H1z"/></g>`;
const palm = (x, yb, h, lean, c = '#2f6b4f', trunk = '#8a6a3e') => {
  const tx = x + lean, ty = yb - h;
  const fr = [[-30, 2], [-22, 12], [-6, 16], [12, 15], [24, 8], [30, -2], [2, -10], [-14, -8]].map(([dx, dy]) => `<path d="M${tx} ${ty}q${dx / 2} ${dy - 10} ${dx} ${dy}" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('');
  return `<path d="M${x} ${yb}q${lean / 2} ${-h / 2} ${lean} ${-h}" stroke="${trunk}" stroke-width="4.5" fill="none" stroke-linecap="round"/>${fr}<circle cx="${tx}" cy="${ty + 2}" r="3" fill="#6e5230"/>`;
};

// ---------- the scenes ----------
const S = {};

// Page not found: the file is searched for, calmly, under the lamp
S['404'] = () => frame(officeWall() + diploma(316, 62, 46, 58) + clock(130, 92, 20)) + desk() +
  lamp(96, 244) +
  doc(176, 104, 94, 136, { rot: -9, header: true, lines: 8 }) +
  `<g transform="rotate(5 238 172)" filter="url(#soft)"><path d="M196 104h80l14 14v124H196z" fill="url(#paper)" stroke="#dccdae"/><path d="M276 104v14h14z" fill="#e8dcc0"/>` +
  lines(206, 122, 62, 3) + `<rect x="206" y="152" width="72" height="54" rx="4" fill="none" stroke="#b9a98a" stroke-width="1.6" stroke-dasharray="4 4"/>` + lines(206, 220, 60, 2) + `</g>` +
  magnifier(262, 170, 30, -40, `<text x="262" y="184" text-anchor="middle" font-family="Georgia,serif" font-size="40" font-weight="700" fill="#1f3b63">?</text>`) +
  `<g filter="url(#soft)">${bookFlat(338, 244, 86, 14, BOOK[0])}${bookFlat(346, 230, 72, 12, BOOK[1])}</g>` +
  `<g filter="url(#soft)"><ellipse cx="382" cy="214" rx="20" ry="6" fill="#a87b2a"/><ellipse cx="382" cy="212" rx="20" ry="6" fill="url(#gold)"/><ellipse cx="382" cy="212" rx="15" ry="4" fill="#fffdf7"/><path d="M370 213l12-2 12 2-12 1z" fill="#ce1126"/><path d="M382 211l12 2" stroke="#1f3b63" stroke-width="2"/></g>` +
  spark(150, 150, 6, '#e9c35a') + spark(312, 146, 4, '#ce1126', 'tw tw2');

// Log in / register: the firm's front door, in Zona Colonial stone
const STONEWALL = `<rect x="40" y="10" width="400" height="250" fill="#ecdcb8"/><path d="${(() => { let d = ''; for (let y = 22; y < 252; y += 20) { d += `M40 ${y}H440`; for (let x = 40 + ((y / 20) % 2) * 22; x < 440; x += 44) d += `M${x} ${y}v20`; } return d; })()}" stroke="#d9c49a" stroke-width="1.2"/>`;
S.acceso = () => frame(STONEWALL +
  `<path d="M160 252V142A80 80 0 0 1 320 142V252Z" fill="#d6bd8a"/><path d="M166 252V142A74 74 0 0 1 314 142V252Z" fill="#e8d4aa"/>` +
  `<path d="M180 252V142A60 60 0 0 1 300 142V252Z" fill="#001a3d"/>` +
  `<path d="M184 142A56 56 0 0 1 296 142Z" fill="url(#glass)" opacity=".85"/><path d="M240 142V88M240 142L206 98M240 142L274 98M240 142L190 120M240 142L290 120" stroke="#d4af37" stroke-width="2"/><path d="M184 142h112" stroke="#d4af37" stroke-width="3"/>` +
  `<rect x="184" y="146" width="54" height="106" fill="url(#navy)"/><rect x="242" y="146" width="54" height="106" fill="url(#navy)"/>` +
  `<g fill="none" stroke="#5a7cab" stroke-width="1.6" opacity=".8"><rect x="192" y="154" width="38" height="40" rx="2"/><rect x="192" y="202" width="38" height="42" rx="2"/><rect x="250" y="154" width="38" height="40" rx="2"/><rect x="250" y="202" width="38" height="42" rx="2"/></g>` +
  `<g fill="none" stroke="#001a3d" stroke-width="1.4" opacity=".7"><rect x="196" y="158" width="30" height="32" rx="1"/><rect x="196" y="206" width="30" height="34" rx="1"/><rect x="254" y="158" width="30" height="32" rx="1"/><rect x="254" y="206" width="30" height="34" rx="1"/></g>` +
  `<circle cx="231" cy="198" r="5" fill="none" stroke="url(#gold)" stroke-width="2.4"/><circle cx="249" cy="198" r="5" fill="none" stroke="url(#gold)" stroke-width="2.4"/><circle cx="231" cy="192" r="2" fill="#e9c35a"/><circle cx="249" cy="192" r="2" fill="#e9c35a"/>` +
  `<path d="M228 62h24l-4 18h-16z" fill="#d6bd8a"/>` +
  // lantern
  `<path d="M152 104v14M152 112H134v6" stroke="#1f2a3a" stroke-width="3" fill="none" stroke-linejoin="round"/><g filter="url(#soft)"><circle cx="134" cy="132" r="22" fill="url(#glow)" class="lit"/><path d="M126 118h16l-3 4h-10z" fill="#1f2a3a"/><path d="M127 122h14l-2 22h-10z" fill="#ffe08a" stroke="#1f2a3a" stroke-width="2"/><path d="M134 122v22" stroke="#1f2a3a" stroke-width="1.2"/><path d="M128 144h12l-2 4h-8z" fill="#1f2a3a"/></g>` +
  // brass plaque with the scales
  `<g filter="url(#soft)"><rect x="330" y="150" width="46" height="34" rx="3" fill="url(#gold)"/><rect x="333" y="153" width="40" height="28" rx="2" fill="none" stroke="#a87b2a" stroke-width="1"/>` +
  `<path d="M353 158v16M345 162h16M341 170l4-8 4 8zM357 170l4-8 4 8zM348 176h10" stroke="#7a5a1e" stroke-width="1.4" fill="none" stroke-linejoin="round"/></g>` +
  plant(112, 243, 0.9) + plant(372, 243, 0.75)) +
  stoneSlab() +
  // password chip and key, floating over the frame
  `<g filter="url(#lift)"><rect x="34" y="54" width="96" height="30" rx="15" fill="#fffdf7"/><g fill="#1f3b63"><circle cx="52" cy="69" r="3.6"/><circle cx="64" cy="69" r="3.6"/><circle cx="76" cy="69" r="3.6"/><circle cx="88" cy="69" r="3.6"/></g><circle cx="112" cy="69" r="9" fill="url(#wax)"/><path d="M107.5 69l3 3 6-6" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>` +
  `<g transform="rotate(-36 406 96)" filter="url(#soft)"><circle cx="406" cy="76" r="13" fill="none" stroke="url(#gold)" stroke-width="7"/><path d="M406 89v42M406 118h10M406 128h8" stroke="#d4af37" stroke-width="7" stroke-linecap="square"/><path d="M398 66c-8-6-10-14-6-22" stroke="#ce1126" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="392" cy="43" r="3.5" fill="#ce1126"/></g>` +
  spark(392, 160, 5, '#e9c35a') + spark(70, 110, 4, '#ce1126', 'tw tw2');

// Contact: a sealed letter, a phone on its stand, the clock that never stops
S.contacto = () => frame(officeWall() + clock(346, 88, 24) + diploma(112, 66, 42, 52)) + desk() +
  lamp(92, 244, 0.9) +
  `<g transform="rotate(-5 196 196)" filter="url(#lift)"><path d="M150 132h74l12 12v62h-86z" fill="url(#paper)" stroke="#dccdae"/>${lines(160, 146, 56, 3)}` +
  `<rect x="136" y="160" width="124" height="80" rx="3" fill="#f6ecd4" stroke="#d8c59c"/><path d="M136 163l62 40 62-40" fill="#efe1c0" stroke="#d8c59c"/><path d="M136 238l46-32M260 238l-46-32" stroke="#e0cfa8" stroke-width="1.4"/>${seal(198, 203, 13)}</g>` +
  pen(160, 252, -6, 96) +
  // phone on a wooden stand
  `<g filter="url(#lift)"><path d="M270 240l10-24h46l10 24z" fill="url(#wood)"/><rect x="278" y="110" width="58" height="118" rx="10" fill="#1f2a3a"/><rect x="282" y="118" width="50" height="102" rx="5" fill="#f7f9fb"/>` +
  `<rect x="282" y="118" width="50" height="14" rx="5" fill="#1f3b63"/><circle cx="291" cy="125" r="3.2" fill="#e9c35a"/><path d="M298 125h18" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>` +
  `<rect x="287" y="140" width="32" height="14" rx="6" fill="#e6f5f7"/><path d="M292 147h20" stroke="#74bdd6" stroke-width="2.2" stroke-linecap="round"/>` +
  `<rect x="295" y="160" width="32" height="20" rx="6" fill="#1f3b63"/><path d="M300 166h20M300 173h14" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".9"/>` +
  `<rect x="287" y="186" width="26" height="14" rx="6" fill="#e6f5f7"/><g fill="#74bdd6"><circle cx="294" cy="193" r="1.8"/><circle cx="300" cy="193" r="1.8"/><circle cx="306" cy="193" r="1.8"/></g><rect x="300" y="212" width="14" height="3" rx="1.5" fill="#c7cfdb"/></g>` +
  cup(392, 246) +
  `<g filter="url(#lift)"><path d="M224 84h52a12 12 0 0 1 12 12v14a12 12 0 0 1-12 12h-32l-12 10v-10h-8a12 12 0 0 1-12-12V96a12 12 0 0 1 12-12z" fill="url(#navy)"/><g fill="#fff"><circle cx="236" cy="103" r="3.4"/><circle cx="249" cy="103" r="3.4"/><circle cx="262" cy="103" r="3.4"/></g><circle cx="274" cy="103" r="3.4" fill="#e9c35a"/></g>` +
  spark(392, 150, 5, '#e9c35a') + spark(212, 70, 4, '#ce1126', 'tw tw2');

// Distance: from a city abroad to Santo Domingo, signed on the phone
const towers = (list, c, yb) => list.map(([x, top, w]) => `<rect x="${x}" y="${top}" width="${w}" height="${yb - top}" fill="${c}"/>`).join('');
const windows = (x, top, w, yb, c = '#fff', o = 0.35) => { let d = ''; for (let y = top + 6; y < yb - 4; y += 8) d += `M${x + 3} ${y}h${w - 6}`; return `<path d="${d}" stroke="${c}" stroke-width="1.6" opacity="${o}"/>`; };
S.distancia = () => frame(skyWall() + sun(370, 58, 14) + cloud(130, 60, 0.9) + cloud(300, 44, 0.7, 0.8) +
  towers([[66, 150, 20], [88, 126, 18], [108, 160, 24], [134, 140, 16]], '#b7c8da', 212) + windows(88, 126, 18, 212) + windows(66, 150, 20, 212) +
  towers([[316, 150, 18], [340, 160, 16], [390, 138, 20], [412, 158, 18]], '#8aa3bd', 212) + windows(390, 138, 20, 212) + windows(316, 150, 18, 212) +
  // the tower of the firm's office
  `<path d="M360 212V96l6-8 6 8v116z" fill="#5f7fa3"/><path d="M360 212V96l6-8v124z" fill="#7d9bbd"/><path d="M366 80v8" stroke="#5f7fa3" stroke-width="2"/>${windows(360, 98, 12, 212, '#dbeaf3', 0.5)}<rect x="362" y="114" width="8" height="4" fill="#ffd98a"/>` +
  palm(330, 214, 46, 6, '#3f6a55', '#7a6040') + palm(430, 214, 38, -6, '#3f6a55', '#7a6040') +
  `<path d="M40 208c40-5 80-5 120 0s80 5 120 0 80-5 120 0 40 3 40 3v50H40z" fill="url(#sea)"/><path d="M76 226c8-3 14-3 22 0M150 236c8-3 14-3 22 0M320 230c8-3 14-3 22 0M392 238c8-3 14-3 22 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>` +
  `<path class="dash" d="M112 118C150 40 300 30 366 74" stroke="#ce1126" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-dasharray="2 11"/>` +
  `<g transform="translate(226 48) rotate(8)"><path d="M-16 0L16-9 6 11 0 3z" fill="#fff" stroke="#1f3b63" stroke-width="2" stroke-linejoin="round"/><path d="M0 3L16-9" stroke="#1f3b63" stroke-width="1.6"/></g>`) +
  stoneSlab() +
  `<g filter="url(#lift)"><rect x="196" y="96" width="88" height="160" rx="14" fill="#1f2a3a"/><rect x="202" y="106" width="76" height="140" rx="8" fill="#f7f9fb"/><rect x="226" y="99" width="28" height="3" rx="1.5" fill="#3a4658"/>` +
  `<rect x="202" y="106" width="76" height="20" rx="8" fill="#1f3b63"/><path d="M212 116h30" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="266" cy="116" r="4" fill="#e9c35a"/></g>` +
  doc(210, 132, 60, 82, { header: true, sig: true, lines: 3 }) + seal(258, 202, 10) +
  `<rect x="212" y="222" width="56" height="16" rx="8" fill="#2f6b4f"/><path d="M234 230l4 4 8-8" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
  spark(176, 80, 5, '#e9c35a') + spark(318, 108, 4, '#ce1126', 'tw tw2');

// Glossary: law books between brass bookends, the dictionary open on its stand
S.glosario = () => frame(officeWall() + diploma(330, 60, 44, 56)) + desk() +
  `<g filter="url(#soft)"><path d="M62 244V196h6v42h12v6z" fill="url(#gold)"/>${bookUp(70, 244, 16, 86, BOOK[0])}${bookUp(87, 244, 19, 94, BOOK[1])}${bookUp(107, 244, 15, 78, BOOK[2])}${bookUp(123, 244, 18, 90, BOOK[3])}${bookUp(142, 244, 15, 82, BOOK[4], 8)}</g>` +
  // the dictionary on a wooden stand
  `<g filter="url(#lift)"><path d="M196 244l16-30h104l16 30z" fill="url(#wood)"/>` +
  `<path d="M264 214C244 206 214 204 186 210V130C214 124 244 126 264 134Z" fill="#8a1f2b"/><path d="M264 214C284 206 314 204 342 210V130C314 124 284 126 264 134Z" fill="#8a1f2b"/>` +
  `<path d="M264 208C246 200 220 198 194 203V128C220 122 246 124 264 132Z" fill="url(#paper)"/><path d="M264 208C282 200 308 198 334 203V128C308 122 282 124 264 132Z" fill="#fbf5e6"/>` +
  `<path d="M264 132V208" stroke="#d9c9a6" stroke-width="2"/></g>` +
  `<text x="214" y="166" font-family="Georgia,serif" font-size="30" font-weight="700" fill="#1f3b63">A</text>` +
  `<path d="M238 146h18M238 154h18M238 162h16M204 176h52M204 184h50M204 192h40" stroke="#c4b594" stroke-width="2" stroke-linecap="round"/>` +
  `<path d="M274 140h48M274 148h44M274 156h48M274 168h48M274 176h40M274 188h46" stroke="#c4b594" stroke-width="2" stroke-linecap="round"/><path d="M274 168h18" stroke="#ce1126" stroke-width="2.4" stroke-linecap="round"/>` +
  `<path d="M296 200v26l5-5 5 5v-26" fill="#ce1126"/>` +
  // inkwell and pen
  `<g filter="url(#soft)"><path d="M362 244c-10 0-12-6-12-12 0-8 6-12 12-14h16c6 2 12 6 12 14 0 6-2 12-12 12z" fill="url(#navy)"/><rect x="361" y="210" width="18" height="9" rx="2" fill="url(#goldH)"/><path d="M356 226c4-4 8-4 10-1" stroke="#fff" stroke-width="2" opacity=".3" fill="none"/></g>` +
  pen(404, 140, 108, 84) +
  `<g filter="url(#lift)"><rect x="96" y="72" width="30" height="30" rx="6" fill="url(#gold)" transform="rotate(-8 111 87)"/><text x="111" y="95" text-anchor="middle" font-family="Georgia,serif" font-size="20" font-weight="700" fill="#5a3a10" transform="rotate(-8 111 87)">Ñ</text></g>` +
  `<g filter="url(#lift)"><rect x="350" y="128" width="26" height="26" rx="5" fill="#fffdf7" transform="rotate(8 363 141)"/><text x="363" y="148" text-anchor="middle" font-family="Georgia,serif" font-size="17" font-weight="700" fill="#ce1126" transform="rotate(8 363 141)">Z</text></g>` +
  spark(178, 104, 5, '#e9c35a') + spark(300, 96, 4, '#ce1126', 'tw tw2');

// Guides: the step-by-step route drawn in an open book, a compass beside it
S.guias = () => frame(officeWall() + clock(108, 84, 18) + frameOnWall(328, 58, 60, 44, `<rect x="332" y="62" width="52" height="36" fill="url(#sky)"/><path d="M332 90c10-6 18-6 26-2s18 4 26-2v12h-52z" fill="url(#sea)"/>${palm(348, 92, 18, 3, '#2f6b4f')}`)) + desk() +
  `<g filter="url(#lift)"><path d="M240 238C210 228 160 226 116 232V126C160 120 210 122 240 132Z" fill="#1f3b63"/><path d="M240 238C270 228 320 226 364 232V126C320 120 270 122 240 132Z" fill="#1f3b63"/>` +
  `<path d="M240 232C212 222 166 220 124 225V122C166 116 212 118 240 128Z" fill="url(#paper)"/><path d="M240 232C268 222 314 220 356 225V122C314 116 268 118 240 128Z" fill="#fbf5e6"/>` +
  `<path d="M240 128V232" stroke="#d9c9a6" stroke-width="2"/><path d="M124 122C166 116 212 118 240 128" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/></g>` +
  `<path d="M140 144h46M140 152h38M268 140h40M268 148h50" stroke="#c4b594" stroke-width="2" stroke-linecap="round"/>` +
  // a little colonial church and a palm sketched on the pages
  `<g stroke="#1f3b63" stroke-width="1.6" fill="none" opacity=".55" stroke-linejoin="round"><path d="M300 210v-26h30v26M296 184h38l-19-12zM315 172v-10M311 166h8M310 210v-10a5 5 0 0 1 10 0v10"/></g>` +
  `<g opacity=".55">${palm(196, 222, 28, 4, '#2f6b4f', '#7a6040')}</g>` +
  `<path class="dash" d="M150 200C186 196 186 160 222 170S254 200 278 182 300 150 334 146" stroke="#ce1126" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-dasharray="2 8"/>` +
  `<g font-family="Georgia,serif" font-size="11" font-weight="700" text-anchor="middle" fill="#fff"><circle cx="150" cy="200" r="9" fill="url(#gold)"/><text x="150" y="204" fill="#5a3a10">1</text><circle cx="232" cy="172" r="9" fill="url(#navy)"/><text x="232" y="176">2</text>` +
  `<path d="M334 128c-8 0-13 6-13 12 0 9 13 16 13 16s13-7 13-16c0-6-5-12-13-12z" fill="url(#wax)"/><text x="334" y="145">3</text></g>` +
  `<path d="M232 232v20l5-5 5 5v-20" fill="#ce1126"/>` +
  // compass and books
  `<g filter="url(#soft)"><ellipse cx="82" cy="240" rx="24" ry="8" fill="#a87b2a"/><ellipse cx="82" cy="237" rx="24" ry="8" fill="url(#gold)"/><ellipse cx="82" cy="237" rx="18" ry="5.5" fill="#fffdf7"/><path d="M70 238l12-3 12 3-12 2z" fill="#ce1126"/><path d="M82 235l12 3" stroke="#1f3b63" stroke-width="2"/></g>` +
  `<g filter="url(#soft)">${bookFlat(372, 244, 64, 12, BOOK[2])}${bookFlat(378, 232, 54, 11, BOOK[0])}</g>` + pen(380, 214, -4, 64) +
  spark(110, 140, 5, '#e9c35a') + spark(372, 168, 4, '#ce1126', 'tw tw2');

// Tools: checklist, calculator and scales: the firm's own instruments
S.herramientas = () => frame(officeWall() + diploma(338, 58, 44, 56) + clock(118, 86, 18)) + desk() +
  scales(100, 244, 0.5) +
  `<g transform="rotate(-3 212 166)" filter="url(#lift)"><rect x="160" y="88" width="104" height="156" rx="8" fill="url(#wood)"/><rect x="168" y="100" width="88" height="138" rx="2" fill="url(#paper)"/>` +
  `<rect x="194" y="82" width="36" height="16" rx="4" fill="url(#gold)"/><circle cx="212" cy="88" r="3" fill="#a87b2a"/>` +
  [118, 146, 174, 202].map((y, i) => `<rect x="176" y="${y}" width="14" height="14" rx="3" fill="#fff" stroke="#1f3b63" stroke-width="1.6"/>` + (i < 3 ? `<path d="M179 ${y + 7}l3.5 3.5 7-8" stroke="#2f6b4f" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : '') + `<path d="M198 ${y + 5}h${i % 2 ? 40 : 48}M198 ${y + 11}h${i % 2 ? 30 : 36}" stroke="#c4b594" stroke-width="2" stroke-linecap="round"/>`).join('') +
  `<path d="M176 230h30" stroke="#cbbd9f" stroke-width="1.4"/>${squiggle(178, 228, 1)}</g>` +
  `<g transform="rotate(4 322 186)" filter="url(#lift)"><rect x="284" y="126" width="76" height="118" rx="10" fill="url(#navy)"/><rect x="292" y="134" width="60" height="24" rx="4" fill="#cfe9e2"/><path d="M320 150h26" stroke="#1f3b63" stroke-width="3" stroke-linecap="round" opacity=".7"/>` +
  [0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => `<rect x="${293 + c * 20}" y="${166 + r * 18}" width="16" height="13" rx="3" fill="${r === 3 && c === 2 ? '#ce1126' : c === 2 ? '#e9c35a' : '#f3ead6'}"/>`).join('')).join('') + `</g>` +
  `<g filter="url(#soft)"><path d="M380 244l-3-40h30l-3 40z" fill="url(#wood)"/><rect x="376" y="202" width="32" height="5" rx="2" fill="url(#goldH)"/></g>` +
  `<path d="M390 204l-8-38" stroke="#e9c35a" stroke-width="5" stroke-linecap="round"/><path d="M382 166l-1.5-6" stroke="#5a3a10" stroke-width="2" stroke-linecap="round"/>` + pen(412, 140, 98, 66) +
  spark(146, 118, 5, '#e9c35a') + spark(276, 98, 4, '#ce1126', 'tw tw2');

// Achievement: the certificate on its easel, closed with the seal and its ribbons
S.logro = () => frame(officeWall() + `<circle cx="240" cy="140" r="120" fill="url(#glow)" opacity=".7"/>`) + desk() +
  `<path d="M196 244l26-160M284 244l-26-160M240 84v160" stroke="url(#wood)" stroke-width="7" stroke-linecap="round"/><path d="M186 224h108" stroke="#5e2f1a" stroke-width="6" stroke-linecap="round"/>` +
  `<g filter="url(#lift)"><rect x="160" y="70" width="160" height="150" rx="3" fill="url(#paper)"/><rect x="167" y="77" width="146" height="136" fill="none" stroke="#d4af37" stroke-width="2"/><rect x="171" y="81" width="138" height="128" fill="none" stroke="#d4af37" stroke-width="1"/>` +
  `<g fill="url(#leaf)" opacity=".9"><path d="M224 98c-6-2-10-8-10-14 6 2 10 8 10 14zM226 92c-6-4-8-10-6-16 5 4 7 10 6 16zM256 98c6-2 10-8 10-14-6 2-10 8-10 14zM254 92c6-4 8-10 6-16-5 4-7 10-6 16z"/></g><circle cx="240" cy="92" r="5" fill="url(#gold)"/>` +
  `<rect x="200" y="108" width="80" height="7" rx="3.5" fill="#1f3b63"/><path d="M188 128h104M196 138h88M188 152h104M200 162h80" stroke="#c4b594" stroke-width="2" stroke-linecap="round"/>` +
  `<path d="M184 192h50" stroke="#cbbd9f" stroke-width="1.4"/>${squiggle(188, 188, 1.2)}</g>` +
  seal(286, 190, 20, true) +
  plant(96, 244, 1) + cup(384, 246) +
  spark(144, 92, 6, '#e9c35a') + spark(338, 86, 5, '#e9c35a', 'tw tw2') + spark(126, 160, 3.5, '#ce1126', 'tw tw2') + spark(356, 150, 3.5, '#1f3b63');

// Places: the island on an old chart, Santo Domingo marked in red
S.lugares = () => frame(`<rect x="40" y="10" width="400" height="250" fill="#cfe9ee"/><rect x="40" y="10" width="400" height="250" fill="url(#pin)" opacity=".25"/>` +
  `<path d="M40 70H440M40 130H440M40 190H440M120 10V260M200 10V260M280 10V260M360 10V260" stroke="#fff" stroke-width="1" opacity=".6"/>` +
  `<path d="M70 236c6-3 10-3 16 0M150 248c6-3 10-3 16 0M330 246c6-3 10-3 16 0M392 120c6-3 10-3 16 0M120 96c6-3 10-3 16 0M300 98c6-3 10-3 16 0" stroke="#5fa9c2" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>` +
  `<g transform="translate(240 168) scale(.8) translate(-240 -196)">` +
  `<path d="${HAITI}" fill="#efe3c6" stroke="#c9b48a" stroke-width="1.6"/><path d="${DR}" fill="#a9cfa4" stroke="#5f8f6a" stroke-width="1.6"/>` +
  `<path d="M220.7 127.2L217.6 247.3" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 4"/>` +
  `<path d="M236 176l6-8 6 8M250 170l6-9 6 9M264 176l5-7 5 7M286 168l5-7 5 7" stroke="#5f8f6a" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` +
  [[262, 146], [292, 136], [404, 210], [372, 224], [246, 200]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="url(#gold)" stroke="#7a5a1e" stroke-width="1.2"/>`).join('') +
  `<path class="dash" d="M130 82C190 56 280 70 332 186" stroke="#ce1126" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="2 10"/>` +
  `<ellipse cx="332" cy="222" rx="10" ry="3" fill="#1a0f08" opacity=".25"/><path d="M332 182c-11 0-19 8-19 18 0 13 19 22 19 22s19-9 19-22c0-10-8-18-19-18z" fill="url(#wax)"/><circle cx="332" cy="200" r="7" fill="#fff"/><circle cx="332" cy="200" r="3" fill="#ce1126"/>` +
  `</g>` +
  `<g transform="translate(138 74) rotate(-10)"><path d="M-16 0L16-9 6 11 0 3z" fill="#fff" stroke="#1f3b63" stroke-width="2" stroke-linejoin="round"/></g>` +
  // compass rose
  `<g transform="translate(380 82)" filter="url(#soft)"><circle r="24" fill="#fffdf7" opacity=".9"/><circle r="24" fill="none" stroke="url(#gold)" stroke-width="3"/><circle r="17" fill="none" stroke="#d4af37" stroke-width="1"/>` +
  `<path d="M0-20L4-4 20 0 4 4 0 20-4 4-20 0-4-4z" fill="#1f3b63"/><path d="M0-20L4-4H-4z" fill="#ce1126"/><path d="M14-14L3-3M-14 14L-3 3M14 14L3 3M-14-14L-3-3" stroke="#d4af37" stroke-width="1.6"/><circle r="2.6" fill="url(#gold)"/></g>`) +
  desk() + pen(120, 250, -3, 80) +
  spark(170, 104, 4, '#e9c35a');

// About: the firm in Santo Domingo, its tower over the colonial street
const house = (x, w, h, c, trim, door = '#1f3b63', balcony = false) => {
  const top = 236 - h;
  return `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${c}"/><rect x="${x - 3}" y="${top - 6}" width="${w + 6}" height="7" fill="${trim}"/><rect x="${x}" y="${top + 1}" width="${w}" height="3" fill="#000" opacity=".08"/>` +
    `<path d="M${x + w / 2 - 11} 236v-28a11 11 0 0 1 22 0v28z" fill="${door}"/><path d="M${x + w / 2} 236v-38" stroke="#000" stroke-width="1" opacity=".25"/>` +
    `<rect x="${x + 7}" y="${top + 14}" width="12" height="20" rx="1.5" fill="#fffdf7" stroke="${trim}" stroke-width="2"/><rect x="${x + w - 19}" y="${top + 14}" width="12" height="20" rx="1.5" fill="#fffdf7" stroke="${trim}" stroke-width="2"/>` +
    `<path d="M${x + 13} ${top + 14}v20M${x + w - 13} ${top + 14}v20" stroke="${trim}" stroke-width="1.2"/>` +
    (balcony ? `<path d="M${x + 3} ${top + 36}h${w - 6}M${x + 3} ${top + 44}h${w - 6}" stroke="#3a2a1a" stroke-width="1.6"/><path d="${Array.from({ length: Math.floor((w - 6) / 6) + 1 }, (_, i) => `M${x + 3 + i * 6} ${top + 36}v8`).join('')}" stroke="#3a2a1a" stroke-width="1.1"/>` : '');
};
S.nosotros = () => frame(skyWall() + sun(388, 62, 14) + cloud(120, 58, 0.9) + cloud(190, 92, 0.6, 0.8) +
  towers([[236, 128, 22], [330, 120, 20], [358, 150, 26], [392, 136, 18]], '#b7c8da', 236) + windows(330, 120, 20, 236) + windows(236, 128, 22, 236) +
  // the tower where the firm has its office, one window lit
  `<path d="M268 236V70h52v166z" fill="#6f8fb3"/><path d="M268 236V70h22v166z" fill="#86a6c8"/><path d="M268 70l26-14 26 14z" fill="#5f7fa3"/><path d="M294 56V40" stroke="#5f7fa3" stroke-width="2.4"/><circle cx="294" cy="39" r="2.2" fill="#ce1126"/>` +
  `${windows(268, 74, 52, 236, '#e7f2f8', 0.55)}<path d="M281 70v166M294 70v166M307 70v166" stroke="#4f6f93" stroke-width="1" opacity=".6"/>` +
  `<rect x="295" y="98" width="11" height="6" fill="#ffd98a"/><circle cx="300" cy="101" r="10" fill="url(#glow)" class="lit"/>` +
  house(62, 62, 92, '#f2b8a0', '#fff3e2', '#1f3b63', true) + house(124, 70, 112, '#f6e3b6', '#fffdf7', '#7a1f2b', true) + house(194, 58, 86, '#bfe0ea', '#fffdf7', '#1f3b63') +
  flag(159, 118, 0.8) +
  `<g fill="#ce1126"><circle cx="76" cy="182" r="3"/><circle cx="82" cy="178" r="3.4"/><circle cx="88" cy="183" r="2.6"/><circle cx="138" cy="160" r="3"/><circle cx="144" cy="156" r="3.4"/><circle cx="150" cy="161" r="2.6"/></g><g fill="#2f6b4f"><circle cx="72" cy="186" r="2.4"/><circle cx="92" cy="186" r="2.4"/><circle cx="134" cy="164" r="2.4"/></g>` +
  // brass plaque by the door
  `<rect x="234" y="206" width="12" height="16" rx="1.5" fill="url(#gold)"/><path d="M240 210v8M236 212h8" stroke="#7a5a1e" stroke-width="1.2"/>` +
  palm(350, 238, 70, 8, '#2f6b4f') + palm(410, 238, 56, -6, '#3f7a5a') +
  `<path d="M384 238v-64" stroke="#1f2a3a" stroke-width="3"/><path d="M378 176h12l-2-12h-8z" fill="#ffe08a" stroke="#1f2a3a" stroke-width="2"/><path d="M376 164h16" stroke="#1f2a3a" stroke-width="3" stroke-linecap="round"/>`) +
  stoneSlab() + spark(110, 110, 5, '#e9c35a') + spark(228, 100, 4, '#ce1126', 'tw tw2');

// Templates: the model contract being filled in with a fountain pen, the seal stamp ready
S.plantillas = () => frame(officeWall() + diploma(98, 64, 44, 56) + clock(370, 84, 20)) + desk() +
  doc(140, 100, 100, 138, { rot: -11, header: true }) + doc(242, 100, 100, 138, { rot: 10, header: true }) +
  `<g filter="url(#lift)"><path d="M182 84h104l14 14v146H182z" fill="url(#paper)" stroke="#dccdae"/><path d="M286 84v14h14z" fill="#e8dcc0"/>` +
  `<rect x="194" y="96" width="56" height="7" rx="3.5" fill="#1f3b63"/><path d="M194 116h72M194 124h62" stroke="#cbbd9f" stroke-width="2" stroke-linecap="round"/>` +
  `<rect x="194" y="134" width="94" height="14" rx="3" fill="#fff" stroke="#c4b594" stroke-width="1.2"/><path d="M199 141h40" stroke="#1f3b63" stroke-width="2" stroke-linecap="round"/>` +
  `<rect x="194" y="154" width="94" height="14" rx="3" fill="#fbecc0" stroke="#e9c35a" stroke-width="1.6"/><path d="M199 161h28" stroke="#1f3b63" stroke-width="2" stroke-linecap="round"/>` +
  [176, 190, 204].map((y, i) => `<rect x="194" y="${y}" width="10" height="10" rx="2" fill="#fff" stroke="#1f3b63" stroke-width="1.4"/>` + (i < 2 ? `<path d="M196 ${y + 5}l2.6 2.6 5-6" stroke="#2f6b4f" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : '') + `<path d="M210 ${y + 5}h${i === 1 ? 34 : 44}" stroke="#cbbd9f" stroke-width="2" stroke-linecap="round"/>`).join('') +
  `<path d="M194 232h46" stroke="#cbbd9f" stroke-width="1.4"/>${squiggle(196, 228, 1.1)}</g>` + seal(276, 222, 14) +
  pen(318, 96, 128, 100) +
  // manila folders and the seal stamp
  `<g filter="url(#soft)"><rect x="62" y="226" width="86" height="18" rx="2" fill="#d9b874"/><rect x="66" y="218" width="80" height="10" rx="2" fill="#e8cc8e"/><rect x="72" y="214" width="20" height="6" rx="1.5" fill="#ce1126"/></g>` +
  `<g filter="url(#soft)"><ellipse cx="108" cy="216" rx="16" ry="4" fill="#7d0718"/><rect x="94" y="204" width="28" height="12" rx="2" fill="url(#goldH)"/><path d="M102 204c0-10-6-12-6-22a12 12 0 0 1 24 0c0 10-6 12-6 22z" fill="url(#wood)"/><circle cx="108" cy="176" r="6" fill="#8a4f2e"/></g>` +
  `<g filter="url(#soft)"><path d="M374 244c-10 0-12-6-12-12 0-8 6-12 12-14h16c6 2 12 6 12 14 0 6-2 12-12 12z" fill="url(#navy)"/><rect x="373" y="210" width="18" height="9" rx="2" fill="url(#goldH)"/></g>` +
  spark(150, 150, 4, '#ce1126', 'tw tw2') + spark(330, 150, 5, '#e9c35a');

// Digital Office: the client's case on the laptop, under the banker's lamp, the city through the window
S.portal = () => frame(officeWall() +
  `<g filter="url(#soft)" transform="translate(336 100) scale(.82) translate(-318 -92)"><rect x="318" y="92" width="88" height="88" rx="2" fill="url(#wood)"/><rect x="324" y="98" width="76" height="76" fill="url(#sky)"/>` +
  `${towers([[328, 140, 10], [342, 126, 12], [356, 146, 10], [370, 120, 10], [384, 138, 12]], '#9fb4cb', 174)}<path d="M324 166c14-3 26-3 38 0s26 3 38 0v8h-76z" fill="url(#sea)"/>` +
  `<path d="M362 98v76M324 136h76" stroke="#6e3822" stroke-width="3"/><rect x="314" y="176" width="96" height="6" rx="2" fill="url(#woodTop)"/></g>`) + desk() +
  lamp(90, 244, 0.9) +
  `<g transform="translate(-6 0)"><g filter="url(#lift)"><rect x="150" y="96" width="180" height="118" rx="9" fill="#1f2a3a"/><rect x="157" y="103" width="166" height="104" rx="3" fill="#f7f9fb"/>` +
  `<rect x="157" y="103" width="36" height="104" fill="#1f3b63"/><circle cx="175" cy="117" r="6" fill="url(#gold)"/><path d="M166 134h18M166 144h14M166 154h18M166 164h12" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".6"/><path d="M166 134h18" stroke="#e9c35a" stroke-width="2.2" stroke-linecap="round"/>` +
  `<path d="M202 114h52" stroke="#1f3b63" stroke-width="4" stroke-linecap="round"/><path d="M202 123h34" stroke="#b8c3d2" stroke-width="2.2" stroke-linecap="round"/>` +
  `<rect x="200" y="132" width="114" height="30" rx="5" fill="#fff" stroke="#e1e6ee"/>` +
  `<path d="M212 147H298" stroke="#e1e6ee" stroke-width="3" stroke-linecap="round"/><path d="M212 147H270" stroke="#2f6b4f" stroke-width="3" stroke-linecap="round"/>` +
  `<circle cx="212" cy="147" r="5" fill="#2f6b4f"/><circle cx="241" cy="147" r="5" fill="#2f6b4f"/><circle cx="270" cy="147" r="5.6" fill="#fff" stroke="#e9c35a" stroke-width="3"/><circle cx="298" cy="147" r="5" fill="#e1e6ee"/>` +
  `<path d="M210 143.5l1.8 1.8 3-3.4M239 143.5l1.8 1.8 3-3.4" stroke="#fff" stroke-width="1.4" fill="none" transform="translate(0 3)"/>` +
  `<rect x="200" y="168" width="114" height="30" rx="5" fill="#fff" stroke="#e1e6ee"/><path d="M208 174h14l4 4v16h-18z" fill="#f3ead6" stroke="#d8c59c"/>` + seal(222, 191, 5) +
  `<path d="M234 178h46M234 186h30" stroke="#b8c3d2" stroke-width="2.2" stroke-linecap="round"/><rect x="288" y="177" width="20" height="12" rx="6" fill="#e6f5f7"/><path d="M293 183l3 3 6-6" stroke="#2f6b4f" stroke-width="1.8" fill="none" stroke-linecap="round"/>` +
  `<path d="M130 214H350l-10 16H140z" fill="#c7cfdb"/><path d="M130 214H350l-2 4H132z" fill="#e6eaf0"/><rect x="222" y="222" width="36" height="4" rx="2" fill="#9aa6b8"/></g></g>` +
  shield(322, 108, 0.42, `<path d="M-18 0l12 12 24-26" stroke="#e9c35a" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`) +
  cup(384, 246) +
  spark(130, 132, 4, '#e9c35a') + spark(312, 70, 4, '#ce1126', 'tw tw2');

// Fees: the scales level: the work on one side, a clear price on the other
S.precios = () => frame(officeWall() + diploma(92, 66, 44, 56) + diploma(344, 66, 44, 56)) + desk() +
  scales(240, 244, 1.08,
    `<g transform="translate(-68 -52)"><path d="M-16 0V-34h24l8 8V0z" fill="url(#paper)" stroke="#dccdae"/><path d="M-12 -26h16M-12 -20h18M-12 -14h12" stroke="#cbbd9f" stroke-width="1.6" stroke-linecap="round"/>${seal(8, -8, 7)}</g>`,
    `<g transform="translate(68 -52)"><g stroke="#a87b2a" stroke-width="1"><ellipse cx="-6" cy="-3" rx="12" ry="3.6" fill="#d4af37"/><rect x="-18" y="-10" width="24" height="7" fill="#e9c35a"/><ellipse cx="-6" cy="-10" rx="12" ry="3.6" fill="#f3d77a"/>` +
    `<rect x="-18" y="-17" width="24" height="7" fill="#e9c35a"/><ellipse cx="-6" cy="-17" rx="12" ry="3.6" fill="#f3d77a"/></g>` +
    `<g transform="rotate(-14 14 -18)"><path d="M2 -28h26l6 8-6 8H2z" fill="url(#wax)"/><circle cx="27" cy="-20" r="2" fill="#fff"/><text x="13" y="-17" text-anchor="middle" font-family="Georgia,serif" font-size="8" font-weight="700" fill="#fff">RD$</text></g></g>`) +
  `<g filter="url(#soft)">${bookFlat(58, 244, 78, 13, BOOK[1])}${bookFlat(64, 231, 66, 12, BOOK[0])}${bookFlat(60, 219, 72, 11, BOOK[2])}</g>` +
  cup(392, 246) + spark(240, 98, 5, '#e9c35a') + spark(150, 140, 4, '#ce1126', 'tw tw2');

// Questions: a question asked, a clear answer given, the book open on the desk
S.preguntas = () => frame(officeWall() + clock(342, 78, 20)) + desk() +
  lamp(96, 244, 0.95) +
  `<g filter="url(#lift)"><path d="M210 244C190 234 160 234 140 238L148 214C170 210 192 212 210 220Z" fill="url(#paper)"/><path d="M210 244C230 234 260 234 280 238L272 214C250 210 228 212 210 220Z" fill="#fbf5e6"/><path d="M210 220v24" stroke="#d9c9a6" stroke-width="1.6"/>` +
  `<path d="M140 238C160 234 190 234 210 244 230 234 260 234 280 238v4C260 238 230 238 210 247 190 238 160 238 140 242z" fill="#7a1f2b"/></g>` +
  `<path d="M160 228l40-6M222 222l40 6" stroke="#c4b594" stroke-width="1.6" stroke-linecap="round"/>` +
  `<g filter="url(#lift)"><path d="M168 74h76a14 14 0 0 1 14 14v34a14 14 0 0 1-14 14h-52l-18 16v-16h-6a14 14 0 0 1-14-14V88a14 14 0 0 1 14-14z" fill="#fffdf7" stroke="#e6d9bd"/>` +
  `<text x="208" y="122" text-anchor="middle" font-family="Georgia,serif" font-size="42" font-weight="700" fill="#1f3b63">?</text></g>` +
  `<g filter="url(#lift)"><path d="M262 120h60a14 14 0 0 1 14 14v28a14 14 0 0 1-14 14h-6v14l-16-14h-38a14 14 0 0 1-14-14v-28a14 14 0 0 1 14-14z" fill="url(#navy)"/>` +
  `<path d="M276 148l10 10 22-24" stroke="#e9c35a" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M262 124h60" stroke="#fff" stroke-width="2" opacity=".15"/></g>` +
  `<g filter="url(#soft)"><path d="M332 244V206h6v32h70v6z" fill="url(#gold)"/>${bookUp(340, 244, 16, 64, BOOK[1])}${bookUp(357, 244, 18, 72, BOOK[0])}${bookUp(376, 244, 14, 60, BOOK[2])}${bookUp(392, 244, 15, 54, BOOK[3], 12)}</g>` +
  spark(146, 96, 5, '#e9c35a') + spark(358, 126, 4, '#ce1126', 'tw tw2');

// Security: the vault door, a shield with the padlock, the key kept safe
S.seguridad = () => frame(officeWall(false) + `<rect x="40" y="180" width="400" height="80" fill="#e6d5b3"/><rect x="40" y="176" width="400" height="5" fill="url(#woodTop)"/>` +
  `<g filter="url(#lift)"><rect x="196" y="50" width="196" height="196" rx="14" fill="#7d8ea6"/><rect x="202" y="56" width="184" height="184" rx="10" fill="#93a3b8"/>` +
  `<circle cx="294" cy="148" r="80" fill="#5a6f8e"/><circle cx="294" cy="148" r="74" fill="url(#navy)"/><circle cx="294" cy="148" r="74" fill="none" stroke="#fff" stroke-width="1.5" opacity=".15"/>` +
  Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `<circle cx="${r1(294 + Math.cos(a) * 64)}" cy="${r1(148 + Math.sin(a) * 64)}" r="4" fill="url(#gold)"/>`; }).join('') +
  `<circle cx="294" cy="148" r="40" fill="none" stroke="#3a5a86" stroke-width="2"/>` +
  `<g stroke="url(#gold)" stroke-width="6" stroke-linecap="round"><path d="M294 148V112M294 148l31 18M294 148l-31 18"/></g><g fill="url(#gold)"><circle cx="294" cy="110" r="6"/><circle cx="327" cy="167" r="6"/><circle cx="261" cy="167" r="6"/></g>` +
  `<circle cx="294" cy="148" r="14" fill="url(#gold)"/><circle cx="294" cy="148" r="8" fill="#1f3b63"/><circle cx="294" cy="148" r="3" fill="#e9c35a"/>` +
  `<rect x="380" y="92" width="12" height="22" rx="3" fill="#5a6f8e"/><rect x="380" y="182" width="12" height="22" rx="3" fill="#5a6f8e"/></g>`) + desk() +
  shield(168, 160, 1.02, padlock(0, -4, 0.95)) +
  doc(72, 182, 52, 62, { rot: -6, lines: 3, seal: 8 }) +
  `<g transform="rotate(-36 410 98)" filter="url(#soft)"><circle cx="410" cy="78" r="12" fill="none" stroke="url(#gold)" stroke-width="6.5"/><path d="M410 90v40M410 117h9M410 126h7" stroke="#d4af37" stroke-width="6.5" stroke-linecap="square"/><path d="M403 69c-8-6-10-14-6-21" stroke="#ce1126" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="397" cy="47" r="3.4" fill="#ce1126"/></g>` +
  spark(112, 100, 5, '#e9c35a') + spark(222, 74, 4, '#ce1126', 'tw tw2');

const outDir = path.join(__dirname, '..', 'public', 'img');
const only = process.argv[2] ? path.resolve(process.argv[2]) : outDir;
for (const [name, draw] of Object.entries(S)) fs.writeFileSync(path.join(only, `ilustracion-${name}.svg`), svg(draw()));
console.log(`Wrote ${Object.keys(S).length} illustrations to ${only}`);
