// Ley núm. 18-88 sobre el Impuesto al Patrimonio Inmobiliario (IPI), antes impuesto a la vivienda suntuaria. Sources at the end.
module.exports = {
  id: 'ley-18-88-impuesto-a-la-vivienda',
  number: '18-88',
  kind: 'ley',
  short: { es: 'Impuesto al Patrimonio Inmobiliario (IPI)', en: 'Real Estate Property Tax (IPI)', de: 'Grundsteuer auf Immobilienvermögen (IPI)' },
  official: 'Ley núm. 18-88 sobre el Impuesto al Patrimonio Inmobiliario (IPI)',
  date: '1988-02-05',
  gaceta: null,
  status: {
    code: 'modificada',
    note: {
      es: 'Nació como impuesto a la vivienda suntuaria y a los solares urbanos no edificados. La modificaron la Ley 288-04 y la Ley 253-12 de 2012, que lo convirtió en un impuesto sobre todo el patrimonio inmobiliario de las personas físicas.',
      en: 'It began as a tax on luxury housing and vacant urban lots. Law 288-04 and Law 253-12 of 2012 amended it, the latter turning it into a tax on an individual\'s total real estate.',
    },
  },
  topic: 'dinero',
  summary: {
    es: 'La Ley 18-88 del IPI explicada fácil: quién paga el impuesto a la propiedad, el monto exento de 2026, las exenciones y cuándo se paga a la DGII.',
    en: 'Law 18-88 on IPI made simple: who pays the property tax, the 2026 exempt amount, the exemptions and when to pay the DGII.',
    de: 'Die Ley 18-88 über die IPI einfach erklärt: wer die Grundsteuer zahlt, der steuerfreie Betrag 2026, die Befreiungen und wann Sie an die DGII zahlen.',
  },
  intro: {
    es: 'El IPI es un impuesto de cada año que se paga a Impuestos Internos (DGII) cuando el valor de todas sus propiedades juntas pasa de cierta cantidad. La mayoría de las familias no llega a ese tope y no paga nada. Esta página le explica quién paga, cuánto, qué queda fuera y qué hacer si no está de acuerdo con el valor que le pusieron.',
    en: 'IPI is a yearly tax paid to the tax office (DGII) when the combined value of all your properties passes a certain amount. Most families stay below it and pay nothing. This page explains who pays, how much, what is left out and what to do if you disagree with the value assigned.',
  },
  rights: [
    { es: 'Si todas sus propiedades juntas valen menos de RD$10,695,494 (cifra de 2026), usted no paga IPI.', en: 'If all your properties together are worth less than RD$10,695,494 (2026 figure), you pay no IPI.', de: 'Wenn alle Ihre Immobilien zusammen weniger als RD$10,695,494 wert sind (Betrag für 2026), zahlen Sie keine IPI.' },
    { es: 'Si tiene 65 años o más y su casa es lo único que tiene, esa casa no paga IPI.', en: 'If you are 65 or older and your home is all the property you have, that home pays no IPI.' },
    { es: 'Su finca, su conuco o su potrero en el campo, si son para labores agropecuarias, no cuentan para el IPI.', en: 'Your farm, smallholding or pasture in the countryside, if used for farming, doesn’t count for IPI.' },
    { es: 'Si paga, paga solo el 1 % de lo que pase del tope, no del total.', en: 'If you pay, you pay only 1% of what goes over the limit, not of the total.' },
    { es: 'Si cree que le pusieron un valor muy alto a su inmueble, puede pedir que lo revalúen.', en: 'If you think your property was valued too high, you can ask for it to be revalued.' },
  ],
  duties: [
    { es: 'Si le toca pagar, debe presentar la declaración jurada en los primeros 60 días del año.', en: 'If you have to pay, you must file the sworn return in the first 60 days of the year.' },
    { es: 'Se paga en dos cuotas: la DGII indica el 11 de marzo y el 11 de septiembre.', en: 'It is paid in two instalments: the DGII says 11 March and 11 September.' },
    { es: 'Si paga tarde, le cobran un recargo y un 1.10 % de interés por cada mes de atraso.', en: 'If you pay late, you are charged a surcharge and 1.10% interest for each month late.' },
    { es: 'Sin el recibo del IPI, el notario y el registro de títulos no deben hacer su venta o hipoteca.', en: 'Without the IPI receipt, the notary and the title registry should not process your sale or mortgage.' },
  ],
  parts: [
    {
      h: { es: '¿Qué es el IPI y quién lo paga?', en: 'What is IPI and who pays it?' },
      p: {
        es: 'El IPI es el Impuesto al Patrimonio Inmobiliario. Lo pagan las personas físicas (la gente, no las empresas) cuyo patrimonio de inmuebles, sumado todo, pasa del monto exento. Cuenta su casa, sus apartamentos, sus locales y oficinas, y los solares en la ciudad, tengan construcción o no. También lo pagan los fideicomisos, sobre todo el valor de sus inmuebles.\n\nLa ley nació en 1988 para gravar la "vivienda suntuaria" (las casas de lujo) y los solares urbanos sin construir. En 2012, la Ley 253-12 la cambió y la dejó como un impuesto sobre el patrimonio inmobiliario total de las personas.',
        en: 'IPI is the Real Estate Property Tax. It is paid by individuals (people, not companies) whose real estate, added together, is worth more than the exempt amount. Your home, apartments, shops and offices, and urban lots with or without buildings all count. Trusts (fideicomisos) also pay it, on the full value of their real estate.\n\nThe law began in 1988 as a tax on "luxury housing" and vacant urban lots. In 2012, Law 253-12 changed it into a tax on an individual\'s total real estate.',
      },
    },
    {
      h: { es: '¿Cuánto se paga en 2026?', en: 'How much is due in 2026?' },
      p: {
        es: 'Según la DGII, para el año 2026 el monto exento para personas físicas es de RD$10,695,494. Si todas sus propiedades juntas valen menos que eso, usted no paga IPI. Si valen más, paga el uno por ciento (1%) de lo que pase de esa cantidad, no del total.\n\nEjemplo de números redondos: si sus inmuebles valen RD$12,695,494, lo que pasa del tope son RD$2,000,000, y el uno por ciento de eso son RD$20,000 al año.\n\nEl monto exento sube cada año según la inflación. Los fideicomisos no tienen ese monto exento: pagan el 1% sobre el valor de sus inmuebles. El valor que cuenta es el que fija la administración (la DGII, con la Dirección General del Catastro Nacional), no el precio que usted cree que vale.',
        en: 'According to the DGII, for 2026 the exempt amount for individuals is RD$10,695,494. If all your property together is worth less, you pay no IPI. If it is worth more, you pay one per cent (1%) of the amount above that figure, not of the total.\n\nA round example: property worth RD$12,695,494 is RD$2,000,000 above the threshold, and one per cent of that is RD$20,000 a year.\n\nThe exempt amount is adjusted every year for inflation. Trusts do not get the exempt amount: they pay 1% on the value of their real estate. The value used is the one set by the authorities (DGII, with the National Cadastre), not the price you think it is worth.',
      },
    },
    {
      h: { es: '¿Quién no paga? Las exenciones', en: 'Who does not pay? The exemptions' },
      p: {
        es: 'Según la DGII, para 2026 están exentos:\n\nLos inmuebles de un patrimonio que no llega al monto exento. La vivienda de una persona de 65 años o más, siempre que esa vivienda sea lo único que tiene en inmuebles. Los terrenos en zonas rurales dedicados a labores agropecuarias: su finca de cacao, su conuco o su potrero no cuentan. Los inmuebles acogidos a la Ley 158-01 de Fomento Turístico que pertenecen a los primeros compradores (personas físicas). Y los fideicomisos de viviendas de bajo costo y los de oferta pública.\n\nLa ley también excluye los muebles, equipos, plantas eléctricas, mercancías y otras cosas que estén dentro de los inmuebles. Y no pagan las edificaciones y solares del Estado, de instituciones benéficas, de organizaciones religiosas y las residencias diplomáticas de gobiernos extranjeros.',
        en: 'According to the DGII, for 2026 the following are exempt:\n\nProperty in an estate below the exempt amount. The home of a person aged 65 or over, provided it is that person\'s only real estate. Rural land used for farming or livestock: your cocoa farm, crop plot or pasture does not count. Property under the Tourism Law 158-01 owned by its first buyers (individuals). And low-cost housing trusts and public-offering trusts.\n\nThe law also leaves out furniture, equipment, generators, goods and other movable items inside the property. Buildings and lots of the State, charities, religious organisations and diplomatic residences of foreign governments do not pay either.',
      },
    },
    {
      h: { es: '¿Cuándo y dónde se paga?', en: 'When and where is it paid?' },
      p: {
        es: 'La declaración jurada se presenta en los primeros sesenta días del año. El impuesto se paga en dos cuotas: la DGII indica el 11 de marzo para la primera y el 11 de septiembre para la segunda.\n\nSe puede pagar por internet en los bancos autorizados, en ventanilla de esos bancos o en las Administraciones Locales de la DGII. En las Administraciones Locales, si el monto pasa de RD$15,000, se paga con cheque certificado o de administración a nombre del Colector de Impuestos Internos.\n\nPara saber si su propiedad califica, la DGII tiene en su página la consulta "Valor de Inmueble (IPI)", o puede ir a su Administración Local con la dirección exacta y los metros de construcción.',
        en: 'The sworn return is filed in the first sixty days of the year. The tax is paid in two instalments: the DGII lists 11 March for the first and 11 September for the second.\n\nYou can pay online at authorised banks, at their counters, or at DGII local offices. At a local office, amounts above RD$15,000 must be paid by certified or manager\'s cheque payable to the Colector de Impuestos Internos.\n\nTo check whether your property qualifies, the DGII website has a "Valor de Inmueble (IPI)" lookup, or you can visit your local office with the exact address and built square metres.',
      },
    },
    {
      h: { es: '¿Y si pago tarde?', en: 'What if I pay late?' },
      p: {
        es: 'La DGII explica en su guía de noviembre de 2026 que, desde julio de 2026, si paga después de la fecha límite se cobra un 3% de recargo por mora y un 1.10% de interés indemnizatorio por cada mes o fracción de mes de atraso. Para deudas de antes de junio de 2026 aplica otra regla: 10% por el primer mes, 4% por cada mes siguiente y el mismo 1.10% de interés mensual.\n\nAdemás, la ley pide el recibo del IPI en muchos trámites: los notarios no deben hacer actos sobre inmuebles gravados sin ver el recibo de la última cuota, y los registradores de títulos no deben registrar actos sobre esos inmuebles sin el recibo. Una deuda de IPI le puede trancar una venta o una hipoteca.',
        en: 'The DGII\'s November 2026 guide says that from July 2026, late payment carries a 3% late surcharge plus 1.10% compensatory interest per month or part of a month. Debts from before June 2026 follow another rule: 10% for the first month, 4% for each month after, and the same 1.10% monthly interest.\n\nThe law also requires the IPI receipt for many steps: notaries should not draw up deeds on taxed property without seeing the latest instalment receipt, and title registrars should not register deeds on such property without it. An IPI debt can block a sale or a mortgage.',
      },
    },
    {
      h: { es: '¿Qué hago si no estoy de acuerdo con el valor?', en: 'What if I disagree with the value?' },
      p: {
        es: 'Si usted cree que la DGII le puso un valor muy alto a su inmueble, puede pedir que lo revalúen. Se deposita en la Administración Local el formulario de solicitud de inspección del inmueble (y, si la declaración resultó gravada, el de rectificativa), con la cédula del representante si lo hace otra persona.\n\nSi la revisión de la Administración Local no le convence, puede presentar ante la DGII un recurso de reconsideración pidiendo una nueva tasación, o presentar un avalúo hecho por la Dirección General del Catastro Nacional. Guarde copia de todo lo que deposite, con su sello de recibido.',
        en: 'If you think the DGII valued your property too high, you can ask for a revaluation. File the property inspection request form at your local office (plus the amendment form if the return turned out taxable), with the representative\'s ID if someone else files.\n\nIf the local office\'s review does not satisfy you, you can file a request for reconsideration with the DGII asking for a new appraisal, or submit an appraisal made by the National Cadastre. Keep a stamped copy of everything you file.',
      },
    },
  ],
  story: {
    es: 'Don Fello tiene una finca de café en Jarabacoa, una casa en el pueblo y un solar en La Vega que compró pensando en sus nietos. Un vecino le metió miedo: "Con todo eso, la DGII te va a caer encima". Don Fello fue a la Administración Local con sus títulos. Allí le explicaron que la finca, por estar en zona rural y dedicada al café, no cuenta para el IPI. Sumaron la casa y el solar con el valor de la DGII, y no llegaban al monto exento de ese año. Don Fello salió tranquilo, se tomó un cafecito de su propia cosecha y le dijo al vecino que se informara antes de asustar a la gente.',
    en: 'Don Fello has a coffee farm in Jarabacoa, a house in town and a lot in La Vega he bought for his grandchildren. A neighbour scared him: "With all that, the DGII will come after you." He went to the local tax office with his titles. They explained that the farm, being rural land used for coffee, does not count for IPI. They added up the house and the lot at the DGII value, and the total stayed below that year\'s exempt amount. Don Fello left relieved, had a cup of his own coffee and told the neighbour to check before frightening people.',
  },
  history: [
    { year: '1988', es: 'El 5 de febrero nace la Ley 18-88. El Estado cobraba casi todo sobre bienes y servicios, y no sobre las casas de lujo. El nuevo impuesto a la vivienda suntuaria buscaba fondos para viviendas de los más pobres.', en: 'On 5 February Law 18-88 is born. The State taxed mostly goods and services, not luxury homes. The new tax on luxury housing sought funds for homes for the poorest.' },
    { year: '2004', es: 'La Ley 288-04 cambia la tasa del impuesto.', en: 'Law 288-04 changes the tax rate.' },
    { year: '2012', es: 'La reforma fiscal, Ley 253-12, lo convierte en un impuesto al patrimonio inmobiliario total de las personas, con un tope que sube cada año con la inflación.', en: 'The tax reform, Law 253-12, turns it into a tax on a person’s total real estate, with a threshold that rises each year with inflation.' },
    { year: '2026', es: 'La DGII fija el tope de este año en RD$10,695,494: por debajo de esa cifra no se paga.', en: 'The tax office (DGII) sets this year’s threshold at RD$10,695,494: below that figure nothing is paid.' },
  ],
  quiz: [
    { q: { es: 'Todo el que tiene una casa tiene que pagar IPI.', en: 'Everyone who owns a house must pay IPI.' }, true: false, a: { es: 'No. Solo paga quien tiene propiedades que, sumadas, pasan del tope del año. La mayoría de las familias no llega.', en: 'No. Only those whose properties, added together, exceed the year’s threshold pay. Most families don’t reach it.' } },
    { q: { es: 'Si tiene 65 años o más y su casa es lo único que tiene, esa casa no paga IPI.', en: 'If you are 65 or older and your house is all you own, that house pays no IPI.' }, true: true, a: { es: 'Así es. Si tiene otras propiedades, esa exención ya no aplica.', en: 'That’s right. If you own other properties, that exemption no longer applies.' } },
    { q: { es: 'El 1 % del IPI se cobra sobre el valor completo de todas sus propiedades.', en: 'The 1% IPI is charged on the full value of all your properties.' }, true: false, a: { es: 'No. Se paga el 1 % solo de lo que pase del tope, no del total.', en: 'No. You pay 1% only on the amount above the threshold, not on the total.' } },
  ],
  joke: {
    es: 'El IPI es como la lluvia en mayo: a casi todo el mundo le pasa por el lado, pero el que tiene muchas casas tiene que tener su paraguas listo.',
    en: 'IPI is like the May rains: it passes most people by, but whoever owns many houses had better keep an umbrella handy.',
  },
  articles: [
    { n: '1', es: 'Establece un impuesto del 1% sobre el patrimonio inmobiliario total de las personas físicas, según el valor que fija el Catastro Nacional.', en: 'Sets a 1% tax on an individual\'s total real estate, at the value set by the National Cadastre.' },
    { n: '2', es: 'Grava viviendas, solares urbanos e inmuebles comerciales de personas físicas por encima del monto exento, que se ajusta cada año por inflación; excluye la vivienda única de mayores de 65 años y los terrenos rurales agropecuarios.', en: 'Taxes individuals\' homes, urban lots and business property above the exempt amount, adjusted yearly for inflation; excludes the only home of people over 65 and rural farmland.' },
    { n: '6', es: 'Exime las edificaciones y solares del Estado, instituciones benéficas, organizaciones religiosas y residencias diplomáticas.', en: 'Exempts buildings and lots of the State, charities, religious organisations and diplomatic residences.' },
    { n: '7', es: 'El dueño presenta cada año, en los primeros sesenta días, una declaración jurada.', en: 'Owners file a sworn return each year within the first sixty days.' },
  ],
  faq: [
    {
      q: { es: '¿Cuál es el monto exento del IPI en 2026?', en: 'What is the IPI exempt amount in 2026?' },
      a: { es: 'Para 2026, la DGII fijó RD$10,695,494 para personas físicas (Resolución DDG-AR1-2026-00001). La cifra cambia cada año con la inflación. La de 2027 no estaba publicada cuando revisamos esta página, el 23 de diciembre de 2026.', en: 'For 2026, the DGII set RD$10,695,494 for individuals (Resolution DDG-AR1-2026-00001). The figure changes every year with inflation. The one for 2027 had not been published when we checked this page, on 23 December 2026.', de: 'Für 2026 hat die DGII RD$10,695,494 für natürliche Personen festgelegt (Resolution DDG-AR1-2026-00001). Der Betrag ändert sich jedes Jahr mit der Inflation. Der für 2027 war noch nicht veröffentlicht, als wir diese Seite am 23. Dezember 2026 prüften.' },
    },
    {
      q: { es: '¿Los mayores de 65 años pagan IPI?', en: 'Do people over 65 pay IPI?' },
      a: { es: 'La vivienda de una persona de 65 años o más está exenta, siempre que sea su único inmueble. Si tiene otras propiedades, esa exención no aplica.', en: 'The home of a person aged 65 or over is exempt, provided it is their only property. With other properties, this exemption does not apply.' },
    },
    {
      q: { es: '¿Las fincas y terrenos del campo pagan IPI?', en: 'Do farms and rural land pay IPI?' },
      a: { es: 'No forman parte de la base del impuesto los terrenos rurales dedicados a la explotación agropecuaria. Un solar urbano, en cambio, sí cuenta, tenga construcción o no.', en: 'Rural land used for farming or livestock is not part of the tax base. An urban lot does count, built on or not.' },
    },
    {
      q: { es: '¿Cuándo se paga el IPI?', en: 'When is IPI paid?' },
      a: { es: 'La declaración se presenta en los primeros 60 días del año, y se paga en dos cuotas; la DGII indica el 11 de marzo y el 11 de septiembre.', en: 'The return is filed in the first 60 days of the year and the tax is paid in two instalments; the DGII lists 11 March and 11 September.' },
    },
    {
      q: { es: '¿Las empresas pagan IPI?', en: 'Do companies pay IPI?' },
      a: { es: 'La ley grava el patrimonio inmobiliario de las personas físicas, y la DGII incluye también a los fideicomisos. Las empresas tienen otros impuestos; para su caso, consulte a un abogado de Juris o a la DGII.', en: 'The law taxes the real estate of individuals, and the DGII also includes trusts. Companies are subject to other taxes; for your situation, ask a Juris lawyer or the DGII.' },
    },
    {
      q: { es: 'Ya vendí la casa y el IPI sigue llegando a mi nombre. ¿Qué hago?', en: 'I sold the house and the IPI still comes in my name. What do I do?', de: 'Ich habe das Haus verkauft, aber die IPI kommt weiter auf meinen Namen. Was tun?' },
      a: { es: 'Pasa cuando el comprador no hizo el traspaso. La DGII le cobra a quien aparece como dueño. Usted puede pedirle un "descargo" con la Norma General 03-24: lleva el formulario, el acto de venta original, copia del título y de las cédulas, y tiene que estar al día con el IPI hasta ese año. La DGII responde en no más de 10 días hábiles.', en: 'It happens when the buyer never did the transfer. The DGII bills whoever appears as owner. You can ask it for a “descargo” (release) under General Rule 03-24: you bring the form, the original deed of sale, copies of the title and of the ID cards, and your IPI must be up to date through that year. The DGII answers in no more than 10 working days.', de: 'Das passiert, wenn der Käufer die Übertragung nie vorgenommen hat. Die DGII fordert von dem, der als Eigentümer eingetragen ist. Sie können nach der Norma General 03-24 einen „descargo“ (Entlastung) beantragen: mit Formular, Originalkaufvertrag, Kopie des Titels und der Ausweise; die IPI muss bis zu diesem Jahr bezahlt sein. Die DGII antwortet binnen höchstens 10 Werktagen.' },
    },
  ],
  services: ['impuestos-personales', 'avaluo-dgii', 'regularizacion-fiscal'],
  related: ['ley-253-12-fortalecimiento-recaudatorio', 'ley-11-92-codigo-tributario', 'ley-2569-impuesto-sucesoral', 'ley-108-05-registro-inmobiliario', 'ley-173-07-eficiencia-recaudatoria'],
  sources: [
    { name: 'DGII: texto de la Ley 18-88 sobre el IPI, modificada por las Leyes 288-04 y 253-12 (PDF)', url: 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/Leyes%20sobre%20Tenencia,%20Transferencia%20y%20Organizaci%C3%B3n%20de%20Patrimonio/18-88.pdf' },
    { name: 'DGII: Guía del Contribuyente núm. 17, Impuesto al Patrimonio Inmobiliario (IPI), noviembre 2026 (PDF)', url: 'https://dgii.gov.do/publicacionesOficiales/bibliotecaVirtual/registrados/impuestos/Documents/1-Guia%2017%20-%20Impuesto%20al%20Patrimonio%20Inmobiliario%20(IPI).pdf' },
    { name: 'DGII: Resolución DDG-AR1-2026-00001 de ajustes por inflación para 2026 (PDF)', url: 'https://dgii.gov.do/legislacion/resoluciones/Documents/DDG-%20AR1-2026-00001.pdf' },
    { name: 'DGII: Norma General 03-24, descargo de bienes inmuebles (PDF)', url: 'https://dgii.gov.do/legislacion/normasGenerales/Documents/Otras%20Normas%20de%20Inter%C3%A9s/Norma%2003-24.pdf' },
  ],
  checked: '2026-12-23',
  fulltext: { name: 'DGII (Dirección General de Impuestos Internos)', url: 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/Leyes%20sobre%20Tenencia,%20Transferencia%20y%20Organizaci%C3%B3n%20de%20Patrimonio/18-88.pdf', fetched: '2026-12-20', edition: { es: 'texto consolidado de la DGII con las modificaciones de las Leyes 288-04 y 253-12', en: 'DGII consolidated text with the changes made by Laws 288-04 and 253-12' }, ocr: false },
};
