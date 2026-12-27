// Biblioteca Juris (the law library): /leyes (every law, by topic, with a search that works without script) and /leyes/:id (one law
// explained in plain words). The laws live in config/leyes/<id>.js; the pictures come from scripts/law-art3d/.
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
// A text of the explanation as HTML: a law's number ("85-25") stays on one line
const { escapeXML } = require('ejs');
const say = (v) => escapeXML(String(v || '')).replace(/(?<![\w-])\d{1,5}-\d{2,4}(?![\w-])/g, '<span class="lw-nb">$&</span>');
// A heading: also, a long German compound may break between its words ("Räumungs-gesetz"), never inside one
const TAILS = /(\p{L}{4,})((?:gesetz(?:buch|es)?|ordnung|versicherung|erklärung(?:en)?|verfahren|gericht|ministerium|(?<!sc)haft|gesellschaften|verwaltung|sicherheiten|souveränität|sicherheit|register|registers|geschenke|punkte|erlaubnis|gründung|berechtigung|fähigkeit|auskunfteien|mannschaft|verteidiger|förderung|gemeinschaft|beauftragten|investitionen|vereinbarungen|vermögen|kammern?|händler|mittel|schaft|plan))(?!\p{L})/giu;
const head = (v, lang) => (lang === 'de' ? say(v).replace(/\p{L}{13,}/gu, (w) => w.replace(TAILS, '$1\u00ad$2').replace(/^(Telekommu)(?=nikation)/i, '$1\u00ad')) : say(v));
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
// The search lives in src/law-search.js; this keeps the plain list of laws found, best first
const lawSearch = require('../law-search');
function search(q, lang) {
  return String(q || '').trim() ? lawSearch.search(q, { lang }).rows.map((x) => x.law) : leyes.laws;
}

