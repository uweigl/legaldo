// The Biblioteca Juris search (/leyes): one index, in memory, of every passage of every law: its names, summary, what
// it gives and asks, its sections, the questions people ask, its history, the key articles and, where it is shown, the
// full official text article by article. A search ranks the laws by the words they hold (the name counts most), finds
// the passages that answer, marks the words, and links each passage to its place on the law page (a text fragment,
// so the browser scrolls to the line and marks it). Words match by their first six letters (a trailing s dropped), the
// word being typed matches as a beginning, a slip of a letter or two is corrected from the library's own words, German
// matches the pages' German and, through Leo's glossary, the English, "16-92" or "1692" finds the law and "art 85" its article. All on our server.
const leyes = require('../config/leyes');
const answers = require('./answers');
const SITUATIONS = require('./law-situations').LIST;

const fold = (s) => String(s || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const STOP = new Set(('de la el del los las que en y the of me mi mis se un una unos unas por con sin no si lo le les su sus es al para como my a an ' +
  'to in for is i and or o u e ni ya pero mas muy este esta esto ese esa eso yo usted ustedes tu te nos ser estar fue era hay tengo tiene tienen ' +
  'puedo puede pueden debo debe deben hacer que cual cuales cuando donde quien what which when where who can do does how much many have has are ' +
  'be it on at with was will would if your you this that there they them about from am while after before get got still cuanto cuantos cuanta cuantas quiero quiere quieren irme irse fue fueron vino vinieron venieron necesito saber tener tengo hago pasa paso ley law leyes laws dominicana dominicano republica rd ' +
  'dominican republic alguien someone somebody dan dar dado han won don isn doesn didn ve ll ' +
  // German, as folded: function words only, none that is a word of weight in Spanish or English
  'der das dem den des ein eine einen einem einer eines und oder aber ich mich mir du dich dir er sie es wir uns ihr ihnen man mein meine meinen meinem meiner sein seine ' +
  'ihre ihren ihrem kein keine keinen keiner nicht nichts ist sind bin war waren wird wurde wurden werden worden kann konnen konnte darf durfen muss mussen soll sollen mochte ' +
  'habe haben hat hatte bekomme bekommen auf aus bei beim fur mit nach ohne uber um unter vom von vor wegen wenn weil dass zu zum zur zuruck als auch noch nur schon sehr ' +
  'viel viele wie wieviel wann wer wem wen wo woher warum welche welcher welches jemand gibt gesetz gesetze dominikanische dominikanischen dominikanischer dominikanisches republik').split(' '));
// A word's key: accent-blind, a plural s dropped, the first six letters (numbers whole)
const stem = (w) => (/\d/.test(w) ? w : (w.length > 4 && w.endsWith('s') ? w.slice(0, -1) : w).slice(0, 6));
// German long words begin alike (Grundsteuer, Grundstück; Handelsregister, Handelsschiedsverfahren), so they also have a key
// of nine letters, which a search uses when the pages have it
const long = (w) => (w.length >= 10 ? '=' + w.slice(0, 9) : null);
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
  weed: ['marihuana', 'marijuana'], overst: ['residencia', 'residence'], condo: ['condominium', 'condominio'], prenad: ['embarazada', 'embarazo'], stole: ['theft', 'robo'], colmad: ['negocio', 'comercio'], prenup: ['matrimonio', 'bienes'], luz: ['electricidad'], strom: ['electricidad'],
  visa: ['residencia'], reside: ['residence', 'residencia'], pasapo: ['passport'], passpo: ['pasaporte'], cedula: ['identity'], golpe: ['violencia'], abuse: ['violencia', 'abuso'],
};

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
    if (t.de) (fold(t.de).match(WORD) || []).forEach((w) => { const s = long(w); if (s) tf.set(s, (tf.get(s) || 0) + 1); });
    passages.push({ law, kind, t, tf, len: toks.length, ...extra });
  };
  const join = (...v) => v.filter(Boolean).join('. ');
  for (const l of leyes.laws) {
    add(l, 'name', { es: [l.number, l.number && 'ley ' + l.number, l.short.es, l.official].filter(Boolean).join(' '), en: l.short.en, de: l.short.de });
    add(l, 'summary', l.summary);
    add(l, 'topic', leyes.TOPICS[l.topic]);
    (l.rights || []).forEach((x) => add(l, 'right', x));
    (l.duties || []).forEach((x) => add(l, 'duty', x));
    (l.faq || []).forEach((f, i) => add(l, 'faq', { es: f.q.es + ' ' + f.a.es, en: f.q.en + ' ' + f.a.en, de: join(f.q.de, f.a.de) }, { q: f.q, a: f.a, i }));
    (l.parts || []).forEach((p, i) => add(l, 'part', { es: p.h.es + '. ' + p.p.es, en: p.h.en + '. ' + p.p.en, de: join(p.h.de, p.p.de) }, { h: p.h, p: p.p, at: 'p' + (i + 1) }));
    if (l.story) add(l, 'story', l.story);
    (l.articles || []).forEach((a) => add(l, 'article', a, { n: a.n }));
    (l.history || []).forEach((h) => add(l, 'history', h, { year: h.year }));
    (l.quiz || []).forEach((x) => add(l, 'quiz', { es: x.q.es + ' ' + x.a.es, en: x.q.en + ' ' + x.a.en, de: join(x.q.de, x.a.de) }, { q: x.q, a: x.a }));
    const text = laws.fullText(l);
    if (text) text.blocks.forEach((b) => { if (!b.head && !b.pre && b.t.length > 30) add(l, 'text', b.t, { at: b.id }); });
    yield;
  }
  // Postings and the words people may mean
  const post = new Map(), vocab = { es: new Map(), en: new Map(), de: new Map() };
  for (let i = 0; i < passages.length; i++) {
    const p = passages[i];
    p.tf.forEach((n, s) => { if (!post.has(s)) post.set(s, []); post.get(s).push(i); });
    if (p.kind !== 'text') Object.keys(vocab).forEach((k) => (fold(p.t[k]).match(/\p{L}{4,}/gu) || []).forEach((w) => vocab[k].set(w, (vocab[k].get(w) || 0) + 1)));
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
// The library's most used word, in the visitor's language, within a slip or two of one it does not know
function fix(w, ix, lang) {
  const max = w.length >= 8 ? 2 : 1;
  let best = null, n = 0;
  for (const [v, c] of ix.vocab[lang] || ix.vocab.es) if (c > n && v[0] === w[0] && near(w, v, max)) { best = v; n = c; }
  return best;
}
// A German compound the pages do not use, as two words they do: "mietkaution" is Miete and Kaution
function halves(w, ix) {
  if (w.length < 9) return [];
  const de = ix.vocab.de, has = (x) => x.length >= 4 && [x, x + 'e', x + 'en', x.replace(/(s|en|n|e)$/, '')].find((y) => y.length >= 4 && de.has(y));
  for (let i = w.length - 4; i >= 4; i--) { const a = has(w.slice(0, i)), b = has(w.slice(i)); if (a && b) return [a, b]; }
  return [];
}
// Index stems that begin with s (the word being typed)
function starting(s, ix) {
  const out = [];
  let lo = 0, hi = ix.stems.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (ix.stems[m] < s) lo = m + 1; else hi = m; }
  for (let i = lo; i < ix.stems.length && ix.stems[i].startsWith(s) && out.length < 40; i++) out.push(ix.stems[i]);
  return out;
}

