// The museum's audio guide (/leyes/historia/camino): what the narrator says in the hall, on entering each room (era) and
// before each piece, in the order of config/law-walk.js. `piece` = what the visitor sees, as on a museum label; every
// piece is our own model, never an original, and the page says so. `say` = the spoken text and its captions.
// Every fact rests on the `history` lines of that same law (config/leyes/*.js); one that is not there does not belong
// here. A changed sentence must be recorded again: scripts/camino/voz.py, then test/camino.test.js.
const t = (es, en, de) => ({ es, en, de });
module.exports = {
  hall: t(
    'Bienvenido, bienvenida al museo de las leyes dominicanas. Son ocho salas y una antesala, y cada una es un pedazo de nuestra historia. No hace falta saber de derecho: solo mirar y escuchar. Elija una puerta, o empiece por 1822. Leo va delante.',
    'Welcome to the museum of Dominican laws. There are eight rooms and an anteroom, and each one is a piece of our history. You need not know anything about law: just look and listen. Choose a door, or start in 1822. Leo leads the way.',
    'Willkommen im Museum der dominikanischen Gesetze. Es hat acht Säle und einen Vorraum, und jeder ist ein Stück unserer Geschichte. Sie müssen nichts von Recht verstehen: nur schauen und zuhören. Wählen Sie eine Tür, oder beginnen Sie im Jahr 1822. Leo geht voraus.'),
  end: t(
    'Aquí termina el recorrido, pero no la historia. De un papel clavado en una puerta a un teléfono en su mano: cada ley que vio la escribió gente como usted, y le toca a usted usarla. Gracias por caminar con nosotros.',
    'The tour ends here, but the history does not. From a paper nailed to a door to a phone in your hand: every law you saw was written by people like you, and it is yours to use. Thank you for walking with us.',
    'Hier endet der Rundgang, aber nicht die Geschichte. Von einem Blatt an einer Tür bis zu einem Telefon in Ihrer Hand: Jedes Gesetz, das Sie gesehen haben, haben Menschen wie Sie geschrieben, und Sie dürfen es nutzen. Danke, dass Sie mit uns gegangen sind.'),
  // Tours that follow one subject through the rooms: [room, piece], in the order of the years
  tours: {
    mujeres: { ...t('Mujeres y familia', 'Women and family', 'Frauen und Familie'), stops: [['ciudad-trujillo', 1], ['ciudad-trujillo', 2], ['ciudad-trujillo', 4], ['todos-cuentan', 3], ['todos-cuentan', 5], ['hoy', 2]] },
    trabajo: { ...t('El trabajo', 'Work', 'Die Arbeit'), stops: [['codigos', 2], ['ciudad-trujillo', 5], ['trabajo-y-escuela', 1], ['trabajo-y-escuela', 2], ['trabajo-y-escuela', 3], ['todos-cuentan', 2]] },
    casa: { ...t('Casa y tierra', 'Home and land', 'Haus und Land'), stops: [['codigos', 3], ['codigos', 5], ['tierra-y-palabra', 1], ['tierra-y-palabra', 2], ['todos-cuentan', 1], ['hoy', 4]] },
    libertad: { ...t('Libertad y derechos', 'Freedom and rights', 'Freiheit und Rechte'), stops: [['republica', 2], ['republica', 5], ['tierra-y-palabra', 3], ['tierra-y-palabra', 4], ['la-persona-primero', 1], ['hoy', 3]] },
  },
  rooms: {
    'ocupacion-haitiana': {
      say: t(
        'Antesala: la ocupación haitiana. Antes de la República hubo 22 años en que toda la isla tuvo un solo gobierno, el de Haití. Aquí no hay héroes ni villanos de cuento: hay leyes, y gente que las vivió. Unas la liberaron. Otras no las quiso.',
        'Anteroom: the Haitian occupation. Before the Republic came 22 years in which the whole island had a single government, that of Haiti. There are no storybook heroes or villains here: there are laws, and people who lived under them. Some set people free. Others they did not want.',
        'Vorraum: die haitianische Besatzung. Vor der Republik lagen 22 Jahre, in denen die ganze Insel eine einzige Regierung hatte, die von Haiti. Hier gibt es keine Helden und keine Schurken wie im Märchen, sondern Gesetze und Menschen, die mit ihnen lebten. Manche Gesetze machten frei. Andere wollte niemand.'),
      stops: [
        { piece: t('Llaves de la ciudad, sobre una bandeja', 'Keys of the city, on a tray', 'Schlüssel der Stadt, auf einem Tablett'), say: t(
          'Mire las llaves de la ciudad. El 9 de febrero de 1822, el presidente de Haití, Jean-Pierre Boyer, entra en Santo Domingo con miles de soldados, y se las entregan. No hubo batalla. Desde ese día, y hasta 1844, aquí mandan las leyes de Haití.',
          'Look at the keys of the city. On 9 February 1822 the president of Haiti, Jean-Pierre Boyer, enters Santo Domingo with thousands of soldiers, and they are handed to him. There was no battle. From that day until 1844, the laws of Haiti rule here.',
          'Sehen Sie die Schlüssel der Stadt. Am 9. Februar 1822 zieht der Präsident Haitis, Jean-Pierre Boyer, mit Tausenden Soldaten in Santo Domingo ein. Man übergibt ihm die Schlüssel, ohne eine Schlacht. Von diesem Tag an bis 1844 gelten hier die Gesetze Haitis.') },
        { piece: t('Sombrero y azada de una persona libre', 'Hat and hoe of a free person', 'Hut und Hacke eines freien Menschen'), say: t(
          'Un sombrero y una azada, bajo una palma. Boyer declara abolida la esclavitud. Unas siete mil personas quedan libres, y pueden pedir un pedazo de tierra del Estado. Para ellas, 1822 no fue una derrota. La misma fecha puede doler y también liberar.',
          'A hat and a hoe, under a palm. Boyer declares slavery abolished. About seven thousand people become free, and may ask for a piece of State land. For them, 1822 was no defeat. The same date can hurt and also set free.',
          'Ein Hut und eine Hacke, unter einer Palme. Boyer erklärt die Sklaverei für abgeschafft. Etwa siebentausend Menschen werden frei und können ein Stück Staatsland beantragen. Für sie war 1822 keine Niederlage. Ein Datum kann schmerzen und zugleich befreien.') },
        { piece: t('Estacas en un terreno comunero', 'Stakes on shared land', 'Pflöcke auf gemeinsamem Land'), say: t(
          'Aquí la tierra tenía muchos dueños, y cada uno guardaba sus acciones. Eran los terrenos comuneros. La ley haitiana del 8 de julio de 1824 los prohíbe. Casi toda la población la rechaza: le estaban midiendo la vida.',
          'Here the land had many owners, and each one kept their shares. It was called common land. The Haitian law of 8 July 1824 forbids it. Almost everyone rejects that law: their very lives were being measured out.',
          'Hier hatte das Land viele Eigentümer, und jeder bewahrte seine Anteile auf. Das haitianische Gesetz vom 8. Juli 1824 verbietet dieses gemeinsame Land. Fast alle lehnen das Gesetz ab: Man vermaß ihnen das Leben.') },
        { piece: t('Mesa de notario, con un acto en dos idiomas', 'Notary’s table, with a deed in two languages', 'Tisch eines Notars, mit einer Urkunde in zwei Sprachen'), say: t(
          'En esta mesa escribe un notario. Desde el primero de enero de 1825, el gobierno manda redactar en francés los papeles de notarios, tribunales y oficinas. Aun así, la mayoría de los actos siguió en español. La gente firmaba en el idioma en que soñaba.',
          'A notary writes at this table. From 1 January 1825 the government orders the papers of notaries, courts and offices to be written in French. Even so, most deeds stayed in Spanish. People signed in the language they dreamed in.',
          'An diesem Tisch schreibt ein Notar. Ab dem 1. Januar 1825 müssen Notare, Gerichte und Ämter auf Französisch schreiben. So will es die Regierung. Trotzdem blieben die meisten Urkunden auf Spanisch. Die Leute unterschrieben in der Sprache, in der sie träumten.') },
        { piece: t('Una vela y un papel, en la ventana', 'A candle and a paper, in the window', 'Eine Kerze und ein Blatt, im Fenster'), say: t(
          'Anochece, y en esta ventana hay una vela. El 16 de julio de 1838, Juan Pablo Duarte funda en secreto La Trinitaria. La meta: un país independiente. Pasarán casi seis años hasta el 27 de febrero de 1844. Lo que vino después está detrás de la próxima puerta.',
          'Night is falling, and a candle burns in this window. On 16 July 1838, Juan Pablo Duarte founds La Trinitaria in secret. The goal: an independent country. Almost six years will pass until 27 February 1844. What came next is behind the next door.',
          'Es wird Abend, und in diesem Fenster brennt eine Kerze. Am 16. Juli 1838 gründet Juan Pablo Duarte im Geheimen La Trinitaria. Das Ziel: ein unabhängiges Land. Bis zum 27. Februar 1844 vergehen fast sechs Jahre. Was danach kam, liegt hinter der nächsten Tür.') },
      ],
    },
    republica: {
      say: t(
        'Primera sala: nace la República. Es de noche, y el país tiene ocho meses de vida. En esta calle verá cómo se escribe una patria, cómo se pierde, y cómo se vuelve a ganar.',
        'First room: a Republic is born. It is night, and the country is eight months old. On this street you will see how a homeland is written, how it is lost, and how it is won back.',
        'Erster Saal: Eine Republik entsteht. Es ist Nacht, und das Land ist acht Monate alt. In dieser Straße sehen Sie, wie eine Heimat geschrieben wird, wie sie verloren geht und wie sie zurückgewonnen wird.'),
      stops: [
        { piece: t('Hoja de la Constitución clavada en una puerta', 'Sheet of the Constitution nailed to a door', 'Blatt der Verfassung an einer Tür'), say: t(
          'Acérquese a la puerta. Este papel es la primera Constitución dominicana, proclamada en San Cristóbal el 6 de noviembre de 1844. Sus autores miraron las de Estados Unidos, Francia y Cádiz. Desde esa noche, el que manda también tiene reglas.',
          'Come up to the door. This paper is the first Dominican Constitution, proclaimed in San Cristóbal on 6 November 1844. Its authors looked to those of the United States, France and Cádiz. From that night on, those who rule have rules too.',
          'Treten Sie an die Tür. Dieses Blatt ist die erste dominikanische Verfassung. Verkündet wurde sie am 6. November 1844 in San Cristóbal. Vorbilder waren die Verfassungen der Vereinigten Staaten, Frankreichs und die von Cádiz. Seit dieser Nacht gelten auch für die Mächtigen Regeln.') },
        { piece: t('Grilletes abiertos, de hierro', 'Open iron shackles', 'Offene eiserne Fesseln'), say: t(
          'Unos grilletes, abiertos. Aquel primer texto abolió la esclavitud para siempre. Y dijo algo más: nadie va preso sin la orden de un juez, salvo que lo agarren en el acto. Ciento ochenta años después, esa frase lo sigue cuidando a usted.',
          'A pair of shackles, open. That first text abolished slavery for ever. And it said something more: nobody goes to jail without a judge’s order, unless caught in the act. A hundred and eighty years later, that sentence still protects you.',
          'Fesseln, geöffnet. Jener erste Text schaffte die Sklaverei für immer ab. Und er sagte noch etwas: Niemand kommt ohne die Anordnung eines Richters in Haft, außer auf frischer Tat. Hundertachtzig Jahre später schützt dieser Satz Sie noch immer.') },
        { piece: t('Código Civil francés, sobre una ventana', 'French Civil Code, on a window ledge', 'Französisches Zivilgesetzbuch auf einem Fensterbrett'), say: t(
          'En la ventana hay un libro en francés. Desde 1845 rige aquí el Código Civil de Francia, en su propio idioma. Imagínese el pleito: la ley que decidía su caso estaba escrita en la lengua de otro país.',
          'On the window ledge lies a book in French. From 1845 the Civil Code of France is in force here, in its own language. Picture the lawsuit: the law that decided your case was written in the language of another country.',
          'Auf dem Fensterbrett liegt ein Buch auf Französisch. Ab 1845 gilt hier das Zivilgesetzbuch Frankreichs, in seiner eigenen Sprache. Stellen Sie sich den Prozess vor: Das Gesetz, das Ihren Fall entschied, stand in der Sprache eines anderen Landes.') },
        { piece: t('Farol de calle que se apaga', 'Street lantern going out', 'Straßenlaterne, die erlischt'), say: t(
          'Mire el farol. El 18 de marzo de 1861, Pedro Santana entrega el país a España. La República deja de existir, y su Constitución se apaga con ella. Diecisiete años había durado la luz.',
          'Look at the lantern. On 18 March 1861, Pedro Santana hands the country over to Spain. The Republic ceases to exist, and its Constitution goes out with it. The light had lasted seventeen years.',
          'Sehen Sie auf die Laterne. Am 18. März 1861 übergibt Pedro Santana das Land an Spanien. Die Republik hört auf zu bestehen, und mit ihr erlischt ihre Verfassung. So lange, ganze siebzehn Jahre, hatte das Licht gebrannt.') },
        { piece: t('Bandera dominicana, izada al amanecer', 'Dominican flag, raised at dawn', 'Dominikanische Flagge, gehisst im Morgengrauen'), say: t(
          'Amanece. Hizo falta una guerra, la de la Restauración, para que España se fuera, en julio de 1865. En noviembre, el país vuelve a tener su propia Constitución. Quédese un momento: la bandera está subiendo.',
          'Day breaks. It took a war, the War of Restoration, for Spain to leave, in July 1865. In November the country has a Constitution of its own again. Stay a moment: the flag is going up.',
          'Es wird Tag. Es brauchte einen Krieg, den der Restauration, bis Spanien im Juli 1865 abzog. Im November hat das Land wieder seine eigene Verfassung. Bleiben Sie einen Moment: Die Flagge steigt.') },
      ],
    },
    codigos: {
      say: t(
        'Segunda sala: los grandes códigos. Estamos en el muelle. De los barcos bajan mercancías, y también ideas. Aquí nacen reglas para el trabajo, la tierra y la casa, y algunas todavía están vivas.',
        'Second room: the great codes. We are at the harbour. Ships unload goods, and ideas too. Here rules are born for work, land and the home, and some of them are still alive.',
        'Zweiter Saal: die großen Gesetzbücher. Wir sind am Hafen. Von den Schiffen kommen Waren, und auch Ideen. Hier entstehen Regeln für die Arbeit, das Land und das Zuhause, und einige leben bis heute.'),
      stops: [
        { piece: t('Caja de madera con libros de leyes', 'Wooden crate of law books', 'Holzkiste mit Gesetzbüchern'), say: t(
          'Asómese a esta caja. El 17 de abril de 1884 el país hace suyo el Código Civil: el mismo texto francés, pero traducido y adaptado. Compró usted una casa, se casó, heredó: todo eso todavía pasa por ese libro.',
          'Look into this crate. On 17 April 1884 the country makes the Civil Code its own: the same French text, but translated and adapted. If you bought a house, married or inherited, all of that still goes through this book.',
          'Schauen Sie in diese Kiste. Am 17. April 1884 macht sich das Land das Zivilgesetzbuch zu eigen: derselbe französische Text, aber übersetzt und angepasst. Ein Haus kaufen, heiraten, erben: All das geht noch heute durch dieses Buch.') },
        { piece: t('Bote a medio construir', 'Half-built boat', 'Halb gebautes Boot'), say: t(
          'Este bote lo pagaron completo, y está a medio hacer. Desde 1919, cobrar un trabajo y no hacerlo se castiga. En 1951 la regla se completa por el otro lado: también se castiga al contratista que cobra la obra y no le paga a su gente.',
          'This boat was paid for in full, and it is half finished. Since 1919, taking money for a job and not doing it is punished. In 1951 the rule is completed from the other side: a contractor who is paid and does not pay the workers is punished too.',
          'Dieses Boot wurde ganz bezahlt und ist halb fertig. Seit 1919 wird bestraft, wer Geld für eine Arbeit nimmt und sie nicht macht. 1951 kommt die andere Seite dazu: Bestraft wird auch der Bauunternehmer, der kassiert und seine Leute nicht bezahlt.') },
        { piece: t('Mesa de agrimensor, con plano y brújula', 'Surveyor’s table, with map and compass', 'Tisch eines Landvermessers, mit Karte und Kompass'), say: t(
          'Un plano, una brújula, unas estacas. En julio de 1920, con militares de Estados Unidos en el poder, nace el registro de tierras. La idea es sencilla y enorme: el dueño es el que dice el título, y el Estado lo garantiza.',
          'A map, a compass, a few stakes. In July 1920, with the United States military in power, land registration is born. The idea is simple and enormous: the owner is whoever the title says, and the State guarantees it.',
          'Eine Karte, ein Kompass, einige Holzpfähle. Im Juli 1920, unter der Militärregierung der Vereinigten Staaten, entsteht das Landregister. Die Idee ist einfach und gewaltig: Eigentümer ist, wer im Titel steht, und der Staat garantiert es.') },
        { piece: t('Urna de madera para votar', 'Wooden ballot box', 'Wahlurne aus Holz'), say: t(
          'Una urna de madera. Ocho años mandaron aquí militares de Estados Unidos. Para que se fueran, se acordó votar y escribir una Constitución nueva. Es del 13 de junio de 1924. El país vuelve a decidir por sí mismo.',
          'A wooden ballot box. For eight years the United States military ruled here. For them to leave, it was agreed to vote and to write a new Constitution. It dates from 13 June 1924. The country decides for itself again.',
          'Eine Wahlurne aus Holz. Acht Jahre lang herrschte hier das Militär der Vereinigten Staaten. Damit es abzog, wurden Wahlen vereinbart, und dazu eine neue Verfassung. Sie ist vom 13. Juni 1924. Das Land entscheidet wieder selbst.') },
        { piece: t('Candado en la puerta de una casa', 'Padlock on the door of a house', 'Vorhängeschloss an einer Haustür'), say: t(
          'Este candado es una promesa. Desde 1928, una casa puede inscribirse como bien de familia, para que la familia no pierda su techo. Con los años, a muchos dueños también les cerró la puerta del préstamo. La ley de 2025 ya permite quitarlo.',
          'This padlock is a promise. Since 1928, a home can be registered as family property, so the family does not lose its roof. Over the years it also locked many owners out of a loan. The law of 2025 now lets it be removed.',
          'Dieses Schloss ist ein Versprechen. Seit 1928 kann ein Haus als Familiengut eingetragen werden, damit die Familie ihr Dach nicht verliert. Mit den Jahren versperrte es vielen Eigentümern auch den Kredit. Das Gesetz von 2025 erlaubt nun, es zu entfernen.') },
      ],
    },
    'ciudad-trujillo': {
      say: t(
        'Tercera sala. La capital lleva el nombre de un hombre: Trujillo. Es una dictadura, y aquí se habla bajito. No verá retratos. Verá papeles y muebles de oficina, porque también en ellos se lee cómo se vivía.',
        'Third room. The capital bears the name of one man: Trujillo. It is a dictatorship, and people speak softly here. You will see no portraits. You will see papers and office furniture, because they too tell how people lived.',
        'Dritter Saal. Die Hauptstadt trägt den Namen eines Mannes: Trujillo. Es ist eine Diktatur, und die Leute sprechen leise. Sie werden keine Porträts sehen. Sie sehen Papiere und Büromöbel, denn auch in ihnen liest man, wie die Menschen lebten.'),
      stops: [
        { piece: t('Máquina de escribir con una hoja a medias', 'Typewriter with a half-typed page', 'Schreibmaschine mit halb beschriebenem Blatt'), say: t(
          'Lea la hoja que quedó en la máquina. Es de 1932. Una mujer desconocida que quisiera empeñar algo tenía que llegar con un hombre que respondiera por ella. Ese párrafo tardó veintisiete años en borrarse.',
          'Read the page left in the typewriter. It is from 1932. A woman nobody knew, if she wanted to pawn something, had to come with a man who would answer for her. It took twenty-seven years to strike that paragraph out.',
          'Lesen Sie das Blatt in der Schreibmaschine. Es ist von 1932. Eine unbekannte Frau, die etwas verpfänden wollte, musste mit einem Mann kommen, der für sie bürgte. Es dauerte siebenundzwanzig Jahre, bis dieser Absatz gestrichen wurde.') },
        { piece: t('Cabina para votar, con su cortina', 'Voting booth with its curtain', 'Wahlkabine mit Vorhang'), say: t(
          'Detrás de esta cortina, el 16 de mayo de 1942, las dominicanas votan por primera vez. Ocho años antes, más de noventa y seis mil habían votado en un ensayo que no contaba. Ahora cuenta, pero dentro de una dictadura.',
          'Behind this curtain, on 16 May 1942, Dominican women vote for the first time. Eight years earlier, more than ninety-six thousand had voted in a trial that did not count. Now it counts, but inside a dictatorship.',
          'Hinter diesem Vorhang wählen am 16. Mai 1942 die Dominikanerinnen zum ersten Mal. Acht Jahre zuvor hatten mehr als sechsundneunzigtausend an einer Probewahl teilgenommen, die nicht zählte. Jetzt zählt es, aber in einer Diktatur.') },
        { piece: t('Libros del Registro Civil', 'Books of the Civil Registry', 'Bücher des Standesamts'), say: t(
          'Nacer, casarse, separarse, morir: una vida entera, en renglones. Estos libros del Registro Civil siguieron la misma ley desde 1944 durante casi ochenta años. En algún libro así están sus abuelos.',
          'To be born, to marry, to part, to die: a whole life, in lines of ink. These civil registry books followed the same law from 1944 for almost eighty years. Your grandparents may well be in a book like this.',
          'Geboren werden, heiraten, sich trennen, sterben: ein ganzes Leben in Zeilen. Diese Bücher des Standesamts folgten seit 1944 fast achtzig Jahre lang demselben Gesetz. In einem solchen Buch stehen vielleicht Ihre Großeltern.') },
        { piece: t('Dos sillas de niño, de distinto tamaño', 'Two children’s chairs of different size', 'Zwei Kinderstühle, verschieden groß'), say: t(
          'Aquí hay dos sillas, para dos hijos del mismo padre. En 1945, al hijo nacido fuera del matrimonio le tocaba la mitad de la herencia que a cada hermano del matrimonio. Las sillas no quedaron iguales hasta 2003.',
          'Two chairs for two children of the same father. In 1945, a child born outside the marriage got half the inheritance of each brother or sister born inside it. The chairs were not made equal until 2003.',
          'Zwei Stühle für zwei Kinder desselben Vaters. 1945 bekam das außerhalb der Ehe geborene Kind die Hälfte dessen, was jedes Kind aus der Ehe erbte. Erst 2003 wurden die Stühle gleich groß.') },
        { piece: t('Reloj de control del trabajo y Código de 1951', 'Work time clock and the Code of 1951', 'Stechuhr und Arbeitsgesetzbuch von 1951'), say: t(
          'El reloj marcaba la entrada y la salida. El primer Código de Trabajo del país llega en 1951. Durante cuarenta años le fueron colgando leyes sueltas, una detrás de otra. En la sala cinco verá en qué terminó.',
          'The clock marked when you came and when you left. In 1951 the country’s first Labour Code arrives. For forty years, separate laws were hung on it, one after another. In room five you will see how that ended.',
          'Die Uhr hielt fest, wann man kam und ging. 1951 kommt das erste Arbeitsgesetzbuch des Landes. Vierzig Jahre lang hängte man ein Gesetz nach dem anderen daran. Wie das ausging, sehen Sie im fünften Saal.') },
      ],
    },
    'tierra-y-palabra': {
      say: t(
        'Cuarta sala: tierra y palabra. Se acabó la dictadura, y amanece en el campo. En un solo año, 1962, la ley habla del agua, de la tierra y de la palabra libre. Respire: huele a tierra mojada.',
        'Fourth room: land and word. The dictatorship is over, and the sun rises over the fields. In a single year, 1962, the law speaks of water, of land and of free speech. Breathe in: it smells of wet earth.',
        'Vierter Saal: Land und Wort. Die Diktatur ist vorbei, und auf dem Land wird es Tag. In einem einzigen Jahr, 1962, spricht das Gesetz vom Wasser, vom Boden und vom freien Wort. Atmen Sie ein: Es riecht nach nasser Erde.'),
      stops: [
        { piece: t('Compuerta de un canal de riego', 'Sluice gate of an irrigation canal', 'Schleuse eines Bewässerungskanals'), say: t(
          'Esta compuerta abre y cierra el agua. La ley de marzo de 1962 decide cómo se reparte la del río, la del canal y la del pozo. Y lo increíble es que, mientras el Congreso termina una nueva, esa ley de 1962 sigue mandando.',
          'This gate opens and closes the water. The law of March 1962 decides how it is shared, from river, canal and well. And the remarkable thing is that, while Congress finishes a new one, that law of 1962 still rules.',
          'Dieses Tor öffnet und schließt das Wasser. Das Gesetz vom März 1962 bestimmt, wie es verteilt wird: aus Fluss, Kanal und Brunnen. Und das Erstaunliche: Während der Kongress an einem neuen arbeitet, gilt dieses Gesetz von 1962 noch immer.') },
        { piece: t('Sombrero y título de una parcela', 'Hat and the title to a plot', 'Hut und Urkunde einer Parzelle'), say: t(
          'Un sombrero y un papel sobre la mesa. El 27 de abril de 1962 el Estado empieza a repartir su tierra a familias campesinas. Hubo que esperar treinta y cinco años para que la mujer del campo pudiera recibir parcela igual que el hombre.',
          'A hat and a paper on the table. On 27 April 1962 the State starts handing out its land to farming families. It took another thirty-five years before a woman of the fields could receive a plot just as a man could.',
          'Ein Hut und ein Papier auf dem Tisch. Am 27. April 1962 beginnt der Staat, sein Land an Bauernfamilien zu verteilen. Weitere fünfunddreißig Jahre dauerte es, bis eine Frau vom Land eine Parzelle bekommen konnte wie ein Mann.') },
        { piece: t('Periódico y radio de mesa', 'Newspaper and table radio', 'Zeitung und Tischradio'), say: t(
          'Un periódico y un radio. En diciembre de 1962 una ley prohíbe que el gobierno revise antes lo que se va a publicar. En 2016, el Tribunal Constitucional quitó también las penas especiales por criticar a los funcionarios.',
          'A newspaper and a radio. In December 1962 a law bans the government from checking beforehand what will be published. In 2016 the Constitutional Court also struck down the special penalties for criticising officials.',
          'Eine Zeitung und ein Radio. Im Dezember 1962 verbietet ein Gesetz der Regierung, vorher zu prüfen, was erscheint. 2016 strich das Verfassungsgericht auch die besonderen Strafen für Kritik an Amtsträgern.') },
        { piece: t('Almanaque de 1963', 'Calendar of 1963', 'Kalender von 1963'), say: t(
          'Cuente las hojas: de abril a septiembre. Eso duró la Constitución de 1963, con Juan Bosch de presidente. Un golpe de Estado la tumbó. En abril de 1965, civiles y militares se levantaron para que volviera.',
          'Count the pages: from April to September. That is how long the Constitution of 1963 lasted, with Juan Bosch as president. A coup brought it down. In April 1965, civilians and soldiers rose up to bring it back.',
          'Zählen Sie die Blätter: von April bis September. So lange hielt die Verfassung von 1963, mit Juan Bosch als Präsident. Ein Staatsstreich stürzte sie. Im April 1965 erhoben sich Zivilisten und Militärs, um sie zurückzuholen.') },
        { piece: t('Bombillo apagado y lámpara de gas', 'Dead light bulb and an oil lamp', 'Erloschene Glühbirne und Öllampe'), say: t(
          'Se fue la luz. ¿Le suena? En los años setenta empieza una crisis larga: el petróleo sube, faltan plantas y la energía se pierde en los cables. La ley que organiza todo el sector tardó hasta 2001. La lámpara, mientras tanto, seguía ahí.',
          'The power is out. Sound familiar? In the nineteen seventies a long crisis begins: oil prices rise, plants are lacking and energy leaks away in the wires. The law that organises the whole sector took until 2001. The lamp, meanwhile, stayed.',
          'Der Strom ist weg. Kommt Ihnen das bekannt vor? In den siebziger Jahren beginnt eine lange Krise: Das Öl wird teurer, Kraftwerke fehlen, und Energie geht in den Leitungen verloren. Das Gesetz für den ganzen Bereich kam erst 2001. Die Lampe blieb so lange stehen.') },
      ],
    },
    'trabajo-y-escuela': {
      say: t(
        'Quinta sala: trabajo y escuela. La ciudad crece hacia arriba, y todo está en obra. También las leyes: entre la mezcla y los bloques se construyen el oficio, el salario y la clase de cada mañana.',
        'Fifth room: work and school. The city grows upwards, and everything is under construction. The laws too: among cement and blocks, they are building the trade, the wage and the lesson of every morning.',
        'Fünfter Saal: Arbeit und Schule. Die Stadt wächst in die Höhe, und alles ist im Bau. Auch die Gesetze: Zwischen Zement und Steinen entstehen der Beruf, der Lohn und der Unterricht jedes Morgens.'),
      stops: [
        { piece: t('Mesa de taller con herramientas', 'Workshop table with tools', 'Werkstatttisch mit Werkzeug'), say: t(
          'Con estas herramientas se aprende un oficio. En enero de 1980 el Congreso aprueba la ley que crea el Infotep, y lo pagan en gran parte las empresas, con el uno por ciento de los sueldos. Detrás de cada curso hay una ley.',
          'With tools like these you learn a trade. In January 1980 Congress passes the law that creates Infotep, funded largely by companies with one per cent of wages. Behind every course there is a law.',
          'Mit solchem Werkzeug lernt man einen Beruf. Im Januar 1980 verabschiedet der Kongress das Gesetz, das das Infotep schafft. Bezahlt wird es zum großen Teil von den Firmen, mit einem Prozent der Löhne. Hinter jedem Kurs steht ein Gesetz.') },
        { piece: t('Casco de obra', 'Builder’s hard hat', 'Bauhelm'), say: t(
          'El casco protege la cabeza. ¿Y quién protege la vejez del que construye? Desde el 4 de marzo de 1986, el uno por ciento del valor de las obras va a un fondo para los trabajadores de la construcción.',
          'The hard hat protects the head. But who looks after the builders themselves? Since 4 March 1986, one per cent of the value of building works goes into a fund for construction workers.',
          'Der Helm schützt den Kopf. Und wer kümmert sich um die Menschen, die bauen? Seit dem 4. März 1986 geht ein Prozent vom Wert der Bauarbeiten in einen Fonds für die Bauarbeiter.') },
        { piece: t('Planos de obra y Código de Trabajo', 'Building plans and the Labour Code', 'Baupläne und Arbeitsgesetzbuch'), say: t(
          'Aquí está la respuesta de la sala tres. El 29 de mayo de 1992, un solo libro reemplaza el código de 1951 y decenas de leyes sueltas. Es el Código de Trabajo de hoy. Sus catorce días de vacaciones se escribieron en 1997.',
          'Here is the answer from room three. On 29 May 1992, a single book replaces the code of 1951 and dozens of separate laws. It is today’s Labour Code. Its fourteen days of holiday were written in 1997.',
          'Hier ist die Antwort aus Saal drei. Ab dem 29. Mai 1992 gilt ein einziges Buch. Es ersetzt das Gesetzbuch von 1951 und Dutzende einzelner Gesetze. Es ist das heutige Arbeitsgesetzbuch. Die vierzehn Urlaubstage stehen seit 1997 darin.') },
        { piece: t('Cédula vieja, carné electoral y cédula única', 'Old ID, voter card and the single ID card', 'Alter Ausweis, Wählerausweis und der gemeinsame Ausweis'), say: t(
          'Dos papeles viejos y uno nuevo. Hasta 1992 el dominicano cargaba la cédula y, aparte, el carné para votar. Una ley los juntó. Y la historia sigue en su bolsillo: en abril de 2026 empezó a entregarse la cédula con chip.',
          'Two old papers and a new one. Until 1992 Dominicans carried an ID card and, separately, a card to vote. One law joined them. And the story goes on in your pocket: in April 2026 the ID card with a chip began to arrive.',
          'Zwei alte Papiere und ein neues. Bis 1992 trugen die Dominikaner den Personalausweis und dazu einen Wählerausweis bei sich. Ein Gesetz machte daraus einen. Und die Geschichte geht in Ihrer Tasche weiter: Seit April 2026 gibt es den Ausweis mit Chip.') },
        { piece: t('Pizarra de escuela', 'School blackboard', 'Schultafel'), say: t(
          'Un número en la pizarra: cuatro por ciento. Lo escribió la Ley de Educación de 1997, como lo mínimo que hay que invertir en la escuela. Y puso otra cosa por escrito: la escuela es para todo el que vive aquí, y la pública es gratis.',
          'A number on the blackboard: four per cent. The Education Law of 1997 wrote it, as the least that must be invested in schools. And it put something else in writing: school is for everyone who lives here, and public school is free.',
          'Eine Zahl an der Tafel: vier Prozent. Das Bildungsgesetz von 1997 schrieb sie fest, als das Mindeste, was in die Schule fließen muss. Und es hielt noch etwas fest: Die Schule ist für alle da, die hier leben, und die öffentliche ist kostenlos.') },
      ],
    },
    'todos-cuentan': {
      say: t(
        'Sexta sala: todos cuentan. Cambia el siglo, y la ley mira a quien antes no miraba: al niño, al enfermo, al que compra, hasta al árbol del patio. Oiga la escuela: aquí caben todos.',
        'Sixth room: everyone counts. The century turns, and the law looks at those it had not looked at before: the child, the sick, the shopper, even the tree in the yard. Listen to the school: there is room for all.',
        'Sechster Saal: Alle zählen. Das Jahrhundert wechselt, und das Gesetz sieht, wen es vorher nicht sah: das Kind, die Kranken, die Kunden, sogar den Baum im Hof. Hören Sie die Schule: Hier ist Platz für alle.'),
      stops: [
        { piece: t('Arbolito recién sembrado', 'Newly planted sapling', 'Frisch gepflanztes Bäumchen'), say: t(
          'Un arbolito, su estaca y un poco de agua. Una ley lo cuida, a él y al río, al suelo y al aire. Es del 18 de agosto de 2000. De esa ley nació el ministerio que hoy conocemos como Medio Ambiente.',
          'A sapling, its stake and a little water. Since 18 August 2000 there is a law for it, and for the river, the soil and the air. From that law came the ministry we know today as the Environment Ministry.',
          'Ein Bäumchen, sein Pfahl und etwas Wasser. Seit dem 18. August 2000 gibt es ein Gesetz für es, und für den Fluss, den Boden und die Luft. Aus diesem Gesetz entstand das heutige Umweltministerium.') },
        { piece: t('Botiquín de primeros auxilios', 'First-aid box', 'Verbandskasten'), say: t(
          'El botiquín alcanza para un rasguño. Para lo grande, el 9 de mayo de 2001 nace la seguridad social: pensión para la vejez, seguro de salud para la familia y un seguro para el que se accidenta trabajando.',
          'The first-aid box is enough for a scratch. For the big things, social security is born on 9 May 2001: a pension for old age, health insurance for the family and cover for anyone injured at work.',
          'Der Verbandskasten reicht für einen Kratzer. Für das Große entsteht am 9. Mai 2001 die Sozialversicherung: eine Rente fürs Alter, eine Krankenversicherung für die Familie und ein Schutz für alle, die bei der Arbeit verunglücken.') },
        { piece: t('Tres mochilas en un banco', 'Three backpacks on a bench', 'Drei Rucksäcke auf einer Bank'), say: t(
          'Tres mochilas iguales. ¿Recuerda las dos sillas de la sala tres? Aquí se arregla. El Código de 2003 dice que todos los hijos son iguales, también a la hora de heredar, y protege a todo el que no ha cumplido dieciocho años.',
          'Three backpacks, all alike. Remember the two chairs in room three? Here it is put right. The Code of 2003 says that all children are equal, also when they inherit, and it protects everyone under eighteen.',
          'Drei gleiche Rucksäcke. Erinnern Sie sich an die zwei Stühle in Saal drei? Hier wird es in Ordnung gebracht. Das Gesetzbuch von 2003 sagt, dass alle Kinder gleich sind, auch beim Erben, und es schützt alle unter achtzehn Jahren.') },
        { piece: t('Balanza de un colmado', 'Scale of a corner shop', 'Waage eines Colmado'), say: t(
          'La balanza del colmado. Quien compra una libra tiene derecho a una libra. Desde el 9 de septiembre de 2005, el que compra tiene su propia ley y una oficina que oye sus quejas: Pro Consumidor.',
          'The scale of the corner shop. Whoever buys a pound has a right to a pound. Since 9 September 2005, shoppers have their own law and an office that hears their complaints: Pro Consumidor.',
          'Die Waage im Colmado, dem Laden an der Ecke. Wer ein Pfund kauft, hat Anspruch auf ein Pfund. Seit dem 9. September 2005 haben Käufer ihr eigenes Gesetz und eine Stelle, die ihre Beschwerden anhört: Pro Consumidor.') },
        { piece: t('Acta de nacimiento sobre un pupitre', 'Birth certificate on a school desk', 'Geburtsurkunde auf einem Schulpult'), say: t(
          'Un nombre escrito en un acta. Muchos niños no la tenían, y declararlos tarde era un lío de papeles. En 2007 una ley abrió, por tres años, un camino fácil y gratis. Hoy, todo nacimiento en el país se registra sin costo.',
          'A name written on a birth certificate. Many children had none, and registering them late meant piles of paperwork. In 2007 a law opened an easy, free path for three years. Today, every birth in the country is registered at no cost.',
          'Ein Name auf einer Geburtsurkunde. Viele Kinder hatten keine, und sie spät anzumelden war ein Papierkrieg. 2007 öffnete ein Gesetz für drei Jahre einen einfachen, kostenlosen Weg. Heute wird jede Geburt im Land kostenlos eingetragen.') },
      ],
    },
    'la-persona-primero': {
      say: t(
        'Séptima sala: la persona primero. Los arcos están abiertos y no hay portero. En estos años la ley cambia de lado: ya no habla solo de lo que usted debe, sino de lo que se le debe a usted.',
        'Seventh room: people first. The arches are open and there is no doorman. In these years the law changes sides: it no longer speaks only of what you owe, but of what is owed to you.',
        'Siebter Saal: der Mensch zuerst. Die Bögen stehen offen, und es gibt keinen Pförtner. In diesen Jahren wechselt das Gesetz die Seite: Es spricht nicht mehr nur von dem, was Sie schulden, sondern von dem, was man Ihnen schuldet.'),
      stops: [
        { piece: t('Constitución de 2010, abierta en un atril', 'Constitution of 2010, open on a stand', 'Verfassung von 2010, offen auf einem Pult'), say: t(
          'Esta Constitución está abierta, y a la altura de sus ojos. Se proclamó el 26 de enero de 2010, y define al país como un Estado Social y Democrático de Derecho. En palabras de la calle: el Estado está para servirle.',
          'This Constitution lies open, at the height of your eyes. It was proclaimed on 26 January 2010, and it defines the country as a social and democratic State under the rule of law. In plain words: the State is there to serve you.',
          'Diese Verfassung liegt offen, auf der Höhe Ihrer Augen. Sie wurde am 26. Januar 2010 verkündet und bezeichnet das Land als sozialen und demokratischen Rechtsstaat. In einfachen Worten: Der Staat ist dazu da, Ihnen zu dienen.') },
        { piece: t('Silla vacía ante una mesa', 'Empty chair before a table', 'Leerer Stuhl vor einem Tisch'), say: t(
          'Una silla vacía, con su nombre. Desde el 13 de junio de 2011 una ley organiza el Tribunal Constitucional y los caminos para defender sus derechos. Uno se llama amparo, y pedirlo no cuesta nada.',
          'An empty chair, with your name on it. Since 13 June 2011 a law organises the Constitutional Court and the ways to defend your rights. One of them is called amparo, and asking for it costs nothing.',
          'Ein leerer Stuhl, für Sie. Seit dem 13. Juni 2011 regelt ein Gesetz das Verfassungsgericht und die Wege, Ihre Rechte zu verteidigen. Einer davon heißt Amparo, und ihn zu beantragen kostet nichts.') },
        { piece: t('Plato de agua para los animales', 'Water bowl for animals', 'Wassernapf für Tiere'), say: t(
          'Un plato de agua en la entrada de un tribunal. Desde 1946 había castigo para quien maltrataba a un animal, pero aquella ley se quedó vieja. La del 9 de agosto de 2012 la reemplaza. El perro que lo acompaña está de acuerdo.',
          'A bowl of water at the entrance of a court. Since 1946 there had been a penalty for mistreating an animal, but that law had grown old. The one of 9 August 2012 replaces it. The dog beside you agrees.',
          'Ein Wassernapf am Eingang eines Gerichts. Seit 1946 gab es eine Strafe für Tierquälerei, doch jenes Gesetz war alt geworden. Das neue Gesetz vom 9. August 2012 ersetzt es. Der Hund neben Ihnen ist einverstanden.') },
        { piece: t('Rampa con pasamanos', 'Ramp with handrails', 'Rampe mit Handlauf'), say: t(
          'Una rampa parece poca cosa. Pregúntele a quien llega en silla de ruedas. La ley del 15 de enero de 2013 reconoce la igualdad de las personas con discapacidad, con cuotas de empleo y de vivienda. Entrar es el primer derecho.',
          'A ramp seems a small thing. Ask someone who arrives in a wheelchair. The law of 15 January 2013 recognises equality for people with disabilities, with quotas for jobs and housing. Getting in is the first right.',
          'Eine Rampe scheint wenig. Fragen Sie jemanden, der im Rollstuhl kommt. Das Gesetz vom 15. Januar 2013 erkennt die Gleichheit von Menschen mit Behinderung an, mit Quoten für Arbeit und Wohnen. Das erste Recht ist, hineinzukommen.') },
        { piece: t('Archivador con su llave', 'Filing cabinet with its key', 'Aktenschrank mit Schlüssel'), say: t(
          'Su nombre, su teléfono, su dirección: todo eso estaba en venta. En diciembre de 2013 una ley protege los datos de cada persona. Mire la llave del archivador: la tiene usted.',
          'Your name, your phone number, your address: all of it was for sale. In December 2013 a law protects every person’s data. Look at the key of the cabinet: it is in your hands.',
          'Ihr Name, Ihre Telefonnummer, Ihre Adresse: All das stand zum Verkauf. Im Dezember 2013 schützt ein Gesetz die Daten jeder Person. Sehen Sie den Schlüssel am Schrank: Er gehört Ihnen.') },
      ],
    },
    hoy: {
      say: t(
        'Última sala: hoy. Esta azotea no está en los libros todavía. Suena una guitarra, los vecinos bailan, y abajo la ciudad está encendida. Lo que va a ver pasó hace muy poco, y parte está pasando ahora.',
        'Last room: today. This rooftop is not in the history books yet. A guitar plays, neighbours dance, and below, the city is lit. What you are about to see happened very recently, and some of it is happening now.',
        'Letzter Saal: heute. Diese Dachterrasse steht noch in keinem Geschichtsbuch. Eine Gitarre spielt, die Nachbarn tanzen, und unten leuchtet die Stadt. Was Sie gleich sehen, ist erst vor Kurzem geschehen, und manches geschieht gerade jetzt.'),
      stops: [
        { piece: t('Zafacones para separar la basura', 'Bins for sorting rubbish', 'Tonnen zur Mülltrennung'), say: t(
          'Tres zafacones. Hasta 2020 la basura no tenía ley propia, con vertederos a cielo abierto por todas partes. La ley de ese año quiso ponerla en orden, y se ha ido corrigiendo: en 2025 y otra vez en 2026.',
          'Three bins. Until 2020 rubbish had no law of its own, and there were open-air dumps everywhere. That year’s law set out to put it in order, and it has been corrected since: in 2025 and again in 2026.',
          'Drei Tonnen. Bis 2020 hatte der Müll kein eigenes Gesetz, und überall gab es offene Müllkippen. Das Gesetz jenes Jahres sollte Ordnung schaffen, und es wurde seither nachgebessert: 2025 und noch einmal 2026.') },
        { piece: t('Columpio y pelota', 'Swing and ball', 'Schaukel und Ball'), say: t(
          'Un columpio y una pelota. En 2014, una encuesta encontró que más de una de cada tres mujeres jóvenes se había casado o unido antes de los dieciocho. Desde el 6 de enero de 2021, ningún menor de dieciocho puede casarse. Sin excepciones.',
          'A swing and a ball. In 2014 a survey found that more than one in three young women had married or moved in with a partner before eighteen. Since 6 January 2021, no one under eighteen can marry. No exceptions.',
          'Eine Schaukel und ein Ball. 2014 ergab eine Umfrage, dass mehr als jede dritte junge Frau vor achtzehn geheiratet hatte oder mit einem Partner zusammengezogen war. Seit dem 6. Januar 2021 darf niemand unter achtzehn heiraten. Ohne Ausnahme.') },
        { piece: t('Constitución de 2024', 'Constitution of 2024', 'Verfassung von 2024'), say: t(
          'El papel de la primera puerta, ciento ochenta años después. Esta Constitución se proclamó el 27 de octubre de 2024, y es la que rige hoy. Prohíbe que una reforma cambie las reglas para elegir al presidente.',
          'The paper from the first door, a hundred and eighty years later. This Constitution was proclaimed on 27 October 2024, and it is the one in force today. It forbids any amendment from changing the rules for electing the president.',
          'Das Blatt von der ersten Tür, hundertachtzig Jahre später. Diese Verfassung wurde am 27. Oktober 2024 verkündet und gilt heute. Sie verbietet, dass eine Reform die Regeln für die Wahl des Präsidenten ändert.') },
        { piece: t('Llave sobre un contrato de alquiler', 'Key on a rental contract', 'Schlüssel auf einem Mietvertrag'), say: t(
          'Una llave y un contrato. Hasta hace poco, el alquiler se regía por normas de 1955 y de 1959. El 14 de agosto de 2025 llega una sola ley para el depósito, los aumentos y el desalojo. Y a nadie lo sacan sin un juez.',
          'A key and a contract. Until recently, renting was governed by rules from 1955 and 1959. On 14 August 2025 comes a single law for the deposit, the increases and eviction. And nobody is put out without a judge.',
          'Ein Schlüssel und ein Vertrag. Regeln von 1955 und 1959 galten bis vor Kurzem für die Miete. Am 14. August 2025 kommt ein einziges Gesetz für Kaution, Erhöhungen und Räumung. Und niemand wird ohne Richter vor die Tür gesetzt.') },
        { piece: t('Teléfono encendido', 'Lit phone', 'Leuchtendes Telefon'), say: t(
          'La última pieza cabe en su bolsillo. Una ley de noviembre de 2026 hace que el trámite digital sea la regla en la justicia, y le guarda el derecho a ir en persona. Toque el teléfono y dígale en qué año nació: le mostrará su propia historia.',
          'The last piece fits in your pocket. A law of November 2026 makes digital filing the rule in the courts, and keeps your right to go in person. Touch the phone and tell it the year you were born: it will show you your own history.',
          'Das letzte Stück passt in Ihre Tasche. Ein Gesetz vom November 2026 macht den digitalen Weg in der Justiz zur Regel und lässt Ihnen das Recht, persönlich hinzugehen. Tippen Sie auf das Telefon und sagen Sie ihm Ihr Geburtsjahr: Es zeigt Ihnen Ihre eigene Geschichte.') },
      ],
    },
  },
};
