// What the State and third parties charge on top of the fee: trademarks and intellectual property (see README.md here).
// ONAPI amounts are from its fee tables in force since 31 March 2023; ONDA amounts from its published fee table.
// Verified 2026-12 against the official PDFs linked in SRC.
const b = (es, en) => ({ es, en });
const C = '2026-12';

const SRC = {
  signos: { t: 'ONAPI, Tasas de servicio de Signos Distintivos vigentes desde el 31 de marzo de 2023', u: 'https://www.onapi.gob.do/index.php/tasas-servicios-2023?download=96:tasas-signos-distintivos-2' },
  inv: { t: 'ONAPI, Tasas de servicio de Invenciones vigentes desde el 31 de marzo de 2023', u: 'https://www.onapi.gob.do/index.php/invenciones/tasas-invenciones-2?download=95:tasas-invenciones-2023' },
  onda: { t: 'ONDA, Tasas de servicios', u: 'https://onda.gob.do/wp-content/uploads/2025/11/TASAS-DE-SERVICIOS.pdf' },
};

const ADD = b('si la marca cubre más de una clase', 'if the mark covers more than one class');
const PER = b('por cada clase adicional', 'per additional class');
const solicitud = { what: b('Solicitud de registro de marca', 'Trademark application'), by: 'ONAPI', kind: 'state', dop: 5720, src: SRC.signos };
const publicacion = { what: b('Publicación de la solicitud', 'Publication of the application'), by: 'ONAPI', kind: 'state', dop: [1210, 1645], src: SRC.signos };
const clase = { what: b('Clase adicional', 'Additional class'), by: 'ONAPI', kind: 'state', dop: 4110, per: PER, when: ADD, src: SRC.signos };
const clasePub = { what: b('Publicación de la clase adicional', 'Publication of the additional class'), by: 'ONAPI', kind: 'state', dop: 1210, per: PER, when: ADD, src: SRC.signos };
const pubNote = b('La publicación cuesta RD$1,210 si la marca es solo de palabras y RD$1,645 si lleva logo. El registro dura diez años.',
  'Publication costs RD$1,210 for a word-only mark and RD$1,645 if it includes a logo. Registration lasts ten years.');
const marca = { checked: C, items: [solicitud, publicacion, clase, clasePub], note: pubNote };

const IF_TR = b('si se cede una marca o nombre registrado', 'if a registered mark or name is assigned');
const traspaso = [
  { what: b('Inscripción del traspaso', 'Recording the transfer'), by: 'ONAPI', kind: 'state', dop: 2875, when: IF_TR, src: SRC.signos },
  { what: b('Publicación del traspaso', 'Publication of the transfer'), by: 'ONAPI', kind: 'state', dop: 1210, when: IF_TR, src: SRC.signos },
];
const IF_ONDA = b('si se inscribe el contrato en ONDA', 'if the contract is recorded at ONDA');
const ondaContrato = [
  { what: b('Inscripción de un contrato que transfiere derechos de autor', 'Recording a contract that transfers copyright'), by: 'ONDA', kind: 'state', dop: 2000, when: b('si se inscribe en ONDA y el valor del contrato no pasa de RD$200,000', 'if recorded at ONDA and the contract is worth up to RD$200,000'), src: SRC.onda },
  { what: b('Inscripción de un contrato que transfiere derechos de autor', 'Recording a contract that transfers copyright'), by: 'ONDA', kind: 'state', pct: 1, of: b('el valor del contrato', 'the contract value'), when: b('si se inscribe en ONDA y el valor pasa de RD$200,000', 'if recorded at ONDA and the value exceeds RD$200,000'), src: SRC.onda },
];

// Added 2026-12: court cases reuse the sourced court costs of the claims area (reclamos.js).
const R = require('./reclamos');
const IF_COPY = b('si el caso es de derecho de autor y se pide a ONDA', 'if it is a copyright case brought to ONDA');
const ondaCase = [
  { what: b('Solicitud de medida cautelar a ONDA', 'Request for an interim measure at ONDA'), by: 'ONDA', kind: 'state', dop: [4500, 6000], per: b('RD$4,500 en Santo Domingo, RD$6,000 en el interior', 'RD$4,500 in Santo Domingo, RD$6,000 elsewhere'), when: IF_COPY, src: SRC.onda },
  { what: b('Inspección de ONDA', 'ONDA inspection'), by: 'ONDA', kind: 'state', dop: [5000, 8000], per: b('RD$5,000 en Santo Domingo y Santiago, RD$8,000 en el interior', 'RD$5,000 in Santo Domingo and Santiago, RD$8,000 elsewhere'), when: IF_COPY, src: SRC.onda },
];

