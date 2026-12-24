// Document previews: page pictures from photos and from PDFs made of one JPEG per page, with access kept.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'firm-previews-'));
process.env.PREVIEWS_POPPLER = 'off';
const { UPLOAD_DIR } = require('../src/db');
const pv = require('../src/previews');

// A PDF the way the scanner writes it: one JPEG per page (the JPEG bytes only need their start and end marks here)
const jpeg = (k) => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(20, k), Buffer.from([0xff, 0xd9])]);
function scanPdf(pages) {
  const parts = [Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n')];
  parts.push(Buffer.from(`2 0 obj\n<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${3 + 2 * i} 0 R`).join(' ')}] >>\nendobj\n`));
  pages.forEach((j, i) => {
    parts.push(Buffer.from(`${3 + 2 * i} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 ${4 + 2 * i} 0 R >> >> >>\nendobj\n`));
    parts.push(Buffer.from(`${4 + 2 * i} 0 obj\n<< /Type /XObject /Subtype /Image /Width 10 /Height 10 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${j.length} >>\nstream\n`), j, Buffer.from('\nendstream\nendobj\n'));
  });
  parts.push(Buffer.from('trailer\n<< /Root 1 0 R >>\n%%EOF\n'));
  return Buffer.concat(parts);
}
const store = (name, buf) => { fs.mkdirSync(UPLOAD_DIR, { recursive: true }); const stored = 'pv' + Math.random().toString(16).slice(2); fs.writeFileSync(path.join(UPLOAD_DIR, stored), buf); return { stored_name: stored, original_name: name }; };
const pageOf = (d, n) => new Promise((ok) => pv.page(d, n, 'page', ok));

test('a scanned PDF shows each page from its own photo, without any PDF tool on the server', async () => {
  const d = store('cedula.pdf', scanPdf([jpeg(1), jpeg(2), jpeg(3)]));
  assert.deepEqual(pv.info(d), { pages: 3, can: true, kind: 'pdf' });
  const p2 = await pageOf(d, 2);
  assert.equal(p2.type, 'image/jpeg');
  assert.deepEqual(fs.readFileSync(p2.file), jpeg(2));
  assert.equal(await pageOf(d, 4), null);                                   // no such page
});

test('photos show as they are; other files and text PDFs get no preview', async () => {
  const img = store('foto.JPG', jpeg(9));
  assert.deepEqual(pv.info(img), { pages: 1, can: true, kind: 'img' });
  assert.equal((await pageOf(img, 1)).type, 'image/jpeg');
  assert.equal(pv.info(store('contrato.docx', Buffer.from('PK'))).can, false);
  const text = store('carta.pdf', Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Page >>\nendobj\n%%EOF'));
  assert.deepEqual(pv.info(text), { pages: 1, can: false, kind: 'pdf' });   // without poppler: icon and download
  assert.equal(pv.info({ original_name: 'x.pdf' }).can, false);             // a row with no stored file
});

test('a PDF with thousands of filters and no picture is read quickly', () => {
  const d = store('trampa.pdf', Buffer.from('%PDF-1.4\n/Type /Page \n' + '/Filter /DCTDecode '.repeat(60000)));
  const t = process.cpuUsage().user;
  assert.equal(pv.info(d).pages, 1);
  assert.ok((process.cpuUsage().user - t) / 1000 < 1000, 'took over a second');   // it took over ten before
});

test('a page asked for many times is drawn once, two pages at a time, and never sent half drawn', async () => {
  const bin = fs.mkdtempSync(path.join(os.tmpdir(), 'poppler-')), log = path.join(bin, 'log'), was = process.env.PATH;
  // A stand-in for pdftoppm: writes half the picture, waits, writes the rest; page 9 fails after its half
  fs.writeFileSync(path.join(bin, 'pdftoppm'), `#!/bin/sh\n[ "$1" = "-v" ] && exit 0\necho start >> "${log}"\nfor a; do out="$a"; done\nprintf half > "$out.jpg"\nsleep 0.15\n[ "$2" = 9 ] && { echo end >> "${log}"; exit 1; }\nprintf -- -whole >> "$out.jpg"\necho end >> "${log}"\n`, { mode: 0o755 });
  process.env.PATH = bin + path.delimiter + was;
  delete process.env.PREVIEWS_POPPLER;
  try {
    const d = store('contrato.pdf', Buffer.from('%PDF-1.4\n' + '<< /Type /Page >>\n'.repeat(9)));
    const got = await Promise.all([1, 1, 1, 2, 3, 4, 1].map((n) => pageOf(d, n)));
    for (const g of got) assert.equal(fs.readFileSync(g.file, 'utf8'), 'half-whole');
    const lines = fs.readFileSync(log, 'utf8').trim().split('\n');
    assert.equal(lines.filter((x) => x === 'start').length, 4);
    let now = 0, most = 0;
    for (const x of lines) { now += x === 'start' ? 1 : -1; most = Math.max(most, now); }
    assert.ok(most <= 2, most + ' at once');
    assert.equal(await pageOf(d, 9), null);
    assert.equal(await pageOf(d, 9), null, 'a failed page is not kept');
  } finally { process.env.PATH = was; process.env.PREVIEWS_POPPLER = 'off'; fs.rmSync(bin, { recursive: true, force: true }); }
});

