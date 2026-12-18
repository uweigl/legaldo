// What the State and third parties charge on top of the firm's fee: wills, estates and planning (see README.md here).
// Verified December 2026: taxes from the laws as published by the DGII (Leyes 2569-50 and 30-26) and its donations page;
// notary fees from the legal tariff in article 66 of Law 140-15; Registry charges from the Registro Inmobiliario sheets.
const b = (es, en, de) => (de ? { es, en, de } : { es, en });
const RI = 'https://ri.gob.do/wp-content/uploads/Tramites/';
const DGII_LAWS = 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/';
const checked = '2026-12';

const src = {
  notaryLaw: { t: 'Ley 140-15 del Notariado, art. 66 (texto publicado por la DGII)', u: DGII_LAWS + 'Otras%20Leyes%20de%20Inter%C3%A9s/140-15.pdf' },
  estateLaw: { t: 'Ley 2569-50 de Sucesiones y Donaciones, art. 6 (texto publicado por la DGII)', u: DGII_LAWS + 'Otras%20Leyes%20de%20Inter%C3%A9s/25-69.pdf' },
  law3026: { t: 'Ley 30-26 (texto publicado por la DGII)', u: DGII_LAWS + 'Codigo%20Tributario%20y%20Leyes%20que%20lo%20modifican%20y%20complementan/30-26.pdf' },
  donation: { t: 'DGII, Impuesto sobre Donaciones: 27 % del valor donado', u: 'https://dgii.gov.do/cicloContribuyente/obligacionesTributarias/principalesImpuestos/Paginas/impuestosDonaciones.aspx' },
  jce: { t: 'JCE, servicios y requisitos del Registro Civil', u: 'https://jce.gob.do/Servicios-y-Requisitos-Registro-Civil' },
  landCourt: { t: 'Registro Inmobiliario, trámites y requisitos de los Tribunales de Tierras', u: 'https://ri.gob.do/?page_id=419' },
  heirSheet: { t: 'Registro Inmobiliario, ficha «Transferencia por sucesión»', u: RI + 'DNRT/TRANSFERENCIA_POR_SUCESION_DE_UNICO_HEREDERO.pdf' },
  partition: { t: 'Registro Inmobiliario, ficha «Partición civil»', u: RI + 'DNRT/PARTICION_CIVIL.pdf' },
  donationSheet: { t: 'Registro Inmobiliario, ficha «Transferencia por donación»', u: RI + 'DNRT/TRANSFERENCIA_POR_DONACION.pdf' },
  trustSheet: { t: 'Registro Inmobiliario, ficha «Constitución de fideicomiso»', u: RI + 'DNRT/CONSTITUCION_DE_FIDEICOMISO.pdf' },
  certSheet: { t: 'Registro Inmobiliario, ficha «Certificación del estado jurídico del inmueble»', u: RI + 'DNRT/CERTIFICACION_DEL_ESTADO_JURIDICO_DEL_INMUEBLE.pdf' },
  caveatSheet: { t: 'Registro Inmobiliario, ficha «Anotación preventiva y su renovación»', u: RI + 'DNRT/ANOTACION_PREVENTIVA_Y_O_RENOVACION_DE_ANOTACION_PREVENTIVA.pdf' },
  saleSheet: { t: 'Registro Inmobiliario, ficha «Transferencia por venta»', u: RI + 'DNRT/TRANSFERENCIA_POR_VENTA.pdf' },
  transferTax: { t: 'Ley 173-07, art. 7 (modifica el art. 20 de la Ley 288-04): 3 % sobre transferencias inmobiliarias', u: DGII_LAWS + 'Codigo%20Tributario%20y%20Leyes%20que%20lo%20modifican%20y%20complementan/173-07.pdf' },
  jceFees: { t: 'JCE, Resolución 9-2025 sobre las tasas de sus servicios, modificada por la 14-2025', u: 'https://jce.gob.do/portaltransparencia/Repositorio/Actas-y-resoluciones-del-Pleno?EntryId=31945&Command=Core_Download' },
  camara: { t: 'Cámara de Comercio y Producción de Santo Domingo, tarifario del Registro Mercantil (Fedocámaras, vigente desde el 1 de diciembre de 2022)', u: 'https://www.camarasantodomingo.do/assets/documents/tarifario-registro-mercantil-2024.pdf' },
};

const will = { what: b('Honorarios del notario por el testamento', 'Notary’s fee for the will', 'Notarhonorar für das Testament'), by: 'Notario', kind: 'third', dop: 15000,
  per: b('como mínimo, en la notaría; fuera de ella, mínimo RD$20,000; sube según el valor de los bienes', 'minimum, at the notary’s office; elsewhere, minimum RD$20,000; more with the value of the assets', 'mindestens, in der Kanzlei des Notars; außerhalb mindestens RD$20,000; mehr je nach Vermögenswert'), src: src.notaryLaw };
