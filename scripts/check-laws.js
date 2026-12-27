// Checks the law library's files (config/leyes/*.js) against the shape in config/leyes/index.js.
// Usage: node scripts/check-laws.js [file …]   (no files: all of them). Exits 1 on any problem.
const fs = require('node:fs');
const path = require('node:path');

const DIR = path.join(__dirname, '..', 'config', 'leyes');
const { TOPICS } = require(path.join(DIR, 'index.js'));
const services = require('../config/services');

const files = process.argv.slice(2).length
  ? process.argv.slice(2).map((f) => path.resolve(f))
  : fs.readdirSync(DIR).filter((f) => /^[a-z0-9-]+\.js$/.test(f) && f !== 'index.js').map((f) => path.join(DIR, f));
const allIds = new Set(fs.readdirSync(DIR).filter((f) => /\.js$/.test(f) && f !== 'index.js').map((f) => f.replace(/\.js$/, '')));

let bad = 0;
function check(file) {
  const errs = [];
  const err = (m) => errs.push(m);
  let l;
  try { delete require.cache[require.resolve(file)]; l = require(file); } catch (e) { err('does not load: ' + e.message); }
  if (l) {
    const pair = (o, where, max) => {
      if (!o || typeof o !== 'object') return err(`${where}: missing { es, en }`);
      for (const k of ['es', 'en']) {
        const v = o[k];
        if (typeof v !== 'string' || !v.trim()) err(`${where}.${k}: empty`);
        else {
          if (/<[a-z/!]/i.test(v)) err(`${where}.${k}: no HTML`);
          if (max && v.length > max) err(`${where}.${k}: ${v.length} characters, at most ${max}`);
          if (k === 'es' && /\bsu abogad[oa]\b/i.test(v)) err(`${where}.es: before hiring say "un abogado de Juris"`);
          if (k === 'en' && /\byour (lawyer|attorney)\b/i.test(v)) err(`${where}.en: before hiring say "a Juris lawyer"`);
          if (/\[(fuente|source|cita|todo|tbd)|lorem|xxx/i.test(v)) err(`${where}.${k}: placeholder text`);
        }
      }
    };
    const base = path.basename(file, '.js');
    if (l.id !== base) err(`id "${l.id}" must equal the file name "${base}"`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(l.id || '') || (l.id || '').length > 80) err('id: lowercase words joined by "-", at most 80 characters');
    if (l.number !== null && !/^[0-9]+(-[0-9]{2,4})?(-bis)?$/.test(l.number || '')) err(`number "${l.number}": like 16-92, 1306-bis, or null`);
    if (!['ley', 'codigo', 'constitucion'].includes(l.kind)) err('kind: ley | codigo | constitucion');
    pair(l.short, 'short', 90);
    if (typeof l.official !== 'string' || l.official.length < 5) err('official: the full Spanish title');
    if (l.date !== null && !/^\d{4}-\d{2}-\d{2}$/.test(l.date || '')) err('date: YYYY-MM-DD or null');
    if (l.gaceta !== null && (typeof l.gaceta !== 'string' || !l.gaceta.trim())) err('gaceta: a string or null');
    if (!l.status || !['vigente', 'modificada', 'derogada'].includes(l.status.code)) err('status.code: vigente | modificada | derogada');
    else if (l.status.note !== null) pair(l.status.note, 'status.note');
    if (!TOPICS[l.topic]) err(`topic "${l.topic}": one of ${Object.keys(TOPICS).join(', ')}`);
    if (!fs.existsSync(path.join(__dirname, '..', 'public', 'img', 'leyes', base + '.webp'))) err(`its picture public/img/leyes/${base}.webp: add a scene scripts/law-art3d/sc/${base}.py and run foto.py ${base} final`);
    if (l.art !== undefined) err('art: each law has its own picture now (public/img/leyes/<id>.webp); remove the field');
    pair(l.summary, 'summary', 160);
    pair(l.intro, 'intro', 700);
    if (!Array.isArray(l.parts) || l.parts.length < 4 || l.parts.length > 10) err('parts: 4–10 sections');
    else l.parts.forEach((p, i) => { pair(p.h, `parts[${i}].h`, 90); pair(p.p, `parts[${i}].p`, 1600); if (p.art !== undefined) err(`parts[${i}].art: section drawings were removed`); });
    // What the law gives a person and what it asks of them, in a line each (the top of the page; also the spine of a
    // short video). rights: 2–6 lines; duties: 0–6 (some laws ask nothing of a person directly).
    {
      if (!Array.isArray(l.rights) || l.rights.length < 2 || l.rights.length > 6) err('rights: 2–6 lines');
      else l.rights.forEach((x, i) => pair(x, `rights[${i}]`, 200));
      if (!Array.isArray(l.duties) || l.duties.length > 6) err('duties: 0–6 lines');
      else l.duties.forEach((x, i) => pair(x, `duties[${i}]`, 200));
    }
    // The law's history (oldest first, each line from a source) and a three-question true-or-false game
    {
      if (!Array.isArray(l.history) || l.history.length < 1 || l.history.length > (l.kind === 'constitucion' ? 18 : 6)) err('history: 1–6 lines (the Constitution up to 18)');
      else l.history.forEach((h, i) => { if (!/^\d{4}$/.test(String(h.year)) || Number(h.year) < 1492 || Number(h.year) > 2100) err(`history[${i}].year: a year like 1992`); if (i && Number(h.year) < Number(l.history[i - 1].year)) err(`history[${i}]: oldest first`); pair(h, `history[${i}]`, 260); });
    }
    {
      if (!Array.isArray(l.quiz) || l.quiz.length !== 3) err('quiz: 3 questions');
      else { l.quiz.forEach((x, i) => { pair(x.q, `quiz[${i}].q`, 200); pair(x.a, `quiz[${i}].a`, 300); if (typeof x.true !== 'boolean') err(`quiz[${i}].true: true or false`); }); if (l.quiz.every((x) => x.true) || l.quiz.every((x) => !x.true)) err('quiz: mix true and false answers'); }
    }
    pair(l.story, 'story', 1200);
    if (l.joke !== null) pair(l.joke, 'joke', 400);
    if (l.articles !== undefined) {
      if (!Array.isArray(l.articles)) err('articles: a list');
      else l.articles.forEach((a, i) => { if (!/^[0-9]+( ?(bis|ter|[a-z]))?$/i.test(String(a.n || ''))) err(`articles[${i}].n "${a.n}": the article number`); pair(a, `articles[${i}]`, 600); if (a.ley !== undefined && a.ley !== 'otra' && !fs.existsSync(path.join(DIR, a.ley + '.js'))) err(`articles[${i}].ley "${a.ley}": a law id in the library, or 'otra'`); });
    }
    if (!Array.isArray(l.faq) || l.faq.length < 3 || l.faq.length > 8) err('faq: 3–8 questions');
    else l.faq.forEach((f, i) => { pair(f.q, `faq[${i}].q`, 160); pair(f.a, `faq[${i}].a`, 900); });
    if (!Array.isArray(l.services)) err('services: a list (may be empty)');
    else l.services.forEach((s) => { if (!services.byId[s]) err(`services: "${s}" is not in config/services.js`); });
    if (!Array.isArray(l.related)) err('related: a list (may be empty)');
    else l.related.forEach((r) => { if (r === l.id) err('related: not itself'); else if (!allIds.has(r)) console.warn(`  note ${base}: related "${r}" has no file yet`); });
    if (!Array.isArray(l.sources) || !l.sources.length) err('sources: at least one');
    else l.sources.forEach((s, i) => { if (!s || typeof s.name !== 'string' || !s.name.trim()) err(`sources[${i}].name`); if (!/^https:\/\/[^\s]+$/.test((s && s.url) || '')) err(`sources[${i}].url: https`); });
    // The full official text (config/leyes/texto/<id>.txt): where it was copied from, and that it is really there
    if (l.fulltext === undefined) console.warn(`  note ${base}: no full text yet`);
    else {
      const f = l.fulltext || {};
      if (typeof f.name !== 'string' || !f.name.trim()) err('fulltext.name: who publishes the copy');
      if (!/^https:\/\/[^\s]+$/.test(f.url || '')) err('fulltext.url: https');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(f.fetched || '')) err('fulltext.fetched: YYYY-MM-DD');
      if (f.edition !== undefined) pair(f.edition, 'fulltext.edition', 160);
      if (typeof f.ocr !== 'boolean') err('fulltext.ocr: true when read by OCR from a scan');
      if (f.page !== undefined && !(Number.isInteger(f.page) && f.page > 0)) err('fulltext.page: the PDF page where the law starts');
      const tf = path.join(DIR, 'texto', base + '.txt');
      if (!fs.existsSync(tf)) err('fulltext: config/leyes/texto/' + base + '.txt is missing');
      else {
        const tx = fs.readFileSync(tf, 'utf8');
        if (tx.length < 800) err('fulltext: the text is too short to be the whole law');
        if (/<[a-z/!]/i.test(tx.slice(0, 5000))) err('fulltext: plain text, no HTML');
        (l.articles || []).filter((a) => !a.ley).forEach((a) => { const n = String(a.n).split(/\s/)[0]; if (!new RegExp('(ART[IÍ]CULO\\.?|Art[ií]culo\\.?|Art\\.|ART\\.)\\s*' + n + '\\b').test(tx)) console.warn(`  note ${base}: article ${a.n} not found in the full text`); });
      }
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(l.checked || '')) err('checked: YYYY-MM-DD');
  }
  if (errs.length) { bad++; console.log(`✗ ${path.basename(file)}\n  - ${errs.join('\n  - ')}`); } else console.log(`✓ ${path.basename(file)}`);
}

files.forEach(check);
console.log(bad ? `${bad} of ${files.length} with problems` : `all ${files.length} fine`);
process.exit(bad ? 1 : 0);
