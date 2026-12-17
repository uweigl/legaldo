// Claims & disputes (area 'reclamos'): what the State and third parties charge on top of the firm's fee.
// Schema: see README.md here. Amounts checked December 2026. Services not listed here keep the general note
// because no sourced amount was found for them: criminal cases (no official text on their costs could be opened),
// cases against the State before the administrative court, regulators without a published fee or whose site could not
// be opened (Aduanas, INTRANT, PGR, SIMV, DGCP, IDECOOP, the arbitration court of the Chamber of Commerce), JCE cédula
// claims, municipal matters, sports disputes and professional disciplinary boards.
const b = (es, en, de) => (de ? { es, en, de } : { es, en });
const CHECKED = '2026-12';

// ---------- sources (all opened and checked on the official page or law text, December 2026) ----------
const RI = 'https://ri.gob.do/wp-content/uploads/Tramites/DNRT/';
const DGII = 'https://www.dgii.gov.do/servicios/Paginas/';
const MIP = 'https://mip.gob.do/servicios/';
const LEY_137 = 'https://poderjudicial.gob.do/wp-content/uploads/2021/06/LEY_137_11.pdf';
const LEY_172 = 'https://sb.gob.do/media/4i1ploou/ley17213.pdf';
const SRC = {
  stamp: { t: 'Registro Inmobiliario, ficha «Embargo inmobiliario ordinario»: Ley 3-2019 (Colegio de Abogados), RD$50 por acto de alguacil', u: RI + 'EMBARGO_INMOBILIARIO_ORDINARIO.pdf' },
  embargo: { t: 'Registro Inmobiliario, ficha «Embargo inmobiliario ordinario» (tasa por servicio y Ley 33-91)', u: RI + 'EMBARGO_INMOBILIARIO_ORDINARIO.pdf' },
  cancelEmbargo: { t: 'Registro Inmobiliario, ficha «Cancelación de embargo inmobiliario»', u: RI + 'CANCELACION_DE_EMBARGO_INMOBILIARIO.pdf' },
  hjp: { t: 'Registro Inmobiliario, ficha «Hipoteca judicial provisional» (tasa por servicio y Ley 33-91)', u: RI + 'HIPOTECA_JUDICIAL_PROVISIONAL.pdf' },
  adjudication: { t: 'Registro Inmobiliario, ficha «Adjudicación» (tasa por servicio, Ley 33-91 e impuesto de la DGII)', u: RI + 'ADJUDICACION.pdf' },
  transfer: { t: 'Ley 173-07, art. 7 (modifica el art. 20 de la Ley 288-04): 3% sobre el valor del inmueble transferido', u: 'https://www.dgii.gov.do/legislacion/leyesTributarias/Documents/Codigo%20Tributario%20y%20Leyes%20que%20lo%20modifican%20y%20complementan/173-07.pdf' },
  propertyCert: { t: 'Registro Inmobiliario, ficha «Certificación del estado jurídico del inmueble»', u: RI + 'CERTIFICACION_DEL_ESTADO_JURIDICO_DEL_INMUEBLE.pdf' },
  notary: { t: 'Ley 140-15 del Notariado, art. 66 (tarifa mínima): vacación de una hora RD$1,000, de tres horas RD$2,000, traslado RD$3,000', u: 'https://poderjudicial.gob.do/wp-content/uploads/2021/06/LEY_ley_notariado.pdf' },
  proconsumidor: { t: 'Pro Consumidor, «¿Qué es una reclamación?»: precio, gratis', u: 'https://proconsumidor.gob.do/que-es-una-reclamacion/' },
  prousuario: { t: 'Superintendencia de Bancos, Reglamento de ProUsuario (2026): quejas y reclamaciones gratuitas', u: 'https://sb.gob.do/media/cwljkxke/tercera-resoluci%C3%B3n-jm-19-marzo-2026-aprobaci%C3%B3n-modificaci%C3%B3n-integral-reglamento-prousuario.pdf' },
  constitutional: { t: 'Ley 137-11, art. 7.6: la justicia constitucional no está sujeta a sellos, fianzas ni gastos', u: LEY_137 },
  amparo: { t: 'Ley 137-11, arts. 64 y 66: el amparo y el hábeas data son libres de costas, impuestos, contribuciones y tasas', u: LEY_137 },
  info: { t: 'Ley 200-04, arts. 14 y 15: el acceso a la información pública es gratuito, salvo la reproducción', u: 'https://www.sb.gob.do/media/txeemcgn/ley-200-04.pdf' },
  dgii: { t: 'DGII, interposición de recurso de reconsideración: costo, gratuito', u: DGII + 'det-Reconsideracion-Reclamos-RecursoDeReconsideracion.aspx' },
  consignment: { t: 'DGII, pago o depósito en consignación (oferta real de pago): 1% sobre la consignación', u: DGII + 'det-OTRS-SOL-Pago-Depositos-Consignacion.aspx' },
  vehTransfer: { t: 'DGII, traspaso de vehículos de motor o motocicletas: 2% del valor y RD$100 por la matrícula', u: DGII + 'det-VehiculosMotor-Traspaso-VHM-Motocicletas.aspx' },
  vehDuplicate: { t: 'DGII, duplicado de matrícula por pérdida o deterioro: RD$100', u: DGII + 'cat-DuplicadoPerdidaDeterioro.aspx' },
  vehLien: { t: 'DGII, levantamiento de oposición (venta condicional, garantía mobiliaria): RD$100 más RD$100 por la matrícula', u: DGII + 'det-VehiculosMotor-SolicitudLevantamientoOposicionVehiculoMotorVentaCondicionalPrendaDesapoderamientoOCesacion.aspx' },
  vehCert: { t: 'DGII, certificaciones de vehículos: RD$300', u: DGII + 'det-VehiculosMotor-SolicitudCertificacionesVHM.aspx' },
  gunNew: { t: 'Ministerio de Interior y Policía, licencia de armas de fuego: costo', u: MIP + 'licencia-de-armas-de-fuego/' },
  gunRenew: { t: 'Ministerio de Interior y Policía, renovación de licencia de armas de fuego: costo', u: MIP + 'renovacion-de-licencia-de-armas-de-fuego/' },
  gunTransfer: { t: 'Ministerio de Interior y Policía, traspaso de armas de fuego: costo', u: MIP + 'traspaso-de-armas-de-fuego/' },
  gunDuplicate: { t: 'Ministerio de Interior y Policía, duplicado de licencia de armas de fuego: costo', u: MIP + 'duplicado-de-licencia-de-armas-de-fuego/' },
  creditReport: { t: 'Ley 172-13, art. 11: el reporte de crédito es gratis cuatro veces al año', u: LEY_172 },
  dataFix: { t: 'Ley 172-13, art. 8: corregir, actualizar o suprimir datos inexactos es sin cargo alguno', u: LEY_172 },
};

