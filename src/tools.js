// Free self-serve tools: data and calculations. All output is general guidance
// that the lawyer must review; nothing here is stored.
const b = (es, en, de) => (de ? { es, en, de } : { es, en });

// ---------- catalog ----------
const catalog = [
  { id: 'tipo-de-empresa', group: 'empezar', name: b('¿Qué tipo de empresa me conviene?', 'Which company type fits me?', 'Welche Gesellschaftsform passt zu mir?'), text: b('Cinco preguntas para elegir entre SRL, EIRL, SAS y otras.', 'Five questions to choose between SRL, EIRL, SAS and others.', 'Fünf Fragen, um zwischen SRL, EIRL, SAS und anderen Formen zu wählen.') },
  { id: 'requisitos-constitucion', group: 'empezar', name: b('Requisitos para constituir su empresa', 'What you need to form your company', 'Was Sie für die Gründung Ihres Unternehmens brauchen'), text: b('Documentos, pasos e instituciones según el tipo de empresa.', 'Documents, steps and agencies by company type.', 'Unterlagen, Schritte und Behörden je nach Gesellschaftsform.') },
  { id: 'nombre-empresa', group: 'empezar', name: b('Generador y verificador de nombres', 'Business name generator and checker', 'Firmennamen finden und prüfen'), text: b('Ideas de nombre y revisión de las reglas básicas antes de solicitarlo.', 'Name ideas and a check of the basic rules before you apply.', 'Namensideen und eine Prüfung der Grundregeln, bevor Sie den Namen beantragen.') },
  { id: 'clase-marca', group: 'empezar', name: b('Buscador de clase de marca', 'Trademark class finder', 'Markenklassen-Finder'), text: b('Encuentre en cuál de las 45 clases debe registrar su marca.', 'Find which of the 45 classes your trademark belongs in.', 'Finden Sie heraus, in welche der 45 Klassen Ihre Marke gehört.') },
  { id: 'salud-empresa', group: 'operar', name: b('Chequeo legal de su empresa', 'Business legal health check', 'Rechtscheck für Ihr Unternehmen'), text: b('Doce preguntas para detectar pendientes de cumplimiento.', 'Twelve questions to spot compliance gaps.', 'Zwölf Fragen, um offene Pflichten zu erkennen.') },
  { id: 'plan-patrimonial', group: 'familia', name: b('Chequeo de planificación patrimonial', 'Estate plan check', 'Check zur Nachlassplanung'), text: b('¿Su familia está protegida? Revise lo esencial.', 'Is your family protected? Review the essentials.', 'Ist Ihre Familie abgesichert? Prüfen Sie das Wesentliche.') },
  { id: 'prestaciones-laborales', checked: '2026-12-15', group: 'empleo', name: b('Calculadora de prestaciones laborales', 'Severance calculator', 'Rechner für Abfindungsansprüche'), text: b('Estime preaviso, cesantía, vacaciones y salario de Navidad.', 'Estimate notice, severance, vacation and Christmas salary.', 'Schätzen Sie Kündigungsfrist, Abfindung, Urlaub und Weihnachtsgeld.') },
  { id: 'estatutos-socios', group: 'operar', name: b('Chequeo de estatutos y acuerdo de socios', 'Bylaws and partner agreement check', 'Check von Satzung und Gesellschaftervereinbarung'), text: b('¿Sus reglas internas cubren lo que suele causar conflictos?', 'Do your internal rules cover what usually causes disputes?', 'Regeln Ihre internen Vorgaben das, was häufig zu Streit führt?') },
  { id: 'formalidades-societarias', group: 'operar', name: b('Chequeo de formalidades societarias', 'Corporate formalities check', 'Check der gesellschaftsrechtlichen Formalitäten'), text: b('Lo que mantiene separada su empresa de su patrimonio personal.', 'What keeps your company separate from your personal assets.', 'Was Ihr Unternehmen von Ihrem Privatvermögen getrennt hält.') },
  { id: 'registro-empleador', group: 'empleo', name: b('Lista para contratar empleados', 'Employer registration checklist', 'Checkliste für Arbeitgeber'), text: b('Registros y obligaciones antes y después de su primera contratación.', 'Registrations and duties before and after your first hire.', 'Anmeldungen und Pflichten vor und nach der ersten Einstellung.') },
  { id: 'salud-contable', group: 'operar', name: b('Chequeo de orden contable y fiscal', 'Bookkeeping health check', 'Check von Buchhaltung und Steuern'), text: b('Ocho preguntas sobre sus registros, comprobantes y declaraciones.', 'Eight questions on your records, receipts and returns.', 'Acht Fragen zu Ihren Unterlagen, Belegen und Steuererklärungen.') },
  { id: 'salario-de-navidad', checked: '2026-12-15', group: 'empleo', name: b('Calculadora de salario de Navidad (doble sueldo)', 'Christmas salary calculator (double pay)', 'Rechner für das Weihnachtsgeld (doppeltes Gehalt)'), text: b('Cuánto le toca de regalía este año y hasta cuándo deben pagársela.', 'How much Christmas pay you are owed this year and the deadline to pay it.', 'Wie viel Weihnachtsgeld Ihnen dieses Jahr zusteht und bis wann es gezahlt werden muss.') },
  { id: 'costos-compra-inmueble', checked: '2026-12-15', group: 'vivienda', name: b('Costos de comprar una casa o apartamento', 'Costs of buying a house or apartment', 'Kosten beim Kauf eines Hauses oder einer Wohnung'), text: b('Impuesto de transferencia y demás gastos antes de firmar.', 'Transfer tax and other costs before you sign.', 'Grunderwerbsteuer und weitere Kosten, bevor Sie unterschreiben.') },
  { id: 'desde-el-exterior', checked: '2026-12-15', group: 'vivienda', name: b('¿Puedo hacerlo desde el exterior?', 'Can I do it from abroad?', 'Geht das vom Ausland aus?'), text: b('Qué trámites hacemos por usted con un poder y cómo validar ese poder donde vive.', 'Which procedures we handle for you with a power of attorney, and how to validate it where you live.', 'Welche Angelegenheiten wir mit einer Vollmacht für Sie erledigen und wie Sie die Vollmacht in Ihrem Wohnland gültig machen.') },
  { id: 'revisar-alquiler', group: 'vivienda', name: b('¿Mi contrato de alquiler está completo?', 'Is my lease complete?', 'Ist mein Mietvertrag vollständig?'), text: b('Diez preguntas antes de firmar o renovar, para inquilinos y propietarios.', 'Ten questions before you sign or renew, for tenants and landlords.', 'Zehn Fragen vor der Unterschrift oder Verlängerung, für Mieter und Vermieter.') },
  { id: 'revisar-contrato-trabajo', group: 'empleo', name: b('¿Mi contrato de trabajo está completo?', 'Is my employment contract complete?', 'Ist mein Arbeitsvertrag vollständig?'), text: b('Ocho preguntas para el trabajador o el empleador antes de firmar.', 'Eight questions for the worker or employer before signing.', 'Acht Fragen für Arbeitnehmer oder Arbeitgeber vor der Unterschrift.') },
  { id: 'cartas', group: 'empleo', name: b('Cartas gratis: renuncia, cobro de alquiler y regalía', 'Free letters: resignation, rent demand and Christmas pay', 'Kostenlose Briefe: Kündigung, Mietmahnung und Weihnachtsgeld'), text: b('Llene unos datos y reciba la carta lista para imprimir y entregar.', 'Fill in a few details and get the letter ready to print and hand over.', 'Geben Sie ein paar Angaben ein und erhalten Sie den Brief fertig zum Ausdrucken und Übergeben.') },
  { id: 'vacaciones-preaviso', checked: '2026-12-15', group: 'empleo', name: b('Calculadora de vacaciones y preaviso', 'Vacation and notice calculator', 'Rechner für Urlaub und Kündigungsfrist'), text: b('Cuántos días de vacaciones le tocan y cuánto preaviso debe dar o recibir.', 'How many vacation days you get and how much notice you must give or receive.', 'Wie viele Urlaubstage Ihnen zustehen und welche Kündigungsfrist Sie einhalten müssen oder erhalten.') },
  { id: 'plazos-para-reclamar', checked: '2026-12-15', group: 'tramites', name: b('¿Hasta cuándo puedo reclamar?', 'How long do I have to claim?', 'Bis wann kann ich Ansprüche geltend machen?'), text: b('El plazo legal para reclamar un despido, unas horas extra o un daño, y la fecha límite.', 'The legal deadline to claim for a dismissal, overtime or damage, and the last day.', 'Die gesetzliche Frist für Ansprüche wegen Kündigung, Überstunden oder eines Schadens, und der letzte Tag.') },
  { id: 'pension-alimentaria', checked: '2026-12-15', group: 'familia', name: b('Pensión alimentaria: cómo pedirla o cobrarla', 'Child support: how to ask for it or collect it', 'Kindesunterhalt: beantragen oder eintreiben'), text: b('Qué cubre, cómo se fija el monto y qué hacer si no le pagan.', 'What it covers, how the amount is set and what to do if it is not paid.', 'Was er abdeckt, wie die Höhe festgelegt wird und was Sie tun können, wenn nicht gezahlt wird.') },
  { id: 'quien-hereda', checked: '2026-12-15', group: 'familia', name: b('¿Quién hereda?', 'Who inherits?', 'Wer erbt?'), text: b('Quiénes son los herederos según la ley, qué parte puede dejar un testamento y el impuesto.', 'Who the heirs are by law, what share a will can leave and the tax.', 'Wer nach dem Gesetz erbt, über welchen Anteil ein Testament verfügen kann und die Steuer.') },
  { id: 'requisitos-tramites', checked: '2026-12-15', group: 'tramites', name: b('Requisitos de pasaporte, cédula, actas y apostilla', 'Requirements for passport, ID card, certificates and apostille', 'Voraussetzungen für Reisepass, Cédula, Urkunden und Apostille'), text: b('Qué llevar, cuánto cuesta y dónde se hace, con el enlace oficial.', 'What to bring, what it costs and where to go, with the official link.', 'Was Sie mitbringen müssen, was es kostet und wohin Sie gehen, mit dem offiziellen Link.') },
  { id: 'horas-extra', checked: '2026-12-15', group: 'empleo', name: b('Calculadora de horas extra', 'Overtime calculator', 'Überstundenrechner'), text: b('Cuánto se paga cada hora extra: con 35 % más hasta 68 horas a la semana y el doble después.', 'What each overtime hour pays: 35% more up to 68 hours a week, double after that.', 'Was jede Überstunde bringt: 35 % mehr bis 68 Stunden pro Woche, danach das Doppelte.') },
  { id: 'bonificacion', checked: '2026-12-15', group: 'empleo', name: b('Calculadora de bonificación (participación en los beneficios)', 'Profit-sharing bonus calculator', 'Rechner für die Gewinnbeteiligung (bonificación)'), text: b('El máximo que le puede tocar de bonificación: 45 o 60 días de salario, y cuándo se paga.', 'The most your profit-sharing bonus can be: 45 or 60 days of salary, and when it is paid.', 'Die höchstmögliche Gewinnbeteiligung: 45 oder 60 Tagesgehälter, und wann sie gezahlt wird.') },
  { id: 'calendario-cumplimiento', group: 'operar', name: b('Calendario de obligaciones', 'Compliance calendar', 'Fristenkalender'), text: b('Fechas recurrentes ante DGII, TSS, Ministerio de Trabajo y Cámara de Comercio.', 'Recurring dates with DGII, TSS, the Ministry of Labour and the Chamber of Commerce.', 'Wiederkehrende Termine bei DGII, TSS, Arbeitsministerium und Handelskammer.') },
];

// How the tools index groups the catalog (presentation only).
const GROUPS = [
  { id: 'empezar', title: b('Para empezar un negocio', 'Starting a business', 'Ein Unternehmen gründen') },
  { id: 'operar', title: b('Para un negocio en marcha', 'Running a business', 'Ein laufendes Unternehmen') },
  { id: 'empleo', title: b('Empleo: trabajadores y empleadores', 'Employment: workers and employers', 'Arbeit: Arbeitnehmer und Arbeitgeber') },
  { id: 'familia', title: b('Familia y patrimonio', 'Family and estate', 'Familie und Vermögen') },
  { id: 'tramites', title: b('Trámites y plazos', 'Procedures and deadlines', 'Behördengänge und Fristen') },
  { id: 'vivienda', title: b('Propiedades y trámites desde el exterior', 'Property and procedures from abroad', 'Immobilien und Angelegenheiten vom Ausland aus') },
];

// ---------- formation requirements ----------
const COMMON_STEPS = [
  b('Registrar el nombre comercial en ONAPI.', 'Register the trade name at ONAPI.', 'Den Handelsnamen bei ONAPI eintragen lassen.'),
  b('Redactar y firmar los documentos constitutivos.', 'Draft and sign the incorporation documents.', 'Die Gründungsdokumente aufsetzen und unterschreiben.'),
  b('Si la empresa se constituye en 2026, pagar el impuesto por constitución (1 % del capital social) en la DGII; desde 2027 ya no se paga (Ley 30-26, art. 58).', 'If the company is formed in 2026, pay the incorporation tax (1% of share capital) at the DGII; from 2027 it is no longer paid (Law 30-26, art. 58).', 'Bei Gründung im Jahr 2026 die Gründungssteuer (1 % des Stammkapitals) bei der DGII zahlen; ab 2027 entfällt sie (Gesetz 30-26, Art. 58).'),
  b('Matricular la sociedad en el Registro Mercantil de la Cámara de Comercio.', 'Register the company at the Chamber of Commerce’s Mercantile Registry.', 'Die Gesellschaft im Registro Mercantil (Handelsregister) der Handelskammer eintragen lassen.'),
  b('Obtener el RNC en la DGII y declarar el beneficiario final.', 'Obtain the RNC tax number at the DGII and declare the beneficial owner.', 'Die Steuernummer RNC bei der DGII beantragen und den wirtschaftlich Berechtigten melden.'),
  b('Si tendrá empleados, inscribirse en la TSS y en el Ministerio de Trabajo.', 'If you will have employees, register with the TSS and the Ministry of Labour.', 'Wenn Sie Mitarbeitende haben werden: Anmeldung bei der TSS und beim Arbeitsministerium.'),
];
// `capital`: the minimum the law asks for (Ley 479-08, art. 369-6; the SRL has had none since Ley 68-19 of 2019 changed art. 91; an EIRL has none, arts. 450-455).
const formation = {
  srl: { service: 'srl', name: b('Sociedad de Responsabilidad Limitada (S. R. L.)', 'Limited liability company (S.R.L.)', 'Gesellschaft mit beschränkter Haftung (S.R.L.)'), who: b('De 2 a 50 socios. La más usada para negocios pequeños y medianos.', '2 to 50 partners. The most common for small and mid-size businesses.', '2 bis 50 Gesellschafter. Die häufigste Form für kleine und mittlere Unternehmen.'),
    capital: b('Capital: el que decidan los socios, en cuotas de al menos RD$100, pagado completo al formarla. Ya no hay un mínimo (Ley 479-08, arts. 91 y 92, y Ley 68-19 de 2019).', 'Capital: what the partners decide, in shares of at least RD$100, paid in full when it is formed. There is no longer a minimum (Law 479-08, arts. 91 and 92, and Law 68-19 of 2019).', 'Kapital: so viel, wie die Gesellschafter festlegen, in Anteilen von mindestens RD$100, bei der Gründung voll eingezahlt. Ein Mindestkapital gibt es nicht mehr (Gesetz 479-08, Art. 91 und 92, und Gesetz 68-19 von 2019).'),
    docs: [b('Copia de cédula o pasaporte de cada socio y del gerente.', 'ID or passport copy of each partner and the manager.', 'Kopie von Ausweis oder Reisepass jedes Gesellschafters und des Geschäftsführers.'), b('Tres opciones de nombre.', 'Three name options.', 'Drei Namensvorschläge.'), b('Domicilio social y actividad del negocio.', 'Registered address and business activity.', 'Geschäftssitz und Tätigkeit des Unternehmens.'), b('Capital social y reparto de las cuotas.', 'Share capital and how quotas are split.', 'Stammkapital und Aufteilung der Geschäftsanteile.')], steps: COMMON_STEPS },
  eirl: { service: 'eirl', name: b('Empresa Individual de Responsabilidad Limitada (E. I. R. L.)', 'Single-owner limited liability company (E.I.R.L.)', 'Einzelunternehmen mit beschränkter Haftung (E.I.R.L.)'), who: b('Un solo dueño, persona física, que quiere separar su patrimonio.', 'A single individual owner who wants to separate personal assets.', 'Ein einzelner Inhaber, eine natürliche Person, der sein Privatvermögen trennen möchte.'),
    docs: [b('Copia de cédula o pasaporte del propietario y del gerente.', 'ID or passport copy of the owner and the manager.', 'Kopie von Ausweis oder Reisepass des Inhabers und des Geschäftsführers.'), b('Tres opciones de nombre.', 'Three name options.', 'Drei Namensvorschläge.'), b('Domicilio, actividad y capital.', 'Address, activity and capital.', 'Anschrift, Tätigkeit und Kapital.')],
    // No company formation tax for an EIRL (config/gov-fees/formar.js).
    steps: [COMMON_STEPS[0], b('Otorgar el acto constitutivo ante notario o legalizar su firma ante él (Ley 479-08, art. 452).', 'Sign the incorporation deed before a notary, or have the signature notarized (Law 479-08, art. 452).', 'Die Gründungsurkunde vor einem Notar errichten oder die Unterschrift notariell beglaubigen lassen (Gesetz 479-08, Art. 452).'), ...COMMON_STEPS.slice(3)] },
  sas: { service: 'sas', name: b('Sociedad Anónima Simplificada (S. A. S.)', 'Simplified corporation (S.A.S.)', 'Vereinfachte Aktiengesellschaft (S.A.S.)'), who: b('Dos o más accionistas; flexible para recibir inversionistas.', 'Two or more shareholders; flexible for taking on investors.', 'Zwei oder mehr Aktionäre; flexibel bei der Aufnahme von Investoren.'),
    capital: b('Capital mínimo: RD$3,000,000 autorizados, con al menos el 10 % suscrito y pagado, es decir, RD$300,000 (Ley 479-08, art. 369-6).', 'Minimum capital: RD$3,000,000 authorized, with at least 10% subscribed and paid, that is, RD$300,000 (Law 479-08, art. 369-6).', 'Mindestkapital: RD$3,000,000 genehmigt, davon mindestens 10 % gezeichnet und eingezahlt, also RD$300,000 (Gesetz 479-08, Art. 369-6).'),
    docs: [b('Copia de cédula o pasaporte de accionistas y administradores.', 'ID or passport copy of shareholders and directors.', 'Kopie von Ausweis oder Reisepass der Aktionäre und der Verwaltung.'), b('Tres opciones de nombre.', 'Three name options.', 'Drei Namensvorschläge.'), b('Capital autorizado y suscrito, y reparto de acciones.', 'Authorized and subscribed capital, and share split.', 'Genehmigtes und gezeichnetes Kapital sowie die Aufteilung der Aktien.'), b('Reglas de administración que desea (presidente o consejo).', 'Management rules you want (president or board).', 'Gewünschte Leitungsregeln (Präsident oder Verwaltungsrat).')], steps: COMMON_STEPS },
  'persona-fisica': { service: 'persona-fisica', name: b('Negocio como persona física', 'Sole proprietorship', 'Einzelunternehmer (natürliche Person)'), who: b('Para empezar solo y simple; usted responde con sus bienes personales.', 'To start alone and simply; you are personally liable.', 'Für einen einfachen Start allein; Sie haften mit Ihrem Privatvermögen.'),
    docs: [b('Cédula.', 'National ID.', 'Cédula (Personalausweis).'), b('Dirección y actividad del negocio.', 'Business address and activity.', 'Anschrift und Tätigkeit des Geschäfts.')],
    steps: [b('Registrar el nombre comercial en ONAPI (recomendado).', 'Register the trade name at ONAPI (recommended).', 'Den Handelsnamen bei ONAPI eintragen lassen (empfohlen).'), b('Inscribirse en el RNC de la DGII como contribuyente.', 'Register with the DGII as a taxpayer.', 'Sich bei der DGII als Steuerpflichtiger anmelden.'), b('Solicitar comprobantes fiscales (NCF).', 'Request tax receipt numbers (NCF).', 'Steuerbelegnummern (NCF) beantragen.'), COMMON_STEPS[5]] },
  asfl: { service: 'asfl', name: b('Asociación sin fines de lucro (fundación u ONG)', 'Nonprofit association (foundation or NGO)', 'Gemeinnütziger Verein (Stiftung oder NGO)'), who: b('Al menos cinco fundadores con un fin social, no de lucro.', 'At least five founders with a social, non-profit purpose.', 'Mindestens fünf Gründer mit einem sozialen, nicht gewinnorientierten Zweck.'),
    docs: [b('Copia de cédula o pasaporte de los fundadores y directivos.', 'ID or passport copy of founders and officers.', 'Kopie von Ausweis oder Reisepass der Gründer und des Vorstands.'), b('Lista de miembros con nacionalidad, profesión, estado civil, número de cédula o pasaporte y dirección.', 'List of members with nationality, occupation, marital status, ID or passport number and address.', 'Mitgliederliste mit Staatsangehörigkeit, Beruf, Familienstand, Ausweis- oder Passnummer und Anschrift.'), b('Nombre, domicilio, misión y zona donde trabajará.', 'Name, address, mission and the area where it will work.', 'Name, Anschrift, Zweck und Tätigkeitsgebiet.'), b('Lista de la primera junta directiva.', 'List of the first board.', 'Liste des ersten Vorstands.')],
    // Ley 122-05, arts. 3 and 5, as amended by Ley 80-25, arts. 60-61 (Ministerio de Justicia instead of the Procuraduría).
    // Read 2026-12-23 in the Chamber's acta 52-2025: https://camaradediputados.gob.do/download/1813/2025-primera-legislatura-ordinaria/28275/acta-52-del-martes-22-de-julio-de-2025.pdf
    steps: [b('Registrar el nombre en ONAPI y pedir su certificación.', 'Register the name at ONAPI and ask for its certificate.', 'Den Namen bei ONAPI eintragen lassen und die Bescheinigung anfordern.'), b('Celebrar la asamblea constitutiva y aprobar los estatutos.', 'Hold the founding assembly and approve the bylaws.', 'Die Gründungsversammlung abhalten und die Satzung beschließen.'), b('Solicitar la incorporación al Ministerio de Justicia, que asumió esta función de la Procuraduría (Ley 122-05, art. 3, modificada por la Ley 80-25). Confirme antes en qué oficina se deposita.', 'Apply for incorporation to the Ministry of Justice, which took this over from the Attorney General’s Office (Law 122-05, art. 3, as amended by Law 80-25). Confirm first at which office to file.', 'Die Eintragung beim Justizministerium beantragen, das diese Aufgabe von der Generalstaatsanwaltschaft (Procuraduría) übernommen hat (Gesetz 122-05, Art. 3, geändert durch Gesetz 80-25). Klären Sie vorher, bei welcher Stelle Sie einreichen.'), b('Esperar la decisión: el Ministerio tiene 60 días (art. 5).', 'Wait for the decision: the Ministry has 60 days (art. 5).', 'Die Entscheidung abwarten: Das Ministerium hat 60 Tage Zeit (Art. 5).'), b('En el mes siguiente, depositar los documentos en el tribunal y publicar un extracto en un periódico nacional. Sin esto la asociación aún no es persona jurídica (art. 5).', 'Within one month, file the documents at the court and publish an extract in a national newspaper. Until then the association has no legal personality (art. 5).', 'Innerhalb eines Monats die Unterlagen beim Gericht hinterlegen und einen Auszug in einer landesweiten Zeitung veröffentlichen. Vorher ist der Verein keine juristische Person (Art. 5).'), b('Obtener el RNC en la DGII.', 'Obtain the RNC tax number at the DGII.', 'Die Steuernummer RNC bei der DGII beantragen.')] },
};

