// Commercial documents: proposals, quotes, invoices, orders and plans.
const { T, TA, M, N, D, S, OPT, doc } = require('./_build');

const ITBIS = S('itbis', 'ITBIS', 'ITBIS (VAT)', 'ITBIS (MwSt.)', [
  ['no', 'El precio no incluye ITBIS', 'Price does not include ITBIS', 'Der Preis enthält kein ITBIS', 'no incluye el ITBIS'],
  ['si', 'El precio incluye ITBIS', 'Price includes ITBIS', 'Der Preis enthält ITBIS', 'incluye el ITBIS'],
  ['exento', 'Exento de ITBIS', 'Exempt from ITBIS', 'Von ITBIS befreit', 'corresponde a bienes o servicios exentos del ITBIS'],
]);
const sellerBuyer = [
  T('empresa', 'Su nombre o empresa', 'Your name or company', 'Ihr Name oder Unternehmen'),
  T('rnc', 'Su RNC o cédula', 'Your tax ID (RNC) or ID number', 'Ihre Steuernummer (RNC) oder Ausweisnummer'),
  T('contacto', 'Su teléfono y correo', 'Your phone and email', 'Ihre Telefonnummer und E-Mail'),
  T('cliente', 'Cliente', 'Customer', 'Kunde'),
];

