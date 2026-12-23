// Biblioteca Juris (/leyes): Dominican laws explained so that ordinary Dominicans (a farmer in the conuco, a home
// cleaner, anyone with primary school) learn what the law gives them and what it asks of them, and enjoy reading it.
// The same text will feed short animated videos for social media. Readability: node scripts/law-readability.js.
// One file per law in this folder (`<id>.js`); this file loads them all.
// `node scripts/check-laws.js` checks every file; a test runs it too.
//
// The shape of one law (Spanish is the source; English beside it; German comes from
// config/leyes/de/<id>.json, made by scripts/law-german.js, or from a `de` written beside them; without it the English shows):
//   id        URL slug, `ley-16-92-codigo-de-trabajo` (/leyes/<id>): "ley-<number>-<everyday name>", or the code's name
//   number    '16-92' as published, or null (codes without a number, the Constitution)
//   kind      'ley' | 'codigo' | 'constitucion'
//   short     { es, en, de } the everyday name (de: optional, shown on German pages) ("Código de Trabajo")
//   official  the full Spanish title as published
//   date      promulgation date 'YYYY-MM-DD', only when a source gives it; else null
//   gaceta    Gaceta Oficial number as published ('G. O. núm. 10875'), only when a source gives it; else null
//   status    { code: 'vigente' | 'modificada' | 'derogada', note: { es, en } | null } — the note names the laws
//             that changed or replaced it, from a source
//   topic     one of TOPICS below
//   summary   { es, en, de } one sentence, at most 160 characters: the page's description in search results
//   intro     { es, en } two or three sentences: what the law is for
//   parts     [{ h: { es, en }, p: { es, en } }] 4–10 short sections, in plain words. A blank line
//             in p starts a new paragraph.
//   rights    [{ es, en }] 2–6 lines: what the law gives a person (a right, a benefit, a protection), each one line
//             a farmer or a home cleaner understands at once, starting with what they get ("Le toca…", "Puede…")
//   duties    [{ es, en }] 0–6 lines: what the law asks of a person ("Usted debe…"), with the cost of skipping it when
//             the file says it; [] when the law asks nothing of an ordinary person
//   story     { es, en } a short everyday example: how the law shows up in someone's life
//   history   [{ year: '1992', es, en }] 1–6 lines, oldest first: why the law was made, what came before it, what
//             changed or replaced it; each line from a source the file names (shown on the page and on /leyes/historia)
//   quiz      [{ q: { es, en }, true: true|false, a: { es, en } }] exactly 3 true-or-false questions, mixed answers,
//             from the file's own facts; the answer says why in a line. Fun, never a trick on a technicality
//   joke      { es, en } | null a light Dominican joke or saying, kind to everyone; null on laws about violence,
//             abuse, children at risk, crimes or grief
//   articles  [{ n: '177', es, en }] optional: key articles, each one read in a source
//             an article of another law explained here carries ley: '<that law's id>' (or 'otra' when it is not in the library),
//             so its link goes to that law's text
//   faq       [{ q: { es, en }, a: { es, en } }] 3–8 questions people really ask
//   services  ids from config/services.js the firm offers for it (the page ends on them)
//   related   other law ids in this folder
//   sources   [{ name, url }] where every fact on the page comes from (https), at least one
//   checked   'YYYY-MM-DD' the day the sources were read
//   fulltext  { name, url, fetched: 'YYYY-MM-DD', edition?: { es, en }, ocr: bool, checkedBy?: 'name' } the full
//             official text, copied word for word into config/leyes/texto/<id>.txt (paragraphs split by a blank line,
//             one article per paragraph) and shown at /leyes/<id>/texto. Ley 65-00 art. 41 allows reproducing laws when
//             the source is named and the text matches the official edition: a text read by OCR from a scan (ocr: true)
//             is shown only once it was compared with the official copy (checkedBy names who: a person, or, by the
//             owner's choice, Claude's check: a second OCR reading, every disagreement, number and unknown word looked up
//             on the scan; or a lawyer's check in the Despacho → Textos de leyes, /admin/textos); page: the PDF page where the law starts, so the Despacho opens
//             the source there
// Rules: facts only from the sources; no times or outcomes promised; before hiring it is "un abogado de Juris"
// ("él o ella"), never "su abogado"; usted in Spanish; no HTML in the text.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const TOPICS = {
  base: { es: 'La Constitución y los códigos', en: 'The Constitution and the codes', de: 'Die Verfassung und die Gesetzbücher' },
  campo: { es: 'Campo, tierra y agua', en: 'Farming, land and water', de: 'Landwirtschaft, Boden und Wasser' },
  trabajo: { es: 'Trabajo y seguridad social', en: 'Work and social security', de: 'Arbeit und soziale Sicherheit' },
  familia: { es: 'Familia, niñez y estado civil', en: 'Family, children and civil status', de: 'Familie, Kinder und Personenstand' },
  casa: { es: 'Casa, alquiler y propiedad', en: 'Home, renting and property', de: 'Wohnen, Miete und Eigentum' },
  negocios: { es: 'Negocios y empresas', en: 'Business and companies', de: 'Geschäfte und Unternehmen' },
  dinero: { es: 'Impuestos, bancos y dinero', en: 'Taxes, banks and money', de: 'Steuern, Banken und Geld' },
  transito: { es: 'Tránsito y vehículos', en: 'Traffic and vehicles', de: 'Verkehr und Fahrzeuge' },
  derechos: { es: 'Derechos frente al Estado', en: 'Rights before the State', de: 'Rechte gegenüber dem Staat' },
  justicia: { es: 'Delitos y tribunales', en: 'Crimes and courts', de: 'Straftaten und Gerichte' },
  salud: { es: 'Salud, educación y protección', en: 'Health, education and protection', de: 'Gesundheit, Bildung und Schutz' },
  migracion: { es: 'Migración y nacionalidad', en: 'Migration and nationality', de: 'Migration und Staatsangehörigkeit' },
  ambiente: { es: 'Medio ambiente y energía', en: 'Environment and energy', de: 'Umwelt und Energie' },
};
// Each law's picture is its own: public/img/leyes/<id>.webp, rendered by scripts/law-art3d/foto.py (one scene per id, never shared)
const img = (id) => '/img/leyes/' + id + '.webp';

