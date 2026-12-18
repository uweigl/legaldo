// Varios trámites a la vez (/empezar/varios): moments in life that usually need several of the firm's services.
// Each lists services from the catalog only, at their published prices: no bundle price and no discount (a bundle
// price would be the owner's decision). The visitor ticks the ones they need (nothing is ticked for them) and one
// form opens a case for each. Keep `services` to ids that exist in config/services.js (the test checks it).
const b = (es, en, de) => ({ es, en, de });

module.exports = [
  { id: 'mudarme', icon: '🧳', name: b('Mudarme a la República Dominicana', 'Moving to the Dominican Republic', 'In die Dominikanische Republik ziehen'),
    hint: b('Para extranjeros que vienen a vivir al país.', 'For foreigners coming to live in the country.', 'Für Ausländer, die ins Land ziehen.'),
    services: ['residencia-temporal', 'cedula-extranjero', 'licencia-extranjera', 'cuenta-bancaria'] },
  { id: 'propiedad', icon: '🏠', name: b('Comprar una propiedad', 'Buying a property', 'Eine Immobilie kaufen'),
    hint: b('La compra, el terreno y, si usted está fuera, quien firme por usted.', 'The purchase, the land and, if you are abroad, someone to sign for you.', 'Der Kauf, das Grundstück und, wenn Sie im Ausland sind, jemand, der für Sie unterschreibt.'),
    services: ['compraventa', 'deslinde', 'poder'] },
  { id: 'empresa', icon: '🏢', name: b('Abrir mi empresa', 'Starting my company', 'Mein Unternehmen gründen'),
    hint: b('La sociedad, su marca y sus primeros empleados.', 'The company, its brand and its first employees.', 'Die Gesellschaft, ihre Marke und die ersten Angestellten.'),
    services: ['srl', 'busqueda-marca', 'marca', 'empleador'] },
  { id: 'herencia', icon: '🕊️', name: b('Un familiar falleció', 'A family member died', 'Ein Familienmitglied ist verstorben'),
    hint: b('Quiénes heredan, cómo se reparte y, si algún heredero está fuera, su poder.', 'Who inherits, how it is shared and, if an heir is abroad, their power of attorney.', 'Wer erbt, wie aufgeteilt wird und, wenn ein Erbe im Ausland ist, seine Vollmacht.'),
    services: ['sucesion', 'particion-amigable', 'poder'] },
];
