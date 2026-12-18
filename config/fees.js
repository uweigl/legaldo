// Fee schedule for every service that does not carry its own price in config/services.js.
// Every service must publish either a fixed fee or a percentage. These figures are PROPOSED
// and must be confirmed by the lawyer: change a tier here, or set one service in BY_ID.
//
// A fixed fee is in Dominican pesos; the dollar figure is derived the same way as in services.js.
// A percentage fee is charged on a base the client can understand (what is recovered, or the value of the deal).

const b = (es, en, de) => (de ? { es, en, de } : { es, en });
// A share of what is recovered, with a floor so a small claim still pays for the work (labour lawyers charge
// RD$15,000-50,000 fixed on top of their share: docs/price-review.md).
// The minimum is paid to start, as an advance on the share (src/pay.js).
const RECOVERED = b('de lo que se recupere; para empezar se pagan RD$35,000, a cuenta del 30%', 'of the amount recovered; RD$35,000 is paid to start, credited toward the 30%', 'des zurückerlangten Betrags; zu Beginn werden RD$35,000 gezahlt und auf die 30% angerechnet');
const DEAL = b('del valor de la operación (mínimo RD$60,000); para empezar se pagan RD$30,000, a cuenta de los honorarios', 'of the value of the transaction (minimum RD$60,000); RD$30,000 is paid to start, credited toward the fee', 'des Werts des Geschäfts (mindestens RD$60,000); zu Beginn werden RD$30,000 gezahlt und auf das Honorar angerechnet');
const MONTH = Object.assign(b('al mes', 'per month', 'pro Monat'), { every: true });   // recurring: not paid in halves
// Units for one-off fees that grow with the matter: the client sees what the published fee covers.
const DOC = b('por documento', 'per document', 'pro Dokument');
const PERSON = b('por persona', 'per person', 'pro Person');
const STAGE = Object.assign(b('por instancia', 'per stage', 'pro Instanz'), { stage: true });   // first instance, appeal...
const WORKSHOP = b('por taller', 'per workshop', 'pro Workshop');
// The purchase of a property: the lawyer's fee in the country is usually a share of the price. Here 1.5% with a floor,
// so a small purchase still pays for the title check, the contracts and the transfer.
const PURCHASE = b('del precio de compra (mínimo RD$60,000); para empezar se pagan RD$30,000, a cuenta de los honorarios', 'of the purchase price (minimum RD$60,000); RD$30,000 is paid to start, credited toward the fee', 'des Kaufpreises (mindestens RD$60,000); zu Beginn werden RD$30,000 gezahlt und auf das Honorar angerechnet');

