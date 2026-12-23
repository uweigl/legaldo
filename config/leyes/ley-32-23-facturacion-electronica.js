// Ley núm. 32-23 de Facturación Electrónica de la República Dominicana. The articles were read in the promulgated text,
// Gaceta Oficial núm. 11107 of 17 May 2023 (Biblioteca del Congreso, 2023 volume, PDF pages 1577–1597); the bill's
// path comes from the Senate's actas, the regulation from the DGII's annual report 2024. Sources at the end.
module.exports = {
  id: 'ley-32-23-facturacion-electronica',
  number: '32-23',
  kind: 'ley',
  short: { es: 'Ley de Facturación Electrónica', en: 'Electronic Invoicing Law', de: 'Gesetz über die elektronische Rechnung' },
  official: 'Ley núm. 32-23 de Facturación Electrónica de la República Dominicana',
  date: '2023-05-16',
  gaceta: 'G. O. núm. 11107',
  status: {
    code: 'vigente',
    note: { es: 'Su reglamento es el Decreto 587-24, del 10 de octubre de 2024. Los contribuyentes grandes y medianos ya facturan solo en electrónico. Para colmados, pequeños, micro y no clasificados, la DGII dijo el 30 de noviembre de 2026 que anunciará nuevos plazos en el primer trimestre de 2027.', en: 'Its implementing regulation is Decree 587-24 of 10 October 2024. Large and medium taxpayers already invoice only electronically. For colmados (corner shops), small, micro and unclassified taxpayers, the DGII said on 30 November 2026 that it will announce new deadlines in the first quarter of 2027.', de: 'Die Durchführungsverordnung ist das Dekret 587-24 vom 10. Oktober 2024. Große und mittlere Steuerpflichtige rechnen bereits nur noch elektronisch ab. Für Colmados (Nachbarschaftsläden), kleine, Kleinst- und nicht eingestufte Steuerpflichtige will die DGII laut Mitteilung vom 30. November 2026 im ersten Quartal 2027 neue Fristen bekannt geben.' },
  },
  topic: 'dinero',
  summary: {
    es: 'La Ley 32-23 explicada fácil: qué es la factura electrónica (e-CF), quién debe usarla, el facturador gratuito de la DGII, plazos y ayudas.',
    en: 'Law 32-23 made simple: what the electronic invoice (e-CF) is, who must use it, the DGII\'s free invoicing tool, deadlines and incentives.',
    de: 'Die Ley 32-23 einfach erklärt: was die elektronische Rechnung (e-CF) ist, wer sie nutzen muss, das Gratis-Rechnungsprogramm der DGII, Fristen und Anreize.',
  },
  intro: {
    es: 'La factura de papel con su NCF se está despidiendo. La Ley 32-23, de mayo de 2023, dice que toda persona o empresa que vende bienes o servicios en el país tiene que dar factura electrónica, llamada e-CF. La ley dio plazos por tamaño del negocio, y la DGII tiene una herramienta gratis para quien cumple sus condiciones.',
    en: 'The paper invoice with its NCF is on its way out. Law 32-23, of May 2023, says every person or company that sells goods or services in the country must issue an electronic invoice, called an e-CF. The law set deadlines by business size, and the DGII has a free tool for those who meet its conditions.',
  },
  rights: [
    { es: 'Si su negocio cumple las condiciones de la DGII, puede facturar gratis con el facturador de la DGII.', en: 'If your business meets the DGII\'s conditions, you can invoice for free with the DGII\'s tool.', de: 'Wenn Ihr Unternehmen die Bedingungen der DGII erfüllt, können Sie mit dem Programm der DGII kostenlos Rechnungen ausstellen.' },
    { es: 'Puede elegir cómo facturar: con su propio sistema, con un proveedor autorizado o con la herramienta gratis de la DGII.', en: 'You can choose how to invoice: with your own system, with an authorised provider or with the DGII\'s free tool.' },
    { es: 'La factura electrónica vale igual que la de papel ante la ley.', en: 'An electronic invoice is as legally valid as a paper one.' },
    { es: 'Si su cliente no factura en electrónico, usted le puede dar una copia impresa de la factura.', en: 'If your customer does not use e-invoicing, you can give them a printed copy of the invoice.' },
    { es: 'Las mipymes que entraron antes de su plazo pueden recibir un crédito para pagar impuestos.', en: 'Small businesses that joined before their deadline can get a credit to pay taxes.' },
  ],
  duties: [
    { es: 'Si vende bienes o servicios, debe pasar a la factura electrónica en el plazo que le toque.', en: 'If you sell goods or services, you must move to electronic invoicing by your deadline.' },
    { es: 'Necesita la autorización de la DGII y un certificado digital para firmar sus facturas.', en: 'You need DGII authorisation and a digital certificate to sign your invoices.' },
    { es: 'Una factura ya firmada y enviada no se cambia: si hay un error, se corrige con una nota de crédito o de débito.', en: 'An invoice already signed and sent cannot be changed: a mistake is fixed with a credit or debit note.' },
    { es: 'Debe guardar sus facturas electrónicas, las que da y las que recibe.', en: 'You must keep your electronic invoices, those you issue and those you receive.' },
    { es: 'Hacer o usar facturas falsas es delito y se castiga con cárcel.', en: 'Making or using fake invoices is a crime punished with prison.' },
  ],
  parts: [
    {
      h: { es: '¿Qué es una factura electrónica?', en: 'What is an electronic invoice?' },
      p: {
        es: 'Es la misma factura de siempre, pero hecha y enviada por computadora o celular, con una firma digital. Se llama comprobante fiscal electrónico, o e-CF. Cada una lleva su número, el e-NCF.\n\nLa factura sale en un archivo que la DGII lee. Cuando usted la manda, la DGII la revisa en línea y dice si la acepta. Así sabe al momento qué se vendió y qué impuesto toca.\n\nPara la ley, esta factura vale igual que la de papel.',
        en: 'It is the same invoice as always, but made and sent by computer or phone, with a digital signature. It is called an electronic fiscal receipt, or e-CF. Each one carries its number, the e-NCF.\n\nThe invoice is a file the DGII can read. When you send it, the DGII checks it online and says whether it accepts it. That way it knows at once what was sold and what tax is due.\n\nUnder the law, this invoice is as valid as a paper one.',
      },
    },
    {
      h: { es: '¿Quién tiene que usarla?', en: 'Who must use it?' },
      p: {
        es: 'Toda persona o empresa del país que vende o entrega bienes o servicios, cobrando o gratis, sea privada o del Estado. Desde la tienda grande hasta el colmado y el técnico que cobra por su trabajo.\n\nLa factura de papel queda solo para casos de emergencia, por ejemplo cuando se cae el sistema. La DGII dice qué hacer en cada caso.\n\nQuedan fuera las ventas que hoy no llevan comprobante fiscal.',
        en: 'Every person or company in the country that sells or hands over goods or services, paid or free, private or public. From the big store to the colmado and the repairman who charges for his work.\n\nPaper invoices remain only for emergencies, for example when the system is down. The DGII says what to do in each case.\n\nSales that do not carry a fiscal receipt today are left out.',
      },
    },
    {
      h: { es: '¿Desde cuándo?', en: 'From when?' },
      p: { es: 'La ley no puso a todos a la vez. Dio un plazo según el tamaño del negocio, contado desde que entró en vigor: 12 meses a los grandes nacionales, 24 a los grandes locales y medianos, y 36 a los pequeños, micro y no clasificados.\n\nAsí está hoy, según la DGII. Los grandes nacionales, los grandes locales y los medianos ya tienen que facturar solo en electrónico. Para los grandes locales y medianos, eso rige desde el 1 de noviembre de 2026.\n\nLos pequeños, micro y no clasificados recibieron en mayo de 2026 seis meses más. El 30 de noviembre de 2026 la DGII dijo que en el primer trimestre de 2027 anunciará los plazos definitivos para ellos y para los colmados. Mientras tanto dijo que no busca perseguir ni poner sanciones, y pide que entre ya quien pueda.\n\nCualquiera puede entrar antes, por su voluntad. Antes de decidir, revise el aviso más reciente de la DGII.', en: 'The law did not start everyone at once. It gave a deadline by business size, counted from when it took effect: 12 months for large national taxpayers, 24 for large local and medium ones, and 36 for small, micro and unclassified ones.\n\nThis is where things stand, according to the DGII. Large national, large local and medium taxpayers must already invoice only electronically. For large local and medium ones, that has applied since 1 November 2026.\n\nSmall, micro and unclassified taxpayers got six more months in May 2026. On 30 November 2026 the DGII said it will announce the final deadlines for them and for colmados (corner shops) in the first quarter of 2027. Meanwhile it said it does not aim to pursue or sanction anyone, and asks those who can to join now.\n\nAnyone may join early, by choice. Before deciding, check the DGII’s latest notice.', de: 'Das Gesetz begann nicht für alle gleichzeitig. Es gab je nach Größe des Geschäfts eine Frist ab Inkrafttreten: 12 Monate für große nationale Steuerpflichtige, 24 für große lokale und mittlere, 36 für kleine, Kleinst- und nicht eingestufte.\n\nSo ist der Stand laut DGII. Große nationale, große lokale und mittlere Steuerpflichtige müssen bereits ausschließlich elektronisch abrechnen. Für große lokale und mittlere gilt das seit dem 1. November 2026.\n\nKleine, Kleinst- und nicht eingestufte Steuerpflichtige erhielten im Mai 2026 sechs weitere Monate. Am 30. November 2026 teilte die DGII mit, sie werde die endgültigen Fristen für sie und für die Colmados im ersten Quartal 2027 bekannt geben. Bis dahin wolle sie niemanden verfolgen oder bestrafen; wer kann, soll jetzt schon beitreten.\n\nJeder kann freiwillig früher umstellen. Prüfen Sie vor der Entscheidung die neueste Mitteilung der DGII.' },
    },
    {
      h: { es: 'Tres maneras de facturar', en: 'Three ways to invoice' },
      p: {
        es: 'Usted escoge una:\n\nUno, con su propio sistema, si lo tiene y la DGII lo autoriza.\n\nDos, con un proveedor de facturación electrónica certificado, que le da el programa.\n\nTres, con el facturador gratuito de la DGII, para quien cumple las condiciones que la DGII fija.\n\nEn todos los casos hace falta la autorización de la DGII y un certificado digital, que es como su firma en computadora. Lo da una entidad autorizada por el INDOTEL.',
        en: 'You choose one:\n\nOne, with your own system, if you have one and the DGII authorises it.\n\nTwo, with a certified e-invoicing provider, who gives you the software.\n\nThree, with the DGII\'s free invoicing tool, for those who meet the conditions the DGII sets.\n\nIn every case you need DGII authorisation and a digital certificate, which is like your signature on the computer. It is issued by an entity authorised by INDOTEL.',
      },
    },
    {
      h: { es: 'Lo que tiene que hacer cada día', en: 'What to do every day' },
      p: {
        es: 'Firme y envíe cada factura. La DGII le contesta si la acepta, la rechaza, la acepta con condiciones o si todavía la está revisando.\n\nUna factura firmada y enviada ya no se toca. Si se equivocó, haga una nota de crédito o de débito.\n\nSi su cliente no factura en electrónico, usted manda la factura a la DGII y le da al cliente una copia impresa.\n\nQuien da facturas electrónicas también las recibe. Reciba las de sus suplidores, diga a la DGII y al suplidor si las acepta o las rechaza, y guárdelas todas.',
        en: 'Sign and send each invoice. The DGII tells you whether it accepts it, rejects it, accepts it with conditions or is still checking it.\n\nAn invoice signed and sent can no longer be touched. If you made a mistake, issue a credit or debit note.\n\nIf your customer does not use e-invoicing, you send the invoice to the DGII and give the customer a printed copy.\n\nWhoever issues electronic invoices also receives them. Receive your suppliers\' invoices, tell the DGII and the supplier whether you accept or reject them, and keep them all.',
      },
    },
    {
      h: { es: 'Las ayudas para entrar', en: 'Incentives to join' },
      p: {
        es: 'La ley premia a quien entra antes de su plazo. Las mipymes autorizadas en ese tiempo voluntario reciben un crédito para pagar impuestos: anticipos, ITBIS, impuesto sobre la renta o sobre los activos.\n\nEl monto va por tamaño. 300,000 pesos para las mipymes grandes, 200,000 para las medianas, 75,000 para las pequeñas y 25,000 para las micro y no clasificadas.\n\nLos grandes contribuyentes nacionales tienen otro crédito, de hasta 2 millones de pesos, por lo que gastaron para entrar. Quien usa el facturador gratuito no lo recibe. Y quien vende al Estado con factura electrónica no sufre la retención del 5 % del impuesto sobre la renta.',
        en: 'The law rewards those who join before their deadline. Small businesses authorised in that voluntary period get a credit to pay taxes: advance payments, ITBIS, income tax or asset tax.\n\nThe amount depends on size. 300,000 pesos for large small businesses, 200,000 for medium, 75,000 for small and 25,000 for micro and unclassified.\n\nLarge national taxpayers have another credit, of up to 2 million pesos, for what they spent to join. Users of the free tool do not get it. And whoever sells to the State with electronic invoices is not subject to the 5% income tax withholding.',
      },
    },
    {
      h: { es: 'Las faltas y los delitos', en: 'Offences and crimes' },
      p: {
        es: 'No dar la factura electrónica, o mandarla tarde, es una falta. Se castiga con las multas del Código Tributario.\n\nHacer, vender o usar facturas falsas es un delito. La pena es de uno a cinco años de cárcel, una multa de dos a cuatro veces el valor de la factura y el cierre del negocio.\n\nMeterse en el sistema de la DGII para dañarlo o cambiar sus datos se castiga con cinco a diez años de cárcel y una multa de 100 a 400 salarios mínimos del sector público.',
        en: 'Not issuing the electronic invoice, or sending it late, is an offence. It is punished with the fines of the Tax Code.\n\nMaking, selling or using fake invoices is a crime. The penalty is one to five years in prison, a fine of two to four times the invoice value and closure of the business.\n\nBreaking into the DGII\'s system to damage it or alter its data carries five to ten years in prison and a fine of 100 to 400 public-sector minimum wages.',
      },
    },
  ],
  story: {
    es: 'Don Ramón tiene una ferretería pequeña en San Juan. Toda la vida usó su talonario de facturas con NCF. Un día su nieta le explicó la factura electrónica. Revisaron en la DGII que la ferretería cumplía para el facturador gratuito y sacaron su certificado digital. Ahora, cuando un cliente compra cemento para su casa, Don Ramón hace la factura en el celular y la DGII la acepta en un momento. Si el cliente no factura en electrónico, le imprime una copia. Al final de mes ya no anda buscando papeles por las gavetas.',
    en: 'Don Ramón has a small hardware store in San Juan. All his life he used his book of NCF invoices. One day his granddaughter explained electronic invoicing. They checked with the DGII that the store qualified for the free tool and got his digital certificate. Now, when a customer buys cement for their house, Don Ramón makes the invoice on his phone and the DGII accepts it in a moment. If the customer does not use e-invoicing, he prints them a copy. At month\'s end he no longer hunts for papers in the drawers.',
  },
  history: [
    { year: '2022', es: 'El Poder Ejecutivo envía al Senado el proyecto de ley de facturación electrónica, en septiembre.', en: 'The Executive sends the electronic invoicing bill to the Senate in September.' },
    { year: '2023', es: 'El Senado aprueba el proyecto el 10 de enero y la Cámara de Diputados el 9 de mayo. La ley se promulga el 16 de mayo como Ley 32-23 y sale en la Gaceta Oficial al día siguiente.', en: 'The Senate approves the bill on 10 January and the Chamber of Deputies on 9 May. The law is enacted on 16 May as Law 32-23 and appears in the Gaceta Oficial the next day.' },
    { year: '2024', es: 'El Decreto 587-24, del 10 de octubre, pone el reglamento de la ley.', en: 'Decree 587-24, of 10 October, sets the law\'s regulation.' },
    { year: '2025', es: 'Para octubre, la DGII cuenta más de 15,000 emisores electrónicos, y más de 6,600 usan el facturador gratuito.', en: 'By October the DGII counts more than 15,000 electronic issuers, and more than 6,600 use the free invoicing tool.', de: 'Bis Oktober zählt die DGII mehr als 15,000 elektronische Aussteller; mehr als 6,600 nutzen das kostenlose Programm.' },
    { year: '2026', es: 'Desde el 1 de noviembre, los grandes locales y los medianos facturan solo en electrónico. El 30, la DGII anuncia que los plazos de colmados y pequeños negocios se darán en 2027.', en: 'From 1 November, large local and medium taxpayers invoice only electronically. On the 30th, the DGII says the deadlines for colmados and small businesses will come in 2027.', de: 'Ab dem 1. November rechnen große lokale und mittlere Steuerpflichtige nur noch elektronisch ab. Am 30. kündigt die DGII an, dass die Fristen für Colmados und kleine Geschäfte 2027 folgen.' },
  ],
  quiz: [
    { q: { es: 'Con la factura electrónica, una factura ya enviada se puede borrar y hacer de nuevo.', en: 'With e-invoicing, an invoice already sent can be deleted and redone.' }, true: false, a: { es: 'Falso. Una vez firmada y enviada no se cambia. El error se corrige con una nota de crédito o de débito.', en: 'False. Once signed and sent it cannot be changed. A mistake is fixed with a credit or debit note.' } },
    { q: { es: 'La DGII tiene una herramienta gratis para facturar en electrónico.', en: 'The DGII has a free tool for electronic invoicing.' }, true: true, a: { es: 'Cierto. El facturador gratuito es para quien cumple las condiciones que fija la DGII.', en: 'True. The free tool is for those who meet the conditions the DGII sets.' } },
    { q: { es: 'La ley obligó a todos los negocios a facturar en electrónico el mismo día.', en: 'The law made every business switch to e-invoicing on the same day.' }, true: false, a: { es: 'Falso. Dio plazos por tamaño: 12, 24 y 36 meses. Los pequeños tienen el más largo.', en: 'False. It set deadlines by size: 12, 24 and 36 months. Small businesses got the longest.' } },
  ],
  joke: {
    es: 'Con la factura electrónica, el talonario se jubila. Ya no hay excusa de «se me mojó la factura con el café»: ahora lo que se moja es el celular.',
    en: 'With e-invoicing, the invoice book retires. No more "coffee spilled on the invoice" excuse: now it is the phone that gets wet.',
  },
  articles: [
    { n: '2', es: 'Se aplica a toda persona o empresa, pública o privada, con domicilio en el país, que vende o entrega bienes o servicios, cobrando o gratis. Quedan fuera las ventas que no llevan comprobante fiscal.', en: 'It applies to every person or company, public or private, domiciled in the country, that sells or hands over goods or services, paid or free. Sales that carry no fiscal receipt are excluded.' },
    { n: '7', es: 'Una factura electrónica firmada y enviada no se puede cambiar.', en: 'An electronic invoice that has been signed and sent cannot be changed.' },
    { n: '12', es: 'Se puede facturar con sistema propio autorizado por la DGII, con un proveedor certificado o con el facturador gratuito de la DGII, si cumple sus condiciones.', en: 'Invoices may be issued with one\'s own system authorised by the DGII, a certified provider or the DGII\'s free tool, if its conditions are met.' },
    { n: '30', es: 'Hacer, vender o usar facturas falsas se castiga con uno a cinco años de cárcel, multa de dos a cuatro veces su valor y cierre del negocio.', en: 'Making, selling or using fake invoices carries one to five years in prison, a fine of two to four times their value and closure of the business.' },
    { n: '37', es: 'Plazos desde la vigencia de la ley: 12 meses grandes nacionales, 24 grandes locales y medianos, 36 pequeños, micro y no clasificados.', en: 'Deadlines from the law\'s entry into force: 12 months large national, 24 large local and medium, 36 small, micro and unclassified.' },
    { n: '41', es: 'El crédito para mipymes que entran antes: 300,000, 200,000, 75,000 y 25,000 pesos según su tamaño.', en: 'The credit for small businesses joining early: 300,000, 200,000, 75,000 and 25,000 pesos by size.' },
  ],
  faq: [
    {
      q: { es: 'Tengo un colmado. ¿Tengo que facturar en electrónico?', en: 'I run a colmado. Must I use electronic invoicing?' },
      a: { es: 'Sí, pero su fecha todavía no está fijada. La ley alcanza a todo el que vende bienes o servicios. El 30 de noviembre de 2026 la DGII informó que anunciará los plazos definitivos para colmados y negocios pequeños en el primer trimestre de 2027, y que mientras tanto no busca poner sanciones. Si puede, entre antes. Si tiene dudas sobre su caso, pregunte a un abogado de Juris.', en: 'Yes, but your date is not set yet. The law covers everyone who sells goods or services. On 30 November 2026 the DGII said it will announce the final deadlines for colmados and small businesses in the first quarter of 2027, and that meanwhile it does not aim to impose sanctions. If you can, join early. If you have doubts about your case, ask a Juris lawyer.', de: 'Ja, aber Ihr Termin steht noch nicht fest. Das Gesetz gilt für alle, die Waren oder Dienstleistungen verkaufen. Am 30. November 2026 teilte die DGII mit, dass sie die endgültigen Fristen für Colmados und kleine Geschäfte im ersten Quartal 2027 bekannt gibt und bis dahin keine Strafen anstrebt. Wenn Sie können, steigen Sie früher um. Bei Fragen zu Ihrem Fall wenden Sie sich an einen Anwalt von Juris.' },
    },
    {
      q: { es: '¿Qué es el facturador gratuito?', en: 'What is the free invoicing tool?' },
      a: { es: 'Es una herramienta de la DGII para hacer facturas electrónicas sin pagar un programa. Es para quien cumple las condiciones que fija la DGII. Igual necesita la autorización de la DGII y un certificado digital.', en: 'It is a DGII tool to make electronic invoices without paying for software. It is for those who meet the conditions the DGII sets. You still need DGII authorisation and a digital certificate.' },
    },
    {
      q: { es: '¿Y si mi cliente no tiene factura electrónica?', en: 'What if my customer does not use e-invoicing?' },
      a: { es: 'Usted igual hace la factura electrónica y la manda a la DGII. Al cliente le da una copia impresa, que la ley llama representación impresa.', en: 'You still make the electronic invoice and send it to the DGII. You give the customer a printed copy, which the law calls a printed representation.' },
    },
    {
      q: { es: '¿Qué pasa si se cae el internet o el sistema?', en: 'What if the internet or the system goes down?' },
      a: { es: 'La ley prevé esos casos de emergencia. Ahí se permite la factura en papel, y la DGII dice qué hacer en cada caso. La emergencia no lo libra de declarar y pagar sus impuestos.', en: 'The law provides for those emergencies. Paper invoices are then allowed, and the DGII says what to do in each case. An emergency does not excuse you from filing and paying your taxes.' },
    },
    {
      q: { es: '¿Qué gano si entro antes de mi plazo?', en: 'What do I gain by joining before my deadline?' },
      a: { es: 'Si su negocio es una mipyme y la DGII lo autoriza en el período voluntario, recibe un crédito para pagar impuestos: 300,000, 200,000, 75,000 o 25,000 pesos, según su tamaño.', en: 'If your business is a small or medium enterprise and the DGII authorises it in the voluntary period, it gets a credit to pay taxes: 300,000, 200,000, 75,000 or 25,000 pesos, by size.' },
    },
  ],
  services: ['ncf', 'regimen-simplificado', 'fiscal', 'fiscalizacion-dgii', 'formalizacion-negocio', 'regularizacion-fiscal', 'responsable-tributario'],
  related: ['ley-11-92-codigo-tributario', 'ley-253-12-fortalecimiento-recaudatorio', 'ley-488-08-mipymes', 'ley-126-02-comercio-electronico', 'ley-53-07-alta-tecnologia', 'ley-107-13-derechos-ante-la-administracion'],
  sources: [
    { name: 'Biblioteca del Congreso Nacional: Gaceta Oficial 2023, núm. 11107 del 17 de mayo de 2023, Ley núm. 32-23 de Facturación Electrónica (PDF del año, páginas 1577–1597)', url: 'https://bibliotecadelcongreso.gob.do/gaceta/Gaceta_oficial_2023.pdf' },
    { name: 'Senado de la República: Acta núm. 0147, sesión del 13 de diciembre de 2022 (proyecto de ley de facturación electrónica, artículos 1 a 16)', url: 'https://memoriahistorica.senadord.gob.do/server/api/core/bitstreams/79c0963a-1ee6-41bf-895e-2a3270488dca/content' },
    { name: 'Senado de la República: Acta núm. 0151, sesión del 10 de enero de 2023 (artículos 17 a 42 y aprobación en segunda lectura)', url: 'https://memoriahistorica.senadord.gob.do/server/api/core/bitstreams/3e5bb83d-a22d-46ab-9541-5d85ba5b990c/content' },
    { name: 'DGII: Memoria institucional 2023 (Ley 32-23 del 16 de mayo de 2023), en el archivo del Senado', url: 'https://memoriahistorica.senadord.gob.do/server/api/core/bitstreams/ffb27aa8-4cfa-4a78-82ed-0db5d90b698e/content' },
    { name: 'DGII: Memoria institucional 2024 (Reglamento 587-24 del 10 de octubre de 2024), en el archivo del Senado', url: 'https://memoriahistorica.senadord.gob.do/server/api/core/bitstreams/1faa49f5-cb11-49e1-8e5c-61f85d91bf5b/content' },
    { name: 'Ministerio de Hacienda y Economía: Memoria 2025 (emisores electrónicos y facturador gratuito), en el archivo del Senado', url: 'https://memoriahistorica.senadord.gob.do/server/api/core/bitstreams/c094ec24-f90f-4036-a467-96341edd12f3/content' },
    { name: 'DGII: Ley núm. 32-23 de Facturación Electrónica (PDF escaneado)', url: 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/Otras%20Leyes%20de%20Inter%C3%A9s/32-23.pdf' },
    { name: 'DGII: Aviso 17-26, grandes locales y medianos facturan solo en electrónico desde el 1 de noviembre de 2026 (PDF)', url: 'https://dgii.gov.do/publicacionesOficiales/avisosInformativos/Documents/2026/17-26.pdf' },
    { name: 'Presidencia de la República: la DGII concede prórroga de seis meses para la facturación electrónica (mayo de 2026)', url: 'https://presidencia.gob.do/noticias/dgii-concede-prorroga-de-seis-meses-para-implementacion-de-facturacion-electronica' },
    { name: 'Presidencia de la República: nuevos plazos de facturación electrónica para colmados, pymes y otros sectores (30 de noviembre de 2026)', url: 'https://presidencia.gob.do/noticias/nuevos-plazos-de-facturacion-electronica-para-colmados-pymes-y-otros-sectores-seran' },
  ],
  checked: '2026-12-23',
  fulltext: { name: 'DGII (Dirección General de Impuestos Internos)', url: 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/Otras%20Leyes%20de%20Inter%C3%A9s/32-23.pdf', fetched: '2026-12-23', ocr: true, page: 1 },
};
