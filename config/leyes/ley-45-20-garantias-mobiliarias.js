// Ley núm. 45-20 de Garantías Mobiliarias. Sources at the end (text published by the Superintendencia de Bancos).
module.exports = {
  id: 'ley-45-20-garantias-mobiliarias',
  number: '45-20',
  kind: 'ley',
  short: { es: 'Ley de Garantías Mobiliarias', en: 'Movable Collateral Law', de: 'Gesetz über Mobiliarsicherheiten' },
  official: 'Ley núm. 45-20 de Garantías Mobiliarias',
  date: '2020-02-18',
  gaceta: 'G. O. núm. 10972',
  status: {
    code: 'modificada',
    note: {
      es: 'Vigente. La Ley núm. 170-21, de agosto de 2021, la suspendió mientras se preparaba el registro electrónico y cambió su artículo 51. Volvió a aplicarse el 20 de enero de 2023. El Decreto núm. 18-23 aprobó el reglamento de ese registro (SEGM).',
      en: 'In force. Law 170-21, of August 2021, suspended it while the electronic registry was being prepared and changed its article 51. It applied again from 20 January 2023. Decree 18-23 approved the regulation of that registry (SEGM).',
      de: 'In Kraft. Die Ley 170-21 vom August 2021 setzte es aus, während das elektronische Register vorbereitet wurde, und änderte Artikel 51. Seit dem 20. Januar 2023 gilt es wieder. Das Dekret 18-23 genehmigte die Verordnung zu diesem Register (SEGM).',
    },
  },
  topic: 'dinero',
  summary: {
    es: 'La Ley 45-20 de Garantías Mobiliarias explicada fácil: cómo dar en garantía la cosecha, el ganado o el tractor para un préstamo, y qué pasa si no paga.',
    en: 'Law 45-20 on movable collateral, made simple: pledging your crop, cattle or tractor for a loan, and what happens if you do not pay.',
    de: 'Die Ley 45-20 über Mobiliarsicherheiten einfach erklärt: Ernte, Vieh oder Traktor als Kreditsicherheit geben, und was passiert, wenn Sie nicht zahlen.',
  },
  intro: {
    es: 'Esta ley dice cómo se puede usar lo que uno tiene, que no sea tierra ni casa, para respaldar un préstamo: la cosecha, las vacas, el tractor, la motocicleta, la mercancía del colmado o lo que le deben sus clientes. Reemplazó la vieja prenda agrícola de la Ley de Fomento Agrícola y creó un registro electrónico donde se anotan esas garantías.',
    en: 'This law says how you can use what you own, other than land or a house, to back a loan: your crop, your cows, your tractor, your motorbike, the goods in your shop or what your customers owe you. It replaced the old agricultural pledge of the Agricultural Development Law and created an electronic registry where those guarantees are recorded.',
  },
  rights: [
    { es: 'Puede usar su cosecha, sus vacas, su tractor, su motor o su mercancía para respaldar un préstamo.', en: 'You can use your crop, cattle, tractor, motorbike or stock to back a loan.', de: 'Sie können Ihre Ernte, Ihr Vieh, Ihren Traktor, Ihr Motorrad oder Ihre Ware als Sicherheit für einen Kredit nutzen.' },
    { es: 'Por lo general usted se queda con la cosa y la sigue trabajando mientras paga.', en: 'Usually you keep the item and go on using it while you pay.' },
    { es: 'No hace falta notario: basta un contrato escrito, en papel o electrónico.', en: 'You don’t need a notary: a written contract, on paper or electronic, is enough.' },
    { es: 'Hasta antes de la subasta, puede pagar lo que debe más los gastos y parar todo.', en: 'Up until the auction, you can pay what you owe plus costs and stop everything.' },
    { es: 'Si le incautan los bienes, tiene tres días calendario para objetar ante el juez de paz, con pruebas.', en: 'If your goods are seized, you have three calendar days to object before the justice of the peace, with proof.' },
    { es: 'Cuando termine de pagar, el acreedor le devuelve lo suyo y cancela la garantía en el SEGM.', en: 'When you finish paying, the lender gives back what is yours and cancels the security in the SEGM.' },
  ],
  duties: [
    { es: 'Si se queda con la cosa, cuídela, deje que el acreedor la revise, pague sus gastos e impuestos y asegúrela si hace falta.', en: 'If you keep the item, look after it, let the lender inspect it, pay its costs and taxes, and insure it if needed.' },
    { es: 'Si le avisan la ejecución, ya no puede vender ni traspasar libremente los bienes.', en: 'Once you are notified of enforcement, you can no longer freely sell or transfer the goods.' },
    { es: 'Lea con calma la parte del cobro sin juez antes de firmar: en la ejecución tiene solo tres días francos para defenderse.', en: 'Read the out-of-court collection clause carefully before signing: in enforcement you have only three clear days to defend yourself.' },
    { es: 'Cuando termine de pagar, pida siempre la constancia de la cancelación.', en: 'When you finish paying, always ask for proof of the cancellation.' },
  ],
  parts: [
    {
      h: { es: '¿Qué cosas puedo dar en garantía?', en: 'What can I pledge as collateral?' },
      p: {
        es: 'Casi cualquier cosa que tenga valor y que no sea un inmueble: una máquina, un vehículo, la mercancía, las cuentas por cobrar, los derechos de un contrato. La ley nombra de forma expresa las cosechas, el valor futuro de la madera en pie y todo lo que sale de la actividad agrícola o ganadera. También dice que el ganado, las cosechas y la maquinaria agrícola siguen siendo bienes muebles para esta ley, aunque estén en la finca.\n\nSe puede dar en garantía lo que usted tiene hoy o lo que tendrá mañana, como la próxima cosecha. Lo que no entra son los aviones, los barcos y lo que por ley se hipoteca, como la tierra y la casa.',
        en: 'Almost anything with value that is not real estate: a machine, a vehicle, stock, accounts receivable, rights under a contract. The law expressly names crops, the future value of standing timber and anything coming from farming or livestock. It also says cattle, crops and farm machinery remain movable property for this law, even when they are on the farm.\n\nYou can pledge what you own today or what you will own tomorrow, such as the next harvest. What is left out is aircraft, ships and what the law puts under mortgage, such as land and houses.',
      },
    },
    {
      h: { es: '¿Me quitan el tractor mientras pago?', en: 'Do they take my tractor while I pay?' },
      p: {
        es: 'Depende de lo que se acuerde. Hay garantía con posesión, cuando usted entrega la cosa al que le presta (o a otra persona que él diga), y garantía sin posesión, cuando usted se queda con ella y la sigue usando. En el campo casi siempre es sin posesión: el tractor sigue arando su conuco.\n\nSi usted se queda con la cosa, tiene deberes: cuidarla para que no se pierda ni se dañe, dejar que el acreedor la revise, pagar sus gastos e impuestos y, cuando la naturaleza del bien lo pida, asegurarla. Si la garantía es sobre mercancía o cosecha que usted vende en su negocio normal, la puede seguir vendiendo, y el comprador la recibe libre.',
        en: 'It depends on the agreement. There is collateral with possession, when you hand the item to the lender (or to someone the lender names), and collateral without possession, when you keep it and go on using it. On the farm it is nearly always without possession: the tractor keeps ploughing your plot.\n\nIf you keep the item, you have duties: look after it so it is not lost or damaged, let the creditor inspect it, pay its costs and taxes and, where the nature of the item calls for it, insure it. If the collateral is stock or a crop you sell in your normal business, you can keep selling it, and the buyer gets it free of the charge.',
      },
    },
    {
      h: { es: '¿Qué debe decir el contrato?', en: 'What must the contract say?' },
      p: {
        es: 'La ley no pide notario: basta un papel escrito, privado o electrónico, que muestre que las dos partes quisieron dar esa garantía. Pero el contrato debe traer como mínimo: los nombres y la cédula de las partes, el monto máximo que cubre la garantía, una dirección para recibir avisos, la descripción de los bienes (puede ser general, como "toda mi cosecha de arroz") y de la deuda, y su permiso para que el acreedor la inscriba en el registro electrónico.\n\nSi se acuerda que el cobro se haga sin pasar por un juez (ejecución extrajudicial), el contrato lo tiene que decir de forma expresa. Lea esa parte con calma antes de firmar.',
        en: 'The law does not require a notary: a written document, private or electronic, showing both sides meant to create the collateral is enough. But the contract must at least include: the parties\' names and ID numbers, the maximum amount the collateral covers, an address for notices, a description of the goods (it may be general, such as "all my rice crop") and of the debt, and your permission for the creditor to record it in the electronic registry.\n\nIf it is agreed that collection will happen without going to a judge (out-of-court enforcement), the contract must say so expressly. Read that part carefully before signing.',
      },
    },
    {
      h: { es: 'El registro electrónico (SEGM)', en: 'The electronic registry (SEGM)' },
      p: {
        es: 'Cuando usted se queda con la cosa, la garantía se hace pública inscribiéndola en el Sistema Electrónico de Garantías Mobiliarias (SEGM), un registro en internet a cargo del Ministerio de Industria, Comercio y Mipymes. Desde esa inscripción vale frente a todo el mundo, y el que inscribe primero cobra primero. Una garantía inscrita va por delante de otra que no se inscribió, aunque esa sea más vieja.\n\nLa inscripción dura cinco años y se puede renovar antes de que venza. Cualquier persona puede pedir una certificación del sistema, pagando la tasa. Para los vehículos, la DGII pide esa certificación del SEGM para anotar o quitar la garantía en el registro de vehículos de motor.',
        en: 'When you keep the item, the collateral is made public by recording it in the Electronic Movable Collateral System (SEGM), an online registry run under the Ministry of Industry, Trade and SMEs. From that entry it holds against everyone, and whoever records first is paid first. A recorded charge ranks ahead of one that was not recorded, even if that one is older.\n\nThe entry lasts five years and can be renewed before it expires. Anyone can request a certificate from the system by paying the fee. For vehicles, the DGII asks for that SEGM certificate to record or remove the charge in the motor vehicle registry.',
      },
    },
    {
      h: { es: '¿Qué pasa si no pago?', en: 'What happens if I do not pay?' },
      p: {
        es: 'El acreedor inscribe un formulario de ejecución en el SEGM y el sistema le avisa por correo electrónico. Desde ese momento usted ya no puede vender ni traspasar libremente los bienes. Si en el contrato no se pactó cómo entregarlos, el acreedor puede pedir al juez de paz que ordene incautarlos, sin oírle a usted primero; usted tiene tres días calendario después de la incautación para objetar ante ese mismo juez, con pruebas.\n\nLuego viene la subasta o la venta directa, por la vía judicial o la extrajudicial que se haya acordado. En las dos, usted tiene un plazo corto, de tres días francos, y solo puede defenderse probando que ya pagó o que la deuda prescribió. Hasta antes de la subasta, puede pagar lo que debe más los gastos y parar todo.',
        en: 'The creditor records an enforcement form in the SEGM and the system notifies you by email. From then on you can no longer freely sell or transfer the goods. If the contract did not set how they will be handed over, the creditor can ask the justice of the peace to order their seizure without hearing you first; you have three calendar days after the seizure to object before that same judge, with evidence.\n\nThen comes the auction or direct sale, by the court route or the out-of-court route agreed. In both, you have a short deadline of three clear days and can only defend yourself by proving you already paid or that the debt has expired. Up until the auction, you can pay what you owe plus costs and stop it all.',
      },
    },
    {
      h: { es: 'Cuando termino de pagar', en: 'When I finish paying' },
      p: {
        es: 'Pagada la deuda, usted tiene derecho a que el acreedor le devuelva lo que tenga en su poder y a que presente en el SEGM el formulario que cancela la garantía. Si se acordó que algunos bienes se liberan a medida que usted paga, el acreedor debe inscribir ese cambio. Pida siempre la constancia de la cancelación.\n\nSi el acreedor abusa de los derechos que le da esta ley, usted conserva el derecho a reclamarle ante los tribunales. Y el derecho preferente del acreedor prescribe a los cinco años desde que pudo cobrar, salvo que otra ley diga otra cosa.',
        en: 'Once the debt is paid, you are entitled to have the creditor return anything they hold and file the form in the SEGM that cancels the collateral. If it was agreed that some goods are released as you pay, the creditor must record that change. Always ask for proof of the cancellation.\n\nIf the creditor abuses the rights this law gives, you keep the right to sue them. And the creditor\'s preferential right expires five years after they could first collect, unless another law says otherwise.',
      },
    },
    {
      h: { es: '¿Y las prendas viejas de la Ley de Fomento Agrícola?', en: 'What about old pledges under the Agricultural Development Law?' },
      p: {
        es: 'La Ley 45-20 derogó los artículos de la Ley 6186 de Fomento Agrícola que regulaban la prenda agrícola, con o sin desapoderamiento, y la mete toda bajo un solo régimen: la garantía mobiliaria. La venta condicional de muebles también se trata como garantía y debe inscribirse en el SEGM.\n\nLas prendas firmadas antes de que la ley entrara en vigor siguen con las reglas de su tiempo, salvo que las partes acuerden pasarlas a la ley nueva. Las que estaban inscritas en un juzgado de paz u otra oficina debían trasladarse al SEGM, conservando su orden de cobro; la Superintendencia de Bancos pidió a los bancos migrar las garantías registradas antes del 20 de enero de 2023.',
        en: 'Law 45-20 repealed the articles of Agricultural Development Law 6186 that governed the agricultural pledge, with or without handing over the goods, and brings it all under one regime: movable collateral. Conditional sales of goods are also treated as collateral and must be recorded in the SEGM.\n\nPledges signed before the law came into force keep the rules of their time, unless the parties agree to move them to the new law. Those recorded at a justice of the peace court or another office had to be moved to the SEGM, keeping their ranking; the Superintendency of Banks asked banks to migrate charges recorded before 20 January 2023.',
      },
    },
  ],
  story: {
    es: 'Doña Altagracia siembra arroz en Nagua y necesita dinero para el abono de la próxima cosecha. La cooperativa le presta, pero le pide una garantía. Ella no quiere hipotecar la tierra, así que firma un contrato que da en garantía la cosecha que viene y su motocultor, que se queda en la finca trabajando. La cooperativa lo inscribe en el SEGM. Cuando vende el arroz, paga el préstamo y pide que cancelen la inscripción. Su vecino le pregunta si no le dio miedo. "Miedo me da no leer lo que firmo", le dice ella. "Por eso pregunté qué pasaba si la lluvia me tumbaba la cosecha, y lo dejé escrito."',
    en: 'Doña Altagracia grows rice in Nagua and needs money for fertiliser for the next harvest. The cooperative will lend to her but asks for collateral. She does not want to mortgage her land, so she signs a contract pledging the coming crop and her two-wheel tractor, which stays on the farm working. The cooperative records it in the SEGM. When she sells the rice, she repays the loan and asks for the entry to be cancelled. Her neighbour asks if she was not scared. "What scares me is not reading what I sign," she says. "That is why I asked what would happen if the rain flattened my crop, and I got it in writing."',
  },
  history: [
    { year: '2020', es: 'El 18 de febrero se promulga la Ley 45-20 de Garantías Mobiliarias. Quita la vieja prenda agrícola de la Ley 6186 de Fomento Agrícola y pone todo bajo un solo régimen, con un registro electrónico.', en: 'On 18 February Secured Transactions Law 45-20 is promulgated. It replaces the old farm pledge of Agricultural Development Law 6186 with a single regime and an electronic register.' },
    { year: '2021', es: 'La pandemia atrasó el registro electrónico. En agosto, la Ley 170-21 suspende la Ley 45-20, y mientras tanto vuelven las reglas viejas.', en: 'The pandemic delayed the electronic registry. In August, Law 170-21 suspends Law 45-20, and meanwhile the old rules return.', de: 'Die Pandemie verzögerte das elektronische Register. Im August setzt die Ley 170-21 die Ley 45-20 aus, und solange gelten wieder die alten Regeln.' },
    { year: '2023', es: 'El 20 de enero la ley vuelve a aplicarse. El Decreto 18-23, del 26 de enero, aprueba el reglamento del registro electrónico (SEGM).', en: 'On 20 January the law applies again. Decree 18-23, of 26 January, approves the regulation of the electronic registry (SEGM).', de: 'Am 20. Januar gilt das Gesetz wieder. Das Dekret 18-23 vom 26. Januar genehmigt die Verordnung zum elektronischen Register (SEGM).' },
  ],
  quiz: [
    { q: { es: 'Si da el tractor en garantía de un préstamo, tiene que entregárselo al banco hasta que pague.', en: 'If you pledge your tractor for a loan, you must hand it to the bank until you pay.' }, true: false, a: { es: 'No necesariamente. En el campo casi siempre es sin posesión: usted se queda con el tractor y sigue arando mientras paga.', en: 'Not necessarily. On the farm it is almost always non-possessory: you keep the tractor and keep ploughing while you pay.' } },
    { q: { es: 'Para dar en garantía su cosecha o sus vacas no hace falta notario.', en: 'You don’t need a notary to pledge your harvest or your cows.' }, true: true, a: { es: 'Así es. Basta un contrato escrito, en papel o electrónico, con los datos mínimos que pide la ley.', en: 'That’s right. A written contract, on paper or electronic, with the basic details the law asks for is enough.' } },
    { q: { es: 'Si le empiezan a cobrar con los bienes, ya no hay nada que hacer.', en: 'Once they start enforcing against your goods, there’s nothing you can do.' }, true: false, a: { es: 'Hasta antes de la subasta puede pagar lo que debe más los gastos y parar todo. Pero los plazos para defenderse son muy cortos.', en: 'Until the auction you can pay what you owe plus costs and stop it all. But the deadlines to object are very short.' } },
  ],
  joke: {
    es: 'Mi tío dio en garantía la cosecha de aguacates. Ahora cada vez que se cae uno del palo, llama al banco a avisar.',
    en: 'My uncle pledged his avocado crop as collateral. Now every time one falls off the tree, he calls the bank to let them know.',
  },
  articles: [
    { n: '7', es: 'Se puede dar garantía sobre bienes presentes o futuros, incluidas las cosechas, la madera en pie y lo que provenga de la actividad agrícola o pecuaria.', en: 'Collateral may cover present or future goods, including crops, standing timber and anything from farming or livestock.' },
    { n: '8', es: 'La garantía puede ser con posesión (se entrega el bien) o sin posesión (el deudor se queda con él).', en: 'Collateral can be with possession (the item is handed over) or without possession (the debtor keeps it).' },
    { n: '16', es: 'Contenido mínimo del contrato: partes, monto máximo, bienes, deuda, autorización para inscribir en el SEGM y, si se pacta, la ejecución extrajudicial.', en: 'Minimum contract content: parties, maximum amount, goods, debt, permission to record in the SEGM and, if agreed, out-of-court enforcement.' },
    { n: '62', es: 'La inscripción en el SEGM dura cinco años, renovable antes de vencer.', en: 'An SEGM entry lasts five years and can be renewed before it expires.' },
    { n: '70', es: 'Entre garantías sin posesión, cobra primero la que se inscribió primero; la inscrita va antes que la no inscrita.', en: 'Among non-possessory charges, the first recorded is paid first; a recorded charge ranks ahead of an unrecorded one.' },
    { n: '104', es: 'Si la cosa se vende por más de lo que usted debía, el acreedor le devuelve lo que sobró en un día calendario como máximo.', en: 'If the item sells for more than you owed, the lender must return the surplus within one calendar day at most.', de: 'Bringt die Sache mehr ein, als Sie schuldeten, muss der Gläubiger den Rest innerhalb von höchstens einem Kalendertag zurückgeben.' },
    { n: '113', es: 'En la ejecución judicial, el deudor tiene tres días francos para oponerse, y solo puede alegar pago o prescripción.', en: 'In court enforcement the debtor has three clear days to object and may only plead payment or expiry.' },
  ],
  faq: [
    {
      q: { es: '¿Qué es una garantía mobiliaria?', en: 'What is movable collateral?' },
      a: { es: 'Es el derecho que usted le da a quien le presta sobre una cosa suya que no es tierra ni casa (un vehículo, ganado, una cosecha, mercancía), para que, si no paga, él pueda cobrarse con ella antes que otros acreedores.', en: 'It is the right you give a lender over something you own that is not land or a house (a vehicle, cattle, a crop, stock), so that if you do not pay they can collect from it ahead of other creditors.' },
    },
    {
      q: { es: '¿Puedo usar mi cosecha o mi ganado para pedir un préstamo?', en: 'Can I use my crop or my cattle to get a loan?' },
      a: { es: 'Sí. La ley permite dar en garantía cosechas presentes o futuras, ganado y maquinaria agrícola, y por lo general usted se queda con ellos y los sigue trabajando mientras paga.', en: 'Yes. The law allows present or future crops, cattle and farm machinery to be pledged, and usually you keep them and go on working them while you repay.' },
    },
    {
      q: { es: '¿Qué es el SEGM?', en: 'What is the SEGM?' },
      a: { es: 'El Sistema Electrónico de Garantías Mobiliarias, el registro en internet donde se inscriben estas garantías. La inscripción es lo que hace que la garantía valga frente a otros y fija el orden de cobro. Dura cinco años, renovables.', en: 'The Electronic Movable Collateral System, the online registry where these charges are recorded. Recording is what makes the charge hold against others and sets the order of payment. It lasts five years, renewable.' },
    },
    {
      q: { es: '¿Me pueden quitar el vehículo si me atraso?', en: 'Can my vehicle be taken if I fall behind?' },
      a: { es: 'Si el vehículo está dado en garantía y usted no paga, el acreedor puede iniciar la ejecución y pedir al juez de paz que ordene incautarlo. Usted tiene plazos muy cortos para defenderse, y hasta antes de la subasta puede pagar la deuda más los gastos.', en: 'If the vehicle is pledged and you do not pay, the creditor can start enforcement and ask the justice of the peace to order its seizure. You have very short deadlines to defend yourself, and until the auction you can pay the debt plus costs.' },
    },
    {
      q: { es: '¿Sigue existiendo la prenda agrícola sin desapoderamiento?', en: 'Does the non-possessory agricultural pledge still exist?' },
      a: { es: 'Ya no como figura aparte. La Ley 45-20 derogó esos artículos de la Ley 6186 y toda prenda se trata ahora como garantía mobiliaria. Las prendas firmadas antes siguen con las reglas de su tiempo, salvo acuerdo para pasarlas a la ley nueva.', en: 'Not as a separate figure. Law 45-20 repealed those articles of Law 6186 and every pledge is now treated as movable collateral. Pledges signed earlier keep their old rules, unless the parties agree to move them to the new law.' },
    },
    {
      q: { es: '¿Y si venden mi motor por más de lo que yo debía?', en: 'What if they sell my motorbike for more than I owed?', de: 'Was, wenn mein Motorrad mehr einbringt, als ich schuldete?' },
      a: { es: 'Lo que sobra es suyo. Con el dinero de la venta se paga la deuda, y el acreedor tiene que devolverle el resto en un día calendario como máximo. Si no lo hace, puede tener que responder ante la justicia, hasta por la vía penal. Pida por escrito el precio de la venta y la cuenta de los gastos.', en: 'What is left over is yours. The money from the sale pays the debt, and the lender must return the rest to you within one calendar day at most. If they don’t, they may have to answer in court, even criminally. Ask in writing for the sale price and the list of costs.', de: 'Der Rest gehört Ihnen. Mit dem Erlös wird die Schuld bezahlt, und der Gläubiger muss Ihnen den Rest innerhalb von höchstens einem Kalendertag zurückgeben. Tut er das nicht, kann er vor Gericht haften, sogar strafrechtlich. Verlangen Sie schriftlich den Verkaufspreis und die Aufstellung der Kosten.' },
    },
  ],
  services: ['garantia-mobiliaria', 'pagare', 'deudas', 'levantamiento-embargo', 'casas-empeno-prestamos', 'factoring', 'vehiculo-financiado', 'financiamiento-empresa'],
  related: ['ley-6186-fomento-agricola', 'ley-157-09-seguro-agropecuario', 'ley-488-08-mipymes', 'ley-183-02-monetaria-y-financiera'],
  sources: [
    { name: 'Superintendencia de Bancos: Ley núm. 45-20 de Garantías Mobiliarias, G. O. 10972 (PDF)', url: 'https://www.sb.gob.do/media/rknhfudy/ley-45-20-sobre-garantias-mobiliarias.pdf' },
    { name: 'Superintendencia de Bancos: Carta Circular SB núm. 002/23 sobre la implementación del SEGM (PDF)', url: 'https://www.sb.gob.do/media/pelcy15c/carta-circular-sb-num-002-23-implementacion-del-sistema-electronico-de-garantias-mobiliarias-segm-signed.pdf' },
    { name: 'DGII: Aviso sobre la publicidad de las garantías mobiliarias sobre vehículos de motor (PDF)', url: 'https://dgii.gov.do/publicacionesOficiales/avisosInformativos/Documents/2023/Aviso%2001-23.pdf' },
    { name: 'Acento: Vigencia, derogaciones y modificaciones de la Ley 45-20 (3 de marzo de 2020)', url: 'https://acento.com.do/opinion/vigencia-derogaciones-y-modificaciones-de-la-ley-45-20-sobre-garantias-mobiliarias-8789444.html' },
    { name: 'Biblioteca del Congreso Nacional: Gaceta Oficial 2021, Ley 170-21 que suspende la aplicación de la Ley 45-20, G. O. 11031 (PDF del año)', url: 'https://bibliotecadelcongreso.gob.do/gaceta/Gaceta_oficial_2021.pdf' },
    { name: 'Presidencia de la República: Decreto 18-23, reglamento del SEGM (PDF)', url: 'https://presidencia.gob.do/sites/default/files/decree/2023-01/Decreto%2018-23.pdf' },
  ],
  checked: '2026-12-23',
  fulltext: { name: 'Superintendencia de Bancos', url: 'https://www.sb.gob.do/media/rknhfudy/ley-45-20-sobre-garantias-mobiliarias.pdf', fetched: '2026-12-20', edition: { es: 'texto original de 2020, sin el cambio que la Ley 170-21 le hizo al artículo 51', en: 'original 2020 text, without the change Law 170-21 made to article 51', de: 'Originaltext von 2020, ohne die Änderung von Artikel 51 durch die Ley 170-21' }, ocr: false },
};
