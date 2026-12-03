// Intellectual property, media releases, software and website documents.
const { T, TA, M, N, D, S, OPT, contract, single, letter, doc, C } = require('./_build');

const assign = (id, es, en, sumEs, sumEn, law, what) =>
  contract(id, 'pi', [es, en], [sumEs, sumEn], ['EL CEDENTE', 'Quien cede', 'Assignor'], ['EL CESIONARIO', 'Quien recibe', 'Assignee'],
    [TA('obra', what[0], what[1]), M('precio', 'Precio', 'Price')],
    [
      ['Objeto', `[A] cede y traspasa a [B], quien acepta, de forma total, exclusiva, sin límite de tiempo y para todo el mundo, sus derechos sobre: {{obra}}`],
      ['Precio', 'El precio de la cesión es de {{precio}}, que [A] declara haber recibido.'],
      ['Garantías', '[A] garantiza que es titular de los derechos cedidos, que no los ha cedido ni licenciado antes de forma incompatible y que no infringen derechos de terceros.'],
      ['Registro', `[A] firmará los documentos necesarios para inscribir esta cesión ante la autoridad competente, conforme a la ${law}.`],
    ]);

const license = (id, es, en, sumEs, sumEn, law, what) =>
  contract(id, 'pi', [es, en], [sumEs, sumEn], ['EL LICENCIANTE', 'Titular', 'Licensor'], ['EL LICENCIATARIO', 'Quien usa', 'Licensee'],
    [TA('obra', what[0], what[1]), TA('usos', 'Usos permitidos', 'Permitted uses'), T('territorio', 'Territorio', 'Territory'),
      S('exclusividad', 'Exclusividad', 'Exclusivity', [['no', 'No exclusiva', 'Non-exclusive', 'no exclusiva'], ['si', 'Exclusiva', 'Exclusive', 'exclusiva']]),
      T('regalia', 'Pago o regalía', 'Fee or royalty'), N('meses', 'Duración en meses', 'Term in months')],
    [
      ['Licencia', `[A] otorga a [B] una licencia {{exclusividad}} e intransferible para usar: {{obra}}`],
      ['Alcance', 'Usos permitidos: {{usos}}. Territorio: {{territorio}}. Todo uso no autorizado expresamente queda reservado a [A].'],
      ['Pago', '[B] pagará a [A]: {{regalia}}. Cuando el pago dependa de ventas, [B] entregará reportes trimestrales y permitirá su verificación.'],
      ['Titularidad y calidad', `[A] conserva la titularidad. [B] respetará los lineamientos de uso y de calidad de [A] y le avisará cualquier infracción de terceros. Este contrato se rige por la ${law}.`],
      ['Duración', 'La licencia regirá por {{meses}} meses. Al terminar, [B] cesará todo uso.'],
      C.breach,
    ]);

const release = (id, es, en, sumEs, sumEn, role, label, what, body) =>
  single(id, 'pi', [es, en], [sumEs, sumEn], role,
    [T('beneficiario', 'A favor de quién se autoriza', 'Who is authorized'), TA('proyecto', what[0], what[1]), M('pago', 'Pago recibido', 'Payment received', OPT)],
    `AUTORIZA a {{beneficiario}} en los siguientes términos:

${body}

## Alcance

La autorización se concede para: {{proyecto}}. Comprende la reproducción, edición, publicación y difusión por cualquier medio, incluidos internet y redes sociales, sin límite de tiempo ni de territorio.

## Contraprestación

{{#if pago}}${role} declara haber recibido la suma de {{pago}} como única contraprestación. {{/if}}${role} no tendrá derecho a pagos adicionales ni a aprobar el material final, y renuncia a reclamar por su uso conforme a este documento.`, { label });

