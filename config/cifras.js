// Cifras oficiales (/cifras): the amounts people ask about most, each with who charges it, its source and the month it was
// checked. The State's fees are not typed here: each row points at the entry of config/gov-fees that already holds the
// amount and its source ([who, name in Spanish, amount or percentage]), so a change there changes this page. A row that
// no longer matches stops the tests. The minimum wage has no service behind it, so it lives here,
// read from the resolutions that set it.
const b = (es, en, de) => ({ es, en, de });
const G = require('./gov-fees'), fees = G.all;

function pick([by, name, amount, label]) {
  for (const e of Object.values(fees)) for (const it of e.items || []) {
    if (it.kind === 'state' && it.by.startsWith(by) && it.what.es === name && (amount === undefined || String(it.pct != null ? it.pct : it.dop) === String(amount))) return { it: label === undefined ? it : { ...it, when: label || undefined }, checked: e.checked };
  }
  throw new Error('config/cifras.js: no such fee in config/gov-fees: ' + [by, name, amount].join(' · '));
}
const NO = null;   // drop a condition that only makes sense inside one service

const CNS1 = { t: 'Comité Nacional de Salarios, Resolución CNS-01-2025 (PDF, Ministerio de Trabajo)', u: 'https://mt.gob.do/transparencia/wp-content/uploads/sites/2/2025/10/RESOLUCION-CNS-01-2025-PRIVADO-NO-SECTORIZADO-2.pdf' };
const CNS2 = { t: 'Comité Nacional de Salarios, Resolución CNS-02-2025 (PDF, Ministerio de Trabajo)', u: 'https://mt.gob.do/transparencia/wp-content/uploads/sites/2/2025/09/RESOLUCION-CNS-02-2025-DE-LAS-TRABAJADORAS-Y-TRABAJADORES-DOMESTICOS-1.pdf' };
const MONTH = b('al mes', 'a month', 'im Monat');
// Read on the pages of the two resolutions (they are scans). Where a company's staff and its sales fall in different
// sizes, the larger one counts (CNS-01-2025, second article).
const WAGE = {
  id: 'salario-minimo',
  title: b('Salario mínimo del sector privado', 'Minimum wage in the private sector', 'Mindestlohn in der Privatwirtschaft'),
  note: b('Si los empleados ponen a la empresa en un tamaño y las ventas en otro, cuenta el tamaño mayor. Hay sectores con tarifa propia que no están en esta lista, como las zonas francas, los hoteles y la construcción.',
    'If a company’s staff puts it in one size and its sales in another, the larger size counts. Some sectors have their own scale and are not listed here, such as free zones, hotels and construction.',
    'Fällt ein Unternehmen nach Beschäftigten und Umsatz in verschiedene Größen, zählt die größere. Einige Bereiche haben eine eigene Lohntabelle und fehlen hier, etwa Freihandelszonen, Hotels und der Bau.'),
  checked: '2026-12',
  rows: [
    { what: b('Empresa grande (151 empleados o más, o ventas de más de RD$202 millones al año)', 'Large company (151 employees or more, or sales over RD$202 million a year)', 'Großes Unternehmen (ab 151 Beschäftigten oder über RD$202 Millionen Jahresumsatz)'), dop: 29988, per: MONTH, since: '2026-02-01', src: CNS1 },
    { what: b('Empresa mediana (51 a 150 empleados, o ventas de RD$54 a RD$202 millones)', 'Medium company (51 to 150 employees, or sales of RD$54 to RD$202 million)', 'Mittleres Unternehmen (51 bis 150 Beschäftigte oder RD$54 bis RD$202 Millionen Umsatz)'), dop: 27489.6, per: MONTH, since: '2026-02-01', src: CNS1 },
    { what: b('Empresa pequeña (11 a 50 empleados, o ventas de RD$8 a RD$54 millones)', 'Small company (11 to 50 employees, or sales of RD$8 to RD$54 million)', 'Kleines Unternehmen (11 bis 50 Beschäftigte oder RD$8 bis RD$54 Millionen Umsatz)'), dop: 18421.2, per: MONTH, since: '2026-02-01', src: CNS1 },
    { what: b('Microempresa (hasta 10 empleados, o ventas de hasta RD$8 millones)', 'Micro company (up to 10 employees, or sales up to RD$8 million)', 'Kleinstunternehmen (bis 10 Beschäftigte oder bis RD$8 Millionen Umsatz)'), dop: 16993.2, per: MONTH, since: '2026-02-01', src: CNS1 },
    { what: b('Vigilantes de empresas de guardianes privados', 'Guards employed by private security companies', 'Wachpersonal privater Sicherheitsfirmen'), dop: 24633, per: MONTH, since: '2026-02-01', src: CNS1 },
    { what: b('Trabajadores del campo (jornada de 8 horas)', 'Farm workers (8-hour day)', 'Landarbeiter (8-Stunden-Tag)'), dop: 714, per: b('al día', 'a day', 'am Tag'), since: '2026-02-01', src: CNS1 },
    { what: b('Trabajo doméstico en casas de familia', 'Domestic work in private homes', 'Hausarbeit in Privathaushalten'), dop: 13000, per: MONTH, since: '2025-05-01', src: CNS2 },
  ],
};

