// Commercial documents: proposals, quotes, invoices, orders and plans.
const { T, TA, M, N, D, S, OPT, doc } = require('./_build');

const ITBIS = S('itbis', 'ITBIS', 'ITBIS (VAT)', [
  ['no', 'El precio no incluye ITBIS', 'Price does not include ITBIS', 'no incluye el ITBIS'],
  ['si', 'El precio incluye ITBIS', 'Price includes ITBIS', 'incluye el ITBIS'],
  ['exento', 'Exento de ITBIS', 'Exempt from ITBIS', 'corresponde a bienes o servicios exentos del ITBIS'],
]);
const sellerBuyer = [
  T('empresa', 'Su nombre o empresa', 'Your name or company'),
  T('rnc', 'Su RNC o cédula', 'Your tax ID (RNC) or ID number'),
  T('contacto', 'Su teléfono y correo', 'Your phone and email'),
  T('cliente', 'Cliente', 'Customer'),
];

// [id, es, en]
const PROPOSALS = [
  ['comercial', 'comercial', 'Business proposal'], ['servicios', 'de servicios', 'Service proposal'], ['proyecto', 'de proyecto', 'Project proposal'],
  ['ventas', 'de ventas', 'Sales proposal'], ['licitacion', 'para licitación u oferta', 'Bid proposal'], ['tecnica', 'técnica', 'Technical proposal'],
  ['presupuesto', 'de presupuesto', 'Budget proposal'], ['alianza', 'de alianza de negocios', 'Business partnership proposal'], ['inversion', 'de inversión', 'Investment proposal'],
  ['financiamiento', 'de financiamiento', 'Financial funding proposal'], ['capital', 'para inversionistas de capital', 'Venture capital proposal'], ['subvencion', 'de subvención o donación', 'Grant proposal'],
  ['investigacion', 'de investigación', 'Research proposal'], ['tesis', 'de tesis', 'Thesis proposal'], ['patrocinio', 'de patrocinio', 'Sponsorship proposal'],
  ['patrocinio-evento', 'de patrocinio de evento', 'Event sponsorship proposal'], ['patrocinio-musical', 'de patrocinio de artista o evento musical', 'Music sponsorship proposal'],
  ['contabilidad', 'de servicios de contabilidad', 'Accounting services proposal'], ['auditoria', 'de auditoría', 'Audit proposal'], ['publicidad', 'de publicidad', 'Advertising proposal'],
  ['radio', 'de publicidad en radio', 'Radio advertising proposal'], ['arquitectura', 'de arquitectura', 'Architecture proposal'], ['ingenieria', 'de ingeniería', 'Engineering proposal'],
  ['panaderia', 'de negocio de panadería o repostería', 'Bakery business proposal'], ['cafeteria', 'de negocio de cafetería', 'Coffee shop business proposal'], ['libro', 'editorial (libro)', 'Book proposal'],
  ['branding', 'de marca (branding)', 'Branding proposal'], ['catering', 'de catering', 'Catering services proposal'], ['limpieza', 'de servicios de limpieza', 'Cleaning service proposal'],
  ['limpieza-oficinas', 'de limpieza de oficinas', 'Office cleaning proposal'], ['limpieza-hogar', 'de limpieza del hogar', 'House cleaning proposal'], ['lavanderia', 'de lavandería', 'Laundry services proposal'],
  ['ventanas', 'de limpieza de ventanas y cristales', 'Window cleaning proposal'], ['redaccion', 'de redacción de contenidos', 'Copywriting proposal'], ['marketing', 'de mercadeo', 'Marketing proposal'],
  ['marketing-digital', 'de mercadeo digital', 'Digital marketing proposal'], ['agencia', 'de agencia de mercadeo', 'Marketing agency proposal'], ['email-marketing', 'de mercadeo por correo electrónico', 'Email marketing proposal'],
  ['redes-sociales', 'de manejo de redes sociales', 'Social media marketing proposal'], ['pauta-digital', 'de publicidad digital pagada', 'PPC advertising proposal'], ['seo', 'de posicionamiento en buscadores (SEO)', 'SEO proposal'],
  ['relaciones-publicas', 'de relaciones públicas', 'Public relations proposal'], ['estudio-mercado', 'de estudio de mercado', 'Market research proposal'], ['comercio-electronico', 'de comercio electrónico', 'E-commerce proposal'],
  ['equipos', 'de compra de equipos', 'Equipment purchase proposal'], ['evento', 'de evento', 'Event proposal'], ['gestion-eventos', 'de organización de eventos', 'Event management proposal'],
  ['mercadeo-eventos', 'de mercadeo de eventos', 'Event marketing proposal'], ['pelicula', 'de producción audiovisual', 'Film or video proposal'], ['videojuego', 'de desarrollo de videojuego', 'Game development proposal'],
  ['jardineria', 'de jardinería y paisajismo', 'Landscaping proposal'], ['diseno-grafico', 'de diseño gráfico', 'Graphic design proposal'], ['logo', 'de diseño de logotipo', 'Logo design proposal'],
  ['recursos-humanos', 'de recursos humanos', 'HR proposal'], ['reclutamiento', 'de reclutamiento', 'Recruitment proposal'], ['capacitacion', 'de capacitación', 'Training proposal'],
  ['climatizacion', 'de aires acondicionados', 'HVAC services proposal'], ['ti', 'de servicios de tecnología', 'IT services proposal'], ['proyecto-ti', 'de proyecto de tecnología', 'IT project proposal'],
  ['software', 'de desarrollo de software', 'Software development proposal'], ['venta-software', 'de venta de software', 'Software sales proposal'], ['app', 'de aplicación móvil', 'Mobile app proposal'],
  ['web', 'de diseño y desarrollo web', 'Website development proposal'], ['rediseno-web', 'de rediseño de sitio web', 'Website redesign proposal'], ['mantenimiento-web', 'de mantenimiento de sitio web', 'Website maintenance proposal'],
  ['interiores', 'de diseño de interiores', 'Interior design proposal'], ['alquiler', 'de alquiler', 'Lease proposal'], ['manufactura', 'de manufactura', 'Manufacturing proposal'],
  ['pintura', 'de pintura', 'Painting proposal'], ['plagas', 'de control de plagas', 'Pest control proposal'], ['fotografia', 'de fotografía', 'Photography proposal'],
  ['fotografia-bodas', 'de fotografía de bodas', 'Wedding photography proposal'], ['bodas', 'de organización de bodas', 'Wedding planning proposal'], ['plomeria', 'de plomería', 'Plumbing proposal'],
  ['administracion-propiedades', 'de administración de propiedades', 'Property management proposal'], ['inmobiliaria', 'inmobiliaria', 'Real estate proposal'], ['desarrollo-inmobiliario', 'de desarrollo inmobiliario', 'Real estate development proposal'],
  ['techos', 'de techos e impermeabilización', 'Roofing proposal'], ['seguridad', 'de servicios de seguridad', 'Security proposal'], ['conferencia', 'de conferencia o charla', 'Speaking engagement proposal'],
  ['viajes', 'de viajes y turismo', 'Travel proposal'],
];

