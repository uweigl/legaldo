// Leo answers a client's message at once, while the lawyer reads it. He only says what is already true and
// written: the state of this case (from his own file), the service's published time and fee, the firm's own
// reviewed answers (config/faq.js). He never answers a legal question: those he leaves, clearly, to the lawyer.
// The message always reaches the lawyer as before; Leo's reply is kept under it so the lawyer sees what he said.
const Mind = require('../public/js/leo-mind');
const pay = require('./pay');

const b = (es, en, de) => (de ? { es, en, de } : { es, en });
const has = (re, t) => re.test(t);

// What the message asks, by its words. Order matters: the most specific first.
const INTENTS = [
  ['thanks', /^\s*(muchas )?(gracias|thank\w*|ok|okay|perfecto|listo|dale|excelente|great|perfect|(vielen |herzlichen )?dank\w*|alles klar|in ordnung)\b[\s!.]*$/],
  ['pay', /\b(como (pago|pagar|le pago|hago el pago|transfiero)|pagar en (dolares|pesos)|en dolares|in dollars|pay in (dollars|pesos)|numero de cuenta|datos (de la cuenta|bancarios)|a que cuenta|cuanto (debo|tengo que pagar|es el pago|pago)|ya (pague|transferi|deposite)|how (do|can) i pay|bank details|account number|how much do i owe|i (paid|transferred)|wie (bezahle|zahle|uberweise) ich|kontonummer|kontodaten|bankverbindung|welches konto|(wie ?viel|was) (muss|soll) ich (\w+ )?(be)?zahlen|schulde ich|in dollar|ich habe .{0,30}(uberwiesen|bezahlt|gezahlt))\b/],
  // "Ya le subí el título": a statement, answered from what the case really holds
  ['sent', /\b(ya (se )?(l[eoa]s? )?(subi|envie|mande|cargue|adjunte|entregue)|(acabo de|le he|he|les he) (subir\w*|enviar\w*|mandar\w*|subido|enviado|mandado|cargado)|i (have |just |already |have already |have just )?(uploaded|sent|attached)|(habe|hab) .{0,60}(hochgeladen|geschickt|gesendet))\b/],
  ['docs', /\b(que (me )?falta|que (documentos|papeles) (necesit|falt|hacen falta)|falta algo|que mas (necesit|le mando|le envio)|what (is|else is) missing|what (documents|papers) do you need|do you need anything|(was|welche\w* \w+) fehl(t|en)|fehlt noch|welche (dokumente|unterlagen|papiere)|brauchen sie noch)\b/],
  ['when', /\b(cuando (termina|terminan|estara|esta listo|me (dan|entregan)|sale)|cuanto (tarda|demora|tiempo (tarda|toma|lleva|dura))|para cuando|how long|when will (it|you|my)|when is it (done|ready)|wie lange (dauert|braucht)|wann (ist|wird|sind) .{0,40}(fertig|abgeschlossen|bereit)|bis wann)\b/],
  ['status', /\b(como va|como vamos|en que va|que (paso|ha pasado) con|alguna novedad|novedades|hay noticias|avance|estatus|estado de mi (caso|tramite)|any (news|update)|status|how is (it|my case) going|neuigkeiten|gibt es (etwas )?neues|wie (steht|lauft) .{0,20}(fall|verfahren|sache)|stand (der dinge|meines|von meinem)|wie ist der stand)\b/],
  ['call', /\b(llam(ar\w*|eme|enme|ada)|hablar con (la|el|un|una) (abogad\w*|licenciad\w*)|reunion|videollamada|consulta|cita|call me|talk to (the|a) lawyer|meeting|appointment|mit (der|dem|einem|einer|meiner|meinem) anw\w+ (sprechen|reden|telefonieren)|ruf\w* .{0,20}\ban|anrufen|termin|beratung)\b/],
];
const LEGAL = /\b(puedo (demandar|reclamar|denunciar|exigir|negarme|quedarme|vender|divorciarme|despedir|desalojar|cobrar|irme|salir del pais|trabajar)|me pueden (despedir|desalojar|demandar|quitar|cobrar|deportar|embargar)|tengo derecho|me corresponde|es legal|es ilegal|debo (firmar|aceptar|pagar)|que pasa si|me conviene|gano|ganar|perder|can i|am i entitled|is it legal|should i|will i win|what happens if|darf ich|kann ich .{0,60}(verklagen|klagen|verlangen|kundigen|verkaufen|einreisen|ausreisen)|steht mir|habe ich (ein recht|anspruch)|soll(te)? ich|ist (es|das) (legal|erlaubt)|werde ich .{0,30}(gewinnen|verlieren)|was passiert,? wenn)\b/;

