// One indexable landing page per service: /servicios/:id. Everything is generated from the catalog
// (config/services.js) plus the guides and glossary entries that point at the service.
const govFees = require('../../config/gov-fees');
const express = require('express');
const services = require('../../config/services');
const guides = require('../../config/guides');
const glossary = require('../../config/glossary');
const T = require('../tools');

const pay = require('../pay');
const { stepsFor } = require('../service-steps');

const r = express.Router();

// The consultation is booked on the calendar (/consulta), not sent as a case
const BOOKING = 'consulta-inicial';
// A person looking for this service may be in danger now: the emergency lines come first. The words are the first
// line of what that law's page gives, with its sources.
const SAFETY = { __proto__: null, violencia: 'ley-24-97-violencia-intrafamiliar' };

// "What usually comes next" lives in src/personal.js; it is used only if that module exports it.
const NEXT = require('../personal').NEXT || {};

const RELATED_MAX = 6;

// A service offered twice under different ids, while both pages stay up: the second names the first as its
// canonical and is left out of the sitemap. Empty since the duplicates were merged in config/services.js (MERGED),
// whose old addresses redirect.
const DUPLICATE_OF = {};

// Other services worth showing: suggested next steps first, then neighbours from the same practice area
// (the ones listed right after this one in the catalog, wrapping around, so links spread evenly).
function related(s) {
  const out = [];
  const add = (x) => {
    if (x && x.id !== s.id && x.id !== 'otro' && x.area && !out.includes(x) && out.length < RELATED_MAX) out.push(x);
  };
  (NEXT[s.id] || []).forEach((id) => add(services.byId[id]));
  const same = services.list.filter((x) => x.area === s.area);
  const at = same.indexOf(s);
  for (let i = 1; i < same.length; i++) add(same[(at + i) % same.length]);
  return out;
}

// Meta description: the service summary plus a short true sentence about how the firm works, 120-160 characters.
function describe(s, lang) {
  const sum = (s.summary[lang] || s.summary.en).trim();
  const fee = lang === 'en'
    ? (s.price || s.pct ? 'Fee published up front.' : 'Fee quoted in writing before you hire.')
    : lang === 'de'
      ? (s.price || s.pct ? 'Honorar vorab veröffentlicht.' : 'Honorar schriftlich vor der Beauftragung.')
      : (s.price || s.pct ? 'Honorarios publicados de antemano.' : 'Honorarios por escrito antes de contratar.');
  // Longest first: the first one that fits is used.
  const tails = lang === 'de'
    ? [
        `${fee} Anwälte online in der Dominikanischen Republik, den Fortschritt verfolgen Sie in Ihrem Digitalen Büro.`,
        `${fee} Anwälte online in der Dominikanischen Republik.`,
        'Anwälte online in der Dominikanischen Republik, den Fortschritt verfolgen Sie in Ihrem Digitalen Büro.',
        'Anwälte online in der Dominikanischen Republik.',
        'Dominikanische Republik.',
      ]
    : lang === 'en'
    ? [
        `${fee} Online lawyers in the Dominican Republic, with progress you can follow in your Digital Office.`,
        `${fee} Online lawyers in the Dominican Republic.`,
        'Online lawyers in the Dominican Republic, with progress you can follow in your Digital Office.',
        'Online lawyers in the Dominican Republic.',
        'Dominican Republic.',
      ]
    : [
        `${fee} Abogados en línea en República Dominicana, con seguimiento desde su Oficina Digital.`,
        `${fee} Abogados en línea en República Dominicana.`,
        'Abogados en línea en República Dominicana, con seguimiento desde su Oficina Digital.',
        'Abogados en línea en República Dominicana.',
        'República Dominicana.',
      ];
  let out = sum;
  for (const t of tails) {
    if (`${sum} ${t}`.length <= 160) {
      out = `${sum} ${t}`;
      break;
    }
  }
  if (out.length > 160) out = out.slice(0, 160).replace(/\s+\S*$/, '').replace(/[,;:]$/, '') + '…';
  return out;
}

// Free tools whose "next step" is this service (src/tools.js RELATED), so the two link both ways.
function toolsFor(s) {
  return T.catalog.filter((t) => T.RELATED[t.id] && T.RELATED[t.id].service === s.id);
}

