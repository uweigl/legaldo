// Lía, a cigua palmera (the Dominican national bird). Original artwork.
const fs = require('fs'), out = process.argv[2];
const B = '#8a6a3b', BD = '#6d5230', C = '#fff2d2', CO = '#f45a27', T = '#193138', INK = '#252424';
const eyesOpen = (dx = 0, dy = 0) => `<circle cx="82" cy="76" r="13" fill="#fff"/><circle cx="118" cy="76" r="13" fill="#fff"/><circle cx="${84 + dx}" cy="${77 + dy}" r="6.5" fill="${INK}"/><circle cx="${120 + dx}" cy="${77 + dy}" r="6.5" fill="${INK}"/><circle cx="${86 + dx}" cy="${74 + dy}" r="2.2" fill="#fff"/><circle cx="${122 + dx}" cy="${74 + dy}" r="2.2" fill="#fff"/>`;
const eyesHappy = `<circle cx="82" cy="76" r="13" fill="#fff"/><circle cx="118" cy="76" r="13" fill="#fff"/><path d="M75 78q7-9 14 0M111 78q7-9 14 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
const glasses = `<g fill="none" stroke="${T}" stroke-width="3.5"><circle cx="82" cy="76" r="15.5"/><circle cx="118" cy="76" r="15.5"/><path d="M97.5 76h5"/></g>`;
const beak = (open) => open ? `<path d="M90 92q10-6 20 0l-10 9z" fill="${CO}"/><path d="M93 97q7 3 14 0l-7 10z" fill="#b8390d"/>` : `<path d="M90 92q10-6 20 0l-10 12z" fill="${CO}"/>`;
const wing = (x, y, rot, flip) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${flip ? -1 : 1} 1)"><path d="M0 0q26-10 34 12q4 14-10 20q-22 4-28-14q-3-10 4-18z" fill="${BD}"/><path d="M8 14q10 4 18 0M6 22q10 4 16 1" stroke="${B}" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`;
const base = (eyes, beakOpen) => `
<ellipse cx="100" cy="186" rx="46" ry="6" fill="${INK}" opacity=".1"/>
<path d="M56 150l-26 16l30-2z" fill="${BD}"/>
<path d="M88 172v10m-6 0h12M112 172v10m-6 0h12" stroke="${CO}" stroke-width="4" stroke-linecap="round" fill="none"/>
<ellipse cx="100" cy="126" rx="50" ry="52" fill="${B}"/>
<ellipse cx="100" cy="136" rx="34" ry="38" fill="${C}"/>
<path d="M88 128v9M100 124v10M112 128v9M94 146v8M106 146v8" stroke="${B}" stroke-width="3" stroke-linecap="round" opacity=".55"/>
<path d="M92 38q4-14 12-12q-2 8 2 10q6-8 12-4q-8 6-8 14z" fill="${BD}"/>
<circle cx="100" cy="78" r="42" fill="${B}"/>
<path d="M62 104q38 16 76 0l3 11q-41 17-82 0z" fill="${T}"/><path d="M118 112l14 26l-16-6l-6 12l-4-30z" fill="${T}"/><circle cx="116" cy="113" r="5" fill="${CO}"/>
${eyes}${glasses}${beak(beakOpen)}`;
const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img">${inner}</svg>\n`;
const poses = {
  hola: base(eyesOpen(), true) + wing(52, 118, 20, true) + `<g transform="rotate(-18 150 110)">${wing(146, 78, -70)}</g><path d="M176 50q8 4 8 14M166 42q12 2 18 12" stroke="${CO}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  guia: base(eyesOpen(2, 0), false) + wing(52, 118, 20, true) + wing(142, 108, -28) + `<path d="M176 104h16m-7-7l7 7l-7 7" stroke="${CO}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  espera: base(eyesOpen(0, -3), false) + wing(52, 118, 20, true) + wing(148, 122, 40) + `<g fill="${T}"><circle cx="150" cy="34" r="5"/><circle cx="166" cy="26" r="6.5"/><circle cx="184" cy="16" r="8"/></g>`,
  docs: base(eyesOpen(0, 2), false) + `<g transform="rotate(8 100 150)"><rect x="72" y="126" width="56" height="50" rx="5" fill="#fff" stroke="${T}" stroke-width="3"/><path d="M82 140h36M82 150h36M82 160h22" stroke="${T}" stroke-width="3" stroke-linecap="round"/><circle cx="116" cy="164" r="7" fill="#11aa5e"/><path d="M112.5 164l2.5 2.5l4.5-5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></g>` + wing(48, 132, 40, true) + wing(152, 132, -40),
  fiesta: base(eyesHappy, true) + `<g transform="rotate(20 50 100)">${wing(54, 76, 70, true)}</g><g transform="rotate(-20 150 100)">${wing(146, 76, -70)}</g><g><rect x="20" y="30" width="8" height="8" fill="${CO}" transform="rotate(20 24 34)"/><rect x="170" y="24" width="8" height="8" fill="#11aa5e" transform="rotate(-15 174 28)"/><circle cx="40" cy="58" r="4" fill="#f2b400"/><circle cx="160" cy="52" r="4" fill="${CO}"/><rect x="60" y="14" width="7" height="7" fill="#2a8fa5"/><circle cx="140" cy="12" r="4" fill="#f2b400"/><path d="M14 80q6-4 10 2M178 78q6-6 10 0" stroke="${T}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`,
  ups: base(eyesOpen(0, 3), true) + wing(40, 112, 0, true) + wing(160, 112, 0) + `<path d="M68 62l16-7M132 62l-16-7" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M150 38q8 12 0 16q-8-4 0-16z" fill="#2a8fa5"/>`,
};
for (const [k, v] of Object.entries(poses)) fs.writeFileSync(`${out}/mascota-${k}.svg`, svg(v));