// ---------- business names ----------
const DESIGNATORS = { __proto__: null, srl: 'S. R. L.', eirl: 'E. I. R. L.', sas: 'S. A. S.', sa: 'S. A.' };
const RESTRICTED = [
  [/\b(banco|bank|financiera|financiero|ahorros|prestamos)\b/, b('Palabras como «banco» o «financiera» requieren autorización de la autoridad monetaria.', 'Words such as "bank" or "financial" require authorization from the monetary authority.', 'Wörter wie „Bank“ oder „Finanz“ brauchen eine Genehmigung der Währungsbehörde.')],
  [/\b(seguros?|aseguradora|reaseguros?)\b/, b('«Seguros» requiere autorización de la Superintendencia de Seguros.', '"Insurance" requires authorization from the insurance regulator.', '„Versicherung“ braucht eine Genehmigung der Versicherungsaufsicht.')],
  [/\b(afp|pensiones|ars|fiduciaria|puesto de bolsa|valores)\b/, b('Esta actividad está regulada y su nombre requiere autorización del regulador.', 'This activity is regulated and the name requires the regulator’s authorization.', 'Diese Tätigkeit ist reguliert; der Name braucht eine Genehmigung der Aufsichtsbehörde.')],
  [/\b(cooperativa)\b/, b('«Cooperativa» está reservado a entidades incorporadas ante el IDECOOP.', '"Cooperative" is reserved for entities incorporated with IDECOOP.', '„Genossenschaft“ ist Einrichtungen vorbehalten, die beim IDECOOP eingetragen sind.')],
  [/\b(universidad|colegio|instituto)\b/, b('Los nombres de centros educativos pueden requerir aprobación del ministerio correspondiente.', 'Names of educational institutions may require approval from the relevant ministry.', 'Namen von Bildungseinrichtungen können eine Genehmigung des zuständigen Ministeriums brauchen.')],
  [/\b(nacional|estatal|gobierno|republica|ministerio|municipal)\b/, b('Evite términos que sugieran que es una entidad del Estado.', 'Avoid terms suggesting it is a government entity.', 'Vermeiden Sie Begriffe, die nach einer staatlichen Stelle klingen.')],
];
const GENERIC = new Set(['servicios', 'comercial', 'inversiones', 'grupo', 'empresa', 'negocios', 'soluciones', 'dominicana', 'del', 'de', 'la', 'el', 'y', 'caribe', 'internacional', 'global']);
const plain = (s) => String(s || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '');

