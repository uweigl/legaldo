// Writes docs/fee-schedule.md: every service with the fee it publishes, for the lawyer to review.
// Run: node scripts/fee-schedule.js
const fs = require('fs');
const path = require('path');
const s = require('../config/services');

const n = (v) => v.toLocaleString('en-US');
const fee = (x) => (x.pct
  ? `${x.pct.n}% ${x.pct.of.es}`
  : x.price ? `RD$${n(x.price.dop)} · US$${n(x.price.usd)}${x.per ? ' ' + x.per.es : ''}` : 'SIN HONORARIOS');

let out = '# Fee schedule (proposed)\n\n'
  + 'Every service publishes a fixed fee or a percentage. Fees come from `config/services.js` when a service sets its own, '
  + 'and otherwise from the tiers in `config/fees.js`. All figures are proposals for the lawyer to confirm.\n';
for (const a of s.areas) {
  const rows = s.list.filter((x) => x.area === a.id);
  out += `\n## ${a.name.es} (${rows.length})\n\n| Servicio | Id | Honorarios |\n|---|---|---|\n`;
  for (const x of rows) out += `| ${x.name.es} | ${x.id} | ${fee(x)} |\n`;
}
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'fee-schedule.md'), out);
console.log(`${s.list.length - 1} services written`);
