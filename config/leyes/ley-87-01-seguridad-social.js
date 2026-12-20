// Ley núm. 87-01 que crea el Sistema Dominicano de Seguridad Social. Sources at the end
// (consolidated text with its amendments up to Ley 13-20, published by the Superintendencia de Bancos).
module.exports = {
  id: 'ley-87-01-seguridad-social',
  number: '87-01',
  kind: 'ley',
  short: { es: 'Ley de Seguridad Social', en: 'Social Security Law', de: 'Sozialversicherungsgesetz' },
  official: 'Ley núm. 87-01 que crea el Sistema Dominicano de Seguridad Social',
  date: '2001-05-09',
  gaceta: null,
  status: {
    code: 'modificada',
    note: {
      es: 'Vigente con cambios de las Leyes 370-05, 188-07, 189-07, 177-09, 397-19 (que disolvió el IDSS y creó el IDOPPRIL) y 13-20 (que fortaleció la TSS y la DIDA y cambió los recargos por mora y las comisiones de las AFP).',
      en: 'In force, amended by Laws 370-05, 188-07, 189-07, 177-09, 397-19 (which dissolved the IDSS and created IDOPPRIL) and 13-20 (which strengthened the TSS and DIDA and changed late-payment surcharges and AFP fees).',
    },
  },
  topic: 'trabajo',
  summary: {
    es: 'La Ley 87-01 de Seguridad Social explicada fácil: AFP y pensión, ARS y seguro de salud, riesgos laborales y la TSS.',
    en: 'Law 87-01 on Dominican social security made simple: AFP pensions, ARS health insurance, workplace accidents and the TSS.',
    de: 'Die Ley 87-01 über die dominikanische Sozialversicherung einfach erklärt: AFP-Renten, ARS-Krankenversicherung, Arbeitsunfälle und die TSS.',
  },
  intro: {
    es: 'Esta ley creó el Sistema Dominicano de Seguridad Social. Es la que hace que, cuando usted trabaja con un patrón, una parte de su sueldo y otra parte que pone el patrón vayan a su pensión, a su seguro de salud y a un seguro por si se accidenta en el trabajo. También tiene un camino para el que trabaja por su cuenta y para el que no tiene con qué pagar.',
    en: 'This law created the Dominican Social Security System. It is the reason why, when you work for an employer, part of your pay and a larger part from the employer go to your pension, your health insurance and an insurance in case you are hurt at work. It also has a route for self-employed people and for those who cannot afford to pay.',
  },
  rights: [
    { es: 'Si trabaja con un patrón, le toca pensión, seguro de salud para su familia y seguro por accidentes de trabajo.', en: 'If you work for an employer, you get a pension, family health insurance and work-accident insurance.', de: 'Wenn Sie für einen Arbeitgeber arbeiten, stehen Ihnen eine Rente, eine Krankenversicherung für Ihre Familie und eine Versicherung gegen Arbeitsunfälle zu.' },
    { es: 'El patrón paga el 70 % de su pensión y su salud, y el seguro de accidentes de trabajo completo.', en: 'Your employer pays 70 % of your pension and health insurance, and all of the work-accident insurance.' },
    { es: 'Usted escoge su AFP y su ARS, y puede cambiarse una vez al año avisando con 30 días. Ninguna ARS lo puede rechazar.', en: 'You choose your pension fund and health insurer, and can switch once a year with 30 days’ notice. No insurer can turn you down.' },
    { es: 'Puede pensionarse a los 60 años con 360 meses cotizados, o a los 55 si juntó lo suficiente.', en: 'You can retire at 60 with 360 months of contributions, or at 55 if you have saved enough.' },
    { es: 'Si se accidenta trabajando, lo cubren aunque el patrón esté atrasado en pagar. También en el camino de ida y vuelta.', en: 'If you are hurt at work, you are covered even if your employer is behind on payments. On the way to and from work too.' },
    { es: 'Si trabaja por su cuenta, ganando poco, o no tiene trabajo, hay caminos donde el Estado paga o ayuda.', en: 'If you work for yourself, earn little or have no job, there are schemes where the State pays or helps.' },
  ],
  duties: [
    { es: 'Si es patrón, tiene que inscribir a sus trabajadores, reportar el sueldo real y pagar en los primeros tres días hábiles del mes.', en: 'If you are an employer, you must register your workers, report their real pay and pay within the first three working days of the month.' },
    { es: 'Si el patrón no lo inscribe y por eso usted pierde lo que le toca, él le debe responder por los daños.', en: 'If your employer doesn’t register you and you lose benefits because of it, they owe you for the harm.' },
    { es: 'Tiene cinco años desde el accidente de trabajo para reclamar ese seguro. Después ya no se puede.', en: 'You have five years from a work accident to claim that insurance. After that you can’t.' },
    { es: 'En el trabajo, usted debe seguir las reglas de seguridad.', en: 'At work, you must follow the safety rules.' },
  ],
  parts: [
    {
      h: { es: '¿Quién entra en la seguridad social?', en: 'Who is covered by social security?' },
      p: {
        es: 'Tienen derecho a afiliarse todos los dominicanos y los extranjeros que viven en el país de forma legal. La ley arma tres caminos, que llama regímenes.\n\nEl contributivo es para los que trabajan con sueldo, en una empresa o en el Estado: pagan el trabajador y el patrón. El subsidiado es para los que trabajan por su cuenta y ganan poco y de forma insegura, para los desempleados, las personas con discapacidad y los indigentes: lo paga principalmente el Estado. El contributivo subsidiado es para profesionales y trabajadores por cuenta propia que ganan por lo menos un salario mínimo: ponen ellos y el Estado ayuda, porque no hay patrón.',
        en: 'All Dominicans and foreigners legally resident in the country are entitled to join. The law sets up three routes, which it calls regimes.\n\nThe contributory regime is for salaried workers, in a company or the State: worker and employer both pay. The subsidised regime is for self-employed people with low, unstable income, the unemployed, people with disabilities and the destitute: the State mainly pays. The subsidised contributory regime is for professionals and self-employed people who earn at least one minimum wage: they pay and the State helps, since there is no employer.',
      },
    },
    {
      h: { es: '¿Qué me cubre si trabajo con un patrón?', en: 'What does it cover if I work for an employer?' },
      p: {
        es: 'En el régimen contributivo usted tiene tres seguros. El de vejez, discapacidad y sobrevivencia, que es su pensión y la de su familia si usted falta. El Seguro Familiar de Salud, que cubre consultas, prevención, tratamientos, rehabilitación, el embarazo y el parto, para usted y su familia. Y el seguro de riesgos laborales, para accidentes de trabajo y enfermedades que vienen del trabajo.\n\nEn la pensión y la salud, el patrón pone el 70 % del costo y el trabajador el 30 %. El seguro de riesgos laborales lo paga el patrón completo. El patrón tiene que pagar todo eso a más tardar en los primeros tres días hábiles de cada mes.',
        en: 'In the contributory regime you have three insurances. Old age, disability and survivors insurance, which is your pension and your family\'s if you die. Family Health Insurance (SFS), covering consultations, prevention, treatment, rehabilitation, pregnancy and childbirth, for you and your family. And workplace risk insurance, for work accidents and work-related illness.\n\nFor pensions and health, the employer pays 70% of the cost and the worker 30%. Workplace risk insurance is paid in full by the employer. The employer must pay all of it within the first three working days of each month.',
      },
    },
    {
      h: { es: 'La AFP y su pensión', en: 'The AFP and your pension' },
      p: {
        es: 'Su ahorro para la vejez va a una cuenta personal que maneja una AFP (Administradora de Fondos de Pensiones). Usted escoge la AFP. Ninguna AFP le puede negar la entrada y usted no puede estar en dos a la vez, aunque trabaje con dos patrones. Puede cambiarse una vez al año, avisando con 30 días, y la AFP le debe informar cada seis meses cuánto tiene ahorrado.\n\nPara pensionarse por vejez, la ley pide tener 60 años y haber cotizado por lo menos 360 meses (30 años), o tener 55 años y haber juntado lo suficiente para una pensión mayor que la mitad de la pensión mínima.',
        en: 'Your old-age savings go into a personal account run by an AFP (pension fund manager). You choose the AFP. No AFP can refuse you, and you cannot be in two at once, even with two employers. You can switch once a year with 30 days\' notice, and the AFP must tell you every six months how much you have saved.\n\nTo retire on an old-age pension, the law requires being 60 and having contributed for at least 360 months (30 years), or being 55 and having saved enough for a pension higher than half of the minimum pension.',
      },
    },
    {
      h: { es: 'La ARS y su seguro de salud', en: 'The ARS and your health insurance' },
      p: {
        es: 'El Seguro Familiar de Salud se maneja a través de una ARS (Administradora de Riesgos de Salud). Usted escoge la ARS para toda su familia: su pareja registrada, sus hijos menores de 18 años (o de 21 si estudian, o de cualquier edad si tienen discapacidad) y sus padres si dependen de usted. Ninguna ARS lo puede rechazar por su edad, su sexo, su salud o su trabajo.\n\nSi no está contento, puede cambiar de ARS una vez al año, avisando con 30 días. Ojo: este seguro no cubre los accidentes de tránsito, que van por el seguro obligatorio del vehículo, ni los accidentes de trabajo, que van por riesgos laborales.',
        en: 'Family Health Insurance is run through an ARS (health risk administrator). You choose the ARS for your whole family: your registered partner, your children under 18 (or 21 if studying, or any age if they have a disability) and your parents if they depend on you. No ARS may refuse you for your age, sex, health or job.\n\nIf you are unhappy, you can change ARS once a year with 30 days\' notice. Note: this insurance does not cover traffic accidents, which go through the vehicle\'s compulsory insurance, nor work accidents, which go through workplace risk insurance.',
      },
    },
    {
      h: { es: '¿Y si me accidento trabajando?', en: 'What if I am hurt at work?' },
      p: {
        es: 'El seguro de riesgos laborales cubre las lesiones y enfermedades que usted sufra por el trabajo. También cubre los accidentes de tránsito en horas de trabajo o en el camino de ida y vuelta al trabajo.\n\nAunque el patrón esté atrasado en pagar este seguro, usted no pierde su derecho: el sistema le tiene que dar las prestaciones y después cobrarle al patrón lo que debe, con multas e intereses. Para reclamar los beneficios de este seguro hay cinco años, contados desde el día siguiente al accidente o hecho que lo causó. Usted, por su parte, debe seguir las reglas de seguridad del trabajo.',
        en: 'Workplace risk insurance covers injuries and illnesses you suffer because of your work. It also covers traffic accidents during working hours or on the way to and from work.\n\nEven if the employer is behind on paying this insurance, you keep your right: the system must provide the benefits and then collect what the employer owes, with fines and interest. You have five years to claim these benefits, counted from the day after the accident or event that caused it. For your part, you must follow the workplace safety rules.',
      },
    },
    {
      h: { es: '¿Qué pasa si el patrón no me inscribe?', en: 'What if my employer does not register me?' },
      p: {
        es: 'El patrón está obligado a inscribirlo, a reportar su salario real y sus cambios, y a pagar las cotizaciones a tiempo. Si no lo hace y por eso usted no puede recibir lo que le toca, o lo recibe más bajo, el patrón le debe responder por los daños.\n\nLa TSS (Tesorería de la Seguridad Social) es la que cobra, lleva el registro de patrones y afiliados y persigue a los que no pagan. La DIDA (Dirección de Información y Defensa de los Afiliados) lo orienta y le ayuda con sus quejas. Desde la Ley 13-20, las dos dependen del Ministerio de Trabajo.',
        en: 'The employer must register you, report your real salary and its changes, and pay contributions on time. If they do not, and as a result you cannot get what you are owed, or get less, the employer is liable to you for the damage.\n\nThe TSS (Social Security Treasury) collects payments, keeps the register of employers and members, and pursues those who do not pay. DIDA (the members\' information and defence office) advises you and helps with complaints. Since Law 13-20, both are attached to the Ministry of Labour.',
      },
    },
  ],
  story: {
    es: 'Yokasta trabaja en una panadería en Santiago. Un día se quema el brazo con el horno y la llevan a la clínica. Allí le dicen que no aparece como afiliada a riesgos laborales. Su jefe le jura que "eso se paga ahorita". Su hermana le explica que la ley no la deja desamparada: aunque el patrón esté atrasado, el seguro de riesgos laborales le tiene que dar la atención y luego cobrarle al patrón. Yokasta busca su cédula y se va a la DIDA, donde la orientan. De paso se entera de que tiene cinco años para reclamar esos beneficios, así que guarda los papeles de la clínica en un sobre, bien guardaditos.',
    en: 'Yokasta works in a bakery in Santiago. One day she burns her arm on the oven and is taken to the clinic. There she is told she does not show up as covered for workplace risks. Her boss swears "that gets paid in a moment". Her sister explains that the law does not leave her unprotected: even if the employer is behind, workplace risk insurance must give her care and then collect from the employer. Yokasta takes her ID card and goes to DIDA, where she gets advice. She also learns she has five years to claim those benefits, so she keeps the clinic papers in an envelope, safely put away.',
  },
  history: [
    { year: '2001', es: 'Se promulga la Ley 87-01, el 9 de mayo. Crea el Sistema Dominicano de Seguridad Social: pensión, seguro de salud para la familia y seguro por accidentes de trabajo.', en: 'Law 87-01 is enacted on 9 May. It creates the Dominican Social Security System: pensions, family health insurance and workplace accident insurance.' },
    { year: '2005', es: 'Empiezan los cambios: la Ley 370-05, y luego las Leyes 188-07, 189-07 y 177-09, la van ajustando.', en: 'The changes begin: Law 370-05, and later Laws 188-07, 189-07 and 177-09, adjust it.' },
    { year: '2019', es: 'La Ley 397-19 disuelve el viejo IDSS y crea el IDOPPRIL, que maneja el seguro por accidentes de trabajo.', en: 'Law 397-19 dissolves the old IDSS and creates IDOPPRIL, which runs workplace accident insurance.' },
    { year: '2020', es: 'La Ley 13-20 fortalece la TSS y la DIDA, y cambia los recargos por pagar tarde y las comisiones de las AFP.', en: 'Law 13-20 strengthens the TSS and DIDA, and changes late-payment surcharges and AFP fees.' },
  ],
  quiz: [
    { q: { es: 'Si el patrón está atrasado con el seguro de riesgos laborales y usted se accidenta, pierde su derecho.', en: 'If your employer is behind on accident insurance and you get hurt, you lose your right to it.' }, true: false, a: { es: 'Falso. El sistema le tiene que dar las prestaciones a usted y después cobrarle al patrón.', en: 'False. The system must give you the benefits and then collect from the employer.' } },
    { q: { es: 'El patrón paga la mayor parte de su pensión y de su seguro de salud.', en: 'Your employer pays most of your pension and health insurance.' }, true: true, a: { es: 'Cierto. El patrón pone el 70 % y usted el 30 %. El seguro de accidentes de trabajo lo paga el patrón completo.', en: 'True. The employer pays 70% and you pay 30%. Workplace accident insurance is paid entirely by the employer.' } },
    { q: { es: 'Una ARS lo puede rechazar por su edad o porque está enfermo.', en: 'A health insurer (ARS) can turn you down because of your age or because you are sick.' }, true: false, a: { es: 'Falso. Ninguna ARS lo puede rechazar por su edad, su sexo o su salud. Usted la escoge para toda su familia.', en: 'False. No ARS can reject you for your age, sex or health. You choose it for your whole family.' } },
  ],
  joke: {
    es: 'Mi tío dice que él ya cotizó 360 meses... pero de dominó en el colmado. La AFP todavía no le acepta las fichas.',
    en: 'My uncle says he has already put in 360 months... of dominoes at the colmado (corner shop). The AFP still won\'t take the tiles.',
  },
  articles: [
    { n: '4', es: 'El afiliado escoge su AFP y su ARS; puede cambiar de AFP una vez al año con 30 días de aviso.', en: 'Members choose their AFP and ARS; they may switch AFP once a year with 30 days\' notice.' },
    { n: '14', es: 'En pensión y salud el empleador paga el 70 % y el trabajador el 30 %; riesgos laborales lo paga entero el empleador.', en: 'For pensions and health the employer pays 70% and the worker 30%; workplace risk insurance is paid entirely by the employer.' },
    { n: '16', es: 'Los empleadores pagan a más tardar en los primeros tres días hábiles de cada mes.', en: 'Employers pay within the first three working days of each month.' },
    { n: '45', es: 'Pensión por vejez: 60 años y 360 meses cotizados, o 55 años con un fondo suficiente.', en: 'Old-age pension: age 60 with 360 months of contributions, or age 55 with enough savings.' },
    { n: '207', es: 'Los beneficios del seguro de riesgos laborales se reclaman dentro de cinco años.', en: 'Workplace risk insurance benefits must be claimed within five years.' },
  ],
  faq: [
    {
      q: { es: '¿A qué edad me puedo pensionar en República Dominicana?', en: 'At what age can I retire in the Dominican Republic?' },
      a: { es: 'Según la Ley 87-01, a los 60 años si cotizó por lo menos 360 meses, o a los 55 si juntó en su cuenta lo suficiente para una pensión mayor que la mitad de la pensión mínima.', en: 'Under Law 87-01, at 60 if you contributed for at least 360 months, or at 55 if your account holds enough for a pension above half of the minimum pension.' },
    },
    {
      q: { es: '¿Puedo cambiarme de AFP o de ARS?', en: 'Can I switch AFP or ARS?' },
      a: { es: 'Sí. La ley permite cambiar de AFP y de ARS una vez al año, avisando con 30 días. Después de cambiar de AFP hay que cotizar por lo menos seis meses antes de otro cambio.', en: 'Yes. The law allows switching AFP and ARS once a year with 30 days\' notice. After switching AFP you must contribute for at least six months before switching again.' },
    },
    {
      q: { es: '¿Quién paga la seguridad social, el patrón o el empleado?', en: 'Who pays social security, the employer or the employee?' },
      a: { es: 'Los dos. En pensión y salud el patrón paga el 70 % del costo y el trabajador el 30 %. El seguro de riesgos laborales lo paga el patrón completo.', en: 'Both. For pensions and health the employer pays 70% of the cost and the worker 30%. Workplace risk insurance is paid entirely by the employer.' },
    },
    {
      q: { es: '¿Qué hago si mi empleador no me paga la TSS?', en: 'What can I do if my employer does not pay the TSS?' },
      a: { es: 'El patrón está obligado a inscribirlo y pagar a tiempo, y responde por los daños si por su culpa usted pierde beneficios. La DIDA orienta a los afiliados, y un abogado de Juris puede revisar su caso.', en: 'The employer must register you and pay on time, and is liable for the damage if you lose benefits through their fault. DIDA advises members, and a Juris lawyer can review your case.' },
    },
  ],
  services: ['empleador-no-paga-tss', 'pension-afp', 'accidente-trabajo', 'ars-reclamo', 'bienes-fallecido', 'seguridad-salud-trabajo', 'dependientes-seguro', 'beneficiarios', 'convenio-seguridad-social', 'maternidad', 'historial-tss', 'retiro-fondos-afp', 'enfermedad-licencia-medica', 'muerte-trabajador', 'pension-servidor-publico', 'deuda-tss', 'empleador-extranjero-sin-entidad', 'accidente-empleador', 'conviviente-sobreviviente', 'empleador'],
  related: ['ley-16-92-codigo-de-trabajo', 'ley-42-01-salud', 'ley-5-13-discapacidad'],
  sources: [
    { name: 'Superintendencia de Bancos: Ley 87-01 y sus modificaciones, actualizada a julio de 2020 (PDF)', url: 'https://sb.gob.do/media/qd4piiir/ley_8701_y_sus_modificaciones_actualizado_julio_2020_2.pdf' },
  ],
  checked: '2026-12-20',
  fulltext: { name: 'Superintendencia de Bancos', url: 'https://sb.gob.do/media/qd4piiir/ley_8701_y_sus_modificaciones_actualizado_julio_2020_2.pdf', fetched: '2026-12-20', edition: { es: 'compilación con sus modificaciones hasta las leyes 397-19 y 13-20 (actualizada a julio de 2020), sin sus notas al pie', en: 'compilation with its amendments up to Laws 397-19 and 13-20 (updated to July 2020), without its footnotes' }, ocr: false },
};