// [id, es, en, de]
const PROPOSALS = [
  ['comercial', 'comercial', 'Business proposal', 'Geschäftsangebot'], ['servicios', 'de servicios', 'Service proposal', 'Dienstleistungsangebot'], ['proyecto', 'de proyecto', 'Project proposal', 'Projektangebot'],
  ['ventas', 'de ventas', 'Sales proposal', 'Verkaufsangebot'], ['licitacion', 'para licitación u oferta', 'Bid proposal', 'Angebot für eine Ausschreibung'], ['tecnica', 'técnica', 'Technical proposal', 'Technisches Angebot'],
  ['presupuesto', 'de presupuesto', 'Budget proposal', 'Budgetangebot'], ['alianza', 'de alianza de negocios', 'Business partnership proposal', 'Angebot für eine Geschäftspartnerschaft'], ['inversion', 'de inversión', 'Investment proposal', 'Investitionsvorschlag'],
  ['financiamiento', 'de financiamiento', 'Financial funding proposal', 'Antrag auf Finanzierung'], ['capital', 'para inversionistas de capital', 'Venture capital proposal', 'Vorschlag für Risikokapitalgeber'], ['subvencion', 'de subvención o donación', 'Grant proposal', 'Förderantrag'],
  ['investigacion', 'de investigación', 'Research proposal', 'Forschungsvorschlag'], ['tesis', 'de tesis', 'Thesis proposal', 'Exposé für eine Abschlussarbeit'], ['patrocinio', 'de patrocinio', 'Sponsorship proposal', 'Sponsoring-Angebot'],
  ['patrocinio-evento', 'de patrocinio de evento', 'Event sponsorship proposal', 'Sponsoring-Angebot für eine Veranstaltung'], ['patrocinio-musical', 'de patrocinio de artista o evento musical', 'Music sponsorship proposal', 'Sponsoring-Angebot für Musik'],
  ['contabilidad', 'de servicios de contabilidad', 'Accounting services proposal', 'Angebot für Buchhaltungsleistungen'], ['auditoria', 'de auditoría', 'Audit proposal', 'Angebot für eine Prüfung (Audit)'], ['publicidad', 'de publicidad', 'Advertising proposal', 'Werbeangebot'],
  ['radio', 'de publicidad en radio', 'Radio advertising proposal', 'Angebot für Radiowerbung'], ['arquitectura', 'de arquitectura', 'Architecture proposal', 'Architekturangebot'], ['ingenieria', 'de ingeniería', 'Engineering proposal', 'Ingenieurangebot'],
  ['panaderia', 'de negocio de panadería o repostería', 'Bakery business proposal', 'Geschäftsvorschlag für eine Bäckerei'], ['cafeteria', 'de negocio de cafetería', 'Coffee shop business proposal', 'Geschäftsvorschlag für ein Café'], ['libro', 'editorial (libro)', 'Book proposal', 'Buchexposé'],
  ['branding', 'de marca (branding)', 'Branding proposal', 'Branding-Angebot'], ['catering', 'de catering', 'Catering services proposal', 'Catering-Angebot'], ['limpieza', 'de servicios de limpieza', 'Cleaning service proposal', 'Angebot für Reinigungsleistungen'],
  ['limpieza-oficinas', 'de limpieza de oficinas', 'Office cleaning proposal', 'Angebot für Büroreinigung'], ['limpieza-hogar', 'de limpieza del hogar', 'House cleaning proposal', 'Angebot für Haushaltsreinigung'], ['lavanderia', 'de lavandería', 'Laundry services proposal', 'Angebot für Wäschereileistungen'],
  ['ventanas', 'de limpieza de ventanas y cristales', 'Window cleaning proposal', 'Angebot für Fensterreinigung'], ['redaccion', 'de redacción de contenidos', 'Copywriting proposal', 'Angebot für Texterstellung'], ['marketing', 'de mercadeo', 'Marketing proposal', 'Marketingangebot'],
  ['marketing-digital', 'de mercadeo digital', 'Digital marketing proposal', 'Angebot für digitales Marketing'], ['agencia', 'de agencia de mercadeo', 'Marketing agency proposal', 'Angebot einer Marketingagentur'], ['email-marketing', 'de mercadeo por correo electrónico', 'Email marketing proposal', 'Angebot für E-Mail-Marketing'],
  ['redes-sociales', 'de manejo de redes sociales', 'Social media marketing proposal', 'Angebot für Social-Media-Marketing'], ['pauta-digital', 'de publicidad digital pagada', 'PPC advertising proposal', 'Angebot für bezahlte Onlinewerbung (PPC)'], ['seo', 'de posicionamiento en buscadores (SEO)', 'SEO proposal', 'SEO-Angebot'],
  ['relaciones-publicas', 'de relaciones públicas', 'Public relations proposal', 'Angebot für Öffentlichkeitsarbeit'], ['estudio-mercado', 'de estudio de mercado', 'Market research proposal', 'Angebot für Marktforschung'], ['comercio-electronico', 'de comercio electrónico', 'E-commerce proposal', 'E-Commerce-Angebot'],
  ['equipos', 'de compra de equipos', 'Equipment purchase proposal', 'Angebot für den Kauf von Ausrüstung'], ['evento', 'de evento', 'Event proposal', 'Veranstaltungsangebot'], ['gestion-eventos', 'de organización de eventos', 'Event management proposal', 'Angebot für Veranstaltungsorganisation'],
  ['mercadeo-eventos', 'de mercadeo de eventos', 'Event marketing proposal', 'Angebot für Veranstaltungsmarketing'], ['pelicula', 'de producción audiovisual', 'Film or video proposal', 'Angebot für eine Film- oder Videoproduktion'], ['videojuego', 'de desarrollo de videojuego', 'Game development proposal', 'Angebot für Spieleentwicklung'],
  ['jardineria', 'de jardinería y paisajismo', 'Landscaping proposal', 'Angebot für Garten- und Landschaftsbau'], ['diseno-grafico', 'de diseño gráfico', 'Graphic design proposal', 'Angebot für Grafikdesign'], ['logo', 'de diseño de logotipo', 'Logo design proposal', 'Angebot für Logodesign'],
  ['recursos-humanos', 'de recursos humanos', 'HR proposal', 'Personalangebot (HR)'], ['reclutamiento', 'de reclutamiento', 'Recruitment proposal', 'Angebot für Personalgewinnung'], ['capacitacion', 'de capacitación', 'Training proposal', 'Schulungsangebot'],
  ['climatizacion', 'de aires acondicionados', 'HVAC services proposal', 'Angebot für Klimatechnik'], ['ti', 'de servicios de tecnología', 'IT services proposal', 'Angebot für IT-Dienstleistungen'], ['proyecto-ti', 'de proyecto de tecnología', 'IT project proposal', 'Angebot für ein IT-Projekt'],
  ['software', 'de desarrollo de software', 'Software development proposal', 'Angebot für Softwareentwicklung'], ['venta-software', 'de venta de software', 'Software sales proposal', 'Angebot für Softwareverkauf'], ['app', 'de aplicación móvil', 'Mobile app proposal', 'Angebot für eine mobile App'],
  ['web', 'de diseño y desarrollo web', 'Website development proposal', 'Angebot für Website-Entwicklung'], ['rediseno-web', 'de rediseño de sitio web', 'Website redesign proposal', 'Angebot für eine Website-Überarbeitung'], ['mantenimiento-web', 'de mantenimiento de sitio web', 'Website maintenance proposal', 'Angebot für Website-Wartung'],
  ['interiores', 'de diseño de interiores', 'Interior design proposal', 'Angebot für Innenarchitektur'], ['alquiler', 'de alquiler', 'Lease proposal', 'Mietangebot'], ['manufactura', 'de manufactura', 'Manufacturing proposal', 'Fertigungsangebot'],
  ['pintura', 'de pintura', 'Painting proposal', 'Angebot für Malerarbeiten'], ['plagas', 'de control de plagas', 'Pest control proposal', 'Angebot für Schädlingsbekämpfung'], ['fotografia', 'de fotografía', 'Photography proposal', 'Fotografieangebot'],
  ['fotografia-bodas', 'de fotografía de bodas', 'Wedding photography proposal', 'Angebot für Hochzeitsfotografie'], ['bodas', 'de organización de bodas', 'Wedding planning proposal', 'Angebot für Hochzeitsplanung'], ['plomeria', 'de plomería', 'Plumbing proposal', 'Angebot für Sanitärarbeiten'],
  ['administracion-propiedades', 'de administración de propiedades', 'Property management proposal', 'Angebot für Hausverwaltung'], ['inmobiliaria', 'inmobiliaria', 'Real estate proposal', 'Immobilienangebot'], ['desarrollo-inmobiliario', 'de desarrollo inmobiliario', 'Real estate development proposal', 'Angebot für Immobilienentwicklung'],
  ['techos', 'de techos e impermeabilización', 'Roofing proposal', 'Angebot für Dacharbeiten'], ['seguridad', 'de servicios de seguridad', 'Security proposal', 'Angebot für Sicherheitsdienste'], ['conferencia', 'de conferencia o charla', 'Speaking engagement proposal', 'Angebot für einen Vortrag'],
  ['viajes', 'de viajes y turismo', 'Travel proposal', 'Reiseangebot'],
];

