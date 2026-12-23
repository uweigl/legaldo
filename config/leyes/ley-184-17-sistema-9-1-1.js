// Ley núm. 184-17, the national emergency number 9-1-1. Every article was read in the Gaceta Oficial text (G. O. 10889,
// 2017 volume of the Biblioteca del Congreso). The new Penal Code (Ley 74-25, art. 157) also punishes blocking an
// ambulance; its arts. 391-392 keep special laws except where they contradict it. Coverage follows the Presidency's note
// of 4 July 2026.
module.exports = {
  id: 'ley-184-17-sistema-9-1-1',
  number: '184-17',
  kind: 'ley',
  short: { es: 'Ley del Sistema 9-1-1', en: '9-1-1 Emergency System Law', de: 'Gesetz über den Notruf 9-1-1' },
  official: 'Ley núm. 184-17 que establece el Sistema Nacional de Atención a Emergencias y Seguridad 9-1-1. Deroga las leyes núms. 102-13 y 140-13',
  date: '2017-07-24',
  gaceta: 'G. O. núm. 10889',
  status: {
    code: 'vigente',
    note: {
      es: 'Vigente. Reemplazó la Ley 140-13 del 9-1-1 y la Ley 102-13 de cámaras de seguridad. Desde agosto de 2026, el nuevo Código Penal (Ley 74-25, artículo 157) también castiga a quien estorba una ambulancia u otro vehículo de socorro.',
      en: 'In force. It replaced Law 140-13 on 9-1-1 and Law 102-13 on security cameras. Since August 2026 the new Penal Code (Law 74-25, article 157) also punishes anyone who blocks an ambulance or other rescue vehicle.',
    },
  },
  topic: 'salud',
  summary: {
    es: 'La Ley 184-17 del 9-1-1 explicada fácil: llamar es gratis a toda hora, qué trato le deben, qué pasa por una llamada falsa y las cámaras en la calle.',
    en: 'Law 184-17 on 9-1-1 made simple: calls are free at any hour, how you must be treated, what a false call costs, and street cameras.',
    de: 'Das Gesetz 184-17 zum Notruf 9-1-1 einfach erklärt: kostenlos rund um die Uhr, Ihre Rechte, Strafen für falsche Notrufe und Kameras im öffentlichen Raum.',
  },
  intro: {
    es: 'Un solo número para pedir ayuda: 9-1-1. Esta ley pone las reglas de ese servicio. Dice qué le deben a usted cuando llama y qué se le pide a cambio. También castiga las llamadas falsas y pone reglas a las cámaras de seguridad que miran la calle.',
    en: 'One number to ask for help: 9-1-1. This law sets the rules for that service. It says what you are owed when you call and what is asked of you in return. It also punishes false calls and sets rules for security cameras that look onto the street.',
  },
  rights: [
    { es: 'Puede llamar al 9-1-1 gratis, a cualquier hora del día o de la noche, todos los días.', en: 'You can call 9-1-1 free of charge, at any hour of the day or night, every day.', de: 'Sie können den Notruf 9-1-1 kostenlos anrufen, jeden Tag und rund um die Uhr.' },
    { es: 'Tienen que atenderle con respeto, sin importar su dinero, su color, su edad, su país ni su religión.', en: 'You must be treated with respect, whatever your money, colour, age, country or religion.' },
    { es: 'Le toca una respuesta pronta, adecuada y a tiempo.', en: 'You are owed a prompt, suitable and timely response.' },
    { es: 'Puede pedir ayuda en español o en inglés.', en: 'You can ask for help in Spanish or in English.' },
    { es: 'Si vive con una discapacidad, el sistema debe tener otras formas para que usted pida ayuda.', en: 'If you live with a disability, the system must have other ways for you to ask for help.' },
    { es: 'Puede quejarse si le dieron mal servicio, y sus datos personales tienen que estar protegidos.', en: 'You can complain if the service was poor, and your personal data must be protected.' },
  ],
  duties: [
    { es: 'Llame solo por una emergencia de verdad: una falsa puede costarle de tres a seis meses de prisión y una multa.', en: 'Call only for a real emergency: a false one can cost you three to six months in prison and a fine.' },
    { es: 'Diga lo que pasa completo y con precisión, y hable con respeto.', en: 'Say what is happening fully and precisely, and speak with respect.' },
    { es: 'Dé paso a la ambulancia, a los bomberos y a la patrulla, y déjelos entrar a donde está la emergencia.', en: 'Make way for the ambulance, the firefighters and the patrol, and let them in where the emergency is.' },
    { es: 'Cuide que los niños a su cargo no jueguen con el 9-1-1.', en: 'Make sure the children in your care do not play with 9-1-1.' },
    { es: 'Si su cámara de seguridad graba la calle, tiene que avisarlo al 9-1-1 para que la registren.', en: 'If your security camera records the street, you must notify 9-1-1 so it is registered.' },
  ],
  parts: [
    {
      h: { es: '¿Para qué puedo llamar al 9-1-1?', en: 'What can I call 9-1-1 for?' },
      p: {
        es: 'Para una emergencia. La ley la explica así: algo urgente que pone en peligro la vida, la libertad, la seguridad o los bienes de alguien, y que pide ayuda en el momento.\n\nPor ejemplo: un choque con heridos, un fuego, un robo que está pasando, un vecino que no respira.\n\nLa llamada es gratis. El servicio trabaja las 24 horas, los siete días de la semana.\n\nNo es para pedir un número de teléfono ni para averiguar un trámite. Mientras usted ocupa la línea, otra persona puede estar esperando.',
        en: 'For an emergency. The law explains it this way: something urgent that puts someone\'s life, freedom, safety or property in danger and needs help right then.\n\nFor example: a crash with injured people, a fire, a robbery under way, a neighbour who is not breathing.\n\nThe call is free. The service works 24 hours a day, seven days a week.\n\nIt is not for asking for a phone number or looking into paperwork. While you hold the line, someone else may be waiting.',
      },
    },
    {
      h: { es: '¿Quién viene cuando llamo?', en: 'Who comes when I call?' },
      p: {
        es: 'Depende de lo que pase. El 9-1-1 recibe la llamada y le pasa el caso a quien toca. La ley menciona a la Policía Nacional, los bomberos, las ambulancias de Salud Pública, la Cruz Roja, la Defensa Civil, la Digesett, el Ministerio Público, el Ministerio de Defensa y las empresas de luz.\n\nQuien llega debe mirar qué pasa y hacer lo necesario para salvar vidas y bienes.\n\nDespués levanta un acta. Es un papel que dice el lugar, la hora, quiénes estaban y qué se hizo. Esa acta vale como cierta mientras nadie pruebe lo contrario. Puede servirle más tarde, por ejemplo, para reclamar por un choque.',
        en: 'It depends on what is happening. 9-1-1 takes the call and passes the case to the right body. The law mentions the National Police, the fire brigades, the Public Health ambulances, the Red Cross, Civil Defence, Digesett (traffic police), the Public Prosecutor, the Ministry of Defence and the electricity companies.\n\nWhoever arrives must assess the situation and do what is needed to save lives and property.\n\nThey then write a record. It states the place, the time, who was there and what was done. That record is taken as true until someone proves otherwise. It may help you later, for example to claim over a crash.',
      },
    },
    {
      h: { es: '¿Cómo tienen que tratarme?', en: 'How must I be treated?' },
      p: {
        es: 'Con respeto y con buen trato. La ley no permite que le atiendan peor por su dinero, su color, su edad, su lengua, su país, su religión o sus ideas.\n\nLe deben una respuesta pronta y a tiempo. También le deben orientación sobre cómo usar bien el servicio.\n\nLo que usted cuente es reservado. El personal firma un compromiso de guardar el secreto.\n\nAl llamar, usted acepta que el 9-1-1 vea desde dónde llama. Eso ayuda a encontrarle.\n\nSi le atendieron mal, tiene derecho a decirlo y a quejarse. La ley también le pide avisar si un empleado se porta mal.',
        en: 'With respect and courtesy. The law does not allow worse treatment because of your money, colour, age, language, country, religion or ideas.\n\nYou are owed a prompt and timely response. You are also owed guidance on how to use the service well.\n\nWhat you tell them is confidential. The staff sign a commitment to keep it secret.\n\nBy calling, you agree that 9-1-1 may see where you are calling from. That helps them find you.\n\nIf you were treated badly, you have the right to say so and complain. The law also asks you to report staff who behave badly.',
      },
    },
    {
      h: { es: '¿Qué me puede pasar por una llamada falsa?', en: 'What can happen to me for a false call?' },
      p: {
        es: 'La ley mira qué tan grave fue. Las multas se cuentan en salarios mínimos del sector público.\n\nMolestar, decir obscenidades o llamar y quedarse callado: de uno a cinco salarios de multa y una charla obligatoria. Si lo repite, el doble.\n\nReportar una emergencia que no existe: de tres a seis meses de prisión y de cuatro a diez salarios de multa. Si lo vuelve a hacer dentro de seis meses, la prisión sube: de seis meses a un año.\n\nSi por esa mentira la ambulancia choca y hay heridos o daños graves, la prisión va de uno a tres años.',
        en: 'The law looks at how serious it was. Fines are counted in public-sector minimum wages.\n\nPestering, saying obscene things or calling and staying silent: a fine of one to five wages and a compulsory talk. If repeated, double.\n\nReporting an emergency that does not exist: three to six months in prison and a fine of four to ten wages. If you do it again within six months, prison goes up: six months to a year.\n\nIf because of that lie the ambulance crashes and there are injuries or serious damage, prison runs from one to three years.',
      },
    },
    {
      h: { es: '¿Y si no dejo pasar la ambulancia?', en: 'And if I don\'t let the ambulance through?' },
      p: {
        es: 'Hay multa aunque sea por descuido: de uno a tres salarios mínimos del sector público.\n\nSi alguien la tranca a propósito, y por eso se pierde una vida, esta ley manda de diez a veinte años de prisión.\n\nEl nuevo Código Penal también castiga a quien tranca una ambulancia a propósito. Y habla de otra maña muy nuestra: irse pegado detrás de ella para ganar camino. Quien la persigue de forma temeraria paga multa. Si causa un accidente, puede ir preso.\n\nAgredir al personal del 9-1-1 o dañar sus equipos trae de dos a cinco años de prisión y una multa.',
        en: 'There is a fine even if it was carelessness: one to three public-sector minimum wages.\n\nIf someone blocks it on purpose and a life is lost because of it, this law sets ten to twenty years in prison.\n\nThe new Penal Code also punishes anyone who blocks an ambulance on purpose. And it covers another habit of ours: tailing it closely to get ahead in traffic. Anyone who chases it recklessly pays a fine. If they cause an accident, they can go to prison.\n\nAssaulting 9-1-1 staff or damaging their equipment brings two to five years in prison and a fine.',
      },
    },
    {
      h: { es: '¿Qué dice de las cámaras en la calle?', en: 'What does it say about street cameras?' },
      p: {
        es: 'El 9-1-1 maneja cámaras en calles y lugares públicos. En los sitios comunes debe haber un letrero que avise que están ahí.\n\nEstá prohibido poner cámaras donde se daña la intimidad: baños, vestidores y habitaciones.\n\nLas imágenes de la calle se guardan seis meses. El Ministerio Público puede alargar ese tiempo hasta seis meses más, y un juez también, si alguien las necesita. Por eso, si le chocaron o le robaron, muévase rápido.\n\nEsas imágenes no se le entregan a cualquiera. Copiarlas o pasarlas para otro uso se castiga con prisión.\n\nSi la cámara de su casa o negocio graba la calle, avíselo al 9-1-1 para que la registren.',
        en: '9-1-1 runs cameras in streets and public places. In ordinary places there must be a sign warning that they are there.\n\nCameras are forbidden where they harm privacy: bathrooms, changing rooms and bedrooms.\n\nStreet footage is kept for six months. The Public Prosecutor can extend that by up to six more months, and so can a judge, if someone needs it. So if you were hit or robbed, move quickly.\n\nThat footage is not handed to just anyone. Copying it or passing it on for another use is punished with prison.\n\nIf your home or business camera records the street, notify 9-1-1 so it is registered.',
      },
    },
    {
      h: { es: '¿El 9-1-1 funciona en mi pueblo?', en: 'Does 9-1-1 work in my town?' },
      p: {
        es: 'La ley dice que el 9-1-1 es el número único para todo el país. En la práctica, el servicio ha ido llegando por provincias.\n\nEl 4 de julio de 2026 empezó en Montecristi. Con eso, el Gobierno informó que ya estaba en 27 provincias y que cubría al 94.64 % de la población.\n\nSi usted vive en un campo apartado, averigüe desde hoy, sin apuro, si el servicio ya llega a su zona. Tenga también a mano los números del cuartel, los bomberos y el hospital más cercano. Es mejor saberlo antes de necesitarlo.',
        en: 'The law says 9-1-1 is the single number for the whole country. In practice the service has been arriving province by province.\n\nOn 4 July 2026 it started in Montecristi. With that, the Government reported it was in 27 provinces and covered 94.64% of the population.\n\nIf you live in a remote area, find out today, calmly, whether the service already reaches you. Keep the numbers of the police station, the fire brigade and the nearest hospital at hand too. It is better to know before you need it.',
      },
    },
  ],
  story: {
    es: 'Doña Milagros vende pastelitos frente al parque de Constanza. Una tarde vio a un motorista tirado en la calle después de un choque. Marcó el 9-1-1. Le preguntaron dónde estaba, qué veía y si el hombre respiraba. Ella contestó con calma: "Frente al parque, al lado de la farmacia. Respira, pero le sangra la pierna". Mientras esperaba, mandó a su nieto a hacer señas en la esquina y pidió a los choferes que dejaran el paso libre. Llegó la ambulancia y se lo llevó. Días después, el motorista pidió ayuda para reclamar por el choque. El acta que levantaron ese día tenía la hora, el lugar y lo que pasó.',
    en: 'Doña Milagros sells pastelitos in front of the park in Constanza. One afternoon she saw a motorcyclist lying in the street after a crash. She dialled 9-1-1. They asked where she was, what she saw and whether the man was breathing. She answered calmly: "In front of the park, next to the pharmacy. He\'s breathing, but his leg is bleeding." While she waited, she sent her grandson to wave from the corner and asked drivers to keep the way clear. The ambulance came and took him. Days later, the motorcyclist asked for help to claim over the crash. The record written that day had the time, the place and what happened.',
  },
  history: [
    { year: '2013', es: 'La Ley 102-13, del 30 de julio, regula las cámaras de seguridad en lugares públicos. La Ley 140-13, del 25 de septiembre, crea el Sistema 9-1-1.', en: 'Law 102-13, of 30 July, regulates security cameras in public places. Law 140-13, of 25 September, creates the 9-1-1 System.' },
    { year: '2014', es: 'El Decreto 187-14, del 30 de mayo, pone el reglamento del 9-1-1.', en: 'Decree 187-14, of 30 May, sets the 9-1-1 regulations.' },
    { year: '2017', es: 'La Ley 184-17, del 24 de julio, reemplaza las dos leyes de 2013. Une el 9-1-1 con las cámaras de la calle y endurece los castigos.', en: 'Law 184-17, of 24 July, replaces the two 2013 laws. It joins 9-1-1 with street cameras and toughens the penalties.' },
    { year: '2026', es: 'El servicio llega a Constanza y Jima Abajo en febrero, y a Montecristi el 4 de julio: ya son 27 provincias.', en: 'The service reaches Constanza and Jima Abajo in February, and Montecristi on 4 July: 27 provinces so far.' },
  ],
  quiz: [
    { q: { es: 'Llamar al 9-1-1 le gasta los minutos del teléfono.', en: 'Calling 9-1-1 uses up your phone minutes.' }, true: false, a: { es: 'Falso. La ley dice que usar el 9-1-1 es gratis.', en: 'False. The law says using 9-1-1 is free.' } },
    { q: { es: 'Inventar una emergencia puede terminar en prisión.', en: 'Making up an emergency can end in prison.' }, true: true, a: { es: 'Cierto. Son de tres a seis meses de prisión y una multa. Si lo repite pronto, es más.', en: 'True. It is three to six months in prison and a fine. If repeated soon, it is more.' } },
    { q: { es: 'Una tienda puede poner cámaras en el vestidor si pone un letrero.', en: 'A shop can put cameras in the changing room if it puts up a sign.' }, true: false, a: { es: 'Falso. La ley prohíbe las cámaras en vestidores, baños y habitaciones. El letrero no lo arregla.', en: 'False. The law forbids cameras in changing rooms, bathrooms and bedrooms. A sign does not fix it.' } },
  ],
  joke: {
    es: 'Leo aclara: "Se acabó el hielo en plena fiesta" se siente como una emergencia, pero el 9-1-1 no despacha fundas de hielo. Para eso está el colmado.',
    en: 'Leo clarifies: "We ran out of ice in the middle of the party" feels like an emergency, but 9-1-1 does not deliver bags of ice. That is what the colmado is for.',
  },
  articles: [
    { n: '6', es: 'El 9-1-1 es el número único de emergencias en todo el país, las 24 horas, los siete días.', en: '9-1-1 is the single emergency number for the whole country, 24 hours a day, seven days a week.' },
    { n: '7', es: 'Usar el servicio es gratis.', en: 'Using the service is free.' },
    { n: '20', es: 'Quien responde a la emergencia levanta un acta con lugar, fecha, hora y hechos. Vale como cierta hasta que se pruebe lo contrario.', en: 'Those who respond write a record with place, date, time and facts. It is taken as true until proven otherwise.' },
    { n: '23', es: 'Los derechos de quien llama: respeto sin distinción, respuesta pronta, datos protegidos, orientación y poder quejarse.', en: 'The caller\'s rights: respect without distinction, a prompt response, protected data, guidance and the right to complain.' },
    { n: '40', es: 'Pide letreros donde hay cámaras en lugares públicos y prohíbe las cámaras donde se daña la intimidad.', en: 'Requires signs where there are cameras in public places and forbids cameras that harm privacy.' },
    { n: '41', es: 'Las imágenes de las cámaras públicas se guardan seis meses, y ese plazo se puede alargar.', en: 'Public camera footage is kept for six months, and that period can be extended.' },
    { n: '47', es: 'Castiga la llamada de falsa emergencia con prisión de tres a seis meses y multa de cuatro a diez salarios mínimos del sector público.', en: 'Punishes a false emergency call with three to six months in prison and a fine of four to ten public-sector minimum wages.' },
    { n: '62', es: 'Quien ponga una cámara que grabe la vía pública debe notificarlo al 9-1-1 para su registro.', en: 'Anyone who installs a camera that records the public road must notify 9-1-1 for registration.' },
    { n: '157', ley: 'ley-74-25-codigo-penal', es: 'El Código Penal castiga a quien estorba a propósito una ambulancia, un camión de bomberos u otro vehículo de socorro, y a quien la persigue de forma temeraria.', en: 'The Penal Code punishes anyone who deliberately blocks an ambulance, fire engine or other rescue vehicle, and anyone who chases it recklessly.' },
  ],
  faq: [
    {
      q: {"es":"¿Puedo ponerle sirena o luces del 9-1-1 a mi carro?","en":"Can I put a 9-1-1 siren or lights on my car?","de":"Darf ich an meinem Auto Sirene oder Blaulicht des 9-1-1 anbringen?"},
      a: {"es":"No, si es para hacerse pasar por el Sistema 9-1-1. El artículo 54 lo castiga con 6 meses a 2 años de prisión, multa de 1 a 5 salarios mínimos del sector público y le quitan lo que usó. Lo mismo vale para los logotipos y las insignias.","en":"No, not to pass yourself off as the 9-1-1 System. Article 54 punishes it with 6 months to 2 years in prison, a fine of 1 to 5 public-sector minimum wages, and what you used is taken away. The same goes for logos and badges.","de":"Nein, nicht um sich als System 9-1-1 auszugeben. Artikel 54 bestraft das mit 6 Monaten bis 2 Jahren Gefängnis und 1 bis 5 Mindestlöhnen des öffentlichen Sektors; was Sie benutzt haben, wird eingezogen. Das gilt auch für Logos und Abzeichen."},
    },
    {
      q: { es: '¿Cuánto cuesta llamar al 9-1-1?', en: 'How much does it cost to call 9-1-1?' },
      a: { es: 'Nada. El artículo 7 dice que el acceso es gratis. Funciona las 24 horas, todos los días.', en: 'Nothing. Article 7 says access is free. It works 24 hours a day, every day.' },
    },
    {
      q: { es: '¿Qué pasa si mi hijo llama al 9-1-1 jugando?', en: 'What happens if my child calls 9-1-1 as a game?' },
      a: { es: 'La ley le pide a usted cuidar que las personas a su cargo usen bien el servicio. Si pasa, no cuelgue: explique que fue un error. Después hable con el niño y enséñele para qué sirve ese número.', en: 'The law asks you to make sure those in your care use the service properly. If it happens, do not hang up: explain that it was a mistake. Then talk to the child and teach what that number is for.' },
    },
    {
      q: { es: '¿Cómo consigo el video de una cámara del 9-1-1?', en: 'How do I get footage from a 9-1-1 camera?' },
      a: { es: 'No se lo entregan directo a cualquiera: la ley lo prohíbe, salvo por seguridad pública y otros casos que ella misma señala. Ponga la denuncia y pida al Ministerio Público que busque las imágenes. No espere: se guardan seis meses. Un abogado de Juris puede ayudarle a pedirlas.', en: 'It is not handed directly to just anyone: the law forbids it, except for public safety and other cases it names. File a complaint and ask the Public Prosecutor to look for the footage. Do not wait: it is kept for six months. A Juris lawyer can help you ask for it.' },
    },
    {
      q: { es: '¿Puedo poner una cámara que mire a la calle?', en: 'Can I install a camera that looks onto the street?' },
      a: { es: 'Sí, pero la ley pide avisar al 9-1-1 para que la registren. También debe decir si permite que el sistema la vea a distancia. No la ponga donde dañe la intimidad de otra persona.', en: 'Yes, but the law asks you to notify 9-1-1 so it is registered. You must also say whether you allow the system to view it remotely. Do not place it where it harms someone else\'s privacy.' },
    },
    {
      q: { es: '¿Dónde me quejo si el 9-1-1 me atendió mal?', en: 'Where do I complain if 9-1-1 served me badly?' },
      a: { es: 'El artículo 23 le da derecho a presentar su queja al propio Sistema 9-1-1. Anote la fecha, la hora y lo que pasó. Si por esa falla alguien sufrió un daño, un abogado de Juris puede revisar el caso con usted.', en: 'Article 23 gives you the right to file your complaint with the 9-1-1 System itself. Note the date, the time and what happened. If someone was harmed by that failure, a Juris lawyer can review the case with you.' },
    },
  ],
  services: ['accidente-transito', 'queja-funcionarios', 'derechos-datos', 'defensa-penal'],
  related: ['ley-63-17-movilidad-y-transito', 'ley-590-16-policia', 'ley-147-02-gestion-de-riesgos', 'ley-172-13-proteccion-de-datos', 'ley-74-25-codigo-penal'],
  sources: [
    { name: 'Biblioteca del Congreso Nacional: Gaceta Oficial 2017, núm. 10889 del 28 de julio de 2017, Ley 184-17 (PDF del año)', url: 'https://bibliotecadelcongreso.gob.do/gaceta/Gaceta_oficial_2017.pdf' },
    { name: 'INDOTEL: Ley núm. 184-17 que establece el Sistema Nacional de Atención a Emergencias y Seguridad 9-1-1 (PDF)', url: 'https://indotel.gob.do/wp-content/uploads/2022/10/ley-no-184-17-sobre-el-sistema-911.pdf' },
    { name: 'Presidencia de la República: el Sistema 911 llega a Montecristi (4 de julio de 2026)', url: 'https://presidencia.gob.do/noticias/presidente-abinader-lleva-el-sistema-911-montecristi-y-fortalece-la-respuesta-emergencias' },
    { name: 'Presidencia de la República: el Sistema 9-1-1 en Constanza y Jima Abajo (26 de febrero de 2026)', url: 'https://presidencia.gob.do/noticias/gobierno-pone-en-funcionamiento-el-sistema-9-1-1-en-constanza-y-jima-abajo' },
    { name: 'Gaceta Oficial núm. 11257: Código Penal (Ley 74-25), artículos 157, 391 y 392 (PDF, Consultoría Jurídica del Poder Ejecutivo)', url: 'https://www.consultoria.gov.do/uploads/1786715550029-89900852-b31a-4c39-886b-346f6607120e.pdf' },
  ],
  checked: '2026-12-23',
  fulltext: { name: 'Biblioteca del Congreso Nacional (Gaceta Oficial núm. 10889, 28 de julio de 2017)', url: 'https://bibliotecadelcongreso.gob.do/gaceta/Gaceta_oficial_2017.pdf', fetched: '2026-12-23', ocr: false, page: 2425 },
};