const willNote = b('La Ley 140-15 fija el mínimo que debe cobrar el notario; no se puede pactar menos.', 'Law 140-15 sets the minimum the notary must charge; a lower fee cannot be agreed.', 'Die Ley 140-15 legt das Minimum fest, das der Notar berechnen muss; ein niedrigeres Honorar kann nicht vereinbart werden.');
const powerSign = { what: b('Legalización de firma del notario', 'Notary’s legalization of the signature', 'Beglaubigung der Unterschrift durch den Notar'), by: 'Notario', kind: 'third', dop: 2000, per: b('por poder', 'per power of attorney', 'pro Vollmacht'), src: src.notaryLaw };
const openAct = (what, per) => ({ what, by: 'Notario', kind: 'third', dop: 2000, ...(per ? { per } : {}), src: src.notaryLaw });
const directive = openAct(b('Honorarios del notario por el acto de voluntad anticipada', 'Notary’s fee for the advance directive', 'Notarhonorar für die Patientenverfügung'), b('como mínimo (acto sin valor determinado)', 'minimum (act of no set value)', 'mindestens (Akt ohne bestimmten Wert)'));

const PER_TITLE = b('por cada certificado de título', 'per title certificate', 'pro Eigentumsurkunde');
const IF_PROPERTY = b('si hay inmuebles', 'if there is real estate', 'wenn Immobilien vorhanden sind');
const estateTax = { what: b('Impuesto sobre sucesiones', 'Inheritance tax', 'Erbschaftsteuer'), by: 'DGII', kind: 'state', pct: 3, of: b('el valor neto de la herencia', 'the net value of the estate', 'des Nettowerts des Nachlasses'), src: src.estateLaw };
const deathCert = { what: b('Acta de defunción', 'Death certificate', 'Sterbeurkunde'), by: 'JCE', kind: 'state', dop: 600, per: b('por acta', 'per certificate', 'pro Urkunde'), src: src.jce };
const titleStamp = (s, when) => ({ what: b('Cargo de la Ley 33-91 por el nuevo título', 'Law 33-91 charge for the new title', 'Abgabe nach Ley 33-91 für den neuen Titel'), by: 'Registro de Títulos', kind: 'state', dop: 20, per: PER_TITLE, ...(when ? { when } : {}), src: s });
const lienStamp = (s, when) => ({ what: b('Cargo de la Ley 33-91 por la inscripción', 'Law 33-91 charge for the registration', 'Abgabe nach Ley 33-91 für die Eintragung'), by: 'Registro de Títulos', kind: 'state', dop: 10, per: b('por inscripción', 'per registration', 'pro Eintragung'), ...(when ? { when } : {}), src: s });
const notaryStamp = (s, when) => ({ what: b('Cargo de la Ley 140-15 por acto notarial', 'Law 140-15 charge per notarial act', 'Abgabe nach Ley 140-15 pro notariellem Akt'), by: 'Colegio Dominicano de Notarios', kind: 'state', dop: 130, per: b('por cada acto notarial del expediente', 'per notarial act in the file', 'pro notariellem Akt in der Akte'), ...(when ? { when } : {}), src: s });
const barStamp = (s, when) => ({ what: b('Cargo de la Ley 3-2019 (Colegio de Abogados)', 'Law 3-2019 charge (Bar Association)', 'Abgabe nach Ley 3-2019 (Colegio de Abogados)'), by: 'DGII', kind: 'state', dop: 50, per: b('por cada contrato notarizado', 'per notarized contract', 'pro notariell beurkundetem Vertrag'), ...(when ? { when } : {}), src: s });
const IN_LAND_COURT = b('si los herederos se determinan ante el Tribunal de Tierras', 'if the heirs are determined at the Land Court', 'wenn die Erben beim Tribunal de Tierras (Grundbuchgericht) festgestellt werden');
const landCourt = [
  { what: b('Sello de la Ley 91 (Colegio de Abogados) para la instancia', 'Law 91 stamp (Bar Association) for the filing', 'Stempel nach Ley 91 (Colegio de Abogados) für die Einreichung'), by: 'DGII', kind: 'state', dop: 50, when: IN_LAND_COURT, src: src.landCourt },
  { what: b('Sello de la Ley 33-91 para la instancia', 'Law 33-91 stamp for the filing', 'Stempel nach Ley 33-91 für die Einreichung'), by: 'DGII', kind: 'state', dop: 5, when: IN_LAND_COURT, src: src.landCourt },
];
const exempt = b('Según la Ley 30-26 no pagan impuesto las herencias de menos de RD$1 millón, o de menos de RD$2 millones entre parientes en línea directa, como padres, hijos y nietos (montos ajustados por inflación).',
  'Under Law 30-26, estates under RD$1 million, or under RD$2 million between direct-line relatives such as parents, children and grandchildren (amounts adjusted for inflation), pay no tax.', 'Nach der Ley 30-26 zahlen Nachlässe unter RD$1 Million, oder unter RD$2 Millionen zwischen Verwandten in gerader Linie wie Eltern, Kindern und Enkeln (inflationsbereinigte Beträge), keine Steuer.');
