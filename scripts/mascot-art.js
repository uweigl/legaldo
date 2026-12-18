// Leo, the Juris guide. Original artwork; every pose carries its own animation.
// Usage: node scripts/mascot-art.js public/img
const fs = require('fs'), out = process.argv[2];
const B = '#8a6a3b', BD = '#6d5230', C = '#fff2d2', CO = '#ce1126', T = '#002d62', INK = '#252424', G = '#11aa5e';
// Shading that gives the flat shapes volume: light from the upper left, soft shadow underneath.
const defs = `<defs>
<radialGradient id="gB" cx=".34" cy=".26" r=".85"><stop offset="0" stop-color="#b3905a"/><stop offset=".5" stop-color="${B}"/><stop offset="1" stop-color="#5f4525"/></radialGradient>
<radialGradient id="gC" cx=".4" cy=".25" r=".9"><stop offset="0" stop-color="#fffdf6"/><stop offset=".55" stop-color="${C}"/><stop offset="1" stop-color="#e3cd98"/></radialGradient>
<linearGradient id="gW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#84653a"/><stop offset="1" stop-color="#4f3a1c"/></linearGradient>
<linearGradient id="gK" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffa45c"/><stop offset=".55" stop-color="#ec6a26"/><stop offset="1" stop-color="#b8400f"/></linearGradient>
<linearGradient id="gJ" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9461a"/><stop offset="1" stop-color="#7d2408"/></linearGradient>
<linearGradient id="gO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9a43a"/><stop offset="1" stop-color="#c7761b"/></linearGradient>
<linearGradient id="gR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8344a"/><stop offset=".6" stop-color="${CO}"/><stop offset="1" stop-color="#8f0b1a"/></linearGradient>
<linearGradient id="gS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e4ded2"/></linearGradient>
<radialGradient id="gD" cx=".4" cy=".2" r=".9"><stop offset="0" stop-color="#b08a4f"/><stop offset="1" stop-color="#7d5f33"/></radialGradient>
<linearGradient id="gT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b5aa0"/><stop offset="1" stop-color="#001a3d"/></linearGradient>
<radialGradient id="gI" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ffd470"/><stop offset=".7" stop-color="#e6a23c"/><stop offset="1" stop-color="#a86a12"/></radialGradient>
<radialGradient id="gF" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#e2c698"/><stop offset="1" stop-color="#b3905a" stop-opacity="0"/></radialGradient>
<linearGradient id="gL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
<radialGradient id="gE" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dbe6e8"/></radialGradient>
<radialGradient id="gG" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#3fd98c"/><stop offset="1" stop-color="#0b8a4a"/></radialGradient>
<linearGradient id="gP" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#efe8da"/></linearGradient>
<linearGradient id="gN" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f0b1a"/><stop offset=".35" stop-color="#e8344a"/><stop offset=".6" stop-color="${CO}"/><stop offset="1" stop-color="#7d0a17"/></linearGradient>
<linearGradient id="gM" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d96a0"/><stop offset=".4" stop-color="#f4f6f8"/><stop offset="1" stop-color="#7c8691"/></linearGradient>
<linearGradient id="gH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a4b2a"/><stop offset=".45" stop-color="#b07a48"/><stop offset="1" stop-color="#4a2c16"/></linearGradient>
<radialGradient id="gU" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#fffbe6"/><stop offset=".6" stop-color="#ffe08a"/><stop offset="1" stop-color="#f2b400"/></radialGradient>
<filter id="fS" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="fT" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="1.4"/></filter>
<filter id="fD" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx="1.5" dy="3" stdDeviation="2" flood-color="#000" flood-opacity=".28"/></filter>
</defs>`;
// The lids are feathered, with a soft lash line, so a blink reads as an owl closing its eyes.
const lids = `<g class="lid" opacity="0"><circle cx="82" cy="76" r="13.5" fill="url(#gD)"/><circle cx="118" cy="76" r="13.5" fill="url(#gD)"/><path d="M69.5 79q12.5 6 25 0M105.5 79q12.5 6 25 0" stroke="#4f3a1c" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>`;
// Eyes: a shaded white, an amber iris with a darker rim and a lighter inner ring, catchlights.
const eyeBase = `<circle cx="82" cy="76" r="13" fill="url(#gE)"/><circle cx="118" cy="76" r="13" fill="url(#gE)"/><path d="M70 73a12.5 12.5 0 0 1 24 0a14 10 0 0 0-24 0zM106 73a12.5 12.5 0 0 1 24 0a14 10 0 0 0-24 0z" fill="#9fb3b8" opacity=".35"/>`;
const iris = (x, y) => `<circle cx="${x}" cy="${y}" r="9.6" fill="url(#gI)"/><circle cx="${x}" cy="${y}" r="9" fill="none" stroke="#8a5410" stroke-width="1.2" opacity=".55"/><circle cx="${x}" cy="${y}" r="7.2" fill="none" stroke="#ffe39a" stroke-width="1" opacity=".5"/><path d="${rays(x, y, 6, 8.8, 0, 330, 12)}" stroke="#9a5f12" stroke-width=".5" stroke-linecap="round" opacity=".35"/>`;
const eyesOpen = (dx = 0, dy = 0) => `${eyeBase}<g class="pu">${iris(84 + dx, 77 + dy)}${iris(120 + dx, 77 + dy)}<circle cx="${84 + dx}" cy="${77 + dy}" r="5.6" fill="${INK}"/><circle cx="${120 + dx}" cy="${77 + dy}" r="5.6" fill="${INK}"/><circle cx="${81.5 + dx}" cy="${80.5 + dy}" r="1.1" fill="#fff" opacity=".7"/><circle cx="${117.5 + dx}" cy="${80.5 + dy}" r="1.1" fill="#fff" opacity=".7"/><circle cx="${86 + dx}" cy="${74 + dy}" r="2.2" fill="#fff"/><circle cx="${122 + dx}" cy="${74 + dy}" r="2.2" fill="#fff"/></g>${lids}`;
const eyesHappy = `${eyeBase}<path d="M75 78q7-9 14 0M111 78q7-9 14 0" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`;
// Round spectacles: fine navy rims with a lit edge, a keyhole bridge, short temples, glass with a glint.
const glasses = `<g fill="none" stroke="#0b1a1f" stroke-width="2.6" opacity=".22" transform="translate(.8 2.2)"><circle cx="82" cy="76" r="15.5"/><circle cx="118" cy="76" r="15.5"/></g><circle cx="82" cy="76" r="14.2" fill="url(#gL)" opacity=".55"/><circle cx="118" cy="76" r="14.2" fill="url(#gL)" opacity=".55"/><g fill="none" stroke="url(#gT)" stroke-width="3" stroke-linecap="round"><circle cx="82" cy="76" r="15.5"/><circle cx="118" cy="76" r="15.5"/><path d="M97.4 74.6q2.6-3 5.2 0M66.6 73.6l-6-2.4M133.4 73.6l6-2.4"/></g><path d="M68.6 68.4a15.5 15.5 0 0 1 20-7.2M104.6 68.4a15.5 15.5 0 0 1 20-7.2" stroke="#a9c3ee" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".85"/><path d="M94.5 86a15.5 15.5 0 0 1-7.5 4.6M130.5 86a15.5 15.5 0 0 1-7.5 4.6" stroke="#5f86c4" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".7"/><path class="glint" d="M71.5 71q2.5-6.5 9-8.6M107.5 71q2.5-6.5 9-8.6M90.6 81.6l1.6-2.4M126.6 81.6l1.6-2.4" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".75"/>`;
const cheeks = `<circle cx="66" cy="92" r="6" fill="${CO}" opacity=".22"/><circle cx="134" cy="92" r="6" fill="${CO}" opacity=".22"/>`;
// A small hooked beak with a lit ridge and nostrils; when open, the lower mandible (.jaw) shows.
const beakTop = `<path d="M94.6 92.4q5.4-3.2 10.8-.4" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".65"/><circle cx="96.4" cy="94.2" r=".8" fill="#7a2e0a" opacity=".55"/><circle cx="103.6" cy="94.2" r=".8" fill="#7a2e0a" opacity=".55"/>`;
const beak = (open) => open
  ? `<path class="jaw" d="M93.4 97.2q6.6 3 13.2 0q-1.6 6.4-6.6 9.6q-5-3.2-6.6-9.6z" fill="url(#gJ)"/><path d="M90.4 91.6q9.6-6.6 19.2 0q-2.6 6.4-9.6 10.4q-7-4-9.6-10.4z" fill="url(#gK)"/>${beakTop}`
  : `<path d="M90.4 91.6q9.6-6.6 19.2 0q-1.4 5.6-5.6 9.8q-2.8 2.8-4 5.4q-1.2-2.6-4-5.4q-4.2-4.2-5.6-9.8z" fill="url(#gK)"/><path d="M93.6 97.4q6.4 4.6 12.8 0" stroke="#8f3a0c" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".45"/>${beakTop}`;
