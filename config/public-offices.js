// The public offices a person needs from each place of /abogados: registry of land titles, civil registry and
// courts in the country; the JCE's service office abroad. None of them is an office of Juris, and the pages say so.
//
// Every address was read on the official list named in SOURCES, on CHECKED. Read the list again before changing one,
// and move CHECKED. A fact that no list or law gives is left out (Puerto Plata's court of appeal, consular districts).
const b = (es, en, de) => ({ es, en, de });

const CHECKED = '2026-12-23';
const SOURCES = {
  ri: { url: 'https://ri.gob.do/wp-content/uploads/2025/06/07.Dirección-de-las-localidades-RI.pdf', name: b('Registro Inmobiliario: direcciones por localidad (junio de 2025)', 'Registro Inmobiliario: addresses by town (June 2025)', 'Registro Inmobiliario: Adressen nach Orten (Juni 2025)') },
  jce: { url: 'https://jce.gob.do/oficialias-del-estado-civil', name: b('JCE: oficialías del estado civil', 'JCE: civil registry offices', 'JCE: Standesämter') },
  centros: { url: 'https://jce.gob.do/servicios/oficinas', name: b('JCE: centros de expedición de actas y cédulas', 'JCE: centres issuing certificates and ID cards', 'JCE: Ausgabestellen für Urkunden und Ausweise') },
  exterior: { url: 'https://jce.gob.do/servicos-exterior', name: b('JCE: oficinas de servicios en el exterior', 'JCE: service offices abroad', 'JCE: Servicestellen im Ausland') },
  tasas: { url: 'https://jce.gob.do/Portals/0/TasasServiciosOSE2025.pdf', name: b('JCE: tasas de las oficinas en el exterior (2025)', 'JCE: fees of the offices abroad (2025)', 'JCE: Gebühren der Auslandsstellen (2025)') },
  mirex: { url: 'https://mirex.gob.do/pdf/carta-de-servicios-mirex-2026.pdf', name: b('MIREX: Carta de Servicios 2026', 'MIREX: Service Charter 2026', 'MIREX: Leistungsübersicht 2026') },
  // Resolution asking for the El Seibo court to open: until then San Pedro de Macorís hears the five eastern districts.
  corteEste: { url: 'https://memoriahistorica.senadord.gob.do/bitstreams/6e28bb0b-0f59-4b5c-b8a1-e85d958dc821/download', name: b('Senado: resolución sobre la Corte de Apelación de El Seibo', 'Senate: resolution on the El Seibo Court of Appeal', 'Senat: Entschließung zum Berufungsgericht von El Seibo') },
  // Report that quotes article 32 of Ley 821 (as changed by Ley 107 of 1983): the seat and districts of each court of appeal.
  cortes: { url: 'https://memoriahistorica.senadord.gob.do/bitstreams/4fd8a4d2-c214-47b5-b14a-a599a99963bf/download', name: b('Senado: informe sobre el artículo 32 de la Ley 821', 'Senate: report on article 32 of Law 821', 'Senat: Bericht zu Artikel 32 des Gesetzes 821') },
  ley42707: { url: 'https://www.consultoria.gov.do/api/document/3347883', name: b('Ley 427-07', 'Law 427-07', 'Gesetz 427-07') },
  ley2224: { url: 'https://presidencia.gob.do/sites/default/files/laws/2024-07/Ley%2022-24.pdf', name: b('Ley 22-24', 'Law 22-24', 'Gesetz 22-24') },
  // Resolution of the Senate that quotes article 12 of the Reglamento General de Registros de Títulos.
  romana: { url: 'https://memoriahistorica.senadord.gob.do/bitstreams/36a86f47-24e9-4407-8553-9fd65ab5074a/download', name: b('Senado: resolución sobre el Registro de Títulos de La Romana', 'Senate: resolution on the La Romana title registry', 'Senat: Entschließung zum Grundbuchamt La Romana') },
};

const LAND = b('Títulos de propiedad (Registro Inmobiliario)', 'Property titles (Registro Inmobiliario)', 'Grundeigentum (Registro Inmobiliario)');
const CIVIL = b('Actas de nacimiento, matrimonio y defunción (JCE)', 'Birth, marriage and death records (JCE)', 'Geburts-, Heirats- und Sterbeurkunden (JCE)');
const COURT = b('Tribunales', 'Courts', 'Gerichte');
const at = (label, address) => ({ label, address });
const same = (s) => b(s, s, s);
const circ = (n, town) => b(`${town}, ${n}.ª circunscripción`, `${town}, district ${n}`, `${town}, Bezirk ${n}`);