const late = b('La DGII cobra recargos e intereses si la declaración se presenta tarde.', 'The DGII adds surcharges and interest if the return is filed late.', 'Die DGII erhebt Zuschläge und Zinsen, wenn die Erklärung verspätet abgegeben wird.');
const join = (...xs) => ({ es: xs.map((x) => x.es).join(' '), en: xs.map((x) => x.en).join(' '), de: xs.map((x) => x.de || x.en).join(' ') });
const successionNote = join(exempt, late, b('Si los herederos se determinan ante notario, sus honorarios y los del alguacil dependen del número de herederos.', 'If the heirs are determined before a notary, the notary and bailiff costs depend on the number of heirs.', 'Werden die Erben vor einem Notar festgestellt, hängen die Kosten für Notar und Gerichtsvollzieher von der Zahl der Erben ab.'));
const estate = [estateTax, deathCert, titleStamp(src.heirSheet, IF_PROPERTY), lienStamp(src.heirSheet, IF_PROPERTY), ...landCourt];
const estateHome = [estateTax, deathCert, titleStamp(src.heirSheet), lienStamp(src.heirSheet), ...landCourt];

// For the estate disputes and other services below (added 2026-12). Left out, with no sourced fee to show:
// none in this area; where only some costs are sourced, the note names the rest.
const IF_DEAD = b('si la persona falleció', 'if the person has died', 'wenn die Person verstorben ist');
const propertyCert = (when) => ({ what: b('Certificación del estado jurídico del inmueble', 'Certificate of the property’s legal status', 'Bescheinigung über die Rechtslage der Immobilie'), by: 'Registro de Títulos', kind: 'state', dop: 1000, per: b('por inmueble', 'per property', 'pro Immobilie'), ...(when ? { when } : {}), src: src.certSheet });
const caveat = (when) => [
  { what: b('Anotación preventiva de la demanda en el Registro', 'Caveat of the claim at the Registry', 'Sperrvermerk der Klage im Register'), by: 'Registro de Títulos', kind: 'state', dop: 1000, per: b('por inmueble', 'per property', 'pro Immobilie'), when, src: src.caveatSheet },
  { what: b('Cargo de la Ley 3-2019 (Colegio de Abogados)', 'Law 3-2019 charge (Bar Association)', 'Abgabe nach Ley 3-2019 (Colegio de Abogados)'), by: 'DGII', kind: 'state', dop: 50, when, src: src.caveatSheet },
];
const COURT = b('Si hay que ir al tribunal, los costos del proceso (registro de actos y sentencias, alguacil, publicaciones) dependen del caso y se los indicamos antes de pagarlos.',
  'If the case goes to court, the costs of the process (registering deeds and judgments, the bailiff, notices) depend on the case and we tell you before you pay them.', 'Kommt der Fall vor Gericht, hängen die Verfahrenskosten (Registrierung von Akten und Urteilen, Gerichtsvollzieher, Bekanntmachungen) vom Fall ab, und wir nennen sie Ihnen, bevor Sie zahlen.');
const SCALE = b('Si el acto fija montos, el notario cobra según la escala del artículo 66 de la Ley 140-15, por el valor envuelto.',
  'If the deed sets amounts, the notary charges by the scale in article 66 of Law 140-15, according to the value involved.', 'Legt die Urkunde Beträge fest, berechnet der Notar nach der Staffel in Artikel 66 der Ley 140-15 entsprechend dem betroffenen Wert.');
