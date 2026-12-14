// Personalisation: who the visitor says they are, and what that changes.
// Nothing here is inferred behind the visitor's back: a profile is only set when they pick one
// (home page or account page), and it can be cleared at any time.
const services = require('../config/services');

const b = (es, en) => ({ es, en });

const PROFILES = {
  pais: {
    icon: 'publico-pais',
    name: b('Vivo en el país', 'I live in the DR'),
    lead: b('Resuelva su trámite desde la casa o el trabajo, sin tapones ni salas de espera.', 'Get it done from home or work, with no traffic and no waiting rooms.'),
    leo: b('Como vive en el país, le muestro primero lo que más se pide aquí: contratos, alquileres, actas y poderes.', 'Since you live in the DR, I am showing first what people ask for most here: contracts, leases, civil records and powers of attorney.'),
    services: ['contrato', 'alquiler', 'actas-civil', 'poder', 'testamento', 'divorcio'],
    currency: 'dop',
  },
  exterior: {
    icon: 'publico-exterior',
    name: b('Soy dominicano y vivo fuera', 'I am Dominican living abroad'),
    lead: b('Herencias, propiedades y poderes manejados aquí mientras usted sigue allá. Consultas por videollamada en su horario.', 'Estates, property and powers of attorney handled here while you stay there. Video consultations on your schedule.'),
    leo: b('Como vive fuera, le muestro primero lo que se resuelve a distancia: poderes, herencias, títulos y el cuidado de su propiedad.', 'Since you live abroad, I am showing first what can be handled from a distance: powers of attorney, estates, titles and looking after your property.'),
    services: ['poder', 'sucesion', 'titulo', 'admin-propiedad', 'divorcio', 'correspondencia'],
    currency: 'usd',
  },
  inversionista: {
    icon: 'publico-inversionista',
    name: b('Soy extranjero o inversionista', 'I am a foreigner or investor'),
    lead: b('Títulos verificados y contratos claros antes de enviar dinero, con atención en inglés.', 'Verified titles and clear contracts before you send any money, with service in English.'),
    leo: b('Para invertir con calma, le muestro primero la verificación de títulos, la compraventa y cómo abrir su empresa aquí.', 'To invest with peace of mind, I am showing first title verification, purchases and how to open your company here.'),
    services: ['titulo', 'compraventa', 'srl', 'sucursal', 'marca', 'fideicomiso'],
    currency: 'usd',
  },
  negocio: {
    icon: 'publico-negocio',
    name: b('Tengo o quiero un negocio', 'I have or want a business'),
    lead: b('Su empresa constituida y al día, con un abogado disponible por mensaje.', 'Your company formed and compliant, with a lawyer one message away.'),
    leo: b('Para su negocio, le muestro primero cómo constituirlo, registrar su marca y mantenerlo al día.', 'For your business, I am showing first how to form it, register your trademark and keep it compliant.'),
    services: ['srl', 'marca', 'cumplimiento', 'laboral', 'ncf', 'plan-negocio'],
    currency: 'dop',
  },
};

// What usually comes next after a given service. Used for "also useful for you" in the portal.
const NEXT = {
  srl: ['marca', 'cumplimiento', 'empleador', 'ncf'],
  sas: ['marca', 'cumplimiento', 'acuerdo-socios'],
  eirl: ['marca', 'ncf', 'cumplimiento'],
  'persona-fisica': ['ncf', 'nombre-comercial', 'contrato'],
  'nombre-comercial': ['marca', 'srl'],
  'busqueda-marca': ['marca'],
  marca: ['vigilancia-marca', 'terminos-web'],
  titulo: ['compraventa', 'deslinde'],
  compraventa: ['alquiler', 'admin-propiedad', 'testamento'],
  alquiler: ['alquiler-gestion', 'desalojo'],
  poder: ['admin-propiedad', 'testamento', 'correspondencia'],
  sucesion: ['titulo', 'plan-patrimonial', 'poder'],
  testamento: ['plan-patrimonial', 'poder', 'voluntad-anticipada'],
  divorcio: ['hijos', 'actas-civil', 'testamento'],
  laboral: ['politicas-empresa', 'empleador', 'cartas-laborales'],
  contrato: ['confidencialidad', 'cobro'],
};

// Everyday words people search with, per area. Matched in addition to each service's own name and summary.
const WORDS = {
  formar: 'empresa compañia compania negocio sociedad emprender abrir company business startup incorporate llc',
  operar: 'empresa impuestos dgii tss asamblea socios cierre cerrar permisos tax compliance company',
  pi: 'marca logo nombre invento libro cancion obra brand trademark copyright patent',
  contratos: 'contrato deuda deben cobrar prestamo dinero empleado despido trabajo vender carro debt loan employee contract',
  inmobiliario: 'casa apartamento terreno solar finca propiedad inmueble alquilar inquilino comprar vender house land property rent tenant buy',
  familia: 'divorcio matrimonio casarse esposo esposa hijos pension custodia acta nacimiento divorce marriage children custody birth certificate',
  patrimonio: 'herencia heredar herederos fallecio muerte testamento poder bienes inheritance heir will estate power of attorney death',
  planes: 'mensual suscripcion plan abogado fijo retainer subscription monthly',
};
const keywords = (s) => {
  const area = services.areas.find((x) => x.id === s.area);
  return [area ? area.name.es + ' ' + area.name.en : '', s.summary ? s.summary.es + ' ' + s.summary.en : '', s.name.es, s.name.en, WORDS[s.area] || ''].join(' ');
};

const pick = (ids) => ids.map((id) => services.byId[id]).filter(Boolean);

function profile(key) {
  const p = PROFILES[key];
  return p ? { key, ...p, featured: pick(p.services) } : null;
}

// Up to `max` services worth suggesting to a client, given the cases they already have.
function suggestFor(cases, profileKey, max = 3) {
  const have = new Set(cases.map((c) => c.service_id));
  const out = [];
  const add = (ids) => ids.forEach((id) => { if (!have.has(id) && services.byId[id] && !out.includes(id)) out.push(id); });
  cases.forEach((c) => add(NEXT[c.service_id] || []));
  if (PROFILES[profileKey]) add(PROFILES[profileKey].services);
  return pick(out.slice(0, max));
}

module.exports = { PROFILES, profile, suggestFor, keywords, keys: Object.keys(PROFILES) };