const EAST = b(
  'La Corte de Apelación de San Pedro de Macorís ve las apelaciones de cinco distritos judiciales del este: San Pedro de Macorís, La Romana, La Altagracia, El Seibo y Hato Mayor.',
  'The San Pedro de Macorís Court of Appeal hears appeals from five judicial districts in the east: San Pedro de Macorís, La Romana, La Altagracia, El Seibo and Hato Mayor.',
  'Das Berufungsgericht von San Pedro de Macorís ist für fünf Gerichtsbezirke im Osten zuständig: San Pedro de Macorís, La Romana, La Altagracia, El Seibo und Hato Mayor.',
);
const SFM = b(
  'La Corte de Apelación de San Francisco de Macorís ve, entre otras, las apelaciones de los distritos judiciales de Duarte, María Trinidad Sánchez y Samaná.',
  'The San Francisco de Macorís Court of Appeal hears, among others, appeals from the judicial districts of Duarte, María Trinidad Sánchez and Samaná.',
  'Das Berufungsgericht von San Francisco de Macorís ist unter anderem für die Gerichtsbezirke Duarte, María Trinidad Sánchez und Samaná zuständig.',
);

const RI = {
  higuey: at(same('Higüey'), 'Av. Altagracia, sector Brisas del Llano'),
  puntaCana: at(same('Punta Cana'), 'Boulevard Turístico 1ro de Noviembre, Plaza Las Arenas, suite 1H'),
  sanPedro: at(same('San Pedro de Macorís'), 'Calle Bernardino Castillo esq. Carlos Ordóñez, Palacio de Justicia'),
};

