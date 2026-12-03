const { b, f, party, currency, place } = require('./_categories');

module.exports = [
  {
    id: 'venta-vehiculo',
    category: 'ventas',
    notary: true,
    title: b('Contrato de venta de vehículo', 'Vehicle bill of sale'),
    summary: b('Para vender o comprar un carro, jeepeta o motor entre particulares.', 'To sell or buy a car, SUV or motorcycle between private parties.'),
    nameField: 'c_nombre',
    sections: [
      party('v', 'Vendedor', 'Seller'),
      party('c', 'Comprador', 'Buyer'),
      {
        title: b('El vehículo', 'The vehicle'),
        fields: [
          f('tipo', 'Tipo (automóvil, jeep, motocicleta...)', 'Type (car, SUV, motorcycle...)'),
          f('marca', 'Marca y modelo', 'Make and model'),
          f('ano', 'Año', 'Year'),
          f('color', 'Color', 'Color'),
          f('chasis', 'Número de chasis', 'Chassis (VIN) number'),
          f('placa', 'Placa', 'License plate'),
          f('matricula', 'Número de matrícula', 'Registration certificate number'),
          currency,
          f('precio', 'Precio', 'Price', { type: 'money' }),
          ...place,
        ],
      },
    ],
    signatures: [['v_nombre', 'EL VENDEDOR'], ['c_nombre', 'EL COMPRADOR']],
    body: `# Contrato de venta de vehículo de motor

ENTRE: De una parte, {{v_nombre|upper}}, titular del documento de identidad o RNC núm. {{v_doc}}, con domicilio en {{v_domicilio}}, quien en lo adelante se denominará EL VENDEDOR; y de la otra parte, {{c_nombre|upper}}, titular del documento de identidad o RNC núm. {{c_doc}}, con domicilio en {{c_domicilio}}, quien en lo adelante se denominará EL COMPRADOR.

SE HA CONVENIDO Y PACTADO LO SIGUIENTE:

## Primero: Objeto

EL VENDEDOR vende, cede y traspasa, con todas las garantías de derecho, a EL COMPRADOR, quien acepta, el vehículo que se describe a continuación: Tipo: {{tipo}}. Marca y modelo: {{marca}}. Año: {{ano}}. Color: {{color}}. Chasis núm. {{chasis}}. Placa núm. {{placa}}. Matrícula núm. {{matricula}}.

## Segundo: Precio

El precio de la venta es de {{precio}}, suma que EL VENDEDOR declara haber recibido de manos de EL COMPRADOR a su entera satisfacción, por lo que le otorga recibo de descargo y finiquito.

## Tercero: Propiedad y cargas

EL VENDEDOR declara que el vehículo es de su legítima propiedad y que se encuentra libre de oposiciones, gravámenes, multas y deudas, y responde frente a EL COMPRADOR por cualquier reclamación de terceros anterior a esta fecha.

## Cuarto: Estado y entrega

EL COMPRADOR declara haber revisado el vehículo y recibirlo en el estado en que se encuentra, junto con el original de la matrícula y sus llaves.

## Quinto: Traspaso

EL COMPRADOR se obliga a realizar el traspaso de la matrícula a su nombre ante la Dirección General de Impuestos Internos y a pagar el impuesto correspondiente. A partir de esta fecha asume la responsabilidad civil, penal y fiscal derivada del uso del vehículo.

## Sexto: Ley aplicable

Este contrato se rige por las leyes de la República Dominicana.

Hecho y firmado en originales de un mismo tenor, uno para cada parte, en {{ciudad}}, República Dominicana, el {{fecha}}.`,
  },

  {
    id: 'venta-bienes',
    category: 'ventas',
    title: b('Contrato de venta de bienes muebles', 'Bill of sale for goods'),
    summary: b('Para vender equipos, mobiliario, mercancía u otros bienes.', 'To sell equipment, furniture, merchandise or other goods.'),
    nameField: 'c_nombre',
    sections: [
      party('v', 'Vendedor', 'Seller'),
      party('c', 'Comprador', 'Buyer'),
      {
        title: b('La venta', 'The sale'),
        fields: [
          f('bienes', 'Descripción de los bienes', 'Description of the goods', { type: 'textarea', hint: b('Incluya cantidades, marcas y números de serie.', 'Include quantities, brands and serial numbers.') }),
          currency,
          f('precio', 'Precio', 'Price', { type: 'money' }),
          ...place,
        ],
      },
    ],
    signatures: [['v_nombre', 'EL VENDEDOR'], ['c_nombre', 'EL COMPRADOR']],
    body: `# Contrato de venta de bienes muebles

ENTRE: De una parte, {{v_nombre|upper}}, titular del documento de identidad o RNC núm. {{v_doc}}, con domicilio en {{v_domicilio}}, quien en lo adelante se denominará EL VENDEDOR; y de la otra parte, {{c_nombre|upper}}, titular del documento de identidad o RNC núm. {{c_doc}}, con domicilio en {{c_domicilio}}, quien en lo adelante se denominará EL COMPRADOR.

SE HA CONVENIDO Y PACTADO LO SIGUIENTE:

## Primero: Objeto

EL VENDEDOR vende y traspasa a EL COMPRADOR, quien acepta, los siguientes bienes: {{bienes}}

## Segundo: Precio

El precio de la venta es de {{precio}}, suma que EL VENDEDOR declara haber recibido a su entera satisfacción, por lo que otorga a EL COMPRADOR recibo de descargo y finiquito.

## Tercero: Propiedad

EL VENDEDOR declara que los bienes son de su legítima propiedad y que están libres de gravámenes y de reclamaciones de terceros.

## Cuarto: Estado y entrega

EL COMPRADOR declara haber examinado los bienes y recibirlos en esta fecha, en el estado en que se encuentran.

## Quinto: Ley aplicable

Este contrato se rige por las leyes de la República Dominicana.

Hecho y firmado en originales de un mismo tenor, uno para cada parte, en {{ciudad}}, República Dominicana, el {{fecha}}.`,
  },

  {
    id: 'reconocimiento-deuda',
    category: 'ventas',
    notary: true,
    title: b('Reconocimiento de deuda y compromiso de pago', 'Acknowledgment of debt and promise to pay'),
    summary: b('Para documentar un préstamo o una deuda con monto, interés y fecha de pago.', 'To document a loan or debt with amount, interest and due date.'),
    nameField: 'd_nombre',
    sections: [
      party('d', 'Deudor', 'Debtor'),
      party('a', 'Acreedor', 'Creditor'),
      {
        title: b('La deuda', 'The debt'),
        fields: [
          f('concepto', 'Origen de la deuda', 'Origin of the debt', { hint: b('Ej.: préstamo de dinero recibido en esta fecha.', 'E.g.: préstamo de dinero recibido en esta fecha.') }),
          currency,
          f('monto', 'Monto adeudado', 'Amount owed', { type: 'money' }),
          f('interes', 'Interés mensual (%)', 'Monthly interest (%)', { required: false, hint: b('Déjelo vacío si no genera interés.', 'Leave empty if no interest applies.') }),
          f('vencimiento', 'Fecha límite de pago', 'Due date', { type: 'date' }),
          f('forma_pago', 'Forma de pago', 'How it will be paid', { hint: b('Ej.: un solo pago, o seis cuotas mensuales iguales.', 'E.g.: un solo pago, o seis cuotas mensuales iguales.') }),
          ...place,
        ],
      },
    ],
    signatures: [['d_nombre', 'EL DEUDOR'], ['a_nombre', 'EL ACREEDOR']],
    body: `# Reconocimiento de deuda y compromiso de pago

Quien suscribe, {{d_nombre|upper}}, titular del documento de identidad o RNC núm. {{d_doc}}, con domicilio en {{d_domicilio}} (en lo adelante, EL DEUDOR), por medio del presente documento DECLARA Y RECONOCE:

## Primero: Reconocimiento

Que debe a {{a_nombre|upper}}, titular del documento de identidad o RNC núm. {{a_doc}}, con domicilio en {{a_domicilio}} (en lo adelante, EL ACREEDOR), la suma de {{monto}}, por el siguiente concepto: {{concepto}}

## Segundo: Pago

EL DEUDOR se obliga a pagar dicha suma a EL ACREEDOR a más tardar el {{vencimiento}}, de la siguiente forma: {{forma_pago}}

{{#if interes}}## Intereses

La suma adeudada generará un interés de {{interes}}% mensual sobre el saldo pendiente hasta su pago total.

{{/if}}## Incumplimiento

La falta de pago en la fecha convenida hará exigible la totalidad de la deuda, sin necesidad de requerimiento previo, y EL DEUDOR asumirá los gastos y honorarios de cobro.

## Garantía general

EL DEUDOR responde del cumplimiento de esta obligación con todos sus bienes presentes y futuros.

## Ley aplicable y jurisdicción

Este documento se rige por las leyes de la República Dominicana. Las partes se someten a los tribunales dominicanos competentes.

EL ACREEDOR firma en señal de aceptación.

Hecho y firmado en {{ciudad}}, República Dominicana, el {{fecha}}.`,
  },

  {
    id: 'carta-cobro',
    category: 'ventas',
    title: b('Carta de cobro', 'Payment demand letter'),
    summary: b('Para reclamar formalmente el pago de una factura o deuda vencida.', 'To formally demand payment of an overdue invoice or debt.'),
    nameField: 'deudor',
    sections: [
      {
        title: b('El cobro', 'The demand'),
        fields: [
          f('acreedor', 'Su nombre o empresa', 'Your name or company'),
          f('deudor', 'Nombre del deudor', 'Debtor’s name'),
          f('deudor_domicilio', 'Dirección del deudor', 'Debtor’s address'),
          f('concepto', 'Concepto de la deuda (facturas, contrato, préstamo)', 'What the debt is for (invoices, contract, loan)', { type: 'textarea' }),
          currency,
          f('monto', 'Monto adeudado', 'Amount owed', { type: 'money' }),
          f('dias', 'Días de plazo para pagar', 'Days allowed to pay', { type: 'number' }),
          f('datos_pago', 'Dónde o cómo pagar', 'Where or how to pay'),
          ...place,
        ],
      },
    ],
    signatures: [['acreedor', 'EL ACREEDOR']],
    body: `# Requerimiento de pago

{{ciudad}}, República Dominicana
{{fecha}}

Señor(a)
{{deudor|upper}}
{{deudor_domicilio}}

Estimado(a) señor(a):

Por medio de la presente le recordamos que a la fecha mantiene con {{acreedor}} una deuda vencida de {{monto}}, por el siguiente concepto: {{concepto}}

Le requerimos realizar el pago total dentro de un plazo de {{dias}} días contados a partir del recibo de esta comunicación, de la siguiente forma: {{datos_pago}}

De no recibir el pago en ese plazo, nos veremos en la necesidad de iniciar las acciones legales correspondientes para el cobro de la suma adeudada, más los intereses, gastos y honorarios que se generen.

Si ya realizó el pago, le agradecemos enviarnos el comprobante y hacer caso omiso de esta comunicación.

Atentamente,`,
  },

  {
    id: 'recibo-descargo',
    category: 'ventas',
    title: b('Recibo de descargo y finiquito', 'Receipt and release'),
    summary: b('Para dejar constancia de un pago final y de que no queda nada pendiente entre las partes.', 'To record a final payment and that nothing remains outstanding between the parties.'),
    nameField: 'p_nombre',
    sections: [
      party('r', 'Quien recibe el pago', 'Who receives the payment'),
      party('p', 'Quien paga', 'Who pays'),
      {
        title: b('El pago', 'The payment'),
        fields: [
          f('concepto', 'Concepto del pago', 'What the payment is for', { type: 'textarea' }),
          currency,
          f('monto', 'Monto recibido', 'Amount received', { type: 'money' }),
          ...place,
        ],
      },
    ],
    signatures: [['r_nombre', 'QUIEN RECIBE'], ['p_nombre', 'QUIEN PAGA']],
    body: `# Recibo de descargo y finiquito

Quien suscribe, {{r_nombre|upper}}, titular del documento de identidad o RNC núm. {{r_doc}}, con domicilio en {{r_domicilio}}, por medio del presente documento DECLARA:

## Primero: Recibo

Que ha recibido de {{p_nombre|upper}}, titular del documento de identidad o RNC núm. {{p_doc}}, con domicilio en {{p_domicilio}}, la suma de {{monto}}, por el siguiente concepto: {{concepto}}

## Segundo: Descargo

Que con dicho pago queda totalmente satisfecho(a), por lo que otorga a {{p_nombre}} formal recibo de descargo y finiquito legal por el concepto indicado, y declara que no tiene nada más que reclamarle, ni en el presente ni en el futuro, por esa causa.

Hecho y firmado en {{ciudad}}, República Dominicana, el {{fecha}}.`,
  },
];
