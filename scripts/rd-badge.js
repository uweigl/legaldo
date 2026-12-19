// Writes public/img/rd-forma.svg: the outline of the Dominican Republic in flag red, the "1st" badge beside the
// firm's claim ("La primera firma de abogados 100% digital…", views/home.ejs and views/about.ejs, CSS .claim-n).
// The outline is Natural Earth's 1:50m country boundary (public domain, naturalearthdata.com), longitude and
// latitude projected with the cosine of the island's latitude so the shape is not stretched. Drawn like the old
// round badge: a darker copy below for depth, the red body with a soft light from the top left, a thin highlight.
// Run: node scripts/rd-badge.js
'use strict';
const fs = require('fs');
const path = require('path');

const RING = 
[[-71.768,18.039],[-71.764,18.204],[-71.737,18.271],[-71.762,18.341],[-71.873,18.416],[-71.94,18.513],[-72,18.598],[-71.987,18.61],[-71.867,18.614],[-71.824,18.646],[-71.743,18.733],[-71.727,18.803],[-71.734,18.856],[-71.786,18.92],[-71.807,18.987],[-71.742,19.046],[-71.657,19.131],[-71.645,19.164],[-71.647,19.196],[-71.746,19.286],[-71.753,19.324],[-71.707,19.422],[-71.711,19.487],[-71.757,19.688],[-71.779,19.718],[-71.735,19.735],[-71.706,19.795],[-71.667,19.849],[-71.616,19.877],[-71.558,19.895],[-71.442,19.894],[-71.281,19.847],[-71.236,19.848],[-71.082,19.89],[-70.954,19.914],[-70.834,19.887],[-70.785,19.851],[-70.686,19.793],[-70.636,19.776],[-70.479,19.777],[-70.436,19.771],[-70.305,19.676],[-70.194,19.638],[-70.129,19.636],[-70.014,19.673],[-69.957,19.672],[-69.891,19.59],[-69.878,19.473],[-69.823,19.367],[-69.739,19.299],[-69.325,19.328],[-69.232,19.272],[-69.264,19.226],[-69.323,19.201],[-69.52,19.212],[-69.606,19.206],[-69.623,19.16],[-69.624,19.118],[-69.508,19.108],[-69.395,19.086],[-69.28,19.052],[-69.163,19.028],[-69.031,19.013],[-68.901,18.988],[-68.685,18.905],[-68.445,18.714],[-68.381,18.671],[-68.339,18.612],[-68.359,18.538],[-68.445,18.418],[-68.493,18.379],[-68.564,18.355],[-68.612,18.306],[-68.659,18.222],[-68.687,18.215],[-68.721,18.218],[-68.778,18.266],[-68.82,18.339],[-68.935,18.408],[-69.072,18.399],[-69.275,18.44],[-69.397,18.42],[-69.519,18.416],[-69.645,18.436],[-69.771,18.444],[-69.896,18.418],[-70.018,18.374],[-70.063,18.346],[-70.142,18.277],[-70.183,18.252],[-70.48,18.217],[-70.565,18.268],[-70.645,18.336],[-70.759,18.346],[-70.924,18.292],[-71.028,18.273],[-71.07,18.25],[-71.082,18.224],[-71.083,18.128],[-71.106,18.07],[-71.267,17.85],[-71.358,17.694],[-71.396,17.646],[-71.439,17.636],[-71.518,17.725],[-71.569,17.757],[-71.632,17.774],[-71.658,17.821],[-71.657,17.889],[-71.674,17.954],[-71.712,18.005],[-71.768,18.039]];

const PAD = 3, W = 100;
const k = Math.cos((19 * Math.PI) / 180);
const lons = RING.map((p) => p[0]), lats = RING.map((p) => p[1]);
const minLon = Math.min(...lons), maxLon = Math.max(...lons), minLat = Math.min(...lats), maxLat = Math.max(...lats);
const s = (W - 2 * PAD) / ((maxLon - minLon) * k);
const H = Math.round((maxLat - minLat) * s + 2 * PAD + 3);
const pt = ([lon, lat]) => [(lon - minLon) * k * s + PAD, (maxLat - lat) * s + PAD].map((v) => v.toFixed(1)).join(' ');
const d = 'M' + RING.map(pt).join('L') + 'Z';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
<radialGradient id="r" cx="30%" cy="15%" r="85%"><stop offset="0" stop-color="#e4485a"/><stop offset=".45" stop-color="#ce1126"/><stop offset="1" stop-color="#7d0718"/></radialGradient>
<linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>
<path d="${d}" fill="#7d0718" transform="translate(0 2.2)" opacity=".95"/>
<path d="${d}" fill="url(#r)" stroke="#a80d20" stroke-width=".6" stroke-linejoin="round"/>
<path d="${d}" fill="url(#h)"/>
</svg>
`;
fs.writeFileSync(path.join(__dirname, '..', 'public', 'img', 'rd-forma.svg'), svg);
console.log('public/img/rd-forma.svg', W + '×' + H);
