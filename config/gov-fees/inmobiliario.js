// What the State and third parties charge on top of the firm's fee: real estate (see README.md here).
// Verified December 2026 against the official texts: Registro Inmobiliario procedure sheets (ri.gob.do), the tax laws
// as published by the DGII (Leyes 173-07 and 30-26) and the notary tariff in article 66 of Law 140-15.
const b = (es, en) => ({ es, en });
const RI = 'https://ri.gob.do/wp-content/uploads/Tramites/';
const DGII_LAWS = 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/';
const checked = '2026-12';

const sheet = (name, path) => ({ t: `Registro Inmobiliario, ficha «${name}»`, u: RI + path });
const src = {
  transferTax: { t: 'Ley 173-07, art. 7 (modifica el art. 20 de la Ley 288-04): 3 % sobre transferencias inmobiliarias', u: DGII_LAWS + 'Codigo%20Tributario%20y%20Leyes%20que%20lo%20modifican%20y%20complementan/173-07.pdf' },
  mortgageTax: { t: 'Ley 173-07, art. 8: 2 % sobre las demás operaciones inmobiliarias (hipotecas)', u: DGII_LAWS + 'Codigo%20Tributario%20y%20Leyes%20que%20lo%20modifican%20y%20complementan/173-07.pdf' },
  law3026: { t: 'Ley 30-26 (texto publicado por la DGII)', u: DGII_LAWS + 'Codigo%20Tributario%20y%20Leyes%20que%20lo%20modifican%20y%20complementan/30-26.pdf' },
  notaryLaw: { t: 'Ley 140-15 del Notariado, art. 66 (texto publicado por la DGII)', u: DGII_LAWS + 'Otras%20Leyes%20de%20Inter%C3%A9s/140-15.pdf' },
  estateLaw: { t: 'Ley 2569-50 de Sucesiones y Donaciones, art. 6 (texto publicado por la DGII)', u: DGII_LAWS + 'Otras%20Leyes%20de%20Inter%C3%A9s/25-69.pdf' },
  donation: { t: 'DGII, Impuesto sobre Donaciones: 27 % del valor donado', u: 'https://dgii.gov.do/cicloContribuyente/obligacionesTributarias/principalesImpuestos/Paginas/impuestosDonaciones.aspx' },
  jce: { t: 'JCE, servicios y requisitos del Registro Civil', u: 'https://jce.gob.do/Servicios-y-Requisitos-Registro-Civil' },
  landCourt: { t: 'Registro Inmobiliario, trámites y requisitos de los Tribunales de Tierras', u: 'https://ri.gob.do/?page_id=419' },
  sale: sheet('Transferencia por venta', 'DNRT/TRANSFERENCIA_POR_VENTA.pdf'),
  donationSheet: sheet('Transferencia por donación', 'DNRT/TRANSFERENCIA_POR_DONACION.pdf'),
  swap: sheet('Transferencia por permuta', 'DNRT/TRANSFERENCIA_POR_PERMUTA.pdf'),
  cert: sheet('Certificación del estado jurídico del inmueble', 'DNRT/CERTIFICACION_DEL_ESTADO_JURIDICO_DEL_INMUEBLE.pdf'),
  priority: sheet('Certificación con reserva de prioridad', 'DNRT/CERTIFICACION_CON_RESERVA_DE_PRIORIDAD.pdf'),
  mortgage: sheet('Hipoteca convencional', 'DNRT/HIPOTECA_CONVENCIONAL.pdf'),
  cancel: sheet('Cancelación de hipoteca convencional', 'DNRT/CANCELACION_DE_HIPOTECA_CONVENCIONAL.pdf'),
  deslinde: sheet('Deslinde', 'DNMC/DESLINDE.pdf'),
  subdivision: sheet('Subdivisión', 'DNMC/SUBDIVISION.pdf'),
  saneamiento: sheet('Saneamiento', 'DNMC/SANEAMIENTO.pdf'),
  updateSurvey: sheet('Actualización de mensura', 'DNMC/ACTUALIZACION_DE_MENSURA.pdf'),
  duplicate: sheet('Duplicado por pérdida o destrucción', 'DNRT/DUPLICADO_O_EXTRACTO_DE_CERTIFICADO_DE_TITULO_O_CONSTANCIA_ANOTADA_POR_PERDIDA_O_DESTRUCCION.pdf'),
  easement: sheet('Servidumbre', 'DNRT/SERVIDUMBRE.pdf'),
  caveat: sheet('Anotación preventiva y su renovación', 'DNRT/ANOTACION_PREVENTIVA_Y_O_RENOVACION_DE_ANOTACION_PREVENTIVA.pdf'),
  heir: sheet('Transferencia por sucesión', 'DNRT/TRANSFERENCIA_POR_SUCESION_DE_UNICO_HEREDERO.pdf'),
  partition: sheet('Partición civil', 'DNRT/PARTICION_CIVIL.pdf'),
  condoSurvey: sheet('División para constitución de condominio', 'DNMC/DIVISION_PARA_CONSTITUCION_DE_CONDOMINIO.pdf'),
  condo: sheet('Constitución de régimen de condominio', 'DNRT/CONSTITUCION_DE_REGIMEN_DE_CONDOMINIO_O_CONSTITUCION_DE_REGIMEN_DE_CONDOMINIO_EN_PROCESO.pdf'),
  condoSurveyChange: sheet('Modificación de condominio (Mensuras)', 'DNMC/MODIFICACION_CONDOMINIO.pdf'),
  condoChange: sheet('Modificación del régimen de condominio', 'DNRT/MODIFICACION_DEL_REGIMEN_DE_CONDOMINIO.pdf'),
  usufruct: sheet('Derecho de usufructo', 'DNRT/DERECHO_DE_USUFRUCTO.pdf'),
  homestead: sheet('Constitución de bien de familia', 'DNRT/CONSTITUCION_DE_BIEN_DE_FAMILIA.pdf'),
  homesteadOff: sheet('Cancelación de bien de familia', 'DNRT/CANCELACION_DE_BIEN_DE_FAMILIA.pdf'),
  civilStatus: sheet('Revisión por error material de estado civil', 'DNRT/REVISION_POR_CAUSA_DE_ERROR_MATERIAL_DE_ESTADO_CIVIL.pdf'),
  seizure: sheet('Embargo inmobiliario ordinario', 'DNRT/EMBARGO_INMOBILIARIO_ORDINARIO.pdf'),
  award: sheet('Adjudicación', 'DNRT/ADJUDICACION.pdf'),
  inKind: sheet('Aporte en naturaleza', 'DNRT/APORTE_EN_NATURALEZA.pdf'),
};