const ROWS = [
  { id: 'jce', title: b('Actas, matrimonio, divorcio y cédula (JCE)', 'Certificates, marriage, divorce and ID card (JCE)', 'Urkunden, Heirat, Scheidung und Ausweis (JCE)'), rows: [
    ['JCE', 'Acta de nacimiento', 600], ['JCE', 'Acta de matrimonio', 600, NO], ['JCE', 'Acta de divorcio', 600, NO], ['JCE', 'Acta de defunción', 600, NO], ['JCE', 'Declaración del nacimiento', 0],
    ['JCE', 'Declaración de defunción fuera de plazo', 1200], ['JCE', 'Tasa de la JCE por celebrar el matrimonio', '7000,25000'], ['JCE', 'Registro y pronunciamiento del divorcio en la Oficialía', 3000], ['JCE', 'Transcripción del acta de nacimiento extranjera', 4000],
    ['JCE', 'Cambio de nombre en la JCE', 5000], ['JCE', 'Renovación de la cédula', 0], ['JCE', 'Tercera cédula (duplicado)', 1000], ['JCE', 'Cuarta cédula en adelante', 1200], ['JCE', 'Primera cédula de extranjero', '5000,10000'], ['JCE', 'Renovación de la cédula de extranjero', '4000,15000']] },
  { id: 'inmuebles', title: b('Comprar, heredar o hipotecar un inmueble', 'Buying, inheriting or mortgaging property', 'Immobilien kaufen, erben oder belasten'), rows: [
    ['DGII', 'Impuesto de transferencia inmobiliaria', 3, NO], ['DGII', 'Impuesto sobre sucesiones', 3], ['DGII', 'Impuesto por inscripción de hipoteca', 2], ['DGII', 'Impuesto por inscripción de hipoteca', 1],
    ['Registro de Títulos', 'Certificación del estado jurídico del inmueble', 1000, NO], ['Registro de Títulos', 'Certificación con reserva de prioridad', 5000, NO], ['Registro de Títulos', 'Cancelación de hipoteca en el Registro', 1000], ['Registro de Títulos', 'Expedición del duplicado del título', 4000], ['Registro de Títulos', 'Inscripción del bien de familia', 1000, NO], ['Mensuras Catastrales', 'Tasa de Mensuras Catastrales', 1000]] },
  { id: 'empresa', title: b('Abrir y mantener una empresa', 'Starting and running a company', 'Ein Unternehmen gründen und führen'), rows: [
    ['ONAPI', 'Registro del nombre comercial', 4755], ['DGII', 'Impuesto de constitución de compañías', 1], ['DGII', 'Inscripción en el RNC', 0], ['Cámara de Comercio', 'Registro Mercantil', 2500], ['Cámara de Comercio', 'Registro Mercantil', 5000], ['Cámara de Comercio', 'Registro Mercantil', 8000], ['Cámara de Comercio', 'Registro Mercantil', 14500], ['Cámara de Comercio', 'Registro Mercantil', 23000],
    ['Cámara de Comercio', 'Registro Mercantil de comerciante persona física', 500], ['Cámara de Comercio', 'Renovación del Registro Mercantil (cada 2 años)', '1700,66300', NO], ['Cámara de Comercio', 'Certificación del Registro Mercantil', 1000, NO], ['DGII', 'Impuesto sobre la renta de la empresa', 27, NO]] },
  { id: 'marcas', title: b('Marcas, patentes y derecho de autor', 'Trademarks, patents and copyright', 'Marken, Patente und Urheberrecht'), rows: [
    ['ONAPI', 'Búsqueda de antecedentes en ONAPI', 600], ['ONAPI', 'Solicitud de renovación', 3305, NO], ['ONAPI', 'Oposición a una solicitud de un tercero', 3545, NO], ['ONAPI', 'Solicitud de patente de invención', 13225, NO], ['ONAPI', 'Examen de fondo de la patente de invención', 15870, NO], ['ONDA', 'Registro de libro', 3000, NO], ['ONDA', 'Registro de obra musical', 500, NO]] },
  { id: 'vehiculos', title: b('Vehículos', 'Vehicles', 'Fahrzeuge'), rows: [
    ['DGII', 'Impuesto de traspaso', 2], ['DGII', 'Duplicado de matrícula por pérdida o deterioro', 100, NO], ['DGII', 'Certificación de un vehículo', 300, NO], ['DGII', 'Impuesto a la emisión de la primera placa', 17]] },
  { id: 'gratis', title: b('Lo que no cuesta nada', 'What costs nothing', 'Was nichts kostet'), rows: [
    ['Pro Consumidor', 'Reclamación ante Pro Consumidor', 0], ['Superintendencia de Bancos', 'Reclamación ante ProUsuario (después de reclamar al banco)', 0], ['Ministerio de Trabajo y tribunales', 'Impuestos y tasas sobre los actos del proceso laboral', 0], ['Institución', 'Solicitud de información pública', 0], ['Buró de crédito (SIC)', 'Su reporte de crédito en el buró', 0], ['Poder Judicial', 'Amparo ante el tribunal', 0, NO]] },
  { id: 'otros', title: b('Nacionalidad y armas', 'Nationality and firearms', 'Staatsangehörigkeit und Waffen'), rows: [
    ['Ministerio de Interior', 'Naturalización: revisión, solicitud, examen y juramentación', 29200], ['Ministerio de Interior', 'Licencia original de tenencia: pistola o revólver', 6345, NO], ['Ministerio de Interior', 'Renovación de la licencia de tenencia: pistola o revólver', 5045, NO], ['Ministerio de Interior', 'Licencia de porte (emisión o renovación)', 805, NO]] },
].map((g) => ({ ...g, rows: g.rows.map(pick) }));
// A tax that has ended (`until` in config/gov-fees) leaves the page by itself, without a restart.
const groups = (day) => ROWS.map((g) => ({ ...g, rows: g.rows.filter((r) => G.live(r.it, day)) }));

