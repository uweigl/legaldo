// One page per question people really ask (/respuestas/<slug>): every question of the Biblioteca Juris (`faq` in
// config/leyes/<id>.js) with its answer, what the law says about it, the official wording of the articles the answer
// cites, the source and the matching service. Nothing is written here: a new question in a law's file gets its page by
// itself. Repealed laws give none.
const leyes = require('../config/leyes');

const fold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function slugOf(q) {
  const w = fold(q).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (w.length <= 80) return w;
  return w.slice(0, 81).replace(/-[^-]*$/, '');
}
const STOP = new Set('que por para con los las una uno del sus como cuando donde cual cuanto cuantos puedo puede pueden debe tengo tiene esta este ese esa hay son ser mas sin sobre ley dominicana dominicano republica the and for'.split(' '));
const words = (s) => new Set(fold(s).split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.replace(/e?s$/, '').slice(0, 6)));
const shared = (a, b) => { let n = 0; for (const w of a) if (b.has(w)) n++; return n; };

const list = [], bySlug = Object.create(null);
for (const law of leyes.laws) {
  if (law.status.code === 'derogada') continue;
  (law.faq || []).forEach((f, i) => {
    let slug = slugOf(f.q.es);
    if (bySlug[slug]) slug += '-' + (law.number || law.id).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const it = { slug, law, i, q: f.q, a: f.a, w: words(f.q.es) };
    list.push(it); bySlug[slug] = it;
  });
}

// An address whose question was reworded still finds it: the closest one, when most of its words are the same
function closest(slug) {
  const w = words(String(slug).slice(0, 120).replace(/-/g, ' '));
  if (w.size < 2) return null;
  let best = null, top = 0;
  for (const it of list) { const s = shared(w, it.w) / Math.max(w.size, it.w.size); if (s > top) { top = s; best = it; } }
  return top >= 0.6 ? best : null;
}

// The part of the law's explanation that speaks most about this question
function partOf(it) {
  const w = words(it.q.es + ' ' + it.a.es);
  let best = null, top = 2;
  for (const p of it.law.parts || []) { const s = shared(w, words(p.h.es + ' ' + p.p.es)); if (s > top) { top = s; best = p; } }
  return best;
}

// The articles the answer names, as numbers: "artículo 233", "(arts. 5 y 6)". One of another law ("artículo 40 de la
// Constitución") is left out, since the text shown is this law's.
function numbers(it) {
  const out = [], re = /\bart(?:[ií]culos?|s?\.)\s+(\d+(?:\s*(?:,|y|e)\s*\d+)*)(?=([^.;)]{0,40}))/gi;
  for (let m; (m = re.exec(it.a.es));) {
    if (/^\s*(?:de la|del|de)\s+(?:ley|constituci|c[oó]digo|decreto|reglamento|convenio|resoluci)/i.test(m[2])) continue;
    for (const n of m[1].match(/\d+/g)) if (!out.includes(n)) out.push(n);
  }
  return out.slice(0, 4);
}
// Their official wording, word for word; a long one stops at the end of a sentence and says so
function articles(it, text) {
  if (!text) return [];
  return numbers(it).map((n) => {
    const b = text.blocks.find((x) => x.id === 'art-' + n);
    if (!b) return null;
    let t = b.t.replace(/\s+/g, ' '), cut = false;
    if (t.length > 900) { const at = Math.max(t.lastIndexOf('. ', 900), t.lastIndexOf('; ', 900)); t = t.slice(0, at > 300 ? at + 1 : 900); cut = true; }
    return { n, t, cut };
  }).filter(Boolean);
}
// Other questions: the same law's first, then the ones of its topic that share the most words
function others(it) {
  const same = list.filter((x) => x.law === it.law && x !== it);
  const near = list.filter((x) => x.law !== it.law).map((x) => [x, shared(it.w, x.w) + (x.law.topic === it.law.topic ? 0.5 : 0)]).filter(([, s]) => s >= 1.5).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([x]) => x);
  return { same, near };
}
const of = (law, i) => list.find((x) => x.law.id === law.id && x.i === i) || null;
const groups = () => Object.entries(leyes.TOPICS).map(([id, name]) => ({ id, name, laws: leyes.laws.filter((l) => l.topic === id).map((law) => ({ law, items: list.filter((x) => x.law === law) })).filter((g) => g.items.length) })).filter((g) => g.laws.length);

module.exports = { list, bySlug, closest, partOf, numbers, articles, others, of, groups, slugOf };
