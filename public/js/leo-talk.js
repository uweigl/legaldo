/* Talking with Leo: a short conversation in the visitor's own words.
 *
 * Leo is not a lawyer and not a language model. He works from rules (leo-mind.js): he recognises the feeling
 * and the kind of matter, shows the service that fits with its published price, asks for the next fact a lawyer
 * would need, and offers to pass everything on. Nothing written here leaves the browser until the person
 * chooses to send it; the conversation is kept only for this visit (sessionStorage).
 */
(function () {
  'use strict';
  var box = document.querySelector('[data-leo-chat]'), Mind = window.LeoMind;
  if (!box || !Mind) return;
  var panel = box.closest('details'), log = box.querySelector('[data-chat-log]'), form = box.querySelector('form'), input = form.querySelector('input');
  var D = box.dataset, en = document.documentElement.lang === 'en';
  var T = function (es, eng) { return en ? eng : es; };
  var plain = Mind.plain;
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  var say = function (key) { return window.LeoSay ? window.LeoSay(key, false, D.name || '') : null; };
  var snd = function (n) { if (window.LegalSound) window.LegalSound.play(n); };

  var saved = null; try { saved = JSON.parse(sessionStorage.getItem('ld-leo-chat') || 'null'); } catch (e) { /* ignore */ }
  var turns = (saved && saved.turns) || [], story = (saved && saved.story) || [], asked = (saved && saved.asked) || {};
  var keep = function () { try { sessionStorage.setItem('ld-leo-chat', JSON.stringify({ turns: turns.slice(-30), story: story, asked: asked })); } catch (e) { /* private mode */ } };

  var draw = function (t, fresh) {
    var li = el('li', 'chat-' + t.who + (fresh ? ' chat-new' : ''));
    if (t.text) li.append(el('p', '', t.text));
    (t.links || []).forEach(function (l) { var a = el('a', 'chat-link'); a.href = l.u; a.append(el('strong', '', l.t)); if (l.s) a.append(el('small', '', l.s)); li.append(a); });
    if (t.send) { var b = el('button', 'btn btn-small chat-send', D.send); b.type = 'button'; b.dataset.chatSend = '1'; li.append(b); }
    log.append(li); log.scrollTop = log.scrollHeight;
  };
  var push = function (t) { turns.push(t); keep(); draw(t, true); };
  var leoSays = function (parts) {
    // He answers in short messages, one after another, as a person would
    parts.forEach(function (t, i) { setTimeout(function () { t.who = 'leo'; push(t); if (i === 0) snd('pop'); }, 450 + i * 900); });
  };

  // ---- What he can answer without knowing the case ----
  var INTENTS = [
    [/^(hola|buenas|buenos dias|buenas tardes|buenas noches|saludos|hello|hi|hey|good (morning|afternoon|evening))\b/, function () { return [{ text: T('¡Hola! Cuénteme con sus palabras qué le pasa y le digo por dónde empezar.', 'Hello! Tell me in your own words what is going on and I will tell you where to start.') }]; }],
    [/\b(quien eres|que eres|eres (un )?(robot|abogado|persona|humano|ia)|who are you|are you (a )?(robot|lawyer|human|person|ai))\b/, function () { return [{ text: T('Soy Leo, el búho de LegalDO. No soy abogado ni una persona: le ayudo a encontrar el servicio que necesita y a contarle su caso al abogado, que es quien le responde.', 'I am Leo, the LegalDO owl. I am not a lawyer or a person: I help you find the service you need and tell your case to the lawyer, who is the one who answers you.') }]; }],
    [/\b(cuanto cuesta|cuanto cobran|precio|precios|tarifa|honorarios|how much|price|prices|cost|fees?)\b/, function () { return [{ text: T('Cada servicio tiene su precio publicado, fijo o en porcentaje. Dígame qué necesita y le enseño el suyo.', 'Every service has its price published, fixed or as a percentage. Tell me what you need and I will show you yours.'), links: [{ u: '/servicios', t: T('Ver todos los servicios y precios', 'See all services and prices') }] }]; }],
    [/\b(hablar con (un |una )?(abogad[oa]|persona|humano|alguien)|llamar|telefono|whatsapp|cita|consulta|talk to (a )?(lawyer|person|human|someone)|call|appointment|consultation)\b/, function () { return [{ text: T('Claro. Puede agendar una consulta con el abogado, o enviarle su caso por escrito ahora mismo.', 'Of course. You can book a consultation with the lawyer, or send your case in writing right now.'), links: [{ u: D.consult, t: T('Agendar una consulta', 'Book a consultation') }, { u: '/empezar', t: T('Enviar mi caso por escrito', 'Send my case in writing') }] }]; }],
    [/\b(horario|abierto|abren|a que hora|hours|open)\b/, function () { return [{ text: D.office }]; }],
    [/^(gracias|muchas gracias|mil gracias|thanks|thank you)\b/, function () { return [{ text: say('gratitude') || T('Con mucho gusto.', 'My pleasure.') }]; }]
  ];
  var STOP = /^(para|pero|como|cuando|donde|porque|quiero|necesito|tengo|esta|este|esto|esos|esas|unos|unas|desde|hasta|sobre|entre|tambien|muy|mas|que|los|las|del|con|por|una|uno|mis|sus|the|and|for|with|that|this|have|need|want|from|about|what|when|where|they|them|been|were|would|could|should)$/;

  // The service a lawyer would think of first for each kind of matter; words in the text can refine it.
  var MAIN = { trabajo: ['prestaciones-reclamo'], alquiler: ['alquiler', 'desalojo'], familia: ['divorcio'], herencia: ['sucesion'], deuda: ['cobro'], accidente: ['accidente-transito'], inmueble: ['compraventa'], empresa: ['srl', 'marca'], migracion: ['residencia-temporal'], violencia: ['violencia'] };
  var REFINE = [[/desaloj|evict/, 'desalojo'], [/marca|trademark/, 'marca'], [/no (quiere|acepta)|se niega|contested/, 'divorcio-contencioso'], [/accidente (de|en el) trabajo|work accident/, 'accidente-trabajo']];
  var services = function (text, topic) {
    if (!window.ldIndex) return Promise.resolve([]);
    return window.ldIndex().then(function (items) {
      var svc = items.filter(function (it) { return /^\/servicios#/.test(it.u); }), t = plain(text), out = [];
      var add = function (id) { var it = svc.filter(function (x) { return x.u === '/servicios#' + id; })[0]; if (it && out.indexOf(it) < 0) out.push(it); };
      REFINE.forEach(function (r) { if (r[0].test(t)) add(r[1]); });
      (MAIN[topic] || []).forEach(add);
      if (!out.length) {
        // No known kind of matter: fall back to the words themselves, title matches first
        var words = t.split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 5 && !STOP.test(w); });
        svc.map(function (it) {
          var title = plain(it.t), all = title + ' ' + plain(it.w), sc = 0;
          words.forEach(function (w) { var stem = w.slice(0, Math.max(5, w.length - 2)); if (title.indexOf(stem) >= 0) sc += 3; else if (all.indexOf(stem) >= 0) sc += 1; });
          return { it: it, sc: sc };
        }).filter(function (x) { return x.sc >= 3; }).sort(function (a, b) { return b.sc - a.sc; }).slice(0, 2).forEach(function (x) { out.push(x.it); });
      }
      return out.slice(0, 2).map(function (it) { return { u: it.u.replace('/servicios#', '/servicios/'), t: it.t, s: T('Ver precio y qué incluye →', 'See the price and what is included →') }; });
    }).catch(function () { return []; });
  };

  var answer = function (text) {
    var p = plain(text).trim();
    for (var i = 0; i < INTENTS.length; i++) if (INTENTS[i][0].test(p) && p.length < 60) return leoSays(INTENTS[i][1]());
    story.push(text); keep();
    var all = story.join('. '), feel = Mind.analyze(text), u = Mind.understand(all), parts = [];
    if (window.Leo && window.Leo.hear) window.Leo.hear(text);
    // 1. the person first: what they feel, and safety
    if (u.topic === 'violencia' && !asked.safety) { asked.safety = 1; parts.push({ text: T('Si está en peligro ahora, llame al 911.', 'If you are in danger right now, call 911.') }); }
    if (feel.top && !asked['f_' + feel.top] && say(feel.top)) { asked['f_' + feel.top] = 1; parts.push({ text: say(feel.top) }); }
    if (u.deadline && !asked.deadline) { asked.deadline = 1; parts.push({ text: say('deadline') }); }
    // 2. what fits, with its price a tap away
    services(all, u.topic).then(function (found) {
      if (found.length && asked.svc !== (u.topic || found[0].u)) { asked.svc = u.topic || found[0].u; parts.push({ text: T('Por lo que me cuenta, esto es lo que más se parece:', 'From what you tell me, this is the closest:'), links: found }); }
      // 3. the next thing a lawyer would ask, or the offer to pass it on
      var q = null;
      for (var j = 0; j < u.missing.length; j++) { var id = 'q_' + u.topic + '_' + u.missing[j]; if (!asked[id] && say(id)) { asked[id] = 1; q = say(id); break; } }
      if (q && Object.keys(asked).filter(function (k) { return /^q_/.test(k); }).length <= 3) parts.push({ text: q });
      else if (u.topic || all.length > 60) parts.push({ text: u.complete ? say('complete') : T('Con esto un abogado ya puede orientarle. ¿Se lo paso tal como lo escribió? Usted lo revisa antes de enviarlo.', 'With this a lawyer can already guide you. Shall I pass it on just as you wrote it? You review it before sending.'), send: true });
      else if (!parts.length) parts.push({ text: T('Cuénteme un poco más: qué pasó, con quién y qué quiere lograr. No hacen falta palabras legales.', 'Tell me a little more: what happened, with whom, and what you want to achieve. No legal words needed.') });
      if (parts.length && !parts[parts.length - 1].send && story.join(' ').length > 40) parts[parts.length - 1].send = true;   // the way to a lawyer is always one tap away
      keep(); leoSays(parts);
    });
  };

  // ---- Wiring ----
  if (!turns.length) turns.push({ who: 'leo', text: D.hello });
  turns.forEach(function (t) { draw(t, false); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = input.value.trim(); if (!v) return;
    input.value = ''; box.classList.add('chat-started');
    push({ who: 'me', text: v }); answer(v);
  });
  box.addEventListener('click', function (e) {
    var chip = e.target.closest('[data-chat-chip]');
    if (chip) { input.value = chip.textContent; form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true })); return; }
    if (e.target.closest('[data-chat-send]')) {
      // Everything they told him goes to the intake form, where they review it and choose to send
      try { localStorage.setItem('ld-draft-intake', JSON.stringify({ v: story.join('\n'), t: Date.now() })); } catch (err) { /* private mode */ }
      location.href = '/empezar#description';
    }
    if (e.target.closest('[data-chat-clear]')) { turns = [{ who: 'leo', text: D.hello }]; story = []; asked = {}; keep(); log.textContent = ''; draw(turns[0], false); box.classList.remove('chat-started'); input.focus(); }
  });
  if (turns.length > 1) box.classList.add('chat-started');

  // Any "talk to me" button, anywhere on the page, opens the conversation
  var open = function () { if (panel) panel.open = true; setTimeout(function () { input.focus(); log.scrollTop = log.scrollHeight; }, 60); };
  document.addEventListener('click', function (e) { if (e.target.closest('[data-leo-talk]')) { e.preventDefault(); setTimeout(open, 0); } });   // after the page's own outside-click handler
  if (panel) panel.addEventListener('toggle', function () { if (panel.open) { setTimeout(function () { input.focus({ preventScroll: true }); }, 60); } });
  window.LeoTalk = { open: open };
})();
