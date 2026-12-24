// The step-by-step of any service, for Leo to answer "¿cuáles son los pasos?".
//
// Every step comes from what the firm has already published or built: the service's own data (what it includes,
// the documents asked for, its fee and time), how hiring and paying really work here (src/pay.js), and, where the
// firm has written a guide for the service, that guide's own account of the legal procedure. Nothing is invented
// per service: when there is no guide, Leo says the lawyer explains the procedure when reviewing the case.
const govFees = require('../config/gov-fees');
const services = require('../config/services');
const guides = require('../config/guides');
const pay = require('./pay');

const num = (n) => Number(n).toLocaleString('en-US');
// "ID or passport" and "DGII notice" keep their capitals inside a sentence
const low = (t) => (/^\p{Lu}\p{Lu}/u.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));
const list = (xs, and) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join('; ') + '; ' + and + ' ' + xs[xs.length - 1]);

// The heading of a guide section that tells the procedure itself, in the order a person goes through it
const PROCEDURE = /^(los pasos|el trámite|los trámites|por dónde se empieza|cómo reclamar|etapa técnica|etapa judicial|etapa registral|primer paso|la demanda|registro en el consulado|transcripción|firme con garantías|impuestos y registro|firma, pagos y registro|el paso previo|vía consular|vía notario|por acuerdo|si no hay acuerdo|qué se necesita|después de la sentencia|los plazos)/i;

function legalSteps(id, L) {
  const mine = guides.filter((x) => x.service === id);
  const g = mine.find((x) => x.steps.length) || mine.find((x) => x.sections.some((s) => PROCEDURE.test(s[0].es))) || mine[0];
  if (!g) return null;
  // The guide's own numbered steps, when it has them
  if (g.steps.length) return { text: g.steps.map((s, i) => `${i + 1}) ${L(s.text)}`).join(' '), u: `/guias/${g.id}`, t: L(g.title) };
  // a guide without a procedure section is still worth a link
  const parts = g.sections.filter((s) => PROCEDURE.test(s[0].es)).slice(0, 3).map((s) => L(s[1]));
  return { text: parts.join(' ') || null, u: `/guias/${g.id}`, t: L(g.title) };
}

