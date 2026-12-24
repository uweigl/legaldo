// Ley núm. 5096 sobre Estadística y Censos Nacionales (1959), with Ley 5906 of 1962. Sources at the end.
const B = 'https://memoriahistorica.senadord.gob.do/server/api/core/bitstreams/';
module.exports = {
  id: 'ley-5096-estadistica-y-censos',
  number: '5096',
  kind: 'ley',
  short: { es: 'Ley de Estadística y Censos', en: 'Statistics and Census Law', de: 'Statistik- und Zensusgesetz' },
  official: 'Ley núm. 5096, sobre Estadística y Censos Nacionales',
  date: '1959-03-06',
  gaceta: null,
  status: {
    code: 'modificada',
    note: {
      es: 'Vigente. La Ley 5906 de 1962 cambió los artículos 13, 14, 15 y 17, sobre las comisiones de estadística de los municipios. La Oficina Nacional de Estadística (ONE) la cita como su base legal en su memoria de 2025. En el Congreso ha habido varios proyectos para cambiarla. No vimos ninguno convertido en ley.',
      en: 'In force. Law 5906 of 1962 changed articles 13, 14, 15 and 17, on the municipal statistics commissions. The National Statistics Office (ONE) cites it as its legal basis in its 2025 report. There have been several bills in Congress to change it. We saw none become law.',
      de: 'In Kraft. Die Ley 5906 von 1962 änderte die Artikel 13, 14, 15 und 17 über die Statistikkommissionen der Gemeinden. Das Statistikamt ONE nennt es in seinem Bericht von 2025 als Rechtsgrundlage. Im Kongress gab es mehrere Entwürfe zur Änderung. Wir fanden keinen, der Gesetz wurde.',
    },
  },
  topic: 'derechos',
  summary: {
    es: 'Ley 5096 explicada fácil: qué le preguntan en el censo, si tiene que contestar, quién puede ver sus datos y qué pasa si se niega.',
    en: 'Law 5096 in plain words: what the census asks, whether you have to answer, who may see your data and what happens if you refuse.',
    de: 'Ley 5096 einfach erklärt: was die Volkszählung fragt, ob Sie antworten müssen, wer Ihre Daten sehen darf und was bei Weigerung droht.',
  },
  intro: {
    es: 'Un día le tocan la puerta con una libreta y muchas preguntas. Es el censo. Esta ley dice que hay que contestar. También dice que lo que usted cuente es secreto y solo sirve para sacar números del país.',
    en: 'One day someone knocks at your door with a clipboard and many questions. It is the census. This law says you have to answer. It also says that what you tell them is secret and only serves to produce figures for the country.',
    de: 'Eines Tages klopft jemand mit einem Klemmbrett und vielen Fragen an Ihre Tür. Es ist die Volkszählung. Dieses Gesetz sagt, dass Sie antworten müssen. Es sagt auch, dass Ihre Angaben geheim sind und nur den Zahlen für das Land dienen.',
  },
  rights: [
    { es: 'Sus datos son confidenciales. Solo se pueden usar para hacer la estadística del país.', en: 'Your data are confidential. They may only be used to produce the country’s statistics.', de: 'Ihre Daten sind vertraulich. Sie dürfen nur für die Statistik des Landes verwendet werden.' },
    { es: 'Si un empleado del censo riega sus datos, lo pueden castigar con prisión o multa.', en: 'If a census worker spreads your data, they can be punished with prison or a fine.', de: 'Gibt jemand vom Zensus Ihre Daten weiter, drohen Gefängnis oder Geldstrafe.' },
    { es: 'El día del censo de población no se trabaja, salvo quienes lo hacen posible.', en: 'The day of the population census is not a working day, except for those who carry it out.', de: 'Der Tag der Volkszählung ist arbeitsfrei, außer für alle, die sie durchführen.' },
  ],
  duties: [
    { es: 'Conteste el censo: sobre usted, sobre quienes dependen de usted, sobre sus bienes y su negocio.', en: 'Answer the census: about yourself, those who depend on you, your property and your business.', de: 'Beantworten Sie die Volkszählung: zu sich, zu Ihren Angehörigen, zu Ihrem Besitz und Ihrem Geschäft.' },
    { es: 'Si el decreto manda a quedarse en casa ese día, quédese hasta que lo cuenten.', en: 'If the decree tells you to stay home that day, stay until you have been counted.', de: 'Ordnet das Dekret an, zu Hause zu bleiben, bleiben Sie, bis Sie gezählt sind.' },
    { es: 'Si tiene un negocio, mande los datos que la oficina de estadística le pida. La ley habla de diez días.', en: 'If you run a business, send the data the statistics office asks for. The law speaks of ten days.', de: 'Wenn Sie ein Geschäft haben, liefern Sie die verlangten Daten. Das Gesetz nennt zehn Tage.' },
    { es: 'No quite las marcas ni los números que el censo pone en las casas.', en: 'Do not remove the marks or numbers the census puts on houses.', de: 'Entfernen Sie keine Zeichen oder Nummern, die der Zensus an Häusern anbringt.' },
  ],
  parts: [
    {
      h: { es: '¿Para qué sirve contarnos?', en: 'Why count us?', de: 'Wozu zählt man uns?' },
      p: {
        es: 'Para saber cuántos somos, cómo vivimos y qué nos falta. Con eso se decide dónde va una escuela, una clínica o un acueducto.\n\nLa ley creó una oficina para llevar los números del país (artículo 1). Hoy ese trabajo lo hace la Oficina Nacional de Estadística, la ONE.',
        en: 'To know how many we are, how we live and what we lack. That helps decide where a school, a clinic or a water system goes.\n\nThe law created an office to keep the country’s figures (article 1). Today that work is done by the National Statistics Office, the ONE.',
        de: 'Um zu wissen, wie viele wir sind, wie wir leben und was uns fehlt. Danach entscheidet man, wo eine Schule, eine Klinik oder eine Wasserleitung hinkommt.\n\nDas Gesetz schuf ein Amt für die Zahlen des Landes (Artikel 1). Heute macht das die Oficina Nacional de Estadística, kurz ONE.',
      },
    },
    {
      h: { es: '¿Tengo que contestar?', en: 'Do I have to answer?', de: 'Muss ich antworten?' },
      p: {
        es: 'Sí. La ley obliga a todos los que viven en el país (artículo 22). No importa si usted es dominicano o extranjero.\n\nLe pueden preguntar por usted, por los que dependen de usted, por sus bienes y por su trabajo o negocio. Además, ese día puede haber orden de quedarse en casa a ciertas horas, hasta que pase quien cuenta (artículo 24). Se perdona si hay una emergencia probada.',
        en: 'Yes. The law binds everyone living in the country (article 22). It does not matter whether you are Dominican or a foreigner.\n\nThey can ask about you, those who depend on you, your property and your work or business. That day there may also be an order to stay home at certain hours, until the census taker comes by (article 24). A proven emergency excuses you.',
        de: 'Ja. Das Gesetz verpflichtet alle, die im Land leben (Artikel 22), ob Dominikaner oder Ausländer.\n\nMan darf nach Ihnen fragen, nach Ihren Angehörigen, nach Ihrem Besitz und nach Ihrer Arbeit oder Ihrem Geschäft. An dem Tag kann auch gelten, dass Sie zu bestimmten Stunden zu Hause bleiben, bis jemand kommt (Artikel 24). Ein nachgewiesener Notfall entschuldigt.',
      },
    },
    {
      h: { es: '¿Quién puede ver lo que digo?', en: 'Who can see what I say?', de: 'Wer darf meine Angaben sehen?' },
      p: {
        es: 'Lo que usted dice es confidencial. Solo sirve para preparar la estadística del país (artículo 12).\n\nEl empleado que lo divulga se expone a prisión de cinco a treinta días y multa (artículo 27). El que cuenta casas y pasa sus datos a otra gente, o los inventa, se expone a uno a tres meses o multa (artículo 31).',
        en: 'What you say is confidential. It only serves to prepare the country’s statistics (article 12).\n\nAn employee who discloses it risks five to thirty days in prison and a fine (article 27). A census taker who passes your data to others, or makes data up, risks one to three months or a fine (article 31).',
        de: 'Ihre Angaben sind vertraulich. Sie dienen nur der Statistik des Landes (Artikel 12).\n\nWer sie im Amt weitergibt, riskiert fünf bis dreißig Tage Gefängnis und eine Geldstrafe (Artikel 27). Wer beim Zählen Ihre Daten an andere gibt oder Daten erfindet, riskiert ein bis drei Monate oder eine Geldstrafe (Artikel 31).',
      },
    },
    {
      h: { es: '¿Y si me niego?', en: 'What if I refuse?', de: 'Und wenn ich mich weigere?' },
      p: {
        es: 'La ley lo castiga. Negarse a contestar el censo, o salir de la casa sin motivo en las horas fijadas, lleva de seis días a tres meses de prisión, o multa de diez a doscientos pesos, o las dos cosas (artículo 30).\n\nLas multas son de 1959 y hoy suenan a poco. La cárcel sigue escrita. Estos casos van al Juzgado de Paz (artículo 32).',
        en: 'The law punishes it. Refusing to answer the census, or leaving home without reason during the set hours, carries six days to three months in prison, or a fine of ten to two hundred pesos, or both (article 30).\n\nThe fines date from 1959 and sound small today. The jail term is still written there. These cases go to the Justice of the Peace (article 32).',
        de: 'Das Gesetz bestraft es. Wer nicht antwortet oder zu den festgelegten Stunden ohne Grund das Haus verlässt, riskiert sechs Tage bis drei Monate Gefängnis, zehn bis zweihundert Pesos Geldstrafe oder beides (Artikel 30).\n\nDie Geldstrafen stammen von 1959 und klingen heute klein. Die Haft steht weiter im Gesetz. Zuständig ist das Friedensgericht (Artikel 32).',
      },
    },
    {
      h: { es: 'Si tiene un negocio', en: 'If you run a business', de: 'Wenn Sie ein Geschäft haben' },
      p: {
        es: 'A un negocio le pueden pedir datos aunque no sea día de censo. La ley habla de darlos en diez días, contados desde el plazo que fije la oficina (artículo 8). También puede venir un auditor nombrado por el director a comprobar los números en sus libros (artículo 9).\n\nPida siempre la carta y el carnet. Lo que entregue también es confidencial.',
        en: 'A business can be asked for data even when it is not census day. The law speaks of handing them over in ten days, counted from the date the office sets (article 8). An auditor appointed by the director may also come to check the figures in your books (article 9).\n\nAlways ask for the letter and the ID card. What you hand over is also confidential.',
        de: 'Ein Geschäft kann auch außerhalb des Zensustags nach Daten gefragt werden. Das Gesetz nennt zehn Tage, gerechnet ab der Frist des Amtes (Artikel 8). Auch ein vom Direktor bestellter Prüfer darf die Zahlen in Ihren Büchern kontrollieren (Artikel 9).\n\nVerlangen Sie immer das Schreiben und den Ausweis. Auch diese Angaben sind vertraulich.',
      },
    },
  ],
  story: {
    es: 'A doña Milagros, en Hato Mayor, le tocó la puerta una muchacha con chaleco y carnet. Le preguntó cuántos vivían ahí y si tenían agua. Milagros dudó cuando le preguntó por el colmado: "¿Eso no va para Impuestos?". La muchacha le explicó que no, que la ley manda a guardar el secreto. Milagros contestó todo y le brindó un café.',
    en: 'A young woman with a vest and ID card knocked at Doña Milagros’s door in Hato Mayor. She asked how many lived there and whether they had water. Milagros hesitated when asked about the corner shop: "Doesn’t that go to the tax office?". The young woman explained that no, the law orders it kept secret. Milagros answered everything and offered her a coffee.',
    de: 'Bei Doña Milagros in Hato Mayor klopfte eine junge Frau mit Weste und Ausweis. Sie fragte, wie viele dort wohnten und ob es Wasser gab. Bei der Frage nach dem kleinen Laden zögerte Milagros: „Geht das nicht ans Finanzamt?“ Nein, erklärte die Frau, das Gesetz verlangt Geheimhaltung. Milagros beantwortete alles und bot ihr einen Kaffee an.',
  },
  history: [
    { year: '1935', es: 'Ya había una Ley de Estadística, de noviembre de ese año. La Ley 5096 la reemplazó.', en: 'There was already a Statistics Law, from November of that year. Law 5096 replaced it.', de: 'Schon damals gab es ein Statistikgesetz vom November. Die Ley 5096 löste es ab.' },
    { year: '1959', es: 'Sale la Ley 5096. Manda un censo de población y uno del campo en 1960, y después cada diez años.', en: 'Law 5096 is passed. It orders a population census and a farm census in 1960, and every ten years after that.', de: 'Die Ley 5096 kommt. Sie ordnet 1960 eine Volks- und eine Agrarzählung an, danach alle zehn Jahre.' },
    { year: '1962', es: 'La Ley 5906 cambia las comisiones de estadística de los municipios. Sus miembros trabajan sin sueldo.', en: 'Law 5906 changes the municipal statistics commissions. Their members work unpaid.', de: 'Die Ley 5906 ändert die Statistikkommissionen der Gemeinden. Ihre Mitglieder arbeiten unbezahlt.' },
  ],
  quiz: [
    { q: { es: 'Contestar el censo es voluntario.', en: 'Answering the census is voluntary.', de: 'Die Volkszählung zu beantworten ist freiwillig.' }, true: false, a: { es: 'Es una obligación de todos los que viven en el país.', en: 'It is a duty of everyone living in the country.', de: 'Es ist Pflicht für alle, die im Land leben.' } },
    { q: { es: 'Lo que usted dice en el censo es confidencial.', en: 'What you say in the census is confidential.', de: 'Ihre Angaben in der Volkszählung sind vertraulich.' }, true: true, a: { es: 'El artículo 12 solo deja usarlo para la estadística del país.', en: 'Article 12 only allows it to be used for the country’s statistics.', de: 'Artikel 12 erlaubt nur die Nutzung für die Statistik des Landes.' } },
    { q: { es: 'Un extranjero que vive aquí no tiene que contestar.', en: 'A foreigner living here does not have to answer.', de: 'Ein hier lebender Ausländer muss nicht antworten.' }, true: false, a: { es: 'La ley dice "todos los habitantes". Cuenta a todo el que vive aquí.', en: 'The law says "all inhabitants". It counts everyone who lives here.', de: 'Das Gesetz sagt „alle Einwohner“. Es zählt jeden, der hier lebt.' } },
  ],
  joke: { es: 'Cuando le pregunten cuántos viven en la casa, cuente al primo que "vino por el fin de semana" hace tres años.', en: 'When they ask how many live in the house, count the cousin who "came for the weekend" three years ago.', de: 'Wenn man fragt, wie viele im Haus wohnen, zählen Sie den Cousin mit, der vor drei Jahren „nur übers Wochenende“ kam.' },
  articles: [
    { n: '8', es: 'Personas y negocios tienen que dar los datos que pida la oficina de estadística.', en: 'People and businesses must give the data the statistics office asks for.', de: 'Personen und Betriebe müssen die Daten liefern, die das Statistikamt verlangt.' },
    { n: '12', es: 'Los datos de particulares son confidenciales y solo sirven para la estadística nacional.', en: 'Private people’s data are confidential and only serve national statistics.', de: 'Daten von Privaten sind vertraulich und dienen nur der nationalen Statistik.' },
    { n: '22', es: 'Todos los habitantes tienen que contestar el censo.', en: 'All inhabitants must answer the census.', de: 'Alle Einwohner müssen die Volkszählung beantworten.' },
    { n: '24', es: 'Un decreto fija el día del censo y puede mandar a quedarse en casa.', en: 'A decree sets the census day and may order people to stay home.', de: 'Ein Dekret legt den Zensustag fest und kann anordnen, zu Hause zu bleiben.' },
    { n: '30', es: 'Negarse: seis días a tres meses de prisión, multa de diez a doscientos pesos, o ambas.', en: 'Refusing: six days to three months in prison, a fine of ten to two hundred pesos, or both.', de: 'Weigerung: sechs Tage bis drei Monate Gefängnis, zehn bis zweihundert Pesos Geldstrafe oder beides.' },
  ],
  faq: [
    { q: { es: '¿El censo le pasa mis datos a Impuestos Internos o a Migración?', en: 'Does the census pass my data to the tax or immigration office?', de: 'Gibt der Zensus meine Daten ans Finanzamt oder an die Migrationsbehörde weiter?' }, a: { es: 'La ley no lo permite: solo se usan para la estadística del país. Si alguien los usa para otra cosa, es una falta que se castiga.', en: 'The law does not allow it: they are only used for the country’s statistics. Using them for anything else is a punishable offence.', de: 'Das Gesetz erlaubt es nicht: Sie dienen nur der Statistik des Landes. Wer sie anders verwendet, macht sich strafbar.' } },
    { q: { es: '¿Cómo sé que es del censo de verdad?', en: 'How do I know it is really the census?', de: 'Woran erkenne ich, dass es wirklich der Zensus ist?' }, a: { es: 'Pida el carnet y mire el nombre. Si duda, llame a la ONE antes de contestar. No dé claves del banco ni dinero: esas preguntas no son para hacer estadística.', en: 'Ask for the ID card and read the name. If in doubt, call the ONE before answering. Never give bank passwords or money: those questions are not for statistics.', de: 'Lassen Sie sich den Ausweis zeigen und lesen Sie den Namen. Rufen Sie im Zweifel vorher die ONE an. Geben Sie keine Bankpasswörter und kein Geld: Das hat mit Statistik nichts zu tun.' } },
    { q: { es: '¿Cada cuánto hay censo?', en: 'How often is there a census?', de: 'Wie oft wird gezählt?' }, a: { es: 'La ley manda uno de población cada diez años, contados desde 1960. La fecha la pone un decreto.', en: 'The law orders a population census every ten years, counted from 1960. A decree sets the date.', de: 'Das Gesetz verlangt alle zehn Jahre eine Volkszählung, gerechnet ab 1960. Das Datum legt ein Dekret fest.' } },
    { q: { es: '¿Me pagan por ayudar en el censo?', en: 'Am I paid for helping with the census?', de: 'Werde ich für Hilfe beim Zensus bezahlt?' }, a: { es: 'Depende. La ley dice que la ayuda es gratis o como lo decida el Poder Ejecutivo. Si lo contratan, pida las condiciones por escrito.', en: 'It depends. The law says help is free, or as the Executive decides. If you are hired, ask for the terms in writing.', de: 'Das kommt darauf an. Laut Gesetz ist die Hilfe unentgeltlich oder so, wie die Exekutive es festlegt. Werden Sie angestellt, verlangen Sie die Bedingungen schriftlich.' } },
    { q: { es: 'Me llegó una carta pidiendo datos de mi empresa. ¿La ignoro?', en: 'I got a letter asking for my company’s data. Can I ignore it?', de: 'Ich bekam einen Brief mit Fragen zu meiner Firma. Kann ich ihn ignorieren?' }, a: { es: 'No la deje pasar. Compruebe que viene de la ONE y mire la fecha límite. Un abogado de Juris puede ayudarle a contestar si pide algo delicado.', en: 'Do not let it slide. Check it comes from the ONE and look at the deadline. A Juris lawyer can help you reply if it asks for something sensitive.', de: 'Lassen Sie ihn nicht liegen. Prüfen Sie, ob er von der ONE kommt, und sehen Sie auf die Frist. Bei heiklen Fragen kann ein Anwalt oder eine Anwältin von Juris helfen.' } },
  ],
  services: ['datos-personales', 'derechos-datos'],
  related: ['ley-172-13-proteccion-de-datos', 'ley-200-04-acceso-a-la-informacion', 'ley-176-07-municipios'],
  sources: [
    { name: 'Senado de la República, Memoria Histórica: Ley núm. 5096 de 1959 (Colección de Leyes de 1959, tomo 1, páginas 85–96, PDF)', url: B + '4bf3937b-1641-42c5-ba8b-4ebd2253b551/content' },
    { name: 'Senado de la República, Memoria Histórica: Ley núm. 5906 de 1962, que modifica los artículos 13, 14, 15 y 17 (Colección de Leyes de 1962, tomo 1, páginas 511–513, PDF)', url: B + '10fd174c-5bbe-4369-b1f7-77c5bdbebd10/content' },
    { name: 'Oficina Nacional de Estadística: memoria institucional de 2025, base legal (texto, archivo del Senado)', url: B + '03c16f0e-016c-4aea-b077-841e6c699b5d/content' },
  ],
  checked: '2026-12-24',
  fulltext: { name: 'Senado de la República, Memoria Histórica (Colección de Leyes de 1959, tomo 1)', url: B + '4bf3937b-1641-42c5-ba8b-4ebd2253b551/content', fetched: '2026-12-24', edition: { es: 'texto original de 1959 (páginas 85–96 del tomo), sin las modificaciones de 1962', en: 'original 1959 text (pages 85–96 of the volume), without the 1962 changes', de: 'Originaltext von 1959 (Seiten 85–96 des Bandes), ohne die Änderungen von 1962' }, ocr: true, page: 86 },
};
