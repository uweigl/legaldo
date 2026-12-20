// Ley núm. 168-21 de Aduanas de la República Dominicana. Read in the text the Senate approved on 16 June 2021 and sent
// to the Chamber of Deputies (Senate archive); the Senate's file notes it was promulgated on 9 August 2021 as 168-21.
// Article numbers are those of that text. Sources at the end.
module.exports = {
  id: 'ley-168-21-aduanas',
  number: '168-21',
  kind: 'ley',
  short: { es: 'Ley de Aduanas', en: 'Customs Law', de: 'Zollgesetz' },
  official: 'Ley núm. 168-21 de Aduanas de la República Dominicana',
  date: '2021-08-09',
  gaceta: null,
  status: {
    code: 'vigente',
    note: {
      es: 'Derogó la Ley 3489 de 1953 sobre el régimen de las aduanas y varios artículos de la Ley 226-06 sobre la Dirección General de Aduanas.',
      en: 'It repealed Law 3489 of 1953 on the customs regime and several articles of Law 226-06 on the Dirección General de Aduanas.',
    },
  },
  topic: 'negocios',
  summary: {
    es: 'La Ley 168-21 de Aduanas explicada fácil: qué declara el viajero, maletas y regalos, compras por courier, importar, multas y contrabando.',
    en: 'Customs Law 168-21 made simple: what travellers declare, luggage and gifts, courier shopping, importing, fines and smuggling.',
    de: 'Das Zollgesetz Ley 168-21 einfach erklärt: was Reisende angeben, Koffer und Geschenke, Einkäufe per Kurier, Einfuhr, Bußgelder und Schmuggel.',
  },
  intro: {
    es: 'Todo lo que entra o sale del país pasa por la Aduana: la maleta del que viene de Nueva York, el paquete que usted pidió por internet y el contenedor de una tienda. La Ley 168-21 dice cómo se hace. Reemplazó una ley de 1953 y busca que el comercio sea más fácil, que se cobren los impuestos que tocan y que no entre lo prohibido.',
    en: 'Everything that comes into or leaves the country goes through Customs: the suitcase of someone flying in from New York, the parcel you ordered online and a shop\'s container. Law 168-21 says how. It replaced a 1953 law and aims to make trade easier, collect the taxes that are due and keep out what is forbidden.',
  },
  rights: [
    { es: 'Puede traer su equipaje personal sin pagar impuestos.', en: 'You can bring your personal luggage without paying taxes.', de: 'Sie dürfen Ihr persönliches Gepäck ohne Steuern mitbringen.' },
    { es: 'Si usted vive fuera y lleva seis meses sin venir, puede traer regalos libres de impuestos del 1 de diciembre al 7 de enero, hasta el monto que fija la Aduana.', en: 'If you live abroad and have not come for six months, you can bring tax-free gifts from 1 December to 7 January, up to the amount Customs sets.' },
    { es: 'Una familia que llega junta puede llenar un solo formulario de declaración.', en: 'A family arriving together can fill in a single declaration form.' },
    { es: 'Antes de importar, puede pedirle a la Aduana una respuesta por escrito sobre cómo se clasifica o se valora su mercancía.', en: 'Before importing, you can ask Customs for a written answer on how your goods are classified or valued.' },
    { es: 'Si corrige un error por su cuenta antes de que la Aduana actúe, la multa baja un 75 %.', en: 'If you fix a mistake on your own before Customs acts, the fine drops by 75%.' },
    { es: 'Si no está de acuerdo con una decisión de la Aduana, puede recurrirla.', en: 'If you disagree with a Customs decision, you can appeal it.' },
  ],
  duties: [
    { es: 'Al llegar al país, usted debe llenar la declaración de Aduanas y mostrar lo que trae.', en: 'When you arrive, you must fill in the Customs declaration and show what you bring.' },
    { es: 'Si trae o saca más de 10,000 dólares en efectivo o en cheques al portador, debe declararlo. Si no, es contrabando.', en: 'If you bring in or take out more than 10,000 dollars in cash or bearer cheques, you must declare it. If not, it is smuggling.' },
    { es: 'Lo que traiga para vender no es equipaje: se declara y paga sus impuestos.', en: 'What you bring to sell is not luggage: it is declared and pays its taxes.' },
    { es: 'Para importar necesita su cédula (o pasaporte si es extranjero); una empresa necesita su RNC.', en: 'To import you need your cédula (or passport if foreign); a company needs its RNC.' },
    { es: 'No deje su mercancía olvidada en el puerto o aeropuerto: pasado el plazo, se da por abandonada.', en: 'Do not leave your goods forgotten at the port or airport: after the deadline they count as abandoned.' },
  ],
  parts: [
    {
      h: { es: '¿Para qué sirve esta ley?', en: 'What is this law for?' },
      p: {
        es: 'La Aduana es la puerta del país. Por ahí pasan las maletas, los paquetes y la carga de los barcos y aviones. Esta ley le dice a la Dirección General de Aduanas cómo revisar, cobrar y dejar pasar.\n\nLa ley quiere varias cosas a la vez. Que el comercio sea rápido y sencillo. Que se paguen los impuestos que tocan. Que no entre nada prohibido ni peligroso. Y que el país tenga números claros de lo que compra y vende.\n\nLa ley parte de la buena fe. Usted mismo dice lo que trae y cuánto vale, y la Aduana puede revisarlo.',
        en: 'Customs is the country\'s front door. Suitcases, parcels and the cargo of ships and planes all pass through it. This law tells the Dirección General de Aduanas how to inspect, collect and let goods through.\n\nThe law wants several things at once. Fast and simple trade. The taxes that are due, paid. Nothing forbidden or dangerous coming in. And clear figures on what the country buys and sells.\n\nThe law starts from good faith. You state what you bring and what it is worth, and Customs may check it.',
      },
    },
    {
      h: { es: 'Cuando usted llega de viaje', en: 'When you arrive from a trip' },
      p: {
        es: 'Todo viajero que llega al país llena una declaración en el formulario de la Aduana. Si viaja en familia, basta con una por familia.\n\nUsted debe mostrar lo que trae si se lo piden. En la zona del aeropuerto o del puerto, la Aduana puede revisar el equipaje y también a las personas.\n\nSu equipaje entra sin pagar impuestos. Equipaje es lo que usted necesita de verdad para su uso en el viaje: ropa, zapatos, sus cosas personales, nuevas o usadas. Lo que trae para vender no es equipaje. Los enseres de la casa (la nevera, los muebles) tampoco lo son.\n\nSu maleta puede llegar en el mismo vuelo o después. Si llega sola, tiene hasta tres meses desde que usted llegó.',
        en: 'Every traveller arriving in the country fills in the Customs declaration form. A family travelling together needs only one.\n\nYou must show what you carry if asked. In the airport or port area, Customs may search luggage and also people.\n\nYour luggage comes in tax-free. Luggage means what you reasonably need for your own use on the trip: clothes, shoes, personal things, new or used. What you bring to sell is not luggage. Household goods (the fridge, furniture) are not luggage either.\n\nYour suitcase may arrive on your flight or later. If it travels separately, it has up to three months from your arrival.',
      },
    },
    {
      h: { es: 'Los regalos de Navidad', en: 'Christmas gifts' },
      p: {
        es: 'La ley tiene un regalo para la diáspora. Del 1 de diciembre al 7 de enero, el dominicano que lleva por lo menos seis meses seguidos sin venir puede traer regalos sin pagar impuestos.\n\nHay un tope. Cada año la Aduana fija cuánto pueden valer esos regalos. Pregunte el monto antes de viajar.\n\nNo entran como regalo los vehículos, las armas de fuego, el combustible ni la materia prima de fábricas o del campo.',
        en: 'The law has a gift for Dominicans abroad. From 1 December to 7 January, a Dominican who has been away for at least six months in a row can bring gifts without paying taxes.\n\nThere is a cap. Each year Customs sets how much those gifts may be worth. Ask for the amount before you travel.\n\nVehicles, firearms, fuel and raw materials for factories or farms do not count as gifts.',
      },
    },
    {
      h: { es: 'El dinero en efectivo', en: 'Cash' },
      p: {
        es: 'Usted puede viajar con dinero. Pero si lleva más de 10,000 dólares (o lo mismo en pesos u otra moneda), tiene que declararlo en el formulario. Lo mismo vale para cheques y otros papeles al portador, y para el dinero que se manda por correo.\n\nSi no lo declara, o dice una cifra falsa, la ley lo trata como contrabando. Y el contrabando es un delito con cárcel.\n\nDeclarar no es pagar. Es decir la verdad sobre lo que lleva.',
        en: 'You may travel with money. But if you carry more than 10,000 dollars (or the same in pesos or another currency), you must declare it on the form. The same goes for cheques and other bearer instruments, and for money sent by mail.\n\nIf you do not declare it, or give a false figure, the law treats it as smuggling. And smuggling is a crime that carries prison.\n\nDeclaring is not paying. It means telling the truth about what you carry.',
      },
    },
    {
      h: { es: 'Las compras por internet', en: 'Online shopping' },
      p: {
        es: 'Lo que usted compra por internet llega casi siempre por un courier o por correo. Los couriers son empresas registradas y autorizadas por la Aduana. Despachan su paquete a nombre de ellas, por cuenta suya.\n\nPara esos envíos hay un trámite corto. Quien manda el paquete pone en la guía qué contiene y cuánto vale. Con ese valor la Aduana pone el paquete en una categoría y calcula si paga impuestos o no.\n\nGuarde la factura de su compra. Si el valor no se acepta o no hay factura, la Aduana usa sus propias reglas para valorar.',
        en: 'What you buy online almost always arrives by courier or by post. Couriers are companies registered and authorised by Customs. They clear your parcel in their own name, on your behalf.\n\nThere is a short procedure for these shipments. The sender writes on the waybill what is inside and what it is worth. With that value Customs puts the parcel in a category and works out whether it pays taxes.\n\nKeep your purchase invoice. If the value is not accepted or there is no invoice, Customs uses its own valuation rules.',
      },
    },
    {
      h: { es: 'Si usted importa para su negocio', en: 'If you import for your business' },
      p: {
        es: 'Una persona que importa necesita su cédula, o su pasaporte si es extranjera. Una empresa necesita su RNC.\n\nToda mercancía se declara a la Aduana. Usted tiene cinco días para hacerlo, y ese plazo se puede alargar. Al importar para quedarse con la mercancía, se pagan los impuestos. Puede hacer el trámite usted mismo o con un agente de aduanas, que tiene licencia para actuar por otros.\n\nAntes de traer algo, puede pedirle a la Aduana una respuesta por escrito: en qué partida va, cuánto vale para la Aduana o de dónde se considera. Esa respuesta obliga a la Aduana con usted.\n\nNo deje la carga olvidada. Si pasan los plazos de la ley sin sacarla, se da por abandonada. Por ejemplo, 30 días desde que llegó sin pedir qué hacer con ella.',
        en: 'An individual who imports needs their cédula, or their passport if foreign. A company needs its RNC.\n\nAll goods are declared to Customs. You have five days to do so, and that period can be extended. Importing goods to keep them means paying the taxes. You can do it yourself or through a customs broker, who is licensed to act for others.\n\nBefore bringing something in, you can ask Customs for a written answer: which tariff line it falls under, its customs value or its origin. That answer binds Customs towards you.\n\nDo not leave cargo forgotten. If the legal deadlines pass without removing it, it counts as abandoned. For example, 30 days from arrival without requesting what to do with it.',
      },
    },
    {
      h: { es: 'Multas, contrabando y cárcel', en: 'Fines, smuggling and prison' },
      p: {
        es: 'Hay errores y hay delitos. Un error en la declaración es una falta y se paga con multa.\n\nEngañar para pagar menos es defraudación. La multa es cinco veces lo que se dejó de pagar, más un interés del 2 % al mes. Si lo evadido pasa de dos millones de pesos, o la mercancía es prohibida, hay además cárcel de tres a seis años.\n\nMeter o sacar mercancía escondida de la Aduana es contrabando. Se castiga con tres a cinco años de cárcel y una multa de cinco veces el valor de la mercancía.\n\nLa ley premia al que corrige. Si usted arregla el error antes de que la Aduana actúe, la multa baja un 75 %. Después, la rebaja es menor. Y la multa se puede pagar en cuotas por hasta un año.',
        en: 'There are mistakes and there are crimes. A mistake in the declaration is an offence paid with a fine.\n\nCheating to pay less is customs fraud. The fine is five times what went unpaid, plus 2% interest a month. If the amount evaded tops two million pesos, or the goods are forbidden, there is also prison of three to six years.\n\nBringing in or taking out goods hidden from Customs is smuggling. It carries three to five years in prison and a fine of five times the goods\' value.\n\nThe law rewards those who correct themselves. If you fix the mistake before Customs acts, the fine drops by 75%. Later, the discount is smaller. And a fine can be paid in instalments for up to one year.',
      },
    },
    {
      h: { es: 'Si no está de acuerdo', en: 'If you disagree' },
      p: {
        es: 'Las decisiones de la Aduana se pueden recurrir. Se sigue la ley de derechos de las personas frente a la Administración (Ley 107-13). Después, el caso puede ir al Tribunal Superior Administrativo.\n\nLas empresas que cumplen bien pueden pedir el sello de Operador Económico Autorizado. Dura tres años y trae ventajas, como pagar los impuestos unos días después.',
        en: 'Customs decisions can be appealed. The law on people\'s rights before the Administration (Law 107-13) applies. After that, the case can go to the Higher Administrative Court.\n\nCompanies with a good record can apply to be an Authorised Economic Operator. It lasts three years and brings benefits, such as paying taxes a few days later.',
      },
    },
  ],
  story: {
    es: 'Doña Mercedes vive en el Bronx y vino a pasar la Navidad en Moca. Traía dos maletas: su ropa y los regalos de los nietos. En el avión llenó un solo formulario para ella y su esposo. Llevaba un año sin venir y era 15 de diciembre, así que los regalos entraban sin impuestos, dentro del tope de ese año. Su compadre le había pedido que le trajera doce celulares para venderlos en su negocio. Ella le dijo que no: eso ya no es regalo ni equipaje, es mercancía, y tiene que declararse y pagar. En la Aduana le revisaron una maleta, todo cuadró, y salió a tiempo para el sancocho.',
    en: 'Doña Mercedes lives in the Bronx and came to spend Christmas in Moca. She brought two suitcases: her clothes and her grandchildren\'s gifts. On the plane she filled in one form for herself and her husband. She had not visited for a year and it was 15 December, so the gifts came in tax-free, within that year\'s cap. Her friend had asked her to bring twelve phones to sell in his shop. She said no: that is no longer a gift or luggage, it is merchandise, and it must be declared and taxed. Customs checked one suitcase, everything matched, and she made it out in time for the sancocho.',
  },
  history: [
    { year: '1953', es: 'La Ley 3489 pone las reglas de las aduanas. Con los años se quedó vieja para el comercio de hoy y los tratados que firmó el país.', en: 'Law 3489 sets the customs rules. Over the years it fell behind modern trade and the treaties the country signed.' },
    { year: '2006', es: 'La Ley 226-06 da a la Dirección General de Aduanas su propio presupuesto y patrimonio.', en: 'Law 226-06 gives the Dirección General de Aduanas its own budget and assets.' },
    { year: '2021', es: 'El Senado aprueba la nueva ley de aduanas el 16 de junio y la envía a la Cámara de Diputados.', en: 'The Senate approves the new customs law on 16 June and sends it to the Chamber of Deputies.' },
    { year: '2021', es: 'Se promulga la Ley 168-21, el 9 de agosto. Deroga la Ley 3489 de 1953 y varios artículos de la Ley 226-06.', en: 'Law 168-21 is enacted on 9 August. It repeals Law 3489 of 1953 and several articles of Law 226-06.' },
  ],
  quiz: [
    { q: { es: 'La ropa y las cosas personales de su maleta pagan impuestos al llegar.', en: 'The clothes and personal things in your suitcase pay taxes on arrival.' }, true: false, a: { es: 'Falso. El equipaje personal entra sin pagar impuestos. Lo que trae para vender sí paga.', en: 'False. Personal luggage comes in tax-free. What you bring to sell does pay.' } },
    { q: { es: 'Si viaja con 12,000 dólares en efectivo, tiene que declararlos.', en: 'If you travel with 12,000 dollars in cash, you must declare them.' }, true: true, a: { es: 'Cierto. Más de 10,000 dólares se declaran. No hacerlo es contrabando.', en: 'True. More than 10,000 dollars must be declared. Not doing so is smuggling.' } },
    { q: { es: 'Si corrige un error antes de que la Aduana lo descubra, la multa baja.', en: 'If you fix a mistake before Customs finds it, the fine goes down.' }, true: true, a: { es: 'Cierto. Si lo arregla por su cuenta antes de que la Aduana actúe, la multa baja un 75 %.', en: 'True. If you fix it on your own before Customs acts, the fine drops by 75%.' } },
  ],
  joke: {
    es: 'El salami, el queso de hoja y las habichuelas con dulce de la tía no pagan impuestos de sentimiento. Pero si la maleta trae doce celulares iguales, el aduanero no va a creer que todos son para usted.',
    en: 'Auntie\'s salami, cheese and sweet beans pay no tax on love. But if the suitcase holds twelve identical phones, the customs officer will not believe they are all for you.',
  },
  articles: [
    { n: '34', es: 'La persona que importa necesita su cédula (o pasaporte si es extranjera); la empresa, su RNC; los operadores, su licencia.', en: 'An individual importer needs their cédula (or passport if foreign); a company, its RNC; operators, their licence.' },
    { n: '63', es: 'Los couriers son empresas registradas y autorizadas por la Aduana que despachan a su nombre, por cuenta de otros, los envíos rápidos.', en: 'Couriers are companies registered and authorised by Customs that clear express shipments in their own name on behalf of others.' },
    { n: '321', es: 'Todo viajero que llega llena la declaración de Aduanas; una familia puede hacer una sola.', en: 'Every arriving traveller fills in the Customs declaration; a family may make just one.' },
    { n: '323', es: 'El equipaje del viajero entra sin pagar derechos ni impuestos.', en: 'Travellers\' luggage comes in free of duties and taxes.' },
    { n: '324', es: 'Del 1 de diciembre al 7 de enero, el dominicano con seis meses seguidos fuera puede traer regalos sin impuestos, hasta el monto que fija la Aduana cada año.', en: 'From 1 December to 7 January, a Dominican away for six months in a row may bring tax-free gifts, up to the amount Customs sets each year.' },
    { n: '338', es: 'Es contrabando entrar o salir con más de 10,000 dólares en efectivo o títulos al portador sin declararlos, o declarando una cifra falsa.', en: 'Entering or leaving with more than 10,000 dollars in cash or bearer instruments without declaring them, or declaring a false amount, is smuggling.' },
    { n: '366', es: 'La multa baja un 75 % si el error se corrige antes de que la Aduana actúe; 50 % o 30 % si se corrige después.', en: 'The fine drops 75% if the mistake is fixed before Customs acts; 50% or 30% if fixed later.' },
  ],
  faq: [
    {
      q: { es: '¿Tengo que pagar impuestos por lo que traigo en la maleta?', en: 'Do I pay tax on what I bring in my suitcase?' },
      a: { es: 'Su equipaje personal (ropa, zapatos, sus cosas de uso en el viaje, nuevas o usadas) entra sin impuestos. Lo que trae para vender no es equipaje, y los enseres de la casa tampoco: eso se declara y puede pagar.', en: 'Your personal luggage (clothes, shoes, things for your own use on the trip, new or used) comes in tax-free. What you bring to sell is not luggage, and neither are household goods: those are declared and may pay.' },
    },
    {
      q: { es: '¿Cuánto dinero puedo traer sin declarar?', en: 'How much money can I bring without declaring it?' },
      a: { es: 'Hasta 10,000 dólares, o lo mismo en otra moneda. Si lleva más, en efectivo o en títulos al portador, debe declararlo en el formulario. Si no lo declara o da una cifra falsa, la ley lo trata como contrabando.', en: 'Up to 10,000 dollars, or the same in another currency. If you carry more, in cash or bearer instruments, you must declare it on the form. If you do not, or give a false figure, the law treats it as smuggling.' },
    },
    {
      q: { es: '¿Los regalos de Navidad pagan impuestos?', en: 'Do Christmas gifts pay taxes?' },
      a: { es: 'Del 1 de diciembre al 7 de enero, el dominicano que lleva por lo menos seis meses seguidos fuera del país puede traer regalos libres de impuestos, hasta el monto que la Aduana fija cada año. No incluye vehículos, armas, combustibles ni materias primas.', en: 'From 1 December to 7 January, a Dominican who has been abroad for at least six months in a row may bring tax-free gifts, up to the amount Customs sets each year. Vehicles, weapons, fuel and raw materials are excluded.' },
    },
    {
      q: { es: 'Mi paquete está retenido en la Aduana. ¿Qué hago?', en: 'My parcel is held at Customs. What do I do?' },
      a: { es: 'Pida al courier o a la Aduana el motivo por escrito y reúna la factura de compra. No deje pasar el tiempo: la ley da plazos, y la mercancía que nadie reclama se da por abandonada. Si no está de acuerdo con la decisión, se puede recurrir. Un abogado de Juris puede ayudarle con el trámite.', en: 'Ask the courier or Customs for the reason in writing and gather your purchase invoice. Do not let time pass: the law sets deadlines, and goods nobody claims count as abandoned. If you disagree with the decision, it can be appealed. A Juris lawyer can help you with the process.' },
    },
    {
      q: { es: '¿Necesito un agente de aduanas para importar?', en: 'Do I need a customs broker to import?' },
      a: { es: 'La ley permite que usted haga el trámite o que lo haga un agente de aduanas con licencia, que actúa por otros. Para importar, la persona necesita su cédula (o pasaporte si es extranjera) y la empresa su RNC.', en: 'The law lets you do the paperwork yourself or through a licensed customs broker who acts for others. To import, an individual needs their cédula (or passport if foreign) and a company its RNC.' },
    },
  ],
  services: ['aduanas', 'compras-internet', 'mercancia-retenida', 'importacion-vehiculo', 'logistica-courier', 'retorno', 'oea', 'delito-tributario', 'medidas-frontera', 'empresa-transporte'],
  related: ['ley-8-90-zonas-francas', 'ley-4990-sanidad-vegetal', 'ley-11-92-codigo-tributario', 'ley-126-02-comercio-electronico', 'ley-155-17-lavado-de-activos', 'ley-107-13-derechos-ante-la-administracion', 'ley-13-07-tribunal-contencioso'],
  sources: [
    { name: 'Senado de la República (Memoria Histórica): Ley de Aduanas de la República Dominicana, texto aprobado y firmado por el Senado (16-06-2021), con la nota de promulgación del 09-08-2021 como Ley 168-21', url: 'https://memoriahistorica.senadord.gob.do/items/9d24ea2d-a8ce-4f9a-b2e6-7ae1233742a9' },
    { name: 'Senado de la República: copia escaneada del texto aprobado (PDF)', url: 'https://memoriahistorica.senadord.gob.do/server/api/core/bitstreams/81fa80e5-c1bf-4479-82a6-fba3066ed93f/content' },
    { name: 'Senado de la República, Departamento de Elaboración de Actas: acta que cita la Ley 168-21 del 9 de agosto de 2021 y lo que deroga', url: 'https://memoriahistorica.senadord.gob.do/server/api/core/bitstreams/3d673872-968c-4ede-b276-234c2db9cf6f/content' },
  ],
  checked: '2026-12-20',
  fulltext: {
    name: 'Senado de la República (Memoria Histórica)',
    url: 'https://memoriahistorica.senadord.gob.do/server/api/core/bitstreams/81fa80e5-c1bf-4479-82a6-fba3066ed93f/content',
    fetched: '2026-12-20',
    edition: {
      es: 'Texto aprobado por el Senado el 16 de junio de 2021 y enviado a la Cámara de Diputados; promulgado como Ley 168-21',
      en: 'Text approved by the Senate on 16 June 2021 and sent to the Chamber of Deputies; enacted as Law 168-21',
    },
    ocr: true,
    page: 2,
  },
};