// tr(es, en, de) and L({es, en, de}) are the page's own helpers
function stepsFor(id, tr, L) {
  const s = services.byId[id] || services.allById[id];
  if (!s || s.retired) return null;
  const steps = [];
  steps.push(tr('Me cuenta su caso aquí o en el formulario de inicio, a cualquier hora. Enviarlo no cuesta nada.',
    'You tell me about your case here or in the start form, at any hour. Sending it costs nothing.',
    'Sie schildern mir Ihren Fall hier oder im Startformular, zu jeder Uhrzeit. Das Senden kostet nichts.'));

  // The fee, as published
  const per = s.per ? ' ' + L(s.per) : '';
  const gov = govFees.get(id), free = gov && (gov.none || govFees.fixedTotal(gov) === 0);
  const state = free ? tr('No hay tasas del Estado ni gastos de terceros.', 'There are no government or third-party costs.', 'Es fallen keine staatlichen Gebühren und keine Kosten Dritter an.')
    : tr('Las tasas e impuestos del Estado se pagan aparte.', 'Government taxes and fees are paid separately.', 'Steuern und Gebühren des Staates werden gesondert gezahlt.');
  if (s.pct) steps.push(tr(`Le confirmamos el precio: ${s.pct.n}% ${L(s.pct.of)}. ${state}`,
    `We confirm the price: ${s.pct.n}% ${L(s.pct.of)}. ${state}`,
    `Wir bestätigen Ihnen den Preis: ${s.pct.n} % ${L(s.pct.of)}. ${state}`));
  else if (s.price) steps.push(tr(`Le confirmamos el precio: RD$${num(s.price.dop)} (US$${num(s.price.usd)})${per}, fijo y publicado. ${state}`,
    `We confirm the price: RD$${num(s.price.dop)} (US$${num(s.price.usd)})${per}, fixed and published. ${state}`,
    `Wir bestätigen Ihnen den Preis: RD$${num(s.price.dop)} (US$${num(s.price.usd)})${per}, fest und veröffentlicht. ${state}`));
  else steps.push(tr('Un abogado de Juris le dice el precio al revisar su caso, antes de que usted contrate.', 'A Juris lawyer tells you the price when reviewing your case, before you hire.', 'Ein Anwalt oder eine Anwältin von Juris nennt Ihnen den Preis bei der Prüfung Ihres Falls, bevor Sie beauftragen.'));
  steps.push(tr('Revisa el precio y contrata en su Oficina Digital. Contratar no cobra nada.', 'You check the price and hire in your Digital Office. Hiring charges nothing.', 'Sie prüfen den Preis und beauftragen in Ihrem Digitalen Büro. Die Beauftragung kostet nichts.'));

  // What he will ask for
  const docs = (s.docs || []).map(L);
  steps.push(docs.length
    ? tr(`Le pido lo necesario y usted lo sube desde el teléfono: ${list(docs.map(low), 'y')}.`, `I ask for what is needed and you upload it from your phone: ${list(docs.map(low), 'and')}.`, `Ich frage nach dem Nötigen, und Sie laden es mit dem Handy hoch: ${list(docs, 'und')}.`)
    : tr('Los documentos dependen de su situación: al revisar su caso le decimos cuáles hacen falta, y yo se los pido.', 'The documents depend on your situation: when we review your case we tell you which are needed, and I ask you for them.', 'Die Dokumente hängen von Ihrer Situation ab: Bei der Prüfung Ihres Falls sagen wir Ihnen, welche nötig sind, und ich frage Sie danach.'));

  // How paying goes, exactly as src/pay.js charges it
  const recovery = s.pct && s.pct.recovery, deal = s.pct && !s.pct.recovery && s.pct.min;
  if (deal) steps.push(tr(`Cuando ya tengo todo lo que el abogado de Juris necesita, paga por transferencia un anticipo de RD$${num(Math.ceil(s.pct.min / 2))}, la mitad del mínimo, o el mínimo completo de RD$${num(s.pct.min)}, como prefiera. Se descuenta de sus honorarios.`,
    `Once I have everything the Juris lawyer needs, you pay by bank transfer a RD$${num(Math.ceil(s.pct.min / 2))} advance, half the minimum, or the whole RD$${num(s.pct.min)} minimum, as you prefer. It is deducted from your fee.`,
    `Sobald ich alles habe, was das Juris-Anwaltsteam braucht, zahlen Sie per Überweisung einen Vorschuss von RD$${num(Math.ceil(s.pct.min / 2))}, die Hälfte des Mindestbetrags, oder den ganzen Mindestbetrag von RD$${num(s.pct.min)}, wie Sie möchten. Er wird von Ihrem Honorar abgezogen.`));
  else if (recovery) steps.push(tr(`Cuando ya tengo todo lo que el abogado de Juris necesita, paga el anticipo de RD$${num(s.pct.min)} por transferencia. Se descuenta de su ${s.pct.n}% y no se devuelve si no se recupera nada.`,
    `Once I have everything the Juris lawyer needs, you pay the RD$${num(s.pct.min)} advance by bank transfer. It is credited toward your ${s.pct.n}% and not returned if nothing is recovered.`,
    `Sobald ich alles habe, was das Juris-Anwaltsteam braucht, zahlen Sie per Überweisung den Vorschuss von RD$${num(s.pct.min)}. Er wird auf Ihre ${s.pct.n} % angerechnet und nicht erstattet, wenn nichts beigetrieben wird.`));
  else if (pay.listed(s)) { const h = pay.half(s.price.dop);
    steps.push(tr(`Cuando ya tengo todo lo que el abogado de Juris necesita, paga por transferencia la mitad (RD$${num(h)}) o todo (RD$${num(s.price.dop)}), como prefiera, y sube el comprobante. Si quiere, puede pagar antes.`,
      `Once I have everything the Juris lawyer needs, you pay by bank transfer half (RD$${num(h)}) or all of it (RD$${num(s.price.dop)}), as you prefer, and upload the receipt. You may pay earlier if you wish.`,
      `Sobald ich alles habe, was das Juris-Anwaltsteam braucht, zahlen Sie per Überweisung die Hälfte (RD$${num(h)}) oder alles (RD$${num(s.price.dop)}), wie Sie möchten, und laden den Beleg hoch. Wenn Sie möchten, können Sie auch früher zahlen.`)); }
  else steps.push(tr('Cuando ya tengo todo lo que el abogado de Juris necesita, paga los honorarios por transferencia y sube el comprobante.', 'Once I have everything the Juris lawyer needs, you pay the fee by bank transfer and upload the receipt.', 'Sobald ich alles habe, was das Juris-Anwaltsteam braucht, zahlen Sie das Honorar per Überweisung und laden den Beleg hoch.'));

  // The work itself
  const what = L(s.summary).trim().replace(/([^.!?])$/, '$1.');
  const est = s.time && /\d/.test(s.time.es), when = s.time ? L(s.time).replace(/\.$/, '') : '';
  const time = est ? tr(` Tiempo estimado: ${low(when)}.`, ` Estimated time: ${low(when)}.`, ` Geschätzte Dauer: ${when}.`) : when ? tr(` Tiempo: ${low(when)}.`, ` Timing: ${low(when)}.`, ` Dauer: ${when}.`) : '';
  steps.push(tr(`Un abogado de Juris se pone a trabajar. Lo que incluye: ${what}${time} Usted ve cada avance en su Oficina Digital y nos escribe cuando quiera.`,
    `A Juris lawyer gets to work. What it includes: ${what}${time} You see every step in your Digital Office and can write to us whenever you like.`,
    `Ein Anwalt oder eine Anwältin von Juris beginnt mit der Arbeit. Das ist enthalten: ${what}${time} Sie sehen jeden Fortschritt in Ihrem Digitalen Büro und können uns jederzeit schreiben.`));

  // The end
  if (deal) steps.push(tr(`Con el valor de la operación se calcula su ${s.pct.n}% (nunca menos de RD$${num(s.pct.min)}) y se descuenta el anticipo; ese saldo se paga antes de cerrar.`, `With the value of the transaction your ${s.pct.n}% is worked out (never below RD$${num(s.pct.min)}) and the advance is deducted; that balance is paid before closing.`, `Mit dem Wert des Geschäfts werden Ihre ${s.pct.n} % berechnet (nie weniger als RD$${num(s.pct.min)}) und der Vorschuss abgezogen; dieser Restbetrag wird vor dem Abschluss gezahlt.`));
  else if (recovery) steps.push(tr(`Si se recupera dinero, se calcula su ${s.pct.n}% y se descuenta el anticipo que ya pagó.`, `If money is recovered, your ${s.pct.n}% is worked out and the advance you paid is deducted.`, `Wird Geld beigetrieben, werden Ihre ${s.pct.n} % berechnet und der bereits gezahlte Vorschuss abgezogen.`));
  else if (pay.listed(s)) steps.push(tr(`Al terminar, le pedimos la segunda mitad (RD$${num(s.price.dop - pay.half(s.price.dop))}), si eligió pagar en dos, y le avisamos de todo en su Oficina Digital.`,
    `When it is finished, we ask for the second half (RD$${num(s.price.dop - pay.half(s.price.dop))}), if you chose to pay in two, and tell you everything in your Digital Office.`,
    `Bei Abschluss bitten wir um die zweite Hälfte (RD$${num(s.price.dop - pay.half(s.price.dop))}), falls Sie in zwei Teilen zahlen, und informieren Sie über alles in Ihrem Digitalen Büro.`));
  else steps.push(tr('Al terminar, le avisamos y todo queda en su Oficina Digital.', 'When it is finished, we let you know and everything stays in your Digital Office.', 'Bei Abschluss geben wir Ihnen Bescheid, und alles bleibt in Ihrem Digitalen Büro.'));

  // the "from abroad" page for this kind of procedure, when there is one (src/tools.js ABROAD_TASKS)
  const task = require('./tools').ABROAD_TASKS.find((t) => t.id !== 'otro' && t.services.includes(s.id));
  const abroad = task ? { u: `/herramientas/desde-el-exterior/${task.id}`, t: tr(`${task.name.es} desde el exterior`, `${task.name.en} from abroad`, `${task.name.de || task.name.en} aus dem Ausland`) } : null;
  return { id: s.id, n: L(s.name), u: `/servicios/${s.id}`, steps, docs, legal: legalSteps(s.id, L), facts: factsOf(s, tr, L, { per, docs, recovery }), abroad };
}

