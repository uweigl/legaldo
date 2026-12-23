// Ley núm. 112-00 que establece un impuesto al consumo de combustibles fósiles y derivados del petróleo. Text read in
// the DGII's copy (it ends with the chambers' signatures; the date of 29 November 2000 is the one Ley 253-12 gives).
// Ley 253-12 (art. 17) rewrote article 1 with new amounts per gallon and left out the renewable-energy fund paragraph;
// its art. 18 keeps the 16% ad valorem selectivo of Ley 557-05 / 495-06 on top, art. 19 the refunds to power plants,
// art. 20 an extra RD$2 a gallon on gasoline and gasoil. The weekly price notice: art. 8 and a 2025 Presidencia note.
// No current amounts on the page: they are indexed and set by the State.
module.exports = {
  id: 'ley-112-00-impuesto-a-los-combustibles',
  number: '112-00',
  kind: 'ley',
  short: { es: 'Ley de impuesto a los combustibles', en: 'Fuel Tax Law', de: 'Gesetz über die Kraftstoffsteuer' },
  official: 'Ley núm. 112-00 que establece un impuesto al consumo de combustibles fósiles y derivados del petróleo',
  date: '2000-11-29',
  gaceta: null,
  status: {
    code: 'modificada',
    note: { es: 'Vigente con cambios. La Ley 253-12, de noviembre de 2012, reescribió el artículo 1 con nuevos montos por galón, sumó 2 pesos por galón a la gasolina y al gasoil, y mantuvo encima el impuesto selectivo del 16 %. La Ley 30-26, de junio de 2026, creó una contribución aparte sobre el gas GLP importado y pasó a Aduanas el cobro de los 2 pesos.', en: 'In force with changes. Law 253-12, of November 2012, rewrote article 1 with new amounts per gallon, added 2 pesos per gallon on gasoline and gasoil, and kept the 16% selective tax on top. Law 30-26, of June 2026, created a separate contribution on imported LPG and moved the collection of the 2 pesos to Customs.', de: 'Mit Änderungen in Kraft. Die Ley 253-12 vom November 2012 schrieb Artikel 1 mit neuen Beträgen je Gallone neu, erhob zusätzlich 2 Pesos je Gallone auf Benzin und Diesel und behielt die Sondersteuer von 16 % bei. Die Ley 30-26 vom Juni 2026 schuf eine eigene Abgabe auf importiertes Flüssiggas (GLP) und übertrug den Einzug der 2 Pesos dem Zoll.' },
  },
  topic: 'dinero',
  summary: {
    es: 'La Ley 112-00 de impuesto a los combustibles explicada fácil: cuánto impuesto va en cada galón que usted echa en la bomba y quién fija el precio cada semana.',
    en: 'Fuel Tax Law 112-00 made simple: how much tax goes into each gallon you pump and who sets the price every week.',
    de: 'Die Ley 112-00 über die Kraftstoffsteuer einfach erklärt: wie viel Steuer in jeder Gallone an der Zapfsäule steckt und wer jede Woche den Preis festlegt.',
  },
  intro: {
    es: 'Cada vez que usted echa gasolina o gasoil, una parte de lo que paga es impuesto. Esta ley del año 2000 creó ese impuesto: un monto fijo en pesos por cada galón. También manda que el Gobierno publique cada semana el precio de los combustibles, con el impuesto separado para que se vea.',
    en: 'Every time you fill up with gasoline or gasoil, part of what you pay is tax. This 2000 law created that tax: a fixed amount in pesos for each gallon. It also requires the Government to publish fuel prices every week, with the tax shown separately.',
  },
  rights: [
    { es: 'Le toca saber cada semana el precio oficial de la gasolina, el gasoil y el gas, con el impuesto separado.', en: 'You are entitled to know each week the official price of gasoline, gasoil and gas, with the tax shown separately.', de: 'Sie haben das Recht, jede Woche den offiziellen Preis für Benzin, Diesel und Gas zu erfahren, mit der Steuer getrennt ausgewiesen.' },
    { es: 'El gas de cocinar (GLP) no paga este impuesto por galón: la tabla de la ley le pone cero.', en: 'Cooking gas (LPG) does not pay this per-gallon tax: the law\'s table sets it at zero.' },
    { es: 'La ley manda al Gobierno dar un subsidio directo a las familias para comprar el gas de la casa.', en: 'The law requires the Government to give families a direct subsidy to buy household gas.' },
    { es: 'El gas para la casa, el comercio y la industria tiene el mismo precio máximo en planta.', en: 'Gas for homes, shops and industry has the same maximum price at the plant.' },
  ],
  duties: [
    { es: 'Si usted trae combustible al país para su propio uso, también le toca pagar este impuesto.', en: 'If you bring fuel into the country for your own use, you must also pay this tax.' },
  ],
  parts: [
    {
      h: { es: '¿Qué impuesto paga uno en la bomba?', en: 'What tax do you pay at the pump?' },
      p: {
        es: 'Esta ley creó un impuesto al consumo de combustibles. No es un porcentaje: es un monto fijo en pesos por cada galón.\n\nUsted no lo paga aparte. Ya viene dentro del precio que marca la bomba.\n\nCada combustible tiene su monto. Cuando salió la ley, en el año 2000, la gasolina premium pagaba 18 pesos por galón y la regular 15. El gas de cocinar pagaba cero.\n\nHoy los montos son otros. La Ley 253-12 los cambió en 2012, y la ley manda ajustarlos con la inflación.',
        en: 'This law created a consumption tax on fuel. It is not a percentage: it is a fixed amount in pesos for each gallon.\n\nYou do not pay it separately. It is already inside the price on the pump.\n\nEach fuel has its own amount. When the law came out, in 2000, premium gasoline paid 18 pesos a gallon and regular 15. Cooking gas paid zero.\n\nToday the amounts are different. Law 253-12 changed them in 2012, and the law says they are adjusted for inflation.',
      },
    },
    {
      h: { es: '¿Hay más impuestos en el galón?', en: 'Are there more taxes in the gallon?' },
      p: {
        es: 'Sí. Encima de este impuesto fijo hay otro de 16 % sobre el precio del combustible. Ese viene de otras leyes, la 557-05 y la 495-06, y la Ley 253-12 lo dejó igual. Se calcula sobre el precio al que el combustible llega al país.\n\nLa Ley 253-12 sumó además 2 pesos por galón a la gasolina y al gasoil, regular y premium. Ese dinero es para las carreteras y para renovar las guaguas y camiones del transporte público y de carga.\n\nY la ley ajusta el impuesto fijo cada tres meses con el índice de precios del Banco Central.',
        en: 'Yes. On top of this fixed tax there is another of 16% on the fuel\'s price. It comes from other laws, 557-05 and 495-06, and Law 253-12 kept it. It is calculated on the price at which the fuel reaches the country.\n\nLaw 253-12 also added 2 pesos a gallon on gasoline and gasoil, regular and premium. That money is for roads and for renewing buses and trucks in public passenger and cargo transport.\n\nAnd the law adjusts the fixed tax every three months using the Central Bank\'s price index.',
      },
    },
    {
      h: { es: '¿Quién pone el precio cada semana?', en: 'Who sets the price each week?' },
      p: {
        es: 'El Ministerio de Industria, Comercio y Mipymes (MICM). La ley le manda sacar cada semana los precios de venta al público.\n\nEsos precios siguen dos cosas: el precio del petróleo afuera y la tasa del dólar del Banco Central.\n\nLa ley pide que el aviso diga de qué está hecho el precio, incluido el impuesto. Así usted puede ver cuánto es combustible y cuánto es impuesto.\n\nA veces el Gobierno pone un subsidio para que un precio no suba. Por ejemplo, para la semana del 27 de diciembre de 2025 subsidió el gas de cocinar y el gasoil regular.',
        en: 'The Ministry of Industry, Commerce and SMEs (MICM). The law requires it to issue retail prices every week.\n\nThose prices follow two things: the price of oil abroad and the Central Bank\'s dollar rate.\n\nThe law asks that the notice show what the price is made of, including the tax. That way you can see how much is fuel and how much is tax.\n\nSometimes the Government adds a subsidy so a price does not rise. For example, for the week of 27 December 2025 it subsidised cooking gas and regular gasoil.',
      },
    },
    {
      h: { es: 'El gas de la casa', en: 'Household gas' },
      p: { es: 'El gas licuado de petróleo, el GLP, es el gas del tanque de la cocina. La ley le pone cero de este impuesto por galón.\n\nEn 2026 cambió algo. La Ley 30-26 creó una contribución de US$174.50 por cada tonelada de GLP. La paga la empresa que lo importa, no usted en la envasadora.\n\nLa Ley 112-00 manda al Gobierno dar un subsidio directo a las familias para comprar el gas, pagado con los ingresos generales del Estado. Y dice que el gas para la casa, el comercio y la industria tiene el mismo precio máximo de venta en la planta.\n\nOjo: la empresa que use para otra cosa un combustible con rebaja o subsidio recibe recargos y multas, según el Código Tributario.', en: 'Liquefied petroleum gas, LPG (GLP), is the gas in the kitchen cylinder. The law sets this per-gallon tax at zero for it.\n\nSomething changed in 2026. Law 30-26 created a contribution of US$174.50 for each metric ton of LPG. The company that imports it pays, not you at the filling plant.\n\nLaw 112-00 orders the Government to give families a direct subsidy to buy the gas, paid from the State’s general revenue. And it says gas for homes, shops and industry has the same maximum price at the plant.\n\nCareful: a company that uses discounted or subsidised fuel for something else gets surcharges and fines under the Tax Code.', de: 'Flüssiggas, GLP, ist das Gas in der Küchenflasche. Das Gesetz setzt diese Steuer je Gallone dafür auf null.\n\n2026 hat sich etwas geändert. Die Ley 30-26 schuf eine Abgabe von US$174.50 je Tonne GLP. Sie zahlt das Unternehmen, das es einführt, nicht Sie an der Abfüllstation.\n\nDie Ley 112-00 verpflichtet die Regierung, Familien beim Gaskauf direkt zu unterstützen, bezahlt aus den allgemeinen Staatseinnahmen. Und sie sagt, dass Gas für Haushalt, Handel und Industrie ab Werk denselben Höchstpreis hat.\n\nAchtung: Ein Unternehmen, das verbilligten oder bezuschussten Kraftstoff für etwas anderes verwendet, zahlt Zuschläge und Geldbußen nach dem Steuergesetzbuch.' },
    },
    {
      h: { es: '¿Quién cobra y quién vigila?', en: 'Who collects and who checks?' },
      p: { es: 'Usted paga en la bomba, pero quien entrega el impuesto al Estado es la empresa que importa, guarda o despacha el combustible. La ley la llama agente de retención: cobra el impuesto y lo pasa al Estado.\n\nLa Dirección General de Aduanas mide los galones que entran al país y los que salen de los depósitos.\n\nEl 16 % se paga a la DGII. Los 2 pesos de la Ley 253-12 los cobra ahora Aduanas cuando el combustible entra al país. Lo cambió la Ley 30-26 en 2026.\n\nLas plantas que producen la luz que venden a la red pueden pedir que les devuelvan estos impuestos.', en: 'You pay at the pump, but the one who hands the tax to the State is the company that imports, stores or dispatches the fuel. The law calls it a withholding agent: it collects the tax and passes it on to the State.\n\nThe Dirección General de Aduanas (customs) measures the gallons that enter the country and those that leave the depots.\n\nThe 16% is paid to the DGII. The 2 pesos from Law 253-12 are now collected by Customs when the fuel enters the country. Law 30-26 changed this in 2026.\n\nPlants producing electricity they sell to the grid can ask for these taxes back.', de: 'Sie zahlen an der Zapfsäule, aber an den Staat führt die Steuer das Unternehmen ab, das den Kraftstoff einführt, lagert oder ausliefert. Das Gesetz nennt es Einbehaltungsstelle: Es zieht die Steuer ein und gibt sie an den Staat weiter.\n\nDer Zoll (Dirección General de Aduanas) misst die Gallonen, die ins Land kommen und die Lager verlassen.\n\nDie 16 % gehen an die DGII. Die 2 Pesos der Ley 253-12 zieht jetzt der Zoll ein, wenn der Kraftstoff ins Land kommt. Das änderte die Ley 30-26 im Jahr 2026.\n\nKraftwerke, die Strom für das Netz erzeugen, können diese Steuern zurückverlangen.' },
    },
    {
      h: { es: 'Un fondo para la energía limpia', en: 'A fund for clean energy' },
      p: {
        es: 'La ley original creó un fondo con una parte de lo que se cobraba por este impuesto. Empezaba en 2002 con el 2 % y subía hasta el 5 %. Era para energía renovable y para ahorrar energía.\n\nLa Ley 57-07 de energía renovable usa ese fondo para préstamos a proyectos pequeños de la comunidad.\n\nEn 2012 la Ley 253-12 reescribió el artículo 1, y el párrafo del fondo ya no aparece en el texto nuevo.',
        en: 'The original law created a fund with part of what this tax collected. It started in 2002 with 2% and rose to 5%. It was for renewable energy and energy saving.\n\nRenewable Energy Law 57-07 uses that fund for loans to small community projects.\n\nIn 2012 Law 253-12 rewrote article 1, and the fund paragraph no longer appears in the new text.',
      },
    },
  ],
  story: {
    es: 'Ramón maneja un motoconcho en Moca y echa gasolina todos los días en la bomba de la entrada del pueblo. Un viernes, en el colmado, oyó en la radio que el Ministerio anunció los precios de la semana. Le preguntó a su vecina, que es contable, por qué la gasolina cuesta tanto. Ella le explicó que dentro de cada galón va un impuesto fijo de la Ley 112-00, más un 16 % y 2 pesos más de la Ley 253-12. Ramón sacó la cuenta en el celular y se quedó pensando. Desde entonces revisa el aviso de cada semana antes del sábado. Y cuando su mujer le pide que traiga el tanque de gas, ya sabe que ese no paga el impuesto por galón.',
    en: 'Ramón rides a motoconcho (motorbike taxi) in Moca and fills up every day at the pump at the town entrance. One Friday, at the corner store, he heard on the radio that the Ministry announced the week\'s prices. He asked his neighbour, an accountant, why gasoline costs so much. She explained that inside each gallon goes a fixed tax from Law 112-00, plus 16% and 2 more pesos from Law 253-12. Ramón did the sums on his phone and stayed thinking. Since then he checks each week\'s notice before Saturday. And when his wife asks him to bring the gas tank, he knows that one does not pay the per-gallon tax.',
  },
  history: [
    { year: '2000', es: 'La Cámara de Diputados aprueba la ley el 1 de noviembre y el Senado el 16. Se promulga el 29 de noviembre. Busca acabar con el "diferencial del petróleo", un cobro que se fijaba por vía administrativa.', en: 'The Chamber of Deputies passes the law on 1 November and the Senate on the 16th. It is promulgated on 29 November. It aims to end the "oil differential", a charge set by administrative means.' },
    { year: '2002', es: 'Empieza el fondo para energía renovable y ahorro de energía, con el 2 % de lo cobrado.', en: 'The fund for renewable energy and energy saving begins, with 2% of what is collected.' },
    { year: '2012', es: 'La Ley 253-12 cambia los montos por galón, suma 2 pesos por galón a gasolina y gasoil y mantiene el 16 % selectivo.', en: 'Law 253-12 changes the amounts per gallon, adds 2 pesos a gallon on gasoline and gasoil and keeps the 16% selective tax.' },
    { year: '2025', es: 'Para la semana del 27 de diciembre, el Gobierno subsidia el gas de cocinar y el gasoil regular para que sus precios no suban.', en: 'For the week of 27 December, the Government subsidises cooking gas and regular gasoil so their prices don’t rise.', de: 'Für die Woche ab dem 27. Dezember bezuschusst die Regierung Kochgas und einfachen Diesel, damit ihre Preise nicht steigen.' },
    { year: '2026', es: 'En marzo el petróleo sube y el Gobierno sube 10 pesos las gasolinas y el gasoil, pero congela el gas de cocinar en RD$137.20 el galón. En junio la Ley 30-26 crea una contribución sobre el GLP importado.', en: 'In March oil prices jump and the Government raises gasoline and gasoil by 10 pesos, but freezes cooking gas at RD$137.20 a gallon. In June Law 30-26 creates a contribution on imported LPG.', de: 'Im März steigt der Ölpreis; die Regierung erhöht Benzin und Diesel um 10 Pesos, friert Kochgas aber bei RD$137.20 je Gallone ein. Im Juni schafft die Ley 30-26 eine Abgabe auf importiertes GLP.' },
  ],
  quiz: [
    { q: { es: 'El impuesto de esta ley es un monto fijo en pesos por cada galón.', en: 'This law\'s tax is a fixed amount in pesos per gallon.' }, true: true, a: { es: 'Cierto. No es un porcentaje: la ley pone un monto en pesos por galón para cada combustible.', en: 'True. It is not a percentage: the law sets an amount in pesos per gallon for each fuel.' } },
    { q: { es: 'El gas de cocinar paga el mismo impuesto por galón que la gasolina.', en: 'Cooking gas pays the same per-gallon tax as gasoline.' }, true: false, a: { es: 'Falso. La tabla de la ley le pone cero al gas licuado de petróleo.', en: 'False. The law\'s table sets zero for liquefied petroleum gas.' } },
    { q: { es: 'El precio de los combustibles lo fija el dueño de cada bomba como quiera.', en: 'Each pump owner sets fuel prices as they please.' }, true: false, a: { es: 'Falso. El Ministerio de Industria, Comercio y Mipymes publica cada semana los precios de venta al público.', en: 'False. The Ministry of Industry, Commerce and SMEs publishes retail prices every week.' } },
  ],
  joke: {
    es: 'Leo dice: "En este país uno no echa gasolina, echa gasolina con impuesto incluido. Lo único gratis en la bomba es el saludo del bombero".',
    en: 'Leo says: "In this country you don\'t just pump gasoline, you pump gasoline with tax included. The only free thing at the station is the attendant\'s greeting."',
  },
  articles: [
    { n: '1', es: 'Crea el impuesto al consumo de combustibles, en pesos por galón; el gas de cocinar en cero, subsidio a las familias y un fondo para energía limpia.', en: 'Creates the fuel consumption tax, in pesos per gallon; cooking gas at zero, a subsidy for families and a clean energy fund.' },
    { n: '2', es: 'El impuesto se ajusta cada tres meses con el índice de precios al consumidor del Banco Central.', en: 'The tax is adjusted every three months with the Central Bank\'s consumer price index.' },
    { n: '3', es: 'Las empresas que despachan combustible son agentes de retención del impuesto.', en: 'Companies that dispatch fuel are withholding agents for the tax.' },
    { n: '4', es: 'Aduanas vigila los galones de combustible que entran al país.', en: 'Customs checks the gallons of fuel entering the country.' },
    { n: '8', es: 'El Ministerio publica cada semana los precios de venta al público, con el impuesto desglosado.', en: 'The Ministry publishes retail prices every week, with the tax broken out.' },
    { n: '9', es: 'Quien tenga instalaciones para ello puede importar combustibles libremente.', en: 'Anyone with facilities for it may import fuel freely.' },
  ],
  faq: [
    {
      q: { es: '¿Cuánto impuesto tiene un galón de gasolina en República Dominicana?', en: 'How much tax is in a gallon of gasoline in the Dominican Republic?' },
      a: { es: 'Tiene un monto fijo por galón de la Ley 112-00, que se ajusta con la inflación, más un 16 % selectivo y 2 pesos de la Ley 253-12. El aviso semanal del Ministerio de Industria, Comercio y Mipymes muestra el desglose.', en: 'It has a fixed amount per gallon under Law 112-00, adjusted for inflation, plus a 16% selective tax and 2 pesos under Law 253-12. The weekly notice of the Ministry of Industry, Commerce and SMEs shows the breakdown.' },
    },
    {
      q: { es: '¿Quién fija el precio de los combustibles cada semana?', en: 'Who sets fuel prices each week?' },
      a: { es: 'El Ministerio de Industria, Comercio y Mipymes (MICM), con resoluciones semanales que siguen el precio internacional del petróleo y la tasa del dólar del Banco Central.', en: 'The Ministry of Industry, Commerce and SMEs (MICM), with weekly resolutions that follow the international oil price and the Central Bank\'s dollar rate.' },
    },
    {
      q: { es: '¿El gas de cocinar paga impuesto?', en: 'Does cooking gas pay tax?' },
      a: { es: 'El impuesto por galón de la Ley 112-00 es cero para el gas licuado de petróleo. Desde 2026 hay aparte una contribución de US$174.50 por tonelada, que paga la empresa que lo importa (Ley 30-26). La Ley 112-00 manda además un subsidio directo a las familias para comprarlo.', en: 'The per-gallon tax of Law 112-00 is zero for liquefied petroleum gas. Since 2026 there is a separate contribution of US$174.50 per metric ton, paid by the company that imports it (Law 30-26). Law 112-00 also orders a direct subsidy for families to buy it.', de: 'Die Steuer je Gallone der Ley 112-00 ist für Flüssiggas null. Seit 2026 gibt es daneben eine Abgabe von US$174.50 je Tonne, die das importierende Unternehmen zahlt (Ley 30-26). Die Ley 112-00 schreibt außerdem eine direkte Unterstützung für Familien beim Kauf vor.' },
    },
    {
      q: { es: '¿Qué es el impuesto selectivo del 16 % a los combustibles?', en: 'What is the 16% selective tax on fuel?' },
      a: { es: 'Es un impuesto de 16 % sobre el precio del combustible, que va encima del de la Ley 112-00. Lo mantiene la Ley 253-12 y se paga a la DGII.', en: 'It is a 16% tax on the fuel\'s price, on top of Law 112-00\'s. Law 253-12 keeps it and it is paid to the DGII.' },
    },
  ],
  services: ['fiscal', 'empresa-transporte', 'telecom-energia', 'contencioso-tributario'],
  related: ['ley-253-12-fortalecimiento-recaudatorio', 'ley-11-92-codigo-tributario', 'ley-57-07-energias-renovables', 'ley-125-01-electricidad', 'ley-30-26-medidas-fiscales'],
  sources: [
    { name: 'DGII: Ley 112-00 que establece un impuesto al consumo de combustibles fósiles y derivados del petróleo (PDF)', url: 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/Otras%20Leyes%20de%20Inter%C3%A9s/112-00.pdf' },
    { name: 'DGII: Ley 253-12 para el fortalecimiento de la capacidad recaudatoria del Estado, artículos 17 a 20 (PDF)', url: 'https://www.dgii.gov.do/legislacion/leyesTributarias/Documents/Codigo%20Tributario%20y%20Leyes%20que%20lo%20modifican%20y%20complementan/253-12.pdf' },
    { name: 'Ministerio de Industria, Comercio y Mipymes: Ley 57-07 sobre Energías Renovables, artículo 13 (fondo de la Ley 112-00) (PDF)', url: 'https://www.micm.gob.do/transparencia/images/pdf/transparencia/base-legal-de-la-institucion/leyes/Ley_57-07_Sobre_Energias_Renovables.pdf' },
    { name: 'Presidencia de la República: el Gobierno mantiene sin variación los precios de combustibles esenciales con un subsidio de RD$69.6 millones (26 de diciembre de 2025)', url: 'https://presidencia.gob.do/noticias/gobierno-asigna-subsidio-de-rd-696-millones-para-mantener-sin-variacion-los-precios-de' },
    { name: 'DGII: Ley 30-26 de medidas pro-crecimiento económico, artículos 49 y 50 (PDF)', url: 'https://dgii.gov.do/transparencia/baseLegal/Documents/Leyes/30-26.pdf' },
    { name: 'Presidencia de la República: medidas ante el alza del petróleo, 20 de marzo de 2026', url: 'https://presidencia.gob.do/noticias/ante-alza-internacional-del-petroleo-gobierno-activa-medidas-para-proteger-los-dominicanos' },
  ],
  checked: '2026-12-23',
  fulltext: { name: 'DGII (Dirección General de Impuestos Internos)', url: 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/Otras%20Leyes%20de%20Inter%C3%A9s/112-00.pdf', fetched: '2026-12-23', edition: { es: 'texto original del año 2000, hasta las firmas de las dos cámaras, sin los cambios de la Ley 253-12', en: 'original 2000 text, up to the signatures of both chambers, without the changes made by Law 253-12' }, ocr: false },
};
