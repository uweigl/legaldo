// Writes public/img/social.png (1200×630): the picture shown when a link to the site is shared on WhatsApp,
// Facebook, LinkedIn or X. Those networks do not show SVG, so this draws a PNG from the site's own fonts and art
// (Leo reading, the outline of the Dominican Republic, the firm's colours). src/seo.js picks it up on the next start.
// Run: node scripts/social-image.js   (uses the Playwright Chromium already installed for the checks)
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const firm = require('../config/firm');
const data = (file, type) => `data:${type};base64,${fs.readFileSync(path.join(ROOT, file)).toString('base64')}`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: 'Public Sans'; src: url(${data('public/fonts/public-sans-latin-wght-normal.woff2', 'font/woff2')}) format('woff2'); font-weight: 100 900; }
@font-face { font-family: 'Libre Caslon Text'; src: url(${data('public/fonts/libre-caslon-text-latin-400-normal.woff2', 'font/woff2')}) format('woff2'); font-weight: 400; }
@font-face { font-family: 'Libre Caslon Text'; src: url(${data('public/fonts/libre-caslon-text-latin-700-normal.woff2', 'font/woff2')}) format('woff2'); font-weight: 700; }
html, body { margin: 0; }
.card { position: relative; width: 1200px; height: 630px; overflow: hidden; box-sizing: border-box; padding: 70px 80px;
  background: radial-gradient(circle at 100% 0%, #ffe7a8 0 210px, transparent 211px), linear-gradient(180deg, #fbf8f2, #f3ece0);
  font-family: 'Public Sans', sans-serif; color: #002d62; }
.card::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 14px; background: linear-gradient(90deg, #002d62 0 50%, #ce1126 50% 100%); }
.name { display: flex; align-items: center; gap: 22px; margin: 0; }
.name img { width: 132px; height: 94px; }
.name b { font-family: 'Libre Caslon Text', serif; font-weight: 700; font-size: 96px; letter-spacing: -1px; line-height: 1; }
.claim { margin: 34px 0 0; max-width: 700px; font-family: 'Libre Caslon Text', serif; font-weight: 400; font-size: 50px; line-height: 1.12; color: #252424; }
.line { margin: 30px 0 0; max-width: 690px; font-size: 27px; line-height: 1.4; color: #4a4744; }
.site { position: absolute; left: 80px; bottom: 52px; font-weight: 700; font-size: 30px; color: #ce1126; }
.leo { position: absolute; right: 60px; bottom: 40px; width: 380px; height: 380px; }
</style></head><body><div class="card">
<p class="name"><img src="${data('public/img/rd-forma.svg', 'image/svg+xml')}" alt=""><b>${firm.name}</b></p>
<p class="claim">${firm.claim.es}</p>
<p class="line">Empresas, marcas, propiedades, familia y herencias, en línea y con precios publicados.</p>
<p class="site">juris.do</p>
<img class="leo" src="${data('public/img/mascota-lee.svg', 'image/svg+xml')}" alt="">
</div></body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  const out = path.join(ROOT, 'public', 'img', 'social.png');
  await page.locator('.card').screenshot({ path: out });
  await browser.close();
  console.log('public/img/social.png', fs.statSync(out).size, 'bytes');
})();