// One service, one fee. Use { dop } or { pct, of } (and optionally per).
const BY_ID = {
  'compraventa': { pct: 1.5, of: PURCHASE, min: 60000 },
  // Mostly filings and follow-up with the Procuraduría and Migración; a motion to the judge when conditions still run.
  'salida-tras-prision': { dop: 75000 },
  // Residency and nationality: market legal fees are in the low-to-mid thousands of US dollars (docs/price-review.md).
  'residencia-inversion': { dop: 175000, per: PERSON },
  'residencia-temporal': { dop: 150000, per: PERSON },
  'permiso-trabajo': { dop: 150000, per: PERSON },
  'trabajo-remoto-extranjeros': { dop: 150000, per: PERSON },
  'residencia-religiosos-voluntarios': { dop: 150000, per: PERSON },
  'nacionalidad': { dop: 175000, per: PERSON },
  'reunificacion': { dop: 120000, per: PERSON },
  'cambio-categoria-migratoria': { dop: 95000, per: PERSON },
  'residencia-renovacion': { dop: 75000, per: PERSON },
  'permiso-reentrada': { dop: 75000, per: PERSON },
  'venezolanos-normalizacion': { dop: 75000, per: PERSON },
  // Plans and one-off services that the area's monthly default priced wrongly.
  'abogado-externo': { dop: 60000, per: MONTH },
  'plan-cumplimiento': { dop: 45000, per: MONTH },
  'acompanamiento-firma': { dop: 15000 },
  'chequeo-legal': { dop: 45000 },
  'capacitaciones': { dop: 35000, per: WORKSHOP },
  // Matters whose name matched a document tier but are whole projects or disputes (docs/price-review.md).
  'franquicia-expansion': { dop: 75000 },
  'inversion-startup': { dop: 60000 },
  'salida-socios': { dop: 45000 },
  'franquicia': { dop: 35000 },
  'construccion': { dop: 25000 },
  'contratos-modelo': { dop: 35000 },
  'rent-car': { dop: 25000 },
  'acuerdo-acreedores': { dop: 95000 },
  'anticorrupcion': { dop: 95000 },
  'oea': { dop: 95000 },
  'fiscalizacion-dgii': { dop: 85000 },
  'sindicatos': { dop: 85000 },
  'partidos': { dop: 45000 },
  'investigacion-queja-acoso': { dop: 45000 },
  'practica-medica': { dop: 35000 },
  'cooperativa-operacion': { dop: 35000 },
  'deuda-tss': { dop: 35000 },
  'pagos-exterior': { dop: 35000 },
  'certificacion-mipymes': { dop: 15000 },
  'mipymes-certificacion': { dop: 15000 },
  'relocalizacion': { dop: 45000 },
  'convenio-seguridad-social': { dop: 45000 },
  'matrimonio-por-poder': { dop: 35000 },
  'testamento-extranjeros': { dop: 30000 },
  'planificacion-fiscal': { dop: 60000 },
  'alquiler-vacacional': { dop: 35000 },
  'residencia-fiscal': { dop: 25000 },
  'gestacion': { dop: 75000 },
  'desacuerdo-padres': { dop: 35000 },
  'indivision': { dop: 35000 },
  'renta-vitalicia': { dop: 25000 },
  'planificacion-mayores': { dop: 30000 },
  'testamento-extranjero': { dop: 30000 },
  'ia-empresa': { dop: 35000 },
  'auditoria-pi': { dop: 35000 },
  'marca-colectiva': { dop: 45000 },
  'ejecutivos': { dop: 35000 },
  'terminacion-distribucion': { dop: 85000 },
  'investigacion-bienes-deudor': { dop: 15000 },
  'constancia-anotada-compra': { dop: 60000 },
  'duplicado-titulo': { dop: 25000 },
  'acta-cedula-suspendida': { dop: 35000 },
  'traduccion': { dop: 8500, per: b('por documento de hasta 3 páginas', 'per document of up to 3 pages', 'pro Dokument mit bis zu 3 Seiten') },
  'privacidad-trabajo': { dop: 25000 },
  // The firm does not focus on divorces: they sit at the top of the market range (contested RD$120,000-400,000+;
  // uncontested about RD$60,000-78,000 all in).
  'divorcio-contencioso': { dop: 400000, per: STAGE },
  'divorcio-conyuge-ausente': { dop: 400000 },
  'divorcio-extranjeros': { dop: 80000 },
  'divorcio-no-registrado': { dop: 80000 },
  'holding-familiar': { dop: 60000 },
  'cooperativa': { dop: 60000 },
  'sociedad-profesional': { dop: 50000 },
  'sociedad-exterior': { dop: 60000 },
  'redomiciliacion': { dop: 95000 },
  'ong-extranjera': { dop: 75000 },
  'asociaciones-gremios': { dop: 60000 },
  'empresa-exterior-digital': { dop: 60000 },
  'formalizacion-negocio': { dop: 50000 },
  'sucesion': { dop: 75000 },
  'sucesion-antigua': { dop: 120000 },
  'inmueble-fallecido': { dop: 75000 },
  'traspaso-inmueble-heredado': { dop: 75000 },   // merged with inmueble-fallecido: one price for the same work
  'cedula-problemas': { dop: 85000 },             // merged with cedula-jce
  'albacea': { dop: 75000 },
  'herencia-empresa': { dop: 75000 },
  'plan-acciones-empleados': { dop: 75000 },   // a one-off project, not a monthly plan
  'habeas-data': { dop: 85000 },
  'visas-otros-paises': { dop: 45000 },
  'marca-internacional': { dop: 95000 },
  'patente-exterior': { dop: 95000 },
  'pension-convenio-internacional': { dop: 45000 },
  'accidente-empleador': { dop: 35000 },
  'cobro-coactivo-dgii': { dop: 85000 },
  'cartera-cobros': { dop: 45000 },
  'plan-cobros': { dop: 15000, per: MONTH },
  'cobros-abusivos': { dop: 35000 },
  'acoso-cobradores': { dop: 35000 },
  'prestamos-apps': { dop: 35000 },
  'embargo-conservatorio': { dop: 85000 },
  'turistas-emergencia': { dop: 85000 },
  'delitos-digitales': { dop: 150000 },
};

