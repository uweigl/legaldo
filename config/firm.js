// Everything that identifies the firm lives here. Replace the placeholders
// (marked with [brackets]) before going live.

// Pesos per US dollar for every dollar price (rounded to US$5). Kept fixed on purpose: change it only when the
// Central Bank rate moves more than 10% away from it (54 or below, 66 or above).
const USD_RATE = 60;

module.exports = {
  name: 'Juris',
  // Said next to the name wherever the name alone would not tell people what the firm does: the header, the home title.
  descriptor: { es: 'Firma de abogados digital', en: 'Digital law firm', de: 'Digitale Anwaltskanzlei' },
  // The guide character shown across the site: Leo, an owl in round glasses.
  mascot: 'Leo',
  // The firm's positioning line. It is a factual claim: keep it only while it is true and the firm can support it.
  claim: { es: 'La primera firma de abogados 100% digital de la República Dominicana', en: 'The first fully digital law firm in the Dominican Republic', de: 'Die erste vollständig digitale Anwaltskanzlei der Dominikanischen Republik' },
  // New case references start with JR (Juris); references already given out (LD-…, from LeoDO and LegalDO) stay valid: a reference is only a label.
  casePrefix: 'JR',
  lawyer: {
    name: 'Lic. Alanna Estrella Sanchez',
    bar: 'Matrícula CARD No. [00000-000-00]',
    // Who handles each case. A factual promise: keep it only while every case is reviewed and signed by a licensed
    // Dominican lawyer in the country. It names no one: the firm has several lawyers and notaries.
    trust: {
      es: 'Cada caso lo lleva un abogado dominicano colegiado de Juris, que lo revisa, lo firma y responde por él desde Santo Domingo.',
      en: 'Every case is handled by a licensed Dominican lawyer at Juris, who reviews it, signs it and answers for it from Santo Domingo.', de: 'Jeden Fall betreut ein Anwalt oder eine Anwältin von Juris mit Zulassung in der Dominikanischen Republik: Er oder sie prüft ihn, unterschreibt ihn und steht von Santo Domingo aus dafür ein.',
    },
  },
  email: 'contacto@example.com',
  phoneDisplay: '+1 (809) 000-0000',
  whatsapp: '18090000000', // digits only, with country code
  // The firm's official address and office. Add the suite or floor number once the space is assigned.
  address: 'Acrópolis Center, Av. Winston Churchill, Santo Domingo, República Dominicana',
  street: 'Acrópolis Center, Av. Winston Churchill',
  city: 'Santo Domingo',
  rnc: '[RNC]',

  // The Dominican Republic is UTC-4 all year (no daylight saving).
  timezone: 'America/Santo_Domingo',
  utcOffsetHours: -4,

  // The digital office never closes: cases, documents, signatures, payments and messages are taken at any hour.
  alwaysOpen: true,

  // When consultation calls can be booked, in Dominican time. This is the lawyer's calendar, not the office's opening hours.
  hours: {
    weekdays: [1, 2, 3, 4, 5], // 0 = Sunday
    startHour: 9,
    endHour: 17,
    slotMinutes: 30,
    horizonDays: 21,
    minNoticeHours: 12,
  },

  // Languages a visitor can pick (src/i18n.js). German is added once its translation is in.
  languages: ['es', 'en', 'de'],
  usdRate: USD_RATE,

  // The fee is paid to book: an unpaid booking holds its time for holdHours, then frees it.
  consultation: { minutes: 30, dop: 2500, usd: Math.round(2500 / USD_RATE / 5) * 5, holdHours: 24, creditDays: 60 },   // creditDays: a paid consultation is taken off the first payment of a case hired within this many days (src/consult-credit.js)

  // Fixed fees at or above this amount are paid half to start and half when the case is finished.
  // Monthly plans and percentage fees are never split. Set enabled to false to charge everything up front.
  split: { enabled: true, min: { DOP: 10000, USD: 170 } },

  // Shown to the client once they accept a quote.
  bank: {
    bank: '[Banco]',
    accountName: '[Titular de la cuenta]',
    accountNumber: '[Número de cuenta]',
    accountType: { es: 'Cuenta corriente en RD$', en: 'DOP checking account', de: 'Girokonto in RD$' },
  },
};
