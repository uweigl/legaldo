// Intellectual property, media releases, software and website documents.
const { T, TA, M, N, D, S, OPT, contract, single, letter, doc, C } = require('./_build');

const assign = (id, es, en, de, sumEs, sumEn, sumDe, law, what) =>
  contract(id, 'pi', [es, en, de], [sumEs, sumEn, sumDe], ['EL CEDENTE', 'Quien cede', 'Assignor', 'Übertragender'], ['EL CESIONARIO', 'Quien recibe', 'Assignee', 'Übernehmer'],
    [TA('obra', ...what), M('precio', 'Precio', 'Price', 'Preis')],
    [
      ['Objeto', `[A] cede y traspasa a [B], quien acepta, de forma total, exclusiva, sin límite de tiempo y para todo el mundo, sus derechos sobre: {{obra}}`],
      ['Precio', 'El precio de la cesión es de {{precio}}, que [A] declara haber recibido.'],
      ['Garantías', '[A] garantiza que es titular de los derechos cedidos, que no los ha cedido ni licenciado antes de forma incompatible y que no infringen derechos de terceros.'],
      ['Registro', `[A] firmará los documentos necesarios para inscribir esta cesión ante la autoridad competente, conforme a la ${law}.`],
    ]);

const license = (id, es, en, de, sumEs, sumEn, sumDe, law, what) =>
  contract(id, 'pi', [es, en, de], [sumEs, sumEn, sumDe], ['EL LICENCIANTE', 'Titular', 'Licensor', 'Lizenzgeber'], ['EL LICENCIATARIO', 'Quien usa', 'Licensee', 'Lizenznehmer'],
    [TA('obra', ...what), TA('usos', 'Usos permitidos', 'Permitted uses', 'Erlaubte Nutzungen'), T('territorio', 'Territorio', 'Territory', 'Gebiet'),
      S('exclusividad', 'Exclusividad', 'Exclusivity', 'Exklusivität', [['no', 'No exclusiva', 'Non-exclusive', 'Nicht exklusiv', 'no exclusiva'], ['si', 'Exclusiva', 'Exclusive', 'Exklusiv', 'exclusiva']]),
      T('regalia', 'Pago o regalía', 'Fee or royalty', 'Vergütung oder Lizenzgebühr'), N('meses', 'Duración en meses', 'Term in months', 'Laufzeit in Monaten')],
    [
      ['Licencia', `[A] otorga a [B] una licencia {{exclusividad}} e intransferible para usar: {{obra}}`],
      ['Alcance', 'Usos permitidos: {{usos}}. Territorio: {{territorio}}. Todo uso no autorizado expresamente queda reservado a [A].'],
      ['Pago', '[B] pagará a [A]: {{regalia}}. Cuando el pago dependa de ventas, [B] entregará reportes trimestrales y permitirá su verificación.'],
      ['Titularidad y calidad', `[A] conserva la titularidad. [B] respetará los lineamientos de uso y de calidad de [A] y le avisará cualquier infracción de terceros. Este contrato se rige por la ${law}.`],
      ['Duración', 'La licencia regirá por {{meses}} meses. Al terminar, [B] cesará todo uso.'],
      C.breach,
    ]);

const release = (id, es, en, de, sumEs, sumEn, sumDe, role, label, what, body) =>
  single(id, 'pi', [es, en, de], [sumEs, sumEn, sumDe], role,
    [T('beneficiario', 'A favor de quién se autoriza', 'Who is authorized', 'Wer berechtigt wird'), TA('proyecto', ...what), M('pago', 'Pago recibido', 'Payment received', 'Erhaltene Zahlung', OPT)],
    `AUTORIZA a {{beneficiario}} en los siguientes términos:

${body}

## Alcance

La autorización se concede para: {{proyecto}}. Comprende la reproducción, edición, publicación y difusión por cualquier medio, incluidos internet y redes sociales, sin límite de tiempo ni de territorio.

## Contraprestación

{{#if pago}}${role} declara haber recibido la suma de {{pago}} como única contraprestación. {{/if}}${role} no tendrá derecho a pagos adicionales ni a aprobar el material final, y renuncia a reclamar por su uso conforme a este documento.`, { label });