// In the country, by the slug of config/places.js: blocks of { title, offices, note }.
const HERE = {
  'santo-domingo': { sources: ['ri', 'jce', 'centros', 'ley2224', 'mirex'], blocks: [
    { title: LAND, offices: [at(b('Distrito Nacional y sede central', 'Distrito Nacional and head office', 'Distrito Nacional und Hauptsitz'), 'Av. Independencia esq. Comandante Jiménez Moya, Centro de los Héroes'), at(same('Santo Domingo Este'), 'Carretera Mella esq. San Vicente de Paúl, Plaza de la Tierra, local 71-A, Megacentro')] },
    { title: CIVIL, offices: [at(circ(1, 'Santo Domingo'), 'Calle Danae esq. Santiago'), at(circ(2, 'Santo Domingo'), 'Av. 27 de Febrero esq. Dr. Delgado'), at(circ(12, 'Santo Domingo Este'), 'Av. San Vicente de Paúl 321, Los Mina')],
      note: b('Son 17 oficialías entre la capital y la provincia; el acta original está en la que hizo el registro. La JCE también tiene centros de expedición en plazas como Galería 360 y Megacentro, abiertos fines de semana.', 'There are 17 civil registry offices across the capital and the province; the original record is at the one that registered it. The JCE also has issuing centres in malls such as Galería 360 and Megacentro, open at weekends.', 'In der Hauptstadt und der Provinz gibt es 17 Standesämter; das Original liegt bei dem Amt, das die Eintragung vorgenommen hat. Die JCE hat außerdem Ausgabestellen in Einkaufszentren wie Galería 360 und Megacentro, auch am Wochenende geöffnet.') },
    { title: COURT, note: b('El Distrito Nacional y la provincia Santo Domingo tienen tribunales distintos. Desde la Ley 22-24, Santo Domingo Este, Norte y Oeste son cada uno su propio distrito judicial: antes de demandar hay que ver en qué municipio vive la otra parte.', 'The Distrito Nacional and Santo Domingo province have separate courts. Since Law 22-24, Santo Domingo Este, Norte and Oeste are each a judicial district of their own: before suing, check which municipality the other party lives in.', 'Der Distrito Nacional und die Provinz Santo Domingo haben getrennte Gerichte. Seit dem Gesetz 22-24 sind Santo Domingo Este, Norte und Oeste jeweils ein eigener Gerichtsbezirk: Vor einer Klage ist zu prüfen, in welcher Gemeinde die Gegenseite wohnt.') },
    { title: b('Apostilla de documentos (MIREX)', 'Apostille of documents (MIREX)', 'Apostille für Dokumente (MIREX)'), offices: [at(b('Cancillería', 'Ministry of Foreign Affairs', 'Außenministerium'), 'Av. Independencia 752, Estancia San Gerónimo')], note: b('La solicitud se hace en línea, así que no hace falta estar en la capital.', 'The application is made online, so you do not need to be in the capital.', 'Der Antrag wird online gestellt, Sie müssen also nicht in der Hauptstadt sein.') },
  ] },
  santiago: { sources: ['ri', 'jce', 'centros', 'ley42707'], blocks: [
    { title: LAND, offices: [at(same('Santiago'), 'Calle Lic. Ramón García 77, casi esq. Av. 27 de Febrero, Ensanche Román I, frente al Palacio de Justicia')] },
    { title: CIVIL, offices: [at(circ(1, 'Santiago'), 'Av. Las Carreras esq. Antonio Guzmán Fernández'), at(circ(2, 'Santiago'), 'Av. Restauración esq. Cuba'), at(b('Centro de expedición', 'Issuing centre', 'Ausgabestelle'), 'Calle Restauración 56')], note: b('Santiago tiene seis oficialías. El centro de la calle Restauración publica horario de lunes a domingo.', 'Santiago has six civil registry offices. The centre on Calle Restauración lists opening hours from Monday to Sunday.', 'Santiago hat sechs Standesämter. Die Ausgabestelle in der Calle Restauración nennt Öffnungszeiten von Montag bis Sonntag.') },
    { title: COURT, note: b('Santiago tiene su propia Corte de Apelación, con su Cámara Penal: una apelación de un caso de Santiago no se lleva a la capital.', 'Santiago has its own Court of Appeal, including a criminal chamber: an appeal in a Santiago case does not go to the capital.', 'Santiago hat ein eigenes Berufungsgericht mit Strafkammer: Eine Berufung in einem Fall aus Santiago geht nicht in die Hauptstadt.') },
  ] },
  'punta-cana': { sources: ['ri', 'jce', 'corteEste'], blocks: [
    { title: LAND, offices: [RI.puntaCana, RI.higuey], note: b('Punta Cana y Bávaro pertenecen a la provincia La Altagracia, y el Registro Inmobiliario tiene local en la zona y en Higüey.', 'Punta Cana and Bávaro belong to La Altagracia province, and the Registro Inmobiliario has premises both in the area and in Higüey.', 'Punta Cana und Bávaro gehören zur Provinz La Altagracia; das Registro Inmobiliario hat Stellen vor Ort und in Higüey.') },
    { title: CIVIL, offices: [at(same('Verón'), 'Av. Barceló, frente al Palacio Municipal, distrito municipal Verón-Punta Cana')] },
    { title: COURT, note: b('Un pleito sobre un inmueble o un contrato de la zona corresponde al distrito judicial de La Altagracia. Sus apelaciones van a San Pedro de Macorís, no a Santo Domingo.', 'A dispute over a property or a contract in the area belongs to the judicial district of La Altagracia. Its appeals go to San Pedro de Macorís, not to Santo Domingo.', 'Ein Streit über eine Immobilie oder einen Vertrag in der Gegend gehört zum Gerichtsbezirk La Altagracia. Berufungen gehen nach San Pedro de Macorís, nicht nach Santo Domingo.') },
  ] },
  'la-romana': { sources: ['ri', 'romana', 'jce', 'corteEste'], blocks: [
    { title: LAND, offices: [RI.sanPedro], note: b('La lista del Registro Inmobiliario no tiene oficina en La Romana. El reglamento puso los inmuebles de la provincia a cargo del Registro de Títulos de San Pedro de Macorís; confirme allí antes de ir.', 'The Registro Inmobiliario list shows no office in La Romana. The regulations put the province’s real estate under the San Pedro de Macorís title registry; confirm there before you go.', 'Die Liste des Registro Inmobiliario nennt kein Amt in La Romana. Die Verordnung wies die Immobilien der Provinz dem Grundbuchamt von San Pedro de Macorís zu; fragen Sie dort nach, bevor Sie hinfahren.') },
    { title: CIVIL, offices: [at(circ(1, 'La Romana'), 'Av. Santa Rosa esq. Duarte'), at(circ(2, 'La Romana'), 'Av. Santa Rosa 61'), at(same('Guaymate'), 'Calle Tte. Amado García 62')] },
    { title: COURT, note: EAST },
  ] },
  'puerto-plata': { sources: ['ri', 'jce'], blocks: [
    { title: LAND, offices: [at(same('Puerto Plata'), 'Av. Hermanas Mirabal esq. Av. Luis Ginebra, detrás del Palacio de Justicia')], note: b('Es el local del Registro Inmobiliario para la provincia, también para lo que se compra en Sosúa y Cabarete.', 'This is the Registro Inmobiliario’s office for the province, including purchases in Sosúa and Cabarete.', 'Das ist die Stelle des Registro Inmobiliario für die Provinz, auch für Käufe in Sosúa und Cabarete.') },
    { title: CIVIL, offices: [at(circ(1, 'Puerto Plata'), 'Calle San Felipe esq. Prof. Juan Bosch'), at(circ(2, 'Puerto Plata'), 'Calle Beller 88 esq. José Ramón López'), at(same('Sosúa'), 'Calle del Ayuntamiento, Batey de Sosúa')], note: b('Cabarete no aparece con oficialía propia en la lista de la JCE; pertenece al municipio de Sosúa.', 'Cabarete has no civil registry office of its own on the JCE list; it belongs to the municipality of Sosúa.', 'Cabarete hat laut JCE-Liste kein eigenes Standesamt; der Ort gehört zur Gemeinde Sosúa.') },
  ] },
  'san-pedro-de-macoris': { sources: ['ri', 'jce', 'corteEste'], blocks: [
    { title: LAND, offices: [RI.sanPedro] },
    { title: CIVIL, offices: [at(b('San Pedro de Macorís, 1.ª y 2.ª circunscripción', 'San Pedro de Macorís, districts 1 and 2', 'San Pedro de Macorís, Bezirke 1 und 2'), 'Carretera Mella esq. Francisco Caamaño, edificio de Oficinas Públicas, 3.ª planta'), at(same('San José de Los Llanos'), 'Calle Hermanas Mirabal 6'), at(same('Ramón Santana'), 'Calle Sánchez 14')] },
    { title: COURT, note: EAST },
  ] },
  'san-francisco-de-macoris': { sources: ['ri', 'jce', 'cortes'], blocks: [
    { title: LAND, offices: [at(b('Registro de Títulos y Mensuras', 'Title registry and surveys', 'Grundbuchamt und Vermessung'), 'Av. 27 de Febrero esq. Calle Colón, Palacio de Justicia'), at(b('Tribunales de Tierras', 'Land courts', 'Bodengerichte'), 'Calle Ing. Guzmán Abreu esq. Calle Colón')], note: b('Son dos locales distintos: una solicitud de deslinde o un traspaso se deposita en el primero; un pleito sobre un terreno se ve en el segundo.', 'These are two different premises: a survey request or a transfer is filed at the first; a dispute over land is heard at the second.', 'Das sind zwei verschiedene Standorte: Vermessungsantrag oder Umschreibung werden beim ersten eingereicht; ein Streit um Land wird beim zweiten verhandelt.') },
    { title: CIVIL, offices: [at(circ(1, 'San Francisco de Macorís'), 'Calle El Carmen 17'), at(circ(2, 'San Francisco de Macorís'), 'Calle El Carmen casi esq. Salcedo')], note: b('Castillo, Hostos, Pimentel, Villa Riva y Arenoso tienen su propia oficialía. Para una sucesión, las actas de los abuelos están donde se declararon.', 'Castillo, Hostos, Pimentel, Villa Riva and Arenoso each have their own office. For an estate, the grandparents’ records are where they were registered.', 'Castillo, Hostos, Pimentel, Villa Riva und Arenoso haben je ein eigenes Standesamt. Bei einem Nachlass liegen die Urkunden der Großeltern dort, wo sie eingetragen wurden.') },
    { title: COURT, note: SFM },
  ] },
  'la-vega': { sources: ['ri', 'jce', 'cortes'], blocks: [
    { title: LAND, offices: [at(same('La Vega'), 'Calle García Godoy esq. Mons. Panal, Palacio de Justicia')], note: b('La lista no tiene local en Jarabacoa ni en Constanza.', 'The list shows no premises in Jarabacoa or Constanza.', 'Die Liste nennt keine Stelle in Jarabacoa oder Constanza.') },
    { title: CIVIL, offices: [at(circ(1, 'La Vega'), 'Calle García Godoy, Palacio de Justicia'), at(circ(2, 'La Vega'), 'Calle Colón 15'), at(same('Jarabacoa'), 'Calle Independencia, edificio de Obras Públicas'), at(same('Constanza'), 'Calle Salomé Ureña 64')] },
    { title: COURT, note: b('La Vega es sede de una Corte de Apelación, que ve las apelaciones del distrito judicial de La Vega y del de Sánchez Ramírez (Cotuí).', 'La Vega is the seat of a Court of Appeal, which hears appeals from the judicial districts of La Vega and Sánchez Ramírez (Cotuí).', 'La Vega ist Sitz eines Berufungsgerichts, das für die Gerichtsbezirke La Vega und Sánchez Ramírez (Cotuí) zuständig ist.') },
  ] },
  higuey: { sources: ['ri', 'jce', 'centros', 'corteEste'], blocks: [
    { title: LAND, offices: [RI.higuey, RI.puntaCana] },
    { title: CIVIL, offices: [at(same('Higüey'), 'Calle Beller esq. Agustín Guerrero'), at(same('San Rafael del Yuma'), 'Av. Libertad 35'), at(b('Centro de expedición', 'Issuing centre', 'Ausgabestelle'), 'Av. José Audilio Santana, Multiplaza La Sirena, Higüey')], note: b('El centro de Multiplaza abre también de noche y fines de semana, útil si trabaja por turnos; la JCE indica que requiere cita.', 'The Multiplaza centre also opens in the evening and at weekends, handy if you work shifts; the JCE says an appointment is required.', 'Die Stelle in der Multiplaza öffnet auch abends und am Wochenende, praktisch bei Schichtarbeit; laut JCE ist ein Termin nötig.') },
    { title: COURT, note: EAST },
  ] },
  'las-terrenas-samana': { sources: ['ri', 'jce', 'cortes'], blocks: [
    { title: LAND, offices: [at(same('Samaná'), 'Calle María Trinidad Sánchez 17, Palacio de Justicia')], note: b('La lista no tiene local en Las Terrenas: los papeles de un inmueble de allí se mueven en la ciudad de Samaná.', 'The list shows no premises in Las Terrenas: paperwork for a property there is handled in the town of Samaná.', 'Die Liste nennt keine Stelle in Las Terrenas: Die Papiere für eine Immobilie dort laufen über die Stadt Samaná.') },
    { title: CIVIL, offices: [at(same('Las Terrenas'), 'Calle Juan Pablo Duarte 221'), at(same('Samaná'), 'Calle María Trinidad Sánchez 17'), at(same('Sánchez'), 'Calle Libertad 16, Palacio Municipal')] },
    { title: COURT, note: SFM },
  ] },
};

