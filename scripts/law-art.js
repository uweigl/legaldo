// Draws the Biblioteca Juris pictures: one realistic painted scene for every law, plus the library's own two
// (biblioteca, historia), and saves them as public/img/leyes/<law id>.webp (960 × 600). No picture is used twice.
// The pieces are in scripts/law-art/kit.js, the scenes in scripts/law-art/scenes-*.js (one entry per law id).
// Our own drawings: no photos, no people, no faces, no brands, no seals, flags or coats of arms.
// Run: node scripts/law-art.js [id …]   (needs Playwright's Chromium, as the tests do)
//      node scripts/law-art.js --svg <dir> [id …]   writes the SVG sources instead, to look at one quickly
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { picture } = require('./law-art/kit');

const OUT = path.join(__dirname, '..', 'public', 'img', 'leyes');
const SCENES = Object.assign({}, ...fs.readdirSync(path.join(__dirname, 'law-art')).filter((f) => /^scenes-.*\.js$/.test(f)).sort().map((f) => require('./law-art/' + f)));

function svgOf(id) {
  const [light, body] = SCENES[id];
  return picture(id, light, body);
}

async function render(ids) {
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent('<canvas id="c" width="960" height="600"></canvas>');
  fs.mkdirSync(OUT, { recursive: true });
  for (const id of ids) {
    const svg = svgOf(id);
    const data = await page.evaluate(async (src) => {
      const img = new Image();
      img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(src)));
      await img.decode();
      const c = document.getElementById('c'), x = c.getContext('2d');
      x.clearRect(0, 0, 960, 600); x.drawImage(img, 0, 0, 960, 600);
      return c.toDataURL('image/webp', 0.8);
    }, svg);
    fs.writeFileSync(path.join(OUT, id + '.webp'), Buffer.from(data.split(',')[1], 'base64'));
  }
  await browser.close();
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args[0] === '--svg') {
    const dir = args[1]; fs.mkdirSync(dir, { recursive: true });
    for (const id of args.length > 2 ? args.slice(2) : Object.keys(SCENES)) fs.writeFileSync(path.join(dir, id + '.svg'), svgOf(id));
  } else {
    const ids = args.length ? args : Object.keys(SCENES);
    const unknown = ids.filter((id) => !SCENES[id]);
    if (unknown.length) { console.error('no scene for: ' + unknown.join(', ')); process.exit(1); }
    render(ids).then(() => console.log(`${ids.length} pictures in public/img/leyes/`));
  }
}
module.exports = { names: () => Object.keys(SCENES), svgOf };
