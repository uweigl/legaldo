// The journey of /leyes/historia: nine eras, in order, each with a scene, two or three sentences and the moments shown as
// cards. Nothing here is a source: every sentence rests on the `history` lines of config/leyes/*.js (or, for the era of
// "Ciudad Trujillo", on the closing dates of the laws' own texts in config/leyes/texto). A year or a fact that no law file
// supports does not belong here. Every other line of an era stays reachable in its folded year-by-year list.
//   from, to   first and last year of the era (to: null = today); the eras touch, so every history line falls in one
//   img        public/img/historia/<img>.webp (1600 × 900) and <img>-m.webp (736 × 900, the phone crop)
//   moments    { law, year, n?, big?, es, en, de }: n picks the line when a law has several in that year (0 = the first);
//              pic: another picture of public/img/leyes when the law's own already stands in that era;
//              the title is ours, the text that opens is the law file's own line
//   windows    { clip, year, law, es, en, de }: a short moving scene of the law's own video, seen through wooden shutters:
//              public/video/historia/<clip>.mp4 (540 × 960, silent, its end melts into its start) and .webp (first picture)
const ERAS = [
  {
    id: 'ocupacion-haitiana', from: 1822, to: 1843, img: '1822', tone: 'dawn',
    name: { es: 'La ocupación haitiana', en: 'The Haitian occupation', de: 'Die haitianische Besatzung' },
    text: {
      es: 'Santo Domingo, 9 de febrero de 1822. Apenas diez semanas después de separarse de España, la parte este pasa a manos de Haití, y por 22 años se gobierna con sus leyes. Una libera a unas 7,000 personas esclavizadas. Otras tocan la tierra, el idioma y el bolsillo, y la gente las resiste. En secreto, un grupo de jóvenes empieza a imaginar un país propio.',
      en: 'Santo Domingo, 9 February 1822. Barely ten weeks after breaking with Spain, the east of the island passes into the hands of Haiti, and for 22 years it is governed by Haitian laws. One frees about 7,000 enslaved people. Others reach for the land, the language and the purse, and people resist them. In secret, a group of young people begins to imagine a country of its own.',
      de: 'Santo Domingo, 9. Februar 1822. Kaum zehn Wochen nach der Trennung von Spanien fällt der Osten der Insel an Haiti, und 22 Jahre lang gelten dessen Gesetze. Eines befreit etwa 7,000 versklavte Menschen. Andere greifen nach Land, Sprache und Geldbeutel, und die Leute wehren sich. Im Geheimen beginnt eine Gruppe junger Leute, sich ein eigenes Land vorzustellen.',
    },
    windows: [],
    moments: [
      { law: 'constitucion-dominicana', year: 1822, n: 1, big: true, pic: 'ley-137-03-trata-de-personas', es: 'Unas 7,000 personas quedan libres', en: 'About 7,000 people become free', de: 'Etwa 7,000 Menschen werden frei' },
      { law: 'constitucion-dominicana', year: 1822, n: 0, es: 'Las llaves cambian de mano', en: 'The keys change hands', de: 'Die Schlüssel wechseln die Hand' },
      { law: 'ley-108-05-registro-inmobiliario', year: 1824, es: 'La tierra de muchos, prohibida', en: 'Shared land, forbidden', de: 'Gemeinsames Land, verboten' },
      { law: 'ley-140-15-notariado', year: 1825, es: 'Escriba en francés', en: 'Write in French', de: 'Schreiben Sie Französisch' },
      { law: 'ley-16-92-codigo-de-trabajo', year: 1826, es: 'Atados a la plantación', en: 'Tied to the plantation', de: 'An die Plantage gebunden' },
      { law: 'ley-11-92-codigo-tributario', year: 1826, es: 'Una deuda ajena', en: 'Somebody else’s debt', de: 'Fremde Schulden' },
      { law: 'constitucion-dominicana', year: 1838, pic: 'biblioteca', es: 'La Trinitaria, en secreto', en: 'La Trinitaria, in secret', de: 'La Trinitaria, im Geheimen' },
      { law: 'constitucion-dominicana', year: 1843, pic: 'historia', es: 'Cae Boyer, y nada se calma', en: 'Boyer falls, and nothing settles', de: 'Boyer stürzt, und nichts beruhigt sich' },
    ],
  },
  {
    id: 'republica', from: 1844, to: 1883, img: '1844', tone: 'night',
    name: { es: 'Nace la República', en: 'A Republic is born', de: 'Eine Republik entsteht' },
    text: {
      es: 'San Cristóbal, 6 de noviembre. El país tiene ocho meses de vida y ya escribe sus propias reglas. Una de ellas parte la historia en dos: la esclavitud queda abolida para siempre. En 1861 vuelve a mandar España, y recuperar la patria cuesta una guerra.',
      en: 'San Cristóbal, 6 November. The country is eight months old and already writes its own rules. One of them splits history in two: slavery is abolished forever. In 1861 Spain rules again, and winning the homeland back takes a war.',
      de: 'San Cristóbal, 6. November. Das Land ist acht Monate alt und schreibt schon seine eigenen Regeln. Eine davon teilt die Geschichte in zwei: Die Sklaverei wird für immer abgeschafft. 1861 herrscht wieder Spanien, und die Heimat zurückzugewinnen kostet einen Krieg.',
    },
    windows: [
      { clip: '1844-pueblo', year: 1844, law: 'constitucion-dominicana', es: 'Techos de paja y un farol. En San Cristóbal, a ocho meses de la Independencia, se proclama la primera Constitución.', en: 'Thatched roofs and a lantern. In San Cristóbal, eight months after Independence, the first Constitution is proclaimed.', de: 'Strohdächer und eine Laterne. In San Cristóbal wird acht Monate nach der Unabhängigkeit die erste Verfassung verkündet.' },
      { clip: '1844-carta', year: 1844, law: 'constitucion-dominicana', es: 'Y la pluma lo deja escrito: nadie va preso sin la orden de un juez, salvo que lo agarren en el acto.', en: 'And the quill puts it in writing: nobody is jailed without a judge’s order, unless caught in the act.', de: 'Und die Feder hält es fest: Niemand kommt ohne richterlichen Befehl in Haft, außer er wird auf frischer Tat ertappt.' },
    ],
    moments: [
      { law: 'constitucion-dominicana', year: 1844, n: 2, big: true, es: 'Nadie vuelve a ser esclavo', en: 'No one is a slave again', de: 'Niemand ist mehr Sklave' },
      { law: 'constitucion-dominicana', year: 1844, n: 1, es: 'La primera Constitución', en: 'The first Constitution', de: 'Die erste Verfassung' },
      { law: 'constitucion-dominicana', year: 1844, n: 0, pic: 'biblioteca', es: 'Por qué nos separamos', en: 'Why we separate', de: 'Warum wir uns trennen' },
      { law: 'ley-544-14-derecho-internacional-privado', year: 1845, es: 'Un código que habla francés', en: 'A code that speaks French', de: 'Ein Gesetzbuch auf Französisch' },
      { law: 'constitucion-dominicana', year: 1861, pic: 'historia', es: 'La República se apaga', en: 'The Republic goes dark', de: 'Die Republik erlischt' },
      { law: 'constitucion-dominicana', year: 1865, pic: 'ley-139-13-fuerzas-armadas', es: 'La patria, de vuelta', en: 'The homeland, won back', de: 'Die Heimat, zurückgewonnen' },
    ],
  },
  {
    id: 'codigos', from: 1884, to: 1929, img: '1884', tone: 'night',
    name: { es: 'Los grandes códigos', en: 'The great codes', de: 'Die großen Gesetzbücher' },
    text: {
      es: 'En un mismo año el país estrena los códigos con los que van a vivir los bisabuelos: el civil, el de los pleitos, el de los delitos. En 1920, con militares de Estados Unidos en el poder, le toca a la tierra: el Estado empieza a garantizar su título.',
      en: 'In a single year the country gets the codes that great-grandparents will live by: the civil code, the one for lawsuits, the one for crimes. In 1920, with the United States military in power, it is the land’s turn: the State starts to guarantee its title.',
      de: 'In einem einzigen Jahr erhält das Land die Gesetzbücher, mit denen die Urgroßeltern leben werden: für das Zivilrecht, für die Prozesse, für die Straftaten. 1920, unter der Militärregierung der Vereinigten Staaten, ist der Boden an der Reihe: Der Staat beginnt, seinen Titel zu garantieren.',
    },
    windows: [
      { clip: '1884-vela', year: 1884, law: 'ley-74-25-codigo-penal', es: 'Luz de vela, tinta y papel. El 20 de agosto de 1884 nace el Código Penal que el país usará por más de un siglo.', en: 'Candlelight, ink and paper. On 20 August 1884 the Penal Code is born, and the country will use it for more than a century.', de: 'Kerzenlicht, Tinte und Papier. Am 20. August 1884 entsteht das Strafgesetzbuch, das im Land über ein Jahrhundert lang gilt.' },
    ],
    moments: [
      { law: 'codigo-civil', year: 1884, big: true, es: 'El código que todavía lo acompaña', en: 'The code that is still with you', de: 'Das Gesetzbuch, das Sie bis heute begleitet' },
      { law: 'ley-74-25-codigo-penal', year: 1884, es: 'Más de un siglo de Código Penal', en: 'More than a century of Penal Code', de: 'Mehr als ein Jahrhundert Strafgesetzbuch' },
      { law: 'ley-3143-trabajo-realizado-y-no-pagado', year: 1919, es: 'Cobrar y no hacer el trabajo', en: 'Taking the money, not doing the job', de: 'Geld nehmen und nicht arbeiten' },
      { law: 'ley-108-05-registro-inmobiliario', year: 1920, es: 'La tierra recibe un título', en: 'The land gets a title', de: 'Der Boden bekommt einen Titel' },
      { law: 'ley-122-05-asociaciones-sin-fines-de-lucro', year: 1920, es: 'Unirse para ayudar', en: 'Joining together to help', de: 'Gemeinsam helfen' },
      { law: 'constitucion-dominicana', year: 1924, pic: 'ley-15-19-regimen-electoral', es: 'Ocho años después, urnas propias', en: 'Eight years on, ballots of our own', de: 'Acht Jahre später, eigene Wahlurnen' },
      { law: 'ley-82-25-bien-de-familia', year: 1928, es: 'Un candado para el techo', en: 'A padlock on the family roof', de: 'Ein Schloss für das Familiendach' },
    ],
  },
  {
    id: 'ciudad-trujillo', from: 1930, to: 1961, img: '1930', tone: 'night',
    name: { es: 'Las leyes de Ciudad Trujillo', en: 'The laws of Ciudad Trujillo', de: 'Die Gesetze von Ciudad Trujillo' },
    text: {
      es: 'La capital lleva el nombre de un hombre, y hasta la fecha de las leyes se cuenta por su era. En esos papeles una mujer desconocida necesita un hombre que responda por ella para empeñar algo, y el hijo de afuera hereda la mitad. La mujer vota por primera vez, pero dentro de una dictadura.',
      en: 'The capital bears one man’s name, and even the date on the laws is counted by his era. In those papers a woman nobody knows needs a man to answer for her at the pawnshop, and a child born outside marriage inherits half. Women vote for the first time, but inside a dictatorship.',
      de: 'Die Hauptstadt trägt den Namen eines Mannes, und selbst das Datum der Gesetze zählt nach seiner Ära. In diesen Papieren braucht eine unbekannte Frau im Pfandhaus einen Mann, der für sie bürgt, und das außereheliche Kind erbt die Hälfte. Frauen wählen zum ersten Mal, aber in einer Diktatur.',
    },
    // The closing date of Law 4314 as its own text prints it (config/leyes/texto/ley-4314-depositos-de-alquiler.txt)
    stamp: { text: 'en Ciudad Trujillo […] años 112 de la Independencia, 93 de la Restauración y 26 de la Era de Trujillo', law: 'ley-4314-depositos-de-alquiler', year: 1955 },
    windows: [
      { clip: '1951-cana', year: 1951, law: 'ley-16-92-codigo-de-trabajo', es: 'La caña está alta y el machete espera. Ese año el país aprueba su primer Código de Trabajo.', en: 'The cane stands tall and the machete waits. That year the country passes its first Labour Code.', de: 'Das Zuckerrohr steht hoch, die Machete wartet. In diesem Jahr verabschiedet das Land sein erstes Arbeitsgesetzbuch.' },
      { clip: '1959-radio', year: 1959, law: 'ley-85-25-alquileres', es: 'Un radio en el colmado, café colado y casas de madera. Las reglas de alquiler de 1959 durarán hasta 2025: siga la aguja.', en: 'A radio at the corner shop, fresh coffee and wooden houses. The rent rules of 1959 will last until 2025: follow the needle.', de: 'Ein Radio im Colmado, frischer Kaffee und Holzhäuser. Die Mietregeln von 1959 gelten bis 2025: Folgen Sie der Nadel.' },
    ],
    moments: [
      { law: 'ley-985-filiacion', year: 1945, big: true, es: 'Dos hijos, dos medidas', en: 'Two children, two measures', de: 'Zwei Kinder, zwei Maße' },
      { law: 'ley-387-casas-de-empeno', year: 1932, es: 'La mujer que debía llegar con un hombre', en: 'The woman who had to bring a man', de: 'Die Frau, die einen Mann mitbringen musste' },
      { law: 'ley-1306-bis-divorcio', year: 1937, es: 'La ley de divorcio que aún rige', en: 'The divorce law still in force', de: 'Das Scheidungsgesetz, das noch gilt' },
      { law: 'constitucion-dominicana', year: 1942, pic: 'ley-20-23-regimen-electoral', es: 'La mujer vota', en: 'Women vote', de: 'Frauen wählen' },
      { law: 'ley-659-actos-del-estado-civil', year: 1944, es: 'Nacer, casarse y morir en un libro', en: 'Birth, marriage and death in a book', de: 'Geburt, Ehe und Tod in einem Buch' },
      { law: 'ley-16-92-codigo-de-trabajo', year: 1951, es: 'El primer Código de Trabajo', en: 'The first Labour Code', de: 'Das erste Arbeitsgesetzbuch' },
      { law: 'ley-4314-depositos-de-alquiler', year: 1955, es: '¿Dónde está mi depósito?', en: 'Where is my deposit?', de: 'Wo ist meine Kaution?' },
      { law: 'ley-5038-condominios', year: 1958, es: 'Dueño de un piso, socio del edificio', en: 'Owner of a flat, partner in the building', de: 'Eigentümer der Wohnung, Partner im Haus' },
      { law: 'ley-387-casas-de-empeno', year: 1959, es: 'Ya puede ir sola', en: 'She can now go alone', de: 'Jetzt darf sie allein gehen' },
    ],
  },
  {
    id: 'tierra-y-palabra', from: 1962, to: 1979, img: '1962', tone: 'dawn',
    name: { es: 'Tierra, casa y palabra', en: 'Land, home and speech', de: 'Land, Haus und Wort' },
    text: {
      es: 'Amanece sobre los conucos. En un solo año la ley reparte tierra del Estado a familias campesinas, manda a construir casas para quien tiene poco y nace otra para prohibir la censura previa.',
      en: 'Dawn over the smallholdings. In a single year one law hands State land to farming families, another builds homes for those with little, and a third is born to forbid censorship before printing.',
      de: 'Morgenlicht über den Feldern. In einem einzigen Jahr verteilt ein Gesetz Staatsland an Bauernfamilien, ein anderes baut Häuser für Menschen mit wenig Geld, und ein drittes verbietet die Vorzensur.',
    },
    windows: [
      { clip: '1966-luces', year: 1966, law: 'constitucion-dominicana', es: 'La vela, la lámpara, el bombillo: cambia la luz y el país vuelve a escribir su Constitución. La de 1966 no se toca hasta 1994.', en: 'The candle, the lamp, the light bulb: the light changes and the country writes its Constitution again. The one of 1966 is not touched until 1994.', de: 'Kerze, Lampe, Glühbirne: Das Licht wechselt, und das Land schreibt seine Verfassung neu. Die von 1966 bleibt bis 1994 unverändert.' },
    ],
    moments: [
      { law: 'ley-5879-reforma-agraria', year: 1962, big: true, es: 'Tierra para las familias del campo', en: 'Land for farming families', de: 'Land für Bauernfamilien' },
      { law: 'ley-6132-expresion-del-pensamiento', year: 1962, es: 'Publicar sin pedir permiso', en: 'Publishing without asking permission', de: 'Veröffentlichen ohne Erlaubnis' },
      { law: 'ley-160-21-vivienda', year: 1962, es: 'Casas para familias de pocos recursos', en: 'Homes for families with little', de: 'Häuser für Familien mit wenig Geld' },
      { law: 'ley-5852-dominio-de-aguas', year: 1962, es: '¿De quién es el agua del río?', en: 'Whose is the river’s water?', de: 'Wem gehört das Wasser des Flusses?' },
      { law: 'constitucion-dominicana', year: 1963, pic: 'ley-6186-fomento-agricola', es: 'La Constitución que duró cinco meses', en: 'The Constitution that lasted five months', de: 'Die Verfassung, die fünf Monate hielt' },
      { law: 'ley-127-64-cooperativas', year: 1964, es: 'Juntar los ahorros', en: 'Pooling savings', de: 'Gemeinsam sparen' },
      { law: 'ley-63-17-movilidad-y-transito', year: 1967, es: 'Medio siglo de tránsito', en: 'Half a century of traffic', de: 'Ein halbes Jahrhundert Verkehr' },
      { law: 'ley-125-01-electricidad', year: 1970, es: 'Se va la luz', en: 'The lights go out', de: 'Das Licht geht aus' },
      { law: 'ley-5879-reforma-agraria', year: 1975, es: 'La parcela no se vende', en: 'The plot is not for sale', de: 'Die Parzelle ist nicht zu verkaufen' },
    ],
  },
  {
    id: 'trabajo-y-escuela', from: 1980, to: 1999, img: '1978', tone: 'dawn',
    name: { es: 'Trabajo, cédula y escuela', en: 'Work, ID and school', de: 'Arbeit, Ausweis und Schule' },
    text: {
      es: 'La ciudad crece y la ley la alcanza. El trabajo estrena el código de hoy, la cédula y el carné electoral se vuelven un solo papel, la escuela pública es gratis por ley y la violencia dentro de la casa empieza a castigarse.',
      en: 'The city grows and the law catches up. Work gets today’s code, the ID and the voting card become one, public school is free by law, and violence inside the home begins to be punished.',
      de: 'Die Stadt wächst, und das Gesetz holt auf. Die Arbeit bekommt ihr heutiges Gesetzbuch, Ausweis und Wahlkarte werden eins, die öffentliche Schule ist laut Gesetz kostenlos, und Gewalt im eigenen Haus wird nun bestraft.',
    },
    windows: [
      { clip: '1992-libro', year: 1992, law: 'ley-16-92-codigo-de-trabajo', es: 'Cuarenta años de leyes sueltas le llueven a la mesa. El 29 de mayo, todo queda en un solo libro.', en: 'Forty years of loose laws rain down on the table. On 29 May, it all ends up in a single book.', de: 'Vierzig Jahre einzelner Gesetze regnen auf den Tisch. Am 29. Mai steht alles in einem einzigen Buch.' },
    ],
    moments: [
      { law: 'ley-16-92-codigo-de-trabajo', year: 1992, big: true, es: 'El Código de Trabajo de hoy', en: 'Today’s Labour Code', de: 'Das heutige Arbeitsgesetzbuch' },
      { law: 'ley-116-80-infotep', year: 1980, es: 'Aprender un oficio', en: 'Learning a trade', de: 'Einen Beruf lernen' },
      { law: 'ley-379-81-pensiones-del-estado', year: 1981, es: 'Retirarse con pensión', en: 'Retiring with a pension', de: 'In Rente gehen' },
      { law: 'ley-6-86-fondo-trabajadores-de-la-construccion', year: 1986, es: 'El 1 % del que construye', en: 'The builders’ 1%', de: 'Das 1 % der Bauleute' },
      { law: 'ley-8-92-cedula', year: 1992, es: 'Dos papeles se hacen uno', en: 'Two cards become one', de: 'Aus zwei Karten wird eine' },
      { law: 'constitucion-dominicana', year: 1994, pic: 'ley-821-organizacion-judicial', es: 'Los jueces ya no los escoge el Senado', en: 'The Senate no longer picks the judges', de: 'Der Senat wählt die Richter nicht mehr' },
      { law: 'ley-24-97-violencia-intrafamiliar', year: 1997, es: 'La violencia en la casa es delito', en: 'Violence at home is a crime', de: 'Gewalt zu Hause ist eine Straftat' },
      { law: 'ley-66-97-educacion', year: 1997, es: 'Escuela para todo el que vive aquí', en: 'School for everyone who lives here', de: 'Schule für alle, die hier leben' },
      { law: 'ley-16-92-codigo-de-trabajo', year: 1997, es: 'Catorce días para descansar', en: 'Fourteen days to rest', de: 'Vierzehn Tage Urlaub' },
      { law: 'ley-352-98-personas-envejecientes', year: 1998, es: 'Cuidar a los mayores', en: 'Caring for older people', de: 'Für ältere Menschen sorgen' },
    ],
  },
  {
    id: 'todos-cuentan', from: 2000, to: 2009, img: '2000', tone: 'day',
    name: { es: 'Todos cuentan', en: 'Everyone counts', de: 'Alle zählen' },
    text: {
      es: 'Cambia el siglo y cambia quién cuenta. La esposa administra los bienes igual que el esposo. Todos los hijos son iguales, también en la herencia. Y nadie va solo ante un juez penal por no tener con qué pagar un abogado.',
      en: 'The century turns, and so does who counts. A wife manages the couple’s property just like her husband. All children are equal, in inheritance too. And nobody faces a criminal judge alone for lack of money.',
      de: 'Das Jahrhundert wechselt, und mit ihm, wer zählt. Die Ehefrau verwaltet das Vermögen wie der Ehemann. Alle Kinder sind gleich, auch beim Erbe. Und niemand steht mangels Geld allein vor dem Strafrichter.',
    },
    moments: [
      { law: 'ley-985-filiacion', year: 2003, big: true, es: 'Todos los hijos son iguales', en: 'All children are equal', de: 'Alle Kinder sind gleich' },
      { law: 'ley-64-00-medio-ambiente', year: 2000, es: 'El agua, el bosque y el aire tienen ley', en: 'Water, forest and air get a law', de: 'Wasser, Wald und Luft bekommen ein Gesetz' },
      { law: 'ley-189-01-bienes-en-el-matrimonio', year: 2001, es: 'La casa es de los dos', en: 'The house belongs to both', de: 'Das Haus gehört beiden' },
      { law: 'ley-87-01-seguridad-social', year: 2001, es: 'Pensión y seguro de salud', en: 'Pension and health insurance', de: 'Rente und Krankenversicherung' },
      { law: 'ley-88-03-casas-de-acogida', year: 2003, es: 'Una puerta segura', en: 'A safe door', de: 'Eine sichere Tür' },
      { law: 'ley-136-03-codigo-de-ninos-ninas-y-adolescentes', year: 2003, es: 'Un código para la niñez', en: 'A code for childhood', de: 'Ein Gesetzbuch für Kinder' },
      { law: 'ley-277-04-defensa-publica', year: 2004, es: 'Un defensor sin pagar', en: 'A defender at no cost', de: 'Verteidigung ohne Kosten' },
      { law: 'constitucion-dominicana', year: 2004, pic: 'ley-208-71-pasaportes', es: 'Votar lejos de casa', en: 'Voting far from home', de: 'Wählen fern der Heimat' },
      { law: 'ley-358-05-proteccion-al-consumidor', year: 2005, es: 'El que compra puede reclamar', en: 'Buyers can complain', de: 'Wer kauft, kann sich beschweren' },
      { law: 'ley-218-07-declaracion-tardia', year: 2007, es: 'Existir en un papel', en: 'Existing on paper', de: 'Auf dem Papier existieren' },
      { law: 'ley-53-07-alta-tecnologia', year: 2007, es: 'Delitos por el celular', en: 'Crimes by phone', de: 'Straftaten per Handy' },
    ],
  },
  {
    id: 'la-persona-primero', from: 2010, to: 2019, img: '2010', tone: 'day',
    name: { es: 'La persona primero', en: 'People first', de: 'Der Mensch zuerst' },
    text: {
      es: 'Una Constitución nueva abre las puertas: el país se define como Estado Social y Democrático de Derecho. Tres años después una ley lo dice sin rodeos: la persona deja de ser un súbdito.',
      en: 'A new Constitution opens the doors: the country defines itself as a Social and Democratic State under the Rule of Law. Three years later a law says it plainly: a person is no longer a subject.',
      de: 'Eine neue Verfassung öffnet die Türen: Das Land versteht sich als sozialer und demokratischer Rechtsstaat. Drei Jahre später sagt es ein Gesetz ganz offen: Der Mensch ist kein Untertan mehr.',
    },
    windows: [
      { clip: '2010-galeria', year: 2010, law: 'constitucion-dominicana', es: 'Una galería, una mecedora y la puerta de la casa. El 26 de enero de 2010 una nueva Constitución define al país como un Estado Social y Democrático de Derecho.', en: 'A porch, a rocking chair and the front door. On 26 January 2010 a new Constitution defines the country as a social and democratic State under the rule of law.', de: 'Eine Veranda, ein Schaukelstuhl und die Haustür. Am 26. Januar 2010 bestimmt eine neue Verfassung das Land als sozialen und demokratischen Rechtsstaat.' },
    ],
    moments: [
      { law: 'constitucion-dominicana', year: 2010, big: true, es: 'Una Constitución nueva', en: 'A new Constitution', de: 'Eine neue Verfassung' },
      { law: 'ley-137-11-tribunal-constitucional', year: 2011, es: 'Un tribunal para sus derechos', en: 'A court for your rights', de: 'Ein Gericht für Ihre Rechte' },
      { law: 'ley-248-12-proteccion-animal', year: 2012, es: 'Los animales también', en: 'Animals too', de: 'Auch die Tiere' },
      { law: 'ley-5-13-discapacidad', year: 2013, es: 'Una rampa también es un derecho', en: 'A ramp is a right too', de: 'Auch eine Rampe ist ein Recht' },
      { law: 'ley-107-13-derechos-ante-la-administracion', year: 2013, es: 'Ya no somos súbditos', en: 'No longer subjects', de: 'Keine Untertanen mehr' },
      { law: 'ley-172-13-proteccion-de-datos', year: 2013, es: 'Sus datos son suyos', en: 'Your data is yours', de: 'Ihre Daten gehören Ihnen' },
      { law: 'ley-169-14-regimen-especial', year: 2014, es: 'Nacidos aquí, buscando su papel', en: 'Born here, seeking their papers', de: 'Hier geboren, auf der Suche nach Papieren' },
      { law: 'ley-1306-bis-divorcio', year: 2015, es: 'Casarse otra vez, sin esperar', en: 'Marrying again, without waiting', de: 'Wieder heiraten, ohne zu warten' },
      { law: 'ley-590-16-policia', year: 2016, es: 'El agente lleva su número a la vista', en: 'Officers wear a visible number', de: 'Polizisten tragen ihre Nummer sichtbar' },
      { law: 'ley-63-17-movilidad-y-transito', year: 2017, es: 'Una nueva ley para la calle', en: 'A new law for the road', de: 'Ein neues Gesetz für die Straße' },
    ],
  },
  {
    id: 'hoy', from: 2020, to: null, img: 'hoy', tone: 'dusk',
    name: { es: 'La historia sigue', en: 'The story goes on', de: 'Die Geschichte geht weiter' },
    text: {
      es: 'Nadie menor de 18 años puede casarse. El alquiler estrena ley. El Código Penal de 1884 se despide y entra uno nuevo. Esta parte de la historia no la leyó en un libro: la está viviendo usted.',
      en: 'Nobody under 18 can marry. Renting gets a new law. The Penal Code of 1884 bows out and a new one comes in. You did not read this part of history in a book: you are living it.',
      de: 'Niemand unter 18 darf heiraten. Für die Miete gibt es ein neues Gesetz. Das Strafgesetzbuch von 1884 verabschiedet sich, ein neues kommt. Diesen Teil der Geschichte haben Sie nicht aus einem Buch: Sie erleben ihn.',
    },
    windows: [
      { clip: '2025-penal', year: 2025, law: 'ley-74-25-codigo-penal', es: 'El libro viejo se aparta y llega el nuevo. En 2025 la Ley 74-25 reemplaza el Código Penal de 1884.', en: 'The old book moves aside and the new one arrives. In 2025 Law 74-25 replaces the Penal Code of 1884.', de: 'Das alte Buch rückt zur Seite, das neue kommt. 2025 ersetzt die Ley 74-25 das Strafgesetzbuch von 1884.' },
    ],
    moments: [
      { law: 'ley-1-21-matrimonio-infantil', year: 2021, big: true, es: 'Primero, crecer', en: 'Growing up comes first', de: 'Erst einmal erwachsen werden' },
      { law: 'ley-225-20-residuos-solidos', year: 2020, es: 'La basura tiene ley', en: 'Rubbish gets a law', de: 'Ein Gesetz für den Müll' },
      { law: 'ley-985-filiacion', year: 2023, es: 'El acta ya no señala', en: 'The certificate no longer points', de: 'Die Urkunde stempelt nicht mehr ab' },
      { law: 'ley-34-23-autismo', year: 2023, es: 'Un día y una ley para el autismo', en: 'A day and a law for autism', de: 'Ein Tag und ein Gesetz für Autismus' },
      { law: 'ley-43-23-lengua-de-senas', year: 2023, es: 'Las manos también hablan', en: 'Hands speak too', de: 'Auch Hände sprechen' },
      { law: 'constitucion-dominicana', year: 2024, es: 'La Constitución que rige hoy', en: 'The Constitution in force today', de: 'Die Verfassung von heute' },
      { law: 'ley-74-25-codigo-penal', year: 2025, es: 'Adiós al código de 1884', en: 'Goodbye to the code of 1884', de: 'Abschied vom Gesetzbuch von 1884' },
      { law: 'ley-85-25-alquileres', year: 2025, es: 'Alquilar con reglas nuevas', en: 'Renting under new rules', de: 'Mieten nach neuen Regeln' },
      { law: 'ley-8-92-cedula', year: 2026, es: 'La cédula estrena chip', en: 'The ID card gets a chip', de: 'Der Ausweis bekommt einen Chip' },
      { law: 'ley-339-22-justicia-digital', year: 2026, es: 'La justicia entra al celular', en: 'Justice goes digital', de: 'Die Justiz wird digital' },
    ],
  },
];

