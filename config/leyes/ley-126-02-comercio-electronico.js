// Ley núm. 126-02 sobre Comercio Electrónico, Documentos y Firmas Digitales. Sources at the end.
module.exports = {
  id: 'ley-126-02-comercio-electronico',
  number: '126-02',
  kind: 'ley',
  short: { es: 'Ley de Comercio Electrónico, Documentos y Firmas Digitales', en: 'E-Commerce, Digital Documents and Digital Signatures Law', de: 'Gesetz über elektronischen Handel, digitale Dokumente und digitale Signaturen' },
  official: 'Ley núm. 126-02 sobre el Comercio Electrónico, Documentos y Firmas Digitales',
  date: '2002-09-04',
  gaceta: null,
  status: { code: 'vigente', note: {
      es: 'Vigente. El INDOTEL la completa con normas propias. En julio de 2025 aprobó las reglas nuevas de la firma electrónica (Resolución 067-2025) y en junio de 2026 creó el certificado digital para notarios y cónsules (Resolución 057-2026).',
      en: 'In force. INDOTEL completes it with its own rules. In July 2025 it approved the new rules on electronic signatures (Resolution 067-2025) and in June 2026 it created the digital certificate for notaries and consuls (Resolution 057-2026).',
      de: 'In Kraft. INDOTEL ergänzt es mit eigenen Regeln. Im Juli 2025 beschloss es die neuen Regeln zur elektronischen Signatur (Resolución 067-2025), im Juni 2026 das digitale Zertifikat für Notare und Konsuln (Resolución 057-2026).',
    } },
  topic: 'negocios',
  summary: {
    es: 'La Ley 126-02 de comercio electrónico y firma digital explicada fácil: contratos por internet, correos y mensajes como prueba y firma digital.',
    en: 'Law 126-02 on e-commerce and digital signatures made simple: online contracts, emails and messages as evidence, and digital signatures.',
    de: 'Die Ley 126-02 über E-Commerce und digitale Signatur einfach erklärt: Verträge im Internet, E-Mails und Nachrichten als Beweis und die digitale Signatur.',
  },
  intro: {
    es: 'Esta ley dice que lo que se hace por la computadora o el celular también vale ante la ley. Un contrato hecho por correo, un documento en PDF o un mensaje no pierden valor solo por no estar en papel. También crea la firma digital y pone al INDOTEL a vigilar a las empresas que la dan.',
    en: 'This law says that what is done by computer or phone also counts before the law. A contract made by email, a PDF document or a message does not lose value just because it is not on paper. It also creates the digital signature and puts INDOTEL (the telecommunications regulator) in charge of the companies that issue it.',
  },
  rights: [
    { es: 'Un contrato hecho por correo o por mensaje vale: no pierde fuerza solo por no estar en papel.', en: 'A contract made by email or message is valid: it doesn’t lose force just because it isn’t on paper.', de: 'Ein Vertrag per E-Mail oder Nachricht gilt: Er verliert seine Kraft nicht, nur weil er nicht auf Papier steht.' },
    { es: 'Puede presentar sus correos y mensajes como prueba ante un tribunal o una oficina pública.', en: 'You can present your emails and messages as evidence before a court or a public office.' },
    { es: 'La firma digital, si cumple la ley, vale igual que su firma a mano.', en: 'A digital signature that meets the law counts the same as your handwritten signature.' },
    { es: 'Comprar por internet no le quita sus derechos como cliente.', en: 'Buying online doesn’t take away your rights as a customer.' },
  ],
  duties: [
    { es: 'Si tiene firma digital, debe guardar su clave en secreto, sin que nadie más la conozca.', en: 'If you have a digital signature, you must keep your key secret, so no one else knows it.' },
    { es: 'Si pierde la clave o se la roban, debe pedir enseguida que suspendan o revoquen su certificado; si no, responde usted.', en: 'If you lose your key or it is stolen, you must ask right away to suspend or revoke your certificate; otherwise you answer for it.' },
    { es: 'Debe dar información verdadera a la entidad de certificación; si da datos falsos, responde por lo que pase.', en: 'You must give true information to the certification body; if you give false data, you answer for what happens.' },
    { es: 'Algunos actos todavía necesitan notario o registro según otras leyes, aunque se acuerden por internet.', en: 'Some acts still need a notary or registration under other laws, even if agreed online.' },
  ],
  parts: [
    {
      h: { es: 'Lo digital también vale', en: 'Digital also counts' },
      p: {
        es: 'La idea principal de la ley es sencilla: no se le puede negar valor, validez o fuerza a una información solo porque esté en un documento digital o en un mensaje de datos. Un mensaje de datos es cualquier información que se manda o se guarda por medios electrónicos: un correo, un mensaje, un archivo.\n\nLa ley se aplica a casi todo tipo de información digital. Solo deja fuera las obligaciones del Estado en tratados internacionales y las advertencias que por ley tienen que ir impresas en ciertos productos peligrosos.',
        en: 'The law\'s main idea is simple: information cannot be denied effect, validity or binding force just because it is in a digital document or a data message. A data message is any information sent or stored electronically: an email, a message, a file.\n\nThe law applies to almost all digital information. It only leaves out the State\'s obligations under international treaties and warnings that by law must be printed on certain dangerous products.',
      },
    },
    {
      h: { es: '¿Vale un contrato hecho por internet?', en: 'Is a contract made online valid?' },
      p: {
        es: 'Sí. La ley dice que la oferta y la aceptación de un contrato se pueden hacer con documentos digitales o mensajes de datos, salvo que las partes acuerden otra cosa. Y no se le puede negar validez a un contrato solo porque se usaron medios electrónicos para hacerlo.\n\nO sea, si usted le compra un tractor a alguien y se ponen de acuerdo por correo, ese acuerdo cuenta. Claro: hay actos para los que otras leyes piden un notario o un registro, y esos requisitos siguen.',
        en: 'Yes. The law says the offer and acceptance of a contract can be made with digital documents or data messages, unless the parties agree otherwise. And a contract cannot be denied validity just because electronic means were used to make it.\n\nSo if you buy a tractor from someone and agree by email, that agreement counts. Of course, other laws require a notary or a registration for some acts, and those requirements still apply.',
      },
    },
    {
      h: { es: 'Cuando la ley pide algo "por escrito" o "en original"', en: 'When the law asks for something "in writing" or "in original"' },
      p: {
        es: 'Si una norma pide que algo conste por escrito, un documento digital cumple, siempre que se pueda abrir y leer después. Si pide el original, también cumple el digital, si hay una garantía confiable de que no se ha cambiado desde que se hizo y se puede mostrar a quien lo pida.\n\nY si la ley obliga a guardar documentos, se pueden guardar en digital, cumpliendo las condiciones de la ley, como que se puedan consultar después y mantengan su forma.',
        en: 'If a rule requires something in writing, a digital document meets it, as long as it can be opened and read later. If it requires the original, the digital one also meets it, if there is a reliable guarantee that it has not been changed since it was made and it can be shown to whoever asks.\n\nAnd if the law requires keeping documents, they can be kept digitally, meeting the law\'s conditions, such as being accessible later and keeping their form.',
      },
    },
    {
      h: { es: 'Los correos y mensajes como prueba', en: 'Emails and messages as evidence' },
      p: {
        es: 'Los documentos digitales y los mensajes de datos se pueden presentar como prueba y tienen la misma fuerza que un documento firmado a mano entre particulares (lo que el Código Civil llama "acto bajo firma privada"). En un tribunal o en una oficina pública no se les puede quitar valor solo por ser digitales o por no ser el original.\n\nPara decidir cuánto creerle a un mensaje, el juez mira qué tan confiable fue la forma de hacerlo, guardarlo y enviarlo, si se mantuvo íntegro y cómo se sabe quién lo mandó. Por eso, guarde bien sus correos y mensajes importantes.',
        en: 'Digital documents and data messages can be presented as evidence and have the same force as a document signed by hand between private parties (what the Civil Code calls a private signed instrument). In a court or public office they cannot be denied value just for being digital or not being the original.\n\nTo decide how much to believe a message, the judge looks at how reliably it was made, stored and sent, whether it stayed intact and how its sender is identified. So keep your important emails and messages safe.',
      },
    },
    {
      h: { es: '¿Qué es la firma digital?', en: 'What is a digital signature?' },
      p: {
        es: 'Cuando una norma pide una firma, un documento digital cumple si está firmado digitalmente según la ley. La firma digital vale igual que la firma a mano si es única de quien la usa, se puede verificar, está bajo su control exclusivo, queda atada al documento (si el documento se cambia, la firma deja de valer) y cumple los reglamentos.\n\nEsa firma la dan las entidades de certificación, empresas autorizadas que emiten un certificado digital a su nombre. También en los trámites con el Estado se puede usar un documento firmado digitalmente.',
        en: 'When a rule requires a signature, a digital document meets it if it is digitally signed according to the law. A digital signature counts the same as a handwritten one if it is unique to its user, can be verified, is under the user\'s sole control, is tied to the document (if the document changes, the signature stops being valid) and follows the regulations.\n\nIt is issued by certification entities, authorised companies that issue a digital certificate in your name. A digitally signed document can also be used in dealings with the State.',
      },
    },
    {
      h: { es: 'Cuide su firma digital como su cédula', en: 'Guard your digital signature like your ID card' },
      p: {
        es: 'Quien tiene un certificado de firma digital (el suscriptor) tiene deberes: dar información verdadera a la entidad de certificación, mantener su clave privada en secreto, sin que nadie más la conozca, y pedir a tiempo que suspendan o revoquen el certificado si la pierde o se la roban.\n\nSi da datos falsos, o no avisa a tiempo que hay que revocar el certificado, usted responde por lo que pase. Es como prestar la cédula y el sello: lo que firmen con ellos le cae a usted.',
        en: 'Whoever holds a digital signature certificate (the subscriber) has duties: give true information to the certification entity, keep the private key secret so nobody else knows it, and ask in time for the certificate to be suspended or revoked if it is lost or stolen.\n\nIf you give false data, or fail to report in time that the certificate must be revoked, you are liable for what happens. It is like lending out your ID card and stamp: whatever is signed with them falls on you.',
      },
    },
    {
      h: { es: '¿Quién vigila? El INDOTEL', en: 'Who oversees it? INDOTEL' },
      p: {
        es: 'El Instituto Dominicano de las Telecomunicaciones (INDOTEL) vigila a las entidades de certificación. Si una no cumple, el INDOTEL puede castigarla. Puede llamarle la atención o ponerle una multa que llega hasta dos mil salarios mínimos mensuales. Puede parar su trabajo o sacar a los responsables. Puede prohibirles hacer ese trabajo por diez años, o quitarle el permiso a la entidad.\n\nLa ley dejó vivas las reglas que protegen al cliente. Comprar por internet no le quita sus derechos.',
        en: 'The Dominican Telecommunications Institute (INDOTEL) oversees the certification entities. If one fails its duties, INDOTEL can punish it. It can warn it, or fine it up to two thousand monthly minimum wages. It can stop its work or remove those responsible. It can bar them from this work for ten years, or take away the entity’s permit.\n\nThe law kept the rules that protect customers. Buying online does not take away your rights.',
        de: 'Das Instituto Dominicano de las Telecomunicaciones (INDOTEL) überwacht die Zertifizierungsstellen. Hält sich eine nicht an die Regeln, kann INDOTEL sie bestrafen. Es kann sie verwarnen oder eine Geldstrafe von bis zu zweitausend Monatsmindestlöhnen verhängen. Es kann ihre Arbeit stoppen oder die Verantwortlichen absetzen. Es kann ihnen diese Arbeit für zehn Jahre verbieten oder der Stelle die Erlaubnis entziehen.\n\nDie Regeln zum Schutz der Kunden gelten weiter. Ein Kauf im Internet nimmt Ihnen Ihre Rechte nicht.',
      },
    },
  ],
  story: {
    es: 'Doña Clara vende miel de abeja desde Barahona a colmados de la capital. Un cliente le pidió diez galones por correo, ella le contestó con el precio y el cliente escribió: "De acuerdo, mándelos". Cuando llegó la miel, el cliente dijo que nunca había hecho ningún pedido. Doña Clara no tenía papel firmado, pero tenía los correos guardados. Su nieto le explicó que la Ley 126-02 dice que un contrato hecho por correo vale, y que esos correos sirven de prueba igual que un documento firmado entre ellos. Con los correos impresos y guardados en el teléfono, el cliente se acordó del pedido y pagó.',
    en: 'Doña Clara sells honey from Barahona to colmados (corner shops) in the capital. A customer ordered ten gallons by email, she replied with the price and the customer wrote: "Agreed, send them". When the honey arrived, the customer said he had never ordered anything. Doña Clara had no signed paper, but she had kept the emails. Her grandson explained that Law 126-02 says a contract made by email is valid, and that those emails serve as evidence just like a document signed between them. With the emails printed and saved on the phone, the customer remembered the order and paid.',
  },
  history: [
    { year: '2002', es: 'Con la computadora y el internet cambiando la forma de comprar y vender, el 4 de septiembre de 2002 se promulga la Ley 126-02: lo digital también vale.', en: 'With computers and the internet changing how people buy and sell, Law 126-02 is enacted on 4 September 2002: digital counts too.' },
    { year: '2025', es: 'En julio, el INDOTEL aprueba reglas nuevas para las firmas electrónicas (Resolución 067-2025) y aclara cuáles valen igual que la firma a mano.', en: 'In July, INDOTEL approves new rules for electronic signatures (Resolution 067-2025) and makes clear which ones equal a handwritten signature.', de: 'Im Juli beschließt INDOTEL neue Regeln für elektronische Signaturen (Resolución 067-2025) und stellt klar, welche der handschriftlichen Unterschrift gleichstehen.' },
    { year: '2026', es: 'En junio, el INDOTEL crea el certificado digital para que notarios y cónsules puedan firmar en digital (Resolución 057-2026).', en: 'In June, INDOTEL creates the digital certificate that lets notaries and consuls sign digitally (Resolution 057-2026).', de: 'Im Juni schafft INDOTEL das digitale Zertifikat, mit dem Notare und Konsuln digital unterschreiben können (Resolución 057-2026).' },
  ],
  quiz: [
    { q: { es: 'Un contrato hecho por WhatsApp o por correo no vale porque no está en papel.', en: 'A contract made by WhatsApp or email is not valid because it is not on paper.' }, true: false, a: { es: 'No. Un contrato no pierde validez solo por haberse hecho por medios electrónicos.', en: 'No. A contract does not lose validity just because it was made electronically.' } },
    { q: { es: 'La firma digital, si cumple la ley, vale igual que mi firma a mano.', en: 'A digital signature that meets the law is worth the same as my handwritten one.' }, true: true, a: { es: 'Sí. Si es única, verificable, bajo su control y ligada al documento, vale igual que su firma a mano.', en: 'Yes. If it is unique, verifiable, under your control and linked to the document, it is worth the same as your handwritten signature.' } },
    { q: { es: 'Si me roban la clave de la firma digital y no aviso, no me toca nada.', en: 'If my digital signature key is stolen and I do not report it, nothing falls on me.' }, true: false, a: { es: 'Sí le toca. Debe pedir enseguida que suspendan o revoquen su certificado; si no, responde usted.', en: 'It does. You must ask right away for your certificate to be suspended or revoked; if not, you are responsible.' } },
  ],
  joke: {
    es: 'Desde esta ley, el "yo no te escribí eso" ya no salva a nadie: el WhatsApp tiene más memoria que la abuela.',
    en: 'Since this law, "I never wrote that to you" no longer saves anyone: WhatsApp has a better memory than grandma.',
  },
  articles: [
    { n: '4', es: 'No se negarán efectos jurídicos, validez ni fuerza obligatoria a una información por estar en forma de documento digital o mensaje de datos.', en: 'Information shall not be denied legal effect, validity or binding force for being in the form of a digital document or data message.' },
    { n: '9', es: 'Los documentos digitales y mensajes de datos son admisibles como prueba, con la misma fuerza que los actos bajo firma privada.', en: 'Digital documents and data messages are admissible as evidence, with the same force as private signed instruments.' },
    { n: '13', es: 'La oferta y la aceptación de un contrato pueden hacerse por medios digitales, y el contrato no pierde validez por ello.', en: 'A contract\'s offer and acceptance may be made by digital means, and the contract does not lose validity for it.' },
    { n: '31', es: 'La firma digital tiene la misma fuerza que la manuscrita si es única, verificable, bajo control exclusivo del firmante, ligada al documento y conforme al reglamento.', en: 'A digital signature has the same force as a handwritten one if it is unique, verifiable, under the signer\'s sole control, tied to the document and in line with the regulations.' },
    { n: '56', es: 'El INDOTEL vigila y controla a las entidades de certificación.', en: 'INDOTEL oversees and controls certification entities.' },
  ],
  faq: [
    {
      q: { es: '¿Un contrato por WhatsApp o correo es válido en República Dominicana?', en: 'Is a contract by WhatsApp or email valid in the Dominican Republic?' },
      a: { es: 'La Ley 126-02 dice que la oferta y la aceptación pueden hacerse por mensajes de datos y que un contrato no pierde validez por haberse hecho por medios electrónicos. Algunos actos necesitan además notario o registro según otras leyes.', en: 'Law 126-02 says offer and acceptance can be made by data messages and that a contract does not lose validity for being made electronically. Some acts also need a notary or registration under other laws.' },
    },
    {
      q: { es: '¿Los correos sirven como prueba en un juicio?', en: 'Do emails count as evidence in court?' },
      a: { es: 'Sí. La ley les da la misma fuerza probatoria que a un acto bajo firma privada, y el juez valora qué tan confiable fue la forma de crearlos, guardarlos y enviarlos.', en: 'Yes. The law gives them the same evidentiary force as a private signed instrument, and the judge weighs how reliably they were created, stored and sent.' },
    },
    {
      q: { es: '¿La firma digital vale igual que la firma a mano?', en: 'Is a digital signature worth the same as a handwritten one?' },
      a: { es: 'Sí, si cumple lo que pide la ley: única, verificable, bajo control exclusivo del firmante, ligada al documento y conforme al reglamento.', en: 'Yes, if it meets the law\'s conditions: unique, verifiable, under the signer\'s sole control, tied to the document and in line with the regulations.' },
    },
    {
      q: { es: '¿Quién regula la firma digital en el país?', en: 'Who regulates digital signatures in the country?' },
      a: { es: 'El INDOTEL, que vigila y controla a las entidades de certificación y puede sancionarlas.', en: 'INDOTEL, which oversees and controls certification entities and can sanction them.' },
    },
    {
      q: { es: '¿Una foto de mi firma pegada en un PDF es una firma digital?', en: 'Is a photo of my signature pasted into a PDF a digital signature?', de: 'Ist ein Foto meiner Unterschrift in einem PDF eine digitale Signatur?' },
      a: { es: 'No es la firma digital de esta ley. Para valer igual que la firma a mano, la ley pide que sea única, que se pueda verificar, que solo usted la controle y que quede atada al documento. Las normas del INDOTEL dan ese valor a la firma digital segura y a la firma electrónica cualificada, que salen con un certificado. Aun así, el documento no se bota: el juez puede tomarlo en cuenta como prueba y decidir cuánto le cree.', en: 'It is not the digital signature of this law. To count the same as a handwritten one, the law asks that it be unique, verifiable, under your sole control and tied to the document. INDOTEL’s rules give that value to the secure digital signature and the qualified electronic signature, which come with a certificate. Even so, the document is not worthless: the judge can consider it as evidence and decide how far to trust it.', de: 'Das ist nicht die digitale Signatur dieses Gesetzes. Damit sie wie eine handschriftliche Unterschrift zählt, muss sie einmalig und überprüfbar sein, nur unter Ihrer Kontrolle stehen und an das Dokument gebunden sein. Die Regeln von INDOTEL geben diesen Wert der sicheren digitalen Signatur und der qualifizierten elektronischen Signatur, die mit einem Zertifikat kommen. Wertlos ist das Dokument trotzdem nicht: Der Richter kann es als Beweis berücksichtigen und entscheiden, wie sehr er ihm glaubt.' },
    },
    {
      q: { es: '¿Puede un notario firmar en digital?', en: 'Can a notary sign digitally?', de: 'Kann ein Notar digital unterschreiben?' },
      a: { es: 'Sí, con un certificado especial que el INDOTEL creó en junio de 2026 para notarios y cónsules (Resolución 057-2026). Ese certificado solo sirve para actos de notaría, no para los asuntos personales del notario, y él no puede prestárselo a nadie. Pregúntele a su notario si ya lo tiene.', en: 'Yes, with a special certificate INDOTEL created in June 2026 for notaries and consuls (Resolution 057-2026). It only serves for notarial acts, not for the notary’s personal business, and the notary may not lend it to anyone. Ask your notary whether they already have it.', de: 'Ja, mit einem besonderen Zertifikat, das INDOTEL im Juni 2026 für Notare und Konsuln geschaffen hat (Resolución 057-2026). Es gilt nur für notarielle Akte, nicht für private Geschäfte des Notars, und er darf es niemandem leihen. Fragen Sie Ihren Notar, ob er es schon hat.' },
    },
  ],
  services: ['firma-digital', 'comercio-electronico', 'contrato-tecnologia', 'terminos-web', 'compras-internet', 'plataformas-intermediacion', 'preservacion-pruebas'],
  related: ['ley-172-13-proteccion-de-datos', 'ley-358-05-proteccion-al-consumidor', 'ley-53-07-alta-tecnologia'],
  sources: [
    { name: 'DGII: Ley 126-02 sobre Comercio Electrónico, Documentos y Firmas Digitales (PDF)', url: 'https://www.dgii.gov.do/legislacion/leyesTributarias/Documents/Otras%20Leyes%20de%20Inter%C3%A9s/126-02.pdf' },
    { name: 'Superintendencia de Bancos: Circular SB 005-15 (cita la Ley 126-02 del 4 de septiembre de 2002, PDF)', url: 'https://www.sb.gob.do/media/cvtlpqzc/circular-sb-no-005-15.pdf' },
    { name: 'INDOTEL: Resolución 067-2025, Norma sobre Servicios de Confianza y Certificación Digital (PDF)', url: 'https://indotel.gob.do/wp-content/uploads/2019/09/Res.-067-2025-Norma-sobre-Servicios-de-Confianza-y-Norma-de-procedimiento-acreditacion-y-autorizacion.pdf' },
    { name: 'INDOTEL: Resolución 057-2026, certificado digital para la función notarial (PDF)', url: 'https://indotel.gob.do/wp-content/uploads/2026/08/NORMA_DE_FIRMA_DIGITAL_PARA_NOTARIOS_22-06-2026.pdf' },
  ],
  checked: '2026-12-23',
  fulltext: { name: 'DGII (Dirección General de Impuestos Internos), copia de la Gaceta Oficial', url: 'https://www.dgii.gov.do/legislacion/leyesTributarias/Documents/Otras%20Leyes%20de%20Inter%C3%A9s/126-02.pdf', fetched: '2026-12-20', ocr: true, checkedBy: 'Claude (IA), cotejado con el escaneo a pedido de la firma, 2026-12-20' },
};
