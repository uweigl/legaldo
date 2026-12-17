// Writes the artwork for the lawyer's office (views/portal/lawyer.ejs):
//   public/img/oficina-diploma.svg   a framed certificate on the wall: a carved walnut frame with a gilt bead
//                                    moulding and corner rosettes, an ivory mat with a bevelled cut, parchment
//                                    with a fine grain and text-free lines, a gold foil seal on a silk ribbon.
// Generic on purpose: no words, no institution, no coat of arms or state seal. It is decoration (alt="");
// the lawyer's real credential is the matrícula written next to it.
// Deterministic: the grain comes from a fixed-seed feTurbulence and a seeded PRNG.
// Run: node scripts/lawyer-art.js
'use strict';
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'public', 'img');
const W = 300, H = 380;
const n1 = (v) => +v.toFixed(1);

// mulberry32: a small seeded PRNG, so every run writes the same file.
function prng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = prng(20260417);

// A ring between two insets, split into four mitred sides; each side gets its own fill so light falls
// from the upper left: lit top and left, shaded right and bottom (or the reverse for a cove).
function mitre(a, b, fills, ops = [1, 1, 1, 1]) {
  const f = (i) => `fill="${fills[i]}"${ops[i] === 1 ? '' : ` opacity="${ops[i]}"`}`;
  return `<path d="M${a} ${a}H${W - a}L${W - b} ${b}H${b}z" ${f(0)}/>`
    + `<path d="M${W - a} ${a}V${H - a}L${W - b} ${H - b}V${b}z" ${f(1)}/>`
    + `<path d="M${a} ${H - a}H${W - a}L${W - b} ${H - b}H${b}z" ${f(2)}/>`
    + `<path d="M${a} ${a}V${H - a}L${b} ${H - b}V${b}z" ${f(3)}/>`;
}

// Lines of "text" on the parchment: rounded bars, centred, of the given widths.
const line = (y, w, h, fill, o = 1) => `<rect x="${(W - w) / 2}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}" opacity="${o}"/>`;

// A small carved rosette for the frame's corner blocks: eight petals around a boss. Purely ornamental.
function rosette(cx, cy) {
  let petals = '';
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 * i) / 8;
    const x = cx + 2.9 * Math.cos(a), y = cy + 2.9 * Math.sin(a);
    petals += `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="1.9" ry="1.1" transform="rotate(${(i * 45) % 180} ${n1(x)} ${n1(y)})"/>`;
  }
  return `<g><rect x="${cx - 5.5}" y="${cy - 5.5}" width="11" height="11" fill="url(#gilt)" stroke="#6e4f16" stroke-width=".6"/>`
    + `<rect x="${cx - 5.5}" y="${cy - 5.5}" width="11" height="11" fill="none" stroke="#fff3c4" stroke-width=".6" opacity=".6" transform="translate(-.5 -.5)"/>`
    + `<g fill="#b8902f" stroke="#7a5a1c" stroke-width=".4">${petals}</g>`
    + `<circle cx="${cx}" cy="${cy}" r="1.8" fill="url(#foil)" stroke="#7a5a1c" stroke-width=".4"/><circle cx="${cx - 0.7}" cy="${cy - 0.8}" r=".7" fill="#fff" opacity=".8"/></g>`;
}

