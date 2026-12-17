// Immigration: what the State and third parties charge on top of the firm's fee (see README.md here).
// Only amounts confirmed on an official page are here (verified 2026-12): the JCE and the Ministerio de Interior
// y Policía. The Dirección General de Migración's pages and Resolución DGM-006-2023 could not be opened
// (migracion.gob.do blocks automated access), so residencies, permits and other DGM fees are left out until
// they are checked there; those services keep the general note. Services added 2026-12 that depend on the
// DGM show only the JCE fees and say in their note that the Migración fees are paid apart.
// Left out (their main fees are the DGM's or a consulate's and could not be confirmed): residencia-temporal,
// permiso-trabajo, recurso-migratorio, visa-negocios, deportacion, certificacion-migratoria,
// cambio-categoria-migratoria, permiso-reentrada, trabajadores-temporeros, residencia-religiosos-voluntarios,
// visa-turista-invitacion, venezolanos-normalizacion, renuncia-recuperacion-nacionalidad, detencion-migratoria.
const b = (es, en) => ({ es, en });

const SRC = {
  cedula: { t: 'JCE, Cédulas para extranjeros residentes (tasas)', u: 'https://jce.gob.do/cedulas-extranjeros' },
  jce: { t: 'JCE, Servicios y requisitos del Registro Civil', u: 'https://jce.gob.do/Servicios-y-Requisitos-Registro-Civil' },
  mip: { t: 'Ministerio de Interior y Policía, Naturalización ordinaria', u: 'https://mip.gob.do/servicios/naturalizacion-ordinaria/' },
  res: { t: 'JCE, Resolución 9-2025 sobre las tasas de sus servicios, modificada por la 14-2025', u: 'https://jce.gob.do/portaltransparencia/Repositorio/Actas-y-resoluciones-del-Pleno?EntryId=31945&Command=Core_Download' },
};

const acta = { what: b('Acta del estado civil', 'Civil registry certificate'), by: 'JCE', kind: 'state', dop: 600, per: b('por acta', 'per certificate'), src: SRC.jce };

const join = (...xs) => ({ es: xs.map((x) => x.es).join(' '), en: xs.map((x) => x.en).join(' ') });
const none = (es, en) => ({ checked: '2026-12', none: true, why: b(es, en) });

const DGM = b('Las tasas de la Dirección General de Migración (y del consulado, si hay visa) se pagan aparte; se las confirmamos antes de pagar.',
  'The Dirección General de Migración fees (and the consulate’s, if there is a visa) are paid separately; we confirm them before you pay.');
const firstCedula = (dop, when) => ({ what: b('Primera cédula de extranjero', 'First foreign resident ID card'), by: 'JCE', kind: 'state', dop, when, src: SRC.cedula });
const ABROAD = b('La apostilla de MIREX y las traducciones se pagan aparte; le confirmamos su tarifa antes de pagar.', 'The MIREX apostille and translations are paid separately; we confirm their fee before you pay.');