const proposals = PROPOSALS.map(([id, es, en]) =>
  doc(
    `propuesta-${id}`,
    'propuestas',
    [`Propuesta ${es}`, en],
    ['Para presentar su oferta a un cliente o aliado con alcance, plazo y precio claros.', 'To present your offer to a customer or partner with clear scope, timing and price.'],
    [
      T('empresa', 'Quien presenta la propuesta', 'Who presents the proposal'),
      T('contacto', 'Su teléfono y correo', 'Your phone and email'),
      T('cliente', 'A quién va dirigida', 'Who it is addressed to'),
      TA('necesidad', 'Necesidad u oportunidad', 'Need or opportunity'),
      TA('solucion', 'Qué propone', 'What you propose'),
      TA('alcance', 'Alcance y entregables', 'Scope and deliverables'),
      T('plazo', 'Plazo o cronograma', 'Timeline'),
      M('precio', 'Inversión total', 'Total investment'),
      T('forma_pago', 'Forma de pago', 'Payment terms'),
      TA('experiencia', 'Experiencia y referencias', 'Experience and references', OPT),
      N('validez', 'Días de validez de la propuesta', 'Days the proposal is valid'),
      D('fecha', 'Fecha', 'Date'),
    ],
    `Presentada por: {{empresa}} ({{contacto}})
Dirigida a: {{cliente}}
Fecha: {{fecha}}

## 1. Necesidad u oportunidad

{{necesidad}}

## 2. Nuestra propuesta

{{solucion}}

## 3. Alcance y entregables

{{alcance}}

## 4. Plazo

{{plazo}}

## 5. Inversión y forma de pago

La inversión total es de {{precio}}, pagadera así: {{forma_pago}}.

{{#if experiencia}}## 6. Experiencia y referencias

{{experiencia}}

{{/if}}## Validez

Esta propuesta es válida por {{validez}} días a partir de su fecha. No constituye un contrato hasta que las partes firmen el acuerdo correspondiente o {{cliente}} la acepte por escrito.`,
    { heading: `Propuesta ${es}`, nameField: 'cliente', signatures: [['empresa', 'QUIEN PROPONE'], ['cliente', 'ACEPTADO POR']] }
  )
);

