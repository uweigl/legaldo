// Business agreements.
const { T, TA, M, N, D, S, OPT, contract, single, letter, doc, C } = require('./_build');

const P1 = ['LA PRIMERA PARTE', 'Primera parte', 'First party', 'Erste Partei'];
const P2 = ['LA SEGUNDA PARTE', 'Segunda parte', 'Second party', 'Zweite Partei'];
const EXCL = S('exclusividad', 'Exclusividad', 'Exclusivity', 'Exklusivität', [
  ['no', 'No exclusivo', 'Non-exclusive', 'Nicht exklusiv', 'no exclusivo'],
  ['si', 'Exclusivo', 'Exclusive', 'Exklusiv', 'exclusivo'],
]);

// Confidentiality agreements where only one side discloses.
const nda = (id, es, en, de, sumEs, sumEn, sumDe, receiver, context) =>
  contract(
    id, 'negocios', [es, en, de], [sumEs, sumEn, sumDe],
    ['LA PARTE REVELADORA', 'Quien revela la información', 'Disclosing party', 'Offenlegende Partei'], receiver,
    [TA('proposito', 'Para qué se comparte la información', 'Why the information is shared', 'Wozu die Informationen weitergegeben werden'), N('anos', 'Años de confidencialidad', 'Years of confidentiality', 'Jahre der Geheimhaltung')],
    [
      ['Objeto', `[A] entregará a [B] información confidencial ${context}, con el siguiente propósito: {{proposito}}`],
      ['Información confidencial', 'Es confidencial toda información técnica, comercial, financiera, de clientes o de cualquier otra naturaleza que [A] entregue por cualquier medio y que no sea pública. No lo es la que [B] ya conocía legítimamente, la que se haga pública sin su culpa o la que deba revelar por orden de autoridad competente, previo aviso a [A].'],
      ['Obligaciones', '[B] se obliga a: (a) usar la información únicamente para el propósito indicado; (b) no revelarla a terceros; (c) protegerla con el mismo cuidado que su propia información reservada; y (d) devolverla o destruirla cuando [A] lo solicite.'],
      ['Propiedad', 'La información sigue siendo propiedad de [A]. Este acuerdo no otorga licencia ni derecho alguno sobre ella.'],
      ['Duración', 'Las obligaciones de confidencialidad se mantendrán durante {{anos}} años contados a partir de la firma.'],
      ['Incumplimiento', 'La violación de este acuerdo dará derecho a [A] a reclamar la reparación de los daños y perjuicios y a solicitar las medidas judiciales necesarias para hacer cesar la divulgación.'],
    ]
  );