module.exports = [
  assign('cesion-derechos-autor', 'Cesión de derechos de autor', 'Copyright assignment', 'Para traspasar los derechos patrimoniales sobre una obra.', 'To transfer the economic rights in a work.', 'Ley núm. 65-00 sobre Derecho de Autor. El autor conserva sus derechos morales', ['Obra', 'Work']),
  assign('cesion-marca', 'Cesión de marca', 'Trademark assignment', 'Para vender o traspasar una marca registrada.', 'To sell or transfer a registered trademark.', 'Ley núm. 20-00 sobre Propiedad Industrial, ante la Oficina Nacional de la Propiedad Industrial (ONAPI)', ['Marca (nombre, clase y número de registro)', 'Trademark (name, class and registration number)']),
  assign('cesion-patente', 'Cesión de patente o de solicitud de patente', 'Patent or patent application assignment', 'Para traspasar una patente o una solicitud en trámite.', 'To transfer a patent or a pending application.', 'Ley núm. 20-00 sobre Propiedad Industrial, ante la ONAPI', ['Patente o solicitud (título y número)', 'Patent or application (title and number)']),
  assign('cesion-propiedad-intelectual', 'Cesión de propiedad intelectual', 'Intellectual property assignment agreement', 'Para que un fundador, empleado o contratista ceda a la empresa lo que creó.', 'For a founder, employee or contractor to assign what they created to the company.', 'Ley núm. 65-00 y a la Ley núm. 20-00, según el tipo de derecho', ['Creaciones cedidas (software, diseños, marcas, textos, invenciones)', 'Assigned creations (software, designs, marks, texts, inventions)']),
  license('licencia-derechos-autor', 'Licencia de derechos de autor (obra artística o escrita)', 'Copyright license agreement', 'Para permitir el uso de una obra sin ceder su propiedad.', 'To allow use of a work without transferring ownership.', 'Ley núm. 65-00 sobre Derecho de Autor', ['Obra', 'Work']),
  license('licencia-marca', 'Licencia de uso de marca', 'Trademark license agreement', 'Para permitir que otro use su marca bajo sus reglas.', 'To let someone else use your trademark under your rules.', 'Ley núm. 20-00 sobre Propiedad Industrial', ['Marca (nombre, clase y número de registro)', 'Trademark (name, class and registration number)']),
  license('licencia-codigo-fuente', 'Licencia de código fuente', 'Source code license agreement', 'Para licenciar el código fuente de un programa.', 'To license the source code of a program.', 'Ley núm. 65-00 sobre Derecho de Autor', ['Programa y versión', 'Program and version']),
  license('regalias', 'Contrato de regalías', 'Royalty contract', 'Para cobrar regalías por la explotación de una obra, marca o invención.', 'To collect royalties for the exploitation of a work, mark or invention.', 'legislación dominicana de propiedad intelectual', ['Obra, marca o invención', 'Work, mark or invention']),

  contract('obra-por-encargo', 'pi', ['Contrato de obra por encargo', 'Work made for hire agreement'],
    ['Para encargar una obra creativa cuyos derechos serán de quien la encarga.', 'To commission creative work whose rights will belong to the commissioning party.'],
    ['EL COMITENTE', 'Quien encarga', 'Commissioning party'], ['EL AUTOR', 'Autor', 'Author'],
    [TA('obra', 'Obra encargada', 'Commissioned work'), D('entrega', 'Fecha de entrega', 'Delivery date'), M('precio', 'Precio', 'Price'), T('forma_pago', 'Forma de pago', 'Payment terms')],
    [
      ['Encargo', '[A] encarga a [B], quien acepta, la creación de: {{obra}}, para entrega el {{entrega}}.'],
      ['Precio', '[A] pagará {{precio}}, así: {{forma_pago}}.'],
      ['Titularidad', 'Conforme a la Ley núm. 65-00, los derechos patrimoniales sobre la obra pertenecen a [A] desde su creación, de forma exclusiva, sin límite de tiempo ni de territorio. [B] conserva sus derechos morales y autoriza las adaptaciones necesarias para el uso previsto.'],
      ['Originalidad', '[B] garantiza que la obra es original y mantendrá indemne a [A] frente a reclamos de terceros.'],
      C.indep, C.conf,
    ]),

  contract('edicion-libro', 'pi', ['Contrato de edición', 'Book publishing contract'],
    ['Para que una editorial publique y venda la obra de un autor.', 'For a publisher to publish and sell an author’s work.'],
    ['EL AUTOR', 'Autor', 'Author'], ['EL EDITOR', 'Editor', 'Publisher'],
    [T('obra', 'Título de la obra', 'Title of the work'), T('formatos', 'Formatos (impreso, digital, audio)', 'Formats (print, digital, audio)'), N('ejemplares', 'Ejemplares de la primera edición', 'Copies in first edition'), T('regalia', 'Regalía del autor', 'Author’s royalty'), M('anticipo', 'Anticipo', 'Advance', OPT), N('anos', 'Duración en años', 'Term in years')],
    [
      ['Objeto', '[A] concede a [B] el derecho exclusivo de publicar, distribuir y vender la obra titulada «{{obra}}» en los formatos: {{formatos}}, conforme a los artículos sobre contrato de edición de la Ley núm. 65-00.'],
      ['Edición', '[B] publicará una primera edición de {{ejemplares}} ejemplares dentro de los doce (12) meses siguientes a la entrega del manuscrito definitivo, a su costo, y no modificará la obra sin autorización de [A].'],
      ['Regalías', '[B] pagará a [A]: {{regalia}}, con liquidación semestral y derecho de verificación.'],
      ['Anticipo', '[B] entrega a [A] un anticipo de {{anticipo}}, a cuenta de regalías.', 'anticipo'],
      ['Garantía de autoría', '[A] garantiza que la obra es original e inédita.'],
      ['Duración', 'Este contrato regirá por {{anos}} años. Si la obra queda agotada por más de un (1) año, los derechos revertirán a [A].'],
    ]),

  contract('colaboracion-creativa', 'pi', ['Acuerdo de colaboración creativa (guion, música, obra conjunta)', 'Screenplay or creative collaboration agreement'],
    ['Para dos autores que crean una obra juntos.', 'For two authors creating a work together.'],
    ['EL PRIMER COAUTOR', 'Primer coautor', 'First co-author'], ['EL SEGUNDO COAUTOR', 'Segundo coautor', 'Second co-author'],
    [TA('obra', 'Obra a crear', 'Work to be created'), TA('tareas', 'Aporte de cada uno', 'Contribution of each'), T('reparto', 'Reparto de derechos e ingresos', 'Split of rights and income'), T('credito', 'Cómo se acreditará', 'How credit will appear')],
    [
      ['Objeto', 'Las partes crearán en colaboración: {{obra}}'],
      ['Aportes', '{{tareas}}'],
      ['Titularidad e ingresos', 'La obra pertenecerá a ambos coautores y sus ingresos se repartirán así: {{reparto}}.'],
      ['Decisiones', 'La venta, licencia o adaptación de la obra requerirá el consentimiento escrito de ambos.'],
      ['Créditos', '{{credito}}'],
      ['Retiro', 'Si un coautor se retira antes de terminar, el otro podrá concluir la obra reconociéndole la proporción de su aporte.'],
    ]),

  contract('sociedad-banda', 'pi', ['Acuerdo entre integrantes de una banda', 'Band partnership agreement'],
    ['Para fijar reparto de ingresos, nombre y decisiones entre músicos.', 'To set income split, name ownership and decisions among musicians.'],
    ['EL PRIMER INTEGRANTE', 'Primer integrante', 'First member'], ['EL SEGUNDO INTEGRANTE', 'Segundo integrante', 'Second member'],
    [T('banda', 'Nombre de la agrupación', 'Band name'), T('reparto', 'Reparto de ingresos', 'Income split'), TA('decisiones', 'Cómo se toman las decisiones', 'How decisions are made')],
    [
      ['Objeto', 'Las partes integran la agrupación musical «{{banda}}» y regulan aquí sus relaciones.'],
      ['Ingresos y gastos', 'Los ingresos por presentaciones, grabaciones y mercancía, después de gastos, se repartirán así: {{reparto}}. Los derechos de autor de cada canción corresponden a quienes la compusieron.'],
      ['Decisiones', '{{decisiones}}'],
      ['Nombre', 'El nombre de la agrupación pertenece a los integrantes en conjunto. Quien se retire no podrá usarlo.'],
      ['Retiro', 'El integrante que se retire avisará con sesenta (60) días y cumplirá los compromisos ya contratados.'],
    ]),

  contract('representacion-artistica', 'pi', ['Contrato de representación artística', 'Personal management agreement'],
    ['Para que un mánager represente a un artista a cambio de comisión.', 'For a manager to represent an artist for a commission.'],
    ['EL ARTISTA', 'Artista', 'Artist'], ['EL REPRESENTANTE', 'Representante', 'Manager'],
    [T('comision', 'Comisión', 'Commission'), T('territorio', 'Territorio', 'Territory'), N('meses', 'Duración en meses', 'Term in months')],
    [
      ['Objeto', '[A] designa a [B] como su representante exclusivo en {{territorio}} para promover su carrera y negociar contratos, que solo [A] podrá firmar salvo poder escrito.'],
      ['Comisión', '[A] pagará a [B]: {{comision}}, sobre los ingresos brutos efectivamente cobrados por actividades artísticas durante la vigencia.'],
      ['Obligaciones de [B]', '[B] actuará con lealtad, informará toda oferta y rendirá cuentas mensuales.'],
      ['Duración', 'Este contrato regirá por {{meses}} meses.'], C.conf, C.breach,
    ]),

  contract('patrocinio', 'pi', ['Contrato de patrocinio', 'Sponsorship agreement'],
    ['Para que una marca patrocine un evento, equipo o artista.', 'For a brand to sponsor an event, team or artist.'],
    ['EL PATROCINADOR', 'Patrocinador', 'Sponsor'], ['EL PATROCINADO', 'Patrocinado', 'Sponsored party'],
    [TA('evento', 'Evento o actividad', 'Event or activity'), M('aporte', 'Aporte del patrocinador', 'Sponsor contribution'), T('forma_pago', 'Forma de pago o aporte en especie', 'Payment terms or in-kind contribution'), TA('beneficios', 'Beneficios para el patrocinador', 'Sponsor benefits')],
    [
      ['Objeto', '[A] patrocinará: {{evento}}'],
      ['Aporte', '[A] aportará {{aporte}}, así: {{forma_pago}}.'],
      ['Beneficios', '[B] otorgará a [A]: {{beneficios}}'],
      ['Marcas', 'Cada parte podrá usar la marca de la otra solo para promover el patrocinio y conforme a sus lineamientos.'],
      ['Cancelación', 'Si el evento se cancela, [B] devolverá el aporte no utilizado.'], C.breach,
    ]),

  doc('compromiso-patrocinio', 'pi', ['Formulario de compromiso de patrocinio', 'Sponsorship commitment form'],
    ['Para que un patrocinador confirme por escrito su aporte.', 'For a sponsor to confirm its contribution in writing.'],
    [T('patrocinador', 'Patrocinador', 'Sponsor'), T('organizador', 'Organizador', 'Organizer'), T('evento', 'Evento', 'Event'), T('nivel', 'Nivel de patrocinio', 'Sponsorship level'), M('aporte', 'Aporte', 'Contribution'), D('pago', 'Fecha de pago', 'Payment date'), D('fecha', 'Fecha', 'Date')],
    `{{patrocinador}} se compromete a patrocinar el evento «{{evento}}», organizado por {{organizador}}, en el nivel {{nivel}}, con un aporte de {{aporte}}, que pagará a más tardar el {{pago}}.

A cambio recibirá los beneficios publicados para ese nivel de patrocinio.

Firmado el {{fecha}}.`, { nameField: 'patrocinador', signatures: [['patrocinador', 'EL PATROCINADOR']] }),

  letter('solicitud-patrocinio', 'pi', ['Carta de solicitud de patrocinio', 'Sponsorship solicitation letter'],
    ['Para pedir a una empresa que patrocine su evento o proyecto.', 'To ask a company to sponsor your event or project.'],
    [TA('evento', 'Evento o proyecto', 'Event or project'), TA('beneficios', 'Qué recibe el patrocinador', 'What the sponsor receives'), T('aporte', 'Aporte solicitado', 'Contribution requested'), T('contacto', 'Cómo contactarle', 'How to reach you')],
    `Nos dirigimos a ustedes para invitarles a patrocinar: {{evento}}

Aporte solicitado: {{aporte}}.

A cambio de su apoyo ofrecemos: {{beneficios}}

Con gusto ampliaremos esta información. Puede contactarnos en: {{contacto}}.`),

  release('autorizacion-imagen-menor', 'Autorización de uso de imagen de menor de edad', 'Model or talent release for minors', 'Para usar fotos o videos de un menor con autorización de sus padres o tutor.', 'To use photos or videos of a minor with parental consent.', 'EL REPRESENTANTE LEGAL', ['Padre, madre o tutor', 'Parent or guardian'], ['Nombre y edad del menor, y campaña o proyecto', 'Minor’s name and age, and campaign or project'],
    'EL REPRESENTANTE LEGAL declara ejercer la autoridad parental o tutela sobre el menor que se identifica más abajo y autoriza la captación y el uso de su imagen y voz, siempre que no afecte su dignidad ni su interés superior, conforme a la Ley núm. 136-03.'),
  release('autorizacion-voz-imagen', 'Autorización para grabar y usar voz e imagen', 'Release to record and use voice and likeness', 'Para grabar entrevistas, pódcast o videos y publicarlos.', 'To record interviews, podcasts or videos and publish them.', 'EL PARTICIPANTE', ['Participante', 'Participant'], ['Grabación o proyecto', 'Recording or project'],
    'EL PARTICIPANTE autoriza la grabación de su imagen, voz y declaraciones, y su uso total o parcial.'),
  release('autorizacion-locacion', 'Autorización de uso de locación', 'Location release form', 'Para filmar o fotografiar en una propiedad privada.', 'To film or photograph on private property.', 'EL PROPIETARIO', ['Propietario o encargado', 'Owner or person in charge'], ['Propiedad, fechas y proyecto', 'Property, dates and project'],
    'EL PROPIETARIO autoriza el ingreso del equipo de producción a la propiedad que se indica más abajo y la captación de imágenes de ella. El beneficiario devolverá la propiedad en el estado en que la recibió y responderá por los daños que cause.'),
  release('autorizacion-obra-arte', 'Autorización de uso de obra de arte', 'Artwork release form', 'Para mostrar una obra de arte ajena en una producción o publicación.', 'To show someone else’s artwork in a production or publication.', 'EL TITULAR', ['Titular de la obra', 'Rights holder'], ['Obra y proyecto en que aparecerá', 'Artwork and project where it will appear'],
    'EL TITULAR declara ser dueño de los derechos sobre la obra que se indica más abajo y autoriza su reproducción y exhibición como parte del proyecto.'),
  release('entrega-material', 'Constancia de entrega de material creativo', 'Submission release form', 'Para recibir ideas o guiones de terceros sin comprometerse a usarlos.', 'To receive ideas or scripts from third parties without committing to use them.', 'EL REMITENTE', ['Quien entrega el material', 'Submitting party'], ['Material entregado', 'Submitted material'],
    'EL REMITENTE entrega voluntariamente el material que se indica más abajo para su evaluación. Reconoce que el beneficiario no está obligado a usarlo, que puede estar desarrollando ideas similares de forma independiente y que solo habrá pago si ambas partes firman un contrato.'),

  letter('permiso-reproduccion', 'pi', ['Permiso para reproducir textos o imágenes', 'Permission to reprint material or reproduce images'],
    ['Para autorizar a otro a reproducir un texto o una imagen suya.', 'To authorize someone to reproduce your text or image.'],
    [TA('material', 'Material autorizado', 'Authorized material'), TA('uso', 'Uso permitido', 'Permitted use'), T('credito', 'Crédito que debe aparecer', 'Credit line required')],
    `Por medio de la presente autorizo, de forma no exclusiva y por una sola vez, la reproducción del siguiente material del que soy titular: {{material}}

Uso permitido: {{uso}}

Deberá aparecer el siguiente crédito: {{credito}}. Cualquier otro uso requiere una nueva autorización.`, { role: 'TITULAR DE LOS DERECHOS' }),

  letter('solicitud-permiso-reproduccion', 'pi', ['Solicitud de permiso para reproducir textos o imágenes', 'Request for permission to reprint or reproduce'],
    ['Para pedir permiso al titular antes de usar su texto o imagen.', 'To ask the owner for permission before using their text or image.'],
    [TA('material', 'Material que desea usar', 'Material you want to use'), TA('uso', 'Dónde y cómo lo usará', 'Where and how you will use it')],
    `Le solicito autorización para reproducir el siguiente material del que entiendo que usted es titular: {{material}}

Lo utilizaría así: {{uso}}

Incluiré el crédito que usted indique. Si está de acuerdo, le agradeceré devolverme esta carta firmada. Si los derechos pertenecen a otra persona, le agradeceré indicármelo.`),

  letter('cese-marca', 'pi', ['Carta de cese y desista por uso de marca', 'Trademark cease and desist letter'],
    ['Para exigir que dejen de usar su marca sin permiso.', 'To demand that someone stop using your trademark without permission.'],
    [T('marca', 'Marca y número de registro', 'Trademark and registration number'), TA('uso', 'Uso indebido detectado', 'Infringing use found'), N('dias', 'Días para cumplir', 'Days to comply')],
    `Somos titulares de la marca {{marca}}, registrada ante la Oficina Nacional de la Propiedad Industrial (ONAPI).

Hemos constatado el siguiente uso no autorizado: {{uso}}

Ese uso puede causar confusión en el público y viola los derechos exclusivos que nos reconoce la Ley núm. 20-00 sobre Propiedad Industrial. Le requerimos cesar todo uso de la marca y de signos semejantes, retirar el material que la contenga y confirmarlo por escrito dentro de {{dias}} días.

De no hacerlo, ejerceremos las acciones civiles, penales y administrativas que la ley pone a nuestra disposición. Esta carta no implica renuncia a ningún derecho.`),

  letter('cese-dominio', 'pi', ['Carta de cese y desista por nombre de dominio', 'Domain name cease and desist letter'],
    ['Para reclamar un dominio de internet que imita su marca.', 'To claim an internet domain that imitates your trademark.'],
    [T('marca', 'Su marca y registro', 'Your trademark and registration'), T('dominio', 'Dominio en conflicto', 'Disputed domain'), N('dias', 'Días para cumplir', 'Days to comply')],
    `Somos titulares de la marca {{marca}}. Usted registró el nombre de dominio {{dominio}}, que reproduce o imita nuestra marca sin derecho ni interés legítimo.

Le requerimos dejar de usar ese dominio y transferirlo a nuestro favor dentro de {{dias}} días. De lo contrario, iniciaremos el procedimiento de solución de controversias de nombres de dominio y las acciones previstas en la Ley núm. 20-00.`),

  single('certificacion-cese', 'pi', ['Certificación de cese de uso', 'Certification of cease and desist'],
    ['Para confirmar por escrito que dejó de usar lo que le reclamaron.', 'To confirm in writing that you stopped the use complained of.'], 'EL DECLARANTE',
    [T('reclamante', 'Quien hizo el reclamo', 'Who made the claim'), TA('uso', 'Uso que cesó', 'Use that has stopped'), D('desde', 'Fecha en que cesó', 'Date it stopped')],
    `CERTIFICA a {{reclamante}} que desde el {{desde}} cesó de forma definitiva el siguiente uso: {{uso}}

EL DECLARANTE se compromete a no reanudarlo y declara haber retirado o destruido el material correspondiente. Esta certificación no constituye admisión de responsabilidad.`, { label: ['Declarante', 'Declarant'] }),

  contract('venta-dominio', 'web', ['Contrato de venta de nombre de dominio', 'Domain name sale agreement'],
    ['Para comprar o vender un dominio de internet.', 'To buy or sell an internet domain.'], ['EL VENDEDOR', 'Vendedor', 'Seller'], ['EL COMPRADOR', 'Comprador', 'Buyer'],
    [T('dominio', 'Dominio', 'Domain'), M('precio', 'Precio', 'Price')],
    [
      ['Objeto', '[A] vende a [B] el nombre de dominio {{dominio}}, con todos los derechos asociados.'],
      ['Precio', 'El precio es de {{precio}}, pagadero al completarse la transferencia.'],
      ['Transferencia', '[A] desbloqueará el dominio y entregará el código de autorización dentro de los cinco (5) días de la firma, y cooperará hasta que [B] figure como titular.'],
      ['Garantías', '[A] garantiza que es titular del dominio, que no tiene reclamaciones pendientes y que no conoce que infrinja marcas de terceros.'],
    ]),

  contract('saas', 'web', ['Contrato de software como servicio (SaaS)', 'Software-as-a-service agreement'],
    ['Para dar acceso por suscripción a una plataforma en línea.', 'To give subscription access to an online platform.'], ['EL PROVEEDOR', 'Proveedor', 'Provider'], ['EL CLIENTE', 'Cliente', 'Customer'],
    [T('plataforma', 'Plataforma', 'Platform'), T('usuarios', 'Plan o usuarios incluidos', 'Plan or users included'), T('tarifa', 'Tarifa y periodicidad', 'Fee and billing period'), N('meses', 'Duración inicial en meses', 'Initial term in months')],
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

  contract('distribucion-software', 'web', ['Contrato de distribución de software', 'Software distribution agreement'],
    ['Para que un tercero comercialice licencias de su software.', 'For a third party to market licenses of your software.'], ['EL TITULAR', 'Titular del software', 'Software owner'], ['EL DISTRIBUIDOR', 'Distribuidor', 'Distributor'],
    [T('software', 'Software', 'Software'), T('territorio', 'Territorio', 'Territory'), T('margen', 'Precio o margen del distribuidor', 'Distributor price or margin'), N('meses', 'Duración en meses', 'Term in months')],
    [
      ['Objeto', '[A] autoriza a [B], de forma no exclusiva, a comercializar licencias de {{software}} en {{territorio}}.'],
      ['Condiciones económicas', '{{margen}}'],
      ['Licencia al usuario final', 'Cada usuario final aceptará la licencia de [A]. [B] no modificará el software ni otorgará garantías adicionales.'],
      ['Soporte', '[B] brindará el soporte de primer nivel y [A] el de segundo nivel.'],
      ['Propiedad', 'El software y sus marcas pertenecen a [A].'],
      ['Duración', 'Este contrato regirá por {{meses}} meses.'], C.conf, C.term,
    ]),

  contract('tratamiento-datos', 'web', ['Acuerdo de tratamiento de datos personales', 'Data processing agreement'],
    ['Para un proveedor que maneja datos personales por cuenta de su empresa.', 'For a provider handling personal data on your company’s behalf.'], ['EL RESPONSABLE', 'Responsable de los datos', 'Data controller'], ['EL ENCARGADO', 'Encargado del tratamiento', 'Data processor'],
    [TA('servicio', 'Servicio que motiva el tratamiento', 'Service involving the processing'), TA('datos', 'Tipos de datos y de personas', 'Types of data and data subjects')],
    [
      ['Objeto', '[B] tratará datos personales por cuenta de [A] para prestar el siguiente servicio: {{servicio}}. Datos tratados: {{datos}}'],
      ['Instrucciones', '[B] tratará los datos solo conforme a las instrucciones escritas de [A] y a la Ley núm. 172-13, y no los usará para fines propios.'],
      ['Seguridad y confidencialidad', '[B] aplicará medidas técnicas y organizativas adecuadas, limitará el acceso a su personal obligado a confidencialidad y notificará a [A] cualquier incidente de seguridad dentro de las cuarenta y ocho (48) horas de conocerlo.'],
      ['Subencargados y transferencias', '[B] no subcontratará el tratamiento ni transferirá los datos fuera del país sin autorización escrita de [A].'],
      ['Derechos de los titulares', '[B] asistirá a [A] en la atención de las solicitudes de acceso, rectificación, cancelación y oposición.'],
      ['Devolución', 'Al terminar el servicio, [B] devolverá o destruirá los datos, a elección de [A].'],
    ]),

  contract('afiliados', 'web', ['Acuerdo de afiliados', 'Website affiliate agreement'],
    ['Para pagar comisión a quien refiera ventas desde su sitio o redes.', 'To pay commission to those who refer sales from their site or social media.'], ['LA EMPRESA', 'Empresa', 'Company'], ['EL AFILIADO', 'Afiliado', 'Affiliate'],
    [T('sitio', 'Sitio o tienda', 'Site or store'), T('comision', 'Comisión', 'Commission'), T('pago', 'Cuándo se paga', 'When it is paid')],
    [
      ['Objeto', '[B] promoverá {{sitio}} mediante enlaces o códigos de afiliado.'],
      ['Comisión', '[A] pagará: {{comision}}, por ventas completadas y no devueltas atribuidas al enlace o código de [B]. Pago: {{pago}}.'],
      ['Conducta', '[B] identificará su contenido como publicidad, no hará afirmaciones falsas, no enviará correo no solicitado ni pujará por la marca de [A] en buscadores.'],
      C.indep, C.term,
    ]),

  contract('investigacion-desarrollo', 'pi', ['Contrato de investigación y desarrollo', 'Research and development agreement'],
    ['Para encargar un proyecto de investigación y definir de quién son los resultados.', 'To commission research and define who owns the results.'], ['EL PATROCINADOR', 'Quien financia', 'Sponsor'], ['EL INVESTIGADOR', 'Investigador', 'Researcher'],
    [TA('proyecto', 'Proyecto y objetivos', 'Project and goals'), M('presupuesto', 'Presupuesto', 'Budget'), T('forma_pago', 'Desembolsos', 'Disbursements'), T('plazo', 'Plazo', 'Timeline')],
    [
      ['Objeto', '[B] ejecutará el siguiente proyecto: {{proyecto}}'],
      ['Financiamiento', '[A] aportará {{presupuesto}}, así: {{forma_pago}}. Plazo: {{plazo}}.'],
      ['Resultados', 'Los resultados, invenciones y datos generados pertenecerán a [A]. [B] conserva sus conocimientos previos y podrá usar los resultados con fines académicos, previa revisión de [A] para proteger información confidencial o patentable.'],
      ['Informes', '[B] entregará informes periódicos y un informe final. No garantiza un resultado determinado.'],
      C.conf, C.breach,
    ]),

  doc('eula', 'web', ['Licencia de usuario final (EULA)', 'End-user license agreement'],
    ['Las condiciones que acepta quien instala su programa o aplicación.', 'The terms accepted by whoever installs your program or app.'],
    [T('empresa', 'Titular del software', 'Software owner'), T('software', 'Nombre del software', 'Software name'), T('contacto', 'Correo de contacto', 'Contact email'), D('fecha', 'Fecha de vigencia', 'Effective date')],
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

  ...[['terminos-web', 'Términos y condiciones de sitio web', 'Website terms and conditions', 'este sitio web'], ['terminos-app', 'Términos y condiciones de aplicación móvil', 'Mobile app terms and conditions', 'esta aplicación'], ['terminos-producto', 'Términos y condiciones de venta de productos', 'Terms and conditions (product sales)', 'nuestra tienda']].map(([id, es, en, what]) =>
    doc(id, 'web', [es, en], ['Las reglas de uso y de compra que aceptan sus usuarios.', 'The rules of use and purchase your users accept.'],
      [T('empresa', 'Empresa', 'Company'), T('rnc', 'RNC', 'Tax ID (RNC)'), T('sitio', 'Nombre o dirección del sitio, app o tienda', 'Name or address of the site, app or store'), TA('servicio', 'Qué ofrece', 'What it offers'), T('contacto', 'Correo de contacto', 'Contact email'), D('fecha', 'Fecha de vigencia', 'Effective date')],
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

  doc('politica-privacidad', 'web', ['Política de privacidad', 'Privacy policy'],
    ['Para informar qué datos personales recoge su negocio y cómo los usa.', 'To tell people what personal data your business collects and how it is used.'],
    [T('empresa', 'Empresa', 'Company'), T('sitio', 'Sitio o aplicación', 'Site or app'), TA('datos', 'Datos que recoge', 'Data collected'), TA('fines', 'Para qué los usa', 'What they are used for'), TA('terceros', 'Con quién los comparte', 'Who they are shared with'), T('contacto', 'Correo para ejercer derechos', 'Email to exercise rights'), D('fecha', 'Fecha de vigencia', 'Effective date')],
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

  doc('aviso-legal-web', 'web', ['Aviso legal de sitio web', 'Website disclaimer'],
    ['Para aclarar que el contenido de su sitio es informativo.', 'To clarify that your site’s content is for information only.'],
    [T('empresa', 'Empresa', 'Company'), T('sitio', 'Sitio', 'Site'), T('contacto', 'Correo de contacto', 'Contact email')],
    `La información publicada en {{sitio}} por {{empresa}} tiene carácter general e informativo y no constituye asesoría profesional. Aunque procuramos mantenerla actualizada, no garantizamos su exactitud ni que sea adecuada para su caso.

Los enlaces a sitios de terceros se ofrecen por conveniencia; no controlamos su contenido.

En la medida que la ley lo permita, {{empresa}} no responde por decisiones tomadas con base en este contenido. Contacto: {{contacto}}.`, { nameField: 'sitio' }),

  doc('politica-devoluciones', 'web', ['Política de devoluciones y reembolsos', 'Return and refund policy'],
    ['Para informar a sus clientes cómo devolver un producto.', 'To tell customers how to return a product.'],
    [T('empresa', 'Empresa', 'Company'), N('dias', 'Días para devolver', 'Days to return'), TA('excluidos', 'Productos que no admiten devolución', 'Non-returnable products'), T('envio', 'Quién paga el envío de devolución', 'Who pays return shipping'), T('contacto', 'Cómo solicitarla', 'How to request a return')],
    `{{empresa}} acepta devoluciones dentro de {{dias}} días contados desde la entrega, con el producto sin uso, en su empaque original y con comprobante de compra.

## Productos excluidos

{{excluidos}}

## Productos defectuosos

Si el producto llegó defectuoso o no corresponde a lo pedido, lo cambiamos, reparamos o reembolsamos sin costo, conforme a la garantía que establece la Ley núm. 358-05.

## Reembolsos

Aprobada la devolución, reembolsamos por el mismo medio de pago en un plazo de diez (10) días laborables. Envío de devolución: {{envio}}.

## Cómo solicitarla

{{contacto}}`),

  doc('membresia-gimnasio', 'personal', ['Contrato de membresía de gimnasio', 'Gym membership agreement'],
    ['Para inscribir socios con tarifa, reglas y exoneración de riesgos.', 'To enroll members with fee, rules and risk waiver.'],
    [T('gimnasio', 'Gimnasio', 'Gym'), T('socio', 'Socio', 'Member'), T('cedula', 'Cédula o pasaporte del socio', 'Member’s ID or passport'), T('plan', 'Plan', 'Plan'), M('cuota', 'Cuota', 'Fee'), T('periodo', 'Periodicidad', 'Billing period'), N('aviso', 'Días de aviso para cancelar', 'Days’ notice to cancel'), D('fecha', 'Fecha', 'Date')],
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

  doc('suscripcion-servicio', 'web', ['Contrato de suscripción', 'Subscription agreement'],
    ['Para vender un producto o servicio con cobro recurrente.', 'To sell a product or service billed on a recurring basis.'],
    [T('empresa', 'Empresa', 'Company'), T('cliente', 'Suscriptor', 'Subscriber'), TA('servicio', 'Qué incluye la suscripción', 'What the subscription includes'), M('cuota', 'Cuota', 'Fee'), T('periodo', 'Periodicidad', 'Billing period'), D('fecha', 'Fecha de inicio', 'Start date')],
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
