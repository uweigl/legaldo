// Shared helpers for writing templates, and the library's categories.
//
// A template:
//   id, category, title {es,en}, summary {es,en}
//   notary: true when signatures normally need to be legalized by a notary
//   nameField: field whose value is added to the saved document's title
//   sections: [{ title {es,en}, fields: [...] }]   -> the form
//   signatures: [[fieldName, 'ROLE'], ...]          -> signature block
//   body: the document text in Spanish. {{campo}} inserts a field,
//         {{campo|upper}} in capitals, {{#if campo}}...{{/if}} keeps a passage
//         only when the field was filled in. "# " title, "## " clause heading.
const b = (es, en) => ({ es, en });

const f = (name, es, en, opts = {}) => ({ name, label: b(es, en), type: 'text', required: true, ...opts });

// Name, ID and address of a person or company.
const party = (prefix, es, en) => ({
  title: b(es, en),
  fields: [
    f(`${prefix}_nombre`, 'Nombre completo o razón social', 'Full name or company name'),
    f(`${prefix}_doc`, 'Cédula, pasaporte o RNC', 'ID, passport or tax ID (RNC) number'),
    f(`${prefix}_domicilio`, 'Domicilio', 'Address'),
  ],
});

const currency = f('moneda', 'Moneda', 'Currency', {
  type: 'select',
  options: [
    { value: 'DOP', label: b('Pesos dominicanos (RD$)', 'Dominican pesos (RD$)'), text: 'pesos dominicanos' },
    { value: 'USD', label: b('Dólares (US$)', 'US dollars (US$)'), text: 'dólares estadounidenses' },
  ],
});

const place = [f('ciudad', 'Ciudad donde se firma', 'City where it is signed'), f('fecha', 'Fecha', 'Date', { type: 'date' })];

const categories = [
  { id: 'negocios', name: b('Negocios y contratos', 'Business & contracts') },
  { id: 'laboral', name: b('Empleo', 'Employment') },
  { id: 'inmobiliario', name: b('Alquileres y propiedades', 'Leases & property') },
  { id: 'ventas', name: b('Ventas, préstamos y cobros', 'Sales, loans & collections') },
  { id: 'servicios', name: b('Contratos de servicios', 'Service contracts') },
  { id: 'pi', name: b('Propiedad intelectual y medios', 'Intellectual property & media') },
  { id: 'web', name: b('Sitio web y tecnología', 'Website & technology') },
  { id: 'propuestas', name: b('Propuestas, cotizaciones y facturas', 'Proposals, quotes & invoices') },
  { id: 'personal', name: b('Personal', 'Personal') },
];

module.exports = { b, f, party, currency, place, categories };