const QUOTES = [
  ['precios', 'de precios', 'Price quote'], ['ventas', 'de ventas', 'Sales quote'], ['servicios', 'de servicios', 'Service quote'], ['trabajo', 'de trabajo', 'Job quote'],
  ['freelance', 'de trabajo independiente', 'Freelance quote'], ['contabilidad', 'de servicios de contabilidad', 'Accounting services quote'], ['construccion', 'de construcción', 'Construction quote'],
  ['contratista', 'de contratista', 'Contractor quote'], ['catering', 'de catering', 'Catering quote'], ['eventos', 'de organización de eventos', 'Event management quote'],
  ['patrocinio', 'de patrocinio', 'Sponsorship quote'], ['jardineria', 'de jardinería', 'Landscaping quote'], ['diseno-grafico', 'de diseño gráfico', 'Graphic design quote'],
  ['logo', 'de diseño de logotipo', 'Logo design quote'], ['seguros', 'de seguros', 'Insurance quote'], ['estudio-mercado', 'de estudio de mercado', 'Market research quote'],
  ['pintura', 'de pintura', 'Painting quote'], ['fotografia', 'de fotografía', 'Photography quote'], ['radio', 'de publicidad en radio', 'Radio advertising quote'],
  ['inmobiliaria', 'de desarrollo inmobiliario', 'Real estate development quote'], ['techos', 'de techos', 'Roofing quote'], ['serigrafia', 'de serigrafía e impresión', 'Screen printing quote'],
  ['software', 'de software', 'Software quote'], ['web', 'de sitio web', 'Website quote'], ['mantenimiento-web', 'de mantenimiento de sitio web', 'Website maintenance quote'],
  ['bodas', 'de organización de bodas', 'Wedding planning quote'],
];

const quotes = QUOTES.map(([id, es, en]) =>
  doc(
    `cotizacion-${id}`,
    'propuestas',
    [`Cotización ${es}`, en],
    ['Para informar a un cliente el precio de sus bienes o servicios, con validez definida.', 'To tell a customer the price of your goods or services, valid for a set time.'],
    [
      ...sellerBuyer,
      T('numero', 'Número de cotización', 'Quote number'),
      TA('detalle', 'Detalle (descripción, cantidad y precio de cada renglón)', 'Items (description, quantity and price of each line)'),
      M('precio', 'Total', 'Total'),
      ITBIS,
      T('entrega', 'Plazo de entrega o ejecución', 'Delivery or completion time'),
      T('forma_pago', 'Forma de pago', 'Payment terms'),
      N('validez', 'Días de validez', 'Days valid'),
      D('fecha', 'Fecha', 'Date'),
    ],
    `Núm. {{numero}} · {{fecha}}

De: {{empresa}}, RNC o cédula núm. {{rnc}} ({{contacto}})
Para: {{cliente}}

## Detalle

{{detalle}}

## Total

{{precio}}. Este precio {{itbis}}.

## Condiciones

Plazo de entrega o ejecución: {{entrega}}.
Forma de pago: {{forma_pago}}.
Validez: {{validez}} días a partir de la fecha. Pasado ese plazo los precios pueden variar.

Para aceptar esta cotización, devuélvala firmada.`,
    { heading: `Cotización ${es}`, nameField: 'cliente', signatures: [['empresa', 'QUIEN COTIZA'], ['cliente', 'ACEPTADO POR']] }
  )
);