// A law asked for by its own name, in any of the languages ("Ley de los burós de crédito"): that law, whatever the words
// may also mean
const nameKey = (s) => [...new Set((fold(s).replace(/\([^)]*\)/g, ' ').match(/\p{L}{2,}/gu) || []).filter((w) => !STOP.has(w)))].sort().join(' ');
const NAMES = new Map();
for (const l of leyes.laws) ['es', 'en', 'de'].forEach((k) => { const n = nameKey(l.short[k]); if (n && (!NAMES.has(n) || NAMES.get(n).status.code === 'derogada')) NAMES.set(n, l); });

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
  const de = lang === 'de';
  const glossed = (t) => { try { return (fold(require('../public/js/leo-de.js').gloss(t)).match(/\p{L}+/gu) || []).filter((w) => w.length > 1 && !STOP.has(w)); } catch { return []; } };
  const fixed = [];
  const terms = [];
  // Every word written is a group (`g`), and what stands for it (its everyday twin, its English) is in the same group, so
  // a law that has either has that word. An `extra` without a group only helps.
  const help = (w, g) => { const s = stem(w); if (ix.post.has(s) && !STOP.has(w) && !terms.some((t) => t.s === s)) terms.push({ w, s, extra: true, g }); };
  words.forEach((w, g) => {
    const last = typing && g === words.length - 1 && text.trimEnd().endsWith(w);
    let s = stem(w);
    if (w.length < 2) return;
    // German: the word itself in the pages' German, and its English, which also reaches the words the pages do not use
    const en = de ? glossed(w).filter((x) => x !== w) : [];
    if (last && w.length >= 3 && starting(s, ix).length) { terms.push({ w, s, g, pre: true }); en.forEach((x) => help(x, g)); return; }
    if (terms.some((t) => t.s === s && !t.extra)) return;
    // an everyday word the library never uses ("usura") stands for its twin, not for a spelling slip
    const twin = !ix.post.has(s) && (SAME[s] || []).find((x) => ix.post.has(stem(x)));
    if (twin) { if (!terms.some((t) => t.s === stem(twin))) terms.push({ w: twin, s: stem(twin), g }); return; }
    if (de && !ix.post.has(s)) {
      const near = [...halves(w, ix), ...en].filter((x) => ix.post.has(stem(x)));
      if (near.length) { near.forEach((x) => help(x, g)); return; }
    }
    if (!ix.post.has(s) && w.length >= 5 && !/\d/.test(w)) {   // short words are too easily another word
      const f = fix(w, ix, lang);
      if (f) { fixed.push({ from: w, to: f }); s = stem(f); w = f; }
    }
    if (terms.some((t) => t.s === s && !t.extra)) return;
    if (de && ix.post.has(long(w))) s = long(w);
    terms.push(ix.post.has(s) ? { w, s, g } : { w, s, g, none: true });
    en.forEach((x) => help(x, g));
  });
  // Help that is never required: a German phrase read whole ("wurde gekündigt" is "fired") and everyday words for the library's own
  if (de) glossed(q).forEach((w) => help(w));
  terms.filter((t) => !t.none).forEach((t) => (SAME[t.s] || []).forEach((w) => help(w, t.g)));
  // The situation the words describe names the law that leads and where in it to look (src/law-situations.js)
  const plainQ = fixed.reduce((t, f) => t.replace(f.from, f.to), fold(q).slice(0, 120));   // a slip of a letter is still the plain question
  const find = (t) => SITUATIONS.find(([, , re, not]) => re.test(t) && !(not && not.test(t)));
  const asIs = law || !fixed.length ? null : find(fold(q).slice(0, 120));
  // words that make sense as they were written were no slip ("cheated" is not "created")
  if (asIs) { for (const f of fixed.splice(0)) { const i = terms.findIndex((t) => t.w === f.to); if (i >= 0) terms.splice(i, 1); } }
  const named = law || art ? null : NAMES.get(nameKey(q)) || null;
  let about = law ? null : asIs || find(plainQ);
  const lead = about ? about[0].map((n) => leyes.laws.find((l) => l.id === n || l.id.startsWith('ley-' + n + '-') || l.id.startsWith(n + '-'))).filter(Boolean) : [];
  if (named && lead[0] !== named) { about = null; lead.length = 0; }
  if (about) (fold(about[1]).match(/\p{L}+/gu) || []).filter((w) => !STOP.has(w)).forEach((w) => {
    const s = stem(w), t = terms.find((x) => x.s === s);
    if (t) t.sit = true; else if (ix.post.has(s)) terms.push({ w, s, extra: true, sit: true, only: true });
  });
  return { terms: terms.filter((t) => !t.none), missing: terms.filter((t) => t.none).map((t) => t.w), law, art: art && art[1], fixed, lead, named };
}

