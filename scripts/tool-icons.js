// Writes public/img/tool-*.svg: the free-tool icon family.
// One cream medallion with a brass ring, one subject per tool, light from the upper left.
// Run: node scripts/tool-icons.js
'use strict';
const fs = require('fs');
const path = require('path');

const N = '#0b2a55'; // outline navy
const r1 = (n) => Math.round(n * 100) / 100;

const DEFS = {
  pd: '<radialGradient id="pd" cx=".34" cy=".26" r=".9"><stop offset="0" stop-color="#fffefa"/><stop offset=".55" stop-color="#f7f0e0"/><stop offset="1" stop-color="#dfd1b2"/></radialGradient>',
  rg: '<linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4dc84"/><stop offset=".45" stop-color="#d4af37"/><stop offset="1" stop-color="#8f6620"/></linearGradient>',
  pp: '<linearGradient id="pp" x1="0" y1="0" x2=".55" y2="1"><stop offset="0" stop-color="#fffdf7"/><stop offset=".6" stop-color="#fbf6e8"/><stop offset="1" stop-color="#e9dcbf"/></linearGradient>',
  br: '<linearGradient id="br" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#f8e29a"/><stop offset=".35" stop-color="#e9c35a"/><stop offset=".7" stop-color="#d4af37"/><stop offset="1" stop-color="#a87b2a"/></linearGradient>',
  rd: '<radialGradient id="rd" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="#f26b78"/><stop offset=".5" stop-color="#ce1126"/><stop offset="1" stop-color="#7d0718"/></radialGradient>',
  bg: '<linearGradient id="bg" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#e2404d"/><stop offset=".5" stop-color="#b30f22"/><stop offset="1" stop-color="#7a0b1c"/></linearGradient>',
  lr: '<linearGradient id="lr" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#d4f1f7"/><stop offset=".4" stop-color="#8fd3e2"/><stop offset=".75" stop-color="#74bdd6"/><stop offset="1" stop-color="#3f8fb0"/></linearGradient>',
  gl: '<linearGradient id="gl" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#f4fbfd"/><stop offset="1" stop-color="#bfe6ef"/></linearGradient>',
  nv: '<linearGradient id="nv" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#3c5f92"/><stop offset=".5" stop-color="#1f3b63"/><stop offset="1" stop-color="#002d62"/></linearGradient>',
  mh: '<linearGradient id="mh" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#a65a3b"/><stop offset=".55" stop-color="#743220"/><stop offset="1" stop-color="#4a1d12"/></linearGradient>',
  sh: '<filter id="sh" x="-25%" y="-25%" width="150%" height="160%"><feDropShadow dx=".4" dy="1.3" stdDeviation=".9" flood-color="#2a1f0e" flood-opacity=".3"/></filter>',
};

// ---- shared pieces -------------------------------------------------------
const seal = (cx, cy, r, mark = 'check') => {
  const pts = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const rr = i % 2 ? r * 0.9 : r;
    pts.push(`${r1(cx + rr * Math.cos(a))} ${r1(cy + rr * Math.sin(a))}`);
  }
  const k = r / 6;
  const glyph = mark === 'check'
    ? `<path d="M${r1(cx - 2.4 * k)} ${r1(cy + 0.1 * k)}l${r1(1.7 * k)} ${r1(1.8 * k)} ${r1(3.2 * k)}-${r1(3.6 * k)}" stroke="#fde3e6" stroke-width="${r1(1.5 * k)}" fill="none"/>`
    : '';
  return `<path d="M${pts.join('L')}Z" fill="url(#rd)" stroke="#7d0718" stroke-width=".6"/>`
    + `<circle cx="${cx}" cy="${cy}" r="${r1(r * 0.66)}" fill="none" stroke="#8a0a1c" stroke-width=".7" opacity=".8"/>`
    + glyph
    + `<ellipse cx="${r1(cx - r * 0.35)}" cy="${r1(cy - r * 0.42)}" rx="${r1(r * 0.32)}" ry="${r1(r * 0.16)}" fill="#fff" opacity=".45" transform="rotate(-30 ${r1(cx - r * 0.35)} ${r1(cy - r * 0.42)})" stroke="none"/>`;
};
const coin = (cx, cy, r) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#br)" stroke="#7a5418" stroke-width=".9"/>`
  + `<circle cx="${cx}" cy="${cy}" r="${r1(r - 1.5)}" fill="none" stroke="#8f6620" stroke-width=".6" stroke-dasharray=".6 .9"/>`
  + `<text x="${cx}" y="${r1(cy + r * 0.42)}" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="${r1(r * 1.25)}" fill="#6e4a12" stroke="none">$</text>`
  + `<path d="M${r1(cx - r * 0.75)} ${r1(cy - r * 0.2)}a${r1(r * 0.8)} ${r1(r * 0.8)} 0 0 1 ${r1(r * 0.6)}-${r1(r * 0.55)}" stroke="#fff6d2" stroke-width=".9" fill="none" opacity=".85"/>`;
