// Employment, leases, loans, collections and personal documents.
const { T, TA, M, N, D, S, OPT, contract, single, letter, doc, C } = require('./_build');

const EMP = { role: 'EL EMPLEADOR' };
const hr = (id, es, en, de, sumEs, sumEn, sumDe, fields, text, o = {}) => letter(id, 'laboral', [es, en, de], [sumEs, sumEn, sumDe], fields, text, o);
const policy = (id, es, en, de, sumEs, sumEn, sumDe, body, extra = []) =>
  doc(id, 'laboral', [es, en, de], [sumEs, sumEn, sumDe], [T('empresa', 'Empresa', 'Company', 'Unternehmen'), ...extra, T('contacto', 'A quién acudir (cargo o correo)', 'Whom to contact (role or email)', 'Ansprechpartner (Funktion oder E-Mail)'), D('fecha', 'Fecha de vigencia', 'Effective date', 'Datum des Inkrafttretens')],
    `Vigente en {{empresa}} desde el {{fecha}}.\n\n${body}\n\n## Consultas\n\nLas dudas sobre esta política pueden dirigirse a: {{contacto}}. Esta política forma parte de las normas internas de la empresa y se aplica junto con el Código de Trabajo.`);

const pagare = (id, es, en, de, sumEs, sumEn, sumDe, payField, payClause) =>
  single(id, 'ventas', [es, en, de], [sumEs, sumEn, sumDe], 'EL DEUDOR',
    [T('acreedor', 'Acreedor (nombre y cédula o RNC)', 'Creditor (name and ID or tax ID)', 'Gläubiger (Name und Ausweis- oder Steuernummer)'), M('monto', 'Monto', 'Amount', 'Betrag'), ...payField, T('interes', 'Interés (% mensual)', 'Interest (% per month)', 'Zinsen (% pro Monat)', OPT), T('mora', 'Interés por mora (% mensual)', 'Late interest (% per month)', 'Verzugszinsen (% pro Monat)', OPT), TA('garantia', 'Garantía (si la hay)', 'Collateral (if any)', 'Sicherheit (falls vorhanden)', OPT), T('lugar_pago', 'Lugar o cuenta de pago', 'Place or account for payment', 'Zahlungsort oder Konto')],
    `DECLARA que DEBE Y PAGARÁ a la orden de {{acreedor}} (EL ACREEDOR) la suma de {{monto}}, valor recibido a su entera satisfacción.

## Pago

${payClause} El pago se hará en: {{lugar_pago}}.

{{#if interes}}## Interés

La suma adeudada generará un interés de {{interes}} % mensual sobre el saldo insoluto.

{{/if}}{{#if mora}}## Mora

La falta de pago en la fecha convenida generará, sin necesidad de intimación, un interés por mora de {{mora}} % mensual.

{{/if}}{{#if garantia}}## Garantía

En garantía del pago, EL DEUDOR afecta lo siguiente: {{garantia}}. Las partes cumplirán las formalidades de inscripción que la ley exige para que la garantía sea oponible a terceros.

{{/if}}## Vencimiento anticipado

El incumplimiento de cualquier pago hará exigible la totalidad de la deuda. EL DEUDOR asumirá los gastos y honorarios de cobro.

## Ley aplicable

Este pagaré se rige por las leyes de la República Dominicana.`, { notary: true, heading: 'Pagaré', label: ['Deudor', 'Debtor', 'Schuldner'] });

const LANDLORD = ['EL PROPIETARIO', 'Propietario', 'Landlord', 'Vermieter'];
const TENANT = ['EL INQUILINO', 'Inquilino', 'Tenant', 'Mieter'];

// deAnimal: the animal in German with its article ("einen Hund").
const animalSale = (id, es, en, de, animal, deAnimal) =>
  contract(id, 'ventas', [`Contrato de venta de ${es}`, en, de], [`Para vender o comprar un ${animal} con datos de salud y garantías.`, `To sell or buy a ${animal === 'perro' ? 'dog' : 'cat'} with health details and warranties.`, `Um ${deAnimal} mit Gesundheitsangaben und Garantien zu verkaufen oder zu kaufen.`], ['EL VENDEDOR', 'Vendedor', 'Seller', 'Verkäufer'], ['EL COMPRADOR', 'Comprador', 'Buyer', 'Käufer'],
    [TA('animal', 'Descripción (raza, sexo, color, edad, microchip)', 'Description (breed, sex, color, age, microchip)', 'Beschreibung (Rasse, Geschlecht, Farbe, Alter, Mikrochip)'), TA('salud', 'Vacunas y estado de salud', 'Vaccines and health status', 'Impfungen und Gesundheitszustand'), M('precio', 'Precio', 'Price', 'Preis')],
    [
      ['Objeto', `[A] vende a [B] el siguiente ${animal}: {{animal}}`],
      ['Precio', 'El precio es de {{precio}}, que [A] declara haber recibido.'],
      ['Salud', '[A] declara: {{salud}}. Si dentro de los diez (10) días siguientes a la entrega un veterinario certifica una enfermedad anterior a la venta, [B] podrá devolver el animal y recuperar el precio.'],
      ['Bienestar', '[B] se compromete a darle alimentación, atención veterinaria y trato adecuados, conforme a la Ley núm. 248-12 de Protección Animal y Tenencia Responsable.'],
    ]);