const dir = __dirname;
const laws = fs.readdirSync(dir)
  .filter((f) => /^[a-z0-9-]+\.js$/.test(f) && f !== 'index.js')
  .map((f) => require(path.join(dir, f)))
  .filter((l) => l && l.id);
// The German of each text (config/leyes/de/<id>.json), found by a fingerprint of the Spanish and English it translates
const germanKey = (t) => crypto.createHash('sha256').update(t.es + '\u0000' + t.en).digest('base64url').slice(0, 12);
function eachText(o, fn, place = '') {
  if (!o || typeof o !== 'object') return;
  if (typeof o.es === 'string' && typeof o.en === 'string') fn(o, place);
  for (const [k, v] of Object.entries(o)) if (v && typeof v === 'object') eachText(v, fn, place ? place + '.' + k : k);
}
for (const law of laws) {
  const file = path.join(dir, 'de', law.id + '.json');
  if (!fs.existsSync(file)) continue;
  const de = JSON.parse(fs.readFileSync(file, 'utf8'));
  eachText(law, (t) => { if (!t.de) { const g = de[germanKey(t)]; if (g) t.de = g; } });
}
const GERMAN = new Set(laws.filter((law) => { let ok = true; eachText(law, (t) => { if (!t.de) ok = false; }); return ok; }).map((l) => l.id));
const hasGerman = (law) => GERMAN.has(law.id);   // the whole page reads in German

// The order on the index: the Constitution and codes first, then by number's year (newest first) within a topic.
const year = (l) => { const m = /-(\d{2,4})$/.exec(l.number || ''); if (!m) return 0; const y = Number(m[1]); return y < 100 ? (y > 30 ? 1900 + y : 2000 + y) : y; };
laws.sort((a, b) => (a.kind === 'constitucion' ? -1 : 0) - (b.kind === 'constitucion' ? -1 : 0) || (a.kind === 'codigo' ? -1 : 0) - (b.kind === 'codigo' ? -1 : 0) || year(b) - year(a) || a.id.localeCompare(b.id));
const byId = Object.assign(Object.create(null), Object.fromEntries(laws.map((l) => [l.id, l])));   // no prototype: ids come from the address

// The laws in force behind one catalog service, the closest first (service pages, a client's case page): the laws that
// name the service among their own first three (their main services) lead, the broader law first (the code that governs
// it before a special law that also touches it), then the laws where it comes later
const lawsFor = (serviceId, max = 4) => laws.filter((l) => (l.services || []).includes(serviceId) && l.status.code !== 'derogada')
  .map((l) => [l, l.services.indexOf(serviceId) < 3 ? 0 : 1])
  .sort((a, b) => (a[1] - b[1]) || (b[0].services.length - a[0].services.length) || (laws.indexOf(a[0]) - laws.indexOf(b[0])))
  .map(([l]) => l).slice(0, max);

module.exports = { laws, byId, TOPICS, img, year, lawsFor, hasGerman, germanKey, eachText };