// The questions shown on the page, in the page's language. The same list is marked up as FAQPage (src/schema.js),
// so the markup never says more than the page.
function faqs(s, name, locals) {
  const { tr, L, price } = locals;
  // What is paid on top, from config/gov-fees when the service has been researched
  const gov = govFees.get(s.id), rows = govFees.lines(gov, L);
  const third = gov && gov.none
    ? tr('No hay tasas del Estado ni gastos de terceros: es todo lo que paga.', 'There are no government or third-party costs: that is all you pay.', 'Es fallen keine staatlichen Gebühren und keine Kosten Dritter an: Das ist alles, was Sie zahlen.')
    : rows.length
      ? tr('Aparte se paga, al Estado y a terceros: ', 'Paid separately, to the State and third parties: ', 'Gesondert an den Staat und an Dritte zu zahlen: ') + rows.map((r) => r.what + ' (' + r.by + '): ' + r.amount + (r.when ? ', ' + r.when : '')).join('; ') + tr('. El detalle y sus fuentes están en esta página.', '. The details and their sources are on this page.', '. Einzelheiten und Quellen stehen auf dieser Seite.')
      : tr('Los impuestos y tasas del Estado y los gastos de terceros (notario, alguacil, publicaciones) se pagan aparte.', 'Government taxes and fees and third-party costs (notary, process server, publications) are paid separately.', 'Steuern und Gebühren des Staates sowie Kosten Dritter (Notar, Gerichtsvollzieher, Veröffentlichungen) werden gesondert gezahlt.');
  const out = [], steps = stepsFor(s.id, tr, L);
  // "el servicio de constitución de SRL": lower case only when the name does not start with an acronym.
  const inSentence = /^\p{Lu}\p{Ll}/u.test(name) ? name.charAt(0).toLowerCase() + name.slice(1) : name;
  out.push({
    q: tr('¿Cuánto cuesta el servicio de ' + inSentence + '?', 'How much does the service “' + name + '” cost?', 'Was kostet die Leistung „' + name + '“?'),
    a: s.price
      ? tr('Los honorarios de la firma son ' + price(s.price) + (s.per ? ' ' + L(s.per) : '') + '. ', 'The firm’s fee is ' + price(s.price) + (s.per ? ' ' + L(s.per) : '') + '. ', 'Das Honorar der Kanzlei beträgt ' + price(s.price) + (s.per ? ' ' + L(s.per) : '') + '. ') + third + tr(' Usted ve el precio por escrito antes de contratar.', ' You see the price in writing before you hire.', ' Sie sehen den Preis schriftlich, bevor Sie beauftragen.')
      : s.pct
        ? tr('Los honorarios de la firma son ' + price(s.pct) + '. Antes de contratar usted recibe por escrito sobre qué suma se calcula. ', 'The firm’s fee is ' + price(s.pct) + '. Before you hire, you receive in writing the sum it is calculated on. ', 'Das Honorar der Kanzlei beträgt ' + price(s.pct) + '. Vor der Beauftragung erhalten Sie schriftlich, auf welchen Betrag es berechnet wird. ') + third
        : tr('Depende de su caso, por eso no publicamos un precio fijo. Cuéntenos su situación y le enviamos los honorarios por escrito antes de que usted decida contratar. ', 'It depends on your case, which is why we do not publish a fixed price. Tell us your situation and we send you the fee in writing before you decide to hire. ', 'Es hängt von Ihrem Fall ab, deshalb veröffentlichen wir keinen Festpreis. Schildern Sie uns Ihre Situation, und wir senden Ihnen das Honorar schriftlich, bevor Sie über die Beauftragung entscheiden. ') + third,
  });
  if (s.id !== BOOKING) out.push({
    q: tr('¿Cómo y cuándo pago?', 'How and when do I pay?', 'Wie und wann zahle ich?'),
    a: steps.facts.pay,
  }, {
    q: tr('¿Y si envío mi caso y decido no contratar?', 'What if I send my case and decide not to hire?', 'Was ist, wenn ich meinen Fall sende und dann nicht beauftrage?'),
    a: tr('No paga nada. Enviar su caso y subir documentos es gratis y sin compromiso: nada empieza ni se cobra sin su aceptación, y puede retirar el caso desde su Oficina Digital.', 'You pay nothing. Sending your case and uploading documents is free and without obligation: nothing starts or is charged without your acceptance, and you can withdraw the case from your Digital Office.', 'Sie zahlen nichts. Ihren Fall zu senden und Dokumente hochzuladen ist kostenlos und unverbindlich: Ohne Ihre Zustimmung beginnt nichts und wird nichts berechnet, und Sie können den Fall in Ihrem Digitalen Büro zurückziehen.'),
  });
  out.push({
    q: tr('¿Puedo hacerlo si vivo fuera del país?', 'Can I do this if I live abroad?', 'Geht das auch, wenn ich im Ausland lebe?'),
    a: tr('Sí. Atendemos por internet a personas en cualquier país: usted nos cuenta su caso, envía sus documentos y sigue el avance desde su Oficina Digital. Si algún paso exige su presencia, un poder o un documento apostillado, se lo decimos antes de contratar.', 'Yes. We work online with people in any country: you tell us about your case, send your documents and follow progress from your Digital Office. If any step requires you in person, a power of attorney or an apostilled document, we tell you before you hire.', 'Ja. Wir betreuen Menschen in jedem Land über das Internet: Sie schildern uns Ihren Fall, senden Ihre Dokumente und verfolgen den Fortschritt in Ihrem Digitalen Büro. Wenn ein Schritt Ihre persönliche Anwesenheit, eine Vollmacht oder ein apostilliertes Dokument erfordert, sagen wir es Ihnen vor der Beauftragung.'),
    link: steps.abroad,
  });
  if (s.id !== BOOKING) out.push({
    q: tr('¿Cómo entrego mis documentos?', 'How do I send my documents?', 'Wie übergebe ich meine Dokumente?'),
    a: s.docs.length
      ? tr('Los sube a su Oficina Digital privada, con una foto o un PDF. La lista de lo que pedimos para este servicio está en esta página; si falta algo, se lo avisamos allí mismo.', 'You upload them to your private Digital Office, as a photo or a PDF. The list of what we ask for this service is on this page; if anything is missing, we let you know right there.', 'Sie laden sie in Ihr privates Digitales Büro hoch, als Foto oder PDF. Die Liste dessen, was wir für diese Leistung brauchen, steht auf dieser Seite; wenn etwas fehlt, sagen wir es Ihnen direkt dort.')
      : tr('Los sube a su Oficina Digital privada, con una foto o un PDF. Al revisar su caso le indicamos qué documentos hacen falta.', 'You upload them to your private Digital Office, as a photo or a PDF. When we review your case we tell you which documents are needed.', 'Sie laden sie in Ihr privates Digitales Büro hoch, als Foto oder PDF. Bei der Prüfung Ihres Falls sagen wir Ihnen, welche Dokumente nötig sind.'),
  });
  const time = L(s.time);
  if (/\d/.test(s.time.es)) {
    const lower = time.charAt(0).toLowerCase() + time.slice(1);
    out.push({
      q: tr('¿Cuánto tarda?', 'How long does it take?', 'Wie lange dauert es?'),
      a: tr('Nuestra estimación para este servicio es: ' + lower + '. El tiempo real depende de su caso y de las oficinas públicas o tribunales que intervengan; en su Oficina Digital ve en qué etapa está.', 'Our estimate for this service is: ' + lower + '. The actual time depends on your case and on the public offices or courts involved; your Digital Office shows which stage it is at.', 'Unsere Schätzung für diese Leistung: ' + lower + '. Die tatsächliche Dauer hängt von Ihrem Fall und den beteiligten Behörden oder Gerichten ab; in Ihrem Digitalen Büro sehen Sie, in welcher Phase er ist.'),
    });
  }
  return out;
}

