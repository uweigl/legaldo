// Landing pages for where clients are: /abogados/:slug.
//
// HONESTY RULES for this file (the owner's standing instruction):
// - The firm is based in Santo Domingo and works online. It has NO office, phone, staff or court
//   presence in any other place listed here. Never write anything that suggests otherwise.
// - Its lawyer is licensed in the Dominican Republic only. Pages for places abroad say plainly that
//   the firm does not practise the law of that country (`foreignLaw` feeds that sentence).
// - No statistics about the Dominican community, no client counts, no promised outcomes, no fees.
// - Every legal statement here is general and must be reviewed by the lawyer before going live.
//
// kind: 'rd' (a place in the Dominican Republic) or 'exterior' (a place abroad).
// services: ids from config/services.js, most relevant first. areas: ids of practice areas.
// Unknown ids are dropped when the file loads, so a renamed service never produces a dead link.

const services = require('./services');

const b = (es, en) => ({ es, en });

// Time-zone notes. The Dominican Republic is UTC-4 all year, with no daylight saving.
const TZ = {
  usEast: b(
    'La hora de la costa este de Estados Unidos coincide con la de Santo Domingo durante el horario de verano y va una hora por detrás el resto del año.',
    'U.S. Eastern time matches Santo Domingo during daylight saving time and is one hour behind for the rest of the year.',
  ),
  pr: b(
    'Puerto Rico y la República Dominicana tienen la misma hora todo el año.',
    'Puerto Rico and the Dominican Republic share the same time all year.',
  ),
  europe: b(
    'La hora de Europa central va cinco o seis horas por delante de la de Santo Domingo, según la época del año: las consultas de la mañana dominicana le quedan en su tarde.',
    'Central European time is five or six hours ahead of Santo Domingo, depending on the season: consultations in the Dominican morning fall in your afternoon.',
  ),
  canada: b(
    'Canadá tiene varios husos horarios; al agendar una consulta verá los horarios disponibles en hora dominicana para elegir el que le convenga.',
    'Canada spans several time zones; when you book a consultation you will see the available slots in Dominican time and can pick the one that suits you.',
  ),
  any: b(
    'Las consultas se agendan en hora dominicana (UTC-4 todo el año); todo lo demás lo hace a la hora que le convenga.',
    'Consultations are booked in Dominican time (UTC-4 all year); everything else you do at whatever hour suits you.',
  ),
};

