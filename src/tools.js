// Free self-serve tools: data and calculations. All output is general guidance
// that the lawyer must review; nothing here is stored.
const b = (es, en, de) => (de ? { es, en, de } : { es, en });

// ---------- catalog ----------
const catalog = [
  { id: 'tipo-de-empresa', group: 'empezar', name: b('¿Qué tipo de empresa me conviene?', 'Which company type fits me?'), text: b('Cinco preguntas para elegir entre SRL, EIRL, SAS y otras.', 'Five questions to choose between SRL, EIRL, SAS and others.') },
  { id: 'requisitos-constitucion', group: 'empezar', name: b('Requisitos para constituir su empresa', 'What you need to form your company'), text: b('Documentos, pasos e instituciones según el tipo de empresa.', 'Documents, steps and agencies by company type.') },
  { id: 'nombre-empresa', group: 'empezar', name: b('Generador y verificador de nombres', 'Business name generator and checker'), text: b('Ideas de nombre y revisión de las reglas básicas antes de solicitarlo.', 'Name ideas and a check of the basic rules before you apply.') },
  { id: 'clase-marca', group: 'empezar', name: b('Buscador de clase de marca', 'Trademark class finder'), text: b('Encuentre en cuál de las 45 clases debe registrar su marca.', 'Find which of the 45 classes your trademark belongs in.') },
  { id: 'salud-empresa', group: 'operar', name: b('Chequeo legal de su empresa', 'Business legal health check'), text: b('Doce preguntas para detectar pendientes de cumplimiento.', 'Twelve questions to spot compliance gaps.') },
  { id: 'plan-patrimonial', group: 'familia', name: b('Chequeo de planificación patrimonial', 'Estate plan check'), text: b('¿Su familia está protegida? Revise lo esencial.', 'Is your family protected? Review the essentials.') },
  { id: 'prestaciones-laborales', checked: '2026-12-15', group: 'empleo', name: b('Calculadora de prestaciones laborales', 'Severance calculator'), text: b('Estime preaviso, cesantía, vacaciones y salario de Navidad.', 'Estimate notice, severance, vacation and Christmas salary.') },
  { id: 'estatutos-socios', group: 'operar', name: b('Chequeo de estatutos y acuerdo de socios', 'Bylaws and partner agreement check'), text: b('¿Sus reglas internas cubren lo que suele causar conflictos?', 'Do your internal rules cover what usually causes disputes?') },
  { id: 'formalidades-societarias', group: 'operar', name: b('Chequeo de formalidades societarias', 'Corporate formalities check'), text: b('Lo que mantiene separada su empresa de su patrimonio personal.', 'What keeps your company separate from your personal assets.') },
  { id: 'registro-empleador', group: 'empleo', name: b('Lista para contratar empleados', 'Employer registration checklist'), text: b('Registros y obligaciones antes y después de su primera contratación.', 'Registrations and duties before and after your first hire.') },
  { id: 'salud-contable', group: 'operar', name: b('Chequeo de orden contable y fiscal', 'Bookkeeping health check'), text: b('Ocho preguntas sobre sus registros, comprobantes y declaraciones.', 'Eight questions on your records, receipts and returns.') },
  { id: 'salario-de-navidad', checked: '2026-12-15', group: 'empleo', name: b('Calculadora de salario de Navidad (doble sueldo)', 'Christmas salary calculator (double pay)'), text: b('Cuánto le toca de regalía este año y hasta cuándo deben pagársela.', 'How much Christmas pay you are owed this year and the deadline to pay it.') },
  { id: 'costos-compra-inmueble', checked: '2026-12-15', group: 'vivienda', name: b('Costos de comprar una casa o apartamento', 'Costs of buying a house or apartment'), text: b('Impuesto de transferencia y demás gastos antes de firmar.', 'Transfer tax and other costs before you sign.') },
  { id: 'desde-el-exterior', checked: '2026-12-15', group: 'vivienda', name: b('¿Puedo hacerlo desde el exterior?', 'Can I do it from abroad?'), text: b('Qué trámites hacemos por usted con un poder y cómo validar ese poder donde vive.', 'Which procedures we handle for you with a power of attorney, and how to validate it where you live.') },
  { id: 'revisar-alquiler', group: 'vivienda', name: b('¿Mi contrato de alquiler está completo?', 'Is my lease complete?'), text: b('Diez preguntas antes de firmar o renovar, para inquilinos y propietarios.', 'Ten questions before you sign or renew, for tenants and landlords.') },
  { id: 'revisar-contrato-trabajo', group: 'empleo', name: b('¿Mi contrato de trabajo está completo?', 'Is my employment contract complete?'), text: b('Ocho preguntas para el trabajador o el empleador antes de firmar.', 'Eight questions for the worker or employer before signing.') },
  { id: 'cartas', group: 'empleo', name: b('Cartas gratis: renuncia, cobro de alquiler y regalía', 'Free letters: resignation, rent demand and Christmas pay'), text: b('Llene unos datos y reciba la carta lista para imprimir y entregar.', 'Fill in a few details and get the letter ready to print and hand over.') },
  { id: 'vacaciones-preaviso', checked: '2026-12-15', group: 'empleo', name: b('Calculadora de vacaciones y preaviso', 'Vacation and notice calculator'), text: b('Cuántos días de vacaciones le tocan y cuánto preaviso debe dar o recibir.', 'How many vacation days you get and how much notice you must give or receive.') },
  { id: 'plazos-para-reclamar', checked: '2026-12-15', group: 'tramites', name: b('¿Hasta cuándo puedo reclamar?', 'How long do I have to claim?'), text: b('El plazo legal para reclamar un despido, unas horas extra o un daño, y la fecha límite.', 'The legal deadline to claim for a dismissal, overtime or damage, and the last day.') },
  { id: 'pension-alimentaria', checked: '2026-12-15', group: 'familia', name: b('Pensión alimentaria: cómo pedirla o cobrarla', 'Child support: how to ask for it or collect it'), text: b('Qué cubre, cómo se fija el monto y qué hacer si no le pagan.', 'What it covers, how the amount is set and what to do if it is not paid.') },
  { id: 'quien-hereda', checked: '2026-12-15', group: 'familia', name: b('¿Quién hereda?', 'Who inherits?'), text: b('Quiénes son los herederos según la ley, qué parte puede dejar un testamento y el impuesto.', 'Who the heirs are by law, what share a will can leave and the tax.') },
  { id: 'requisitos-tramites', checked: '2026-12-15', group: 'tramites', name: b('Requisitos de pasaporte, cédula, actas y apostilla', 'Requirements for passport, ID card, certificates and apostille'), text: b('Qué llevar, cuánto cuesta y dónde se hace, con el enlace oficial.', 'What to bring, what it costs and where to go, with the official link.') },
  { id: 'horas-extra', checked: '2026-12-15', group: 'empleo', name: b('Calculadora de horas extra', 'Overtime calculator'), text: b('Cuánto se paga cada hora extra: con 35 % más hasta 68 horas a la semana y el doble después.', 'What each overtime hour pays: 35% more up to 68 hours a week, double after that.') },
  { id: 'bonificacion', checked: '2026-12-15', group: 'empleo', name: b('Calculadora de bonificación (participación en los beneficios)', 'Profit-sharing bonus calculator'), text: b('El máximo que le puede tocar de bonificación: 45 o 60 días de salario, y cuándo se paga.', 'The most your profit-sharing bonus can be: 45 or 60 days of salary, and when it is paid.') },
  { id: 'calendario-cumplimiento', group: 'operar', name: b('Calendario de obligaciones', 'Compliance calendar'), text: b('Fechas recurrentes ante DGII, TSS, Ministerio de Trabajo y Cámara de Comercio.', 'Recurring dates with DGII, TSS, the Ministry of Labour and the Chamber of Commerce.') },
];

// How the tools index groups the catalog (presentation only).
const GROUPS = [
  { id: 'empezar', title: b('Para empezar un negocio', 'Starting a business') },
  { id: 'operar', title: b('Para un negocio en marcha', 'Running a business') },
  { id: 'empleo', title: b('Empleo: trabajadores y empleadores', 'Employment: workers and employers') },
  { id: 'familia', title: b('Familia y patrimonio', 'Family and estate') },
  { id: 'tramites', title: b('Trámites y plazos', 'Procedures and deadlines') },
  { id: 'vivienda', title: b('Propiedades y trámites desde el exterior', 'Property and procedures from abroad') },
];

// ---------- formation requirements ----------
const COMMON_STEPS = [
  b('Registrar el nombre comercial en ONAPI.', 'Register the trade name at ONAPI.'),
  b('Redactar y firmar los documentos constitutivos.', 'Draft and sign the incorporation documents.'),
  b('Pagar el impuesto por constitución (1 % del capital social) en la DGII.', 'Pay the incorporation tax (1% of share capital) at the DGII.'),
  b('Matricular la sociedad en el Registro Mercantil de la Cámara de Comercio.', 'Register the company at the Chamber of Commerce’s Mercantile Registry.'),
  b('Obtener el RNC en la DGII y declarar el beneficiario final.', 'Obtain the RNC tax number at the DGII and declare the beneficial owner.'),
  b('Si tendrá empleados, inscribirse en la TSS y en el Ministerio de Trabajo.', 'If you will have employees, register with the TSS and the Ministry of Labor.'),
];
const formation = {
  srl: { service: 'srl', name: b('Sociedad de Responsabilidad Limitada (S. R. L.)', 'Limited liability company (S.R.L.)'), who: b('De 2 a 50 socios. La más usada para negocios pequeños y medianos.', '2 to 50 partners. The most common for small and mid-size businesses.'),
    docs: [b('Copia de cédula o pasaporte de cada socio y del gerente.', 'ID or passport copy of each partner and the manager.'), b('Tres opciones de nombre.', 'Three name options.'), b('Domicilio social y actividad del negocio.', 'Registered address and business activity.'), b('Capital social y reparto de las cuotas.', 'Share capital and how quotas are split.')], steps: COMMON_STEPS },
  eirl: { service: 'eirl', name: b('Empresa Individual de Responsabilidad Limitada (E. I. R. L.)', 'Single-owner limited liability company (E.I.R.L.)'), who: b('Un solo dueño, persona física, que quiere separar su patrimonio.', 'A single individual owner who wants to separate personal assets.'),
    docs: [b('Copia de cédula o pasaporte del propietario y del gerente.', 'ID or passport copy of the owner and the manager.'), b('Tres opciones de nombre.', 'Three name options.'), b('Domicilio, actividad y capital.', 'Address, activity and capital.')],
    steps: [COMMON_STEPS[0], b('Otorgar el acto constitutivo ante notario.', 'Execute the incorporation deed before a notary.'), ...COMMON_STEPS.slice(2)] },
  sas: { service: 'sas', name: b('Sociedad Anónima Simplificada (S. A. S.)', 'Simplified corporation (S.A.S.)'), who: b('Dos o más accionistas; flexible para recibir inversionistas.', 'Two or more shareholders; flexible for taking on investors.'),
    docs: [b('Copia de cédula o pasaporte de accionistas y administradores.', 'ID or passport copy of shareholders and directors.'), b('Tres opciones de nombre.', 'Three name options.'), b('Capital autorizado y suscrito, y reparto de acciones.', 'Authorized and subscribed capital, and share split.'), b('Reglas de administración que desea (presidente o consejo).', 'Management rules you want (president or board).')], steps: COMMON_STEPS },
  'persona-fisica': { service: 'persona-fisica', name: b('Negocio como persona física', 'Sole proprietorship'), who: b('Para empezar solo y simple; usted responde con sus bienes personales.', 'To start alone and simply; you are personally liable.'),
    docs: [b('Cédula.', 'National ID.'), b('Dirección y actividad del negocio.', 'Business address and activity.')],
    steps: [b('Registrar el nombre comercial en ONAPI (recomendado).', 'Register the trade name at ONAPI (recommended).'), b('Inscribirse en el RNC de la DGII como contribuyente.', 'Register with the DGII as a taxpayer.'), b('Solicitar comprobantes fiscales (NCF).', 'Request tax receipt numbers (NCF).'), COMMON_STEPS[5]] },
  asfl: { service: 'asfl', name: b('Asociación sin fines de lucro (fundación u ONG)', 'Nonprofit association (foundation or NGO)'), who: b('Al menos cinco fundadores con un fin social, no de lucro.', 'At least five founders with a social, non-profit purpose.'),
    docs: [b('Copia de cédula o pasaporte de los fundadores y directivos.', 'ID or passport copy of founders and officers.'), b('Nombre, domicilio y misión.', 'Name, address and mission.'), b('Lista de la primera junta directiva.', 'List of the first board.')],
    steps: [b('Registrar el nombre en ONAPI.', 'Register the name at ONAPI.'), b('Celebrar la asamblea constitutiva y aprobar los estatutos.', 'Hold the founding assembly and approve the bylaws.'), b('Solicitar la incorporación ante la Procuraduría General de la República (Ley núm. 122-05).', 'Apply for incorporation at the Attorney General’s Office (Law 122-05).'), b('Publicar el aviso de incorporación y obtener el RNC.', 'Publish the incorporation notice and obtain the RNC.')] },
};

