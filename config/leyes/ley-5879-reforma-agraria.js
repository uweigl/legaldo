// Ley núm. 5879 de Reforma Agraria (1962), with Ley 145 (1975) on agrarian parcels. Sources at the end.
module.exports = {
  id: 'ley-5879-reforma-agraria',
  number: '5879',
  kind: 'ley',
  short: { es: 'Ley de Reforma Agraria', en: 'Agrarian Reform Law', de: 'Agrarreformgesetz' },
  official: 'Ley núm. 5879 de Reforma Agraria',
  date: '1962-04-27',
  gaceta: null,
  status: {
    code: 'modificada',
    note: {
      es: 'Sigue vigente con cambios. El que más toca a las familias es la Ley 55-97 de 1997: puso a la mujer y al hombre en igualdad y manda a dar el título a nombre de los dos. La Ley 145 de 1975 prohíbe comprar, recibir, alquilar o tomar por hipoteca las parcelas. La Ley 82-25 de 2025 derogó la vieja Ley 339 de bien de familia. Desde 2025 el Instituto Agrario Dominicano (IAD) se está reorganizando.',
      en: 'Still in force with changes. The one that matters most to families is Law 55-97 of 1997: it put women and men on an equal footing and orders the title to be issued in both names. Law 145 of 1975 forbids buying, receiving, renting or taking the parcels by mortgage. Law 82-25 of 2025 repealed the old family-home Law 339. Since 2025 the Dominican Agrarian Institute (IAD) has been under reorganisation.',
      de: 'Weiter in Kraft, mit Änderungen. Für Familien am wichtigsten ist die Ley 55-97 von 1997: Sie stellt Frauen und Männer gleich und verlangt, dass der Titel auf beide Namen ausgestellt wird. Die Ley 145 von 1975 verbietet es, die Parzellen zu kaufen, geschenkt anzunehmen, zu pachten oder über eine Hypothek zu übernehmen. Die Ley 82-25 von 2025 hob das alte Gesetz 339 über das Familiengut auf. Seit 2025 wird das Agrarinstitut IAD umgebaut.',
    },
  },
  topic: 'campo',
  summary: {
    es: 'La Ley 5879 de Reforma Agraria, explicada fácil: el IAD, las parcelas, qué puede y qué no puede hacer el parcelero y el título definitivo.',
    en: 'Agrarian Reform Law 5879 made simple: the IAD, the parcels, what a settler may and may not do with the land, and the final title.',
    de: 'Die Ley 5879 über die Agrarreform einfach erklärt: das IAD, die Parzellen, was Siedler mit dem Land tun dürfen und was nicht, und der endgültige Titel.',
  },
  intro: {
    es: 'La Ley 5879, del 27 de abril de 1962, es la ley de la reforma agraria: la que creó el Instituto Agrario Dominicano (IAD) para repartir tierra del Estado a familias campesinas. Si a usted o a sus padres les dieron una parcela del IAD, esta ley y las que la acompañan le dicen qué puede hacer con ella y qué no.',
    en: 'Law 5879 of 27 April 1962 is the agrarian reform law: it created the Dominican Agrarian Institute (IAD) to hand State land to farming families. If you or your parents were given an IAD parcel, this law and the laws around it say what you may and may not do with it.',
  },
  rights: [
    { es: 'La mujer y el hombre tienen el mismo derecho a pedir una parcela del IAD y a trabajarla.', en: 'Women and men have the same right to ask the IAD for a plot and to work it.', de: 'Frauen und Männer haben das gleiche Recht, beim IAD eine Parzelle zu beantragen und sie zu bewirtschaften.' },
    { es: 'Puede pedir el título definitivo de su parcela. Con él, su derecho queda registrado y protegido por el Estado.', en: 'You can ask for the final title to your plot. With it, your right is registered and protected by the State.' },
    { es: 'Nadie le puede comprar, alquilar ni quitar por deuda su parcela: la ley lo prohíbe y eso protege a su familia.', en: 'Nobody can buy, rent or take your plot for a debt: the law forbids it, and that protects your family.' },
    { es: 'Aunque el IAD se esté reorganizando, sus derechos como parcelero siguen en la ley.', en: 'Even while the IAD is being reorganised, your rights as a plot holder remain in the law.' },
    { es: 'Si viven en pareja, casados o no, el título definitivo sale a nombre de los dos.', en: 'If you live as a couple, married or not, the final title is issued in both names.', de: 'Leben Sie als Paar, verheiratet oder nicht, wird der endgültige Titel auf beide Namen ausgestellt.' },
    { es: 'Si muere el parcelero antes de tener el título, su familia puede seguir en la parcela y trabajarla.', en: 'If the plot holder dies before getting the title, the family can stay on the plot and work it.', de: 'Stirbt der Siedler vor Erhalt des Titels, darf die Familie auf der Parzelle bleiben und sie weiter bewirtschaften.' },
  ],
  duties: [
    { es: 'No puede vender, regalar, alquilar ni empeñar su parcela de la reforma agraria. Ese papel le puede traer problemas a los dos.', en: 'You cannot sell, give away, rent or pawn your land reform plot. That paper can bring trouble to both sides.' },
    { es: 'Para pedir el título, reúna su cédula, los papeles del IAD y pruebas de que usted vive y trabaja la parcela.', en: 'To ask for the title, gather your ID card, your IAD papers and proof that you live on and work the plot.' },
    { es: 'Si su título dice "bien de familia", pregunte antes de firmar cualquier cosa.', en: 'If your title says "family property", ask before you sign anything.' },
    { es: 'En lomas con pendiente de 60 % o más no se ara: solo se siembran frutales y árboles de madera.', en: 'On slopes of 60 % or more you may not plough: only fruit and timber trees may be planted.' },
    { es: 'No abandone la parcela ni la use para otra cosa: el IAD puede quitársela.', en: 'Do not abandon the plot or use it for something else: the IAD can take it back.', de: 'Geben Sie die Parzelle nicht auf und nutzen Sie sie nicht für anderes: Das IAD kann sie zurücknehmen.' },
  ],
  parts: [
    {
      h: { es: '¿Para qué sirve la reforma agraria?', en: 'What is the agrarian reform for?' },
      p: {
        es: 'La idea es sencilla: que la tierra produzca y que el campesino tenga dónde trabajar. La Constitución lo dice claro: es de interés social que la tierra se dedique a fines útiles y que el latifundio (las fincas enormes que nadie trabaja) vaya desapareciendo. También dice que promover la reforma agraria es un objetivo principal del Estado.\n\nPara eso la Ley 5879 creó el IAD. El IAD recibe tierras del Estado, forma asentamientos (comunidades de parceleros) y entrega a cada familia una parcela para cultivarla.',
        en: 'The idea is simple: land should produce and farmers should have somewhere to work. The Constitution says so: it is in the social interest that land be put to useful ends and that the latifundio (huge estates nobody works) gradually disappear. It also says promoting agrarian reform is a main aim of the State.\n\nFor this, Law 5879 created the IAD. The IAD receives State land, sets up settlements (communities of parcel holders) and gives each family a parcel to farm.',
      },
    },
    {
      h: { es: '¿Puedo vender, alquilar o empeñar mi parcela?', en: 'Can I sell, rent or mortgage my parcel?' },
      p: {
        es: 'Aquí está lo más importante. La Ley 145 de 1975 prohíbe a toda persona o empresa adquirir una parcela de la reforma agraria, con todo lo que tiene, por compra, donación (regalo), arrendamiento (alquiler), ejecución hipotecaria (quedarse con ella por una deuda) o usufructo (usarla y cogerse los frutos sin ser dueño).\n\nEn palabras del campo: la parcela no es para negociarla. Si un tíguere le ofrece comprarle "la mejora" o alquilarle la parcela por unos años, sepa que la ley lo prohíbe y que ese papel le puede traer problemas a los dos. La parcela se le dio para que usted y su familia la trabajen.',
        en: 'This is the key point. Law 145 of 1975 forbids any person or company from acquiring a parcel of the agrarian reform, with everything on it, by purchase, donation (gift), lease (rent), mortgage foreclosure (keeping it for a debt) or usufruct (using it and taking its fruits without owning it).\n\nIn plain words: the parcel is not for trading. If someone offers to buy "the improvements" or rent the parcel for a few years, know that the law forbids it and that paper can bring trouble to both of you. The parcel was given so that you and your family farm it.',
      },
    },
    {
      h: { es: '¿Qué es el título definitivo y por qué lo quiero?', en: 'What is the final title and why do I want it?' },
      p: {
        es: 'Muchos parceleros trabajan la tierra por años con un papel provisional del IAD. El paso grande es el título definitivo: el certificado de título a su nombre, inscrito en el Registro de Títulos. El IAD ha venido entregando títulos definitivos a parceleros en distintas provincias.\n\nCon el título, su derecho queda registrado y protegido por el Estado, como explica la Ley 108-05 de Registro Inmobiliario. Antes de pedirlo, reúna su cédula, los papeles que le dio el IAD y cualquier constancia de que usted vive y trabaja en esa parcela.',
        en: 'Many settlers farm for years with a provisional IAD paper. The big step is the final title: the certificate of title in your name, entered at the Title Registry. The IAD has been handing out final titles to settlers in several provinces.\n\nWith the title, your right is registered and protected by the State, as Law 108-05 on Real Estate Registration explains. Before asking for it, gather your ID card, the papers the IAD gave you and any proof that you live on and farm that parcel.',
      },
    },
    {
      h: { es: '¿La parcela es "bien de familia"?', en: 'Is the parcel a "family home" asset?' },
      p: {
        es: 'Por años, la antigua Ley 339 declaraba bien de familia (un bien que no se puede vender ni embargar, para proteger a la familia) las parcelas que el IAD transfería de forma definitiva a los agricultores. En 2025, la Ley 82-25 sobre Bien de Familia derogó esa Ley 339 y puso reglas nuevas.\n\nLa Ley 82-25 permite pedir al Registro de Títulos que quite la anotación de bien de familia en ciertos inmuebles transferidos por el Estado, pero no cuando se trata de asentamientos de la reforma agraria, salvo que la institución certifique otra cosa. Si su título dice "bien de familia", pregunte antes de firmar cualquier cosa.',
        en: 'For years, the old Law 339 declared as a family-home asset (one that cannot be sold or seized, to protect the family) the parcels the IAD transferred for good to farmers. In 2025, Law 82-25 on Family Homes repealed Law 339 and set new rules.\n\nLaw 82-25 lets owners ask the Title Registry to remove the family-home note on certain properties transferred by the State, but not for agrarian reform settlements unless the institution certifies otherwise. If your title says "bien de familia", ask before you sign anything.',
      },
    },
    {
      h: { es: '¿Qué está pasando con el IAD?', en: 'What is happening to the IAD?', de: 'Was passiert mit dem IAD?' },
      p: {
        es: 'En marzo de 2025 el Decreto 115-25, cambiado por el Decreto 209-25 de abril, puso como prioridad nacional relanzar la reforma agraria y mandó a planificar la reorganización del IAD.\n\nSegún el Gobierno, desde el 1 de enero de 2026 el Ministerio de Agricultura se encarga del apoyo para producir: asistencia técnica, maquinaria, caminos, servicios sociales y ayuda para conseguir préstamos. El INDRHI se encarga de los pozos y las bombas.\n\nEl IAD sigue con lo suyo: la reforma agraria y los títulos de las parcelas. El Gobierno dijo que los derechos de los parceleros quedan protegidos.\n\nEn la práctica: para el título, vaya al IAD. Para una máquina o un técnico, pregunte en Agricultura.',
        en: 'In March 2025 Decree 115-25, amended by Decree 209-25 in April, made relaunching the agrarian reform a national priority and ordered a plan to reorganise the IAD.\n\nAccording to the Government, since 1 January 2026 the Ministry of Agriculture has handled production support: technical help, machinery, roads, social services and help getting loans. INDRHI looks after wells and pumps.\n\nThe IAD keeps its own work: the agrarian reform and the titles to the plots. The Government said plot holders’ rights remain protected.\n\nIn practice: for the title, go to the IAD. For a machine or a technician, ask at Agriculture.',
        de: 'Im März 2025 erklärte das Dekret 115-25, geändert durch das Dekret 209-25 vom April, den Neustart der Agrarreform zur nationalen Priorität und ordnete einen Plan für den Umbau des IAD an.\n\nNach Angaben der Regierung ist seit dem 1. Januar 2026 das Landwirtschaftsministerium für die Hilfe beim Produzieren zuständig: technische Beratung, Maschinen, Wege, soziale Dienste und Hilfe bei Krediten. Das INDRHI kümmert sich um Brunnen und Pumpen.\n\nDas IAD behält seine eigene Aufgabe: die Agrarreform und die Titel der Parzellen. Die Regierung sagte, die Rechte der Siedler blieben geschützt.\n\nPraktisch heißt das: Für den Titel gehen Sie zum IAD. Für eine Maschine oder einen Techniker fragen Sie beim Landwirtschaftsministerium.',
      },
    },
    {
      h: { es: 'La tierra en lomas muy empinadas', en: 'Land on very steep hills' },
      p: {
        es: 'La Ley 64-00 de Medio Ambiente cuida los suelos. En terrenos de montaña con pendiente de 60 % o más prohíbe el arado y las labores que aumentan la erosión, y solo permite plantaciones permanentes de frutales y árboles maderables. Además dice que a esos suelos no se les aplican las leyes de reforma agraria ni pueden ser objeto de nuevos asentamientos.\n\nY los asentamientos rurales hechos según las leyes de reforma agraria están en la lista de proyectos que necesitan evaluación de impacto ambiental. La tierra se reparte, pero cuidando el agua y el monte.',
        en: 'Environment Law 64-00 protects soils. On mountain land with a slope of 60% or more it forbids ploughing and work that increases erosion, and allows only permanent fruit and timber trees. It also says the agrarian reform laws do not apply to those soils and no new settlements may be placed there.\n\nRural settlements made under the agrarian reform laws are also on the list of projects that need an environmental impact assessment. Land is shared out, but caring for water and forest.',
      },
    },
    {
      h: { es: '¿A nombre de quién sale la parcela?', en: 'In whose name is the parcel?', de: 'Auf wessen Namen läuft die Parzelle?' },
      p: {
        es: 'La ley vieja solo pensaba en el hombre. En 1997 la Ley 55-97 cambió eso.\n\nHoy la ley habla de «unidad familiar»: el esposo y la esposa, o la pareja que vive junta sin casarse, y los hijos de los dos que trabajan la parcela. Los dos la representan juntos.\n\nPor eso el título definitivo sale a nombre de los dos. Si en la familia hay uno solo, sale a nombre de esa persona.\n\nPara pedir una parcela, la ley pide dos cosas. Una es comprometerse a trabajarla con la ayuda de la familia. La otra es no tener más tierras ni ingresos, o que no alcancen para vivir. Las parcelas se reparten por rifa entre quienes cumplen.',
        en: 'The old law only thought of men. In 1997 Law 55-97 changed that.\n\nToday the law speaks of a "family unit": husband and wife, or a couple living together unmarried, and their children who work the plot. The two represent it together.\n\nThat is why the final title is issued in both names. If the family has only one head, it is issued to that person.\n\nTo ask for a plot, the law sets two conditions. One is to commit to working it with the family’s help. The other is to have no other land or income, or not enough to live on. Plots are shared out by raffle among those who qualify.',
        de: 'Das alte Gesetz dachte nur an den Mann. 1997 änderte das die Ley 55-97.\n\nHeute spricht das Gesetz von der „Familieneinheit“: Ehemann und Ehefrau oder das unverheiratet zusammenlebende Paar und die gemeinsamen Kinder, die auf der Parzelle arbeiten. Beide vertreten sie gemeinsam.\n\nDeshalb wird der endgültige Titel auf beide Namen ausgestellt. Gibt es in der Familie nur eine Person, wird er auf sie ausgestellt.\n\nWer eine Parzelle beantragt, muss zwei Dinge erfüllen: sich verpflichten, sie mit Hilfe der Familie zu bewirtschaften, und kein anderes Land oder Einkommen haben, oder keines, das zum Leben reicht. Unter denen, die das erfüllen, werden die Parzellen verlost.',
      },
    },
    {
      h: { es: '¿Me pueden quitar la parcela?', en: 'Can my parcel be taken away?', de: 'Kann man mir die Parzelle wegnehmen?' },
      p: {
        es: 'Sí, pero no de un día para otro. El IAD puede terminar el contrato si usted abandona la parcela o a la familia sin razón, o si la descuida tanto que la destruye.\n\nPrimero le tiene que avisar con un acto de alguacil (un aviso oficial que le entregan en la mano). Desde ese aviso usted tiene dos meses para corregir el problema.\n\nSi aun así se la quitan, le deben pagar lo que valen la parcela y las mejoras, menos lo que usted deba al IAD o al Estado.\n\nSi uno de los dos se va y deja la finca, el IAD puede pasarla a la pareja que se quedó trabajándola, o a un hijo que pueda con ella.\n\nY ojo con las deudas: lo que usted deba a un particular por semillas, equipos o animales no se puede garantizar con la finca, salvo que el IAD lo autorice antes.',
        en: 'Yes, but not overnight. The IAD can end the contract if you abandon the plot or the family without good reason, or neglect it so badly that it is ruined.\n\nFirst it must notify you through a bailiff (an official notice delivered to you). From that notice you have two months to put things right.\n\nIf it still takes the plot, it must pay you what the plot and improvements are worth, minus what you owe the IAD or the State.\n\nIf one of the couple leaves the farm, the IAD can give it to the partner who stayed and works it, or to a child who is able to.\n\nWatch out for debts: what you owe a private person for seed, equipment or animals cannot be secured on the farm unless the IAD authorises it first.',
        de: 'Ja, aber nicht von heute auf morgen. Das IAD kann den Vertrag beenden, wenn Sie die Parzelle oder die Familie ohne Grund verlassen oder die Parzelle so vernachlässigen, dass sie verfällt.\n\nZuerst muss es Sie über einen Gerichtsvollzieher (alguacil) benachrichtigen. Ab dann haben Sie zwei Monate, um das Problem zu beheben.\n\nWird sie Ihnen trotzdem genommen, muss man Ihnen den Wert der Parzelle und der Verbesserungen zahlen, abzüglich Ihrer Schulden beim IAD oder beim Staat.\n\nVerlässt einer der beiden den Hof, kann das IAD ihn dem Partner geben, der geblieben ist und ihn bewirtschaftet, oder einem Kind, das dazu fähig ist.\n\nVorsicht bei Schulden: Was Sie einer Privatperson für Saatgut, Geräte oder Tiere schulden, darf nicht mit dem Hof gesichert werden, außer das IAD hat es vorher erlaubt.',
      },
    },
  ],
  story: {
    es: 'Don Ramón recibió una parcela del IAD en Mao hace más de treinta años y la ha sembrado de arroz con sus hijos. Un comprador del pueblo le ofreció dinero en efectivo por "la mejora" y un papel firmado ante un notario. Su nieta, que estudia en Santiago, le leyó en el teléfono lo que dice la Ley 145: nadie puede comprar, alquilar ni quedarse con una parcela de la reforma agraria. Don Ramón dijo que no, guardó su carpeta de papeles del IAD y fue a la oficina a preguntar cómo sacar el título definitivo a su nombre. "La tierra que me dieron para trabajar, la trabajo yo", le dijo al comprador.',
    en: 'Don Ramón received an IAD parcel in Mao more than thirty years ago and has grown rice on it with his sons. A buyer from town offered him cash for "the improvements" and a paper signed before a notary. His granddaughter, who studies in Santiago, read him on her phone what Law 145 says: nobody may buy, rent or keep a parcel of the agrarian reform. Don Ramón said no, put away his folder of IAD papers and went to the office to ask how to get the final title in his name. "The land they gave me to work, I work," he told the buyer.',
  },
  history: [
    { year: '1962', es: 'Se promulga la Ley 5879, el 27 de abril. Crea el Instituto Agrario Dominicano (IAD) para repartir tierra del Estado a familias campesinas y que la tierra produzca.', en: 'Law 5879 is enacted on 27 April. It creates the Dominican Agrarian Institute (IAD) to hand out State land to farming families so the land produces.' },
    { year: '1975', es: 'La Ley 145 cierra la puerta a los negocios con las parcelas: nadie las puede comprar, recibir de regalo, alquilar ni quedarse con ellas por una deuda.', en: 'Law 145 shuts the door on deals over the plots: no one may buy them, receive them as gifts, rent them or take them for a debt.' },
    { year: '1997', es: 'La Ley 55-97 reconoce a la mujer del campo: puede recibir parcela igual que el hombre, y el título de la pareja sale a nombre de los dos.', en: 'Law 55-97 recognises rural women: they can receive a plot just like men, and a couple’s title is issued in both names.', de: 'Die Ley 55-97 erkennt die Frauen auf dem Land an: Sie können wie Männer eine Parzelle erhalten, und der Titel eines Paares läuft auf beide Namen.' },
    { year: '2025', es: 'La Ley 82-25 deroga la vieja Ley 339 de bien de familia. Ese año, dos decretos declaran prioridad nacional relanzar la reforma agraria y ordenan reorganizar el IAD.', en: 'Law 82-25 repeals the old Law 339 on family property. That year two decrees make relaunching land reform a national priority and order the IAD reorganised.' },
    { year: '2026', es: 'Desde el 1 de enero, Agricultura asume el apoyo a la producción de los asentamientos. El IAD sigue con la reforma y los títulos.', en: 'From 1 January the Agriculture Ministry takes over production support for the settlements. The IAD keeps the reform and the titles.', de: 'Ab dem 1. Januar übernimmt das Landwirtschaftsministerium die Hilfe beim Produzieren in den Siedlungen. Das IAD behält die Reform und die Titel.' },
  ],
  quiz: [
    { q: { es: 'Si al parcelero le hace falta dinero, puede vender su parcela del IAD con un papel ante notario.', en: 'If a land-reform farmer needs money, they can sell their IAD plot with a paper signed before a notary.' }, true: false, a: { es: 'Falso. La Ley 145 de 1975 prohíbe comprar, alquilar, recibir o quitar por deuda una parcela de la reforma agraria. Ese papel le puede traer problemas a los dos.', en: 'False. Law 145 of 1975 bans buying, renting, receiving or taking for debt a land-reform plot. That paper can bring trouble to both sides.' } },
    { q: { es: 'Con el título definitivo, su derecho a la parcela queda registrado y protegido por el Estado.', en: 'With the final title, your right to the plot is registered and protected by the State.' }, true: true, a: { es: 'Cierto. Por eso conviene pedirlo: se pide al IAD y se inscribe en el Registro de Títulos.', en: 'True. That is why it pays to ask for it: you request it from the IAD and it is recorded at the Title Registry.' } },
    { q: { es: 'En una loma muy empinada, de 60 % o más, se puede arar para sembrar víveres.', en: 'On a very steep hillside, 60% or more, you can plough to grow food crops.' }, true: false, a: { es: 'Falso. Ahí no se ara: la Ley 64-00 solo permite frutales y árboles de madera, para que la tierra no se lave.', en: 'False. You don’t plough there: Law 64-00 only allows fruit and timber trees, so the soil doesn’t wash away.' } },
  ],
  joke: {
    es: 'El compadre quería alquilar la parcela "por un chin de tiempo". Don Ramón le contestó: "Compadre, la ley dice que no, y el arroz dice que tampoco".',
    en: 'A friend wanted to rent the parcel "just for a little while" (un chin, Dominican for a tiny bit). Don Ramón answered: "Compadre, the law says no, and the rice says no too."',
  },
  articles: [
    { n: '14', ley: 'otra', es: 'Ley 55-97, nuevo artículo 14 de la Ley 5879: La unidad familiar son los cónyuges o convivientes y los hijos de ambos que trabajan la parcela. La pareja la representa junta; si uno muere, quien sobrevive.', en: 'Law 55-97, new article 14 of Law 5879: The family unit is the spouses or partners and their children who work the plot. The couple represents it jointly; if one dies, the survivor does.', de: 'Ley 55-97, neuer Artikel 14 der Ley 5879: Die Familieneinheit sind die Eheleute oder Lebenspartner und ihre gemeinsamen Kinder, die auf der Parzelle arbeiten. Das Paar vertritt sie gemeinsam; stirbt einer, der Überlebende.' },
    { n: '39', ley: 'otra', es: 'Ley 55-97, nuevo artículo 39 de la Ley 5879: Hasta tener el dominio completo, no se puede vender, arrendar, hipotecar ni gravar la parcela sin permiso previo y por escrito del IAD. El título de una pareja sale a nombre de los dos.', en: 'Law 55-97, new article 39 of Law 5879: Until full ownership is obtained, the plot may not be sold, leased, mortgaged or encumbered without the IAD’s prior written consent. A couple’s title is issued in both names.', de: 'Ley 55-97, neuer Artikel 39 der Ley 5879: Bis zum vollen Eigentum darf die Parzelle ohne vorherige schriftliche Zustimmung des IAD nicht verkauft, verpachtet, verpfändet oder belastet werden. Der Titel eines Paares läuft auf beide Namen.' },
    { n: '42', ley: 'otra', es: 'Ley 55-97, nuevo artículo 42 de la Ley 5879: Si el parcelero muere antes del título, la familia sigue en la parcela y cumple el contrato. Si no se ponen de acuerdo, el IAD puede recuperarla y pagarles su valor, menos las deudas con el Estado.', en: 'Law 55-97, new article 42 of Law 5879: If the plot holder dies before the title, the family stays and fulfils the contract. If they cannot agree, the IAD may recover the plot and pay them its value, less debts to the State.', de: 'Ley 55-97, neuer Artikel 42 der Ley 5879: Stirbt der Siedler vor dem Titel, bleibt die Familie und erfüllt den Vertrag. Einigt sie sich nicht, kann das IAD die Parzelle zurücknehmen und ihr den Wert abzüglich der Schulden beim Staat zahlen.' },
    { n: '44', ley: 'otra', es: 'Ley 55-97, nuevo artículo 44 de la Ley 5879: Antes de quitar una parcela, el IAD avisa por acto de alguacil y da dos meses. Si la quita, paga el valor de la parcela y las mejoras, menos las deudas.', en: 'Law 55-97, new article 44 of Law 5879: Before taking a plot back, the IAD gives notice through a bailiff and allows two months. If it takes the plot, it pays the value of plot and improvements, less debts.', de: 'Ley 55-97, neuer Artikel 44 der Ley 5879: Bevor das IAD eine Parzelle zurücknimmt, benachrichtigt es per Gerichtsvollzieher und gibt zwei Monate Zeit. Nimmt es sie zurück, zahlt es den Wert samt Verbesserungen, abzüglich der Schulden.' },
    { n: '1', ley: 'otra', es: 'Ley 145 de 1975, artículo 1: prohíbe a toda persona o empresa adquirir por compra, donación, arrendamiento, ejecución hipotecaria o usufructo las parcelas asignadas a agricultores por la reforma agraria, con sus accesorios.', en: 'Law 145 of 1975, article 1: forbids any person or company from acquiring by purchase, donation, lease, mortgage foreclosure or usufruct the parcels given to farmers by the agrarian reform, with their fixtures.' },
    { n: '122', ley: 'ley-64-00-medio-ambiente', es: 'Ley 64-00, artículo 122: en suelos de montaña con pendiente de 60 % o más no se aplican las leyes de reforma agraria ni se permiten nuevos asentamientos.', en: 'Law 64-00, article 122: on mountain soils with a slope of 60% or more the agrarian reform laws do not apply and no new settlements are allowed.' },
  ],
  faq: [
    {
      q: { es: '¿Puedo vender mi parcela del IAD?', en: 'Can I sell my IAD parcel?' },
      a: { es: 'La Ley 145 de 1975 prohíbe que cualquier persona o empresa adquiera por compra, donación, alquiler, hipoteca o usufructo una parcela asignada por la reforma agraria. Antes de firmar cualquier papel, consulte con un abogado de Juris.', en: 'Law 145 of 1975 forbids any person or company from acquiring by purchase, gift, lease, mortgage or usufruct a parcel given by the agrarian reform. Before signing any paper, talk to a Juris lawyer.' },
    },
    {
      q: { es: '¿Qué es el IAD?', en: 'What is the IAD?' },
      a: { es: 'El Instituto Agrario Dominicano, creado por la Ley 5879 de 1962 para hacer la reforma agraria: recibe tierras del Estado, forma asentamientos y entrega parcelas a familias campesinas. Desde 2025 está en un proceso de fusión y reorganización ordenado por decreto.', en: 'The Dominican Agrarian Institute, created by Law 5879 of 1962 to carry out the agrarian reform: it receives State land, sets up settlements and gives parcels to farming families. Since 2025 it is in a merger and reorganisation process ordered by decree.' },
    },
    {
      q: { es: '¿Cómo saco el título definitivo de mi parcela?', en: 'How do I get the final title to my parcel?' },
      a: { es: 'Se pide al IAD, que es quien transfiere la parcela, y luego se inscribe en el Registro de Títulos. Reúna su cédula, los papeles del IAD y pruebas de que usted ocupa y trabaja la parcela.', en: 'You ask the IAD, which transfers the parcel, and the transfer is then entered at the Title Registry. Gather your ID card, the IAD papers and proof that you occupy and farm the parcel.' },
    },
    {
      q: { es: '¿Qué pasa con la parcela si muere el parcelero?', en: 'What happens to the parcel if the settler dies?', de: 'Was geschieht mit der Parzelle, wenn der Siedler stirbt?' },
      a: { es: 'Si todavía no había título definitivo, la pareja y los hijos que trabajan la parcela pueden seguir en ella y cumplir el contrato. Si no se ponen de acuerdo, el IAD puede recuperarla y pagarles lo que vale, menos las deudas con el Estado. Si ya había título, hay que hacer la determinación de herederos en la Jurisdicción Inmobiliaria.', en: 'If there was no final title yet, the partner and the children who work the plot can stay on it and carry on with the contract. If they cannot agree, the IAD can take it back and pay them its value, minus debts to the State. If there was already a title, the heirs must be established before the Land Courts.', de: 'Gab es noch keinen endgültigen Titel, dürfen der Partner und die mitarbeitenden Kinder bleiben und den Vertrag fortführen. Einigen sie sich nicht, kann das IAD die Parzelle zurücknehmen und ihnen den Wert abzüglich der Schulden beim Staat zahlen. Gab es schon einen Titel, müssen die Erben vor der Jurisdicción Inmobiliaria festgestellt werden.' },
    },
    {
      q: { es: '¿El IAD desapareció?', en: 'Has the IAD been abolished?', de: 'Gibt es das IAD noch?' },
      a: { es: 'No. Según el Gobierno, desde el 1 de enero de 2026 Agricultura lleva la asistencia técnica, las máquinas y el apoyo para producir. El IAD sigue a cargo de la reforma agraria y de los títulos.', en: 'No. According to the Government, since 1 January 2026 the Agriculture Ministry has handled technical help, machinery and production support. The IAD is still in charge of the agrarian reform and the titles.', de: 'Ja. Nach Angaben der Regierung kümmert sich seit dem 1. Januar 2026 das Landwirtschaftsministerium um Beratung, Maschinen und Hilfe beim Produzieren. Das IAD bleibt für die Agrarreform und die Titel zuständig.' },
    },
    {
      q: { es: '¿El título de la parcela sale a nombre de los dos?', en: 'Is the parcel title issued in both names?', de: 'Wird der Titel der Parzelle auf beide Namen ausgestellt?' },
      a: { es: 'Sí, si son pareja, casados o no. El artículo 39 de la Ley 5879, como lo cambió la Ley 55-97, manda a poner el título a nombre de los dos. Si la familia tiene una sola cabeza, sale a nombre de esa persona.', en: 'Yes, if you are a couple, married or not. Article 39 of Law 5879, as changed by Law 55-97, orders the title to be issued in both names. If the family has only one head, it goes to that person.', de: 'Ja, wenn Sie ein Paar sind, verheiratet oder nicht. Artikel 39 der Ley 5879 in der Fassung der Ley 55-97 verlangt den Titel auf beide Namen. Steht der Familie nur eine Person vor, läuft er auf sie.' },
    },
  ],
  services: ['parceleros-iad', 'titulacion-estado'],
  related: ['ley-108-05-registro-inmobiliario', 'ley-6186-fomento-agricola', 'ley-64-00-medio-ambiente', 'constitucion-dominicana', 'ley-5852-dominio-de-aguas'],
  sources: [
    { name: 'Consultoría Jurídica del Poder Ejecutivo: Ley núm. 145 de 1975 sobre parcelas de la reforma agraria (PDF)', url: 'https://consultoria.gov.do/api/document/3303818' },
    { name: 'Registro Inmobiliario: Ley núm. 82-25 sobre Bien de Familia, G. O. 11211 (PDF)', url: 'https://ri.gob.do/wp-content/uploads/2026/10/Ley-n%C3%BAm.-82-25-sobre-Bien-de-Familia.pdf' },
    { name: 'Consultoría Jurídica del Poder Ejecutivo: Decreto núm. 315-26 (cita los decretos 115-25 y 209-25 sobre el IAD) (PDF)', url: 'https://www.consultoria.gov.do/api/document/3404856' },
    { name: 'Consultoría Jurídica del Poder Ejecutivo: Constitución de la República Dominicana 2024, art. 51 (PDF)', url: 'https://www.consultoria.gov.do/uploads/1786127298458-819263307.pdf' },
    { name: 'Registro Inmobiliario: Ley núm. 64-00 General sobre Medio Ambiente y Recursos Naturales (PDF)', url: 'https://ri.gob.do/wp-content/uploads/Marco_Legal/Leyes/Ley_64-00.pdf' },
    { name: 'Registro Inmobiliario: Ley núm. 108-05 de Registro Inmobiliario (PDF)', url: 'https://ri.gob.do/wp-content/uploads/Marco_Legal/Leyes/Ley_108-05.pdf' },
    { name: 'Acento: recorte al presupuesto del IAD en 2026 (agosto de 2026)', url: 'https://acento.com.do/actualidad/fp-denuncia-recorte-de-casi-rd1500-millones-al-iad-quien-paga-el-costo-del-campo-dominicano-9741520.html' },
    { name: 'Acento: el IAD y la entrega de títulos definitivos a parceleros (2022)', url: 'https://acento.com.do/actualidad/iad-saneara-tierras-y-otorgara-titulos-definitivos-a-parceleros-de-ramon-santana-9042558.html' },
    { name: 'Biblioteca del Congreso Nacional: Ley núm. 55-97 que modifica la Ley 5879 (Gaceta Oficial, tomo de 1997, páginas 11 a 18 de la edición, PDF)', url: 'https://bibliotecadelcongreso.gob.do/gaceta/Gaceta_oficial_1997.pdf' },
    { name: 'Presidencia de la República: el IAD inicia su reorganización institucional (Resolución 01/2025)', url: 'https://presidencia.gob.do/noticias/iad-inicia-reorganizacion-institucional-para-consolidar-la-reforma-agraria' },
  ],
  checked: '2026-12-23',
  fulltext: { name: 'Biblioteca del Congreso Nacional (Colección de Leyes, Decretos y Resoluciones, 1962)', url: 'https://bibliotecadelcongreso.gob.do/leyes/1962_Tomo1.pdf', fetched: '2026-12-20', edition: { es: 'texto original de 1962 (páginas 302–320 del tomo), sin las modificaciones posteriores', en: 'original 1962 text (pages 302–320 of the volume), without later changes' }, ocr: true, checkedBy: 'Claude (IA), cotejado con el escaneo a pedido de la firma, 2026-12-20', page: 305 },
};
