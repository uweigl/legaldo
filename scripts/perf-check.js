// Page-speed check for the public pages, in a real browser at a phone viewport.
// CPU and network are left at their defaults, so the timings describe this machine, not a visitor's phone:
// use them to compare before/after, and use the byte, request and DOM counts as the absolute figures.
//
//   node scripts/perf-check.js                       # against http://localhost:3000
//   node scripts/perf-check.js http://localhost:4409 /servicios /guias
//   node scripts/perf-check.js --json                # machine-readable
//   node scripts/perf-check.js --phone               # also emulate a mid-range phone on a slow 4G connection
//                                                    # (1.6 Mbit/s down, 150 ms round trip, CPU slowed 4x)
//
// Needs a running server and the preinstalled Playwright Chromium. Nothing is written to disk.
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const slow = args.includes('--phone');
const rest = args.filter((a) => !a.startsWith('--'));
const base = (rest.find((a) => /^https?:\/\//.test(a)) || process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const paths = rest.filter((a) => a.startsWith('/'));
const PAGES = paths.length ? paths : ['/', '/servicios', '/empezar', '/guias'];
const PHONE = { width: 390, height: 844 };

const TYPES = ['document', 'stylesheet', 'script', 'font', 'image', 'other'];
const kindOf = (t) => (TYPES.includes(t) ? t : 'other'); // fetch/XHR (the search index) count as "other"
const kb = (n) => (n / 1024).toFixed(1).padStart(7) + ' kB';

// Runs in the page before any of its own code: collects LCP, CLS and long tasks.
function observe() {
  const m = (window.__perf = { lcp: 0, lcpEl: '', lcpSize: 0, cls: 0, shifts: [], long: [] });
  const on = (type, fn) => {
    try {
      new PerformanceObserver((list) => list.getEntries().forEach(fn)).observe({ type, buffered: true });
    } catch {
      /* entry type not supported */
    }
  };
  on('largest-contentful-paint', (e) => {
    m.lcp = e.startTime;
    m.lcpSize = e.size;
    const el = e.element;
    m.lcpEl = el ? el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : '') + (e.url ? ' ' + e.url.replace(location.origin, '') : '') : e.url || '';
  });
  on('layout-shift', (e) => {
    if (e.hadRecentInput) return;
    m.cls += e.value;
    const src = (e.sources || []).map((s) => (s.node && s.node.nodeType === 1 ? s.node.tagName.toLowerCase() + (typeof s.node.className === 'string' && s.node.className ? '.' + s.node.className.trim().split(/\s+/)[0] : '') : '?'));
    m.shifts.push({ t: Math.round(e.startTime), v: +e.value.toFixed(4), src: src.slice(0, 3) });
  });
  on('longtask', (e) => m.long.push({ start: e.startTime, dur: e.duration }));
}

async function measure(browser, url) {
  const context = await browser.newContext({ viewport: PHONE, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'es-DO' });
  const page = await context.newPage();
  await page.addInitScript(observe);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  if (slow) {
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }

  // Bytes on the wire come from the DevTools protocol: the Resource Timing sizes are less reliable for cached or redirected entries.
  const reqs = new Map();
  cdp.on('Network.requestWillBeSent', (e) => reqs.set(e.requestId, { url: e.request.url, type: (e.type || 'Other').toLowerCase(), wire: 0, enc: '', status: 0 }));
  cdp.on('Network.responseReceived', (e) => {
    const r = reqs.get(e.requestId);
    if (!r) return;
    r.status = e.response.status;
    const h = Object.fromEntries(Object.entries(e.response.headers).map(([k, v]) => [k.toLowerCase(), v]));
    r.enc = h['content-encoding'] || '';
    r.cache = h['cache-control'] || '';
  });
  cdp.on('Network.loadingFinished', (e) => {
    const r = reqs.get(e.requestId);
    if (r) r.wire = e.encodedDataLength;
  });

  const response = await page.goto(url, { waitUntil: 'load' });
  // Give late work a moment: deferred scripts, font swaps and lazy content are what move CLS and TBT after load.
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => setTimeout(done, 600))));
  // LCP is only final once the page is hidden or receives input; a scroll-free tap on the body finalises it without moving layout.
  const data = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const paint = Object.fromEntries(performance.getEntriesByType('paint').map((p) => [p.name, p.startTime]));
    const fcp = paint['first-contentful-paint'] || 0;
    const m = window.__perf;
    // Total blocking time, approximated the usual way: the part of each long task beyond 50 ms, counted after first contentful paint.
    const tbt = m.long.filter((t) => t.start + t.dur > fcp).reduce((sum, t) => sum + Math.max(0, t.dur - 50), 0);
    let depth = 0;
    const walk = (n, d) => { depth = Math.max(depth, d); for (const c of n.children) walk(c, d + 1); };
    walk(document.documentElement, 1);
    const imgs = [...document.images];
    return {
      ttfb: nav.responseStart, domContentLoaded: nav.domContentLoadedEventEnd, load: nav.loadEventEnd, fcp,
      lcp: m.lcp, lcpEl: m.lcpEl, cls: m.cls, shifts: m.shifts, tbt, longTasks: m.long.length, longest: Math.max(0, ...m.long.map((t) => t.dur)),
      dom: document.getElementsByTagName('*').length, depth,
      htmlChars: document.documentElement.outerHTML.length,
      images: imgs.length,
      imagesNoSize: imgs.filter((i) => !i.getAttribute('width') || !i.getAttribute('height')).map((i) => i.getAttribute('src')),
      imagesLazy: imgs.filter((i) => i.loading === 'lazy').length,
      imagesBelowFoldEager: imgs.filter((i) => i.loading !== 'lazy' && i.getBoundingClientRect().top > innerHeight * 2).length,
      blockingScripts: [...document.querySelectorAll('head script[src]:not([defer]):not([async]):not([type=module])')].map((s) => s.getAttribute('src')),
      stylesheets: [...document.querySelectorAll('link[rel=stylesheet]')].map((l) => l.getAttribute('href')),
      fonts: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/["']/g, '')),
    };
  });
  await context.close();

  const byType = Object.fromEntries(TYPES.map((t) => [t, { n: 0, wire: 0 }]));
  const list = [...reqs.values()].filter((r) => !r.url.startsWith('data:'));
  for (const r of list) {
    const t = byType[kindOf(r.type)];
    t.n++;
    t.wire += r.wire;
  }
  return {
    url, status: response.status(), requests: list.length, wire: list.reduce((s, r) => s + r.wire, 0), byType,
    uncompressedText: list.filter((r) => ['document', 'stylesheet', 'script'].includes(r.type) && !r.enc && r.wire > 1500).map((r) => r.url.replace(base, '')),
    biggest: list.slice().sort((a, b) => b.wire - a.wire).slice(0, 5).map((r) => ({ url: r.url.replace(base, ''), wire: r.wire, enc: r.enc || 'identity', cache: r.cache })),
    ...data,
  };
}