module.exports = [
  assign('cesion-derechos-autor', 'Cesión de derechos de autor', 'Copyright assignment', 'Übertragung von Urheberrechten', 'Para traspasar los derechos patrimoniales sobre una obra.', 'To transfer the economic rights in a work.', 'Um die Verwertungsrechte an einem Werk zu übertragen.', 'Ley núm. 65-00 sobre Derecho de Autor. El autor conserva sus derechos morales', ['Obra', 'Work', 'Werk']),
  assign('cesion-marca', 'Cesión de marca', 'Trademark assignment', 'Markenübertragung', 'Para vender o traspasar una marca registrada.', 'To sell or transfer a registered trademark.', 'Um eine eingetragene Marke zu verkaufen oder zu übertragen.', 'Ley núm. 20-00 sobre Propiedad Industrial, ante la Oficina Nacional de la Propiedad Industrial (ONAPI)', ['Marca (nombre, clase y número de registro)', 'Trademark (name, class and registration number)', 'Marke (Name, Klasse und Registriernummer)']),
  assign('cesion-patente', 'Cesión de patente o de solicitud de patente', 'Patent or patent application assignment', 'Übertragung eines Patents oder einer Patentanmeldung', 'Para traspasar una patente o una solicitud en trámite.', 'To transfer a patent or a pending application.', 'Um ein Patent oder eine laufende Anmeldung zu übertragen.', 'Ley núm. 20-00 sobre Propiedad Industrial, ante la ONAPI', ['Patente o solicitud (título y número)', 'Patent or application (title and number)', 'Patent oder Anmeldung (Titel und Nummer)']),
  assign('cesion-propiedad-intelectual', 'Cesión de propiedad intelectual', 'Intellectual property assignment agreement', 'Vertrag über die Übertragung geistigen Eigentums', 'Para que un fundador, empleado o contratista ceda a la empresa lo que creó.', 'For a founder, employee or contractor to assign what they created to the company.', 'Damit ein Gründer, Mitarbeiter oder Auftragnehmer das von ihm Geschaffene auf das Unternehmen überträgt.', 'Ley núm. 65-00 y a la Ley núm. 20-00, según el tipo de derecho', ['Creaciones cedidas (software, diseños, marcas, textos, invenciones)', 'Assigned creations (software, designs, marks, texts, inventions)', 'Übertragene Schöpfungen (Software, Designs, Marken, Texte, Erfindungen)']),
  license('licencia-derechos-autor', 'Licencia de derechos de autor (obra artística o escrita)', 'Copyright license agreement', 'Urheberrechtlicher Lizenzvertrag', 'Para permitir el uso de una obra sin ceder su propiedad.', 'To allow use of a work without transferring ownership.', 'Um die Nutzung eines Werks zu erlauben, ohne das Eigentum zu übertragen.', 'Ley núm. 65-00 sobre Derecho de Autor', ['Obra', 'Work', 'Werk']),
  license('licencia-marca', 'Licencia de uso de marca', 'Trademark license agreement', 'Markenlizenzvertrag', 'Para permitir que otro use su marca bajo sus reglas.', 'To let someone else use your trademark under your rules.', 'Um einer anderen Person die Nutzung Ihrer Marke nach Ihren Regeln zu erlauben.', 'Ley núm. 20-00 sobre Propiedad Industrial', ['Marca (nombre, clase y número de registro)', 'Trademark (name, class and registration number)', 'Marke (Name, Klasse und Registriernummer)']),
  license('licencia-codigo-fuente', 'Licencia de código fuente', 'Source code license agreement', 'Quellcode-Lizenzvertrag', 'Para licenciar el código fuente de un programa.', 'To license the source code of a program.', 'Um den Quellcode eines Programms zu lizenzieren.', 'Ley núm. 65-00 sobre Derecho de Autor', ['Programa y versión', 'Program and version', 'Programm und Version']),
  license('regalias', 'Contrato de regalías', 'Royalty contract', 'Lizenzgebührenvertrag', 'Para cobrar regalías por la explotación de una obra, marca o invención.', 'To collect royalties for the exploitation of a work, mark or invention.', 'Um Lizenzgebühren für die Verwertung eines Werks, einer Marke oder einer Erfindung zu erhalten.', 'legislación dominicana de propiedad intelectual', ['Obra, marca o invención', 'Work, mark or invention', 'Werk, Marke oder Erfindung']),

  contract('obra-por-encargo', 'pi', ['Contrato de obra por encargo', 'Work made for hire agreement', 'Vertrag über ein Auftragswerk'],
    ['Para encargar una obra creativa cuyos derechos serán de quien la encarga.', 'To commission creative work whose rights will belong to the commissioning party.', 'Um ein kreatives Werk in Auftrag zu geben, dessen Rechte dem Auftraggeber gehören.'],
    ['EL COMITENTE', 'Quien encarga', 'Commissioning party', 'Auftraggeber'], ['EL AUTOR', 'Autor', 'Author', 'Urheber/in'],
    [TA('obra', 'Obra encargada', 'Commissioned work', 'Beauftragtes Werk'), D('entrega', 'Fecha de entrega', 'Delivery date', 'Lieferdatum'), M('precio', 'Precio', 'Price', 'Preis'), T('forma_pago', 'Forma de pago', 'Payment terms', 'Zahlungsbedingungen')],
    [
      ['Encargo', '[A] encarga a [B], quien acepta, la creación de: {{obra}}, para entrega el {{entrega}}.'],
      ['Precio', '[A] pagará {{precio}}, así: {{forma_pago}}.'],
      ['Titularidad', 'Conforme a la Ley núm. 65-00, los derechos patrimoniales sobre la obra pertenecen a [A] desde su creación, de forma exclusiva, sin límite de tiempo ni de territorio. [B] conserva sus derechos morales y autoriza las adaptaciones necesarias para el uso previsto.'],
      ['Originalidad', '[B] garantiza que la obra es original y mantendrá indemne a [A] frente a reclamos de terceros.'],
      C.indep, C.conf,
    ]),

  contract('edicion-libro', 'pi', ['Contrato de edición', 'Book publishing contract', 'Verlagsvertrag für ein Buch'],
    ['Para que una editorial publique y venda la obra de un autor.', 'For a publisher to publish and sell an author’s work.', 'Damit ein Verlag das Werk eines Autors veröffentlicht und verkauft.'],
    ['EL AUTOR', 'Autor', 'Author', 'Urheber/in'], ['EL EDITOR', 'Editor', 'Publisher', 'Verlag'],
    [T('obra', 'Título de la obra', 'Title of the work', 'Titel des Werks'), T('formatos', 'Formatos (impreso, digital, audio)', 'Formats (print, digital, audio)', 'Formate (Druck, digital, Hörbuch)'), N('ejemplares', 'Ejemplares de la primera edición', 'Copies in first edition', 'Auflage der ersten Ausgabe'), T('regalia', 'Regalía del autor', 'Author’s royalty', 'Honorar des Autors'), M('anticipo', 'Anticipo', 'Advance', 'Vorschuss', OPT), N('anos', 'Duración en años', 'Term in years', 'Laufzeit in Jahren')],
    [
      ['Objeto', '[A] concede a [B] el derecho exclusivo de publicar, distribuir y vender la obra titulada «{{obra}}» en los formatos: {{formatos}}, conforme a los artículos sobre contrato de edición de la Ley núm. 65-00.'],
      ['Edición', '[B] publicará una primera edición de {{ejemplares}} ejemplares dentro de los doce (12) meses siguientes a la entrega del manuscrito definitivo, a su costo, y no modificará la obra sin autorización de [A].'],
      ['Regalías', '[B] pagará a [A]: {{regalia}}, con liquidación semestral y derecho de verificación.'],
      ['Anticipo', '[B] entrega a [A] un anticipo de {{anticipo}}, a cuenta de regalías.', 'anticipo'],
      ['Garantía de autoría', '[A] garantiza que la obra es original e inédita.'],
      ['Duración', 'Este contrato regirá por {{anos}} años. Si la obra queda agotada por más de un (1) año, los derechos revertirán a [A].'],
    ]),

  contract('colaboracion-creativa', 'pi', ['Acuerdo de colaboración creativa (guion, música, obra conjunta)', 'Screenplay or creative collaboration agreement', 'Vereinbarung über ein Drehbuch oder eine kreative Zusammenarbeit'],
    ['Para dos autores que crean una obra juntos.', 'For two authors creating a work together.', 'Für zwei Autoren, die gemeinsam ein Werk schaffen.'],
    ['EL PRIMER COAUTOR', 'Primer coautor', 'First co-author', 'Erster Mitautor'], ['EL SEGUNDO COAUTOR', 'Segundo coautor', 'Second co-author', 'Zweiter Mitautor'],
    [TA('obra', 'Obra a crear', 'Work to be created', 'Zu schaffendes Werk'), TA('tareas', 'Aporte de cada uno', 'Contribution of each', 'Beitrag jedes Mitautors'), T('reparto', 'Reparto de derechos e ingresos', 'Split of rights and income', 'Aufteilung von Rechten und Einnahmen'), T('credito', 'Cómo se acreditará', 'How credit will appear', 'Wie die Namensnennung erscheint')],
    [
      ['Objeto', 'Las partes crearán en colaboración: {{obra}}'],
      ['Aportes', '{{tareas}}'],
      ['Titularidad e ingresos', 'La obra pertenecerá a ambos coautores y sus ingresos se repartirán así: {{reparto}}.'],
      ['Decisiones', 'La venta, licencia o adaptación de la obra requerirá el consentimiento escrito de ambos.'],
      ['Créditos', '{{credito}}'],
      ['Retiro', 'Si un coautor se retira antes de terminar, el otro podrá concluir la obra reconociéndole la proporción de su aporte.'],
    ]),

  contract('sociedad-banda', 'pi', ['Acuerdo entre integrantes de una banda', 'Band partnership agreement', 'Bandvertrag'],
    ['Para fijar reparto de ingresos, nombre y decisiones entre músicos.', 'To set income split, name ownership and decisions among musicians.', 'Um unter Musikern Einnahmenaufteilung, Namensrechte und Entscheidungen festzulegen.'],
    ['EL PRIMER INTEGRANTE', 'Primer integrante', 'First member', 'Erstes Mitglied'], ['EL SEGUNDO INTEGRANTE', 'Segundo integrante', 'Second member', 'Zweites Mitglied'],
    [T('banda', 'Nombre de la agrupación', 'Band name', 'Name der Band'), T('reparto', 'Reparto de ingresos', 'Income split', 'Aufteilung der Einnahmen'), TA('decisiones', 'Cómo se toman las decisiones', 'How decisions are made', 'Wie Entscheidungen getroffen werden')],
    [
      ['Objeto', 'Las partes integran la agrupación musical «{{banda}}» y regulan aquí sus relaciones.'],
      ['Ingresos y gastos', 'Los ingresos por presentaciones, grabaciones y mercancía, después de gastos, se repartirán así: {{reparto}}. Los derechos de autor de cada canción corresponden a quienes la compusieron.'],
      ['Decisiones', '{{decisiones}}'],
      ['Nombre', 'El nombre de la agrupación pertenece a los integrantes en conjunto. Quien se retire no podrá usarlo.'],
      ['Retiro', 'El integrante que se retire avisará con sesenta (60) días y cumplirá los compromisos ya contratados.'],
    ]),

  contract('representacion-artistica', 'pi', ['Contrato de representación artística', 'Personal management agreement', 'Managementvertrag für Künstler'],
    ['Para que un mánager represente a un artista a cambio de comisión.', 'For a manager to represent an artist for a commission.', 'Damit ein Manager einen Künstler gegen Provision vertritt.'],
    ['EL ARTISTA', 'Artista', 'Artist', 'Künstler/in'], ['EL REPRESENTANTE', 'Representante', 'Manager', 'Verwalter'],
    [T('comision', 'Comisión', 'Commission', 'Provision'), T('territorio', 'Territorio', 'Territory', 'Gebiet'), N('meses', 'Duración en meses', 'Term in months', 'Laufzeit in Monaten')],
    [
      ['Objeto', '[A] designa a [B] como su representante exclusivo en {{territorio}} para promover su carrera y negociar contratos, que solo [A] podrá firmar salvo poder escrito.'],
      ['Comisión', '[A] pagará a [B]: {{comision}}, sobre los ingresos brutos efectivamente cobrados por actividades artísticas durante la vigencia.'],
      ['Obligaciones de [B]', '[B] actuará con lealtad, informará toda oferta y rendirá cuentas mensuales.'],
      ['Duración', 'Este contrato regirá por {{meses}} meses.'], C.conf, C.breach,
    ]),

  contract('patrocinio', 'pi', ['Contrato de patrocinio', 'Sponsorship agreement', 'Sponsoringvertrag'],
    ['Para que una marca patrocine un evento, equipo o artista.', 'For a brand to sponsor an event, team or artist.', 'Damit eine Marke eine Veranstaltung, ein Team oder einen Künstler sponsert.'],
    ['EL PATROCINADOR', 'Patrocinador', 'Sponsor', 'Sponsor'], ['EL PATROCINADO', 'Patrocinado', 'Sponsored party', 'Gesponserte Partei'],
    [TA('evento', 'Evento o actividad', 'Event or activity', 'Veranstaltung oder Aktivität'), M('aporte', 'Aporte del patrocinador', 'Sponsor contribution', 'Beitrag des Sponsors'), T('forma_pago', 'Forma de pago o aporte en especie', 'Payment terms or in-kind contribution', 'Zahlungsbedingungen oder Sachleistung'), TA('beneficios', 'Beneficios para el patrocinador', 'Sponsor benefits', 'Gegenleistungen für den Sponsor')],
    [
      ['Objeto', '[A] patrocinará: {{evento}}'],
      ['Aporte', '[A] aportará {{aporte}}, así: {{forma_pago}}.'],
      ['Beneficios', '[B] otorgará a [A]: {{beneficios}}'],
      ['Marcas', 'Cada parte podrá usar la marca de la otra solo para promover el patrocinio y conforme a sus lineamientos.'],
      ['Cancelación', 'Si el evento se cancela, [B] devolverá el aporte no utilizado.'], C.breach,
    ]),

  doc('compromiso-patrocinio', 'pi', ['Formulario de compromiso de patrocinio', 'Sponsorship commitment form', 'Sponsoring-Zusage'],
    ['Para que un patrocinador confirme por escrito su aporte.', 'For a sponsor to confirm its contribution in writing.', 'Damit ein Sponsor seinen Beitrag schriftlich bestätigt.'],
    [T('patrocinador', 'Patrocinador', 'Sponsor', 'Sponsor'), T('organizador', 'Organizador', 'Organizer', 'Veranstalter'), T('evento', 'Evento', 'Event', 'Veranstaltung'), T('nivel', 'Nivel de patrocinio', 'Sponsorship level', 'Sponsoring-Stufe'), M('aporte', 'Aporte', 'Contribution', 'Beitrag'), D('pago', 'Fecha de pago', 'Payment date', 'Zahlungsdatum'), D('fecha', 'Fecha', 'Date', 'Datum')],
    `{{patrocinador}} se compromete a patrocinar el evento «{{evento}}», organizado por {{organizador}}, en el nivel {{nivel}}, con un aporte de {{aporte}}, que pagará a más tardar el {{pago}}.

A cambio recibirá los beneficios publicados para ese nivel de patrocinio.

Firmado el {{fecha}}.`, { nameField: 'patrocinador', signatures: [['patrocinador', 'EL PATROCINADOR']] }),

  letter('solicitud-patrocinio', 'pi', ['Carta de solicitud de patrocinio', 'Sponsorship solicitation letter', 'Sponsoring-Anfrage'],
    ['Para pedir a una empresa que patrocine su evento o proyecto.', 'To ask a company to sponsor your event or project.', 'Um ein Unternehmen zu bitten, Ihre Veranstaltung oder Ihr Projekt zu sponsern.'],
    [TA('evento', 'Evento o proyecto', 'Event or project', 'Veranstaltung oder Projekt'), TA('beneficios', 'Qué recibe el patrocinador', 'What the sponsor receives', 'Was der Sponsor erhält'), T('aporte', 'Aporte solicitado', 'Contribution requested', 'Erbetener Beitrag'), T('contacto', 'Cómo contactarle', 'How to reach you', 'Wie man Sie erreicht')],
    `Nos dirigimos a ustedes para invitarles a patrocinar: {{evento}}

Aporte solicitado: {{aporte}}.

A cambio de su apoyo ofrecemos: {{beneficios}}

Con gusto ampliaremos esta información. Puede contactarnos en: {{contacto}}.`),

  release('autorizacion-imagen-menor', 'Autorización de uso de imagen de menor de edad', 'Model or talent release for minors', 'Einwilligung zur Bildnutzung für Minderjährige (Model oder Talent)', 'Para usar fotos o videos de un menor con autorización de sus padres o tutor.', 'To use photos or videos of a minor with parental consent.', 'Um Fotos oder Videos einer minderjährigen Person mit Zustimmung der Eltern zu verwenden.', 'EL REPRESENTANTE LEGAL', ['Padre, madre o tutor', 'Parent or guardian', 'Elternteil oder Vormund'], ['Nombre y edad del menor, y campaña o proyecto', 'Minor’s name and age, and campaign or project', 'Name und Alter der minderjährigen Person sowie Kampagne oder Projekt'],
    'EL REPRESENTANTE LEGAL declara ejercer la autoridad parental o tutela sobre el menor que se identifica más abajo y autoriza la captación y el uso de su imagen y voz, siempre que no afecte su dignidad ni su interés superior, conforme a la Ley núm. 136-03.'),
  release('autorizacion-voz-imagen', 'Autorización para grabar y usar voz e imagen', 'Release to record and use voice and likeness', 'Einwilligung zur Aufnahme und Nutzung von Stimme und Bild', 'Para grabar entrevistas, pódcast o videos y publicarlos.', 'To record interviews, podcasts or videos and publish them.', 'Um Interviews, Podcasts oder Videos aufzunehmen und zu veröffentlichen.', 'EL PARTICIPANTE', ['Participante', 'Participant', 'Teilnehmer/in'], ['Grabación o proyecto', 'Recording or project', 'Aufnahme oder Projekt'],
    'EL PARTICIPANTE autoriza la grabación de su imagen, voz y declaraciones, y su uso total o parcial.'),
  release('autorizacion-locacion', 'Autorización de uso de locación', 'Location release form', 'Drehgenehmigung für einen Ort', 'Para filmar o fotografiar en una propiedad privada.', 'To film or photograph on private property.', 'Um auf Privatgelände zu filmen oder zu fotografieren.', 'EL PROPIETARIO', ['Propietario o encargado', 'Owner or person in charge', 'Eigentümer oder verantwortliche Person'], ['Propiedad, fechas y proyecto', 'Property, dates and project', 'Ort, Daten und Projekt'],
    'EL PROPIETARIO autoriza el ingreso del equipo de producción a la propiedad que se indica más abajo y la captación de imágenes de ella. El beneficiario devolverá la propiedad en el estado en que la recibió y responderá por los daños que cause.'),
  release('autorizacion-obra-arte', 'Autorización de uso de obra de arte', 'Artwork release form', 'Genehmigung zur Nutzung eines Kunstwerks', 'Para mostrar una obra de arte ajena en una producción o publicación.', 'To show someone else’s artwork in a production or publication.', 'Um das Kunstwerk einer anderen Person in einer Produktion oder Veröffentlichung zu zeigen.', 'EL TITULAR', ['Titular de la obra', 'Rights holder', 'Rechteinhaber'], ['Obra y proyecto en que aparecerá', 'Artwork and project where it will appear', 'Kunstwerk und Projekt, in dem es erscheint'],
    'EL TITULAR declara ser dueño de los derechos sobre la obra que se indica más abajo y autoriza su reproducción y exhibición como parte del proyecto.'),
  release('entrega-material', 'Constancia de entrega de material creativo', 'Submission release form', 'Erklärung zur Einreichung von Material', 'Para recibir ideas o guiones de terceros sin comprometerse a usarlos.', 'To receive ideas or scripts from third parties without committing to use them.', 'Um Ideen oder Drehbücher von Dritten zu erhalten, ohne sich zu ihrer Nutzung zu verpflichten.', 'EL REMITENTE', ['Quien entrega el material', 'Submitting party', 'Einreichende Partei'], ['Material entregado', 'Submitted material', 'Eingereichtes Material'],
    'EL REMITENTE entrega voluntariamente el material que se indica más abajo para su evaluación. Reconoce que el beneficiario no está obligado a usarlo, que puede estar desarrollando ideas similares de forma independiente y que solo habrá pago si ambas partes firman un contrato.'),

  letter('permiso-reproduccion', 'pi', ['Permiso para reproducir textos o imágenes', 'Permission to reprint material or reproduce images', 'Genehmigung zum Nachdruck von Material oder zur Wiedergabe von Bildern'],
    ['Para autorizar a otro a reproducir un texto o una imagen suya.', 'To authorize someone to reproduce your text or image.', 'Um jemandem die Wiedergabe Ihres Textes oder Bildes zu erlauben.'],
    [TA('material', 'Material autorizado', 'Authorized material', 'Genehmigtes Material'), TA('uso', 'Uso permitido', 'Permitted use', 'Erlaubte Nutzung'), T('credito', 'Crédito que debe aparecer', 'Credit line required', 'Erforderliche Quellenangabe')],
    `Por medio de la presente autorizo, de forma no exclusiva y por una sola vez, la reproducción del siguiente material del que soy titular: {{material}}

Uso permitido: {{uso}}

Deberá aparecer el siguiente crédito: {{credito}}. Cualquier otro uso requiere una nueva autorización.`, { role: 'TITULAR DE LOS DERECHOS' }),

  letter('solicitud-permiso-reproduccion', 'pi', ['Solicitud de permiso para reproducir textos o imágenes', 'Request for permission to reprint or reproduce', 'Anfrage zur Genehmigung eines Nachdrucks oder einer Wiedergabe'],
    ['Para pedir permiso al titular antes de usar su texto o imagen.', 'To ask the owner for permission before using their text or image.', 'Um den Rechteinhaber um Erlaubnis zu bitten, bevor Sie seinen Text oder sein Bild verwenden.'],
    [TA('material', 'Material que desea usar', 'Material you want to use', 'Material, das Sie verwenden möchten'), TA('uso', 'Dónde y cómo lo usará', 'Where and how you will use it', 'Wo und wie Sie es verwenden werden')],
    `Le solicito autorización para reproducir el siguiente material del que entiendo que usted es titular: {{material}}

Lo utilizaría así: {{uso}}

Incluiré el crédito que usted indique. Si está de acuerdo, le agradeceré devolverme esta carta firmada. Si los derechos pertenecen a otra persona, le agradeceré indicármelo.`),

  letter('cese-marca', 'pi', ['Carta de cese y desista por uso de marca', 'Trademark cease and desist letter', 'Abmahnung wegen Markenverletzung'],
    ['Para exigir que dejen de usar su marca sin permiso.', 'To demand that someone stop using your trademark without permission.', 'Um zu verlangen, dass jemand die unerlaubte Nutzung Ihrer Marke einstellt.'],
    [T('marca', 'Marca y número de registro', 'Trademark and registration number', 'Marke und Registriernummer'), TA('uso', 'Uso indebido detectado', 'Infringing use found', 'Festgestellte rechtsverletzende Nutzung'), N('dias', 'Días para cumplir', 'Days to comply', 'Tage zur Erfüllung')],
    `Somos titulares de la marca {{marca}}, registrada ante la Oficina Nacional de la Propiedad Industrial (ONAPI).

Hemos constatado el siguiente uso no autorizado: {{uso}}

Ese uso puede causar confusión en el público y viola los derechos exclusivos que nos reconoce la Ley núm. 20-00 sobre Propiedad Industrial. Le requerimos cesar todo uso de la marca y de signos semejantes, retirar el material que la contenga y confirmarlo por escrito dentro de {{dias}} días.

De no hacerlo, ejerceremos las acciones civiles, penales y administrativas que la ley pone a nuestra disposición. Esta carta no implica renuncia a ningún derecho.`),

  letter('cese-dominio', 'pi', ['Carta de cese y desista por nombre de dominio', 'Domain name cease and desist letter', 'Abmahnung wegen eines Domainnamens'],
    ['Para reclamar un dominio de internet que imita su marca.', 'To claim an internet domain that imitates your trademark.', 'Um eine Internetdomain zu beanspruchen, die Ihre Marke nachahmt.'],
    [T('marca', 'Su marca y registro', 'Your trademark and registration', 'Ihre Marke und Registrierung'), T('dominio', 'Dominio en conflicto', 'Disputed domain', 'Strittige Domain'), N('dias', 'Días para cumplir', 'Days to comply', 'Tage zur Erfüllung')],
    `Somos titulares de la marca {{marca}}. Usted registró el nombre de dominio {{dominio}}, que reproduce o imita nuestra marca sin derecho ni interés legítimo.

Le requerimos dejar de usar ese dominio y transferirlo a nuestro favor dentro de {{dias}} días. De lo contrario, iniciaremos el procedimiento de solución de controversias de nombres de dominio y las acciones previstas en la Ley núm. 20-00.`),

  single('certificacion-cese', 'pi', ['Certificación de cese de uso', 'Certification of cease and desist', 'Bestätigung der Unterlassung'],
    ['Para confirmar por escrito que dejó de usar lo que le reclamaron.', 'To confirm in writing that you stopped the use complained of.', 'Um schriftlich zu bestätigen, dass Sie die beanstandete Nutzung eingestellt haben.'], 'EL DECLARANTE',
    [T('reclamante', 'Quien hizo el reclamo', 'Who made the claim', 'Wer die Forderung gestellt hat'), TA('uso', 'Uso que cesó', 'Use that has stopped', 'Eingestellte Nutzung'), D('desde', 'Fecha en que cesó', 'Date it stopped', 'Datum der Einstellung')],
    `CERTIFICA a {{reclamante}} que desde el {{desde}} cesó de forma definitiva el siguiente uso: {{uso}}

EL DECLARANTE se compromete a no reanudarlo y declara haber retirado o destruido el material correspondiente. Esta certificación no constituye admisión de responsabilidad.`, { label: ['Declarante', 'Declarant', 'Erklärende Person'] }),

  contract('venta-dominio', 'web', ['Contrato de venta de nombre de dominio', 'Domain name sale agreement', 'Kaufvertrag für einen Domainnamen'],
    ['Para comprar o vender un dominio de internet.', 'To buy or sell an internet domain.', 'Um eine Internetdomain zu kaufen oder zu verkaufen.'], ['EL VENDEDOR', 'Vendedor', 'Seller', 'Verkäufer'], ['EL COMPRADOR', 'Comprador', 'Buyer', 'Käufer'],
    [T('dominio', 'Dominio', 'Domain', 'Domain'), M('precio', 'Precio', 'Price', 'Preis')],
    [
      ['Objeto', '[A] vende a [B] el nombre de dominio {{dominio}}, con todos los derechos asociados.'],
      ['Precio', 'El precio es de {{precio}}, pagadero al completarse la transferencia.'],
      ['Transferencia', '[A] desbloqueará el dominio y entregará el código de autorización dentro de los cinco (5) días de la firma, y cooperará hasta que [B] figure como titular.'],
      ['Garantías', '[A] garantiza que es titular del dominio, que no tiene reclamaciones pendientes y que no conoce que infrinja marcas de terceros.'],
    ]),

  contract('saas', 'web', ['Contrato de software como servicio (SaaS)', 'Software-as-a-service agreement', 'Software-as-a-Service-Vertrag'],
    ['Para dar acceso por suscripción a una plataforma en línea.', 'To give subscription access to an online platform.', 'Um Zugang zu einer Online-Plattform im Abonnement zu gewähren.'], ['EL PROVEEDOR', 'Proveedor', 'Provider', 'Anbieter'], ['EL CLIENTE', 'Cliente', 'Customer', 'Kunde'],
    [T('plataforma', 'Plataforma', 'Platform', 'Plattform'), T('usuarios', 'Plan o usuarios incluidos', 'Plan or users included', 'Tarif oder enthaltene Nutzer'), T('tarifa', 'Tarifa y periodicidad', 'Fee and billing period', 'Gebühr und Abrechnungszeitraum'), N('meses', 'Duración inicial en meses', 'Initial term in months', 'Anfangslaufzeit in Monaten')],
    [
      ['Objeto', '[A] concede a [B] acceso no exclusivo e intransferible a la plataforma {{plataforma}} por internet, con el siguiente plan: {{usuarios}}.'],
      ['Tarifa', '[B] pagará: {{tarifa}}, por adelantado. La falta de pago por más de quince (15) días permite suspender el acceso.'],
      ['Uso permitido', '[B] no copiará, descompilará ni revenderá la plataforma, y responde por el uso que hagan sus usuarios.'],
      ['Datos', 'Los datos que [B] cargue le pertenecen. [A] los tratará solo para prestar el servicio, aplicará medidas de seguridad razonables y permitirá exportarlos durante treinta (30) días después de la terminación.'],
      ['Disponibilidad y soporte', '[A] hará esfuerzos razonables para mantener la plataforma disponible y brindará soporte en horario laborable.'],
      ['Limitación de responsabilidad', 'Salvo dolo o falta grave, la responsabilidad de [A] se limita a lo pagado por [B] en los doce (12) meses anteriores.'],
      ['Duración', 'Este contrato regirá por {{meses}} meses y se renovará por períodos iguales salvo aviso con treinta (30) días de anticipación.'],
      C.data, C.conf,
    ]),

  contract('distribucion-software', 'web', ['Contrato de distribución de software', 'Software distribution agreement', 'Softwarevertriebsvertrag'],
    ['Para que un tercero comercialice licencias de su software.', 'For a third party to market licenses of your software.', 'Damit ein Dritter Lizenzen Ihrer Software vertreibt.'], ['EL TITULAR', 'Titular del software', 'Software owner', 'Inhaber der Software'], ['EL DISTRIBUIDOR', 'Distribuidor', 'Distributor', 'Vertriebshändler'],
    [T('software', 'Software', 'Software', 'Software'), T('territorio', 'Territorio', 'Territory', 'Gebiet'), T('margen', 'Precio o margen del distribuidor', 'Distributor price or margin', 'Preis oder Marge des Vertriebshändlers'), N('meses', 'Duración en meses', 'Term in months', 'Laufzeit in Monaten')],
    [
      ['Objeto', '[A] autoriza a [B], de forma no exclusiva, a comercializar licencias de {{software}} en {{territorio}}.'],
      ['Condiciones económicas', '{{margen}}'],
      ['Licencia al usuario final', 'Cada usuario final aceptará la licencia de [A]. [B] no modificará el software ni otorgará garantías adicionales.'],
      ['Soporte', '[B] brindará el soporte de primer nivel y [A] el de segundo nivel.'],
      ['Propiedad', 'El software y sus marcas pertenecen a [A].'],
      ['Duración', 'Este contrato regirá por {{meses}} meses.'], C.conf, C.term,
    ]),

  contract('tratamiento-datos', 'web', ['Acuerdo de tratamiento de datos personales', 'Data processing agreement', 'Auftragsverarbeitungsvertrag'],
    ['Para un proveedor que maneja datos personales por cuenta de su empresa.', 'For a provider handling personal data on your company’s behalf.', 'Für einen Dienstleister, der personenbezogene Daten im Auftrag Ihres Unternehmens verarbeitet.'], ['EL RESPONSABLE', 'Responsable de los datos', 'Data controller', 'Verantwortlicher'], ['EL ENCARGADO', 'Encargado del tratamiento', 'Data processor', 'Auftragsverarbeiter'],
    [TA('servicio', 'Servicio que motiva el tratamiento', 'Service involving the processing', 'Dienstleistung mit Datenverarbeitung'), TA('datos', 'Tipos de datos y de personas', 'Types of data and data subjects', 'Arten von Daten und betroffene Personen')],
    [
      ['Objeto', '[B] tratará datos personales por cuenta de [A] para prestar el siguiente servicio: {{servicio}}. Datos tratados: {{datos}}'],
      ['Instrucciones', '[B] tratará los datos solo conforme a las instrucciones escritas de [A] y a la Ley núm. 172-13, y no los usará para fines propios.'],
      ['Seguridad y confidencialidad', '[B] aplicará medidas técnicas y organizativas adecuadas, limitará el acceso a su personal obligado a confidencialidad y notificará a [A] cualquier incidente de seguridad dentro de las cuarenta y ocho (48) horas de conocerlo.'],
      ['Subencargados y transferencias', '[B] no subcontratará el tratamiento ni transferirá los datos fuera del país sin autorización escrita de [A].'],
      ['Derechos de los titulares', '[B] asistirá a [A] en la atención de las solicitudes de acceso, rectificación, cancelación y oposición.'],
      ['Devolución', 'Al terminar el servicio, [B] devolverá o destruirá los datos, a elección de [A].'],
    ]),

  contract('afiliados', 'web', ['Acuerdo de afiliados', 'Website affiliate agreement', 'Affiliate-Vertrag für Websites'],
    ['Para pagar comisión a quien refiera ventas desde su sitio o redes.', 'To pay commission to those who refer sales from their site or social media.', 'Um denjenigen Provision zu zahlen, die über ihre Website oder sozialen Medien Verkäufe vermitteln.'], ['LA EMPRESA', 'Empresa', 'Company', 'Unternehmen'], ['EL AFILIADO', 'Afiliado', 'Affiliate', 'Affiliate-Partner'],
    [T('sitio', 'Sitio o tienda', 'Site or store', 'Website oder Shop'), T('comision', 'Comisión', 'Commission', 'Provision'), T('pago', 'Cuándo se paga', 'When it is paid', 'Wann sie gezahlt wird')],
    [
      ['Objeto', '[B] promoverá {{sitio}} mediante enlaces o códigos de afiliado.'],
      ['Comisión', '[A] pagará: {{comision}}, por ventas completadas y no devueltas atribuidas al enlace o código de [B]. Pago: {{pago}}.'],
      ['Conducta', '[B] identificará su contenido como publicidad, no hará afirmaciones falsas, no enviará correo no solicitado ni pujará por la marca de [A] en buscadores.'],
      C.indep, C.term,
    ]),

  contract('investigacion-desarrollo', 'pi', ['Contrato de investigación y desarrollo', 'Research and development agreement', 'Forschungs- und Entwicklungsvertrag'],
    ['Para encargar un proyecto de investigación y definir de quién son los resultados.', 'To commission research and define who owns the results.', 'Um Forschung in Auftrag zu geben und festzulegen, wem die Ergebnisse gehören.'], ['EL PATROCINADOR', 'Quien financia', 'Sponsor', 'Sponsor'], ['EL INVESTIGADOR', 'Investigador', 'Researcher', 'Forschende Partei'],
    [TA('proyecto', 'Proyecto y objetivos', 'Project and goals', 'Projekt und Ziele'), M('presupuesto', 'Presupuesto', 'Budget', 'Budget'), T('forma_pago', 'Desembolsos', 'Disbursements', 'Auszahlungen'), T('plazo', 'Plazo', 'Timeline', 'Zeitplan')],
    [
      ['Objeto', '[B] ejecutará el siguiente proyecto: {{proyecto}}'],
      ['Financiamiento', '[A] aportará {{presupuesto}}, así: {{forma_pago}}. Plazo: {{plazo}}.'],
      ['Resultados', 'Los resultados, invenciones y datos generados pertenecerán a [A]. [B] conserva sus conocimientos previos y podrá usar los resultados con fines académicos, previa revisión de [A] para proteger información confidencial o patentable.'],
      ['Informes', '[B] entregará informes periódicos y un informe final. No garantiza un resultado determinado.'],
      C.conf, C.breach,
    ]),

  doc('eula', 'web', ['Licencia de usuario final (EULA)', 'End-user license agreement', 'Endbenutzer-Lizenzvertrag'],
    ['Las condiciones que acepta quien instala su programa o aplicación.', 'The terms accepted by whoever installs your program or app.', 'Die Bedingungen, die jeder akzeptiert, der Ihr Programm oder Ihre App installiert.'],
    [T('empresa', 'Titular del software', 'Software owner', 'Inhaber der Software'), T('software', 'Nombre del software', 'Software name', 'Name der Software'), T('contacto', 'Correo de contacto', 'Contact email', 'Kontakt-E-Mail'), D('fecha', 'Fecha de vigencia', 'Effective date', 'Datum des Inkrafttretens')],
    `Vigente desde el {{fecha}}.

Al instalar o usar {{software}}, usted acepta esta licencia otorgada por {{empresa}}.

## 1. Licencia

Se le concede una licencia personal, no exclusiva, intransferible y revocable para usar el software conforme a su documentación.

## 2. Restricciones

No puede copiarlo salvo una copia de respaldo, modificarlo, descompilarlo, alquilarlo ni distribuirlo.

## 3. Propiedad

El software está protegido por la Ley núm. 65-00 sobre Derecho de Autor. Se licencia, no se vende.

## 4. Garantía y responsabilidad

El software se entrega «tal cual». En la medida que la ley lo permita, {{empresa}} no responde por daños indirectos ni por pérdida de datos. Esto no limita los derechos que la Ley núm. 358-05 reconoce a los consumidores.

## 5. Terminación

La licencia termina si usted incumple estas condiciones. En ese caso debe desinstalar el software.

## 6. Ley aplicable y contacto

Esta licencia se rige por las leyes de la República Dominicana. Contacto: {{contacto}}.`, { nameField: 'software' }),

  ...[['terminos-web', 'Términos y condiciones de sitio web', 'Website terms and conditions', 'Allgemeine Geschäftsbedingungen für eine Website', 'este sitio web'], ['terminos-app', 'Términos y condiciones de aplicación móvil', 'Mobile app terms and conditions', 'Allgemeine Geschäftsbedingungen für eine mobile App', 'esta aplicación'], ['terminos-producto', 'Términos y condiciones de venta de productos', 'Terms and conditions (product sales)', 'Allgemeine Geschäftsbedingungen (Produktverkauf)', 'nuestra tienda']].map(([id, es, en, de, what]) =>
    doc(id, 'web', [es, en, de], ['Las reglas de uso y de compra que aceptan sus usuarios.', 'The rules of use and purchase your users accept.', 'Die Nutzungs- und Kaufregeln, die Ihre Nutzer akzeptieren.'],
      [T('empresa', 'Empresa', 'Company', 'Unternehmen'), T('rnc', 'RNC', 'Tax ID (RNC)', 'Steuernummer (RNC)'), T('sitio', 'Nombre o dirección del sitio, app o tienda', 'Name or address of the site, app or store', 'Name oder Adresse der Website, App oder des Shops'), TA('servicio', 'Qué ofrece', 'What it offers', 'Was angeboten wird'), T('contacto', 'Correo de contacto', 'Contact email', 'Kontakt-E-Mail'), D('fecha', 'Fecha de vigencia', 'Effective date', 'Datum des Inkrafttretens')],
      `Vigentes desde el {{fecha}}.

{{sitio}} es operado por {{empresa}}, RNC núm. {{rnc}}. Al usar ${what} usted acepta estos términos.

## 1. Qué ofrecemos

{{servicio}}

## 2. Cuenta y uso aceptable

Usted es responsable de su cuenta y contraseña. No puede usar ${what} para actividades ilegales, para dañar a terceros ni para interferir con su funcionamiento.

## 3. Precios, pagos y entregas

Los precios se muestran antes de confirmar la compra e indican si incluyen ITBIS. Los plazos de entrega se informan en cada pedido.

## 4. Derechos del consumidor

Usted conserva los derechos de información, garantía y reclamación que reconoce la Ley núm. 358-05 de Protección de los Derechos del Consumidor o Usuario. Consulte nuestra política de devoluciones.

## 5. Propiedad intelectual

Los contenidos, marcas y programas pertenecen a {{empresa}} o a sus licenciantes y no pueden reproducirse sin autorización.

## 6. Responsabilidad

Hacemos esfuerzos razonables para que la información sea correcta y el servicio esté disponible, pero no garantizamos que esté libre de interrupciones. En la medida que la ley lo permita, no respondemos por daños indirectos.

## 7. Cambios

Podemos modificar estos términos y publicaremos la nueva versión con su fecha.

## 8. Ley aplicable y contacto

Estos términos se rigen por las leyes de la República Dominicana. Contacto: {{contacto}}.`, { nameField: 'sitio' })),

  doc('politica-privacidad', 'web', ['Política de privacidad', 'Privacy policy', 'Datenschutzerklärung'],
    ['Para informar qué datos personales recoge su negocio y cómo los usa.', 'To tell people what personal data your business collects and how it is used.', 'Um mitzuteilen, welche personenbezogenen Daten Ihr Unternehmen erhebt und wie sie verwendet werden.'],
    [T('empresa', 'Empresa', 'Company', 'Unternehmen'), T('sitio', 'Sitio o aplicación', 'Site or app', 'Website oder App'), TA('datos', 'Datos que recoge', 'Data collected', 'Erhobene Daten'), TA('fines', 'Para qué los usa', 'What they are used for', 'Wofür sie verwendet werden'), TA('terceros', 'Con quién los comparte', 'Who they are shared with', 'An wen sie weitergegeben werden'), T('contacto', 'Correo para ejercer derechos', 'Email to exercise rights', 'E-Mail zur Ausübung der Rechte'), D('fecha', 'Fecha de vigencia', 'Effective date', 'Datum des Inkrafttretens')],
    `Vigente desde el {{fecha}}.

{{empresa}} es responsable del tratamiento de los datos personales que se recogen en {{sitio}}, conforme a la Ley núm. 172-13 sobre Protección de Datos de Carácter Personal.

## 1. Datos que recogemos

{{datos}}

## 2. Para qué los usamos

{{fines}}

## 3. Con quién los compartimos

{{terceros}}

No vendemos sus datos personales.

## 4. Conservación y seguridad

Conservamos los datos mientras sean necesarios para los fines indicados o lo exija la ley, y aplicamos medidas razonables para protegerlos.

## 5. Sus derechos

Usted puede acceder a sus datos, rectificarlos, pedir su cancelación u oponerse a su tratamiento escribiendo a {{contacto}}.

## 6. Cookies

Usamos cookies necesarias para el funcionamiento y, con su consentimiento, cookies de medición.

## 7. Cambios

Publicaremos aquí cualquier cambio a esta política.`, { nameField: 'sitio' }),

  doc('aviso-legal-web', 'web', ['Aviso legal de sitio web', 'Website disclaimer', 'Haftungsausschluss für eine Website'],
    ['Para aclarar que el contenido de su sitio es informativo.', 'To clarify that your site’s content is for information only.', 'Um klarzustellen, dass die Inhalte Ihrer Website nur der Information dienen.'],
    [T('empresa', 'Empresa', 'Company', 'Unternehmen'), T('sitio', 'Sitio', 'Site', 'Website'), T('contacto', 'Correo de contacto', 'Contact email', 'Kontakt-E-Mail')],
    `La información publicada en {{sitio}} por {{empresa}} tiene carácter general e informativo y no constituye asesoría profesional. Aunque procuramos mantenerla actualizada, no garantizamos su exactitud ni que sea adecuada para su caso.

Los enlaces a sitios de terceros se ofrecen por conveniencia; no controlamos su contenido.

En la medida que la ley lo permita, {{empresa}} no responde por decisiones tomadas con base en este contenido. Contacto: {{contacto}}.`, { nameField: 'sitio' }),

  doc('politica-devoluciones', 'web', ['Política de devoluciones y reembolsos', 'Return and refund policy', 'Rückgabe- und Erstattungsrichtlinie'],
    ['Para informar a sus clientes cómo devolver un producto.', 'To tell customers how to return a product.', 'Um Kunden zu erklären, wie sie ein Produkt zurückgeben können.'],
    [T('empresa', 'Empresa', 'Company', 'Unternehmen'), N('dias', 'Días para devolver', 'Days to return', 'Tage für die Rückgabe'), TA('excluidos', 'Productos que no admiten devolución', 'Non-returnable products', 'Von der Rückgabe ausgeschlossene Produkte'), T('envio', 'Quién paga el envío de devolución', 'Who pays return shipping', 'Wer die Rücksendekosten trägt'), T('contacto', 'Cómo solicitarla', 'How to request a return', 'Wie eine Rückgabe beantragt wird')],
    `{{empresa}} acepta devoluciones dentro de {{dias}} días contados desde la entrega, con el producto sin uso, en su empaque original y con comprobante de compra.

## Productos excluidos

{{excluidos}}

## Productos defectuosos

Si el producto llegó defectuoso o no corresponde a lo pedido, lo cambiamos, reparamos o reembolsamos sin costo, conforme a la garantía que establece la Ley núm. 358-05.

## Reembolsos

Aprobada la devolución, reembolsamos por el mismo medio de pago en un plazo de diez (10) días laborables. Envío de devolución: {{envio}}.

## Cómo solicitarla

{{contacto}}`),

  doc('membresia-gimnasio', 'personal', ['Contrato de membresía de gimnasio', 'Gym membership agreement', 'Mitgliedsvertrag für ein Fitnessstudio'],
    ['Para inscribir socios con tarifa, reglas y exoneración de riesgos.', 'To enroll members with fee, rules and risk waiver.', 'Um Mitglieder mit Beitrag, Regeln und Haftungsverzicht aufzunehmen.'],
    [T('gimnasio', 'Gimnasio', 'Gym', 'Fitnessstudio'), T('socio', 'Socio', 'Member', 'Mitglied'), T('cedula', 'Cédula o pasaporte del socio', 'Member’s ID or passport', 'Ausweis oder Reisepass des Mitglieds'), T('plan', 'Plan', 'Plan', 'Tarif'), M('cuota', 'Cuota', 'Fee', 'Beitrag'), T('periodo', 'Periodicidad', 'Billing period', 'Abrechnungszeitraum'), N('aviso', 'Días de aviso para cancelar', 'Days’ notice to cancel', 'Kündigungsfrist in Tagen'), D('fecha', 'Fecha', 'Date', 'Datum')],
    `{{gimnasio}} (EL GIMNASIO) y {{socio}}, documento de identidad núm. {{cedula}} (EL SOCIO), acuerdan:

## 1. Membresía

EL SOCIO se inscribe en el plan {{plan}}, con una cuota de {{cuota}}, pagadera por adelantado con la siguiente periodicidad: {{periodo}}.

## 2. Reglas

EL SOCIO cumplirá el reglamento del gimnasio, usará los equipos conforme a las instrucciones y no cederá su membresía.

## 3. Salud y riesgos

EL SOCIO declara estar en condiciones de salud para ejercitarse y asume los riesgos propios de la actividad física. EL GIMNASIO no responde por lesiones que no se deban a su falta ni por objetos dejados en las instalaciones.

## 4. Cancelación

Cualquiera de las partes puede cancelar con {{aviso}} días de aviso escrito. Las cuotas del período en curso no son reembolsables.

Firmado el {{fecha}}.`, { nameField: 'socio', signatures: [['gimnasio', 'EL GIMNASIO'], ['socio', 'EL SOCIO']] }),

  doc('suscripcion-servicio', 'web', ['Contrato de suscripción', 'Subscription agreement', 'Abonnementvertrag'],
    ['Para vender un producto o servicio con cobro recurrente.', 'To sell a product or service billed on a recurring basis.', 'Um ein Produkt oder eine Dienstleistung mit wiederkehrender Abrechnung zu verkaufen.'],
    [T('empresa', 'Empresa', 'Company', 'Unternehmen'), T('cliente', 'Suscriptor', 'Subscriber', 'Abonnent/in'), TA('servicio', 'Qué incluye la suscripción', 'What the subscription includes', 'Was das Abonnement umfasst'), M('cuota', 'Cuota', 'Fee', 'Beitrag'), T('periodo', 'Periodicidad', 'Billing period', 'Abrechnungszeitraum'), D('fecha', 'Fecha de inicio', 'Start date', 'Anfangsdatum')],
    `{{empresa}} (LA EMPRESA) y {{cliente}} (EL SUSCRIPTOR) acuerdan:

## 1. Suscripción

A partir del {{fecha}}, LA EMPRESA suministrará: {{servicio}}

## 2. Cuota y renovación

EL SUSCRIPTOR pagará {{cuota}} con la siguiente periodicidad: {{periodo}}. La suscripción se renueva automáticamente y EL SUSCRIPTOR autoriza el cargo recurrente a su medio de pago.

## 3. Cancelación

EL SUSCRIPTOR puede cancelar en cualquier momento; la cancelación surte efecto al final del período ya pagado. LA EMPRESA avisará con treinta (30) días cualquier cambio de precio.

## 4. Ley aplicable

Este contrato se rige por las leyes de la República Dominicana y no limita los derechos del consumidor.`, { nameField: 'cliente', signatures: [['empresa', 'LA EMPRESA'], ['cliente', 'EL SUSCRIPTOR']] }),
];
