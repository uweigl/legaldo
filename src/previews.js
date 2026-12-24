// Page pictures of uploaded documents, for the small previews and the full-screen viewer.
// Everything is drawn on our own server from the stored file; nothing goes to a third party.
//   Photos (jpg, png, webp): the photo itself; a heavy jpg gets a small copy for the list, drawn by pdftoppm from a
//   one-page PDF around it (a list of ten phone photos was 40 MB on a slow line).
//   PDFs: each page drawn by pdftoppm (poppler-utils) when the server has it; without it, the page photos
//   taken straight out of a PDF made of one JPEG per page (what the document scanner and most phone apps
//   make). Any other PDF gets no preview: the list shows its icon and the download stays.
// Pictures are kept in DATA_DIR/previews so each page is drawn once.
const fs = require('node:fs');
const path = require('node:path');
const { execFile, execFileSync } = require('node:child_process');
const { DATA_DIR, UPLOAD_DIR } = require('./db');

const DIR = path.join(DATA_DIR, 'previews');
const IMAGES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.jfif': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
const SIZES = { thumb: 240, page: 1600 };
const MAX_PAGES = 200;

let poppler;
const hasPoppler = () => {
  if (process.env.PREVIEWS_POPPLER === 'off') return false;   // tests: the path a server without poppler takes
  if (poppler === undefined) {
    try { execFileSync('pdftoppm', ['-v'], { stdio: 'ignore', timeout: 5000 }); poppler = true; } catch (e) { poppler = false; }
  }
  return poppler;
};

const ext = (doc) => path.extname(doc.original_name || '').toLowerCase();
const source = (doc) => path.join(UPLOAD_DIR, path.basename(doc.stored_name));

// What a PDF holds, read once per file: its page count and, when every page is one JPEG, where each one is.
const known = new Map();
function readPdf(file) {
  if (known.has(file)) return known.get(file);
  let out = { pages: 0, jpegs: [] };
  try {
    const buf = fs.readFileSync(file), s = buf.toString('latin1');
    out.pages = Math.min(MAX_PAGES, (s.match(/\/Type\s*\/Page(?![s\w])/g) || []).length);
    // Two steps, not one expression reaching from the filter to its stream: on a file with many filters and no stream
    // that one starts over to the end of the file each time, and a small PDF could hold the server for seconds.
    const filter = /\/Filter\s*\/DCTDecode/g, stream = /stream\r?\n/g;
    let m;
    while ((m = filter.exec(s))) {
      stream.lastIndex = m.index;
      if (!stream.exec(s)) break;
      const start = stream.lastIndex;
      filter.lastIndex = start;
      // only the dictionary this stream belongs to: no "endobj" between the filter and the stream
      if (s.slice(m.index, start).includes('endobj')) continue;
      const end = s.indexOf('endstream', start);
      if (end < 0) break;
      let e = end;
      while (e > start && (buf[e - 1] === 0x0a || buf[e - 1] === 0x0d)) e--;
      if (buf[start] === 0xff && buf[start + 1] === 0xd8) out.jpegs.push([start, e]);
      filter.lastIndex = end;
    }
  } catch (e) { out = { pages: 0, jpegs: [] }; }
  if (known.size > 500) known.clear();
  known.set(file, out);
  return out;
}

// How many pages, and whether this server can show them: { pages, can }
function info(doc) {
  if (!doc || !doc.stored_name || !doc.original_name) return { pages: 0, can: false, kind: 'file' };
  const e = ext(doc);
  if (IMAGES[e]) return { pages: 1, can: true, kind: 'img' };
  if (e !== '.pdf') return { pages: 0, can: false, kind: 'file' };
  const pdf = readPdf(source(doc));
  if (!pdf.pages) return { pages: 0, can: false, kind: 'pdf' };
  return { pages: pdf.pages, can: hasPoppler() || pdf.jpegs.length === pdf.pages, kind: 'pdf' };
}

// Pages being drawn. Each is written under a working name and takes its own only when complete, so nobody is sent half a
// picture; whoever asks for the same page meanwhile waits for it; and at most two are drawn at once (the server is small).
const waiting = new Map(), queue = [];   // picture → who waits for it; pictures still to start
let running = 0;
function draw(out, cb, start) {
  if (waiting.has(out)) { waiting.get(out).push(cb); return; }
  waiting.set(out, [cb]);
  queue.push([out, start]);
  next();
}
function next() {
  while (running < 2 && queue.length) {
    const [out, start] = queue.shift(), work = `${out.slice(0, -4)}.${process.pid}.tmp`;
    running += 1;
    start(work, (err) => {
      let ok = false;
      try { if (!err) { fs.renameSync(work + '.jpg', out); ok = true; } else fs.rmSync(work + '.jpg', { force: true }); } catch { /* nothing was drawn */ }
      const who = waiting.get(out);
      waiting.delete(out); running -= 1;
      next();
      who.forEach((f) => f(ok ? { file: out, type: 'image/jpeg' } : null));
    });
  }
}

