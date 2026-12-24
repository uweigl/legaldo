// What the State and third parties charge on top of the fee: trademarks and intellectual property (see README.md here).
// ONAPI amounts are from its fee tables in force since 31 March 2023; ONDA amounts from its published fee table.
// Verified 2026-12 against the official PDFs linked in SRC.
// Every source linked here was opened again on 2026-12-23 and its amounts match.
const b = (es, en, de) => (de ? { es, en, de } : { es, en });
const C = '2026-12';

const SRC = {
  signos: { t: 'ONAPI, Tasas de servicio de Signos Distintivos vigentes desde el 31 de marzo de 2023', u: 'https://www.onapi.gob.do/index.php/tasas-servicios-2023?download=96:tasas-signos-distintivos-2' },
  inv: { t: 'ONAPI, Tasas de servicio de Invenciones vigentes desde el 31 de marzo de 2023', u: 'https://www.onapi.gob.do/index.php/invenciones/tasas-invenciones-2?download=95:tasas-invenciones-2023' },
  onda: { t: 'ONDA, Tasas de servicios', u: 'https://onda.gob.do/wp-content/uploads/2025/11/TASAS-DE-SERVICIOS.pdf' },
};

const ADD = b('si la marca cubre más de una clase', 'if the mark covers more than one class', 'wenn die Marke mehr als eine Klasse umfasst');
const PER = b('por cada clase adicional', 'per additional class', 'pro zusätzlicher Klasse');
const solicitud = { what: b('Solicitud de registro de marca', 'Trademark application', 'Markenanmeldung'), by: 'ONAPI', kind: 'state', dop: 5720, src: SRC.signos };
const publicacion = { what: b('Publicación de la solicitud', 'Publication of the application', 'Veröffentlichung der Anmeldung'), by: 'ONAPI', kind: 'state', dop: [1210, 1645], src: SRC.signos };
const clase = { what: b('Clase adicional', 'Additional class', 'Zusätzliche Klasse'), by: 'ONAPI', kind: 'state', dop: 4110, per: PER, when: ADD, src: SRC.signos };
const clasePub = { what: b('Publicación de la clase adicional', 'Publication of the additional class', 'Veröffentlichung der zusätzlichen Klasse'), by: 'ONAPI', kind: 'state', dop: 1210, per: PER, when: ADD, src: SRC.signos };
const pubNote = b('La publicación cuesta RD$1,210 si la marca es solo de palabras y RD$1,645 si lleva logo. El registro dura diez años.',
  'Publication costs RD$1,210 for a word-only mark and RD$1,645 if it includes a logo. Registration lasts ten years.', 'Die Veröffentlichung kostet RD$1,210 für eine reine Wortmarke und RD$1,645, wenn sie ein Logo enthält. Die Eintragung gilt zehn Jahre.');
const marca = { checked: C, items: [solicitud, publicacion, clase, clasePub], note: pubNote };

const IF_TR = b('si se cede una marca o nombre registrado', 'if a registered mark or name is assigned', 'wenn eine eingetragene Marke oder ein eingetragener Name übertragen wird');
const traspaso = [
  { what: b('Inscripción del traspaso', 'Recording the transfer', 'Eintragung der Übertragung'), by: 'ONAPI', kind: 'state', dop: 2875, when: IF_TR, src: SRC.signos },
  { what: b('Publicación del traspaso', 'Publication of the transfer', 'Veröffentlichung der Übertragung'), by: 'ONAPI', kind: 'state', dop: 1210, when: IF_TR, src: SRC.signos },
];
const IF_ONDA = b('si se inscribe el contrato en ONDA', 'if the contract is recorded at ONDA', 'wenn der Vertrag bei der ONDA eingetragen wird');
const ondaContrato = [
  { what: b('Inscripción de un contrato que transfiere derechos de autor', 'Recording a contract that transfers copyright', 'Eintragung eines Vertrags über die Übertragung von Urheberrechten'), by: 'ONDA', kind: 'state', dop: 2000, when: b('si se inscribe en ONDA y el valor del contrato no pasa de RD$200,000', 'if recorded at ONDA and the contract is worth up to RD$200,000', 'wenn er bei der ONDA eingetragen wird und der Vertragswert bis RD$200,000 beträgt'), src: SRC.onda },
  { what: b('Inscripción de un contrato que transfiere derechos de autor', 'Recording a contract that transfers copyright', 'Eintragung eines Vertrags über die Übertragung von Urheberrechten'), by: 'ONDA', kind: 'state', pct: 1, of: b('el valor del contrato', 'the contract value', 'des Vertragswerts'), when: b('si se inscribe en ONDA y el valor pasa de RD$200,000', 'if recorded at ONDA and the value exceeds RD$200,000', 'wenn er bei der ONDA eingetragen wird und der Wert RD$200,000 übersteigt'), src: SRC.onda },
];