// Deadlines and figures the laws themselves set. Each row points at a question of the library (its law and some of its
// words), whose page has the full answer, the article and the source: here only the short of it, for a quick look.
// A row whose question is gone stops the tests; the short of it must say the same as the answer.
const row = (law, re, what, short, note) => ({ law, re, what, short, note });
const PLAZOS = [
  row('ley-16-92-codigo-de-trabajo', /reclamar mis prestaciones/, b('Reclamar prestaciones laborales', 'Claim severance pay', 'Abfindung einfordern'), b('2 meses', '2 months', '2 Monate'), b('3 meses para casi todos los demás reclamos del trabajo', '3 months for almost every other work claim', '3 Monate für fast alle anderen Ansprüche aus der Arbeit')),
  row('ley-137-11-tribunal-constitucional', /interponer un amparo/, b('Poner un amparo', 'File an amparo', 'Einen Amparo einlegen'), b('60 días', '60 days', '60 Tage'), b('desde que supo de la violación', 'from the day you learned of the violation', 'ab Kenntnis der Verletzung')),
  row('codigo-de-procedimiento-civil', /apelar una sentencia civil/, b('Apelar una sentencia civil', 'Appeal a civil judgment', 'Ein Zivilurteil anfechten'), b('1 mes', '1 month', '1 Monat'), b('desde que se la notifican', 'from the day it is served on you', 'ab der Zustellung')),
  row('ley-2-23-casacion', /recurrir en casaci/, b('Recurrir en casación', 'File a cassation appeal', 'Kassationsbeschwerde einlegen'), b('20 días hábiles', '20 working days', '20 Werktage'), b('10 en referimientos y embargo inmobiliario; en lo penal rige otro código', '10 in urgent proceedings and foreclosure; criminal cases follow another code', '10 bei Eilverfahren und Immobilienvollstreckung; für Strafsachen gilt ein anderes Gesetz')),
  row('ley-13-07-tribunal-contencioso', /Tribunal Superior Administrativo/, b('Ir al Tribunal Superior Administrativo', 'Go to the Superior Administrative Court', 'Das Oberste Verwaltungsgericht anrufen'), b('30 días', '30 days', '30 Tage'), b('1 año si reclama daños al Estado', '1 year to claim damages from the State', '1 Jahr für Schadenersatz vom Staat')),
  row('ley-4-23-actos-del-estado-civil', /declarar a un reci/, b('Declarar a un recién nacido', 'Register a newborn', 'Ein Neugeborenes anmelden'), b('180 días', '180 days', '180 Tage'), b('si uno o ambos padres son dominicanos', 'if one or both parents are Dominican', 'wenn ein oder beide Elternteile Dominikaner sind')),
  row('ley-2569-impuesto-sucesoral', /declarar una sucesi/, b('Declarar una herencia en la DGII', 'Declare an inheritance to the DGII', 'Eine Erbschaft bei der DGII erklären'), b('90 días', '90 days', '90 Tage'), b('desde el fallecimiento; se puede pedir una prórroga', 'from the death; you can ask for more time', 'ab dem Todesfall; Verlängerung auf Antrag')),
  row('ley-63-17-movilidad-y-transito', /pagar una multa/, b('Pagar o impugnar una multa de tránsito', 'Pay or contest a traffic fine', 'Ein Verkehrsbußgeld zahlen oder anfechten'), b('30 días', '30 days', '30 Tage'), b('desde que le levantan el acta', 'from the day the ticket is written', 'ab Ausstellung des Strafzettels')),
  row('ley-200-04-acceso-a-la-informacion', /responder una solicitud/, b('Que el Estado entregue información pública', 'For the State to hand over public information', 'Herausgabe öffentlicher Informationen durch den Staat'), b('15 días hábiles', '15 working days', '15 Werktage'), b('puede extenderlo 10 más, una vez', 'it can add 10 more, once', 'einmal um 10 verlängerbar')),
  row('ley-107-13-derechos-ante-la-administracion', /responder mi solicitud/, b('Que una oficina pública resuelva una solicitud', 'For a public office to decide a request', 'Entscheidung einer Behörde über einen Antrag'), b('2 meses', '2 months', '2 Monate'), b('si la norma del trámite no dice otro plazo', 'unless the rules of that procedure set another', 'wenn die Verfahrensregeln nichts anderes bestimmen')),
  row('ley-397-19-riesgos-laborales-idoppril', /reclamar un accidente de trabajo/, b('Reclamar un accidente de trabajo', 'Claim for an accident at work', 'Ansprüche aus einem Arbeitsunfall'), b('5 años', '5 years', '5 Jahre'), b('solo 30 días si no está de acuerdo con la respuesta del IDOPPRIL', 'only 30 days if you disagree with the IDOPPRIL’s answer', 'nur 30 Tage gegen eine Antwort des IDOPPRIL')),
  row('ley-172-13-proteccion-de-datos', /dura una deuda/, b('Una deuda en el buró de crédito', 'A debt on your credit report', 'Eine Schuld in der Kreditauskunft'), b('48 meses como máximo', '48 months at most', 'höchstens 48 Monate')),
  row('ley-85-25-alquileres', /desalojarme/, b('Aviso para desocupar una vivienda al vencer el contrato', 'Notice to leave a home when the lease ends', 'Ankündigung zum Auszug bei Vertragsende'), b('90 días antes', '90 days before', '90 Tage vorher'), b('180 en locales comerciales', '180 for business premises', '180 bei Geschäftsräumen')),
];
// Read in the official text of each law that the library holds (Código de Trabajo arts. 147, 177, 205, 219 and 220;
// Ley 41-08 art. 53; Ley 85-25 art. 13; Ley 63-17 art. 258; Ley 171-07 art. 3), December 2026
const LEY = [
  row('ley-16-92-codigo-de-trabajo', /horas se trabaja por ley/, b('Jornada de trabajo', 'Working hours', 'Arbeitszeit'), b('8 horas al día, 44 a la semana', '8 hours a day, 44 a week', '8 Stunden am Tag, 44 pro Woche'), b('como máximo; en el campo rigen otras reglas', 'at most; farm work follows other rules', 'höchstens; für Landarbeit gelten andere Regeln')),
  row('ley-16-92-codigo-de-trabajo', /vacaciones me tocan/, b('Vacaciones en una empresa', 'Vacation in a company', 'Urlaub in einem Unternehmen'), b('14 días laborables', '14 working days', '14 Arbeitstage'), b('después de un año; 18 días después de cinco', 'after one year; 18 days after five', 'nach einem Jahr; 18 Tage nach fünf Jahren')),
  row('ley-41-08-funcion-publica', /vacaciones tiene un empleado p/, b('Vacaciones de un empleado público', 'Vacation of a public employee', 'Urlaub im öffentlichen Dienst'), b('15 a 30 días laborables', '15 to 30 working days', '15 bis 30 Arbeitstage'), b('según los años de servicio', 'depending on years of service', 'je nach Dienstjahren')),
  row('ley-16-92-codigo-de-trabajo', /paga el doble sueldo/, b('Salario de Navidad (doble sueldo)', 'Christmas salary (13th month)', 'Weihnachtsgehalt (13. Monatsgehalt)'), b('A más tardar el 20 de diciembre', 'By 20 December', 'Spätestens am 20. Dezember'), b('una doceava parte de lo ganado en el año', 'one twelfth of the year’s ordinary pay', 'ein Zwölftel des Jahreslohns')),
  row('ley-139-97-dias-feriados', /trabajo un d[ií]a feriado/, b('Trabajar un día feriado', 'Working on a public holiday', 'Arbeit an einem Feiertag'), b('El doble del salario de ese día', 'Twice that day’s pay', 'Der doppelte Tageslohn')),
  row('ley-85-25-alquileres', /meses de dep[oó]sito/, b('Depósito al alquilar una vivienda', 'Deposit when renting a home', 'Kaution für eine Mietwohnung'), b('2 meses como máximo', '2 months at most', 'höchstens 2 Monatsmieten')),
  row('ley-63-17-movilidad-y-transito', /alcohol puedo/, b('Alcohol permitido para manejar un carro', 'Alcohol limit for driving a car', 'Promillegrenze im Auto'), b('0.5 gramos por litro de sangre', '0.5 grams per litre of blood', '0,5 Gramm pro Liter Blut'), b('0.2 en motor; cero en transporte público y de carga', '0.2 on a motorcycle; zero for public transport and freight', '0,2 auf dem Motorrad; null im Personen- und Güterverkehr')),
  row('ley-171-07-jubilados-y-rentistas', /residencia de jubilado en/, b('Pensión para la residencia de jubilado', 'Pension for a retiree’s residence', 'Rente für die Aufenthaltserlaubnis als Rentner'), b('US$1,500 al mes', 'US$1,500 a month', 'US$1,500 im Monat'), b('más US$250 por cada dependiente', 'plus US$250 per dependant', 'plus US$250 je Angehörigen')),
  row('ley-171-07-jubilados-y-rentistas', /necesita un rentista/, b('Ingreso para la residencia de rentista', 'Income for a residence on private means', 'Einkommen für den Aufenthalt mit eigenen Mitteln'), b('US$2,000 al mes', 'US$2,000 a month', 'US$2,000 im Monat'), b('más US$250 por cada dependiente', 'plus US$250 per dependant', 'plus US$250 je Angehörigen')),
];

