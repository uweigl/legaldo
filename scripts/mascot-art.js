// Leo, the LegalDO guide. Original artwork; every pose carries its own animation.
// Usage: node scripts/mascot-art.js public/img
const fs = require('fs'), out = process.argv[2];
const B = '#8a6a3b', BD = '#6d5230', C = '#fff2d2', CO = '#f45a27', T = '#193138', INK = '#252424', G = '#11aa5e';
// Shading that gives the flat shapes volume: light from the upper left, soft shadow underneath.
const defs = `<defs>
<radialGradient id="gB" cx=".34" cy=".26" r=".85"><stop offset="0" stop-color="#b3905a"/><stop offset=".5" stop-color="${B}"/><stop offset="1" stop-color="#5f4525"/></radialGradient>
<radialGradient id="gC" cx=".4" cy=".25" r=".9"><stop offset="0" stop-color="#fffdf6"/><stop offset=".55" stop-color="${C}"/><stop offset="1" stop-color="#e3cd98"/></radialGradient>
<linearGradient id="gW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#84653a"/><stop offset="1" stop-color="#4f3a1c"/></linearGradient>
<linearGradient id="gK" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a55"/><stop offset="1" stop-color="#d13f15"/></linearGradient>
<linearGradient id="gT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f5560"/><stop offset="1" stop-color="#0f2026"/></linearGradient>
<radialGradient id="gE" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dbe6e8"/></radialGradient>
<radialGradient id="gG" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#3fd98c"/><stop offset="1" stop-color="#0b8a4a"/></radialGradient>
<filter id="fS" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="fD" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx="1.5" dy="3" stdDeviation="2" flood-color="#000" flood-opacity=".28"/></filter>
</defs>`;
const lids = `<g class="lid" opacity="0" fill="#98773f"><circle cx="82" cy="76" r="13.5"/><circle cx="118" cy="76" r="13.5"/></g>`;
const eyesOpen = (dx = 0, dy = 0) => `<circle cx="82" cy="76" r="13" fill="url(#gE)"/><circle cx="118" cy="76" r="13" fill="url(#gE)"/><g class="pu"><circle cx="${84 + dx}" cy="${77 + dy}" r="6.5" fill="${INK}"/><circle cx="${120 + dx}" cy="${77 + dy}" r="6.5" fill="${INK}"/><circle cx="${86 + dx}" cy="${74 + dy}" r="2.2" fill="#fff"/><circle cx="${122 + dx}" cy="${74 + dy}" r="2.2" fill="#fff"/></g>${lids}`;
const eyesHappy = `<circle cx="82" cy="76" r="13" fill="url(#gE)"/><circle cx="118" cy="76" r="13" fill="url(#gE)"/><path d="M75 78q7-9 14 0M111 78q7-9 14 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
const glasses = `<g fill="none" stroke="#0b1a1f" stroke-width="3.5" opacity=".25" transform="translate(1 2.5)"><circle cx="82" cy="76" r="15.5"/><circle cx="118" cy="76" r="15.5"/></g><g fill="none" stroke="url(#gT)" stroke-width="3.8"><circle cx="82" cy="76" r="15.5"/><circle cx="118" cy="76" r="15.5"/><path d="M97.5 76h5"/></g><path d="M71 70q3-7 10-8M107 70q3-7 10-8" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".7"/>`;
const cheeks = `<circle cx="66" cy="92" r="6" fill="${CO}" opacity=".28"/><circle cx="134" cy="92" r="6" fill="${CO}" opacity=".28"/>`;
const beak = (open) => open ? `<path d="M90 92q10-6 20 0l-10 9z" fill="url(#gK)"/><path class="jaw" d="M93 97q7 3 14 0l-7 10z" fill="#a8320b"/><path d="M94 92q6-3 11-1" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".6"/>` : `<path d="M90 92q10-6 20 0l-10 12z" fill="url(#gK)"/><path d="M94 92q6-3 11-1" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".6"/>`;
// A wing drawn from the shoulder, with three feather tips. `cls` names it for animation.
const wing = (x, y, rot, cls, flip) => `<g class="${cls}" style="transform-origin:${x}px ${y}px"><g transform="translate(${x} ${y}) rotate(${rot}) scale(${flip ? -1 : 1} 1)"><path d="M-4 -8q22-12 40-2q6 4 2 9q6 3 1 9q5 4-2 9q-22 8-38-4q-8-10-3-21z" fill="url(#gW)" filter="url(#fD)"/><path d="M0 -6q16-8 30-2" stroke="#b3905a" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/><path d="M6 2q14 3 26-1M5 11q13 4 25 1" stroke="${B}" stroke-width="2.5" fill="none" stroke-linecap="round"/></g></g>`;
const head = (eyes, beakOpen) => `<g class="head"><path class="tuft tl" d="M64 58q-10-22-2-34q8 8 22 14z" fill="url(#gW)"/><path class="tuft tr" d="M136 58q10-22 2-34q-8 8-22 14z" fill="url(#gW)"/><path d="M66 50q-4-12-1-20M134 50q4-12 1-20" stroke="#b3905a" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/><circle cx="100" cy="78" r="42" fill="url(#gB)"/><ellipse cx="82" cy="50" rx="16" ry="7" fill="#fff" opacity=".16" transform="rotate(-24 82 50)"/>${eyes}${glasses}${cheeks}${beak(beakOpen)}</g>`;
const body = `
<path class="tail" d="M58 148l-30 12l8 6l-6 6l32-8z" fill="${BD}"/>
<path d="M88 172v10m-7 1h14M112 172v10m-7 1h14" stroke="${CO}" stroke-width="4" stroke-linecap="round" fill="none"/>
<g class="torso"><ellipse cx="100" cy="126" rx="50" ry="52" fill="url(#gB)"/>
<ellipse cx="100" cy="136" rx="34" ry="38" fill="url(#gC)"/><ellipse cx="100" cy="112" rx="40" ry="10" fill="#000" opacity=".12"/>
<path d="M88 128v9M100 124v10M112 128v9M94 146v8M106 146v8" stroke="${B}" stroke-width="3" stroke-linecap="round" opacity=".55"/></g>`;
const scarf = `<path d="M62 104q38 16 76 0l3 11q-41 17-82 0z" fill="url(#gT)"/><path d="M66 106q34 12 68 0" stroke="#5d8a96" stroke-width="1.6" fill="none" opacity=".6"/><path class="knot" d="M118 112l14 26l-16-6l-6 12l-4-30z" fill="url(#gT)" filter="url(#fD)"/><circle cx="116" cy="113" r="5.5" fill="url(#gK)"/><circle cx="114.5" cy="111.5" r="1.6" fill="#fff" opacity=".7"/>`;
const shadow = `<ellipse class="shadow" cx="100" cy="187" rx="48" ry="7" fill="#000" opacity=".28" filter="url(#fS)"/>`;
const check = (x, y, r) => `<g class="chk" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="url(#gG)" filter="url(#fD)"/><path d="M${x - r * 0.45} ${y}l${r * 0.33} ${r * 0.33}l${r * 0.6}-${r * 0.66}" stroke="#fff" stroke-width="${r * 0.25}" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const Lw = (rot = 150) => wing(58, 124, rot, 'wl');
// Shared motion: blinking, breathing, a swaying tail and scarf. Per-pose motion is added below.
const common = `
.lid{animation:blink 4.6s infinite}
@keyframes blink{0%,92%,100%{opacity:0}94%,97%{opacity:1}}
.bird{transform-origin:100px 184px;animation:breathe 3.4s ease-in-out infinite}
@keyframes breathe{50%{transform:scale(1.012,.988)}}
.tail{transform-origin:58px 152px;animation:tail 2.8s ease-in-out infinite}
@keyframes tail{50%{transform:rotate(7deg)}}
.knot{transform-origin:116px 113px;animation:knot 3.4s ease-in-out infinite}
@keyframes knot{50%{transform:rotate(-6deg)}}
.tl{transform-origin:70px 52px;animation:earl 3.8s ease-in-out infinite}.tr{transform-origin:130px 52px;animation:earr 3.8s ease-in-out infinite}@keyframes earl{0%,80%,100%{transform:none}86%,94%{transform:rotate(-12deg)}90%{transform:rotate(4deg)}}@keyframes earr{0%,80%,100%{transform:none}86%,94%{transform:rotate(12deg)}90%{transform:rotate(-4deg)}}`;
const svg = (css, inner, over = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><style>@media (prefers-reduced-motion:no-preference){${(common + css).replace(/\n/g, '')}}</style>${defs}${shadow}<g class="bird">${inner}</g>${over}</svg>\n`;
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
    bird(eyesOpen(0, -3), false, Lw() + wing(138, 128, -100, 'wr', true)), `<g fill="${T}"><circle class="d1" cx="150" cy="34" r="5"/><circle class="d2" cx="166" cy="26" r="6.5"/><circle class="d3" cx="184" cy="16" r="8"/></g>`),
  // Documents: the sheet bobs and its lines are checked off.
  docs: svg(`.doc{transform-origin:100px 150px;animation:hold 2.2s ease-in-out infinite}@keyframes hold{50%{transform:translateY(-3px) rotate(-2deg)}}.chk{animation:pop 2.2s ease-in-out infinite}@keyframes pop{0%,45%{transform:scale(0)}60%{transform:scale(1.3)}70%,100%{transform:scale(1)}}.ln{stroke-dasharray:40;animation:ln 2.2s ease-in-out infinite}@keyframes ln{0%{stroke-dashoffset:40}45%,100%{stroke-dashoffset:0}}`,
    bird(eyesOpen(0, 2), false, '', `<g class="doc"><g transform="rotate(8 100 150)"><rect x="72" y="126" width="56" height="50" rx="5" fill="#fff" stroke="${T}" stroke-width="3" filter="url(#fD)"/><path class="ln" d="M82 140h36M82 150h36M82 160h22" stroke="${T}" stroke-width="3" stroke-linecap="round"/>${check(116, 164, 7)}</g></g>` + wing(52, 130, 15, 'wl') + wing(148, 130, 165, 'wr'))),
  // Celebration: she hops, flaps both wings and confetti falls.
  fiesta: svg(`.bird{animation:hop .7s ease-in-out infinite}@keyframes hop{0%,100%{transform:none}45%{transform:translateY(-12px) scale(.98,1.03)}}.shadow{transform-origin:100px 186px;animation:sh .7s ease-in-out infinite}@keyframes sh{45%{transform:scale(.8)}}.wl{animation:flapl .35s ease-in-out infinite}.wr{animation:flapr .35s ease-in-out infinite}@keyframes flapl{50%{transform:rotate(16deg)}}@keyframes flapr{50%{transform:rotate(-16deg)}}.cf>*{animation:fall 1.8s linear infinite}.cf>:nth-child(2n){animation-delay:.6s}.cf>:nth-child(3n){animation-delay:1.1s}@keyframes fall{0%{transform:translateY(-30px) rotate(0);opacity:0}15%{opacity:1}100%{transform:translateY(150px) rotate(300deg);opacity:0}}`,
    bird(eyesHappy, true, wing(56, 112, -118, 'wl') + wing(144, 112, -62, 'wr')),
    `<g class="cf"><rect x="20" y="20" width="8" height="8" fill="${CO}"/><rect x="170" y="14" width="8" height="8" fill="${G}"/><circle cx="40" cy="28" r="4" fill="#f2b400"/><circle cx="160" cy="26" r="4" fill="${CO}"/><rect x="60" y="8" width="7" height="7" fill="#2a8fa5"/><circle cx="140" cy="10" r="4" fill="#f2b400"/><rect x="104" y="4" width="7" height="7" fill="${G}"/><circle cx="84" cy="16" r="3.5" fill="#2a8fa5"/></g>`),
  // Something went wrong: a little shiver and a falling sweat drop.
  ups: svg(`.bird{animation:shiver .28s linear infinite}@keyframes shiver{0%,100%{transform:translateX(-1.5px)}50%{transform:translateX(1.5px)}}.fx{animation:drop 1.4s ease-in infinite}@keyframes drop{0%{transform:none;opacity:0}20%{opacity:1}100%{transform:translateY(26px);opacity:0}}.wl{animation:flapl 1s ease-in-out infinite}.wr{animation:flapr 1s ease-in-out infinite}@keyframes flapl{50%{transform:rotate(10deg)}}@keyframes flapr{50%{transform:rotate(-10deg)}}`,
    bird(eyesOpen(0, 3), true, wing(54, 118, 178, 'wl') + wing(146, 118, 2, 'wr'), `<path d="M68 62l16-7M132 62l-16-7" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`), `<path class="fx" d="M150 36q8 12 0 16q-8-4 0-16z" fill="#2a8fa5"/>`),
  // Approval: a nod and a tick that pops.
  ok: svg(`.head{transform-origin:100px 118px;animation:nod 1.3s ease-in-out infinite}@keyframes nod{0%,100%{transform:none}30%{transform:rotate(-3deg) translateY(3px)}}.chk{animation:pulse 1.3s ease-in-out infinite}@keyframes pulse{0%,100%{transform:scale(1)}30%{transform:scale(1.18)}}.wr{animation:up 1.3s ease-in-out infinite}@keyframes up{30%{transform:rotate(-10deg)}}`,
    bird(eyesHappy, false, Lw() + wing(144, 114, -50, 'wr')), check(172, 62, 20)),
  // Payment: the card tilts and a shine crosses it.
  pago: svg(`.card{transform-origin:166px 96px;animation:card 1.8s ease-in-out infinite}@keyframes card{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(6deg) translateY(-3px)}}.chip{animation:chip 1.8s ease-in-out infinite}@keyframes chip{50%{fill:#ffe08a}}.pu{animation:look 3s ease-in-out infinite}@keyframes look{50%{transform:translate(2px,1px)}}`,
    bird(eyesOpen(2, 1), false, Lw() + wing(144, 122, -15, 'wr')), `<g class="card"><g transform="rotate(-10 166 96)"><rect x="140" y="78" width="54" height="36" rx="6" fill="#fff" stroke="${T}" stroke-width="3" filter="url(#fD)"/><rect x="140" y="86" width="54" height="8" fill="${T}"/><rect class="chip" x="147" y="100" width="16" height="7" rx="2" fill="#f2b400"/></g></g>`),
  // Signing: the pen moves and the signature draws itself.
  firma: svg(`.sig{stroke-dasharray:90;animation:sig 2.6s ease-in-out infinite}@keyframes sig{0%{stroke-dashoffset:90}70%,100%{stroke-dashoffset:0}}.pen{animation:pen 2.6s ease-in-out infinite}@keyframes pen{0%{transform:translate(-40px,2px)}18%{transform:translate(-28px,-6px)}36%{transform:translate(-16px,4px)}54%{transform:translate(-6px,-4px)}70%,100%{transform:none}}.pu{animation:read 2.6s ease-in-out infinite}@keyframes read{0%{transform:translate(-2px,1px)}70%,100%{transform:translate(2px,1px)}}`,
    bird(eyesOpen(1, 3), false, Lw()), `<path class="sig" d="M118 176q14-12 24-2t20-6t14 2" stroke="${T}" stroke-width="3" fill="none" stroke-linecap="round"/><g class="pen">${wing(146, 126, 35, 'wr')}<g transform="rotate(35 160 140)"><rect x="156" y="104" width="8" height="46" rx="3" fill="${CO}"/><path d="M156 150h8l-4 10z" fill="${INK}"/></g></g>`),
  // Searching: the magnifying glass sweeps and the eyes follow it.
  lupa: svg(`.glass{animation:scan 2.4s ease-in-out infinite}@keyframes scan{0%,100%{transform:translate(-6px,4px)}50%{transform:translate(8px,-6px)}}.pu{animation:follow 2.4s ease-in-out infinite}@keyframes follow{0%,100%{transform:translate(0,1px)}50%{transform:translate(3px,-2px)}}`,
    bird(eyesOpen(3, 0), false, Lw()), `<g class="glass">${wing(144, 122, -25, 'wr')}<circle cx="168" cy="78" r="18" fill="url(#gE)" stroke="url(#gT)" stroke-width="5" filter="url(#fD)"/><path d="M156 92l-10 14" stroke="${T}" stroke-width="7" stroke-linecap="round"/><path d="M160 72q6-8 14-4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>`),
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
  `<svg class="lia-face" viewBox="44 16 112 112" width="44" height="44" aria-hidden="true" focusable="false">${defs}${head(eyesOpen(), true).replace('class="pu"', 'class="pu" data-lia-eyes')}</svg>\n`);
// Just the face, for small buttons: it blinks and looks around.
fs.writeFileSync(`${out}/mascota-cara.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="44 16 112 112"><style>@media (prefers-reduced-motion:no-preference){.lid{animation:blink 4.6s infinite}@keyframes blink{0%,92%,100%{opacity:0}94%,97%{opacity:1}}.pu{animation:look 6s ease-in-out infinite}@keyframes look{0%,40%,100%{transform:none}50%,60%{transform:translateX(-3px)}70%,85%{transform:translateX(3px)}}}</style>${defs}${head(eyesOpen(), true)}</svg>\n`);