// The JCE's offices abroad. `where` says what the JCE's list says about the building: consulate, embassy or neither.
const CONS = b('en el Consulado General dominicano', 'inside the Dominican Consulate General', 'im dominikanischen Generalkonsulat');
const EMB = b('en la Embajada dominicana', 'inside the Dominican Embassy', 'in der dominikanischen Botschaft');
const jce = (id, name, address, where) => ({ id, label: name, address, where: where || null });
const JCE = [
  jce('nueva-york', b('Manhattan, Nueva York', 'Manhattan, New York', 'Manhattan, New York'), '1501 Broadway, Suite 410, New York, NY 10036', CONS),
  jce('bronx', b('El Bronx, Nueva York', 'The Bronx, New York', 'Bronx, New York'), '305 E. Fordham Road, 2nd floor, Bronx, NY 10458'),
  jce('long-island', b('Long Island, Nueva York', 'Long Island, New York', 'Long Island, New York'), '60 Guy Lombardo Ave, Freeport, NY 11520', CONS),
  jce('nueva-jersey', b('Paterson, Nueva Jersey', 'Paterson, New Jersey', 'Paterson, New Jersey'), '140 Market Street, 1st floor, Paterson, NJ 07505'),
  jce('boston', same('Boston, Massachusetts'), '891 Centre St., Jamaica Plain, MA 02130', b('en el Consulado dominicano', 'inside the Dominican Consulate', 'im dominikanischen Konsulat')),
  jce('filadelfia', b('Filadelfia, Pensilvania', 'Philadelphia, Pennsylvania', 'Philadelphia, Pennsylvania'), '1500 John F. Kennedy Blvd., 2nd floor, Philadelphia, PA 19102', CONS),
  jce('miami', same('Miami, Florida'), '1038 Brickell Ave., Miami, FL 33131', CONS),
  jce('san-juan', same('San Juan, Puerto Rico'), 'Edif. Cobián’s Plaza, Ave. Ponce de León 1607, Suite 101, San Juan, PR 00909', CONS),
  jce('washington', same('Washington, D. C.'), '1715 22nd Street NW, Washington, DC 20008', EMB),
  jce('chicago', same('Chicago, Illinois'), '8770 West Bryn Mawr Ave., Suite 1300, Chicago, IL 60631', CONS),
  jce('houston', same('Houston, Texas'), '6117 Richmond Ave., Suite 100, Houston, TX 77057', CONS),
  jce('los-angeles', b('Los Ángeles, California', 'Los Angeles, California', 'Los Angeles, Kalifornien'), '500 North Brand Blvd., Suite 960, Glendale, CA 91203', CONS),
  jce('toronto', same('Toronto'), '121 Richmond St. W, #301, Toronto, ON M5H 2K1', CONS),
  jce('montreal', same('Montreal'), '1470 Rue Peel, Suite 366, Montreal, QC H3A 1T1', CONS),
  jce('ottawa', same('Ottawa'), '130 Albert Street, Suite 1605, Ottawa, ON K1P 5G4', EMB),
  jce('madrid', same('Madrid'), 'Avenida de Brasil 6, 28020 Madrid'),
  jce('barcelona', same('Barcelona'), 'Calle París 211, 2.º piso, 08008 Barcelona'),
  jce('valencia', same('Valencia'), 'Calle San Vicente Mártir 100, 2.º, pta. 2, 46007 Valencia', CONS),
  jce('sevilla', b('Sevilla', 'Seville', 'Sevilla'), 'Av. República Argentina 8, 2.º A, 41011 Sevilla', CONS),
  jce('milan', b('Milán, Italia', 'Milan, Italy', 'Mailand, Italien'), 'Viale Tunisia 24, 1º piano, 20124 Milano'),
  jce('genova', b('Génova, Italia', 'Genoa, Italy', 'Genua, Italien'), 'Via Antonio Cecchi 2, 16129 Genova', CONS),
  jce('zurich', b('Zúrich, Suiza', 'Zurich, Switzerland', 'Zürich, Schweiz'), 'Löwenstrasse 43, 8001 Zürich', b('en el Consulado dominicano', 'inside the Dominican Consulate', 'im dominikanischen Konsulat')),
  jce('la-haya', b('La Haya, Países Bajos', 'The Hague, Netherlands', 'Den Haag, Niederlande'), 'Lange Voorhout 86, 2514 EJ Den Haag'),
  jce('panama', b('Panamá', 'Panama City', 'Panama-Stadt'), 'Plaza Galería Balboa, piso 3, local 55, Calle Aquilino de la Guardia con Av. Balboa'),
  jce('curazao', b('Willemstad, Curazao', 'Willemstad, Curaçao', 'Willemstad, Curaçao'), 'Kaya Wilson A. Papa Godett 45, Pietermaai', CONS),
  jce('san-martin', b('Philipsburg, San Martín', 'Philipsburg, Sint Maarten', 'Philipsburg, Sint Maarten'), 'Emmaplein, Building 4, Suite F', CONS),
  jce('aruba', b('Oranjestad, Aruba', 'Oranjestad, Aruba', 'Oranjestad, Aruba'), 'Kruisweg 9 & 11', b('en el Consulado dominicano', 'inside the Dominican Consulate', 'im dominikanischen Konsulat')),
  jce('mexico', b('Ciudad de México', 'Mexico City', 'Mexiko-Stadt'), 'Av. Horacio 124, piso 6, despacho 603, Polanco, 11560'),
  jce('chile', b('Santiago de Chile', 'Santiago, Chile', 'Santiago de Chile'), 'Calle Candelaria Goyeneche 4153, Vitacura'),
];
const jceById = Object.fromEntries(JCE.map((o) => [o.id, o]));

