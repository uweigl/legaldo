// One page per question people really ask (/respuestas/<slug>): every question of the Biblioteca Juris (`faq` in
// config/leyes/<id>.js) with its answer, what the law says about it, the official wording of the articles the answer
// cites, the source and the matching service. Nothing is written here: a new question in a law's file gets its page by
// itself. Repealed laws give none.
const leyes = require('../config/leyes');
const PICKS = require('../config/respuestas');
const { byId } = require('../config/services');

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

// How much two texts speak of the same thing: the words they share, a rare one ("casación") counting far more than one
// found everywhere ("tiempo"). Words by their first six letters, without accents or plural.
const COMMON = new Set('que por para con los las una uno unos unas del sus como cuando donde cual cuales cuanto cuantos cuanta cuantas puedo puede pueden debe deben tengo tiene tienen esta este esto estos estas ese esa eso hay son ser mas sin sobre ley leyes dominicana dominicano republica pais persona personas hago hace hacer dice dicen usted ustedes sigue siguen todavia quien quienes algo todo toda todos todas otro otra otros otras tambien solo cada desde hasta entre segun porque pero nada muy fue han haya sea articulo articulos juris abogado caso casos'.split(' '));
// Two questions are not alike for asking "how much is the fine" or "where do I report it"
const ASKING = new Set('significa denuncio denuncia denunciar quejo queja cuesta pagan paga pago dura duran multa multas pena diferencia requisitos necesito vigente derogada derogo fija saca saco edad dias meses anos tiempo plazo reclamar obligatorio obligatoria permiso nueva nuevo pais precio pasa dan dar tienen qu quito quita quitar quitaron gano gana entro dinero cobrar empresa hoy'.split(' '));
const stem = (w) => (/\d/.test(w) ? w : (w.length > 4 ? w.replace(/s$/, '') : w).slice(0, 6));
const ASK = new Set([...ASKING].map(stem));
const terms = (s) => new Set(fold(s).split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !COMMON.has(w)).map(stem));
const seenIn = Object.create(null); let texts = 0;
const learn = (s) => { texts++; for (const w of terms(s)) seenIn[w] = (seenIn[w] || 0) + 1; };
for (const l of leyes.laws) { (l.faq || []).forEach((f) => learn(f.q.es + ' ' + f.a.es)); (l.articles || []).forEach((a) => learn(a.es)); (l.parts || []).forEach((p) => learn(p.h.es + ' ' + p.p.es)); }
const rare = (w) => Math.log((texts + 1) / ((seenIn[w] || 0) + 0.5));
const size = (set) => { let t = 0; for (const w of set) t += rare(w) ** 2; return Math.sqrt(t) || 1; };
const like = (a, b) => { let t = 0; for (const w of a) if (b.has(w)) t += rare(w) ** 2; return t ? t / (size(a) * size(b)) : 0; };
for (const it of list) { it.tq = terms(it.q.es); it.ta = terms(it.q.es + ' ' + it.a.es); it.tk = new Set([...it.tq].filter((w) => !ASK.has(w) && !/^20\d\d$/.test(w))); }

// What was chosen by reading (not yet by a lawyer) for a question (config/respuestas.js): its article, its service, the
// part of the explanation. A question no longer
// there under the same address simply falls back to the rules below.
const chosen = (it, kind) => (PICKS[it.slug] || {})[kind];

// The part of the law's explanation that speaks most about this question; its heading counts most
function partOf(it) {
  const pick = chosen(it, 'part');
  if (pick !== undefined) { const p = (it.law.parts || []).find((x) => pick && x.h.es.startsWith(pick)); if (p || !pick) return p || null; }
  let best = null, top = 0.22;
  for (const p of it.law.parts || []) {
    const h = terms(p.h.es), s = like(it.tq, h) + like(it.ta, terms(p.h.es + ' ' + p.p.es));
    if (s > top) { top = s; best = p; }
  }
  return best;
}

