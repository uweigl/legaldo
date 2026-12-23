// The Biblioteca Juris search (/leyes): one index, in memory, of every passage of every law: its names, summary, what
// it gives and asks, its sections, the questions people ask, its history, the key articles and, where it is shown, the
// full official text article by article. A search ranks the laws by the words they hold (the name counts most), finds
// the passages that answer, marks the words, and links each passage to its place on the law page (a text fragment,
// so the browser scrolls to the line and marks it). Words match by their first six letters (a trailing s dropped), the
// word being typed matches as a beginning, a slip of a letter or two is corrected from the library's own words, German
// is read through Leo's glossary, "16-92" or "1692" finds the law and "art 85" its article. All on our server.
const leyes = require('../config/leyes');

const fold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const STOP = new Set(('de la el del los las que en y the of me mi mis se un una unos unas por con sin no si lo le les su sus es al para como my a an ' +
  'to in for is i and or o u e ni ya pero mas muy este esta esto ese esa eso yo usted ustedes tu te nos ser estar fue era hay tengo tiene tienen ' +
  'puedo puede pueden debo debe deben hacer que cual cuales cuando donde quien what which when where who can do does how much many have has are ' +
  'be it on at with was will would if your you this that there they them about from am while after before get got still cuanto cuantos cuanta cuantas quiero quiere quieren fue fueron vino vinieron venieron necesito saber tener tengo hago pasa paso ley law leyes laws dominicana dominicano republica rd').split(' '));
// A word's key: accent-blind, a plural s dropped, the first six letters (numbers whole)
const stem = (w) => (/\d/.test(w) ? w : (w.length > 4 && w.endsWith('s') ? w.slice(0, -1) : w).slice(0, 6));
const WORD = /[\p{L}\p{N}]+(?:-\d+)*/gu;

// Everyday words and the library's own (by key): they help a search, never required
const SAME = {
  bota: ['despido', 'dismissal'], botar: ['despido', 'dismissal'], botaro: ['despido', 'dismissal'], boten: ['despido'], fired: ['despido', 'dismissal', 'dismissed'], fire: ['despido', 'dismissal'],
  despid: ['dismissal', 'dismissed', 'fired'], cancel: ['despido', 'desahucio'], pregna: ['embarazada', 'embarazo'], embara: ['pregnant'],
  rent: ['alquiler', 'inquilino'], renter: ['inquilino'], tenant: ['inquilino', 'alquiler'], landlo: ['propietario', 'alquiler'], inquil: ['tenant'],
  deposi: ['deposit'], deposit: ['deposito'], herenc: ['inheritance'], inheri: ['herencia', 'sucesion'], testam: ['will'],
  divorc: ['divorce'], divorce: ['divorcio'], pensio: ['pension', 'manutencion'], manute: ['support', 'alimentos'], child: ['hijo', 'menor'],
  hijo: ['child', 'children'], tierra: ['land', 'terreno'], land: ['tierra', 'terreno', 'inmueble'], titulo: ['title'], title: ['titulo'],
  carro: ['vehiculo', 'vehicle'], car: ['vehiculo', 'carro'], motor: ['motocicleta', 'motorcycle'], licenc: ['license'], licens: ['licencia'],
  multa: ['fine'], fine: ['multa'], impues: ['tax'], tax: ['impuesto'], salari: ['wage', 'salary'], sueldo: ['salario', 'wage'], wage: ['salario'],
  vacati: ['vacaciones'], vacaci: ['vacation'], extra: ['extraordinaria', 'overtime'], usura: ['interes', 'intereses'], usurer: ['interes'], overti: ['extraordinaria'], regali: ['christmas', 'salario'], doble: ['regalia'], empres: ['company', 'sociedad'], compan: ['empresa', 'sociedad'],
  casero: ['propietario', 'inquilino', 'alquiler'], casera: ['propietario', 'inquilino', 'alquiler'], sacar: ['desalojo'], sacarm: ['desalojo'], sacan: ['desalojo'],
  chocar: ['accidente', 'transito'], choque: ['accidente', 'transito'], choco: ['accidente', 'transito'], robaro: ['robo'], quitar: ['embargo', 'hipoteca'], murio: ['herencia', 'sucesion', 'muerte'], fallec: ['herencia', 'sucesion', 'muerte'],
  visa: ['residencia'], reside: ['residence', 'residencia'], pasapo: ['passport'], passpo: ['pasaporte'], cedula: ['identity'], golpe: ['violencia'], abuse: ['violencia', 'abuso'],
};

