// Biblioteca Juris (the law library): /leyes (every law, by topic, with a search that works without script) and /leyes/:id (one law
// explained in plain words). The laws live in config/leyes/<id>.js; the drawings come from scripts/law-art.js.
const express = require('express');
const leyes = require('../../config/leyes');
const services = require('../../config/services');

const r = express.Router();
const fold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const tr = (res) => (es, en, de) => res.locals.tr(es, en, de);

// The name a person would search for: "Ley 16-92", "Código Civil", "Constitución".
function label(l, L) {
  if (l.kind === 'ley' && l.number) return `${L({ es: 'Ley', en: 'Law', de: 'Gesetz' })} ${l.number}`;
  return L(l.short);
}
// Accent-blind words of a law, for the search box: its names first (number with and without "ley", names, summary,
// topic), then what it says (what it gives and asks, its parts' headings, the questions people ask), which count for less.
const L2 = (v) => (v && typeof v === 'object' ? [v.es, v.en].filter(Boolean).join(' ') : v || '');
function words(l) {
  const t = leyes.TOPICS[l.topic] || {};
  return fold([l.number, l.number && `ley ${l.number} law ${l.number}`, l.number && l.number.replace('-', ' '), l.short.es, l.short.en, l.official, l.summary.es, l.summary.en, t.es, t.en].filter(Boolean).join(' '));
}
function body(l) {
  return fold([].concat(l.rights || [], l.duties || [], (l.parts || []).map((x) => x.h), (l.faq || []).map((f) => f.q)).map(L2).join(' '));
}
const WORDS = new Map(leyes.laws.map((l) => [l.id, words(l)]));
const BODY = new Map(leyes.laws.map((l) => [l.id, body(l)]));
const STOP = new Set(['de', 'la', 'el', 'del', 'los', 'las', 'que', 'en', 'y', 'the', 'of', 'law', 'me', 'mi', 'mis', 'se', 'un', 'una', 'por', 'con', 'sin', 'no', 'si', 'lo', 'le', 'les', 'su', 'sus', 'es', 'al', 'para', 'como', 'my', 'a', 'an', 'to', 'in', 'for', 'is', 'i', 'and', 'or']);
// "me despidieron" finds "despido": a word counts by its first six letters (numbers whole)
const stemOf = (w) => (/\d/.test(w) ? w : w.slice(0, Math.max(4, Math.min(w.length, 6))));
// Laws ranked by how many of the words they have, a word in the names counting three times one in the text;
// only the laws with the most words found are shown. German is read through Leo's glossary, as the chat does.
function search(q, lang) {
  let text = fold(q);
  if (lang === 'de') { try { text += ' ' + fold(require('../../public/js/leo-de.js').gloss(q)); } catch { /* glossary missing: German words only */ } }
  const terms = [...new Set(text.replace(/^ley\s+/, 'ley ').split(/[^a-z0-9-]+/).filter((w) => w.length > 1 && !STOP.has(w)).map(stemOf))];
  if (!terms.length) return leyes.laws;
  const scored = leyes.laws.map((l) => {
    let hits = 0, score = 0;
    const name = fold([l.number, l.short.es, l.short.en].join(' ')), text = BODY.get(l.id);
    terms.forEach((w) => {
      const many = Math.min(5, text.split(w).length - 1) * 0.3;   // a law that talks about it often comes first
      if (name.includes(w)) { hits++; score += 6 + many; } else if (WORDS.get(l.id).includes(w)) { hits++; score += 3 + many; } else if (many) { hits++; score += 1 + many; }
    });
    return { l, hits, score };
  }).filter((x) => x.hits);
  const best = Math.max(0, ...scored.map((x) => x.hits));
  return scored.filter((x) => x.hits === best).sort((a, b) => b.score - a.score).map((x) => x.l);
}

r.get('/leyes', (req, res) => {
  const t = tr(res);
  const q = String(req.query.q || '').slice(0, 80).trim();
  const found = q ? search(q, res.locals.lang) : leyes.laws;
  // A search shows one list, best match first; without one, the laws go by topic
  const groups = q ? (found.length ? [{ id: 'resultados', name: { es: 'Resultados', en: 'Results', de: 'Ergebnisse' }, items: found.slice(0, 24) }] : [])
    : Object.entries(leyes.TOPICS).map(([id, name]) => ({ id, name, items: found.filter((l) => l.topic === id) })).filter((g) => g.items.length);
  res.render('laws', {
    title: t('Biblioteca Juris: leyes dominicanas explicadas fácil', 'Juris Library: Dominican laws in plain words', 'Juris-Bibliothek: dominikanische Gesetze einfach erklärt'),
    description: t(`${leyes.laws.length} leyes de la República Dominicana explicadas en palabras sencillas: trabajo, tierra, familia, alquiler, tránsito, impuestos y más, con su fuente oficial.`,
      `${leyes.laws.length} laws of the Dominican Republic explained in plain words: work, land, family, renting, traffic, taxes and more, with the official source.`,
      `${leyes.laws.length} Gesetze der Dominikanischen Republik in einfachen Worten: Arbeit, Land, Familie, Miete, Verkehr, Steuern und mehr, mit amtlicher Quelle.`),
    noindex: Boolean(q),
    leyes, groups, q, total: leyes.laws.length, shown: found.length, label, lawWeek: require('../law-week').lawOfWeek(),
  });
});