function checkName(raw, type) {
  const name = String(raw || '').trim().replace(/\s+/g, ' ').slice(0, 120);
  const p = plain(name).replace(/[.,]/g, '');
  const notes = [];
  const add = (level, text) => notes.push({ level, text });
  const core = p.replace(/\b(s ?r ?l|e ?i ?r ?l|s ?a ?s|s ?a)\b\s*$/, '').trim();
  if (core.length < 3) add('bad', b('El nombre es demasiado corto.', 'The name is too short.', 'Der Name ist zu kurz.'));
  if (/[^a-z0-9 &'-]/.test(core)) add('warn', b('Evite símbolos poco comunes; pueden ser rechazados o difíciles de escribir.', 'Avoid unusual symbols; they may be rejected or hard to type.', 'Vermeiden Sie ungewöhnliche Zeichen; sie können abgelehnt werden oder schwer zu tippen sein.'));
  const words = core.split(' ').filter(Boolean);
  if (words.length && words.every((w) => GENERIC.has(w))) add('bad', b('El nombre solo usa palabras genéricas. ONAPI exige un elemento distintivo.', 'The name uses only generic words. ONAPI requires a distinctive element.', 'Der Name besteht nur aus allgemeinen Wörtern. ONAPI verlangt ein unterscheidungskräftiges Element.'));
  for (const [re, text] of RESTRICTED) if (re.test(p)) notes.push({ level: 'warn', text });
  const d = DESIGNATORS[type];
  if (d && core === p) add('info', b(`Al constituir la sociedad, el nombre debe terminar con las siglas ${d}`, `When incorporated, the name must end with the abbreviation ${d}`, `Bei der Gründung muss der Name mit dem Kürzel ${d} enden`));
  if (!notes.some((n) => n.level === 'bad')) add('ok', b('Cumple las reglas básicas de forma. Falta verificar que no exista un nombre igual o parecido en ONAPI.', 'It meets the basic formal rules. It still must be checked against identical or similar names at ONAPI.', 'Der Name erfüllt die formalen Grundregeln. Noch zu prüfen ist, ob es bei ONAPI einen gleichen oder ähnlichen Namen gibt.'));
  return { name, full: d && core === p ? `${name}, ${d}` : name, notes };
}

const PATTERNS = [(k, s) => `${k} ${s}`, (k, s) => `${s} ${k}`, (k) => `Grupo ${k}`, (k) => `${k} Caribe`, (k, s) => `${k} & Co. ${s}`, (k) => `Casa ${k}`, (k, s) => `${k} ${s} Dominicana`, (k) => `${k} Quisqueya`, (k, s) => `Punto ${k} ${s}`, (k) => `${k} del Este`, (k) => `Alta ${k}`, (k, s) => `${k} Lab ${s}`];
const title = (s) => s.replace(/\S+/g, (w) => w[0].toUpperCase() + w.slice(1));
function suggestNames(keyword, sector) {
  const k = title(String(keyword || '').trim().replace(/\s+/g, ' ').slice(0, 30));
  const s = title(String(sector || '').trim().replace(/\s+/g, ' ').slice(0, 30));
  if (k.length < 2) return [];
  return [...new Set(PATTERNS.map((f) => f(k, s).replace(/\s+/g, ' ').trim()))];
}

// ---------- Nice classification ----------
const NICE = [
  [1, b('Productos químicos para la industria, la ciencia y la agricultura; abonos; adhesivos industriales', 'Chemicals for industry, science and agriculture; fertilizers; industrial adhesives', 'Chemische Erzeugnisse für Industrie, Wissenschaft und Landwirtschaft; Düngemittel; Industrieklebstoffe'), 'quimico fertilizante abono resina adhesivo chemical fertilizer'],
  [2, b('Pinturas, barnices, lacas; colorantes; tintas de imprenta', 'Paints, varnishes, lacquers; colorants; printing inks', 'Farben, Firnisse, Lacke; Färbemittel; Druckfarben'), 'pintura barniz tinta colorante paint ink'],
  [3, b('Cosméticos, perfumería, jabones, productos de limpieza y cuidado personal no medicinales', 'Cosmetics, perfumery, soaps, non-medicated cleaning and personal care products', 'Kosmetik, Parfümerie, Seifen, nicht medizinische Reinigungs- und Körperpflegemittel'), 'cosmetico perfume jabon champu maquillaje detergente crema cosmetics soap shampoo makeup shampoo seife schminke perfume skincare'],
  [4, b('Aceites y grasas industriales, lubricantes, combustibles, velas', 'Industrial oils and greases, lubricants, fuels, candles', 'Technische Öle und Fette, Schmiermittel, Brennstoffe, Kerzen'), 'lubricante combustible gasolina vela aceite industrial fuel candle'],
  [5, b('Productos farmacéuticos y veterinarios; suplementos; alimentos para bebés; desinfectantes', 'Pharmaceutical and veterinary products; supplements; baby food; disinfectants', 'Pharmazeutische und veterinärmedizinische Erzeugnisse; Nahrungsergänzungsmittel; Babykost; Desinfektionsmittel'), 'medicina farmacia medicamento suplemento vitamina desinfectante pharmaceutical medicine vitamin medikament apotheke pastilla drug'],
  [6, b('Metales comunes y sus aleaciones; materiales de construcción metálicos; ferretería metálica', 'Common metals and alloys; metal building materials; metal hardware', 'Unedle Metalle und ihre Legierungen; Baumaterialien aus Metall; Eisenwaren'), 'metal acero hierro aluminio tornillo ferreteria steel hardware'],
  [7, b('Máquinas y máquinas herramientas; motores (excepto para vehículos terrestres)', 'Machines and machine tools; motors (except for land vehicles)', 'Maschinen und Werkzeugmaschinen; Motoren (außer für Landfahrzeuge)'), 'maquina motor bomba generador machine engine pump'],
  [8, b('Herramientas e instrumentos de mano; cubiertos; maquinillas de afeitar', 'Hand tools and implements; cutlery; razors', 'Handwerkzeuge und -geräte; Besteck; Rasierapparate'), 'herramienta cuchillo cubiertos afeitar tool knife razor'],
  [9, b('Software, aplicaciones, computadoras, teléfonos, aparatos electrónicos y científicos', 'Software, apps, computers, phones, electronic and scientific apparatus', 'Software, Apps, Computer, Telefone, elektronische und wissenschaftliche Geräte'), 'software app aplicacion computadora telefono electronica videojuego descargable gafas computer phone electronics handy lentes software-app elektronik programm'],
  [10, b('Aparatos e instrumentos médicos, quirúrgicos y dentales', 'Medical, surgical and dental apparatus and instruments', 'Medizinische, chirurgische und zahnärztliche Geräte und Instrumente'), 'medico quirurgico dental ortopedico medical device'],
  [11, b('Aparatos de alumbrado, calefacción, refrigeración, cocción y sanitarios', 'Lighting, heating, cooling, cooking and sanitary apparatus', 'Beleuchtungs-, Heizungs-, Kühl-, Koch- und Sanitärgeräte'), 'lampara aire acondicionado nevera estufa abanico sanitario lamp air conditioner fridge stove'],
  [12, b('Vehículos; aparatos de locomoción terrestre, aérea o acuática', 'Vehicles; apparatus for locomotion by land, air or water', 'Fahrzeuge; Apparate zur Beförderung auf dem Land-, Luft- oder Wasserweg'), 'vehiculo carro motocicleta bicicleta bote repuesto vehicle car motorcycle bicycle boat auto fahrrad motor pasola'],
  [13, b('Armas de fuego, municiones, fuegos artificiales', 'Firearms, ammunition, fireworks', 'Schusswaffen, Munition, Feuerwerkskörper'), 'arma municion fuegos artificiales firearm fireworks'],
  [14, b('Joyería, bisutería, piedras preciosas, relojes', 'Jewelry, precious stones, watches', 'Schmuck, Edelsteine, Uhren'), 'joya joyeria reloj oro plata larimar ambar jewelry watch pulsera collar anillo ring necklace bracelet schmuck'],
  [15, b('Instrumentos musicales', 'Musical instruments', 'Musikinstrumente'), 'instrumento musical guitarra tambora guira piano instrument'],
  [16, b('Papel, cartón, impresos, libros, artículos de oficina y papelería', 'Paper, cardboard, printed matter, books, office supplies and stationery', 'Papier, Pappe, Druckerzeugnisse, Bücher, Büro- und Schreibwaren'), 'papel libro revista papeleria imprenta cuaderno paper book stationery agenda buch'],
  [17, b('Caucho, plásticos semielaborados, materiales aislantes, mangueras', 'Rubber, semi-processed plastics, insulating materials, hoses', 'Kautschuk, Kunststoffhalbfabrikate, Dämmstoffe, Schläuche'), 'caucho goma plastico aislante manguera rubber hose'],
  [18, b('Cuero, bolsos, carteras, maletas, paraguas', 'Leather, bags, wallets, luggage, umbrellas', 'Leder, Taschen, Geldbörsen, Koffer, Regenschirme'), 'cuero bolso cartera maleta mochila paraguas leather bag wallet luggage handbag tasche rucksack'],
  [19, b('Materiales de construcción no metálicos: cemento, bloques, madera, vidrio', 'Non-metal building materials: cement, blocks, wood, glass', 'Baumaterialien, nicht aus Metall: Zement, Blöcke, Holz, Glas'), 'cemento block bloque madera vidrio construccion ceramica cement wood tile'],
  [20, b('Muebles, espejos, marcos; colchones', 'Furniture, mirrors, frames; mattresses', 'Möbel, Spiegel, Rahmen; Matratzen'), 'mueble silla mesa colchon espejo furniture mattress moebel gomero'],
  [21, b('Utensilios de cocina y del hogar; cristalería, porcelana, cepillos', 'Kitchen and household utensils; glassware, porcelain, brushes', 'Küchen- und Haushaltsgeräte; Glaswaren, Porzellan, Bürsten'), 'utensilio cocina vaso plato cepillo envase kitchen glassware brush vajilla taza mug'],
  [22, b('Cuerdas, redes, lonas, toldos, sacos', 'Ropes, nets, tarpaulins, awnings, sacks', 'Seile, Netze, Planen, Markisen, Säcke'), 'cuerda soga red lona toldo saco rope net awning'],
  [23, b('Hilos para uso textil', 'Yarns and threads for textile use', 'Garne und Fäden für textile Zwecke'), 'hilo yarn thread'],
  [24, b('Tejidos, ropa de cama y de mesa, cortinas', 'Fabrics, bed and table linen, curtains', 'Stoffe, Bett- und Tischwäsche, Vorhänge'), 'tela tejido sabana toalla cortina fabric linen towel'],
  [25, b('Prendas de vestir, calzado, sombreros', 'Clothing, footwear, headwear', 'Bekleidung, Schuhwaren, Kopfbedeckungen'), 'ropa camisa pantalon vestido zapato calzado gorra tenis uniforme clothing shoes hat t-shirt tshirt franela poloche sportswear kleidung bekleidung schuhe hemd sneaker traje moda fashion'],
  [26, b('Encajes, cintas, botones, cremalleras, flores artificiales, pelucas', 'Lace, ribbons, buttons, zippers, artificial flowers, wigs', 'Spitzen, Bänder, Knöpfe, Reißverschlüsse, künstliche Blumen, Perücken'), 'boton cinta cremallera peluca extension lace button wig'],
  [27, b('Alfombras, esteras, revestimientos de suelos', 'Carpets, mats, floor coverings', 'Teppiche, Matten, Bodenbeläge'), 'alfombra estera piso vinil carpet mat'],
  [28, b('Juegos, juguetes, artículos de deporte y gimnasia', 'Games, toys, sporting and gymnastic articles', 'Spiele, Spielzeug, Sport- und Turnartikel'), 'juguete juego deporte pelota gimnasio domino toy game sport spielzeug muneca'],
  [29, b('Carne, pescado, embutidos, lácteos, huevos, frutas y verduras en conserva, aceites comestibles', 'Meat, fish, cold cuts, dairy, eggs, preserved fruit and vegetables, edible oils', 'Fleisch, Fisch, Wurstwaren, Milchprodukte, Eier, konserviertes Obst und Gemüse, Speiseöle'), 'carne pollo pescado queso leche yogurt salami embutido huevo aceite comestible meat cheese milk fleisch kase longaniza mantequilla snack fruto seco'],
  [30, b('Café, cacao, chocolate, arroz, harinas, pan, repostería, azúcar, salsas, especias', 'Coffee, cocoa, chocolate, rice, flour, bread, pastry, sugar, sauces, spices', 'Kaffee, Kakao, Schokolade, Reis, Mehl, Brot, Gebäck, Zucker, Soßen, Gewürze'), 'cafe cacao chocolate arroz pan pasteleria reposteria azucar salsa sazon helado pizza coffee bread sauce te tea galleta bizcocho cake cookie kuchen brot kaffee dulce empanada miel honey especia mayonesa mayonnaise tortilla casabe ice cream'],
  [31, b('Productos agrícolas frescos, frutas y vegetales frescos, plantas, alimento para animales', 'Fresh agricultural products, fresh fruit and vegetables, plants, animal feed', 'Frische landwirtschaftliche Erzeugnisse, frisches Obst und Gemüse, Pflanzen, Futtermittel'), 'fruta vegetal aguacate banano planta flor semilla alimento animal fruit plant seed feed gemuse obst perro gato pet food'],
  [32, b('Cervezas, aguas, refrescos, jugos y otras bebidas sin alcohol', 'Beers, waters, soft drinks, juices and other non-alcoholic drinks', 'Biere, Wasser, Erfrischungsgetränke, Säfte und andere alkoholfreie Getränke'), 'cerveza agua refresco jugo bebida energizante beer water juice soda bier wasser saft smoothie'],
  [33, b('Bebidas alcohólicas (excepto cervezas): ron, vino, licores', 'Alcoholic beverages (except beers): rum, wine, spirits', 'Alkoholische Getränke (außer Bier): Rum, Wein, Spirituosen'), 'ron vino licor whisky mamajuana rum wine liquor wein cocktail tequila whiskey'],
  [34, b('Tabaco, cigarros, cigarrillos, artículos para fumadores', 'Tobacco, cigars, cigarettes, smokers’ articles', 'Tabak, Zigarren, Zigaretten, Raucherartikel'), 'tabaco cigarro puro cigarrillo vape tobacco cigar zigarre hookah'],
  [35, b('Publicidad, gestión de negocios, tiendas y venta al detalle o en línea, administración comercial', 'Advertising, business management, shops and retail or online sales, business administration', 'Werbung, Geschäftsführung, Geschäfte und Einzel- oder Onlinehandel, Unternehmensverwaltung'), 'publicidad tienda venta comercio colmado supermercado marketing ecommerce importadora franquicia consultoria negocios retail store advertising laden geschaft werbung distribuidora contabilidad accounting boutique ecommerce influencer'],
  [36, b('Seguros, servicios financieros y bancarios, bienes raíces', 'Insurance, financial and banking services, real estate', 'Versicherungen, Finanz- und Bankdienstleistungen, Immobilien'), 'seguro banco financiera prestamo inmobiliaria bienes raices alquiler remesas pagos insurance bank real estate fintech versicherung immobilien broker realtor'],
  [37, b('Construcción, reparación, instalación, mantenimiento, talleres', 'Construction, repair, installation, maintenance, workshops', 'Bau, Reparatur, Installation, Wartung, Werkstätten'), 'construccion reparacion instalacion mantenimiento taller mecanica plomeria limpieza lavado construction repair handwerker electricista cleaning plumbing'],
  [38, b('Telecomunicaciones, transmisión de datos, radio y televisión', 'Telecommunications, data transmission, radio and television broadcasting', 'Telekommunikation, Datenübertragung, Radio und Fernsehen'), 'telecomunicacion internet telefono radio television streaming telecom broadcasting'],
  [39, b('Transporte, mensajería, almacenamiento, organización de viajes', 'Transport, courier, storage, travel arrangement', 'Transport, Kurierdienste, Lagerung, Reiseorganisation'), 'transporte mensajeria envio delivery almacen viaje turismo excursiones taxi logistica transport shipping travel tour paqueteria courier rent car reiseagentur mudanza guide'],
  [40, b('Tratamiento de materiales, imprenta, confección a la medida', 'Treatment of materials, printing, custom manufacturing', 'Materialbearbeitung, Druck, Anfertigung nach Maß'), 'imprenta serigrafia confeccion costura reciclaje tratamiento printing tailoring estampado'],
  [41, b('Educación, capacitación, entretenimiento, eventos, actividades deportivas y culturales', 'Education, training, entertainment, events, sporting and cultural activities', 'Bildung, Schulung, Unterhaltung, Veranstaltungen, sportliche und kulturelle Aktivitäten'), 'educacion escuela colegio curso capacitacion entretenimiento evento musica concierto gimnasio fotografia education training events schule kurs clase academia ingles baile dance gym yoga podcast photography fotografo school course musik'],
  [42, b('Servicios tecnológicos y científicos, desarrollo de software, diseño, ingeniería, arquitectura', 'Technology and scientific services, software development, design, engineering, architecture', 'Technische und wissenschaftliche Dienstleistungen, Softwareentwicklung, Design, Ingenieurwesen, Architektur'), 'software desarrollo saas plataforma tecnologia diseno grafico ingenieria arquitectura hosting technology design engineering webseite web pagina website programador webdesign ia aplicacion app'],
  [43, b('Restaurantes, cafeterías, bares, catering, hoteles y alojamiento', 'Restaurants, cafés, bars, catering, hotels and lodging', 'Restaurants, Cafés, Bars, Catering, Hotels und Unterkünfte'), 'restaurante cafeteria bar comida catering hotel hospedaje airbnb food truck restaurant hotel cafe pizzeria reposteria panaderia bakery coffee shop lodging villa food colmadon ferienwohnung gastehaus'],
  [44, b('Servicios médicos, veterinarios, de belleza, salones, spas, agricultura', 'Medical, veterinary and beauty services, salons, spas, agriculture', 'Medizinische, tierärztliche und kosmetische Dienstleistungen, Salons, Spas, Landwirtschaft'), 'clinica medico dentista salon belleza barberia spa veterinaria estetica clinic beauty barber dentist fisioterapia masaje massage arzt friseur unas nail salon psicologo'],
  [45, b('Servicios jurídicos, seguridad, servicios personales y sociales', 'Legal services, security, personal and social services', 'Juristische Dienstleistungen, Sicherheitsdienste, persönliche und soziale Dienstleistungen'), 'abogado legal seguridad vigilancia funeraria citas legal security notario anwalt lawyer guardian boda matrimonial'],
].map(([n, text, kw]) => ({ n, text, hay: plain(`${text.es} ${text.en} ${text.de || ''}`), kw: plain(kw) }));

// Words that say nothing about what is sold.
const CLASS_STOP = new Set('a al con de del el en la las los para por que un una uno unos unas vendo venta vender ofrezco hago mi mis su sus the and for with sell selling my of to und der die das den ein eine mit fur ich verkaufe meine mein von producto servicio product service produkte dienstleistung'.split(' '));
const classStem = (w) => (w.length > 5 ? w.replace(/(es|s|en|n|e)$/, '') : w.length > 3 ? w.replace(/s$/, '') : w);
const classWords = (t) => plain(t).split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !CLASS_STOP.has(w)).map(classStem);
// How well one typed word fits a list: the same word, then a word that starts alike, then a part of a compound
// (German "Sportbekleidung" holds "bekleidung"). Short words must match whole: "ron" is rum, not "electronica".
const classFit = (w, list) => (list.includes(w) ? 3 : w.length > 4 && list.some((x) => x.length > 4 && (x.startsWith(w) || w.startsWith(x) || w.endsWith(x))) ? 2 : w.length > 5 && list.some((x) => x.length > 4 && (x.includes(w) || w.includes(x))) ? 1 : 0);
function findClasses(query) {
  const words = [...new Set(classWords(query))];
  if (!words.length) return [];
  return NICE.map((c) => { const kw = classWords(c.kw), hay = classWords(c.hay); return { ...c, score: words.reduce((t, w) => t + Math.max(2 * classFit(w, kw), classFit(w, hay)), 0) }; })
    .filter((c) => c.score).sort((a, b2) => b2.score - a.score || a.n - b2.n).slice(0, 6);
}

// ---------- questionnaires: each "no" (or "ns") produces a recommendation ----------
const q = (id, text, fix, service, onlyIf) => ({ id, text, fix: fix || b('', ''), service, onlyIf });
const businessCheck = [
  q('registro', b('¿Su Registro Mercantil está vigente (se renueva cada dos años)?', 'Is your Mercantile Registry certificate current (renewed every two years)?', 'Ist Ihr Registro Mercantil (Handelsregister) gültig (es wird alle zwei Jahre erneuert)?'), b('Renueve el Registro Mercantil; sin él no puede abrir cuentas ni contratar con el Estado.', 'Renew the Mercantile Registry; without it you cannot open accounts or contract with the State.', 'Erneuern Sie das Registro Mercantil; ohne es können Sie keine Konten eröffnen und keine Verträge mit dem Staat schließen.'), 'cumplimiento'),
  q('asamblea', b('¿Celebró y registró la asamblea anual del último año?', 'Did you hold and file last year’s annual meeting?', 'Haben Sie die Jahresversammlung des letzten Jahres abgehalten und eingetragen?'), b('Celebre la asamblea ordinaria anual y regístrela.', 'Hold the annual ordinary meeting and file it.', 'Halten Sie die ordentliche Jahresversammlung ab und lassen Sie sie eintragen.'), 'actas'),
  q('libros', b('¿Lleva al día los libros de actas y de socios?', 'Are your minute book and partner register up to date?', 'Sind Protokollbuch und Gesellschafterregister auf dem neuesten Stand?'), b('Ponga al día los libros societarios.', 'Bring the corporate books up to date.', 'Bringen Sie die Gesellschaftsbücher auf den neuesten Stand.'), 'libros'),
  q('beneficiario', b('¿Declaró el beneficiario final en la DGII?', 'Have you declared the beneficial owner to the DGII?', 'Haben Sie den wirtschaftlich Berechtigten bei der DGII gemeldet?'), b('Presente la declaración de beneficiario final.', 'File the beneficial owner declaration.', 'Reichen Sie die Meldung des wirtschaftlich Berechtigten ein.'), 'beneficiario-final'),
  q('impuestos', b('¿Presenta sus declaraciones de impuestos a tiempo, aunque no tenga operaciones?', 'Do you file tax returns on time, even with no activity?', 'Reichen Sie Ihre Steuererklärungen pünktlich ein, auch ohne Geschäftstätigkeit?'), b('Regularice sus declaraciones para evitar multas y el bloqueo de comprobantes.', 'Regularize your filings to avoid fines and blocked tax receipts.', 'Bringen Sie Ihre Erklärungen in Ordnung, um Bußgelder und gesperrte Steuerbelege zu vermeiden.'), 'regularizacion'),
  q('ncf', b('¿Emite comprobantes fiscales (NCF) válidos?', 'Do you issue valid tax receipts (NCF)?', 'Stellen Sie gültige Steuerbelege (NCF) aus?'), b('Solicite la autorización de comprobantes fiscales.', 'Request authorization for tax receipts.', 'Beantragen Sie die Genehmigung für Steuerbelege.'), 'ncf'),
  q('marca', b('¿Registró su nombre comercial o marca en ONAPI y está vigente?', 'Is your trade name or trademark registered at ONAPI and current?', 'Ist Ihr Handelsname oder Ihre Marke bei ONAPI eingetragen und gültig?'), b('Registre o renueve su marca; el registro dura diez años.', 'Register or renew your trademark; registration lasts ten years.', 'Lassen Sie Ihre Marke eintragen oder verlängern; die Eintragung gilt zehn Jahre.'), 'marca'),
  q('empleados', b('¿Tiene empleados?', 'Do you have employees?', 'Haben Sie Mitarbeitende?'), null, null),
  q('tss', b('¿Sus empleados están inscritos en la TSS y registrados en el Ministerio de Trabajo?', 'Are your employees registered with the TSS and the Ministry of Labour?', 'Sind Ihre Mitarbeitenden bei der TSS und beim Arbeitsministerium angemeldet?'), b('Inscriba la empresa como empleador y registre a su personal.', 'Register the company as an employer and register your staff.', 'Melden Sie das Unternehmen als Arbeitgeber an und melden Sie Ihr Personal an.'), 'empleador', 'empleados'),
  q('contratos-laborales', b('¿Tiene contratos de trabajo escritos y reglamento interno?', 'Do you have written employment contracts and internal rules?', 'Haben Sie schriftliche Arbeitsverträge und eine Betriebsordnung?'), b('Formalice los contratos y políticas laborales.', 'Formalize employment contracts and policies.', 'Halten Sie Arbeitsverträge und Richtlinien schriftlich fest.'), 'laboral', 'empleados'),
  q('contratos', b('¿Trabaja con contratos escritos con clientes y suplidores?', 'Do you use written contracts with customers and suppliers?', 'Arbeiten Sie mit schriftlichen Verträgen mit Kunden und Lieferanten?'), b('Use contratos escritos; las plantillas pueden ayudarle a empezar.', 'Use written contracts; the templates can get you started.', 'Nutzen Sie schriftliche Verträge; die Vorlagen helfen Ihnen beim Einstieg.'), 'contrato'),
  q('socios', b('¿Tiene un acuerdo de socios que regule decisiones y salida?', 'Do you have a partners’ agreement covering decisions and exit?', 'Haben Sie eine Gesellschaftervereinbarung, die Entscheidungen und Ausstieg regelt?'), b('Firme un acuerdo de socios antes de que surja un desacuerdo.', 'Sign a partners’ agreement before a disagreement arises.', 'Unterschreiben Sie eine Gesellschaftervereinbarung, bevor es Streit gibt.'), 'acuerdo-socios'),
  q('datos', b('¿Su sitio web tiene términos y política de privacidad?', 'Does your website have terms and a privacy policy?', 'Hat Ihre Website Nutzungsbedingungen und eine Datenschutzerklärung?'), b('Publique términos y política de privacidad conforme a la Ley núm. 172-13.', 'Publish terms and a privacy policy under Law 172-13.', 'Veröffentlichen Sie Nutzungsbedingungen und eine Datenschutzerklärung nach Gesetz 172-13.'), 'terminos-web'),
];
const estateCheck = [
  q('testamento', b('¿Tiene un testamento vigente?', 'Do you have a current will?', 'Haben Sie ein gültiges Testament?'), b('Otorgue un testamento para decidir sobre la parte de sus bienes de la que la ley le permite disponer.', 'Make a will to decide on the portion of your assets the law lets you dispose of.', 'Errichten Sie ein Testament, um über den Teil Ihres Vermögens zu bestimmen, über den Sie nach dem Gesetz frei verfügen dürfen.'), 'testamento'),
  q('poder', b('¿Alguien de confianza tiene un poder para actuar por usted si no puede hacerlo?', 'Does someone you trust hold a power of attorney in case you cannot act?', 'Hat eine Vertrauensperson eine Vollmacht für den Fall, dass Sie selbst nicht handeln können?'), b('Otorgue un poder a una persona de confianza.', 'Grant a power of attorney to someone you trust.', 'Erteilen Sie einer Vertrauensperson eine Vollmacht.'), 'poder'),
  q('salud', b('¿Dejó por escrito sus decisiones médicas?', 'Have you put your medical wishes in writing?', 'Haben Sie Ihre medizinischen Wünsche schriftlich festgehalten?'), b('Deje instrucciones médicas por escrito.', 'Put medical instructions in writing.', 'Halten Sie Ihre medizinischen Anweisungen schriftlich fest.'), 'voluntad-anticipada'),
  q('titulos', b('¿Sus propiedades tienen título a su nombre y deslinde?', 'Are your properties titled in your name and surveyed (deslinde)?', 'Stehen Ihre Immobilien mit Titel auf Ihren Namen und sind sie vermessen (deslinde)?'), b('Regularice sus títulos; sin ellos la herencia se complica.', 'Regularize your titles; without them inheritance becomes harder.', 'Bringen Sie Ihre Titel in Ordnung; ohne sie wird das Erbe schwieriger.'), 'deslinde'),
  q('regimen', b('¿Sabe cuál es su régimen matrimonial y está conforme con él?', 'Do you know your marital property regime and agree with it?', 'Kennen Sie Ihren ehelichen Güterstand und sind Sie damit einverstanden?'), b('Revise su régimen matrimonial.', 'Review your marital property regime.', 'Überprüfen Sie Ihren ehelichen Güterstand.'), 'regimen-matrimonial'),
  q('herencias', b('¿Están cerradas las sucesiones de familiares fallecidos de los que hereda?', 'Have the estates of deceased relatives you inherit from been settled?', 'Sind die Nachlässe verstorbener Angehöriger, von denen Sie erben, abgewickelt?'), b('Tramite la determinación de herederos y el impuesto sucesoral pendientes.', 'Complete the pending heirship determination and inheritance tax.', 'Erledigen Sie die ausstehende Erbenfeststellung und die Erbschaftsteuer.'), 'sucesion'),
  q('exterior', b('¿Sus bienes en el extranjero y en el país están coordinados en un mismo plan?', 'Are your assets abroad and in the country coordinated in one plan?', 'Sind Ihr Vermögen im Ausland und im Land in einem gemeinsamen Plan abgestimmt?'), b('Coordine un plan patrimonial que cubra ambos países.', 'Coordinate an estate plan covering both countries.', 'Stimmen Sie eine Vermögensplanung ab, die beide Länder abdeckt.'), 'plan-patrimonial'),
];
// Contract checklists: they only ask what the contract says; the lawyer judges whether it is fair.
const leaseCheck = [
  q('partes', b('¿El contrato identifica a las dos partes con nombre completo y cédula o pasaporte?', 'Does the contract identify both parties by full name and ID or passport?', 'Nennt der Vertrag beide Parteien mit vollem Namen und Ausweis- oder Passnummer?'), b('Pida que se completen los datos de las partes; sin ellos es difícil reclamar después.', 'Ask for the parties’ details to be completed; without them it is hard to claim later.', 'Lassen Sie die Angaben der Parteien ergänzen; ohne sie ist es später schwer, Ansprüche geltend zu machen.'), 'alquiler'),
  q('inmueble', b('¿Describe el inmueble con su dirección y lo que incluye (muebles, parqueo, electrodomésticos)?', 'Does it describe the property with its address and what is included (furniture, parking, appliances)?', 'Beschreibt er die Immobilie mit Anschrift und dem, was dazugehört (Möbel, Parkplatz, Geräte)?'), b('Añada la descripción y un inventario firmado por los dos.', 'Add the description and an inventory signed by both.', 'Ergänzen Sie die Beschreibung und ein von beiden unterschriebenes Inventar.'), 'alquiler'),
  q('monto', b('¿Dice el monto del alquiler, la moneda, el día de pago y cómo se paga?', 'Does it state the rent, the currency, the payment day and how to pay?', 'Nennt er die Miete, die Währung, den Zahltag und die Zahlungsart?'), b('Precise monto, moneda, fecha y forma de pago por escrito.', 'Set out amount, currency, date and method of payment in writing.', 'Halten Sie Betrag, Währung, Datum und Zahlungsart schriftlich fest.'), 'alquiler'),
  q('deposito', b('¿Dice cuánto es el depósito y en qué condiciones se devuelve?', 'Does it say how much the deposit is and on what terms it is returned?', 'Nennt er die Höhe der Kaution und wann sie zurückgezahlt wird?'), b('Escriba el monto del depósito y cuándo y cómo se devuelve.', 'Write down the deposit amount and when and how it is returned.', 'Schreiben Sie die Höhe der Kaution auf und wann und wie sie zurückgezahlt wird.'), 'registro-alquiler'),
  q('duracion', b('¿Dice cuánto dura y qué pasa al terminar: renovación, aviso y entrega?', 'Does it say how long it lasts and what happens at the end: renewal, notice and handover?', 'Nennt er die Laufzeit und was am Ende geschieht: Verlängerung, Kündigung und Übergabe?'), b('Fije la duración, el aviso para no renovar y cómo se entrega el inmueble.', 'Set the term, the notice to end it and how the property is handed back.', 'Legen Sie die Laufzeit fest, die Kündigungsfrist und wie die Immobilie zurückgegeben wird.'), 'alquiler-gestion'),
  q('aumento', b('¿Dice si el alquiler puede subir, cuándo y cuánto?', 'Does it say whether the rent can go up, when and by how much?', 'Steht darin, ob die Miete steigen kann, wann und um wie viel?'), b('Acuerde por escrito cómo y cuándo se ajusta el alquiler.', 'Agree in writing how and when the rent is adjusted.', 'Vereinbaren Sie schriftlich, wie und wann die Miete angepasst wird.'), 'alquiler'),
  q('reparaciones', b('¿Está claro quién paga cada tipo de reparación y los servicios (luz, agua, mantenimiento)?', 'Is it clear who pays for each kind of repair and for utilities (power, water, maintenance)?', 'Ist klar, wer welche Reparaturen und die Nebenkosten (Strom, Wasser, Instandhaltung) zahlt?'), b('Reparta por escrito reparaciones y servicios.', 'Split repairs and utilities in writing.', 'Teilen Sie Reparaturen und Nebenkosten schriftlich auf.'), 'alquiler'),
  q('atraso', b('¿Las penalidades por atraso o por salir antes tienen un monto claro?', 'Do the penalties for late payment or leaving early have a clear amount?', 'Haben die Vertragsstrafen für Zahlungsverzug oder vorzeitigen Auszug einen klaren Betrag?'), b('Pida montos concretos; una penalidad abierta se presta a abusos.', 'Ask for concrete amounts; an open-ended penalty invites abuse.', 'Bestehen Sie auf konkreten Beträgen; eine offene Strafe lädt zum Missbrauch ein.'), 'alquiler'),
  q('fiador', b('¿Hay un fiador?', 'Is there a guarantor?', 'Gibt es einen Bürgen?')),
  q('fiador-claro', b('¿Está claro hasta dónde responde el fiador y por cuánto tiempo?', 'Is it clear how far the guarantor is liable and for how long?', 'Ist klar, wie weit der Bürge haftet und wie lange?'), b('Limite la fianza en monto y tiempo.', 'Limit the guarantee in amount and time.', 'Begrenzen Sie die Bürgschaft in Höhe und Dauer.'), 'fiador-alquiler', 'fiador'),
  q('registro', b('¿Se registró el contrato y se acordó dónde se guarda el depósito?', 'Was the contract registered and was it agreed where the deposit is kept?', 'Wurde der Vertrag registriert und vereinbart, wo die Kaution verwahrt wird?'), b('Regístrelo y deje por escrito dónde queda el depósito: la Ley 85-25 permite guardarlo en el Banco Agrícola o en el Banco de Reservas si las dos partes lo acuerdan.', 'Register it and put in writing where the deposit is kept: Law 85-25 allows it to be held at Banco Agrícola or Banco de Reservas if both sides agree.', 'Lassen Sie ihn registrieren und halten Sie schriftlich fest, wo die Kaution verwahrt wird: Das Gesetz 85-25 erlaubt die Hinterlegung bei der Banco Agrícola oder der Banco de Reservas, wenn beide Seiten es vereinbaren.'), 'registro-alquiler'),
];
const jobContractCheck = [
  q('escrito', b('¿Tiene el contrato por escrito y una copia firmada para usted?', 'Do you have the contract in writing and a signed copy of your own?', 'Haben Sie den Vertrag schriftlich und eine unterschriebene Kopie für sich?'), b('Pida una copia firmada; es su mejor prueba.', 'Ask for a signed copy; it is your best evidence.', 'Verlangen Sie eine unterschriebene Kopie; sie ist Ihr bester Beweis.'), 'laboral'),
  q('puesto', b('¿Dice el puesto, las tareas y el lugar de trabajo?', 'Does it state the job, the duties and the place of work?', 'Nennt er die Stelle, die Aufgaben und den Arbeitsort?'), b('Describa el puesto y el lugar; evita cambios unilaterales.', 'Describe the job and place; it prevents one-sided changes.', 'Beschreiben Sie Stelle und Arbeitsort; das verhindert einseitige Änderungen.'), 'laboral'),
  q('salario', b('¿Dice el salario, cada cuánto se paga y cómo?', 'Does it state the salary, how often it is paid and how?', 'Nennt er das Gehalt, wie oft und wie es gezahlt wird?'), b('Escriba salario, periodicidad y forma de pago.', 'Write down the salary, pay period and method.', 'Halten Sie Gehalt, Zahlungsrhythmus und Zahlungsart schriftlich fest.'), 'laboral'),
  q('jornada', b('¿Dice el horario y los días de trabajo?', 'Does it state the working hours and days?', 'Nennt er die Arbeitszeiten und Arbeitstage?'), b('Fije horario y días; lo que exceda se paga como horas extra.', 'Set the hours and days; anything beyond is paid as overtime.', 'Legen Sie Arbeitszeiten und Tage fest; was darüber hinausgeht, wird als Überstunde bezahlt.'), 'laboral'),
  q('duracion', b('¿Dice si es por tiempo indefinido, por tiempo fijo o para una obra concreta?', 'Does it say whether it is open-ended, fixed-term or for a specific job?', 'Steht darin, ob er unbefristet, befristet oder für ein bestimmtes Projekt gilt?'), b('Aclare el tipo de contrato; de él dependen sus derechos al terminar.', 'Clarify the type of contract; your rights at the end depend on it.', 'Klären Sie die Vertragsart; davon hängen Ihre Rechte bei Vertragsende ab.'), 'laboral'),
  q('tss', b('¿Le inscribieron en la Seguridad Social (TSS)?', 'Were you registered with Social Security (TSS)?', 'Wurden Sie bei der Sozialversicherung (TSS) angemeldet?'), b('Pida su inscripción en la TSS; cubre salud, pensión y riesgos laborales.', 'Ask to be registered with the TSS; it covers health, pension and work accidents.', 'Verlangen Sie Ihre Anmeldung bei der TSS; sie deckt Gesundheit, Rente und Arbeitsunfälle ab.'), 'despido-revision'),
  q('renuncias', b('¿El contrato está libre de cláusulas en las que usted renuncia por adelantado a prestaciones o derechos?', 'Is the contract free of clauses where you waive severance or rights in advance?', 'Ist der Vertrag frei von Klauseln, in denen Sie im Voraus auf Abfindung oder Rechte verzichten?'), b('Pida que se quiten; un abogado le dice si esa cláusula tiene efecto.', 'Ask for them to be removed; a lawyer can tell you whether such a clause has any effect.', 'Verlangen Sie, dass sie gestrichen werden; ein Anwalt oder eine Anwältin kann Ihnen sagen, ob eine solche Klausel wirksam ist.'), 'despido-revision'),
  q('firmado-blanco', b('¿Está seguro de que no firmó documentos en blanco ni una renuncia sin fecha?', 'Are you sure you did not sign blank documents or an undated resignation?', 'Sind Sie sicher, dass Sie keine Blankodokumente und keine undatierte Kündigung unterschrieben haben?'), b('Si lo hizo, hable con un abogado cuanto antes.', 'If you did, speak to a lawyer as soon as possible.', 'Falls doch, sprechen Sie so bald wie möglich mit einem Anwalt oder einer Anwältin.'), 'despido-revision'),
];

// ---------- letters ----------
// Plain letters people write themselves. The text is in Spanish because that is how it is handed over in the
// country. Nothing typed is stored; the letter is built from the query and shown once.
// The date on the letter is today's in Santo Domingo, not in UTC (a letter written in the evening is not dated tomorrow).
const hoy = () => require('./i18n').dateFormat('en-CA', { timeZone: 'America/Santo_Domingo' }).format(new Date());
const LETTERS = { __proto__: null,
  renuncia: {
    name: b('Carta de renuncia', 'Resignation letter', 'Kündigungsschreiben'),
    fields: [['nombre', b('Su nombre completo', 'Your full name', 'Ihr vollständiger Name')], ['cedula', b('Su cédula', 'Your ID number', 'Ihre Cédula-Nummer')], ['empresa', b('Nombre de la empresa', 'Company name', 'Name des Unternehmens')], ['puesto', b('Su puesto', 'Your job', 'Ihre Stelle')], ['ultimo', b('Último día de trabajo', 'Last working day', 'Letzter Arbeitstag'), 'date'], ['ciudad', b('Ciudad', 'City', 'Ort')]],
    body: (v, d) => [`${v.ciudad}, ${d(hoy())}`, `Señores\n${v.empresa}`, 'Asunto: Renuncia', `Por medio de la presente, yo, ${v.nombre}, portador(a) de la cédula ${v.cedula}, comunico mi renuncia voluntaria al puesto de ${v.puesto} en ${v.empresa}. Mi último día de trabajo será el ${d(v.ultimo)}.`, 'Agradezco la oportunidad y les solicito que me indiquen la fecha de pago de los derechos que me correspondan al terminar la relación de trabajo.', 'Atentamente,', `\n\n_____________________________\n${v.nombre}\nCédula ${v.cedula}`],
    tip: b('Quien renuncia también debe dar preaviso: 7, 14 o 28 días según el tiempo trabajado; si no lo da, debe su equivalente en salario (arts. 75, 76 y 79 del Código de Trabajo). Entregue dos copias y pida que le firmen una como recibida.', 'A worker who resigns must also give notice: 7, 14 or 28 days depending on time worked; without it, they owe the equivalent in salary (Labour Code arts. 75, 76 and 79). Hand over two copies and ask them to sign one as received.', 'Wer selbst kündigt, muss ebenfalls eine Frist einhalten: 7, 14 oder 28 Tage, je nach Beschäftigungsdauer; sonst schuldet er den entsprechenden Lohn (Código de Trabajo, Art. 75, 76 und 79). Übergeben Sie zwei Exemplare und lassen Sie sich eines als erhalten unterschreiben.'),
    next: { href: '/herramientas/prestaciones-laborales', label: b('Calcular lo que me corresponde', 'Work out what I am owed', 'Berechnen, was mir zusteht') },
  },
  prestaciones: {
    name: b('Carta para reclamar las prestaciones laborales', 'Letter to claim severance pay', 'Brief zur Einforderung der Abfindung'),
    fields: [['nombre', b('Su nombre completo', 'Your full name', 'Ihr vollständiger Name')], ['cedula', b('Su cédula', 'Your ID number', 'Ihre Cédula-Nummer')], ['empresa', b('Nombre de la empresa', 'Company name', 'Name des Unternehmens')], ['puesto', b('Su puesto', 'Your job', 'Ihre Stelle')], ['fin', b('Fecha en que la empresa terminó el contrato', 'Date the company ended the contract', 'Tag, an dem das Unternehmen den Vertrag beendete'), 'date'], ['ciudad', b('Ciudad', 'City', 'Ort')]],
    body: (v, d) => [`${v.ciudad}, ${d(hoy())}`, `Señores\n${v.empresa}`, 'Asunto: Pago de prestaciones laborales', `Yo, ${v.nombre}, portador(a) de la cédula ${v.cedula}, trabajé para ustedes como ${v.puesto} hasta el ${d(v.fin)}, fecha en que la empresa terminó mi contrato por desahucio.`, 'Les solicito el pago del preaviso no otorgado, si corresponde, y del auxilio de cesantía, así como de las vacaciones no disfrutadas, la proporción del salario de Navidad y los salarios que estén pendientes.', 'El artículo 86 del Código de Trabajo establece que las indemnizaciones por preaviso y cesantía deben pagarse en un plazo de diez días a contar de la fecha de la terminación del contrato y que, en caso de incumplimiento, el empleador debe además una suma igual a un día de salario por cada día de retardo.', 'Les agradeceré que me indiquen por escrito el monto calculado y la fecha de pago.', 'Atentamente,', `\n\n_____________________________\n${v.nombre}\nCédula ${v.cedula}`],
    tip: b('Úsela si la empresa terminó el contrato sin alegar una causa (desahucio). No cuente con que la carta detenga el plazo: la acción para reclamar prescribe a los dos meses (art. 702 del Código de Trabajo). Guarde una copia firmada como recibida.', 'Use it if the company ended the contract without stating a cause (desahucio). Do not count on the letter to stop the clock: the claim expires after two months (Labour Code art. 702). Keep a copy signed as received.', 'Verwenden Sie ihn, wenn das Unternehmen den Vertrag ohne Angabe eines Grundes beendet hat (desahucio). Verlassen Sie sich nicht darauf, dass der Brief die Frist anhält: Der Anspruch verjährt nach zwei Monaten (Código de Trabajo, Art. 702). Bewahren Sie eine als erhalten unterschriebene Kopie auf.'),
    next: { href: '/herramientas/prestaciones-laborales', label: b('Calcular lo que me corresponde', 'Work out what I am owed', 'Berechnen, was mir zusteht') },
  },
  alquiler: {
    name: b('Carta de cobro amistoso de alquiler', 'Friendly rent demand letter', 'Freundliche Mietmahnung'),
    fields: [['propietario', b('Nombre del propietario', 'Landlord’s name', 'Name des Vermieters')], ['inquilino', b('Nombre del inquilino', 'Tenant’s name', 'Name des Mieters')], ['direccion', b('Dirección del inmueble', 'Property address', 'Anschrift der Immobilie')], ['meses', b('Meses que debe (ej.: octubre y noviembre)', 'Months owed (e.g. October and November)', 'Offene Monate (z. B. octubre y noviembre, der Brief ist auf Spanisch)')], ['monto', b('Monto total adeudado (RD$)', 'Total owed (RD$)', 'Offener Gesamtbetrag (RD$)'), 'money'], ['plazo', b('Días para pagar', 'Days to pay', 'Tage bis zur Zahlung'), 'days'], ['ciudad', b('Ciudad', 'City', 'Ort')]],
    body: (v, d) => [`${v.ciudad}, ${d(hoy())}`, `Señor(a)\n${v.inquilino}\n${v.direccion}`, 'Asunto: Alquileres pendientes', `Le escribo como propietario(a) del inmueble ubicado en ${v.direccion}, que usted ocupa en alquiler. A la fecha, según mis registros, están pendientes de pago los alquileres de ${v.meses}, por un total de RD$${v.monto}.`, `Le pido amablemente que regularice el pago dentro de los próximos ${v.plazo} días. Si ya pagó, le agradezco que me envíe el comprobante para corregir mis registros. Si está pasando por una dificultad, le invito a conversar para acordar una forma de pago.`, 'Atentamente,', `\n\n_____________________________\n${v.propietario}`],
    tip: b('Entréguela con acuse de recibo o envíela por un medio que deje constancia. Si no paga, el siguiente paso es la intimación formal.', 'Deliver it with proof of receipt or send it in a way that leaves a record. If the rent is still unpaid, the next step is a formal notice.', 'Übergeben Sie ihn gegen Empfangsbestätigung oder senden Sie ihn auf einem nachweisbaren Weg. Bleibt die Miete unbezahlt, folgt als nächster Schritt die förmliche Mahnung (intimación).'),
    next: { href: '/servicios/desalojo', label: b('Ver el servicio de cobro y desalojo', 'See the collection and eviction service', 'Zum Service für Inkasso und Räumung') },
  },
  regalia: {
    name: b('Carta para reclamar el salario de Navidad', 'Letter to claim the Christmas salary', 'Brief zur Einforderung des Weihnachtsgelds'),
    fields: [['nombre', b('Su nombre completo', 'Your full name', 'Ihr vollständiger Name')], ['cedula', b('Su cédula', 'Your ID number', 'Ihre Cédula-Nummer')], ['empresa', b('Nombre de la empresa', 'Company name', 'Name des Unternehmens')], ['anio', b('Año', 'Year', 'Jahr'), 'year'], ['monto', b('Monto que le corresponde (RD$)', 'Amount owed (RD$)', 'Zustehender Betrag (RD$)'), 'money'], ['ciudad', b('Ciudad', 'City', 'Ort')]],
    body: (v, d) => [`${v.ciudad}, ${d(hoy())}`, `Señores\n${v.empresa}`, `Asunto: Salario de Navidad ${v.anio}`, `Yo, ${v.nombre}, portador(a) de la cédula ${v.cedula}, les solicito el pago de mi salario de Navidad correspondiente al año ${v.anio}, que según mi cálculo asciende a RD$${v.monto}.`, 'El artículo 219 del Código de Trabajo establece que este salario debe pagarse a más tardar el 20 de diciembre. Les agradeceré que me indiquen la fecha en que será pagado.', 'Atentamente,', `\n\n_____________________________\n${v.nombre}\nCédula ${v.cedula}`],
    tip: b('Guarde una copia firmada como recibida. Si no le pagan, un abogado puede reclamarlo por usted.', 'Keep a copy signed as received. If they do not pay, a lawyer can claim it for you.', 'Bewahren Sie eine als erhalten unterschriebene Kopie auf. Wird nicht gezahlt, kann ein Anwalt oder eine Anwältin das Geld für Sie einfordern.'),
    next: { href: '/herramientas/salario-de-navidad', label: b('Calcular cuánto me toca', 'Work out how much I am owed', 'Berechnen, wie viel mir zusteht') },
  },
};
function letterFor(type, query) {
  const L0 = LETTERS[type];
  if (!L0) return null;
  const v = {}, missing = [];
  L0.fields.forEach(([key, , kind]) => {
    let x = String(query[key] || '').replace(/\s+/g, ' ').trim().slice(0, 140);
    if (kind === 'date') x = isoDate(x);
    if (kind === 'money') { const n = require('./format').parseAmount(x); x = Number.isFinite(n) && n > 0 ? n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : ''; }
    if (kind === 'days' || kind === 'year') x = /^\d{1,4}$/.test(x) ? x : '';
    if (!x) missing.push(key);
    v[key] = x;
  });
  if (missing.length) return { missing };
  const months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const d = (iso) => { const [y, m, dd] = iso.split('-').map(Number); return `${dd} de ${months[m - 1]} de ${y}`; };
  return { text: L0.body(v, d).join('\n\n') };
}

// ---------- time worked (shared by the work calculators) ----------
// The first and the last day both count as worked: 1 January to 31 December is one full year. "Exactly" and "more
// than" matter in arts. 76, 80 and 180, so the days left over are kept. A month that lacks the day ends on the 1st.
function timeWorked(inicio, fin) {
  const [y, m, d] = inicio.split('-').map(Number), end = Date.parse(`${fin}T00:00:00Z`) + 864e5;
  const after = (n) => { const t = new Date(Date.UTC(y, m - 1 + n, d)); if (t.getUTCDate() !== d) t.setUTCDate(1); return t.getTime(); };
  const E = new Date(end);
  let months = (E.getUTCFullYear() - y) * 12 + E.getUTCMonth() - (m - 1);
  if (after(months) > end) months--;
  return { months, years: Math.floor(months / 12), rest: months % 12, days: Math.round((end - after(months)) / 864e5) };
}
// "3 años, 2 meses y 1 día", without the parts that are zero.
function timeText({ years, rest, days }) {
  const parts = [[years, b('año', 'year', 'Jahr'), b('años', 'years', 'Jahre')], [rest, b('mes', 'month', 'Monat'), b('meses', 'months', 'Monate')], [days, b('día', 'day', 'Tag'), b('días', 'days', 'Tage')]].filter(([n]) => n);
  const join = (l, and) => { const w = parts.map(([n, one, many]) => `${n} ${(n === 1 ? one : many)[l]}`); return w.length > 1 ? `${w.slice(0, -1).join(', ')} ${and} ${w[w.length - 1]}` : w[0]; };
  return b(join('es', 'y'), join('en', 'and'), join('de', 'und'));
}
// Months of salary earned between two dates of a period: whole months count as one, a part month by its calendar days.
function salaryMonths(a, z) {
  let total = 0;
  for (let y = Number(a.slice(0, 4)), m = Number(a.slice(5, 7)); `${y}-${String(m).padStart(2, '0')}` <= z.slice(0, 7); m === 12 ? (y++, m = 1) : m++) {
    const ym = `${y}-${String(m).padStart(2, '0')}`, len = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const from = a.startsWith(ym) ? Number(a.slice(8)) : 1, to = z.startsWith(ym) ? Number(z.slice(8)) : len;
    total += (to - from + 1) / len;
  }
  return total;
}
const cents = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
// Notice, art. 76: from 3 to 6 months, 7 days; over 6 months and up to a year, 14; after a year, 28.
const noticeDaysFor = (t) => (t.months < 3 ? 0 : t.months < 6 || (t.months === 6 && !t.days) ? 7 : t.months < 12 || (t.months === 12 && !t.days) ? 14 : 28);
// Vacation for part of a year, art. 180: nothing up to 5 months, 6 days with MORE than 5, … 12 with more than 11.
const vacationScale = (m, d) => { const n = d ? m : m - 1; return n >= 5 ? n + 1 : 0; };

// ---------- vacation and notice (Código de Trabajo arts. 75-79, 177-180) ----------
// Vacation: 14 working days a year from 1 to 5 years of service, 18 from 5 years; under a year, only after more
// than 5 months, on the scale of art. 180. Notice (art. 76): 7, 14 or 28 days; owed by whichever side ends the
// contract without cause (art. 75); whoever skips it pays its value (art. 79). Daily salary: monthly / 23.83.
function vacationErrors({ salario, inicio, fin }) {
  const errors = severanceErrors({ salario, inicio, fin: fin || '2100-12-31' });
  // No end date means today, which the route fills in: a start in the future is the start date's fault.
  if (isoDate(inicio) && !fin && isoDate(inicio) >= new Date().toISOString().slice(0, 10)) errors.push({ field: 'inicio', es: 'La fecha de ingreso debe ser anterior a hoy. Si quiere calcular a futuro, ponga también la fecha de salida.', en: 'The start date must be before today. To look ahead, add the end date too.', de: 'Das Eintrittsdatum muss vor heute liegen. Für eine Berechnung in die Zukunft geben Sie auch das Austrittsdatum ein.' });
  return errors;
}
function vacationNotice({ salario, inicio, fin }) {
  const s = require('./format').parseAmount(salario);
  const a = isoDate(inicio), z = isoDate(fin) || new Date().toISOString().slice(0, 10);
  if (!Number.isFinite(s) || s <= 0 || s > 1e8 || !a || z <= a) return null;
  const t = timeWorked(a, z), daily = s / DAYS_PER_MONTH;
  const part = vacationScale(t.rest, t.days), vacDays = t.years >= 5 ? 18 : t.years >= 1 ? 14 : part;
  const noticeDays = noticeDaysFor(t), extraDays = t.years >= 1 ? part : 0;
  return { months: t.months, years: t.years, rest: t.rest, time: timeText(t), daily: cents(daily), vacDays, vacFull: t.years >= 1, vacValue: cents(vacDays * daily), extraDays, extraValue: cents(extraDays * daily), noticeDays, noticeValue: cents(noticeDays * daily), a, z };
}

// ---------- deadlines to claim ----------
// Labour: arts. 701-703, always counted from the day after the contract ends, overtime included, and never for rights
// older than a year before that end (art. 704). Civil: arts. 2262, 2271, 2272 and 2273 (contract liability).
// `note`: one more thing the law asks for that people miss.
const YEAR_BACK = b('No se pueden reclamar derechos nacidos más de un año antes de terminar el contrato (art. 704). Si todavía trabaja ahí, no espere a irse para pedir consejo.', 'Rights that arose more than a year before the contract ended cannot be claimed (art. 704). If you still work there, do not wait until you leave to get advice.', 'Ansprüche, die mehr als ein Jahr vor dem Vertragsende entstanden sind, können nicht mehr geltend gemacht werden (Art. 704). Arbeiten Sie noch dort, warten Sie mit der Beratung nicht, bis Sie gehen.');
const DEADLINES = [
  { id: 'despido', months: 2, art: b('Código de Trabajo, art. 702', 'Labour Code, art. 702', 'Código de Trabajo, Art. 702'), name: b('Me despidieron, renuncié por una falta del empleador o me desahuciaron', 'I was dismissed, quit because of the employer’s fault, or was let go without cause', 'Ich wurde entlassen, habe wegen eines Fehlverhaltens des Arbeitgebers gekündigt oder wurde ohne Grund gekündigt'), from: b('el día siguiente a la terminación del contrato', 'the day after the contract ended', 'dem Tag nach dem Vertragsende'), service: 'prestaciones-reclamo', note: b('Si renuncia por una falta del empleador (dimisión), hay dos plazos más: tiene 15 días desde que ocurrió la falta para dimitir (art. 98) y 48 horas después de dimitir para comunicarlo, con la causa, al empleador y al Departamento de Trabajo (art. 100).', 'If you quit because of the employer’s fault (dimisión), there are two more deadlines: 15 days from the fault to resign (art. 98), and 48 hours after resigning to notify the employer and the Labour Department, stating the cause (art. 100).', 'Kündigen Sie wegen eines Fehlverhaltens des Arbeitgebers (dimisión), gelten zwei weitere Fristen: 15 Tage ab dem Vorfall, um zu kündigen (Art. 98), und danach 48 Stunden, um es mit Angabe des Grundes dem Arbeitgeber und der Arbeitsbehörde (Departamento de Trabajo) mitzuteilen (Art. 100).') },
  { id: 'horas-extra', months: 1, art: b('Código de Trabajo, arts. 701 y 704', 'Labour Code, arts. 701 and 704', 'Código de Trabajo, Art. 701 und 704'), name: b('Me deben horas extra', 'I am owed overtime', 'Mir werden Überstunden geschuldet'), from: b('el día siguiente a la terminación del contrato', 'the day after the contract ended', 'dem Tag nach dem Vertragsende'), service: 'prestaciones-reclamo', note: YEAR_BACK },
  { id: 'laboral-otro', months: 3, art: b('Código de Trabajo, art. 703', 'Labour Code, art. 703', 'Código de Trabajo, Art. 703'), name: b('Otro reclamo de mi trabajo (vacaciones, regalía, salarios)', 'Another work claim (vacation, Christmas pay, wages)', 'Ein anderer Anspruch aus dem Arbeitsverhältnis (Urlaub, Weihnachtsgeld, Lohn)'), from: b('el día siguiente a la terminación del contrato', 'the day after the contract ended', 'dem Tag nach dem Vertragsende'), service: 'prestaciones-reclamo', note: YEAR_BACK },
  { id: 'accidente', months: 6, art: b('Código Civil, art. 2271', 'Civil Code, art. 2271', 'Código Civil, Art. 2271'), name: b('Un accidente o daño por descuido de otro (tránsito, caída, negligencia)', 'An accident or harm through someone’s carelessness (traffic, fall, negligence)', 'Ein Unfall oder Schaden durch die Unachtsamkeit eines anderen (Verkehr, Sturz, Fahrlässigkeit)'), from: b('el día en que ocurrió el daño', 'the day the harm happened', 'dem Tag, an dem der Schaden eintrat'), service: 'accidente-transito' },
  { id: 'dano-intencional', months: 12, art: b('Código Civil, art. 2272', 'Civil Code, art. 2272', 'Código Civil, Art. 2272'), name: b('Un daño causado a propósito', 'Harm caused on purpose', 'Ein vorsätzlich verursachter Schaden'), from: b('el día en que ocurrió el daño', 'the day the harm happened', 'dem Tag, an dem der Schaden eintrat'), service: 'accidente-transito' },
  { id: 'contrato', months: 24, art: b('Código Civil, art. 2273', 'Civil Code, art. 2273', 'Código Civil, Art. 2273'), name: b('No cumplieron un contrato y me causaron un daño', 'Someone broke a contract and caused me a loss', 'Ein Vertrag wurde nicht erfüllt und mir ist ein Schaden entstanden'), from: b('el día en que nació el derecho a reclamar', 'the day the right to claim arose', 'dem Tag, an dem der Anspruch entstand'), service: 'demanda-civil', note: b('Es el plazo para pedir daños y perjuicios por el incumplimiento. Algunas leyes dan un plazo más largo, y otras acciones del mismo contrato pueden seguir la regla general de 20 años.', 'This is the period to claim damages for the breach. Some laws give a longer one, and other claims under the same contract may follow the general 20-year rule.', 'Das ist die Frist für Schadensersatz wegen der Vertragsverletzung. Manche Gesetze geben mehr Zeit, und andere Ansprüche aus demselben Vertrag können der allgemeinen Regel von 20 Jahren folgen.') },
  { id: 'civil', months: 240, art: b('Código Civil, art. 2262', 'Civil Code, art. 2262', 'Código Civil, Art. 2262'), name: b('Otra acción civil (regla general)', 'Another civil action (general rule)', 'Eine andere zivilrechtliche Klage (allgemeine Regel)'), from: b('el día en que nació el derecho a reclamar', 'the day the right to claim arose', 'dem Tag, an dem der Anspruch entstand'), service: 'demanda-civil' },
];
function deadlineFor(id, fecha, today) {
  const d = DEADLINES.find((x) => x.id === id), start = isoDate(fecha);
  if (!d || !start) return null;
  const S = new Date(`${start}T00:00:00Z`);
  if (/^(despido|horas-extra|laboral-otro)$/.test(id)) S.setUTCDate(S.getUTCDate() + 1);
  const E = new Date(S), day = S.getUTCDate();
  E.setUTCDate(1); E.setUTCMonth(E.getUTCMonth() + d.months);
  // 31 December plus two months ends on the last day of February, not in March.
  E.setUTCDate(Math.min(day, new Date(Date.UTC(E.getUTCFullYear(), E.getUTCMonth() + 1, 0)).getUTCDate()));
  const end = E.toISOString().slice(0, 10);
  const left = Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 864e5);
  return { d, start, end, left };
}

