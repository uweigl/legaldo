const { b, f, party, currency, place } = require('./_categories');

module.exports = [
  {
    id: 'nda-mutuo',
    category: 'negocios',
    title: b('Acuerdo de confidencialidad mutuo', 'Mutual non-disclosure agreement (NDA)', 'Gegenseitige Geheimhaltungsvereinbarung (NDA)'),
    summary: b('Para compartir información reservada con un posible socio, cliente o proveedor.', 'For sharing confidential information with a potential partner, client or vendor.', 'Um vertrauliche Informationen mit einem möglichen Partner, Kunden oder Lieferanten zu teilen.'),
    nameField: 'b_nombre',
    sections: [
      party('a', 'Primera parte', 'First party', 'Erste Partei'),
      party('b', 'Segunda parte', 'Second party', 'Zweite Partei'),
      {
        title: b('Condiciones', 'Terms', 'Bedingungen'),
        fields: [
          f('proposito', 'Propósito del intercambio de información', 'Purpose of sharing the information', 'Zweck der Weitergabe der Informationen', { type: 'textarea', hint: b('Ej.: evaluar una posible alianza comercial.', 'E.g.: to evaluate a possible business alliance.', 'Z. B.: um eine mögliche geschäftliche Allianz zu prüfen.') }),
          f('anos', 'Años que dura la obligación de confidencialidad', 'Years the confidentiality obligation lasts', 'Jahre, die die Geheimhaltungspflicht gilt', { type: 'number' }),
          ...place,
        ],
      },
    ],
    signatures: [['a_nombre', 'PRIMERA PARTE'], ['b_nombre', 'SEGUNDA PARTE']],
    body: `# Acuerdo de confidencialidad mutuo

ENTRE: De una parte, {{a_nombre|upper}}, titular del documento de identidad o RNC núm. {{a_doc}}, con domicilio en {{a_domicilio}}, quien en lo adelante se denominará LA PRIMERA PARTE; y de la otra parte, {{b_nombre|upper}}, titular del documento de identidad o RNC núm. {{b_doc}}, con domicilio en {{b_domicilio}}, quien en lo adelante se denominará LA SEGUNDA PARTE. Ambas se denominarán conjuntamente LAS PARTES.

## Preámbulo

LAS PARTES desean intercambiar información con el siguiente propósito: {{proposito}} (en lo adelante, "el Propósito"), y reconocen que parte de esa información es reservada y tiene valor comercial. En consecuencia, han convenido lo siguiente:

## Primero: Información confidencial

Se considera información confidencial toda información técnica, comercial, financiera, operativa o de clientes que una parte revele a la otra con motivo del Propósito, por cualquier medio, sea que esté o no identificada como confidencial.

## Segundo: Obligaciones

Cada parte se obliga a: (a) usar la información confidencial de la otra únicamente para el Propósito; (b) no revelarla a terceros sin autorización previa y escrita; (c) protegerla con el mismo cuidado con que protege su propia información reservada; y (d) limitar el acceso a sus empleados y asesores que necesiten conocerla, quienes quedarán sujetos a las mismas obligaciones.

## Tercero: Excepciones

Estas obligaciones no aplican a la información que: (a) sea o llegue a ser de dominio público sin culpa de quien la recibe; (b) ya estuviera legítimamente en poder de quien la recibe; (c) sea obtenida de un tercero sin deber de confidencialidad; o (d) deba revelarse por mandato de la ley o de una autoridad competente, en cuyo caso se avisará de inmediato a la otra parte.

## Cuarto: Duración

Las obligaciones de confidencialidad permanecerán vigentes durante {{anos}} años contados desde la fecha de este acuerdo, aun cuando LAS PARTES no lleguen a concretar negocio alguno.

## Quinto: Devolución

A solicitud de la parte que la reveló, quien recibió la información la devolverá o destruirá, junto con todas sus copias, en un plazo de diez (10) días.

## Sexto: Propiedad

Este acuerdo no otorga licencia ni derecho alguno sobre la información confidencial, las marcas o la propiedad intelectual de la otra parte, ni obliga a LAS PARTES a celebrar otro contrato.

## Séptimo: Ley aplicable y jurisdicción

Este acuerdo se rige por las leyes de la República Dominicana. Para todo lo relacionado con su interpretación o ejecución, LAS PARTES se someten a los tribunales dominicanos competentes.

Hecho y firmado en dos originales de un mismo tenor, uno para cada parte, en {{ciudad}}, República Dominicana, el {{fecha}}.`,
  },

  {
    id: 'servicios-independientes',
    category: 'negocios',
    title: b('Contrato de servicios profesionales independientes', 'Independent contractor agreement', 'Vertrag mit einem freien Auftragnehmer'),
    summary: b('Para contratar a un profesional o freelancer por un trabajo definido, sin relación laboral.', 'To hire a professional or freelancer for defined work, without an employment relationship.', 'Um eine Fachkraft oder einen Freelancer für eine bestimmte Arbeit zu beauftragen, ohne Arbeitsverhältnis.'),
    nameField: 'p_nombre',
    sections: [
      party('c', 'Cliente (quien contrata)', 'Client (who hires)', 'Kunde (Auftraggeber)'),
      party('p', 'Prestador del servicio', 'Service provider', 'Dienstleister'),
      {
        title: b('El servicio', 'The service', 'Die Dienstleistung'),
        fields: [
          f('servicios', 'Descripción de los servicios', 'Description of the services', 'Beschreibung der Dienstleistungen', { type: 'textarea' }),
          f('entrega', 'Fecha de entrega o terminación', 'Delivery or completion date', 'Liefer- oder Fertigstellungsdatum', { type: 'date' }),
          currency,
          f('honorarios', 'Honorarios totales', 'Total fee', 'Gesamthonorar', { type: 'money' }),
          f('forma_pago', 'Forma de pago', 'Payment terms', 'Zahlungsbedingungen', { hint: b('Ej.: 50% a la firma y 50% contra entrega.', 'E.g.: 50% on signing and 50% on delivery.', 'Z. B.: 50 % bei Unterzeichnung und 50 % bei Lieferung.') }),
          ...place,
        ],
      },
    ],
    signatures: [['c_nombre', 'EL CLIENTE'], ['p_nombre', 'EL PRESTADOR']],
    body: `# Contrato de servicios profesionales independientes

ENTRE: De una parte, {{c_nombre|upper}}, titular del documento de identidad o RNC núm. {{c_doc}}, con domicilio en {{c_domicilio}}, quien en lo adelante se denominará EL CLIENTE; y de la otra parte, {{p_nombre|upper}}, titular del documento de identidad o RNC núm. {{p_doc}}, con domicilio en {{p_domicilio}}, quien en lo adelante se denominará EL PRESTADOR.

SE HA CONVENIDO Y PACTADO LO SIGUIENTE:

## Primero: Objeto

EL PRESTADOR se obliga a realizar para EL CLIENTE los siguientes servicios: {{servicios}}

## Segundo: Plazo

Los servicios deberán quedar concluidos y entregados a más tardar el {{entrega}}, salvo prórroga acordada por escrito.

## Tercero: Honorarios y forma de pago

EL CLIENTE pagará a EL PRESTADOR la suma de {{honorarios}} por la totalidad de los servicios, de la siguiente forma: {{forma_pago}}. Los impuestos que correspondan serán facturados y retenidos conforme a la legislación tributaria vigente.

## Cuarto: Independencia

EL PRESTADOR actúa por cuenta propia, con sus propios medios y sin subordinación ni horario impuesto por EL CLIENTE. Este contrato es de naturaleza civil y no crea relación de trabajo, sociedad ni representación entre las partes.

## Quinto: Propiedad de los resultados

Una vez pagados los honorarios, los resultados, entregables y derechos patrimoniales sobre el trabajo realizado en virtud de este contrato pertenecerán a EL CLIENTE. EL PRESTADOR conservará sus herramientas, métodos y conocimientos preexistentes.

## Sexto: Confidencialidad

EL PRESTADOR mantendrá en reserva toda la información de EL CLIENTE a la que tenga acceso y no la usará para fines distintos a la ejecución de este contrato.

## Séptimo: Terminación

Cualquiera de las partes podrá terminar este contrato si la otra incumple sus obligaciones y no corrige el incumplimiento dentro de los diez (10) días siguientes a la notificación escrita. En caso de terminación, EL CLIENTE pagará los servicios efectivamente prestados hasta esa fecha.

## Octavo: Ley aplicable y jurisdicción

Este contrato se rige por las leyes de la República Dominicana y, para lo no previsto, por el derecho común. Las partes se someten a los tribunales dominicanos competentes.

Hecho y firmado en dos originales de un mismo tenor, uno para cada parte, en {{ciudad}}, República Dominicana, el {{fecha}}.`,
  },

  {
    id: 'carta-intencion',
    category: 'negocios',
    title: b('Carta de intención', 'Letter of intent', 'Absichtserklärung (Letter of Intent)'),
    summary: b('Para dejar por escrito los términos principales de un negocio que aún se está negociando.', 'To put in writing the main terms of a deal still under negotiation.', 'Um die wichtigsten Bedingungen eines noch verhandelten Geschäfts schriftlich festzuhalten.'),
    nameField: 'b_nombre',
    sections: [
      party('a', 'Quien propone', 'Proposing party', 'Vorschlagende Partei'),
      party('b', 'Quien recibe la propuesta', 'Receiving party', 'Empfangende Partei'),
      {
        title: b('La operación', 'The transaction', 'Das Geschäft'),
        fields: [
          f('operacion', 'Descripción de la operación propuesta', 'Description of the proposed transaction', 'Beschreibung des vorgeschlagenen Geschäfts', { type: 'textarea' }),
          f('terminos', 'Términos principales (precio, plazos, condiciones)', 'Main terms (price, timing, conditions)', 'Wichtigste Bedingungen (Preis, Zeitplan, Voraussetzungen)', { type: 'textarea' }),
          f('dias', 'Días de vigencia de esta carta', 'Days this letter remains in effect', 'Tage, die dieses Schreiben gilt', { type: 'number' }),
          ...place,
        ],
      },
    ],
    signatures: [['a_nombre', 'QUIEN PROPONE'], ['b_nombre', 'ACEPTADO POR']],
    body: `# Carta de intención

{{ciudad}}, República Dominicana
{{fecha}}

Señores
{{b_nombre|upper}}
Documento de identidad o RNC núm. {{b_doc}}
{{b_domicilio}}

Distinguidos señores:

Quien suscribe, {{a_nombre}}, titular del documento de identidad o RNC núm. {{a_doc}}, con domicilio en {{a_domicilio}}, les presenta esta carta de intención con relación a la siguiente operación: {{operacion}}

## Términos principales

Sujeto a la negociación y firma de un contrato definitivo, las partes contemplan los siguientes términos: {{terminos}}

## Carácter no vinculante

Esta carta expresa la intención de las partes de negociar de buena fe y no constituye una oferta ni un contrato obligatorio respecto de la operación. Ninguna de las partes quedará obligada a concluirla mientras no se firme un contrato definitivo.

## Disposiciones obligatorias

Sin perjuicio de lo anterior, las partes sí quedan obligadas a: (a) mantener en confidencialidad la existencia y el contenido de las negociaciones y la información que intercambien; y (b) asumir cada una sus propios gastos y asesores.

## Vigencia

Esta carta permanecerá vigente durante {{dias}} días contados desde su fecha. Vencido ese plazo sin que se firme un contrato definitivo, quedará sin efecto, salvo las obligaciones de confidencialidad.

Esta carta se rige por las leyes de la República Dominicana. De estar de acuerdo, les agradecemos firmarla en señal de aceptación.

Atentamente,`,
  },

  {
    id: 'uso-imagen',
    category: 'negocios',
    title: b('Autorización de uso de imagen', 'Image release form', 'Einwilligung zur Bildnutzung'),
    summary: b('Para usar fotos o videos de una persona adulta en publicidad, redes o material comercial.', 'To use photos or video of an adult in advertising, social media or commercial material.', 'Um Fotos oder Videos einer erwachsenen Person in Werbung, sozialen Medien oder kommerziellem Material zu verwenden.'),
    nameField: 'p_nombre',
    sections: [
      party('p', 'Persona que autoriza', 'Person giving permission', 'Person, die die Erlaubnis erteilt'),
      party('e', 'Empresa o persona autorizada', 'Authorized company or person', 'Berechtigtes Unternehmen oder berechtigte Person'),
      {
        title: b('El uso', 'The use', 'Die Nutzung'),
        fields: [
          f('material', 'Material en que aparece (sesión, evento, campaña)', 'Material in which they appear (shoot, event, campaign)', 'Material, in dem die Person erscheint (Shooting, Veranstaltung, Kampagne)'),
          f('usos', 'Usos permitidos', 'Permitted uses', 'Erlaubte Nutzungen', { type: 'textarea', hint: b('Ej.: redes sociales, sitio web y publicidad impresa.', 'E.g.: social media, website and print advertising.', 'Z. B.: soziale Medien, Website und Printwerbung.') }),
          f('anos', 'Años de vigencia de la autorización', 'Years the permission lasts', 'Jahre, die die Erlaubnis gilt', { type: 'number' }),
          f('compensacion', 'Compensación (o "gratuita")', 'Compensation (or "gratuita" if none)', 'Vergütung (oder "gratuita", falls keine)'),
          ...place,
        ],
      },
    ],
    signatures: [['p_nombre', 'QUIEN AUTORIZA'], ['e_nombre', 'EL AUTORIZADO']],
    body: `# Autorización de uso de imagen

Quien suscribe, {{p_nombre|upper}}, mayor de edad, titular del documento de identidad núm. {{p_doc}}, con domicilio en {{p_domicilio}}, por medio del presente documento AUTORIZA a {{e_nombre|upper}}, titular del documento de identidad o RNC núm. {{e_doc}}, con domicilio en {{e_domicilio}} (en lo adelante, "EL AUTORIZADO"), a captar, reproducir y difundir su imagen, voz y nombre, en las condiciones siguientes:

## Primero: Material

La autorización comprende las fotografías, videos y grabaciones obtenidos con motivo de: {{material}}.

## Segundo: Usos permitidos

EL AUTORIZADO podrá utilizar el material para los siguientes fines: {{usos}}. No podrá utilizarlo de forma que atente contra el honor, la reputación o la intimidad de quien autoriza.

## Tercero: Duración y territorio

Esta autorización tendrá una vigencia de {{anos}} años a partir de su fecha y es válida en la República Dominicana y en el extranjero, incluidos los medios digitales.

## Cuarto: Compensación

La presente autorización se otorga con la siguiente compensación: {{compensacion}}. Quien autoriza declara que no tiene nada más que reclamar por este concepto dentro de los usos aquí permitidos.

## Quinto: Datos personales

Quien autoriza consiente el tratamiento de su imagen y datos personales para los fines indicados, conforme a la Ley núm. 172-13 sobre Protección de Datos de Carácter Personal.

Hecho y firmado en {{ciudad}}, República Dominicana, el {{fecha}}.`,
  },
];
