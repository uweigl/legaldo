// Immigration: what the State and third parties charge on top of the firm's fee (see README.md here).
// Amounts from the Dirección General de Migración (Resolución DGM-006-2023 and its service pages), the JCE,
// the Ministerio de Interior y Policía and MIREX. Consular visa fees are charged in US dollars, so they go in the note.
const b = (es, en) => ({ es, en });

const DGM = 'https://migracion.gob.do/servicio/';
const src = (t, path) => ({ t: 'Migración (DGM), ' + t, u: DGM + path + '/' });
const SRC = {
  rt9: src('Residencia temporal (RT-9)', 'residencia-temporal'),
  rt3: src('Residencia temporal laboral (RT-3)', 'residencia-temporal-laboral-rt-3'),
  rt7: src('Residencia temporal de dependiente (RT-7)', 'solicitud-de-residencia-temporal-de-dependiente-rt-7'),
  renRT: src('Renovación de residencia temporal (RT-9)', 'renovacion-residencia-temporal-ordinaria-rt-9'),
  renRP: src('Renovación de residencia permanente (RP-1)', 'renovacion-de-residencia-permanente-2'),
  rp: src('Solicitud de residencia permanente', 'solicitud-de-residencia-permanente-2'),
  inversionista: src('Residencia permanente en calidad de inversionista', 'solicitud-de-residencia-en-calidad-de-inversionista'),
  pensionado: src('Residencia por inversión en calidad de jubilado o pensionado', 'residencia-por-inversion-en-calidad-de-jubilado-o-pensionado-2'),
  rentista: src('Residencia por inversión en calidad de rentista', 'residencia-por-inversion-en-calidad-de-rentista'),
  renRentista: src('Renovación de residencia en calidad de rentista', 'renovacion-de-residencia-por-inversion-en-calidad-de-rentista'),
  historial: src('Certificación de historial migratorio', 'movimientos-migratorios'),
  reentrada: src('Permiso de reentrada por vencimiento de residencia en el extranjero', 'permiso-de-reentrada-por-vencimiento-de-residencia-en-el-extranjero'),
  prorroga: src('Prórroga de estadía para turistas', 'prorroga-de-estadia'),
  temporero: src('Permiso para trabajadores temporeros', 'permiso-para-trabajadores-temporeros'),
  renTemporero: src('Renovación del permiso de trabajador temporero', 'renovacion-permiso-de-trabajador-temporero'),
  tarifa: { t: 'Migración (DGM), Resolución DGM-006-2023 sobre el costo de los servicios y sanciones', u: 'https://migracion.gob.do/transparencia/wp-content/uploads/2024/02/RESOLUCION-NO.-DGM-006-2023-QUE-AJUSTA-Y-ESTANDARIZA-EL-COSTO-TARIFARIO-DE-LOS-SERVICIOS-ADMINISTRATIVOS-Y-LAS-SANCIONES-ADMINISTRATIVAS-POR-LA-DIRECCION-GENERAL-DE-MIGRACION.pdf' },
  estadia: { t: 'Migración (DGM), tabla de pagos por estadía (foro oficial)', u: 'https://migracion.gob.do/foro/Debate/pago-multa-por-exceder-tiempo/' },
  cedula: { t: 'JCE, Emisión de cédulas para extranjeros (Resolución 9-2025)', u: 'https://jce.gob.do/cedulas-extranjeros' },
  jce: { t: 'JCE, Servicios y requisitos del Registro Civil (Resolución 9-2025, mod. 14-2025)', u: 'https://jce.gob.do/Servicios-y-Requisitos-Registro-Civil' },
  mirex: { t: 'MIREX, Apostillas y legalizaciones (guía de usuario)', u: 'https://servicios360.mirex.gob.do/apostillas-legalizaciones/' },
  mip: { t: 'Ministerio de Interior y Policía, Naturalización ordinaria', u: 'https://mip.gob.do/servicios/naturalizacion-ordinaria/' },
};