// ---------- child support (Ley 136-03) ----------
// Arts. 174, 176, 178, 181, 187, 192, 194, 195, 197 and 198 as rewritten by Ley 52-07 (Juzgado de Paz), read 2026-12-23 in
// the Senate's text: https://memoriahistorica.senadord.gob.do/bitstreams/1f20260b-5974-458e-91a3-56dc8f63d2c5/download
// Arts. 170-173, 175, 177, 182, 186, 189 and 196: the 2003 text in config/leyes/texto.
const SUPPORT_CASES = [
  { id: 'pedir', name: b('Quiero pedir la pensión por primera vez', 'I want to ask for support for the first time', 'Ich möchte zum ersten Mal Unterhalt beantragen'), service: 'hijos' },
  { id: 'no-paga', name: b('Ya hay pensión, pero no me pagan', 'Support is set, but it is not being paid', 'Unterhalt ist festgelegt, wird aber nicht gezahlt'), service: 'hijos' },
  { id: 'cambiar', name: b('Quiero que suba o baje el monto', 'I want the amount raised or lowered', 'Ich möchte den Betrag erhöhen oder senken lassen'), service: 'revision-pension' },
  { id: 'exterior', name: b('El otro padre o madre vive en otro país', 'The other parent lives abroad', 'Der andere Elternteil lebt im Ausland'), service: 'pension-exterior' },
  { id: 'demandado', name: b('Me demandaron o me citaron por pensión', 'I was sued or summoned over child support', 'Ich wurde wegen Unterhalt verklagt oder vorgeladen'), service: 'demandado-pension' },
];