// The articles the question or its answer names, as numbers: "artículo 233", "(arts. 5 y 6)". One of another law
// ("artículo 40 de la Constitución") is left out, since the text shown is this law's.
function numbers(it) {
  const out = [], re = /\bart(?:[ií]culos?|s?\.)\s+(\d+(?:\s*(?:,|y|e)\s*\d+)*)(?=([^.;)]{0,40}))/gi;
  for (let m; (m = re.exec(it.a.es));) {
    if (/^\s*(?:-\d|bis\b)/i.test(m[2])) continue;   // "369-6" and "6 bis" are articles of their own, not the 369 or the 6
    const own = /^\s*de la ley\s+(\d[\d-]*)/i.exec(m[2]);
    if (!(own && it.law && own[1] === it.law.number) && /^\s*(?:de la|del|de)\s+(?:nuev[oa]\s+|actual\s+)?(?:ley|constituci|c[oó]digo|decreto|reglamento|convenio|resoluci)/i.test(m[2])) continue;
    for (const n of m[1].match(/\d+/g)) if (!out.includes(n)) out.push(n);
  }
  return out.slice(0, 4);
}
// The article chosen by reading goes first ([]: none, when the one named is another law's); then the ones the answer
// names; for a new question that names none, the key article of its law
// (`articles`) that says the same thing beyond doubt.
function cited(it) {
  const pick = chosen(it, 'art');
  if (pick !== undefined) return pick;
  const named = numbers(it);
  if (named.length) return named;
  let best = null, top = 1.1;
  for (const a of it.law.articles || []) { const t = terms(a.es), s = like(it.tq, t) + like(it.ta, t); if (s > top) { top = s; best = a.n; } }
  return best ? [best] : [];
}
// An article's official wording runs from its number to the next one, chapter titles left out
const START = /^(?:art[ií]culos?\.?|arts?\.)\s*\d/i, CLOSE = /^(?:dad[ao] en|promulgo|transitori[ao]s?\b|(?:t[ií]tulo|cap[ií]tulo|secci[oó]n)\s+[ivxl\d]+\b)/i;
function wording(text, n) {
  const at = text.blocks.findIndex((x) => x.id === 'art-' + n);
  if (at < 0) return null;
  const out = [text.blocks[at].t];
  for (let i = at + 1; i < text.blocks.length; i++) { const b = text.blocks[i]; if (b.id || b.head || START.test(b.t) || CLOSE.test(b.t)) break; out.push(b.t); }
  return out.map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
}
// Word for word; of a long article, its beginning and the sentences that speak of the question, each gap marked […]
const LONG = 900;
function excerpt(paras, w) {
  if (paras.join(' ').length <= LONG) return { paras, cut: false };
  const bits = [];
  paras.forEach((p, i) => { (p.length > 420 ? p.split(/(?<=[.;:])(?<!\b(?:arts?|n[uú]ms?|nos?|g|o|d|dr|lic|ud)\.)\s+/i) : [p]).forEach((t) => bits.push({ i, t, k: bits.length })); });
  let room = LONG;
  const keep = new Set();
  const take = (b) => { if (b.t.length > room && keep.size) return; keep.add(b.k); room -= b.t.length; };
  take(bits[0]);
  if (bits[0].t.length < 170 && bits[1]) take(bits[1]);
  bits.map((b) => [b, like(w, terms(b.t)) * Math.sqrt(Math.min(1, b.t.length / 120))]).filter(([, s]) => s > 0.08).sort((a, b) => b[1] - a[1]).slice(0, 5).forEach(([b]) => { if (!keep.has(b.k)) take(b); });
  if (LONG - room < 170) { const b = bits.find((x) => !keep.has(x.k)); if (b) keep.add(b.k); }   // never the title alone
  const out = []; let last = -1, para = -1;
  for (const b of bits.filter((x) => keep.has(x.k))) {
    const gap = b.k !== last + 1, t = b.t.length > LONG ? b.t.slice(0, LONG).replace(/\s+\S*$/, '') + ' […]' : b.t;
    if (b.i === para) out[out.length - 1] += (gap ? ' […] ' : ' ') + t; else out.push((gap ? '[…] ' : '') + t);
    last = b.k; para = b.i;
  }
  if (last !== bits.length - 1) out[out.length - 1] += ' […]';
  return { paras: out, cut: true };
}
// Our copy of a law can be the text as first published. Where the law's file says a later law changed the article
// ("Desde la Ley 30-26: …") and the copy does not carry that change, the old wording is not shown as if it were the law
const outdated = (law, key, paras) => Boolean(key && (/ya no vale|qued[oó] sin efecto|TC\/\d/i.test(key.es) || (key.es.replace(/antes de la Ley \S+/g, '').match(/\b\d{1,3}-\d{2}\b/g) || []).some((n) => n !== law.number && !paras.join(' ').includes(n))));
// Whether an article of a law can be shown: we have it, and as it stands today
const keyOf = (law, n) => (law.articles || []).find((a) => a.n === n);
function showable(law, text, n) { const all = wording(text, n); return all && !outdated(law, keyOf(law, n), all) ? all : null; }
// { n, paras, t (the same in one line), cut, gist: what the article says in plain words, where the law's file has it }
function articles(it, text) {
  if (!text) return [];
  const quote = (nums) => nums.map((n) => {
    const all = showable(it.law, text, n), key = keyOf(it.law, n);
    if (!all) return null;
    const x = excerpt(all, it.ta);
    return { n, ...x, t: x.paras.join(' '), gist: key && key.es ? { es: key.es, en: key.en, de: key.de } : null };
  }).filter(Boolean);
  return quote(cited(it));
}