// Taxes: the figures are those of the library's answers, whose laws give their DGII sources (Resolución DDG-AR1-2026-00001
// for the exempt amount of 2026, Ley 30-26 for the surcharge, Ley 173-07 for the transfer tax). When a law's page is
// brought up to date for a new year, the test stops here until this row says the same.
const IMPUESTOS = [
  row('ley-18-88-impuesto-a-la-vivienda', /exento del IPI/, b('Hasta dónde no se paga el IPI (impuesto a la vivienda)', 'No property tax (IPI) up to', 'Keine Immobiliensteuer (IPI) bis'), b('RD$10,695,494', 'RD$10,695,494', 'RD$10,695,494'), b('en 2026, sumando todos los inmuebles de la persona; se paga 1 % de lo que pase de ahí', 'in 2026, adding up all of a person’s property; 1% is paid on what goes above it', '2026, alle Immobilien einer Person zusammen; auf den Teil darüber fällt 1 % an')),
  row('ley-173-07-eficiencia-recaudatoria', /transferencia inmobiliaria en 20/, b('Impuesto al comprar un inmueble', 'Tax when you buy property', 'Steuer beim Immobilienkauf'), b('3 % del valor', '3% of the value', '3 % des Wertes'), b('más RD$20; se paga dentro de los seis meses de la compra', 'plus RD$20; due within six months of the purchase', 'plus RD$20; zahlbar binnen sechs Monaten nach dem Kauf')),
  row('ley-11-92-codigo-tributario', /recargo de la DGII/, b('Recargo por pagar tarde a la DGII', 'Surcharge for paying the DGII late', 'Säumniszuschlag der DGII'), b('3 % por mes', '3% a month', '3 % pro Monat'), b('por cada mes o fracción, hasta el 100 % del impuesto; desde el 1 de julio de 2026. El interés va aparte', 'for each month or part of one, up to 100% of the tax; since 1 July 2026. Interest is separate', 'je angefangenem Monat, höchstens 100 % der Steuer; seit 1. Juli 2026. Zinsen kommen hinzu')),
];

module.exports = { WAGE, groups, get GROUPS() { return groups(); }, PLAZOS, LEY, IMPUESTOS };
