// Shared helpers for writing templates, and the library's categories.
//
// A template:
//   id, category, title {es,en,de}, summary {es,en,de}  (a missing de shows the English)
//   notary: true when signatures normally need to be legalized by a notary
//   nameField: field whose value is added to the saved document's title
//   sections: [{ title {es,en,de}, fields: [...] }] -> the form
//   signatures: [[fieldName, 'ROLE'], ...]          -> signature block
//   body: the document text in Spanish. {{campo}} inserts a field,
//         {{campo|upper}} in capitals, {{#if campo}}...{{/if}} keeps a passage
//         only when the field was filled in. "# " title, "## " clause heading.
// Visitor-facing text. German is optional: without it the page shows the English.
const b = (es, en, de) => (de === undefined ? { es, en } : { es, en, de });

// Form field: f(name, es, en, opts) or f(name, es, en, de, opts).
const f = (name, es, en, de, opts) => {
  if (de !== undefined && typeof de !== 'string') [de, opts] = [undefined, de];
  return { name, label: b(es, en, de), type: 'text', required: true, ...opts };
};

// Name, ID and address of a person or company.
const party = (prefix, es, en, de) => ({
  title: b(es, en, de),
  fields: [
    f(`${prefix}_nombre`, 'Nombre completo o razón social', 'Full name or company name', 'Vollständiger Name oder Firmenname'),
    f(`${prefix}_doc`, 'Cédula, pasaporte o RNC', 'ID, passport or tax ID (RNC) number', 'Ausweis-, Reisepass- oder Steuernummer (RNC)'),
    f(`${prefix}_domicilio`, 'Domicilio', 'Address', 'Adresse'),
  ],
});

const currency = f('moneda', 'Moneda', 'Currency', 'Währung', {
  type: 'select',
  options: [
    { value: 'DOP', label: b('Pesos dominicanos (RD$)', 'Dominican pesos (RD$)', 'Dominikanische Pesos (RD$)'), text: 'pesos dominicanos' },
    { value: 'USD', label: b('Dólares (US$)', 'US dollars (US$)', 'US-Dollar (US$)'), text: 'dólares estadounidenses' },
  ],
});

const place = [f('ciudad', 'Ciudad donde se firma', 'City where it is signed', 'Ort der Unterzeichnung'), f('fecha', 'Fecha', 'Date', 'Datum', { type: 'date' })];

const categories = [
  { id: 'negocios', name: b('Negocios y contratos', 'Business & contracts', 'Geschäft & Verträge') },
  { id: 'laboral', name: b('Empleo', 'Employment', 'Arbeit') },
  { id: 'inmobiliario', name: b('Alquileres y propiedades', 'Leases & property', 'Miete & Immobilien') },
  { id: 'ventas', name: b('Ventas, préstamos y cobros', 'Sales, loans & collections', 'Kauf, Darlehen & Inkasso') },
  { id: 'servicios', name: b('Contratos de servicios', 'Service contracts', 'Dienstleistungsverträge') },
  { id: 'pi', name: b('Propiedad intelectual y medios', 'Intellectual property & media', 'Geistiges Eigentum & Medien') },
  { id: 'web', name: b('Sitio web y tecnología', 'Website & technology', 'Website & Technologie') },
  { id: 'propuestas', name: b('Propuestas, cotizaciones y facturas', 'Proposals, quotes & invoices', 'Angebote, Kostenvoranschläge & Rechnungen') },
  { id: 'personal', name: b('Personal', 'Personal', 'Persönliches') },
];

module.exports = { b, f, party, currency, place, categories };
