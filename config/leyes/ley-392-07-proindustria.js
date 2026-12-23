// Ley núm. 392-07 sobre Competitividad e Innovación Industrial. Read in the Gaceta Oficial núm. 10448 of 6 December
// 2007 (Biblioteca del Congreso, 2007 volume). Changes: Ley 542-14 (5 December 2014; its official text could not be
// opened here, so only what Ley 242-20 quotes from it is used) and Ley 242-20 (G. O. 11003 of 31 December 2020, read in
// the 2020 volume), which rewrote articles 5, 20 and 50. The page explains the current wording of those three articles.
// A Senate technical opinion (DETEREL 313/2014) lists the articles the 2014 bill changed: 1, 2, 5, 12, 13, 18, 19, 20, 25,
// 26, 27, 37, 40, 41, 44 and 50. Since the enacted wording of those could not be read, the page leaves them out
// (definitions, customs, export refunds, partial processing, the industrial register) except 5, 20 and 50.
module.exports = {
  id: 'ley-392-07-proindustria',
  number: '392-07',
  kind: 'ley',
  short: { es: 'Ley de Competitividad Industrial (Proindustria)', en: 'Industrial Competitiveness Law (Proindustria)', de: 'Gesetz über industrielle Wettbewerbsfähigkeit (Proindustria)' },
  official: 'Ley núm. 392-07 sobre Competitividad e Innovación Industrial',
  date: '2007-12-04',
  gaceta: 'G. O. núm. 10448',
  status: { code: 'modificada', note: { es: 'La Ley 542-14, del 5 de diciembre de 2014, cambió varios artículos. La Ley 242-20, promulgada el 23 de diciembre de 2020, volvió a escribir los artículos 5 (el Consejo Directivo), 20 (el ITBIS de los insumos) y 50 (la modernización).', en: 'Law 542-14, of 5 December 2014, changed several articles. Law 242-20, promulgated on 23 December 2020, rewrote articles 5 (the Board of Directors), 20 (ITBIS on inputs) and 50 (modernisation).' } },
  topic: 'negocios',
  summary: {
    es: 'La Ley 392-07 de Proindustria explicada fácil: qué puede conseguir una fábrica, grande o pequeña, si Proindustria la califica.',
    en: 'Law 392-07 on Proindustria made simple: what a factory, large or small, can get if Proindustria qualifies it.',
    de: 'Die Ley 392-07 über Proindustria einfach erklärt: was eine Fabrik, groß oder klein, bekommen kann, wenn Proindustria sie einstuft.',
  },
  intro: {
    es: 'Esta ley es para quien fabrica: una fábrica de muebles, de salsas, de bloques o de ropa. Creó Proindustria, la oficina del Estado que apoya a la industria, y una lista de ayudas en impuestos, aduanas, préstamos y formación. Para recibirlas, la fábrica tiene que pedirlo y ser calificada.',
    en: 'This law is for those who make things: a furniture, sauce, block or clothing factory. It created Proindustria, the State office that supports industry, and a list of help with taxes, customs, loans and training. To receive it, the factory has to apply and be qualified.',
  },
  rights: [
    { es: 'Si usted tiene una fábrica, puede pedir a Proindustria que la califique para recibir los beneficios de esta ley.', en: 'If you have a factory, you can ask Proindustria to qualify it so it receives the benefits of this law.', de: 'Wenn Sie eine Fabrik haben, können Sie bei Proindustria beantragen, sie einzustufen, damit sie die Vorteile dieses Gesetzes erhält.' },
    { es: 'Si su fábrica está calificada, paga la mitad de la tasa del ITBIS al importar o comprar las materias primas, insumos y máquinas que diga su resolución.', en: 'If your factory is qualified, it pays half the ITBIS rate when importing or buying the raw materials, inputs and machines listed in its resolution.' },
    { es: 'Puede pedir depreciar más rápido las máquinas nuevas o descontar lo que invirtió en ellas de su impuesto sobre la renta.', en: 'You can ask to depreciate new machines faster or deduct what you invested in them from your income tax.' },
    { es: 'Si contrata a un consultor extranjero para innovar, formar a su personal o cuidar el medio ambiente, su empresa calificada no tiene que retenerle el impuesto sobre la renta.', en: 'If you hire a foreign consultant to innovate, train your staff or protect the environment, your qualified company does not have to withhold income tax from them.' },
    { es: 'El INFOTEP dedica la mitad de lo que aportan las fábricas a cursos hechos a la medida de lo que ellas piden.', en: 'INFOTEP spends half of what factories contribute on courses tailored to what they ask for.' },
    { es: 'Proindustria puede dar préstamos y tiene un fondo de garantía para los créditos de la pequeña y mediana industria.', en: 'Proindustria can make loans and has a guarantee fund for credit to small and medium industry.' },
  ],
  duties: [
    { es: 'Si quiere los beneficios, debe pedir la calificación a Proindustria y renovar su carnet industrial cada dos años.', en: 'If you want the benefits, you must apply to Proindustria for qualification and renew your industrial card every two years.' },
    { es: 'Las materias primas que compra con el ITBIS reducido deben transformarse de verdad en un producto distinto, no revenderse igual.', en: 'The raw materials you buy with reduced ITBIS must really be transformed into a different product, not resold as they are.' },
    { es: 'Si elige depreciar más rápido o descontar la inversión, debe avisar al Ministerio de Hacienda y a la DGII 90 días antes de presentar su declaración de impuesto sobre la renta.', en: 'If you choose faster depreciation or deducting the investment, you must notify the Ministry of Finance and the DGII 90 days before filing your income tax return.' },
    { es: 'Si su fábrica está en un parque industrial, debe pagar a Proindustria la cuota anual que fije su reglamento.', en: 'If your factory is in an industrial park, you must pay Proindustria the annual fee its regulation sets.' },
  ],
  parts: [
    {
      h: { es: '¿Qué es Proindustria?', en: 'What is Proindustria?' },
      p: {
        es: 'Antes existía la Corporación de Fomento Industrial, creada en 1966. Esta ley le cambió el nombre a Centro de Desarrollo y Competitividad Industrial, que todos llaman Proindustria.\n\nEs una oficina del Estado con su propio dinero y sus propias reglas. La dirige un Consejo Directivo donde se sientan ministros, Aduanas, la DGII, el INFOTEP y seis representantes de las asociaciones de industriales, entre ellas la de la pequeña y mediana empresa. Lo preside el ministro de Industria, Comercio y Mipymes.\n\nEl director de Proindustria también se sienta en el Consejo, con voz pero sin voto.',
        en: 'There used to be the Industrial Development Corporation, created in 1966. This law renamed it the Industrial Development and Competitiveness Centre, which everyone calls Proindustria.\n\nIt is a State office with its own money and its own rules. It is run by a Board of Directors with ministers, Customs, the DGII, INFOTEP and six representatives of industrial associations, including the small and medium business one. The Minister of Industry, Trade and Mipymes chairs it.\n\nThe head of Proindustria also sits on the Board, with a voice but no vote.',
      },
    },
    {
      h: { es: '¿Para quién es esta ley?', en: 'Who is this law for?' },
      p: {
        es: 'Es para la industria manufacturera: quien transforma materias primas en productos distintos. Un taller que hace muebles con madera, una cocina que embotella salsas o un taller de costura fabrican. Una tienda que solo compra y revende, no.\n\nLa ley piensa mucho en la pequeña y mediana industria, que llama PYMI. Para ella crea un fondo de garantía y parques industriales.\n\nLa ley de 2007 traía su propia definición de industria. La Ley 542-14 de 2014 cambió esa parte; pregunte a Proindustria o a un abogado de Juris cómo se aplica a su negocio.',
        en: 'It is for manufacturing: those who turn raw materials into different products. A workshop that makes furniture from wood, a kitchen that bottles sauces or a sewing workshop manufacture. A shop that only buys and resells does not.\n\nThe law pays a lot of attention to small and medium industry, which it calls PYMI. For it, the law creates a guarantee fund and industrial parks.\n\nThe 2007 law had its own definition of industry. Law 542-14 of 2014 changed that part; ask Proindustria or a Juris lawyer how it applies to your business.',
      },
    },
    {
      h: { es: 'El primer paso: la calificación', en: 'The first step: qualification' },
      p: {
        es: 'Los beneficios no llegan solos. La fábrica tiene que pedirlos a Proindustria.\n\nEl Consejo Directivo fija por resolución las condiciones y los pasos para aprobar a una industria. Si la aprueba, le da una Resolución de Calificación Industrial y un carnet de identificación industrial. Ese carnet se renueva cada dos años.\n\nLa resolución es importante: dice qué hace la empresa y la lista de materias primas, insumos y máquinas que puede comprar con el beneficio del ITBIS.\n\nSi quiere preparar la solicitud con ayuda, un abogado de Juris puede revisar sus papeles y la de su empresa.',
        en: 'The benefits do not come on their own. The factory has to apply to Proindustria.\n\nThe Board of Directors sets by resolution the conditions and steps to approve an industry. If it approves it, it gives an Industrial Qualification Resolution and an industrial identification card. That card is renewed every two years.\n\nThe resolution matters: it says what the company does and lists the raw materials, inputs and machines it can buy with the ITBIS benefit.\n\nIf you want help preparing the application, a Juris lawyer can review your papers and your company\'s.',
      },
    },
    {
      h: { es: 'Ayudas con los impuestos', en: 'Help with taxes' },
      p: {
        es: 'Hoy, desde la Ley 242-20, la industria calificada paga la mitad de la tasa del ITBIS al importar o comprar las materias primas, insumos y máquinas de su resolución. Esas materias primas deben transformarse en un producto distinto.\n\nLa ley también tiene un régimen para modernizar la fábrica, renovado por quince años fiscales. La industria puede depreciar sus máquinas al doble de rápido. O puede descontar lo invertido en máquinas y tecnología, hasta la mitad de la renta neta imponible del año anterior. Debe escoger con tiempo y avisar.\n\nAdemás, las máquinas nuevas de ese período no cuentan para el impuesto a los activos.',
        en: 'Today, since Law 242-20, a qualified industry pays half the ITBIS rate when importing or buying the raw materials, inputs and machines in its resolution. Those raw materials must be turned into a different product.\n\nThe law also has a scheme to modernise the factory, renewed for fifteen tax years. The industry can depreciate its machines twice as fast. Or it can deduct what it invested in machines and technology, up to half of the previous year\'s net taxable income. It must choose in advance and give notice.\n\nAlso, new fixed assets from that period do not count for the asset tax.',
      },
    },
    {
      h: { es: 'Los parques industriales', en: 'Industrial parks' },
      p: {
        es: 'Un parque industrial es un terreno donde varias fábricas trabajan juntas y comparten servicios. La ley quiere agrupar ahí a la pequeña y mediana industria del mismo ramo, para que ahorren y se ayuden.\n\nProindustria puede crear parques o autorizar a una empresa para que los haga. Esa empresa no paga ciertos impuestos para construirlo y equiparlo la primera vez. Si a los dos años el parque no está funcionando, pierde la autorización y debe pagar esos impuestos, salvo una prórroga aprobada.\n\nCada fábrica del parque paga una cuota anual a Proindustria. Los parques autorizados pueden comprar la luz como usuarios no regulados y el combustible directo en las terminales.',
        en: 'An industrial park is land where several factories work together and share services. The law wants to group small and medium industry of the same trade there, so they save and help each other.\n\nProindustria can create parks or authorise a company to build them. That company does not pay certain taxes to build and equip the park the first time. If after two years the park is not operating, it loses the authorisation and must pay those taxes, unless an extension is approved.\n\nEach factory in the park pays Proindustria an annual fee. Authorised parks can buy electricity as unregulated users and fuel straight from the terminals.',
      },
    },
    {
      h: { es: 'Préstamos, formación e innovación', en: 'Loans, training and innovation' },
      p: {
        es: 'Proindustria puede dar préstamos para la industria, directo o a través de bancos. También tiene un fondo de garantía que respalda los créditos a la pequeña y mediana industria. Así un banco puede atreverse a prestarle a un taller pequeño.\n\nPara la formación, el INFOTEP dedica la mitad de lo que aportan las fábricas a cursos pensados para lo que ellas piden.\n\nY para innovar, una empresa calificada que paga a un consultor extranjero no tiene que retenerle el impuesto sobre la renta. Eso vale para trabajos como crear productos nuevos, formar al personal o proteger el medio ambiente.',
        en: 'Proindustria can make loans for industry, directly or through banks. It also has a guarantee fund that backs credit to small and medium industry. That way a bank may dare to lend to a small workshop.\n\nFor training, INFOTEP spends half of what factories contribute on courses designed for what they ask for.\n\nAnd to innovate, a qualified company that pays a foreign consultant does not have to withhold income tax from them. That applies to work such as creating new products, training staff or protecting the environment.',
      },
    },
  ],
  story: {
    es: 'Doña Mercedes tiene un taller en Baní donde hace dulce de leche y de coco con seis empleadas. Compra azúcar, frascos y una máquina selladora, y siempre se quejaba de lo que pagaba de ITBIS. Su hijo, que estudió contabilidad, le habló de la Ley 392-07: si Proindustria califica su taller como industria, puede pagar la mitad de la tasa del ITBIS en los insumos que diga su resolución. Doña Mercedes reunió el registro mercantil, el RNC y la lista de lo que compra, y presentó la solicitud. Su hijo le explicó que el dulce tiene que salir de esos insumos, que el carnet se renueva cada dos años y que la decisión es de Proindustria. Mientras espera, ella sigue haciendo dulce.',
    en: 'Doña Mercedes has a workshop in Baní where she makes milk and coconut sweets with six employees. She buys sugar, jars and a sealing machine, and always complained about the ITBIS she paid. Her son, who studied accounting, told her about Law 392-07: if Proindustria qualifies her workshop as an industry, she can pay half the ITBIS rate on the inputs her resolution lists. Doña Mercedes gathered the commercial registration, the RNC and the list of what she buys, and applied. Her son explained that the sweets must be made from those inputs, that the card is renewed every two years and that the decision is Proindustria\'s. While she waits, she keeps making sweets.',
  },
  history: [
    { year: '1966', es: 'La Ley 288 del 30 de junio crea la Corporación de Fomento Industrial, la que luego sería Proindustria.', en: 'Law 288 of 30 June creates the Industrial Development Corporation, which would later become Proindustria.' },
    { year: '2007', es: 'Los diputados aprueban la ley el 15 de noviembre y el Senado el 27. Se promulga el 4 de diciembre y sale en la Gaceta Oficial 10448 del 6 de diciembre. La Corporación pasa a llamarse Proindustria.', en: 'The Chamber of Deputies passes the law on 15 November and the Senate on the 27th. It is promulgated on 4 December and published in Official Gazette 10448 of 6 December. The Corporation is renamed Proindustria.' },
    { year: '2014', es: 'La Ley 542-14, del 5 de diciembre, cambia varios artículos de la ley.', en: 'Law 542-14, of 5 December, changes several articles of the law.' },
    { year: '2017', es: 'Vencen los plazos del régimen de modernización del artículo 50, según dice la Ley 242-20.', en: 'The deadlines of the article 50 modernisation scheme run out, as Law 242-20 says.' },
    { year: '2020', es: 'La Ley 242-20, promulgada el 23 de diciembre, renueva ese régimen por quince años fiscales, deja el ITBIS de los insumos en la mitad de la tasa y cambia el Consejo Directivo.', en: 'Law 242-20, promulgated on 23 December, renews that scheme for fifteen tax years, sets the ITBIS on inputs at half the rate and changes the Board of Directors.' },
    { year: '2026', es: 'La Ley 30-26, del 18 de junio, prohíbe usar dos regímenes de incentivos a la vez para la misma actividad.', en: 'Law 30-26 of 18 June bans using two incentive regimes at once for the same activity.', de: 'Die Ley 30-26 vom 18. Juni verbietet, zwei Förderregelungen zugleich für dieselbe Tätigkeit zu nutzen.' },
  ],
  quiz: [
    { q: { es: 'Una fábrica recibe los beneficios de esta ley sin pedir nada.', en: 'A factory receives this law\'s benefits without applying.' }, true: false, a: { es: 'Falso. Tiene que pedir a Proindustria que la califique; el carnet industrial se renueva cada dos años.', en: 'False. It has to ask Proindustria to qualify it; the industrial card is renewed every two years.' } },
    { q: { es: 'El INFOTEP dedica la mitad de lo que aportan las fábricas a cursos pedidos por ellas.', en: 'INFOTEP spends half of what factories contribute on courses they ask for.' }, true: true, a: { es: 'Cierto. La ley manda al INFOTEP dedicar el 50% de lo que aporta la industria manufacturera a esa formación.', en: 'True. The law tells INFOTEP to spend 50% of what manufacturing contributes on that training.' } },
    { q: { es: 'Con la calificación, la fábrica puede revender sin cambios lo que compró con el ITBIS reducido.', en: 'With qualification, the factory can resell unchanged what it bought with reduced ITBIS.' }, true: false, a: { es: 'Falso. Esas materias primas deben transformarse en un producto distinto.', en: 'False. Those raw materials must be turned into a different product.' } },
  ],
  joke: {
    es: 'Para la ley, la industria transforma la materia prima en un producto distinto. Por eso Leo dice que la abuela que convierte una lata de leche en un dulce que se acaba en un día es, sin duda, industria de alta productividad.',
    en: 'For the law, industry turns raw material into a different product. That is why Leo says the grandmother who turns a can of milk into a sweet that is gone in a day is, without doubt, a high-productivity industry.',
  },
  articles: [
    { n: '3', es: 'La Corporación de Fomento Industrial pasa a llamarse Centro de Desarrollo y Competitividad Industrial (Proindustria).', en: 'The Industrial Development Corporation is renamed the Industrial Development and Competitiveness Centre (Proindustria).' },
    { n: '17', es: 'Proindustria crea un fondo de garantía para los créditos a la pequeña y mediana industria.', en: 'Proindustria sets up a guarantee fund for credit to small and medium industry.' },
    { n: '20', es: 'Desde la Ley 242-20: la industria calificada paga la mitad de la tasa del ITBIS en las materias primas, insumos y máquinas de su resolución, y debe transformarlas.', en: 'Since Law 242-20: a qualified industry pays half the ITBIS rate on the raw materials, inputs and machines in its resolution, and must transform them.' },
    { n: '32', es: 'La empresa autorizada a desarrollar un parque industrial no paga ciertos impuestos para construirlo y equiparlo por primera vez.', en: 'A company authorised to develop an industrial park does not pay certain taxes to build and equip it the first time.' },
    { n: '42', es: 'La industria pide la calificación a Proindustria; si la aprueba, recibe un carnet industrial que se renueva cada dos años.', en: 'The industry applies to Proindustria for qualification; if approved, it gets an industrial card renewed every two years.' },
    { n: '47', es: 'La empresa acogida no retiene el impuesto sobre la renta a los extranjeros que le dan servicios de innovación, formación o medio ambiente.', en: 'A qualifying company does not withhold income tax from foreigners who provide it innovation, training or environmental services.' },
    { n: '49', es: 'El INFOTEP dedica el 50% de lo que aporta la industria manufacturera a cursos diseñados a pedido de las industrias.', en: 'INFOTEP spends 50% of what manufacturing contributes on courses designed at industry\'s request.' },
    { n: '50', es: 'Desde la Ley 242-20: por quince años fiscales, depreciación al doble y descuento de hasta el 50% de la renta neta del año anterior por inversiones en máquinas.', en: 'Since Law 242-20: for fifteen tax years, double depreciation and a deduction of up to 50% of the previous year\'s net income for investment in machines.' },
  ],
  faq: [
    {
      q: { es: '¿Qué beneficios tiene una pequeña fábrica con la Ley 392-07?', en: 'What benefits does a small factory get under Law 392-07?' },
      a: { es: 'Si Proindustria la califica, puede pagar la mitad de la tasa del ITBIS en los insumos y máquinas de su resolución, usar el régimen de modernización de maquinaria, optar a préstamos y garantías de Proindustria e instalarse en un parque industrial.', en: 'If Proindustria qualifies it, it can pay half the ITBIS rate on the inputs and machines in its resolution, use the machinery modernisation scheme, apply for Proindustria loans and guarantees and set up in an industrial park.' },
    },
    {
      q: { es: '¿Cómo se califica una fábrica en Proindustria?', en: 'How does a factory get qualified by Proindustria?' },
      a: { es: 'Se hace una solicitud a Proindustria. Su Consejo Directivo fija por resolución las condiciones y los pasos. Si aprueba la fábrica, le da una Resolución de Calificación Industrial y un carnet industrial que se renueva cada dos años.', en: 'You apply to Proindustria. Its Board of Directors sets the conditions and steps by resolution. If it approves the factory, it issues an Industrial Qualification Resolution and an industrial card that is renewed every two years.' },
    },
    {
      q: { es: '¿Sigue vigente el incentivo para comprar maquinaria?', en: 'Is the incentive for buying machinery still in force?' },
      a: { es: 'La Ley 242-20, promulgada en diciembre de 2020, renovó por quince años fiscales el régimen de modernización: depreciación al doble o descuento de la inversión en máquinas. La empresa debe escoger una opción y avisar a Hacienda y a la DGII 90 días antes de su declaración de la renta.', en: 'Law 242-20, promulgated in December 2020, renewed the modernisation scheme for fifteen tax years: double depreciation or a deduction of the investment in machines. The company must choose one option and notify Finance and the DGII 90 days before its income tax return.' },
    },
    {
      q: { es: '¿Qué cambió con la reforma de impuestos de 2026?', en: 'What changed with the 2026 tax reform?', de: 'Was hat sich mit der Steuerreform von 2026 geändert?' },
      a: { es: 'La Ley 30-26 dejó este incentivo en pie, pero puso una regla: por una misma actividad o inversión no se pueden usar dos regímenes de incentivos a la vez. Además, antes de aprobar una solicitud hay que mandarla al Ministerio de Hacienda, que compara lo que cuesta y lo que deja. Si no cumple, Hacienda debe recomendar que se objete. Antes de escoger, un abogado de Juris puede comparar los regímenes con usted.', en: 'Law 30-26 left this incentive standing but set a rule: you cannot use two incentive regimes at once for the same activity or investment. Also, before an application is approved it must go to the Ministry of Finance, which compares cost and benefit. If it does not qualify, the Ministry must recommend objecting to it. Before choosing, a Juris lawyer can compare the regimes with you.', de: 'Die Ley 30-26 hat diese Förderung bestehen lassen, aber eine Regel gesetzt: Für dieselbe Tätigkeit oder Investition darf man nicht zwei Förderregelungen zugleich nutzen. Außerdem muss ein Antrag vor der Genehmigung an das Finanzministerium gehen, das Kosten und Nutzen vergleicht. Erfüllt er die Bedingungen nicht, muss das Ministerium eine Ablehnung empfehlen. Vor der Wahl kann ein Anwalt von Juris die Regelungen mit Ihnen vergleichen.' },
    },
  ],
  services: ['registro-industrial', 'aduanas', 'zona-franca'],
  related: ['ley-488-08-mipymes', 'ley-8-90-zonas-francas', 'ley-11-92-codigo-tributario', 'ley-116-80-infotep', 'ley-168-21-aduanas'],
  sources: [
    { name: 'Biblioteca del Congreso Nacional: Gaceta Oficial de 2007, núm. 10448 del 6 de diciembre de 2007, Ley 392-07 sobre Competitividad e Innovación Industrial (PDF del año)', url: 'https://bibliotecadelcongreso.gob.do/gaceta/Gaceta_oficial_2007.pdf' },
    { name: 'Senado de la República, Departamento Técnico de Revisión Legislativa: opinión DETEREL 313/2014 sobre el proyecto que modifica la Ley 392-07 (artículos que cambia)', url: 'https://memoriahistorica.senadord.gob.do/bitstreams/e3daaa13-9d63-4633-9b8f-d0f0a1da29a5/download' },
    { name: 'Biblioteca del Congreso Nacional: Gaceta Oficial de 2020, núm. 11003 del 31 de diciembre de 2020, Ley 242-20 que modifica la Ley 542-14 (PDF del año)', url: 'https://bibliotecadelcongreso.gob.do/gaceta/Gaceta_oficial_2020.pdf' },
    { name: 'DGII: Ley núm. 30-26, artículos 1 y 9 (PDF)', url: 'https://dgii.gov.do/transparencia/baseLegal/Documents/Leyes/30-26.pdf' },
  ],
  checked: '2026-12-23',
  fulltext: { name: 'Biblioteca del Congreso Nacional (Gaceta Oficial núm. 10448, 6 de diciembre de 2007)', url: 'https://bibliotecadelcongreso.gob.do/gaceta/Gaceta_oficial_2007.pdf', fetched: '2026-12-23', edition: { es: 'texto original publicado en la Gaceta Oficial (páginas 15–40 del número 10448), sin los cambios de las Leyes 542-14 y 242-20', en: 'original text published in the Official Gazette (pages 15–40 of issue 10448), without the changes made by Laws 542-14 and 242-20' }, ocr: false, page: 5514 },
};
