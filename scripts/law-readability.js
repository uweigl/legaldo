// How easy each law page is to read in Spanish: the INFLESZ scale (Szigriszt-Pazos), 206.835 − 62.3 × syllables per
// word − words per sentence. Above 65 is easy (what a farmer, a home cleaner or anyone with primary school follows),
// 55–65 is normal, under 55 is hard. Counts the parts a visitor reads: intro, the parts, the story, the FAQ answers,
// rights and duties, the history and the quiz. Usage: node scripts/law-readability.js [id …]   (prints the hardest first)
const leyes = require('../config/leyes');

const V = 'aeiouáéíóúü';
function syllables(word) {
  const w = word.toLowerCase().replace(/[^a-záéíóúüñ]/g, '');
  if (!w) return 0;
  // groups of vowels, split where a strong pair (a, e, o) or an accented weak vowel breaks the diphthong
  let n = 0, prev = '';
  for (const ch of w) {
    if (V.includes(ch)) {
      const strong = (c) => 'aeoáéó'.includes(c) || 'íú'.includes(c);
      if (!V.includes(prev) || (strong(prev) && strong(ch))) n++;
    }
    prev = ch;
  }
  return Math.max(1, n);
}
function score(text) {
  const sentences = text.split(/[.!?¿¡:;]+\s|\n+/).map((s) => s.trim()).filter((s) => /[a-záéíóú]/i.test(s));
  const words = text.split(/\s+/).filter((w) => /[a-záéíóúñ]/i.test(w));
  if (!words.length) return null;
  const syl = words.reduce((a, w) => a + syllables(w), 0);
  return Math.round(206.835 - 62.3 * (syl / words.length) - words.length / Math.max(1, sentences.length));
}
const textOf = (l) => [l.intro.es, ...l.parts.map((p) => p.p.es), l.story.es, ...l.faq.map((f) => f.a.es),
  ...(l.rights || []).map((r) => r.es), ...(l.duties || []).map((r) => r.es), ...(l.history || []).map((h) => h.es),
  ...(l.quiz || []).flatMap((x) => [x.q.es, x.a.es])].join('\n');
const band = (s) => (s >= 65 ? 'fácil' : s >= 55 ? 'normal' : 'difícil');

module.exports = { score, syllables, textOf, band };
if (require.main === module) {
  const ids = process.argv.slice(2);
  const rows = leyes.laws.filter((l) => !ids.length || ids.includes(l.id)).map((l) => ({ id: l.id, s: score(textOf(l)), parts: l.parts.map((p) => score(p.p.es)) }));
  rows.sort((a, b) => a.s - b.s);
  for (const r of rows) console.log(`${String(r.s).padStart(4)} ${band(r.s).padEnd(7)} ${r.id}   parts: ${r.parts.join(' ')}`);
  const avg = Math.round(rows.reduce((a, r) => a + r.s, 0) / rows.length);
  console.log(`average ${avg} (${band(avg)}), ${rows.filter((r) => r.s < 55).length} hard of ${rows.length}`);
}
