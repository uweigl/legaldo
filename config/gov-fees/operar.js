// Run and stay compliant (operar): what the State and third parties charge on top of the firm's fee.
// See README.md here. Services whose official amounts could not be confirmed with a source are left out
// on purpose and keep the general note.
const b = (es, en) => ({ es, en });

// Mercantile Registry (Cámara de Comercio y Producción): fees by share capital, in force since 1 Dec 2022.
const CAMARA = { t: 'Cámara de Comercio y Producción de Santo Domingo, tarifario del Registro Mercantil (Fedocámaras, vigente desde el 1 de diciembre de 2022)', u: 'https://www.camarasantodomingo.do/assets/documents/tarifario-registro-mercantil-2024.pdf' };
// ONAPI's own service pages (trade names and their changes).
const ONAPI_NOMBRE = { t: 'ONAPI, Registro de Nombre Comercial', u: 'https://onapi.gob.do/index.php/servicios/signos-distintivos/nombres-comerciales/registro-de-nombre-comercial-2023' };
const onapiChange = (slug, es, en, when) => [
  { what: b(es, en), by: 'ONAPI', kind: 'state', dop: 2875, per: b('por cada nombre o marca registrado', 'per registered name or trademark'), when,
    src: { t: 'ONAPI, ' + es, u: 'https://onapi.gob.do/index.php/servicios/signos-distintivos/renovaciones-y-actos-modificatorios/' + slug } },
  { what: b('Publicación del cambio', 'Publication of the change'), by: 'ONAPI', kind: 'state', dop: 1210, per: b('por cada nombre o marca registrado', 'per registered name or trademark'), when,
    src: { t: 'ONAPI, ' + es, u: 'https://onapi.gob.do/index.php/servicios/signos-distintivos/renovaciones-y-actos-modificatorios/' + slug } },
];
const HAS_NAMES = b('si la empresa tiene nombres comerciales o marcas registrados en ONAPI', 'if the company has trade names or trademarks registered at ONAPI');
// Law 3-19, art. 66: each document filed at the Mercantile Registry carries a RD$50 receipt for the Bar Association.
const COLEGIO = { what: b('Contribución al Colegio de Abogados (Ley 3-19)', 'Bar Association contribution (Law 3-19)'), by: 'Colegio de Abogados', kind: 'state', dop: 50,
  per: b('por cada documento que se deposita', 'per document filed'),
  src: { t: 'DGII, guía «Actualización y modificación de registro» (requisitos del Registro Mercantil, Ley 3-19, art. 66)', u: 'https://dgii.gov.do/publicacionesOficiales/bibliotecaVirtual/contribuyentes/rnc/Documents/Actualizacion-modificacion-registro.pdf' } };
