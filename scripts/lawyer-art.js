// Writes the artwork for the lawyer's office (views/portal/lawyer.ejs):
//   public/img/oficina-diploma.svg   a framed certificate on the wall: a gilt-and-walnut frame, an ivory mat,
//                                    parchment with text-free lines, a gold foil seal with two ribbons.
// Generic on purpose: no words, no institution, no coat of arms or state seal. It is decoration (alt="");
// the lawyer's real credential is the matrícula written next to it.
// Run: node scripts/lawyer-art.js
'use strict';
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'public', 'img');
const W = 300, H = 380;

// Lines of "text" on the parchment: rounded bars, centred, of the given widths.
const line = (y, w, h, fill, o = 1) => `<rect x="${(W - w) / 2}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}" opacity="${o}"/>`;

// The seal: a scalloped foil disc (24 points) with an embossed ring and a plain star; no emblem of any state.
function seal(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 48; i++) {
    const a = (Math.PI * 2 * i) / 48 - Math.PI / 2;
    const rr = i % 2 ? r * 0.88 : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`);
  }
  const star = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * 2 * i) / 10 - Math.PI / 2;
    const rr = i % 2 ? r * 0.17 : r * 0.38;
    star.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`);
  }
  return `<g>
    <path d="M${cx - 12} ${cy + 6} l-12 46 12-7 9 11 8-44z" fill="#9b1b27"/><path d="M${cx + 12} ${cy + 6} l12 46-12-7-9 11-8-44z" fill="#b3121f"/>
    <path d="M${cx - 12} ${cy + 6} l-12 46 4-2.3z" fill="#fff" opacity=".18"/>
    <polygon points="${pts.join(' ')}" fill="url(#foil)" stroke="#8f6a24" stroke-width=".8"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.72}" fill="none" stroke="#8f6a24" stroke-width="1.2" opacity=".75"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.64}" fill="none" stroke="#fff3c4" stroke-width=".8" opacity=".7"/>
    <polygon points="${star.join(' ')}" fill="#b8902f" stroke="#fff3c4" stroke-width=".6" stroke-opacity=".6"/>
    <ellipse cx="${cx - r * 0.3}" cy="${cy - r * 0.35}" rx="${r * 0.35}" ry="${r * 0.18}" fill="#fff" opacity=".35" transform="rotate(-30 ${cx - r * 0.3} ${cy - r * 0.35})"/>
  </g>`;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
  <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a4b2a"/><stop offset=".45" stop-color="#5b3a22"/><stop offset="1" stop-color="#3a2414"/></linearGradient>
  <linearGradient id="gilt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e3a1"/><stop offset=".35" stop-color="#d4af37"/><stop offset=".7" stop-color="#b8902f"/><stop offset="1" stop-color="#8f6a24"/></linearGradient>
  <linearGradient id="mat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf7ec"/><stop offset="1" stop-color="#efe6d0"/></linearGradient>
  <radialGradient id="parch" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#fffaf0"/><stop offset=".7" stop-color="#f8eed6"/><stop offset="1" stop-color="#ead9b2"/></radialGradient>
  <radialGradient id="foil" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#e3c46a"/><stop offset="1" stop-color="#a07a28"/></radialGradient>
  <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>
<!-- frame: walnut moulding with mitred corners and a gilt inner lip -->
<rect x="0" y="0" width="${W}" height="${H}" rx="3" fill="url(#wood)"/>
<path d="M0 0 L22 22 M${W} 0 L${W - 22} 22 M0 ${H} L22 ${H - 22} M${W} ${H} L${W - 22} ${H - 22}" stroke="#2a190d" stroke-width="1.2" opacity=".55"/>
<rect x="1.5" y="1.5" width="${W - 3}" height="${H - 3}" rx="2" fill="none" stroke="#a7744a" stroke-width="1.4" opacity=".55"/>
<rect x="16" y="16" width="${W - 32}" height="${H - 32}" fill="url(#gilt)"/>
<rect x="22" y="22" width="${W - 44}" height="${H - 44}" fill="url(#mat)"/>
<rect x="22" y="22" width="${W - 44}" height="${H - 44}" fill="none" stroke="#2a190d" stroke-width="3" opacity=".18"/>
<!-- the certificate on its mat -->
<rect x="44" y="46" width="${W - 88}" height="${H - 92}" fill="url(#parch)" stroke="#d9c79c" stroke-width="1"/>
<rect x="52" y="54" width="${W - 104}" height="${H - 108}" fill="none" stroke="#b8902f" stroke-width="1.2" opacity=".7"/>
<rect x="56" y="58" width="${W - 112}" height="${H - 116}" fill="none" stroke="#b8902f" stroke-width=".5" opacity=".6"/>
<!-- a small laurel-free ornament on top: three diamonds -->
<path d="M${W / 2} 74 l5 5-5 5-5-5z M${W / 2 - 14} 76.5 l2.5 2.5-2.5 2.5-2.5-2.5z M${W / 2 + 14} 76.5 l2.5 2.5-2.5 2.5-2.5-2.5z" fill="#b8902f"/>
${line(96, 150, 9, '#1f3b73', 0.85)}
${line(114, 104, 5, '#1f3b73', 0.55)}
${line(140, 128, 3, '#5b3a22', 0.4)}
${line(156, 176, 12, '#2b2118', 0.78)}
${line(180, 150, 3, '#5b3a22', 0.4)}
${line(190, 160, 3, '#5b3a22', 0.4)}
${line(200, 130, 3, '#5b3a22', 0.4)}
${line(218, 96, 3, '#5b3a22', 0.4)}
<!-- two signature lines with pen strokes -->
<path d="M74 283 c6-8 10-10 12-4 s4 6 9-3 5-6 7 0 6 3 12-5" fill="none" stroke="#1f3b73" stroke-width="1.4" stroke-linecap="round" opacity=".75"/>
<rect x="68" y="290" width="62" height="1.2" fill="#5b3a22" opacity=".5"/>
<path d="M176 281 c4-6 9-9 11-3 c2 5 6-2 9-5 c3-3 5 5 9 2 c3-2 6-6 9-3" fill="none" stroke="#1f3b73" stroke-width="1.4" stroke-linecap="round" opacity=".75"/>
<rect x="${W - 130}" y="290" width="62" height="1.2" fill="#5b3a22" opacity=".5"/>
${seal(W / 2, 270, 22)}
<!-- glass and a soft shadow from the frame onto the mat -->
<rect x="22" y="22" width="${W - 44}" height="8" fill="#2a190d" opacity=".08"/>
<rect x="22" y="22" width="6" height="${H - 44}" fill="#2a190d" opacity=".06"/>
<rect x="22" y="22" width="${W - 44}" height="${H - 44}" fill="url(#glass)"/>
</svg>
`;

fs.writeFileSync(path.join(OUT, 'oficina-diploma.svg'), svg);
console.log('wrote public/img/oficina-diploma.svg');