function intentOf(text) {
  // The plain words and the words with spelling repaired: repair can turn "demandar" into "demanda".
  const ts = [Mind.plain(text), Mind.norm(text)];
  const hit = INTENTS.find(([, re]) => ts.some((t) => has(re, t)));
  // What they sent is the receipt: that is about the payment, not the documents
  const receipt = hit && hit[0] === 'sent' && ts.some((t) => /\b(comprobante|recibo del? pago|transferencia|voucher|receipt|proof of payment|beleg|uberweisung)\b/.test(t));
  return { intent: receipt ? 'pay' : hit ? hit[0] : null, legal: ts.some((t) => LEGAL.test(t)) };
}

// How the Digital Office works (config/leo-process.js), also answered inside a case. The rest of that file speaks to
// someone who has not sent a case yet, or about the chat, so it stays out.
const IN_CASE = new Set(['cuando-empieza', 'cuotas', 'como-reporto', 'tarjeta', 'subir-docs', 'no-tengo', 'estados', 'firmar', 'entrega', 'saldo', 'varios', 'numero', 'quien', 'cancelar', 'escaner', 'empresa', 'confianza', 'consulta-agendar', 'consulta-cambiar', 'consulta-descuento', 'factura', 'app', 'cerrar-cuenta']);

// The firm's reviewed answers, as Leo matches them in the browser.
let faqDocs = null;
function faq(lang) {
  if (!faqDocs) {
    faqDocs = { es: [], en: [], de: [] };
    // German answers not written yet are the English ones, as everywhere on the site
    const steps = new Set(require('../config/leo-process').filter((p) => IN_CASE.has(p.id)).flatMap((p) => p.q));
    require('../config/faq').groups.forEach((g) => g.items.filter((it) => !steps.has(it.q.es)).forEach((it) => ['es', 'en', 'de'].forEach((l) => faqDocs[l].push({ q: it.q[l] || it.q.en, a: it.a[l] || it.a.en, u: '/preguntas#' + it.id }))));
    require('../config/leo-process').filter((p) => IN_CASE.has(p.id)).forEach((p) => p.q.forEach((q) => ['es', 'en', 'de'].forEach((l) => faqDocs[l].push({ q, a: p.a[l] || p.a.en, u: p.l ? p.l[0].u : '', id: p.id }))));
  }
  return faqDocs[lang];
}

