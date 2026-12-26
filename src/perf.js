// Page speed at the middleware level: compression, honest cache lifetimes and preload hints.
// Mounted in server.js right after the security headers and BEFORE express.static, so it sees every request.
// No dependencies: node:zlib does the work.
//
// What it does
//   1. Text files under public/ (CSS, JS, SVG…) are compressed once, at the best level, and kept in memory
//      keyed by path + modification time + size. A changed file is picked up on the next request.
//   2. Pages and JSON produced by the routes are compressed on the way out, at a fast level.
//   3. HTML pages get `Link: …; rel=preload` headers for the stylesheet and the two fonts.
//   4. Static files get a Cache-Control that matches how often they really change (see CACHE below).
//
// What it deliberately leaves alone
//   - Anything streamed (res.sendFile, res.download) and anything sent as an attachment: client files and
//     generated documents go out byte for byte.
//   - The private areas (/portal, /admin, /cuenta, /documentos). Compressing a page that holds a secret next to
//     text an attacker can choose leaks the secret through the response size over TLS (the "BREACH" attack).
//     Private pages are few, not crawled, and not where page speed is won, so they are simply not compressed.
//   - Public pages carry one secret, the form token. They are compressed, with a random-length comment added
//     after </html> so that response sizes are noisy. (Cookies are SameSite=Lax, which already makes the attack
//     impractical; the padding costs about 30 bytes.)
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');

const PROD = process.env.NODE_ENV === 'production';
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const MIN_BYTES = 1024; // below this the saving is not worth the header
const MAX_STATIC_BYTES = 2 * 1024 * 1024; // bigger text files are left to express.static
const NO_COMPRESS = /^\/(portal|admin|cuenta|documentos)(\/|$)/;

// ---------- cache lifetimes ----------
// File names carry no fingerprint, so `immutable` or a year-long lifetime would be a lie: after a deploy,
// returning visitors would keep the old file. These are the longest lifetimes that stay harmless:
//   - CSS and JS change with every deploy and must match the HTML: fresh for 1 hour, and for a day after that
//     the browser may show the stored copy while it checks for a new one in the background.
//   - Images are redrawn now and then: 1 day (+ a day of background revalidation). Pages ask for them with their
//     fingerprint (src/icons.js, `pictures`), so this is only for the ones a script or a style sheet names.
//   - Fonts are replaced only by adding a file with a new name: 30 days.
// After the lifetime the browser revalidates with the ETag and gets a 304 with no body, so a longer lifetime
// would save little. Outside production everything is revalidated on each load, so edits show at once.
// A file requested as /path?v=<its own content hash> (see `asset` below) cannot go stale, so it alone gets a
// year and `immutable`.
const HOUR = 3600, DAY = 86400;
const CACHE = {
  code: `public, max-age=${HOUR}, stale-while-revalidate=${DAY}`,
  image: `public, max-age=${DAY}, stale-while-revalidate=${DAY}`,
  font: `public, max-age=${30 * DAY}`,
  other: `public, max-age=${HOUR}`,
  versioned: `public, max-age=${365 * DAY}, immutable`,
  dev: 'no-cache',
};
const KIND = {
  '.css': 'code', '.js': 'code', '.mjs': 'code', '.map': 'code',
  '.svg': 'image', '.png': 'image', '.jpg': 'image', '.jpeg': 'image', '.webp': 'image', '.avif': 'image', '.gif': 'image', '.ico': 'image',
  '.woff2': 'font', '.woff': 'font', '.ttf': 'font', '.otf': 'font',
};
// Static text types worth compressing, with the Content-Type to send.
const STATIC_TEXT = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.bin': 'application/octet-stream',   // the shapes of the 3D walk (public/camino)
};
// Types of route responses worth compressing. Fonts (woff2), photos, PDFs and Word files are already compressed or are downloads.
const DYNAMIC_TEXT = /^(text\/(html|plain|markdown|css|javascript|xml|csv|calendar)|application\/(json|ld\+json|manifest\+json|javascript|xml|rss\+xml|atom\+xml|xhtml\+xml)|image\/svg\+xml)\b/i;

// ---------- preload hints ----------
// The stylesheet and both fonts are needed for the first paint of every page. The fonts are only discovered
// after the stylesheet has been downloaded and parsed; the header lets the browser fetch all three at once.
// `crossorigin` is required for fonts even on the same origin, or the browser downloads them twice.
const STYLESHEET = '/css/style.css';
const PUBLIC_SHEET = '/css/public.css';
const FONTS = ['/fonts/public-sans-latin-wght-normal.woff2', '/fonts/libre-caslon-text-latin-400-normal.woff2', '/fonts/libre-caslon-text-latin-700-normal.woff2'].filter((f) => fs.existsSync(path.join(PUBLIC_DIR, f)));

