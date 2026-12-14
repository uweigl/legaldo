const firm = require('../config/firm');

// Is the office open right now, in Dominican time? Used for the status line on the home, contact and help panels.
// It reads the same hours the booking calendar uses; it does not know about one-off closed days.
const DAYS = { es: ['el domingo', 'el lunes', 'el martes', 'el miércoles', 'el jueves', 'el viernes', 'el sábado'], en: ['on Sunday', 'on Monday', 'on Tuesday', 'on Wednesday', 'on Thursday', 'on Friday', 'on Saturday'] };
const hour = (h, lang) => (lang === 'en' ? `${((h + 11) % 12) + 1}:00 ${h < 12 ? 'am' : 'pm'}` : `${((h + 11) % 12) + 1}:00 ${h < 12 ? 'a. m.' : 'p. m.'}`);

function status(now = new Date()) {
  const h = firm.hours;
  const local = new Date(now.getTime() + firm.utcOffsetHours * 3600e3);
  const day = local.getUTCDay(), hr = local.getUTCHours();
  if (h.weekdays.includes(day) && hr >= h.startHour && hr < h.endHour) {
    return { open: true, es: `Estamos atendiendo ahora, hasta las ${hour(h.endHour, 'es')}`, en: `We are open now, until ${hour(h.endHour, 'en')}` };
  }
  let ahead = h.weekdays.includes(day) && hr < h.startHour ? 0 : 1;
  while (!h.weekdays.includes((day + ahead) % 7)) ahead++;
  const when = (lang) => (ahead === 0 ? (lang === 'en' ? 'today' : 'hoy') : ahead === 1 ? (lang === 'en' ? 'tomorrow' : 'mañana') : DAYS[lang][(day + ahead) % 7]);
  return {
    open: false,
    es: `Fuera de horario: puede enviar su caso ahora; abrimos ${when('es')} a las ${hour(h.startHour, 'es')}`,
    en: `Outside office hours: you can send your case now; we open ${when('en')} at ${hour(h.startHour, 'en')}`,
  };
}
module.exports = { status };
