// Ley núm. 379 de 1981, régimen de jubilaciones y pensiones del Estado. Read in the Gaceta Oficial (No. 9570, 15 December 1981),
// beside the Senate archive file. That file also holds the first draft (automatic retirement at 65, article 6 without the
// spouse), which the President objected to: the law as published says 60 and names the spouse first.
module.exports = {
  id: 'ley-379-81-pensiones-del-estado',
  number: '379-81',
  kind: 'ley',
  short: { es: 'Ley de pensiones y jubilaciones del Estado', en: 'State Pensions and Retirement Law', de: 'Gesetz über staatliche Renten und Ruhestand' },
  official: 'Ley núm. 379, que establece un nuevo régimen de jubilaciones y pensiones del Estado dominicano para los funcionarios y empleados públicos',
  date: '1981-12-11',
  gaceta: 'G. O. núm. 9570',
  status: {
    code: 'vigente',
    note: {
      es: 'Sigue vigente, pero solo para un grupo: los pensionados y jubilados que ya tenía y los empleados públicos que se quedaron en este sistema cuando la Ley 87-01 creó la seguridad social con las AFP (artículos 35, 38 y 43 de la Ley 87-01).',
      en: 'Still in force, but only for one group: the pensioners and retirees it already covered and the public employees who stayed in this system when Law 87-01 created the social security system with pension funds (AFPs) (articles 35, 38 and 43 of Law 87-01).',
    },
  },
  topic: 'trabajo',
  summary: {
    es: 'La Ley 379-81 de pensiones del Estado explicada fácil: 60 años y 20 de servicio, retiro automático, pensión por enfermedad y a quién cubre hoy.',
    en: 'Law 379-81 on State pensions made simple: age 60 and 20 years of service, automatic retirement, disability pension and who it covers today.',
    de: 'Die Ley 379-81 über staatliche Renten einfach erklärt: 60 Jahre und 20 Dienstjahre, automatischer Ruhestand, Rente bei Krankheit und wen sie heute erfasst.',
  },
  intro: {
    es: 'La Ley 379 de 1981 es la vieja ley de pensiones de los empleados civiles del Estado: la gente de los ministerios y las oficinas públicas. Dice cuándo uno se puede retirar con pensión, cómo se calcula y qué recibe la familia cuando el pensionado muere. Desde la Ley 87-01, los empleados nuevos van a las AFP, pero esta ley sigue viva para los que ya estaban en ella.',
    en: 'Law 379 of 1981 is the old pensions law for the State’s civil employees: the people of the ministries and public offices. It says when you can retire on a pension, how it is worked out and what the family receives when the pensioner dies. Since Law 87-01, new employees go to the pension funds (AFPs), but this law lives on for those who were already in it.',
    de: 'Die Ley 379 von 1981 ist das alte Rentengesetz für die zivilen Angestellten des Staates: die Menschen in den Ministerien und Behörden. Es sagt, wann man mit Rente in den Ruhestand gehen kann, wie sie berechnet wird und was die Familie erhält, wenn der Rentner stirbt. Seit der Ley 87-01 gehen neue Angestellte zu den Rentenfonds (AFP), aber für alle, die schon in diesem System waren, gilt dieses Gesetz weiter.',
  },
  rights: [
    { es: 'Si trabajó para el Estado 20 años o más y tiene 60 años, le toca una pensión de por vida.', en: 'If you worked for the State 20 years or more and are 60, you get a pension for life.', de: 'Wenn Sie 20 Jahre oder länger für den Staat gearbeitet haben und 60 sind, steht Ihnen eine lebenslange Rente zu.' },
    { es: 'Su pensión no puede ser menor que el salario mínimo nacional y no paga impuestos.', en: 'Your pension can’t be less than the national minimum wage and pays no taxes.' },
    { es: 'Tiene derecho a que la pensión se actualice cada cierto tiempo con el costo de la vida.', en: 'You have the right to have your pension updated from time to time with the cost of living.' },
    { es: 'Si se enferma y no puede trabajar, con cinco años de servicio o más puede recibir pensión, con el aval de tres médicos del Estado.', en: 'If you fall ill and can’t work, with five years of service or more you can get a pension, certified by three State doctors.', de: 'Wenn Sie krank werden und nicht arbeiten können, können Sie ab fünf Dienstjahren eine Rente erhalten, wenn drei staatliche Ärzte das bescheinigen.' },
    { es: 'Si muere, su esposo o esposa recibe 12 meses completos de su pensión. Si no hay, sus hijos menores. También cuentan los padres que dependían de usted.', en: 'If you die, your husband or wife gets 12 full months of your pension. If there is none, your minor children. Parents who depended on you count too.', de: 'Wenn Sie sterben, erhält Ihr Ehepartner 12 volle Monatsrenten. Gibt es keinen, erhalten sie Ihre minderjährigen Kinder. Auch Eltern, die von Ihnen abhängig waren, zählen.' },
    { es: 'Si autoriza un descuento del 2 %, su familia sigue cobrando cuando usted muera.', en: 'If you authorise a 2% deduction, your family keeps receiving money after you die.' },
  ],
  duties: [
    { es: 'Si pasa de 30 años de servicio y tiene 60 de edad, o pasa de 35 años de servicio, el retiro es obligatorio.', en: 'If you have more than 30 years of service and are 60, or more than 35 years of service, retirement is compulsory.', de: 'Wenn Sie mehr als 30 Dienstjahre haben und 60 sind, oder mehr als 35 Dienstjahre, ist der Ruhestand Pflicht.' },
    { es: 'No puede cobrar más de una pensión por esta ley.', en: 'You can’t collect more than one pension under this law.' },
    { es: 'Si vuelve a cobrar sueldo en el Estado, la pensión se para mientras trabaje. Cuando termine, vuelve, y esos años cuentan.', en: 'If you go back on a State salary, the pension stops while you work. When you finish, it comes back, and those years count.', de: 'Wenn Sie wieder ein Gehalt vom Staat beziehen, ruht die Rente, solange Sie arbeiten. Danach lebt sie wieder auf, und diese Jahre zählen mit.' },
  ],
  parts: [
    {
      h: { es: '¿Esta ley todavía me toca a mí?', en: 'Does this law still apply to me?' },
      p: {
        es: 'Depende de cuándo empezó a trabajar para el Estado. La Ley 87-01, que creó la seguridad social con las AFP, dejó viva la Ley 379 para tres grupos: los que ya estaban pensionados o jubilados, los que estaban en proceso de retiro y los empleados públicos que se quedaron en el sistema viejo.\n\nEl artículo 38 de la Ley 87-01 dice que permanecen en este sistema de reparto los trabajadores del sector público y de las instituciones autónomas y descentralizadas amparados por la Ley 379, de cualquier edad, salvo los que quisieron pasarse a las AFP. Los que entraron a trabajar después van a las AFP.',
        en: 'It depends on when you started working for the State. Law 87-01, which created social security with pension funds (AFPs), kept Law 379 alive for three groups: those already pensioned or retired, those in the process of retiring, and public employees who stayed in the old system.\n\nArticle 38 of Law 87-01 says that public sector workers and workers of autonomous and decentralised bodies covered by Law 379, of any age, remain in this pay-as-you-go system, except those who chose to move to the AFPs. People who joined later go to the AFPs.',
      },
    },
    {
      h: { es: '¿Cuándo me puedo retirar con pensión?', en: 'When can I retire on a pension?', de: 'Wann kann ich mit Rente in den Ruhestand gehen?' },
      p: {
        es: 'La regla de la ley es esta: si trabajó para el Estado 20 años o más y ya tiene 60 de edad, puede retirarse con una pensión de por vida.\n\nHay dos casos en que el retiro es automático y obligatorio. Uno: cuando pasa de 30 años de servicio y tiene 60 de edad. Dos: cuando pasa de 35 años de servicio, no importa la edad.\n\nLos años se suman todos, aunque haya trabajado en distintas oficinas del Estado. Cuentan también los de las instituciones autónomas y descentralizadas.',
        en: 'The law’s rule is this: if you worked for the State for 20 years or more and are already 60, you can retire on a pension for life.\n\nThere are two cases in which retirement is automatic and compulsory. One: when you pass 30 years of service and are 60. Two: when you pass 35 years of service, whatever your age.\n\nAll the years are added up, even if you worked in different State offices. Years in autonomous and decentralised bodies count too.',
        de: 'Die Regel des Gesetzes lautet: Wenn Sie 20 Jahre oder länger für den Staat gearbeitet haben und schon 60 sind, können Sie mit einer lebenslangen Rente in den Ruhestand gehen.\n\nIn zwei Fällen ist der Ruhestand automatisch und Pflicht. Erstens: wenn Sie mehr als 30 Dienstjahre haben und 60 sind. Zweitens: wenn Sie mehr als 35 Dienstjahre haben, egal wie alt Sie sind.\n\nAlle Jahre werden zusammengezählt, auch wenn Sie in verschiedenen Behörden gearbeitet haben. Auch die Jahre in autonomen und dezentralen Einrichtungen zählen.',
      },
    },
    {
      h: { es: '¿Cuánto me van a pagar?', en: 'How much will I be paid?', de: 'Wie viel bekomme ich?' },
      p: {
        es: 'Se saca el promedio de su sueldo de los últimos tres años. De ahí le toca una parte, según los años que trabajó:\n\nDe 20 a 25 años de servicio: el 60 %.\n\nDe 25 a 30 años: el 70 %.\n\nMás de 30 años: el 80 %.\n\nHay un piso y un techo. La pensión no puede ser menor que el salario mínimo nacional, ni mayor que ocho de esos salarios. Y no paga impuestos.\n\nLa Ley 87-01 añade otra cosa: la pensión se debe actualizar cada cierto tiempo con el costo de la vida.',
        en: 'The average of your salary over the last three years is worked out. From that you get a share, depending on the years you worked:\n\nFrom 20 to 25 years of service: 60%.\n\nFrom 25 to 30 years: 70%.\n\nMore than 30 years: 80%.\n\nThere is a floor and a ceiling. The pension can’t be lower than the national minimum wage, nor higher than eight of those wages. And it pays no taxes.\n\nLaw 87-01 adds one more thing: the pension must be updated from time to time with the cost of living.',
        de: 'Zuerst wird Ihr Durchschnittsgehalt der letzten drei Jahre berechnet. Davon erhalten Sie je nach Dienstjahren einen Teil:\n\nVon 20 bis 25 Dienstjahren: 60 %.\n\nVon 25 bis 30 Jahren: 70 %.\n\nMehr als 30 Jahre: 80 %.\n\nEs gibt eine Unter- und eine Obergrenze. Die Rente darf nicht niedriger sein als der nationale Mindestlohn und nicht höher als acht dieser Löhne. Steuern zahlen Sie darauf nicht.\n\nDie Ley 87-01 fügt hinzu: Die Rente muss von Zeit zu Zeit an die Lebenshaltungskosten angepasst werden.',
      },
    },
    {
      h: { es: '¿Y si me enfermo antes de cumplir la edad?', en: 'What if I fall ill before reaching retirement age?', de: 'Und wenn ich vor dem Rentenalter krank werde?' },
      p: {
        es: 'La ley piensa en eso. Si tiene cinco años de servicio o más, puede pedir una pensión aunque le falten edad y años.\n\nHacen falta dos cosas. Una: tres médicos de un hospital del Estado deben certificar que la enfermedad no lo deja trabajar. Dos: debe probar que no tiene otros medios para mantenerse. La pensión la concede el Presidente.\n\nSe paga sobre el promedio del sueldo de los últimos tres años. De cinco a quince años de servicio, el 70 %. Con más de quince, el 80 %. Puede ser por un tiempo o de por vida.',
        en: 'The law thinks of that. If you have five years of service or more, you can ask for a pension even if you lack the age and the years.\n\nTwo things are needed. One: three doctors from a State hospital must certify that the illness keeps you from working. Two: you must show that you have no other means of support. The President grants the pension.\n\nIt is paid on the average salary of the last three years. From five to fifteen years of service, 70%. Over fifteen, 80%. It can be for a time or for life.',
        de: 'Das Gesetz denkt daran. Ab fünf Dienstjahren können Sie eine Rente beantragen, auch wenn Ihnen Alter und Dienstjahre noch fehlen.\n\nZwei Dinge sind nötig. Erstens: Drei Ärzte eines staatlichen Krankenhauses müssen bescheinigen, dass Sie wegen der Krankheit nicht arbeiten können. Zweitens: Sie müssen nachweisen, dass Sie keine anderen Mittel zum Leben haben. Die Rente bewilligt der Präsident.\n\nGrundlage ist das Durchschnittsgehalt der letzten drei Jahre. Bei fünf bis fünfzehn Dienstjahren sind es 70 %, bei mehr als fünfzehn 80 %. Die Rente kann befristet sein oder lebenslang gelten.',
      },
    },
    {
      h: { es: '¿Qué le queda a mi familia si yo muero?', en: 'What does my family get if I die?', de: 'Was bekommt meine Familie, wenn ich sterbe?' },
      p: {
        es: 'Primero, 12 meses completos de la pensión. Los recibe el esposo o la esposa. Si no hay, los hijos menores. También cuentan los padres que dependían del pensionado.\n\nDespués de eso no queda nada más, salvo que el pensionado haya autorizado en vida un descuento del 2 % de su pensión. Con ese descuento, la familia sigue cobrando la pensión: 40 % para el cónyuge, 30 % para los hijos menores y 30 % para los padres que dependían de él. Si no hay padres, va mitad y mitad entre el cónyuge y los hijos. Si queda uno solo, lo recibe todo.\n\nEse beneficio termina si el cónyuge se casa de nuevo, o cuando los hijos llegan a la mayoría de edad.',
        en: 'First, 12 full months of the pension. The husband or wife receives them. If there is none, the minor children. Parents who depended on the pensioner count too.\n\nAfter that there is nothing more, unless the pensioner authorised in life a 2% deduction from the pension. With that deduction, the family keeps receiving the pension: 40% for the spouse, 30% for the minor children and 30% for dependent parents. If there are no parents, it goes half and half to the spouse and the children. If only one is left, they receive it all.\n\nThe benefit ends if the spouse remarries, or when the children come of age.',
        de: 'Zuerst 12 volle Monatsrenten. Sie gehen an den Ehepartner. Gibt es keinen, gehen sie an die minderjährigen Kinder. Auch Eltern, die vom Rentner abhängig waren, zählen.\n\nDanach gibt es nach diesem Gesetz nichts mehr, außer der Rentner hat zu Lebzeiten einem Abzug von 2 % seiner Rente zugestimmt. Dann erhält die Familie die Rente weiter: 40 % der Ehepartner, 30 % die minderjährigen Kinder und 30 % die abhängigen Eltern. Gibt es keine Eltern, teilen sich Ehepartner und Kinder die Rente je zur Hälfte. Bleibt nur einer übrig, erhält er alles.\n\nDas endet, wenn der Ehepartner wieder heiratet oder wenn die Kinder volljährig werden.',
      },
    },
    {
      h: { es: '¿Cómo se pide la pensión?', en: 'How do you apply for the pension?', de: 'Wie beantragt man die Rente?' },
      p: {
        es: 'La pide usted, por la vía de Hacienda, y la concede el Presidente por decreto. El decreto sale en la Gaceta Oficial. En los casos de retiro automático, la ley manda a Hacienda a hacer el trámite sin esperar su solicitud.\n\nPuede avisar por escrito tres meses antes de cumplir la edad y los años. Si avisó, al llegar la fecha deja de trabajar y le siguen pagando el sueldo completo hasta que salga el decreto. Esa diferencia no se devuelve.\n\nOjo: por esta ley no se puede cobrar más de una pensión. Y los militares, los policías y los empleados de los ayuntamientos van por leyes especiales.',
        en: 'You apply for it, through the Treasury (Hacienda), and the President grants it by decree. The decree appears in the Official Gazette. In cases of automatic retirement, the law tells Hacienda to do the paperwork without waiting for your request.\n\nYou can give written notice three months before you reach the age and the years. If you did, you stop work on that date and keep receiving your full salary until the decree comes out. You don’t pay back the difference.\n\nNote: you can’t collect more than one pension under this law. And the military, the police and town hall employees come under special laws.',
        de: 'Sie beantragen sie über das Finanzministerium (Hacienda), und der Präsident bewilligt sie per Dekret. Das Dekret erscheint im Amtsblatt. Beim automatischen Ruhestand muss das Ministerium das Verfahren von sich aus einleiten, ohne auf Ihren Antrag zu warten.\n\nSie können drei Monate, bevor Sie Alter und Dienstjahre erreichen, schriftlich Bescheid geben. Dann hören Sie zu diesem Datum auf zu arbeiten und bekommen Ihr volles Gehalt weiter, bis das Dekret erscheint. Den Unterschied müssen Sie nicht zurückzahlen.\n\nAchtung: Nach diesem Gesetz gibt es nicht mehr als eine Rente. Und für Militär, Polizei und Angestellte der Gemeinden gelten besondere Gesetze.',
      },
    },
  ],
  story: {
    es: 'Don Cristino pasó 33 años en una oficina de Obras Públicas en Neiba. Empezó en 1993, así que cuando llegó la Ley 87-01 se quedó en el sistema viejo de la Ley 379. Este año cumplió 60, y su nieta, que estudia en Barahona, le busca la ley en el celular: con más de 30 años de servicio y 60 de edad, el retiro es automático. Don Cristino junta las certificaciones de cada oficina donde trabajó, porque la ley suma todos los años. La nieta saca la cuenta: por pasar de 30 años, le toca el 80 % del promedio de su sueldo. También le dice que puede autorizar el descuento del 2 % para que, el día que falte, doña Felicia siga cobrando. Don Cristino firma y dice: “Treinta y tres años sentado en esa silla, y ahora me toca la hamaca”.',
    en: 'Don Cristino spent 33 years in a Public Works office in Neiba. He started in 1993, so when Law 87-01 arrived he stayed in the old system under Law 379. This year he turned 60, and his granddaughter, who studies in Barahona, looks up the law on her phone: with more than 30 years of service and age 60, retirement is automatic. Don Cristino gathers the certificates from every office where he worked, because the law adds up all the years. His granddaughter does the sum: for passing 30 years, he gets 80% of his average salary. She also tells him he can authorise the 2% deduction so that, when he is gone, Doña Felicia keeps receiving money. Don Cristino signs and says: “Thirty-three years sitting in that chair, and now it’s the hammock’s turn.”',
    de: 'Don Cristino hat 33 Jahre in einem Büro für öffentliche Bauten in Neiba verbracht. Er fing 1993 an. Als die Ley 87-01 kam, blieb er deshalb im alten System der Ley 379. Dieses Jahr ist er 60 geworden, und seine Enkelin, die in Barahona studiert, sucht das Gesetz auf dem Handy heraus: Mit mehr als 30 Dienstjahren und 60 Jahren ist der Ruhestand automatisch. Don Cristino sammelt die Bescheinigungen aller Büros, in denen er gearbeitet hat, denn das Gesetz zählt alle Jahre zusammen. Die Enkelin rechnet: Wegen der mehr als 30 Jahre stehen ihm 80 % seines Durchschnittsgehalts zu. Sie sagt ihm auch, dass er dem Abzug von 2 % zustimmen kann, damit Doña Felicia nach seinem Tod weiter Geld bekommt. Don Cristino unterschreibt und sagt: „Dreiunddreißig Jahre auf diesem Stuhl, und jetzt ist die Hängematte dran.“',
  },
  history: [
    { year: '1981', es: 'El 11 de diciembre se promulga la Ley 379 de pensiones y jubilaciones del Estado. Antes, leyes de 1964 y 1966 les habían puesto a todas las pensiones un tope de 400 y luego de 300 pesos al mes.', en: 'On 11 December Law 379 on State pensions is promulgated. Before it, laws of 1964 and 1966 had capped every pension at 400 and then 300 pesos a month.', de: 'Am 11. Dezember wird die Ley 379 über die staatlichen Renten verkündet. Vorher hatten Gesetze von 1964 und 1966 alle Renten auf 400 und dann auf 300 Pesos im Monat begrenzt.' },
    { year: '2001', es: 'La Ley 87-01 crea la seguridad social con las AFP. Los nuevos empleados van al sistema nuevo, pero la Ley 379 sigue viva para los pensionados y los que se quedaron en el sistema viejo.', en: 'Law 87-01 creates the social security system with pension funds (AFP). New employees go to the new system, but Law 379 lives on for existing pensioners and those who stayed in the old one.' },
  ],
  quiz: [
    { q: { es: 'La Ley 87-01 de las AFP borró del todo la vieja ley de pensiones del Estado.', en: 'Law 87-01 on pension funds wiped out the old State pensions law completely.' }, true: false, a: { es: 'No. La dejó viva para los que ya estaban pensionados, los que estaban en proceso de retiro y los que se quedaron en el sistema viejo.', en: 'No. It kept it alive for those already retired, those in the process of retiring and those who stayed in the old system.' } },
    { q: { es: 'Con esta ley, la pensión no puede ser menor que el salario mínimo nacional.', en: 'Under this law, the pension can’t be lower than the national minimum wage.' }, true: true, a: { es: 'Sí. La ley lo dice, y además la pensión está libre de impuestos.', en: 'Yes. The law says so, and the pension is also tax-free.' } },
    { q: { es: 'Un pensionado del Estado puede volver a cobrar sueldo en el gobierno y seguir con su pensión.', en: 'A State pensioner can go back to a paid government job and keep the pension.' }, true: false, a: { es: 'No. Si vuelve a un puesto con sueldo en el Estado, deja de recibir la pensión.', en: 'No. If they return to a paid State post, the pension stops.' } },
  ],
  joke: {
    es: 'Mi tío lleva tres años esperando el decreto de su pensión. Dice que no se preocupa: total, la ley dice que es de por vida, y él piensa vivir para cobrarla.',
    en: 'My uncle has been waiting three years for his pension decree. He says he is not worried: after all, the law says it is for life, and he plans to live long enough to collect it.',
  },
  articles: [
    { n: '1', es: 'Jubilación con pensión de por vida con 20 años de servicio y 60 de edad. Es automática al pasar de 30 años de servicio con 60 de edad, o al pasar de 35 años de servicio a cualquier edad.', en: 'Retirement on a lifelong pension with 20 years of service and age 60. It is automatic after more than 30 years of service at age 60, or more than 35 years of service at any age.', de: 'Ruhestand mit lebenslanger Rente ab 20 Dienstjahren und 60 Jahren. Automatisch bei mehr als 30 Dienstjahren mit 60 Jahren oder bei mehr als 35 Dienstjahren in jedem Alter.' },
    { n: '2', es: 'La escala: 60 %, 70 % u 80 % del promedio del sueldo de los últimos tres años. No baja del salario mínimo nacional ni pasa de ocho.', en: 'The scale: 60%, 70% or 80% of the average salary of the last three years. Never below the national minimum wage nor above eight of them.', de: 'Die Staffelung: 60 %, 70 % oder 80 % des Durchschnittsgehalts der letzten drei Jahre. Nie unter dem nationalen Mindestlohn und nie über acht Mindestlöhnen.' },
    { n: '3', es: 'Pensión por invalidez o enfermedad para quien tenga cinco años de servicio o más, certificada por tres médicos de hospitales del Estado.', en: 'Disability or illness pension for those with five years of service or more, certified by three doctors from State hospitals.', de: 'Rente bei Invalidität oder Krankheit ab fünf Dienstjahren, bescheinigt von drei Ärzten staatlicher Krankenhäuser.' },
    { n: '6', es: 'Al morir el pensionado: 12 meses de pensión al cónyuge o, si no hay, a los hijos menores, y a los padres que dependían de él. Si autorizó el descuento del 2 %, la familia sigue cobrando la pensión.', en: 'On the pensioner’s death: 12 months of pension to the spouse or, if there is none, to the minor children, and to dependent parents. If the 2% deduction was authorised, the family keeps receiving the pension.', de: 'Beim Tod des Rentners: 12 Monatsrenten an den Ehepartner oder, wenn es keinen gibt, an die minderjährigen Kinder, und an abhängige Eltern. Wurde dem Abzug von 2 % zugestimmt, erhält die Familie die Rente weiter.' },
    { n: '11', es: 'No se puede tener más de una pensión por esta ley. Si el pensionado vuelve a un puesto con sueldo del Estado, la pensión se para mientras trabaje.', en: 'You can’t have more than one pension under this law. If the pensioner returns to a paid State post, the pension stops while they work.', de: 'Nach diesem Gesetz gibt es nicht mehr als eine Rente. Kehrt der Rentner auf eine bezahlte Stelle beim Staat zurück, ruht die Rente so lange.' },
    { n: '12', es: 'El empleado puede avisar con tres meses de anticipación que se acogerá a la pensión; el retiro automático es obligatorio al reunir el tiempo y la edad.', en: 'The employee may give three months\' notice of retirement; automatic retirement is compulsory once the time and age are met.' },
  ],
  faq: [
    {
      q: { es: '¿Cuáles son los requisitos para pensionarse por la Ley 379-81?', en: 'What are the requirements to retire under Law 379-81?', de: 'Was sind die Voraussetzungen für eine Rente nach der Ley 379-81?' },
      a: { es: 'Haber trabajado para el Estado 20 años o más y tener 60 de edad. Si pasa de 30 años de servicio y tiene 60 de edad, o si pasa de 35 años de servicio, el retiro es automático y obligatorio.', en: 'Having worked for the State for 20 years or more and being 60. If you have more than 30 years of service and are 60, or more than 35 years of service, retirement is automatic and compulsory.', de: 'Sie müssen 20 Jahre oder länger für den Staat gearbeitet haben und 60 sein. Mit mehr als 30 Dienstjahren und 60 Jahren oder mit mehr als 35 Dienstjahren ist der Ruhestand automatisch und Pflicht.' },
    },
    {
      q: { es: '¿La Ley 379-81 fue derogada por la Ley 87-01?', en: 'Was Law 379-81 repealed by Law 87-01?' },
      a: { es: 'No. La Ley 87-01 la mantiene vigente para los pensionados y jubilados que ya tenía, para los que estaban en proceso de retiro y para los empleados públicos que se quedaron en el sistema de reparto. Los nuevos empleados van a las AFP.', en: 'No. Law 87-01 keeps it in force for existing pensioners and retirees, for those in the process of retiring, and for public employees who stayed in the pay-as-you-go system. New employees go to the AFPs.' },
    },
    {
      q: { es: '¿Puedo trabajar en el Estado y cobrar la pensión al mismo tiempo?', en: 'Can I work for the State and collect the pension at the same time?', de: 'Kann ich für den Staat arbeiten und gleichzeitig die Rente beziehen?' },
      a: { es: 'No. Mientras tenga un puesto con sueldo en el Estado, la pensión se para. Cuando deje el puesto, vuelve a cobrarla. Y los años nuevos cuentan para subir en la escala.', en: 'No. While you hold a paid State post, the pension stops. When you leave the post, you receive it again. And the new years count towards a higher step on the scale.', de: 'Nein. Solange Sie eine bezahlte Stelle beim Staat haben, ruht die Rente. Wenn Sie die Stelle verlassen, bekommen Sie sie wieder. Und die neuen Jahre zählen für eine höhere Stufe.' },
    },
    {
      q: { es: '¿Qué reciben la viuda y los hijos cuando muere un pensionado del Estado?', en: 'What do the widow and children receive when a State pensioner dies?', de: 'Was erhalten Witwe und Kinder, wenn ein staatlicher Rentner stirbt?' },
      a: { es: 'La viuda o el viudo recibe 12 meses completos de la pensión. Si no hay, los reciben los hijos menores. También cuentan los padres que dependían de él. Si el pensionado autorizó el descuento del 2 %, la familia sigue cobrando la pensión después.', en: 'The widow or widower receives 12 full months of the pension. If there is none, the minor children receive them. Dependent parents count too. If the pensioner authorised the 2% deduction, the family keeps receiving the pension afterwards.', de: 'Die Witwe oder der Witwer erhält 12 volle Monatsrenten. Gibt es keinen Ehepartner, erhalten sie die minderjährigen Kinder. Auch abhängige Eltern zählen. Hat der Rentner dem Abzug von 2 % zugestimmt, bekommt die Familie die Rente auch danach.' },
    },
    {
      q: { es: '¿La pensión del Estado paga impuestos?', en: 'Is the State pension taxed?' },
      a: { es: 'La ley dice que estas pensiones quedan exentas de impuestos fiscales.', en: 'The law says these pensions are exempt from taxes.' },
    },
    {
      q: { es: '¿Cuánto por ciento del sueldo da la pensión del Estado?', en: 'What percentage of the salary does the State pension pay?', de: 'Wie viel Prozent des Gehalts zahlt die staatliche Rente?' },
      a: { es: 'Con 20 a 25 años de servicio, el 60 % del promedio de su sueldo de los últimos tres años. Con 25 a 30 años, el 70 %. Con más de 30, el 80 %. La ley pone un tope de ocho salarios mínimos nacionales.', en: 'With 20 to 25 years of service, 60% of your average salary over the last three years. With 25 to 30 years, 70%. With more than 30, 80%. The law sets a cap of eight national minimum wages.', de: 'Mit 20 bis 25 Dienstjahren sind es 60 % Ihres Durchschnittsgehalts der letzten drei Jahre. Mit 25 bis 30 Jahren 70 %. Mit mehr als 30 Jahren 80 %. Das Gesetz setzt eine Obergrenze von acht nationalen Mindestlöhnen.' },
    },
  ],
  services: ['pension-afp', 'fe-de-vida', 'recurso-administrativo', 'pension-servidor-publico'],
  related: ['ley-87-01-seguridad-social', 'ley-41-08-funcion-publica', 'ley-107-13-derechos-ante-la-administracion'],
  sources: [
    { name: 'Biblioteca del Congreso Nacional: Gaceta Oficial 1981, núm. 9570 del 15 de diciembre de 1981, Ley 379 (PDF del año, páginas 3031–3038)', url: 'https://bibliotecadelcongreso.gob.do/gaceta/Gaceta_oficial_1981.pdf' },
    { name: 'Senado, Memoria Histórica: expediente 609 de 1981, proyecto de ley sobre pensiones y jubilaciones del Estado (texto aprobado y aviso de promulgación del 11 de diciembre de 1981 con el núm. 379)', url: 'https://memoriahistorica.senadord.gob.do/items/a2b3b4d3-a6cb-4c07-9ce2-948d3b0afa76' },
    { name: 'Superintendencia de Bancos: Ley 87-01 y sus modificaciones (artículos 35, 38 y 43)', url: 'https://sb.gob.do/media/qd4piiir/ley_8701_y_sus_modificaciones_actualizado_julio_2020_2.pdf' },
  ],
  checked: '2026-12-23',
  fulltext: { name: 'Biblioteca del Congreso Nacional (Gaceta Oficial núm. 9570, 15 de diciembre de 1981)', url: 'https://bibliotecadelcongreso.gob.do/gaceta/Gaceta_oficial_1981.pdf', fetched: '2026-12-23', edition: { es: 'texto original de la Gaceta Oficial (páginas 3031–3038 del tomo de 1981)', en: 'original text of the Official Gazette (pages 3031–3038 of the 1981 volume)', de: 'Originaltext des Amtsblatts (Seiten 3031–3038 des Bandes von 1981)' }, ocr: true, page: 3031 },
};