// A wing drawn from the shoulder: covert scallops, layered primaries with a lit leading edge. `cls` names it for animation.
const wing = (x, y, rot, cls, flip) => `<g class="${cls}" style="transform-origin:${x}px ${y}px"><g transform="translate(${x} ${y}) rotate(${rot}) scale(${flip ? -1 : 1} 1)"><path d="M-4 -8q22-12 40-2q6 4 2 9q6 3 1 9q5 4-2 9q-22 8-38-4q-8-10-3-21z" fill="url(#gW)" filter="url(#fD)"/><path d="M-1 -3q3 4 6 0q3 4 6 0q3 4 6 0M1 4q3 4 6 0q3 4 6 0" stroke="#c4a06a" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".55"/><path d="M16 3q11 1 22-3M15 11q11 3 21 0M11 18q11 4 20 2" stroke="#3a2911" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".55"/><path d="M17 5.6q10 .8 19-2M16 13.4q10 2.4 18 .2" stroke="#a7834e" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".7"/><path d="M0 -6q16-8 30-2" stroke="#d2b07a" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/><path d="M26 -1.6l.5 2.4M25 7.2l.4 2.6M22 15.2l.3 2.4" stroke="#e0c08a" stroke-width="2" stroke-linecap="round" opacity=".3"/><path d="M33 -1.6q4 3 4.6 5.6M32 7.4q3.6 2.4 3.8 5M29 15.4q2.6 2 2.6 4" stroke="#2e2010" stroke-width="1" fill="none" stroke-linecap="round" opacity=".3"/></g></g>`;
// Small feather chevrons, laid out in staggered rows.
const chevrons = (rows, col, w = 1.4, op = '.6') => `<path d="${rows.map(([y, xs]) => xs.map(x => `M${x - 3} ${y}l3 2.4l3-2.4`).join('')).join('')}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
// Layered feathers: each one a small U-shaped tip, drawn twice, a shadow under the tip and a lit edge just above
// it, so the rows read as overlapping feathers rather than stitches. `rows` holds [y, [x, ...]] (centre of each tip).
const f1 = (n) => +n.toFixed(1);
const tipsD = (rows, w, d) => rows.map(([y, xs]) => xs.map(x => `M${f1(x - w / 2)} ${f1(y)}q${f1(w / 2)} ${d} ${w} 0`).join('')).join('');
const feathers = (rows, dark, lit, { w = 6, d = 3.4, sw = 1.2, op = '.5' } = {}) => {
  const p = tipsD(rows, w, d);
  return `<path d="${p}" stroke="${dark}" stroke-width="${sw}" fill="none" stroke-linecap="round" opacity="${op}"/><path d="${p}" transform="translate(0 -1.2)" stroke="${lit}" stroke-width="${f1(sw * 0.7)}" fill="none" stroke-linecap="round" opacity="${op}"/>`;
};
// Rows of feather tips that fill an ellipse (cx, cy, rx, ry), staggered half a step on every other row.
const featherRows = (cx, cy, rx, ry, y0, y1, dy, dx, inset) => {
  const rows = [];
  for (let y = y0, i = 0; y <= y1; y += dy, i++) {
    const hw = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2)) - inset, xs = [];
    for (let x = cx - Math.floor(hw / dx) * dx + (i % 2 ? dx / 2 : 0); x <= cx + hw + 0.01; x += dx) if (x >= cx - hw - 0.01) xs.push(f1(x));
    if (xs.length) rows.push([f1(y), xs]);
  }
  return rows;
};
// Fine radiating strokes: the stiff feathers that ring an owl's facial disc.
const rays = (cx, cy, r0, r1, a0, a1, n) => {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180;
    d += `M${f1(cx + r0 * Math.cos(a))} ${f1(cy + r0 * Math.sin(a))}L${f1(cx + r1 * Math.cos(a))} ${f1(cy + r1 * Math.sin(a))}`;
  }
  return d;
};
const tuft = (side) => side === 'l'
  ? `<g class="tuft tl"><path d="M64 58q-10-22-2-34q8 8 22 14z" fill="url(#gW)"/><path d="M66 50q-4-12-1-20" stroke="#c9a46a" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".7"/><path d="M71 47q-3-6-2-12" stroke="#3a2911" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".45"/></g>`
  : `<g class="tuft tr"><path d="M136 58q10-22 2-34q-8 8-22 14z" fill="url(#gW)"/><path d="M134 50q4-12 1-20" stroke="#c9a46a" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".7"/><path d="M129 47q3-6 2-12" stroke="#3a2911" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".45"/></g>`;
const head = (eyes, beakOpen) => `<g class="head">${tuft('l')}${tuft('r')}<circle cx="100" cy="78" r="42" fill="url(#gB)"/>`
  // crown feathers, a soft sheen, and a cool rim light on the shaded side
  + feathers([[42, [93, 107]], [47.5, [86, 100, 114]], [53, [79, 93, 107, 121]]], '#4f3a1c', '#d9b884', { w: 5.5, d: 2.8, sw: 1, op: '.45' })
  + `<ellipse cx="82" cy="50" rx="16" ry="7" fill="#fff" opacity=".14" transform="rotate(-24 82 50)"/><path d="M62 62q8-22 34-25" stroke="#ffe9c2" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".45"/><path d="M133 60q8 18-1 38" stroke="#ffe6c0" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".3"/>`
  // the facial disc: two pale discs ringed by a darker ruff, and a pale brow that runs down to the beak
  + `<circle cx="80" cy="78" r="22.5" fill="url(#gF)"/><circle cx="120" cy="78" r="22.5" fill="url(#gF)"/><path d="${rays(80, 78, 17.5, 21.5, 98, 278, 17)}${rays(120, 78, 17.5, 21.5, -98, 82, 17)}" stroke="#5f4525" stroke-width=".7" stroke-linecap="round" opacity=".32"/><path d="M70 58q-12 16-5 40M130 58q12 16 5 40" stroke="#4f3a1c" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".35"/><path d="M84 59q10 1 16 14q6-13 16-14" stroke="#f6e2b8" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/>`
  + `${eyes}${glasses}${cheeks}${beak(beakOpen)}</g>`;
// Breast feathers fill the pale belly; every other feather shows its fine shaft.
const bellyRows = featherRows(100, 137, 34, 38, 123, 168, 7.5, 10, 7);
const shafts = (rows) => rows.map(([y, xs], r) => xs.filter((_, i) => (i + r) % 3 === 0).map(x => `M${x} ${f1(y + 1.2)}v-3.6`).join('')).join('');
const body = `
<g class="tail"><path d="M58 148l-30 12l8 6l-6 6l32-8z" fill="${BD}"/><path d="M54 153l-18 7M56 160l-16 6" stroke="#3a2911" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".5"/><path d="M46 151.6l2.4 4.6M38 154.8l2.4 4.6M46 159.4l1.6 3.6M38 162.4l1.6 3" stroke="#c9a46a" stroke-width="1.5" stroke-linecap="round" opacity=".45"/><path d="M57 149.4l-27 10.8" stroke="#b08a52" stroke-width="1" stroke-linecap="round" opacity=".5"/></g>
<path d="M88 172v9m0 0l-8 4m8-4v6m0-6l8 4M112 172v9m0 0l-8 4m8-4v6m0-6l8 4" stroke="url(#gO)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M80 185l-1.8 1.4M88 187v2M96 185l1.8 1.4M104 185l-1.8 1.4M112 187v2M120 185l1.8 1.4" stroke="#3b2a1a" stroke-width="2" stroke-linecap="round"/><path d="M80 170q8 9 16 0M104 170q8 9 16 0" fill="${BD}"/>
<g class="torso"><ellipse cx="100" cy="126" rx="50" ry="52" fill="url(#gB)"/>
${feathers([[118, [57, 143]], [126, [62, 138]], [131, [55, 145]], [139, [61, 139]], [144, [56, 144]], [152, [62, 138]], [157, [60, 140]], [166, [69, 131]]], '#3a2911', '#c9a46a', { op: '.5' })}
<ellipse cx="100" cy="136" rx="34" ry="38" fill="url(#gC)"/><ellipse cx="100" cy="112" rx="40" ry="10" fill="#000" opacity=".12"/>
${feathers(bellyRows, '#b08a52', '#fffdf6', { w: 6.4, d: 3.6, op: '.66' })}<path d="${shafts(bellyRows)}" stroke="#c2a06a" stroke-width=".6" stroke-linecap="round" opacity=".4"/>
<path d="M56 118q-6 26 8 46" stroke="#ffe9c2" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".3"/><path d="M142 110q7 22-3 50" stroke="#ffe6c0" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".25"/></g>`;
// The firm's dress: a navy jacket collar, a crisp white shirt collar and a red silk tie (.knot sways).
const scarf = `<path d="M61 103q39 17 78 0l3 10q-42 18-84 0z" fill="url(#gT)" filter="url(#fD)"/><path d="M64 106q36 14 72 0" stroke="#8fb0e0" stroke-width="1" fill="none" opacity=".55"/><path d="M62 110q38 16 76 0" stroke="#7d9bd0" stroke-width=".6" fill="none" stroke-dasharray="1.6 1.6" opacity=".5"/><path d="M85.6 108.6q14.4 6 28.8 0l-3.4 11.6l-11-5l-11 5z" fill="url(#gS)"/><path d="M100 115.2l-11 5M100 115.2l11 5" stroke="#b9b2a3" stroke-width=".7" fill="none"/><g class="knot"><path d="M96.6 120.6l3.4-1.4l3.4 1.4l3.2 21l-6.6 7l-6.6-7z" fill="url(#gR)"/><path d="M95.4 113.6h9.2l-1.8 7.4h-5.6z" fill="url(#gR)"/><path d="M98 125l4.6-2.4M97.6 131l5.6-3M97.2 137l6.4-3.4M98 142.4l5-2.6" stroke="#7d0a17" stroke-width=".8" opacity=".55"/><path d="M98.8 121.8l-2 19.6" stroke="#ff8a8f" stroke-width=".8" stroke-linecap="round" opacity=".6"/></g>`;
const shadow = `<g class="shadow"><ellipse cx="100" cy="187" rx="48" ry="7" fill="#2a1d0e" opacity=".22" filter="url(#fS)"/><ellipse cx="100" cy="186.5" rx="30" ry="3.2" fill="#2a1d0e" opacity=".22" filter="url(#fT)"/></g>`;
const check = (x, y, r) => `<g class="chk" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="url(#gG)" filter="url(#fD)"/><circle cx="${x}" cy="${y}" r="${f1(r * 0.84)}" fill="none" stroke="#fff" stroke-width="${f1(r * 0.06)}" opacity=".35"/><path d="M${f1(x - r * 0.62)} ${f1(y - r * 0.3)}a${f1(r * 0.68)} ${f1(r * 0.68)} 0 0 1 ${f1(r * 0.5)}-${f1(r * 0.4)}" stroke="#fff" stroke-width="${f1(r * 0.12)}" fill="none" stroke-linecap="round" opacity=".55"/><path d="M${x - r * 0.45} ${y}l${r * 0.33} ${r * 0.33}l${r * 0.6}-${r * 0.66}" stroke="#fff" stroke-width="${r * 0.25}" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const Lw = (rot = 150) => wing(58, 124, rot, 'wl');
// Shared motion: blinking, breathing, a swaying tail and scarf. Per-pose motion is added below.
const common = `
.lid{animation:blink 4.6s infinite}
@keyframes blink{0%,92%,100%{opacity:0}94%,97%{opacity:1}}
.bird{transform-origin:100px 184px;animation:breathe 3.4s ease-in-out infinite}
@keyframes breathe{50%{transform:scale(1.018,.984)}}
.shadow{transform-origin:100px 187px;animation:shd 3.4s ease-in-out infinite}@keyframes shd{50%{transform:scaleX(1.04)}}
.tail{transform-origin:58px 152px;animation:tail 2.8s ease-in-out infinite}
@keyframes tail{50%{transform:rotate(7deg)}}
.glint{animation:glint 5.2s ease-in-out infinite}@keyframes glint{0%,78%,100%{opacity:.7;transform:none}84%{opacity:1;transform:translate(6px,5px)}90%{opacity:.2;transform:translate(12px,10px)}}
.knot{transform-origin:100px 114px;animation:knot 3.4s ease-in-out infinite}
@keyframes knot{50%{transform:rotate(-6deg)}}
.tl{transform-origin:70px 52px;animation:earl 3.8s ease-in-out infinite}.tr{transform-origin:130px 52px;animation:earr 3.8s ease-in-out infinite}@keyframes earl{0%,80%,100%{transform:none}86%,94%{transform:rotate(-12deg)}90%{transform:rotate(4deg)}}@keyframes earr{0%,80%,100%{transform:none}86%,94%{transform:rotate(12deg)}90%{transform:rotate(-4deg)}}`;
// Each file keeps only the gradients and filters it uses.
const prune = (markup) => markup.replace(/<(linearGradient|radialGradient|filter) id="(\w+)"[^]*?<\/\1>\n?/g, (m, _t, id) => (markup.includes(`url(#${id})`) ? m : ''));
const svg = (css, inner, over = '') => prune(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><style>@media (prefers-reduced-motion:no-preference){${(common + css).replace(/\n/g, '')}}</style>${defs}${shadow}<g class="bird">${inner}</g>${over}</svg>\n`);
const bird = (eyes, beakOpen, wings, front = '') => body + head(eyes, beakOpen) + scarf + wings + front;
const poses = {
  // Greeting: the right wing waves and the eyes glance at the visitor.
  hola: svg(`.wr{animation:wave .9s ease-in-out infinite}@keyframes wave{0%,100%{transform:rotate(-12deg)}50%{transform:rotate(16deg)}}.fx{animation:fx .9s ease-in-out infinite}@keyframes fx{50%{opacity:.2}}.head{transform-origin:100px 118px;animation:tilt 3.6s ease-in-out infinite}@keyframes tilt{50%{transform:rotate(4deg)}}`,
    bird(eyesOpen(), true, Lw() + wing(144, 112, -62, 'wr')), `<path class="fx" d="M178 52q8 6 6 16M168 42q13 3 18 14" stroke="${CO}" stroke-width="3" fill="none" stroke-linecap="round"/>`),
  // Guiding: the wing and arrow nudge toward the next step.
  guia: svg(`.wr{animation:point 1.2s ease-in-out infinite}@keyframes point{50%{transform:translateX(5px) rotate(-4deg)}}.fx{animation:arrow 1.2s ease-in-out infinite}@keyframes arrow{50%{transform:translateX(8px)}}.pu{animation:look 4s ease-in-out infinite}@keyframes look{0%,55%,100%{transform:none}65%,90%{transform:translateX(2.5px)}}`,
    bird(eyesOpen(2, 0), false, Lw() + wing(144, 120, -8, 'wr')), `<path class="fx" d="M176 116h18m-7-7l7 7l-7 7" stroke="${CO}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  // Waiting: thought bubbles rise one after another while the eyes wander.
  espera: svg(`.d1,.d2,.d3{animation:dot 2.4s ease-in-out infinite}.d2{animation-delay:.35s}.d3{animation-delay:.7s}@keyframes dot{0%,100%{opacity:.25;transform:translateY(3px)}40%{opacity:1;transform:none}}.pu{animation:wander 5s ease-in-out infinite}@keyframes wander{0%,100%{transform:none}30%{transform:translate(3px,-1px)}60%{transform:translate(-3px,-1px)}}.wr{animation:tap 1.6s ease-in-out infinite}@keyframes tap{50%{transform:rotate(5deg)}}`,
    bird(eyesOpen(0, -3), false, Lw() + wing(138, 128, -100, 'wr', true)), `<g fill="url(#gT)"><circle class="d1" cx="150" cy="34" r="5"/><circle class="d2" cx="166" cy="26" r="6.5"/><circle class="d3" cx="184" cy="16" r="8"/></g><path d="M163.4 24a3.2 3.2 0 0 1 2.6-1.8M180.6 13a4 4 0 0 1 3.4-2.4" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".6"/>`),
  // Documents: the sheet bobs and its lines are checked off.
  docs: svg(`.doc{transform-origin:100px 150px;animation:hold 2.2s ease-in-out infinite}@keyframes hold{50%{transform:translateY(-3px) rotate(-2deg)}}.chk{animation:pop 2.2s ease-in-out infinite}@keyframes pop{0%,45%{transform:scale(0)}60%{transform:scale(1.3)}70%,100%{transform:scale(1)}}.ln{stroke-dasharray:40;animation:ln 2.2s ease-in-out infinite}@keyframes ln{0%{stroke-dashoffset:40}45%,100%{stroke-dashoffset:0}}`,
    bird(eyesOpen(0, 2), false, '', `<g class="doc"><g transform="rotate(8 100 150)"><path d="M77 126h39l12 12v33a5 5 0 0 1-5 5h-46a5 5 0 0 1-5-5v-40a5 5 0 0 1 5-5z" fill="url(#gP)" stroke="${T}" stroke-width="3" stroke-linejoin="round" filter="url(#fD)"/><path d="M116 126v8a4 4 0 0 0 4 4h8z" fill="#dfe6f0" stroke="${T}" stroke-width="2.2" stroke-linejoin="round"/><path d="M76 173.4h48" stroke="#d8cdb6" stroke-width="1.2" stroke-linecap="round"/><path class="ln" d="M82 140h36M82 150h36M82 160h22" stroke="${T}" stroke-width="3" stroke-linecap="round"/>${check(116, 164, 7)}</g></g>` + wing(52, 130, 15, 'wl') + wing(148, 130, 165, 'wr'))),
  // Celebration: she hops, flaps both wings and confetti falls.
  fiesta: svg(`.bird{animation:hop .7s ease-in-out infinite}@keyframes hop{0%,100%{transform:none}45%{transform:translateY(-12px) scale(.98,1.03)}}.shadow{transform-origin:100px 186px;animation:sh .7s ease-in-out infinite}@keyframes sh{45%{transform:scale(.8)}}.wl{animation:flapl .35s ease-in-out infinite}.wr{animation:flapr .35s ease-in-out infinite}@keyframes flapl{50%{transform:rotate(16deg)}}@keyframes flapr{50%{transform:rotate(-16deg)}}.cf>*{animation:fall 1.8s linear infinite}.cf>:nth-child(2n){animation-delay:.6s}.cf>:nth-child(3n){animation-delay:1.1s}@keyframes fall{0%{transform:translateY(-30px) rotate(0);opacity:0}15%{opacity:1}100%{transform:translateY(150px) rotate(300deg);opacity:0}}`,
    bird(eyesHappy, true, wing(56, 112, -118, 'wl') + wing(144, 112, -62, 'wr')),
    `<g class="cf"><rect x="20" y="20" width="8" height="8" fill="${CO}"/><rect x="170" y="14" width="8" height="8" fill="${G}"/><circle cx="40" cy="28" r="4" fill="#f2b400"/><circle cx="160" cy="26" r="4" fill="${CO}"/><rect x="60" y="8" width="7" height="7" fill="#2f6fc4"/><circle cx="140" cy="10" r="4" fill="#f2b400"/><rect x="104" y="4" width="7" height="7" fill="${G}"/><circle cx="84" cy="16" r="3.5" fill="#2f6fc4"/></g>`),
  // Something went wrong: a little shiver and a falling sweat drop.
  ups: svg(`.bird{animation:shiver .28s linear infinite}@keyframes shiver{0%,100%{transform:translateX(-1.5px)}50%{transform:translateX(1.5px)}}.fx{animation:drop 1.4s ease-in infinite}@keyframes drop{0%{transform:none;opacity:0}20%{opacity:1}100%{transform:translateY(26px);opacity:0}}.wl{animation:flapl 1s ease-in-out infinite}.wr{animation:flapr 1s ease-in-out infinite}@keyframes flapl{50%{transform:rotate(10deg)}}@keyframes flapr{50%{transform:rotate(-10deg)}}`,
    bird(eyesOpen(0, 3), true, wing(54, 118, 178, 'wl') + wing(146, 118, 2, 'wr'), `<path d="M68 62l16-7M132 62l-16-7" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`), `<path class="fx" d="M150 36q8 12 0 16q-8-4 0-16z" fill="#2f6fc4"/>`),
  // Approval: a nod and a tick that pops.
  ok: svg(`.head{transform-origin:100px 118px;animation:nod 1.3s ease-in-out infinite}@keyframes nod{0%,100%{transform:none}30%{transform:rotate(-3deg) translateY(3px)}}.chk{animation:pulse 1.3s ease-in-out infinite}@keyframes pulse{0%,100%{transform:scale(1)}30%{transform:scale(1.18)}}.wr{animation:up 1.3s ease-in-out infinite}@keyframes up{30%{transform:rotate(-10deg)}}`,
    bird(eyesHappy, false, Lw() + wing(144, 114, -50, 'wr')), check(172, 62, 20)),
  // Payment: the card tilts and a shine crosses it.
  pago: svg(`.card{transform-origin:166px 96px;animation:card 1.8s ease-in-out infinite}@keyframes card{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(6deg) translateY(-3px)}}.chip{animation:chip 1.8s ease-in-out infinite}@keyframes chip{50%{fill:#ffe08a}}.pu{animation:look 3s ease-in-out infinite}@keyframes look{50%{transform:translate(2px,1px)}}`,
    bird(eyesOpen(2, 1), false, Lw() + wing(144, 122, -15, 'wr')), `<g class="card"><g transform="rotate(-10 166 96)"><rect x="140" y="78" width="54" height="36" rx="6" fill="url(#gP)" stroke="${T}" stroke-width="3" filter="url(#fD)"/><rect x="140" y="86" width="54" height="8" fill="url(#gT)"/><path d="M174 80h9l-13 31.5h-9z" fill="#fff" opacity=".35"/><rect class="chip" x="147" y="99" width="15" height="10" rx="2" fill="#f2b400"/><path d="M152 99v10M157 99v10M147 104h15" stroke="#9a6c08" stroke-width=".7" opacity=".7"/><path d="M167 104.5h5M174.5 104.5h5M182 104.5h5" stroke="${T}" stroke-width="1.6" stroke-dasharray="1 .8" opacity=".55"/><path d="M181 81.2q1.4 1.8 0 3.6M183.6 80.2q2.2 2.8 0 5.6M186.2 79.2q3 3.8 0 7.6" stroke="${T}" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".55"/></g></g>`),
  // Signing: the pen moves and the signature draws itself.
  firma: svg(`.sig{stroke-dasharray:90;animation:sig 2.6s ease-in-out infinite}@keyframes sig{0%{stroke-dashoffset:90}70%,100%{stroke-dashoffset:0}}.pen{animation:pen 2.6s ease-in-out infinite}@keyframes pen{0%{transform:translate(-40px,2px)}18%{transform:translate(-28px,-6px)}36%{transform:translate(-16px,4px)}54%{transform:translate(-6px,-4px)}70%,100%{transform:none}}.pu{animation:read 2.6s ease-in-out infinite}@keyframes read{0%{transform:translate(-2px,1px)}70%,100%{transform:translate(2px,1px)}}`,
    bird(eyesOpen(1, 3), false, Lw()), `<path class="sig" d="M118 176q14-12 24-2t20-6t14 2" stroke="${T}" stroke-width="3" fill="none" stroke-linecap="round"/><g class="pen">${wing(146, 126, 35, 'wr')}<g transform="rotate(35 160 140)"><rect x="156" y="104" width="8" height="40" rx="3" fill="url(#gN)"/><rect x="156" y="104" width="8" height="7" rx="3" fill="#7d0a17" opacity=".55"/><rect x="157.4" y="106" width="1.4" height="34" rx=".7" fill="#fff" opacity=".45"/><path d="M164.6 108v15.5" stroke="url(#gM)" stroke-width="1.8" stroke-linecap="round"/><rect x="155.6" y="139" width="8.8" height="3" fill="#e3c46a"/><rect x="155.6" y="139" width="8.8" height=".9" fill="#fff3c4"/><path d="M156.4 144h7.2l-1 4.2h-5.2z" fill="${INK}"/><path d="M157.2 148.2h5.6l-2.8 11.6z" fill="url(#gM)" stroke="#4a5058" stroke-width=".5" stroke-linejoin="round"/><path d="M160 151.2v6" stroke="#4a5058" stroke-width=".6"/><circle cx="160" cy="151.2" r=".9" fill="#4a5058"/></g></g>`),
  // Searching: the magnifying glass sweeps and the eyes follow it.
  lupa: svg(`.glass{animation:scan 2.4s ease-in-out infinite}@keyframes scan{0%,100%{transform:translate(-6px,4px)}50%{transform:translate(8px,-6px)}}.pu{animation:follow 2.4s ease-in-out infinite}@keyframes follow{0%,100%{transform:translate(0,1px)}50%{transform:translate(3px,-2px)}}`,
    bird(eyesOpen(3, 0), false, Lw()), `<g class="glass">${wing(144, 122, -25, 'wr')}<path d="M153 97l-8.4 11.6" stroke="url(#gH)" stroke-width="7.6" stroke-linecap="round" filter="url(#fD)"/><path d="M152.2 98.4l-7 9.6" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".3"/><path d="M157.6 91.2l-4.4 6.2" stroke="#c9a24a" stroke-width="8" stroke-linecap="round"/><path d="M155.6 92.4l-2.6 3.8" stroke="#fff3c4" stroke-width="1.4" stroke-linecap="round" opacity=".8"/><circle cx="168" cy="78" r="18" fill="url(#gE)" stroke="url(#gT)" stroke-width="5" filter="url(#fD)"/><circle cx="168" cy="78" r="15.3" fill="#cfe2f3" opacity=".35" stroke="#a9c3ee" stroke-width="1"/><path d="M151.4 72a18 18 0 0 1 12-10.4" stroke="#8fb0e0" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".9"/><path d="M160 72q6-8 14-4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M180.4 83q-2.4 5.4-8 7.6" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".6"/></g>`),
  // Flying: wings beat fast, the body leans forward and speed lines trail behind.
  vuela: svg(`.bird{transform-origin:100px 110px;animation:glide .9s ease-in-out infinite}@keyframes glide{0%,100%{transform:rotate(12deg) translateY(0)}50%{transform:rotate(9deg) translateY(-7px)}}.wl{animation:beatl .22s ease-in-out infinite}.wr{animation:beatr .22s ease-in-out infinite}@keyframes beatl{50%{transform:rotate(38deg)}}@keyframes beatr{50%{transform:rotate(-38deg)}}.shadow{opacity:0}.fx{animation:streak .5s linear infinite}@keyframes streak{0%{transform:translateX(14px);opacity:0}40%{opacity:.9}100%{transform:translateX(-18px);opacity:0}}`,
    bird(eyesOpen(3, 0), true, wing(54, 110, -150, 'wl') + wing(146, 110, -30, 'wr')), `<path class="fx" d="M4 90h22M10 110h26M2 130h20" stroke="${T}" stroke-width="4" stroke-linecap="round" opacity=".5"/>`),
  // Reading: an open book, eyes scanning the lines, a page turning.
  lee: svg(`.pu{animation:scanr 2.8s ease-in-out infinite}@keyframes scanr{0%,100%{transform:translate(-3px,3px)}45%{transform:translate(3px,3px)}50%{transform:translate(-3px,4px)}95%{transform:translate(3px,4px)}}.pg{transform-origin:100px 152px;animation:turn 2.8s ease-in-out infinite}@keyframes turn{0%,70%{transform:scaleX(1)}85%{transform:scaleX(-1)}100%{transform:scaleX(-1)}}.book{animation:hold 2.8s ease-in-out infinite}@keyframes hold{50%{transform:translateY(-2px)}}`,
    bird(eyesOpen(0, 3), false, '', `<g class="book" filter="url(#fD)"><path d="M58 135q22-8 42 0q20-8 42 0v41q-22-7-42 0q-20-7-42 0z" fill="url(#gT)"/><path d="M62 132q20-8 38 0v40q-18-8-38 0z" fill="url(#gP)" stroke="${T}" stroke-width="3" stroke-linejoin="round"/><path d="M138 132q-20-8-38 0v40q18-8 38 0z" fill="url(#gP)" stroke="${T}" stroke-width="3" stroke-linejoin="round"/><path class="pg" d="M100 132q18-8 34-1v36q-16-6-34 1z" fill="${C}" stroke="${T}" stroke-width="2" opacity=".9"/><path d="M70 142q12-4 24 0M70 152q12-4 24 0M106 142q12-4 24 0M106 152q12-4 24 0" stroke="${T}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".6"/><path d="M70 162q12-4 24 0M106 162q12-4 18 0" stroke="${T}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".35"/><path d="M100 133v38" stroke="#5a4a32" stroke-width="2.6" opacity=".2"/><path d="M103 170.6v12l2.4-2.6 2.4 2.6v-13.4z" fill="url(#gR)"/></g>` + wing(50, 138, 20, 'wl') + wing(150, 138, 160, 'wr'))),
  // An idea: the bulb lights up and glows, and he points at it.
  idea: svg(`.bulb{transform-origin:170px 50px;animation:lit 1.8s ease-in-out infinite}@keyframes lit{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}.glow{animation:gl 1.8s ease-in-out infinite}@keyframes gl{0%,100%{opacity:.25}50%{opacity:.9}}.wr{animation:up 1.8s ease-in-out infinite}@keyframes up{50%{transform:rotate(-8deg)}}.head{transform-origin:100px 118px;animation:tilt 3.6s ease-in-out infinite}@keyframes tilt{50%{transform:rotate(4deg)}}`,
    bird(eyesOpen(3, -3), true, Lw() + wing(144, 114, -55, 'wr')), `<circle class="glow" cx="170" cy="48" r="30" fill="#ffd470"/><g class="bulb" filter="url(#fD)"><path d="M170 26a20 20 0 0 1 11 37v8h-22v-8a20 20 0 0 1 11-37z" fill="url(#gU)" stroke="${T}" stroke-width="3"/><path d="M165 63v-6M175 63v-6" stroke="#8f6a24" stroke-width="1.2" stroke-linecap="round"/><path d="M165 57q1.6-5 3.2 0t3.4 0t3.4 0" stroke="#e05a10" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M159 71h22v8a4 4 0 0 1-4 4h-14a4 4 0 0 1-4-4z" fill="url(#gM)"/><path d="M160 76h20M163 82h14" stroke="${T}" stroke-width="3.5" stroke-linecap="round"/><path d="M162 40q4-7 11-6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g><path class="glow" d="M134 30l8 6M170 4v-0M206 30l-8 6M198 8l-6 8M142 8l6 8" stroke="#f2b400" stroke-width="3.5" stroke-linecap="round"/>`),
  // Privacy: she covers her eyes while a password is typed.
  tapa: svg(`.wl{animation:peekl 3s ease-in-out infinite}.wr{animation:peekr 3s ease-in-out infinite}@keyframes peekl{0%,70%,100%{transform:none}80%,90%{transform:rotate(-14deg)}}@keyframes peekr{0%,70%,100%{transform:none}80%,90%{transform:rotate(14deg)}}`,
    bird(eyesHappy, false, '', wing(60, 100, -20, 'wl') + wing(140, 100, -160, 'wr'))),
  // Resting: slow breathing and floating Zs, for when nothing is pending.
  duerme: svg(`.bird{animation:snore 4s ease-in-out infinite}@keyframes snore{50%{transform:scale(1.03,.97)}}.z1,.z2,.z3{animation:zz 3s ease-in-out infinite}.z2{animation-delay:1s}.z3{animation-delay:2s}@keyframes zz{0%{opacity:0;transform:translate(0,10px)}40%{opacity:1}100%{opacity:0;transform:translate(10px,-18px)}}`,
    bird(`<path d="M72 78q10 7 20 0M108 78q10 7 20 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`, false, Lw(120) + wing(142, 124, 60, 'wr')),
    `<g fill="${T}" font-family="Georgia,serif" font-weight="700"><text class="z1" x="146" y="52" font-size="16">z</text><text class="z2" x="160" y="38" font-size="20">z</text><text class="z3" x="176" y="22" font-size="24">Z</text></g>`),
};
for (const [k, v] of Object.entries(poses)) fs.writeFileSync(`${out}/mascota-${k}.svg`, v);
// The same face as inline markup, so the page can make the eyes follow the pointer (styled in style.css).
fs.writeFileSync(require('path').join(__dirname, '..', 'views', 'partials', 'lia-face.ejs'),
  prune(`<svg class="lia-face" viewBox="44 16 112 112" width="44" height="44" aria-hidden="true" focusable="false">${defs}${head(eyesOpen(), true).replace('class="pu"', 'class="pu" data-lia-eyes')}</svg>\n`));