// Abroad: the offices for each place page, and what the person should know about them there.
const ABROAD = {
  'nueva-york': { cur: 'US$', offices: ['nueva-york', 'bronx', 'long-island'], note: b('Son tres puntos en el estado. Desde el Alto Manhattan o El Bronx puede quedarle mejor el de Fordham Road que el de Times Square; confirme antes qué servicios da cada uno.', 'There are three locations in the state. From Upper Manhattan or the Bronx, the Fordham Road one may suit you better than Times Square; confirm first which services each one offers.', 'Im Bundesstaat gibt es drei Stellen. Von Upper Manhattan oder der Bronx aus liegt die in der Fordham Road vielleicht günstiger als die am Times Square; fragen Sie vorher, welche Leistungen jede anbietet.') },
  'nueva-jersey': { cur: 'US$', offices: ['nueva-jersey'], note: b('Nueva Jersey tiene su propia oficina de la JCE en Paterson: para un acta o una transcripción no tiene que cruzar a Manhattan.', 'New Jersey has its own JCE office in Paterson: for a certificate or a transcription you do not have to cross into Manhattan.', 'New Jersey hat eine eigene JCE-Stelle in Paterson: Für eine Urkunde oder Eintragung müssen Sie nicht nach Manhattan.') },
  'boston-massachusetts': { cur: 'US$', offices: ['boston'], note: b('Está en Jamaica Plain, dentro del Consulado. Si vive en Lawrence u otra ciudad, llame antes: la JCE cambia sus puntos de atención y sus horarios.', 'It is in Jamaica Plain, inside the Consulate. If you live in Lawrence or another city, call first: the JCE changes its service points and hours.', 'Sie liegt in Jamaica Plain, im Konsulat. Wenn Sie in Lawrence oder einer anderen Stadt leben, rufen Sie vorher an: Die JCE ändert ihre Anlaufstellen und Öffnungszeiten.') },
  'miami-florida': { cur: 'US$', offices: ['miami'], note: b('Sirve para los papeles de la persona. Los de una empresa dominicana no pasan por ella: el registro mercantil lo lleva la Cámara de Comercio y Producción del domicilio de la empresa en el país.', 'It deals with personal records. Those of a Dominican company do not go through it: the commercial registry is kept by the Chamber of Commerce and Production where the company has its Dominican address.', 'Sie ist für persönliche Urkunden zuständig. Die Papiere einer dominikanischen Gesellschaft laufen nicht über sie: Das Handelsregister führt die Cámara de Comercio y Producción am dominikanischen Sitz der Gesellschaft.') },
  pensilvania: { cur: 'US$', offices: ['filadelfia'], note: b('Allí se puede transcribir un divorcio dictado fuera del país para que conste en el registro civil dominicano.', 'A divorce granted outside the country can be transcribed there so that it appears in the Dominican civil registry.', 'Dort kann eine im Ausland ausgesprochene Scheidung übertragen werden, damit sie im dominikanischen Personenstandsregister steht.') },
  'puerto-rico': { cur: 'US$', offices: ['san-juan'], note: b('Un matrimonio celebrado en Puerto Rico se puede transcribir allí mismo, sin viajar a Santo Domingo.', 'A marriage celebrated in Puerto Rico can be transcribed right there, without travelling to Santo Domingo.', 'Eine in Puerto Rico geschlossene Ehe kann direkt dort übertragen werden, ohne Reise nach Santo Domingo.') },
  madrid: { cur: '€', offices: ['madrid'], more: ['valencia', 'sevilla'], note: b('La oficina de la JCE está en la avenida de Brasil. En ella se piden las actas; la apostilla para usarlas ante la administración española la pone la Cancillería en Santo Domingo, y se solicita en línea.', 'The JCE office is on Avenida de Brasil. Certificates are requested there; the apostille for using them with the Spanish authorities is added by the Foreign Ministry in Santo Domingo and is applied for online.', 'Die JCE-Stelle liegt in der Avenida de Brasil. Dort beantragen Sie die Urkunden; die Apostille für spanische Behörden erteilt das Außenministerium in Santo Domingo, der Antrag läuft online.') },
  barcelona: { cur: '€', offices: ['barcelona'], more: ['valencia'], note: b('Lleva actas y cédulas. Un título universitario dominicano no pasa por ella: se legaliza en la República Dominicana y la apostilla la pone la Cancillería.', 'It handles certificates and ID cards. A Dominican university degree does not go through it: it is legalized in the Dominican Republic and the Foreign Ministry adds the apostille.', 'Sie bearbeitet Urkunden und Ausweise. Ein dominikanischer Hochschulabschluss läuft nicht über sie: Er wird in der Dominikanischen Republik legalisiert, und das Außenministerium erteilt die Apostille.') },
  italia: { cur: '€', offices: ['milan', 'genova'], note: b('Las dos están en el norte. Allí se puede transcribir un matrimonio celebrado en Italia; pregunte antes cómo debe ir la traducción al español.', 'Both are in the north. A marriage celebrated in Italy can be transcribed there; ask first how the Spanish translation has to be done.', 'Beide liegen im Norden. Eine in Italien geschlossene Ehe kann dort übertragen werden; fragen Sie vorher, wie die Übersetzung ins Spanische aussehen muss.') },
  suiza: { cur: 'CHF', offices: ['zurich'], note: b('Es la única oficina de la JCE en Suiza que aparece en su lista. Si otra persona tiene que firmar en Alemania o Austria, su poder sigue otra vía: vea la herramienta de abajo.', 'It is the only JCE office in Switzerland on its list. If someone else has to sign in Germany or Austria, their power of attorney follows a different route: see the tool below.', 'Es ist die einzige JCE-Stelle in der Schweiz auf der Liste. Muss jemand anderes in Deutschland oder Österreich unterschreiben, gilt für dessen Vollmacht ein anderer Weg: siehe das Tool unten.') },
  canada: { cur: null, offices: ['toronto', 'montreal', 'ottawa'], note: b('Canadá es parte del Convenio de La Haya desde el 11 de enero de 2024: un poder firmado ante un notario canadiense ya va con apostilla y no necesita la legalización del consulado dominicano.', 'Canada has been party to the Hague Convention since 11 January 2024: a power of attorney signed before a Canadian notary now takes an apostille and does not need legalization by the Dominican consulate.', 'Kanada gehört dem Haager Übereinkommen seit dem 11. Januar 2024 an: Eine vor einem kanadischen Notar unterschriebene Vollmacht bekommt nun eine Apostille und braucht keine Legalisation durch das dominikanische Konsulat.') },
  exterior: { cur: null, offices: [], more: ['washington', 'chicago', 'houston', 'los-angeles', 'valencia', 'sevilla', 'la-haya', 'panama', 'curazao', 'san-martin', 'aruba', 'mexico', 'chile'], note: b('Estas son las ciudades que no tienen página propia aquí. Donde no hay oficina, la JCE nombra consulados y embajadas que reciben los trámites, entre ellos Fráncfort, Hamburgo, Londres, París, Viena y Bruselas.', 'These are the cities with no page of their own here. Where there is no office, the JCE names consulates and embassies that take applications, among them Frankfurt, Hamburg, London, Paris, Vienna and Brussels.', 'Das sind die Städte ohne eigene Seite hier. Wo es keine Stelle gibt, nennt die JCE Konsulate und Botschaften, die Anträge annehmen, darunter Frankfurt, Hamburg, London, Paris, Wien und Brüssel.') },
};