// The seal: a foil disc with a fine serrated edge, embossed rays, a beaded ring and a plain star; no emblem of
// any state or institution. It sits on two notched ribbon tails of red silk.
function seal(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 72; i++) {
    const a = (Math.PI * 2 * i) / 72 - Math.PI / 2;
    const rr = i % 2 ? r * 0.92 : r;
    pts.push(`${n1(cx + rr * Math.cos(a))},${n1(cy + rr * Math.sin(a))}`);
  }
  let rays = '';
  for (let i = 0; i < 32; i++) {
    const a = (Math.PI * 2 * i) / 32;
    rays += `M${n1(cx + r * 0.44 * Math.cos(a))} ${n1(cy + r * 0.44 * Math.sin(a))}L${n1(cx + r * 0.6 * Math.cos(a))} ${n1(cy + r * 0.6 * Math.sin(a))}`;
  }
  const star = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * 2 * i) / 10 - Math.PI / 2;
    const rr = i % 2 ? r * 0.16 : r * 0.36;
    star.push(`${n1(cx + rr * Math.cos(a))},${n1(cy + rr * Math.sin(a))}`);
  }
  // Ribbon tails: each a folded band with a V-notched end, a darker underside and a silk sheen.
  const tail = (s) => {
    const x = cx + s * 9;
    return `<path d="M${x - s * 5} ${cy + 2}h${s * 12}l${s * 9} 48l${-s * 7}-6l${-s * 6} 10z" fill="url(#silk)"/>`
      + `<path d="M${x + s * 3} ${cy + 8}l${s * 9} 38" stroke="#ff9aa2" stroke-width="1.2" opacity=".45" stroke-linecap="round"/>`
      + `<path d="M${x - s * 2.4} ${cy + 12}l${s * 4.4} 36" stroke="#5e0911" stroke-width=".9" opacity=".35" stroke-linecap="round"/>`;
  };
  return `<g>
    ${tail(-1)}${tail(1)}
    <ellipse cx="${cx + 1.4}" cy="${cy + 2.4}" rx="${r}" ry="${r}" fill="#5b3a22" opacity=".28"/>
    <polygon points="${pts.join(' ')}" fill="url(#foil)" stroke="#8f6a24" stroke-width=".6"/>
    <circle cx="${cx}" cy="${cy}" r="${n1(r * 0.8)}" fill="none" stroke="#8f6a24" stroke-width="1.1" opacity=".7"/>
    <circle cx="${cx}" cy="${cy}" r="${n1(r * 0.72)}" fill="none" stroke="#fff3c4" stroke-width="1.6" stroke-dasharray=".1 2.4" stroke-linecap="round" opacity=".9"/>
    <circle cx="${cx}" cy="${cy}" r="${n1(r * 0.64)}" fill="none" stroke="#8f6a24" stroke-width=".6" opacity=".7"/>
    <path d="${rays}" stroke="#a07a28" stroke-width=".7" opacity=".55"/>
    <polygon points="${star.join(' ')}" fill="#c9a24a" stroke="#7a5a1c" stroke-width=".5"/>
    <path d="M${cx} ${n1(cy - r * 0.36)}L${n1(cx + r * 0.09)} ${n1(cy - r * 0.12)}L${cx} ${cy}z" fill="#fff3c4" opacity=".7"/>
    <ellipse cx="${n1(cx - r * 0.32)}" cy="${n1(cy - r * 0.38)}" rx="${n1(r * 0.36)}" ry="${n1(r * 0.15)}" fill="#fff" opacity=".4" transform="rotate(-32 ${n1(cx - r * 0.32)} ${n1(cy - r * 0.38)})"/>
  </g>`;
}

// Wood grain on the walnut: a few long seeded strokes per side that follow the moulding.
function grain() {
  const out = [];
  const side = (horizontal, lo, hi, from, to) => {
    let d = '';
    for (let i = 0; i < 7; i++) {
      const p = lo + rnd() * (hi - lo), q = p + (rnd() - 0.5) * 2.4, m = from + (to - from) * (0.3 + rnd() * 0.4);
      d += horizontal ? `M${from} ${n1(p)}Q${n1(m)} ${n1(q)} ${to} ${n1(p + (rnd() - 0.5))}` : `M${n1(p)} ${from}Q${n1(q)} ${n1(m)} ${n1(p + (rnd() - 0.5))} ${to}`;
    }
    out.push(d);
  };
  side(true, 5, 19, 0, W); side(false, W - 19, W - 5, 0, H); side(true, H - 19, H - 5, 0, W); side(false, 5, 19, 0, H);
  return out; // top, right, bottom, left
}
// The four mitred sides of the walnut, as clip paths, so each side's grain stops at its mitre.
const sides = (a, b) => [`M${a} ${a}H${W - a}L${W - b} ${b}H${b}z`, `M${W - a} ${a}V${H - a}L${W - b} ${H - b}V${b}z`,
  `M${a} ${H - a}H${W - a}L${W - b} ${H - b}H${b}z`, `M${a} ${a}V${H - a}L${b} ${H - b}V${b}z`];