// First match wins. Tested against the id and the Spanish name, lower case, without accents.
const TIERS = [
  // --- Certificates, legalisations, copies ---
  [/certific|apostilla|legaliz|\bcopias?\b|traduccion|constancia|duplicado|fe de vida|antecedentes/, { dop: 8500, per: DOC }],
  // --- Percentage of what is recovered: money claims and collections ---
  [/\bcobros?\b|cobranza|recuperar (su|lo|el) (dinero|pagado)|recuperacion de dinero|indemniz|accidente|\bdanos\b|prestaciones laborales|reclamacion (a|al|de danos|contra)|responsabilidad medica|mala practica|negligencia|devolucion del deposito|reembolso|salarios? atrasad|\bestafas?\b|sentencia contra el estado/, { pct: 30, of: RECOVERED, min: 35000, recovery: true }],
  // --- Percentage of the deal: purchases, sales, mergers ---
  [/^(?!.*(impuesto|empleados)).*(compra o venta|venta o compra|compraventa|compra de (propiedad|vivienda|terreno|inmuebles?)|\bfusion\b)/, { pct: 1.5, of: DEAL, min: 60000 }],
  // --- Plans ---
  [/^plan |\bplan (para|de|mensual)|iguala|abogado de cabecera/, { dop: 15000, per: MONTH }],
  // --- Highest courts, arbitration, cross-border ---
  [/casacion|constitucional|arbitraje|extradicion|interamerican|derechos humanos|internacional|varios paises|otros paises|dos paises/, { dop: 175000 }],
  // --- Criminal ---
  [/\bpenal(es)?\b|querella|coercion|imputad|arrest|detenid|\bpres[oa]s?\b|habeas|\bdelitos?\b|extincion de dominio|agresion|violencia|condenad|conflicto con la ley/, { dop: 200000, per: STAGE }],
  // --- Company and regulatory projects ---
  [/reestructuracion|quiebra|insolvencia|liquidacion judicial|due diligence|debida diligencia|cumplimiento|programa de|gobierno corporativo|concesion|licitacion|zona franca|confotur|incentivo|energia|mineria|telecom|bancari|fintech|mercado de valores|fideicomiso|inversion extranjera|lavado/, { dop: 95000 }],
  // --- Litigation and contested matters (per instance) ---
  [/\bdemanda|litigio|\blitis\b|juicio|tribunal|recurso|apelacion|amparo|contencioso|impugnacion|desalojo|embargo|ejecucion de|\bdefensa\b|oposicion|nulidad|conflicto|disputa|particion|reivindic|saneamiento|deslinde|expropiacion/, { dop: 85000, per: STAGE }],
  // --- Immigration and nationality ---
  [/residencia|\bvisas?\b|naturalizacion|nacionalidad|ciudadania|permiso de trabajo|migra|deportacion/, { dop: 75000, per: PERSON }],
  // --- Registrations, permits, licences, filings, family and estate procedures ---
  [/registro|licencia|permiso|autorizacion|habilitacion|inscripcion|constitucion de|incorporacion|transformacion|aumento de capital|disolucion|\bmarca|patente|derecho de autor|nombre comercial|adopcion|divorcio|sucesion|herencia|herederos|titulo|transferencia|hipoteca|condominio|tutela|interdiccion|filiacion|paternidad|guarda|custodia|pension alimenticia|manutencion|cambio de nombre|rectificacion/, { dop: 45000 }],
  // --- Contracts and formal documents ---
  [/contrato|acuerdo|convenio|\bpoder(es)?\b|testamento|estatutos|reglamento|politica|terminos|pagare|\bactas?\b|\bcartas?\b|intimacion|notificacion|declaracion jurada|capitulaciones|promesa|opcion de/, { dop: 15000 }],
  // --- Reviews, opinions and guidance ---
  [/revision|opinion|consulta|asesoria|orientacion|diagnostico|auditoria|evaluacion|verificacion|investigacion|planificacion/, { dop: 12000 }],
];

// When no tier matches, the area decides.
const BY_AREA = {
  formar: { dop: 35000 }, operar: { dop: 45000 }, pi: { dop: 30000 }, contratos: { dop: 18000 },
  inmobiliario: { dop: 40000 }, familia: { dop: 40000 }, patrimonio: { dop: 45000 }, migracion: { dop: 75000, per: PERSON },
  trabajo: { dop: 35000 }, reclamos: { dop: 85000 }, inversion: { dop: 95000 }, exterior: { dop: 20000 },
  planes: { dop: 15000, per: MONTH },
};

const plain = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function feeFor(s) {
  if (BY_ID[s.id]) return BY_ID[s.id];
  const hay = plain((s.name && s.name.es) + ' ' + s.id.replace(/-/g, ' '));
  const hit = TIERS.find(([re]) => re.test(hay));
  return hit ? hit[1] : BY_AREA[s.area] || null;
}

module.exports = { feeFor, BY_ID, TIERS, BY_AREA };
