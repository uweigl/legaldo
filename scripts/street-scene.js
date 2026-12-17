// Draws the home page's street scene: a Santo Domingo colonial street where one window is always lit, with Leo
// at his desk. One file per time of day (public/img/calle-<phase>.svg); app.js shows the visitor's own hour.
// The lit window is the point: the digital office never closes. Run: node scripts/street-scene.js
const fs = require('fs');
const path = require('path');

const PHASES = {
  alba: { sky: ['#f3b9a0', '#fde6cc'], shade: 0.18, glow: 0.55, lamp: true, sun: { x: 92, y: 150, r: 26, c: ['#fff3d6', '#ffc58a'] } },
  dia: { sky: ['#7fcbdc', '#e4f5f7'], shade: 0, glow: 0.3, lamp: false, sun: { x: 520, y: 70, r: 30, c: ['#fff6d2', '#ffd060'] } },
  tarde: { sky: ['#e9845e', '#fbd08a'], shade: 0.22, glow: 0.6, lamp: true, sun: { x: 540, y: 150, r: 28, c: ['#ffe9b8', '#ff9d4d'] } },
  noche: { sky: ['#0c2447', '#24497c'], shade: 0.5, glow: 0.95, lamp: true, moon: true },
};

// A window with louvred shutters; the slats are drawn as lines
const shutters = (x, y, w, h, c) => {
  const half = w / 2, slats = [];
  for (let yy = y + 8; yy < y + h - 4; yy += 7) slats.push(`M${x + 4} ${yy}h${half - 7}M${x + half + 3} ${yy}h${half - 7}`);
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}"/><path d="${slats.join('')}" stroke="#000" stroke-opacity=".18" stroke-width="2"/><path d="M${x + half} ${y}v${h}" stroke="#000" stroke-opacity=".25" stroke-width="2"/>`;
};
const door = (x, y, w, h) => `<path d="M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}Z" fill="#6b3f2a"/><path d="M${x + w / 2} ${y + 4}V${y + h}" stroke="#4a2a1b" stroke-width="2"/><path d="M${x - 6} ${y + h}V${y + w / 2}a${w / 2 + 6} ${w / 2 + 6} 0 0 1 ${w + 12} 0V${y + h}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="4"/>`;
const rail = (x, y, w) => {
  let bars = '';
  for (let xx = x + 6; xx < x + w; xx += 8) bars += `M${xx} ${y}v22`;
  return `<rect x="${x - 6}" y="${y + 22}" width="${w + 12}" height="5" fill="#2b2b33"/><path d="M${x} ${y}h${w}${bars}" stroke="#2b2b33" stroke-width="2.4" fill="none"/>`;
};