// The law people mean by a plain question ("cuántos días de vacaciones") is the one for everyone, not the special one for
// soldiers, public employees or the elderly that uses the same words more often; naming the special case lifts this.
const LEAD = [
  [/\b(vacacion\w*|despid\w*|despedi\w*|bota\w*|boten|cesantia|preaviso|prestaciones|horas? extras?|doble sueldo|regalia|fired|dismiss\w*|vacation|severance|overtime)\b/, 'ley-16-92-codigo-de-trabajo', /\b(public[oa]s?|estado|gobierno|militar\w*|policia\w*|guardias?|vih|sida|hiv|aids|discapaci\w*|disab\w*|zonas? francas?|public|government|army|police)\b/],
  [/\b(pension(es)? alimen\w*|manutencion|child support)\b/, 'ley-136-03-codigo-de-ninos-ninas-y-adolescentes', /\b(ancian\w*|mayor(es)?|envejec\w*|viej\w*|elderly|mis padres|my parents)\b/],
  [/\bmultas?\b.*\btransito\b|\bcho(c\w+|que\w*)\b|\btraffic (fines?|tickets?)\b/, 'ley-63-17-movilidad-y-transito', /\b(discapaci\w*|disab\w*)\b/],
  [/\b(caser[oa]s?|inquilin\w*|alquil\w*|desaloj\w*|landlord|tenants?|evict\w*)\b/, 'ley-85-25-alquileres', null],
];

// What a passage is, how much a word found in it counts, and how it is named on a result
const KINDS = {
  name: { w: 8 }, summary: { w: 3 }, topic: { w: 2 },
  right: { w: 3.2, es: 'Le da', en: 'Gives you', de: 'Gibt Ihnen', at: 'le-da' },
  duty: { w: 3, es: 'Le pide', en: 'Asks of you', de: 'Verlangt', at: 'le-pide' },
  faq: { w: 2.6, es: 'Pregunta', en: 'Question', de: 'Frage', at: 'preguntas' },
  part: { w: 1.6, es: 'Explicado', en: 'Explained', de: 'Erklärt' },
  story: { w: 1.2, es: 'Ejemplo', en: 'Example', de: 'Beispiel' },
  article: { w: 2, es: 'Artículo', en: 'Article', de: 'Artikel', at: 'articulos' },
  history: { w: 1, es: 'Historia', en: 'History', de: 'Geschichte', at: 'historia' },
  quiz: { w: 1, es: 'Pruébese', en: 'Quiz', de: 'Quiz', at: 'pruebe' },
  text: { w: 0.8, es: 'Texto oficial', en: 'Official text', de: 'Amtlicher Text' },
};

