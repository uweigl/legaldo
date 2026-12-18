// "Buscar en mi oficina": one box that finds words in the client's own cases, messages and documents.
// Only what the client can already see: their cases, the case conversation (Leo's private notes to the lawyer are
// not there), the documents of their cases not taken back and not voice notes. Runs on our server; nothing leaves it.
const services = require('../config/services');
const { all } = require('./db');

const MAX_Q = 80, MAX_HITS = 40;
// Lower case without accents, so "notaria" finds "Notaría" and "cedula" finds "cédula".
const fold = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const words = (q) => [...new Set(fold(q).slice(0, MAX_Q).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 2))].slice(0, 6);
const hasAll = (text, ws) => { const t = fold(text); return ws.every((w) => t.includes(w)); };

// A short piece of the text around the first word found, for the result line.
function snippet(text, ws, n = 140) {
  const t = String(text || '').replace(/\s+/g, ' ').trim(), f = fold(t);
  const at = Math.min(...ws.map((w) => f.indexOf(w)).filter((i) => i >= 0));
  if (!isFinite(at) || t.length <= n) return t.slice(0, n);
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
  for (const w of ws) for (let i = f.indexOf(w); i >= 0; i = f.indexOf(w, i + 1)) for (let k = i; k < i + w.length; k++) marks[k] = true;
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
  if (!ws.length) return { words: ws, cases: [], messages: [], documents: [], more: false };
  const myCases = all(`SELECT id, ref, service_id, description, status, created_at FROM cases c WHERE ${require('./companies').seeSql(userId)} ORDER BY id DESC`);
  if (!myCases.length) return { words: ws, cases: [], messages: [], documents: [], more: false };
  const ids = myCases.map((c) => c.id), marks = ids.map(() => '?').join(',');
  const svcText = (c) => { const s = services.allById[c.service_id]; return s ? [s.name.es, s.name.en, s.name.de].join(' ') : ''; };
  const cases = myCases.filter((c) => hasAll([c.ref, c.description, svcText(c)].join(' '), ws));
  const messages = all(`SELECT m.id, m.case_id, m.body, m.created_at, u.role FROM messages m JOIN users u ON u.id = m.author_id
    WHERE m.case_id IN (${marks}) AND m.doc_id IS NULL ORDER BY m.id DESC`, ...ids).filter((m) => hasAll(m.body, ws));
  const documents = all(`SELECT id, case_id, original_name, label, created_at FROM documents
    WHERE case_id IN (${marks}) AND removed_at IS NULL AND label IS NOT 'voice' ORDER BY id DESC`, ...ids).filter((d) => hasAll(d.original_name, ws));
  const refOf = Object.fromEntries(myCases.map((c) => [c.id, c]));
  const more = cases.length + messages.length + documents.length > MAX_HITS;
  return {
    words: ws, more, refOf,
    cases: cases.slice(0, 10),
    messages: messages.slice(0, 20).map((m) => ({ ...m, snippet: snippet(m.body, ws) })),
    documents: documents.slice(0, 20),
  };
}

module.exports = { search, words, fold, snippet, highlight };