const invoice = (id, title, extraNote) =>
  doc(
    id,
    'propuestas',
    title,
    ['Para cobrar bienes o servicios. No sustituye el comprobante fiscal (NCF) que exige la DGII.', 'To bill goods or services. It does not replace the tax receipt (NCF) required by the tax authority.'],
    [
      ...sellerBuyer,
      T('cliente_rnc', 'RNC o cédula del cliente', 'Customer tax ID or ID number', OPT),
      T('numero', 'Número de factura', 'Invoice number'),
      T('ncf', 'Número de comprobante fiscal (NCF)', 'Tax receipt number (NCF)', OPT),
      TA('detalle', 'Detalle (descripción, cantidad y precio de cada renglón)', 'Items (description, quantity and price of each line)'),
      M('precio', 'Total a pagar', 'Total due'),
      ITBIS,
      D('vence', 'Fecha límite de pago', 'Due date'),
      T('forma_pago', 'Cómo pagar (cuenta bancaria u otro medio)', 'How to pay (bank account or other)'),
      D('fecha', 'Fecha', 'Date'),
    ],
    `Núm. {{numero}} · {{fecha}}{{#if ncf}}
NCF: {{ncf}}{{/if}}

Emitida por: {{empresa}}, RNC o cédula núm. {{rnc}} ({{contacto}})
Cliente: {{cliente}}{{#if cliente_rnc}}, RNC o cédula núm. {{cliente_rnc}}{{/if}}

## Detalle

{{detalle}}

## Total a pagar

{{precio}}. Este monto {{itbis}}.

## Pago

Fecha límite de pago: {{vence}}.
Forma de pago: {{forma_pago}}.

${extraNote}`,
    { nameField: 'cliente' }
  );

