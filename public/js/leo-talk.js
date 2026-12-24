/* Talking with Leo: a short conversation in the visitor's own words.
 *
 * Leo is not a lawyer and not a language model. He works from rules (leo-mind.js): he recognises the feeling
 * and the kind of matter, shows the service that fits with its published price, asks for the next fact a lawyer
 * would need, takes a short reply as the answer to what he just asked, says back what he understood, answers
 * general questions from the firm's own written answers (/leo.json, matched here in the browser), and offers
 * to pass everything on. Leo answers here in the browser; each turn is also copied to the firm's own server
 * (/leo-chat, src/leo-chats.js) so a Juris lawyer can read along and join, as the chat tells the person. A
 * lawyer's message comes back through /leo-chat/nuevos. Nothing goes to any third party; in the browser the
 * conversation is kept only for this visit (sessionStorage).
 */
(function () {
  'use strict';
  var box = document.querySelector('[data-leo-chat]'), Mind = window.LeoMind, Opt = window.LeoOptions;
  if (!box || !Mind || !Opt) return;
  var panel = box.closest('details'), log = box.querySelector('[data-chat-log]'), form = box.querySelector('form'), input = form.querySelector('input:not([type=hidden])');
  var D = box.dataset, en = document.documentElement.lang !== 'es';
  var LG = document.documentElement.lang;
  var T = function (es, eng, de) { return LG === 'es' ? es : LG === 'de' && de ? de : eng; };   // German not written yet shows the English
  var LOC = ({ en: 'en-US', de: 'de-DE' })[LG] || 'es-DO';
  // German is read through LeoDE (leo-de.js): glossed into the English his rules understand. On the German site he
  // matches against the English catalog and written answers, and shows the German ones that sit at the same place.
  var DE = window.LeoDE, heard = '';
  var getJSON = function (u) { return fetch(u, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); };
  var enIdx = null;
  var index = function () {
    if (LG !== 'de' || !DE) return window.ldIndex();
    return enIdx || (enIdx = Promise.all([window.ldIndex(), getJSON('/buscar.json?hl=en')]).then(function (r) {
      var shown = {}; r[0].forEach(function (x) { shown[x.u] = x; });
      return r[1].map(function (x) { var g = shown[x.u]; return Object.assign({}, x, { show: g ? g.t : x.t, $: g && g.$ ? g.$ : x.$ }); });
    }).catch(function () { return window.ldIndex(); }));
  };
  var plain = Mind.plain;
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  var say = function (key) { return window.LeoSay ? window.LeoSay(key, false, D.name || '') : null; };
  var snd = function (n) { if (window.LegalSound) window.LegalSound.play(n); };

  var saved = null; try { saved = JSON.parse(sessionStorage.getItem('ld-leo-chat') || 'null'); } catch (e) { /* ignore */ }
  var turns = (saved && saved.turns) || [], story = (saved && saved.story) || [], asked = (saved && saved.asked) || {};
  // given: facts answered in conversation; pending: the fact he asked for last; brief: what goes to the lawyer
  var given = (saved && saved.given) || [], pending = (saved && saved.pending) || null, brief = (saved && saved.brief) || [];
  // sync: the firm's copy of this chat (token, the last lawyer line seen, when the person last wrote)
  var sync = (saved && saved.sync) || { t: '', after: 0, act: 0 };
  var keep = function () { try { sessionStorage.setItem('ld-leo-chat', JSON.stringify({ turns: turns.filter(function (t) { return !t.priv; }).slice(-30), story: story, asked: asked, given: given, pending: pending, brief: brief, sync: sync })); } catch (e) { /* private mode */ } };

  // The firm's written answers, fetched once and only when someone asks a question
  var docs = null;
  var library = function () {
    return docs || (docs = Promise.all([getJSON('/leo.json'), LG === 'de' && DE ? getJSON('/leo.json?hl=en').catch(function () { return null; }) : null]).then(function (r) {
      // on the German site: the English entries are matched, the German entry at the same place is shown
      r = r.map(function (x) { return x && Mind.openLibrary(x); });
      if (!r[1] || r[1].length !== r[0].length) return r[0];
      return r[1].map(function (d, i) { d._show = r[0][i]; return d; });
    }).catch(function () { return []; }));
  };
  var QUESTION = /[?¿]|^(como|que|cual|cuales|cuanto|cuanta|cuantos|cuando|donde|quien|puedo|puede|pueden|es(?! que\b)|son|hay|tienen|aceptan|atienden|trabajan|how|what|which|when|where|who|can|do|does|is|are|will)\b/;

  // ---- What can be tapped instead of typed (leo-options.js). Only the latest message shows its options (style.css). ----
  // An option: { t: its label, a: what it does, v: with what }, or a link { t, u }.
  var L3 = function (x) { return T(x[0], x[1], x[2]); };
  var options = function (list) {
    var ul = el('ul', 'chat-opts');
    list.forEach(function (o) {
      var li = el('li'), b = el(o.u ? 'a' : 'button', 'chat-opt' + (o.soft ? ' chat-opt-soft' : ''), o.t);
      if (o.u) b.href = o.u; else { b.type = 'button'; b.addEventListener('click', function () { tap(o); }); }
      li.append(b); ul.append(li);
    });
    return ul;
  };
  var OTHER = { t: T('Es otra cosa', 'Something else', 'Etwas anderes'), a: 'areas', soft: 1 };
  var TYPE = { t: T('Lo escribo yo', 'I will type it', 'Ich schreibe es selbst'), a: 'type', soft: 1 };
  var areaOpts = function () { return Opt.AREAS.map(function (a) { return { t: L3(a.t), a: 'area', v: a.id }; }).concat([{ t: T('No sé cómo explicarlo', 'I do not know how to put it', 'Ich weiß nicht, wie ich es sagen soll'), a: 'unsure', soft: 1 }]); };
  // o.said: the Spanish or English of the label tapped, which his rules read (a service can be under two areas)
  var sitOpt = function (s) { return { t: L3(s.t), a: 'sit', v: s.sv, said: T(s.t[0], s.t[1]) }; };
  var ASPECT = { t: {} }; Opt.ASPECTS.forEach(function (x) { ASPECT.t[x[0]] = L3(x[1]); });
  // What people ask next about a service: the four things not asked yet
  var aspectOpts = function (id) {
    var seen = asked['a_' + id] || [];
    return Opt.ASPECTS.filter(function (x) { return seen.indexOf(x[0]) < 0; }).slice(0, 4).map(function (x) { return { t: ASPECT.t[x[0]], a: 'aspect', v: x[0] }; });
  };
  // The options under his latest message: an answer to what he just asked; else more about the service; else the areas
  var optsNow = function () {
    if (pending) {
      var f = Opt.facts(pending.topic, pending.fact).map(function (x) { return { t: L3(x), a: 'fact', v: LG === 'es' ? x[0] : x[1] }; });
      if (!f.some(function (o) { return o.v === T(Opt.UNSURE[0], Opt.UNSURE[1]); })) f.push({ t: L3(Opt.UNSURE), a: 'fact', v: T(Opt.UNSURE[0], Opt.UNSURE[1]) });
      return f.concat([TYPE], asked.lastSvc ? [{ t: T('No es ese servicio', 'Not that service', 'Nicht diese Leistung'), a: 'not', soft: 1 }] : []);
    }
    if (asked.want) return areaOpts();
    var id = asked.lastSvc || pageSvc;
    var nx = asked.next && asked.next !== id ? [{ t: T('Ver el otro asunto', 'See the other matter', 'Die andere Angelegenheit ansehen'), a: 'next' }] : [];
    return id ? aspectOpts(id).concat(nx, [{ t: T('No es ese servicio', 'Not that service', 'Nicht diese Leistung'), a: 'not', soft: 1 }, OTHER]) : areaOpts();
  };

  // A long answer from its first line; and an answer with the 911 button from that message, even on the smallest phone
  var toLast = function () {
    var li = log.lastElementChild, call = li;
    while (call && !/chat-me/.test(call.className) && !call.querySelector('a[href^="tel:"]')) call = call.previousElementSibling;
    if (call && !/chat-me/.test(call.className)) li = call;
    if (li) log.scrollTop = li !== log.lastElementChild || li.offsetHeight > log.clientHeight ? li.offsetTop - log.offsetTop : log.scrollHeight;
  };
  var moved = 0;
  ['wheel', 'touchmove'].forEach(function (e) { log.addEventListener(e, function () { moved = Date.now(); }, { passive: true }); });
  var draw = function (t, fresh) {
    var li = el('li', 'chat-' + t.who + (fresh ? ' chat-new' : ''));
    if (t.who === 'lawyer') li.append(el('p', 'chat-name', (t.name || T('Un abogado', 'A lawyer', 'Das Anwaltsteam')) + ' · Juris'));
    var addLink = function (l) { var a = el('a', 'chat-link' + (l.cls ? ' ' + l.cls : '')); a.href = l.u; a.append(el('strong', '', l.t)); if (l.s) a.append(el('small', '', l.s)); li.append(a); };
    var tel = (t.links || []).filter(function (l) { return /^tel:/.test(l.u); });
    tel.forEach(addLink);   // the emergency call is above the words
    if (t.text) li.append(el('p', '', t.text));
    if (t.list) { var ol = el('ol', 'chat-steps'); t.list.forEach(function (x) { ol.append(el('li', '', x)); }); li.append(ol); }
    var links = (t.links || []).filter(function (l) { return tel.indexOf(l) < 0; }), top = links[0] && links[0].go;
    if (top && !links.some(function (l) { return /^\/empezar/.test(l.u); })) links.splice(1, 0, { u: '/empezar?servicio=' + encodeURIComponent(top), t: T('Empezar este servicio', 'Start this service', 'Diese Leistung beginnen'), cls: 'chat-go' });
    links.forEach(addLink);
    if (t.send) { var b = el('button', 'btn btn-small chat-send', D.send); b.type = 'button'; b.dataset.chatSend = '1'; li.append(b); }
    if (t.opts && t.opts.length) li.append(options(t.opts));
    log.append(li);
    // a long answer is shown from its first line, not from its last option
    // someone reading further up is not pulled down by his next message
    if (fresh && (t.who === 'me' || Date.now() - moved > 2500)) toLast();
  };
  var push = function (t) { turns.push(t); keep(); draw(t, true); share(t); };

  // ---- The firm's copy: each turn goes to our own server so a Juris lawyer can read along and join ----
  var csrfIn = form.querySelector('input[name="_csrf"]'), queue = [], busy = false, flushT = null, fails = 0;
  var asText = function (t) {
    return [t.text || ''].concat(t.list || [], (t.links || []).map(function (l) { return '→ ' + l.t + (l.s ? ' (' + l.s + ')' : ''); })).filter(Boolean).join('\n');
  };
  var flush = function (leaving) {
    clearTimeout(flushT);
    if (busy || !queue.length || !csrfIn) return;
    if (!sync.t && !queue.some(function (x) { return x.who === 'me'; })) return;   // nothing the person wrote yet
    var batch = queue.splice(0, 12); busy = true;
    var body = new URLSearchParams({ _csrf: csrfIn.value, t: sync.t || '', lines: JSON.stringify(batch), page: location.pathname });
    fetch('/leo-chat', { method: 'POST', credentials: 'same-origin', keepalive: !!leaving, headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body })
      .then(function (r) { return r.ok ? r.json() : r.status === 429 || r.status >= 500 ? null : { ok: false }; })   // refused: let it go
      .then(function (j) { if (j && j.t) { sync.t = j.t; keep(); } if (j) fails = 0; else if (++fails < 5) queue = batch.concat(queue); })
      .catch(function () { if (++fails < 5) queue = batch.concat(queue); })
      .then(function () { busy = false; if (queue.length && !leaving) flushT = setTimeout(flush, 1500 * (fails + 1)); if (sync.t) watch(); });
  };
  var share = function (t) {
    if (t.who !== 'me' && t.who !== 'leo') return;
    var text = t.priv ? T('(Le mostré el estado de sus casos.)', '(I showed the state of their cases.)', '(Ich habe den Stand der Fälle gezeigt.)') : asText(t); if (!text) return;
    queue.push({ who: t.who, text: text });
    if (t.who === 'me') { sync.act = Date.now(); keep(); }
    clearTimeout(flushT); flushT = setTimeout(flush, t.who === 'me' ? 300 : 900);
  };
  window.addEventListener('pagehide', function () { flush(true); });
  // What a lawyer wrote: asked for every few seconds while the chat is open, less often while it is folded,
  // and not at all half an hour after the person last wrote.
  var pollT = null;
  var watch = function () {
    if (pollT || !sync.t) return;
    var tick = function () {
      pollT = null;
      if (!sync.t || Date.now() - (sync.act || 0) > 30 * 60e3) return;
      var next = function () { pollT = setTimeout(tick, panel && panel.open && !document.hidden ? 4000 : 20000); };
      if (document.hidden) return next();
      getJSON('/leo-chat/nuevos?t=' + encodeURIComponent(sync.t) + '&after=' + (sync.after || 0)).then(function (j) {
        (j.lines || []).forEach(function (x) {
          sync.after = Math.max(sync.after || 0, x.id);
          var t = { who: 'lawyer', text: x.text, name: x.name }; turns.push(t); draw(t, true);
          box.classList.add('chat-started');
          if (panel && !panel.open) panel.classList.add('lia-news');
          snd('good'); mood('listening', 4000);
        });
        keep();
      }).catch(function () { /* try again later */ }).then(next);
    };
    pollT = setTimeout(tick, 1500);
  };
  // ---- His face in the chat: what he feels, shown and named, so it can be seen at a glance ----
  var moodEl = box.querySelector('[data-chat-mood]'), moodAt = 0, moodNow = '', moodOff = null;
  var MOODS = {
    listening: ['le escucha', 'is listening', 'hört Ihnen zu'], thinking: ['está pensando…', 'is thinking…', 'denkt nach…'], joy: ['se alegra de verle', 'is happy to see you', 'freut sich, Sie zu sehen'],
    sorry: ['lo siente mucho', 'is so sorry', 'fühlt mit Ihnen'], tender: ['está con usted', 'is with you', 'ist bei Ihnen'], steady: ['le entiende y sigue sereno', 'understands, and stays calm', 'versteht Sie und bleibt ruhig'],
    cheer: ['¡se alegra con usted!', 'is glad with you!', 'freut sich mit Ihnen!'], excited: ['¡se entusiasma con usted!', 'is excited with you!', 'ist begeistert mit Ihnen!'], love: ['piensa en su familia', 'is thinking of your family', 'denkt an Ihre Familie'],
    grateful: ['se lo agradece', 'is grateful', 'ist Ihnen dankbar'], bright: ['tiene una idea', 'has an idea', 'hat eine Idee'], focused: ['atiende cada detalle', 'is paying close attention', 'achtet auf jedes Detail'],
    proud: ['¡lo tiene listo!', 'has it ready!', 'hat es fertig!'], confused: ['no está seguro', 'is not sure', 'ist sich nicht sicher'], determined: ['quiere ayudarle', 'wants to help', 'möchte Ihnen helfen'], shy: ['se sonroja', 'is blushing', 'wird rot']
  };
  // The feelings he recognises in what people write, and the face that answers each one
  var FACE = { grief: 'sorry', harm: 'tender', fear: 'tender', shame: 'tender', anger: 'steady', confusion: 'focused', joy: 'cheer', dream: 'excited', family: 'love', gratitude: 'grateful', hope: 'bright' };
  var mood = function (expr, ms) {
    if (!expr || !MOODS[expr]) return;
    moodNow = expr; moodAt = Date.now();
    if (moodEl) { moodEl.textContent = T(MOODS[expr][0], MOODS[expr][1], MOODS[expr][2]); box.dataset.mood = expr; }
    if (window.Leo && window.Leo.feel) window.Leo.feel(expr, null, ms || 9000);
    // when the feeling has passed he goes back to listening, and the words say so too
    clearTimeout(moodOff); moodOff = setTimeout(function () { if (moodNow !== expr) return; moodNow = ''; if (moodEl) { moodEl.textContent = T(MOODS.listening[0], MOODS.listening[1], MOODS.listening[2]); box.dataset.mood = 'listening'; } }, (ms || 9000) + 100);
  };
  var typing = null;
  var dots = function (on) {
    if (on && !typing) { typing = el('li', 'chat-leo chat-typing'); typing.append(el('span'), el('span'), el('span')); typing.setAttribute('aria-hidden', 'true'); log.append(typing); log.scrollTop = log.scrollHeight; }
    if (!on && typing) { typing.remove(); typing = null; }
  };
  var resume = null;   // the question he had asked, put aside to answer one of theirs
  var leoSays = function (parts, expr) {
    if (resume) {
      pending = resume; resume = null; keep();
      parts = parts.concat([{ text: T('Y para seguir con su caso: ', 'And to go on with your case: ', 'Und um mit Ihrem Fall weiterzumachen: ') + pending.q }]);
    }
    // He answers in short messages, one after another, as a person would; his face changes as the first one arrives
    dots(true);
    parts.forEach(function (t, i) { setTimeout(function () { dots(false); t.who = 'leo'; if (i === parts.length - 1 && !t.opts) t.opts = optsNow(); push(t); if (i === 0) { snd('pop'); mood(expr || 'listening'); } if (i < parts.length - 1) dots(true); }, 450 + i * 900); });
  };

  // ---- What he can answer without knowing the case ----
  // A general question about rights, with no topic yet ("¿qué derechos tengo?")
  var RIGHTS_Q = /^((que|cuales) (son )?(mis |los )?derechos( tengo| tiene| me tocan| me da| me dan)?( como \w+)?|mis derechos|conocer mis derechos|what (are )?(my )?rights( do i have)?( as an? \w+)?|(what|which) rights (do i have|have i)( as an? \w+)?|my rights|know my rights)\??$/;
  // Asking to talk, call, write or book; not every mention of a phone, a call or a court date ("me robaron el teléfono")
  var CONTACT = new RegExp([
    '\\b(hablar|ablar|conversar|comunicarme|contactar(me)?) con (un |una |el |la |su |algun |alguna )?(abogad[oa]s?|licenciad[oa]|persona|humano|alguien|ustedes)\\b',
    '\\b(agendar|reservar|pedir|sacar|hacer|solicitar|programar|quiero|quisiera|necesito|tener) (una |la )?(cita|consulta|llamada|videollamada)\\b(?! (medica|consular|con (el |la )?(medico|consul|embajada)|en (el|la) |del? |para (el |la |mi )?(pasaporte|visa|licencia|cedula)))',
    '\\b(puedo|podria|quiero|quisiera|como (los|les|le)?) ?(llamar(los|les|lo|le)?|escribir(les|le))( por (telefono|whatsapp))?( a (ustedes|juris|la oficina|un abogado|el abogado))?\\W*$',
    '^(y |cual es |cual seria |me (da|dan|pasa|pasan|puede\\w* dar) |deme |dame |tienen |quiero |necesito )*(el |su |un |tu )?(numero( de)?( telefono| whatsapp| contacto)?|telefono|whatsapp)( de (ustedes|juris|la oficina|la firma|contacto|un abogado))?\\W*$',
    '\\b(talk|speak|chat) (to|with) (a |an |the |your |some)?(real )?(lawyer|attorney|person|human|someone|somebody)\\b',
    '\\b(can|could|may|want to|like to|please) (i |you |we )?(please )?call( you| me| us| your office| a lawyer| the lawyer)?( back| today| now| tomorrow| please)*\\W*$',
    '\\b(book|schedule|make|set up|arrange|get|need|want|like|have) (a |an |the |my )?(free |video |phone )?(call|appointment|consultation)\\b(?! (cent|(at|with|for) (the|my|a) ))',
    '^(what is |what\'s |whats |do you have |give me |can i (have|get) )*(a |the |your )?(phone( number)?|telephone( number)?|whatsapp|contact)\\W*$',
    '^(una |a )?(llamar|cita|consulta|llamada|call|appointment|consultation)( por favor| please)?\\W*$'
  ].join('|'));
  var INTENTS = [
    [/^(y )?(como (esta|estas|le va|te va)( usted)?|how are you( doing)?( today)?)\W*$/, 'joy', function () { return [{ text: T('Muy bien, gracias por preguntar. ¿Y usted? Si algo le preocupa, cuéntemelo con sus palabras.', 'Very well, thank you for asking. And you? If something is on your mind, tell me in your own words.', 'Sehr gut, danke der Nachfrage. Und Ihnen? Wenn Sie etwas beschäftigt, erzählen Sie es mir in Ihren eigenen Worten.') }]; }],
    [/^((hola|buenas|buenos dias|buenas tardes|buenas noches|saludos|hello|hi|hey|good (morning|afternoon|evening|day)|leo|como (esta|estas|le va|te va)( usted)?|que tal|how are you( doing)?)\b\W*)+$/, 'joy', function () { return [{ text: T('¡Hola! Cuénteme con sus palabras qué le pasa y le digo por dónde empezar.', 'Hello! Tell me in your own words what is going on and I will tell you where to start.', 'Hallo! Erzählen Sie mir in Ihren eigenen Worten, worum es geht, und ich sage Ihnen, wo Sie anfangen.') }]; }],
    [/\b(quien eres|que eres|con quien (hablo|estoy hablando)|who am i (talking|speaking) (to|with)|eres (un |una )?(robot|bot|abogad[oa]|persona|humano|real|ia|inteligencia artificial|maquina|chatgpt)|who are you|are you (a |an )?(robot|bot|lawyer|human|person|real|ai|chatgpt))\b/, 'shy', function () { return [{ text: T('Soy Leo, el búho de Juris. No soy abogado ni una persona, y tampoco una inteligencia artificial que inventa respuestas: respondo con lo que la firma tiene escrito, y lo que no sé se lo digo. Le ayudo a encontrar el servicio que necesita y a contarle su caso al abogado, que es quien le responde.', 'I am Leo, the Juris owl. I am not a lawyer or a person, nor an AI that makes answers up: I answer from what the firm has written, and when I do not know, I say so. I help you find the service you need and tell your case to the lawyer, who is the one who answers you.', 'Ich bin Leo, die Eule von Juris. Ich bin kein Anwalt und kein Mensch, und auch keine künstliche Intelligenz, die Antworten erfindet: Ich antworte mit dem, was die Kanzlei geschrieben hat, und was ich nicht weiß, sage ich Ihnen. Ich helfe Ihnen, die passende Leistung zu finden und Ihren Fall dem Juris-Anwaltsteam zu schildern, das Ihnen dann antwortet.') }]; }],
    [/\b(cuanto cuesta|cuanto cobran|precio|precios|tarifa|honorarios|how much|price|prices|cost|fees?)\b/, 'bright', function () { return [{ text: T('Cada servicio tiene su precio publicado, fijo o en porcentaje. Dígame qué necesita y le enseño el suyo.', 'Every service has its price published, fixed or as a percentage. Tell me what you need and I will show you yours.', 'Jede Leistung hat ihren veröffentlichten Preis, fest oder als Prozentsatz. Sagen Sie mir, was Sie brauchen, und ich zeige Ihnen Ihren.'), links: [{ u: '/servicios', t: T('Ver todos los servicios y precios', 'See all services and prices', 'Alle Leistungen und Preise ansehen') }] }]; }],
    [CONTACT, 'determined', function () { return [{ text: T('Claro. Puede agendar una consulta con el abogado, o enviarle su caso por escrito ahora mismo.', 'Of course. You can book a consultation with the lawyer, or send your case in writing right now.', 'Gern. Sie können eine Beratung mit einem Anwalt oder einer Anwältin von Juris vereinbaren oder Ihren Fall gleich jetzt schriftlich senden.'), links: [{ u: D.consult, t: T('Agendar una consulta', 'Book a consultation', 'Beratung vereinbaren') }, { u: '/empezar', t: T('Enviar mi caso por escrito', 'Send my case in writing', 'Meinen Fall schriftlich senden') }], opts: [] }]; }],
    [/\b(horario|a que hora (abren|cierran|atienden)|(estan|esta|estara|siguen) abiert[oa]s?|abren (hoy|ahora|manana|los|el|en)|cuando abren|hours|are you open|is (it|the office) open|open (today|now|on (sunday|saturday|weekends?))|when do you open)\b|^(abren|abierto|open)\W*$/, 'joy', function () { return [{ text: D.office }]; }],
    [/\b(lo voy a pensar|voy a pensarlo|lo pienso|lo pensare|dejame pensarlo|dejeme pensarlo|despues (le|les|te) escribo|luego (vuelvo|le escribo)|i will think about it|i'll think about it|let me think)\b/, 'tender', function () { return [{ text: T('Claro, piénselo con calma: no hay prisa ni compromiso. La oficina digital está abierta las 24 horas, todos los días; cuando quiera, aquí estoy.', 'Of course, take your time: there is no rush and no commitment. The digital office is open 24 hours a day, every day; whenever you like, I am here.', 'Natürlich, überlegen Sie in Ruhe: Es gibt keine Eile und keine Verpflichtung. Das Digitale Büro ist rund um die Uhr geöffnet, jeden Tag; wann immer Sie möchten, bin ich hier.') }]; }],
    [/\b((eso )?no es (lo que|eso lo que) (pregunte|quise decir|quiero|necesito)|no me (entendiste|entendio|entiende)|me entendiste mal|that'?s not what i (asked|meant)|you (did not|didn'?t) understand)\b/, 'sorry', function () { return [{ text: T('Perdone, le entendí mal. Dígamelo con otras palabras, o cuénteme su caso y se lo paso al abogado, que sí puede responderle.', 'Sorry, I misunderstood. Tell me in other words, or tell me your case and I will pass it to the lawyer, who can answer you.', 'Entschuldigung, da habe ich Sie falsch verstanden. Sagen Sie es mir mit anderen Worten, oder erzählen Sie mir Ihren Fall, und ich gebe ihn an das Juris-Anwaltsteam weiter, das Ihnen antworten kann.'), links: [{ u: '/empezar', t: T('Enviar mi caso', 'Send my case', 'Meinen Fall senden') }] }]; }],
    // A general question about rights, with no topic yet: the library, then one question for the topic (a named topic goes to the law itself)
    [RIGHTS_Q, 'listening', function () { return [{ text: T('La Biblioteca Juris explica las leyes dominicanas en palabras sencillas: lo que cada una le da y lo que le pide. Dígame el tema (alquiler, trabajo, herencia, tránsito, familia…) y le digo qué ley le toca.', 'The Juris Library explains Dominican laws in plain words: what each one gives you and what it asks of you. Tell me the topic (rent, work, inheritance, traffic, family…) and I will tell you which law applies.', 'Die Juris-Bibliothek erklärt die dominikanischen Gesetze in einfachen Worten: was jedes Ihnen gibt und was es von Ihnen verlangt. Nennen Sie mir das Thema (Miete, Arbeit, Erbe, Verkehr, Familie …), und ich sage Ihnen, welches Gesetz gilt.'), links: [{ u: '/leyes', t: T('Abrir la Biblioteca Juris', 'Open the Juris Library', 'Die Juris-Bibliothek öffnen') }] }]; }],
    [/^(tengo|tenia|hay) (una )?(pregunta|duda|consulta)|^(una|otra) (pregunta|duda)|^(i have|got) a question|^quick question/, 'listening', function () { return [{ text: T('Claro, dígame. Le respondo con lo que la firma tiene escrito, o le digo con honestidad si no lo sé.', 'Of course, go ahead. I answer with what the firm has written, or tell you honestly if I do not know.', 'Gern, fragen Sie. Ich antworte mit dem, was die Kanzlei geschrieben hat, oder sage Ihnen ehrlich, wenn ich es nicht weiß.') }]; }],
    [/^(perdon[ae]?|disculp[ae]|me equivoque|sorry|my mistake|i made a mistake)( gracias)?\W*$/, 'listening', function () { return [{ text: T('No pasa nada. Dígame.', 'No problem at all. Go on.', 'Kein Problem. Erzählen Sie weiter.') }]; }],
    [/^(gracias|muchas gracias|mil gracias|thanks|thank you)\b/, 'grateful', function () { return [{ text: say('gratitude') || T('Con mucho gusto.', 'My pleasure.', 'Sehr gern.') }]; }],
    [/\b(que (dia|fecha) es hoy|que dia es|que hora es|what (day|date|time) is it|what is the date)\b/, 'bright', function () { var d = new Date(); return [{ text: T('Hoy es ', 'Today is ', 'Heute ist ') + d.toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' }) + T(', y son las ', ', and it is ', ', und es ist ') + d.toLocaleTimeString(LOC, { hour: 'numeric', minute: '2-digit' }) + T('. La oficina digital está abierta: recibe casos a cualquier hora, todos los días.', '. The digital office is open: it takes cases at any hour, every day.', ' Uhr. Das Digitale Büro ist geöffnet: Es nimmt Fälle rund um die Uhr an, jeden Tag.') }]; }],
    [/^(adios|chao|chau|bye|goodbye|hasta (luego|pronto|manana|la proxima)|nos vemos|see you)\b/, 'joy', function () { return [{ text: T('¡Hasta pronto! Aquí estaré, de día y de noche, cuando me necesite.', 'See you soon! I will be here, day and night, whenever you need me.', 'Bis bald! Ich bin hier, Tag und Nacht, wann immer Sie mich brauchen.') }]; }],
    [/^(ok|okay|okey|vale|bien|bueno|perfecto|entendido|entiendo|listo|de acuerdo|ah ok|ya|got it|alright|fine|great|cool)( gracias| thanks)?$/, 'listening', function () { return [{ text: T('Perfecto. ¿Hay algo más en lo que le pueda ayudar?', 'Great. Is there anything else I can help you with?', 'Sehr gut. Kann ich Ihnen sonst noch helfen?') }]; }],
    [/^(ayuda|ayudame|ayudeme|help|help me|socorro)$/, 'determined', function () { return [{ text: T('Aquí estoy. Cuénteme con sus palabras qué le pasa y le digo por dónde empezar. También puede preguntarme por el precio, los pasos o los documentos de cualquier servicio.', 'I am here. Tell me in your own words what is going on and I will tell you where to start. You can also ask me about the price, steps or documents of any service.', 'Ich bin hier. Erzählen Sie mir in Ihren eigenen Worten, worum es geht, und ich sage Ihnen, wo Sie anfangen. Sie können mich auch nach dem Preis, den Schritten oder den Dokumenten jeder Leistung fragen.') }]; }],
    [/\b(chistes?|cuentame algo gracioso|jokes?|make me laugh)\b/, 'shy', function () { return [{ text: T('Los chistes no son lo mío; lo mío es poner en orden los casos, con calma. ¿Hay algo en lo que le pueda ayudar?', 'Jokes are not my thing; mine is putting cases in order, calmly. Is there something I can help you with?', 'Witze sind nicht meine Stärke; meine Stärke ist es, Fälle in Ruhe zu ordnen. Kann ich Ihnen bei etwas helfen?') }]; }],
    [/\b(eres (muy )?(lindo|bonito|precioso|tierno|inteligente|gracioso|el mejor)|que lindo|me (gustas|caes bien)|te quiero|you are (so )?(cute|smart|great|the best)|i like you|love you)\b/, 'shy', function () { return [{ text: T('Me sonrojo… gracias. ¿En qué le puedo ayudar?', 'I am blushing… thank you. How can I help you?', 'Jetzt werde ich rot… danke. Wie kann ich Ihnen helfen?') }]; }],
    [/\b(estupido|idiota|tonto|inutil|no sirves|no sirve(s)? para nada|eres malo|stupid|idiot|useless|you suck)\b/, 'steady', function () { return [{ text: T('Siento no haberle entendido bien. Dígamelo con otras palabras y lo intento de nuevo, o envíele su caso directamente al abogado.', 'I am sorry I did not understand you well. Tell me in other words and I will try again, or send your case straight to the lawyer.', 'Es tut mir leid, dass ich Sie nicht richtig verstanden habe. Sagen Sie es mir mit anderen Worten, und ich versuche es noch einmal, oder senden Sie Ihren Fall direkt an das Juris-Anwaltsteam.'), links: [{ u: '/empezar', t: T('Enviar mi caso', 'Send my case', 'Meinen Fall senden') }] }]; }]
  ];
  var STOP = /^(pagar|pagarle|nada|nadie|algo|para|pero|como|cuando|donde|porque|quiero|necesito|tengo|hacer|hacerlo|hacerla|puedo|puede|pueden|saber|ahora|ayuda|ayudar|favor|gracias|esta|este|esto|esos|esas|unos|unas|desde|hasta|sobre|entre|tambien|muy|mas|que|los|las|del|con|por|una|uno|mis|sus|the|and|for|with|that|this|have|need|want|from|about|what|when|where|they|them|been|were|would|could|should)$/;

  // The service a lawyer would think of first for each kind of matter; words in the text can refine it.
  var MAIN = { trabajo: ['prestaciones-reclamo'], alquiler: ['alquiler', 'desalojo'], familia: ['divorcio'], herencia: ['sucesion'], deuda: ['cobro', 'deudas'], accidente: ['accidente-transito'], inmueble: ['compraventa'], vehiculo: ['vehiculo-tramites', 'vehiculo'], empresa: ['srl', 'marca'], migracion: ['residencia-temporal'], violencia: ['violencia'] };
  var FROM_ABROAD = LG === 'es' ? 'compraventa' : 'compra-extranjeros';
  var REFINE = [
    // Someone hurts them at home: protection leads, also when they speak of a divorce; the accused is another service
    [/^(?!.*\b(me acus\w*|me denunci\w*|accused|falsely)\b).*\b(marido|espos[oa]|pareja|novi[oa]|ex|husband|wife|boyfriend|girlfriend|partner|spouse)\b.*\b(threaten\w* (me|to)|me (pega\w*|pego|golpe\w*|maltrat\w*|agred\w*|amenaz\w*|esta (golpe|peg|maltrat)\w*)|(hits?|hitting|beats?|beating|hurts?|hurting|abus\w*) me)\b/, 'violencia', 1],
    // A child who is pregnant, or an adult with a child: never good news
    [/\b(de|tiene|con|is|aged?) 1[0-7]( anos)?\b.*\b(embarazad\w*|pregnant)|\b1[0-7][- ]year[- ]old\b.*\bpregnant|\b(embarazad\w*|pregnant)\b.*\b(de|tiene|is|aged?) 1[0-7]( anos)?\b(?! (semanas|weeks))/, 'agresion-sexual', 1],
    [/\b(mi ex|la (mama|madre)|el (papa|padre)|my ex\w*|(his|her|their|the) (mother|father)|she|he|ella)\b.*\b(no me (deja|dejan|permite)|won'?t let me|will not let me|doesn'?t let me)\b.*\b(ver|see)\b.*\b(hij\w*|nin[oa]s?|son|daughter|kids?|child(ren)?)\b/, 'hijos', 1],
    [/\b(estafaron|estafo|enganaron|scammed|defrauded|cheated)\b.*\b(solar|terreno|casa|apartamento|villa|land|house|condo|apartment|property)\b/, 'estafa-inmobiliaria', 1],
    [/\bno (puedo|aguanto) mas con (las|mis|tantas) deudas\b|\bno puedo pagar (las|mis|tantas) deudas\b|^(le |les |yo )*debo (dinero|mucho|cuartos)\b|\ble debo (dinero |cuartos )?al banco\b|\bi owe (them|him|her|money|a lot|the bank|my bank|the credit card|\w+ thousand)\b|^(i have|i am in|tengo) (a lot of |many |muchas |a )?(debts?|deudas?)\W*$|\b(can'?t|cannot) (pay|keep up with) (my|the) debts?\b/, 'deudas', 1],
    [/^(?!.*\b(agua|filtra\w*|gotera\w*|humedad|constru\w*|obra|water|leak\w*|build\w*)\b).*\b(problemas?|pleitos?|lio|pelea|ruidos?|bulla|musica|issues?|problems?|trouble|noise|noisy|music)\b.*\b(vecin\w*|neighbou?rs?)\b|\b(vecin\w*|neighbou?rs?)\b.*\b(ruidos?|bulla|musica|noise|noisy|music)\b/, 'vecinos', 1],
    [/\bme (asaltaron|atracaron)\b|\bi (was|got) (robbed|mugged)\b/, 'robo-recuperacion', 1],
    [/\b(landlord|caser[oa]|duen[oa])\b.*\b(evicting|to evict|kick\w* (me|us) out|throw\w* (me|us) out|wants? (me|us) out|(me|nos) quiere\w* (sacar|desalojar|botar)|sacar(me|nos))\b/, 'inquilino', 1],
    [/^(i mean |quise decir )?(to )?(rent|alquilar|alquilarl[oa])\W*$/, 'alquiler', 1],
    [/^(?!.*\b(hipoteca\w*|mortgage\w*|hered\w*|inherit\w*|herman\w*|extranjero|exterior|abroad|tax\w*|impuestos?|ganancia|ex|divorc\w*|mejoras?|sin titulo|papeles|title|inquilin\w*|tenants?|partner|socio|auction|embarg\w*)\b).*\b(vender|vendiendo|sell|selling)\b (mi|la|una|un|el|my|a|the|our|nuestra) (casa|apartamento|solar|terreno|villa|finca|house|home|condo|apartment|land|property|villa)\b/, 'compraventa', 1],
    [/\brent (it|them|my \w+|the \w+) out\b|\brent out (my|the|a)\b/, 'alquiler', 1],
    [/^(?!.*\b(aument\w*|rebaj\w*|subir|bajar|exterior|extranjero|atras\w*|increase|reduce|abroad)\b).*\b(quiero|necesito|pedir|reclamar|solicitar)\b.*\bpension( alimen\w*)? (de|para) (mis?|los|nuestros) (hij\w*|nin\w*)\b/, 'hijos', 1],
    [/\bme embargaron\b|\b(froze|seized|garnish\w*) my (bank )?(accounts?|wages|car|house)\b/, 'levantamiento-embargo', 1],
    [/^((alguien|una persona|un (amigo|cliente|primo)|mi \w+) )?me deben? (mucho |un )?(dinero|cuartos)\W*$|^(someone|somebody|they|he|she|a (friend|client)|my \w+) owes? me( a lot of)? money\W*$/, 'cobro', 1],
    // Their own will, not one somebody left
    [/^(?!.*\b(muri\w*|fallec\w*|dejo|impugn\w*|encontr\w*|busc\w*|anular|extranjero|died|passed|left|found|find|contest\w*|challenge\w*|abroad|foreign)\b).*\b(necesito|quiero|quisiera|hacer|need|want|make|write|like)\b.{0,25}\b(mi|un|el|my|a) (testamento|will)\b/, 'testamento', 1],
    // A plain purchase of a home or land, also with the German verb at the end; an auction, a mortgage, a stalled project or title doubts are other services
    [/^(?!.*\b(subasta|auction|foreclos\w*|hipoteca\w*|mortgage\w*|loan|en planos|off.plan|parad[oa]|stalled|stopped|inherit\w*|papeles|titulo|deslind\w*|title|tenant|vendi|sold|sell|llc|tax\w*|impuestos?)\b)(?=.*\b(buy|buying|purchase|purchasing|(quiero|queremos|quisiera|voy a|vamos a|pienso|deseo|estoy|estamos) (comprar|comprando))\b).*\b(house|home|condo|condominium|villa|apartment|flat|land|lot|property|real estate|casa|apartamento|solar|terreno|villa|inmueble|finca)\b/, FROM_ABROAD, 1],
    // Moving here to live, without a child's papers or a body to bring
    [/^(?!.*\b(child|children|kids?|son|daughter|hij[oa]s?|nin[oa]s?|body|remains|cuerpo|restos|car|carro)\b)(?=.*\b(emigrat\w*|immigrat\w*|relocat\w*|mov(e|ing)|mudar\w*|irme a vivir)\b).*\b(dr|dominican republic|republica dominicana|santo domingo|punta cana|puerto plata|sosua|cabarete|las terrenas|samana|santiago)\b|^(?!.*\b(child|children|kids?)\b).{0,20}\bemigrate\W*$/, 'relocalizacion', 1],
    // Retired: taxes when they ask about taxes; living here on the pension otherwise; a pension that is not paid is neither
    [/^(?=.*\b(tax\w*|impuestos?|social security|exempt\w*|exoner\w*)\b).*\b(retirad[oa]s?|jubil\w*|pensionad[oa]s?|pensioner|rentista|retired?|retirement|retiree|retiring)\b/, 'impuestos-pensionados', 1],
    [/^(?!.*\b(tax\w*|impuestos?|exempt\w*|exoner\w*|no (me|le) (pagan?|llega|dan)|afp|idss)\b)((?=.*\b(liv(e|ing)|resid\w*|visa|vivir|mudar\w*|move|moving|dr|dominican republic|republica dominicana)\b).*\b(retirad[oa]s?|jubil\w*|pensionad[oa]s?|pensioner|rentista|retirarme|retired?|retirement|retiree|retiring)\b|(i am|i'm|im|we are|soy|estoy) (a |an |now |already |ya )*(retired|pensioner|retiree|pensionad[oa]|jubilad[oa]|retirad[oa])\W*$|^(retired|pensioner|retiree|pensionad[oa]|jubilad[oa])\W*$)/, 'residencia-inversion', 1],
    [/^(?!.*\b(ladron\w*|rob\w*)\b).*\bse (me |nos )?(metio|metieron|instalo|instalaron)\b.*\b(solar|terreno|finca|parcela|casa|propiedad)\b/, 'invasion', 1],
    [/\b[qk]u?it\w* (la|mi|nuestra) (casa|gasa|apartamento)\b.*\bbanco\b|\bbanco\b.*\b[qk]u?it\w* (la|mi|nuestra) (casa|gasa|apartamento)\b/, 'ejecucion-hipotecaria', 1],
    [/\bme (robaron|atracaron|asaltaron)\b.*\b(telefono|celular|cartera|bolso|motor|moto|carro|vehiculo|pasola|laptop|computadora)\b|\b(my|the) (phone|wallet|bag|car|motorcycle|laptop) (was|got) stolen\b|\bstole my (phone|wallet|bag|car|motorcycle|laptop)\b/, 'robo-recuperacion', 1],
    [/\b(cita|citaron|citacion)\b.*\b(tribunal|juzgado)\b|\bsummon\w*\b.*\bcourt\b/, 'defensa-demanda', 1],
    [/^(?!.*\b(bot\w*|despid\w*|liquid\w*|prestaciones|accidente|fired)\b).*\btrabajo\b.*\bno me (han )?pag\w*/, 'salarios-atrasados'],
    [/\bdeport(ar\w*|ad[oa]|acion|ed|ation)?\b/, 'deportacion'],
    [/\b(here\w*|herencia|sucesion)\b.*\b(herman\w*|coherederos|herederos|familia\w*|sobrin\w*|tios?)\b.*\b(no (quiere\w*|firma\w*|acepta\w*|se pone\w* de acuerdo)|se nieg\w*)|\b(herman\w*|coherederos)\b.*\bno (quiere|quieren) (firmar|vender|dividir|repartir)|\b(siblings?|brothers?|sisters?)\b.*\b(won'?t|refuse\w*|will not) (sign|sell)/, 'particion-judicial'], [/\b(here\w*|herencia)\b.*\b(herman\w*|coherederos)\b|\b(herman\w*)\b.*\b(here\w*|herencia)\b|\b(vender|dividir|repartir) (una|la|el|un) (casa|apartamento|terreno|solar|inmueble) (heredad\w*|de la herencia)/, 'particion-inmueble'], [/\b(carro|vehiculo|yipeta|jeepeta|motor|motocicleta|moto|guagua|camion|car|vehicle|truck)\b.*\b(matricula|traspas\w*|placa|marbete|oposicion|title|registration)\b|\b(matricula|marbete)\b/, 'vehiculo-tramites'], [/\b(formaliz\w*|negocio informal|sin papeles|legalizar (mi|el) negocio|informal business|formali[sz]e)\b/, 'formalizacion-negocio'], [/\binquilin\w*\b.*\b(no (me )?(paga|pagan|ha pagado|quiere pagar)|sin pagar|meses (sin|que no)|debe \w* meses)\b|\btenant\b.*\b(not paying|hasn'?t paid|won'?t pay|stopped paying)\b/, 'desalojo'], [/\b(necesito|hace falta|conviene|vale la pena|deberia hacer|do i need|should i (make|have|write))\b.*\b(testamento|a will)\b/, 'testamento'], [/pension alimen\w*|manutencion|custodia|guarda|visitas|ver a (mis|mi|los) hij\w*|no me deja(n)? ver|quitar(me)? (a )?(mis|los|mi) (hij\w*|nin\w*)|child support|custody/, 'hijos'], [/hipoteca|mortgage|foreclos|banco\b.*\b(casa|apartamento)\b|\b(casa|apartamento)\b.*\bbanco/, 'ejecucion-hipotecaria'], [/embarazad\w*|maternidad|licencia (de|por) (maternidad|paternidad)|pregnan\w*|maternity/, 'maternidad'], [/desaloj|evict|inquilin\w*\b.*\bno (quiere|se quiere) (devolver|salir|irse|entregar|desocupar)/, 'desalojo'], [/(devolver|devuelve|devuelven|devolverme|give back|return) (el |mi |my |the )?(deposito|deposit)|(deposito|deposit) back/, 'inquilino'], [/(invad\w*|invasion|ocup\w* (mi|el) (terreno|solar)|construy\w* en mi (terreno|solar)|squatter)/, 'invasion'], [/lindero|construy\w* en mi (terreno|solar)|boundar/, 'servidumbre'], [/\b(cuerpo|restos|cadaver|body|remains)\b.*\b(traer\w*|llevar\w*|enviar\w*|mandar\w*|trasladar\w*|bring|send|ship|fly)\b|\b(traer\w*|llevar\w*|enviar\w*|mandar\w*|trasladar\w*|bring|send|ship|fly)\b.*\b(cuerpo|restos|cadaver|body|remains)\b|\brepatri\w*/, 'repatriacion-restos'], [/\b(murio|fallecio|fallecid[oa]|died|passed away)\b.*\b(nunca|never|no|sin|without)\b.*\b(reconoc\w*|acknowledg\w*|recogni[sz]\w*)|\b(reconoc\w*|acknowledg\w*|recogni[sz]\w*)\b.*\b(murio|fallecio|died|passed away)\b/, 'paternidad-post-mortem'], [/\b(murio|fallecio|fallecid[oa]|difunt\w*|died|passed away)\b/, 'sucesion'], [/(me llego|recibi|me dieron|me entregaron|me notificaron|i got|i received) (un |una |el |la |a )?(papel|acto|citacion|notificacion|demanda|intimacion|summons|lawsuit|court paper)|alguacil/, 'defensa-demanda'], [/adopt\w*|adopcion/, 'adopcion'], [/\bmi (hij[oa]|espos[oa]|marido|mujer|herman[oa]|papa|mama|padre|madre|pareja|novi[oa]|sobrin[oa]|nieto|primo)\b.*\b(pres[oa]|detenid[oa]|arrestad[oa]|en la carcel|lo agarraron|la agarraron|se lo llevaron)\b|\bmy (son|daughter|husband|wife|brother|sister|father|mother|partner)\b.*\b(arrested|in jail|detained)\b/, 'familiar-detenido'], [/\b(me (arrestaron|detuvieron|acusan|acusaron|denunciaron)|tengo una (acusacion|denuncia)|i was (arrested|charged)|accused)\b/, 'defensa-penal'], [/\b(me demandaron|me demando|me pusieron una demanda|me llego una demanda|recibi una demanda|i was sued|i got sued|they sued me|being sued)\b/, 'defensa-demanda'], [/\b(testamento|will)\b.*\b(hacer|redactar|preparar|dejar|otorgar|make|write)\b|\b(hacer|redactar|preparar|dejar|otorgar|make|write) (un |mi |a |my )?(testamento|will)\b/, 'testamento'], [/\b(se (fue|llevo|los llevo|las llevo)|sac\w+|llev\w+|retien\w*)\b.*\b(nin[oa]s?|hij[oa]s?|menor\w*|children|kids)\b.*\b(otro pais|exterior|extranjero|fuera del pais|another country|abroad)\b|\b(took|taken)\b.*\b(children|kids|son|daughter)\b.*\b(abroad|another country)\b/, 'restitucion-menores'], [/\b(acos\w*|hostig\w*|harass\w*|discrimin\w*)\b.*\b(jefe|trabajo|empleador|supervisor|boss|work)\b|\b(jefe|supervisor|boss)\b.*\b(acos\w*|hostig\w*|harass\w*)\b/, 'acoso-laboral'], [/\b(ciudadania|nacionalidad|naturaliz\w*|citizenship|naturali[sz]\w*)\b/, 'nacionalidad'], [/\b(liquidacion|liquidarme|prestaciones|cesantia|preaviso)\b/, 'prestaciones-reclamo'], [/(me van a|me quieren|van a) embargar|me embargaron|(tengo|tenemos) (una )?deudas?\b|no puedo pagar (el|la|mi|mis) (prestamo|tarjeta|deuda)|i owe|debt collector/, 'deudas'], [/\b(seguro|aseguradora|poliza|insurance|insurer)\b.*\b(no (me |nos )?(quiere|quieren)? ?(pagar|paga|pagan|cubr\w*|reconoc\w*)|neg\w*|rechaz\w*)|(won't|will not|refus\w* to) pay\b.*insur|insur\w*.*(won't|will not|refus\w* to) pay/, 'seguro-reclamo'], [/revoc\w* (el |un |mi |del )?poder|quitar(le)? (el|un) poder|revoke/, 'revocacion-poder'], [/\b(un|el|una|dar(le)?|hacer|necesito un) poder\b|power of attorney/, 'poder'], [/marca|trademark/, 'marca'], [/(divorc\w*|espos[oa]|marido|mujer|pareja|conyuge)\b.*\b(no (quiere|acepta)|se niega)|sin que (el otro|la otra|el|ella|mi (esposo|esposa|pareja)) (firme|quiera|acepte)|sin (su )?(firma|consentimiento)|contested/, 'divorcio-contencioso'], [/\b(divorc\w*|separ\w*)\b.*\b((de )?(mutuo )?acuerdo|mutuo|(por )?(las )?buenas|buena forma|amistos\w*|amicabl\w*|mutual\w*|both agree|we agree|good terms)\b|\b((de )?mutuo acuerdo|mutuo|(por )?las buenas|buena forma|amistos\w*|amicabl\w*|mutual\w*|good terms)\b.*\b(divorc\w*|separ\w*)\b|\b(espos[oa]|marido|mujer|pareja|husband|wife|spouse) (y |and )?(yo|i)\b.*\b(divorc\w*|separ\w*)\b/, 'divorcio'], [/^(?!.*\b(exterior|extranjero|otro pais|fuera del pais|abroad|overseas|another country|outside|delaware|florida|sucursal|branch)\b).*\b(abrir|formar|crear|constituir|montar|registrar|poner|empezar|iniciar|open|start|set up|setting up|form|create|incorporate|register)\b (una |un |mi |la |el |nuestra |a |my |our |the )?(nueva |new |own |propia )?(empresa|compania|sociedad|negocio|srl|company|business|llc)\b/, 'srl'], [/accidente (de|en el) trabajo|work accident/, 'accidente-trabajo'], [/\b(empresa|compania|jefe|patron|empleador|company|employer|boss)\b.*\b(me (propone\w*|ofrece\w*|plantea\w*)|propos\w*|offer\w*)\b.*\b(me vaya|irme|salir|renunci\w*|leave|go|quit|resign)\b|\b(salida|irme|me vaya) (por las buenas|de mutuo acuerdo)|\b(exit|severance) (deal|package)|leave on good terms|amicabl\w*.*\b(leave|go)\b/, 'acuerdo-salida'], [/\b(me (botaron|despidieron|echaron|cancelaron|sacaron del trabajo)|despid\w*|despido|i (was|got|have been) ([^.?!]{0,30} )?(fired|laid off|let go|dismissed|terminated)|they fired me|fired me|laid me off)\b/, 'prestaciones-reclamo']];
  // The same sure rules for English messages (also the English that German is glossed into), read before the ones above:
  // the plain cases where a general rule would name the wrong neighbour. Foreign places say "abroad" here.
  var AWAY = '(abroad|overseas|the us|the u\\.?s\\.?a?|usa|america|united states|the states|new york|new jersey|nyc|bronx|queens|boston|philly|philadelphia|miami|florida|massachusetts|puerto rico|spain|madrid|barcelona|italy|milan|germany|france|switzerland|canada|toronto|uk|england|london|europe)';
  var away = function (src) { return new RegExp(src.replace(/AWAY/g, AWAY)); };
  var REFINE_EN = [
    // "died": a machine is no estate; money at a bank, a body to bring home and a death on a trip have their own service
    [/\b(engine|motor|transmission|gearbox)\b.*\b(died|broke|failed|blew)\b|\b(bought|sold me) (a |an )?(used |second.?hand )?(car|jeep|truck|suv|motorcycle|motorbike|scooter)\b.*\b(broke|broken|died|defect\w*|problems?|won'?t start|lemon)\b/, 'vehiculo-defectuoso', 1],
    [/\b(died|passed away)\b.*\b(bank|account|savings|banco|banreservas|life insurance)\b|\b(bank|account|savings)\b.*\b(died|passed away)\b/, 'bienes-fallecido'],
    [/\b(died|passed away)\b.*\b(bring|take|fly|get|send) (her|him|them|the body) (back |home)/, 'repatriacion-restos', 1],
    // Children abroad, a parent who pays from abroad, a claim that reaches someone abroad
    [away('\\b(sued|suing|summon\\w*|demand\\w*|claim\\w*|filed)\\b(?=.*\\bchild support\\b).*\\b(i am|i\'?m|i live|living) (in |now in )?AWAY\\b|\\bchild support\\b.*\\bagainst me\\b.*\\bAWAY\\b'), 'pension-demandado-exterior', 1],
    [/\b(being sued|sued|suing me|jailed|arrest(ed)?|warrant)\b.*\bchild support\b/, 'demandado-pension', 1],
    [away('^(?!.*\\b(against me|sued|suing me)\\b)(?=.*\\b(child support|(money|pay\\w*|sends?|support) (for )?(the |my |our )?(kids?|child|children))\\b)(?=.*\\b(father|dad|mother|mom|husband|wife|ex)\\b).*\\b(in|to) (the )?AWAY\\b'), 'pension-exterior', 1],
    [/\bborn (in (?!the dr\b|the dominican|dominican|santo|punta|puerto|santiago|bavaro|sosua|la |san )|abroad\b).*\bdominican (citizen\w*|nationality|passport)\b|\bborn\b.*\bto dominican (parents?|mother|father|mom|dad)\b/, 'nacionalidad-descendencia'],
    [/\b(grandmother|grandfather|grandma|grandpa|grandparents?|great.grand\w+)\b.*\b(spanish|italian|french|portuguese|european|birth record|records?)\b.*\b(citizenship|nationality|passport)\b/, 'ascendencia', 1],
    [/\badopt\w*\b.*\b(her|his|my (wife|husband|partner|girlfriend|boyfriend|spouse)'?s) (daughter|son|kids?|child|children)\b|\badopt\w* my step\w+/, 'adopcion-hijo-conyuge', 1],
    [away('^(?!.*\\bi (want|need|plan) to\\b).*\\b(afraid|scared|worried|threat\\w*|stop|prevent|going to|will|wants? to|might)\\b.*\\b(tak(e|ing)|leav(e|ing) with|fly(ing)?( out)?)\\b.*\\b(kids?|child|children|son|daughter|baby)\\b.*\\b(out of|leave|away from) (the )?(country|dominican|dr)\\b'), 'impedimento-salida-menor', 1],
    [/\b(lower|reduce|raise|increase|change)\b.*\bchild support\b/, 'revision-pension', 1],
    [/^(?!.*\b(custody|live|move|good|refus\w*|wants?|afraid|scared)\b(?! to take my).*\bmy (kids?|children|son|daughter)\b)(?=.*\bmy (kids?|children|son|daughter|baby)\b).*\b(vacation|holidays?|trip|travel\w*|fly)\b/, 'viaje-menor'],
    [/\b(won'?t|doesn'?t|refuses to|not) let(ting)? me see my (kids?|children|son|daughter|baby)\b/, 'hijos'],
    // Family and papers across the border
    [away('^(?=.*\\b(divorced?|divorce decree)\\b)(?=.*\\b(valid|count|counts|recogni[sz]ed?|register(ed)?)\\b).*\\bAWAY\\b'), 'exequatur', 1],
    [away('\\b(in jail|in prison|arrested|detained|locked up)\\b.*\\b(in|at) (the )?AWAY\\b'), 'detenidos-exterior', 1],
    [/\bchanged (my|her|his) (last )?name\b.*\b(cedula|id|passport|papers|documents|birth certificate)\b/, 'cambio-nombre-exterior'],
    [/\bcedula\b.*\b(expired|ran out|renew\w*)\b.*\b(live|living|am|i'?m) in\b|\brenew\w*\b.*\b(cedula|dominican passport)\b.*\b(from|in) /, 'cedula-pasaporte', 1],
    [/\bresiden\w* (card |permit )?(expired|lapsed|ran out)\b.*\b(abroad|away|out of the country|outside|stuck in|while i was in)\b|\bout of the country\b.*\bresiden\w*/, 'permiso-reentrada', 1],
    [/\bgot married (in|here)\b.*\b(register|valid|recogni[sz]ed)\b.*\b(back (in|home)|at home)\b/, 'matrimonio-extranjero', 1],
    [/\bworked\b.*\b(years|months)\b.*\bpension\b|\bpension\b.*\bworked in\b.*\band\b/, 'convenio-seguridad-social', 1],
    // Powers of attorney: taking one back and one that was abused are not making one
    [/\b(cancel|revoke|take back|withdraw|undo|end)\b.*\bpower of attorney\b/, 'revocacion-poder', 1],
    [/\bpower of attorney\b.*\b(sold|stole|kept|hasn'?t|has not|didn'?t|won'?t|nothing|without (my|telling))\b|\b(sold|stole|mortgaged)\b.*\bwith (my|the) power of attorney\b/, 'abuso-poder', 1],
    [/^(?!.*\b(abroad|foreign\w*|expat|canad\w*|americ\w*|left|find|contest|challenge|copy|died|passed|florida|new (york|jersey)|dominican (will|property))\b).*\b(make|write|need|want|draft|prepare) (a|my) will\b/, 'testamento', 1],
    [/\bborn (in|here).*\b(we are|we're|were both|both|he|she|i am|i'?m|passport)\b.*\b(canadian|american|german|italian|french|spanish|british|foreigners?|swiss|dutch|russian)\b/, 'nacimiento-hijo-extranjeros'],
    [away('\\b(a|my|the) will\\b.*\\b(live|living) (in )?(the )?AWAY\\b|\\bdominican will\\b'), 'testamento-extranjeros', 1],
    [/\b(siblings?|brothers?|sisters?|heirs|cousins?)\b.*\b(won'?t|refuses?|will not|do(es)?n'?t|can'?t) (want to |agree|sell|sign|divide|split)/, 'particion-judicial', 1],
    [/\b(is|will) my (american|us|canadian|british|spanish|foreign) will\b.*\b(good|valid|work|count|recogni[sz]ed)\b/, 'testamento-extranjero', 1],
    [/\b(back|recover|regain|lost|renounce|give up)\b.*\bmy (dominican )?(citizenship|nationality)\b/, 'renuncia-recuperacion-nacionalidad', 1],
    [/\b(divorce|end the marriage|end my marriage)\b.*\b(doesn'?t (want|agree)|won'?t (sign|agree)|refuses?|against it)\b/, 'divorcio-contencioso', 1],
    [/\b(fire|lay off|let go( of)?|dismiss) (\d+|several|some|half|many|most|all) (\w+ )?(people|workers|employees|staff)\b/, 'reduccion-personal', 1],
    [/\b(su(ing|ed)|sue) (me|us)\b/, 'defensa-demanda'],
    [/\bimport\w*\b.*\b(cars?|vehicles?|trucks?|jeeps?|motorcycles?|suvs?)\b/, 'importacion-vehiculo', 1],
    [/\b(someone|somebody|neighbou?r|people|they|he|she|strangers?|a (man|woman|family|guy))\b.*\b(building|construct\w*|built|moved|living)\b.*\b(on|onto) my (lot|land|plot|farm)\b/, 'invasion'],
    [/^(?!.*\b(avoid|make sure|not get\w*|before|safe|is it|is this)\b).*(?:\b(scam\w*|tricked|fake|fraud\w*|defrauded)\b.*\b(villa|condo|house|apartment|apartamento|lot|land|property)\b|\b(villa|condo|house|apartment|apartamento|lot|land|property)\b.*\b(was a scam|scammed me|was fake)\b)/, 'estafa-inmobiliaria', 1],
    [/^(?!.*\b(kids?|child|children|son|daughter|baby)\b).*\b(split\w*|separat\w*|br(eak|oke|eaking) up)\b.*\b(girlfriend|boyfriend|not married|never married|unmarried)\b/, 'bienes-union-libre', 1],
    [/^(hi,? |hello,? )?i (was|got|have been|am being) (arrested|charged|accused)\b(?!.*\b(tourist|vacation|holiday|hotel|airport)\b)/, 'defensa-penal', 1],
    [/\b(rent|lease) (a|an) (\w+ )?(apartment|apartamento|house|place|condo|room|villa|office|shop)( (in|near|from|for|to live)\b.*)?\W*$/, 'alquiler'],
    [/\b(release|remove|cancel|lift)\b.*\bmortgage\b/, 'hipoteca', 1],
    [/\bwon (my|the|our|a) (law ?suit|case|judg\w*)\b.*\b(pay|paid|collect|nothing)\b/, 'ejecucion', 1],
    [/\b(car|truck|vehicle|motorcycle|jeep|machinery|equipment)\b.*\bas (security|collateral|a guarantee)\b/, 'garantia-mobiliaria', 1],
    [/^(?!.*\b(fired|laid off|let go|dismissed|haiti\w*|foreign\w*|venezuela\w*|passport|insur\w*|bank|tenant)\b).*\b(boss|employer|company|job|work|hotel|resort|restaurant)\b.*\b(hasn'?t|haven'?t|won'?t|didn'?t|doesn'?t|never|not|refuses to) (yet )?(pay|paid|paying) (me|my (wages|salary|pay))\b/, 'salarios-atrasados', 1],
    [/\brepossess\w*\b/, 'vehiculo-financiado', 1],
    [/\bregister\w*\b.*\b(car|truck|jeep|suv|motorcycle|motorbike|scooter)\b/, 'vehiculo-tramites', 1],
    // Property: a loan to buy, checks before buying, taxes on a sale, a purchase undone
    [/^(?!.*\b(foreclos\w*|take|taking|behind|late|paid off|pay off|register|release|cancel|sell\w*)\b)(?=.*\b(get|apply|application|qualify|want|need|take out|give me|offer|foreigner|non.?resident)\b).*\b(mortgage|home loan)\b/, 'prestamo-hipotecario', 1],
    [/^(?=.*\b(buy|buying|purchase|purchasing)\b)(?=.*\b(land|lot|plot)\b).*\b(check|look (at|for|into)|verify|review|survey(ed)?)\b/, 'due-diligence-terreno', 1],
    [/^(?!.*\b(condo|villa|apartment|apartamento|house)\b).*\b(buy|buying|own|purchase)\b.*\b((beach|ocean).?front|on the beach)\b/, 'frente-mar-areas-protegidas', 1],
    [/\btax(es)?\b.*\b(sell|selling|sold|sale of)\b.*\b(house|home|condo|villa|apartment|apartamento|land|lot|property)\b|\b(sell|selling|sold)\b.*\b(house|home|condo|villa|apartment|apartamento|land|lot|property)\b.*\btax(es)?\b/, 'ganancia-capital-inmueble', 1],
    [/^(?!.*\b(sell\w*|sold|buy\w*|exempt\w*|exemption|developer|project)\b).*\b((yearly|annual) )?property tax(es)?\b/, 'impuestos-personales', 1],
    [/^(?!.*\b(retir\w*|pension\w*|social security)\b)(?=.*\btax(es)?\b)(?=.*\b(rent|rental|house|home|condo|apartment|apartamento|land|property)\b).*\b(live|living) in (the )?(?!dr\b|dominican|santo domingo|punta cana|sosua|santiago|cabarete|puerto plata)/, 'impuestos-diaspora', 1],
    [/\b(paid|put down|gave|made) (a |the |my )?(down ?payment|deposito?|reservation)\b.*\b(condo|house|apartment|apartamento|villa|lot|property)\b.*\b(want out|changed my mind|back out|cancel|get out|refund|money back)\b/, 'rescision-compra', 1],
    [/\b(broker|agent|realtor)\b.*\bcommission\b.*\b(sold|sell|house|property|condo|sale)\b/, 'comision-inmobiliaria', 1],
    [/\b(neighbou?rs?|building|upstairs|next door|gym|bar|club)\b.*\b(noise|noisy|loud|(music|party|parties|partying) (\w+ )?(until|till|all night|every night))\b|\b(noise|noisy|loud)\b.*\b(neighbou?rs?|next door|upstairs)\b/, 'vecinos', 1],
    // A company to hold property is the company first; a mortgage already paid is taken off the title
    [/\b(open|set up|form|create|start|register)\b[^.?!]{0,25}\b(llc|company|corporation)\b.*\bto (buy|own|hold)\b/, 'srl', 1],
    [/\b(paid off|finished paying|paid in full)\b.*\b(mortgage|title|bank|house loan)\b|\bmortgage\b.*\b(is|was) paid\b/, 'hipoteca', 1],
    // Hit by a vehicle, not by a person
    [/\b(car|truck|bus|motorbike|motorcycle|scooter|moto|driver|taxi)\b.*\bhit (me|us|my)\b.*\b(took off|drove (off|away)|ran|fled|left|no insurance|uninsured)\b/, 'accidente-sin-seguro', 1],
    // Bringing staff from abroad is a permit for them, not the office's
    [/\bbring\w*\b.*\b(engineers?|workers?|employees?|staff|technicians?|chefs?|managers?)\b.*\bfrom\b/, 'permiso-trabajo', 1]
  ];
  REFINE = REFINE.slice(0, 2).concat(REFINE_EN, REFINE.slice(2));   // violence and a pregnant child come before everything
  // What people call a service when they ask its price: "¿cuánto cuesta una marca?" is registering one, not the search
  var NAMED = [[/^(hacer |quiero |necesito |i need )*(un |mi |el |a |my )?(testamento|will)$/, 'testamento'],
    [/^(?!.*(busqueda|buscar|vigilancia|renov|cesion|oposicion|objet|cancel|colectiva|personal|otros paises|aduana|internacional|search)).*\b(marcas?|trademarks?)\b/, 'marca'],
    [/^(un |una |la |el |mi )?(empresa|compania|sociedad|srl|company)$/, 'srl'],
    [/^(?!.*(vehiculo|carro|auto|motor|jeepeta|car)).*\b(traspaso|transferencia|compraventa|vender|venta|comprar|compra|buy|buying|sell|selling|purchase)\b.*\b(casa|apartamento|solar|terreno|inmueble|propiedad|house|apartment|land|property|condo|villa)\b/, 'compraventa']];
  // Words that say someone needs something but not what: with nothing else, he asks what it is about instead of naming a service
  var AREA = /^(trabajo|familia|casa|dinero|migracion|work|job|family|house|home|money|immigration|migration)$/;
  var EMPTY = /^(dos|tres|varios|varias|two|three|several|couple|papers?|paperwork|tengo|tenemos|tener|tenia|hay|necesito|necesitamos|quiero|queremos|quisiera|busco|deseo|puedo|puede|pueden|podria|problemas?|lios?|asuntos?|casos?|temas?|cosas?|algo|alguna?|alguien|legal|legales|ley|leyes|ayuda|ayudar|ayudarme|ayudenme|ayudame|ayudeme|servicios?|tramites?|papeles|documentos?|reclamar|reclamo|demandar|demanda|hacer|hago|resolver|abogad[oa]s?|consulta|pregunta|duda|urgente|favor|gracias|hola|estoy|esta|este|esto|eso|soy|muy|mas|una?|unos|unas|los|las|del|con|por|para|que|como|ahora|hoy|ayer|si|no|pues|bueno|vale|okay|dale|vamos|quien|saber|sobre|have|got|need|want|looking|help|problems?|issues?|matters?|cases?|something|thing|things|legal|law|lawyer|attorney|question|please|thanks|hello|the|and|for|with|some|any|about|this|that|there|here|you|your|can|could|would|like|get|let|lets|let's|start|started|begin|going|now|today|yes|well|just|am|im|i'm|service|services|advice|papers|documents?|otra|otro|other|else|someone|sue)$/;
  // 'area': only a broad field was named ("un problema en la casa"); 'nothing': not even that
  var vague = function (text) {
    var words = plain(Mind.norm ? Mind.norm(text) : text).split(/[^a-z0-9']+/).filter(function (w) { return w.length >= 3; });
    var left = words.filter(function (w) { return !EMPTY.test(w); });
    return left.every(function (w) { return AREA.test(w); }) ? (left.length ? 'area' : 'nothing') : '';
  };
  var finder = null, FIND_MIN = 0, FIND_NEAR = 0.3, FIND_SURE = 0.45;
  // mode: 'finder' lets a question (strict) fall back to the finder; 'sure' keeps only the finder's sure matches
  // A service Leo names: its published price on the card, and the way to start it right under the first one
  var card = function (it) {
    var id = it.u.split('#').pop();
    return { u: it.u.replace('/servicios#', '/servicios/'), t: it.show || it.t, s: (it.$ ? it.$ + ' · ' : '') + T('Ver qué incluye →', 'See what is included →', 'Leistungsumfang ansehen →'), go: id };
  };
  var services = function (text, topic, strict, mode) {
    if (!window.ldIndex) return Promise.resolve([]);
    return index().then(function (items) {
      var svc = items.filter(function (it) { return /^\/servicios#/.test(it.u); }), t = plain(text), out = [];
      var add = function (id) { var it = svc.filter(function (x) { return x.u === '/servicios#' + id; })[0]; if (it && out.indexOf(it) < 0) out.push(it); };
      if (!strict) {
        // The sure rules (REFINE) name the matter; the finder (leo-find.js: every service as a small document of its
        // name, summary, keywords and the everyday phrases written for it) often knows the more precise service within
        // it ("murió y nunca me reconoció" is paternity after death, not any succession). When it is sure of one, that
        // one leads; the rule's service follows. The matter's usual services only when neither finds anything.
        var rules = [];
        if (window.__leoRank !== 'norefine') REFINE.forEach(function (r) { if (r[0].test(t)) rules.push(r[1]); });
        var hits = [];
        if (window.LeoFind && window.__leoRank !== 'old') {
          finder = finder || window.LeoFind.build(svc, svc.reduce(function (m, it) { m[it.u.replace('/servicios#', '')] = it.p || []; return m; }, {}));
          hits = finder.search(Mind.norm ? Mind.norm(text) : text, 6);
          var cands = hits.slice();
          if (hits.length && hits[0].sc >= FIND_MIN && ((mode !== 'sure' && mode !== 'told') || (hits[0].near >= FIND_SURE && window.LeoFind.terms(text).length >= 3))) hits = hits.filter(function (h) { return h.sc >= hits[0].sc * 0.75; }).slice(0, 4); else hits = [];
        }
        var all4 = (typeof cands !== 'undefined' ? cands : []).map(function (h) { return h.id; });
        // A short, plain request ("quiero divorciarme", "I want to start a company") means the matter's usual service,
        // not the finder's most specific neighbour; it leads when the finder also counts it among its candidates
        var content = plain(text).split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 3 && window.LeoFind && window.LeoFind.terms(w).length; });
        if (window.__leoRank !== 'old' && !rules.length && content.length <= 2 && MAIN[topic] && all4.indexOf(MAIN[topic][0]) >= 0) add(MAIN[topic][0]);
        // a plain case with one right service: that one, without the finder's guess beside it
        REFINE.forEach(function (r) { if (r[2] && r[0].test(t)) add(r[1]); });
        if (out.length) hits = [];
        // the finder leads only when it is sure and the rule's service is not even among its candidates
        if (hits.length && hits[0].near >= FIND_SURE && rules.length && rules.every(function (id) { return all4.indexOf(id) < 0; })) add(hits[0].id);
        rules.forEach(add);
        hits.forEach(function (h) { if (out.length < 2) add(h.id); });
        if (mode === 'told' && !out.length) return [];
        (MAIN[topic] || []).forEach(function (id) { if (!out.length || (out.length < 2 && window.__leoRank === 'old')) add(id); });
      }
      else {
        NAMED.forEach(function (r) { if (r[0].test(t.trim())) add(r[1]); });
        // a question in English that is one of the plain cases ("is my American will good in the DR?")
        if (LG !== 'es' && mode === 'finder' && !out.length) REFINE_EN.forEach(function (r) { if (r[2] && r[0].test(t)) add(r[1]); });
      }
      if (!out.length) {
        // No known kind of matter: fall back to the words themselves, title matches first
        var words = t.split(/[^a-z0-9]+/).filter(function (w) { return (w.length >= 5 || (strict && w.length >= 3)) && !STOP.test(w); });
        // strict: a question names the service ("¿cuánto cuesta una apostilla?"), so most of its words are in the title
        if (strict) words = words.filter(function (w) { return !/(ar|er|ir)$/.test(w) || svc.some(function (it) { return plain(it.t).indexOf(w.slice(0, 5)) >= 0; }); });
        var need = strict ? 3 * (words.length <= 3 ? Math.max(1, words.length) : Math.ceil(words.length * 2 / 3)) : 3;
        svc.map(function (it) {
          var title = plain(it.t), all = title + ' ' + plain(it.w), sc = 0;
          words.forEach(function (w) { var stem = w.length < 5 ? w : w.slice(0, Math.max(5, Math.min(w.length - 2, 7))); if (new RegExp('\\b' + (w.length < 5 ? w : stem)).test(title)) sc += new RegExp('\\b' + w + '\\b').test(title) ? 4 : 3; else if (w.length >= 5 && all.indexOf(stem) >= 0) sc += 1; });
          return { it: it, sc: sc };
        }).filter(function (x) { return x.sc >= need; }).sort(function (a, b) { return b.sc - a.sc; }).slice(0, 2).forEach(function (x) { out.push(x.it); });
      }
      // a question that names its matter in plain words, not by a service's title: the finder, when it is close to one phrase
      if (strict && mode === 'finder') {
          if (!out.length && window.LeoFind && window.__leoRank !== 'old') {
            finder = finder || window.LeoFind.build(svc, svc.reduce(function (m, it) { m[it.u.replace('/servicios#', '')] = it.p || []; return m; }, {}));
            var sh = finder.search(Mind.norm ? Mind.norm(text) : text, 3);
            if (sh.length && sh[0].near >= FIND_NEAR) sh.filter(function (h) { return h.sc >= sh[0].sc * 0.8; }).forEach(function (h) { if (out.length < 2) add(h.id); });
          }
      }
      if (asked.no) out = out.filter(function (it) { return asked.no.indexOf(it.u.split('#').pop()) < 0; });
      return out.slice(0, 2).map(card);
    }).catch(function () { return []; });
  };

  // ---- What people ask most about a service: its steps, price, time, documents, what it includes, government
  // fees, how to pay, from abroad, guarantees. Answered from that service's own data (/leo-pasos/<id>, built by
  // src/service-steps.js); only the service id is fetched, never the person's words. ----
  var ASPECTS = [
    ['guarantee', /\b(garantiza\w*|garantia|me devuelve\w*|reembols\w*|devolucion|si (no )?(pierdo|gano|sale mal|se pierde)|no me gusta el resultado|no (quedo|estoy) (satisfech\w*|conforme)|guarantee\w*|refund\w*)\b/],
    ['fees', /\b(incluye\w* (los |las )?(tasas|impuestos)|(pagar|pago|paga|pagan) (los |las )?(impuestos|tasas)|(tasas|impuestos) (incluid\w*|aparte|adicional\w*|del estado)|hay que pagar (tasas|impuestos)|gastos del estado|government fees|(taxes|fees) included|include\w* (the )?(taxes|fees)|(que|cuales|cuantos?|cuanto) (impuestos|tasas|gastos del estado)|^(y|and) (los |las |the )?(impuestos|tasas|taxes|government fees|state fees)|what (taxes|government fees|fees to the state)|(taxes|government fees) (do|will) i (pay|have to pay))\b/],
    ['abroad', /\b(desde (el |la )?(exterior|extranjero|fuera|afuera|estados unidos|ee ?uu|usa|nueva york|new york|nueva jersey|new jersey|miami|boston|florida|puerto rico|espana|madrid|barcelona|italia|milan|roma|francia|paris|suiza|alemania|holanda|paises bajos|belgica|austria|europa|canada|toronto|montreal|inglaterra|londres|reino unido|panama|venezuela|colombia|chile|argentina|mexico|cuba|haiti)|(vivo|vivimos|estoy|resido|viviendo|estando|esta|estan|vive|viven|reside|residen) (fuera|afuera|en el exterior|en el extranjero|en (estados unidos|ee ?uu|usa|nueva york|new york|nueva jersey|new jersey|miami|boston|florida|puerto rico|espana|madrid|barcelona|italia|milan|roma|francia|paris|suiza|alemania|holanda|paises bajos|belgica|austria|europa|canada|toronto|montreal|inglaterra|londres|reino unido|panama|venezuela|colombia|chile|argentina|mexico|cuba|haiti))|viajar|tengo que ir|presencial\w*|from abroad|live abroad|(from|in|living in) (the )?(us|usa|united states|states|new york|new jersey|miami|boston|florida|puerto rico|spain|madrid|europe|canada|toronto|uk|london|england|italy|france|germany|switzerland|panama)|travel|in person)\b/],
    ['pay', /\b(como (pago|se paga|puedo pagar|le pago)|formas? de pago|cuotas|tarjeta|por transferencia|transferencia bancaria|mitades?|anticipo|pagar en partes|how (do i|can i|to) pay|installments?|credit card)\b/],
    ['time', /\b(cuanto (tarda|dura|demora|tiempo (tarda|dura|demora|toma|lleva|se tarda)|se tarda|se demora)|en cuanto tiempo|en cuantos dias|cuantos dias (tarda|dura|demora|toma|lleva)|how long (does|will|is)|(and|y) how long\W*$|^how long\W*$|how (fast|quick\w*) (is|does|will)|how many (days|weeks) (does|will)|timeline)\b/],
    ['docs', /\b(documentos?|papeles|que (necesito|debo|tengo que) (llevar|tener|presentar|enviar|mandar|entregar|subir)|what documents|which documents|papers|paperwork)\b/],
    ['price', /\b(cuanto (cuesta|cuestan|cobran|vale|sale|me cobran|me cuesta|me sale)|precio|honorarios|costo|tarifa|how much (is|does|do|would)|price|cost)\b|^(y |and |so |ok )*(cuanto|how much)(\W*$| (y|and) (cuanto|how long)\b)/],
    ['includes', /\b(que incluye|incluye|que hacen|en que consiste|what does it include|what is included|included)\b/],
    ['steps', /\b(pasos?|paso a paso|proceso|procedimiento|tramites?|como (funciona|es el|se hace|se tramita|lo hago|hago|empiezo|inicio|se inicia|seria)|que (tengo|hay|debo) que hacer|que necesito|requisitos|steps?|process|procedure|how does it work|how do i|what do i need|requirements)\b/]
  ];
  var NOT_ASPECT = /\b(me toca\w*|le toca\w*|me corresponde\w*|tengo derecho|cuanto tiempo tengo|hasta cuando (puedo|tengo)|plazo para|se me paso el plazo|how long do i have|am i entitled|do i get)\b/;
  var STRONG_STEPS = /\b(pasos?|paso a paso|proceso|procedimiento|steps?|process|procedure)\b/;
  var aspectsOf = function (p) {
    if (NOT_ASPECT.test(p)) return [];
    // in the order they were asked: "¿cuánto cuesta y qué documentos necesito?" gets the price first
    var out = ASPECTS.map(function (a) { var m = p.match(a[1]); return m ? [a[0], m.index] : null; }).filter(Boolean).sort(function (x, y) { return x[1] - y[1]; }).map(function (x) { return x[0]; });
    // "I can't pay my credit cards anymore": their debt, not how to pay us
    if (/\b(can'?t|cannot|can not|unable to|behind on|struggling to) (afford to )?pay\w*\b|\bbehind on (my|our)\b/.test(p) && /\b(my|our|the) [a-z ]{0,20}(cards?|loans?|mortgage|debts?)\b/.test(p)) out = out.filter(function (x) { return x !== 'pay'; });
    if (STRONG_STEPS.test(p)) return ['steps'];                                   // "los pasos para apostillar un documento"
    // "do I pay tax on my apartment if I live in Boston?": the place belongs to the story; he asks about the tax, not whether it can be done from there
    if (LG !== 'es' && out.indexOf('abroad') >= 0 && p.split(/\s+/).length >= 9 && !/\b(from (abroad|here|there|the |new |miami|boston|florida|puerto|spain|madrid|europe|canada|toronto|uk|london|england|italy|france|germany|switzerland|panama)|travel\w*|in person|fly\w*|go there|remote(ly)?|online|be there|come (back|over))\b/.test(p)) out = out.filter(function (x) { return x !== 'abroad'; });
    if (out.indexOf('fees') >= 0) out = out.filter(function (x) { return x !== 'price' && x !== 'includes'; });   // "¿el precio incluye los impuestos?"
    if (out.length > 1) out = out.filter(function (x) { return x !== 'steps'; });
    return out;
  };
  // These have the same answer for every service, so without one the firm's general FAQ answers them
  var GENERAL = { fees: 1, abroad: 1, pay: 1, guarantee: 1 };
  var ASK_WORDS = /\b(cuales?|quien|quienes|donde|cuando|paga|pagan|son|los|las|el|la|lo|de|del|para|por|un|una|mi|me|se|y|o|en|si|es|que|como|cuanto|cuanta|pasos?|paso a paso|proceso|procedimiento|tramites?|funciona|hace|hago|empiezo|inicio|tengo|hay|debo|hacer|necesito|requisitos|tarda|dura|demora|tiempo|cuesta|cobran|vale|sale|precio|honorarios|costo|incluye|documentos?|papeles|pago|pagar|tasas?|impuestos?|garantiza\w*|desde|exterior|puedo|puede|pueden|hacerlo|hacerla|tramitarlo|quiero|saber|tambien|ahora|esto|eso|este|esta|ese|esa|aqui|caso|servicio|viajar|ir|vivo|resultados?|ganar|gano|perder|pierdo|garantia|fuera|afuera|extranjero|travel|abroad|live|steps?|process|procedure|how|does|it|work|do|i|long|to|what|need|requirements|much|cost|price|include|documents|pay|the|of|for|a|an|my|is|can|this|that|service|case|ustedes|usted|me cobran|nos cobran|cobra|cobrar|cobrarian|costaria|sale|saldria|would|you|your|charge|charges|they|takes?|and|y si|then|entonces|total|en total|aproximadamente|mas o menos|about)\b/g;
  var pageSvc = (location.pathname.match(/^\/servicios\/([a-z0-9-]+)\/?$/) || [])[1] || null;
  var facts = {};
  var factsFor = function (id) { return facts[id] || (facts[id] = fetch('/leo-pasos/' + encodeURIComponent(id), { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw 0; return r.json(); })); };
  // Which service: one named in the question (its words first, then the kind of matter), else the page's, else the one he showed last
  // What is left of a question once the asking is taken out: "¿cuánto cuesta una apostilla?" leaves "apostilla"
  var restOf = function (text) {
    var rest = plain(text);
    ASPECTS.forEach(function (a) { rest = rest.replace(new RegExp(a[1].source, 'g'), ' '); });
    return rest.replace(ASK_WORDS, ' ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  };
  var WHAT_IF = /^(y|and|pero|but) (si|if|que pasa si|what if|cuando|when|en caso de que)\b|^(que pasa si|what if|what happens if)\b/;
  var namesSomething = function (text) { return restOf(text).length >= 4; };
  var whichService = function (text, fallback, again) {
    var rest = restOf(text);
    if (fallback === 'last') return Promise.resolve(asked.lastSvc || pageSvc || null);   // a what-if about the service just discussed
    if (rest.length < 4) return Promise.resolve(fallback === true || fallback === 'named' ? pageSvc || asked.lastSvc || null : null);
    var named = NAMED.filter(function (x) { return x[0].test(rest); })[0];
    if (named) return Promise.resolve(named[1]);
    // An English question that tells its story ("do I pay tax in the DR on the rent if I live in Boston?"): the whole sentence
    // says more than the two or three words left once the asking is out
    if (LG !== 'es' && !again && (fallback === 'named' || !fallback) && text.split(/\s+/).length >= 8 && rest.split(' ').filter(function (w) { return w.length > 2; }).length >= 3) return services(text, null, false, 'told').then(function (found) { return found.length ? found[0].u.split('/').pop() : whichService(text, fallback, true); });
    // 'named': the question itself must name the service; otherwise the kind of matter is enough
    if (fallback === 'named') return services(rest, null, true).then(function (found) { return found.length ? found[0].u.split('/').pop() : null; });
    var topic = Mind.understand(rest).topic;
    return (topic ? services(rest, topic) : Promise.resolve([])).then(function (found) { return found.length ? found : services(rest, null, false, 'sure'); })
      .then(function (found) { return found.length ? found[0].u.split('/').pop() : fallback === true ? pageSvc || asked.lastSvc || null : null; });
  };
  var svcAnswer = function (text, aspects, fallback) {
    return whichService(text, fallback === undefined ? true : fallback).then(function (id) {
      if (!id) return false;
      return factsFor(id).then(function (d) {
        asked.lastSvc = d.id; asked['a_' + d.id] = (asked['a_' + d.id] || []).concat(aspects); asked.lastAsks = aspects.indexOf('steps') >= 0 ? ['steps'] : aspects.slice(); keep();
        var parts = [], go = { u: '/empezar?servicio=' + encodeURIComponent(d.id), t: T('Empezar este servicio', 'Start this service', 'Diese Leistung beginnen') }, see = { u: d.u, t: T('Ver «' + d.n + '»', 'See “' + d.n + '”', '„' + d.n + '“ ansehen') };
        if (aspects.indexOf('steps') >= 0) {
          parts.push({ text: T('Así va «' + d.n + '», paso a paso:', 'This is how “' + d.n + '” goes, step by step:', 'So läuft „' + d.n + '“ ab, Schritt für Schritt:'), list: d.steps });
          if (d.legal && d.legal.text) parts.push({ text: T('Y el trámite legal en sí, como lo explica nuestra guía: ', 'And the legal procedure itself, as our guide explains it: ', 'Und das rechtliche Verfahren selbst, wie es unser Leitfaden erklärt: ') + d.legal.text, links: [{ u: d.legal.u, t: d.legal.t }] });
          else parts.push({ text: T('El trámite legal en sí depende de su situación: un abogado de Juris se lo explica al revisar su caso.', 'The legal procedure itself depends on your situation: a Juris lawyer explains it when reviewing your case.', 'Das rechtliche Verfahren selbst hängt von Ihrer Situation ab: Ein Anwalt oder eine Anwältin von Juris erklärt es Ihnen bei der Prüfung Ihres Falls.'), links: d.legal ? [{ u: d.legal.u, t: d.legal.t }] : [] });
          parts.push({ text: T('¿Empezamos?', 'Shall we start?', 'Wollen wir anfangen?'), links: [go, see] });
        } else {
          aspects.forEach(function (a) { if (d.facts[a]) parts.push({ text: d.facts[a] }); });
          if (aspects.indexOf('abroad') >= 0) parts[parts.length - 1].links = [d.abroad || { u: '/herramientas/desde-el-exterior', t: T('¿Puedo hacerlo desde el exterior?', 'Can I do it from abroad?', 'Kann ich das vom Ausland aus erledigen?') }];
          // the invitation to ask more is said once per service; after that the links ride on the answer
          if (!asked['more_' + d.id]) { asked['more_' + d.id] = 1; parts.push({ text: T('¿Quiere saber algo más, o empezamos?', 'Anything else you want to know, or shall we start?', 'Möchten Sie noch etwas wissen, oder fangen wir an?'), links: [see, go] }); }
          else { var last = parts[parts.length - 1]; last.links = (last.links || []).concat([see, go]); }
        }
        leoSays(parts, aspects.indexOf('guarantee') >= 0 ? 'steady' : 'bright');
        return true;
      });
    }).catch(function () { return false; });
  };

  // ---- Answers the firm has already written (/leo.json, built by src/leo-library.js) ----
  // Every entry links to the page where it is published, so the person can read it in full.
  var linksOf = function (d) {
    var out = (d.l || []).slice(0, 2), seen = out.map(function (l) { return l.u; });
    if (d.u && seen.indexOf(d.u) < 0 && seen.indexOf(d.u.split('#')[0]) < 0) out.push({ u: d.u, t: d.g ? T('Ver en el glosario', 'See it in the glossary', 'Im Glossar ansehen') : T('Leer más', 'Read more', 'Mehr lesen') });
    return out;
  };
  // Three pools: the firm's written answers, the guides' passages (d), and the law library's questions (lw), tried in that order
  var pool = function (list, name) { return list[name] || (list[name] = list.filter(name === '_guide' ? function (d) { return d.d; } : name === '_law' ? function (d) { return d.lw; } : function (d) { return !d.d && !d.lw; })); };
  // The written answer, then (when a service is being talked about) what that service adds
  var fromLibrary = function (text, exact) {
    return library().then(function (list) {
      var hit = Mind.rank(text, pool(list, '_main'));
      // "is it legal?" is not "is it free?"
      if (hit && hit.doc.id === 'p:gratis' && !FREE.test(plain(text)) && !/\b(dinero|cuartos|pagar|pago|money|afford|pay|cost|ayuda legal|legal aid)\b/.test(plain(text))) return false;
      if (!hit || !hit.sure || (exact && !(hit.all && hit.score >= 1.3))) return false;
      // about "it" on a service's page ("¿qué incluye?"), only an answer about working with the firm comes before the service's own
      if (exact === 'firm' && !hit.doc.p) return false;
      var DEFINE = /\b(que (es|son|significa)|what (is|are)|what does .* mean|significado de)\b/;
      // ...or a free tool's answer about that very thing ("¿qué es la regalía pascual?" → "¿Cuánto es la regalía pascual?")
      var about = (plain(text).split(DEFINE).pop() || '').split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 4; });
      var toolSame = /^\/herramientas\//.test(hit.doc.u || '') && about.length && about.every(function (w) { return plain(hit.doc.q).indexOf(w) >= 0; });
      if (DEFINE.test(plain(text)) && !hit.doc.g && !DEFINE.test(plain(hit.doc.q)) && !toolSame) return false;
      // a glossary word answers a question about what it means, not every question that mentions it
      if (hit.doc.g && (hit.score < 1.2 || /\b(necesito|quiero|quisiera|busco|ocupo|hacer|need|want)\b/.test(plain(text))) && !/\b(que (es|son|significa)|what (is|are|does)|significado|definicion|meaning)\b/.test(plain(text))) return false;
      // one bare word ("apostilla") is what they need, when a service carries that name; the glossary is for "¿qué es…?"
      if (hit.doc.g && !DEFINE.test(plain(text)) && !/[?¿]/.test(text)) return services(text, null, true).then(function (f) { return f.length ? false : show(hit); });
      return show(hit);
    });
  };
  var show = function (hit) {
      var d = hit.doc._show || hit.doc, parts = [{ text: (d.g ? d.t + ': ' : '') + d.a, links: linksOf(d) }], id = pageSvc || asked.lastSvc;
      var more = d.s && id ? factsFor(id).then(function (f) { if (f.facts[d.s]) parts.push({ text: (f.facts[d.s].indexOf(f.n) >= 0 ? '' : T('Para «' + f.n + '»: ', 'For “' + f.n + '”: ', 'Für „' + f.n + '“: ')) + f.facts[d.s], links: [{ u: f.u, t: T('Ver «' + f.n + '»', 'See “' + f.n + '”', '„' + f.n + '“ ansehen') }] }); }).catch(function () {}) : Promise.resolve();
      return more.then(function () { pending = null; leoSays(feelFirst(parts), 'bright'); return true; });
  };
  // A passage of one of the guides, when no written question fits
  var fromGuides = function (text, general, which) {
    return library().then(function (list) {
      var hit = Mind.rank(text, pool(list, which || '_guide'));
      if (!hit || (hit.sure ? hit.score < (general ? 0.7 : 0.8) : hit.score < 1)) return false;
      // a law answers only when it is clearly the one asked about: a wrong law is worse than none
      if (which === '_law' && !(hit.sure && hit.score >= 0.95)) return false;
      // "can I go to jail?" of a brother under arrest is not the one about debts
      if (/\b(preso|jail)\b.*\b(deuda|debt)\b/.test(plain(hit.doc.q)) && !OWES.test(plain(text + ' ' + story.join(' '))) && !debtStory()) return false;
      sayDoc(hit.doc);
      return true;
    });
  };
  // A guide's passage or a law's answer; a law's ends on its service, with Empezar, and that service becomes the one talked about
  var sayDoc = function (doc) {
    var d = doc._show || doc, links = linksOf(d).slice(0, 1);
    if (d.sv) {
      links.push({ u: '/servicios/' + d.sv, t: T('Ver el servicio y su precio', 'See the service and its price', 'Leistung und Preis ansehen') });
      if (d.lw) { links.push({ u: '/empezar?servicio=' + d.sv, t: T('Empezar este servicio', 'Start this service', 'Diese Leistung beginnen') }); if (!story.length || !asked.lastSvc) asked.lastSvc = d.sv; keep(); }   // the service of their own story stays
    }
    pending = null;
    leoSays(feelFirst([{ text: (d.lw ? T('La Biblioteca Juris lo explica así: ', 'The Juris Library explains it like this: ', 'Die Juris-Bibliothek erklärt es so: ') : T('Nuestra guía lo explica así: ', 'Our guide explains it like this: ', 'Unser Leitfaden erklärt es so: ')) + d.a, links: links }]), 'bright');
  };
  // The law page being read (/leyes/<id>): its questions come first there, and its first service is the one "¿cuánto cuesta?" is about
  var pageLaw = (location.pathname.match(/^\/leyes\/([a-z0-9-]+)\/?$/) || [])[1] || null;
  var LAWISH = /\b(derechos?|ley|leyes|codigo|constitucion|law|laws|rights?|entitled)\b/;
  var lawDocs = function (list) { return list._page || (list._page = pool(list, '_law').filter(function (d) { return (d.u || '').split('#')[0].replace(/\/texto$/, '') === '/leyes/' + pageLaw; })); };
  if (pageLaw) library().then(function (list) { var d = lawDocs(list).filter(function (x) { return x.sv; })[0]; if (d) { pageSvc = pageSvc || d.sv; if (!asked.lastSvc) { asked.lastSvc = d.sv; keep(); } } }).catch(function () {});
  var fromPageLaw = function (text, p) {
    if (!pageLaw) return Promise.resolve(false);
    return library().then(function (list) {
      var mine = lawDocs(list);
      if (!mine.length) return false;
      // "¿qué derechos tengo (como inquilino)?" on the page: this law's rights
      var rights = (RIGHTS_Q.test(p) || /^(que|cuales|what)\b.*\b(derechos|rights)\b/.test(p)) && mine.filter(function (d) { return d.lk === 'rights'; })[0];
      if (rights) { sayDoc(rights); return true; }
      var hit = Mind.rank(text, mine);
      if (!hit || hit.score < 0.6) return false;
      sayDoc(hit.doc);
      return true;
    });
  };
  // A question that also carries a feeling ("¿qué pasa si mi papá murió sin testamento?") is answered after he says so
  var feelNow = null;
  var feelFirst = function (parts) {
    var f = feelNow; feelNow = null;
    if (f === 'fear' && /\b(ustedes|this|you)\b/.test(plain(heard)) && /\b(estaf\w*|scam\w*)\b/.test(plain(heard))) f = null;   // "is this a scam?" is about us
    if (f && /^(grief|harm|fear|shame|anger)$/.test(f) && !asked['f_' + f] && say(f)) { asked['f_' + f] = 1; return [{ text: say(f) }].concat(parts); }
    return parts;
  };
  // Tries each way of answering in turn until one answers
  var firstOf = function (steps) {
    var i = 0;
    var next = function () { if (i >= steps.length) return Promise.resolve(false); var r = steps[i++](); return Promise.resolve(r).then(function (ok) { return ok || next(); }, function () { return next(); }); };
    return next();
  };
  var ENGLISH = /\b(the|you|your|is|are|do|does|how|what|can|my|where|when|have|speak|english|please|need|help)\b/g;
  var FREE = /\b(gratis|gratuit\w*|sin costo|sin pagar|free|for free|pro bono)\b/;
  // A question about the law in general, not the story of a case: "¿me pueden…?", "¿es legal…?", "¿qué pasa si…?"
  // Questions a free tool answers with the person's own numbers or situation
  // "¿cómo empiezo?" asks how to start with the firm, not the steps of a service called "startup"
  var START_Q = /^(y )?(como (empiezo|inicio|comienzo|arranco)|por donde (empiezo|comienzo)|how (do|can) i (start|begin|get started)|where do i (start|begin))\b/;
  var TOOLQ = [
    [/\b(cuanto|cuanta|cuantos|que monto|how much|calcul\w*)\b.*\b(me (corresponde\w*|toca\w*|deben|tienen que (pagar|dar))|owed|entitled|prestaciones|liquidacion|cesantia|severance)\b/, 'prestaciones-laborales'],
    [/\b(cuanto|cuanta|total|how much)\b.*\b(pago|pagaria|pagar|cuesta|costaria|sale|gasto|gastos|impuestos?|cost|costs|pay)\b.*\b(traspas\w*|transfer\w*|compr\w*|buy\w*)\b.*\b(casa|apartamento|apto|inmueble|solar|terreno|propiedad|villa|house|apartment|property|land)\b|\b(traspas\w*|compr\w*|transfer\w*|buy\w*)\b.*\b(casa|apartamento|inmueble|solar|terreno|propiedad|house|apartment|property)\b.*\b(cuanto|total|how much)\b.*\b(pago|cuesta|impuestos?|cost|pay|taxes)\b/, 'costos-compra-inmueble'],
    [/\b(diferencia|difference|conviene|mejor|better|elegir|escoger|choose|cual (tipo|empresa|sociedad)|which)\b.*\b(srl|eirl|sas|empresa|compania|sociedad|company|llc)\b|\b(srl|eirl|sas)\b.*\b(o|or|vs|versus)\b.*\b(srl|eirl|sas)\b|\bque tipo de (empresa|sociedad|compania)\b/, 'tipo-de-empresa'],
    [/\b(quien|quienes|who)\b.*\b(hereda\w*|inherit\w*)\b|\b(necesito|hace falta|conviene|vale la pena|do i need)\b.*\b(testamento|a will)\b/, 'quien-hereda'],
    [/\b(hasta cuando|cuanto tiempo tengo|que plazo|plazo para|deadline|how long do i have)\b.*\b(reclam\w*|demand\w*|claim|sue)\b/, 'plazos-para-reclamar'],
    [/\b(cuanto|calcul\w*|how much)\b.*\b(regalia|doble sueldo|salario de navidad|christmas (pay|salary|bonus))\b/, 'salario-de-navidad'],
    [/\b(cuanto|calcul\w*|how much)\b.*\b(horas? extras?|overtime)\b/, 'horas-extra'],
    [/\b(cuant\w*|calcul\w*|how (much|many))\b.*\b(vacaciones|preaviso|vacation|notice)\b/, 'vacaciones-preaviso']
  ];
  var TOOLN = { 'prestaciones-laborales': ['Calculadora de prestaciones laborales', 'Severance calculator', 'Abfindungsrechner (prestaciones laborales)'], 'costos-compra-inmueble': ['Costos de comprar una casa o apartamento', 'Costs of buying a house or apartment', 'Kosten beim Kauf eines Hauses oder einer Wohnung'], 'tipo-de-empresa': ['¿Qué tipo de empresa me conviene?', 'Which company type fits me?', 'Welche Gesellschaftsform passt zu mir?'], 'quien-hereda': ['¿Quién hereda?', 'Who inherits?', 'Wer erbt?'], 'plazos-para-reclamar': ['¿Hasta cuándo puedo reclamar?', 'How long do I have to claim?', 'Bis wann kann ich Ansprüche geltend machen?'], 'salario-de-navidad': ['Calculadora de salario de Navidad', 'Christmas salary calculator', 'Rechner für das Weihnachtsgehalt'], 'horas-extra': ['Calculadora de horas extra', 'Overtime calculator', 'Überstundenrechner'], 'vacaciones-preaviso': ['Calculadora de vacaciones y preaviso', 'Vacation and notice calculator', 'Rechner für Urlaub und Kündigungsfrist'] };
  var TOOLDOC = { 'tipo-de-empresa': 'w:tipos-empresa' };
  var TOOLSVC = { 'prestaciones-laborales': ['prestaciones-reclamo'], 'costos-compra-inmueble': ['compraventa'], 'tipo-de-empresa': ['eirl', 'srl'], 'quien-hereda': ['testamento', 'sucesion'] };
  var GENERAL_Q = /^(y )?(me|le|nos|te|lo|la|se) (puede|pueden|podria|podrian)\b|^((el|la|los|las|mi|mis|un|una) )?\w+ (me|le|nos|te|lo|la) (puede|pueden|podria|podrian)\b|^(puede|pueden|puedo) (el|la|los|las|mi|un|una) |^se puede\b|^es (legal|ilegal|obligatori\w+|normal|verdad)\b|^(que|y que) pasa si\b|^(tengo|tiene|tienen) derecho\b|^(cuanto|cuanta|cuantos) (se paga|hay que pagar|pago|pagaria|tengo que pagar|debo pagar) (de|en) (impuesto|impuestos)\b|^(tengo|tiene|tienen) derechos?\b|^(can|may) (my|the|a|an|they|he|she) |^is it (legal|illegal|mandatory|required)\b|^what happens if\b|^do i have (the )?right\b/;
  var NEED_LAWYER = /^(hola,? )?(necesito|busco|quiero|ocupo) (un |una |de un |de una )?(abogad[oa]|licenciad[oa]|ayuda legal|asesoria legal)( por favor)?[.!?]*$|^i need (a )?lawyer[.!?]*$/;
  var DO_YOU = /^(hacen|atienden|llevan|manejan|trabajan con|ven|tramitan|ofrecen|tienen (servicio|abogados?)|do you (do|handle|help with|take|offer)|can you (help|handle))\b/;

  // A greeting in front of the message ("hola, me botaron del trabajo") is not the message; the lawyer still gets it as written
  var HELLO = /^[\s¡¿]*(?:(?:hola|holi|buenas (?:tardes|noches)|buenas|buen d[ií]a|buenos d[ií]as|saludos|(?:hello|hi|hey)(?: there)?|hallo|moin|servus|guten (?:tag|morgen|abend)|good (?:morning|afternoon|evening|day)|leo|c[oó]mo est[aá]s?(?: usted)?|qu[eé] tal|how are you(?: doing)?)(?:[\s,.;:!?¡¿]+|$))+/i;
  // "ok, let's start": the way to start the service being talked about, never the answer to his question
  var START_GO = /^(ok |okay |vale |bien |bueno |listo |perfecto |si |yes |great |alright |entonces |pues |y |and |so )*((como|por donde) (lo |le )?(empiezo|empieso|inicio|inisio|comienzo|comienso|arranco|empezamos|hago para (empezar|iniciar|comenzar|contratar\w*))|(quiero|quisiera|deseo|puedo|podemos|vamos a|estoy list[oa] para) (empezar|empesar|comenzar|iniciar|contratar\w*)|(quiero|quisiera|vamos a) hacerlo|vamos|dale|hagamoslo|empecemos|comencemos|adelante|let'?s (do it|do this|start|go|begin|get started)|(how (do|can) (i|we)|where do i|i want to|i want|i would like to|i'd like to|can (i|we)|i am ready to|i'm ready to) (get started|start|started|begin|hire you|hire|proceed)|i want to do it|get started|start)( (con|with) (esto|eso|este servicio|this|it|that|this service))?( ya| ahora| hoy| please| por favor| now| today)*\W*$/;
  var NO_MONEY = /\bno tengo (esa cantidad|ese dinero|esos cuartos|tanto( dinero)?)\b|^(uf+ |ay |pero |but |wow |no |que |es |esta |sale |eso es |that'?s |it'?s |is |too |very |so |way |really |muy |demasiado |bien |mas )*(caro|carisimo|expensive)\W*$|^that'?s a lot( of money)?\W*$|\bi (don'?t|do not) have that much\b|\bi (can'?t|cannot) pay( it| them| that| you| this)?( now| right now| all at once)*\W*$|\bno tengo (dinero|cuartos|dinero ahora|con que pagar(le|les)?|para pagar(le|les)?)\b|\bno (le |les |lo )?puedo pagar(le|les|lo)?( (un |al |el |tanto|todo|eso|ahora|de una vez)\w*)*\W*$|\bno me alcanza\b|\b(can'?t|cannot|can not) afford\b|\bi (have|got|have got) no money\b|\bi (don'?t|do not) have (the |any |enough |that )?money\b/;
  var OWES = /\b(tarjetas?|deudas?|debo|prestamos?|alquiler|renta|pension|manutencion|hipoteca|banco|multa|loans?|rent|cards?|debts?|owe|support|mortgage|fine)\b/;
  var debtStory = function () { var t = plain(story.join('. ')); return Mind.understand(t).topic === 'deuda' || /\b(embarg\w*|deudas?|prestamo|debts?|loan)\b/.test(t); };
  // ---- What comes before any service: danger, and a person who does not want to go on living ----
  // Only 911 and the *212 line are named: 911 is the country's emergency number; *212 is the Ministerio de la Mujer's
  // free, confidential, 24-hour line (source in config/leyes/ley-24-97-violencia-intrafamiliar.js).
  var SELF = /\b(me quiero (morir|matar)|quiero (morirme|matarme|quitarme la vida|suicidarme)|^quiero morir\W*$|(voy|pienso|pensando|pensado) (a |en )?(matarme|quitarme la vida|suicidarme)|no quiero (seguir viviendo|vivir( mas)?\W*$)|ganas de (morir|morirme|matarme)|want to (die\b|kill myself|end my life|end it all)|(going to|thinking (about|of)) (kill(ing)? myself|end(ing)? my life|suicide)|i am suicidal|i'?m suicidal|don'?t want to live( anymore)?\W*$)/;
  var NOW = /\b(ahora mismo|en este momento|ya mismo|esta (afuera|en la puerta|aqui|golpeando|pegandome|golpeandome)|right now|at (the|my) door|outside (the|my) (door|house)|is (outside|here|hitting me|beating me))\b/;
  var HURT = /\b(peg\w+|golpe\w*|maltrat\w*|amenaz\w*|matar\w*|cuchillo|machete|pistola|arma|violad\w*|hit\w*|beat\w*|hurt\w*|threat\w*|kill\w*|knife|gun|weapon|attack\w*)\b/;
  var BREAKIN = /\b(intentando|tratando de|quieren?|estan?) (entrar|meterse|metiendose|entrando|romper|rompiendo)\b.*\b(casa|apartamento|puerta)\b|\b(trying to (break|get)|breaking) (in\b|into)/;
  var PAST = /\b(ayer|anoche|anteayer|hace|la semana pasada|el mes pasado|yesterday|last (night|week|month|year)|ago|me (robaron|asaltaron|atracaron))\b/;
  var SAFE = /\b(ya (se fue|estoy (bien|a salvo|segur[oa])|paso)|(he|she|they)('s| is| are| has| have)? (left|gone)|estoy (a salvo|en un lugar seguro)|i am safe|i'?m safe|safe now)\b/;
  var CALL = { u: 'tel:911', t: T('Llamar al 911', 'Call 911', '911 anrufen'), cls: 'chat-go' };
  var SAFE_OPT = function () { return [{ t: T('Ya estoy en un lugar seguro', 'I am somewhere safe now', 'Ich bin jetzt in Sicherheit'), a: 'safe' }]; };
  var care = function (p, orig) {
    if (SELF.test(p) && !/\b(testamento|a will)\b/.test(p)) {
      asked.danger = 'self'; pending = null; keep();
      leoSays([{ text: T('Siento mucho que esté pasando por esto. Ahora lo primero es usted: llame al 911 o vaya a la emergencia más cercana, y dígaselo ya a alguien de confianza que pueda quedarse a su lado.', 'I am so sorry you are going through this. Right now you come first: call 911 or go to the nearest emergency room, and tell someone you trust who can stay with you.', 'Es tut mir sehr leid, dass Sie das durchmachen. Jetzt sind Sie das Wichtigste: Rufen Sie die 911 an oder gehen Sie in die nächste Notaufnahme, und sagen Sie es jetzt jemandem, dem Sie vertrauen und der bei Ihnen bleiben kann.'), links: [CALL] },
        { text: T('Yo ayudo con asuntos legales, y en esto necesita a una persona. Si detrás hay una deuda, un pleito o algo así, eso se puede poner en orden después, paso a paso.', 'I help with legal matters, and for this you need a person. If there is a debt, a dispute or something like that behind it, that can be put in order later, step by step.', 'Ich helfe bei rechtlichen Fragen, und hierfür brauchen Sie einen Menschen. Wenn Schulden, ein Streit oder Ähnliches dahinterstecken, lässt sich das später Schritt für Schritt ordnen.'), opts: [] }], 'tender');
      return true;
    }
    if (/\b(voy a|quiero|ganas de) (matar(lo|la|los|las)?|darle un tiro)\b(?! (el tiempo|la deuda|el hambre))|\b(going to|want to|gonna) kill (him|her|them|my|that|the)\b/.test(p) && !/\b(me|dijo|says?|said|told|threaten\w*|amenaz\w*) .{0,20}(voy a|going to)/.test(p)) {
      pending = null; keep();
      leoSays([{ text: T('Entiendo que esté al límite. Si siente que puede hacerle daño a alguien, aléjese ahora de esa persona y llame al 911.', 'I understand you are at your limit. If you feel you could hurt someone, get away from that person now and call 911.', 'Ich verstehe, dass Sie am Limit sind. Wenn Sie das Gefühl haben, jemandem etwas antun zu können, entfernen Sie sich jetzt von dieser Person und rufen Sie die 911 an.'), links: [CALL] },
        { text: T('Lo que esa persona le hace puede tener una salida legal, y en eso sí le ayudo. ¿Qué está pasando?', 'What that person does to you may have a legal way out, and that is where I can help. What is going on?', 'Für das, was diese Person Ihnen antut, kann es einen rechtlichen Weg geben, und dabei helfe ich Ihnen. Was ist los?') }], 'steady');
      story.push(orig.replace(/\b(matar\w*|kill)\b/ig, '')); keep();
      return true;
    }
    if (/^(ya no|no|nada|ok|bueno|dejalo|never ?mind|forget it|olvidalo|no thanks|no gracias)?[, ]*((ya )?(nos (reconciliamos|arreglamos)|se (resolvio|arreglo)|lo (resolvi|resolvimos|arreglamos)|no (hace falta|necesito nada|quiero nada))|(we|they) (made up|worked it out|sorted it out|got back together)|it'?s (solved|resolved|sorted)|i do(n'?t| not) need (it|anything|help)( anymore)?|dejalo asi|olvidalo|never ?mind|forget it|no thanks|no gracias)\W*$/.test(p) && asked.lastSvc) {
      fresh();
      leoSays([{ text: T('Entendido, lo dejamos ahí. No se ha enviado nada. Si surge otra cosa, toque un tema o escríbame.', 'Understood, we leave it there. Nothing has been sent. If anything else comes up, tap a topic or write to me.', 'Verstanden, wir belassen es dabei. Es wurde nichts gesendet. Wenn etwas anderes ist, tippen Sie auf ein Thema oder schreiben Sie mir.'), opts: areaOpts() }], 'listening');
      return true;
    }
    if (/^(no |ok |mejor |bueno |quiero |necesito |hablemos de |es |de |i need |i want |let'?s talk about |it'?s |actually )*(otra cosa|otro (tema|asunto)|something else|another (matter|topic))\W*$/.test(p)) {
      if (asked.lastSvc) asked.next = asked.lastSvc;
      pending = null; story = []; delete asked.lastSvc; delete asked.pick; delete asked.tp; delete asked.svc; keep();
      leoSays([{ text: T('Claro. ¿De qué se trata?', 'Of course. What is it about?', 'Gern. Worum geht es?'), opts: areaOpts() }], 'listening');
      return true;
    }
    if (asked.danger && asked.danger !== 'self') {
      if (SAFE.test(p)) { safe(orig); return true; }
      if (/\b911\b/.test(p) || /^(ayud\w*|auxilio|socorro|si|yes|help( me)?|please|por favor|(que|y que) hago( ahora)?|what (do|should) i do( now)?)\W*$/.test(p.replace(/^[¿¡\s]+/, ''))) { urgent(asked.danger, true); return true; }
      return false;
    }
    var home = (asked.safety || Mind.understand(p).topic === 'violencia') && NOW.test(p), in_ = BREAKIN.test(p);
    if ((in_ || home || (NOW.test(p) && HURT.test(p))) && (!PAST.test(p) || /\b(ahora mismo|right now)\b/.test(p)) && !/\b(contrato|contract)\b/.test(p)) {
      brief.push(heard || orig); story.push(orig); asked.typed = 1; pending = null; asked.safety = 1;
      asked.danger = in_ ? 'house' : 'violence'; asked.lastSvc = in_ ? 'querella' : /\b(marido|espos\w*|pareja|novi\w*|ex|husband|wife|boyfriend|girlfriend|partner)\b/.test(plain(story.join('. '))) ? 'violencia' : 'amenazas-acoso'; keep();
      urgent(asked.danger); return true;
    }
    return false;
  };
  var urgent = function (kind, again) {
    leoSays([{ text: again
      ? T('Siga llamando al 911; si no entra, pida a otra persona que llame también. Aléjese de quien le hace daño y vaya con un vecino o a un lugar con gente.', 'Keep calling 911; if it does not connect, ask someone else to call too. Get away from whoever is hurting you and go to a neighbour or somewhere with people.', 'Rufen Sie weiter die 911 an; wenn Sie nicht durchkommen, bitten Sie noch jemanden anzurufen. Entfernen Sie sich von der Person, die Ihnen schadet, und gehen Sie zu Nachbarn oder an einen Ort mit Menschen.')
      : kind === 'house' ? T('Llame al 911 ahora mismo, antes de seguir escribiendo. No salga a su encuentro: cierre con seguro y aléjese de la puerta y las ventanas.', 'Call 911 right now, before you write anything else. Do not go out to meet them: lock yourself in and keep away from the door and windows.', 'Rufen Sie jetzt sofort die 911 an, bevor Sie weiterschreiben. Gehen Sie der Person nicht entgegen: Schließen Sie sich ein und halten Sie sich von Tür und Fenstern fern.')
        : T('Llame al 911 ahora mismo, antes de seguir escribiendo. Si puede, salga y vaya con un vecino, un familiar o a un lugar con gente.', 'Call 911 right now, before you write anything else. If you can, get out and go to a neighbour, a relative or somewhere with people.', 'Rufen Sie jetzt sofort die 911 an, bevor Sie weiterschreiben. Wenn Sie können, gehen Sie hinaus zu Nachbarn, Angehörigen oder an einen Ort mit Menschen.'), links: [CALL] },
      { text: T('Cuando esté a salvo, aquí sigo, y ponemos lo legal en marcha.', 'When you are safe I am still here, and we get the legal side moving.', 'Wenn Sie in Sicherheit sind, bin ich noch hier, und wir bringen das Rechtliche auf den Weg.'), opts: SAFE_OPT() }], 'determined');
  };
  var safe = function (text) {
    var id = asked.lastSvc || 'violencia', home = asked.danger === 'violence'; delete asked.danger; if (text) brief.push(heard || text); keep();
    byIds([id]).then(function (found) {
      leoSays([{ text: T('Me alivia saberlo. ', 'I am relieved to hear it. ', 'Das erleichtert mich. ') + (home && id === 'violencia' ? T('Para orientación tiene la línea *212 del Ministerio de la Mujer: gratis, confidencial y las 24 horas.', 'For guidance there is the *212 line of the Ministry of Women: free, confidential and open 24 hours.', 'Zur Beratung gibt es die Nummer *212 des Ministerio de la Mujer (Frauenministerium): kostenlos, vertraulich und rund um die Uhr.') : T('Anote la hora y lo que vio, y guarde fotos o videos si los hay: sirven para la denuncia.', 'Write down the time and what you saw, and keep any photos or videos: they help with the police report.', 'Notieren Sie die Uhrzeit und was Sie gesehen haben, und bewahren Sie Fotos oder Videos auf: Sie helfen bei der Anzeige.')) },
        { text: T('Y para lo legal tenemos este servicio:', 'And for the legal side we have this service:', 'Und für das Rechtliche haben wir diese Leistung:'), links: found, send: true }], 'tender');
    });
  };

  // ---- Questions about working with us, asked in ways the written ones do not say word for word ----
  var DIRECT = [
    [/\b(gratis|free|cuesta(n)? algo|cobran|cost( me)? anything|cost money)\b.*\b(enviar|mandar|send|submit)\w*\b.*\b(caso|case)\b|\b(enviar|mandar|sending|send)\b.*\b(caso|case)\b.*\b(gratis|free|cuesta|cobran|cost)\b/, 'p:compromiso'],
    [/^(y |pero )?(ustedes |esto |juris )?(son|es|sera|seran) (unos |una )?(estafador\w*|estafa|ladron\w*|fraude|confiables?|legitim[oa]s?|seri[oa]s?|de verdad|reales?)( esto| ustedes)?\W*$|\bcomo se (si |que )(son|es|ustedes)\b.*\b(verdad|estafa\w*|reales|confiables?|serios?)\b|\b(can|should|could) i trust you\b|^(is|are) (this|you|it|juris) (a )?(scam\w*|legit\w*|real|for real|trustworthy|safe)\b\W*$|\bhow do i know (you|this)\b.*\b(real|legit|scam\w*|lawyers?)\b/, 'p:confiar'],
    [/^(leo )?(que (puedes|puede|sabes|sabe) hacer|en que (me )?(puedes|puede) ayudar(me)?|(me )?(puedes|puede|podria) ayudar(me)?|can you help( me)?|what can you (do|help( me)? with)|how can you help( me)?)( por mi| for me| usted)?\W*$/, 'p:leo'],
    [/^(que tan|como de) rapido (pueden|empiezan|trabajan)|^how (fast|soon|quickly) can (you|a lawyer|the lawyer) (help|start|begin)|^cuando (pueden|puede) (empezar|ayudar\w*)/, 'p:cuando-empieza']
  ];
  var direct = function (p) {
    var q = p.replace(/^[¿¡\s]+/, ''), hit = DIRECT.filter(function (x) { return x[0].test(q); })[0]; if (!hit) return false;
    resume = pending;
    library().then(function (list) {
      var d = list.filter(function (x) { return x.id === hit[1]; })[0]; if (!d) throw 0;
      var x = d._show || d; pending = null; leoSays([{ text: x.a, links: linksOf(x) }], 'steady');
    }).catch(function () { resume = null; tell(heard); });
    return true;
  };

  // ---- "Do I get severance?", "how long do I have?", "can I go to jail for this?": the written answer that fits their story ----
  // A written question that is close in words is not always about them: someone who was fired must not read what is owed on resigning.
  var SEVERANCE = /^(y |and |entonces |so )?(a mi )?(no )?(me )?(tocan?|tengo derecho|corresponden?|deben pagar\w*|tienen que (pagar\w*|dar\w*)|pagan|dan)\b.{0,12}\b(prestaciones|liquidacion|cesantia|preaviso)( laborales)?\W*$|^(so |and )?(do|will|would|should|can) i (get|receive|have a right to|claim) (any |my |a )?severance( pay)?\W*$|^(so |and )?am i (entitled to|owed|due|getting) (any |a )?severance( pay)?\W*$/;
  var SEVERANCE_DE = /^(und )?(bekomme?|kriege?|erhalte|habe) ich\b.{0,30}\babfindung\W*$|^(und )?steht mir\b.{0,20}\babfindung zu\W*$/;
  var QUIT = /\b(renunci\w*|dimiti\w*|i (just |have )?(quit|resigned)|my resignation)\b/, QUIT_DE = /\bich (habe|hab)( \w+)? (selbst )?(gekundigt|gekuendigt)\b/;
  var JOB_ENDED = /\b(me (botaron|despidieron|cancelaron|desahuciaron|sacaron)|despid\w*|desahucio|(got|was|been|were|just) (\w+ )?(fired|dismissed|let go|laid off)|(fired|dismissed|let) me)\b/;
  var TIME_LEFT = /^(y |and |but |pero )?((que|cual es (el|mi)|hay( algun| un)?|tengo( algun| un)?) (plazo|fecha limite)( (tengo|hay))?|(cuanto tiempo|hasta cuando) (tengo|hay|puedo))( (yo|para (hacer(lo)?|eso|reclamar(lo)?|demandar?(lo)?|poner la demanda)|reclamar(lo)?|demandar?(lo)?))*\W*$|^(so |and |but )?(how (long|much time) do i have( left)?|(is there|do i have) (a|any) (deadline|time limit)|what('?s| is) (the|my) (deadline|time limit)|until when can i|how long can i wait|when is it too late)( (for that|for this|for it|to (claim|sue|file|act|complain|do (it|something|this))( (it|this|them|him|her|a claim|a complaint|(my|the) \w+))?|claim|sue))*\W*$/;
  var TIME_LEFT_DE = /^(und |aber )?(wie (lange|viel zeit) (habe|hab) ich\b.{0,45}|(welche|was fur eine) frist (habe ich|gilt|gibt es)\b.{0,15}|gibt es (da |hier )?eine frist\b.{0,15}|bis wann (kann|muss) ich( das| es)?( \w+)?)\W*$/;
  var TO_JAIL = /^(y |and |pero |but )?(me |nos )?(pueden|puede|podrian|van a|va a) (\w+ )?(meter(me|nos)?|mandar(me)?|llevar(me)?) (preso|presa|presos|a la carcel)\b|^(y |pero )?((puedo|voy a) ir(me)?|ire) (preso|presa|a la carcel)\b|^(and |but |so )?(can|could|will) (i|we|they|he|she|the bank)\b.{0,16}\b(jail(ed)?|prison)\b/;
  var TO_JAIL_DE = /^(und |aber )?(kann|konnen|muss|komme|werde) (ich|sie|die|er|man)\b.*\b(gefangnis|haft)\b/;
  var lawQ = function (list, law, re) { return list.filter(function (d) { return d.lw && (d.u || '').split('#')[0] === '/leyes/' + law && re.test(plain(d.q)); })[0]; };
  var ofStory = function (p) {
    var q = p.replace(/^[¿¡\s]+/, ''), raw = LG === 'de' ? plain(heard).trim() : '';
    var told0 = plain(story.join('. ')), kind = SEVERANCE.test(q) || SEVERANCE_DE.test(raw) ? 'severance' : TIME_LEFT.test(q) || TIME_LEFT_DE.test(raw) ? 'time' : (TO_JAIL.test(q) || TO_JAIL_DE.test(raw)) && (debtStory() || OWES.test(q + ' ' + told0) || /\bschulden\b/.test(raw)) && !/\b(arrest\w*|detuv\w*|detenid\w*|pres[oa] a|allan\w*)\b/.test(told0) ? 'jail' : null;
    if (!kind) return false;
    var all = told0, id = asked.lastSvc || pageSvc || '', area = (Opt.areaOf(id) || {}).id;
    var job = area === 'trabajo' || (!id && Mind.understand(all).topic === 'trabajo');
    resume = pending;
    library().then(function (list) {
      var byId = function (x) { return list.filter(function (d) { return d.id === x; })[0]; }, d = null, before = '';
      if (kind === 'jail') d = lawQ(list, 'constitucion-dominicana', /\b(deudas?|debts?)\b/);
      else if (kind === 'severance') {
        var quit = QUIT.test(all) || QUIT_DE.test(plain(brief.join('. ')));
        d = quit ? list.filter(function (x) { return x.u === '/herramientas/prestaciones-laborales' && /\b(si renuncio|if i resign)\b/.test(plain(x.q)); })[0] : lawQ(list, 'ley-16-92-codigo-de-trabajo', /\bdesahucio\b.*\bdespido\b/);
        before = quit ? T('Si usted renunció: ', 'If you resigned: ', 'Wenn Sie selbst gekündigt haben: ') : T('Depende de cómo terminó el trabajo. ', 'It depends on how the job ended. ', 'Es kommt darauf an, wie das Arbeitsverhältnis endete. ');
      } else {
        d = /\b(horas extras?|overtime)\b/.test(all) ? byId('dl:horas-extra')
          : id === 'salarios-atrasados' ? byId('dl:laboral-otro')
          : /^(prestaciones-reclamo|despido-revision|dimision\w*)$/.test(id) || job && (JOB_ENDED.test(all) || QUIT.test(all)) ? lawQ(list, 'ley-16-92-codigo-de-trabajo', /\b(cuanto tiempo tengo|how long do i have)\b/)
          : /^accidente-(transito|sin-seguro)$/.test(id) ? byId('dl:accidente')
          : /^(sucesion|impuesto-sucesoral)$/.test(id) && !/reclam|demand|claim|sue/.test(q) ? lawQ(list, 'ley-2569-impuesto-sucesoral', /\b(plazo|deadline)\b/) : null;
      }
      if (kind !== 'time' && !d) throw 0;
      pending = null;
      var tool = { u: '/herramientas/plazos-para-reclamar', t: T('¿Hasta cuándo puedo reclamar?', 'How long do I have to claim?', 'Bis wann kann ich Ansprüche geltend machen?') };
      if (!d) return leoSays([{ text: id || all ? T('El plazo cambia según el asunto, y no tengo escrito el del suyo: prefiero no adivinar. Un abogado de Juris se lo dice al leer su caso; no espere para enviarlo. Los plazos más comunes están en esta herramienta gratis:', 'The time limit changes with the matter, and I do not have yours written down: I would rather not guess. A Juris lawyer tells you on reading your case; do not wait to send it. The most common limits are in this free tool:', 'Die Frist hängt von der Angelegenheit ab, und Ihre habe ich nicht aufgeschrieben: Ich möchte nicht raten. Das Juris-Anwaltsteam nennt sie Ihnen, wenn es Ihren Fall liest; warten Sie nicht mit dem Senden. Die häufigsten Fristen stehen in diesem kostenlosen Werkzeug:')
        : T('El plazo cambia según el asunto: un despido, un accidente y una deuda tienen cada uno el suyo. ¿De qué se trata? También puede verlo en esta herramienta gratis:', 'The time limit changes with the matter: a dismissal, an accident and a debt each have their own. What is it about? You can also see it in this free tool:', 'Die Frist hängt von der Angelegenheit ab: Entlassung, Unfall und Schulden haben jeweils eine eigene. Worum geht es? Sie finden sie auch in diesem kostenlosen Werkzeug:'), links: [tool] }], 'steady');
      var x = d._show || d, links = linksOf(x).slice(0, 1);
      if (kind === 'severance') { links.push({ u: '/herramientas/prestaciones-laborales', t: T(TOOLN['prestaciones-laborales'][0], TOOLN['prestaciones-laborales'][1], TOOLN['prestaciones-laborales'][2]) }); if (!id) { asked.lastSvc = 'prestaciones-reclamo'; keep(); } }
      links = links.filter(function (l, i) { return links.findIndex(function (y) { return y.u === l.u; }) === i; });
      if (kind === 'jail') { id = id && id !== 'amparo' ? id : 'deudas'; asked.lastSvc = id; keep(); links.push({ u: '/servicios/' + id, t: T('Ver el servicio y su precio', 'See the service and its price', 'Leistung und Preis ansehen') }, { u: '/empezar?servicio=' + id, t: T('Empezar este servicio', 'Start this service', 'Diese Leistung beginnen') }); }
      leoSays([{ text: before + (d.lw ? T('La Biblioteca Juris lo explica así: ', 'The Juris Library explains it like this: ', 'Die Juris-Bibliothek erklärt es so: ') : '') + x.a, links: links }], 'steady');
    }).catch(function () { resume = null; tell(heard); });
    return true;
  };

  // ---- A signed-in client asks about a payment, a paper, a date or their lawyer: the page that shows it ----
  var clientAsks = function (p) {
    var q = p.replace(/^[¿¡\s]+/, ''), say1 = null, link = null;
    if (/\b(hablar|escribir\w*|llamar|comunicarme|talk|speak|write|message|call)\b.*\b(mi|my|el|the) (abogad\w*|lawyer)\b/.test(q)) {
      say1 = T('Escríbale en la conversación de su caso, a cualquier hora. Si prefiere hablar, agende una consulta.', 'Write in the conversation of your case, at any hour. If you would rather talk, book a consultation.', 'Schreiben Sie im Gespräch Ihres Falls, zu jeder Zeit. Wenn Sie lieber sprechen möchten, buchen Sie eine Beratung.');
      leoSays([{ text: say1, links: [{ u: '/portal/mi-abogado', t: T('Escribir a mi abogado', 'Write to my lawyer', 'Dem Anwaltsteam schreiben') }, { u: D.consult, t: T('Agendar una consulta', 'Book a consultation', 'Beratung vereinbaren') }], opts: clientOpts() }], 'determined');
      return true;
    }
    if (/\b(ya )?(pague|transferi|deposite|hice (el|la) (pago|transferencia))\b|\b(mi|el) (pago|comprobante|recibo)\b.*\b(lleg\w*|recib\w*|verific\w*|confirm\w*)|\b(i|we|have) (already )?(paid|transferred)\b|\bmy (payment|receipt|transfer)\b/.test(q)) {
      say1 = T('En Mis pagos ve cada comprobante que subió y si un abogado ya lo verificó.', 'In My payments you see each receipt you uploaded and whether a lawyer has verified it.', 'Unter „Meine Zahlungen“ sehen Sie jeden hochgeladenen Beleg und ob er schon geprüft wurde.'); link = { u: '/portal/pagos', t: T('Mis pagos', 'My payments', 'Meine Zahlungen') };
    } else if (/\b(ya )?(subi|envie|mande)\b|\b(i|we|have) (already )?(uploaded|sent)\b/.test(q)) say1 = T('Los documentos que ha subido están en su caso, en la parte de documentos.', 'The documents you have uploaded are in your case, in the documents part.', 'Ihre hochgeladenen Dokumente stehen in Ihrem Fall, im Bereich Dokumente.');
    else if (/^(cuando|a que hora|que dia|when|what (day|time)|tengo|do i have)\b.*\b(mi|my|alguna|una|the|a) (audiencia|cita|firma|consulta|hearing|appointment|signing|consultation)\b/.test(q)) say1 = T('Las fechas que un abogado ha puesto en su caso están en la página de su caso y en su Oficina Digital.', 'The dates a lawyer has set on your case are on your case page and in your Digital Office.', 'Die Termine, die zu Ihrem Fall eingetragen wurden, stehen auf der Seite Ihres Falls und in Ihrem Digitalen Büro.');
    if (!say1) return false;
    myCases({ text: say1, links: link ? [link] : [] }); return true;
  };

  // ---- A change of mind, and two matters at once ----
  var AGREE = /^(si|claro( que si)?|yes|yeah|sure|ok si|si claro|dale)( por favor| please| gracias)?\W*$/;
  var TURN = /^(no |ok |ay |oh |well |bueno |pero |but |espere? |wait )*(perdon[ae]? |sorry |espera |wait |mejor (no |dicho )?|olvid\w+ (eso|lo|esto)?|dejalo |cambie de (idea|opinion)|en realidad|la verdad es que|lo que (quiero|necesito)|actually|forget (it|that)|never ?mind|instead|i changed my mind|i would rather|i'd rather|no wait)\b/;
  var ALSO = /^(y |and |ok |bueno )*(tambien|ademas|aparte( de eso)?|otra cosa|also|besides|in addition|another thing|i also|we also)\b/;
  // "soy cubano", "I am American": where they are from, not another matter
  var WHO_AM = /^(yo )?(soy|somos|i am|i'?m|we are|ich bin) (an? )?(de |from |aus )?[a-z]+(an[oa]s?|ens[ei]s?|es[ae]?s?|ol[ae]?s?|ish|ian|ean|er|erin|isch)[.!]*$/;
  var WANTS = /^(quiero|queremos|necesito|quisiera|i want|i need|we want|we need|i would like|i'd like)\b/;
  var FILLER = /^((no|ok|ay|oh|well|bueno|pero|but|perdon[ae]?|sorry|esper[ae]|wait|mejor|dicho|olvid\w+|eso|esto|dejalo|cambie de (idea|opinion)|en realidad|la verdad es que|actually|forget (it|that)|never ?mind|instead|i changed my mind|y|and|primero|first|tambien|ademas|also|besides|just)[\s,.;:]+)+/;
  var needsHelp = function (p) { return ALSO.test(p) || TURN.test(p); };
  // Does it answer what he asked? A sum, a length of time or a date must be readable; any other short reply does.
  var fits = function (text) {
    if (!pending) return false;
    var a = Mind.readAnswer(pending.topic, pending.fact, text);
    return /^(monto|salario|tiempo|fecha)$/.test(pending.fact) ? !a.retry : !/[?¿]/.test(text) || text.trim().split(/\s+/).length <= 3;
  };
  var turnTo = function (text, p, orig) {
    if (!asked.lastSvc) return null;
    var q = p.replace(/[,;.]/g, ' ').replace(/\s+/g, ' '), also = ALSO.test(q), turn = TURN.test(q);
    var said = plain(story.join('. ')), was = said ? Mind.understand(said).topic : null, to = Mind.understand(p).topic;
    // "me botaron del trabajo" once the divorce has nothing more to ask: another matter, said without announcing it
    if (!also && !turn && !WANTS.test(q)) { if (pending || !was || !to || (APART[was] || '').split(' ').indexOf(to) < 0 || (to === 'deuda' && !/\b(banco|tarjetas?|prestamo|bank|cards?|loan)\b/.test(p))) return null; also = true; }
    if (turn && pending && /^(monto|salario|tiempo|fecha)$/.test(pending.fact) && fits(orig)) return null;   // "no, perdón, fue ayer"
    var body = (p.replace(FILLER, '') || p).trim(), thing = plain(story.join(' ')).match(/\b(solar|terreno|casa|apartamento|finca|villa|carro|vehiculo|empresa|land|house|condo|apartment|property|car|company)\b/);
    if (thing && /\b(el mio|la mia|mine|it)\b/.test(body)) body = body.replace(/\b(el mio|la mia)\b/, 'mi ' + thing[0]).replace(/\bmine\b/, 'my ' + thing[0]).replace(/\bit\b/, 'my ' + thing[0]);   // "no, mejor quiero vender el mío"
    var now = Mind.understand(story.join('. ')).topic, nt = Mind.understand(body).topic;
    if (asked.tp !== undefined) now = asked.tp || now;
    if (vague(body)) return null;
    // the same matter: "en realidad yo renuncié" corrects a fact and keeps the service
    if (nt && nt === now && (!turn && !also || Mind.understandAs(body, now, []).known.length && !/\b(quiero|necesito|want|need)\b/.test(q))) return null;
    return services(body, nt, false, nt ? undefined : 'sure').then(function (found) { return found.length || nt ? found : services(body, null, true); }).then(function (found) {
      var id = found.length ? found[0].u.split('/').pop() : null, old = asked.lastSvc;
      if (!id || id === old) return false;
      if (!turn && !also && nt === now && nt) return false;
      fresh();
      if (also && old) asked.next = old;
      asked.note = turn ? T('De acuerdo, vamos con eso.', 'All right, let us go with that.', 'In Ordnung, dann machen wir das.') : T('Claro, eso también lo vemos.', 'Of course, we can look at that too.', 'Natürlich, das sehen wir uns auch an.');
      tell(body); return true;
    });
  };
  // Two matters that are really two: each pair needs its own service. A debt counts only when it names a bank, a card or a loan.
  var APART = { trabajo: 'accidente familia alquiler herencia deuda', familia: 'migracion accidente herencia alquiler trabajo deuda empresa', alquiler: 'trabajo familia accidente deuda migracion', migracion: 'familia alquiler empresa', accidente: 'trabajo familia alquiler', herencia: 'trabajo familia migracion accidente', deuda: 'trabajo familia alquiler', empresa: 'familia migracion' };
  var twoMatters = function (text) {
    if (Mind.understand(text).topic === 'violencia' || text.length > 400) return null;
    var parts = plain(text).split(/\s*(?:[,.;]|\b(?:y|e|and|ademas|tambien|also|plus)\b)\s*/).filter(function (x) { return x.length > 6; }), seen = [];
    parts.forEach(function (x) {
      var t = Mind.understand(x).topic;
      if (/\b(choc\w+|crashed)\b/.test(x)) t = 'accidente';
      if (!t || (t === 'deuda' && !/\b(banco|tarjetas?|prestamo|bank|cards?|loan)\b/.test(x)) || (t === 'accidente' && /\b(trabajo|work)\b/.test(x)) || seen.some(function (s) { return s.t === t; })) return;
      seen.push({ t: t, x: x });
    });
    if (seen.length < 2 || (APART[seen[0].t] || '').split(' ').indexOf(seen[1].t) < 0) return null;
    seen = seen.slice(0, 2);
    return Promise.all(seen.map(function (s) { return services(s.x, s.t); })).then(function (f) {
      if (!f[0].length || !f[1].length || f[0][0].u === f[1][0].u) return false;
      brief.push(heard || text); asked.typed = 1; pending = null;
      asked.two = seen.map(function (s, i) { return { id: f[i][0].u.split('/').pop(), n: f[i][0].t, t: s.t, x: s.x }; }); keep();
      var feel = Mind.analyze(text).top, line = feel && /^(grief|fear|anger|shame)$/.test(feel) && !asked['f_' + feel] ? say(feel) : null; if (line) asked['f_' + feel] = 1;
      leoSays((line ? [{ text: line }] : []).concat([{ text: T('Son dos asuntos, y cada uno tiene su servicio y su precio:', 'These are two matters, and each has its own service and price:', 'Das sind zwei Angelegenheiten, jede mit eigener Leistung und eigenem Preis:'), links: [f[0][0], f[1][0]] },
        { text: T('¿Con cuál empezamos? El otro lo vemos después.', 'Which one do we start with? We look at the other one after.', 'Womit fangen wir an? Die andere sehen wir uns danach an.'), opts: asked.two.map(function (x, i) { return { t: x.n, a: 'two', v: i }; }).concat([TYPE]) }]), 'focused');
      return true;
    });
  };
  // Which of the two: "el choque", "la del casero", "the residency first", "el primero"
  var choose = function (p) {
    var t = Mind.understand(p).topic, i = -1;
    if (/^(el |la |lo )?(primer[oa]|the first( one)?|first( one)?)\W*$/.test(p)) i = 0; else if (/^(el |la )?(segund[oa]|the second( one)?|second( one)?|the other( one)?|otr[oa])\W*$/.test(p)) i = 1;
    else asked.two.forEach(function (x, j) { if (i < 0 && p.length < 60 && (x.t === t || p.split(/[^a-z]+/).some(function (w) { return w.length > 4 && !EMPTY.test(w) && x.x.indexOf(w.slice(0, 5)) >= 0; }))) i = j; });
    if (i < 0) return false;
    pickTwo(i, heard); return true;
  };
  var pickTwo = function (i, said) {
    var x = asked.two[i], other = asked.two[1 - i], all = brief.slice(); fresh(); brief = all;
    delete asked.two; asked.pick = x.id; asked.tp = x.t; asked.next = other.id; story = [x.x]; asked.typed = 1; heard = said;
    var s = Opt.areaOf(x.id); s = s && s.in.filter(function (y) { return y.sv === x.id; })[0]; if (s) asked.tp = s.tp;
    told(said);
  };

  // A question of theirs while his is open: with a question mark, or starting the way questions start
  var ASKS = /^(que (hago|pasa|pasaria|debo|puedo|necesito|documentos|papeles|incluye|garantia)|como (hago|empiezo|se|puedo|funciona|pago|es)|es (seguro|legal|gratis|confiable|normal|obligatorio|verdad)|tengo que|hay que|atienden|aceptan|tienen|cobran|is (it|there|this)|are (you|they|there)|do (you|they)|does (it|he|she)|cual|cuales|cuanto|cuanta|cuantos|donde|quien|me pueden|pueden|puedo|how|what|which|where|who|can (i|you|they|he|she)|do i|will i)\b/;
  // The few German sentences that must never be misread word by word: danger, and a change of mind. The rest of the
  // German is leo-de.js; what follows one of these openings is glossed as always.
  var SAID = [
    [/^ich (will|mochte|kann) nicht (mehr|weiter) ?leben\W*$|^ich (will|mochte) (nur noch |einfach )?sterben\W*$/, 'i want to die'],
    [/\bich (will|mochte|werde) (mich (umbringen|toten)|mir (das|mein) leben nehmen)|\bich denke an selbstmord|\bich bin suizidal/, 'i want to kill myself'],
    [/^(ja,? )?ich bin (jetzt |wieder )?(in sicherheit|sicher)\W*$/, 'i am safe'],
    [/^(mir|ich) (wurde|bin|wurd|werde) (\w+ )?(gekundigt|entlassen|gefeuert)( worden)?\W*$/, 'i was fired'],
    [/^ich (habe|hab) (\w+ )?(selbst |selber )?gekundigt\W*$/, 'i quit my job'],
    [/^(er|sie) ist (schon |jetzt )?(weg|gegangen)\W*$/, 'he left'],
    [/\b(er|sie) steht (gerade |jetzt )?vor (der|meiner) (haus)?tur\b/, 'he is outside the door'],
    [/\bjemand (bricht|versucht) (gerade |jetzt )?(bei mir |in mein haus |in meine wohnung )?(ein|einzubrechen)\b/, 'someone is breaking into my house'],
    [/^(das ist |es ist )?(viel |mir )*zu teuer\W*$/, 'too expensive'],
    [/^(nein,? )?(vergiss es|vergessen sie es|doch nicht|eigentlich)[\s,.]+/, 'actually ', 1],
    [/^(ausserdem|zusatzlich)[\s,.]+/, 'also ', 1]
  ];
  var fromGerman = function (text) {
    var t = plain(text).replace(/ß/g, 'ss').trim(), hit = SAID.filter(function (x) { return x[0].test(t); })[0];
    return !hit ? '' : hit[2] ? hit[1] + DE.gloss(t.replace(hit[0], '')) : hit[1];
  };
  var answer = function (text) {
    // "kuanto kuesta un divorsio" is matched as "cuanto cuesta un divorcio"; the lawyer still reads it as written
    // German is glossed into English first; the person's own words still go to the lawyer (heard)
    if (DE && !answer.inner && (LG === 'de' || DE.isGerman(text))) {
      // on the Spanish or English site, he offers the German one once
      if (LG !== 'de' && !asked.langde) {
        asked.langde = 1; keep();
        return leoSays([{ text: 'Sie schreiben auf Deutsch. Die ganze Website, und ich, können auf Deutsch weitermachen:', links: [{ u: location.pathname + '?hl=de', t: 'Auf Deutsch weiter' }], opts: [{ t: T('Seguir en español', 'Go on in English'), a: 'again', v: heard }] }], 'bright');
      }
      text = fromGerman(text) || DE.gloss(text);
    }
    if (!answer.inner) {
      var bare = text.replace(HELLO, '');
      if (/[a-z0-9]/i.test(bare)) text = bare;
      resume = null;
    }
    var orig = text, fx = Mind.norm(text);
    if (fx !== plain(text)) text = fx;
    var p = plain(text).trim(), feel = Mind.analyze(orig);
    // "ok y cuánto me toca": the words before the question are not the question
    var q0 = p.replace(/^[¿¡\s]+/, '').replace(/^((y|and|pero|but|ok|okay|entonces|so|bueno|well)[\s,.]+)+/, '');
    var isQ = /[?¿]/.test(text) || QUESTION.test(p) || ASKS.test(q0);
    // Someone writing in English on the Spanish page: he offers the English site once
    if (!en && !asked.lang && !(DE && DE.isGerman(heard)) && (p.match(ENGLISH) || []).length >= 2 && !/[ñáéíóú¿¡]/i.test(orig)) {
      asked.lang = 1; keep();
      return leoSays([{ text: 'It looks like you write in English. The whole site, and I, can switch to English:', links: [{ u: location.pathname + '?hl=en', t: 'Switch to English' }], opts: [{ t: 'Continue in Spanish', a: 'again', v: heard }] }], 'bright');
    }
    if (!answer.inner && care(p, orig)) return;
    // only a greeting ("hi Leo"): greeted back, not the written answer about who Leo is
    if (!pending && p.length < 40) for (var g = 0; g < 2; g++) if (INTENTS[g][0].test(p)) return leoSays(INTENTS[g][2](), INTENTS[g][1]);
    if (!answer.inner && D.client && clientAsks(p)) return;
    if (!answer.inner && CASE_Q.test(p.replace(/^[¿¡\s]+/, ''))) return myCases();
    if (!answer.inner && direct(p)) return;
    if (!answer.inner && ofStory(p)) return;
    if (!answer.inner && /\b(en que|cual|which|what) (carcel|destacamento|cuartel|jail|prison|police station)\b|^(donde|a donde) (lo|la|los) (tienen|llevaron)|^where (is he|is she|are they|did they take (him|her|them)|are they holding (him|her|them))\W*$/.test(p.replace(/^[¿¡\s]+/, ''))) {
      if (!asked.lastSvc) asked.lastSvc = 'familiar-detenido'; keep();
      return leoSays([{ text: T('Eso no lo puedo ver yo. Escriba su nombre completo, su cédula si la tiene, y dónde y a qué hora se lo llevaron: es lo primero que un abogado pregunta.', 'I cannot see that. Write their full name, their ID number if you have it, and where and at what time they were taken: it is the first thing a lawyer asks.', 'Das kann ich nicht sehen. Schreiben Sie den vollen Namen, die Ausweisnummer, falls Sie sie haben, und wo und wann die Person mitgenommen wurde: Das ist das Erste, was ein Anwalt oder eine Anwältin fragt.'), send: true }], 'tender');
    }
    // "is it legal?", said of their own story: what he cannot judge, a lawyer can, and their service stays in hand
    if (!answer.inner && asked.lastSvc && story.length && /^((is|was) (it|this|that) (legal|illegal|allowed)|(eso |esto )?es (legal|ilegal|permitido)( eso| esto)?|(me )?pueden hacer(me)? eso|can (they|he|she) do (that|this))\W*$/.test(p.replace(/^[¿¡\s]+/, ''))) {
      resume = pending; pending = null;
      return leoSays([{ text: T('Depende de los detalles, y prefiero no adivinar: eso se lo dice un abogado de Juris al leer su caso. Enviarlo no cuesta nada ni le compromete.', 'It depends on the details, and I would rather not guess: a Juris lawyer tells you that on reading your case. Sending it costs nothing and does not commit you.', 'Das hängt von den Einzelheiten ab, und ich rate lieber nicht: Das sagt Ihnen ein Anwalt oder eine Anwältin von Juris nach dem Lesen Ihres Falls. Das Senden kostet nichts und verpflichtet Sie zu nichts.'), send: true }], 'steady');
    }
    // "sí" to "¿empezamos?" or "¿se lo paso?" is the way to start
    var before = turns.filter(function (t) { return t.who === 'leo'; }).pop();
    if (!answer.inner && !pending && asked.lastSvc && before && AGREE.test(p) && (before.send || /empezamos|shall we start|fangen wir an|wollen wir anfangen/i.test(before.text || ''))) { text = LG === 'es' ? 'empecemos' : 'let us start'; p = LG === 'es' ? 'empecemos' : "let's start"; }
    if (!answer.inner && START_GO.test(p.replace(/^[¿¡\s]+/, ''))) {
      var goId = asked.lastSvc || pageSvc;
      if (goId) return factsFor(goId).then(function (d) {
        var links = [{ u: '/empezar?servicio=' + encodeURIComponent(d.id), t: T('Empezar este servicio', 'Start this service', 'Diese Leistung beginnen') }, { u: d.u, t: T('Ver «' + d.n + '»', 'See “' + d.n + '”', '„' + d.n + '“ ansehen') }];
        leoSays([{ text: T('Empecemos con «' + d.n + '». En el formulario cuenta su caso y lo revisa antes de enviarlo: enviarlo no cuesta nada ni le compromete.', 'Let us start with “' + d.n + '”. In the form you tell your case and review it before sending: sending it costs nothing and does not commit you.', 'Fangen wir an mit „' + d.n + '“. Im Formular schildern Sie Ihren Fall und prüfen ihn vor dem Senden: Das Senden kostet nichts und verpflichtet Sie zu nichts.'), links: links, send: brief.length > 0 }], 'determined');
      }).catch(function () { tell(orig); });
      if (!pending && !isQ) return leoSays([{ text: KIND_Q }], 'listening');
    }
    // Two matters in one message, or another matter than the one they were telling: settled before anything is taken as an answer
    if (!answer.inner && !isQ) {
      if (asked.two && choose(p)) return;
      if (asked.two) { delete asked.two; keep(); }
      var ask2 = !story.length || !pending ? twoMatters(text) : null;
      if (ask2) return ask2.then(function (done) { if (!done) onward(); });
      var turn = turnTo(text, p, orig);
      if (turn) return turn.then(function (done) { if (!done) onward(); });
    }
    return onward();
    function onward() {
    // Only the field ("trabajo", after he asked) or only that it is urgent: he asks what happened
    if (!answer.inner && !pending && !NO_MONEY.test(p) && ((!isQ && vague(text) === 'area') || /^(es |it'?s |this is )?(muy |very )?urgente?\W*$/.test(p))) return tell(orig);
    // "no tengo dinero ahora": how it is paid, not the answer to what he asked; a debt they cannot pay is their case
    if (!answer.inner && p.length < 90 && NO_MONEY.test(p) && !OWES.test(p) && (!debtStory() || /\b(abogad\w*|lawyer|caro|expensive|ustedes)\b/.test(p))) {
      resume = pending;
      return library().then(function (list) {
        var free = list.filter(function (d) { return d.id === 'p:gratis'; })[0]; if (!free) throw 0;
        var f = free._show || free;
        // how that service is paid, when there is one, and the way to start it
        return (asked.lastSvc ? factsFor(asked.lastSvc).catch(function () { return null; }) : Promise.resolve(null)).then(function (d) {
          if (!d || !d.facts.pay) return leoSays([{ text: f.a, links: linksOf(f) }], 'tender');
          leoSays([{ text: f.a }, { text: T('Para «' + d.n + '»: ', 'For “' + d.n + '”: ', 'Für „' + d.n + '“: ') + d.facts.pay, links: [{ u: '/empezar?servicio=' + encodeURIComponent(d.id), t: T('Empezar este servicio', 'Start this service', 'Diese Leistung beginnen') }, { u: d.u, t: T('Ver «' + d.n + '»', 'See “' + d.n + '”', '„' + d.n + '“ ansehen') }] }], 'tender');
        });
      }).catch(function () { resume = null; tell(orig); });
    }
    // A question while his is open is answered first, and then he asks his again; a figure or a date he asked for is the reply
    if (!answer.inner && pending && isQ && p.length < 160 && (ASKS.test(q0) || (/[?¿]/.test(orig) && !fits(orig)))) { resume = pending; pending = null; }
    // A story of something painful comes first; a question that carries a feeling is still answered
    var story = !!feel.top && !isQ;
    feelNow = feel.top && isQ ? feel.top : null;
    // "mi casero no me devuelve el depósito": the story of a problem, not a question for the FAQ; it goes to the services
    var problem = !isQ && !pending && /^(someone|somebody|they|he|she|my \w+) owes? me\b|^alguien me debe\b|^(mi|mis|el|la|los|las) [a-z]+( [a-z]+)? no (me|nos|le|les|quiere|quieren)\b|^no me (quiere|quieren|devuelve|devuelven|paga|pagan|dan|da|deja|dejan)\b|^me (deben|despidieron|botaron|cancelaron|desalojaron|quieren (sacar|desalojar|botar))\b|^(my|the) [a-z]+ (won'?t|will not|doesn'?t|does not|refuses to)\b|^i (was|got) (fired|evicted)\b|^i (can'?t|cannot|can not) (pay|afford) (my|our|the) (?!lawyer|fee|service|price)[a-z ]*\b(cards?|loans?|mortgage|debts?|rent)\b|\bhow much (child support|alimony)\b/.test(p);
    var asks = p.length < 160 && !/^((i|we) )?(necesito|quiero|busco|need|want) (ayuda|help|some help)\b/.test(p) && !answer.inner && !story && !problem && !/\bconsultas?\b/.test(p) ? aspectsOf(p) : [];
    var short = p.length < 160 && !answer.inner && !story;
    // "sí, tenemos hijos" goes on with their story; it is not a question for the library
    if (!isQ && asked.lastSvc && brief.length && /^(si|no|yes|yeah|ella|he|she|we|they|tenemos|vivimos|somos|estamos|llevo|llevamos|i have|i am|i'm|mi|my|on my own|by myself|alone|sol[oa]|con|with|desde|since|for|para|en|in|es que)\b/.test(p) && !needsHelp(p)) short = false;
    if (!asks.length && asked.lastAsks && !pending && p.length < 45 && /^(y|and) (el|la|los|las|un|una|unos|unas|de|del|para|por|en|the|a|an|for)?\b/.test(p.replace(/^[¿¡\s]+/, '')) && !/^(y|and) (si|if)\b/.test(p.replace(/^[¿¡\s]+/, ''))) asks = asked.lastAsks.slice();
    // "¿qué documentos necesito?" asks which ones (the service's list), not how the Digital Office takes them
    var which = /\b((que|cuales) (documentos|papeles)|(documentos|papeles) (necesito|piden|hacen falta|debo)|requisitos|what documents|which documents)\b/.test(p);
    var forService = asks.length && (!pending || isQ);
    // "¿tienen abogado para un accidente?" asks whether they take it; "¿atienden en inglés?" and "¿atienden gratis?" have written answers
    // "necesito la ciudadanía" is a case to start, not a question for the library (only the firm's own answers fit it)
    var needs = !isQ && /^(hola,? )?(necesito|quiero|busco|ocupo|deseo|i need|i want)\b/.test(p) ? 'firm' : false;
    var doYouQ = NEED_LAWYER.test(p) || isQ && !FREE.test(p) && !/\b(ingles|english|espanol|spanish|idiomas?|languages?)\b/.test(p) && DO_YOU.test(p.replace(/^[¿¡\s]+/, ''));
    if (asked.want && !asks.length && p.length < 80) {
      // he asked "¿de qué servicio?" and this is the reply
      var want = asked.want; asked.want = null; keep();
      return svcAnswer(text, want, false).then(function (ok) { if (!ok) { answer.inner = true; answer(text); answer.inner = false; } });
    }
    return firstOf([
      // 0. a short follow-up about the service just discussed ("how much?", "¿y cuánto tarda?", "and the taxes?") is about that service
      function () { return forService && asked.lastSvc && !namesSomething(text) && p.length < 60 && !START_Q.test(p.replace(/^[¿¡\s]+/, '')) && svcAnswer(text, asks, true); },
      // 0. (what-if) "¿y si el vendedor está en Nueva York?" after a purchase asks about that purchase from abroad, not about street vendors
      function () { return forService && asked.lastSvc && p.length < 120 && WHAT_IF.test(p.replace(/^[¿¡\s]+/, '')) && svcAnswer(text, asks, 'last'); },
      // 0a. "¿y si alguien ya la tiene?" right after the trademark: a what-if about the service just discussed is looked up
      // together with that service's name, so it finds the trademark's answer and not a stray one about "having" something
      function () {
        if (!asked.lastSvc || p.length > 120 || !WHAT_IF.test(p.replace(/^[¿¡\s]+/, ''))) return false;
        return index().then(function (items) {
          var it = items.filter(function (x) { return x.u === '/servicios#' + asked.lastSvc; })[0];
          if (!it) return false;
          // the plain words of a what-if, said the way the firm wrote them: "alguien ya la tiene" is a mark "ya registrada"
          var said = plain(text).replace(/\b(alguien|otra persona|otro|otra empresa|someone|somebody|another (company|person)) (ya |already )?(la |lo |it |the name |that name |the brand )?(ya |already )?(tiene|tienen|uso|usa|has|have|uses|registro|registered)( the name| that name| it)?\b|\b(ya existe|already exists?)\b/g, (LG === 'es' ? ' igual parecida ya registrada ' : ' similar mark already registered '));
          return fromLibrary(said + ' ' + it.t).then(function (ok) { return ok || fromGuides(said + ' ' + it.t); }).then(function (ok) { if (ok) pending = null; return ok; });
        });
      },
      // 0r. "¿qué derechos tengo?": on a law page, that law's rights; elsewhere, the library and one question for the topic
      function () { if (!(short && !pending && RIGHTS_Q.test(p.replace(/^[¿¡\s]+/, '')))) return false; return fromPageLaw(text, p.replace(/^[¿¡\s]+/, '')).then(function (ok) { if (ok) return true; var it = INTENTS.filter(function (x) { return x[0] === RIGHTS_Q; })[0]; leoSays(it[2](), it[1]); return true; }); },
      // 0l. on a law page, a question is first about that law
      function () { return short && !pending && !asks.length && (isQ || LAWISH.test(p)) && fromPageLaw(text, p.replace(/^[¿¡\s]+/, '')); },
      // 0m. a question that names rights or a law ("¿qué derechos me da la ley de alquileres?") goes to the library before the FAQ and glossary
      function () { return short && isQ && !pending && !doYouQ && !asks.length && LAWISH.test(p) && fromGuides(text, true, '_law'); },
      // 0b. a question the firm has answered in writing almost word for word ("¿es seguro enviar mis documentos?")
      function () { return short && !problem && (isQ || (p.length < 60 && !pending)) && !which && !doYouQ && (asks.indexOf('steps') < 0 || START_Q.test(p.replace(/^[¿¡\s]+/, ''))) && fromLibrary(text, needs || asks.length && !namesSomething(text) ? 'firm' : true); },
      // 1. a question about a service named in it: its price, time, documents, steps...
      function () { return forService && svcAnswer(text, asks, 'named'); },
      // 2. a question the firm has already answered in writing (how we work, the FAQ, the areas, the tools' rules)
      function () { return short && !problem && (isQ || (p.length < 60 && !pending)) && !which && !doYouQ && !needs && fromLibrary(text); },
      // 2b. a question one of the free tools answers with the person's own numbers ("¿cuánto me corresponde?",
      // "¿cuánto pago en total por traspasar una casa de 5 millones?", "¿SRL o EIRL?"): the tool, then the closest services
      function () {
        if (!isQ || pending || p.length > 260) return false;
        var ids = [];
        TOOLQ.forEach(function (r) { if (r[0].test(p) && ids.indexOf(r[1]) < 0) ids.push(r[1]); });
        if (!ids.length) return false;
        ids = ids.slice(0, 2);
        var pick = TOOLSVC[ids[0]];
        return (pick && window.ldIndex ? index().then(function (items) { return pick.map(function (id) { return items.filter(function (x) { return x.u === '/servicios#' + id; })[0]; }).filter(Boolean).map(card); }) : services(text, Mind.understand(text).topic)).then(function (found) {
          return TOOLDOC[ids[0]] ? library().then(function (all) { return [found, all.filter(function (d) { return d.id === TOOLDOC[ids[0]]; })[0]]; }) : [found, null];
        }).then(function (got) {
          var found = got[0], doc = got[1];
          if (found.length) asked.lastSvc = found[0].u.split('/').pop();
          feelNow = feel.top || null;
          var parts = [{ text: ids.length > 1 ? T('Eso lo puede ver con sus propios datos en estas herramientas gratis de la web:', 'You can work that out with your own details in these free tools on the site:', 'Das können Sie mit Ihren eigenen Angaben in diesen kostenlosen Rechnern auf der Website ermitteln:') : T('Eso lo puede ver con sus propios datos en una herramienta gratis de la web:', 'You can work that out with your own details in a free tool on the site:', 'Das können Sie mit Ihren eigenen Angaben in einem kostenlosen Rechner auf der Website ermitteln:'),
            links: ids.map(function (id) { return { u: '/herramientas/' + id, t: T(TOOLN[id][0], TOOLN[id][1], TOOLN[id][2]) }; }) }];
          if (doc) parts.unshift({ text: (doc._show || doc).a });
          if (found.length) parts.push({ text: T('Y si quiere que un abogado de Juris se encargue, esto es lo que más se parece, con su precio:', 'And if you want a Juris lawyer to take it on, this is the closest, with its price:', 'Und wenn ein Anwalt oder eine Anwältin von Juris das übernehmen soll, kommt dies am nächsten, mit Preis:'), links: found.slice(0, 2) });
          leoSays(feelFirst(parts), 'bright');
          return true;
        });
      },
      // 3. a question about a service known from the page or the conversation, or the same for every service
      function () {
        if (!forService) return false;
        return svcAnswer(text, asks).then(function (ok) {
          if (ok) { pending = null; return true; }
          if (asks.every(function (a) { return GENERAL[a]; })) {
            return Promise.all([factsFor('general'), services(text, Mind.understand(text).topic, false, 'sure')]).then(function (gs) { var g = gs[0], found = gs[1]; if (found.length) asked.lastSvc = found[0].u.split('/').pop(); leoSays(asks.map(function (a) { return { text: g.facts[a] }; }).concat(asks.indexOf('abroad') >= 0 ? [{ text: T('Para su trámite concreto:', 'For your specific procedure:', 'Für Ihr konkretes Verfahren:'), links: [{ u: '/herramientas/desde-el-exterior', t: T('¿Puedo hacerlo desde el exterior?', 'Can I do it from abroad?', 'Kann ich das vom Ausland aus erledigen?') }] }] : []).concat(found.length ? [{ text: T('Y lo que más se parece a su caso, con su precio:', 'And what is closest to your case, with its price:', 'Und was Ihrem Fall am nächsten kommt, mit Preis:'), links: found }] : []), asks.indexOf('guarantee') >= 0 ? 'steady' : 'bright'); return true; });
          }
          if (pending) return false;
          asked.want = asks; keep();
          leoSays([{ text: T('¿De qué servicio? Dígame cuál, por ejemplo «registrar una marca» o «un divorcio», y se lo explico.', 'Which service? Tell me which one, for example “register a trademark” or “a divorce”, and I will explain.', 'Welche Leistung? Sagen Sie mir, welche, zum Beispiel „eine Marke eintragen“ oder „eine Scheidung“, und ich erkläre sie Ihnen.') }], 'listening');
          return true;
        });
      },
      // 4. a passage of a guide
      function () { return short && isQ && !pending && !doYouQ && fromGuides(text, GENERAL_Q.test(p.replace(/^[¿¡\s]+/, ''))); },
      // 5. a question the law library answers (/leyes)
      function () { return short && isQ && !pending && !doYouQ && fromGuides(text, GENERAL_Q.test(p.replace(/^[¿¡\s]+/, '')), '_law'); }
    ]).then(function (done) { if (!done) { feelNow = null; rest(text, p, isQ, feel, orig); } });
    }
  };

  // Nothing written fits: small talk, a word he does not know, a question he cannot answer, or the story of a case
  var rest = function (text, p, isQ, feel, orig) {
    orig = orig || text;
    var quick = function () { for (var i = 0; i < INTENTS.length; i++) if (INTENTS[i][0].test(p) && p.length < 60) { leoSays(INTENTS[i][2](), INTENTS[i][1]); return true; } return false; };
    var define = /\b(que (es|son|significa)|what (is|are|does))\b/.test(p);
    // "¿hacen casos penales?": yes, they take every case; the services closest to it
    var doYou = (isQ && !pending && p.length < 110 && !FREE.test(p) && DO_YOU.test(p.replace(/^[¿¡\s]+/, ''))) || NEED_LAWYER.test(p);
    var generalQ = isQ && !pending && !doYou && p.length < 110 && GENERAL_Q.test(p.replace(/^[¿¡\s]+/, ''));
    if (generalQ && !rest.lawTried) return library().then(function (list) {
      var hit = Mind.rank(text, pool(list, '_law'));
      if (hit && hit.sure && hit.score >= 0.75) { sayDoc(hit.doc); return; }
      rest.lawTried = true; rest(text, p, isQ, feel, orig); rest.lawTried = false;
    });
    if (generalQ) return services(text, Mind.understand(text).topic).then(function (found) {
      if (found.length && !(story.length && asked.lastSvc)) asked.lastSvc = found[0].u.split('/').pop();
      feelNow = feel.top || null;
      leoSays(feelFirst([{ text: T('Esa pregunta concreta no la tengo escrita, y la respuesta depende de los detalles de su caso: prefiero no adivinar. Un abogado de Juris sí se la responde.', 'I do not have that exact question written down, and the answer depends on the details of your case: I would rather not guess. A Juris lawyer can answer it.', 'Diese konkrete Frage habe ich nicht schriftlich, und die Antwort hängt von den Einzelheiten Ihres Falls ab: Ich rate lieber nicht. Ein Anwalt oder eine Anwältin von Juris kann sie Ihnen beantworten.') },
        found.length ? { text: T('Esto es lo que más se parece, con su precio:', 'This is the closest, with its price:', 'Dies kommt am nächsten, mit Preis:'), links: found } : { text: T('Puede buscar en las guías, o empezar y preguntárselo al abogado.', 'You can look in the guides, or start and ask the lawyer.', 'Sie können in den Leitfäden suchen, oder beginnen und das Juris-Anwaltsteam fragen.'), links: [{ u: '/guias', t: T('Guías', 'Guides', 'Leitfäden') }, { u: '/empezar', t: T('Preguntarle al abogado', 'Ask the lawyer', 'Das Anwaltsteam fragen') }] },
        { text: T('Si quiere, cuénteme su caso con sus palabras y lo ordeno para el abogado.', 'If you like, tell me your case in your own words and I will put it in order for the lawyer.', 'Wenn Sie möchten, erzählen Sie mir Ihren Fall in Ihren eigenen Worten, und ich ordne ihn für das Juris-Anwaltsteam.') }]), 'steady');
    });
    if (!doYou && !resume && (pending || !isQ || feel.top || p.length >= 110 || Mind.understand(text).topic)) { if (!quick()) tell(orig); return; }
    if (!doYou && quick()) return;
    // "necesito un abogado" names no matter yet: he asks what it is about rather than list services about lawyers
    (NEED_LAWYER.test(p) || resume ? Promise.resolve([]) : services(text, doYou ? Mind.understand(text).topic : null, !doYou, 'finder')).then(function (found) {
      if (found.length && (doYou || !(story.length && asked.lastSvc))) asked.lastSvc = found[0].u.split('/').pop();
      if (doYou) return leoSays([{ text: found.length ? T('Sí: tomamos todos los casos. Estos son los servicios que más se parecen, con su precio:', 'Yes: we take every case. These are the closest services, with their price:', 'Ja: Wir übernehmen jeden Fall. Diese Leistungen kommen am nächsten, mit Preis:') : T('Sí: tomamos todos los casos. Cuénteme qué necesita y le digo qué servicio encaja, con su precio.', 'Yes: we take every case. Tell me what you need and I will tell you which service fits, with its price.', 'Ja: Wir übernehmen jeden Fall. Sagen Sie mir, was Sie brauchen, und ich sage Ihnen, welche Leistung passt, mit Preis.'), links: found }], 'determined');
      if (found.length) return leoSays([{ text: T('Esto es lo que más se parece a lo que pregunta:', 'This is the closest to what you ask:', 'Dies kommt Ihrer Frage am nächsten:'), links: found }, { text: T('¿Qué quiere saber?', 'What would you like to know?', 'Was möchten Sie wissen?') }], 'bright');
      if (define) return leoSays([{ text: T('Esa no la tengo escrita. Puede buscarla en el glosario, o preguntársela al abogado en una consulta.', 'I do not have that one written down. You can look it up in the glossary, or ask the lawyer in a consultation.', 'Das habe ich nicht schriftlich. Sie können es im Glossar nachschlagen oder in einer Beratung das Juris-Anwaltsteam fragen.'), links: [{ u: '/glosario', t: T('Abrir el glosario', 'Open the glossary', 'Glossar öffnen') }] }], 'confused');
      // He says plainly that he does not know, rather than guess
      leoSays([{ text: T('Esa pregunta no la tengo escrita, y prefiero no adivinar. Puede buscar en las preguntas frecuentes y las guías, o hacérsela a un abogado de Juris: él o ella sí puede responderle.', 'I do not have that question written down, and I would rather not guess. You can look in the FAQ and the guides, or ask the lawyer: they can answer you.', 'Diese Frage habe ich nicht schriftlich, und ich rate lieber nicht. Sie können in den häufigen Fragen und den Leitfäden suchen, oder einen Anwalt oder eine Anwältin von Juris fragen: Dort bekommen Sie eine Antwort.'),
        links: [{ u: '/preguntas', t: T('Preguntas frecuentes', 'Frequently asked questions', 'Häufige Fragen') }, { u: '/guias', t: T('Guías', 'Guides', 'Leitfäden') }, { u: '/empezar', t: T('Preguntarle al abogado', 'Ask the lawyer', 'Das Anwaltsteam fragen') }] }], 'confused');
    });
  };

  // Nothing in the message says what it is about: one short question instead of a guess
  var KIND_Q = T('¿Es de trabajo, familia, casa, dinero, migración u otra cosa? Dígamelo en una frase.', 'Is it about work, family, a home, money, immigration or something else? Tell me in one sentence.', 'Geht es um Arbeit, Familie, ein Haus, Geld, Aufenthalt oder etwas anderes? Sagen Sie es mir in einem Satz.');
  // The kind of matter: the one of the situation they tapped, else the one their words name
  var matter = function (all) {
    var u = Mind.understand(all, given);
    if (asked.tp === undefined || asked.tp === u.topic) return u;
    var k = asked.tp ? Mind.understandAs(all, asked.tp, given) : { known: [], missing: [] };
    u.topic = asked.tp || null; u.known = k.known; u.missing = k.missing; u.complete = k.known.length > 0 && !k.missing.length;
    return u;
  };
  var byIds = function (ids) {
    return index().then(function (items) { return ids.map(function (id) { return items.filter(function (x) { return x.u === '/servicios#' + id; })[0]; }).filter(Boolean).map(card); }).catch(function () { return []; });
  };
  var tapped = false;
  // Only the field was named ("trabajo", "de familia"): its situations are there to tap
  var FIELD = { trabajo: 'trabajo', work: 'trabajo', job: 'trabajo', familia: 'familia', family: 'familia', casa: 'casa', house: 'casa', home: 'casa', dinero: 'dinero', money: 'dinero', migracion: 'migracion', immigration: 'migracion', migration: 'migracion' };
  var areaIn = function (text) {
    var w = plain(text).split(/[^a-z]+/).filter(function (x) { return FIELD[x]; })[0], ar = w && Opt.AREAS.filter(function (a) { return a.id === FIELD[w]; })[0];
    return ar ? ar.in.map(function (s) { return { t: L3(s.t), a: 'sit', v: s.sv }; }).concat([TYPE, OTHER]) : undefined;
  };
  var tell = function (text) {
    // They typed something of another kind: what they tapped before no longer decides
    if (!tapped && !pending && asked.pick) { var nt = Mind.understand(text).topic; if (nt && nt !== asked.tp) { delete asked.pick; delete asked.tp; delete asked.svc; story = []; given = []; } }
    if (!tapped) asked.typed = 1;
    // What he asked last is what a short reply answers: "no", "8 años", "de palabra"
    if (pending) {
      // He reads the reply: a figure or a date was asked and none came, he asks once more with an example.
      var read = text.length < 90 && pending.topic ? Mind.readAnswer(pending.topic, pending.fact, text) : null;
      // Not the figure or the date he asked: another fact of the same matter ("no hay acta"), or how they feel. Noted, and his question stays.
      var hurry = /^(es |esto es |it'?s |this is )?(muy |very )?(urgente?|para hoy|asap)\W*$/.test(plain(text));
      if (hurry || (read && read.retry && !/^\d+$/.test(text.trim()))) {
        var also = Mind.understandAs(text, pending.topic, []).known.filter(function (k) { return k !== pending.fact; }), hurt = Mind.analyze(text).top;
        hurt = hurt && /^(grief|fear|shame|harm)$/.test(hurt) && !asked['f_' + hurt] && say(hurt) ? hurt : null;
        if (hurry || also.length || hurt || NO_MONEY.test(plain(text))) {
          given = given.concat(also.filter(function (k) { return given.indexOf(k) < 0; })); brief.push(heard || text); story.push(text); if (hurt) asked['f_' + hurt] = 1; keep();
          leoSays([{ text: (hurt ? say(hurt) + ' ' : T('Anotado. ', 'Noted. ', 'Notiert. ')) + pending.q }], hurt ? FACE[hurt] : 'focused');
          return;
        }
      }
      if (read && read.retry && !pending.retried && say('retry_' + read.retry)) {
        pending.retried = 1; story.push(text); keep();
        leoSays([{ text: say('retry_' + read.retry) }], 'focused');
        return;
      }
      if (text.length < 90) {
        if (given.indexOf(pending.fact) < 0) given.push(pending.fact);
        brief.push(pending.q + ' — ' + (heard || text));
        // the same reply can settle a later question too ("8 años, ganaba 30 mil")
        if (read) Object.keys(read.extra).forEach(function (k) { if (given.indexOf(k) < 0) given.push(k); });
      } else brief.push(heard || text);
      pending = null;
    } else brief.push(heard || text);
    story.push(text); keep();
    var all = story.join('. '), feel = Mind.analyze(text), u = matter(all), parts = [], pick = asked.pick, wasTap = tapped;
    if (window.Leo && window.Leo.hear) window.Leo.hear(text);
    // 1. the person first: what they feel, and safety
    if (asked.note) { parts.push({ text: asked.note }); delete asked.note; }
    if (u.topic === 'violencia' && !asked.safety) { asked.safety = 1; parts.push({ text: T('Si está en peligro ahora, llame al 911.', 'If you are in danger right now, call 911.', 'Wenn Sie jetzt in Gefahr sind, rufen Sie die 911 an.') }); }
    if (feel.top && !asked['f_' + feel.top] && say(feel.top)) { asked['f_' + feel.top] = 1; parts.push({ text: say(feel.top) }); }
    if (u.deadline && !asked.deadline) { asked.deadline = 1; parts.push({ text: say('deadline') }); }
    // 2. what fits, with its price a tap away
    var unclear = pick || (u.topic && story.length > 1) || REFINE.some(function (x) { return x[2] && x[0].test(plain(all)); }) ? '' : vague(all);
    // a short addition with no matter of its own ("ayer", "he is american") does not change the service he already found
    var stays = !pick && !wasTap && asked.lastSvc && story.length > 1 && text.length < 60 && !WANTS.test(plain(text)) && !Mind.understand(text).topic && !vague(story[0]) || !pick && !wasTap && !!asked.lastSvc && WHO_AM.test(plain(text).trim());
    (pick ? byIds([pick]) : stays ? byIds([asked.lastSvc]) : unclear ? Promise.resolve([]) : services(all, u.topic)).then(function (found) {
      // a tapped answer adds a fact; it does not change the service he already found
      if (found.length && !(wasTap && asked.lastSvc)) asked.lastSvc = found[0].u.split('/').pop();
      var sit = !pick && found.length && Opt.areaOf(found[0].u.split('/').pop());
      sit = sit && sit.in.filter(function (x) { return x.sv === found[0].u.split('/').pop(); })[0];
      // what a lawyer asks about that service, when it is not what the words suggest: nothing for one's own will, use and country for a trademark
      if (sit && asked.tp === undefined && /^(|pi)$/.test(sit.tp)) { asked.tp = sit.tp; u = matter(all); }
      if (found.length && !(stays && asked.svc) && asked.svc !== (pick || u.topic || found[0].u)) { asked.svc = pick || u.topic || found[0].u; parts.push({ text: pick ? T('Para eso tenemos este servicio:', 'We have this service for that:', 'Dafür haben wir diese Leistung:') : T('Por lo que me cuenta, esto es lo que más se parece:', 'From what you tell me, this is the closest:', 'Nach dem, was Sie erzählen, kommt dies am nächsten:'), links: found }); }
      // 3. the next thing a lawyer would ask, or the offer to pass it on
      var q = null; if (unclear) u.missing = [];
      var count = Object.keys(asked).filter(function (k) { return /^q_/.test(k); }).length;
      for (var j = 0; j < u.missing.length && count < 4; j++) { var id = 'q_' + u.topic + '_' + u.missing[j]; if (!asked[id] && say(id)) { asked[id] = 1; q = say(id); pending = { fact: u.missing[j], q: q, topic: u.topic }; break; } }
      // The firm's calculator can already give a figure once he has the salary, the time and the end date
      var calc = Mind.calculator(u);
      if (calc && !asked.calc) { asked.calc = 1; parts.push({ text: T('Con esos datos ya puedo enseñarle un estimado de sus prestaciones. Es un cálculo orientativo, no una promesa.', 'With those details I can already show you an estimate of your severance. It is a guide, not a promise.', 'Mit diesen Angaben kann ich Ihnen schon eine Schätzung Ihrer Abfindungsansprüche (prestaciones) zeigen. Es ist eine Orientierung, kein Versprechen.'), links: [{ u: calc, t: T('Ver mi estimado', 'See my estimate', 'Meine Schätzung ansehen'), s: T('Calculadora de prestaciones, con sus datos →', 'Severance calculator, with your details →', 'Abfindungsrechner, mit Ihren Angaben →') }] }); }
      if (q) parts.push({ text: q });
      else if (unclear === 'nothing' && !asked.kind) { asked.kind = 1; parts.push({ text: KIND_Q }); }
      else if (!unclear && (u.topic || pick || all.length > 60)) {
        // Say back what he understood, so the person can correct him before it reaches a lawyer
        var said = brief.map(function (b) { return b.split(' — ').pop(); });   // what they tapped, in their own words; else what he read in the story
        var sum = pick && said.join('').length < 220 ? said.join(' · ') : Mind.describe(u, LG);
        if (sum && asked.sum !== sum) { asked.sum = sum; parts.push({ text: T('Esto entendí: ', 'This is what I understood: ', 'Das habe ich verstanden: ') + sum + T('. Si algo no es así, corríjame.', '. If anything is off, correct me.', '. Wenn etwas nicht stimmt, korrigieren Sie mich.') }); }
        var done = u.complete && !asked.complete; if (done) asked.complete = 1;
        parts.push({ text: done ? say('complete') : u.complete ? T('Anotado. Cuando quiera, se lo paso al abogado.', 'Noted. Whenever you like, I will pass it to the lawyer.', 'Notiert. Wann immer Sie möchten, gebe ich es an das Juris-Anwaltsteam weiter.') : T('Con esto un abogado ya puede orientarle. ¿Se lo paso tal como lo escribió? Usted lo revisa antes de enviarlo.', 'With this a lawyer can already guide you. Shall I pass it on just as you wrote it? You review it before sending.', 'Damit kann ein Anwalt oder eine Anwältin von Juris Sie schon beraten. Soll ich es so weitergeben, wie Sie es geschrieben haben? Sie prüfen es vor dem Senden.'), send: true });
      }
      else if (!parts.length && asked.lastSvc && (story.length > 1 || !found.length)) parts.push({ text: T('Anotado. Puede seguir contándome, o empezamos con lo que ya escribió: usted lo revisa antes de enviarlo.', 'Noted. You can go on telling me, or we start with what you have written: you review it before sending.', 'Notiert. Sie können weitererzählen, oder wir fangen mit dem an, was Sie geschrieben haben: Sie prüfen es vor dem Senden.'), send: true });
      else if (!parts.length) parts.push({ opts: areaIn(text), text: T('Cuénteme un poco más: qué pasó, con quién y qué quiere lograr. No hacen falta palabras legales.', 'Tell me a little more: what happened, with whom, and what you want to achieve. No legal words needed.', 'Erzählen Sie mir etwas mehr: was passiert ist, mit wem und was Sie erreichen möchten. Juristische Begriffe sind nicht nötig.') });
      if (parts.length && !parts[parts.length - 1].send && story.join(' ').length > 40) parts[parts.length - 1].send = true;   // the way to a lawyer is always one tap away
      // His face: the feeling in what they wrote comes first; otherwise what he is doing for them
      var face = FACE[feel.top] || (u.topic === 'violencia' ? 'determined' : null)
        || (parts.some(function (x) { return x.send; }) && u.complete ? 'proud' : null)
        || (found.length && asked.svc ? 'bright' : null) || (q ? 'focused' : 'listening');
      keep(); leoSays(parts, face);
    });
  };

  // ---- A tap ----
  // Someone with cases asks about their own: read from the firm's server, shown here, never copied into the chat's record
  var CASE_Q = /\b(como (va|van|anda|esta|sigue)|estado|novedad\w*|avance\w*|en que (va|esta|quedo)|how is|how are|status|progress|any news|update)\b.*\b(mi|mis|my|del|the) (caso|casos|proceso|expediente|tramite|case|cases|file)\b|^(que me falta|que tengo que hacer ahora|what (am i missing|is missing|do i (need|have) to do( now| next)?))\b/;
  var myCases = function (intro) {
    if (!D.client) return leoSays([{ text: T('Eso está en su Oficina Digital: entre con su correo y ahí ve cada paso de su caso.', 'That is in your Digital Office: sign in with your email and you see every step of your case there.', 'Das steht in Ihrem Digitalen Büro: Melden Sie sich mit Ihrer E-Mail an, dort sehen Sie jeden Schritt Ihres Falls.'), links: [{ u: '/ingresar', t: T('Entrar a mi Oficina Digital', 'Sign in to my Digital Office', 'In mein Digitales Büro') }] }], 'determined');
    return getJSON('/portal/leo.json').then(function (j) {
      if (!j.cases.length) return leoSays([{ text: T('Todavía no tiene un caso abierto. ¿De qué se trata lo que necesita?', 'You do not have an open case yet. What do you need help with?', 'Sie haben noch keinen offenen Fall. Worum geht es?'), opts: areaOpts() }], 'listening');
      var parts = j.cases.map(function (c) { return { priv: 1, text: c.ref + ' · ' + c.service + '\n' + c.title + (c.text ? '. ' + c.text : ''), links: [{ u: c.href, t: c.cta }], opts: [] }; });
      parts[parts.length - 1].opts = clientOpts(j.cases[0]).slice(1);
      if (intro) parts.unshift(intro);
      leoSays(parts, j.cases.some(function (c) { return !c.wait; }) ? 'determined' : 'bright');
    }).catch(function () { leoSays([{ text: T('Ahora no pude abrir sus casos. Los ve en su Oficina Digital:', 'I could not open your cases just now. You can see them in your Digital Office:', 'Ich konnte Ihre Fälle gerade nicht öffnen. Sie sehen sie in Ihrem Digitalen Büro:'), links: [{ u: '/portal', t: T('Mi Oficina Digital', 'My Digital Office', 'Mein Digitales Büro') }] }], 'confused'); });
  };
  var clientOpts = function (c) {
    return [{ t: T('¿Cómo va mi caso?', 'How is my case going?', 'Wie steht mein Fall?'), a: 'mine' },
      { t: T('Escribir a mi abogado', 'Write to my lawyer', 'Dem Anwaltsteam schreiben'), u: c ? '/portal/casos/' + c.id + '#mensajes' : '/portal/mi-abogado' },
      { t: T('Mis pagos', 'My payments', 'Meine Zahlungen'), u: '/portal/pagos' },
      { t: T('Necesito otra cosa', 'I need something else', 'Ich brauche etwas anderes'), a: 'areas' }];
  };
  // A new matter: what was said about the one before does not follow, unless they wrote it themselves
  var fresh = function () {
    if (!asked.typed) brief = [];
    story = []; given = []; pending = null; resume = null;
    Object.keys(asked).forEach(function (k) { if (/^q_/.test(k) || /^(svc|sum|complete|calc|kind|want|pick|tp|lastSvc|lastAsks|two|next|note|danger)$/.test(k)) delete asked[k]; });
  };
  // "No es ese servicio": the closest others for what they told him, then the rest of that area
  var others = function () {
    var id = asked.lastSvc || pageSvc, all = asked.pick ? '' : story[0] || '',   // the first thing they said names the matter; the facts after it do not
      area = id && Opt.areaOf(id);
    asked.no = (asked.no || []).concat(id ? [id] : []); pending = null; delete asked.pick; delete asked.lastSvc; delete asked.svc; keep();
    return index().then(function (items) {
      var svc = items.filter(function (it) { return /^\/servicios#/.test(it.u); }), ids = [];
      if (all && window.LeoFind) {
        finder = finder || window.LeoFind.build(svc, svc.reduce(function (m, it) { m[it.u.replace('/servicios#', '')] = it.p || []; return m; }, {}));
        ids = finder.search(Mind.norm(all), 8).map(function (h) { return h.id; });
      }
      if (area) area.in.forEach(function (s) { ids.push(s.sv); });
      ids = ids.filter(function (x, i) { return asked.no.indexOf(x) < 0 && ids.indexOf(x) === i; }).slice(0, 5);
      var list = ids.map(function (x) { var it = svc.filter(function (y) { return y.u === '/servicios#' + x; })[0]; var s = Opt.sit(x); return it && { t: s ? L3(s.t) : it.show || it.t, a: 'svc', v: x }; }).filter(Boolean);
      leoSays([{ text: list.length ? T('Entendido, ese no es. ¿Es alguno de estos?', 'Understood, not that one. Is it one of these?', 'Verstanden, diese nicht. Ist es eine davon?') : T('Entendido. ¿De qué se trata?', 'Understood. What is it about?', 'Verstanden. Worum geht es?'), opts: list.length ? list.concat([OTHER, TYPE]) : areaOpts() }], 'focused');
    });
  };
  var tap = function (o) {
    if (o.a === 'type') { input.focus(); return; }
    box.classList.add('chat-started');
    // the tapped button goes away with its list: the keyboard's place stays in the conversation, not at the top of the page
    log.tabIndex = -1; log.focus({ preventScroll: true });
    if (o.a !== 'again') push({ who: 'me', text: o.t });
    heard = o.t; mood('thinking', 1200);
    if (o.a === 'areas') { pending = null; delete asked.want; keep(); return leoSays([{ text: T('¿De qué se trata?', 'What is it about?', 'Worum geht es?'), opts: areaOpts() }], 'listening'); }
    if (o.a === 'unsure') return leoSays([{ text: T('No hace falta explicarlo bien. ¿Se parece a algo de esto? Tóquelo. Si no, escríbame una frase, como se lo diría a un vecino: «me quieren sacar del apartamento». O hable con un abogado de Juris y él o ella lo ordena con usted.', 'You do not need to put it well. Is it like one of these? Tap it. If not, write me one sentence, as you would tell a neighbour: “they want me out of my apartment”. Or talk to a Juris lawyer, who will sort it out with you.', 'Sie müssen es nicht gut erklären. Ist es so etwas wie hier unten? Tippen Sie es an. Wenn nicht, schreiben Sie mir einen Satz, wie Sie es einem Nachbarn sagen würden: „Ich soll aus meiner Wohnung raus“. Oder sprechen Sie mit einem Anwalt oder einer Anwältin von Juris, das Weitere klären Sie dann gemeinsam.'), links: [{ u: D.consult, t: T('Agendar una consulta', 'Book a consultation', 'Beratung vereinbaren') }, { u: '/empezar', t: T('Contar mi caso por escrito', 'Tell my case in writing', 'Meinen Fall schriftlich schildern') }], opts: Opt.COMMON.map(Opt.sit).map(sitOpt).concat([TYPE, OTHER]) }], 'tender');
    if (o.a === 'area') {
      var ar = Opt.AREAS.filter(function (x) { return x.id === o.v; })[0]; pending = null;
      return leoSays([{ text: T('¿Qué le pasa? Toque lo que más se parece.', 'What is going on? Tap the closest one.', 'Was ist los? Tippen Sie auf das, was am ehesten passt.'), opts: (o.more ? ar.in.slice(Opt.FIRST) : ar.in.slice(0, Opt.FIRST)).map(sitOpt).concat(o.more ? [] : [{ t: T('Más situaciones', 'More situations', 'Weitere Fälle'), a: 'area', v: ar.id, more: 1 }], [TYPE, OTHER]) }], 'listening');
    }
    if (o.a === 'sit') {
      var s = Opt.sit(o.v); fresh();
      asked.pick = s.sv; asked.tp = s.tp; given = (s.knows || []).slice();
      if (asked.no) asked.no = asked.no.filter(function (x) { return x !== s.sv; });
      return told(o.said || T(s.t[0], s.t[1]));
    }
    if (o.a === 'svc') { asked.pick = o.v; 
      // the questions follow the service they moved to, not the one they left
      var to = Opt.sit(o.v);
      if (to) { if (asked.tp !== to.tp) given = []; asked.tp = to.tp; given = given.concat(to.knows || []); }
      return told(o.t);
    }
    if (o.a === 'fact') return told(o.v);
    if (o.a === 'aspect') { if (pending) { resume = pending; pending = null; } return svcAnswer(o.t, [o.v], 'last').then(function (ok) { if (!ok) tell(o.t); }); }
    if (o.a === 'not') return others();
    if (o.a === 'safe') return safe('');
    if (o.a === 'two') return pickTwo(o.v, o.t);
    if (o.a === 'next') { var nid = asked.next, was = asked.lastSvc; fresh(); asked.pick = nid; asked.next = was; var na = Opt.areaOf(nid), ns = na && na.in.filter(function (x) { return x.sv === nid; })[0]; asked.tp = ns ? ns.tp : ''; return told(o.t); }
    if (o.a === 'mine') return myCases();
    if (o.a === 'again') { heard = o.v; return answer(o.v); }
  };
  var told = function (text) { tapped = true; try { tell(text); } finally { tapped = false; } };

  // ---- Wiring ----
  // The first options: a client's own case, else the page's service, else the areas
  var helloOpts = function () { return D.client ? clientOpts() : pageSvc ? aspectOpts(pageSvc).concat([OTHER]) : areaOpts(); };
  if (!turns.length) turns.push({ who: 'leo', text: D.hello });
  if (turns.length === 1) turns[0].opts = helloOpts();
  turns.forEach(function (t) { draw(t, false); });
  requestAnimationFrame(toLast);   // once, after the page's own layout
  // perf: on the Spanish and English sites the German reader loads only when someone starts writing, so a
  // German message still gets the offer to switch (it is there long before the first message is sent)
  var deMeta = !DE && document.querySelector('meta[name="leo-de"]');
  if (deMeta) form.addEventListener('focusin', function () {
    if (DE || deMeta.loading) return; deMeta.loading = 1;
    var sc = document.createElement('script'); sc.src = deMeta.content; sc.onload = function () { DE = window.LeoDE; }; document.head.append(sc);
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = input.value.trim(); if (!v) return;
    input.value = ''; box.classList.add('chat-started');
    push({ who: 'me', text: v }); mood('thinking', 1600); heard = v; answer(v);
  });
  input.addEventListener('input', function () { if (input.value.trim() && moodNow !== 'listening' && Date.now() - moodAt > 2500) mood('listening', 4000); });
  box.addEventListener('click', function (e) {
    if (e.target.closest('[data-chat-send]')) {
      // Everything they told him goes to the intake form, where they review it and choose to send
      try { localStorage.setItem('ld-draft-intake', JSON.stringify({ v: brief.join('\n'), t: Date.now() })); } catch (err) { /* private mode */ }
      // the service he found goes along; the form lets the person change it
      location.href = '/empezar' + (asked.lastSvc ? '?servicio=' + encodeURIComponent(asked.lastSvc) : '') + '#description';
    }
    if (e.target.closest('[data-chat-clear]')) { turns = [{ who: 'leo', text: D.hello }]; story = []; asked = {}; turns[0].opts = helloOpts(); given = []; pending = null; brief = []; sync = { t: '', after: 0, act: 0 }; queue = []; clearTimeout(pollT); pollT = null; keep(); log.textContent = ''; draw(turns[0], false); box.classList.remove('chat-started'); input.focus(); }
  });
  if (turns.length > 1) box.classList.add('chat-started');
  if (sync.t) watch();

  // Any "talk to me" button, anywhere on the page, opens the conversation
  // On a phone the keyboard would cover what can be tapped, so there the box waits for a touch
  var fine = !window.matchMedia || window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var open = function () { if (panel) panel.open = true; setTimeout(function () { if (fine) input.focus(); toLast(); }, 60); mood(turns.length > 1 ? 'listening' : 'joy', 5000); };
  document.addEventListener('click', function (e) { if (e.target.closest('[data-leo-talk]')) { e.preventDefault(); setTimeout(open, 0); } });   // after the page's own outside-click handler
  if (panel) panel.addEventListener('toggle', function () { if (panel.open) { panel.classList.remove('lia-news'); setTimeout(function () { if (fine) input.focus({ preventScroll: true }); toLast(); }, 60); if (!moodNow) mood(turns.length > 1 ? 'listening' : 'joy', 5000); } });
  // The phone's keyboard covers the bottom of a fixed panel (iPhone, and Android since Chrome 108): while it is open and
  // the person writes, the chat takes exactly the part of the screen that is left (.lia-kb in style.css)
  var vv = window.visualViewport;
  if (vv && panel) {
    var fit = function () {
      var kb = panel.open && document.activeElement === input && vv.scale < 1.05 && document.documentElement.clientHeight - vv.height > 140;
      if (kb) { panel.style.setProperty('--kb-top', Math.round(vv.offsetTop) + 'px'); panel.style.setProperty('--kb-h', Math.round(vv.height) + 'px'); }
      if (kb !== panel.classList.contains('lia-kb')) { panel.classList.toggle('lia-kb', kb); setTimeout(toLast, 50); }
    };
    ['resize', 'scroll'].forEach(function (e) { vv.addEventListener(e, fit); });
    input.addEventListener('focus', fit); input.addEventListener('blur', function () { setTimeout(fit, 120); });
  }
  // Once the page is being read, his button folds to his face so it does not sit on the content
  if (panel) {
    var mini = function () { panel.classList.toggle('is-mini', window.scrollY > 260); };
    window.addEventListener('scroll', mini, { passive: true }); mini();
  }
  window.LeoTalk = { open: open };
})();