// JCE fees abroad (2025 table, "TASAS EN USD/EUR/CHF": the same number in each currency).
const FEES = [
  [b('Un acta dominicana', 'A Dominican certificate', 'Eine dominikanische Urkunde'), 25],
  [b('Transcribir un nacimiento, matrimonio o defunción de fuera', 'Transcribing a birth, marriage or death from abroad', 'Übertragung einer Geburt, Ehe oder eines Sterbefalls aus dem Ausland'), 30],
  [b('Transcribir un divorcio de fuera', 'Transcribing a divorce from abroad', 'Übertragung einer Scheidung aus dem Ausland'), 35],
];
const feeText = (n, cur) => (cur === 'US$' ? `US$${n}` : cur === '€' ? `${n} €` : cur === 'CHF' ? `CHF ${n}` : `US$${n}`);

// Country of /herramientas/desde-el-exterior → our page for people there.
const PLACE_OF = { us: ['nueva-york', 'nueva-jersey', 'boston-massachusetts', 'pensilvania', 'miami-florida'], pr: ['puerto-rico'], es: ['madrid', 'barcelona'], it: ['italia'], ch: ['suiza'], ca: ['canada'] };
const countryOf = Object.fromEntries(Object.entries(PLACE_OF).flatMap(([c, slugs]) => slugs.map((s) => [s, c])));

function officesFor(slug) {
  if (HERE[slug]) return { blocks: HERE[slug].blocks, sources: HERE[slug].sources.map((id) => SOURCES[id]), checked: CHECKED };
  const a = ABROAD[slug];
  if (!a) return null;
  return {
    abroad: true, note: a.note, checked: CHECKED, country: countryOf[slug] || null,
    offices: a.offices.map((id) => jceById[id]), more: (a.more || []).map((id) => jceById[id]),
    fees: FEES.map(([name, n]) => ({ name, amount: feeText(n, a.cur) })),
    sources: ['exterior', 'tasas', 'mirex'].map((id) => SOURCES[id]),
  };
}

module.exports = { officesFor, JCE, HERE, ABROAD, PLACE_OF, SOURCES, CHECKED };