let IX = null;
// Read in short steps, one law at a time: `warm()` runs them after the server starts with room for visitors in between
// (all at once takes over two seconds in which nobody is served); a search that comes first runs them to the end. Read
// again when a lawyer releases a text.
function* steps() {
  const laws = require('./routes/laws');
  const passages = [];
  const add = (law, kind, v, extra) => {
    const t = typeof v === 'string' ? { es: v } : v || {};
    const all = fold([t.es, t.en, t.de].filter(Boolean).join(' '));
    const toks = all.match(WORD) || [];
    if (!toks.length) return;
    const tf = new Map();
    toks.forEach((w) => { if (!STOP.has(w)) { const s = stem(w); tf.set(s, (tf.get(s) || 0) + 1); } });
    passages.push({ law, kind, t, tf, len: toks.length, ...extra });
  };
  for (const l of leyes.laws) {
    add(l, 'name', { es: [l.number, l.number && 'ley ' + l.number, l.short.es, l.official].filter(Boolean).join(' '), en: l.short.en, de: l.short.de });
    add(l, 'summary', l.summary);
    add(l, 'topic', leyes.TOPICS[l.topic]);
    (l.rights || []).forEach((x) => add(l, 'right', x));
    (l.duties || []).forEach((x) => add(l, 'duty', x));
    (l.faq || []).forEach((f) => add(l, 'faq', { es: f.q.es + ' ' + f.a.es, en: f.q.en + ' ' + f.a.en }, { q: f.q, a: f.a }));
    (l.parts || []).forEach((p, i) => add(l, 'part', { es: p.h.es + '. ' + p.p.es, en: p.h.en + '. ' + p.p.en }, { h: p.h, p: p.p, at: 'p' + (i + 1) }));
    if (l.story) add(l, 'story', l.story);
    (l.articles || []).forEach((a) => add(l, 'article', a, { n: a.n }));
    (l.history || []).forEach((h) => add(l, 'history', h, { year: h.year }));
    (l.quiz || []).forEach((x) => add(l, 'quiz', { es: x.q.es + ' ' + x.a.es, en: x.q.en + ' ' + x.a.en }, { q: x.q, a: x.a }));
    const text = laws.fullText(l);
    if (text) text.blocks.forEach((b) => { if (!b.head && !b.pre && b.t.length > 30) add(l, 'text', b.t, { at: b.id }); });
    yield;
  }
  // Postings and the words people may mean
  const post = new Map(), vocab = new Map();
  for (let i = 0; i < passages.length; i++) {
    const p = passages[i];
    p.tf.forEach((n, s) => { if (!post.has(s)) post.set(s, []); post.get(s).push(i); });
    if (p.kind !== 'text') (fold([p.t.es, p.t.en].join(' ')).match(/\p{L}{4,}/gu) || []).forEach((w) => vocab.set(w, (vocab.get(w) || 0) + 1));
    if (i % 250 === 249) yield;
  }
  const stems = [...post.keys()].sort();
  const avg = passages.reduce((a, p) => a + p.len, 0) / passages.length;
  return { passages, post, stems, vocab, avg, N: passages.length };
}
let reading = null;   // the steps warm() is running
function index() {
  if (IX) return IX;
  const it = reading || steps();
  reading = null;
  let r;
  do r = it.next(); while (!r.done);
  return (IX = r.value);
}
function warm() {
  if (IX || reading) return;
  const it = reading = steps();
  const go = () => {
    if (reading !== it) return;   // a search finished it, or a text changed
    let r;
    try { r = it.next(); } catch (e) { reading = null; console.error('law-search', e.message); return; }
    if (r.done) { IX = r.value; reading = null; } else setTimeout(go, 5).unref();
  };
  setTimeout(go, 3000).unref();
}
const reset = () => { IX = null; reading = null; };

// Damerau–Levenshtein, stopping early past the limit
function near(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return false;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let low = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      low = Math.min(low, d[i][j]);
    }
    if (low > max) return false;
  }
  return d[a.length][b.length] <= max;
}
// The library's most used word within a slip or two of one it does not know
function fix(w, ix) {
  const max = w.length >= 7 ? 2 : 1;
  let best = null, n = 0;
  for (const [v, c] of ix.vocab) if (c > n && v[0] === w[0] && near(w, v, max)) { best = v; n = c; }
  return best;
}
// Index stems that begin with s (the word being typed)
function starting(s, ix) {
  const out = [];
  let lo = 0, hi = ix.stems.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (ix.stems[m] < s) lo = m + 1; else hi = m; }
  for (let i = lo; i < ix.stems.length && ix.stems[i].startsWith(s) && out.length < 40; i++) out.push(ix.stems[i]);
  return out;
}

