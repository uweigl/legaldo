// The 3D walk (/leyes/historia/camino): for each era of config/law-eras.js, the moments one passes (law and year; `n` when
// a law has several in that year) in the order they stand along the way, and what Leo says. The facts on the cards are the
// `history` lines of the laws, never written here; Leo only points at what one sees. Order = the stops of
// scripts/camino/<id>.py: change both. `place` names the scene for whoever reads instead of walking.
const t = (es, en, de) => ({ es, en, de });
module.exports = {
  'ocupacion-haitiana': {
    place: t('Una calle colonial, la puerta de la ciudad y el campo', 'A colonial street, the city gate and the fields', 'Eine Kolonialstraße, das Stadttor und die Felder'),
    hello: t('Febrero de 1822. La ciudad amanece callada. Venga, le muestro.', 'February 1822. The city wakes up quiet. Come, let me show you.', 'Februar 1822. Die Stadt erwacht still. Kommen Sie, ich zeige es Ihnen.'),
    stops: [
      { law: 'constitucion-dominicana', year: 1822, n: 0, say: t('Las llaves de la ciudad, en una bandeja. Hoy cambian de dueño.', 'The keys of the city, on a tray. Today they change hands.', 'Die Schlüssel der Stadt, auf einem Tablett. Heute wechseln sie die Hand.') },
      { law: 'constitucion-dominicana', year: 1822, n: 1, say: t('Un sombrero y una azada. Desde hoy, el trabajo es de quien los usa.', 'A hat and a hoe. From today, the work belongs to whoever uses them.', 'Ein Hut und eine Hacke. Ab heute gehört die Arbeit denen, die sie tun.') },
      { law: 'ley-108-05-registro-inmobiliario', year: 1824, say: t('Esta tierra era de muchos. La ley quiere ponerle estacas.', 'This land belonged to many. The law wants to stake it out.', 'Dieses Land gehörte vielen. Das Gesetz will es abstecken.') },
      { law: 'ley-140-15-notariado', year: 1825, say: t('Dos papeles, dos idiomas. La orden dice: en francés.', 'Two papers, two languages. The order says French.', 'Zwei Blätter, zwei Sprachen. Die Vorschrift sagt: Französisch.') },
      { law: 'constitucion-dominicana', year: 1838, say: t('Baje la voz: aquí dentro están soñando un país.', 'Lower your voice: in here they are dreaming up a country.', 'Leise bitte: Da drinnen erträumt man sich ein Land.') },
    ],
  },
  republica: {
    place: t('Una calle colonial de noche, con un farol', 'A colonial street at night, lit by a lantern', 'Eine Kolonialstraße bei Nacht, mit einer Laterne'),
    hello: t('Buenas noches. Es 1844 y yo llevo la luz: venga conmigo.', 'Good evening. It is 1844 and I carry the light: come with me.', 'Guten Abend. Es ist 1844, und ich trage das Licht: Kommen Sie mit.'),
    stops: [
      { law: 'constitucion-dominicana', year: 1844, n: 1, say: t('Ese papel en la puerta es la primera Constitución.', 'That paper on the door is the first Constitution.', 'Das Blatt an der Tür ist die erste Verfassung.') },
      { law: 'constitucion-dominicana', year: 1844, n: 2, say: t('Estos grilletes ya no le cierran a nadie.', 'These shackles no longer close on anyone.', 'Diese Fesseln schließen sich um niemanden mehr.') },
      { law: 'ley-544-14-derecho-internacional-privado', year: 1845, say: t('El libro de la ventana habla francés. Y mandaba aquí.', 'The book in the window speaks French. And it ruled here.', 'Das Buch im Fenster spricht Französisch. Und es galt hier.') },
      { law: 'constitucion-dominicana', year: 1861, say: t('1861. Mire el farol: se queda sin luz, y el país sin República.', '1861. Look at the lantern: it loses its light, and the country its Republic.', '1861. Sehen Sie die Laterne: Sie erlischt, und mit ihr die Republik.') },
      { law: 'constitucion-dominicana', year: 1865, say: t('1865. Amanece, y la bandera vuelve a subir.', '1865. Day breaks, and the flag goes up again.', '1865. Es wird Tag, und die Flagge steigt wieder.') },
    ],
  },
  codigos: {
    place: t('El muelle, con un barco que descarga', 'The harbour, with a ship unloading', 'Der Hafen, wo ein Schiff entladen wird'),
    hello: t('Huele a sal y a madera. En este barco no viene solo mercancía.', 'It smells of salt and wood. This ship brings more than goods.', 'Es riecht nach Salz und Holz. Dieses Schiff bringt nicht nur Waren.'),
    stops: [
      { law: 'codigo-civil', year: 1884, say: t('Abra esa caja: no trae telas, trae leyes.', 'Open that crate: it holds no cloth, it holds laws.', 'Öffnen Sie die Kiste: Darin ist kein Stoff, darin sind Gesetze.') },
      { law: 'ley-3143-trabajo-realizado-y-no-pagado', year: 1919, say: t('El bote está cobrado y a medio hacer. Eso ya tiene castigo.', 'The boat is paid for and half built. Now that has a penalty.', 'Das Boot ist bezahlt und halb gebaut. Dafür gibt es jetzt eine Strafe.') },
      { law: 'ley-108-05-registro-inmobiliario', year: 1920, say: t('Con este plano y esta brújula, la tierra empieza a tener dueño escrito.', 'With this map and compass, land starts to have its owner in writing.', 'Mit Karte und Kompass bekommt das Land einen Eigentümer auf Papier.') },
      { law: 'constitucion-dominicana', year: 1924, say: t('Ocho años esperando esta urna.', 'Eight years waiting for this ballot box.', 'Acht Jahre Warten auf diese Wahlurne.') },
      { law: 'ley-82-25-bien-de-familia', year: 1928, say: t('Ese candado no encierra: cuida el techo de una familia.', 'That padlock locks nobody in: it guards a family’s roof.', 'Dieses Schloss sperrt niemanden ein: Es schützt das Dach einer Familie.') },
    ],
  },
  'ciudad-trujillo': {
    place: t('Una oficina del Estado en penumbra', 'A dim government office', 'Ein halbdunkles Amt'),
    hello: t('Aquí se habla bajito. Mire los papeles: ellos cuentan.', 'People speak softly here. Look at the papers: they talk.', 'Hier spricht man leise. Sehen Sie auf die Papiere: Sie erzählen.'),
    stops: [
      { law: 'ley-387-casas-de-empeno', year: 1932, say: t('La máquina se quedó a media página. Lea lo que esa ley pedía a una mujer.', 'The typewriter stopped mid-page. Read what that law asked of a woman.', 'Die Schreibmaschine blieb mitten auf der Seite stehen. Lesen Sie, was dieses Gesetz von einer Frau verlangte.') },
      { law: 'constitucion-dominicana', year: 1942, say: t('Ella vota por primera vez. Elegir de verdad costaría más años.', 'She votes for the first time. Truly choosing would take more years.', 'Sie wählt zum ersten Mal. Wirklich zu wählen dauerte noch Jahre.') },
      { law: 'ley-659-actos-del-estado-civil', year: 1944, say: t('Toda una vida cabe en estos libros.', 'A whole life fits in these books.', 'Ein ganzes Leben passt in diese Bücher.') },
      { law: 'ley-985-filiacion', year: 1945, say: t('Dos sillas, dos hijos. Y no son del mismo tamaño.', 'Two chairs, two children. And they are not the same size.', 'Zwei Stühle, zwei Kinder. Und sie sind nicht gleich groß.') },
      { law: 'ley-16-92-codigo-de-trabajo', year: 1951, say: t('El reloj del trabajo ya tiene su primer Código.', 'The work clock now has its first Code.', 'Die Arbeitsuhr hat jetzt ihr erstes Gesetzbuch.') },
    ],
  },
  'tierra-y-palabra': {
    place: t('Un campo al amanecer, con su casita', 'A farm at sunrise, with its little house', 'Ein Feld bei Sonnenaufgang, mit seinem Häuschen'),
    hello: t('Canta el gallo. Camine despacio, que la tierra está mojada.', 'The rooster crows. Walk slowly, the ground is wet.', 'Der Hahn kräht. Gehen Sie langsam, der Boden ist nass.'),
    stops: [
      { law: 'ley-5852-dominio-de-aguas', year: 1962, say: t('Agua para todos los conucos: alguien tiene que repartirla.', 'Water for every plot: someone has to share it out.', 'Wasser für alle Felder: Jemand muss es verteilen.') },
      { law: 'ley-5879-reforma-agraria', year: 1962, say: t('En esa mesa hay un sombrero y un papel. El papel dice: tierra.', 'On that table there is a hat and a paper. The paper says: land.', 'Auf dem Tisch liegen ein Hut und ein Papier. Darauf steht: Land.') },
      { law: 'ley-6132-expresion-del-pensamiento', year: 1962, say: t('Un periódico y un radio, sin pedir permiso.', 'A newspaper and a radio, without asking permission.', 'Eine Zeitung und ein Radio, ohne um Erlaubnis zu fragen.') },
      { law: 'constitucion-dominicana', year: 1963, say: t('Cinco hojas del almanaque: eso duró.', 'Five pages of the calendar: that is how long it lasted.', 'Fünf Kalenderblätter: So lange hielt sie.') },
      { law: 'ley-125-01-electricidad', year: 1970, say: t('¡Se fue la luz! Menos mal que queda la lámpara.', 'The power is out! Good thing there is a lamp.', 'Der Strom ist weg! Zum Glück gibt es die Lampe.') },
    ],
  },
  'trabajo-y-escuela': {
    place: t('Una obra en una ciudad que crece', 'A building site in a growing city', 'Eine Baustelle in einer wachsenden Stadt'),
    hello: t('Cuidado con la varilla. Aquí se levanta un país con las manos.', 'Mind the steel bars. Here a country is built by hand.', 'Vorsicht, Stahl! Hier wird ein Land mit den Händen gebaut.'),
    stops: [
      { law: 'ley-116-80-infotep', year: 1980, say: t('Un oficio se aprende con herramientas y alguien que enseñe.', 'A trade takes tools and someone to teach it.', 'Ein Handwerk braucht Werkzeug und jemanden, der es lehrt.') },
      { law: 'ley-6-86-fondo-trabajadores-de-la-construccion', year: 1986, say: t('El casco es del que construye. Y un 1 % también.', 'The hard hat belongs to the builder. So does 1 %.', 'Der Helm gehört dem, der baut. Und 1 % auch.') },
      { law: 'ley-16-92-codigo-de-trabajo', year: 1992, say: t('Entre la mezcla y los planos: el Código de hoy.', 'Between the cement and the plans: today’s Code.', 'Zwischen Zement und Plänen: das heutige Gesetzbuch.') },
      { law: 'ley-8-92-cedula', year: 1992, say: t('Antes, dos carnés en el bolsillo. Ahora, uno.', 'Two cards in the pocket before. Now, one.', 'Früher zwei Ausweise in der Tasche. Jetzt einer.') },
      { law: 'ley-66-97-educacion', year: 1997, say: t('Detrás de la obra hay una pizarra. Mire el número.', 'Behind the site there is a blackboard. Look at the number.', 'Hinter der Baustelle steht eine Tafel. Sehen Sie die Zahl.') },
    ],
  },
  'todos-cuentan': {
    place: t('Una escuelita de madera pintada', 'A little school of painted wood', 'Eine kleine Schule aus bemaltem Holz'),
    hello: t('Suena el timbre. Pase, que aquí caben todos.', 'The bell rings. Come in, there is room for everyone.', 'Es klingelt. Kommen Sie herein, hier ist Platz für alle.'),
    stops: [
      { law: 'ley-64-00-medio-ambiente', year: 2000, say: t('Este arbolito también tiene quien lo defienda.', 'This little tree has someone to defend it too.', 'Auch dieses Bäumchen hat jemanden, der es verteidigt.') },
      { law: 'ley-87-01-seguridad-social', year: 2001, say: t('El botiquín cura el rasguño. Lo grande lo cubre el seguro.', 'The first-aid box heals a scratch. Insurance covers the big things.', 'Der Verbandskasten heilt den Kratzer. Das Große deckt die Versicherung.') },
      { law: 'ley-136-03-codigo-de-ninos-ninas-y-adolescentes', year: 2003, say: t('Tres mochilas, tres niños, los mismos derechos.', 'Three backpacks, three children, the same rights.', 'Drei Rucksäcke, drei Kinder, dieselben Rechte.') },
      { law: 'ley-358-05-proteccion-al-consumidor', year: 2005, say: t('En el colmado de al lado, la balanza no puede mentir.', 'At the corner shop, the scale may not lie.', 'Im Laden nebenan darf die Waage nicht lügen.') },
      { law: 'ley-218-07-declaracion-tardia', year: 2007, say: t('Un nombre en un papel: así empieza todo lo demás.', 'A name on a paper: everything else starts there.', 'Ein Name auf Papier: Damit fängt alles andere an.') },
    ],
  },
  'la-persona-primero': {
    place: t('Un palacio de justicia con arcos y jardín', 'A courthouse with open arches and a garden', 'Ein Gerichtsgebäude mit offenen Bögen und Garten'),
    hello: t('Suba sin pena: este edificio es suyo.', 'Come up, do not be shy: this building is yours.', 'Kommen Sie nur herauf: Dieses Gebäude gehört Ihnen.'),
    stops: [
      { law: 'constitucion-dominicana', year: 2010, say: t('Abierta y a la altura de sus ojos: así debe estar.', 'Open and at eye level: just as it should be.', 'Offen und auf Augenhöhe: So soll es sein.') },
      { law: 'ley-137-11-tribunal-constitucional', year: 2011, say: t('¿Ve esa silla vacía? Es la suya.', 'See that empty chair? It is yours.', 'Sehen Sie den leeren Stuhl? Das ist Ihrer.') },
      { law: 'ley-248-12-proteccion-animal', year: 2012, say: t('Agua fresca en la entrada: ellos también cuentan.', 'Fresh water by the door: they count too.', 'Frisches Wasser am Eingang: Sie zählen auch.') },
      { law: 'ley-5-13-discapacidad', year: 2013, say: t('Por esta rampa entramos todos.', 'By this ramp, we all get in.', 'Über diese Rampe kommen wir alle hinein.') },
      { law: 'ley-172-13-proteccion-de-datos', year: 2013, say: t('Ese archivo guarda su vida. La llave es de usted.', 'That cabinet holds your life. The key is yours.', 'Dieser Schrank bewahrt Ihr Leben auf. Der Schlüssel gehört Ihnen.') },
    ],
  },
  hoy: {
    place: t('Una azotea al atardecer, con la ciudad encendida', 'A rooftop at dusk, with the city lights on', 'Eine Dachterrasse in der Dämmerung, mit den Lichtern der Stadt'),
    hello: t('Llegamos a hoy. Mire cuánta luz.', 'We have reached today. Look at all that light.', 'Wir sind im Heute. Sehen Sie nur, wie viel Licht.'),
    stops: [
      { law: 'ley-225-20-residuos-solidos', year: 2020, say: t('Un zafacón para cada cosa. Mi nido también recicla.', 'A bin for each thing. My nest recycles too.', 'Für alles eine Tonne. Mein Nest recycelt auch.') },
      { law: 'ley-1-21-matrimonio-infantil', year: 2021, say: t('Primero jugar. Primero crecer.', 'First, play. First, grow up.', 'Erst spielen. Erst groß werden.') },
      { law: 'constitucion-dominicana', year: 2024, say: t('¿Se acuerda del papel en la puerta? Mírelo ahora.', 'Remember the paper on the door? Look at it now.', 'Erinnern Sie sich an das Blatt an der Tür? Sehen Sie es heute.') },
      { law: 'ley-85-25-alquileres', year: 2025, say: t('Una llave, un contrato, reglas claras.', 'A key, a contract, clear rules.', 'Ein Schlüssel, ein Vertrag, klare Regeln.') },
      { law: 'ley-339-22-justicia-digital', year: 2026, say: t('Todo lo que caminó cabe en ese teléfono. Tóquelo.', 'Everything you walked through fits in that phone. Tap it.', 'Alles, was Sie durchwandert haben, passt in dieses Telefon. Tippen Sie darauf.'), you: true },
    ],
  },
};
