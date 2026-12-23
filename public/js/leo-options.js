/* What a person can tap instead of typing: the whole way from "I need help" to the right service, in one place.
 *
 *  AREAS   the first question ("¿De qué se trata?") and, under each area, the situations people come with, in their
 *          own words. Each situation names its service (sv: a catalog id) and the kind of matter whose questions a
 *          lawyer would ask next (tp: a topic of leo-mind.js), so a tap is never a guess. knows: the questions of that
 *          kind that the situation already answers, or that do not fit it.
 *          A service named under two areas has the same tp and knows in both: the first one decides.
 *  FACTS   ready answers to each of Leo's questions (public/js/leo.js, q_<topic>_<fact>).
 *  ASPECTS what people ask about a service once they see it.
 *
 * Every label is [Spanish, English, German]. An answer to a question for a figure, a length of time or a date must be
 * one LeoMind.readAnswer can read (test/leo-options.test.js). No page access here: the chat (leo-talk.js) draws them,
 * and the case page in the Oficina Digital offers the same FACTS (views/partials/leo-file-client.ejs).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LeoOptions = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // In the order people need them. The chat shows the first FIRST; the rest are behind "Más situaciones".
  var FIRST = 7;
  var AREAS = [
    { id: 'trabajo', t: ['Trabajo', 'Work', 'Arbeit'], in: [
      { t: ['Me despidieron', 'I was fired', 'Ich wurde entlassen'], sv: 'prestaciones-reclamo', tp: 'trabajo' },
      { t: ['Me deben salario o vacaciones', 'I am owed wages or vacation', 'Mir stehen Lohn oder Urlaub zu'], sv: 'salarios-atrasados', tp: 'reclamos', knows: ['contraparte'] },
      { t: ['Tuve un accidente en el trabajo', 'I had an accident at work', 'Ich hatte einen Arbeitsunfall'], sv: 'accidente-trabajo', tp: 'accidente', knows: ['seguro'] },
      { t: ['No me pagan la seguridad social', 'My social security is not being paid', 'Meine Sozialversicherung wird nicht bezahlt'], sv: 'empleador-no-paga-tss', tp: 'reclamos', knows: ['contraparte', 'monto'] },
      { t: ['Estoy embarazada o de licencia', 'I am pregnant or on leave', 'Ich bin schwanger oder im Mutterschutz'], sv: 'maternidad', tp: '' },
      { t: ['Me acosan o me discriminan', 'I am harassed or discriminated against', 'Ich werde belästigt oder diskriminiert'], sv: 'acoso-laboral', tp: 'reclamos', knows: ['monto'] },
      { t: ['Quiero irme en buenos términos', 'I want to leave on good terms', 'Ich möchte im Guten gehen'], sv: 'acuerdo-salida', tp: 'trabajo', knows: ['fecha', 'motivo'] },
      { t: ['Estoy enfermo y tengo problemas en el trabajo', 'I am ill and have trouble at work', 'Ich bin krank und habe Ärger bei der Arbeit'], sv: 'enfermedad-licencia-medica', tp: '' },
      { t: ['Me cambiaron el puesto, el horario o el sueldo', 'They changed my job, hours or pay', 'Stelle, Arbeitszeit oder Lohn wurden geändert'], sv: 'cambio-condiciones', tp: 'reclamos', knows: ['contraparte', 'monto'] },
      { t: ['Me dieron un contrato de trabajo para firmar', 'I was given an employment contract to sign', 'Ich soll einen Arbeitsvertrag unterschreiben'], sv: 'contrato-empleado', tp: '' },
      { t: ['Trabajo en una casa de familia', 'I work in a private home', 'Ich arbeite in einem Privathaushalt'], sv: 'trabajo-domestico', tp: '' },
      { t: ['Trabajo fijo, pero sin contrato de empleado', 'I work steadily but not as an employee', 'Ich arbeite fest, aber nicht als Angestellter'], sv: 'falso-independiente', tp: '' },
      { t: ['Soy extranjero y no me respetan en el trabajo', 'I am a foreigner and treated unfairly at work', 'Als Ausländer werde ich bei der Arbeit benachteiligt'], sv: 'trabajador-extranjero-derechos', tp: 'reclamos', knows: ['contraparte'] },
      { t: ['No me reparten la propina', 'I do not get my share of the tips', 'Ich bekomme meinen Trinkgeldanteil nicht'], sv: 'propina-legal', tp: 'reclamos', knows: ['contraparte'] },
      { t: ['Mi familiar murió y era empleado', 'My relative died while employed', 'Mein Angehöriger starb und war angestellt'], sv: 'muerte-trabajador', tp: '' }] },
    { id: 'familia', t: ['Familia o herencia', 'Family or inheritance', 'Familie oder Erbe'], in: [
      { t: ['Quiero divorciarme, estamos de acuerdo', 'I want a divorce and we both agree', 'Scheidung, wir sind uns einig'], sv: 'divorcio', tp: 'familia', knows: ['acuerdo'] },
      { t: ['Quiero divorciarme y no hay acuerdo', 'I want a divorce and we do not agree', 'Scheidung, wir sind uns nicht einig'], sv: 'divorcio-contencioso', tp: 'familia', knows: ['acuerdo'] },
      { t: ['Pensión, guarda o visitas de mis hijos', 'Support, custody or visits for my children', 'Unterhalt, Sorgerecht oder Umgang mit meinen Kindern'], sv: 'hijos', tp: 'familia', knows: ['hijos'] },
      { t: ['No me dejan ver a mi hijo', 'I am not allowed to see my child', 'Ich darf mein Kind nicht sehen'], sv: 'cambio-guarda', tp: 'familia', knows: ['hijos', 'acuerdo'] },
      { t: ['Sufro violencia en mi casa', 'I suffer violence at home', 'Ich erlebe Gewalt zu Hause'], sv: 'violencia', tp: 'violencia' },
      { t: ['Falleció un familiar y hay herencia', 'A relative died and there is an inheritance', 'Ein Angehöriger ist verstorben, es gibt ein Erbe'], sv: 'sucesion', tp: 'herencia' },
      { t: ['Un menor va a viajar', 'A child is going to travel', 'Ein Kind wird verreisen'], sv: 'viaje-menor', tp: '' },
      { t: ['Quiero hacer mi testamento', 'I want to make my will', 'Ich möchte mein Testament machen'], sv: 'testamento', tp: '' },
      { t: ['Los herederos no se ponen de acuerdo', 'The heirs cannot agree', 'Die Erben einigen sich nicht'], sv: 'particion-judicial', tp: 'herencia', knows: ['herederos'] },
      { t: ['Cobrar el dinero que dejó un fallecido', 'Collect money left by someone who died', 'Geld eines Verstorbenen auszahlen lassen'], sv: 'bienes-fallecido', tp: '' },
      { t: ['Me piden pensión y no puedo pagarla', 'I must pay child support and cannot', 'Ich soll Unterhalt zahlen und kann es nicht'], sv: 'demandado-pension', tp: '' },
      { t: ['Reconocer a un hijo o probar quién es el padre', 'Recognise a child or prove who the father is', 'Kind anerkennen oder Vaterschaft klären'], sv: 'paternidad', tp: '' },
      { t: ['Se llevaron a mi hijo y no lo devuelven', 'My child was taken and not returned', 'Mein Kind wurde mitgenommen und nicht zurückgebracht'], sv: 'retencion-menor-local', tp: '' },
      { t: ['Quiero divorciarme y no sé dónde está', 'I want a divorce and cannot find my spouse', 'Scheidung, Ehegatte unauffindbar'], sv: 'divorcio-conyuge-ausente', tp: 'familia', knows: ['acuerdo'] },
      { t: ['Quiero casarme', 'I want to get married', 'Ich möchte heiraten'], sv: 'matrimonio-civil', tp: '' },
      { t: ['Vivimos juntos sin casarnos', 'We live together without being married', 'Wir leben unverheiratet zusammen'], sv: 'union-libre', tp: '' }] },
    { id: 'casa', t: ['Casa, terreno o alquiler', 'Home, land or rent', 'Haus, Grundstück oder Miete'], in: [
      { t: ['Alquilo y tengo un problema', 'I rent and have a problem', 'Ich miete und habe ein Problem'], sv: 'inquilino', tp: 'alquiler' },
      { t: ['Mi inquilino no paga o no se va', 'My tenant does not pay or will not leave', 'Mein Mieter zahlt nicht oder zieht nicht aus'], sv: 'desalojo', tp: 'alquiler' },
      { t: ['Necesito un contrato de alquiler', 'I need a rental contract', 'Ich brauche einen Mietvertrag'], sv: 'alquiler', tp: '' },
      { t: ['Voy a comprar o vender un inmueble', 'I am buying or selling a property', 'Ich kaufe oder verkaufe eine Immobilie'], sv: 'compraventa', tp: 'inmueble' },
      { t: ['Mi terreno no tiene título o deslinde', 'My land has no title or survey', 'Mein Grundstück hat keinen Titel oder keine Vermessung'], sv: 'deslinde', tp: 'inmueble', knows: ['titulo', 'monto'] },
      { t: ['Se metieron en mi terreno', 'Someone moved onto my land', 'Jemand hat mein Grundstück besetzt'], sv: 'invasion', tp: 'reclamos', knows: ['monto'] },
      { t: ['Problemas con un vecino', 'Trouble with a neighbour', 'Ärger mit einem Nachbarn'], sv: 'vecinos', tp: 'reclamos', knows: ['contraparte', 'monto'] },
      { t: ['Vivo fuera y quiero comprar aquí', 'I live abroad and want to buy here', 'Ich lebe im Ausland und möchte hier kaufen'], sv: 'compra-extranjeros', tp: 'inmueble' },
      { t: ['Revisar un inmueble antes de comprarlo', 'Check a property before buying it', 'Immobilie vor dem Kauf prüfen'], sv: 'titulo', tp: 'inmueble', knows: ['titulo'] },
      { t: ['Compré y el título sigue a nombre de otro', 'I bought, but the title is in another name', 'Gekauft, aber der Titel läuft auf einen anderen'], sv: 'venta-no-transferida', tp: 'inmueble', knows: ['titulo'] },
      { t: ['Vivo hace años en un terreno sin papeles', 'I have lived for years on land without papers', 'Ich lebe seit Jahren auf Land ohne Papiere'], sv: 'titulacion-estado', tp: 'inmueble', knows: ['titulo', 'monto'] },
      { t: ['Un familiar o conocido no sale de mi casa', 'A relative or friend will not leave my home', 'Verwandte oder Bekannte ziehen nicht aus'], sv: 'ocupante-sin-contrato', tp: '' },
      { t: ['Compré en planos y no me entregan', 'I bought off-plan and it is not delivered', 'Neubau gekauft, aber nicht übergeben'], sv: 'proyecto-paralizado', tp: 'reclamos', knows: ['contraparte'] },
      { t: ['Problema con el condominio', 'A problem with the condominium', 'Problem mit der Eigentümergemeinschaft'], sv: 'administracion-condominio', tp: '' },
      { t: ['Hay filtraciones o daños por agua', 'There are leaks or water damage', 'Es gibt Lecks oder Wasserschäden'], sv: 'filtraciones', tp: 'reclamos', knows: ['monto'] },
      { t: ['Perdí el título de mi propiedad', 'I lost my property title', 'Ich habe meinen Eigentumstitel verloren'], sv: 'duplicado-titulo', tp: '' }] },
    { id: 'dinero', t: ['Dinero y deudas', 'Money and debts', 'Geld und Schulden'], in: [
      { t: ['Me deben dinero', 'Someone owes me money', 'Jemand schuldet mir Geld'], sv: 'cobro', tp: 'deuda' },
      { t: ['Debo y no puedo pagar', 'I owe money and cannot pay', 'Ich habe Schulden und kann nicht zahlen'], sv: 'deudas', tp: 'deuda', knows: ['documento'] },
      { t: ['Me estafaron', 'I was scammed', 'Ich wurde betrogen'], sv: 'estafa-abuso-confianza', tp: 'reclamos' },
      { t: ['Un cobrador me acosa', 'A debt collector harasses me', 'Ein Inkassobüro belästigt mich'], sv: 'acoso-cobradores', tp: '' },
      { t: ['Problema con mi banco', 'A problem with my bank', 'Ein Problem mit meiner Bank'], sv: 'banco-reclamo', tp: 'reclamos', knows: ['contraparte'] },
      { t: ['Mi buró de crédito está mal', 'My credit report is wrong', 'Meine Kreditauskunft ist falsch'], sv: 'buro-credito', tp: '' },
      { t: ['Me embargaron', 'My property or account was seized', 'Bei mir wurde gepfändet'], sv: 'levantamiento-embargo', tp: '' },
      { t: ['Compré algo y salió mal', 'I bought something and it went wrong', 'Ich habe etwas gekauft und es ging schief'], sv: 'consumidor', tp: 'reclamos' },
      { t: ['Un prestamista me cobra demasiado', 'A lender charges me too much', 'Ein Geldverleiher verlangt zu viel'], sv: 'prestamistas-usura', tp: '' },
      { t: ['Una app de préstamos me amenaza', 'A loan app threatens me', 'Eine Kredit-App bedroht mich'], sv: 'prestamos-apps', tp: '' },
      { t: ['Me dieron un cheque sin fondos', 'I was given a cheque that bounced', 'Ich bekam einen ungedeckten Scheck'], sv: 'cheque-sin-fondos', tp: 'deuda', knows: ['documento'] },
      { t: ['Me cobran la deuda de otra persona', 'I am charged for someone else’s debt', 'Ich soll die Schulden eines anderen zahlen'], sv: 'fiador-garante', tp: 'deuda', knows: ['documento'] },
      { t: ['Envié dinero a la cuenta equivocada', 'I sent money to the wrong account', 'Geld an das falsche Konto überwiesen'], sv: 'transferencia-error', tp: 'reclamos', knows: ['contraparte'] },
      { t: ['Problema con la luz, el agua o el teléfono', 'A problem with power, water or phone', 'Problem mit Strom, Wasser oder Telefon'], sv: 'servicios-publicos', tp: 'reclamos', knows: ['contraparte'] },
      { t: ['No me pagan el san', 'My savings circle (san) does not pay me', 'Mein Sparkreis (San) zahlt mich nicht aus'], sv: 'san-dinero-informal', tp: 'deuda' },
      { t: ['Voy a prestar dinero y quiero un papel', 'I am lending money and want it in writing', 'Ich verleihe Geld und möchte es schriftlich'], sv: 'pagare', tp: '' }] },
    { id: 'negocio', t: ['Mi negocio', 'My business', 'Mein Unternehmen'], in: [
      { t: ['Abrir una empresa con socios', 'Start a company with partners', 'Firma mit Partnern gründen'], sv: 'srl', tp: 'empresa', knows: ['socios'] },
      { t: ['Abrir una empresa yo solo', 'Start a company on my own', 'Firma allein gründen'], sv: 'eirl', tp: 'empresa', knows: ['socios'] },
      { t: ['Ya tengo un negocio y quiero ponerlo en regla', 'I have a business and want to register it', 'Mein Geschäft läuft schon, ich will es anmelden'], sv: 'formalizacion-negocio', tp: 'empresa' },
      { t: ['Hacer o revisar un contrato', 'Write or review a contract', 'Vertrag erstellen oder prüfen'], sv: 'contrato', tp: 'contratos' },
      { t: ['Registrar mi marca', 'Register my trademark', 'Meine Marke eintragen'], sv: 'marca', tp: 'pi' },
      { t: ['Permisos y licencias', 'Permits and licences', 'Genehmigungen und Lizenzen'], sv: 'licencias', tp: 'operar', knows: ['empresa'] },
      { t: ['La DGII me está revisando', 'The tax office (DGII) is auditing me', 'Die Steuerbehörde (DGII) prüft mich'], sv: 'fiscalizacion-dgii', tp: 'operar', knows: ['empresa'] },
      { t: ['Facturar a mi nombre, sin empresa', 'Invoice in my own name, no company', 'Auf eigenen Namen abrechnen, ohne Firma'], sv: 'persona-fisica', tp: '' },
      { t: ['Registrar el nombre de mi negocio', 'Register my business name', 'Namen meines Geschäfts eintragen'], sv: 'nombre-comercial', tp: '' },
      { t: ['Debo impuestos o declaraciones', 'I owe taxes or tax returns', 'Ich schulde Steuern oder Erklärungen'], sv: 'regularizacion-fiscal', tp: '' },
      { t: ['Voy a contratar empleados', 'I am going to hire employees', 'Ich möchte Personal einstellen'], sv: 'empleador', tp: '' },
      { t: ['Un empleado me demandó', 'An employee is suing me', 'Ein Angestellter verklagt mich'], sv: 'demanda-laboral', tp: '' },
      { t: ['Problema con mi socio', 'A problem with my business partner', 'Ärger mit meinem Geschäftspartner'], sv: 'salida-socios', tp: '' },
      { t: ['Mi empresa está vencida o parada', 'My company has lapsed or is inactive', 'Meine Firma ist abgelaufen oder ruht'], sv: 'regularizacion', tp: '' },
      { t: ['Cerrar mi empresa', 'Close my company', 'Meine Firma schließen'], sv: 'disolucion', tp: '' }] },
    { id: 'migracion', t: ['Residencia y visas', 'Residency and visas', 'Aufenthalt und Visa'], in: [
      { t: ['Quiero la residencia dominicana', 'I want Dominican residency', 'Ich möchte die dominikanische Aufenthaltserlaubnis'], sv: 'residencia-temporal', tp: 'migracion' },
      { t: ['Renovar mi residencia', 'Renew my residency', 'Meine Aufenthaltserlaubnis verlängern'], sv: 'residencia-renovacion', tp: 'migracion' },
      { t: ['Soy pensionado o quiero invertir', 'I am retired or want to invest', 'Ich bin Rentner oder möchte investieren'], sv: 'residencia-inversion', tp: 'migracion' },
      { t: ['Quiero la nacionalidad', 'I want citizenship', 'Ich möchte die Staatsbürgerschaft'], sv: 'nacionalidad', tp: 'migracion' },
      { t: ['Traer a mi pareja o a mis hijos', 'Bring my partner or children', 'Partner oder Kinder nachholen'], sv: 'reunificacion', tp: 'migracion' },
      { t: ['Deportación o impedimento de entrada', 'Deportation or entry ban', 'Abschiebung oder Einreiseverbot'], sv: 'deportacion', tp: 'migracion' },
      { t: ['Visa para viajar a otro país', 'Visa to travel to another country', 'Visum für ein anderes Land'], sv: 'visas-otros-paises', tp: '' },
      { t: ['Mi padre o mi madre es dominicano', 'My father or mother is Dominican', 'Ein Elternteil ist dominikanisch'], sv: 'nacionalidad-descendencia', tp: '' },
      { t: ['Migración detuvo a alguien', 'Immigration detained someone', 'Die Migrationsbehörde hat jemanden festgenommen'], sv: 'detencion-migratoria', tp: '' },
      { t: ['Soy venezolano y quiero estar al día', 'I am Venezuelan and want valid papers', 'Ich bin aus Venezuela und möchte gültige Papiere'], sv: 'venezolanos-normalizacion', tp: '' },
      { t: ['Casarme con una persona extranjera', 'Marry a person from another country', 'Heirat mit ausländischem Partner'], sv: 'matrimonio-extranjero', tp: '' },
      { t: ['Sacar mi cédula de extranjero', 'Get my foreigner’s ID (cédula)', 'Meine Ausländer-Cédula beantragen'], sv: 'cedula-extranjero', tp: '' },
      { t: ['Invitar a alguien a visitarme aquí', 'Invite someone to visit me here', 'Jemanden hierher einladen'], sv: 'visa-turista-invitacion', tp: '' },
      { t: ['Contratar a un extranjero', 'Hire a foreign employee', 'Ausländische Arbeitskraft einstellen'], sv: 'permiso-trabajo', tp: '' },
      { t: ['Me estafaron con una visa', 'I was scammed over a visa', 'Ich wurde mit einem Visum betrogen'], sv: 'estafa-visas', tp: 'reclamos', knows: ['contraparte'] }] },
    { id: 'transito', t: ['Accidente o vehículo', 'Accident or vehicle', 'Unfall oder Fahrzeug'], in: [
      { t: ['Tuve un accidente de tránsito', 'I had a traffic accident', 'Ich hatte einen Verkehrsunfall'], sv: 'accidente-transito', tp: 'accidente' },
      { t: ['El otro no tiene seguro o huyó', 'The other driver has no insurance or fled', 'Der andere hat keine Versicherung oder ist geflohen'], sv: 'accidente-sin-seguro', tp: 'accidente', knows: ['seguro'] },
      { t: ['El seguro no me paga', 'The insurer does not pay me', 'Die Versicherung zahlt nicht'], sv: 'seguro-reclamo', tp: 'reclamos', knows: ['contraparte'] },
      { t: ['Multas o licencia de conducir', 'Fines or driving licence', 'Bußgelder oder Führerschein'], sv: 'multas-transito', tp: '' },
      { t: ['Traspasar un vehículo', 'Transfer a vehicle', 'Ein Fahrzeug umschreiben'], sv: 'vehiculo', tp: 'vehiculo' },
      { t: ['Matrícula perdida o con oposición', 'Lost or blocked registration', 'Zulassung verloren oder gesperrt'], sv: 'vehiculo-tramites', tp: '' },
      { t: ['Un familiar murió en un accidente', 'A relative died in an accident', 'Ein Angehöriger starb bei einem Unfall'], sv: 'muerte-por-accidente', tp: 'accidente' },
      { t: ['Me quieren quitar el vehículo por la deuda', 'They want to take my vehicle over a debt', 'Mein Fahrzeug soll wegen Schulden weg'], sv: 'vehiculo-financiado', tp: '' },
      { t: ['El vehículo que compré salió malo', 'The vehicle I bought is faulty', 'Das gekaufte Fahrzeug hat Mängel'], sv: 'vehiculo-defectuoso', tp: 'reclamos', knows: ['contraparte'] },
      { t: ['Revisar un vehículo antes de comprarlo', 'Check a vehicle before buying it', 'Fahrzeug vor dem Kauf prüfen'], sv: 'compra-vehiculo-verificacion', tp: '' },
      { t: ['Traer un vehículo de otro país', 'Bring a vehicle from another country', 'Ein Fahrzeug aus dem Ausland einführen'], sv: 'importacion-vehiculo', tp: '' },
      { t: ['Conducir aquí con mi licencia de fuera', 'Drive here with my foreign licence', 'Hier mit ausländischem Führerschein fahren'], sv: 'licencia-extranjera', tp: '' }] },
    { id: 'penal', t: ['Denuncia o tribunal', 'Police or court', 'Anzeige oder Gericht'], in: [
      { t: ['Detuvieron a un familiar', 'A relative was arrested', 'Ein Angehöriger wurde festgenommen'], sv: 'familiar-detenido', tp: '' },
      { t: ['Me llegó una demanda o un alguacil', 'I received a lawsuit or a court notice', 'Ich habe eine Klage oder ein Gerichtsschreiben erhalten'], sv: 'defensa-demanda', tp: 'reclamos', knows: ['monto', 'pruebas'] },
      { t: ['Me acusan de algo', 'I am accused of something', 'Mir wird etwas vorgeworfen'], sv: 'defensa-penal', tp: '' },
      { t: ['Quiero poner una denuncia', 'I want to file a criminal complaint', 'Ich möchte Anzeige erstatten'], sv: 'querella', tp: 'reclamos', knows: ['monto'] },
      { t: ['Me amenazan o me acosan', 'I am threatened or harassed', 'Ich werde bedroht oder belästigt'], sv: 'amenazas-acoso', tp: '' },
      { t: ['Mi pareja o mi ex me maltrata', 'My partner or ex abuses me', 'Partner oder Ex misshandelt mich'], sv: 'violencia', tp: 'violencia' },
      { t: ['Me robaron', 'I was robbed', 'Ich wurde bestohlen'], sv: 'robo-recuperacion', tp: '' },
      { t: ['Sufrí una agresión sexual', 'I was sexually assaulted', 'Ich wurde sexuell angegriffen'], sv: 'agresion-sexual', tp: 'violencia' },
      { t: ['Me hackearon o me extorsionan', 'I was hacked or am being extorted', 'Ich wurde gehackt oder werde erpresst'], sv: 'delitos-digitales', tp: '' },
      { t: ['Publicaron fotos íntimas mías', 'Intimate photos of me were posted', 'Intime Fotos von mir wurden veröffentlicht'], sv: 'imagenes-intimas', tp: '' },
      { t: ['Usan mi nombre o mi cédula', 'Someone uses my name or ID', 'Jemand benutzt meinen Namen oder Ausweis'], sv: 'suplantacion-identidad', tp: '' },
      { t: ['Hablan mal de mí en público', 'I am being defamed in public', 'Ich werde öffentlich verleumdet'], sv: 'difamacion-injuria', tp: '' },
      { t: ['Detuvieron o acusan a un menor', 'A minor was arrested or accused', 'Ein Minderjähriger wurde festgenommen oder beschuldigt'], sv: 'adolescente-penal', tp: '' },
      { t: ['La policía me maltrató', 'The police mistreated me', 'Die Polizei hat mich misshandelt'], sv: 'abuso-policial', tp: '' },
      { t: ['Tengo un familiar preso', 'I have a relative in prison', 'Ein Angehöriger ist im Gefängnis'], sv: 'ejecucion-pena', tp: '' }] },
    { id: 'salud', t: ['Salud y pensión', 'Health and pension', 'Gesundheit und Rente'], in: [
      { t: ['El seguro médico (ARS) no me cubre', 'My health insurer (ARS) will not cover me', 'Die Krankenversicherung (ARS) zahlt nicht'], sv: 'ars-reclamo', tp: 'reclamos', knows: ['contraparte', 'monto'] },
      { t: ['Un médico o clínica me hizo daño', 'A doctor or clinic harmed me', 'Ein Arzt oder eine Klinik hat mir geschadet'], sv: 'negligencia-medica', tp: 'reclamos', knows: ['contraparte', 'monto'] },
      { t: ['No me dan un medicamento o tratamiento', 'I am denied a medicine or treatment', 'Medikament oder Behandlung wird verweigert'], sv: 'amparo-salud', tp: '' },
      { t: ['La clínica no deja salir al paciente', 'The clinic will not let the patient leave', 'Die Klinik lässt den Patienten nicht gehen'], sv: 'retencion-clinica', tp: '' },
      { t: ['Problema con mi pensión o mi AFP', 'A problem with my pension or AFP', 'Problem mit meiner Rente oder AFP'], sv: 'pension-afp', tp: '' },
      { t: ['Quiero retirar mi dinero de la AFP', 'I want to withdraw my AFP money', 'Ich möchte mein AFP-Geld abheben'], sv: 'retiro-fondos-afp', tp: '' },
      { t: ['Una persona con discapacidad necesita apoyo', 'A person with a disability needs support', 'Ein Mensch mit Behinderung braucht Hilfe'], sv: 'discapacidad', tp: '' },
      { t: ['Cuidar o proteger a una persona mayor', 'Care for or protect an older person', 'Einen älteren Menschen pflegen oder schützen'], sv: 'adultos-mayores', tp: '' },
      { t: ['No me entregan mi expediente médico', 'They will not give me my medical records', 'Ich bekomme meine Krankenakte nicht'], sv: 'expediente-clinico', tp: '' },
      { t: ['Me piden una fe de vida', 'I am asked for a proof of life', 'Ich brauche eine Lebensbescheinigung'], sv: 'fe-de-vida', tp: '' }] },
    { id: 'papeles', t: ['Actas y papeles', 'Certificates and papers', 'Urkunden und Papiere'], in: [
      { t: ['Corregir u obtener un acta', 'Correct or obtain a certificate', 'Urkunde berichtigen oder beschaffen'], sv: 'actas-civil', tp: '' },
      { t: ['Problema con mi cédula', 'A problem with my ID (cédula)', 'Problem mit meiner Cédula'], sv: 'cedula-problemas', tp: '' },
      { t: ['Apostillar un documento', 'Apostille a document', 'Dokument mit Apostille versehen'], sv: 'apostilla', tp: 'exterior' },
      { t: ['Hacer un poder', 'Make a power of attorney', 'Eine Vollmacht erstellen'], sv: 'poder', tp: 'exterior', knows: ['documento'] },
      { t: ['Alguien no está declarado', 'Someone’s birth was never registered', 'Eine Geburt wurde nie gemeldet'], sv: 'declaracion-tardia', tp: '' },
      { t: ['Papel de buena conducta', 'Criminal record certificate', 'Führungszeugnis'], sv: 'antecedentes', tp: '' },
      { t: ['Traducir un documento', 'Translate a document', 'Ein Dokument übersetzen'], sv: 'traduccion', tp: '' },
      { t: ['Mi nombre sale distinto en mis papeles', 'My name differs between my papers', 'Mein Name steht in Papieren verschieden'], sv: 'misma-persona', tp: '' },
      { t: ['Sacar mi cédula o pasaporte desde fuera', 'Get my ID or passport from abroad', 'Cédula oder Pass vom Ausland aus beantragen'], sv: 'cedula-pasaporte', tp: '' },
      { t: ['Cambiar o añadir un apellido', 'Change or add a surname', 'Nachnamen ändern oder hinzufügen'], sv: 'apellidos', tp: '' },
      { t: ['Cambiar mi nombre', 'Change my name', 'Meinen Namen ändern'], sv: 'cambio-nombre', tp: '' },
      { t: ['Hacer una declaración jurada', 'Make a sworn statement', 'Eidesstattliche Erklärung abgeben'], sv: 'declaracion-jurada', tp: '' },
      { t: ['Usar mi título de estudios en otro país', 'Use my degree in another country', 'Meinen Abschluss im Ausland nutzen'], sv: 'titulos-academicos', tp: '' },
      { t: ['Papel de soltería para casarme fuera', 'Single-status paper to marry abroad', 'Ledigkeitsbescheinigung für Heirat im Ausland'], sv: 'solteria', tp: '' },
      { t: ['Quitar un poder que di', 'Cancel a power of attorney I gave', 'Eine erteilte Vollmacht widerrufen'], sv: 'revocacion-poder', tp: '' },
      { t: ['Una muerte no está declarada', 'A death was never registered', 'Ein Todesfall wurde nie gemeldet'], sv: 'defuncion-tardia', tp: '' }] }
  ];
  // For someone who does not know how to put it: what most people come with, one from each side of life
  var COMMON = ['prestaciones-reclamo', 'defensa-demanda', 'cobro', 'hijos', 'inquilino', 'sucesion', 'familiar-detenido'];

  var UNSURE = ['No lo sé', 'I do not know', 'Ich weiß es nicht'];
  var years = [['Menos de 1 año', 'Less than 1 year', 'Weniger als 1 Jahr'], ['Unos 2 años', 'About 2 years', 'Etwa 2 Jahre'], ['Unos 5 años', 'About 5 years', 'Etwa 5 Jahre'], ['Unos 10 años', 'About 10 years', 'Etwa 10 Jahre']];
  var ago = [['Hoy', 'Today', 'Heute'], ['Ayer', 'Yesterday', 'Gestern'], ['Hace 1 semana', '1 week ago', 'Vor 1 Woche'], ['Hace 1 mes', '1 month ago', 'Vor 1 Monat'], ['Hace 3 meses', '3 months ago', 'Vor 3 Monaten'], ['Hace 1 año', '1 year ago', 'Vor 1 Jahr'], ['Hace 2 años', '2 years ago', 'Vor 2 Jahren']];
  var by = [['Lo antes posible', 'As soon as possible', 'So schnell wie möglich'], ['Este mes', 'This month', 'Diesen Monat'], ['No hay prisa', 'No rush', 'Es eilt nicht']];
  var where = [['Estados Unidos', 'United States', 'USA'], ['España', 'Spain', 'Spanien'], ['Italia', 'Italy', 'Italien'], ['Alemania', 'Germany', 'Deutschland'], ['Suiza', 'Switzerland', 'Schweiz'], ['Canadá', 'Canada', 'Kanada'], ['En República Dominicana', 'In the Dominican Republic', 'In der Dominikanischen Republik']];
  var proof = [['Un contrato o pagaré', 'A contract or promissory note', 'Einen Vertrag oder Schuldschein'], ['Recibos o transferencias', 'Receipts or transfers', 'Quittungen oder Überweisungen'], ['Mensajes de WhatsApp', 'WhatsApp messages', 'WhatsApp-Nachrichten'], ['Testigos', 'Witnesses', 'Zeugen'], ['No tengo pruebas', 'I have no proof', 'Ich habe keine Beweise']];
  var sums = function (l) { return l.map(function (n) { return ['Unos RD$' + n, 'About RD$' + n, 'Etwa RD$' + n]; }); };
  var FACTS = {
    trabajo: { fecha: ago,
      // round figures, because the severance estimate is worked out from them
      tiempo: [['6 meses', '6 months', '6 Monate'], ['1 año', '1 year', '1 Jahr'], ['2 años', '2 years', '2 Jahre'], ['3 años', '3 years', '3 Jahre'], ['5 años', '5 years', '5 Jahre'], ['10 años', '10 years', '10 Jahre']],
      salario: sums(['15,000', '20,000', '30,000', '45,000', '60,000', '90,000']),
      motivo: [['No me dieron motivo', 'They gave me no reason', 'Mir wurde kein Grund genannt'], ['Me dieron una carta', 'They gave me a letter', 'Ich bekam ein Schreiben'], ['Dijeron que fue por mi culpa', 'They said it was my fault', 'Sie sagten, es sei meine Schuld'], ['Yo renuncié', 'I resigned', 'Ich habe selbst gekündigt']] },
    alquiler: { contrato: [['Hay contrato escrito', 'There is a written contract', 'Es gibt einen schriftlichen Vertrag'], ['Fue de palabra', 'It was verbal', 'Es war mündlich'], UNSURE], tiempo: years, monto: sums(['10,000', '20,000', '35,000', '60,000']) },
    familia: { hijos: [['Sí, hay hijos menores', 'Yes, there are children under 18', 'Ja, es gibt minderjährige Kinder'], ['Hay hijos, ya mayores', 'There are children, all adults', 'Es gibt Kinder, alle volljährig'], ['No hay hijos', 'There are no children', 'Es gibt keine Kinder']],
      acuerdo: [['Estamos de acuerdo', 'We both agree', 'Wir sind uns einig'], ['La otra persona se niega', 'The other person refuses', 'Die andere Person ist dagegen'], ['No hemos hablado', 'We have not talked', 'Wir haben nicht darüber gesprochen']], tiempo: years },
    herencia: { testamento: [['Sí, dejó testamento', 'Yes, there is a will', 'Ja, es gibt ein Testament'], ['No dejó testamento', 'There is no will', 'Es gibt kein Testament'], UNSURE],
      bienes: [['Una casa', 'A house', 'Ein Haus'], ['Un terreno', 'Land', 'Ein Grundstück'], ['Cuentas de banco', 'Bank accounts', 'Bankkonten'], ['Un vehículo', 'A vehicle', 'Ein Fahrzeug'], ['Varias cosas', 'Several things', 'Mehreres']],
      herederos: [['Los hijos', 'The children', 'Die Kinder'], ['El cónyuge y los hijos', 'The spouse and children', 'Ehegatte und Kinder'], ['Los hermanos', 'The siblings', 'Die Geschwister'], ['Solo yo', 'Only me', 'Nur ich'], ['Hay desacuerdo entre herederos', 'The heirs disagree', 'Die Erben sind sich uneinig']] },
    deuda: { monto: sums(['20,000', '50,000', '150,000', '500,000', '1,000,000']), documento: proof, tiempo: [['Hace 1 mes', '1 month ago', 'Seit 1 Monat'], ['Hace 6 meses', '6 months ago', 'Seit 6 Monaten'], ['Hace 1 año', '1 year ago', 'Seit 1 Jahr'], ['Hace 3 años', '3 years ago', 'Seit 3 Jahren']] },
    accidente: { fecha: ago, acta: [['Sí, hay acta', 'Yes, there is a report', 'Ja, es gibt ein Protokoll'], ['No hay acta', 'There is no report', 'Es gibt kein Protokoll'], UNSURE], seguro: [['Yo tengo seguro', 'I am insured', 'Ich bin versichert'], ['El otro tiene seguro', 'The other person is insured', 'Die andere Person ist versichert'], ['Los dos', 'Both', 'Beide'], ['Ninguno', 'Neither', 'Niemand'], UNSURE] },
    vehiculo: { matricula: [['Está a mi nombre', 'It is in my name', 'Auf meinen Namen'], ['Está a nombre del vendedor', 'It is in the seller’s name', 'Auf den Namen des Verkäufers'], ['No hay matrícula', 'There is no registration', 'Es gibt keine Zulassung']], monto: sums(['100,000', '300,000', '600,000', '1,000,000']) },
    inmueble: { titulo: [['Sí, tiene título', 'Yes, it has a title', 'Ja, es gibt einen Titel'], ['No tiene título', 'It has no title', 'Es gibt keinen Titel'], UNSURE],
      monto: [['Unos US$100,000', 'About US$100,000', 'Etwa US$100,000'], ['Unos US$200,000', 'About US$200,000', 'Etwa US$200,000'], ['Unos RD$3 millones', 'About RD$3 million', 'Etwa RD$3 Millionen'], ['Unos RD$8 millones', 'About RD$8 million', 'Etwa RD$8 Millionen']],
      donde: ['Santo Domingo', 'Santiago', 'Punta Cana', 'Puerto Plata', 'Samaná', 'La Romana'].map(function (x) { return [x, x, x]; }).concat([['En otra parte del país', 'Elsewhere in the country', 'Anderswo im Land']]) },
    empresa: { actividad: [['Tienda o ventas', 'Shop or sales', 'Laden oder Verkauf'], ['Restaurante o comida', 'Restaurant or food', 'Restaurant oder Essen'], ['Servicios profesionales', 'Professional services', 'Dienstleistungen'], ['Turismo', 'Tourism', 'Tourismus'], ['Construcción', 'Construction', 'Bau'], ['Negocio por internet', 'Online business', 'Online-Geschäft']], socios: [['Voy solo', 'On my own', 'Allein'], ['Con un socio', 'With one partner', 'Mit einem Partner'], ['Con varios socios', 'With several partners', 'Mit mehreren Partnern']] },
    migracion: { nacionalidad: [['Estadounidense', 'American', 'US-amerikanisch'], ['Alemana', 'German', 'Deutsch'], ['Española', 'Spanish', 'Spanisch'], ['Italiana', 'Italian', 'Italienisch'], ['Venezolana', 'Venezuelan', 'Venezolanisch'], ['Haitiana', 'Haitian', 'Haitianisch'], ['Otra nacionalidad', 'Another nationality', 'Eine andere']],
      estatus: [['Vivo fuera del país', 'I live abroad', 'Ich lebe im Ausland'], ['Entré como turista', 'I entered as a tourist', 'Ich bin als Tourist eingereist'], ['Tengo residencia vigente', 'I have valid residency', 'Meine Aufenthaltserlaubnis gilt noch'], ['Está vencida', 'It has expired', 'Sie ist abgelaufen']] },
    contratos: { partes: [['Entre dos personas', 'Between two people', 'Zwischen zwei Personen'], ['Entre mi empresa y un cliente', 'Between my company and a client', 'Zwischen meiner Firma und einem Kunden'], ['Entre mi empresa y un proveedor', 'Between my company and a supplier', 'Zwischen meiner Firma und einem Lieferanten'], ['Entre socios', 'Between partners', 'Zwischen Partnern']],
      objeto: [['Vender o comprar algo', 'Selling or buying something', 'Etwas kaufen oder verkaufen'], ['Un servicio', 'A service', 'Eine Dienstleistung'], ['Un préstamo', 'A loan', 'Ein Darlehen'], ['Un negocio juntos', 'A business together', 'Ein gemeinsames Geschäft']], monto: sums(['50,000', '200,000', '1,000,000']), plazo: by },
    reclamos: { contraparte: [['Una persona', 'A person', 'Eine Person'], ['Una empresa', 'A company', 'Ein Unternehmen'], ['Un banco o seguro', 'A bank or insurer', 'Eine Bank oder Versicherung'], ['El Estado', 'The State', 'Der Staat']], fecha: [['Sigue pasando', 'It is still going on', 'Es dauert noch an']].concat(ago), monto: sums(['20,000', '100,000', '500,000']).concat([['No es de dinero', 'It is not about money', 'Es geht nicht um Geld']]), pruebas: proof },
    pi: { uso: [['Ya la uso', 'I already use it', 'Ich nutze sie bereits'], ['Todavía no', 'Not yet', 'Noch nicht']], pais: [['Solo aquí', 'Only here', 'Nur hier'], ['También en Estados Unidos', 'Also in the United States', 'Auch in den USA'], ['También en Europa', 'Also in Europe', 'Auch in Europa']] },
    exterior: { pais: where, documento: [['Un acta', 'A certificate', 'Eine Urkunde'], ['Un título de estudios', 'A degree', 'Ein Studienabschluss'], ['Un poder', 'A power of attorney', 'Eine Vollmacht'], ['Una sentencia', 'A court judgment', 'Ein Urteil'], ['Otro documento', 'Another document', 'Ein anderes Dokument']], plazo: by },
    inversion: { monto: [['Unos US$50,000', 'About US$50,000', 'Etwa US$50,000'], ['Unos US$200,000', 'About US$200,000', 'Etwa US$200,000'], ['Unos US$1 millón', 'About US$1 million', 'Etwa US$1 Million']], pais: where, plazo: by },
    operar: { plazo: [['Sí, este mes', 'Yes, this month', 'Ja, diesen Monat']].concat(by.slice(0, 1), [['No hay fecha límite', 'There is no deadline', 'Es gibt keine Frist']]) }
  };

  var ASPECTS = [
    ['price', ['¿Cuánto cuesta?', 'How much does it cost?', 'Was kostet das?']],
    ['docs', ['¿Qué documentos necesito?', 'What documents do I need?', 'Welche Dokumente brauche ich?']],
    ['steps', ['¿Cómo es el proceso?', 'What are the steps?', 'Wie läuft das ab?']],
    ['time', ['¿Cuánto tarda?', 'How long does it take?', 'Wie lange dauert das?']],
    ['pay', ['¿Cómo se paga?', 'How do I pay?', 'Wie bezahle ich?']],
    ['abroad', ['Vivo en el exterior', 'I live abroad', 'Ich lebe im Ausland']]
  ];

  var facts = function (topic, fact) { return (FACTS[topic] || {})[fact] || []; };
  var sit = function (sv) { var a = areaOf(sv); return a && a.in.filter(function (s) { return s.sv === sv; })[0]; };
  var areaOf = function (sv) { return AREAS.filter(function (a) { return a.in.some(function (s) { return s.sv === sv; }); })[0] || null; };
  return { AREAS: AREAS, FIRST: FIRST, COMMON: COMMON, sit: sit, FACTS: FACTS, ASPECTS: ASPECTS, UNSURE: UNSURE, facts: facts, areaOf: areaOf };
});