// ---------- the usual costs ----------
const PER_ACT = b('por cada acto', 'per act', 'pro Akt');
const COURT = b('si el caso llega al tribunal', 'if the case goes to court', 'wenn der Fall vor Gericht kommt');

// A civil or commercial court case: the Bar stamp (Law 3-19) on each alguacil act. The alguacil's own fee, the
// registration of each act and the court's certified copies are also paid, but none has an official figure we could
// confirm, so they are explained in COURT_NOTE instead of being listed with an amount.
function court(when) {
  const w = when ? { when } : {};
  return [
    { what: b('Sello del Colegio de Abogados (Ley 3-19) en cada acto de alguacil', 'Bar Association stamp (Law 3-19) on each alguacil act', 'Stempel des Colegio de Abogados (Anwaltskammer, Ley 3-19) auf jedem acto de alguacil'), by: 'Colegio de Abogados (se paga en la DGII)', kind: 'state', dop: 50, per: PER_ACT, ...w, src: SRC.stamp },
  ];
}
const COURT_NOTE = b(
  'Además se paga al alguacil por cada acto que notifica, el registro de cada acto y las copias certificadas de la sentencia. No ponemos esas cifras aquí: el alguacil no tiene tarifa oficial (cada uno fija su precio) y las tasas del registro y del tribunal no las hemos podido confirmar en una fuente oficial. Se las indicamos por escrito antes de cada paso. Cuántos actos hacen falta depende del caso.',
  'The alguacil (process server) is also paid for each act served, plus the registration of each act and certified copies of the judgment. We do not list those figures here: alguaciles have no official tariff (each sets a price) and we could not confirm the registry and court fees from an official source. We tell you in writing before each step. How many acts are needed depends on the case.', 'Zusätzlich werden der alguacil (Gerichtsvollzieher) für jeden zugestellten Akt, die Registrierung jedes Akts und beglaubigte Abschriften des Urteils bezahlt. Diese Beträge nennen wir hier nicht: Die alguaciles haben keinen amtlichen Tarif (jeder legt seinen Preis fest), und die Register- und Gerichtsgebühren konnten wir nicht aus einer amtlichen Quelle bestätigen. Wir nennen sie Ihnen vor jedem Schritt schriftlich. Wie viele Akte nötig sind, hängt vom Fall ab.');

