// Service agreements by trade. One reviewed structure, adapted to each activity.
const { T, TA, M, D, OPT, contract, C } = require('./_build');

const CLIENT = ['EL CLIENTE', 'Cliente', 'Client', 'Kunde'];
const PROVIDER = ['EL PRESTADOR', 'Prestador del servicio', 'Service provider', 'Dienstleister'];

// [id, título, title, Titel, German service for the summary ("Malerarbeiten"), descripción del oficio, extra clause, kind]
// kind: 'ip' = produces creative or technical work; 'event' = tied to an event date; '' = ongoing or one-off service.
const TRADES = [
  ['catering', 'servicio de catering', 'Catering services agreement', 'Cateringvertrag', 'Catering-Leistungen', 'servicios de alimentos y bebidas para eventos', 'EL PRESTADOR cumplirá las normas de higiene y manejo de alimentos y aportará el personal, el menaje y el transporte necesarios, salvo lo que se indique a cargo de EL CLIENTE.', 'event'],
  ['limpieza', 'servicios de limpieza', 'Cleaning or housekeeping services agreement', 'Vertrag über Reinigungs- oder Haushaltsdienste', 'Reinigungs- oder Haushaltsdienste', 'servicios de limpieza de viviendas, oficinas o locales', 'EL PRESTADOR aportará su personal, equipos y productos de limpieza y responderá por los daños que su personal cause en el lugar.', ''],
  ['fotografia', 'servicios de fotografía', 'Photography services agreement', 'Vertrag über Fotografieleistungen', 'Fotografieleistungen', 'servicios de fotografía', 'EL PRESTADOR entregará las fotografías editadas en formato digital en el plazo convenido.', 'ip'],
  ['fotografia-comercial', 'fotografía comercial', 'Commercial photography contract', 'Vertrag über kommerzielle Fotografie', 'kommerzielle Fotografie', 'fotografía de productos, espacios o personas con fines publicitarios o comerciales', 'EL CLIENTE es responsable de obtener las autorizaciones de las personas, marcas y lugares que aparezcan en las imágenes.', 'ip'],
  ['videografia', 'servicios de video', 'Videography services agreement', 'Vertrag über Videoleistungen', 'Videoaufnahmen und Videoschnitt', 'servicios de grabación y edición de video', 'EL PRESTADOR entregará el material editado en formato digital en el plazo convenido.', 'ip'],
  ['boda-organizacion', 'organización de bodas', 'Wedding planning services agreement', 'Vertrag über Hochzeitsplanung', 'eine Hochzeitsplanung', 'planificación y coordinación de boda', 'EL PRESTADOR coordinará a los suplidores, pero cada suplidor responde de sus propios servicios frente a EL CLIENTE, salvo pacto distinto.', 'event'],
  ['boda-dj', 'DJ para bodas y eventos', 'Wedding DJ contract', 'DJ-Vertrag für Hochzeiten', 'einen DJ für Ihre Hochzeit oder Veranstaltung', 'servicios de música y animación (DJ)', 'EL PRESTADOR aportará sus equipos de sonido. EL CLIENTE proveerá energía eléctrica adecuada y los permisos del lugar.', 'event'],
  ['boda-video', 'video de bodas', 'Wedding videographer contract', 'Vertrag über ein Hochzeitsvideo', 'ein Hochzeitsvideo', 'grabación y edición de video de boda', 'EL PRESTADOR entregará el video editado en formato digital dentro del plazo convenido después del evento.', 'event'],
  ['maquillaje', 'maquillaje y peinado', 'Bridal makeup contract', 'Vertrag über Braut-Make-up', 'Make-up und Frisur', 'servicios de maquillaje y peinado', 'EL CLIENTE informará de antemano cualquier alergia o condición de la piel.', 'event'],
  ['jardineria', 'jardinería y paisajismo', 'Landscaping or lawn care contract', 'Vertrag über Garten- und Landschaftspflege', 'Garten- und Landschaftspflege', 'servicios de jardinería, paisajismo y mantenimiento de áreas verdes', 'EL PRESTADOR aportará sus herramientas y retirará los desechos que genere.', ''],
  ['electricos', 'servicios eléctricos', 'Electrical services agreement', 'Vertrag über Elektroarbeiten', 'Elektroarbeiten', 'instalación, reparación o mantenimiento eléctrico', 'EL PRESTADOR ejecutará los trabajos con personal calificado y conforme a las normas técnicas y de seguridad aplicables, y garantiza su mano de obra por noventa (90) días.', ''],
  ['climatizacion', 'mantenimiento de aires acondicionados', 'HVAC maintenance contract', 'Wartungsvertrag für Klimaanlagen', 'die Wartung von Klimaanlagen', 'instalación y mantenimiento de equipos de aire acondicionado y climatización', 'Las piezas y repuestos se cotizarán aparte y requerirán la aprobación previa de EL CLIENTE.', ''],
  ['pintura', 'servicios de pintura', 'Painting services contract', 'Vertrag über Malerarbeiten', 'Malerarbeiten', 'pintura de inmuebles', 'EL PRESTADOR protegerá los muebles y superficies, y entregará el lugar limpio al terminar.', ''],
  ['plomeria', 'servicios de plomería', 'Plumbing services contract', 'Vertrag über Sanitärarbeiten', 'Sanitärarbeiten', 'instalación y reparación de plomería', 'EL PRESTADOR garantiza su mano de obra por noventa (90) días.', ''],
  ['fumigacion', 'control de plagas', 'Pest control services contract', 'Vertrag über Schädlingsbekämpfung', 'eine Schädlingsbekämpfung', 'fumigación y control de plagas', 'EL PRESTADOR usará productos autorizados e informará las medidas de seguridad a seguir antes y después de cada aplicación.', ''],
  ['seguridad', 'servicios de seguridad', 'Security services contract', 'Vertrag über Sicherheitsdienste', 'Sicherheitsdienste', 'servicios de vigilancia y seguridad', 'EL PRESTADOR declara contar con las autorizaciones que la ley exige para prestar servicios de seguridad privada.', ''],
  ['soporte-ti', 'soporte técnico informático', 'IT support contract', 'Vertrag über IT-Support', 'IT-Support', 'soporte y mantenimiento de equipos, redes y sistemas informáticos', 'EL PRESTADOR atenderá las solicitudes de soporte dentro de los tiempos de respuesta convenidos y mantendrá copias de seguridad cuando así se acuerde.', ''],
  ['desarrollo-web', 'desarrollo de sitio web', 'Website development agreement', 'Vertrag über Website-Entwicklung', 'die Entwicklung einer Website', 'diseño y desarrollo de sitio web', 'EL CLIENTE suministrará a tiempo los textos, imágenes y accesos necesarios. Los cambios fuera del alcance convenido se cotizarán aparte.', 'ip'],
  ['mantenimiento-web', 'mantenimiento de sitio web', 'Website maintenance agreement', 'Vertrag über Website-Wartung', 'die Wartung einer Website', 'actualización, respaldo y mantenimiento de sitio web', 'EL PRESTADOR realizará respaldos periódicos y aplicará las actualizaciones de seguridad.', ''],
  ['hosting', 'alojamiento web', 'Website hosting agreement', 'Vertrag über Website-Hosting', 'das Hosting einer Website', 'alojamiento (hosting) de sitio web y servicios relacionados', 'EL PRESTADOR hará esfuerzos razonables para mantener el servicio disponible y avisará con antelación los mantenimientos programados. EL CLIENTE es responsable del contenido que aloje.', ''],
  ['desarrollo-app', 'desarrollo de aplicación móvil', 'Mobile app development contract', 'Vertrag über die Entwicklung einer mobilen App', 'die Entwicklung einer mobilen App', 'diseño y desarrollo de aplicación móvil', 'EL PRESTADOR entregará el código fuente y corregirá sin costo los defectos reportados dentro de los sesenta (60) días siguientes a la entrega.', 'ip'],
  ['desarrollo-software', 'desarrollo de software', 'Software development agreement', 'Vertrag über Softwareentwicklung', 'Softwareentwicklung', 'desarrollo de software a la medida', 'EL PRESTADOR entregará el código fuente y la documentación, y corregirá sin costo los defectos reportados dentro de los sesenta (60) días siguientes a la entrega.', 'ip'],
  ['seo', 'posicionamiento en buscadores (SEO)', 'SEO contract', 'SEO-Vertrag', 'Suchmaschinenoptimierung (SEO)', 'servicios de posicionamiento en buscadores (SEO)', 'EL PRESTADOR no garantiza posiciones específicas en los buscadores, pues dependen de terceros.', ''],
  ['marketing', 'servicios de mercadeo', 'Marketing contract', 'Marketingvertrag', 'Marketing- und Werbeleistungen', 'servicios de mercadeo y publicidad', 'La inversión en pauta publicitaria y los pagos a terceros corren por cuenta de EL CLIENTE, salvo pacto distinto.', 'ip'],
  ['redes-sociales', 'manejo de redes sociales', 'Social media marketing contract', 'Vertrag über Social-Media-Marketing', 'die Betreuung Ihrer sozialen Medien', 'administración de redes sociales y publicidad digital', 'EL CLIENTE conserva la titularidad de sus cuentas y aprobará los contenidos antes de su publicación. La inversión en pauta corre por su cuenta.', 'ip'],
  ['influencer', 'colaboración con influencer', 'Influencer contract', 'Influencer-Vertrag', 'eine Influencer-Kooperation', 'creación y publicación de contenido promocional en redes sociales', 'EL PRESTADOR identificará el contenido como publicidad, respetará los lineamientos de la marca y no promocionará a competidores directos durante la vigencia.', 'ip'],
  ['diseno-logo', 'diseño de logotipo', 'Logo design contract', 'Vertrag über Logodesign', 'ein Logodesign', 'diseño de logotipo e identidad visual', 'EL PRESTADOR garantiza que el diseño es original e incluye el número de propuestas y rondas de cambios convenido.', 'ip'],
  ['diseno-grafico', 'diseño gráfico', 'Freelance graphic design contract', 'Vertrag über freiberufliches Grafikdesign', 'Grafikdesign', 'servicios de diseño gráfico', 'EL PRESTADOR garantiza que los diseños son originales o que cuenta con licencia de los elementos de terceros que utilice.', 'ip'],
  ['artista', 'obra artística por encargo', 'Freelance artist contract', 'Vertrag mit freischaffenden Künstlern', 'eine Künstlerin oder einen Künstler', 'creación de obra artística por encargo', 'EL PRESTADOR garantiza que la obra es original.', 'ip'],
  ['redaccion', 'redacción de contenidos', 'Freelance writing contract', 'Vertrag über freiberufliche Texterstellung', 'die Erstellung von Texten', 'redacción de textos y contenidos', 'EL PRESTADOR garantiza que los textos son originales.', 'ip'],
  ['musico', 'presentación musical', 'Musician contract', 'Vertrag mit Musikern', 'Musiker für einen Live-Auftritt', 'presentación musical en vivo', 'EL CLIENTE proveerá tarima, sonido y energía eléctrica adecuados, salvo que se convenga que los aporte EL PRESTADOR.', 'event'],
  ['espectaculo', 'presentación artística', 'Entertainment or performance contract', 'Vertrag über einen künstlerischen Auftritt', 'Künstler für einen Auftritt', 'presentación artística o de entretenimiento', 'EL CLIENTE es responsable de los permisos del lugar y de los pagos por derechos de autor que correspondan por la comunicación pública.', 'event'],
  ['evento', 'servicios para eventos', 'Event contract', 'Veranstaltungsvertrag', 'die Organisation einer Veranstaltung', 'organización y producción de evento', 'EL PRESTADOR coordinará el montaje y desmontaje dentro del horario que permita el lugar.', 'event'],
  ['conferencia', 'conferencia o charla', 'Speaking engagement contract', 'Vertrag über einen Vortrag', 'eine Rednerin oder einen Redner für einen Vortrag oder Workshop', 'conferencia, charla o taller', 'EL CLIENTE no grabará ni difundirá la presentación sin autorización escrita de EL PRESTADOR. Los gastos de viaje y alojamiento corren por cuenta de EL CLIENTE, salvo pacto distinto.', 'event'],
  ['paseo-perros', 'paseo de perros', 'Dog walking agreement', 'Vertrag über Hundeausführen', 'jemanden, der Ihren Hund ausführt', 'paseo de perros', 'EL CLIENTE declara que su mascota tiene las vacunas al día e informará cualquier problema de salud o de conducta. EL PRESTADOR avisará de inmediato cualquier incidente.', ''],
  ['cuidado-mascotas', 'cuidado de mascotas', 'Pet sitting agreement', 'Vertrag über Tierbetreuung', 'eine Betreuung für Ihr Haustier', 'cuidado de mascotas', 'EL CLIENTE autoriza a EL PRESTADOR a llevar la mascota al veterinario en caso de urgencia, por cuenta de EL CLIENTE.', ''],
  ['consultoria', 'consultoría', 'Consulting services agreement', 'Beratungsvertrag', 'Beratungsleistungen', 'servicios de consultoría y asesoría', 'EL PRESTADOR entregará informes de avance con la periodicidad convenida. Las recomendaciones no garantizan un resultado determinado.', 'ip'],
  ['profesionales', 'servicios profesionales', 'Professional services agreement', 'Vertrag über freiberufliche Dienstleistungen', 'freiberufliche Dienstleistungen', 'servicios profesionales', 'EL PRESTADOR declara contar con los títulos y habilitaciones que su profesión exige.', ''],
  ['gestion', 'servicios de gestión administrativa', 'Management services agreement', 'Vertrag über Verwaltungsdienstleistungen', 'eine Geschäftsverwaltung', 'gestión y administración de negocio', 'EL PRESTADOR rendirá cuentas por escrito cada mes y no contraerá obligaciones a nombre de EL CLIENTE sin su autorización.', ''],
  ['outsourcing', 'tercerización de servicios', 'Outsourcing service contract', 'Outsourcing-Vertrag', 'das Outsourcing von Prozessen oder Dienstleistungen', 'tercerización de procesos o servicios', 'EL PRESTADOR es el único empleador de su personal y cumplirá con sus obligaciones laborales y de seguridad social, manteniendo indemne a EL CLIENTE.', ''],
  ['logistica', 'servicios logísticos', 'Third-party logistics services agreement', 'Vertrag über Logistikdienstleistungen', 'Lagerung und Vertrieb von Waren', 'almacenamiento, manejo y distribución de mercancías', 'EL PRESTADOR responde por la pérdida o daño de la mercancía bajo su custodia, salvo fuerza mayor, y mantendrá un inventario actualizado a disposición de EL CLIENTE.', ''],
  ['mantenimiento-vehiculo', 'mantenimiento de vehículos', 'Vehicle service contract', 'Vertrag über Fahrzeugwartung', 'die Wartung und Reparatur von Fahrzeugen', 'mantenimiento y reparación de vehículos', 'Las piezas y repuestos requerirán la aprobación previa de EL CLIENTE. EL PRESTADOR garantiza su mano de obra por noventa (90) días.', ''],
  ['ciberseguridad', 'servicios de ciberseguridad', 'Cybersecurity agreement', 'Vertrag über Cybersicherheit', 'Cybersicherheitsleistungen', 'evaluación, monitoreo y protección de sistemas informáticos', 'EL PRESTADOR solo accederá a los sistemas autorizados por escrito por EL CLIENTE y notificará de inmediato cualquier incidente de seguridad que detecte.', ''],
  ['nube', 'servicios en la nube', 'Cloud service agreement', 'Vertrag über Cloud-Dienste', 'Cloud-Dienste', 'servicios de infraestructura o almacenamiento en la nube', 'EL CLIENTE conserva la propiedad de sus datos. Al terminar el contrato, EL PRESTADOR permitirá su exportación durante treinta (30) días y luego los eliminará.', ''],
  ['internet', 'servicio de internet', 'Internet service agreement', 'Vertrag über Internetdienste', 'einen Internetzugang', 'servicio de acceso a internet', 'EL PRESTADOR declara contar con las autorizaciones que la ley exige para prestar el servicio y atenderá las averías dentro del tiempo de respuesta convenido.', ''],
  ['subcontrato', 'subcontratación', 'Subcontractor agreement', 'Subunternehmervertrag', 'einen Subunternehmer', 'ejecución de parte de los trabajos que EL CLIENTE tiene contratados con un tercero', 'EL PRESTADOR se somete a las especificaciones del contrato principal en lo que le sea aplicable y no tendrá acción directa de cobro contra el cliente final.', ''],
  ['docente', 'servicios docentes', 'Teacher or tutor contract', 'Vertrag über Unterricht oder Nachhilfe', 'Unterricht, Nachhilfe oder Schulungen', 'servicios de enseñanza, tutoría o capacitación', 'EL PRESTADOR preparará el contenido y los materiales. Las sesiones canceladas con menos de veinticuatro (24) horas de aviso se considerarán impartidas.', ''],
  ['contabilidad', 'servicios de contabilidad', 'Accounting services agreement', 'Vertrag über Buchhaltungsleistungen', 'Buchhaltungsleistungen', 'servicios de contabilidad y preparación de declaraciones de impuestos', 'EL CLIENTE entregará a tiempo documentos completos y veraces, y es responsable de la información que suministre. EL PRESTADOR declara estar habilitado para ejercer.', ''],
  ['reclutamiento', 'reclutamiento de personal', 'Recruitment services agreement', 'Vertrag über Personalvermittlung', 'die Suche und Auswahl von Personal', 'búsqueda y selección de personal', 'Si la persona seleccionada deja el puesto dentro de los noventa (90) días siguientes a su ingreso, EL PRESTADOR presentará un reemplazo sin costo adicional.', ''],
];