function search(q, opts = {}) {
  const ix = index();
  const lang = opts.lang || 'es';
  const p = parse(q, lang, ix);
  // How many of the words written a set of terms covers, each with whatever stands for it
  const groups = (set) => new Set([...set].map((ti) => p.terms[ti].g).filter((g) => g !== undefined)).size;
  const want = new Set(p.terms.map((t) => t.g).filter((g) => g !== undefined)).size;
  const leads = new Set(p.lead);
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
    if (t.only && !leads.has(P.law)) return;   // the situation's words look inside its own laws
    const sat = (tf * 2.2) / (tf + 1.2 * (0.25 + 0.75 * P.len / ix.avg));
    const v = KINDS[P.kind].w * idf * sat * (t.extra && !t.only ? (t.g !== undefined ? 0.8 : 0.5) : 1);
    if (!pass.has(i)) pass.set(i, { i, score: 0, terms: new Set() });
    const x = pass.get(i); x.score += v; x.terms.add(ti);
  }));
  // Words side by side, as they were written ("horas extras", "impuesto sobre la renta"), count more: checked on the
  // best few hundred passages, by their words in order
  if (want > 1) {
    const order = p.terms.filter((t) => !t.extra);
    [...pass.values()].filter((x) => x.terms.size > 1).sort((a, b) => b.score - a.score).slice(0, 300).forEach((x) => {
      const P = ix.passages[x.i];
      const seq = (fold([P.t.es, P.t.en, P.t.de].filter(Boolean).join(' ')).match(WORD) || []).filter((w) => !STOP.has(w)).map(stem);
      const is = (k, t) => (t.s[0] === '=' ? k === stem(t.w) : t.pre ? k.startsWith(t.s) : k === t.s);
      let pairs = 0;
      for (let a = 0; a < order.length - 1; a++) {
        for (let i = 0; i < seq.length - 1; i++) if (is(seq[i], order[a]) && is(seq[i + 1], order[a + 1])) { pairs++; break; }
      }
      if (pairs) x.score *= 1 + 0.8 * pairs;
    });
  }
  const byLaw = new Map();
  pass.forEach((x) => {
    const P = ix.passages[x.i];
    const cover = groups(x.terms);
    x.score *= 1 + (want > 1 ? (cover / want) * 1.5 : 0);   // the words together in one line count more
    if (!byLaw.has(P.law.id)) byLaw.set(P.law.id, { law: P.law, best: new Map(), list: [], terms: new Set() });
    const L = byLaw.get(P.law.id);
    x.terms.forEach((ti) => { L.terms.add(ti); L.best.set(ti, Math.max(L.best.get(ti) || 0, x.score / x.terms.size)); });
    L.list.push(x);
  });
  [p.law, p.named, ...p.lead].forEach((law) => { if (law && !byLaw.has(law.id)) byLaw.set(law.id, { law, best: new Map(), list: [], terms: new Set() }); });
  let rows = [...byLaw.values()].map((L) => {
    const top = L.list.sort((a, b) => b.score - a.score);
    const hits = groups(L.terms);
    let score = [...L.best.values()].reduce((a, v) => a + v, 0) + (top[0] ? top[0].score * 0.6 : 0) + top.slice(1, 4).reduce((a, x) => a + x.score * 0.1, 0);
    if (L.law === p.law || L.law === p.named) score += 1000;
    if (L.law.status && L.law.status.code === 'derogada') score *= 0.7;
    return { law: L.law, score, hits, top };
  });
  // Laws missing one word only come after those with all, and only when they are close
  const most = Math.max(0, ...rows.map((r) => r.hits));
  // Ranked by how well, weighed by how many of the words the law holds (a law missing one of four words can still lead)
  rows.forEach((r) => { r.rank = r.score * Math.pow(want ? Math.min(1, r.hits / want) : 1, 2); });
  // The situation's law comes first, and its companions near it, unless the words are another law's own name or a question
  // of its page, word for word
  if (p.lead.length) {
    const own = Math.max(0, ...rows.filter((r) => leads.has(r.law)).map((r) => r.rank));
    const theirs = (r, x) => groups(x.terms) === want && (ix.passages[x.i].kind === 'name' || (want > 2 && ix.passages[x.i].kind === 'faq' && r.rank > own));
    const named = want > 1 && rows.some((r) => !leads.has(r.law) && r.top.some((x) => theirs(r, x)));
    const best = Math.max(1, ...rows.filter((r) => !leads.has(r.law)).map((r) => r.rank));
    rows.forEach((r) => { const i = p.lead.indexOf(r.law); if (i >= 0) r.rank = Math.max(r.rank, best * (i ? 0.95 - i * 0.1 : named ? 0.99 : 1.5)); });
    const first = rows.find((r) => r.law === p.lead[0]);
    if (!named) rows.forEach((r) => { if (r !== first && leads.has(r.law)) r.rank = Math.min(r.rank, first.rank * 0.99); });
  }
  rows = rows.filter((r) => (p.law && r.law.id === p.law.id) || r.law === p.named || leads.has(r.law) || r.hits >= Math.max(1, most - (want > 2 ? 1 : 0)))
    .sort((a, b) => b.rank - a.rank);
  const facets = {};
  rows.forEach((r) => { facets[r.law.topic] = (facets[r.law.topic] || 0) + 1; });
  if (opts.topic && leyes.TOPICS[opts.topic]) rows = rows.filter((r) => r.law.topic === opts.topic);
  rows.forEach((r) => { r.top.forEach((y) => { y.groups = groups(y.terms); y.sit = [...y.terms].filter((ti) => p.terms[ti].sit).length; }); });
  return { ...p, want, rows, facets, ix, sits: p.terms.filter((t) => t.sit).length };
}

