// What the State and third parties charge on top of the firm's fee, per service (see README.md here).
const fs = require('node:fs');
const path = require('node:path');

const all = { __proto__: null };   // asked with a case's stored service, whatever it is
for (const f of fs.readdirSync(__dirname).filter((f) => /^[a-z-]+\.js$/.test(f) && f !== 'index.js').sort()) {
  const part = require(path.join(__dirname, f));
  for (const [id, e] of Object.entries(part)) {
    if (all[id]) throw new Error(`gov-fees: ${id} is in two files`);
    all[id] = Object.assign({ file: f }, e);
  }
}

// A tax the law has already ended carries its last day (`until`), so its row goes away by itself the day after.
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Santo_Domingo' });
const live = (it, day = today()) => !it.until || day <= it.until;

const n = (x) => Number(x).toLocaleString('en-US');
const rd = (x) => 'RD$' + n(x);

// One line per cost, in the reader's language: "Tasa de registro (ONAPI): RD$5,000 por clase"
function lines(entry, L, day = today()) {
  if (!entry || entry.none) return [];
  return entry.items.filter((it) => live(it, day)).map((it) => {
    let amount;
    if (it.pct != null) {
      // German `of` texts are written in the genitive ("27% des Werts der Schenkung"), so German needs no connecting word
      const of = L({ es: 'de', en: 'of', de: '-' });
      amount = `${n(it.pct)}%${of === '-' ? '' : ' ' + of} ${L(it.of)}`.replace(/\bde el\b/g, 'del');
      if (it.min) amount += ` (${L({ es: 'mínimo', en: 'minimum', de: 'mindestens' })} ${rd(it.min)})`;
      if (it.max) amount += ` (${L({ es: 'máximo', en: 'maximum', de: 'höchstens' })} ${rd(it.max)})`;
    } else if (Array.isArray(it.dop)) amount = `${rd(it.dop[0])} – ${rd(it.dop[1])}`;
    else amount = it.dop === 0 ? L({ es: 'gratis', en: 'free', de: 'kostenlos' }) : rd(it.dop);
    if (it.per) amount += ' ' + L(it.per);
    return { what: L(it.what), by: it.by, kind: it.kind, amount, when: it.when ? L(it.when) : '', src: it.src, fixed: it.pct == null && !Array.isArray(it.dop) && !it.when };
  });
}

// The sum of the fixed amounts that always apply, when every cost is fixed (else null: it depends on the case)
function fixedTotal(entry, day = today()) {
  if (!entry || entry.none) return 0;
  const items = entry.items.filter((it) => live(it, day));
  if (!items.length || items.some((it) => it.pct != null || Array.isArray(it.dop) || it.when || it.per)) return null;
  return items.reduce((s, it) => s + it.dop, 0);
}

module.exports = { all, get: (id) => all[id] || null, lines, fixedTotal, live };
