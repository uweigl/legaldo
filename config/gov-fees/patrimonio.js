// What the State and third parties charge on top of the firm's fee: wills, estates and planning (see README.md here).
// Verified December 2026: taxes from the laws as published by the DGII (Leyes 2569-50 and 30-26) and its donations page;
// notary fees from the legal tariff in article 66 of Law 140-15; Registry charges from the Registro Inmobiliario sheets.
const b = (es, en) => ({ es, en });
const RI = 'https://ri.gob.do/wp-content/uploads/Tramites/';
const DGII_LAWS = 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/';
const checked = '2026-12';

const src = {
  notaryLaw: { t: 'Ley 140-15 del Notariado, art. 66 (texto publicado por la DGII)', u: DGII_LAWS + 'Otras%20Leyes%20de%20Inter%C3%A9s/140-15.pdf' },
  apostille: { t: 'MIREX, guía de usuario de apostilla y legalización: RD$620 por documento', u: 'https://servicios.mirex.gob.do/assets/guia-usuario-apostilla-legalizacion-documentos.pdf' },
  estateLaw: { t: 'Ley 2569-50 de Sucesiones y Donaciones, art. 6 (texto publicado por la DGII)', u: DGII_LAWS + 'Otras%20Leyes%20de%20Inter%C3%A9s/25-69.pdf' },
  law3026: { t: 'Ley 30-26 (texto publicado por la DGII)', u: DGII_LAWS + 'Codigo%20Tributario%20y%20Leyes%20que%20lo%20modifican%20y%20complementan/30-26.pdf' },
  donation: { t: 'DGII, Impuesto sobre Donaciones: 27 % del valor donado', u: 'https://dgii.gov.do/cicloContribuyente/obligacionesTributarias/principalesImpuestos/Paginas/impuestosDonaciones.aspx' },
  jce: { t: 'JCE, servicios y requisitos del Registro Civil', u: 'https://jce.gob.do/Servicios-y-Requisitos-Registro-Civil' },
  landCourt: { t: 'Registro Inmobiliario, trámites y requisitos de los Tribunales de Tierras', u: 'https://ri.gob.do/?page_id=419' },
  heirSheet: { t: 'Registro Inmobiliario, ficha «Transferencia por sucesión»', u: RI + 'DNRT/TRANSFERENCIA_POR_SUCESION_DE_UNICO_HEREDERO.pdf' },
  partition: { t: 'Registro Inmobiliario, ficha «Partición civil»', u: RI + 'DNRT/PARTICION_CIVIL.pdf' },
  donationSheet: { t: 'Registro Inmobiliario, ficha «Transferencia por donación»', u: RI + 'DNRT/TRANSFERENCIA_POR_DONACION.pdf' },
  trustSheet: { t: 'Registro Inmobiliario, ficha «Constitución de fideicomiso»', u: RI + 'DNRT/CONSTITUCION_DE_FIDEICOMISO.pdf' },
};

const will = { what: b('Honorarios del notario por el testamento', 'Notary’s fee for the will'), by: 'Notario', kind: 'third', dop: 15000,
  per: b('como mínimo, en la notaría; fuera de ella, mínimo RD$20,000; sube según el valor de los bienes', 'minimum, at the notary’s office; elsewhere, minimum RD$20,000; more with the value of the assets'), src: src.notaryLaw };
const willNote = b('La Ley 140-15 fija el mínimo que debe cobrar el notario; no se puede pactar menos.', 'Law 140-15 sets the minimum the notary must charge; a lower fee cannot be agreed.');
const powerSign = { what: b('Legalización de firma del notario', 'Notary’s legalization of the signature'), by: 'Notario', kind: 'third', dop: 2000, per: b('por poder', 'per power of attorney'), src: src.notaryLaw };
const apostille = { what: b('Apostilla', 'Apostille'), by: 'MIREX', kind: 'state', dop: 620, when: b('si el poder se usará fuera del país', 'if the power will be used abroad'), src: src.apostille };
const openAct = (what, per) => ({ what, by: 'Notario', kind: 'third', dop: 2000, ...(per ? { per } : {}), src: src.notaryLaw });
const directive = openAct(b('Honorarios del notario por el acto de voluntad anticipada', 'Notary’s fee for the advance directive'), b('como mínimo (acto sin valor determinado)', 'minimum (act of no set value)'));