// The service that fits the question: the one chosen for it, or the law's first
function serviceIds(it) {
  const ids = it.law.services || [], pick = chosen(it, 'svc');
  return pick === null ? [] : pick && byId[pick] ? [pick, ...ids.filter((x) => x !== pick)] : ids;
}

// Other questions: the same law's first (closest to this one on top), then those of other laws that really speak of the same
function others(it) {
  const close = (x) => like(it.tq, x.tq) * 0.65 + like(it.ta, x.ta) * 0.6;
  const by = (a, b) => b[1] - a[1] || a[0].i - b[0].i;
  const same = list.filter((x) => x.law === it.law && x !== it).map((x) => [x, close(x)]).sort(by).map(([x]) => x);
  const mine = serviceIds(it)[0], near = [];
  for (const x of list) {
    if (x.law === it.law) continue;
    if (![...it.tk].some((w) => x.ta.has(w)) || ![...x.tk].some((w) => it.ta.has(w))) continue;
    const s = close(x) + (mine && serviceIds(x)[0] === mine ? 0.16 : 0) + ((it.law.related || []).includes(x.law.id) ? 0.05 : 0) + (x.law.topic === it.law.topic ? 0.03 : 0);
    if (s >= 0.34) near.push([x, s]);
  }
  return { same, near: near.sort(by).slice(0, 5).map(([x]) => x) };
}
// The search of /respuestas where there is no script (with it, the page filters as you type): the questions closest to
// what was typed, in any of the three languages
const inAll = (v) => [v.es, v.en, v.de].filter(Boolean).join(' ');
function search(q, max = 25) {
  const w = [...terms(String(q || '').slice(0, 80))];
  if (!w.length) return [];
  const has = (set, x) => { if (set.has(x)) return 1; if (x.length < 6) for (const y of set) if (y.startsWith(x)) return 0.7; return 0; };
  const out = [];
  for (const it of list) {
    if (!it.wq) { it.wq = terms(inAll(it.q) + ' ' + inAll(it.law.short) + ' ' + (it.law.number || '')); it.wa = terms(inAll(it.a)); }
    let s = 0, n = 0;
    for (const x of w) { const v = Math.max(has(it.wq, x), has(it.wa, x) * 0.4); if (v) { n++; s += v * rare(x); } }
    if (n >= Math.ceil(w.length / 2)) out.push([it, s * (n / w.length)]);
  }
  return out.sort((a, b) => b[1] - a[1]).slice(0, max).map(([x]) => x);
}
const of = (law, i) => list.find((x) => x.law.id === law.id && x.i === i) || null;
const groups = () => Object.entries(leyes.TOPICS).map(([id, name]) => ({ id, name, laws: leyes.laws.filter((l) => l.topic === id).map((law) => ({ law, items: list.filter((x) => x.law === law) })).filter((g) => g.items.length) })).filter((g) => g.laws.length);

module.exports = { list, bySlug, closest, partOf, numbers, cited, wording, outdated, showable, articles, serviceIds, others, search, of, groups, slugOf };
