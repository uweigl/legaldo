// Turns an official PDF (or a plain-text copy) of a law into config/leyes/texto/<id>.txt: the full text word for word,
// one paragraph per block (blank line between), each article starting its own block, headings (LIBRO, TÍTULO,
// CAPÍTULO, SECCIÓN) on their own line. Page numbers and the running headers or footers that repeat on most pages are
// dropped; words split across lines with a hyphen are joined. It never rewrites wording.
//
// Usage: node scripts/law-text.js <id> <file.pdf|file.txt> [--ocr] [--from "first words"] [--to "last words"]
//   --ocr    the PDF is a scan: read each page with tesseract (spa); then the page waits for a person to check it
//   --from   drop everything before the first line that starts with these words (a cover page, an index)
//   --to     drop everything after the line that contains these words (a stamp, an annex that is not the law)
// Prints a short report: pages, characters, articles found, the highest article number, gaps in the numbering.
// Needs pdftotext (poppler) and, for --ocr, pdftoppm and tesseract with Spanish data.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const OUT = path.join(__dirname, '..', 'config', 'leyes', 'texto');

function args() {
  const a = process.argv.slice(2);
  const opt = { ocr: false, from: null, to: null, rest: [] };
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '--ocr') opt.ocr = true;
    else if (a[i] === '--from') opt.from = a[++i];
    else if (a[i] === '--to') opt.to = a[++i];
    else opt.rest.push(a[i]);
  }
  return opt;
}

// The text of each page, as a list of pages of lines
function pages(file, ocr) {
  if (/\.txt$/i.test(file)) return [fs.readFileSync(file, 'utf8').split('\n')];
  if (!ocr) return execFileSync('pdftotext', ['-enc', 'UTF-8', file, '-'], { maxBuffer: 1 << 28 }).toString('utf8').split('\f').map((p) => p.split('\n'));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lawocr-'));
  execFileSync('pdftoppm', ['-r', '300', '-gray', '-png', file, path.join(dir, 'p')]);
  const imgs = fs.readdirSync(dir).filter((f) => f.endsWith('.png')).sort();
  const out = imgs.map((f) => execFileSync('tesseract', [path.join(dir, f), '-', '-l', 'spa', '--psm', '6'], { maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }).toString('utf8').split('\n'));
  fs.rmSync(dir, { recursive: true, force: true });
  return out;
}

const norm = (s) => s.replace(/\s+/g, ' ').replace(/\d+/g, '#').trim().toLowerCase();
const ART = /^(ART[IÍ]CULO\.?|Art[ií]culo\.?|Art\.|ART\.)\s*\d+/;
const HEAD = /^(LIBRO|T[IÍ]TULO|CAP[IÍ]TULO|SECCI[OÓ]N|PARTE)\b/;
const START = /^(P[AÁ]RRAFO|Párrafo|PÁRRAFO|[a-z]\)|\d{1,2}\)|\d{1,2}\.\s|[IVXL]+\.\s|[-•·]\s|CONSIDERANDO|Considerando|VISTA|Vista|VISTOS|HA DADO LA SIGUIENTE|DADA en|DADA EN|PROMULGO|Promulgo)/;

function clean(pgs) {
  // Lines that repeat on at least 40% of pages (headers, footers), and bare page numbers. Only from 10 pages: in a
  // short law a signature or a place name can sit on 40% of the pages and is part of the law.
  // A list mark alone on its line ("1.", "a)", "II.-") repeats on many pages too, but it is part of the law.
  const LISTMARK = /^(\d{1,3}|#|[a-zñ]|[ivxl]{1,6})\s*[.)\-–]+\s*-?$/i;
  const count = new Map();
  for (const p of pgs) for (const l of new Set(p.map(norm).filter(Boolean))) count.set(l, (count.get(l) || 0) + 1);
  const repeated = new Set([...count].filter(([l, n]) => pgs.length >= 10 && n >= 3 && n >= pgs.length * 0.4 && l.length < 120 && !LISTMARK.test(l)).map(([l]) => l));
  const lines = [];
  for (const p of pgs) for (const raw of p) {
    const l = raw.replace(/\u00ad/g, '').replace(/[ \t]+/g, ' ').trim();
    if (!l) { lines.push(''); continue; }
    if (/^(p[aá]g(ina)?\.?\s*)?\d{1,4}(\s*(de|of|\/)\s*\d{1,4})?$/i.test(l)) continue;
    if (repeated.has(norm(l)) && !ART.test(l) && !HEAD.test(l)) continue;
    lines.push(l);
  }
  // Join lines into paragraphs: a new block at an article, a heading, a párrafo or a list item, or after a blank line
  // that follows a sentence end
  const blocks = [];
  let cur = '';
  const flush = () => { if (cur.trim()) blocks.push(cur.trim()); cur = ''; };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (!l) { if (/[.:;]$/.test(cur)) flush(); continue; }
    if (ART.test(l) || HEAD.test(l) || START.test(l) || /^(\d{1,3}|[a-z]|[IVXL]{1,6})\s*[.)]-?$/.test(l)) { flush(); cur = l; if (HEAD.test(l) && l === l.toUpperCase() && l.length < 120) flush(); continue; }
    if (!cur) { cur = l; continue; }
    if (/[A-Za-zÁÉÍÓÚáéíóúñÑ]-$/.test(cur) && /^[a-záéíóúñ]/.test(l)) cur = cur.slice(0, -1) + l;
    else cur += ' ' + l;
  }
  flush();
  return blocks;
}

function report(blocks) {
  const nums = [];
  for (const b of blocks) { const m = /^(?:ART[IÍ]CULO\.?|Art[ií]culo\.?|Art\.|ART\.)\s*(\d+)/.exec(b); if (m) nums.push(Number(m[1])); }
  const uniq = [...new Set(nums)].sort((a, b) => a - b);
  const max = uniq.length ? uniq[uniq.length - 1] : 0;
  const gaps = [];
  for (let n = 1; n <= max && gaps.length < 30; n++) if (!uniq.includes(n)) gaps.push(n);
  return { articles: uniq.length, max, gaps };
}

if (require.main === module) {
  const opt = args();
  const [id, file] = opt.rest;
  if (!id || !file) { console.error('usage: node scripts/law-text.js <id> <file.pdf|file.txt> [--ocr] [--from "…"] [--to "…"]'); process.exit(2); }
  const pgs = pages(file, opt.ocr);
  let blocks = clean(pgs);
  if (opt.from) { const i = blocks.findIndex((b) => b.startsWith(opt.from)); if (i < 0) { console.error('--from not found'); process.exit(1); } blocks = blocks.slice(i); }
  if (opt.to) { const i = blocks.findIndex((b) => b.includes(opt.to)); if (i < 0) { console.error('--to not found'); process.exit(1); } blocks = blocks.slice(0, i + 1); }
  fs.mkdirSync(OUT, { recursive: true });
  const text = blocks.join('\n\n') + '\n';
  fs.writeFileSync(path.join(OUT, id + '.txt'), text);
  const r = report(blocks);
  console.log(`${id}: ${pgs.length} pages, ${text.length} characters, ${blocks.length} paragraphs, ${r.articles} articles (highest ${r.max})${r.gaps.length ? ', missing numbers: ' + r.gaps.join(' ') : ''}${opt.ocr ? ' [OCR: needs a person to check it]' : ''}`);
}

module.exports = { clean, report };