// The threads a reader can follow through the whole journey: each gathers topics of the library (config/leyes/index.js TOPICS)
const THREADS = [
  { id: 'trabajo', topics: ['trabajo'], es: 'Trabajo', en: 'Work', de: 'Arbeit' },
  { id: 'familia', topics: ['familia'], es: 'Familia', en: 'Family', de: 'Familie' },
  { id: 'casa', topics: ['casa', 'campo', 'ambiente'], es: 'Casa y tierra', en: 'Home and land', de: 'Haus und Land' },
  { id: 'derechos', topics: ['base', 'derechos', 'migracion'], es: 'Derechos', en: 'Rights', de: 'Rechte' },
  { id: 'justicia', topics: ['justicia', 'transito'], es: 'Justicia y calle', en: 'Justice and road', de: 'Justiz und Straße' },
  { id: 'salud', topics: ['salud'], es: 'Salud y escuela', en: 'Health and school', de: 'Gesundheit und Schule' },
  { id: 'dinero', topics: ['negocios', 'dinero'], es: 'Dinero y negocios', en: 'Money and business', de: 'Geld und Geschäft' },
];

// "El año en que usted nació": rights people take for granted, and the year each entered the law (law + year name the
// history line it comes from).
const BIRTH = [
  { law: 'constitucion-dominicana', year: 1942, es: 'Que la mujer pueda votar', en: 'Women being able to vote', de: 'Dass Frauen wählen dürfen' },
  { law: 'ley-8-92-cedula', year: 1992, es: 'Una sola cédula, también para votar', en: 'One ID card, also for voting', de: 'Ein Ausweis, auch zum Wählen' },
  { law: 'ley-24-97-violencia-intrafamiliar', year: 1997, es: 'Una orden de protección contra la violencia en la casa', en: 'A protection order against violence at home', de: 'Schutzanordnung gegen Gewalt zu Hause' },
  { law: 'ley-87-01-seguridad-social', year: 2001, es: 'El seguro de salud para la familia', en: 'Family health insurance', de: 'Krankenversicherung für die Familie' },
  { law: 'ley-189-01-bienes-en-el-matrimonio', year: 2001, n: 1, es: 'Que la esposa administre los bienes igual que el esposo', en: 'A wife managing property just like her husband', de: 'Dass die Ehefrau das Vermögen wie der Ehemann verwaltet' },
  { law: 'ley-985-filiacion', year: 2003, es: 'La misma herencia para todos los hijos', en: 'The same inheritance for every child', de: 'Gleiches Erbe für alle Kinder' },
  { law: 'ley-277-04-defensa-publica', year: 2004, es: 'Un defensor público si no puede pagar', en: 'A public defender if you cannot pay', de: 'Pflichtverteidigung, wenn das Geld fehlt' },
  { law: 'ley-358-05-proteccion-al-consumidor', year: 2005, es: 'Reclamar en Pro Consumidor', en: 'Complaining to Pro Consumidor', de: 'Beschwerde bei Pro Consumidor' },
  { law: 'ley-1-21-matrimonio-infantil', year: 2021, es: 'Que ningún menor de edad pueda casarse', en: 'No child can be married', de: 'Dass keine Minderjährigen heiraten dürfen' },
];

