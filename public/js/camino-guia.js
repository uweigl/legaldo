// The museum's audio guide on the 3D walk (/leyes/historia/camino): one voice, on entering a room and before each piece,
// with its words written below as they are spoken (also with the sound off); the guided tours that walk by themselves; and
// the visitor's passport, kept on this device only. camino.js loads it with the first room and calls step() with every
// picture. The texts are config/law-walk-guide.js, the recordings public/audio/camino (scripts/camino/voz.py).
(function () {
  'use strict';
  window.CaminoGuia = function (o) {
    const { root, box, ids, hall, api } = o, $ = (s, el) => (el || box).querySelector(s), $$ = (s, el) => Array.from((el || box).querySelectorAll(s));
    const V = JSON.parse(root.dataset.voice), cap = $('[data-cm-cap]'), stamp = $('[data-cm-stamp]'), bufs = new Map(), told = new Set(); let turns = 0, cur = null, still = 0, owed = '', top = 0, tour = null, timer = 0, led = false;
    const on = () => Boolean(window.LegalSound && window.LegalSound.on() && api.ctx()), key = (era, n) => (era === hall ? 'hall' : ids[era] + '-' + n);

    // ---------- the voice ----------
    const fetched = (k) => { if (!bufs.has(k)) { const p = fetch(V[k].src).then((q) => { if (!q.ok) throw new Error(k); return q.arrayBuffer(); }).then((b) => api.ctx().decodeAudioData(b)); bufs.set(k, p); p.catch(() => bufs.delete(k)); if (bufs.size > 8) bufs.delete(bufs.keys().next().value); } return bufs.get(k); };
    const hush = (c, sec) => { if (!c || !c.node) return; const t = api.ctx().currentTime; c.gain.gain.setTargetAtTime(0, t, sec / 3); try { c.node.stop(t + sec); } catch { /* already over */ } c.node = null; };
    function voice(c) {   // from where the words are, so that switching the sound on in the middle joins in
      if (!c || c.node || !on() || !V[c.k].src) { if (c) c.wait = 0; return; } c.wait = 3;
      fetched(c.k).then((b) => { if (cur !== c || c.node || !on()) return; const x = api.ctx(), n = x.createBufferSource(), g = x.createGain(); n.buffer = b; n.connect(g); g.connect(x.destination); n.start(0, Math.min(c.t, b.duration - 0.05)); c.node = n; c.gain = g; c.from = x.currentTime - c.t; c.wait = 0; }).catch(() => { c.wait = 0; });
    }
    function tell(k, n) { stop(); if (!V[k]) return; cur = { k, n, id: ++turns, t: 0, line: -1, wait: 0, node: null }; told.add(k); box.classList.add('is-telling'); marks(); voice(cur); }
    function stop() { if (!cur) return; hush(cur, 0.35); cur = null; box.classList.remove('is-telling'); cap.textContent = ''; top = 0; marks(); }
    const marks = () => $$('[data-cm-hear]').forEach((b) => { const m = Boolean(cur && b.dataset.cmHear === cur.k); b.classList.toggle('is-on', m); b.setAttribute('aria-pressed', String(m)); });
    const advance = (c, dt) => { const x = c.node && api.ctx(); if (c.node && x.state === 'running') c.t = x.currentTime - c.from; else if (c.wait > 0) c.wait -= dt; else { if (c.node && x.state !== 'running') hush(c, 0.01); c.t += dt; } };
    function words(c) { const v = V[c.k]; let i = v.at.length - 1; while (i > 0 && c.t < v.at[i] - 0.12) i--; if (i !== c.line) { c.line = i; cap.textContent = v.text[i]; const r = cap.getBoundingClientRect(); top = r.height ? r.top : 0; } }

    // ---------- the passport: which pieces one has stood before ----------
    let pass = {}; try { pass = JSON.parse(localStorage.getItem('juris-museo')) || {}; } catch { /* a private window keeps nothing */ }
    const had = (id) => (Array.isArray(pass[id]) ? pass[id].filter((n) => n > 0 && n < 6) : []), full = (id) => had(id).length === 5;
    function book() {
      let all = 0, rooms = 0; ids.forEach((id, i) => { if (i === hall) return; const n = had(id).length; all += n; rooms += n === 5; const b = $('[data-cm-to="' + i + '"]'); b.classList.toggle('is-done', n === 5); $$('i', b).forEach((q, k) => q.classList.toggle('is-seen', had(id).includes(k + 1))); $('[data-cm-n]', b).textContent = n ? cap.dataset.of.replace('{n}', n) : ''; });
      const p = $('[data-cm-book]'); p.textContent = (rooms === ids.length - 1 ? p.dataset.all : p.dataset.some).replace('{n}', all).replace('{r}', rooms); if (api.hall) api.hall(ids.map(full));
    }
    function visit(era, n) {
      const id = ids[era]; if (era === hall || had(id).includes(n)) return; pass[id] = had(id).concat(n); try { localStorage.setItem('juris-museo', JSON.stringify(pass)); } catch { /* it still counts for today */ } book();
      if (full(id)) owed = id;
    }

    // the stamp of a finished room, once the guide has said her last word
    function press() { $('b', stamp).textContent = $('[data-cm-era="' + owed + '"]').dataset.year; owed = ''; stamp.hidden = false; api.sound('seal'); clearTimeout(timer); timer = setTimeout(() => { stamp.hidden = true; }, 3600); }

    // ---------- the guided tours: they walk, wait for the voice, and go on; any touch of one's own holds them ----------
    const TOURS = JSON.parse(root.dataset.tours), ALL = []; ids.forEach((id, i) => { if (i !== hall) for (let n = 0; n <= 5; n++) ALL.push([i, n]); });
    const tag = () => { box.classList.toggle('is-tour', Boolean(tour && !tour.held)); box.classList.toggle('is-held', Boolean(tour && tour.held)); };
    function guide(name, era) { const list = name === 'todo' ? ALL.filter((q) => q[0] >= (era === undefined || era === hall ? 0 : era)) : TOURS[name]; tour = { name, list, i: 0, held: false, rest: 0, asked: false }; tag(); stop(); }
    const skip = () => { if (tour) { stop(); tour.i++; tour.asked = tour.said = false; } };
    const hold = () => { if (tour && !tour.held) { tour.held = true; tag(); } }, resume = () => { if (!tour) return; tour.held = false; tour.asked = false; tour.rest = 0; tag(); };
    function lead(dt, q) {
      const t = tour, next = t.list[t.i]; if (!next) { const done = t.name; tour = null; tag(); if (done !== 'todo') api.pass(hall); else led = true; return; }
      const [era, n] = next; if (era !== q.era) { if (cur) return; if (t.name === 'todo' && era === q.era + 1 && q.door) { if (!t.asked) { t.asked = true; api.walk(q.stops - 1); } else if (q.still && q.stop === q.stops - 1) { t.asked = false; api.pass(era); } } else api.pass(era); return; }
      if (n === 0) { if (!t.asked) { t.asked = true; tell(key(era, 0), 0); } else if (!cur) { t.asked = false; t.i++; } return; }
      if (!t.asked) { if (cur && cur.n !== n) return; t.asked = true; t.rest = 0; api.walk(n); return; }
      if (q.stop !== n || !q.still) return; if (!told.has(key(era, n)) || (!t.said && !cur)) { t.said = true; if (!cur || cur.n !== n) tell(key(era, n), n); return; } t.said = true;
      if (!cur) { t.rest += dt; if (t.rest > 1.3) { t.asked = false; t.said = false; t.i++; } }
    }

    // ---------- with every picture ----------
    function step(dt, q) {
      if (cur) { advance(cur, dt); words(cur); if (cur.t > V[cur.k].sec + 0.2) { const k = cur.k; stop(); if (k === ids[hall - 1] + '-5' && !q.card) still = -1.2; if (k === 'end' && led && !q.card && q.era === hall - 1) { led = false; api.pass(hall); return; } } }
      if (owed && !cur && !q.card && still > 0.7) press();
      if (q.going) { if (cur) stop(); still = 0; return; }
      const here = q.piece && Math.abs(q.off) < 0.9 && Math.abs(q.v) < 0.15; still = here ? still + dt : Math.min(0, still); if (here) visit(q.era, q.stop);
      if (tour && !tour.held) { lead(dt, q); return; }
      if (q.era !== hall && here && still > 0.35) { const k = key(q.era, q.stop); if (!told.has(k)) tell(k, q.stop); else if (!cur && q.era === hall - 1 && q.stop === 5 && !told.has('end')) tell('end', 5); }
      if (cur && cur.n > 0 && (q.stop !== cur.n && Math.abs(q.v) > 0.2 && Math.abs(q.off) < 1.8)) stop();
    }
    box.addEventListener('click', (e) => {
      const at = (s) => e.target.closest(s); let b;
      if ((b = at('[data-cm-hear]'))) { if (cur && cur.k === b.dataset.cmHear) stop(); else tell(b.dataset.cmHear, Number(b.dataset.cmHear.slice(-1)) || 0); }
      else if ((b = at('[data-cm-tour]'))) { api.close(); guide(b.dataset.cmTour, api.era()); } else if (at('[data-cm-play]')) { if (!tour) guide('todo', api.era()); else if (tour.held) resume(); else hold(); }
    });
    book();
    return { words: (k) => V[k], step, hold, skip, get top() { return cur ? top : 0; }, stop, visit, guide, book, get telling() { return Boolean(cur); }, get touring() { return Boolean(tour && !tour.held); }, get now() { return cur && { k: cur.k, n: cur.n, id: cur.id, t: cur.t, live: Boolean(cur.node) }; },
      room(era) { if (tour && !tour.held) return; if (tour) { tour = null; tag(); } if (!told.has(key(era, 0))) tell(key(era, 0), 0); }, sound() { if (cur) { if (on()) voice(cur); else hush(cur, 0.05); } }, end() { stop(); tour = null; tag(); } };
  };
})();
