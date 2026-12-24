// Run and stay compliant (operar): what the State and third parties charge on top of the firm's fee.
// See README.md here. Services whose official amounts could not be confirmed with a source are left out
// on purpose and keep the general note.
// Every source linked here was opened again on 2026-12-23 and its amounts match.
const b = (es, en, de) => (de ? { es, en, de } : { es, en });

// Mercantile Registry (Cámara de Comercio y Producción): fees by share capital, in force since 1 Dec 2022.
const CAMARA = { t: 'Cámara de Comercio y Producción de Santo Domingo, tarifario del Registro Mercantil (Fedocámaras, vigente desde el 1 de diciembre de 2022)', u: 'https://www.camarasantodomingo.do/assets/documents/tarifario-registro-mercantil-2024.pdf' };
// ONAPI's own service pages (trade names and their changes).
const ONAPI_NOMBRE = { t: 'ONAPI, Registro de Nombre Comercial', u: 'https://onapi.gob.do/index.php/servicios/signos-distintivos/nombres-comerciales/registro-de-nombre-comercial-2023' };
const onapiChange = (slug, es, en, de, when) => [
  { what: b(es, en, de), by: 'ONAPI', kind: 'state', dop: 2875, per: b('por cada nombre o marca registrado', 'per registered name or trademark', 'pro eingetragenem Namen oder eingetragener Marke'), when,
    src: { t: 'ONAPI, ' + es, u: 'https://onapi.gob.do/index.php/servicios/signos-distintivos/renovaciones-y-actos-modificatorios/' + slug } },
  { what: b('Publicación del cambio', 'Publication of the change', 'Veröffentlichung der Änderung'), by: 'ONAPI', kind: 'state', dop: 1210, per: b('por cada nombre o marca registrado', 'per registered name or trademark', 'pro eingetragenem Namen oder eingetragener Marke'), when,
    src: { t: 'ONAPI, ' + es, u: 'https://onapi.gob.do/index.php/servicios/signos-distintivos/renovaciones-y-actos-modificatorios/' + slug } },
];
const HAS_NAMES = b('si la empresa tiene nombres comerciales o marcas registrados en ONAPI', 'if the company has trade names or trademarks registered at ONAPI', 'wenn das Unternehmen bei ONAPI eingetragene Handelsnamen oder Marken hat');
// Law 3-19, art. 66: each document filed at the Mercantile Registry carries a RD$50 receipt for the Bar Association.
const COLEGIO = { what: b('Contribución al Colegio de Abogados (Ley 3-19)', 'Bar Association contribution (Law 3-19)', 'Beitrag an das Colegio de Abogados (Ley 3-19)'), by: 'Colegio de Abogados', kind: 'state', dop: 50,
  per: b('por cada documento que se deposita', 'per document filed', 'pro eingereichtem Dokument'),
  src: { t: 'DGII, guía «Actualización y modificación de registro» (requisitos del Registro Mercantil, Ley 3-19, art. 66)', u: 'https://dgii.gov.do/publicacionesOficiales/bibliotecaVirtual/contribuyentes/rnc/Documents/Actualizacion-modificacion-registro.pdf' } };
