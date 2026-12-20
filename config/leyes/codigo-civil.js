// Código Civil de la República Dominicana (edición de agosto de 2007 que publica el Registro Inmobiliario). Sources at the end.
module.exports = {
  id: 'codigo-civil',
  number: null,
  kind: 'codigo',
  short: { es: 'Código Civil', en: 'Civil Code', de: 'Zivilgesetzbuch' },
  official: 'Código Civil de la República Dominicana',
  date: null,
  gaceta: null,
  status: {
    code: 'modificada',
    note: {
      es: 'Sigue vigente, con muchas modificaciones a lo largo de los años; por ejemplo, la Ley 935 de 1935 (partición), la Ley 585 de 1941 (prescripciones) y la Ley 189-01 (administración de los bienes de la comunidad por ambos esposos). Otras leyes especiales regulan hoy temas que antes estaban solo en el código.',
      en: 'Still in force, with many amendments over the years; for example Law 935 of 1935 (partition), Law 585 of 1941 (limitation periods) and Law 189-01 (joint management of marital community property by both spouses). Other special laws now govern matters that used to be only in the code.',
    },
  },
  topic: 'base',
  summary: {
    es: 'El Código Civil dominicano explicado fácil: contratos, compraventa, propiedad, linderos, herencia, testamento, bienes del matrimonio y daños.',
    en: 'The Dominican Civil Code in plain words: contracts, sales, property, boundaries, inheritance, wills, marital property and damages.',
    de: 'Das dominikanische Zivilgesetzbuch einfach erklärt: Verträge, Kauf, Eigentum, Grenzen, Erbe, Testament, eheliches Vermögen und Schäden.',
  },
  intro: {
    es: 'El Código Civil es la ley de la vida diaria entre particulares: cómo se hace un contrato, qué es ser dueño, qué pasa con los bienes cuando alguien muere, cómo se reparten los bienes de un matrimonio y quién paga cuando uno le causa un daño a otro. Aquí le explicamos las partes que más se encuentran en la vida.',
    en: 'The Civil Code is the law of everyday life between private people: how a contract is made, what owning something means, what happens to property when someone dies, how a married couple\'s property is shared, and who pays when one person harms another. Here we explain the parts people meet most often.',
  },
  rights: [
    { es: 'Nadie le puede quitar su propiedad, salvo por utilidad pública y pagándole una justa indemnización.', en: 'Nobody can take your property, except for public use and with fair compensation.', de: 'Niemand darf Ihnen Ihr Eigentum nehmen, außer für das Gemeinwohl und gegen eine gerechte Entschädigung.' },
    { es: 'Lo que su tierra produce, la cosecha y las crías, es suyo.', en: 'What your land produces, the harvest and the young animals, is yours.' },
    { es: 'Si su finca queda encerrada, sin salida al camino, puede reclamar un paso por el terreno del vecino, pagando el daño que cause.', en: 'If your farm is shut in with no way out to the road, you can claim a path across a neighbour’s land, paying for the harm it causes.' },
    { es: 'Los hijos heredan a sus padres por partes iguales: hembras o varones, mayores o menores, de cualquier matrimonio.', en: 'Children inherit from their parents in equal shares: girls or boys, older or younger, from any marriage.' },
    { es: 'Si alguien le causa un daño, aunque sea por descuido, tiene que pagárselo.', en: 'If someone harms you, even through carelessness, they have to pay for it.' },
    { es: 'Si se casó sin contrato de bienes, ninguno de los dos puede vender ni hipotecar un bien común sin la firma del otro.', en: 'If you married without a property contract, neither spouse can sell or mortgage shared property without the other’s consent.' },
  ],
  duties: [
    { es: 'Usted debe cumplir lo que firmó en un contrato, y de buena fe.', en: 'You must keep what you signed in a contract, in good faith.' },
    { es: 'Si dice que ya pagó, usted tiene que probarlo. Guarde los recibos.', en: 'If you say you already paid, you have to prove it. Keep your receipts.' },
    { es: 'Su terreno tiene que recibir el agua que baja sola de la finca de arriba; no puede hacerle un dique para trancarla.', en: 'Your land must take the water that flows down on its own from the farm above; you can’t build a dam to block it.' },
    { es: 'Usted responde por los daños que causen sus hijos menores que viven con usted, sus empleados en el trabajo, su animal o su vehículo.', en: 'You answer for harm caused by your minor children living with you, your employees at work, your animal or your vehicle.' },
    { es: 'Si le dañaron algo sin intención, por lo general tiene seis meses para reclamar; si fue a propósito, un año. Después se pierde.', en: 'If someone harmed you by accident, you usually have six months to claim; if on purpose, one year. After that it is lost.' },
    { es: 'Si hace su testamento a mano, tiene que escribirlo todo usted, con la fecha y su firma; si no, no vale.', en: 'If you write your will by hand, you must write all of it yourself, with the date and your signature; otherwise it is not valid.' },
  ],
  parts: [
    {
      h: { es: '¿Qué hace válido un contrato?', en: 'What makes a contract valid?' },
      p: {
        es: 'Un contrato es un acuerdo en el que una o más personas se obligan a dar, hacer o no hacer algo (artículo 1101). Para que valga hacen falta cuatro cosas (artículo 1108): que la persona que se obliga esté de acuerdo, que tenga capacidad para contratar, que haya un objeto claro y que la causa sea lícita. Si el acuerdo se dio por error, por violencia o por engaño, no hay consentimiento válido (artículo 1109).\n\nUna vez hecho bien, el contrato es ley para quienes lo firmaron: no se puede deshacer sino por acuerdo de ambos o por las causas que la ley permite, y se debe cumplir de buena fe (artículo 1134). Quien reclama que le cumplan tiene que probarlo, y quien dice que ya pagó tiene que probar el pago (artículo 1315). Por eso: todo por escrito, y guarde los recibos.',
        en: 'A contract is an agreement in which one or more people bind themselves to give, do or not do something (article 1101). To be valid it needs four things (article 1108): the consent of the person who binds themselves, their capacity to contract, a definite object, and a lawful cause. Consent given by mistake, under violence or through fraud is not valid (article 1109).\n\nOnce properly made, the contract is law for those who signed it: it can only be undone by mutual agreement or for reasons the law allows, and must be performed in good faith (article 1134). Whoever demands performance must prove it, and whoever says they already paid must prove payment (article 1315). So: everything in writing, and keep your receipts.',
      },
    },
    {
      h: { es: 'Compré un terreno o un animal: ¿cuándo es mío?', en: 'I bought land or an animal: when is it mine?' },
      p: {
        es: 'La venta es el contrato en que uno se compromete a entregar una cosa y otro a pagarla; puede hacerse ante notario o en un documento firmado entre las partes (artículo 1582). Entre comprador y vendedor, la venta queda hecha y el comprador es dueño desde que se ponen de acuerdo en la cosa y el precio, aunque todavía no se haya entregado ni pagado (artículo 1583). El precio lo fijan las partes (artículo 1591).\n\nOjo: vender una cosa que es de otro es nulo (artículo 1599). Y si el inmueble tiene título, además del Código Civil rigen las reglas de la Ley 108-05 de Registro Inmobiliario: vea esa página antes de comprar.\n\nEl código también dice que en cosas muebles la posesión vale título, pero quien perdió algo o se lo robaron puede reclamarlo durante tres años desde la pérdida o el robo (artículo 2279).',
        en: 'A sale is the contract in which one person promises to hand over a thing and the other to pay for it; it may be done before a notary or in a document signed by the parties (article 1582). Between buyer and seller, the sale is complete and the buyer becomes owner as soon as they agree on the thing and the price, even before delivery or payment (article 1583). The parties set the price (article 1591).\n\nCareful: selling something that belongs to someone else is void (article 1599). And if the property has a title, the rules of Law 108-05 on Real Estate Registration apply on top of the Civil Code: read that page before buying.\n\nThe code also says that for movable things possession counts as title, but someone who lost something or had it stolen can claim it back for three years from the loss or theft (article 2279).',
      },
    },
    {
      h: { es: '¿Qué puedo hacer en mi finca y qué le debo al vecino?', en: 'What can I do on my land and what do I owe my neighbour?' },
      p: {
        es: 'La propiedad es el derecho de gozar y disponer de las cosas del modo más completo, siempre que no se haga un uso prohibido por las leyes (artículo 544). Nadie puede obligarle a ceder su propiedad sino por utilidad pública y con justa indemnización (artículo 545). Lo que su tierra produce, la cosecha y las crías, también es suyo (artículo 546), y ser dueño del suelo incluye lo de encima y lo de abajo (artículo 552).\n\nCon el vecino hay reglas de convivencia, llamadas servidumbres. Por ejemplo, el terreno de abajo tiene que recibir el agua que baja sola del terreno de arriba, y el de abajo no puede hacer un dique para trancarla (artículo 640). Y si su finca queda encerrada, sin salida a la vía pública, puede reclamar un paso por los terrenos vecinos, pagando el daño que cause (artículo 682).',
        en: 'Property is the right to enjoy and dispose of things in the fullest way, as long as the use is not forbidden by law (article 544). Nobody can force you to give up your property except for public utility and with fair compensation (article 545). What your land produces, crops and young animals, is also yours (article 546), and owning the ground includes what is above and below it (article 552).\n\nWith neighbours there are rules for living side by side, called servitudes. For example, lower land must receive water that flows down naturally from higher land, and the lower owner may not build a dam to block it (article 640). And if your plot is landlocked, with no way out to a public road, you can claim a right of way across neighbouring land, paying for the damage it causes (article 682).',
      },
    },
    {
      h: { es: '¿Quién hereda cuando alguien muere?', en: 'Who inherits when someone dies?' },
      p: {
        es: 'Heredan los hijos y descendientes, los padres y abuelos, y los demás parientes (hermanos, tíos, primos), en el orden que fija el código (artículo 731). Los hijos heredan a sus padres sin importar si son hembras o varones, ni quién nació primero, ni si son de distintos matrimonios, y heredan por partes iguales (artículo 745).\n\nEl esposo o la esposa que sobrevive hereda los bienes propios del difunto solo si no quedan parientes con derecho a heredar (artículo 767); si nadie hereda, los bienes van al Estado (artículo 768). Pero ojo: si estaban casados en comunidad, la mitad de los bienes comunes ya es del cónyuge que sobrevive (artículo 1474), así que eso no se reparte como herencia.\n\nNadie está obligado a quedarse con una herencia en común para siempre: siempre se puede pedir la partición (artículo 815).',
        en: 'Children and descendants inherit, then parents and grandparents, and other relatives (siblings, uncles and aunts, cousins), in the order the code sets (article 731). Children inherit from their parents regardless of sex, birth order, or being from different marriages, and they inherit in equal shares (article 745).\n\nThe surviving husband or wife inherits the deceased\'s own property only if there are no relatives entitled to inherit (article 767); if nobody inherits, it goes to the State (article 768). But note: if they were married under community property, half of the common property already belongs to the surviving spouse (article 1474), so that half is not shared out as inheritance.\n\nNobody is forced to keep an inheritance undivided forever: partition can always be requested (article 815).',
      },
    },
    {
      h: { es: '¿Puedo dejarle todo a un solo hijo en un testamento?', en: 'Can I leave everything to one child in a will?' },
      p: {
        es: 'No todo. La ley guarda una parte para los hijos, llamada reserva. Lo que usted regale en vida o deje en testamento no puede pasar de la mitad de sus bienes si deja un hijo, de la tercera parte si deja dos, y de la cuarta parte si deja tres o más (artículo 913). El resto se reparte entre los hijos según la ley.\n\nSolo se pueden dar bienes de gratis por donación en vida o por testamento (artículo 893). El testamento puede ser ológrafo, por acto público ante notario, o místico (artículo 969). El ológrafo, el que usted hace en su casa, solo vale si está escrito todo a mano por usted, con la fecha y su firma (artículo 970). Un papel a máquina firmado no es un testamento ológrafo.\n\nTampoco se puede vender la herencia de una persona que todavía vive, ni aunque ella esté de acuerdo (artículo 1600).',
        en: 'Not all of it. The law keeps a share for the children, called the reserved portion. What you give away during life or leave in a will may not exceed half your property if you leave one child, a third if you leave two, and a quarter if you leave three or more (article 913). The rest goes to the children as the law provides.\n\nProperty can only be given free of charge by a gift during life or by will (article 893). A will may be holographic, a public deed before a notary, or a sealed (mystic) will (article 969). A holographic will, the one you write at home, is only valid if it is entirely handwritten by you, dated and signed (article 970). A typed paper with your signature is not a holographic will.\n\nNor can anyone sell the inheritance of a living person, even with that person\'s consent (article 1600).',
      },
    },
    {
      h: { es: '¿De quién son los bienes en el matrimonio?', en: 'Who owns the property in a marriage?' },
      p: {
        es: 'Si la pareja se casa sin hacer un contrato de bienes, rige la comunidad (artículo 1400). Entran en la comunidad los muebles, los frutos y rentas que se ganen durante el matrimonio y todos los inmuebles que se compren durante el matrimonio (artículo 1401). Un inmueble se considera de la comunidad salvo que se pruebe que uno de los dos ya lo tenía antes de casarse o que lo recibió por herencia o donación (artículo 1402).\n\nDesde la Ley 189-01, el marido y la mujer administran juntos los bienes comunes, y para venderlos o hipotecarlos hace falta el consentimiento de los dos (artículo 1421). Cuando la comunidad se termina, por divorcio o por muerte, lo que queda se reparte por mitad (artículo 1474).',
        en: 'If a couple marries without a property agreement, community property applies (article 1400). The community includes movable property, the income and returns earned during the marriage, and all real estate bought during the marriage (article 1401). Real estate is presumed to be community property unless it is proven that one spouse owned it before marrying or received it by inheritance or gift (article 1402).\n\nSince Law 189-01, husband and wife manage the common property together, and selling or mortgaging it requires both spouses\' consent (article 1421). When the community ends, by divorce or death, what remains is split in half (article 1474).',
      },
    },
    {
      h: { es: 'Si alguien me causa un daño, ¿me tiene que pagar?', en: 'If someone harms me, do they have to pay?' },
      p: {
        es: 'Sí. Todo hecho de una persona que le cause un daño a otra obliga al culpable a repararlo (artículo 1382), y eso incluye los daños por descuido o imprudencia (artículo 1383). También se responde por los daños que causan las personas a cargo de uno, como los hijos menores que viven con sus padres o los empleados en su trabajo, y por las cosas que uno tiene bajo su cuidado (artículo 1384): el animal suelto, la mata que cae, el vehículo.\n\nPero hay plazos cortos para reclamar. Cuando la ley no fija otro, la acción por un daño causado sin intención prescribe a los seis meses (artículo 2271) y por un daño intencional al año (artículo 2272). Si a usted le dañaron algo, no lo deje para después.',
        en: 'Yes. Any act by a person that causes harm to another obliges the one at fault to repair it (article 1382), including harm caused by carelessness or recklessness (article 1383). People also answer for harm caused by those in their charge, such as minor children living with their parents or employees at work, and by things in their care (article 1384): the loose animal, the falling tree, the vehicle.\n\nBut the time limits to claim are short. Unless the law sets another period, a claim for unintentional harm expires after six months (article 2271) and for intentional harm after one year (article 2272). If something of yours was damaged, do not leave it for later.',
      },
    },
  ],
  story: {
    es: 'Don Chepe murió en Constanza y dejó una finca de ajo, una casita y tres hijos. Su viuda, Doña Nena, creía que todo pasaba a los hijos y que ella se quedaba en el aire. Una sobrina que trabaja en Bonao le explicó el Código Civil: como estaban casados en comunidad y la finca la compraron juntos, la mitad ya era de ella (artículo 1474), y la otra mitad, la de Don Chepe, se reparte entre los tres hijos por partes iguales (artículo 745). Los hijos se sentaron en la mesa de la cocina con un abogado de Juris y firmaron una partición amigable. Nadie peleó, y el ajo se siguió sembrando.',
    en: 'Don Chepe died in Constanza and left a garlic farm, a small house and three children. His widow, Doña Nena, thought everything went to the children and she was left with nothing. A niece who works in Bonao explained the Civil Code: since they were married under community property and bought the farm together, half was already hers (article 1474), and the other half, Don Chepe\'s, is shared among the three children equally (article 745). The children sat at the kitchen table with a Juris lawyer and signed an amicable partition. Nobody fought, and the garlic kept being planted.',
  },
  history: [
    { year: '1884', es: 'El 17 de abril de 1884, por el Decreto 2213, el país adopta como ley el Código Civil francés, traducido y adaptado a la ley dominicana.', en: 'On 17 April 1884, by Decree 2213, the country adopts the French Civil Code as law, translated and adapted to Dominican law.' },
    { year: '1935', es: 'La Ley 935 cambia las reglas de la partición, el reparto de los bienes entre herederos o dueños en común.', en: 'Law 935 changes the rules on partition, the sharing of property among heirs or co-owners.' },
    { year: '1941', es: 'La Ley 585 cambia las reglas de la prescripción, los plazos después de los cuales se pierde el derecho a reclamar.', en: 'Law 585 changes the rules on prescription, the time limits after which the right to claim is lost.' },
    { year: '1997', es: 'El Poder Ejecutivo nombra una comisión para revisar y poner al día el código, que ya tenía más de cien años.', en: 'The Executive appoints a commission to review and update the code, which was already more than a hundred years old.' },
    { year: '2001', es: 'La Ley 189-01 dice que el esposo y la esposa administran juntos los bienes comunes: para vender o hipotecar hace falta la firma de los dos.', en: 'Law 189-01 says husband and wife manage shared property together: selling or mortgaging it needs both signatures.' },
    { year: '2017', es: 'El Senado estudia un proyecto de Código Civil nuevo que mantiene la raíz francesa; mientras no se apruebe, rige el de 1884 con sus cambios.', en: 'The Senate studies a bill for a new Civil Code that keeps the French roots; until one is passed, the 1884 code with its changes applies.' },
  ],
  quiz: [
    { q: { es: 'Si hago mi testamento a mano, vale aunque no le ponga la fecha.', en: 'If I write my will by hand, it is valid even without a date.' }, true: false, a: { es: 'No. El testamento a mano tiene que estar escrito completo, con la fecha y la firma de quien lo hace. Si falta algo, no vale.', en: 'No. A handwritten will must be written in full, dated and signed by the person making it. If anything is missing, it is not valid.' } },
    { q: { es: 'Las hijas heredan lo mismo que los hijos varones.', en: 'Daughters inherit the same as sons.' }, true: true, a: { es: 'Sí. Los hijos heredan a sus padres por partes iguales: hembras o varones, mayores o menores, de cualquier matrimonio.', en: 'Yes. Children inherit from their parents in equal shares: girls or boys, older or younger, from any marriage.' } },
    { q: { es: 'Si me caso sin contrato de bienes, puedo vender la casa común sin la firma de mi pareja.', en: 'If I marry without a property agreement, I can sell our shared house without my spouse’s signature.' }, true: false, a: { es: 'No. Desde la Ley 189-01, para vender o hipotecar un bien común hace falta el consentimiento de los dos esposos.', en: 'No. Since Law 189-01, selling or mortgaging shared property needs the consent of both spouses.' } },
  ],
  joke: {
    es: 'Dice el viejo en el colmado: "El Código Civil tiene más de dos mil artículos, pero el que más se cumple en el campo es el del cuaderno: lo que no está apuntao, no se cobra."',
    en: 'The old man at the colmado (corner grocery) says: "The Civil Code has more than two thousand articles, but the one most obeyed in the countryside is the notebook rule: if it is not written down, it does not get paid."',
  },
  articles: [
    { n: '544', es: 'La propiedad es el derecho de gozar y disponer de las cosas del modo más absoluto, siempre que no se haga un uso prohibido por las leyes y reglamentos.', en: 'Property is the right to enjoy and dispose of things in the most absolute way, provided no use forbidden by laws and regulations is made of them.' },
    { n: '745', es: 'Los hijos heredan a sus padres y abuelos sin distinción de sexo ni de primogenitura, aunque sean de distintos matrimonios, y por partes iguales.', en: 'Children inherit from their parents and grandparents regardless of sex or birth order, even from different marriages, and in equal shares.' },
    { n: '970', es: 'El testamento ológrafo solo vale si está escrito por entero, fechado y firmado de mano del testador.', en: 'A holographic will is only valid if entirely written, dated and signed in the testator\'s own hand.' },
    { n: '1134', es: 'Los contratos hechos conforme a la ley tienen fuerza de ley para quienes los hicieron y deben cumplirse de buena fe.', en: 'Lawfully formed contracts have the force of law for those who made them and must be performed in good faith.' },
    { n: '1382', es: 'Todo hecho de una persona que causa a otra un daño obliga al culpable a repararlo.', en: 'Any act of a person that causes harm to another obliges the one at fault to repair it.' },
  ],
  faq: [
    {
      q: { es: '¿Qué dice el artículo 1382 del Código Civil dominicano?', en: 'What does article 1382 of the Dominican Civil Code say?' },
      a: { es: 'Que cualquier hecho de una persona que cause un daño a otra obliga a quien tuvo la culpa a repararlo. Es la base de las reclamaciones por daños y perjuicios.', en: 'That any act of a person causing harm to another obliges the one at fault to repair it. It is the basis for damages claims.' },
    },
    {
      q: { es: '¿La esposa hereda al esposo en República Dominicana?', en: 'Does a wife inherit from her husband in the Dominican Republic?' },
      a: { es: 'Según el Código Civil, el cónyuge que sobrevive hereda los bienes propios del difunto solo si no quedan parientes con derecho a heredar (artículo 767). Pero si estaban casados en comunidad, ya le pertenece la mitad de los bienes comunes (artículo 1474).', en: 'Under the Civil Code, the surviving spouse inherits the deceased\'s own property only if there are no relatives entitled to inherit (article 767). But if they were married under community property, half of the common property already belongs to them (article 1474).' },
    },
    {
      q: { es: '¿Un testamento escrito a mano es válido?', en: 'Is a handwritten will valid?' },
      a: { es: 'Sí, es el testamento ológrafo, siempre que esté escrito completo, fechado y firmado de puño y letra de quien lo hace (artículo 970). Además, la ley guarda una parte de los bienes para los hijos (artículo 913).', en: 'Yes, it is a holographic will, provided it is entirely written, dated and signed in the maker\'s own hand (article 970). The law also keeps a share of the property for the children (article 913).' },
    },
    {
      q: { es: '¿Puedo vender un bien del matrimonio sin la firma de mi pareja?', en: 'Can I sell marital property without my spouse\'s signature?' },
      a: { es: 'No. Desde la Ley 189-01, el artículo 1421 dice que ambos esposos administran los bienes de la comunidad y que para venderlos o hipotecarlos hace falta el consentimiento de los dos.', en: 'No. Since Law 189-01, article 1421 says both spouses manage community property and selling or mortgaging it needs both spouses\' consent.' },
    },
    {
      q: { es: '¿Tengo derecho a paso si mi finca no tiene salida al camino?', en: 'Do I have a right of way if my land has no access to a road?' },
      a: { es: 'Sí. El artículo 682 permite al dueño de una finca encerrada reclamar un paso por los terrenos vecinos para trabajar su propiedad, pagando una indemnización proporcional al daño que cause. Por lo regular se toma por el lado más corto hacia la vía pública (artículo 683).', en: 'Yes. Article 682 lets the owner of landlocked land claim passage across neighbouring land to work their property, paying compensation in proportion to the harm caused. As a rule it runs along the shortest way to the public road (article 683).' },
    },
  ],
  services: ['sucesion', 'contrato', 'responsabilidad-civil', 'servidumbre', 'vehiculo', 'reconocimiento-deuda', 'acuerdo-transaccional', 'confidencialidad', 'sociedad-jv', 'compraventa', 'hipoteca', 'testamento', 'particion-amigable', 'venta-bienes', 'alquiler-gestion', 'regimen-matrimonial', 'matrimonio-extranjero', 'franquicia', 'admin-propiedad', 'promesa-venta', 'bienes-fallecido', 'plan-patrimonial', 'compra-empresa', 'deportistas-artistas', 'particion-inmueble', 'nulidad-matrimonio', 'leasing', 'suministro', 'corretaje', 'eventos', 'compra-extranjeros', 'usufructo', 'emancipacion', 'bienes-menor', 'renuncia-herencia', 'impugnacion-testamento', 'donacion', 'salida-socios', 'franquicia-expansion', 'fideicomiso-testamentario', 'sucesion-internacional', 'herencia-empresa', 'negocio-digital-venta', 'terminacion-contrato', 'contratos-modelo', 'fianzas-garantias-bancarias', 'factoring', 'prescripcion-deuda', 'cartera-cobros', 'oferta-real-pago', 'san-dinero-informal', 'transferencia-error', 'consignacion', 'outsourcing', 'rent-car', 'punto-comercial', 'socio-inversionista', 'rescision-compra', 'comprador-incumplido', 'compraventa-mejora', 'alquiler-opcion-compra', 'fiador-alquiler', 'ocupante-sin-contrato', 'reclamo-administrador', 'filtraciones', 'cobro-obra', 'permuta-aporte-terreno', 'venta-simulada-prestamo', 'inmueble-hipotecado-venta', 'comision-inmobiliaria', 'estafa-inmobiliaria', 'antenas-vallas-solar', 'inmueble-pareja', 'alimentos-padres', 'acuerdo-separacion', 'proteccion-bienes-conyuge', 'vivienda-familiar', 'bienes-union-libre', 'matrimonio-religioso', 'rendicion-tutor', 'ausencia', 'herencia-digital', 'sucesion-antigua', 'particion-judicial', 'busqueda-testamento', 'testamento-extranjero', 'albacea', 'indivision', 'inventario-sellos', 'cesion-derechos-sucesorales', 'conyuge-sobreviviente', 'reserva-hereditaria', 'revocacion-donacion', 'acreedor-sucesion', 'revocacion-poder', 'abuso-poder', 'legado-benefico', 'bienes-a-nombre-tercero', 'matrimonio-por-poder', 'testamento-extranjeros', 'no-competencia-salida', 'cirugia-estetica', 'proyecto-paralizado', 'tutor-para-hijos', 'renta-vitalicia', 'muerte-por-accidente', 'fiador-garante', 'animales-mascotas', 'convenios-donaciones', 'matrimonio-civil', 'construccion', 'tutela', 'particion-divorcio', 'construccion-defectuosa', 'accidente-transito'],
  related: ['codigo-de-procedimiento-civil', 'ley-108-05-registro-inmobiliario', 'ley-140-15-notariado', 'ley-2569-impuesto-sucesoral', 'ley-1306-bis-divorcio', 'constitucion-dominicana'],
  sources: [
    { name: 'Registro Inmobiliario: Código Civil de la República Dominicana, edición de agosto de 2007 (PDF)', url: 'https://ri.gob.do/wp-content/uploads/Marco_Legal/Codigos/Codigo_Civil_RD.pdf' },
    { name: 'Registro Inmobiliario: Constitución y códigos (página que enlaza el Código Civil)', url: 'https://ri.gob.do/?page_id=785' },
    { name: 'Senado, Memoria Histórica: proyecto de Código Civil (considerandos sobre el Decreto 2213 de 1884 y la comisión de 1997)', url: 'https://memoriahistorica.senadord.gob.do/bitstreams/5c9bd581-8ee9-4be1-98be-2af3d06c3540/download' },
    { name: 'Senado, Departamento Técnico de Revisión Legislativa: opinión DETEREL 361/2017 sobre el proyecto de Código Civil', url: 'https://memoriahistorica.senadord.gob.do/bitstreams/7c2eca47-b9d5-4c0b-b699-4afb2cb3a1fd/download' },
  ],
  checked: '2026-12-20',
  fulltext: { name: 'Registro Inmobiliario (Poder Judicial)', url: 'https://ri.gob.do/wp-content/uploads/Marco_Legal/Codigos/Codigo_Civil_RD.pdf', fetched: '2026-12-20', edition: { es: 'edición de agosto de 2007, con las modificaciones anotadas hasta esa fecha', en: 'August 2007 edition, with the changes noted up to that date' }, ocr: false },
};
