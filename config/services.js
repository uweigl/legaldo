// Service catalog. Prices are STARTING fees in DOP and USD and are placeholders:
// set them to the firm's real fee schedule. A null price means "by quote".
// Government taxes and fees are always billed separately.
//
// The catalog mirrors what large online legal platforms offer, translated to
// Dominican law and institutions (see docs/legalzoom-audit.md).

const b = (es, en) => ({ es, en });

const areas = [
  { id: 'formar', name: b('Crear su empresa', 'Start a business'), blurb: b('Elija la estructura correcta y quede registrado en ONAPI, Cámara de Comercio y DGII.', 'Choose the right structure and get registered with ONAPI, the Chamber of Commerce and the tax office (DGII).') },
  { id: 'operar', name: b('Operar y cumplir', 'Run and stay compliant'), blurb: b('Mantenga su empresa al día: asambleas, cambios, registros, permisos y certificaciones.', 'Keep your company in good standing: meetings, changes, filings, permits and certificates.') },
  { id: 'pi', name: b('Marcas y propiedad intelectual', 'Trademarks & intellectual property'), blurb: b('Proteja su marca, sus obras y sus invenciones en la República Dominicana.', 'Protect your brand, creative work and inventions in the Dominican Republic.') },
  { id: 'contratos', name: b('Contratos y cobros', 'Contracts & collections'), blurb: b('Contratos claros para su negocio y su vida, y gestión formal de lo que le deben.', 'Clear contracts for your business and your life, and formal collection of what you are owed.') },
  { id: 'inmobiliario', name: b('Inmobiliario', 'Real estate'), blurb: b('Compre, venda o alquile con el título verificado y el contrato correcto.', 'Buy, sell or rent with a verified title and the right contract.') },
  { id: 'familia', name: b('Familia y estado civil', 'Family & civil status'), blurb: b('Divorcios, acuerdos matrimoniales, hijos y actas del estado civil, también desde el exterior.', 'Divorce, marital agreements, children and civil registry records, including from abroad.') },
  { id: 'patrimonio', name: b('Herencias y patrimonio', 'Wills, estates & planning'), blurb: b('Testamentos, poderes, sucesiones y planificación de sus bienes en el país.', 'Wills, powers of attorney, estates and planning for your Dominican assets.') },
  { id: 'planes', name: b('Planes de abogado', 'Attorney plans'), blurb: b('Un abogado disponible todo el año por una cuota fija, para su negocio o su familia.', 'A lawyer on call all year for a flat fee, for your business or your family.') },
];

const D = {
  ids: b('Cédula o pasaporte de cada socio', 'ID or passport of each partner'),
  id: b('Cédula o pasaporte', 'ID or passport'),
  names: b('Tres opciones de nombre comercial', 'Three trade name options'),
  address: b('Domicilio de la empresa', 'Company address'),
  rm: b('Registro Mercantil y RNC de la empresa', 'Company Mercantile Registry certificate and tax ID (RNC)'),
  bylaws: b('Estatutos y última acta de asamblea', 'Bylaws and latest meeting minutes'),
  title: b('Copia del certificado de título', 'Copy of the title certificate'),
  parties: b('Datos de las partes', 'Details of the parties'),
};
const days = (a, z) => b(`${a} a ${z} días laborables`, `${a}–${z} business days`);
const weeks = (a, z) => b(`${a} a ${z} semanas`, `${a}–${z} weeks`);
const p = (dop) => ({ dop, usd: Math.round(dop / 59 / 5) * 5 });
const MONTH = b('al mes', 'per month');
const YEAR = b('al año', 'per year');

// svc(id, area, [name es, en], [summary es, en], price, time, docs, per)
const svc = (id, area, name, summary, price, time, docs = [], per = null) => ({ id, area, name: b(...name), summary: b(...summary), price, time, docs, per });