// Added 2026-12: court cases reuse the sourced court costs of the claims area (reclamos.js).
const R = require('./reclamos');
const IF_COPY = b('si el caso es de derecho de autor y se pide a ONDA', 'if it is a copyright case brought to ONDA', 'wenn es ein Urheberrechtsfall vor der ONDA ist');
const ondaCase = [
  { what: b('Solicitud de medida cautelar a ONDA', 'Request for an interim measure at ONDA', 'Antrag auf eine vorläufige Maßnahme bei der ONDA'), by: 'ONDA', kind: 'state', dop: [4500, 6000], per: b('RD$4,500 en Santo Domingo, RD$6,000 en el interior', 'RD$4,500 in Santo Domingo, RD$6,000 elsewhere', 'RD$4,500 in Santo Domingo, RD$6,000 anderswo'), when: IF_COPY, src: SRC.onda },
  { what: b('Inspección de ONDA', 'ONDA inspection', 'Inspektion durch die ONDA'), by: 'ONDA', kind: 'state', dop: [5000, 8000], per: b('RD$5,000 en Santo Domingo y Santiago, RD$8,000 en el interior', 'RD$5,000 in Santo Domingo and Santiago, RD$8,000 elsewhere', 'RD$5,000 in Santo Domingo und Santiago, RD$8,000 anderswo'), when: IF_COPY, src: SRC.onda },
];

const ABROAD_IP = b('Las tasas de cada oficina extranjera y los honorarios de los agentes de allá se pagan aparte; se los damos por escrito, país por país, antes de empezar.', 'Each foreign office’s fees and the local agents’ fees are paid separately; we give them to you in writing, country by country, before starting.', 'Die Gebühren jeder ausländischen Behörde und die Honorare der dortigen Vertreter werden gesondert bezahlt; wir nennen sie Ihnen schriftlich, Land für Land, bevor wir beginnen.');
const ownWork = b('Redactamos y revisamos los contratos y documentos; esto no requiere tasas del Estado ni pagos a terceros.', 'We draft and review the contracts and documents; this involves no state fees or third-party payments.', 'Wir entwerfen und prüfen die Verträge und Dokumente; dabei fallen keine staatlichen Gebühren und keine Zahlungen an Dritte an.');

