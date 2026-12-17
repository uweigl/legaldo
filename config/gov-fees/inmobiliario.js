// What the State and third parties charge on top of the firm's fee: real estate (see README.md here).
// Checked December 2026. Registry amounts are from the Registro Inmobiliario procedure sheets; taxes from the DGII.
const b = (es, en) => ({ es, en });
const RI = 'https://ri.gob.do/wp-content/uploads/Tramites/';
const LAW_30_26 = 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/Codigo%20Tributario%20y%20Leyes%20que%20lo%20modifican%20y%20complementan/30-26.pdf';
const checked = '2026-12';

const src = {
  transferTax: { t: 'Ley 173-07, art. 7; DGII, Norma General 03-24', u: 'https://dgii.gov.do/legislacion/normasGenerales/Documents/Otras%20Normas%20de%20Inter%C3%A9s/Norma%2003-24.pdf' },
  saleSheet: { t: 'Registro Inmobiliario, ficha «Transferencia por venta» (Leyes 33-91, 140-15 y 3-2019)', u: RI + 'DNRT/TRANSFERENCIA_POR_VENTA.pdf' },
  certSheet: { t: 'Registro Inmobiliario, ficha «Certificación del estado jurídico del inmueble»', u: RI + 'DNRT/CERTIFICACION_DEL_ESTADO_JURIDICO_DEL_INMUEBLE.pdf' },
  priority: { t: 'Registro Inmobiliario, ficha «Certificación con reserva de prioridad»', u: RI + 'DNRT/CERTIFICACION_CON_RESERVA_DE_PRIORIDAD.pdf' },
  mortgageSheet: { t: 'Registro Inmobiliario, ficha «Hipoteca convencional»', u: RI + 'DNRT/HIPOTECA_CONVENCIONAL.pdf' },
  cancelSheet: { t: 'Registro Inmobiliario, ficha «Cancelación de hipoteca convencional»', u: RI + 'DNRT/CANCELACION_DE_HIPOTECA_CONVENCIONAL.pdf' },
  mortgageTax: { t: 'DGII, CA332: impuesto por inscripción de hipoteca (Ley 173-07, art. 8)', u: 'https://ayuda.dgii.gov.do/conversations/fideicomiso-inmuebles-sucesiones-y-donaciones/ca332-qu-tasa-debo-pagar-por-concepto-del-impuesto-por-inscripcin-de-hipoteca/5f3c175b8cd858ce8798d341' },
  law3026: { t: 'Ley 30-26, art. 59 (texto publicado por la DGII)', u: LAW_30_26 },
  deslinde: { t: 'Registro Inmobiliario, Mensuras Catastrales, ficha «Deslinde»', u: RI + 'DNMC/DESLINDE.pdf' },
  subdivision: { t: 'Registro Inmobiliario, Mensuras Catastrales, ficha «Subdivisión»', u: RI + 'DNMC/SUBDIVISION.pdf' },
  surveyor: { t: 'Luciano’s GeoPrecision, ¿Cuánto cuesta un deslinde? Guía 2026 (agrimensor, no oficial)', u: 'https://www.lucianogeoprecision.com/articulos/cuanto-cuesta-un-deslinde-en-republica-dominicana' },
  duplicate: { t: 'Registro Inmobiliario, ficha «Duplicado por pérdida o destrucción»', u: RI + 'DNRT/DUPLICADO_O_EXTRACTO_DE_CERTIFICADO_DE_TITULO_O_CONSTANCIA_ANOTADA_POR_PERDIDA_O_DESTRUCCION.pdf' },
  easement: { t: 'Registro Inmobiliario, ficha «Servidumbre»', u: RI + 'DNRT/SERVIDUMBRE.pdf' },
  caveat: { t: 'Registro Inmobiliario, ficha «Anotación preventiva»', u: RI + 'RT/ANOTACI%C3%93N_PREVENTIVA.pdf' },
  succession: { t: 'DGII, CA417: tasa del impuesto sobre sucesiones', u: 'https://ayuda.dgii.gov.do/conversations/fideicomiso-inmuebles-sucesiones-y-donaciones/ca417-qu-tasa-debo-pagar-por-concepto-del-impuesto-sobre-sucesiones/5f3c17628cd858ce879adc89' },
  heirSheet: { t: 'Registro Inmobiliario, ficha «Transferencia por sucesión» (Leyes 33-91 y 140-15)', u: RI + 'DNRT/TRANSFERENCIA_POR_SUCESION_DE_UNICO_HEREDERO.pdf' },
  donationFamily: { t: 'DGII, CA5422: tasa del 3 % en donaciones entre familiares (Ley 30-26, art. 57)', u: 'https://ayuda.dgii.gov.do/conversations/fideicomiso-inmuebles-sucesiones-y-donaciones/ca5422-cules-actos-califican-para-que-le-sea-aplicada-la-tasa-del-3-del-impuesto-sobre-donaciones/6a501acf0748377e13038d06' },
  donation: { t: 'DGII, CA416: tasa del impuesto sobre donaciones', u: 'https://ayuda.dgii.gov.do/conversations/fideicomiso-inmuebles-sucesiones-y-donaciones/ca416-qu-tasa-debo-pagar-por-concepto-del-impuesto-sobre-donaciones/5f3c17628cd858ce879aa7b9' },
  gains: { t: 'DGII, CA810 y Ley 30-26: impuesto sobre la ganancia de capital', u: 'https://ayuda.dgii.gov.do/conversations/informacin-general/ca810-qu-tasa-debo-pagar-por-el-impuesto-sobre-la-ganancia-de-capital/5f3c17618cd858ce879a62c2' },
  jce: { t: 'JCE, servicios y requisitos del Registro Civil', u: 'https://jce.gob.do/Servicios-y-Requisitos-Registro-Civil' },
  rentBank: { t: 'Banco Agrícola, tarifas del registro de contratos de alquiler', u: 'https://bancoagricola.gob.do/productos/registro-de-contrato-de-alquileres-tarifas/' },
  notaryLaw: { t: 'Ley 140-15 del Notariado, art. 66 (texto publicado por la DGII)', u: 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/Otras%20Leyes%20de%20Inter%C3%A9s/140-15.pdf' },
};

const PROPERTY_VALUE = b('el valor del inmueble (el mayor entre el precio y la tasación de la DGII)', 'the property value (the higher of the price and the DGII appraisal)');
const PER_TITLE = b('por cada certificado de título', 'per title certificate');
const PER_PROPERTY = b('por inmueble', 'per property');

const transferTax = { what: b('Impuesto de transferencia inmobiliaria', 'Property transfer tax'), by: 'DGII', kind: 'state', pct: 3, of: PROPERTY_VALUE, src: src.transferTax };
const cert = { what: b('Certificación del estado jurídico del inmueble', 'Certificate of the property’s legal status'), by: 'Registro de Títulos', kind: 'state', dop: 1000, per: PER_PROPERTY, src: src.certSheet };
const stampTitle = (s) => ({ what: b('Cargo de la Ley 33-91 por el nuevo título', 'Law 33-91 charge for the new title'), by: 'Registro de Títulos', kind: 'state', dop: 20, per: PER_TITLE, src: s });
const stampLien = (s) => ({ what: b('Cargo de la Ley 33-91 por la inscripción', 'Law 33-91 charge for the registration'), by: 'Registro de Títulos', kind: 'state', dop: 10, per: b('por inscripción', 'per registration'), src: s });
const stampNotary = (s) => ({ what: b('Cargo de la Ley 140-15 por acto notarial', 'Law 140-15 charge per notarial act'), by: 'Colegio Dominicano de Notarios', kind: 'state', dop: 130, per: b('por cada acto notarial del expediente', 'per notarial act in the file'), src: s });
const stampBar = (s) => ({ what: b('Cargo de la Ley 3-2019 (Colegio de Abogados)', 'Law 3-2019 charge (Bar Association)'), by: 'DGII', kind: 'state', dop: 50, per: b('por cada contrato notarizado', 'per notarized contract'), src: s });
const registryStamps = (s) => [stampTitle(s), stampNotary(s), stampBar(s)];

const notaryNote = b('Los honorarios del notario que legaliza el contrato siguen la escala del artículo 66 de la Ley 140-15 y dependen del precio.',
  'The fee of the notary who legalizes the contract follows the scale in article 66 of Law 140-15 and depends on the price.');
const gainsNote = b('Si usted vende, puede deber además impuesto sobre la ganancia de capital (10 % de la ganancia si es persona física, según la Ley 30-26).',
  'If you are the seller, capital gains tax may also be due (10% of the gain for individuals, under Law 30-26).');

const sale = [transferTax, cert, ...registryStamps(src.saleSheet)];

const mortgageTax = [
  { what: b('Impuesto por inscripción de hipoteca', 'Mortgage registration tax'), by: 'DGII', kind: 'state', pct: 2, of: b('el monto de la hipoteca', 'the mortgage amount'), when: b('si se inscribe en 2026', 'if registered in 2026'), src: src.mortgageTax },
  { what: b('Impuesto por inscripción de hipoteca', 'Mortgage registration tax'), by: 'DGII', kind: 'state', pct: 1, of: b('el monto de la hipoteca', 'the mortgage amount'), when: b('si se inscribe en 2027; desde 2028 se elimina', 'if registered in 2027; abolished from 2028'), src: src.law3026 },
];
const mortgageRegistry = [
  { what: b('Certificación de registro de acreedor', 'Creditor registration certificate'), by: 'Registro de Títulos', kind: 'state', dop: 1000, per: b('por cada acreedor', 'per creditor'), src: src.mortgageSheet },
  stampLien(src.mortgageSheet), stampNotary(src.mortgageSheet), stampBar(src.mortgageSheet),
];
const cancelMortgage = { what: b('Cancelación de hipoteca en el Registro', 'Mortgage cancellation at the Registry'), by: 'Registro de Títulos', kind: 'state', dop: 1000, per: b('por hipoteca', 'per mortgage'), src: src.cancelSheet };
const cancelDeed = { what: b('Acto de cancelación del notario', 'Notary’s cancellation deed'), by: 'Notario', kind: 'third', dop: [10000, 15000], when: b('si el acreedor no lo entrega; RD$10,000 bajo firma privada, RD$15,000 auténtico', 'if the lender does not provide it; RD$10,000 private, RD$15,000 authentic'), src: src.notaryLaw };

const succession = [
  { what: b('Impuesto sobre sucesiones', 'Inheritance tax'), by: 'DGII', kind: 'state', pct: 3, of: b('el valor neto de la herencia', 'the net value of the estate'), src: src.succession },
  { what: b('Acta de defunción', 'Death certificate'), by: 'JCE', kind: 'state', dop: 600, per: b('por acta', 'per certificate'), src: src.jce },
  stampTitle(src.heirSheet), stampNotary(src.heirSheet),
];
const successionNote = b('La DGII cobra recargos e intereses si la declaración se presenta tarde. La determinación de herederos la hace el tribunal o un notario; sus gastos de notario y alguacil dependen del número de herederos.',
  'The DGII adds surcharges and interest if the return is filed late. Heirs are determined by the court or a notary; notary and bailiff costs depend on the number of heirs.');

const rentRegistry = { what: b('Registro del contrato de alquiler', 'Registration of the lease'), by: 'Banco Agrícola', kind: 'state', dop: 0, src: src.rentBank };
const rentCert = { what: b('Certificación de pago o de cumplimiento', 'Certificate of payment or compliance'), by: 'Banco Agrícola', kind: 'state', dop: 200, when: b('si hay que reclamar al inquilino', 'if the tenant has to be pursued'), src: src.rentBank };

const surveyor = { what: b('Agrimensor (mensura y planos)', 'Surveyor (survey and plans)'), by: 'Agrimensor', kind: 'third', dop: [40000, 75000], per: b('para un solar urbano de 300 a 500 m²', 'for an urban lot of 300 to 500 m²'), src: src.surveyor };
const providerNote = b('El agrimensor es un profesional privado: su precio varía según el tamaño y la ubicación del terreno; terrenos mayores cuestan más.',
  'The surveyor is a private professional: the price varies with the size and location of the land; larger plots cost more.');

const ADVICE = b('Es asesoría y revisión: no hay tasas del Estado ni pagos a terceros.', 'It is advice and review: there are no government fees or third-party costs.');

module.exports = {
  titulo: { checked, items: [cert] },
  'due-diligence-terreno': { checked, items: [cert],
    note: b('Si hace falta una certificación de uso de suelo del ayuntamiento, su tasa la fija cada municipio.', 'If a zoning certificate from the town hall is needed, each municipality sets its fee.') },
  'turismo-inmobiliario': { checked, items: [cert],
    note: b('Si luego compra, se suma el 3 % del impuesto de transferencia y los cargos del Registro.', 'If you then buy, the 3% transfer tax and the Registry charges are added.') },
  'certificacion-inmueble': { checked, items: [cert,
    { what: b('Certificación con reserva de prioridad', 'Certificate with priority reservation'), by: 'Registro de Títulos', kind: 'state', dop: 5000, per: PER_PROPERTY, when: b('si se pide en lugar de la simple', 'if requested instead of the plain one'), src: src.priority },
    { what: b('Ventanilla exprés', 'Express window'), by: 'Registro de Títulos', kind: 'state', dop: 1000, when: b('si se pide urgente', 'if requested urgently'), src: src.certSheet },
  ] },
  compraventa: { checked, items: sale, note: { es: notaryNote.es + ' ' + gainsNote.es, en: notaryNote.en + ' ' + gainsNote.en } },
  'compra-extranjeros': { checked, items: sale, note: notaryNote },
  'venta-no-transferida': { checked, items: sale,
    note: b('Si el impuesto no se pagó a tiempo, la DGII puede cobrar recargos e intereses desde la fecha de la venta.', 'If the tax was not paid on time, the DGII may charge surcharges and interest from the date of the sale.') },
  'inmueble-hipotecado-venta': { checked, items: [...sale, cancelMortgage, cancelDeed], note: notaryNote },
  'ganancia-capital-inmueble': { checked, items: [
    { what: b('Impuesto sobre la ganancia de capital', 'Capital gains tax'), by: 'DGII', kind: 'state', pct: 10, of: b('la ganancia (precio de venta menos costo ajustado)', 'the gain (sale price minus adjusted cost)'), when: b('si vende una persona física (Ley 30-26)', 'if the seller is an individual (Law 30-26)'), src: src.gains },
    { what: b('Impuesto sobre la ganancia de capital', 'Capital gains tax'), by: 'DGII', kind: 'state', pct: 27, of: b('la ganancia', 'the gain'), when: b('si vende una empresa con actividad comercial', 'if the seller is a trading company'), src: src.gains },
  ], note: b('Están exentas la vivienda habitual de mayores de 65 años y la vivienda habitual cuyo precio se reinvierte en otra en seis meses.', 'Exempt: the main home of sellers over 65, and a main home whose price is reinvested in another within six months.') },
  'donacion-inmueble': { checked, items: [
    { what: b('Impuesto sobre donaciones', 'Gift tax'), by: 'DGII', kind: 'state', pct: 3, of: PROPERTY_VALUE, when: b('a hijos, cónyuge o hermanos', 'to children, spouse or siblings'), src: src.donationFamily },
    { what: b('Impuesto sobre donaciones', 'Gift tax'), by: 'DGII', kind: 'state', pct: 27, of: PROPERTY_VALUE, when: b('a otras personas', 'to anyone else'), src: src.donation },
    ...registryStamps(src.saleSheet),
  ] },
  hipoteca: { checked, items: [...mortgageTax, ...mortgageRegistry,
    { ...cancelMortgage, when: b('si se cancela una hipoteca pagada', 'if a paid-off mortgage is cancelled') }],
    note: b('Los préstamos de vivienda de bancos por debajo del tope que la DGII ajusta cada año están exentos del impuesto.', 'Bank home loans below the cap the DGII adjusts each year are exempt from the tax.') },
  'limpieza-titulo': { checked, items: [{ ...cancelMortgage, what: b('Cancelación de cada carga en el Registro', 'Cancellation of each charge at the Registry'), per: b('por carga', 'per charge') }, stampNotary(src.cancelSheet), stampBar(src.cancelSheet), cancelDeed] },
  deslinde: { checked, items: [
    { what: b('Tasa de Mensuras Catastrales', 'Cadastral Survey fee'), by: 'Mensuras Catastrales', kind: 'state', dop: 1000, per: b('por cada parcela resultante', 'per resulting parcel'), src: src.deslinde },
    surveyor, stampTitle(src.saleSheet),
  ], note: { es: providerNote.es + ' También se paga la publicación del aviso en un periódico, según la tarifa del diario.', en: providerNote.en + ' The notice in a newspaper is also paid, at the newspaper’s rate.' } },
  subdivision: { checked, items: [
    { what: b('Tasa de Mensuras Catastrales', 'Cadastral Survey fee'), by: 'Mensuras Catastrales', kind: 'state', dop: 1000, per: b('por cada parcela resultante', 'per resulting parcel'), src: src.subdivision },
    stampTitle(src.saleSheet),
  ], note: b('El agrimensor cotiza según el número de lotes y el terreno. Una urbanización necesita además los permisos del ayuntamiento y del Ministerio de la Vivienda, con sus propias tasas.',
    'The surveyor quotes by the number of lots and the land. A housing development also needs town-hall and Housing Ministry permits, with their own fees.') },
  'duplicado-titulo': { checked, items: [
    { what: b('Expedición del duplicado del título', 'Issue of the duplicate title'), by: 'Registro de Títulos', kind: 'state', dop: 4000, per: b('la primera vez', 'the first time'), src: src.duplicate },
    stampTitle(src.duplicate), stampNotary(src.duplicate),
  ], note: b('Se publica un aviso en un periódico de circulación nacional; su costo depende del diario.', 'A notice is published in a national newspaper; its cost depends on the newspaper.') },
  servidumbre: { checked, items: [
    { what: b('Inscripción de la servidumbre', 'Registration of the easement'), by: 'Registro de Títulos', kind: 'state', dop: 1000, src: src.easement },
    stampLien(src.easement), stampNotary(src.easement), stampBar(src.easement),
  ], note: b('Si la servidumbre se discute ante el tribunal, los gastos del juicio se suman.', 'If the easement is disputed in court, the costs of the case are added.') },
  'proteccion-registral': { checked, items: [
    { what: b('Anotación preventiva u oposición', 'Caveat or objection'), by: 'Registro de Títulos', kind: 'state', dop: 1000, per: PER_PROPERTY, src: src.caveat },
    { what: b('Cargo de la Ley 3-2019 (Colegio de Abogados)', 'Law 3-2019 charge (Bar Association)'), by: 'DGII', kind: 'state', dop: 50, src: src.caveat },
    { ...cert, when: b('en cada revisión periódica', 'at each periodic check') },
  ] },
  'inmueble-fallecido': { checked, items: succession, note: successionNote },
  alquiler: { checked, items: [rentRegistry],
    note: b('Si las firmas se legalizan ante notario, sus honorarios siguen la escala de la Ley 140-15.', 'If the signatures are legalized by a notary, the fee follows the Law 140-15 scale.') },
  'alquiler-opcion-compra': { checked, items: [rentRegistry],
    note: b('Si las firmas se legalizan ante notario, sus honorarios siguen la escala de la Ley 140-15. Al comprar se pagan el 3 % de transferencia y los cargos del Registro.', 'If the signatures are legalized by a notary, the fee follows the Law 140-15 scale. On purchase, the 3% transfer tax and Registry charges are paid.') },
  'registro-alquiler': { checked, items: [rentRegistry, rentCert] },
  'alquiler-registro-deposito': { checked, items: [rentRegistry, rentCert] },
  'prestamo-hipotecario': { checked, none: true, why: b('Es una revisión del préstamo antes de firmar. Los impuestos de inscribir la hipoteca están en el servicio de hipoteca.', 'It is a review of the loan before signing. The mortgage registration taxes are in the mortgage service.') },
  'administracion-condominio': { checked, none: true, why: ADVICE },
  'inmueble-pareja': { checked, none: true, why: ADVICE },
};