// The full official text of a law, kept as plain text in config/leyes/texto/<id>.txt (paragraphs split by a blank
// line) and shown at /leyes/:id/texto. Reproduced under Ley 65-00 art. 41, which allows reproducing laws when the
// source is named and the text matches the official edition: so a text read by OCR from a scan (fulltext.ocr) waits
// for a person to check it (fulltext.checkedBy) before it is shown.
const fs = require('node:fs');
const path = require('node:path');
const TEXT_DIR = path.join(__dirname, '..', '..', 'config', 'leyes', 'texto');
const HEAD = /^(LIBRO|T[IÍ]TULO|CAP[IÍ]TULO|SECCI[OÓ]N|PARTE|DISPOSICIONES|PRE[AÁ]MBULO|CONSIDERANDO|VISTA|VISTOS)\b/i;
const ART = /^(?:ART[IÍ]CULO|Art[ií]culo|Art\.|ART\.)\s*(\d+)(?:\s*(bis|ter|quater))?\b/;
const textCache = new Map();
// A lawyer's check in the Despacho (law_text_reviews) releases an OCR text and may hold the corrected text.
function review(id) {
  try { return require('../db').get('SELECT * FROM law_text_reviews WHERE law_id = ?', id) || null; } catch { return null; }
}
// The text as it is served: the reviewed one when a lawyer corrected it, else the file's
function rawText(law) {
  const rv = review(law.id);
  if (rv && rv.text) return rv.text;
  try { return fs.readFileSync(path.join(TEXT_DIR, law.id + '.txt'), 'utf8'); } catch { return null; }
}
const shown = (law) => Boolean(law && law.fulltext && (!law.fulltext.ocr || law.fulltext.checkedBy || (review(law.id) || {}).checked_by));
function fullText(law) {
  if (!shown(law)) return null;
  if (textCache.has(law.id)) return textCache.get(law.id);
  const raw = rawText(law);
  let out = null;
  if (raw && raw.trim()) {
    const seen = new Set();
    const blocks = raw.replace(/\r/g, '').split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean).map((t) => {
      const m = ART.exec(t);
      let id = null;
      if (m) { id = 'art-' + m[1] + (m[2] ? '-' + m[2].toLowerCase() : ''); if (seen.has(id)) id = null; else seen.add(id); }
      return { t, id, head: !m && HEAD.test(t) && t.length < 200 };
    });
    out = { blocks, articles: seen.size, words: raw.split(/\s+/).length };
  }
  textCache.set(law.id, out);
  return out;
}

// The country's history told through its laws: every law's history line on one timeline, oldest first
function timeline() {
  const rows = [];
  for (const l of leyes.laws) (l.history || []).forEach((h, i) => rows.push({ year: Number(h.year), h, law: l, first: i === 0 }));
  return rows.sort((a, b) => a.year - b.year || a.law.id.localeCompare(b.law.id));
}
r.get('/leyes/historia', (req, res) => {
  const t = tr(res);
  const rows = timeline();
  const centuries = [];
  for (const x of rows) {
    const c = Math.floor(x.year / 100) + 1;
    if (!centuries.length || centuries[centuries.length - 1].c !== c) centuries.push({ c, rows: [] });
    centuries[centuries.length - 1].rows.push(x);
  }
  res.render('laws-history', {
    title: t('Las leyes en la historia dominicana', 'Laws in Dominican history', 'Gesetze in der dominikanischen Geschichte'),
    description: t('De la Constitución de San Cristóbal a las leyes de hoy: la historia de la República Dominicana contada por sus leyes, en palabras sencillas.',
      'From the San Cristóbal Constitution to today’s laws: the history of the Dominican Republic told through its laws, in plain words.',
      'Von der Verfassung von San Cristóbal bis heute: die Geschichte der Dominikanischen Republik, erzählt durch ihre Gesetze.'),
    centuries, label, total: rows.length,
  });
});

