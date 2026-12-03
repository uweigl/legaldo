const { b, f, party, currency, place } = require('./_categories');

module.exports = [
  {
    id: 'contrato-trabajo',
    category: 'laboral',
    title: b('Contrato de trabajo por tiempo indefinido', 'Employment agreement (indefinite term)'),
    summary: b('Para formalizar por escrito la contratación de un empleado.', 'To put the hiring of an employee in writing.'),
    nameField: 't_nombre',
    sections: [
      party('e', 'Empleador', 'Employer'),
      party('t', 'Trabajador', 'Employee'),
      {
        title: b('El puesto', 'The position'),
        fields: [
          f('puesto', 'Puesto', 'Position'),
          f('funciones', 'Funciones principales', 'Main duties', { type: 'textarea' }),
          f('inicio', 'Fecha de inicio', 'Start date', { type: 'date' }),
          f('lugar', 'Lugar de trabajo', 'Place of work'),
          f('horario', 'Jornada y horario', 'Working hours', { hint: b('Ej.: lunes a viernes de 8:00 a. m. a 5:00 p. m.', 'E.g.: Monday to Friday, 8:00 am to 5:00 pm.') }),
          currency,
          f('salario', 'Salario mensual', 'Monthly salary', { type: 'money' }),
          ...place,
        ],
      },
    ],
    signatures: [['e_nombre', 'EL EMPLEADOR'], ['t_nombre', 'EL TRABAJADOR']],
    body: `# Contrato de trabajo por tiempo indefinido

ENTRE: De una parte, {{e_nombre|upper}}, titular del documento de identidad o RNC núm. {{e_doc}}, con domicilio en {{e_domicilio}}, quien en lo adelante se denominará EL EMPLEADOR; y de la otra parte, {{t_nombre|upper}}, titular del documento de identidad núm. {{t_doc}}, con domicilio en {{t_domicilio}}, quien en lo adelante se denominará EL TRABAJADOR.

SE HA CONVENIDO Y PACTADO EL SIGUIENTE CONTRATO DE TRABAJO:

## Primero: Puesto y funciones

EL TRABAJADOR prestará sus servicios a EL EMPLEADOR en el puesto de {{puesto}}, con las siguientes funciones principales: {{funciones}} También realizará las tareas afines a su puesto que EL EMPLEADOR le indique.

## Segundo: Inicio y duración

Este contrato es por tiempo indefinido e inicia el {{inicio}}.

## Tercero: Lugar y jornada

EL TRABAJADOR prestará sus servicios en {{lugar}}, con la siguiente jornada: {{horario}}, dentro de los límites que establece el Código de Trabajo de la República Dominicana.

## Cuarto: Salario

EL EMPLEADOR pagará a EL TRABAJADOR un salario mensual de {{salario}}, sujeto a las retenciones de ley. EL TRABAJADOR recibirá además el salario de Navidad, las vacaciones y los demás derechos que le reconoce el Código de Trabajo.

## Quinto: Seguridad social

EL EMPLEADOR inscribirá a EL TRABAJADOR en el Sistema Dominicano de Seguridad Social y realizará los aportes correspondientes.

## Sexto: Confidencialidad

EL TRABAJADOR mantendrá en reserva, durante la vigencia del contrato y después de su terminación, la información de EL EMPLEADOR, de sus clientes y de sus operaciones que conozca por razón de su trabajo.

## Séptimo: Terminación

Este contrato podrá terminar por las causas y con las consecuencias previstas en el Código de Trabajo.

## Octavo: Ley aplicable

Para lo no previsto en este contrato, las partes se remiten al Código de Trabajo de la República Dominicana y a sus normas complementarias.

Hecho y firmado en originales de un mismo tenor, uno para cada parte y los demás para los registros que exige la ley, en {{ciudad}}, República Dominicana, el {{fecha}}.`,
  },

  {
    id: 'oferta-empleo',
    category: 'laboral',
    title: b('Carta de oferta de empleo', 'Job offer letter'),
    summary: b('Para ofrecer un puesto a un candidato con las condiciones principales.', 'To offer a position to a candidate with the main conditions.'),
    nameField: 'candidato',
    sections: [
      {
        title: b('La oferta', 'The offer'),
        fields: [
          f('empresa', 'Empresa', 'Company'),
          f('firmante', 'Nombre y cargo de quien firma', 'Name and title of the signer'),
          f('candidato', 'Nombre del candidato', 'Candidate’s name'),
          f('puesto', 'Puesto ofrecido', 'Position offered'),
          f('inicio', 'Fecha prevista de inicio', 'Expected start date', { type: 'date' }),
          currency,
          f('salario', 'Salario mensual', 'Monthly salary', { type: 'money' }),
          f('beneficios', 'Beneficios adicionales', 'Additional benefits', { required: false, type: 'textarea' }),
          f('limite', 'Fecha límite para aceptar', 'Deadline to accept', { type: 'date' }),
          ...place,
        ],
      },
    ],
    signatures: [['firmante', 'POR LA EMPRESA'], ['candidato', 'ACEPTADO POR']],
    body: `# Oferta de empleo

{{ciudad}}, República Dominicana
{{fecha}}

Señor(a)
{{candidato|upper}}

Estimado(a) señor(a):

Nos complace ofrecerle el puesto de {{puesto}} en {{empresa}}, con las siguientes condiciones:

Fecha de inicio: {{inicio}}.
Salario mensual: {{salario}}, sujeto a las retenciones de ley.
{{#if beneficios}}Beneficios adicionales: {{beneficios}}
{{/if}}
Además, usted recibirá los derechos que establece el Código de Trabajo de la República Dominicana, incluidos el salario de Navidad, las vacaciones y la inscripción en la seguridad social.

Esta oferta está sujeta a la firma del contrato de trabajo y a la entrega de la documentación requerida. Permanecerá vigente hasta el {{limite}}.

Si está de acuerdo, le agradecemos firmar esta carta en señal de aceptación.

Atentamente,`,
  },

  {
    id: 'carta-renuncia',
    category: 'laboral',
    title: b('Carta de renuncia', 'Resignation letter'),
    summary: b('Para comunicar a su empleador que deja el puesto, con fecha de salida.', 'To tell your employer you are leaving, with your last day.'),
    nameField: 'empresa',
    sections: [
      {
        title: b('Su renuncia', 'Your resignation'),
        fields: [
          f('nombre', 'Su nombre completo', 'Your full name'),
          f('doc', 'Su cédula o pasaporte', 'Your ID or passport number'),
          f('puesto', 'Su puesto', 'Your position'),
          f('empresa', 'Empresa', 'Company'),
          f('destinatario', 'A quién va dirigida (nombre y cargo)', 'Addressed to (name and title)'),
          f('ultimo_dia', 'Último día de trabajo', 'Last day of work', { type: 'date' }),
          ...place,
        ],
      },
    ],
    signatures: [['nombre', 'EL TRABAJADOR']],
    body: `# Carta de renuncia

{{ciudad}}, República Dominicana
{{fecha}}

Señor(a)
{{destinatario}}
{{empresa|upper}}

Estimado(a) señor(a):

Por medio de la presente le comunico mi decisión de renunciar al puesto de {{puesto}} que desempeño en {{empresa}}. Mi último día de trabajo será el {{ultimo_dia}}.

Durante este tiempo colaboraré con la entrega ordenada de mis funciones y de los bienes de la empresa a mi cargo.

Le agradezco me sean pagados los derechos adquiridos que me correspondan conforme al Código de Trabajo, y la oportunidad de haber formado parte de la empresa.

Atentamente,

{{nombre}}
Documento de identidad núm. {{doc}}`,
  },
];
