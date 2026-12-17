// What the State and third parties charge on top of the firm's fee: wills, estates and planning (see README.md here).
// Checked December 2026. Taxes from the DGII; notary fees from the legal tariff in article 66 of Law 140-15.
const b = (es, en) => ({ es, en });
const RI = 'https://ri.gob.do/wp-content/uploads/Tramites/';
const checked = '2026-12';

const src = {
  notaryLaw: { t: 'Ley 140-15 del Notariado, art. 66 (texto publicado por la DGII)', u: 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/Otras%20Leyes%20de%20Inter%C3%A9s/140-15.pdf' },
  apostille: { t: 'MIREX, apostillas y legalizaciones (guía de usuario)', u: 'https://servicios360.mirex.gob.do/apostillas-legalizaciones/' },
  succession: { t: 'DGII, CA417: tasa del impuesto sobre sucesiones', u: 'https://ayuda.dgii.gov.do/conversations/fideicomiso-inmuebles-sucesiones-y-donaciones/ca417-qu-tasa-debo-pagar-por-concepto-del-impuesto-sobre-sucesiones/5f3c17628cd858ce879adc89' },
  heirSheet: { t: 'Registro Inmobiliario, ficha «Transferencia por sucesión» (Leyes 33-91 y 140-15)', u: RI + 'DNRT/TRANSFERENCIA_POR_SUCESION_DE_UNICO_HEREDERO.pdf' },
  saleSheet: { t: 'Registro Inmobiliario, ficha «Transferencia por venta» (Leyes 33-91, 140-15 y 3-2019)', u: RI + 'DNRT/TRANSFERENCIA_POR_VENTA.pdf' },
  jce: { t: 'JCE, servicios y requisitos del Registro Civil', u: 'https://jce.gob.do/Servicios-y-Requisitos-Registro-Civil' },
  donationFamily: { t: 'DGII, CA5422: tasa del 3 % en donaciones entre familiares (Ley 30-26, art. 57)', u: 'https://ayuda.dgii.gov.do/conversations/fideicomiso-inmuebles-sucesiones-y-donaciones/ca5422-cules-actos-califican-para-que-le-sea-aplicada-la-tasa-del-3-del-impuesto-sobre-donaciones/6a501acf0748377e13038d06' },
  donation: { t: 'DGII, CA416: tasa del impuesto sobre donaciones', u: 'https://ayuda.dgii.gov.do/conversations/fideicomiso-inmuebles-sucesiones-y-donaciones/ca416-qu-tasa-debo-pagar-por-concepto-del-impuesto-sobre-donaciones/5f3c17628cd858ce879aa7b9' },
};

const will = { what: b('Honorarios del notario por el testamento', 'Notary’s fee for the will'), by: 'Notario', kind: 'third', dop: 15000,
  per: b('como mínimo, en la notaría; fuera de ella, mínimo RD$20,000; sube según el valor de los bienes', 'minimum, at the notary’s office; elsewhere, minimum RD$20,000; more with the value of the assets'), src: src.notaryLaw };
const willNote = b('La Ley 140-15 fija el mínimo que debe cobrar el notario; no se puede pactar menos.', 'Law 140-15 sets the minimum the notary must charge; a lower fee cannot be agreed.');

const PER_TITLE = b('por cada certificado de título', 'per title certificate');
const estateTax = { what: b('Impuesto sobre sucesiones', 'Inheritance tax'), by: 'DGII', kind: 'state', pct: 3, of: b('el valor neto de la herencia', 'the net value of the estate'), src: src.succession };
const deathCert = { what: b('Acta de defunción', 'Death certificate'), by: 'JCE', kind: 'state', dop: 600, per: b('por acta', 'per certificate'), src: src.jce };
const titleStamp = (s, when) => ({ what: b('Cargo de la Ley 33-91 por el nuevo título', 'Law 33-91 charge for the new title'), by: 'Registro de Títulos', kind: 'state', dop: 20, per: PER_TITLE, ...(when ? { when } : {}), src: s });
const notaryStamp = (s, when) => ({ what: b('Cargo de la Ley 140-15 por acto notarial', 'Law 140-15 charge per notarial act'), by: 'Colegio Dominicano de Notarios', kind: 'state', dop: 130, per: b('por cada acto notarial del expediente', 'per notarial act in the file'), ...(when ? { when } : {}), src: s });
const IF_PROPERTY = b('si hay inmuebles', 'if there is real estate');
const successionNote = b('La DGII cobra recargos e intereses si la declaración se presenta tarde. La determinación de herederos la hace el tribunal o un notario; sus gastos de notario y alguacil dependen del número de herederos.',
  'The DGII adds surcharges and interest if the return is filed late. Heirs are determined by the court or a notary; notary and bailiff costs depend on the number of heirs.');
const estate = [estateTax, deathCert, titleStamp(src.heirSheet, IF_PROPERTY), notaryStamp(src.heirSheet, IF_PROPERTY)];
const estateHome = [estateTax, deathCert, titleStamp(src.heirSheet), notaryStamp(src.heirSheet)];

module.exports = {
  testamento: { checked, items: [will], note: willNote },
  'legado-benefico': { checked, items: [will], note: willNote },
  'tutor-para-hijos': { checked, items: [will], note: willNote },
  poder: { checked, items: [
    { what: b('Legalización de firma del notario', 'Notary’s legalization of the signature'), by: 'Notario', kind: 'third', dop: 2000, per: b('por poder', 'per power of attorney'), src: src.notaryLaw },
    { what: b('Apostilla', 'Apostille'), by: 'MIREX', kind: 'state', dop: 620, when: b('si el poder se usará fuera del país', 'if the power will be used abroad'), src: src.apostille },
  ], note: b('Si lo firma en un consulado dominicano, el consulado cobra US$100 por el poder (tasas consulares de MIREX) en lugar del notario.', 'If you sign it at a Dominican consulate, the consulate charges US$100 for the power (MIREX consular fees) instead of the notary.') },
  sucesion: { checked, items: estate, note: successionNote },
  'sucesion-antigua': { checked, items: estate, note: b('En sucesiones antiguas la DGII suele cobrar recargos e intereses por los años de atraso, y hay que declarar cada fallecimiento de la cadena. La determinación de herederos la hace el tribunal o un notario.',
    'In old estates the DGII usually charges surcharges and interest for the years of delay, and each death in the chain must be declared. Heirs are determined by the court or a notary.') },
  'impuesto-sucesoral': { checked, items: [estateTax], note: b('La DGII cobra recargos e intereses si la declaración se presenta tarde.', 'The DGII adds surcharges and interest if the return is filed late.') },
  'traspaso-inmueble-heredado': { checked, items: estateHome, note: successionNote },
  'bienes-fallecido': { checked, items: [deathCert, estateTax],
    note: b('Bancos, aseguradoras y AFP suelen pedir la certificación de la DGII de que el impuesto sucesoral se pagó o no aplica.', 'Banks, insurers and pension funds usually ask for the DGII certificate that the inheritance tax was paid or does not apply.') },
  donacion: { checked, items: [
    { what: b('Impuesto sobre donaciones', 'Gift tax'), by: 'DGII', kind: 'state', pct: 3, of: b('el valor de lo donado', 'the value of the gift'), when: b('a hijos, cónyuge o hermanos', 'to children, spouse or siblings'), src: src.donationFamily },
    { what: b('Impuesto sobre donaciones', 'Gift tax'), by: 'DGII', kind: 'state', pct: 27, of: b('el valor de lo donado', 'the value of the gift'), when: b('a otras personas', 'to anyone else'), src: src.donation },
    titleStamp(src.saleSheet, b('si se dona un inmueble', 'if real estate is donated')),
    notaryStamp(src.saleSheet, b('si se dona un inmueble', 'if real estate is donated')),
  ] },
  beneficiarios: { checked, none: true, why: b('Es una revisión de sus pólizas y cuentas: cambiar un beneficiario no tiene tasas del Estado.', 'It is a review of your policies and accounts: changing a beneficiary has no government fees.') },
  'conyuge-sobreviviente': { checked, none: true, why: b('Es asesoría sobre sus derechos: no hay tasas del Estado ni pagos a terceros. Si luego se hace la sucesión, se aplican sus costos.', 'It is advice on your rights: there are no government fees or third-party costs. If the estate is then settled, its costs apply.') },
};
