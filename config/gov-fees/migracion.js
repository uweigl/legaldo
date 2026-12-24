// Immigration: what the State and third parties charge on top of the firm's fee (see README.md here).
// Only amounts confirmed on an official page are here (verified 2026-12): the JCE and the Ministerio de Interior
// y Policía. The Dirección General de Migración's pages and Resolución DGM-006-2023 could not be opened
// (migracion.gob.do blocks automated access), so residencies, permits and other DGM fees are left out until
// they are checked there; those services keep the general note. Services added 2026-12 that depend on the
// DGM show only the JCE fees and say in their note that the Migración fees are paid apart.
// Left out (their main fees are the DGM's or a consulate's and could not be confirmed): recurso-migratorio, visa-negocios, deportacion, certificacion-migratoria,
// cambio-categoria-migratoria, permiso-reentrada, trabajadores-temporeros,
// visa-turista-invitacion, venezolanos-normalizacion, renuncia-recuperacion-nacionalidad, detencion-migratoria.
// Every source linked here was opened again on 2026-12-23 and its amounts match.
const b = (es, en, de) => (de ? { es, en, de } : { es, en });

const SRC = {
  cedula: { t: 'JCE, Cédulas para extranjeros residentes (tasas)', u: 'https://jce.gob.do/cedulas-extranjeros' },
  jce: { t: 'JCE, Servicios y requisitos del Registro Civil', u: 'https://jce.gob.do/Servicios-y-Requisitos-Registro-Civil' },
  mip: { t: 'Ministerio de Interior y Policía, Naturalización ordinaria', u: 'https://mip.gob.do/servicios/naturalizacion-ordinaria/' },
  res: { t: 'JCE, Resolución 9-2025 sobre las tasas de sus servicios, modificada por la 14-2025', u: 'https://jce.gob.do/portaltransparencia/Repositorio/Actas-y-resoluciones-del-Pleno?EntryId=31945&Command=Core_Download' },
};

const acta = { what: b('Acta del estado civil', 'Civil registry certificate', 'Personenstandsurkunde'), by: 'JCE', kind: 'state', dop: 600, per: b('por acta', 'per certificate', 'pro Urkunde'), src: SRC.jce };

const join = (...xs) => ({ es: xs.map((x) => x.es).join(' '), en: xs.map((x) => x.en).join(' '), de: xs.map((x) => x.de || x.en).join(' ') });
const none = (es, en, de) => ({ checked: '2026-12', none: true, why: b(es, en, de) });

// Checked on mt.gob.do, 2026-12-23
const MT = (slug, t) => ({ t: 'Ministerio de Trabajo: ' + t, u: 'https://mt.gob.do/servicios/' + slug + '/' });
const workCert = { what: b('Certificación del Ministerio de Trabajo para la visa de trabajo', 'Ministry of Labour certificate for the work visa', 'Bescheinigung des Arbeitsministeriums für das Arbeitsvisum'), by: 'Ministerio de Trabajo', kind: 'state', dop: 0, when: b('si se pide una visa de trabajo', 'if a work visa is requested', 'wenn ein Arbeitsvisum beantragt wird'), src: MT('certificaciones-para-los-fines-de-obtener-el-visado-para-trabajar-en-la-republica-dominicana', 'certificaciones para obtener el visado de trabajo (gratuito)') };
const workContract = { what: b('Registro del contrato de trabajo del extranjero', 'Registering the foreigner’s employment contract', 'Registrierung des Arbeitsvertrags der ausländischen Person'), by: 'Ministerio de Trabajo', kind: 'state', dop: 0, when: b('al registrar el contrato', 'when the contract is registered', 'bei der Registrierung des Vertrags'), src: MT('registro-de-contrato-de-trabajo-de-extranjero', 'registro de contrato de trabajo de extranjero (gratuito)') };
const DGM = b('Las tasas de la Dirección General de Migración (y del consulado, si hay visa) se pagan aparte; se las confirmamos antes de pagar.',
  'The Dirección General de Migración fees (and the consulate’s, if there is a visa) are paid separately; we confirm them before you pay.', 'Die Gebühren der Dirección General de Migración (und des Konsulats, wenn es ein Visum gibt) werden gesondert bezahlt; wir bestätigen sie, bevor Sie zahlen.');
