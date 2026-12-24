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
const avisos = require(path.join(DIR, '_avisos.js'));
for (const d of defs) if (avisos[d.id]) d.aviso = avisos[d.id];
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

// Before "cuotas" or "semanas": "una cuota", "veintiuna cuotas", "doscientas cuotas".
const feminine = (words) => words.replace(/ientos\b/g, 'ientas').replace(/quinientos\b/g, 'quinientas').replace(/veintiún$/, 'veintiuna').replace(/\bun$/, 'una');
// Standing alone, not before a noun: "el día uno", "el día veintiuno".
const alone = (words) => words.replace(/veintiún$/, 'veintiuno').replace(/\bun$/, 'uno');

// An amount as people type it: "25,000.00", "RD$25,000", "25000", and the European "25.000,00". NaN when it is not one.
// public/js/app.js (parseMoney) reads it the same way.
function parseMoney(s) {
  let v = String(s).replace(/^\s*(RD|US)?\$/i, '').replace(/\s/g, '');
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(v)) v = v.replace(/\./g, '').replace(',', '.');
  else if (/^\d+,\d{1,2}$/.test(v)) v = v.replace(',', '.');
  else v = v.replace(/,/g, '');
  return /^\d+(\.\d*)?$/.test(v) ? Number(v) : NaN;
}

function moneyText(amount, currency) {
  const c = CURRENCIES[currency] || CURRENCIES.DOP;
  amount = Math.round(amount * 100) / 100;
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
const NOT_ZERO = new Set(['dia_pago', 'meses', 'anos', 'cuotas', 'dias', 'validez', 'ejemplares']);
const LIMITS = { text: 300, textarea: 3000 };

function validate(def, body) {
  const values = {};
  const errors = [];
  for (const f of fieldsOf(def)) {
    let v = String(body[f.name] ?? '').replace(/\r\n?/g, '\n').trim();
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
      const n = parseMoney(v);
      if (!Number.isFinite(n) || n <= 0 || n > 999999999) invalid();
      else v = String(Math.round(n * 100) / 100);
    } else if (f.type === 'number') {
      // Nothing lasts "zero months", and no rent is due on the 45th
      if (!/^\d{1,6}$/.test(v) || (Number(v) < 1 && NOT_ZERO.has(f.name)) || (f.name === 'dia_pago' && Number(v) > 31)) invalid();
    } else if (f.type === 'select') {
      if (!f.options.some((o) => o.value === v)) invalid();
    } else {
      v = v.slice(0, LIMITS[f.type] || LIMITS.text);
    }
    values[f.name] = v;
  }
  return { values, errors };
}

// Answers that are fine one by one and cannot be true together. Each problem is shown at the second field.
const ORDER = [['inicio', 'fin'], ['desde', 'hasta'], ['inicio', 'entrega'], ['ingreso', 'salida'], ['fecha_contrato', 'vencimiento'], ['fecha_contrato', 'nueva'], ['primera', 'vencimiento']];
function crossCheck(def, values) {
  const by = Object.fromEntries(fieldsOf(def).map((f) => [f.name, f]));
  const errors = [];
  for (const [a, z] of ORDER) {
    if (!by[a] || !by[z] || by[a].type !== 'date' || by[z].type !== 'date' || !values[a] || !values[z] || values[z] >= values[a]) continue;
    errors.push({ field: z, es: `${by[z].label.es}: es anterior a «${by[a].label.es}».`, en: `${by[z].label.en}: it is earlier than “${by[a].label.en}”.`, de: `${by[z].label.de || by[z].label.en}: liegt vor „${by[a].label.de || by[a].label.en}“.` });
  }
  // Ley 85-25, artículo 13: the deposit on a home is at most two months' rent
  if (def.id === 'alquiler-vivienda' && Number(values.deposito) > Number(values.renta) * 2 + 0.001)
    errors.push({ field: 'deposito', es: 'Depósito: en una vivienda la ley permite como máximo dos meses de alquiler (Ley 85-25, artículo 13).', en: 'Deposit: for a home the law allows at most two months’ rent (Law 85-25, article 13).', de: 'Kaution: Bei einer Wohnung erlaubt das Gesetz höchstens zwei Monatsmieten (Gesetz 85-25, Artikel 13).' });
  return errors;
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

const ONE = { meses: 'mes', días: 'día', años: 'año', cuotas: 'cuota', semanas: 'semana', horas: 'hora', ejemplares: 'ejemplar', contados: 'contado', mensuales: 'mensual', laborables: 'laborable' };
const PLACE = /\{\{(\w+)(\|upper)?\}\}((?: (?:meses|días|años|cuotas|semanas|horas|ejemplares)(?: (?:contados|mensuales|laborables))?(?![\p{L}]))?)/gu;
// An abbreviation keeps its full stop before a comma: "Beta, S. R. L., con domicilio…"
const abbreviated = (v) => /(^|[\s.])\p{L}{1,3}\.$/u.test(v);

// The words around a blank and the words typed in it, made to read as one sentence: no "Santiago..", no
// "Apartamento 3-B El inmueble se destinará…", no "2 % %"; and typed text never turns into a clause heading.
function fit(f, out, before, after) {
  if (f.type !== 'text' && f.type !== 'textarea') return out;
  out = out.replace(/^#+[ \t]+/gm, '');
  if (/^\s?%/.test(after)) out = out.replace(/\s*%$/, '');
  if (/^\./.test(after)) return out.replace(/\s*\.$/, '');
  if (/^[,;:)»]/.test(after)) return abbreviated(out) ? out : out.replace(/\s*\.$/, '');
  if (f.type !== 'textarea') return out;
  const inline = /\S[ \t]*$/.test(before), ends = /[.!?:;…»)]$/.test(out);
  if (/^ \p{Lu}/u.test(after)) return out.includes('\n') ? out + '\n\n' : /[.!?…]$/.test(out) ? out : out + '.';
  if (inline && !ends && !out.includes('\n') && /^(\n|$)/.test(after)) return out + '.';
  return out;
}