// Short answers to the questions people ask most about a service. The general ones say what the firm's FAQ
// (config/faq.js) already says, applied to this service; the rest come from the service's own data.
// What the State and third parties charge for this service, when it has been researched (config/gov-fees)
function govFacts(s, tr, L) {
  const e = govFees.get(s.id);
  if (!e) return null;
  const n = L(s.name);
  if (e.none) return tr(`«${n}» no tiene tasas del Estado ni gastos de terceros: lo que paga es solo el precio publicado.`, `“${n}” has no government or third-party costs: what you pay is only the published price.`, `Für „${n}“ fallen keine staatlichen Gebühren und keine Kosten Dritter an: Sie zahlen nur den veröffentlichten Preis.`);
  const rows = govFees.lines(e, L).map((r) => `${r.what}${r.by ? ' (' + r.by + ')' : ''}: ${r.amount}${r.when ? ', ' + r.when : ''}`);
  const total = govFees.fixedTotal(e);
  const sum = total != null && s.price && s.price.dop ? tr(` En total: RD$${(s.price.dop + total).toLocaleString('en-US')}.`, ` In total: RD$${(s.price.dop + total).toLocaleString('en-US')}.`, ` Insgesamt: RD$${(s.price.dop + total).toLocaleString('en-US')}.`) : '';
  return tr(`Además de los honorarios, en «${n}» se paga aparte: ${rows.join('; ')}.${sum} Las fuentes están en la página del servicio.`, `Besides the fee, “${n}” has these separate costs: ${rows.join('; ')}.${sum} The sources are on the service page.`, `Neben dem Honorar fallen bei „${n}“ gesondert an: ${rows.join('; ')}.${sum} Die Quellen stehen auf der Seite der Leistung.`);
}

