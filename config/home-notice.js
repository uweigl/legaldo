// One line with a date above the home page's hero, in the visitor's language. It shows through its last day in Santo
// Domingo and then leaves by itself. Only for a deadline that comes from a law or an official rule, never for sales.
const NOTICES = [
  { // Ley 30-26, art. 8, and the DGII's Norma General 04-26: requests are taken through 31 December 2026
    until: '2026-12-31',
    say: { es: '¿Debe impuestos viejos? La amnistía de la DGII se pide hasta el 31 de diciembre.', en: 'Old tax debts? You can apply for the DGII amnesty until 31 December.', de: 'Alte Steuerschulden? Die Amnestie der DGII können Sie bis zum 31. Dezember beantragen.' },
    more: { es: 'Vea cómo funciona', en: 'See how it works', de: 'So funktioniert sie' },
    href: '/leyes/ley-30-26-medidas-fiscales#p6',
  },
];
const today = (now) => require('../src/i18n').dateFormat('en-CA', { timeZone: 'America/Santo_Domingo' }).format(now);
module.exports = { NOTICES, current: (now = new Date()) => NOTICES.find((n) => today(now) <= n.until) || null };
