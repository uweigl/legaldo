// Family law: what the State and third parties charge on top of the firm's fee (see README.md here).
// Only amounts confirmed on an official page are here (verified 2026-12): the JCE civil registry page and its
// Resolución 9-2025 on fees (modified by 14-2025), the notary tariff in article 66 of Law 140-15, and the
// Registro Inmobiliario sheets already used in inmobiliario.js. Court filing costs, alguacil (bailiff),
// newspaper notices, DNA tests, the PGR legalisation, the MIREX apostille and the Migración exit permit for minors
// could not be confirmed on an official page, so they are named in each note but not priced.
// Left out (no sourced state or third-party fee to show): discapacidad, adolescente-penal, defensa-violencia,
// convalidacion-estudios, alimentos-embarazo, rendicion-tutor, salud-mental, expediente-clinico.
const b = (es, en) => ({ es, en });
const checked = '2026-12';
const RI = 'https://ri.gob.do/wp-content/uploads/Tramites/DNRT/';

const SRC = {
  jce: { t: 'JCE, Servicios y requisitos del Registro Civil', u: 'https://jce.gob.do/Servicios-y-Requisitos-Registro-Civil' },
  res: { t: 'JCE, Resolución 9-2025 sobre las tasas de sus servicios, modificada por la 14-2025', u: 'https://jce.gob.do/portaltransparencia/Repositorio/Actas-y-resoluciones-del-Pleno?EntryId=31945&Command=Core_Download' },
  notary: { t: 'Ley 140-15 del Notariado, art. 66 (texto publicado por la DGII)', u: 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/Otras%20Leyes%20de%20Inter%C3%A9s/140-15.pdf' },
  partition: { t: 'Registro Inmobiliario, ficha «Partición civil»', u: RI + 'PARTICION_CIVIL.pdf' },
  cert: { t: 'Registro Inmobiliario, ficha «Certificación del estado jurídico del inmueble»', u: RI + 'CERTIFICACION_DEL_ESTADO_JURIDICO_DEL_INMUEBLE.pdf' },
  caveat: { t: 'Registro Inmobiliario, ficha «Anotación preventiva y su renovación»', u: RI + 'ANOTACION_PREVENTIVA_Y_O_RENOVACION_DE_ANOTACION_PREVENTIVA.pdf' },
};

const PER_ACTA = b('por acta', 'per certificate');
const acta = { what: b('Acta del estado civil', 'Civil registry certificate'), by: 'JCE', kind: 'state', dop: 600, per: PER_ACTA, src: SRC.jce };
const actaOf = (es, en, when) => ({ ...acta, what: b(es, en), ...(when ? { when } : {}) });
const birth = actaOf('Acta de nacimiento', 'Birth certificate');
const childBirth = actaOf('Acta de nacimiento del menor', 'Child’s birth certificate');
const marriage = actaOf('Acta de matrimonio', 'Marriage certificate');
const death = actaOf('Acta de defunción', 'Death certificate');
const divorceActa = actaOf('Acta de divorcio', 'Divorce certificate');
const jce = (es, en, dop, extra = {}) => ({ what: b(es, en), by: 'JCE', kind: 'state', dop, src: SRC.res, ...extra });
const ADULT = b('si la persona es mayor de edad (para menores es gratis)', 'if the person is an adult (free for minors)');
const pronounce = jce('Registro y pronunciamiento del divorcio en la Oficialía', 'Recording and pronouncing the divorce at the registry office', 3000);
const notary = (es, en, dop, extra = {}) => ({ what: b(es, en), by: 'Notario', kind: 'third', dop, src: SRC.notary, ...extra });
const MIN = b('como mínimo (tarifa legal)', 'minimum (legal tariff)');
const notaryAct = (when) => notary('Honorarios del notario por el acto', 'Notary’s fee for the deed', 2000, { per: MIN, ...(when ? { when } : {}) });
const signatures = (when) => notary('Legalización de firmas del notario', 'Notary’s certification of signatures', 2000, { per: MIN, ...(when ? { when } : {}) });
const conventions = (when) => notary('Honorarios del notario por el acto de convenciones del divorcio', 'Notary’s fee for the divorce settlement deed', 10000, when ? { when } : {});
const inventory = { what: b('Inventario notarial de los bienes de los esposos', 'Notarial inventory of the spouses’ assets'), by: 'Notario', kind: 'third', pct: 1,
  of: b('el valor de los bienes inventariados', 'the value of the assets inventoried'), when: b('si hay bienes que inventariar', 'if there are assets to inventory'), src: SRC.notary };
const IF_PROPERTY = b('si hay inmuebles', 'if there is real estate');
const certBase = { what: b('Certificación del estado jurídico del inmueble', 'Certificate of the property’s legal status'), by: 'Registro de Títulos', kind: 'state', dop: 1000, per: b('por inmueble', 'per property'), src: SRC.cert };
const propertyCert = { ...certBase, when: IF_PROPERTY };
const caveat = (when) => [
  { what: b('Anotación preventiva en el Registro', 'Caveat at the Registry'), by: 'Registro de Títulos', kind: 'state', dop: 1000, per: b('por inmueble', 'per property'), when, src: SRC.caveat },
  { what: b('Cargo de la Ley 3-2019 (Colegio de Abogados)', 'Law 3-2019 charge (Bar Association)'), by: 'DGII', kind: 'state', dop: 50, when, src: SRC.caveat },
];
const partitionTitle = { what: b('Cargo de la Ley 33-91 por el nuevo título', 'Law 33-91 charge for the new title'), by: 'Registro de Títulos', kind: 'state', dop: 20, per: b('por cada certificado de título', 'per title certificate'), when: IF_PROPERTY, src: SRC.partition };

const join = (...xs) => ({ es: xs.map((x) => x.es).join(' '), en: xs.map((x) => x.en).join(' ') });
const COURT = b('Si hay que ir al tribunal, los costos del proceso (registro de actos y sentencias, alguacil, publicaciones) dependen del caso y se los indicamos antes de pagarlos.',
  'If the case goes to court, the costs of the process (registering deeds and judgments, the bailiff, notices) depend on the case and we tell you before you pay them.');
const KIDS_COURT = b('Si el caso va al tribunal de niños, niñas y adolescentes, los costos del proceso (alguacil, registro de actos) dependen del caso y se los indicamos antes de pagarlos.',
  'If the case goes to the children’s court, the costs of the process (bailiff, registering deeds) depend on the case and we tell you before you pay them.');
const SCALE = b('Si el acto fija montos, el notario cobra según la escala del artículo 66 de la Ley 140-15, por el valor envuelto.',
  'If the deed sets amounts, the notary charges by the scale in article 66 of Law 140-15, according to the value involved.');
const ABROAD = b('Si un documento se usará fuera del país, la legalización en la Procuraduría y la apostilla de MIREX se pagan aparte; le confirmamos su tarifa antes de pagar.',
  'If a document will be used abroad, the Attorney General’s legalisation and the MIREX apostille are paid separately; we confirm their fee before you pay.');
const none = (es, en) => ({ checked, none: true, why: b(es, en) });
const kids = (note) => ({ checked, items: [childBirth], note: note || KIDS_COURT });

module.exports = {
  'actas-civil': {
    checked: '2026-12',
    items: [acta],
    note: b('Si el error solo se corrige con una sentencia, hay además costos del tribunal que dependen del caso.',
      'If the error can only be corrected by a court judgment, there are also court costs that depend on the case.'),
  },

  'declaracion-tardia': {
    checked: '2026-12',
    items: [acta],
    note: b('La declaración fuera de plazo se ratifica con una sentencia del tribunal, con costos que dependen del caso.',
      'A late registration is ratified by a court judgment, with costs that depend on the case.'),
  },

  'matrimonio-civil': {
    checked: '2026-12',
    items: [
      { what: b('Celebración del matrimonio', 'Marriage ceremony'), by: 'JCE', kind: 'state', dop: [7000, 25000], src: SRC.jce },
      acta,
    ],
    note: b('La tasa depende de dónde se casan y de la nacionalidad: RD$7,000 entre dominicanos en la oficialía y RD$15,000 fuera de ella; hasta RD$25,000 entre dos extranjeros no residentes.',
      'The fee depends on where you marry and on nationality: RD$7,000 between Dominicans at the registry office and RD$15,000 outside it; up to RD$25,000 between two non-resident foreigners.'),
  },

  'dependientes-seguro': {
    checked: '2026-12',
    items: [{ ...acta, when: b('si necesita actas para probar el parentesco', 'if you need certificates to prove the relationship') }],
    note: b('Los reclamos ante la ARS, la AFP, la TSS y la DIDA no tienen costo.',
      'Claims to the ARS, the AFP, the TSS and DIDA have no cost.'),
  },

  violencia: none('Presentar la denuncia y pedir órdenes de protección ante el Ministerio Público no tiene costo.',
    'Filing the complaint and requesting protection orders from the Public Prosecutor has no cost.'),
  'agresion-sexual': none('La denuncia, las medidas de protección y la representación de la víctima no tienen tasas del Estado.',
    'The complaint, protection measures and representing the victim have no state fees.'),
  'proteccion-menores': none('Las denuncias ante CONANI, la fiscalía y el tribunal de niños no tienen costo.',
    'Complaints to CONANI, the prosecutor and the children’s court have no cost.'),
  'acoso-escolar': none('El reclamo al centro y al Ministerio de Educación no tiene costo.',
    'The complaint to the school and the Ministry of Education has no cost.'),
  gestacion: none('Es orientación legal: no hay pagos al Estado ni a terceros.',
    'This is legal guidance: there are no payments to the State or third parties.'),
  'residencia-mayores': none('Revisamos el contrato y hacemos los reclamos: no hay tasas del Estado ni costos de terceros.',
    'We review the contract and make the claims: there are no state fees or third-party costs.'),

  // Divorce and the couple
  divorcio: { checked, items: [conventions(), inventory, pronounce, divorceActa],
    note: join(b('Los honorarios del notario por el acto de convenciones los fija el artículo 66 de la Ley 140-15 y no se puede pactar menos.', 'The notary’s fee for the settlement deed is set by article 66 of Law 140-15 and a lower fee cannot be agreed.'),
      b('El registro de la sentencia y el alguacil se pagan aparte, según el caso; se los indicamos antes de pagarlos.', 'Registering the judgment and the bailiff are paid separately, depending on the case; we tell you before you pay them.')) },
  'divorcio-contencioso': { checked, items: [marriage, pronounce, divorceActa], note: COURT },
  'divorcio-conyuge-ausente': { checked, items: [marriage, pronounce, divorceActa],
    note: join(b('Cuando no se sabe dónde vive el cónyuge, la ley pide notificarle por alguacil y, a veces, por publicación en un periódico; su costo depende del caso.', 'When the spouse’s whereabouts are unknown, the law requires service by a bailiff and sometimes a newspaper notice; their cost depends on the case.'), COURT) },
  'divorcio-no-registrado': { checked, items: [
    actaOf('Acta de matrimonio actualizada', 'Updated marriage certificate'),
    { ...pronounce, when: b('si la sentencia nunca se pronunció', 'if the judgment was never pronounced') },
    jce('Autorización de la JCE para asentar el divorcio', 'JCE authorization to record the divorce', 3000, { when: b('si la Oficialía la pide (por ejemplo, fuera de plazo)', 'if the registry office requires it (for example, when late)') }),
  ], note: b('Si la sentencia nunca se notificó o venció, hay que volver al tribunal, con costos que dependen del caso.', 'If the judgment was never served or has lapsed, the case must go back to court, with costs that depend on the case.') },
  'divorcio-extranjeros': { checked, items: [conventions(b('si es por mutuo consentimiento', 'if it is by mutual consent')), pronounce, divorceActa],
    note: join(b('Las actas extranjeras deben venir apostilladas y traducidas, con costos del país donde se emitieron.', 'Foreign certificates must be apostilled and translated, at the cost of the country that issued them.'), COURT, ABROAD) },
  'medidas-provisionales-divorcio': { checked, items: [marriage, { ...childBirth, when: b('si hay hijos menores', 'if there are minor children') }], note: COURT },
  'nulidad-matrimonio': { checked, items: [marriage], note: COURT },
  'regimen-matrimonial': { checked, items: [notary('Honorarios del notario por el contrato de matrimonio', 'Notary’s fee for the marriage contract', 20000, { per: MIN })],
    note: b('El contrato de separación de bienes debe registrarse y notificarse antes de la boda; el registro y el alguacil se pagan aparte. Si el régimen se cambia después de casados, le indicamos sus costos antes de empezar.',
      'The separation-of-property contract must be registered and served before the wedding; registration and the bailiff are paid separately. If the regime is changed after marrying, we tell you its costs before starting.') },
  'acuerdo-separacion': { checked, items: [notaryAct()], note: SCALE },
  'union-libre': { checked, items: [notaryAct()], note: SCALE },
  'particion-divorcio': { checked, items: [propertyCert, partitionTitle],
    note: join(b('Si la partición se firma ante notario, sus honorarios siguen la escala del artículo 66 de la Ley 140-15 según el valor de los bienes.', 'If the partition is signed before a notary, the fee follows the scale in article 66 of Law 140-15 by the value of the assets.'), COURT) },
  'bienes-union-libre': { checked, items: [propertyCert, partitionTitle],
    note: join(b('Si el reparto se firma ante notario, sus honorarios siguen la escala del artículo 66 de la Ley 140-15 según el valor de los bienes.', 'If the division is signed before a notary, the fee follows the scale in article 66 of Law 140-15 by the value of the assets.'), COURT) },
  'proteccion-bienes-conyuge': { checked, items: [propertyCert, ...caveat(b('si se inscribe una anotación sobre un inmueble', 'if a caveat is registered on a property'))], note: COURT },
  'vivienda-familiar': { checked, items: [certBase, ...caveat(b('si se inscribe una anotación sobre la vivienda', 'if a caveat is registered on the home'))], note: COURT },
  'conviviente-sobreviviente': { checked, items: [death, notaryAct(b('si la unión se prueba con un acto de notoriedad', 'if the union is proved with an affidavit of notoriety'))],
    note: join(b('Si además se hace la sucesión, se pagan sus impuestos y costos, que están en ese servicio.', 'If the estate is also settled, its taxes and costs apply, as shown in that service.'), COURT) },
  'parejas-mismo-sexo': { checked, items: [
    notary('Honorarios del notario por el testamento', 'Notary’s fee for the will', 15000, { per: b('como mínimo, en la notaría (RD$20,000 fuera de ella)', 'minimum, at the notary’s office (RD$20,000 elsewhere)'), when: b('si hace testamento', 'if you make a will') }),
    signatures(b('por cada poder o acuerdo firmado', 'for each power of attorney or agreement signed')),
  ], note: SCALE },
  'matrimonio-religioso': { checked, items: [
    jce('Transcripción del matrimonio religioso o canónico', 'Transcription of the religious or canonical marriage', 1000),
    jce('Certificación de no registro de matrimonio', 'Certificate of no marriage record', 2000, { when: b('si el matrimonio es antiguo y nunca se inscribió', 'if the marriage is old and was never recorded') }),
    notaryAct(b('si la JCE pide la declaración jurada de los esposos', 'if the JCE asks for the spouses’ sworn statement')),
    marriage,
  ], note: b('La declaración jurada se legaliza en la Procuraduría, con su propia tasa, que le confirmamos antes de pagar.', 'The sworn statement is legalised at the Attorney General’s Office, with its own fee, which we confirm before you pay.') },
  'mediacion-familiar': none('La mediación la conduce un mediador de LeoDO: no hay tasas del Estado. Si luego el acuerdo se homologa en el tribunal, sus costos están en ese servicio.',
    'The mediation is run by a LeoDO mediator: there are no state fees. If the agreement is later approved in court, its costs are in that service.'),

  // Children
  hijos: kids(),
  'revision-pension': kids(),
  'defensa-pension': kids(),
  'demandado-pension': kids(),
  'pension-exterior': kids(join(KIDS_COURT, b('Si la pensión se cobra en otro país, las traducciones, la apostilla y los costos de allá se pagan aparte.', 'If support is collected in another country, translations, the apostille and the costs there are paid separately.'))),
  'cambio-guarda': kids(),
  'visitas-abuelos': kids(),
  'guarda-familiar': kids(),
  'autoridad-parental': kids(),
  'retencion-menor-local': kids(),
  'permiso-judicial-menor': kids(join(KIDS_COURT, b('El pasaporte, la visa o el permiso de salida de Migración tienen sus propias tasas, que se pagan en ese trámite.', 'The passport, visa or Migración exit permit have their own fees, paid in that process.'))),
  'reubicacion-menor': kids(),
  'impedimento-salida-menor': kids(),
  'desacuerdo-padres': kids(),
  'restitucion-menores': kids(join(KIDS_COURT, b('Si el menor está en otro país, las traducciones y la apostilla se pagan aparte.', 'If the child is in another country, translations and the apostille are paid separately.'))),
  emancipacion: { checked, items: [childBirth], note: COURT },
  'viaje-menor': { checked, items: [signatures(b('por la autorización del padre o la madre que no viaja', 'for the authorization of the parent who is not travelling')), childBirth],
    note: b('El permiso de salida lo expide la Dirección General de Migración con su propia tasa, y la autorización se legaliza en la Procuraduría; le confirmamos ambas tarifas antes de pagar.',
      'The exit permit is issued by the Dirección General de Migración with its own fee, and the authorization is legalised at the Attorney General’s Office; we confirm both fees before you pay.') },
  'alimentos-padres': { checked, items: [actaOf('Actas que prueban el parentesco o el matrimonio', 'Certificates proving the relationship or marriage')], note: COURT },
  'bienes-menor': { checked, items: [
    childBirth,
    notary('Notario: acto de depósito de la sentencia que ordena la venta', 'Notary: filing the judgment that orders the sale', 20000, { when: b('si el tribunal encarga la venta a un notario', 'if the court entrusts the sale to a notary') }),
    notary('Notario: acto que llama al protutor a la venta', 'Notary: deed calling the deputy guardian to the sale', 5000, { when: b('si el tribunal encarga la venta a un notario', 'if the court entrusts the sale to a notary') }),
    notary('Notario: acta de que no hubo licitadores', 'Notary: record that there were no bidders', 10000, { when: b('si nadie puja por encima del precio fijado', 'if no one bids above the set price') }),
  ], note: join(b('El acto de venta paga además la escala del artículo 66 de la Ley 140-15 según el precio, y la venta de un inmueble paga los impuestos y cargos del traspaso.', 'The sale deed also pays the scale in article 66 of Law 140-15 by price, and selling real estate pays the transfer taxes and charges.'), COURT) },
  'menores-redes': none('Las solicitudes de retiro a las plataformas y la denuncia ante el Ministerio Público no tienen costo.',
    'Takedown requests to the platforms and the complaint to the Public Prosecutor have no cost.'),

  // Filiation, adoption and guardianship
  paternidad: { checked, items: [
    jce('Reconocimiento voluntario en la Oficialía', 'Voluntary acknowledgment at the registry office', 0, { when: b('si el padre reconoce de forma voluntaria', 'if the father acknowledges voluntarily') }),
    jce('Inscripción de la sentencia de reconocimiento judicial', 'Recording the court judgment of paternity', 2500, { when: ADULT }),
    jce('Inscripción de la sentencia de impugnación de paternidad', 'Recording the judgment contesting paternity', 5000, { when: ADULT }),
    childBirth,
  ], note: join(b('La prueba de ADN la cobra el laboratorio, según su tarifa.', 'The DNA test is charged by the laboratory, at its rate.'), COURT) },
  'paternidad-post-mortem': { checked, items: [
    jce('Inscripción de la sentencia de reconocimiento judicial', 'Recording the court judgment of paternity', 2500, { when: ADULT }),
    death, birth,
  ], note: join(b('La prueba de ADN la cobra el laboratorio, según su tarifa. Si luego se reclama la herencia, sus impuestos y costos están en el servicio de sucesión.', 'The DNA test is charged by the laboratory, at its rate. If the inheritance is then claimed, its taxes and costs are in the estate service.'), COURT) },
  adopcion: { checked, items: [
    jce('Inscripción de la sentencia de adopción de un menor', 'Recording the adoption judgment for a minor', 0),
    jce('Inscripción de la sentencia de adopción de un adulto', 'Recording the adoption judgment for an adult', 5000, { when: b('si el adoptado es mayor de edad', 'if the person adopted is an adult') }),
    childBirth,
  ], note: b('La evaluación de CONANI y el proceso en el tribunal tienen costos de terceros (por ejemplo, alguacil) que dependen del caso; se los indicamos antes de pagarlos.', 'The CONANI assessment and the court process have third-party costs (such as the bailiff) that depend on the case; we tell you before you pay them.') },
  'adopcion-hijo-conyuge': { checked, items: [
    jce('Inscripción de la sentencia de adopción de un menor', 'Recording the adoption judgment for a minor', 0),
    jce('Inscripción de la sentencia de adopción de un adulto', 'Recording the adoption judgment for an adult', 5000, { when: b('si el hijo ya es mayor de edad', 'if the child is already an adult') }),
    childBirth, marriage,
  ], note: COURT },
  'adopcion-internacional': { checked, items: [
    jce('Inscripción de la sentencia de adopción de un menor', 'Recording the adoption judgment for a minor', 0, { when: b('si la adopción se hace en el país', 'if the adoption is done in the country') }),
    jce('Homologación de la sentencia extranjera de adopción', 'Recognition of the foreign adoption judgment', 6000, { when: b('si la adopción se hizo en el exterior', 'if the adoption was done abroad') }),
    childBirth,
  ], note: join(b('Los documentos extranjeros se apostillan y traducen en su país, con costos de allá.', 'Foreign documents are apostilled and translated in their country, at its cost.'), COURT) },
  tutela: { checked, items: [birth], note: COURT },
  'tutor-testamentario': { checked, items: [notary('Honorarios del notario por el testamento', 'Notary’s fee for the will', 15000, { per: b('como mínimo, en la notaría (RD$20,000 fuera de ella)', 'minimum, at the notary’s office (RD$20,000 elsewhere)') })],
    note: b('La Ley 140-15 fija el mínimo que debe cobrar el notario; no se puede pactar menos.', 'Law 140-15 sets the minimum the notary must charge; a lower fee cannot be agreed.') },
  'adultos-mayores': { checked, items: [signatures(b('por cada poder que se firme', 'for each power of attorney signed')), birth],
    note: join(b('Si hay que pedir la interdicción o una tutela, los costos del tribunal dependen del caso.', 'If an incapacity order or guardianship must be requested, the court costs depend on the case.'), SCALE) },
  ausencia: { checked, items: [birth], note: join(b('La ley pide publicar la demanda; el periódico cobra según su tarifa.', 'The law requires the claim to be published; the newspaper charges its rate.'), COURT) },

  // Civil registry and identity
  'cambio-nombre': { checked, items: [jce('Cambio de nombre en la JCE', 'Name change at the JCE', 5000), birth],
    note: b('La JCE ofrece un trámite VIP por RD$2,000 adicionales.', 'The JCE offers a VIP service for RD$2,000 more.') },
  'identidad-genero': { checked, items: [jce('Cambio de nombre en la JCE', 'Name change at the JCE', 5000, { when: b('si se pide el cambio de nombre', 'if the name change is requested') }), birth],
    note: b('La JCE ofrece un trámite VIP por RD$2,000 adicionales.', 'The JCE offers a VIP service for RD$2,000 more.') },
  apellidos: { checked, items: [
    jce('Autorización para llevar el apellido de otra persona', 'Authorization to carry another person’s surname', 5000, { when: b('si quien lo llevará es mayor de edad (para menores es gratis)', 'if the person who will carry it is an adult (free for minors)') }),
    notaryAct(b('si el apellido se autoriza ante notario', 'if the surname is authorized before a notary')),
    jce('Inscripción de la sentencia de rectificación del acta', 'Recording the judgment correcting the certificate', 3000, { when: ADULT }),
    birth,
  ], note: COURT },
  'defuncion-tardia': { checked, items: [
    jce('Declaración de defunción fuera de plazo', 'Late registration of death', 1200),
    notaryAct(b('si se necesita un acto de notoriedad con testigos', 'if an affidavit of notoriety with witnesses is needed')),
    death,
  ], note: b('La declaración fuera de plazo se ratifica con una sentencia del tribunal, y el acto de notoriedad se legaliza en la Procuraduría; esos costos dependen del caso.', 'A late registration is ratified by a court judgment, and the affidavit of notoriety is legalised at the Attorney General’s Office; those costs depend on the case.') },
  'nacimiento-extranjeros': { checked, items: [jce('Declaración del nacimiento', 'Birth registration', 0), birth],
    note: b('La legalización y la apostilla para el consulado de los padres se pagan aparte; le confirmamos su tarifa antes de pagar.', 'Legalisation and the apostille for the parents’ consulate are paid separately; we confirm their fee before you pay.') },
  'nulidad-acta': { checked, items: [
    jce('Inscripción de la sentencia de nulidad del acta', 'Recording the judgment annulling the certificate', 3500, { when: ADULT }),
    jce('Reconstrucción de actas', 'Reconstruction of certificates', 0, { when: b('si el acta se perdió o se destruyó', 'if the certificate was lost or destroyed') }),
    acta,
  ], note: COURT },
  'cedula-problemas': { checked, items: [
    { what: b('Renovación de la cédula', 'ID card renewal'), by: 'JCE', kind: 'state', dop: 0, src: SRC.res },
    { what: b('Tercera cédula (duplicado)', 'Third ID card (duplicate)'), by: 'JCE', kind: 'state', dop: 1000, when: b('si ya pidió dos', 'if you have already had two'), src: SRC.res },
    { what: b('Cuarta cédula en adelante', 'Fourth ID card onwards'), by: 'JCE', kind: 'state', dop: 1200, when: b('desde el cuarto plástico', 'from the fourth card'), src: SRC.res },
    { ...acta, when: b('si la JCE pide el acta de nacimiento', 'if the JCE asks for the birth certificate') },
  ], note: b('Si el problema está en el acta y se corrige con una sentencia, hay además costos del tribunal que dependen del caso.', 'If the problem is in the birth certificate and it is corrected by a court judgment, there are also court costs that depend on the case.') },
  'suplantacion-identidad': { checked, items: [
    { what: b('Tercera cédula (duplicado)', 'Third ID card (duplicate)'), by: 'JCE', kind: 'state', dop: 1000, when: b('si necesita una cédula nueva y ya pidió dos', 'if you need a new ID card and have already had two'), src: SRC.res },
    { ...acta, when: b('si hay que revisar o corregir sus actas', 'if your certificates must be checked or corrected') },
  ], note: b('La denuncia ante el Ministerio Público no tiene costo.', 'The complaint to the Public Prosecutor has no cost.') },
  notoriedad: { checked, items: [notaryAct()],
    note: b('Si el acto se usará ante la JCE o fuera del país, se legaliza en la Procuraduría, con su propia tasa, que le confirmamos antes de pagar.', 'If the deed will be used at the JCE or abroad, it is legalised at the Attorney General’s Office, with its own fee, which we confirm before you pay.') },
};