const places = [
  // ───────────────────────────── República Dominicana ─────────────────────────────
  {
    slug: 'santo-domingo',
    kind: 'rd',
    name: b('Santo Domingo', 'Santo Domingo'),
    h1: b('Abogados en Santo Domingo, en línea', 'Lawyers in Santo Domingo, online'),
    description: b(
      'Firma de abogados con base en Santo Domingo que trabaja en línea: empresas, contratos, alquileres, familia y reclamaciones sin visitas a una oficina.',
      'Law firm based in Santo Domingo that works online: companies, contracts, leases, family matters and claims without office visits.',
    ),
    intro: [
      b(
        'Santo Domingo es la ciudad donde la firma tiene su base. Aun así, no le pedimos que cruce la ciudad ni que espere en una recepción: usted explica su asunto en línea, recibe el precio por escrito y sigue su caso desde su portal.',
        'Santo Domingo is the city where the firm is based. Even so, we do not ask you to cross town or sit in a reception area: you explain your matter online, receive the price in writing and follow your case from your portal.',
      ),
      b(
        'En la capital se concentran muchas de las oficinas públicas ante las que se hacen los trámites de empresas, marcas e impuestos, y buena parte de la vida comercial del país. Por eso lo que más nos consultan desde aquí son constituciones de empresas, contratos, alquileres de viviendas y locales, y asuntos de familia y de trabajo.',
        'Many of the public offices that handle company, trademark and tax filings are in the capital, along with much of the country’s commercial life. That is why the matters we are asked about most from here are company formations, contracts, residential and commercial leases, and family and employment matters.',
      ),
    ],
    needs: [
      b('Constituir una empresa y dejarla registrada y al día', 'Forming a company and keeping it registered and in good standing'),
      b('Alquilar un apartamento o un local con un contrato claro', 'Renting an apartment or commercial space under a clear contract'),
      b('Registrar una marca antes de invertir en ella', 'Registering a trademark before investing in it'),
      b('Reclamar prestaciones laborales o revisar un despido', 'Claiming severance or having a dismissal reviewed'),
      b('Divorcio, pensión alimenticia y otros asuntos de familia', 'Divorce, child support and other family matters'),
    ],
    services: ['srl', 'marca', 'alquiler', 'contrato', 'compraventa', 'divorcio', 'prestaciones-reclamo', 'cobro'],
    areas: ['formar', 'contratos', 'inmobiliario', 'familia', 'trabajo'],
  },
  {
    slug: 'santiago',
    kind: 'rd',
    name: b('Santiago de los Caballeros', 'Santiago de los Caballeros'),
    h1: b('Abogados para Santiago de los Caballeros, en línea', 'Lawyers for Santiago de los Caballeros, online'),
    description: b(
      'Servicios legales en línea para personas y negocios de Santiago y el Cibao: empresas, cobros, inmuebles, herencias y trabajo. Sin oficina en Santiago: todo por su portal.',
      'Online legal services for people and businesses in Santiago and the Cibao: companies, collections, real estate, estates and employment. No Santiago office: everything through your portal.',
    ),
    intro: [
      b(
        'Atendemos a personas y negocios de Santiago de los Caballeros completamente en línea. No tenemos oficina en Santiago: la firma tiene su base en Santo Domingo y el trabajo se hace por videollamada, mensajes y firma electrónica, de modo que la distancia no cambia el servicio.',
        'We serve people and businesses in Santiago de los Caballeros entirely online. We have no office in Santiago: the firm is based in Santo Domingo and the work is done by video call, messages and electronic signature, so the distance does not change the service.',
      ),
      b(
        'Santiago es una ciudad de comercio, industria y empresas familiares. Las consultas que suelen llegarnos desde allí tienen que ver con ordenar un negocio que creció sin papeles, cobrar facturas pendientes, comprar o repartir inmuebles de la familia y resolver herencias en las que algunos herederos viven fuera del país.',
        'Santiago is a city of trade, industry and family businesses. The questions that usually reach us from there are about putting in order a business that grew without paperwork, collecting unpaid invoices, buying or dividing family real estate, and settling estates where some heirs live abroad.',
      ),
    ],
    needs: [
      b('Formalizar o reorganizar un negocio familiar', 'Formalizing or reorganizing a family business'),
      b('Cobrar lo que clientes o inquilinos le deben', 'Collecting what customers or tenants owe you'),
      b('Comprar un inmueble con el título verificado', 'Buying real estate with the title checked first'),
      b('Sucesiones con herederos dentro y fuera del país', 'Estates with heirs inside and outside the country'),
      b('Contratos de trabajo y terminaciones bien hechas', 'Employment contracts and properly handled terminations'),
    ],
    services: ['srl', 'acuerdo-socios', 'cobro', 'titulo', 'compraventa', 'sucesion', 'laboral', 'regularizacion'],
    areas: ['formar', 'operar', 'inmobiliario', 'patrimonio', 'contratos'],
  },
  {
    slug: 'punta-cana',
    kind: 'rd',
    name: b('Punta Cana y Bávaro', 'Punta Cana & Bávaro'),
    h1: b('Abogados para comprar e invertir en Punta Cana y Bávaro, en línea', 'Lawyers for buying and investing in Punta Cana & Bávaro, online'),
    description: b(
      'Abogado dominicano en línea para comprar propiedad en Punta Cana o Bávaro: investigación de título, promesa de venta, condominio, alquiler vacacional y residencia por inversión.',
      'Dominican lawyer online for buying property in Punta Cana or Bávaro: title search, promise of sale, condominium, vacation rental and residency by investment.',
    ),
    intro: [
      b(
        'Quien compra en Punta Cana o Bávaro casi nunca vive allí cuando firma. Por eso este servicio es en línea: revisamos la propiedad y los contratos desde la firma, con base en Santo Domingo, y usted lo sigue todo desde donde esté. No tenemos oficina en Punta Cana ni acompañamos visitas a la propiedad.',
        'People who buy in Punta Cana or Bávaro are rarely living there when they sign. That is why this service is online: we review the property and the contracts from the firm, based in Santo Domingo, and you follow everything from wherever you are. We have no office in Punta Cana and do not attend property viewings.',
      ),
      b(
        'En una zona turística lo habitual es comprar un apartamento en un proyecto, a veces en planos, para usarlo unas semanas y alquilarlo el resto del año. Las preguntas se repiten: si el vendedor es el dueño registrado, qué dice la promesa de venta sobre plazos y devoluciones, cómo funciona el condominio, cómo alquilar por plataformas en regla y si la inversión le sirve para solicitar la residencia.',
        'In a tourist area the usual purchase is an apartment in a development, sometimes off-plan, to use for a few weeks and rent out for the rest of the year. The questions repeat: whether the seller is the registered owner, what the promise of sale says about deadlines and refunds, how the condominium works, how to rent through platforms lawfully, and whether the investment supports a residency application.',
      ),
    ],
    needs: [
      b('Verificar el título y las cargas antes de pagar una reserva o un inicial', 'Checking the title and any liens before paying a reservation or a deposit'),
      b('Revisar la promesa de venta de un proyecto en planos', 'Reviewing the promise of sale for an off-plan development'),
      b('Entender el reglamento y las cuotas del condominio', 'Understanding the condominium bylaws and fees'),
      b('Alquilar por temporadas con contratos e impuestos en orden', 'Renting short-term with contracts and taxes in order'),
      b('Residencia para inversionistas, pensionados o rentistas', 'Residency for investors, pensioners or people living on independent income'),
    ],
    services: ['titulo', 'promesa-venta', 'compraventa', 'condominio', 'alquiler-vacacional', 'residencia-inversion', 'admin-propiedad', 'confotur'],
    areas: ['inmobiliario', 'inversion', 'migracion'],
  },
  {
    slug: 'la-romana',
    kind: 'rd',
    name: b('La Romana', 'La Romana'),
    h1: b('Abogados para La Romana y Bayahibe, en línea', 'Lawyers for La Romana & Bayahibe, online'),
    description: b(
      'Servicios legales en línea para La Romana y Bayahibe: compra de villas y apartamentos, administración de propiedades, negocios turísticos y derechos del trabajador.',
      'Online legal services for La Romana and Bayahibe: buying villas and apartments, property management, tourism businesses and employee rights.',
    ),
    intro: [
      b(
        'Prestamos servicios legales a residentes, propietarios y negocios de La Romana y Bayahibe por medios digitales. La firma no tiene oficina en La Romana: tiene su base en Santo Domingo y trabaja por videollamada y a través de su portal.',
        'We provide legal services to residents, owners and businesses in La Romana and Bayahibe by digital means. The firm has no office in La Romana: it is based in Santo Domingo and works by video call and through your portal.',
      ),
      b(
        'La Romana combina una ciudad trabajadora con zonas de villas y turismo de playa. De un lado nos consultan propietarios que compran, venden o dejan una villa en manos de un administrador; del otro, empleados de hoteles, industria y comercio que quieren saber qué les corresponde al terminar su contrato, y pequeños negocios que viven del visitante.',
        'La Romana combines a working city with villa communities and beach tourism. On one side we hear from owners who buy, sell or leave a villa with a manager; on the other, from hotel, industry and retail employees who want to know what they are owed when their contract ends, and from small businesses that live off visitors.',
      ),
    ],
    needs: [
      b('Comprar o vender una villa o un apartamento con el título verificado', 'Buying or selling a villa or apartment with the title checked'),
      b('Dejar la propiedad con un administrador mediante un contrato claro', 'Leaving a property with a manager under a clear contract'),
      b('Abrir y poner en regla un negocio turístico', 'Opening a tourism business and getting it compliant'),
      b('Calcular y reclamar prestaciones laborales', 'Calculating and claiming severance'),
      b('Conflictos entre copropietarios y vecinos', 'Disputes between co-owners and neighbours'),
    ],
    services: ['titulo', 'compraventa', 'admin-propiedad', 'alquiler-vacacional', 'srl', 'licencias', 'prestaciones-reclamo', 'vecinos'],
    areas: ['inmobiliario', 'formar', 'trabajo'],
  },
  {
    slug: 'puerto-plata',
    kind: 'rd',
    name: b('Puerto Plata, Sosúa y Cabarete', 'Puerto Plata, Sosúa & Cabarete'),
    h1: b('Abogados para Puerto Plata, Sosúa y Cabarete, en línea', 'Lawyers for Puerto Plata, Sosúa & Cabarete, online'),
    description: b(
      'Abogado dominicano en línea para la costa norte: residencia para extranjeros, compra de propiedad, testamento sobre bienes en el país y negocios en Puerto Plata, Sosúa y Cabarete.',
      'Dominican lawyer online for the north coast: residency for foreigners, property purchase, wills for Dominican assets and businesses in Puerto Plata, Sosúa and Cabarete.',
    ),
    intro: [
      b(
        'Trabajamos en línea con personas que viven o invierten en Puerto Plata, Sosúa y Cabarete, en español y en inglés. No tenemos oficina en la costa norte: la firma tiene su base en Santo Domingo y cada paso se da por videollamada, mensajes y documentos en su portal.',
        'We work online with people who live or invest in Puerto Plata, Sosúa and Cabarete, in Spanish and in English. We have no office on the north coast: the firm is based in Santo Domingo and every step happens by video call, messages and documents in your portal.',
      ),
      b(
        'En la costa norte viven muchos extranjeros que llegaron de visita y se quedaron. Sus asuntos suelen ser de largo plazo: obtener o renovar la residencia, comprar la casa donde ya viven, abrir un pequeño negocio, dejar un testamento que cubra sus bienes en el país y saber qué impuestos pagan aquí por su propiedad.',
        'Many foreigners who came to visit and stayed live on the north coast. Their matters tend to be long-term: obtaining or renewing residency, buying the house they already live in, opening a small business, leaving a will that covers their assets in the country, and knowing what taxes they pay here on their property.',
      ),
    ],
    needs: [
      b('Residencia temporal, por pensión o por inversión, y sus renovaciones', 'Temporary, pension or investment residency, and renewals'),
      b('Comprar la propiedad con título verificado y transferencia completa', 'Buying property with a checked title and a completed transfer'),
      b('Testamento sobre los bienes que tiene en la República Dominicana', 'A will covering the assets you hold in the Dominican Republic'),
      b('Constituir una empresa para un negocio de turismo o deporte', 'Forming a company for a tourism or sports business'),
      b('Impuestos personales y sobre la propiedad', 'Personal and property taxes'),
    ],
    services: ['residencia-temporal', 'residencia-inversion', 'residencia-renovacion', 'titulo', 'compraventa', 'testamento', 'srl', 'impuestos-personales'],
    areas: ['migracion', 'inmobiliario', 'patrimonio'],
  },
  {
    slug: 'san-pedro-de-macoris',
    kind: 'rd',
    name: b('San Pedro de Macorís', 'San Pedro de Macorís'),
    h1: b('Abogados para San Pedro de Macorís, en línea', 'Lawyers for San Pedro de Macorís, online'),
    description: b(
      'Servicios legales en línea para San Pedro de Macorís: derechos del trabajador, accidentes de trabajo, contratos de deportistas, familia y pequeños negocios.',
      'Online legal services for San Pedro de Macorís: employee rights, workplace accidents, athlete contracts, family matters and small businesses.',
    ),
    intro: [
      b(
        'Desde San Pedro de Macorís puede contratar a la firma sin trasladarse: el caso se abre, se documenta y se sigue en línea. No tenemos oficina en San Pedro; la firma tiene su base en Santo Domingo.',
        'From San Pedro de Macorís you can hire the firm without travelling: the case is opened, documented and followed online. We have no office in San Pedro; the firm is based in Santo Domingo.',
      ),
      b(
        'San Pedro es una ciudad de trabajadores de industria, puerto y comercio, y también una ciudad de béisbol. Por eso aquí pesan los asuntos laborales —un despido, unas prestaciones mal calculadas, un accidente en el trabajo— junto a los contratos de jóvenes deportistas y sus familias, que conviene leer con calma antes de firmar.',
        'San Pedro is a city of industrial, port and retail workers, and also a baseball city. That is why employment matters weigh heavily here — a dismissal, miscalculated severance, an accident at work — alongside contracts for young athletes and their families, which are worth reading calmly before signing.',
      ),
    ],
    needs: [
      b('Revisar un despido o un desahucio y lo que le corresponde', 'Having a dismissal reviewed, and what you are owed'),
      b('Accidentes de trabajo y cobertura de la seguridad social', 'Workplace accidents and social security coverage'),
      b('Contratos de representación y firma de deportistas', 'Representation and signing contracts for athletes'),
      b('Pensión alimenticia, guarda y reconocimiento de hijos', 'Child support, custody and recognition of children'),
      b('Formalizar un pequeño negocio', 'Formalizing a small business'),
    ],
    services: ['despido-revision', 'prestaciones-reclamo', 'accidente-trabajo', 'deportistas-artistas', 'hijos', 'paternidad', 'persona-fisica', 'actas-civil'],
    areas: ['trabajo', 'familia', 'contratos'],
  },
  {
    slug: 'san-francisco-de-macoris',
    kind: 'rd',
    name: b('San Francisco de Macorís', 'San Francisco de Macorís'),
    h1: b('Abogados para San Francisco de Macorís, en línea', 'Lawyers for San Francisco de Macorís, online'),
    description: b(
      'Servicios legales en línea para San Francisco de Macorís y el nordeste: terrenos sin deslindar, herencias con familia en el exterior, poderes y traspasos entre familiares.',
      'Online legal services for San Francisco de Macorís and the northeast: unsurveyed land, estates with family abroad, powers of attorney and transfers between relatives.',
    ),
    intro: [
      b(
        'Atendemos a familias y propietarios de San Francisco de Macorís por internet, sin oficina en la ciudad: la firma tiene su base en Santo Domingo. Esto resulta práctico cuando la familia está repartida, porque cada pariente entra al mismo caso desde donde vive.',
        'We serve families and landowners in San Francisco de Macorís over the internet, with no office in the city: the firm is based in Santo Domingo. This is practical when a family is spread out, because each relative joins the same case from wherever they live.',
      ),
      b(
        'En el nordeste es frecuente que la tierra y la casa familiar sigan a nombre de los abuelos, o que una parte de la familia viva fuera del país y la otra cuide las propiedades. De ahí salen los asuntos típicos: terrenos que hay que deslindar, sucesiones que nunca se abrieron, poderes para que un hermano firme por los demás y donaciones de padres a hijos.',
        'In the northeast it is common for the land and the family home to remain in the grandparents’ names, or for part of the family to live abroad while the rest look after the properties. The typical matters follow from that: land that needs surveying, estates that were never opened, powers of attorney so one sibling can sign for the others, and gifts from parents to children.',
      ),
    ],
    needs: [
      b('Deslindar un terreno y sanear su situación registral', 'Surveying land and regularizing its registration'),
      b('Abrir una sucesión pendiente desde hace años', 'Opening an estate that has been pending for years'),
      b('Poderes de familiares que viven fuera', 'Powers of attorney from relatives who live abroad'),
      b('Traspasar o donar un inmueble entre familiares', 'Transferring or gifting real estate between relatives'),
      b('Dividir una propiedad entre copropietarios', 'Dividing a property between co-owners'),
    ],
    services: ['deslinde', 'sucesion', 'poder', 'donacion-inmueble', 'particion-inmueble', 'titulacion-estado', 'impuesto-sucesoral', 'duplicado-titulo'],
    areas: ['inmobiliario', 'patrimonio', 'exterior'],
  },
  {
    slug: 'la-vega',
    kind: 'rd',
    name: b('La Vega, Jarabacoa y Constanza', 'La Vega, Jarabacoa & Constanza'),
    h1: b('Abogados para La Vega, Jarabacoa y Constanza, en línea', 'Lawyers for La Vega, Jarabacoa & Constanza, online'),
    description: b(
      'Servicios legales en línea para La Vega, Jarabacoa y Constanza: compra de terrenos y casas de montaña, construcción, negocios agrícolas y comerciales, y herencias.',
      'Online legal services for La Vega, Jarabacoa and Constanza: buying land and mountain homes, construction, farming and trading businesses, and estates.',
    ),
    intro: [
      b(
        'La firma atiende en línea a clientes de La Vega y de sus zonas de montaña. No hay oficina en La Vega: la base está en Santo Domingo, y las consultas, los documentos y las firmas se manejan desde su portal.',
        'The firm serves clients in La Vega and its mountain areas online. There is no office in La Vega: the base is in Santo Domingo, and consultations, documents and signatures are handled from your portal.',
      ),
      b(
        'La provincia reúne comercio y agricultura en el valle y, en Jarabacoa y Constanza, terrenos y casas de montaña que atraen a compradores de otras ciudades y del exterior. Las consultas van de lo uno a lo otro: comprar un solar y comprobar que tiene título y deslinde, contratar a quien va a construir, organizar un negocio agrícola o comercial y resolver la herencia de una finca.',
        'The province brings together trade and farming in the valley and, in Jarabacoa and Constanza, land and mountain homes that attract buyers from other cities and from abroad. The questions range from one to the other: buying a plot and confirming it has a title and a survey, hiring a builder, organizing a farming or trading business, and settling the inheritance of a farm.',
      ),
    ],
    needs: [
      b('Comprar un solar o una casa de montaña con título y deslinde comprobados', 'Buying a plot or a mountain home with title and survey confirmed'),
      b('Contrato con el constructor o el maestro de obra', 'A contract with the builder or contractor'),
      b('Subdividir o refundir terrenos', 'Subdividing or merging plots'),
      b('Dar forma legal a un negocio agrícola o comercial', 'Giving legal form to a farming or trading business'),
      b('Herencia de una finca o de la casa familiar', 'Inheriting a farm or the family home'),
    ],
    services: ['titulo', 'promesa-venta', 'deslinde', 'construccion', 'subdivision', 'srl', 'sucesion', 'ambiental'],
    areas: ['inmobiliario', 'formar', 'patrimonio'],
  },
  {
    slug: 'higuey',
    kind: 'rd',
    name: b('Higüey', 'Higüey'),
    h1: b('Abogados para Higüey, en línea', 'Lawyers for Higüey, online'),
    description: b(
      'Servicios legales en línea para Higüey: derechos de empleados del turismo, alquileres y desalojos, terrenos sin título y reclamaciones por accidentes de tránsito.',
      'Online legal services for Higüey: rights of tourism employees, leases and evictions, untitled land and traffic accident claims.',
    ),
    intro: [
      b(
        'Si vive o tiene bienes en Higüey, puede trabajar con la firma en línea, a la hora que su turno le permita. No tenemos oficina en Higüey: la firma tiene su base en Santo Domingo y atiende por videollamada, mensajes y documentos en su portal.',
        'If you live or own property in Higüey, you can work with the firm online, at whatever hour your shift allows. We have no office in Higüey: the firm is based in Santo Domingo and works by video call, messages and documents in your portal.',
      ),
      b(
        'Higüey es la ciudad donde vive buena parte de quienes trabajan en los hoteles y servicios de la costa este. Aquí las consultas son las de una ciudad que crece rápido: contratos de trabajo y prestaciones, alquileres de viviendas y locales, terrenos comprados de palabra o sin título, y reclamaciones después de un accidente en la carretera.',
        'Higüey is the city where many of the people who work in the hotels and services of the east coast live. The questions here are those of a fast-growing city: employment contracts and severance, home and shop leases, land bought on a handshake or without a title, and claims after a road accident.',
      ),
    ],
    needs: [
      b('Revisar un contrato de trabajo o una oferta antes de aceptarla', 'Reviewing an employment contract or offer before accepting it'),
      b('Prestaciones laborales al terminar el empleo', 'Severance when employment ends'),
      b('Alquileres: contrato, depósito y desalojo', 'Leases: contract, deposit and eviction'),
      b('Poner en regla un terreno sin título', 'Regularizing land that has no title'),
      b('Reclamar tras un accidente de tránsito', 'Claiming after a traffic accident'),
    ],
    services: ['contrato-empleado', 'prestaciones-reclamo', 'alquiler', 'inquilino', 'desalojo', 'titulacion-estado', 'accidente-transito', 'persona-fisica'],
    areas: ['trabajo', 'inmobiliario', 'reclamos'],
  },
  {
    slug: 'las-terrenas-samana',
    kind: 'rd',
    name: b('Las Terrenas y Samaná', 'Las Terrenas & Samaná'),
    h1: b('Abogados para Las Terrenas y Samaná, en línea', 'Lawyers for Las Terrenas & Samaná, online'),
    description: b(
      'Abogado dominicano en línea para comprar en Las Terrenas o Samaná: título y deslinde, promesa de venta, alquiler vacacional, residencia y empresa para un negocio turístico.',
      'Dominican lawyer online for buying in Las Terrenas or Samaná: title and survey, promise of sale, vacation rental, residency and a company for a tourism business.',
    ),
    intro: [
      b(
        'Acompañamos en línea a quienes compran, viven o emprenden en Las Terrenas y en el resto de la península de Samaná. La firma no tiene oficina en Samaná: tiene su base en Santo Domingo, y la revisión de títulos y contratos se hace a distancia y se le explica por videollamada.',
        'We work online with people who buy, live or start a business in Las Terrenas and the rest of the Samaná peninsula. The firm has no office in Samaná: it is based in Santo Domingo, and title and contract reviews are done remotely and explained to you by video call.',
      ),
      b(
        'En Samaná se compra mucho terreno y mucha casa fuera de grandes proyectos, de particular a particular. Eso hace más importante comprobar, antes de pagar, que el terreno está deslindado y que quien vende es quien figura en el título. A partir de ahí vienen las demás decisiones: a nombre de quién comprar, cómo alquilar la casa cuando no la usa y cómo obtener la residencia si piensa quedarse.',
        'In Samaná a great deal of land and many houses are bought outside large developments, from one private party to another. That makes it more important to confirm, before paying, that the land has been surveyed and that the seller is the person named on the title. The other decisions follow from there: in whose name to buy, how to rent the house when you are not using it, and how to obtain residency if you plan to stay.',
      ),
    ],
    needs: [
      b('Comprobar título y deslinde antes de comprar a un particular', 'Confirming title and survey before buying from a private seller'),
      b('Decidir si compra a su nombre o mediante una sociedad', 'Deciding whether to buy in your own name or through a company'),
      b('Alquilar por temporadas en regla', 'Renting short-term lawfully'),
      b('Residencia para quien decide quedarse', 'Residency for those who decide to stay'),
      b('Permisos para construir o abrir un alojamiento', 'Permits to build or open accommodation'),
    ],
    services: ['titulo', 'deslinde', 'promesa-venta', 'compraventa', 'alquiler-vacacional', 'residencia-inversion', 'planificacion-fiscal', 'ambiental'],
    areas: ['inmobiliario', 'inversion', 'migracion'],
  },

  // ───────────────────────────────── Exterior ─────────────────────────────────
  {
    slug: 'nueva-york',
    kind: 'exterior',
    name: b('Nueva York', 'New York'),
    h1: b('Abogado dominicano en línea para quienes viven en Nueva York', 'Dominican lawyer online for people living in New York'),
    description: b(
      'Abogado dominicano en línea para dominicanos en Nueva York: poderes, herencias, propiedades, divorcios y nacionalidad de los hijos. Solo derecho dominicano; sin oficina en Nueva York.',
      'Dominican lawyer online for Dominicans in New York: powers of attorney, estates, property, divorce and citizenship for children. Dominican law only; no New York office.',
    ),
    foreignLaw: b('el derecho del estado de Nueva York ni el derecho federal de Estados Unidos', 'New York state law or U.S. federal law'),
    country: b('Estados Unidos', 'the United States'),
    tz: TZ.usEast,
    intro: [
      b(
        'Si vive en Nueva York y tiene un asunto pendiente en la República Dominicana, puede resolverlo con un abogado dominicano sin comprar un pasaje. Trabajamos en línea desde Santo Domingo: no tenemos oficina ni personal en Nueva York, y nos ocupamos únicamente de asuntos de derecho dominicano.',
        'If you live in New York and have a pending matter in the Dominican Republic, you can resolve it with a Dominican lawyer without buying a plane ticket. We work online from Santo Domingo: we have no office or staff in New York, and we handle Dominican-law matters only.',
      ),
      b(
        'Lo que más pesa cuando se vive lejos es lo que quedó allá: la casa de los padres que nadie ha puesto a nombre de los herederos, el solar que se compró hace años, un matrimonio que terminó en la práctica pero no en los papeles, los hijos nacidos en Estados Unidos que todavía no tienen su acta dominicana. Casi todo empieza por lo mismo: un poder bien hecho para que alguien pueda firmar por usted en el país.',
        'What weighs most when you live far away is what stayed behind: the parents’ house that nobody has put in the heirs’ names, the plot bought years ago, a marriage that ended in practice but not on paper, the children born in the United States who still have no Dominican birth record. Almost everything starts the same way: a properly drafted power of attorney so someone can sign for you in the country.',
      ),
    ],
    needs: [
      b('Poder para que un familiar o la firma actúe por usted en el país', 'A power of attorney so a relative or the firm can act for you in the country'),
      b('Sucesión de los bienes de sus padres en la República Dominicana', 'The estate of your parents’ assets in the Dominican Republic'),
      b('Comprobar el título antes de comprar o construir', 'Checking the title before buying or building'),
      b('Divorcio dominicano cuando uno o ambos viven fuera', 'A Dominican divorce when one or both spouses live abroad'),
      b('Acta dominicana, cédula y pasaporte para hijos nacidos en el exterior', 'Dominican birth record, ID and passport for children born abroad'),
    ],
    services: ['poder', 'sucesion', 'titulo', 'compraventa', 'divorcio', 'nacionalidad-descendencia', 'apostilla', 'admin-propiedad'],
    areas: ['exterior', 'patrimonio', 'inmobiliario', 'familia'],
  },
  {
    slug: 'nueva-jersey',
    kind: 'exterior',
    name: b('Nueva Jersey', 'New Jersey'),
    h1: b('Abogado dominicano en línea para quienes viven en Nueva Jersey', 'Dominican lawyer online for people living in New Jersey'),
    description: b(
      'Abogado dominicano en línea para residentes de Nueva Jersey que compran, construyen o administran una propiedad en la República Dominicana o preparan su regreso. Solo derecho dominicano.',
      'Dominican lawyer online for New Jersey residents who buy, build or manage property in the Dominican Republic or are planning their return. Dominican law only.',
    ),
    foreignLaw: b('el derecho del estado de Nueva Jersey ni el derecho federal de Estados Unidos', 'New Jersey state law or U.S. federal law'),
    country: b('Estados Unidos', 'the United States'),
    tz: TZ.usEast,
    intro: [
      b(
        'Atendemos desde Santo Domingo, por internet, a personas que viven en Nueva Jersey y tienen proyectos en la República Dominicana. No tenemos oficina, teléfono local ni representantes en Nueva Jersey, y solo trabajamos asuntos regidos por la ley dominicana.',
        'From Santo Domingo, over the internet, we serve people who live in New Jersey and have plans in the Dominican Republic. We have no office, local phone number or representatives in New Jersey, and we only work on matters governed by Dominican law.',
      ),
      b(
        'Muchos de quienes nos escriben desde fuera están construyendo algo para volver: compran un solar, mandan dinero para levantar la casa, alquilan un apartamento mientras tanto. A distancia, el riesgo está en los papeles: un terreno sin título claro, una obra sin contrato, un pariente que administra sin nada firmado. Nuestro trabajo es que cada paso quede por escrito y a su nombre.',
        'Many of the people who write to us from abroad are building something to come back to: they buy a plot, send money to put up the house, rent out an apartment in the meantime. At a distance, the risk lies in the paperwork: land without a clear title, building work without a contract, a relative managing things with nothing signed. Our job is to make sure every step is in writing and in your name.',
      ),
    ],
    needs: [
      b('Comprar un solar o una casa con el título verificado', 'Buying a plot or a house with the title checked'),
      b('Contrato con quien le construye o remodela', 'A contract with whoever builds or remodels for you'),
      b('Acuerdo con quien administra o alquila su propiedad', 'An agreement with whoever manages or rents out your property'),
      b('Cobrar alquileres atrasados o recuperar el inmueble', 'Collecting overdue rent or recovering the property'),
      b('Regresar al país con su mudanza y su vehículo', 'Returning to the country with your household goods and vehicle'),
    ],
    services: ['titulo', 'promesa-venta', 'construccion', 'admin-propiedad', 'alquiler', 'desalojo', 'retorno', 'poder'],
    areas: ['inmobiliario', 'exterior', 'contratos'],
  },
  {
    slug: 'boston-massachusetts',
    kind: 'exterior',
    name: b('Boston y Massachusetts', 'Boston & Massachusetts'),
    h1: b('Abogado dominicano en línea para quienes viven en Boston y Massachusetts', 'Dominican lawyer online for people living in Boston & Massachusetts'),
    description: b(
      'Abogado dominicano en línea para Boston y Massachusetts: actas dominicanas, apostillas, nacionalidad para hijos nacidos en EE. UU., antecedentes y títulos académicos. Solo derecho dominicano.',
      'Dominican lawyer online for Boston and Massachusetts: Dominican records, apostilles, citizenship for U.S.-born children, police certificates and academic records. Dominican law only.',
    ),
    foreignLaw: b('el derecho de Massachusetts ni el derecho federal de Estados Unidos', 'Massachusetts law or U.S. federal law'),
    country: b('Estados Unidos', 'the United States'),
    tz: TZ.usEast,
    intro: [
      b(
        'Desde Boston, Lawrence o cualquier otra ciudad de Massachusetts puede encargarnos trámites en la República Dominicana sin viajar. La firma trabaja en línea desde Santo Domingo; no tiene oficina en Massachusetts y no asesora sobre las leyes de ese estado ni sobre inmigración a Estados Unidos.',
        'From Boston, Lawrence or any other city in Massachusetts you can have us handle paperwork in the Dominican Republic without travelling. The firm works online from Santo Domingo; it has no office in Massachusetts and does not advise on that state’s laws or on immigration to the United States.',
      ),
      b(
        'Buena parte de lo que nos piden desde aquí son documentos: el acta de nacimiento dominicana con un error que hay que corregir, la apostilla de un acta o de un título para presentarlo en Estados Unidos, el certificado de no antecedentes penales, o el registro en la República Dominicana de un hijo nacido fuera. Son trámites que antes exigían un viaje o un favor de un familiar, y que hoy pueden encargarse con un poder.',
        'Much of what we are asked for from here is documents: a Dominican birth record with an error that needs correcting, an apostille on a record or a degree to present it in the United States, a certificate of no criminal record, or registering in the Dominican Republic a child born abroad. These used to require a trip or a favour from a relative, and can now be handled with a power of attorney.',
      ),
    ],
    needs: [
      b('Obtener o rectificar actas del estado civil dominicano', 'Obtaining or correcting Dominican civil registry records'),
      b('Apostillar documentos dominicanos para usarlos en Estados Unidos', 'Apostilling Dominican documents for use in the United States'),
      b('Registrar como dominicano a un hijo nacido en el exterior', 'Registering a child born abroad as Dominican'),
      b('Certificado dominicano de no antecedentes penales', 'A Dominican certificate of no criminal record'),
      b('Legalizar títulos y récords de estudios hechos en el país', 'Legalizing degrees and transcripts for studies completed in the country'),
    ],
    services: ['actas-civil', 'apostilla', 'nacionalidad-descendencia', 'antecedentes', 'titulos-academicos', 'traduccion', 'gestion-oficina', 'poder'],
    areas: ['exterior', 'familia', 'migracion'],
  },
  {
    slug: 'miami-florida',
    kind: 'exterior',
    name: b('Miami y Florida', 'Miami & Florida'),
    h1: b('Abogado dominicano en línea para personas y empresas en Miami y Florida', 'Dominican lawyer online for people and companies in Miami & Florida'),
    description: b(
      'Abogado dominicano en línea para inversionistas y empresas de Miami y Florida: sociedad o sucursal en la República Dominicana, inversión extranjera, cuenta bancaria y contratos. Solo derecho dominicano.',
      'Dominican lawyer online for investors and companies in Miami and Florida: Dominican company or branch, foreign investment, bank account and contracts. Dominican law only.',
    ),
    foreignLaw: b('el derecho de Florida ni el derecho federal de Estados Unidos', 'Florida law or U.S. federal law'),
    country: b('Estados Unidos', 'the United States'),
    tz: TZ.usEast,
    intro: [
      b(
        'Para quien hace negocios entre Florida y la República Dominicana, somos el lado dominicano del asunto. La firma trabaja en línea desde Santo Domingo, en español y en inglés; no tiene oficina en Miami, y para la parte estadounidense de su operación necesitará un abogado de Florida.',
        'For anyone doing business between Florida and the Dominican Republic, we are the Dominican side of the matter. The firm works online from Santo Domingo, in Spanish and English; it has no office in Miami, and for the U.S. side of your transaction you will need a Florida lawyer.',
      ),
      b(
        'Desde Miami suelen llegarnos empresas y emprendedores más que trámites personales: una compañía que quiere vender o contratar en la República Dominicana y duda entre abrir una sociedad o una sucursal, un inversionista que quiere revisar el negocio antes de entrar, alguien que necesita una cuenta bancaria local o un contrato de distribución que funcione bajo la ley dominicana.',
        'From Miami we tend to hear from companies and entrepreneurs more than about personal paperwork: a company that wants to sell or hire in the Dominican Republic and is unsure whether to open a company or a branch, an investor who wants the business checked before going in, someone who needs a local bank account or a distribution agreement that works under Dominican law.',
      ),
    ],
    needs: [
      b('Elegir entre sociedad dominicana y sucursal de su empresa', 'Choosing between a Dominican company and a branch of your company'),
      b('Revisión legal de una empresa o un proyecto antes de invertir', 'Legal review of a company or project before investing'),
      b('Registrar la inversión extranjera', 'Registering the foreign investment'),
      b('Abrir cuenta bancaria en el país siendo no residente', 'Opening a bank account in the country as a non-resident'),
      b('Contratos de distribución, agencia o franquicia bajo ley dominicana', 'Distribution, agency or franchise agreements under Dominican law'),
    ],
    services: ['sucursal', 'srl', 'due-diligence', 'inversion-registro', 'cuenta-bancaria', 'franquicia', 'planificacion-fiscal', 'compra-empresa'],
    areas: ['inversion', 'formar', 'contratos'],
  },
  {
    slug: 'pensilvania',
    kind: 'exterior',
    name: b('Pensilvania', 'Pennsylvania'),
    h1: b('Abogado dominicano en línea para quienes viven en Pensilvania', 'Dominican lawyer online for people living in Pennsylvania'),
    description: b(
      'Abogado dominicano en línea para familias en Pensilvania: pensión y guarda de hijos en la República Dominicana, permiso de viaje de menores, divorcio y reconocimiento de paternidad. Solo derecho dominicano.',
      'Dominican lawyer online for families in Pennsylvania: child support and custody in the Dominican Republic, travel permits for minors, divorce and recognition of paternity. Dominican law only.',
    ),
    foreignLaw: b('el derecho de Pensilvania ni el derecho federal de Estados Unidos', 'Pennsylvania law or U.S. federal law'),
    country: b('Estados Unidos', 'the United States'),
    tz: TZ.usEast,
    intro: [
      b(
        'Vivir en Pensilvania con parte de la familia en la República Dominicana trae asuntos legales que solo pueden resolverse allá. Los atendemos en línea desde Santo Domingo. No tenemos oficina en Pensilvania ni intervenimos ante sus tribunales: lo nuestro es la parte dominicana.',
        'Living in Pennsylvania with part of your family in the Dominican Republic brings legal matters that can only be resolved there. We handle them online from Santo Domingo. We have no office in Pennsylvania and do not appear before its courts: our part is the Dominican side.',
      ),
      b(
        'Cuando los hijos, la pareja o los padres están en otro país, los asuntos de familia se complican: un menor que necesita permiso para viajar con uno solo de sus padres, una pensión alimenticia que hay que fijar o reclamar en la República Dominicana, un hijo que falta por reconocer, un divorcio que debe constar en el registro civil dominicano. Le explicamos qué se puede hacer desde donde usted está y qué requiere un poder.',
        'When children, a partner or parents are in another country, family matters become complicated: a minor who needs permission to travel with only one parent, child support that has to be set or claimed in the Dominican Republic, a child still to be legally recognized, a divorce that needs to appear in the Dominican civil registry. We explain what can be done from where you are and what requires a power of attorney.',
      ),
    ],
    needs: [
      b('Permiso de viaje para un menor que sale del país', 'A travel permit for a minor leaving the country'),
      b('Guarda, visitas y pensión alimenticia de hijos que viven en la República Dominicana', 'Custody, visitation and child support for children living in the Dominican Republic'),
      b('Reconocimiento de un hijo', 'Legal recognition of a child'),
      b('Divorcio dominicano por mutuo consentimiento o contencioso', 'A Dominican divorce, by mutual consent or contested'),
      b('Que un divorcio dictado fuera tenga efecto en el país', 'Giving effect in the country to a divorce granted abroad'),
    ],
    services: ['viaje-menor', 'hijos', 'paternidad', 'divorcio', 'divorcio-contencioso', 'exequatur', 'poder', 'actas-civil'],
    areas: ['familia', 'exterior'],
  },
  {
    slug: 'puerto-rico',
    kind: 'exterior',
    name: b('Puerto Rico', 'Puerto Rico'),
    h1: b('Abogado dominicano en línea para quienes viven en Puerto Rico', 'Dominican lawyer online for people living in Puerto Rico'),
    description: b(
      'Abogado dominicano en línea para dominicanos en Puerto Rico: matrimonio y su registro, documentos puertorriqueños para usar en la República Dominicana, vehículos, regreso al país y pensiones.',
      'Dominican lawyer online for Dominicans in Puerto Rico: marriage and its registration, Puerto Rican documents for use in the Dominican Republic, vehicles, returning home and pensions.',
    ),
    foreignLaw: b('el derecho de Puerto Rico ni el derecho federal de Estados Unidos', 'Puerto Rico law or U.S. federal law'),
    country: b('Puerto Rico', 'Puerto Rico'),
    tz: TZ.pr,
    intro: [
      b(
        'Puerto Rico está a un vuelo corto, pero un trámite en la República Dominicana rara vez se resuelve en un solo viaje. Con la firma lo lleva en línea, desde Santo Domingo, sin ir y venir. No tenemos oficina en Puerto Rico y atendemos solo asuntos de derecho dominicano.',
        'Puerto Rico is a short flight away, but paperwork in the Dominican Republic is rarely settled in a single trip. With the firm you handle it online, from Santo Domingo, without going back and forth. We have no office in Puerto Rico and handle Dominican-law matters only.',
      ),
      b(
        'La cercanía hace que la vida de muchas familias transcurra entre las dos islas, y los papeles tienen que valer en ambas. Nos consultan para registrar en la República Dominicana un matrimonio celebrado en Puerto Rico, para que un acta o un poder firmado allá se acepte aquí, para ordenar los papeles de un vehículo que quedó en el país, y para preparar el regreso definitivo después de años de trabajo.',
        'Being so close means many families live their lives between the two islands, and their papers have to be valid on both. People consult us to register in the Dominican Republic a marriage celebrated in Puerto Rico, to have a record or a power of attorney signed there accepted here, to sort out the papers for a vehicle left in the country, and to prepare a permanent return after years of work.',
      ),
    ],
    needs: [
      b('Registrar en el país un matrimonio celebrado en Puerto Rico', 'Registering in the country a marriage celebrated in Puerto Rico'),
      b('Preparar documentos emitidos en Puerto Rico para usarlos en la República Dominicana', 'Preparing documents issued in Puerto Rico for use in the Dominican Republic'),
      b('Traspasos y papeles pendientes de un vehículo', 'Pending vehicle transfers and paperwork'),
      b('Regresar con su mudanza y su vehículo', 'Returning with your household goods and vehicle'),
      b('Fe de vida y trámites de pensión', 'Proof-of-life certificates and pension paperwork'),
    ],
    services: ['matrimonio-extranjero', 'documento-extranjero', 'vehiculo-tramites', 'retorno', 'fe-de-vida', 'poder', 'solteria', 'pension-afp'],
    areas: ['exterior', 'familia', 'migracion'],
  },
  {
    slug: 'madrid',
    kind: 'exterior',
    name: b('Madrid', 'Madrid'),
    h1: b('Abogado dominicano en línea para quienes viven en Madrid', 'Dominican lawyer online for people living in Madrid'),
    description: b(
      'Abogado dominicano en línea para dominicanos en Madrid: antecedentes penales y actas apostilladas, certificado de soltería, registro de matrimonio y reconocimiento de divorcios españoles. Solo derecho dominicano.',
      'Dominican lawyer online for Dominicans in Madrid: apostilled police certificates and records, certificate of single status, marriage registration and recognition of Spanish divorces. Dominican law only.',
    ),
    foreignLaw: b('el derecho español, incluida la normativa de extranjería y nacionalidad española', 'Spanish law, including Spanish immigration and nationality rules'),
    country: b('España', 'Spain'),
    tz: TZ.europe,
    intro: [
      b(
        'Si vive en Madrid y necesita un documento o un trámite de la República Dominicana, lo gestionamos en línea desde Santo Domingo. No tenemos despacho en Madrid ni ejercemos en España: preparamos la parte dominicana, y lo que deba presentarse ante las autoridades españolas lo presenta usted o su abogado español.',
        'If you live in Madrid and need a document or a procedure from the Dominican Republic, we handle it online from Santo Domingo. We have no office in Madrid and do not practise in Spain: we prepare the Dominican side, and whatever has to be filed with the Spanish authorities is filed by you or your Spanish lawyer.',
      ),
      b(
        'Los trámites en España suelen pedir documentos dominicanos recientes y apostillados: el certificado de no antecedentes penales, el acta de nacimiento, el acta de matrimonio o de divorcio, el certificado de soltería para casarse. Conseguirlos desde Madrid, con varias horas de diferencia y sin nadie de confianza que haga la fila, es justo lo que podemos hacer por usted con un poder.',
        'Procedures in Spain often call for recent, apostilled Dominican documents: a certificate of no criminal record, a birth record, a marriage or divorce record, a certificate of single status in order to marry. Getting them from Madrid, several hours ahead and with nobody you trust to stand in the queue, is exactly what we can do for you with a power of attorney.',
      ),
    ],
    needs: [
      b('Certificado dominicano de no antecedentes penales, apostillado', 'An apostilled Dominican certificate of no criminal record'),
      b('Actas dominicanas apostilladas para presentar en España', 'Apostilled Dominican records to present in Spain'),
      b('Certificado de soltería y documentos para casarse en España', 'A certificate of single status and documents to marry in Spain'),
      b('Registrar en la República Dominicana un matrimonio celebrado en España', 'Registering in the Dominican Republic a marriage celebrated in Spain'),
      b('Que un divorcio español tenga efecto en la República Dominicana', 'Giving a Spanish divorce effect in the Dominican Republic'),
    ],
    services: ['antecedentes', 'apostilla', 'solteria', 'actas-civil', 'matrimonio-extranjero', 'exequatur', 'poder', 'gestion-oficina'],
    areas: ['exterior', 'familia'],
  },
  {
    slug: 'barcelona',
    kind: 'exterior',
    name: b('Barcelona', 'Barcelona'),
    h1: b('Abogado dominicano en línea para quienes viven en Barcelona', 'Dominican lawyer online for people living in Barcelona'),
    description: b(
      'Abogado dominicano en línea para dominicanos en Barcelona: legalización de títulos académicos, poderes desde España, herencias y venta de inmuebles en la República Dominicana. Solo derecho dominicano.',
      'Dominican lawyer online for Dominicans in Barcelona: legalizing academic degrees, powers of attorney from Spain, estates and selling real estate in the Dominican Republic. Dominican law only.',
    ),
    foreignLaw: b('el derecho español ni el derecho civil catalán', 'Spanish law or Catalan civil law'),
    country: b('España', 'Spain'),
    tz: TZ.europe,
    intro: [
      b(
        'Trabajamos con dominicanos que viven en Barcelona y su área, siempre en línea y desde Santo Domingo. No tenemos oficina en Barcelona ni abogados habilitados en España: nos ocupamos de lo que se rige por la ley dominicana y se tramita en la República Dominicana.',
        'We work with Dominicans who live in and around Barcelona, always online and from Santo Domingo. We have no office in Barcelona and no lawyers admitted in Spain: we deal with what is governed by Dominican law and processed in the Dominican Republic.',
      ),
      b(
        'Dos situaciones se repiten entre quienes nos escriben desde España. Una es profesional: quien estudió en la República Dominicana y necesita su título y su récord de notas legalizados y apostillados para presentarlos fuera. La otra es patrimonial: quien heredó o es dueño de un inmueble en el país y quiere venderlo, repartirlo o dejarlo ordenado sin viajar, lo que exige un poder otorgado desde España con las formalidades correctas.',
        'Two situations come up again and again among those who write to us from Spain. One is professional: people who studied in the Dominican Republic and need their degree and transcript legalized and apostilled to present them abroad. The other concerns property: people who inherited or own real estate in the country and want to sell it, divide it or leave it in order without travelling, which requires a power of attorney granted from Spain with the right formalities.',
      ),
    ],
    needs: [
      b('Legalizar y apostillar un título y un récord de notas dominicanos', 'Legalizing and apostilling a Dominican degree and transcript'),
      b('Otorgar desde España un poder que sirva en la República Dominicana', 'Granting from Spain a power of attorney that is valid in the Dominican Republic'),
      b('Vender un inmueble en el país sin viajar', 'Selling real estate in the country without travelling'),
      b('Aceptar o renunciar a una herencia dominicana', 'Accepting or renouncing a Dominican inheritance'),
      b('Repartir un inmueble entre hermanos', 'Dividing a property between siblings'),
    ],
    services: ['titulos-academicos', 'apostilla', 'poder', 'compraventa', 'sucesion', 'renuncia-herencia', 'particion-inmueble', 'impuesto-sucesoral'],
    areas: ['exterior', 'patrimonio', 'inmobiliario'],
  },
  {
    slug: 'italia',
    kind: 'exterior',
    name: b('Italia', 'Italy'),
    h1: b('Abogado dominicano en línea para quienes viven en Italia', 'Dominican lawyer online for people living in Italy'),
    description: b(
      'Abogado dominicano en línea para dominicanos e italianos en Italia: matrimonios mixtos, documentos italianos para usar en la República Dominicana, traducción legal y compra de propiedad. Solo derecho dominicano.',
      'Dominican lawyer online for Dominicans and Italians in Italy: mixed marriages, Italian documents for use in the Dominican Republic, legal translation and property purchase. Dominican law only.',
    ),
    foreignLaw: b('el derecho italiano', 'Italian law'),
    country: b('Italia', 'Italy'),
    tz: TZ.europe,
    intro: [
      b(
        'Atendemos en línea, desde Santo Domingo, a dominicanos que viven en Italia y a italianos con vínculos en la República Dominicana. La atención es en español o en inglés. No tenemos oficina en Italia ni asesoramos sobre derecho italiano.',
        'From Santo Domingo, online, we serve Dominicans who live in Italy and Italians with ties to the Dominican Republic. Service is in Spanish or English. We have no office in Italy and do not advise on Italian law.',
      ),
      b(
        'Aquí lo más frecuente son las familias de dos nacionalidades. Un matrimonio celebrado en Italia que hay que registrar en la República Dominicana; documentos italianos que deben apostillarse y traducirse al español para que valgan aquí; un cónyuge extranjero que quiere residir en el país o, con el tiempo, optar a la nacionalidad; y parejas que compran una casa en la República Dominicana y quieren saber a nombre de quién queda.',
        'What we see most here is families of two nationalities. A marriage celebrated in Italy that needs registering in the Dominican Republic; Italian documents that must be apostilled and translated into Spanish to be valid here; a foreign spouse who wants to live in the country or, in time, apply for citizenship; and couples buying a house in the Dominican Republic who want to know in whose name it will be held.',
      ),
    ],
    needs: [
      b('Registrar en la República Dominicana un matrimonio celebrado en Italia', 'Registering in the Dominican Republic a marriage celebrated in Italy'),
      b('Apostilla y traducción de documentos italianos para usarlos en el país', 'Apostille and translation of Italian documents for use in the country'),
      b('Residencia en el país para el cónyuge extranjero', 'Residency in the country for a foreign spouse'),
      b('Nacionalidad dominicana por matrimonio o naturalización', 'Dominican citizenship by marriage or naturalization'),
      b('Comprar una vivienda y definir el régimen de bienes de la pareja', 'Buying a home and settling the couple’s property regime'),
    ],
    services: ['matrimonio-extranjero', 'documento-extranjero', 'traduccion', 'reunificacion', 'nacionalidad', 'regimen-matrimonial', 'titulo', 'compraventa'],
    areas: ['exterior', 'migracion', 'familia'],
  },
  {
    slug: 'suiza',
    kind: 'exterior',
    name: b('Suiza', 'Switzerland'),
    h1: b('Abogado dominicano en línea para quienes viven en Suiza', 'Dominican lawyer online for people living in Switzerland'),
    description: b(
      'Abogado dominicano en línea para quienes viven en Suiza y planean su retiro o su patrimonio en la República Dominicana: residencia para pensionados, testamento, cuenta bancaria y fe de vida. Solo derecho dominicano.',
      'Dominican lawyer online for people in Switzerland planning retirement or assets in the Dominican Republic: pensioner residency, will, bank account and proof of life. Dominican law only.',
    ),
    foreignLaw: b('el derecho suizo', 'Swiss law'),
    country: b('Suiza', 'Switzerland'),
    tz: TZ.europe,
    intro: [
      b(
        'Si vive en Suiza y está pensando en pasar su retiro en la República Dominicana, o ya tiene bienes allí, podemos ocuparnos de la parte dominicana en línea, desde Santo Domingo, en español o en inglés. No tenemos oficina en Suiza y no asesoramos sobre derecho suizo ni sobre sus impuestos o pensiones.',
        'If you live in Switzerland and are thinking of retiring to the Dominican Republic, or already own assets there, we can take care of the Dominican side online, from Santo Domingo, in Spanish or English. We have no office in Switzerland and do not advise on Swiss law or on Swiss taxes or pensions.',
      ),
      b(
        'Quien prepara un retiro quiere certezas antes de mudarse: qué tipo de residencia puede solicitar con su pensión o sus rentas, qué impuestos se pagan en la República Dominicana por una propiedad, cómo abrir una cuenta en un banco local y qué pasa con los bienes dominicanos el día que falte. También atendemos a pensionados que ya viven entre los dos países y necesitan una fe de vida u otro certificado.',
        'People preparing for retirement want certainty before they move: what kind of residency they can apply for on the strength of their pension or income, what taxes are paid in the Dominican Republic on a property, how to open an account with a local bank, and what happens to Dominican assets when they pass away. We also serve pensioners who already live between the two countries and need a proof-of-life or other certificate.',
      ),
    ],
    needs: [
      b('Residencia dominicana para pensionados y rentistas', 'Dominican residency for pensioners and people living on independent income'),
      b('Testamento sobre los bienes situados en la República Dominicana', 'A will covering assets located in the Dominican Republic'),
      b('Cuenta bancaria en el país para no residentes', 'A bank account in the country for non-residents'),
      b('Impuestos dominicanos sobre propiedades y rentas locales', 'Dominican taxes on property and local income'),
      b('Fe de vida y certificaciones para su pensión', 'Proof-of-life and other certificates for your pension'),
    ],
    services: ['residencia-inversion', 'testamento', 'plan-patrimonial', 'cuenta-bancaria', 'impuestos-personales', 'fe-de-vida', 'titulo', 'voluntad-anticipada'],
    areas: ['migracion', 'patrimonio', 'inversion'],
  },
  {
    slug: 'canada',
    kind: 'exterior',
    name: b('Canadá', 'Canada'),
    h1: b('Abogado dominicano en línea para quienes viven en Canadá', 'Dominican lawyer online for people living in Canada'),
    description: b(
      'Abogado dominicano en línea para canadienses y dominicanos en Canadá: comprar un apartamento en la República Dominicana, condominio, alquiler vacacional, administración a distancia y registro de la inversión.',
      'Dominican lawyer online for Canadians and Dominicans in Canada: buying a condo in the Dominican Republic, condominium rules, vacation rental, remote management and registering the investment.',
    ),
    foreignLaw: b('el derecho de Canadá ni el de ninguna de sus provincias', 'the law of Canada or of any of its provinces'),
    country: b('Canadá', 'Canada'),
    tz: TZ.canada,
    intro: [
      b(
        'Desde Canadá puede comprar y mantener una propiedad en la República Dominicana con un abogado dominicano que trabaja en línea y en inglés o español. La firma tiene su base en Santo Domingo; no tiene oficina en Canadá ni asesora sobre el derecho o los impuestos canadienses.',
        'From Canada you can buy and keep a property in the Dominican Republic with a Dominican lawyer who works online, in English or Spanish. The firm is based in Santo Domingo; it has no office in Canada and does not advise on Canadian law or Canadian taxes.',
      ),
      b(
        'El comprador que pasa los inviernos en el Caribe y alquila su apartamento el resto del año tiene necesidades propias: quiere un abogado que no dependa del vendedor ni de la inmobiliaria, entender el contrato antes de transferir dinero al exterior, saber quién cuidará y alquilará la propiedad cuando él no esté, y dejar constancia de su inversión para poder repatriar el dinero el día que venda.',
        'A buyer who spends winters in the Caribbean and rents out the condo for the rest of the year has needs of their own: a lawyer who does not depend on the seller or the agency, an understanding of the contract before wiring money abroad, knowing who will look after and rent the property while they are away, and a record of the investment so the money can be repatriated when they sell.',
      ),
    ],
    needs: [
      b('Abogado independiente del vendedor para revisar título y contrato', 'A lawyer independent of the seller to review title and contract'),
      b('Promesa de venta y calendario de pagos de un proyecto en construcción', 'The promise of sale and payment schedule for a development under construction'),
      b('Reglamento, cuotas y asambleas del condominio', 'Condominium bylaws, fees and owners’ meetings'),
      b('Contrato con el administrador y alquiler por temporadas', 'A contract with the manager, and short-term rental'),
      b('Registro de la inversión extranjera', 'Registering the foreign investment'),
    ],
    services: ['titulo', 'promesa-venta', 'condominio', 'admin-propiedad', 'alquiler-vacacional', 'inversion-registro', 'impuestos-personales', 'residencia-inversion'],
    areas: ['inmobiliario', 'inversion', 'migracion'],
  },
  {
    slug: 'exterior',
    kind: 'exterior',
    name: b('Cualquier país del exterior', 'Any country abroad'),
    h1: b('Abogado dominicano en línea, desde cualquier país', 'Dominican lawyer online, from any country'),
    description: b(
      'Abogado dominicano en línea para dominicanos e inversionistas en cualquier país: poderes, herencias, propiedades, documentos y trámites en la República Dominicana sin viajar. Solo derecho dominicano.',
      'Dominican lawyer online for Dominicans and investors in any country: powers of attorney, estates, property, documents and procedures in the Dominican Republic without travelling. Dominican law only.',
    ),
    foreignLaw: b('el derecho del país donde usted vive', 'the law of the country where you live'),
    country: b('el país donde vive', 'the country where you live'),
    tz: TZ.any,
    intro: [
      b(
        'No importa en qué país viva: si su asunto es de la República Dominicana, puede llevarlo con la firma por internet. Trabajamos desde Santo Domingo, sin oficinas en el exterior, y únicamente en derecho dominicano. Para lo que dependa de las leyes de su país de residencia necesitará un abogado de allí.',
        'It does not matter which country you live in: if your matter belongs to the Dominican Republic, you can handle it with the firm over the internet. We work from Santo Domingo, with no offices abroad, and in Dominican law only. For anything that depends on the laws of your country of residence you will need a lawyer there.',
      ),
      b(
        'Quien está fuera suele necesitar una de tres cosas: que alguien actúe por él en el país, que un documento dominicano sirva fuera o que un documento extranjero sirva en la República Dominicana. Lo primero se resuelve con un poder y un encargo claro; lo segundo, con apostillas y legalizaciones; lo tercero, con la apostilla del país de origen, la traducción y, a veces, un reconocimiento judicial. Cuéntenos su caso y le decimos cuál es el suyo.',
        'People abroad usually need one of three things: someone to act for them in the country, a Dominican document that works abroad, or a foreign document that works in the Dominican Republic. The first is solved with a power of attorney and a clear mandate; the second, with apostilles and legalizations; the third, with an apostille from the country of origin, a translation and, sometimes, recognition by a court. Tell us your case and we will tell you which one is yours.',
      ),
    ],
    needs: [
      b('Que la firma haga por usted un trámite ante una oficina pública', 'Having the firm carry out a procedure at a public office for you'),
      b('Poder notarial o consular', 'A notarial or consular power of attorney'),
      b('Apostillar documentos dominicanos', 'Apostilling Dominican documents'),
      b('Hacer valer en el país un documento o una sentencia del exterior', 'Giving effect in the country to a foreign document or judgment'),
      b('Recibir correspondencia y notificaciones en el país', 'Receiving mail and notices in the country'),
    ],
    services: ['gestion-oficina', 'poder', 'apostilla', 'documento-extranjero', 'exequatur', 'sucesion', 'titulo', 'correspondencia'],
    areas: ['exterior', 'patrimonio', 'inmobiliario', 'familia', 'migracion', 'inversion'],
  },
];

// Drop ids that are not in the catalog, so a page never links to a service or area that does not exist.
const areaIds = new Set(services.areas.map((a) => a.id));
for (const p of places) {
  p.services = p.services.filter((id) => services.byId[id]);
  p.areas = p.areas.filter((id) => areaIds.has(id));
}

module.exports = places;