// Law 173-07, art. 18 párrafo I: 1% of the capital increase, never less than RD$1,000. Abolished from 2027 by Law 30-26.
const CAPITAL_TAX = { what: b('Impuesto por aumento de capital', 'Capital increase tax', 'Steuer auf Kapitalerhöhung'), by: 'DGII', kind: 'state', pct: 1, of: b('lo que aumenta el capital autorizado', 'the increase in authorised capital', 'der Erhöhung des genehmigten Kapitals'), min: 1000,
  when: b('si se aumenta el capital y se registra en 2026; desde 2027 ya no se paga (Ley 30-26)', 'if capital is increased and filed in 2026; from 2027 it is no longer paid (Law 30-26)', 'wenn das Kapital erhöht und 2026 eingetragen wird; ab 2027 entfällt sie (Ley 30-26)'),
  until: '2026-12-31', src: { t: 'Ley 173-07, art. 18, párrafo I (texto publicado por la DGII)', u: 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/Codigo%20Tributario%20y%20Leyes%20que%20lo%20modifican%20y%20complementan/173-07.pdf' } };
const PER_DOC = b('por cada documento que se inscribe', 'per document registered', 'pro eingetragenem Dokument');
const BY_CAPITAL = b('según el capital social', 'by share capital', 'je nach Stammkapital');
const renewal = (extra = {}) => Object.assign({
  what: b('Renovación del Registro Mercantil (cada 2 años)', 'Mercantile Registry renewal (every 2 years)', 'Erneuerung im Registro Mercantil (alle 2 Jahre)'),
  by: 'Cámara de Comercio', kind: 'state', dop: [1700, 66300], per: BY_CAPITAL, src: CAMARA,
}, extra);
const change = (extra = {}) => Object.assign({
  what: b('Inscripción de la modificación en el Registro Mercantil', 'Filing the change at the Mercantile Registry', 'Eintragung der Änderung im Registro Mercantil'),
  by: 'Cámara de Comercio', kind: 'state', dop: [800, 30800], per: BY_CAPITAL, src: CAMARA,
}, extra);

const DGII_CERT_SRC = { t: 'DGII, instructivo de solicitud de certificaciones por la Oficina Virtual', u: 'https://dgii.gov.do/publicacionesOficiales/bibliotecaVirtual/contribuyentes/oficinaVirtual/Documents/Instructivo%20solicitud%20de%20certificaciones%20a%20trav%C3%A9s%20de%20la%20OFV.pdf' };

const MIP = (slug, t) => ({ t: 'Ministerio de Interior y Policía, ' + t, u: 'https://mip.gob.do/servicios/' + slug + '/' });
const MIPYME_NOTE = b('La empresa tiene que estar al día con la DGII, la TSS y el Registro Mercantil; si la renovación del Registro Mercantil está vencida, se paga según el tarifario de la Cámara.',
  'The business must be up to date with the DGII, the TSS and the Mercantile Registry; if the Mercantile Registry renewal has lapsed, it is paid at the Chamber’s rates.', 'Der Betrieb muss bei DGII, TSS und Registro Mercantil auf dem aktuellen Stand sein; ist die Erneuerung im Registro Mercantil abgelaufen, wird sie nach den Tarifen der Handelskammer bezahlt.');

// Court cases reuse the sourced court costs of the claims area (reclamos.js).
const R = require('./reclamos');
const VEH = { t: 'DGII, catálogo de servicios de Vehículos de Motor: emisión de primera placa a vehículos importados (17 % del valor CIF, CO2 y marbete)', u: 'https://www.dgii.gov.do/servicios/Catlogos%20completos/Vehiculos-de-Motor.pdf' };
const ONDA = { t: 'ONDA, Tasas de servicios: inscripción de importadores, distribuidores y estaciones de radiodifusión', u: 'https://onda.gob.do/wp-content/uploads/2025/11/TASAS-DE-SERVICIOS.pdf' };
const onda = (what, dop, when) => ({ what, by: 'ONDA', kind: 'state', dop, when, src: ONDA });

const none = (es, en, de) => ({ checked: '2026-12', none: true, why: b(es, en, de) });
const ADVICE = ['Es asesoría y redacción del abogado: no hay tasas del Estado ni pagos a terceros.', 'This is legal advice and drafting: there are no state fees or third-party costs.', 'Es geht um anwaltliche Beratung und Entwürfe: Es fallen keine staatlichen Gebühren und keine Zahlungen an Dritte an.'];
const DGII_FREE = ['Las solicitudes y respuestas ante la DGII no tienen costo. Lo que se pague es el impuesto que ya se debía, no un costo del servicio.', 'Filings and responses at the DGII are free. Any payment is tax that was already owed, not a cost of the service.', 'Anträge und Antworten bei der DGII sind kostenlos. Was gezahlt wird, ist bereits geschuldete Steuer, keine Kosten der Leistung.'];
const LABOUR = ['Es asesoría y gestión laboral: no hay tasas del Estado. Salarios, prestaciones o cotizaciones son obligaciones de la empresa, no costos del servicio.', 'This is employment advice and handling: there are no state fees. Wages, severance or contributions are the company’s own obligations, not costs of the service.', 'Es geht um arbeitsrechtliche Beratung und Abwicklung: Es fallen keine staatlichen Gebühren an. Löhne, Abfindungen oder Beiträge sind eigene Pflichten des Unternehmens, keine Kosten der Leistung.'];

// Read on the institutions' own pages, 2026-12-23
const MT_FORM = (slug, t) => ({ t: 'Ministerio de Trabajo: registro del formulario ' + t, u: 'https://mt.gob.do/servicios/' + slug + '/' });
const PER_SITE = b('por establecimiento, hasta 25 empleados', 'per establishment, up to 25 employees', 'pro Betrieb, bis zu 25 Beschäftigte');
const PER_25 = b('por cada 25 empleados adicionales o fracción', 'per additional 25 employees or part of them', 'je weitere 25 Beschäftigte oder angefangene 25');
const OVER_25 = b('si el establecimiento pasa de 25 empleados', 'if the establishment has more than 25 employees', 'wenn der Betrieb mehr als 25 Beschäftigte hat');
const RNC_CAT = { t: 'DGII, catálogo de servicios del RNC (gratuito)', u: 'https://www.dgii.gov.do/servicios/Catlogos%20completos/RNC.pdf' };
const rncFree = { what: b('Inscripción de la organización en el RNC', 'Registering the organisation with the DGII (RNC)', 'Registrierung der Organisation bei der DGII (RNC)'), by: 'DGII', kind: 'state', dop: 0, when: b('cuando la organización ya está incorporada o reconocida', 'once the organisation is incorporated or recognised', 'sobald die Organisation eingetragen oder anerkannt ist'), src: RNC_CAT };
const INCORPORATION = b('Lo que cobre la institución que aprueba la incorporación se paga aparte; se lo confirmamos antes de pagar.', 'Whatever the institution that approves the incorporation charges is paid separately; we confirm it before you pay.', 'Was die Behörde berechnet, die die Eintragung genehmigt, wird gesondert bezahlt; wir bestätigen es, bevor Sie zahlen.');
const minerd = (what, slug, when) => ({ what, by: 'Ministerio de Educación', kind: 'state', dop: 0, when, src: { t: 'Ministerio de Educación: ' + what.es + ' (gratuito)', u: 'https://ministeriodeeducacion.gob.do/servicios/mas-servicios/' + slug } });
const companyGun = (what, dop) => ({ what, by: 'Ministerio de Interior y Policía', kind: 'state', dop, per: b('por arma', 'per firearm', 'pro Waffe'), when: b('al cambiar la persona que tiene asignada un arma de la empresa', 'when a company firearm is reassigned to another person', 'wenn eine Firmenwaffe einer anderen Person zugewiesen wird'),
  src: { t: 'Ministerio de Interior y Policía: cambio de asignación de armas de fuego de persona jurídica', u: 'https://mip.gob.do/servicios/cambio-de-asignacion-de-tenencia-y-porte-de-armas-de-fuego-de-persona-juridica/' } });

module.exports = {
  cumplimiento: {
    checked: '2026-12',
    items: [
      renewal(),
      { what: b('Registro de documentos en el Registro Mercantil', 'Filing a document at the Mercantile Registry', 'Einreichung eines Dokuments beim Registro Mercantil'), by: 'Cámara de Comercio', kind: 'state', dop: 500,
        per: b('por documento', 'per document', 'pro Dokument'), when: b('si se deposita el acta de la asamblea anual sin cambiar datos inscritos', 'if the annual meeting minutes are filed without changing registered details', 'wenn das Protokoll der Jahresversammlung ohne Änderung eingetragener Angaben eingereicht wird'), src: CAMARA },
      Object.assign({}, COLEGIO, { when: b('si se deposita el acta en el Registro Mercantil', 'if the minutes are filed at the Mercantile Registry', 'wenn das Protokoll beim Registro Mercantil eingereicht wird') }),
    ],
  },
  modificacion: {
    checked: '2026-12',
    items: [
      change({ per: b('por cada modificación, según el capital social', 'per change, by share capital', 'pro Änderung, je nach Stammkapital') }),
      { what: b('Traslado del domicilio a otra provincia', 'Moving the registered office to another province', 'Verlegung des Sitzes in eine andere Provinz'), by: 'Cámara de Comercio', kind: 'state', dop: 1000,
        when: b('si la empresa se muda a otra provincia', 'if the company moves to another province', 'wenn das Unternehmen in eine andere Provinz umzieht'), src: CAMARA },
      { what: b('Registro del nuevo nombre comercial', 'Registering the new trade name', 'Eintragung des neuen Handelsnamens'), by: 'ONAPI', kind: 'state', dop: 4755,
        when: b('si cambia el nombre de la empresa', 'if the company changes its name', 'wenn das Unternehmen seinen Namen ändert'), src: ONAPI_NOMBRE },
      ...onapiChange('cambio-de-direccion-2023', 'Cambio de dirección en ONAPI', 'Change of address at ONAPI', 'Adressänderung bei ONAPI', b('si cambia el domicilio y la empresa tiene nombres comerciales o marcas registrados en ONAPI', 'if the address changes and the company has trade names or trademarks registered at ONAPI', 'wenn sich die Adresse ändert und das Unternehmen bei ONAPI eingetragene Handelsnamen oder Marken hat')),
      CAPITAL_TAX,
      COLEGIO,
    ],
    note: b('Si un aumento o una reducción de capital hace pasar la empresa a otro tramo, la Cámara cobra la diferencia entre la tarifa de constitución del nuevo capital y la del capital actual; si no cambia de tramo, cobra la tarifa de modificación.',
      'If a capital increase or reduction moves the company to another bracket, the Chamber charges the difference between the formation rate for the new capital and for the current capital; if the bracket does not change, it charges the modification rate.', 'Bringt eine Kapitalerhöhung oder -herabsetzung das Unternehmen in eine andere Stufe, berechnet die Handelskammer die Differenz zwischen dem Gründungstarif für das neue und für das bisherige Kapital; ändert sich die Stufe nicht, den Tarif für Änderungen.'),
  },
  actas: {
    checked: '2026-12',
    items: [change({ what: b('Inscripción del acta en el Registro Mercantil', 'Filing the minutes at the Mercantile Registry', 'Einreichung des Protokolls beim Registro Mercantil'),
      when: b('solo si el acta cambia datos inscritos (gerentes, socios, capital)', 'only if the minutes change registered details (managers, partners, capital)', 'nur wenn das Protokoll eingetragene Angaben ändert (Geschäftsführer, Gesellschafter, Kapital)') }),
      { what: b('Registro de documentos en el Registro Mercantil', 'Filing a document at the Mercantile Registry', 'Einreichung eines Dokuments beim Registro Mercantil'), by: 'Cámara de Comercio', kind: 'state', dop: 500,
        per: b('por documento', 'per document', 'pro Dokument'), when: b('si el acta se deposita sin cambiar datos inscritos', 'if the minutes are filed without changing registered details', 'wenn das Protokoll ohne Änderung eingetragener Angaben eingereicht wird'), src: CAMARA },
      Object.assign({}, COLEGIO, { when: b('si el acta se deposita en el Registro Mercantil', 'if the minutes are filed at the Mercantile Registry', 'wenn das Protokoll beim Registro Mercantil eingereicht wird') })],
    note: b('Un acta solo para el banco o para un poder normalmente no se inscribe y no tiene costo aparte.', 'Minutes only for a bank or a power of attorney are usually not filed and have no separate cost.', 'Protokolle nur für eine Bank oder eine Vollmacht werden meist nicht eingereicht und haben keine gesonderten Kosten.'),
  },
  certificaciones: {
    checked: '2026-12',
    items: [
      { what: b('Certificación de la DGII (por ejemplo, estar al día)', 'DGII certificate (for example, tax good standing)', 'Bescheinigung der DGII (zum Beispiel steuerliche Unbedenklichkeit)'), by: 'DGII', kind: 'state', dop: 300,
        per: b('por certificación', 'per certificate', 'pro Bescheinigung'),
        src: DGII_CERT_SRC },
      { what: b('Certificación del Registro Mercantil', 'Mercantile Registry certificate', 'Bescheinigung des Registro Mercantil'), by: 'Cámara de Comercio', kind: 'state', dop: 1000,
        per: b('por certificación', 'per certificate', 'pro Bescheinigung'), src: CAMARA },
      { what: b('Copia certificada de un documento del Registro Mercantil', 'Certified copy of a Mercantile Registry document', 'Beglaubigte Abschrift eines Dokuments des Registro Mercantil'), by: 'Cámara de Comercio', kind: 'state', dop: 800,
        per: b('por copia, más RD$2 por cada hoja', 'per copy, plus RD$2 per page', 'pro Abschrift, plus RD$2 pro Seite'), src: CAMARA },
      { what: b('Duplicado del certificado de Registro Mercantil', 'Duplicate Mercantile Registry certificate', 'Duplikat der Bescheinigung des Registro Mercantil'), by: 'Cámara de Comercio', kind: 'state', dop: 1000,
        when: b('si se pide un duplicado del certificado', 'if a duplicate of the certificate is requested', 'wenn ein Duplikat der Bescheinigung beantragt wird'), src: CAMARA },
    ],
    note: b('La certificación de inscripción en el RNC de la DGII es gratis. La certificación de la TSS se pide en línea en el SUIR.',
      'The DGII certificate of RNC registration is free. The TSS certificate is requested online through SUIR.', 'Die Bescheinigung der DGII über die RNC-Registrierung ist kostenlos. Die Bescheinigung der TSS wird online über SUIR beantragt.'),
  },
  regularizacion: {
    checked: '2026-12',
    items: [renewal({ per: b('por cada renovación pendiente, según el capital social', 'per overdue renewal, by share capital', 'pro rückständiger Erneuerung, je nach Stammkapital') }),
      { what: b('Actualización de datos generales en el Registro Mercantil', 'Updating general details at the Mercantile Registry', 'Aktualisierung allgemeiner Angaben im Registro Mercantil'), by: 'Cámara de Comercio', kind: 'state', dop: 800,
        when: b('si hay que actualizar datos como dirección o contactos', 'if details such as address or contacts must be updated', 'wenn Angaben wie Adresse oder Kontakte aktualisiert werden müssen'), src: CAMARA }],
    note: b('Los recargos e intereses de la DGII por declaraciones atrasadas dependen de cada caso y se los mostramos antes de pagar; son impuestos que ya se debían.',
      'DGII surcharges and interest for late returns depend on the case and we show them to you before paying; they are tax that was already owed.', 'Zuschläge und Zinsen der DGII für verspätete Erklärungen hängen vom Fall ab, und wir zeigen sie Ihnen vor der Zahlung; es handelt sich um Steuern, die bereits geschuldet waren.'),
  },

  disolucion: {
    checked: '2026-12',
    items: [
      { what: b('Inscripción de la liquidación en el Registro Mercantil', 'Registering the liquidation at the Mercantile Registry', 'Eintragung der Liquidation im Registro Mercantil'), by: 'Cámara de Comercio', kind: 'state', dop: 5000,
        src: CAMARA },
      { what: b('Inscripción de cada documento de la liquidación', 'Registering each liquidation document', 'Eintragung jedes Liquidationsdokuments'), by: 'Cámara de Comercio', kind: 'state', dop: 500, per: PER_DOC, src: CAMARA },
      COLEGIO,
    ],
    note: b('La tarifa de liquidación de la Cámara ya incluye las renovaciones del Registro Mercantil que estén pendientes. Los impuestos que la empresa deba a la DGII hay que pagarlos antes del cierre; no son un costo del servicio.',
      'The Chamber’s liquidation fee already includes any overdue Mercantile Registry renewals. Taxes the company owes the DGII must be paid before closing; they are not a cost of the service.', 'Die Liquidationsgebühr der Handelskammer umfasst bereits rückständige Erneuerungen im Registro Mercantil. Steuern, die das Unternehmen der DGII schuldet, müssen vor der Schließung bezahlt werden; sie sind keine Kosten der Leistung.'),
  },
  transformacion: {
    checked: '2026-12',
    items: [
      { what: b('Inscripción de la transformación en el Registro Mercantil (tarifa de constitución)', 'Registering the conversion at the Mercantile Registry (formation rate)', 'Eintragung der Umwandlung im Registro Mercantil (Gründungstarif)'), by: 'Cámara de Comercio', kind: 'state',
        dop: [2500, 102500], per: BY_CAPITAL, src: CAMARA },
      { what: b('Inscripción de cada documento de la transformación', 'Registering each conversion document', 'Eintragung jedes Umwandlungsdokuments'), by: 'Cámara de Comercio', kind: 'state', dop: 500, per: PER_DOC, src: CAMARA },
      COLEGIO,
      ...onapiChange('cambio-nombre-titular-2023', 'Cambio de nombre del titular en ONAPI', 'Change of owner name at ONAPI', 'Namensänderung des Inhabers bei ONAPI', HAS_NAMES),
      CAPITAL_TAX,
    ],
  },
  'fusion-escision': {
    checked: '2026-12',
    items: [
      change({ per: b('por cada sociedad que cambia, según su capital social', 'per company that changes, by share capital', 'pro Unternehmen, das sich ändert, je nach Stammkapital') }),
      COLEGIO,
      ...onapiChange('servicio-fusion-2023', 'Fusión en ONAPI', 'Merger filing at ONAPI', 'Eintragung der Fusion bei ONAPI', HAS_NAMES),
      CAPITAL_TAX,
    ],
    note: b('Si la operación hace pasar una sociedad a otro tramo de capital, la Cámara cobra la diferencia entre la tarifa de constitución del nuevo capital y la del capital actual.',
      'If the deal moves a company to another capital bracket, the Chamber charges the difference between the formation rate for the new capital and for the current capital.', 'Bringt der Vorgang ein Unternehmen in eine andere Kapitalstufe, berechnet die Handelskammer die Differenz zwischen dem Gründungstarif für das neue und für das bisherige Kapital.'),
  },
  'contrato-adhesion': {
    checked: '2026-12',
    items: [
      { what: b('Registro del contrato de adhesión', 'Registering the standard-form contract', 'Eintragung des Formularvertrags'), by: 'Pro Consumidor', kind: 'state', dop: 2000, per: b('por contrato', 'per contract', 'pro Vertrag'),
        src: { t: 'Pro Consumidor, Registro de Contratos de Adhesión', u: 'https://proconsumidor.gob.do/contratos-de-adhesion/' } },
      { what: b('Modificación de un contrato ya registrado', 'Amending a contract already registered', 'Änderung eines bereits eingetragenen Vertrags'), by: 'Pro Consumidor', kind: 'state', dop: 800, per: b('por contrato', 'per contract', 'pro Vertrag'),
        when: b('si se cambia un contrato que ya estaba registrado', 'if a contract already registered is changed', 'wenn ein bereits eingetragener Vertrag geändert wird'),
        src: { t: 'Pro Consumidor, Registro de Contratos de Adhesión', u: 'https://proconsumidor.gob.do/contratos-de-adhesion/' } },
    ],
  },
  'licencia-armas': {
    checked: '2026-12',
    items: [
      { what: b('Pruebas balística y biométrica (primera vez o traspaso)', 'Ballistic and biometric tests (first time or transfer)', 'Ballistische und biometrische Prüfungen (erstmals oder bei Übertragung)'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 4620,
        when: b('licencia nueva o traspaso', 'new licence or transfer', 'neue Erlaubnis oder Übertragung'), src: MIP('licencia-de-armas-de-fuego', 'Licencia de armas de fuego') },
      { what: b('Licencia original de tenencia: pistola o revólver', 'Original possession licence: pistol or revolver', 'Ursprüngliche Besitzerlaubnis: Pistole oder Revolver'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 6345,
        when: b('licencia nueva de pistola o revólver', 'new pistol or revolver licence', 'neue Erlaubnis für Pistole oder Revolver'), src: MIP('licencia-de-armas-de-fuego', 'Licencia de armas de fuego') },
      { what: b('Licencia original de tenencia: escopeta', 'Original possession licence: shotgun', 'Ursprüngliche Besitzerlaubnis: Flinte'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 4720,
        when: b('licencia nueva o traspaso de escopeta', 'new licence or transfer for a shotgun', 'neue Erlaubnis oder Übertragung für eine Flinte'), src: MIP('licencia-de-armas-de-fuego', 'Licencia de armas de fuego') },
      { what: b('Licencia de tenencia por traspaso: pistola o revólver', 'Possession licence on transfer: pistol or revolver', 'Besitzerlaubnis bei Übertragung: Pistole oder Revolver'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 11345,
        when: b('traspaso de pistola o revólver', 'transfer of a pistol or revolver', 'Übertragung einer Pistole oder eines Revolvers'), src: MIP('traspaso-de-armas-de-fuego', 'Traspaso de armas de fuego') },
      { what: b('Renovación de la licencia de tenencia: pistola o revólver', 'Possession licence renewal: pistol or revolver', 'Erneuerung der Besitzerlaubnis: Pistole oder Revolver'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 5045,
        when: b('renovación', 'renewal', 'Erneuerung'), src: MIP('renovacion-de-licencia-de-armas-de-fuego', 'Renovación de licencia de armas de fuego') },
      { what: b('Pruebas balística y biométrica (renovación)', 'Ballistic and biometric tests (renewal)', 'Ballistische und biometrische Prüfungen (Erneuerung)'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 3267,
        when: b('renovación', 'renewal', 'Erneuerung'), src: MIP('renovacion-de-licencia-de-armas-de-fuego', 'Renovación de licencia de armas de fuego') },
      { what: b('Licencia de porte (emisión o renovación)', 'Carry licence (issue or renewal)', 'Trageerlaubnis (Ausstellung oder Erneuerung)'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 805,
        when: b('si además se quiere portar el arma', 'if you also want to carry the firearm', 'wenn Sie die Schusswaffe auch tragen möchten'), src: MIP('licencia-de-armas-de-fuego', 'Licencia de armas de fuego') },
    ],
    note: b('Se paga solo lo que corresponde a su caso: licencia nueva, traspaso o renovación. Una licencia que se renueva tarde paga un recargo que fija la ley.',
      'You pay only what fits your case: new licence, transfer or renewal. A licence renewed late pays a surcharge set by law.', 'Sie zahlen nur, was für Ihren Fall gilt: neue Erlaubnis, Übertragung oder Erneuerung. Eine verspätet erneuerte Erlaubnis zahlt einen gesetzlichen Zuschlag.'),
  },
  'certificacion-mipymes': Object.assign(none('El Ministerio de Industria, Comercio y Mipymes emite la certificación Mipymes sin costo.', 'The Ministry of Industry, Trade and MSMEs issues the MSME certificate free of charge.', 'Das Ministerio de Industria, Comercio y Mipymes stellt die MIPYME-Bescheinigung kostenlos aus.'), { note: MIPYME_NOTE }),

  'beneficiario-final': none('La declaración de beneficiario final se presenta en la DGII sin costo.', 'The beneficial owner declaration is filed at the DGII free of charge.', 'Die Erklärung des wirtschaftlich Berechtigten wird kostenlos bei der DGII eingereicht.'),
  ncf: Object.assign(none('La DGII asigna los comprobantes fiscales (NCF y e-CF) sin costo.', 'The DGII assigns tax receipt numbers (NCF and e-CF) free of charge.', 'Die DGII vergibt die Nummern für Steuerbelege (NCF und e-CF) kostenlos.'),
    { note: b('Si factura electrónicamente con un proveedor privado de software, ese servicio se paga aparte al proveedor.', 'If you invoice electronically through private software, that service is paid to the provider.', 'Wenn Sie elektronisch über private Software fakturieren, wird diese Leistung an den Anbieter bezahlt.') }),
  empleador: none('La inscripción como empleador en la TSS y el registro ante el Ministerio de Trabajo no tienen costo.', 'Registering as an employer with the TSS and the Ministry of Labour is free of charge.', 'Die Registrierung als Arbeitgeber bei TSS und Ministerio de Trabajo ist kostenlos.'),
  'consulta-dgii': none('La consulta técnica a la DGII es gratuita (catálogo de servicios de la DGII).', 'A formal ruling request to the DGII is free (DGII service catalogue).', 'Eine förmliche Anfrage um verbindliche Auskunft bei der DGII ist kostenlos (Leistungskatalog der DGII).'),
  'proveedor-estado': {
    checked: '2026-12',
    items: [{ what: b('Certificación de la DGII de estar al día', 'DGII certificate of tax good standing', 'Bescheinigung der DGII über die steuerliche Unbedenklichkeit'), by: 'DGII', kind: 'state', dop: 300,
      per: b('por certificación', 'per certificate', 'pro Bescheinigung'), when: b('cuando la licitación o el contrato la pide', 'when the tender or the contract asks for it', 'wenn die Ausschreibung oder der Vertrag sie verlangt'), src: DGII_CERT_SRC }],
    note: b('Inscribirse en el Registro de Proveedores del Estado no tiene costo. Algunas licitaciones piden una garantía bancaria o póliza de seriedad de la oferta; su costo lo fija el banco o la aseguradora.',
      'Registering as a State supplier is free. Some tenders require a bank guarantee or bid bond; its cost is set by the bank or insurer.', 'Die Registrierung als Lieferant des Staates ist kostenlos. Manche Ausschreibungen verlangen eine Bankgarantie oder Bietungsbürgschaft; deren Kosten legt die Bank oder Versicherung fest.'),
  },

  fiscal: none(...DGII_FREE),
  'fiscalizacion-dgii': none(...DGII_FREE),
  'diagnostico-fiscal': none(...ADVICE),
  'precios-transferencia': none(...DGII_FREE),
  'anticipos-activos': none(...DGII_FREE),
  'reembolso-impuestos': none(...DGII_FREE),
  'cese-temporal': none('Comunicar el cese a la DGII no tiene costo.', 'Notifying the DGII of the pause is free of charge.', 'Die Mitteilung der Pause an die DGII ist kostenlos.'),
  'datos-personales': none(...ADVICE),
  lavado: none(...ADVICE),
  'lavado-inspecciones': none('La inscripción como sujeto obligado y los reportes ante el supervisor no tienen costo.', 'Registering as an obliged entity and filing reports with the supervisor are free of charge.', 'Die Registrierung als Verpflichteter und die Meldungen an die Aufsichtsbehörde sind kostenlos.'),
  'gobierno-corporativo': none(...ADVICE),
  'consumo-empresas': none(...ADVICE),
  'comercio-electronico': none(...ADVICE),
  'practica-medica': none(...ADVICE),
  anticorrupcion: none(...ADVICE),
  ciberseguridad: none(...ADVICE),
  'comercio-internacional': none(...ADVICE),
  'responsabilidad-gerentes': none(...ADVICE),
  'acuerdo-acreedores': none('Es negociación del abogado con sus acreedores: no hay tasas del Estado.', 'This is the lawyer negotiating with your creditors: there are no state fees.', 'Hier verhandelt das Juris-Anwaltsteam mit Ihren Gläubigern: Es fallen keine staatlichen Gebühren an.'),
  'videovigilancia-empleados': none(...ADVICE),
  'marketing-directo': none(...ADVICE),
  'sanciones-internacionales': none(...ADVICE),
  'origen-fondos': none('Organizamos documentos que usted ya tiene: no hay tasas del Estado.', 'We organise documents you already have: there are no state fees.', 'Wir ordnen Dokumente, die Sie bereits haben: Es fallen keine staatlichen Gebühren an.'),
  'libre-competencia': none('Los procedimientos ante Pro-Competencia no cobran tasas.', 'Proceedings before the competition authority (Pro-Competencia) charge no fees.', 'Verfahren vor der Wettbewerbsbehörde (Pro-Competencia) sind gebührenfrei.'),
  'defensa-proconsumidor': none('Responder reclamos e inspecciones de Pro Consumidor no tiene tasas. Una multa, si la hay, no es un costo del servicio.', 'Answering Pro Consumidor complaints and inspections has no fees. A fine, if any, is not a cost of the service.', 'Die Beantwortung von Beschwerden und Inspektionen von Pro Consumidor ist gebührenfrei. Ein eventuelles Bußgeld gehört nicht zu den Kosten der Leistung.'),
  'cooperativa-operacion': none(...ADVICE),
  'inspeccion-trabajo': none(...LABOUR),
  'auditoria-laboral': none(...LABOUR),
  sindicatos: none(...LABOUR),
  'seguridad-salud-trabajo': none(...LABOUR),
  'reduccion-personal': none(...LABOUR),
  'sustitucion-empleador': none(...LABOUR),
  tercerizacion: none(...LABOUR),
  'deuda-tss': none('Revisar e impugnar la deuda y pedir un acuerdo de pago no tiene costo. Lo que se pague a la TSS es la deuda misma.', 'Reviewing and disputing the debt and asking for a payment plan is free. What is paid to the TSS is the debt itself.', 'Die Schuld zu prüfen, zu bestreiten und eine Ratenzahlung zu beantragen ist kostenlos. Was an die TSS gezahlt wird, ist die Schuld selbst.'),
  'empleador-extranjero-sin-entidad': none(...ADVICE),
  'planes-compensacion': none(...LABOUR),
  'accidente-empleador': none('Reportar el accidente al seguro de riesgos laborales no tiene costo.', 'Reporting the accident to the occupational risk insurer is free of charge.', 'Die Meldung des Unfalls an den Träger der Berufsunfallversicherung ist kostenlos.'),
  'investigacion-queja-acoso': none(...LABOUR),
  'embargo-salario-empleador': none(...LABOUR),
  // ---------- added 2026-12: court cases, State contracts, vehicles and media ----------
  reestructuracion: Object.assign({}, R['demanda-civil'], { note: b(R['demanda-civil'].note.es + ' En la reestructuración, el tribunal fija los honorarios del verificador y del conciliador que nombra; se los decimos en cuanto el tribunal los fije.',
    R['demanda-civil'].note.en + ' In a restructuring, the court sets the fees of the verifier and the conciliator it appoints; we tell you as soon as the court sets them.',
    R['demanda-civil'].note.de + ' Bei einer Restrukturierung legt das Gericht die Honorare des Prüfers und des Schlichters fest, die es ernennt; wir nennen sie Ihnen, sobald das Gericht sie festlegt.') }),
  'suspension-sentencia-laboral': Object.assign({}, R['demanda-civil'], { note: b(R['demanda-civil'].note.es + ' La garantía que pide el juez para suspender (un depósito o una fianza) no es un costo del servicio: el monto lo fija el juez y la prima de una fianza la fija la aseguradora.',
    R['demanda-civil'].note.en + ' The security the judge asks for to suspend (a deposit or a bond) is not a cost of the service: the judge sets the amount and an insurer sets the bond premium.',
    R['demanda-civil'].note.de + ' Die Sicherheit, die der Richter für die Aussetzung verlangt (eine Hinterlegung oder eine Bürgschaft), gehört nicht zu den Kosten der Leistung: Den Betrag legt der Richter fest, die Prämie einer Bürgschaft die Versicherung.') }),
  'fraude-empleado': Object.assign({}, R['deudas'], { note: b('Presentar la querella ante el Ministerio Público no tiene costo. ' + R['deudas'].note.es, 'Filing the criminal complaint with the Public Prosecutor is free. ' + R['deudas'].note.en, 'Die Strafanzeige beim Ministerio Público ist kostenlos. ' + R['deudas'].note.de) }),
  concesiones: {
    checked: '2026-12',
    items: [{ what: b('Certificación de la DGII de estar al día', 'DGII certificate of tax good standing', 'Bescheinigung der DGII über die steuerliche Unbedenklichkeit'), by: 'DGII', kind: 'state', dop: 300,
      per: b('por certificación', 'per certificate', 'pro Bescheinigung'), when: b('cuando el proceso o el contrato la pide', 'when the process or the contract asks for it', 'wenn das Verfahren oder der Vertrag sie verlangt'), src: DGII_CERT_SRC }],
    note: b('Las garantías de seriedad de la oferta y de fiel cumplimiento las cobra el banco o la aseguradora que las emite, según su propia tarifa.',
      'Bid and performance guarantees are charged by the bank or insurer that issues them, at its own rate.', 'Bietungs- und Erfüllungsgarantien berechnet die ausstellende Bank oder Versicherung nach eigenem Tarif.'),
  },
  'pagos-exterior': none(...DGII_FREE),
  'dividendos-socios': none(...DGII_FREE),
  'importacion-vehiculo': {
    checked: '2026-12',
    items: [
      { what: b('Impuesto a la emisión de la primera placa', 'First registration (first plate) tax', 'Steuer auf die Erstzulassung (erstes Kennzeichen)'), by: 'DGII', kind: 'state', pct: 17, of: b('el valor CIF del vehículo (costo, seguro y flete)', 'the vehicle’s CIF value (cost, insurance and freight)', 'des CIF-Werts des Fahrzeugs (Kosten, Versicherung und Fracht)'), src: VEH },
    ],
    note: b('Se pagan además el impuesto por emisiones de CO2, cuyo porcentaje depende de las emisiones del vehículo, y el marbete según la tarifa vigente. En los vehículos híbridos, eléctricos o de gas natural, el 17 % y el impuesto de CO2 se calculan sobre la mitad del valor CIF. Los aranceles y el ITBIS de Aduanas se pagan antes, en el puerto; dependen del vehículo y se los calculamos antes de comprar.',
      'Also paid: the CO2 emissions tax, whose percentage depends on the vehicle’s emissions, and the annual road tax sticker (marbete) at the current rate. For hybrid, electric or natural-gas vehicles, the 17% and the CO2 tax are calculated on half the CIF value. Customs duties and ITBIS are paid first, at the port; they depend on the vehicle and we work them out before you buy.', 'Außerdem werden die CO2-Emissionssteuer, deren Prozentsatz von den Emissionen des Fahrzeugs abhängt, und die jährliche Kfz-Steuerplakette (marbete) zum geltenden Satz bezahlt. Bei Hybrid-, Elektro- oder Erdgasfahrzeugen werden die 17% und die CO2-Steuer auf den halben CIF-Wert berechnet. Zölle und ITBIS werden zuerst im Hafen bezahlt; sie hängen vom Fahrzeug ab, und wir berechnen sie vor dem Kauf.'),
  },
  'medios-comunicacion': {
    checked: '2026-12',
    items: [
      onda(b('Registro de estación de televisión abierta', 'Registering an over-the-air TV station', 'Registrierung eines terrestrischen Fernsehsenders'), 15000, b('si es un canal de televisión abierta', 'for an over-the-air TV channel', 'für einen terrestrischen Fernsehkanal')),
      onda(b('Registro de estación de televisión cerrada', 'Registering a closed (subscription) TV station', 'Registrierung eines Pay-TV-Senders (Abonnement)'), 10000, b('si es televisión cerrada', 'for closed TV', 'für Pay-TV')),
      onda(b('Registro de emisora FM', 'Registering an FM station', 'Registrierung eines UKW-Senders'), 7500, b('si es una emisora FM', 'for an FM station', 'für einen UKW-Sender')),
      onda(b('Registro de emisora AM', 'Registering an AM station', 'Registrierung eines Mittelwellensenders'), 5000, b('si es una emisora AM', 'for an AM station', 'für einen Mittelwellensender')),
      onda(b('Registro de emisora por internet', 'Registering an internet radio station', 'Registrierung eines Internetradios'), 3000, b('si es una emisora por internet', 'for an internet station', 'für einen Internetsender')),
      { what: b('Registro de periódico, revista o boletín', 'Registering a newspaper, magazine or bulletin', 'Registrierung einer Zeitung, Zeitschrift oder eines Bulletins'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 1000, when: b('si publica un periódico, revista o boletín', 'if you publish a newspaper, magazine or bulletin', 'wenn Sie eine Zeitung, eine Zeitschrift oder ein Bulletin herausgeben'),
        src: { t: 'Ministerio de Interior y Policía: declaración de propósito para la publicación de periódicos, revistas y boletines', u: 'https://mip.gob.do/servicios/registro-declaracion-de-proposito-para-publicacion-de-periodicos-revistas-y-boletines/' } },
    ],
    note: b('Las tasas de ONDA son la inscripción como usuario de obras ante la Oficina Nacional de Derecho de Autor. La concesión de frecuencia y las licencias de INDOTEL tienen sus propias tasas, que le confirmamos antes de pagar. Un medio solo digital o impreso no necesita concesión.',
      'The ONDA fees are for registering as a user of protected works at the National Copyright Office. The INDOTEL frequency concession and licences have their own fees, which we confirm before you pay. A digital-only or print outlet needs no concession.', 'Die Gebühren der ONDA sind für die Registrierung als Nutzer geschützter Werke beim nationalen Urheberrechtsamt. Die Frequenzkonzession und Lizenzen von INDOTEL haben eigene Gebühren, die wir bestätigen, bevor Sie zahlen. Ein reines Online- oder Printmedium braucht keine Konzession.'),
  },
  'cable-internet-contenidos': {
    checked: '2026-12',
    items: [
      onda(b('Registro de estación de transmisión o retransmisión por cable u otro medio', 'Registering a cable (or similar) transmission or retransmission station', 'Registrierung eines Kabelsenders (oder ähnlich) für Übertragung oder Weiterverbreitung'), [7000, 50000], b('según el tipo de estación en la tabla de ONDA', 'by the type of station in ONDA’s table', 'je nach Art des Senders in der Tabelle der ONDA')),
      onda(b('Primer registro de empresa de telecable (sin operación)', 'First registration of a cable company (not yet operating)', 'Erstregistrierung eines Kabelunternehmens (noch nicht in Betrieb)'), 5000, b('si la empresa aún no opera', 'if the company is not yet operating', 'wenn das Unternehmen noch nicht in Betrieb ist')),
    ],
    note: b('Los contratos con los programadores y los reclamos no tienen tasas del Estado. Las licencias de INDOTEL tienen sus propias tasas, que le confirmamos antes de pagar.',
      'Contracts with programmers and claims carry no state fees. INDOTEL licences have their own fees, which we confirm before you pay.', 'Verträge mit Programmanbietern und Beschwerden sind frei von staatlichen Gebühren. Lizenzen von INDOTEL haben eigene Gebühren, die wir bestätigen, bevor Sie zahlen.'),
  },
  // Added 2026-12-23
  'planilla-personal': { checked: '2026-12', items: [
    { what: b('Registro de la planilla del personal fijo (DGT-3)', 'Registering the permanent staff list (DGT-3)', 'Registrierung der Liste des festen Personals (DGT-3)'), by: 'Ministerio de Trabajo', kind: 'state', dop: 700, per: PER_SITE, src: MT_FORM('registro-de-formulario-dgt-3-panilla-de-personal-fijo', 'DGT-3 (planilla de personal fijo)') },
    { what: b('Empleados por encima de 25 en la planilla (DGT-3)', 'Employees above 25 on the staff list (DGT-3)', 'Beschäftigte über 25 auf der Liste (DGT-3)'), by: 'Ministerio de Trabajo', kind: 'state', dop: 200, per: PER_25, when: OVER_25, src: MT_FORM('registro-de-formulario-dgt-3-panilla-de-personal-fijo', 'DGT-3 (planilla de personal fijo)') },
    { what: b('Registro de cambios en la planilla (DGT-4)', 'Registering staff changes (DGT-4)', 'Registrierung von Personaländerungen (DGT-4)'), by: 'Ministerio de Trabajo', kind: 'state', dop: 300, per: PER_SITE, when: b('si hubo altas, bajas o cambios de personal', 'if staff joined, left or changed', 'bei Zugängen, Abgängen oder Änderungen im Personal'), src: MT_FORM('registro-de-formulariodgt-4-cambios-en-la-planilla-de-personal-fijo', 'DGT-4 (cambios en la planilla)') },
    { what: b('Empleados por encima de 25 en los cambios (DGT-4)', 'Employees above 25 in the changes (DGT-4)', 'Beschäftigte über 25 bei den Änderungen (DGT-4)'), by: 'Ministerio de Trabajo', kind: 'state', dop: 300, per: PER_25, when: OVER_25, src: MT_FORM('registro-de-formulariodgt-4-cambios-en-la-planilla-de-personal-fijo', 'DGT-4 (cambios en la planilla)') },
  ] },
  'responsable-tributario': { checked: '2026-12', items: [
    { what: b('Designación del responsable ante la DGII', 'Appointing the responsible person at the DGII', 'Benennung der verantwortlichen Person bei der DGII'), by: 'DGII', kind: 'state', dop: 0, when: b('al actualizar el RNC', 'when the RNC is updated', 'bei der Aktualisierung des RNC'), src: RNC_CAT },
    change({ when: b('si el acta se inscribe en el Registro Mercantil', 'if the minutes are filed at the Mercantile Registry', 'wenn das Protokoll beim Registro Mercantil eingetragen wird') }),
    { ...COLEGIO, when: b('si el acta se inscribe en el Registro Mercantil', 'if the minutes are filed at the Mercantile Registry', 'wenn das Protokoll beim Registro Mercantil eingetragen wird') },
  ] },
  iglesias: { checked: '2026-12', items: [rncFree], note: INCORPORATION },
  'clubes-deportivos': { checked: '2026-12', items: [rncFree], note: INCORPORATION },
  partidos: { checked: '2026-12', items: [rncFree], note: b('Los costos de los recursos y del reconocimiento ante los órganos electorales dependen del caso; se los indicamos antes de pagar.', 'The costs of appeals and of recognition before the electoral bodies depend on the case; we tell you before you pay.', 'Die Kosten für Rechtsmittel und für die Anerkennung bei den Wahlbehörden hängen vom Fall ab; wir nennen sie Ihnen, bevor Sie zahlen.') },
  educacion: { checked: '2026-12', items: [
    minerd(b('Cambio de director del centro privado', 'Changing the head of the private school', 'Wechsel der Leitung der Privatschule'), 'aprobacion-cambio-de-director-de-instituciones-educativas-privadas', b('si cambia el director', 'if the head changes', 'wenn die Leitung wechselt')),
    minerd(b('Cambio de nombre del centro privado', 'Changing the name of the private school', 'Namensänderung der Privatschule'), 'aprobacion-cambio-de-nombre-de-instituciones-educativas-privadas', b('si cambia el nombre', 'if the name changes', 'wenn sich der Name ändert')),
  ], note: b('La autorización de un centro nuevo, y lo que pidan otras instituciones para universidades y centros técnicos, puede tener su propia tasa; se la confirmamos antes de pagar.', 'Authorising a new school, and what other institutions ask of universities and technical centres, may carry its own fee; we confirm it before you pay.', 'Die Genehmigung einer neuen Schule und Anforderungen anderer Behörden an Universitäten und technische Zentren können eigene Gebühren haben; wir bestätigen sie, bevor Sie zahlen.') },
  'seguridad-privada': { checked: '2026-12', items: [
    companyGun(b('Prueba balística', 'Ballistic test', 'Ballistische Prüfung'), 3267), companyGun(b('Tenencia del arma', 'Firearm possession licence', 'Besitzerlaubnis für die Waffe'), 5045), companyGun(b('Emisión del porte', 'Issuing the carry licence', 'Ausstellung der Trageerlaubnis'), 805),
  ], note: b('La licencia para operar como empresa de seguridad la otorga otra institución, con sus propias tasas, que le confirmamos antes de pagar.', 'The licence to operate as a security company is granted by another institution, with its own fees, which we confirm before you pay.', 'Die Betriebserlaubnis als Sicherheitsunternehmen erteilt eine andere Behörde mit eigenen Gebühren, die wir bestätigen, bevor Sie zahlen.') },
};