// Reads the query: the law's number, an article, the words (corrected when the library does not have them)
function parse(q, lang, ix) {
  let text = fold(q).slice(0, 120);
  const typing = !/\s$/.test(q);
  const art = /\b(?:art(?:iculo|icle|ikel)?s?\.?|§)\s*(\d+)/.exec(text);
  if (art) text = text.replace(art[0], ' ');
  const num = /\b(\d{1,4})\s*[-/ ]\s*(\d{2,4})\b/.exec(text) || /\b(\d{3,6})\b/.exec(text);
  let law = null;
  if (num) {
    const want = num[2] ? num[1] + '-' + num[2] : num[1];
    law = leyes.laws.find((l) => l.number && (fold(l.number) === want || fold(l.number).replace(/-/g, '') === want.replace(/-/g, '')));
    if (law) text = text.replace(num[0], ' ');
  }
  const words = (text.match(/\p{L}+|\d+/gu) || []).filter((w) => !STOP.has(w));
  // German: the library is written in Spanish and English, so the gloss carries the search and the German words only help
  let raw = words, gloss = [];
  if (lang === 'de' && words.length) {
    try { gloss = (fold(require('../public/js/leo-de.js').gloss(q)).match(/\p{L}+/gu) || []).filter((w) => !STOP.has(w)); } catch { /* German words only */ }
    if (gloss.length) raw = [];
  }
  const fixed = [];
  const terms = [];
  (raw.length ? raw : gloss).forEach((w, i, all) => {
    const last = typing && raw.length && i === all.length - 1 && text.trimEnd().endsWith(w);
    let s = stem(w);
    if (last && w.length >= 3 && starting(s, ix).length) { terms.push({ w, s, pre: true }); return; }
    if (w.length < 2) return;
    // an everyday word the library never uses ("usura") stands for its twin, not for a spelling slip
    const twin = !ix.post.has(s) && (SAME[s] || []).find((x) => ix.post.has(stem(x)));
    if (twin) { if (!terms.some((t) => t.s === stem(twin))) terms.push({ w: twin, s: stem(twin) }); return; }
    if (!ix.post.has(s) && w.length >= 5 && !/\d/.test(w)) {   // short words are too easily another word
      const f = fix(w, ix);
      if (f) { fixed.push({ from: w, to: f }); s = stem(f); w = f; }
    }
    if (terms.some((t) => t.s === s)) return;
    if (ix.post.has(s)) terms.push({ w, s });
    else terms.push({ w, s, none: true });
  });
  // Help that is never required: the German words themselves (the cards' German) and everyday words for the library's own
  if (!raw.length) words.forEach((w) => { const s = stem(w); if (ix.post.has(s) && !terms.some((t) => t.s === s)) terms.push({ w, s, extra: true }); });
  terms.slice().forEach((t, g) => (SAME[t.s] || []).forEach((w) => { const s = stem(w); if (ix.post.has(s) && !terms.some((x) => x.s === s)) terms.push({ w, s, extra: true, of: t.extra ? undefined : g }); }));
  return { terms: terms.filter((t) => !t.none), missing: terms.filter((t) => t.none).map((t) => t.w), law, art: art && art[1], fixed };
}