const money = (n, cur) => (cur === 'USD' ? 'US$' : 'RD$') + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// c: the case as loadCase gives it; f: Leo's file (leo-file prepare); service: the service.
// Returns { es, en, de } or null when Leo has nothing better than the lawyer's own answer.
function replyHired(c, f, service, text) {
  const { intent, legal } = intentOf(text);
  const base = `/portal/casos/${c.id}`;
  const lawyer = b('Su abogado ya tiene su mensaje y le responde aquí.', 'Your lawyer already has your message and replies here.', 'Ihre Anwältin oder Ihr Anwalt hat Ihre Nachricht bereits und antwortet hier.');
  const join = (x) => b(`${x.es} ${lawyer.es}`, `${x.en} ${lawyer.en}`, `${x.de || x.en} ${lawyer.de}`);
  if (intent === 'thanks') return null;
  if (intent === 'pay') {
    const p = pay.plan(c);
    if (!c.quote_amount) return join(b('Todavía no hay precio que pagar: su abogado lo está fijando.', 'There is nothing to pay yet: your lawyer is setting the price.', 'Noch ist nichts zu bezahlen: Ihre Anwältin oder Ihr Anwalt legt den Preis fest.'));
    const pub = service && service.price && !service.price.n && c.quote_currency === 'DOP' && c.quote_amount === service.price.dop ? b(` (o ${money(service.price.usd, 'USD')} si prefiere pagar en dólares: lo elige al contratar)`, ` (or ${money(service.price.usd, 'USD')} if you prefer to pay in dollars: you choose when hiring)`, ` (oder ${money(service.price.usd, 'USD')}, wenn Sie lieber in Dollar zahlen: Das wählen Sie bei der Beauftragung)`) : b('', '');
    if (!c.quote_accepted_at) return join(b(`Su precio es ${money(c.quote_amount, c.quote_currency)}${pub.es}. Primero se contrata con un toque en «Honorarios» (${base}#honorarios); después le enseño cómo pagar.`, `Your price is ${money(c.quote_amount, c.quote_currency)}${pub.en}. First you hire with one tap under “Fee” (${base}#honorarios); then I show you how to pay.`, `Ihr Preis beträgt ${money(c.quote_amount, c.quote_currency)}${pub.de || pub.en}. Zuerst beauftragen Sie die Kanzlei mit einem Tippen unter „Honorar“ (${base}#honorarios); danach zeige ich Ihnen, wie Sie bezahlen.`));
    if (p.state === 'reported' || c.payment_status === 'reported') return join(b('Ya recibí su comprobante; su abogado lo está verificando. No tiene que hacer nada más.', 'I already have your receipt; your lawyer is verifying it. There is nothing else to do.', 'Ihren Beleg habe ich schon; Ihre Anwältin oder Ihr Anwalt prüft ihn. Sie müssen nichts weiter tun.'));
    if (p.due) return join(b(`Lo que corresponde ahora es ${money(p.due, c.quote_currency)}${p.split ? ' (la mitad de los honorarios)' : p.advance && p.phase === 'first' ? ' (el anticipo, que se descuenta de su ' + p.pct + '%)' : p.advance ? (p.deal ? ' (su ' + p.pct + '% del valor de la operación, menos el anticipo)' : ' (su ' + p.pct + '% de lo recuperado, menos el anticipo)') : ''}. Los datos de la cuenta y dónde subir el comprobante están en «Honorarios»: ${base}#honorarios`, `What is due now is ${money(p.due, c.quote_currency)}${p.split ? ' (half of the fee)' : p.advance && p.phase === 'first' ? ' (the advance, deducted from your ' + p.pct + '%)' : p.advance ? (p.deal ? ' (your ' + p.pct + '% of the value of the transaction, less the advance)' : ' (your ' + p.pct + '% of the amount recovered, less the advance)') : ''}. The account details and where to upload the receipt are under “Fee”: ${base}#honorarios`, `Fällig ist jetzt ${money(p.due, c.quote_currency)}${p.split ? ' (die Hälfte des Honorars)' : p.advance && p.phase === 'first' ? ' (der Vorschuss, der von Ihren ' + p.pct + '% abgezogen wird)' : p.advance ? (p.deal ? ' (Ihre ' + p.pct + '% vom Wert des Geschäfts, abzüglich des Vorschusses)' : ' (Ihre ' + p.pct + '% der beigetriebenen Summe, abzüglich des Vorschusses)') : ''}. Die Kontodaten und wo Sie den Beleg hochladen, finden Sie unter „Honorar“: ${base}#honorarios`));
    return join(b('Su pago está al día. No hay nada pendiente.', 'Your payment is up to date. Nothing is pending.', 'Ihre Zahlung ist auf dem aktuellen Stand. Nichts ist offen.'));
  }
  if (intent === 'docs' || (intent === 'status' && f.clientLeft)) {
    const left = f.missing.filter((m) => m.kind !== 'check');
    if (!left.length) return join(b('De su parte no falta nada: ya tengo todo lo que pedí.', 'Nothing is missing on your side: I have everything I asked for.', 'Von Ihrer Seite fehlt nichts: Ich habe alles, worum ich gebeten habe.'));
    const list = (l) => left.slice(0, 4).map((m) => m.label[l] || m.label.en).join('; ');
    return join(b(`Me falta${left.length === 1 ? '' : 'n'}: ${list('es')}${left.length > 4 ? '…' : ''}. Se lo pido uno a uno en «Leo prepara su expediente»: ${base}#expediente`, `Still missing: ${list('en')}${left.length > 4 ? '…' : ''}. I ask for them one by one under “Leo is preparing your file”: ${base}#expediente`, `Es fehlt noch: ${list('de')}${left.length > 4 ? '…' : ''}. Ich frage einzeln danach unter „Leo bereitet Ihre Akte vor“: ${base}#expediente`));
  }
  if (intent === 'sent') {
    const got = f.docs.items.filter((x) => x.files.length), left = f.docs.items.filter((x) => !x.files.length && !x.skipped);
    const list = (xs, l) => xs.slice(0, 4).map((x) => x.label[l] || x.label.en).join('; ') + (xs.length > 4 ? '…' : '');
    const have = got.length ? b(`De su lista ya tengo: ${list(got, 'es')}.`, `From your list I already have: ${list(got, 'en')}.`, `Von Ihrer Liste habe ich schon: ${list(got, 'de')}.`) : b('Todavía no veo en el caso ningún documento de su lista.', 'I do not see any document from your list in the case yet.', 'Im Fall sehe ich noch kein Dokument von Ihrer Liste.');
    if (!f.docs.items.length) return null;
    if (!left.length) return join(b(`${have.es} No me falta ninguno.`, `${have.en} None is missing.`, `${have.de} Es fehlt keines.`));
    return join(b(`${have.es} Me falta: ${list(left, 'es')}. Súbalo en «Documentos»: ${base}#documentos`, `${have.en} Still missing: ${list(left, 'en')}. Upload it under “Documents”: ${base}#documentos`, `${have.de} Es fehlt noch: ${list(left, 'de')}. Laden Sie es unter „Dokumente“ hoch: ${base}#documentos`));
  }
  if (intent === 'when') {
    const t = service && service.time;
    const started = c.status === 'in_progress' || f.ready;
    if (!t || /^(segun|según|depends)/i.test(t.es)) return join(b('Este servicio no tiene un tiempo fijo publicado: depende de cada caso y su abogado se lo dice al revisarlo.', 'This service has no fixed published time: it depends on each case and your lawyer tells you when reviewing it.', 'Für diese Leistung ist keine feste Dauer veröffentlicht: Sie hängt vom einzelnen Fall ab, und Ihre Anwältin oder Ihr Anwalt sagt sie Ihnen bei der Prüfung.'));
    return join(b(`El tiempo publicado para este servicio es: ${t ? t.es : 'según el caso'}.${started ? '' : ' Se cuenta desde que el expediente está completo y el pago verificado.'}`, `The published time for this service is: ${t ? t.en : 'depends on the case'}.${started ? '' : ' It counts from when the file is complete and the payment verified.'}`, `Die veröffentlichte Dauer für diese Leistung ist: ${t ? t.de || t.en : 'hängt vom Fall ab'}.${started ? '' : ' Sie läuft ab dem Zeitpunkt, an dem die Akte vollständig und die Zahlung geprüft ist.'}`));
  }
  if (intent === 'status') {
    const st = f.step;
    const now = st.kind === 'wait' ? (f.pay.state === 'price' ? b('su abogado está fijando el precio', 'your lawyer is setting the price', 'legt Ihre Anwältin oder Ihr Anwalt den Preis fest') : f.pay.state === 'reported' ? b('su abogado está verificando el pago', 'your lawyer is verifying the payment', 'prüft Ihre Anwältin oder Ihr Anwalt die Zahlung') : b('su abogado está trabajando en su caso', 'your lawyer is working on your case', 'arbeitet Ihre Anwältin oder Ihr Anwalt an Ihrem Fall')) : b('falta un paso suyo', 'one step is yours', 'ist ein Schritt bei Ihnen');
    // The file is with an outside office: say which, and since when.
    if (st.kind === 'wait' && c.outside_at && f.pay.state !== 'price' && f.pay.state !== 'reported') {
      const O = require('./outside'), o = O.OFFICES[c.outside_at] || O.OFFICES.otra, own = c.outside_at === 'otra' && c.outside_name;
      const dmy = (c.outside_since || '').split('-').reverse().join('/');
      now.es = `su expediente está en ${own || o.es} desde el ${dmy}, y su abogado le da seguimiento`;
      now.en = `your file is with ${own || o.en} since ${dmy}, and your lawyer is following up`;
      now.de = `liegt Ihre Akte seit dem ${dmy.replace(/\//g, '.')} bei ${own || o.de}, und Ihre Anwältin oder Ihr Anwalt fragt nach`;
    }
    // The plan the lawyer wrote for this case, in the lawyer's own words.
    const steps = c.steps || [], done = steps.filter((x) => x.done_at).length, cur = steps.find((x) => !x.done_at);
    const plan = !steps.length ? b('', '', '') : cur
      ? b(` En el plan de su caso va por el paso ${done + 1} de ${steps.length}: «${cur.text}».`, ` In your case plan it is at step ${done + 1} of ${steps.length}: “${cur.text}”.`, ` Im Plan Ihres Falls ist es bei Schritt ${done + 1} von ${steps.length}: „${cur.text}“.`)
      : b(` Los ${steps.length} pasos del plan de su caso están cumplidos.`, ` All ${steps.length} steps of your case plan are done.`, ` Alle ${steps.length} Schritte im Plan Ihres Falls sind erledigt.`);
    // The next date the lawyer set for the client (hearing, signing…), with day and time as written.
    const CD = require('./case-dates'), nd = (c.dates || []).find((d) => d.on_date >= CD.todayDR());
    const k = nd && (CD.KINDS[nd.kind] || CD.KINDS.otro), dmy = nd && nd.on_date.split('-').reverse().join('/');
    const what = nd ? (nd.title ? ` «${nd.title}»` : '') : '';
    const next = !nd ? b('', '', '') : b(` Su próxima fecha: ${k.es.toLowerCase()}${what}, el ${dmy}${nd.at_time ? ' a las ' + nd.at_time : ''}.`,
      ` Your next date: ${k.en.toLowerCase()}${what}, on ${dmy}${nd.at_time ? ' at ' + nd.at_time : ''}.`,
      ` Ihr nächster Termin: ${k.de}${what}, am ${dmy.replace(/\//g, '.')}${nd.at_time ? ' um ' + nd.at_time + ' Uhr' : ''}.`);
    return join(b(`Ahora mismo ${now.es}.${plan.es}${next.es}`, `Right now ${now.en}.${plan.en}${next.en}`, `Im Moment ${now.de || now.en}.${plan.de}${next.de}`));
  }
  const answered = asks(text) && writtenAnswer(text, legal);
  if (answered) return join(answered);
  if (intent === 'call') return join(b('Si quiere hablar en vivo, puede agendar una consulta pagada aquí: /portal/consulta', 'If you want to talk live, you can book a paid consultation here: /portal/consulta', 'Wenn Sie persönlich sprechen möchten, können Sie hier eine kostenpflichtige Beratung buchen: /portal/consulta'));
  if (legal) return b('Esa es una pregunta para su abogado: depende de su caso y no se la quiero adelantar. Ya tiene su mensaje y le responde aquí.', 'That is a question for your lawyer: it depends on your case and I do not want to guess. Your lawyer already has your message and replies here.', 'Das ist eine Frage für Ihre Anwältin oder Ihren Anwalt: Sie hängt von Ihrem Fall ab, und ich möchte nicht raten. Ihre Nachricht ist schon angekommen, die Antwort kommt hier.');
  return null;
}