const perPerson = b('por persona', 'per person');
const medico = (s) => ({ what: b('Exámenes médicos (adultos y mayores de 13 años)', 'Medical exams (adults and children 13 and over)'), by: 'Migración', kind: 'state', dop: 6300, per: perPerson, src: s });
const medicoMenor = (s) => ({ what: b('Exámenes médicos (menores de 13 años)', 'Medical exams (children under 13)'), by: 'Migración', kind: 'state', dop: 4200, per: perPerson, when: b('si hay menores de 13 años', 'if there are children under 13'), src: s });
const cedulaNueva = { what: b('Primera cédula de extranjero', 'First foreign resident ID card'), by: 'JCE', kind: 'state', dop: 5000, per: perPerson, src: SRC.cedula };
const acta = { what: b('Acta del estado civil', 'Civil registry certificate'), by: 'JCE', kind: 'state', dop: 600, per: b('por acta', 'per certificate'), src: SRC.jce };
const apostilla = { what: b('Apostilla', 'Apostille'), by: 'MIREX', kind: 'state', dop: 620, per: b('por documento', 'per document'), src: SRC.mirex };

const visaNote = (es, en) => b(
  'Además, el consulado dominicano cobra la visa en dólares (' + es + ', según las tasas consulares de MIREX). Los documentos de su país (antecedentes, actas) se apostillan y traducen allá, con costos de ese país.',
  'The Dominican consulate also charges the visa in US dollars (' + en + ', per MIREX consular fees). Documents from your country (police record, certificates) are apostilled and translated there, at that country’s costs.');

const none = (es, en) => ({ checked: '2026-12', none: true, why: b(es, en) });