function search(q, opts = {}) {
  const ix = index();
  const lang = opts.lang || 'es';
  const p = parse(q, lang, ix);
  // Words the person wrote count; glossed ones only help, unless the gloss is all there is (a German word the library lacks)
  const core = p.terms.some((t) => !t.extra);
  // A word and its everyday twins are one group: a law that has either has that word
  const group = (ti) => { const t = p.terms[ti]; return !core ? ti : !t.extra ? ti : t.of !== undefined ? t.of : null; };
  const groups = (set) => new Set([...set].map(group).filter((g) => g !== null)).size;
  const want = core ? p.terms.filter((t) => !t.extra).length : p.terms.length;
  // Each term: the passages that hold it, with how rare it is
  const per = p.terms.map((t) => {
    const keys = t.pre ? starting(t.s, ix) : [t.s];
    const hits = new Map();
    // a word being typed that is already a whole word ("casa") counts its longer words ("casación") much less
    const other = t.pre && ix.post.has(t.s) ? 0.3 : 0.8;
    keys.forEach((k) => (ix.post.get(k) || []).forEach((i) => hits.set(i, (hits.get(i) || 0) + ix.passages[i].tf.get(k) * (k === t.s ? 1 : other))));
    const idf = Math.log(1 + (ix.N - hits.size + 0.5) / (hits.size + 0.5));
    return { t, hits, idf };
  });
  // Per passage: BM25 with the kind's weight, and how many of the words it holds together
  const pass = new Map();
  per.forEach(({ t, hits, idf }, ti) => hits.forEach((tf, i) => {
    const P = ix.passages[i];
    const sat = (tf * 2.2) / (tf + 1.2 * (0.25 + 0.75 * P.len / ix.avg));
    const v = KINDS[P.kind].w * idf * sat * (t.extra ? (t.of !== undefined ? 0.8 : 0.6) : 1);
    if (!pass.has(i)) pass.set(i, { i, score: 0, terms: new Set() });
    const x = pass.get(i); x.score += v; x.terms.add(ti);
  }));
  // Words side by side, as they were written ("horas extras", "impuesto sobre la renta"), count more: checked on the
  // best few hundred passages, by their words in order
  if (want > 1) {
    const order = p.terms.filter((t) => !t.extra);
    [...pass.values()].filter((x) => x.terms.size > 1).sort((a, b) => b.score - a.score).slice(0, 300).forEach((x) => {
      const P = ix.passages[x.i];
      const seq = (fold([P.t.es, P.t.en].filter(Boolean).join(' ')).match(WORD) || []).filter((w) => !STOP.has(w)).map(stem);
      const is = (k, t) => (t.pre ? k.startsWith(t.s) : k === t.s);
      let pairs = 0;
      for (let a = 0; a < order.length - 1; a++) {
        for (let i = 0; i < seq.length - 1; i++) if (is(seq[i], order[a]) && is(seq[i + 1], order[a + 1])) { pairs++; break; }
      }
      if (pairs) x.score *= 1 + 0.8 * pairs;
    });
  }
  const byLaw = new Map();
  const plainQ = p.fixed.reduce((t, f) => t.replace(f.from, f.to), fold(q));   // a slip of a letter is still the plain question
  const lead = LEAD.find(([re, , not]) => re.test(plainQ) && !(not && not.test(plainQ)));
  pass.forEach((x) => {
    const P = ix.passages[x.i];
    const cover = groups(x.terms);
    x.score *= 1 + (want > 1 ? (cover / want) * 1.5 : 0);   // the words together in one line count more
    if (!byLaw.has(P.law.id)) byLaw.set(P.law.id, { law: P.law, best: new Map(), list: [], terms: new Set() });
    const L = byLaw.get(P.law.id);
    x.terms.forEach((ti) => { L.terms.add(ti); L.best.set(ti, Math.max(L.best.get(ti) || 0, x.score / x.terms.size)); });
    L.list.push(x);
  });
  if (p.law && !byLaw.has(p.law.id)) byLaw.set(p.law.id, { law: p.law, best: new Map(), list: [], terms: new Set() });
  let rows = [...byLaw.values()].map((L) => {
    const top = L.list.sort((a, b) => b.score - a.score);
    const hits = groups(L.terms);
    let score = [...L.best.values()].reduce((a, v) => a + v, 0) + (top[0] ? top[0].score * 0.6 : 0) + top.slice(1, 4).reduce((a, x) => a + x.score * 0.1, 0);
    if (p.law && L.law.id === p.law.id) score += 1000;
    if (L.law.status && L.law.status.code === 'derogada') score *= 0.7;
    if (lead && L.law.id === lead[1]) score *= 2.5;
    return { law: L.law, score, hits, top };
  });
  // Laws missing one word only come after those with all, and only when they are close
  const most = Math.max(0, ...rows.map((r) => r.hits));
  // Ranked by how well, weighed by how many of the words the law holds (a law missing one of four words can still lead)
  const rank = (r) => r.score * Math.pow(want ? Math.min(1, r.hits / want) : 1, 2);
  rows = rows.filter((r) => (p.law && r.law.id === p.law.id) || r.hits >= Math.max(1, most - (want > 2 ? 1 : 0)))
    .sort((a, b) => rank(b) - rank(a));
  const facets = {};
  rows.forEach((r) => { facets[r.law.topic] = (facets[r.law.topic] || 0) + 1; });
  if (opts.topic && leyes.TOPICS[opts.topic]) rows = rows.filter((r) => r.law.topic === opts.topic);
  rows.forEach((r) => { r.top.forEach((y) => { y.groups = groups(y.terms); }); });
  return { ...p, want, rows, facets, ix };
}

