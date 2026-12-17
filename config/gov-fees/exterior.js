// Documentos y trámites a distancia: what the State and third parties charge on top of the fee (see README.md here).
// Left out on purpose (no sourced amount yet): consular fees abroad (the MIREX tariff could not be read), court fees,
// translators and interpreters (no official tariff), MESCYT and exequátur fees (only unofficial figures), and services
// whose costs depend on the errand: traduccion, interprete, exequatur,
// titulos-academicos, titulo-extranjero-exequatur, gestion-oficina, defuncion-exterior, retorno, fe-de-vida,
// copias-expedientes, sucesion-internacional, repatriacion-restos, licencia-extranjera, rendicion-cuentas-apoderado,
// firma-desde-exterior, bienes-a-nombre-tercero, emergencia-extranjero, matrimonio-por-poder,
// verificacion-persona-empresa, cambio-nombre-exterior, no-objecion-estudios, testamento-extranjeros,
// pension-demandado-exterior, traslado-condenados, cementerio-exhumacion, detenidos-exterior.
const b = (es, en) => ({ es, en });
const C = '2026-12';

const SRC = {
  apostille: { t: 'HCCH: autoridad competente de la República Dominicana (MIREX), tasa de apostilla', u: 'https://www.hcch.net/es/states/authorities/details3/?aid=810' },
  pgr: { t: 'elDinero: tarifa oficial del permiso de salida de menor, legalización de la PGR (RD$700)', u: 'https://eldinero.com.do/375507/migracion-inicia-servicio-regular-del-permiso-de-salida-de-menor-100-digital/' },
  pgrCert: { t: 'Diario Libre: la PGR sube a RD$800 el certificado de no antecedentes penales (portal de la PGR)', u: 'https://diariolibre.com/actualidad/nacional/2026/01/30/aumenta-el-costo-del-certificado-de-no-antecedentes-penales/3420402' },
  acta: { t: 'JCE: servicios y requisitos del Registro Civil (Resolución 9-2025)', u: 'https://jce.gob.do/Servicios-y-Requisitos-Registro-Civil' },
  noMatrimonio: { t: 'Hoy: nuevas tasas de la JCE, Resolución 9-2025', u: 'https://hoy.com.do/economia/jce-estos-son-los-nuevos-precios-de-algunos-servicios_1050282.html' },
  notary: { t: 'Ley 140-15 del Notariado, art. 66: legalización de firmas', u: 'https://poderjudicial.gob.do/wp-content/uploads/2021/06/LEY_ley_notariado.pdf' },
  menor: { t: 'elDinero: Migración inicia el permiso de salida de menor 100 % digital (tarifa oficial)', u: 'https://eldinero.com.do/375507/migracion-inicia-servicio-regular-del-permiso-de-salida-de-menor-100-digital/' },
  intrant: { t: 'CDN: INTRANT, costos de la licencia por primera vez y renovación (comunicado de marzo de 2026)', u: 'https://cdn.com.do/nacionales/cuanto-cuesta-obtener-la-licencia-por-primera-vez-y-renovarla/' },
  dgiiCert: { t: 'DGII: instructivo de certificaciones por la Oficina Virtual', u: 'https://dgii.gov.do/publicacionesOficiales/bibliotecaVirtual/contribuyentes/oficinaVirtual/Documents/Instructivo%20solicitud%20de%20certificaciones%20a%20trav%C3%A9s%20de%20la%20OFV.pdf' },
};