const PER_TITLE = b('por cada certificado de título', 'per title certificate');
const IF_PROPERTY = b('si hay inmuebles', 'if there is real estate');
const estateTax = { what: b('Impuesto sobre sucesiones', 'Inheritance tax'), by: 'DGII', kind: 'state', pct: 3, of: b('el valor neto de la herencia', 'the net value of the estate'), src: src.estateLaw };
const deathCert = { what: b('Acta de defunción', 'Death certificate'), by: 'JCE', kind: 'state', dop: 600, per: b('por acta', 'per certificate'), src: src.jce };
const titleStamp = (s, when) => ({ what: b('Cargo de la Ley 33-91 por el nuevo título', 'Law 33-91 charge for the new title'), by: 'Registro de Títulos', kind: 'state', dop: 20, per: PER_TITLE, ...(when ? { when } : {}), src: s });
const lienStamp = (s, when) => ({ what: b('Cargo de la Ley 33-91 por la inscripción', 'Law 33-91 charge for the registration'), by: 'Registro de Títulos', kind: 'state', dop: 10, per: b('por inscripción', 'per registration'), ...(when ? { when } : {}), src: s });
const notaryStamp = (s, when) => ({ what: b('Cargo de la Ley 140-15 por acto notarial', 'Law 140-15 charge per notarial act'), by: 'Colegio Dominicano de Notarios', kind: 'state', dop: 130, per: b('por cada acto notarial del expediente', 'per notarial act in the file'), ...(when ? { when } : {}), src: s });
const barStamp = (s, when) => ({ what: b('Cargo de la Ley 3-2019 (Colegio de Abogados)', 'Law 3-2019 charge (Bar Association)'), by: 'DGII', kind: 'state', dop: 50, per: b('por cada contrato notarizado', 'per notarized contract'), ...(when ? { when } : {}), src: s });
const IN_LAND_COURT = b('si los herederos se determinan ante el Tribunal de Tierras', 'if the heirs are determined at the Land Court');
const landCourt = [
  { what: b('Sello de la Ley 91 (Colegio de Abogados) para la instancia', 'Law 91 stamp (Bar Association) for the filing'), by: 'DGII', kind: 'state', dop: 50, when: IN_LAND_COURT, src: src.landCourt },
  { what: b('Sello de la Ley 33-91 para la instancia', 'Law 33-91 stamp for the filing'), by: 'DGII', kind: 'state', dop: 5, when: IN_LAND_COURT, src: src.landCourt },
];
const exempt = b('Según la Ley 30-26 no pagan impuesto las herencias de menos de RD$1 millón, o de menos de RD$2 millones entre parientes en línea directa, como padres, hijos y nietos (montos ajustados por inflación).',
  'Under Law 30-26, estates under RD$1 million, or under RD$2 million between direct-line relatives such as parents, children and grandchildren (amounts adjusted for inflation), pay no tax.');
const late = b('La DGII cobra recargos e intereses si la declaración se presenta tarde.', 'The DGII adds surcharges and interest if the return is filed late.');
const join = (...xs) => ({ es: xs.map((x) => x.es).join(' '), en: xs.map((x) => x.en).join(' ') });
const successionNote = join(exempt, late, b('Si los herederos se determinan ante notario, sus honorarios y los del alguacil dependen del número de herederos.', 'If the heirs are determined before a notary, the notary and bailiff costs depend on the number of heirs.'));
const estate = [estateTax, deathCert, titleStamp(src.heirSheet, IF_PROPERTY), lienStamp(src.heirSheet, IF_PROPERTY), ...landCourt];
const estateHome = [estateTax, deathCert, titleStamp(src.heirSheet), lienStamp(src.heirSheet), ...landCourt];

