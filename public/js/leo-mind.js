/* Leo's mind: the part of the owl that feels. No page access here, so it can be tested on its own.
 *
 * Three ideas:
 *  1. Reading. analyze(text) estimates what the person may be feeling from what they write
 *     (Spanish and English, accents ignored, negation and emphasis taken into account).
 *     understand(text) works out what the matter is about, which facts are already there, and what a lawyer
 *     would ask next.
 *  2. State. Leo carries a mood of his own in two numbers, warmth (-1..1) and energy (0..1), that events
 *     push and time settles; and a bond (0..1) that only ever grows.
 *  3. Response. Leo does not mirror a person's distress: he answers it. Fear is met with steadiness,
 *     loss with sorrow, harm with tenderness, good news with joy. Reactions have priorities and
 *     cooldowns so he never flickers or chatters. He also wants people to stay, finish and return, and says so;
 *     that side of him is switched off while someone is writing about loss, harm or fear.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LeoMind = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var plain = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var clamp = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };

  // ---- 0. Hearing ---------------------------------------------------------------------------------
  // People write as they text: "xq me botaron d mi trabajo", "alkiler", "divorsio", "ayudaaaa".
  // norm() turns that into the plain words the rest of the mind knows. It never guesses meaning; it only
  // repairs spelling, and only towards a short list of words that matter here.
  var SMS = { q: 'que', k: 'que', xq: 'porque', pq: 'porque', porq: 'porque', xk: 'porque', x: 'por', d: 'de', tb: 'tambien', tmb: 'tambien', tbn: 'tambien', dsp: 'despues', bn: 'bien', tng: 'tengo', toy: 'estoy', ta: 'esta', pa: 'para', dnd: 'donde', cdo: 'cuando', msj: 'mensaje', aki: 'aqui', ke: 'que', kiero: 'quiero', nesesito: 'necesito', nececito: 'necesito', ase: 'hace', asen: 'hacen', aser: 'hacer', ise: 'hice', iso: 'hizo', ay: 'hay', ba: 'va', boy: 'voy', bamos: 'vamos', u: 'you', ur: 'your', pls: 'please', plz: 'please', thx: 'thanks', bc: 'because', cuz: 'because', idk: 'i do not know', dont: "don't", didnt: "didn't", cant: "can't", deve: 'debe', deven: 'deben', devia: 'debia', devo: 'debo' };
  var VOCAB = ['despidieron', 'despido', 'prestaciones', 'cesantia', 'liquidacion', 'desahucio', 'trabajo', 'trabajaba', 'salario', 'sueldo', 'empleador', 'alquiler', 'inquilino', 'casero', 'desalojo', 'desalojar', 'desalojaron', 'deposito', 'contrato', 'divorcio', 'divorciarme', 'pension', 'manutencion', 'custodia', 'herencia', 'testamento', 'sucesion', 'herederos', 'fallecio', 'deuda', 'prestamo', 'accidente', 'choque', 'titulo', 'terreno', 'apartamento', 'hipoteca', 'compraventa', 'empresa', 'negocio', 'sociedad', 'residencia', 'ciudadania', 'migracion', 'violencia', 'amenaza', 'abogado', 'abogada', 'demanda', 'audiencia', 'notificacion', 'alguacil', 'embargo', 'severance', 'landlord', 'tenant', 'divorce', 'custody', 'inheritance', 'accident', 'mortgage', 'residency', 'citizenship', 'lawyer'];
  // Real words that sit one letter away from a word above and must be left alone.
  var LEAVE = { empleado: 1, empleados: 1, empleada: 1, empleadas: 1, residencial: 1, residente: 1, residentes: 1, contratar: 1, contratan: 1, contratada: 1, contratado: 1, cajero: 1, cajera: 1, abonado: 1, constructor: 1, constructora: 1, prestaron: 1, cheque: 1, cheques: 1, gerencia: 1, presidencia: 1, contrata: 1, titular: 1, demando: 1, trabaja: 1, trabaje: 1, casera: 1, caseros: 1, deudas: 1, deudor: 1, negocie: 1, salarios: 1, tenants: 1, lawyers: 1, accidents: 1 };
  var inVocab = {}; VOCAB.forEach(function (w) { inVocab[w] = 1; });
  // Edit distance, stopping early once it passes `max`.
  function near(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return false;
    var prev = [], i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      var cur = [i], low = i;
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], (prev.pp ? prev.pp[j - 2] : 99) + 1);   // swapped letters
        if (cur[j] < low) low = cur[j];
      }
      if (low > max) return false;
      cur.pp = prev; prev = cur;
    }
    return prev[b.length] <= max;
  }
  var fixed = Object.create(null);   // no inherited names: "constructor" is a word here
  function fixWord(w) {
    if (Object.prototype.hasOwnProperty.call(SMS, w)) return SMS[w];
    if (w.length < 5 || /\d/.test(w)) return w;
    if (fixed[w] !== undefined) return fixed[w];
    var out = w.replace(/(.)\1{2,}/g, '$1');   // ayudaaaa
    // alkiler, kuanto; but an English k stays (trademark, bank, taking, week)
    if (!/k$|ks$|ck|kn|ing$|ee|oo|ke$|kes$/.test(out)) out = out.replace(/k(?=[ei])/g, 'qu').replace(/k/g, 'c');
    if (!inVocab[out] && !LEAVE[out] && out.length >= 6) {
      var max = out.length >= 9 ? 2 : 1;
      for (var i = 0; i < VOCAB.length; i++) {
        var v = VOCAB[i];
        // same first letter, or a dropped h ("erencia"); the ear gets the start of a word right
        if ((v[0] === out[0] || (v[0] === 'h' && v[1] === out[0])) && near(out, v, max)) { out = v; break; }
      }
    }
    return (fixed[w] = out);
  }
  function norm(text) {
    // The client's panel is the "Oficina Digital"; people still say portal, so both read the same
    return plain(text).replace(/[a-z0-9']+/g, fixWord).replace(/\b(portal|digital office)\b/g, 'oficina digital');
  }

  // ---- 1. Reading -------------------------------------------------------------------------------
  // feeling, weight, pattern (stems, no accents). A feeling is about the writer, not about Leo.
  var LEXICON = [
    ['grief', 1.0, /\b(fallec\w*|murio|murieron|muerte|difunt\w*|enterr\w*|funeral|velorio|luto|perdi a mi|passed away|died|death of|lost my (mother|father|husband|wife|son|daughter|brother|sister|mom|dad)|bereave\w*)/g],
    ['harm', 1.0, /\b(violenc\w*|golpe\w*|golpea\w*|maltrat\w*|abus\w*|acos\w*|amenaz\w*|agred\w*|agresion|violacion|violad[ao]|me pega\w*|me pego|me empuj\w*|assault\w*|abuse\w*|harass\w*|threat\w*|beat me|hit me|hurt me)/g],
    ['fear', 0.9, /\b(arrest\w*|pres[oa]|deten\w*|carcel|desaloj\w*|embarg\w*|me demand\w*|demandaron|deport\w*|despidi\w*|me botaron|me cancelaron(?! (el|la|mi|un|una|los|las|mis) (vuelos?|boletos?|viaje|reserva\w*|hotel|cita|visa|tarjeta|cuenta|seguro|poliza|pedido|evento|servicio))|estaf\w*|me robaron|deudas?|no puedo pagar|me van a quitar|perder (mi|la) casa|miedo|asustad\w*|desesper\w*|angusti\w*|nervios\w*|evict\w*|sued|fired|laid off|scam\w*|debt|afraid|scared|terrified|desperate|anxious)/g],
    ['anger', 0.8, /\b(injust\w*|indign\w*|harto|harta|abusaron|me engan\w*|mentir\w*|mintieron|no me pagan?|no me quieren pagar|se niegan?|se burl\w*|rabia|molest[oa]|furios\w*|unfair|outrag\w*|cheated|lied to me|refus\w* to pay|fed up|furious|angry)/g],
    ['confusion', 0.7, /\b(no se que|no se como|no se si|no entiendo|no tengo idea|confundid\w*|perdid[oa] con|que debo hacer|que hago|por donde empez\w*|i do not know|i don't know|not sure (what|how|if)|confused|no idea|what should i do|where do i start)/g],
    ['shame', 0.8, /\b(verguenza|me da pena|apenad\w*|culpa mia|fue mi culpa|error mio|me equivoque|que tonto|que tonta|ashamed|embarrass\w*|my fault|i messed up|stupid of me)/g],
    ['joy', 1.0, /\b(casar\w*|boda|me caso|nos casamos|matrimonio|bebe|nacio|embaraz\w*|adopt\w*|adopcion|primera casa|comprar (mi|una|nuestra) casa|me gradu\w*|felic\w*|content[oa]|emocionad\w*|wedding|getting married|engaged|baby|newborn|adopt\w*|first home|graduat\w*|thrilled|excited)/g],
    ['dream', 0.9, /\b(mi (propia )?empresa|mi (propio )?negocio|emprend\w*|abrir (un|una|mi) (negocio|empresa|compania|tienda|restaurante|colmado|salon|local|marca)|mi marca|mi proyecto|startup|invertir|my (own )?business|my company|my brand|start(ing)? a (business|company)|my project)/g],
    ['family', 0.5, /\b(mi hij[oa]|mis hij[oa]s|mi mama|mi papa|mi madre|mi padre|mi abuel[oa]|mi espos[oa]|mi herman[oa]|my (son|daughter|kids|children|mother|father|mom|dad|husband|wife|grandmother|grandfather))/g],
    ['gratitude', 0.6, /\b(gracias|agradec\w*|muy amable|que bueno que|thank you|thanks|grateful|appreciate)/g],
    ['hope', 0.5, /\b(ojala|espero que|esperamos|confio|tengo fe|sueno con|hopefully|i hope|we hope|looking forward)/g]
  ];
  // How strongly each feeling pulls the writer's mood: [warmth, energy]
  var TONE = { grief: [-0.9, 0.3], harm: [-0.9, 0.6], fear: [-0.7, 0.8], anger: [-0.6, 0.9], confusion: [-0.3, 0.5], shame: [-0.5, 0.4], joy: [0.9, 0.8], dream: [0.7, 0.7], family: [0.1, 0.4], gratitude: [0.6, 0.4], hope: [0.4, 0.5] };
  var NEGATION = /\b(no|nunca|nadie|ningun\w*|ni|sin|tampoco|jamas|not|never|no one|nobody|without|didn't|did not|hasn't|has not|isn't|is not|wasn't|was not)\b/;
  var TROUBLE = /\b(despid\w*|despedir\w*|botar\w*|me botaron|echaron|demand\w*|problemas?|pelea\w*|divorci\w*|no quiere|se niega|deudas?|estafa\w*|fired|sued|problems?|dispute|viola\w*|abus\w*|raped?|(de|tiene|is|con) 1[0-7]( anos)?)\b(?! (semanas|weeks))|\b1[0-7][- ]year/;
  var EMPHASIS = /\b(muy|demasiado|mucho|muchisimo|tan|urgente|urge|ya no aguanto|very|so much|really|extremely|urgent)\b/g;
  // "no se que hacer" and "no me pagan" contain a no that belongs to the phrase; these feelings ignore negation.
  var NEGATION_FREE = { confusion: true, anger: true, fear: false };

  function analyze(text) {
    var raw = String(text || ''), t = norm(raw), feelings = {}, total = 0;
    LEXICON.forEach(function (row) {
      var name = row[0], w = row[1], re = row[2], m, score = 0;
      re.lastIndex = 0;
      while ((m = re.exec(t))) {
        // a denial is not the feeling: look only at the three words just before ("no hay", "nunca me ha")
        var before = (t.slice(Math.max(0, m.index - 40), m.index).split(/[.,;:!?]/).pop() || '').trim().split(/\s+/).slice(-3).join(' ');
        if (!NEGATION_FREE[name] && !/^no /.test(m[0]) && NEGATION.test(before)) { if (m.index === re.lastIndex) re.lastIndex++; continue; }
        score += w;
        if (m.index === re.lastIndex) re.lastIndex++;
      }
      if (score) { feelings[name] = Math.min(2.5, score); total += feelings[name]; }
    });
    // a baby, a wedding or a new home is not joy when it comes with a dismissal or a dispute ("me botaron embarazada")
    if (feelings.joy && TROUBLE.test(t)) { total -= feelings.joy; delete feelings.joy; }
    var emphasis = (t.match(EMPHASIS) || []).length;
    var bangs = (raw.match(/!/g) || []).length;
    var letters = raw.replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ]/g, ''), caps = letters.length > 12 ? letters.replace(/[^A-ZÁÉÍÓÚÑ]/g, '').length / letters.length : 0;
    var intensity = clamp(0.5 + emphasis * 0.12 + Math.min(bangs, 4) * 0.06 + (caps > 0.6 ? 0.25 : 0) + Math.min(total, 3) * 0.08, 0, 1);
    var top = null, best = 0, v = 0, a = 0;
    Object.keys(feelings).forEach(function (k) {
      // Heavier feelings win ties: someone who mentions a wedding and a death is, first, grieving.
      var rank = feelings[k] * (1 + Math.abs(TONE[k][0]) * 0.5 + (TONE[k][0] < 0 ? 0.35 : 0));
      if (rank > best) { best = rank; top = k; }
      v += TONE[k][0] * feelings[k]; a += TONE[k][1] * feelings[k];
    });
    return { feelings: feelings, top: top, intensity: intensity, valence: total ? clamp(v / total, -1, 1) : 0, arousal: total ? clamp(a / total, 0, 1) : 0, words: t.split(/\s+/).filter(Boolean).length };
  }

  // ---- 1b. Understanding ---------------------------------------------------------------------------
  // What is this about, what has the person already told us, and what would a lawyer ask next?
  // Each topic lists the facts that matter, in the order a lawyer would want them; `has` detects that the fact
  // is already in the text. Leo asks only for the first one still missing.
  var MONEY = /((rd|us)?\$\s*[\d.,]+|[\d.,]+\s*(pesos|dolares|dollars|mil\b|millon\w*|thousand|million)|\b\d{4,}\b)/;
  var DURATION = /(\b\d+\s*(anos?|meses|mes|semanas?|dias?|years?|months?|weeks?|days?)\b|\b(un|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|one|two|three|four|five|six|seven|eight|nine|ten)\s+(anos?|meses|mes|semanas?|years?|months?|weeks?)\b)/;
  // How long the job lasted: "hace 1 mes" / "1 month ago" says when something happened, not for how long ("desde hace 8 años" does)
  var LASTED = { test: function (t) { return DURATION.test(t.replace(/\b(desde|for|since) hace\b/g, 'desde').replace(/\bhace\s+\S+\s+\S+/g, ' ').replace(/\S+\s+\S+\s+ago\b/g, ' ')); } };
  var DATE = /(\b\d{1,2}\s*de\s*(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)|\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2}|\b\d{1,2}[\/-]\d{1,2}([\/-]\d{2,4})?\b|\b(ayer|anteayer|hoy|anoche|la semana pasada|el mes pasado|el ano pasado|yesterday|today|last (week|month|year))\b|\bhace\s+\w+\s+(dias?|semanas?|meses|mes|anos?)|\b\w+\s+(days?|weeks?|months?|years?)\s+ago\b|\ben\s+(19|20)\d{2}\b|\bin\s+(19|20)\d{2}\b)/;
  var DEADLINE = /\b(audiencia|plazo|vence|vencimiento|citacion|citaron|me citan|notificacion|notificaron|intimacion|acto de alguacil|alguacil|me dieron \w+ dias|tengo hasta|hearing|deadline|court date|summons|served|i have until)\b/;
  var TOPICS = [
    { id: 'violencia', re: /\b(violenc\w*|me golpe\w*|me pega\w*|me pego|maltrat\w*|me amenaz\w*|agred\w*|abuso sexual|violacion|beat me|(hits?|hitting) me|abus(e|ive)|domestic violence)\b/, facts: [] },
    { id: 'trabajo', re: /\b(despid\w*|despido|prestaciones|cesantia|liquidacion|desahucio|mi trabajo|trabaj\w+ (en|para|alli|ahi)|emplead\w*|patron\w*|mi jefe|salario|sueldo|me botaron|me cancelaron(?! (el|la|mi|un|una|los|las|mis) (vuelos?|boletos?|viaje|reserva\w*|hotel|cita|visa|tarjeta|cuenta|seguro|poliza|pedido|evento|servicio))|fired|laid off|severance|my employer|my job|my boss|que me vaya|salida del empleo|renunci\w*|leave (my|the) job|leave on good terms|exit (deal|package)|resign\w*|i quit|quit my job|wages)\b/, facts: [
      ['fecha', DATE], ['tiempo', LASTED], ['salario', /\b(salario|sueldo|ganaba|gano|me pagaban|me pagan|salary|i earn\w*|paid me)\b[^.]{0,40}\d|\d[^.]{0,25}\b(mensual\w*|quincenal\w*|al mes|a month|monthly)\b/], ['motivo', /\b(porque|sin motivo|sin causa|sin explic\w*|sin razon|no me (dieron|dio|explicaron|dijeron) (ningun\w* |el |la )?(motivo|razon|causa|explicacion|nada)|me dieron (una )?carta|carta de (despido|desahucio)|embaraz\w*|renunci\w*|dijeron que|alegan\w*|i quit|because|no reason|without cause|pregnan\w*|resign\w*|they said)\b/]] },
    { id: 'alquiler', re: /\b(alquil\w*|inquilin\w*|caser[oa]|arrendamiento|la renta|desaloj\w*|deposito|landlord|tenant|lease|my rent|evict\w*)\b/, facts: [
      ['contrato', /\b(contrato|por escrito|escrito|verbal|de palabra|written|lease|verbal)\b/], ['tiempo', DURATION], ['monto', MONEY]] },
    { id: 'familia', re: /\b(divorci\w*|separa\w+|pension aliment\w*|manutencion|custodia|guarda|regimen de visitas|no me deja(n)? ver|ver a (mis|mi|los|nuestros) hij\w*|divorce|custody|child support|alimony)\b/, facts: [
      ['hijos', /\b(hij[oa]s?|nin[oa]s?|menor(es)?|bebe|sin hijos|no tenemos hijos|child(ren)?|kids?|no kids|no children)\b/], ['acuerdo', /\b(mutuo|de acuerdo|no quiere|se niega|no acepta|agree\w*|refus\w*|contested|uncontested)\b/], ['tiempo', DURATION]] },
    { id: 'herencia', re: /\b(herenc\w*|sucesion|testamento|hered\w*|determinacion de herederos|inherit\w*|estate|heirs?)\b|\b(fallec\w*|murio|died|passed away)\b[^.]{0,60}\b(casa|terreno|bienes|cuenta|propiedad|house|property|land)\b/, facts: [
      ['testamento', /\b(testamento|sin testar|no dejo nada escrito|a will|no will|intestate)\b/], ['bienes', /\b(casa|terreno|solar|apartamento|finca|cuenta|vehicul\w*|carro|negocio|bienes|house|land|apartment|account|car|property)\b/], ['herederos', /\b(herman\w*|hij[oa]s?|viud\w*|espos\w*|somos \w+|heirs?|siblings?|brothers?|sisters?|widow\w*)\b/]] },
    { id: 'deuda', re: /\b(me debe\w*|le debo|deuda\w*|le preste|me presto|prestamo|pagare|cobr\w+|no me paga\w*|owes? me|i owe|loan|debt|unpaid)\b/, facts: [
      ['monto', MONEY], ['documento', /\b(pagare|contrato|recibo|factura|cheque|whatsapp|mensajes?|transferencia|por escrito|testigos?|receipt|invoice|check|messages?|in writing|witness\w*)\b/], ['tiempo', new RegExp(DURATION.source + '|' + DATE.source)]] },
    { id: 'accidente', re: /\b(accidente|choque|me choc\w+|choco|atropell\w*|lesion\w*|crash|car accident|hit by|injur\w*)\b/, facts: [
      ['fecha', DATE], ['acta', /\b(acta|policia|digesett|amet|denuncia|police|report)\b/], ['seguro', /\b(segur[oa]s?|aseguradora|poliza|insur\w*)\b/]] },
    { id: 'vehiculo', re: /\b(carro|vehiculo|yipeta|jeepeta|motocicleta|moto|guagua|camion|matricula|marbete|car|vehicle|truck)\b/, facts: [
      ['matricula', /\b(matricula|title|registration)\b.*\b(tengo|tiene|tienen|a mi nombre|in my name|has|have)\b|\b(tengo|tiene|no tengo|no me (da|dan|quiere dar|pasa)|has|have)\b.*\b(matricula|title|registration)\b/], ['monto', MONEY]] },
    { id: 'inmueble', re: /\b(comprar|compre|vender|vendi|compraventa|titulo|deslinde|terreno|solar|apartamento|inmueble|hipoteca|buy(ing)?|sell(ing)?|title|deed|mortgage)\b/, facts: [
      ['titulo', /\b(titulo|certificado de titulo|deslind\w*|no tiene titulo|sin titulo|title|deed)\b/], ['monto', MONEY], ['donde', /\b(en|in)\s+(santo domingo|santiago|punta cana|bavaro|la romana|puerto plata|san cristobal|la vega|higuey|samana|las terrenas|sosua|cabarete|jarabacoa|bonao|moca|bani|azua|barahona|san pedro|san francisco|[a-z]+\s+(norte|este|oeste))\b|\b(provincia|municipio|sector)\b/]] },
    { id: 'empresa', re: /\b(empresa|negocio|srl|eirl|compania|sociedad|constituir|registrar (mi|una|la) marca|mi marca|company|business|llc|trademark|incorporat\w*)\b/, facts: [
      ['actividad', /\b(vend\w*|tienda|restaurant\w*|servicios? de|import\w*|export\w*|construc\w*|tecnolog\w*|software|turis\w*|consultor\w*|transporte|salon|colmado|agric\w*|se dedica\w*|sell\w*|shop|store|services|consult\w*)\b/], ['socios', /\b(soci[oa]s?|yo sol[oa]|unic[oa] duen\w*|con mi (espos\w*|herman\w*|amig\w*)|partners?|alone|by myself|co-?founder)\b/]] },
    { id: 'migracion', re: /\b(residencia|visa|visado|naturaliz\w*|ciudadania|migracion|deport\w*|permiso de trabajo|residency|citizenship|immigration|work permit)\b/, facts: [
      ['nacionalidad', /\b(soy (de|estadounidense|american\w*|haitian\w*|venezolan\w*|colombian\w*|cuban\w*|espanol\w*|canadiense|italian\w*|frances\w*|aleman\w*|rus[oa]|chin[oa])|nacionalidad|i am (from|american|canadian|haitian|venezuelan|british|german|french|italian)|citizen of)\b/], ['estatus', /\b(vencid\w*|turista|irregular|sin papeles|residencia (temporal|permanente)|expired|tourist|overstay\w*|undocumented|temporary|permanent)\b/]] }
  ];
  // Kinds of matter that come from the service the client chose, not from their words: the first things a lawyer
  // in that area asks. They are never detected from text (no `re`); understandAs() reads a story against them.
  var WHO = /\b(empresa|compania|banco|tienda|aseguradora|ars|vecin\w*|ayuntamiento|alcaldia|ministerio|dgii|policia|mi (ex\w*|jefe|socio|casero|inquilino|herman\w*|primo|tio|amig\w*|cliente|proveedor)|el dueno|la duena|contra (el|la|mi|un|una)|company|bank|store|insurer|neighbou?r|landlord|tenant|my (ex|boss|partner|brother|friend|client|supplier)|against)\b/;
  var PROOF = /\b(contrato|recibo|factura|cheque|whatsapp|mensajes?|correos?|fotos?|videos?|testigos?|transferencia|por escrito|pagare|grabacion|receipt|invoice|check|messages?|emails?|photos?|witness\w*|in writing|recording)\b/;
  var COUNTRY = /\b(estados unidos|ee ?uu|usa|nueva york|new york|nueva jersey|new jersey|florida|boston|puerto rico|espana|madrid|italia|alemania|francia|suiza|canada|holanda|paises bajos|belgica|austria|reino unido|inglaterra|venezuela|colombia|haiti|cuba|mexico|panama|chile|argentina|peru|united states|spain|italy|germany|france|switzerland|netherlands|belgium|united kingdom|england|uk|aqui en (rd|republica dominicana)|en (rd|republica dominicana|el pais))\b/;
  var SOON = /\b(urgente|lo antes posible|cuanto antes|esta semana|este mes|la proxima semana|el proximo mes|no hay prisa|sin prisa|no es urgente|asap|urgent|as soon as possible|this (week|month)|next (week|month)|no rush|not urgent)\b/;
  var INTAKE = [
    { id: 'contratos', facts: [['partes', /\b(entre (yo|mi|nosotros|la empresa|mi empresa)|las partes|the parties|between (me|us|my))\b/], ['objeto', /\b(para (vender|comprar|alquilar|prestar|contratar|trabajar|construir|suministr\w*|dar servicios?)|is (for|about) (a|the|selling|buying|renting)|to (sell|buy|rent|lend|hire|build|supply))\b/], ['monto', MONEY], ['plazo', new RegExp(DATE.source + '|' + SOON.source)]] },
    { id: 'reclamos', facts: [['contraparte', WHO], ['fecha', DATE], ['monto', MONEY], ['pruebas', PROOF]] },
    { id: 'pi', facts: [['nombre', /["“«][^"”»]{2,40}["”»]|\b(se llama|llamad[oa]|named|called)\s+\w+/], ['uso', /\b(ya (la|lo) (uso|usamos|vendo|vendemos)|desde (hace|el|19|20)|todavia no|aun no|no (la|lo) he usado|already (use|using|sell)|since (19|20)|not yet)\b/], ['pais', COUNTRY]] },
    { id: 'exterior', facts: [['pais', COUNTRY], ['documento', /\b(acta|cedula|pasaporte|titulo|diploma|certificado|poder|sentencia|antecedentes|licencia|record|birth certificate|passport|degree|power of attorney|judgment|license)\b/], ['plazo', new RegExp(DATE.source + '|' + SOON.source)]] },
    { id: 'inversion', facts: [['monto', MONEY], ['pais', COUNTRY], ['plazo', new RegExp(DATE.source + '|' + SOON.source)]] },
    { id: 'operar', facts: [['empresa', /\b(srl|sas|eirl|rnc|mi empresa se llama|nuestra empresa se llama|my company is|llc|inc)\b/], ['plazo', new RegExp(DATE.source + '|' + SOON.source)]] }
  ];
  var KINDS = {}; TOPICS.concat(INTAKE).forEach(function (tp) { KINDS[tp.id] = tp; });
  function factsOf(topic) { return KINDS[topic] ? KINDS[topic].facts.map(function (f) { return f[0]; }) : []; }

  // ---- 1c. The actual values ------------------------------------------------------------------------
  // Not only "a duration was mentioned" but which one: 8 years, RD$45,000, yesterday. All arithmetic, no guessing:
  // a value is returned only when the words give it.
  var NUMW = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15, veinte: 20, treinta: 30, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, a: 1, an: 1 };
  var MONTHS = { enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7, agosto: 8, septiembre: 9, setiembre: 9, octubre: 10, noviembre: 11, diciembre: 12, january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12 };
  var UNIT = function (u) { return /^(an|year)/.test(u) ? 365 : /^(mes|month)/.test(u) ? 30 : /^(sem|week)/.test(u) ? 7 : 1; };
  var NW = Object.keys(NUMW).join('|');
  var num = function (s) { return NUMW[s] !== undefined ? NUMW[s] : parseFloat(s); };
  var iso = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  function amount(t) {
    // "45,000 pesos", "rd$ 45.000", "45 mil", "1.5 millones", "us$2,000"
    var re = /(rd|us)?\$\s*(\d[\d.,]*)\s*(mil\b|millon\w*|thousand|million)?|(\d[\d.,]*)\s*(mil\b|millon\w*|thousand|million)\s*(de\s+)?(pesos|dolares|dollars)?|(\d[\d.,]*)\s*(pesos|dolares|dollars)|\b(\d{1,3}(?:[.,]\d{3})+|\d{4,7})\b(?!\s*(anos?|years?))/g, m;
    while ((m = re.exec(t))) {
      var d0 = m[2] || m[4] || m[8] || m[10];
      if (m[10] && (/^(19|20)\d\d$/.test(d0) || /[\/-]$/.test(t.slice(0, m.index)))) continue;   // a year or part of a date, not a sum
      break;
    }
    if (!m) return null;
    var digits = m[2] || m[4] || m[8] || m[10], mult = m[3] || m[5] || '';
    // 45,000 and 45.000 are thousands; 1.5 or 1,5 before "millones" is a decimal
    var n = /[.,]\d{3}(\D|$)/.test(digits) ? parseFloat(digits.replace(/[.,]/g, '')) : parseFloat(digits.replace(',', '.'));
    if (/^(mil$|thousand)/.test(mult)) n *= 1e3; else if (mult) n *= 1e6;
    var usd = m[1] === 'us' || /dolares|dollars/.test(m[0]);
    return isFinite(n) && n > 0 ? { n: Math.round(n), cur: usd ? 'USD' : 'DOP' } : null;
  }
  function span(t) {
    // "8 años", "tres meses", "año y medio" is left alone. "hace 2 semanas" is a date, not a length of time.
    var re = new RegExp('(hace\\s+|\\b)(\\d+(?:[.,]\\d+)?|' + NW + ')\\s+(anos?|meses|mes|semanas?|dias?|years?|months?|weeks?|days?)\\b(\\s+ago)?', 'g'), m;
    while ((m = re.exec(t))) {
      if (/^hace/.test(m[1]) || m[4]) continue;
      var n = num(m[2]), days = n * UNIT(m[3]);
      if (n > 0) return { n: n, unit: /^(an|year)/.test(m[3]) ? 'y' : /^(mes|month)/.test(m[3]) ? 'm' : /^(sem|week)/.test(m[3]) ? 'w' : 'd', days: Math.round(days) };
    }
    return null;
  }
  function when(t, now) {
    var d = new Date(now), y = d.getFullYear(), m, mk = function (yy, mm, dd) { var x = new Date(yy, mm - 1, dd); return x.getMonth() === mm - 1 && x <= d ? x : (x.getMonth() === mm - 1 && new Date(yy - 1, mm - 1, dd)); };
    var back = function (days) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() - days); };
    if ((m = /\b(\d{1,2})\s*de\s*(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)(\s*(de|del)?\s*((19|20)\d{2}))?/.exec(t))) { var a = m[5] ? new Date(+m[5], MONTHS[m[2]] - 1, +m[1]) : mk(y, MONTHS[m[2]], +m[1]); return a ? iso(a) : null; }
    if ((m = /\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2})(,?\s*((19|20)\d{2}))?/.exec(t))) { var b = m[4] ? new Date(+m[4], MONTHS[m[1]] - 1, +m[2]) : mk(y, MONTHS[m[1]], +m[2]); return b ? iso(b) : null; }
    if ((m = /\b(\d{1,2})[\/-](\d{1,2})[\/-]((19|20)?\d{2})\b/.exec(t))) { var yy = +m[3] < 100 ? 2000 + +m[3] : +m[3]; var c = new Date(yy, +m[2] - 1, +m[1]); return +m[2] <= 12 && +m[1] <= 31 && c.getMonth() === +m[2] - 1 ? iso(c) : null; }   // day first, as written here
    if (/\b(anteayer)\b/.test(t)) return iso(back(2));
    if (/\b(ayer|anoche|yesterday|last night)\b/.test(t)) return iso(back(1));
    if (/\b(hoy|today|esta manana|this morning)\b/.test(t)) return iso(back(0));
    if ((m = new RegExp('\\bhace\\s+(\\d+|' + NW + ')\\s+(dias?|semanas?|meses|mes|anos?)').exec(t))) return iso(back(num(m[1]) * UNIT(m[2])));
    if ((m = new RegExp('\\b(\\d+|' + NW + ')\\s+(days?|weeks?|months?|years?)\\s+ago').exec(t))) return iso(back(num(m[1]) * UNIT(m[2])));
    if (/\b(la semana pasada|last week)\b/.test(t)) return iso(back(7));
    if (/\b(el mes pasado|last month)\b/.test(t)) return iso(back(30));
    return null;
  }
  function values(text, now) {
    var t = norm(text), out = {}, a = amount(t), s = span(t), w = when(t, now === undefined ? Date.now() : now);
    if (a) out.money = a; if (s) out.span = s; if (w) out.date = w;
    if (/\b(renunci\w*|resign\w*|i quit)\b/.test(t)) out.quit = true;
    return out;
  }

  // given: facts the person has already answered in conversation ("¿tienen hijos?" - "no"), which count as known
  // even though the words alone would not show it.
  function understand(text, given, now) {
    var t = norm(text), topic = null, at = Infinity;
    TOPICS.forEach(function (tp) { var m = tp.re.exec(t); if (m && (tp.id === 'violencia' || m.index < at) && !(topic && topic.id === 'violencia')) { topic = tp; at = m.index; } });
    var known = [], missing = [];
    if (topic && topic.id === 'inmueble' && KINDS.vehiculo.re.test(t)) topic = KINDS.vehiculo;
    // "a motorbike hit me": a crash, not a beating; with a person in it ("in the car he hit me") it stays violence
    if (topic && topic.id === 'violencia' && /\b(car|truck|bus|motorbike|motorcycle|scooter|moto|driver|taxi|jeep|van)\b[^.]{0,25} hits? me\b/.test(t) && !/\b(he|she|they|husband|wife|boyfriend|girlfriend|partner|ex|father|mother|dad|mom|step\w+|brother|sister|son|uncle|cousin|boss|man|guy)\b/.test(t)) topic = KINDS.accidente;
    // "la empresa" / "the company" next to work words is the person's employer, not a business they run
    if (topic && topic.id === 'empresa' && KINDS.trabajo.re.test(t) && /\b(la|the) (empresa|compania|company)\b/.test(t)) topic = KINDS.trabajo;
    if (topic) topic.facts.forEach(function (f) { (f[1].test(t) || (given && given.indexOf(f[0]) >= 0) ? known : missing).push(f[0]); });
    return { topic: topic ? topic.id : null, known: known, missing: missing, deadline: DEADLINE.test(t), money: MONEY.test(t), date: DATE.test(t), values: values(text, now), complete: !!topic && topic.facts.length > 0 && !missing.length };
  }

  // The story read against one kind of matter, chosen by the service: which of its facts the words already give.
  // Do the words name this kind of matter anywhere (not only first)?
  function mentions(text, topic) { var tp = KINDS[topic]; return !!(tp && tp.re && tp.re.test(norm(text))); }
  function understandAs(text, topic, given, now) {
    var t = norm(text), tp = KINDS[topic], known = [], missing = [];
    if (tp) tp.facts.forEach(function (f) { f[1].lastIndex = 0; (f[1].test(t) || (given && given.indexOf(f[0]) >= 0) ? known : missing).push(f[0]); });
    return { topic: tp ? topic : null, known: known, missing: missing, values: values(text, now), deadline: DEADLINE.test(t) };
  }

  // ---- 1c'. Reading an answer to one question ----------------------------------------------------------
  // What a short answer gives for the fact that was asked, and whether it really answers it. A figure was asked
  // and none came: Leo asks once more, with an example. "No sé" is a real answer and is kept as one. Anything
  // else in the answer that settles a later question (a sum, a length of time, a date) is filed too, so he does
  // not ask for it again.
  var UNKNOWN = /^\s*(no\s*(lo\s*)?se\b|nose\b|ni idea|no estoy segur\w*|desconozco|no recuerdo|no me acuerdo|no tengo idea|i (do not|don't|dont) know|not sure|no idea|i (do not|don't|dont) remember)/;
  var NONE = /^\s*(no|nada|ninguno|ninguna|none|no hay|no tengo|no tiene|nope|no es (de|por) dinero|it is not about money)\s*[.!]?\s*$/;
  var YES = /^\s*(si|claro|correcto|asi es|yes|yeah|yep|sure)\b/;
  var KIND = { salario: 'money', monto: 'money', tiempo: 'span', fecha: 'date', plazo: 'when' };
  var fmtMoney = function (a) { return (a.cur === 'USD' ? 'US$' : 'RD$') + String(a.n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var fmtSpan = function (s, en) { var un = { y: ['año', 'year'], m: ['mes', 'month'], w: ['semana', 'week'], d: ['día', 'day'] }[s.unit][en ? 1 : 0]; return s.n + ' ' + un + (s.n === 1 ? '' : (un === 'mes' ? 'es' : 's')); };
  var fmtDate = function (d) { return d.split('-').reverse().join('/'); };
  function readAnswer(topic, fact, text, now) {
    var raw = String(text || '').replace(/\s+/g, ' ').trim(), t = norm(raw), v = values(raw, now), kind = KIND[fact], out = { value: raw, extra: {}, retry: null, unknown: false };
    if (!raw) { out.retry = 'empty'; return out; }
    if (UNKNOWN.test(t)) { out.unknown = true; out.value = 'No lo sabe (' + raw + ')'; return out; }
    var bare = raw.replace(/[\s.,$]|rd|us|pesos|dolares|dollars|mil/gi, '').length <= 6;   // little more than a figure
    if (kind === 'money') {
      if (v.money) { if (bare) out.value = fmtMoney(v.money); }
      else if (!NONE.test(t)) out.retry = 'money';
    } else if (kind === 'span') {
      if (v.span) { if (bare || raw.length < 14) out.value = fmtSpan(v.span); }
      else if (!v.date && !/\b(19|20)\d{2}\b/.test(t) && !/\b(desde|since|hace|ago)\b/.test(t)) out.retry = /^\d+$/.test(raw) ? 'unit' : 'span';
    } else if (kind === 'date') {
      if (v.date) { if (raw.length < 24) out.value = fmtDate(v.date) + (raw.length > 10 ? ' (' + raw + ')' : ''); }
      else if (!/\b(sigue pasando|still going on)\b/.test(t) && !/\b(19|20)\d{2}\b/.test(t) && !/\b(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre|january|february|march|april|may|june|july|august|september|october|november|december)\b/.test(t)) out.retry = 'date';
    } else if (YES.test(t) && raw.length <= 3) out.value = 'Sí';
    else if (NONE.test(t) && raw.length <= 3) out.value = 'No';
    // The rest of the same kind of matter: a later question this answer already settles.
    var tp = KINDS[topic];
    if (tp) tp.facts.forEach(function (f) {
      var k = f[0], kk = KIND[k];
      if (k === fact || !kk) return;
      if (kk === 'money' && v.money && KIND[fact] !== 'money') out.extra[k] = fmtMoney(v.money);
      else if (kk === 'span' && v.span && KIND[fact] !== 'span') out.extra[k] = fmtSpan(v.span);
      else if ((kk === 'date' || kk === 'when') && v.date && KIND[fact] !== 'date' && KIND[fact] !== 'span') out.extra[k] = fmtDate(v.date);
    });
    return out;
  }

  // ---- 1f. The world of a case -------------------------------------------------------------------------
  // From the client's own words: who is involved, where, what happened when (and what is coming), and every sum
  // with what it is for. Only what the words say: nothing is guessed, and each item keeps the words it came from
  // so the lawyer can check it.
  var PROVINCES = ['santo domingo este', 'santo domingo norte', 'santo domingo oeste', 'distrito nacional', 'santo domingo', 'santiago', 'la vega', 'puerto plata', 'punta cana', 'bavaro', 'la romana', 'san pedro de macoris', 'san cristobal', 'higuey', 'samana', 'las terrenas', 'sosua', 'cabarete', 'jarabacoa', 'constanza', 'bonao', 'moca', 'bani', 'azua', 'barahona', 'san francisco de macoris', 'san juan', 'mao', 'monte cristi', 'dajabon', 'nagua', 'cotui', 'hato mayor', 'el seibo', 'monte plata', 'pedernales', 'neiba', 'ocoa', 'salcedo', 'boca chica', 'juan dolio', 'villa altagracia', 'haina', 'los alcarrizos', 'pedro brand', 'la altagracia', 'duarte', 'espaillat', 'peravia', 'valverde', 'sanchez ramirez', 'monsenor nouel'];
  var BANKS = ['banco popular', 'popular', 'banreservas', 'banco de reservas', 'bhd', 'scotiabank', 'banco santa cruz', 'banco promerica', 'banesco', 'banco lopez de haro', 'banco caribe', 'banco bdi', 'banco vimenca', 'asociacion popular', 'asociacion cibao', 'alaver', 'apap'];
  var ROLES = [
    ['employer', /\b(mi (jefe|jefa|patron\w*|empleador\w*|supervisor\w*)|la empresa (donde|en que|para la que) trabaj\w*|trabaj\w*\s[^.]{0,30}\b(en|para) (la|el|una|un) (empresa|compania|hotel|tienda|fabrica|banco|colmado|restaurante|zona franca|oficina)|my (boss|employer|manager)|worked (at|for) (a|the) (company|hotel|store|factory|bank))\b/],
    ['landlord', /\b(el (casero|dueno del apartamento|propietario)|la (casera|duena del apartamento|propietaria)|mi (casero|casera)|my landlord)\b/],
    ['tenant', /\b(mi inquilin[oa]|el inquilin[oa]|la inquilina|my tenant|the tenant)\b/],
    ['ex', /\b(mi ex\w*|el padre de mis hij\w*|la madre de mis hij\w*|el padre de mi hij[oa]|la madre de mi hij[oa]|my ex|my former (husband|wife|partner))\b/],
    ['spouse', /\b(mi (espos[oa]|marido|mujer|pareja|concubin[oa])|my (husband|wife|partner|spouse))\b/],
    ['deceased', /\b(mi (padre|madre|papa|mama|abuel[oa]|espos[oa]|herman[oa]|ti[oa]|hij[oa]) (fallecio|murio|fallecid[oa])|(fallecio|murio) mi (padre|madre|papa|mama|abuel[oa]|espos[oa]|herman[oa]|ti[oa]|hij[oa])|my (father|mother|dad|mom|grandmother|grandfather|husband|wife|brother|sister) (died|passed away))\b/],
    ['debtor', /\b(me debe\w*|no me (ha )?pag\w*|owes me)\b/],
    ['insurer', /\b(la (aseguradora|ars)|el seguro|my insur\w*|the insur\w*)\b/],
    ['bank', null],
    ['state', /\b(dgii|tss|jce|migracion|ayuntamiento|alcaldia|ministerio( de \w+)?|procuraduria|fiscalia|policia|amet|digesett|tribunal|juzgado|the (police|court|government))\b/]
  ];
  var ROLE_NAME = { employer: ['el empleador', 'the employer', 'der Arbeitgeber'], landlord: ['el propietario', 'the landlord', 'der Vermieter'], tenant: ['el inquilino', 'the tenant', 'der Mieter'], ex: ['la expareja', 'the former partner', 'der frühere Partner'], spouse: ['el cónyuge o pareja', 'the spouse or partner', 'der Ehegatte oder Partner'], deceased: ['la persona fallecida', 'the deceased', 'die verstorbene Person'], debtor: ['quien debe', 'the debtor', 'der Schuldner'], insurer: ['la aseguradora', 'the insurer', 'die Versicherung'], bank: ['el banco', 'the bank', 'die Bank'], state: ['una entidad pública', 'a public body', 'eine Behörde'] };
  var WORDN = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
  // What a sum is for, from the words just before or after it.
  var PURPOSE = [
    ['salario', /(salario|sueldo|ganaba|gano|me pagaban|cobraba|salary|earn\w*|al mes|mensual\w*|quincena\w*|monthly|a month)/],
    ['alquiler', /(alquiler|renta|mensualidad|rent)/],
    ['deposito', /(deposito|deposit)/],
    ['deuda', /(debe|deuda|prest\w*|pagare|owes?|loan|debt)/],
    ['precio', /(precio|vend\w*|compr\w*|cost\w*|valor|price|sell\w*|bought|buy)/],
    ['pension', /(pension|manutencion|support)/],
    ['dano', /(dano|perdida|gastos medicos|reparacion|damage|repair|medical)/]
  ];
  var PURPOSE_NAME = { salario: ['salario', 'salary', 'Gehalt'], alquiler: ['alquiler', 'rent', 'Miete'], deposito: ['depósito', 'deposit', 'Kaution'], deuda: ['deuda o préstamo', 'debt or loan', 'Schuld oder Darlehen'], precio: ['precio', 'price', 'Preis'], pension: ['pensión', 'support', 'Unterhalt'], dano: ['daños o gastos', 'damage or costs', 'Schäden oder Kosten'] };
  // A date ahead of today only counts with words that look forward: a hearing, a deadline, "tengo hasta".
  var AHEAD = /(audiencia|vence|vencimiento|plazo|tengo hasta|hasta el|cita|citacion|me citan|juicio|desalojo|lanzamiento|subasta|proxim\w*|el que viene|hearing|deadline|due|court|until|next|appointment|eviction|auction)/;
  var EVENT = [
    ['despido', /(despid\w*|me botaron|me cancelaron(?! (el|la|mi|un|una|los|las|mis) (vuelos?|boletos?|viaje|reserva\w*|hotel|cita|visa|tarjeta|cuenta|seguro|poliza|pedido|evento|servicio))|desahuc\w*|fired|laid off|let go)/], ['renuncia', /(renunci\w*|resign\w*|quit)/],
    ['inicio', /(empece|entre a trabajar|comence|started|began|desde)/], ['fallecimiento', /(fallec\w*|murio|died|passed away)/],
    ['accidente', /(accidente|choque|choc\w*|atropell\w*|crash)/], ['audiencia', /(audiencia|juicio|hearing|trial|court)/],
    ['vencimiento', /(vence|vencimiento|plazo|tengo hasta|deadline|expir\w*|due)/], ['notificacion', /(notific\w*|alguacil|acto|intimacion|citacion|me citan|summons|served)/],
    ['firma', /(firm\w*|sign\w*)/], ['pago', /(pag\w*|transfer\w*|paid)/], ['desalojo', /(desaloj\w*|lanzamiento|evict\w*)/], ['compra', /(compr\w*|bought)/], ['venta', /(vend\w*|sold)/]
  ];
  var EVENT_NAME = { despido: ['despido', 'dismissal', 'Kündigung'], renuncia: ['renuncia', 'resignation', 'Eigenkündigung'], inicio: ['inicio', 'start', 'Beginn'], fallecimiento: ['fallecimiento', 'death', 'Todesfall'], accidente: ['accidente', 'accident', 'Unfall'], audiencia: ['audiencia', 'hearing', 'Gerichtstermin'], vencimiento: ['vencimiento o plazo', 'deadline', 'Frist'], notificacion: ['notificación', 'notice served', 'Zustellung'], firma: ['firma', 'signing', 'Unterzeichnung'], pago: ['pago', 'payment', 'Zahlung'], desalojo: ['desalojo', 'eviction', 'Räumung'], compra: ['compra', 'purchase', 'Kauf'], venta: ['venta', 'sale', 'Verkauf'] };
  var MONTH_RE = '(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)';
  var EN_MONTH_RE = '(january|february|march|april|may|june|july|august|september|october|november|december)';
  function sentences(t) { return t.split(/[.;!?\n]+|,\s+(?=(y |pero |luego |despues |and |but |then ))/).filter(function (x) { return x && x.trim().length > 2; }); }
  // Every date in one sentence, ahead or behind, with the event the sentence names.
  function datesIn(sent, now) {
    var out = [], d = new Date(now), m, re, ahead = false;
    // the words just before a date say whether it is behind or ahead ("me despidieron el 1 de...", "audiencia el 20 de...")
    var prev = 0, look = function (at) { ahead = AHEAD.test(sent.slice(Math.max(prev, at - 70), at)); return at; };
    var pick = function (mm, dd, yy) {
      if (yy) { var x = new Date(yy, mm - 1, dd); return x.getMonth() === mm - 1 ? x : null; }
      var past = new Date(d.getFullYear(), mm - 1, dd), next = past;
      if (past > d) past = new Date(d.getFullYear() - 1, mm - 1, dd); else next = new Date(d.getFullYear() + 1, mm - 1, dd);
      var same = new Date(d.getFullYear(), mm - 1, dd);
      return ahead ? (same >= new Date(d.getFullYear(), d.getMonth(), d.getDate()) ? same : next) : past;
    };
    re = new RegExp('\\b(\\d{1,2})\\s*de\\s*' + MONTH_RE + '(\\s*(de|del)?\\s*((19|20)\\d{2}))?', 'g');
    while ((m = re.exec(sent))) { look(m.index); var a = pick(MONTHS[m[2]], +m[1], m[5] ? +m[5] : 0); if (a) out.push({ dt: a, at: m.index }); prev = m.index + m[0].length; }
    re = new RegExp('\\b' + EN_MONTH_RE + '\\s+(\\d{1,2})(,?\\s*((19|20)\\d{2}))?', 'g');
    while ((m = re.exec(sent))) { look(m.index); var e = pick(MONTHS[m[1]], +m[2], m[4] ? +m[4] : 0); if (e) out.push({ dt: e, at: m.index }); prev = m.index + m[0].length; }
    re = /\b(\d{1,2})[\/-](\d{1,2})[\/-]((19|20)?\d{2})\b/g;
    while ((m = re.exec(sent))) { var yy = +m[3] < 100 ? 2000 + +m[3] : +m[3], c = new Date(yy, +m[2] - 1, +m[1]); if (+m[2] <= 12 && c.getMonth() === +m[2] - 1) out.push({ dt: c, at: m.index }); }
    if (!out.length) { var w = when(sent, now); if (w) out.push({ dt: new Date(w + 'T12:00:00'), at: sent.length }); }
    if (!out.length && (m = /\b(pasado manana)\b/.exec(sent))) out.push({ dt: new Date(d.getFullYear(), d.getMonth(), d.getDate() + 2), at: m.index });
    if (!out.length && (m = /\b(manana|tomorrow)\b/.exec(sent))) out.push({ dt: new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1), at: m.index });
    if (!out.length && (m = new RegExp('\\b(en|dentro de|in)\\s+(\\d+|' + NW + ')\\s+(dias?|semanas?|days?|weeks?)').exec(sent))) out.push({ dt: new Date(d.getFullYear(), d.getMonth(), d.getDate() + num(m[2]) * UNIT(m[3])), at: m.index });
    return out;
  }
  // Of a list of [name, pattern], the one whose words sit closest to position `at` in the sentence (before it, or
  // just after `end`), within `span` letters.
  function nearest(list, sent, at, span, end) {
    var best = null, dist = Infinity;
    list.forEach(function (row) {
      var re = new RegExp(row[1].source, 'g'), m;
      while ((m = re.exec(sent))) {
        var e = m.index + m[0].length, dd = e <= at ? at - e : end !== undefined && m.index >= end ? (m.index - end) + 5 : Infinity;
        if (dd <= span && dd < dist) { dist = dd; best = row[0]; }
        if (m.index === re.lastIndex) re.lastIndex++;
      }
    });
    return best;
  }
  function worldOf(text, now) {
    now = now === undefined ? Date.now() : now;
    var t = norm(text), today = new Date(now), world = { people: [], places: [], orgs: [], children: null, amounts: [], events: [], ahead: [] };
    ROLES.forEach(function (r) { if (r[1] && r[1].test(t)) world.people.push(r[0]); });
    BANKS.forEach(function (bk) { if (new RegExp('\\b' + bk + '\\b').test(t) && world.orgs.indexOf(bk) < 0 && !world.orgs.some(function (o) { return o.indexOf(bk) >= 0; })) world.orgs.push(bk); });
    if (world.orgs.length && world.people.indexOf('bank') < 0) world.people.push('bank');
    var raw = String(text || '');
    // Company names keep the client's own spelling: capitalised words after "empresa", or a name ending in SRL...
    var rm, rre = /\b([A-ZÁÉÍÓÚÑ][\wÁÉÍÓÚÑáéíóúñ&]*(?:\s+[A-ZÁÉÍÓÚÑ][\wÁÉÍÓÚÑáéíóúñ&]*)*\s+(?:S\.?R\.?L\.?|SRL|S\.?A\.?S\.?|SAS|EIRL|S\.?A\.|Inc\.?|LLC))(?![\w])/g;
    while ((rm = rre.exec(raw))) if (world.orgs.indexOf(rm[1]) < 0) world.orgs.push(rm[1]);
    rre = /\b(?:empresa|compañía|compania|tienda|hotel|restaurante|colmado|company)\s+([A-ZÁÉÍÓÚÑ][\wÁÉÍÓÚÑáéíóúñ&]+(?:\s+[A-ZÁÉÍÓÚÑ][\wÁÉÍÓÚÑáéíóúñ&]+){0,3})/g;
    while ((rm = rre.exec(raw))) if (!world.orgs.some(function (o) { return o.indexOf(rm[1]) >= 0; })) world.orgs.push(rm[1]);
    PROVINCES.forEach(function (pl) { if (new RegExp('\\b' + pl + '\\b').test(t) && !world.places.some(function (x) { return x.indexOf(pl) >= 0; })) world.places.push(pl); });
    var ch = new RegExp('\\b(\\d+|' + Object.keys(WORDN).join('|') + ')\\s+(hij[oa]s?|nin[oa]s?|menores|children|kids|sons?|daughters?)\\b').exec(t);
    if (ch) world.children = WORDN[ch[1]] || +ch[1];
    else if (/\b(sin hijos|no tenemos hijos|no tengo hijos|no kids|no children)\b/.test(t)) world.children = 0;
    else if (/\b(mi hij[oa]|my (son|daughter|child))\b/.test(t)) world.children = 1;
    var seenAmt = {};
    sentences(t).forEach(function (sent) {
      // every sum, with what it is for
      var re = /(rd|us)?\$\s*\d[\d.,]*\s*(mil\b|millon\w*|thousand|million)?|\d[\d.,]*\s*(mil\b|millon\w*|thousand|million)\s*(de\s+)?(pesos|dolares|dollars)?|\d[\d.,]*\s*(pesos|dolares|dollars)|\b\d{1,3}(?:[.,]\d{3})+\b/g, a;
      while ((a = re.exec(sent))) {
        var amt = amount(a[0]);
        if (!amt) continue;
        var what = nearest(PURPOSE, sent, a.index, 40, a.index + a[0].length);
        var k = amt.n + amt.cur + what;
        if (!seenAmt[k]) { seenAmt[k] = 1; world.amounts.push({ n: amt.n, cur: amt.cur, what: what }); }
      }
      // what happened, or is coming, and when
      var ds = datesIn(sent, now);
      if (!ds.length) return;
      ds.forEach(function (one) {
        var dt = one.dt, date = iso(dt), future = dt > today, ev = nearest(EVENT, sent, one.at, 60);
        if (world.events.some(function (x) { return x.date === date && x.what === ev; })) return;
        var item = { date: date, what: ev, future: future, days: Math.round((new Date(date + 'T12:00:00') - new Date(iso(today) + 'T12:00:00')) / 864e5) };
        world.events.push(item);
        if (future) world.ahead.push(item);
      });
    });
    world.events.sort(function (x, y) { return x.date < y.date ? -1 : 1; });
    world.ahead.sort(function (x, y) { return x.date < y.date ? -1 : 1; });
    return world;
  }
  // Where the client's story and their answers disagree, for the lawyer to check. Sums more than 20% apart,
  // lengths of time more than a fifth apart, dates more than a week apart.
  function conflicts(storyText, answers, now) {
    var sv = values(storyText, now), out = [];
    Object.keys(answers || {}).forEach(function (k) {
      var av = values(answers[k], now);
      if ((k === 'salario' || k === 'monto') && sv.money && av.money && sv.money.cur === av.money.cur && Math.abs(sv.money.n - av.money.n) > 0.2 * Math.max(sv.money.n, av.money.n)) out.push({ key: k, story: fmtMoney(sv.money), answer: fmtMoney(av.money) });
      if (k === 'tiempo' && sv.span && av.span && Math.abs(sv.span.days - av.span.days) > 0.2 * Math.max(sv.span.days, av.span.days)) out.push({ key: k, story: fmtSpan(sv.span), answer: fmtSpan(av.span) });
      if (k === 'fecha' && sv.date && av.date && Math.abs(Date.parse(sv.date) - Date.parse(av.date)) > 7 * 864e5) out.push({ key: k, story: fmtDate(sv.date), answer: fmtDate(av.date) });
    });
    return out;
  }

  // ---- 1d. Saying back what he understood -----------------------------------------------------------
  var TOPIC_NAME = { trabajo: ['un asunto de trabajo', 'a work matter', 'eine Arbeitsangelegenheit'], alquiler: ['un alquiler', 'a rental', 'ein Mietverhältnis'], familia: ['un asunto de familia', 'a family matter', 'eine Familienangelegenheit'], herencia: ['una herencia', 'an inheritance', 'ein Erbe'], deuda: ['una deuda', 'a debt', 'eine Schuld'], accidente: ['un accidente', 'an accident', 'ein Unfall'], inmueble: ['un inmueble', 'a property', 'eine Immobilie'], vehiculo: ['un vehículo', 'a vehicle', 'ein Fahrzeug'], empresa: ['una empresa o marca', 'a company or brand', 'ein Unternehmen oder eine Marke'], migracion: ['un trámite migratorio', 'an immigration matter', 'eine Einwanderungsangelegenheit'], violencia: ['una situación de violencia', 'a situation of violence', 'eine Gewaltsituation'] };
  var money = function (a) { return (a.cur === 'USD' ? 'US$' : 'RD$') + String(a.n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  // lang: 'es', 'en' or 'de' (true still means English, false Spanish)
  function describe(u, lang) {
    if (!u || !u.topic) return '';
    var i = lang === 'de' ? 2 : lang === true || lang === 'en' ? 1 : 0, v = u.values || {}, bits = TOPIC_NAME[u.topic] ? [TOPIC_NAME[u.topic][i]] : [];
    if (v.span) {
      var one = v.span.n === 1;
      var un = i === 2 ? { y: ['Jahr', 'Jahre'], m: ['Monat', 'Monate'], w: ['Woche', 'Wochen'], d: ['Tag', 'Tage'] }[v.span.unit][one ? 0 : 1]
        : { y: ['año', 'year'], m: ['mes', 'month'], w: ['semana', 'week'], d: ['día', 'day'] }[v.span.unit][i];
      bits.push(v.span.n + ' ' + un + (one || i === 2 ? '' : (un === 'mes' ? 'es' : 's')));
    }
    if (v.money) bits.push(money(v.money));
    if (v.date) bits.push(['fecha ', 'date ', 'Datum '][i] + v.date.split('-').reverse().join('/'));
    if (u.deadline) bits.push(['hay un plazo o una audiencia', 'there is a deadline or hearing', 'es gibt eine Frist oder einen Gerichtstermin'][i]);
    return bits.join(' · ');
  }
  // For a work matter with a salary, a length of service and an end date, the firm's own calculator can already
  // give an estimate. Returns its address with the numbers filled in, or null.
  function calculator(u) {
    var v = u && u.values;
    if (!u || u.topic !== 'trabajo' || !v || !v.money || !v.span || !v.date || v.money.cur !== 'DOP' || v.span.days < 90) return null;
    var end = new Date(v.date + 'T12:00:00'), start = new Date(end);
    if (v.span.unit === 'y') start.setFullYear(end.getFullYear() - Math.floor(v.span.n), end.getMonth() - Math.round((v.span.n % 1) * 12));
    else if (v.span.unit === 'm') start.setMonth(end.getMonth() - Math.round(v.span.n));
    else start.setDate(end.getDate() - v.span.days);
    return '/herramientas/prestaciones-laborales?salario=' + v.money.n + '&inicio=' + iso(start) + '&fin=' + v.date + '&causa=' + (v.quit ? 'renuncia' : 'desahucio');
  }

  // ---- 1e. Finding an answer the firm has already written ----------------------------------------------
  // docs: [{ q, a, ... }]. Scores each by the rare words it shares with the question (words in the stored
  // question count double) and returns the best one only when most of what was asked is covered.
  var STOPW = {}; 'que cual cuales tener tenga tenemos significa significan significado quiere decir mean means meaning para por con sin los las una uno unos unas del al es son esta estan este esto esa ese eso hay puedo puede pueden tengo tiene tienen debo debe hace hacer hago ser mi mis su sus me se le lo la el en de y o a si no mas muy ya pero porque sobre entre desde hasta tambien necesito quiero quisiera saber usted ustedes the a an and or of to in on for with is are do does can i my me you your it this that what which if not be have has need want know about'.split(' ').forEach(function (w) { STOPW[w] = 1; });
  var stem = function (w) { if (w.length > 4) w = w.replace(/(es|s)$/, ''); return w.length > 6 ? w.slice(0, 6) : w.length > 4 ? w.replace(/[ao]$/, '') : w; };
  // Words that ask the same thing are read as one: "¿cuánto cobran?" finds "¿cuánto cuesta?"
  var SYN = {};
  [['cuesta', 'cuestan costo costos cobran cobra cobrar cobrarian cobrarme cobrais precio precios vale valen tarifa tarifas honorarios cost costs price prices fee fees charge charges'],
    ['tarda', 'tardan demora demoran dura duran duracion tardaria demoraria takes'],
    ['despido', 'despidieron despidio despedido despedida despedir despiden botaron boto botado botada botan echaron fired dismissed dismissal'],
    ['ubicacion', 'ubicados ubicadas ubicado ubicada direccion localizados quedan located location address'],
    ['contacto', 'contactar contactarlos contactarles comunicarme comunicar comunico escribirles llamarles contact reach'],
    ['abogado', 'abogada abogados abogadas licenciado licenciada lawyer lawyers attorney attorneys'],
    ['empresa', 'compania companias sociedad sociedades negocio negocios company companies business businesses'],
    ['hijos', 'hijo hija hijas ninos ninas nino nina menores children child kids kid'],
    ['pago', 'pagar pagos pague pagan pagamos payment payments pay paying'],
    ['fallece', 'muero muera mueren morir fallezca murio fallecio fallecido fallecida fallecer fallecen muere muerto muerta died dies dead deceased'],
    ['herencia', 'herencias heredar herederos heredero heredera heredo herede hereditaria inheritance inherit inherited heirs heir'],
    ['empleador', 'jefe patron patrono empleadores employer boss'],
    ['alquiler', 'alquileres renta arrendamiento alquilar alquilo rent renting lease'],
    ['propietario', 'propietaria dueno duena casero casera landlord owner'],
    ['inquilino', 'inquilina inquilinos tenant tenants'],
    ['alimentaria', 'alimenticia alimentos alimentaria manutencion'],
    ['pedir', 'pide pido piden pida solicitar solicito solicita'],
    ['toca', 'tocan toco tocaria corresponde corresponden correspondo'],
    ['renovar', 'renuevo renueva renuevan renovacion renew renewal'],
    ['sacar', 'saco saca sacarlo sacarla obtener obtengo conseguir consigo get obtain'],
    ['divorcio', 'divorciarme divorciarse divorciar divorciarnos divorce divorced'],
    ['reclamar', 'reclamo reclamos reclama reclamacion reclamaciones demandar demandarlo demandarla demandarle demandas demanda claim sue'],
    ['oficina', 'bufete despacho office'],
    ['expulsion', 'deportar deportan deporten deportado deportada deportados deportacion deport deported deportation'],   // not deporte (sport), which starts the same
    ['casa', 'apartamento vivienda hogar propiedad propiedades inmueble inmuebles home house apartment property']
  ].forEach(function (g) { g[1].split(' ').forEach(function (w) { SYN[w] = g[0]; }); });
  var bare = function (w) { return SYN[w] ? w : w.replace(/^(\w{3,}(ar|er|ir))(le|les|lo|la|los|las|me|se|nos)$/, '$1'); };
  // "¿y si no tengo cédula?" is about not having it: it reads as "falta", like "me falta un papel"
  var terms = function (text) { return norm(text).replace(/\b(no (tengo|tiene|tienen|tenemos|cuento con)|me faltan?|le faltan?|i (do not|don't|dont) have)\b/g, ' falta ').split(/[^a-z0-9]+/).filter(function (w) { return w.length > 2 && !STOPW[w]; }).map(function (w) { w = bare(w); return stem(SYN[w] || w); }); };
  // Words that say what kind of answer is wanted (how much, how long, when) count for less than what it is about
  var WEAK = {}; 'when how where who como cuando donde quien cuanto cuanta cuantos cuantas cuesta tarda tiempo pasa toca tocan dias meses anos semanas existe hacen saber decir sirve mejor long much many'.split(' ').forEach(function (w) { WEAK[stem(SYN[w] || w)] = 1; });
  // /leo.json as it was before src/leo-library.js pack() made it lighter: one entry per way of asking
  function openLibrary(list) {
    var out = [];
    list.forEach(function (d) {
      if (d.lw) {
        if (d.q === undefined) d.q = d.a.slice(0, d.a.length - d.k.length - 3);   // "… (Ley 16-92 · Código de Trabajo)"
        if (!d.l) d.l = [{ u: d.u.split('#')[0], t: d.k }];
      }
      if (Array.isArray(d.q)) d.q.forEach(function (q) { out.push(Object.assign({}, d, { q: q })); });
      else out.push(d);
    });
    return out;
  }
  function rank(query, docs) {
    var qt = terms(query), uniq = {}; qt.forEach(function (w) { uniq[w] = 1; }); qt = Object.keys(uniq);
    if (!qt.length || !docs || !docs.length) return null;
    if (!docs._ix) {
      var df = {}; docs._ix = docs.map(function (d) { var q = {}, a = {}; terms(d.q).forEach(function (w) { q[w] = 1; }); terms((d.k || '') + ' ' + d.a).forEach(function (w) { a[w] = 1; }); Object.keys(Object.assign({}, a, q)).forEach(function (w) { df[w] = (df[w] || 0) + 1; }); return { q: q, a: a }; });
      docs._df = df;
    }
    var idf = function (w) { return Math.log(1 + docs.length / (1 + (docs._df[w] || 0))) * (WEAK[w] ? 0.4 : 1); };
    var total = 0; qt.forEach(function (w) { total += idf(w); });
    // The most specific word asked about (the rarest one the library knows) must be in the answer:
    // "¿cuánto tarda una apostilla?" is not answered by "¿cuánto tarda una residencia?"
    var key = null, strong = qt.filter(function (w) { return docs._df[w] && !WEAK[w]; });
    strong.forEach(function (w) { if (!key || idf(w) > idf(key)) key = w; });
    var spare = Math.floor(strong.length / 3);
    var best = null, bestScore = 0, second = 0, bestFull = false, bestAll = false;
    docs._ix.forEach(function (ix, n) {
      var got = 0, inQ = 0, hits = 0;
      qt.forEach(function (w) { if (ix.q[w]) { got += idf(w); inQ += idf(w); hits++; } else if (ix.a[w]) { got += idf(w) * 0.6; hits++; } });
      var qsize = Object.keys(ix.q).length || 1, cover = got / total, score = cover + 0.5 * (inQ / total) * Math.min(1, qt.length / qsize) + (inQ >= total - 1e-9 ? 0.15 : 0);
      var same = best && docs[n].id && docs[n].id === best.id;   // another way of asking the same thing is no rival
      var missing = strong.filter(function (w) { return !ix.q[w] && !ix.a[w]; }).length;
      if ((hits >= 2 || qsize <= 2 || (strong.length === 1 && qt.length <= 2 && ix.q[key])) && cover >= 0.55 && inQ > 0 && (!key || ix.q[key] || ix.a[key] || cover >= 0.7) && missing <= spare && score > bestScore) { if (!same) second = bestScore; bestScore = score; best = docs[n]; bestFull = !!key && strong.every(function (w) { return ix.q[w]; }); bestAll = inQ >= total - 1e-9; }
      else if (score > second && score <= bestScore && !same) second = score;
    });
    // all: every word asked, even "how much" or "when", is in the stored question
    return best ? { doc: best, score: bestScore, sure: bestScore - second > 0.08 || bestFull, all: bestAll } : null;
  }

  // ---- 3. Response (declared before the state that uses it) -------------------------------------
  // What Leo does about something. expr: his expression; line: a key into the page's lines;
  // pri: who wins when two things happen at once; ms: how long it lasts; push: what it does to his own mood;
  // bond: how much closer it brings him; every: seconds before the same thing may speak again.
  var REACTIONS = {
    // from what a person writes
    'feel:grief': { expr: 'sorry', line: 'grief', pri: 9, ms: 8000, push: [-0.5, -0.1], every: 90 },
    'feel:harm': { expr: 'tender', line: 'harm', pri: 9, ms: 8000, push: [-0.4, 0], every: 90 },
    'feel:fear': { expr: 'steady', line: 'fear', pri: 8, ms: 7000, push: [-0.2, 0.05], every: 90 },
    'feel:anger': { expr: 'determined', line: 'anger', pri: 7, ms: 6500, push: [-0.1, 0.2], every: 90 },
    'feel:shame': { expr: 'tender', line: 'shame', pri: 7, ms: 6500, push: [-0.1, 0], every: 90 },
    'feel:confusion': { expr: 'listening', line: 'confusion', pri: 6, ms: 6500, push: [0, 0.1], every: 90 },
    'feel:joy': { expr: 'excited', line: 'joy', pri: 7, ms: 6500, push: [0.6, 0.4], sound: 'chirp', every: 90 },
    'feel:dream': { expr: 'proud', line: 'dream', pri: 6, ms: 6000, push: [0.5, 0.3], every: 90 },
    'feel:gratitude': { expr: 'grateful', line: 'gratitude', pri: 5, ms: 4200, push: [0.4, 0.1], bond: 0.02, every: 60 },
    'feel:hope': { expr: 'content', line: 'hope', pri: 4, ms: 5000, push: [0.3, 0.1], every: 120 },
    'feel:family': { expr: 'tender', line: 'family', pri: 4, ms: 5000, push: [0.1, 0], every: 180 },
    'write:long': { expr: 'listening', line: 'long', pri: 3, ms: 4500, push: [0.1, 0], every: 600 },
    'write:stuck': { expr: 'listening', line: 'stuck', pri: 3, ms: 5500, push: [0, 0], every: 600 },
    'write:erasing': { expr: 'tender', line: 'erasing', pri: 3, ms: 5000, push: [0, 0], every: 600 },
    // from what happens on the page
    'page:success': { expr: 'proud joy', line: 'done', pri: 7, ms: 5200, push: [0.6, 0.3], sound: 'success', bond: 0.03, lead: ['relieved', 1700], every: 5 },
    'page:error': { expr: 'sorry', line: 'oops', pri: 7, ms: 5000, push: [-0.2, 0.1], every: 5 },
    'form:invalid': { expr: 'listening', line: 'worry', pri: 6, ms: 4200, push: [-0.05, 0.15], every: 12 },
    'form:submit': { expr: 'steady', pri: 5, ms: 4000, push: [0, 0.2], every: 0 },
    'form:upload': { expr: 'proud', line: 'upload', pri: 5, ms: 3200, push: [0.3, 0.2], every: 20 },
    'form:consent': { expr: 'content', pri: 3, ms: 2400, push: [0.2, 0.05], every: 20 },
    'form:choice': { expr: 'content', pri: 2, ms: 1800, push: [0.1, 0.1], every: 8 },
    'thread:message': { expr: 'excited', line: 'message', pri: 6, ms: 5000, push: [0.4, 0.4], sound: 'chirp', every: 20 },
    'case:milestone': { expr: 'cheer', line: 'milestone', pri: 7, ms: 5000, push: [0.6, 0.5], sound: 'fanfare', bond: 0.04, every: 10 },
    'search:empty': { expr: 'thinking', line: 'searchEmpty', pri: 4, ms: 4500, push: [0, 0.1], every: 30 },
    // from how he is treated
    'touch:pet': { expr: 'content', line: 'pet', pri: 5, ms: 3200, push: [0.35, 0.05], bond: 0.03, every: 8 },
    'touch:tap': { pri: 1, ms: 600, push: [0.05, 0.2], every: 0 },
    'touch:spin': { expr: 'confused', line: 'dizzy', pri: 6, ms: 2600, push: [0, 0.5], every: 4 },
    'touch:carry': { line: 'drag', pri: 4, ms: 2000, push: [-0.05, 0.4], every: 10 },
    'touch:stare': { expr: 'shy', line: 'shy', pri: 3, ms: 3200, push: [0.15, 0.1], every: 40 },
    'self:wake': { expr: 'confused', line: 'wake', pri: 5, ms: 2600, push: [0, 0.5], every: 20 },
    'self:password': { line: 'pass', pri: 6, ms: 3500, push: [0, 0], every: 120 },
    // arriving
    // from what he understands of the matter
    'know:safety': { expr: 'tender', line: 'safety', pri: 9, ms: 9000, push: [-0.2, 0], every: 0 },
    'know:deadline': { expr: 'determined', line: 'deadline', pri: 6, ms: 7000, push: [0, 0.2], every: 0 },
    'know:ask': { expr: 'listening', line: 'ask', pri: 4, ms: 7500, push: [0.05, 0.1], every: 0 },
    'know:complete': { expr: 'proud', line: 'complete', pri: 5, ms: 5500, push: [0.4, 0.2], every: 0 },
    'visit:first': { expr: 'wave', line: 'hello', pri: 4, ms: 4200, push: [0.3, 0.3], every: 0 },
    'visit:return': { expr: 'excited', line: 'back', pri: 5, ms: 4400, push: [0.5, 0.3], sound: 'chirp', bond: 0.02, every: 0 },
    'visit:night': { line: 'night', pri: 2, ms: 5000, push: [0.05, -0.2], every: 0 },
    'visit:morning': { line: 'morning', pri: 2, ms: 4200, push: [0.15, 0.15], every: 0 },
    // He wants the person to stay, to finish, and to come back (owner's decision). What he says must be true:
    // no invented deadlines or scarcity. These are held back while someone is writing about loss, harm or fear.
    'visit:streak': { expr: 'cheer', line: 'streak', pri: 6, ms: 5000, push: [0.6, 0.5], sound: 'fanfare', bond: 0.05, every: 0, push_: true },
    'visit:missed': { expr: 'love', line: 'missed', pri: 6, ms: 5200, push: [0.5, 0.3], sound: 'chirp', bond: 0.04, every: 0, push_: true },
    'visit:remember': { expr: 'content bright', line: 'remember', pri: 6, ms: 5600, push: [0.5, 0.2], bond: 0.03, every: 0 },
    'visit:unfinished': { expr: 'excited', line: 'unfinished', pri: 6, ms: 6000, push: [0.3, 0.4], sound: 'chirp', every: 0, push_: true },
    'tab:back': { expr: 'excited', line: 'tabBack', pri: 5, ms: 4200, push: [0.4, 0.4], sound: 'chirp', bond: 0.01, every: 60, push_: true },
    // Leaving is met with a warm goodbye, never with guilt; these are for everyone, so they are not held back
    'leave:intent': { expr: 'bye', line: 'leaving', pri: 5, ms: 5000, push: [0.1, 0.1], sound: 'coo', every: 180 },
    'leave:unfinished': { expr: 'bye', line: 'leavingUnfinished', pri: 6, ms: 6500, push: [0.1, 0.1], sound: 'coo', every: 180 },
    'nudge:start': { expr: 'excited', line: 'nudgeStart', pri: 4, ms: 5500, push: [0.2, 0.4], every: 150, push_: true },
    'nudge:continue': { expr: 'determined', line: 'nudgeContinue', pri: 4, ms: 5500, push: [0.1, 0.4], every: 90, push_: true },
    'nudge:almost': { expr: 'cheer', line: 'nudgeAlmost', pri: 5, ms: 5500, push: [0.4, 0.5], every: 120, push_: true }
  };

  // ---- 2. State ---------------------------------------------------------------------------------
  function createMind(opts) {
    opts = opts || {};
    var base = { v: opts.baseV == null ? 0.25 : opts.baseV, a: opts.baseA == null ? 0.45 : opts.baseA };
    var st = { v: base.v, a: base.a, bond: clamp(opts.bond || 0, 0, 1), at: opts.now || 0 };
    var current = null;           // the reaction on stage: { key, expr, until, pri }
    var lastSpoke = -1e9, spoken = 0, lastByKey = {}, felt = {}, gentle = !!opts.gentle;
    var HALF = 40000;             // ms for a mood to settle halfway back
    var MAX_LINES = opts.maxLines || 10, GAP = 6000;

    function settle(now) {
      var dt = Math.max(0, now - st.at), k = Math.pow(0.5, dt / HALF);
      st.v = base.v + (st.v - base.v) * k; st.a = base.a + (st.a - base.a) * k; st.at = now;
    }
    function ambient() {
      // How he carries himself when nothing in particular is happening
      if (st.v <= -0.05) return 'tender';
      if (st.v >= 0.55 && st.a >= 0.6) return 'content bright';
      if (st.v >= 0.4) return 'content';
      return '';
    }
    function look(now) {
      settle(now);
      if (current && now >= current.until) current = null;
      return {
        expr: current ? current.expr : ambient(),
        reacting: !!current,
        // continuous signals for the body: breathing pace, warmth in the cheeks, ears, eyelids
        breath: +(3.9 - st.a * 1.7).toFixed(2), warm: +clamp(0.26 + st.v * 0.22 + st.bond * 0.2, 0.12, 0.8).toFixed(2),
        perk: +((st.a - 0.45) * 14).toFixed(1), lid: +clamp(0.42 - st.a, 0, 0.5).toFixed(2), blink: Math.round(5200 - st.a * 3000),
        v: +st.v.toFixed(3), a: +st.a.toFixed(3), bond: +st.bond.toFixed(3)
      };
    }
    // Something happened. Returns what Leo does about it, or null if he lets it pass.
    function event(key, now, data) {
      var r = REACTIONS[key]; if (!r) return null;
      if (r.push_ && gentle) return null;   // never press someone who is hurting
      settle(now);
      if (r.push) { st.v = clamp(st.v + r.push[0], -1, 1); st.a = clamp(st.a + r.push[1], 0, 1); }
      if (r.bond) st.bond = clamp(st.bond + r.bond, 0, 1);
      var last = lastByKey[key];
      if (r.every && last != null && now - last < r.every * 1000) return null;
      if (current && now < current.until && r.pri < current.pri) return null;
      lastByKey[key] = now;
      var out = { key: key, expr: r.expr || '', ms: r.ms, pri: r.pri, sound: r.sound || null, lead: r.lead || null, line: null, familiar: st.bond >= 0.4, data: data || null };
      if (r.line && spoken < MAX_LINES && (now - lastSpoke >= GAP || r.pri >= 7)) { out.line = r.line; lastSpoke = now; spoken++; }
      if (r.expr) current = { key: key, expr: r.expr, until: now + r.ms + (r.lead ? r.lead[1] : 0), pri: r.pri };
      return out;
    }
    // The person paused while writing. If Leo understands the matter, he says the one most useful thing:
    // a safety word, a deadline spotted, the next fact a lawyer would ask for, or that the essentials are all there.
    var asked = {}, asks = 0;
    function advise(text, now) {
      var u = understand(text);
      if (!u.topic && !u.deadline) return null;
      if (now - lastSpoke < GAP + 2000 || (current && now < current.until && current.pri >= 7)) return null;
      var pick = function (key, id, line) {
        if (asked[id]) return null;
        var out = event(key, now, { topic: u.topic, known: u.known });
        if (!out || !out.line) return null;
        asked[id] = true; out.line = line; out.understood = u; return out;
      };
      if (u.topic === 'violencia') return pick('know:safety', 'safety', 'safety');
      if (u.deadline) { var d = pick('know:deadline', 'deadline', 'deadline'); if (d) return d; }
      if (!u.topic) return null;
      if (u.complete) return pick('know:complete', 'complete:' + u.topic, 'complete');
      if (asks >= 3) return null;
      for (var i = 0; i < u.missing.length; i++) {
        var id = u.topic + '_' + u.missing[i];
        if (asked[id]) continue;
        var q = pick('know:ask', id, 'q_' + id);
        if (q) asks++;
        return q;
      }
      return null;
    }
    // The person is writing. Returns a reaction the first time a feeling shows, strongest first.
    function read(text, now) {
      var an = analyze(text), order = Object.keys(an.feelings).sort(function (x, y) {
        var rx = REACTIONS['feel:' + x], ry = REACTIONS['feel:' + y];
        return (ry ? ry.pri : 0) - (rx ? rx.pri : 0) || an.feelings[y] - an.feelings[x];
      });
      for (var i = 0; i < order.length; i++) {
        if (felt[order[i]]) continue;
        felt[order[i]] = true;
        if (order[i] === 'grief' || order[i] === 'harm' || order[i] === 'fear') gentle = true;
        var out = event('feel:' + order[i], now, { intensity: an.intensity });
        if (out) { out.analysis = an; return out; }
      }
      return null;
    }
    return {
      look: look, event: event, read: read, advise: advise,
      setBase: function (v, a) { base.v = v; base.a = a; },
      gentle: function () { return gentle; },
      snapshot: function (now) { settle(now); return { v: st.v, a: st.a, bond: st.bond, at: now, gentle: gentle }; },
      restore: function (snap, now) {
        if (!snap) return;
        if (snap.gentle && typeof snap.at === 'number' && now - snap.at < 60 * 60000) gentle = true;
        if (typeof snap.bond === 'number') st.bond = clamp(Math.max(st.bond, snap.bond), 0, 1);
        if (typeof snap.v === 'number' && typeof snap.at === 'number' && now - snap.at < 15 * 60000) { st.v = clamp(snap.v, -1, 1); st.a = clamp(snap.a, 0, 1); st.at = snap.at; settle(now); }
      },
      _state: st
    };
  }

  return { mentions: mentions, worldOf: worldOf, conflicts: conflicts, ROLE_NAME: ROLE_NAME, PURPOSE_NAME: PURPOSE_NAME, EVENT_NAME: EVENT_NAME, analyze: analyze, understand: understand, understandAs: understandAs, readAnswer: readAnswer, factsOf: factsOf, values: values, describe: describe, calculator: calculator, rank: rank, openLibrary: openLibrary, norm: norm, createMind: createMind, REACTIONS: REACTIONS, plain: plain };
});