const servicios = TRADES.map(([id, es, en, de, deWhat, what, extra, kind]) =>
  contract(
    `servicio-${id}`,
    'servicios',
    [`Contrato de ${es}`, en, de],
    [`Para contratar ${what}, con alcance, precio y responsabilidades por escrito.`, `To hire ${en.replace(/ (services )?(agreement|contract)$/i, '').toLowerCase()} services with scope, price and responsibilities in writing.`, `Um ${deWhat} zu beauftragen, mit Umfang, Preis und Verantwortlichkeiten in Schriftform.`],
    CLIENT,
    PROVIDER,
    [
      TA('servicios', 'Detalle de los servicios', 'Description of the services', 'Beschreibung der Dienstleistungen', { hint: { es: 'Qué incluye y qué no incluye.', en: 'What is and is not included.', de: 'Was enthalten ist und was nicht.' } }),
      ...(kind === 'event'
        ? [D('fecha_evento', 'Fecha del evento', 'Event date', 'Datum der Veranstaltung'), T('lugar', 'Lugar y horario del evento', 'Event place and time', 'Ort und Uhrzeit der Veranstaltung')]
        : [D('inicio', 'Fecha de inicio', 'Start date', 'Anfangsdatum'), T('plazo', 'Duración o fecha de entrega', 'Duration or delivery date', 'Dauer oder Lieferdatum')]),
      M('precio', 'Precio total o tarifa', 'Total price or rate', 'Gesamtpreis oder Tarif'),
      T('forma_pago', 'Forma de pago', 'Payment terms', 'Zahlungsbedingungen', { hint: { es: 'Ej.: 50 % a la firma y 50 % a la entrega.', en: 'E.g.: 50% on signing and 50% on delivery.', de: 'Z. B.: 50 % bei Unterzeichnung und 50 % bei Lieferung.' } }),
    ],
    [
      ['Objeto', `[B] se obliga a prestar a [A] ${what}, con el siguiente alcance: {{servicios}}`],
      kind === 'event'
        ? ['Fecha y lugar', 'Los servicios se prestarán el {{fecha_evento}}, en: {{lugar}}.']
        : ['Plazo', 'Los servicios iniciarán el {{inicio}}, con la siguiente duración o fecha de entrega: {{plazo}}.'],
      ['Precio y forma de pago', '[A] pagará a [B] la suma de {{precio}}, de la siguiente forma: {{forma_pago}}. Los gastos adicionales requerirán aprobación previa y por escrito de [A].'],
      ['Obligaciones de [B]', `[B] prestará los servicios personalmente o con personal calificado bajo su responsabilidad, con la diligencia propia de su oficio. ${extra}`],
      ['Obligaciones de [A]', '[A] pagará el precio en las fechas convenidas y suministrará a tiempo la información, los accesos y las decisiones que [B] necesite para cumplir.'],
      ...(kind === 'ip'
        ? [['Propiedad intelectual', 'Una vez pagado el precio total, los derechos patrimoniales sobre los entregables creados específicamente para [A] quedarán cedidos a su favor, sin límite de tiempo ni de territorio. [B] conserva sus herramientas, métodos y materiales preexistentes, y podrá mostrar el trabajo en su portafolio salvo que [A] se oponga por escrito.']]
        : []),
      ...(kind === 'event'
        ? [['Cancelación y reprogramación', 'Si [A] cancela con menos de quince (15) días de anticipación, [B] conservará los valores recibidos como indemnización. Si el evento no puede realizarse por fuerza mayor, las partes acordarán una nueva fecha de buena fe. Si [B] no puede presentarse, devolverá los valores recibidos.']]
        : [C.term]),
      C.indep,
      C.conf,
      C.breach,
    ]
  )
);

module.exports = servicios;
