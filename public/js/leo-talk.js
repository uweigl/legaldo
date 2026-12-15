/* Talking with Leo: a short conversation in the visitor's own words.
 *
 * Leo is not a lawyer and not a language model. He works from rules (leo-mind.js): he recognises the feeling
 * and the kind of matter, shows the service that fits with its published price, asks for the next fact a lawyer
 * would need, takes a short reply as the answer to what he just asked, says back what he understood, answers
 * general questions from the firm's own written answers (/leo.json, matched here in the browser), and offers
 * to pass everything on. Nothing written here leaves the browser until the person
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
  // given: facts answered in conversation; pending: the fact he asked for last; brief: what goes to the lawyer
  var given = (saved && saved.given) || [], pending = (saved && saved.pending) || null, brief = (saved && saved.brief) || [];
  var keep = function () { try { sessionStorage.setItem('ld-leo-chat', JSON.stringify({ turns: turns.slice(-30), story: story, asked: asked, given: given, pending: pending, brief: brief })); } catch (e) { /* private mode */ } };

  // The firm's written answers, fetched once and only when someone asks a question
  var docs = null;
  var library = function () { return docs || (docs = fetch('/leo.json', { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () { return []; })); };
  var QUESTION = /[?¿]|^(como|que|cual|cuales|cuanto|cuanta|cuantos|cuando|donde|quien|puedo|puede|pueden|es|son|hay|tienen|aceptan|atienden|trabajan|how|what|which|when|where|who|can|do|does|is|are|will)\b/;

  var draw = function (t, fresh) {
    var li = el('li', 'chat-' + t.who + (fresh ? ' chat-new' : ''));
    if (t.text) li.append(el('p', '', t.text));
    (t.links || []).forEach(function (l) { var a = el('a', 'chat-link'); a.href = l.u; a.append(el('strong', '', l.t)); if (l.s) a.append(el('small', '', l.s)); li.append(a); });
    if (t.send) { var b = el('button', 'btn btn-small chat-send', D.send); b.type = 'button'; b.dataset.chatSend = '1'; li.append(b); }
    log.append(li); log.scrollTop = log.scrollHeight;
  };
  var push = function (t) { turns.push(t); keep(); draw(t, true); };
  // ---- His face in the chat: what he feels, shown and named, so it can be seen at a glance ----
  var moodEl = box.querySelector('[data-chat-mood]'), moodAt = 0, moodNow = '', moodOff = null;
  var MOODS = {
    listening: ['le escucha', 'is listening'], thinking: ['está pensando…', 'is thinking…'], joy: ['se alegra de verle', 'is happy to see you'],
    sorry: ['lo siente mucho', 'is so sorry'], tender: ['está con usted', 'is with you'], steady: ['le entiende y sigue sereno', 'understands, and stays calm'],
    cheer: ['¡se alegra con usted!', 'is glad with you!'], excited: ['¡se entusiasma con usted!', 'is excited with you!'], love: ['piensa en su familia', 'is thinking of your family'],
    grateful: ['se lo agradece', 'is grateful'], bright: ['tiene una idea', 'has an idea'], focused: ['atiende cada detalle', 'is paying close attention'],
    proud: ['¡lo tiene listo!', 'has it ready!'], confused: ['no está seguro', 'is not sure'], determined: ['quiere ayudarle', 'wants to help'], shy: ['se sonroja', 'is blushing']
  };
  // The feelings he recognises in what people write, and the face that answers each one
  var FACE = { grief: 'sorry', harm: 'tender', fear: 'tender', shame: 'tender', anger: 'steady', confusion: 'focused', joy: 'cheer', dream: 'excited', family: 'love', gratitude: 'grateful', hope: 'bright' };
  var mood = function (expr, ms) {
    if (!expr || !MOODS[expr]) return;
    moodNow = expr; moodAt = Date.now();
    if (moodEl) { moodEl.textContent = T(MOODS[expr][0], MOODS[expr][1]); box.dataset.mood = expr; }
    if (window.Leo && window.Leo.feel) window.Leo.feel(expr, null, ms || 9000);
    // when the feeling has passed he goes back to listening, and the words say so too
    clearTimeout(moodOff); moodOff = setTimeout(function () { if (moodNow !== expr) return; moodNow = ''; if (moodEl) { moodEl.textContent = T(MOODS.listening[0], MOODS.listening[1]); box.dataset.mood = 'listening'; } }, (ms || 9000) + 100);
  };
  var typing = null;
  var dots = function (on) {
    if (on && !typing) { typing = el('li', 'chat-leo chat-typing'); typing.append(el('span'), el('span'), el('span')); typing.setAttribute('aria-hidden', 'true'); log.append(typing); log.scrollTop = log.scrollHeight; }
    if (!on && typing) { typing.remove(); typing = null; }
  };
  var leoSays = function (parts, expr) {
    // He answers in short messages, one after another, as a person would; his face changes as the first one arrives
    dots(true);
    parts.forEach(function (t, i) { setTimeout(function () { dots(false); t.who = 'leo'; push(t); if (i === 0) { snd('pop'); mood(expr || 'listening'); } if (i < parts.length - 1) dots(true); }, 450 + i * 900); });
  };

  // ---- What he can answer without knowing the case ----
  var INTENTS = [
    [/^(hola|buenas|buenos dias|buenas tardes|buenas noches|saludos|hello|hi|hey|good (morning|afternoon|evening))\b/, function () { return [{ text: T('¡Hola! Cuénteme con sus palabras qué le pasa y le digo por dónde empezar.', 'Hello! Tell me in your own words what is going on and I will tell you where to start.') }]; }],
    [/\b(quien eres|que eres|eres (un )?(robot|abogado|persona|humano|ia)|who are you|are you (a )?(robot|lawyer|human|person|ai))\b/, function () { return [{ text: T('Soy Leo, el búho de LeoDO. No soy abogado ni una persona: le ayudo a encontrar el servicio que necesita y a contarle su caso al abogado, que es quien le responde.', 'I am Leo, the LeoDO owl. I am not a lawyer or a person: I help you find the service you need and tell your case to the lawyer, who is the one who answers you.') }]; }],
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
    var QUICK_FACE = ['joy', 'shy', 'bright', 'determined', 'joy', 'grateful'];
    var quick = function () { for (var i = 0; i < INTENTS.length; i++) if (INTENTS[i][0].test(p) && p.length < 60) { leoSays(INTENTS[i][1](), QUICK_FACE[i]); return true; } return false; };
    var define = /\b(que (es|son|significa)|what (is|are|does))\b/.test(p);
    // A general question ("¿cómo pago?", "¿qué es un pagaré?") gets the firm's own written answer, unless it is
    // the reply to something he just asked or it tells the story of a case.
    if (!pending && p.length < 110 && QUESTION.test(p) && (define || !Mind.understand(text).topic)) {
      return library().then(function (list) {
        var hit = Mind.rank(text, list);
        if (!hit || !hit.sure) {
          // Asked what a word means and he has nothing written: say so, and do not take it for their story
          if (define && !quick()) leoSays([{ text: T('Esa no la tengo escrita. Puede buscarla en el glosario, o preguntársela al abogado en una consulta.', 'I do not have that one written down. You can look it up in the glossary, or ask the lawyer in a consultation.'), links: [{ u: '/glosario', t: T('Abrir el glosario', 'Open the glossary') }] }], 'confused');
          else if (!define) quick() || tell(text);
          return;
        }
        var d = hit.doc, links = (d.l || []).slice(0, 2);
        links.push({ u: d.u, t: d.g ? T('Ver en el glosario', 'See it in the glossary') : T('Ver más preguntas', 'See more questions') });
        leoSays([{ text: (d.g ? d.t + ': ' : '') + d.a, links: links }], 'bright');
      });
    }
    if (!quick()) tell(text);
  };

  var tell = function (text) {
    // What he asked last is what a short reply answers: "no", "8 años", "de palabra"
    if (pending) {
      // He reads the reply: a figure or a date was asked and none came, he asks once more with an example.
      var read = text.length < 90 && pending.topic ? Mind.readAnswer(pending.topic, pending.fact, text) : null;
      if (read && read.retry && !pending.retried && say('retry_' + read.retry)) {
        pending.retried = 1; story.push(text); keep();
        leoSays([{ text: say('retry_' + read.retry) }], 'focused');
        return;
      }
      if (text.length < 90) {
        if (given.indexOf(pending.fact) < 0) given.push(pending.fact);
        brief.push(pending.q + ' — ' + text);
        // the same reply can settle a later question too ("8 años, ganaba 30 mil")
        if (read) Object.keys(read.extra).forEach(function (k) { if (given.indexOf(k) < 0) given.push(k); });
      } else brief.push(text);
      pending = null;
    } else brief.push(text);
    story.push(text); keep();
    var all = story.join('. '), feel = Mind.analyze(text), u = Mind.understand(all, given), parts = [];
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
      var count = Object.keys(asked).filter(function (k) { return /^q_/.test(k); }).length;
      for (var j = 0; j < u.missing.length && count < 4; j++) { var id = 'q_' + u.topic + '_' + u.missing[j]; if (!asked[id] && say(id)) { asked[id] = 1; q = say(id); pending = { fact: u.missing[j], q: q, topic: u.topic }; break; } }
      // The firm's calculator can already give a figure once he has the salary, the time and the end date
      var calc = Mind.calculator(u);
      if (calc && !asked.calc) { asked.calc = 1; parts.push({ text: T('Con esos datos ya puedo enseñarle un estimado de sus prestaciones. Es un cálculo orientativo, no una promesa.', 'With those details I can already show you an estimate of your severance. It is a guide, not a promise.'), links: [{ u: calc, t: T('Ver mi estimado', 'See my estimate'), s: T('Calculadora de prestaciones, con sus datos →', 'Severance calculator, with your details →') }] }); }
      if (q) parts.push({ text: q });
      else if (u.topic || all.length > 60) {
        // Say back what he understood, so the person can correct him before it reaches a lawyer
        var sum = Mind.describe(u, en);
        if (sum && asked.sum !== sum) { asked.sum = sum; parts.push({ text: T('Esto entendí: ', 'This is what I understood: ') + sum + T('. Si algo no es así, corríjame.', '. If anything is off, correct me.') }); }
        var done = u.complete && !asked.complete; if (done) asked.complete = 1;
        parts.push({ text: done ? say('complete') : u.complete ? T('Anotado. Cuando quiera, se lo paso al abogado.', 'Noted. Whenever you like, I will pass it to the lawyer.') : T('Con esto un abogado ya puede orientarle. ¿Se lo paso tal como lo escribió? Usted lo revisa antes de enviarlo.', 'With this a lawyer can already guide you. Shall I pass it on just as you wrote it? You review it before sending.'), send: true });
      }
      else if (!parts.length) parts.push({ text: T('Cuénteme un poco más: qué pasó, con quién y qué quiere lograr. No hacen falta palabras legales.', 'Tell me a little more: what happened, with whom, and what you want to achieve. No legal words needed.') });
      if (parts.length && !parts[parts.length - 1].send && story.join(' ').length > 40) parts[parts.length - 1].send = true;   // the way to a lawyer is always one tap away
      // His face: the feeling in what they wrote comes first; otherwise what he is doing for them
      var face = FACE[feel.top] || (u.topic === 'violencia' ? 'determined' : null)
        || (parts.some(function (x) { return x.send; }) && u.complete ? 'proud' : null)
        || (found.length && asked.svc ? 'bright' : null) || (q ? 'focused' : 'listening');
      keep(); leoSays(parts, face);
    });
  };

  // ---- Wiring ----
  if (!turns.length) turns.push({ who: 'leo', text: D.hello });
  turns.forEach(function (t) { draw(t, false); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = input.value.trim(); if (!v) return;
    input.value = ''; box.classList.add('chat-started');
    push({ who: 'me', text: v }); mood('thinking', 1600); answer(v);
  });
  input.addEventListener('input', function () { if (input.value.trim() && moodNow !== 'listening' && Date.now() - moodAt > 2500) mood('listening', 4000); });
  box.addEventListener('click', function (e) {
    var chip = e.target.closest('[data-chat-chip]');
    if (chip) { input.value = chip.textContent; form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true })); return; }
    if (e.target.closest('[data-chat-send]')) {
      // Everything they told him goes to the intake form, where they review it and choose to send
      try { localStorage.setItem('ld-draft-intake', JSON.stringify({ v: brief.join('\n'), t: Date.now() })); } catch (err) { /* private mode */ }
      location.href = '/empezar#description';
    }
    if (e.target.closest('[data-chat-clear]')) { turns = [{ who: 'leo', text: D.hello }]; story = []; asked = {}; given = []; pending = null; brief = []; keep(); log.textContent = ''; draw(turns[0], false); box.classList.remove('chat-started'); input.focus(); }
  });
  if (turns.length > 1) box.classList.add('chat-started');

  // Any "talk to me" button, anywhere on the page, opens the conversation
  var open = function () { if (panel) panel.open = true; setTimeout(function () { input.focus(); log.scrollTop = log.scrollHeight; }, 60); mood(turns.length > 1 ? 'listening' : 'joy', 5000); };
  document.addEventListener('click', function (e) { if (e.target.closest('[data-leo-talk]')) { e.preventDefault(); setTimeout(open, 0); } });   // after the page's own outside-click handler
  if (panel) panel.addEventListener('toggle', function () { if (panel.open) { setTimeout(function () { input.focus({ preventScroll: true }); }, 60); if (!moodNow) mood(turns.length > 1 ? 'listening' : 'joy', 5000); } });
  // Once the page is being read, his button folds to his face so it does not sit on the content
  if (panel) {
    var mini = function () { panel.classList.toggle('is-mini', window.scrollY > 260); };
    window.addEventListener('scroll', mini, { passive: true }); mini();
  }
  window.LeoTalk = { open: open };
})();