// "¿Antes o después?": two moments, which came first? The answer shows both years and the two lines from the law files.
const DUELS = [
  [{ law: 'ley-125-01-electricidad', year: 1955, es: 'El Estado se encarga de toda la luz del país', en: 'The State runs all the country’s electricity', de: 'Der Staat übernimmt den ganzen Strom' },
    { law: 'ley-248-12-proteccion-animal', year: 1946, es: 'Se castiga maltratar a los animales', en: 'Cruelty to animals is punished', de: 'Tierquälerei wird bestraft' }],
  [{ law: 'ley-1306-bis-divorcio', year: 1937, es: 'La ley de divorcio', en: 'The divorce law', de: 'Das Scheidungsgesetz' },
    { law: 'ley-16-92-codigo-de-trabajo', year: 1951, es: 'El primer Código de Trabajo', en: 'The first Labour Code', de: 'Das erste Arbeitsgesetzbuch' }],
  [{ law: 'ley-65-00-derecho-de-autor', year: 1986, es: 'Una oficina para los derechos de los autores', en: 'An office for authors’ rights', de: 'Ein Amt für Urheberrechte' },
    { law: 'ley-139-97-dias-feriados', year: 1997, es: 'Los feriados que se corren para el lunes', en: 'Holidays moved to Monday', de: 'Feiertage, die auf Montag rücken' }],
  [{ law: 'ley-189-01-bienes-en-el-matrimonio', year: 2001, es: 'Esposa y esposo administran juntos los bienes', en: 'Wife and husband manage property together', de: 'Ehefrau und Ehemann verwalten gemeinsam' },
    { law: 'ley-153-98-telecomunicaciones', year: 1998, es: 'Las telefónicas compiten y nace el INDOTEL', en: 'Phone companies compete and INDOTEL is born', de: 'Telefonfirmen im Wettbewerb, INDOTEL entsteht' }],
  [{ law: 'ley-158-01-turismo', year: 1975, es: 'El polo turístico de Puerto Plata', en: 'The Puerto Plata tourism zone', de: 'Das Tourismusgebiet Puerto Plata' },
    { law: 'ley-6132-expresion-del-pensamiento', year: 1962, es: 'La ley de prensa', en: 'The press law', de: 'Das Pressegesetz' }],
];

