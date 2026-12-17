// Documentos y trámites a distancia: what the State and third parties charge on top of the fee (see README.md here).
// Verified 2026-12 against the official texts: JCE Resolución 9-2025 (jce.gob.do), Ley 140-15 art. 66 (poderjudicial.gob.do)
// and the DGII certificates instructions.
// Removed because their official pages could not be opened to confirm the amount: the MIREX apostille
// (servicios360.mirex.gob.do is not reachable), the PGR legalisation and police certificate (pgr.gob.do blocks
// automated clients), the Migración minor's travel permit (migracion.gob.do blocks them) and the INTRANT licence
// (intrant.gob.do is not reachable). So apostilla, antecedentes, guarda-emigracion-menor and licencia-conducir have
// no entry; where they are one part of a service, the note says they are paid apart.
// Left out on purpose (no sourced amount yet): consular fees abroad, court fees, translators and interpreters
// (no official tariff), MESCYT and exequátur fees, and services whose costs depend on the errand:
// traduccion, interprete, exequatur, titulos-academicos, titulo-extranjero-exequatur, gestion-oficina, retorno,
// fe-de-vida, copias-expedientes, sucesion-internacional, repatriacion-restos, licencia-extranjera,
// rendicion-cuentas-apoderado, firma-desde-exterior, bienes-a-nombre-tercero, emergencia-extranjero,
// verificacion-persona-empresa, no-objecion-estudios, testamento-extranjeros, pension-demandado-exterior,
// traslado-condenados, cementerio-exhumacion, detenidos-exterior.
const b = (es, en) => ({ es, en });
const C = '2026-12';

const SRC = {
  acta: { t: 'JCE: servicios y requisitos del Registro Civil (acta RD$600)', u: 'https://jce.gob.do/Servicios-y-Requisitos-Registro-Civil' },
  jce: { t: 'JCE: Resolución 9-2025 sobre las tasas de sus servicios, modificada por la 14-2025', u: 'https://jce.gob.do/portaltransparencia/Repositorio/Actas-y-resoluciones-del-Pleno?EntryId=31945&Command=Core_Download' },
  jceExt: { t: 'JCE: tasas de las oficinas en el exterior (2025)', u: 'https://jce.gob.do/Portals/0/TasasServiciosOSE2025.pdf' },
  notary: { t: 'Ley 140-15 del Notariado, art. 66: tarifa de honorarios de los notarios', u: 'https://poderjudicial.gob.do/wp-content/uploads/2021/06/LEY_ley_notariado.pdf' },
};

const ABROAD_NOTE = b('Si el documento se va a usar en otro país, la legalización en la Procuraduría (cuando aplica) y la apostilla de MIREX se pagan aparte por documento; le confirmamos su tarifa vigente antes de pagar.',
  'If the document will be used abroad, the Attorney General’s legalisation (when it applies) and the MIREX apostille are paid separately per document; we confirm their current fee before you pay.');
const NOTARY = { what: b('Honorario del notario (mínimo legal)', 'Notary fee (legal minimum)'), by: 'Notario', kind: 'third', dop: 2000, src: SRC.notary };
const ACTA = (when) => ({ what: b('Acta del estado civil', 'Civil registry certificate'), by: 'JCE', kind: 'state', dop: 600, per: b('por acta', 'per certificate'), when, src: SRC.acta });
const NOTARY_MIN = b('RD$2,000 es el mínimo que fija la Ley 140-15 para un acto o una legalización de firmas sin montos.', 'RD$2,000 is the minimum Law 140-15 sets for an act or signature certification with no amounts.');
const both = (a, c) => b(a.es + ' ' + c.es, a.en + ' ' + c.en);
const none = (why) => ({ checked: C, none: true, why });