const PROPERTY_VALUE = b('el valor del inmueble (el mayor entre el precio y la tasación de la DGII)', 'the property value (the higher of the price and the DGII appraisal)');
const PER_TITLE = b('por cada certificado de título', 'per title certificate');
const PER_PROPERTY = b('por inmueble', 'per property');
const PER_PARCEL = b('por cada parcela resultante', 'per resulting parcel');

const transferTax = { what: b('Impuesto de transferencia inmobiliaria', 'Property transfer tax'), by: 'DGII', kind: 'state', pct: 3, of: PROPERTY_VALUE, src: src.transferTax };
const cert = { what: b('Certificación del estado jurídico del inmueble', 'Certificate of the property’s legal status'), by: 'Registro de Títulos', kind: 'state', dop: 1000, per: PER_PROPERTY, src: src.cert };
const riFee = (s, what, extra = {}) => ({ what, by: 'Registro de Títulos', kind: 'state', dop: 1000, src: s, ...extra });
const stampTitle = (s, extra = {}) => ({ what: b('Cargo de la Ley 33-91 por el nuevo título', 'Law 33-91 charge for the new title'), by: 'Registro de Títulos', kind: 'state', dop: 20, per: PER_TITLE, src: s, ...extra });
const stampLien = (s, extra = {}) => ({ what: b('Cargo de la Ley 33-91 por la inscripción', 'Law 33-91 charge for the registration'), by: 'Registro de Títulos', kind: 'state', dop: 10, per: b('por inscripción', 'per registration'), src: s, ...extra });
const stampNotary = (s, extra = {}) => ({ what: b('Cargo de la Ley 140-15 por acto notarial', 'Law 140-15 charge per notarial act'), by: 'Colegio Dominicano de Notarios', kind: 'state', dop: 130, per: b('por cada acto notarial del expediente', 'per notarial act in the file'), src: s, ...extra });
const stampBar = (s, extra = {}) => ({ what: b('Cargo de la Ley 3-2019 (Colegio de Abogados)', 'Law 3-2019 charge (Bar Association)'), by: 'DGII', kind: 'state', dop: 50, per: b('por cada contrato notarizado', 'per notarized contract'), src: s, ...extra });
// What the Registry asks for when a deed transfers the property (sale, gift, swap)
const transferStamps = (s) => [stampTitle(s), stampLien(s), stampNotary(s), stampBar(s)];
const mensuras = (s, per = PER_PARCEL) => ({ what: b('Tasa de Mensuras Catastrales', 'Cadastral Survey fee'), by: 'Mensuras Catastrales', kind: 'state', dop: 1000, per, src: s });

const notaryNote = b('Los honorarios del notario que legaliza el contrato siguen la escala del artículo 66 de la Ley 140-15 y dependen del precio.',
  'The fee of the notary who legalizes the contract follows the scale in article 66 of Law 140-15 and depends on the price.');