// Only a question gets a written answer; people often leave the question mark out, so the opening words count too.
const ASKS = /(^|[.;:!\n]\s*|\by )(hola,? |buen[oa]s? (dias|tardes|noches),? |una pregunta,? |disculpe,? |hello,? |hi,? |hallo,? )*(que|cual(es)?|como|cuando|cuant[oa]s?|donde|quien(es)?|por que|para que|puedo|puede[ns]?|podria|se puede|hay|tengo que|debo|hace falta|es (necesario|posible|obligatorio)|tienen|ustedes|aceptan|atienden|what|which|how|when|where|who|why|can|could|do|does|is|are|may|must|should|was|welche[rs]?|wie|wann|wo|wer|warum|wieso|kann|konnen|muss|gibt|ist|sind|haben sie|brauche)\b|\b(quiero|quisiera|necesito|me gustaria) (saber|preguntar)|\b(tengo una (duda|pregunta)|i (would like|want|need) to know|ich (mochte|will|wollte) wissen)\b/;
const asks = (text) => /[?¿]/.test(text) || ASKS.test(Mind.plain(text).trim());

// A general question the firm has already answered in writing (only a sure match). How the Digital Office works is
// answered only when every word asked is in the written question, so "¿firmo el contrato con mi hermana?" stays with the
// lawyer; and a message worded like a legal question ("can I…") gets nothing else.
function writtenAnswer(text, legal) {
  const found = [faq('es'), faq('en'), faq('de')].map((d) => Mind.rank(text, d)).find((r) => r && r.sure);
  if (!found || (found.doc.id ? !(found.all && found.score >= 1.3) : legal)) return null;
  const i = Math.max(faq('es').indexOf(found.doc), faq('en').indexOf(found.doc), faq('de').indexOf(found.doc));
  const at = (d) => (d.u ? ` (${d.u})` : '');
  const es = faq('es')[i], en = faq('en')[i], de = faq('de')[i];
  return b(`Esto ya lo tenemos respondido: «${es.a}»${at(es)}`, `We have already answered this: “${en.a}”${at(en)}`, `Darauf haben wir schon schriftlich geantwortet: „${de.a}“${at(de)}`);
}

// Before hiring, the same answers with the pre-hire wording ("un abogado de Juris").
function replyTo(c, f, service, text) {
  const r = replyHired(c, f, service, text);
  return r && !c.quote_accepted_at ? require('./wording').preHireAll(r) : r;
}

module.exports = { replyTo, intentOf, asks };
