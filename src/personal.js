// Personalisation: who the visitor says they are, and what that changes.
// Nothing here is inferred behind the visitor's back: a profile is only set when they pick one
// (home page or account page), and it can be cleared at any time.
const services = require('../config/services');

const b = (es, en, de) => (de ? { es, en, de } : { es, en });

const PROFILES = { __proto__: null,
  pais: {
    icon: 'publico-pais',
    name: b('Vivo en el país', 'I live in the DR', 'Ich lebe in der Dominikanischen Republik'),
    lead: b('Resuelva su trámite desde la casa o el trabajo, sin tapones ni salas de espera.', 'Get it done from home or work, with no traffic and no waiting rooms.', 'Erledigen Sie Ihr Anliegen von zu Hause oder vom Arbeitsplatz aus, ohne Stau und ohne Wartezimmer.'),
    leo: b('Como vive en el país, le muestro primero lo que más se pide aquí: contratos, alquileres, actas y poderes.', 'Since you live in the DR, I am showing first what people ask for most here: contracts, leases, civil records and powers of attorney.', 'Da Sie im Land leben, zeige ich Ihnen zuerst, was hier am häufigsten gefragt ist: Verträge, Mietverträge, Urkunden und Vollmachten.'),
    services: ['contrato', 'alquiler', 'prestaciones-reclamo', 'consumidor', 'testamento', 'divorcio'],
    currency: 'dop',
  },
  exterior: {
    icon: 'publico-exterior',
    name: b('Soy dominicano y vivo fuera', 'I am Dominican living abroad', 'Ich bin Dominikaner und lebe im Ausland'),
    lead: b('Herencias, propiedades y poderes manejados aquí mientras usted sigue allá. Consultas por videollamada en su horario.', 'Estates, property and powers of attorney handled here while you stay there. Video consultations on your schedule.', 'Erbschaften, Immobilien und Vollmachten werden hier erledigt, während Sie dort bleiben. Beratung per Videoanruf zu Ihren Zeiten.'),
    leo: b('Como vive fuera, le muestro primero lo que se resuelve a distancia: poderes, herencias, títulos y el cuidado de su propiedad.', 'Since you live abroad, I am showing first what can be handled from a distance: powers of attorney, estates, titles and looking after your property.', 'Da Sie im Ausland leben, zeige ich Ihnen zuerst, was sich aus der Ferne erledigen lässt: Vollmachten, Erbschaften, Eigentumstitel und die Betreuung Ihrer Immobilie.'),
    services: ['poder', 'apostilla', 'nacionalidad-descendencia', 'sucesion', 'titulo', 'admin-propiedad'],
    currency: 'usd',
  },
  inversionista: {
    icon: 'publico-inversionista',
    name: b('Soy extranjero o inversionista', 'I am a foreigner or investor', 'Ich bin Ausländer oder Investor'),
    lead: b('Títulos verificados y contratos claros antes de enviar dinero, con atención en inglés.', 'Verified titles and clear contracts before you send any money, with service in English.', 'Geprüfte Eigentumstitel und klare Verträge, bevor Sie Geld überweisen, mit Betreuung auf Englisch.'),
    leo: b('Para invertir con calma, le muestro primero la verificación de títulos, la compraventa y cómo abrir su empresa aquí.', 'To invest with peace of mind, I am showing first title verification, purchases and how to open your company here.', 'Damit Sie in Ruhe investieren, zeige ich Ihnen zuerst die Prüfung von Eigentumstiteln, den Kauf und die Gründung Ihres Unternehmens hier.'),
    services: ['titulo', 'compraventa', 'residencia-inversion', 'inversion-registro', 'srl', 'due-diligence'],
    currency: 'usd',
  },
  negocio: {
    icon: 'publico-negocio',
    name: b('Tengo o quiero un negocio', 'I have or want a business', 'Ich habe ein Geschäft oder möchte eines'),
    lead: b('Su empresa constituida y al día, con un abogado disponible por mensaje.', 'Your company formed and compliant, with a lawyer one message away.', 'Ihr Unternehmen gegründet und auf dem neuesten Stand, mit einem Anwalt oder einer Anwältin nur eine Nachricht entfernt.'),
    leo: b('Para su negocio, le muestro primero cómo constituirlo, registrar su marca y mantenerlo al día.', 'For your business, I am showing first how to form it, register your trademark and keep it compliant.', 'Für Ihr Geschäft zeige ich Ihnen zuerst, wie Sie es gründen, Ihre Marke anmelden und alles auf dem neuesten Stand halten.'),
    services: ['srl', 'marca', 'cumplimiento', 'laboral', 'ncf', 'contrato'],
    currency: 'dop',
  },
};

