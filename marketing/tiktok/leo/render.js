// Films ad.html frame by frame and joins it with soundtrack.wav.
// Usage: node render.js [seconds] [outDir]     (needs Playwright's Chromium and ffmpeg on the machine)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const here = __dirname, DUR = Number(process.argv[2]) || 24, FPS = 30;
const work = process.argv[3] || path.join(require('os').tmpdir(), 'leo-ad-frames');

(async () => {
  // The same owl the site uses, placed wherever the ad asks for him
  const leo = fs.readFileSync(path.join(here, '../../../views/partials/leo-live.ejs'), 'utf8').trim();
  const html = fs.readFileSync(path.join(here, 'ad.html'), 'utf8').replace(/<!--LEO:(\w)-->/g, (m, who) => leo.replace('class="leo-live"', `class="leo-live" data-who="${who}"`));
  const built = path.join(here, '.ad-built.html'); fs.writeFileSync(built, html);
  fs.rmSync(work, { recursive: true, force: true }); fs.mkdirSync(work, { recursive: true });

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  await page.goto('file://' + built); await page.evaluate(() => document.fonts.ready);
  const only = process.env.STILLS ? process.env.STILLS.split(',').map(Number) : null;
  if (only) { for (const t of only) { await page.evaluate((x) => window.seek(x), t); await page.screenshot({ path: path.join(work, `still-${String(Math.round(t * 10)).padStart(4, '0')}.png`) }); } }
  else for (let f = 0; f < DUR * FPS; f++) {
    await page.evaluate((x) => window.seek(x), f / FPS);
    await page.screenshot({ path: path.join(work, `f${String(f).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 });
  }
  await browser.close(); fs.rmSync(built);
  if (only) return console.log('stills in', work);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', path.join(work, 'f%04d.jpg'), '-i', path.join(here, 'soundtrack.wav'),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k', '-t', String(DUR), '-movflags', '+faststart', path.join(here, 'legaldo-leo-tiktok-24s.mp4')]);
  console.log('ok', path.join(here, 'legaldo-leo-tiktok-24s.mp4'));
})();