const list = [
  // ---------- Crear su empresa ----------
  svc('srl', 'formar', ['Constitución de SRL', 'SRL company formation (the Dominican LLC)'],
    ['Nombre comercial, estatutos, Registro Mercantil y RNC. Su sociedad lista para operar.', 'Trade name, bylaws, Mercantile Registry and tax ID (RNC). Your company ready to operate.'],
    p(35000), days(10, 15), [D.ids, D.names, D.address, b('Distribución de cuotas y gerente', 'Ownership split and manager')]),
  svc('sas', 'formar', ['Constitución de SAS o SA', 'SAS or SA corporation formation'],
    ['Sociedad por acciones para recibir inversionistas o emitir distintas clases de acciones.', 'A stock corporation for taking on investors or issuing different classes of shares.'],
    p(55000), days(12, 20), [D.ids, D.names, D.address, b('Capital, accionistas y órgano de administración', 'Capital, shareholders and management body')]),
  svc('eirl', 'formar', ['Constitución de EIRL', 'EIRL (single-owner) formation'],
    ['Empresa de un solo dueño con responsabilidad limitada.', 'A single-owner company with limited liability.'],
    p(30000), days(10, 15), [b('Cédula o pasaporte del propietario', 'Owner ID or passport'), D.names, D.address]),
  svc('asfl', 'formar', ['Asociación sin fines de lucro (ASFL)', 'Nonprofit association (ASFL)'],
    ['Fundación u ONG: estatutos, incorporación, RNC y registro para exención fiscal.', 'Foundation or NGO: bylaws, incorporation, tax ID and registration for tax exemption.'],
    p(60000), weeks(8, 14), [b('Cédulas de los fundadores (mínimo cinco)', 'IDs of the founders (at least five)'), b('Nombre, misión y actividades', 'Name, mission and activities'), D.address]),
  svc('persona-fisica', 'formar', ['Registro como persona física con negocio', 'Sole proprietor registration'],
    ['Inscripción en el RNC y alta de comprobantes fiscales para facturar a su nombre.', 'Tax registration (RNC) and invoice numbering so you can bill under your own name.'],
    p(8000), days(3, 7), [D.id, b('Actividad económica y dirección', 'Business activity and address')]),
  svc('nombre-comercial', 'formar', ['Búsqueda y registro de nombre comercial', 'Trade name search and registration (DBA)'],
    ['Verificamos disponibilidad en ONAPI y registramos el nombre con el que operará.', 'We check availability at ONAPI and register the name you will trade under.'],
    p(7500), days(5, 10), [D.id, D.names, b('Actividad a la que se dedicará', 'What the business will do')]),
  svc('rnc', 'formar', ['Obtención de RNC', 'Tax ID (RNC) registration'],
    ['Inscripción de su empresa en el Registro Nacional de Contribuyentes de la DGII.', 'Registration of your company in the DGII national taxpayer registry.'],
    p(6000), days(3, 7), [D.rm, D.bylaws]),
  svc('acuerdo-socios', 'formar', ['Acuerdo de socios', 'Partners’ / shareholders’ agreement'],
    ['Reglas claras entre socios: aportes, decisiones, salida y qué pasa si hay conflicto.', 'Clear rules between partners: contributions, decisions, exits and what happens in a dispute.'],
    p(25000), days(5, 8), [D.bylaws, b('Puntos acordados entre los socios', 'Points agreed between the partners')]),
  svc('sucursal', 'formar', ['Registro de sociedad extranjera o sucursal', 'Foreign company or branch registration'],
    ['Su empresa del exterior habilitada para operar en el país: Registro Mercantil y RNC.', 'Your foreign company qualified to operate here: Mercantile Registry and tax ID.'],
    p(70000), weeks(3, 6), [b('Documentos constitutivos apostillados', 'Apostilled formation documents'), b('Resolución que aprueba operar en RD y designa representante', 'Resolution approving DR operations and naming a representative')]),

  // ---------- Operar y cumplir ----------
  svc('cumplimiento', 'operar', ['Cumplimiento societario anual', 'Annual corporate compliance'],
    ['Asamblea anual, actas, renovación del Registro Mercantil y calendario de vencimientos.', 'Annual meeting, minutes, Mercantile Registry renewal and a calendar of deadlines.'],
    p(15000), b('Según calendario', 'Scheduled'), [D.rm, b('Últimas actas y lista de socios', 'Latest minutes and list of partners')], YEAR),
  svc('domicilio', 'operar', ['Domicilio social y agente de notificaciones', 'Registered office and agent'],
    ['Dirección legal en Santo Domingo y recepción de notificaciones oficiales, con aviso el mismo día.', 'A legal address in Santo Domingo and receipt of official notices, with same-day alerts.'],
    p(18000), b('Activo en 2 días laborables', 'Active in 2 business days'), [D.rm], YEAR),
  svc('modificacion', 'operar', ['Modificación de estatutos y cambios societarios', 'Bylaw amendments and company changes'],
    ['Cambio de gerente, socios, nombre, domicilio, objeto o capital; cesión de cuotas; transformación.', 'Change of manager, partners, name, address, purpose or capital; quota transfers; conversions.'],
    p(18000), days(8, 15), [D.rm, D.bylaws, b('Cambio que desea hacer', 'The change you want to make')]),
  svc('actas', 'operar', ['Actas de asamblea y resoluciones', 'Meeting minutes and resolutions'],
    ['Actas y resoluciones para bancos, préstamos, poderes, dividendos u otras decisiones.', 'Minutes and resolutions for banks, loans, powers of attorney, dividends or other decisions.'],
    p(6000), days(2, 4), [D.rm, b('Decisión que se debe aprobar', 'The decision to be approved')]),
  svc('beneficiario-final', 'operar', ['Declaración de beneficiario final', 'Beneficial ownership filing'],
    ['Identificación y declaración de los beneficiarios finales de su sociedad ante la DGII.', 'Identification and filing of your company’s beneficial owners with the tax office.'],
    p(7500), days(3, 5), [D.rm, b('Estructura de propiedad y cédulas o pasaportes', 'Ownership structure and IDs or passports')]),
  svc('certificaciones', 'operar', ['Certificaciones de la empresa', 'Company certificates (good standing)'],
    ['Certificación de Registro Mercantil, de cumplimiento fiscal en DGII, TSS y otras.', 'Mercantile Registry certificate, tax compliance (DGII), social security (TSS) and others.'],
    p(4500), days(2, 5), [D.rm]),
  svc('licencias', 'operar', ['Permisos y licencias de operación', 'Business permits and licenses'],
    ['Identificamos y gestionamos los permisos de su actividad: uso de suelo, registro sanitario, turismo y otros.', 'We identify and obtain the permits your activity needs: land use, health registration, tourism and others.'],
    null, b('Según el permiso', 'Depends on the permit'), [D.rm, b('Actividad y ubicación del negocio', 'Business activity and location')]),
  svc('ncf', 'operar', ['Alta de comprobantes fiscales (NCF y e-CF)', 'Tax invoice authorization (NCF / e-CF)'],
    ['Habilitación ante la DGII para facturar con ITBIS y emitir comprobantes fiscales.', 'Authorization from the tax office to charge ITBIS (VAT) and issue official invoices.'],
    p(7500), days(5, 10), [D.rm, b('Contrato de alquiler o título del local', 'Lease or title for the premises')]),
  svc('empleador', 'operar', ['Registro de empleador (TSS y Ministerio de Trabajo)', 'Employer registration (social security and labor ministry)'],
    ['Su empresa lista para contratar: TSS, Ministerio de Trabajo y contratos de trabajo modelo.', 'Your company ready to hire: social security, labor ministry and model employment contracts.'],
    p(12000), days(5, 10), [D.rm, b('Lista de empleados y salarios', 'List of employees and salaries')]),
  svc('disolucion', 'operar', ['Disolución y liquidación de sociedad', 'Company dissolution and liquidation'],
    ['Cierre ordenado: asamblea, liquidación, baja en Registro Mercantil y DGII.', 'An orderly closing: meeting, liquidation and deregistration with the registry and tax office.'],
    p(45000), weeks(8, 16), [D.rm, D.bylaws, b('Estado de deudas e impuestos', 'Status of debts and taxes')]),

  // ---------- Marcas y PI ----------
  svc('busqueda-marca', 'pi', ['Búsqueda de marca', 'Trademark search'],
    ['Informe de disponibilidad y riesgo antes de invertir en su marca.', 'An availability and risk report before you invest in your brand.'],
    p(3500), days(2, 3), [b('Nombre o logo y a qué se dedica', 'Name or logo and what you do')]),
  svc('marca', 'pi', ['Registro de marca (ONAPI)', 'Trademark registration (ONAPI)'],
    ['Búsqueda de disponibilidad, solicitud y seguimiento hasta el certificado.', 'Availability search, filing and follow-up through to the certificate.'],
    p(12000), weeks(6, 10), [b('Cédula, pasaporte o Registro Mercantil del titular', 'Owner ID, passport or Mercantile Registry'), b('Logo (si aplica) y descripción de productos o servicios', 'Logo (if any) and description of goods or services')]),
  svc('vigilancia-marca', 'pi', ['Vigilancia de marca', 'Trademark monitoring'],
    ['Revisamos las publicaciones de ONAPI y le avisamos si alguien solicita una marca parecida.', 'We watch ONAPI publications and alert you if someone applies for a similar mark.'],
    p(9000), b('Continuo', 'Ongoing'), [b('Certificado de registro de su marca', 'Your trademark certificate')], YEAR),
  svc('marca-gestion', 'pi', ['Renovación, cesión y oposición de marca', 'Trademark renewal, assignment and opposition'],
    ['Renueve su marca, transfiérala o defiéndala frente a solicitudes de terceros.', 'Renew your mark, transfer it or defend it against third-party applications.'],
    p(10000), b('Según el trámite', 'Depends on the filing'), [b('Certificado de registro de su marca', 'Your trademark certificate')]),
  svc('derecho-autor', 'pi', ['Registro de derecho de autor (ONDA)', 'Copyright registration (ONDA)'],
    ['Registro de su obra, software, música o contenido ante la Oficina Nacional de Derecho de Autor.', 'Registration of your work, software, music or content with the national copyright office.'],
    p(9000), weeks(3, 6), [D.id, b('Copia de la obra', 'A copy of the work')]),
  svc('patente', 'pi', ['Patente, modelo de utilidad o diseño industrial', 'Patent, utility model or industrial design'],
    ['Evaluación, redacción y solicitud ante ONAPI para proteger su invención o diseño.', 'Assessment, drafting and filing with ONAPI to protect your invention or design.'],
    null, b('Según el caso', 'Depends on the case'), [b('Descripción técnica y dibujos', 'Technical description and drawings')]),

  // ---------- Contratos y cobros ----------
  svc('contrato', 'contratos', ['Redacción o revisión de contrato', 'Contract drafting or review'],
    ['Contratos comerciales, de servicios, distribución o sociedad, claros y ejecutables.', 'Commercial, services, distribution or partnership agreements that are clear and enforceable.'],
    p(8000), days(2, 4), [b('Borrador o contrato existente (si lo hay)', 'Draft or existing contract (if any)'), D.parties]),
  svc('laboral', 'contratos', ['Contratos de trabajo y de servicios independientes', 'Employment and contractor agreements'],
    ['Contratos conforme al Código de Trabajo, con confidencialidad y no competencia cuando aplique.', 'Agreements under the Dominican Labor Code, with confidentiality and non-compete terms where applicable.'],
    p(6500), days(2, 4), [D.parties, b('Puesto, salario y condiciones', 'Role, pay and conditions')]),
  svc('confidencialidad', 'contratos', ['Acuerdo de confidencialidad (NDA)', 'Non-disclosure agreement (NDA)'],
    ['Proteja su información antes de negociar con socios, empleados o proveedores.', 'Protect your information before negotiating with partners, employees or vendors.'],
    p(5000), days(1, 2), [D.parties]),
  svc('terminos-web', 'contratos', ['Términos y política de privacidad para su web', 'Website terms and privacy policy'],
    ['Términos de uso y política de privacidad conforme a la Ley 172-13 para su sitio o aplicación.', 'Terms of use and a privacy policy under Dominican Law 172-13 for your site or app.'],
    p(12000), days(3, 5), [b('Dirección del sitio y qué datos recoge', 'Site address and what data it collects')]),
  svc('pagare', 'contratos', ['Pagaré notarial y contrato de préstamo', 'Notarized promissory note and loan agreement'],
    ['Documente un préstamo con fuerza ejecutoria para poder cobrarlo si no le pagan.', 'Document a loan in enforceable form so you can collect if you are not paid.'],
    p(6000), days(1, 3), [D.parties, b('Monto, plazo e interés', 'Amount, term and interest')]),
  svc('vehiculo', 'contratos', ['Venta y traspaso de vehículo', 'Vehicle sale and transfer'],
    ['Contrato de venta legalizado y traspaso de la matrícula ante la DGII.', 'A notarized bill of sale and transfer of the registration at the tax office.'],
    p(6000), days(3, 7), [b('Matrícula original', 'Original registration'), b('Cédulas de comprador y vendedor', 'IDs of buyer and seller')]),
  svc('cobro', 'contratos', ['Carta de cobro e intimación de pago', 'Demand letter and formal payment notice'],
    ['Requerimiento formal firmado por abogado y, si hace falta, intimación por acto de alguacil.', 'A formal demand signed by a lawyer and, if needed, notice served by a court bailiff.'],
    p(5000), days(1, 3), [b('Facturas, contrato o prueba de la deuda', 'Invoices, contract or proof of the debt'), b('Datos del deudor', 'Debtor details')]),

  // ---------- Inmobiliario ----------
  svc('titulo', 'inmobiliario', ['Investigación de título', 'Title due diligence'],
    ['Verificamos propietario, cargas y gravámenes antes de que usted pague.', 'We verify ownership, liens and encumbrances before you pay.'],
    p(15000), days(5, 10), [D.title, b('Cédula o pasaporte del vendedor (si lo tiene)', 'Seller ID or passport (if available)')]),
  svc('compraventa', 'inmobiliario', ['Compraventa y transferencia de título', 'Purchase and title (deed) transfer'],
    ['Promesa de venta, contrato definitivo, pago de impuestos y título a su nombre.', 'Promise of sale, final contract, tax payment and the title in your name.'],
    p(45000), weeks(4, 8), [b('Certificado de título', 'Title certificate'), b('Cédulas o pasaportes de comprador y vendedor', 'IDs or passports of buyer and seller'), b('Precio y condiciones acordadas', 'Agreed price and terms')]),
  svc('alquiler', 'inmobiliario', ['Contrato de alquiler residencial o comercial', 'Residential or commercial lease'],
    ['Contrato de alquiler que protege a ambas partes, con depósito y garantías en regla.', 'A lease that protects both parties, with the deposit and guarantees in order.'],
    p(7500), days(2, 3), [b('Datos del propietario e inquilino', 'Landlord and tenant details'), b('Dirección, renta y duración', 'Address, rent and term')]),
  svc('donacion-inmueble', 'inmobiliario', ['Donación o traspaso de inmueble entre familiares', 'Property gift or transfer between relatives'],
    ['Pase una propiedad a sus hijos, cónyuge u otro familiar con el título correctamente transferido.', 'Pass a property to your children, spouse or another relative with the title properly transferred.'],
    p(35000), weeks(4, 8), [D.title, b('Cédulas de quien dona y quien recibe', 'IDs of the giver and the recipient')]),
  svc('deslinde', 'inmobiliario', ['Deslinde y saneamiento', 'Property survey and title regularization (deslinde)'],
    ['Convertimos su constancia anotada en un título definitivo, coordinando agrimensor y tribunal.', 'We turn a provisional certificate into a definitive title, coordinating the surveyor and the land court.'],
    null, b('6 a 12 meses', '6–12 months'), [b('Constancia anotada o título', 'Provisional certificate or title'), D.id]),
  svc('desalojo', 'inmobiliario', ['Desalojo y cobro de alquileres', 'Eviction and rent collection'],
    ['Intimación, demanda y ejecución para recuperar su propiedad o los alquileres vencidos.', 'Notice, lawsuit and enforcement to recover your property or unpaid rent.'],
    null, b('Según el caso', 'Depends on the case'), [b('Contrato de alquiler', 'Lease agreement'), b('Detalle de pagos pendientes', 'Record of missed payments')]),

  // ---------- Familia y estado civil ----------
  svc('divorcio', 'familia', ['Divorcio por mutuo consentimiento', 'Divorce by mutual consent (uncontested)'],
    ['Acuerdo, homologación y pronunciamiento. Puede hacerse por poder si uno vive fuera.', 'Agreement, court approval and registration. Can be done by power of attorney if one spouse is abroad.'],
    p(35000), weeks(6, 10), [b('Acta de matrimonio', 'Marriage certificate'), b('Cédulas o pasaportes de ambos cónyuges', 'IDs or passports of both spouses'), b('Actas de nacimiento de hijos menores', 'Birth certificates of minor children')]),
  svc('divorcio-contencioso', 'familia', ['Divorcio contencioso', 'Contested divorce'],
    ['Representación cuando no hay acuerdo: demanda, audiencias y sentencia.', 'Representation when there is no agreement: filing, hearings and judgment.'],
    null, b('Según el tribunal', 'Depends on the court'), [b('Acta de matrimonio', 'Marriage certificate'), D.id]),
  svc('regimen-matrimonial', 'familia', ['Acuerdo prematrimonial y separación de bienes', 'Prenuptial agreement and separate property'],
    ['Elija el régimen de bienes antes de casarse, o cámbielo después, por acto notarial.', 'Choose your marital property regime before marrying, or change it afterwards, by notarial act.'],
    p(20000), days(5, 10), [b('Cédulas o pasaportes de ambos', 'IDs or passports of both'), b('Lista general de bienes', 'General list of assets')]),
  svc('hijos', 'familia', ['Guarda, visitas y pensión alimenticia', 'Custody, visitation and child support'],
    ['Acuerdos homologados o demanda para proteger a sus hijos y fijar obligaciones claras.', 'Court-approved agreements or a claim to protect your children and set clear obligations.'],
    null, b('Según el caso', 'Depends on the case'), [b('Actas de nacimiento de los hijos', 'Children’s birth certificates'), D.id]),
  svc('cambio-nombre', 'familia', ['Cambio de nombre', 'Name change'],
    ['Solicitud de cambio, adición o supresión de nombres y su inscripción en el Registro Civil.', 'Application to change, add or remove given names and record it in the Civil Registry.'],
    p(30000), b('3 a 6 meses', '3–6 months'), [b('Acta de nacimiento', 'Birth certificate'), D.id, b('Motivo del cambio', 'Reason for the change')]),
  svc('actas-civil', 'familia', ['Rectificación y obtención de actas', 'Civil record correction and retrieval'],
    ['Corregimos errores en actas de nacimiento, matrimonio o defunción y las obtenemos legalizadas y apostilladas.', 'We correct errors in birth, marriage or death records and obtain them legalized and apostilled.'],
    p(9000), b('Según el trámite', 'Depends on the filing'), [b('Copia del acta', 'Copy of the record'), b('Documento que prueba el dato correcto', 'Document proving the correct information')]),

  // ---------- Herencias y patrimonio ----------
  svc('testamento', 'patrimonio', ['Testamento', 'Last will and testament'],
    ['Deje sus bienes en el país organizados conforme a la ley dominicana.', 'Put your Dominican assets in order under Dominican law.'],
    p(15000), days(3, 5), [D.id, b('Lista de bienes y beneficiarios', 'List of assets and beneficiaries')]),
  svc('plan-patrimonial', 'patrimonio', ['Plan patrimonial completo', 'Complete estate plan'],
    ['Testamento, poderes y declaración de voluntad anticipada en un solo paquete, con asesoría.', 'Will, powers of attorney and advance directive in one package, with advice.'],
    p(30000), days(5, 10), [D.id, b('Lista de bienes y beneficiarios', 'List of assets and beneficiaries'), b('Persona de confianza para los poderes', 'Trusted person for the powers of attorney')]),
  svc('poder', 'patrimonio', ['Poder notarial o consular', 'Power of attorney'],
    ['Redactamos el poder para que alguien de su confianza actúe por usted en el país.', 'We draft the power of attorney so someone you trust can act for you in the DR.'],
    p(6000), days(1, 3), [b('Cédula o pasaporte de quien otorga y de quien recibe el poder', 'IDs or passports of grantor and attorney-in-fact'), b('Qué gestiones debe cubrir', 'What the power should cover')]),
  svc('voluntad-anticipada', 'patrimonio', ['Declaración de voluntad anticipada', 'Advance directive (living will)'],
    ['Deje por acto notarial sus decisiones médicas y quién decide por usted si no puede hacerlo.', 'Record by notarial act your medical wishes and who decides for you if you cannot.'],
    p(8000), days(2, 4), [D.id, b('Persona que decidirá por usted', 'Person who will decide for you')]),
  svc('fideicomiso', 'patrimonio', ['Fideicomiso y planificación sucesoral', 'Trust (fideicomiso) and succession planning'],
    ['Estructuramos un fideicomiso bajo la Ley 189-11 para administrar y transmitir sus bienes.', 'We structure a trust under Law 189-11 to manage and pass on your assets.'],
    null, b('Según la estructura', 'Depends on the structure'), [b('Bienes a aportar y beneficiarios', 'Assets to contribute and beneficiaries')]),
  svc('sucesion', 'patrimonio', ['Sucesión y determinación de herederos', 'Estate settlement and determination of heirs'],
    ['Declaración sucesoral, determinación de herederos y partición de bienes.', 'Estate tax filing, determination of heirs and division of assets.'],
    null, b('Según el caso', 'Depends on the estate'), [b('Acta de defunción', 'Death certificate'), b('Actas de nacimiento de los herederos', 'Birth certificates of the heirs'), b('Títulos o documentos de los bienes', 'Titles or documents for the assets')]),

  // ---------- Planes de abogado ----------
  svc('plan-negocio', 'planes', ['Plan de abogado para negocios', 'Business attorney plan'],
    ['Consultas ilimitadas de 30 minutos sobre temas nuevos, revisión de contratos de hasta 10 páginas y 25% de descuento en servicios.', 'Unlimited 30-minute consultations on new matters, review of contracts up to 10 pages and 25% off services.'],
    p(4500), b('Activo en 1 día laborable', 'Active in 1 business day'), [D.rm], MONTH),
  svc('plan-personal', 'planes', ['Plan de abogado personal y familiar', 'Personal and family attorney plan'],
    ['Consultas ilimitadas de 30 minutos sobre temas nuevos, revisión de documentos personales y 25% de descuento en servicios.', 'Unlimited 30-minute consultations on new matters, review of personal documents and 25% off services.'],
    p(1800), b('Activo en 1 día laborable', 'Active in 1 business day'), [D.id], MONTH),

  svc('otro', null, ['Otro asunto', 'Something else'],
    ['Cuéntenos su situación y le decimos si podemos ayudarle.', 'Tell us your situation and we will let you know if we can help.'],
    null, b('Respuesta en 1 día laborable', 'Reply within 1 business day')),
];

const byId = Object.fromEntries(list.map((s) => [s.id, s]));

module.exports = { areas, list, byId };