module.exports = {
  'documento-extranjero': none(b('Le decimos qué necesita su documento; la apostilla y la traducción se cotizan en sus propios servicios.', 'We tell you what your document needs; the apostille and translation are quoted in their own services.')),
  'cedula-pasaporte': none(b('Es orientación: le decimos qué hacer y dónde. Las tasas del pasaporte o de las actas las paga usted en el trámite que decida hacer.', 'It is guidance: we tell you what to do and where. Passport or certificate fees are paid by you in whatever step you decide to take.')),
  relocalizacion: none(b('Es asesoría y planificación. La residencia, el vehículo o la compra de vivienda tienen sus propios servicios, cada uno con sus costos publicados.', 'It is advice and planning. Residency, the vehicle or buying a home have their own services, each with its published costs.')),
  'convenio-seguridad-social': none(b('La solicitud de pensión por convenio ante la seguridad social dominicana no tiene costo.', 'Applying for a pension under a social security agreement with Dominican social security is free.')),
  'cuenta-inactiva': none(b('Las gestiones y reclamos ante el banco o la Superintendencia de Bancos no tienen costo.', 'Requests and claims to the bank or the Superintendency of Banks are free.')),
  'estafa-visas': none(b('Revisar la oferta y presentar la querella ante el Ministerio Público no tienen costo.', 'Reviewing the offer and filing the criminal complaint with the Public Prosecutor are free.')),

  solteria: {
    checked: C,
    items: [
      { what: b('Certificación de no registro de matrimonio', 'Certificate of no marriage record'), by: 'JCE', kind: 'state', dop: 2000, src: SRC.jce },
      ACTA(b('si le piden acta de nacimiento', 'if a birth certificate is required')),
    ],
    note: both(b('El país donde se casa decide qué documentos pide; si en lugar de la anterior pide la «certificación de soltería», la JCE cobra RD$1,500. Le damos la lista exacta antes de empezar.', 'The country where you marry decides which documents it asks for; if it asks for the “certificate of single status” instead, the JCE charges RD$1,500. We give you the exact list before starting.'),
      b('La apostilla de MIREX se paga aparte por documento; le confirmamos su tarifa vigente antes de pagar.', 'The MIREX apostille is paid separately per document; we confirm its current fee before you pay.')),
  },
  notarial: {
    checked: C,
    items: [NOTARY],
    note: both(b('RD$2,000 es el mínimo que fija la Ley 140-15 para legalizar firmas en un documento sin montos; si el acto envuelve montos o es un acto auténtico con valor, el notario cobra según la escala de la ley y se lo decimos antes.',
      'RD$2,000 is the minimum Law 140-15 sets to certify signatures on a document with no amounts; if the act involves amounts or is a full notarial deed with a value, the notary charges under the law’s scale and we tell you first.'), ABROAD_NOTE),
  },
  'pruebas-exterior': {
    checked: C,
    items: [
      { ...NOTARY, when: b('si es una declaración jurada', 'if it is a sworn statement') },
      ACTA(b('si le piden actas del estado civil', 'if civil registry certificates are required')),
    ],
    note: both(NOTARY_MIN, ABROAD_NOTE),
  },
  'misma-persona': {
    checked: C,
    items: [NOTARY],
    note: both(b('Esto es para la declaración de que se trata de la misma persona. Si en cambio hay que corregir el acta, la vía y su costo se lo decimos al revisar su caso.', 'This is for the declaration that both names are the same person. If the certificate must be corrected instead, we tell you the route and its cost once we review your case.'), ABROAD_NOTE),
  },
  'certificado-ley-dominicana': {
    checked: C,
    items: [{ ...NOTARY, when: b('si la autoridad extranjera pide la firma legalizada', 'if the foreign authority wants the signature certified') }],
    note: both(NOTARY_MIN, ABROAD_NOTE),
  },
  'expediente-migratorio-exterior': {
    checked: C,
    items: [ACTA(b('por cada acta que le pidan', 'for each certificate required'))],
    note: both(b('El certificado de no antecedentes penales (Procuraduría) y las traducciones, si el país los pide, se pagan aparte; le confirmamos su costo antes de pagar.', 'The police clearance certificate (Attorney General’s Office) and translations, if the country asks for them, are paid separately; we confirm their cost before you pay.'), ABROAD_NOTE),
  },
  'defuncion-exterior': {
    checked: C,
    items: [
      { what: b('Transcripción del acta de defunción levantada en el extranjero', 'Transcription of a death certificate issued abroad'), by: 'JCE', kind: 'state', dop: 4000, src: SRC.jce },
      ACTA(b('por cada copia del acta transcrita que necesite', 'for each copy of the transcribed certificate you need')),
    ],
    note: b('Si la transcripción se pide en una oficina de la JCE en el exterior, la tasa es de US$30. La apostilla del acta extranjera y su traducción, si no está en español, se hacen en el país donde se emitió y cuestan lo que cobre ese país.',
      'If the transcription is requested at a JCE office abroad, the fee is US$30. The apostille of the foreign certificate and its translation, if it is not in Spanish, are done in the country that issued it and cost what that country charges.'),
  },
  'cambio-nombre-exterior': {
    checked: C,
    items: [
      { what: b('Registro de un cambio de nombre hecho en el extranjero', 'Recording a name change made abroad'), by: 'JCE', kind: 'state', dop: 5000, src: SRC.jce },
      ACTA(b('por cada acta nueva que necesite', 'for each new certificate you need')),
    ],
    note: b('El documento extranjero del cambio de nombre debe venir apostillado y, si no está en español, traducido; eso se paga en el país donde se emitió.',
      'The foreign name-change document must be apostilled and, if not in Spanish, translated; that is paid in the country that issued it.'),
  },
  'matrimonio-por-poder': {
    checked: C,
    items: [
      { what: b('Tasa de la JCE por celebrar el matrimonio', 'JCE fee to perform the marriage'), by: 'JCE', kind: 'state', dop: [7000, 25000],
        per: b('según la nacionalidad y la residencia de los contrayentes y si es dentro o fuera de la oficialía', 'by the spouses’ nationality and residency and whether it is inside or outside the registry office'), src: SRC.jce },
    ],
    note: b('Entre dominicanos en la oficialía son RD$7,000; con un extranjero residente, RD$8,000; con un extranjero no residente, RD$15,000. El poder especial firmado fuera del país lo cobra el consulado o el notario de allí, con su apostilla.',
      'Between Dominicans at the registry office it is RD$7,000; with a resident foreigner, RD$8,000; with a non-resident foreigner, RD$15,000. The special power of attorney signed abroad is charged by the consulate or the local notary there, with its apostille.'),
  },
};
