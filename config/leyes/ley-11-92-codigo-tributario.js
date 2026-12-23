// Ley núm. 11-92, Código Tributario, with the 2026 changes of Ley núm. 30-26. Sources at the end.
module.exports = {
  id: 'ley-11-92-codigo-tributario',
  number: '11-92',
  kind: 'ley',
  short: { es: 'Código Tributario', en: 'Tax Code', de: 'Steuergesetzbuch' },
  official: 'Ley núm. 11-92 que aprueba el Código Tributario de la República Dominicana',
  date: '1992-05-16',
  gaceta: null,
  status: {
    code: 'modificada',
    note: {
      es: 'Modificada muchas veces, entre otras por las leyes 147-00, 288-04, 227-06, 495-06 y 253-12. La Ley 25-24, del 29 de julio de 2024, cambió el artículo 11, sobre quién responde junto con el contribuyente, después de que el Tribunal Constitucional anulara dos de sus literales (TC/0943/23). La Ley 59-25, del 30 de julio de 2025, cambió el artículo 56, sobre los servicios por internet de la DGII. La Ley 30-26, promulgada el 18 de junio de 2026, cambió los recargos por mora, el interés indemnizatorio, creó los acuerdos de pago y cambió tasas del impuesto sobre la renta. El texto completo que publicamos llega hasta la Ley 253-12.',
      en: 'Amended many times, among others by Laws 147-00, 288-04, 227-06, 495-06 and 253-12. Law 25-24, of 29 July 2024, changed article 11, on who is liable together with the taxpayer, after the Constitutional Court struck down two of its items (TC/0943/23). Law 59-25, of 30 July 2025, changed article 56, on the DGII’s online services. Law 30-26, promulgated on 18 June 2026, changed the late-payment surcharges and the compensatory interest, created payment agreements and changed income tax rates. The full text we publish goes up to Law 253-12.',
    },
  },
  topic: 'dinero',
  summary: {
    es: 'La Ley 11-92, Código Tributario, explicada fácil: RNC, ITBIS, impuesto sobre la renta, facturas, recargos de la DGII y cambios de 2026.',
    en: 'Law 11-92, the Dominican Tax Code, made simple: RNC, ITBIS (VAT), income tax, invoices, DGII surcharges and the 2026 changes.',
    de: 'Die Ley 11-92, das dominikanische Steuergesetzbuch, einfach erklärt: RNC, ITBIS (MwSt.), Einkommensteuer, Rechnungen, DGII-Zuschläge und die Änderungen 2026.',
  },
  intro: {
    es: 'El Código Tributario es la ley madre de los impuestos internos del país. Dice quién tiene que pagar, cómo se declara, qué pasa si uno se atrasa y cómo defenderse si la DGII (Dirección General de Impuestos Internos) le cobra algo que usted cree que no debe. En 2026 la Ley 30-26 le hizo cambios importantes.',
    en: 'The Tax Code is the main law for the country\'s internal taxes. It says who must pay, how to file, what happens if you pay late and how to defend yourself if the DGII (the tax office) charges you something you believe you do not owe. In 2026 Law 30-26 made important changes to it.',
  },
  rights: [
    { es: 'Sacar el RNC como persona física es gratis, por la Oficina Virtual o en una oficina de la DGII.', en: 'Getting your RNC as an individual is free, online or at a DGII office.', de: 'Die RNC als Privatperson zu beantragen ist kostenlos, online oder in einem Büro der DGII.' },
    { es: 'Si no está de acuerdo con lo que la DGII le cobra, puede pedir una reconsideración por escrito.', en: 'If you disagree with what the DGII charges you, you can ask in writing for reconsideration.' },
    { es: 'Mientras se decide su reconsideración, no tiene que pagar el impuesto ni los recargos que está discutiendo.', en: 'While your reconsideration is being decided, you don’t have to pay the disputed tax or surcharges.' },
    { es: 'Si debe, puede hacer un acuerdo de pago: paga el 15% de una vez y el resto en cuotas, por lo general hasta 12 meses.', en: 'If you owe, you can make a payment plan: pay 15% up front and the rest in instalments, usually up to 12 months.' },
    { es: 'Si usted mismo corrige un atraso antes de que lo llamen, le rebajan el 90% del recargo.', en: 'If you fix a late filing yourself before they call you, 90% of the surcharge is waived.' },
  ],
  duties: [
    { es: 'Si hace negocios, tiene que inscribirse en el RNC dentro de dos meses de empezar.', en: 'If you do business, you must register for an RNC within two months of starting.' },
    { es: 'Tiene que dar facturas con comprobante fiscal y guardar libros y recibos por diez años.', en: 'You must give invoices with a tax receipt number and keep books and receipts for ten years.' },
    { es: 'El ITBIS que cobra no es suyo: debe declararlo y pagarlo cada mes, dentro de los primeros 20 días del mes siguiente.', en: 'The ITBIS you collect isn’t yours: you must file and pay it every month, within the first 20 days of the next month.' },
    { es: 'Si no es asalariado, presente su declaración de renta (IR-1) a más tardar el 31 de marzo.', en: 'If you aren’t on a salary, file your income tax return (IR-1) by 31 March.' },
    { es: 'Pagar tarde cuesta un recargo de 3% por mes, hasta el 100% del impuesto, más intereses.', en: 'Paying late costs a 3% surcharge per month, up to 100% of the tax, plus interest.' },
    { es: 'No inscribirse, no declarar o no dar factura se castiga con multa de 5 a 30 salarios mínimos.', en: 'Not registering, not filing or not giving invoices is fined 5 to 30 minimum wages.' },
  ],
  parts: [
    {
      h: { es: '¿Qué trae este código?', en: 'What is in this code?' },
      p: {
        es: 'El código se divide en partes que se llaman títulos. El Título I tiene las reglas generales: quién paga, los plazos, las multas y los recursos. El Título II es el Impuesto sobre la Renta (ISR), lo que se paga por lo que uno gana. El Título III es el ITBIS, el impuesto que va dentro del precio de lo que se compra y se vende. El Título IV es el Impuesto Selectivo al Consumo, el que cae sobre cosas como el ron, los cigarrillos y los combustibles.\n\nQuien cobra y vigila todo esto es la DGII.',
        en: 'The code is divided into parts called titles. Title I has the general rules: who pays, deadlines, penalties and appeals. Title II is Income Tax (ISR), what you pay on what you earn. Title III is ITBIS, the tax built into the price of what is bought and sold (a VAT). Title IV is the Selective Consumption Tax, on things like rum, cigarettes and fuel.\n\nThe DGII collects and oversees all of this.',
      },
    },
    {
      h: { es: 'El RNC: su número ante Impuestos Internos', en: 'The RNC: your number with the tax office' },
      p: {
        es: 'Quien hace negocios tiene que inscribirse en el Registro Nacional de Contribuyentes, el RNC. El código pide avisar a la DGII dentro de los dos meses de haber empezado la actividad. Si cambia de dirección o de situación, tiene diez días para avisar. Si cierra o vende el negocio, debe comunicarlo en un plazo de sesenta días.\n\nSegún la DGII, la inscripción de una persona física es gratis. Se hace por la Oficina Virtual o en una oficina de la DGII, con el formulario RC-01 firmado y copia de la cédula por los dos lados.',
        en: 'Anyone doing business must register in the National Taxpayer Registry, the RNC. The code asks you to notify the DGII within two months of starting the activity. If you change address or situation, you have ten days to report it. If you close or sell the business, you must report it within sixty days.\n\nAccording to the DGII, registering an individual is free. It is done through the Oficina Virtual (online) or at a DGII office, with the signed RC-01 form and a copy of both sides of your cédula (ID card).',
      },
    },
    {
      h: { es: 'Las facturas con comprobante fiscal', en: 'Invoices with a fiscal receipt number' },
      p: {
        es: 'El código manda que toda persona o empresa que venda cosas o preste servicios entregue comprobantes fiscales, que son las facturas con número autorizado por la DGII. También manda guardar los libros, recibos y comprobantes por diez años, en papel o en digital.\n\nAhora la DGII está pasando todo a la factura electrónica (e-CF). El 30 de noviembre de 2026 la DGII informó que en el primer trimestre de 2027 anunciará los nuevos plazos para colmados, pequeñas empresas y microempresas, y que mientras tanto quien pueda puede inscribirse ya, sin ánimo de sancionar a quien todavía no lo ha hecho.',
        en: 'The code requires every person or company that sells goods or provides services to issue fiscal receipts, invoices numbered with DGII authorization. It also requires keeping books, receipts and vouchers for ten years, on paper or digitally.\n\nThe DGII is now moving everything to electronic invoicing (e-CF). On 30 November 2026 the DGII said it will announce, in the first quarter of 2027, the new deadlines for colmados (corner shops), small businesses and micro-businesses, and that meanwhile anyone who is ready may join now, with no intent to penalise those who have not yet done so.',
      },
    },
    {
      h: { es: 'El ITBIS: el impuesto que va en el precio', en: 'ITBIS: the tax inside the price' },
      p: {
        es: 'El ITBIS es un impuesto al consumo que se cobra cuando se venden o se importan bienes y cuando se prestan servicios. La DGII informa que la tasa general es de 18%. Hay productos exentos, como muchos alimentos básicos, que la ley pone en una lista.\n\nEl negocio que cobra ITBIS lo declara y lo paga cada mes, dentro de los primeros 20 días del mes siguiente. Por ejemplo, lo de enero se paga a más tardar el 20 de febrero. El ITBIS no es dinero del negocio: es dinero que el negocio guarda para el Estado.',
        en: 'ITBIS is a consumption tax charged when goods are sold or imported and when services are provided. The DGII reports that the general rate is 18%. Some products are exempt, such as many basic foods, which the law lists.\n\nA business that charges ITBIS files and pays it every month, within the first 20 days of the following month. For example, January\'s tax is due by 20 February. ITBIS is not the business\'s money: the business holds it for the State.',
      },
    },
    {
      h: { es: 'El impuesto sobre la renta: lo que se paga por lo que se gana', en: 'Income tax: what you pay on what you earn' },
      p: {
        es: 'Las personas pagan según una escala: lo primero que uno gana en el año está exento y, de ahí en adelante, se paga un porcentaje que sube por tramos. Para 2026 la DGII publica que el sueldo anual hasta RD$416,220 está exento. La Ley 30-26 pone una escala nueva desde el año fiscal 2027, con un tramo exento hasta RD$480,000 al año, y la ajusta cada año por la inflación.\n\nQuien no es asalariado presenta su declaración (formulario IR-1) a más tardar el 31 de marzo del año siguiente. Las empresas pagan el 27% de su ganancia neta; para 2026, 2027 y 2028 las que ingresan mil millones de pesos o más pagan 30%.',
        en: 'Individuals pay on a scale: the first part of what you earn in the year is exempt and, after that, a percentage applies that rises by brackets. For 2026 the DGII publishes that annual salary up to RD$416,220 is exempt. Law 30-26 sets a new scale from fiscal year 2027, with an exempt bracket up to RD$480,000 a year, adjusted each year for inflation.\n\nThose who are not salaried file their return (form IR-1) by 31 March of the following year. Companies pay 27% of their net profit; for 2026, 2027 and 2028, those with income of one billion pesos or more pay 30%.',
      },
    },
    {
      h: { es: '¿Qué pasa si me atraso?', en: 'What happens if I pay late?' },
      p: {
        es: 'Desde la Ley 30-26, el atraso (la mora) cuesta dos cosas. Primero, un recargo de 3% por cada mes o pedazo de mes, que nunca puede pasar del 100% del impuesto que se debe. Segundo, un interés indemnizatorio, que no es multa sino el costo del tiempo: se calcula con la tasa promedio de los bancos que publica el Banco Central, más 30 puntos básicos, y la DGII anuncia el porcentaje al principio de cada año.\n\nHay descuentos si paga rápido: 90% menos de recargo si usted mismo corrige antes de que lo llamen, 70% si acepta la deuda durante una auditoría, 50% si paga en los 30 días después de la resolución y 30% si retira su recurso y paga. No aplican en casos de fraude.',
        en: 'Since Law 30-26, being late (mora) costs two things. First, a surcharge of 3% for each month or part of a month, which can never exceed 100% of the tax owed. Second, compensatory interest, which is not a fine but the cost of time: it is based on the average lending rate of the banks published by the Central Bank, plus 30 basis points, and the DGII announces the percentage at the start of each year.\n\nThere are discounts for paying quickly: 90% off the surcharge if you correct on your own before being asked, 70% if you accept the debt during an audit, 50% if you pay within 30 days of the assessment and 30% if you withdraw your appeal and pay. They do not apply in fraud cases.',
      },
    },
    {
      h: { es: 'Acuerdos de pago: pagar por cuotas', en: 'Payment agreements: paying in instalments' },
      p: {
        es: 'La Ley 30-26 creó los acuerdos de pago con la DGII. Para entrar, usted paga de inmediato por lo menos el 15% de lo que debe, da una garantía que satisfaga a la DGII y paga el resto en cuotas mensuales seguidas, con su interés. El plazo no puede pasar de 12 meses, salvo que la deuda sea de períodos de más de 12 meses, y nunca más de 24 meses.\n\nOjo: si deja de pagar tres cuotas seguidas, el acuerdo se cae solo, pierde los descuentos y la DGII puede cobrarle a la fuerza y ejecutar la garantía. Solo se puede tener un acuerdo a la vez.',
        en: 'Law 30-26 created payment agreements with the DGII. To enter one, you pay at least 15% of the debt right away, give a guarantee the DGII accepts and pay the rest in consecutive monthly instalments, with interest. The term cannot exceed 12 months, unless the debt covers periods longer than 12 months, and never more than 24 months.\n\nCareful: if you miss three instalments in a row, the agreement ends automatically, you lose the discounts and the DGII may collect by force and enforce the guarantee. You can only have one agreement at a time.',
      },
    },
    {
      h: { es: 'Multas, delitos y cómo defenderse', en: 'Penalties, offences and how to defend yourself' },
      p: {
        es: 'No cumplir los deberes formales (no inscribirse, no declarar, no dar factura) se castiga con multa de 5 a 30 salarios mínimos. La evasión (declarar de menos o no pagar) puede costar hasta dos veces el impuesto que se dejó de pagar. La defraudación, que es engañar a propósito con papeles falsos o dos juegos de libros, es delito y puede llevar multas mayores, cierre del negocio y hasta cárcel.\n\nSi no está de acuerdo con lo que la DGII le cobra, puede pedir una reconsideración por escrito. La DGII indica un plazo de 30 días laborables desde que le notifican. Mientras se decide, no tiene que pagar el impuesto ni los recargos discutidos, aunque el interés sigue corriendo. Si la respuesta tampoco le conviene, la ley abre la vía del recurso contencioso tributario ante los tribunales.',
        en: 'Failing formal duties (not registering, not filing, not issuing invoices) is punished with a fine of 5 to 30 minimum wages. Evasion (under-declaring or not paying) can cost up to twice the unpaid tax. Fraud, which is deliberate deceit with false papers or two sets of books, is a crime and can bring larger fines, closure of the business and even prison.\n\nIf you disagree with what the DGII charges you, you can request reconsideration in writing. The DGII gives a deadline of 30 working days from notification. While it is decided, you do not have to pay the disputed tax and surcharges, although interest keeps running. If that answer does not suit you either, the law opens a tax appeal before the courts.',
      },
    },
  ],
  story: {
    es: 'Don Ramón tiene un colmadito en Moca. Por años vendió sin factura y sin RNC, "porque eso es pa\' los grandes". Un día una distribuidora le pidió RNC para venderle a crédito. Su sobrina lo inscribió por la Oficina Virtual, sin pagar nada, con su cédula y el formulario. Ahora Don Ramón declara el ITBIS antes del 20 de cada mes. Una vez se le pasó la fecha por una semana y vio el recargo: un 3% de lo que debía, más un chin de interés. "Eso no es nada", dijo, "pero si lo dejo correr un año, se come el pernil de Nochebuena". Desde entonces lo apunta en el almanaque, al lado de la fecha de pagar la luz.',
    en: 'Don Ramón runs a small colmado (corner shop) in Moca. For years he sold without invoices or an RNC, "because that\'s for the big guys". One day a distributor asked for his RNC to sell to him on credit. His niece registered him through the Oficina Virtual, at no cost, with his cédula and the form. Now Don Ramón files his ITBIS before the 20th of every month. Once he was a week late and saw the surcharge: 3% of what he owed, plus a little interest. "That\'s nothing", he said, "but if I let it run a year, it eats the Christmas Eve roast pork". Since then he marks it on the calendar, next to the day he pays the electricity bill.',
  },
  history: [
    { year: '1992', es: 'El 16 de mayo de 1992 se promulga el Código Tributario, para reunir en una sola ley las reglas de los impuestos internos.', en: 'On 16 May 1992 the Tax Code is enacted, to gather the rules on domestic taxes in a single law.' },
    { year: '2000', es: 'Empiezan los cambios: la Ley 147-00 es la primera de una larga lista de reformas.', en: 'The changes begin: Law 147-00 is the first of a long list of reforms.' },
    { year: '2012', es: 'Después de otras reformas en 2004 y 2006, la Ley 253-12 le hace otro cambio grande.', en: 'After other reforms in 2004 and 2006, Law 253-12 makes another big change.' },
    { year: '2024', es: 'El Tribunal Constitucional había anulado dos literales del artículo 11. La Ley 25-24, de julio, lo cambia. El proyecto buscaba poner límites claros a cuándo un socio responde por los impuestos de su empresa.', en: 'The Constitutional Court had struck down two items of article 11. Law 25-24, of July, changes it. The bill sought to set clear limits on when a partner is liable for the company’s taxes.' },
    { year: '2025', es: 'La Ley 59-25, de julio, cambia el artículo 56. Según el proyecto que conocieron los diputados, la DGII puede guardar los datos de los contribuyentes en la nube o en centros de otros, pero responde de mantenerlos en reserva.', en: 'Law 59-25, of July, changes article 56. According to the bill the deputies considered, the DGII may store taxpayers’ data in the cloud or in others’ data centres, but is responsible for keeping it confidential.' },
    { year: '2026', es: 'La Ley 30-26, de junio de 2026, cambia los recargos por atraso, crea los acuerdos de pago y cambia las tasas del impuesto sobre la renta.', en: 'Law 30-26, of June 2026, changes late-payment surcharges, creates payment agreements and changes income tax rates.' },
  ],
  quiz: [
    { q: { es: 'Sacar el RNC como persona física cuesta dinero.', en: 'Getting an RNC as an individual costs money.' }, true: false, a: { es: 'No. Según la DGII, la inscripción de una persona física en el RNC es gratis, por la Oficina Virtual o en una oficina.', en: 'No. According to the DGII, registering an individual in the RNC is free, online or at an office.' } },
    { q: { es: 'El ITBIS que cobro en mi negocio es mío.', en: 'The ITBIS I charge in my business is mine.' }, true: false, a: { es: 'No. Ese ITBIS no es suyo: debe declararlo y pagarlo cada mes, dentro de los primeros 20 días del mes siguiente.', en: 'No. That ITBIS is not yours: you must file and pay it each month, within the first 20 days of the next month.' } },
    { q: { es: 'Si corrijo un atraso antes de que la DGII me llame, me rebajan casi todo el recargo.', en: 'If I fix a late filing before the DGII calls me, most of the surcharge is waived.' }, true: true, a: { es: 'Sí. Si usted mismo corrige el atraso antes de que lo llamen, le rebajan el 90 % del recargo.', en: 'Yes. If you correct it yourself before they call you, 90% of the surcharge is waived.' } },
  ],
  joke: {
    es: 'En el colmado dicen que el gallo de Doña Fela canta a las cinco, pero el día 20 se levanta antes que él la DGII.',
    en: 'At the colmado (corner shop) they say Doña Fela\'s rooster crows at five, but on the 20th of the month the tax office is up before him.',
  },
  articles: [
    { n: '11', es: 'Dice quiénes responden junto con el contribuyente por la deuda de impuestos. La Ley 25-24 lo cambió en 2024, y el texto completo de esta página trae la versión de antes.', en: 'Says who is liable for the tax debt together with the taxpayer. Law 25-24 changed it in 2024, and the full text on this page has the earlier version.' },
    { n: '21', es: 'Las acciones del fisco para exigir declaraciones, revisar las presentadas y cobrar el impuesto prescriben a los tres años.', en: 'The tax office\'s right to demand returns, challenge filed ones and collect the tax expires after three years.' },
    { n: '27', es: 'Desde la Ley 30-26: interés indemnizatorio mensual igual al promedio anual de la tasa activa de los bancos múltiples publicada por el Banco Central, más 30 puntos básicos; la DGII fija cada año el porcentaje.', en: 'Since Law 30-26: monthly compensatory interest equal to the annual average lending rate of multiple banks published by the Central Bank, plus 30 basis points; the DGII sets the percentage each year.' },
    { n: '50', es: 'Deberes formales: llevar libros, inscribirse en el RNC, presentar declaraciones, guardar documentos por diez años y emitir comprobantes fiscales.', en: 'Formal duties: keep books, register in the RNC, file returns, keep records for ten years and issue fiscal receipts.' },
    { n: '57', es: 'Quien no esté de acuerdo con una determinación de la DGII puede pedir que la reconsidere; el recurso suspende el pago del impuesto y los recargos discutidos.', en: 'Anyone who disagrees with a DGII assessment may ask it to reconsider; the appeal suspends payment of the disputed tax and surcharges.' },
    { n: '252', es: 'Desde la Ley 30-26: recargo por mora de 3% por mes o fracción, hasta un máximo de 100% del impuesto, con descuentos por pronto pago.', en: 'Since Law 30-26: late surcharge of 3% per month or part of a month, up to 100% of the tax, with discounts for prompt payment.' },
  ],
  faq: [
    {
      q: { es: '¿Cuánto es el recargo de la DGII por pagar tarde en 2026?', en: 'How much is the DGII late-payment surcharge in 2026?' },
      a: { es: 'Desde la Ley 30-26 (junio de 2026) el recargo es de 3% por cada mes o fracción de mes de atraso, con un tope de 100% del impuesto. Aparte se cobra el interés indemnizatorio, cuyo porcentaje fija la DGII al inicio de cada año.', en: 'Since Law 30-26 (June 2026) the surcharge is 3% for each month or part of a month late, capped at 100% of the tax. Compensatory interest is charged on top, at a percentage the DGII sets at the start of each year.' },
    },
    {
      q: { es: '¿Hasta cuándo es la amnistía fiscal de la Ley 30-26?', en: 'Until when is the Law 30-26 tax amnesty?' },
      a: { es: 'La ley dice que la amnistía se aplica hasta el 31 de diciembre de 2026. Permite saldar ciertas deudas pagando el impuesto más hasta un año de recargos e intereses, y se puede fraccionar hasta 12 meses. La DGII dicta las reglas de cómo acogerse.', en: 'The law says the amnesty applies until 31 December 2026. It lets certain debts be settled by paying the tax plus up to one year of surcharges and interest, and payment can be split over up to 12 months. The DGII issues the rules on how to apply.' },
    },
    {
      q: { es: '¿Cuál es la tasa del ITBIS?', en: 'What is the ITBIS rate?' },
      a: { es: 'La DGII informa que la tasa general es de 18%. Algunos bienes están exentos y otros tienen tasa reducida, según la lista de la ley.', en: 'The DGII reports that the general rate is 18%. Some goods are exempt and others have a reduced rate, according to the law\'s list.' },
    },
    {
      q: { es: '¿Cuántos años tiene la DGII para cobrarme?', en: 'How many years does the DGII have to collect from me?' },
      a: { es: 'El código dice que la acción para cobrar y revisar declaraciones prescribe a los tres años, contados desde el vencimiento del plazo para declarar y pagar. Ese plazo se puede interrumpir o suspender, por ejemplo si usted no declaró o si la DGII inició una fiscalización.', en: 'The code says the right to collect and review returns expires after three years, counted from the filing and payment deadline. That period can be interrupted or suspended, for example if you did not file or if the DGII started an audit.' },
    },
    {
      q: { es: '¿Sacar el RNC cuesta dinero?', en: 'Does getting an RNC cost money?' },
      a: { es: 'No. Según la DGII, la inscripción de una persona física en el RNC es gratuita y se puede hacer por la Oficina Virtual o en una oficina de la DGII.', en: 'No. According to the DGII, registering an individual in the RNC is free and can be done online through the Oficina Virtual or at a DGII office.' },
    },
  ],
  services: ['fiscal', 'regularizacion-fiscal', 'fiscalizacion-dgii', 'ncf', 'rnc', 'regimen-simplificado', 'impuestos-diaspora', 'freelance-exterior', 'planificacion-fiscal', 'cese-temporal', 'sanciones-internacionales', 'ganancia-capital-inmueble', 'residencia-fiscal', 'doble-tributacion', 'ganancia-capital', 'cierre-rnc-personal', 'precios-transferencia', 'pagos-exterior', 'establecimiento-permanente', 'dividendos-socios', 'anticipos-activos', 'reembolso-impuestos', 'consulta-dgii', 'cobro-coactivo-dgii', 'prescripcion-fiscal', 'responsabilidad-fiscal-socios', 'delito-tributario', 'diagnostico-fiscal'],
  related: ['ley-253-12-fortalecimiento-recaudatorio', 'ley-488-08-mipymes', 'ley-479-08-sociedades-comerciales', 'ley-13-07-tribunal-contencioso'],
  sources: [
    { name: 'DGII: Código Tributario, Ley 11-92 (texto con modificaciones, PDF)', url: 'https://dgii.gov.do/transparencia/baseLegal/Documents/Leyes/11-92.pdf' },
    { name: 'DGII: Ley 30-26 de medidas pro-crecimiento económico, simplificación fiscal y mitigación de la crisis internacional (PDF)', url: 'https://dgii.gov.do/transparencia/baseLegal/Documents/Leyes/30-26.pdf' },
    { name: 'DGII: ITBIS', url: 'https://dgii.gov.do/cicloContribuyente/obligacionesTributarias/principalesImpuestos/Paginas/itbis.aspx' },
    { name: 'DGII: Impuesto sobre la Renta', url: 'https://dgii.gov.do/cicloContribuyente/obligacionesTributarias/principalesImpuestos/Paginas/impuestoSobreRenta.aspx' },
    { name: 'DGII: Inscripción al RNC de personas físicas (ficha del servicio, PDF)', url: 'https://dgii.gov.do/servicios/Documents/RNC/TRA-RNC-Incorporacion-RNC-Pers-Fisicas.pdf' },
    { name: 'DGII: Recursos de reconsideración y reclamos tributarios (PDF)', url: 'https://dgii.gov.do/servicios/Catlogos%20completos/RecursosdeReconsideraci%C3%B3nyReclamosTributarios.pdf' },
    { name: 'DGII: Nuevos plazos de facturación electrónica para colmados, pymes y otros sectores (30-11-2026)', url: 'https://www.dgii.gov.do/noticias/Paginas/Nuevos-plazos-Facturacion-Electronica-colmados-pymes-otros-sectores.aspx' },
    { name: 'DGII: Reglamento 1-18 del ISC (cita la fecha de la Ley 11-92, PDF)', url: 'https://dgii.gov.do/legislacion/reglamentos/Documents/2018/01-18.pdf' },
    { name: 'Consultoría Jurídica del Poder Ejecutivo: Consulta de legislación (Ley núm. 25-24, del 29 de julio de 2024, G. O. 11157, y Ley núm. 59-25, del 30 de julio de 2025, G. O. 11206: títulos oficiales)', url: 'https://www.consultoria.gov.do/consultas' },
    { name: 'Senado de la República: Acta núm. 0226 del 17 de julio de 2024 (informe sobre el proyecto que modifica el artículo 11 y la sentencia TC/0943/23) (PDF)', url: 'https://memoriahistorica.senadord.gob.do/server/api/core/bitstreams/0c3b6de1-b571-4839-ab4b-8eae0f8242e7/content' },
    { name: 'Cámara de Diputados: Acta núm. 44 del 10 de julio de 2025 (proyecto que modifica el artículo 56) (PDF)', url: 'https://camaradediputados.gob.do/download/1813/2025-primera-legislatura-ordinaria/28022/acta-44-del-jueves-10-de-julio-de-2025.pdf' },
  ],
  checked: '2026-12-23',
  fulltext: { name: 'DGII (Dirección General de Impuestos Internos)', url: 'https://dgii.gov.do/transparencia/baseLegal/Documents/Leyes/11-92.pdf', fetched: '2026-12-20', edition: { es: 'texto actualizado por la DGII con modificaciones posteriores, hasta la Ley 253-12', en: 'text updated by DGII with later changes, up to Law 253-12' }, ocr: false },
};
