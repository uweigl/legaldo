// Ley núm. 113-21, the prison and correctional system. Every article was read in the Gaceta Oficial text (G. O. 11017,
// 2021 volume of the Biblioteca del Congreso). Ley 80-25 (Ministerio de Justicia) repealed arts. 7 to 10 and number 7 of
// art. 13; its full text could not be opened on an official host, so the page says who runs the prisons now and no more.
module.exports = {
  id: 'ley-113-21-sistema-penitenciario',
  number: '113-21',
  kind: 'ley',
  short: { es: 'Ley del Sistema Penitenciario', en: 'Prison System Law', de: 'Gesetz über den Strafvollzug' },
  official: 'Ley núm. 113-21 que regula el Sistema Penitenciario y Correccional en la República Dominicana. Deroga la Ley núm. 224 del 26 de junio de 1984',
  date: '2021-04-20',
  gaceta: 'G. O. núm. 11017',
  status: {
    code: 'modificada',
    note: {
      es: 'Vigente, con cambios. La Ley 80-25, que creó el Ministerio de Justicia, derogó los artículos 7 a 10 y el numeral 7 del artículo 13. Las cárceles ya pasaron a ese ministerio, así que donde la ley dice Procuraduría puede tocarle hoy al Ministerio de Justicia. El texto oficial de abajo es el de 2021.',
      en: 'In force, with changes. Law 80-25, which created the Ministry of Justice, repealed articles 7 to 10 and number 7 of article 13. Prisons have already moved to that ministry, so where the law says Procuraduría it may now fall to the Ministry of Justice. The official text below is the 2021 one.',
    },
  },
  topic: 'justicia',
  summary: {
    es: 'La Ley 113-21 explicada fácil: qué derechos tiene una persona presa, cómo funcionan las visitas, el trabajo, los permisos, los castigos y la salida.',
    en: 'Law 113-21 made simple: the rights of a person in prison, and how visits, work, leave permits, punishments and release operate.',
    de: 'Das Gesetz 113-21 einfach erklärt: Rechte von Gefangenen, Besuche, Arbeit, Ausgang, Strafen in der Haft und der Weg zur Entlassung.',
  },
  intro: {
    es: 'Quien cae preso pierde la libertad, pero no pierde la dignidad ni los demás derechos. Esta ley dice cómo hay que tratar a una persona presa en la República Dominicana. Habla de comida, salud, visitas, estudio, trabajo y castigos. También sirve a la familia que espera afuera, porque explica a quién pedirle cada cosa.',
    en: 'Someone who goes to prison loses their freedom, but not their dignity or their other rights. This law says how a person in prison must be treated in the Dominican Republic. It covers food, health, visits, study, work and punishments. It also helps the family waiting outside, because it explains whom to ask for each thing.',
  },
  rights: [
    { es: 'La persona presa puede avisar sin demora a su familia y a quien la defiende cuando entra y cuando la trasladan.', en: 'A person in prison may tell their family and lawyer without delay when they enter and when they are moved.', de: 'Wer in Haft kommt oder verlegt wird, darf Familie und Anwalt ohne Verzögerung benachrichtigen.' },
    { es: 'Le tocan tres comidas al día, atención médica y al menos una hora diaria de aire libre y sol.', en: 'They are owed three meals a day, medical care and at least one hour a day of open air and sunlight.' },
    { es: 'Puede recibir visitas de familiares, abogados, médicos y amigos, según el reglamento.', en: 'They may receive visits from relatives, lawyers, doctors and friends, under the regulations.' },
    { es: 'Nadie puede castigarla sin decirle antes la falta y dejarla defenderse.', en: 'No one may punish them without first stating the fault and letting them defend themselves.' },
    { es: 'Puede trabajar y cobrar, y la mitad de lo que gana va para su familia.', en: 'They may work and be paid, and half of what they earn goes to their family.' },
    { es: 'Puede pedir permiso para salir si un familiar muy cercano está grave o muere.', en: 'They may ask for leave if a very close relative is gravely ill or dies.' },
  ],
  duties: [
    { es: 'La persona presa debe cumplir las normas del centro y respetar al personal y a los compañeros.', en: 'A person in prison must follow the centre\'s rules and respect staff and fellow inmates.' },
    { es: 'Debe participar en el estudio, el trabajo y las demás actividades que la preparan para salir.', en: 'They must take part in study, work and the other activities that prepare them for release.' },
    { es: 'Debe cuidar su aseo personal y mantener limpio y en orden el dormitorio.', en: 'They must keep themselves clean and their dormitory clean and tidy.' },
    { es: 'No puede tener celular, computadora, alcohol, drogas ni armas dentro del centro.', en: 'They may not have a mobile phone, computer, alcohol, drugs or weapons inside the centre.' },
  ],
  parts: [
    {
      h: { es: '¿Qué pasa cuando una persona entra presa?', en: 'What happens when a person enters prison?' },
      p: {
        es: 'Nadie entra sin una orden de un juez. Al entrar, la persona puede avisar a su familia y a quien la defiende sin demora.\n\nSus pertenencias se anotan en una lista y se guardan. En cualquier momento puede pedir un informe de cómo están.\n\nQuien espera juicio debe estar aparte de quien ya fue condenado. También se separa por edad, por salud y por conducta. Hombres y mujeres van en centros distintos.\n\nPrimero hay un tiempo de observación, de diez a treinta días. Un equipo con médico, psicólogo, trabajador social, abogado y educador conoce a la persona y ve qué necesita.',
        en: 'No one enters without a judge\'s order. On entering, the person may tell their family and lawyer without delay.\n\nTheir belongings are written on a list and stored. At any time they may ask for a report on how those are.\n\nThose awaiting trial must be apart from those already convicted. People are also separated by age, health and conduct. Men and women go to different centres.\n\nFirst comes an observation period of ten to thirty days. A team with a doctor, psychologist, social worker, lawyer and teacher gets to know the person and sees what they need.',
      },
    },
    {
      h: { es: '¿Cómo tienen que tratar a una persona presa?', en: 'How must a person in prison be treated?' },
      p: {
        es: 'Con respeto. La ley manda llamarla por su nombre y prohíbe tratarla peor por su dinero, su color, su país, su religión o su salud.\n\nLe tocan comida al menos tres veces al día, agua potable y un lugar con luz y aire para dormir. Cada centro debe tener médico general, psiquiatra y dentista. También puede pagar un médico de afuera, salvo que haya un problema de seguridad.\n\nLa que está embarazada debe recibir cuidados especiales. Una madre puede tener a su bebé con ella por doce meses, en los centros que tengan condiciones para eso.\n\nEl personal no puede usar la fuerza, salvo que sea indispensable para evitar una fuga o una resistencia.',
        en: 'With respect. The law says they must be called by their name and forbids treating them worse because of money, colour, country, religion or health.\n\nThey are owed food at least three times a day, drinking water and a place with light and air to sleep. Each centre must have a general doctor, a psychiatrist and a dentist. They may also pay for an outside doctor, unless there is a security problem.\n\nA pregnant woman must receive special care. A mother may keep her baby with her for twelve months, in centres that are fit for it.\n\nStaff may not use force unless it is essential to stop an escape or resistance.',
      },
    },
    {
      h: { es: '¿Cómo funcionan las visitas?', en: 'How do visits work?' },
      p: {
        es: 'Pueden ir familiares, abogados, médicos y amigos de buena reputación. La persona presa tiene que estar de acuerdo con la visita.\n\nLos días, las horas y la duración los pone el reglamento, no la ley. Pregunte en el centro antes de viajar. Allí deben explicarle las reglas.\n\nLa visita se hace en un lugar preparado para eso, no en las celdas. Un vigilante puede mirar de lejos, pero sin oír la conversación.\n\nCon el abogado de su caso, la persona habla en un espacio privado.\n\nTambién hay visita de pareja: para quien está casado y para quien vive en una unión conocida por todos.',
        en: 'Relatives, lawyers, doctors and friends of good reputation may go. The person in prison must agree to the visit.\n\nThe days, times and length are set by the regulations, not by the law. Ask at the centre before you travel. They must explain the rules to you there.\n\nThe visit takes place in an area made for it, not in the cells. A guard may watch from a distance, but without hearing the conversation.\n\nWith their lawyer, the person speaks in a private space.\n\nThere are also partner visits: for those who are married and for those in a union known to everyone.',
      },
    },
    {
      h: { es: '¿Se puede trabajar y estudiar en la cárcel?', en: 'Can you work and study in prison?' },
      p: {
        es: 'Sí. Quien no terminó la escuela tiene que estudiar, y el Estado debe darle clases gratis.\n\nEl trabajo es de seis horas al día como máximo, con descanso el fin de semana. Se ofrece donde el centro tenga con qué.\n\nLo que se gana se reparte así: la mitad para la familia, el veinte por ciento para el sistema y el centro, otro veinte por ciento se guarda para el día de la salida, y el diez por ciento es para sus gastos.\n\nEstudiar y trabajar también mejora la nota de conducta. Esa nota cuenta para los permisos y para la libertad condicional.',
        en: 'Yes. Those who did not finish school must study, and the State must give them free classes.\n\nWork is six hours a day at most, with weekends off. It is offered where the centre has the means.\n\nEarnings are split like this: half for the family, twenty percent for the system and the centre, another twenty percent is saved for the day of release, and ten percent is for the person\'s own expenses.\n\nStudying and working also improve the conduct grade. That grade counts for leave permits and for parole.',
      },
    },
    {
      h: { es: '¿Cuándo puede salir con permiso o en libertad condicional?', en: 'When can they leave on a permit or on parole?' },
      p: {
        es: 'Hay permiso por enfermedad grave o muerte de la pareja, los padres, los hermanos o los hijos. En ese caso van dos vigilantes o más.\n\nTambién puede haber permiso para un momento familiar que no se puede dejar para después, como un nacimiento o una graduación.\n\nMás adelante viene el período de prueba. Empieza al cumplir un tercio de la pena si la condena es de cinco años o menos. Si es de más de cinco años, la ley dice un cuarto.\n\nLa libertad condicional solo la da el juez de ejecución de la pena. No llega sola por el tiempo cumplido: el juez mira los informes de conducta.',
        en: 'There is leave for the grave illness or death of a partner, parent, sibling or child. In that case two or more guards go along.\n\nThere may also be leave for a family moment that cannot wait, such as a birth or a graduation.\n\nLater comes the probation period. It starts after one third of the sentence when the sentence is five years or less. When it is more than five years, the law says one quarter.\n\nOnly the sentence enforcement judge grants parole. It does not come by itself with time served: the judge looks at the conduct reports.',
      },
    },
    {
      h: { es: '¿Qué castigos se permiten adentro?', en: 'Which punishments are allowed inside?' },
      p: {
        es: 'Las faltas son leves, graves o muy graves. Por una leve puede haber un aviso o perder permisos por unos días. Por una muy grave pueden quitarle las visitas hasta tres meses.\n\nEl aislamiento tiene límite: hasta quince días por una falta grave y hasta treinta por una muy grave. Un médico debe verla cada día y no pierde su hora de sol. Está prohibido para la embarazada y para la madre que da el pecho o tiene a su hijo con ella.\n\nAntes de castigar, tienen que decirle la falta y oír su defensa. Si no está de acuerdo, tiene cinco días para pedir que revisen la decisión.\n\nOjo con el celular: usarlo sin permiso es falta muy grave y puede cerrarle la puerta a la libertad condicional.',
        en: 'Faults are minor, serious or very serious. A minor one can bring a warning or the loss of permits for some days. A very serious one can mean no visits for up to three months.\n\nIsolation has a limit: up to fifteen days for a serious fault and up to thirty for a very serious one. A doctor must see the person every day and they keep their hour of sun. It is forbidden for pregnant women and for mothers who are breastfeeding or have their child with them.\n\nBefore punishing, staff must state the fault and hear the person\'s defence. If they disagree, they have five days to ask for the decision to be reviewed.\n\nBe careful with mobile phones: using one without permission is a very serious fault and can close the door to parole.',
      },
    },
    {
      h: { es: '¿Pueden trasladar a mi familiar a otra cárcel?', en: 'Can my relative be moved to another prison?' },
      p: {
        es: 'Sí, por seguridad, por disciplina o porque ustedes lo pidan. La familia o el abogado pueden solicitarlo, por ejemplo, para que esté más cerca de la casa.\n\nSi la persona espera juicio, decide el juez de su caso. Si ya fue condenada, decide el juez de ejecución de la pena. En una emergencia puede moverla la autoridad y avisarle al juez.\n\nEl traslado se hace de día, salvo una emergencia. A la familia hay que informarle enseguida, y a más tardar en seis horas si hay un riesgo extremo.\n\nUn juez puede anular el traslado si dañó los derechos de la persona.',
        en: 'Yes, for security, for discipline or because you ask for it. The family or the lawyer can request it, for example so the person is closer to home.\n\nIf the person is awaiting trial, the judge in their case decides. If already convicted, the sentence enforcement judge decides. In an emergency the authorities may move them and inform the judge.\n\nTransfers happen by day, except in an emergency. The family must be told at once, and within six hours at the latest if there is extreme risk.\n\nA judge can cancel the transfer if it harmed the person\'s rights.',
      },
    },
  ],
  story: {
    es: 'Doña Altagracia vive en Pedernales. Su hijo Wilkin cumple una condena de cuatro años en un centro de otra provincia, y ella solo puede ir a verlo de vez en cuando.\n\nUn día le dicen que Wilkin perdió las visitas por un mes, pero a él nadie le explicó la falta ni lo dejó defenderse. Wilkin pide por escrito que revisen el castigo, dentro de los cinco días.\n\nAparte, Doña Altagracia solicita con un abogado que lo trasladen más cerca. Como ya está condenado, el pedido va al juez de ejecución de la pena. El juez estudia el caso y decide con sus razones.\n\nMientras tanto, Wilkin sigue en la escuela del centro. Esas clases cuentan en su informe de conducta.',
    en: 'Doña Altagracia lives in Pedernales. Her son Wilkin is serving a four-year sentence in a centre in another province, and she can only visit him now and then.\n\nOne day she is told that Wilkin has lost his visits for a month, but nobody explained the fault to him or let him defend himself. Wilkin asks in writing for the punishment to be reviewed, within the five days.\n\nSeparately, Doña Altagracia applies with a lawyer for him to be moved closer. As he is already convicted, the request goes to the sentence enforcement judge. The judge studies the case and decides, giving reasons.\n\nMeanwhile, Wilkin stays in the centre\'s school. Those classes count in his conduct report.',
  },
  history: [
    { year: '1984', es: 'La Ley 224, del 26 de junio, establece el régimen penitenciario. Es la que manda en las cárceles por casi 37 años.', en: 'Law 224, of 26 June, sets the prison regime. It governs the prisons for almost 37 years.' },
    { year: '2021', es: 'La Ley 113-21, del 20 de abril, la reemplaza. Pone por escrito los derechos de la persona presa y crea una dirección para acompañar a quien sale.', en: 'Law 113-21, of 20 April, replaces it. It writes down the rights of a person in prison and creates an office to support those who leave.' },
    { year: '2025', es: 'La Ley 80-25, del 7 de agosto, crea el Ministerio de Justicia y deroga los artículos 7 a 10 de esta ley.', en: 'Law 80-25, of 7 August, creates the Ministry of Justice and repeals articles 7 to 10 of this law.' },
    { year: '2026', es: 'En abril, el ministro de Justicia informa que el sistema penitenciario ya pasó por completo a su ministerio.', en: 'In April the Minister of Justice reports that the prison system has fully moved to his ministry.' },
  ],
  quiz: [
    { q: { es: 'Una persona presa puede ser castigada sin que le digan por qué.', en: 'A person in prison can be punished without being told why.' }, true: false, a: { es: 'Falso. Primero tienen que decirle la falta y dejarla defenderse, de palabra o por escrito.', en: 'False. They must first be told the fault and be allowed to defend themselves, in speech or in writing.' } },
    { q: { es: 'La mitad de lo que una persona gana trabajando en la cárcel es para su familia.', en: 'Half of what a person earns working in prison goes to their family.' }, true: true, a: { es: 'Cierto. Es el cincuenta por ciento. Si no hay familia que ayudar, se le guarda para cuando salga.', en: 'True. It is fifty percent. If there is no family to support, it is saved for their release.' } },
    { q: { es: 'El director de la cárcel da la libertad condicional.', en: 'The prison director grants parole.' }, true: false, a: { es: 'Falso. Solo puede darla el juez de ejecución de la pena. El centro le manda sus informes.', en: 'False. Only the sentence enforcement judge can grant it. The centre sends in its reports.' } },
  ],
  joke: null,
  articles: [
    { n: '4', es: 'La lista de derechos: trato digno, avisar a la familia, salud, comida, aire libre, visitas, quejas, estudio y trabajo pagado.', en: 'The list of rights: dignified treatment, telling the family, health, food, open air, visits, complaints, study and paid work.' },
    { n: '63', es: 'El período de prueba empieza al cumplir un tercio de la pena, si es de hasta cinco años, o un cuarto, si es de más.', en: 'The probation period starts after one third of the sentence, if it is up to five years, or one quarter, if it is longer.' },
    { n: '91', es: 'La madre presa puede tener a su hijo con ella por doce meses, donde el centro tenga condiciones.', en: 'A mother in prison may keep her child with her for twelve months, where the centre is fit for it.' },
    { n: '101', es: 'Cómo se reparte el pago del trabajo: familia, sistema, ahorro para la salida y gastos personales.', en: 'How pay for work is split: family, system, savings for release and personal expenses.' },
    { n: '103', es: 'Quiénes pueden visitar a la persona presa, siempre que ella esté de acuerdo.', en: 'Who may visit a person in prison, as long as they agree.' },
    { n: '111', es: 'Los tres tipos de permiso de salida, entre ellos el de enfermedad grave o muerte de un familiar cercano.', en: 'The three kinds of leave permit, among them for the grave illness or death of a close relative.' },
    { n: '115', es: 'Quién puede pedir un traslado y qué juez lo ordena.', en: 'Who may request a transfer and which judge orders it.' },
    { n: '128', es: 'Los castigos por falta muy grave. El aislamiento llega a treinta días como máximo y se prohíbe para embarazadas y madres lactantes.', en: 'Punishments for a very serious fault. Isolation lasts thirty days at most and is forbidden for pregnant women and nursing mothers.' },
    { n: '133', es: 'Hay cinco días para pedir que se revise una sanción.', en: 'There are five days to ask for a sanction to be reviewed.' },
    { n: '462', ley: 'ley-97-25-codigo-procesal-penal', es: 'La libertad condicional la puede pedir la persona condenada o su defensor. Si el juez la niega, hay que esperar tres meses para pedirla otra vez.', en: 'The convicted person or their defender may ask for parole. If the judge refuses, they must wait three months to ask again.' },
  ],
  faq: [
    {
      q: { es: '¿Qué necesito para visitar a un familiar preso?', en: 'What do I need to visit a relative in prison?' },
      a: { es: 'La ley dice quién puede ir, pero los días, las horas y los requisitos los pone el reglamento. Llame o pregunte en el centro antes de ir, porque deben informarle las reglas. No lleve celular, alcohol ni nada prohibido.', en: 'The law says who may go, but the days, times and requirements are set by the regulations. Call or ask at the centre before you go, because they must inform you of the rules. Do not take a mobile phone, alcohol or anything forbidden.' },
    },
    {
      q: { es: 'Mi familiar está enfermo en la cárcel y no lo atienden, ¿qué hago?', en: 'My relative is ill in prison and not being treated. What can I do?' },
      a: { es: 'Tiene derecho a los servicios de salud del país, igual que quien está libre. Pida por escrito que lo vea el médico del centro o que lo lleven a un hospital, y guarde la copia. También pueden pagar un médico de afuera. Si no responden, se le puede pedir al juez que intervenga. Un abogado de Juris puede prepararlo con usted.', en: 'They have the right to the country\'s health services, the same as someone who is free. Ask in writing for the centre\'s doctor to see them or for them to be taken to a hospital, and keep the copy. You may also pay for an outside doctor. If there is no answer, the judge can be asked to step in. A Juris lawyer can prepare it with you.' },
    },
    {
      q: { es: '¿Puede votar una persona presa?', en: 'Can a person in prison vote?' },
      a: { es: 'La ley manda garantizar el voto de quien no tiene una condena definitiva por un crimen. O sea, quien todavía espera juicio conserva ese derecho.', en: 'The law says the vote must be guaranteed for anyone without a final conviction for a serious crime. In other words, someone still awaiting trial keeps that right.' },
    },
    {
      q: { es: '¿Puede salir al entierro de su mamá?', en: 'Can they attend their mother\'s funeral?' },
      a: { es: 'Sí, la ley prevé ese permiso para la muerte de los padres, la pareja, los hermanos o los hijos. El director del centro puede autorizarlo. Va acompañado de dos vigilantes o más. Pídalo enseguida y lleve el papel que prueba la muerte.', en: 'Yes, the law provides for leave on the death of a parent, partner, sibling or child. The centre\'s director can authorise it. Two or more guards go along. Ask at once and take the paper that proves the death.' },
    },
    {
      q: { es: '¿Dónde se queja una persona presa?', en: 'Where does a person in prison complain?' },
      a: { es: 'Primero, ante las autoridades del centro: la ley le da ese derecho. Quien ya fue condenado puede acudir al juez de ejecución de la pena, que vigila que se respeten sus derechos. Quien espera juicio acude al juez de su caso.', en: 'First, with the centre\'s authorities: the law gives them that right. Someone already convicted can turn to the sentence enforcement judge, who watches over respect for their rights. Someone awaiting trial turns to the judge in their case.' },
    },
    {
      q: { es: '¿Qué ayuda hay al salir de la cárcel?', en: 'What help is there on leaving prison?' },
      a: { es: 'La ley crea centros de atención fuera de la cárcel, para dar apoyo con el estudio y el trabajo a quien salió. También debe entregarse el dinero que se le guardó de su trabajo. Pida su informe de conducta y sus certificados de estudio antes de irse.', en: 'The law creates support centres outside prison to help those released with study and work. The money saved from their work must also be handed over. Ask for the conduct report and study certificates before leaving.' },
    },
  ],
  services: ['ejecucion-pena', 'defensa-penal', 'traslado-condenados', 'queja-funcionarios'],
  related: ['ley-97-25-codigo-procesal-penal', 'ley-74-25-codigo-penal', 'ley-277-04-defensa-publica', 'ley-133-11-ministerio-publico', 'ley-19-01-defensor-del-pueblo'],
  sources: [
    { name: 'Biblioteca del Congreso Nacional: Gaceta Oficial 2021, núm. 11017 del 23 de abril de 2021, Ley 113-21 (PDF del año)', url: 'https://bibliotecadelcongreso.gob.do/gaceta/Gaceta_oficial_2021.pdf' },
    { name: 'Consultoría Jurídica del Poder Ejecutivo: consulta de legislación, ficha de la Ley 80-25 Orgánica del Ministerio de Justicia (G. O. 11211 y 11226)', url: 'https://www.consultoria.gov.do/consultas' },
    { name: 'Senado de la República: aprueba en segunda lectura la ley que crea el Ministerio de Justicia (23 de julio de 2025)', url: 'https://www.senadord.gob.do/senado-aprueba-en-segunda-lectura-con-modificaciones-ley-organica-que-crea-el-ministerio-de-justicia/' },
    { name: 'Acento: el sistema penitenciario ya pasó al Ministerio de Justicia (13 de abril de 2026)', url: 'https://acento.com.do/actualidad/sistema-penitenciario-ya-paso-al-ministerio-de-justicia-pero-el-traspaso-tecnologico-tomara-mas-tiempo-afirma-antoliano-peralta-9657568.html' },
    { name: 'Gaceta Oficial núm. 11221: Código Procesal Penal (Ley 97-25), artículos 76, 454 y 462 (PDF, Consultoría Jurídica del Poder Ejecutivo)', url: 'https://www.consultoria.gov.do/uploads/1783546129810-806593837.pdf' },
  ],
  checked: '2026-12-23',
  fulltext: {
    name: 'Biblioteca del Congreso Nacional (Gaceta Oficial núm. 11017, 23 de abril de 2021)', url: 'https://bibliotecadelcongreso.gob.do/gaceta/Gaceta_oficial_2021.pdf', fetched: '2026-12-23', ocr: false, page: 1165,
    edition: { es: 'Texto de 2021, antes de los cambios de la Ley 80-25: los artículos 7 a 10 y el numeral 7 del 13 ya no rigen.', en: '2021 text, before the changes of Law 80-25: articles 7 to 10 and number 7 of article 13 no longer apply.' },
  },
};
