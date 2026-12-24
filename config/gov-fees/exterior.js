// Documentos y trámites a distancia: what the State and third parties charge on top of the fee (see README.md here).
// Verified 2026-12 against the official texts: JCE Resolución 9-2025 (jce.gob.do), Ley 140-15 art. 66 (the DGII’s copy)
// and the DGII certificates instructions.
// Removed because their official pages could not be opened to confirm the amount: the MIREX apostille
// (servicios360.mirex.gob.do is not reachable), the PGR legalisation and police certificate (pgr.gob.do blocks
// automated clients), the Migración minor's travel permit (migracion.gob.do blocks them) and the INTRANT licence
// (intrant.gob.do is not reachable; licencia-conducir shows only the DGII's part). So apostilla, antecedentes and guarda-emigracion-menor have
// no entry; where they are one part of a service, the note says they are paid apart.
// Left out on purpose (no sourced amount yet): consular fees abroad, translators and interpreters
// (no official tariff), MESCYT fees, and services whose costs depend on the errand:
// traduccion, interprete, titulo-extranjero-exequatur,
// copias-expedientes, licencia-extranjera, firma-desde-exterior, emergencia-extranjero, no-objecion-estudios,
// pension-demandado-exterior, cementerio-exhumacion. Court cases (exequatur and others) list only the sourced
// Bar stamp per alguacil act, as in reclamos.js.
// Every source linked here was opened again on 2026-12-23 and its amounts match.
const b = (es, en, de) => (de ? { es, en, de } : { es, en });
const C = '2026-12';

const SRC = {
  acta: { t: 'JCE: servicios y requisitos del Registro Civil (acta RD$600)', u: 'https://jce.gob.do/Servicios-y-Requisitos-Registro-Civil' },
  jce: { t: 'JCE: Resolución 9-2025 sobre las tasas de sus servicios, modificada por la 14-2025', u: 'https://jce.gob.do/portaltransparencia/Repositorio/Actas-y-resoluciones-del-Pleno?EntryId=31945&Command=Core_Download' },
  jceExt: { t: 'JCE: tasas de las oficinas en el exterior (2025)', u: 'https://jce.gob.do/Portals/0/TasasServiciosOSE2025.pdf' },
  notary: require('./_notary').src,
};

const ABROAD_NOTE = b('Si el documento se va a usar en otro país, la legalización en la Procuraduría (cuando aplica) y la apostilla de MIREX se pagan aparte por documento; le confirmamos su tarifa vigente antes de pagar.',
  'If the document will be used abroad, the Attorney General’s legalisation (when it applies) and the MIREX apostille are paid separately per document; we confirm their current fee before you pay.', 'Soll das Dokument im Ausland verwendet werden, werden die Legalisation bei der Procuraduría General (wenn sie nötig ist) und die Apostille des MIREX pro Dokument gesondert bezahlt; ihre aktuelle Gebühr bestätigen wir, bevor Sie zahlen.');
