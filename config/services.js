// Service catalog. Prices are STARTING fees in DOP and USD and are placeholders:
// set them to the firm's real fee schedule. `price: null` means "by quote".
// Government taxes and fees are always billed separately.

const areas = [
  {
    id: 'corporativo',
    name: { es: 'Corporativo y negocios', en: 'Corporate & business' },
    blurb: {
      es: 'Constituya y opere su empresa en regla: sociedades, contratos, marcas y cumplimiento.',
      en: 'Set up and run your company properly: entities, contracts, trademarks and compliance.',
    },
  },
  {
    id: 'inmobiliario',
    name: { es: 'Inmobiliario', en: 'Real estate' },
    blurb: {
      es: 'Compre, venda o alquile con el título verificado y el contrato correcto.',
      en: 'Buy, sell or rent with a verified title and the right contract.',
    },
  },
  {
    id: 'familia',
    name: { es: 'Familia y sucesiones', en: 'Family & inheritance' },
    blurb: {
      es: 'Divorcios, herencias, poderes y testamentos, también si usted vive fuera del país.',
      en: 'Divorce, estates, powers of attorney and wills, including when you live abroad.',
    },
  },
];

const list = [
  {
    id: 'srl',
    area: 'corporativo',
    name: { es: 'Constitución de SRL', en: 'SRL company formation' },
    summary: {
      es: 'Nombre comercial, estatutos, Registro Mercantil y RNC. Su sociedad lista para operar.',
      en: 'Trade name, bylaws, Mercantile Registry and tax ID (RNC). Your company ready to operate.',
    },
    price: { dop: 35000, usd: 590 },
    time: { es: '10 a 15 días laborables', en: '10–15 business days' },
    docs: [
      { es: 'Cédula o pasaporte de cada socio', en: 'ID or passport of each partner' },
      { es: 'Tres opciones de nombre comercial', en: 'Three trade name options' },
      { es: 'Domicilio de la empresa', en: 'Company address' },
      { es: 'Distribución de cuotas y gerente', en: 'Ownership split and manager' },
    ],
  },
  {
    id: 'eirl',
    area: 'corporativo',
    name: { es: 'Constitución de EIRL', en: 'EIRL (single-owner) formation' },
    summary: {
      es: 'Empresa de un solo dueño con responsabilidad limitada.',
      en: 'A single-owner company with limited liability.',
    },
    price: { dop: 30000, usd: 510 },
    time: { es: '10 a 15 días laborables', en: '10–15 business days' },
    docs: [
      { es: 'Cédula o pasaporte del propietario', en: 'Owner ID or passport' },
      { es: 'Tres opciones de nombre comercial', en: 'Three trade name options' },
      { es: 'Domicilio de la empresa', en: 'Company address' },
    ],
  },
  {
    id: 'marca',
    area: 'corporativo',
    name: { es: 'Registro de marca o nombre comercial (ONAPI)', en: 'Trademark or trade name registration (ONAPI)' },
    summary: {
      es: 'Búsqueda de disponibilidad, solicitud y seguimiento hasta el certificado.',
      en: 'Availability search, filing and follow-up through to the certificate.',
    },
    price: { dop: 12000, usd: 200 },
    time: { es: '6 a 10 semanas', en: '6–10 weeks' },
    docs: [
      { es: 'Cédula, pasaporte o Registro Mercantil del titular', en: 'Owner ID, passport or Mercantile Registry' },
      { es: 'Logo (si aplica) y descripción de productos o servicios', en: 'Logo (if any) and description of goods or services' },
    ],
  },
  {
    id: 'contrato',
    area: 'corporativo',
    name: { es: 'Redacción o revisión de contrato', en: 'Contract drafting or review' },
    summary: {
      es: 'Contratos comerciales, laborales, de servicios y confidencialidad, claros y ejecutables.',
      en: 'Commercial, employment, services and confidentiality agreements that are clear and enforceable.',
    },
    price: { dop: 8000, usd: 135 },
    time: { es: '2 a 4 días laborables', en: '2–4 business days' },
    docs: [
      { es: 'Borrador o contrato existente (si lo hay)', en: 'Draft or existing contract (if any)' },
      { es: 'Datos de las partes', en: 'Details of the parties' },
    ],
  },
  {
    id: 'cumplimiento',
    area: 'corporativo',
    name: { es: 'Cumplimiento societario anual', en: 'Annual corporate compliance' },
    summary: {
      es: 'Asambleas, actas y renovación del Registro Mercantil al día.',
      en: 'Shareholder meetings, minutes and Mercantile Registry renewal kept current.',
    },
    price: { dop: 15000, usd: 255 },
    time: { es: 'Según calendario', en: 'Scheduled' },
    docs: [
      { es: 'Registro Mercantil vigente o vencido', en: 'Current or expired Mercantile Registry certificate' },
      { es: 'Últimas actas y lista de socios', en: 'Latest minutes and list of partners' },
    ],
  },
  {
    id: 'titulo',
    area: 'inmobiliario',
    name: { es: 'Investigación de título', en: 'Title due diligence' },
    summary: {
      es: 'Verificamos propietario, cargas y gravámenes antes de que usted pague.',
      en: 'We verify ownership, liens and encumbrances before you pay.',
    },
    price: { dop: 15000, usd: 255 },
    time: { es: '5 a 10 días laborables', en: '5–10 business days' },
    docs: [
      { es: 'Copia del certificado de título', en: 'Copy of the title certificate' },
      { es: 'Cédula o pasaporte del vendedor (si lo tiene)', en: 'Seller ID or passport (if available)' },
    ],
  },
  {
    id: 'compraventa',
    area: 'inmobiliario',
    name: { es: 'Compraventa y transferencia de título', en: 'Purchase and title transfer' },
    summary: {
      es: 'Promesa de venta, contrato definitivo, pago de impuestos y título a su nombre.',
      en: 'Promise of sale, final contract, tax payment and the title in your name.',
    },
    price: { dop: 45000, usd: 760 },
    time: { es: '4 a 8 semanas', en: '4–8 weeks' },
    docs: [
      { es: 'Certificado de título', en: 'Title certificate' },
      { es: 'Cédulas o pasaportes de comprador y vendedor', en: 'IDs or passports of buyer and seller' },
      { es: 'Precio y condiciones acordadas', en: 'Agreed price and terms' },
    ],
  },
  {
    id: 'alquiler',
    area: 'inmobiliario',
    name: { es: 'Contrato de alquiler', en: 'Lease agreement' },
    summary: {
      es: 'Contrato de alquiler residencial o comercial que protege a ambas partes.',
      en: 'A residential or commercial lease that protects both parties.',
    },
    price: { dop: 7500, usd: 125 },
    time: { es: '2 a 3 días laborables', en: '2–3 business days' },
    docs: [
      { es: 'Datos del propietario e inquilino', en: 'Landlord and tenant details' },
      { es: 'Dirección, renta y duración', en: 'Address, rent and term' },
    ],
  },
  {
    id: 'divorcio',
    area: 'familia',
    name: { es: 'Divorcio por mutuo consentimiento', en: 'Divorce by mutual consent' },
    summary: {
      es: 'Acuerdo, homologación y pronunciamiento. Puede hacerse por poder si uno vive fuera.',
      en: 'Agreement, court approval and registration. Can be done by power of attorney if one spouse is abroad.',
    },
    price: { dop: 35000, usd: 590 },
    time: { es: '6 a 10 semanas', en: '6–10 weeks' },
    docs: [
      { es: 'Acta de matrimonio', en: 'Marriage certificate' },
      { es: 'Cédulas o pasaportes de ambos cónyuges', en: 'IDs or passports of both spouses' },
      { es: 'Actas de nacimiento de hijos menores', en: 'Birth certificates of minor children' },
    ],
  },
  {
    id: 'sucesion',
    area: 'familia',
    name: { es: 'Sucesión y determinación de herederos', en: 'Estate and determination of heirs' },
    summary: {
      es: 'Declaración sucesoral, determinación de herederos y partición de bienes.',
      en: 'Estate tax filing, determination of heirs and division of assets.',
    },
    price: null,
    time: { es: 'Según el caso', en: 'Depends on the estate' },
    docs: [
      { es: 'Acta de defunción', en: 'Death certificate' },
      { es: 'Actas de nacimiento de los herederos', en: 'Birth certificates of the heirs' },
      { es: 'Títulos o documentos de los bienes', en: 'Titles or documents for the assets' },
    ],
  },
  {
    id: 'poder',
    area: 'familia',
    name: { es: 'Poder notarial o consular', en: 'Power of attorney' },
    summary: {
      es: 'Redactamos el poder para que alguien de su confianza actúe por usted en el país.',
      en: 'We draft the power of attorney so someone you trust can act for you in the DR.',
    },
    price: { dop: 6000, usd: 100 },
    time: { es: '1 a 3 días laborables', en: '1–3 business days' },
    docs: [
      { es: 'Cédula o pasaporte de quien otorga y de quien recibe el poder', en: 'IDs or passports of grantor and attorney-in-fact' },
      { es: 'Qué gestiones debe cubrir', en: 'What the power should cover' },
    ],
  },
  {
    id: 'testamento',
    area: 'familia',
    name: { es: 'Testamento', en: 'Will' },
    summary: {
      es: 'Deje sus bienes en el país organizados conforme a la ley dominicana.',
      en: 'Put your Dominican assets in order under Dominican law.',
    },
    price: { dop: 15000, usd: 255 },
    time: { es: '3 a 5 días laborables', en: '3–5 business days' },
    docs: [
      { es: 'Cédula o pasaporte', en: 'ID or passport' },
      { es: 'Lista de bienes y beneficiarios', en: 'List of assets and beneficiaries' },
    ],
  },
  {
    id: 'otro',
    area: null,
    name: { es: 'Otro asunto', en: 'Something else' },
    summary: {
      es: 'Cuéntenos su situación y le decimos si podemos ayudarle.',
      en: 'Tell us your situation and we will let you know if we can help.',
    },
    price: null,
    time: { es: 'Respuesta en 1 día laborable', en: 'Reply within 1 business day' },
    docs: [],
  },
];

const byId = Object.fromEntries(list.map((s) => [s.id, s]));

module.exports = { areas, list, byId };
