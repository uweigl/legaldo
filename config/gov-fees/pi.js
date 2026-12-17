// What the State and third parties charge on top of the fee: trademarks and intellectual property (see README.md here).
// ONAPI amounts are from its fee table in force since 31 March 2023.
const b = (es, en) => ({ es, en });
const C = '2026-12';

const SRC = {
  tasas: { t: 'ONAPI, tasas de servicio de signos distintivos vigentes desde el 31 de marzo de 2023', u: 'https://www.onapi.gov.do/index.php/tasas-servicios-2023?download=96%3Atasas-signos-distintivos-2' },
  denom: { t: 'ONAPI, Registro de Marca Denominativa (tasas 2023)', u: 'https://www.onapi.gov.do/index.php/servicios/signos-distintivos/marcas/item/574-registro-de-marca-denominativa-2k23' },
  mixta: { t: 'ONAPI, Registro de Marca Mixta (tasas 2023)', u: 'https://www.onapi.gov.do/index.php/servicios/signos-distintivos/marcas/item/573-registro-de-marca-mixta-2k23' },
  busqueda: { t: 'ONAPI, Búsqueda de antecedentes (tasas 2023)', u: 'https://www.onapi.gob.do/index.php/servicios-signos-distintivos/item/580-busqueda-antecedentes-2023' },
  renov: { t: 'ONAPI, Renovación de Registro (tasas 2023)', u: 'https://www.onapi.gov.do/index.php/servicios/signos-distintivos/renovaciones-y-actos-modificatorios/item/613:renovacion-registro-2023' },
  traspaso: { t: 'ONAPI, Traspaso (tasas 2023)', u: 'https://onapi.gov.do/index.php/servicios/signos-distintivos/renovaciones-y-actos-modificatorios/item/611:servicio-traspaso-onapi-2023' },
  lema: { t: 'ONAPI, Registro de Lema Comercial (tasas 2023)', u: 'https://onapi.gov.do/index.php/servicios/signos-distintivos/marcas/item/575:registro-de-lema-comercial' },
  rotulo: { t: 'ONAPI, Registro de Rótulo (tasas 2023)', u: 'https://www.onapi.gov.do/index.php/servicios/signos-distintivos/nombres-comerciales/item/563-solicitud-de-registro-de-rotulo-2k23' },
  colectiva: { t: 'ONAPI, Registro de Marca Colectiva (tasas 2023)', u: 'https://onapi.gov.do/index.php/servicios/signos-distintivos/marcas/item/568:registro-de-marca-colectiva-2k23' },
  certif: { t: 'ONAPI, Registro de Marca de Certificación (tasas 2023)', u: 'https://www.onapi.gov.do/index.php/servicios/signos-distintivos/marcas/item/567-registro-de-marca-certificacion-2k23' },
  origen: { t: 'ONAPI, Denominación de Origen (tasas 2023)', u: 'https://www.onapi.gov.do/index.php/servicios/signos-distintivos/marcas/denominacion-origen-2k23' },
  recon: { t: 'ONAPI, Recurso de Reconsideración (tasas 2023)', u: 'https://onapi.gob.do/index.php/servicios/signos-distintivos/recursos-y-acciones-legales/item/589-recurso-reconsideracion-2023' },
  ondaSoft: { t: 'ONDA, Registro para programas de computadoras', u: 'https://onda.gob.do/todos-los-servicios/registro-para-programas-de-computadoras/' },
  ondaLibro: { t: 'Portal Único de Servicios del Gobierno, ONDA: Registro de Libro', u: 'https://www.gob.do/servicios/registro-de-libro' },
  ondaMusica: { t: 'Portal Único de Servicios del Gobierno, ONDA: Registro de Obras Musicales', u: 'https://www.gob.do/servicios/registro-de-obras-musicales-con-o-sin-letras' },
};