// "Cómo funciona": what happens from the first form to the end, and when each payment is asked for, as src/pay.js charges it.
function howItWorks(s, { tr }) {
  const rd = (n) => 'RD$' + n.toLocaleString('en-US');
  if (s.id === BOOKING) return [
    [tr('Elija el día y la hora.', 'Pick the day and time.', 'Wählen Sie Tag und Uhrzeit.'), tr('Ve los horarios libres antes de dar sus datos.', 'You see the open times before giving your details.', 'Sie sehen die freien Termine, bevor Sie Ihre Daten angeben.')],
    [tr('Díganos el tema.', 'Tell us the topic.', 'Nennen Sie uns das Thema.'), tr('Con una o dos frases basta. Se crea su Oficina Digital, gratis.', 'One or two sentences are enough. Your Digital Office is created, free of charge.', 'Ein oder zwei Sätze genügen. Ihr Digitales Büro wird kostenlos eingerichtet.')],
    [tr('Pague la consulta.', 'Pay for the consultation.', 'Zahlen Sie die Beratung.'), tr('Por transferencia bancaria, y sube el comprobante en su Oficina Digital.', 'By bank transfer, and you upload the receipt in your Digital Office.', 'Per Banküberweisung; den Beleg laden Sie in Ihrem Digitalen Büro hoch.')],
    [tr('Hable con un abogado de Juris.', 'Talk to a Juris lawyer.', 'Sprechen Sie mit einem Anwalt oder einer Anwältin von Juris.'), tr('Por videollamada, el enlace aparece en su Oficina Digital cuando se confirma la hora; por WhatsApp o teléfono, le llamamos.', 'By video call, the link appears in your Digital Office once the time is confirmed; by WhatsApp or phone, we call you.', 'Beim Videoanruf erscheint der Link in Ihrem Digitalen Büro, sobald der Termin bestätigt ist; per WhatsApp oder Telefon rufen wir Sie an.')],
  ];
  const ready = tr('Cuando ya tenemos todo para empezar, ', 'Once we have everything to start, ', 'Sobald wir alles für den Start haben, ');
  const payment = s.pct && s.pct.recovery
    ? [tr('Pague el anticipo.', 'Pay the advance.', 'Zahlen Sie den Vorschuss.'), ready + tr(`paga ${rd(s.pct.min)} por transferencia, a cuenta del ${s.pct.n}%.`, `you pay ${rd(s.pct.min)} by bank transfer, credited toward the ${s.pct.n}%.`, `zahlen Sie ${rd(s.pct.min)} per Überweisung, die auf die ${s.pct.n} % angerechnet werden.`)]
    : s.pct && s.pct.min
      ? [tr('Pague el anticipo.', 'Pay the advance.', 'Zahlen Sie den Vorschuss.'), ready + tr(`paga ${rd(pay.half(s.pct.min))} por transferencia, o el mínimo completo si lo prefiere. El resto, cuando se conoce el valor.`, `you pay ${rd(pay.half(s.pct.min))} by bank transfer, or the whole minimum if you prefer. The rest, once the value is known.`, `zahlen Sie ${rd(pay.half(s.pct.min))} per Überweisung oder, wenn Sie möchten, den ganzen Mindestbetrag. Den Rest zahlen Sie, sobald der Wert feststeht.`)]
      : [tr('Pague para que empecemos.', 'Pay so we can begin.', 'Zahlen Sie, damit wir beginnen.'), ready + (pay.listed(s)
        ? tr('paga por transferencia todo o la mitad, como prefiera; la otra mitad, al terminar.', 'you pay by bank transfer all of it or half, as you prefer; the other half when it is finished.', 'zahlen Sie per Überweisung alles oder die Hälfte, wie Sie möchten; die andere Hälfte bei Abschluss.')
        : tr('paga los honorarios por transferencia.', 'you pay the fee by bank transfer.', 'zahlen Sie das Honorar per Überweisung.'))];
  return [
    [tr('Cuéntenos su caso en línea.', 'Tell us about your case online.', 'Schildern Sie uns Ihren Fall online.'), tr('Llene un formulario corto y se crea su Oficina Digital privada al instante. Enviarlo no cuesta nada.', 'Fill in a short form and your private Digital Office is created instantly. Sending it costs nothing.', 'Füllen Sie ein kurzes Formular aus, und Ihr privates Digitales Büro wird sofort eingerichtet. Das Senden kostet nichts.')],
    [tr('Revise el precio y contrate.', 'Check the price and hire.', 'Prüfen Sie den Preis und beauftragen Sie.'), tr('Los honorarios son los publicados en esta página; los ve por escrito antes de aceptar. Contratar no cobra nada.', 'The fee is the one published on this page; you see it in writing before you accept. Hiring charges nothing.', 'Das Honorar ist das auf dieser Seite veröffentlichte; Sie sehen es schriftlich, bevor Sie annehmen. Die Beauftragung kostet nichts.')],
    [tr('Envíe sus documentos.', 'Send your documents.', 'Senden Sie Ihre Dokumente.'), tr('Le decimos exactamente qué hace falta y usted lo sube desde su teléfono o computadora.', 'We tell you exactly what is needed and you upload it from your phone or computer.', 'Wir sagen Ihnen genau, was nötig ist, und Sie laden es vom Handy oder Computer hoch.')],
    payment,
    [tr('Un abogado de Juris trabaja y usted sigue cada avance.', 'A Juris lawyer does the work and you follow every step.', 'Ein Anwalt oder eine Anwältin von Juris arbeitet, und Sie verfolgen jeden Schritt.'), tr('En su Oficina Digital ve en qué etapa está, firma lo que haga falta y escribe cuando quiera.', 'In your Digital Office you see which stage it is at, sign what is needed and write whenever you want.', 'In Ihrem Digitalen Büro sehen Sie, in welcher Phase der Fall ist, unterschreiben das Nötige und schreiben, wann Sie möchten.')],
  ];
}

