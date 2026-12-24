// A stored "14:30" as people read it: "2:30 p. m." in Spanish, "2:30 PM" in English, "14:30" in German. It never breaks over two lines.
const i18n = require('./i18n');
const clock = (hm, lang) => (/^\d\d:\d\d$/.test(hm || '') ? i18n.dateFormat(i18n.locale(lang), { timeStyle: 'short', timeZone: 'UTC' }).format(new Date(`2026-01-01T${hm}:00Z`)).replace(/\s/g, '\u00a0') : hm || '');
module.exports = { clock };