module.exports = [
  // ---------- employment ----------
  contract('contrato-trabajo-temporal', 'laboral', ['Contrato de trabajo por cierto tiempo o para obra determinada', 'Temporary employment contract', 'Befristeter Arbeitsvertrag'],
    ['Para contratar por un período o proyecto concreto, cuando la ley lo permite.', 'To hire for a specific period or project, where the law allows.', 'Um für einen bestimmten Zeitraum oder ein Projekt einzustellen, soweit das Gesetz es erlaubt.'], ['EL EMPLEADOR', 'Empleador', 'Employer', 'Arbeitgeber'], ['EL TRABAJADOR', 'Trabajador', 'Employee', 'Mitarbeiter/in'],
    [T('puesto', 'Puesto', 'Position', 'Stelle'), TA('causa', 'Obra, servicio o razón que justifica el plazo', 'Work, service or reason justifying the fixed term', 'Arbeit, Dienstleistung oder Grund für die Befristung'), D('inicio', 'Fecha de inicio', 'Start date', 'Anfangsdatum'), D('fin', 'Fecha de término', 'End date', 'Enddatum'), T('horario', 'Jornada y horario', 'Working hours', 'Arbeitszeit'), T('lugar', 'Lugar de trabajo', 'Place of work', 'Arbeitsort'), M('salario', 'Salario mensual', 'Monthly salary', 'Monatsgehalt')],
    [
      ['Objeto', '[A] contrata a [B] como {{puesto}}, por cierto tiempo o para obra determinada, en razón de: {{causa}}. Las partes declaran que la naturaleza del trabajo justifica esta modalidad conforme a los artículos 31 y siguientes del Código de Trabajo.'],
      ['Duración', 'El contrato inicia el {{inicio}} y termina el {{fin}} o al concluir la obra, sin responsabilidad para las partes.'],
      ['Jornada y lugar', '{{horario}}, en {{lugar}}.'],
      ['Salario', '[A] pagará a [B] un salario mensual de {{salario}}, con las deducciones de ley, y lo inscribirá en el Sistema Dominicano de Seguridad Social.'],
      ['Derechos', '[B] disfrutará de los derechos que el Código de Trabajo reconoce, incluidos el salario de Navidad y las vacaciones en la proporción que corresponda.'],
      C.conf,
    ]),

  contract('contrato-trabajo-domestico', 'laboral', ['Contrato de trabajo doméstico (niñera, limpieza, cuidado)', 'Nanny or domestic worker contract', 'Vertrag für Kinderbetreuung oder Hausangestellte'],
    ['Para contratar a quien trabaja en su hogar con condiciones claras.', 'To hire someone who works in your home with clear conditions.', 'Um jemanden, der in Ihrem Haushalt arbeitet, zu klaren Bedingungen einzustellen.'], ['EL EMPLEADOR', 'Empleador', 'Employer', 'Arbeitgeber'], ['EL TRABAJADOR', 'Trabajador o trabajadora', 'Worker', 'Arbeitnehmer/in'],
    [TA('labores', 'Labores', 'Duties', 'Aufgaben'), T('horario', 'Horario y días de descanso', 'Hours and days off', 'Arbeitszeit und freie Tage'), S('modalidad', 'Modalidad', 'Arrangement', 'Wohnform', [['salida', 'Con salida diaria', 'Lives out', 'Wohnt außerhalb', 'con salida diaria'], ['dormida', 'Con dormida', 'Lives in', 'Wohnt im Haushalt', 'con dormida en el hogar, con habitación y alimentación adecuadas']]), M('salario', 'Salario mensual', 'Monthly salary', 'Monatsgehalt'), D('inicio', 'Fecha de inicio', 'Start date', 'Anfangsdatum')],
    [
      ['Objeto', '[B] prestará servicios domésticos en el hogar de [A] a partir del {{inicio}}, {{modalidad}}. Labores: {{labores}}'],
      ['Jornada y descanso', '{{horario}}. [B] tiene derecho al descanso semanal, a los días feriados y a los permisos que establece la ley para el trabajo doméstico.'],
      ['Salario', '[A] pagará un salario mensual de {{salario}}, además del salario de Navidad y dos semanas de vacaciones pagadas después de cada año de servicio.'],
      ['Seguridad social', '[A] cumplirá las obligaciones de registro y seguridad social aplicables al trabajo doméstico.'],
      ['Trato y confidencialidad', 'Las partes se deben respeto mutuo. [B] guardará reserva sobre la vida privada del hogar.'],
    ]),

  hr('carta-desahucio', 'Carta de terminación de contrato de trabajo (desahucio)', 'Employee termination letter', 'Kündigungsschreiben an einen Mitarbeiter', 'Para comunicar a un empleado que la empresa termina su contrato sin alegar causa.', 'To tell an employee the company is ending the contract without cause.', 'Um einem Mitarbeiter mitzuteilen, dass das Unternehmen den Vertrag ohne Grund beendet.',
    [T('puesto', 'Puesto', 'Position', 'Stelle'), D('efectiva', 'Último día de trabajo', 'Last working day', 'Letzter Arbeitstag'), S('preaviso', 'Preaviso', 'Notice', 'Kündigungsfrist', [['trabajado', 'Se otorga el plazo de preaviso', 'Notice period is given', 'Die Kündigungsfrist wird gewährt', 'Usted trabajará el plazo de preaviso que le corresponde, con la licencia semanal que la ley concede'], ['pagado', 'Se paga el preaviso', 'Notice is paid in lieu', 'Die Kündigungsfrist wird ausbezahlt', 'El plazo de preaviso le será pagado junto con sus prestaciones']])],
    `Por medio de la presente le comunicamos que la empresa ha decidido poner término, por desahucio, al contrato de trabajo por tiempo indefinido que le vincula como {{puesto}}, conforme a los artículos 75 y siguientes del Código de Trabajo. Su último día de trabajo será el {{efectiva}}.

{{preaviso}}.

Dentro de los diez (10) días siguientes a la terminación recibirá el auxilio de cesantía y los derechos adquiridos que le correspondan (vacaciones no disfrutadas, proporción del salario de Navidad y participación en los beneficios, si aplica). Le pedimos devolver los equipos y documentos de la empresa.

Le agradecemos los servicios prestados.`, EMP),

  hr('amonestacion', 'Amonestación escrita', 'Employee written warning', 'Schriftliche Abmahnung', 'Para dejar constancia de una falta y pedir que se corrija.', 'To record misconduct and ask that it be corrected.', 'Um ein Fehlverhalten festzuhalten und um Besserung zu bitten.',
    [D('hecho', 'Fecha del hecho', 'Date of the incident', 'Datum des Vorfalls'), TA('falta', 'Qué ocurrió', 'What happened', 'Was geschehen ist'), TA('correccion', 'Qué se espera en adelante', 'What is expected going forward', 'Was künftig erwartet wird')],
    `Le dirigimos esta amonestación por el siguiente hecho, ocurrido el {{hecho}}: {{falta}}

Esta conducta contraviene sus obligaciones conforme al Código de Trabajo y a las normas internas. En adelante se espera: {{correccion}}

La repetición de esta falta podrá dar lugar a las medidas que la ley autoriza. Puede presentar por escrito sus observaciones. Una copia se archivará en su expediente.`, EMP),

  hr('carta-trabajo', 'Carta de trabajo (constancia de empleo y salario)', 'Employment and salary verification letter', 'Arbeits- und Gehaltsbescheinigung', 'La carta que piden bancos, consulados y arrendadores.', 'The letter requested by banks, consulates and landlords.', 'Die Bescheinigung, die Banken, Konsulate und Vermieter verlangen.',
    [T('empleado', 'Nombre del empleado', 'Employee name', 'Name des Mitarbeiters'), T('cedula', 'Cédula o pasaporte', 'ID or passport number', 'Ausweis- oder Reisepassnummer'), T('puesto', 'Puesto', 'Position', 'Stelle'), D('ingreso', 'Fecha de ingreso', 'Start date', 'Anfangsdatum'), M('salario', 'Salario mensual', 'Monthly salary', 'Monatsgehalt')],
    `Hacemos constar que {{empleado}}, titular del documento de identidad núm. {{cedula}}, labora en esta empresa desde el {{ingreso}}, desempeñando el puesto de {{puesto}}, con un salario mensual de {{salario}}.

Esta constancia se expide a solicitud de la persona interesada.`, { ...EMP, open: true }),

  ...[['recomendacion-laboral', 'Carta de recomendación laboral', 'Business or employment letter of recommendation', 'Berufliches Empfehlungsschreiben', 'trabajó con nosotros'], ['recomendacion-academica', 'Carta de recomendación académica', 'Academic letter of recommendation', 'Akademisches Empfehlungsschreiben', 'fue mi estudiante']].map(([id, es, en, de, rel]) =>
    hr(id, es, en, de, 'Para recomendar a una persona que usted conoce bien.', 'To recommend someone you know well.', 'Um jemanden zu empfehlen, den Sie gut kennen.',
      [T('persona', 'Persona recomendada', 'Person recommended', 'Empfohlene Person'), T('relacion', 'De dónde la conoce y desde cuándo', 'How and since when you know them', 'Wie und seit wann Sie die Person kennen'), TA('cualidades', 'Logros y cualidades', 'Achievements and qualities', 'Leistungen und Eigenschaften'), T('contacto', 'Cómo contactarle', 'How to reach you', 'Wie man Sie erreicht')],
      `Me complace recomendar a {{persona}}, quien ${rel}: {{relacion}}.

{{cualidades}}

Por lo anterior la recomiendo sin reservas. Quedo a disposición para ampliar esta referencia en: {{contacto}}.`, { open: true, role: 'QUIEN RECOMIENDA' })),

  hr('constancia-experiencia', 'Constancia de experiencia y salida', 'Experience or relieving letter', 'Arbeitszeugnis', 'Para certificar que una persona trabajó en la empresa y salió en regla.', 'To certify that a person worked at the company and left in good standing.', 'Um zu bescheinigen, dass eine Person im Unternehmen gearbeitet und es in gutem Einvernehmen verlassen hat.',
    [T('empleado', 'Nombre del empleado', 'Employee name', 'Name des Mitarbeiters'), T('cedula', 'Cédula o pasaporte', 'ID or passport number', 'Ausweis- oder Reisepassnummer'), T('puesto', 'Último puesto', 'Last position', 'Letzte Stelle'), D('ingreso', 'Fecha de ingreso', 'Start date', 'Anfangsdatum'), D('salida', 'Fecha de salida', 'End date', 'Enddatum'), TA('funciones', 'Funciones desempeñadas', 'Duties performed', 'Ausgeübte Tätigkeiten')],
    `Hacemos constar que {{empleado}}, titular del documento de identidad núm. {{cedula}}, laboró en esta empresa desde el {{ingreso}} hasta el {{salida}}, siendo su último puesto el de {{puesto}}.

Funciones desempeñadas: {{funciones}}

Al momento de su salida entregó sus responsabilidades y los bienes de la empresa a satisfacción.`, { ...EMP, open: true }),

  hr('carta-promocion', 'Carta de promoción o ascenso', 'Promotion letter', 'Beförderungsschreiben', 'Para comunicar un ascenso y sus nuevas condiciones.', 'To announce a promotion and its new terms.', 'Um eine Beförderung und ihre neuen Bedingungen mitzuteilen.',
    [T('puesto', 'Nuevo puesto', 'New position', 'Neue Stelle'), D('efectiva', 'A partir de', 'Effective date', 'Datum des Inkrafttretens'), M('salario', 'Nuevo salario mensual', 'New monthly salary', 'Neues Monatsgehalt')],
    `Nos complace informarle que, en reconocimiento a su desempeño, a partir del {{efectiva}} ocupará el puesto de {{puesto}}, con un salario mensual de {{salario}}.

Las demás condiciones de su contrato de trabajo se mantienen. Le felicitamos y le deseamos éxito en sus nuevas funciones.`, EMP),

  hr('evaluacion-desempeno', 'Carta de evaluación de desempeño', 'Performance appraisal letter', 'Schreiben zur Leistungsbeurteilung', 'Para comunicar por escrito el resultado de una evaluación.', 'To communicate the result of a performance review in writing.', 'Um das Ergebnis einer Leistungsbeurteilung schriftlich mitzuteilen.',
    [T('periodo', 'Período evaluado', 'Period reviewed', 'Beurteilter Zeitraum'), TA('logros', 'Fortalezas y logros', 'Strengths and achievements', 'Stärken und Erfolge'), TA('mejoras', 'Aspectos a mejorar', 'Areas to improve', 'Verbesserungsbereiche'), TA('metas', 'Metas para el próximo período', 'Goals for the next period', 'Ziele für den nächsten Zeitraum')],
    `Le comunicamos el resultado de su evaluación de desempeño correspondiente a {{periodo}}.

Fortalezas y logros: {{logros}}

Aspectos a mejorar: {{mejoras}}

Metas para el próximo período: {{metas}}

Agradecemos su esfuerzo y quedamos a su disposición para conversar sobre esta evaluación.`, EMP),

  hr('aceptacion-oferta', 'Carta de aceptación de oferta de empleo', 'Job offer acceptance letter', 'Annahme eines Stellenangebots', 'Para aceptar por escrito un puesto que le ofrecieron.', 'To accept a job offer in writing.', 'Um ein Stellenangebot schriftlich anzunehmen.',
    [T('puesto', 'Puesto', 'Position', 'Stelle'), D('inicio', 'Fecha de inicio', 'Start date', 'Anfangsdatum')],
    `Acepto con gusto la oferta para ocupar el puesto de {{puesto}}, en las condiciones que me comunicaron. Confirmo que puedo iniciar el {{inicio}}.

Agradezco la confianza y quedo atento a los próximos pasos.`),
  hr('rechazo-oferta', 'Carta de rechazo de oferta de empleo', 'Job offer rejection letter', 'Ablehnung eines Stellenangebots', 'Para declinar con cortesía un puesto que le ofrecieron.', 'To politely decline a job offer.', 'Um ein Stellenangebot höflich abzulehnen.',
    [T('puesto', 'Puesto', 'Position', 'Stelle')],
    `Agradezco sinceramente la oferta para el puesto de {{puesto}}. Después de considerarla con detenimiento, he decidido no aceptarla.

Aprecio el tiempo que me dedicaron y les deseo mucho éxito.`),
  hr('rechazo-candidato', 'Carta a candidato no seleccionado', 'Applicant rejection letter', 'Absage an einen Bewerber', 'Para informar a un candidato que no fue elegido.', 'To tell an applicant they were not selected.', 'Um einem Bewerber mitzuteilen, dass er nicht ausgewählt wurde.',
    [T('puesto', 'Puesto', 'Position', 'Stelle')],
    `Agradecemos su interés en el puesto de {{puesto}} y el tiempo dedicado al proceso de selección. En esta ocasión hemos decidido continuar con otra candidatura.

Conservaremos sus datos para futuras oportunidades, salvo que nos indique lo contrario. Le deseamos éxito.`, EMP),
  hr('oferta-pasantia', 'Carta de oferta de pasantía', 'Internship offer letter', 'Praktikumsangebot', 'Para ofrecer una pasantía con duración, horario y ayuda económica.', 'To offer an internship with duration, hours and stipend.', 'Um ein Praktikum mit Dauer, Arbeitszeit und Vergütung anzubieten.',
    [T('area', 'Área', 'Department', 'Abteilung'), D('inicio', 'Inicio', 'Start', 'Beginn'), D('fin', 'Término', 'End', 'Ende'), T('horario', 'Horario', 'Hours', 'Arbeitszeit'), T('ayuda', 'Ayuda económica', 'Stipend', 'Praktikumsvergütung'), T('supervisor', 'Supervisor', 'Supervisor', 'Betreuer/in')],
    `Nos complace ofrecerle una pasantía formativa en el área de {{area}}, del {{inicio}} al {{fin}}, en horario de {{horario}}, bajo la supervisión de {{supervisor}}.

Ayuda económica: {{ayuda}}.

La pasantía tiene fines de aprendizaje y está vinculada a su programa de estudios. Deberá guardar confidencialidad sobre la información de la empresa. Para aceptar, devuelva esta carta firmada.`, EMP),
  hr('solicitud-referencias', 'Solicitud de referencias laborales', 'Employment reference request letter', 'Anfrage nach Arbeitgeberreferenzen', 'Para pedir referencias de un candidato a su empleador anterior.', 'To ask a former employer for references on a candidate.', 'Um einen früheren Arbeitgeber um Referenzen über einen Bewerber zu bitten.',
    [T('candidato', 'Candidato', 'Candidate', 'Bewerber/in'), T('puesto', 'Puesto al que aspira', 'Position applied for', 'Angestrebte Stelle')],
    `{{candidato}} aspira al puesto de {{puesto}} en nuestra empresa, nos indicó que trabajó con ustedes y nos autorizó por escrito a solicitar referencias.

Agradeceremos confirmarnos las fechas de empleo, el puesto que ocupó, su desempeño y si volverían a contratarle. La información será tratada con confidencialidad.`),

  doc('solicitud-permiso', 'laboral', ['Solicitud de vacaciones o permiso', 'Time off request form', 'Urlaubsantrag'], ['Para pedir días libres por escrito y dejar constancia de la aprobación.', 'To request days off in writing and record the approval.', 'Um freie Tage schriftlich zu beantragen und die Genehmigung festzuhalten.'],
    [T('empleado', 'Empleado', 'Employee', 'Mitarbeiter/in'), T('puesto', 'Puesto', 'Position', 'Stelle'), S('tipo', 'Tipo', 'Type', 'Art', [['vacaciones', 'Vacaciones', 'Vacation', 'Urlaub', 'vacaciones'], ['personal', 'Permiso personal', 'Personal leave', 'Persönliche Freistellung', 'permiso personal'], ['medico', 'Licencia médica', 'Medical leave', 'Krankheitsbedingte Abwesenheit', 'licencia médica'], ['otro', 'Otro', 'Other', 'Sonstiges', 'permiso']]), D('desde', 'Desde', 'From', 'Von'), D('hasta', 'Hasta', 'To', 'Bis'), T('motivo', 'Motivo', 'Reason', 'Grund', OPT), D('fecha', 'Fecha de la solicitud', 'Request date', 'Datum des Antrags')],
    `{{empleado}}, {{puesto}}, solicita {{tipo}} del {{desde}} al {{hasta}}.{{#if motivo}} Motivo: {{motivo}}.{{/if}}

Fecha de la solicitud: {{fecha}}.

Aprobado ☐  No aprobado ☐  Observaciones: ______________________________`, { signatures: [['empleado', 'EL EMPLEADO']] }),

  doc('descripcion-puesto', 'laboral', ['Descripción de puesto', 'Job description', 'Stellenbeschreibung'], ['Para definir funciones, requisitos y a quién reporta un puesto.', 'To define a position’s duties, requirements and reporting line.', 'Um Aufgaben, Anforderungen und Berichtslinie einer Stelle festzulegen.'],
    [T('puesto', 'Puesto', 'Position', 'Stelle'), T('empresa', 'Empresa', 'Company', 'Unternehmen'), T('reporta', 'Reporta a', 'Reports to', 'Berichtet an'), TA('proposito', 'Propósito del puesto', 'Purpose of the position', 'Zweck der Stelle'), TA('funciones', 'Funciones', 'Duties', 'Aufgaben'), TA('requisitos', 'Requisitos', 'Requirements', 'Anforderungen'), T('condiciones', 'Horario y lugar', 'Hours and location', 'Arbeitszeit und Arbeitsort')],
    `Empresa: {{empresa}}
Puesto: {{puesto}}
Reporta a: {{reporta}}

## Propósito

{{proposito}}

## Funciones

{{funciones}}

## Requisitos

{{requisitos}}

## Condiciones

{{condiciones}}`),

  single('acuse-manual', 'laboral', ['Acuse de recibo del manual del empleado', 'Employee handbook acknowledgment', 'Empfangsbestätigung für das Mitarbeiterhandbuch'], ['Para que el empleado confirme que recibió las normas internas.', 'For the employee to confirm receipt of internal rules.', 'Damit der Mitarbeiter den Erhalt der internen Regeln bestätigt.'], 'EL EMPLEADO',
    [T('empresa', 'Empresa', 'Company', 'Unternehmen')],
    `DECLARA haber recibido el manual y las políticas internas de {{empresa}}, haberlos leído y comprometerse a cumplirlos. Entiende que pueden actualizarse y que no sustituyen los derechos que le reconoce el Código de Trabajo.`, { label: ['Empleado', 'Employee', 'Mitarbeiter/in'] }),
  single('consentimiento-prueba-drogas', 'laboral', ['Consentimiento para prueba de drogas', 'Consent to drug testing', 'Einwilligung in einen Drogentest'], ['Para obtener la autorización escrita antes de una prueba.', 'To obtain written consent before a test.', 'Um vor einem Test die schriftliche Einwilligung einzuholen.'], 'EL EMPLEADO',
    [T('empresa', 'Empresa', 'Company', 'Unternehmen'), T('laboratorio', 'Laboratorio', 'Laboratory', 'Labor')],
    `AUTORIZA de forma libre y voluntaria a {{empresa}} a realizarle una prueba de detección de sustancias controladas en {{laboratorio}}, y a que el resultado sea comunicado a la empresa. El resultado es un dato de salud que será tratado de forma confidencial, conforme a la Ley núm. 172-13, y solo para fines de seguridad laboral.`, { label: ['Empleado o candidato', 'Employee or candidate', 'Mitarbeiter/in oder Bewerber/in'] }),
  single('autorizacion-informacion-empleado', 'laboral', ['Autorización para divulgar información laboral', 'Employee release of information', 'Einwilligung zur Weitergabe von Mitarbeiterdaten'], ['Para que la empresa pueda confirmar a terceros los datos de empleo.', 'So the company may confirm employment details to third parties.', 'Damit das Unternehmen Angaben zum Arbeitsverhältnis gegenüber Dritten bestätigen darf.'], 'EL EMPLEADO',
    [T('empresa', 'Empresa', 'Company', 'Unternehmen'), T('tercero', 'A quién se puede informar', 'Who may be informed', 'Wer informiert werden darf'), TA('datos', 'Qué datos', 'Which details', 'Welche Angaben')],
    `AUTORIZA a {{empresa}} a comunicar a {{tercero}} los siguientes datos de su relación laboral: {{datos}}. Esta autorización puede revocarse por escrito en cualquier momento.`, { label: ['Empleado', 'Employee', 'Mitarbeiter/in'] }),

  contract('voluntariado', 'laboral', ['Acuerdo de voluntariado', 'Volunteer agreement', 'Vereinbarung für Ehrenamtliche'], ['Para organizaciones que reciben ayuda de voluntarios sin pago.', 'For organizations receiving unpaid help from volunteers.', 'Für Organisationen, die unbezahlte Hilfe von Ehrenamtlichen erhalten.'], ['LA ORGANIZACIÓN', 'Organización', 'Organization', 'Organisation'], ['EL VOLUNTARIO', 'Voluntario', 'Volunteer', 'Ehrenamtliche/r'],
    [TA('actividades', 'Actividades', 'Activities', 'Tätigkeiten'), T('horario', 'Dedicación', 'Time commitment', 'Zeitlicher Einsatz')],
    [
      ['Objeto', '[B] colaborará de forma voluntaria, altruista y sin remuneración en: {{actividades}}. Dedicación: {{horario}}.'],
      ['Naturaleza', 'Esta colaboración no constituye contrato de trabajo ni genera salario o prestaciones, conforme a la Ley núm. 61-13 sobre Voluntariado. [A] podrá reembolsar gastos previamente aprobados.'],
      ['Compromisos', '[A] dará orientación, medios y condiciones seguras. [B] seguirá las instrucciones, respetará a los beneficiarios y guardará confidencialidad.'],
      ['Terminación', 'Cualquiera de las partes puede terminar este acuerdo en cualquier momento.'],
    ]),

  doc('plan-compensacion-ventas', 'laboral', ['Plan de compensación de ventas', 'Sales compensation plan', 'Vergütungsplan für den Vertrieb'], ['Para fijar por escrito cómo se calculan y pagan las comisiones.', 'To set in writing how commissions are calculated and paid.', 'Um schriftlich festzulegen, wie Provisionen berechnet und gezahlt werden.'],
    [T('empresa', 'Empresa', 'Company', 'Unternehmen'), T('vendedor', 'Vendedor o equipo', 'Salesperson or team', 'Verkäufer/in oder Team'), T('periodo', 'Período del plan', 'Plan period', 'Planzeitraum'), TA('metas', 'Metas', 'Targets', 'Ziele'), TA('comisiones', 'Comisiones y bonos', 'Commissions and bonuses', 'Provisionen und Boni'), T('pago', 'Cuándo se pagan', 'When they are paid', 'Wann sie gezahlt werden'), D('fecha', 'Fecha', 'Date', 'Datum')],
    `Empresa: {{empresa}}
Aplica a: {{vendedor}}
Período: {{periodo}}

## Metas

{{metas}}

## Comisiones y bonos

{{comisiones}}

## Reglas

Las comisiones se generan sobre ventas efectivamente cobradas y se pagan: {{pago}}. Las devoluciones se descuentan. Las comisiones forman parte del salario para los fines de ley. La empresa podrá revisar el plan para períodos futuros con aviso previo.

Firmado el {{fecha}}.`, { nameField: 'vendedor', signatures: [['empresa', 'LA EMPRESA'], ['vendedor', 'EL VENDEDOR']] }),

  policy('politica-correo', 'Política de uso de correo e internet', 'Email and internet use policy', 'Richtlinie zur Nutzung von E-Mail und Internet', 'Reglas para el uso de las herramientas tecnológicas de la empresa.', 'Rules for using the company’s technology tools.', 'Regeln für die Nutzung der technischen Hilfsmittel des Unternehmens.',
    `## Uso\n\nEl correo, los equipos y el acceso a internet se entregan para el trabajo. Se tolera un uso personal ocasional que no afecte las labores ni la seguridad.\n\n## Prohibiciones\n\nNo se permite enviar contenido ofensivo o discriminatorio, compartir información confidencial sin autorización, instalar programas sin licencia ni compartir contraseñas.\n\n## Supervisión\n\nLa empresa podrá supervisar el uso de sus sistemas por razones de seguridad y cumplimiento, de forma proporcional y respetando la intimidad y el secreto de las comunicaciones personales.`),
  policy('politica-acoso', 'Política contra el acoso y la discriminación', 'Harassment policy', 'Richtlinie gegen Belästigung', 'Para prevenir y atender el acoso laboral y sexual.', 'To prevent and address workplace and sexual harassment.', 'Um Belästigung am Arbeitsplatz und sexueller Belästigung vorzubeugen und dagegen vorzugehen.',
    `## Compromiso\n\nLa empresa no tolera el acoso sexual, el acoso moral ni la discriminación por sexo, edad, raza, color, origen, religión, opinión, discapacidad u otra condición, conforme a la Constitución y al Código de Trabajo.\n\n## Conductas prohibidas\n\nInsinuaciones o contactos no deseados, comentarios o bromas ofensivas, represalias y cualquier trato humillante o intimidatorio.\n\n## Denuncia\n\nQuien sufra o presencie estas conductas puede denunciarlas de forma confidencial. La empresa investigará con prontitud, protegerá a quien denuncie de buena fe y aplicará las medidas disciplinarias que correspondan.`),
  policy('politica-vacaciones', 'Política de vacaciones', 'Vacation policy', 'Urlaubsrichtlinie', 'Para explicar cómo se solicitan y disfrutan las vacaciones.', 'To explain how vacation is requested and taken.', 'Um zu erklären, wie Urlaub beantragt und genommen wird.',
    `## Derecho\n\nCada empleado tiene derecho a catorce (14) días laborables de vacaciones pagadas después de un año de servicio, y a dieciocho (18) después de cinco años, conforme a los artículos 177 y siguientes del Código de Trabajo.\n\n## Solicitud\n\nLas vacaciones se solicitan por escrito con {{aviso}} días de anticipación y se fijan de común acuerdo según las necesidades del servicio.\n\n## Reglas\n\nLas vacaciones no pueden sustituirse por dinero mientras dure el contrato y deben disfrutarse dentro de los plazos que fija la ley.`, [N('aviso', 'Días de anticipación para solicitarlas', 'Days’ notice to request', 'Vorlauf in Tagen für den Antrag')]),
  policy('politica-denuncias', 'Política de denuncias internas', 'Whistleblower protection policy', 'Richtlinie zum Schutz von Hinweisgebern', 'Para que el personal reporte irregularidades sin temor a represalias.', 'For staff to report wrongdoing without fear of retaliation.', 'Damit Mitarbeitende Fehlverhalten ohne Angst vor Vergeltung melden können.',
    `## Qué se puede reportar\n\nFraude, corrupción, incumplimientos legales, riesgos de seguridad y violaciones a las políticas internas.\n\n## Protección\n\nNadie sufrirá despido, sanción ni trato desfavorable por reportar de buena fe. Las represalias constituyen falta grave.\n\n## Confidencialidad\n\nLa identidad de quien reporta se mantendrá en reserva en la medida que la ley lo permita. Se aceptan reportes anónimos.`),

  // ---------- leases and property ----------
  contract('alquiler-comercial', 'inmobiliario', ['Contrato de alquiler de local comercial', 'Commercial lease agreement', 'Gewerbemietvertrag'], ['Para alquilar un local, oficina o nave para un negocio.', 'To lease premises, an office or a warehouse for a business.', 'Um ein Ladenlokal, ein Büro oder ein Lager für ein Geschäft zu mieten.'], LANDLORD, TENANT,
    [T('inmueble', 'Local (dirección y descripción)', 'Premises (address and description)', 'Mietobjekt (Adresse und Beschreibung)'), T('uso', 'Actividad comercial permitida', 'Permitted business use', 'Erlaubte gewerbliche Nutzung'), M('renta', 'Renta mensual', 'Monthly rent', 'Monatsmiete'), N('dia', 'Día de pago de cada mes', 'Payment day of each month', 'Zahltag jedes Monats'), M('deposito', 'Depósito', 'Deposit', 'Kaution'), D('inicio', 'Inicio', 'Start', 'Beginn'), N('meses', 'Duración en meses', 'Term in months', 'Laufzeit in Monaten'), T('aumento', 'Aumento anual de la renta', 'Annual rent increase', 'Jährliche Mieterhöhung')],
    [
      ['Objeto', '[A] alquila a [B] el siguiente local: {{inmueble}}, para destinarlo exclusivamente a: {{uso}}.'],
      ['Duración', 'El alquiler inicia el {{inicio}} y dura {{meses}} meses. Se renovará por acuerdo escrito.'],
      ['Renta', 'La renta mensual es de {{renta}}, pagadera por adelantado el día {{dia}} de cada mes. Aumento anual: {{aumento}}.'],
      ['Depósito', '[B] entrega {{deposito}} en depósito, que no devenga intereses, no se imputa a rentas y se devolverá al terminar, deducidos daños y deudas.'],
      ['Gastos y permisos', 'Corren por cuenta de [B] los servicios, el mantenimiento ordinario, los arbitrios y los permisos de su negocio.'],
      ['Mejoras', '[B] no hará modificaciones sin autorización escrita. Las mejoras quedarán en beneficio del inmueble sin compensación, salvo pacto distinto.'],
      ['Cesión y subalquiler', '[B] no podrá ceder este contrato ni subalquilar sin consentimiento escrito de [A].'],
      ['Punto comercial', 'Las partes reconocen que [B] no ha pagado suma alguna por concepto de punto comercial.'],
      C.breach,
    ], { notary: true }),

  contract('cesion-alquiler', 'inmobiliario', ['Cesión de contrato de alquiler', 'Assignment of lease', 'Übertragung des Mietvertrags'], ['Para traspasar su alquiler de vivienda o local a otro inquilino.', 'To transfer your residential or commercial lease to another tenant.', 'Um Ihren Wohn- oder Gewerbemietvertrag auf einen anderen Mieter zu übertragen.'], ['EL CEDENTE', 'Inquilino actual', 'Current tenant', 'Bisheriger Mieter'], ['EL CESIONARIO', 'Nuevo inquilino', 'New tenant', 'Neuer Mieter'],
    [T('inmueble', 'Inmueble', 'Property', 'Mietobjekt'), T('propietario', 'Propietario', 'Landlord', 'Vermieter'), D('fecha_contrato', 'Fecha del contrato de alquiler', 'Lease date', 'Datum des Mietvertrags'), D('efectiva', 'Fecha de la cesión', 'Assignment date', 'Datum der Übertragung')],
    [
      ['Cesión', '[A] cede a [B], con efecto al {{efectiva}}, sus derechos y obligaciones en el contrato de alquiler del inmueble {{inmueble}}, suscrito el {{fecha_contrato}} con {{propietario}}.'],
      ['Obligaciones', '[B] pagará la renta y cumplirá el contrato a partir de esa fecha. [A] responde por lo anterior.'],
      ['Depósito', 'Las partes arreglan entre sí el reembolso del depósito entregado por [A].'],
      ['Consentimiento del propietario', 'Esta cesión solo surtirá efecto con el consentimiento escrito de {{propietario}}.'],
    ]),

  contract('subalquiler', 'inmobiliario', ['Contrato de subalquiler', 'Sublease agreement', 'Untermietvertrag'], ['Para subalquilar todo o parte del inmueble que usted alquila.', 'To sublet all or part of the property you rent.', 'Um die gemietete Immobilie ganz oder teilweise unterzuvermieten.'], ['EL INQUILINO PRINCIPAL', 'Inquilino principal', 'Head tenant', 'Hauptmieter'], ['EL SUBINQUILINO', 'Subinquilino', 'Subtenant', 'Untermieter'],
    [T('inmueble', 'Inmueble o parte que se subalquila', 'Property or part being sublet', 'Untervermietete Immobilie oder untervermieteter Teil'), T('propietario', 'Propietario', 'Landlord', 'Vermieter'), M('renta', 'Renta mensual', 'Monthly rent', 'Monatsmiete'), M('deposito', 'Depósito', 'Deposit', 'Kaution'), D('inicio', 'Inicio', 'Start', 'Beginn'), D('fin', 'Término', 'End', 'Ende')],
    [
      ['Objeto', '[A] subalquila a [B]: {{inmueble}}, del {{inicio}} al {{fin}}.'],
      ['Renta y depósito', 'Renta mensual de {{renta}}, por adelantado. Depósito de {{deposito}}, reembolsable al terminar.'],
      ['Contrato principal', '[B] declara conocer el contrato de alquiler entre [A] y {{propietario}}, y cumplirá sus reglas de uso. El subalquiler termina si termina el contrato principal.'],
      ['Consentimiento del propietario', 'Este subalquiler requiere el consentimiento escrito de {{propietario}}, que se anexa.'],
      C.breach,
    ]),

  ...[['consentimiento-cesion-alquiler', 'Consentimiento del propietario a la cesión del alquiler', 'Landlord consent to assignment', 'Zustimmung des Vermieters zur Vertragsübertragung', 'la cesión del contrato de alquiler a favor de', 'El inquilino original sigue respondiendo solidariamente por las obligaciones del contrato, salvo que yo le otorgue descargo por escrito.'], ['consentimiento-subalquiler', 'Consentimiento del propietario al subalquiler', 'Landlord consent to sublease', 'Zustimmung des Vermieters zur Untervermietung', 'el subalquiler a favor de', 'El inquilino sigue siendo el único responsable frente a mí por la renta y el cumplimiento del contrato.']].map(([id, es, en, de, what, tail]) =>
    single(id, 'inmobiliario', [es, en, de], ['Para que el dueño autorice por escrito el cambio de ocupante.', 'For the owner to authorize the change of occupant in writing.', 'Damit der Eigentümer den Wechsel des Bewohners schriftlich genehmigt.'], 'EL PROPIETARIO',
      [T('inmueble', 'Inmueble', 'Property', 'Mietobjekt'), T('inquilino', 'Inquilino', 'Tenant', 'Mieter'), T('tercero', 'Nuevo ocupante', 'New occupant', 'Neuer Bewohner')],
      `en su calidad de propietario del inmueble {{inmueble}}, alquilado a {{inquilino}}, CONSIENTE ${what} {{tercero}}.

${tail} Este consentimiento no autoriza cesiones ni subalquileres posteriores.`, { label: ['Propietario', 'Landlord', 'Vermieter'] })),

  letter('devolucion-deposito', 'inmobiliario', ['Carta de devolución de depósito', 'Landlord letter returning security deposit', 'Schreiben des Vermieters zur Rückzahlung der Kaution'], ['Para liquidar el depósito al terminar un alquiler.', 'To settle the deposit when a lease ends.', 'Um die Kaution bei Ende des Mietverhältnisses abzurechnen.'],
    [T('inmueble', 'Inmueble', 'Property', 'Mietobjekt'), M('deposito', 'Depósito recibido', 'Deposit received', 'Erhaltene Kaution'), TA('deducciones', 'Deducciones y su motivo', 'Deductions and reasons', 'Abzüge und Gründe', OPT), M('devuelto', 'Monto que se devuelve', 'Amount returned', 'Zurückgezahlter Betrag')],
    `Con motivo de la terminación del alquiler del inmueble {{inmueble}}, le presento la liquidación del depósito de {{deposito}} que usted entregó.{{#if deducciones}}

Deducciones: {{deducciones}}{{/if}}

Monto que se le devuelve: {{devuelto}}. Con su recibo, las partes se otorgan descargo por concepto del depósito.`, { role: 'EL PROPIETARIO' }),
  letter('bienvenida-inquilino', 'inmobiliario', ['Carta de bienvenida al inquilino', 'Landlord welcome letter', 'Willkommensschreiben des Vermieters'], ['Para entregar la información práctica al nuevo inquilino.', 'To give a new tenant the practical information.', 'Um einem neuen Mieter die praktischen Informationen zu geben.'],
    [T('inmueble', 'Inmueble', 'Property', 'Mietobjekt'), T('pago', 'Cómo y cuándo pagar la renta', 'How and when to pay rent', 'Wie und wann die Miete gezahlt wird'), T('emergencias', 'Contacto para averías', 'Contact for repairs', 'Ansprechpartner für Reparaturen'), TA('reglas', 'Reglas y datos útiles', 'Rules and useful details', 'Regeln und nützliche Hinweise')],
    `Le doy la bienvenida al inmueble {{inmueble}}.

Pago de la renta: {{pago}}.
Averías y urgencias: {{emergencias}}.

{{reglas}}

Le deseo una estancia agradable.`, { role: 'EL PROPIETARIO' }),
  contract('terminacion-alquiler', 'inmobiliario', ['Acuerdo de terminación de alquiler', 'Termination of lease', 'Aufhebung des Mietvertrags'], ['Para terminar un alquiler de común acuerdo y entregar el inmueble.', 'To end a lease by mutual agreement and hand back the property.', 'Um einen Mietvertrag einvernehmlich zu beenden und die Immobilie zurückzugeben.'], LANDLORD, TENANT,
    [T('inmueble', 'Inmueble', 'Property', 'Mietobjekt'), D('entrega', 'Fecha de entrega', 'Hand-back date', 'Datum der Rückgabe'), TA('saldos', 'Saldos y depósito', 'Balances and deposit', 'Offene Beträge und Kaution')],
    [
      ['Terminación', 'Las partes dan por terminado el contrato de alquiler del inmueble {{inmueble}}. [B] lo entregará desocupado, limpio y con sus llaves el {{entrega}}.'],
      ['Liquidación', '{{saldos}}'],
      ['Descargo', 'Cumplido lo anterior y verificado el estado del inmueble, las partes se otorgan descargo recíproco.'],
    ]),
  letter('intimacion-pago-alquiler', 'inmobiliario', ['Intimación de pago de alquileres vencidos', 'Notice to pay rent or quit', 'Zahlungsaufforderung mit Räumungsandrohung'], ['Para reclamar formalmente la renta atrasada antes de acudir al tribunal.', 'To formally demand overdue rent before going to court.', 'Um überfällige Miete förmlich einzufordern, bevor Sie vor Gericht gehen.'],
    [T('inmueble', 'Inmueble', 'Property', 'Mietobjekt'), T('meses', 'Meses adeudados', 'Months owed', 'Geschuldete Monate'), M('monto', 'Total adeudado', 'Total owed', 'Geschuldeter Gesamtbetrag'), N('dias', 'Días para pagar', 'Days to pay', 'Tage bis zur Zahlung')],
    `Usted adeuda la renta del inmueble {{inmueble}} correspondiente a: {{meses}}, por un total de {{monto}}.

Le requiero pagar esa suma dentro de {{dias}} días contados desde la recepción de esta carta. De no hacerlo, iniciaré ante el tribunal competente la demanda en cobro de alquileres, resiliación del contrato y desalojo, con cargo a usted de las costas.

Esta carta no implica renuncia a ningún derecho.`, { role: 'EL PROPIETARIO' }),
  contract('administracion-propiedad', 'inmobiliario', ['Contrato de administración de propiedad', 'Property management agreement', 'Hausverwaltungsvertrag'], ['Para encargar a un administrador el alquiler y cuidado de su inmueble.', 'To entrust a manager with renting and looking after your property.', 'Um einen Verwalter mit der Vermietung und Betreuung Ihrer Immobilie zu beauftragen.'], ['EL PROPIETARIO', 'Propietario', 'Owner', 'Eigentümer/Bauherr'], ['EL ADMINISTRADOR', 'Administrador', 'Manager', 'Verwalter'],
    [T('inmueble', 'Inmueble', 'Property', 'Mietobjekt'), T('honorario', 'Honorario del administrador', 'Manager’s fee', 'Vergütung des Verwalters'), M('tope', 'Gasto máximo sin autorización', 'Maximum expense without approval', 'Höchstausgabe ohne Genehmigung'), N('meses', 'Duración en meses', 'Term in months', 'Laufzeit in Monaten')],
    [
      ['Objeto', '[A] encarga a [B] la administración del inmueble {{inmueble}}: promoverlo, seleccionar inquilinos, cobrar rentas, atender reparaciones y pagar servicios.'],
      ['Honorario', '{{honorario}}'],
      ['Rendición de cuentas', '[B] depositará a [A] las rentas cobradas, menos su honorario y los gastos documentados, dentro de los primeros diez (10) días de cada mes, con un informe.'],
      ['Límites', '[B] no firmará contratos de alquiler mayores de un año ni hará gastos superiores a {{tope}} sin autorización escrita, salvo urgencia.'],
      ['Duración', 'Este contrato regirá por {{meses}} meses.'], C.term,
    ]),
  contract('promesa-venta-inmueble', 'inmobiliario', ['Promesa de venta de inmueble', 'Property sale agreement', 'Kaufvorvertrag für eine Immobilie'], ['Para reservar la compra de un inmueble mientras se completa el pago.', 'To lock in the purchase of a property while payment is completed.', 'Um den Kauf einer Immobilie zu sichern, bis die Zahlung abgeschlossen ist.'], ['EL VENDEDOR', 'Vendedor', 'Seller', 'Verkäufer'], ['EL COMPRADOR', 'Comprador', 'Buyer', 'Käufer'],
    [TA('inmueble', 'Inmueble (ubicación, parcela, matrícula, área)', 'Property (location, parcel, title number, area)', 'Immobilie (Lage, Parzelle, Nummer des Eigentumstitels, Fläche)'), M('precio', 'Precio', 'Price', 'Preis'), M('inicial', 'Pago inicial', 'Down payment', 'Anzahlung'), T('saldo', 'Cómo y cuándo se paga el saldo', 'How and when the balance is paid', 'Wie und wann der Restbetrag gezahlt wird'), D('entrega', 'Fecha de firma definitiva y entrega', 'Closing and handover date', 'Datum von Abschluss und Übergabe')],
    [
      ['Promesa', '[A] promete vender a [B], quien promete comprar, el siguiente inmueble: {{inmueble}}'],
      ['Precio', 'El precio es de {{precio}}. [B] entrega en este acto {{inicial}} como inicial; el saldo se pagará así: {{saldo}}.'],
      ['Firma definitiva', 'El contrato definitivo se firmará y el inmueble se entregará a más tardar el {{entrega}}, contra el pago del saldo y la entrega del certificado de título.'],
      ['Garantías', '[A] garantiza que es propietario, que el inmueble está libre de cargas, gravámenes, ocupantes y deudas de impuestos, y se obliga a no venderlo ni gravarlo mientras rija esta promesa.'],
      ['Incumplimiento', 'Si [B] no paga el saldo, [A] podrá resolver la promesa y retener el diez por ciento (10 %) del precio como indemnización, devolviendo el resto. Si incumple [A], devolverá lo recibido más una suma igual.'],
      ['Gastos', 'El impuesto de transferencia y los gastos de registro corren por cuenta de [B], salvo pacto distinto.'],
    ], { notary: true }),

  ...[['alquiler-equipos', 'equipos', 'Equipment lease agreement', 'Mietvertrag für Ausrüstung', 'Ausrüstung', 'los siguientes equipos'], ['alquiler-vehiculo', 'vehículo', 'Vehicle lease agreement', 'Fahrzeugmietvertrag', 'ein Fahrzeug', 'el siguiente vehículo'], ['alquiler-almacen', 'espacio de almacenamiento', 'Storage rental agreement', 'Mietvertrag für einen Lagerraum', 'einen Lagerraum', 'el siguiente espacio de almacenamiento']].map(([id, es, en, de, deWhat, what]) =>
    contract(id, 'inmobiliario', [`Contrato de alquiler de ${es}`, en, de], [`Para alquilar ${es} con renta, plazo y responsabilidades claras.`, `To rent ${en.replace(/ (lease|rental) agreement/i, '').toLowerCase()} with clear rent, term and responsibilities.`, `Um ${deWhat} mit klarer Miete, Laufzeit und Verantwortung zu mieten.`], ['EL ARRENDADOR', 'Arrendador', 'Lessor', 'Vermieter'], ['EL ARRENDATARIO', 'Arrendatario', 'Lessee', 'Mieter'],
      [TA('bien', 'Descripción', 'Description', 'Beschreibung'), M('renta', 'Renta', 'Rent', 'Miete'), T('periodo', 'Periodicidad de la renta', 'Rent period', 'Mietzeitraum'), M('deposito', 'Depósito', 'Deposit', 'Kaution'), D('inicio', 'Inicio', 'Start', 'Beginn'), D('fin', 'Término', 'End', 'Ende')],
      [
        ['Objeto', `[A] alquila a [B] ${what}: {{bien}}`],
        ['Plazo', 'Del {{inicio}} al {{fin}}.'],
        ['Renta y depósito', 'Renta de {{renta}}, con la siguiente periodicidad: {{periodo}}, por adelantado. Depósito de {{deposito}}, reembolsable al terminar, deducidos daños y deudas.'],
        ['Uso y cuidado', '[B] usará lo alquilado conforme a su destino, no lo cederá ni subalquilará, y responde por su pérdida, robo o daño, salvo el desgaste normal.'],
        ['Devolución', 'Al terminar, [B] devolverá lo alquilado en el estado en que lo recibió. Cada día de retraso genera renta proporcional.'],
        C.breach,
      ])),

  // ---------- loans, sales and collections ----------
  pagare('pagare-pago-unico', 'Pagaré con pago único', 'Promissory note (lump-sum payment)', 'Schuldschein (Zahlung in einer Summe)', 'Para un préstamo que se devuelve en un solo pago.', 'For a loan repaid in one payment.', 'Für ein Darlehen, das in einer Zahlung zurückgezahlt wird.', [D('vencimiento', 'Fecha de pago', 'Payment date', 'Zahlungsdatum')], 'EL DEUDOR pagará la totalidad en un solo pago el {{vencimiento}}.'),
  pagare('pagare-cuotas', 'Pagaré a cuotas', 'Promissory note (installments)', 'Schuldschein (Ratenzahlung)', 'Para un préstamo que se devuelve en cuotas.', 'For a loan repaid in installments.', 'Für ein Darlehen, das in Raten zurückgezahlt wird.', [N('cuotas', 'Número de cuotas', 'Number of installments', 'Anzahl der Raten'), M('cuota', 'Monto de cada cuota', 'Amount of each installment', 'Höhe jeder Rate'), T('periodo', 'Periodicidad (mensual, quincenal)', 'Frequency (monthly, biweekly)', 'Häufigkeit (monatlich, zweiwöchentlich)'), D('primera', 'Fecha de la primera cuota', 'First installment date', 'Datum der ersten Rate')], 'EL DEUDOR pagará en {{cuotas}} cuotas de {{cuota}} cada una, con periodicidad {{periodo}}, la primera el {{primera}}.'),
  pagare('pagare-cuotas-pago-final', 'Pagaré a cuotas con pago final mayor', 'Promissory note (installments with balloon payment)', 'Schuldschein (Raten mit Schlusszahlung)', 'Para cuotas pequeñas y un pago grande al final.', 'For small installments and a large final payment.', 'Für kleine Raten und eine große Schlusszahlung.', [N('cuotas', 'Número de cuotas', 'Number of installments', 'Anzahl der Raten'), M('cuota', 'Monto de cada cuota', 'Amount of each installment', 'Höhe jeder Rate'), D('primera', 'Fecha de la primera cuota mensual', 'First monthly installment date', 'Datum der ersten Monatsrate'), M('final', 'Pago final', 'Final payment', 'Schlusszahlung'), D('vencimiento', 'Fecha del pago final', 'Final payment date', 'Datum der Schlusszahlung')], 'EL DEUDOR pagará {{cuotas}} cuotas mensuales de {{cuota}} cada una, la primera el {{primera}}, y un pago final de {{final}} el {{vencimiento}}.'),
  pagare('pagare-solo-intereses', 'Pagaré con pago de solo intereses y capital al final', 'Promissory note (interest-only with balloon payment)', 'Schuldschein (nur Zinsen, mit Schlusszahlung)', 'Para pagar intereses cada mes y el capital al vencimiento.', 'To pay interest monthly and principal at maturity.', 'Um monatlich Zinsen und das Kapital bei Fälligkeit zu zahlen.', [D('vencimiento', 'Fecha de pago del capital', 'Principal due date', 'Fälligkeitsdatum des Kapitals')], 'EL DEUDOR pagará mensualmente los intereses pactados y la totalidad del capital el {{vencimiento}}.'),
  pagare('pagare-a-la-vista', 'Pagaré a la vista', 'Demand promissory note', 'Schuldschein auf Abruf', 'Para un préstamo que el acreedor puede cobrar cuando lo requiera.', 'For a loan the creditor may call at any time.', 'Für ein Darlehen, das der Gläubiger jederzeit zurückfordern kann.', [N('dias', 'Días para pagar tras el requerimiento', 'Days to pay after demand', 'Tage bis zur Zahlung nach Aufforderung')], 'EL DEUDOR pagará la totalidad dentro de {{dias}} días contados desde que EL ACREEDOR se lo requiera por escrito.'),
  pagare('pagare-arras', 'Pagaré por depósito de reserva (arras)', 'Earnest money promissory note', 'Schuldschein für eine Anzahlung', 'Para documentar el depósito prometido en una compra de inmueble.', 'To document the deposit promised in a property purchase.', 'Um die bei einem Immobilienkauf zugesagte Anzahlung zu dokumentieren.', [T('operacion', 'Compra a la que corresponde', 'Purchase it relates to', 'Zugehöriger Kauf'), D('vencimiento', 'Fecha de pago', 'Payment date', 'Zahlungsdatum')], 'Esta suma corresponde al depósito de reserva de la siguiente operación: {{operacion}}, y se pagará el {{vencimiento}}.'),

  ...[['venta-embarcacion', 'embarcación', 'Boat bill of sale', 'Kaufvertrag für ein Boot', 'ein Boot', 'Embarcación (tipo, marca, eslora, matrícula, motor)', 'Boat (type, make, length, registration, engine)', 'Boot (Typ, Marke, Länge, Registrierung, Motor)', 'El comprador realizará el cambio de titular ante la Armada de República Dominicana y demás autoridades competentes.'], ['venta-motocicleta', 'motocicleta', 'Motorcycle bill of sale', 'Kaufvertrag für ein Motorrad', 'ein Motorrad', 'Motocicleta (marca, modelo, año, color, chasis, placa)', 'Motorcycle (make, model, year, color, chassis, plate)', 'Motorrad (Marke, Modell, Baujahr, Farbe, Fahrgestellnummer, Kennzeichen)', 'El comprador realizará el traspaso de la matrícula ante la Dirección General de Impuestos Internos.']].map(([id, es, en, de, deWhat, les, len, lde, tail]) =>
    contract(id, 'ventas', [`Contrato de venta de ${es}`, en, de], [`Para vender o comprar una ${es} entre particulares.`, `To sell or buy a ${en.replace(' bill of sale', '').toLowerCase()} between private parties.`, `Um ${deWhat} zwischen Privatpersonen zu verkaufen oder zu kaufen.`], ['EL VENDEDOR', 'Vendedor', 'Seller', 'Verkäufer'], ['EL COMPRADOR', 'Comprador', 'Buyer', 'Käufer'],
      [TA('bien', les, len, lde), M('precio', 'Precio', 'Price', 'Preis')],
      [
        ['Objeto', `[A] vende a [B], con todas las garantías de derecho: {{bien}}`],
        ['Precio', 'El precio es de {{precio}}, que [A] declara haber recibido, otorgando descargo.'],
        ['Propiedad y cargas', '[A] declara que el bien es de su propiedad y está libre de gravámenes, oposiciones y deudas.'],
        ['Estado y traspaso', `[B] lo recibe en el estado en que se encuentra, tras haberlo revisado. ${tail}`],
      ], { notary: true })),
  animalSale('venta-perro', 'perro', 'Dog bill of sale', 'Kaufvertrag für einen Hund', 'perro', 'einen Hund'),
  animalSale('venta-gato', 'gato', 'Cat bill of sale', 'Kaufvertrag für eine Katze', 'gato', 'eine Katze'),

  contract('venta-vehiculo-financiada', 'ventas', ['Contrato de venta de vehículo con saldo a plazos', 'Automobile bill of sale with promissory note', 'Fahrzeugkaufvertrag mit Schuldschein'], ['Para vender un vehículo recibiendo parte del precio a plazos.', 'To sell a vehicle with part of the price paid over time.', 'Um ein Fahrzeug zu verkaufen, bei dem ein Teil des Preises später gezahlt wird.'], ['EL VENDEDOR', 'Vendedor', 'Seller', 'Verkäufer'], ['EL COMPRADOR', 'Comprador', 'Buyer', 'Käufer'],
    [TA('vehiculo', 'Vehículo (marca, modelo, año, color, chasis, placa)', 'Vehicle (make, model, year, color, chassis, plate)', 'Fahrzeug (Marke, Modell, Baujahr, Farbe, Fahrgestellnummer, Kennzeichen)'), M('precio', 'Precio', 'Price', 'Preis'), M('inicial', 'Pago inicial', 'Down payment', 'Anzahlung'), T('cuotas', 'Cómo se paga el saldo', 'How the balance is paid', 'Wie der Restbetrag gezahlt wird')],
    [
      ['Objeto', '[A] vende a [B] el siguiente vehículo: {{vehiculo}}'],
      ['Precio', 'El precio es de {{precio}}. [B] paga en este acto {{inicial}} y el saldo así: {{cuotas}}.'],
      ['Garantía del saldo', 'Mientras exista saldo pendiente, [B] no venderá ni gravará el vehículo, lo mantendrá asegurado y consiente la inscripción de la oposición o garantía que corresponda. El traspaso de la matrícula se completará al pago total.'],
      ['Incumplimiento', 'La falta de pago de dos cuotas hará exigible la totalidad del saldo y permitirá a [A] ejecutar su garantía conforme a la ley.'],
      ['Estado', '[B] recibe el vehículo en el estado en que se encuentra y asume desde hoy la responsabilidad por su uso.'],
    ], { notary: true }),

  contract('acuerdo-pago-deuda', 'ventas', ['Acuerdo de pago y transacción de deuda', 'Debt settlement agreement', 'Schuldenvergleich'], ['Para renegociar una deuda vencida con rebaja o plazos.', 'To renegotiate an overdue debt with a discount or installments.', 'Um eine überfällige Schuld mit Nachlass oder in Raten neu zu verhandeln.'], ['EL ACREEDOR', 'Acreedor', 'Creditor', 'Gläubiger'], ['EL DEUDOR', 'Deudor', 'Debtor', 'Schuldner'],
    [TA('origen', 'Origen de la deuda', 'Origin of the debt', 'Ursprung der Schuld'), M('original', 'Monto adeudado', 'Amount owed', 'Geschuldeter Betrag'), M('acordado', 'Monto acordado', 'Agreed amount', 'Vereinbarter Betrag'), T('forma_pago', 'Cómo y cuándo se paga', 'How and when it is paid', 'Wie und wann gezahlt wird')],
    [
      ['Reconocimiento', '[B] reconoce deber a [A] la suma de {{original}}, por: {{origen}}'],
      ['Acuerdo', '[A] acepta recibir como pago total la suma de {{acordado}}, que [B] pagará así: {{forma_pago}}.'],
      ['Descargo', 'Recibido el pago completo, [A] otorgará descargo total y desistirá de toda acción de cobro. Este acuerdo tiene carácter de transacción conforme al Código Civil.'],
      ['Incumplimiento', 'Si [B] incumple cualquier pago, este acuerdo quedará sin efecto y [A] podrá cobrar la deuda original, deducido lo recibido.'],
    ]),

  single('descargo-pagare', 'ventas', ['Descargo y cancelación de pagaré', 'Release of promissory note', 'Quittung über die Tilgung eines Schuldscheins'], ['Para dejar constancia de que un pagaré fue pagado por completo.', 'To record that a promissory note has been paid in full.', 'Um festzuhalten, dass ein Schuldschein vollständig bezahlt wurde.'], 'EL ACREEDOR',
    [T('deudor', 'Deudor', 'Debtor', 'Schuldner'), D('fecha_pagare', 'Fecha del pagaré', 'Date of the note', 'Datum des Schuldscheins'), M('monto', 'Monto del pagaré', 'Amount of the note', 'Betrag des Schuldscheins')],
    `DECLARA haber recibido de {{deudor}} el pago total del pagaré de fecha {{fecha_pagare}}, por la suma de {{monto}}, con sus intereses. En consecuencia otorga descargo total y definitivo, declara cancelado el pagaré y consiente la radiación de las garantías que lo respaldaban.`, { label: ['Acreedor', 'Creditor', 'Gläubiger'] }),

  letter('intimacion-pago-pagare', 'ventas', ['Intimación de pago de pagaré', 'Demand for payment on promissory note', 'Zahlungsaufforderung aus einem Schuldschein'], ['Para exigir el pago de un pagaré vencido o a la vista.', 'To demand payment of an overdue or demand note.', 'Um die Zahlung eines fälligen oder auf Abruf zahlbaren Schuldscheins zu verlangen.'],
    [D('fecha_pagare', 'Fecha del pagaré', 'Date of the note', 'Datum des Schuldscheins'), M('monto', 'Saldo adeudado', 'Balance owed', 'Offener Betrag'), N('dias', 'Días para pagar', 'Days to pay', 'Tage bis zur Zahlung')],
    `Usted suscribió a mi favor un pagaré el {{fecha_pagare}}. A la fecha adeuda {{monto}}, más los intereses pactados.

Le requiero pagar la totalidad dentro de {{dias}} días contados desde la recepción de esta carta. De no hacerlo, procederé al cobro judicial, con cargo a usted de intereses, gastos y honorarios.`, { role: 'EL ACREEDOR' }),
  letter('aviso-incumplimiento-pagare', 'ventas', ['Aviso de incumplimiento de pagaré a cuotas', 'Notice of default on installment promissory note', 'Verzugsmitteilung bei einem Ratenschuldschein'], ['Para avisar al deudor que dejó de pagar una cuota.', 'To notify the debtor of a missed installment.', 'Um den Schuldner über eine versäumte Rate zu informieren.'],
    [D('fecha_pagare', 'Fecha del pagaré', 'Date of the note', 'Datum des Schuldscheins'), T('cuotas', 'Cuotas vencidas', 'Installments overdue', 'Überfällige Raten'), M('monto', 'Monto vencido', 'Amount overdue', 'Überfälliger Betrag'), N('dias', 'Días para ponerse al día', 'Days to cure', 'Tage zur Behebung')],
    `Conforme al pagaré que usted suscribió el {{fecha_pagare}}, se encuentran vencidas las siguientes cuotas: {{cuotas}}, por un total de {{monto}}.

Si no paga dentro de {{dias}} días, ejerceré mi derecho a declarar vencida la totalidad de la deuda y a cobrarla por las vías legales.`, { role: 'EL ACREEDOR' }),
  letter('dispensa-incumplimiento', 'ventas', ['Dispensa de incumplimiento de préstamo', 'Waiver of loan default', 'Verzicht auf die Geltendmachung eines Zahlungsverzugs'], ['Para perdonar por escrito un atraso sin renunciar a cobrar en adelante.', 'To excuse a late payment in writing without waiving future rights.', 'Um eine verspätete Zahlung schriftlich zu entschuldigen, ohne auf künftige Rechte zu verzichten.'],
    [TA('incumplimiento', 'Incumplimiento que se dispensa', 'Default being waived', 'Betroffener Verzug'), D('nueva', 'Nueva fecha para cumplir', 'New date to comply', 'Neuer Termin zur Erfüllung')],
    `Por esta vez dispenso el siguiente incumplimiento de su préstamo: {{incumplimiento}}. Deberá ponerse al día a más tardar el {{nueva}}.

Esta dispensa es excepcional, no modifica las demás condiciones del préstamo ni implica renuncia a mis derechos ante futuros incumplimientos.`, { role: 'EL ACREEDOR' }),
  letter('cheque-devuelto', 'ventas', ['Aviso de cheque devuelto', 'Notice of returned check', 'Mitteilung über einen geplatzten Scheck'], ['Para reclamar el pago de un cheque sin fondos.', 'To demand payment of a bounced check.', 'Um die Zahlung eines nicht eingelösten Schecks zu verlangen.'],
    [T('cheque', 'Número de cheque y banco', 'Check number and bank', 'Schecknummer und Bank'), D('fecha_cheque', 'Fecha del cheque', 'Check date', 'Datum des Schecks'), M('monto', 'Monto', 'Amount', 'Betrag'), N('dias', 'Días para pagar', 'Days to pay', 'Tage bis zur Zahlung')],
    `El cheque núm. {{cheque}}, de fecha {{fecha_cheque}}, por {{monto}}, que usted emitió a mi favor, fue devuelto por el banco sin pagar.

Le requiero reponer su valor en efectivo o mediante cheque certificado dentro de {{dias}} días. Le recuerdo que la emisión de cheques sin provisión de fondos está sancionada por la Ley núm. 2859 sobre Cheques, y que procederé conforme a ella si no recibo el pago.`),
  letter('aviso-incumplimiento-contrato', 'negocios', ['Aviso de incumplimiento de contrato', 'Breach of contract notice', 'Mahnung wegen Vertragsverletzung'], ['Para exigir a la otra parte que cumpla antes de terminar el contrato.', 'To require the other party to perform before terminating the contract.', 'Um die andere Partei zur Erfüllung aufzufordern, bevor Sie den Vertrag beenden.'],
    [T('contrato', 'Contrato', 'Contract', 'Vertrag'), D('fecha_contrato', 'Fecha del contrato', 'Contract date', 'Datum des Vertrags'), TA('incumplimiento', 'Qué incumplió', 'What was breached', 'Was nicht eingehalten wurde'), N('dias', 'Días para corregir', 'Days to cure', 'Tage zur Behebung')],
    `Conforme al contrato de {{contrato}} que suscribimos el {{fecha_contrato}}, usted ha incumplido lo siguiente: {{incumplimiento}}

Le requiero subsanarlo dentro de {{dias}} días contados desde la recepción de esta carta. De no hacerlo, daré por terminado el contrato y reclamaré los daños y perjuicios. Esta carta vale puesta en mora.`),
  letter('acuse-queja-cliente', 'negocios', ['Acuse de recibo de queja de cliente', 'Acknowledgment of customer complaint', 'Eingangsbestätigung einer Kundenbeschwerde'], ['Para responder a un cliente que presentó un reclamo.', 'To respond to a customer who filed a complaint.', 'Um einem Kunden zu antworten, der eine Beschwerde eingereicht hat.'],
    [TA('queja', 'Resumen de la queja', 'Summary of the complaint', 'Zusammenfassung der Beschwerde'), N('dias', 'Días en que responderá', 'Days until you respond', 'Tage bis zu Ihrer Antwort'), T('contacto', 'Persona de contacto', 'Contact person', 'Ansprechperson')],
    `Recibimos su reclamación sobre: {{queja}}

Lamentamos los inconvenientes. Estamos revisando su caso y le daremos respuesta dentro de {{dias}} días. Mientras tanto puede comunicarse con: {{contacto}}.`),

  // ---------- personal ----------
  contract('convivencia', 'personal', ['Acuerdo de convivencia', 'Cohabitation agreement', 'Partnerschaftsvertrag für unverheiratete Paare'], ['Para parejas no casadas que quieren reglas claras sobre bienes y gastos.', 'For unmarried couples who want clear rules on property and expenses.', 'Für unverheiratete Paare, die klare Regeln zu Vermögen und Ausgaben wünschen.'], ['EL PRIMER CONVIVIENTE', 'Primer conviviente', 'First partner', 'Erster Gesellschafter'], ['EL SEGUNDO CONVIVIENTE', 'Segundo conviviente', 'Second partner', 'Zweiter Gesellschafter'],
    [TA('propios', 'Bienes propios de cada uno', 'Separate property of each', 'Eigenes Vermögen jeder Person'), TA('gastos', 'Cómo se reparten los gastos', 'How expenses are shared', 'Wie die Ausgaben geteilt werden'), TA('comunes', 'Bienes que compren juntos', 'Property bought together', 'Gemeinsam gekauftes Vermögen')],
    [
      ['Objeto', 'Las partes conviven en unión libre y regulan aquí los aspectos económicos de su convivencia.'],
      ['Bienes propios', 'Siguen siendo de cada uno: {{propios}}'],
      ['Gastos', '{{gastos}}'],
      ['Bienes comunes', '{{comunes}}'],
      ['Separación', 'Si la convivencia termina, cada uno conservará sus bienes propios y los comunes se repartirán según lo indicado, por acuerdo o mediante venta.'],
      ['Alcance', 'Este acuerdo no afecta los derechos de los hijos ni los que la Constitución y la ley reconocen a las uniones de hecho, que no pueden ser renunciados.'],
    ], { notary: true }),
  contract('adopcion-mascota', 'personal', ['Contrato de adopción de mascota', 'Pet adoption contract', 'Adoptionsvertrag für ein Haustier'], ['Para entregar un animal en adopción con compromisos de cuidado.', 'To place an animal for adoption with care commitments.', 'Um ein Tier mit Zusagen zu seiner Pflege zur Adoption zu geben.'], ['QUIEN ENTREGA', 'Quien entrega', 'Rehomer', 'Abgebende Person'], ['EL ADOPTANTE', 'Adoptante', 'Adopter', 'Adoptierende Person'],
    [TA('animal', 'Animal (especie, nombre, edad, señas)', 'Animal (species, name, age, markings)', 'Tier (Art, Name, Alter, Merkmale)'), TA('salud', 'Vacunas y salud', 'Vaccines and health', 'Impfungen und Gesundheit')],
    [
      ['Adopción', '[A] entrega en adopción a [B], quien lo recibe: {{animal}}. Salud: {{salud}}'],
      ['Compromisos', '[B] le dará alimento, techo, atención veterinaria y buen trato, no lo abandonará ni lo usará para peleas o cría comercial, conforme a la Ley núm. 248-12.'],
      ['Devolución', 'Si [B] no puede seguir cuidándolo, avisará primero a [A] para que lo reciba de vuelta.'],
    ]),
  contract('custodia-mascota', 'personal', ['Acuerdo de custodia de mascota', 'Pet custody agreement', 'Vereinbarung über das Sorgerecht für ein Haustier'], ['Para una pareja que se separa y comparte el cuidado de su mascota.', 'For a separating couple sharing care of their pet.', 'Für ein Paar, das sich trennt und die Betreuung seines Haustiers teilt.'], ['LA PRIMERA PARTE', 'Primera parte', 'First party', 'Erste Partei'], ['LA SEGUNDA PARTE', 'Segunda parte', 'Second party', 'Zweite Partei'],
    [T('animal', 'Mascota', 'Pet', 'Haustier'), TA('calendario', 'Con quién vivirá y visitas', 'Where it lives and visits', 'Wo es lebt und Besuche'), T('gastos', 'Reparto de gastos', 'Cost sharing', 'Kostenaufteilung')],
    [
      ['Objeto', 'Las partes regulan el cuidado de su mascota {{animal}}.'],
      ['Residencia y visitas', '{{calendario}}'],
      ['Gastos', 'Alimentación y veterinario: {{gastos}}.'],
      ['Decisiones', 'Las decisiones médicas importantes se tomarán de común acuerdo, salvo urgencia.'],
    ]),
];
