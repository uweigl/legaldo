// Claims & disputes (area 'reclamos'): what the State and third parties charge on top of the firm's fee.
// Schema: see README.md here. Amounts checked December 2026. Services not listed here keep the general note
// because no sourced amount was found for them (penal cases, regulators without a published fee, and others).
const b = (es, en) => ({ es, en });
const CHECKED = '2026-12';

// ---------- sources ----------
const SRC = {
  stamp: { t: 'DGII, sellos y recibos: sello del Colegio de Abogados (Ley 3-19), RD$50', u: 'https://ayuda.dgii.gov.do/conversations/informacin-general/ca2269-cules-sellos-y-recibos-puedo-adquirir-en-las-administraciones-locales-colecturas-centros-de-servicios-y-estafetas/5f3c17618cd858ce879a9ab5' },
  alguacil: { t: 'Asociación Dominicana de Alguaciles, citada por elCaribe (no hay tarifa oficial)', u: 'https://www.elcaribe.com.do/sin-categoria/los-alguaciles-aspiran-que-valore-papel-justicia/' },
  register: { t: 'Ayuntamientos de San Cristóbal (RD$200) e Higüey (RD$500): registro de actos de alguacil', u: 'https://ayuntamientohiguey.gob.do/actos-judiciales-y-extrajudiciales/' },
  copy: { t: 'Poder Judicial, servicios y tasas de los tribunales: copia certificada de sentencia', u: 'https://departamentosjudiciales.poderjudicial.gob.do/servicios-informativos/' },
  hjp: { t: 'Registro Inmobiliario, hipoteca judicial provisional: tasa por servicio (código 018-6) y Ley 33-91', u: 'https://ri.gob.do/wp-content/uploads/Tramites/DNRT/HIPOTECA_JUDICIAL_PROVISIONAL.pdf' },
  transfer: { t: 'Ley 173-07, art. 7: 3% sobre transferencias inmobiliarias, incluidas las adjudicaciones', u: 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/Codigo%20Tributario%20y%20Leyes%20que%20lo%20modifican%20y%20complementan/173-07.pdf' },
  notary: { t: 'Ley 140-15 del Notariado, art. 66: RD$1,000 por vacación de una hora, RD$2,000 de tres horas', u: 'https://poderjudicial.gob.do/wp-content/uploads/2021/06/LEY_ley_notariado.pdf' },
  proconsumidor: { t: 'Portal de servicios del Gobierno: Pro Consumidor, atención a reclamaciones (gratis)', u: 'https://www.gob.do/servicios/atencion-a-reclamaciones' },
  prousuario: { t: 'ProUsuario, Superintendencia de Bancos: servicios libres de costo', u: 'https://prousuario.gob.do/' },
  sis: { t: 'Superintendencia de Seguros: solicitud de conciliación (gratis)', u: 'https://sis.gob.do/servicios/solicitud-de-conciliacion/' },
  protecom: { t: 'Portal de servicios del Gobierno: Protecom en línea (gratis)', u: 'https://www.gob.do/servicios/protecom-en-linea' },
  protecomCopy: { t: 'Protecom: los reclamos son gratis; copia certificada de la decisión, RD$2,000', u: 'https://protecom.gob.do/tab/estadisticas-protecom-reclamaciones-2026/' },
  indotel: { t: 'Indotel: atención de reclamación (gratis)', u: 'https://indotel.gob.do/todos-los-servicios/atencion-de-reclamacion-caso-de-queja/' },
  constitutional: { t: 'Ley 137-11, art. 7.6: la justicia constitucional no está sujeta a sellos, fianzas ni gastos', u: 'https://drlawyer.com/espanol/leyes/ley-137-11-organica-del-tribunal-constitucional-y-procedimientos-constitucionales/' },
  info: { t: 'Ley 200-04 de Libre Acceso a la Información Pública: gratis, salvo reproducción y envío', u: 'https://www.sb.gob.do/media/txeemcgn/ley-200-04.pdf' },
  dgii: { t: 'DGII, recurso de reconsideración: costo gratuito', u: 'https://dgii.gov.do/servicios/Paginas/det-Reconsideracion-Reclamos-RecursoDeReconsideracion.aspx' },
};

// ---------- the usual costs ----------
const PER_ACT = b('por cada acto', 'per act');
const COURT = b('si el caso llega al tribunal', 'if the case goes to court');

// A civil or commercial court case: the lawyers' stamp on each filing, the alguacil who serves each act and its
// registration at the town hall, and the certified copy of the judgment. `when` marks the costs that only apply
// if a claim handled first out of court ends up in court.
function court(when) {
  const w = when ? { when } : {};
  return [
    { what: b('Sello del Colegio de Abogados (Ley 3-19) en cada escrito o acto', 'Bar stamp (Law 3-19) on each filing or act'), by: 'DGII', kind: 'state', dop: 50, per: b('por escrito o acto', 'per filing or act'), ...w, src: SRC.stamp },
    { what: b('Alguacil que notifica cada acto', 'Alguacil (process server) for each act served'), by: 'Alguacil', kind: 'third', dop: [700, 1200], per: PER_ACT, ...w, src: SRC.alguacil },
    { what: b('Registro de cada acto de alguacil', 'Registration of each alguacil act'), by: 'Ayuntamiento (Registro Civil y Conservaduría de Hipotecas)', kind: 'state', dop: [200, 500], per: PER_ACT, ...w, src: SRC.register },
    { what: b('Copia certificada de la sentencia', 'Certified copy of the judgment'), by: 'Poder Judicial', kind: 'state', dop: [110, 155], per: b('por copia', 'per copy'), ...w, src: SRC.copy },
  ];
}
const COURT_NOTE = b(
  'Cuántos actos de alguacil hacen falta depende del caso (demanda, notificación de la sentencia, embargo…). El alguacil no tiene tarifa oficial: cada uno fija su precio, que sube con la distancia y la urgencia. El registro del acto cambia según el ayuntamiento.',
  'How many alguacil acts are needed depends on the case (the claim, serving the judgment, an attachment…). Alguaciles have no official tariff: each sets a price, which rises with distance and urgency. Registering the act costs different amounts in each town hall.');

const free = (what, by, src, when) => ({ what, by, kind: 'state', dop: 0, ...(when ? { when } : {}), src });
const PROCONS = free(b('Reclamación ante Pro Consumidor', 'Complaint to Pro Consumidor'), 'Pro Consumidor', SRC.proconsumidor);
const PROUSUARIO = free(b('Reclamación ante ProUsuario (después de reclamar al banco)', 'Complaint to ProUsuario (after claiming with the bank)'), 'Superintendencia de Bancos', SRC.prousuario);

const civil = (extra = {}) => ({ checked: CHECKED, items: court(), note: COURT_NOTE, ...extra });
const civilIfCourt = (first = [], extra = {}) => ({ checked: CHECKED, items: [...first, ...court(COURT)], note: COURT_NOTE, ...extra });

const HJP = [
  { what: b('Inscripción de hipoteca judicial provisional', 'Registering a provisional judicial mortgage'), by: 'Registro Inmobiliario', kind: 'state', dop: 1000, when: b('si se inscribe sobre un inmueble del deudor', 'if it is registered on the debtor’s property'), src: SRC.hjp },
  { what: b('Recibo de la Ley 33-91 para la inscripción', 'Law 33-91 receipt for the registration'), by: 'DGII', kind: 'state', dop: 10, when: b('si se inscribe sobre un inmueble del deudor', 'if it is registered on the debtor’s property'), src: SRC.hjp },
];

const NOTARY = { what: b('Acta de comprobación del notario', 'Notary’s certified record of the facts'), by: 'Notario', kind: 'third', dop: [1000, 2000], per: b('por diligencia, según dure (una o tres horas)', 'per visit, by length (one or three hours)'), src: SRC.notary };
const NOTARY_NOTE = b('Es la tarifa mínima que fija la Ley 140-15; el notario puede cobrar más si la diligencia es larga o fuera de su oficina.', 'This is the minimum set by Law 140-15; the notary may charge more if the visit is long or away from the office.');

const CONSTITUTIONAL_ITEMS = [
  free(b('Tasas y sellos del tribunal', 'Court fees and stamps'), 'Poder Judicial', SRC.constitutional),
  { what: b('Alguacil que notifica la acción y la sentencia', 'Alguacil who serves the claim and the judgment'), by: 'Alguacil', kind: 'third', dop: [700, 1200], per: PER_ACT, src: SRC.alguacil },
];
const CONSTITUTIONAL_NOTE = b('La justicia constitucional es gratuita: no se pagan tasas ni sellos al tribunal. Solo se paga al alguacil cuando hay que notificar; no tiene tarifa oficial y cada uno fija su precio.', 'Constitutional justice is free: no court fees or stamps are paid. Only the alguacil is paid when something must be served; there is no official tariff and each sets a price.');

const DGII_RECON = free(b('Recurso de reconsideración ante la DGII', 'Reconsideration appeal to the DGII'), 'DGII', SRC.dgii, b('en la etapa ante la DGII', 'at the DGII stage'));
const TSA_STAMP = { what: b('Sello del Colegio de Abogados (Ley 3-19) en cada escrito ante el tribunal', 'Bar stamp (Law 3-19) on each court filing'), by: 'DGII', kind: 'state', dop: 50, per: b('por escrito', 'per filing'), when: b('si se recurre ante el Tribunal Superior Administrativo', 'if appealed to the Higher Administrative Court'), src: SRC.stamp };
const tax = () => ({ checked: CHECKED, items: [DGII_RECON, TSA_STAMP], note: b('Si el tribunal ordena notificar por alguacil, también se paga al alguacil, que no tiene tarifa oficial.', 'If the court orders service by alguacil, the alguacil is also paid; there is no official tariff.') });

module.exports = {
  // ---------- court cases (civil and commercial) ----------
  'demanda-civil': civil(),
  'defensa-demanda': civil(),
  'ejecucion': civil({ note: b(COURT_NOTE.es + ' Si se embarga un inmueble, la ley exige además publicar avisos en un periódico; su costo depende del periódico.', COURT_NOTE.en + ' If a property is attached, the law also requires notices in a newspaper; their cost depends on the newspaper.') }),
  'apelacion': civil(),
  'responsabilidad-civil': civil(),
  'competencia-desleal': civil(),
  'socio-minoritario': civil(),
  'referimiento': civil(),
  'sentencia-en-defecto': civil(),
  'suspension-ejecucion': civil(),
  'levantamiento-embargo': civil(),
  'bienes-embargados-tercero': civil(),
  'oferta-real-pago': civil(),
  'cheque-sin-fondos': civil(),
  'fiador-garante': civil(),
  'apoyo-abogados-extranjeros': civil(),
  'embargo-conservatorio': { checked: CHECKED, items: [...court(), ...HJP], note: COURT_NOTE },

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
  'seguro-reclamo': civilIfCourt([free(b('Conciliación ante la Superintendencia de Seguros', 'Conciliation at the Superintendency of Insurance'), 'Superintendencia de Seguros', SRC.sis)]),
  'servicios-publicos': {
    checked: CHECKED,
    items: [
      free(b('Reclamación por la luz ante Protecom', 'Electricity complaint to Protecom'), 'Protecom', SRC.protecom, b('si es la luz', 'for electricity')),
      { what: b('Copia certificada de la decisión de Protecom', 'Certified copy of Protecom’s decision'), by: 'Protecom', kind: 'state', dop: 2000, when: b('solo si la pide', 'only if you ask for it'), src: SRC.protecomCopy },
      free(b('Reclamación por teléfono o internet ante Indotel', 'Phone or internet complaint to Indotel'), 'Indotel', SRC.indotel, b('si es teléfono, cable o internet', 'for phone, cable or internet')),
      ...court(COURT),
    ],
    note: COURT_NOTE,
  },
  'fraude-electrico': {
    checked: CHECKED,
    items: [
      free(b('Reclamación ante Protecom', 'Complaint to Protecom'), 'Protecom', SRC.protecom),
      { what: b('Copia certificada de la decisión de Protecom', 'Certified copy of Protecom’s decision'), by: 'Protecom', kind: 'state', dop: 2000, when: b('solo si la pide', 'only if you ask for it'), src: SRC.protecomCopy },
      ...court(COURT),
    ],
    note: COURT_NOTE,
  },

  // ---------- constitutional actions: free ----------
  'amparo': { checked: CHECKED, items: CONSTITUTIONAL_ITEMS, note: CONSTITUTIONAL_NOTE },
  'amparo-salud': { checked: CHECKED, items: CONSTITUTIONAL_ITEMS, note: CONSTITUTIONAL_NOTE },
  'habeas-data': { checked: CHECKED, items: CONSTITUTIONAL_ITEMS, note: CONSTITUTIONAL_NOTE },
  'habeas-corpus': { checked: CHECKED, none: true, why: b('El hábeas corpus es gratuito: la justicia constitucional no cobra tasas, sellos ni fianzas (Ley 137-11, art. 7.6), y el juez ordena la presentación de la persona.', 'Habeas corpus is free: constitutional justice charges no fees, stamps or bonds (Law 137-11, art. 7.6), and the judge orders the person to be brought in.') },
  'inconstitucionalidad': { checked: CHECKED, none: true, why: b('La acción ante el Tribunal Constitucional es gratuita: no se pagan tasas, sellos ni fianzas (Ley 137-11, art. 7.6), y el propio tribunal hace las notificaciones.', 'An action before the Constitutional Court is free: no fees, stamps or bonds are paid (Law 137-11, art. 7.6), and the court serves its own notices.') },

  // ---------- public information ----------
  'acceso-informacion': {
    checked: CHECKED,
    items: [free(b('Solicitud de información pública', 'Public information request'), 'Institución que tiene la información', SRC.info)],
    note: b('Si pide copias o envío, la institución puede cobrar solo lo que cuesta reproducirlas (por ejemplo, unos pesos por página) y le dice el monto por escrito antes de pagar.', 'If you ask for copies or delivery, the institution may only charge what reproducing them costs (for example, a few pesos per page) and tells you the amount in writing before you pay.'),
  },

  // ---------- tax disputes ----------
  'contencioso-tributario': tax(),
  'cobro-coactivo-dgii': tax(),
  'prescripcion-fiscal': tax(),
  'responsabilidad-fiscal-socios': tax(),

  // ---------- evidence ----------
  'prueba-digital': { checked: CHECKED, items: [NOTARY], note: NOTARY_NOTE },
  'preservacion-pruebas': { checked: CHECKED, items: [NOTARY], note: NOTARY_NOTE },

  // ---------- buying at a judicial auction ----------
  'subasta-judicial': {
    checked: CHECKED,
    items: [
      { what: b('Impuesto de transferencia por la adjudicación', 'Transfer tax on the award'), by: 'DGII', kind: 'state', pct: 3, of: b('el valor del inmueble adjudicado', 'the value of the property awarded'), src: SRC.transfer },
      { what: b('Sello del Colegio de Abogados (Ley 3-19) en cada escrito', 'Bar stamp (Law 3-19) on each filing'), by: 'DGII', kind: 'state', dop: 50, per: b('por escrito', 'per filing'), src: SRC.stamp },
    ],
  },
};