const firstCedula = (dop, when) => ({ what: b('Primera cédula de extranjero', 'First foreign resident ID card', 'Erster Ausländerausweis (cédula de extranjero)'), by: 'JCE', kind: 'state', dop, when, src: SRC.cedula });
const tempCedula = firstCedula(5000, b('al recibir la residencia; dura un año', 'once residency is granted; it lasts one year', 'sobald der Aufenthalt erteilt ist; gültig für ein Jahr'));
const tempRenewal = { what: b('Renovación de la cédula de extranjero', 'Foreign resident ID card renewal', 'Erneuerung des Ausländerausweises'), by: 'JCE', kind: 'state', dop: 5000, when: b('cada vez que renueva la residencia temporal', 'each time the temporary residency is renewed', 'bei jeder Verlängerung des befristeten Aufenthalts'), src: SRC.cedula };
const ABROAD = b('La apostilla de MIREX y las traducciones se pagan aparte; le confirmamos su tarifa antes de pagar.', 'The MIREX apostille and translations are paid separately; we confirm their fee before you pay.', 'Die Apostille des MIREX und Übersetzungen werden gesondert bezahlt; ihre Gebühr bestätigen wir, bevor Sie zahlen.');

module.exports = {
  nacionalidad: {
    checked: '2026-12',
    items: [
      { what: b('Naturalización: revisión, solicitud, examen y juramentación', 'Naturalization: review, application, exam and oath', 'Einbürgerung: Prüfung, Antrag, Prüfung der Kenntnisse und Eid'), by: 'Ministerio de Interior y Policía', kind: 'state', dop: 29200, per: b('por persona', 'per person', 'pro Person'), src: SRC.mip },
      { what: b('Cédula de dominicano, al dejar la de extranjero', 'Dominican ID card, replacing the foreign resident one', 'Dominikanischer Personalausweis anstelle des Ausländerausweises'), by: 'JCE', kind: 'state', dop: 5000, when: b('después de juramentarse, si tenía cédula de extranjero', 'after the oath, if you had a foreign resident ID card', 'nach dem Eid, wenn Sie einen Ausländerausweis hatten'), src: SRC.res },
      { what: b('Transcripción del acta de nacimiento por naturalización', 'Transcription of the birth certificate after naturalization', 'Übertragung der Geburtsurkunde nach der Einbürgerung'), by: 'JCE', kind: 'state', dop: 6000, when: b('cuando se inscribe su nacimiento en el Registro Civil dominicano', 'when your birth is entered in the Dominican civil registry', 'wenn Ihre Geburt im dominikanischen Personenstandsregister eingetragen wird'), src: SRC.res },
    ],
    note: b('Es la misma tasa para la naturalización ordinaria, por matrimonio y privilegiada, y se paga una sola vez, al iniciar. El pasaporte dominicano tiene su propia tasa.',
      'The fee is the same for ordinary, marriage-based and privileged naturalization, and it is paid once, at the start. The Dominican passport has its own fee.', 'Die Gebühr ist für die ordentliche, die eheliche und die privilegierte Einbürgerung gleich und wird einmal zu Beginn gezahlt. Der dominikanische Reisepass hat eine eigene Gebühr.'),
  },

  'nacionalidad-descendencia': {
    checked: '2026-12',
    items: [
      { what: b('Transcripción del acta de nacimiento extranjera', 'Transcription of the foreign birth certificate', 'Übertragung der ausländischen Geburtsurkunde'), by: 'JCE', kind: 'state', dop: 4000, per: b('por persona', 'per person', 'pro Person'), src: SRC.jce },
      acta,
    ],
    note: b('La JCE ofrece además un trámite VIP por RD$2,000 adicionales. El acta extranjera se apostilla y traduce en el país donde se emitió, con costos de ese país. El pasaporte dominicano tiene su propia tasa.',
      'The JCE also offers a VIP service for RD$2,000 more. The foreign certificate is apostilled and translated in the country that issued it, at that country’s cost. The Dominican passport has its own fee.', 'Die JCE bietet außerdem einen VIP-Service für RD$2,000 mehr an. Die ausländische Urkunde wird im Ausstellungsland apostilliert und übersetzt, zu dessen Kosten. Der dominikanische Reisepass hat eine eigene Gebühr.'),
  },

  'matrimonio-extranjero': {
    checked: '2026-12',
    items: [
      { what: b('Celebración del matrimonio con extranjero', 'Marriage ceremony with a foreigner', 'Trauung mit einem Ausländer'), by: 'JCE', kind: 'state', dop: [8000, 25000], when: b('si se casan aquí', 'if you marry here', 'wenn Sie hier heiraten'), src: SRC.jce },
      { what: b('Transcripción del matrimonio celebrado en el exterior', 'Transcription of a marriage held abroad', 'Übertragung einer im Ausland geschlossenen Ehe'), by: 'JCE', kind: 'state', dop: 4000, when: b('si ya se casaron fuera del país', 'if you already married outside the country', 'wenn Sie bereits im Ausland geheiratet haben'), src: SRC.jce },
      acta,
    ],
    note: b('La tasa depende del lugar y de si el extranjero es residente legal: RD$8,000 en la oficialía con un extranjero residente, hasta RD$25,000 entre dos extranjeros no residentes. Los documentos extranjeros se apostillan y traducen en su país. Si ya se casaron en el exterior, no se paga la celebración, sino la transcripción.',
      'The fee depends on the place and on whether the foreigner is a legal resident: RD$8,000 at the registry office with a resident foreigner, up to RD$25,000 between two non-resident foreigners. Foreign documents are apostilled and translated in their country. If you already married abroad, you pay the transcription instead of the ceremony.', 'Die Gebühr hängt vom Ort ab und davon, ob der Ausländer rechtmäßig ansässig ist: RD$8,000 im Standesamt mit einem ansässigen Ausländer, bis zu RD$25,000 zwischen zwei nicht ansässigen Ausländern. Ausländische Dokumente werden in ihrem Land apostilliert und übersetzt. Haben Sie bereits im Ausland geheiratet, zahlen Sie statt der Trauung die Übertragung.'),
  },

  'cedula-extranjero': {
    checked: '2026-12',
    items: [
      { what: b('Primera cédula de extranjero', 'First foreign resident ID card', 'Erster Ausländerausweis (cédula de extranjero)'), by: 'JCE', kind: 'state', dop: [5000, 10000], when: b('la primera vez (RD$10,000 si es residente por inversión)', 'the first time (RD$10,000 for investor residents)', 'beim ersten Mal (RD$10,000 für Investoren mit Aufenthaltsrecht)'), src: SRC.cedula },
      { what: b('Renovación de la cédula', 'ID card renewal', 'Erneuerung des Ausweises'), by: 'JCE', kind: 'state', dop: [4000, 15000], when: b('al renovar, según los años de vigencia y si es residente por inversión', 'on renewal, depending on years of validity and on whether you are an investor resident', 'bei der Erneuerung, je nach Gültigkeitsdauer und danach, ob Sie als Investor ansässig sind'), src: SRC.cedula },
      { what: b('Duplicado o cambio de datos', 'Duplicate or change of details', 'Duplikat oder Änderung von Angaben'), by: 'JCE', kind: 'state', dop: 4000, when: b('si la perdió o corrige datos', 'if you lost it or correct details', 'wenn Sie ihn verloren haben oder Angaben berichtigen'), src: SRC.cedula },
      { what: b('Recargo por cédula vencida', 'Expired ID card surcharge', 'Zuschlag für abgelaufenen Ausweis'), by: 'JCE', kind: 'state', dop: 1500, per: b('por mes, hasta 6 meses', 'per month, up to 6 months', 'pro Monat, bis zu 6 Monate'), when: b('si ya venció', 'if it has already expired', 'wenn er bereits abgelaufen ist'), src: SRC.cedula },
    ],
  },

  'doble-nacionalidad': none('Es orientación legal: no hay pagos al Estado ni a terceros.',
    'This is legal guidance: there are no payments to the State or third parties.', 'Es ist eine rechtliche Orientierung: Es fallen keine Zahlungen an den Staat oder an Dritte an.'),
  'cumplimiento-migratorio-empresa': none('Revisamos el estatus de su personal: no hay tasas del Estado ni costos de terceros.',
    'We review your staff’s status: there are no state fees or third-party costs.', 'Wir prüfen den Status Ihrer Beschäftigten: Es fallen keine staatlichen Gebühren und keine Kosten Dritter an.'),
  'trabajo-remoto-extranjeros': none('Es orientación sobre su estatus; si luego pide una residencia, sus tasas se pagan en ese trámite.',
    'This is guidance on your status; if you then apply for a residency, its fees are paid in that process.', 'Es ist eine Orientierung zu Ihrem Status; beantragen Sie danach einen Aufenthalt, werden dessen Gebühren in jenem Verfahren bezahlt.'),

  'residencia-inversion': { checked: '2026-12', items: [firstCedula([5000, 10000], b('al recibir la residencia (RD$10,000 si es residente por inversión)', 'once residency is granted (RD$10,000 for investor residents)', 'sobald der Aufenthalt erteilt ist (RD$10,000 für Investoren mit Aufenthaltsrecht)'))],
    note: DGM },
  'residencia-renovacion': { checked: '2026-12', items: [
    { what: b('Renovación de la cédula de extranjero', 'Foreign resident ID card renewal', 'Erneuerung des Ausländerausweises'), by: 'JCE', kind: 'state', dop: [4000, 15000], per: b('según los años de vigencia y si es residente por inversión', 'by years of validity and whether you are an investor resident', 'je nach Gültigkeitsdauer und danach, ob Sie als Investor ansässig sind'), src: SRC.cedula },
    { what: b('Recargo por cédula vencida', 'Expired ID card surcharge', 'Zuschlag für abgelaufenen Ausweis'), by: 'JCE', kind: 'state', dop: 1500, per: b('por mes, hasta 6 meses', 'per month, up to 6 months', 'pro Monat, bis zu 6 Monate'), when: b('si ya venció', 'if it has already expired', 'wenn er bereits abgelaufen ist'), src: SRC.cedula },
  ], note: DGM },
  reunificacion: { checked: '2026-12', items: [firstCedula(5000, b('por cada familiar que recibe la residencia permanente', 'for each family member granted permanent residency', 'für jedes Familienmitglied, dem ein dauerhafter Aufenthalt erteilt wird')), { ...acta, when: b('para probar el parentesco con actas dominicanas', 'to prove the relationship with Dominican certificates', 'zum Nachweis der Verwandtschaft mit dominikanischen Urkunden') }],
    note: join(DGM, b('Las actas extranjeras se apostillan y traducen en su país, con costos de allá.', 'Foreign certificates are apostilled and translated in their country, at its cost.', 'Ausländische Urkunden werden in ihrem Land apostilliert und übersetzt, zu dessen Kosten.')) },
  ascendencia: { checked: '2026-12', items: [acta,
    { what: b('Certificación de genealogía', 'Genealogy certificate', 'Abstammungsbescheinigung'), by: 'JCE', kind: 'state', dop: 2000, when: b('si se necesita certificar la línea familiar', 'if the family line must be certified', 'wenn die Abstammungslinie bescheinigt werden muss'), src: SRC.res }],
    note: ABROAD },
  'acta-cedula-suspendida': { checked: '2026-12', items: [acta,
    { what: b('Inscripción de la sentencia de nulidad o rectificación del acta', 'Recording a judgment annulling or correcting the certificate', 'Eintragung eines Urteils über Nichtigkeit oder Berichtigung der Urkunde'), by: 'JCE', kind: 'state', dop: [3000, 3500], when: b('si el caso termina en sentencia y la persona es mayor de edad (para menores es gratis)', 'if the case ends in a judgment and the person is an adult (free for minors)', 'wenn der Fall mit einem Urteil endet und die Person volljährig ist (für Minderjährige kostenlos)'), src: SRC.res }],
    note: b('Si hay que ir al tribunal, los costos del proceso dependen del caso y se los indicamos antes de pagarlos.', 'If the case goes to court, the costs of the process depend on the case and we tell you before you pay them.', 'Kommt der Fall vor Gericht, hängen die Verfahrenskosten vom Fall ab, und wir nennen sie Ihnen, bevor Sie zahlen.') },
  'nacimiento-hijo-extranjeros': { checked: '2026-12', items: [
    { what: b('Declaración del nacimiento', 'Birth registration', 'Eintragung der Geburt'), by: 'JCE', kind: 'state', dop: 0, src: SRC.res }, acta],
    note: join(ABROAD, b('Si el niño necesita un estatus migratorio propio, las tasas de Migración se pagan aparte.', 'If the child needs their own immigration status, the Migración fees are paid separately.', 'Braucht das Kind einen eigenen Aufenthaltsstatus, werden die Gebühren von Migración gesondert bezahlt.')) },
  'deportados-reinsercion': { checked: '2026-12', items: [
    { what: b('Renovación de la cédula', 'ID card renewal', 'Erneuerung des Personalausweises (cédula)'), by: 'JCE', kind: 'state', dop: 0, src: SRC.res },
    { what: b('Tercera cédula (duplicado)', 'Third ID card (duplicate)', 'Dritter Personalausweis (Duplikat)'), by: 'JCE', kind: 'state', dop: 1000, when: b('si ya pidió dos', 'if you have already had two', 'wenn Sie schon zwei hatten'), src: SRC.res },
    { ...acta, when: b('si necesita su acta de nacimiento', 'if you need your birth certificate', 'wenn Sie Ihre Geburtsurkunde brauchen') }],
    note: b('El certificado de no antecedentes penales lo expide la Procuraduría con su propia tasa, que le confirmamos antes de pagar.', 'The police clearance certificate is issued by the Attorney General’s Office with its own fee, which we confirm before you pay.', 'Das Führungszeugnis stellt die Procuraduría General mit eigener Gebühr aus, die wir bestätigen, bevor Sie zahlen.') },
  'visas-otros-paises': { checked: '2026-12', items: [{ ...acta, when: b('por cada acta que pida el consulado', 'for each certificate the consulate asks for', 'für jede Urkunde, die das Konsulat verlangt') }],
    note: join(b('La tasa de la visa la fija y la cobra el consulado del país de destino.', 'The visa fee is set and charged by the destination country’s consulate.', 'Die Visumgebühr legt das Konsulat des Ziellandes fest und erhebt sie.'), ABROAD) },
  // Added 2026-12-23: the parts with an official amount; the note names the Migración and consulate fees.
  'residencia-temporal': { checked: '2026-12', items: [tempCedula, tempRenewal], note: DGM },
  'residencia-religiosos-voluntarios': { checked: '2026-12', items: [tempCedula, tempRenewal], note: DGM },
  'permiso-trabajo': { checked: '2026-12', items: [workCert, workContract, { ...tempCedula, when: b('si el empleado recibe una residencia temporal', 'if the employee is granted temporary residency', 'wenn die beschäftigte Person einen befristeten Aufenthalt erhält') }], note: DGM },
  'personal-extranjero-8020': { checked: '2026-12', items: [workCert, workContract], note: join(b('La asesoría sobre la proporción no tiene tasas del Estado.', 'Advice on the ratio carries no state fees.', 'Die Beratung zum Verhältnis ist frei von staatlichen Gebühren.'), DGM) },
};
