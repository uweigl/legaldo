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