const gainsNote = b('Si usted vende, puede deber además impuesto sobre la ganancia de capital (10 % de la ganancia si es persona física, según la Ley 30-26).',
  'If you are the seller, capital gains tax may also be due (10% of the gain for individuals, under Law 30-26).');
const surveyorNote = b('El agrimensor es un profesional privado: cotiza según el tamaño, la ubicación y el número de parcelas. También se paga la publicación en un periódico de la fecha de los trabajos de campo, según la tarifa del diario.',
  'The surveyor is a private professional who quotes by size, location and number of parcels. The newspaper notice of the field-work date is also paid, at the newspaper’s rate.');

const sale = [transferTax, cert, ...transferStamps(src.sale)];

const mortgageTax = [
  { what: b('Impuesto por inscripción de hipoteca', 'Mortgage registration tax'), by: 'DGII', kind: 'state', pct: 2, of: b('el monto de la hipoteca', 'the mortgage amount'), when: b('si se inscribe en 2026', 'if registered in 2026'), src: src.mortgageTax },
  { what: b('Impuesto por inscripción de hipoteca', 'Mortgage registration tax'), by: 'DGII', kind: 'state', pct: 1, of: b('el monto de la hipoteca', 'the mortgage amount'), when: b('si se inscribe desde 2027 (Ley 30-26, art. 59)', 'if registered from 2027 (Law 30-26, art. 59)'), src: src.law3026 },
];
const mortgageRegistry = [
  { what: b('Certificación de registro de acreedor', 'Creditor registration certificate'), by: 'Registro de Títulos', kind: 'state', dop: 1000, per: b('por cada acreedor', 'per creditor'), src: src.mortgage },
  stampLien(src.mortgage), stampNotary(src.mortgage), stampBar(src.mortgage),
];
const cancelMortgage = riFee(src.cancel, b('Cancelación de hipoteca en el Registro', 'Mortgage cancellation at the Registry'), { per: b('por hipoteca', 'per mortgage') });
const cancelDeed = { what: b('Acto de cancelación del notario', 'Notary’s cancellation deed'), by: 'Notario', kind: 'third', dop: [10000, 15000], when: b('si el acreedor no lo entrega; RD$10,000 bajo firma privada, RD$15,000 auténtico', 'if the lender does not provide it; RD$10,000 private, RD$15,000 authentic'), src: src.notaryLaw };

const estateTax = { what: b('Impuesto sobre sucesiones', 'Inheritance tax'), by: 'DGII', kind: 'state', pct: 3, of: b('el valor neto de la herencia', 'the net value of the estate'), src: src.estateLaw };
const succession = [estateTax,
  { what: b('Acta de defunción', 'Death certificate'), by: 'JCE', kind: 'state', dop: 600, per: b('por acta', 'per certificate'), src: src.jce },
  stampTitle(src.heir), stampLien(src.heir)];
const successionNote = b('Según la Ley 30-26 no pagan impuesto las herencias de menos de RD$1 millón, o de menos de RD$2 millones entre parientes en línea directa, como padres, hijos y nietos (montos ajustados por inflación). La DGII cobra recargos e intereses si la declaración se presenta tarde. La determinación de herederos ante el notario o el tribunal tiene sus propios gastos.',
  'Under Law 30-26, estates under RD$1 million, or under RD$2 million between direct-line relatives such as parents, children and grandchildren (amounts adjusted for inflation), pay no tax. The DGII adds surcharges and interest if the return is filed late. Determining the heirs before a notary or a court has its own costs.');

const leaseNotary = [
  { what: b('Honorarios del notario por el contrato de alquiler', 'Notary’s fee for the lease'), by: 'Notario', kind: 'third', dop: 5000, when: b('si el contrato se hace ante notario y dura menos de 15 años', 'if the lease is made before a notary and runs under 15 years'), src: src.notaryLaw },
  { what: b('Honorarios del notario por el contrato de alquiler', 'Notary’s fee for the lease'), by: 'Notario', kind: 'third', dop: 20000, when: b('si el contrato se hace ante notario y dura más de 15 años', 'if the lease is made before a notary and runs over 15 years'), src: src.notaryLaw },
];

const landCourt = [
  { what: b('Sello de la Ley 91 (Colegio de Abogados) para la instancia', 'Law 91 stamp (Bar Association) for the filing'), by: 'DGII', kind: 'state', dop: 50, src: src.landCourt },
  { what: b('Sello de la Ley 33-91 para la instancia', 'Law 33-91 stamp for the filing'), by: 'DGII', kind: 'state', dop: 5, src: src.landCourt },
];
const caveat = [riFee(src.caveat, b('Anotación preventiva en el Registro', 'Caveat at the Registry'), { per: PER_PROPERTY }),
  { what: b('Cargo de la Ley 3-2019 (Colegio de Abogados)', 'Law 3-2019 charge (Bar Association)'), by: 'DGII', kind: 'state', dop: 50, src: src.caveat }];

