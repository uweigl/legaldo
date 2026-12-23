// Self-serve document templates: definitions, validation and rendering.
//
// Template text lives in /templates/*.js. A template is only offered to the
// public after the lawyer publishes it in the admin panel, where the text can
// also be edited (stored as an override in the database).
const fs = require('node:fs');
const path = require('node:path');
const firm = require('../config/firm');
const { get, all, run, now } = require('./db');

const DIR = path.join(__dirname, '..', 'templates');
const { categories } = require(path.join(DIR, '_categories.js'));
const defs = fs
  .readdirSync(DIR)
  .filter((f) => f.endsWith('.js') && !f.startsWith('_'))
  .sort()
  .flatMap((f) => require(path.join(DIR, f)));
const byId = Object.assign(Object.create(null), Object.fromEntries(defs.map((d) => [d.id, d])));   // no prototype: ids come from the address

const fieldsOf = (def) => def.sections.flatMap((s) => s.fields);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// ---------- numbers and dates in Spanish ----------
const U = ['', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince',
  'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiún', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco',
  'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const T = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const H = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

function below1000(n) {
  if (n === 100) return 'cien';
  const parts = [];
  if (n >= 100) parts.push(H[Math.floor(n / 100)]);
  const r = n % 100;
  if (r > 0 && r < 30) parts.push(U[r]);
  else if (r >= 30) parts.push(T[Math.floor(r / 10)] + (r % 10 ? ' y ' + U[r % 10] : ''));
  return parts.join(' ');
}

// Whole numbers up to 999,999,999, in the form used before a noun ("veintiún mil pesos").
function numberToWords(n) {
  n = Math.floor(Math.abs(n));
  if (n === 0) return 'cero';
  const millions = Math.floor(n / 1e6);
  const thousands = Math.floor((n % 1e6) / 1000);
  const rest = n % 1000;
  const parts = [];
  if (millions) parts.push(millions === 1 ? 'un millón' : below1000(millions) + ' millones');
  if (thousands) parts.push(thousands === 1 ? 'mil' : below1000(thousands) + ' mil');
  if (rest) parts.push(below1000(rest));
  return parts.join(' ');
}

const CURRENCIES = {
  DOP: { symbol: 'RD$', words: 'pesos dominicanos' },
  USD: { symbol: 'US$', words: 'dólares estadounidenses' },
};

function moneyText(amount, currency) {
  const c = CURRENCIES[currency] || CURRENCIES.DOP;
  const whole = Math.floor(amount);
  const cents = Math.round((amount - whole) * 100);
  const figure = c.symbol + require('./i18n').numberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
  const de = whole >= 1e6 && whole % 1e6 === 0 ? ' de' : '';
  return `${figure} (${numberToWords(whole)}${de} ${c.words} con ${String(cents).padStart(2, '0')}/100)`;
}

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function dateText(ymd) {
  const [y, m, d] = ymd.split('-').map(Number);
  return `${d} de ${MONTHS[m - 1]} de ${y}`;
}

// ---------- validation ----------
const LIMITS = { text: 300, textarea: 3000 };

function validate(def, body) {
  const values = {};
  const errors = [];
  for (const f of fieldsOf(def)) {
    let v = String(body[f.name] ?? '').trim();
    const missing = () => errors.push({ es: `Complete: ${f.label.es}.`, en: `Fill in: ${f.label.en}.`, de: `Bitte ausfüllen: ${f.label.de || f.label.en}.` });
    const invalid = () => errors.push({ es: `Valor no válido: ${f.label.es}.`, en: `Invalid value: ${f.label.en}.`, de: `Ungültiger Wert: ${f.label.de || f.label.en}.` });
    if (!v) {
      if (f.required) missing();
      values[f.name] = '';
      continue;
    }
    if (f.type === 'date') {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v))) invalid();
    } else if (f.type === 'money') {
      const n = Number(v.replace(/[,\s]/g, ''));
      if (!Number.isFinite(n) || n <= 0 || n > 999999999) invalid();
      else v = String(Math.round(n * 100) / 100);
    } else if (f.type === 'number') {
      if (!/^\d{1,6}$/.test(v)) invalid();
    } else if (f.type === 'select') {
      if (!f.options.some((o) => o.value === v)) invalid();
    } else {
      v = v.slice(0, LIMITS[f.type] || LIMITS.text);
    }
    values[f.name] = v;
  }
  return { values, errors };
}

// ---------- rendering ----------
function printable(f, v, values) {
  if (!v) return '';
  if (f.type === 'date') return dateText(v);
  if (f.type === 'money') return moneyText(Number(v), values[f.currencyField || 'moneda']);
  if (f.type === 'number') return `${numberToWords(Number(v))} (${v})`;
  if (f.type === 'select') return (f.options.find((o) => o.value === v) || {}).text || v;
  return v;
}