// opts.mark(name, text): wraps each filled blank (the live sample on the form)
function fill(text, def, values, { mark = (k, t) => t } = {}) {
  const fields = Object.fromEntries(fieldsOf(def).map((f) => [f.name, f]));
  const kept = text.replace(/\{\{#if (\w+)\}\}([\s\S]*?)\{\{\/if\}\}/g, (m, k, inner) => (values[k] ? inner : ''));
  return kept.replace(PLACE, (m, k, upper, unit, at) => {
    const f = fields[k];
    if (!f) return m;
    const v = values[k];
    if (f.type === 'number' && /^\d+$/.test(v)) {
      const n = Number(v), w = numberToWords(n);
      const words = !unit ? alone(w) : /cuotas|semanas|horas/.test(unit) ? feminine(w) : w;
      return mark(k, `${words} (${n})`) + (n === 1 ? unit.replace(/\p{L}+/gu, (x) => ONE[x] || x) : unit);
    }
    const out = fit(f, printable(f, v, values), kept.slice(0, at), unit + kept.slice(at + m.length));
    return mark(k, upper ? out.toLocaleUpperCase('es') : out, upper) + unit;
  });
}

// Body syntax: blank line = new paragraph, "# " = document title, "## " = clause heading.
function renderHtml(def, values, body = def.body, opts) {
  const blocks = fill(body, def, values, opts)
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b) => {
      if (b.startsWith('## ')) return `<h2>${esc(b.slice(3))}</h2>`;
      if (b.startsWith('# ')) return `<h1>${esc(b.slice(2))}</h1>`;
      return `<p>${esc(b).replace(/\n/g, '<br>')}</p>`;
    });
  const mark = (opts && opts.mark) || ((k, t) => t);
  // Under each line: who signs, in what capacity and, when the form asked for it, the number of their document
  const idOf = (field) => { const k = field.replace(/_nombre$/, '_doc'); return k !== field && values[k] ? `<div class="sig-id">Documento núm. ${esc(mark(k, values[k]))}</div>` : ''; };
  const sigs = (def.signatures || [])
    .map(([field, role]) => `<div class="sig"><div class="sig-line"></div><div>${esc(mark(field, values[field] || ''))}</div><div class="sig-role">${esc(role)}</div>${idOf(field)}</div>`)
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

// Some templates are the same document under another name (81 proposals, 26 quotations): only the heading changes. In
// search they count as one page, the first of them: `firstOf` gives, for each published id, the id of that one. A body
// a lawyer edits stops being the same, and that page stands on its own again.
function firstOf(list = listTemplates({ publishedOnly: true })) {
  const seen = new Map(), out = {};
  for (const t of list) {
    const k = String(t.body || '').replace(/^\s*#[^\n]*\n/, '') + JSON.stringify([t.sections, t.signatures]);
    if (!seen.has(k)) seen.set(k, t.id);
    out[t.id] = seen.get(k);
  }
  return out;
}

module.exports = {
  categories,
  defs,
  fieldsOf,
  validate,
  renderHtml,
  sampleValues,
  unknownPlaceholders,
  crossCheck,
  parseMoney,
  getTemplate,
  listTemplates,
  firstOf,
  anyPublished,
  saveState,
  docTitle,
  numberToWords,
  moneyText,
  dateText,
  firm,
  all,
};
