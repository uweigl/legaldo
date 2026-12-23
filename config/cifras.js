// Cifras oficiales (/cifras): the amounts people ask about most, each with who charges it, its source and the month it was
// checked. The State's fees are not typed here: each row points at the entry of config/gov-fees that already holds the
// amount and its source ([who, name in Spanish, amount or percentage]), so a change there changes this page. A row that
// no longer matches stops the tests. The minimum wage has no service behind it, so it lives here,
// read from the resolutions that set it.
const b = (es, en, de) => ({ es, en, de });
const fees = require('./gov-fees').all;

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

const GROUPS = [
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

module.exports = { WAGE, GROUPS };