const G = grain();
const woodGrain = G.map((d, i) => `<path d="${d}" clip-path="url(#w${i})" stroke="#24150a" stroke-width=".8" fill="none" opacity=".4"/><path d="${d}" transform="translate(${i % 2 ? '1.4 0' : '0 1.4'})" clip-path="url(#w${i})" stroke="#a7744a" stroke-width=".6" fill="none" opacity=".3"/>`).join('');

// Fibres and specks in the parchment, seeded.
function fibres() {
  let d = '', dots = '';
  for (let i = 0; i < 26; i++) {
    const x = 52 + rnd() * (W - 104), y = 54 + rnd() * (H - 108), a = rnd() * Math.PI, l = 3 + rnd() * 6;
    d += `M${n1(x)} ${n1(y)}q${n1(Math.cos(a) * l / 2 + 1)} ${n1(Math.sin(a) * l / 2 - 1)} ${n1(Math.cos(a) * l)} ${n1(Math.sin(a) * l)}`;
  }
  for (let i = 0; i < 22; i++) dots += `M${n1(52 + rnd() * (W - 104))} ${n1(54 + rnd() * (H - 108))}h.01`;
  return `<path d="${d}" stroke="#b49a68" stroke-width=".5" fill="none" opacity=".35"/><path d="${dots}" stroke="#9c7f4c" stroke-width="1.3" stroke-linecap="round" opacity=".25"/>`;
}

const PX = 46, PY = 48; // the parchment's inset inside the frame
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
  <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a4b2a"/><stop offset=".45" stop-color="#5b3a22"/><stop offset="1" stop-color="#3a2414"/></linearGradient>
  <linearGradient id="gilt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e3a1"/><stop offset=".35" stop-color="#d4af37"/><stop offset=".7" stop-color="#b8902f"/><stop offset="1" stop-color="#8f6a24"/></linearGradient>
  <linearGradient id="mat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf7ec"/><stop offset="1" stop-color="#ede3cb"/></linearGradient>
  <radialGradient id="parch" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#fffaf0"/><stop offset=".7" stop-color="#f7ecd2"/><stop offset="1" stop-color="#e6d3a8"/></radialGradient>
  <radialGradient id="foil" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#e3c46a"/><stop offset="1" stop-color="#a07a28"/></radialGradient>
  <linearGradient id="silk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d0a17"/><stop offset=".45" stop-color="#c8142a"/><stop offset="1" stop-color="#8f0b1a"/></linearGradient>
  <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".24"/><stop offset=".32" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset=".66" stop-color="#fff" stop-opacity=".12"/><stop offset=".72" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <pattern id="beadH" width="5" height="5" patternUnits="userSpaceOnUse" x="0" y="23"><ellipse cx="2.5" cy="2.5" rx="1.9" ry="1.7" fill="#c9a24a" stroke="#7a5a1c" stroke-width=".45"/><circle cx="2" cy="1.9" r=".6" fill="#fff3c4" opacity=".8"/></pattern>
  <pattern id="beadV" width="5" height="5" patternUnits="userSpaceOnUse" x="23" y="0"><ellipse cx="2.5" cy="2.5" rx="1.7" ry="1.9" fill="#c9a24a" stroke="#7a5a1c" stroke-width=".45"/><circle cx="1.9" cy="2" r=".6" fill="#fff3c4" opacity=".8"/></pattern>
  <filter id="paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .33  0 0 0 0 .16  0 0 0 -1.1 .62"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  <filter id="matgrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="3"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .42  0 0 0 0 .28  0 0 0 -1.2 .6"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  ${sides(3, 21).map((d, i) => `<clipPath id="w${i}"><path d="${d}"/></clipPath>`).join('')}
