// More to do at some pieces of the 3D walk, by era and piece number (config/law-walk.js):
// `pairs` = "then and now", two pictures of the same corner (public/img/camino/ahora/<pic>-1|2.webp, made by
// scripts/law-art3d/sc/era-par-<pic>-1|2.py) under one slider. What happened by the second picture is the law's own
// `history` line of `now` [law, year, which line of that year], never written here.
// `tries` = what the visitor does with their own hand (public/js/camino-vivo.js moves the piece) and what the law did
// then: only what the piece's `history` lines say.
const t = (es, en, de) => ({ es, en, de });
module.exports = {
  pairs: {
    'republica-1': { pic: 'constitucion', then: '1844', now: ['constitucion-dominicana', 2024], a: t('Un pliego escrito a mano, con pluma y tinta', 'A sheet written by hand, with pen and ink', 'Ein von Hand geschriebenes Blatt, mit Feder und Tinte'), b: t('La Constitución de hoy, en un libro y en una pantalla', 'Today’s Constitution, in a book and on a screen', 'Die heutige Verfassung, als Buch und auf einem Bildschirm') },
    'codigos-3': { pic: 'tierra', then: '1920', now: ['ley-108-05-registro-inmobiliario', 2005], a: t('Un plano de papel y una brújula', 'A paper map and a compass', 'Eine Karte aus Papier und ein Kompass'), b: t('El mismo terreno en una pantalla', 'The same plot on a screen', 'Dasselbe Grundstück auf einem Bildschirm') },
    'ciudad-trujillo-3': { pic: 'acta', then: '1944', now: ['ley-659-actos-del-estado-civil', 2023], a: t('Un libro grande donde todo se anotaba a mano', 'A big book where everything was written by hand', 'Ein großes Buch, in das alles von Hand eingetragen wurde'), b: t('Un acta en el teléfono', 'A certificate on the phone', 'Eine Urkunde auf dem Telefon') },
    'tierra-y-palabra-5': { pic: 'luz', then: '1970', now: ['ley-125-01-electricidad', 2007], a: t('Una lámpara de gas encendida', 'A burning oil lamp', 'Eine brennende Petroleumlampe'), b: t('Un bombillo encendido', 'A lit bulb', 'Eine leuchtende Glühbirne') },
    'trabajo-y-escuela-4': { pic: 'cedula', then: '1992', now: ['ley-8-92-cedula', 2026], a: t('Dos carnés de papel', 'Two paper cards', 'Zwei Ausweise aus Papier'), b: t('Una sola tarjeta con chip', 'One single card with a chip', 'Eine einzige Karte mit Chip') },
  },
  tries: {
    'codigos-5': { go: t('Gire la llave', 'Turn the key', 'Den Schlüssel drehen'), did: t('¡Clic! Desde 1928, un candado así va escrito en el título de la casa: la familia no pierde su techo.', 'Click! Since 1928, a padlock like this one is written into the title of the house: the family does not lose its roof.', 'Klick! Seit 1928 steht so ein Schloss im Titel des Hauses: Die Familie verliert ihr Dach nicht.') },
    'ciudad-trujillo-2': { go: t('Eche el voto en la caja', 'Drop the ballot in the box', 'Den Stimmzettel einwerfen'), did: t('El 16 de mayo de 1942 ellas votaron por primera vez, bajo una dictadura. Su voto de hoy sí decide.', 'On 16 May 1942 women voted for the first time, under a dictatorship. Your vote today does decide.', 'Am 16. Mai 1942 wählten die Frauen zum ersten Mal, unter einer Diktatur. Ihre Stimme heute entscheidet.') },
    'tierra-y-palabra-1': { go: t('Abra la compuerta', 'Open the gate', 'Die Schleuse öffnen'), did: t('Corre el agua. La Ley 5852, de 1962, ordena cómo se reparte la del río, el canal y el pozo.', 'The water runs. Law 5852, of 1962, orders how the water of the river, the canal and the well is shared.', 'Das Wasser fließt. Das Gesetz 5852 von 1962 regelt, wie Wasser aus Fluss, Kanal und Brunnen verteilt wird.') },
    'tierra-y-palabra-2': { go: t('Selle el título', 'Stamp the title', 'Den Titel stempeln'), did: t('Sellado. La Ley 5879, de 1962, creó el Instituto Agrario para repartir tierra del Estado a familias campesinas.', 'Stamped. Law 5879, of 1962, created the Agrarian Institute to share out State land among farming families.', 'Gestempelt. Das Gesetz 5879 von 1962 schuf das Agrarinstitut, um Staatsland an Bauernfamilien zu verteilen.') },
    'hoy-1': { go: t('Separe la basura', 'Sort the rubbish', 'Den Müll trennen'), did: t('Cada cosa en su zafacón. Hasta 2020 no había una ley propia para la basura.', 'Each thing in its bin. Until 2020 there was no law just for waste.', 'Alles in seine Tonne. Bis 2020 gab es kein eigenes Gesetz für den Müll.') },
  },
};