r.get('/leyes', (req, res) => {
  const t = tr(res);
  const raw = String(req.query.q || '').slice(0, 80);
  const q = raw.trim();
  const tema = Object.hasOwn(leyes.TOPICS, String(req.query.tema)) ? String(req.query.tema) : '';
  // The search box asks for the results alone as the visitor types (public/js/law-search.js); the words as typed,
  // so the last one counts as a beginning while it is being written
  const found = q ? lawSearch.results(req.query.parcial ? raw : q + ' ', { lang: res.locals.lang, topic: tema, L: res.locals.L }) : null;
  const groups = q ? [] : Object.entries(leyes.TOPICS).map(([id, name]) => ({ id, name, items: leyes.laws.filter((l) => l.topic === id) })).filter((g) => g.items.length);
  const locals = { leyes, groups, q, tema, found, total: leyes.laws.length, label };
  if (req.query.parcial) {
    res.set({ 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' });
    return res.render('partials/law-results', locals);
  }
  res.render('laws', {
    title: t('Biblioteca Juris: leyes dominicanas explicadas fácil', 'Juris Library: Dominican laws in plain words', 'Juris-Bibliothek: dominikanische Gesetze einfach erklärt'),
    description: t(`${leyes.laws.length} leyes de la República Dominicana explicadas en palabras sencillas: trabajo, tierra, familia, alquiler, tránsito, impuestos y más, con su fuente oficial.`,
      `${leyes.laws.length} laws of the Dominican Republic explained in plain words: work, land, family, renting, traffic, taxes and more, with the official source.`,
      `${leyes.laws.length} Gesetze der Dominikanischen Republik in einfachen Worten: Arbeit, Land, Familie, Miete, Verkehr, Steuern und mehr, mit amtlicher Quelle.`),
    noindex: Boolean(q),
    ...locals, lawWeek: require('../law-week').lawOfWeek(), videoCount: LV().published().length, lawVideos: LV().latest(4), LV: LV(),
  });
});
// Words to finish the one being typed in the search box, in the page's language (cached by the browser for a day)
r.get('/leyes/palabras.json', (req, res) => {
  res.set('Cache-Control', 'public, max-age=86400');
  res.json(lawSearch.completions(res.locals.lang));
});

// The full official text of a law, kept as plain text in config/leyes/texto/<id>.txt (paragraphs split by a blank
// line) and shown at /leyes/:id/texto. Reproduced under Ley 65-00 art. 41, which allows reproducing laws when the
// source is named and the text matches the official edition: so a text read by OCR from a scan (fulltext.ocr) waits
// for a person to check it (fulltext.checkedBy) before it is shown.
const fs = require('node:fs');
const path = require('node:path');
const TEXT_DIR = path.join(__dirname, '..', '..', 'config', 'leyes', 'texto');
const HEAD = /^(LIBRO|T[IÍ]TULO|CAP[IÍ]TULO|SECCI[OÓ]N|PARTE|DISPOSICIONES|PRE[AÁ]MBULO|CONSIDERANDO|VISTA|VISTOS)\b/i;
// "Vista: La Ley núm. 160-21…" and "CONSIDERANDO: Que…" are paragraphs of the preamble, not headings, unless the word stands alone
const PRE = /^(CONSIDERANDO|VISTA|VISTOS)\b.*[\p{L}\d]/isu;
// "Art. 177.-", "Art. 371-1.-" (an article added later), "Artículo . 109." (a stray dot of the edition), "Artículos 8.-"
const ART = /^(?:(?:ART[IÍ]CULO|Art[ií]culo|Art\.|ART\.)\s*\.?\s*|Art[ií]culos\s+(?=\d+\s*\.\s*-))(\d+)(?:-(\d+)(?=\s*\.))?(?:\s*(bis|ter|quater))?\b/;
const LEVEL = [[/^(LIBRO|PARTE|PRE)/i, 1], [/^(T[IÍ]TULO|DISPOSICIONES)/i, 2], [/^CAP/i, 3], [/^SECC/i, 4]];
// The index of a text: each heading with the title under it and the articles it holds, its parts inside it. Only what
// the text itself says; a heading that holds no article (an edition's own table of contents) is left out.
function outline(blocks) {
  const heads = [];
  blocks.forEach((b, i) => {
    if (!b.head || b.sub) return;
    // "TÍTULO II:" and its name in the next line; "Disposiciones generales" there is that name too
    const next = blocks[i + 1];
    const named = next && (!next.head || (/^DISPOSICIONES/i.test(next.t) && !/^DISPOSICIONES/i.test(b.t)));
    const sub = named && !next.id && !next.pre && next.t.length <= 200 && b.t.split(/\s+/).length <= 4 ? next : null;
    if (sub) sub.sub = true;
    heads.push({ id: b.sec, i, level: (LEVEL.find(([re]) => re.test(b.t)) || [0, 2])[1], t: sub ? `${b.t.replace(/[\s:.]+$/, '')}: ${sub.t}` : b.t });
  });
  const rows = heads.map((h, k) => {
    const end = heads.slice(k + 1).find((x) => x.level <= h.level);
    const arts = blocks.slice(h.i, end ? end.i : blocks.length).filter((b) => b.id && !b.again);
    return { ...h, from: arts.length ? arts[0].n : null, to: arts.length ? arts[arts.length - 1].n : null };
  }).filter((h) => h.from);
  const top = Math.min(...rows.map((h) => h.level));
  const groups = [];
  for (const h of rows) {
    if (h.level === top || !groups.length) groups.push({ ...h, kids: [] });
    else groups[groups.length - 1].kids.push(h);
  }
  return groups;
}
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
    const seen = new Map();
    let sec = 0;
    const blocks = raw.replace(/\r/g, '').split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean).map((t) => {
      const m = ART.exec(t);
      if (m) {
        // `lead` is the start of the paragraph up to the number, as written; `n` the number itself. A number that comes
        // again (a law inside a code, an article quoted by another) keeps its own address: art-73_2
        const n = m[1] + (m[2] ? '-' + m[2] : '') + (m[3] ? ' ' + m[3].toLowerCase() : '');
        const base = 'art-' + n.replace(' ', '-');
        const times = (seen.get(base) || 0) + 1;
        seen.set(base, times);
        return { t, id: times > 1 ? `${base}_${times}` : base, again: times > 1, n, lead: m[0].length, head: false };
      }
      const pre = PRE.test(t);
      const head = !pre && HEAD.test(t) && t.length < 200;
      return { t, id: null, head, pre, ...(head ? { sec: 'parte-' + (++sec) } : {}) };
    });
    out = { blocks, index: outline(blocks), articles: seen.size, words: raw.split(/\s+/).length };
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
// ---------- the video library (src/law-video.js; the videos themselves in config/law-videos.js) ----------
const LV = () => require('../law-video');
r.get('/leyes/videos', (req, res, next) => {
  const list = LV().latest();   // the newest first
  if (!list.length) return next();   // no page until there is a video to show
  const t = tr(res);
  res.render('law-videos', {
    title: t('Videos de la Biblioteca Juris: las leyes dominicanas en un minuto', 'Juris Library videos: Dominican laws in a minute', 'Videos der Juris-Bibliothek: dominikanische Gesetze in einer Minute'),
    description: t('Videos cortos que explican las leyes dominicanas en palabras sencillas: lo que le dan, lo que le piden y un ejemplo de la vida real.', 'Short videos explaining Dominican laws in plain words: what they give you, what they ask of you and a real-life example.', 'Kurze Videos, die dominikanische Gesetze in einfachen Worten erklären: was sie Ihnen geben, was sie verlangen, und ein Beispiel aus dem Leben.'),
    list, LV: LV(), label, leyes,
  });
});
r.get('/leyes/:id/video', (req, res) => {
  const law = leyes.byId[req.params.id];
  const v = law && LV().video(law.id, res.locals.lang);
  if (!v) return res.status(404).render('error', { title: '404', code: 404 });
  const t = tr(res);
  const lang = res.locals.lang;
  const name = label(law, res.locals.L);
  res.render('law-video', {
    title: t(`${name} en video, explicada fácil`, `${name} on video, explained simply`, `${name} im Video, einfach erklärt`),
    description: res.locals.L(law.summary),
    law, v, name, label, leyes, LV: LV(), ogImage: v.card,
    // what the video says, scene by scene, in the language it is spoken in (the page's, when it is spoken in it)
    scenes: LV().spoken(law, v), spoken: v.lang, langs: LV().languages(law.id), lang,
    more: LV().latest().filter((l) => l !== law).slice(0, 4),
    lawServices: (law.services || []).map((id) => services.byId[id]).filter(Boolean).slice(0, 3),
  });
});
// Subtitles for the player, from the same script (WebVTT)
r.get('/leyes/:id/video.vtt', (req, res) => {
  const law = leyes.byId[req.params.id];
  // the version the page showed (?v=es): the language of the video, not of the browser
  const v = law && LV().video(law.id, LV().languages(law.id).find((x) => x === req.query.v));
  if (!v) return res.status(404).end();
  res.type('text/vtt').set('Cache-Control', 'public, max-age=3600').send(LV().vtt(law, v));
});

// The country's history told through its laws: nine eras with their scenes and moments (config/law-eras.js), and every
// history line of every law, year by year, in the page itself (folded under its era)
const E = require('../../config/law-eras');
const GUIDE = require('../../config/law-walk-guide'), VOICE = require('../../config/law-walk-voice.json');
// One spoken text in a language: its recording, and when each sentence starts (no recording yet: read at a speaking pace)
const spoken = (key, text, lang, asset) => {
  const v = VOICE[key] && VOICE[key][lang]; if (v) return { src: asset(`/audio/camino/${lang}-${key}.mp3`), sec: v.sec, at: v.at, text: v.text };
  const lines = text[lang].split(/(?<=[.!?])(?<!\d\.)\s+/), at = []; let s = 0.1; for (const l of lines) { at.push(Math.round(s * 100) / 100); s += l.length / 14 + 0.5; } return { sec: Math.round(s * 10) / 10, at, text: lines };
};
r.get('/leyes/historia', (req, res) => {
  const t = tr(res);
  const rows = timeline().map((x) => ({ ...x, t: E.threadOf(x.law.topic) }));
  const now = Math.max(new Date().getFullYear(), rows[rows.length - 1].year);
  const moment = (m) => ({ ...m, l: leyes.byId[m.law], h: E.lineOf(leyes, m), t: E.threadOf(leyes.byId[m.law].topic) });
  const lang = GUIDE.hall[res.locals.lang] ? res.locals.lang : 'es', asset = res.locals.asset || ((p) => p);
  const eras = E.ERAS.map((e) => ({ ...e, voice: spoken(e.id + '-0', GUIDE.rooms[e.id].say, lang, asset), end: e.to || now, moments: e.moments.map(moment), windows: (e.windows || []).map((w) => ({ ...w, l: leyes.byId[w.law], t: E.threadOf(leyes.byId[w.law].topic), film: Boolean(LV().video(w.law, res.locals.lang)) })), rows: rows.filter((x) => E.eraOf(x.year) === e) }));
  res.render('laws-history', {
    title: t('Las leyes en la historia dominicana', 'Laws in Dominican history', 'Gesetze in der dominikanischen Geschichte'),
    description: t('Un viaje visual de 1822 a hoy: la historia de la República Dominicana contada por sus leyes, época por época, en palabras sencillas.',
      'A visual journey from 1822 to today: the history of the Dominican Republic told through its laws, era by era, in plain words.',
      'Eine Bilderreise von 1822 bis heute: die Geschichte der Dominikanischen Republik, erzählt durch ihre Gesetze, Epoche für Epoche.'),
    ogImage: `/img/historia/compartir-${['en', 'de'].includes(res.locals.lang) ? res.locals.lang : 'es'}.jpg`,   // scripts/historia-card.js
    eras, threads: E.THREADS, birth: E.BIRTH.map(moment), duels: E.DUELS.map((d) => d.map(moment)), ask: E.ASK.map((x) => ({ ...x, a: x.a.map((y) => ({ ...y, l: leyes.byId[y.law] })) })), now, label, total: rows.length, laws: leyes.laws.length,
    lawYears: leyes.laws.map((l) => Number(String(l.date || leyes.year(l) || (l.history && l.history[0] && l.history[0].year) || now).slice(0, 4))).sort((a, b) => a - b),
  });
});

// The 3D walk through the nine eras (config/law-walk.js, views/laws-walk.ejs, public/js/camino.js). ?epoca=<id> starts there.
const WALK = require('../../config/law-walk'), VIDA = require('../../config/law-walk-vida'), VECINOS = require('../../config/law-walk-vecinos.json'), EXTRA = require('../../config/law-walk-extra');
// the film-quality pictures of each room: how far along, how far aside and how high each was taken (scripts/camino/foto.py)
const WALK_FOTOS = require('../../config/law-walk-fotos.json');
const WALK_PICS = require('node:fs').readdirSync(require('node:path').join(__dirname, '../../public/camino')).filter((f) => /-h\.webp$/.test(f)).map((f) => f.slice(0, -7));
r.get('/leyes/historia/camino', (req, res) => {
  const t = tr(res);
  const eras = E.ERAS.map((e) => ({
    ...WALK[e.id], id: e.id, from: e.from, name: e.name,
    stops: WALK[e.id].stops.map((x, i) => { const m = e.moments.find((q) => q.law === x.law && q.year === x.year && (x.n === undefined || (q.n || 0) === x.n)); const p = EXTRA.pairs[`${e.id}-${i + 1}`]; return { ...m, say: x.say, you: x.you, h: E.lineOf(leyes, m), try: EXTRA.tries[`${e.id}-${i + 1}`], pair: p && { ...p, h: E.lineOf(leyes, { law: p.now[0], year: p.now[1], n: p.now[2] }) } }; }),
    more: e.moments.filter((q) => !WALK[e.id].stops.some((x) => q.law === x.law && q.year === x.year && (x.n === undefined || (q.n || 0) === x.n))).map((q) => ({ ...q, h: E.lineOf(leyes, q) })),
  }));
  const at = eras.findIndex((e) => e.id === req.query.epoca), lang = GUIDE.hall[res.locals.lang] ? res.locals.lang : 'es', asset = res.locals.asset || ((p) => p), voice = { hall: spoken('hall', GUIDE.hall, lang, asset), end: spoken('end', GUIDE.end, lang, asset) };
  for (const e of eras) { const g = GUIDE.rooms[e.id]; e.guide = g; voice[e.id + '-0'] = spoken(e.id + '-0', g.say, lang, asset); g.stops.forEach((q, i) => { voice[`${e.id}-${i + 1}`] = spoken(`${e.id}-${i + 1}`, q.say, lang, asset); }); }
  const tours = Object.entries(GUIDE.tours).map(([id, x]) => ({ id, name: x, stops: x.stops.map(([e, n]) => [eras.findIndex((q) => q.id === e), n]) }));
  res.render('laws-walk', {
    title: t('Museo en 3D de las leyes dominicanas, de 1822 a hoy', '3D museum of Dominican laws, from 1822 to today', '3D-Museum der dominikanischen Gesetze, von 1822 bis heute'),
    description: t('Un museo gratis en 3D: ocho salas y una antesala, 45 piezas y una guía que habla. Camine con Leo de una calle de 1822 a una azotea de hoy y vea las leyes que cambiaron la vida de la gente.',
      'A free museum in 3D: eight rooms and an anteroom, 45 pieces and a guide who talks. Walk with Leo from a street in 1822 to a rooftop today and see the laws that changed people’s lives.',
      'Ein kostenloses Museum in 3D: acht Säle und ein Vorraum, 45 Stücke und eine Führung, die spricht. Gehen Sie mit Leo von einer Straße 1822 bis zu einer Dachterrasse heute und sehen Sie die Gesetze, die das Leben veränderten.'),
    voice, guide: GUIDE, tours, minutes: Math.round((Object.entries(voice).reduce((a, [k, v]) => a + (k === 'hall' ? 0 : v.sec), 0) + 50 * 7) / 60),
    ogImage: '/img/camino/compartir.jpg',   // no words on it: one for the three languages
    eras, at, mats: WALK_PICS, fotos: WALK_FOTOS, vida: Object.fromEntries(Object.entries(VIDA).map(([k, x]) => [k, x[res.locals.lang] || x.es])), said: Object.fromEntries(Object.keys(VIDA).filter((k) => VECINOS[k] && VECINOS[k][lang] === VIDA[k][lang]).map((k) => [k, asset(`/audio/camino/v/${lang}-${k}.mp3`)])),
    birth: E.BIRTH.map((x) => ({ year: x.year, law: x.law, text: x[res.locals.lang] || x.es })),
  });
});

r.get('/leyes/:id/texto', (req, res) => {
  const law = leyes.byId[req.params.id];
  const text = fullText(law);
  if (!text) return res.status(404).render('error', { title: '404', code: 404 });
  const L = res.locals.L;
  const t = tr(res);
  const name = label(law, L);
  // "Ir al artículo" sends here the numbers it cannot go to at once: one the law does not have, or one it has more than once
  const asked = artNumber(req.query.art);
  const hits = asked ? text.blocks.filter((b) => b.id && b.id.replace(/_\d+$/, '') === 'art-' + asked).map((b) => ({ b, part: partOf(text, b) })) : [];
  res.render('law-text', {
    title: t(`Texto completo: ${law.kind === 'ley' && law.number ? name + ' · ' : ''}${law.short.es}`, `Full text: ${law.kind === 'ley' && law.number ? name + ' · ' : ''}${law.short.es}`, `Volltext: ${law.kind === 'ley' && law.number ? name + ' · ' : ''}${law.short.es}`),
    description: t(`El texto completo de la ${law.official.slice(0, 90)}, como lo publica ${law.fulltext.name}. Con su explicación fácil en Juris.`,
      `The full text of ${law.official.slice(0, 90)}, as published by ${law.fulltext.name}, with its plain-words explanation.`,
      `Der vollständige Text von ${law.official.slice(0, 90)}, wie ihn ${law.fulltext.name} veröffentlicht.`),
    law, name, text, say, asked: asked.replace('-bis', ' bis').replace('-ter', ' ter'), hits, noindex: Boolean(asked), onlyLang: 'es',
    used: (law.articles || []).filter((a) => (!a.ley || a.ley === law.id) && text.blocks.some((b) => b.id === artId(a.n))).map((a) => ({ a, id: artId(a.n) })),
    textUrl: `${require('../notify').BASE_URL}/leyes/${law.id}/texto${res.locals.lang !== 'es' ? '?hl=' + res.locals.lang : ''}`,
  });
});
// "Art. 177", "artículo 371-1", "14 bis" → "177", "371-1", "14-bis"
const artNumber = (v) => fold(v).slice(0, 40).replace(/^\s*art(iculos?|\.)?\s*/, '').replace(/[^0-9a-z]/g, ' ').trim().replace(/\s+/g, '-').slice(0, 16);
const artId = (n) => 'art-' + String(n).toLowerCase().replace(/\s+/g, '-');
// The heading an article stands under (the nearest one before it)
function partOf(text, b) {
  const rows = text.index.flatMap((g) => [g, ...g.kids]), at = text.blocks.indexOf(b);
  return rows.filter((h) => h.i < at).pop() || null;
}
// "Ir al artículo": a form that works without script
r.get('/leyes/:id/texto/ir', (req, res) => {
  const law = leyes.byId[req.params.id];
  const text = fullText(law);
  if (!text) return res.status(404).render('error', { title: '404', code: 404 });
  const n = artNumber(req.query.art);
  const q = new URLSearchParams();
  if (/^(es|en|de)$/.test(req.query.hl || '')) q.set('hl', req.query.hl);
  const found = text.blocks.filter((b) => b.id && b.id.replace(/_\d+$/, '') === 'art-' + n);
  if (n && found.length !== 1) q.set('art', n);
  const qs = q.toString();
  res.redirect(303, `/leyes/${law.id}/texto${qs ? '?' + qs : ''}${n ? (found.length === 1 ? '#' + found[0].id : '#ir') : ''}`);
});
r.get('/leyes/:id/texto.txt', (req, res) => {
  const law = leyes.byId[req.params.id];
  if (!fullText(law)) return res.status(404).type('text').send('No encontrado');
  res.type('text/plain; charset=utf-8').set('Content-Disposition', `inline; filename="${law.id}.txt"`)
    .send(`${law.official}\nFuente: ${law.fulltext.name} — ${law.fulltext.url} (descargado el ${law.fulltext.fetched})\nReproducido en juris.do conforme al art. 41 de la Ley 65-00. Para fines oficiales vale la edición oficial.\n\n` + rawText(law));
});

// The same law as Markdown, for AI assistants and search tools (src/law-markdown.js); ?hl=en for English, ?hl=de for German
r.get(/^\/leyes\/([a-z0-9-]+)\.md$/, (req, res) => {
  const law = leyes.byId[req.params[0]];
  if (!law) return res.status(404).type('text').send('No encontrado');
  const lang = ['en', 'de'].includes(res.locals.lang) ? res.locals.lang : 'es';
  res.type('text/markdown; charset=utf-8').set({ 'Cache-Control': 'public, max-age=3600', 'Content-Language': lang, ...require('../law-markdown').canonical(`/leyes/${law.id}`, lang) })
    .send(require('../law-markdown').lawMarkdown(law, lang, { hasText: Boolean(fullText(law)), label }));
});

r.get('/leyes/:id', (req, res) => {
  const law = leyes.byId[req.params.id];
  if (!law) return res.status(404).render('error', { title: '404', code: 404 });
  res.set('Link', `<${require('../notify').BASE_URL}/leyes/${law.id}.md${['en', 'de'].includes(res.locals.lang) ? '?hl=' + res.locals.lang : ''}>; rel="alternate"; type="text/markdown"`);
  const L = res.locals.L;
  const t = tr(res);
  const name = label(law, L);
  const both = law.kind === 'ley' && L(law.short) && !fold(L(law.short)).includes(fold(law.number || '~'));
  res.render('law', {
    title: both ? t(`${name} (${L(law.short)}) explicada fácil`, `${name} (${L(law.short)}) explained simply`, `${name} (${L(law.short)}) einfach erklärt`)
      : law.kind === 'constitucion' ? t('La Constitución dominicana explicada fácil', 'The Dominican Constitution explained simply', 'Die dominikanische Verfassung einfach erklärt')
        : t(`${name}, explicado fácil`, `${name}, explained simply`, `${name}, einfach erklärt`),
    description: L(law.summary),
    law, name, both, leyes, label, say, head,
    lawServices: (law.services || []).map((id) => services.byId[id]).filter(Boolean).slice(0, 3),
    // The phone tab bar's Empezar opens the intake with the law's first service already chosen
    tabStart: (law.services || []).some((id) => services.byId[id]) ? '/empezar?servicio=' + law.services.find((id) => services.byId[id]) : '/empezar?servicio=otro',
    relatedLaws: (law.related || []).map((id) => leyes.byId[id]).filter(Boolean),
    LV: LV(), video: LV().video(law.id, res.locals.lang),
    sameTopic: leyes.laws.filter((l) => l.topic === law.topic && l.id !== law.id && !(law.related || []).includes(l.id)).slice(0, 4),
    faqs: law.faq.map((f) => ({ q: f.q, a: f.a })),
    text: fullText(law), german: leyes.hasGerman(law),
    answerOf: (i) => require('../answers').of(law, i),   // each question's own page
    // Where an article's number links: its own law's text, or the other law it belongs to (`ley`), when that text is shown
    artHref: (a) => {
      const owner = a.ley ? leyes.byId[a.ley] : law;
      return owner && fullText(owner) ? `/leyes/${owner.id}/texto#${artId(a.n)}` : null;
    },
  });
});

// Built on each call: a text a lawyer releases joins the sitemap at once
// A law page's lastmod is the day it was last checked against its sources (`checked`)
const paths = () => {
  const vids = LV().published();
  return ['/leyes', '/leyes/historia', '/leyes/historia/camino', ...leyes.laws.map((l) => ({ path: `/leyes/${l.id}`, lastmod: l.checked })), ...leyes.laws.filter((l) => fullText(l)).map((l) => ({ path: `/leyes/${l.id}/texto`, lastmod: l.fulltext.fetched, langs: ['es'] })),
    ...(vids.length ? ['/leyes/videos'] : []), ...vids.map((l) => ({ path: `/leyes/${l.id}/video`, lastmod: LV().video(l.id).uploaded }))];
};
const forget = (id) => { textCache.delete(id); lawSearch.reset(); };
module.exports = { router: r, paths, label, search, shown, fullText, rawText, review, forget, TEXT_DIR };