const ADD = b('si la marca cubre más de una clase', 'if the mark covers more than one class');
const PER = b('por cada clase adicional', 'per additional class');
const solicitud = { what: b('Solicitud de registro de marca', 'Trademark application'), by: 'ONAPI', kind: 'state', dop: 5720, src: SRC.denom };
const publicacion = { what: b('Publicación de la solicitud', 'Publication of the application'), by: 'ONAPI', kind: 'state', dop: [1210, 1645], src: SRC.mixta };
const clase = { what: b('Clase adicional', 'Additional class'), by: 'ONAPI', kind: 'state', dop: 4110, per: PER, when: ADD, src: SRC.denom };
const pubNote = b('La publicación cuesta RD$1,210 si la marca es solo de palabras y RD$1,645 si lleva logo. El registro dura diez años.',
  'Publication costs RD$1,210 for a word-only mark and RD$1,645 if it includes a logo. Registration lasts ten years.');
const marca = { checked: C, items: [solicitud, publicacion, clase], note: pubNote };

const traspaso = [
  { what: b('Inscripción del traspaso', 'Recording the transfer'), by: 'ONAPI', kind: 'state', dop: 2875, when: b('si se cede una marca o nombre registrado', 'if a registered mark or name is assigned'), src: SRC.traspaso },
  { what: b('Publicación del traspaso', 'Publication of the transfer'), by: 'ONAPI', kind: 'state', dop: 1210, when: b('si se cede una marca o nombre registrado', 'if a registered mark or name is assigned'), src: SRC.traspaso },
];

const ownWork = b('Redactamos y revisamos los contratos y documentos; esto no requiere tasas del Estado ni pagos a terceros.', 'We draft and review the contracts and documents; this involves no state fees or third-party payments.');

