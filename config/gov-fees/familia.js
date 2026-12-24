// Family law: what the State and third parties charge on top of the firm's fee (see README.md here).
// Only amounts confirmed on an official page are here (verified 2026-12): the JCE civil registry page and its
// Resolución 9-2025 on fees (modified by 14-2025), the notary tariff in article 66 of Law 140-15, and the
// Registro Inmobiliario sheets already used in inmobiliario.js. Court filing costs, alguacil (bailiff),
// newspaper notices, DNA tests, the PGR legalisation, the MIREX apostille and the Migración exit permit for minors
// could not be confirmed on an official page, so they are named in each note but not priced.
// Left out (no sourced state or third-party fee to show): discapacidad, adolescente-penal, defensa-violencia,
// alimentos-embarazo, rendicion-tutor, salud-mental, expediente-clinico.
// Every source linked here was opened again on 2026-12-23 and its amounts match.
const b = (es, en, de) => (de ? { es, en, de } : { es, en });
const checked = '2026-12';
const RI = 'https://ri.gob.do/wp-content/uploads/Tramites/DNRT/';

const SRC = {
  jce: { t: 'JCE, Servicios y requisitos del Registro Civil', u: 'https://jce.gob.do/Servicios-y-Requisitos-Registro-Civil' },
  res: { t: 'JCE, Resolución 9-2025 sobre las tasas de sus servicios, modificada por la 14-2025', u: 'https://jce.gob.do/portaltransparencia/Repositorio/Actas-y-resoluciones-del-Pleno?EntryId=31945&Command=Core_Download' },
  notary: { t: 'Ley 140-15 del Notariado, art. 66 (texto publicado por la DGII)', u: 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/Otras%20Leyes%20de%20Inter%C3%A9s/140-15.pdf' },
  partition: { t: 'Registro Inmobiliario, ficha «Partición civil»', u: RI + 'PARTICION_CIVIL.pdf' },
  cert: { t: 'Registro Inmobiliario, ficha «Certificación del estado jurídico del inmueble»', u: RI + 'CERTIFICACION_DEL_ESTADO_JURIDICO_DEL_INMUEBLE.pdf' },
  caveat: { t: 'Registro Inmobiliario, ficha «Anotación preventiva y su renovación»', u: RI + 'ANOTACION_PREVENTIVA_Y_O_RENOVACION_DE_ANOTACION_PREVENTIVA.pdf' },
};

const PER_ACTA = b('por acta', 'per certificate', 'pro Urkunde');
const acta = { what: b('Acta del estado civil', 'Civil registry certificate', 'Personenstandsurkunde'), by: 'JCE', kind: 'state', dop: 600, per: PER_ACTA, src: SRC.jce };
const actaOf = (es, en, de, when) => ({ ...acta, what: b(es, en, de), ...(when ? { when } : {}) });
const birth = actaOf('Acta de nacimiento', 'Birth certificate', 'Geburtsurkunde');
const childBirth = actaOf('Acta de nacimiento del menor', 'Child’s birth certificate', 'Geburtsurkunde des Kindes');
const marriage = actaOf('Acta de matrimonio', 'Marriage certificate', 'Heiratsurkunde');
const death = actaOf('Acta de defunción', 'Death certificate', 'Sterbeurkunde');
const divorceActa = actaOf('Acta de divorcio', 'Divorce certificate', 'Scheidungsurkunde');
const jce = (es, en, de, dop, extra = {}) => ({ what: b(es, en, de), by: 'JCE', kind: 'state', dop, src: SRC.res, ...extra });
const ADULT = b('si la persona es mayor de edad (para menores es gratis)', 'if the person is an adult (free for minors)', 'wenn die Person volljährig ist (für Minderjährige kostenlos)');
const pronounce = jce('Registro y pronunciamiento del divorcio en la Oficialía', 'Recording and pronouncing the divorce at the registry office', 'Eintragung und Verkündung der Scheidung im Standesamt', 3000);
const notary = (es, en, de, dop, extra = {}) => ({ what: b(es, en, de), by: 'Notario', kind: 'third', dop, src: SRC.notary, ...extra });
const MIN = b('como mínimo (tarifa legal)', 'minimum (legal tariff)', 'mindestens (gesetzlicher Tarif)');
const notaryAct = (when) => notary('Honorarios del notario por el acto', 'Notary’s fee for the deed', 'Notarhonorar für den Akt', 2000, { per: MIN, ...(when ? { when } : {}) });
const signatures = (when) => notary('Legalización de firmas del notario', 'Notary’s certification of signatures', 'Beglaubigung der Unterschriften durch den Notar', 2000, { per: MIN, ...(when ? { when } : {}) });
const conventions = (when) => notary('Honorarios del notario por el acto de convenciones del divorcio', 'Notary’s fee for the divorce settlement deed', 'Notarhonorar für die Urkunde über die Scheidungsvereinbarungen', 10000, when ? { when } : {});
const minerd = (es, en, de, slug, when) => ({ what: b(es, en, de), by: 'Ministerio de Educación', kind: 'state', dop: 0, when, src: { t: 'Ministerio de Educación: ' + es + ' (gratuito)', u: 'https://ministeriodeeducacion.gob.do/servicios/' + slug } });
const inventory = { what: b('Inventario notarial de los bienes de los esposos', 'Notarial inventory of the spouses’ assets', 'Notarielles Verzeichnis des Vermögens der Ehegatten'), by: 'Notario', kind: 'third', pct: 1,
  of: b('el valor de los bienes inventariados', 'the value of the assets inventoried', 'des Werts des verzeichneten Vermögens'), when: b('si hay bienes que inventariar', 'if there are assets to inventory', 'wenn Vermögen zu verzeichnen ist'), src: SRC.notary };
const IF_PROPERTY = b('si hay inmuebles', 'if there is real estate', 'wenn Immobilien vorhanden sind');
const certBase = { what: b('Certificación del estado jurídico del inmueble', 'Certificate of the property’s legal status', 'Bescheinigung über die Rechtslage der Immobilie'), by: 'Registro de Títulos', kind: 'state', dop: 1000, per: b('por inmueble', 'per property', 'pro Immobilie'), src: SRC.cert };
const propertyCert = { ...certBase, when: IF_PROPERTY };
const caveat = (when) => [
  { what: b('Anotación preventiva en el Registro', 'Caveat at the Registry', 'Sperrvermerk im Register'), by: 'Registro de Títulos', kind: 'state', dop: 1000, per: b('por inmueble', 'per property', 'pro Immobilie'), when, src: SRC.caveat },
  { what: b('Cargo de la Ley 3-2019 (Colegio de Abogados)', 'Law 3-2019 charge (Bar Association)', 'Abgabe nach Ley 3-2019 (Colegio de Abogados)'), by: 'DGII', kind: 'state', dop: 50, when, src: SRC.caveat },
];
const partitionTitle = { what: b('Cargo de la Ley 33-91 por el nuevo título', 'Law 33-91 charge for the new title', 'Abgabe nach Ley 33-91 für den neuen Titel'), by: 'Registro de Títulos', kind: 'state', dop: 20, per: b('por cada certificado de título', 'per title certificate', 'pro Eigentumsurkunde'), when: IF_PROPERTY, src: SRC.partition };

const join = (...xs) => ({ es: xs.map((x) => x.es).join(' '), en: xs.map((x) => x.en).join(' '), de: xs.map((x) => x.de || x.en).join(' ') });
const COURT = b('Si hay que ir al tribunal, los costos del proceso (registro de actos y sentencias, alguacil, publicaciones) dependen del caso y se los indicamos antes de pagarlos.',
  'If the case goes to court, the costs of the process (registering deeds and judgments, the bailiff, notices) depend on the case and we tell you before you pay them.', 'Kommt der Fall vor Gericht, hängen die Verfahrenskosten (Registrierung von Akten und Urteilen, Gerichtsvollzieher, Bekanntmachungen) vom Fall ab, und wir nennen sie Ihnen, bevor Sie zahlen.');
const KIDS_COURT = b('Si el caso va al tribunal de niños, niñas y adolescentes, los costos del proceso (alguacil, registro de actos) dependen del caso y se los indicamos antes de pagarlos.',
  'If the case goes to the children’s court, the costs of the process (bailiff, registering deeds) depend on the case and we tell you before you pay them.', 'Kommt der Fall vor das Kindergericht, hängen die Verfahrenskosten (Gerichtsvollzieher, Registrierung von Akten) vom Fall ab, und wir nennen sie Ihnen, bevor Sie zahlen.');
const SCALE = b('Si el acto fija montos, el notario cobra según la escala del artículo 66 de la Ley 140-15, por el valor envuelto.',
  'If the deed sets amounts, the notary charges by the scale in article 66 of Law 140-15, according to the value involved.', 'Legt die Urkunde Beträge fest, berechnet der Notar nach der Staffel in Artikel 66 der Ley 140-15 entsprechend dem betroffenen Wert.');
const ABROAD = b('Si un documento se usará fuera del país, la legalización en la Procuraduría y la apostilla de MIREX se pagan aparte; le confirmamos su tarifa antes de pagar.',
  'If a document will be used abroad, the Attorney General’s legalisation and the MIREX apostille are paid separately; we confirm their fee before you pay.', 'Soll ein Dokument im Ausland verwendet werden, werden die Legalisation bei der Procuraduría General und die Apostille des MIREX gesondert bezahlt; ihre Gebühr bestätigen wir, bevor Sie zahlen.');
const none = (es, en, de) => ({ checked, none: true, why: b(es, en, de) });
const kids = (note) => ({ checked, items: [childBirth], note: note || KIDS_COURT });

module.exports = {
  'actas-civil': {
    checked: '2026-12',
    items: [acta,
      jce('Inscripción de la sentencia que rectifica el acta', 'Recording the judgment that corrects the certificate', 'Eintragung des Urteils, das die Urkunde berichtigt', 3000, { when: b('si el error se corrige con una sentencia y la persona es mayor de edad; para menores es gratis', 'if the error is corrected by a judgment and the person is an adult; free for minors', 'wenn der Fehler durch ein Urteil berichtigt wird und die Person volljährig ist; für Minderjährige kostenlos') })],
    note: b('Si el error solo se corrige con una sentencia, hay además costos del tribunal que dependen del caso.',
      'If the error can only be corrected by a court judgment, there are also court costs that depend on the case.', 'Lässt sich der Fehler nur durch ein Gerichtsurteil berichtigen, kommen Gerichtskosten hinzu, die vom Fall abhängen.'),
  },

  'declaracion-tardia': {
    checked: '2026-12',
    items: [jce('Registro del nacimiento fuera de plazo', 'Late birth registration', 'Verspätete Eintragung der Geburt', 0), acta],
    note: b('La declaración fuera de plazo se ratifica con una sentencia del tribunal, con costos que dependen del caso.',
      'A late registration is ratified by a court judgment, with costs that depend on the case.', 'Eine verspätete Eintragung wird durch ein Gerichtsurteil bestätigt; die Kosten hängen vom Fall ab.'),
  },

  'matrimonio-civil': {
    checked: '2026-12',
    items: [
      { what: b('Celebración del matrimonio', 'Marriage ceremony', 'Trauung'), by: 'JCE', kind: 'state', dop: [7000, 25000], src: SRC.jce },
      acta,
    ],
    note: b('La tasa depende de dónde se casan y de la nacionalidad: RD$7,000 entre dominicanos en la oficialía y RD$15,000 fuera de ella; hasta RD$25,000 entre dos extranjeros no residentes.',
      'The fee depends on where you marry and on nationality: RD$7,000 between Dominicans at the registry office and RD$15,000 outside it; up to RD$25,000 between two non-resident foreigners.', 'Die Gebühr hängt vom Ort der Trauung und von der Staatsangehörigkeit ab: RD$7,000 zwischen Dominikanern im Standesamt und RD$15,000 außerhalb; bis zu RD$25,000 zwischen zwei nicht ansässigen Ausländern.'),
  },

  'dependientes-seguro': {
    checked: '2026-12',
    items: [{ ...acta, when: b('si necesita actas para probar el parentesco', 'if you need certificates to prove the relationship', 'wenn Sie Urkunden zum Nachweis der Verwandtschaft brauchen') }],
    note: b('Los reclamos ante la ARS, la AFP, la TSS y la DIDA no tienen costo.',
      'Claims to the ARS, the AFP, the TSS and DIDA have no cost.', 'Beschwerden bei ARS, AFP, TSS und DIDA sind kostenlos.'),
  },

  violencia: none('Presentar la denuncia y pedir órdenes de protección ante el Ministerio Público no tiene costo.',
    'Filing the complaint and requesting protection orders from the Public Prosecutor has no cost.', 'Die Anzeige und der Antrag auf Schutzanordnungen beim Ministerio Público (Staatsanwaltschaft) sind kostenlos.'),
  'agresion-sexual': none('La denuncia, las medidas de protección y la representación de la víctima no tienen tasas del Estado.',
    'The complaint, protection measures and representing the victim have no state fees.', 'Anzeige, Schutzmaßnahmen und die Vertretung des Opfers sind frei von staatlichen Gebühren.'),
  'proteccion-menores': none('Las denuncias ante CONANI, la fiscalía y el tribunal de niños no tienen costo.',
    'Complaints to CONANI, the prosecutor and the children’s court have no cost.', 'Anzeigen bei CONANI, der Staatsanwaltschaft und dem Kindergericht sind kostenlos.'),
  'acoso-escolar': none('El reclamo al centro y al Ministerio de Educación no tiene costo.',
    'The complaint to the school and the Ministry of Education has no cost.', 'Die Beschwerde bei der Schule und beim Ministerio de Educación (Bildungsministerium) ist kostenlos.'),
  gestacion: none('Es orientación legal: no hay pagos al Estado ni a terceros.',
    'This is legal guidance: there are no payments to the State or third parties.', 'Es ist eine rechtliche Orientierung: Es fallen keine Zahlungen an den Staat oder an Dritte an.'),
  'residencia-mayores': none('Revisamos el contrato y hacemos los reclamos: no hay tasas del Estado ni costos de terceros.',
    'We review the contract and make the claims: there are no state fees or third-party costs.', 'Wir prüfen den Vertrag und machen die Ansprüche geltend: Es fallen keine staatlichen Gebühren und keine Kosten Dritter an.'),

  // Divorce and the couple
  divorcio: { checked, items: [conventions(), inventory, pronounce, divorceActa],
    note: join(b('Los honorarios del notario por el acto de convenciones los fija el artículo 66 de la Ley 140-15 y no se puede pactar menos.', 'The notary’s fee for the settlement deed is set by article 66 of Law 140-15 and a lower fee cannot be agreed.', 'Das Notarhonorar für die Urkunde über die Vereinbarungen legt Artikel 66 der Ley 140-15 fest; ein niedrigeres Honorar kann nicht vereinbart werden.'),
      b('El registro de la sentencia y el alguacil se pagan aparte, según el caso; se los indicamos antes de pagarlos.', 'Registering the judgment and the bailiff are paid separately, depending on the case; we tell you before you pay them.', 'Die Registrierung des Urteils und der Gerichtsvollzieher werden je nach Fall gesondert bezahlt; wir nennen sie Ihnen, bevor Sie zahlen.')) },
  'divorcio-contencioso': { checked, items: [marriage, pronounce, divorceActa], note: COURT },
  'divorcio-conyuge-ausente': { checked, items: [marriage, pronounce, divorceActa],
    note: join(b('Cuando no se sabe dónde vive el cónyuge, la ley pide notificarle por alguacil y, a veces, por publicación en un periódico; su costo depende del caso.', 'When the spouse’s whereabouts are unknown, the law requires service by a bailiff and sometimes a newspaper notice; their cost depends on the case.', 'Ist der Aufenthaltsort des Ehegatten unbekannt, verlangt das Gesetz die Zustellung durch einen Gerichtsvollzieher und manchmal eine Zeitungsanzeige; die Kosten hängen vom Fall ab.'), COURT) },
  'divorcio-no-registrado': { checked, items: [
    actaOf('Acta de matrimonio actualizada', 'Updated marriage certificate', 'Aktuelle Heiratsurkunde'),
    { ...pronounce, when: b('si la sentencia nunca se pronunció', 'if the judgment was never pronounced', 'wenn das Urteil nie verkündet wurde') },
    jce('Autorización de la JCE para asentar el divorcio', 'JCE authorization to record the divorce', 'Genehmigung der JCE zur Eintragung der Scheidung', 3000, { when: b('si la Oficialía la pide (por ejemplo, fuera de plazo)', 'if the registry office requires it (for example, when late)', 'wenn das Standesamt sie verlangt (zum Beispiel bei Fristversäumnis)') }),
  ], note: b('Si la sentencia nunca se notificó o venció, hay que volver al tribunal, con costos que dependen del caso.', 'If the judgment was never served or has lapsed, the case must go back to court, with costs that depend on the case.', 'Wurde das Urteil nie zugestellt oder ist es erloschen, muss der Fall erneut vor Gericht, mit Kosten, die vom Fall abhängen.') },
  'divorcio-extranjeros': { checked, items: [conventions(b('si es por mutuo consentimiento', 'if it is by mutual consent', 'wenn sie einvernehmlich ist')), pronounce, divorceActa,
    jce('Transcripción del divorcio dictado en el exterior', 'Transcription of a divorce granted abroad', 'Übertragung einer im Ausland ausgesprochenen Scheidung', 4000, { when: b('si ya se divorciaron fuera del país', 'if you already divorced outside the country', 'wenn Sie bereits im Ausland geschieden wurden') })],
    note: join(b('Las actas extranjeras deben venir apostilladas y traducidas, con costos del país donde se emitieron.', 'Foreign certificates must be apostilled and translated, at the cost of the country that issued them.', 'Ausländische Urkunden müssen apostilliert und übersetzt sein, zu den Kosten des Ausstellungslandes.'), COURT, ABROAD) },
  'medidas-provisionales-divorcio': { checked, items: [marriage, { ...childBirth, when: b('si hay hijos menores', 'if there are minor children', 'wenn minderjährige Kinder vorhanden sind') }], note: COURT },
  'nulidad-matrimonio': { checked, items: [marriage], note: COURT },
  'regimen-matrimonial': { checked, items: [notary('Honorarios del notario por el contrato de matrimonio', 'Notary’s fee for the marriage contract', 'Notarhonorar für den Ehevertrag', 20000, { per: MIN })],
    note: b('El contrato de separación de bienes debe registrarse y notificarse antes de la boda; el registro y el alguacil se pagan aparte.',
      'The separation-of-property contract must be registered and served before the wedding; registration and the bailiff are paid separately.', 'Der Vertrag über Gütertrennung muss vor der Hochzeit eingetragen und zugestellt werden; Eintragung und Gerichtsvollzieher werden gesondert bezahlt.') },
  'acuerdo-separacion': { checked, items: [notaryAct()], note: SCALE },
  'union-libre': { checked, items: [notaryAct()], note: SCALE },
  'particion-divorcio': { checked, items: [propertyCert, partitionTitle],
    note: join(b('Si la partición se firma ante notario, sus honorarios siguen la escala del artículo 66 de la Ley 140-15 según el valor de los bienes.', 'If the partition is signed before a notary, the fee follows the scale in article 66 of Law 140-15 by the value of the assets.', 'Wird die Teilung vor einem Notar unterschrieben, richtet sich das Honorar nach der Staffel in Artikel 66 der Ley 140-15 je nach Vermögenswert.'), COURT) },
  'bienes-union-libre': { checked, items: [propertyCert, partitionTitle],
    note: join(b('Si el reparto se firma ante notario, sus honorarios siguen la escala del artículo 66 de la Ley 140-15 según el valor de los bienes.', 'If the division is signed before a notary, the fee follows the scale in article 66 of Law 140-15 by the value of the assets.', 'Wird die Aufteilung vor einem Notar unterschrieben, richtet sich das Honorar nach der Staffel in Artikel 66 der Ley 140-15 je nach Vermögenswert.'), COURT) },
  'proteccion-bienes-conyuge': { checked, items: [propertyCert, ...caveat(b('si se inscribe una anotación sobre un inmueble', 'if a caveat is registered on a property', 'wenn ein Sperrvermerk auf einer Immobilie eingetragen wird'))], note: COURT },
  'vivienda-familiar': { checked, items: [certBase, ...caveat(b('si se inscribe una anotación sobre la vivienda', 'if a caveat is registered on the home', 'wenn ein Sperrvermerk auf der Wohnung eingetragen wird'))], note: COURT },
  'conviviente-sobreviviente': { checked, items: [death, notaryAct(b('si la unión se prueba con un acto de notoriedad', 'if the union is proved with an affidavit of notoriety', 'wenn die Lebensgemeinschaft durch eine Offenkundigkeitsurkunde (acto de notoriedad) nachgewiesen wird'))],
    note: join(b('Si además se hace la sucesión, se pagan sus impuestos y costos, que están en ese servicio.', 'If the estate is also settled, its taxes and costs apply, as shown in that service.', 'Wird auch der Nachlass geregelt, gelten dessen Steuern und Kosten, wie in jener Leistung angegeben.'), COURT) },
  'parejas-mismo-sexo': { checked, items: [
    notary('Honorarios del notario por el testamento', 'Notary’s fee for the will', 'Notarhonorar für das Testament', 15000, { per: b('como mínimo, en la notaría (RD$20,000 fuera de ella)', 'minimum, at the notary’s office (RD$20,000 elsewhere)', 'mindestens, in der Kanzlei des Notars (RD$20,000 außerhalb)'), when: b('si hace testamento', 'if you make a will', 'wenn Sie ein Testament errichten') }),
    signatures(b('por cada poder o acuerdo firmado', 'for each power of attorney or agreement signed', 'für jede unterschriebene Vollmacht oder Vereinbarung')),
  ], note: SCALE },
  'matrimonio-religioso': { checked, items: [
    jce('Transcripción del matrimonio religioso o canónico', 'Transcription of the religious or canonical marriage', 'Übertragung der religiösen oder kirchlichen Ehe', 1000),
    jce('Certificación de no registro de matrimonio', 'Certificate of no marriage record', 'Bescheinigung, dass keine Ehe eingetragen ist', 2000, { when: b('si el matrimonio es antiguo y nunca se inscribió', 'if the marriage is old and was never recorded', 'wenn die Ehe alt ist und nie eingetragen wurde') }),
    notaryAct(b('si la JCE pide la declaración jurada de los esposos', 'if the JCE asks for the spouses’ sworn statement', 'wenn die JCE eine eidesstattliche Erklärung der Ehegatten verlangt')),
    marriage,
  ], note: b('La declaración jurada se legaliza en la Procuraduría, con su propia tasa, que le confirmamos antes de pagar.', 'The sworn statement is legalised at the Attorney General’s Office, with its own fee, which we confirm before you pay.', 'Die eidesstattliche Erklärung wird bei der Procuraduría General legalisiert, mit eigener Gebühr, die wir bestätigen, bevor Sie zahlen.') },
  'mediacion-familiar': none('La mediación la conduce un mediador de Juris: no hay tasas del Estado. Si luego el acuerdo se homologa en el tribunal, sus costos están en ese servicio.',
    'The mediation is run by a Juris mediator: there are no state fees. If the agreement is later approved in court, its costs are in that service.', 'Die Mediation leitet ein Mediator von Juris: Es fallen keine staatlichen Gebühren an. Wird die Vereinbarung später gerichtlich bestätigt, stehen deren Kosten in jener Leistung.'),

  // Children
  hijos: kids(),
  'revision-pension': kids(),
  'demandado-pension': kids(),
  'pension-exterior': kids(join(KIDS_COURT, b('Si la pensión se cobra en otro país, las traducciones, la apostilla y los costos de allá se pagan aparte.', 'If support is collected in another country, translations, the apostille and the costs there are paid separately.', 'Wird der Unterhalt in einem anderen Land eingezogen, werden Übersetzungen, Apostille und die dortigen Kosten gesondert bezahlt.'))),
  'cambio-guarda': kids(),
  'visitas-abuelos': kids(),
  'guarda-familiar': kids(),
  'autoridad-parental': kids(),
  'retencion-menor-local': kids(),
  'permiso-judicial-menor': kids(join(KIDS_COURT, b('El pasaporte, la visa o el permiso de salida de Migración tienen sus propias tasas, que se pagan en ese trámite.', 'The passport, visa or Migración exit permit have their own fees, paid in that process.', 'Reisepass, Visum oder die Ausreisegenehmigung von Migración haben eigene Gebühren, die in jenem Verfahren bezahlt werden.'))),
  'reubicacion-menor': kids(),
  'impedimento-salida-menor': kids(),
  'desacuerdo-padres': kids(),
  'restitucion-menores': kids(join(KIDS_COURT, b('Si el menor está en otro país, las traducciones y la apostilla se pagan aparte.', 'If the child is in another country, translations and the apostille are paid separately.', 'Ist das Kind in einem anderen Land, werden Übersetzungen und Apostille gesondert bezahlt.'))),
  emancipacion: { checked, items: [childBirth], note: COURT },
  'viaje-menor': { checked, items: [signatures(b('por la autorización del padre o la madre que no viaja', 'for the authorization of the parent who is not travelling', 'für die Zustimmung des Elternteils, der nicht mitreist')), childBirth],
    note: b('El permiso de salida lo expide la Dirección General de Migración con su propia tasa, y la autorización se legaliza en la Procuraduría; le confirmamos ambas tarifas antes de pagar.',
      'The exit permit is issued by the Dirección General de Migración with its own fee, and the authorization is legalised at the Attorney General’s Office; we confirm both fees before you pay.', 'Die Ausreisegenehmigung stellt die Dirección General de Migración mit eigener Gebühr aus, und die Zustimmung wird bei der Procuraduría General legalisiert; beide Gebühren bestätigen wir, bevor Sie zahlen.') },
  'alimentos-padres': { checked, items: [actaOf('Actas que prueban el parentesco o el matrimonio', 'Certificates proving the relationship or marriage', 'Urkunden zum Nachweis der Verwandtschaft oder Ehe')], note: COURT },
  'bienes-menor': { checked, items: [
    childBirth,
    notary('Notario: acto de depósito de la sentencia que ordena la venta', 'Notary: filing the judgment that orders the sale', 'Notar: Akt über die Hinterlegung des Urteils, das den Verkauf anordnet', 20000, { when: b('si el tribunal encarga la venta a un notario', 'if the court entrusts the sale to a notary', 'wenn das Gericht den Verkauf einem Notar überträgt') }),
    notary('Notario: acto que llama al protutor a la venta', 'Notary: deed calling the deputy guardian to the sale', 'Notar: Akt zur Ladung des Gegenvormunds zum Verkauf', 5000, { when: b('si el tribunal encarga la venta a un notario', 'if the court entrusts the sale to a notary', 'wenn das Gericht den Verkauf einem Notar überträgt') }),
    notary('Notario: acta de que no hubo licitadores', 'Notary: record that there were no bidders', 'Notar: Protokoll, dass es keine Bieter gab', 10000, { when: b('si nadie puja por encima del precio fijado', 'if no one bids above the set price', 'wenn niemand über den festgesetzten Preis bietet') }),
  ], note: join(b('El acto de venta paga además la escala del artículo 66 de la Ley 140-15 según el precio, y la venta de un inmueble paga los impuestos y cargos del traspaso.', 'The sale deed also pays the scale in article 66 of Law 140-15 by price, and selling real estate pays the transfer taxes and charges.', 'Für die Verkaufsurkunde gilt zusätzlich die Staffel in Artikel 66 der Ley 140-15 nach Preis, und der Verkauf von Immobilien löst die Übertragungssteuern und -abgaben aus.'), COURT) },
  'menores-redes': none('Las solicitudes de retiro a las plataformas y la denuncia ante el Ministerio Público no tienen costo.',
    'Takedown requests to the platforms and the complaint to the Public Prosecutor have no cost.', 'Löschanträge an die Plattformen und die Anzeige beim Ministerio Público sind kostenlos.'),

  // Filiation, adoption and guardianship
  paternidad: { checked, items: [
    jce('Reconocimiento voluntario en la Oficialía', 'Voluntary acknowledgment at the registry office', 'Freiwillige Anerkennung im Standesamt', 0, { when: b('si el padre reconoce de forma voluntaria', 'if the father acknowledges voluntarily', 'wenn der Vater freiwillig anerkennt') }),
    jce('Inscripción de la sentencia de reconocimiento judicial', 'Recording the court judgment of paternity', 'Eintragung des Urteils über die gerichtliche Vaterschaftsfeststellung', 2500, { when: ADULT }),
    jce('Inscripción de la sentencia de impugnación de paternidad', 'Recording the judgment contesting paternity', 'Eintragung des Urteils über die Anfechtung der Vaterschaft', 5000, { when: ADULT }),
    childBirth,
  ], note: join(b('La prueba de ADN la cobra el laboratorio, según su tarifa.', 'The DNA test is charged by the laboratory, at its rate.', 'Den DNA-Test berechnet das Labor nach seinem Tarif.'), COURT) },
  'paternidad-post-mortem': { checked, items: [
    jce('Inscripción de la sentencia de reconocimiento judicial', 'Recording the court judgment of paternity', 'Eintragung des Urteils über die gerichtliche Vaterschaftsfeststellung', 2500, { when: ADULT }),
    death, birth,
  ], note: join(b('La prueba de ADN la cobra el laboratorio, según su tarifa. Si luego se reclama la herencia, sus impuestos y costos están en el servicio de sucesión.', 'The DNA test is charged by the laboratory, at its rate. If the inheritance is then claimed, its taxes and costs are in the estate service.', 'Den DNA-Test berechnet das Labor nach seinem Tarif. Wird danach das Erbe beansprucht, stehen dessen Steuern und Kosten in der Leistung zum Nachlass.'), COURT) },
  adopcion: { checked, items: [
    jce('Inscripción de la sentencia de adopción de un menor', 'Recording the adoption judgment for a minor', 'Eintragung des Adoptionsurteils für einen Minderjährigen', 0),
    jce('Inscripción de la sentencia de adopción de un adulto', 'Recording the adoption judgment for an adult', 'Eintragung des Adoptionsurteils für einen Volljährigen', 5000, { when: b('si el adoptado es mayor de edad', 'if the person adopted is an adult', 'wenn die adoptierte Person volljährig ist') }),
    childBirth,
  ], note: b('La evaluación de CONANI y el proceso en el tribunal tienen costos de terceros (por ejemplo, alguacil) que dependen del caso; se los indicamos antes de pagarlos.', 'The CONANI assessment and the court process have third-party costs (such as the bailiff) that depend on the case; we tell you before you pay them.', 'Die Begutachtung durch CONANI und das Gerichtsverfahren haben Kosten Dritter (etwa den Gerichtsvollzieher), die vom Fall abhängen; wir nennen sie Ihnen, bevor Sie zahlen.') },
  'adopcion-hijo-conyuge': { checked, items: [
    jce('Inscripción de la sentencia de adopción de un menor', 'Recording the adoption judgment for a minor', 'Eintragung des Adoptionsurteils für einen Minderjährigen', 0),
    jce('Inscripción de la sentencia de adopción de un adulto', 'Recording the adoption judgment for an adult', 'Eintragung des Adoptionsurteils für einen Volljährigen', 5000, { when: b('si el hijo ya es mayor de edad', 'if the child is already an adult', 'wenn das Kind bereits volljährig ist') }),
    childBirth, marriage,
  ], note: COURT },
  'adopcion-internacional': { checked, items: [
    jce('Inscripción de la sentencia de adopción de un menor', 'Recording the adoption judgment for a minor', 'Eintragung des Adoptionsurteils für einen Minderjährigen', 0, { when: b('si la adopción se hace en el país', 'if the adoption is done in the country', 'wenn die Adoption im Land erfolgt') }),
    jce('Homologación de la sentencia extranjera de adopción', 'Recognition of the foreign adoption judgment', 'Anerkennung des ausländischen Adoptionsurteils', 6000, { when: b('si la adopción se hizo en el exterior', 'if the adoption was done abroad', 'wenn die Adoption im Ausland erfolgt ist') }),
    childBirth,
  ], note: join(b('Los documentos extranjeros se apostillan y traducen en su país, con costos de allá.', 'Foreign documents are apostilled and translated in their country, at its cost.', 'Ausländische Dokumente werden in ihrem Land apostilliert und übersetzt, zu dessen Kosten.'), COURT) },
  tutela: { checked, items: [birth], note: COURT },
  'adultos-mayores': { checked, items: [signatures(b('por cada poder que se firme', 'for each power of attorney signed', 'für jede unterschriebene Vollmacht')), birth],
    note: join(b('Si hay que pedir la interdicción o una tutela, los costos del tribunal dependen del caso.', 'If an incapacity order or guardianship must be requested, the court costs depend on the case.', 'Muss eine Entmündigung oder Vormundschaft beantragt werden, hängen die Gerichtskosten vom Fall ab.'), SCALE) },
  ausencia: { checked, items: [birth], note: join(b('La ley pide publicar la demanda; el periódico cobra según su tarifa.', 'The law requires the claim to be published; the newspaper charges its rate.', 'Das Gesetz verlangt die Veröffentlichung des Antrags; die Zeitung berechnet ihren Tarif.'), COURT) },

  // Civil registry and identity
  'cambio-nombre': { checked, items: [jce('Cambio de nombre en la JCE', 'Name change at the JCE', 'Namensänderung bei der JCE', 5000), birth],
    note: b('La JCE ofrece un trámite VIP por RD$2,000 adicionales.', 'The JCE offers a VIP service for RD$2,000 more.', 'Die JCE bietet einen VIP-Service für RD$2,000 mehr an.') },
  'identidad-genero': { checked, items: [jce('Cambio de nombre en la JCE', 'Name change at the JCE', 'Namensänderung bei der JCE', 5000, { when: b('si se pide el cambio de nombre', 'if the name change is requested', 'wenn die Namensänderung beantragt wird') }), birth],
    note: b('La JCE ofrece un trámite VIP por RD$2,000 adicionales.', 'The JCE offers a VIP service for RD$2,000 more.', 'Die JCE bietet einen VIP-Service für RD$2,000 mehr an.') },
  apellidos: { checked, items: [
    jce('Autorización para llevar el apellido de otra persona', 'Authorization to carry another person’s surname', 'Genehmigung, den Nachnamen einer anderen Person zu tragen', 5000, { when: b('si quien lo llevará es mayor de edad (para menores es gratis)', 'if the person who will carry it is an adult (free for minors)', 'wenn die Person, die ihn tragen wird, volljährig ist (für Minderjährige kostenlos)') }),
    notaryAct(b('si el apellido se autoriza ante notario', 'if the surname is authorized before a notary', 'wenn der Nachname vor einem Notar genehmigt wird')),
    jce('Inscripción de la sentencia de rectificación del acta', 'Recording the judgment correcting the certificate', 'Eintragung des Urteils über die Berichtigung der Urkunde', 3000, { when: ADULT }),
    birth,
  ], note: COURT },
  'defuncion-tardia': { checked, items: [
    jce('Declaración de defunción fuera de plazo', 'Late registration of death', 'Verspätete Eintragung eines Todesfalls', 1200),
    notaryAct(b('si se necesita un acto de notoriedad con testigos', 'if an affidavit of notoriety with witnesses is needed', 'wenn eine Offenkundigkeitsurkunde (acto de notoriedad) mit Zeugen nötig ist')),
    death,
  ], note: b('La declaración fuera de plazo se ratifica con una sentencia del tribunal, y el acto de notoriedad se legaliza en la Procuraduría; esos costos dependen del caso.', 'A late registration is ratified by a court judgment, and the affidavit of notoriety is legalised at the Attorney General’s Office; those costs depend on the case.', 'Eine verspätete Eintragung wird durch ein Gerichtsurteil bestätigt, und die Offenkundigkeitsurkunde wird bei der Procuraduría General legalisiert; diese Kosten hängen vom Fall ab.') },
  'nulidad-acta': { checked, items: [
    jce('Inscripción de la sentencia de nulidad del acta', 'Recording the judgment annulling the certificate', 'Eintragung des Urteils über die Nichtigkeit der Urkunde', 3500, { when: ADULT }),
    jce('Reconstrucción de actas', 'Reconstruction of certificates', 'Wiederherstellung von Urkunden', 0, { when: b('si el acta se perdió o se destruyó', 'if the certificate was lost or destroyed', 'wenn die Urkunde verloren oder zerstört wurde') }),
    acta,
  ], note: COURT },
  'cedula-problemas': { checked, items: [
    { what: b('Renovación de la cédula', 'ID card renewal', 'Erneuerung des Personalausweises (cédula)'), by: 'JCE', kind: 'state', dop: 0, src: SRC.res },
    { what: b('Tercera cédula (duplicado)', 'Third ID card (duplicate)', 'Dritter Personalausweis (Duplikat)'), by: 'JCE', kind: 'state', dop: 1000, when: b('si ya pidió dos', 'if you have already had two', 'wenn Sie schon zwei hatten'), src: SRC.res },
    { what: b('Cuarta cédula en adelante', 'Fourth ID card onwards', 'Vierter Personalausweis und weitere'), by: 'JCE', kind: 'state', dop: 1200, when: b('desde el cuarto plástico', 'from the fourth card', 'ab dem vierten Ausweis'), src: SRC.res },
    { ...acta, when: b('si la JCE pide el acta de nacimiento', 'if the JCE asks for the birth certificate', 'wenn die JCE die Geburtsurkunde verlangt') },
  ], note: b('Si el problema está en el acta y se corrige con una sentencia, hay además costos del tribunal que dependen del caso.', 'If the problem is in the birth certificate and it is corrected by a court judgment, there are also court costs that depend on the case.', 'Liegt das Problem in der Geburtsurkunde und wird sie durch Gerichtsurteil berichtigt, kommen Gerichtskosten hinzu, die vom Fall abhängen.') },
  'suplantacion-identidad': { checked, items: [
    { what: b('Tercera cédula (duplicado)', 'Third ID card (duplicate)', 'Dritter Personalausweis (Duplikat)'), by: 'JCE', kind: 'state', dop: 1000, when: b('si necesita una cédula nueva y ya pidió dos', 'if you need a new ID card and have already had two', 'wenn Sie einen neuen Ausweis brauchen und schon zwei hatten'), src: SRC.res },
    { ...acta, when: b('si hay que revisar o corregir sus actas', 'if your certificates must be checked or corrected', 'wenn Ihre Urkunden geprüft oder berichtigt werden müssen') },
  ], note: b('La denuncia ante el Ministerio Público no tiene costo.', 'The complaint to the Public Prosecutor has no cost.', 'Die Anzeige beim Ministerio Público ist kostenlos.') },
  notoriedad: { checked, items: [notaryAct()],
    note: b('Si el acto se usará ante la JCE o fuera del país, se legaliza en la Procuraduría, con su propia tasa, que le confirmamos antes de pagar.', 'If the deed will be used at the JCE or abroad, it is legalised at the Attorney General’s Office, with its own fee, which we confirm before you pay.', 'Soll die Urkunde bei der JCE oder im Ausland verwendet werden, wird sie bei der Procuraduría General legalisiert, mit eigener Gebühr, die wir bestätigen, bevor Sie zahlen.') },
  // Added 2026-12-23, read on ministeriodeeducacion.gob.do (free services)
  'convalidacion-estudios': { checked, items: [
    minerd('Convalidación u homologación de estudios hechos en el exterior', 'Recognition of studies completed abroad', 'Anerkennung im Ausland abgeschlossener Schulzeiten', 'padres-y-alumnos/convalidacion-y-homologacion-de-estudios-realizados-en-el-extranjero', b('si son estudios de primaria o secundaria', 'for primary or secondary studies', 'bei Grund- oder Sekundarschulzeiten')),
    minerd('Reválida del diploma de equivalencia (GED)', 'Recognition of the high-school equivalency diploma (GED)', 'Anerkennung des High-School-Äquivalenzdiploms (GED)', 'padres-y-alumnos/revalidacion-de-titulos-y-diplomas-obtenidos-mediante-leyes-especiales-equivalentes-a-la-educacion-secundaria-de-la-high-school-ged', b('si el título es un GED', 'if the diploma is a GED', 'wenn der Abschluss ein GED ist')),
  ], note: b('Los documentos escolares se apostillan y traducen en el país donde se emitieron, con costos de allá. Los estudios universitarios los convalida el Ministerio de Educación Superior (MESCyT); si cobra una tasa, se la confirmamos antes de pagar.', 'School documents are apostilled and translated in the country that issued them, at its cost. University studies are recognised by the Ministry of Higher Education (MESCyT); if it charges a fee, we confirm it before you pay.', 'Schuldokumente werden im Ausstellungsland apostilliert und übersetzt, zu dessen Kosten. Hochschulstudien erkennt das Hochschulministerium (MESCyT) an; fällt dafür eine Gebühr an, bestätigen wir sie, bevor Sie zahlen.') },
};
