// Writes the installable app's icons (the Oficina Digital as a PWA):
//   public/img/app-icon.svg             the master: the Juris shield on a cream tile with a flag-coloured base line
//   public/img/app-{192,512}.png        manifest icons ("any")
//   public/img/app-maskable-512.png     Android adaptive icon: the shield inside the central safe circle
//   public/img/apple-touch-icon.png     180px, opaque, for iPhone and iPad home screens
//   public/img/app-badge-96.png         white-on-transparent glyph for Android's status bar
// Run: node scripts/app-icons.js   (uses the Playwright Chromium already installed for the checks)
'use strict';
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'public', 'img');
const SHIELD = (s, x, y) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M24 3 42 9v14c0 11-7.5 18.5-18 22C13.5 41.5 6 34 6 23V9z" fill="url(#lg)"/>
  <path d="M14 17 24 11.5 34 17v2H14z" fill="#fff"/>
  <rect x="16.5" y="21" width="3" height="10" rx=".5" fill="#fff"/><rect x="22.5" y="21" width="3" height="10" rx=".5" fill="#fff"/><rect x="28.5" y="21" width="3" height="10" rx=".5" fill="#fff"/>
  <rect x="14" y="33" width="20" height="3" rx="1" fill="#ce1126"/>
  <path d="M24 3 42 9v6C30 13 16 15 6 21V9z" fill="#fff" opacity=".13"/></g>`;
const DEFS = `<defs>
  <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b5aa0"/><stop offset=".55" stop-color="#002d62"/><stop offset="1" stop-color="#001a3d"/></linearGradient>
  <radialGradient id="bg" cx=".35" cy=".25" r=".95"><stop offset="0" stop-color="#fffdf7"/><stop offset=".6" stop-color="#f7f0e0"/><stop offset="1" stop-color="#e6d8b8"/></radialGradient></defs>`;

// size 512 canvas. `pad` = how much of the tile the shield may use (maskable icons keep to the 80% safe circle).
const tile = (shieldScale, base) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${DEFS}
  <rect width="512" height="512" fill="url(#bg)"/>
  ${base ? '<rect x="0" y="488" width="171" height="24" fill="#002d62"/><rect x="171" y="488" width="170" height="24" fill="#fff"/><rect x="341" y="488" width="171" height="24" fill="#ce1126"/>' : ''}
  ${SHIELD(shieldScale, 256 - 24 * shieldScale, 256 - 24 * shieldScale - 4)}</svg>`;

const master = tile(8.4, true);
const maskable = tile(6, false);
const badge = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="M24 3 42 9v14c0 11-7.5 18.5-18 22C13.5 41.5 6 34 6 23V9z" fill="#fff"/></svg>`;

fs.writeFileSync(path.join(OUT, 'app-icon.svg'), master);

(async () => {
  const { chromium } = require('playwright');
  const b = await chromium.launch();
  const shot = async (svg, size, file, transparent) => {
    const p = await b.newPage({ viewport: { width: size, height: size } });
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
    await p.screenshot({ path: path.join(OUT, file), omitBackground: !!transparent });
    await p.close();
  };
  await shot(master, 192, 'app-192.png');
  await shot(master, 512, 'app-512.png');
  await shot(maskable, 512, 'app-maskable-512.png');
  await shot(master, 180, 'apple-touch-icon.png');
  await shot(badge, 96, 'app-badge-96.png', true);
  await b.close();
  console.log('icons written to public/img');
})();