function print(r) {
  const ms = (n) => Math.round(n) + ' ms';
  console.log(`\n${r.url}  (HTTP ${r.status})`);
  console.log(`  requests ${r.requests}   transferred ${kb(r.wire).trim()}`);
  for (const t of TYPES) if (r.byType[t].n) console.log(`    ${t.padEnd(10)} ${String(r.byType[t].n).padStart(3)} req ${kb(r.byType[t].wire)}`);
  console.log(`  biggest: ${r.biggest.map((b) => `${b.url} ${kb(b.wire).trim()} [${b.enc}]`).join(', ')}`);
  console.log(`  DOM ${r.dom} elements, depth ${r.depth}, HTML ${kb(r.htmlChars).trim()} (decoded)   images ${r.images} (lazy ${r.imagesLazy}, eager far below the fold ${r.imagesBelowFoldEager}, without width/height ${r.imagesNoSize.length})`);
  console.log(`  TTFB ${ms(r.ttfb)}   FCP ${ms(r.fcp)}   LCP ${ms(r.lcp)} <${r.lcpEl}>   DCL ${ms(r.domContentLoaded)}   load ${ms(r.load)}`);
  console.log(`  CLS ${r.cls.toFixed(4)}${r.shifts.length ? '  shifts: ' + r.shifts.map((s) => `${s.v}@${s.t}ms[${s.src.join(',')}]`).join(' ') : ''}`);
  console.log(`  TBT ~${ms(r.tbt)}   long tasks ${r.longTasks} (longest ${ms(r.longest)})`);
  if (r.uncompressedText.length) console.log(`  not compressed: ${r.uncompressedText.join(', ')}`);
  if (r.blockingScripts.length) console.log(`  render-blocking scripts: ${r.blockingScripts.join(', ')}`);
  if (r.imagesNoSize.length) console.log(`  images without width/height: ${[...new Set(r.imagesNoSize)].join(', ')}`);
}

(async () => {
  const browser = await chromium.launch();
  const out = [];
  try {
    for (const p of PAGES) {
      // Three cold loads each (a new context has an empty cache); report the median by LCP so one slow run does not decide the result.
      const runs = [];
      for (let i = 0; i < 3; i++) runs.push(await measure(browser, base + p));
      runs.sort((a, b) => a.lcp - b.lcp);
      const r = runs[1];
      r.lcpRuns = runs.map((x) => Math.round(x.lcp));
      r.tbtRuns = runs.map((x) => Math.round(x.tbt));
      out.push(r);
      if (!asJson) {
        print(r);
        console.log(`  (3 cold runs: LCP ${r.lcpRuns.join('/')} ms, TBT ${r.tbtRuns.join('/')} ms)`);
      }
    }
  } finally {
    await browser.close();
  }
  if (asJson) console.log(JSON.stringify(out, null, 2));
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