const badge = (cx, cy, r) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#lr)" stroke="${N}" stroke-width="1.1"/>`
  + `<circle cx="${cx}" cy="${cy}" r="${r1(r - 1.4)}" fill="none" stroke="#fff" stroke-width=".6" opacity=".7"/>`
  + `<path d="M${r1(cx - r * 0.4)} ${cy}l${r1(r * 0.28)} ${r1(r * 0.3)} ${r1(r * 0.55)}-${r1(r * 0.6)}" stroke="${N}" stroke-width="1.7" fill="none"/>`;
// paper sheet with a folded corner; returns the outline + fold
const sheet = (x, y, w, h, f = 6) =>
  `<path d="M${x} ${y}h${w - f}l${f} ${f}v${h - f}h-${w}z" fill="url(#pp)"/>`
  + `<path d="M${x + w - f} ${y}v${f}h${f}" fill="#e7dcc2" stroke-width="1.1"/>`;
const lines = (x, y, w, n, gap = 4, last = 0.6) => {
  let d = '';
  for (let i = 0; i < n; i++) d += `M${x} ${y + i * gap}h${r1(i === n - 1 ? w * last : w)}`;
  return `<path d="${d}" stroke="#5a7193" stroke-width="1.1" opacity=".75"/>`;
};
const sparkle = (cx, cy, s, fill) =>
  `<path d="M${cx} ${r1(cy - s)}C${r1(cx + s * 0.12)} ${r1(cy - s * 0.3)} ${r1(cx + s * 0.3)} ${r1(cy - s * 0.12)} ${r1(cx + s)} ${cy}C${r1(cx + s * 0.3)} ${r1(cy + s * 0.12)} ${r1(cx + s * 0.12)} ${r1(cy + s * 0.3)} ${cx} ${r1(cy + s)}C${r1(cx - s * 0.12)} ${r1(cy + s * 0.3)} ${r1(cx - s * 0.3)} ${r1(cy + s * 0.12)} ${r1(cx - s)} ${cy}C${r1(cx - s * 0.3)} ${r1(cy - s * 0.12)} ${r1(cx - s * 0.12)} ${r1(cy - s * 0.3)} ${cx} ${r1(cy - s)}Z" fill="${fill}" stroke-width="1"/>`;
