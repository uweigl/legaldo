// Ley núm. 397-19 (IDOPPRIL, the work-accident insurance). Read in the Gaceta Oficial (G. O. 10956 of 1 October 2019),
// beside articles 185–207 of Ley 87-01, which it amends. The rules in force since 2026 are in Decreto 287-26; only
// the Presidency's notices about it could be opened, so the decree's own terms and percentages (time to report, amount of
// the temporary allowance) are left out.
module.exports = {
  id: 'ley-397-19-riesgos-laborales-idoppril',
  number: '397-19',
  kind: 'ley',
  short: { es: 'Ley del IDOPPRIL (accidentes de trabajo)', en: 'IDOPPRIL Law (work accidents)', de: 'IDOPPRIL-Gesetz (Arbeitsunfälle)' },
  official: 'Ley núm. 397-19 que crea el Instituto Dominicano de Prevención y Protección de Riesgos Laborales',
  date: '2019-09-30',
  gaceta: 'G. O. núm. 10956',
  status: { code: 'vigente', note: null },
  topic: 'trabajo',
  summary: {
    es: 'La Ley 397-19 explicada fácil: qué paga el IDOPPRIL si usted se accidenta trabajando, o en el camino, y qué le toca a su familia.',
    en: 'Law 397-19 made simple: what IDOPPRIL pays if you have an accident at work, or on the way there, and what your family is due.',
    de: 'Die Ley 397-19 einfach erklärt: was das IDOPPRIL nach einem Arbeits- oder Wegeunfall zahlt und was Ihrer Familie zusteht.',
  },
  intro: {
    es: 'Se cayó de la escalera, se cortó con la máquina o lo chocaron yendo para el trabajo. Para eso hay un seguro, y lo paga completo su patrón. Antes lo manejaba el viejo Seguro Social. Esta ley lo cerró y puso el seguro en manos del IDOPPRIL. También subió lo que recibe quien queda con una lesión y la familia de quien muere.',
    en: 'You fell off the ladder, cut yourself on the machine, or were hit on your way to work. There is insurance for that, and your employer pays all of it. The old Seguro Social used to run it. This law closed that institution and put the insurance in the hands of IDOPPRIL. It also raised what an injured worker and the family of a worker who dies receive.',
  },
  rights: [
    { es: 'Si se accidenta en el trabajo o en el camino de ida o vuelta, le toca atención médica por el seguro de riesgos laborales.', en: 'If you have an accident at work or on the way there or back, you are due medical care from the work-risk insurance.', de: 'Bei einem Unfall bei der Arbeit oder auf dem Arbeitsweg steht Ihnen ärztliche Behandlung durch die Arbeitsunfallversicherung zu.' },
    { es: 'Mientras no pueda trabajar por la lesión, le toca un subsidio: un dinero que reemplaza parte del sueldo.', en: 'While the injury keeps you from working, you are due an allowance: money that replaces part of your wage.' },
    { es: 'Si queda con una lesión de más del 5 %, le toca un pago único de 5 a 20 sueldos, o una pensión si es más grave.', en: 'If you are left with a disability above 5%, you are due a one-off payment of 5 to 20 salaries, or a pension if it is more serious.' },
    { es: 'Le tocan prótesis, lentes y aparatos ortopédicos, y también su reparación.', en: 'You are due artificial limbs, glasses and orthopaedic devices, and their repair too.' },
    { es: 'Si el trabajador muere por el trabajo, a la familia le tocan una pensión y ayuda para los gastos del entierro.', en: 'If a worker dies because of the job, the family is due a pension and help with funeral costs.' },
    { es: 'Si el IDOPPRIL le dice que no, tiene 30 días para reclamar ante la SISALRIL.', en: 'If IDOPPRIL says no, you have 30 days to appeal to SISALRIL, the supervising office.' },
  ],
  duties: [
    { es: 'El patrón paga este seguro completo. No se le puede descontar a usted.', en: 'The employer pays all of this insurance. It cannot be taken from your wage.' },
    { es: 'El patrón tiene que inscribirlo y reportar su sueldo verdadero. Si no, responde él por el daño.', en: 'The employer must register you and report your real wage. If not, they answer for the harm.' },
    { es: 'Avise del accidente enseguida y reclame a tiempo: el derecho se pierde a los cinco años.', en: 'Report the accident at once and claim in time: the right is lost after five years.' },
  ],
  parts: [
    {
      h: { es: '¿Qué es el IDOPPRIL?', en: 'What is IDOPPRIL?' },
      p: {
        es: 'IDOPPRIL es el nombre corto del Instituto Dominicano de Prevención y Protección de Riesgos Laborales. Es una institución del Estado, adscrita al Ministerio de Trabajo.\n\nTiene tres trabajos: pagar lo que le toca al trabajador que se accidenta, contratar los médicos que lo atienden y enseñar a las empresas a evitar accidentes.\n\nAntes ese seguro lo manejaba el Seguro Social, el IDSS, con el nombre de ARL Salud Segura. Esta ley cerró el Seguro Social y repartió lo que tenía. Así que si alguien le dice “eso es en la ARL”, busque el IDOPPRIL.',
        en: 'IDOPPRIL is short for the Instituto Dominicano de Prevención y Protección de Riesgos Laborales (Dominican Institute for the Prevention of and Protection from Work Risks). It is a State institution attached to the Ministry of Labour.\n\nIt has three jobs: to pay what an injured worker is due, to hire the doctors who treat them, and to teach companies how to avoid accidents.\n\nThis insurance used to be run by the Seguro Social, or IDSS, under the name ARL Salud Segura. This law closed the Seguro Social and shared out what it had. So if someone tells you “that’s at the ARL”, look for IDOPPRIL.',
      },
    },
    {
      h: { es: '¿Qué accidentes cubre y cuáles no?', en: 'Which accidents are covered and which are not?' },
      p: {
        es: 'Cubre el golpe, la caída o la quemada que le pase trabajando. Cubre la enfermedad que viene del oficio, como la del pulmón por respirar polvo cada día. También el accidente de tránsito en el camino normal al trabajo o de vuelta a la casa.\n\nDesde 2026 hay un reglamento nuevo, el Decreto 287-26. Aclara lo del trayecto, incluye el teletrabajo y protege al que se accidenta en su primer mes de empleo.\n\nNo cubre si usted estaba borracho o drogado, si se hizo daño a propósito o por una imprudencia muy grande, ni si andaba en otra diligencia fuera de su ruta.',
        en: 'It covers a blow, a fall or a burn that happens while you work. It covers an illness that comes from the trade, such as lung disease from breathing dust every day. And it covers a traffic accident on your normal way to work or back home.\n\nSince 2026 there are new rules, Decree 287-26. They make the journey clearer, include remote work and protect someone hurt in their first month on the job.\n\nIt does not cover you if you were drunk or drugged, if you hurt yourself on purpose or through very great recklessness, or if you were off your route on another errand.',
      },
    },
    {
      h: { es: '¿Cuánto paga por una lesión?', en: 'How much does it pay for an injury?' },
      p: {
        es: 'Primero le cubren la clínica. Mientras esté de reposo, recibe el subsidio.\n\nSi la lesión se queda para siempre, los médicos le ponen un porcentaje. Se paga sobre el sueldo promedio que se reportó en los seis meses antes del accidente:\n\nDe más de 5 % a 49 %: un solo pago, de 5 a 20 sueldos.\n\nDe más de 50 % a 67 %: pensión de la mitad del sueldo cada mes.\n\nDe 67 % en adelante: pensión del 70 %.\n\nSi necesita a otra persona para comer, bañarse o vestirse: pensión del sueldo completo.\n\nAntes de esta ley se empezaba a pagar desde el 15 %, y el tope era de 10 sueldos.',
        en: 'First, the clinic is covered. While you are on rest, you receive the allowance.\n\nIf the injury is permanent, doctors give it a percentage. Payment is based on the average wage reported in the six months before the accident:\n\nAbove 5% and up to 49%: a single payment, of 5 to 20 salaries.\n\nAbove 50% and up to 67%: a pension of half the wage each month.\n\nFrom 67% up: a pension of 70%.\n\nIf you need another person to eat, bathe or dress: a pension of the full wage.\n\nBefore this law, payment began only at 15%, and the top was 10 salaries.',
      },
    },
    {
      h: { es: 'Si el trabajador muere, ¿qué le toca a la familia?', en: 'If the worker dies, what is the family due?', de: 'Was steht der Familie zu, wenn der Arbeiter stirbt?' },
      p: {
        es: 'Le toca una pensión, que se calcula con el sueldo reportado en los últimos dos años. Los hijos cuentan hasta los 18 años, hasta los 21 si estudian, y sin límite si tienen una discapacidad total.\n\nAl esposo, la esposa o la pareja de vida la ley le pone una condición: tener más de 45 años, o una discapacidad, y no estar casado con otra persona. Si es más joven, o si se casa de nuevo, recibe una sola vez el equivalente a dos años de pensión.\n\nCon el reglamento de 2026, las pensiones suben cada año con el costo de la vida, y hay una pensión número 13.\n\nTambién hay dinero para el entierro: hasta cinco veces el sueldo promedio. Guarde las facturas de la funeraria.',
        en: 'The family is due a pension, worked out from the wage reported over the last two years. Children count until they are 18, until 21 if they study, and with no limit if they have a total disability.\n\nFor the husband, wife or life partner, the law sets a condition: to be over 45, or to have a disability, and not be married to someone else. If younger, or if they remarry, they receive a one-off sum equal to two years of pension.\n\nUnder the 2026 rules, pensions go up every year with the cost of living, and there is a 13th pension.\n\nThere is also money for the funeral: up to five times the average wage. Keep the funeral home’s invoices.',
        de: 'Der Familie steht eine Rente zu, berechnet nach dem gemeldeten Lohn der letzten zwei Jahre. Kinder zählen bis 18, bis 21, wenn sie studieren, und ohne Grenze bei einer vollständigen Behinderung.\n\nFür den Ehe- oder Lebenspartner nennt das Gesetz eine Bedingung: über 45 sein oder eine Behinderung haben und nicht mit jemand anderem verheiratet sein. Wer jünger ist oder wieder heiratet, erhält einmalig den Betrag von zwei Jahresrenten.\n\nMit den Regeln von 2026 steigen die Renten jedes Jahr mit den Lebenshaltungskosten, und es gibt eine 13. Rente.\n\nAuch für die Beerdigung gibt es Geld: bis zum Fünffachen des Durchschnittslohns. Bewahren Sie die Rechnungen des Bestattungsinstituts auf.',
      },
    },
    {
      h: { es: 'Me accidenté: ¿qué hago ese mismo día?', en: 'I had an accident: what do I do that same day?' },
      p: {
        es: 'Uno, busque atención médica y diga claro: “Esto me pasó trabajando”. Esa frase debe quedar escrita en el papel de la clínica.\n\nDos, avise a su jefe por escrito. Un WhatsApp con la hora y el lugar sirve de prueba. Pídale que lo reporte al IDOPPRIL sin esperar.\n\nTres, guarde todo: certificado médico, fotos, recetas, los nombres de quienes vieron y sus recibos de pago.\n\nCuatro, si fue en la calle, pida el acta de tránsito. Ahí se ve que era su ruta normal.\n\nSi el jefe no quiere reportar, vaya usted. En la DIDA, la oficina que defiende a los asegurados, lo orientan.',
        en: 'One, get medical care and say clearly: “This happened to me at work.” That sentence must be written on the clinic’s paper.\n\nTwo, tell your boss in writing. A WhatsApp with the time and place serves as proof. Ask them to report it to IDOPPRIL without waiting.\n\nThree, keep everything: medical certificate, photos, prescriptions, the names of those who saw it and your payslips.\n\nFour, if it was on the road, ask for the traffic report. It shows you were on your normal route.\n\nIf the boss won’t report it, go yourself. DIDA, the office that defends insured people, will guide you.',
      },
    },
    {
      h: { es: '¿Y si no me tenían en la TSS, o me dicen que no?', en: 'What if I wasn’t registered with the TSS, or they say no?' },
      p: {
        es: 'Si el patrón no lo inscribió, o reportó un sueldo más bajo que el suyo, la Ley 87-01 lo hace responsable. Lo que el seguro no le pague por esa falta, tiene que pagarlo él.\n\nSi el IDOPPRIL le niega algo o le paga de menos, no se quede callado. Usted tiene 30 días desde que se lo comunican para reclamar ante la SISALRIL, la superintendencia que lo vigila. Pida la respuesta por escrito, porque ahí empieza a correr el plazo.\n\nSi no está conforme con lo que dijo el médico, también puede impugnarlo. Un abogado de Juris puede revisar los papeles y llevar el reclamo.',
        en: 'If the employer did not register you, or reported a lower wage than yours, Law 87-01 makes them responsible. What the insurance fails to pay because of that, they must pay.\n\nIf IDOPPRIL refuses something or pays you too little, don’t stay quiet. You have 30 days from the notice to appeal to SISALRIL, the superintendency that supervises it. Ask for the answer in writing, because that is when the clock starts.\n\nIf you disagree with what the doctor said, you can challenge that too. A Juris lawyer can go over the papers and take the claim forward.',
      },
    },
  ],
  story: {
    es: 'Wilkin trabajaba en una ebanistería de Moca. Una tarde la sierra le llevó la punta de dos dedos. El dueño lo montó en la camioneta y le dijo: “En la clínica diga que fue en su casa, para no complicarnos”. Wilkin dijo la verdad, y la doctora la escribió. Su hermana le mandó al dueño un WhatsApp con la hora y una foto de la sierra. El accidente se reportó, y el seguro cubrió la operación y el reposo. Después los médicos le pusieron un 12 % de lesión. Con la regla vieja no le tocaba nada, porque se pagaba desde el 15 %. Con esta ley le tocó un pago de varios sueldos. Hoy Wilkin trabaja en el mismo taller, y la sierra tiene su protector puesto.',
    en: 'Wilkin worked in a cabinet workshop in Moca. One afternoon the saw took the tips of two fingers. The owner put him in the pickup and told him: “At the clinic, say it was at home, so we don’t complicate things.” Wilkin told the truth, and the doctor wrote it down. His sister sent the owner a WhatsApp with the time and a photo of the saw. The accident was reported, and the insurance covered the operation and the rest. Later the doctors rated his injury at 12%. Under the old rule he was due nothing, because payment began at 15%. Under this law he was due a payment of several salaries. Today Wilkin works in the same workshop, and the saw has its guard on.',
  },
  history: [
    { year: '1949', es: 'La Ley 1896, del 30 de diciembre, organiza los Seguros Sociales, la base del viejo Seguro Social.', en: 'Law 1896, of 30 December, organises social insurance, the base of the old Seguro Social.' },
    { year: '2001', es: 'La Ley 87-01 crea el sistema actual y deja el seguro de accidentes de trabajo en manos del Seguro Social (IDSS).', en: 'Law 87-01 creates today’s system and leaves work-accident insurance in the hands of the Seguro Social (IDSS).' },
    { year: '2019', es: 'La Ley 397-19, del 30 de septiembre, cierra el Seguro Social, crea el IDOPPRIL y mejora los pagos por lesión y por muerte.', en: 'Law 397-19, of 30 September, closes the Seguro Social, creates IDOPPRIL and improves the payments for injury and death.' },
    { year: '2026', es: 'El Decreto 287-26 trae un reglamento nuevo: trayecto más claro, teletrabajo, primer mes de empleo, pensión número 13 y gastos del entierro.', en: 'Decree 287-26 brings new rules: a clearer journey to work, remote work, the first month on the job, a 13th pension and funeral costs.', de: 'Das Decreto 287-26 bringt neue Regeln: klarerer Arbeitsweg, Homeoffice, erster Arbeitsmonat, 13. Rente und Beerdigungskosten.' },
  ],
  quiz: [
    { q: { es: 'Si lo chocan en el motor camino al trabajo, el seguro de riesgos laborales no tiene nada que ver.', en: 'If you are hit on your motorbike on the way to work, the work-risk insurance has nothing to do with it.' }, true: false, a: { es: 'Falso. El camino normal de ida y vuelta al trabajo está cubierto.', en: 'False. Your normal way to work and back is covered.' } },
    { q: { es: 'El patrón puede descontarle a usted una parte de este seguro.', en: 'The employer can take part of this insurance from your wage.' }, true: false, a: { es: 'Falso. A diferencia de la pensión y el seguro médico, este lo paga el patrón completo.', en: 'False. Unlike the pension and health insurance, the employer pays all of this one.' } },
    { q: { es: 'Una lesión permanente del 10 % puede darle derecho a un pago.', en: 'A permanent injury of 10% can give you the right to a payment.' }, true: true, a: { es: 'Cierto. Esta ley bajó el mínimo: ahora se paga cuando pasa del 5 %.', en: 'True. This law lowered the minimum: payment now starts above 5%.' } },
  ],
  joke: null,
  articles: [
    { n: '5', es: 'El IDOPPRIL administra y paga el seguro de riesgos laborales, contrata la atención médica y promueve la prevención.', en: 'IDOPPRIL runs and pays the work-risk insurance, hires the medical care and promotes prevention.' },
    { n: '22', es: 'Lo que decida el IDOPPRIL se puede reclamar ante la SISALRIL dentro de los 30 días de la notificación.', en: 'IDOPPRIL’s decisions can be appealed to SISALRIL within 30 days of notice.' },
    { n: '31', es: 'Lista lo que da el seguro: atención médica, prótesis y lentes, subsidio, indemnización, pensión y gastos fúnebres.', en: 'Lists what the insurance gives: medical care, prostheses and glasses, allowance, compensation, pension and funeral costs.' },
    { n: '32', es: 'Fija los pagos según el grado de la lesión y la pensión para los sobrevivientes.', en: 'Sets the payments by degree of injury and the pension for survivors.' },
    { n: '33', es: 'Da hasta cinco veces el sueldo promedio para los gastos del entierro.', en: 'Gives up to five times the average wage for funeral costs.' },
    { n: '36', es: 'Disuelve el Instituto Dominicano de Seguros Sociales y reparte sus funciones.', en: 'Dissolves the Instituto Dominicano de Seguros Sociales and shares out its functions.' },
  ],
  faq: [
    { q: { es: '¿Qué hago si tuve un accidente de trabajo?', en: 'What do I do if I had a work accident?' }, a: { es: 'Vaya al médico y diga que fue trabajando. Avise a su jefe por escrito y pídale que lo reporte al IDOPPRIL enseguida. Guarde los papeles médicos, las fotos y los nombres de los testigos.', en: 'See a doctor and say it happened at work. Tell your boss in writing and ask them to report it to IDOPPRIL at once. Keep the medical papers, photos and the names of witnesses.' } },
    { q: { es: '¿La ARL y el IDOPPRIL son lo mismo?', en: 'Are the ARL and IDOPPRIL the same thing?' }, a: { es: 'El IDOPPRIL es quien reemplazó a la ARL Salud Segura en 2019. Mucha gente todavía le dice “la ARL”, pero el seguro lo paga el IDOPPRIL.', en: 'IDOPPRIL is what replaced ARL Salud Segura in 2019. Many people still say “the ARL”, but the insurance is paid by IDOPPRIL.' } },
    { q: { es: '¿Cuánto tiempo tengo para reclamar un accidente de trabajo?', en: 'How long do I have to claim for a work accident?' }, a: { es: 'El derecho al seguro se pierde a los cinco años, según la Ley 87-01. Pero si el IDOPPRIL ya le respondió y usted no está de acuerdo, el plazo es de solo 30 días.', en: 'The right to the insurance is lost after five years, under Law 87-01. But if IDOPPRIL has already answered and you disagree, you have only 30 days.' } },
    { q: { es: '¿Me toca si me accidento trabajando desde mi casa?', en: 'Am I covered if I have an accident working from home?' }, a: { es: 'El reglamento de 2026, el Decreto 287-26, ya incluye el teletrabajo. Tiene que ser haciendo su trabajo, así que anote la hora, qué estaba haciendo y avise enseguida.', en: 'The 2026 rules, Decree 287-26, now include remote work. It must happen while doing your job, so note the time and what you were doing, and report it at once.' } },
    {
      q: { es: '¿Me cubre si me accidento en mis primeros días de trabajo?', en: 'Am I covered if I have an accident in my first days at work?', de: 'Bin ich versichert, wenn ich in den ersten Arbeitstagen verunglücke?' },
      a: { es: 'Sí. El reglamento de 2026 protege al trabajador que se accidenta en su primer mes de empleo, aunque las cotizaciones todavía no estén completas. Guarde algo que pruebe el día en que empezó: el contrato, un mensaje o un carnet.', en: 'Yes. The 2026 rules protect a worker who has an accident in their first month on the job, even if the contributions are not complete yet. Keep something that proves the day you started: the contract, a message or a badge.', de: 'Ja. Die Regeln von 2026 schützen Arbeitnehmer, die im ersten Arbeitsmonat verunglücken, auch wenn die Beiträge noch nicht vollständig sind. Bewahren Sie etwas auf, das Ihren ersten Arbeitstag belegt: den Vertrag, eine Nachricht oder einen Ausweis.' },
    },
    { q: { es: '¿Qué pasó con el Seguro Social (IDSS)?', en: 'What happened to the Seguro Social (IDSS)?' }, a: { es: 'Esta ley lo cerró. Sus afiliados de salud pasaron a SeNaSa, las estancias infantiles al INAIPI y sus centros médicos al Servicio Nacional de Salud. Las pensiones viejas las lleva la Dirección General de Jubilaciones y Pensiones.', en: 'This law closed it. Its health members went to SeNaSa, its nurseries to INAIPI and its medical centres to the National Health Service. The old pensions are handled by the Dirección General de Jubilaciones y Pensiones.' } },
  ],
  services: ['accidente-trabajo', 'enfermedad-licencia-medica', 'muerte-trabajador', 'seguridad-salud-trabajo'],
  related: ['ley-87-01-seguridad-social', 'ley-16-92-codigo-de-trabajo', 'ley-342-22-primera-infancia'],
  sources: [
    { name: 'Biblioteca del Congreso Nacional: Gaceta Oficial 2019, núm. 10956 del 1 de octubre de 2019, Ley 397-19 (PDF del año, páginas 3649–3670)', url: 'https://bibliotecadelcongreso.gob.do/gaceta/Gaceta_oficial_2019.pdf' },
    { name: 'Presidencia de la República, 2026: nuevo Reglamento del Seguro de Riesgos Laborales, Decreto 287-26', url: 'https://presidencia.gob.do/noticias/nuevo-reglamento-del-seguro-de-riesgos-laborales-amplia-cobertura-y-fortalece-derechos-de' },
    { name: 'Presidencia de la República, 11 de diciembre de 2026: avances del CNSS (pensión número 13 e indexación anual en riesgos laborales)', url: 'https://presidencia.gob.do/noticias/cnss-destaca-avances-en-salud-pensiones-y-riesgos-laborales-en-2026' },
    { name: 'Superintendencia de Bancos: Ley 87-01 y sus modificaciones, artículos 185 al 207 (PDF)', url: 'https://sb.gob.do/media/qd4piiir/ley_8701_y_sus_modificaciones_actualizado_julio_2020_2.pdf' },
  ],
  checked: '2026-12-23',
  fulltext: { name: 'Biblioteca del Congreso Nacional (Gaceta Oficial núm. 10956, 1 de octubre de 2019)', url: 'https://bibliotecadelcongreso.gob.do/gaceta/Gaceta_oficial_2019.pdf', fetched: '2026-12-23', edition: { es: 'texto original de la Gaceta Oficial (páginas 3649–3670 del tomo de 2019)', en: 'original text of the Official Gazette (pages 3649–3670 of the 2019 volume)' }, ocr: false, page: 3649 },
};
