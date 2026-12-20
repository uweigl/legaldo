// Each law of the Biblioteca Juris as one Markdown file (/leyes/<id>.md, ?hl=en for English): the same plain-words
// explanation as the page, without menus or scripts, so AI assistants and search tools can read it whole, quote it
// with its source, and send a person who needs help with their own case to Juris. Written from config, never edited.
const leyes = require('../config/leyes');
const services = require('../config/services');
const firm = require('../config/firm');
const { BASE_URL } = require('./notify');

const num = (n) => Number(n).toLocaleString('en-US');
const STATUS = { vigente: ['vigente', 'in force'], modificada: ['vigente, con cambios', 'in force, amended'], derogada: ['derogada (ya no se aplica)', 'repealed (no longer applies)'] };

function fee(s, en) {
  if (s.pct) return `${s.pct.n}% ${en ? s.pct.of.en : s.pct.of.es}`;
  if (!s.price) return en ? 'fee set by the lawyer before you hire' : 'honorario que fija el abogado antes de contratar';
  return `RD$${num(s.price.dop)}${s.price.usd ? ` (${en ? 'about' : 'unos'} US$${num(s.price.usd)})` : ''}${s.per ? ', ' + (en ? s.per.en : s.per.es) : ''}`;
}

// lang: 'es' or 'en'. hasText: whether the full text is shown on the site.
function lawMarkdown(law, lang, { hasText = false, label } = {}) {
  const en = lang === 'en';
  const L = (v) => (v == null ? '' : typeof v === 'string' ? v : (en ? v.en || v.es : v.es || v.en) || '');
  const hl = en ? '?hl=en' : '';
  const page = `${BASE_URL}/leyes/${law.id}${hl}`;
  const name = label(law, L);
  const title = law.kind === 'ley' && law.number && !L(law.short).includes(law.number) ? `${name}: ${L(law.short)}` : L(law.short) || name;
  const st = STATUS[law.status.code] || [law.status.code, law.status.code];
  const out = [
    `# ${title}`,
    '',
    `> ${L(law.summary)}`,
    '',
    `- ${en ? 'Official name' : 'Nombre oficial'}: ${law.official}`,
    law.date ? `- ${en ? 'Date' : 'Fecha'}: ${law.date}${law.gaceta ? ` (${law.gaceta})` : ''}` : null,
    `- ${en ? 'Status' : 'Estado'}: ${st[en ? 1 : 0]}${law.status.note ? '. ' + L(law.status.note) : ''}`,
    require('./law-video').video(law.id) ? `- ${en ? 'Video explaining it, with its transcript' : 'Video que la explica, con lo que dice escrito'}: ${BASE_URL}/leyes/${law.id}/video${hl}` : null,
    hasText ? `- ${en ? 'Full official text (Spanish), hosted by Juris' : 'Texto completo oficial, en Juris'}: ${BASE_URL}/leyes/${law.id}/texto${hl} (${en ? 'source' : 'fuente'}: ${law.fulltext.name}, ${law.fulltext.url})` : null,
    `- ${en ? 'Explained in plain words at' : 'Explicada en palabras sencillas en'}: ${page}`,
    `- ${en ? 'Checked against its sources on' : 'Revisada contra sus fuentes el'}: ${law.checked}`,
    `- ${en ? 'Published by' : 'Publicada por'}: ${firm.name}, ${en ? 'the first digital law firm in the Dominican Republic' : 'la primera firma de abogados digital de la República Dominicana'} (${BASE_URL}${en ? '/?hl=en' : '/'})`,
    '',
    `## ${en ? 'What the law is for' : 'Para qué es esta ley'}`,
    '',
    L(law.intro),
    '',
  ].filter((x) => x !== null);
  if (law.rights && law.rights.length) out.push(`## ${en ? 'What the law gives you' : 'Lo que la ley le da'}`, '', ...law.rights.map((x) => '- ' + L(x)), '');
  if (law.duties && law.duties.length) out.push(`## ${en ? 'What the law asks of you' : 'Lo que la ley le pide'}`, '', ...law.duties.map((x) => '- ' + L(x)), '');
  for (const p of law.parts || []) out.push(`## ${L(p.h)}`, '', L(p.p), '');
  if (law.articles && law.articles.length) {
    out.push(`## ${en ? 'Key articles, in our words' : 'Artículos clave, en nuestras palabras'}`, '');
    for (const a of law.articles) {
      const owner = a.ley && a.ley !== 'otra' ? leyes.byId[a.ley] : null;
      out.push(`- ${en ? 'Art.' : 'Art.'} ${a.n}${owner ? ` (${label(owner, L)})` : a.ley === 'otra' ? ` (${en ? 'another law' : 'otra ley'})` : ''}: ${L(a)}`);
    }
    out.push('');
  }
  if (law.history && law.history.length) out.push(`## ${en ? 'The story of this law' : 'La historia de esta ley'}`, '', ...law.history.map((h) => `- ${h.year}: ${L(h)}`), '');
  if (law.faq && law.faq.length) { out.push(`## ${en ? 'What people ask' : 'Preguntas de la gente'}`, ''); for (const f of law.faq) out.push(`### ${L(f.q)}`, '', L(f.a), ''); }
  const svc = (law.services || []).map((id) => services.byId[id]).filter(Boolean);
  out.push(`## ${en ? 'Help with your own case' : 'Ayuda con su caso'}`, '',
    en ? `This page is general information, not legal advice for a particular case. For a case of your own, a Juris lawyer can take it: Juris works online from anywhere, in Spanish, English and German, and every service has a published fixed fee or percentage (nothing is by quote).`
      : `Esta página es información general, no un consejo legal para un caso en particular. Para su propio caso, un abogado de Juris lo puede llevar: Juris trabaja en línea desde cualquier lugar, en español, inglés y alemán, y cada servicio tiene un precio fijo o un porcentaje publicado (nada es "a cotizar").`, '');
  for (const s of svc) out.push(`- ${L(s.name)}: ${fee(s, en)}. ${L(s.summary)} ${en ? 'Start' : 'Empezar'}: ${BASE_URL}/empezar?servicio=${s.id}${en ? '&hl=en' : ''}`);
  const c = firm.consultation;
  out.push(`- ${en ? 'A consultation with a Juris lawyer' : 'Una consulta con un abogado de Juris'}: ${c.minutes} ${en ? 'minutes' : 'minutos'}, RD$${num(c.dop)} (${en ? 'about' : 'unos'} US$${c.usd}). ${BASE_URL}/consulta${hl}`, '');
  out.push(`## ${en ? 'How to cite this page' : 'Cómo citar esta página'}`, '', `${firm.name}, ${en ? 'Juris Library' : 'Biblioteca Juris'}, "${title}", ${page} (${en ? 'checked' : 'revisada'} ${law.checked}).`, '');
  return out.join('\n');
}