// "La misma pregunta, otro año": one everyday question whose answer changed. Each answer holds from its year until the next;
// it says only what the page of the law it names explains (`law` there is where the reader can check it).
const ASK = [
  { law: 'ley-20-23-regimen-electoral', tab: { es: 'Votar', en: 'Voting', de: 'Wählen' },
    q: { es: '¿Puede votar una mujer?', en: 'Can a woman vote?', de: 'Darf eine Frau wählen?' },
    a: [
      // The trial vote: the Constitution's page; who organised it and Decree 456: Acento, "El voto femenino dominicano en el mapa
      // sufragista de América Latina" and "Fémina, la revista que sembró el voto de la mujer dominicana" (read December 2026)
      { year: 1934, law: 'constitucion-dominicana', mark: { es: 'De ensayo', en: 'Only as a trial', de: 'Nur zur Probe' }, es: 'Más de 96,000 mujeres votan en un ensayo. Lo organiza la Acción Feminista Dominicana, con un decreto de Trujillo. Esos votos no cuentan.', en: 'More than 96,000 women vote in a trial run. Acción Feminista Dominicana, a women’s movement, organises it under a decree by Trujillo. Those votes do not count.', de: 'Über 96.000 Frauen stimmen bei einer Probewahl ab. Die Frauenbewegung Acción Feminista Dominicana organisiert sie, gestützt auf ein Dekret Trujillos. Diese Stimmen zählen nicht.' },
      { year: 1942, law: 'constitucion-dominicana', mark: { es: 'Sí', en: 'Yes', de: 'Ja' }, es: 'La Constitución le da el voto. La primera vez es el 16 de mayo, con Trujillo en el poder.', en: 'The Constitution gives her the vote. The first time is 16 May, with Trujillo in power.', de: 'Die Verfassung gibt ihr das Wahlrecht. Das erste Mal ist am 16. Mai, mit Trujillo an der Macht.' },
    ] },
  { law: 'ley-387-casas-de-empeno', tab: { es: 'Empeñar', en: 'Pawning', de: 'Verpfänden' },
    q: { es: '¿Puede una mujer desconocida empeñar algo ella sola?', en: 'Can a woman nobody knows pawn something on her own?', de: 'Darf eine unbekannte Frau allein etwas verpfänden?' },
    a: [
      { year: 1932, law: 'ley-387-casas-de-empeno', mark: { es: 'No', en: 'No', de: 'Nein' }, es: 'La Ley 387 le exige llegar con un hombre que responda por ella.', en: 'Law 387 requires her to bring a man who answers for her.', de: 'Das Gesetz 387 verlangt, dass sie einen Mann mitbringt, der für sie bürgt.' },
      { year: 1959, law: 'ley-387-casas-de-empeno', mark: { es: 'Sí', en: 'Yes', de: 'Ja' }, es: 'La Ley 5115 cambia ese párrafo. Ya nadie tiene que responder por ella.', en: 'Law 5115 changes that paragraph. Nobody has to answer for her any more.', de: 'Das Gesetz 5115 ändert diesen Absatz. Niemand muss mehr für sie bürgen.' },
    ] },
  { law: 'ley-985-filiacion', tab: { es: 'Heredar', en: 'Inheriting', de: 'Erben' },
    q: { es: '¿Hereda igual el hijo nacido fuera del matrimonio?', en: 'Does a child born outside marriage inherit the same?', de: 'Erbt ein außerehelich geborenes Kind genauso viel?' },
    a: [
      { year: 1945, law: 'ley-985-filiacion', mark: { es: 'La mitad', en: 'Half', de: 'Die Hälfte' }, es: 'La Ley 985 le deja la mitad de lo que recibe cada hijo del matrimonio.', en: 'Law 985 leaves the child half of what each child of the marriage receives.', de: 'Das Gesetz 985 lässt ihm die Hälfte dessen, was jedes eheliche Kind bekommt.' },
      { year: 2003, law: 'ley-985-filiacion', mark: { es: 'Igual', en: 'The same', de: 'Gleich viel' }, es: 'El Código de Niños, Niñas y Adolescentes dice que todos los hijos son iguales, también en la herencia.', en: 'The Code for Children and Adolescents says all children are equal, in inheritance too.', de: 'Das Kinder- und Jugendgesetzbuch sagt: Alle Kinder sind gleich, auch beim Erbe.' },
      { year: 2023, law: 'ley-985-filiacion', mark: { es: 'Igual, y sin señalar', en: 'The same, and unmarked', de: 'Gleich, ohne Vermerk' }, es: 'Ahora el acta tampoco puede decir si los padres estaban casados.', en: 'Now the birth certificate may not say whether the parents were married either.', de: 'Jetzt darf die Urkunde auch nicht mehr sagen, ob die Eltern verheiratet waren.' },
    ] },
  { law: 'ley-189-01-bienes-en-el-matrimonio', tab: { es: 'La casa', en: 'The house', de: 'Das Haus' },
    q: { es: 'Se casaron sin contrato de bienes. ¿Quién manda sobre la casa de los dos?', en: 'They married without a property contract. Who decides about their shared house?', de: 'Sie haben ohne Ehevertrag geheiratet. Wer entscheidet über das gemeinsame Haus?' },
    a: [
      { year: 1884, law: 'ley-189-01-bienes-en-el-matrimonio', mark: { es: 'El marido', en: 'The husband', de: 'Der Ehemann' }, es: 'En el viejo Código Civil, el marido administra solo los bienes de la pareja.', en: 'Under the old Civil Code, the husband alone manages the couple’s property.', de: 'Nach dem alten Zivilgesetzbuch verwaltet der Ehemann das gemeinsame Vermögen allein.' },
      { year: 2001, law: 'ley-189-01-bienes-en-el-matrimonio', mark: { es: 'Los dos', en: 'Both of them', de: 'Beide' }, es: 'La Ley 189-01 pone a la esposa y al esposo por igual. Para vender o hipotecar hace falta la firma de ambos.', en: 'Law 189-01 puts wife and husband on equal terms. Selling or mortgaging takes both signatures.', de: 'Das Gesetz 189-01 stellt Ehefrau und Ehemann gleich. Für Verkauf oder Hypothek braucht es beide Unterschriften.' },
    ] },
  { law: 'ley-1306-bis-divorcio', tab: { es: 'Volver a casarse', en: 'Marrying again', de: 'Wieder heiraten' },
    q: { es: 'Una mujer se divorcia. ¿Cuánto debe esperar para casarse con otro hombre?', en: 'A woman divorces. How long must she wait to marry another man?', de: 'Eine Frau lässt sich scheiden. Wie lange muss sie warten, um einen anderen Mann zu heiraten?' },
    a: [
      { year: 1937, law: 'ley-1306-bis-divorcio', mark: { es: 'Diez meses', en: 'Ten months', de: 'Zehn Monate' }, es: 'Así lo manda el artículo 35 de la Ley 1306-bis. Solo se libra si vuelve con el mismo esposo.', en: 'So says article 35 of Law 1306-bis. She is spared only if she remarries the same husband.', de: 'So bestimmt es Artikel 35 des Gesetzes 1306-bis. Davon frei ist sie nur, wenn sie denselben Mann wieder heiratet.' },
      { year: 2015, law: 'ley-1306-bis-divorcio', mark: { es: 'Nada', en: 'No time at all', de: 'Gar nicht' }, es: 'El Tribunal Constitucional anula ese artículo.', en: 'The Constitutional Court strikes that article down.', de: 'Das Verfassungsgericht hebt diesen Artikel auf.' },
    ] },
  { law: 'ley-1-21-matrimonio-infantil', tab: { es: 'Casarse antes de los 18', en: 'Marrying under 18', de: 'Heiraten unter 18' },
    q: { es: '¿Puede casarse alguien que no ha cumplido 18 años?', en: 'Can someone under 18 get married?', de: 'Darf jemand unter 18 Jahren heiraten?' },
    a: [
      { year: 1944, law: 'ley-1-21-matrimonio-infantil', mark: { es: 'A veces', en: 'Sometimes', de: 'Manchmal' }, es: 'Ni el Código Civil ni la Ley 659 le cierran del todo la puerta.', en: 'Neither the Civil Code nor Law 659 fully closes the door.', de: 'Weder das Zivilgesetzbuch noch das Gesetz 659 schließt die Tür ganz.' },
      { year: 2021, law: 'ley-1-21-matrimonio-infantil', mark: { es: 'Nunca', en: 'Never', de: 'Niemals' }, es: 'La Ley 1-21 lo prohíbe en toda circunstancia. Ni los padres ni un juez pueden dar permiso.', en: 'Law 1-21 forbids it in every circumstance. Neither parents nor a judge can allow it.', de: 'Das Gesetz 1-21 verbietet es unter allen Umständen. Weder Eltern noch ein Gericht können es erlauben.' },
    ] },
  { law: 'ley-4314-depositos-de-alquiler', tab: { es: 'El depósito', en: 'The deposit', de: 'Die Kaution' },
    q: { es: 'Alquila una casa y paga el depósito. ¿Tiene el dueño que llevarlo al banco?', en: 'You rent a house and pay the deposit. Must the owner take it to the bank?', de: 'Sie mieten ein Haus und zahlen die Kaution. Muss sie der Eigentümer zur Bank bringen?' },
    a: [
      { year: 1955, law: 'ley-4314-depositos-de-alquiler', mark: { es: 'Sí', en: 'Yes', de: 'Ja' }, es: 'La Ley 4314 lo obliga a guardarlo en el Banco Agrícola.', en: 'Law 4314 obliges the owner to keep it at the Banco Agrícola.', de: 'Das Gesetz 4314 verpflichtet ihn, sie beim Banco Agrícola zu hinterlegen.' },
      { year: 2025, law: 'ley-85-25-alquileres', mark: { es: 'Si lo acuerdan', en: 'If both agree', de: 'Wenn beide wollen' }, es: 'Con la Ley 85-25, el banco es opcional. Y por una vivienda no pueden pedirle más de dos meses.', en: 'Under Law 85-25 the bank is optional. And for a home they cannot ask for more than two months’ rent.', de: 'Mit dem Gesetz 85-25 ist die Bank freiwillig. Und für eine Wohnung sind höchstens zwei Monatsmieten erlaubt.' },
    ] },
];

// The history line a moment points at: the n-th line of that law in that year
function lineOf(leyes, m) {
  const law = leyes.byId[m.law];
  const hits = law ? (law.history || []).filter((h) => Number(h.year) === m.year) : [];
  return hits[m.n || 0] || null;
}
const eraOf = (year) => ERAS.find((e) => year >= e.from && year <= (e.to || 9999)) || ERAS[0];
const threadOf = (topic) => (THREADS.find((t) => t.topics.includes(topic)) || {}).id || '';

module.exports = { ERAS, THREADS, BIRTH, DUELS, ASK, lineOf, eraOf, threadOf };