// ---------- who inherits (Código Civil) ----------
// Children first, equally (art. 745; Constitution art. 55.9). Without descendants: both parents and siblings share half
// and half (arts. 748, 751); one parent gets a quarter and the siblings three quarters (arts. 749, 751); siblings alone
// take everything, ahead of grandparents (art. 750); parents without siblings halve it by line (arts. 746, 753).
// Free share for a will or gifts: 1/2 with one child, 1/3 with two, 1/4 with three or more (art. 913); without
// children, 1/2 with ascendants on both sides and 3/4 on one (art. 915); everything with neither (art. 916).
// The surviving spouse's share is unsettled since TC/0267/23 struck down art. 767: never computed here.
const yesNo = (v) => v === 'si' || v === 'no';
function heirsErrors({ hijos, padres, hermanos, casado, testamento }) {
  const errors = [], n = String(hijos ?? '').trim();
  if (!/^\d{1,2}$/.test(n) || Number(n) > 30) errors.push({ field: 'hijos', es: 'Escriba cuántos hijos tenía, en números. Si no tenía, escriba 0.', en: 'Enter how many children they had, as a number. If none, enter 0.', de: 'Geben Sie die Zahl der Kinder ein. Gab es keine, geben Sie 0 ein.' });
  else if (Number(n) === 0) {
    if (!['dos', 'uno', 'no'].includes(padres)) errors.push({ field: 'padres', es: 'Como no tenía hijos, diga si viven los dos padres, uno o ninguno.', en: 'As there were no children, say whether both parents, one or neither is alive.', de: 'Da es keine Kinder gab: Geben Sie an, ob beide Eltern, ein Elternteil oder keiner lebt.' });
    if (!yesNo(hermanos)) errors.push({ field: 'hermanos', es: 'Como no tenía hijos, diga si tenía hermanos.', en: 'As there were no children, say whether they had siblings.', de: 'Da es keine Kinder gab: Geben Sie an, ob es Geschwister gab.' });
  }
  if (!yesNo(casado)) errors.push({ field: 'casado', es: 'Diga si estaba casado(a).', en: 'Say whether they were married.', de: 'Geben Sie an, ob die Person verheiratet war.' });
  if (!yesNo(testamento)) errors.push({ field: 'testamento', es: 'Diga si dejó testamento.', en: 'Say whether they left a will.', de: 'Geben Sie an, ob es ein Testament gibt.' });
  return errors;
}
function heirs({ hijos, padres, hermanos, casado, testamento }) {
  const n = Math.max(0, Math.min(30, parseInt(hijos, 10) || 0));
  const p = padres === 'dos' ? 2 : padres === 'uno' ? 1 : 0, sib = hermanos === 'si';
  const group = n ? 'hijos' : p && sib ? 'padres-hermanos' : p ? 'padres' : sib ? 'hermanos' : 'otros';
  const free = n ? (n === 1 ? '1/2' : n === 2 ? '1/3' : '1/4') : p === 2 ? '1/2' : p === 1 ? '3/4' : null;
  // Each parent's share and what the siblings share among them, when there are no children
  const eachParent = n || !p ? null : sib ? '1/4' : '1/2', siblings = n || !sib ? null : p === 2 ? '1/2' : p === 1 ? '3/4' : '1';
  return { n, group, parents: n ? 0 : p, eachParent, siblings, perChild: n ? `1/${n}` : null, free, married: casado === 'si', will: testamento === 'si' };
}

// ---------- state procedures (official pages, checked 15 Dec 2026) ----------
const PROCEDURES = [
  { id: 'pasaporte', name: b('Renovar el pasaporte (adulto)', 'Renew a passport (adult)', 'Reisepass verlängern (Erwachsene)'), office: b('Dirección General de Pasaportes', 'Passport Office (DGP)', 'Passbehörde (Dirección General de Pasaportes)'), url: 'https://pasaportes.gob.do/servicios/renovacion-de-pasaporte-para-adultos-por-vencimiento/',
    fee: b('RD$6,700 (pasaporte electrónico, 10 años). Servicio urgente: RD$4,000 más.', 'RD$6,700 (electronic passport, 10 years). Urgent service: RD$4,000 extra.', 'RD$6,700 (elektronischer Reisepass, 10 Jahre). Eilservice: RD$4,000 zusätzlich.'),
    needs: [b('Acta de nacimiento original con código QR, y copia', 'Original birth certificate with QR code, and a copy', 'Original der Geburtsurkunde mit QR-Code und eine Kopie'), b('Cédula vigente original, y copia', 'Valid original ID card, and a copy', 'Gültige Cédula im Original und eine Kopie'), b('El pasaporte vencido o con un año o menos de vigencia', 'The expired passport, or one with a year or less left', 'Der abgelaufene Reisepass oder einer, der nur noch ein Jahr oder weniger gültig ist'), b('La cita impresa', 'The printed appointment', 'Der ausgedruckte Termin'), b('La foto: se toma en la oficina o se sube en línea', 'The photo: taken at the office or uploaded online', 'Das Foto: wird im Amt gemacht oder online hochgeladen')] },
  { id: 'acta', name: b('Acta de nacimiento, matrimonio o defunción', 'Birth, marriage or death certificate', 'Geburts-, Heirats- oder Sterbeurkunde'), office: b('Junta Central Electoral (JCE)', 'Central Electoral Board (JCE)', 'Junta Central Electoral (JCE, Zentrale Wahlbehörde)'), url: 'https://jce.gob.do/Servicios-y-Requisitos-Registro-Civil',
    fee: b('RD$600 por acta. Las boletas para la escuela y para la cédula no tienen costo.', 'RD$600 per certificate. Copies for school and for the ID card are free.', 'RD$600 pro Urkunde. Auszüge für die Schule und für die Cédula sind kostenlos.'),
    needs: [b('Desde el 1 de julio de 2025 hay un solo formato: ya no existen el «extracto» ni la «inextensa» (Resolución 9-2025 de la JCE).', 'Since 1 July 2025 there is a single format: the “extracto” and “inextensa” no longer exist (JCE Resolution 9-2025).', 'Seit dem 1. Juli 2025 gibt es nur noch ein Format: „extracto“ und „inextensa“ gibt es nicht mehr (Resolution 9-2025 der JCE).'), b('Las actas anteriores con código QR siguen siendo válidas.', 'Older certificates with a QR code remain valid.', 'Ältere Urkunden mit QR-Code bleiben gültig.')] },
  { id: 'cedula', name: b('Renovar la cédula (cédula nueva)', 'Renew the ID card (new cédula)', 'Cédula erneuern (neue Cédula)'), office: b('Junta Central Electoral (JCE)', 'Central Electoral Board (JCE)', 'Junta Central Electoral (JCE, Zentrale Wahlbehörde)'), url: 'https://nuevacedula.jce.gob.do/conoce-tu-cedula/servicios-y-requisitos',
    fee: b('Gratis.', 'Free.', 'Kostenlos.'),
    needs: [b('Su cédula actual o vencida, o su número de cédula', 'Your current or expired ID card, or its number', 'Ihre aktuelle oder abgelaufene Cédula oder deren Nummer'), b('Documentos de soporte solo si cambia datos (estado civil, dirección)', 'Supporting documents only if you change details (marital status, address)', 'Nachweise nur, wenn sich Angaben ändern (Familienstand, Anschrift)'), b('En el país, el plazo vence el 31 de marzo de 2027, sin prórroga. En el exterior, hasta enero de 2028, con cita.', 'In the country, the deadline is 31 March 2027, with no extension. Abroad, until January 2028, by appointment.', 'Im Land endet die Frist am 31. März 2027, ohne Verlängerung. Im Ausland bis Januar 2028, mit Termin.')] },
  { id: 'apostilla', name: b('Apostillar un documento dominicano', 'Apostille a Dominican document', 'Ein dominikanisches Dokument apostillieren'), office: b('Ministerio de Relaciones Exteriores (MIREX)', 'Ministry of Foreign Affairs (MIREX)', 'Außenministerium (MIREX)'), url: 'https://servicios360.mirex.gob.do/apostillas-legalizaciones/',
    fee: b('RD$620 por documento según la guía de usuario de MIREX; confirme la tarifa vigente en el enlace oficial.', 'RD$620 per document according to the MIREX user guide; confirm the current fee at the official link.', 'RD$620 pro Dokument laut Benutzerleitfaden des MIREX; prüfen Sie die aktuelle Gebühr über den offiziellen Link.'),
    needs: [b('El documento original emitido en el país', 'The original document issued in the country', 'Das im Land ausgestellte Originaldokument'), b('Sentencias, actos notariales y certificados de antecedentes se legalizan antes en la Procuraduría General de la República', 'Judgments, notarial acts and police certificates are first legalized at the Attorney General’s Office (PGR)', 'Urteile, notarielle Urkunden und Führungszeugnisse werden zuvor bei der Procuraduría General de la República (PGR) legalisiert'), b('En línea tarda unas 24 horas laborables; en persona, de minutos a dos horas', 'Online it takes about 24 working hours; in person, minutes to two hours', 'Online dauert es etwa 24 Arbeitsstunden; vor Ort wenige Minuten bis zwei Stunden')] },
];

function runCheck(questions, answers) {
  const asked = questions.filter((x) => !x.onlyIf || answers[x.onlyIf] === 'si');
  if (!asked.every((x) => ['si', 'no', 'ns'].includes(answers[x.id]))) return null;
  const scored = asked.filter((x) => x.service);
  const gaps = scored.filter((x) => answers[x.id] !== 'si');
  return { gaps, total: scored.length, ok: scored.length - gaps.length };
}

const bylawsCheck = [
  q('varios', b('¿La empresa tiene más de un socio?', 'Does the company have more than one partner?', 'Hat das Unternehmen mehr als einen Gesellschafter?')),
  q('actualizados', b('¿Los estatutos reflejan los socios, el capital y los gerentes actuales?', 'Do the bylaws reflect the current partners, capital and managers?', 'Gibt die Satzung die aktuellen Gesellschafter, das Kapital und die Geschäftsführer wieder?'), b('Actualice los estatutos y registre el cambio.', 'Update the bylaws and file the change.', 'Aktualisieren Sie die Satzung und lassen Sie die Änderung eintragen.'), 'modificacion'),
  q('objeto', b('¿El objeto social cubre todo lo que la empresa hace hoy?', 'Does the corporate purpose cover everything the company does today?', 'Deckt der Gesellschaftszweck alles ab, was das Unternehmen heute tut?'), b('Amplíe el objeto social para cubrir sus actividades reales.', 'Extend the corporate purpose to cover your actual activities.', 'Erweitern Sie den Gesellschaftszweck auf Ihre tatsächlichen Tätigkeiten.'), 'modificacion'),
  q('firma', b('¿Está claro quién puede firmar y hasta qué monto?', 'Is it clear who can sign and up to what amount?', 'Ist klar, wer unterschreiben darf und bis zu welchem Betrag?'), b('Defina poderes y límites de firma de los gerentes.', 'Define managers’ signing powers and limits.', 'Legen Sie Zeichnungsbefugnisse und Grenzen der Geschäftsführer fest.'), 'modificacion'),
  q('acuerdo', b('¿Los socios firmaron un acuerdo aparte de los estatutos?', 'Have the partners signed an agreement besides the bylaws?', 'Haben die Gesellschafter neben der Satzung eine Vereinbarung unterschrieben?'), b('Firme un acuerdo de socios.', 'Sign a partner agreement.', 'Unterschreiben Sie eine Gesellschaftervereinbarung.'), 'acuerdo-socios', 'varios'),
  q('salida', b('¿Está previsto qué pasa si un socio quiere salir, fallece o se divorcia?', 'Is it settled what happens if a partner wants out, dies or divorces?', 'Ist geregelt, was passiert, wenn ein Gesellschafter aussteigen will, stirbt oder sich scheiden lässt?'), b('Regule la salida, el fallecimiento y la valoración de las cuotas.', 'Regulate exit, death and valuation of the quotas.', 'Regeln Sie Ausstieg, Todesfall und Bewertung der Anteile.'), 'acuerdo-socios', 'varios'),
  q('bloqueo', b('¿Hay un mecanismo para resolver empates o desacuerdos graves?', 'Is there a mechanism to resolve deadlocks or serious disagreements?', 'Gibt es ein Verfahren für Pattsituationen oder ernste Meinungsverschiedenheiten?'), b('Pacte un mecanismo de desbloqueo y de solución de disputas.', 'Agree a deadlock and dispute resolution mechanism.', 'Vereinbaren Sie ein Verfahren gegen Pattsituationen und zur Streitbeilegung.'), 'acuerdo-socios', 'varios'),
  q('dividendos', b('¿Hay reglas sobre reparto de utilidades y aportes adicionales?', 'Are there rules on profit distribution and additional contributions?', 'Gibt es Regeln zur Gewinnverteilung und zu zusätzlichen Einlagen?'), b('Fije reglas de dividendos y de nuevos aportes.', 'Set rules on dividends and new contributions.', 'Legen Sie Regeln für Dividenden und neue Einlagen fest.'), 'acuerdo-socios', 'varios'),
  q('competencia', b('¿Los socios y gerentes tienen deberes de confidencialidad y no competencia por escrito?', 'Do partners and managers have written confidentiality and non-compete duties?', 'Haben Gesellschafter und Geschäftsführer schriftliche Pflichten zu Vertraulichkeit und Wettbewerbsverbot?'), b('Incorpore confidencialidad y no competencia.', 'Add confidentiality and non-compete duties.', 'Nehmen Sie Vertraulichkeit und Wettbewerbsverbot auf.'), 'acuerdo-socios'),
];
const formalitiesCheck = [
  q('cuenta', b('¿La empresa tiene cuenta bancaria propia y no se mezcla con sus gastos personales?', 'Does the company have its own bank account, unmixed with your personal spending?', 'Hat das Unternehmen ein eigenes Bankkonto, getrennt von Ihren privaten Ausgaben?'), b('Separe las cuentas; mezclar fondos debilita la responsabilidad limitada.', 'Separate the accounts; mixing funds weakens limited liability.', 'Trennen Sie die Konten; vermischte Gelder schwächen die beschränkte Haftung.'), 'fiscal'),
  q('nombre', b('¿Los contratos y facturas se firman a nombre de la empresa, con su RNC?', 'Are contracts and invoices signed in the company’s name, with its RNC?', 'Werden Verträge und Rechnungen im Namen des Unternehmens mit seiner RNC unterschrieben?'), b('Contrate siempre a nombre de la sociedad.', 'Always contract in the company’s name.', 'Schließen Sie Verträge immer im Namen der Gesellschaft.'), 'contrato'),
  q('asamblea', b('¿Celebra la asamblea anual que aprueba las cuentas?', 'Do you hold the annual meeting that approves the accounts?', 'Halten Sie die Jahresversammlung ab, die den Abschluss genehmigt?'), b('Celebre y registre la asamblea ordinaria anual.', 'Hold and file the annual ordinary meeting.', 'Halten Sie die ordentliche Jahresversammlung ab und lassen Sie sie eintragen.'), 'actas'),
  q('decisiones', b('¿Las decisiones importantes (préstamos, ventas de activos, nuevos gerentes) constan en actas?', 'Are major decisions (loans, asset sales, new managers) recorded in minutes?', 'Werden wichtige Entscheidungen (Darlehen, Verkauf von Vermögen, neue Geschäftsführer) protokolliert?'), b('Documente las decisiones en actas.', 'Record decisions in minutes.', 'Halten Sie Entscheidungen in Protokollen fest.'), 'actas'),
  q('libros', b('¿Tiene libro de actas y registro de socios al día?', 'Are your minute book and partner register up to date?', 'Sind Protokollbuch und Gesellschafterregister auf dem neuesten Stand?'), b('Ponga al día los libros societarios.', 'Bring the corporate books up to date.', 'Bringen Sie die Gesellschaftsbücher auf den neuesten Stand.'), 'libros'),
  q('registro', b('¿El Registro Mercantil está vigente y con los datos actuales?', 'Is the Mercantile Registry certificate current and accurate?', 'Ist das Registro Mercantil gültig und auf dem aktuellen Stand?'), b('Renueve o actualice el Registro Mercantil.', 'Renew or update the Mercantile Registry.', 'Erneuern oder aktualisieren Sie das Registro Mercantil.'), 'cumplimiento'),
  q('beneficiario', b('¿Declaró el beneficiario final?', 'Have you declared the beneficial owner?', 'Haben Sie den wirtschaftlich Berechtigten gemeldet?'), b('Presente la declaración de beneficiario final.', 'File the beneficial owner declaration.', 'Reichen Sie die Meldung des wirtschaftlich Berechtigten ein.'), 'beneficiario-final'),
  q('prestamos', b('¿Los préstamos entre la empresa y sus socios están por escrito?', 'Are loans between the company and its partners in writing?', 'Sind Darlehen zwischen dem Unternehmen und seinen Gesellschaftern schriftlich festgehalten?'), b('Documente los préstamos con socios.', 'Document loans with partners.', 'Halten Sie Darlehen mit Gesellschaftern schriftlich fest.'), 'pagare'),
];
const employerCheck = [
  q('rnc', b('¿La empresa o el negocio tiene RNC activo?', 'Does the company or business have an active RNC?', 'Hat das Unternehmen oder Geschäft eine aktive RNC?'), b('Obtenga el RNC antes de contratar.', 'Get the RNC before hiring.', 'Beantragen Sie die RNC, bevor Sie einstellen.'), 'rnc'),
  q('tss', b('¿Está inscrito como empleador en la Tesorería de la Seguridad Social (TSS)?', 'Are you registered as an employer with the Social Security Treasury (TSS)?', 'Sind Sie bei der Tesorería de la Seguridad Social (TSS) als Arbeitgeber angemeldet?'), b('Inscríbase en la TSS y registre a cada trabajador desde su ingreso.', 'Register with TSS and enrol each worker from the start date.', 'Melden Sie sich bei der TSS an und melden Sie jeden Mitarbeitenden ab dem ersten Arbeitstag an.'), 'empleador'),
  q('mt', b('¿Está registrado en el Ministerio de Trabajo y presenta la planilla de personal fijo?', 'Are you registered with the Ministry of Labour and filing the permanent staff roster?', 'Sind Sie beim Arbeitsministerium registriert und reichen Sie die Liste des festen Personals ein?'), b('Regístrese en el Ministerio de Trabajo y presente sus planillas.', 'Register with the Ministry of Labour and file your rosters.', 'Registrieren Sie sich beim Arbeitsministerium und reichen Sie Ihre Personallisten ein.'), 'empleador'),
  q('retenciones', b('¿Declara y paga cada mes las retenciones de impuesto sobre la renta de sus empleados?', 'Do you file and pay employee income tax withholdings every month?', 'Melden und zahlen Sie jeden Monat die einbehaltene Lohnsteuer Ihrer Mitarbeitenden?'), b('Presente la declaración mensual de retenciones de asalariados.', 'File the monthly employee withholding return.', 'Reichen Sie die monatliche Lohnsteuer-Anmeldung ein.'), 'fiscal'),
  q('contratos', b('¿Cada empleado tiene contrato escrito?', 'Does each employee have a written contract?', 'Hat jeder Mitarbeitende einen schriftlichen Vertrag?'), b('Firme contratos de trabajo escritos.', 'Sign written employment contracts.', 'Schließen Sie schriftliche Arbeitsverträge.'), 'laboral'),
  q('independientes', b('¿Sus contratistas independientes realmente lo son (sin horario ni subordinación)?', 'Are your independent contractors truly independent (no schedule or subordination)?', 'Sind Ihre freien Mitarbeiter wirklich selbstständig (ohne feste Arbeitszeit und Weisungsgebundenheit)?'), b('Revise si sus contratistas deben ser empleados.', 'Review whether your contractors should be employees.', 'Prüfen Sie, ob Ihre freien Mitarbeiter eigentlich Angestellte sein müssten.'), 'laboral'),
  q('extranjeros', b('¿Respeta la proporción de trabajadores dominicanos y los permisos de los extranjeros?', 'Do you respect the ratio of Dominican workers and foreigners’ work permits?', 'Halten Sie die Quote dominikanischer Arbeitnehmer und die Arbeitserlaubnisse der Ausländer ein?'), b('Revise la proporción de nacionales y los permisos de trabajo.', 'Review the nationals ratio and work permits.', 'Prüfen Sie die Inländerquote und die Arbeitserlaubnisse.'), 'permiso-trabajo'),
  q('reglamento', b('¿Tiene reglamento interno y políticas de personal?', 'Do you have internal rules and staff policies?', 'Haben Sie eine Betriebsordnung und Personalrichtlinien?'), b('Adopte un reglamento interno y políticas.', 'Adopt internal rules and policies.', 'Führen Sie eine Betriebsordnung und Richtlinien ein.'), 'politicas-empresa'),
  q('navidad', b('¿Tiene presupuestados el salario de Navidad, las vacaciones y la participación en los beneficios?', 'Have you budgeted Christmas salary, vacation and profit sharing?', 'Haben Sie Weihnachtsgeld, Urlaub und Gewinnbeteiligung eingeplant?'), b('Planifique los pagos anuales obligatorios.', 'Plan for the mandatory yearly payments.', 'Planen Sie die gesetzlichen jährlichen Zahlungen ein.'), 'auditoria-laboral'),
];
const booksCheck = [
  q('contador', b('¿Un contador registra sus operaciones al menos una vez al mes?', 'Does an accountant record your transactions at least monthly?', 'Erfasst ein Buchhalter Ihre Geschäftsvorfälle mindestens einmal im Monat?'), b('Contrate a un contador; nosotros revisamos que sus declaraciones estén en regla.', 'Hire an accountant; we check that your returns are in order.', 'Beauftragen Sie einen Buchhalter; wir prüfen, ob Ihre Erklärungen in Ordnung sind.'), 'fiscal'),
  q('ncf', b('¿Todas sus ventas se facturan con comprobante fiscal?', 'Are all your sales invoiced with a tax receipt (NCF)?', 'Stellen Sie für alle Verkäufe einen Steuerbeleg (NCF) aus?'), b('Emita comprobantes fiscales en todas sus ventas.', 'Issue tax receipts for all sales.', 'Stellen Sie für alle Verkäufe Steuerbelege aus.'), 'ncf'),
  q('gastos', b('¿Pide comprobante fiscal válido por sus compras y gastos?', 'Do you ask for a valid tax receipt for purchases and expenses?', 'Verlangen Sie für Einkäufe und Ausgaben einen gültigen Steuerbeleg?'), b('Exija comprobantes válidos; sin ellos el gasto no es deducible.', 'Require valid receipts; without them the expense is not deductible.', 'Verlangen Sie gültige Belege; ohne sie ist die Ausgabe nicht absetzbar.'), 'fiscal'),
  q('itbis', b('¿Presenta el ITBIS y los reportes de compras y ventas cada mes, aun sin operaciones?', 'Do you file ITBIS and the purchase and sales reports monthly, even with no activity?', 'Reichen Sie ITBIS (Umsatzsteuer) und die Ein- und Verkaufsmeldungen monatlich ein, auch ohne Geschäftstätigkeit?'), b('Póngase al día con sus declaraciones mensuales.', 'Catch up on your monthly returns.', 'Holen Sie Ihre monatlichen Erklärungen nach.'), 'regularizacion'),
  q('anual', b('¿Presentó la declaración jurada anual de renta del último año?', 'Did you file last year’s annual income tax return?', 'Haben Sie die Einkommensteuererklärung des letzten Jahres eingereicht?'), b('Presente la declaración anual pendiente.', 'File the pending annual return.', 'Reichen Sie die ausstehende Jahreserklärung ein.'), 'fiscal'),
  q('conciliacion', b('¿Concilia sus cuentas bancarias con la contabilidad?', 'Do you reconcile bank accounts against the books?', 'Gleichen Sie Ihre Bankkonten mit der Buchhaltung ab?'), b('Concilie sus cuentas cada mes.', 'Reconcile your accounts monthly.', 'Gleichen Sie Ihre Konten monatlich ab.'), 'fiscal'),
  q('deudas', b('¿Está libre de deudas, multas o acuerdos de pago atrasados con la DGII?', 'Are you free of debts, fines or overdue payment plans with DGII?', 'Sind Sie frei von Schulden, Bußgeldern oder überfälligen Ratenzahlungen bei der DGII?'), b('Regularice sus deudas con la DGII.', 'Regularize your DGII debts.', 'Begleichen Sie Ihre Schulden bei der DGII.'), 'fiscal'),
  q('respaldo', b('¿Conserva facturas y soportes de forma ordenada por el plazo legal?', 'Do you keep invoices and supporting documents in order for the legal period?', 'Bewahren Sie Rechnungen und Belege geordnet für die gesetzliche Frist auf?'), b('Organice y conserve sus soportes contables.', 'Organize and keep your accounting records.', 'Ordnen Sie Ihre Buchhaltungsbelege und bewahren Sie sie auf.'), 'fiscal'),
];