const free = (what, by, src, when) => ({ what, by, kind: 'state', dop: 0, ...(when ? { when } : {}), src });
const PROCONS = free(b('Reclamación ante Pro Consumidor', 'Complaint to Pro Consumidor', 'Beschwerde bei Pro Consumidor'), 'Pro Consumidor', SRC.proconsumidor);
const PROUSUARIO = free(b('Reclamación ante ProUsuario (después de reclamar al banco)', 'Complaint to ProUsuario (after claiming with the bank)', 'Beschwerde bei ProUsuario (nach der Reklamation bei der Bank)'), 'Superintendencia de Bancos', SRC.prousuario);

const civil = (extra = {}) => ({ checked: CHECKED, items: court(), note: COURT_NOTE, ...extra });
const civilIfCourt = (first = [], extra = {}) => ({ checked: CHECKED, items: [...first, ...court(COURT)], note: COURT_NOTE, ...extra });
const civilPlus = (more, extra = {}) => ({ checked: CHECKED, items: [...court(), ...more], note: COURT_NOTE, ...extra });

const ON_PROPERTY = b('si se inscribe sobre un inmueble del deudor', 'if it is registered on the debtor’s property', 'wenn sie auf Vermögen des Schuldners eingetragen wird');
const HJP = [
  { what: b('Inscripción de hipoteca judicial provisional', 'Registering a provisional judicial mortgage', 'Eintragung einer vorläufigen Zwangshypothek'), by: 'Registro Inmobiliario', kind: 'state', dop: 1000, when: ON_PROPERTY, src: SRC.hjp },
  { what: b('Cargo de la Ley 33-91 por la inscripción', 'Law 33-91 charge for the registration', 'Abgabe nach Ley 33-91 für die Eintragung'), by: 'DGII', kind: 'state', dop: 10, when: ON_PROPERTY, src: SRC.hjp },
];
const SEIZED = b('si se embarga un inmueble', 'if a property is attached', 'wenn eine Immobilie gepfändet wird');
const EMBARGO = [
  { what: b('Inscripción del embargo inmobiliario', 'Registering the attachment of a property', 'Eintragung der Pfändung einer Immobilie'), by: 'Registro Inmobiliario', kind: 'state', dop: 1000, when: SEIZED, src: SRC.embargo },
  { what: b('Cargo de la Ley 33-91 por la inscripción', 'Law 33-91 charge for the registration', 'Abgabe nach Ley 33-91 für die Eintragung'), by: 'DGII', kind: 'state', dop: 10, when: SEIZED, src: SRC.embargo },
];

const NOTARY = [
  { what: b('Acta de comprobación del notario', 'Notary’s certified record of the facts', 'Notarielle Tatsachenfeststellung'), by: 'Notario', kind: 'third', dop: [1000, 2000], per: b('por diligencia, según dure (una o tres horas)', 'per visit, by length (one or three hours)', 'pro Termin, je nach Dauer (eine oder drei Stunden)'), src: SRC.notary },
  { what: b('Traslado del notario', 'Notary’s travel', 'Anfahrt des Notars'), by: 'Notario', kind: 'third', dop: 3000, when: b('si el notario tiene que ir a otro lugar', 'if the notary must go somewhere else', 'wenn der Notar an einen anderen Ort kommen muss'), src: SRC.notary },
];
const NOTARY_NOTE = b('Es la tarifa mínima que fija la Ley 140-15; el notario puede cobrar más.', 'This is the minimum set by Law 140-15; the notary may charge more.', 'Dies ist das Minimum nach der Ley 140-15; der Notar darf mehr berechnen.');

