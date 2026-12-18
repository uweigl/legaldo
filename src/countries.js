// Countries for "País donde vive": the five places where most Dominicans live first, then every other country A–Z,
// each with its flag. Names come from the platform's own country names (Intl.DisplayNames) in Spanish, English and
// German; flags are the standard flag emoji. What is stored is the Spanish name, so the Despacho reads it as before
// and older free-text answers keep working.
//
// The first five: the Dominican Republic, then the main destinations of Dominican emigrants. The UN DESA migration
// profile of the Dominican Republic lists the United States, Puerto Rico, Italy, Spain and Venezuela as the top
// destinations (esa.un.org/MigGMGProfiles/indicators/files/DominicanRepublic.pdf); later UN figures summarised by
// KNOMAD put Spain second and Italy third (knomad.org); IOM: "the vast majority in the United States, Spain and
// Italy" (iom.int/countries/dominican-republic). Puerto Rico is a US territory but has its own ISO code and is where
// many Dominicans say they live, so it is listed on its own.
const TOP = ['DO', 'US', 'ES', 'PR', 'IT'];

// ISO 3166-1 alpha-2, without the uninhabited ones (Antarctica, Bouvet, Heard and McDonald, US Minor Outlying
// Islands, South Georgia), plus Kosovo (XK), which is widely used though not yet in the standard.
const CODES = ('AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ ' +
  'CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR ' +
  'GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP ' +
  'KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS ' +
  'MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS ' +
  'RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW ' +
  'TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW').split(' ');

const flag = (code) => String.fromCodePoint(...[...code].map((ch) => 0x1f1e6 + ch.charCodeAt(0) - 65));
const names = {};
const nameIn = (code, lang) => {
  const l = ['es', 'en', 'de'].includes(lang) ? lang : 'es';
  if (!names[l]) names[l] = new Intl.DisplayNames([l], { type: 'region' });
  return names[l].of(code);
};
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, ' ').trim();

// any name of a country, in any of the three languages (or its code) → its code
const byName = new Map();
for (const c of CODES) for (const l of ['es', 'en', 'de']) byName.set(norm(nameIn(c, l)), c);
for (const [alias, c] of [['usa', 'US'], ['eeuu', 'US'], ['ee uu', 'US'], ['estados unidos de america', 'US'], ['rd', 'DO'], ['republica dominicana', 'DO'], ['dominicana', 'DO'], ['uk', 'GB'], ['reino unido', 'GB'], ['holanda', 'NL']]) byName.set(alias, c);
function codeOf(text) {
  const t = String(text || '').trim();
  if (/^[A-Z]{2}$/.test(t) && CODES.includes(t)) return t;
  return byName.get(norm(t)) || null;
}

// What the form shows, in the page's language: the top five, then the rest A–Z. value is the stored Spanish name.
const lists = {};
function list(lang) {
  const l = ['es', 'en', 'de'].includes(lang) ? lang : 'es';
  if (lists[l]) return lists[l];
  const item = (c) => ({ code: c, flag: flag(c), name: nameIn(c, l), value: nameIn(c, 'es') });
  const coll = new Intl.Collator(l);
  lists[l] = { top: TOP.map(item), rest: CODES.filter((c) => !TOP.includes(c)).map(item).sort((a, b) => coll.compare(a.name, b.name)) };
  return lists[l];
}

// The stored text as the form's value: a known country gives its Spanish name; anything else stays as written.
const valueOf = (text) => { const c = codeOf(text); return c ? nameIn(c, 'es') : String(text || '').trim(); };
// For the Despacho: the flag of a stored country, or a globe when it is not a known one.
const flagOf = (text) => { const c = codeOf(text); return c ? flag(c) : '🌎'; };

module.exports = { TOP, CODES, list, codeOf, valueOf, flagOf, flag };