</defs>
<!-- frame: a thin gilt outer lip, a carved walnut cove with mitred corners and grain -->
<rect x="0" y="0" width="${W}" height="${H}" rx="2" fill="url(#gilt)"/>
<rect x="3" y="3" width="${W - 6}" height="${H - 6}" fill="url(#wood)"/>
${mitre(3, 21, ['#fff', '#000', '#000', '#fff'], [0.1, 0.18, 0.26, 0.05])}
${woodGrain}
<path d="M3 3L21 21M${W - 3} 3L${W - 21} 21M3 ${H - 3}L21 ${H - 21}M${W - 3} ${H - 3}L${W - 21} ${H - 21}" stroke="#1d1108" stroke-width=".9" opacity=".6"/>
<rect x="3.6" y="3.6" width="${W - 7.2}" height="${H - 7.2}" fill="none" stroke="#a7744a" stroke-width="1" opacity=".5"/>
<!-- the carved gilt moulding: a bead run between two fillets, with rosettes on the corner blocks -->
<rect x="21" y="21" width="${W - 42}" height="${H - 42}" fill="url(#gilt)"/>
${mitre(21, 30, ['#fff', '#000', '#000', '#fff'], [0.22, 0.14, 0.24, 0.12])}
<rect x="30" y="23" width="${W - 60}" height="5" fill="url(#beadH)"/><rect x="30" y="${H - 28}" width="${W - 60}" height="5" fill="url(#beadH)"/>
<rect x="23" y="30" width="5" height="${H - 60}" fill="url(#beadV)"/><rect x="${W - 28}" y="30" width="5" height="${H - 60}" fill="url(#beadV)"/>
${rosette(25.5, 25.5)}${rosette(W - 25.5, 25.5)}${rosette(25.5, H - 25.5)}${rosette(W - 25.5, H - 25.5)}
<rect x="29.5" y="29.5" width="${W - 59}" height="${H - 59}" fill="none" stroke="#5a3f12" stroke-width="1.4"/>
<!-- the mat, with a fine grain and a bevelled window -->
<rect x="30" y="30" width="${W - 60}" height="${H - 60}" fill="url(#mat)"/>
<rect x="30" y="30" width="${W - 60}" height="${H - 60}" fill="#fff" filter="url(#matgrain)" opacity=".5"/>
<rect x="30" y="30" width="${W - 60}" height="7" fill="#2a190d" opacity=".1"/><rect x="30" y="30" width="5" height="${H - 60}" fill="#2a190d" opacity=".07"/>
${mitre(PX - 3, PX, ['#fffdf6', '#e9dfc6', '#fffaee', '#ddd2b6'])}
<!-- the certificate on its mat -->
<rect x="${PX}" y="${PY}" width="${W - 2 * PX}" height="${H - 2 * PY}" fill="url(#parch)"/>
<rect x="${PX}" y="${PY}" width="${W - 2 * PX}" height="${H - 2 * PY}" fill="#fff" filter="url(#paper)" opacity=".55"/>
${fibres()}
<rect x="${PX}" y="${PY}" width="${W - 2 * PX}" height="${H - 2 * PY}" fill="none" stroke="#cdb98a" stroke-width=".8"/>
<rect x="53" y="56" width="${W - 106}" height="${H - 112}" fill="none" stroke="#b8902f" stroke-width="1.3" opacity=".75"/>
<rect x="57" y="60" width="${W - 114}" height="${H - 120}" fill="none" stroke="#b8902f" stroke-width=".5" opacity=".65"/>
<path d="M53 66h4M63 56v4M${W - 53} 66h-4M${W - 63} 56v4M53 ${H - 66}h4M63 ${H - 56}v-4M${W - 53} ${H - 66}h-4M${W - 63} ${H - 56}v-4" stroke="#b8902f" stroke-width=".8" opacity=".7"/>
<path d="M57 60l5 5M${W - 57} 60l-5 5M57 ${H - 60}l5-5M${W - 57} ${H - 60}l-5-5" stroke="#b8902f" stroke-width=".7" opacity=".6"/>
<!-- a small ornament on top: three diamonds on a fine rule -->
<path d="M${W / 2 - 34} 79h22M${W / 2 + 12} 79h22" stroke="#b8902f" stroke-width=".6" opacity=".7"/>
<path d="M${W / 2} 74 l5 5-5 5-5-5z M${W / 2 - 14} 76.5 l2.5 2.5-2.5 2.5-2.5-2.5z M${W / 2 + 14} 76.5 l2.5 2.5-2.5 2.5-2.5-2.5z" fill="#b8902f"/>
<path d="M${W / 2} 75.6l1.8 1.8" stroke="#fff3c4" stroke-width=".8" opacity=".8"/>
${line(96, 150, 9, '#1f3b73', 0.85)}
${line(114, 104, 5, '#1f3b73', 0.55)}
${line(140, 128, 3, '#5b3a22', 0.4)}
${line(156, 176, 12, '#2b2118', 0.78)}
<path d="M${W / 2 - 60} 174q60 5 120 0" stroke="#b8902f" stroke-width=".7" fill="none" opacity=".6"/>
${line(184, 150, 3, '#5b3a22', 0.4)}
${line(194, 160, 3, '#5b3a22', 0.4)}
${line(204, 130, 3, '#5b3a22', 0.4)}
${line(220, 96, 3, '#5b3a22', 0.4)}
<!-- two signature lines with pen strokes -->
<path d="M74 283 c6-8 10-10 12-4 s4 6 9-3 5-6 7 0 6 3 12-5" fill="none" stroke="#1f3b73" stroke-width="1.4" stroke-linecap="round" opacity=".75"/>
<path d="M70 286q22-3 48-1" fill="none" stroke="#1f3b73" stroke-width=".7" stroke-linecap="round" opacity=".5"/>
<rect x="68" y="290" width="62" height="1.2" fill="#5b3a22" opacity=".5"/>
${line(296, 40, 2, '#5b3a22', 0.3).replace(`x="${(W - 40) / 2}"`, 'x="79"')}
<path d="M176 281 c4-6 9-9 11-3 c2 5 6-2 9-5 c3-3 5 5 9 2 c3-2 6-6 9-3" fill="none" stroke="#1f3b73" stroke-width="1.4" stroke-linecap="round" opacity=".75"/>
<rect x="${W - 130}" y="290" width="62" height="1.2" fill="#5b3a22" opacity=".5"/>
${line(296, 40, 2, '#5b3a22', 0.3).replace(`x="${(W - 40) / 2}"`, `x="${W - 119}"`)}
${seal(W / 2, 268, 23)}
<!-- the frame's shadow on the mat, then the glass with a soft reflection -->
<rect x="30" y="30" width="${W - 60}" height="3" fill="#2a190d" opacity=".12"/>
<rect x="30" y="30" width="2" height="${H - 60}" fill="#2a190d" opacity=".1"/>
<rect x="30" y="30" width="${W - 60}" height="${H - 60}" fill="url(#glass)"/>
<path d="M36 ${H - 36}L${W - 36} 36" stroke="#fff" stroke-width="26" opacity=".035"/>
</svg>
`;

fs.writeFileSync(path.join(OUT, 'oficina-diploma.svg'), svg);
console.log('wrote public/img/oficina-diploma.svg');
