// Everything that identifies the firm lives here. Replace the placeholders
// (marked with [brackets]) before going live.
module.exports = {
  name: 'LegalDO',
  // The guide character shown across the site (a cigua palmera, the national bird).
  mascot: 'Lía',
  casePrefix: 'LD',
  lawyer: {
    name: 'Lic. Alanna Estrella Sanchez',
    bar: 'Matrícula CARD No. [00000-000-00]',
  },
  email: 'contacto@example.com',
  phoneDisplay: '+1 (809) 000-0000',
  whatsapp: '18090000000', // digits only, with country code
  address: 'Santo Domingo, República Dominicana',
  rnc: '[RNC]',

  // The Dominican Republic is UTC-4 all year (no daylight saving).
  timezone: 'America/Santo_Domingo',
  utcOffsetHours: -4,

  // Consultation availability, in Dominican time.
  hours: {
    weekdays: [1, 2, 3, 4, 5], // 0 = Sunday
    startHour: 9,
    endHour: 17,
    slotMinutes: 30,
    horizonDays: 21,
    minNoticeHours: 12,
  },

  consultation: { minutes: 30, dop: 2500, usd: 45 },

  // Shown to the client once they accept a quote.
  bank: {
    bank: '[Banco]',
    accountName: '[Titular de la cuenta]',
    accountNumber: '[Número de cuenta]',
    accountType: { es: 'Cuenta corriente en RD$', en: 'DOP checking account' },
  },
};
