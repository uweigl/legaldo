// Ley núm. 172-13, sobre protección integral de los datos personales. Sources at the end.
module.exports = {
  id: 'ley-172-13-proteccion-de-datos',
  number: '172-13',
  kind: 'ley',
  short: { es: 'Ley de Protección de Datos Personales', en: 'Personal Data Protection Law', de: 'Gesetz zum Schutz personenbezogener Daten' },
  official: 'Ley núm. 172-13 que tiene por objeto la protección integral de los datos personales asentados en archivos, registros públicos, bancos de datos u otros medios técnicos de tratamiento de datos destinados a dar informes, sean estos públicos o privados',
  date: '2013-12-13',
  gaceta: 'G. O. núm. 10737',
  status: {
    code: 'vigente',
    note: {
      es: 'Vigente. Derogó la Ley 288-05 sobre las Sociedades de Información Crediticia (los burós de crédito). La Superintendencia de Bancos la lista como vigente. Desde agosto de 2026, el nuevo Código Penal (Ley 74-25) castiga además el robo de identidad (artículo 188) y el uso de datos ajenos sin permiso (artículo 198).',
      en: 'In force. It repealed Law 288-05 on credit information companies (credit bureaus). The Superintendencia de Bancos lists it as in force. Since August 2026 the new Criminal Code (Law 74-25) also punishes identity theft (article 188) and using someone’s data without permission (article 198).',
      de: 'In Kraft. Es hob das Gesetz 288-05 über die Kreditauskunfteien auf. Die Superintendencia de Bancos (Bankenaufsicht) führt es als geltend. Seit August 2026 bestraft das neue Strafgesetzbuch (Ley 74-25) außerdem Identitätsdiebstahl (Artikel 188) und die Nutzung fremder Daten ohne Erlaubnis (Artikel 198).',
    },
  },
  topic: 'derechos',
  summary: {
    es: 'La Ley 172-13 de protección de datos explicada fácil: el buró de crédito, cómo ver y corregir sus datos, cuánto tiempo guardan una deuda y el hábeas data.',
    en: 'Law 172-13 on data protection made simple: the credit bureau, how to see and correct your data, how long a debt stays on file, and habeas data.',
    de: 'Die Ley 172-13 zum Datenschutz einfach erklärt: Kreditauskunftei, Ihre Daten sehen und berichtigen, wie lange eine Schuld gespeichert bleibt, habeas data.',
  },
  intro: {
    es: 'Esta ley protege la información de usted que está guardada en archivos y bases de datos, del Estado o de empresas privadas. Le da derecho a saber qué datos tienen de usted, para qué los usan, y a pedir que los corrijan o los borren cuando están mal. Una parte grande de la ley trata de los burós de crédito, que la ley llama Sociedades de Información Crediticia (SIC).',
    en: 'This law protects information about you kept in files and databases, whether held by the State or private companies. It gives you the right to know what data they hold about you and what it is used for, and to have it corrected or deleted when it is wrong. A large part of the law deals with credit bureaus, which the law calls Sociedades de Información Crediticia (SIC).',
  },
  rights: [
    { es: 'Puede pedirle su reporte al buró de crédito gratis cuatro veces al año, y se lo tienen que dar en 5 días hábiles.', en: 'You can ask the credit bureau for your report free four times a year, and they must give it to you within 5 working days.', de: 'Sie können Ihren Bericht bei der Kreditauskunftei viermal im Jahr kostenlos anfordern, und Sie müssen ihn innerhalb von 5 Werktagen bekommen.' },
    { es: 'Si un dato suyo está mal, tienen que corregirlo en 10 días hábiles después de comprobarlo, sin cobrarle nada.', en: 'If your data is wrong, they must fix it within 10 working days after checking, without charging you.' },
    { es: 'Una deuda no puede salir en el buró más de 48 meses.', en: 'A debt can’t show on the credit bureau for more than 48 months.' },
    { es: 'Si usted fue fiador, el atraso del deudor no puede salir en su reporte ni bajarle el puntaje.', en: 'If you were a guarantor, the borrower’s late payments can’t show on your report or lower your score.' },
    { es: 'Nadie puede usar ni pasarle a otro sus datos sin su permiso, salvo las excepciones de la ley.', en: 'Nobody can use or pass on your data without your permission, except in the cases the law allows.' },
    { es: 'Si el mal uso de sus datos le hizo daño, tiene derecho a que le paguen ese daño.', en: 'If misuse of your data harmed you, you have the right to be paid for that harm.' },
  ],
  duties: [
    { es: 'Para reclamar al buró, tiene que hacerlo por escrito, diciendo qué dato está mal y con copia de sus pruebas.', en: 'To complain to the credit bureau, you must do it in writing, saying which data is wrong, with copies of your proof.' },
    { es: 'Después del trámite ante el buró, tiene 10 días hábiles para ir al tribunal.', en: 'After the complaint process with the bureau, you have 10 working days to go to court.' },
    { es: 'Quien meta datos falsos a sabiendas o entre sin permiso a una base de datos puede pagar una multa de 10 a 50 salarios mínimos.', en: 'Anyone who knowingly enters false data or breaks into a database can be fined 10 to 50 minimum wages.' },
    { es: 'No publique el reporte de crédito de otra persona: son seis meses a dos años de prisión y multa de 100 a 150 salarios mínimos.', en: 'Don’t publish someone else’s credit report: it means six months to two years in prison and a fine of 100 to 150 minimum wages.', de: 'Veröffentlichen Sie keine fremde Kreditauskunft: Darauf stehen sechs Monate bis zwei Jahre Haft und 100 bis 150 Mindestlöhne Geldstrafe.' },
  ],
  parts: [
    {
      h: { es: '¿Qué protege esta ley?', en: 'What does this law protect?' },
      p: {
        es: 'Sus datos personales: su nombre, su cédula, su dirección, lo que debe y lo que paga, y otras cosas que digan quién es usted. La ley pide que esos datos sean ciertos, estén al día y se usen solo para lo que se recogieron.\n\nComo regla, nadie puede usar ni pasarle a otro sus datos sin su permiso libre, claro y por escrito (o por un medio parecido). Antes de pedírselo, le tienen que decir para qué los quieren, quién los va a tener y cómo puede usted verlos y corregirlos. La ley tiene excepciones: por ejemplo, el Estado cuando cumple sus funciones, los datos que salen de un contrato que usted firmó, y los bancos y burós de crédito con los datos de sus préstamos.',
        en: 'Your personal data: your name, your ID number, your address, what you owe and what you pay, and anything else that identifies you. The law requires that data to be true, up to date and used only for the purpose it was collected for.\n\nAs a rule, nobody may use your data or pass it to someone else without your free, clear consent in writing (or by a similar means). Before asking, they must tell you what it is for, who will hold it and how you can see and correct it. The law has exceptions: for example, the State carrying out its functions, data arising from a contract you signed, and banks and credit bureaus with the data on your loans.',
      },
    },
    {
      h: { es: '¿Cómo veo lo que dice el buró de crédito de mí?', en: 'How do I see what the credit bureau says about me?' },
      p: {
        es: 'Usted puede pedirle su reporte de crédito al buró gratis cuatro veces al año, con al menos tres meses entre una vez y otra. Lo puede ver en las oficinas del buró o, si lo pide, por una plataforma segura en internet. El buró tiene hasta 5 días hábiles para entregárselo, claro y completo.\n\nCon cualquier otra base de datos, pública o privada, pasa algo parecido: después de pedirlo en persona o por acto de alguacil (una notificación que lleva un alguacil del tribunal), tienen 5 días hábiles para decirle qué datos tienen de usted. Si no cumplen, usted puede ir a un juzgado de primera instancia.',
        en: 'You may ask the credit bureau for your credit report free of charge four times a year, at least three months apart. You can see it at the bureau\'s offices or, if you ask, through a secure online platform. The bureau has up to 5 working days to deliver it, clear and complete.\n\nThe same applies to any other database, public or private: after you ask in person or by acto de alguacil (a notice served by a court bailiff), they have 5 working days to tell you what data they hold on you. If they do not, you may go to a court of first instance.',
      },
    },
    {
      h: { es: '¿Y si mis datos están mal?', en: 'What if my data is wrong?' },
      p: {
        es: 'Tiene derecho a que los corrijan, los actualicen o, cuando corresponda, los borren. Cuando el responsable de la base de datos comprueba el error, tiene hasta 10 días hábiles para corregirlo, y no le puede cobrar nada por eso. Mientras revisan, cada vez que den información suya tienen que decir que ese dato está en revisión.\n\nCon el buró hay un trámite especial. Usted presenta su reclamación por escrito o por acto de alguacil, diciendo cuál dato está mal y con copia de sus pruebas (el recibo de saldo, la carta del banco). El buró la manda al banco o negocio que dio el dato en un plazo de 10 días hábiles, y ese banco tiene 10 días hábiles para responder. Mientras tanto, el registro lleva la nota "Registro Impugnado por Hábeas Data". Si el banco no responde a tiempo, el buró tiene que cambiar o quitar el dato como usted pidió.',
        en: 'You have the right to have it corrected, updated or, where appropriate, deleted. Once the database holder confirms the error, it has up to 10 working days to correct it, and cannot charge you for it. While they check, whenever they give out your information they must say that item is under review.\n\nWith the credit bureau there is a special procedure. You file your claim in writing or by acto de alguacil, saying which item is wrong and attaching copies of your proof (the paid-off receipt, the bank\'s letter). The bureau sends it to the bank or business that supplied the data within 10 working days, and that business has 10 working days to answer. Meanwhile the record carries the note "Registro Impugnado por Hábeas Data". If the business does not answer in time, the bureau must change or remove the item as you asked.',
      },
    },
    {
      h: { es: '¿Cuánto tiempo puede salir una deuda en el buró?', en: 'How long can a debt appear on the credit report?' },
      p: {
        es: 'La ley pone un límite de 48 meses (cuatro años). Para préstamos por cuotas de hasta 48 meses, se cuentan desde que se abrió el préstamo. Para préstamos más largos que estén vencidos, y para tarjetas de crédito y líneas de crédito atrasadas, se cuentan desde el último pago que usted hizo. Ese límite no aplica si hay una sentencia firme que condenó a la persona por un delito relacionado con ese crédito.\n\nSi usted paga completo un préstamo que estaba como "Legal" o "Incobrable" y se cierra, a los doce meses de cancelado el buró ya no puede mostrar esas palabras en el historial, aunque su puntaje todavía pueda sentirlo.\n\nY una buena noticia para el fiador: el atraso del deudor no puede aparecer en el reporte del fiador ni bajarle su puntaje.',
        en: 'The law sets a limit of 48 months (four years). For instalment loans of up to 48 months, it counts from when the loan was opened. For longer loans in arrears, and for overdue credit cards and credit lines, it counts from your last payment. The limit does not apply when a final judgment convicted the person of an offence related to that credit.\n\nIf you pay off in full a loan marked "Legal" or "Incobrable" (uncollectable) and it is closed, twelve months after it was paid the bureau may no longer show those words in the history, even if your score may still feel it.\n\nAnd good news for guarantors: the borrower\'s arrears may not appear on the guarantor\'s report or lower the guarantor\'s score.',
      },
    },
    {
      h: { es: '¿Qué no puede guardar el buró?', en: 'What may the credit bureau not keep?' },
      p: {
        es: 'Hay cosas que el buró no puede guardar ni mostrar. No puede mostrar los saldos ni los movimientos de sus cuentas corrientes y de ahorro. Tampoco sus certificados de depósito. Y nada de su vida de pareja, su salud del cuerpo o de la mente, su religión, sus ideas políticas o su orientación sexual.\n\nHay datos que son más delicados: lo que usted piensa de política, su religión, su salud, su vida sexual o si está en un sindicato. Esos datos solo se pueden usar si usted da su permiso claro y por escrito, salvo las excepciones que dice la ley.',
        en: 'There are things the credit bureau can’t keep or show. It can’t show the balances or movements of your current and savings accounts. Nor your certificates of deposit. And nothing about your love life, your physical or mental health, your religion, your political views or your sexual orientation.\n\nSome data is more sensitive: your political opinions, your religion, your health, your sex life or whether you are in a union. That data can only be used with your clear, written permission, except in the cases the law names.',
      },
    },
    {
      h: { es: '¿Qué es el hábeas data?', en: 'What is habeas data?' },
      p: {
        es: 'Es una acción ante el juez para conocer qué datos suyos guardan en un archivo y, si están errados, desactualizados o no los podían guardar, pedir que los corrijan, actualicen o borren. La puede presentar usted, su tutor, sus herederos o alguien con su poder. Se pone ante el juez del domicilio de quien tiene los datos y sigue el procedimiento del amparo, que es rápido.\n\nSi la reclamación es contra un dato del buró, primero se hace el trámite de reclamación ante el buró. Después de terminarlo, usted tiene 10 días hábiles para ir al tribunal.\n\nSi el mal uso de sus datos le causó daños, la ley dice que usted tiene derecho a ser indemnizado (que le paguen el daño).',
        en: 'It is a court action to find out what data about you a file holds and, if it is wrong, out of date or should never have been kept, to have it corrected, updated or deleted. You, your guardian, your heirs or someone with your power of attorney can bring it. It is filed before the judge where the data holder is domiciled and follows the amparo procedure, which is fast.\n\nIf the complaint is about a credit bureau item, the bureau\'s claim procedure comes first. Once it is over, you have 10 working days to go to court.\n\nIf misuse of your data caused you harm, the law says you are entitled to compensation.',
      },
    },
    {
      h: { es: '¿Quién vigila a los burós y qué castigos hay?', en: 'Who supervises the credit bureaus and what are the penalties?' },
      p: {
        es: 'Los burós solo pueden trabajar con permiso de la Junta Monetaria y están bajo la vigilancia de la Superintendencia de Bancos. La Superintendencia los puede multar, por ejemplo, si meten datos prohibidos, si le niegan a usted ver su reporte o si no corrigen un dato después de que usted ganó la reclamación.\n\nLa persona que a sabiendas meta datos falsos en un archivo, entre sin permiso a una base de datos o revele datos que debía guardar en secreto puede recibir una multa de 10 a 50 salarios mínimos, además de pagar los daños.\n\nHay castigos más fuertes. Quien viole esta ley puede recibir de seis meses a dos años de prisión y una multa de 100 a 150 salarios mínimos (artículo 88). Lo mismo le toca a quien publique el reporte de crédito de otra persona.',
        en: 'Credit bureaus may only operate with the Junta Monetaria\'s authorisation and are supervised by the Superintendencia de Bancos (the bank regulator). The Superintendencia can fine them, for example, for including forbidden data, refusing to let you see your report, or not correcting an item after you won your claim.\n\nAnyone who knowingly enters false data into a file, breaks into a database or discloses data they were bound to keep secret can be fined 10 to 50 minimum wages, on top of paying for the harm.\n\nThere are harsher penalties. Anyone who breaks this law can get six months to two years in prison and a fine of 100 to 150 minimum wages (article 88). The same goes for anyone who publishes another person’s credit report.',
        de: 'Kreditauskunfteien dürfen nur mit Erlaubnis der Junta Monetaria (Währungsrat) arbeiten. Die Superintendencia de Bancos (Bankenaufsicht) überwacht sie. Sie kann sie mit Geldstrafen belegen, zum Beispiel wenn sie verbotene Daten aufnehmen, Ihnen die Einsicht in Ihre Auskunft verweigern oder einen Eintrag nicht berichtigen, nachdem Sie Recht bekommen haben.\n\nWer wissentlich falsche Daten in eine Datei eingibt, unerlaubt in eine Datenbank eindringt oder geheime Daten weitergibt, kann 10 bis 50 Mindestlöhne Geldstrafe bekommen und muss den Schaden ersetzen.\n\nEs gibt härtere Strafen. Wer gegen dieses Gesetz verstößt, kann sechs Monate bis zwei Jahre Haft und 100 bis 150 Mindestlöhne Geldstrafe bekommen (Artikel 88). Dasselbe gilt für den, der die Kreditauskunft einer anderen Person veröffentlicht.',
      },
    },
  ],
  story: {
    es: 'Doña Carmen vende dulces de coco y habichuelas con dulce en Baní. Quiso sacar un préstamo para un horno nuevo y en la financiera le dijeron que no: el buró la mostraba con una tarjeta "Incobrable". Pero esa tarjeta ella la había saldado hacía más de un año. Pidió su reporte gratis, vio el error y llevó al buró una carta con copia del recibo de saldo. Su registro quedó marcado como impugnado y el buró mandó la reclamación al banco. El banco confirmó el pago y el dato se corrigió. Doña Carmen guardó todos los papeles en una funda, "por si acaso", y volvió a la financiera con su reporte nuevo.',
    en: 'Doña Carmen sells coconut sweets and habichuelas con dulce (a sweet bean dessert) in Baní. She applied for a loan for a new oven and the lender said no: the credit bureau showed her with an "Incobrable" (uncollectable) card. But she had paid that card off more than a year earlier. She asked for her free report, saw the error and took the bureau a letter with a copy of the paid-off receipt. Her record was marked as disputed and the bureau sent the claim to the bank. The bank confirmed the payment and the item was corrected. Doña Carmen kept all the papers in a bag, "just in case", and went back to the lender with her new report.',
  },
  history: [
    { year: '2005', es: 'La Ley 288-05 pone reglas para los burós de crédito y para proteger a la persona de la que se guarda información.', en: 'Law 288-05 sets rules for credit bureaus and for protecting the people whose information is kept.' },
    { year: '2013', es: 'Con la venta de datos personales hecha costumbre y más robos de identidad, se promulga en diciembre la Ley 172-13, que reemplaza la de 2005 y protege todos los datos personales.', en: 'With the sale of personal data now common and identity theft rising, Law 172-13 is enacted in December. It replaces the 2005 law and protects all personal data.' },
    { year: '2026', es: 'En agosto empieza a aplicarse el nuevo Código Penal, la Ley 74-25. Castiga con prisión el robo de identidad y el uso de datos de otra persona sin su permiso.', en: 'In August the new Criminal Code, Law 74-25, starts to apply. It punishes identity theft and using another person’s data without permission with prison.', de: 'Im August tritt das neue Strafgesetzbuch, die Ley 74-25, in Kraft. Es bestraft Identitätsdiebstahl und die Nutzung fremder Daten ohne Erlaubnis mit Haft.' },
  ],
  quiz: [
    { q: { es: 'Una deuda vieja se puede quedar en el buró de crédito para siempre.', en: 'An old debt can stay on the credit bureau forever.' }, true: false, a: { es: 'No. La ley pone un tope de 48 meses, o sea, cuatro años.', en: 'No. The law sets a limit of 48 months, that is, four years.' } },
    { q: { es: 'Usted puede ver su reporte de crédito gratis cuatro veces al año.', en: 'You can see your credit report for free four times a year.' }, true: true, a: { es: 'Sí, con al menos tres meses entre una vez y otra. El buró tiene 5 días hábiles para dárselo.', en: 'Yes, with at least three months between each one. The bureau has 5 working days to give it to you.' } },
    { q: { es: 'Si usted fue fiador y el deudor se atrasa, ese atraso sale en su reporte de crédito.', en: 'If you were a guarantor and the borrower falls behind, the arrears show on your credit report.' }, true: false, a: { es: 'No. La ley prohíbe que el atraso del deudor salga en el reporte del fiador o le baje el puntaje.', en: 'No. The law forbids the borrower’s arrears from showing on the guarantor’s report or lowering their score.' } },
  ],
  joke: {
    es: 'En el colmado del barrio el fiao se apunta en una libreta, y cuando uno paga, el colmadero lo tacha delante de uno. Ahora la ley le pide al buró que haga lo mismo, pero con sello y en días hábiles.',
    en: 'At the neighbourhood colmado (corner shop) credit is written down in a notebook, and when you pay, the owner crosses it out in front of you. Now the law asks the credit bureau to do the same, but with a stamp and in working days.',
  },
  articles: [
    { n: '8', es: 'Comprobado el error, el responsable del banco de datos tiene hasta 10 días hábiles para corregir, actualizar o suprimir el dato, sin cobrarle nada.', en: 'Once the error is confirmed, the database holder has up to 10 working days to correct, update or delete the data, free of charge.' },
    { n: '11', es: 'Usted puede pedir su reporte de crédito gratis cuatro veces al año, con al menos tres meses entre una y otra.', en: 'You may request your credit report free four times a year, at least three months apart.' },
    { n: '12', es: 'El buró debe entregar el reporte en un plazo no mayor de 5 días hábiles.', en: 'The bureau must deliver the report within 5 working days at most.' },
    { n: '25', es: 'Trámite de reclamación ante el buró: plazos de 10 días hábiles para el buró y para quien dio el dato, nota de "Registro Impugnado por Hábeas Data" y 10 días hábiles para ir a los tribunales después.', en: 'Claim procedure with the bureau: 10 working days for the bureau and for the data supplier, the note "Registro Impugnado por Hábeas Data", and 10 working days afterwards to go to court.' },
    { n: '64', es: 'Las deudas se muestran en los reportes por un máximo de 48 meses, contados según el tipo de crédito.', en: 'Debts are shown on reports for at most 48 months, counted according to the type of credit.' },
    { n: '68', es: 'El atraso del deudor no puede perjudicar el reporte del fiador; doce meses después de saldar un crédito "Legal" o "Incobrable" esas palabras ya no se publican.', en: 'The borrower\'s arrears may not harm the guarantor\'s report; twelve months after paying off a "Legal" or "Incobrable" credit those words are no longer shown.' },
    { n: '71', es: 'Si una empresa usa sus datos para mandarle publicidad, usted puede pedir en cualquier momento que quiten o bloqueen su nombre.', en: 'If a company uses your data for advertising, you can ask at any time for your name to be removed or blocked.', de: 'Nutzt eine Firma Ihre Daten für Werbung, können Sie jederzeit verlangen, dass Ihr Name gelöscht oder gesperrt wird.' },
    { n: '88', es: 'Quien viole esta ley, o publique el reporte de crédito de otra persona, puede recibir de seis meses a dos años de prisión y multa de 100 a 150 salarios mínimos.', en: 'Anyone who breaks this law, or publishes another person’s credit report, can get six months to two years in prison and a fine of 100 to 150 minimum wages.', de: 'Wer gegen dieses Gesetz verstößt oder eine fremde Kreditauskunft veröffentlicht, kann sechs Monate bis zwei Jahre Haft und 100 bis 150 Mindestlöhne Geldstrafe bekommen.' },
  ],
  faq: [
    {
      q: { es: '¿Cuántas veces al año puedo ver gratis mi reporte de crédito?', en: 'How many times a year can I see my credit report for free?' },
      a: { es: 'Cuatro veces al año, con al menos tres meses entre una y otra. El buró tiene hasta 5 días hábiles para entregárselo.', en: 'Four times a year, at least three months apart. The bureau has up to 5 working days to deliver it.' },
    },
    {
      q: { es: '¿Cuánto tiempo dura una deuda en el buró de crédito en República Dominicana?', en: 'How long does a debt stay on the credit bureau in the Dominican Republic?' },
      a: { es: 'La ley fija un máximo de 48 meses. Según el tipo de crédito, se cuentan desde que se abrió el préstamo o desde el último pago. Si usted salda un crédito marcado "Legal" o "Incobrable", esas palabras dejan de mostrarse a los doce meses.', en: 'The law sets a maximum of 48 months. Depending on the type of credit, it counts from when the loan was opened or from the last payment. If you pay off a credit marked "Legal" or "Incobrable", those words stop being shown after twelve months.' },
    },
    {
      q: { es: '¿Cómo saco mi nombre del buró si ya pagué?', en: 'How do I clear my name with the credit bureau if I already paid?' },
      a: { es: 'Pida su reporte, y si el dato está mal presente una reclamación por escrito al buró con la prueba del pago. El buró la envía al banco, que debe responder en 10 días hábiles; si no responde, el buró debe corregir el dato. Un abogado de Juris puede llevar la reclamación por usted.', en: 'Get your report and, if the item is wrong, file a written claim with the bureau with proof of payment. The bureau sends it to the bank, which must answer within 10 working days; if it does not, the bureau must correct the item. A Juris lawyer can handle the claim for you.' },
    },
    {
      q: { es: '¿Me pueden poner en el buró por la deuda de alguien de quien fui fiador?', en: 'Can my credit report be hurt by a debt I guaranteed?' },
      a: { es: 'La ley prohíbe que el atraso del deudor aparezca en el reporte del fiador o le baje el puntaje. Si le pasa, puede usar el trámite de reclamación de la ley.', en: 'The law forbids the borrower\'s arrears from appearing on the guarantor\'s report or lowering the guarantor\'s score. If it happens, you can use the law\'s claim procedure.' },
    },
    {
      q: { es: '¿Qué es una acción de hábeas data?', en: 'What is a habeas data action?' },
      a: { es: 'Es la acción ante el juez para conocer los datos que tienen de usted y exigir que los corrijan, actualicen o borren. Sigue el procedimiento rápido del amparo.', en: 'It is the court action to learn what data is held about you and demand it be corrected, updated or deleted. It follows the fast amparo procedure.' },
    },
    {
      q: { es: '¿Es delito usar mi cédula o mis datos sin mi permiso?', en: 'Is it a crime to use my ID card or my data without my permission?', de: 'Ist es strafbar, meinen Ausweis oder meine Daten ohne meine Erlaubnis zu benutzen?' },
      a: { es: 'Puede serlo. El Código Penal (Ley 74-25) castiga el robo de identidad con cinco a diez años de prisión y multa: por ejemplo, usar su nombre, su cédula, su tarjeta o su cuenta para un fraude. También castiga a quien, a propósito, junta o vende sus datos sin su permiso, con uno a dos años de prisión y multa. Guarde capturas, mensajes y papeles, y ponga la denuncia ante el Ministerio Público.', en: 'It can be. The Criminal Code (Law 74-25) punishes identity theft with five to ten years in prison and a fine: for example, using your name, ID card, bank card or account for fraud. It also punishes anyone who deliberately collects or sells your data without your permission with one to two years in prison and a fine. Keep screenshots, messages and papers, and file a complaint with the Public Prosecutor’s Office.', de: 'Das kann es sein. Das Strafgesetzbuch (Ley 74-25) bestraft Identitätsdiebstahl mit fünf bis zehn Jahren Haft und Geldstrafe: zum Beispiel, wenn jemand Ihren Namen, Ihren Ausweis, Ihre Karte oder Ihr Konto für einen Betrug benutzt. Wer absichtlich Ihre Daten ohne Ihre Erlaubnis sammelt oder verkauft, dem drohen ein bis zwei Jahre Haft und Geldstrafe. Bewahren Sie Screenshots, Nachrichten und Papiere auf und erstatten Sie Anzeige bei der Staatsanwaltschaft (Ministerio Público).' },
    },
  ],
  services: ['buro-credito', 'derechos-datos', 'datos-personales', 'ciberseguridad', 'derecho-olvido', 'prestamos-apps', 'videovigilancia-empleados', 'marketing-directo', 'menores-redes', 'privacidad-trabajo', 'acoso-cobradores', 'terminos-web'],
  related: ['ley-200-04-acceso-a-la-informacion', 'ley-183-02-monetaria-y-financiera', 'ley-358-05-proteccion-al-consumidor', 'ley-53-07-alta-tecnologia', 'ley-137-11-tribunal-constitucional'],
  sources: [
    { name: 'Superintendencia de Bancos: Ley núm. 172-13 sobre Protección de Datos Personales (PDF)', url: 'https://www.sb.gob.do/media/4i1ploou/ley17213.pdf' },
    { name: 'Superintendencia de Bancos: ficha de la Ley núm. 172-13 (estatus vigente)', url: 'https://www.sb.gob.do/regulacion/leyes/ley-no-172-13-proteccion-de-los-datos/' },
    { name: 'Gaceta Oficial núm. 11257, edición especial: Código Penal (Ley 74-25) con las modificaciones de la Ley 44-26 (PDF)', url: 'https://www.consultoria.gov.do/uploads/1786715550029-89900852-b31a-4c39-886b-346f6607120e.pdf' },
  ],
  checked: '2026-12-23',
  fulltext: { name: 'Superintendencia de Bancos', url: 'https://www.sb.gob.do/media/4i1ploou/ley17213.pdf', fetched: '2026-12-20', ocr: false },
};
