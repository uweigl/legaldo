// Official non-working days in the Dominican Republic, as the Ministerio de Trabajo publishes them each year under
// Ley 139-97 (a holiday that moves to a Monday is listed on that Monday). Consultations are never offered on these days
// (src/slots.js), on top of the days a lawyer blocks by hand in the Despacho. Add each new year from the Ministry's notice.
// Sources:
//   2026: https://mt.gob.do/ministerio-de-trabajo-informa-dias-feriados-correspondientes-al-ano-2026/
//   2027: https://mt.gob.do/ministerio-de-trabajo-informa-dias-feriados-correspondientes-al-ano-2027/ (read 2026-12-20)
module.exports = {
  2026: ['2026-12-25'], // Navidad (viernes, no se cambia); earlier 2026 dates are past
  2027: [
    '2027-01-01', // Año Nuevo (viernes, no se cambia)
    '2027-01-04', // Santos Reyes (miércoles 6, se cambia para el lunes 4)
    '2027-01-21', // Altagracia (jueves, no se cambia)
    '2027-01-25', // Duarte (martes 26, se cambia para el lunes 25)
    '2027-02-27', // Independencia (sábado, no se cambia)
    '2027-03-26', // Viernes Santo
    '2027-05-01', // Día del Trabajo (sábado, no se cambia)
    '2027-05-27', // Corpus Christi (jueves, no se cambia)
    '2027-08-16', // Restauración (lunes)
    '2027-09-24', // Las Mercedes (viernes, no se cambia)
    '2027-11-06', // Constitución (sábado, no se cambia)
    '2027-12-25', // Navidad (sábado, no se cambia)
  ],
};