module.exports = {
  'busqueda-marca': { checked: C, items: [
    { what: b('Búsqueda de antecedentes en ONAPI', 'Prior-mark search at ONAPI'), by: 'ONAPI', kind: 'state', dop: 600, src: SRC.busqueda },
  ] },
  marca,
  'marca-personal': marca,
  'marca-gestion': { checked: C, items: [
    { what: b('Solicitud de renovación', 'Renewal application'), by: 'ONAPI', kind: 'state', dop: 3305, when: b('si se renueva', 'for a renewal'), src: SRC.renov },
    { what: b('Publicación de la renovación', 'Publication of the renewal'), by: 'ONAPI', kind: 'state', dop: 1210, when: b('si se renueva', 'for a renewal'), src: SRC.renov },
    { what: b('Recargo por renovar tarde', 'Late renewal surcharge'), by: 'ONAPI', kind: 'state', dop: 545, per: b('por cada mes vencido (hasta seis)', 'per month overdue (up to six)'), when: b('si se renueva después del vencimiento', 'if renewed after expiry'), src: SRC.renov },
    ...traspaso,
    { what: b('Oposición a una solicitud de un tercero', 'Opposition to a third party’s application'), by: 'ONAPI', kind: 'state', dop: 3545, when: b('si presentamos una oposición', 'if we file an opposition'), src: SRC.tasas },
  ] },
  'cesion-pi': { checked: C, items: traspaso,
    note: b('Si lo que se cede es una obra, un software o un contrato privado sin registro, no hay tasas del Estado.', 'If what is assigned is a work, software or an unregistered right, there are no state fees.') },
  'derecho-autor': { checked: C, items: [
    { what: b('Registro de obra musical', 'Registering a musical work'), by: 'ONDA', kind: 'state', dop: 500, when: b('si es una canción o pieza musical', 'for a song or musical piece'), src: SRC.ondaMusica },
    { what: b('Registro de libro', 'Registering a book'), by: 'ONDA', kind: 'state', dop: 3000, when: b('si es un libro', 'for a book'), src: SRC.ondaLibro },
    { what: b('Registro de programa de computadora', 'Registering a computer program'), by: 'ONDA', kind: 'state', dop: 10000, when: b('si es un software o app', 'for software or an app'), src: SRC.ondaSoft },
  ], note: b('La tasa de ONDA depende del tipo de obra; si su obra es de otro tipo, le indicamos la tasa publicada por ONDA antes de presentarla.', 'The ONDA fee depends on the type of work; for any other type, we show you ONDA’s published fee before filing.') },
  software: { checked: C, items: [
    { what: b('Registro de programa de computadora', 'Registering a computer program'), by: 'ONDA', kind: 'state', dop: 10000, when: b('si se registra el software', 'if the software is registered'), src: SRC.ondaSoft },
  ], note: b('Los contratos de desarrollo y de confidencialidad no tienen tasas del Estado.', 'Development and confidentiality contracts carry no state fees.') },
  'lema-rotulo': { checked: C, items: [
    { what: b('Solicitud de registro de lema comercial', 'Slogan application'), by: 'ONAPI', kind: 'state', dop: 5720, when: b('si se registra un lema', 'for a slogan'), src: SRC.lema },
    { what: b('Publicación del lema', 'Publication of the slogan'), by: 'ONAPI', kind: 'state', dop: 1210, when: b('si se registra un lema', 'for a slogan'), src: SRC.lema },
    { what: b('Registro y publicación de rótulo o emblema', 'Sign or emblem registration and publication'), by: 'ONAPI', kind: 'state', dop: 6660, when: b('si se registra un rótulo o emblema', 'for a shop sign or emblem'), src: SRC.rotulo },
  ] },
  'marca-colectiva': { checked: C, items: [
    { what: b('Solicitud de registro de marca colectiva o de certificación', 'Collective or certification mark application'), by: 'ONAPI', kind: 'state', dop: 5720, src: SRC.colectiva },
    { what: b('Publicación de la marca y reseña del reglamento de uso', 'Publication of the mark and summary of its rules of use'), by: 'ONAPI', kind: 'state', dop: 3020, src: SRC.certif },
    clase,
  ] },
  'indicacion-geografica': { checked: C, items: [
    { what: b('Solicitud de denominación de origen o indicación geográfica', 'Appellation of origin or geographical indication application'), by: 'ONAPI', kind: 'state', dop: 9870, src: SRC.origen },
    { what: b('Publicación', 'Publication'), by: 'ONAPI', kind: 'state', dop: 3020, src: SRC.origen },
  ] },
  'marca-objecion': { checked: C, items: [
    { what: b('Recurso de reconsideración', 'Request for reconsideration'), by: 'ONAPI', kind: 'state', dop: 3545, when: b('si hay que recurrir la decisión que negó la marca', 'if the refusal must be appealed for reconsideration'), src: SRC.recon },
  ], note: b('Si después hay que apelar ante el Director General de ONAPI, esa apelación tiene su propia tasa.', 'If the case then goes on appeal to ONAPI’s Director General, that appeal has its own fee.') },
  'marca-cancelacion': { checked: C, items: [
    { what: b('Acción de cancelación por falta de uso', 'Non-use cancellation action'), by: 'ONAPI', kind: 'state', dop: 3545, when: b('si se pide la cancelación por falta de uso', 'for a non-use cancellation'), src: SRC.tasas },
    { what: b('Acción de nulidad', 'Nullity action'), by: 'ONAPI', kind: 'state', dop: 3970, when: b('si se pide la nulidad del registro', 'for a nullity action'), src: SRC.tasas },
  ] },
  'auditoria-pi': { checked: C, none: true, why: b('Revisamos sus activos y le entregamos un informe; registrar lo que falte es un servicio aparte con sus propias tasas.', 'We review your assets and give you a report; registering what is missing is a separate service with its own fees.') },
  'retiro-contenido': { checked: C, none: true, why: b('Los reclamos a plataformas, tiendas en línea y servidores no tienen costo.', 'Takedown notices to platforms, online stores and hosts are free to file.') },
  'cuenta-suspendida': { checked: C, none: true, why: b('Las apelaciones ante redes sociales, tiendas de apps y marketplaces no tienen costo.', 'Appeals to social networks, app stores and marketplaces are free to file.') },
  'contrato-editorial': { checked: C, none: true, why: ownWork },
  'creativos-encargos': { checked: C, none: true, why: ownWork },
  'videojuegos-esports': { checked: C, none: true, why: ownWork },
  'ia-empresa': { checked: C, none: true, why: ownWork },
};