r.get('/leyes/:id/texto', (req, res) => {
  const law = leyes.byId[req.params.id];
  const text = fullText(law);
  if (!text) return res.status(404).render('error', { title: '404', code: 404 });
  const L = res.locals.L;
  const t = tr(res);
  const name = label(law, L);
  res.render('law-text', {
    title: t(`Texto completo: ${law.kind === 'ley' && law.number ? name + ' · ' : ''}${law.short.es}`, `Full text: ${law.kind === 'ley' && law.number ? name + ' · ' : ''}${law.short.es}`, `Volltext: ${law.kind === 'ley' && law.number ? name + ' · ' : ''}${law.short.es}`),
    description: t(`El texto completo de la ${law.official.slice(0, 90)}, como lo publica ${law.fulltext.name}. Con su explicación fácil en Juris.`,
      `The full text of ${law.official.slice(0, 90)}, as published by ${law.fulltext.name}, with its plain-words explanation.`,
      `Der vollständige Text von ${law.official.slice(0, 90)}, wie ihn ${law.fulltext.name} veröffentlicht.`),
    law, name, text,
  });
});
// "Ir al artículo": a form that works without script
r.get('/leyes/:id/texto/ir', (req, res) => {
  const law = leyes.byId[req.params.id];
  if (!fullText(law)) return res.status(404).render('error', { title: '404', code: 404 });
  const n = String(req.query.art || '').toLowerCase().replace(/[^0-9a-z]/g, ' ').trim().replace(/\s+/g, '-').slice(0, 16);
  res.redirect(303, `/leyes/${law.id}/texto${req.query.hl ? '?hl=' + encodeURIComponent(String(req.query.hl).slice(0, 2)) : ''}${n ? '#art-' + n : ''}`);
});
r.get('/leyes/:id/texto.txt', (req, res) => {
  const law = leyes.byId[req.params.id];
  if (!fullText(law)) return res.status(404).type('text').send('No encontrado');
  res.type('text/plain; charset=utf-8').set('Content-Disposition', `inline; filename="${law.id}.txt"`)
    .send(`${law.official}\nFuente: ${law.fulltext.name} — ${law.fulltext.url} (descargado el ${law.fulltext.fetched})\nReproducido en juris.do conforme al art. 41 de la Ley 65-00. Para fines oficiales vale la edición oficial.\n\n` + rawText(law));
});

// The same law as Markdown, for AI assistants and search tools (src/law-markdown.js); ?hl=en for English
r.get(/^\/leyes\/([a-z0-9-]+)\.md$/, (req, res) => {
  const law = leyes.byId[req.params[0]];
  if (!law) return res.status(404).type('text').send('No encontrado');
  const lang = res.locals.lang && res.locals.lang !== 'es' ? 'en' : 'es';
  res.type('text/markdown; charset=utf-8').set({ 'Cache-Control': 'public, max-age=3600', 'Content-Language': lang })
    .send(require('../law-markdown').lawMarkdown(law, lang, { hasText: Boolean(fullText(law)), label }));
});

r.get('/leyes/:id', (req, res) => {
  const law = leyes.byId[req.params.id];
  if (!law) return res.status(404).render('error', { title: '404', code: 404 });
  res.set('Link', `<${require('../notify').BASE_URL}/leyes/${law.id}.md${res.locals.lang && res.locals.lang !== 'es' ? '?hl=en' : ''}>; rel="alternate"; type="text/markdown"`);
  const L = res.locals.L;
  const t = tr(res);
  const name = label(law, L);
  const both = law.kind === 'ley' && L(law.short) && !fold(L(law.short)).includes(fold(law.number || '~'));
  res.render('law', {
    title: both ? t(`${name} (${L(law.short)}) explicada fácil`, `${name} (${L(law.short)}) explained simply`, `${name} (${L(law.short)}) einfach erklärt`)
      : law.kind === 'constitucion' ? t('La Constitución dominicana explicada fácil', 'The Dominican Constitution explained simply', 'Die dominikanische Verfassung einfach erklärt')
        : t(`${name}, explicado fácil`, `${name}, explained simply`, `${name}, einfach erklärt`),
    description: L(law.summary),
    law, name, both, leyes, label,
    lawServices: (law.services || []).map((id) => services.byId[id]).filter(Boolean).slice(0, 3),
    // The phone tab bar's Empezar opens the intake with the law's first service already chosen
    tabStart: (law.services || []).some((id) => services.byId[id]) ? '/empezar?servicio=' + law.services.find((id) => services.byId[id]) : '/empezar?servicio=otro',
    relatedLaws: (law.related || []).map((id) => leyes.byId[id]).filter(Boolean),
    sameTopic: leyes.laws.filter((l) => l.topic === law.topic && l.id !== law.id && !(law.related || []).includes(l.id)).slice(0, 4),
    faqs: law.faq.map((f) => ({ q: f.q, a: f.a })),
    text: fullText(law),
    // Where an article's number links: its own law's text, or the other law it belongs to (`ley`), when that text is shown
    artHref: (a) => {
      const owner = a.ley ? leyes.byId[a.ley] : law;
      return owner && fullText(owner) ? `/leyes/${owner.id}/texto#art-${String(a.n).toLowerCase().replace(/\s+/g, '-')}` : null;
    },
  });
});

// Built on each call: a text a lawyer releases joins the sitemap at once
// A law page's lastmod is the day it was last checked against its sources (`checked`)
const paths = () => ['/leyes', '/leyes/historia', ...leyes.laws.map((l) => ({ path: `/leyes/${l.id}`, lastmod: l.checked })), ...leyes.laws.filter((l) => fullText(l)).map((l) => ({ path: `/leyes/${l.id}/texto`, lastmod: l.fulltext.fetched }))];
const forget = (id) => textCache.delete(id);
module.exports = { router: r, paths, label, search, shown, fullText, rawText, review, forget, TEXT_DIR };