// The same, in one line for the price answer: the total when every cost is fixed, otherwise how many there are.
// The full list stays on the service page and in the answer about state fees.
function govShort(s, tr, L) {
  const e = govFees.get(s.id);
  if (!e) return null;
  if (e.none) return tr('No hay tasas del Estado ni gastos de terceros.', 'There are no government or third-party costs.', 'Es fallen keine staatlichen Gebühren und keine Kosten Dritter an.');
  const total = govFees.fixedTotal(e), k = e.items.filter((it) => govFees.live(it)).length;
  if (total === 0) return tr('El trámite ante el Estado no tiene costo.', 'The State does not charge for it.', 'Der Staat erhebt dafür keine Gebühr.');
  if (total != null) return tr(`Aparte, al Estado y a terceros: RD$${num(total)}${s.price && s.price.dop ? `; en total, RD$${num(s.price.dop + total)}` : ''}. Pregúnteme por las tasas y se las detallo.`,
    `Separately, to the State and third parties: RD$${num(total)}${s.price && s.price.dop ? `; RD$${num(s.price.dop + total)} in all` : ''}. Ask me about the fees and I will list them.`,
    `Gesondert an den Staat und an Dritte: RD$${num(total)}${s.price && s.price.dop ? `; insgesamt RD$${num(s.price.dop + total)}` : ''}. Fragen Sie mich nach den Gebühren, dann liste ich sie auf.`);
  return tr(`Aparte se ${k === 1 ? 'paga 1 cargo' : `pagan ${k} cargos`} al Estado y a terceros, según el caso. Pregúnteme por las tasas y se las detallo.`,
    `Separately there ${k === 1 ? 'is 1 charge' : `are ${k} charges`} to the State and third parties, depending on the case. Ask me about the fees and I will list them.`,
    `Gesondert ${k === 1 ? 'fällt 1 Posten' : `fallen ${k} Posten`} an den Staat und an Dritte an, je nach Fall. Fragen Sie mich nach den Gebühren, dann liste ich sie auf.`);
}

