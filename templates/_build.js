// Builders that turn a short description into a full template definition,
// so the library can hold many documents with a consistent structure.
const { b, f, party, currency, place } = require('./_categories');

const ORD = ['Primero', 'Segundo', 'Tercero', 'Cuarto', 'Quinto', 'Sexto', 'Séptimo', 'Octavo', 'Noveno', 'Décimo', 'Undécimo', 'Duodécimo',
  'Decimotercero', 'Decimocuarto', 'Decimoquinto', 'Decimosexto', 'Decimoséptimo', 'Decimoctavo', 'Decimonoveno', 'Vigésimo'];

// Field shorthands: (name, es, en, opts) or (name, es, en, de, opts). Pass OPT as last argument for an optional field.
const OPT = { required: false };
// Splits the optional German from the options that follow it.
const de_ = (de, o) => (typeof de === 'string' ? [de, o] : [undefined, de]);
const typed = (type) => (n, es, en, de, o) => { [de, o] = de_(de, o); return f(n, es, en, de, { type, ...o }); };
const T = (n, es, en, de, o) => f(n, es, en, ...de_(de, o));
const TA = typed('textarea');
const M = typed('money');
const N = typed('number');
const D = typed('date');
// Select: S(name, es, en, [de,] options). Each option is [value, es, en, text] or [value, es, en, de, text];
// text is what goes into the Spanish document (the Spanish label when empty).
const S = (n, es, en, de, options) => {
  [de, options] = de_(de, options);
  return f(n, es, en, de, {
    type: 'select',
    options: options.map((o) => {
      const [value, les, len, lde, text] = o.length >= 5 ? o : [o[0], o[1], o[2], undefined, o[3]];
      return { value, label: b(les, len, lde), text: text || les };
    }),
  });
};

// Adds the currency selector before the first amount.
function withCurrency(fields) {
  const i = fields.findIndex((x) => x.type === 'money');
  if (i < 0 || fields.some((x) => x.name === 'moneda')) return fields;
  return [...fields.slice(0, i), currency, ...fields.slice(i)];
}

const LAW = 'Este documento se rige por las leyes de la República Dominicana. Cualquier diferencia que surja de su interpretación o ejecución será sometida a los tribunales dominicanos competentes.';
const CLOSE = 'Hecho y firmado en {{ciudad}}, República Dominicana, el {{fecha}}.';
const ident = (p) => `{{${p}_nombre|upper}}, titular del documento de identidad o RNC núm. {{${p}_doc}}, con domicilio en {{${p}_domicilio}}`;

// Clauses: [heading, text] or [heading, text, fieldName] (kept only when that field was filled in).
function clausesText(clauses, A, B) {
  let n = 0;
  return clauses
    .map(([h, t, cond]) => (cond ? `{{#if ${cond}}}## ${h}\n\n${t}\n\n{{/if}}` : `## ${ORD[n++]}: ${h}\n\n${t}\n\n`))
    .join('')
    .replaceAll('[A]', A)
    .replaceAll('[B]', B);
}

// Two-party agreement. A and B: [ROLE IN CAPITALS, form label es, form label en, form label de].
function contract(id, category, title, summary, A, B, fields, clauses, o = {}) {
  return {
    id, category, notary: o.notary, title: b(...title), summary: b(...summary), nameField: 'b_nombre',
    sections: [party('a', A[1], A[2], A[3]), party('b', B[1], B[2], B[3]), { title: b('Detalles', 'Details', 'Angaben'), fields: [...withCurrency(fields), ...place] }],
    signatures: [['a_nombre', A[0]], ['b_nombre', B[0]]],
    body: `# ${o.heading || title[0]}

ENTRE: De una parte, ${ident('a')}, quien en lo adelante se denominará ${A[0]}; y de la otra parte, ${ident('b')}, quien en lo adelante se denominará ${B[0]}.

SE HA CONVENIDO Y PACTADO LO SIGUIENTE:

${clausesText([...clauses, ['Ley aplicable y jurisdicción', LAW]], A[0], B[0])}${CLOSE}`,
  };
}