const others = [
  invoice('factura', ['Factura', 'Invoice'], 'Gracias por su preferencia.'),
  invoice('factura-patrocinio', ['Factura de patrocinio', 'Sponsorship invoice'], 'Gracias por su patrocinio.'),
  doc(
    'orden-compra', 'propuestas', ['Orden de compra', 'Purchase order'],
    ['Para pedir formalmente bienes o servicios a un suplidor.', 'To formally order goods or services from a supplier.'],
    [
      T('empresa', 'Quien compra', 'Buyer'), T('rnc', 'RNC o cédula del comprador', 'Buyer tax ID or ID number'), T('suplidor', 'Suplidor', 'Supplier'), T('numero', 'Número de orden', 'Order number'),
      TA('detalle', 'Detalle (descripción, cantidad y precio de cada renglón)', 'Items (description, quantity and price of each line)'), M('precio', 'Total', 'Total'), ITBIS,
      T('entrega', 'Lugar y fecha de entrega', 'Delivery place and date'), T('forma_pago', 'Forma de pago', 'Payment terms'), D('fecha', 'Fecha', 'Date'),
    ],
    `Núm. {{numero}} · {{fecha}}

Comprador: {{empresa}}, RNC o cédula núm. {{rnc}}
Suplidor: {{suplidor}}

## Detalle del pedido

{{detalle}}

## Total

{{precio}}. Este precio {{itbis}}.

## Condiciones

Entrega: {{entrega}}.
Forma de pago: {{forma_pago}}.
El suplidor garantiza que los bienes son nuevos, conformes a lo pedido y libres de defectos. El comprador podrá rechazar los que no lo sean dentro de los cinco (5) días siguientes a la entrega. La aceptación de esta orden por el suplidor forma un contrato entre las partes.`,
    { nameField: 'suplidor', signatures: [['empresa', 'EL COMPRADOR'], ['suplidor', 'ACEPTADO POR EL SUPLIDOR']] }
  ),
  doc(
    'recibo-compra', 'propuestas', ['Recibo de compra', 'Purchase receipt'],
    ['Constancia de que un cliente pagó una compra.', 'Proof that a customer paid for a purchase.'],
    [T('empresa', 'Quien vende', 'Seller'), T('rnc', 'RNC o cédula del vendedor', 'Seller tax ID or ID number'), T('cliente', 'Quien paga', 'Payer'), T('numero', 'Número de recibo', 'Receipt number'),
      TA('detalle', 'Qué se compró', 'What was purchased'), M('precio', 'Monto recibido', 'Amount received'), T('medio', 'Medio de pago', 'Payment method'), D('fecha', 'Fecha', 'Date')],
    `Núm. {{numero}} · {{fecha}}

{{empresa}}, RNC o cédula núm. {{rnc}}, declara haber recibido de {{cliente}} la suma de {{precio}}, mediante {{medio}}, por concepto de: {{detalle}}`,
    { nameField: 'cliente', signatures: [['empresa', 'RECIBIDO POR']] }
  ),
  doc(
    'solicitud-propuestas', 'propuestas', ['Solicitud de propuestas', 'Request for proposal (RFP)'],
    ['Para invitar a varios suplidores a presentar ofertas comparables.', 'To invite several suppliers to submit comparable offers.'],
    [T('empresa', 'Quien solicita', 'Requesting company'), T('contacto', 'Contacto para preguntas y entrega', 'Contact for questions and submission'), T('proyecto', 'Nombre del proyecto', 'Project name'),
      TA('antecedentes', 'Antecedentes', 'Background'), TA('alcance', 'Qué se necesita', 'What is needed'), TA('requisitos', 'Qué debe incluir la propuesta', 'What the proposal must include'),
      TA('criterios', 'Criterios de evaluación', 'Evaluation criteria'), D('limite', 'Fecha límite de entrega', 'Submission deadline'), D('fecha', 'Fecha', 'Date')],
    `Proyecto: {{proyecto}}
Solicitante: {{empresa}}
Fecha: {{fecha}}

## 1. Antecedentes

{{antecedentes}}

## 2. Alcance requerido

{{alcance}}

## 3. Contenido de la propuesta

{{requisitos}}

## 4. Criterios de evaluación

{{criterios}}

## 5. Entrega

Las propuestas se recibirán hasta el {{limite}}. Contacto: {{contacto}}.

## 6. Condiciones

Esta solicitud no obliga a {{empresa}} a contratar. Los costos de preparar la propuesta corren por cuenta de cada oferente. La información compartida es confidencial.`,
    { nameField: 'proyecto' }
  ),
  doc(
    'plan-negocios', 'propuestas', ['Plan de negocios', 'Business plan'],
    ['Para ordenar su idea de negocio y presentarla a socios, bancos o inversionistas.', 'To organize your business idea and present it to partners, banks or investors.'],
    [T('empresa', 'Nombre del negocio', 'Business name'), T('autor', 'Preparado por', 'Prepared by'), TA('resumen', 'Resumen ejecutivo', 'Executive summary'), TA('producto', 'Productos o servicios', 'Products or services'),
      TA('mercado', 'Mercado y clientes', 'Market and customers'), TA('competencia', 'Competencia y ventaja', 'Competition and advantage'), TA('mercadeo', 'Plan de mercadeo y ventas', 'Marketing and sales plan'),
      TA('operacion', 'Operación y equipo', 'Operations and team'), TA('finanzas', 'Inversión, costos e ingresos proyectados', 'Investment, costs and projected income'), TA('financiamiento', 'Financiamiento que se solicita', 'Funding requested', OPT), D('fecha', 'Fecha', 'Date')],
    `{{empresa}}
Preparado por {{autor}} · {{fecha}}

## 1. Resumen ejecutivo

{{resumen}}

## 2. Productos o servicios

{{producto}}

## 3. Mercado y clientes

{{mercado}}

## 4. Competencia y ventaja competitiva

{{competencia}}

## 5. Mercadeo y ventas

{{mercadeo}}

## 6. Operación y equipo

{{operacion}}

## 7. Plan financiero

{{finanzas}}

{{#if financiamiento}}## 8. Financiamiento solicitado

{{financiamiento}}

{{/if}}Este documento es confidencial y contiene proyecciones que pueden no cumplirse.`
  ),
  doc(
    'alcance-trabajo', 'propuestas', ['Declaración de alcance de trabajo (SOW)', 'Statement of work'],
    ['Para definir un encargo concreto bajo un contrato de servicios existente.', 'To define a specific assignment under an existing services contract.'],
    [T('cliente', 'Cliente', 'Client'), T('empresa', 'Prestador', 'Provider'), D('contrato', 'Fecha del contrato principal', 'Date of the main contract'), TA('alcance', 'Trabajo a realizar', 'Work to be done'),
      TA('entregables', 'Entregables y fechas', 'Deliverables and dates'), TA('criterios', 'Criterios de aceptación', 'Acceptance criteria'), M('precio', 'Precio', 'Price'), T('forma_pago', 'Forma de pago', 'Payment terms'), D('fecha', 'Fecha', 'Date')],
    `Este alcance de trabajo forma parte del contrato de servicios suscrito entre {{cliente}} (EL CLIENTE) y {{empresa}} (EL PRESTADOR) el {{contrato}}, cuyas cláusulas se le aplican. En caso de contradicción prevalece el contrato.

## 1. Trabajo a realizar

{{alcance}}

## 2. Entregables y fechas

{{entregables}}

## 3. Criterios de aceptación

{{criterios}}

EL CLIENTE tendrá diez (10) días para revisar cada entregable. Si no formula observaciones por escrito en ese plazo, se considerará aceptado.

## 4. Precio y forma de pago

{{precio}}, pagadero así: {{forma_pago}}.

Firmado el {{fecha}}.`,
    { nameField: 'cliente', signatures: [['cliente', 'EL CLIENTE'], ['empresa', 'EL PRESTADOR']] }
  ),
];

module.exports = [...proposals, ...quotes, ...others];
