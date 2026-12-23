// Ley núm. 44-18 que establece pagos por Servicios Ambientales. Read in the Gaceta Oficial núm. 10919 of 3 September
// 2018 (Biblioteca del Congreso, 2018 volume). Most details (requirements, amounts, how to apply) are left to a general
// regulation; we found no published decree adopting it, so the page says what the law itself sets and points to the
// Ministry. The 2023 national strategy and the Yaque del Norte pilot come from Presidencia's note of 27 September 2023.
module.exports = {
  id: 'ley-44-18-pago-por-servicios-ambientales',
  number: '44-18',
  kind: 'ley',
  short: { es: 'Ley de Pago por Servicios Ambientales', en: 'Payment for Environmental Services Law', de: 'Gesetz über Zahlungen für Umweltleistungen' },
  official: 'Ley núm. 44-18 que establece pagos por Servicios Ambientales',
  date: '2018-08-31',
  gaceta: 'G. O. núm. 10919',
  status: { code: 'vigente', note: null },
  topic: 'ambiente',
  summary: {
    es: 'La Ley 44-18 de pago por servicios ambientales explicada fácil: quién puede cobrar por cuidar el bosque y el agua de su tierra, y quién paga.',
    en: 'Law 44-18 on payment for environmental services made simple: who can be paid for caring for the forest and water on their land, and who pays.',
    de: 'Die Ley 44-18 über Zahlungen für Umweltleistungen einfach erklärt: wer für den Schutz von Wald und Wasser auf seinem Land bezahlt werden kann und wer zahlt.',
  },
  intro: {
    es: 'El bosque de una loma da agua al río, al acueducto, al riego y a la presa de luz. Esta ley dice que quien cuida esa naturaleza en su terreno puede recibir un pago o una ayuda, y que quien se beneficia de ella con un negocio debe pagar por eso. El Ministerio de Medio Ambiente es el que maneja el sistema.',
    en: 'A forest on a hill gives water to the river, the water supply, irrigation and the power dam. This law says that whoever cares for that nature on their land can receive a payment or support, and that whoever profits from it through a business must pay for it. The Ministry of Environment runs the system.',
  },
  rights: [
    { es: 'Si usted es dueño o usufructuario de un terreno donde hay bosque o fuentes de agua, puede pedir entrar al sistema de pago por servicios ambientales.', en: 'If you own or hold the use of land with forest or water sources, you can ask to join the payment for environmental services system.', de: 'Wenn Sie Eigentümer oder Nutzungsberechtigter eines Grundstücks mit Wald oder Wasserquellen sind, können Sie die Aufnahme in das System der Zahlungen für Umweltleistungen beantragen.' },
    { es: 'Si lo aceptan y cumple su contrato, el pago se hace por lo menos una vez al año.', en: 'If you are accepted and keep to your contract, payment is made at least once a year.' },
    { es: 'Su comunidad puede recibir una compensación: asesoría técnica o legal, equipos u obras que mejoren la vida del lugar.', en: 'Your community can receive compensation: technical or legal advice, equipment or works that improve local life.' },
    { es: 'El Ministerio de Medio Ambiente da un Certificado de Conservación que permite hacer el pago.', en: 'The Ministry of Environment issues a Conservation Certificate that allows the payment to be made.' },
    { es: 'Puede ver cómo se usa el dinero: cada año se audita el sistema y el resultado se publica en la web del Fondo MARENA.', en: 'You can see how the money is used: each year the system is audited and the result is published on the Fondo MARENA website.' },
  ],
  duties: [
    { es: 'Si su empresa o institución usa o gana dinero con el agua, el bosque u otro servicio de la naturaleza que la ley reconoce, debe pagar la tasa que se fije.', en: 'If your company or institution uses or makes money from the water, the forest or another nature service the law recognises, it must pay the fee that is set.' },
    { es: 'Si recibe pagos, debe cumplir lo que firmó para cuidar su terreno; si no cumple, los pagos pueden parar.', en: 'If you receive payments, you must keep to what you signed to care for your land; if you don\'t, the payments can stop.' },
    { es: 'Quien no paga las tasas o viola esta ley recibe sanciones administrativas y puede tener que responder por los daños.', en: 'Anyone who does not pay the fees or breaks this law faces administrative sanctions and may have to answer for the harm.' },
  ],
  parts: [
    {
      h: { es: '¿Qué es un servicio ambiental?', en: 'What is an environmental service?' },
      p: {
        es: 'Es un beneficio que la naturaleza nos da gratis. Por ejemplo: el agua que baja de la loma, la tierra que se mantiene fértil, las abejas que polinizan, el bosque que frena una tormenta o que limpia el aire.\n\nLa ley nombra cinco servicios principales: cuidar las fuentes de agua y el caudal de los ríos, conservar los bosques y los lugares donde viven los animales, conservar los suelos, atrapar el carbono que calienta el planeta y la belleza del paisaje.\n\nEl reglamento de la ley puede añadir otros.',
        en: 'It is a benefit nature gives us for free. For example: the water that comes down the hill, soil that stays fertile, bees that pollinate, a forest that slows a storm or cleans the air.\n\nThe law names five main services: protecting water sources and river flows, conserving forests and the places where animals live, conserving soils, capturing the carbon that warms the planet, and the beauty of the landscape.\n\nThe law\'s regulation may add others.',
      },
    },
    {
      h: { es: '¿Quién puede cobrar?', en: 'Who can be paid?' },
      p: {
        es: 'La ley llama proveedores a los que cuidan esos servicios. Son los dueños y los usufructuarios legales o legítimos de los terrenos donde se producen. Usufructuario es quien tiene derecho a usar y sacar provecho de una tierra que es de otro.\n\nPueden ser personas o instituciones, privadas o del Estado.\n\nEllos tienen derecho a pedir entrar al sistema de pago y compensación. Los requisitos y los pasos los fija el reglamento de la ley.\n\nCada año el Ministerio de Medio Ambiente dice qué servicios se van a pagar y cuánto dinero hay, por provincia o por cuenca. Una cuenca es toda la zona cuyas aguas bajan a un mismo río.',
        en: 'The law calls those who care for these services providers. They are the owners and the legal or legitimate usufructuaries of the land where the services are produced. A usufructuary is someone with the right to use and benefit from land that belongs to someone else.\n\nThey can be people or institutions, private or public.\n\nThey have the right to ask to join the payment and compensation system. The requirements and steps are set by the law\'s regulation.\n\nEach year the Ministry of Environment says which services will be paid and how much money there is, by province or by river basin. A basin is the whole area whose waters drain to the same river.',
      },
    },
    {
      h: { es: 'Pago o compensación: ¿cuál es la diferencia?', en: 'Payment or compensation: what is the difference?' },
      p: {
        es: 'El pago es dinero para una persona, a cambio de que use su tierra de una forma que mantenga el servicio. Por ejemplo, dejar el bosque en pie junto a un nacimiento de agua.\n\nLa compensación es para un grupo o una comunidad. Puede ser asesoría técnica o legal, equipos, o una obra pública que beneficie a todos, como mejorar un camino o una escuela.\n\nEn la compensación, por lo menos el 80% del dinero va directo a conservar, a sembrar bosque o a obras que mejoren la vida del lugar. También puede ayudar a fortalecer los derechos de propiedad de la gente.\n\nEl Ministerio decide qué esquema se usa en cada zona.',
        en: 'Payment is money for a person, in exchange for using their land in a way that keeps the service going. For example, leaving the forest standing next to a spring.\n\nCompensation is for a group or community. It can be technical or legal advice, equipment, or a public work that benefits everyone, such as improving a road or a school.\n\nWith compensation, at least 80% of the money goes directly to conservation, planting forest or works that improve local life. It can also help strengthen people\'s property rights.\n\nThe Ministry decides which scheme is used in each area.',
      },
    },
    {
      h: { es: '¿Y quién pone el dinero?', en: 'And who puts up the money?' },
      p: {
        es: 'La idea es sencilla: quien se beneficia, paga. Toda empresa o institución, pública o privada, que use o gane dinero con estos servicios debe pagar una tasa.\n\nEl dinero entra a una cuenta especial del Fondo MARENA, el fondo del medio ambiente que creó la Ley 64-00. Se nutre, entre otras cosas, de una parte de lo que produce la electricidad de combustibles y de las hidroeléctricas, de las tasas por el uso del agua, de las tasas a la minería y de donaciones.\n\nEl 85% de esa cuenta es para pagar y compensar a los proveedores. El resto puede cubrir gastos, estudios, auditorías y educación ambiental.',
        en: 'The idea is simple: whoever benefits, pays. Every company or institution, public or private, that uses or makes money from these services must pay a fee.\n\nThe money goes into a special account of Fondo MARENA, the environment fund created by Law 64-00. It is fed, among other things, by part of what fossil-fuel and hydroelectric power produce, fees for water use, fees on mining and donations.\n\n85% of that account is for paying and compensating providers. The rest may cover costs, studies, audits and environmental education.',
      },
    },
    {
      h: { es: '¿Cada cuánto pagan y qué le piden a usted?', en: 'How often do they pay and what do they ask of you?' },
      p: {
        es: 'La ley dice que el pago se hace por lo menos una vez al año. El reglamento dice cómo se calcula.\n\nPero el pago no es para siempre ni automático. Sigue llegando solo si usted cumple lo que firmó en su contrato, por ejemplo no tumbar el bosque o cuidar la orilla del río. El Consejo Consultivo puede inspeccionar para comprobarlo.\n\nPara hacer el pago, el Ministerio de Medio Ambiente da un Certificado de Conservación.\n\nAntes de firmar, lea bien qué se compromete a hacer y por cuánto tiempo. Si tiene dudas sobre el contrato o sobre los papeles de su tierra, un abogado de Juris puede revisarlos.',
        en: 'The law says payment is made at least once a year. The regulation says how it is calculated.\n\nBut the payment is neither forever nor automatic. It keeps coming only if you keep to what you signed in your contract, for example not cutting down the forest or caring for the riverbank. The Advisory Council may inspect to check.\n\nTo make the payment, the Ministry of Environment issues a Conservation Certificate.\n\nBefore signing, read carefully what you commit to and for how long. If you have doubts about the contract or the papers for your land, a Juris lawyer can review them.',
      },
    },
    {
      h: { es: '¿Quién manda en este sistema?', en: 'Who runs this system?' },
      p: {
        es: 'El Ministerio de Medio Ambiente es el que manda. Define qué servicios se pagan, propone las tarifas, da los certificados y pone las sanciones.\n\nLo aconseja un Consejo Consultivo. Ahí se sientan, junto a otras instituciones del Estado, representantes de los cacaocultores, de los cafetaleros, de las juntas de regantes, de la Cámara Forestal, de la empresa privada y dos de las organizaciones comunitarias.\n\nEn cada cuenca habrá además un Comité de Acompañamiento.\n\nEn 2023 el Ministerio anunció que preparaba una estrategia nacional de pago por servicios ambientales para 2024 a 2034. Tomaría en cuenta un proyecto piloto que ya pagaba por cuidar el agua en la cuenca del río Yaque del Norte.',
        en: 'The Ministry of Environment is in charge. It defines which services are paid, proposes the fees, issues the certificates and imposes sanctions.\n\nAn Advisory Council advises it. Alongside other State institutions, it includes representatives of cacao growers, coffee growers, irrigation boards, the Forestry Chamber, private business and two from community organisations.\n\nEach river basin will also have a Support Committee.\n\nIn 2023 the Ministry announced it was preparing a national strategy for payment for environmental services for 2024 to 2034. It would draw on a pilot project that already paid for caring for water in the Yaque del Norte river basin.',
      },
    },
  ],
  story: {
    es: 'Don Anselmo tiene una finca en Manabao, en la Cordillera Central, con café y un pedazo de bosque de pino arriba, donde nace un arroyito que baja al Yaque. Los vecinos le decían que tumbara ese monte para sembrar más, pero él siempre dijo que de ahí sale el agua de todos. Un día su sobrina le leyó la Ley 44-18 en el celular: los dueños de terrenos donde se cuida el agua y el bosque pueden pedir entrar al sistema de pago por servicios ambientales. Don Anselmo buscó el título de su finca y fue a preguntar a la oficina de Medio Ambiente. Le explicaron que, si lo aceptan, tendrá que firmar un contrato y cumplirlo para que los pagos sigan. El pino sigue en su sitio, y el arroyito también.',
    en: 'Don Anselmo has a farm in Manabao, in the Cordillera Central, with coffee and a patch of pine forest above, where a little stream rises and runs down to the Yaque. The neighbours told him to clear that woodland to plant more, but he always said that is where everyone\'s water comes from. One day his niece read him Law 44-18 on her phone: owners of land where water and forest are cared for can ask to join the payment for environmental services system. Don Anselmo found his farm\'s title and went to ask at the Environment office. They explained that, if he is accepted, he will have to sign a contract and keep to it for the payments to continue. The pines are still standing, and so is the stream.',
  },
  history: [
    { year: '2000', es: 'La Ley 64-00 de Medio Ambiente crea el Fondo MARENA y dice que el pago de tasas por servicios ambientales forma parte de él.', en: 'Environment Law 64-00 creates Fondo MARENA and says fees for environmental services form part of it.' },
    { year: '2012', es: 'La Ley 1-12 de la Estrategia Nacional de Desarrollo manda crear las normas para pagar por los servicios ambientales de los ecosistemas.', en: 'Law 1-12 on the National Development Strategy orders rules to be made for paying for ecosystem services.' },
    { year: '2018', es: 'El Senado aprueba la ley el 2 de mayo y los diputados el 25 de julio. Se promulga el 31 de agosto y sale en la Gaceta Oficial 10919 del 3 de septiembre.', en: 'The Senate passes the law on 2 May and the Chamber of Deputies on 25 July. It is promulgated on 31 August and published in Official Gazette 10919 of 3 September.' },
    { year: '2023', es: 'El Ministerio de Medio Ambiente anuncia una estrategia nacional de pago por servicios ambientales para 2024 a 2034, con lo aprendido en el piloto de la cuenca del Yaque del Norte.', en: 'The Ministry of Environment announces a national payment for environmental services strategy for 2024 to 2034, drawing on the Yaque del Norte basin pilot.' },
  ],
  quiz: [
    { q: { es: 'La ley le paga a cualquier persona que siembre una mata en su patio.', en: 'The law pays anyone who plants a tree in their yard.' }, true: false, a: { es: 'Falso. Pueden pedir entrar los dueños o usufructuarios de terrenos donde se producen los servicios que la ley reconoce, según los requisitos del reglamento.', en: 'False. Owners or usufructuaries of land where the services the law recognises are produced may ask to join, under the regulation\'s requirements.' } },
    { q: { es: 'Quien recibe el pago lo cobra por lo menos una vez al año, si cumple su contrato.', en: 'Whoever is paid receives it at least once a year, if they keep to their contract.' }, true: true, a: { es: 'Cierto. La ley fija el pago al menos una vez al año y lo ata al cumplimiento del contrato.', en: 'True. The law sets payment at least once a year and ties it to keeping the contract.' } },
    { q: { es: 'Las empresas que ganan dinero con el agua de los ríos no tienen que pagar nada por esta ley.', en: 'Companies that make money from river water pay nothing under this law.' }, true: false, a: { es: 'Falso. Toda empresa o institución que use o se beneficie de estos servicios debe pagar una tasa.', en: 'False. Every company or institution that uses or benefits from these services must pay a fee.' } },
  ],
  joke: {
    es: 'En el campo siempre se ha dicho que el agua no se le niega a nadie. La Ley 44-18 le añade un pedacito: y al que cuida el agua, se le paga.',
    en: 'In the countryside people have always said water is never refused to anyone. Law 44-18 adds a little bit: and whoever looks after the water gets paid.',
  },
  articles: [
    { n: '4', es: 'Los cinco servicios principales: el agua y sus fuentes, los ecosistemas y hábitats, los suelos, la captura de carbono y la belleza del paisaje.', en: 'The five main services: water and its sources, ecosystems and habitats, soils, carbon capture and the beauty of the landscape.' },
    { n: '6', es: 'Quien use o se beneficie económicamente de esos servicios debe pagar una tasa, que beneficia a los dueños y usufructuarios de los terrenos donde se generan.', en: 'Whoever uses or profits economically from those services must pay a fee, which benefits the owners and usufructuaries of the land where they are produced.' },
    { n: '7', es: 'Los dueños y usufructuarios de esos terrenos pueden acceder al pago y la compensación; el Ministerio fija cada año los servicios y los montos por provincia o cuenca.', en: 'The owners and usufructuaries of that land may access payment and compensation; the Ministry sets each year the services and amounts by province or basin.' },
    { n: '14', es: 'El pago se hace por lo menos una vez al año y su continuidad depende de que el proveedor cumpla el contrato.', en: 'Payment is made at least once a year and continues only if the provider keeps to the contract.' },
    { n: '18', es: 'El 85% de la cuenta va al pago y la compensación de los proveedores; el 15% puede cubrir costos, auditorías, estudios y educación.', en: '85% of the account goes to paying and compensating providers; 15% may cover costs, audits, studies and education.' },
    { n: '20', es: 'Crea el Certificado de Conservación de Servicios Ambientales, que expide el Ministerio de Medio Ambiente para hacer el pago.', en: 'Creates the Environmental Services Conservation Certificate, issued by the Ministry of Environment to make the payment.' },
    { n: '24', es: 'Quien no pague las tasas o incumpla la ley es sancionado por la vía administrativa según el artículo 167 de la Ley 64-00.', en: 'Anyone who fails to pay the fees or breaches the law is sanctioned administratively under article 167 of Law 64-00.' },
  ],
  faq: [
    {
      q: { es: '¿Me pueden pagar por cuidar el bosque de mi finca?', en: 'Can I be paid for caring for the forest on my farm?' },
      a: { es: 'Puede ser. La Ley 44-18 dice que los dueños y usufructuarios de terrenos donde se producen servicios ambientales, como agua o bosque, pueden pedir entrar al sistema de pago. Cada año el Ministerio de Medio Ambiente fija qué servicios se pagan y cuánto, por provincia o cuenca, y el reglamento pone los requisitos. Pregunte en la oficina de Medio Ambiente de su provincia.', en: 'Possibly. Law 44-18 says owners and usufructuaries of land where environmental services such as water or forest are produced can ask to join the payment system. Each year the Ministry of Environment sets which services are paid and how much, by province or basin, and the regulation sets the requirements. Ask at the Environment office in your province.' },
    },
    {
      q: { es: '¿Qué es el pago por servicios ambientales?', en: 'What is payment for environmental services?' },
      a: { es: 'Es un dinero que se da a una persona a cambio de usar su tierra de forma que se mantenga un beneficio de la naturaleza, como el agua de un río o un bosque en pie. Cuando el beneficio es para una comunidad entera se llama compensación, y puede ser asesoría, equipos u obras.', en: 'It is money given to a person in exchange for using their land in a way that keeps a benefit of nature, such as a river\'s water or a standing forest. When the benefit goes to a whole community it is called compensation, and it can be advice, equipment or works.' },
    },
    {
      q: { es: '¿Quién paga por los servicios ambientales?', en: 'Who pays for environmental services?' },
      a: { es: 'Las empresas e instituciones que usan o ganan dinero con esos servicios pagan una tasa. El dinero va a una cuenta del Fondo MARENA, que también recibe parte de lo que producen las plantas eléctricas, tasas por el uso del agua y la minería, y donaciones.', en: 'Companies and institutions that use or make money from those services pay a fee. The money goes to a Fondo MARENA account, which also receives part of what power plants produce, fees for water use and mining, and donations.' },
    },
    {
      q: { es: '¿Necesito tener título de la tierra para cobrar?', en: 'Do I need a land title to be paid?' },
      a: { es: 'La ley habla de propietarios y de usufructuarios legales o legítimos, así que tener en orden los papeles de su derecho sobre la tierra ayuda. Los requisitos exactos los pone el reglamento. Si su terreno no tiene título o está sin deslindar, un abogado de Juris puede orientarle.', en: 'The law speaks of owners and of legal or legitimate usufructuaries, so having the papers for your right to the land in order helps. The exact requirements are set by the regulation. If your land has no title or has not been surveyed, a Juris lawyer can guide you.' },
    },
  ],
  services: ['ambiental', 'deslinde', 'titulacion-estado'],
  related: ['ley-64-00-medio-ambiente', 'ley-57-18-forestal', 'ley-202-04-areas-protegidas', 'ley-5852-dominio-de-aguas'],
  sources: [
    { name: 'Biblioteca del Congreso Nacional: Gaceta Oficial de 2018, núm. 10919 del 3 de septiembre de 2018, Ley 44-18 que establece pagos por Servicios Ambientales (PDF del año)', url: 'https://bibliotecadelcongreso.gob.do/gaceta/Gaceta_oficial_2018.pdf' },
    { name: 'Presidencia de la República: «República Dominicana implementará una estrategia nacional de pagos por servicios ambientales» (27 de septiembre de 2023)', url: 'https://presidencia.gob.do/noticias/republica-dominicana-implementara-una-estrategia-nacional-de-pagos-por-servicios' },
  ],
  checked: '2026-12-23',
  fulltext: { name: 'Biblioteca del Congreso Nacional (Gaceta Oficial núm. 10919, 3 de septiembre de 2018)', url: 'https://bibliotecadelcongreso.gob.do/gaceta/Gaceta_oficial_2018.pdf', fetched: '2026-12-23', edition: { es: 'texto publicado en la Gaceta Oficial (páginas 28–43 del número 10919)', en: 'text published in the Official Gazette (pages 28–43 of issue 10919)' }, ocr: false, page: 1736 },
};
