// Ley núm. 125-01, General de Electricidad, modificada por la Ley núm. 186-07. Sources at the end.
module.exports = {
  id: 'ley-125-01-electricidad',
  number: '125-01',
  kind: 'ley',
  short: { es: 'Ley General de Electricidad', en: 'General Electricity Law', de: 'Allgemeines Stromgesetz' },
  official: 'Ley núm. 125-01, General de Electricidad',
  date: '2001-07-26',
  gaceta: 'G. O. núm. 10095',
  status: {
    code: 'modificada',
    note: {
      es: 'Modificada por la Ley núm. 186-07, del 6 de agosto de 2007, que cambió entre otras cosas las reglas del corte de luz, las compensaciones a los usuarios y los delitos de fraude eléctrico.',
      en: 'Amended by Law 186-07 of 6 August 2007, which changed, among other things, the rules on disconnection, compensation to customers and the offences of electricity theft.',
    },
  },
  topic: 'ambiente',
  summary: {
    es: 'La Ley 125-01 de electricidad explicada fácil: sus derechos ante la distribuidora, cortes, factura mal hecha, Protecom y fraude eléctrico.',
    en: 'Law 125-01 on electricity made simple: your rights with the power company, cut-offs, wrong bills, Protecom and electricity theft.',
    de: 'Die Ley 125-01 über Strom einfach erklärt: Ihre Rechte gegenüber dem Stromversorger, Abschaltungen, falsche Rechnungen, Protecom und Stromdiebstahl.',
  },
  intro: {
    es: 'La Ley General de Electricidad organiza cómo se produce, se lleva y se vende la luz en el país. A usted le importa porque dice qué le debe la empresa distribuidora de su zona, cuándo le pueden cortar, cómo reclamar una factura y qué pasa si alguien se roba la corriente.',
    en: 'The General Electricity Law organises how power is generated, carried and sold in the Dominican Republic. It matters to you because it says what the distribution company in your area owes you, when it may cut you off, how to dispute a bill and what happens when someone steals power.',
  },
  rights: [
    { es: 'La empresa de luz tiene que darle servicio si usted lo pide, y compensarle la energía que no le dio por fallas.', en: 'The power company must serve you if you ask, and compensate you for power it failed to deliver.', de: 'Der Stromversorger muss Sie beliefern, wenn Sie es verlangen, und Ihnen den Strom ausgleichen, den er wegen Störungen nicht geliefert hat.' },
    { es: 'Puede poner su propio medidor dentro de su casa para comparar con lo que le facturan.', en: 'You can put your own meter inside your home to compare with what you are billed.' },
    { es: 'Si le cortan por falta de pago y usted estaba al día, la empresa le debe el triple de su pago promedio del último año.', en: 'If they cut you off for non-payment and you were up to date, the company owes you three times your average monthly payment over the last year.' },
    { es: 'Si teniendo medidor le cobran por promedio dos meses seguidos o más, la empresa le debe cuatro veces lo facturado así.', en: 'If you have a meter and they bill you by average two months in a row or more, the company owes you four times what it billed that way.' },
    { es: 'Si la factura viene mal, puede reclamar en la distribuidora y, si no le resuelven, en Protecom.', en: 'If your bill is wrong, you can complain to the distributor and, if not solved, to Protecom.' },
    { es: 'Por un acta de fraude sola no le pueden cortar: hace falta orden de un juez o decisión de la Superintendencia.', en: 'They can’t cut you off on a fraud report alone: it takes a court order or a decision of the Superintendency.' },
  ],
  duties: [
    { es: 'Usted debe pagar la factura dentro de 30 días; si no, le pueden cortar, aunque diga que no le llegó.', en: 'You must pay your bill within 30 days; otherwise they can cut you off, even if you say it never arrived.' },
    { es: 'Mientras reclama, pague el promedio de sus tres últimas facturas para que no le corten.', en: 'While you complain, pay the average of your last three bills so they don’t cut you off.' },
    { es: 'Si no le resuelven en la distribuidora, tiene diez días laborables desde la respuesta para ir a Protecom.', en: 'If the distributor doesn’t solve it, you have ten working days from its answer to go to Protecom.' },
    { es: 'Robarse la luz, tocar el medidor o reconectarse usted mismo es delito: en una casa, de tres a veinte días de cárcel o multa.', en: 'Stealing power, tampering with the meter or reconnecting yourself is a crime: for a home, three to twenty days in jail or a fine.' },
    { es: 'No construya debajo de las líneas de alta tensión: esa franja es una servidumbre y construir ahí se castiga.', en: 'Don’t build under high-voltage lines: that strip is an easement and building there is punished.' },
    { es: 'Comprar cables o piezas eléctricas sin factura que diga de dónde salieron ya se toma como culpa.', en: 'Buying cables or electrical parts without an invoice showing where they came from already counts as guilt.' },
  ],
  parts: [
    {
      h: { es: '¿Qué le debe la empresa de luz?', en: 'What does the power company owe you?' },
      p: {
        es: 'La empresa distribuidora está obligada a darle servicio a quien lo pida, en los plazos y condiciones del reglamento. Usted, por su parte, firma un contrato de suministro y paga lo que consume.\n\nEl medidor es de la empresa. Pero la ley le permite poner su propio medidor dentro de su casa, para comparar lo que usted ve con lo que le facturan.\n\nCuando la luz se va por fallas, la empresa debe compensar a los usuarios regulados (los clientes comunes) por la energía que no les dio, según las normas que fija la Superintendencia de Electricidad (SIE). Esa compensación nunca puede ser menor al 150 % del precio de la tarifa de esa energía.',
        en: 'The distribution company must supply anyone who asks, within the times and conditions set by regulation. You, in turn, sign a supply contract and pay for what you use.\n\nThe meter belongs to the company. But the law lets you install your own meter inside your property to compare it with what you are billed.\n\nWhen power fails, the company must compensate regulated customers (ordinary customers) for the energy not supplied, under rules set by the Superintendency of Electricity (SIE). That compensation can never be less than 150% of the tariff price of that energy.',
      },
    },
    {
      h: { es: '¿Cuándo me pueden cortar la luz?', en: 'When can they cut off my power?' },
      p: {
        es: 'La empresa puede cortarle si usted no paga una factura dentro de los 30 días después de emitida. No vale decir que la factura no le llegó. También puede cortar por otras causas que diga el reglamento.\n\nPara cortar, salvo por seguridad pública, la empresa debe dejar por escrito el motivo; si usted no está, le avisa por una vía que se pueda probar. Los hospitales, escuelas, asilos y el alumbrado público no se cortan por ese procedimiento.\n\nSi le cortan por "falta de pago" y usted demuestra que estaba al día y que el error fue de la empresa, ella debe pagarle el triple del promedio mensual de lo que usted pagó en los últimos 12 meses. Después de pagar lo debido, la reconexión debe hacerse dentro de las 24 horas.',
        en: 'The company may cut you off if you do not pay a bill within 30 days of its issue. Saying the bill never arrived is no excuse. It may also cut for other reasons set by regulation.\n\nTo cut, except for public safety, the company must put the reason in writing; if you are not there, it must notify you in a provable way. Hospitals, schools, care homes and street lighting are not cut off under this procedure.\n\nIf you are cut off for "non-payment" and you show you were up to date and the mistake was the company\'s, it must pay you three times your average monthly bill over the last 12 months. Once you have paid what you owe, reconnection must happen within 24 hours.',
      },
    },
    {
      h: { es: 'Si la factura viene mal: la empresa le debe pagar', en: 'If the bill is wrong: the company must pay you' },
      p: {
        es: 'La ley castiga a la distribuidora cuando se equivoca con usted:\n\nSi le cobró un consumo mal medido y usted ya pagó, debe devolverle diez veces el valor de los kilovatios mal facturados, en no más de diez días laborables desde que se compruebe.\n\nSi a un cliente con medidor le facturan "por estimado" o "por promedio" dos meses seguidos o más, la empresa le debe cuatro veces lo facturado así.\n\nSi repite el mismo error con usted más de una vez, le debe veinte veces el valor mal cobrado. Y si el error es tan repetido que afecta a mucha gente, treinta veces.\n\nFacturar a propósito energía que no se dio cuenta, en esta ley, como fraude eléctrico de la empresa.',
        en: 'The law punishes the distributor when it gets it wrong with you:\n\nIf it charged you for a wrongly measured consumption and you already paid, it must pay back ten times the value of the wrongly billed kilowatt-hours, within ten working days of the finding.\n\nIf a customer with a meter is billed "by estimate" or "by average" for two months in a row or more, the company owes four times what it billed that way.\n\nIf it repeats the same mistake with you more than once, it owes twenty times the wrong amount. If the error is so repeated that it hits many customers, thirty times.\n\nKnowingly billing for energy not supplied counts, under this law, as electricity fraud by the company.',
      },
    },
    {
      h: { es: '¿Cómo reclamo? Primero la empresa, después Protecom', en: 'How do I complain? First the company, then Protecom' },
      p: {
        es: 'La ley creó la Oficina de Protección al Consumidor de Electricidad, conocida como Protecom. Depende de la Superintendencia de Electricidad, atiende quejas por facturas, mal servicio o abusos de las distribuidoras, y debe haber al menos una en cada cabecera de provincia.\n\nSegún el reglamento de reclamaciones de la Superintendencia, el camino es: 1) reclamar primero en la distribuidora, en persona, por carta, por teléfono (anote el número de reclamo, la fecha y el nombre de quien le atendió) o por internet; 2) si no le responden a tiempo o no está de acuerdo, ir a Protecom dentro de los diez días laborables después de recibir la respuesta; 3) si Protecom decide en su contra, recurrir ante el Consejo de la Superintendencia en otros diez días laborables.\n\nMientras reclama, para que no le corten, paga el promedio de sus tres últimas facturas pagadas (o el 33 % de la reclamada si no tiene historial).',
        en: 'The law created the Electricity Consumer Protection Office, known as Protecom. It belongs to the Superintendency of Electricity, handles complaints about bills, bad service or abuse by the distributors, and there must be at least one in each provincial capital.\n\nUnder the Superintendency\'s complaints regulation, the path is: 1) complain first to the distributor, in person, by letter, by phone (note the complaint number, date and the operator\'s name) or online; 2) if it does not answer in time or you disagree, go to Protecom within ten working days of receiving the answer; 3) if Protecom rules against you, appeal to the Superintendency\'s Board within another ten working days.\n\nWhile the complaint runs, to avoid a cut-off, you pay the average of your last three paid bills (or 33% of the disputed bill if you have no history).',
      },
    },
    {
      h: { es: 'El fraude eléctrico: robarse la luz es delito', en: 'Electricity theft: stealing power is a crime' },
      p: {
        es: 'Es fraude eléctrico tomar la corriente a propósito para usted o para otro: tocar o poner medidores o acometidas a escondidas, alterar el medidor o sus programas, conectarse directo sin contrato, o reconectarse usted mismo después de un corte.\n\nPara clientes de tarifa simple (la de la mayoría de las casas), la pena va según la energía robada: de tres a veinte días de cárcel o multas de tres a veinte salarios mínimos, o ambas. Para tarifas con demanda (negocios grandes) las penas son mucho mayores. El salario mínimo que cuenta aquí es el sueldo mínimo de la administración pública.\n\nLa ley supone, salvo prueba en contra, que el fraude venía de los cinco meses anteriores. Y si la conexión ilegal la hizo otra persona sin usted saberlo, a usted solo le toca pagar lo de los últimos tres meses.',
        en: 'Electricity fraud is knowingly taking power for yourself or someone else: tampering with or secretly installing meters or service connections, altering the meter or its software, connecting directly without a contract, or reconnecting yourself after a cut-off.\n\nFor simple-tariff customers (most homes), the penalty depends on the energy stolen: three to twenty days in jail or fines of three to twenty minimum wages, or both. For demand tariffs (large businesses) the penalties are much higher. The minimum wage used here is the minimum salary of the public administration.\n\nThe law presumes, unless proven otherwise, that the fraud covered the previous five months. And if someone else made the illegal connection without your knowledge, you only have to pay back the last three months.',
      },
    },
    {
      h: { es: 'Si le levantan un acta de fraude', en: 'If you are served a fraud report' },
      p: {
        es: 'El acta de fraude no la levanta la distribuidora sola. La levantan juntos un representante de la Procuraduría Adjunta para el Sistema Eléctrico y un inspector de la Superintendencia, y debe decir fecha, hora, lugar, a quién se acusa y qué se encontró. Si usted no quiere firmar, se anota y el acta sigue valiendo. Pro Consumidor y el Defensor del Pueblo pueden mandar observadores.\n\nEstas revisiones se hacen en días laborables de seis de la mañana a seis de la tarde; fuera de ese horario hace falta orden de un juez. Si el problema no se ve a simple vista, retiran el medidor sellado y lo mandan a un laboratorio, y usted puede estar presente con un técnico.\n\nPor el acta sola no le pueden cortar de inmediato: hace falta orden judicial o decisión de la Superintendencia. Es un caso penal: un abogado de Juris puede revisar el acta con usted.',
        en: 'The fraud report is not drawn up by the distributor alone. A representative of the Deputy Prosecutor\'s Office for the Electricity System and an inspector from the Superintendency draw it up together, and it must state date, time, place, who is accused and what was found. If you refuse to sign, that is noted and the report remains valid. Pro Consumidor and the Ombudsman may send observers.\n\nThese inspections take place on working days from 6 a.m. to 6 p.m.; outside those hours a judge\'s order is needed. If the problem is not visible, the meter is removed in a sealed container and sent to a laboratory, and you may attend with a technician.\n\nThe report alone does not allow an immediate cut-off: that needs a court order or a Superintendency decision. It is a criminal matter: a Juris lawyer can go over the report with you.',
      },
    },
    {
      h: { es: 'Cables, postes y su finca', en: 'Power lines, poles and your farm' },
      p: {
        es: 'Dañar a propósito líneas, transformadores, medidores u otras instalaciones eléctricas, o robarse sus piezas, es un delito grave (atentado contra la seguridad del sistema eléctrico), con años de cárcel. Comprar cables o piezas robadas también se castiga, y comprarlas sin factura que diga de dónde salieron ya se toma como culpa.\n\nPara el que tiene finca: debajo de las líneas de alta tensión hay una franja llamada servidumbre (un pedazo de terreno que el dueño debe dejar usar para la línea). Construir ahí, o sembrar violando las normas de seguridad, se castiga. Pero esas sanciones no se le aplican al dueño si nunca le hicieron un acuerdo de indemnización ni siguieron el proceso de expropiación.',
        en: 'Deliberately damaging lines, transformers, meters or other electrical installations, or stealing their parts, is a serious crime (an attack on the security of the electricity system), with years in prison. Buying stolen cables or parts is also punished, and buying them without an invoice showing where they came from already counts as guilt.\n\nFor farm owners: under high-voltage lines there is a strip called an easement (servidumbre: land the owner must let the line use). Building there, or planting in breach of safety rules, is punished. But those sanctions do not apply to the owner if no compensation agreement was ever made with them and no expropriation process was followed.',
      },
    },
  ],
  story: {
    es: 'A doña Altagracia, que vende dulces de leche en su casa de Baní, le llegó una factura que era el doble de lo normal, y decía "consumo estimado". Su nieto le explicó que primero había que reclamar en la oficina de la distribuidora. Fueron, pidió su comprobante de reclamación y, para que no le cortaran, pagó el promedio de sus tres últimas facturas. La respuesta no la convenció, así que antes de que pasaran diez días laborables llevó su reclamo a Protecom. Mientras esperaba, mandó a poner su propio medidor dentro de la casa. "Ahora el contador soy yo", le dice a las clientas, "y aquí no se estima nada, se cuenta".',
    en: 'Doña Altagracia, who sells milk sweets from her home in Baní, received a bill twice the usual amount, marked "estimated consumption". Her grandson explained she first had to complain at the distributor\'s office. They went, she asked for her complaint receipt and, to avoid a cut-off, paid the average of her last three bills. The answer did not convince her, so within ten working days she took her complaint to Protecom. Meanwhile she had her own meter installed inside the house. "Now I\'m the one counting," she tells her customers, "and here nothing is estimated, it\'s counted".',
  },
  history: [
    { year: '1955', es: 'Desde 1955 la Corporación Dominicana de Electricidad, empresa del Estado, produce, lleva y vende toda la luz del país.', en: 'From 1955 the Dominican Electricity Corporation, a State company, generates, carries and sells all of the country’s power.' },
    { year: '1970', es: 'En los años 70 llega una crisis larga: el petróleo sube, faltan plantas y se pierde mucha energía en las redes.', en: 'In the 1970s a long crisis arrives: oil prices rise, there are too few power plants and much energy is lost in the grid.' },
    { year: '1997', es: 'La Ley 141-97 de Reforma de la Empresa Pública ordena reestructurar la Corporación y abrirle la puerta a la inversión privada.', en: 'Public Enterprise Reform Law 141-97 orders the Corporation to be restructured and opens the door to private investment.' },
    { year: '2001', es: 'El 26 de julio de 2001 se promulga la Ley General de Electricidad, que organiza todo el sector.', en: 'On 26 July 2001 the General Electricity Law is enacted, organising the whole sector.' },
    { year: '2007', es: 'La Ley 186-07, del 6 de agosto de 2007, cambia las reglas del corte, las compensaciones al usuario y los delitos de fraude eléctrico.', en: 'Law 186-07, of 6 August 2007, changes the rules on disconnection, compensation for customers and electricity fraud offences.' },
  ],
  quiz: [
    { q: { es: 'Si estoy reclamando una factura, me pueden cortar aunque pague el promedio.', en: 'If I am disputing a bill, they can cut me off even if I pay the average.' }, true: false, a: { es: 'No. Mientras reclama, pague el promedio de sus tres últimas facturas y así no le pueden cortar por esa factura.', en: 'No. While you dispute it, pay the average of your last three bills and they cannot cut you off over that bill.' } },
    { q: { es: 'Si me cortan la luz estando al día, la empresa me tiene que pagar.', en: 'If they cut my power while I am up to date, the company must pay me.' }, true: true, a: { es: 'Sí. La empresa le debe el triple de su pago promedio del último año.', en: 'Yes. The company owes you three times your average payment over the last year.' } },
    { q: { es: 'Con un acta de fraude, la distribuidora me puede cortar en el acto.', en: 'With a fraud report, the distributor can cut me off on the spot.' }, true: false, a: { es: 'No. Por el acta sola no le pueden cortar: hace falta orden de un juez o decisión de la Superintendencia.', en: 'No. The report alone is not enough: it takes a court order or a Superintendency decision.' } },
  ],
  joke: {
    es: 'Dice el vecino que con la luz uno aprende dos palabras primero que todas: "se fue" y "llegó la factura".',
    en: 'The neighbour says that with electricity you learn two phrases before any others: "it\'s gone" (the power cut) and "the bill is here".',
  },
  articles: [
    { n: '93', es: 'La distribuidora debe dar servicio a quien lo pida, compensar la energía no servida y pagar el triple si corta por un falso atraso.', en: 'The distributor must supply whoever asks, compensate energy not supplied and pay triple for a cut-off over a non-existent debt.' },
    { n: '94', es: 'El usuario puede instalar su propio medidor dentro de su propiedad para comparar.', en: 'Customers may install their own meter inside their property to compare.' },
    { n: '95', es: 'Permite el corte si una factura no se paga en 30 días; no aplica a hospitales, escuelas, asilos ni alumbrado público.', en: 'Allows a cut-off if a bill is unpaid after 30 days; not for hospitals, schools, care homes or street lighting.' },
    { n: '96', es: 'Solo debe la factura quien firmó el contrato. El nuevo ocupante o comprador responde por su propio consumo y la empresa debe hacerle su contrato.', en: 'Only the person who signed the contract owes the bill. The new occupant or buyer answers for their own use, and the company must give them a contract.', de: 'Nur wer den Vertrag unterschrieben hat, schuldet die Rechnung. Der neue Bewohner oder Käufer haftet für seinen eigenen Verbrauch, und der Versorger muss ihm einen Vertrag geben.' },
    { n: '121', es: 'Crea la Oficina de Protección al Consumidor de Electricidad (Protecom), bajo la Superintendencia de Electricidad.', en: 'Creates the Electricity Consumer Protection Office (Protecom), under the Superintendency of Electricity.' },
    { n: '125', es: 'Define el fraude eléctrico, incluida la facturación intencional de energía no servida.', en: 'Defines electricity fraud, including knowingly billing for energy not supplied.' },
  ],
  faq: [
    {
      q: { es: '¿Qué es Protecom y cuándo puedo ir?', en: 'What is Protecom and when can I go there?' },
      a: { es: 'Es la oficina de la Superintendencia de Electricidad que atiende las quejas de los usuarios contra las distribuidoras. Se va después de reclamar en la distribuidora: si no le responden a tiempo o no está de acuerdo, tiene diez días laborables desde la respuesta para presentar el reclamo en Protecom.', en: 'It is the Superintendency of Electricity\'s office for customer complaints against the distributors. You go after complaining to the distributor: if it does not answer in time or you disagree, you have ten working days from its answer to file with Protecom.' },
    },
    {
      q: { es: '¿A los cuántos días de atraso me pueden cortar la luz?', en: 'How many days late before they can cut my power?' },
      a: { es: 'La ley permite el corte si una factura mensual no se paga dentro de los 30 días después de emitida. La empresa debe dejar constancia escrita del motivo. Si demuestra que estaba al día y el corte fue error de la empresa, le deben el triple de su factura promedio de los últimos 12 meses.', en: 'The law allows a cut-off if a monthly bill is not paid within 30 days of its issue. The company must leave a written record of the reason. If you prove you were up to date and the cut-off was the company\'s mistake, it owes you three times your average bill over the last 12 months.' },
    },
    {
      q: { es: '¿Cuál es la pena por fraude eléctrico en una casa?', en: 'What is the penalty for electricity theft in a home?' },
      a: { es: 'Para la tarifa simple va de tres a veinte días de prisión o multa de tres a veinte salarios mínimos de la administración pública, o ambas, según cuánta energía se tomó. Además hay que pagar la energía sustraída.', en: 'On the simple tariff it ranges from three to twenty days in prison or a fine of three to twenty public-administration minimum wages, or both, depending on how much energy was taken. The stolen energy must also be paid for.' },
    },
    {
      q: { es: '¿Qué hago si me cobran por promedio teniendo medidor?', en: 'What if I am billed by average even though I have a meter?' },
      a: { es: 'Si le facturan por estimado o promedio dos meses seguidos o más, la ley dice que la empresa le debe cuatro veces lo facturado así. Reclame primero en la distribuidora y guarde el comprobante; si no le resuelven, vaya a Protecom.', en: 'If you are billed by estimate or average for two months in a row or more, the law says the company owes you four times what it billed that way. Complain first to the distributor and keep the receipt; if it is not resolved, go to Protecom.' },
    },
    {
      q: { es: '¿Me pueden cortar la luz por un acta de fraude?', en: 'Can they cut my power because of a fraud report?' },
      a: { es: 'No de inmediato. La ley dice que la distribuidora no puede suspender el servicio solo por el acta: necesita orden judicial o decisión de la Superintendencia de Electricidad. Igual queda la obligación de pagar la energía si se prueba el fraude.', en: 'Not immediately. The law says the distributor cannot suspend service on the report alone: it needs a court order or a Superintendency of Electricity decision. The duty to pay for the energy remains if the fraud is proven.' },
    },
    {
      q: { es: '¿Tengo que pagar la deuda de luz del inquilino o dueño anterior?', en: 'Do I have to pay the electricity debt of the previous tenant or owner?', de: 'Muss ich die Stromschulden des Vormieters oder Vorbesitzers zahlen?' },
      a: { es: 'No. El artículo 96 dice que solo debe la factura quien firmó el contrato de luz, y que cada ocupante responde por lo que él mismo consume. La empresa debe hacerle un contrato a usted, el nuevo ocupante o comprador. Hágalo enseguida: si usa la luz sin contrato, la empresa puede cortar de una vez, y usted tendrá que pagar lo que consumió y firmar el contrato.', en: 'No. Article 96 says only the person who signed the electricity contract owes the bill, and that each occupant answers for their own use. The company must give you, the new occupant or buyer, a contract. Do it right away: if you use power without a contract, the company can cut it at once, and you will have to pay for what you used and sign the contract.', de: 'Nein. Artikel 96 sagt: Nur wer den Stromvertrag unterschrieben hat, schuldet die Rechnung, und jeder Bewohner haftet für seinen eigenen Verbrauch. Der Versorger muss Ihnen als neuem Bewohner oder Käufer einen Vertrag geben. Tun Sie das sofort: Wer Strom ohne Vertrag nutzt, dem darf der Versorger gleich abschalten, und Sie müssen den Verbrauch bezahlen und den Vertrag unterschreiben.' },
    },
  ],
  services: ['servicios-publicos', 'fraude-electrico', 'accidente-electrico', 'paneles-solares'],
  related: ['ley-57-07-energias-renovables', 'ley-358-05-proteccion-al-consumidor', 'ley-107-13-derechos-ante-la-administracion', 'ley-344-expropiacion'],
  sources: [
    { name: 'MICM: Ley General de Electricidad núm. 125-01, modificada por la Ley núm. 186-07 (texto consolidado, PDF)', url: 'https://micm.gob.do/transparencia/images/pdf/transparencia/base-legal-de-la-institucion/leyes/Ley%20186-07%20que%20modifica%20Ley%20General%20de%20Electricidad%20No.125-01.pdf' },
    { name: 'Pro Consumidor: Ley General de Electricidad núm. 125-01, G. O. 10095 (PDF)', url: 'https://www.proconsumidor.gob.do/documentos/Ley_General_de_Electricidad_No._125-01.pdf' },
    { name: 'Pro Consumidor: Reglamento de la Superintendencia de Electricidad para las reclamaciones Empresas de Distribución - Usuarios (Protecom, PDF)', url: 'https://www.proconsumidor.gob.do/documentos/leyes/de_interes/reglamento_protecom.pdf' },
    { name: 'Biblioteca del Congreso Nacional: Gaceta Oficial núm. 10429 del 9 de agosto de 2007, Ley 186-07 (PDF del año 2007)', url: 'https://bibliotecadelcongreso.gob.do/gaceta/Gaceta_oficial_2007.pdf' },
  ],
  checked: '2026-12-23',
  fulltext: { name: 'Ministerio de Industria, Comercio y Mipymes (MICM)', url: 'https://micm.gob.do/transparencia/images/pdf/transparencia/base-legal-de-la-institucion/leyes/Ley%20186-07%20que%20modifica%20Ley%20General%20de%20Electricidad%20No.125-01.pdf', fetched: '2026-12-23', edition: { es: 'texto con las modificaciones de la Ley 186-07, preparado por el ministerio', en: 'text with the changes made by Law 186-07, prepared by the ministry', de: 'Text mit den Änderungen durch das Gesetz 186-07, vom Ministerium zusammengestellt' }, ocr: false },
};
