const firm = require('../config/firm');

// The status line shown on the home page, the contact page and Leo's help panel.
// The digital office is open around the clock (firm.alwaysOpen). If that is ever switched off,
// the line falls back to the consultation calendar's hours.
const DAYS = { es: ['el domingo', 'el lunes', 'el martes', 'el miércoles', 'el jueves', 'el viernes', 'el sábado'], en: ['on Sunday', 'on Monday', 'on Tuesday', 'on Wednesday', 'on Thursday', 'on Friday', 'on Saturday'], de: ['am Sonntag', 'am Montag', 'am Dienstag', 'am Mittwoch', 'am Donnerstag', 'am Freitag', 'am Samstag'] };
const hour = (h, lang) => (lang === 'de' ? `${h}:00 Uhr` : `${((h + 11) % 12) + 1}:00 ${lang === 'en' ? (h < 12 ? 'am' : 'pm') : h < 12 ? 'a. m.' : 'p. m.'}`);
const WORD = { today: { es: 'hoy', en: 'today', de: 'heute' }, tomorrow: { es: 'mañana', en: 'tomorrow', de: 'morgen' } };

function status(now = new Date()) {
  if (firm.alwaysOpen) {
    return { open: true, always: true, es: 'Oficina digital abierta 24/7: envíe su caso a cualquier hora', en: 'Digital office open 24/7: send your case at any hour', de: 'Digitales Büro rund um die Uhr geöffnet: Senden Sie Ihren Fall zu jeder Uhrzeit' };
  }
  const h = firm.hours;
  const local = new Date(now.getTime() + firm.utcOffsetHours * 3600e3);
  const day = local.getUTCDay(), hr = local.getUTCHours();
  if (h.weekdays.includes(day) && hr >= h.startHour && hr < h.endHour) {
    return { open: true, es: `Estamos atendiendo ahora, hasta las ${hour(h.endHour, 'es')}`, en: `We are open now, until ${hour(h.endHour, 'en')}`, de: `Wir sind jetzt für Sie da, bis ${hour(h.endHour, 'de')}` };
  }
  let ahead = h.weekdays.includes(day) && hr < h.startHour ? 0 : 1;
  while (!h.weekdays.includes((day + ahead) % 7)) ahead++;
  const when = (lang) => (ahead === 0 ? WORD.today[lang] : ahead === 1 ? WORD.tomorrow[lang] : DAYS[lang][(day + ahead) % 7]);
  return {
    open: false,
    es: `Fuera de horario: puede enviar su caso ahora; abrimos ${when('es')} a las ${hour(h.startHour, 'es')}`,
    en: `Outside office hours: you can send your case now; we open ${when('en')} at ${hour(h.startHour, 'en')}`,
    de: `Außerhalb der Sprechzeiten: Sie können Ihren Fall jetzt senden; wir öffnen ${when('de')} um ${hour(h.startHour, 'de')}`,
  };
}
module.exports = { status };