// ---------- compliance calendar ----------
// `due` says when it falls, for the list of coming dates: a day of the month, a working day of the month (Ley 87-01,
// art. 30), a fixed day of the year, or days after 31 December (for a year that closes then). `roll`: a non-working day moves it to the next working day (DGII, TSS).
const c = (when, text, who, service, due) => ({ when, text, who, service, due });
const calendar = [
  { title: b('Cada mes', 'Every month', 'Jeden Monat'), items: [
    c(b('Los 3 primeros días hábiles', 'First 3 business days', 'Die ersten 3 Werktage'), b('Pago de las cotizaciones de seguridad social de sus empleados.', 'Payment of your employees’ social security contributions.', 'Zahlung der Sozialversicherungsbeiträge Ihrer Mitarbeitenden.'), 'TSS', 'empleador', { workday: 3 }),
    c(b('Día 10', '10th', 'Am 10.'), b('Retenciones a asalariados (IR-3) y otras retenciones (IR-17).', 'Employee withholdings (IR-3) and other withholdings (IR-17).', 'Lohnsteuer der Angestellten (IR-3) und andere Einbehaltungen (IR-17).'), 'DGII', 'fiscal', { day: 10 }),
    c(b('Día 15', '15th', 'Am 15.'), b('Reportes de compras y ventas (formatos 606 y 607). Las empresas que pagan anticipos cada mes también los pagan en esta fecha.', 'Purchase and sales reports (formats 606 and 607). Companies that pay monthly income tax advances also pay them on this date.', 'Ein- und Verkaufsmeldungen (Formate 606 und 607). Unternehmen mit monatlichen Einkommensteuer-Vorauszahlungen zahlen auch diese an diesem Tag.'), 'DGII', 'fiscal', { day: 15 }),
    c(b('Día 20', '20th', 'Am 20.'), b('Declaración y pago del ITBIS (IT-1), aunque no haya tenido operaciones.', 'ITBIS return and payment (IT-1), even with no activity.', 'ITBIS-Erklärung und -Zahlung (IT-1), auch ohne Geschäftstätigkeit.'), 'DGII', 'fiscal', { day: 20 }),
  ] },
  { title: b('Cada año', 'Every year', 'Jedes Jahr'), items: [
    c(b('Enero', 'January', 'Januar'), b('Planilla de personal fijo ante el Ministerio de Trabajo.', 'Permanent staff roster filed with the Ministry of Labour.', 'Liste des festen Personals beim Arbeitsministerium.'), 'MT', 'empleador'),
    c(b('Hasta el 31 de marzo', 'By 31 March', 'Bis 31. März'), b('Declaración jurada de renta de personas físicas (IR-1).', 'Individual income tax return (IR-1).', 'Einkommensteuererklärung natürlicher Personen (IR-1).'), 'DGII', 'impuestos-personales', { date: '03-31' }),
    // Ley 30-26, art. 23 (new art. 314 of the Código Tributario), in force from fiscal year 2027. Read 2026-12-23:
    // https://presidencia.gob.do/sites/default/files/laws/2026-06/Ley%2030-26.pdf
    c(b('Meses 6, 9 y 12 del año fiscal, desde 2027', 'Months 6, 9 and 12 of the fiscal year, from 2027', 'Monate 6, 9 und 12 des Geschäftsjahres, ab 2027'), b('Anticipos del impuesto sobre la renta de las pequeñas empresas y las personas físicas: 50 %, 30 % y 20 % del impuesto del año anterior. Las microempresas quedan exentas; las medianas y grandes pagan cada mes (Ley 30-26).', 'Income tax advances for small companies and individuals: 50%, 30% and 20% of the previous year’s tax. Micro companies are exempt; medium and large ones pay monthly (Law 30-26).', 'Einkommensteuer-Vorauszahlungen kleiner Unternehmen und natürlicher Personen: 50 %, 30 % und 20 % der Steuer des Vorjahres. Kleinstunternehmen sind befreit; mittlere und große zahlen monatlich (Gesetz 30-26).'), 'DGII', 'fiscal'),
    c(b('120 días tras el cierre fiscal', '120 days after fiscal year end', '120 Tage nach Ende des Geschäftsjahres'), b('Declaración jurada de renta de sociedades (IR-2), impuesto a los activos y asamblea ordinaria anual que aprueba las cuentas.', 'Corporate income tax return (IR-2), asset tax and the annual ordinary meeting approving the accounts.', 'Körperschaftsteuererklärung (IR-2), Vermögensteuer und ordentliche Jahresversammlung, die den Abschluss genehmigt.'), 'DGII', 'actas', { afterYear: 120 }),
    c(b('90 a 120 días tras el cierre fiscal', '90 to 120 days after fiscal year end', '90 bis 120 Tage nach Ende des Geschäftsjahres'), b('Pago de la participación de los trabajadores en los beneficios, si hubo utilidades.', 'Payment of employee profit sharing, if there were profits.', 'Auszahlung der Gewinnbeteiligung an die Mitarbeitenden, wenn es Gewinne gab.'), 'MT', 'auditoria-laboral'),
    c(b('Hasta el 20 de diciembre', 'By 20 December', 'Bis 20. Dezember'), b('Pago del salario de Navidad.', 'Payment of the Christmas salary.', 'Zahlung des Weihnachtsgelds.'), 'MT', 'auditoria-laboral', { date: '12-20', roll: false }),
    c(b('Con la declaración anual', 'With the annual return', 'Mit der Jahreserklärung'), b('Actualización de la declaración de beneficiario final.', 'Update of the beneficial owner declaration.', 'Aktualisierung der Meldung des wirtschaftlich Berechtigten.'), 'DGII', 'beneficiario-final'),
  ] },
  { title: b('Cada varios años', 'Every few years', 'Alle paar Jahre'), items: [
    c(b('Cada 2 años', 'Every 2 years', 'Alle 2 Jahre'), b('Renovación del Registro Mercantil en la Cámara de Comercio.', 'Renewal of the Mercantile Registry at the Chamber of Commerce.', 'Erneuerung des Registro Mercantil bei der Handelskammer.'), 'CCP', 'cumplimiento'),
    c(b('Cada 10 años', 'Every 10 years', 'Alle 10 Jahre'), b('Renovación de marcas y nombres comerciales en ONAPI.', 'Renewal of trademarks and trade names at ONAPI.', 'Verlängerung von Marken und Handelsnamen bei ONAPI.'), 'ONAPI', 'marca-gestion'),
  ] },
];
// The coming dates from the calendar above, in order, from today (Santo Domingo day). Holidays: config/feriados.js.
function comingDates(today, count = 6) {
  const OFFICIAL = require('../config/feriados');
  const iso = (d) => d.toISOString().slice(0, 10);
  const plus = (day, n) => iso(new Date(Date.parse(`${day}T00:00:00Z`) + n * 864e5));
  const free = (day) => [0, 6].includes(new Date(`${day}T00:00:00Z`).getUTCDay()) || (OFFICIAL[day.slice(0, 4)] || []).includes(day);
  const roll = (day) => { while (free(day)) day = plus(day, 1); return day; };
  const out = [], y = Number(today.slice(0, 4)), m = Number(today.slice(5, 7));
  calendar.flatMap((g) => g.items).filter((i) => i.due).forEach((i) => {
    for (let k = 0; k < 14; k++) {
      const month = iso(new Date(Date.UTC(y, m - 1 + k, 1))).slice(0, 7);
      let day;
      if (i.due.afterYear) { day = plus(`${Number(month.slice(0, 4)) - 1}-12-31`, i.due.afterYear); if (!day.startsWith(month)) continue; } else if (i.due.date) { if (i.due.date.slice(0, 2) !== month.slice(5)) continue; day = `${month.slice(0, 4)}-${i.due.date}`; } else if (i.due.day) day = `${month}-${String(i.due.day).padStart(2, '0')}`;
      else { day = `${month}-01`; for (let left = i.due.workday; ; day = plus(day, 1)) if (!free(day) && --left === 0) break; }
      const at = i.due.roll === false ? day : roll(day);
      if (at >= today) { out.push({ ...i, date: at, moved: at !== day, left: Math.round((Date.parse(at) - Date.parse(today)) / 864e5) }); break; }
    }
  });
  return out.sort((a, b2) => a.date.localeCompare(b2.date)).slice(0, count);
}
const AGENCIES = {
  TSS: b('Tesorería de la Seguridad Social', 'Social Security Treasury', 'Tesorería de la Seguridad Social (Sozialversicherung)'),
  DGII: b('Dirección General de Impuestos Internos (impuestos)', 'Tax administration (Dirección General de Impuestos Internos)', 'Steuerbehörde (Dirección General de Impuestos Internos)'),
  MT: b('Ministerio de Trabajo', 'Ministry of Labour', 'Arbeitsministerium'),
  CCP: b('Cámara de Comercio y Producción (Registro Mercantil)', 'Chamber of Commerce (Mercantile Registry)', 'Handelskammer (Registro Mercantil)'),
  ONAPI: b('Oficina Nacional de la Propiedad Industrial (marcas y nombres)', 'National Industrial Property Office (trademarks and names)', 'Nationales Amt für gewerbliches Eigentum (Marken und Namen)'),
};
const SECTORS = ['Restaurante', 'Cafetería', 'Colmado', 'Salón de belleza', 'Constructora', 'Inmobiliaria', 'Consultoría', 'Tecnología', 'Transporte', 'Turismo', 'Boutique', 'Repostería', 'Limpieza', 'Fotografía', 'Gimnasio', 'Farmacia', 'Ferretería', 'Eventos'];