// The same service as Markdown, for AI assistants (src/law-markdown.js); ?hl=en for English, ?hl=de for German
r.get(/^\/servicios\/([a-z0-9-]+)\.md$/, (req, res, next) => {
  const s = services.byId[req.params[0]];
  if (!s || s.id === 'otro' || !s.area) return next();
  const lang = ['en', 'de'].includes(res.locals.lang) ? res.locals.lang : 'es';
  res.type('text/markdown; charset=utf-8').set({ 'Cache-Control': 'public, max-age=3600', 'Content-Language': lang, ...require('../law-markdown').canonical(`/servicios/${s.id}`, lang) })
    .send(require('../law-markdown').serviceMarkdown(s, lang));
});

r.get('/servicios/:id', (req, res, next) => {
  const s = services.byId[req.params.id];
  const gone = !s && services.allById[req.params.id];
  if (gone && gone.mergedInto) return res.redirect(301, '/servicios/' + gone.mergedInto);
  if (gone) return res.redirect(301, '/servicios');   // retired (no subscriptions for now)
  // Unknown ids and the catch-all "otro" fall through to the normal 404.
  if (!s || s.id === 'otro' || !s.area) return next();
  require('../funnel-stats').count(req, 'service_view', s.id);   // anonymous, for the Despacho's Embudo
  res.set('Link', `<${require('../notify').BASE_URL}/servicios/${s.id}.md${res.locals.lang && res.locals.lang !== 'es' ? '?hl=' + res.locals.lang : ''}>; rel="alternate"; type="text/markdown"`);
  const { L, lang } = res.locals;
  const name = L(s.name);
  // "X en República Dominicana" reads well for short names; long names, or names that already speak of
  // another country, take the country after a comma instead.
  const named = /dominican|dominikan/i.test(name);
  const awkward = name.length > 48 || /pa[ií]s|exterior|extranjer|abroad|country|foreign|overseas|ausland|land/i.test(name);
  const title = named ? name
    : awkward ? `${name}, ${res.locals.tr('República Dominicana', 'Dominican Republic', 'Dominikanische Republik')}`
    : `${name} ${res.locals.tr('en República Dominicana', 'in the Dominican Republic', 'in der Dominikanischen Republik')}`;
  const primary = DUPLICATE_OF[s.id] && services.byId[DUPLICATE_OF[s.id]];
  res.render('service', {
    title,
    canonical: primary ? `/servicios/${primary.id}` : undefined,
    description: describe(s, lang),
    service: s,
    area: services.areas.find((a) => a.id === s.area),
    related: related(s),
    guides: guides.filter((g) => g.service === s.id),
    serviceLaws: require('../../config/leyes').lawsFor(s.id, 4),
    terms: glossary.filter((t) => t.service === s.id),
    tools: toolsFor(s),
    // The header's and the phone bar's "Empezar" keep this service too
    tabStart: s.id === BOOKING ? '/consulta' : '/empezar?servicio=' + s.id,
    booking: s.id === BOOKING,
    steps: howItWorks(s, res.locals),
    safety: SAFETY[s.id] ? { law: SAFETY[s.id], text: require('../../config/leyes').byId[SAFETY[s.id]].rights[0] } : null,
    faqs: faqs(s, L(s.name), res.locals),
    gov: govFees.get(s.id),
    govLines: govFees.lines(govFees.get(s.id), L),
    govTotal: govFees.fixedTotal(govFees.get(s.id)),
  });
});