const AMPARO_ITEMS = [free(b('Tasas, sellos e impuestos del tribunal', 'Court fees, stamps and taxes', 'Gerichtsgebühren, Stempel und Steuern'), 'Poder Judicial', SRC.amparo)];
const AMPARO_NOTE = b('El amparo es gratuito: no se pagan tasas, sellos ni impuestos. Si hay que notificar algo por alguacil, el alguacil no tiene tarifa oficial; se lo indicamos antes.', 'Amparo is free: no court fees, stamps or taxes are paid. If something must be served by an alguacil, there is no official tariff; we tell you the amount first.', 'Der amparo ist kostenlos: Es fallen keine Gerichtsgebühren, Stempel oder Steuern an. Muss etwas per alguacil zugestellt werden, gibt es keinen amtlichen Tarif; wir nennen Ihnen den Betrag vorher.');

const DGII_RECON = free(b('Recurso de reconsideración ante la DGII', 'Reconsideration appeal to the DGII', 'Einspruch zur Überprüfung bei der DGII'), 'DGII', SRC.dgii, b('en la etapa ante la DGII', 'at the DGII stage', 'im Verfahren bei der DGII'));
const tax = () => ({ checked: CHECKED, items: [DGII_RECON], note: b('Si el caso sigue ante el Tribunal Superior Administrativo, puede haber gastos de notificación por alguacil, que no tiene tarifa oficial; se los indicamos antes.', 'If the case goes on to the Higher Administrative Court, there may be costs for service by alguacil, which has no official tariff; we tell you first.', 'Geht der Fall weiter an das Tribunal Superior Administrativo (Oberverwaltungsgericht), können Kosten für die Zustellung per alguacil anfallen, für die es keinen amtlichen Tarif gibt; wir nennen sie Ihnen vorher.') });

const HABEAS_DATA = free(b('Hábeas data ante el tribunal', 'Habeas data claim in court', 'Habeas-Data-Klage vor Gericht'), 'Poder Judicial', SRC.amparo, b('si no corrigen o no entregan los datos', 'if they do not correct or hand over the data', 'wenn die Daten nicht berichtigt oder herausgegeben werden'));

