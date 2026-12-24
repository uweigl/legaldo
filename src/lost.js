// What an error page (views/error.ejs) can offer the person: the pages whose name is closest to the address that was
// not found, and where "try again" or "back" lead. Nothing is recorded, and a private address (/portal, /admin…) is
// never compared with anything: its 404 says the same whether the case exists or not.
const services = require('../config/services');
const leyes = require('../config/leyes');
const guides = require('../config/guides');
const tools = require('./tools');
const answers = require('./answers');

const fold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const STOP = new Set('que por para con los las una uno del sus como cuando donde ley leyes servicio servicios area areas guia guias herramienta herramientas respuesta respuestas pregunta preguntas dominicana dominicano republica the and for with your service services law laws guide guides der die das und fur ein eine html htm php www index page pagina'.split(' '));
const words = (s) => [...new Set(fold(s).split(/[^a-z0-9]+/).filter((w) => (w.length > 2 || /^\d+$/.test(w)) && !STOP.has(w)))];

// The same word, one that begins like it, or one slip of the finger away
function near(a, b) {
  if (a === b) return 1;
  if (/\d/.test(a + b)) return 0;
  const s = Math.min(a.length, b.length);
  if ((s >= 4 && b.startsWith(a)) || (s >= 5 && a.startsWith(b))) return 0.8;
  if (s < 5 || Math.abs(a.length - b.length) > 1) return 0;
  let i = 0; while (i < s && a[i] === b[i]) i++;
  let j = 0; while (j < s - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  const la = a.length - i - j, lb = b.length - i - j;
  return la <= 1 && lb <= 1 ? 0.8 : la === 2 && lb === 2 && a[i] === b[i + 1] && a[i + 1] === b[i] ? 0.8 : 0;
}

const PAGES = [
  ['/contacto', { es: 'Contacto', en: 'Contact', de: 'Kontakt' }, 'contacto contact kontakt telefono phone direccion address email correo'],
  ['/servicios', { es: 'Servicios y precios', en: 'Services and prices', de: 'Leistungen und Preise' }, 'servicios services precios precio prices pricing price preise leistungen tarifas honorarios fees costos'],
  ['/consulta', { es: 'Agendar consulta', en: 'Book a consultation', de: 'Beratung vereinbaren' }, 'consulta consultas cita citas booking appointment consultation beratung agendar agenda'],
  ['/empezar', { es: 'Empezar mi caso', en: 'Start my case', de: 'Meinen Fall beginnen' }, 'empezar iniciar start beginnen'],
  ['/ingresar', { es: 'Ingresar', en: 'Sign in', de: 'Anmelden' }, 'ingresar login signin entrar acceso anmelden cuenta account'],
  ['/registro', { es: 'Crear una cuenta', en: 'Create an account', de: 'Konto erstellen' }, 'registro registrarse register signup registrieren'],
  ['/nosotros', { es: 'Sobre la firma', en: 'About the firm', de: 'Über die Kanzlei' }, 'nosotros about uber firma kanzlei quienes'],
  ['/privacidad', { es: 'Política de privacidad', en: 'Privacy policy', de: 'Datenschutzerklärung' }, 'privacidad privacy datenschutz politica policy'],
  ['/terminos', { es: 'Términos de servicio', en: 'Terms of service', de: 'Nutzungsbedingungen' }, 'terminos terms nutzungsbedingungen condiciones conditions agb'],
  ['/preguntas', { es: 'Preguntas frecuentes', en: 'Common questions', de: 'Häufige Fragen' }, 'faq faqs frecuentes fragen'],
  ['/glosario', { es: 'Glosario legal', en: 'Legal glossary', de: 'Rechtsglossar' }, 'glosario glossary glossar diccionario'],
  ['/leyes', { es: 'Biblioteca de leyes', en: 'Law library', de: 'Gesetzesbibliothek' }, 'leyes laws biblioteca library gesetze bibliothek legislacion'],
  ['/herramientas', { es: 'Herramientas y calculadoras', en: 'Tools and calculators', de: 'Werkzeuge und Rechner' }, 'herramientas calculadora calculadoras calculator tools rechner werkzeuge'],
];

const KIND = {
  service: { es: 'Servicio', en: 'Service', de: 'Leistung' }, area: { es: 'Área', en: 'Area', de: 'Rechtsgebiet' }, law: { es: 'Ley explicada', en: 'Law explained', de: 'Gesetz erklärt' },
  guide: { es: 'Guía', en: 'Guide', de: 'Ratgeber' }, tool: { es: 'Herramienta gratuita', en: 'Free tool', de: 'Kostenloses Werkzeug' }, answer: { es: 'Pregunta', en: 'Question', de: 'Frage' }, page: { es: 'Página', en: 'Page', de: 'Seite' },
};
const HOME = { servicios: 'service', areas: 'area', leyes: 'law', guias: 'guide', herramientas: 'tool', respuestas: 'answer' };

// Every public page by the words of its address and its name; made at the first 404
let index = null;
function pages() {
  if (index) return index;
  const names = (n) => [n.es, n.en, n.de].join(' ');
  const row = (kind, url, name, more = '') => ({ kind, url, name, w: words(`${url.split('/').pop()} ${names(name)} ${more}`), id: words(url.split('/').pop()) });
  index = [
    ...PAGES.map(([u, n, w]) => ({ kind: 'page', url: u, name: n, w: w.split(' '), id: w.split(' ') })),
    ...services.areas.map((a) => row('area', '/areas/' + a.id, a.name)),
    ...services.list.filter((s) => s.id !== 'otro' && s.area).map((s) => row('service', '/servicios/' + s.id, s.name)),
    ...tools.catalog.map((t) => row('tool', '/herramientas/' + t.id, t.name)),
    ...guides.map((g) => row('guide', '/guias/' + g.id, g.title)),
    ...leyes.laws.map((l) => row('law', '/leyes/' + l.id, l.short, l.number)),
    ...answers.list.map((a) => row('answer', '/respuestas/' + a.slug, a.q)),
  ];
  return index;
}

const PRIVATE = /^\/(portal|admin|cuenta|sala|documentos|restablecer|invitacion|empresa|bienvenida|ingresar\/|lang|push|app|css|js|img|fonts|video)(\/|$)/;

// Up to `max` pages that share most of their words with the address, the best first
function closest(path, max = 4) {
  let p = String(path || '').slice(0, 160);
  try { p = decodeURIComponent(p); } catch { /* a broken address: as it came */ }
  if (PRIVATE.test(p) || /(^|\/)\.|\.(php|aspx?|jsp|cgi|env|zip|sql|xml|json|txt|png|jpe?g|gif|svg|ico|css|js|map)$/i.test(p)) return [];
  const parts = p.split('/').filter(Boolean), from = parts.length > 1 ? HOME[parts[0]] : null;
  const q = words(from ? parts.slice(1).join(' ') : parts.join(' ')).slice(0, 10);
  if (!q.length) return [];
  const out = [];
  for (const x of pages()) {
    let hit = 0, own = 0;
    for (const w of q) {
      let best = 0; for (const y of x.w) { const n = near(w, y); if (n > best) best = n; if (best === 1) break; }
      hit += best;
      if (best) own += Math.max(0, ...x.id.map((y) => near(w, y)));
    }
    const share = hit / q.length;
    if (share < 0.5 || (x.kind === 'answer' && hit < 1.8)) continue;   // one common word does not make it that question
    out.push({ x, s: share + 0.35 * (own / Math.max(q.length, x.id.length || 1)) + (x.kind === from ? 0.25 : 0) + (x.kind === 'page' || x.kind === 'service' ? 0.05 : 0) });
  }
  out.sort((a, b) => b.s - a.s);
  const sure = out[0] && out[0].x.kind === 'page' && q.length < 3;   // "/contact-us", "/login": that page and no other
  return out.filter((r) => (sure ? r.x.kind === 'page' : r.s >= out[0].s - 0.45)).slice(0, max).map((r) => ({ url: r.x.url, name: r.x.name, kind: KIND[r.x.kind] }));
}

// For views/error.ejs. back: the page of this site the person was on (a form, a link); retry: the address itself, when
// opening it again repeats nothing. (req.path would lack /portal inside that router: the whole address is read.)
function help(req, code) {
  const read = req.method === 'GET' || req.method === 'HEAD', from = require('./security').backTo(req);
  const back = from && !(read && from.split('#')[0] === req.originalUrl) ? from : null;
  return { back, retry: read && (code >= 500 || code === 429) && /^\/(?![/\\])/.test(req.originalUrl) ? req.originalUrl : null, close: read && (code === 404 || code === 410) ? closest(req.originalUrl.split('?')[0]) : [] };
}

module.exports = { pages, closest, help };
