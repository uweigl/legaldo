// For AI assistants and search engines: /llms.txt (a short guide to the firm and its site, https://llmstxt.org),
// /llms-full.txt (every service with its published fee) and the IndexNow key file (src/indexnow.js).
// Written from the same config as the pages, so prices and names never drift. Placeholder firm details are left out.
const express = require('express');
const services = require('../../config/services');
const guides = require('../../config/guides');
const firm = require('../../config/firm');
const T = require('../tools');
const { BASE_URL } = require('../notify');
const indexnow = require('../indexnow');

const r = express.Router();
const num = (n) => Number(n).toLocaleString('en-US');
const listed = () => services.list.filter((s) => s.area && s.id !== 'otro' && !require('./service-pages').DUPLICATE_OF[s.id]);

// The published fee in plain English: a fixed price (with the US$ figure) or a percentage, and what it is counted per.
function fee(s) {
  if (s.pct) return `${s.pct.n}% ${s.pct.of.en}`;
  if (!s.price) return 'fee set by the lawyer before you hire';
  const usd = s.price.usd ? ` (about US$${num(s.price.usd)})` : '';
  return `RD$${num(s.price.dop)}${usd}${s.per ? ', ' + s.per.en : ''}`;
}
const line = (s) => `- [${s.name.en}](${BASE_URL}/servicios/${s.id}?hl=en): ${fee(s)}. ${s.summary.en}`;

function about() {
  const has = require('../ready')();
  const c = firm.consultation;
  return [
    `# ${firm.name}`,
    '',
    `> ${firm.claim.en}. ${firm.lawyer.trust.en} Every service has a published fixed fee or percentage, shown before you write; nothing is "by quote". Government fees and taxes are listed separately on each service page.`,
    '',
    'Key facts:',
    `- What it is: a law firm in the Dominican Republic that works online. Clients send their case, upload documents, pay and follow every step in their Digital Office at ${BASE_URL}/portal, from anywhere in the world.`,
    '- Who it serves: people living in the Dominican Republic, Dominicans living abroad (United States, Spain, elsewhere), foreigners and investors, and businesses.',
    `- Languages: Spanish (${BASE_URL}/), English (${BASE_URL}/?hl=en) and German (${BASE_URL}/?hl=de).`,
    `- Office: ${firm.address}.${has.phone ? ` WhatsApp/phone: ${firm.phoneDisplay}.` : ''}${has.email ? ` Email: ${firm.email}.` : ''}`,
    `- Consultation: ${c.minutes} minutes by video call, WhatsApp or phone, RD$${num(c.dop)} (about US$${c.usd}); it is credited toward a case hired within ${c.creditDays} days. Book at ${BASE_URL}/consulta?hl=en.`,
    `- Start a case: ${BASE_URL}/empezar?hl=en (sending a case and uploading documents is free and without obligation).`,
    `- Number of services with published prices: ${listed().length}.`,
    '',
  ];
}

r.get('/llms.txt', (req, res) => {
  // The three services people need most in each area (config/services.js → MOST_NEEDED).
  const top = Object.values(services.MOST_NEEDED || {}).flatMap((ids) => ids.slice(0, 3)).map((id) => services.byId[id]).filter((s) => s && s.area);
  const out = [
    ...about(),
    '## Service areas',
    ...services.areas.map((a) => `- [${a.name.en}](${BASE_URL}/areas/${a.id}?hl=en): ${a.blurb.en}`),
    '',
    '## Most requested services and their fees',
    ...(top.length ? top : listed().slice(0, 30)).map(line),
    `- Every service with its fee: ${BASE_URL}/llms-full.txt and ${BASE_URL}/servicios?hl=en`,
    '',
    '## Guides',
    ...guides.map((g) => `- [${g.title.en}](${BASE_URL}/guias/${g.id}?hl=en): ${g.summary.en}`),
    '',
    '## Juris Library: Dominican laws explained in plain words',
    ...require('../../config/leyes').laws.map((l) => `- [${require('./laws').label(l, (v) => v.en)}: ${l.short.en}](${BASE_URL}/leyes/${l.id}?hl=en): ${l.summary.en}`),
    '',
    '## Free tools',
    ...T.catalog.filter((t) => t.id !== 'revisar-documento').map((t) => `- [${t.name.en}](${BASE_URL}/herramientas/${t.id}?hl=en)`),
    '',
    '## More',
    `- [Frequently asked questions](${BASE_URL}/preguntas?hl=en)`,
    `- [Legal glossary](${BASE_URL}/glosario?hl=en)`,
    `- [About the firm](${BASE_URL}/nosotros?hl=en)`,
    `- [How client information is protected](${BASE_URL}/seguridad?hl=en)`,
    `- [Privacy policy](${BASE_URL}/privacidad?hl=en)`,
    '',
    'The guides, law explanations and tools give general information, not legal advice for a particular case.',
    '',
  ];
  res.type('text/plain; charset=utf-8').set('Cache-Control', 'public, max-age=3600').send(out.join('\n'));
});

r.get('/llms-full.txt', (req, res) => {
  const out = [...about(), '## Every service, by area, with its published fee', ''];
  for (const a of services.areas) {
    const list = listed().filter((s) => s.area === a.id);
    if (!list.length) continue;
    out.push(`### ${a.name.en} (${a.name.es})`, '', a.blurb.en, '');
    for (const s of list) {
      out.push(line(s) + (s.name.es !== s.name.en ? ` Spanish name: ${s.name.es}.` : '') + (s.time ? ` Estimated time: ${s.time.en}.` : ''));
    }
    out.push('');
  }
  out.push('Fees are the firm’s own; government fees and taxes are separate and listed on each service page. Times are estimates: public offices and courts set their own pace.', '');
  res.type('text/plain; charset=utf-8').set('Cache-Control', 'public, max-age=3600').send(out.join('\n'));
});

// IndexNow: the key file must sit at the site's root, named after the key, holding the key.
r.get(/^\/([a-f0-9]{32})\.txt$/, (req, res, next) => {
  if (req.params[0] !== indexnow.key()) return next();
  res.type('text/plain').send(indexnow.key());
});

module.exports = r;