module.exports = [
  nda('nda-unilateral', 'Acuerdo de confidencialidad unilateral', 'Unilateral non-disclosure agreement', 'Einseitige Geheimhaltungsvereinbarung', 'Cuando solo una parte comparte información reservada.', 'When only one party shares confidential information.', 'Wenn nur eine Partei vertrauliche Informationen weitergibt.', ['LA PARTE RECEPTORA', 'Quien recibe la información', 'Receiving party', 'Empfangende Partei'], 'en el marco de sus conversaciones'),
  nda('nda-empleado', 'Acuerdo de confidencialidad para empleados', 'Employee non-disclosure agreement', 'Geheimhaltungsvereinbarung für Mitarbeitende', 'Para que un empleado proteja la información de la empresa.', 'For an employee to protect company information.', 'Damit ein Mitarbeiter oder eine Mitarbeiterin die Informationen des Unternehmens schützt.', ['EL EMPLEADO', 'Empleado', 'Employee', 'Mitarbeiter/in'], 'con motivo de su relación de trabajo'),
  nda('nda-pasante', 'Acuerdo de confidencialidad para pasantes', 'Intern non-disclosure agreement', 'Geheimhaltungsvereinbarung für Praktikanten', 'Para que un pasante proteja la información de la empresa.', 'For an intern to protect company information.', 'Damit ein Praktikant oder eine Praktikantin die Informationen des Unternehmens schützt.', ['EL PASANTE', 'Pasante', 'Intern', 'Praktikant/in'], 'con motivo de su pasantía'),
  nda('nda-contratista', 'Acuerdo de confidencialidad para contratistas', 'Independent contractor non-disclosure agreement', 'Geheimhaltungsvereinbarung für freie Auftragnehmer', 'Para que un contratista independiente proteja su información.', 'For an independent contractor to protect your information.', 'Damit ein freier Auftragnehmer Ihre Informationen schützt.', ['EL CONTRATISTA', 'Contratista', 'Contractor', 'Auftragnehmer'], 'con motivo de los servicios que le presta'),
  nda('nda-plan-negocios', 'Acuerdo de confidencialidad para plan de negocios', 'Business plan non-disclosure agreement', 'Geheimhaltungsvereinbarung für einen Businessplan', 'Antes de mostrar su plan de negocios a un posible socio o inversionista.', 'Before showing your business plan to a potential partner or investor.', 'Bevor Sie Ihren Businessplan einem möglichen Partner oder Investor zeigen.', ['LA PARTE RECEPTORA', 'Quien recibe el plan', 'Receiving party', 'Empfangende Partei'], 'contenida en su plan de negocios, sus proyecciones y su modelo de operación'),
  nda('nda-fundadores', 'Acuerdo de confidencialidad entre fundadores o socios', 'Founders or partnership non-disclosure agreement', 'Geheimhaltungsvereinbarung zwischen Gründern oder Partnern', 'Para proteger la idea mientras se conversa con un posible socio fundador.', 'To protect the idea while talking with a potential co-founder.', 'Um die Idee zu schützen, während Sie mit einem möglichen Mitgründer sprechen.', ['EL POSIBLE SOCIO', 'Posible socio', 'Potential partner', 'Möglicher Partner'], 'sobre el proyecto de negocio que evalúan emprender juntos'),

  contract('no-competencia', 'negocios', ['Acuerdo de no competencia', 'Non-compete agreement', 'Wettbewerbsverbot'],
    ['Para limitar que un socio, vendedor de negocio o contratista compita por un tiempo.', 'To restrict a partner, business seller or contractor from competing for a time.', 'Um einem Partner, Verkäufer eines Unternehmens oder Auftragnehmer für eine bestimmte Zeit den Wettbewerb zu untersagen.'],
    ['EL BENEFICIARIO', 'Quien se protege', 'Protected party', 'Geschützte Partei'], ['EL OBLIGADO', 'Quien se obliga a no competir', 'Restricted party', 'Verpflichtete Partei'],
    [TA('actividad', 'Actividad restringida', 'Restricted activity', 'Untersagte Tätigkeit'), T('territorio', 'Territorio', 'Territory', 'Gebiet'), N('meses', 'Duración en meses', 'Duration in months', 'Dauer in Monaten'), TA('causa', 'Relación que justifica el acuerdo', 'Relationship that justifies the agreement', 'Beziehung, die die Vereinbarung rechtfertigt'), M('pena', 'Penalidad por violación', 'Penalty for breach', 'Vertragsstrafe bei Verstoß', OPT)],
    [
      ['Antecedentes', 'Las partes mantienen la siguiente relación: {{causa}}. Con motivo de ella, [B] ha tenido o tendrá acceso a clientes, información y conocimientos de [A].'],
      ['No competencia', '[B] se obliga a no realizar, por sí ni por persona interpuesta, la siguiente actividad: {{actividad}}, dentro del territorio de {{territorio}}, durante {{meses}} meses contados a partir de la firma.'],
      ['No captación', 'Durante el mismo plazo, [B] no ofrecerá empleo al personal de [A] ni desviará a sus clientes.'],
      ['Penalidad', 'La violación de este acuerdo obligará a [B] a pagar a [A] la suma de {{pena}} a título de cláusula penal, sin perjuicio de las demás acciones que correspondan.', 'pena'],
      ['Razonabilidad', 'Las partes reconocen que las restricciones son razonables en tiempo, territorio y objeto. Si un tribunal considera excesiva alguna, se reducirá a lo permitido.'],
    ]),

  contract('acuerdo-socios', 'negocios', ['Acuerdo de socios', 'Shareholders or founders agreement', 'Gesellschafter- oder Gründervereinbarung'],
    ['Para fijar entre dos socios las reglas de aportes, decisiones y salida.', 'To set rules between two partners on contributions, decisions and exit.', 'Um zwischen zwei Gesellschaftern Regeln zu Einlagen, Entscheidungen und Ausstieg festzulegen.'],
    ['EL PRIMER SOCIO', 'Primer socio', 'First partner', 'Erster Gesellschafter'], ['EL SEGUNDO SOCIO', 'Segundo socio', 'Second partner', 'Zweiter Gesellschafter'],
    [T('sociedad', 'Nombre de la sociedad', 'Company name', 'Name der Gesellschaft'), T('part_a', 'Participación del primer socio (%)', 'First partner share (%)', 'Anteil des ersten Gesellschafters (%)'), T('part_b', 'Participación del segundo socio (%)', 'Second partner share (%)', 'Anteil des zweiten Gesellschafters (%)'),
      TA('aportes', 'Aportes y funciones de cada socio', 'Contributions and roles of each partner', 'Einlagen und Aufgaben jedes Gesellschafters'), TA('reservadas', 'Decisiones que requieren acuerdo de ambos', 'Decisions requiring both partners', 'Entscheidungen, die beide Gesellschafter treffen müssen')],
    [
      ['Objeto', 'Los socios regulan sus relaciones como titulares de la sociedad {{sociedad}}, en la que [A] tiene el {{part_a}} % y [B] el {{part_b}} % del capital. Este acuerdo complementa los estatutos sociales.'],
      ['Aportes y funciones', '{{aportes}}'],
      ['Decisiones reservadas', 'Requerirán el voto favorable de ambos socios: {{reservadas}}'],
      ['Derecho de preferencia', 'El socio que desee vender su participación deberá ofrecerla primero al otro, por escrito y con indicación del precio. Este tendrá treinta (30) días para aceptar. Vencido el plazo, podrá venderla a un tercero en condiciones no más favorables.'],
      ['Acompañamiento', 'Si un socio recibe una oferta de un tercero por su participación, el otro tendrá derecho a vender la suya en las mismas condiciones.'],
      ['Dedicación y no competencia', 'Mientras sean socios, ninguno participará en negocios que compitan con la sociedad sin autorización escrita del otro.'],
      ['Bloqueo', 'Si los socios no logran acuerdo sobre una decisión reservada en sesenta (60) días, acudirán a mediación antes de cualquier acción judicial.'],
      C.conf,
    ]),

  contract('sociedad-participacion', 'negocios', ['Contrato de sociedad en participación (joint venture)', 'Joint venture or partnership agreement', 'Joint-Venture- oder Partnerschaftsvertrag'],
    ['Para emprender un negocio o proyecto en conjunto sin crear una nueva compañía.', 'To carry out a business or project together without forming a new company.', 'Um ein Geschäft oder Projekt gemeinsam durchzuführen, ohne eine neue Gesellschaft zu gründen.'],
    ['EL PRIMER PARTÍCIPE', 'Primer partícipe', 'First participant', 'Erster Beteiligter'], ['EL SEGUNDO PARTÍCIPE', 'Segundo partícipe', 'Second participant', 'Zweiter Beteiligter'],
    [TA('proyecto', 'Negocio o proyecto', 'Business or project', 'Geschäft oder Projekt'), TA('aportes', 'Aportes de cada parte', 'Contributions of each party', 'Beiträge jeder Partei'), T('reparto', 'Reparto de ganancias y pérdidas', 'Split of profits and losses', 'Aufteilung von Gewinnen und Verlusten', { hint: { es: 'Ej.: 50 % cada una.', en: 'E.g.: 50% each.', de: 'Z. B.: je 50 %.' } }),
      T('gestor', 'Quién administra', 'Who manages', 'Wer die Geschäfte führt'), T('duracion', 'Duración', 'Duration', 'Dauer')],
    [
      ['Objeto', 'Las partes acuerdan desarrollar en conjunto el siguiente negocio o proyecto: {{proyecto}}. Este contrato se rige por las disposiciones sobre sociedades accidentales o en participación de la Ley núm. 479-08 y no crea una persona jurídica.'],
      ['Aportes', '{{aportes}}'],
      ['Ganancias y pérdidas', 'Las ganancias y las pérdidas se distribuirán así: {{reparto}}. Las cuentas se liquidarán al menos cada trimestre.'],
      ['Administración', 'La gestión estará a cargo de {{gestor}}, quien llevará cuentas separadas, rendirá informe mensual y requerirá el consentimiento de la otra parte para actos fuera del giro ordinario.'],
      ['Duración', '{{duracion}}. A su término se liquidará el negocio y se devolverán los aportes en la medida en que subsistan.'],
      C.conf, C.assign, C.breach,
    ]),

  contract('memorando-entendimiento', 'negocios', ['Memorando de entendimiento', 'Memorandum of understanding', 'Absichtserklärung (Memorandum of Understanding)'],
    ['Para dejar constancia de una intención de colaborar antes del contrato definitivo.', 'To record an intention to collaborate before the final contract.', 'Um die Absicht zur Zusammenarbeit vor dem endgültigen Vertrag festzuhalten.'], P1, P2,
    [TA('proposito', 'Propósito de la colaboración', 'Purpose of the collaboration', 'Zweck der Zusammenarbeit'), TA('compromisos', 'Qué hará cada parte', 'What each party will do', 'Was jede Partei tun wird'), N('meses', 'Vigencia en meses', 'Term in months', 'Laufzeit in Monaten')],
    [
      ['Propósito', '{{proposito}}'],
      ['Compromisos', '{{compromisos}}'],
      ['Naturaleza', 'Este memorando expresa la intención de las partes y no las obliga a firmar un contrato definitivo ni a realizar desembolsos. Solo son obligatorias las cláusulas de confidencialidad, vigencia y ley aplicable.'],
      C.conf,
      ['Vigencia', 'Este memorando tendrá una vigencia de {{meses}} meses. Cualquiera de las partes puede terminarlo antes mediante aviso escrito.'],
    ]),

  contract('alianza-estrategica', 'negocios', ['Acuerdo de alianza estratégica o colaboración', 'Strategic alliance or collaboration agreement', 'Strategische Allianz- oder Kooperationsvereinbarung'],
    ['Para cooperar con otra empresa conservando cada una su independencia.', 'To cooperate with another company while each stays independent.', 'Um mit einem anderen Unternehmen zusammenzuarbeiten, während beide unabhängig bleiben.'], P1, P2,
    [TA('objetivo', 'Objetivo de la alianza', 'Goal of the alliance', 'Ziel der Allianz'), TA('aportes', 'Qué aporta cada parte', 'What each party contributes', 'Was jede Partei beiträgt'), TA('ingresos', 'Cómo se reparten ingresos y gastos', 'How income and costs are shared', 'Wie Einnahmen und Kosten geteilt werden'), N('meses', 'Duración en meses', 'Term in months', 'Laufzeit in Monaten')],
    [
      ['Objeto', '{{objetivo}}'],
      ['Aportes de las partes', '{{aportes}}'],
      ['Ingresos y gastos', '{{ingresos}}'],
      ['Propiedad intelectual', 'Cada parte conserva la titularidad de sus marcas, obras y conocimientos. Lo que desarrollen en conjunto pertenecerá a ambas por partes iguales, salvo pacto escrito distinto.'],
      ['Duración', 'Este acuerdo regirá por {{meses}} meses y podrá renovarse por escrito.'],
      C.indep, C.conf, C.term,
    ]),

  contract('distribucion', 'negocios', ['Contrato de distribución', 'Distribution agreement', 'Vertriebsvertrag'],
    ['Para que un distribuidor compre y revenda sus productos en un territorio.', 'For a distributor to buy and resell your products in a territory.', 'Damit ein Händler Ihre Produkte in einem Gebiet kauft und weiterverkauft.'],
    ['EL PROVEEDOR', 'Proveedor', 'Supplier', 'Lieferant'], ['EL DISTRIBUIDOR', 'Distribuidor', 'Distributor', 'Vertriebshändler'],
    [TA('productos', 'Productos', 'Products', 'Produkte'), T('territorio', 'Territorio', 'Territory', 'Gebiet'), EXCL, T('precios', 'Precios y condiciones de pago', 'Prices and payment terms', 'Preise und Zahlungsbedingungen'), N('meses', 'Duración en meses', 'Term in months', 'Laufzeit in Monaten')],
    [
      ['Objeto', '[A] designa a [B] como distribuidor {{exclusividad}} de los siguientes productos: {{productos}}, en el territorio de {{territorio}}. [B] compra y revende por cuenta propia.'],
      ['Precios y pago', '{{precios}}'],
      ['Obligaciones de [B]', '[B] promoverá activamente los productos, mantendrá inventario suficiente, respetará las instrucciones de manejo y no los alterará.'],
      ['Marcas', '[B] podrá usar las marcas de [A] solo para promover los productos, sin adquirir derecho alguno sobre ellas.'],
      ['Duración y terminación', 'Este contrato regirá por {{meses}} meses. Las partes declaran conocer la Ley núm. 173 de 1966 sobre Protección a los Agentes Importadores de Mercaderías y Productos y sus efectos sobre la terminación de este contrato en caso de registro.'],
      C.indep, C.breach,
    ]),

  contract('representante-ventas', 'negocios', ['Contrato de agencia o representación de ventas', 'Agency or sales representative agreement', 'Handelsvertretervertrag'],
    ['Para que un agente independiente venda sus productos o servicios a comisión.', 'For an independent agent to sell your products or services on commission.', 'Damit ein selbstständiger Vertreter Ihre Produkte oder Dienstleistungen gegen Provision verkauft.'],
    ['EL REPRESENTADO', 'Empresa representada', 'Principal', 'Auftraggeber'], ['EL AGENTE', 'Agente o representante', 'Agent or representative', 'Vertreter'],
    [TA('productos', 'Productos o servicios', 'Products or services', 'Produkte oder Dienstleistungen'), T('territorio', 'Territorio o clientes', 'Territory or customers', 'Gebiet oder Kunden'), EXCL, T('comision', 'Comisión', 'Commission', 'Provision', { hint: { es: 'Ej.: 10 % de las ventas cobradas.', en: 'E.g.: 10% of collected sales.', de: 'Z. B.: 10 % der eingenommenen Verkäufe.' } }), N('meses', 'Duración en meses', 'Term in months', 'Laufzeit in Monaten')],
    [
      ['Objeto', '[A] designa a [B] como agente {{exclusividad}} para promover la venta de: {{productos}}, en: {{territorio}}.'],
      ['Facultades', '[B] promoverá las ventas y transmitirá los pedidos a [A], quien se reserva aceptarlos. [B] no podrá cobrar, otorgar descuentos ni obligar a [A] sin autorización escrita.'],
      ['Comisión', '[A] pagará a [B] la siguiente comisión: {{comision}}. Se liquidará mensualmente sobre las ventas efectivamente cobradas.'],
      ['Duración', 'Este contrato regirá por {{meses}} meses. Las partes declaran conocer la Ley núm. 173 de 1966 y sus efectos en caso de registro del contrato.'],
      C.indep, C.conf, C.breach,
    ]),

  contract('agencia-compras', 'negocios', ['Contrato de agencia de compras', 'Purchasing agency agreement', 'Einkaufsagenturvertrag'],
    ['Para encargar a un agente la búsqueda y compra de bienes por su cuenta.', 'To appoint an agent to source and buy goods on your behalf.', 'Um einen Vertreter zu beauftragen, der Waren in Ihrem Namen beschafft und kauft.'],
    ['EL MANDANTE', 'Quien encarga las compras', 'Principal', 'Auftraggeber'], ['EL AGENTE', 'Agente de compras', 'Purchasing agent', 'Einkaufsvertreter'],
    [TA('bienes', 'Bienes a comprar', 'Goods to buy', 'Zu kaufende Waren'), EXCL, T('comision', 'Remuneración del agente', 'Agent’s fee', 'Vergütung des Vertreters'), N('meses', 'Duración en meses', 'Term in months', 'Laufzeit in Monaten')],
    [
      ['Objeto', '[A] designa a [B] como agente {{exclusividad}} para localizar, negociar y comprar por cuenta de [A]: {{bienes}}'],
      ['Límites', '[B] seguirá las instrucciones de [A] sobre precios y calidades, y no comprará para sí ni recibirá beneficios de los suplidores sin informarlo.'],
      ['Remuneración', '{{comision}}. [A] reembolsará los gastos previamente aprobados.'],
      ['Duración', 'Este contrato regirá por {{meses}} meses.'],
      ['Rendición de cuentas', '[B] rendirá cuenta documentada de cada compra.'], C.conf, C.term,
    ]),

  contract('comision-ventas', 'negocios', ['Acuerdo de comisión por ventas', 'Sales commission agreement', 'Provisionsvereinbarung'],
    ['Para pagar una comisión a quien le refiera clientes o cierre ventas.', 'To pay a commission to someone who refers customers or closes sales.', 'Um jemandem eine Provision zu zahlen, der Kunden vermittelt oder Verkäufe abschließt.'],
    ['LA EMPRESA', 'Empresa', 'Company', 'Unternehmen'], ['EL COMISIONISTA', 'Comisionista', 'Commission agent', 'Provisionsempfänger'],
    [TA('productos', 'Qué se vende', 'What is sold', 'Was verkauft wird'), T('comision', 'Comisión', 'Commission', 'Provision'), T('pago', 'Cuándo se paga', 'When it is paid', 'Wann sie gezahlt wird')],
    [
      ['Objeto', '[B] referirá clientes o gestionará ventas de: {{productos}}'],
      ['Comisión', '[A] pagará a [B]: {{comision}}. La comisión se genera solo cuando el cliente paga y no hay devolución.'],
      ['Pago', '{{pago}}'],
      C.indep, C.conf, C.term,
    ]),

  contract('consignacion', 'negocios', ['Contrato de consignación', 'Consignment agreement', 'Kommissionsvertrag'],
    ['Para dejar mercancía en una tienda que la vende y le paga lo vendido.', 'To leave goods with a shop that sells them and pays you for what is sold.', 'Um Waren einem Geschäft zu überlassen, das sie verkauft und Ihnen das Verkaufte bezahlt.'],
    ['EL CONSIGNANTE', 'Dueño de la mercancía', 'Consignor', 'Kommittent'], ['EL CONSIGNATARIO', 'Quien la vende', 'Consignee', 'Kommissionär'],
    [TA('mercancia', 'Mercancía y precios de venta', 'Goods and sale prices', 'Waren und Verkaufspreise'), T('comision', 'Comisión del consignatario', 'Consignee’s commission', 'Provision des Kommissionärs'), T('liquidacion', 'Cada cuánto se liquida', 'How often accounts are settled', 'Wie oft abgerechnet wird'), N('meses', 'Duración en meses', 'Term in months', 'Laufzeit in Monaten')],
    [
      ['Objeto', '[A] entrega en consignación a [B] la siguiente mercancía, para su venta al público a los precios indicados: {{mercancia}}'],
      ['Propiedad', 'La mercancía sigue siendo propiedad de [A] hasta su venta. [B] no podrá darla en garantía y responde por su pérdida o deterioro mientras esté bajo su custodia.'],
      ['Comisión y liquidación', '[B] retendrá como comisión: {{comision}}, y entregará el resto del producto de las ventas a [A] con la siguiente periodicidad: {{liquidacion}}, junto con un reporte de lo vendido.'],
      ['Duración y devolución', 'Este contrato regirá por {{meses}} meses. A su término, o cuando [A] lo solicite, [B] devolverá la mercancía no vendida.'],
      C.breach,
    ]),

  contract('suministro', 'negocios', ['Contrato de suministro', 'Product or material supply agreement', 'Liefervertrag für Produkte oder Material'],
    ['Para asegurar la entrega periódica de productos o materiales a precio pactado.', 'To secure regular delivery of products or materials at an agreed price.', 'Um die regelmäßige Lieferung von Produkten oder Material zu einem vereinbarten Preis zu sichern.'],
    ['EL COMPRADOR', 'Comprador', 'Buyer', 'Käufer'], ['EL SUPLIDOR', 'Suplidor', 'Supplier', 'Lieferant'],
    [TA('productos', 'Productos, especificaciones y cantidades', 'Products, specifications and quantities', 'Produkte, Spezifikationen und Mengen'), T('precios', 'Precios', 'Prices', 'Preise'), T('entrega', 'Lugar y frecuencia de entrega', 'Delivery place and frequency', 'Lieferort und Lieferhäufigkeit'), T('forma_pago', 'Forma de pago', 'Payment terms', 'Zahlungsbedingungen'), N('meses', 'Duración en meses', 'Term in months', 'Laufzeit in Monaten')],
    [
      ['Objeto', '[B] se obliga a suministrar a [A]: {{productos}}'],
      ['Pedidos y entrega', '[A] hará sus pedidos por escrito. Entrega: {{entrega}}. El riesgo pasa a [A] con la entrega.'],
      ['Precio y pago', 'Precios: {{precios}}. Forma de pago: {{forma_pago}}.'],
      ['Calidad', '[B] garantiza que los productos cumplen las especificaciones y están libres de defectos. [A] podrá rechazar los que no las cumplan dentro de los cinco (5) días siguientes a la entrega, y [B] los repondrá a su costo.'],
      ['Duración', 'Este contrato regirá por {{meses}} meses y se renovará por períodos iguales salvo aviso en contrario con treinta (30) días de anticipación.'],
      C.tax, C.breach,
    ]),

  contract('revendedor', 'negocios', ['Contrato de revendedor', 'Reseller or vendor agreement', 'Wiederverkäufervertrag'],
    ['Para autorizar a un tercero a revender sus productos o servicios.', 'To authorize a third party to resell your products or services.', 'Um einen Dritten zum Weiterverkauf Ihrer Produkte oder Dienstleistungen zu berechtigen.'],
    ['EL PROVEEDOR', 'Proveedor', 'Supplier', 'Lieferant'], ['EL REVENDEDOR', 'Revendedor', 'Reseller', 'Wiederverkäufer'],
    [TA('productos', 'Productos o servicios', 'Products or services', 'Produkte oder Dienstleistungen'), T('descuento', 'Precio o descuento para el revendedor', 'Reseller price or discount', 'Preis oder Rabatt für den Wiederverkäufer'), N('meses', 'Duración en meses', 'Term in months', 'Laufzeit in Monaten')],
    [
      ['Objeto', '[A] autoriza a [B], de forma no exclusiva, a revender: {{productos}}'],
      ['Precios', '[B] comprará a [A] con el siguiente precio o descuento: {{descuento}}, y fijará libremente su precio de reventa.'],
      ['Garantías y soporte', '[B] no ofrecerá garantías distintas a las de [A] y canalizará hacia [A] los reclamos que no pueda resolver.'],
      ['Marcas', '[B] usará las marcas de [A] solo para identificar los productos y conforme a sus lineamientos.'],
      ['Duración', 'Este contrato regirá por {{meses}} meses.'], C.indep, C.term,
    ]),

  contract('compraventa-general', 'ventas', ['Contrato de compraventa', 'Purchase or sales agreement', 'Kaufvertrag'],
    ['Para cualquier venta con entrega o pago aplazado.', 'For any sale with deferred delivery or payment.', 'Für jeden Kauf mit späterer Lieferung oder Zahlung.'],
    ['EL VENDEDOR', 'Vendedor', 'Seller', 'Verkäufer'], ['EL COMPRADOR', 'Comprador', 'Buyer', 'Käufer'],
    [TA('bienes', 'Qué se vende', 'What is sold', 'Was verkauft wird'), M('precio', 'Precio', 'Price', 'Preis'), T('forma_pago', 'Forma de pago', 'Payment terms', 'Zahlungsbedingungen'), T('entrega', 'Lugar y fecha de entrega', 'Delivery place and date', 'Lieferort und Lieferdatum')],
    [
      ['Objeto', '[A] vende a [B], quien acepta: {{bienes}}'],
      ['Precio', 'El precio es de {{precio}}, pagadero así: {{forma_pago}}.'],
      ['Entrega', '{{entrega}}. La propiedad y el riesgo pasan a [B] con la entrega; si queda saldo pendiente, [A] conserva la propiedad hasta el pago total.'],
      ['Garantías', '[A] garantiza que los bienes son de su propiedad, están libres de cargas y responde por los vicios ocultos conforme al Código Civil.'],
      C.breach,
    ]),

  contract('cesion-contrato', 'negocios', ['Cesión de contrato', 'Assignment of agreement', 'Vertragsübertragung'],
    ['Para traspasar a otra persona su posición en un contrato.', 'To transfer your position in a contract to someone else.', 'Um Ihre Stellung in einem Vertrag auf eine andere Person zu übertragen.'],
    ['EL CEDENTE', 'Quien cede', 'Assignor', 'Übertragender'], ['EL CESIONARIO', 'Quien recibe', 'Assignee', 'Übernehmer'],
    [T('contrato', 'Contrato que se cede', 'Contract being assigned', 'Übertragener Vertrag'), D('fecha_contrato', 'Fecha de ese contrato', 'Date of that contract', 'Datum dieses Vertrags'), T('otra_parte', 'La otra parte de ese contrato', 'The other party to that contract', 'Die andere Partei dieses Vertrags'), M('precio', 'Precio de la cesión', 'Price of the assignment', 'Preis der Übertragung', OPT)],
    [
      ['Objeto', '[A] cede a [B], quien acepta, todos los derechos y obligaciones que le corresponden en el contrato de {{contrato}} suscrito el {{fecha_contrato}} con {{otra_parte}}.'],
      ['Precio', 'La cesión se hace por la suma de {{precio}}, que [A] declara haber recibido.', 'precio'],
      ['Efectos', '[B] asume las obligaciones del contrato a partir de esta fecha. [A] responde por las anteriores y garantiza que el contrato está vigente y que no ha incumplido.'],
      ['Consentimiento y notificación', 'Las partes notificarán esta cesión a {{otra_parte}} y obtendrán su consentimiento por escrito cuando el contrato cedido lo requiera.'],
    ]),

  contract('adenda', 'negocios', ['Adenda o modificación de contrato', 'Amendment of agreement', 'Vertragsänderung'],
    ['Para cambiar por escrito alguna cláusula de un contrato vigente.', 'To change a clause of a contract in force, in writing.', 'Um eine Klausel eines laufenden Vertrags schriftlich zu ändern.'], P1, P2,
    [T('contrato', 'Contrato que se modifica', 'Contract being amended', 'Geänderter Vertrag'), D('fecha_contrato', 'Fecha de ese contrato', 'Date of that contract', 'Datum dieses Vertrags'), TA('cambios', 'Cambios acordados', 'Agreed changes', 'Vereinbarte Änderungen')],
    [
      ['Antecedente', 'Las partes suscribieron el {{fecha_contrato}} un contrato de {{contrato}}.'],
      ['Modificaciones', 'Las partes acuerdan modificar dicho contrato de la siguiente manera: {{cambios}}'],
      ['Vigencia del resto', 'Las demás cláusulas del contrato se mantienen sin cambio. Esta adenda forma parte del contrato a partir de su firma.'],
    ]),

  contract('prorroga', 'negocios', ['Prórroga de contrato', 'Extension of agreement', 'Vertragsverlängerung'],
    ['Para extender la duración de un contrato que está por vencer.', 'To extend a contract that is about to expire.', 'Um einen Vertrag zu verlängern, der bald ausläuft.'], P1, P2,
    [T('contrato', 'Contrato que se prorroga', 'Contract being extended', 'Verlängerter Vertrag'), D('fecha_contrato', 'Fecha de ese contrato', 'Date of that contract', 'Datum dieses Vertrags'), D('nueva', 'Nueva fecha de vencimiento', 'New expiry date', 'Neues Ablaufdatum')],
    [
      ['Prórroga', 'Las partes acuerdan prorrogar hasta el {{nueva}} el contrato de {{contrato}} que suscribieron el {{fecha_contrato}}.'],
      ['Vigencia del resto', 'Las demás cláusulas del contrato se mantienen sin cambio.'],
    ]),

  contract('terminacion-mutua', 'negocios', ['Terminación de contrato y descargo mutuo', 'Termination of agreement and mutual release', 'Aufhebungsvertrag mit gegenseitiger Abgeltung'],
    ['Para terminar un contrato de común acuerdo sin reclamos pendientes.', 'To end a contract by mutual agreement with no pending claims.', 'Um einen Vertrag einvernehmlich und ohne offene Ansprüche zu beenden.'], P1, P2,
    [T('contrato', 'Contrato que se termina', 'Contract being terminated', 'Beendeter Vertrag'), D('fecha_contrato', 'Fecha de ese contrato', 'Date of that contract', 'Datum dieses Vertrags'), D('efectiva', 'Fecha en que termina', 'Termination date', 'Datum der Beendigung'), TA('pendientes', 'Pagos o entregas finales', 'Final payments or deliveries', 'Letzte Zahlungen oder Lieferungen', OPT)],
    [
      ['Terminación', 'Las partes dan por terminado de mutuo acuerdo, con efecto al {{efectiva}}, el contrato de {{contrato}} que suscribieron el {{fecha_contrato}}.'],
      ['Liquidación final', 'Antes de la fecha de terminación las partes cumplirán lo siguiente: {{pendientes}}', 'pendientes'],
      ['Descargo mutuo', 'Cumplido lo anterior, las partes se otorgan recíprocamente descargo total y definitivo, y renuncian a toda reclamación presente o futura derivada de dicho contrato. Este acuerdo tiene carácter de transacción conforme a los artículos 2044 y siguientes del Código Civil.'],
      ['Obligaciones que subsisten', 'Se mantienen las obligaciones de confidencialidad pactadas en el contrato.'],
    ]),

  contract('indemnidad', 'negocios', ['Acuerdo de indemnidad', 'Indemnity agreement', 'Freistellungsvereinbarung'],
    ['Para que una parte asuma las reclamaciones que surjan de una actividad.', 'For one party to bear claims arising from an activity.', 'Damit eine Partei die Ansprüche aus einer Tätigkeit übernimmt.'],
    ['EL BENEFICIARIO', 'Quien queda protegido', 'Indemnified party', 'Freigestellte Partei'], ['EL RESPONSABLE', 'Quien asume la responsabilidad', 'Indemnifying party', 'Freistellende Partei'],
    [TA('actividad', 'Actividad o hecho cubierto', 'Activity or event covered', 'Erfasste Tätigkeit oder Veranstaltung')],
    [
      ['Objeto', '[B] se obliga a mantener indemne a [A] frente a toda reclamación, daño, multa, costo u honorario que resulte de: {{actividad}}'],
      ['Procedimiento', '[A] avisará por escrito a [B] cualquier reclamación dentro de los diez (10) días de conocerla y le permitirá asumir la defensa. [A] no transará sin el consentimiento de [B].'],
      ['Límites', 'La indemnidad no cubre los daños causados por dolo o falta grave de [A].'],
    ]),

  single('exoneracion-responsabilidad', 'negocios', ['Exoneración de responsabilidad', 'Waiver and release of liability', 'Haftungsverzicht und Haftungsfreistellung'],
    ['Para que quien participa en una actividad asuma sus riesgos.', 'For a participant in an activity to assume its risks.', 'Damit ein Teilnehmer die Risiken einer Aktivität übernimmt.'], 'EL PARTICIPANTE',
    [T('organizador', 'Organizador de la actividad', 'Activity organizer', 'Veranstalter der Aktivität'), TA('actividad', 'Actividad', 'Activity', 'Aktivität')],
    `DECLARA que participará voluntariamente en la siguiente actividad organizada por {{organizador}}: {{actividad}}

## Riesgos

EL PARTICIPANTE declara conocer los riesgos propios de la actividad, encontrarse en condiciones de salud adecuadas y asumir dichos riesgos.

## Exoneración

EL PARTICIPANTE libera a {{organizador}}, a sus representantes y a su personal de responsabilidad por los daños que sufra en su persona o bienes durante la actividad, salvo los causados por dolo o falta grave, que por ley no pueden ser objeto de renuncia.

## Atención médica

EL PARTICIPANTE autoriza a que se le preste atención médica de urgencia, por su cuenta.`, { label: ['Participante', 'Participant', 'Teilnehmer/in'] }),

  contract('arbitraje', 'negocios', ['Acuerdo de arbitraje', 'Arbitration agreement', 'Schiedsvereinbarung'],
    ['Para someter a arbitraje, y no a los tribunales, las diferencias sobre un contrato.', 'To send disputes about a contract to arbitration instead of the courts.', 'Um Streitigkeiten aus einem Vertrag einem Schiedsgericht statt den Gerichten zu übertragen.'], P1, P2,
    [TA('relacion', 'Contrato o relación a la que aplica', 'Contract or relationship covered', 'Erfasster Vertrag oder erfasste Beziehung'), T('centro', 'Centro de arbitraje', 'Arbitration center', 'Schiedsstelle', { hint: { es: 'Ej.: Centro de Resolución Alternativa de Controversias de la Cámara de Comercio y Producción de Santo Domingo.', en: 'E.g.: the dispute resolution center of the Santo Domingo Chamber of Commerce.', de: 'Z. B.: die Schlichtungs- und Schiedsstelle der Industrie- und Handelskammer von Santo Domingo.' } })],
    [
      ['Sometimiento a arbitraje', 'Toda controversia relacionada con {{relacion}} será resuelta definitivamente mediante arbitraje, conforme a la Ley núm. 489-08 sobre Arbitraje Comercial y al reglamento de {{centro}}.'],
      ['Reglas', 'El arbitraje será de derecho, en idioma español y con sede en la República Dominicana. El laudo será definitivo y obligatorio para las partes.'],
      ['Renuncia', 'Las partes renuncian a acudir a los tribunales ordinarios para estas controversias, salvo para medidas conservatorias y la ejecución del laudo.'],
    ]),

  contract('fianza', 'ventas', ['Fianza solidaria (garantía personal)', 'Personal guarantee', 'Persönliche Bürgschaft'],
    ['Para que un tercero garantice con sus bienes la deuda de otra persona.', 'For a third party to guarantee another person’s debt with their own assets.', 'Damit ein Dritter mit seinem eigenen Vermögen für die Schuld einer anderen Person einsteht.'],
    ['EL ACREEDOR', 'Acreedor', 'Creditor', 'Gläubiger'], ['EL FIADOR', 'Fiador', 'Guarantor', 'Bürge'],
    [T('deudor', 'Deudor principal', 'Principal debtor', 'Hauptschuldner'), TA('obligacion', 'Deuda u obligación garantizada', 'Debt or obligation guaranteed', 'Verbürgte Schuld oder Verpflichtung'), M('limite', 'Monto máximo garantizado', 'Maximum amount guaranteed', 'Verbürgter Höchstbetrag', OPT)],
    [
      ['Fianza', '[B] se constituye en fiador solidario de {{deudor}} frente a [A], por la siguiente obligación: {{obligacion}}'],
      ['Límite', 'La fianza se limita a la suma de {{limite}}, más intereses y gastos de cobro.', 'limite'],
      ['Solidaridad', '[B] renuncia a los beneficios de excusión y de división, por lo que [A] podrá cobrarle directamente sin perseguir antes al deudor.'],
      ['Duración', 'La fianza se mantendrá hasta el pago total de la obligación garantizada, aunque se concedan prórrogas al deudor.'],
    ], { notary: true }),

  contract('garantia-mobiliaria', 'ventas', ['Contrato de garantía mobiliaria', 'Security agreement', 'Sicherungsvereinbarung'],
    ['Para garantizar una deuda con un bien mueble (equipo, vehículo, inventario).', 'To secure a debt with movable property (equipment, vehicle, inventory).', 'Um eine Schuld mit beweglichen Sachen abzusichern (Ausrüstung, Fahrzeug, Warenbestand).'],
    ['EL ACREEDOR', 'Acreedor', 'Secured creditor', 'Gesicherter Gläubiger'], ['EL DEUDOR', 'Deudor', 'Debtor', 'Schuldner'],
    [TA('obligacion', 'Deuda garantizada', 'Secured debt', 'Gesicherte Schuld'), M('monto', 'Monto máximo garantizado', 'Maximum secured amount', 'Gesicherter Höchstbetrag'), TA('bienes', 'Bienes dados en garantía', 'Collateral', 'Sicherheit')],
    [
      ['Garantía', 'En garantía del pago de la siguiente obligación: {{obligacion}}, hasta la suma de {{monto}}, [B] constituye a favor de [A] una garantía mobiliaria conforme a la Ley núm. 45-20 sobre los siguientes bienes: {{bienes}}'],
      ['Posesión y cuidado', '[B] conserva la posesión, mantendrá los bienes asegurados y en buen estado, y no los venderá ni gravará sin autorización escrita de [A].'],
      ['Inscripción', '[B] autoriza a [A] a inscribir esta garantía en el Sistema Electrónico de Garantías Mobiliarias.'],
      ['Ejecución', 'En caso de incumplimiento, [A] podrá ejecutar la garantía por las vías que establece la ley.'],
    ], { notary: true }),

  contract('cesion-cuotas', 'negocios', ['Contrato de cesión de cuotas sociales o acciones', 'Share transfer agreement', 'Vertrag über die Übertragung von Gesellschaftsanteilen'],
    ['Para vender su participación en una S. R. L. o sus acciones en una sociedad.', 'To sell your stake in an S.R.L. or your shares in a company.', 'Um Ihre Anteile an einer S.R.L. oder Ihre Aktien an einer Gesellschaft zu verkaufen.'],
    ['EL CEDENTE', 'Quien vende', 'Transferor', 'Veräußerer'], ['EL CESIONARIO', 'Quien compra', 'Transferee', 'Erwerber'],
    [T('sociedad', 'Sociedad', 'Company', 'Unternehmen'), T('rnc_sociedad', 'RNC de la sociedad', 'Company tax ID (RNC)', 'Steuernummer (RNC) der Gesellschaft'), T('cantidad', 'Cantidad de cuotas o acciones', 'Number of quotas or shares', 'Anzahl der Anteile oder Aktien'), M('precio', 'Precio', 'Price', 'Preis')],
    [
      ['Objeto', '[A] cede y traspasa a [B], quien acepta, {{cantidad}} cuotas sociales o acciones de la sociedad {{sociedad}}, RNC núm. {{rnc_sociedad}}, con todos sus derechos.'],
      ['Precio', 'El precio es de {{precio}}, que [A] declara haber recibido, otorgando descargo.'],
      ['Garantías', '[A] garantiza que es titular de las cuotas o acciones, que están totalmente pagadas y libres de cargas, y que se han cumplido los derechos de preferencia y aprobaciones que exigen los estatutos y la Ley núm. 479-08.'],
      ['Formalidades', 'Las partes realizarán la asamblea, el registro en el libro de socios, el depósito en el Registro Mercantil y el pago de impuestos que correspondan.'],
    ], { notary: true }),

  contract('disolucion-sociedad', 'negocios', ['Acuerdo de disolución de sociedad', 'Partnership dissolution agreement', 'Vereinbarung über die Auflösung einer Partnerschaft'],
    ['Para que dos socios pongan fin a su negocio y repartan activos y deudas.', 'For two partners to end their business and split assets and debts.', 'Damit zwei Partner ihr Geschäft beenden und Vermögen und Schulden aufteilen.'],
    ['EL PRIMER SOCIO', 'Primer socio', 'First partner', 'Erster Gesellschafter'], ['EL SEGUNDO SOCIO', 'Segundo socio', 'Second partner', 'Zweiter Gesellschafter'],
    [T('negocio', 'Negocio o sociedad', 'Business or partnership', 'Geschäft oder Partnerschaft'), D('efectiva', 'Fecha de disolución', 'Dissolution date', 'Datum der Auflösung'), TA('activos', 'Reparto de activos', 'Split of assets', 'Aufteilung des Vermögens'), TA('deudas', 'Quién paga las deudas', 'Who pays the debts', 'Wer die Schulden bezahlt')],
    [
      ['Disolución', 'Los socios acuerdan disolver y liquidar, con efecto al {{efectiva}}, el negocio {{negocio}}.'],
      ['Activos', '{{activos}}'],
      ['Deudas', '{{deudas}}'],
      ['Formalidades', 'Si se trata de una sociedad registrada, los socios celebrarán las asambleas y harán los depósitos en el Registro Mercantil y en la DGII que exige la Ley núm. 479-08.'],
      ['Descargo', 'Cumplido lo anterior, los socios se otorgan descargo recíproco.'], C.conf,
    ]),

  letter('aviso-disolucion', 'negocios', ['Aviso de disolución de sociedad', 'Notice of dissolution of partnership', 'Mitteilung über die Auflösung einer Partnerschaft'],
    ['Para avisar a clientes y suplidores que el negocio cesa.', 'To tell customers and suppliers that the business is closing.', 'Um Kunden und Lieferanten mitzuteilen, dass das Geschäft geschlossen wird.'],
    [T('negocio', 'Negocio que se disuelve', 'Business being dissolved', 'Aufgelöstes Geschäft'), D('efectiva', 'Fecha de disolución', 'Dissolution date', 'Datum der Auflösung'), T('contacto', 'A quién dirigir cobros y reclamos', 'Whom to contact for claims', 'Ansprechpartner für Forderungen')],
    `Por medio de la presente le informamos que el negocio {{negocio}} quedará disuelto a partir del {{efectiva}}. Desde esa fecha nadie está autorizado a contraer obligaciones en su nombre.

Las cuentas o reclamaciones pendientes pueden dirigirse a: {{contacto}}.

Agradecemos la confianza depositada durante nuestra relación.`),

  contract('reparto-utilidades', 'negocios', ['Acuerdo de participación en utilidades', 'Profit sharing agreement', 'Gewinnbeteiligungsvereinbarung'],
    ['Para compartir las ganancias de un negocio con un colaborador o aliado.', 'To share business profits with a collaborator or ally.', 'Um die Gewinne eines Geschäfts mit einem Mitarbeiter oder Partner zu teilen.'],
    ['LA EMPRESA', 'Empresa', 'Company', 'Unternehmen'], ['EL PARTÍCIPE', 'Quien participa', 'Participant', 'Teilnehmer/in'],
    [TA('negocio', 'Negocio o proyecto', 'Business or project', 'Geschäft oder Projekt'), T('porcentaje', 'Porcentaje de utilidades', 'Share of profits', 'Gewinnanteil'), T('liquidacion', 'Cuándo se liquida', 'When it is settled', 'Wann abgerechnet wird'), TA('aporte', 'Qué aporta el partícipe', 'What the participant contributes', 'Was der Beteiligte beiträgt')],
    [
      ['Objeto', '[A] reconoce a [B] una participación de {{porcentaje}} en las utilidades netas de: {{negocio}}, a cambio de: {{aporte}}'],
      ['Cálculo y pago', 'Las utilidades netas son los ingresos cobrados menos los costos, gastos e impuestos. Se liquidarán: {{liquidacion}}, con entrega del estado de cuenta correspondiente.'],
      ['Alcance', 'Este acuerdo no convierte a [B] en socio ni en empleado de [A], ni le da participación en el capital o en la administración.'],
      C.conf, C.term,
    ]),

  doc('hoja-terminos', 'negocios', ['Hoja de términos de inversión', 'Investment term sheet', 'Term Sheet für eine Investition'],
    ['Para resumir las condiciones de una inversión antes de los contratos definitivos.', 'To summarize the terms of an investment before the final contracts.', 'Um die Bedingungen einer Investition vor den endgültigen Verträgen zusammenzufassen.'],
    [T('sociedad', 'Sociedad que recibe la inversión', 'Company receiving the investment', 'Unternehmen, das die Investition erhält'), T('inversionista', 'Inversionista', 'Investor', 'Investor'), M('monto', 'Monto de la inversión', 'Investment amount', 'Investitionsbetrag'), T('valoracion', 'Valoración previa de la sociedad', 'Pre-money valuation', 'Unternehmensbewertung vor der Investition (Pre-Money)'),
      T('participacion', 'Participación que recibe el inversionista', 'Stake the investor receives', 'Beteiligung, die der Investor erhält'), TA('derechos', 'Derechos del inversionista', 'Investor rights', 'Rechte des Investors'), TA('condiciones', 'Condiciones previas al cierre', 'Conditions before closing', 'Bedingungen vor dem Abschluss'), N('exclusividad', 'Días de exclusividad', 'Exclusivity days', 'Tage der Exklusivität'), D('fecha', 'Fecha', 'Date', 'Datum')],
    `Fecha: {{fecha}}
Sociedad: {{sociedad}}
Inversionista: {{inversionista}}

## Inversión

Monto: {{monto}}. Valoración previa: {{valoracion}}. Participación resultante del inversionista: {{participacion}}.

## Derechos del inversionista

{{derechos}}

## Condiciones previas al cierre

{{condiciones}}

## Exclusividad y confidencialidad

Durante {{exclusividad}} días la sociedad no negociará con otros inversionistas. Las partes mantendrán en reserva estos términos.

## Carácter no vinculante

Salvo la exclusividad y la confidencialidad, esta hoja de términos no obliga a las partes; la inversión solo será exigible con la firma de los contratos definitivos.`,
    { nameField: 'inversionista', signatures: [['sociedad', 'LA SOCIEDAD'], ['inversionista', 'EL INVERSIONISTA']] }),

  contract('acuerdo-general', 'negocios', ['Acuerdo general entre dos partes', 'General agreement', 'Allgemeine Vereinbarung'],
    ['Para dejar por escrito un acuerdo sencillo que no encaja en otra plantilla.', 'To put a simple agreement in writing when no other template fits.', 'Um eine einfache Vereinbarung schriftlich festzuhalten, wenn keine andere Vorlage passt.'], P1, P2,
    [TA('obl_a', 'A qué se obliga la primera parte', 'What the first party undertakes', 'Wozu sich die erste Partei verpflichtet'), TA('obl_b', 'A qué se obliga la segunda parte', 'What the second party undertakes', 'Wozu sich die zweite Partei verpflichtet'), T('duracion', 'Duración o fecha de cumplimiento', 'Term or completion date', 'Laufzeit oder Fertigstellungsdatum')],
    [
      ['Obligaciones de [A]', '{{obl_a}}'],
      ['Obligaciones de [B]', '{{obl_b}}'],
      ['Duración', '{{duracion}}'],
      C.breach, C.whole,
    ]),

  contract('contrato-marco', 'negocios', ['Contrato marco de servicios', 'Master service agreement', 'Rahmenvertrag für Dienstleistungen'],
    ['Para fijar las reglas generales de una relación de servicios con varios encargos.', 'To set the general rules of a services relationship with several assignments.', 'Um die allgemeinen Regeln einer Dienstleistungsbeziehung mit mehreren Aufträgen festzulegen.'],
    ['EL CLIENTE', 'Cliente', 'Client', 'Kunde'], ['EL PRESTADOR', 'Prestador', 'Provider', 'Anbieter'],
    [TA('servicios', 'Tipo de servicios', 'Type of services', 'Art der Dienstleistungen'), T('tarifas', 'Tarifas y forma de pago', 'Rates and payment terms', 'Tarife und Zahlungsbedingungen'), N('meses', 'Duración en meses', 'Term in months', 'Laufzeit in Monaten')],
    [
      ['Objeto', '[B] prestará a [A] servicios de: {{servicios}}. Cada encargo se describirá en un alcance de trabajo firmado por ambas partes, que formará parte de este contrato.'],
      ['Tarifas y pago', '{{tarifas}}. Las facturas se pagarán dentro de los treinta (30) días de su recepción.'],
      ['Aceptación', '[A] tendrá diez (10) días para revisar cada entregable; sin observaciones escritas en ese plazo, se considerará aceptado.'],
      ['Propiedad intelectual', 'Pagado cada entregable, sus derechos patrimoniales quedan cedidos a [A]. [B] conserva sus herramientas y materiales preexistentes.'],
      ['Limitación de responsabilidad', 'Salvo dolo o falta grave, la responsabilidad total de [B] se limita a lo pagado por [A] en los doce (12) meses anteriores al hecho que la origina.'],
      ['Duración', 'Este contrato regirá por {{meses}} meses y se renovará automáticamente por períodos iguales.'],
      C.indep, C.conf, C.data, C.term,
    ]),

  contract('nivel-servicio', 'negocios', ['Acuerdo de nivel de servicio (SLA)', 'Service level agreement', 'Service-Level-Vereinbarung'],
    ['Para medir disponibilidad y tiempos de respuesta de un servicio contratado.', 'To measure availability and response times of a contracted service.', 'Um Verfügbarkeit und Reaktionszeiten einer beauftragten Dienstleistung zu messen.'],
    ['EL CLIENTE', 'Cliente', 'Client', 'Kunde'], ['EL PRESTADOR', 'Prestador', 'Provider', 'Anbieter'],
    [T('servicio', 'Servicio cubierto', 'Service covered', 'Erfasste Dienstleistung'), T('disponibilidad', 'Disponibilidad mínima', 'Minimum availability', 'Mindestverfügbarkeit', { hint: { es: 'Ej.: 99.5 % mensual.', en: 'E.g.: 99.5% monthly.', de: 'Z. B.: 99,5 % monatlich.' } }), TA('tiempos', 'Tiempos de respuesta y solución por prioridad', 'Response and resolution times by priority', 'Reaktions- und Lösungszeiten nach Priorität'), T('soporte', 'Horario y canales de soporte', 'Support hours and channels', 'Supportzeiten und -kanäle'), T('creditos', 'Compensación por incumplimiento', 'Credits for missed levels', 'Gutschriften bei Nichteinhaltung')],
    [
      ['Alcance', 'Este acuerdo fija los niveles del servicio de {{servicio}} que [B] presta a [A].'],
      ['Disponibilidad', '[B] garantiza una disponibilidad mínima de {{disponibilidad}}, sin contar los mantenimientos programados avisados con cuarenta y ocho (48) horas de antelación ni las causas de fuerza mayor.'],
      ['Soporte', 'Horario y canales: {{soporte}}. Tiempos: {{tiempos}}'],
      ['Compensación', 'Si no se alcanzan los niveles, [A] tendrá derecho a: {{creditos}}. El incumplimiento durante tres (3) meses consecutivos permite a [A] terminar el servicio sin penalidad.'],
      ['Reportes', '[B] entregará un reporte mensual de cumplimiento.'],
    ]),

  contract('tiempo-materiales', 'servicios', ['Contrato por tiempo y materiales', 'Time and materials contract', 'Vertrag nach Aufwand und Material'],
    ['Para trabajos cuyo alcance no se conoce de antemano y se cobran por hora y materiales.', 'For work with unknown scope billed by the hour plus materials.', 'Für Arbeiten mit unbekanntem Umfang, abgerechnet nach Stunden zuzüglich Material.'],
    ['EL CLIENTE', 'Cliente', 'Client', 'Kunde'], ['EL CONTRATISTA', 'Contratista', 'Contractor', 'Auftragnehmer'],
    [TA('trabajo', 'Trabajo a realizar', 'Work to be done', 'Auszuführende Arbeiten'), T('tarifas', 'Tarifas por hora o día', 'Hourly or daily rates', 'Stunden- oder Tagessätze'), T('recargo', 'Recargo sobre materiales', 'Markup on materials', 'Aufschlag auf Material'), M('tope', 'Tope máximo sin aprobación adicional', 'Cap without further approval', 'Obergrenze ohne weitere Genehmigung')],
    [
      ['Objeto', '[B] realizará para [A]: {{trabajo}}'],
      ['Precio', '[A] pagará el tiempo efectivamente trabajado a las siguientes tarifas: {{tarifas}}, más el costo de los materiales con el siguiente recargo: {{recargo}}.'],
      ['Tope', '[B] no superará la suma de {{tope}} sin aprobación previa y escrita de [A].'],
      ['Reportes y pago', '[B] presentará cada quince (15) días un reporte de horas y facturas de materiales. [A] pagará dentro de los diez (10) días siguientes.'],
      C.indep, C.term, C.breach,
    ]),

  contract('contrato-obra', 'servicios', ['Contrato de obra (construcción o remodelación)', 'General contractor agreement', 'Generalunternehmervertrag'],
    ['Para construir o remodelar con precio, plazo y garantías definidos.', 'To build or remodel with defined price, schedule and warranties.', 'Um mit festem Preis, Zeitplan und Gewährleistung zu bauen oder umzubauen.'],
    ['EL PROPIETARIO', 'Propietario', 'Owner', 'Eigentümer/Bauherr'], ['EL CONTRATISTA', 'Contratista', 'Contractor', 'Auftragnehmer'],
    [TA('obra', 'Descripción de la obra', 'Description of the works', 'Beschreibung der Arbeiten'), T('lugar', 'Ubicación', 'Location', 'Ort'),
      S('modalidad', 'Modalidad de precio', 'Pricing method', 'Preismodell', [['fijo', 'Precio alzado (fijo)', 'Fixed price', 'Pauschalpreis', 'precio alzado, que incluye materiales, mano de obra, equipos y beneficio'], ['costo', 'Costo más honorarios', 'Cost plus fee', 'Kosten zuzüglich Honorar', 'costo comprobado de materiales y mano de obra más los honorarios de EL CONTRATISTA, siendo el monto indicado un estimado']]),
      M('precio', 'Precio o presupuesto', 'Price or budget', 'Preis oder Budget'), T('forma_pago', 'Forma de pago (avance, cubicaciones)', 'Payment schedule', 'Zahlungsplan'), D('inicio', 'Fecha de inicio', 'Start date', 'Anfangsdatum'), D('entrega', 'Fecha de entrega', 'Completion date', 'Fertigstellungsdatum'), T('penalidad', 'Penalidad por día de retraso', 'Penalty per day of delay', 'Vertragsstrafe pro Tag Verzug', OPT)],
    [
      ['Objeto', '[B] se obliga a ejecutar para [A] la siguiente obra: {{obra}}, en: {{lugar}}, conforme a los planos y presupuesto aprobados, que forman parte de este contrato.'],
      ['Precio', 'El precio es de {{precio}}, bajo la modalidad de {{modalidad}}. Se pagará así: {{forma_pago}}. Los trabajos adicionales requerirán orden de cambio escrita.'],
      ['Plazo', 'La obra iniciará el {{inicio}} y se entregará el {{entrega}}, salvo fuerza mayor o retrasos imputables a [A].'],
      ['Penalidad por retraso', '[B] pagará por cada día de retraso injustificado: {{penalidad}}.', 'penalidad'],
      ['Obligaciones de [B]', '[B] aportará la dirección técnica, cumplirá las normas de construcción y de seguridad, es el único empleador de su personal y responde por sus obligaciones laborales y de seguridad social, y por los daños a terceros.'],
      ['Permisos', 'Los permisos y licencias de construcción corren por cuenta de [A], salvo pacto distinto.'],
      ['Recepción y garantía', 'Terminada la obra las partes firmarán un acta de recepción. [B] reparará a su costo los defectos que aparezcan durante un (1) año, sin perjuicio de la responsabilidad que establecen los artículos 1792 y 2270 del Código Civil.'],
      C.breach,
    ]),

  single('declaracion-jurada', 'personal', ['Declaración jurada', 'General affidavit', 'Allgemeine eidesstattliche Erklärung'],
    ['Para declarar bajo juramento un hecho ante una institución.', 'To declare a fact under oath before an institution.', 'Um eine Tatsache unter Eid gegenüber einer Behörde zu erklären.'], 'EL DECLARANTE',
    [TA('hechos', 'Qué declara', 'What you declare', 'Was Sie erklären'), T('destino', 'Ante quién se presentará', 'Where it will be filed', 'Wo sie vorgelegt wird', OPT)],
    `DECLARA BAJO LA FE DEL JURAMENTO lo siguiente:

{{hechos}}

EL DECLARANTE afirma que lo anterior es cierto y que conoce las sanciones que la ley establece para el perjurio.{{#if destino}} Esta declaración se emite para ser presentada ante {{destino}}.{{/if}}`, { notary: true, label: ['Declarante', 'Declarant', 'Erklärende Person'] }),

  single('declaracion-perdida', 'ventas', ['Declaración jurada de pérdida de pagaré o certificado de acciones', 'Affidavit of lost promissory note or stock certificate', 'Eidesstattliche Erklärung über den Verlust eines Schuldscheins oder Aktienzertifikats'],
    ['Para declarar la pérdida de un título y obtener su reemplazo.', 'To declare the loss of an instrument and obtain a replacement.', 'Um den Verlust eines Wertpapiers zu erklären und Ersatz zu erhalten.'], 'EL DECLARANTE',
    [TA('titulo', 'Título perdido (tipo, número, fecha, emisor y monto)', 'Lost instrument (type, number, date, issuer and amount)', 'Verlorenes Papier (Art, Nummer, Datum, Aussteller und Betrag)'), TA('circunstancias', 'Cómo se perdió', 'How it was lost', 'Wie es verloren ging')],
    `DECLARA BAJO LA FE DEL JURAMENTO:

Que es legítimo titular del siguiente título: {{titulo}}

Que dicho título se extravió o fue destruido en las siguientes circunstancias: {{circunstancias}}

Que no lo ha vendido, endosado, cedido ni dado en garantía.

## Indemnidad

EL DECLARANTE solicita la emisión de un duplicado y se obliga a mantener indemne al emisor frente a cualquier reclamación de terceros basada en el título original, y a devolverlo si aparece.`, { notary: true, label: ['Declarante', 'Declarant', 'Erklärende Person'] }),

  contract('copropiedad-terreno', 'inmobiliario', ['Acuerdo de copropiedad de inmueble', 'Land co-ownership agreement', 'Miteigentumsvereinbarung für ein Grundstück'],
    ['Para regular el uso, los gastos y la venta de un inmueble comprado entre dos.', 'To regulate use, costs and sale of property bought by two people.', 'Um Nutzung, Kosten und Verkauf einer von zwei Personen gekauften Immobilie zu regeln.'],
    ['EL PRIMER COPROPIETARIO', 'Primer copropietario', 'First co-owner', 'Erster Miteigentümer'], ['EL SEGUNDO COPROPIETARIO', 'Segundo copropietario', 'Second co-owner', 'Zweiter Miteigentümer'],
    [TA('inmueble', 'Inmueble (ubicación, parcela, matrícula)', 'Property (location, parcel, title number)', 'Immobilie (Lage, Parzelle, Nummer des Eigentumstitels)'), T('proporcion', 'Proporción de cada uno', 'Share of each', 'Anteil jedes Miteigentümers'), TA('uso', 'Reglas de uso', 'Rules of use', 'Nutzungsregeln')],
    [
      ['Inmueble', 'Las partes son copropietarias del siguiente inmueble: {{inmueble}}, en la proporción: {{proporcion}}.'],
      ['Uso', '{{uso}}'],
      ['Gastos', 'Los impuestos, el mantenimiento y las mejoras aprobadas por ambos se pagarán en proporción a la participación de cada uno.'],
      ['Venta', 'Quien desee vender su parte la ofrecerá primero al otro copropietario, quien tendrá sesenta (60) días para comprarla al precio de una tasación independiente. Si no lo hace, cualquiera podrá pedir la venta del inmueble completo y el reparto del precio.'],
      ['Indivisión', 'Las partes convienen permanecer en indivisión por un plazo de hasta cinco (5) años, renovable, conforme al artículo 815 del Código Civil.'],
    ], { notary: true }),
];
