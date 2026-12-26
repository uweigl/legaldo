// A page of the site by its name instead of its address, for the lawyers' reports (Estadísticas, Chats con Leo).
// Names come from the catalog, the library, the guides and the tools; an address nobody named is shown as it is.
const { pages } = require('./lost');

const EXTRA = {
  '/': { es: 'Inicio', en: 'Home', de: 'Startseite' }, '/portal': { es: 'Oficina Digital', en: 'Digital Office', de: 'Digitales Büro' },
  '/respuestas': { es: 'Preguntas legales', en: 'Legal questions', de: 'Rechtsfragen' }, '/cifras': { es: 'Cifras oficiales', en: 'Official figures', de: 'Amtliche Zahlen' },
  '/guias': { es: 'Guías', en: 'Guides', de: 'Ratgeber' }, '/leyes/videos': { es: 'Leyes en video', en: 'Law videos', de: 'Gesetze im Video' },
  '/leyes/historia/camino': { es: 'Paseo en 3D por la historia', en: '3D walk through history', de: '3D-Spaziergang durch die Geschichte' },
  '/leyes/historia': { es: 'Historia de las leyes', en: 'History of the laws', de: 'Geschichte der Gesetze' }, '/plantillas': { es: 'Plantillas', en: 'Templates', de: 'Vorlagen' },
  '/abogados': { es: 'Abogados por lugar', en: 'Lawyers by place', de: 'Anwälte nach Ort' }, '/seguridad': { es: 'Seguridad', en: 'Security', de: 'Sicherheit' },
  '/verificar': { es: 'Verificar un documento', en: 'Verify a document', de: 'Dokument prüfen' }, '/buscar': { es: 'Buscador', en: 'Search', de: 'Suche' },
  '/empezar/varios': { es: 'Varios trámites a la vez', en: 'Several services at once', de: 'Mehrere Leistungen auf einmal' },
};
const KIND = {
  law: { es: 'Ley: ', en: 'Law: ', de: 'Gesetz: ' }, guide: { es: 'Guía: ', en: 'Guide: ', de: 'Ratgeber: ' }, area: { es: 'Área: ', en: 'Area: ', de: 'Rechtsgebiet: ' },
};
const PART = { video: { es: ' (video)', en: ' (video)', de: ' (Video)' }, texto: { es: ' (texto oficial)', en: ' (official text)', de: ' (amtlicher Text)' }, lista: { es: ' (lista de papeles)', en: ' (document list)', de: ' (Unterlagenliste)' } };

let map = null;
function nameOf(path, L) {
  if (!map) {
    map = new Map(pages().map((x) => [x.url, x]));
    for (const p of require('../config/places')) map.set('/abogados/' + p.slug, { name: p.h1 });
  }
  const page = String(path || '').split('?')[0];
  if (EXTRA[page]) return L(EXTRA[page]);
  const m = /^(\/(?:leyes|servicios)\/[^/]+)\/(video|texto|lista)$/.exec(page), x = map.get(m ? m[1] : page);
  if (!x) return page;
  return (KIND[x.kind] ? L(KIND[x.kind]) : '') + L(x.name) + (m ? L(PART[m[2]]) : '');
}

module.exports = { nameOf };