// ---------- for the page ----------
const marks = (text, terms) => {
  const out = [];
  let at = 0;
  for (const m of String(text).matchAll(WORD)) {
    const s = stem(fold(m[0]));
    const f = fold(m[0]);
    if (terms.some((t) => (t.s[0] === '=' ? f.startsWith(t.s.slice(1)) : t.pre ? s.startsWith(t.s) || f.startsWith(t.w) : s === t.s || (t.w.length >= 6 && f.length >= 5 && f.startsWith(t.w.slice(0, 5)))))) {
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
  if (P.kind === 'text') { const m = /^(?:ART[IÍ]CULO\.?|Art[ií]culo\.?|Art\.)\s*(\d+\s*(?:bis|ter)?)/i.exec(line); if (m) head = L({ es: 'Artículo ', en: 'Article ', de: 'Artikel ' }) + m[1]; }
  if (P.kind === 'text') url = P.at ? url + P.at : url + frag(line);
  else url += frag(P.kind === 'faq' || P.kind === 'quiz' ? L(P.q) : line);
  return { kind: P.kind, label: L(K), head: head && marks(head, terms), segs: cut(marks(line, terms), size), url, spanish: P.kind === 'text' };
}

// The results as the page shows them
function results(q, { lang = 'es', topic = '', L, limit = 24 } = {}) {
  const r = search(q, { lang, topic });
  const said = r.terms.filter((t) => !t.only);   // only what the visitor wrote, or its twin, is marked
  const rows = r.rows.slice(0, limit).map((x) => {
    const shown = [];
    const kinds = new Map();
    for (const y of x.top) {
      const P = r.ix.passages[y.i];
      if (P.kind === 'name' || P.kind === 'summary' || P.kind === 'topic') continue;
      if ((kinds.get(P.kind) || 0) >= 2) continue;   // a mix of places, not five lines of the same section
      kinds.set(P.kind, (kinds.get(P.kind) || 0) + 1);
      shown.push(show(P, said, L));
      if (shown.length >= 3) break;
    }
    return { law: x.law, short: marks(L(x.law.short), said), summary: marks(L(x.law.summary), said), snippets: shown };
  });
  // The short answer: the line that holds every word, from what the first law gives or asks or what people ask. With a
  // word the library does not know, the rest of the question is not the question: no short answer rather than a wrong one
  let answer = null;
  const first = r.rows[0];
  const led = first && r.lead[0] === first.law;
  // A line speaks to the question when it holds its words; when they describe a situation, when it holds that one's
  const direct = (z) => r.want >= 2 && z.groups >= Math.min(r.want, 3);
  const speaks = (z, law, n = 3) => (r.lead[0] === law ? r.sits > 0 && z.sit >= Math.min(r.sits, n) : direct(z));
  if (first && (r.want >= 2 || led) && !r.missing.length) {
    let best = null;
    const suffered = /^\W*(me|nos|mi|my|i was|i got)\b/.test(fold(q));   // "me botaron": not the line that tells an employer what to do
    first.top.forEach((z) => {
      if (suffered && r.ix.passages[z.i].kind === 'duty') return;
      if (!['right', 'duty', 'faq'].includes(r.ix.passages[z.i].kind) || !speaks(z, first.law)) return;
      if (!best || z.score > best.score) best = z;
    });
    if (best) {
      const P = r.ix.passages[best.i], page = P.kind === 'faq' && answers.of(P.law, P.i);
      answer = { law: first.law, ...show(P, said, L, 400), page: page ? '/respuestas/' + page.slug : null, i: page ? P.i : -1, direct: direct(best) };
    }
  }
  // The questions with a page of their own (/respuestas) closest to these words, from the laws found first
  const asked = [];
  r.rows.slice(0, 6).forEach((x, k) => x.top.forEach((z) => {
    const P = r.ix.passages[z.i];
    if (P.kind !== 'faq' || (answer && answer.i === P.i && answer.law === P.law)) return;
    if (!speaks(z, x.law, 2) && !(r.want < 2 && z.groups)) return;
    const page = answers.of(P.law, P.i);
    if (page) asked.push({ score: z.score * (k ? 0.6 : 1), law: P.law, q: marks(L(P.q), said), url: '/respuestas/' + page.slug });
  }));
  asked.sort((a, b) => b.score - a.score).splice(3);
  // "art 85": the article itself, in the law asked for or the first found
  let jump = null;
  if (r.art) {
    const owner = r.law || (first && first.law);
    const text = owner && require('./routes/laws').fullText(owner);
    const id = 'art-' + r.art;
    const b = text && text.blocks.find((x) => x.id === id);
    if (b) jump = { law: owner, n: r.art, url: '/leyes/' + owner.id + '/texto#' + id, segs: cut([[b.t, 0]], 320) };
  }
  return { rows, total: r.rows.length, answer, asked, jump, fixed: r.fixed, missing: r.missing, facets: r.facets, exact: r.law };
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