test('a heavy photo gets a small copy for the list, turned as it was held; the viewer keeps the photo itself', async () => {
  const bin = fs.mkdtempSync(path.join(os.tmpdir(), 'poppler-')), was = process.env.PATH, kept = path.join(bin, 'seen.pdf');
  // A stand-in for pdftoppm that keeps the PDF it was given; the last two arguments are the file and the name to write
  fs.writeFileSync(path.join(bin, 'pdftoppm'), `#!/bin/sh\n[ "$1" = "-v" ] && exit 0\nfor a; do pdf="$out"; out="$a"; done\ncp "$pdf" "${kept}"\nprintf small > "$out.jpg"\n`, { mode: 0o755 });
  process.env.PATH = bin + path.delimiter + was;
  const poppler = process.env.PREVIEWS_POPPLER;
  delete process.env.PREVIEWS_POPPLER;
  try {
    const exif = Buffer.from('ffe10022457869660000' + '4d4d002a00000008' + '0001' + '011200030000000100060000' + '00000000', 'hex');
    const sof = Buffer.from('ffc0001108' + '0bb8' + '0fa0' + '03' + '012200021101031101', 'hex');   // 3000 high, 4000 wide, colour
    const d = store('cedula.jpg', Buffer.concat([Buffer.from([0xff, 0xd8]), exif, sof, Buffer.alloc(200 * 1024, 7), Buffer.from([0xff, 0xd9])]));
    const small = await new Promise((ok) => pv.page(d, 1, 'thumb', ok));
    assert.equal(fs.readFileSync(small.file, 'utf8'), 'small');
    assert.match(fs.readFileSync(kept, 'latin1'), /\/MediaBox \[0 0 1000 750\] \/Rotate 90 [\s\S]*\/Width 4000 \/Height 3000 \/ColorSpace \/DeviceRGB/);
    assert.ok(!fs.readdirSync(path.dirname(small.file)).some((f) => f.endsWith('.pdf')), 'the working PDF is gone');
    assert.equal((await pageOf(d, 1)).file, path.join(UPLOAD_DIR, d.stored_name));
    const odd = store('rara.jpg', Buffer.alloc(200 * 1024, 7));   // not really a photo: sent as it is
    assert.equal((await new Promise((ok) => pv.page(odd, 1, 'thumb', ok))).file, path.join(UPLOAD_DIR, odd.stored_name));
  } finally { process.env.PATH = was; if (poppler) process.env.PREVIEWS_POPPLER = poppler; }
});