// The size, colours and turn of a JPEG, from its header: { w, h, n, turn } or null.
function readJpeg(b) {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  let turn = 0;
  for (let i = 2; i + 9 < b.length;) {
    if (b[i] !== 0xff) return null;
    const m = b[i + 1], len = b.readUInt16BE(i + 2);
    if (m === 0xff) { i++; continue; }
    if (len < 2) return null;
    if (m === 0xe1 && b.toString('latin1', i + 4, i + 10) === 'Exif\0\0') {   // which way up the phone held it
      try {
        const t = i + 10, le = b[t] === 0x49, u16 = (o) => (le ? b.readUInt16LE(t + o) : b.readUInt16BE(t + o)), u32 = (o) => (le ? b.readUInt32LE(t + o) : b.readUInt32BE(t + o));
        const dir = u32(4);
        for (let k = 0, c = u16(dir); k < c; k++) if (u16(dir + 2 + 12 * k) === 0x0112) turn = { 3: 180, 6: 90, 8: 270 }[u16(dir + 10 + 12 * k)] || 0;
      } catch { /* a broken header: as it lies */ }
    }
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7), n: b[i + 9], turn };
    i += 2 + len;
  }
  return null;
}
// A PDF of one page that is that photo
function photoPdf(b, j) {
  const parts = [], offs = []; let len = 0;
  const put = (x) => { const y = Buffer.isBuffer(x) ? x : Buffer.from(x, 'latin1'); parts.push(y); len += y.length; };
  const obj = (x) => { offs.push(len); put(`${offs.length} 0 obj\n${x}\nendobj\n`); };
  const k = 1000 / Math.max(j.w, j.h), w = Math.max(1, Math.round(j.w * k)), h = Math.max(1, Math.round(j.h * k)), draw = `q ${w} 0 0 ${h} 0 0 cm /I Do Q`;
  put('%PDF-1.4\n');
  obj('<< /Type /Catalog /Pages 2 0 R >>');
  obj('<< /Type /Pages /Count 1 /Kids [3 0 R] >>');
  obj(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Rotate ${j.turn} /Resources << /XObject << /I 5 0 R >> >> /Contents 4 0 R >>`);
  obj(`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`);
  offs.push(len);
  put(`5 0 obj\n<< /Type /XObject /Subtype /Image /Width ${j.w} /Height ${j.h} /ColorSpace /${j.n === 1 ? 'DeviceGray' : 'DeviceRGB'} /BitsPerComponent 8 /Filter /DCTDecode /Length ${b.length} >>\nstream\n`);
  put(b); put('\nendstream\nendobj\n');
  const at = len;
  put(`xref\n0 6\n0000000000 65535 f \n${offs.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${at}\n%%EOF\n`);
  return Buffer.concat(parts);
}
// A small copy of a heavy photo; the photo itself when it is light already or cannot be drawn
function photoThumb(doc, e, file, cb) {
  const whole = { file, type: IMAGES[e] };
  if (IMAGES[e] !== 'image/jpeg' || !hasPoppler() || fs.statSync(file).size < 120 * 1024) return cb(whole);
  const out = path.join(DIR, `${path.basename(doc.stored_name)}-1-${SIZES.thumb}.jpg`);
  if (fs.existsSync(out)) return cb({ file: out, type: 'image/jpeg' });
  fs.mkdirSync(DIR, { recursive: true });
  draw(out, (pic) => cb(pic || whole), (prefix, done) => {
    const pdf = prefix + '.pdf', end = (err) => fs.rm(pdf, { force: true }, () => done(err));
    try {
      const b = fs.readFileSync(file), j = readJpeg(b);
      if (!j || !j.w || !j.h || (j.n !== 1 && j.n !== 3)) return done(new Error('not a photo we can draw'));
      fs.writeFileSync(pdf, photoPdf(b, j));
    } catch (err) { return end(err); }
    execFile('pdftoppm', ['-singlefile', '-jpeg', '-jpegopt', 'quality=78', '-scale-to', String(SIZES.thumb), pdf, prefix], { timeout: 20000 }, end);
  });
}

// The picture of one page: calls back with { file, type } or null.
function page(doc, n, size, cb) {
  if (!doc.stored_name) return cb(null);
  const e = ext(doc), file = source(doc);
  if (IMAGES[e]) return !fs.existsSync(file) ? cb(null) : size === 'thumb' ? photoThumb(doc, e, file, cb) : cb({ file, type: IMAGES[e] });
  const i = info(doc);
  if (!i.can || !(n >= 1 && n <= i.pages)) return cb(null);
  fs.mkdirSync(DIR, { recursive: true });
  const px = SIZES[size] || SIZES.page;
  const out = path.join(DIR, `${path.basename(doc.stored_name)}-${n}-${px}.jpg`);
  if (fs.existsSync(out)) return cb({ file: out, type: 'image/jpeg' });
  if (hasPoppler()) {
    return draw(out, cb, (prefix, done) => execFile('pdftoppm', ['-f', String(n), '-l', String(n), '-singlefile', '-jpeg', '-jpegopt', 'quality=82', '-scale-to', String(px), file, prefix], { timeout: 20000 }, done));
  }
  // the page's own JPEG, as it was stored in the PDF (the browser scales it)
  const [a, b] = readPdf(file).jpegs[n - 1];
  try {
    const fd = fs.openSync(file, 'r'), buf = Buffer.alloc(b - a);
    fs.readSync(fd, buf, 0, b - a, a); fs.closeSync(fd);
    fs.writeFileSync(out, buf);
    cb({ file: out, type: 'image/jpeg' });
  } catch (err) { cb(null); }
}

module.exports = { info, page, hasPoppler, SIZES };