// ---------- for the page ----------
const marks = (text, terms) => {
  const out = [];
  let at = 0;
  for (const m of String(text).matchAll(WORD)) {
    const s = stem(fold(m[0]));
    const f = fold(m[0]);
    if (terms.some((t) => (t.pre ? s.startsWith(t.s) || f.startsWith(t.w) : s === t.s || (t.w.length >= 6 && f.length >= 5 && f.startsWith(t.w.slice(0, 5)))))) {
      if (m.index > at) out.push([text.slice(at, m.index), 0]);
      out.push([m[0], 1]); at = m.index + m[0].length;
    }
  }
  if (at < text.length) out.push([text.slice(at), 0]);
  return out;
};
// A long passage is cut around its first marked word, at word boundaries
function cut(segs, size) {
  const full = segs.map((s) => s[0]).join('');
  if (full.length <= size) return segs;
  let pos = 0, first = 0;
  for (const s of segs) { if (s[1]) { first = pos; break; } pos += s[0].length; }
  let from = Math.max(0, first - Math.round(size * 0.3));
  if (from > 0) { const sp = full.indexOf(' ', from); from = sp > 0 && sp < first ? sp + 1 : from; }
  let to = Math.min(full.length, from + size);
  if (to < full.length) { const sp = full.lastIndexOf(' ', to); if (sp > first) to = sp; }
  const out = [];
  pos = 0;
  for (const [t, m] of segs) {
    const a = Math.max(pos, from), b = Math.min(pos + t.length, to);
    if (b > a) out.push([t.slice(a - pos, b - pos), m]);
    pos += t.length;
  }
  if (from > 0) out.unshift(['…', 0]);
  if (to < full.length) out.push(['…', 0]);
  return out;
}
// A text fragment that scrolls to the line and marks it (browsers without it go to the anchor)
const frag = (s) => ':~:text=' + encodeURIComponent(String(s).replace(/\s+/g, ' ').trim().split(' ').slice(0, 7).join(' ').replace(/[,.;:)?¿¡!]+$/, '')).replace(/-/g, '%2D');

// One passage as the page shows it: its label, its words with the found ones marked, and where it leads
function show(P, terms, L, size = 220) {
  const K = KINDS[P.kind];
  const base = '/leyes/' + P.law.id;
  let line, head = null, url;
  if (P.kind === 'faq' || P.kind === 'quiz') { head = L(P.q); line = L(P.a); url = base + '#' + K.at; }
  else if (P.kind === 'part') { head = L(P.h); line = L(P.p).replace(/\s*\n\s*/g, ' '); url = base + '#' + P.at; }
  else if (P.kind === 'text') { line = P.t.es; url = base + '/texto#'; }
  else { line = L(P.t); url = base + '#' + (K.at || ''); }
  if (P.kind === 'article' && P.n) head = L({ es: 'Artículo ', en: 'Article ', de: 'Artikel ' }) + P.n;
  if (P.kind === 'history' && P.year) head = String(P.year);
  if (P.kind === 'text') { const m = /^(?:ART[IÍ]CULO|Art[ií]culo|Art\.)\s*(\d+\s*(?:bis|ter)?)/i.exec(line); if (m) head = L({ es: 'Artículo ', en: 'Article ', de: 'Artikel ' }) + m[1]; }
  if (P.kind === 'text') url = P.at ? url + P.at : url + frag(line);
  else url += frag(P.kind === 'faq' || P.kind === 'quiz' ? L(P.q) : line);
  return { kind: P.kind, label: L(K), head: head && marks(head, terms), segs: cut(marks(line, terms), size), url, spanish: P.kind === 'text' };
}

