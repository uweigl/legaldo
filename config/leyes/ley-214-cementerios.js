// Ley núm. 214 sobre Cementerios (1943). Sources at the end. A law about grief: no joke, no clever tone.
const B = 'https://memoriahistorica.senadord.gob.do/server/api/core/bitstreams/';
module.exports = {
  id: 'ley-214-cementerios',
  number: '214',
  kind: 'ley',
  short: { es: 'Ley de Cementerios', en: 'Cemeteries Law', de: 'Friedhofsgesetz' },
  official: 'Ley núm. 214, sobre Cementerios',
  date: '1943-03-04',
  gaceta: 'G. O. núm. 5884',
  status: {
    code: 'vigente',
    note: {
      es: 'Vigente. En 2021, la oficina técnica del Senado la llamó "ley vigente" al revisar un proyecto que quería sustituirla. Ese proyecto y los otros que vimos en el archivo del Senado no llegaron a ser ley. La Ley 176-07 de municipios también da los cementerios a los ayuntamientos.',
      en: 'In force. In 2021 the Senate’s technical office called it the "law in force" when reviewing a bill meant to replace it. That bill and the others we saw in the Senate archive did not become law. Municipalities Law 176-07 also gives cemeteries to the town councils.',
      de: 'In Kraft. 2021 nannte das Fachbüro des Senats es „geltendes Gesetz“, als es einen Entwurf zur Ablösung prüfte. Dieser und die anderen Entwürfe im Senatsarchiv wurden nicht Gesetz. Auch die Gemeindeordnung Ley 176-07 überträgt die Friedhöfe den Gemeinden.',
    },
  },
  topic: 'familia',
  summary: {
    es: 'Ley 214 explicada fácil: de quién es una tumba, qué quiere decir comprarla, qué manda el ayuntamiento y qué se puede escribir en la lápida.',
    en: 'Law 214 in plain words: who owns a grave, what buying one means, what the town council decides and what may be written on the stone.',
    de: 'Ley 214 einfach erklärt: wem ein Grab gehört, was der Kauf bedeutet, was die Gemeinde bestimmt und was auf dem Grabstein stehen darf.',
  },
  intro: {
    es: 'Cuando muere un ser querido, pocas familias saben qué derecho tienen sobre la tumba. Esta ley corta, de 1943, lo explica. El cementerio público lo maneja el ayuntamiento, y su terreno no se vende: se da el derecho a usarlo.',
    en: 'When a loved one dies, few families know what right they have over the grave. This short law from 1943 explains it. The town council runs the public cemetery, and its land is not sold: the right to use it is granted.',
    de: 'Wenn ein geliebter Mensch stirbt, wissen wenige Familien, welches Recht sie am Grab haben. Dieses kurze Gesetz von 1943 erklärt es. Den öffentlichen Friedhof führt die Gemeinde, und sein Boden wird nicht verkauft: Man erhält das Recht, ihn zu nutzen.',
  },
  rights: [
    { es: 'Puede pedirle al ayuntamiento un espacio para enterrar a los suyos, por un tiempo o para siempre.', en: 'You can ask the town council for a space to bury your family, for a time or for good.', de: 'Sie können bei der Gemeinde einen Platz für Ihre Angehörigen beantragen, auf Zeit oder für immer.' },
    { es: 'Le tocan las mismas condiciones que a todos, sin importar su raza, su religión ni su país.', en: 'You get the same conditions as everyone, whatever your race, religion or country.', de: 'Für Sie gelten dieselben Bedingungen wie für alle, egal welcher Herkunft, Religion oder Nationalität.' },
    { es: 'Nadie puede quedarse como dueño con el terreno de un cementerio municipal, aunque lo ocupe por años.', en: 'Nobody can become the owner of municipal cemetery land, even after using it for years.', de: 'Niemand wird Eigentümer von Gemeindefriedhofsland, auch nicht nach Jahren der Nutzung.' },
  ],
  duties: [
    { es: 'Cumpla las reglas del ayuntamiento sobre su espacio y guarde el papel que le dieron.', en: 'Follow the town council’s rules on your space and keep the paper you were given.', de: 'Halten Sie die Regeln der Gemeinde für Ihren Platz ein und bewahren Sie das Papier auf.' },
    { es: 'En la lápida va español. Puede poner al lado lo mismo en otro idioma.', en: 'The stone must be in Spanish. You may add the same words in another language beside it.', de: 'Die Inschrift muss spanisch sein. Daneben darf dasselbe in einer anderen Sprache stehen.' },
    { es: 'No mueva restos sin autorización. El Código Penal lo castiga con dos a tres años de prisión y multa.', en: 'Do not move remains without authorisation. The Penal Code punishes it with two to three years in prison and a fine.', de: 'Verlegen Sie keine Gebeine ohne Genehmigung. Das Strafgesetzbuch sieht dafür zwei bis drei Jahre Gefängnis und eine Geldstrafe vor.' },
  ],
  parts: [
    {
      h: { es: '¿Quién maneja el cementerio?', en: 'Who runs the cemetery?', de: 'Wer führt den Friedhof?' },
      p: {
        es: 'El ayuntamiento. La ley le da a él, y a nadie más, el trabajo de abrir y manejar cementerios (artículo 1). Solo respetó los derechos que otros ya tenían en 1943.\n\nLa Ley 176-07 de municipios dice lo mismo hoy: todo municipio tiene que dar el servicio de cementerio (artículo 20). Si el de su pueblo está abandonado, el reclamo va al ayuntamiento.',
        en: 'The town council. The law gives it, and no one else, the job of opening and running cemeteries (article 1). It only respected rights others already had in 1943.\n\nMunicipalities Law 176-07 says the same today: every municipality must provide a cemetery service (article 20). If the one in your town is neglected, the complaint goes to the town council.',
        de: 'Die Gemeinde. Das Gesetz überträgt allein ihr die Aufgabe, Friedhöfe anzulegen und zu führen (Artikel 1). Es achtete nur Rechte, die andere 1943 schon hatten.\n\nDie Gemeindeordnung Ley 176-07 sagt heute dasselbe: Jede Gemeinde muss einen Friedhof bereitstellen (Artikel 20). Ist der Friedhof in Ihrem Ort verwahrlost, richten Sie die Beschwerde an die Gemeinde.',
      },
    },
    {
      h: { es: '¿La tumba es mía?', en: 'Is the grave mine?', de: 'Gehört mir das Grab?' },
      p: {
        es: 'El terreno no. En un cementerio del ayuntamiento, el suelo es de todos. No se vende, y nadie se hace dueño por el paso del tiempo (artículo 2).\n\nLo que usted recibe es una concesión: el derecho a usar ese espacio. Puede ser por un tiempo o para siempre. Las condiciones las pone el ayuntamiento.',
        en: 'The land is not. In a town council cemetery the ground belongs to everyone. It is not sold, and nobody becomes the owner with the passing of time (article 2).\n\nWhat you receive is a concession: the right to use that space. It can be for a time or for good. The town council sets the conditions.',
        de: 'Der Boden nicht. Auf einem Gemeindefriedhof gehört er der Allgemeinheit. Er wird nicht verkauft, und niemand wird durch Zeitablauf Eigentümer (Artikel 2).\n\nSie erhalten eine Konzession: das Recht, den Platz zu nutzen. Sie gilt auf Zeit oder für immer. Die Bedingungen legt die Gemeinde fest.',
      },
    },
    {
      h: { es: 'Mi papel dice "venta"', en: 'My paper says "sale"', de: 'Auf meinem Papier steht „Verkauf“' },
      p: {
        es: 'Pasa mucho. La ley lo pensó: aunque el contrato o el recibo digan "venta", siempre se entiende que es una concesión (artículo 5).\n\nPor eso conviene leer bien el papel. Mire si el derecho es por un tiempo o para siempre. Mire a nombre de quién está. Guárdelo con los papeles importantes de la familia.',
        en: 'It happens often. The law thought of it: even if the contract or receipt says "sale", it is always understood to be a concession (article 5).\n\nSo it is worth reading the paper carefully. See whether the right is for a time or for good. See whose name it is in. Keep it with the family’s important papers.',
        de: 'Das kommt oft vor. Das Gesetz hat daran gedacht: Auch wenn im Vertrag oder auf der Quittung „Verkauf“ steht, ist immer eine Konzession gemeint (Artikel 5).\n\nLesen Sie das Papier deshalb genau. Gilt das Recht auf Zeit oder für immer? Auf wessen Namen lautet es? Bewahren Sie es bei den wichtigen Familienpapieren auf.',
      },
    },
    {
      h: { es: '¿Qué se puede escribir en la lápida?', en: 'What may be written on the stone?', de: 'Was darf auf dem Grabstein stehen?' },
      p: {
        es: 'Palabras de recuerdo, en español y con respeto. Al lado puede ir lo mismo en otro idioma. Los nombres y las frases en latín de costumbre también valen (artículo 3).\n\nSi hay algo ofensivo, el ayuntamiento puede mandar a quitarlo.',
        en: 'Words of remembrance, in Spanish and with respect. The same words may go beside them in another language. Names and the customary Latin phrases are also fine (article 3).\n\nIf there is something offensive, the town council can order it removed.',
        de: 'Worte des Gedenkens, auf Spanisch und mit Respekt. Daneben darf dasselbe in einer anderen Sprache stehen. Namen und die üblichen lateinischen Sätze sind ebenfalls erlaubt (Artikel 3).\n\nBei etwas Anstößigem kann die Gemeinde die Entfernung anordnen.',
      },
    },
    {
      h: { es: '¿Y las funerarias y los cementerios privados?', en: 'What about funeral homes and private cemeteries?', de: 'Und Bestatter und private Friedhöfe?' },
      p: {
        es: 'Los particulares pueden tener funerarias, siempre que cumplan las reglas del ayuntamiento (artículo 6). El ayuntamiento también puede tener la suya.\n\nLos cementerios privados que ya había en 1943 también quedaron bajo las reglas del ayuntamiento (artículo 7). En un cementerio privado, lea su contrato: ahí está lo que pagó, lo que recibe y lo que se cobra cada año.',
        en: 'Private people may run funeral homes, as long as they follow the town council’s rules (article 6). The council may also run its own.\n\nThe private cemeteries that already existed in 1943 also came under the council’s rules (article 7). In a private cemetery, read your contract: it says what you paid, what you get and what is charged each year.',
        de: 'Private dürfen Bestattungsunternehmen führen, wenn sie die Regeln der Gemeinde einhalten (Artikel 6). Auch die Gemeinde darf eines betreiben.\n\nDie privaten Friedhöfe, die es 1943 schon gab, fallen ebenfalls unter die Regeln der Gemeinde (Artikel 7). Lesen Sie bei einem privaten Friedhof Ihren Vertrag: Dort steht, was Sie bezahlt haben, was Sie erhalten und was jährlich anfällt.',
      },
    },
    {
      h: { es: 'Antes del entierro: el acta', en: 'Before the burial: the record', de: 'Vor der Beerdigung: die Urkunde' },
      p: {
        es: 'La muerte se declara ante el Estado Civil. La Ley General de Salud castiga enterrar a una persona sin que su muerte esté asentada antes (artículo 155).\n\nSi la declaración no se hizo antes, la Ley 4-23 da sesenta días calendario para hacerla (artículo 179). Con ese papel se mueve todo lo demás: la pensión, el banco y la herencia.',
        en: 'A death is declared at the civil registry. The General Health Law punishes burying a person whose death has not first been recorded (article 155).\n\nIf the declaration was not made beforehand, Law 4-23 gives sixty calendar days to make it (article 179). Everything else moves with that paper: the pension, the bank and the inheritance.',
        de: 'Ein Todesfall wird beim Standesamt gemeldet. Das Gesundheitsgesetz bestraft eine Beerdigung, wenn der Tod vorher nicht eingetragen wurde (Artikel 155).\n\nWurde er nicht vorher gemeldet, gibt die Ley 4-23 dafür sechzig Kalendertage (Artikel 179). Von dieser Urkunde hängt alles Weitere ab: Rente, Bank und Erbe.',
      },
    },
  ],
  story: {
    es: 'Cuando murió don Eladio, en Moca, sus hijos encontraron un recibo viejo que decía "venta de solar en el cementerio". Pensaban vender el espacio para pagar los gastos. En el ayuntamiento les explicaron que no era una propiedad, sino el derecho a usarlo. Buscaron el registro, vieron que era para siempre, y ahí descansa don Eladio junto a su esposa.',
    en: 'When Don Eladio died, in Moca, his children found an old receipt that said "sale of a cemetery plot". They thought of selling the space to cover the costs. At the town hall it was explained that it was not property, but the right to use it. They looked up the register, saw it was for good, and there Don Eladio rests beside his wife.',
    de: 'Als Don Eladio in Moca starb, fanden seine Kinder eine alte Quittung: „Verkauf eines Friedhofsplatzes“. Sie wollten den Platz verkaufen, um die Kosten zu decken. Im Rathaus erklärte man ihnen, dass es kein Eigentum war, sondern ein Nutzungsrecht. Sie sahen im Register nach, dass es für immer galt, und dort ruht Don Eladio neben seiner Frau.',
  },
  history: [
    { year: '1943', es: 'Sale la Ley 214. Pone los cementerios en manos de los ayuntamientos.', en: 'Law 214 is passed. It puts cemeteries in the hands of the town councils.', de: 'Die Ley 214 kommt. Sie legt die Friedhöfe in die Hände der Gemeinden.' },
    { year: '2001', es: 'La Ley General de Salud manda a Salud Pública y a los ayuntamientos a poner reglas sanitarias para cementerios y crematorios.', en: 'The General Health Law tells the health authority and the councils to set sanitary rules for cemeteries and crematoria.', de: 'Das Gesundheitsgesetz beauftragt Gesundheitsbehörde und Gemeinden mit Hygieneregeln für Friedhöfe und Krematorien.' },
    { year: '2007', es: 'La Ley 176-07 pone el cementerio entre los servicios que todo municipio tiene que dar.', en: 'Law 176-07 lists the cemetery among the services every municipality must provide.', de: 'Die Ley 176-07 zählt den Friedhof zu den Pflichtdiensten jeder Gemeinde.' },
    { year: '2021', es: 'Un proyecto en el Senado quiso cambiar las reglas. No llegó a ser ley.', en: 'A bill in the Senate tried to change the rules. It did not become law.', de: 'Ein Entwurf im Senat wollte die Regeln ändern. Er wurde nicht Gesetz.' },
  ],
  quiz: [
    { q: { es: 'Si el recibo dice "venta", usted es dueño del terreno en el cementerio municipal.', en: 'If the receipt says "sale", you own the land in the municipal cemetery.', de: 'Steht auf der Quittung „Verkauf“, gehört Ihnen der Boden auf dem Gemeindefriedhof.' }, true: false, a: { es: 'La ley dice que siempre es una concesión: el derecho a usarlo.', en: 'The law says it is always a concession: the right to use it.', de: 'Das Gesetz sagt, dass es immer eine Konzession ist: ein Nutzungsrecht.' } },
    { q: { es: 'Las condiciones son iguales para todos, sin importar la religión.', en: 'The conditions are the same for everyone, whatever their religion.', de: 'Die Bedingungen sind für alle gleich, unabhängig von der Religion.' }, true: true, a: { es: 'Lo dice el artículo 4: ni la raza, ni la religión, ni el país cambian las condiciones.', en: 'Article 4 says so: neither race, religion nor country changes the conditions.', de: 'So steht es in Artikel 4: Weder Herkunft noch Religion noch Nationalität ändern die Bedingungen.' } },
    { q: { es: 'La lápida puede estar solo en otro idioma.', en: 'The stone may be only in another language.', de: 'Der Grabstein darf nur in einer anderen Sprache beschriftet sein.' }, true: false, a: { es: 'Tiene que estar en español. El otro idioma puede ir al lado.', en: 'It must be in Spanish. The other language may go beside it.', de: 'Er muss spanisch sein. Die andere Sprache darf daneben stehen.' } },
  ],
  joke: null,
  articles: [
    { n: '1', es: 'Los ayuntamientos abren y manejan los cementerios.', en: 'The town councils open and run the cemeteries.', de: 'Die Gemeinden legen Friedhöfe an und führen sie.' },
    { n: '2', es: 'El terreno es de dominio público: no se vende. Solo se dan concesiones, por un tiempo o para siempre.', en: 'The land is public domain: it is not sold. Only concessions are given, for a time or for good.', de: 'Der Boden ist öffentliches Gut und wird nicht verkauft. Es gibt nur Konzessionen, auf Zeit oder für immer.' },
    { n: '3', es: 'Las inscripciones van en español y con respeto.', en: 'Inscriptions go in Spanish and with respect.', de: 'Inschriften sind spanisch und respektvoll.' },
    { n: '4', es: 'Las mismas condiciones para todos.', en: 'The same conditions for everyone.', de: 'Gleiche Bedingungen für alle.' },
    { n: '5', es: 'Donde diga "venta" se entiende concesión.', en: 'Where it says "sale", a concession is meant.', de: 'Wo „Verkauf“ steht, ist eine Konzession gemeint.' },
    { n: '222', ley: 'ley-74-25-codigo-penal', es: 'Dañar una tumba o mover restos sin autorización legal es delito.', en: 'Damaging a grave or moving remains without legal authorisation is a crime.', de: 'Ein Grab zu beschädigen oder Gebeine ohne Genehmigung zu verlegen, ist strafbar.' },
  ],
  faq: [
    { q: { es: '¿Puedo vender el espacio que tenemos en el cementerio?', en: 'Can I sell our space in the cemetery?', de: 'Kann ich unseren Platz auf dem Friedhof verkaufen?' }, a: { es: 'El terreno, no: es de dominio público. Si su derecho se puede pasar a otra persona depende de las reglas del ayuntamiento. Pregunte ahí antes de firmar o de pagar.', en: 'Not the land: it is public domain. Whether your right can pass to someone else depends on the town council’s rules. Ask there before you sign or pay.', de: 'Den Boden nicht: Er ist öffentliches Gut. Ob Ihr Recht auf jemand anderen übergehen kann, hängt von den Regeln der Gemeinde ab. Fragen Sie dort, bevor Sie unterschreiben oder zahlen.' } },
    { q: { es: '¿Puede el ayuntamiento quitarme la tumba?', en: 'Can the town council take the grave from me?', de: 'Kann mir die Gemeinde das Grab wegnehmen?' }, a: { es: 'Mire su papel. Si el derecho es por un tiempo, se acaba cuando vence. Si es para siempre, valen las condiciones que puso el ayuntamiento. Si no está de acuerdo, pida la respuesta por escrito.', en: 'Look at your paper. If the right is for a time, it ends when that time is up. If it is for good, the conditions set by the council apply. If you disagree, ask for the answer in writing.', de: 'Sehen Sie auf Ihr Papier. Gilt das Recht auf Zeit, endet es mit Ablauf. Gilt es für immer, zählen die Bedingungen der Gemeinde. Sind Sie nicht einverstanden, verlangen Sie die Antwort schriftlich.' } },
    { q: { es: '¿Cuánto cuesta un espacio en el cementerio municipal?', en: 'How much does a space in the municipal cemetery cost?', de: 'Was kostet ein Platz auf dem städtischen Friedhof?' }, a: { es: 'La ley no pone precio. Lo fija cada ayuntamiento, y por eso cambia de un pueblo a otro. Pida la tarifa por escrito y su recibo.', en: 'The law sets no price. Each town council does, so it changes from town to town. Ask for the rate in writing and for your receipt.', de: 'Das Gesetz nennt keinen Preis. Jede Gemeinde legt ihn fest, darum ist er von Ort zu Ort verschieden. Verlangen Sie den Tarif schriftlich und eine Quittung.' } },
    { q: { es: '¿Puedo mover los restos de mi papá a otro cementerio?', en: 'Can I move my father’s remains to another cemetery?', de: 'Darf ich die Gebeine meines Vaters auf einen anderen Friedhof verlegen?' }, a: { es: 'Solo con autorización. Moverlos por su cuenta es delito. Pregunte primero en el ayuntamiento y en Salud Pública qué permiso hace falta.', en: 'Only with authorisation. Moving them on your own is a crime. First ask the town council and the health authority which permit is needed.', de: 'Nur mit Genehmigung. Es eigenmächtig zu tun, ist strafbar. Fragen Sie zuerst bei Gemeinde und Gesundheitsbehörde, welche Genehmigung nötig ist.' } },
    { q: { es: 'Mi familiar murió fuera. ¿Lo puedo enterrar aquí?', en: 'My relative died abroad. Can I bury them here?', de: 'Mein Angehöriger starb im Ausland. Kann ich ihn hier beerdigen?' }, a: { es: 'Pregunte primero en el consulado qué papeles hacen falta para traerlo. Aquí necesita además el espacio y registrar la muerte. Un abogado de Juris puede ayudarle con esos papeles.', en: 'First ask the consulate which papers are needed to bring them home. Here you also need the space and to register the death. A Juris lawyer can help you with those papers.', de: 'Fragen Sie zuerst beim Konsulat, welche Papiere für die Überführung nötig sind. Hier brauchen Sie außerdem den Platz und die Eintragung des Todes. Ein Anwalt oder eine Anwältin von Juris kann Ihnen dabei helfen.' } },
  ],
  services: ['municipal', 'repatriacion-restos', 'defuncion-exterior', 'defuncion-tardia', 'sucesion'],
  related: ['ley-176-07-municipios', 'ley-4-23-actos-del-estado-civil', 'ley-42-01-salud', 'ley-74-25-codigo-penal'],
  sources: [
    { name: 'Senado de la República, Memoria Histórica: Ley núm. 214 de 1943, G. O. 5884 (Colección de Leyes de 1943, tomo 1, páginas 154–156, PDF)', url: B + '4ad922b8-1bff-4445-a016-14110be22e3e/content' },
    { name: 'Senado de la República, Memoria Histórica: informe técnico de 2021 sobre el proyecto de cementerios (expediente 00610-2021)', url: B + '2ccc58d6-bc4c-43a2-9c66-0eb2cd0e21d9/content' },
    { name: 'Registro Inmobiliario: Ley núm. 176-07 del Distrito Nacional y los Municipios, artículos 19, 20 y 372 (PDF)', url: 'https://ri.gob.do/wp-content/uploads/Marco_Legal/Leyes/Ley_176-07.pdf' },
    { name: 'Procuraduría General de la República: Ley núm. 42-01 General de Salud, artículos 137 y 155 (PDF)', url: 'https://www.pgr.gob.do/wp-content/uploads/2026/07/Ley-42-01-General-de-Salud.pdf' },
    { name: 'Junta Central Electoral: Ley núm. 4-23 de los Actos del Estado Civil, artículo 179 (PDF)', url: 'https://jce.gob.do/DesktopModules/Bring2mind/DMX/Download.aspx?EntryId=24763&Command=Core_Download&language=es-ES&PortalId=1&TabId=190' },
    { name: 'Consultoría Jurídica del Poder Ejecutivo: Ley núm. 74-25, Código Penal, artículo 222 (PDF)', url: 'https://www.consultoria.gov.do/uploads/1786715550029-89900852-b31a-4c39-886b-346f6607120e.pdf' },
  ],
  checked: '2026-12-24',
  fulltext: { name: 'Senado de la República, Memoria Histórica (Colección de Leyes de 1943, tomo 1)', url: B + '4ad922b8-1bff-4445-a016-14110be22e3e/content', fetched: '2026-12-24', edition: { es: 'texto original de 1943 (páginas 154–156 del tomo)', en: 'original 1943 text (pages 154–156 of the volume)', de: 'Originaltext von 1943 (Seiten 154–156 des Bandes)' }, ocr: true, page: 153 },
};
