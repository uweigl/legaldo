// Writes public/img/historia/compartir-<lang>.jpg (1200×630): the picture shown when /leyes/historia is shared by
// iMessage, WhatsApp or a social network, one per language. Three of the page's own scenes side by side (1844, 1962,
// today) over its gold timeline. Leo stands whole in each one, and the middle one also survives a square crop.
// Kept under 300 KB: WhatsApp drops heavier previews. Run: node scripts/historia-card.js [folder]
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const data = (file, type) => `data:${type};base64,${fs.readFileSync(path.join(ROOT, 'public', file)).toString('base64')}`;
const font = (family, file, weight) => `@font-face { font-family: '${family}'; src: url(${data('fonts/' + file, 'font/woff2')}) format('woff2'); font-weight: ${weight}; }`;

// Each scene is 1600×900. `at` is the point of it (Leo's feet) that lands on `to` in the card; `s` its scale.
const SCENES = [
  { img: '1844', s: 0.78, at: [1130, 690], to: [186, 436], clip: 'polygon(0 0, 430px 0, 370px 100%, 0 100%)' },
  { img: '1962', s: 0.86, at: [1120, 662], to: [628, 436], clip: 'polygon(436px 0, 830px 0, 770px 100%, 376px 100%)' },
  { img: 'hoy', s: 0.66, at: [1350, 725], to: [1040, 436], clip: 'polygon(836px 0, 100% 0, 100% 100%, 776px 100%)' },
];
const WORDS = {
  es: { title: 'La historia dominicana, contada por sus leyes', now: 'Hoy' },
  en: { title: 'Dominican history, told through its laws', now: 'Today' },
  de: { title: 'Dominikanische Geschichte in ihren Gesetzen', now: 'Heute' },
};

const html = (w) => `<!doctype html><html><head><meta charset="utf-8"><style>
${font('Public Sans', 'public-sans-latin-wght-normal.woff2', '100 900')}
${font('Libre Caslon Text', 'libre-caslon-text-latin-700-normal.woff2', '700')}
body { margin: 0; }
.card { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #f0b93a; }
.scene { position: absolute; inset: 0; background: #17100b; }
.scene img { position: absolute; width: 1600px; height: 900px; transform-origin: 0 0; }
.shade { position: absolute; inset: 0; background: linear-gradient(180deg, transparent 60%, rgba(18,11,7,.72) 70%, #140d08 80%); }
.line { position: absolute; left: 0; right: 0; top: 520px; height: 4px; background: #f0b93a; }
.year { position: absolute; top: 449px; transform: translateX(-50%); font: 700 58px/1 'Libre Caslon Text', serif; color: #ffd062; text-shadow: 0 2px 10px #000; }
.dot { position: absolute; top: 511px; width: 22px; height: 22px; margin-left: -11px; border-radius: 50%; background: #ce1126; box-shadow: 0 0 0 4px #fff; }
.title { position: absolute; left: 0; right: 0; top: 551px; margin: 0; text-align: center; white-space: nowrap; font: 700 45px/1.2 'Libre Caslon Text', serif; color: #fff; }
.site { position: absolute; left: 32px; top: 26px; display: flex; align-items: center; gap: 12px; padding: 9px 20px 9px 13px; border-radius: 99px; background: rgba(253,250,244,.96); font: 700 28px/1 'Libre Caslon Text', serif; color: #002d62; }
.site img { width: 34px; height: 34px; }
</style></head><body><div class="card">
${SCENES.map((x) => `<div class="scene" style="clip-path:${x.clip}"><img src="${data(`img/historia/${x.img}.webp`, 'image/webp')}" alt="" style="transform:translate(${x.to[0] - x.at[0] * x.s}px,${x.to[1] - x.at[1] * x.s}px) scale(${x.s})"></div>`).join('')}
<div class="shade"></div><div class="line"></div>
${['1844', '1962', w.now].map((y, i) => `<span class="year" style="left:${[190, 600, 1010][i]}px">${y}</span><span class="dot" style="left:${[190, 600, 1010][i]}px"></span>`).join('')}
<p class="title">${w.title}</p>
<p class="site" style="margin:0"><img src="${data('img/logo-mark.svg', 'image/svg+xml')}" alt="">Juris</p>
</div></body></html>`;

(async () => {
  const dir = process.argv[2] || path.join(ROOT, 'public', 'img', 'historia');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const [lang, w] of Object.entries(WORDS)) {
    await page.setContent(html(w));
    await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
    const wide = await page.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('.title')); return Math.round(r.getBoundingClientRect().width); });
    if (wide > 1130) throw new Error(`${lang}: the title is ${wide}px wide`);
    const out = path.join(dir, `compartir-${lang}.jpg`);
    await page.locator('.card').screenshot({ path: out, type: 'jpeg', quality: 86 });
    console.log(out, fs.statSync(out).size, 'bytes, title', wide);
  }
  await browser.close();
})();
