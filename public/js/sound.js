// When the site makes a sound, and when it does not. The sounds themselves are in sound-kit.js, loaded on first need.
//   LegalSound.play(name)          one of the names in PRI; any other name is silence
//   LegalSound.moment(name, show)  the same, and calls show() as it starts (or at once when it cannot be heard)
//   LegalSound.next([name])        the visitor just sent something: the page that answers may play its moment once
//   LegalSound.on() / .set(bool)   the visitor's choice (localStorage ld-sound = 'off'), switched by [data-sound-switch]
// Nothing sounds before the visitor has touched the page, one sound at a time, never a run of them. Whatever a sound
// says is also written on the screen.
(() => {
  'use strict';
  const AC = window.AudioContext || window.webkitAudioContext, KIT = document.currentScript && document.currentScript.dataset.kit;
  // Who gives way: a sound cuts short a lesser one and is dropped behind an equal or greater one
  const PRI = { tap: 1, page: 1, hoot: 2, step: 3, arrive: 3, sent: 4, scan: 4, error: 5, document: 6, receipt: 6, case: 7, seal: 7, paid: 7, sign: 7, ring: 8 };
  const EVERY = { tap: 150, page: 400, hoot: 1500, arrive: 4000, error: 1500 };   // ms before the same one sounds again
  const ALIAS = { pop: 'arrive', good: 'arrive' };   // Leo's chat: his reply, and a lawyer's in the same chat
  const NEAR = { tap: 1, hoot: 1 };   // only as the direct answer to a touch, never to a scroll or a passing pointer
  const store = (area, k, v) => { try { if (v === undefined) return window[area].getItem(k); if (v === null) window[area].removeItem(k); else window[area].setItem(k, v); } catch (e) { /* storage off */ } return null; };

  let ctx = null, kit = null, now = null, idle = 0, touched = -1e9, small = [];
  const made = {}, last = {};
  const on = () => store('localStorage', 'ld-sound') !== 'off';

  const loadKit = () => kit || (kit = new Promise((ok, no) => {
    if (window.LegalSoundKit) return ok(window.LegalSoundKit);
    const s = document.createElement('script'); s.src = KIT || '/js/sound-kit.js'; s.onload = () => ok(window.LegalSoundKit); s.onerror = () => { kit = null; no(new Error('sound-kit')); };
    document.head.appendChild(s);
  }));
  const hush = () => { if (!now) return; const n = now; now = null; try { n.g.gain.setTargetAtTime(0, ctx.currentTime, 0.012); n.src.stop(ctx.currentTime + 0.08); } catch (e) { /* already over */ } };

  // The browser must agree: it does after a tap or a key on this page, or on the page this one answers
  const start = (name, wait, began) => {
    const t = performance.now(), late = () => performance.now() - t > wait;
    loadKit().then((k) => {
      if (late() || !on()) return;
      ctx = ctx || new AC();
      return (ctx.state === 'running' ? Promise.resolve() : ctx.resume()).then(() => {
        if (late() || !on() || ctx.state !== 'running') return;
        if (now && now.until > performance.now() && now.pri >= PRI[name]) return;
        let b = made[name];
        if (!b) { const x = k.render(name, ctx.sampleRate); b = made[name] = ctx.createBuffer(1, x.length, ctx.sampleRate); b.getChannelData(0).set(x); }
        hush();
        const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = b; src.connect(g); g.connect(ctx.destination); src.start();
        now = { src, g, pri: PRI[name], until: performance.now() + b.duration * 700 };
        clearTimeout(idle); idle = setTimeout(() => { if (ctx.state === 'running') ctx.suspend().catch(() => {}); }, b.duration * 1000 + 4000);
        document.dispatchEvent(new CustomEvent('ld-sound', { detail: name }));
        began();
      });
    }).catch(() => { /* a sound never breaks the page */ });
  };

  const play = (asked, answer) => {
    const name = ALIAS[asked] || asked, t = performance.now();
    if (!AC || !PRI[name] || !on()) return false;
    const ua = navigator.userActivation, active = ua ? ua.hasBeenActive : touched > 0;
    // A call rings on a page not yet touched if an earlier page of this visit was
    if (!active && !answer && !(name === 'ring' && store('sessionStorage', 'ld-touched'))) return false;
    if (NEAR[name] && t - touched > 700) return false;
    if (t - (last[name] || -1e9) < (EVERY[name] || 250)) return false;
    if (PRI[name] < 4) { small = small.filter((x) => t - x < 10000); if (small.length > 5) return false; small.push(t); }
    last[name] = t;
    start(name, name === 'ring' ? 1500 : 600, answer && answer.call ? answer : () => {});
    return true;
  };
  const moment = (name, show, answer) => {
    let shown = false; const once = () => { if (!shown) { shown = true; if (show) show(); } };
    if (play(name, answer ? once : null) && answer) setTimeout(once, 620); else once();
  };

  // One pass, used by the next page only: a refresh, the back button or a page opened another way stays silent
  const next = (name) => store('sessionStorage', 'ld-answer', Date.now() + ' ' + (name || ''));
  const pass = (store('sessionStorage', 'ld-answer') || '').split(' ');
  store('sessionStorage', 'ld-answer', null);
  const answers = Date.now() - Number(pass[0] || 0) < 120000;
  document.addEventListener('submit', () => next(), true);

  const touch = (e) => {
    if (e.isTrusted === false) return;
    const first = touched < 0; touched = performance.now();
    if (first) { store('sessionStorage', 'ld-touched', '1'); if (on() && AC) loadKit().catch(() => {}); }
  };
  ['pointerup', 'keydown', 'click', 'change'].forEach((t) => document.addEventListener(t, touch, { capture: true, passive: true }));

  // The switch: says "Sonidos" and whether it is on, to the eye and to a screen reader
  const paint = () => document.querySelectorAll('[data-sound-switch]').forEach((b) => { b.setAttribute('aria-checked', String(on())); b.dataset.tip = on() ? b.dataset.on : b.dataset.off; });
  const set = (yes) => { store('localStorage', 'ld-sound', yes ? null : 'off'); if (!yes) hush(); paint(); if (yes) play('step'); told(); };
  const told = () => document.dispatchEvent(new CustomEvent('ld-sound-set', { detail: on() }));   // public/js/historia.js listens
  paint();
  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-sound-switch]')) set(!on()); });
  addEventListener('storage', (e) => { if (e.key === 'ld-sound') { if (!on()) hush(); paint(); told(); } });

  window.LegalSound = { play: (n) => { play(n); }, moment, next, on, set, answer: answers ? { name: pass[1] || '' } : null };

  // ---- The moment this page answers: the server names it on its message (res.moment → data-moment) ----
  const mark = (toast, name) => {
    const seal = name === 'seal' || name === 'paid', box = document.createElement('span');
    box.className = 'mo ' + (seal ? 'mo-seal' : 'mo-paper'); box.setAttribute('aria-hidden', 'true');
    box.innerHTML = seal
      ? '<i class="mo-ring"></i><svg class="mo-press" viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="#a80d20"/><circle cx="32" cy="32" r="28.2" fill="none" stroke="#7d0716" stroke-width="1.6"/><circle cx="32" cy="32" r="22.5" fill="none" stroke="#f3d9a4" stroke-width="1.4"/><path d="M32 17l14 6.5v2H18v-2zM20.5 41h23v3.5h-23zM22 27.5h3.6v11.5H22zM30.2 27.5h3.6v11.5h-3.6zM38.4 27.5H42v11.5h-3.6z" fill="#f3d9a4"/></svg>'
      : '<svg class="mo-sheet" viewBox="0 0 64 64"><path d="M14 6h26l10 10v42H14z" fill="#fffdf8" stroke="#002d62" stroke-width="2.2" stroke-linejoin="round"/><path d="M40 6v10h10" fill="#e9dfca" stroke="#002d62" stroke-width="2.2" stroke-linejoin="round"/><path d="M21 26h22M21 33h22M21 40h13" stroke="#b9ae97" stroke-width="2.4" stroke-linecap="round"/></svg><span class="mo-tick"><span><svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#0c7a43"/><path d="M9.5 16.5l4.5 4.5 8.5-9.5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span></span>';
    toast.appendChild(box);
  };
  const greet = () => {
    if (!answers) return;
    const toast = document.querySelector('.flash-toast[data-moment]'), bad = document.querySelector('.flash-error');
    const name = toast ? toast.dataset.moment : bad ? 'error' : pass[1];
    if (!PRI[name]) return;
    moment(name, () => {
      if (toast && /^(seal|paid|case|document|receipt)$/.test(name)) mark(toast, name);
      // On the signature record the big seal comes down as the seal is heard, after the pen
      if (name === 'sign') document.querySelectorAll('[data-seal]').forEach((s) => setTimeout(() => s.classList.add('is-pressed'), 370));
    }, true);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', greet); else greet();
})();