function factsOf(s, tr, L, { per, docs, recovery }) {
  const n = L(s.name), time = s.time ? L(s.time).replace(/\.$/, '') : null, varies = time && !/\d/.test(time);
  const fee = s.pct ? `${s.pct.n}% ${L(s.pct.of)}` : s.price ? `RD$${num(s.price.dop)} (US$${num(s.price.usd)})${per}` : null;
  const split = !recovery && pay.listed(s), h = split ? pay.half(s.price.dop) : 0;
  const deal = s.pct && !s.pct.recovery && s.pct.min;
  const payHow = deal
    ? tr(`Por transferencia bancaria desde su Oficina Digital, subiendo el comprobante. Para empezar se paga un anticipo: la mitad del mínimo (RD$${num(Math.ceil(s.pct.min / 2))}) o el mínimo completo (RD$${num(s.pct.min)}), como prefiera. Sus honorarios son el ${s.pct.n}% del valor de la operación, nunca menos del mínimo; el saldo, menos el anticipo, se paga cuando se conoce el valor.`,
      `By bank transfer from your Digital Office, uploading the receipt. To start you pay an advance: half the minimum (RD$${num(Math.ceil(s.pct.min / 2))}) or the whole minimum (RD$${num(s.pct.min)}), as you prefer. Your fee is ${s.pct.n}% of the value of the transaction, never below the minimum; the balance, less the advance, is paid once the value is known.`,
      `Per Banküberweisung aus Ihrem Digitalen Büro, mit Hochladen des Belegs. Zum Start zahlen Sie einen Vorschuss: die Hälfte des Mindestbetrags (RD$${num(Math.ceil(s.pct.min / 2))}) oder den ganzen Mindestbetrag (RD$${num(s.pct.min)}), wie Sie möchten. Ihr Honorar beträgt ${s.pct.n} % des Werts des Geschäfts, nie weniger als der Mindestbetrag; der Restbetrag abzüglich des Vorschusses wird fällig, sobald der Wert feststeht.`)
    : recovery
    ? tr(`Por transferencia bancaria desde su Oficina Digital, subiendo el comprobante. Para empezar se paga un anticipo de RD$${num(s.pct.min)}, que se descuenta de su ${s.pct.n}%; si no se recupera nada, el anticipo no se devuelve y no hay más honorarios.`,
      `By bank transfer from your Digital Office, uploading the receipt. To start you pay a RD$${num(s.pct.min)} advance, credited toward your ${s.pct.n}%; if nothing is recovered, the advance is not returned and there is no further fee.`,
      `Per Banküberweisung aus Ihrem Digitalen Büro, mit Hochladen des Belegs. Zum Start zahlen Sie einen Vorschuss von RD$${num(s.pct.min)}, der auf Ihre ${s.pct.n} % angerechnet wird; wird nichts beigetrieben, wird der Vorschuss nicht erstattet, und es fällt kein weiteres Honorar an.`)
    : split
      ? tr(`Por transferencia bancaria desde su Oficina Digital, subiendo el comprobante. Usted elige: todo al empezar, o en dos mitades, RD$${num(h)} cuando ya tenemos todo para empezar y RD$${num(s.price.dop - h)} al terminar.`,
        `By bank transfer from your Digital Office, uploading the receipt. You choose: all of it to start, or in two halves, RD$${num(h)} once we have everything to start and RD$${num(s.price.dop - h)} when it is finished.`,
        `Per Banküberweisung aus Ihrem Digitalen Büro, mit Hochladen des Belegs. Sie wählen: alles zum Start oder in zwei Hälften, RD$${num(h)}, sobald wir alles für den Start haben, und RD$${num(s.price.dop - h)} bei Abschluss.`)
      : tr('Por transferencia bancaria desde su Oficina Digital, subiendo una foto o un PDF del comprobante, en un solo pago cuando ya tenemos todo para empezar.',
        'By bank transfer from your Digital Office, uploading a photo or PDF of the receipt, in one payment once we have everything to start.',
        'Per Banküberweisung aus Ihrem Digitalen Büro, mit Hochladen eines Fotos oder einer PDF des Belegs, in einer Zahlung, sobald wir alles für den Start haben.');
  return {
    // The price always comes with what the State charges on top, when it is known
    price: fee
      ? tr(`«${n}» cuesta ${fee}${s.pct ? '' : ', fijo y publicado: no hay que esperar una cotización'}. Son los honorarios de la firma.`,
        `“${n}” costs ${fee}${s.pct ? '' : ', fixed and published: no need to wait for a quote'}. That is the firm’s fee.`,
        `„${n}“ kostet ${fee}${s.pct ? '' : ', fest und veröffentlicht: Sie müssen auf kein Angebot warten'}. Das ist das Honorar der Kanzlei.`) + ' ' + (govShort(s, tr, L) || tr('Las tasas e impuestos del Estado van aparte.', 'Government taxes and fees are separate.', 'Steuern und Gebühren des Staates kommen hinzu.'))
      : tr(`El precio de «${n}» se lo dice un abogado de Juris al revisar su caso, antes de que contrate.`, `A Juris lawyer tells you the price of “${n}” when reviewing your case, before you hire.`, `Den Preis für „${n}“ nennt Ihnen ein Anwalt oder eine Anwältin von Juris bei der Prüfung Ihres Falls, bevor Sie beauftragen.`),
    time: time
      ? tr(`«${n}»: ${low(time)}.${varies ? '' : ' Es un estimado;'} Usted ve cada avance en su Oficina Digital.`.replace('; Usted', '; usted'), `“${n}”: ${low(time)}.${varies ? '' : ' It is an estimate;'} You see every step in your Digital Office.`.replace('; You', '; you'), `„${n}“: ${time}.${varies ? '' : ' Das ist eine Schätzung;'} Sie sehen jeden Fortschritt in Ihrem Digitalen Büro.`)
      : tr(`Cuánto tarda «${n}» depende del caso: un abogado de Juris se lo dice al revisarlo.`, `How long “${n}” takes depends on the case: a Juris lawyer tells you when reviewing it.`, `Wie lange „${n}“ dauert, hängt vom Fall ab: Ein Anwalt oder eine Anwältin von Juris sagt es Ihnen bei der Prüfung.`),
    docs: docs.length
      ? tr(`Para «${n}» le pido: ${list(docs.map(low), 'y')}. Los sube con una foto desde el teléfono; si falta algo, se lo digo.`, `For “${n}” I ask for: ${list(docs.map(low), 'and')}. You upload them with a photo from your phone; if anything is missing, I will tell you.`, `Für „${n}“ brauche ich: ${list(docs, 'und')}. Sie laden alles als Foto mit dem Handy hoch; wenn etwas fehlt, sage ich es Ihnen.`)
      : tr(`Los documentos para «${n}» dependen de su situación. Puede empezar sin ninguno: al revisar su caso le decimos cuáles hacen falta, y yo se los pido.`, `The documents for “${n}” depend on your situation. You can start without any: when we review your case we tell you which are needed, and I ask you for them.`, `Welche Dokumente für „${n}“ nötig sind, hängt von Ihrer Situation ab. Sie können ohne beginnen: Bei der Prüfung Ihres Falls sagen wir Ihnen, welche nötig sind, und ich frage Sie danach.`),
    includes: tr(`«${n}» incluye: ${L(s.summary).trim()}`, `“${n}” includes: ${L(s.summary).trim()}`, `„${n}“ umfasst: ${L(s.summary).trim()}`),
    fees: govFacts(s, tr, L) || tr('El precio publicado son los honorarios de la firma, y no incluye los impuestos y tasas del Estado (DGII, ONAPI, Registro Mercantil, Registro de Títulos y otros) ni los gastos de terceros: esos van aparte, y se los detallamos antes de cada pago.',
      'The published price is the firm’s fee, and it does not include government taxes and fees (DGII, ONAPI, Mercantile Registry, Title Registry and others) or third-party costs: those are separate, and we itemise them before each payment.',
      'Der veröffentlichte Preis ist das Honorar der Kanzlei und enthält weder Steuern und Gebühren des Staates (DGII, ONAPI, Registro Mercantil, Registro de Títulos und andere) noch Kosten Dritter: Diese kommen hinzu, und wir führen sie vor jeder Zahlung einzeln auf.'),
    pay: payHow,
    abroad: tr('Puede hacerlo desde donde viva: la consulta, la contratación, los documentos y el seguimiento no requieren viajar. Si su asunto exige una firma ante notario o en un consulado, o un poder para que alguien actúe por usted, se lo decimos desde el inicio.',
      'You can do it from wherever you live: the consultation, hiring, documents and follow-up do not require travel. If your matter needs a signature before a notary or at a consulate, or a power of attorney for someone to act for you, we tell you from the start.',
      'Das geht von überall, wo Sie leben: Beratung, Beauftragung, Dokumente und Verfolgung erfordern keine Reise. Wenn Ihr Anliegen eine Unterschrift vor einem Notar oder in einem Konsulat oder eine Vollmacht für eine Vertretung erfordert, sagen wir es Ihnen von Anfang an.'),
    guarantee: tr(`Nadie puede garantizarle el resultado cuando lo decide una autoridad o un tribunal. Lo que sí le garantizamos: los honorarios que acepta son los que paga, nada empieza ni se cobra sin su aceptación, y ve cada avance en su Oficina Digital.${recovery ? ` Si no se recupera nada, en honorarios solo paga el anticipo de RD$${num(s.pct.min)}.` : ''}`,
      `No one can guarantee you the outcome when an authority or a court decides it. What we do guarantee: the fee you accept is the fee you pay, nothing starts or is charged without your acceptance, and you see every step in your Digital Office.${recovery ? ` If nothing is recovered, the only fee you pay is the RD$${num(s.pct.min)} advance.` : ''}`,
      `Niemand kann Ihnen das Ergebnis garantieren, wenn eine Behörde oder ein Gericht entscheidet. Was wir garantieren: Das Honorar, das Sie annehmen, ist das, was Sie zahlen; ohne Ihre Zustimmung beginnt nichts und wird nichts berechnet; und Sie sehen jeden Fortschritt in Ihrem Digitalen Büro.${recovery ? ` Wird nichts beigetrieben, zahlen Sie als Honorar nur den Vorschuss von RD$${num(s.pct.min)}.` : ''}`),
  };
}

