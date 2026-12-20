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
// Accent-blind words of a law, for the search box: number (with and without "ley"), names, summary, topic.
function words(l) {
  const t = leyes.TOPICS[l.topic] || {};
  return fold([l.number, l.number && `ley ${l.number} law ${l.number}`, l.number && l.number.replace('-', ' '), l.short.es, l.short.en, l.official, l.summary.es, l.summary.en, t.es, t.en].filter(Boolean).join(' '));
}
const WORDS = new Map(leyes.laws.map((l) => [l.id, words(l)]));
function search(q) {
  const terms = fold(q).replace(/^ley\s+/, 'ley ').split(/\s+/).filter((w) => w.length > 1 && !['de', 'la', 'el', 'del', 'los', 'las', 'que', 'en', 'y', 'the', 'of', 'law'].includes(w));
  if (!terms.length) return leyes.laws;
  return leyes.laws.filter((l) => terms.every((w) => WORDS.get(l.id).includes(w)));
}

r.get('/leyes', (req, res) => {
  const t = tr(res);
  const q = String(req.query.q || '').slice(0, 80).trim();
  const found = q ? search(q) : leyes.laws;
  const groups = Object.entries(leyes.TOPICS).map(([id, name]) => ({ id, name, items: found.filter((l) => l.topic === id) })).filter((g) => g.items.length);
  res.render('laws', {
    title: t('Biblioteca Juris: leyes dominicanas explicadas fácil', 'Juris Library: Dominican laws in plain words', 'Juris-Bibliothek: dominikanische Gesetze einfach erklärt'),
    description: t(`${leyes.laws.length} leyes de la República Dominicana explicadas en palabras sencillas: trabajo, tierra, familia, alquiler, tránsito, impuestos y más, con su fuente oficial.`,
      `${leyes.laws.length} laws of the Dominican Republic explained in plain words: work, land, family, renting, traffic, taxes and more, with the official source.`,
      `${leyes.laws.length} Gesetze der Dominikanischen Republik in einfachen Worten: Arbeit, Land, Familie, Miete, Verkehr, Steuern und mehr, mit amtlicher Quelle.`),
    noindex: Boolean(q),
    leyes, groups, q, total: leyes.laws.length, shown: found.length, label,
  });
});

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

r.get('/leyes/:id', (req, res) => {
  const law = leyes.byId[req.params.id];
  if (!law) return res.status(404).render('error', { title: '404', code: 404 });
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
    relatedLaws: (law.related || []).map((id) => leyes.byId[id]).filter(Boolean),
    sameTopic: leyes.laws.filter((l) => l.topic === law.topic && l.id !== law.id && !(law.related || []).includes(l.id)).slice(0, 4),
    faqs: law.faq.map((f) => ({ q: f.q, a: f.a })),
  });
});

const paths = ['/leyes', '/leyes/historia', ...leyes.laws.map((l) => `/leyes/${l.id}`)];
module.exports = { router: r, paths, label, search };
