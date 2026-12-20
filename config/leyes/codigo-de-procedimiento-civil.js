// Código de Procedimiento Civil de la República Dominicana (texto que publica el Registro Inmobiliario). Sources at the end.
module.exports = {
  id: 'codigo-de-procedimiento-civil',
  number: null,
  kind: 'codigo',
  short: { es: 'Código de Procedimiento Civil', en: 'Code of Civil Procedure', de: 'Zivilprozessordnung' },
  official: 'Código de Procedimiento Civil de la República Dominicana',
  date: null,
  gaceta: null,
  status: {
    code: 'modificada',
    note: {
      es: 'Sigue vigente, con muchas modificaciones; entre ellas, la Ley 845 de 1978 y la Ley 38-98, y la Ley 834 de 1978, que sustituyó partes del código (por ejemplo, las pruebas por testigos y los referimientos). El recurso de casación se rige hoy por la Ley 2-23.',
      en: 'Still in force, with many amendments, among them Law 845 of 1978, Law 38-98, and Law 834 of 1978, which replaced parts of the code (for example witness evidence and summary "référé" proceedings). Cassation appeals are now governed by Law 2-23.',
    },
  },
  topic: 'base',
  summary: {
    es: 'El Código de Procedimiento Civil explicado fácil: demanda, emplazamiento, sentencia en defecto, apelación, embargos y lo que no le pueden embargar.',
    en: 'The Code of Civil Procedure in plain words: lawsuits, summons, default judgments, appeals, seizures and what cannot be seized from you.',
    de: 'Die Zivilprozessordnung einfach erklärt: Klage, Ladung, Versäumnisurteil, Berufung, Pfändungen und was man Ihnen nicht pfänden darf.',
  },
  intro: {
    es: 'Si el Código Civil dice qué derechos tiene usted, el Código de Procedimiento Civil dice cómo reclamarlos ante un tribunal: cómo se demanda, cómo se avisa a la otra parte, qué pasa si alguien no va a la audiencia, cómo se apela y cómo se cobra con un embargo. Aquí le explicamos las partes que más se encuentran en la vida.',
    en: 'If the Civil Code says what rights you have, the Code of Civil Procedure says how to claim them in court: how to sue, how the other side is notified, what happens if someone does not attend, how to appeal, and how a debt is collected by seizure. Here we explain the parts people meet most often.',
  },
  rights: [
    { es: 'Si lo demandan, el alguacil tiene que entregarle el papel a usted mismo o en su casa.', en: 'If you are sued, the bailiff has to hand the paper to you in person or at your home.', de: 'Wenn Sie verklagt werden, muss der Gerichtsvollzieher (alguacil) Ihnen das Schriftstück persönlich oder bei Ihnen zu Hause übergeben.' },
    { es: 'Si perdió el caso y la ley permite apelar, tiene un mes para hacerlo.', en: 'If you lost the case and the law allows an appeal, you have one month to file it.' },
    { es: 'Si lo condenaron sin oírle, a veces puede pedir al mismo tribunal que vuelva a ver el caso. Eso se llama oposición.', en: 'If you were judged without being heard, you can sometimes ask the same court to look at the case again. That is called opposition.' },
    { es: 'Por regla general, no le pueden embargar su cama, su ropa, sus herramientas de trabajo ni la comida de su familia para un mes.', en: 'As a rule, they can’t seize your bed, your clothes, your work tools or your family’s food for a month.' },
    { es: 'Aunque lo embarguen, puede quedarse, a su elección, con una vaca, tres ovejas o dos chivos y su comida de un mes.', en: 'Even if your goods are seized, you can keep, as you choose, one cow, three sheep or two goats and their feed for a month.' },
    { es: 'En un embargo retentivo, no le pueden congelar más del doble de la deuda.', en: 'In a garnishment, they can’t freeze more than twice the debt.' },
  ],
  duties: [
    { es: 'No guarde el acto de alguacil en la gaveta: los plazos empiezan a correr desde que se lo entregan.', en: 'Don’t put the bailiff’s notice in a drawer: the deadlines start running the day you get it.' },
    { es: 'Si no va a la audiencia, el tribunal puede fallar sin oírle.', en: 'If you don’t go to the hearing, the court can decide without hearing you.' },
    { es: 'La oposición hay que notificarla dentro de quince días desde que le notifican la sentencia; si no, se pierde ese derecho.', en: 'Opposition must be served within fifteen days of being served the judgment; otherwise that right is lost.' },
    { es: 'Para la casación ante la Suprema Corte tiene veinte días hábiles desde que le notifican la sentencia, salvo otro plazo especial.', en: 'For cassation before the Supreme Court you have twenty working days from notice of the judgment, unless another special deadline applies.' },
  ],
  parts: [
    {
      h: { es: '¿Qué tribunal ve mi caso?', en: 'Which court hears my case?' },
      p: {
        es: 'Los casos pequeños de dinero o de cosas muebles van ante el juzgado de paz, y los más grandes ante el tribunal de primera instancia (artículo 1). Los montos que fija el código para cada uno están escritos en pesos de otra época y han cambiado con leyes posteriores, así que conviene confirmarlos antes de demandar.\n\nUna regla útil para quien alquila: el juzgado de paz conoce las demandas por pago de alquileres, los desahucios, la rescisión del alquiler por falta de pago y los desalojos (artículo 1, párrafo 2). Eso incluye arrendamientos que se pagan en frutos o con parte de la cosecha, y los contratos con colonos aparceros (quien trabaja la tierra ajena y reparte la cosecha con el dueño).',
        en: 'Small cases over money or movable things go to the justice of the peace court, larger ones to the court of first instance (article 1). The amounts the code sets for each are written in old pesos and have been changed by later laws, so check them before suing.\n\nA useful rule for tenants and landlords: the justice of the peace hears claims for unpaid rent, evictions, termination of a lease for non-payment and removals (article 1, paragraph 2). That includes leases paid in produce or with part of the harvest, and sharecropping contracts (someone who works another\'s land and splits the harvest with the owner).',
      },
    },
    {
      h: { es: '¿Cómo me avisan de que me demandaron?', en: 'How am I told I have been sued?' },
      p: {
        es: 'Una demanda empieza con un emplazamiento: un acto que un alguacil le entrega a usted (el acto de alguacil). El artículo 61 dice lo que tiene que decir, bajo pena de que no valga: la fecha y el lugar, el nombre y domicilio de quien demanda, el abogado que lo representa, el alguacil, a quién se entregó la copia, qué se reclama y por qué, y el tribunal.\n\nEl alguacil tiene que entregarlo a usted mismo o en su casa (artículo 68). Si no encuentra a nadie de la familia ni empleados, se lo deja a un vecino, que firma.\n\nNo deje el papel en la gaveta. Los plazos se cuentan desde esa entrega, sin contar el día en que se la hicieron ni el día final, y se alargan un día por cada treinta kilómetros de distancia (artículo 1033).',
        en: 'A lawsuit starts with a summons: a document a bailiff delivers to you (the "acto de alguacil"). Article 61 says what it must contain, or it is void: date and place, the claimant\'s name and address, their lawyer, the bailiff, who received the copy, what is claimed and why, and the court.\n\nThe bailiff must hand it to you personally or at your home (article 68). If nobody from the household or staff is there, it is left with a neighbour, who signs.\n\nDo not leave the paper in a drawer. Time limits run from that delivery, not counting the day of delivery or the final day, and are extended by one day for every thirty kilometres of distance (article 1033).',
      },
    },
    {
      h: { es: '¿Qué pasa si no voy a la audiencia?', en: 'What if I do not go to the hearing?' },
      p: {
        es: 'Si la persona demandada no comparece como manda la ley, o el abogado que la representa no se presenta el día de la audiencia, el tribunal pronuncia el defecto y puede fallar sin oírle (artículo 149). Eso se llama una sentencia en defecto.\n\nCuando la ley la permite, contra esa sentencia se puede hacer oposición, que es pedirle al mismo tribunal que vuelva a ver el caso. Hay que notificarla dentro de los quince días después de que le notifiquen la sentencia, o se pierde ese derecho (artículo 157).\n\nLa mejor defensa empieza el día que le llega el emplazamiento: lléveselo a un abogado de Juris para que él o ella vea los plazos.',
        en: 'If the defendant does not appear as the law requires, or their lawyer does not show up on the hearing day, the court declares default and may rule without hearing them (article 149). That is a default judgment.\n\nWhere the law allows it, that judgment can be challenged by "oposición", asking the same court to look at the case again. It must be served within fifteen days after the judgment is served on you, or the right is lost (article 157).\n\nThe best defence starts the day the summons arrives: take it to a Juris lawyer so he or she can check the deadlines.',
      },
    },
    {
      h: { es: '¿Cuánto tiempo tengo para apelar?', en: 'How long do I have to appeal?' },
      p: {
        es: 'Si usted perdió en primera instancia y la ley permite apelar, el plazo es de un mes, tanto en materia civil como comercial (artículo 443). Cuando la sentencia es contradictoria (las dos partes estuvieron o se considera que estuvieron), el mes se cuenta desde que le notifican la sentencia a usted o en su domicilio.\n\nDespués de la corte de apelación queda la casación ante la Suprema Corte de Justicia, que revisa si se aplicó bien la ley. Ese recurso ya no está en el viejo procedimiento: hoy lo regula la Ley 2-23, que da veinte días hábiles desde la notificación de la sentencia, salvo otro plazo especial, y diez días hábiles en los referimientos (artículo 14 de esa ley).',
        en: 'If you lost at first instance and the law allows an appeal, the time limit is one month, in civil and commercial matters alike (article 443). When the judgment is "contradictory" (both parties appeared or are deemed to have), the month runs from service of the judgment on you or at your home.\n\nAfter the court of appeal comes cassation before the Supreme Court, which checks whether the law was applied correctly. That appeal is no longer under the old procedure: it is now governed by Law 2-23, which gives twenty working days from service of the judgment, unless a special period applies, and ten working days in summary référé matters (article 14 of that law).',
      },
    },
    {
      h: { es: '¿Cómo se cobra una deuda con un embargo?', en: 'How is a debt collected by seizure?' },
      p: {
        es: 'El código tiene varios embargos:\n\nEl embargo conservatorio (artículo 48): si hay urgencia y el cobro parece en peligro, un juez puede autorizar al acreedor a inmovilizar bienes muebles del deudor antes de la sentencia.\n\nEl embargo retentivo (artículo 557): el acreedor congela el dinero o bienes del deudor que tiene un tercero, como un banco. No puede inmovilizar más del doble de la deuda.\n\nEl embargo ejecutivo (artículo 583): para llevarse y vender los muebles del deudor, primero hay que hacerle un mandamiento de pago por lo menos un día antes.\n\nEl embargo inmobiliario (artículo 673): para una casa o un terreno, también empieza con un mandamiento de pago.\n\nSi a usted le llega un mandamiento de pago, todavía hay tiempo de negociar o de defenderse.',
        en: 'The code has several kinds of seizure:\n\nProtective seizure (article 48): if there is urgency and collection seems at risk, a judge may let the creditor freeze the debtor\'s movable property before judgment.\n\nGarnishment (article 557): the creditor freezes the debtor\'s money or goods held by a third party, such as a bank. It may not freeze more than double the debt.\n\nExecution seizure (article 583): to take and sell the debtor\'s movable property, a payment demand ("mandamiento de pago") must be served at least one day before.\n\nReal estate seizure (article 673): for a house or land, it also starts with a payment demand.\n\nIf you receive a payment demand, there is still time to negotiate or defend yourself.',
      },
    },
    {
      h: { es: '¿Qué no me pueden embargar?', en: 'What cannot be seized from me?' },
      p: {
        es: 'El artículo 592 protege lo que una familia necesita para vivir y trabajar. No se pueden embargar, entre otras cosas: la cama de diario de la persona y de sus hijos que viven con ella, y la ropa que usan; las herramientas de trabajo de los obreros para su oficio; los granos y la comida para mantener a la familia durante un mes; y, a elección de la persona embargada, una vaca, tres ovejas o dos chivos, con la paja, la yerba o el alimento para sostenerlos un mes.\n\nHay excepciones (artículo 593): esos bienes sí se pueden embargar, por ejemplo, para pagar a quien los vendió o prestó el dinero para comprarlos, o por la comida suministrada a la familia.\n\nO sea, al que debe le pueden cobrar, pero no le pueden dejar sin cama, sin machete y sin su vaquita.',
        en: 'Article 592 protects what a family needs to live and work. The following, among others, cannot be seized: the everyday bed of the person and of the children living with them, and the clothes they wear; workers\' tools needed for their trade; grain and food to keep the family for one month; and, at the debtor\'s choice, one cow, three sheep or two goats, with the straw, grass or feed to keep them for a month.\n\nThere are exceptions (article 593): those goods can be seized, for example, to pay whoever sold them or lent the money to buy them, or for food supplied to the family.\n\nIn other words, a debtor can be made to pay, but cannot be left without a bed, a machete and the family cow.',
      },
    },
  ],
  story: {
    es: 'Don Tito, productor de leche en Hato Mayor, le debía a una casa agrícola por un tanque de enfriamiento. Un día llegó un alguacil con un mandamiento de pago. Don Tito se fue a la galería con el papel en la mano, preocupado por sus vacas. Su hijo leyó el Código de Procedimiento Civil y le dijo que la ley no deja embargar una vaca escogida por él, ni la cama ni las herramientas de trabajo; pero que el tanque sí podía embargarse, porque la deuda era justamente por él. Con eso claro, Don Tito fue con un abogado de Juris a la casa agrícola y firmaron un acuerdo de pago. Las vacas siguieron dando leche y el tanque siguió enfriándola.',
    en: 'Don Tito, a dairy farmer in Hato Mayor, owed a farm supply store for a cooling tank. One day a bailiff arrived with a payment demand. Don Tito sat on the porch with the paper in his hand, worried about his cows. His son read the Code of Civil Procedure and told him the law does not allow seizing one cow of his choice, nor the bed or work tools; but the tank could be seized, because the debt was precisely for it. With that clear, Don Tito went with a Juris lawyer to the store and they signed a payment agreement. The cows kept giving milk and the tank kept cooling it.',
  },
  history: [
    { year: '1884', es: 'El 17 de abril de 1884, por el Decreto 2214, el país adopta su Código de Procedimiento Civil, el mismo día que el Código Civil.', en: 'On 17 April 1884, by Decree 2214, the country adopts its Code of Civil Procedure, the same day as the Civil Code.' },
    { year: '1978', es: 'Las leyes 834 y 845 cambian el código: la 834 sustituye partes como la prueba por testigos y los referimientos.', en: 'Laws 834 and 845 change the code: Law 834 replaces parts such as witness evidence and urgent summary hearings.' },
    { year: '1998', es: 'La Ley 38-98 le hace más cambios al código.', en: 'Law 38-98 makes further changes to the code.' },
    { year: '2023', es: 'La Ley 2-23 pone reglas nuevas para el recurso de casación ante la Suprema Corte, con un plazo de veinte días hábiles.', en: 'Law 2-23 sets new rules for appeals to the Supreme Court (casación), with a deadline of twenty working days.' },
  ],
  quiz: [
    { q: { es: 'Si me embargan, me pueden quitar hasta la cama donde duermo.', en: 'If my goods are seized, they can even take the bed I sleep in.' }, true: false, a: { es: 'No. Por regla general no le pueden embargar su cama, su ropa, sus herramientas de trabajo ni la comida de su familia para un mes.', en: 'No. As a rule they cannot seize your bed, your clothes, your work tools or your family’s food for a month.' } },
    { q: { es: 'Si no voy a la audiencia, el tribunal puede decidir sin oírme.', en: 'If I do not go to the hearing, the court can decide without hearing me.' }, true: true, a: { es: 'Sí. Si no se presenta, el tribunal puede fallar en defecto. Por eso no guarde el acto de alguacil en la gaveta.', en: 'Yes. If you do not appear, the court can rule by default. So do not leave the bailiff’s notice in a drawer.' } },
    { q: { es: 'Para apelar una sentencia civil tengo un año.', en: 'I have a year to appeal a civil judgment.' }, true: false, a: { es: 'No. En materia civil y comercial el plazo para apelar es de un mes.', en: 'No. In civil and commercial cases the deadline to appeal is one month.' } },
  ],
  joke: {
    es: 'Dice Compai Fello: "El alguacil es como el aguacero de mayo: uno sabe que viene, pero siempre llega cuando uno tiene la ropa tendía."',
    en: 'Compai Fello (a friendly neighbour) says: "The bailiff is like the May downpour: you know it is coming, but it always arrives when your washing is out on the line."',
  },
  articles: [
    { n: '61', es: 'El acto de emplazamiento debe indicar, bajo pena de nulidad, la fecha, el demandante y el abogado que lo representa, el alguacil, el demandado, a quién se entregó la copia, el objeto de la demanda y el tribunal.', en: 'The summons must state, or be void, the date, the claimant and their lawyer, the bailiff, the defendant, who received the copy, what is claimed, and the court.' },
    { n: '157', es: 'La oposición contra una sentencia en defecto, cuando es admisible, debe notificarse dentro de los quince días de la notificación de la sentencia.', en: 'An objection against a default judgment, where allowed, must be served within fifteen days of service of the judgment.' },
    { n: '443', es: 'El plazo para apelar es de un mes en materia civil y comercial.', en: 'The time limit to appeal is one month in civil and commercial matters.' },
    { n: '592', es: 'No pueden embargarse, entre otros, la cama y la ropa de uso diario, las herramientas del oficio, la comida de la familia por un mes y una vaca, tres ovejas o dos cabras con su forraje.', en: 'Not seizable, among others: everyday bed and clothes, tools of the trade, the family\'s food for a month, and one cow, three sheep or two goats with their feed.' },
  ],
  faq: [
    {
      q: { es: '¿Cuál es el plazo para apelar una sentencia civil en República Dominicana?', en: 'What is the deadline to appeal a civil judgment in the Dominican Republic?' },
      a: { es: 'Un mes, en materia civil y comercial (artículo 443 del Código de Procedimiento Civil). Si la sentencia es contradictoria, se cuenta desde la notificación de la sentencia a la persona condenada o en su domicilio.', en: 'One month, in civil and commercial matters (article 443 of the Code of Civil Procedure). If the judgment is contradictory, it runs from service of the judgment on the losing party or at their home.' },
    },
    {
      q: { es: '¿Qué hago si me llega un acto de alguacil?', en: 'What should I do if I receive a bailiff\'s notice?' },
      a: { es: 'Léalo con calma, vea qué tribunal y qué fecha indica, y no lo guarde: los plazos corren desde que se lo entregan. Si no se presenta, el tribunal puede fallar en defecto (artículo 149). Un abogado de Juris puede revisarlo con usted.', en: 'Read it calmly, note the court and date, and do not put it away: deadlines run from delivery. If you do not appear, the court may rule by default (article 149). A Juris lawyer can review it with you.' },
    },
    {
      q: { es: '¿Qué bienes no se pueden embargar?', en: 'Which goods cannot be seized?' },
      a: { es: 'El artículo 592 protege, entre otros, la cama y la ropa de uso diario de la persona y de sus hijos, las herramientas de su oficio, la comida de la familia por un mes y, a su elección, una vaca, tres ovejas o dos cabras con su alimento por un mes. El artículo 593 trae excepciones.', en: 'Article 592 protects, among others, the everyday bed and clothes of the person and their children, the tools of their trade, the family\'s food for a month and, at their choice, one cow, three sheep or two goats with a month\'s feed. Article 593 sets out exceptions.' },
    },
    {
      q: { es: '¿Qué es el embargo retentivo?', en: 'What is a garnishment (embargo retentivo)?' },
      a: { es: 'Es cuando un acreedor congela el dinero o bienes de su deudor que están en manos de otro, como un banco. El artículo 557 dice que no puede inmovilizar más del doble de la deuda.', en: 'It is when a creditor freezes a debtor\'s money or goods held by someone else, such as a bank. Article 557 says it may not freeze more than double the debt.' },
    },
    {
      q: { es: '¿Cuánto tiempo hay para recurrir en casación?', en: 'How long is there to file a cassation appeal?' },
      a: { es: 'Según el artículo 14 de la Ley 2-23, veinte días hábiles desde la notificación de la sentencia, salvo que una ley fije otro plazo, y diez días hábiles en materia de referimientos.', en: 'Under article 14 of Law 2-23, twenty working days from service of the judgment, unless a law sets another period, and ten working days in référé matters.' },
    },
  ],
  services: ['defensa-demanda', 'demanda-civil', 'apelacion', 'embargo-conservatorio', 'ejecucion', 'oferta-real-pago', 'tercero-embargado', 'bienes-embargados-tercero', 'acto-alguacil', 'subasta-inmueble', 'divorcio-conyuge-ausente', 'particion-judicial', 'inventario-sellos', 'referimiento', 'sentencia-en-defecto', 'suspension-ejecucion', 'subasta-judicial', 'ejecucion-hipotecaria', 'levantamiento-embargo'],
  related: ['codigo-civil', 'constitucion-dominicana', 'ley-140-15-notariado', 'ley-302-honorarios-de-abogados', 'ley-4314-depositos-de-alquiler'],
  sources: [
    { name: 'Registro Inmobiliario: Código de Procedimiento Civil de la República Dominicana (PDF)', url: 'https://ri.gob.do/wp-content/uploads/Marco_Legal/Codigos/Codigo_Procedimiento_Civil.pdf' },
    { name: 'Ministerio de Industria, Comercio y Mipymes: Ley núm. 2-23 sobre Recurso de Casación (PDF)', url: 'https://micm.gob.do/transparencia/images/pdf/transparencia/base-legal-de-la-institucion/leyes/Ley.2_23_Casacion_nueva.pdf' },
    { name: 'Senado, Memoria Histórica: proyecto de Código Civil (cita el Código de Procedimiento Civil, Decreto 2214 del 17 de abril de 1884)', url: 'https://memoriahistorica.senadord.gob.do/bitstreams/5c9bd581-8ee9-4be1-98be-2af3d06c3540/download' },
  ],
  checked: '2026-12-20',
  fulltext: { name: 'Registro Inmobiliario (Poder Judicial)', url: 'https://ri.gob.do/wp-content/uploads/Marco_Legal/Codigos/Codigo_Procedimiento_Civil.pdf', fetched: '2026-12-20', edition: { es: 'edición del Registro Inmobiliario (archivo de 2009) con las modificaciones anotadas y leyes complementarias intercaladas', en: 'Registro Inmobiliario edition (2009 file) with the changes noted and related laws inserted' }, ocr: false },
};