// The same questions asked without naming a service: the answers that hold for every service (config/faq.js)
function general(tr) {
  return {
    id: null, n: null, facts: {
      fees: tr('El precio publicado son los honorarios de la firma, y no incluye los impuestos y tasas del Estado (DGII, ONAPI, Registro Mercantil, Registro de Títulos y otros) ni los gastos de terceros: esos van aparte, y se los detallamos antes de cada pago.',
        'The published price is the firm’s fee, and it does not include government taxes and fees (DGII, ONAPI, Mercantile Registry, Title Registry and others) or third-party costs: those are separate, and we itemise them before each payment.',
        'Der veröffentlichte Preis ist das Honorar der Kanzlei und enthält weder Steuern und Gebühren des Staates (DGII, ONAPI, Registro Mercantil, Registro de Títulos und andere) noch Kosten Dritter: Diese kommen hinzu, und wir führen sie vor jeder Zahlung einzeln auf.'),
      abroad: tr('Puede hacerlo desde donde viva: la consulta, la contratación, los documentos y el seguimiento no requieren viajar. Si su asunto exige una firma ante notario o en un consulado, o un poder para que alguien actúe por usted, se lo decimos desde el inicio.',
        'You can do it from wherever you live: the consultation, hiring, documents and follow-up do not require travel. If your matter needs a signature before a notary or at a consulate, or a power of attorney for someone to act for you, we tell you from the start.',
        'Das geht von überall, wo Sie leben: Beratung, Beauftragung, Dokumente und Verfolgung erfordern keine Reise. Wenn Ihr Anliegen eine Unterschrift vor einem Notar oder in einem Konsulat oder eine Vollmacht für eine Vertretung erfordert, sagen wir es Ihnen von Anfang an.'),
      pay: tr(`Por transferencia bancaria, desde su Oficina Digital, donde sube una foto o un PDF del comprobante. Los honorarios fijos se pagan como usted prefiera: todo al empezar, o la mitad para empezar y la otra mitad al terminar. Los cobros y reclamaciones de dinero piden un anticipo que se descuenta de su porcentaje.`,
        `By bank transfer, from your Digital Office, where you upload a photo or PDF of the receipt. Fixed fees are paid as you prefer: all of it to start, or half to start and the other half when it is finished. Debt collection and money claims ask for an advance, credited toward your percentage.`,
        `Per Banküberweisung aus Ihrem Digitalen Büro, wo Sie ein Foto oder eine PDF des Belegs hochladen. Feste Honorare zahlen Sie, wie Sie möchten: alles zum Start, oder die Hälfte zum Start und die andere Hälfte bei Abschluss. Inkasso und Geldforderungen verlangen einen Vorschuss, der auf Ihren Prozentsatz angerechnet wird.`),
      guarantee: tr('Nadie puede garantizarle el resultado cuando lo decide una autoridad o un tribunal. Lo que sí le garantizamos: los honorarios que acepta son los que paga, nada empieza ni se cobra sin su aceptación, y ve cada avance en su Oficina Digital.',
        'No one can guarantee you the outcome when an authority or a court decides it. What we do guarantee: the fee you accept is the fee you pay, nothing starts or is charged without your acceptance, and you see every step in your Digital Office.',
        'Niemand kann Ihnen das Ergebnis garantieren, wenn eine Behörde oder ein Gericht entscheidet. Was wir garantieren: Das Honorar, das Sie annehmen, ist das, was Sie zahlen; ohne Ihre Zustimmung beginnt nichts und wird nichts berechnet; und Sie sehen jeden Fortschritt in Ihrem Digitalen Büro.'),
    },
  };
}

module.exports = { stepsFor, general, govFacts, PROCEDURE };