const notaryScale = (what, when) => ({ what, by: 'Notario', kind: 'third', dop: [2000, 200000], per: b('según el valor del acto (escala de la Ley 140-15)', 'by the value of the deed (Law 140-15 scale)', 'je nach Wert der Urkunde (Staffel der Ley 140-15)'), ...(when ? { when } : {}), src: src.notaryLaw });
const judicialAck = { what: b('Inscripción de la sentencia de reconocimiento judicial', 'Recording the court judgment of paternity', 'Eintragung des Urteils über die gerichtliche Vaterschaftsfeststellung'), by: 'JCE', kind: 'state', dop: 2500, when: b('si el hijo es mayor de edad (para menores es gratis)', 'if the child is an adult (free for minors)', 'wenn das Kind volljährig ist (für Minderjährige kostenlos)'), src: src.jceFees };
const ESTATE_LATER = b('Si luego se hace la sucesión, sus impuestos y costos están en ese servicio.', 'If the estate is then settled, its taxes and costs are in that service.', 'Wird danach der Nachlass geregelt, stehen dessen Steuern und Kosten in jener Leistung.');
const IF_UNPAID = b('si aún no se ha declarado la herencia', 'if the estate has not yet been declared', 'wenn der Nachlass noch nicht erklärt wurde');


module.exports = {
  testamento: { checked, items: [will], note: willNote },
  'legado-benefico': { checked, items: [will], note: join(willNote, b('Los legados a instituciones de caridad o de utilidad pública reconocidas por el Estado no pagan impuesto sucesoral.', 'Bequests to charities or public-benefit institutions recognized by the State pay no inheritance tax.', 'Vermächtnisse an vom Staat anerkannte gemeinnützige Einrichtungen zahlen keine Erbschaftsteuer.')) },
  'tutor-para-hijos': { checked, items: [will], note: willNote },
  'fideicomiso-testamentario': { checked, items: [will], note: b('El fideicomiso se deja en el testamento; los costos de registrar los bienes en el fideicomiso se pagan cuando se ejecuta.', 'The trust is set up in the will; the costs of registering the assets in the trust are paid when it is carried out.', 'Die Treuhand wird im Testament errichtet; die Kosten für die Eintragung des Vermögens in die Treuhand werden bei der Ausführung bezahlt.') },
  poder: { checked, items: [powerSign],
    note: b('Si el poder fija valores (por ejemplo, el precio de una venta), el notario cobra según la escala de la Ley 140-15. Si se usará fuera del país, la legalización y la apostilla se pagan aparte por documento y se las confirmamos antes de pagarlas.', 'If the power sets amounts (for example, a sale price), the notary charges by the Law 140-15 scale. If it will be used abroad, legalisation and the apostille are paid separately per document, and we confirm them before you pay.', 'Legt die Vollmacht Beträge fest (zum Beispiel einen Verkaufspreis), berechnet der Notar nach der Staffel der Ley 140-15. Soll sie im Ausland verwendet werden, werden Legalisation und Apostille pro Dokument gesondert bezahlt, und wir bestätigen sie, bevor Sie zahlen.') },
  'revocacion-poder': { checked, items: [openAct(b('Honorarios del notario por el acto de revocación', 'Notary’s fee for the revocation deed', 'Notarhonorar für die Widerrufsurkunde'), b('como mínimo', 'minimum', 'mindestens'))],
    note: b('La revocación se notifica al apoderado por alguacil, que es privado y cobra según el acto.', 'The revocation is served on the agent by a bailiff, who is private and charges per act.', 'Der Widerruf wird dem Bevollmächtigten durch einen Gerichtsvollzieher zugestellt, der privat ist und pro Akt berechnet.') },
  'voluntad-anticipada': { checked, items: [directive], note: willNote },
  'plan-patrimonial': { checked, items: [will, powerSign, directive], note: willNote },
  'planificacion-mayores': { checked, items: [powerSign, directive], note: willNote },
  fideicomiso: { checked, items: [
    titleStamp(src.trustSheet, b('si se aportan inmuebles', 'if real estate is contributed', 'wenn Immobilien eingebracht werden')),
    notaryStamp(src.trustSheet, b('si se aportan inmuebles', 'if real estate is contributed', 'wenn Immobilien eingebracht werden')),
    barStamp(src.trustSheet, b('si se aportan inmuebles', 'if real estate is contributed', 'wenn Immobilien eingebracht werden')),
  ], note: b('Para pasar inmuebles al fideicomiso, el Registro pide el pago del impuesto de transferencia de la DGII o su exención; se lo calculamos antes. La fiduciaria cobra su propia comisión.',
    'To move real estate into the trust, the Registry asks for the DGII transfer tax or its exemption; we work it out beforehand. The trust company charges its own fee.', 'Um Immobilien in die Treuhand zu übertragen, verlangt das Register die Übertragungssteuer der DGII oder deren Befreiung; wir berechnen sie vorab. Die Treuhandgesellschaft berechnet ihr eigenes Honorar.') },
  sucesion: { checked, items: estate, note: successionNote },
  'sucesion-antigua': { checked, items: estate, note: b('En sucesiones antiguas la DGII suele cobrar recargos e intereses por los años de atraso, y hay que declarar cada fallecimiento de la cadena.',
    'In old estates the DGII usually charges surcharges and interest for the years of delay, and each death in the chain must be declared.', 'Bei alten Nachlässen erhebt die DGII meist Zuschläge und Zinsen für die Jahre der Verspätung, und jeder Todesfall in der Kette muss erklärt werden.') },
  'impuesto-sucesoral': { checked, items: [estateTax,
    { what: b('Impuesto sobre donaciones', 'Gift tax', 'Schenkungsteuer'), by: 'DGII', kind: 'state', pct: 27, of: b('el valor de lo donado', 'the value of the gift', 'des Werts der Schenkung'), when: b('si lo que se declara es una donación', 'if what is filed is a gift', 'wenn eine Schenkung erklärt wird'), src: src.donation }],
    note: join(exempt, late) },
  'traspaso-inmueble-heredado': { checked, items: estateHome, note: successionNote },
  'particion-amigable': { checked, items: [estateTax, titleStamp(src.partition, IF_PROPERTY)],
    note: b('El impuesto sucesoral se paga una sola vez: si ya se pagó, no se repite. Si el acuerdo se firma ante notario, sus honorarios siguen la escala de la Ley 140-15 según el valor.',
      'The inheritance tax is paid only once: if it was already paid, it is not repeated. If the agreement is signed before a notary, the fee follows the Law 140-15 scale by value.', 'Die Erbschaftsteuer wird nur einmal gezahlt: Wurde sie bereits gezahlt, fällt sie nicht erneut an. Wird die Vereinbarung vor einem Notar unterschrieben, richtet sich das Honorar nach der Staffel der Ley 140-15 je nach Wert.') },
  'particion-judicial': { checked, items: [titleStamp(src.partition, IF_PROPERTY)],
    note: b('Si el tribunal encarga la venta y partición a un notario, este cobra por tramos sobre el valor: 8 % hasta RD$300,000, 6 % hasta RD$1 millón, 4 % hasta RD$2 millones, 2 % hasta RD$5 millones y 1 % por encima (Ley 140-15, art. 66). El impuesto sucesoral se paga si aún no se pagó.',
      'If the court entrusts the sale and partition to a notary, the notary charges by bands on the value: 8% up to RD$300,000, 6% up to RD$1 million, 4% up to RD$2 million, 2% up to RD$5 million and 1% above (Law 140-15, art. 66). The inheritance tax is paid if not yet paid.', 'Überträgt das Gericht Verkauf und Teilung einem Notar, berechnet dieser in Stufen nach dem Wert: 8% bis RD$300,000, 6% bis RD$1 Million, 4% bis RD$2 Millionen, 2% bis RD$5 Millionen und 1% darüber (Ley 140-15, Art. 66). Die Erbschaftsteuer wird gezahlt, falls noch nicht geschehen.') },
  'inventario-sellos': { checked, items: [
    { what: b('Inventario del notario', 'Notary’s inventory', 'Inventar durch den Notar'), by: 'Notario', kind: 'third', dop: 2000, per: b('por cada sesión de tres horas', 'per three-hour session', 'pro dreistündiger Sitzung'), src: src.notaryLaw },
    { what: b('Traslado del notario', 'Notary’s travel', 'Anfahrt des Notars'), by: 'Notario', kind: 'third', dop: 3000, src: src.notaryLaw },
  ], note: b('Son los mínimos del artículo 66 de la Ley 140-15. La fijación de sellos la ordena el juez de paz.', 'These are the minimums in article 66 of Law 140-15. The sealing is ordered by the justice of the peace.', 'Das sind die Mindestbeträge nach Artikel 66 der Ley 140-15. Die Versiegelung ordnet der Friedensrichter an.') },
  'seguro-prestamo-fallecido': { checked, items: [deathCert] },
  'bienes-fallecido': { checked, items: [deathCert, estateTax],
    note: join(b('Los seguros de vida del fallecido no pagan impuesto sucesoral. Bancos y aseguradoras suelen pedir la certificación de la DGII de que el impuesto se pagó o no aplica.', 'The deceased’s life insurance pays no inheritance tax. Banks and insurers usually ask for the DGII certificate that the tax was paid or does not apply.', 'Die Lebensversicherung des Verstorbenen ist frei von Erbschaftsteuer. Banken und Versicherungen verlangen meist die Bescheinigung der DGII, dass die Steuer gezahlt wurde oder nicht anfällt.'), exempt) },
  donacion: { checked, items: [
    { what: b('Impuesto sobre donaciones', 'Gift tax', 'Schenkungsteuer'), by: 'DGII', kind: 'state', pct: 3, of: b('el valor de lo donado', 'the value of the gift', 'des Werts der Schenkung'), when: b('a hijos o nietos, entre esposos o entre hermanos (Ley 30-26, art. 57)', 'to children or grandchildren, between spouses or between siblings (Law 30-26, art. 57)', 'an Kinder oder Enkel, zwischen Ehegatten oder zwischen Geschwistern (Ley 30-26, Art. 57)'), src: src.law3026 },
    { what: b('Impuesto sobre donaciones', 'Gift tax', 'Schenkungsteuer'), by: 'DGII', kind: 'state', pct: 27, of: b('el valor de lo donado', 'the value of the gift', 'des Werts der Schenkung'), when: b('a otras personas', 'to anyone else', 'an alle anderen'), src: src.donation },
    titleStamp(src.donationSheet, b('si se dona un inmueble', 'if real estate is donated', 'wenn Immobilien verschenkt werden')),
    lienStamp(src.donationSheet, b('si se dona un inmueble', 'if real estate is donated', 'wenn Immobilien verschenkt werden')),
    notaryStamp(src.donationSheet, b('si se dona un inmueble', 'if real estate is donated', 'wenn Immobilien verschenkt werden')),
    barStamp(src.donationSheet, b('si se dona un inmueble', 'if real estate is donated', 'wenn Immobilien verschenkt werden')),
  ], note: b('Las donaciones a instituciones de caridad reconocidas por el Estado y las que crean un bien de familia no pagan el impuesto.', 'Gifts to charities recognized by the State and gifts that set up a family home pay no tax.', 'Schenkungen an vom Staat anerkannte gemeinnützige Einrichtungen und Schenkungen zur Begründung eines Familienheims (bien de familia) sind steuerfrei.') },
  beneficiarios: { checked, none: true, why: b('Es una revisión de sus pólizas y cuentas: cambiar un beneficiario no tiene tasas del Estado.', 'It is a review of your policies and accounts: changing a beneficiary has no government fees.', 'Es ist eine Prüfung Ihrer Policen und Konten: Die Änderung eines Begünstigten kostet keine staatlichen Gebühren.') },
  'conyuge-sobreviviente': { checked, none: true, why: b('Es asesoría sobre sus derechos: no hay tasas del Estado ni pagos a terceros. Si luego se hace la sucesión, se aplican sus costos.', 'It is advice on your rights: there are no government fees or third-party costs. If the estate is then settled, its costs apply.', 'Es ist Beratung zu Ihren Rechten: Es fallen keine staatlichen Gebühren und keine Kosten Dritter an. Wird danach der Nachlass geregelt, gelten dessen Kosten.') },

  'renuncia-herencia': { checked, items: [deathCert,
    { what: b('Inventario del notario', 'Notary’s inventory', 'Inventar durch den Notar'), by: 'Notario', kind: 'third', dop: 2000, per: b('por cada sesión de tres horas', 'per three-hour session', 'pro dreistündiger Sitzung'), when: b('si acepta a beneficio de inventario', 'if you accept subject to an inventory', 'wenn Sie unter Vorbehalt des Inventars annehmen'), src: src.notaryLaw }],
    note: join(b('La aceptación o la renuncia se declara en la secretaría del tribunal civil; sus costos dependen del caso y se los indicamos antes de pagarlos. Si acepta, el impuesto sucesoral se paga en la sucesión.', 'The acceptance or renunciation is declared at the civil court clerk’s office; its costs depend on the case and we tell you before you pay them. If you accept, the inheritance tax is paid in the estate.', 'Annahme oder Ausschlagung werden bei der Geschäftsstelle des Zivilgerichts erklärt; die Kosten hängen vom Fall ab, und wir nennen sie Ihnen, bevor Sie zahlen. Nehmen Sie an, wird die Erbschaftsteuer im Nachlass gezahlt.')) },
  'impugnacion-testamento': { checked, items: [deathCert, ...caveat(b('si se anota la demanda sobre un inmueble', 'if the claim is noted on a property', 'wenn die Klage auf einer Immobilie vermerkt wird'))], note: COURT },
  'localizacion-bienes': { checked, items: [propertyCert(b('por cada inmueble que se verifique', 'for each property checked', 'für jede geprüfte Immobilie')), { ...deathCert, when: IF_DEAD }],
    note: b('Bancos, la DGII y otras entidades pueden cobrar sus propias certificaciones; se las indicamos antes de pedirlas.', 'Banks, the DGII and other bodies may charge for their own certificates; we tell you before requesting them.', 'Banken, DGII und andere Stellen können für ihre eigenen Bescheinigungen Gebühren erheben; wir nennen sie Ihnen vor dem Antrag.') },
  'herencia-empresa': { checked, items: [
    { ...estateTax, when: IF_UNPAID }, deathCert,
    { what: b('Inscripción del cambio de socios en el Registro Mercantil', 'Filing the change of partners at the Mercantile Registry', 'Eintragung des Gesellschafterwechsels im Registro Mercantil'), by: 'Cámara de Comercio', kind: 'state', dop: [800, 30800], per: b('por cada modificación, según el capital social', 'per change, by share capital', 'pro Änderung, je nach Stammkapital'), src: src.camara },
  ], note: join(exempt, late) },
  'herencia-digital': { checked, items: [
    { ...will, when: b('si deja sus instrucciones en un testamento', 'if you leave your instructions in a will', 'wenn Sie Ihre Anweisungen in einem Testament hinterlegen') },
    { ...deathCert, when: b('si gestiona las cuentas de un familiar fallecido', 'if you handle a deceased relative’s accounts', 'wenn Sie die Konten eines verstorbenen Angehörigen abwickeln') },
  ], note: b('Las plataformas y los exchanges no cobran tasas del Estado; si los activos forman parte de una herencia, pagan el impuesto sucesoral en la sucesión.', 'Platforms and exchanges charge no state fees; if the assets are part of an estate, they pay inheritance tax in the estate.', 'Plattformen und Börsen erheben keine staatlichen Gebühren; gehören die Vermögenswerte zu einem Nachlass, zahlen sie dort Erbschaftsteuer.') },
  'busqueda-testamento': { checked, items: [deathCert,
    { what: b('Búsqueda del testamento en el archivo del notario', 'Search for the will in the notary’s archive', 'Suche nach dem Testament im Archiv des Notars'), by: 'Notario', kind: 'third', dop: 1000, per: b('si se conoce el año; si no, RD$1,000 el primer año y RD$500 por cada año más', 'if the year is known; if not, RD$1,000 for the first year and RD$500 for each further year', 'wenn das Jahr bekannt ist; sonst RD$1,000 für das erste Jahr und RD$500 für jedes weitere'), src: src.notaryLaw }],
    note: b('Si hay que pedir una copia certificada al notario o abrir un testamento ológrafo ante el tribunal, se pagan esos costos aparte, según el caso.', 'If a certified copy must be requested from the notary or a handwritten will opened before the court, those costs are paid separately, depending on the case.', 'Muss beim Notar eine beglaubigte Abschrift beantragt oder ein handschriftliches Testament vor Gericht eröffnet werden, werden diese Kosten je nach Fall gesondert bezahlt.') },
  'testamento-extranjero': { checked, items: [estateTax, deathCert, titleStamp(src.heirSheet, IF_PROPERTY), lienStamp(src.heirSheet, IF_PROPERTY)],
    note: join(b('El testamento extranjero y el acta de defunción se apostillan y traducen en el país donde se emitieron, con costos de allá.', 'The foreign will and the death certificate are apostilled and translated in the country that issued them, at its cost.', 'Das ausländische Testament und die Sterbeurkunde werden im Ausstellungsland apostilliert und übersetzt, zu dessen Kosten.'), exempt) },
  albacea: { checked, items: [deathCert, { ...estateTax, when: IF_UNPAID },
    { what: b('Inventario del notario', 'Notary’s inventory', 'Inventar durch den Notar'), by: 'Notario', kind: 'third', dop: 2000, per: b('por cada sesión de tres horas', 'per three-hour session', 'pro dreistündiger Sitzung'), when: b('si se hace inventario notarial', 'if a notarial inventory is made', 'wenn ein notarielles Inventar erstellt wird'), src: src.notaryLaw }],
    note: join(exempt, late) },
  indivision: { checked, items: [openAct(b('Honorarios del notario por el acuerdo', 'Notary’s fee for the agreement', 'Notarhonorar für die Vereinbarung'), b('como mínimo (acto sin valor determinado)', 'minimum (act of no set value)', 'mindestens (Akt ohne bestimmten Wert)'))], note: SCALE },
  'cesion-derechos-sucesorales': { checked, items: [notaryScale(b('Honorarios del notario por la cesión', 'Notary’s fee for the assignment', 'Notarhonorar für die Abtretung')), { ...estateTax, when: IF_UNPAID }],
    note: b('El notario cobra según el precio de la cesión: RD$3,000 hasta RD$100,000, RD$10,000 hasta RD$500,000, RD$20,000 hasta RD$1.5 millones y así por tramos (Ley 140-15, art. 66). Si luego se registra un inmueble a nombre del comprador, se pagan los impuestos y cargos de ese traspaso.',
      'The notary charges by the assignment price: RD$3,000 up to RD$100,000, RD$10,000 up to RD$500,000, RD$20,000 up to RD$1.5 million and so on by bands (Law 140-15, art. 66). If a property is later registered in the buyer’s name, that transfer’s taxes and charges apply.', 'Der Notar berechnet nach dem Abtretungspreis: RD$3,000 bis RD$100,000, RD$10,000 bis RD$500,000, RD$20,000 bis RD$1.5 Millionen und so weiter in Stufen (Ley 140-15, Art. 66). Wird später eine Immobilie auf den Käufer eingetragen, gelten die Steuern und Abgaben jener Übertragung.') },
  'heredero-no-reconocido': { checked, items: [judicialAck, deathCert, ...caveat(b('si se anota la demanda sobre un inmueble', 'if the claim is noted on a property', 'wenn die Klage auf einer Immobilie vermerkt wird'))],
    note: join(b('La prueba de ADN la cobra el laboratorio, según su tarifa.', 'The DNA test is charged by the laboratory, at its rate.', 'Den DNA-Test berechnet das Labor nach seinem Tarif.'), ESTATE_LATER, COURT) },
  'reserva-hereditaria': { checked, items: [deathCert, propertyCert(IF_PROPERTY)], note: COURT },
  'revocacion-donacion': { checked, items: [propertyCert(b('si se donó un inmueble', 'if real estate was donated', 'wenn Immobilien verschenkt wurden'))], note: COURT },
  'acreedor-sucesion': { checked, items: [deathCert, propertyCert(b('para verificar los inmuebles del fallecido', 'to check the deceased’s properties', 'zur Prüfung der Immobilien des Verstorbenen'))], note: COURT },
  'abuso-poder': { checked, items: [
    openAct(b('Honorarios del notario por el acto de revocación del poder', 'Notary’s fee for revoking the power of attorney', 'Notarhonorar für den Widerruf der Vollmacht'), b('como mínimo', 'minimum', 'mindestens')),
    propertyCert(b('si el apoderado dispuso de inmuebles', 'if the agent disposed of real estate', 'wenn der Bevollmächtigte über Immobilien verfügt hat')),
  ], note: COURT },
  'fideicomiso-reclamo': { checked, items: [{ ...powerSign, what: b('Legalización de firma del notario', 'Notary’s legalization of the signature', 'Beglaubigung der Unterschrift durch den Notar'), per: b('como mínimo', 'minimum', 'mindestens'), when: b('si el cambio se firma ante notario', 'if the change is signed before a notary', 'wenn die Änderung vor einem Notar unterschrieben wird') }],
    note: join(b('La fiduciaria cobra sus propias comisiones según el contrato. Si se pasan inmuebles a otro nombre, se pagan los cargos del Registro de ese traspaso.', 'The trust company charges its own fees under the contract. If real estate is moved to another name, that transfer’s Registry charges apply.', 'Die Treuhandgesellschaft berechnet ihre eigenen Honorare laut Vertrag. Werden Immobilien auf einen anderen Namen übertragen, gelten die Registerabgaben jener Übertragung.'), COURT) },
  'declaracion-patrimonio-funcionario': { checked, items: [{ ...powerSign, what: b('Legalización de firma del notario', 'Notary’s legalization of the signature', 'Beglaubigung der Unterschrift durch den Notar'), per: b('como mínimo', 'minimum', 'mindestens') }],
    note: b('Si el notario cobra según los valores declarados, aplica la escala del artículo 66 de la Ley 140-15.', 'If the notary charges by the values declared, the scale in article 66 of Law 140-15 applies.', 'Berechnet der Notar nach den erklärten Werten, gilt die Staffel in Artikel 66 der Ley 140-15.') },
  'renta-vitalicia': { checked, items: [
    { what: b('Impuesto de transferencia inmobiliaria', 'Property transfer tax', 'Grunderwerbsteuer'), by: 'DGII', kind: 'state', pct: 3, of: b('el valor del inmueble', 'the property value', 'des Werts der Immobilie'), when: IF_PROPERTY, src: src.transferTax },
    propertyCert(IF_PROPERTY),
    titleStamp(src.saleSheet, IF_PROPERTY), lienStamp(src.saleSheet, IF_PROPERTY), notaryStamp(src.saleSheet, IF_PROPERTY), barStamp(src.saleSheet, IF_PROPERTY),
    notaryScale(b('Honorarios del notario por el contrato', 'Notary’s fee for the contract', 'Notarhonorar für den Vertrag')),
  ], note: b('El notario cobra según el valor del contrato, por la escala del artículo 66 de la Ley 140-15.', 'The notary charges by the value of the contract, under the scale in article 66 of Law 140-15.', 'Der Notar berechnet nach dem Vertragswert, gemäß der Staffel in Artikel 66 der Ley 140-15.') },
};
