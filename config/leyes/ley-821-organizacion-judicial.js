// Ley núm. 821 de Organización Judicial (1927) and the court structure now set by the Constitution and the codes.
// The full consolidated text of Ley 821 could not be opened (the Poder Judicial site blocked the download), so this
// page only explains which court hears what from the Constitution, the Código Procesal Penal, the Código de
// Procedimiento Civil, the Ley de Casación and a Senate bill that describes how Ley 821 has been changed.
module.exports = {
  id: 'ley-821-organizacion-judicial',
  number: '821',
  kind: 'ley',
  short: { es: 'Ley de Organización Judicial', en: 'Judicial Organisation Law', de: 'Gerichtsverfassungsgesetz' },
  official: 'Ley núm. 821 de Organización Judicial, del 21 de noviembre de 1927, y sus modificaciones',
  date: '1927-11-21',
  gaceta: null,
  status: {
    code: 'modificada',
    note: {
      es: 'Sigue vigente con muchos cambios, entre ellos las leyes 1286 de 1946, 248 de 1981, 50-00 y 141-02 de 2002. En 2024 la cambiaron dos más: la Ley 22-24 creó los distritos judiciales de Santo Domingo Este, Norte y Oeste, y la Ley 37-24 el de Bajos de Haina. Lo esencial de qué tribunal ve qué lo dicen hoy la Constitución de 2024 y los códigos, como el Código Procesal Penal (Ley 97-25) y la Ley de Casación (2-23).',
      en: 'Still in force with many changes, among them Laws 1286 of 1946, 248 of 1981, 50-00 and 141-02 of 2002. In 2024 two more changed it: Law 22-24 created the judicial districts of Santo Domingo Este, Norte and Oeste, and Law 37-24 that of Bajos de Haina. The essentials of which court hears what are set today by the 2024 Constitution and the codes, such as the Criminal Procedure Code (Law 97-25) and the Cassation Law (2-23).',
    },
  },
  topic: 'justicia',
  summary: {
    es: 'Ley 821 de Organización Judicial explicada fácil: juzgado de paz, primera instancia, corte de apelación y Suprema Corte, y qué ve cada uno.',
    en: 'Law 821 on judicial organisation made simple: justice of the peace, first instance, court of appeal and Supreme Court, and what each one hears.',
    de: 'Die Ley 821 zur Gerichtsorganisation einfach erklärt: Friedensgericht, erste Instanz, Berufungsgericht, Oberster Gerichtshof und wofür jedes zuständig ist.',
  },
  intro: {
    es: 'La Ley 821 de 1927 organizó los tribunales del país por distritos judiciales, y ha sido cambiada muchas veces. Hoy la Constitución y los códigos dicen qué ve cada tribunal. Aquí le explicamos, de abajo hacia arriba, a qué puerta tocar: el juzgado de paz, el juzgado de primera instancia, la corte de apelación y la Suprema Corte de Justicia.',
    en: 'Law 821 of 1927 organised the country\'s courts by judicial districts, and it has been changed many times. Today the Constitution and the codes say what each court hears. Here we explain, from the bottom up, which door to knock on: the justice of the peace, the court of first instance, the court of appeal and the Supreme Court of Justice.',
  },
  rights: [
    { es: 'La justicia es gratis: a ningún juez se le paga por decidir su caso.', en: 'Justice is free: no judge is paid to decide your case.', de: 'Die Justiz ist kostenlos: Kein Richter wird dafür bezahlt, Ihren Fall zu entscheiden.' },
    { es: 'Si no está de acuerdo con una sentencia, puede pedir que la revise un tribunal más alto, dentro de los plazos de la ley.', en: 'If you disagree with a judgment, you can ask a higher court to review it, within the legal deadlines.' },
    { es: 'Los pleitos de alquiler y los cobros pequeños los ve el juzgado de paz, el tribunal más cercano a usted.', en: 'Rent disputes and small debts go to the justice of the peace, the court closest to you.' },
    { es: 'Si lo acusan y no tiene abogado, el Estado le da un defensor público.', en: 'If you are accused and have no lawyer, the State gives you a public defender.' },
    { es: 'Si alguien está preso de forma ilegal, se puede pedir un hábeas corpus para que un juez lo revise.', en: 'If someone is held unlawfully, a habeas corpus can be filed so a judge reviews it.' },
    { es: 'En casos de violencia contra la mujer o en la familia, el juez de paz puede dar protección urgente si el otro juez no está.', en: 'In cases of violence against women or in the family, the justice of the peace can give urgent protection if the other judge isn’t available.' },
  ],
  duties: [],
  parts: [
    {
      h: { es: '¿Cómo están ordenados los tribunales?', en: 'How are the courts arranged?' },
      p: {
        es: 'Piense en una escalera de cuatro escalones. Abajo, los juzgados de paz. Luego, los juzgados de primera instancia, uno por distrito judicial, que en los distritos grandes se dividen en cámaras o salas (civil, penal y otras). Más arriba, las cortes de apelación. Y en la cima, la Suprema Corte de Justicia.\n\nAl lado de esa escalera hay tribunales especiales que crean otras leyes: de trabajo, de tierras, de niños, niñas y adolescentes, y los de lo contencioso administrativo para pleitos con el Estado.',
        en: 'Think of a ladder with four rungs. At the bottom, the justice of the peace courts. Next, the courts of first instance, one per judicial district, which in large districts are split into chambers (civil, criminal and others). Higher up, the courts of appeal. At the top, the Supreme Court of Justice.\n\nBeside that ladder there are special courts created by other laws: labour, land, children and adolescents, and administrative courts for cases against the State.',
      },
    },
    {
      h: { es: '¿Qué ve el juzgado de paz?', en: 'What does the justice of the peace hear?' },
      p: {
        es: 'Es el tribunal más cercano a la gente. En lo civil, el Código de Procedimiento Civil le da los cobros pequeños de dinero entre personas, hasta veinte mil pesos, y, sobre todo, los pleitos de alquiler: cobro de alquileres atrasados, desahucios, rescindir el contrato por falta de pago y desalojos. En los alquileres no importa el monto.\n\nEn lo penal, el Código Procesal Penal le da las infracciones leves, las de tránsito y las municipales. Y cuando el juez de la instrucción no está disponible y el caso no puede esperar, el juez de paz puede ver medidas de coerción y dictar protección urgente en casos de violencia intrafamiliar y contra la mujer.',
        en: 'It is the court closest to people. In civil matters, the Code of Civil Procedure gives it small money claims between people, up to twenty thousand pesos, and, above all, rent disputes: collecting back rent, evictions, ending a lease for non-payment and removals. In rent cases the amount does not matter.\n\nIn criminal matters, the Criminal Procedure Code gives it minor offences, traffic offences and municipal offences. When the investigating judge is not available and the case cannot wait, the justice of the peace can rule on restrictive measures and order urgent protection in cases of domestic violence and violence against women.',
        de: 'Es ist das Gericht, das den Menschen am nächsten ist. In Zivilsachen gibt ihm die Zivilprozessordnung kleine Geldforderungen zwischen Personen, bis zwanzigtausend Pesos, und vor allem Mietstreitigkeiten: rückständige Miete, Kündigungen, Auflösung des Vertrags wegen Zahlungsverzug und Räumungen. Bei Mieten spielt der Betrag keine Rolle.\n\nIn Strafsachen gibt ihm die Strafprozessordnung leichte Verstöße, Verkehrsverstöße und Verstöße gegen Gemeinderegeln. Ist der Ermittlungsrichter nicht erreichbar und kann der Fall nicht warten, kann der Friedensrichter Zwangsmaßnahmen prüfen und in Fällen von Gewalt in der Familie und gegen Frauen eiligen Schutz anordnen.',
      },
    },
    {
      h: { es: '¿Qué ve el juzgado de primera instancia?', en: 'What does the court of first instance hear?' },
      p: {
        es: 'Es el tribunal "de todo lo demás" en cada distrito judicial: la mayoría de las demandas civiles y comerciales, como deudas grandes, contratos y daños.\n\nEn lo penal juzga los delitos. Si la pena más alta posible no pasa de diez años, juzga un solo juez; si pasa de diez años, juzgan tres jueces. También ve el hábeas corpus, que es la acción para que un juez revise si una persona está presa de forma legal, y los delitos de acción privada, como la difamación.',
        en: 'It is the court for "everything else" in each judicial district: most civil and commercial claims, such as large debts, contracts and damages.\n\nIn criminal matters it tries offences. If the highest possible sentence is ten years or less, one judge sits; above ten years, three judges sit. It also hears habeas corpus, the action asking a judge to check whether a person is being held lawfully, and privately prosecuted offences, such as defamation.',
      },
    },
    {
      h: { es: '¿Quién investiga y quién vigila la cárcel?', en: 'Who oversees investigations and prisons?' },
      p: {
        es: 'En un caso penal hay otros jueces importantes. El juez de la instrucción vigila la investigación: decide sobre la prisión preventiva y otras medidas, da las autorizaciones que pide la investigación y dirige la audiencia preliminar, donde se decide si hay pruebas para ir a juicio. Siempre hay un juez de garantías disponible para proteger los derechos de la persona acusada.\n\nDespués de una condena, el juez de la ejecución de la pena controla cómo se cumple y vela por los derechos de las personas presas.',
        en: 'In a criminal case there are other key judges. The investigating judge oversees the investigation: rules on pre-trial detention and other measures, grants the authorisations the investigation needs and runs the preliminary hearing, where it is decided whether there is enough evidence for trial. A guarantee judge is always available to protect the accused person\'s rights.\n\nAfter a conviction, the sentence enforcement judge oversees how it is served and protects the rights of people in prison.',
      },
    },
    {
      h: { es: '¿Qué hace la corte de apelación?', en: 'What does the court of appeal do?' },
      p: {
        es: 'Revisa las sentencias de primera instancia cuando una parte no está de acuerdo y apela. La Constitución dice que toda decisión de un tribunal puede ser recurrida ante uno superior, con las condiciones y excepciones que pongan las leyes, por eso los plazos son tan importantes.\n\nLa corte de apelación también juzga, como primer tribunal, a ciertos funcionarios: jueces de primera instancia, procuradores fiscales, gobernadores provinciales y alcaldes, entre otros.',
        en: 'It reviews first-instance judgments when a party disagrees and appeals. The Constitution says every court decision can be challenged before a higher court, under the conditions and exceptions set by law, which is why deadlines matter so much.\n\nThe court of appeal also tries, as the first court, certain officials: first-instance judges, district prosecutors, provincial governors and mayors, among others.',
      },
    },
    {
      h: { es: '¿Y la Suprema Corte de Justicia?', en: 'And the Supreme Court of Justice?' },
      p: {
        es: 'Es el tribunal más alto del Poder Judicial. Su trabajo principal es la casación: revisar si las sentencias de última instancia aplicaron bien la ley. Trabaja en salas: una para lo civil y comercial, otra para lo penal y otra para lo laboral, tierras, Estado e impuestos.\n\nAdemás juzga en única instancia a los más altos cargos, como el presidente de la República, legisladores, ministros y jueces de las altas cortes. Aparte está el Tribunal Constitucional, que defiende la Constitución y cuyas decisiones obligan a todos los poderes públicos.',
        en: 'It is the highest court of the Judiciary. Its main job is cassation: checking whether last-instance judgments applied the law correctly. It works in chambers: one for civil and commercial matters, one for criminal, and one for labour, land, State and tax.\n\nIt also tries, at single instance, the highest office holders, such as the President of the Republic, legislators, ministers and judges of the high courts. Separately there is the Constitutional Court, which guards the Constitution and whose decisions bind all public bodies.',
      },
    },
    {
      h: { es: '¿La justicia cuesta?', en: 'Does justice cost money?' },
      p: {
        es: 'La Constitución dice que la justicia se administra gratis, en nombre de la República. Eso quiere decir que no se le paga al juez por decidir. Pero un pleito sí tiene otros gastos: abogado, alguacil para notificar, copias certificadas, peritos y, si usted pierde, las costas de la otra parte.\n\nEn los casos penales, si usted es acusado y no tiene abogado, el Estado le da un defensor público. Pregunte siempre cuál es el tribunal correcto antes de demandar: si va al equivocado, se pierde tiempo.',
        en: 'The Constitution says justice is administered free of charge, in the name of the Republic. That means you do not pay the judge to decide. But a lawsuit has other costs: a lawyer, a bailiff to serve papers, certified copies, experts and, if you lose, the other side\'s costs.\n\nIn criminal cases, if you are accused and have no lawyer, the State provides a public defender. Always ask which court is the right one before suing: going to the wrong one wastes time.',
      },
    },
  ],
  story: {
    es: 'Doña Mercedes alquila una casita en Moca y el inquilino lleva cuatro meses sin pagar. Su compadre le dice que tiene que ir "a la capital, a la Suprema". Su hija, que estudia en Santiago, busca y le explica: los pleitos de alquiler por falta de pago empiezan en el juzgado de paz del lugar, no en Santo Domingo. Y la Suprema Corte no es la primera puerta de nadie: allá se llega, cuando la ley lo permite, al final del camino. Doña Mercedes respiró: la primera puerta estaba a pocas cuadras de su casa.',
    en: 'Doña Mercedes rents out a little house in Moca and the tenant is four months behind. Her friend tells her she has to go "to the capital, to the Supreme Court." Her daughter, who studies in Santiago, looks it up and explains: rent cases for non-payment start at the local justice of the peace, not in Santo Domingo. And the Supreme Court is nobody\'s first door: you only get there, when the law allows, at the end of the road. Doña Mercedes relaxed: the first door was a few blocks from her house.',
  },
  history: [
    { year: '1927', es: 'Se promulga la Ley 821, el 21 de noviembre. Organiza los tribunales del país por distritos judiciales, del juzgado de paz a la Suprema Corte.', en: 'Law 821 is enacted on 21 November. It organises the country’s courts by judicial district, from the justice of the peace up to the Supreme Court.' },
    { year: '1946', es: 'Empiezan los cambios: la Ley 1286 de 1946 y, más tarde, la Ley 248 de 1981 la modifican.', en: 'The changes begin: Law 1286 of 1946 and, later, Law 248 of 1981 amend it.' },
    { year: '2002', es: 'La Ley 141-02 la vuelve a cambiar.', en: 'Law 141-02 amends it again.' },
    { year: '2023', es: 'La Ley 2-23 de Casación ordena el trabajo de la Suprema Corte en salas: civil, penal, y laboral, tierras e impuestos.', en: 'Cassation Law 2-23 organises the Supreme Court’s work in chambers: civil, criminal, and labour, land and tax.' },
    { year: '2024', es: 'Con la Constitución de 2024 y los códigos, lo esencial de qué tribunal ve qué ya no sale solo de la Ley 821.', en: 'With the 2024 Constitution and the codes, the core of which court hears what no longer comes from Law 821 alone.' },
    { year: '2024', es: 'La Ley 22-24, del 22 de julio, crea los distritos judiciales de Santo Domingo Este, Norte y Oeste, para que la gente tenga los tribunales más cerca. La Ley 37-24, del 9 de agosto, crea el de Bajos de Haina.', en: 'Law 22-24, of 22 July, creates the judicial districts of Santo Domingo Este, Norte and Oeste, to bring the courts closer to people. Law 37-24, of 9 August, creates that of Bajos de Haina.' },
  ],
  quiz: [
    { q: { es: 'Para cobrar un alquiler atrasado hay que ir a la Suprema Corte.', en: 'To collect overdue rent you have to go to the Supreme Court.' }, true: false, a: { es: 'Falso. Los pleitos de alquiler y los cobros pequeños los ve el juzgado de paz, el tribunal más cercano a la gente.', en: 'False. Rent disputes and small debts go to the justice of the peace, the court closest to people.' } },
    { q: { es: 'Hay que pagarle al juez para que decida su caso.', en: 'You have to pay the judge to decide your case.' }, true: false, a: { es: 'Falso. La justicia es gratis. Pero un pleito tiene otros gastos: abogado, alguacil, copias y, si pierde, las costas.', en: 'False. Justice is free. But a lawsuit has other costs: a lawyer, the bailiff, copies and, if you lose, the other side’s costs.' } },
    { q: { es: 'Si no está de acuerdo con una sentencia, puede pedir que la revise un tribunal más alto.', en: 'If you disagree with a ruling, you can ask a higher court to review it.' }, true: true, a: { es: 'Cierto. La Constitución lo garantiza, con las condiciones de la ley. Por eso los plazos para apelar son tan importantes.', en: 'True. The Constitution guarantees it, on the law’s terms. That is why appeal deadlines matter so much.' } },
  ],
  joke: {
    es: 'Leo dice: llevar el pleito del alquiler directo a la Suprema Corte es como ir al cardiólogo por una picada de mime. Empiece por el juzgado de paz, que queda más cerca y sabe de eso.',
    en: 'Leo says: taking a rent dispute straight to the Supreme Court is like seeing a heart surgeon for a gnat bite. Start at the justice of the peace: it is closer and knows the subject.',
  },
  articles: [
    { n: '149', ley: 'constitucion-dominicana', es: 'Constitución: la justicia se administra gratuitamente por el Poder Judicial, y toda decisión puede ser recurrida ante un tribunal superior según las condiciones de la ley.', en: 'Constitution: justice is administered free of charge by the Judiciary, and every decision can be challenged before a higher court under the conditions set by law.' },
    { n: '159', ley: 'constitucion-dominicana', es: 'Constitución: las cortes de apelación conocen las apelaciones y, en primera instancia, las causas penales contra ciertos funcionarios, como jueces de primera instancia, fiscales, gobernadores y alcaldes.', en: 'Constitution: courts of appeal hear appeals and, at first instance, criminal cases against certain officials, such as first-instance judges, prosecutors, governors and mayors.' },
    { n: '162', ley: 'constitucion-dominicana', es: 'Constitución: la ley fija el número de juzgados de paz, sus atribuciones, su territorio y su organización.', en: 'Constitution: the law sets the number of justice of the peace courts, their powers, territory and organisation.' },
  ],
  faq: [
    {
      q: { es: '¿Qué casos ve un juzgado de paz en República Dominicana?', en: 'What cases does a justice of the peace hear in the Dominican Republic?' },
      a: { es: 'Cobros pequeños de dinero, los pleitos de alquiler (cobro de alquileres, desahucios, rescisión por falta de pago y desalojos), infracciones leves, de tránsito y municipales, y medidas urgentes cuando el juez de la instrucción no está disponible.', en: 'Small money claims, rent disputes (back rent, evictions, ending a lease for non-payment and removals), minor, traffic and municipal offences, and urgent measures when the investigating judge is not available.' },
    },
    {
      q: { es: '¿Cuál es la diferencia entre primera instancia y corte de apelación?', en: 'What is the difference between first instance and the court of appeal?' },
      a: { es: 'La primera instancia juzga el caso por primera vez. La corte de apelación revisa esa sentencia cuando una de las partes apela.', en: 'The court of first instance decides the case for the first time. The court of appeal reviews that judgment when one side appeals.' },
    },
    {
      q: { es: '¿Cuántos jueces juzgan un delito grave?', en: 'How many judges try a serious offence?' },
      a: { es: 'Según el Código Procesal Penal, si la pena más alta posible pasa de diez años de prisión, el tribunal de primera instancia se forma con tres jueces. Si no pasa de diez años, juzga un solo juez.', en: 'Under the Criminal Procedure Code, if the highest possible sentence exceeds ten years in prison, the first-instance court sits with three judges. Up to ten years, one judge sits.' },
    },
    {
      q: { es: '¿La justicia es gratis en República Dominicana?', en: 'Is justice free in the Dominican Republic?' },
      a: { es: 'La Constitución dice que la justicia se administra gratuitamente: no se le paga al juez. Pero hay otros gastos, como abogado, alguacil, copias y, si se pierde, las costas.', en: 'The Constitution says justice is administered free of charge: you do not pay the judge. But there are other costs, such as a lawyer, a bailiff, copies and, if you lose, costs.' },
    },
    {
      q: { es: '¿Qué tribunal me toca si vivo en Santo Domingo Este, Norte, Oeste o en Haina?', en: 'Which court is mine if I live in Santo Domingo Este, Norte, Oeste or in Haina?' },
      a: { es: 'La Ley 22-24 creó un distrito judicial para Santo Domingo Este, otro para Norte y otro para Oeste, cada uno con su juzgado de primera instancia y su juzgado de trabajo. Las apelaciones van a las cortes de Santo Domingo Este. Los casos que ya estaban en marcha siguen donde empezaron. Haina tiene también su propio distrito por la Ley 37-24. Antes de demandar, confirme en el tribunal dónde se está recibiendo su caso.', en: 'Law 22-24 created one judicial district for Santo Domingo Este, one for Norte and one for Oeste, each with its court of first instance and its labour court. Appeals go to the courts of appeal in Santo Domingo Este. Cases already under way stay where they began. Haina also has its own district under Law 37-24. Before suing, confirm with the court where your case is being received.' },
    },
    {
      q: { es: '¿Hasta cuánto dinero puedo cobrar en el juzgado de paz?', en: 'How much money can I claim before a justice of the peace?', de: 'Bis zu welchem Betrag kann ich vor dem Friedensgericht klagen?' },
      a: { es: 'Hasta veinte mil pesos, según la Ley 38-98. Si reclama más, va al tribunal de primera instancia; los alquileres van al juzgado de paz sin importar el monto. Hasta tres mil pesos no se puede apelar. Cuando sí se puede, hay quince días desde que notifican la sentencia (artículo 16 del Código de Procedimiento Civil).', en: 'Up to twenty thousand pesos, under Law 38-98. Larger claims go to the court of first instance; rent claims go to the justice of the peace whatever the amount. Up to three thousand pesos there is no appeal. Where there is one, you have fifteen days from service of the judgment (article 16 of the Code of Civil Procedure).', de: 'Bis zwanzigtausend Pesos, nach der Ley 38-98. Höhere Forderungen gehen an das Gericht erster Instanz; Mietforderungen gehen unabhängig vom Betrag an das Friedensgericht. Bis dreitausend Pesos gibt es keine Berufung. Ist sie möglich, haben Sie fünfzehn Tage ab der Zustellung des Urteils (Artikel 16 der Zivilprozessordnung).' },
    },
  ],
  services: ['demanda-civil', 'apelacion'],
  related: ['ley-2-23-casacion', 'codigo-de-procedimiento-civil', 'ley-97-25-codigo-procesal-penal', 'constitucion-dominicana', 'ley-13-07-tribunal-contencioso', 'ley-277-04-defensa-publica'],
  sources: [
    { name: 'Constitución de la República Dominicana 2024, artículos 149 a 168 (PDF, Consultoría Jurídica del Poder Ejecutivo)', url: 'https://www.consultoria.gov.do/uploads/1786127298458-819263307.pdf' },
    { name: 'Gaceta Oficial núm. 11221: Ley núm. 97-25, Código Procesal Penal, artículos 70 a 77 (PDF)', url: 'https://www.consultoria.gov.do/uploads/1783546129810-806593837.pdf' },
    { name: 'Código de Procedimiento Civil, artículo 1, modificado por las leyes 845 de 1978 y 38-98 (PDF, Registro Inmobiliario)', url: 'https://ri.gob.do/wp-content/uploads/Marco_Legal/Codigos/Codigo_Procedimiento_Civil.pdf' },
    { name: 'Senado de la República, Memoria Histórica: proyecto de ley que modifica la Ley 821 del 21 de noviembre de 1927 (cita las leyes 1286, 248 y 141-02) (PDF)', url: 'https://memoriahistorica.senadord.gob.do/server/api/core/bitstreams/bb93716d-7c6f-42bc-9d6d-ae920a130d30/content' },
    { name: 'Ley núm. 2-23 sobre Recurso de Casación, artículo 6 (salas de la Suprema Corte) (PDF, MICM)', url: 'https://micm.gob.do/transparencia/images/pdf/transparencia/base-legal-de-la-institucion/leyes/Ley.2_23_Casacion_nueva.pdf' },
    { name: 'Presidencia de la República: Ley núm. 22-24 que crea los distritos judiciales de Santo Domingo Este, Norte y Oeste (PDF)', url: 'https://presidencia.gob.do/sites/default/files/laws/2024-07/Ley%2022-24.pdf' },
    { name: 'Consultoría Jurídica del Poder Ejecutivo: Consulta de legislación (Ley núm. 37-24, del 9 de agosto de 2024, Gaceta Oficial núm. 11161: título oficial)', url: 'https://www.consultoria.gov.do/consultas' },
    { name: 'Senado de la República: Acta núm. 0219 del 12 de junio de 2024 (texto del proyecto del distrito judicial de Bajos de Haina) (PDF)', url: 'https://memoriahistorica.senadord.gob.do/server/api/core/bitstreams/179efb5f-b9f3-4129-9a72-9db68c5517e7/content' },
    { name: 'Biblioteca del Congreso Nacional, Gaceta Oficial de 1998: Ley núm. 38-98 (montos del juzgado de paz) (PDF)', url: 'https://bibliotecadelcongreso.gob.do/gaceta/Gaceta_oficial_1998.pdf' },
  ],
  checked: '2026-12-23',
};
