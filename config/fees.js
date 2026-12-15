// Fee schedule for every service that does not carry its own price in config/services.js.
// Every service must publish either a fixed fee or a percentage. These figures are PROPOSED
// and must be confirmed by the lawyer: change a tier here, or set one service in BY_ID.
//
// A fixed fee is in Dominican pesos; the dollar figure is derived the same way as in services.js.
// A percentage fee is charged on a base the client can understand (what is recovered, or the value of the deal).

const b = (es, en) => ({ es, en });
const RECOVERED = b('de lo que se recupere', 'of the amount recovered');
const DEAL = b('del valor de la operación', 'of the value of the transaction');
const MONTH = b('al mes', 'per month');

// One service, one fee. Use { dop } or { pct, of } (and optionally per).
const BY_ID = {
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
  [/certific|apostilla|legaliz|\bcopias?\b|traduccion|constancia|duplicado|fe de vida|antecedentes/, { dop: 8500 }],
  // --- Percentage of what is recovered: money claims and collections ---
  [/\bcobros?\b|cobranza|recuperar (su|lo|el) (dinero|pagado)|recuperacion de dinero|indemniz|accidente|\bdanos\b|prestaciones laborales|reclamacion (a|al|de danos|contra)|responsabilidad medica|mala practica|negligencia|devolucion del deposito|reembolso|salarios? atrasad|\bestafas?\b|sentencia contra el estado/, { pct: 25, of: RECOVERED }],
  // --- Percentage of the deal: purchases, sales, mergers ---
  [/^(?!.*(impuesto|empleados)).*(compra o venta|venta o compra|compraventa|compra de (propiedad|vivienda|terreno|inmuebles?)|\bfusion\b)/, { pct: 1.5, of: DEAL }],
  // --- Plans ---
  [/^plan |\bplan (para|de|mensual)|iguala|abogado de cabecera/, { dop: 15000, per: MONTH }],
  // --- Highest courts, arbitration, cross-border ---
  [/casacion|constitucional|arbitraje|extradicion|interamerican|derechos humanos|internacional|varios paises|otros paises|dos paises/, { dop: 175000 }],
  // --- Criminal ---
  [/\bpenal(es)?\b|querella|coercion|imputad|arrest|detenid|\bpres[oa]s?\b|habeas|\bdelitos?\b|extincion de dominio|agresion|violencia|condenad|conflicto con la ley/, { dop: 150000 }],
  // --- Company and regulatory projects ---
  [/reestructuracion|quiebra|insolvencia|liquidacion judicial|due diligence|debida diligencia|cumplimiento|programa de|gobierno corporativo|concesion|licitacion|zona franca|confotur|incentivo|energia|mineria|telecom|bancari|fintech|mercado de valores|fideicomiso|inversion extranjera|lavado/, { dop: 95000 }],
  // --- Litigation and contested matters (per instance) ---
  [/\bdemanda|litigio|\blitis\b|juicio|tribunal|recurso|apelacion|amparo|contencioso|impugnacion|desalojo|embargo|ejecucion de|\bdefensa\b|oposicion|nulidad|conflicto|disputa|particion|reivindic|saneamiento|deslinde|expropiacion/, { dop: 85000 }],
  // --- Immigration and nationality ---
  [/residencia|\bvisas?\b|naturalizacion|nacionalidad|ciudadania|permiso de trabajo|migra|deportacion/, { dop: 45000 }],
  // --- Registrations, permits, licences, filings, family and estate procedures ---
  [/registro|licencia|permiso|autorizacion|habilitacion|inscripcion|constitucion de|incorporacion|transformacion|aumento de capital|disolucion|\bmarca|patente|derecho de autor|nombre comercial|adopcion|divorcio|sucesion|herencia|herederos|titulo|transferencia|hipoteca|condominio|tutela|interdiccion|filiacion|paternidad|guarda|custodia|pension alimenticia|manutencion|cambio de nombre|rectificacion/, { dop: 35000 }],
  // --- Contracts and formal documents ---
  [/contrato|acuerdo|convenio|\bpoder(es)?\b|testamento|estatutos|reglamento|politica|terminos|pagare|\bactas?\b|\bcartas?\b|intimacion|notificacion|declaracion jurada|capitulaciones|promesa|opcion de/, { dop: 15000 }],
  // --- Reviews, opinions and guidance ---
  [/revision|opinion|consulta|asesoria|orientacion|diagnostico|auditoria|evaluacion|verificacion|investigacion|planificacion/, { dop: 12000 }],
];

// When no tier matches, the area decides.
const BY_AREA = {
  formar: { dop: 35000 }, operar: { dop: 45000 }, pi: { dop: 30000 }, contratos: { dop: 18000 },
  inmobiliario: { dop: 40000 }, familia: { dop: 40000 }, patrimonio: { dop: 45000 }, migracion: { dop: 45000 },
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