// The results as the page shows them
function results(q, { lang = 'es', topic = '', L, limit = 24 } = {}) {
  const r = search(q, { lang, topic });
  const rows = r.rows.slice(0, limit).map((x) => {
    const shown = [];
    const kinds = new Map();
    for (const y of x.top) {
      const P = r.ix.passages[y.i];
      if (P.kind === 'name' || P.kind === 'summary' || P.kind === 'topic') continue;
      if ((kinds.get(P.kind) || 0) >= 2) continue;   // a mix of places, not five lines of the same section
      kinds.set(P.kind, (kinds.get(P.kind) || 0) + 1);
      shown.push(show(P, r.terms, L));
      if (shown.length >= 3) break;
    }
    return { law: x.law, short: marks(L(x.law.short), r.terms), summary: marks(L(x.law.summary), r.terms), snippets: shown };
  });
  // The short answer: the line that holds every word, from what the first law gives or asks or what people ask. With a
  // word the library does not know, the rest of the question is not the question: no short answer rather than a wrong one
  let answer = null;
  const first = r.rows[0];
  if (first && r.want >= 2 && !r.missing.length) {
    let best = null;
    const suffered = /^\W*(me|nos|mi|my|i was|i got)\b/.test(fold(q));   // "me botaron": not the line that tells an employer what to do
    first.top.forEach((z) => {
      if (suffered && r.ix.passages[z.i].kind === 'duty') return;
      if (!['right', 'duty', 'faq'].includes(r.ix.passages[z.i].kind) || z.groups < Math.min(r.want, 3)) return;
      if (!best || z.score > best.score) best = z;
    });
    if (best) answer = { law: first.law, ...show(r.ix.passages[best.i], r.terms, L, 400) };
  }
  // "art 85": the article itself, in the law asked for or the first found
  let jump = null;
  if (r.art) {
    const owner = r.law || (first && first.law);
    const text = owner && require('./routes/laws').fullText(owner);
    const id = 'art-' + r.art;
    const b = text && text.blocks.find((x) => x.id === id);
    if (b) jump = { law: owner, n: r.art, url: '/leyes/' + owner.id + '/texto#' + id, segs: cut([[b.t, 0]], 320) };
  }
  return { rows, total: r.rows.length, answer, jump, fixed: r.fixed, missing: r.missing, facets: r.facets, exact: r.law };
}

// Words to finish the one being typed: the library's names and the words of what the laws give and ask, most used first
const words = new Map();
function completions(lang) {
  const k = lang === 'es' ? 'es' : lang;
  if (words.has(k)) return words.get(k);
  const n = new Map();
  const put = (s, w) => (String(s || '').match(/\p{L}{5,}/gu) || []).forEach((x) => { const lc = x.toLowerCase(); n.set(lc, (n.get(lc) || 0) + w); });
  const pick = (v) => (v && typeof v === 'object' ? (k === 'es' ? v.es : v[k] || v.en) : v);
  for (const l of leyes.laws) {
    put(pick(l.short), 6); put(pick(l.summary), 2);
    [].concat(l.rights || [], l.duties || []).forEach((x) => put(pick(x), 1));
    (l.faq || []).forEach((f) => put(pick(f.q), 1));
    (l.parts || []).forEach((p) => put(pick(p.h), 2));
  }
  Object.values(leyes.TOPICS).forEach((t) => put(pick(t), 3));
  const list = [...n].filter(([w]) => !STOP.has(fold(w))).sort((a, b) => b[1] - a[1]).slice(0, 2500).map(([w]) => w);
  words.set(k, list);
  return list;
}

module.exports = { warm, search, results, completions, reset, fold, stem, marks };
