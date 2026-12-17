// Fechas patrias: on these days the site greets visitors with a banner. Month-day in Santo Domingo time.
// Only fixed civic dates are listed. The banner is a greeting; it says nothing about office hours.
const FECHAS = {
  '01-26': { es: 'Hoy celebramos el natalicio de Juan Pablo Duarte, Padre de la Patria.', en: 'Today we celebrate the birth of Juan Pablo Duarte, Father of the Nation.', de: 'Heute feiern wir den Geburtstag von Juan Pablo Duarte, einem der Gründerväter der Nation.' },
  '02-25': { es: 'Hoy recordamos el natalicio de Matías Ramón Mella, Padre de la Patria.', en: 'Today we remember the birth of Matías Ramón Mella, Father of the Nation.', de: 'Heute erinnern wir an den Geburtstag von Matías Ramón Mella, einem der Gründerväter der Nation.' },
  '02-27': { es: '¡Feliz Día de la Independencia Nacional! Dios, Patria y Libertad.', en: 'Happy Dominican Independence Day! Dios, Patria y Libertad.', de: 'Einen schönen dominikanischen Unabhängigkeitstag! Dios, Patria y Libertad.' },
  '03-09': { es: 'Hoy recordamos el natalicio de Francisco del Rosario Sánchez, Padre de la Patria.', en: 'Today we remember the birth of Francisco del Rosario Sánchez, Father of the Nation.', de: 'Heute erinnern wir an den Geburtstag von Francisco del Rosario Sánchez, einem der Gründerväter der Nation.' },
  '08-16': { es: '¡Feliz Día de la Restauración de la República!', en: 'Happy Restoration Day!', de: 'Einen schönen Tag der Restauration der Republik!' },
  '11-06': { es: 'Hoy es el Día de la Constitución, la primera ley de todos los dominicanos.', en: 'Today is Constitution Day, the first law of all Dominicans.', de: 'Heute ist Verfassungstag – das erste Gesetz aller Dominikanerinnen und Dominikaner.' },
};
const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santo_Domingo', month: '2-digit', day: '2-digit' });
// PREVIEW_FECHA=02-27 shows a date's banner outside production, to check how it looks.
exports.today = (now = new Date()) => {
  const key = (process.env.NODE_ENV !== 'production' && process.env.PREVIEW_FECHA) || fmt.format(now);
  return FECHAS[key] || null;
};
exports.FECHAS = FECHAS;