// Law 173-07, art. 18 párrafo I: 1% of the capital increase, never less than RD$1,000. Abolished from 2027 by Law 30-26.
const CAPITAL_TAX = { what: b('Impuesto por aumento de capital', 'Capital increase tax'), by: 'DGII', kind: 'state', pct: 1, of: b('lo que aumenta el capital autorizado', 'the increase in authorised capital'), min: 1000,
  when: b('si se aumenta el capital y se registra en 2026; desde 2027 ya no se paga (Ley 30-26)', 'if capital is increased and filed in 2026; from 2027 it is no longer paid (Law 30-26)'),
  src: { t: 'Ley 173-07, art. 18, párrafo I (texto publicado por la DGII)', u: 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/Codigo%20Tributario%20y%20Leyes%20que%20lo%20modifican%20y%20complementan/173-07.pdf' } };
const PER_DOC = b('por cada documento que se inscribe', 'per document registered');
const BY_CAPITAL = b('según el capital social', 'by share capital');
const renewal = (extra = {}) => Object.assign({
  what: b('Renovación del Registro Mercantil (cada 2 años)', 'Mercantile Registry renewal (every 2 years)'),
  by: 'Cámara de Comercio', kind: 'state', dop: [1700, 66300], per: BY_CAPITAL, src: CAMARA,
}, extra);
const change = (extra = {}) => Object.assign({
  what: b('Inscripción de la modificación en el Registro Mercantil', 'Filing the change at the Mercantile Registry'),
  by: 'Cámara de Comercio', kind: 'state', dop: [800, 30800], per: BY_CAPITAL, src: CAMARA,
}, extra);

const DGII_CERT_SRC = { t: 'DGII, instructivo de solicitud de certificaciones por la Oficina Virtual', u: 'https://dgii.gov.do/publicacionesOficiales/bibliotecaVirtual/contribuyentes/oficinaVirtual/Documents/Instructivo%20solicitud%20de%20certificaciones%20a%20trav%C3%A9s%20de%20la%20OFV.pdf' };

const MIP = (slug, t) => ({ t: 'Ministerio de Interior y Policía, ' + t, u: 'https://mip.gob.do/servicios/' + slug + '/' });
const MIPYME_NOTE = b('La empresa tiene que estar al día con la DGII, la TSS y el Registro Mercantil; si la renovación del Registro Mercantil está vencida, se paga según el tarifario de la Cámara.',
  'The business must be up to date with the DGII, the TSS and the Mercantile Registry; if the Mercantile Registry renewal has lapsed, it is paid at the Chamber’s rates.');

// Court cases reuse the sourced court costs of the claims area (reclamos.js).
const R = require('./reclamos');
const VEH = { t: 'DGII, catálogo de servicios de Vehículos de Motor: emisión de primera placa a vehículos importados (17 % del valor CIF, CO2 y marbete)', u: 'https://www.dgii.gov.do/servicios/Catlogos%20completos/Vehiculos-de-Motor.pdf' };
const ONDA = { t: 'ONDA, Tasas de servicios: inscripción de importadores, distribuidores y estaciones de radiodifusión', u: 'https://onda.gob.do/wp-content/uploads/2025/11/TASAS-DE-SERVICIOS.pdf' };
const onda = (what, dop, when) => ({ what, by: 'ONDA', kind: 'state', dop, when, src: ONDA });

const none = (es, en) => ({ checked: '2026-12', none: true, why: b(es, en) });
const ADVICE = ['Es asesoría y redacción del abogado: no hay tasas del Estado ni pagos a terceros.', 'This is legal advice and drafting: there are no state fees or third-party costs.'];
const DGII_FREE = ['Las solicitudes y respuestas ante la DGII no tienen costo. Lo que se pague es el impuesto que ya se debía, no un costo del servicio.', 'Filings and responses at the DGII are free. Any payment is tax that was already owed, not a cost of the service.'];
const LABOUR = ['Es asesoría y gestión laboral: no hay tasas del Estado. Salarios, prestaciones o cotizaciones son obligaciones de la empresa, no costos del servicio.', 'This is employment advice and handling: there are no state fees. Wages, severance or contributions are the company’s own obligations, not costs of the service.'];

module.exports = {
  cumplimiento: {
    checked: '2026-12',
    items: [
      renewal(),
      { what: b('Registro de documentos en el Registro Mercantil', 'Filing a document at the Mercantile Registry'), by: 'Cámara de Comercio', kind: 'state', dop: 500,
        per: b('por documento', 'per document'), when: b('si se deposita el acta de la asamblea anual sin cambiar datos inscritos', 'if the annual meeting minutes are filed without changing registered details'), src: CAMARA },
      Object.assign({}, COLEGIO, { when: b('si se deposita el acta en el Registro Mercantil', 'if the minutes are filed at the Mercantile Registry') }),
    ],
  },
  modificacion: {
    checked: '2026-12',
    items: [
      change({ per: b('por cada modificación, según el capital social', 'per change, by share capital') }),
      { what: b('Traslado del domicilio a otra provincia', 'Moving the registered office to another province'), by: 'Cámara de Comercio', kind: 'state', dop: 1000,
        when: b('si la empresa se muda a otra provincia', 'if the company moves to another province'), src: CAMARA },
      { what: b('Registro del nuevo nombre comercial', 'Registering the new trade name'), by: 'ONAPI', kind: 'state', dop: 4755,
        when: b('si cambia el nombre de la empresa', 'if the company changes its name'), src: ONAPI_NOMBRE },
      ...onapiChange('cambio-de-direccion-2023', 'Cambio de dirección en ONAPI', 'Change of address at ONAPI', b('si cambia el domicilio y la empresa tiene nombres comerciales o marcas registrados en ONAPI', 'if the address changes and the company has trade names or trademarks registered at ONAPI')),
      CAPITAL_TAX,
      COLEGIO,
    ],
    note: b('Si un aumento o una reducción de capital hace pasar la empresa a otro tramo, la Cámara cobra la diferencia entre la tarifa de constitución del nuevo capital y la del capital actual; si no cambia de tramo, cobra la tarifa de modificación.',
      'If a capital increase or reduction moves the company to another bracket, the Chamber charges the difference between the formation rate for the new capital and for the current capital; if the bracket does not change, it charges the modification rate.'),
  },
  actas: {
    checked: '2026-12',
    items: [change({ what: b('Inscripción del acta en el Registro Mercantil', 'Filing the minutes at the Mercantile Registry'),
      when: b('solo si el acta cambia datos inscritos (gerentes, socios, capital)', 'only if the minutes change registered details (managers, partners, capital)') }),
      { what: b('Registro de documentos en el Registro Mercantil', 'Filing a document at the Mercantile Registry'), by: 'Cámara de Comercio', kind: 'state', dop: 500,
        per: b('por documento', 'per document'), when: b('si el acta se deposita sin cambiar datos inscritos', 'if the minutes are filed without changing registered details'), src: CAMARA },
      Object.assign({}, COLEGIO, { when: b('si el acta se deposita en el Registro Mercantil', 'if the minutes are filed at the Mercantile Registry') })],
    note: b('Un acta solo para el banco o para un poder normalmente no se inscribe y no tiene costo aparte.', 'Minutes only for a bank or a power of attorney are usually not filed and have no separate cost.'),
  },
  certificaciones: {
    checked: '2026-12',
    items: [
      { what: b('Certificación de la DGII (por ejemplo, estar al día)', 'DGII certificate (for example, tax good standing)'), by: 'DGII', kind: 'state', dop: 300,
        per: b('por certificación', 'per certificate'),
        src: DGII_CERT_SRC },
      { what: b('Certificación del Registro Mercantil', 'Mercantile Registry certificate'), by: 'Cámara de Comercio', kind: 'state', dop: 1000,
        per: b('por certificación', 'per certificate'), src: CAMARA },
      { what: b('Copia certificada de un documento del Registro Mercantil', 'Certified copy of a Mercantile Registry document'), by: 'Cámara de Comercio', kind: 'state', dop: 800,
        per: b('por copia, más RD$2 por cada hoja', 'per copy, plus RD$2 per page'), src: CAMARA },
      { what: b('Duplicado del certificado de Registro Mercantil', 'Duplicate Mercantile Registry certificate'), by: 'Cámara de Comercio', kind: 'state', dop: 1000,
        when: b('si se pide un duplicado del certificado', 'if a duplicate of the certificate is requested'), src: CAMARA },
    ],
    note: b('La certificación de inscripción en el RNC de la DGII es gratis. La certificación de la TSS se pide en línea en el SUIR.',
      'The DGII certificate of RNC registration is free. The TSS certificate is requested online through SUIR.'),
  },
  regularizacion: {
    checked: '2026-12',
    items: [renewal({ per: b('por cada renovación pendiente, según el capital social', 'per overdue renewal, by share capital') }),
      { what: b('Actualización de datos generales en el Registro Mercantil', 'Updating general details at the Mercantile Registry'), by: 'Cámara de Comercio', kind: 'state', dop: 800,
        when: b('si hay que actualizar datos como dirección o contactos', 'if details such as address or contacts must be updated'), src: CAMARA }],
    note: b('Los recargos e intereses de la DGII por declaraciones atrasadas dependen de cada caso y se los mostramos antes de pagar; son impuestos que ya se debían.',
      'DGII surcharges and interest for late returns depend on the case and we show them to you before paying; they are tax that was already owed.'),
  },

  disolucion: {
    checked: '2026-12',
    items: [
      { what: b('Inscripción de la liquidación en el Registro Mercantil', 'Registering the liquidation at the Mercantile Registry'), by: 'Cámara de Comercio', kind: 'state', dop: 5000,
        src: CAMARA },
      { what: b('Inscripción de cada documento de la liquidación', 'Registering each liquidation document'), by: 'Cámara de Comercio', kind: 'state', dop: 500, per: PER_DOC, src: CAMARA },
      COLEGIO,
    ],
    note: b('La tarifa de liquidación de la Cámara ya incluye las renovaciones del Registro Mercantil que estén pendientes. Los impuestos que la empresa deba a la DGII hay que pagarlos antes del cierre; no son un costo del servicio.',
      'The Chamber’s liquidation fee already includes any overdue Mercantile Registry renewals. Taxes the company owes the DGII must be paid before closing; they are not a cost of the service.'),
  },
  transformacion: {
    checked: '2026-12',
    items: [
      { what: b('Inscripción de la transformación en el Registro Mercantil (tarifa de constitución)', 'Registering the conversion at the Mercantile Registry (formation rate)'), by: 'Cámara de Comercio', kind: 'state',
        dop: [2500, 102500], per: BY_CAPITAL, src: CAMARA },
      { what: b('Inscripción de cada documento de la transformación', 'Registering each conversion document'), by: 'Cámara de Comercio', kind: 'state', dop: 500, per: PER_DOC, src: CAMARA },
      COLEGIO,
      ...onapiChange('cambio-nombre-titular-2023', 'Cambio de nombre del titular en ONAPI', 'Change of owner name at ONAPI', HAS_NAMES),
      CAPITAL_TAX,
    ],
  },
  'fusion-escision': {
    checked: '2026-12',
    items: [
      change({ per: b('por cada sociedad que cambia, según su capital social', 'per company that changes, by share capital') }),
      COLEGIO,
      ...onapiChange('servicio-fusion-2023', 'Fusión en ONAPI', 'Merger filing at ONAPI', HAS_NAMES),
      CAPITAL_TAX,
    ],
    note: b('Si la operación hace pasar una sociedad a otro tramo de capital, la Cámara cobra la diferencia entre la tarifa de constitución del nuevo capital y la del capital actual.',
      'If the deal moves a company to another capital bracket, the Chamber charges the difference between the formation rate for the new capital and for the current capital.'),
  },
  'contrato-adhesion': {
    checked: '2026-12',
    items: [
      { what: b('Registro del contrato de adhesión', 'Registering the standard-form contract'), by: 'Pro Consumidor', kind: 'state', dop: 2000, per: b('por contrato', 'per contract'),
        src: { t: 'Pro Consumidor, Registro de Contratos de Adhesión', u: 'https://proconsumidor.gob.do/contratos-de-adhesion/' } },
      { what: b('Modificación de un contrato ya registrado', 'Amending a contract already registered'), by: 'Pro Consumidor', kind: 'state', dop: 800, per: b('por contrato', 'per contract'),
        when: b('si se cambia un contrato que ya estaba registrado', 'if a contract already registered is changed'),
        src: { t: 'Pro Consumidor, Registro de Contratos de Adhesión', u: 'https://proconsumidor.gob.do/contratos-de-adhesion/' } },
    ],
  },
  'licencia-armas': {
    checked: '2026-12',
    items: [
      { what: b('Pruebas balística y biométrica (primera vez o traspaso)', 'Ballistic and biometric tests (first time or transfer)'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 4620,
        when: b('licencia nueva o traspaso', 'new licence or transfer'), src: MIP('licencia-de-armas-de-fuego', 'Licencia de armas de fuego') },
      { what: b('Licencia original de tenencia: pistola o revólver', 'Original possession licence: pistol or revolver'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 6345,
        when: b('licencia nueva de pistola o revólver', 'new pistol or revolver licence'), src: MIP('licencia-de-armas-de-fuego', 'Licencia de armas de fuego') },
      { what: b('Licencia original de tenencia: escopeta', 'Original possession licence: shotgun'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 4720,
        when: b('licencia nueva o traspaso de escopeta', 'new licence or transfer for a shotgun'), src: MIP('licencia-de-armas-de-fuego', 'Licencia de armas de fuego') },
      { what: b('Licencia de tenencia por traspaso: pistola o revólver', 'Possession licence on transfer: pistol or revolver'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 11345,
        when: b('traspaso de pistola o revólver', 'transfer of a pistol or revolver'), src: MIP('traspaso-de-armas-de-fuego', 'Traspaso de armas de fuego') },
      { what: b('Renovación de la licencia de tenencia: pistola o revólver', 'Possession licence renewal: pistol or revolver'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 5045,
        when: b('renovación', 'renewal'), src: MIP('renovacion-de-licencia-de-armas-de-fuego', 'Renovación de licencia de armas de fuego') },
      { what: b('Pruebas balística y biométrica (renovación)', 'Ballistic and biometric tests (renewal)'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 3267,
        when: b('renovación', 'renewal'), src: MIP('renovacion-de-licencia-de-armas-de-fuego', 'Renovación de licencia de armas de fuego') },
      { what: b('Licencia de porte (emisión o renovación)', 'Carry licence (issue or renewal)'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 805,
        when: b('si además se quiere portar el arma', 'if you also want to carry the firearm'), src: MIP('licencia-de-armas-de-fuego', 'Licencia de armas de fuego') },
    ],
    note: b('Se paga solo lo que corresponde a su caso: licencia nueva, traspaso o renovación. Una licencia que se renueva tarde paga un recargo que fija la ley.',
      'You pay only what fits your case: new licence, transfer or renewal. A licence renewed late pays a surcharge set by law.'),
  },
  'mipymes-certificacion': Object.assign(none('El Ministerio de Industria, Comercio y Mipymes emite la certificación Mipymes sin costo.', 'The Ministry of Industry, Trade and MSMEs issues the MSME certificate free of charge.'), { note: MIPYME_NOTE }),
  'certificacion-mipymes': Object.assign(none('El Ministerio de Industria, Comercio y Mipymes emite la certificación Mipymes sin costo.', 'The Ministry of Industry, Trade and MSMEs issues the MSME certificate free of charge.'), { note: MIPYME_NOTE }),

  'beneficiario-final': none('La declaración de beneficiario final se presenta en la DGII sin costo.', 'The beneficial owner declaration is filed at the DGII free of charge.'),
  ncf: Object.assign(none('La DGII asigna los comprobantes fiscales (NCF y e-CF) sin costo.', 'The DGII assigns tax receipt numbers (NCF and e-CF) free of charge.'),
    { note: b('Si factura electrónicamente con un proveedor privado de software, ese servicio se paga aparte al proveedor.', 'If you invoice electronically through private software, that service is paid to the provider.') }),
  empleador: none('La inscripción como empleador en la TSS y el registro ante el Ministerio de Trabajo no tienen costo.', 'Registering as an employer with the TSS and the Ministry of Labour is free of charge.'),
  'consulta-dgii': none('La consulta técnica a la DGII es gratuita (catálogo de servicios de la DGII).', 'A formal ruling request to the DGII is free (DGII service catalogue).'),
  'proveedor-estado': {
    checked: '2026-12',
    items: [{ what: b('Certificación de la DGII de estar al día', 'DGII certificate of tax good standing'), by: 'DGII', kind: 'state', dop: 300,
      per: b('por certificación', 'per certificate'), when: b('cuando la licitación o el contrato la pide', 'when the tender or the contract asks for it'), src: DGII_CERT_SRC }],
    note: b('Inscribirse en el Registro de Proveedores del Estado no tiene costo. Algunas licitaciones piden una garantía bancaria o póliza de seriedad de la oferta; su costo lo fija el banco o la aseguradora.',
      'Registering as a State supplier is free. Some tenders require a bank guarantee or bid bond; its cost is set by the bank or insurer.'),
  },

  fiscal: none(...DGII_FREE),
  'fiscalizacion-dgii': none(...DGII_FREE),
  'diagnostico-fiscal': none(...ADVICE),
  'precios-transferencia': none(...DGII_FREE),
  'anticipos-activos': none(...DGII_FREE),
  'reembolso-impuestos': none(...DGII_FREE),
  'cese-temporal': none('Comunicar el cese a la DGII no tiene costo.', 'Notifying the DGII of the pause is free of charge.'),
  'datos-personales': none(...ADVICE),
  lavado: none(...ADVICE),
  'lavado-inspecciones': none('La inscripción como sujeto obligado y los reportes ante el supervisor no tienen costo.', 'Registering as an obliged entity and filing reports with the supervisor are free of charge.'),
  'gobierno-corporativo': none(...ADVICE),
  'consumo-empresas': none(...ADVICE),
  'comercio-electronico': none(...ADVICE),
  'practica-medica': none(...ADVICE),
  anticorrupcion: none(...ADVICE),
  ciberseguridad: none(...ADVICE),
  'comercio-internacional': none(...ADVICE),
  'responsabilidad-gerentes': none(...ADVICE),
  'acuerdo-acreedores': none('Es negociación del abogado con sus acreedores: no hay tasas del Estado.', 'This is the lawyer negotiating with your creditors: there are no state fees.'),
  'videovigilancia-empleados': none(...ADVICE),
  'marketing-directo': none(...ADVICE),
  'sanciones-internacionales': none(...ADVICE),
  'origen-fondos': none('Organizamos documentos que usted ya tiene: no hay tasas del Estado.', 'We organise documents you already have: there are no state fees.'),
  'libre-competencia': none('Los procedimientos ante Pro-Competencia no cobran tasas.', 'Proceedings before the competition authority (Pro-Competencia) charge no fees.'),
  'defensa-proconsumidor': none('Responder reclamos e inspecciones de Pro Consumidor no tiene tasas. Una multa, si la hay, no es un costo del servicio.', 'Answering Pro Consumidor complaints and inspections has no fees. A fine, if any, is not a cost of the service.'),
  'cooperativa-operacion': none(...ADVICE),
  'inspeccion-trabajo': none(...LABOUR),
  'auditoria-laboral': none(...LABOUR),
  sindicatos: none(...LABOUR),
  'seguridad-salud-trabajo': none(...LABOUR),
  'reduccion-personal': none(...LABOUR),
  'sustitucion-empleador': none(...LABOUR),
  tercerizacion: none(...LABOUR),
  'deuda-tss': none('Revisar e impugnar la deuda y pedir un acuerdo de pago no tiene costo. Lo que se pague a la TSS es la deuda misma.', 'Reviewing and disputing the debt and asking for a payment plan is free. What is paid to the TSS is the debt itself.'),
  'empleador-extranjero-sin-entidad': none(...ADVICE),
  'planes-compensacion': none(...LABOUR),
  'accidente-empleador': none('Reportar el accidente al seguro de riesgos laborales no tiene costo.', 'Reporting the accident to the occupational risk insurer is free of charge.'),
  'investigacion-queja-acoso': none(...LABOUR),
  'embargo-salario-empleador': none(...LABOUR),
  // ---------- added 2026-12: court cases, State contracts, vehicles and media ----------
  reestructuracion: Object.assign({}, R['demanda-civil'], { note: b(R['demanda-civil'].note.es + ' En la reestructuración, el tribunal fija los honorarios del verificador y del conciliador que nombra; se los decimos en cuanto el tribunal los fije.',
    R['demanda-civil'].note.en + ' In a restructuring, the court sets the fees of the verifier and the conciliator it appoints; we tell you as soon as the court sets them.') }),
  'suspension-sentencia-laboral': Object.assign({}, R['demanda-civil'], { note: b(R['demanda-civil'].note.es + ' La garantía que pide el juez para suspender (un depósito o una fianza) no es un costo del servicio: el monto lo fija el juez y la prima de una fianza la fija la aseguradora.',
    R['demanda-civil'].note.en + ' The security the judge asks for to suspend (a deposit or a bond) is not a cost of the service: the judge sets the amount and an insurer sets the bond premium.') }),
  'fraude-empleado': Object.assign({}, R['deudas'], { note: b('Presentar la querella ante el Ministerio Público no tiene costo. ' + R['deudas'].note.es, 'Filing the criminal complaint with the Public Prosecutor is free. ' + R['deudas'].note.en) }),
  concesiones: {
    checked: '2026-12',
    items: [{ what: b('Certificación de la DGII de estar al día', 'DGII certificate of tax good standing'), by: 'DGII', kind: 'state', dop: 300,
      per: b('por certificación', 'per certificate'), when: b('cuando el proceso o el contrato la pide', 'when the process or the contract asks for it'), src: DGII_CERT_SRC }],
    note: b('Las garantías de seriedad de la oferta y de fiel cumplimiento las cobra el banco o la aseguradora que las emite, según su propia tarifa.',
      'Bid and performance guarantees are charged by the bank or insurer that issues them, at its own rate.'),
  },
  'pagos-exterior': none(...DGII_FREE),
  'dividendos-socios': none(...DGII_FREE),
  'importacion-vehiculo': {
    checked: '2026-12',
    items: [
      { what: b('Impuesto a la emisión de la primera placa', 'First registration (first plate) tax'), by: 'DGII', kind: 'state', pct: 17, of: b('el valor CIF del vehículo (costo, seguro y flete)', 'the vehicle’s CIF value (cost, insurance and freight)'), src: VEH },
    ],
    note: b('Se pagan además el impuesto por emisiones de CO2, cuyo porcentaje depende de las emisiones del vehículo, y el marbete según la tarifa vigente. En los vehículos híbridos, eléctricos o de gas natural, el 17 % y el impuesto de CO2 se calculan sobre la mitad del valor CIF. Los aranceles y el ITBIS de Aduanas se pagan antes, en el puerto; dependen del vehículo y se los calculamos antes de comprar.',
      'Also paid: the CO2 emissions tax, whose percentage depends on the vehicle’s emissions, and the annual road tax sticker (marbete) at the current rate. For hybrid, electric or natural-gas vehicles, the 17% and the CO2 tax are calculated on half the CIF value. Customs duties and ITBIS are paid first, at the port; they depend on the vehicle and we work them out before you buy.'),
  },
  'medios-comunicacion': {
    checked: '2026-12',
    items: [
      onda(b('Registro de estación de televisión abierta', 'Registering an over-the-air TV station'), 15000, b('si es un canal de televisión abierta', 'for an over-the-air TV channel')),
      onda(b('Registro de estación de televisión cerrada', 'Registering a closed (subscription) TV station'), 10000, b('si es televisión cerrada', 'for closed TV')),
      onda(b('Registro de emisora FM', 'Registering an FM station'), 7500, b('si es una emisora FM', 'for an FM station')),
      onda(b('Registro de emisora AM', 'Registering an AM station'), 5000, b('si es una emisora AM', 'for an AM station')),
      onda(b('Registro de emisora por internet', 'Registering an internet radio station'), 3000, b('si es una emisora por internet', 'for an internet station')),
    ],
    note: b('Es la inscripción como usuario de obras ante la Oficina Nacional de Derecho de Autor. La concesión de frecuencia y las licencias de INDOTEL tienen sus propias tasas, que le confirmamos antes de pagar. Un medio solo digital o impreso no necesita concesión.',
      'This is the registration as a user of protected works at the National Copyright Office. The INDOTEL frequency concession and licences have their own fees, which we confirm before you pay. A digital-only or print outlet needs no concession.'),
  },
  'cable-internet-contenidos': {
    checked: '2026-12',
    items: [
      onda(b('Registro de estación de transmisión o retransmisión por cable u otro medio', 'Registering a cable (or similar) transmission or retransmission station'), [7000, 50000], b('según el tipo de estación en la tabla de ONDA', 'by the type of station in ONDA’s table')),
      onda(b('Primer registro de empresa de telecable (sin operación)', 'First registration of a cable company (not yet operating)'), 5000, b('si la empresa aún no opera', 'if the company is not yet operating')),
    ],
    note: b('Los contratos con los programadores y los reclamos no tienen tasas del Estado. Las licencias de INDOTEL tienen sus propias tasas, que le confirmamos antes de pagar.',
      'Contracts with programmers and claims carry no state fees. INDOTEL licences have their own fees, which we confirm before you pay.'),
  },
};
