// Lía, a cigua palmera (the Dominican national bird). Original artwork.
// Usage: node scripts/mascot-art.js public/img
const fs = require('fs'), out = process.argv[2];
const B = '#8a6a3b', BD = '#6d5230', C = '#fff2d2', CO = '#f45a27', T = '#193138', INK = '#252424', G = '#11aa5e';
const blink = `<g fill="${B}"><circle cx="82" cy="76" r="13.5"/><circle cx="118" cy="76" r="13.5"/><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.93;0.955;0.98;1" dur="4.5s" repeatCount="indefinite"/></g>`;
const eyesOpen = (dx = 0, dy = 0) => `<circle cx="82" cy="76" r="13" fill="#fff"/><circle cx="118" cy="76" r="13" fill="#fff"/><circle cx="${84 + dx}" cy="${77 + dy}" r="6.5" fill="${INK}"/><circle cx="${120 + dx}" cy="${77 + dy}" r="6.5" fill="${INK}"/><circle cx="${86 + dx}" cy="${74 + dy}" r="2.2" fill="#fff"/><circle cx="${122 + dx}" cy="${74 + dy}" r="2.2" fill="#fff"/>${blink.replace('<g fill', '<g opacity="0" fill')}`;
const eyesHappy = `<circle cx="82" cy="76" r="13" fill="#fff"/><circle cx="118" cy="76" r="13" fill="#fff"/><path d="M75 78q7-9 14 0M111 78q7-9 14 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
const glasses = `<g fill="none" stroke="${T}" stroke-width="3.5"><circle cx="82" cy="76" r="15.5"/><circle cx="118" cy="76" r="15.5"/><path d="M97.5 76h5"/></g>`;
const cheeks = `<circle cx="66" cy="92" r="6" fill="${CO}" opacity=".28"/><circle cx="134" cy="92" r="6" fill="${CO}" opacity=".28"/>`;
const beak = (open) => open ? `<path d="M90 92q10-6 20 0l-10 9z" fill="${CO}"/><path d="M93 97q7 3 14 0l-7 10z" fill="#b8390d"/>` : `<path d="M90 92q10-6 20 0l-10 12z" fill="${CO}"/>`;
// A wing drawn from the shoulder (0,0) pointing right, with three feather tips.
const wing = (x, y, rot, flip) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${flip ? -1 : 1} 1)"><path d="M-4 -8q22-12 40-2q6 4 2 9q6 3 1 9q5 4-2 9q-22 8-38-4q-8-10-3-21z" fill="${BD}"/><path d="M6 2q14 3 26-1M5 11q13 4 25 1" stroke="${B}" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`;
const base = (eyes, beakOpen) => `
<ellipse cx="100" cy="186" rx="46" ry="6" fill="${INK}" opacity=".1"/>
<path d="M58 148l-30 12l8 6l-6 6l32-8z" fill="${BD}"/>
<path d="M88 172v10m-7 1h14M112 172v10m-7 1h14" stroke="${CO}" stroke-width="4" stroke-linecap="round" fill="none"/>
<ellipse cx="100" cy="126" rx="50" ry="52" fill="${B}"/>
<ellipse cx="100" cy="136" rx="34" ry="38" fill="${C}"/>
<path d="M88 128v9M100 124v10M112 128v9M94 146v8M106 146v8" stroke="${B}" stroke-width="3" stroke-linecap="round" opacity=".55"/>
<path d="M90 40q2-16 11-15q-2 8 2 11q7-10 14-5q-9 5-9 15z" fill="${BD}"/>
<circle cx="100" cy="78" r="42" fill="${B}"/>
<path d="M62 104q38 16 76 0l3 11q-41 17-82 0z" fill="${T}"/><path d="M118 112l14 26l-16-6l-6 12l-4-30z" fill="${T}"/><circle cx="116" cy="113" r="5" fill="${CO}"/>
${eyes}${glasses}${cheeks}${beak(beakOpen)}`;
const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${inner}</svg>\n`;
const L = (rot = 150) => wing(58, 124, rot);          // resting left wing
const R = (rot = 30) => wing(142, 124, rot);          // resting right wing
const check = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${G}"/><path d="M${x - r * 0.45} ${y}l${r * 0.33} ${r * 0.33}l${r * 0.6}-${r * 0.66}" stroke="#fff" stroke-width="${r * 0.25}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const poses = {
  hola: base(eyesOpen(), true) + L() + wing(144, 112, -62) + `<path d="M178 52q8 6 6 16M168 42q13 3 18 14" stroke="${CO}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  guia: base(eyesOpen(2, 0), false) + L() + wing(144, 120, -8) + `<path d="M182 98v0M176 116h18m-7-7l7 7l-7 7" stroke="${CO}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  espera: base(eyesOpen(0, -3), false) + L() + wing(138, 128, -100, true) + `<g fill="${T}"><circle cx="150" cy="34" r="5"/><circle cx="166" cy="26" r="6.5"/><circle cx="184" cy="16" r="8"/></g>`,
  docs: base(eyesOpen(0, 2), false) + `<g transform="rotate(8 100 150)"><rect x="72" y="126" width="56" height="50" rx="5" fill="#fff" stroke="${T}" stroke-width="3"/><path d="M82 140h36M82 150h36M82 160h22" stroke="${T}" stroke-width="3" stroke-linecap="round"/>${check(116, 164, 7)}</g>` + wing(52, 130, 15) + wing(148, 130, 165),
  fiesta: base(eyesHappy, true) + wing(56, 112, -118) + wing(144, 112, -62) + `<g><rect x="20" y="30" width="8" height="8" fill="${CO}" transform="rotate(20 24 34)"/><rect x="170" y="24" width="8" height="8" fill="${G}" transform="rotate(-15 174 28)"/><circle cx="40" cy="58" r="4" fill="#f2b400"/><circle cx="160" cy="56" r="4" fill="${CO}"/><rect x="60" y="14" width="7" height="7" fill="#2a8fa5"/><circle cx="140" cy="12" r="4" fill="#f2b400"/><path d="M12 84q6-4 10 2M178 84q6-6 10 0" stroke="${T}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`,
  ups: base(eyesOpen(0, 3), true) + wing(54, 118, 178) + wing(146, 118, 2) + `<path d="M68 62l16-7M132 62l-16-7" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M150 36q8 12 0 16q-8-4 0-16z" fill="#2a8fa5"/>`,
  ok: base(eyesHappy, false) + L() + wing(144, 114, -50) + check(172, 62, 20),
  pago: base(eyesOpen(2, 1), false) + L() + wing(144, 122, -15) + `<g transform="rotate(-10 166 96)"><rect x="140" y="78" width="54" height="36" rx="6" fill="#fff" stroke="${T}" stroke-width="3"/><rect x="140" y="86" width="54" height="8" fill="${T}"/><rect x="147" y="100" width="16" height="7" rx="2" fill="#f2b400"/></g>`,
  firma: base(eyesOpen(1, 3), false) + L() + `<path d="M118 176q14-12 24-2t20-6t14 2" stroke="${T}" stroke-width="3" fill="none" stroke-linecap="round"/>` + wing(146, 126, 35) + `<g transform="rotate(35 160 140)"><rect x="156" y="104" width="8" height="46" rx="3" fill="${CO}"/><path d="M156 150h8l-4 10z" fill="${INK}"/></g>`,
  lupa: base(eyesOpen(3, 0), false) + L() + wing(144, 122, -25) + `<g><circle cx="168" cy="78" r="18" fill="#dff1f5" stroke="${T}" stroke-width="5"/><path d="M156 92l-10 14" stroke="${T}" stroke-width="7" stroke-linecap="round"/><path d="M160 72q6-8 14-4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>`,
};
for (const [k, v] of Object.entries(poses)) fs.writeFileSync(`${out}/mascota-${k}.svg`, svg(v));
// Just the face, for small buttons.
fs.writeFileSync(`${out}/mascota-cara.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="46 22 108 108"><path d="M90 40q2-16 11-15q-2 8 2 11q7-10 14-5q-9 5-9 15z" fill="${BD}"/><circle cx="100" cy="78" r="42" fill="${B}"/>${eyesOpen()}${glasses}${cheeks}${beak(true)}</svg>\n`);