// ---------- business names ----------
const DESIGNATORS = { srl: 'S. R. L.', eirl: 'E. I. R. L.', sas: 'S. A. S.', sa: 'S. A.' };
const RESTRICTED = [
  [/\b(banco|bank|financiera|financiero|ahorros|prestamos)\b/, b('Palabras como «banco» o «financiera» requieren autorización de la autoridad monetaria.', 'Words such as "bank" or "financial" require authorization from the monetary authority.')],
  [/\b(seguros?|aseguradora|reaseguros?)\b/, b('«Seguros» requiere autorización de la Superintendencia de Seguros.', '"Insurance" requires authorization from the insurance regulator.')],
  [/\b(afp|pensiones|ars|fiduciaria|puesto de bolsa|valores)\b/, b('Esta actividad está regulada y su nombre requiere autorización del regulador.', 'This activity is regulated and the name requires the regulator’s authorization.')],
  [/\b(cooperativa)\b/, b('«Cooperativa» está reservado a entidades incorporadas ante el IDECOOP.', '"Cooperative" is reserved for entities incorporated with IDECOOP.')],
  [/\b(universidad|colegio|instituto)\b/, b('Los nombres de centros educativos pueden requerir aprobación del ministerio correspondiente.', 'Names of educational institutions may require approval from the relevant ministry.')],
  [/\b(nacional|estatal|gobierno|republica|ministerio|municipal)\b/, b('Evite términos que sugieran que es una entidad del Estado.', 'Avoid terms suggesting it is a government entity.')],
];
const GENERIC = new Set(['servicios', 'comercial', 'inversiones', 'grupo', 'empresa', 'negocios', 'soluciones', 'dominicana', 'del', 'de', 'la', 'el', 'y', 'caribe', 'internacional', 'global']);
const plain = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function checkName(raw, type) {
  const name = String(raw || '').trim().replace(/\s+/g, ' ').slice(0, 120);
  const p = plain(name).replace(/[.,]/g, '');
  const notes = [];
  const add = (level, es, en) => notes.push({ level, text: b(es, en) });
  const core = p.replace(/\b(s ?r ?l|e ?i ?r ?l|s ?a ?s|s ?a)\b\s*$/, '').trim();
  if (core.length < 3) add('bad', 'El nombre es demasiado corto.', 'The name is too short.');
  if (/[^a-z0-9 &'-]/.test(core)) add('warn', 'Evite símbolos poco comunes; pueden ser rechazados o difíciles de escribir.', 'Avoid unusual symbols; they may be rejected or hard to type.');
  const words = core.split(' ').filter(Boolean);
  if (words.length && words.every((w) => GENERIC.has(w))) add('bad', 'El nombre solo usa palabras genéricas. ONAPI exige un elemento distintivo.', 'The name uses only generic words. ONAPI requires a distinctive element.');
  for (const [re, text] of RESTRICTED) if (re.test(p)) notes.push({ level: 'warn', text });
  const d = DESIGNATORS[type];
  if (d && core === p) add('info', `Al constituir la sociedad, el nombre debe terminar con las siglas ${d}`, `When incorporated, the name must end with the abbreviation ${d}`);
  if (!notes.some((n) => n.level === 'bad')) add('ok', 'Cumple las reglas básicas de forma. Falta verificar que no exista un nombre igual o parecido en ONAPI.', 'It meets the basic formal rules. It still must be checked against identical or similar names at ONAPI.');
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
  [1, 'Productos químicos para la industria, la ciencia y la agricultura; abonos; adhesivos industriales', 'Chemicals for industry, science and agriculture; fertilizers; industrial adhesives', 'quimico fertilizante abono resina adhesivo chemical fertilizer'],
  [2, 'Pinturas, barnices, lacas; colorantes; tintas de imprenta', 'Paints, varnishes, lacquers; colorants; printing inks', 'pintura barniz tinta colorante paint ink'],
  [3, 'Cosméticos, perfumería, jabones, productos de limpieza y cuidado personal no medicinales', 'Cosmetics, perfumery, soaps, non-medicated cleaning and personal care products', 'cosmetico perfume jabon champu maquillaje detergente crema cosmetics soap shampoo makeup'],
  [4, 'Aceites y grasas industriales, lubricantes, combustibles, velas', 'Industrial oils and greases, lubricants, fuels, candles', 'lubricante combustible gasolina vela aceite industrial fuel candle'],
  [5, 'Productos farmacéuticos y veterinarios; suplementos; alimentos para bebés; desinfectantes', 'Pharmaceutical and veterinary products; supplements; baby food; disinfectants', 'medicina farmacia medicamento suplemento vitamina desinfectante pharmaceutical medicine vitamin'],
  [6, 'Metales comunes y sus aleaciones; materiales de construcción metálicos; ferretería metálica', 'Common metals and alloys; metal building materials; metal hardware', 'metal acero hierro aluminio tornillo ferreteria steel hardware'],
  [7, 'Máquinas y máquinas herramientas; motores (excepto para vehículos terrestres)', 'Machines and machine tools; motors (except for land vehicles)', 'maquina motor bomba generador machine engine pump'],
  [8, 'Herramientas e instrumentos de mano; cubiertos; maquinillas de afeitar', 'Hand tools and implements; cutlery; razors', 'herramienta cuchillo cubiertos afeitar tool knife razor'],
  [9, 'Software, aplicaciones, computadoras, teléfonos, aparatos electrónicos y científicos', 'Software, apps, computers, phones, electronic and scientific apparatus', 'software app aplicacion computadora telefono electronica videojuego descargable gafas computer phone electronics'],
  [10, 'Aparatos e instrumentos médicos, quirúrgicos y dentales', 'Medical, surgical and dental apparatus and instruments', 'medico quirurgico dental ortopedico medical device'],
  [11, 'Aparatos de alumbrado, calefacción, refrigeración, cocción y sanitarios', 'Lighting, heating, cooling, cooking and sanitary apparatus', 'lampara aire acondicionado nevera estufa abanico sanitario lamp air conditioner fridge stove'],
  [12, 'Vehículos; aparatos de locomoción terrestre, aérea o acuática', 'Vehicles; apparatus for locomotion by land, air or water', 'vehiculo carro motocicleta bicicleta bote repuesto vehicle car motorcycle bicycle boat'],
  [13, 'Armas de fuego, municiones, fuegos artificiales', 'Firearms, ammunition, fireworks', 'arma municion fuegos artificiales firearm fireworks'],
  [14, 'Joyería, bisutería, piedras preciosas, relojes', 'Jewelry, precious stones, watches', 'joya joyeria reloj oro plata larimar ambar jewelry watch'],
  [15, 'Instrumentos musicales', 'Musical instruments', 'instrumento musical guitarra tambora guira piano instrument'],
  [16, 'Papel, cartón, impresos, libros, artículos de oficina y papelería', 'Paper, cardboard, printed matter, books, office supplies and stationery', 'papel libro revista papeleria imprenta cuaderno paper book stationery'],
  [17, 'Caucho, plásticos semielaborados, materiales aislantes, mangueras', 'Rubber, semi-processed plastics, insulating materials, hoses', 'caucho goma plastico aislante manguera rubber hose'],
  [18, 'Cuero, bolsos, carteras, maletas, paraguas', 'Leather, bags, wallets, luggage, umbrellas', 'cuero bolso cartera maleta mochila paraguas leather bag wallet luggage'],
  [19, 'Materiales de construcción no metálicos: cemento, bloques, madera, vidrio', 'Non-metal building materials: cement, blocks, wood, glass', 'cemento block bloque madera vidrio construccion ceramica cement wood tile'],
  [20, 'Muebles, espejos, marcos; colchones', 'Furniture, mirrors, frames; mattresses', 'mueble silla mesa colchon espejo furniture mattress'],
  [21, 'Utensilios de cocina y del hogar; cristalería, porcelana, cepillos', 'Kitchen and household utensils; glassware, porcelain, brushes', 'utensilio cocina vaso plato cepillo envase kitchen glassware brush'],
  [22, 'Cuerdas, redes, lonas, toldos, sacos', 'Ropes, nets, tarpaulins, awnings, sacks', 'cuerda soga red lona toldo saco rope net awning'],
  [23, 'Hilos para uso textil', 'Yarns and threads for textile use', 'hilo yarn thread'],
  [24, 'Tejidos, ropa de cama y de mesa, cortinas', 'Fabrics, bed and table linen, curtains', 'tela tejido sabana toalla cortina fabric linen towel'],
  [25, 'Prendas de vestir, calzado, sombreros', 'Clothing, footwear, headwear', 'ropa camisa pantalon vestido zapato calzado gorra tenis uniforme clothing shoes hat'],
  [26, 'Encajes, cintas, botones, cremalleras, flores artificiales, pelucas', 'Lace, ribbons, buttons, zippers, artificial flowers, wigs', 'boton cinta cremallera peluca extension lace button wig'],
  [27, 'Alfombras, esteras, revestimientos de suelos', 'Carpets, mats, floor coverings', 'alfombra estera piso vinil carpet mat'],
  [28, 'Juegos, juguetes, artículos de deporte y gimnasia', 'Games, toys, sporting and gymnastic articles', 'juguete juego deporte pelota gimnasio domino toy game sport'],
  [29, 'Carne, pescado, embutidos, lácteos, huevos, frutas y verduras en conserva, aceites comestibles', 'Meat, fish, cold cuts, dairy, eggs, preserved fruit and vegetables, edible oils', 'carne pollo pescado queso leche yogurt salami embutido huevo aceite comestible meat cheese milk'],
  [30, 'Café, cacao, chocolate, arroz, harinas, pan, repostería, azúcar, salsas, especias', 'Coffee, cocoa, chocolate, rice, flour, bread, pastry, sugar, sauces, spices', 'cafe cacao chocolate arroz pan pasteleria reposteria azucar salsa sazon helado pizza coffee bread sauce'],
  [31, 'Productos agrícolas frescos, frutas y vegetales frescos, plantas, alimento para animales', 'Fresh agricultural products, fresh fruit and vegetables, plants, animal feed', 'fruta vegetal aguacate banano planta flor semilla alimento animal fruit plant seed feed'],
  [32, 'Cervezas, aguas, refrescos, jugos y otras bebidas sin alcohol', 'Beers, waters, soft drinks, juices and other non-alcoholic drinks', 'cerveza agua refresco jugo bebida energizante beer water juice soda'],
  [33, 'Bebidas alcohólicas (excepto cervezas): ron, vino, licores', 'Alcoholic beverages (except beers): rum, wine, spirits', 'ron vino licor whisky mamajuana rum wine liquor'],
  [34, 'Tabaco, cigarros, cigarrillos, artículos para fumadores', 'Tobacco, cigars, cigarettes, smokers’ articles', 'tabaco cigarro puro cigarrillo vape tobacco cigar'],
  [35, 'Publicidad, gestión de negocios, tiendas y venta al detalle o en línea, administración comercial', 'Advertising, business management, shops and retail or online sales, business administration', 'publicidad tienda venta comercio colmado supermercado marketing ecommerce importadora franquicia consultoria negocios retail store advertising'],
  [36, 'Seguros, servicios financieros y bancarios, bienes raíces', 'Insurance, financial and banking services, real estate', 'seguro banco financiera prestamo inmobiliaria bienes raices alquiler remesas pagos insurance bank real estate fintech'],
  [37, 'Construcción, reparación, instalación, mantenimiento, talleres', 'Construction, repair, installation, maintenance, workshops', 'construccion reparacion instalacion mantenimiento taller mecanica plomeria limpieza lavado construction repair'],
  [38, 'Telecomunicaciones, transmisión de datos, radio y televisión', 'Telecommunications, data transmission, radio and television broadcasting', 'telecomunicacion internet telefono radio television streaming telecom broadcasting'],
  [39, 'Transporte, mensajería, almacenamiento, organización de viajes', 'Transport, courier, storage, travel arrangement', 'transporte mensajeria envio delivery almacen viaje turismo excursiones taxi logistica transport shipping travel tour'],
  [40, 'Tratamiento de materiales, imprenta, confección a la medida', 'Treatment of materials, printing, custom manufacturing', 'imprenta serigrafia confeccion costura reciclaje tratamiento printing tailoring'],
  [41, 'Educación, capacitación, entretenimiento, eventos, actividades deportivas y culturales', 'Education, training, entertainment, events, sporting and cultural activities', 'educacion escuela colegio curso capacitacion entretenimiento evento musica concierto gimnasio fotografia education training events'],
  [42, 'Servicios tecnológicos y científicos, desarrollo de software, diseño, ingeniería, arquitectura', 'Technology and scientific services, software development, design, engineering, architecture', 'software desarrollo saas plataforma tecnologia diseno grafico ingenieria arquitectura hosting technology design engineering'],
  [43, 'Restaurantes, cafeterías, bares, catering, hoteles y alojamiento', 'Restaurants, cafés, bars, catering, hotels and lodging', 'restaurante cafeteria bar comida catering hotel hospedaje airbnb food truck restaurant hotel'],
  [44, 'Servicios médicos, veterinarios, de belleza, salones, spas, agricultura', 'Medical, veterinary and beauty services, salons, spas, agriculture', 'clinica medico dentista salon belleza barberia spa veterinaria estetica clinic beauty barber'],
  [45, 'Servicios jurídicos, seguridad, servicios personales y sociales', 'Legal services, security, personal and social services', 'abogado legal seguridad vigilancia funeraria citas legal security'],
].map(([n, es, en, kw]) => ({ n, text: b(es, en), hay: plain(`${es} ${en}`), kw: plain(kw) }));

function findClasses(query) {
  const words = plain(query).split(/[^a-z0-9]+/).filter((w) => w.length > 2).map((w) => w.replace(/(es|s)$/, ''));
  if (!words.length) return [];
  return NICE.map((c) => ({ ...c, score: words.reduce((t, w) => t + (c.kw.includes(w) ? 2 : c.hay.includes(w) ? 1 : 0), 0) })).filter((c) => c.score).sort((a, b2) => b2.score - a.score || a.n - b2.n).slice(0, 6);
}

// ---------- questionnaires: each "no" (or "ns") produces a recommendation ----------
const q = (id, es, en, fixEs, fixEn, service, onlyIf) => ({ id, text: b(es, en), fix: b(fixEs || '', fixEn || ''), service, onlyIf });
const businessCheck = [
  q('registro', '¿Su Registro Mercantil está vigente (se renueva cada dos años)?', 'Is your Mercantile Registry certificate current (renewed every two years)?', 'Renueve el Registro Mercantil; sin él no puede abrir cuentas ni contratar con el Estado.', 'Renew the Mercantile Registry; without it you cannot open accounts or contract with the State.', 'cumplimiento'),
  q('asamblea', '¿Celebró y registró la asamblea anual del último año?', 'Did you hold and file last year’s annual meeting?', 'Celebre la asamblea ordinaria anual y regístrela.', 'Hold the annual ordinary meeting and file it.', 'actas'),
  q('libros', '¿Lleva al día los libros de actas y de socios?', 'Are your minute book and partner register up to date?', 'Ponga al día los libros societarios.', 'Bring the corporate books up to date.', 'libros'),
  q('beneficiario', '¿Declaró el beneficiario final en la DGII?', 'Have you declared the beneficial owner to the DGII?', 'Presente la declaración de beneficiario final.', 'File the beneficial owner declaration.', 'beneficiario-final'),
  q('impuestos', '¿Presenta sus declaraciones de impuestos a tiempo, aunque no tenga operaciones?', 'Do you file tax returns on time, even with no activity?', 'Regularice sus declaraciones para evitar multas y el bloqueo de comprobantes.', 'Regularize your filings to avoid fines and blocked tax receipts.', 'regularizacion'),
  q('ncf', '¿Emite comprobantes fiscales (NCF) válidos?', 'Do you issue valid tax receipts (NCF)?', 'Solicite la autorización de comprobantes fiscales.', 'Request authorization for tax receipts.', 'ncf'),
  q('marca', '¿Registró su nombre comercial o marca en ONAPI y está vigente?', 'Is your trade name or trademark registered at ONAPI and current?', 'Registre o renueve su marca; el registro dura diez años.', 'Register or renew your trademark; registration lasts ten years.', 'marca'),
  q('empleados', '¿Tiene empleados?', 'Do you have employees?', '', '', null),
  q('tss', '¿Sus empleados están inscritos en la TSS y registrados en el Ministerio de Trabajo?', 'Are your employees registered with the TSS and the Ministry of Labor?', 'Inscriba la empresa como empleador y registre a su personal.', 'Register the company as an employer and register your staff.', 'empleador', 'empleados'),
  q('contratos-laborales', '¿Tiene contratos de trabajo escritos y reglamento interno?', 'Do you have written employment contracts and internal rules?', 'Formalice los contratos y políticas laborales.', 'Formalize employment contracts and policies.', 'laboral', 'empleados'),
  q('contratos', '¿Trabaja con contratos escritos con clientes y suplidores?', 'Do you use written contracts with customers and suppliers?', 'Use contratos escritos; las plantillas pueden ayudarle a empezar.', 'Use written contracts; the templates can get you started.', 'contrato'),
  q('socios', '¿Tiene un acuerdo de socios que regule decisiones y salida?', 'Do you have a partners’ agreement covering decisions and exit?', 'Firme un acuerdo de socios antes de que surja un desacuerdo.', 'Sign a partners’ agreement before a disagreement arises.', 'acuerdo-socios'),
  q('datos', '¿Su sitio web tiene términos y política de privacidad?', 'Does your website have terms and a privacy policy?', 'Publique términos y política de privacidad conforme a la Ley núm. 172-13.', 'Publish terms and a privacy policy under Law 172-13.', 'terminos-web'),
];
const estateCheck = [
  q('testamento', '¿Tiene un testamento vigente?', 'Do you have a current will?', 'Otorgue un testamento para decidir sobre la parte de sus bienes de la que la ley le permite disponer.', 'Make a will to decide on the portion of your assets the law lets you dispose of.', 'testamento'),
  q('poder', '¿Alguien de confianza tiene un poder para actuar por usted si no puede hacerlo?', 'Does someone you trust hold a power of attorney in case you cannot act?', 'Otorgue un poder a una persona de confianza.', 'Grant a power of attorney to someone you trust.', 'poder'),
  q('salud', '¿Dejó por escrito sus decisiones médicas?', 'Have you put your medical wishes in writing?', 'Deje instrucciones médicas por escrito.', 'Put medical instructions in writing.', 'voluntad-anticipada'),
  q('titulos', '¿Sus propiedades tienen título a su nombre y deslinde?', 'Are your properties titled in your name and surveyed (deslinde)?', 'Regularice sus títulos; sin ellos la herencia se complica.', 'Regularize your titles; without them inheritance becomes harder.', 'deslinde'),
  q('regimen', '¿Sabe cuál es su régimen matrimonial y está conforme con él?', 'Do you know your marital property regime and agree with it?', 'Revise su régimen matrimonial.', 'Review your marital property regime.', 'regimen-matrimonial'),
  q('herencias', '¿Están cerradas las sucesiones de familiares fallecidos de los que hereda?', 'Have the estates of deceased relatives you inherit from been settled?', 'Tramite la determinación de herederos y el impuesto sucesoral pendientes.', 'Complete the pending heirship determination and inheritance tax.', 'sucesion'),
  q('exterior', '¿Sus bienes en el extranjero y en el país están coordinados en un mismo plan?', 'Are your assets abroad and in the country coordinated in one plan?', 'Coordine un plan patrimonial que cubra ambos países.', 'Coordinate an estate plan covering both countries.', 'plan-patrimonial'),
];
// Contract checklists: they only ask what the contract says; the lawyer judges whether it is fair.
const leaseCheck = [
  q('partes', '¿El contrato identifica a las dos partes con nombre completo y cédula o pasaporte?', 'Does the contract identify both parties by full name and ID or passport?', 'Pida que se completen los datos de las partes; sin ellos es difícil reclamar después.', 'Ask for the parties’ details to be completed; without them it is hard to claim later.', 'alquiler'),
  q('inmueble', '¿Describe el inmueble con su dirección y lo que incluye (muebles, parqueo, electrodomésticos)?', 'Does it describe the property with its address and what is included (furniture, parking, appliances)?', 'Añada la descripción y un inventario firmado por los dos.', 'Add the description and an inventory signed by both.', 'alquiler'),
  q('monto', '¿Dice el monto del alquiler, la moneda, el día de pago y cómo se paga?', 'Does it state the rent, the currency, the payment day and how to pay?', 'Precise monto, moneda, fecha y forma de pago por escrito.', 'Set out amount, currency, date and method of payment in writing.', 'alquiler'),
  q('deposito', '¿Dice cuánto es el depósito y en qué condiciones se devuelve?', 'Does it say how much the deposit is and on what terms it is returned?', 'Escriba el monto del depósito y cuándo y cómo se devuelve.', 'Write down the deposit amount and when and how it is returned.', 'registro-alquiler'),
  q('duracion', '¿Dice cuánto dura y qué pasa al terminar: renovación, aviso y entrega?', 'Does it say how long it lasts and what happens at the end: renewal, notice and handover?', 'Fije la duración, el aviso para no renovar y cómo se entrega el inmueble.', 'Set the term, the notice to end it and how the property is handed back.', 'alquiler-gestion'),
  q('aumento', '¿Dice si el alquiler puede subir, cuándo y cuánto?', 'Does it say whether the rent can go up, when and by how much?', 'Acuerde por escrito cómo y cuándo se ajusta el alquiler.', 'Agree in writing how and when the rent is adjusted.', 'alquiler'),
  q('reparaciones', '¿Está claro quién paga cada tipo de reparación y los servicios (luz, agua, mantenimiento)?', 'Is it clear who pays for each kind of repair and for utilities (power, water, maintenance)?', 'Reparta por escrito reparaciones y servicios.', 'Split repairs and utilities in writing.', 'alquiler'),
  q('atraso', '¿Las penalidades por atraso o por salir antes tienen un monto claro?', 'Do the penalties for late payment or leaving early have a clear amount?', 'Pida montos concretos; una penalidad abierta se presta a abusos.', 'Ask for concrete amounts; an open-ended penalty invites abuse.', 'alquiler'),
  q('fiador', '¿Hay un fiador?', 'Is there a guarantor?'),
  q('fiador-claro', '¿Está claro hasta dónde responde el fiador y por cuánto tiempo?', 'Is it clear how far the guarantor is liable and for how long?', 'Limite la fianza en monto y tiempo.', 'Limit the guarantee in amount and time.', 'fiador-alquiler', 'fiador'),
  q('registro', '¿Se registró el contrato y se depositó la garantía en el Banco Agrícola?', 'Was the contract registered and the deposit lodged with Banco Agrícola?', 'Regístrelo y deposite la garantía; es lo que protege a las dos partes si hay conflicto.', 'Register it and lodge the deposit; that is what protects both sides in a dispute.', 'registro-alquiler'),
];
const jobContractCheck = [
  q('escrito', '¿Tiene el contrato por escrito y una copia firmada para usted?', 'Do you have the contract in writing and a signed copy of your own?', 'Pida una copia firmada; es su mejor prueba.', 'Ask for a signed copy; it is your best evidence.', 'laboral'),
  q('puesto', '¿Dice el puesto, las tareas y el lugar de trabajo?', 'Does it state the job, the duties and the place of work?', 'Describa el puesto y el lugar; evita cambios unilaterales.', 'Describe the job and place; it prevents one-sided changes.', 'laboral'),
  q('salario', '¿Dice el salario, cada cuánto se paga y cómo?', 'Does it state the salary, how often it is paid and how?', 'Escriba salario, periodicidad y forma de pago.', 'Write down the salary, pay period and method.', 'laboral'),
  q('jornada', '¿Dice el horario y los días de trabajo?', 'Does it state the working hours and days?', 'Fije horario y días; lo que exceda se paga como horas extra.', 'Set the hours and days; anything beyond is paid as overtime.', 'laboral'),
  q('duracion', '¿Dice si es por tiempo indefinido, por tiempo fijo o para una obra concreta?', 'Does it say whether it is open-ended, fixed-term or for a specific job?', 'Aclare el tipo de contrato; de él dependen sus derechos al terminar.', 'Clarify the type of contract; your rights at the end depend on it.', 'laboral'),
  q('tss', '¿Le inscribieron en la Seguridad Social (TSS)?', 'Were you registered with Social Security (TSS)?', 'Pida su inscripción en la TSS; cubre salud, pensión y riesgos laborales.', 'Ask to be registered with the TSS; it covers health, pension and work accidents.', 'despido-revision'),
  q('renuncias', '¿El contrato está libre de cláusulas en las que usted renuncia por adelantado a prestaciones o derechos?', 'Is the contract free of clauses where you waive severance or rights in advance?', 'Pida que se quiten; un abogado le dice si esa cláusula tiene efecto.', 'Ask for them to be removed; a lawyer can tell you whether such a clause has any effect.', 'despido-revision'),
  q('firmado-blanco', '¿Está seguro de que no firmó documentos en blanco ni una renuncia sin fecha?', 'Are you sure you did not sign blank documents or an undated resignation?', 'Si lo hizo, hable con un abogado cuanto antes.', 'If you did, speak to a lawyer as soon as possible.', 'despido-revision'),
];

// ---------- letters ----------
// Plain letters people write themselves. The text is in Spanish because that is how it is handed over in the
// country. Nothing typed is stored; the letter is built from the query and shown once.
const LETTERS = {
  renuncia: {
    name: b('Carta de renuncia', 'Resignation letter'),
    fields: [['nombre', b('Su nombre completo', 'Your full name')], ['cedula', b('Su cédula', 'Your ID number')], ['empresa', b('Nombre de la empresa', 'Company name')], ['puesto', b('Su puesto', 'Your job')], ['ultimo', b('Último día de trabajo', 'Last working day'), 'date'], ['ciudad', b('Ciudad', 'City')]],
    body: (v, d) => [`${v.ciudad}, ${d(new Date().toISOString().slice(0, 10))}`, `Señores\n${v.empresa}`, 'Asunto: Renuncia', `Por medio de la presente, yo, ${v.nombre}, portador(a) de la cédula ${v.cedula}, comunico mi renuncia voluntaria al puesto de ${v.puesto} en ${v.empresa}. Mi último día de trabajo será el ${d(v.ultimo)}.`, 'Agradezco la oportunidad y les solicito que me indiquen la fecha de pago de los derechos que me correspondan al terminar la relación de trabajo.', 'Atentamente,', `\n\n_____________________________\n${v.nombre}\nCédula ${v.cedula}`],
    tip: b('Quien renuncia también debe dar preaviso: 7, 14 o 28 días según el tiempo trabajado; si no lo da, debe su equivalente en salario (arts. 75, 76 y 79 del Código de Trabajo). Entregue dos copias y pida que le firmen una como recibida.', 'A worker who resigns must also give notice: 7, 14 or 28 days depending on time worked; without it, they owe the equivalent in salary (Labour Code arts. 75, 76 and 79). Hand over two copies and ask them to sign one as received.'),
    next: { href: '/herramientas/prestaciones-laborales', label: b('Calcular lo que me corresponde', 'Work out what I am owed') },
  },
  alquiler: {
    name: b('Carta de cobro amistoso de alquiler', 'Friendly rent demand letter'),
    fields: [['propietario', b('Nombre del propietario', 'Landlord’s name')], ['inquilino', b('Nombre del inquilino', 'Tenant’s name')], ['direccion', b('Dirección del inmueble', 'Property address')], ['meses', b('Meses que debe (ej.: octubre y noviembre)', 'Months owed (e.g. October and November)')], ['monto', b('Monto total adeudado (RD$)', 'Total owed (RD$)'), 'money'], ['plazo', b('Días para pagar', 'Days to pay'), 'days'], ['ciudad', b('Ciudad', 'City')]],
    body: (v, d) => [`${v.ciudad}, ${d(new Date().toISOString().slice(0, 10))}`, `Señor(a)\n${v.inquilino}\n${v.direccion}`, 'Asunto: Alquileres pendientes', `Le escribo como propietario(a) del inmueble ubicado en ${v.direccion}, que usted ocupa en alquiler. A la fecha, según mis registros, están pendientes de pago los alquileres de ${v.meses}, por un total de RD$${v.monto}.`, `Le pido amablemente que regularice el pago dentro de los próximos ${v.plazo} días. Si ya pagó, le agradezco que me envíe el comprobante para corregir mis registros. Si está pasando por una dificultad, le invito a conversar para acordar una forma de pago.`, 'Atentamente,', `\n\n_____________________________\n${v.propietario}`],
    tip: b('Entréguela con acuse de recibo o envíela por un medio que deje constancia. Si no paga, el siguiente paso es la intimación formal.', 'Deliver it with proof of receipt or send it in a way that leaves a record. If the rent is still unpaid, the next step is a formal notice.'),
    next: { href: '/servicios/desalojo', label: b('Ver el servicio de cobro y desalojo', 'See the collection and eviction service') },
  },
  regalia: {
    name: b('Carta para reclamar el salario de Navidad', 'Letter to claim the Christmas salary'),
    fields: [['nombre', b('Su nombre completo', 'Your full name')], ['cedula', b('Su cédula', 'Your ID number')], ['empresa', b('Nombre de la empresa', 'Company name')], ['anio', b('Año', 'Year'), 'year'], ['monto', b('Monto que le corresponde (RD$)', 'Amount owed (RD$)'), 'money'], ['ciudad', b('Ciudad', 'City')]],
    body: (v, d) => [`${v.ciudad}, ${d(new Date().toISOString().slice(0, 10))}`, `Señores\n${v.empresa}`, `Asunto: Salario de Navidad ${v.anio}`, `Yo, ${v.nombre}, portador(a) de la cédula ${v.cedula}, les solicito el pago de mi salario de Navidad correspondiente al año ${v.anio}, que según mi cálculo asciende a RD$${v.monto}.`, 'El artículo 219 del Código de Trabajo establece que este salario debe pagarse a más tardar el 20 de diciembre. Les agradeceré que me indiquen la fecha en que será pagado.', 'Atentamente,', `\n\n_____________________________\n${v.nombre}\nCédula ${v.cedula}`],
    tip: b('Guarde una copia firmada como recibida. Si no le pagan, un abogado puede reclamarlo por usted.', 'Keep a copy signed as received. If they do not pay, a lawyer can claim it for you.'),
    next: { href: '/herramientas/salario-de-navidad', label: b('Calcular cuánto me toca', 'Work out how much I am owed') },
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

// ---------- vacation and notice (Código de Trabajo arts. 75-79, 177-180) ----------
// Vacation: 14 working days a year from 1 to 5 years of service, 18 from 5 years; under a year, only after more
// than 5 months, on the scale below. Notice (art. 76): 7, 14 or 28 days; owed by whichever side ends the
// contract without cause (art. 75); whoever skips it pays its value (art. 79). Daily salary: monthly / 23.83.
function vacationNotice({ salario, inicio, fin }) {
  const s = require('./format').parseAmount(salario);
  const a = isoDate(inicio), z = isoDate(fin) || new Date().toISOString().slice(0, 10);
  if (!Number.isFinite(s) || s <= 0 || s > 1e8 || !a || z <= a) return null;
  const A = new Date(`${a}T00:00:00Z`), Z = new Date(`${z}T00:00:00Z`);
  let months = (Z.getUTCFullYear() - A.getUTCFullYear()) * 12 + Z.getUTCMonth() - A.getUTCMonth();
  if (Z.getUTCDate() < A.getUTCDate()) months--;
  const years = Math.floor(months / 12), daily = s / DAYS_PER_MONTH, r = (n) => Math.round(n * 100) / 100;
  const scale = [0, 0, 0, 0, 0, 6, 7, 8, 9, 10, 11, 12];
  const vacDays = years >= 5 ? 18 : years >= 1 ? 14 : scale[Math.min(months, 11)];
  const noticeDays = months >= 12 ? 28 : months >= 6 ? 14 : months >= 3 ? 7 : 0;
  return { months, years, rest: months % 12, daily: r(daily), vacDays, vacFull: years >= 1, vacValue: r(vacDays * daily), noticeDays, noticeValue: r(noticeDays * daily), z };
}

// ---------- deadlines to claim ----------
// Labour: arts. 701-704 (counted from the day after the contract ends, or the event); civil: arts. 2262, 2271, 2272.
const DEADLINES = [
  { id: 'despido', months: 2, art: b('Código de Trabajo, art. 702', 'Labour Code, art. 702'), name: b('Me despidieron, renuncié por una falta del empleador o me desahuciaron', 'I was dismissed, quit because of the employer’s fault, or was let go without cause'), from: b('el día siguiente a la terminación del contrato', 'the day after the contract ended'), service: 'prestaciones-reclamo' },
  { id: 'horas-extra', months: 1, art: b('Código de Trabajo, art. 701', 'Labour Code, art. 701'), name: b('Me deben horas extra', 'I am owed overtime'), from: b('el día en que trabajó esas horas', 'the day those hours were worked'), service: 'prestaciones-reclamo' },
  { id: 'laboral-otro', months: 3, art: b('Código de Trabajo, art. 703', 'Labour Code, art. 703'), name: b('Otro reclamo de mi trabajo (vacaciones, regalía, salarios)', 'Another work claim (vacation, Christmas pay, wages)'), from: b('el día siguiente a la terminación del contrato', 'the day after the contract ended'), service: 'prestaciones-reclamo' },
  { id: 'accidente', months: 6, art: b('Código Civil, art. 2271', 'Civil Code, art. 2271'), name: b('Un accidente o daño por descuido de otro (tránsito, caída, negligencia)', 'An accident or harm through someone’s carelessness (traffic, fall, negligence)'), from: b('el día en que ocurrió el daño', 'the day the harm happened'), service: 'accidente-transito' },
  { id: 'dano-intencional', months: 12, art: b('Código Civil, art. 2272', 'Civil Code, art. 2272'), name: b('Un daño causado a propósito', 'Harm caused on purpose'), from: b('el día en que ocurrió el daño', 'the day the harm happened'), service: 'accidente-transito' },
  { id: 'civil', months: 240, art: b('Código Civil, art. 2262', 'Civil Code, art. 2262'), name: b('Otra acción civil (regla general)', 'Another civil action (general rule)'), from: b('el día en que nació el derecho a reclamar', 'the day the right to claim arose'), service: 'demanda-civil' },
];
function deadlineFor(id, fecha, today) {
  const d = DEADLINES.find((x) => x.id === id), start = isoDate(fecha);
  if (!d || !start) return null;
  const S = new Date(`${start}T00:00:00Z`);
  if (/^(despido|laboral-otro)$/.test(id)) S.setUTCDate(S.getUTCDate() + 1);
  const E = new Date(S); E.setUTCMonth(E.getUTCMonth() + d.months);
  const end = E.toISOString().slice(0, 10);
  const left = Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 864e5);
  return { d, start, end, left };
}

// ---------- child support (Ley 136-03) ----------
const SUPPORT_CASES = [
  { id: 'pedir', name: b('Quiero pedir la pensión por primera vez', 'I want to ask for support for the first time'), service: 'hijos' },
  { id: 'no-paga', name: b('Ya hay pensión, pero no me pagan', 'Support is set, but it is not being paid'), service: 'hijos' },
  { id: 'cambiar', name: b('Quiero que suba o baje el monto', 'I want the amount raised or lowered'), service: 'revision-pension' },
  { id: 'exterior', name: b('El otro padre o madre vive en otro país', 'The other parent lives abroad'), service: 'pension-exterior' },
  { id: 'demandado', name: b('Me demandaron o me citaron por pensión', 'I was sued or summoned over child support'), service: 'defensa-pension' },
];

// ---------- who inherits (Código Civil) ----------
// Order (art. 731): descendants, then ascendants, then collaterals. All children equal (Constitution art. 55.9).
// Free share for a will or gifts (art. 913): 1/2 with one child, 1/3 with two, 1/4 with three or more.
// The surviving spouse's share is unsettled since TC/0267/23 struck down art. 767: never computed here.
function heirs({ hijos, padres, hermanos, casado, testamento }) {
  const n = Math.max(0, Math.min(30, parseInt(hijos, 10) || 0));
  const group = n ? 'hijos' : padres === 'si' ? 'padres' : hermanos === 'si' ? 'hermanos' : 'otros';
  const free = n ? (n === 1 ? '1/2' : n === 2 ? '1/3' : '1/4') : null;
  return { n, group, perChild: n ? `1/${n}` : null, free, married: casado === 'si', will: testamento === 'si' };
}

// ---------- state procedures (official pages, checked 15 Dec 2026) ----------
const PROCEDURES = [
  { id: 'pasaporte', name: b('Renovar el pasaporte (adulto)', 'Renew a passport (adult)'), office: b('Dirección General de Pasaportes', 'Passport Office (DGP)'), url: 'https://pasaportes.gob.do/servicios/renovacion-de-pasaporte-para-adultos-por-vencimiento/',
    fee: b('RD$6,700 (pasaporte electrónico, 10 años). Servicio urgente: RD$4,000 más.', 'RD$6,700 (electronic passport, 10 years). Urgent service: RD$4,000 extra.'),
    needs: [b('Acta de nacimiento original con código QR, y copia', 'Original birth certificate with QR code, and a copy'), b('Cédula vigente original, y copia', 'Valid original ID card, and a copy'), b('El pasaporte vencido o con un año o menos de vigencia', 'The expired passport, or one with a year or less left'), b('La cita impresa', 'The printed appointment'), b('La foto: se toma en la oficina o se sube en línea', 'The photo: taken at the office or uploaded online')] },
  { id: 'acta', name: b('Acta de nacimiento, matrimonio o defunción', 'Birth, marriage or death certificate'), office: b('Junta Central Electoral (JCE)', 'Central Electoral Board (JCE)'), url: 'https://jce.gob.do/Servicios-y-Requisitos-Registro-Civil',
    fee: b('RD$600 por acta. Las boletas para la escuela y para la cédula no tienen costo.', 'RD$600 per certificate. Copies for school and for the ID card are free.'),
    needs: [b('Desde el 1 de julio de 2025 hay un solo formato: ya no existen el «extracto» ni la «inextensa» (Resolución 9-2025 de la JCE).', 'Since 1 July 2025 there is a single format: the “extracto” and “inextensa” no longer exist (JCE Resolution 9-2025).'), b('Las actas anteriores con código QR siguen siendo válidas.', 'Older certificates with a QR code remain valid.')] },
  { id: 'cedula', name: b('Renovar la cédula (cédula nueva)', 'Renew the ID card (new cédula)'), office: b('Junta Central Electoral (JCE)', 'Central Electoral Board (JCE)'), url: 'https://nuevacedula.jce.gob.do/conoce-tu-cedula/servicios-y-requisitos',
    fee: b('Gratis.', 'Free.'),
    needs: [b('Su cédula actual o vencida, o su número de cédula', 'Your current or expired ID card, or its number'), b('Documentos de soporte solo si cambia datos (estado civil, dirección)', 'Supporting documents only if you change details (marital status, address)'), b('En el país, el plazo vence el 31 de marzo de 2027, sin prórroga. En el exterior, hasta enero de 2028, con cita.', 'In the country, the deadline is 31 March 2027, with no extension. Abroad, until January 2028, by appointment.')] },
  { id: 'apostilla', name: b('Apostillar un documento dominicano', 'Apostille a Dominican document'), office: b('Ministerio de Relaciones Exteriores (MIREX)', 'Ministry of Foreign Affairs (MIREX)'), url: 'https://servicios360.mirex.gob.do/apostillas-legalizaciones/',
    fee: b('RD$620 por documento según la guía de usuario de MIREX; confirme la tarifa vigente en el enlace oficial.', 'RD$620 per document according to the MIREX user guide; confirm the current fee at the official link.'),
    needs: [b('El documento original emitido en el país', 'The original document issued in the country'), b('Sentencias, actos notariales y certificados de antecedentes se legalizan antes en la Procuraduría General de la República', 'Judgments, notarial acts and police certificates are first legalized at the Attorney General’s Office (PGR)'), b('En línea tarda unas 24 horas laborables; en persona, de minutos a dos horas', 'Online it takes about 24 working hours; in person, minutes to two hours')] },
];

function runCheck(questions, answers) {
  const asked = questions.filter((x) => !x.onlyIf || answers[x.onlyIf] === 'si');
  if (!asked.every((x) => ['si', 'no', 'ns'].includes(answers[x.id]))) return null;
  const scored = asked.filter((x) => x.service);
  const gaps = scored.filter((x) => answers[x.id] !== 'si');
  return { gaps, total: scored.length, ok: scored.length - gaps.length };
}

const bylawsCheck = [
  q('varios', '¿La empresa tiene más de un socio?', 'Does the company have more than one partner?'),
  q('actualizados', '¿Los estatutos reflejan los socios, el capital y los gerentes actuales?', 'Do the bylaws reflect the current partners, capital and managers?', 'Actualice los estatutos y registre el cambio.', 'Update the bylaws and file the change.', 'modificacion'),
  q('objeto', '¿El objeto social cubre todo lo que la empresa hace hoy?', 'Does the corporate purpose cover everything the company does today?', 'Amplíe el objeto social para cubrir sus actividades reales.', 'Extend the corporate purpose to cover your actual activities.', 'modificacion'),
  q('firma', '¿Está claro quién puede firmar y hasta qué monto?', 'Is it clear who can sign and up to what amount?', 'Defina poderes y límites de firma de los gerentes.', 'Define managers’ signing powers and limits.', 'modificacion'),
  q('acuerdo', '¿Los socios firmaron un acuerdo aparte de los estatutos?', 'Have the partners signed an agreement besides the bylaws?', 'Firme un acuerdo de socios.', 'Sign a partner agreement.', 'acuerdo-socios', 'varios'),
  q('salida', '¿Está previsto qué pasa si un socio quiere salir, fallece o se divorcia?', 'Is it settled what happens if a partner wants out, dies or divorces?', 'Regule la salida, el fallecimiento y la valoración de las cuotas.', 'Regulate exit, death and valuation of the quotas.', 'acuerdo-socios', 'varios'),
  q('bloqueo', '¿Hay un mecanismo para resolver empates o desacuerdos graves?', 'Is there a mechanism to resolve deadlocks or serious disagreements?', 'Pacte un mecanismo de desbloqueo y de solución de disputas.', 'Agree a deadlock and dispute resolution mechanism.', 'acuerdo-socios', 'varios'),
  q('dividendos', '¿Hay reglas sobre reparto de utilidades y aportes adicionales?', 'Are there rules on profit distribution and additional contributions?', 'Fije reglas de dividendos y de nuevos aportes.', 'Set rules on dividends and new contributions.', 'acuerdo-socios', 'varios'),
  q('competencia', '¿Los socios y gerentes tienen deberes de confidencialidad y no competencia por escrito?', 'Do partners and managers have written confidentiality and non-compete duties?', 'Incorpore confidencialidad y no competencia.', 'Add confidentiality and non-compete duties.', 'acuerdo-socios'),
];
const formalitiesCheck = [
  q('cuenta', '¿La empresa tiene cuenta bancaria propia y no se mezcla con sus gastos personales?', 'Does the company have its own bank account, unmixed with your personal spending?', 'Separe las cuentas; mezclar fondos debilita la responsabilidad limitada.', 'Separate the accounts; mixing funds weakens limited liability.', 'fiscal'),
  q('nombre', '¿Los contratos y facturas se firman a nombre de la empresa, con su RNC?', 'Are contracts and invoices signed in the company’s name, with its RNC?', 'Contrate siempre a nombre de la sociedad.', 'Always contract in the company’s name.', 'contrato'),
  q('asamblea', '¿Celebra la asamblea anual que aprueba las cuentas?', 'Do you hold the annual meeting that approves the accounts?', 'Celebre y registre la asamblea ordinaria anual.', 'Hold and file the annual ordinary meeting.', 'actas'),
  q('decisiones', '¿Las decisiones importantes (préstamos, ventas de activos, nuevos gerentes) constan en actas?', 'Are major decisions (loans, asset sales, new managers) recorded in minutes?', 'Documente las decisiones en actas.', 'Record decisions in minutes.', 'actas'),
  q('libros', '¿Tiene libro de actas y registro de socios al día?', 'Are your minute book and partner register up to date?', 'Ponga al día los libros societarios.', 'Bring the corporate books up to date.', 'libros'),
  q('registro', '¿El Registro Mercantil está vigente y con los datos actuales?', 'Is the Mercantile Registry certificate current and accurate?', 'Renueve o actualice el Registro Mercantil.', 'Renew or update the Mercantile Registry.', 'cumplimiento'),
  q('beneficiario', '¿Declaró el beneficiario final?', 'Have you declared the beneficial owner?', 'Presente la declaración de beneficiario final.', 'File the beneficial owner declaration.', 'beneficiario-final'),
  q('prestamos', '¿Los préstamos entre la empresa y sus socios están por escrito?', 'Are loans between the company and its partners in writing?', 'Documente los préstamos con socios.', 'Document loans with partners.', 'pagare'),
];
const employerCheck = [
  q('rnc', '¿La empresa o el negocio tiene RNC activo?', 'Does the company or business have an active RNC?', 'Obtenga el RNC antes de contratar.', 'Get the RNC before hiring.', 'rnc'),
  q('tss', '¿Está inscrito como empleador en la Tesorería de la Seguridad Social (TSS)?', 'Are you registered as an employer with the Social Security Treasury (TSS)?', 'Inscríbase en la TSS y registre a cada trabajador desde su ingreso.', 'Register with TSS and enrol each worker from the start date.', 'empleador'),
  q('mt', '¿Está registrado en el Ministerio de Trabajo y presenta la planilla de personal fijo?', 'Are you registered with the Ministry of Labour and filing the permanent staff roster?', 'Regístrese en el Ministerio de Trabajo y presente sus planillas.', 'Register with the Ministry of Labour and file your rosters.', 'empleador'),
  q('retenciones', '¿Declara y paga cada mes las retenciones de impuesto sobre la renta de sus empleados?', 'Do you file and pay employee income tax withholdings every month?', 'Presente la declaración mensual de retenciones de asalariados.', 'File the monthly employee withholding return.', 'fiscal'),
  q('contratos', '¿Cada empleado tiene contrato escrito?', 'Does each employee have a written contract?', 'Firme contratos de trabajo escritos.', 'Sign written employment contracts.', 'laboral'),
  q('independientes', '¿Sus contratistas independientes realmente lo son (sin horario ni subordinación)?', 'Are your independent contractors truly independent (no schedule or subordination)?', 'Revise si sus contratistas deben ser empleados.', 'Review whether your contractors should be employees.', 'laboral'),
  q('extranjeros', '¿Respeta la proporción de trabajadores dominicanos y los permisos de los extranjeros?', 'Do you respect the ratio of Dominican workers and foreigners’ work permits?', 'Revise la proporción de nacionales y los permisos de trabajo.', 'Review the nationals ratio and work permits.', 'permiso-trabajo'),
  q('reglamento', '¿Tiene reglamento interno y políticas de personal?', 'Do you have internal rules and staff policies?', 'Adopte un reglamento interno y políticas.', 'Adopt internal rules and policies.', 'politicas-empresa'),
  q('navidad', '¿Tiene presupuestados el salario de Navidad, las vacaciones y la participación en los beneficios?', 'Have you budgeted Christmas salary, vacation and profit sharing?', 'Planifique los pagos anuales obligatorios.', 'Plan for the mandatory yearly payments.', 'auditoria-laboral'),
];
const booksCheck = [
  q('contador', '¿Un contador registra sus operaciones al menos una vez al mes?', 'Does an accountant record your transactions at least monthly?', 'Contrate a un contador; nosotros revisamos que sus declaraciones estén en regla.', 'Engage a monthly bookkeeping service.', 'fiscal'),
  q('ncf', '¿Todas sus ventas se facturan con comprobante fiscal?', 'Are all your sales invoiced with a tax receipt (NCF)?', 'Emita comprobantes fiscales en todas sus ventas.', 'Issue tax receipts for all sales.', 'ncf'),
  q('gastos', '¿Pide comprobante fiscal válido por sus compras y gastos?', 'Do you ask for a valid tax receipt for purchases and expenses?', 'Exija comprobantes válidos; sin ellos el gasto no es deducible.', 'Require valid receipts; without them the expense is not deductible.', 'fiscal'),
  q('itbis', '¿Presenta el ITBIS y los reportes de compras y ventas cada mes, aun sin operaciones?', 'Do you file ITBIS and the purchase and sales reports monthly, even with no activity?', 'Póngase al día con sus declaraciones mensuales.', 'Catch up on your monthly returns.', 'regularizacion'),
  q('anual', '¿Presentó la declaración jurada anual de renta del último año?', 'Did you file last year’s annual income tax return?', 'Presente la declaración anual pendiente.', 'File the pending annual return.', 'fiscal'),
  q('conciliacion', '¿Concilia sus cuentas bancarias con la contabilidad?', 'Do you reconcile bank accounts against the books?', 'Concilie sus cuentas cada mes.', 'Reconcile your accounts monthly.', 'fiscal'),
  q('deudas', '¿Está libre de deudas, multas o acuerdos de pago atrasados con la DGII?', 'Are you free of debts, fines or overdue payment plans with DGII?', 'Regularice sus deudas con la DGII.', 'Regularize your DGII debts.', 'fiscal'),
  q('respaldo', '¿Conserva facturas y soportes de forma ordenada por el plazo legal?', 'Do you keep invoices and supporting documents in order for the legal period?', 'Organice y conserve sus soportes contables.', 'Organize and keep your accounting records.', 'fiscal'),
];

// ---------- compliance calendar ----------
const c = (whenEs, whenEn, es, en, who, service) => ({ when: b(whenEs, whenEn), text: b(es, en), who, service });
const calendar = [
  { title: b('Cada mes', 'Every month'), items: [
    c('Primeros días hábiles', 'First business days', 'Pago de las cotizaciones de seguridad social de sus empleados.', 'Payment of your employees’ social security contributions.', 'TSS', 'empleador'),
    c('Día 10', '10th', 'Retenciones a asalariados (IR-3) y otras retenciones (IR-17).', 'Employee withholdings (IR-3) and other withholdings (IR-17).', 'DGII', 'fiscal'),
    c('Día 15', '15th', 'Reportes de compras y ventas (formatos 606 y 607) y anticipos del impuesto sobre la renta.', 'Purchase and sales reports (formats 606 and 607) and income tax advance payments.', 'DGII', 'fiscal'),
    c('Día 20', '20th', 'Declaración y pago del ITBIS (IT-1), aunque no haya tenido operaciones.', 'ITBIS return and payment (IT-1), even with no activity.', 'DGII', 'fiscal'),
  ] },
  { title: b('Cada año', 'Every year'), items: [
    c('Enero', 'January', 'Planilla de personal fijo ante el Ministerio de Trabajo.', 'Permanent staff roster filed with the Ministry of Labour.', 'MT', 'empleador'),
    c('Hasta el 31 de marzo', 'By 31 March', 'Declaración jurada de renta de personas físicas (IR-1).', 'Individual income tax return (IR-1).', 'DGII', 'impuestos-personales'),
    c('120 días tras el cierre fiscal', '120 days after fiscal year end', 'Declaración jurada de renta de sociedades (IR-2), impuesto a los activos y asamblea ordinaria anual que aprueba las cuentas.', 'Corporate income tax return (IR-2), asset tax and the annual ordinary meeting approving the accounts.', 'DGII', 'actas'),
    c('90 a 120 días tras el cierre fiscal', '90 to 120 days after fiscal year end', 'Pago de la participación de los trabajadores en los beneficios, si hubo utilidades.', 'Payment of employee profit sharing, if there were profits.', 'MT', 'auditoria-laboral'),
    c('Hasta el 20 de diciembre', 'By 20 December', 'Pago del salario de Navidad.', 'Payment of the Christmas salary.', 'MT', 'auditoria-laboral'),
    c('Con la declaración anual', 'With the annual return', 'Actualización de la declaración de beneficiario final.', 'Update of the beneficial owner declaration.', 'DGII', 'beneficiario-final'),
  ] },
  { title: b('Cada varios años', 'Every few years'), items: [
    c('Cada 2 años', 'Every 2 years', 'Renovación del Registro Mercantil en la Cámara de Comercio.', 'Renewal of the Mercantile Registry at the Chamber of Commerce.', 'CCP', 'cumplimiento'),
    c('Cada 10 años', 'Every 10 years', 'Renovación de marcas y nombres comerciales en ONAPI.', 'Renewal of trademarks and trade names at ONAPI.', 'ONAPI', 'marca-gestion'),
  ] },
];
const AGENCIES = {
  TSS: b('Tesorería de la Seguridad Social', 'Social Security Treasury'),
  DGII: b('Dirección General de Impuestos Internos (impuestos)', 'Tax administration (Dirección General de Impuestos Internos)'),
  MT: b('Ministerio de Trabajo', 'Ministry of Labour'),
  CCP: b('Cámara de Comercio y Producción (Registro Mercantil)', 'Chamber of Commerce (Mercantile Registry)'),
  ONAPI: b('Oficina Nacional de la Propiedad Industrial (marcas y nombres)', 'National Industrial Property Office (trademarks and names)'),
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
  if (!Number.isFinite(s) || s <= 0) errors.push({ field: 'salario', es: 'No pudimos leer el salario. Escriba solo el monto mensual, por ejemplo 45,000 o RD$45,000.00.', en: 'We could not read the salary. Enter just the monthly amount, for example 45,000 or RD$45,000.00.' });
  else if (s > 1e8) errors.push({ field: 'salario', es: 'El salario es demasiado alto para esta calculadora. Revise que sea el monto de un mes.', en: 'The salary is too high for this calculator. Check that it is the amount for one month.' });
  const a = isoDate(inicio), z = isoDate(fin);
  if (!a) errors.push({ field: 'inicio', es: 'Indique la fecha de ingreso (día, mes y año), por ejemplo 10/01/2023.', en: 'Enter the start date (day, month and year), for example 10/01/2023.' });
  if (!z) errors.push({ field: 'fin', es: 'Indique la fecha de salida (día, mes y año), por ejemplo 15/03/2026.', en: 'Enter the end date (day, month and year), for example 15/03/2026.' });
  if (a && z && z <= a) errors.push({ field: 'fin', es: 'La fecha de salida debe ser posterior a la de ingreso. Revise que no estén invertidas.', en: 'The end date must be after the start date. Check they are not swapped.' });
  return errors;
}
function severance({ salario, inicio, fin, causa }) {
  const s = require('./format').parseAmount(salario);
  inicio = isoDate(inicio); fin = isoDate(fin);
  const a = new Date(`${inicio}T00:00:00Z`), z = new Date(`${fin}T00:00:00Z`);
  if (!Number.isFinite(s) || s <= 0 || s > 1e8 || Number.isNaN(a.getTime()) || Number.isNaN(z.getTime()) || z <= a) return null;
  let months = (z.getUTCFullYear() - a.getUTCFullYear()) * 12 + z.getUTCMonth() - a.getUTCMonth();
  if (z.getUTCDate() < a.getUTCDate()) months--;
  const years = Math.floor(months / 12), rest = months % 12;
  const daily = s / DAYS_PER_MONTH;
  const withIndemnity = causa === 'desahucio' || causa === 'dimision';
  const partial = (m) => (m >= 6 ? 13 : m >= 3 ? 6 : 0);
  const preavisoDays = !withIndemnity ? 0 : months >= 12 ? 28 : months >= 6 ? 14 : months >= 3 ? 7 : 0;
  const cesantiaDays = !withIndemnity ? 0 : years >= 1 ? years * (years >= 5 ? 23 : 21) + partial(rest) : partial(months);
  const vacScale = [0, 0, 0, 0, 0, 6, 7, 8, 9, 10, 11, 12];
  const vacDays = years >= 1 ? (rest >= 5 ? vacScale[rest] : 0) : vacScale[Math.min(months, 11)];
  const monthsThisYear = Math.min(z.getUTCMonth() + z.getUTCDate() / 30, months + 1);
  const r = (n) => Math.round(n * 100) / 100;
  const items = [
    { key: 'preaviso', days: preavisoDays, amount: r(preavisoDays * daily) },
    { key: 'cesantia', days: cesantiaDays, amount: r(cesantiaDays * daily) },
    { key: 'vacaciones', days: vacDays, amount: r(vacDays * daily) },
    { key: 'navidad', days: null, amount: r((s * monthsThisYear) / 12) },
  ];
  return { years, rest, daily: r(daily), items, total: r(items.reduce((t, i) => t + i.amount, 0)), fullVacation: years >= 1 ? (years >= 5 ? 18 : 14) : 0 };
}

// ---------- Christmas salary (Código de Trabajo, arts. 219-222) ----------
// Art. 219: one twelfth of the ordinary salary earned in the calendar year, paid by 20 December, capped at five
// minimum salaries; due pro rata when the contract ends earlier (art. 220). Ordinary salary: no overtime.
function christmasErrors({ salario, inicio, fin }) {
  const errors = [];
  const v = require('./format').parseAmount(salario);
  if (!Number.isFinite(v) || v <= 0) errors.push({ field: 'salario', es: 'No pudimos leer el salario. Escriba solo el monto mensual, por ejemplo 30,000.', en: 'We could not read the salary. Enter just the monthly amount, for example 30,000.' });
  else if (v > 1e8) errors.push({ field: 'salario', es: 'Revise que sea el salario de un mes.', en: 'Check that it is the salary for one month.' });
  if (inicio && !isoDate(inicio)) errors.push({ field: 'inicio', es: 'Escriba la fecha de ingreso como día/mes/año, por ejemplo 01/03/2026.', en: 'Enter the start date as day/month/year, for example 01/03/2026.' });
  if (fin && !isoDate(fin)) errors.push({ field: 'fin', es: 'Escriba la fecha de salida como día/mes/año, por ejemplo 30/09/2026.', en: 'Enter the end date as day/month/year, for example 30/09/2026.' });
  if (inicio && fin && isoDate(inicio) && isoDate(fin) && isoDate(fin) < isoDate(inicio)) errors.push({ field: 'fin', es: 'La salida debe ser después del ingreso.', en: 'The end date must be after the start date.' });
  return errors;
}
function christmas({ salario, inicio, fin }, year) {
  const v = require('./format').parseAmount(salario);
  if (!Number.isFinite(v) || v <= 0 || v > 1e8) return null;
  const y0 = `${year}-01-01`, y1 = `${year}-12-31`;
  const a = isoDate(inicio) > y0 ? isoDate(inicio) : y0;
  const z = isoDate(fin) && isoDate(fin) < y1 ? isoDate(fin) : y1;
  const day = (iso) => Date.parse(`${iso}T00:00:00Z`) / 864e5;
  const yearDays = day(y1) - day(y0) + 1;
  const worked = Math.max(0, Math.min(yearDays, day(z) - day(a) + 1));
  if (a > y1 || z < y0) return { amount: 0, months: 0, earned: 0, full: false, year, a, z };
  const months = Math.round((worked / yearDays) * 12 * 100) / 100;
  const r = (n) => Math.round(n * 100) / 100;
  const earned = r(v * months);
  return { amount: r(earned / 12), months, earned, full: worked >= yearDays, year, a, z, monthly: v, left: Boolean(isoDate(fin) && isoDate(fin) < y1) };
}

// ---------- property purchase costs ----------
// Transfer tax: 3% of the property's value (Ley 173-07 art. 7, amending Ley 288-04 art. 20), on the higher of the
// contract price and the DGII appraisal; the buyer pays it (DGII Normas 08-14 and 03-24).
const TRANSFER_RATE = 0.03;
function propertyErrors({ precio, tasacion }) {
  const errors = [], parse = require('./format').parseAmount;
  const p = parse(precio);
  if (!Number.isFinite(p) || p <= 0) errors.push({ field: 'precio', es: 'Escriba el precio de compra en pesos, por ejemplo 6,500,000.', en: 'Enter the purchase price in pesos, for example 6,500,000.' });
  else if (p > 1e11) errors.push({ field: 'precio', es: 'Revise el precio: parece demasiado alto.', en: 'Check the price: it looks too high.' });
  if (tasacion && !(parse(tasacion) > 0)) errors.push({ field: 'tasacion', es: 'Escriba la tasación en pesos, o deje el campo vacío si no la sabe.', en: 'Enter the appraisal in pesos, or leave it empty if you do not know it.' });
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
  { id: 'vender', name: b('Vender o comprar una casa, apartamento o solar', 'Sell or buy a house, apartment or plot'), services: ['compraventa', 'firma-desde-exterior'] },
  { id: 'herencia', name: b('Poner a mi nombre algo que heredé', 'Put an inheritance in my name'), services: ['traspaso-inmueble-heredado', 'poder'] },
  { id: 'divorcio', name: b('Divorciarme', 'Get divorced'), services: ['divorcio'] },
  { id: 'casarme', name: b('Casarme con alguien que está en el país', 'Marry someone who is in the DR'), services: ['matrimonio-por-poder'] },
  { id: 'hijos', name: b('Dar la nacionalidad dominicana a mis hijos nacidos fuera', 'Get Dominican nationality for my children born abroad'), services: ['nacionalidad-descendencia'] },
  { id: 'propiedad', name: b('Cuidar mi propiedad o cobrar el alquiler', 'Look after my property or collect the rent'), services: ['admin-propiedad', 'poder'] },
  { id: 'pension', name: b('Cobrar la pensión alimenticia de mis hijos', 'Collect child support'), services: ['pension-exterior'] },
  { id: 'documentos', name: b('Sacar o apostillar actas, títulos y documentos dominicanos', 'Get or apostille Dominican certificates and documents'), services: ['apostilla', 'copias-expedientes'] },
  { id: 'licencia', name: b('Renovar licencia o hacer gestiones del vehículo', 'Renew a licence or handle vehicle paperwork'), services: ['licencia-conducir'] },
  { id: 'cedula', name: b('Cédula o pasaporte dominicano', 'Dominican ID card or passport'), services: ['cedula-pasaporte'], inPerson: true },
  { id: 'testamento', name: b('Hacer o usar un testamento con bienes en el país', 'Make or use a will with property in the DR'), services: ['testamento-extranjero'] },
  { id: 'otro', name: b('Otra cosa', 'Something else'), services: ['consulta-inicial', 'poder'] },
];
// How a power signed before a notary abroad becomes valid here. The DR is party to the Hague Apostille Convention;
// Germany, Austria, Belgium and the Netherlands objected to its accession, so between them it still takes
// consular legalization (HCCH status table). Canada joined on 11 January 2024.
const ABROAD_COUNTRIES = [
  { id: 'us', name: b('Estados Unidos', 'United States'), way: 'apostille' },
  { id: 'pr', name: b('Puerto Rico', 'Puerto Rico'), way: 'apostille' },
  { id: 'es', name: b('España', 'Spain'), way: 'apostille' },
  { id: 'it', name: b('Italia', 'Italy'), way: 'apostille' },
  { id: 'fr', name: b('Francia', 'France'), way: 'apostille' },
  { id: 'ca', name: b('Canadá', 'Canada'), way: 'apostille' },
  { id: 'ch', name: b('Suiza', 'Switzerland'), way: 'apostille' },
  { id: 'de', name: b('Alemania', 'Germany'), way: 'legalize' },
  { id: 'at', name: b('Austria', 'Austria'), way: 'legalize' },
  { id: 'be', name: b('Bélgica', 'Belgium'), way: 'legalize' },
  { id: 'nl', name: b('Países Bajos', 'Netherlands'), way: 'legalize' },
  { id: 'otro', name: b('Otro país', 'Another country'), way: 'check' },
];

// ---------- overtime (Código de Trabajo, arts. 147 and 203) ----------
// Normal week: at most 44 hours (art. 147). Hours beyond it, up to 68 in the week, are paid at least 35% more;
// hours beyond 68, at least 100% more (art. 203). Hourly rate: daily salary (monthly / 23.83) / 8.
const WEEK_HOURS = 44, OVERTIME_CAP = 68;
function overtimeErrors({ salario, horas }) {
  const errors = [], s = require('./format').parseAmount(salario), h = Number(String(horas || '').replace(',', '.'));
  if (!Number.isFinite(s) || s <= 0) errors.push({ field: 'salario', es: 'Escriba el salario mensual, por ejemplo 30,000.', en: 'Enter the monthly salary, for example 30,000.' });
  else if (s > 1e8) errors.push({ field: 'salario', es: 'Revise que sea el salario de un mes.', en: 'Check that it is the salary for one month.' });
  if (!Number.isFinite(h) || h <= 0 || h > 168) errors.push({ field: 'horas', es: 'Escriba cuántas horas trabajó en total en una semana, por ejemplo 52.', en: 'Enter how many hours you worked in total in one week, for example 52.' });
  return errors;
}
function overtime({ salario, horas, semanas }) {
  const s = require('./format').parseAmount(salario), h = Number(String(horas || '').replace(',', '.'));
  const w = Math.max(1, Math.min(104, parseInt(semanas, 10) || 1));
  if (!Number.isFinite(s) || s <= 0 || s > 1e8 || !Number.isFinite(h) || h <= 0 || h > 168) return null;
  const r = (n) => Math.round(n * 100) / 100;
  const hourly = s / DAYS_PER_MONTH / 8;
  const at35 = Math.max(0, Math.min(h, OVERTIME_CAP) - WEEK_HOURS), at100 = Math.max(0, h - OVERTIME_CAP);
  const week = r(at35 * hourly * 1.35 + at100 * hourly * 2);
  return { hourly: r(hourly), rate35: r(hourly * 1.35), rate100: r(hourly * 2), hours: h, at35: r(at35), at100: r(at100), week, weeks: w, total: r(week * w) };
}

// ---------- profit-sharing bonus (Código de Trabajo, arts. 223 and 224) ----------
// 10% of the company's net yearly profit goes to workers on open-ended contracts. Each worker's share cannot
// exceed 45 days of ordinary salary with under three years of service, or 60 days from three years (art. 223).
// Paid 90 to 120 days after the fiscal year closes (art. 224). The share itself depends on the company's profit
// and is not computed here: only the legal maximum.
function bonusErrors({ salario, inicio }) {
  const errors = [], s = require('./format').parseAmount(salario);
  if (!Number.isFinite(s) || s <= 0) errors.push({ field: 'salario', es: 'Escriba el salario mensual, por ejemplo 30,000.', en: 'Enter the monthly salary, for example 30,000.' });
  else if (s > 1e8) errors.push({ field: 'salario', es: 'Revise que sea el salario de un mes.', en: 'Check that it is the salary for one month.' });
  if (!isoDate(inicio)) errors.push({ field: 'inicio', es: 'Indique la fecha de ingreso, por ejemplo 10/01/2023.', en: 'Enter the start date, for example 10/01/2023.' });
  return errors;
}
function bonusCap({ salario, inicio, cierre }) {
  const s = require('./format').parseAmount(salario), a = isoDate(inicio), z = isoDate(cierre);
  if (!Number.isFinite(s) || s <= 0 || s > 1e8 || !a || !z || z <= a) return null;
  const A = new Date(`${a}T00:00:00Z`), Z = new Date(`${z}T00:00:00Z`);
  let months = (Z.getUTCFullYear() - A.getUTCFullYear()) * 12 + Z.getUTCMonth() - A.getUTCMonth();
  if (Z.getUTCDate() < A.getUTCDate()) months--;
  const days = months >= 36 ? 60 : 45, daily = s / DAYS_PER_MONTH, r = (n) => Math.round(n * 100) / 100;
  const add = (n) => { const d = new Date(Z); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  return { months, years: Math.floor(months / 12), days, daily: r(daily), cap: r(days * daily), from: add(90), to: add(120), cierre: z };
}

// ---------- severance by years of service (one page per common question) ----------
// Notice (art. 76) and severance (art. 80) for whole years, when the employer ends the contract without cause.
const SEVERANCE_YEARS = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20];
const SEVERANCE_SALARIES = [20000, 30000, 45000, 60000];
function severanceByYears(years) {
  const preaviso = 28, cesantia = years * (years >= 5 ? 23 : 21), vacaciones = years >= 5 ? 18 : 14;
  const r = (n) => Math.round(n * 100) / 100;
  return { years, preaviso, cesantia, vacaciones, rows: SEVERANCE_SALARIES.map((s) => { const d = s / DAYS_PER_MONTH; return { salary: s, daily: r(d), preaviso: r(preaviso * d), cesantia: r(cesantia * d), total: r((preaviso + cesantia) * d) }; }) };
}

// ---------- search titles, related tools and visible common questions ----------
// The <title> people see in search results, phrased the way they search. {y} is the current year.
const SEO_TITLES = {
  'prestaciones-laborales': b('Calculadora de prestaciones laborales {y} en RD', 'Dominican severance calculator {y}: notice and cesantía'),
  'salario-de-navidad': b('Calculadora de regalía pascual {y} (salario de Navidad)', 'Christmas salary (regalía) calculator {y}, Dominican Republic'),
  'vacaciones-preaviso': b('Cuántos días de vacaciones y preaviso me tocan (RD)', 'Vacation days and notice in the Dominican Republic'),
  'costos-compra-inmueble': b('Impuesto de transferencia inmobiliaria 3 %: calculadora {y}', 'Dominican property transfer tax (3%): calculator {y}'),
  'horas-extra': b('Calculadora de horas extra en República Dominicana {y}', 'Overtime calculator, Dominican Republic {y}'),
  'bonificacion': b('Calculadora de bonificación {y}: cuánto me toca (RD)', 'Profit-sharing bonus calculator {y}, Dominican Republic'),
  'plazos-para-reclamar': b('Plazo para reclamar prestaciones, despido o accidente (RD)', 'Deadline to claim severance, dismissal or an accident (DR)'),
  'requisitos-tramites': b('Requisitos para pasaporte, cédula, actas y apostilla {y}', 'Requirements for passport, ID, certificates, apostille {y}'),
  'quien-hereda': b('¿Quién hereda en República Dominicana? Orden de herederos', 'Who inherits in the Dominican Republic? Order of heirs'),
  'pension-alimentaria': b('Pensión alimentaria en RD: cómo pedirla o cobrarla', 'Child support in the DR: how to ask and what if unpaid'),
};
const seoTitle = (id, year) => { const t = SEO_TITLES[id]; return t && { es: t.es.replace('{y}', year), en: t.en.replace('{y}', year) }; };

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
const f = (qEs, qEn, aEs, aEn) => ({ q: b(qEs, qEn), a: b(aEs, aEn) });
const FAQS = {
  'prestaciones-laborales': [
    f('¿Cómo se calculan las prestaciones laborales?', 'How is severance worked out?',
      'Se saca el salario diario (salario mensual entre 23.83) y se multiplica por los días que fija el Código de Trabajo: preaviso (art. 76), auxilio de cesantía (art. 80), vacaciones no disfrutadas (arts. 177 a 182) y salario de Navidad proporcional (art. 219).',
      'Take the daily salary (monthly salary divided by 23.83) and multiply it by the days the Labour Code sets: notice (art. 76), severance (art. 80), untaken vacation (arts. 177 to 182) and pro-rata Christmas salary (art. 219).'),
    f('¿Cuántos días de cesantía me tocan?', 'How many days of severance do I get?',
      'Según el artículo 80: 6 días de salario si trabajó de 3 a 6 meses; 13 días de 6 meses a un año; 21 días por cada año de 1 a 5 años; y 23 días por cada año si trabajó 5 años o más.',
      'Under article 80: 6 days of salary for 3 to 6 months of work; 13 days for 6 months to a year; 21 days per year from 1 to 5 years; and 23 days per year for 5 years or more.'),
    f('¿Me toca preaviso y cesantía si renuncio?', 'Do I get notice and severance if I resign?',
      'No. Se pagan cuando el empleador termina el contrato sin alegar causa (desahucio) o cuando el trabajador se va por una falta del empleador y la prueba (dimisión justificada). Si renuncia por decisión propia, le corresponden las vacaciones no tomadas y el salario de Navidad proporcional.',
      'No. They are paid when the employer ends the contract without stating a cause (desahucio) or when the worker leaves because of the employer’s fault and proves it (justified resignation). If you resign by choice, you are owed untaken vacation and the pro-rata Christmas salary.'),
    f('¿En cuánto tiempo deben pagarme?', 'How soon must I be paid?',
      'El preaviso y la cesantía se pagan dentro de los diez días siguientes a la terminación. Si el empleador se atrasa, debe además un día de salario por cada día de retraso (art. 86 del Código de Trabajo).',
      'Notice and severance pay are due within ten days of the end of the contract. If the employer is late, it also owes one day of salary for each day of delay (Labour Code art. 86).'),
    f('¿Hasta cuándo puedo reclamar?', 'How long do I have to claim?',
      'Las acciones por despido, dimisión o desahucio prescriben a los dos meses (art. 702 del Código de Trabajo). Vea su fecha exacta con la herramienta de plazos.',
      'Claims for dismissal, justified resignation or desahucio expire after two months (Labour Code art. 702). See your exact date with the deadlines tool.'),
  ],
  'salario-de-navidad': [
    f('¿Cuánto es la regalía pascual?', 'How much is the Christmas salary?',
      'La duodécima parte del salario ordinario que ganó en el año (art. 219 del Código de Trabajo). Si trabajó el año completo con el mismo sueldo, equivale a un mes de salario. No se cuentan las horas extra.',
      'One twelfth of the ordinary salary earned in the year (Labour Code art. 219). If you worked the whole year on the same pay, it equals one month’s salary. Overtime does not count.'),
    f('¿Hasta cuándo deben pagar el doble sueldo?', 'When is the double pay due?',
      'A más tardar el 20 de diciembre (art. 219).',
      'By 20 December at the latest (art. 219).'),
    f('¿Me toca si renuncié o me despidieron antes de diciembre?', 'Am I owed it if I resigned or was dismissed before December?',
      'Sí. Si el contrato terminó antes de la fecha de pago, le corresponde la parte proporcional a lo trabajado en el año (art. 220), sea cual sea la forma de terminación.',
      'Yes. If the contract ended before the payment date, you are owed the share for the time worked in the year (art. 220), however the contract ended.'),
    f('¿Le descuentan impuestos a la regalía?', 'Is tax deducted from it?',
      'La DGII considera exenta del impuesto sobre la renta la parte que no supera la duodécima parte del salario ordinario anual. Además, no se puede embargar ni ceder (art. 222).',
      'The DGII treats the part up to one twelfth of the yearly ordinary salary as exempt from income tax. It also cannot be seized or assigned (art. 222).'),
  ],
  'vacaciones-preaviso': [
    f('¿Cuántos días de vacaciones me tocan?', 'How many vacation days do I get?',
      '14 días laborables pagados por cada año de trabajo, y 18 días a partir de los 5 años (art. 177). Con menos de un año, a partir de los 5 meses le toca una parte proporcional: de 6 a 12 días (art. 180).',
      '14 paid working days for each year of work, and 18 days from 5 years (art. 177). Under a year, from 5 months you get a pro-rata share: 6 to 12 days (art. 180).'),
    f('¿Cuánto preaviso debo dar si renuncio?', 'How much notice must I give if I resign?',
      '7 días si trabajó de 3 a 6 meses, 14 días de 6 meses a un año y 28 días después de un año (art. 76). Quien no lo da debe su valor en salario (art. 79).',
      '7 days for 3 to 6 months of work, 14 days for 6 months to a year and 28 days after a year (art. 76). Whoever skips it owes its value in salary (art. 79).'),
    f('¿Me pagan las vacaciones que no tomé?', 'Is untaken vacation paid?',
      'Sí. Al terminar el contrato, por cualquier causa, las vacaciones no disfrutadas se pagan en dinero (art. 182).',
      'Yes. When the contract ends, for any reason, untaken vacation is paid in money (art. 182).'),
  ],
  'horas-extra': [
    f('¿Cómo se pagan las horas extra en República Dominicana?', 'How is overtime paid in the Dominican Republic?',
      'La jornada normal no puede pasar de 44 horas a la semana (art. 147). Las horas por encima de ella, hasta 68 en la semana, se pagan con un aumento de al menos 35 % sobre la hora normal; las que pasan de 68, con al menos el doble (art. 203).',
      'The normal working week cannot exceed 44 hours (art. 147). Hours above it, up to 68 in the week, are paid at least 35% more than the normal hourly rate; hours beyond 68, at least double (art. 203).'),
    f('¿Cómo saco el valor de mi hora normal?', 'How do I work out my normal hourly rate?',
      'Divida el salario mensual entre 23.83 para obtener el salario diario, y ese resultado entre 8 horas. Con RD$30,000 al mes, la hora normal es unos RD$157.36 y la hora extra con 35 %, unos RD$212.44.',
      'Divide the monthly salary by 23.83 to get the daily salary, and that by 8 hours. On RD$30,000 a month, the normal hour is about RD$157.36 and an overtime hour at 35%, about RD$212.44.'),
    f('¿Hasta cuándo puedo reclamar horas extra no pagadas?', 'How long can I claim unpaid overtime?',
      'Un mes, contado desde el día en que trabajó esas horas (art. 701 del Código de Trabajo). Es un plazo muy corto: no lo deje pasar.',
      'One month, counted from the day the hours were worked (Labour Code art. 701). It is a very short deadline: do not let it pass.'),
  ],
  'bonificacion': [
    f('¿Qué es la bonificación?', 'What is the bonus (bonificación)?',
      'Es la participación de los trabajadores en los beneficios de la empresa: el 10 % de las utilidades netas del año se reparte entre los trabajadores por tiempo indefinido (art. 223 del Código de Trabajo). Si la empresa no tuvo beneficios, no hay bonificación.',
      'It is the workers’ share of the company’s profits: 10% of the year’s net profit is shared among workers on open-ended contracts (Labour Code art. 223). If the company made no profit, there is no bonus.'),
    f('¿Cuánto es lo máximo que me pueden dar?', 'What is the most I can get?',
      'Hasta 45 días de salario ordinario si tiene menos de tres años en la empresa, y hasta 60 días si tiene tres años o más (art. 223).',
      'Up to 45 days of ordinary salary with under three years at the company, and up to 60 days with three years or more (art. 223).'),
    f('¿Cuándo se paga la bonificación?', 'When is the bonus paid?',
      'Entre 90 y 120 días después del cierre del año fiscal de la empresa (art. 224). Si la empresa cierra el 31 de diciembre, entre finales de marzo y finales de abril.',
      'Between 90 and 120 days after the company’s fiscal year closes (art. 224). If it closes on 31 December, between late March and late April.'),
  ],
  'costos-compra-inmueble': [
    f('¿Cuánto es el impuesto de transferencia inmobiliaria?', 'How much is the property transfer tax?',
      'El 3 % del valor del inmueble (Ley 173-07, artículo 7, que modifica el artículo 20 de la Ley 288-04). Se calcula sobre el valor mayor entre el precio del contrato y la tasación de la DGII.',
      '3% of the property’s value (Law 173-07, article 7, amending article 20 of Law 288-04). It is worked out on the higher of the contract price and the DGII appraisal.'),
    f('¿Quién paga el impuesto de transferencia, el comprador o el vendedor?', 'Who pays the transfer tax, buyer or seller?',
      'El comprador, según las normas de la DGII (Normas Generales 08-14 y 03-24).',
      'The buyer, under the DGII rules (General Rules 08-14 and 03-24).'),
    f('¿Pongo un precio menor en el contrato para pagar menos?', 'Can I write a lower price in the contract to pay less?',
      'No le sirve: el impuesto se calcula sobre la tasación de la DGII cuando es mayor que el precio declarado.',
      'It does not help: the tax is worked out on the DGII appraisal when it is higher than the stated price.'),
  ],
  'plazos-para-reclamar': [
    f('¿Cuánto tiempo tengo para reclamar un despido?', 'How long do I have to challenge a dismissal?',
      'Dos meses, contados desde el día siguiente a la terminación del contrato (art. 702 del Código de Trabajo).',
      'Two months, counted from the day after the contract ended (Labour Code art. 702).'),
    f('¿Y para otros reclamos de trabajo, como vacaciones o regalía?', 'And for other work claims, like vacation or Christmas pay?',
      'Tres meses desde el día siguiente a la terminación (art. 703). Las horas extra, un mes (art. 701).',
      'Three months from the day after the contract ended (art. 703). Overtime, one month (art. 701).'),
    f('¿Qué pasa si se me pasó el plazo?', 'What if the deadline has passed?',
      'En principio la acción prescribe, pero a veces el plazo se interrumpió o se cuenta de otra forma. Un abogado puede revisarlo con sus documentos.',
      'In principle the claim is time-barred, but sometimes the period was interrupted or is counted differently. A lawyer can check it with your documents.'),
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
  pasaporte: b('Requisitos para renovar el pasaporte dominicano (adulto)', 'Requirements to renew a Dominican passport (adult)'),
  acta: b('Cómo sacar un acta de nacimiento, matrimonio o defunción en la JCE', 'How to get a birth, marriage or death certificate from the JCE'),
  cedula: b('Requisitos para renovar la cédula (cédula nueva)', 'Requirements to renew the ID card (new cédula)'),
  apostilla: b('Cómo apostillar un documento dominicano en el MIREX', 'How to apostille a Dominican document at MIREX'),
};
const DEADLINE_TITLES = {
  despido: b('¿Cuánto tiempo tengo para reclamar un despido?', 'How long do I have to claim for a dismissal?'),
  'horas-extra': b('¿Hasta cuándo puedo reclamar horas extra?', 'How long can I claim overtime?'),
  'laboral-otro': b('¿Hasta cuándo puedo reclamar vacaciones, regalía o salarios?', 'How long can I claim vacation, Christmas pay or wages?'),
  accidente: b('¿Cuánto tiempo tengo para reclamar un accidente de tránsito?', 'How long do I have to claim after a traffic accident?'),
  'dano-intencional': b('¿Hasta cuándo puedo reclamar un daño causado a propósito?', 'How long can I claim for harm caused on purpose?'),
  civil: b('¿Cuánto tarda en prescribir una acción civil en RD?', 'How long until a civil claim expires in the DR?'),
};
const SUPPORT_TITLES = {
  pedir: b('Cómo pedir la pensión alimentaria en República Dominicana', 'How to ask for child support in the Dominican Republic'),
  'no-paga': b('Qué hacer si no le pagan la pensión alimentaria', 'What to do if child support is not paid'),
  cambiar: b('Cómo subir o bajar el monto de la pensión alimentaria', 'How to raise or lower the child support amount'),
  exterior: b('Pensión alimentaria cuando el padre o la madre vive en el exterior', 'Child support when the other parent lives abroad'),
  demandado: b('Me demandaron por pensión alimentaria: qué hacer', 'I was sued for child support: what to do'),
};
const SUPPORT_DESCRIPTIONS = {
  pedir: b('Cómo pedir la pensión alimentaria en RD: qué cubre, dónde se pide, cómo fija el juez el monto y la pensión provisional (Ley 136-03). Paso a paso.', 'How to ask for child support in the DR: what it covers, where to file, how the judge sets the amount and provisional support (Law 136-03).'),
  'no-paga': b('Si no le pagan la pensión alimentaria: denuncia ante el Fiscalizador, descuento del salario y la sanción penal por no pagar (Ley 136-03). Qué hacer.', 'If child support is not paid: report it to the Fiscalizador, wage withholding and the criminal penalty for non-payment (Law 136-03).'),
  cambiar: b('Cómo pedir que suba o baje la pensión alimentaria cuando cambian los ingresos o las necesidades del hijo (Ley 136-03, art. 175). Paso a paso.', 'How to have child support raised or lowered when income or the child’s needs change (Law 136-03, art. 175). Step by step.'),
  exterior: b('Pensión alimentaria cuando el otro padre vive fuera del país: cómo se pide en la República Dominicana y qué datos reunir para cobrarla.', 'Child support when the other parent lives abroad: how to claim it in the Dominican Republic and what details to gather to collect it.'),
  demandado: b('Le demandaron o citaron por pensión alimentaria: vaya a la cita, lleve prueba de sus ingresos y proponga un monto que pueda cumplir (Ley 136-03).', 'Sued or summoned over child support: attend, bring proof of your income and offer an amount you can keep up (Law 136-03).'),
};
function questionPages() {
  return [
    ...SEVERANCE_YEARS.map((n) => ({ path: `/herramientas/prestaciones-laborales/${n}-${n === 1 ? 'ano' : 'anos'}`, tool: 'prestaciones-laborales', years: n, title: b(`¿Cuánto me toca de prestaciones con ${n} ${n === 1 ? 'año' : 'años'} de trabajo?`, `How much severance for ${n} ${n === 1 ? 'year' : 'years'} of work?`) })),
    ...QUESTION_SALARIES.map((n) => ({ path: `/herramientas/salario-de-navidad/${n}`, tool: 'salario-de-navidad', title: b(`¿Cuánto me toca de salario de Navidad si gano RD$${fmtN(n)}?`, `How much Christmas salary do I get if I earn RD$${fmtN(n)}?`) })),
    ...QUESTION_PRICES.map((n) => ({ path: `/herramientas/costos-compra-inmueble/${n}`, tool: 'costos-compra-inmueble', title: b(`¿Cuánto se paga de impuesto al comprar una casa de RD$${fmtN(n)}?`, `How much tax do you pay to buy a RD$${fmtN(n)} home?`) })),
    ...PROCEDURES.map((p) => ({ path: `/herramientas/requisitos-tramites/${p.id}`, tool: 'requisitos-tramites', id: p.id, title: PROCEDURE_TITLES[p.id] || p.name })),
    ...DEADLINES.map((d) => ({ path: `/herramientas/plazos-para-reclamar/${d.id}`, tool: 'plazos-para-reclamar', id: d.id, title: DEADLINE_TITLES[d.id] || d.name })),
    ...SUPPORT_CASES.map((c) => ({ path: `/herramientas/pension-alimentaria/${c.id}`, tool: 'pension-alimentaria', id: c.id, title: SUPPORT_TITLES[c.id] || c.name, description: SUPPORT_DESCRIPTIONS[c.id] })),
    ...ABROAD_TASKS.filter((t) => t.id !== 'otro').map((t) => ({ path: `/herramientas/desde-el-exterior/${t.id}`, tool: 'desde-el-exterior', title: b(`${t.name.es} desde el exterior, sin viajar`, `${t.name.en} from abroad, without travelling`) })),
    ...ABROAD_TASKS.filter((t) => t.id !== 'otro').flatMap((t) => ABROAD_COUNTRIES.filter((c) => c.id !== 'otro').map((c) => ({ path: `/herramientas/desde-el-exterior/${t.id}/${c.id}`, tool: 'desde-el-exterior', index: ABROAD_INDEXED.includes(c.id), title: b(`${t.name.es} desde ${c.name.es} sin viajar`, `${t.name.en} from ${c.name.en} without travelling`) }))),
  ].map((x) => ({ index: true, ...x }));
}

module.exports = { overtime, overtimeErrors, WEEK_HOURS, OVERTIME_CAP, bonusCap, bonusErrors, SEVERANCE_YEARS, SEVERANCE_SALARIES, severanceByYears, SEO_TITLES, seoTitle, RELATED, FAQS, ABROAD_INDEXED, vacationNotice, DEADLINES, deadlineFor, SUPPORT_CASES, heirs, PROCEDURES, LETTERS, letterFor, leaseCheck, jobContractCheck, QUESTION_SALARIES, QUESTION_PRICES, questionPages, christmas, christmasErrors, propertyErrors, propertyCosts, TRANSFER_RATE, ABROAD_TASKS, ABROAD_COUNTRIES, GROUPS, AGENCIES, isoDate, severanceErrors, catalog, formation, DESIGNATORS, checkName, suggestNames, NICE, findClasses, businessCheck, estateCheck, bylawsCheck, formalitiesCheck, employerCheck, booksCheck, calendar, SECTORS, runCheck, severance };
