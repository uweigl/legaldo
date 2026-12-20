// Ley núm. 2859 sobre Cheques. Sources at the end (Senado, Junta Monetaria, Consultoría Jurídica, DGII, Acento).
module.exports = {
  id: 'ley-2859-cheques',
  number: '2859',
  kind: 'ley',
  short: { es: 'Ley de Cheques', en: 'Cheques Act', de: 'Scheckgesetz' },
  official: 'Ley núm. 2859 sobre Cheques',
  date: '1951-04-30',
  gaceta: null,
  status: {
    code: 'modificada',
    note: {
      es: 'Sigue vigente. La Ley núm. 62-00, del 3 de agosto de 2000, modificó sus artículos 66 y 68. Hubo proyectos para cambiarla por una ley nueva (2011 y 2018), pero no se ha confirmado que alguno se aprobara. El nuevo Código Penal (Ley 74-25) no la derogó.',
      en: 'Still in force. Law 62-00 of 3 August 2000 amended its articles 66 and 68. There were bills to replace it with a new law (2011 and 2018), but none has been confirmed as passed. The new Penal Code (Law 74-25) did not repeal it.',
    },
  },
  topic: 'dinero',
  summary: {
    es: 'La Ley 2859 de Cheques explicada fácil: qué debe tener un cheque, el cheque sin fondos, el cheque digital y qué cambió con el nuevo Código Penal.',
    en: 'Law 2859, the Dominican Cheques Act, made simple: what a cheque must have, bounced cheques, digital cheques and what the new Penal Code changed.',
    de: 'Die Ley 2859, das dominikanische Scheckgesetz, einfach erklärt: was ein Scheck braucht, ungedeckte und digitale Schecks, was das neue Strafgesetzbuch änderte.',
  },
  intro: {
    es: 'La Ley de Cheques es de 1951 y todavía es la que manda cuando alguien paga con cheque. Pone las reglas del cheque y castiga a quien da un cheque sin fondos. Con el nuevo Código Penal, que empezó a regir en agosto de 2026, esta ley especial se mantiene.',
    en: 'The Cheques Act dates from 1951 and is still the law that applies when someone pays by cheque. It sets the rules for cheques and punishes anyone who writes a cheque without funds. With the new Penal Code, in force since August 2026, this special law remains in place.',
  },
  rights: [
    { es: 'Si le dan un cheque sin fondos, la ley castiga a quien se lo dio, y puede ir ante la justicia.', en: 'If you get a cheque without funds, the law punishes whoever gave it, and you can go to court.', de: 'Wenn Sie einen ungedeckten Scheck bekommen, bestraft das Gesetz den, der ihn ausgestellt hat, und Sie können vor Gericht gehen.' },
    { es: 'Un cheque cobrado por foto o de forma digital vale igual que el papel, y la imagen sirve de prueba.', en: 'A cheque cashed by photo or digitally counts the same as paper, and the image is proof.' },
    { es: 'Puede pedir un cheque certificado o de administración en negocios grandes: el banco ya apartó el dinero.', en: 'In big deals you can ask for a certified or cashier’s cheque: the bank has already set the money aside.' },
  ],
  duties: [
    { es: 'No dé un cheque si no tiene el dinero en la cuenta: el cheque sin fondos se castiga y puede terminar en un caso penal.', en: 'Don’t write a cheque without money in the account: a bounced cheque is punished and can become a criminal case.' },
    { es: 'Si le rebota un cheque, guárdelo tal como está, con el sello del banco; no lo rompa ni lo tache.', en: 'If a cheque bounces, keep it as it is, with the bank’s stamp; don’t tear it or cross it out.' },
    { es: 'Su cheque debe llevar la suma en números y en letras, los nombres, el banco, la fecha y su firma igual a la del banco.', en: 'Your cheque must show the amount in numbers and words, the names, the bank, the date, and your signature as the bank has it.' },
  ],
  parts: [
    {
      h: { es: '¿Qué es un cheque, dicho fácil?', en: 'What is a cheque, in plain words?' },
      p: {
        es: 'Un cheque es una orden por escrito. El que lo firma (el librador) le dice a su banco (el banco librado): "págale esta suma a esta persona con el dinero que yo tengo en mi cuenta". El banco paga cuando le presentan el cheque, siempre que haya fondos, o sea, dinero disponible en la cuenta.\n\nPor eso un cheque vale lo que vale la cuenta que está detrás. El papel solo no es dinero: es una promesa de que el banco va a pagar. Si la cuenta está vacía, el cheque "rebota" y el que lo recibió se queda con un papel en la mano.',
        en: 'A cheque is a written order. The person who signs it (the drawer) tells their bank (the drawee bank): "pay this amount to this person out of the money I have in my account". The bank pays when the cheque is presented, as long as there are funds, that is, money available in the account.\n\nSo a cheque is only as good as the account behind it. The paper on its own is not money: it is a promise that the bank will pay. If the account is empty, the cheque "bounces" and the person who received it is left holding a piece of paper.',
      },
    },
    {
      h: { es: '¿Qué tiene que llevar un cheque para que valga?', en: 'What must a cheque show to be valid?' },
      p: {
        es: 'El reglamento de sistemas de pago de la Junta Monetaria, que se apoya en la Ley de Cheques, pide que el cheque tenga: la suma en números y en letras, el nombre del que lo da, el nombre del que lo va a cobrar (el beneficiario), el nombre del banco, la fecha en que se hizo y la firma del que lo da, igual a la que tiene registrada en el banco.\n\nAntes de aceptar un cheque, mire esas cosas con calma. Si la suma en letras no cuadra con la de números, o la firma no se parece, pregunte antes de entregar la mercancía o el animal.',
        en: 'The Monetary Board\'s payment systems regulation, which rests on the Cheques Act, requires a cheque to show: the amount in figures and in words, the name of the person writing it, the name of the person who will cash it (the payee), the name of the bank, the date it was written and the signature of the person writing it, matching the one registered at the bank.\n\nBefore accepting a cheque, check those things calmly. If the amount in words does not match the figures, or the signature looks different, ask before you hand over the goods or the animal.',
      },
    },
    {
      h: { es: 'El cheque sin fondos', en: 'The cheque without funds' },
      p: {
        es: 'La Ley 2859 castiga a quien emite, o sea, da, un cheque sin fondos. Es una de las pocas deudas que, además de cobrarse, puede terminar en un proceso penal, que es un caso ante el juez por un delito. La Ley 62-00, del año 2000, cambió los artículos 66 y 68 de esta ley.\n\nSi a usted le rebotó un cheque, guárdelo tal como está, con el sello o la nota del banco. No lo rompa ni lo tache: ese papel es su prueba. Un abogado de Juris puede decirle cuál es el camino que le conviene, si cobrar por las buenas, intimar el pago por escrito o ir ante la justicia.',
        en: 'Law 2859 punishes anyone who issues, that is, gives, a cheque without funds. It is one of the few debts that, besides being collected, can end in a criminal case, meaning a case before a judge for an offence. Law 62-00, from 2000, changed articles 66 and 68 of this law.\n\nIf a cheque bounced on you, keep it exactly as it is, with the bank\'s stamp or note. Do not tear it or cross it out: that paper is your evidence. A Juris lawyer can tell you which path suits you, whether to collect amicably, demand payment in writing or go to court.',
      },
    },
    {
      h: { es: '¿Qué cambió con el nuevo Código Penal?', en: 'What changed with the new Penal Code?' },
      p: {
        es: 'El nuevo Código Penal, la Ley 74-25, empezó a regir el 3 de agosto de 2026. Ese código no habla del cheque y no puso la Ley de Cheques en su lista de leyes derogadas, o sea, quitadas. Además dice que siguen vigentes las leyes especiales que castigan delitos que el código no trae. Por eso el cheque sin fondos se sigue rigiendo por la Ley 2859.\n\nAparte, el Código Penal castiga la estafa, que es sacarle dinero o bienes a alguien con engaño, con tres a cinco años de prisión y una multa de 9 a 15 salarios mínimos del sector público. Si un caso es cheque sin fondos, estafa o las dos cosas, lo decide el juez.',
        en: 'The new Penal Code, Law 74-25, came into force on 3 August 2026. That code does not mention cheques and did not put the Cheques Act on its list of repealed laws. It also says that special laws punishing offences the code does not cover remain in force. So the bounced cheque is still governed by Law 2859.\n\nSeparately, the Penal Code punishes fraud (estafa), which is getting money or goods from someone by deceit, with three to five years in prison and a fine of 9 to 15 public-sector minimum wages. Whether a case is a bounced cheque, fraud or both is for the judge to decide.',
      },
    },
    {
      h: { es: 'El cheque digital: la foto también cuenta', en: 'The digital cheque: the image counts too' },
      p: {
        es: 'Hoy muchos bancos no mueven el papel de un banco a otro: mandan la imagen del cheque. El reglamento de la Junta Monetaria dice que presentar el cheque de forma digital tiene el mismo efecto que presentar el papel, y que la imagen digital sirve como prueba.\n\nEl Banco Central maneja la cámara de compensación, que es el sistema donde los bancos se cruzan los cheques entre ellos. Ojo: la misma Junta Monetaria explicó que la Ley de Cheques no permite todavía que el cheque deje de existir en papel. El papel sigue siendo el cheque; la imagen es la forma rápida de cobrarlo.',
        en: 'Today many banks no longer move the paper from one bank to another: they send an image of the cheque. The Monetary Board regulation says that presenting a cheque digitally has the same effect as presenting the paper, and that the digital image is valid evidence.\n\nThe Central Bank runs the clearing house, the system where banks settle cheques with each other. Note: the Monetary Board itself explained that the Cheques Act does not yet allow the cheque to stop existing on paper. The paper is still the cheque; the image is the fast way to cash it.',
      },
    },
    {
      h: { es: 'Cheques certificados y de administración', en: 'Certified and manager\'s cheques' },
      p: {
        es: 'Cuando el negocio es grande, como la venta de un terreno o de un vehículo, mucha gente pide un cheque certificado o un cheque de administración (también llamado de gerencia). En esos cheques el banco ya apartó el dinero, así que el riesgo de que rebote es mucho menor que con un cheque personal.\n\nAun así, mire bien que el cheque sea real: llame al banco por su número oficial, no al número que le den en el mismo papel. Los tumbes con cheques falsos existen, y el que se apura es el que pierde.',
        en: 'When the deal is big, such as selling land or a vehicle, many people ask for a certified cheque or a manager\'s cheque (also called a "gerencia" cheque). With these the bank has already set the money aside, so the risk of bouncing is much lower than with a personal cheque.\n\nEven so, make sure the cheque is real: call the bank on its official number, not the number printed on the paper itself. Scams with fake cheques happen, and whoever rushes is the one who loses.',
      },
    },
  ],
  story: {
    es: 'Doña Altagracia vende cerdos en Cotuí. Un comprador de la capital se lleva tres cerdos y le paga con un cheque personal. A los dos días el banco le devuelve el cheque: no tiene fondos. Doña Altagracia, molesta, iba a romperlo, pero su nieto le dice: "Abuela, ese papel es su prueba". Ella lo guarda en un sobre con la nota del banco y el número del comprador. El nieto le explica que la Ley de Cheques castiga al que da un cheque sin fondos, y que con el Código Penal nuevo esa ley sigue en pie. Al otro día ella busca a un abogado de Juris para mandarle al comprador una intimación de pago por escrito. Desde entonces, para ventas grandes, pide cheque de administración o transferencia.',
    en: 'Doña Altagracia sells pigs in Cotuí. A buyer from the capital takes three pigs and pays with a personal cheque. Two days later the bank returns the cheque: no funds. Annoyed, Doña Altagracia was about to tear it up, but her grandson says: "Grandma, that paper is your evidence." She keeps it in an envelope with the bank\'s note and the buyer\'s number. The grandson explains that the Cheques Act punishes anyone who gives a cheque without funds, and that under the new Penal Code that law still stands. The next day she contacts a Juris lawyer to send the buyer a written demand for payment. Since then, for big sales, she asks for a manager\'s cheque or a transfer.',
  },
  history: [
    { year: '1951', es: 'El 30 de abril se promulga la Ley 2859 sobre Cheques, con las reglas del cheque y el castigo para quien da uno sin fondos.', en: 'On 30 April Law 2859 on Cheques is promulgated, with the rules for cheques and a penalty for writing one without funds.' },
    { year: '2000', es: 'La Ley 62-00, del 3 de agosto, cambia los artículos 66 y 68 de la Ley de Cheques.', en: 'Law 62-00, of 3 August, changes articles 66 and 68 of the Cheques Law.' },
    { year: '2011', es: 'En el Senado se estudia un proyecto para cambiarla por una ley de cheques nueva; no se ha confirmado que se aprobara.', en: 'The Senate studies a bill to replace it with a new cheques law; there is no confirmation it was passed.' },
    { year: '2025', es: 'La Junta Monetaria aprueba su Reglamento de Sistemas de Pago: el cheque presentado por imagen digital vale igual que el papel.', en: 'The Monetary Board approves its Payment Systems Regulation: a cheque presented as a digital image counts the same as paper.' },
    { year: '2026', es: 'El 3 de agosto empieza a regir el nuevo Código Penal (Ley 74-25). No toca la Ley de Cheques, que sigue mandando sobre el cheque sin fondos.', en: 'On 3 August the new Criminal Code (Law 74-25) takes effect. It leaves the Cheques Law alone, which still governs bounced cheques.' },
  ],
  quiz: [
    { q: { es: 'Con el nuevo Código Penal, dar un cheque sin fondos dejó de ser delito.', en: 'With the new Criminal Code, writing a bad cheque is no longer a crime.' }, true: false, a: { es: 'El Código Penal no derogó la Ley de Cheques y deja vivas las leyes especiales, así que el cheque sin fondos se sigue castigando.', en: 'The Criminal Code did not repeal the Cheques Law and keeps special laws alive, so bounced cheques are still punished.' } },
    { q: { es: 'Un cheque cobrado por foto, de forma digital, vale igual que el papel.', en: 'A cheque cashed by photo, digitally, counts the same as paper.' }, true: true, a: { es: 'Sí. El reglamento de la Junta Monetaria le da el mismo efecto y la imagen sirve de prueba. Pero el papel sigue siendo el cheque.', en: 'Yes. The Monetary Board’s regulation gives it the same effect and the image is proof. But the paper is still the cheque.' } },
    { q: { es: 'Si le rebota un cheque, lo mejor es romperlo para que no lo usen otra vez.', en: 'If a cheque bounces, it’s best to tear it up so nobody uses it again.' }, true: false, a: { es: 'Al revés: guárdelo tal como está, con el sello o la nota del banco. Ese papel es su prueba.', en: 'Just the opposite: keep it as it is, with the bank’s stamp or note. That paper is your proof.' } },
  ],
  joke: {
    es: 'Mi compadre dice que su cheque no rebotó: "Lo que pasa es que salió a dar una vuelta y volvió". El banco no se rió.',
    en: 'My compadre (close friend) says his cheque did not bounce: "It just went out for a little walk and came back." The bank did not laugh.',
  },
  articles: [
    { n: '31', es: 'Lo cita el reglamento de la Junta Monetaria para dar a la presentación digital del cheque el mismo efecto que la presentación en papel.', en: 'Cited by the Monetary Board regulation to give digital presentation of a cheque the same effect as presenting the paper.' },
    { n: '66', es: 'Fue modificado por la Ley núm. 62-00, del 3 de agosto de 2000.', en: 'Amended by Law 62-00 of 3 August 2000.' },
    { n: '68', es: 'Fue modificado por la Ley núm. 62-00, del 3 de agosto de 2000.', en: 'Amended by Law 62-00 of 3 August 2000.' },
  ],
  faq: [
    {
      q: { es: '¿Dar un cheque sin fondos sigue siendo delito con el nuevo Código Penal?', en: 'Is writing a bounced cheque still an offence under the new Penal Code?' },
      a: { es: 'La Ley 2859 de Cheques castiga a quien emite un cheque sin fondos. El nuevo Código Penal (Ley 74-25) no derogó esa ley y dice que siguen vigentes las leyes especiales que castigan delitos que el código no trae. Por eso la Ley de Cheques sigue aplicando.', en: 'Law 2859 punishes anyone who issues a cheque without funds. The new Penal Code (Law 74-25) did not repeal that law and says that special laws punishing offences the code does not cover remain in force. So the Cheques Act still applies.' },
    },
    {
      q: { es: '¿Qué hago si me rebotó un cheque?', en: 'What should I do if a cheque bounced on me?' },
      a: { es: 'Guarde el cheque original con la nota o el sello del banco, y anote los datos de quien se lo dio. No lo rompa ni lo tache. Luego busque orientación: un abogado de Juris puede ayudarle a cobrar por las buenas, intimar el pago por escrito o ir ante la justicia.', en: 'Keep the original cheque with the bank\'s note or stamp, and write down the details of the person who gave it to you. Do not tear it or cross it out. Then get advice: a Juris lawyer can help you collect amicably, demand payment in writing or go to court.' },
    },
    {
      q: { es: '¿Vale un cheque cobrado por foto o de forma digital?', en: 'Is a cheque cashed by photo or digitally valid?' },
      a: { es: 'Sí. El reglamento de sistemas de pago de la Junta Monetaria dice que la presentación digital tiene el mismo efecto que la del papel, y que la imagen digital sirve como prueba.', en: 'Yes. The Monetary Board payment systems regulation says digital presentation has the same effect as presenting the paper, and that the digital image is valid evidence.' },
    },
    {
      q: { es: '¿Qué datos debe tener un cheque?', en: 'What details must a cheque have?' },
      a: { es: 'La suma en números y en letras, el nombre de quien lo da, el nombre del beneficiario, el banco, la fecha y la firma de quien lo da, igual a la registrada en el banco.', en: 'The amount in figures and in words, the name of the person writing it, the payee\'s name, the bank, the date and the writer\'s signature, matching the one registered at the bank.' },
    },
  ],
  services: ['cheque-sin-fondos', 'cobro', 'querella', 'deudas'],
  related: ['ley-74-25-codigo-penal', 'ley-183-02-monetaria-y-financiera', 'codigo-de-comercio', 'ley-97-25-codigo-procesal-penal'],
  sources: [
    { name: 'Senado de la República: DETEREL 369/2018, ley de cheques y su modificación por la Ley 62-00 (PDF)', url: 'https://memoriahistorica.senadord.gob.do/bitstreams/631a237c-e851-44e1-a62b-f9166ddcc85f/download' },
    { name: 'Senado de la República: Análisis legislativo 01930-2014 sobre la ley de cheques (PDF)', url: 'https://memoriahistorica.senadord.gob.do/bitstreams/52d5b58d-646c-40e7-b8b6-8f221e40a928/download' },
    { name: 'Senado de la República: Informe de la Comisión de Hacienda sobre el proyecto de ley de cheques, 2011 (PDF)', url: 'https://memoriahistorica.senadord.gob.do/bitstreams/b9116d7c-676d-42db-b500-0e035f9683e7/download' },
    { name: 'Junta Monetaria: Segunda Resolución del 28 de agosto de 2025, Reglamento de Sistemas de Pago (PDF)', url: 'https://sb.gob.do/media/jjzluzox/20250828-segunda-res-jm-reglamento-sipard.pdf' },
    { name: 'DGII: Decreto 388-91 (PDF)', url: 'https://www.dgii.gov.do/legislacion/decretos/Documents/1991/Decreto388-91.pdf' },
    { name: 'Consultoría Jurídica del Poder Ejecutivo: Ley 74-25, Código Penal, Gaceta Oficial 11257 (PDF)', url: 'https://www.consultoria.gov.do/uploads/1786715550029-89900852-b31a-4c39-886b-346f6607120e.pdf' },
    { name: 'Acento: La fullería ya no se queda en la mesa (24 de octubre de 2026)', url: 'https://acento.com.do/opinion/la-fulleria-ya-no-se-queda-en-la-mesa-9776650.html' },
  ],
  checked: '2026-12-20',
  fulltext: { name: 'Biblioteca del Congreso Nacional (Colección de Leyes, Decretos y Resoluciones, 1951)', url: 'https://bibliotecadelcongreso.gob.do/leyes/1951_Tomo1.pdf', fetched: '2026-12-20', edition: { es: 'texto original de 1951 (páginas 153–171 del tomo), sin las modificaciones posteriores', en: 'original 1951 text (pages 153–171 of the volume), without later changes' }, ocr: true, page: 153 },
};