const ownWork = b('Redactamos y revisamos los contratos y documentos; esto no requiere tasas del Estado ni pagos a terceros.', 'We draft and review the contracts and documents; this involves no state fees or third-party payments.');

module.exports = {
  'busqueda-marca': { checked: C, items: [
    { what: b('Búsqueda de antecedentes en ONAPI', 'Prior-mark search at ONAPI'), by: 'ONAPI', kind: 'state', dop: 600, src: SRC.signos },
  ] },
  marca,
  'marca-personal': marca,
  'marca-gestion': { checked: C, items: [
    { what: b('Solicitud de renovación', 'Renewal application'), by: 'ONAPI', kind: 'state', dop: 3305, when: b('si se renueva', 'for a renewal'), src: SRC.signos },
    { what: b('Publicación de la renovación', 'Publication of the renewal'), by: 'ONAPI', kind: 'state', dop: 1210, when: b('si se renueva', 'for a renewal'), src: SRC.signos },
    { what: b('Recargo por renovar tarde', 'Late renewal surcharge'), by: 'ONAPI', kind: 'state', dop: 545, per: b('por cada mes o fracción de retraso', 'per month or part of a month overdue'), when: b('si se renueva después del vencimiento, dentro del plazo de gracia', 'if renewed after expiry, within the grace period'), src: SRC.signos },
    ...traspaso,
    { what: b('Oposición a una solicitud de un tercero', 'Opposition to a third party’s application'), by: 'ONAPI', kind: 'state', dop: 3545, when: b('si presentamos una oposición', 'if we file an opposition'), src: SRC.signos },
  ] },
  'cesion-pi': { checked: C, items: [...traspaso, ...ondaContrato],
    note: b('Inscribir en ONDA la cesión de una obra o un software es opcional, pero da fecha cierta frente a terceros.', 'Recording an assignment of a work or software at ONDA is optional, but it gives a certain date against third parties.') },
  'derecho-autor': { checked: C, items: [
    { what: b('Registro de obra musical', 'Registering a musical work'), by: 'ONDA', kind: 'state', dop: 500, when: b('si es una canción o pieza musical', 'for a song or musical piece'), src: SRC.onda },
    { what: b('Registro de libro', 'Registering a book'), by: 'ONDA', kind: 'state', dop: 3000, when: b('si es un libro o libro electrónico', 'for a book or e-book'), src: SRC.onda },
    { what: b('Registro de fotografía, dibujo o pintura', 'Registering a photo, drawing or painting'), by: 'ONDA', kind: 'state', dop: 1000, when: b('si es una obra visual', 'for a visual work'), src: SRC.onda },
    { what: b('Registro de página web o multimedia', 'Registering a website or multimedia work'), by: 'ONDA', kind: 'state', dop: 3000, when: b('si es una página web', 'for a website'), src: SRC.onda },
    { what: b('Registro de programa de computadora', 'Registering a computer program'), by: 'ONDA', kind: 'state', dop: 10000, when: b('si es un software o app', 'for software or an app'), src: SRC.onda },
  ], note: b('La tasa de ONDA depende del tipo de obra; su tabla publicada (enlazada) tiene el monto de cada tipo, por ejemplo RD$7,000 un largometraje o RD$1,500 una obra de teatro.', 'The ONDA fee depends on the type of work; its published table (linked) lists each type, e.g. RD$7,000 for a feature film or RD$1,500 for a play.') },
  software: { checked: C, items: [
    { what: b('Registro de programa de computadora', 'Registering a computer program'), by: 'ONDA', kind: 'state', dop: 10000, when: b('si se registra el software', 'if the software is registered'), src: SRC.onda },
  ], note: b('Los contratos de desarrollo y de confidencialidad no tienen tasas del Estado.', 'Development and confidentiality contracts carry no state fees.') },
  'lema-rotulo': { checked: C, items: [
    { what: b('Solicitud de registro de lema comercial', 'Slogan application'), by: 'ONAPI', kind: 'state', dop: 5720, when: b('si se registra un lema', 'for a slogan'), src: SRC.signos },
    { what: b('Publicación del lema', 'Publication of the slogan'), by: 'ONAPI', kind: 'state', dop: 1210, when: b('si se registra un lema', 'for a slogan'), src: SRC.signos },
    { what: b('Registro y publicación de rótulo o emblema', 'Sign or emblem registration and publication'), by: 'ONAPI', kind: 'state', dop: 6660, when: b('si se registra un rótulo o emblema', 'for a shop sign or emblem'), src: SRC.signos },
  ] },
  'marca-colectiva': { checked: C, items: [
    { what: b('Solicitud de registro de marca colectiva o de certificación', 'Collective or certification mark application'), by: 'ONAPI', kind: 'state', dop: 5720, src: SRC.signos },
    { what: b('Publicación de la marca y reseña del reglamento de uso', 'Publication of the mark and summary of its rules of use'), by: 'ONAPI', kind: 'state', dop: 3020, src: SRC.signos },
    clase, clasePub,
  ] },
  'indicacion-geografica': { checked: C, items: [
    { what: b('Solicitud de denominación de origen o indicación geográfica', 'Appellation of origin or geographical indication application'), by: 'ONAPI', kind: 'state', dop: 9870, src: SRC.signos },
    { what: b('Publicación', 'Publication'), by: 'ONAPI', kind: 'state', dop: 3020, src: SRC.signos },
  ] },
  'marca-objecion': { checked: C, items: [
    { what: b('Recurso de reconsideración', 'Request for reconsideration'), by: 'ONAPI', kind: 'state', dop: 3545, when: b('si hay que recurrir la decisión que negó la marca', 'if the refusal must be appealed for reconsideration'), src: SRC.signos },
  ] },
  'marca-cancelacion': { checked: C, items: [
    { what: b('Acción de cancelación por falta de uso', 'Non-use cancellation action'), by: 'ONAPI', kind: 'state', dop: 3545, when: b('si se pide la cancelación por falta de uso', 'for a non-use cancellation'), src: SRC.signos },
    { what: b('Acción de nulidad', 'Nullity action'), by: 'ONAPI', kind: 'state', dop: 3970, when: b('si se pide la nulidad del registro', 'for a nullity action'), src: SRC.signos },
  ] },
  patente: { checked: C, items: [
    { what: b('Solicitud de patente de invención', 'Invention patent application'), by: 'ONAPI', kind: 'state', dop: 13225, when: b('si es una invención', 'for an invention'), src: SRC.inv },
    { what: b('Examen de fondo de la patente de invención', 'Substantive examination of the invention patent'), by: 'ONAPI', kind: 'state', dop: 15870, when: b('si es una invención', 'for an invention'), src: SRC.inv },
    { what: b('Solicitud de modelo de utilidad', 'Utility model application'), by: 'ONAPI', kind: 'state', dop: 9255, when: b('si es un modelo de utilidad', 'for a utility model'), src: SRC.inv },
    { what: b('Examen de fondo del modelo de utilidad', 'Substantive examination of the utility model'), by: 'ONAPI', kind: 'state', dop: 10580, when: b('si es un modelo de utilidad', 'for a utility model'), src: SRC.inv },
    { what: b('Registro y examen de diseño industrial (de 1 a 5 diseños)', 'Industrial design registration and examination (1 to 5 designs)'), by: 'ONAPI', kind: 'state', dop: 14150, when: b('si es un diseño industrial', 'for an industrial design'), src: SRC.inv },
    { what: b('Publicación de la solicitud', 'Publication of the application'), by: 'ONAPI', kind: 'state', dop: 3965, src: SRC.inv },
    { what: b('Publicación de la concesión o del registro', 'Publication of the grant or registration'), by: 'ONAPI', kind: 'state', dop: 5290, when: b('cuando ONAPI concede la patente o el registro', 'when ONAPI grants the patent or registration'), src: SRC.inv },
    { what: b('Páginas adicionales', 'Additional pages'), by: 'ONAPI', kind: 'state', dop: 75, per: b('por cada hoja por encima de 30', 'per page above 30'), when: b('si la solicitud de patente pasa de 30 hojas', 'if the patent application exceeds 30 pages'), src: SRC.inv },
  ], note: b('Una vez concedida, la patente se mantiene con pagos anuales a ONAPI: RD$6,610 por año del segundo al cuarto, y más en los años siguientes según su tabla. De 6 a 20 diseños industriales, el registro cuesta RD$19,835.',
    'Once granted, a patent is kept in force with yearly payments to ONAPI: RD$6,610 a year for years two to four, and more in later years per its table. For 6 to 20 industrial designs, registration costs RD$19,835.') },
  'busqueda-patente': { checked: C, items: [
    { what: b('Búsqueda oficial en los registros de ONAPI (hasta 10 referencias)', 'Official search of ONAPI records (up to 10 references)'), by: 'ONAPI', kind: 'state', dop: 5290, when: b('si se pide también la búsqueda oficial de ONAPI', 'if ONAPI’s official search is also requested'), src: SRC.inv },
  ], note: b('Nuestro informe de antecedentes no requiere tasas; la búsqueda oficial de ONAPI es opcional y cuesta RD$396.75 por cada referencia adicional, hasta 20.', 'Our prior-art report involves no fees; ONAPI’s official search is optional and costs RD$396.75 per additional reference, up to 20.') },
  'musica-entretenimiento': { checked: C, items: [
    { what: b('Registro de obra musical', 'Registering a musical work'), by: 'ONDA', kind: 'state', dop: 500, when: b('si se registra una canción', 'if a song is registered'), src: SRC.onda },
    { what: b('Registro de fonograma', 'Registering a sound recording'), by: 'ONDA', kind: 'state', dop: 1500, when: b('si se registra una grabación', 'if a recording is registered'), src: SRC.onda },
    ...ondaContrato,
  ], note: b('Los registros e inscripciones en ONDA son opcionales; redactar y negociar los contratos no tiene tasas del Estado.', 'ONDA registrations and recordings are optional; drafting and negotiating the contracts carries no state fees.') },
  'licencias-software-auditoria': { checked: C, none: true, why: b('Revisamos sus licencias y respondemos al fabricante; no hay tasas del Estado. Si hay que comprar licencias, ese es un gasto de su negocio con el fabricante.', 'We review your licences and answer the vendor; there are no state fees. If licences must be bought, that is a cost of your business with the vendor.') },
  'auditoria-pi': { checked: C, none: true, why: b('Revisamos sus activos y le entregamos un informe; registrar lo que falte es un servicio aparte con sus propias tasas.', 'We review your assets and give you a report; registering what is missing is a separate service with its own fees.') },
  'retiro-contenido': { checked: C, none: true, why: b('Los reclamos a plataformas, tiendas en línea y servidores no tienen costo.', 'Takedown notices to platforms, online stores and hosts are free to file.') },
  'cuenta-suspendida': { checked: C, none: true, why: b('Las apelaciones ante redes sociales, tiendas de apps y marketplaces no tienen costo.', 'Appeals to social networks, app stores and marketplaces are free to file.') },
  'contrato-editorial': { checked: C, none: true, why: ownWork },
  'creativos-encargos': { checked: C, none: true, why: ownWork },
  'videojuegos-esports': { checked: C, none: true, why: ownWork },
  'ia-empresa': { checked: C, none: true, why: ownWork },
  // ---------- added 2026-12 ----------
  'litigio-pi': { checked: C, items: [...ondaCase, ...R.deudas.items], note: R.deudas.note },
  'defensa-infraccion-pi': { checked: C, items: R.deudas.items, note: R.deudas.note },
  'publicidad-imagen': { checked: C, items: R.deudas.items, note: b('Redactar las autorizaciones de uso de imagen no tiene tasas del Estado. ' + R.deudas.note.es, 'Drafting image-use releases carries no state fees. ' + R.deudas.note.en) },
  'regalias-gestion-colectiva': { checked: C, items: [
    { what: b('Registro de obra musical', 'Registering a musical work'), by: 'ONDA', kind: 'state', dop: 500, per: b('por obra', 'per work'), when: b('si hay obras sin registrar', 'if works are unregistered'), src: SRC.onda },
    { what: b('Registro de fonograma', 'Registering a sound recording'), by: 'ONDA', kind: 'state', dop: 1500, per: b('por grabación', 'per recording'), when: b('si hay grabaciones sin registrar', 'if recordings are unregistered'), src: SRC.onda },
  ], note: b('La afiliación a la sociedad de gestión colectiva y sus descuentos los fijan sus propios estatutos; se los explicamos antes.', 'Membership of the collecting society and its deductions are set by its own statutes; we explain them first.') },
  'permisos-uso-obras': { checked: C, items: ondaContrato,
    note: b('Inscribir la licencia en ONDA es opcional. Lo que el titular cobre por autorizar el uso lo negocia usted con él; no es un costo del servicio.', 'Recording the licence at ONDA is optional. What the rights holder charges for the permission is negotiated with them; it is not a cost of the service.') },
  'musica-en-negocios': { checked: C, none: true, why: b('Le decimos qué debe pagar y a quién, y respondemos los cobros; esto no tiene tasas del Estado. Lo que cobre una sociedad de gestión por la música es un gasto de su negocio según su tarifa, no un costo del servicio.', 'We tell you what you owe and to whom, and answer the demands; this carries no state fees. What a collecting society charges for music is a cost of your business at its rate, not a cost of the service.') },
};
