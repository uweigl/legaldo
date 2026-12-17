const { b, f, party, currency, place } = require('./_categories');

module.exports = [
  {
    id: 'alquiler-vivienda',
    category: 'inmobiliario',
    notary: true,
    title: b('Contrato de alquiler de vivienda', 'Residential lease agreement', 'Wohnungsmietvertrag'),
    summary: b('Para alquilar una casa o apartamento con renta, depósito y duración definidos.', 'To rent a house or apartment with defined rent, deposit and term.', 'Um ein Haus oder eine Wohnung mit festgelegter Miete, Kaution und Laufzeit zu mieten.'),
    nameField: 'i_nombre',
    sections: [
      party('p', 'Propietario', 'Landlord', 'Vermieter'),
      party('i', 'Inquilino', 'Tenant', 'Mieter'),
      {
        title: b('El alquiler', 'The lease', 'Das Mietverhältnis'),
        fields: [
          f('inmueble', 'Dirección y descripción del inmueble', 'Address and description of the property', 'Adresse und Beschreibung der Immobilie', { type: 'textarea' }),
          f('meses', 'Duración en meses', 'Term in months', 'Laufzeit in Monaten', { type: 'number' }),
          f('inicio', 'Fecha de inicio', 'Start date', 'Anfangsdatum', { type: 'date' }),
          currency,
          f('renta', 'Renta mensual', 'Monthly rent', 'Monatsmiete', { type: 'money' }),
          f('dia_pago', 'Día del mes en que se paga', 'Day of the month rent is due', 'Tag des Monats, an dem die Miete fällig ist', { type: 'number' }),
          f('deposito', 'Depósito', 'Deposit', 'Kaution', { type: 'money' }),
          ...place,
        ],
      },
    ],
    signatures: [['p_nombre', 'EL PROPIETARIO'], ['i_nombre', 'EL INQUILINO']],
    body: `# Contrato de alquiler de vivienda

ENTRE: De una parte, {{p_nombre|upper}}, titular del documento de identidad o RNC núm. {{p_doc}}, con domicilio en {{p_domicilio}}, quien en lo adelante se denominará EL PROPIETARIO; y de la otra parte, {{i_nombre|upper}}, titular del documento de identidad núm. {{i_doc}}, con domicilio en {{i_domicilio}}, quien en lo adelante se denominará EL INQUILINO.

SE HA CONVENIDO Y PACTADO LO SIGUIENTE:

## Primero: Objeto

EL PROPIETARIO da en alquiler a EL INQUILINO, quien acepta, el siguiente inmueble: {{inmueble}} El inmueble se destinará exclusivamente a vivienda de EL INQUILINO y su familia.

## Segundo: Duración

El alquiler tendrá una duración de {{meses}} meses a partir del {{inicio}}. Podrá renovarse por acuerdo escrito entre las partes.

## Tercero: Renta

EL INQUILINO pagará una renta mensual de {{renta}}, por adelantado, a más tardar el día {{dia_pago}} de cada mes, en el domicilio de EL PROPIETARIO o por transferencia a la cuenta que este indique.

## Cuarto: Depósito

A la firma de este contrato EL INQUILINO entrega la suma de {{deposito}} en calidad de depósito, que garantiza el cumplimiento de sus obligaciones. El depósito será devuelto al terminar el alquiler, una vez entregado el inmueble y deducidas las sumas adeudadas o los daños que no correspondan al uso normal.

## Quinto: Servicios

EL INQUILINO pagará los servicios que consuma, tales como electricidad, agua, teléfono, internet y gas, y entregará al final los recibos al día.

## Sexto: Conservación

EL INQUILINO declara recibir el inmueble en buen estado, se obliga a conservarlo y a devolverlo en el mismo estado, salvo el desgaste por uso normal. No podrá hacer modificaciones sin autorización escrita de EL PROPIETARIO. Las reparaciones mayores que no se deban a su culpa corresponden a EL PROPIETARIO.

## Séptimo: Cesión y subalquiler

EL INQUILINO no podrá ceder este contrato ni subalquilar el inmueble, en todo o en parte, sin autorización escrita de EL PROPIETARIO.

## Octavo: Incumplimiento

La falta de pago de la renta o el incumplimiento de cualquiera de las obligaciones de este contrato dará derecho a EL PROPIETARIO a pedir su terminación y el desalojo conforme a la ley, sin perjuicio del cobro de las sumas adeudadas.

## Noveno: Ley aplicable y jurisdicción

Este contrato se rige por las leyes de la República Dominicana. Las partes se someten a los tribunales competentes del lugar donde está ubicado el inmueble.

Hecho y firmado en originales de un mismo tenor, uno para cada parte, en {{ciudad}}, República Dominicana, el {{fecha}}.`,
  },

  {
    id: 'recibo-alquiler',
    category: 'inmobiliario',
    title: b('Recibo de pago de alquiler', 'Rent receipt', 'Mietquittung'),
    summary: b('Constancia de que el inquilino pagó la renta de un mes.', 'Proof that the tenant paid a month’s rent.', 'Nachweis, dass der Mieter eine Monatsmiete bezahlt hat.'),
    nameField: 'inquilino',
    sections: [
      {
        title: b('El pago', 'The payment', 'Die Zahlung'),
        fields: [
          f('propietario', 'Nombre del propietario', 'Landlord’s name', 'Name des Vermieters'),
          f('inquilino', 'Nombre del inquilino', 'Tenant’s name', 'Name des Mieters'),
          f('inmueble', 'Dirección del inmueble', 'Property address', 'Adresse der Immobilie'),
          f('periodo', 'Mes o período pagado', 'Month or period paid', 'Bezahlter Monat oder Zeitraum', { hint: b('Ej.: diciembre de 2026', 'E.g.: diciembre de 2026 (write it in Spanish)', 'Z. B.: diciembre de 2026 (bitte auf Spanisch schreiben)') }),
          currency,
          f('monto', 'Monto recibido', 'Amount received', 'Erhaltener Betrag', { type: 'money' }),
          f('medio', 'Forma de pago', 'Payment method', 'Zahlungsweise', { hint: b('Ej.: transferencia bancaria', 'E.g.: transferencia bancaria', 'Z. B.: transferencia bancaria') }),
          ...place,
        ],
      },
    ],
    signatures: [['propietario', 'RECIBIDO POR']],
    body: `# Recibo de pago de alquiler

Quien suscribe, {{propietario|upper}}, declara haber recibido de {{inquilino|upper}} la suma de {{monto}}, mediante {{medio}}, por concepto de pago de la renta correspondiente a {{periodo}} del inmueble ubicado en {{inmueble}}.

Este recibo acredita únicamente el pago del período indicado.

{{ciudad}}, República Dominicana, {{fecha}}.`,
  },

  {
    id: 'aviso-no-renovacion',
    category: 'inmobiliario',
    title: b('Aviso de no renovación de alquiler', 'Notice of non-renewal of lease', 'Mitteilung über die Nichtverlängerung des Mietvertrags'),
    summary: b('Para avisar a la otra parte que no renovará el contrato de alquiler al vencer.', 'To tell the other party you will not renew the lease when it ends.', 'Um der anderen Partei mitzuteilen, dass Sie den Mietvertrag nach Ablauf nicht verlängern.'),
    nameField: 'destinatario',
    sections: [
      {
        title: b('El aviso', 'The notice', 'Die Mitteilung'),
        fields: [
          f('remitente', 'Su nombre', 'Your name', 'Ihr Name'),
          f('calidad', 'Usted es', 'You are the', 'Sie sind', {
            type: 'select',
            options: [
              { value: 'propietario', label: b('Propietario', 'Landlord', 'Vermieter'), text: 'propietario' },
              { value: 'inquilino', label: b('Inquilino', 'Tenant', 'Mieter'), text: 'inquilino' },
            ],
          }),
          f('destinatario', 'Nombre de quien recibe el aviso', 'Name of the person receiving the notice', 'Name der Person, die die Mitteilung erhält'),
          f('inmueble', 'Dirección del inmueble', 'Property address', 'Adresse der Immobilie'),
          f('fecha_contrato', 'Fecha del contrato de alquiler', 'Date of the lease', 'Datum des Mietvertrags', { type: 'date' }),
          f('vencimiento', 'Fecha en que vence', 'Date it ends', 'Datum des Ablaufs', { type: 'date' }),
          ...place,
        ],
      },
    ],
    signatures: [['remitente', 'REMITENTE']],
    body: `# Aviso de no renovación de contrato de alquiler

{{ciudad}}, República Dominicana
{{fecha}}

Señor(a)
{{destinatario|upper}}

Estimado(a) señor(a):

En mi calidad de {{calidad}} del inmueble ubicado en {{inmueble}}, le comunico que no renovaré el contrato de alquiler suscrito el {{fecha_contrato}}, el cual vence el {{vencimiento}}.

En consecuencia, a esa fecha el inmueble deberá ser entregado desocupado y en buen estado, con los servicios al día, y se procederá a la liquidación del depósito conforme al contrato.

Quedo a su disposición para coordinar la entrega.

Atentamente,`,
  },
];
