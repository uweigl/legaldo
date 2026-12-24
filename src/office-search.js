// "Buscar en mi oficina": one box that finds words in the client's own cases, messages and documents
// (those of their cases and those they wrote with a template).
// Only what the client can already see: their cases, the case conversation (Leo's private notes to the lawyer are
// not there), the documents of their cases not taken back and not voice notes. Runs on our server; nothing leaves it.
const services = require('../config/services');
const { all } = require('./db');

const MAX_Q = 80, MAX = { cases: 10, messages: 20, documents: 20, made: 10 };
// Lower case without accents, so "notaria" finds "Notaría" and "cedula" finds "cédula".
const fold = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Little words ("mi", "de la", "where is", "mein") say nothing about what is looked for; they count only when alone.
const SMALL = new Set(('el la los las un una unos unas de del al en con por para mi mis su sus que cual donde esta estan es son hay y o ' +
  'the an of in on for with my your where is are and or to der die das den dem des ein eine einen einer mein meine meinen meiner ihr ihre wo ist sind und oder mit von im zu').split(' '));
// "contratos" also finds "contrato", and "poderes" finds "poder": only the plural's ending is dropped.
const stem = (w) => (w.length < 5 || /\d/.test(w) || !w.endsWith('s') || w.endsWith('ss') ? w : /[lrndz]es$/.test(w) && w.length > 6 ? w.slice(0, -2) : w.slice(0, -1));
const words = (q) => {
  const all = [...new Set(fold(q).slice(0, MAX_Q).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 2))], big = all.filter((w) => !SMALL.has(w));
  return [...new Set((big.length ? big : all).map(stem))].slice(0, 6);
};
const hasAll = (text, ws) => { const t = fold(text); return ws.every((w) => t.includes(w)); };

// A short piece of the text around the first word found, for the result line.
function snippet(text, ws, n = 140) {
  const t = String(text || '').replace(/\s+/g, ' ').trim(), f = fold(t);
  const at = Math.min(...ws.map((w) => f.indexOf(w)).filter((i) => i >= 0));
  if (!isFinite(at) || t.length <= n) return t.slice(0, n) + (t.length > n ? ' …' : '');
  const from = Math.max(0, at - 40);
  return (from ? '… ' : '') + t.slice(from, from + n).trim() + (from + n < t.length ? ' …' : '');
}

// The text, HTML-escaped, with the words found wrapped in <mark>. Matching ignores accents and case.
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
function highlight(text, ws) {
  const t = String(text || ''), f = fold(t);
  // fold() keeps one character per original character for Latin text, so positions line up; if not, no marks.
  if (f.length !== t.length || !ws.length) return esc(t);
  const marks = new Array(t.length).fill(false);
  for (const w of ws) for (let i = f.indexOf(w); i >= 0; i = f.indexOf(w, i + 1)) {
    const end = (/^e?s(?![\p{L}\p{N}])/u.exec(f.slice(i + w.length, i + w.length + 3)) || [''])[0].length;   // the plural's ending, dropped by stem()
    for (let k = i; k < i + w.length + end; k++) marks[k] = true;
  }
  let out = '', open = false;
  for (let i = 0; i < t.length; i++) {
    if (marks[i] && !open) { out += '<mark>'; open = true; }
    if (!marks[i] && open) { out += '</mark>'; open = false; }
    out += esc(t[i]);
  }
  return out + (open ? '</mark>' : '');
}

function search(userId, q) {
  const ws = words(q);
  const none = { words: ws, cases: [], messages: [], documents: [], made: [], more: false };
  if (!ws.length) return none;
  // The documents the client wrote with the firm's templates: theirs alone, with or without a case.
  const made = all('SELECT id, title, updated_at FROM generated_docs WHERE user_id = ? ORDER BY updated_at DESC', userId).filter((d) => hasAll(d.title, ws));
  const myCases = all(`SELECT * FROM cases c WHERE ${require('./companies').seeSql(userId)} ORDER BY id DESC`);
  if (!myCases.length) return { ...none, made: made.slice(0, MAX.made), more: made.length > MAX.made };
  const ids = myCases.map((c) => c.id), marks = ids.map(() => '?').join(',');
  const svcText = (c) => { const s = services.allById[c.service_id]; return s ? [s.name.es, s.name.en, s.name.de].join(' ') : ''; };
  const cases = myCases.filter((c) => hasAll([c.ref, c.description, svcText(c)].join(' '), ws));
  const messages = all(`SELECT m.id, m.case_id, m.author_id, m.body, m.created_at, u.role, u.name AS author FROM messages m JOIN users u ON u.id = m.author_id
    WHERE m.case_id IN (${marks}) AND m.doc_id IS NULL ORDER BY m.id DESC`, ...ids).filter((m) => hasAll(m.body, ws));
  // A document is found by its file name and by what it is on the case's list ("Cédula o pasaporte…"):
  // a phone photo is called IMG_1234.jpg.
  const svcOf = Object.fromEntries(myCases.map((c) => [c.id, services.allById[c.service_id]]));
  const asked = Object.fromEntries(all(`SELECT id, label FROM doc_requests WHERE case_id IN (${marks})`, ...ids).map((x) => [x.id, x.label]));
  const listName = (d) => {
    const m = /^req:(\d+)$/.exec(d.label || ''); if (!m) return '';
    const n = Number(m[1]), s = svcOf[d.case_id];
    if (n >= 1000) return asked[n - 1000] || '';
    const l = s && s.docs && s.docs[n]; return l ? [l.es, l.en, l.de].join(' ') : '';
  };
  const documents = all(`SELECT id, case_id, original_name, label, created_at FROM documents
    WHERE case_id IN (${marks}) AND removed_at IS NULL AND label IS NOT 'voice' ORDER BY id DESC`, ...ids).filter((d) => hasAll(d.original_name + ' ' + listName(d), ws));
  const refOf = Object.fromEntries(myCases.map((c) => [c.id, c]));
  const more = cases.length > MAX.cases || messages.length > MAX.messages || documents.length > MAX.documents || made.length > MAX.made;
  return {
    words: ws, more, refOf,
    made: made.slice(0, MAX.made),
    cases: cases.slice(0, MAX.cases).map((c) => ({ ...c, snippet: snippet(c.description, ws, 160) })),
    messages: messages.slice(0, MAX.messages).map((m) => ({ ...m, snippet: snippet(m.body, ws) })),
    documents: documents.slice(0, MAX.documents).map((d) => { const m = /^req:(\d+)$/.exec(d.label || ''), n = m ? Number(m[1]) : -1, sv = svcOf[d.case_id]; return { ...d, listLabel: n < 0 ? null : n >= 1000 ? (asked[n - 1000] ? { es: asked[n - 1000], en: asked[n - 1000], de: asked[n - 1000] } : null) : (sv && sv.docs && sv.docs[n]) || null }; }),
  };
}

module.exports = { search, words, fold, snippet, highlight };
