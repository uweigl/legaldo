// The German of the law files, kept beside them: config/leyes/de/<id>.json holds { key: German } where the key is a
// fingerprint of the Spanish and English it translates (config/leyes/index.js puts it in). A text that was reworded no
// longer finds its German and shows the English until it is translated again.
//   node scripts/law-german.js                 what has no German yet, per law
//   node scripts/law-german.js out <folder>    writes those texts, one JSON per law: { place: { es, en } }
//   node scripts/law-german.js in <folder>     takes them back translated ({ place: "German" }, same places) and drops what is no longer used
const fs = require('node:fs');
const path = require('node:path');
const { laws, germanKey, eachText } = require('../config/leyes');
const DIR = path.join(__dirname, '../config/leyes/de');
const [, , mode, dir] = process.argv;
let left = 0;
if (mode === 'in') fs.mkdirSync(DIR, { recursive: true });
for (const law of laws) {
  const file = path.join(DIR, law.id + '.json');
  const have = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  if (mode === 'in') {
    const f = path.join(dir, law.id + '.json');
    const got = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
    const src = path.join(dir, '../in', law.id + '.json');   // the texts as they were sent out, when kept beside
    const sent = fs.existsSync(src) ? JSON.parse(fs.readFileSync(src, 'utf8')) : null;
    const byKey = {};
    for (const [place, de] of Object.entries(got)) { const t = sent && sent[place]; if (t && typeof de === 'string' && de.trim()) byKey[germanKey(t)] = de.trim(); }
    const next = {};
    eachText(law, (t) => { const k = germanKey(t), de = byKey[k] || have[k]; if (de && !(t.de && t.de !== de && !have[k])) next[k] = de; });
    if (Object.keys(next).length) fs.writeFileSync(file, JSON.stringify(next, null, 1) + '\n'); else if (fs.existsSync(file)) fs.unlinkSync(file);
    continue;
  }
  const todo = {};
  eachText(law, (t, place) => { if (!t.de) todo[place] = { es: t.es, en: t.en }; });
  const n = Object.keys(todo).length;
  if (!n) continue;
  left += n;
  if (mode === 'out') { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, law.id + '.json'), JSON.stringify(todo, null, 1)); }
  else console.log(law.id, n);
}
if (mode !== 'in') console.log(left ? `${left} texts without German` : 'every text has its German');