module.exports = {
  nacionalidad: {
    checked: '2026-12',
    items: [
      { what: b('Naturalización: revisión, solicitud, examen y juramentación', 'Naturalization: review, application, exam and oath'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 29200, per: b('por persona', 'per person'), src: SRC.mip },
    ],
    note: b('Es la misma tasa para la naturalización ordinaria, por matrimonio y privilegiada, y se paga una sola vez, al iniciar. La nueva cédula y el pasaporte dominicano tienen sus propias tasas.',
      'The fee is the same for ordinary, marriage-based and privileged naturalization, and it is paid once, at the start. The new ID card and the Dominican passport have their own fees.'),
  },

  'nacionalidad-descendencia': {
    checked: '2026-12',
    items: [
      { what: b('Transcripción del acta de nacimiento extranjera', 'Transcription of the foreign birth certificate'), by: 'JCE', kind: 'state', dop: 4000, per: b('por persona', 'per person'), src: SRC.jce },
      acta,
    ],
    note: b('La JCE ofrece además un trámite VIP por RD$2,000 adicionales. El acta extranjera se apostilla y traduce en el país donde se emitió, con costos de ese país. El pasaporte dominicano tiene su propia tasa.',
      'The JCE also offers a VIP service for RD$2,000 more. The foreign certificate is apostilled and translated in the country that issued it, at that country’s cost. The Dominican passport has its own fee.'),
  },

  'matrimonio-extranjero': {
    checked: '2026-12',
    items: [
      { what: b('Celebración del matrimonio con extranjero', 'Marriage ceremony with a foreigner'), by: 'JCE', kind: 'state', dop: [8000, 25000], src: SRC.jce },
      acta,
    ],
    note: b('La tasa depende del lugar y de si el extranjero es residente legal: RD$8,000 en la oficialía con un extranjero residente, hasta RD$25,000 entre dos extranjeros no residentes. Los documentos extranjeros se apostillan y traducen en su país. Si se casaron en el exterior, la transcripción en la JCE tiene su propia tasa.',
      'The fee depends on the place and on whether the foreigner is a legal resident: RD$8,000 at the registry office with a resident foreigner, up to RD$25,000 between two non-resident foreigners. Foreign documents are apostilled and translated in their country. If you married abroad, the JCE transcription has its own fee.'),
  },

  'cedula-extranjero': {
    checked: '2026-12',
    items: [
      { what: b('Primera cédula de extranjero', 'First foreign resident ID card'), by: 'JCE', kind: 'state', dop: [5000, 10000], when: b('la primera vez (RD$10,000 si es residente por inversión)', 'the first time (RD$10,000 for investor residents)'), src: SRC.cedula },
      { what: b('Renovación de la cédula', 'ID card renewal'), by: 'JCE', kind: 'state', dop: [4000, 15000], when: b('al renovar, según los años de vigencia y si es residente por inversión', 'on renewal, depending on years of validity and on whether you are an investor resident'), src: SRC.cedula },
      { what: b('Duplicado o cambio de datos', 'Duplicate or change of details'), by: 'JCE', kind: 'state', dop: 4000, when: b('si la perdió o corrige datos', 'if you lost it or correct details'), src: SRC.cedula },
      { what: b('Recargo por cédula vencida', 'Expired ID card surcharge'), by: 'JCE', kind: 'state', dop: 1500, per: b('por mes, hasta 6 meses', 'per month, up to 6 months'), when: b('si ya venció', 'if it has already expired'), src: SRC.cedula },
    ],
  },

  'doble-nacionalidad': none('Es orientación legal: no hay pagos al Estado ni a terceros.',
    'This is legal guidance: there are no payments to the State or third parties.'),
  'cumplimiento-migratorio-empresa': none('Revisamos el estatus de su personal: no hay tasas del Estado ni costos de terceros.',
    'We review your staff’s status: there are no state fees or third-party costs.'),
  'trabajo-remoto-extranjeros': none('Es orientación sobre su estatus; si luego pide una residencia, sus tasas se pagan en ese trámite.',
    'This is guidance on your status; if you then apply for a residency, its fees are paid in that process.'),

  'residencia-inversion': { checked: '2026-12', items: [firstCedula([5000, 10000], b('al recibir la residencia (RD$10,000 si es residente por inversión)', 'once residency is granted (RD$10,000 for investor residents)'))],
    note: DGM },
  'residencia-renovacion': { checked: '2026-12', items: [
    { what: b('Renovación de la cédula de extranjero', 'Foreign resident ID card renewal'), by: 'JCE', kind: 'state', dop: [4000, 15000], per: b('según los años de vigencia y si es residente por inversión', 'by years of validity and whether you are an investor resident'), src: SRC.cedula },
    { what: b('Recargo por cédula vencida', 'Expired ID card surcharge'), by: 'JCE', kind: 'state', dop: 1500, per: b('por mes, hasta 6 meses', 'per month, up to 6 months'), when: b('si ya venció', 'if it has already expired'), src: SRC.cedula },
  ], note: DGM },
  reunificacion: { checked: '2026-12', items: [firstCedula(5000, b('por cada familiar que recibe la residencia permanente', 'for each family member granted permanent residency')), { ...acta, when: b('para probar el parentesco con actas dominicanas', 'to prove the relationship with Dominican certificates') }],
    note: join(DGM, b('Las actas extranjeras se apostillan y traducen en su país, con costos de allá.', 'Foreign certificates are apostilled and translated in their country, at its cost.')) },
  ascendencia: { checked: '2026-12', items: [acta,
    { what: b('Certificación de genealogía', 'Genealogy certificate'), by: 'JCE', kind: 'state', dop: 2000, when: b('si se necesita certificar la línea familiar', 'if the family line must be certified'), src: SRC.res }],
    note: ABROAD },
  'acta-cedula-suspendida': { checked: '2026-12', items: [acta,
    { what: b('Inscripción de la sentencia de nulidad o rectificación del acta', 'Recording a judgment annulling or correcting the certificate'), by: 'JCE', kind: 'state', dop: [3000, 3500], when: b('si el caso termina en sentencia y la persona es mayor de edad (para menores es gratis)', 'if the case ends in a judgment and the person is an adult (free for minors)'), src: SRC.res }],
    note: b('Si hay que ir al tribunal, los costos del proceso dependen del caso y se los indicamos antes de pagarlos.', 'If the case goes to court, the costs of the process depend on the case and we tell you before you pay them.') },
  'nacimiento-hijo-extranjeros': { checked: '2026-12', items: [
    { what: b('Declaración del nacimiento', 'Birth registration'), by: 'JCE', kind: 'state', dop: 0, src: SRC.res }, acta],
    note: join(ABROAD, b('Si el niño necesita un estatus migratorio propio, las tasas de Migración se pagan aparte.', 'If the child needs their own immigration status, the Migración fees are paid separately.')) },
  'deportados-reinsercion': { checked: '2026-12', items: [
    { what: b('Renovación de la cédula', 'ID card renewal'), by: 'JCE', kind: 'state', dop: 0, src: SRC.res },
    { what: b('Tercera cédula (duplicado)', 'Third ID card (duplicate)'), by: 'JCE', kind: 'state', dop: 1000, when: b('si ya pidió dos', 'if you have already had two'), src: SRC.res },
    { ...acta, when: b('si necesita su acta de nacimiento', 'if you need your birth certificate') }],
    note: b('El certificado de no antecedentes penales lo expide la Procuraduría con su propia tasa, que le confirmamos antes de pagar.', 'The police clearance certificate is issued by the Attorney General’s Office with its own fee, which we confirm before you pay.') },
  'visas-otros-paises': { checked: '2026-12', items: [{ ...acta, when: b('por cada acta que pida el consulado', 'for each certificate the consulate asks for') }],
    note: join(b('La tasa de la visa la fija y la cobra el consulado del país de destino.', 'The visa fee is set and charged by the destination country’s consulate.'), ABROAD) },
};