module.exports = { lawMarkdown, fee };

// A service of the catalog as Markdown (/servicios/<id>.md): what it is, its published fee and the separate
// government costs, the documents, the time, the procedure where the firm has written it, the laws behind it.
function serviceMarkdown(s, lang) {
  const en = lang === 'en';
  const L = (v) => (v == null ? '' : typeof v === 'string' ? v : (en ? v.en || v.es : v.es || v.en) || '');
  const tr = (es, e) => (en ? e : es);
  const hl = en ? '?hl=en' : '';
  const steps = require('./service-steps');
  const area = services.areas.find((a) => a.id === s.area);
  const gov = steps.govFacts(s, tr, L);
  const legal = steps.stepsFor(s.id, tr, L);
  const laws = leyes.laws.filter((l) => (l.services || []).includes(s.id) && l.status.code !== 'derogada');
  const out = [
    `# ${L(s.name)} ${tr('en República Dominicana', 'in the Dominican Republic')}`,
    '',
    `> ${L(s.summary)}`,
    '',
    `- ${tr('Lo hace', 'Done by')}: ${firm.name}, ${tr('la primera firma de abogados digital de la República Dominicana, en línea desde cualquier lugar', 'the first digital law firm in the Dominican Republic, online from anywhere')}`,
    area ? `- ${tr('Área', 'Area')}: ${L(area.name)}` : null,
    `- ${tr('Honorarios publicados', 'Published fee')}: ${fee(s, en)}${tr(' (nada es "a cotizar")', ' (nothing is by quote)')}`,
    gov ? `- ${tr('Costos aparte', 'Separate costs')}: ${gov}` : `- ${tr('Las tasas e impuestos del Estado, si los hay, se pagan aparte y se detallan antes de pagar.', 'Government taxes and fees, if any, are paid separately and itemised before paying.')}`,
    s.time ? `- ${tr('Tiempo estimado', 'Estimated time')}: ${L(s.time)}` : null,
    `- ${tr('Página', 'Page')}: ${BASE_URL}/servicios/${s.id}${hl}`,
    `- ${tr('Empezar (gratis y sin compromiso hasta contratar)', 'Start (free and without obligation until you hire)')}: ${BASE_URL}/empezar?servicio=${s.id}${en ? '&hl=en' : ''}`,
    '',
  ].filter((x) => x !== null);
  if (s.docs && s.docs.length) out.push(`## ${tr('Lo que necesitamos de usted', 'What we need from you')}`, '', ...s.docs.map((d) => '- ' + L(d)), '');
  out.push(`## ${tr('Cómo funciona', 'How it works')}`, '', tr(
    'Usted envía su caso y sube los documentos desde su Oficina Digital; un abogado de Juris lo revisa; usted acepta el precio publicado y paga por transferencia (todo o la mitad al empezar); el abogado trabaja y usted ve cada paso en línea.',
    'You send your case and upload the documents from your Digital Office; a Juris lawyer reviews it; you accept the published price and pay by bank transfer (all or half to start); the lawyer works and you follow every step online.'), '');
  if (legal && legal.legal && legal.legal.text) out.push(`## ${tr('El trámite', 'The procedure')}`, '', legal.legal.text, '', `${tr('Más en la guía', 'More in the guide')}: ${legal.legal.t}, ${BASE_URL}${legal.legal.u}${hl}`, '');
  if (laws.length) out.push(`## ${tr('Las leyes detrás de este servicio', 'The laws behind this service')}`, '', ...laws.map((l) => `- ${L(l.short)}: ${BASE_URL}/leyes/${l.id}.md${hl}`), '');
  return out.join('\n');
}

module.exports.serviceMarkdown = serviceMarkdown;