const ground = (cx = 32, cy = 50.5, rx = 15) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="2.2" fill="#6b5a3a" opacity=".16"/>`;
const glint = (d) => `<path d="${d}" stroke="#fff" stroke-width="1.1" fill="none" opacity=".75"/>`;
const wedge = (cx, cy, r, a0, a1) => {
  const p = (a) => [r1(cx + r * Math.cos((a * Math.PI) / 180)), r1(cy + r * Math.sin((a * Math.PI) / 180))];
  const [x0, y0] = p(a0); const [x1, y1] = p(a1);
  return `M${cx} ${cy}L${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}Z`;
};

// ---- subjects ------------------------------------------------------------
const I = {};

I.bonificacion = ground(31, 50, 14)
  + `<path d="${wedge(29, 34, 13, -20, 270)}" fill="url(#pp)"/>`
  + `<path d="${wedge(29, 34, 13, 140, 230)}" fill="url(#lr)"/>`
  + `<path d="${wedge(31.5, 31.5, 13, -90, -20)}" fill="url(#br)"/>`
  + glint('M19.5 29a10 10 0 0 1 4-5')
  + coin(45, 44, 6.5);

I['calendario-cumplimiento'] = ground(32, 50.5, 16)
  + '<rect x="15" y="17" width="34" height="32" rx="3" fill="url(#pp)"/>'
  + '<path d="M15 25v-5a3 3 0 0 1 3-3h28a3 3 0 0 1 3 3v5z" fill="url(#nv)"/>'
  + '<g stroke="none" fill="#5a7193" opacity=".5">'
  + [30, 35.5, 41].map((y) => [20, 26, 32, 38, 44].map((x) => `<rect x="${x - 1.4}" y="${y - 1.2}" width="2.8" height="2.4" rx=".5"/>`).join('')).join('')
  + '</g>'
  + '<circle cx="38" cy="35.5" r="3.6" fill="none" stroke="#ce1126" stroke-width="1.6"/>'
  + '<rect x="21" y="13" width="3" height="8" rx="1.5" fill="url(#br)" stroke-width="1"/><rect x="40" y="13" width="3" height="8" rx="1.5" fill="url(#br)" stroke-width="1"/>'
  + '<path d="M18 46h28" stroke="#d4af37" stroke-width=".8" opacity=".8"/>';

I.cartas = ground(32, 50, 17)
  + '<rect x="13" y="22" width="38" height="26" rx="2.5" fill="url(#pp)"/>'
  + '<path d="M13.6 47l14-11M50.4 47l-14-11" stroke-width="1.1" opacity=".55"/>'
  + '<path d="M13.5 23.5 32 39l18.5-15.5" fill="#efe4c9" stroke-width="1.4"/>'
  + seal(32, 38.5, 6)
  + glint('M16 25.5l6 5');

I['clase-marca'] = ground(33, 50, 14)
  + '<rect x="-3" y="0" width="6" height="15" rx="3" fill="url(#mh)" transform="translate(37.5 37.5) rotate(-45)"/>'
  + '<rect x="-3.4" y="-1" width="6.8" height="3.6" rx="1" fill="url(#br)" stroke-width="1" transform="translate(37.5 37.5) rotate(-45)"/>'
  + '<circle cx="28" cy="28" r="12.6" fill="url(#br)"/>'
  + '<circle cx="28" cy="28" r="9.6" fill="url(#gl)" stroke-width="1"/>'
  + '<circle cx="28" cy="28" r="5.6" fill="none" stroke-width="1.4"/>'
  + `<text x="28" y="31.1" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="8.4" fill="${N}" stroke="none">R</text>`
  + glint('M20.5 24.5a8 8 0 0 1 4.5-4.6');

I['costos-compra-inmueble'] = ground(30, 50, 16)
  + '<rect x="36" y="19" width="4" height="8" fill="url(#mh)" stroke-width="1.1"/>'
  + '<rect x="17.5" y="29" width="25" height="19.5" fill="url(#pp)"/>'
  + '<path d="M13.5 31.5 30 17.5l16.5 14" fill="url(#nv)" stroke-width="1.5"/>'
  + '<path d="M13.5 31.5 30 17.5l16.5 14-2 1.5L30 20.6 15.5 33z" fill="url(#nv)"/>'
  + '<rect x="27" y="38" width="6" height="10.5" rx="1" fill="url(#mh)" stroke-width="1.1"/>'
  + '<rect x="20.5" y="33" width="4.6" height="4.6" fill="url(#lr)" stroke-width="1"/><path d="M22.8 33v4.6M20.5 35.3h4.6" stroke-width=".6"/>'
  + '<rect x="35" y="33" width="4.6" height="4.6" fill="url(#lr)" stroke-width="1"/><path d="M37.3 33v4.6M35 35.3h4.6" stroke-width=".6"/>'
  + coin(46, 44, 7.5);

I['desde-el-exterior'] = ground(32, 50.5, 16)
  + '<path d="M13 34a15 15 0 0 0 26 9" fill="none" stroke="url(#rg)" stroke-width="2.4"/>'
  + '<circle cx="27" cy="29" r="12.5" fill="url(#lr)"/>'
  + '<path d="M20 21c3 1 5 0 6 2s-2 4 0 6 4 1 4 4-3 3-3 6M33 18c1 3 4 3 5 5M15.5 31c2 0 3 2 5 2" stroke="#fbf6e8" stroke-width="1.6" opacity=".85" fill="none"/>'
  + '<path d="M14.5 29h25M27 16.5c-6 6-6 19 0 25M27 16.5c6 6 6 19 0 25" stroke-width=".7" opacity=".55" fill="none"/>'
  + glint('M18.5 24a10 10 0 0 1 4-4.5')
  + '<g transform="rotate(8 43 42)">' + sheet(36, 32, 14, 18, 4) + lines(38.5, 38, 8, 2, 3.2) + seal(45.5, 46, 3.6, '') + '</g>';

I['estatutos-socios'] = ground(32, 51, 13)
  + sheet(19, 12, 26, 38, 7)
  + '<path d="M23 19h12" stroke-width="1.6"/>'
  + lines(23, 24.5, 18, 3, 4, 0.7)
  + '<path d="M22.5 44.5h8M33.5 44.5h8" stroke="#a87b2a" stroke-width="1"/>'
  + '<path d="M23 42.5c1.5-3 3-3.2 3.2-.8s2-2.4 3.6-1.4" stroke-width="1.2" fill="none"/>'
  + '<path d="M34 42.5c1.2-2.6 2.6-3 3-1s1.6-.6 2.4-1.4 1.2 1.2 2 .4" stroke="#2c5aa0" stroke-width="1.2" fill="none"/>'
  + seal(43.5, 48, 4.6);

I['formalidades-societarias'] = ground(32, 50.5, 14)
  + '<path d="M18 22l-4.5 11M18 22l4.5 11M46 22l-4.5 11M46 22l4.5 11" stroke="#8f6620" stroke-width=".8"/>'
  + '<rect x="30.7" y="18" width="2.6" height="27" fill="url(#br)" stroke-width="1"/>'
  + '<rect x="16" y="20.5" width="32" height="2.6" rx="1.3" fill="url(#br)" stroke-width="1"/>'
  + '<circle cx="32" cy="16.5" r="2.6" fill="url(#br)" stroke-width="1"/>'
  + '<path d="M11.5 33h13c0 3.6-3 6-6.5 6s-6.5-2.4-6.5-6z" fill="url(#br)" stroke-width="1.1"/>'
  + '<path d="M39.5 33h13c0 3.6-3 6-6.5 6s-6.5-2.4-6.5-6z" fill="url(#br)" stroke-width="1.1"/>'
  + '<path d="M24 50l2.5-5.5h11L40 50z" fill="url(#mh)" stroke-width="1.1"/>'
  + '<circle cx="18" cy="22" r="1" fill="#fff8dd" stroke="none"/><circle cx="46" cy="22" r="1" fill="#fff8dd" stroke="none"/>'
  + glint('M13.5 34.5c1 1.6 2.5 2.4 4 2.6');

I.guias = ground(32, 51, 17)
  + '<path d="M12 20.5V47c7-1.2 14-.4 20 3 6-3.4 13-4.2 20-3V20.5" fill="url(#nv)"/>'
  + '<path d="M32 21c-5-3.6-11-4.4-17-3.4v27c6-1 12-.2 17 3.2z" fill="url(#pp)"/>'
  + '<path d="M32 21c5-3.6 11-4.4 17-3.4v27c-6-1-12-.2-17 3.2z" fill="url(#pp)"/>'
  + '<path d="M18.5 24.5c3-.4 6.5 0 9.5 1.5M18.5 29c3-.4 6.5 0 9.5 1.5M18.5 33.5c3-.4 6.5 0 9.5 1.5M18.5 38c2-.3 4 0 6 .8M36 26c3-1.5 6.5-1.9 9.5-1.5M36 30.5c3-1.5 6.5-1.9 9.5-1.5M36 35c3-1.5 6.5-1.9 9.5-1.5" stroke="#5a7193" stroke-width="1" opacity=".7"/>'
  + '<path d="M38 22.5v12l2-1.8 2 1.8V21.3" fill="url(#bg)" stroke-width="1"/>';

I['horas-extra'] = ground(30, 50.5, 14)
  + '<circle cx="30" cy="33.5" r="15" fill="url(#br)"/>'
  + '<circle cx="30" cy="33.5" r="12.2" fill="url(#pp)" stroke-width="1"/>'
  + '<g stroke-width="1">' + Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180; const ro = 11; const ri = i % 3 ? 9.6 : 8.4;
    return `<path d="M${r1(30 + ri * Math.sin(a))} ${r1(33.5 - ri * Math.cos(a))}L${r1(30 + ro * Math.sin(a))} ${r1(33.5 - ro * Math.cos(a))}" stroke-width="${i % 3 ? 0.8 : 1.4}"/>`;
  }).join('') + '</g>'
  + '<path d="M30 33.5l-5-4" stroke-width="2"/><path d="M30 33.5V24.5" stroke-width="1.5"/><path d="M30 33.5l5 6" stroke="#ce1126" stroke-width=".9"/>'
  + '<circle cx="30" cy="33.5" r="1.6" fill="url(#br)" stroke-width=".8"/>'
  + glint('M18.5 29a12 12 0 0 1 5.5-7.5')
  + '<circle cx="45.5" cy="19.5" r="6.8" fill="url(#rd)" stroke="#7d0718" stroke-width=".7"/>'
  + '<path d="M45.5 16.3v6.4M42.3 19.5h6.4" stroke="#fff" stroke-width="2"/>';

I.ia = ground(30, 50.5, 13)
  + sheet(17, 13, 26, 36, 7)
  + '<rect x="20.5" y="28" width="16" height="4.4" rx="1" fill="#8fd3e2" stroke="none" opacity=".7"/>'
  + lines(21.5, 22, 15, 5, 4.2, 0.55)
  + sparkle(44, 20, 7.5, 'url(#br)')
  + sparkle(48.5, 34, 3.6, 'url(#lr)')
  + sparkle(37.5, 41, 2.6, 'url(#br)');

I['nombre-empresa'] = ground(32, 49, 19)
  + '<path d="M17 26h30l4 5H13z" fill="#b5694a" stroke-width="1.2"/>'
  + '<path d="M13 31h38l1.5 15h-41z" fill="url(#mh)"/>'
  + '<rect x="18" y="33.5" width="28" height="9" rx="1.2" fill="url(#br)" stroke="#7a5418" stroke-width=".9"/>'
  + '<rect x="19.3" y="34.8" width="25.4" height="6.4" rx=".6" fill="none" stroke="#8f6620" stroke-width=".5"/>'
  + '<path d="M23.5 38h17" stroke="#6e4a12" stroke-width="1.6"/>'
  + '<circle cx="20.5" cy="38" r=".6" fill="#6e4a12" stroke="none"/><circle cx="43.5" cy="38" r=".6" fill="#6e4a12" stroke="none"/>'
  + glint('M15 32.5h10')
  + badge(44.5, 19.5, 6.5);

I['pension-alimentaria'] = ground(31, 50, 17)
  + '<path d="M13.5 49c0-11 5-17.5 11.5-17.5S36.5 38 36.5 49z" fill="url(#nv)"/>'
  + '<circle cx="25" cy="22.5" r="5.8" fill="url(#pp)"/>'
  + '<path d="M31.5 49c0-7.5 3.6-11.5 8.5-11.5s8.5 4 8.5 11.5z" fill="url(#lr)"/>'
  + '<circle cx="40" cy="31.5" r="4.4" fill="url(#pp)"/>'
  + '<path d="M33.5 21.6c-1.3-2-4.2-.8-3.3 1.3.6 1.4 3.3 3.3 3.3 3.3s2.7-1.9 3.3-3.3c.9-2.1-2-3.3-3.3-1.3z" fill="url(#rd)" stroke="#7d0718" stroke-width=".7"/>'
  + coin(46, 19.5, 5.2);

I['plan-patrimonial'] = ground(32, 51.5, 12)
  + '<path d="M32 12.5l16 5.3V31c0 10.5-7.4 17-16 20.5C23.4 48 16 41.5 16 31V17.8z" fill="url(#nv)"/>'
  + '<path d="M32 15.4l13.3 4.4V31c0 8.8-6 14.4-13.3 17.6-7.3-3.2-13.3-8.8-13.3-17.6V19.8z" fill="none" stroke="url(#rg)" stroke-width="1.5"/>'
  + '<path d="M32 15.4v33.2c-7.3-3.2-13.3-8.8-13.3-17.6V19.8z" fill="#fff" stroke="none" opacity=".08"/>'
  + '<rect x="25.5" y="30" width="13" height="10.5" fill="url(#pp)" stroke-width="1"/>'
  + '<path d="M23 31.5l9-8 9 8" fill="url(#rd)" stroke="#fbf6e8" stroke-width="1.3"/>'
  + '<rect x="30" y="34" width="4" height="6.5" rx=".6" fill="url(#br)" stroke-width=".8"/>';

I.plantillas = ground(32, 51, 15)
  + '<g transform="rotate(-12 30 34)">' + sheet(18, 15, 24, 33, 6) + '</g>'
  + '<g transform="rotate(-4 30 34)">' + sheet(19, 14, 24, 34, 6) + '</g>'
  + '<g transform="rotate(5 32 34)">' + sheet(21, 13, 24, 35, 6) + '<path d="M25 20h10" stroke-width="1.6"/>' + lines(25, 25.5, 16, 4, 4.2, 0.5) + '</g>'
  + '<g transform="translate(43.5 38.5) rotate(35)"><rect x="-2.7" y="-17" width="5.4" height="13" rx="2" fill="url(#nv)" stroke-width="1"/><rect x="-2.9" y="-5.6" width="5.8" height="2" fill="url(#br)" stroke-width=".7"/><path d="M-2.7-3.6h5.4L0 5z" fill="url(#br)" stroke-width=".9"/><path d="M0-1.5v3.5" stroke-width=".6"/></g>';

I['plazos-para-reclamar'] = ground(32, 51, 13)
  + '<rect x="21.4" y="16" width="2" height="31.5" fill="url(#br)" stroke-width=".8"/><rect x="40.6" y="16" width="2" height="31.5" fill="url(#br)" stroke-width=".8"/>'
  + '<path d="M25 17h14c0 8.5-5.5 11.5-5.5 15s5.5 6.5 5.5 15H25c0-8.5 5.5-11.5 5.5-15S25 25.5 25 17z" fill="url(#gl)" stroke-width="1.1"/>'
  + '<path d="M27 22h10c-.6 3.6-3.4 6-5 7.4-1.6-1.4-4.4-3.8-5-7.4z" fill="url(#br)" stroke="none"/>'
  + '<path d="M32 30v14" stroke="#c99a35" stroke-width=".8"/>'
  + '<path d="M26 46.3c1.2-4.4 3.8-6.3 6-6.6 2.2.3 4.8 2.2 6 6.6z" fill="url(#br)" stroke="none"/>'
  + '<rect x="18.5" y="12.5" width="27" height="4.5" rx="1.6" fill="url(#mh)" stroke-width="1.1"/><rect x="18.5" y="47" width="27" height="4.5" rx="1.6" fill="url(#mh)" stroke-width="1.1"/>'
  + glint('M27 19.5c.4 2.5 1.6 4.6 2.8 6');

I['prestaciones-laborales'] = ground(31, 51.5, 13)
  + '<rect x="18.5" y="12" width="26" height="39" rx="3.5" fill="url(#nv)"/>'
  + '<rect x="22" y="16" width="19" height="8.5" rx="1.2" fill="url(#gl)" stroke-width="1"/>'
  + '<path d="M30 21.5h2M33.5 21.5h2M37 21.5h2" stroke="#1f3b63" stroke-width="1.6"/>'
  + Array.from({ length: 16 }, (_, i) => {
    const c = i % 4; const r = Math.floor(i / 4);
    const x = 22 + c * 4.85; const y = 28 + r * 5.3;
    const fill = i === 15 ? 'url(#rd)' : c === 3 ? 'url(#br)' : 'url(#pp)';
    return `<rect x="${r1(x)}" y="${y}" width="3.9" height="3.7" rx=".9" fill="${fill}" stroke-width=".7"/>`;
  }).join('')
  + glint('M21 18v-1.5a2 2 0 0 1 2-2')
  + coin(46.5, 45.5, 6.2);

I['quien-hereda'] = ground(32, 50, 17)
  + '<path d="M32 25v5M18.5 34v-4h27v4M32 30v4" stroke-width="1.3" fill="none"/>'
  + sheet(25.5, 10.5, 13, 15, 3.5) + lines(27.8, 15.5, 7, 2, 3)
  + seal(36.5, 22.5, 3.4, '')
  + [[18.5, 'url(#lr)'], [32, 'url(#nv)'], [45.5, 'url(#br)']].map(([x, f]) =>
    `<path d="M${x - 6} 48.5c0-5.4 2.6-8 6-8s6 2.6 6 8z" fill="${f}"/><circle cx="${x}" cy="37.6" r="3.6" fill="url(#pp)"/>`).join('');

I['registro-empleador'] = ground(32, 51.5, 12)
  + '<path d="M26 9.5l4.5 8.5M38 9.5l-4.5 8.5" stroke="url(#nv)" stroke-width="2.6"/>'
  + '<rect x="19.5" y="19" width="25" height="31.5" rx="3" fill="url(#pp)"/>'
  + '<rect x="28.3" y="15" width="7.4" height="6.5" rx="1.4" fill="url(#br)" stroke-width="1"/>'
  + '<rect x="29" y="22.6" width="6" height="1.4" rx=".7" fill="#d8ccb0" stroke-width=".6"/>'
  + '<rect x="24.5" y="26" width="15" height="13" rx="1.5" fill="url(#lr)" stroke-width="1"/>'
  + '<path d="M26.5 39c0-3.6 2.4-5.6 5.5-5.6s5.5 2 5.5 5.6" fill="url(#nv)" stroke="none"/><circle cx="32" cy="30.4" r="2.8" fill="url(#pp)" stroke-width=".9"/>'
  + '<path d="M24.5 43.5h9M24.5 47h6" stroke="#5a7193" stroke-width="1.1"/>'
  + '<path d="M35.5 45.2l1.8 1.8 3.4-3.8" stroke="#ce1126" stroke-width="1.6"/>';

I['requisitos-constitucion'] = ground(32, 51.5, 14)
  + '<rect x="17.5" y="15" width="29" height="36" rx="3" fill="url(#mh)"/>'
  + '<rect x="20.5" y="19" width="23" height="29" rx="1" fill="url(#pp)" stroke-width="1"/>'
  + '<path d="M26 17.5v-2.5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2.5l1.5 3.5h-15z" fill="url(#br)" stroke-width="1"/>'
  + '<circle cx="32" cy="15" r="1.1" fill="#6e4a12" stroke="none"/>'
  + [27, 33.5, 40].map((y, i) =>
    `<rect x="23.5" y="${y - 2}" width="4" height="4" rx=".6" fill="#fff" stroke-width=".9"/>`
    + (i < 2 ? `<path d="M24.2 ${y}l1.4 1.5 3-3.6" stroke="#ce1126" stroke-width="1.5"/>` : '')
    + `<path d="M30.5 ${y}h${i === 2 ? 7 : 10}" stroke="#5a7193" stroke-width="1.1"/>`).join('')
  + '<path d="M23.5 45h16" stroke="#d4af37" stroke-width=".8"/>';

I['requisitos-tramites'] = ground(32, 51, 17)
  + '<g transform="rotate(-8 26 32)"><rect x="14" y="15" width="23" height="31" rx="1.2" fill="url(#pp)"/><rect x="16.3" y="17.3" width="18.4" height="26.4" fill="none" stroke="#d4af37" stroke-width=".8"/>' + lines(19, 23, 13, 3, 3.6, 0.7)
  + '<path d="M22 39l-2 8 2.5-1.4 1.3 2.4 1.2-7M26 39l2 8-2.5-1.4-1.3 2.4-1.2-7" fill="url(#bg)" stroke="#7d0718" stroke-width=".6"/>' + seal(24, 37.5, 4.4, '') + '</g>'
  + '<g transform="rotate(7 40 33)"><rect x="31" y="19" width="18" height="27" rx="2" fill="url(#nv)"/><path d="M33 20.5v24" stroke="#fff" stroke-width=".5" opacity=".25"/>'
  + '<circle cx="40" cy="29" r="4.6" fill="none" stroke="url(#rg)" stroke-width="1.1"/><path d="M35.4 29h9.2M40 24.4c-2.4 2.6-2.4 6.6 0 9.2M40 24.4c2.4 2.6 2.4 6.6 0 9.2" stroke="#e9c35a" stroke-width=".7"/>'
  + '<path d="M35.5 38.5h9M37 41.5h6" stroke="#e9c35a" stroke-width="1.1"/></g>';

I['revisar-alquiler'] = ground(30, 51, 14)
  + sheet(16, 12, 26, 36, 7)
  + '<path d="M20 19h12" stroke-width="1.6"/>'
  + lines(20, 24.5, 18, 4, 4.2, 0.5)
  + '<path d="M20 43.5h8" stroke="#a87b2a" stroke-width="1"/>'
  + '<g transform="translate(37 37) rotate(40)"><rect x="4" y="-1.5" width="14.5" height="3" rx=".8" fill="url(#br)" stroke-width="1"/><path d="M13 1.5v3h2.4v-3M16.4 1.5v2.2h2.1V1.5" fill="url(#br)" stroke-width=".9"/><circle r="5.8" fill="url(#br)" stroke-width="1.1"/><circle r="2.1" fill="#fbf6e8" stroke-width=".9"/><circle r="4.4" fill="none" stroke="#8f6620" stroke-width=".5"/></g>';

I['revisar-contrato-trabajo'] = ground(32, 51, 18)
  + '<g transform="rotate(9 41 22)">' + sheet(33, 11, 16, 19, 4.5) + lines(35.5, 15, 9, 1) + '<path d="M36.5 19.8l1.8 1.8 3.6-4" stroke="#ce1126" stroke-width="1.6"/></g>'
  + '<path d="M26 25.5v-3a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3" stroke="url(#br)" stroke-width="2.4" fill="none"/>'
  + '<rect x="13" y="25.5" width="38" height="23" rx="3.5" fill="url(#mh)"/>'
  + '<path d="M13.5 34.5c6 2 12 2.6 18.5 2.6s12.5-.6 18.5-2.6" stroke-width="1.1" fill="none"/>'
  + '<rect x="29" y="33" width="6" height="6" rx="1.2" fill="url(#br)" stroke-width="1"/>'
  + '<path d="M15.5 28.5h33" stroke="#c88a6a" stroke-width=".8" opacity=".7"/>'
  + '<path d="M13.6 44.5v1a3 3 0 0 0 3 3h1.4M50.4 44.5v1a3 3 0 0 1-3 3H46" stroke="url(#br)" stroke-width="1.6"/>';

I['salario-de-navidad'] = ground(30, 50.5, 16)
  + '<rect x="16" y="31" width="28" height="18" rx="1.2" fill="url(#bg)"/>'
  + '<rect x="14" y="25.5" width="32" height="6.5" rx="1.4" fill="url(#bg)"/>'
  + '<path d="M28 25.5h4v23.5h-4z" fill="url(#br)" stroke-width="1"/>'
  + '<path d="M30 25c-3-6.5-10-7.5-10-3s7 3 10 3zM30 25c3-6.5 10-7.5 10-3s-7 3-10 3z" fill="url(#br)" stroke-width="1.1"/>'
  + '<circle cx="30" cy="24.6" r="1.8" fill="url(#br)" stroke-width="1"/>'
  + '<path d="M17 28.3h9" stroke="#fff" stroke-width=".9" opacity=".5"/>'
  + coin(45, 44.5, 7)
  + '<circle cx="47.5" cy="19.5" r="1" fill="#d4af37" stroke="none"/><circle cx="17" cy="19" r=".8" fill="#74bdd6" stroke="none"/>';

I['salud-contable'] = ground(30, 51, 13)
  + '<path d="M18 12h24v36.5l-3-2.4-3 2.4-3-2.4-3 2.4-3-2.4-3 2.4-3-2.4-3 2.4z" fill="url(#pp)"/>'
  + '<path d="M24 17.5h12" stroke-width="1.6"/>'
  + '<path d="M21.5 23.5h10M21.5 28h10M21.5 32.5h10" stroke="#5a7193" stroke-width="1.1" opacity=".75"/>'
  + '<path d="M34.5 23.5h4M34.5 28h4M34.5 32.5h4" stroke="#5a7193" stroke-width="1.1" opacity=".75"/>'
  + '<path d="M21.5 37h17M21.5 38.8h17" stroke-width=".7"/>'
  + '<path d="M22 42.5l1.8 1.8 3.4-3.8" stroke="#ce1126" stroke-width="1.6"/>'
  + coin(45.5, 43.5, 7);

I['salud-empresa'] = ground(31, 50.5, 16)
  + '<rect x="18" y="14" width="19" height="35.5" fill="url(#nv)"/>'
  + '<rect x="36.5" y="27" width="11" height="22.5" fill="url(#pp)"/>'
  + '<path d="M18 14h19" stroke="url(#rg)" stroke-width="1.6"/>'
  + '<g stroke="none" fill="#8fd3e2">' + [18, 23, 28, 33, 38].map((y) => [21, 26, 31].map((x) => `<rect x="${x}" y="${y}" width="3" height="3"/>`).join('')).join('') + '</g>'
  + '<g stroke="none" fill="#5a7193" opacity=".55">' + [30.5, 35.5].map((y) => [39, 43].map((x) => `<rect x="${x}" y="${y}" width="2.5" height="2.5"/>`).join('')).join('') + '</g>'
  + '<rect x="25" y="43.5" width="5" height="6" fill="url(#br)" stroke-width=".9"/>'
  + '<path d="M19.5 16.5v6" stroke="#fff" stroke-width=".8" opacity=".35"/>'
  + badge(45.5, 43, 7);

I['tipo-de-empresa'] = ground(32, 50.5, 12)
  + '<rect x="30.5" y="15" width="3" height="35" rx=".6" fill="url(#mh)" stroke-width="1"/>'
  + '<circle cx="32" cy="14" r="1.8" fill="url(#br)" stroke-width=".9"/>'
  + '<path d="M33 18h12.5l4 3.7-4 3.7H33z" fill="url(#br)" stroke-width="1.1"/>'
  + '<path d="M31 27.5H18.5l-4 3.7 4 3.7H31z" fill="url(#lr)" stroke-width="1.1"/>'
  + '<path d="M33 37h10l3.5 3.2-3.5 3.2H33z" fill="url(#pp)" stroke-width="1.1"/>'
  + '<path d="M36 21.7h7M19.5 31.2h8M36 40.2h5" stroke="#6e4a12" stroke-width=".9" opacity=".6"/>'
  + '<path d="M24 50.5c2-2.4 5-3.4 8-3.4s6 1 8 3.4z" fill="url(#mh)" stroke-width="1"/>';

I['vacaciones-preaviso'] = ground(32, 51, 16)
  + '<defs><clipPath id="vc"><rect x="15" y="25" width="34" height="24"/></clipPath></defs>'
  + '<rect x="15" y="18" width="34" height="31" rx="3" fill="url(#gl)"/>'
  + '<g clip-path="url(#vc)" stroke="none">'
  + '<circle cx="41" cy="32" r="4" fill="url(#br)"/>'
  + '<path d="M15 41c4-1.6 8 1.4 12 0s8-1.6 12 0 6 .8 10-.6V49H15z" fill="url(#lr)"/>'
  + '<path d="M15 45c5-1.2 10 1 16 0s12-1 18 .2V49H15z" fill="#f1e2b8"/>'
  + '<path d="M25 46c.4-5 .8-10 2.6-14" stroke="url(#mh)" stroke-width="1.8" fill="none"/>'
  + '<path d="M27.6 32c-3-.8-6 .2-7.5 2.4 2.6-.8 5-.6 7.5-2.4zM27.6 32c2.6-1.6 6-1.4 7.8.4-2.6-.2-5 .2-7.8-.4zM27.6 32c-1.2-2.4-3.8-3.6-6.4-3 2.4.8 4.4 1.6 6.4 3zM27.6 32c1.6-2.2 4.4-2.8 6.6-1.8-2.6.2-4.6.8-6.6 1.8z" fill="#2f7f8f" stroke="#1f5a66" stroke-width=".5"/>'
  + '</g>'
  + '<rect x="15" y="18" width="34" height="31" rx="3" fill="none"/>'
  + '<path d="M15 25.5V21a3 3 0 0 1 3-3h28a3 3 0 0 1 3 3v4.5z" fill="url(#nv)"/>'
  + '<rect x="21" y="14" width="3" height="7.5" rx="1.5" fill="url(#br)" stroke-width="1"/><rect x="40" y="14" width="3" height="7.5" rx="1.5" fill="url(#br)" stroke-width="1"/>';

// ---- assemble ------------------------------------------------------------
const medallion =
  '<circle cx="32" cy="32" r="31" fill="url(#pd)"/>'
  + '<circle cx="32" cy="32" r="30.6" fill="none" stroke="#b9a983" stroke-width=".8"/>'
  + '<circle cx="32" cy="32" r="29" fill="none" stroke="url(#rg)" stroke-width="1.3"/>'
  + '<circle cx="32" cy="32" r="27.5" fill="none" stroke="#cdbf9e" stroke-width=".45" stroke-dasharray=".5 1.2"/>'
  + '<ellipse cx="23" cy="15" rx="13" ry="5.5" fill="#fff" opacity=".5" transform="rotate(-28 23 15)"/>';

const out = path.join(__dirname, '..', 'public', 'img');
for (const [id, body] of Object.entries(I)) {
  const used = Object.keys(DEFS).filter((k) => k === 'pd' || k === 'rg' || k === 'sh' || body.includes(`url(#${k})`));
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
    + `<defs>${used.map((k) => DEFS[k]).join('')}</defs>`
    + medallion
    + `<g filter="url(#sh)" stroke="${N}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none">${body}</g>`
    + '</svg>\n';
  fs.writeFileSync(path.join(out, `tool-${id}.svg`), svg);
}
console.log(`wrote ${Object.keys(I).length} icons`);
