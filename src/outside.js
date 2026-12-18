// "En trámite": a case whose file sits with an outside office (DGII, Registro de Títulos, a court…). While it does,
// the case is not the lawyer's turn nor the client's: the Despacho shows it apart, the client sees where the file
// is and since when, and Leo puts a follow-up in the lawyer's plan after FOLLOW_DAYS (src/workday.js).
// Names are Dominican institutions and keep their Spanish names in every language.
const { get, run, now } = require('./db');

const OFFICES = {
  dgii: { es: 'DGII (Impuestos Internos)', en: 'DGII (tax office)', de: 'DGII (Steuerbehörde)' },
  titulos: { es: 'Registro de Títulos', en: 'Registro de Títulos (land registry)', de: 'Registro de Títulos (Grundbuchamt)' },
  mensuras: { es: 'Mensuras Catastrales', en: 'Mensuras Catastrales (cadastre)', de: 'Mensuras Catastrales (Katasteramt)' },
  mercantil: { es: 'Registro Mercantil (Cámara de Comercio)', en: 'Registro Mercantil (Chamber of Commerce)', de: 'Registro Mercantil (Handelskammer)' },
  onapi: { es: 'ONAPI', en: 'ONAPI (trademarks)', de: 'ONAPI (Marken)' },
  tribunal: { es: 'Tribunal', en: 'Court', de: 'Gericht' },
  jce: { es: 'Junta Central Electoral (JCE)', en: 'Junta Central Electoral (civil registry)', de: 'Junta Central Electoral (Personenstandsregister)' },
  migracion: { es: 'Dirección General de Migración', en: 'Dirección General de Migración (immigration)', de: 'Dirección General de Migración (Einwanderung)' },
  procuraduria: { es: 'Procuraduría General', en: 'Procuraduría General (Attorney General)', de: 'Procuraduría General (Generalstaatsanwaltschaft)' },
  trabajo: { es: 'Ministerio de Trabajo', en: 'Ministerio de Trabajo (labour ministry)', de: 'Ministerio de Trabajo (Arbeitsministerium)' },
  mirex: { es: 'Cancillería (MIREX)', en: 'MIREX (foreign ministry)', de: 'MIREX (Außenministerium)' },
  notaria: { es: 'Notaría', en: 'Notary', de: 'Notariat' },
  otra: { es: 'Otra oficina', en: 'Another office', de: 'Andere Stelle' },
};
const FOLLOW_DAYS = 14;

// The office's name as the client and the lawyer read it; "otra" uses the name the lawyer typed.
const nameOf = (c, L) => (c.outside_at === 'otra' && c.outside_name ? c.outside_name : L(OFFICES[c.outside_at] || OFFICES.otra));
const nameEs = (c) => (c.outside_at === 'otra' && c.outside_name ? c.outside_name : (OFFICES[c.outside_at] || OFFICES.otra).es);

function set(c, body, today) {
  const key = OFFICES[body.office] ? body.office : null;
  if (!key) return { error: 'office' };
  const name = String(body.name || '').replace(/\s+/g, ' ').trim().slice(0, 80) || null;
  if (key === 'otra' && !name) return { error: 'name' };
  const since = /^\d{4}-\d{2}-\d{2}$/.test(String(body.since || '')) && String(body.since) <= today ? String(body.since) : today;
  const ref = String(body.ref || '').replace(/\s+/g, ' ').trim().slice(0, 60) || null;
  run('UPDATE cases SET outside_at = ?, outside_name = ?, outside_since = ?, outside_ref = ?, updated_at = ? WHERE id = ?', key, key === 'otra' ? name : null, since, ref, now(), c.id);
  return { case: get('SELECT * FROM cases WHERE id = ?', c.id) };
}
const clear = (c) => run('UPDATE cases SET outside_at = NULL, outside_name = NULL, outside_since = NULL, outside_ref = NULL, outside_checked = NULL WHERE id = ?', c.id);
// The lawyer asked and it is still there: the next follow-up counts from today.
const checked = (c) => run('UPDATE cases SET outside_checked = ? WHERE id = ?', now(), c.id);

module.exports = { OFFICES, FOLLOW_DAYS, nameOf, nameEs, set, clear, checked };
