// Ley núm. 111 sobre Exequátur de Profesionales (1942), with its changes of 1946, 1954 and 1961. Sources at the end.
const B = 'https://memoriahistorica.senadord.gob.do/server/api/core/bitstreams/';
module.exports = {
  id: 'ley-111-exequatur-profesional',
  number: '111',
  kind: 'ley',
  short: { es: 'Ley del Exequátur', en: 'Professional Licence (Exequátur) Law', de: 'Gesetz über die Berufszulassung (Exequátur)' },
  official: 'Ley núm. 111, sobre Exequátur de Profesionales',
  date: '1942-11-03',
  gaceta: 'G. O. núm. 5822',
  status: {
    code: 'modificada',
    note: {
      es: 'Vigente, con cambios. La Ley 3985 de 1954 cambió los artículos 8 y 9, y la Ley 5608 de 1961 cambió el artículo 6. Los decretos que dan exequátur la citan como su base. Desde agosto de 2026, el Código Penal castiga aparte a quien ejerce sin exequátur.',
      en: 'In force, with changes. Law 3985 of 1954 changed articles 8 and 9, and Law 5608 of 1961 changed article 6. The decrees that grant exequáturs cite it as their basis. Since August 2026 the Penal Code separately punishes those who practise without an exequátur.',
      de: 'In Kraft, mit Änderungen. Die Ley 3985 von 1954 änderte die Artikel 8 und 9, die Ley 5608 von 1961 den Artikel 6. Die Dekrete, die ein Exequátur erteilen, stützen sich darauf. Seit August 2026 bestraft das Strafgesetzbuch gesondert, wer ohne Exequátur arbeitet.',
    },
  },
  topic: 'trabajo',
  summary: {
    es: 'Ley 111 explicada fácil: qué es el exequátur, quién lo necesita, cómo se pide, qué pasa si trabaja sin él y cuándo se lo quitan.',
    en: 'Law 111 in plain words: what the exequátur is, who needs it, how to apply, what happens if you work without it and when it is taken away.',
    de: 'Ley 111 einfach erklärt: was das Exequátur ist, wer es braucht, wie man es beantragt, was ohne es droht und wann man es verliert.',
  },
  intro: {
    es: 'El título dice que usted estudió. El exequátur dice que usted puede ejercer. Es un permiso que da el Presidente por decreto. Lo pide esta ley de 1942 para las carreras que exigen título de universidad.',
    en: 'The degree says you studied. The exequátur says you may practise. It is a permit the President gives by decree. This 1942 law requires it for careers that need a university degree.',
    de: 'Der Abschluss sagt, dass Sie studiert haben. Das Exequátur sagt, dass Sie den Beruf ausüben dürfen. Der Präsident erteilt es per Dekret. Dieses Gesetz von 1942 verlangt es für Berufe, die einen Universitätsabschluss erfordern.',
  },
  rights: [
    { es: 'Puede preguntarle a su médico, a su abogado o a su ingeniero por su exequátur. El decreto que lo da sale en la Gaceta Oficial.', en: 'You can ask your doctor, lawyer or engineer for their exequátur. The decree granting it is published in the Official Gazette.', de: 'Sie dürfen Ihren Arzt, Anwalt oder Ingenieur nach dem Exequátur fragen. Das Dekret steht im Amtsblatt.' },
    { es: 'Puede ejercer con un título de otro país, si primero lo revalida aquí.', en: 'You can practise with a degree from another country, if you first have it validated here.', de: 'Sie dürfen mit einem ausländischen Abschluss arbeiten, wenn Sie ihn hier zuerst anerkennen lassen.' },
    { es: 'Su exequátur no se lo quitan por capricho. Por mala conducta decide un tribunal, y la suspensión tiene un tope.', en: 'Your exequátur cannot be taken away on a whim. For misconduct a court decides, and the suspension has a limit.', de: 'Ihr Exequátur nimmt Ihnen niemand aus Laune weg. Bei Fehlverhalten entscheidet ein Gericht, und die Sperre ist begrenzt.' },
  ],
  duties: [
    { es: 'Saque el exequátur antes de ejercer. Con el título solo no basta.', en: 'Get the exequátur before you practise. The degree alone is not enough.', de: 'Holen Sie das Exequátur, bevor Sie den Beruf ausüben. Der Abschluss allein reicht nicht.' },
    { es: 'Si ejerce sin él, el Código Penal de hoy manda de dos a tres años de prisión y multa de nueve a quince salarios mínimos del sector público.', en: 'If you practise without it, today’s Penal Code sets two to three years in prison and a fine of nine to fifteen public-sector minimum wages.', de: 'Wer ohne es arbeitet, dem drohen nach dem heutigen Strafgesetzbuch zwei bis drei Jahre Gefängnis und eine Geldstrafe von neun bis fünfzehn Mindestlöhnen des öffentlichen Sektors.' },
    { es: 'Cumpla también lo que pide la ley de su carrera, como inscribirse en su colegio cuando sea obligatorio.', en: 'Also meet what the law of your profession asks, such as joining its association when that is compulsory.', de: 'Erfüllen Sie auch, was das Gesetz Ihres Berufs verlangt, zum Beispiel den Beitritt zur Kammer, wenn er Pflicht ist.' },
  ],
  parts: [
    {
      h: { es: '¿Qué es el exequátur?', en: 'What is the exequátur?', de: 'Was ist das Exequátur?' },
      p: {
        es: 'Es el permiso del Estado para ejercer una carrera. Lo da el Poder Ejecutivo, o sea, el Presidente. Hace falta para toda profesión que pida un título de universidad (artículo 1).\n\nHay otro exequátur que no tiene que ver con este. Es el que permite usar aquí una sentencia de otro país. Se llaman igual, pero son dos cosas distintas.',
        en: 'It is the State’s permit to practise a profession. The Executive, that is, the President, gives it. It is needed for every profession that requires a university degree (article 1).\n\nThere is another exequátur that has nothing to do with this one. It is the one that lets a foreign judgment be used here. They share a name, but they are two different things.',
        de: 'Es ist die Erlaubnis des Staates, einen Beruf auszuüben. Sie kommt von der Exekutive, also vom Präsidenten. Nötig ist sie für jeden Beruf, der einen Universitätsabschluss verlangt (Artikel 1).\n\nEs gibt noch ein anderes Exequátur, das damit nichts zu tun hat. Mit ihm lässt sich ein ausländisches Urteil hier verwenden. Beide heißen gleich, sind aber verschieden.',
      },
    },
    {
      h: { es: '¿Qué papeles se piden?', en: 'Which papers are asked for?', de: 'Welche Papiere braucht man?' },
      p: {
        es: 'La ley pide el título. Si es de fuera, pide también la reválida. Pide un certificado de buena conducta de la fiscalía o la Procuraduría, y el recibo del pago (artículo 3). Además, lo que exija la ley de cada carrera.\n\nEl Ministerio de Educación Superior (MESCYT) puso al día la lista en su Resolución 001-2023. Pide título de grado, una carta al Presidente y copia del título legalizado por el Ministerio. Algunas carreras llevan papeles de más. Pregunte por la lista de la suya antes de empezar.',
        en: 'The law asks for the degree. If it is from abroad, it also asks for the validation. It asks for a certificate of good conduct from the prosecutor’s office, and the payment receipt (article 3). Plus whatever the law of each profession requires.\n\nThe Ministry of Higher Education (MESCYT) updated the list in its Resolution 001-2023. It asks for an undergraduate degree, a letter to the President and a copy of the degree legalised by the Ministry. Some careers need extra papers. Ask for the list for yours before you start.',
        de: 'Das Gesetz verlangt den Abschluss. Kommt er aus dem Ausland, verlangt es auch die Anerkennung. Dazu kommen ein Führungszeugnis der Staatsanwaltschaft und der Zahlungsbeleg (Artikel 3) sowie alles, was das Gesetz des jeweiligen Berufs fordert.\n\nDas Hochschulministerium (MESCYT) hat die Liste mit der Resolution 001-2023 aktualisiert. Es verlangt einen Hochschulabschluss, einen Brief an den Präsidenten und eine vom Ministerium beglaubigte Kopie des Abschlusses. Manche Berufe brauchen mehr. Fragen Sie vorher nach der Liste für Ihren Beruf.',
      },
    },
    {
      h: { es: '¿Dónde se pide?', en: 'Where do you apply?', de: 'Wo stellt man den Antrag?' },
      p: {
        es: 'Depende de la carrera (artículo 2). Las de salud van por la institución de Salud Pública. Las de abogado y notario, por la Procuraduría General. Las de ingeniero, arquitecto y agrimensor, por Obras Públicas. Las demás, por Educación.\n\nLos nombres de esas oficinas cambiaron desde 1942. Hoy el MESCYT legaliza los títulos y publica los requisitos. Cuando el Presidente firma, el decreto sale en la Gaceta Oficial (artículo 4).',
        en: 'It depends on the career (article 2). Health careers go through the health authority. Lawyers and notaries, through the Attorney General’s Office. Engineers, architects and surveyors, through Public Works. The rest, through Education.\n\nThe names of those offices have changed since 1942. Today MESCYT legalises degrees and publishes the requirements. When the President signs, the decree appears in the Official Gazette (article 4).',
        de: 'Das hängt vom Beruf ab (Artikel 2). Gesundheitsberufe laufen über die Gesundheitsbehörde. Anwälte und Notare über die Generalstaatsanwaltschaft. Ingenieure, Architekten und Vermesser über das Bauministerium. Die übrigen über das Bildungswesen.\n\nDie Namen dieser Ämter haben sich seit 1942 geändert. Heute beglaubigt das MESCYT die Abschlüsse und veröffentlicht die Anforderungen. Unterschreibt der Präsident, erscheint das Dekret im Amtsblatt (Artikel 4).',
      },
    },
    {
      h: { es: '¿Y si alguien ejerce sin exequátur?', en: 'What if someone practises without it?', de: 'Und wenn jemand ohne Exequátur arbeitet?' },
      p: {
        es: 'Antes el castigo era pequeño: la ley de 1942 ponía una multa de cincuenta a doscientos pesos (artículo 7).\n\nEso cambió. El nuevo Código Penal castiga a quien ejerce una profesión sin el exequátur que hace falta. Son de dos a tres años de prisión y multa de nueve a quince salarios mínimos del sector público (artículo 320). Lo mismo le toca a quien usa un título que no es suyo.',
        en: 'The punishment used to be small: the 1942 law set a fine of fifty to two hundred pesos (article 7).\n\nThat changed. The new Penal Code punishes anyone who practises a profession without the exequátur it needs. It is two to three years in prison and a fine of nine to fifteen public-sector minimum wages (article 320). The same goes for anyone who uses a degree that is not theirs.',
        de: 'Früher war die Strafe klein: Das Gesetz von 1942 sah eine Geldstrafe von fünfzig bis zweihundert Pesos vor (Artikel 7).\n\nDas hat sich geändert. Das neue Strafgesetzbuch bestraft, wer einen Beruf ohne das nötige Exequátur ausübt: zwei bis drei Jahre Gefängnis und eine Geldstrafe von neun bis fünfzehn Mindestlöhnen des öffentlichen Sektors (Artikel 320). Das gilt auch für den, der einen fremden Titel benutzt.',
      },
    },
    {
      h: { es: '¿Se puede perder el exequátur?', en: 'Can you lose the exequátur?', de: 'Kann man das Exequátur verlieren?' },
      p: {
        es: 'Sí. Desde 1954, si un profesional tiene una mala conducta notoria en su trabajo, la Suprema Corte de Justicia puede quitárselo hasta por un año. Si lo vuelve a hacer, hasta por cinco años (artículo 8).\n\nSi lo condenan de forma definitiva a una pena criminal, el exequátur queda cancelado (artículo 9). Si después se rehabilita, puede recibir uno nuevo.\n\nLos abogados y los notarios tienen además sus propias leyes, con sus propias reglas de disciplina.',
        en: 'Yes. Since 1954, if a professional is guilty of notorious misconduct at work, the Supreme Court of Justice can take it away for up to one year. If it happens again, for up to five years (article 8).\n\nIf they are finally sentenced to a criminal penalty, the exequátur is cancelled (article 9). If they are later rehabilitated, they can be given a new one.\n\nLawyers and notaries also have their own laws, with their own disciplinary rules.',
        de: 'Ja. Seit 1954 kann der Oberste Gerichtshof es bei offenkundigem Fehlverhalten im Beruf für bis zu ein Jahr entziehen. Im Wiederholungsfall für bis zu fünf Jahre (Artikel 8).\n\nWird jemand rechtskräftig zu einer Kriminalstrafe verurteilt, erlischt das Exequátur (Artikel 9). Nach einer Rehabilitierung kann ein neues erteilt werden.\n\nAnwälte und Notare haben zusätzlich eigene Gesetze mit eigenen Disziplinarregeln.',
      },
    },
  ],
  story: {
    es: 'Yokasta se graduó de psicología en Santiago. Le ofrecieron un consultorio y quería empezar el lunes. Su tía le dijo: "Mi hija, primero el exequátur". Yokasta llevó su título a legalizar, buscó la lista de su carrera y depositó todo. Empezó a atender cuando salió su nombre en el decreto. Lo tiene en la pared, al lado del título.',
    en: 'Yokasta graduated in psychology in Santiago. She was offered an office and wanted to start on Monday. Her aunt told her: "Exequátur first, dear". Yokasta had her degree legalised, looked up the list for her career and handed everything in. She began seeing patients when her name came out in the decree. It hangs on her wall, next to the degree.',
    de: 'Yokasta schloss in Santiago ihr Psychologiestudium ab. Man bot ihr eine Praxis an, und sie wollte am Montag anfangen. Ihre Tante sagte: „Erst das Exequátur, mein Kind.“ Yokasta ließ ihren Abschluss beglaubigen, suchte die Liste für ihren Beruf und reichte alles ein. Sie begann, als ihr Name im Dekret stand. Es hängt an der Wand neben dem Diplom.',
  },
  history: [
    { year: '1918', es: 'Una Orden Ejecutiva, la número 198, regía el tema antes. La Ley 111 la derogó.', en: 'An Executive Order, number 198, governed the matter before. Law 111 repealed it.', de: 'Vorher galt eine Executive Order, die Nummer 198. Die Ley 111 hob sie auf.' },
    { year: '1942', es: 'Sale la Ley 111. Quien ya ejercía sin exequátur tuvo hasta el 31 de diciembre para pedirlo, pagando menos.', en: 'Law 111 is passed. Those already practising without an exequátur had until 31 December to apply, at a lower fee.', de: 'Die Ley 111 kommt. Wer schon ohne Exequátur arbeitete, konnte es bis zum 31. Dezember günstiger beantragen.' },
    { year: '1954', es: 'La Ley 3985 le pasa a la Suprema Corte el castigo por mala conducta, que antes ponía el Presidente.', en: 'Law 3985 hands punishment for misconduct to the Supreme Court; before, the President decided it.', de: 'Die Ley 3985 überträgt die Strafe bei Fehlverhalten dem Obersten Gerichtshof; vorher entschied der Präsident.' },
    { year: '1961', es: 'La Ley 5608 deja el derecho en treinta pesos para todas las carreras, aparte de otros impuestos.', en: 'Law 5608 sets the fee at thirty pesos for all careers, apart from other taxes.', de: 'Die Ley 5608 setzt die Gebühr für alle Berufe auf dreißig Pesos fest, neben anderen Abgaben.' },
    { year: '2026', es: 'Empieza a regir el nuevo Código Penal, con prisión para quien ejerce sin exequátur.', en: 'The new Penal Code takes effect, with prison for practising without an exequátur.', de: 'Das neue Strafgesetzbuch tritt in Kraft, mit Gefängnis für Arbeit ohne Exequátur.' },
  ],
  quiz: [
    { q: { es: 'Con el título de la universidad ya puede ejercer cualquier carrera.', en: 'With a university degree you can already practise any career.', de: 'Mit dem Universitätsabschluss darf man sofort jeden Beruf ausüben.' }, true: false, a: { es: 'Falta el exequátur, el permiso que da el Presidente por decreto.', en: 'You still need the exequátur, the permit the President gives by decree.', de: 'Es fehlt das Exequátur, die Erlaubnis des Präsidenten per Dekret.' } },
    { q: { es: 'El decreto que da el exequátur se publica.', en: 'The decree granting the exequátur is published.', de: 'Das Dekret über das Exequátur wird veröffentlicht.' }, true: true, a: { es: 'Sale en la Gaceta Oficial, según el artículo 4.', en: 'It appears in the Official Gazette, under article 4.', de: 'Es erscheint nach Artikel 4 im Amtsblatt.' } },
    { q: { es: 'Ejercer sin exequátur solo cuesta una multa pequeña.', en: 'Practising without an exequátur only costs a small fine.', de: 'Ohne Exequátur zu arbeiten kostet nur eine kleine Geldstrafe.' }, true: false, a: { es: 'El Código Penal de hoy manda de dos a tres años de prisión, además de la multa.', en: 'Today’s Penal Code sets two to three years in prison, plus the fine.', de: 'Das heutige Strafgesetzbuch sieht zwei bis drei Jahre Gefängnis und dazu eine Geldstrafe vor.' } },
  ],
  joke: { es: 'El título se cuelga en la sala para que lo vea la vecina. El exequátur, en el consultorio, para que lo vea el inspector.', en: 'You hang the degree in the living room for the neighbour to see. The exequátur goes in the office, for the inspector.', de: 'Das Diplom hängt im Wohnzimmer, damit die Nachbarin es sieht. Das Exequátur hängt in der Praxis, damit der Inspektor es sieht.' },
  articles: [
    { n: '1', es: 'Para ejercer una carrera que exige título de universidad hace falta el exequátur del Poder Ejecutivo.', en: 'To practise a career that requires a university degree you need the exequátur from the Executive.', de: 'Wer einen Beruf mit Universitätsabschluss ausübt, braucht das Exequátur der Exekutive.' },
    { n: '3', es: 'Papeles: título, reválida si es de fuera, certificado de buena conducta y recibo de pago.', en: 'Papers: degree, validation if foreign, certificate of good conduct and payment receipt.', de: 'Papiere: Abschluss, Anerkennung bei ausländischem Abschluss, Führungszeugnis und Zahlungsbeleg.' },
    { n: '4', es: 'El decreto que lo concede se publica en la Gaceta Oficial.', en: 'The decree granting it is published in the Official Gazette.', de: 'Das Dekret wird im Amtsblatt veröffentlicht.' },
    { n: '8', es: 'La Suprema Corte puede quitarlo por mala conducta notoria: hasta un año, y hasta cinco si se repite (texto de la Ley 3985).', en: 'The Supreme Court can withdraw it for notorious misconduct: up to one year, and up to five if repeated (text of Law 3985).', de: 'Der Oberste Gerichtshof kann es bei offenkundigem Fehlverhalten entziehen: bis zu einem Jahr, bei Wiederholung bis zu fünf (Fassung der Ley 3985).' },
    { n: '320', ley: 'ley-74-25-codigo-penal', es: 'Dos a tres años de prisión y multa para quien ejerce sin el exequátur que hace falta o usa un título ajeno.', en: 'Two to three years in prison and a fine for practising without the required exequátur or using someone else’s degree.', de: 'Zwei bis drei Jahre Gefängnis und Geldstrafe für Arbeit ohne nötiges Exequátur oder mit fremdem Titel.' },
  ],
  faq: [
    { q: { es: '¿Cuánto cuesta el exequátur?', en: 'How much does the exequátur cost?', de: 'Was kostet das Exequátur?' }, a: { es: 'La ley fija un derecho de treinta pesos desde 1961, pero dice que se pagan aparte otros impuestos. Pregunte el costo total de hoy en la oficina que recibe su solicitud.', en: 'The law has set a fee of thirty pesos since 1961, but says other taxes are paid separately. Ask the office that takes your application for today’s total cost.', de: 'Das Gesetz nennt seit 1961 eine Gebühr von dreißig Pesos, andere Abgaben kommen aber dazu. Fragen Sie das zuständige Amt nach den heutigen Gesamtkosten.' } },
    { q: { es: 'Estudié en otro país. ¿Puedo ejercer aquí?', en: 'I studied in another country. Can I practise here?', de: 'Ich habe im Ausland studiert. Darf ich hier arbeiten?' }, a: { es: 'Sí, pero en dos pasos. Primero revalide su título aquí. Después pida el exequátur con esa reválida.', en: 'Yes, but in two steps. First have your degree validated here. Then apply for the exequátur with that validation.', de: 'Ja, aber in zwei Schritten. Lassen Sie zuerst Ihren Abschluss hier anerkennen. Beantragen Sie dann mit der Anerkennung das Exequátur.' } },
    { q: { es: '¿Cómo sé si un profesional tiene exequátur?', en: 'How do I know if a professional has an exequátur?', de: 'Wie erfahre ich, ob jemand ein Exequátur hat?' }, a: { es: 'Pídale el número y la fecha de su decreto. El decreto trae su nombre y está en la Gaceta Oficial, así que se puede comprobar.', en: 'Ask for the number and date of their decree. The decree carries their name and is in the Official Gazette, so it can be checked.', de: 'Fragen Sie nach Nummer und Datum des Dekrets. Es nennt den Namen und steht im Amtsblatt, lässt sich also prüfen.' } },
    { q: { es: '¿Un técnico necesita exequátur?', en: 'Does a technician need an exequátur?', de: 'Braucht ein Techniker ein Exequátur?' }, a: { es: 'Esta ley habla de las carreras que piden título de universidad. Si su oficio no lo pide, esta ley no le exige exequátur. Puede haber otra ley que pida una licencia.', en: 'This law speaks of careers that require a university degree. If your trade does not, this law does not ask you for an exequátur. Another law may require a licence.', de: 'Dieses Gesetz betrifft Berufe mit Universitätsabschluss. Verlangt Ihr Beruf keinen, fordert es kein Exequátur. Ein anderes Gesetz kann aber eine Lizenz verlangen.' } },
    { q: { es: 'Un profesional me trató muy mal. ¿Qué hago?', en: 'A professional treated me very badly. What can I do?', de: 'Ein Fachmann hat mich sehr schlecht behandelt. Was tun?' }, a: { es: 'Guarde sus pruebas: recibos, mensajes e informes. Hay un camino de disciplina, que puede llegar a quitarle el exequátur, y otro para reclamar su dinero. Un abogado de Juris puede decirle cuál le conviene.', en: 'Keep your evidence: receipts, messages and reports. There is a disciplinary route, which can end in losing the exequátur, and another to claim your money. A Juris lawyer can tell you which suits you.', de: 'Heben Sie Beweise auf: Quittungen, Nachrichten und Berichte. Es gibt einen Disziplinarweg, der bis zum Entzug des Exequátur führen kann, und einen anderen für Ihr Geld. Ein Anwalt oder eine Anwältin von Juris kann Ihnen sagen, was passt.' } },
  ],
  services: ['exequatur-profesional', 'titulos-academicos', 'convalidacion-estudios', 'colegios-profesionales', 'reclamo-profesional'],
  related: ['ley-139-01-educacion-superior', 'ley-3-19-colegio-de-abogados', 'ley-140-15-notariado', 'ley-74-25-codigo-penal'],
  sources: [
    { name: 'Senado de la República, Memoria Histórica: Ley núm. 111 de 1942, G. O. 5822 (Colección de Leyes de 1942, tomo 1, páginas 383–385, PDF)', url: B + '7cbe84b7-aaa7-4c21-a4a3-90040b72e3af/content' },
    { name: 'Biblioteca del Congreso Nacional: Ley núm. 3985 de 1954, que modifica los artículos 8 y 9 (Colección de Leyes de 1954, PDF)', url: 'https://bibliotecadelcongreso.gob.do/leyes/1954_Tomo1.pdf' },
    { name: 'Senado de la República, Memoria Histórica: Ley núm. 5608 de 1961, que modifica el artículo 6 (Gaceta Oficial de 1961, PDF)', url: B + '5c1e94da-e7f3-4747-b81c-93c60ced746a/content' },
    { name: 'Consultoría Jurídica del Poder Ejecutivo: Ley núm. 74-25, Código Penal, artículo 320 (PDF)', url: 'https://www.consultoria.gov.do/uploads/1786715550029-89900852-b31a-4c39-886b-346f6607120e.pdf' },
    { name: 'Presidencia de la República: requisitos generales del exequátur según la Resolución 001-2023 del MESCYT', url: 'https://presidencia.gob.do/noticias/mescyt-informa-que-trabaja-para-agilizar-y-eficientizar-procesos-de-entrega-exequatur' },
    { name: 'Biblioteca del Congreso Nacional: Gaceta Oficial de 2022, Decreto 229-22, que otorga exequátur con base en la Ley 111 (PDF del año)', url: 'https://bibliotecadelcongreso.gob.do/gaceta/Gaceta_oficial_2022.pdf' },
  ],
  checked: '2026-12-24',
  fulltext: { name: 'Senado de la República, Memoria Histórica (Colección de Leyes de 1942, tomo 1)', url: B + '7cbe84b7-aaa7-4c21-a4a3-90040b72e3af/content', fetched: '2026-12-24', edition: { es: 'texto original de 1942 (páginas 383–385 del tomo), sin las modificaciones de 1946, 1954 y 1961', en: 'original 1942 text (pages 383–385 of the volume), without the changes of 1946, 1954 and 1961', de: 'Originaltext von 1942 (Seiten 383–385 des Bandes), ohne die Änderungen von 1946, 1954 und 1961' }, ocr: true, page: 384 },
};