// Document signed by one person. `text` follows the identification of the signer.
function single(id, category, title, summary, role, fields, text, o = {}) {
  return {
    id, category, notary: o.notary, title: b(...title), summary: b(...summary), nameField: 'p_nombre',
    sections: [party('p', ...(o.label || ['Quien firma', 'Signer', 'Unterzeichnende Person'])), { title: b('Detalles', 'Details', 'Angaben'), fields: [...withCurrency(fields), ...place] }],
    signatures: [['p_nombre', role]],
    body: `# ${o.heading || title[0]}

Quien suscribe, ${ident('p')} (en lo adelante, ${role}), ${text.trim()}

${CLOSE}`,
  };
}

// Letter. o.open: addressed "to whom it may concern" (no recipient).
function letter(id, category, title, summary, fields, text, o = {}) {
  const sender = { title: b('Quien envía', 'Sender', 'Absender'), fields: [f('r_nombre', 'Nombre completo o razón social', 'Full name or company name', 'Vollständiger Name oder Firmenname'), f('r_cargo', 'Cargo o calidad', 'Position or capacity', 'Funktion oder Eigenschaft', OPT)] };
  const recipient = { title: b('Destinatario', 'Recipient', 'Empfänger'), fields: [f('d_nombre', 'Nombre completo o razón social', 'Full name or company name', 'Vollständiger Name oder Firmenname'), f('d_domicilio', 'Dirección', 'Address', 'Adresse')] };
  return {
    id, category, title: b(...title), summary: b(...summary), nameField: o.open ? 'r_nombre' : 'd_nombre',
    sections: [sender, ...(o.open ? [] : [recipient]), { title: b('Detalles', 'Details', 'Angaben'), fields: [...withCurrency(fields), ...place] }],
    signatures: [['r_nombre', o.role || 'REMITENTE']],
    body: `{{ciudad}}, República Dominicana
{{fecha}}

${o.open ? 'A QUIEN PUEDA INTERESAR' : 'Señor(es)\n{{d_nombre|upper}}\n{{d_domicilio}}'}

Asunto: ${o.subject || title[0]}

${text.trim()}

Atentamente,{{#if r_cargo}}

{{r_cargo}}{{/if}}`,
  };
}

// Free-form document (policies, website texts, proposals, invoices).
function doc(id, category, title, summary, fields, body, o = {}) {
  return {
    id, category, title: b(...title), summary: b(...summary), nameField: o.nameField || fields[0].name,
    sections: [{ title: b('Datos', 'Details', 'Angaben'), fields: withCurrency(fields) }],
    signatures: o.signatures || [],
    body: `# ${o.heading || title[0]}\n\n${body.trim()}`,
  };
}

// Clauses reused across agreements. [A] is the first party, [B] the second.
const C = {
  conf: ['Confidencialidad', 'Las partes mantendrán en reserva la información no pública que reciban con motivo de este contrato y no la usarán para fines distintos a su ejecución, aun después de terminado.'],
  indep: ['Independencia de las partes', '[B] actúa con plena autonomía, con sus propios medios y sin subordinación. Este contrato es de naturaleza civil o comercial y no crea relación laboral, sociedad ni representación entre las partes, ni entre [A] y el personal de [B].'],
  term: ['Terminación', 'Cualquiera de las partes podrá terminar este contrato mediante aviso escrito con treinta (30) días de anticipación. Las obligaciones de pago por lo ya ejecutado y las de confidencialidad subsistirán a la terminación.'],
  breach: ['Incumplimiento', 'El incumplimiento de cualquiera de las obligaciones aquí pactadas, que no sea subsanado dentro de los diez (10) días siguientes al requerimiento escrito de la otra parte, dará derecho a esta a terminar el contrato y reclamar los daños y perjuicios correspondientes.'],
  assign: ['Cesión', 'Ninguna de las partes podrá ceder este contrato ni los derechos que de él se derivan sin el consentimiento previo y por escrito de la otra.'],
  whole: ['Acuerdo completo', 'Este documento contiene el acuerdo completo entre las partes sobre su objeto y solo podrá ser modificado por escrito firmado por ambas.'],
  tax: ['Impuestos', 'Cada parte es responsable de los impuestos que la ley pone a su cargo. Los precios no incluyen el ITBIS, salvo que se indique lo contrario.'],
  data: ['Datos personales', 'Las partes tratarán los datos personales a que tengan acceso conforme a la Ley núm. 172-13 sobre Protección de Datos de Carácter Personal, únicamente para ejecutar este contrato.'],
};

module.exports = { b, f, party, currency, place, OPT, T, TA, M, N, D, S, contract, single, letter, doc, C, LAW, CLOSE, ident };
