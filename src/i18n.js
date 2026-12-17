// The site's languages. Every text is written as a pair or a trio: tr('es', 'en', 'de') in views and code, and
// { es, en, de } in config. Spanish is the source; English and German are translations.
// A German text not written yet falls back to the English one, so a page never breaks while it is translated.
//
// Which languages a visitor can pick (the header menu, ?hl=, the cookie, hreflang) is config/firm.js → languages;
// LANGS=es,en,de in the environment overrides it, to try German before it is switched on for everyone.
const firm = require('../config/firm');

const ALL = {
  es: { name: 'Español', en: 'Spanish', locale: 'es-DO', og: 'es_DO', flag: 'do' },
  en: { name: 'English', en: 'English', locale: 'en-US', og: 'en_US', flag: 'us' },
  de: { name: 'Deutsch', en: 'German', locale: 'de-DE', og: 'de_DE', flag: 'de' },
};
const LIVE = (process.env.LANGS ? process.env.LANGS.split(',') : firm.languages || ['es', 'en']).map((l) => l.trim()).filter((l) => ALL[l]);
if (!LIVE.includes('es')) LIVE.unshift('es');

const isLive = (l) => LIVE.includes(l);
// The language a browser asks for, among the live ones (Spanish when none matches)
const fromHeader = (h) => {
  for (const part of String(h || '').split(',')) {
    const code = part.trim().slice(0, 2).toLowerCase();
    if (isLive(code)) return code;
  }
  return 'es';
};
// A text in the given language from its pair or trio
const pick = (lang, es, en, de) => (lang === 'en' ? en : lang === 'de' ? (de != null && de !== '' ? de : en) : es);
const pickObj = (lang, obj) => (obj ? (lang === 'es' ? obj.es : obj[lang] || obj.en || obj.es) || obj.es || '' : '');

module.exports = { ALL, LIVE, isLive, fromHeader, pick, pickObj, locale: (l) => (ALL[l] || ALL.es).locale };