// What usually comes next after a given service. Used for "also useful for you" in the Digital Office.
const NEXT = { __proto__: null,
  srl: ['marca', 'cumplimiento', 'empleador', 'ncf'],
  sas: ['marca', 'cumplimiento', 'acuerdo-socios'],
  eirl: ['marca', 'ncf', 'cumplimiento'],
  'persona-fisica': ['ncf', 'nombre-comercial', 'contrato'],
  'nombre-comercial': ['marca', 'srl'],
  'busqueda-marca': ['marca'],
  marca: ['marca-gestion', 'terminos-web'],
  titulo: ['compraventa', 'deslinde'],
  compraventa: ['alquiler', 'admin-propiedad', 'testamento'],
  alquiler: ['alquiler-gestion', 'desalojo'],
  poder: ['admin-propiedad', 'testamento', 'revocacion-poder'],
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
  migracion: 'residencia residente visa migracion extranjero ciudadania nacionalidad pasaporte cedula permiso de trabajo residency citizenship immigration passport work permit expat',
  trabajo: 'trabajo empleado despido despidieron prestaciones liquidacion jefe empleador renuncia acoso salario job fired severance employer boss harassment',
  reclamos: 'demanda demandar reclamar reclamo queja seguro aseguradora accidente choque deuda banco embargo alguacil tribunal juicio denuncia querella vecino lawsuit sue claim complaint insurance accident debt court',
  inversion: 'invertir inversion inversionista extranjero turismo hotel proyecto airbnb banco cuenta comprar empresa invest investor tourism hotel bank account',
  exterior: 'apostilla apostillar legalizar legalizacion traduccion traducir documento certificado antecedentes papeles exterior apostille legalize translation certificate police record',
  planes: 'consulta videollamada segunda opinion urgente acompanamiento firma reunion chequeo consultation second opinion urgent signing',
};
// Phrases a client might type for a service; they widen the quick search only.
let PHRASES = {};
try { PHRASES = require('../config/service-phrases.json'); } catch (e) { PHRASES = {}; }

// without the phrases (the quick search and Leo get those apart, see /buscar.json)
const baseKeywords = (s) => {
  const area = services.areas.find((x) => x.id === s.area);
  return [area ? area.name.es + ' ' + area.name.en : '', s.summary ? s.summary.es + ' ' + s.summary.en : '', s.name.es, s.name.en].join(' ');
};
const keywords = (s) => baseKeywords(s) + ' ' + (PHRASES[s.id] || []).join(' ');
const phrases = (s) => PHRASES[s.id] || [];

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