const PER_DOC = b('por documento', 'per document');
const ABROAD = b('si el documento se va a usar en otro país', 'if the document will be used in another country');
const APOSTILLE = (when) => ({ what: b('Apostilla', 'Apostille'), by: 'MIREX', kind: 'state', dop: 620, per: PER_DOC, ...(when ? { when } : {}), src: SRC.apostille });
const PGR_LEG = (when) => ({ what: b('Legalización previa en la Procuraduría', 'Prior certification at the Attorney General’s Office'), by: 'Procuraduría General', kind: 'state', dop: 700, per: PER_DOC, when, src: SRC.pgr });
const NOTARY = { what: b('Legalización de firma por notario (mínimo legal)', 'Notary signature certification (legal minimum)'), by: 'Notario', kind: 'third', dop: 2000, src: SRC.notary };
const ACTA = (when) => ({ what: b('Acta del estado civil', 'Civil registry certificate'), by: 'JCE', kind: 'state', dop: 600, per: b('por acta', 'per certificate'), when, src: SRC.acta });
const VIP = b('MIREX ofrece también un servicio prioritario (VIP) de RD$1,120 por documento en lugar de RD$620.', 'MIREX also offers a priority (VIP) service at RD$1,120 per document instead of RD$620.');
const NOTARY_NOTE = b('RD$2,000 es el honorario mínimo que fija la Ley 140-15 para legalizar firmas en un documento sin valores.', 'RD$2,000 is the minimum fee Law 140-15 sets to certify signatures on a document with no amounts.');
const none = (why) => ({ checked: C, none: true, why });