// "Lista para reunir sus papeles": the document list of one service (/servicios/:id/lista) or of several ticked
// together (/empezar/varios/lista?evento=…&servicios=…), on one printable page with WhatsApp and email shares, so a
// visitor (or a relative in RD) can gather the papers before starting. Out of search. Nothing is stored here: the
// ticks stay in the visitor's browser.
async function paperList(req, res, { items, ev, path, start, back }) {
  const { L, tr } = res.locals;
  const { BASE_URL } = require('../notify');
  const hl = (p) => BASE_URL + p + (req.lang === 'es' ? '' : (p.includes('?') ? '&' : '?') + 'hl=' + req.lang);
  const url = hl(path);
  const head = tr('Lista para reunir sus papeles', 'Checklist to gather your papers', 'Liste zum Sammeln Ihrer Unterlagen');
  const name = ev ? L(ev.name) : L(items[0].name);
  // A paper that several services ask for is listed once, first.
  const count = {};
  for (const s of items) for (const d of new Set(s.docs.map((x) => x.es))) count[d] = (count[d] || 0) + 1;
  const shared = [];
  for (const s of items) for (const d of s.docs) if (count[d.es] > 1 && !shared.some((x) => x.es === d.es)) shared.push(d);
  const groups = items.map((s) => ({ s, docs: s.docs.filter((d) => count[d.es] === 1), also: s.docs.some((d) => count[d.es] > 1) }));
  const box = (d) => '☐ ' + L(d);
  const text = [`${head}: ${name} (Juris)`,
    ...(ev ? [...(shared.length ? ['', tr('Para varios trámites', 'For several matters', 'Für mehrere Anliegen') + ':', ...shared.map(box)] : []),
      ...groups.filter((g) => g.docs.length).flatMap((g) => ['', L(g.s.name) + ':', ...g.docs.map(box)])] : items[0].docs.map(box)),
    '', url].join('\n');
  let qr = null;
  try { qr = 'data:image/svg+xml,' + encodeURIComponent(await require('qrcode').toString(url, { type: 'svg', margin: 0, errorCorrectionLevel: 'M' })); } catch { /* the address is printed anyway */ }
  res.render('service-list', {
    title: `${head}: ${name}`,
    noindex: true,
    head, name, url, qr, ev, shared, groups, start, back,
    listKey: ev ? 'varios-' + ev.id : items[0].id,
    govLines: ev ? [] : govFees.lines(govFees.get(items[0].id), L),
    govNone: items.every((s) => (govFees.get(s.id) || {}).none),
    wa: 'https://wa.me/?text=' + encodeURIComponent(text),
    mail: 'mailto:?subject=' + encodeURIComponent(`${head}: ${name}`) + '&body=' + encodeURIComponent(text.replace(/\n/g, '\r\n')),
  });
}
r.get('/servicios/:id/lista', (req, res, next) => {
  const s = services.byId[req.params.id];
  if (!s || s.id === 'otro' || !s.area || !s.docs.length) return next();
  paperList(req, res, { items: [s], path: `/servicios/${s.id}`, start: `/empezar?servicio=${s.id}`, back: `/servicios/${s.id}` }).catch(next);
});
r.get('/empezar/varios/lista', (req, res, next) => {
  const ev = require('../../config/life-events').find((e) => e.id === req.query.evento);
  if (!ev) return res.redirect('/empezar/varios');
  const raw = [].concat(req.query.servicios || []).map(String);
  const picked = ev.services.filter((id) => raw.includes(id));   // none ticked: the whole list
  const q = `evento=${ev.id}` + picked.map((id) => '&servicios=' + id).join('');
  paperList(req, res, { items: (picked.length ? picked : ev.services).map((id) => services.byId[id]), ev,
    path: '/empezar/varios/lista?' + q, start: '/empezar/varios?' + q, back: '/empezar/varios?' + q }).catch(next);
});

module.exports = r;
module.exports.DUPLICATE_OF = DUPLICATE_OF;