function fill(text, def, values) {
  const fields = Object.fromEntries(fieldsOf(def).map((f) => [f.name, f]));
  return text
    .replace(/\{\{#if (\w+)\}\}([\s\S]*?)\{\{\/if\}\}/g, (m, k, inner) => (values[k] ? inner : ''))
    .replace(/\{\{(\w+)(\|upper)?\}\}/g, (m, k, upper) => {
      if (!fields[k]) return m;
      const out = printable(fields[k], values[k], values);
      return upper ? out.toUpperCase() : out;
    });
}

// Body syntax: blank line = new paragraph, "# " = document title, "## " = clause heading.
function renderHtml(def, values, body = def.body) {
  const blocks = fill(body, def, values)
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b) => {
      if (b.startsWith('## ')) return `<h2>${esc(b.slice(3))}</h2>`;
      if (b.startsWith('# ')) return `<h1>${esc(b.slice(2))}</h1>`;
      return `<p>${esc(b).replace(/\n/g, '<br>')}</p>`;
    });
  const sigs = (def.signatures || [])
    .map(([field, role]) => `<div class="sig"><div class="sig-line"></div><div>${esc(values[field] || '')}</div><div class="sig-role">${esc(role)}</div></div>`)
    .join('');
  return blocks.join('\n') + (sigs ? `\n<div class="sigs">${sigs}</div>` : '');
}

// Placeholder values so the lawyer can read a template before publishing it.
function sampleValues(def) {
  const v = {};
  for (const f of fieldsOf(def)) {
    if (f.type === 'date') v[f.name] = new Date().toISOString().slice(0, 10);
    else if (f.type === 'money') v[f.name] = '25000';
    else if (f.type === 'number') v[f.name] = '30';
    else if (f.type === 'select') v[f.name] = f.options[0].value;
    else v[f.name] = `[${f.label.es}]`;
  }
  return v;
}

// Placeholders in a body that do not match any field of the template.
function unknownPlaceholders(def, body) {
  const names = new Set(fieldsOf(def).map((f) => f.name));
  const found = [...body.matchAll(/\{\{(?:#if )?(\w+)(?:\|upper)?\}\}/g)].map((m) => m[1]);
  return [...new Set(found.filter((n) => !names.has(n)))];
}

// A standalone file Word opens directly.
function wordFile(title, html) {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(title)}</title><style>
body{font-family:'Times New Roman',serif;font-size:12pt;line-height:1.5;margin:2.5cm}
h1{font-size:14pt;text-align:center;text-transform:uppercase}h2{font-size:12pt;margin-top:14pt}p{text-align:justify}
.sigs{margin-top:48pt}.sig{display:inline-block;width:45%;margin:24pt 2% 0;text-align:center;vertical-align:top}
.sig-line{border-top:1px solid #000;margin-bottom:4pt}.sig-role{font-weight:bold}
</style></head><body>${html}</body></html>`;
}

// ---------- state (publication and text overrides) ----------
function state(id) {
  return get('SELECT * FROM template_state WHERE id = ?', id) || { id, published: 0, body: null };
}
function withState(def) {
  const s = state(def.id);
  return { ...def, published: Boolean(s.published), body: s.body || def.body, edited: Boolean(s.body), updated_at: s.updated_at };
}
const getTemplate = (id) => (byId[id] ? withState(byId[id]) : null);
const listTemplates = ({ publishedOnly }) => defs.map(withState).filter((t) => !publishedOnly || t.published);
const anyPublished = () => Boolean(get('SELECT 1 AS x FROM template_state WHERE published = 1 LIMIT 1'));

function saveState(id, { published, body }, userId) {
  run(
    `INSERT INTO template_state (id, published, body, updated_at, updated_by) VALUES (?,?,?,?,?)
     ON CONFLICT(id) DO UPDATE SET published = excluded.published, body = excluded.body, updated_at = excluded.updated_at, updated_by = excluded.updated_by`,
    id,
    published ? 1 : 0,
    body,
    now(),
    userId
  );
}

const docTitle = (def, values) => [def.title.es, def.nameField && values[def.nameField]].filter(Boolean).join(' · ').slice(0, 200);

module.exports = {
  categories,
  defs,
  fieldsOf,
  validate,
  renderHtml,
  sampleValues,
  unknownPlaceholders,
  wordFile,
  getTemplate,
  listTemplates,
  anyPublished,
  saveState,
  docTitle,
  numberToWords,
  moneyText,
  dateText,
  firm,
  all,
};