module.exports = {
  testamento: { checked, items: [will], note: willNote },
  'legado-benefico': { checked, items: [will], note: join(willNote, b('Los legados a instituciones de caridad o de utilidad pública reconocidas por el Estado no pagan impuesto sucesoral.', 'Bequests to charities or public-benefit institutions recognized by the State pay no inheritance tax.')) },
  'tutor-para-hijos': { checked, items: [will], note: willNote },
  'fideicomiso-testamentario': { checked, items: [will], note: b('El fideicomiso se deja en el testamento; los costos de registrar los bienes en el fideicomiso se pagan cuando se ejecuta.', 'The trust is set up in the will; the costs of registering the assets in the trust are paid when it is carried out.') },
  poder: { checked, items: [powerSign, apostille],
    note: b('Si el poder fija valores (por ejemplo, el precio de una venta), el notario cobra según la escala de la Ley 140-15.', 'If the power sets amounts (for example, a sale price), the notary charges by the Law 140-15 scale.') },
  'revocacion-poder': { checked, items: [openAct(b('Honorarios del notario por el acto de revocación', 'Notary’s fee for the revocation deed'), b('como mínimo', 'minimum'))],
    note: b('La revocación se notifica al apoderado por alguacil, que es privado y cobra según el acto.', 'The revocation is served on the agent by a bailiff, who is private and charges per act.') },
  'voluntad-anticipada': { checked, items: [directive], note: willNote },
  'plan-patrimonial': { checked, items: [will, powerSign, directive], note: willNote },
  'planificacion-mayores': { checked, items: [powerSign, directive], note: willNote },
  fideicomiso: { checked, items: [
    titleStamp(src.trustSheet, b('si se aportan inmuebles', 'if real estate is contributed')),
    notaryStamp(src.trustSheet, b('si se aportan inmuebles', 'if real estate is contributed')),
    barStamp(src.trustSheet, b('si se aportan inmuebles', 'if real estate is contributed')),
  ], note: b('Para pasar inmuebles al fideicomiso, el Registro pide el pago del impuesto de transferencia de la DGII o su exención; se lo calculamos antes. La fiduciaria cobra su propia comisión.',
    'To move real estate into the trust, the Registry asks for the DGII transfer tax or its exemption; we work it out beforehand. The trust company charges its own fee.') },
  sucesion: { checked, items: estate, note: successionNote },
  'sucesion-antigua': { checked, items: estate, note: b('En sucesiones antiguas la DGII suele cobrar recargos e intereses por los años de atraso, y hay que declarar cada fallecimiento de la cadena.',
    'In old estates the DGII usually charges surcharges and interest for the years of delay, and each death in the chain must be declared.') },
  'impuesto-sucesoral': { checked, items: [estateTax,
    { what: b('Impuesto sobre donaciones', 'Gift tax'), by: 'DGII', kind: 'state', pct: 27, of: b('el valor de lo donado', 'the value of the gift'), when: b('si lo que se declara es una donación', 'if what is filed is a gift'), src: src.donation }],
    note: join(exempt, late) },
  'traspaso-inmueble-heredado': { checked, items: estateHome, note: successionNote },
  'particion-amigable': { checked, items: [estateTax, titleStamp(src.partition, IF_PROPERTY)],
    note: b('El impuesto sucesoral se paga una sola vez: si ya se pagó, no se repite. Si el acuerdo se firma ante notario, sus honorarios siguen la escala de la Ley 140-15 según el valor.',
      'The inheritance tax is paid only once: if it was already paid, it is not repeated. If the agreement is signed before a notary, the fee follows the Law 140-15 scale by value.') },
  'particion-judicial': { checked, items: [titleStamp(src.partition, IF_PROPERTY)],
    note: b('Si el tribunal encarga la venta y partición a un notario, este cobra por tramos sobre el valor: 8 % hasta RD$300,000, 6 % hasta RD$1 millón, 4 % hasta RD$2 millones, 2 % hasta RD$5 millones y 1 % por encima (Ley 140-15, art. 66). El impuesto sucesoral se paga si aún no se pagó.',
      'If the court entrusts the sale and partition to a notary, the notary charges by bands on the value: 8% up to RD$300,000, 6% up to RD$1 million, 4% up to RD$2 million, 2% up to RD$5 million and 1% above (Law 140-15, art. 66). The inheritance tax is paid if not yet paid.') },
  'inventario-sellos': { checked, items: [
    { what: b('Inventario del notario', 'Notary’s inventory'), by: 'Notario', kind: 'third', dop: 2000, per: b('por cada sesión de tres horas', 'per three-hour session'), src: src.notaryLaw },
    { what: b('Traslado del notario', 'Notary’s travel'), by: 'Notario', kind: 'third', dop: 3000, src: src.notaryLaw },
  ], note: b('Son los mínimos del artículo 66 de la Ley 140-15. La fijación de sellos la ordena el juez de paz.', 'These are the minimums in article 66 of Law 140-15. The sealing is ordered by the justice of the peace.') },
  'bienes-fallecido': { checked, items: [deathCert, estateTax],
    note: join(b('Los seguros de vida del fallecido no pagan impuesto sucesoral. Bancos y aseguradoras suelen pedir la certificación de la DGII de que el impuesto se pagó o no aplica.', 'The deceased’s life insurance pays no inheritance tax. Banks and insurers usually ask for the DGII certificate that the tax was paid or does not apply.'), exempt) },
  donacion: { checked, items: [
    { what: b('Impuesto sobre donaciones', 'Gift tax'), by: 'DGII', kind: 'state', pct: 3, of: b('el valor de lo donado', 'the value of the gift'), when: b('a hijos o nietos, entre esposos o entre hermanos (Ley 30-26, art. 57)', 'to children or grandchildren, between spouses or between siblings (Law 30-26, art. 57)'), src: src.law3026 },
    { what: b('Impuesto sobre donaciones', 'Gift tax'), by: 'DGII', kind: 'state', pct: 27, of: b('el valor de lo donado', 'the value of the gift'), when: b('a otras personas', 'to anyone else'), src: src.donation },
    titleStamp(src.donationSheet, b('si se dona un inmueble', 'if real estate is donated')),
    lienStamp(src.donationSheet, b('si se dona un inmueble', 'if real estate is donated')),
    notaryStamp(src.donationSheet, b('si se dona un inmueble', 'if real estate is donated')),
    barStamp(src.donationSheet, b('si se dona un inmueble', 'if real estate is donated')),
  ], note: b('Las donaciones a instituciones de caridad reconocidas por el Estado y las que crean un bien de familia no pagan el impuesto.', 'Gifts to charities recognized by the State and gifts that set up a family home pay no tax.') },
  beneficiarios: { checked, none: true, why: b('Es una revisión de sus pólizas y cuentas: cambiar un beneficiario no tiene tasas del Estado.', 'It is a review of your policies and accounts: changing a beneficiary has no government fees.') },
  'conyuge-sobreviviente': { checked, none: true, why: b('Es asesoría sobre sus derechos: no hay tasas del Estado ni pagos a terceros. Si luego se hace la sucesión, se aplican sus costos.', 'It is advice on your rights: there are no government fees or third-party costs. If the estate is then settled, its costs apply.') },
};