const ADVICE = b('Es asesoría y revisión: no hay tasas del Estado ni pagos a terceros.', 'It is advice and review: there are no government fees or third-party costs.');

// Added 2026-12: court cases reuse the sourced court costs of the claims area (reclamos.js).
const R = require('./reclamos');
const IF_COURT = R.deudas; // the Bar stamp on each alguacil act, if the case goes to court, with its note
const IN_COURT = R['demanda-civil'];
const withCourt = (first = [], extraNote) => ({ checked, items: [...first, ...IF_COURT.items],
  note: extraNote ? b(extraNote.es + ' ' + IF_COURT.note.es, extraNote.en + ' ' + IF_COURT.note.en) : IF_COURT.note });
const NOTARY_RECORD = R['prueba-digital'].items.map((it) => ({ ...it, when: b('si hay que dejar constancia del daño ante notario', 'if the damage must be recorded by a notary') }));
const ON_TITLE = b('si se inscribe una anotación preventiva sobre el inmueble', 'if a caveat is registered on the property');
const CAVEAT_IF = caveat.map((it) => ({ ...it, when: ON_TITLE }));
const more = {
  improvement: sheet('Mejora en favor de terceros', 'DNRT/MEJORA_EN_FAVOR_DE_TERCEROS.pdf'),
  lease: sheet('Arrendamiento', 'DNRT/ARRENDAMIENTO.pdf'),
  reconsideration: sheet('Solicitud de reconsideración (recurso administrativo): libre de impuestos y tasas', 'DNRT/SOLICITUD_DE_RECONSIDERACION_RECURSO_ADMINISTRATIVO.pdf'),
  trust: { t: 'Fedocámaras / Cámara de Comercio y Producción de Santo Domingo, Tarifario del Registro Mercantil: constitución de fideicomiso RD$10,000', u: 'https://www.camarasantodomingo.do/assets/documents/tarifario-registro-mercantil-2024.pdf' },
  notaryMin: { t: 'Ley 140-15 del Notariado, art. 66, A.1: acto de valor indeterminado, RD$2,000 (texto publicado por la DGII)', u: DGII_LAWS + 'Otras%20Leyes%20de%20Inter%C3%A9s/140-15.pdf' },
};
const IF_IMPROVEMENT = b('si la mejora se reconoce a favor de quien construyó en terreno ajeno', 'if the improvement is recognised for someone who built on another’s land');
const IF_LEASE_REG = b('si el contrato se inscribe en el Registro de Títulos', 'if the lease is registered at the Title Registry');