module.exports = {
  // ---------- court cases (civil and commercial) ----------
  'demanda-civil': civil(),
  'defensa-demanda': civil(),
  'ejecucion': civilPlus(EMBARGO, { note: b(COURT_NOTE.es + ' Si se embarga un inmueble, la ley exige además publicar avisos en un periódico; su costo depende del periódico.', COURT_NOTE.en + ' If a property is attached, the law also requires notices in a newspaper; their cost depends on the newspaper.', COURT_NOTE.de + ' Wird eine Immobilie gepfändet, verlangt das Gesetz zusätzlich Bekanntmachungen in einer Zeitung; deren Kosten hängen von der Zeitung ab.') }),
  'apelacion': civil(),
  'responsabilidad-civil': civil(),
  'competencia-desleal': civil(),
  'socio-minoritario': civil(),
  'referimiento': civil(),
  'sentencia-en-defecto': civil(),
  'suspension-ejecucion': civil(),
  'levantamiento-embargo': civilPlus([
    { what: b('Cancelación del embargo en el Registro de Títulos', 'Cancelling the attachment at the Title Registry', 'Löschung der Pfändung beim Registro de Títulos'), by: 'Registro Inmobiliario', kind: 'state', dop: 1000, when: b('si el embargo está inscrito sobre un inmueble', 'if the attachment is registered on a property', 'wenn die Pfändung auf einer Immobilie eingetragen ist'), src: SRC.cancelEmbargo },
  ]),
  'bienes-embargados-tercero': civil(),
  'oferta-real-pago': civilPlus([
    { what: b('Depósito en consignación en la DGII', 'Deposit in consignment at the DGII', 'Hinterlegung bei der DGII'), by: 'DGII', kind: 'state', pct: 1, of: b('la suma consignada', 'the amount deposited', 'des hinterlegten Betrags'), when: b('si el acreedor no acepta el pago', 'if the creditor refuses the payment', 'wenn der Gläubiger die Zahlung ablehnt'), src: SRC.consignment },
  ]),
  'cheque-sin-fondos': civil(),
  'fiador-garante': civil(),
  'apoyo-abogados-extranjeros': civil(),
  'embargo-conservatorio': civilPlus(HJP),

  // ---------- first by agreement, in court only if needed ----------
  'accidente-transito': civilIfCourt(),
  'deudas': civilIfCourt(),
  'negligencia-medica': civilIfCourt(),
  'cirugia-estetica': civilIfCourt(),
  'accidente-sin-seguro': civilIfCourt(),
  'accidente-electrico': civilIfCourt(),
  'vecinos': civilIfCourt(),
  'terminacion-distribucion': civilIfCourt(),
  'prestamo-usura': civilIfCourt(),
  'prestamistas-usura': civilIfCourt(),
  'san-dinero-informal': civilIfCourt(),
  'prescripcion-deuda': civilIfCourt(),
  'tercero-embargado': civilIfCourt(),
  'vehiculo-financiado': civilIfCourt(),
  'incautacion-vehiculo': civilIfCourt(),
  'cooperativa-socios': civilIfCourt(),
  'animales-mascotas': civilIfCourt(),
  'carga-reclamo': civilIfCourt(),
  'proveedor-exterior-reclamo': civilIfCourt(),
  'cobro-internacional': civilIfCourt(),
  'accion-colectiva': civilIfCourt(),
  'seguro-reclamo': civilIfCourt(),
  'servicios-publicos': civilIfCourt(),
  'fraude-electrico': civilIfCourt(),

  // ---------- a free complaint to the regulator first ----------
  'consumidor': civilIfCourt([PROCONS]),
  'compras-internet': civilIfCourt([PROCONS]),
  'courier-envios': civilIfCourt([PROCONS]),
  'aerolineas': civilIfCourt([PROCONS]),
  'vehiculo-defectuoso': civilIfCourt([PROCONS]),
  'tiempo-compartido': civilIfCourt([PROCONS]),
  'educacion-reclamo': civilIfCourt([PROCONS]),
  'cobros-abusivos': civilIfCourt([PROCONS]),
  'acoso-cobradores': civilIfCourt([PROCONS]),
  'banco-reclamo': civilIfCourt([PROUSUARIO]),
  'cuenta-bloqueada': civilIfCourt([PROUSUARIO]),
  'transferencia-error': civilIfCourt([PROUSUARIO]),

  // ---------- constitutional actions: free ----------
  'amparo': { checked: CHECKED, items: AMPARO_ITEMS, note: AMPARO_NOTE },
  'amparo-salud': { checked: CHECKED, items: AMPARO_ITEMS, note: AMPARO_NOTE },
  'habeas-data': { checked: CHECKED, items: AMPARO_ITEMS, note: AMPARO_NOTE },
  'habeas-corpus': { checked: CHECKED, items: [free(b('Tasas, sellos y fianzas del tribunal', 'Court fees, stamps and bonds', 'Gerichtsgebühren, Stempel und Sicherheiten'), 'Poder Judicial', SRC.constitutional)], note: b('El hábeas corpus es gratuito: la justicia constitucional no cobra tasas, sellos ni fianzas.', 'Habeas corpus is free: constitutional justice charges no fees, stamps or bonds.', 'Der habeas corpus ist kostenlos: Die Verfassungsgerichtsbarkeit erhebt keine Gebühren, Stempel oder Sicherheiten.') },
  'inconstitucionalidad': { checked: CHECKED, none: true, why: b('La acción ante el Tribunal Constitucional es gratuita: no se pagan tasas, sellos ni fianzas (Ley 137-11, art. 7.6), y el propio tribunal notifica la acción (art. 39).', 'An action before the Constitutional Court is free: no fees, stamps or bonds are paid (Law 137-11, art. 7.6), and the court itself serves notice of the action (art. 39).', 'Ein Verfahren vor dem Tribunal Constitucional ist kostenlos: Es fallen keine Gebühren, Stempel oder Sicherheiten an (Ley 137-11, Art. 7.6), und das Gericht stellt die Klage selbst zu (Art. 39).') },

  // ---------- personal data and public information ----------
  'acceso-informacion': {
    checked: CHECKED,
    items: [free(b('Solicitud de información pública', 'Public information request', 'Antrag auf Zugang zu öffentlichen Informationen'), 'Institución que tiene la información', SRC.info)],
    note: b('Si pide copias, la institución puede cobrar una tarifa razonable basada en lo que cuesta reproducirlas, y una tarifa distinta si la información es para un negocio.', 'If you ask for copies, the institution may charge a reasonable fee based on what reproducing them costs, and a different fee if the information is for a business.', 'Verlangen Sie Kopien, kann die Stelle eine angemessene Gebühr nach den Kosten der Vervielfältigung erheben, und eine andere Gebühr, wenn die Informationen für ein Unternehmen sind.'),
  },
  'buro-credito': {
    checked: CHECKED,
    items: [
      free(b('Su reporte de crédito en el buró', 'Your credit report from the bureau', 'Ihre Kreditauskunft vom Auskunftsbüro'), 'Buró de crédito (SIC)', SRC.creditReport),
      free(b('Corrección o eliminación de los datos errados', 'Correcting or deleting the wrong data', 'Berichtigung oder Löschung falscher Daten'), 'Buró de crédito y la entidad que reportó', SRC.dataFix),
      HABEAS_DATA,
    ],
    note: b('El reporte es gratis hasta cuatro veces al año, con al menos tres meses entre una y otra.', 'The report is free up to four times a year, at least three months apart.', 'Die Auskunft ist bis zu viermal im Jahr kostenlos, im Abstand von mindestens drei Monaten.'),
  },
  'derechos-datos': {
    checked: CHECKED,
    items: [
      free(b('Corrección, actualización o eliminación de sus datos', 'Correcting, updating or deleting your data', 'Berichtigung, Aktualisierung oder Löschung Ihrer Daten'), 'Empresa o institución que tiene los datos', SRC.dataFix),
      HABEAS_DATA,
    ],
    note: b('Si la solicitud se notifica por acto de alguacil, se paga al alguacil, que no tiene tarifa oficial, y el sello de RD$50 del Colegio de Abogados por el acto.', 'If the request is served by an alguacil, the alguacil is paid (there is no official tariff), plus the RD$50 Bar Association stamp on the act.', 'Wird der Antrag per alguacil zugestellt, wird der alguacil bezahlt (es gibt keinen amtlichen Tarif), dazu der Stempel des Colegio de Abogados von RD$50 auf dem Akt.'),
  },

  // ---------- tax disputes ----------
  'contencioso-tributario': tax(),
  'cobro-coactivo-dgii': tax(),
  'prescripcion-fiscal': tax(),
  'responsabilidad-fiscal-socios': tax(),

  // ---------- evidence and searches ----------
  'prueba-digital': { checked: CHECKED, items: NOTARY, note: NOTARY_NOTE },
  'preservacion-pruebas': { checked: CHECKED, items: NOTARY, note: NOTARY_NOTE },
  'investigacion-bienes-deudor': {
    checked: CHECKED,
    items: [
      { what: b('Certificación del estado jurídico de un inmueble', 'Certificate of a property’s legal status', 'Bescheinigung über die Rechtslage einer Immobilie'), by: 'Registro Inmobiliario', kind: 'state', dop: 1000, per: b('por inmueble', 'per property', 'pro Immobilie'), when: b('para confirmar cada inmueble encontrado', 'to confirm each property found', 'zur Bestätigung jeder gefundenen Immobilie'), src: SRC.propertyCert },
      { what: b('Certificación de un vehículo', 'Vehicle certificate', 'Fahrzeugbescheinigung'), by: 'DGII', kind: 'state', dop: 300, per: b('por certificación', 'per certificate', 'pro Bescheinigung'), when: b('para confirmar cada vehículo encontrado', 'to confirm each vehicle found', 'zur Bestätigung jedes gefundenen Fahrzeugs'), src: SRC.vehCert },
    ],
  },

  // ---------- buying at a judicial auction ----------
  'subasta-judicial': {
    checked: CHECKED,
    items: [
      { what: b('Impuesto de transferencia por la adjudicación', 'Transfer tax on the award', 'Übertragungssteuer auf den Zuschlag'), by: 'DGII', kind: 'state', pct: 3, of: b('el valor del inmueble adjudicado', 'the value of the property awarded', 'des Werts der zugeschlagenen Immobilie'), src: SRC.transfer },
      { what: b('Registro de la adjudicación en el Registro de Títulos', 'Registering the award at the Title Registry', 'Eintragung des Zuschlags beim Registro de Títulos'), by: 'Registro Inmobiliario', kind: 'state', dop: 1000, src: SRC.adjudication },
      { what: b('Cargo de la Ley 33-91 por el nuevo título', 'Law 33-91 charge for the new title', 'Abgabe nach Ley 33-91 für den neuen Titel'), by: 'DGII', kind: 'state', dop: 20, per: b('por título', 'per title', 'pro Titel'), src: SRC.adjudication },
    ],
    note: b('Lo que se paga por el inmueble en la subasta es aparte. El Registro de Títulos pide el recibo del impuesto de la DGII (o la certificación de exención) para inscribir la adjudicación.', 'What you pay for the property at the auction is separate. The Title Registry asks for the DGII tax receipt (or an exemption certificate) to register the award.', 'Was Sie bei der Versteigerung für die Immobilie zahlen, ist gesondert. Das Registro de Títulos verlangt für die Eintragung des Zuschlags den Steuerbeleg der DGII (oder eine Befreiungsbescheinigung).'),
  },

  // ---------- vehicles and firearms ----------
  'vehiculo-tramites': {
    checked: CHECKED,
    items: [
      { what: b('Duplicado de matrícula por pérdida o deterioro', 'Duplicate registration certificate (lost or damaged)', 'Duplikat der Zulassungsbescheinigung (verloren oder beschädigt)'), by: 'DGII', kind: 'state', dop: 100, when: b('si se perdió la matrícula', 'if the registration was lost', 'wenn die Zulassung verloren ging'), src: SRC.vehDuplicate },
      { what: b('Levantamiento de una oposición', 'Lifting a lien or block', 'Aufhebung einer Belastung oder Sperre'), by: 'DGII', kind: 'state', dop: 100, when: b('si el vehículo tiene una oposición', 'if the vehicle has a lien or block', 'wenn das Fahrzeug eine Belastung oder Sperre hat'), src: SRC.vehLien },
      { what: b('Impresión de la nueva matrícula', 'Printing the new registration', 'Druck der neuen Zulassung'), by: 'DGII', kind: 'state', dop: 100, when: b('al levantar una oposición o traspasar', 'when lifting a lien or transferring', 'bei Aufhebung einer Belastung oder bei Übertragung'), src: SRC.vehLien },
      { what: b('Impuesto de traspaso', 'Transfer tax', 'Übertragungssteuer'), by: 'DGII', kind: 'state', pct: 2, of: b('el valor del vehículo', 'the vehicle value', 'des Fahrzeugwerts'), when: b('si hay que traspasar el vehículo', 'if the vehicle must be transferred', 'wenn das Fahrzeug übertragen werden muss'), src: SRC.vehTransfer },
    ],
  },
  'armas-fuego': {
    checked: CHECKED,
    items: [
      { what: b('Pruebas balística y biométrica', 'Ballistic and biometric tests', 'Ballistische und biometrische Prüfungen'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 4620, when: b('licencia nueva o traspaso', 'new licence or transfer', 'neue Erlaubnis oder Übertragung'), src: SRC.gunNew },
      { what: b('Licencia de tenencia nueva para pistola o revólver', 'New possession licence for a pistol or revolver', 'Neue Besitzerlaubnis für Pistole oder Revolver'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 6345, when: b('licencia nueva (escopeta: RD$4,720)', 'new licence (shotgun: RD$4,720)', 'neue Erlaubnis (Flinte: RD$4,720)'), src: SRC.gunNew },
      { what: b('Pruebas balística y biométrica', 'Ballistic and biometric tests', 'Ballistische und biometrische Prüfungen'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 3267, when: b('renovación o duplicado', 'renewal or duplicate', 'Erneuerung oder Duplikat'), src: SRC.gunRenew },
      { what: b('Renovación de la licencia de tenencia para pistola o revólver', 'Renewing the possession licence for a pistol or revolver', 'Erneuerung der Besitzerlaubnis für Pistole oder Revolver'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 5045, when: b('renovación', 'renewal', 'Erneuerung'), src: SRC.gunRenew },
      { what: b('Licencia de traspaso para pistola o revólver', 'Transfer licence for a pistol or revolver', 'Übertragungserlaubnis für Pistole oder Revolver'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 11345, when: b('traspaso (escopeta: RD$4,720)', 'transfer (shotgun: RD$4,720)', 'Übertragung (Flinte: RD$4,720)'), src: SRC.gunTransfer },
      { what: b('Duplicado de la licencia', 'Duplicate licence', 'Duplikat der Erlaubnis'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 805, when: b('si se perdió la licencia', 'if the licence was lost', 'wenn die Erlaubnis verloren ging'), src: SRC.gunDuplicate },
      { what: b('Licencia de porte (emisión o renovación)', 'Carry permit (issue or renewal)', 'Trageerlaubnis (Ausstellung oder Erneuerung)'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 805, when: b('si además quiere portar el arma', 'if you also want to carry the weapon', 'wenn Sie die Waffe auch tragen möchten'), src: SRC.gunNew },
    ],
    note: b('Se paga solo lo que corresponde a su trámite: licencia nueva, renovación, traspaso o duplicado.', 'You pay only what applies to your procedure: new licence, renewal, transfer or duplicate.', 'Sie zahlen nur, was für Ihr Verfahren gilt: neue Erlaubnis, Erneuerung, Übertragung oder Duplikat.'),
  },

  // ---------- more claims: first by agreement, in court only if needed ----------
  'prestamos-apps': civilIfCourt([PROCONS]),
  'fondos-bloqueados': civilIfCourt(),
  'inversionista-reclamo': civilIfCourt(),
  'muerte-familiar': civilIfCourt(),
  'muerte-por-accidente': civilIfCourt(),
  'retencion-clinica': civilIfCourt(),
  'clinicas-facturas': civilIfCourt(),
  'reclamo-profesional': civilIfCourt(),
  'cambio-abogado': { checked: CHECKED, items: court(b('si hay que notificar el cambio por acto de alguacil', 'if the change must be served by an alguacil', 'wenn die Änderung per alguacil zugestellt werden muss')), note: COURT_NOTE },

  // ---------- health insurer: amparo is free ----------
  'ars-reclamo': {
    checked: CHECKED,
    items: [free(b('Amparo ante el tribunal', 'Amparo claim in court', 'Amparo-Klage vor Gericht'), 'Poder Judicial', SRC.amparo, b('si la ARS no cubre y hay que ir al tribunal', 'if the insurer still refuses and the case goes to court', 'wenn die Versicherung weiter ablehnt und der Fall vor Gericht kommt'))],
    note: b('El amparo es gratuito: no se pagan tasas, sellos ni impuestos. Si la reclamación se lleva antes ante la DIDA o la SISALRIL, se lo confirmamos al revisar el caso.', 'Amparo is free: no court fees, stamps or taxes are paid. If the claim first goes to DIDA or SISALRIL, we confirm any cost when we review the case.', 'Der amparo ist kostenlos: Es fallen keine Gerichtsgebühren, Stempel oder Steuern an. Geht die Beschwerde zuerst an DIDA oder SISALRIL, bestätigen wir mögliche Kosten bei der Prüfung des Falls.'),
  },

  // ---------- your data on the internet ----------
  'derecho-olvido': {
    checked: CHECKED,
    items: [
      free(b('Supresión o corrección de sus datos', 'Deleting or correcting your data', 'Löschung oder Berichtigung Ihrer Daten'), 'Quien publica o trata los datos', SRC.dataFix),
      HABEAS_DATA,
    ],
  },
};