module.exports = {
  'busqueda-marca': { checked: C, items: [
    { what: b('Búsqueda de antecedentes en ONAPI', 'Prior-mark search at ONAPI', 'Recherche nach älteren Marken bei ONAPI'), by: 'ONAPI', kind: 'state', dop: 600, src: SRC.signos },
  ] },
  marca,
  'marca-personal': marca,
  'marca-gestion': { checked: C, items: [
    { what: b('Solicitud de renovación', 'Renewal application', 'Verlängerungsantrag'), by: 'ONAPI', kind: 'state', dop: 3305, when: b('si se renueva', 'for a renewal', 'für eine Verlängerung'), src: SRC.signos },
    { what: b('Publicación de la renovación', 'Publication of the renewal', 'Veröffentlichung der Verlängerung'), by: 'ONAPI', kind: 'state', dop: 1210, when: b('si se renueva', 'for a renewal', 'für eine Verlängerung'), src: SRC.signos },
    { what: b('Recargo por renovar tarde', 'Late renewal surcharge', 'Zuschlag für verspätete Verlängerung'), by: 'ONAPI', kind: 'state', dop: 545, per: b('por cada mes o fracción de retraso', 'per month or part of a month overdue', 'pro angefangenem Monat Verspätung'), when: b('si se renueva después del vencimiento, dentro del plazo de gracia', 'if renewed after expiry, within the grace period', 'wenn nach Ablauf innerhalb der Nachfrist verlängert wird'), src: SRC.signos },
    ...traspaso,
    { what: b('Oposición a una solicitud de un tercero', 'Opposition to a third party’s application', 'Widerspruch gegen die Anmeldung eines Dritten'), by: 'ONAPI', kind: 'state', dop: 3545, when: b('si presentamos una oposición', 'if we file an opposition', 'wenn wir Widerspruch einlegen'), src: SRC.signos },
  ] },
  'cesion-pi': { checked: C, items: [...traspaso, ...ondaContrato],
    note: b('Inscribir en ONDA la cesión de una obra o un software es opcional, pero da fecha cierta frente a terceros.', 'Recording an assignment of a work or software at ONDA is optional, but it gives a certain date against third parties.', 'Die Eintragung der Übertragung eines Werks oder einer Software bei der ONDA ist freiwillig, gibt aber gegenüber Dritten ein sicheres Datum.') },
  'derecho-autor': { checked: C, items: [
    { what: b('Registro de obra musical', 'Registering a musical work', 'Eintragung eines musikalischen Werks'), by: 'ONDA', kind: 'state', dop: 500, when: b('si es una canción o pieza musical', 'for a song or musical piece', 'für ein Lied oder Musikstück'), src: SRC.onda },
    { what: b('Registro de libro', 'Registering a book', 'Eintragung eines Buches'), by: 'ONDA', kind: 'state', dop: 3000, when: b('si es un libro o libro electrónico', 'for a book or e-book', 'für ein Buch oder E-Book'), src: SRC.onda },
    { what: b('Registro de fotografía, dibujo o pintura', 'Registering a photo, drawing or painting', 'Eintragung eines Fotos, einer Zeichnung oder eines Gemäldes'), by: 'ONDA', kind: 'state', dop: 1000, when: b('si es una obra visual', 'for a visual work', 'für ein Werk der bildenden Kunst'), src: SRC.onda },
    { what: b('Registro de página web o multimedia', 'Registering a website or multimedia work', 'Eintragung einer Website oder eines Multimediawerks'), by: 'ONDA', kind: 'state', dop: 3000, when: b('si es una página web', 'for a website', 'für eine Website'), src: SRC.onda },
    { what: b('Registro de programa de computadora', 'Registering a computer program', 'Eintragung eines Computerprogramms'), by: 'ONDA', kind: 'state', dop: 10000, when: b('si es un software o app', 'for software or an app', 'für Software oder eine App'), src: SRC.onda },
  ], note: b('La tasa de ONDA depende del tipo de obra; su tabla publicada (enlazada) tiene el monto de cada tipo, por ejemplo RD$7,000 un largometraje o RD$1,500 una obra de teatro.', 'The ONDA fee depends on the type of work; its published table (linked) lists each type, e.g. RD$7,000 for a feature film or RD$1,500 for a play.', 'Die Gebühr der ONDA hängt von der Art des Werks ab; ihre veröffentlichte Tabelle (verlinkt) nennt jede Art, z. B. RD$7,000 für einen Spielfilm oder RD$1,500 für ein Theaterstück.') },
  software: { checked: C, items: [
    { what: b('Registro de programa de computadora', 'Registering a computer program', 'Eintragung eines Computerprogramms'), by: 'ONDA', kind: 'state', dop: 10000, when: b('si se registra el software', 'if the software is registered', 'wenn die Software eingetragen wird'), src: SRC.onda },
  ], note: b('Los contratos de desarrollo y de confidencialidad no tienen tasas del Estado.', 'Development and confidentiality contracts carry no state fees.', 'Entwicklungs- und Vertraulichkeitsverträge sind frei von staatlichen Gebühren.') },
  'lema-rotulo': { checked: C, items: [
    { what: b('Solicitud de registro de lema comercial', 'Slogan application', 'Anmeldung eines Slogans'), by: 'ONAPI', kind: 'state', dop: 5720, when: b('si se registra un lema', 'for a slogan', 'für einen Slogan'), src: SRC.signos },
    { what: b('Publicación del lema', 'Publication of the slogan', 'Veröffentlichung des Slogans'), by: 'ONAPI', kind: 'state', dop: 1210, when: b('si se registra un lema', 'for a slogan', 'für einen Slogan'), src: SRC.signos },
    { what: b('Registro y publicación de rótulo o emblema', 'Sign or emblem registration and publication', 'Eintragung und Veröffentlichung eines Geschäftsschilds oder Emblems'), by: 'ONAPI', kind: 'state', dop: 6660, when: b('si se registra un rótulo o emblema', 'for a shop sign or emblem', 'für ein Geschäftsschild oder Emblem'), src: SRC.signos },
  ] },
  'marca-colectiva': { checked: C, items: [
    { what: b('Solicitud de registro de marca colectiva o de certificación', 'Collective or certification mark application', 'Anmeldung einer Kollektiv- oder Gewährleistungsmarke'), by: 'ONAPI', kind: 'state', dop: 5720, src: SRC.signos },
    { what: b('Publicación de la marca y reseña del reglamento de uso', 'Publication of the mark and summary of its rules of use', 'Veröffentlichung der Marke und einer Zusammenfassung ihrer Nutzungsregeln'), by: 'ONAPI', kind: 'state', dop: 3020, src: SRC.signos },
    clase, clasePub,
  ] },
  'indicacion-geografica': { checked: C, items: [
    { what: b('Solicitud de denominación de origen o indicación geográfica', 'Appellation of origin or geographical indication application', 'Anmeldung einer Ursprungsbezeichnung oder geografischen Angabe'), by: 'ONAPI', kind: 'state', dop: 9870, src: SRC.signos },
    { what: b('Publicación', 'Publication', 'Veröffentlichung'), by: 'ONAPI', kind: 'state', dop: 3020, src: SRC.signos },
  ] },
  'marca-objecion': { checked: C, items: [
    { what: b('Recurso de reconsideración', 'Request for reconsideration', 'Antrag auf Überprüfung'), by: 'ONAPI', kind: 'state', dop: 3545, when: b('si hay que recurrir la decisión que negó la marca', 'if the refusal must be appealed for reconsideration', 'wenn gegen die Ablehnung Überprüfung beantragt werden muss'), src: SRC.signos },
  ] },
  'marca-cancelacion': { checked: C, items: [
    { what: b('Acción de cancelación por falta de uso', 'Non-use cancellation action', 'Löschungsklage wegen Nichtbenutzung'), by: 'ONAPI', kind: 'state', dop: 3545, when: b('si se pide la cancelación por falta de uso', 'for a non-use cancellation', 'für eine Löschung wegen Nichtbenutzung'), src: SRC.signos },
    { what: b('Acción de nulidad', 'Nullity action', 'Nichtigkeitsklage'), by: 'ONAPI', kind: 'state', dop: 3970, when: b('si se pide la nulidad del registro', 'for a nullity action', 'für eine Nichtigkeitsklage'), src: SRC.signos },
  ] },
  patente: { checked: C, items: [
    { what: b('Solicitud de patente de invención', 'Invention patent application', 'Anmeldung eines Erfindungspatents'), by: 'ONAPI', kind: 'state', dop: 13225, when: b('si es una invención', 'for an invention', 'für eine Erfindung'), src: SRC.inv },
    { what: b('Examen de fondo de la patente de invención', 'Substantive examination of the invention patent', 'Sachprüfung des Erfindungspatents'), by: 'ONAPI', kind: 'state', dop: 15870, when: b('si es una invención', 'for an invention', 'für eine Erfindung'), src: SRC.inv },
    { what: b('Solicitud de modelo de utilidad', 'Utility model application', 'Anmeldung eines Gebrauchsmusters'), by: 'ONAPI', kind: 'state', dop: 9255, when: b('si es un modelo de utilidad', 'for a utility model', 'für ein Gebrauchsmuster'), src: SRC.inv },
    { what: b('Examen de fondo del modelo de utilidad', 'Substantive examination of the utility model', 'Sachprüfung des Gebrauchsmusters'), by: 'ONAPI', kind: 'state', dop: 10580, when: b('si es un modelo de utilidad', 'for a utility model', 'für ein Gebrauchsmuster'), src: SRC.inv },
    { what: b('Registro y examen de diseño industrial (de 1 a 5 diseños)', 'Industrial design registration and examination (1 to 5 designs)', 'Eintragung und Prüfung eines gewerblichen Designs (1 bis 5 Designs)'), by: 'ONAPI', kind: 'state', dop: 14150, when: b('si es un diseño industrial', 'for an industrial design', 'für ein gewerbliches Design'), src: SRC.inv },
    { what: b('Publicación de la solicitud', 'Publication of the application', 'Veröffentlichung der Anmeldung'), by: 'ONAPI', kind: 'state', dop: 3965, src: SRC.inv },
    { what: b('Publicación de la concesión o del registro', 'Publication of the grant or registration', 'Veröffentlichung der Erteilung oder Eintragung'), by: 'ONAPI', kind: 'state', dop: 5290, when: b('cuando ONAPI concede la patente o el registro', 'when ONAPI grants the patent or registration', 'wenn ONAPI das Patent erteilt oder die Eintragung vornimmt'), src: SRC.inv },
    { what: b('Páginas adicionales', 'Additional pages', 'Zusätzliche Seiten'), by: 'ONAPI', kind: 'state', dop: 75, per: b('por cada hoja por encima de 30', 'per page above 30', 'pro Seite über 30'), when: b('si la solicitud de patente pasa de 30 hojas', 'if the patent application exceeds 30 pages', 'wenn die Patentanmeldung mehr als 30 Seiten hat'), src: SRC.inv },
  ], note: b('Una vez concedida, la patente se mantiene con pagos anuales a ONAPI: RD$6,610 por año del segundo al cuarto, y más en los años siguientes según su tabla. De 6 a 20 diseños industriales, el registro cuesta RD$19,835.',
    'Once granted, a patent is kept in force with yearly payments to ONAPI: RD$6,610 a year for years two to four, and more in later years per its table. For 6 to 20 industrial designs, registration costs RD$19,835.', 'Nach der Erteilung wird ein Patent durch jährliche Zahlungen an ONAPI aufrechterhalten: RD$6,610 pro Jahr im zweiten bis vierten Jahr und mehr in späteren Jahren laut ihrer Tabelle. Für 6 bis 20 gewerbliche Designs kostet die Eintragung RD$19,835.') },
  'busqueda-patente': { checked: C, items: [
    { what: b('Búsqueda oficial en los registros de ONAPI (hasta 10 referencias)', 'Official search of ONAPI records (up to 10 references)', 'Amtliche Recherche in den Registern von ONAPI (bis zu 10 Fundstellen)'), by: 'ONAPI', kind: 'state', dop: 5290, when: b('si se pide también la búsqueda oficial de ONAPI', 'if ONAPI’s official search is also requested', 'wenn zusätzlich die amtliche Recherche von ONAPI beantragt wird'), src: SRC.inv },
  ], note: b('Nuestro informe de antecedentes no requiere tasas; la búsqueda oficial de ONAPI es opcional y cuesta RD$396.75 por cada referencia adicional, hasta 20.', 'Our prior-art report involves no fees; ONAPI’s official search is optional and costs RD$396.75 per additional reference, up to 20.', 'Unser Bericht zum Stand der Technik ist gebührenfrei; die amtliche Recherche von ONAPI ist freiwillig und kostet RD$396.75 pro zusätzlicher Fundstelle, bis zu 20.') },
  'musica-entretenimiento': { checked: C, items: [
    { what: b('Registro de obra musical', 'Registering a musical work', 'Eintragung eines musikalischen Werks'), by: 'ONDA', kind: 'state', dop: 500, when: b('si se registra una canción', 'if a song is registered', 'wenn ein Lied eingetragen wird'), src: SRC.onda },
    { what: b('Registro de fonograma', 'Registering a sound recording', 'Eintragung einer Tonaufnahme'), by: 'ONDA', kind: 'state', dop: 1500, when: b('si se registra una grabación', 'if a recording is registered', 'wenn eine Aufnahme eingetragen wird'), src: SRC.onda },
    ...ondaContrato,
  ], note: b('Los registros e inscripciones en ONDA son opcionales; redactar y negociar los contratos no tiene tasas del Estado.', 'ONDA registrations and recordings are optional; drafting and negotiating the contracts carries no state fees.', 'Eintragungen bei der ONDA sind freiwillig; Entwurf und Verhandlung der Verträge sind frei von staatlichen Gebühren.') },
  'licencias-software-auditoria': { checked: C, none: true, why: b('Revisamos sus licencias y respondemos al fabricante; no hay tasas del Estado. Si hay que comprar licencias, ese es un gasto de su negocio con el fabricante.', 'We review your licences and answer the vendor; there are no state fees. If licences must be bought, that is a cost of your business with the vendor.', 'Wir prüfen Ihre Lizenzen und antworten dem Hersteller; es fallen keine staatlichen Gebühren an. Müssen Lizenzen gekauft werden, sind das Kosten Ihres Unternehmens beim Hersteller.') },
  'auditoria-pi': { checked: C, none: true, why: b('Revisamos sus activos y le entregamos un informe; registrar lo que falte es un servicio aparte con sus propias tasas.', 'We review your assets and give you a report; registering what is missing is a separate service with its own fees.', 'Wir prüfen Ihre Rechte und geben Ihnen einen Bericht; die Eintragung des Fehlenden ist eine eigene Leistung mit eigenen Gebühren.') },
  'retiro-contenido': { checked: C, none: true, why: b('Los reclamos a plataformas, tiendas en línea y servidores no tienen costo.', 'Takedown notices to platforms, online stores and hosts are free to file.', 'Löschungsaufforderungen an Plattformen, Online-Shops und Hoster sind kostenlos.') },
  'cuenta-suspendida': { checked: C, none: true, why: b('Las apelaciones ante redes sociales, tiendas de apps y marketplaces no tienen costo.', 'Appeals to social networks, app stores and marketplaces are free to file.', 'Beschwerden bei sozialen Netzwerken, App-Stores und Marktplätzen sind kostenlos.') },
  'contrato-editorial': { checked: C, none: true, why: ownWork },
  'creativos-encargos': { checked: C, none: true, why: ownWork },
  'videojuegos-esports': { checked: C, none: true, why: ownWork },
  'ia-empresa': { checked: C, none: true, why: ownWork },
  // ---------- added 2026-12 ----------
  'litigio-pi': { checked: C, items: [...ondaCase, ...R.deudas.items], note: R.deudas.note },
  'defensa-infraccion-pi': { checked: C, items: R.deudas.items, note: R.deudas.note },
  'publicidad-imagen': { checked: C, items: R.deudas.items, note: b('Redactar las autorizaciones de uso de imagen no tiene tasas del Estado. ' + R.deudas.note.es, 'Drafting image-use releases carries no state fees. ' + R.deudas.note.en, 'Die Einwilligungen zur Bildnutzung zu entwerfen ist frei von staatlichen Gebühren. ' + R.deudas.note.de) },
  'regalias-gestion-colectiva': { checked: C, items: [
    { what: b('Registro de obra musical', 'Registering a musical work', 'Eintragung eines musikalischen Werks'), by: 'ONDA', kind: 'state', dop: 500, per: b('por obra', 'per work', 'pro Werk'), when: b('si hay obras sin registrar', 'if works are unregistered', 'wenn Werke nicht eingetragen sind'), src: SRC.onda },
    { what: b('Registro de fonograma', 'Registering a sound recording', 'Eintragung einer Tonaufnahme'), by: 'ONDA', kind: 'state', dop: 1500, per: b('por grabación', 'per recording', 'pro Aufnahme'), when: b('si hay grabaciones sin registrar', 'if recordings are unregistered', 'wenn Aufnahmen nicht eingetragen sind'), src: SRC.onda },
  ], note: b('La afiliación a la sociedad de gestión colectiva y sus descuentos los fijan sus propios estatutos; se los explicamos antes.', 'Membership of the collecting society and its deductions are set by its own statutes; we explain them first.', 'Die Mitgliedschaft in der Verwertungsgesellschaft und ihre Abzüge regeln deren eigene Statuten; wir erklären sie Ihnen vorher.') },
  'permisos-uso-obras': { checked: C, items: ondaContrato,
    note: b('Inscribir la licencia en ONDA es opcional. Lo que el titular cobre por autorizar el uso lo negocia usted con él; no es un costo del servicio.', 'Recording the licence at ONDA is optional. What the rights holder charges for the permission is negotiated with them; it is not a cost of the service.', 'Die Eintragung der Lizenz bei der ONDA ist freiwillig. Was der Rechteinhaber für die Erlaubnis verlangt, wird mit ihm verhandelt; es gehört nicht zu den Kosten der Leistung.') },
  'musica-en-negocios': { checked: C, none: true, why: b('Le decimos qué debe pagar y a quién, y respondemos los cobros; esto no tiene tasas del Estado. Lo que cobre una sociedad de gestión por la música es un gasto de su negocio según su tarifa, no un costo del servicio.', 'We tell you what you owe and to whom, and answer the demands; this carries no state fees. What a collecting society charges for music is a cost of your business at its rate, not a cost of the service.', 'Wir sagen Ihnen, was Sie wem schulden, und beantworten die Forderungen; dabei fallen keine staatlichen Gebühren an. Was eine Verwertungsgesellschaft für Musik berechnet, sind Kosten Ihres Unternehmens zu deren Tarif, nicht Kosten der Leistung.') },
  // Added 2026-12-23: the copy the foreign office asks for when the Dominican filing date is claimed.
  'marca-internacional': { checked: C, items: [
    { what: b('Copia certificada del documento de prioridad (hasta 10 hojas)', 'Certified copy of the priority document (up to 10 pages)', 'Beglaubigte Kopie des Prioritätsdokuments (bis zu 10 Seiten)'), by: 'ONAPI', kind: 'state', dop: 1725, when: b('si reclama la fecha de su solicitud dominicana', 'if you claim the date of your Dominican application', 'wenn Sie das Datum Ihrer dominikanischen Anmeldung beanspruchen'), src: SRC.signos },
  ], note: ABROAD_IP },
  'patente-exterior': { checked: C, items: [
    { what: b('Copia certificada del documento de prioridad (hasta 10 hojas)', 'Certified copy of the priority document (up to 10 pages)', 'Beglaubigte Kopie des Prioritätsdokuments (bis zu 10 Seiten)'), by: 'ONAPI', kind: 'state', dop: 1980, when: b('si reclama la fecha de su solicitud dominicana', 'if you claim the date of your Dominican application', 'wenn Sie das Datum Ihrer dominikanischen Anmeldung beanspruchen'), src: SRC.inv },
  ], note: ABROAD_IP },
};