module.exports = {
  titulo: { checked, items: [cert] },
  'due-diligence-terreno': { checked, items: [cert],
    note: b('Si hace falta una certificación de uso de suelo del ayuntamiento, su tasa la fija cada municipio.', 'If a zoning certificate from the town hall is needed, each municipality sets its fee.') },
  'turismo-inmobiliario': { checked, items: [cert],
    note: b('Si luego compra, se suma el 3 % del impuesto de transferencia y los cargos del Registro.', 'If you then buy, the 3% transfer tax and the Registry charges are added.') },
  'certificacion-inmueble': { checked, items: [cert,
    { what: b('Certificación con reserva de prioridad', 'Certificate with priority reservation'), by: 'Registro de Títulos', kind: 'state', dop: 5000, per: PER_PROPERTY, when: b('si se pide en lugar de la simple', 'if requested instead of the plain one'), src: src.priority },
    { what: b('Ventanilla exprés', 'Express window'), by: 'Registro de Títulos', kind: 'state', dop: 1000, when: b('si la certificación simple se pide urgente (RD$5,000 para la de reserva de prioridad)', 'if the plain certificate is requested urgently (RD$5,000 for the priority one)'), src: src.cert },
  ] },
  'promesa-venta': { checked, items: [cert], note: b('Antes de entregar dinero se pide la certificación del inmueble. Si las firmas se legalizan ante notario, sus honorarios siguen la escala de la Ley 140-15 según el precio. Al firmar la venta definitiva se pagan el 3 % de transferencia y los cargos del Registro.',
    'Before money is handed over, the property certificate is requested. If the signatures are legalized by a notary, the fee follows the Law 140-15 scale by price. On the final sale, the 3% transfer tax and Registry charges are paid.') },
  compraventa: { checked, items: sale, note: { es: notaryNote.es + ' ' + gainsNote.es, en: notaryNote.en + ' ' + gainsNote.en } },
  'compra-extranjeros': { checked, items: sale, note: notaryNote },
  'venta-no-transferida': { checked, items: sale,
    note: b('Si el impuesto no se pagó en los seis meses siguientes a la venta, la DGII cobra además recargos e intereses.', 'If the tax was not paid within six months of the sale, the DGII also charges surcharges and interest.') },
  'inmueble-hipotecado-venta': { checked, items: [...sale, cancelMortgage, cancelDeed], note: notaryNote },
  'constancia-anotada-compra': { checked, items: [...sale, { ...mensuras(src.deslinde), when: b('cuando se haga el deslinde', 'when the plot is surveyed (deslinde)') }],
    note: { es: notaryNote.es + ' ' + surveyorNote.es, en: notaryNote.en + ' ' + surveyorNote.en } },
  'permuta-aporte-terreno': { checked, items: [
    { ...transferTax, of: b('el valor de cada inmueble que cambia de dueño', 'the value of each property that changes hands') },
    cert, ...transferStamps(src.swap)],
    note: b('Si el terreno se cambia por apartamentos aún por construir, cada traspaso paga cuando se registra.', 'If the land is swapped for flats not yet built, each transfer pays when it is registered.') },
  'ganancia-capital-inmueble': { checked, items: [
    { what: b('Impuesto sobre la ganancia de capital', 'Capital gains tax'), by: 'DGII', kind: 'state', pct: 10, of: b('la ganancia (precio de venta menos costo ajustado)', 'the gain (sale price minus adjusted cost)'), when: b('si vende una persona física (Ley 30-26)', 'if the seller is an individual (Law 30-26)'), src: src.law3026 },
    { what: b('Impuesto sobre la renta de la empresa', 'Corporate income tax'), by: 'DGII', kind: 'state', pct: 27, of: b('la ganancia, dentro de su renta neta', 'the gain, as part of its net income'), when: b('si vende una empresa', 'if the seller is a company'), src: src.law3026 },
  ], note: b('Están exentas la vivienda habitual de mayores de 65 años y la vivienda habitual cuyo precio se reinvierte en otra en seis meses. El impuesto de la persona física se paga dentro de los seis meses de la venta.', 'Exempt: the main home of sellers over 65, and a main home whose price is reinvested in another within six months. Individuals pay within six months of the sale.') },
  'donacion-inmueble': { checked, items: [
    { what: b('Impuesto sobre donaciones', 'Gift tax'), by: 'DGII', kind: 'state', pct: 3, of: PROPERTY_VALUE, when: b('a hijos o nietos, entre esposos o entre hermanos (Ley 30-26, art. 57)', 'to children or grandchildren, between spouses or between siblings (Law 30-26, art. 57)'), src: src.law3026 },
    { what: b('Impuesto sobre donaciones', 'Gift tax'), by: 'DGII', kind: 'state', pct: 27, of: PROPERTY_VALUE, when: b('a otras personas', 'to anyone else'), src: src.donation },
    ...transferStamps(src.donationSheet),
  ] },
  'aporte-inmueble-sociedad': { checked, items: [cert, riFee(src.inKind, b('Tasa del Registro por el aporte', 'Registry fee for the contribution')), stampTitle(src.inKind), stampNotary(src.inKind), stampBar(src.inKind)],
    note: b('El Registro pide además el pago del impuesto de la DGII sobre la operación o su exención; cuánto es depende de cómo se haga el traspaso y se lo calculamos antes.',
      'The Registry also asks for the DGII tax on the transaction, or its exemption; the amount depends on how the transfer is made and we work it out beforehand.') },
  hipoteca: { checked, items: [...mortgageTax, ...mortgageRegistry,
    { ...cancelMortgage, when: b('si se cancela una hipoteca pagada', 'if a paid-off mortgage is cancelled') }],
    note: b('Las hipotecas por préstamos de bancos y entidades financieras de hasta RD$1 millón (monto que se ajusta por inflación) no pagan el impuesto.', 'Mortgages for loans from banks and financial institutions up to RD$1 million (an amount adjusted for inflation) do not pay the tax.') },
  'limpieza-titulo': { checked, items: [riFee(src.cancel, b('Cancelación de cada carga en el Registro', 'Cancellation of each charge at the Registry'), { per: b('por carga', 'per charge') }), stampNotary(src.cancel), stampBar(src.cancel), cancelDeed] },
  'ejecucion-hipotecaria': { checked, items: [
    riFee(src.seizure, b('Inscripción del embargo en el Registro', 'Registration of the seizure at the Registry')),
    stampLien(src.seizure),
    { what: b('Cargo de la Ley 3-2019 (Colegio de Abogados)', 'Law 3-2019 charge (Bar Association)'), by: 'DGII', kind: 'state', dop: 50, per: b('por cada acto de alguacil', 'per bailiff’s act'), src: src.seizure },
    riFee(src.award, b('Registro de la adjudicación', 'Registration of the award'), { when: b('si el inmueble se adjudica', 'if the property is awarded') }),
    stampTitle(src.award, { when: b('si el inmueble se adjudica', 'if the property is awarded') }),
  ], note: b('Quien recibe el inmueble paga además a la DGII el impuesto sobre la adjudicación. Los alguaciles y las publicaciones de la venta son privados y cobran según el caso.',
    'Whoever receives the property also pays the DGII tax on the award. Bailiffs and the sale notices are private and charge by case.') },
  'subasta-inmueble': { checked, items: [cert,
    riFee(src.award, b('Registro de la adjudicación', 'Registration of the award'), { when: b('si usted resulta adjudicatario', 'if you win the auction') }),
    stampTitle(src.award, { when: b('si usted resulta adjudicatario', 'if you win the auction') }),
  ], note: b('El adjudicatario paga además a la DGII el impuesto sobre la adjudicación.', 'The winning bidder also pays the DGII tax on the award.') },
  deslinde: { checked, items: [mensuras(src.deslinde)], note: surveyorNote },
  subdivision: { checked, items: [mensuras(src.subdivision)],
    note: b('La refundición y la urbanización parcelaria pagan la misma tasa por parcela. El agrimensor cotiza según el número de lotes y el terreno. Una urbanización necesita además los permisos del ayuntamiento y del Ministerio de la Vivienda, con sus propias tasas.',
      'Merging plots and plot development pay the same fee per parcel. The surveyor quotes by the number of lots and the land. A housing development also needs town-hall and Housing Ministry permits, with their own fees.') },
  'actualizacion-mensura': { checked, items: [mensuras(src.updateSurvey)], note: surveyorNote },
  'titulacion-estado': { checked, items: [mensuras(src.saneamiento),
    { what: b('Inspección de Mensuras Catastrales', 'Cadastral Survey inspection'), by: 'Mensuras Catastrales', kind: 'state', dop: 3000, src: src.saneamiento },
  ], note: { es: surveyorNote.es + ' El saneamiento lo decide el Tribunal de Tierras.', en: surveyorNote.en + ' The title is granted by the Land Court.' } },
  condominio: { checked, items: [
    mensuras(src.condoSurvey, b('por cada unidad funcional', 'per unit')),
    riFee(src.condo, b('Registro del régimen de condominio', 'Registration of the condominium regime')),
    stampTitle(src.condo), stampNotary(src.condo), stampBar(src.condo),
  ], note: b('El agrimensor que prepara los planos del condominio es un profesional privado y cotiza según el número de unidades.', 'The surveyor who prepares the condominium plans is a private professional who quotes by the number of units.') },
  'modificacion-condominio': { checked, items: [
    { ...mensuras(src.condoSurveyChange, b('por cada unidad modificada', 'per unit changed')), when: b('si cambian los planos de las unidades', 'if the unit plans change') },
    riFee(src.condoChange, b('Registro de la modificación del condominio', 'Registration of the condominium change')),
    stampTitle(src.condoChange), stampNotary(src.condoChange), stampBar(src.condoChange),
  ] },
  'duplicado-titulo': { checked, items: [
    { what: b('Expedición del duplicado del título', 'Issue of the duplicate title'), by: 'Registro de Títulos', kind: 'state', dop: 4000, per: b('la primera vez (RD$6,500 las siguientes)', 'the first time (RD$6,500 after that)'), src: src.duplicate },
    stampTitle(src.duplicate), stampNotary(src.duplicate), stampBar(src.duplicate),
  ], note: b('Se publica un aviso en un periódico de circulación nacional; su costo depende del diario.', 'A notice is published in a national newspaper; its cost depends on the newspaper.') },
  'rectificacion-titulo': { checked, items: [
    riFee(src.civilStatus, b('Corrección del estado civil en el título', 'Correction of marital status on the title'), { when: b('si se corrige el estado civil', 'if the marital status is corrected') }),
    stampTitle(src.civilStatus, { when: b('si se corrige el estado civil', 'if the marital status is corrected') }),
    stampNotary(src.civilStatus, { when: b('si se corrige el estado civil', 'if the marital status is corrected') }),
    stampBar(src.civilStatus, { when: b('si se corrige el estado civil', 'if the marital status is corrected') }),
  ], note: b('Corregir un error material del Registro o actualizar la cédula no tiene tasa del Registro. Si hay que corregir el área, se hace con una actualización de mensura y su tasa.',
    'Correcting a Registry clerical error or updating the ID number has no Registry fee. Correcting the area is done through a survey update, with its fee.') },
  servidumbre: { checked, items: [
    riFee(src.easement, b('Inscripción de la servidumbre', 'Registration of the easement')),
    stampLien(src.easement), stampNotary(src.easement), stampBar(src.easement),
  ], note: b('Si la servidumbre se discute ante el tribunal, los gastos del juicio se suman.', 'If the easement is disputed in court, the costs of the case are added.') },
  usufructo: { checked, items: [
    riFee(src.usufruct, b('Inscripción del usufructo', 'Registration of the usufruct')),
    stampLien(src.usufruct), stampNotary(src.usufruct), stampBar(src.usufruct),
  ], note: b('Si se constituye a favor de un hijo, del cónyuge o de un hermano, la DGII puede tratarlo como donación (Ley 2569-50, art. 17).', 'If it is granted to a child, spouse or sibling, the DGII may treat it as a gift (Law 2569-50, art. 17).') },
  'bien-de-familia': { checked, items: [
    riFee(src.homestead, b('Inscripción del bien de familia', 'Registration of the family home'), { when: b('si se constituye', 'if it is set up') }),
    riFee(src.homesteadOff, b('Cancelación del bien de familia', 'Cancellation of the family home'), { when: b('si se levanta', 'if it is lifted') }),
    stampNotary(src.homestead), stampBar(src.homestead),
  ] },
  'proteccion-registral': { checked, items: [...caveat, { ...cert, when: b('en cada revisión periódica', 'at each periodic check') }] },
  'litis-tierras': { checked, items: [...landCourt,
    { ...caveat[0], when: b('si se inscribe la litis en el título', 'if the dispute is noted on the title') },
    { ...caveat[1], when: b('si se inscribe la litis en el título', 'if the dispute is noted on the title') },
  ], note: b('Las notificaciones las hace un alguacil, que es privado y cobra según el acto; la apelación paga de nuevo los mismos sellos.', 'Notices are served by a bailiff, who is private and charges by act; an appeal pays the same stamps again.') },
  'particion-inmueble': { checked, items: [stampTitle(src.partition)],
    note: b('Si los copropietarios no se ponen de acuerdo, se suman los gastos del juicio. Si uno compra la parte de los demás, se paga el 3 % de transferencia sobre lo que compra.',
      'If the co-owners cannot agree, the costs of the case are added. If one buys out the others, the 3% transfer tax is paid on what is bought.') },
  'inmueble-fallecido': { checked, items: succession, note: successionNote },
  'acta-comprobacion-inmueble': { checked, items: [
    { what: b('Traslado del notario al inmueble', 'Notary’s visit to the property'), by: 'Notario', kind: 'third', dop: 3000, src: src.notaryLaw },
    { what: b('Tiempo del notario en el lugar', 'Notary’s time on site'), by: 'Notario', kind: 'third', dop: 1000, per: b('por hora (RD$2,000 por tres horas)', 'per hour (RD$2,000 for three hours)'), src: src.notaryLaw },
  ], note: b('Son los mínimos del artículo 66 de la Ley 140-15 dentro de la jurisdicción del notario.', 'These are the minimums in article 66 of Law 140-15 within the notary’s district.') },
  alquiler: { checked, items: leaseNotary,
    note: b('Si solo se legalizan las firmas, el notario cobra según la escala de la Ley 140-15.', 'If only the signatures are legalized, the notary charges by the Law 140-15 scale.') },
  'alquiler-opcion-compra': { checked, items: leaseNotary,
    note: b('Si solo se legalizan las firmas, el notario cobra según la escala de la Ley 140-15. Al comprar se pagan el 3 % de transferencia y los cargos del Registro.', 'If only the signatures are legalized, the notary charges by the Law 140-15 scale. On purchase, the 3% transfer tax and Registry charges are paid.') },
  'prestamo-hipotecario': { checked, none: true, why: b('Es una revisión del préstamo antes de firmar. Los impuestos de inscribir la hipoteca están en el servicio de hipoteca.', 'It is a review of the loan before signing. The mortgage registration taxes are in the mortgage service.') },
  'administracion-condominio': { checked, none: true, why: ADVICE },
  'inmueble-pareja': { checked, none: true, why: ADVICE },
  // ---------- added 2026-12 ----------
  desalojo: Object.assign({}, IN_COURT, { checked }),
  inquilino: withCourt(),
  'alquiler-gestion': withCourt([], b('Las adendas y los avisos no tienen tasas del Estado; si las firmas se legalizan ante notario, este cobra según la escala de la Ley 140-15.', 'Addenda and notices carry no state fees; if signatures are certified by a notary, the notary charges by the Law 140-15 scale.')),
  'admin-propiedad': { checked, items: [
    { what: b('Honorario del notario (mínimo legal)', 'Notary fee (legal minimum)'), by: 'Notario', kind: 'third', dop: 2000, when: b('si las firmas se legalizan ante notario', 'if the signatures are certified by a notary'), src: more.notaryMin },
  ], note: b('RD$2,000 es el mínimo de la Ley 140-15 para un acto de valor indeterminado; si el contrato fija montos, el notario cobra según la escala de esa ley.', 'RD$2,000 is the Law 140-15 minimum for an act of undetermined value; if the contract sets amounts, the notary charges by that law’s scale.') },
  'proyecto-inmobiliario': { checked, items: [
    { what: b('Inscripción del fideicomiso en el Registro Mercantil', 'Recording the trust in the Mercantile Registry'), by: 'Cámara de Comercio', kind: 'state', dop: 10000, when: b('si el proyecto se hace en fideicomiso', 'if the project uses a trust'), src: more.trust },
    { ...mensuras(src.condoSurvey, b('por cada unidad funcional', 'per unit')), when: b('al constituir el condominio', 'when the condominium is set up') },
    riFee(src.condo, b('Registro del régimen de condominio', 'Registration of the condominium regime'), { when: b('al constituir el condominio', 'when the condominium is set up') }),
  ], note: b('Los permisos de construcción del ayuntamiento y del Ministerio de la Vivienda, la licencia ambiental y la comisión de la fiduciaria tienen sus propias tarifas; se las decimos antes de pagar. Cada venta a un comprador paga luego el 3 % de transferencia y los cargos del Registro.',
    'Building permits from the town hall and the Housing Ministry, the environmental licence and the trustee’s commission have their own rates; we tell you before you pay. Each sale to a buyer then pays the 3% transfer tax and Registry charges.') },
  expropiacion: withCourt(),
  'obras-publicas-terreno': withCourt(),
  'construccion-defectuosa': withCourt(NOTARY_RECORD),
  invasion: withCourt(),
  'ocupante-sin-contrato': withCourt(),
  'rescision-compra': withCourt(),
  'comprador-incumplido': withCourt(CAVEAT_IF),
  'fiador-alquiler': withCourt(),
  'reclamo-administrador': withCourt(),
  'airbnb-condominio': withCourt(),
  filtraciones: withCourt(NOTARY_RECORD),
  'obra-vecina': withCourt(NOTARY_RECORD),
  'cobro-obra': withCourt(),
  'venta-simulada-prestamo': withCourt(CAVEAT_IF),
  'comision-inmobiliaria': withCourt(),
  'estafa-inmobiliaria': withCourt(CAVEAT_IF, b('Presentar la querella ante el Ministerio Público no tiene costo.', 'Filing the criminal complaint with the Public Prosecutor is free.')),
  'avaluo-dgii': { checked, items: R['contencioso-tributario'].items, note: R['contencioso-tributario'].note },
  'expediente-rechazado-registro': { checked, items: [
    { what: b('Solicitud de reconsideración ante el Registro de Títulos', 'Request for reconsideration at the Title Registry'), by: 'Registro de Títulos', kind: 'state', dop: 0, when: b('si se pide al Registro que reconsidere su decisión', 'if the Registry is asked to reconsider its decision'), src: more.reconsideration },
  ], note: b('Si solo hay que subsanar y volver a depositar, se pagan las tasas del trámite original que falten. Si el caso sigue ante el Tribunal Superior de Tierras, se pagan los sellos de la instancia.',
    'If the file only needs correcting and refiling, any missing fees of the original procedure are paid. If the case goes on to the Higher Land Court, the filing stamps are paid.') },
  mejoras: { checked, items: [
    riFee(more.improvement, b('Inscripción de la mejora', 'Registering the improvement'), { when: IF_IMPROVEMENT }),
    stampLien(more.improvement, { when: IF_IMPROVEMENT }),
    stampNotary(more.improvement, { when: IF_IMPROVEMENT }),
    stampBar(more.improvement, { when: IF_IMPROVEMENT }),
  ], note: b('El Registro pide además el pago a la DGII del impuesto sobre la operación o la certificación de exención; su monto depende del caso y se lo calculamos antes. Si la construcción es del propio dueño del terreno, la vía y su costo se los decimos al revisar su título.',
    'The Registry also asks for the DGII tax on the transaction or an exemption certificate; the amount depends on the case and we work it out beforehand. If the owner of the land built it, we tell you the route and its cost once we review your title.') },
  'antenas-vallas-solar': { checked, items: [
    ...leaseNotary,
    stampLien(more.lease, { when: IF_LEASE_REG }),
    stampNotary(more.lease, { when: IF_LEASE_REG }),
    stampBar(more.lease, { when: IF_LEASE_REG }),
  ], note: b('Los permisos del ayuntamiento o de otras instituciones para instalar los equipos tienen sus propias tarifas; el contrato dice quién los paga.', 'Town-hall or other permits to install the equipment have their own rates; the contract says who pays them.') },
  'frente-mar-areas-protegidas': { checked, items: [cert],
    note: b('Si hace falta una certificación del Ministerio de Medio Ambiente o del ayuntamiento, su tasa la fija cada institución y se la decimos antes.', 'If a certificate from the Environment Ministry or the town hall is needed, each sets its fee and we tell you first.') },
};