module.exports = {
  'documento-extranjero': none(b('Le decimos qué necesita su documento; la apostilla y la traducción se cotizan en sus propios servicios.', 'We tell you what your document needs; the apostille and translation are quoted in their own services.')),
  'cedula-pasaporte': none(b('Es orientación: le decimos qué hacer y dónde. Las tasas del pasaporte o de las actas las paga usted en el trámite que decida hacer.', 'It is guidance: we tell you what to do and where. Passport or certificate fees are paid by you in whatever step you decide to take.')),
  relocalizacion: none(b('Es asesoría y planificación. La residencia, el vehículo o la compra de vivienda tienen sus propios servicios, cada uno con sus costos publicados.', 'It is advice and planning. Residency, the vehicle or buying a home have their own services, each with its published costs.')),
  'convenio-seguridad-social': none(b('La solicitud de pensión por convenio ante la seguridad social dominicana no tiene costo.', 'Applying for a pension under a social security agreement with Dominican social security is free.')),
  'cuenta-inactiva': none(b('Las gestiones y reclamos ante el banco o la Superintendencia de Bancos no tienen costo.', 'Requests and claims to the bank or the Superintendency of Banks are free.')),
  'estafa-visas': none(b('Revisar la oferta y presentar la querella ante el Ministerio Público no tienen costo.', 'Reviewing the offer and filing the criminal complaint with the Public Prosecutor are free.')),

  apostilla: {
    checked: C,
    items: [
      APOSTILLE(),
      PGR_LEG(b('si es una sentencia, un acto notarial o un poder', 'if it is a judgment, a notarial act or a power of attorney')),
      ACTA(b('si hace falta sacar un acta nueva', 'if a new certificate must be issued')),
    ],
    note: VIP,
  },
  antecedentes: {
    checked: C,
    items: [
      { what: b('Certificado de no antecedentes penales', 'Police clearance certificate'), by: 'Procuraduría General', kind: 'state', dop: 800, src: SRC.pgrCert },
      APOSTILLE(ABROAD),
    ],
  },
  solteria: {
    checked: C,
    items: [
      { what: b('Certificación de no registro de matrimonio', 'Certificate of no marriage record'), by: 'JCE', kind: 'state', dop: 2000, src: SRC.noMatrimonio },
      ACTA(b('si le piden acta de nacimiento', 'if a birth certificate is required')),
      APOSTILLE(),
    ],
    note: b('El país donde se casa decide qué documentos pide; le decimos la lista exacta antes de empezar.', 'The country where you marry decides which documents it asks for; we give you the exact list before starting.'),
  },
  notarial: {
    checked: C,
    items: [NOTARY, PGR_LEG(ABROAD), APOSTILLE(ABROAD)],
    note: b('RD$2,000 es el honorario mínimo que fija la Ley 140-15 para legalizar firmas en un documento sin valores; si el acto envuelve montos o es un acto auténtico, el notario cobra según la escala de la ley y se lo decimos antes.',
      'RD$2,000 is the minimum fee Law 140-15 sets to certify signatures on a document with no amounts; if the act involves amounts or is a full notarial deed, the notary charges under the law’s scale and we tell you first.'),
  },
  'pruebas-exterior': {
    checked: C,
    items: [
      { ...NOTARY, when: b('si es una declaración jurada', 'if it is a sworn statement') },
      ACTA(b('si le piden actas del estado civil', 'if civil registry certificates are required')),
      PGR_LEG(b('si es un acto notarial o una sentencia', 'if it is a notarial act or a judgment')),
      APOSTILLE(),
    ],
    note: NOTARY_NOTE,
  },
  'misma-persona': {
    checked: C,
    items: [NOTARY, PGR_LEG(ABROAD), APOSTILLE(ABROAD)],
    note: b('Esto es para la declaración de que se trata de la misma persona. Si en cambio hay que corregir el acta, la vía y su costo se lo decimos al revisar su caso.', 'This is for the declaration that both names are the same person. If the certificate must be corrected instead, we tell you the route and its cost once we review your case.'),
  },
  'certificado-ley-dominicana': {
    checked: C,
    items: [
      { ...NOTARY, when: b('si la autoridad extranjera pide la firma legalizada', 'if the foreign authority wants the signature certified') },
      PGR_LEG(b('si la autoridad extranjera pide apostilla', 'if the foreign authority wants an apostille')),
      APOSTILLE(b('si la autoridad extranjera pide apostilla', 'if the foreign authority wants an apostille')),
    ],
    note: NOTARY_NOTE,
  },
  'expediente-migratorio-exterior': {
    checked: C,
    items: [
      ACTA(b('por cada acta que le pidan', 'for each certificate required')),
      { what: b('Certificado de no antecedentes penales', 'Police clearance certificate'), by: 'Procuraduría General', kind: 'state', dop: 800, when: b('si se lo piden', 'if required'), src: SRC.pgrCert },
      APOSTILLE(),
    ],
    note: b('Las traducciones, si el país las pide, las cotiza el traductor según el número de páginas.', 'Translations, if the country requires them, are quoted by the translator by number of pages.'),
  },
  'guarda-emigracion-menor': {
    checked: C,
    items: [
      { what: b('Permiso de salida del menor', 'Minor’s travel permit'), by: 'Migración', kind: 'state', dop: 2000, src: SRC.menor },
      { what: b('Poder notarial electrónico del permiso', 'Electronic notarial power for the permit'), by: 'Notario', kind: 'third', dop: 3000, src: SRC.menor },
      { what: b('Legalización del acto notarial', 'Certification of the notarial act'), by: 'Procuraduría General', kind: 'state', dop: 700, src: SRC.menor },
      { what: b('Certificación de filiación', 'Parentage certificate'), by: 'JCE', kind: 'state', dop: 600, src: SRC.menor },
    ],
    note: b('Estos son los costos del permiso digital de salida del menor (RD$6,300 en total). Si hace falta una decisión judicial de guarda, sus costos de notificación se los decimos al revisar su caso.',
      'These are the costs of the digital minor’s travel permit (RD$6,300 in total). If a court custody decision is needed, we tell you its service costs once we review your case.'),
  },
  'licencia-conducir': {
    checked: C,
    items: [
      { what: b('Renovación de la licencia (categoría 01)', 'Licence renewal (category 01)'), by: 'INTRANT', kind: 'state', dop: 1900, when: b('si renueva la licencia', 'if you renew the licence'), src: SRC.intrant },
      { what: b('Certificación de vehículo de la DGII', 'DGII vehicle certificate'), by: 'DGII', kind: 'state', dop: 300, per: b('por certificación', 'per certificate'), when: b('si necesita un documento del vehículo', 'if you need a vehicle document'), src: SRC.dgiiCert },
    ],
    note: b('Para que lo hagamos por usted hace falta un poder; si lo firma fuera del país, el consulado o el notario de allí cobra su propia tarifa.', 'For us to do it for you we need a power of attorney; if you sign it abroad, the consulate or local notary charges its own fee.'),
  },
};