const scene = (p) => {
  const P = PHASES[p];
  const stars = P.moon ? [[60, 40], [140, 80], [250, 30], [330, 60], [430, 36], [520, 90], [580, 30], [200, 110], [470, 120]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.4 : 2}" fill="#fff" opacity="${i % 2 ? 0.7 : 0.95}"/>`).join('') : '';
  const sky = P.moon
    ? `${stars}<circle cx="500" cy="78" r="40" fill="#f4f1e4" opacity=".12"/><path d="M500 52a26 26 0 1 0 22 40a22 22 0 1 1-22-40Z" fill="#f4f1e4"/>`
    : `<circle cx="${P.sun.x}" cy="${P.sun.y}" r="${P.sun.r * 1.9}" fill="url(#sunHalo)"/><circle cx="${P.sun.x}" cy="${P.sun.y}" r="${P.sun.r}" fill="url(#sun)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400" aria-hidden="true">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sky[0]}"/><stop offset="1" stop-color="${P.sky[1]}"/></linearGradient>
${P.sun ? `<radialGradient id="sun" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="${P.sun.c[0]}"/><stop offset="1" stop-color="${P.sun.c[1]}"/></radialGradient><radialGradient id="sunHalo"><stop offset=".5" stop-color="${P.sun.c[0]}" stop-opacity=".55"/><stop offset="1" stop-color="${P.sun.c[0]}" stop-opacity="0"/></radialGradient>` : ''}
<linearGradient id="lit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1c2"/><stop offset="1" stop-color="#ffb347"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".9"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
<linearGradient id="street" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cdb99a"/><stop offset="1" stop-color="#a8916f"/></linearGradient>
</defs>
<rect width="600" height="400" fill="url(#sky)"/>
${sky}
<g>
<path d="M0 124h196v236H0Z" fill="#e8b04b"/><path d="M0 116h200v12H0Z" fill="#f4cf86"/><path d="M0 330h196v30H0Z" fill="#b98a3c"/>
<path d="M196 92h228v268H196Z" fill="#e07a5f"/><path d="M190 84h240v12H190Z" fill="#f2a58c"/><path d="M196 330h228v30H196Z" fill="#a9533d"/>
<path d="M424 132h176v228H424Z" fill="#5fb7c6"/><path d="M420 124h180v12H420Z" fill="#9ad6e0"/><path d="M424 330h176v30H424Z" fill="#3c8796"/>
${shutters(34, 160, 52, 76, '#2f6b5a')}${shutters(112, 160, 52, 76, '#2f6b5a')}${rail(28, 214, 142)}
<g fill="#d6337a"><circle cx="40" cy="210" r="9"/><circle cx="52" cy="204" r="8"/><circle cx="160" cy="208" r="9"/><circle cx="148" cy="203" r="7"/></g><g fill="#3f8a4f"><circle cx="30" cy="214" r="6"/><circle cx="168" cy="214" r="6"/></g>
${door(70, 262, 56, 68)}
${shutters(222, 148, 46, 84, '#25557a')}
${shutters(462, 170, 48, 70, '#f3efe4')}${shutters(530, 170, 48, 70, '#f3efe4')}
${door(282, 256, 56, 74)}${door(490, 262, 54, 68)}
</g>
${P.shade ? `<path d="M0 116H190V84H430V124H600V360H0Z" fill="#0b1f3d" opacity="${P.shade}"/>` : ''}
<ellipse cx="335" cy="190" rx="${110 + P.glow * 40}" ry="${90 + P.glow * 30}" fill="url(#glow)" opacity="${P.glow}"/>
<g>
<rect x="290" y="136" width="90" height="100" rx="3" fill="url(#lit)"/>
<path d="M290 236h90" stroke="#5a3a1e" stroke-width="3"/>
<path d="M352 226v-38l14-10" stroke="#4a2f18" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M358 172l18-6 4 12-18 6Z" fill="#4a2f18"/><ellipse cx="372" cy="186" rx="14" ry="6" fill="#fff8de" opacity=".85"/>
<g fill="#5a3a1e"><ellipse cx="322" cy="214" rx="20" ry="22"/><ellipse cx="322" cy="185" rx="19" ry="16"/><path d="M308 176l-9-11 14 4ZM336 176l9-11-14 4Z"/></g><ellipse cx="322" cy="216" rx="11" ry="14" fill="#8a5d34"/><path d="M319 192h6l-3 5Z" fill="#e9b13c"/>
<g fill="none" stroke="#fff1c2" stroke-width="2.4"><circle cx="315" cy="184" r="6"/><circle cx="330" cy="184" r="6"/><path d="M321 184h3"/></g>
<rect x="306" y="220" width="40" height="5" rx="1" fill="#fff8de" opacity=".9"/>
<path d="M290 136h90v100h-90Z" fill="none" stroke="#f2a58c" stroke-width="7"/><path d="M335 136v100" stroke="#f2a58c" stroke-width="2" opacity=".5"/>
${rail(284, 236, 102)}
</g>
<g><path d="M228 252h40v-6" stroke="#2b2b33" stroke-width="2.4" fill="none"/><rect x="212" y="256" width="58" height="30" rx="5" fill="#002d62"/><rect x="215" y="259" width="52" height="24" rx="3" fill="none" stroke="#e9b13c" stroke-width="1.4"/><text x="241" y="277" text-anchor="middle" font-family="Georgia,serif" font-size="15" font-weight="700" fill="#ffd470">24/7</text></g>
<g><path d="M444 360V246" stroke="#22262e" stroke-width="5"/><path d="M432 246h24l-4-22h-16Z" fill="#22262e"/><path d="M436 244h16l-3-16h-10Z" fill="${P.lamp ? '#ffe39a' : '#cfd6dc'}"/>${P.lamp ? '<circle cx="444" cy="236" r="34" fill="url(#glow)" opacity=".7"/>' : ''}</g>
<path d="M0 360h600v40H0Z" fill="url(#street)"/>
<g fill="#8f7a5c" opacity=".55"><ellipse cx="40" cy="372" rx="16" ry="4"/><ellipse cx="110" cy="384" rx="18" ry="4"/><ellipse cx="190" cy="370" rx="15" ry="4"/><ellipse cx="270" cy="388" rx="19" ry="4"/><ellipse cx="350" cy="373" rx="16" ry="4"/><ellipse cx="430" cy="386" rx="18" ry="4"/><ellipse cx="510" cy="371" rx="16" ry="4"/><ellipse cx="575" cy="389" rx="15" ry="4"/></g>
${P.shade ? `<path d="M0 360h600v40H0Z" fill="#0b1f3d" opacity="${P.shade * 0.8}"/>` : ''}
<path d="M290 360h90l30 40H260Z" fill="#ffd27a" opacity="${P.glow * 0.25}"/>
</svg>
`;
};

for (const p of Object.keys(PHASES)) fs.writeFileSync(path.join(__dirname, '..', 'public', 'img', `calle-${p}.svg`), scene(p));
console.log('wrote', Object.keys(PHASES).map((p) => `calle-${p}.svg`).join(', '));