// ---------- severance (Código de Trabajo, arts. 76, 80, 177-180, 219) ----------
const DAYS_PER_MONTH = 23.83;
// People type dates as 10/01/2023 or 10-1-2023 (day first, as in the DR); the date picker sends 2023-01-10.
function isoDate(v) {
  const t = String(v || '').trim();
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t), y, mo, d;
  if (m) [y, mo, d] = [m[1], m[2], m[3]];
  else if ((m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(t))) [d, mo, y] = [m[1], m[2], m[3]];
  else return '';
  const iso = `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const dt = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(dt.getTime()) && dt.getUTCDate() === Number(d) && Number(y) > 1900 ? iso : '';
}
// Says which field is wrong and how to fix it, instead of one generic message.
function severanceErrors({ salario, inicio, fin }) {
  const errors = [];
  const s = require('./format').parseAmount(salario);
  if (!Number.isFinite(s) || s <= 0) errors.push({ field: 'salario', es: 'No pudimos leer el salario. Escriba solo el monto mensual, por ejemplo 45,000 o RD$45,000.00.', en: 'We could not read the salary. Enter just the monthly amount, for example 45,000 or RD$45,000.00.', de: 'Wir konnten das Gehalt nicht lesen. Geben Sie nur den Monatsbetrag ein, zum Beispiel 45,000 oder RD$45,000.00.' });
  else if (s > 1e8) errors.push({ field: 'salario', es: 'El salario es demasiado alto para esta calculadora. Revise que sea el monto de un mes.', en: 'The salary is too high for this calculator. Check that it is the amount for one month.', de: 'Das Gehalt ist für diesen Rechner zu hoch. Prüfen Sie, ob es der Betrag für einen Monat ist.' });
  const a = isoDate(inicio), z = isoDate(fin);
  if (!a) errors.push({ field: 'inicio', es: 'Indique la fecha de ingreso (día, mes y año), por ejemplo 10/01/2023.', en: 'Enter the start date (day, month and year), for example 10/01/2023.', de: 'Geben Sie das Eintrittsdatum ein (Tag, Monat und Jahr), zum Beispiel 10/01/2023.' });
  if (!z) errors.push({ field: 'fin', es: 'Indique la fecha de salida (día, mes y año), por ejemplo 15/03/2026.', en: 'Enter the end date (day, month and year), for example 15/03/2026.', de: 'Geben Sie das Austrittsdatum ein (Tag, Monat und Jahr), zum Beispiel 15/03/2026.' });
  if (a && z && z <= a) errors.push({ field: 'fin', es: 'La fecha de salida debe ser posterior a la de ingreso. Revise que no estén invertidas.', en: 'The end date must be after the start date. Check they are not swapped.', de: 'Das Austrittsdatum muss nach dem Eintrittsdatum liegen. Prüfen Sie, ob die Daten vertauscht sind.' });
  return errors;
}
// Art. 80: 6 days (3 to 6 months), 13 (6 months to a year), 21 per year (1 to 5 years), 23 per year (from 5). A part
// year counts only when it is MORE than three months. Where two brackets touch (exactly 6 months, 1 or 5 years)
// both apply and the higher one is taken (Principio VIII). Whole years served before the Code was enacted on
// 29 May 1992 count 15 days each (art. 80, last sentence).
const CODE_DATE = '1992-05-29';
function severanceDaysFor(t, inicio) {
  const partial = (m, d, over) => (m >= 6 ? 13 : m > 3 || (m === 3 && (d || !over)) ? 6 : 0);
  if (!t.years) return { days: partial(t.months, t.days, false), years: 0, rate: 0, before: 0, part: partial(t.months, t.days, false) };
  const rate = t.years >= 5 ? 23 : 21, part = partial(t.rest, t.days, true);
  const before = inicio && inicio < CODE_DATE ? Math.min(t.years, timeWorked(inicio, '1992-05-28').years) : 0;
  return { days: before * 15 + (t.years - before) * rate + part, years: t.years - before, rate, before, part };
}
// aviso: the employer gave the notice of art. 76 in time, so its value is not owed. vacaciones: the vacation of the
// last full year was not taken, so it is paid in full on top of the part year (art. 182).
function severance({ salario, inicio, fin, causa, aviso, vacaciones }) {
  const s = require('./format').parseAmount(salario);
  const a = isoDate(inicio), z = isoDate(fin);
  if (!Number.isFinite(s) || s <= 0 || s > 1e8 || !a || !z || z <= a) return null;
  const t = timeWorked(a, z), daily = s / DAYS_PER_MONTH, line = (key, days, more) => ({ key, days, amount: cents(days * daily), ...more });
  const withIndemnity = causa === 'desahucio' || causa === 'dimision', given = causa === 'desahucio' && aviso === 'si';
  const noticeDays = noticeDaysFor(t), ces = severanceDaysFor(t, a);
  const fullVacation = t.years >= 5 ? 18 : t.years >= 1 ? 14 : 0, part = vacationScale(t.rest, t.days);
  const vacDays = part + (vacaciones === 'si' ? fullVacation : 0);
  const year = Number(z.slice(0, 4)), xmas = christmas({ salario, inicio: a, fin: z }, year);
  const items = [
    line('preaviso', withIndemnity && !given ? noticeDays : 0),
    line('cesantia', withIndemnity ? ces.days : 0, { ces }),
    line('vacaciones', vacDays, { part, full: vacDays - part }),
    { key: 'navidad', days: null, amount: xmas.amount, months: xmas.months, year },
  ];
  const payBy = new Date(Date.parse(`${z}T00:00:00Z`) + 10 * 864e5).toISOString().slice(0, 10);
  return { ...t, time: timeText(t), daily: cents(daily), items, total: cents(items.reduce((n, i) => n + i.amount, 0)), fullVacation, fullVacationValue: cents(fullVacation * daily), given,
    noticeDays, noticeValue: cents(noticeDays * daily), cesantiaDays: ces.days, indemnity: cents(cents(noticeDays * daily) + cents(ces.days * daily)), sixMonths: cents(s * 6), payBy, capped: xmas.amount > CHRISTMAS_CAPS[CHRISTMAS_CAPS.length - 1].cap };
}

// ---------- Christmas salary (Código de Trabajo, arts. 219-222) ----------
// Art. 219: one twelfth of the ordinary salary earned in the calendar year, capped at five minimum salaries; paid by
// 20 December, pro rata when only part of the year was worked (art. 220). Ordinary salary: no overtime.
// The caps come from the minimum wages in config/cifras.js (CNS-01-2025), by company size, largest first.
const CHRISTMAS_CAPS = require('../config/cifras').WAGE.rows.slice(0, 4).map((r) => ({ what: r.what, wage: r.dop, cap: cents(r.dop * 5) }));
function christmasErrors({ salario, inicio, fin }) {
  const errors = [];
  const v = require('./format').parseAmount(salario);
  if (!Number.isFinite(v) || v <= 0) errors.push({ field: 'salario', es: 'No pudimos leer el salario. Escriba solo el monto mensual, por ejemplo 30,000.', en: 'We could not read the salary. Enter just the monthly amount, for example 30,000.', de: 'Wir konnten das Gehalt nicht lesen. Geben Sie nur den Monatsbetrag ein, zum Beispiel 30,000.' });
  else if (v > 1e8) errors.push({ field: 'salario', es: 'Revise que sea el salario de un mes.', en: 'Check that it is the salary for one month.', de: 'Prüfen Sie, ob es das Gehalt für einen Monat ist.' });
  if (inicio && !isoDate(inicio)) errors.push({ field: 'inicio', es: 'Escriba la fecha de ingreso como día/mes/año, por ejemplo 01/03/2026.', en: 'Enter the start date as day/month/year, for example 01/03/2026.', de: 'Geben Sie das Eintrittsdatum als Tag/Monat/Jahr ein, zum Beispiel 01/03/2026.' });
  if (fin && !isoDate(fin)) errors.push({ field: 'fin', es: 'Escriba la fecha de salida como día/mes/año, por ejemplo 30/09/2026.', en: 'Enter the end date as day/month/year, for example 30/09/2026.', de: 'Geben Sie das Austrittsdatum als Tag/Monat/Jahr ein, zum Beispiel 30/09/2026.' });
  if (inicio && fin && isoDate(inicio) && isoDate(fin) && isoDate(fin) < isoDate(inicio)) errors.push({ field: 'fin', es: 'La salida debe ser después del ingreso.', en: 'The end date must be after the start date.', de: 'Das Austrittsdatum muss nach dem Eintrittsdatum liegen.' });
  return errors;
}
function christmas({ salario, inicio, fin }, year) {
  const v = require('./format').parseAmount(salario);
  if (!Number.isFinite(v) || v <= 0 || v > 1e8) return null;
  const y0 = `${year}-01-01`, y1 = `${year}-12-31`, start = isoDate(inicio), end = isoDate(fin);
  const a = start > y0 ? start : y0, z = end && end < y1 ? end : y1;
  if (a > y1 || z < y0 || z < a) return { amount: 0, months: 0, earned: 0, full: false, year, a, z, caps: null };
  const exact = salaryMonths(a, z), amount = cents((v * exact) / 12);
  // The cap only matters above five of the lowest minimum wage; the sizes it bites for are shown, not guessed.
  const caps = amount > CHRISTMAS_CAPS[CHRISTMAS_CAPS.length - 1].cap ? CHRISTMAS_CAPS : null;
  return { amount, months: cents(exact), earned: cents(v * exact), full: a === y0 && z === y1, year, a, z, monthly: v, left: Boolean(end && end < y1), caps };
}

// ---------- property purchase costs ----------
// Transfer tax: 3% of the property's value (Ley 173-07 art. 7, amending Ley 288-04 art. 20), on the higher of the
// contract price and the DGII appraisal; the buyer pays it (DGII Normas 08-14 and 03-24).
const TRANSFER_RATE = 0.03;
function propertyErrors({ precio, tasacion }) {
  const errors = [], parse = require('./format').parseAmount;
  const p = parse(precio);
  if (!Number.isFinite(p) || p <= 0) errors.push({ field: 'precio', es: 'Escriba el precio de compra en pesos, por ejemplo 6,500,000.', en: 'Enter the purchase price in pesos, for example 6,500,000.', de: 'Geben Sie den Kaufpreis in Pesos ein, zum Beispiel 6,500,000.' });
  else if (p > 1e11) errors.push({ field: 'precio', es: 'Revise el precio: parece demasiado alto.', en: 'Check the price: it looks too high.', de: 'Prüfen Sie den Preis: Er scheint zu hoch.' });
  if (tasacion && !(parse(tasacion) > 0)) errors.push({ field: 'tasacion', es: 'Escriba la tasación en pesos, o deje el campo vacío si no la sabe.', en: 'Enter the appraisal in pesos, or leave it empty if you do not know it.', de: 'Geben Sie die Schätzung in Pesos ein oder lassen Sie das Feld leer, wenn Sie sie nicht kennen.' });
  return errors;
}
function propertyCosts({ precio, tasacion }) {
  const parse = require('./format').parseAmount, p = parse(precio), t = tasacion ? parse(tasacion) : NaN;
  if (!Number.isFinite(p) || p <= 0 || p > 1e11) return null;
  const base = Number.isFinite(t) && t > p ? t : p;
  return { price: p, appraisal: Number.isFinite(t) && t > 0 ? t : null, base, baseIsAppraisal: base !== p, tax: Math.round(base * TRANSFER_RATE * 100) / 100 };
}

// ---------- from abroad ----------
// What people abroad most often need, mapped to the firm's own services (their text and price come from there).
const ABROAD_TASKS = [
  { id: 'vender', name: b('Vender o comprar una casa, apartamento o solar', 'Sell or buy a house, apartment or plot', 'Haus, Wohnung oder Grundstück verkaufen oder kaufen'), services: ['compraventa', 'firma-desde-exterior'] },
  { id: 'herencia', name: b('Poner a mi nombre algo que heredé', 'Put an inheritance in my name', 'Ein Erbe auf meinen Namen umschreiben'), services: ['traspaso-inmueble-heredado', 'poder'] },
  { id: 'divorcio', name: b('Divorciarme', 'Get divorced', 'Mich scheiden lassen'), services: ['divorcio'] },
  { id: 'casarme', name: b('Casarme con alguien que está en el país', 'Marry someone who is in the DR', 'Jemanden heiraten, der in der Dominikanischen Republik ist'), services: ['matrimonio-por-poder'] },
  { id: 'hijos', name: b('Dar la nacionalidad dominicana a mis hijos nacidos fuera', 'Get Dominican nationality for my children born abroad', 'Die dominikanische Staatsangehörigkeit für meine im Ausland geborenen Kinder'), services: ['nacionalidad-descendencia'] },
  { id: 'propiedad', name: b('Cuidar mi propiedad o cobrar el alquiler', 'Look after my property or collect the rent', 'Meine Immobilie verwalten oder die Miete einziehen'), services: ['admin-propiedad', 'poder'] },
  { id: 'pension', name: b('Cobrar la pensión alimenticia de mis hijos', 'Collect child support', 'Kindesunterhalt eintreiben'), services: ['pension-exterior'] },
  { id: 'documentos', name: b('Sacar o apostillar actas, títulos y documentos dominicanos', 'Get or apostille Dominican certificates and documents', 'Dominikanische Urkunden und Dokumente beschaffen oder apostillieren'), services: ['apostilla', 'copias-expedientes'] },
  { id: 'licencia', name: b('Renovar licencia o hacer gestiones del vehículo', 'Renew a licence or handle vehicle paperwork', 'Führerschein verlängern oder Fahrzeugangelegenheiten erledigen'), services: ['licencia-conducir'] },
  { id: 'cedula', name: b('Cédula o pasaporte dominicano', 'Dominican ID card or passport', 'Dominikanische Cédula oder Reisepass'), services: ['cedula-pasaporte'], inPerson: true },
  { id: 'testamento', name: b('Hacer o usar un testamento con bienes en el país', 'Make or use a will with property in the DR', 'Ein Testament mit Vermögen in der Dominikanischen Republik errichten oder vollziehen'), services: ['testamento-extranjero'], will: true },
  { id: 'otro', name: b('Otra cosa', 'Something else', 'Etwas anderes'), services: ['consulta-inicial', 'poder'] },
];
// How a power signed before a notary abroad becomes valid here. The DR is party to the Hague Apostille Convention;
// the foreign ministry's Carta de Servicios 2026 (mirex.gob.do, read 2026-12-23) says an apostille works with every
// party except Austria, Belgium and Germany, so for those three it still takes consular legalization. The Netherlands
// withdrew its objection in 2017. Canada joined on 11 January 2024. HCCH also shows Austria's objection as withdrawn
// (2023) and Belgium's as being withdrawn: move them once the Dominican side says so; the consulate always works.
const ABROAD_COUNTRIES = [
  { id: 'us', name: b('Estados Unidos', 'United States', 'USA'), way: 'apostille' },
  { id: 'pr', name: b('Puerto Rico', 'Puerto Rico', 'Puerto Rico'), way: 'apostille' },
  { id: 'es', name: b('España', 'Spain', 'Spanien'), way: 'apostille' },
  { id: 'it', name: b('Italia', 'Italy', 'Italien'), way: 'apostille' },
  { id: 'fr', name: b('Francia', 'France', 'Frankreich'), way: 'apostille' },
  { id: 'ca', name: b('Canadá', 'Canada', 'Kanada'), way: 'apostille' },
  { id: 'ch', name: b('Suiza', 'Switzerland', 'Schweiz'), way: 'apostille' },
  { id: 'de', name: b('Alemania', 'Germany', 'Deutschland'), way: 'legalize' },
  { id: 'at', name: b('Austria', 'Austria', 'Österreich'), way: 'legalize' },
  { id: 'be', name: b('Bélgica', 'Belgium', 'Belgien'), way: 'legalize' },
  { id: 'nl', name: b('Países Bajos', 'Netherlands', 'Niederlande'), way: 'apostille' },
  { id: 'otro', name: b('Otro país', 'Another country', 'Anderes Land'), way: 'check' },
];

// ---------- overtime (Código de Trabajo, arts. 147 and 203) ----------
// Normal week: at most 44 hours (art. 147). Hours beyond it, up to 68 in the week, are paid at least 35% more;
// hours beyond 68, at least 100% more (art. 203). Hourly rate: daily salary (monthly / 23.83) / 8.
const WEEK_HOURS = 44, OVERTIME_CAP = 68;
function overtimeErrors({ salario, horas }) {
  const errors = [], s = require('./format').parseAmount(salario), h = Number(String(horas || '').replace(',', '.'));
  if (!Number.isFinite(s) || s <= 0) errors.push({ field: 'salario', es: 'Escriba el salario mensual, por ejemplo 30,000.', en: 'Enter the monthly salary, for example 30,000.', de: 'Geben Sie das Monatsgehalt ein, zum Beispiel 30,000.' });
  else if (s > 1e8) errors.push({ field: 'salario', es: 'Revise que sea el salario de un mes.', en: 'Check that it is the salary for one month.', de: 'Prüfen Sie, ob es das Gehalt für einen Monat ist.' });
  if (!Number.isFinite(h) || h <= 0 || h > 168) errors.push({ field: 'horas', es: 'Escriba cuántas horas trabajó en total en una semana, por ejemplo 52.', en: 'Enter how many hours you worked in total in one week, for example 52.', de: 'Geben Sie ein, wie viele Stunden Sie insgesamt in einer Woche gearbeitet haben, zum Beispiel 52.' });
  return errors;
}
function overtime({ salario, horas, semanas }) {
  const s = require('./format').parseAmount(salario), h = Number(String(horas || '').replace(',', '.'));
  const w = Math.max(1, Math.min(104, parseInt(semanas, 10) || 1));
  if (!Number.isFinite(s) || s <= 0 || s > 1e8 || !Number.isFinite(h) || h <= 0 || h > 168) return null;
  const r = (n) => Math.round(n * 100) / 100;
  const hourly = s / DAYS_PER_MONTH / 8;
  const at35 = Math.max(0, Math.min(h, OVERTIME_CAP) - WEEK_HOURS), at100 = Math.max(0, h - OVERTIME_CAP);
  const pay35 = r(at35 * hourly * 1.35), pay100 = r(at100 * hourly * 2), week = r(pay35 + pay100); // the lines shown add up
  return { pay35, pay100, hourly: r(hourly), rate35: r(hourly * 1.35), rate100: r(hourly * 2), hours: h, at35: r(at35), at100: r(at100), week, weeks: w, total: r(week * w) };
}

// ---------- profit-sharing bonus (Código de Trabajo, arts. 223 and 224) ----------
// 10% of the company's net yearly profit goes to workers on open-ended contracts. Each worker's share cannot
// exceed 45 days of ordinary salary with under three years of service, or 60 days from three years (art. 223).
// Paid 90 to 120 days after the fiscal year closes (art. 224). The share itself depends on the company's profit
// and is not computed here: only the legal maximum. Whoever worked only part of the fiscal year takes part in
// proportion to the salary of the time worked (art. 223, last sentence).
function bonusErrors({ salario, inicio, cierre }) {
  const errors = [], s = require('./format').parseAmount(salario);
  if (!Number.isFinite(s) || s <= 0) errors.push({ field: 'salario', es: 'Escriba el salario mensual, por ejemplo 30,000.', en: 'Enter the monthly salary, for example 30,000.', de: 'Geben Sie das Monatsgehalt ein, zum Beispiel 30,000.' });
  else if (s > 1e8) errors.push({ field: 'salario', es: 'Revise que sea el salario de un mes.', en: 'Check that it is the salary for one month.', de: 'Prüfen Sie, ob es das Gehalt für einen Monat ist.' });
  if (!isoDate(inicio)) errors.push({ field: 'inicio', es: 'Indique la fecha de ingreso, por ejemplo 10/01/2023.', en: 'Enter the start date, for example 10/01/2023.', de: 'Geben Sie das Eintrittsdatum ein, zum Beispiel 10/01/2023.' });
  const a = isoDate(inicio), z = isoDate(cierre), next = z && a ? `31/12/${a.slice(0, 4)}` : '';
  if (cierre && !z) errors.push({ field: 'cierre', es: 'Escriba el cierre del año fiscal como día/mes/año, por ejemplo 31/12/2025.', en: 'Enter the fiscal year end as day/month/year, for example 31/12/2025.', de: 'Geben Sie das Ende des Geschäftsjahres als Tag/Monat/Jahr ein, zum Beispiel 31/12/2025.' });
  else if (a && z && z <= a) errors.push({ field: 'cierre', es: `Ese año fiscal cerró antes de que usted entrara: por él no le toca bonificación. El primero suyo cierra el ${next}, si la empresa cierra en diciembre.`, en: `That fiscal year closed before you started, so no bonus is due for it. Your first one closes on ${next}, if the company closes in December.`, de: `Dieses Geschäftsjahr endete vor Ihrem Eintritt; dafür steht Ihnen keine Gewinnbeteiligung zu. Ihr erstes endet am ${next}, wenn das Unternehmen im Dezember abschließt.` });
  return errors;
}
function bonusCap({ salario, inicio, cierre }) {
  const s = require('./format').parseAmount(salario), a = isoDate(inicio), z = isoDate(cierre);
  if (!Number.isFinite(s) || s <= 0 || s > 1e8 || !a || !z || z <= a) return null;
  const t = timeWorked(a, z), Z = new Date(`${z}T00:00:00Z`);
  const days = t.years >= 3 ? 60 : 45, daily = s / DAYS_PER_MONTH, cap = cents(days * daily);
  const add = (n) => { const d = new Date(Z); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  // The fiscal year is the twelve months that end on the closing date.
  const F = new Date(Z); F.setUTCDate(F.getUTCDate() + 1); F.setUTCFullYear(F.getUTCFullYear() - 1);
  const partYear = a > F.toISOString().slice(0, 10), worked = partYear ? Math.min(12, salaryMonths(a, z)) : 12;
  return { months: t.months, years: t.years, days, daily: cents(daily), cap, partYear, worked: cents(worked), share: partYear ? cents((days * daily * worked) / 12) : cap, from: add(90), to: add(120), cierre: z };
}

// ---------- severance by years of service (one page per common question) ----------
// Notice (art. 76) and severance (art. 80) for whole years, when the employer ends the contract without cause.
const SEVERANCE_YEARS = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20];
const SEVERANCE_SALARIES = [20000, 30000, 45000, 60000];
function severanceByYears(years) {
  const preaviso = 28 /* after the year, art. 76 */, cesantia = years * (years >= 5 ? 23 : 21), vacaciones = years >= 5 ? 18 : 14;
  const r = (n) => Math.round(n * 100) / 100;
  return { years, preaviso, cesantia, vacaciones, rows: SEVERANCE_SALARIES.map((s) => { const d = s / DAYS_PER_MONTH; return { salary: s, daily: r(d), preaviso: r(preaviso * d), cesantia: r(cesantia * d), total: r((preaviso + cesantia) * d) }; }) };
}

// ---------- search titles, related tools and visible common questions ----------
// The <title> people see in search results, phrased the way they search. {y} is the current year.
const SEO_TITLES = {
  'prestaciones-laborales': b('Calculadora de prestaciones laborales {y} en RD', 'Dominican severance calculator {y}: notice and cesantía', 'Abfindungsrechner Dominikanische Republik {y}: Kündigungsfrist und cesantía'),
  'salario-de-navidad': b('Calculadora de regalía pascual {y} (salario de Navidad)', 'Christmas salary (regalía) calculator {y}, Dominican Republic', 'Weihnachtsgeld-Rechner (regalía) {y}, Dominikanische Republik'),
  'vacaciones-preaviso': b('Cuántos días de vacaciones y preaviso me tocan (RD)', 'Vacation days and notice in the Dominican Republic', 'Urlaubstage und Kündigungsfrist in der Dominikanischen Republik'),
  'costos-compra-inmueble': b('Impuesto de transferencia inmobiliaria 3 %: calculadora {y}', 'Dominican property transfer tax (3%): calculator {y}', 'Grunderwerbsteuer Dominikanische Republik (3 %): Rechner {y}'),
  'horas-extra': b('Calculadora de horas extra en República Dominicana {y}', 'Overtime calculator, Dominican Republic {y}', 'Überstundenrechner Dominikanische Republik {y}'),
  'bonificacion': b('Calculadora de bonificación {y}: cuánto me toca (RD)', 'Profit-sharing bonus calculator {y}, Dominican Republic', 'Rechner Gewinnbeteiligung {y}, Dominikanische Republik'),
  'plazos-para-reclamar': b('Plazo para reclamar prestaciones, despido o accidente (RD)', 'Deadline to claim severance, dismissal or an accident (DR)', 'Frist für Abfindung, Kündigung oder Unfall (Dominikanische Republik)'),
  'requisitos-tramites': b('Requisitos para pasaporte, cédula, actas y apostilla {y}', 'Requirements for passport, ID, certificates, apostille {y}', 'Voraussetzungen für Reisepass, Cédula, Urkunden, Apostille {y}'),
  'quien-hereda': b('¿Quién hereda en República Dominicana? Orden de herederos', 'Who inherits in the Dominican Republic? Order of heirs', 'Wer erbt in der Dominikanischen Republik? Die Erbfolge'),
  'pension-alimentaria': b('Pensión alimentaria en RD: cómo pedirla o cobrarla', 'Child support in the DR: how to ask and what if unpaid', 'Kindesunterhalt in der Dominikanischen Republik: beantragen und eintreiben'),
};
const seoTitle = (id, year) => { const t = SEO_TITLES[id]; return t && Object.fromEntries(Object.entries(t).map(([k, v]) => [k, v.replace('{y}', year)])); };

// Where a visitor usually goes next: two or three related tools and the service that does it for them.
const RELATED = {
  'prestaciones-laborales': { tools: ['plazos-para-reclamar', 'vacaciones-preaviso', 'horas-extra', 'bonificacion'], service: 'prestaciones-reclamo' },
  'salario-de-navidad': { tools: ['prestaciones-laborales', 'bonificacion', 'cartas'], service: 'prestaciones-reclamo' },
  'vacaciones-preaviso': { tools: ['prestaciones-laborales', 'cartas', 'plazos-para-reclamar'], service: 'despido-revision' },
  'horas-extra': { tools: ['prestaciones-laborales', 'plazos-para-reclamar', 'revisar-contrato-trabajo'], service: 'bonificacion' },
  'bonificacion': { tools: ['salario-de-navidad', 'prestaciones-laborales', 'horas-extra'], service: 'bonificacion' },
  'plazos-para-reclamar': { tools: ['prestaciones-laborales', 'horas-extra'], service: 'despido-revision' },
  'revisar-contrato-trabajo': { tools: ['vacaciones-preaviso', 'horas-extra'], service: 'contrato-empleado' },
  'cartas': { tools: ['prestaciones-laborales', 'salario-de-navidad', 'revisar-alquiler'], service: 'cartas-laborales' },
  'costos-compra-inmueble': { tools: ['desde-el-exterior', 'quien-hereda'], service: 'compraventa' },
  'revisar-alquiler': { tools: ['cartas', 'costos-compra-inmueble'], service: 'alquiler' },
  'desde-el-exterior': { tools: ['requisitos-tramites', 'costos-compra-inmueble', 'quien-hereda'], service: 'poder' },
  'quien-hereda': { tools: ['plan-patrimonial', 'desde-el-exterior'], service: 'sucesion' },
  'plan-patrimonial': { tools: ['quien-hereda'], service: 'testamento' },
  'pension-alimentaria': { tools: ['plazos-para-reclamar'], service: 'hijos' },
  'requisitos-tramites': { tools: ['desde-el-exterior'], service: 'apostilla' },
  'tipo-de-empresa': { tools: ['requisitos-constitucion', 'nombre-empresa', 'clase-marca'], service: 'srl' },
  'requisitos-constitucion': { tools: ['tipo-de-empresa', 'nombre-empresa', 'clase-marca'], service: 'srl' },
  'nombre-empresa': { tools: ['clase-marca', 'requisitos-constitucion'], service: 'busqueda-marca' },
  'clase-marca': { tools: ['nombre-empresa'], service: 'marca' },
  'registro-empleador': { tools: ['calendario-cumplimiento', 'revisar-contrato-trabajo'], service: 'empleador' },
  'calendario-cumplimiento': { tools: ['salud-empresa', 'salud-contable'], service: 'cumplimiento' },
};

// Shown on the page as plain questions and answers, and marked up as FAQPage only there. Every answer cites
// the rule it rests on; figures come from the same articles the calculators use.
const f = (q, a) => ({ q, a });
const FAQS = {
  'prestaciones-laborales': [
    f(b('¿Cómo se calculan las prestaciones laborales?', 'How is severance worked out?', 'Wie werden die Abfindungsansprüche berechnet?'), b('Se saca el salario diario (salario mensual entre 23.83) y se multiplica por los días que fija el Código de Trabajo: preaviso (art. 76), auxilio de cesantía (art. 80), vacaciones no disfrutadas (arts. 177 a 182) y salario de Navidad proporcional (art. 219).', 'Take the daily salary (monthly salary divided by 23.83) and multiply it by the days the Labour Code sets: notice (art. 76), severance (art. 80), untaken vacation (arts. 177 to 182) and pro-rata Christmas salary (art. 219).', 'Man nimmt das Tagesgehalt (Monatsgehalt geteilt durch 23,83) und multipliziert es mit den Tagen, die der Código de Trabajo festlegt: Kündigungsfrist (preaviso, Art. 76), Abfindung (cesantía, Art. 80), nicht genommener Urlaub (Art. 177 bis 182) und anteiliges Weihnachtsgeld (Art. 219).')),
    f(b('¿Cuántos días de cesantía me tocan?', 'How many days of severance do I get?', 'Wie viele Tage Abfindung (cesantía) stehen mir zu?'), b('Según el artículo 80: 6 días de salario si trabajó de 3 a 6 meses; 13 días de 6 meses a un año; 21 días por cada año de 1 a 5 años; y 23 días por cada año si trabajó 5 años o más. Lo que pase del último año completo se suma si es de más de tres meses: 6 o 13 días.', 'Under article 80: 6 days of salary for 3 to 6 months of work; 13 days for 6 months to a year; 21 days per year from 1 to 5 years; and 23 days per year for 5 years or more. Time beyond the last full year adds 6 or 13 days if it is over three months.', 'Nach Artikel 80: 6 Tagesgehälter bei 3 bis 6 Monaten Beschäftigung; 13 Tage bei 6 Monaten bis einem Jahr; 21 Tage pro Jahr bei 1 bis 5 Jahren; und 23 Tage pro Jahr ab 5 Jahren. Die Zeit nach dem letzten vollen Jahr bringt 6 oder 13 Tage dazu, wenn sie mehr als drei Monate beträgt.')),
    f(b('¿Me toca preaviso y cesantía si renuncio?', 'Do I get notice and severance if I resign?', 'Bekomme ich Kündigungsfrist und Abfindung, wenn ich selbst kündige?'), b('No. Se pagan cuando el empleador termina el contrato sin alegar causa (desahucio) o cuando el trabajador se va por una falta del empleador y la prueba (dimisión justificada). Si renuncia por decisión propia, le corresponden las vacaciones no tomadas y el salario de Navidad proporcional.', 'No. They are paid when the employer ends the contract without stating a cause (desahucio) or when the worker leaves because of the employer’s fault and proves it (justified resignation). If you resign by choice, you are owed untaken vacation and the pro-rata Christmas salary.', 'Nein. Sie werden gezahlt, wenn der Arbeitgeber den Vertrag ohne Angabe von Gründen beendet (desahucio) oder wenn der Arbeitnehmer wegen eines Fehlverhaltens des Arbeitgebers geht und dies beweist (berechtigte Eigenkündigung, dimisión). Wenn Sie aus eigenem Entschluss kündigen, stehen Ihnen der nicht genommene Urlaub und das anteilige Weihnachtsgeld zu.')),
    f(b('¿En cuánto tiempo deben pagarme?', 'How soon must I be paid?', 'Wie schnell muss gezahlt werden?'), b('El preaviso y la cesantía se pagan dentro de los diez días siguientes a la terminación. Si el empleador se atrasa, debe además un día de salario por cada día de retraso (art. 86 del Código de Trabajo).', 'Notice and severance pay are due within ten days of the end of the contract. If the employer is late, it also owes one day of salary for each day of delay (Labour Code art. 86).', 'Kündigungsfrist und Abfindung sind innerhalb von zehn Tagen nach Vertragsende fällig. Zahlt der Arbeitgeber zu spät, schuldet er zusätzlich ein Tagesgehalt für jeden Verzugstag (Código de Trabajo, Art. 86).')),
    f(b('¿Hasta cuándo puedo reclamar?', 'How long do I have to claim?', 'Bis wann kann ich Ansprüche geltend machen?'), b('Las acciones por despido, dimisión o desahucio prescriben a los dos meses (art. 702 del Código de Trabajo). Vea su fecha exacta con la herramienta de plazos.', 'Claims for dismissal, justified resignation or desahucio expire after two months (Labour Code art. 702). See your exact date with the deadlines tool.', 'Ansprüche wegen Entlassung, berechtigter Eigenkündigung oder desahucio verjähren nach zwei Monaten (Código de Trabajo, Art. 702). Ihr genaues Datum zeigt Ihnen das Fristen-Tool.')),
  ],
  'salario-de-navidad': [
    f(b('¿Cuánto es la regalía pascual?', 'How much is the Christmas salary?', 'Wie hoch ist das Weihnachtsgeld?'), b('La duodécima parte del salario ordinario que ganó en el año (art. 219 del Código de Trabajo). Si trabajó el año completo con el mismo sueldo, equivale a un mes de salario. No se cuentan las horas extra.', 'One twelfth of the ordinary salary earned in the year (Labour Code art. 219). If you worked the whole year on the same pay, it equals one month’s salary. Overtime does not count.', 'Ein Zwölftel des im Jahr verdienten regulären Gehalts (Código de Trabajo, Art. 219). Wenn Sie das ganze Jahr zum selben Gehalt gearbeitet haben, entspricht es einem Monatsgehalt. Überstunden zählen nicht.')),
    f(b('¿Hasta cuándo deben pagar el doble sueldo?', 'When is the double pay due?', 'Bis wann muss das doppelte Gehalt gezahlt werden?'), b('A más tardar el 20 de diciembre, aunque el contrato haya terminado antes (art. 220).', 'By 20 December at the latest, even if the contract ended earlier (art. 220).', 'Spätestens bis zum 20. Dezember, auch wenn der Vertrag früher endete (Art. 220).')),
    f(b('¿Me toca si renuncié o me despidieron antes de diciembre?', 'Am I owed it if I resigned or was dismissed before December?', 'Steht es mir zu, wenn ich vor Dezember gekündigt habe oder entlassen wurde?'), b('Sí. Si el contrato terminó antes de la fecha de pago, le corresponde la parte proporcional a lo trabajado en el año (art. 220), sea cual sea la forma de terminación.', 'Yes. If the contract ended before the payment date, you are owed the share for the time worked in the year (art. 220), however the contract ended.', 'Ja. Endete der Vertrag vor dem Zahltermin, steht Ihnen der Anteil für die im Jahr gearbeitete Zeit zu (Art. 220), egal wie der Vertrag endete.')),
    f(b('¿Le descuentan impuestos a la regalía?', 'Is tax deducted from it?', 'Werden davon Steuern abgezogen?'), b('La DGII considera exenta del impuesto sobre la renta la parte que no supera la duodécima parte del salario ordinario anual. Además, no se puede embargar ni ceder (art. 222).', 'The DGII treats the part up to one twelfth of the yearly ordinary salary as exempt from income tax. It also cannot be seized or assigned (art. 222).', 'Die DGII behandelt den Teil bis zu einem Zwölftel des regulären Jahresgehalts als einkommensteuerfrei. Außerdem kann es weder gepfändet noch abgetreten werden (Art. 222).')),
  ],
  'vacaciones-preaviso': [
    f(b('¿Cuántos días de vacaciones me tocan?', 'How many vacation days do I get?', 'Wie viele Urlaubstage stehen mir zu?'), b('14 días laborables pagados por cada año de trabajo, y 18 días a partir de los 5 años (art. 177). Con menos de un año, si pasa de 5 meses le toca una parte proporcional: de 6 a 12 días (art. 180).', '14 paid working days for each year of work, and 18 days from 5 years (art. 177). Under a year, once past 5 months you get a pro-rata share: 6 to 12 days (art. 180).', '14 bezahlte Arbeitstage pro Arbeitsjahr und 18 Tage ab 5 Jahren (Art. 177). Bei weniger als einem Jahr steht Ihnen nach mehr als 5 Monaten ein anteiliger Urlaub zu: 6 bis 12 Tage (Art. 180).')),
    f(b('¿Cuánto preaviso debo dar si renuncio?', 'How much notice must I give if I resign?', 'Welche Kündigungsfrist muss ich einhalten, wenn ich selbst kündige?'), b('7 días si trabajó de 3 a 6 meses, 14 días de 6 meses a un año y 28 días después de un año (art. 76). Quien no lo da debe su valor en salario (art. 79).', '7 days for 3 to 6 months of work, 14 days for 6 months to a year and 28 days after a year (art. 76). Whoever skips it owes its value in salary (art. 79).', '7 Tage bei 3 bis 6 Monaten Beschäftigung, 14 Tage bei 6 Monaten bis einem Jahr und 28 Tage nach einem Jahr (Art. 76). Wer sie nicht einhält, schuldet ihren Wert in Lohn (Art. 79).')),
    f(b('¿Me pagan las vacaciones que no tomé?', 'Is untaken vacation paid?', 'Wird nicht genommener Urlaub ausgezahlt?'), b('Sí. Al terminar el contrato, por cualquier causa, las vacaciones no disfrutadas se pagan en dinero (art. 182).', 'Yes. When the contract ends, for any reason, untaken vacation is paid in money (art. 182).', 'Ja. Endet der Vertrag, egal aus welchem Grund, wird nicht genommener Urlaub in Geld ausgezahlt (Art. 182).')),
  ],
  'horas-extra': [
    f(b('¿Cómo se pagan las horas extra en República Dominicana?', 'How is overtime paid in the Dominican Republic?', 'Wie werden Überstunden in der Dominikanischen Republik bezahlt?'), b('La jornada normal no puede pasar de 44 horas a la semana (art. 147). Las horas por encima de ella, hasta 68 en la semana, se pagan con un aumento de al menos 35 % sobre la hora normal; las que pasan de 68, con al menos el doble (art. 203).', 'The normal working week cannot exceed 44 hours (art. 147). Hours above it, up to 68 in the week, are paid at least 35% more than the normal hourly rate; hours beyond 68, at least double (art. 203).', 'Die normale Arbeitswoche darf 44 Stunden nicht überschreiten (Art. 147). Stunden darüber, bis 68 pro Woche, werden mit mindestens 35 % Zuschlag auf den normalen Stundenlohn bezahlt; Stunden über 68 mindestens doppelt (Art. 203).')),
    f(b('¿Cómo saco el valor de mi hora normal?', 'How do I work out my normal hourly rate?', 'Wie berechne ich meinen normalen Stundenlohn?'), b('Divida el salario mensual entre 23.83 para obtener el salario diario, y ese resultado entre 8 horas. Con RD$30,000 al mes, la hora normal es unos RD$157.36 y la hora extra con 35 %, unos RD$212.44.', 'Divide the monthly salary by 23.83 to get the daily salary, and that by 8 hours. On RD$30,000 a month, the normal hour is about RD$157.36 and an overtime hour at 35%, about RD$212.44.', 'Teilen Sie das Monatsgehalt durch 23,83, um das Tagesgehalt zu erhalten, und dieses durch 8 Stunden. Bei RD$30,000 im Monat beträgt die normale Stunde etwa RD$157.36 und eine Überstunde mit 35 % etwa RD$212.44.')),
    f(b('¿Hasta cuándo puedo reclamar horas extra no pagadas?', 'How long can I claim unpaid overtime?', 'Bis wann kann ich unbezahlte Überstunden einfordern?'), b('Un mes, contado desde el día siguiente a la terminación del contrato, y solo por las horas del último año (arts. 701 y 704 del Código de Trabajo). Es un plazo muy corto: no lo deje pasar.', 'One month, counted from the day after the contract ends, and only for hours in the last year (Labour Code arts. 701 and 704). It is a very short deadline: do not let it pass.', 'Einen Monat ab dem Tag nach dem Vertragsende und nur für Stunden des letzten Jahres (Código de Trabajo, Art. 701 und 704). Die Frist ist sehr kurz: Lassen Sie sie nicht verstreichen.')),
  ],
  'bonificacion': [
    f(b('¿Qué es la bonificación?', 'What is the bonus (bonificación)?', 'Was ist die bonificación (Gewinnbeteiligung)?'), b('Es la participación de los trabajadores en los beneficios de la empresa: el 10 % de las utilidades netas del año se reparte entre los trabajadores por tiempo indefinido (art. 223 del Código de Trabajo). Si la empresa no tuvo beneficios, no hay bonificación. No están obligadas las zonas francas, las empresas agrícolas con capital de hasta un millón de pesos ni, en sus primeros tres años, las agrícolas, industriales, forestales y mineras (art. 226).', 'It is the workers’ share of the company’s profits: 10% of the year’s net profit is shared among workers on open-ended contracts (Labour Code art. 223). If the company made no profit, there is no bonus. Free-zone companies, farms with capital up to one million pesos and, in their first three years, farming, industrial, forestry and mining companies are exempt (art. 226).', 'Es ist die Beteiligung der Arbeitnehmer am Gewinn des Unternehmens: 10 % des Jahresnettogewinns werden unter den unbefristet Beschäftigten aufgeteilt (Código de Trabajo, Art. 223). Hat das Unternehmen keinen Gewinn gemacht, gibt es keine bonificación. Befreit sind Unternehmen in Freihandelszonen, Agrarbetriebe mit einem Kapital bis zu einer Million Pesos und, in den ersten drei Jahren, Agrar-, Industrie-, Forst- und Bergbaubetriebe (Art. 226).')),
    f(b('¿Cuánto es lo máximo que me pueden dar?', 'What is the most I can get?', 'Wie viel kann ich höchstens bekommen?'), b('Hasta 45 días de salario ordinario si tiene menos de tres años en la empresa, y hasta 60 días si tiene tres años o más (art. 223).', 'Up to 45 days of ordinary salary with under three years at the company, and up to 60 days with three years or more (art. 223).', 'Bis zu 45 Tagesgehälter bei weniger als drei Jahren im Unternehmen und bis zu 60 Tage ab drei Jahren (Art. 223).')),
    f(b('¿Cuándo se paga la bonificación?', 'When is the bonus paid?', 'Wann wird die bonificación gezahlt?'), b('Entre 90 y 120 días después del cierre del año fiscal de la empresa (art. 224). Si la empresa cierra el 31 de diciembre, entre finales de marzo y finales de abril.', 'Between 90 and 120 days after the company’s fiscal year closes (art. 224). If it closes on 31 December, between late March and late April.', 'Zwischen 90 und 120 Tagen nach Ende des Geschäftsjahres des Unternehmens (Art. 224). Endet es am 31. Dezember, also zwischen Ende März und Ende April.')),
  ],
  'costos-compra-inmueble': [
    f(b('¿Cuánto es el impuesto de transferencia inmobiliaria?', 'How much is the property transfer tax?', 'Wie hoch ist die Grunderwerbsteuer?'), b('El 3 % del valor del inmueble (Ley 173-07, artículo 7, que modifica el artículo 20 de la Ley 288-04). Se calcula sobre el valor mayor entre el precio del contrato y la tasación de la DGII.', '3% of the property’s value (Law 173-07, article 7, amending article 20 of Law 288-04). It is worked out on the higher of the contract price and the DGII appraisal.', '3 % des Immobilienwerts (Gesetz 173-07, Artikel 7, zur Änderung von Artikel 20 des Gesetzes 288-04). Grundlage ist der höhere Wert aus Vertragspreis und Schätzung der DGII.')),
    f(b('¿Quién paga el impuesto de transferencia, el comprador o el vendedor?', 'Who pays the transfer tax, buyer or seller?', 'Wer zahlt die Grunderwerbsteuer, Käufer oder Verkäufer?'), b('El comprador, según las normas de la DGII (Normas Generales 08-14 y 03-24).', 'The buyer, under the DGII rules (General Rules 08-14 and 03-24).', 'Der Käufer, nach den Vorschriften der DGII (Normas Generales 08-14 und 03-24).')),
    f(b('¿Pongo un precio menor en el contrato para pagar menos?', 'Can I write a lower price in the contract to pay less?', 'Kann ich einen niedrigeren Preis in den Vertrag schreiben, um weniger zu zahlen?'), b('No le sirve: el impuesto se calcula sobre la tasación de la DGII cuando es mayor que el precio declarado.', 'It does not help: the tax is worked out on the DGII appraisal when it is higher than the stated price.', 'Das hilft nicht: Die Steuer wird nach der Schätzung der DGII berechnet, wenn diese höher ist als der angegebene Preis.')),
  ],
  'plazos-para-reclamar': [
    f(b('¿Cuánto tiempo tengo para reclamar un despido?', 'How long do I have to challenge a dismissal?', 'Wie lange habe ich Zeit, gegen eine Entlassung vorzugehen?'), b('Dos meses, contados desde el día siguiente a la terminación del contrato (art. 702 del Código de Trabajo).', 'Two months, counted from the day after the contract ended (Labour Code art. 702).', 'Zwei Monate ab dem Tag nach dem Vertragsende (Código de Trabajo, Art. 702).')),
    f(b('¿Y para otros reclamos de trabajo, como vacaciones o regalía?', 'And for other work claims, like vacation or Christmas pay?', 'Und für andere Ansprüche aus dem Arbeitsverhältnis, etwa Urlaub oder Weihnachtsgeld?'), b('Tres meses desde el día siguiente a la terminación (art. 703). Las horas extra, un mes, contado igual (arts. 701 y 704).', 'Three months from the day after the contract ended (art. 703). Overtime, one month, counted the same way (arts. 701 and 704).', 'Drei Monate ab dem Tag nach dem Vertragsende (Art. 703). Für Überstunden ein Monat, genauso gerechnet (Art. 701 und 704).')),
    f(b('¿Qué pasa si se me pasó el plazo?', 'What if the deadline has passed?', 'Was ist, wenn die Frist abgelaufen ist?'), b('En principio la acción prescribe, pero a veces el plazo se interrumpió o se cuenta de otra forma. Un abogado puede revisarlo con sus documentos.', 'In principle the claim is time-barred, but sometimes the period was interrupted or is counted differently. A lawyer can check it with your documents.', 'Grundsätzlich ist der Anspruch verjährt, aber manchmal wurde die Frist unterbrochen oder wird anders berechnet. Ein Anwalt oder eine Anwältin kann das anhand Ihrer Unterlagen prüfen.')),
  ],
};

// ---------- one page per common question (long-tail search) ----------
const QUESTION_SALARIES = [15000, 20000, 25000, 30000, 35000, 40000, 45000, 50000, 60000, 75000, 100000];
const QUESTION_PRICES = [2000000, 3000000, 4000000, 5000000, 6000000, 8000000, 10000000, 15000000, 20000000];
const fmtN = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
// Pages for living abroad: one per task, and task by country only where most of the diaspora lives. The other
// country pages still answer (old links keep working) but are kept out of the index: they would repeat the
// task page with one sentence changed.
const ABROAD_INDEXED = ['us', 'es', 'pr', 'it'];
const PROCEDURE_TITLES = {
  pasaporte: b('Requisitos para renovar el pasaporte dominicano (adulto)', 'Requirements to renew a Dominican passport (adult)', 'Voraussetzungen für die Verlängerung des dominikanischen Reisepasses (Erwachsene)'),
  acta: b('Cómo sacar un acta de nacimiento, matrimonio o defunción en la JCE', 'How to get a birth, marriage or death certificate from the JCE', 'So erhalten Sie eine Geburts-, Heirats- oder Sterbeurkunde bei der JCE'),
  cedula: b('Requisitos para renovar la cédula (cédula nueva)', 'Requirements to renew the ID card (new cédula)', 'Voraussetzungen für die Erneuerung der Cédula (neue Cédula)'),
  apostilla: b('Cómo apostillar un documento dominicano en el MIREX', 'How to apostille a Dominican document at MIREX', 'So lassen Sie ein dominikanisches Dokument beim MIREX apostillieren'),
};
const DEADLINE_TITLES = {
  despido: b('¿Cuánto tiempo tengo para reclamar un despido?', 'How long do I have to claim for a dismissal?', 'Wie lange habe ich Zeit, Ansprüche wegen einer Entlassung geltend zu machen?'),
  'horas-extra': b('¿Hasta cuándo puedo reclamar horas extra?', 'How long can I claim overtime?', 'Bis wann kann ich Überstunden einfordern?'),
  'laboral-otro': b('¿Hasta cuándo puedo reclamar vacaciones, regalía o salarios?', 'How long can I claim vacation, Christmas pay or wages?', 'Bis wann kann ich Urlaub, Weihnachtsgeld oder Lohn einfordern?'),
  accidente: b('¿Cuánto tiempo tengo para reclamar un accidente de tránsito?', 'How long do I have to claim after a traffic accident?', 'Wie lange habe ich nach einem Verkehrsunfall Zeit, Ansprüche geltend zu machen?'),
  'dano-intencional': b('¿Hasta cuándo puedo reclamar un daño causado a propósito?', 'How long can I claim for harm caused on purpose?', 'Bis wann kann ich Ansprüche wegen eines vorsätzlich verursachten Schadens geltend machen?'),
  contrato: b('¿Cuánto tiempo tengo para reclamar un contrato incumplido?', 'How long do I have to claim for a broken contract?', 'Wie lange kann ich Ansprüche wegen eines nicht erfüllten Vertrags geltend machen?'),
  civil: b('¿Cuánto tarda en prescribir una acción civil en RD?', 'How long until a civil claim expires in the DR?', 'Wann verjährt eine zivilrechtliche Klage in der Dominikanischen Republik?'),
};
const SUPPORT_TITLES = {
  pedir: b('Cómo pedir la pensión alimentaria en República Dominicana', 'How to ask for child support in the Dominican Republic', 'So beantragen Sie Kindesunterhalt in der Dominikanischen Republik'),
  'no-paga': b('Qué hacer si no le pagan la pensión alimentaria', 'What to do if child support is not paid', 'Was tun, wenn der Kindesunterhalt nicht gezahlt wird'),
  cambiar: b('Cómo subir o bajar el monto de la pensión alimentaria', 'How to raise or lower the child support amount', 'So lassen Sie den Kindesunterhalt erhöhen oder senken'),
  exterior: b('Pensión alimentaria cuando el padre o la madre vive en el exterior', 'Child support when the other parent lives abroad', 'Kindesunterhalt, wenn der andere Elternteil im Ausland lebt'),
  demandado: b('Me demandaron por pensión alimentaria: qué hacer', 'I was sued for child support: what to do', 'Ich wurde auf Kindesunterhalt verklagt: Was tun?'),
};
const SUPPORT_DESCRIPTIONS = {
  pedir: b('Cómo pedir la pensión alimentaria en RD: qué cubre, dónde se pide, cómo fija el juez el monto y la pensión provisional (Ley 136-03). Paso a paso.', 'How to ask for child support in the DR: what it covers, where to file, how the judge sets the amount and provisional support (Law 136-03).', 'Kindesunterhalt in der Dominikanischen Republik beantragen: was er abdeckt, wo man ihn beantragt, wie das Gericht die Höhe festlegt und vorläufiger Unterhalt (Gesetz 136-03).'),
  'no-paga': b('Si no le pagan la pensión alimentaria: denuncia ante el Fiscalizador, descuento del salario y la sanción penal por no pagar (Ley 136-03). Qué hacer.', 'If child support is not paid: report it to the Fiscalizador, wage withholding and the criminal penalty for non-payment (Law 136-03).', 'Wenn kein Kindesunterhalt gezahlt wird: Anzeige beim Fiscalizador, Lohnpfändung und die Strafe bei Nichtzahlung (Gesetz 136-03).'),
  cambiar: b('Cómo pedir que suba o baje la pensión alimentaria cuando cambian los ingresos o las necesidades del hijo. Qué probar y ante quién se pide.', 'How to have child support raised or lowered when income or the child’s needs change. What to prove and where to file.', 'So lassen Sie den Kindesunterhalt erhöhen oder senken, wenn sich das Einkommen oder der Bedarf des Kindes ändert. Was Sie nachweisen müssen und wo Sie es beantragen.'),
  exterior: b('Pensión alimentaria cuando el otro padre vive fuera del país: cómo se pide en la República Dominicana y qué datos reunir para cobrarla.', 'Child support when the other parent lives abroad: how to claim it in the Dominican Republic and what details to gather to collect it.', 'Kindesunterhalt, wenn der andere Elternteil im Ausland lebt: wie Sie ihn in der Dominikanischen Republik beantragen und welche Angaben Sie zum Eintreiben sammeln sollten.'),
  demandado: b('Le demandaron o citaron por pensión alimentaria: vaya a la cita, lleve prueba de sus ingresos y proponga un monto que pueda cumplir (Ley 136-03).', 'Sued or summoned over child support: attend, bring proof of your income and offer an amount you can keep up (Law 136-03).', 'Wegen Kindesunterhalt verklagt oder vorgeladen: Gehen Sie zum Termin, bringen Sie Einkommensnachweise mit und bieten Sie einen Betrag an, den Sie dauerhaft zahlen können (Gesetz 136-03).'),
};
function questionPages() {
  return [
    ...SEVERANCE_YEARS.map((n) => ({ path: `/herramientas/prestaciones-laborales/${n}-${n === 1 ? 'ano' : 'anos'}`, tool: 'prestaciones-laborales', years: n, title: b(`¿Cuánto me toca de prestaciones con ${n} ${n === 1 ? 'año' : 'años'} de trabajo?`, `How much severance for ${n} ${n === 1 ? 'year' : 'years'} of work?`, `Wie viel Abfindung steht mir nach ${n} ${n === 1 ? 'Jahr' : 'Jahren'} Arbeit zu?`) })),
    ...QUESTION_SALARIES.map((n) => ({ path: `/herramientas/salario-de-navidad/${n}`, tool: 'salario-de-navidad', title: b(`¿Cuánto me toca de salario de Navidad si gano RD$${fmtN(n)}?`, `How much Christmas salary do I get if I earn RD$${fmtN(n)}?`, `Wie viel Weihnachtsgeld bekomme ich bei einem Gehalt von RD$${fmtN(n)}?`) })),
    ...QUESTION_PRICES.map((n) => ({ path: `/herramientas/costos-compra-inmueble/${n}`, tool: 'costos-compra-inmueble', title: b(`¿Cuánto se paga de impuesto al comprar una casa de RD$${fmtN(n)}?`, `How much tax do you pay to buy a RD$${fmtN(n)} home?`, `Wie viel Steuer zahlt man beim Kauf einer Immobilie für RD$${fmtN(n)}?`) })),
    ...PROCEDURES.map((p) => ({ path: `/herramientas/requisitos-tramites/${p.id}`, tool: 'requisitos-tramites', id: p.id, title: PROCEDURE_TITLES[p.id] || p.name })),
    ...DEADLINES.map((d) => ({ path: `/herramientas/plazos-para-reclamar/${d.id}`, tool: 'plazos-para-reclamar', id: d.id, title: DEADLINE_TITLES[d.id] || d.name })),
    ...SUPPORT_CASES.map((c) => ({ path: `/herramientas/pension-alimentaria/${c.id}`, tool: 'pension-alimentaria', id: c.id, title: SUPPORT_TITLES[c.id] || c.name, description: SUPPORT_DESCRIPTIONS[c.id] })),
    ...ABROAD_TASKS.filter((t) => t.id !== 'otro').map((t) => ({ path: `/herramientas/desde-el-exterior/${t.id}`, tool: 'desde-el-exterior', title: b(`${t.name.es} desde el exterior, sin viajar`, `${t.name.en}: from abroad, without travelling`, `${t.name.de || t.name.en}: vom Ausland aus, ohne Reise`) })),
    ...ABROAD_TASKS.filter((t) => t.id !== 'otro').flatMap((t) => ABROAD_COUNTRIES.filter((c) => c.id !== 'otro').map((c) => ({ path: `/herramientas/desde-el-exterior/${t.id}/${c.id}`, tool: 'desde-el-exterior', index: ABROAD_INDEXED.includes(c.id), title: b(`${t.name.es} desde ${c.name.es} sin viajar`, `${t.name.en}: from ${/^(United|Netherl)/.test(c.name.en) ? 'the ' : ''}${c.name.en}, without travelling`, `${t.name.de || t.name.en}: vom Ausland aus (${c.name.de || c.name.en}), ohne Reise`) }))),
  ].map((x) => ({ index: true, ...x }));
}

// What the shared footer of a tool page needs (views/tools/_questions.ejs), for the one tool served by public.js.
const footer = (id) => ({ tool: catalog.find((t) => t.id === id), services: require('../config/services'), related: { service: RELATED[id].service, tools: RELATED[id].tools.map((x) => catalog.find((t) => t.id === x)) } });

module.exports = { footer, timeWorked, vacationErrors, CHRISTMAS_CAPS, overtime, overtimeErrors, WEEK_HOURS, OVERTIME_CAP, bonusCap, bonusErrors, SEVERANCE_YEARS, SEVERANCE_SALARIES, severanceByYears, SEO_TITLES, seoTitle, RELATED, FAQS, ABROAD_INDEXED, vacationNotice, DEADLINES, deadlineFor, SUPPORT_CASES, heirs, heirsErrors, comingDates, PROCEDURES, LETTERS, letterFor, leaseCheck, jobContractCheck, QUESTION_SALARIES, QUESTION_PRICES, questionPages, christmas, christmasErrors, propertyErrors, propertyCosts, TRANSFER_RATE, ABROAD_TASKS, ABROAD_COUNTRIES, GROUPS, AGENCIES, isoDate, severanceErrors, catalog, formation, DESIGNATORS, checkName, suggestNames, NICE, findClasses, businessCheck, estateCheck, bylawsCheck, formalitiesCheck, employerCheck, booksCheck, calendar, SECTORS, runCheck, severance };