module.exports = {
  'residencia-temporal': {
    checked: '2026-12',
    items: [
      { what: b('Solicitud de residencia temporal', 'Temporary residency application'), by: 'Migración', kind: 'state', dop: 14000, per: perPerson, src: SRC.rt9 },
      medico(SRC.rt9), medicoMenor(SRC.rt9), cedulaNueva,
    ],
    note: visaNote('US$200 la visa de residencia', 'US$200 for the residence visa'),
  },

  'permiso-trabajo': {
    checked: '2026-12',
    items: [
      { what: b('Solicitud de residencia temporal laboral (RT-3)', 'Temporary work residency application (RT-3)'), by: 'Migración', kind: 'state', dop: 14000, per: perPerson, src: SRC.rt3 },
      medico(SRC.rt3), cedulaNueva,
    ],
    note: visaNote('US$200 la visa de trabajo', 'US$200 for the work visa'),
  },

  reunificacion: {
    checked: '2026-12',
    items: [
      { what: b('Solicitud de residencia temporal de dependiente (RT-7)', 'Dependent temporary residency application (RT-7)'), by: 'Migración', kind: 'state', dop: 14000, per: perPerson, src: SRC.tarifa },
      medico(SRC.rt7), medicoMenor(SRC.rt7), cedulaNueva,
    ],
    note: visaNote('US$200 la visa de residencia por reunificación familiar', 'US$200 for the family reunification residence visa'),
  },

  'residencia-inversion': {
    checked: '2026-12',
    items: [
      { what: b('Expediente de residencia permanente de inversionista', 'Investor permanent residency file'), by: 'Migración', kind: 'state', dop: 42000, when: b('si es inversionista', 'if you are an investor'), src: SRC.inversionista },
      { what: b('Depósito del expediente de inversión', 'Investment file deposit'), by: 'ProDominicana (CEI-RD)', kind: 'state', dop: 3500, when: b('si es inversionista', 'if you are an investor'), src: SRC.inversionista },
      { what: b('Expediente de residencia de pensionado o rentista', 'Retiree or rentier residency file'), by: 'Migración', kind: 'state', dop: 28800, when: b('si es pensionado o rentista', 'if you are a retiree or rentier'), src: SRC.pensionado },
      { what: b('Carnet y constancia de cédula', 'Residency card and ID certificate'), by: 'Migración', kind: 'state', dop: 3500, when: b('si es pensionado o rentista', 'if you are a retiree or rentier'), src: SRC.rentista },
      medico(SRC.inversionista),
      { what: b('Primera cédula de extranjero', 'First foreign resident ID card'), by: 'JCE', kind: 'state', dop: [5000, 10000], per: perPerson, src: SRC.cedula },
    ],
    note: visaNote('US$200 la visa de pensionado o rentista y US$250 la de inversionista', 'US$200 for the retiree or rentier visa and US$250 for the investor visa'),
  },

  'residencia-renovacion': {
    checked: '2026-12',
    items: [
      { what: b('Renovación de residencia temporal', 'Temporary residency renewal'), by: 'Migración', kind: 'state', dop: 7000, when: b('si es residente temporal', 'if you are a temporary resident'), src: SRC.renRT },
      { what: b('Recargo por renovación tardía (temporal)', 'Late renewal surcharge (temporary)'), by: 'Migración', kind: 'state', dop: 700, per: b('por mes vencido', 'per month overdue'), when: b('si la residencia ya venció', 'if the residency has already expired'), src: SRC.renRT },
      { what: b('Renovación de residencia permanente', 'Permanent residency renewal'), by: 'Migración', kind: 'state', dop: 16800, when: b('si es residente permanente', 'if you are a permanent resident'), src: SRC.renRP },
      { what: b('Recargo por renovación tardía (permanente)', 'Late renewal surcharge (permanent)'), by: 'Migración', kind: 'state', dop: 1000, when: b('si la residencia ya venció', 'if the residency has already expired'), src: SRC.renRP },
      { what: b('Renovación de residencia de rentista o pensionado', 'Rentier or retiree residency renewal'), by: 'Migración', kind: 'state', dop: 21000, when: b('si es rentista o pensionado', 'if you are a rentier or retiree'), src: SRC.renRentista },
      { what: b('Paso a residencia permanente', 'Change to permanent residency'), by: 'Migración', kind: 'state', dop: 16800, when: b('si pasa de temporal a permanente', 'if you move from temporary to permanent'), src: SRC.rp },
      medico(SRC.renRP),
      { what: b('Renovación de la cédula de extranjero', 'Foreign resident ID card renewal'), by: 'JCE', kind: 'state', dop: [4000, 11000], when: b('según los años de vigencia', 'depending on years of validity'), src: SRC.cedula },
    ],
  },

  nacionalidad: {
    checked: '2026-12',
    items: [
      { what: b('Naturalización: revisión, solicitud, examen y juramentación', 'Naturalization: review, application, exam and oath'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 29200, per: perPerson, src: SRC.mip },
    ],
    note: b('Se paga una sola vez, al iniciar. La nueva cédula y el pasaporte dominicano tienen sus propias tasas.',
      'Paid once, at the start. The new ID card and the Dominican passport have their own fees.'),
  },

  'nacionalidad-descendencia': {
    checked: '2026-12',
    items: [
      { what: b('Transcripción del acta de nacimiento extranjera', 'Transcription of the foreign birth certificate'), by: 'JCE', kind: 'state', dop: 4000, per: perPerson, src: SRC.jce },
      acta,
    ],
    note: b('El acta extranjera se apostilla en el país donde se emitió, con costos de ese país. El pasaporte dominicano tiene su propia tasa.',
      'The foreign certificate is apostilled in the country that issued it, at that country’s cost. The Dominican passport has its own fee.'),
  },

  'matrimonio-extranjero': {
    checked: '2026-12',
    items: [
      { what: b('Celebración del matrimonio con extranjero', 'Marriage ceremony with a foreigner'), by: 'JCE', kind: 'state', dop: [8000, 25000], when: b('si se casan en el país', 'if you marry in the country'), src: SRC.jce },
      { what: b('Transcripción del matrimonio celebrado en el exterior', 'Transcription of a marriage held abroad'), by: 'JCE', kind: 'state', dop: 4000, when: b('si se casaron en el exterior', 'if you married abroad'), src: SRC.jce },
      acta,
    ],
    note: b('La tasa de la boda depende del lugar y de si el extranjero es residente. Los documentos extranjeros se apostillan y traducen en su país.',
      'The wedding fee depends on the place and on whether the foreigner is a resident. Foreign documents are apostilled and translated in their country.'),
  },

  'recurso-migratorio': {
    checked: '2026-12',
    items: [
      { what: b('Prórroga de estadía de turista', 'Tourist stay extension'), by: 'Migración', kind: 'state', dop: [3500, 5600], when: b('si pide la prórroga antes de vencer (30 a 120 días)', 'if you request the extension before it expires (30 to 120 days)'), src: SRC.prorroga },
      { what: b('Pago por estadía excedida', 'Overstay payment'), by: 'Migración', kind: 'state', dop: [3500, 98000], when: b('si su estadía ya venció; aumenta con el tiempo', 'if your stay has already expired; it grows with time'), src: SRC.estadia },
    ],
    note: b('Si la solución es una residencia, sus tasas se suman y se las indicamos antes.',
      'If the solution is a residency, its fees are added and we tell you beforehand.'),
  },

  'certificacion-migratoria': {
    checked: '2026-12',
    items: [
      { what: b('Certificación de historial migratorio', 'Immigration history certificate'), by: 'Migración', kind: 'state', dop: 4000, when: b('si pide su historial de entradas y salidas', 'if you request your entry and exit history'), src: SRC.historial },
      { what: b('Constancia de pérdida del carnet', 'Lost card record'), by: 'Migración', kind: 'state', dop: 700, when: b('si perdió el carnet', 'if you lost the card'), src: SRC.rt9 },
      { what: b('Duplicado del carnet de residencia', 'Duplicate residency card'), by: 'Migración', kind: 'state', dop: [4900, 15000], when: b('si perdió el carnet; sube en cada duplicado', 'if you lost the card; it rises with each duplicate'), src: SRC.tarifa },
    ],
  },

  ascendencia: {
    checked: '2026-12',
    items: [acta, apostilla],
  },

  'permiso-reentrada': {
    checked: '2026-12',
    items: [
      { what: b('Permiso de reentrada', 'Re-entry permit'), by: 'Migración', kind: 'state', dop: 9800, src: SRC.reentrada },
      { what: b('Extensión del permiso de reentrada', 'Re-entry permit extension'), by: 'Migración', kind: 'state', dop: [11200, 14000], when: b('si necesita más tiempo', 'if you need more time'), src: SRC.reentrada },
    ],
    note: b('Si su residencia venció, la renovación y sus recargos se suman; se los indicamos antes.',
      'If your residency expired, the renewal and its surcharges are added; we tell you beforehand.'),
  },

  'trabajadores-temporeros': {
    checked: '2026-12',
    items: [
      { what: b('Carnet de trabajador temporero', 'Seasonal worker card'), by: 'Migración', kind: 'state', dop: 5000, per: b('por trabajador', 'per worker'), when: b('la primera vez', 'the first time'), src: SRC.temporero },
      { what: b('Renovación del permiso de trabajador temporero', 'Seasonal worker permit renewal'), by: 'Migración', kind: 'state', dop: 2000, per: b('por trabajador', 'per worker'), when: b('al renovar', 'on renewal'), src: SRC.renTemporero },
      { what: b('Recargo por renovación tardía', 'Late renewal surcharge'), by: 'Migración', kind: 'state', dop: 200, per: b('por mes vencido', 'per month overdue'), when: b('si el permiso ya venció', 'if the permit has already expired'), src: SRC.renTemporero },
    ],
    note: b('Migración exige además una póliza de garantía migratoria por trabajador; su precio lo fija la aseguradora.',
      'Migración also requires an immigration guarantee bond per worker; the insurer sets its price.'),
  },

  'cedula-extranjero': {
    checked: '2026-12',
    items: [
      { what: b('Primera cédula de extranjero', 'First foreign resident ID card'), by: 'JCE', kind: 'state', dop: [5000, 10000], when: b('la primera vez (RD$10,000 si es residente por inversión)', 'the first time (RD$10,000 for investor residents)'), src: SRC.cedula },
      { what: b('Renovación de la cédula', 'ID card renewal'), by: 'JCE', kind: 'state', dop: [4000, 11000], when: b('al renovar, según los años de vigencia', 'on renewal, depending on years of validity'), src: SRC.cedula },
      { what: b('Duplicado o cambio de datos', 'Duplicate or change of details'), by: 'JCE', kind: 'state', dop: 4000, when: b('si la perdió o corrige datos', 'if you lost it or correct details'), src: SRC.cedula },
      { what: b('Recargo por cédula vencida', 'Expired ID card surcharge'), by: 'JCE', kind: 'state', dop: 1500, per: b('por mes, hasta 6 meses', 'per month, up to 6 months'), when: b('si ya venció', 'if it has already expired'), src: SRC.cedula },
    ],
  },

  refugio: none('La solicitud de refugio ante la Comisión Nacional para los Refugiados no tiene costo.',
    'Applying for refugee status with the National Commission for Refugees has no cost.'),
  'doble-nacionalidad': none('Es orientación legal: no hay pagos al Estado ni a terceros.',
    'This is legal guidance: there are no payments to the State or third parties.'),
  'cumplimiento-migratorio-empresa': none('Revisamos el estatus de su personal: no hay tasas del Estado ni costos de terceros.',
    'We review your staff’s status: there are no state fees or third-party costs.'),
  'trabajo-remoto-extranjeros': none('Es orientación sobre su estatus; si luego pide una residencia, sus tasas están en ese servicio.',
    'This is guidance on your status; if you then apply for a residency, its fees are on that service.'),
};