// Everyday words (already without accents, cut to their stem) that point to one service. The intake form uses
// them to propose a service from what the person writes. Keep each list short and unmistakable: a wrong
// proposal is worse than none.
const INTENTS = {
  sucesion: ['fallec', 'murio', 'herenc', 'hereder', 'difunt', 'inheritance', 'passed away', 'died', 'heir'],
  testamento: ['testament', 'my will', 'a will'],
  divorcio: ['divorci', 'separarme', 'separarnos', 'divorce'],
  hijos: ['pension aliment', 'manutencion', 'custodia', 'guarda de', 'visitas', 'child support', 'custody'],
  desalojo: ['desaloj', 'inquilino no paga', 'no paga el alquiler', 'evict'],
  alquiler: ['contrato de alquiler', 'alquilar', 'arrendar', 'lease', 'rental agreement'],
  compraventa: ['comprar una casa', 'comprar un apartamento', 'comprar un solar', 'comprar un terreno', 'vender mi casa', 'vender una casa', 'buy a house', 'buy an apartment', 'buying property', 'sell my house'],
  titulo: ['titulo de propiedad', 'certificado de titulo', 'title search'],
  deslinde: ['deslind'],
  srl: ['abrir una empresa', 'crear una empresa', 'constituir una empresa', 'formar una empresa', 'montar un negocio', 'abrir un negocio', 'srl', 'start a company', 'form a company', 'open a business'],
  marca: ['registrar mi marca', 'registrar una marca', 'registrar la marca', 'mi logo', 'trademark'],
  'prestaciones-reclamo': ['me despidieron', 'me botaron', 'me cancelaron', 'mis prestaciones', 'mi liquidacion', 'i was fired', 'my severance'],
  'residencia-temporal': ['residencia', 'residency', 'vivir en republica dominicana', 'mudarme a'],
  nacionalidad: ['naturaliz', 'hacerme dominican'],
  'nacionalidad-descendencia': ['nacio en estados unidos', 'nacio en el exterior', 'nacio en nueva york', 'nacio en espana', 'hijo de dominican', 'hija de dominican', 'born abroad'],
  apostilla: ['apostill'],
  traduccion: ['traduccion', 'traducir', 'translation'],
  antecedentes: ['antecedentes penales', 'papel de buena conducta', 'police record'],
  consumidor: ['pro consumidor', 'producto defectuoso', 'me vendieron', 'no me devuelven'],
  'seguro-reclamo': ['aseguradora', 'el seguro no', 'insurance company'],
  'accidente-transito': ['accidente de transito', 'me chocaron', 'choque', 'car accident'],
  'defensa-demanda': ['me demandaron', 'acto de alguacil', 'me embargaron', 'embargo', 'being sued'],
  adopcion: ['adoptar', 'adopcion', 'adopt'],
  paternidad: ['paternidad', 'reconocer a mi hij', 'paternity'],
  hipoteca: ['cancelar la hipoteca', 'cancelacion de hipoteca'],
  'viaje-menor': ['permiso de viaje', 'permiso de salida', 'viajar con mi hij', 'salir del pais con mi hij', 'travel permit'],
  'buro-credito': ['buro de credito', 'data credito', 'datacredito', 'historial de credito', 'credit bureau'],
  'banco-reclamo': ['cargo no reconocido', 'fraude con mi tarjeta', 'clonaron mi tarjeta', 'card fraud'],
  'delitos-digitales': ['me difam', 'hackearon', 'me estafaron por', 'extorsion', 'hacked', 'scammed'],
  'registro-sanitario': ['registro sanitario'],
  'proveedor-estado': ['proveedor del estado', 'licitacion'],
  'promesa-venta': ['promesa de venta', 'opcion a compra', 'comprar en planos', 'separar un apartamento'],
  'impuesto-sucesoral': ['impuesto sucesoral', 'impuesto de herencia'],
  'multas-transito': ['multa de transito', 'me pusieron una multa'],
  'pension-afp': ['mi afp', 'fondos de la afp', 'mi pension'],
  inquilino: ['me quieren desalojar', 'mi deposito', 'el dueno no me devuelve', 'my deposit'],
  'ars-reclamo': ['mi ars', 'la ars'],
  'servicios-publicos': ['factura de luz', 'edesur', 'edenorte', 'edeeste', 'me cortaron la luz'],
  'retiro-ficha': ['retiro de ficha', 'retirar la ficha', 'tengo una ficha'],
  sorteos: ['rifa', 'sorteo', 'giveaway'],
  'bienes-fallecido': ['cuenta de mi padre fallecido', 'cuenta bancaria del fallecido', 'seguro de vida de'],
  'defensa-penal': ['me arrestaron', 'esta preso', 'lo arrestaron', 'medida de coercion', 'arrested'],
  amparo: ['amparo'],
  aerolineas: ['aerolinea', 'vuelo cancelado', 'perdieron mi maleta', 'airline'],
  'servidor-publico': ['me cancelaron del gobierno', 'servidor publico', 'empleado publico'],
  'particion-divorcio': ['particion de bienes', 'repartir los bienes del divorcio'],
  'construccion-defectuosa': ['la constructora no', 'no me entregan el apartamento', 'filtraciones en mi apartamento'],
  'cartas-laborales': ['despedir a', 'carta de despido', 'terminar el contrato de un empleado', 'dismiss an employee'],
  cobro: ['me deben', 'me debe', 'no me paga', 'cobrar una deuda', 'owes me', 'collect a debt'],
  pagare: ['pagare', 'prestar dinero', 'prestamo a', 'promissory'],
  vehiculo: ['traspaso de vehiculo', 'vender mi carro', 'vender un carro', 'comprar un carro', 'vender mi vehiculo', 'matricula del carro', 'sell my car'],
  poder: ['poder notarial', 'un poder', 'apoderad', 'power of attorney'],
  'actas-civil': ['acta de nacimiento', 'acta de matrimonio', 'acta de defuncion', 'rectificar', 'birth certificate'],
  'cambio-nombre': ['cambiar mi nombre', 'cambio de nombre', 'cambiar mi apellido', 'change my name'],
  fiscal: ['dgii', 'impuestos atrasados', 'multa de impuestos'],
  disolucion: ['cerrar la empresa', 'cerrar mi empresa', 'disolver', 'close my company', 'dissolve'],
};

module.exports = { NEXT, INTENTS, PROFILES, profile, suggestFor, keywords, baseKeywords, phrases, keys: Object.keys(PROFILES) };
