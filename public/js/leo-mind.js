/* Leo's mind: the part of the owl that feels. No page access here, so it can be tested on its own.
 *
 * Three ideas:
 *  1. Reading. analyze(text) estimates what the person may be feeling from what they write
 *     (Spanish and English, accents ignored, negation and emphasis taken into account).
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

  // ---- 1. Reading -------------------------------------------------------------------------------
  // feeling, weight, pattern (stems, no accents). A feeling is about the writer, not about Leo.
  var LEXICON = [
    ['grief', 1.0, /\b(fallec\w*|murio|murieron|muerte|difunt\w*|enterr\w*|funeral|velorio|luto|perdi a mi|passed away|died|death of|lost my (mother|father|husband|wife|son|daughter|brother|sister|mom|dad)|bereave\w*)/g],
    ['harm', 1.0, /\b(violenc\w*|golpe\w*|golpea\w*|maltrat\w*|abus\w*|acos\w*|amenaz\w*|agred\w*|agresion|violacion|violad[ao]|me pega\w*|me pego|me empuj\w*|assault\w*|abuse\w*|harass\w*|threat\w*|beat me|hit me|hurt me)/g],
    ['fear', 0.9, /\b(arrest\w*|pres[oa]|deten\w*|carcel|desaloj\w*|embarg\w*|me demand\w*|demandaron|deport\w*|despidi\w*|me botaron|me cancelaron|estaf\w*|me robaron|deudas?|no puedo pagar|me van a quitar|perder (mi|la) casa|miedo|asustad\w*|desesper\w*|angusti\w*|nervios\w*|evict\w*|sued|fired|laid off|scam\w*|debt|afraid|scared|terrified|desperate|anxious)/g],
    ['anger', 0.8, /\b(injust\w*|indign\w*|harto|harta|abusaron|me engan\w*|mentir\w*|mintieron|no me pagan?|no me quieren pagar|se niegan?|se burl\w*|rabia|molest[oa]|furios\w*|unfair|outrag\w*|cheated|lied to me|refus\w* to pay|fed up|furious|angry)/g],
    ['confusion', 0.7, /\b(no se que|no se como|no se si|no entiendo|no tengo idea|confundid\w*|perdid[oa] con|que debo hacer|que hago|por donde empez\w*|i do not know|i don't know|not sure (what|how|if)|confused|no idea|what should i do|where do i start)/g],
    ['shame', 0.8, /\b(verguenza|me da pena|apenad\w*|culpa mia|fue mi culpa|error mio|me equivoque|que tonto|que tonta|ashamed|embarrass\w*|my fault|i messed up|stupid of me)/g],
    ['joy', 1.0, /\b(casar\w*|boda|me caso|nos casamos|matrimonio|bebe|nacio|embaraz\w*|adopt\w*|adopcion|primera casa|comprar (mi|una|nuestra) casa|me gradu\w*|felic\w*|content[oa]|emocionad\w*|wedding|getting married|engaged|baby|newborn|adopt\w*|first home|graduat\w*|thrilled|excited)/g],
    ['dream', 0.9, /\b(mi (propia )?empresa|mi (propio )?negocio|emprend\w*|abrir (un|una|mi)|mi marca|mi proyecto|startup|invertir|my (own )?business|my company|my brand|start(ing)? a (business|company)|my project)/g],
    ['family', 0.5, /\b(mi hij[oa]|mis hij[oa]s|mi mama|mi papa|mi madre|mi padre|mi abuel[oa]|mi espos[oa]|mi herman[oa]|my (son|daughter|kids|children|mother|father|mom|dad|husband|wife|grandmother|grandfather))/g],
    ['gratitude', 0.6, /\b(gracias|agradec\w*|muy amable|que bueno que|thank you|thanks|grateful|appreciate)/g],
    ['hope', 0.5, /\b(ojala|espero que|esperamos|confio|tengo fe|sueno con|hopefully|i hope|we hope|looking forward)/g]
  ];
  // How strongly each feeling pulls the writer's mood: [warmth, energy]
  var TONE = { grief: [-0.9, 0.3], harm: [-0.9, 0.6], fear: [-0.7, 0.8], anger: [-0.6, 0.9], confusion: [-0.3, 0.5], shame: [-0.5, 0.4], joy: [0.9, 0.8], dream: [0.7, 0.7], family: [0.1, 0.4], gratitude: [0.6, 0.4], hope: [0.4, 0.5] };
  var NEGATION = /\b(no|nunca|nadie|ningun\w*|ni|sin|tampoco|jamas|not|never|no one|nobody|without|didn't|did not|hasn't|has not|isn't|is not|wasn't|was not)\b/;
  var EMPHASIS = /\b(muy|demasiado|mucho|muchisimo|tan|urgente|urge|ya no aguanto|very|so much|really|extremely|urgent)\b/g;
  // "no se que hacer" and "no me pagan" contain a no that belongs to the phrase; these feelings ignore negation.
  var NEGATION_FREE = { confusion: true, anger: true, fear: false };

  function analyze(text) {
    var raw = String(text || ''), t = plain(raw), feelings = {}, total = 0;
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
      look: look, event: event, read: read,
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

  return { analyze: analyze, createMind: createMind, REACTIONS: REACTIONS, plain: plain };
});
