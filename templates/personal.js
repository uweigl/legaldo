const { b, f, party, place } = require('./_categories');

module.exports = [
  {
    id: 'poder-especial',
    category: 'personal',
    notary: true,
    title: b('Poder especial', 'Special power of attorney', 'Spezialvollmacht'),
    summary: b('Para autorizar a una persona de confianza a hacer una gestión específica en su nombre.', 'To authorize someone you trust to carry out a specific matter on your behalf.', 'Um eine Vertrauensperson zu berechtigen, eine bestimmte Angelegenheit in Ihrem Namen zu erledigen.'),
    nameField: 'a_nombre',
    sections: [
      party('p', 'Poderdante (quien otorga el poder)', 'Grantor (who gives the power)', 'Vollmachtgeber (wer die Vollmacht erteilt)'),
      party('a', 'Apoderado (quien lo recibe)', 'Attorney-in-fact (who receives it)', 'Bevollmächtigter (wer sie erhält)'),
      {
        title: b('El poder', 'The power', 'Die Vollmacht'),
        fields: [
          f('gestiones', 'Gestiones que autoriza', 'What you authorize', 'Was Sie erlauben', { type: 'textarea', hint: b('Sea específico: qué trámite, ante qué institución y sobre qué bien.', 'Be specific: which procedure, before which institution and over which asset.', 'Seien Sie genau: welches Verfahren, vor welcher Behörde und über welchen Vermögenswert.') }),
          f('vigencia', 'Vigencia', 'Validity', 'Gültigkeit', { hint: b('Ej.: hasta el 30 de junio de 2027, o hasta concluir la gestión.', 'E.g.: hasta el 30 de junio de 2027, o hasta concluir la gestión.', 'Z. B.: hasta el 30 de junio de 2027, o hasta concluir la gestión.') }),
          ...place,
        ],
      },
    ],
    signatures: [['p_nombre', 'EL PODERDANTE']],
    body: `# Poder especial

Quien suscribe, {{p_nombre|upper}}, mayor de edad, titular del documento de identidad núm. {{p_doc}}, con domicilio en {{p_domicilio}} (en lo adelante, EL PODERDANTE), por medio del presente acto OTORGA PODER ESPECIAL, tan amplio y suficiente como en derecho fuere necesario, a favor de {{a_nombre|upper}}, mayor de edad, titular del documento de identidad núm. {{a_doc}}, con domicilio en {{a_domicilio}} (en lo adelante, EL APODERADO), para que en su nombre y representación realice lo siguiente:

## Primero: Facultades

{{gestiones}}

## Segundo: Alcance

Para el cumplimiento de este mandato, EL APODERADO podrá firmar los documentos, formularios y recibos que sean necesarios, presentar y retirar documentos, hacer pagos y, en general, realizar todas las diligencias relacionadas directamente con las facultades otorgadas. Este poder no autoriza actos distintos a los aquí indicados.

## Tercero: Vigencia

Este poder tendrá la siguiente vigencia: {{vigencia}}. EL PODERDANTE podrá revocarlo en cualquier momento.

Hecho y firmado en {{ciudad}}, el {{fecha}}.`,
  },
];