// The whole owl as inline markup, so the page can bring him to life: eyes that follow, wings that move,
// moods. No <style> and no style attributes here (the site's CSP forbids them); all motion is in style.css.
{
  const happy = `<g class="happy"><path d="M75 78q7-9 14 0M111 78q7-9 14 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/></g>`;
  const zzz = `<g class="zzz" fill="${T}" font-family="Georgia,serif" font-weight="700"><text class="z1" x="146" y="52" font-size="16">z</text><text class="z2" x="160" y="38" font-size="20">z</text><text class="z3" x="176" y="22" font-size="24">Z</text></g>`;
  const brows = `<g class="brows" fill="none" stroke="#4f3a1c" stroke-width="3.2" stroke-linecap="round"><path class="brl" d="M68 57q10-6 22-2"/><path class="brr" d="M132 57q-10-6-22-2"/></g>`;
  // Mood parts, all hidden until a mood shows them.
  const heartD = 'M0 4c-6-5-8-8-5-11c2-2 4-1 5 1c1-2 3-3 5-1c3 3 1 6-5 11z';
  const soft = `<path class="soft" d="M68 75a14 14 0 0 1 28 0zM104 75a14 14 0 0 1 28 0z" fill="#98773f"/>`;
  const hearts = `<g class="hearts" fill="${CO}"><path transform="translate(82 79) scale(1.5)" d="${heartD}"/><path transform="translate(118 79) scale(1.5)" d="${heartD}"/></g>`;
  const tear = `<path class="tear" d="M133 84q5 8 0 12q-5-4 0-12z" fill="#7cc4f0" stroke="#fff" stroke-width=".8"/>`;
  const sweat = `<path class="sweat" d="M146 46q6 9 0 14q-6-5 0-14z" fill="#7cc4f0" stroke="#fff" stroke-width=".8"/>`;
  const cap = `<g class="cap"><path d="M62 48q10-40 44-40q30 0 38 34q-42-12-82 6z" fill="url(#gT)"/><path d="M112 9q34-4 44 34" stroke="url(#gT)" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="157" cy="47" r="8" fill="#fff"/><path d="M61 49q41-18 84-6" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/></g>`;
  const star = (x, y, k, c) => `<path class="spark ${c}" transform="translate(${x} ${y}) scale(${k})" d="M0-8l2.2 5.8l5.8 2.2l-5.8 2.2l-2.2 5.8l-2.2-5.8l-5.8-2.2l5.8-2.2z" fill="#f5b301"/>`;
  const sparkles = `<g class="sparkles">${star(30, 58, 1.2, 's1')}${star(170, 40, 1.5, 's2')}${star(176, 108, 1, 's3')}${star(22, 112, 0.9, 's2')}</g>`;
  const chest = `<g class="chest-heart"><path transform="translate(100 138) scale(2)" d="${heartD}" fill="${CO}"/><path transform="translate(96.5 131) scale(.5)" d="M0 0q3-3 6-1" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/></g>`;
  // More of his face: a wink, a question mark when he is puzzled, thought bubbles when he is working something out.
  const wink = `<g class="wink"><circle cx="118" cy="76" r="13.5" fill="#98773f"/><path d="M110 77q8 6 16 0" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/></g>`;
  const qm = `<text class="qm" x="150" y="46" font-size="34" font-family="Georgia,serif" font-weight="700" fill="${T}">?</text>`;
  const think = `<g class="think" fill="${T}"><circle class="d1" cx="150" cy="38" r="4.5"/><circle class="d2" cx="165" cy="27" r="6"/><circle class="d3" cx="183" cy="15" r="8"/></g>`;
  let h = head(eyesOpen() + happy, false).replace(cheeks, cheeks.replace(/<circle /g, '<circle class="cheek" ') + brows);
  // A beak that opens when he speaks or yawns, and pupils that widen when he is fond of someone.
  h = h.replace(glasses, `<g class="specs">${glasses}</g>`);
  h = h.replace(beak(false), `<path class="mouth" d="M93 95q7 3 14 0l-7 9z" fill="#7d2408"/><g class="beak">${beak(false)}</g>`)
    .replace(`<circle cx="84" cy="77" r="5.6" fill="${INK}"/>`, `<circle class="pd pdl" cx="84" cy="77" r="5.6" fill="${INK}"/>`)
    .replace(`<circle cx="120" cy="77" r="5.6" fill="${INK}"/>`, `<circle class="pd pdr" cx="120" cy="77" r="5.6" fill="${INK}"/>`);
  // Catchlights grouped so moods can brighten them, and a watery rim for tender moods.
  const hlS = (x, y) => `<circle cx="${x - 2.5}" cy="${y + 3.5}" r="1.1" fill="#fff" opacity=".7"/><circle cx="${x + 36 - 2.5}" cy="${y + 3.5}" r="1.1" fill="#fff" opacity=".7"/><circle cx="${x + 2}" cy="${y - 3}" r="2.2" fill="#fff"/><circle cx="${x + 38}" cy="${y - 3}" r="2.2" fill="#fff"/>`;
  h = h.replace(hlS(84, 77) + '</g>', `<g class="hl">${hlS(84, 77)}<g class="shine" fill="#fff"><circle cx="80.5" cy="81.5" r="2.1"/><circle cx="116.5" cy="81.5" r="2.1"/><circle cx="88.5" cy="72" r="1"/><circle cx="124.5" cy="72" r="1"/></g></g></g><path class="well" d="M73.5 82.5q8.5 6.5 17 0M109.5 82.5q8.5 6.5 17 0" fill="none" stroke="#cfeaff" stroke-width="2" stroke-linecap="round"/>`);
  h = h.slice(0, h.lastIndexOf('</g>')) + soft + hearts + wink + tear + sweat + cap + '</g>';
  let live = shadow + '<g class="bird">' + body + h
    + scarf + chest + wing(58, 124, 150, 'wl') + wing(142, 124, 30, 'wr') + '</g>' + zzz + sparkles + qm + think;
  // Ids carry a per-include prefix (locals.leoIds) so two live owls on one page don't share gradients.
  live = prune(defs + live).replace(/ style="[^"]*"/g, '').replace(/id="([gf][A-Z])"/g, 'id="<%= _L %>$1"').replace(/url\(#([gf][A-Z])\)/g, 'url(#<%= _L %>$1)').replace(/\n/g, '');
  fs.writeFileSync(require('path').join(__dirname, '..', 'views', 'partials', 'leo-live.ejs'),
    `<% const _L = locals.leoIds || 'L'; %><svg class="leo-live" viewBox="0 0 200 200" width="120" height="120" aria-hidden="true" focusable="false">${live}</svg>\n`);
}
// Just the face, for small buttons: it blinks and looks around.
fs.writeFileSync(`${out}/mascota-cara.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="44 16 112 112"><style>@media (prefers-reduced-motion:no-preference){.lid{animation:blink 4.6s infinite}@keyframes blink{0%,92%,100%{opacity:0}94%,97%{opacity:1}}.pu{animation:look 6s ease-in-out infinite}@keyframes look{0%,40%,100%{transform:none}50%,60%{transform:translateX(-3px)}70%,85%{transform:translateX(3px)}}}</style>${defs}${head(eyesOpen(), true)}</svg>\n`.replace(/^[^]*$/, prune));