// ---------- which encoding the browser takes ----------
function pickEncoding(header) {
  if (!header) return null;
  const q = {};
  for (const part of String(header).toLowerCase().split(',')) {
    const [name, ...params] = part.trim().split(';');
    if (!name) continue;
    const qp = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
    const v = qp ? Number(qp.slice(2)) : 1;
    q[name.trim()] = Number.isFinite(v) ? v : 0;
  }
  const ok = (n) => (q[n] !== undefined ? q[n] > 0 : q['*'] !== undefined && q['*'] > 0);
  if (ok('br')) return 'br';
  if (ok('gzip')) return 'gzip';
  return null;
}

const brotliOpts = (quality, size) => ({ params: { [zlib.constants.BROTLI_PARAM_QUALITY]: quality, [zlib.constants.BROTLI_PARAM_MODE]: zlib.constants.BROTLI_MODE_TEXT, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: size } });

// ---------- static files: compressed once, kept in memory ----------
const store = new Map(); // absolute path -> Promise<entry | null>
const hashes = new Map(); // url path -> { mtimeMs, size, hash }   (for `asset`)

const promisify = (fn, ...a) => new Promise((ok, fail) => fn(...a, (err, out) => (err ? fail(err) : ok(out))));

// Our code is written with its explanations. The browser does not need them: style sheets go out without comments and
// spare spaces, scripts without comment lines and indentation (a fifth to a quarter smaller). Only what surely changes
// nothing is touched: strings stay whole, and a script with a text over several lines (`…`) goes out as written.
function lighter(file, raw) {
  if (file.endsWith('.css')) {
    return Buffer.from(raw.toString('utf8').replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|url\([^)"']*\)|\/\*[\s\S]*?\*\/|\s*([{};,])\s*|\s+/g, (m, mark) => (mark || (m.startsWith('/*') ? '' : /^\s/.test(m) ? ' ' : m))));
  }
  if (/\.m?js$/.test(file)) {
    const src = raw.toString('utf8');
    let block = false;
    const lines = src.split('\n').map((l) => {
      const t = l.trim();
      if (block) { if (t.includes('*/')) { block = false; return t.endsWith('*/') ? '' : null; } return ''; }
      if (t.startsWith('/*') && !t.includes('*/')) { block = true; return ''; }
      return t.startsWith('//') || (t.startsWith('/*') && t.indexOf('*/') === t.length - 2) ? '' : t;
    });
    const long = src.split('\n').some((l) => { const t = l.trim(); return !/^(\/\/|\*|\/\*)/.test(t) && (t.replace(/\\`/g, '').replace(/\/(?:[^/\\\n]|\\.)+\//g, '').match(/`/g) || []).length % 2; });
    if (long || block || lines.includes(null)) return raw;
    return Buffer.from(lines.filter(Boolean).join('\n') + '\n');
  }
  return raw;
}

async function build(file, stat) {
  const written = await fs.promises.readFile(file), raw = lighter(file, written);
  const [br, gzip] = await Promise.all([
    promisify(zlib.brotliCompress, raw, brotliOpts(zlib.constants.BROTLI_MAX_QUALITY, raw.length)),
    promisify(zlib.gzip, raw, { level: 9 }),
  ]);
  const hash = crypto.createHash('sha256').update(written).digest('hex').slice(0, 16);
  // If compression does not make the file smaller it is not used.
  return { mtimeMs: stat.mtimeMs, size: stat.size, mtime: stat.mtime, hash, br: br.length < raw.length ? br : null, gzip: gzip.length < raw.length ? gzip : null };
}

async function compressed(file, stat) {
  let p = store.get(file);
  let entry = p && (await p.catch(() => null));
  if (!entry || entry.mtimeMs !== stat.mtimeMs || entry.size !== stat.size) {
    p = build(file, stat);
    store.set(file, p);
    entry = await p.catch(() => null);
    if (!entry && store.get(file) === p) store.delete(file);
  }
  return entry;
}

// Maps a request path to a file inside public/, or null. Refuses anything odd and lets express.static decide.
function publicFile(urlPath) {
  let rel;
  try {
    rel = decodeURIComponent(urlPath);
  } catch {
    return null;
  }
  if (rel.includes('\0') || rel.includes('\\') || /(^|\/)\./.test(rel)) return null; // no dotfiles, no "..", no odd separators
  const file = path.join(PUBLIC_DIR, rel);
  return file.startsWith(PUBLIC_DIR + path.sep) ? file : null;
}

// Content hash of a public file, read synchronously the first time and again only when the file changes.
function contentHash(urlPath) {
  const file = publicFile(urlPath);
  if (!file) return null;
  try {
    const stat = fs.statSync(file);
    const known = hashes.get(urlPath);
    if (known && known.mtimeMs === stat.mtimeMs && known.size === stat.size) return known.hash;
    const hash = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 16);
    hashes.set(urlPath, { mtimeMs: stat.mtimeMs, size: stat.size, hash });
    return hash;
  } catch {
    return null;
  }
}

// `asset('/css/style.css')` -> '/css/style.css?v=<hash of the file>'. A view that links its files this way gets
// year-long caching for them, safely: when the file changes, so does its address.
function asset(urlPath) {
  const hash = contentHash(urlPath);
  return hash ? `${urlPath}?v=${hash}` : urlPath;
}

function addVary(res) {
  const cur = String(res.getHeader('Vary') || '');
  if (cur.trim() === '*' || /(^|,)\s*accept-encoding\s*(,|$)/i.test(cur)) return;
  res.setHeader('Vary', cur ? `${cur}, Accept-Encoding` : 'Accept-Encoding');
}

async function serveStatic(req, res, next) {
  const ext = path.extname(req.path).toLowerCase();
  const file = publicFile(req.path);
  if (!file) return next();
  let stat;
  try {
    stat = await fs.promises.stat(file);
  } catch {
    return next(); // not a public file: a route, or a 404
  }
  if (!stat.isFile()) return next();

  // From here on the response is a public file, whoever sends it. express.static keeps a Cache-Control that is already set.
  const v = req.query && typeof req.query.v === 'string' ? req.query.v : null;
  const lifetime = v && v === contentHash(req.path) ? CACHE.versioned : PROD ? CACHE[KIND[ext] || 'other'] : CACHE.dev;
  res.setHeader('Cache-Control', lifetime);

  const type = STATIC_TEXT[ext];
  if (!type) return next(); // fonts, photos…: already compressed, express.static sends them as they are
  addVary(res);
  const encoding = pickEncoding(req.headers['accept-encoding']);
  if (!encoding || req.headers.range || stat.size < MIN_BYTES || stat.size > MAX_STATIC_BYTES) return next();
  const entry = await compressed(file, stat);
  const body = entry && entry[encoding];
  if (!body) return next();

  res.setHeader('Content-Type', type);
  res.setHeader('Content-Encoding', encoding);
  res.setHeader('Last-Modified', entry.mtime.toUTCString());
  // Weak, and different per encoding: the bytes differ even though the file is the same.
  res.setHeader('ETag', `W/"${entry.hash}-${encoding}"`);
  if (req.fresh) {
    res.removeHeader('Content-Type');
    res.removeHeader('Content-Encoding');
    res.statusCode = 304;
    return res.end();
  }
  res.setHeader('Content-Length', body.length);
  res.statusCode = 200;
  if (req.method === 'HEAD') return res.end();
  res.end(body);
}

// ---------- route responses: compressed on the way out ----------
function wrapDynamic(req, res) {
  const encoding = pickEncoding(req.headers['accept-encoding']);
  const allowed = !NO_COMPRESS.test(req.path);
  const used = new Set();
  // Available to views as `asset('/css/style.css')`; the preload header then names the same address.
  res.locals.asset = (p) => {
    used.add(p);
    return asset(p);
  };

  let streamed = false;
  const write = res.write;
  res.write = function (...args) {
    streamed = true; // res.sendFile, res.download or a route writing in pieces: hands off
    return write.apply(this, args);
  };

  const end = res.end;
  res.end = function (chunk, enc, cb) {
    res.end = end;
    res.write = write;
    if (typeof chunk === 'function') return end.call(this, chunk);
    if (typeof enc === 'function') { cb = enc; enc = undefined; }
    try {
      if (!streamed && !res.headersSent) chunk = finish(chunk, enc);
    } catch (err) {
      // Never let an optimisation break a page: send what the route produced.
      res.removeHeader('Content-Encoding');
      console.error('perf: response left uncompressed:', err.message);
    }
    return end.call(this, chunk, enc, cb);
  };

  function finish(chunk, enc) {
    const type = String(res.getHeader('Content-Type') || '');
    const html = /^text\/html\b/i.test(type);
    const status = res.statusCode;

    // Preload hints: only on real pages, not on redirects, 304s or errors.
    if (html && status === 200 && !res.getHeader('Content-Disposition')) {
      const sheet = used.has(PUBLIC_SHEET) ? PUBLIC_SHEET : STYLESHEET;   // public pages take public.css (scripts/split-css.js)
      const links = [`<${used.has(sheet) ? asset(sheet) : sheet}>; rel=preload; as=style`, ...FONTS.map((f) => `<${f}>; rel=preload; as=font; type="font/woff2"; crossorigin`)];
      const cur = res.getHeader('Link');
      res.setHeader('Link', (cur ? [].concat(cur) : []).concat(links).join(', '));
    }

    if (!allowed || !DYNAMIC_TEXT.test(type)) return chunk;
    if (status < 200 || status === 204 || status === 205 || status === 206 || status === 304) return chunk;
    if (res.getHeader('Content-Encoding') || res.getHeader('Content-Range')) return chunk;
    if (/attachment/i.test(String(res.getHeader('Content-Disposition') || ''))) return chunk;
    if (/no-transform/i.test(String(res.getHeader('Cache-Control') || ''))) return chunk;
    addVary(res); // the answer depends on Accept-Encoding even when this one goes out as it is
    if (!encoding) return chunk;

    if (req.method === 'HEAD') {
      // No body to compress. Say what GET would say, and drop the length of the uncompressed page.
      if (Number(res.getHeader('Content-Length')) >= MIN_BYTES) {
        res.setHeader('Content-Encoding', encoding);
        res.removeHeader('Content-Length');
      }
      return chunk;
    }
    if (chunk == null || chunk.length === 0) return chunk;
    let raw = Buffer.isBuffer(chunk) ? chunk : typeof chunk === 'string' ? Buffer.from(chunk, enc) : chunk instanceof Uint8Array ? Buffer.from(chunk.buffer, chunk.byteOffset, chunk.byteLength) : null;
    if (!raw || raw.length < MIN_BYTES) return chunk;
    if (html) raw = Buffer.concat([raw, Buffer.from(`<!--${crypto.randomBytes(1 + crypto.randomInt(32)).toString('hex')}-->`)]);

    // Fast levels: this runs on every page view. Brotli 5 is smaller than gzip 6 at about the same cost.
    const out = encoding === 'br' ? zlib.brotliCompressSync(raw, brotliOpts(5, raw.length)) : zlib.gzipSync(raw, { level: 6 });
    if (out.length >= raw.length) return chunk;
    res.setHeader('Content-Encoding', encoding);
    res.setHeader('Content-Length', out.length);
    // The ETag Express made from the uncompressed page stays: it is a weak one ("same content"), which is true
    // for every encoding, and Express has already compared it with If-None-Match before this point.
    return out;
  }
}

// PERF=off in the environment turns the whole module into a pass-through: the switch to pull if a response
// ever comes out wrong, and the way to measure the site without it.
const OFF = process.env.PERF === 'off';

function perf(req, res, next) {
  if (OFF) return next();
  wrapDynamic(req, res);
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (!path.extname(req.path)) return next(); // pages have no extension; public files always do
  serveStatic(req, res, next).catch(next);
}

// ---------- a large JSON that is the same for every visitor: built and compressed once, kept a few minutes ----------
// sendShared(req, res, key, build, maxAgeSec): build() returns the value; one entry per key (the page language, say).
const shared = new Map(); // key -> Promise<{ at, etag, raw, br, gzip }>
const SHARED_TTL = 5 * 60e3;
async function sharedEntry(key, build) {
  const now = Date.now();
  let p = shared.get(key), e = p && (await p.catch(() => null));
  if (e && now - e.at < SHARED_TTL) return e;
  p = (async () => {
    const raw = Buffer.from(JSON.stringify(build()));
    const [br, gzip] = await Promise.all([promisify(zlib.brotliCompress, raw, brotliOpts(9, raw.length)), promisify(zlib.gzip, raw, { level: 9 })]);
    return { at: now, raw, br, gzip, etag: 'W/"' + crypto.createHash('sha256').update(raw).digest('base64url').slice(0, 27) + '"' };
  })();
  shared.set(key, p);
  return p;
}
async function sendShared(req, res, key, build, maxAge) {
  const e = await sharedEntry(key, build);
  res.setHeader('Cache-Control', `private, max-age=${maxAge || 300}`);
  res.setHeader('ETag', e.etag);
  res.vary('Cookie');   // the language lives in a cookie: after changing it, the browser must not reuse the other language's copy
  addVary(res);
  const inm = String(req.headers['if-none-match'] || '');
  if (inm && inm.split(/\s*,\s*/).some((t) => t === e.etag || t === '*')) return res.status(304).end();
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const enc = OFF ? null : pickEncoding(req.headers['accept-encoding']);
  const body = enc === 'br' ? e.br : enc === 'gzip' ? e.gzip : e.raw;
  if (enc) res.setHeader('Content-Encoding', enc);
  res.setHeader('Content-Length', body.length);
  return req.method === 'HEAD' ? res.end() : res.end(body);
}

module.exports = perf;
module.exports.sendShared = sendShared;
module.exports.asset = asset;
module.exports.pickEncoding = pickEncoding;
module.exports.CACHE = CACHE;
module.exports.lighter = lighter;