const proposals = PROPOSALS.map(([id, es, en, de]) =>
  doc(
    `propuesta-${id}`,
    'propuestas',
    [`Propuesta ${es}`, en, de],
    ['Para presentar su oferta a un cliente o aliado con alcance, plazo y precio claros.', 'To present your offer to a customer or partner with clear scope, timing and price.', 'Um einem Kunden oder Partner Ihr Angebot mit klarem Umfang, Zeitrahmen und Preis vorzustellen.'],
    [
      T('empresa', 'Quien presenta la propuesta', 'Who presents the proposal', 'Wer das Angebot vorlegt'),
      T('contacto', 'Su teléfono y correo', 'Your phone and email', 'Ihre Telefonnummer und E-Mail'),
      T('cliente', 'A quién va dirigida', 'Who it is addressed to', 'An wen es gerichtet ist'),
      TA('necesidad', 'Necesidad u oportunidad', 'Need or opportunity', 'Bedarf oder Gelegenheit'),
      TA('solucion', 'Qué propone', 'What you propose', 'Was Sie vorschlagen'),
      TA('alcance', 'Alcance y entregables', 'Scope and deliverables', 'Umfang und Leistungen'),
      T('plazo', 'Plazo o cronograma', 'Timeline', 'Zeitplan'),
      M('precio', 'Inversión total', 'Total investment', 'Gesamtinvestition'),
      T('forma_pago', 'Forma de pago', 'Payment terms', 'Zahlungsbedingungen'),
      TA('experiencia', 'Experiencia y referencias', 'Experience and references', 'Erfahrung und Referenzen', OPT),
      N('validez', 'Días de validez de la propuesta', 'Days the proposal is valid', 'Gültigkeit des Angebots in Tagen'),
      D('fecha', 'Fecha', 'Date', 'Datum'),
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
  ['precios', 'de precios', 'Price quote', 'Preisangebot'], ['ventas', 'de ventas', 'Sales quote', 'Kostenvoranschlag für den Verkauf'], ['servicios', 'de servicios', 'Service quote', 'Kostenvoranschlag für Dienstleistungen'], ['trabajo', 'de trabajo', 'Job quote', 'Kostenvoranschlag für einen Auftrag'],
  ['freelance', 'de trabajo independiente', 'Freelance quote', 'Kostenvoranschlag für Freelancer'], ['contabilidad', 'de servicios de contabilidad', 'Accounting services quote', 'Kostenvoranschlag für Buchhaltungsleistungen'], ['construccion', 'de construcción', 'Construction quote', 'Kostenvoranschlag für Bauarbeiten'],
  ['contratista', 'de contratista', 'Contractor quote', 'Kostenvoranschlag eines Auftragnehmers'], ['catering', 'de catering', 'Catering quote', 'Kostenvoranschlag für Catering'], ['eventos', 'de organización de eventos', 'Event management quote', 'Kostenvoranschlag für Veranstaltungsorganisation'],
  ['patrocinio', 'de patrocinio', 'Sponsorship quote', 'Kostenvoranschlag für Sponsoring'], ['jardineria', 'de jardinería', 'Landscaping quote', 'Kostenvoranschlag für Garten- und Landschaftsbau'], ['diseno-grafico', 'de diseño gráfico', 'Graphic design quote', 'Kostenvoranschlag für Grafikdesign'],
  ['logo', 'de diseño de logotipo', 'Logo design quote', 'Kostenvoranschlag für Logodesign'], ['seguros', 'de seguros', 'Insurance quote', 'Versicherungsangebot'], ['estudio-mercado', 'de estudio de mercado', 'Market research quote', 'Kostenvoranschlag für Marktforschung'],
  ['pintura', 'de pintura', 'Painting quote', 'Kostenvoranschlag für Malerarbeiten'], ['fotografia', 'de fotografía', 'Photography quote', 'Kostenvoranschlag für Fotografie'], ['radio', 'de publicidad en radio', 'Radio advertising quote', 'Kostenvoranschlag für Radiowerbung'],
  ['inmobiliaria', 'de desarrollo inmobiliario', 'Real estate development quote', 'Kostenvoranschlag für Immobilienentwicklung'], ['techos', 'de techos', 'Roofing quote', 'Kostenvoranschlag für Dacharbeiten'], ['serigrafia', 'de serigrafía e impresión', 'Screen printing quote', 'Kostenvoranschlag für Siebdruck'],
  ['software', 'de software', 'Software quote', 'Kostenvoranschlag für Software'], ['web', 'de sitio web', 'Website quote', 'Kostenvoranschlag für eine Website'], ['mantenimiento-web', 'de mantenimiento de sitio web', 'Website maintenance quote', 'Kostenvoranschlag für Website-Wartung'],
  ['bodas', 'de organización de bodas', 'Wedding planning quote', 'Kostenvoranschlag für Hochzeitsplanung'],
];

const quotes = QUOTES.map(([id, es, en, de]) =>
  doc(
    `cotizacion-${id}`,
    'propuestas',
    [`Cotización ${es}`, en, de],
    ['Para informar a un cliente el precio de sus bienes o servicios, con validez definida.', 'To tell a customer the price of your goods or services, valid for a set time.', 'Um einem Kunden den Preis Ihrer Waren oder Dienstleistungen mitzuteilen, gültig für eine bestimmte Zeit.'],
    [
      ...sellerBuyer,
      T('numero', 'Número de cotización', 'Quote number', 'Angebotsnummer'),
      TA('detalle', 'Detalle (descripción, cantidad y precio de cada renglón)', 'Items (description, quantity and price of each line)', 'Positionen (Beschreibung, Menge und Preis jeder Zeile)'),
      M('precio', 'Total', 'Total', 'Gesamtbetrag'),
      ITBIS,
      T('entrega', 'Plazo de entrega o ejecución', 'Delivery or completion time', 'Liefer- oder Ausführungszeit'),
      T('forma_pago', 'Forma de pago', 'Payment terms', 'Zahlungsbedingungen'),
      N('validez', 'Días de validez', 'Days valid', 'Gültigkeit in Tagen'),
      D('fecha', 'Fecha', 'Date', 'Datum'),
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
    ['Para cobrar bienes o servicios. No sustituye el comprobante fiscal (NCF) que exige la DGII.', 'To bill goods or services. It does not replace the tax receipt (NCF) required by the tax authority.', 'Um Waren oder Dienstleistungen in Rechnung zu stellen. Sie ersetzt nicht den Steuerbeleg (NCF), den die Steuerbehörde verlangt.'],
    [
      ...sellerBuyer,
      T('cliente_rnc', 'RNC o cédula del cliente', 'Customer tax ID or ID number', 'Steuer- oder Ausweisnummer des Kunden', OPT),
      T('numero', 'Número de factura', 'Invoice number', 'Rechnungsnummer'),
      T('ncf', 'Número de comprobante fiscal (NCF)', 'Tax receipt number (NCF)', 'Steuerbelegnummer (NCF)', OPT),
      TA('detalle', 'Detalle (descripción, cantidad y precio de cada renglón)', 'Items (description, quantity and price of each line)', 'Positionen (Beschreibung, Menge und Preis jeder Zeile)'),
      M('precio', 'Total a pagar', 'Total due', 'Fälliger Gesamtbetrag'),
      ITBIS,
      D('vence', 'Fecha límite de pago', 'Due date', 'Fälligkeitsdatum'),
      T('forma_pago', 'Cómo pagar (cuenta bancaria u otro medio)', 'How to pay (bank account or other)', 'Zahlungsweg (Bankkonto oder anderes)'),
      D('fecha', 'Fecha', 'Date', 'Datum'),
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
  invoice('factura', ['Factura', 'Invoice', 'Rechnung'], 'Gracias por su preferencia.'),
  invoice('factura-patrocinio', ['Factura de patrocinio', 'Sponsorship invoice', 'Sponsoring-Rechnung'], 'Gracias por su patrocinio.'),
  doc(
    'orden-compra', 'propuestas', ['Orden de compra', 'Purchase order', 'Bestellung'],
    ['Para pedir formalmente bienes o servicios a un suplidor.', 'To formally order goods or services from a supplier.', 'Um Waren oder Dienstleistungen förmlich bei einem Lieferanten zu bestellen.'],
    [
      T('empresa', 'Quien compra', 'Buyer', 'Käufer'), T('rnc', 'RNC o cédula del comprador', 'Buyer tax ID or ID number', 'Steuer- oder Ausweisnummer des Käufers'), T('suplidor', 'Suplidor', 'Supplier', 'Lieferant'), T('numero', 'Número de orden', 'Order number', 'Bestellnummer'),
      TA('detalle', 'Detalle (descripción, cantidad y precio de cada renglón)', 'Items (description, quantity and price of each line)', 'Positionen (Beschreibung, Menge und Preis jeder Zeile)'), M('precio', 'Total', 'Total', 'Gesamtbetrag'), ITBIS,
      T('entrega', 'Lugar y fecha de entrega', 'Delivery place and date', 'Lieferort und Lieferdatum'), T('forma_pago', 'Forma de pago', 'Payment terms', 'Zahlungsbedingungen'), D('fecha', 'Fecha', 'Date', 'Datum'),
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
    'recibo-compra', 'propuestas', ['Recibo de compra', 'Purchase receipt', 'Kaufquittung'],
    ['Constancia de que un cliente pagó una compra.', 'Proof that a customer paid for a purchase.', 'Nachweis, dass ein Kunde einen Kauf bezahlt hat.'],
    [T('empresa', 'Quien vende', 'Seller', 'Verkäufer'), T('rnc', 'RNC o cédula del vendedor', 'Seller tax ID or ID number', 'Steuer- oder Ausweisnummer des Verkäufers'), T('cliente', 'Quien paga', 'Payer', 'Zahlende Person'), T('numero', 'Número de recibo', 'Receipt number', 'Quittungsnummer'),
      TA('detalle', 'Qué se compró', 'What was purchased', 'Was gekauft wurde'), M('precio', 'Monto recibido', 'Amount received', 'Erhaltener Betrag'), T('medio', 'Medio de pago', 'Payment method', 'Zahlungsweise'), D('fecha', 'Fecha', 'Date', 'Datum')],
    `Núm. {{numero}} · {{fecha}}

{{empresa}}, RNC o cédula núm. {{rnc}}, declara haber recibido de {{cliente}} la suma de {{precio}}, mediante {{medio}}, por concepto de: {{detalle}}`,
    { nameField: 'cliente', signatures: [['empresa', 'RECIBIDO POR']] }
  ),
  doc(
    'solicitud-propuestas', 'propuestas', ['Solicitud de propuestas', 'Request for proposal (RFP)', 'Angebotsanfrage (RFP)'],
    ['Para invitar a varios suplidores a presentar ofertas comparables.', 'To invite several suppliers to submit comparable offers.', 'Um mehrere Lieferanten einzuladen, vergleichbare Angebote einzureichen.'],
    [T('empresa', 'Quien solicita', 'Requesting company', 'Anfragendes Unternehmen'), T('contacto', 'Contacto para preguntas y entrega', 'Contact for questions and submission', 'Ansprechpartner für Fragen und Einreichung'), T('proyecto', 'Nombre del proyecto', 'Project name', 'Projektname'),
      TA('antecedentes', 'Antecedentes', 'Background', 'Hintergrund'), TA('alcance', 'Qué se necesita', 'What is needed', 'Was benötigt wird'), TA('requisitos', 'Qué debe incluir la propuesta', 'What the proposal must include', 'Was das Angebot enthalten muss'),
      TA('criterios', 'Criterios de evaluación', 'Evaluation criteria', 'Bewertungskriterien'), D('limite', 'Fecha límite de entrega', 'Submission deadline', 'Einreichungsfrist'), D('fecha', 'Fecha', 'Date', 'Datum')],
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
    'plan-negocios', 'propuestas', ['Plan de negocios', 'Business plan', 'Businessplan'],
    ['Para ordenar su idea de negocio y presentarla a socios, bancos o inversionistas.', 'To organize your business idea and present it to partners, banks or investors.', 'Um Ihre Geschäftsidee zu ordnen und Partnern, Banken oder Investoren vorzustellen.'],
    [T('empresa', 'Nombre del negocio', 'Business name', 'Name des Unternehmens'), T('autor', 'Preparado por', 'Prepared by', 'Erstellt von'), TA('resumen', 'Resumen ejecutivo', 'Executive summary', 'Zusammenfassung'), TA('producto', 'Productos o servicios', 'Products or services', 'Produkte oder Dienstleistungen'),
      TA('mercado', 'Mercado y clientes', 'Market and customers', 'Markt und Kunden'), TA('competencia', 'Competencia y ventaja', 'Competition and advantage', 'Wettbewerb und Vorteil'), TA('mercadeo', 'Plan de mercadeo y ventas', 'Marketing and sales plan', 'Marketing- und Vertriebsplan'),
      TA('operacion', 'Operación y equipo', 'Operations and team', 'Betrieb und Team'), TA('finanzas', 'Inversión, costos e ingresos proyectados', 'Investment, costs and projected income', 'Investition, Kosten und erwartete Einnahmen'), TA('financiamiento', 'Financiamiento que se solicita', 'Funding requested', 'Benötigte Finanzierung', OPT), D('fecha', 'Fecha', 'Date', 'Datum')],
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
    'alcance-trabajo', 'propuestas', ['Declaración de alcance de trabajo (SOW)', 'Statement of work', 'Leistungsbeschreibung (Statement of Work)'],
    ['Para definir un encargo concreto bajo un contrato de servicios existente.', 'To define a specific assignment under an existing services contract.', 'Um einen bestimmten Auftrag im Rahmen eines bestehenden Dienstleistungsvertrags festzulegen.'],
    [T('cliente', 'Cliente', 'Client', 'Kunde'), T('empresa', 'Prestador', 'Provider', 'Anbieter'), D('contrato', 'Fecha del contrato principal', 'Date of the main contract', 'Datum des Hauptvertrags'), TA('alcance', 'Trabajo a realizar', 'Work to be done', 'Auszuführende Arbeiten'),
      TA('entregables', 'Entregables y fechas', 'Deliverables and dates', 'Leistungen und Termine'), TA('criterios', 'Criterios de aceptación', 'Acceptance criteria', 'Abnahmekriterien'), M('precio', 'Precio', 'Price', 'Preis'), T('forma_pago', 'Forma de pago', 'Payment terms', 'Zahlungsbedingungen'), D('fecha', 'Fecha', 'Date', 'Datum')],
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