const MINERD_LEGAL = 'https://ministeriodeeducacion.gob.do/servicios/padres-y-alumnos/legalizacion-de-documentos-escolares-certificaciones-y-diplomas-a-partir-del-ano-2016';
const VEHICLE_TAX = require('./operar')['importacion-vehiculo'].items[0];
const REG_COPY = require('./reclamos')['vehiculo-tramites'].items[0];
const NOTARY = { what: b('Honorario del notario (mínimo legal)', 'Notary fee (legal minimum)', 'Notarhonorar (gesetzliches Minimum)'), by: 'Notario', kind: 'third', dop: 2000, src: SRC.notary };
const ACTA = (when) => ({ what: b('Acta del estado civil', 'Civil registry certificate', 'Personenstandsurkunde'), by: 'JCE', kind: 'state', dop: 600, per: b('por acta', 'per certificate', 'pro Urkunde'), when, src: SRC.acta });
const NOTARY_MIN = b('RD$2,000 es el mínimo que fija la Ley 140-15 para un acto o una legalización de firmas sin montos.', 'RD$2,000 is the minimum Law 140-15 sets for an act or signature certification with no amounts.', 'RD$2,000 ist das Minimum, das die Ley 140-15 für einen Akt oder eine Unterschriftsbeglaubigung ohne Beträge festlegt.');
// Added 2026-12: costs reused from the claims, real estate and business areas' sources.
const R = require('./reclamos');
const INMO = require('./inmobiliario');
const PATR = require('./patrimonio');
SRC.title = { t: 'Registro Inmobiliario, ficha «Certificación del estado jurídico del inmueble»', u: 'https://ri.gob.do/wp-content/uploads/Tramites/DNRT/CERTIFICACION_DEL_ESTADO_JURIDICO_DEL_INMUEBLE.pdf' };
SRC.camara = { t: 'Fedocámaras / Cámara de Comercio y Producción de Santo Domingo, Tarifario del Registro Mercantil (vigente desde el 1 de diciembre de 2022)', u: 'https://www.camarasantodomingo.do/assets/documents/tarifario-registro-mercantil-2024.pdf' };
SRC.will = { t: 'Ley 140-15 del Notariado, art. 66, A.18 y A.19: testamento público, nunca menos de RD$15,000 en la oficina o RD$20,000 fuera de ella (texto publicado por la DGII)', u: 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/Otras%20Leyes%20de%20Inter%C3%A9s/140-15.pdf' };
const NOTARY_IF = { ...NOTARY, when: b('si hace falta un poder o una declaración ante notario', 'if a power of attorney or a sworn statement before a notary is needed', 'wenn eine Vollmacht oder eine eidesstattliche Erklärung vor einem Notar nötig ist') };

const both = (a, c) => b(a.es + ' ' + c.es, a.en + ' ' + c.en, (a.de || a.en) + ' ' + (c.de || c.en));
const none = (why) => ({ checked: C, none: true, why });

module.exports = {
  'documento-extranjero': none(b('Le decimos qué necesita su documento; la apostilla y la traducción se cotizan en sus propios servicios.', 'We tell you what your document needs; the apostille and translation are quoted in their own services.', 'Wir sagen Ihnen, was Ihr Dokument braucht; Apostille und Übersetzung werden in ihren eigenen Leistungen angeboten.')),
  'cedula-pasaporte': none(b('Es orientación: le decimos qué hacer y dónde. Las tasas del pasaporte o de las actas las paga usted en el trámite que decida hacer.', 'It is guidance: we tell you what to do and where. Passport or certificate fees are paid by you in whatever step you decide to take.', 'Es ist eine Orientierung: Wir sagen Ihnen, was zu tun ist und wo. Die Gebühren für Reisepass oder Urkunden zahlen Sie selbst bei dem Schritt, den Sie gehen.')),
  relocalizacion: none(b('Es asesoría y planificación. La residencia, el vehículo o la compra de vivienda tienen sus propios servicios, cada uno con sus costos publicados.', 'It is advice and planning. Residency, the vehicle or buying a home have their own services, each with its published costs.', 'Es ist Beratung und Planung. Aufenthalt, Fahrzeug oder Wohnungskauf haben eigene Leistungen mit jeweils veröffentlichten Kosten.')),
  'convenio-seguridad-social': none(b('La solicitud de pensión por convenio ante la seguridad social dominicana no tiene costo.', 'Applying for a pension under a social security agreement with Dominican social security is free.', 'Der Antrag auf eine Rente nach einem Sozialversicherungsabkommen bei der dominikanischen Sozialversicherung ist kostenlos.')),
  'cuenta-inactiva': none(b('Las gestiones y reclamos ante el banco o la Superintendencia de Bancos no tienen costo.', 'Requests and claims to the bank or the Superintendency of Banks are free.', 'Anträge und Beschwerden bei der Bank oder der Superintendencia de Bancos (Bankenaufsicht) sind kostenlos.')),
  'estafa-visas': none(b('Revisar la oferta y presentar la querella ante el Ministerio Público no tienen costo.', 'Reviewing the offer and filing the criminal complaint with the Public Prosecutor are free.', 'Die Prüfung des Angebots und die Strafanzeige beim Ministerio Público (Staatsanwaltschaft) sind kostenlos.')),

  solteria: {
    checked: C,
    items: [
      { what: b('Certificación de no registro de matrimonio', 'Certificate of no marriage record', 'Bescheinigung, dass keine Ehe eingetragen ist'), by: 'JCE', kind: 'state', dop: 2000, src: SRC.jce },
      ACTA(b('si le piden acta de nacimiento', 'if a birth certificate is required', 'wenn eine Geburtsurkunde verlangt wird')),
    ],
    note: both(b('El país donde se casa decide qué documentos pide; si en lugar de la anterior pide la «certificación de soltería», la JCE cobra RD$1,500. Le damos la lista exacta antes de empezar.', 'The country where you marry decides which documents it asks for; if it asks for the “certificate of single status” instead, the JCE charges RD$1,500. We give you the exact list before starting.', 'Das Land, in dem Sie heiraten, entscheidet, welche Dokumente es verlangt; verlangt es stattdessen die „Ledigkeitsbescheinigung“, berechnet die JCE RD$1,500. Die genaue Liste geben wir Ihnen vor dem Start.'),
      b('La apostilla de MIREX se paga aparte por documento; le confirmamos su tarifa vigente antes de pagar.', 'The MIREX apostille is paid separately per document; we confirm its current fee before you pay.', 'Die Apostille des MIREX wird pro Dokument gesondert bezahlt; ihre aktuelle Gebühr bestätigen wir, bevor Sie zahlen.')),
  },
  notarial: {
    checked: C,
    items: [NOTARY],
    note: both(b('RD$2,000 es el mínimo que fija la Ley 140-15 para legalizar firmas en un documento sin montos; si el acto envuelve montos o es un acto auténtico con valor, el notario cobra según la escala de la ley y se lo decimos antes.',
      'RD$2,000 is the minimum Law 140-15 sets to certify signatures on a document with no amounts; if the act involves amounts or is a full notarial deed with a value, the notary charges under the law’s scale and we tell you first.', 'RD$2,000 ist das Minimum, das die Ley 140-15 für die Beglaubigung von Unterschriften auf einem Dokument ohne Beträge festlegt; enthält der Akt Beträge oder ist er eine vollständige notarielle Urkunde mit Wert, berechnet der Notar nach der gesetzlichen Staffel, und wir sagen es Ihnen vorher.'), ABROAD_NOTE),
  },
  'pruebas-exterior': {
    checked: C,
    items: [
      { ...NOTARY, when: b('si es una declaración jurada', 'if it is a sworn statement', 'wenn es eine eidesstattliche Erklärung ist') },
      ACTA(b('si le piden actas del estado civil', 'if civil registry certificates are required', 'wenn Personenstandsurkunden verlangt werden')),
    ],
    note: both(NOTARY_MIN, ABROAD_NOTE),
  },
  'misma-persona': {
    checked: C,
    items: [NOTARY],
    note: both(b('Esto es para la declaración de que se trata de la misma persona. Si en cambio hay que corregir el acta, la vía y su costo se lo decimos al revisar su caso.', 'This is for the declaration that both names are the same person. If the certificate must be corrected instead, we tell you the route and its cost once we review your case.', 'Dies gilt für die Erklärung, dass beide Namen dieselbe Person bezeichnen. Muss stattdessen die Urkunde berichtigt werden, nennen wir Ihnen Weg und Kosten, sobald wir Ihren Fall geprüft haben.'), ABROAD_NOTE),
  },
  'certificado-ley-dominicana': {
    checked: C,
    items: [{ ...NOTARY, when: b('si la autoridad extranjera pide la firma legalizada', 'if the foreign authority wants the signature certified', 'wenn die ausländische Behörde die Unterschrift beglaubigt haben möchte') }],
    note: both(NOTARY_MIN, ABROAD_NOTE),
  },
  'expediente-migratorio-exterior': {
    checked: C,
    items: [ACTA(b('por cada acta que le pidan', 'for each certificate required', 'für jede verlangte Urkunde'))],
    note: both(b('El certificado de no antecedentes penales (Procuraduría) y las traducciones, si el país los pide, se pagan aparte; le confirmamos su costo antes de pagar.', 'The police clearance certificate (Attorney General’s Office) and translations, if the country asks for them, are paid separately; we confirm their cost before you pay.', 'Das Führungszeugnis (Procuraduría General) und Übersetzungen, falls das Land sie verlangt, werden gesondert bezahlt; ihre Kosten bestätigen wir, bevor Sie zahlen.'), ABROAD_NOTE),
  },
  'defuncion-exterior': {
    checked: C,
    items: [
      { what: b('Transcripción del acta de defunción levantada en el extranjero', 'Transcription of a death certificate issued abroad', 'Übertragung einer im Ausland ausgestellten Sterbeurkunde'), by: 'JCE', kind: 'state', dop: 4000, src: SRC.jce },
      ACTA(b('por cada copia del acta transcrita que necesite', 'for each copy of the transcribed certificate you need', 'für jede benötigte Abschrift der übertragenen Urkunde')),
    ],
    note: b('Si la transcripción se pide en una oficina de la JCE en el exterior, la tasa es de US$30. La apostilla del acta extranjera y su traducción, si no está en español, se hacen en el país donde se emitió y cuestan lo que cobre ese país.',
      'If the transcription is requested at a JCE office abroad, the fee is US$30. The apostille of the foreign certificate and its translation, if it is not in Spanish, are done in the country that issued it and cost what that country charges.', 'Wird die Übertragung bei einem Büro der JCE im Ausland beantragt, beträgt die Gebühr US$30. Die Apostille der ausländischen Urkunde und ihre Übersetzung, wenn sie nicht auf Spanisch ist, erfolgen im Ausstellungsland und kosten, was dieses Land berechnet.'),
  },
  'cambio-nombre-exterior': {
    checked: C,
    items: [
      { what: b('Registro de un cambio de nombre hecho en el extranjero', 'Recording a name change made abroad', 'Eintragung einer im Ausland vorgenommenen Namensänderung'), by: 'JCE', kind: 'state', dop: 5000, src: SRC.jce },
      ACTA(b('por cada acta nueva que necesite', 'for each new certificate you need', 'für jede neue benötigte Urkunde')),
    ],
    note: b('El documento extranjero del cambio de nombre debe venir apostillado y, si no está en español, traducido; eso se paga en el país donde se emitió.',
      'The foreign name-change document must be apostilled and, if not in Spanish, translated; that is paid in the country that issued it.', 'Das ausländische Dokument über die Namensänderung muss apostilliert und, wenn es nicht auf Spanisch ist, übersetzt sein; das wird im Ausstellungsland bezahlt.'),
  },
  'matrimonio-por-poder': {
    checked: C,
    items: [
      { what: b('Tasa de la JCE por celebrar el matrimonio', 'JCE fee to perform the marriage', 'Gebühr der JCE für die Eheschließung'), by: 'JCE', kind: 'state', dop: [7000, 25000],
        per: b('según la nacionalidad y la residencia de los contrayentes y si es dentro o fuera de la oficialía', 'by the spouses’ nationality and residency and whether it is inside or outside the registry office', 'je nach Staatsangehörigkeit und Wohnsitz der Ehegatten und danach, ob sie im Standesamt oder außerhalb stattfindet'), src: SRC.jce },
    ],
    note: b('Entre dominicanos en la oficialía son RD$7,000; con un extranjero residente, RD$8,000; con un extranjero no residente, RD$15,000. El poder especial firmado fuera del país lo cobra el consulado o el notario de allí, con su apostilla.',
      'Between Dominicans at the registry office it is RD$7,000; with a resident foreigner, RD$8,000; with a non-resident foreigner, RD$15,000. The special power of attorney signed abroad is charged by the consulate or the local notary there, with its apostille.', 'Zwischen Dominikanern im Standesamt sind es RD$7,000; mit einem ansässigen Ausländer RD$8,000; mit einem nicht ansässigen Ausländer RD$15,000. Die im Ausland unterschriebene Spezialvollmacht berechnet dort das Konsulat oder der örtliche Notar, samt Apostille.'),
  },
  // ---------- added 2026-12 ----------
  exequatur: { checked: C, items: R['demanda-civil'].items,
    note: both(R['demanda-civil'].note, b('La sentencia extranjera debe venir apostillada y, si no está en español, traducida; eso se paga en el país donde se dictó o al traductor.', 'The foreign judgment must be apostilled and, if not in Spanish, translated; that is paid in the country where it was issued or to the translator.', 'Das ausländische Urteil muss apostilliert und, wenn es nicht auf Spanisch ist, übersetzt sein; das wird im Ausstellungsland oder an den Übersetzer bezahlt.')) },
  'fe-de-vida': { checked: C, items: [NOTARY], note: both(NOTARY_MIN, ABROAD_NOTE) },
  'testamento-extranjeros': { checked: C, items: [
    { what: b('Honorario del notario por el testamento público (mínimo legal)', 'Notary fee for the public will (legal minimum)', 'Notarhonorar für das öffentliche Testament (gesetzliches Minimum)'), by: 'Notario', kind: 'third', dop: 15000, when: b('si se otorga en la oficina del notario', 'if made at the notary’s office', 'wenn es in der Kanzlei des Notars errichtet wird'), src: SRC.will },
    { what: b('Honorario del notario por el testamento público (mínimo legal)', 'Notary fee for the public will (legal minimum)', 'Notarhonorar für das öffentliche Testament (gesetzliches Minimum)'), by: 'Notario', kind: 'third', dop: 20000, when: b('si el notario se traslada fuera de su oficina', 'if the notary goes outside the office', 'wenn der Notar außerhalb seiner Kanzlei tätig wird'), src: SRC.will },
  ], note: b('Son los mínimos de la Ley 140-15; si el testamento envuelve valores mayores, el notario cobra según la escala de esa ley. El testamento que haga en su país lo cobra el notario de allí.', 'These are the Law 140-15 minimums; if the will involves larger values, the notary charges by that law’s scale. A will made in your own country is charged by the notary there.', 'Das sind die Mindestbeträge der Ley 140-15; betrifft das Testament höhere Werte, berechnet der Notar nach der Staffel dieses Gesetzes. Ein Testament in Ihrem eigenen Land berechnet der dortige Notar.') },
  'sucesion-internacional': { checked: C, items: PATR['traspaso-inmueble-heredado'].items,
    note: both(PATR['traspaso-inmueble-heredado'].note, b('Los costos de la sucesión en los otros países los cobran los abogados y las oficinas de allí.', 'Succession costs in the other countries are charged by the lawyers and offices there.', 'Die Kosten des Erbverfahrens in den anderen Ländern berechnen die dortigen Anwälte und Ämter.')) },
  'bienes-a-nombre-tercero': { checked: C, items: [
    ...INMO.compraventa.items.map((it) => ({ ...it, when: b('si el inmueble pasa a su nombre por acuerdo', 'if the property is put in your name by agreement', 'wenn die Immobilie durch Vereinbarung auf Ihren Namen übergeht') })),
    ...R.deudas.items,
  ], note: both(b('Si el bien es un vehículo o cuotas de una empresa, el traspaso paga sus propias tasas, que le decimos antes.', 'If the asset is a vehicle or company shares, the transfer pays its own fees, which we tell you first.', 'Ist der Vermögenswert ein Fahrzeug oder Gesellschaftsanteile, fallen für die Übertragung eigene Gebühren an, die wir Ihnen vorher nennen.'), R.deudas.note) },
  'traslado-condenados': { checked: C, items: [NOTARY_IF, ACTA(b('si le piden actas del estado civil', 'if civil registry certificates are required', 'wenn Personenstandsurkunden verlangt werden'))], note: both(NOTARY_MIN, ABROAD_NOTE) },
  'detenidos-exterior': { checked: C, items: [NOTARY_IF, ACTA(b('si le piden actas del estado civil', 'if civil registry certificates are required', 'wenn Personenstandsurkunden verlangt werden'))], note: both(NOTARY_MIN, ABROAD_NOTE) },
  'repatriacion-restos': { checked: C, items: [ACTA(b('por cada acta de defunción u otra acta que necesite', 'for each death or other certificate you need', 'für jede benötigte Sterbe- oder sonstige Urkunde')), NOTARY_IF],
    note: b('La funeraria, el traslado y las tasas del consulado o del país de origen los cobra cada uno según su tarifa; se los decimos antes. Si la defunción ocurrió fuera, su transcripción en la JCE cuesta RD$4,000.', 'The funeral home, transport and consular or foreign fees are charged by each at its own rate; we tell you first. If the death occurred abroad, transcribing it at the JCE costs RD$4,000.', 'Bestattungsunternehmen, Transport sowie konsularische oder ausländische Gebühren berechnet jeder nach eigenem Tarif; wir sagen sie Ihnen vorher. Ist der Tod im Ausland eingetreten, kostet die Übertragung bei der JCE RD$4,000.') },
  'verificacion-persona-empresa': { checked: C, items: [
    ACTA(b('si hay que confirmar el estado civil', 'if marital status must be confirmed', 'wenn der Familienstand bestätigt werden muss')),
    { what: b('Certificación del estado jurídico de un inmueble', 'Certificate of a property’s legal status', 'Bescheinigung über die Rechtslage einer Immobilie'), by: 'Registro de Títulos', kind: 'state', dop: 1000, per: b('por inmueble', 'per property', 'pro Immobilie'), when: b('si hay que confirmar un inmueble', 'if a property must be confirmed', 'wenn eine Immobilie bestätigt werden muss'), src: SRC.title },
    { what: b('Certificación del Registro Mercantil', 'Mercantile Registry certificate', 'Bescheinigung des Registro Mercantil'), by: 'Cámara de Comercio', kind: 'state', dop: 1000, per: b('por empresa', 'per company', 'pro Unternehmen'), when: b('si hay que confirmar una empresa', 'if a company must be confirmed', 'wenn ein Unternehmen bestätigt werden muss'), src: SRC.camara },
  ] },
  // Added 2026-12-23
  'titulos-academicos': { checked: C, items: [
    { what: b('Legalización de documentos escolares (desde 2016)', 'Legalisation of school documents (from 2016)', 'Beglaubigung von Schuldokumenten (ab 2016)'), by: 'Ministerio de Educación', kind: 'state', dop: 0, when: b('si son certificaciones o diplomas de primaria o secundaria', 'for primary or secondary certificates or diplomas', 'bei Zeugnissen oder Diplomen der Grund- oder Sekundarschule'), src: { t: 'Ministerio de Educación: legalización de documentos escolares, certificaciones y diplomas a partir de 2016 (gratuito)', u: MINERD_LEGAL } },
  ], note: b('Los títulos universitarios los legaliza el Ministerio de Educación Superior (MESCyT); si cobra una tasa, se la confirmamos antes de pagar. ' + ABROAD_NOTE.es, 'University degrees are legalised by the Ministry of Higher Education (MESCyT); if it charges a fee, we confirm it before you pay. ' + ABROAD_NOTE.en, 'Hochschulabschlüsse beglaubigt das Hochschulministerium (MESCyT); fällt dafür eine Gebühr an, bestätigen wir sie, bevor Sie zahlen. ' + ABROAD_NOTE.de) },
  'gestion-oficina': { checked: C, items: [ACTA(b('si el trámite es pedir un acta', 'if the errand is to request a certificate', 'wenn es darum geht, eine Urkunde zu beantragen'))],
    note: b('Lo que se paga depende de la oficina y del trámite; le damos el monto exacto antes de ir.', 'What is paid depends on the office and the procedure; we give you the exact amount before going.', 'Was zu zahlen ist, hängt von der Behörde und dem Vorgang ab; wir nennen Ihnen den genauen Betrag, bevor wir hingehen.') },
  'licencia-conducir': { checked: C, items: [
    { ...REG_COPY, when: b('si pide un duplicado de la matrícula del vehículo', 'if you need a duplicate of the vehicle registration', 'wenn Sie ein Duplikat der Fahrzeugzulassung brauchen') },
  ], note: b('Las tasas de la licencia de conducir las cobra el INTRANT y se pagan aparte; se las confirmamos antes de pagar.', 'Driving licence fees are charged by INTRANT and paid separately; we confirm them before you pay.', 'Die Gebühren für den Führerschein erhebt das INTRANT; sie werden gesondert bezahlt, und wir bestätigen sie, bevor Sie zahlen.') },
  retorno: { checked: C, items: [{ ...VEHICLE_TAX, when: b('si trae un vehículo', 'if you bring a vehicle', 'wenn Sie ein Fahrzeug mitbringen') }],
    note: b('Quien regresa a vivir al país puede tener derecho a facilidades en Aduanas para su mudanza y su vehículo, si cumple los requisitos. Los aranceles dependen de lo que traiga; se los calculamos antes de embarcar.', 'People returning to live in the country may qualify for customs relief on their household goods and vehicle if they meet the requirements. Duties depend on what you bring; we work them out before you ship.', 'Wer zurückkehrt, um im Land zu leben, kann beim Zoll Erleichterungen für Umzugsgut und Fahrzeug erhalten, wenn die Voraussetzungen erfüllt sind. Die Abgaben hängen davon ab, was Sie mitbringen; wir berechnen sie vor der Verschiffung.') },
};
