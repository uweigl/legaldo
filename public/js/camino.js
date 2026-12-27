// /leyes/historia/camino: the 3D walk through eight eras. The page reads whole without this file: every stop is a card in a
// list. With it, "Caminar" opens the street of an era: hold a finger (or the mouse, or ↑) to walk, let go to stop, drag to
// look round. Leo flies ahead from stop to stop and says one sentence; what can be looked at glows, and opens its card. A
// door stands at the end of each era, and the next one is behind it. One era is loaded at a time, never before a tap.
// camino-gl.js draws, camino-vida.js holds who and what lives there (loaded after the street is open), camino-eras.js hours and papers, scripts/camino/<era>.py the places; the words are in the view.
(function () {
  'use strict';
  const root = document.querySelector('[data-cm]'); if (!root) return;
  const $ = (s, el) => (el || root).querySelector(s), $$ = (s, el) => Array.from((el || root).querySelectorAll(s));
  const D = root.dataset, box = $('[data-cm-stage]'), canvas = $('canvas', box), go = $('[data-cm-go]');
  const can = () => { try { return Boolean(window.WebGL2RenderingContext && box.showModal && document.createElement('canvas').getContext('webgl2')); } catch { return false; } };
  if (!can()) { $('[data-cm-old]').hidden = false; return; }
  go.hidden = false; root.classList.add('cm-on');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const sound = (n) => { if (window.LegalSound) window.LegalSound.play(n); };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t), step = (a, b, x) => ease(clamp((x - a) / (b - a), 0, 1)), mix3 = (a, b, t) => a.map((x, i) => mix(x, b[i], t));

  // ---------- the era one stands in: its stops come with its shapes ----------
  const IDS = $$('[data-cm-era]', box).map((e) => e.dataset.cmEra), HALL = IDS.length - 1, LAST = HALL - 1, SCALE = 0.135 * 1.15;
  let era = 0, STOPS = [{ s: 0, x: 0, thing: null, perch: [0, 0, -4], look: 0.4 }], END = 1, C = null, door = null, spots = [], cards = [], says = [], dots = [], going = 0;
  const veil = $('[data-cm-veil]', box), inn = $('[data-cm-in]', box);

  let E = null, M = null, leo = null, world = null, street = null, gate = null, flat = null, art = {}, hour = null, running = false, raf = 0, last = 0, T = 0, W = 0, H = 0, res = 1, slow = 0, opened = 4;
  let s = 0, v = 0, want = 0, auto = null, yaw = 0, pitch = 0, dy = 0, dp = 0, focus = 0, stop = 0, seen = new Set(), card = -1, guia = null, near2 = 0, up2 = 0, back2 = 0, free = [0, 0, 1, 1], orb = 0, orbUp = 0, orbE = 0, orbEU = 0;
  const bird = { at: 0, from: null, to: null, t: 1, p: [0, 0, 0], turn: 0, open: 0, flap: 0, bank: 0, lid: 0, blink: 2, yaw: 0, pitch: 0, roll: 0, look: 0, puff: 0 };

  // ---------- loading ----------
  const bar = $('[data-cm-bar]', box), pct = $('[data-cm-pct]', box), FILES = JSON.parse(D.files); let got = 0, all = 1;
  const tick = () => { got++; const k = Math.min(1, got / all); bar.style.transform = 'scaleX(' + k + ')'; pct.textContent = Math.round(k * 100) + ' %'; };
  const kept = new Map(), once = (src, get) => { if (!kept.has(src)) { const p = get(src); kept.set(src, p); p.catch(() => kept.delete(src)); } return kept.get(src); };
  const script = (src) => new Promise((ok, no) => { const x = document.createElement('script'); x.src = src; x.onload = ok; x.onerror = () => no(new Error(src)); document.head.append(x); });
  const file = (src) => fetch(src).then((q) => { if (!q.ok) throw new Error(src); return q.arrayBuffer(); });
  const pic = (src) => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => { (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); }; i.onerror = () => no(new Error(src)); i.src = src; });
  const count = (list) => { all += list.length; return Promise.all(list.map((p) => p.then((v) => { tick(); return v; }))); };
  // how fine a picture this device can carry: 0 the light drawing, 1 glow and film tones, 2 shadows, reflections and focus, 3 mirrors and deep stones too.
  // A guess from what the browser tells; while walking it is lowered as soon as the picture stutters, and kept for the next visit.
  let level = 0, luz = null, fotos = null, hang = null, tierra = null, green = null; const FAR = 1400; const KEPT = 'juris-museo-luz';
  const guess = () => {
    const ask = new URLSearchParams(location.search).get('luz'); if (ask && /^[0-3]$/.test(ask)) return Number(ask);
    const c = document.createElement('canvas').getContext('webgl2'); if (!c) return 0; const x = c.getExtension('WEBGL_debug_renderer_info'), who = String(c.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : c.RENDERER)); const loss = c.getExtension('WEBGL_lose_context'); if (loss) loss.loseContext();
    if (/swiftshader|llvmpipe|software|basic render/i.test(who) || (navigator.connection && navigator.connection.saveData) || small() < 1024) return 0;
    const touch = matchMedia('(pointer: coarse)').matches, mem = navigator.deviceMemory || (touch ? 6 : 8), cores = navigator.hardwareConcurrency || 4; let n = touch ? (mem >= 6 && cores >= 6 ? 2 : mem >= 4 ? 1 : 0) : mem >= 8 && cores >= 8 ? 3 : mem >= 4 ? 2 : 1;
    if (/intel.*(hd|uhd) graphics|mali-(t|g[357]1)|adreno \(tm\) [345]/i.test(who)) n = Math.min(n, 1); try { const k = (localStorage.getItem(KEPT) || '').split(' '); if (k[1] && Date.now() - k[1] < 14 * 864e5) n = Math.min(n, Number(k[0])); } catch { /* private window */ } return n;
  };
  const small = () => (Math.min(screen.width, screen.height) * (devicePixelRatio || 1) < 700 ? 512 : 1024);
  const stuff = async (h) => { const n = h.mats, q = await count(n.flatMap((m) => FILES.mats[m]).map((u) => once(u, pic))); return [q.filter((x, i) => i % 2 === 0), q.filter((x, i) => i % 2)]; };
  // the photographed skies, one for each hour a room goes through; once here they stay
  const skies = new Map(), hoursOf = (id) => [...new Set(window.CaminoEras[id].light.map((q) => q[1].pic))], sky = (n) => pic(FILES.cielo[n]).then((im) => { if (!skies.has(n)) { const gl = E.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); skies.set(n, t); } });
  const heaven = (g, sun) => {
    const at = (n) => window.CaminoCielos[n].at - (/alba|claro/.test(n) ? g.glow : Math.atan2(sun[0], -sun[2])) / (2 * Math.PI), a = g.pic, b = g.next || a, t = g.next ? g.turn : 0; if (!skies.has(a) || !skies.has(b)) return {};
    const C2 = window.CaminoCielos, see = g.show || [1, 1, 1], c = g.sky.map((v, i) => v + [0.95, 0.52, 0.30][i] * g.dawn * 0.5), low = c.map((v, i) => 0.62 * v * mix(C2[a].low[i], C2[b].low[i], t)), high = c.map((v, i) => v * mix(C2[a].high[i], C2[b].high[i], t));
    return { skies: [skies.get(a), skies.get(b)], uSkT: [at(a), at(b), t, 1], uSkC: c.map((v, i) => v * see[i]), uHorizon: low.map((v, i) => v * (0.4 + 0.6 * see[i])), uZenith: high };
  };
  const parts = (id) => [once(FILES.scenes[id][0], file), once(FILES.scenes[id][1], pic), ...(id === IDS[HALL] ? FILES.doors.map((u) => once(u, pic)) : [])];
  async function first() {
    level = guess();
    await count([window.CaminoGL ? Promise.resolve() : script(FILES.gl), level && !window.CaminoLuz ? script(FILES.luz) : Promise.resolve(), window.CaminoEras ? Promise.resolve() : script(FILES.eras), window.CaminoGuia ? Promise.resolve() : script(FILES.guia), window.CaminoOido ? Promise.resolve() : script(FILES.oido), level && !window.CaminoFoto ? script(FILES.fotos) : Promise.resolve(), window.CaminoVivo ? Promise.resolve() : script(FILES.vivo), window.CaminoTierra ? Promise.resolve() : script(FILES.tierra)]);
    const [lb, gb, fb, fi] = await count([once(FILES.leo, file), once(FILES.puerta, file), once(FILES.flora[0], file), once(FILES.flora[1], pic)]);
    E = window.CaminoGL(canvas, level > 0); if (!E) throw new Error('webgl'); luz = level ? window.CaminoLuz(E) : null; fotos = level ? window.CaminoFoto(E, small() * 2) : null; if (luz) size(); M = window.CaminoGL.M; leo = E.leo(lb); flat = E.flat(); world = E.world(); tierra = window.CaminoTierra(E, fb, fi);
    const h = world.head(gb); gate = world.scene(h, ...(await stuff(h)), null, 512);
    try { await Promise.all([document.fonts.load('700 60px "Libre Caslon Text"'), document.fonts.load('italic 40px "Libre Caslon Text"')]); } catch { /* the page's other serif will do */ }
    art.glow = flat.picture(glowSheet()); vivo = window.CaminoVivo({ E, flat, get calm() { return calm.matches; }, blank: (n) => blanks[n] || [0.8, 0.74, 0.56] });
    if (!ear) ear = window.CaminoOido({ ctx: () => ctx || (ctx = new AC()), on: heardOn, amb: D.amb, musica: D.musica, eye: () => eye, heading: () => heading, telling: () => guia.telling, busy: () => card >= 0 || Boolean(kase) });
    if (!guia) guia = window.CaminoGuia({ root, box, ids: IDS, hall: HALL, api: { ctx: () => ctx, sound, pass, era: () => era, walk: (i) => walk(i, true), close: () => { shut(); eras(false); }, hall: (full) => { full.forEach((f, i) => { const b = $$('[data-cm-era="' + IDS[HALL] + '"] [data-cm-spot]', box)[i]; if (b) b.classList.toggle('is-seen', f); }); } } });
  }
  // one era: its shapes and pictures in, those of the last one out
  async function stand(i) {
    const id = IDS[i], [ab, light, ...views] = await count(parts(id)), h = world.head(ab), [a, b] = await stuff(h); await count(hoursOf(id).filter((n) => !skies.has(n)).map(sky)); if (street) { street.drop(); green.drop(); } if (hang) hang.drop(); hang = null; Object.keys(art).forEach((k) => { if (k !== 'glow') { E.gl.deleteTexture(art[k]); delete art[k]; } });
    street = world.scene(h, a, b, light, small()); green = tierra.room(id, h, h.water); era = i; C = window.CaminoEras[id]; opened = 4; if (luz) luz.fresh(); fineLight(id); if (fotos && FILES.foto[id]) { const [at, urls] = FILES.foto[id]; hang = fotos(street, at, urls, pic); } [FILES.scenes[id][0], FILES.scenes[id][1]].forEach((u) => kept.delete(u)); views.forEach((im, k) => { art['v' + k] = flat.picture(im); art['y' + k] = flat.picture(yearSheet(box.querySelector('[data-cm-era="' + IDS[k] + '"]').dataset.year)); });
    blanks = {}; Object.keys(C.papers).forEach((n) => { const c = C.papers[n](), q = c.getContext('2d').getImageData(c.width * 0.94, c.height * 0.5, 4, 4).data; art[n] = flat.picture(c); blanks[n] = [0, 1, 2].map((i) => Math.pow(q[i] / 255, 2.2)); });
    door = i < LAST ? h.door : null; if (door) art.next = flat.picture(yearSheet(box.querySelector('[data-cm-era="' + IDS[i + 1] + '"]').dataset.year)); art.here = flat.picture(yearSheet(box.querySelector('[data-cm-era="' + id + '"]').dataset.year));
    STOPS = h.stops.map((q) => ({ ...q })); if (door) { const [x, y, z] = door.at, t = door.turn; STOPS.push({ s: -z - 3.1 * Math.cos(t), x: x + 3.1 * Math.sin(t), thing: null, door: true, perch: [x + 1.54 * Math.cos(t), y + 1.0, z - 1.54 * Math.sin(t)], look: 0.5 }); END = -z + 0.3; } else END = STOPS[STOPS.length - 1].s + (id === IDS[HALL] ? 0.1 : 0.6);
    const part = $('[data-cm-era="' + id + '"]', box); $$('[data-cm-era]', box).forEach((e) => { e.hidden = e !== part; }); spots = $$('[data-cm-spot]', part); cards = $$('[data-cm-card]', part); says = $$('[data-cm-say]', part); dots = $$('[data-cm-dot]', part);
    vivo.stand(id, STOPS, h, art); festa(id); s = 0; v = 0; auto = null; yaw = pitch = dy = dp = 0; stop = 0; said = -1; card = -1; seen = new Set(); going = 0; bird.lp = null; land(0, true); if (life) life.stand(id, fiesta); foot = 0; near2 = 0; box.classList.remove('has-card', 'is-portal', 'is-door', 'is-end'); box.classList.toggle('is-hall', i === HALL); $$('[data-cm-to]', box).forEach((b) => { if (Number(b.dataset.cmTo) === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  }
  // the room's own light once more, twice as fine, fetched when the room already stands
  function fineLight(id) { const u = FILES.fino && FILES.fino[id]; if (!u || level < 2) return; const mine = street; setTimeout(() => pic(u).then((im) => { if (street === mine && level > 1) street.light(im); }, () => {}), root.caminoTest.quick ? 0 : 900); }
  // the neighbours, the animals and the air come once the street stands: nobody waits for them, and without them it still works
  async function wake() { if (life || !street) return; try { const [ab, telas] = await Promise.all([once(FILES.cast, file), once(FILES.telas, pic), window.CaminoVida ? null : script(FILES.vida)]); if (life || !street) return; const l = window.CaminoVida(E, ab, E.SHADE, telas); l.stand(IDS[era], fiesta); life = l; } catch (e) { if (window.console) console.warn(e); } }
  const glowSheet = () => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#fff6dd'); g.addColorStop(0.7, '#ffe2a0'); g.addColorStop(1, '#f6bf62'); x.fillStyle = g; x.fillRect(0, 0, 64, 128); return c; };
  const yearSheet = (t) => { const c = document.createElement('canvas'); c.width = 640; c.height = 160; const x = c.getContext('2d'); x.fillStyle = '#b3a17c'; x.fillRect(0, 0, 640, 160); x.fillStyle = '#1f1406'; x.textAlign = 'center'; x.font = '700 104px "Libre Caslon Text", Georgia, serif'; x.fillText(t, 320, 116, 600); return c; };
  // ---------- opening and leaving ----------
  let ready = null, back = null;
  async function enter(at) {
    unlock(); back = document.activeElement; box.showModal(); document.documentElement.classList.add('cm-lock'); box.classList.remove('is-bad'); size();
    try { if (!ready) { got = 0; all = 0; ready = first(); } await ready; if (!street || at !== era) { box.classList.remove('is-in'); fiesta = false; await stand(at); } } catch (e) { if (window.console) console.warn(e); fail(); return; }
    if (box.open) start();
  }
  function fail() { ready = null; skies.clear(); street = null; life = null; got = 0; all = 0; kept.clear(); running = false; box.classList.remove('is-in'); box.classList.add('is-bad'); $('[data-cm-bad]', box).focus(); }
  function start() { box.classList.add('is-in'); hear(); running = true; last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); speak(stop); canvas.focus({ preventScroll: true }); wake(); if (tourTo) { guia.guide(tourTo, era); tourTo = ''; } else if (!fiesta) guia.room(era); }
  // through the door (or to an era chosen from the list): light, then the other time
  async function pass(i) {
    if (going) return; going = 1; auto = null; guia.stop(); hold = null; keys.clear(); shut(true); veil.dataset.to = $$('[data-cm-era]', box)[i].dataset.year; veil.classList.add('is-on'); sound('arrive'); const wait = new Promise((ok) => setTimeout(ok, calm.matches ? 50 : 700));
    try { got = 0; all = 0; parts(IDS[i]); await wait; running = false; fiesta = i === HALL && era === LAST; await stand(i); } catch (e) { if (window.console) console.warn(e); veil.classList.remove('is-on'); fail(); return; }
    running = true; last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); hear(); speak(0); if (!fiesta) guia.room(i); setTimeout(() => veil.classList.remove('is-on'), 60); canvas.focus({ preventScroll: true });
  }
  function leave() { running = false; if (!post.hidden) postal(false); if (guia) guia.end(); cancelAnimationFrame(raf); want = 0; auto = null; quiet(); document.documentElement.classList.remove('cm-lock'); shut(true); if (back && back.focus) back.focus(); }
  let tourTo = ''; const from = IDS.indexOf(D.start) < 0 ? HALL : IDS.indexOf(D.start); go.addEventListener('click', () => enter(street ? era : from)); $('[data-cm-again]', box).addEventListener('click', () => { box.close(); enter(street ? era : from); });
  $$('[data-cm-guided]').forEach((b) => { b.hidden = false; b.addEventListener('click', () => { tourTo = b.dataset.cmGuided; enter(tourTo === 'todo' ? HALL : JSON.parse(D.tours)[tourTo][0][0]); }); });
  $$('[data-cm-from]').forEach((b) => { b.hidden = false; b.addEventListener('click', () => enter(Number(b.dataset.cmFrom))); });
  const list = $('[data-cm-list]', box), eras = (on) => { list.hidden = !on; box.classList.toggle('has-list', on); $$('[data-cm-eras]', box).forEach((b) => b.setAttribute('aria-expanded', String(on))); };
  $$('[data-cm-eras]', box).forEach((b) => b.addEventListener('click', () => { eras(list.hidden); if (!list.hidden) $('[aria-current]', list).focus(); }));
  $$('[data-cm-to]', box).forEach((b) => b.addEventListener('click', () => { const i = Number(b.dataset.cmTo); eras(false); if (i !== era) pass(i); else canvas.focus({ preventScroll: true }); }));
  $$('[data-cm-close]', box).forEach((b) => b.addEventListener('click', () => box.close())); box.addEventListener('close', leave);
  box.addEventListener('cancel', (e) => { if (!post.hidden) { e.preventDefault(); postal(false); } else if (!list.hidden) { e.preventDefault(); eras(false); canvas.focus({ preventScroll: true }); } else if (card >= 0 || kase) { e.preventDefault(); shut(); } });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (box.open) fail(); else { ready = null; skies.clear(); street = null; life = null; kept.clear(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { running = false; cancelAnimationFrame(raf); quiet(); } else if (box.open && box.classList.contains('is-in')) { running = true; last = 0; raf = requestAnimationFrame(frame); hear(); } });

  // ---------- a postcard of what one sees ----------
  const post = $('[data-cm-post]', box), photo = $('[data-cm-photo]', box); let mail = null;
  const postal = (on) => { post.hidden = !on; box.classList.toggle('has-post', on); if (on) post.focus({ preventScroll: true }); else { mail = null; $('[data-cm-post-c]', post).textContent = ''; photo.focus({ preventScroll: true }); } };
  photo.addEventListener('click', async () => {
    if (!street || going) return; guia.hold(); auto = null; v = 0; eras(false);
    try { if (!window.CaminoPostal) await script(FILES.postal); } catch { return; }
    if (!street || going) return; draw(0.001); const st = STOPS[stop], kx = canvas.width / W, ky = canvas.height / H, r = bird.sr, seen2 = bird.sx > 0 && bird.sx < W, q = st.thing && Math.abs(s - st.s) < 2.6 && page(st.thing), ks = seen2 ? [bird.sx - r, bird.sy - r * 1.3, bird.sx + r, bird.sy + r * 1.3] : [W * 0.4, H * 0.4, W * 0.6, H * 0.6]; if (q && q[0] > 0 && q[0] < W) { ks[0] = Math.min(ks[0], q[0] - 30); ks[1] = Math.min(ks[1], q[1] - 30); ks[2] = Math.max(ks[2], q[0] + 30); ks[3] = Math.max(ks[3], q[1] + 30); }
    const sec = $('[data-cm-era="' + IDS[era] + '"]', box), here = q && cards[stop - 1], P2 = post.dataset; const c = window.CaminoPostal(canvas, [ks[0] * kx, ks[1] * ky, ks[2] * kx, ks[3] * ky], { year: here ? $('.cm-year', here).textContent : sec.dataset.year, title: here ? $('h3', here).textContent : sec.dataset.name, foot: P2.foot, ring: P2.ring });
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', P2.alt); $('[data-cm-post-c]', post).replaceChildren(c); mail = { c }; const m = mail; postal(true); sound('seal'); c.toBlob((b) => { m.f = b && new File([b], 'postal-juris.jpg', { type: 'image/jpeg' }); }, 'image/jpeg', 0.9);
  });
  $('[data-cm-post-x]', post).addEventListener('click', () => postal(false));
  $('[data-cm-post-go]', post).addEventListener('click', async () => {
    const m = mail; if (!m) return; try { if (m.f && navigator.canShare && navigator.canShare({ files: [m.f] })) { await navigator.share({ files: [m.f] }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = m.c.toDataURL('image/jpeg', 0.9); a.download = 'postal-juris.jpg'; a.click();
  });

  // ---------- walking and looking ----------
  let hold = null; const keys = new Set();
  canvas.addEventListener('pointerdown', (e) => { if (e.button) return; if (hold || going) return; eras(false); canvas.setPointerCapture(e.pointerId); hold = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0, t: performance.now(), walk: 0 }; if (card < 0) hold.walk = setTimeout(() => { if (hold && hold.far < 12) { hold.on = true; auto = null; guia.hold(); shut(); used(); } }, 170); });
  canvas.addEventListener('pointermove', (e) => { if (!hold || e.pointerId !== hold.id) return; const x = e.clientX - hold.x, y = e.clientY - hold.y; hold.x = e.clientX; hold.y = e.clientY; hold.far += Math.abs(x) + Math.abs(y); const k = 2.4 / Math.max(320, Math.min(W, H) || 320) * (hold.on ? 0.6 : 1); if (card >= 0) { around(-x * k * 0.7, y * k * 0.7); return; } dy = clamp(dy - x * k, -2.6, 2.6); dp = clamp(dp + y * k, -0.9, 1.0); });
  // with a piece up close, looking about is going round it: a step to either side, a little higher or lower
  const around = (a, b) => { orb = clamp(orb + a, -0.75, 0.75); orbUp = clamp(orbUp + b, -0.5, 0.7); if (Math.abs(orb) > 0.15) box.classList.add('has-turned'); };
  const up = (e) => { if (!hold || e.pointerId !== hold.id) return; clearTimeout(hold.walk); if (hold.far < 10 && !hold.on && performance.now() - hold.t < 400) tap(e.clientX, e.clientY); hold = null; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  box.addEventListener('wheel', (e) => { if (e.target.closest('[data-cm-card], [data-cm-case], [data-cm-list], [data-cm-post]') || !running) return; e.preventDefault(); auto = null; guia.hold(); if (card >= 0) shut(); v = clamp(v + e.deltaY * (e.deltaMode ? 0.09 : 0.0032), -3.2, 3.2); used(); }, { passive: false });
  const KEY = { ArrowUp: 1, w: 1, W: 1, ArrowDown: -1, s: -1, S: -1 };
  box.addEventListener('keydown', (e) => { if (e.target.closest('[data-cm-card], [data-cm-case], [data-cm-list], [data-cm-post], [data-cm-when]') && e.key !== 'Escape') return; if (e.key === ' ' && e.target === canvas && life) { e.preventDefault(); const a = life.near(); if (a) life.hello(a, now, true); } else if (KEY[e.key]) { keys.add(KEY[e.key]); auto = null; guia.hold(); shut(); used(); e.preventDefault(); } else if (e.key === 'ArrowLeft') { if (card >= 0) around(-0.14, 0); else dy += 0.16; e.preventDefault(); } else if (e.key === 'ArrowRight') { if (card >= 0) around(0.14, 0); else dy -= 0.16; e.preventDefault(); } });
  box.addEventListener('keyup', (e) => { if (KEY[e.key]) keys.delete(KEY[e.key]); }); window.addEventListener('blur', () => keys.clear());
  const walk = (i, led) => { if (!led && guia) guia.hold(); shut(); auto = clamp(i, 0, STOPS.length - 1); dy *= 0.3; dp = 0; used(); if (calm.matches) { s = STOPS[auto].s; auto = null; } };
  box.addEventListener('click', (e) => {
    const q = (sel) => e.target.closest(sel), at = (sel, list2) => { const b = q(sel); return b ? list2.indexOf(b) : -1; }; let i;
    if (q('[data-cm-try]')) attempt(q('[data-cm-try]')); else if ((i = at('[data-cm-dot]', dots)) >= 0) walk(i); else if ((i = at('[data-cm-spot]', spots)) >= 0) open(i); else if (q('[data-cm-more]')) { guia.hold(); guia.stop(); auto = null; showcase(true); } else if (q('[data-cm-shut]')) shut(); else if (q('[data-cm-mine]')) { open(cards.length - 1); you.scrollIntoView({ block: 'start' }); you.born.focus({ preventScroll: true }); }
    else if (q('[data-cm-in]')) pass(stop - 1);
    else if (q('[data-cm-next]')) { if (guia.touring) { guia.skip(); return; } if (stop === STOPS.length - 1 && s > STOPS[stop].s - 0.5) { if (era < LAST) pass(era + 1); else if (era === LAST) pass(HALL); else walk(1); return; } walk(s < STOPS[stop].s - 0.5 ? stop : stop + 1); }
  });
  const used = () => { box.classList.add('is-used'); };
  function tap(x, y) { if (card >= 0) { const b = $('[data-cm-try]', cards[card]), q = b && page(STOPS[card + 1].thing); if (q && Math.hypot(x - q[0], y - q[1]) < Math.max(44, 0.34 * q[3])) { attempt(b); return; } } if (Math.hypot(x - bird.sx, y - bird.sy) < bird.sr * 1.1) { sound('hoot'); bird.look = 2.4; bird.puff = 1; bird.blink = 0.4; speak(bird.at); return; } const a = life && card < 0 && life.touch(x, y, page); if (a) { life.hello(a, now, true); used(); } else if (card >= 0 || kase) shut(); }
  // where a place of the street is in the picture: across, down, how far, and how many pixels a metre takes there
  const page = (p) => { if (!last4) return null; const c = M.at(last4, p); return c[3] > 0.2 ? [(c[0] / c[3] * 0.5 + 0.5) * W, (0.5 - c[1] / c[3] * 0.5) * H, c[3], H / 2 / Math.tan(fovE / 2) / c[3]] : null; };

  // ---------- cards and Leo's words ----------
  function open(i) { guia.hold(); if (era === HALL) { pass(i); return; } shut(); card = i; orb = orbUp = dy = dp = 0; cards[i].hidden = false; auto = i + 1; box.classList.add('has-card'); seen.add(i + 1); spots[i].classList.add('is-seen'); dots[i + 1].classList.add('is-seen'); sound('page'); $('h3', cards[i]).focus({ preventScroll: true }); clear2(); }
  // what the open card leaves free of the picture: there the piece and Leo go, up close
  function clear2() { const r = cards[card].getBoundingClientRect(); free = W >= 900 ? [0, 0.03, r.left / W, 0.97] : H < 460 ? [0, 0.03, 1, Math.max(0.42, (r.top - 4) / H)] : [0, Math.min(66 / H, 0.1), 1, Math.max(0.3, (r.top - 8) / H)]; }
  function shut(silent) { if (kase) showcase(false); if (card < 0) return; const i = card; cards[i].hidden = true; card = -1; box.classList.remove('has-card'); if (!silent) { sound('page'); spots[i].focus({ preventScroll: true }); if (document.activeElement !== spots[i]) canvas.focus({ preventScroll: true }); } }
  // the display case at the end of a room: what else happened in those years
  let kase = null; const showcase = (on) => { if (on) kase = $('[data-cm-era="' + IDS[era] + '"] [data-cm-case]', box); if (!kase) return; kase.hidden = !on; box.classList.toggle('has-case', on); sound('page'); if (on) $('h3', kase).focus({ preventScroll: true }); else { const b = $('[data-cm-more]', kase.parentNode); kase = null; b.focus({ preventScroll: true }); } };
  // the visitor's own hand: a tap on the button or on the piece itself, and what the law did then
  const buzz = (q) => { try { if (navigator.vibrate) navigator.vibrate(q); } catch { /* not every phone */ } };
  function attempt(b) { const n = Number(b.dataset.cmTry), out = $('[data-cm-did]', b.closest('[data-cm-card]')); if (!vivo.has(n)) return; guia.stop(); out.textContent = ''; buzz(25); vivo.go(n, () => { buzz([30, 60, 45]); out.textContent = out.dataset.say; if (!cards[n - 1].hidden) out.scrollIntoView({ block: 'nearest' }); }); }
  // then and now: two pictures of one corner, the second uncovered by the slider
  $$('[data-cm-slide]', box).forEach((r) => { const f = r.closest('[data-cm-pair]'), at = () => { f.style.setProperty('--cut', r.value + '%'); }; r.addEventListener('input', at); at();
    // or with the finger on the picture itself
    const pics = f.querySelector('.cm-pair-in'); let on = false; const to = (e) => { const q = pics.getBoundingClientRect(); r.value = Math.round((e.clientX - q.left) / q.width * 100); at(); };
    pics.addEventListener('pointerdown', (e) => { if (e.button) return; on = true; pics.setPointerCapture(e.pointerId); to(e); }); pics.addEventListener('pointermove', (e) => { if (on) to(e); }); for (const n of ['pointerup', 'pointercancel']) pics.addEventListener(n, () => { on = false; }); pics.addEventListener('dragstart', (e) => e.preventDefault());
  });

  // ---------- the finale: every door open, people of every era in the hall, and the visitor's year alight on the floor ----------
  let fiesta = false, born = 0; const when = $('[data-cm-when]', box), litBox = $('[data-cm-lit]', box), FROM = $$('[data-cm-era]', box).map((e) => Number(e.dataset.year));
  function festa(id) { if (ear) ear.party = fiesta; box.classList.toggle('is-fiesta', fiesta); lit2 = 0; litBox.textContent = ''; when.hidden = !fiesta || Boolean(born); if (id !== IDS[HALL]) return; const p = says[0]; if (!p.dataset.day) p.dataset.day = p.textContent; p.textContent = fiesta ? p.dataset.fiesta : p.dataset.day; if (fiesta) { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); x.fillStyle = '#eda91f'; x.fillRect(0, 0, 4, 4); art.gold = flat.picture(c); } if (fiesta && born) shine(); }
  const placeOf = (y) => { let k = LAST; while (k > 0 && FROM[k] > y) k--; const a = STOPS[k + 1].s, b = k < LAST ? STOPS[k + 2].s : a + 3, to = k < LAST ? FROM[k + 1] : new Date().getFullYear() + 1; return [k, mix(a, b, clamp((y - FROM[k]) / (to - FROM[k]), 0, 1)) + 1.6]; };
  const plate = (t) => { const c = document.createElement('canvas'); c.width = 768; c.height = 288; const x = c.getContext('2d'), g = x.createRadialGradient(384, 144, 20, 384, 144, 400); g.addColorStop(0, '#fff3c4'); g.addColorStop(0.7, '#f5c657'); g.addColorStop(1, '#c98d24'); x.fillStyle = g; x.fillRect(0, 0, 768, 288); x.strokeStyle = '#7a4d10'; x.lineWidth = 8; x.strokeRect(16, 16, 736, 256); x.fillStyle = '#4a2c06'; x.textAlign = 'center'; x.font = '700 200px "Libre Caslon Text", Georgia, serif'; x.fillText(t, 384, 214, 690); return c; };
  let litAt = 0, litT = 0, lit2 = 0; function shine() { const [k, z] = placeOf(born); if (art.born) E.gl.deleteTexture(art.born); art.born = flat.picture(plate(String(born))); litAt = z; litT = T; when.hidden = true; litBox.textContent = litBox.dataset.say.replace('{y}', born); sound('arrive'); if (lit2 && street.h.stops[lit2]) STOPS[lit2] = { ...street.h.stops[lit2] }; lit2 = k + 1; STOPS[lit2] = { s: z - 3.3, x: 0, thing: [0, 0.05, -z], perch: [0.98, floor(z) + 0.01, -z + 0.15], look: 0.35, year: true }; if (bird.at === lit2) land(lit2); walk(lit2); }
  // Leo lands on the floor beside it; the door behind is the era one was born in
  // the line of the years along the floor, lit up to where one stands, and the visitor's own year on it
  function line(view, fl) { const out = [], up = (z, w, h, y) => M.all(M.move(0, floor(z) + y, -z), M.rx(-Math.PI / 2), scale3(w, h)), a = 2, b = STOPS[LAST + 1].s + 3.4, k = clamp(s + 5, a, b); flat.sheet(view, up((a + k) / 2, 0.05, k - a, 0.008), art.gold, 0.55, [1, 0.86, 0.5], 0); if (auto === null && litBox.textContent && Math.abs(s - STOPS[lit2].s) > 3) litBox.textContent = ''; if (art.born) { const g = calm.matches ? 1 : step(0, 1.6, T - litT) * (0.92 + 0.08 * Math.sin(T * 2.2)); flat.sheet(view, up(litAt, 1.5, 0.56, 0.014), art.born, 0.35 + 0.75 * g, [1, 0.95, 0.82], 0); out.push({ p: [0, 0.25, -litAt], s: 2.4, c: [1, 0.68, 0.25], a: 0.55 * g * fl }); } return out; }
  when.addEventListener('submit', (e) => { e.preventDefault(); const y = Number(when.born.value), ok = y >= 1900 && y <= new Date().getFullYear(); $('.cm-you-bad', when).hidden = ok; if (!ok) { when.born.focus(); return; } born = y; canvas.focus({ preventScroll: true }); shine(); });

  let said = -1; function speak(i) { if (said === i) return; says.forEach((p, k) => { p.hidden = k !== i; }); said = i; }

  // ---------- the visitor's own year: what was already law, what came later; nothing leaves the page ----------
  const you = $('[data-cm-you]', box); if (you) {
    const out = $('[data-cm-out]', you), bad = $('.cm-you-bad', you), rights = JSON.parse(you.dataset.rights), say = out.dataset, put = (t, o) => t.replace(/\{(\w)\}/g, (m, k) => o[k]); 
    you.addEventListener('submit', (e) => {
      e.preventDefault(); born = Number(you.born.value); const ok = born >= 1900 && born <= new Date().getFullYear(); if (!ok) born = 0; bad.hidden = ok; out.hidden = !ok; if (!ok) { you.born.focus(); return; }
      $('[data-cm-sum]', out).textContent = put(say.sum, { y: born, t: rights.length, n: rights.filter((q) => q.year < born).length }); const ul = $('ul', out); ul.textContent = '';
      rights.forEach((q) => { const li = document.createElement('li'), b = document.createElement('b'), sm = document.createElement('small'), n = q.year - born; b.textContent = q.year; sm.textContent = n < 0 ? say.had : n === 0 ? say.came0 : n === 1 ? say.came1 : put(say.came, { n }); if (n >= 0) li.className = 'is-later'; li.append(b, q.text, sm); ul.append(li); });
      sound('step'); out.focus({ preventScroll: true }); out.scrollIntoView({ block: 'nearest' });
    });
    $('[data-cm-pic]', out).addEventListener('click', async () => {
      const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d'); draw(0.001); x.drawImage(canvas, (canvas.width - Math.min(canvas.width, canvas.height * 0.8)) / 2, 0, Math.min(canvas.width, canvas.height * 0.8), Math.min(canvas.height, canvas.width / 0.8), 0, 0, 1080, 1350);
      const g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, 'rgba(10,14,30,.50)'); g.addColorStop(1, 'rgba(10,14,30,.92)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350); const later = rights.filter((q) => q.year >= born), SF = '"Libre Caslon Text", Georgia, serif', SS = '"Public Sans", Arial, sans-serif';
      const wrap = (t, px, py, w, lh) => { let l = ''; for (const word of t.split(' ')) { if (l && x.measureText(l + ' ' + word).width > w) { x.fillText(l, px, py); py += lh; l = word; } else l = l ? l + ' ' + word : word; } x.fillText(l, px, py); return py + lh; };
      x.fillStyle = '#fff6e2'; x.font = '700 66px ' + SF; let y2 = wrap(put(say.pic, { y: born, n: later.length }), 80, 150, 920, 80) + 10;
      later.slice(0, 9).forEach((q) => { x.fillStyle = '#f0c65a'; x.font = '700 40px ' + SF; x.fillText(String(q.year), 80, y2 + 34); x.fillStyle = '#fff6e2'; x.font = '34px ' + SS; y2 = Math.max(y2 + 78, wrap(q.text, 220, y2 + 34, 780, 42)); });
      x.fillStyle = '#f0c65a'; x.font = '700 38px ' + SS; x.fillText(say.foot, 80, 1290);
      const b = await new Promise((ok) => c.toBlob(ok, 'image/png')), f = new File([b], 'mi-historia-juris.png', { type: 'image/png' });
      try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
      const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = f.name; a.click();
    });
  }

  // ---------- Leo: he waits at the next stop, takes off when the visitor comes past, and lands looking at them ----------
  const facing = (p) => Math.atan2(pathX(s) - p[0], -s - p[2]);
  function land(i, now) { bird.at = i; if (now || calm.matches) { bird.p = STOPS[i].perch.slice(); bird.t = 1; bird.turn = facing(bird.p); return; } bird.from = bird.p.slice(); bird.to = STOPS[i].perch; bird.t = 0; bird.far = Math.hypot(bird.to[0] - bird.from[0], bird.to[2] - bird.from[2]); speak(-1); }
  function fly(dt) {
    const b = bird, cam = eye;
    if (b.t < 1) {
      b.t = Math.min(1, b.t + dt / clamp(b.far / 4.6, 1.5, 3.4)); const t = b.t, k = ease(t), mid = Math.min(1, t * 5) * Math.min(1, (1 - t) * 4);
      const old = b.p.slice(); b.p = [mix(b.from[0], b.to[0], k) * (1 - 0.72 * Math.sin(Math.PI * k)), mix(b.from[1], b.to[1], k) + 1.25 * Math.sin(Math.PI * Math.pow(k, 0.85)), mix(b.from[2], b.to[2], k)];
      const vx = b.p[0] - old[0], vz = b.p[2] - old[2], head = t < 0.86 && Math.hypot(vx, vz) > 1e-4 ? Math.atan2(vx, vz) : facing(b.p), d = Math.atan2(Math.sin(head - b.turn), Math.cos(head - b.turn)); b.turn += d * Math.min(1, dt * 5); b.bank = mix(b.bank, clamp(-d * 0.9, -0.5, 0.5), Math.min(1, dt * 4));
      b.open = mix(b.open, mid > 0.12 ? 1 : 0, Math.min(1, dt * 7)); b.tilt = mix(b.tilt || 0, 0.62 * mid * (t > 0.8 ? -0.35 : 1), Math.min(1, dt * 5)); const beat = T * (t < 0.22 || t > 0.78 ? 17 : 10.5), amp = t > 0.35 && t < 0.62 ? 0.32 : 0.72; b.flap = Math.sin(beat) * amp + 0.12; b.bend = Math.sin(beat - 0.9) * 0.34; b.lift = -Math.sin(beat - 0.5) * 0.035 * mid; b.feet = mix(b.feet || 0, mid > 0.3 ? 0.5 : 0, Math.min(1, dt * 6)); b.yaw = mix(b.yaw, 0, dt * 3); b.pitch = mix(b.pitch, b.tilt * 0.8, dt * 5);
      if (t === 1) b.puff = 1;
    } else {
      b.open = mix(b.open, 0, Math.min(1, dt * 6)); b.tilt = mix(b.tilt || 0, 0, Math.min(1, dt * 7)); b.bank = mix(b.bank, 0, dt * 5); b.lift = 0; b.feet = mix(b.feet || 0, 0, dt * 8); b.flap = mix(b.flap, 0.4, dt * 5); b.p = STOPS[b.at].perch.slice();
      const f = facing(b.p), th = STOPS[b.at].thing, d = Math.atan2(Math.sin(f - b.turn), Math.cos(f - b.turn)); b.turn += clamp(d, -1, 1) * Math.min(1, dt * 1.6);
      // now and then he turns his head to what there is to see, then back to the visitor
      b.look -= dt; if (b.look < -5) b.look = 3.2; const show = th && b.look < 0 && b.look > -2.2 && b.at; let hy = Math.atan2(Math.sin(f - b.turn), Math.cos(f - b.turn)); if (show) hy = clamp(Math.atan2(Math.sin(Math.atan2(th[0] - b.p[0], th[2] - b.p[2]) - b.turn), Math.cos(Math.atan2(th[0] - b.p[0], th[2] - b.p[2]) - b.turn)), -1.25, 1.25);
      const dist = Math.hypot(cam[0] - b.p[0], cam[2] - b.p[2]); b.yaw = mix(b.yaw, clamp(hy, -1.3, 1.3), Math.min(1, dt * 5)); b.pitch = mix(b.pitch, show ? clamp((th[1] - b.p[1] - 0.35) * 0.4, -0.3, 0.45) : clamp(Math.atan2(cam[1] - b.p[1] - 0.35, dist), -0.2, 0.5) * 0.8, Math.min(1, dt * 4)); b.roll = mix(b.roll, Math.sin(T * 0.37) > 0.72 ? 0.22 : 0, dt * 2.5);
    }
    b.blink -= dt; if (b.blink < 0) b.blink = 1.8 + 3.4 * Math.abs(Math.sin(T * 7.3)); const c = b.blink < 0.16 ? Math.sin(Math.PI * b.blink / 0.16) : 0; b.lid = mix(0.36, 1, c); b.puff = Math.max(0, b.puff - dt * 0.9);
  }

  // ---------- sound, by the site's own speaker (camino-oido.js) ----------
  const AC = window.AudioContext || window.webkitAudioContext; let ctx = null; const heardOn = () => Boolean(AC && window.LegalSound && window.LegalSound.on());
  const unlock = () => { if (heardOn()) { if (!ctx) ctx = new AC(); ctx.resume().catch(() => {}); } };   // inside the tap itself: later a phone would refuse
  const hear = () => { if (C) ear.room(IDS[era], C, vivo.sounds); }, quiet = () => { if (ear) ear.quiet(); }, heard = (...a) => { if (ear && !going) ear.heard(...a); };
  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-sound-switch]') && box.open) setTimeout(() => { hear(); guia.sound(); }, 0); });

  // ---------- one picture ----------
  let side = null, eye = [0, 1.62, 0], fovE = 0, heading = 0, last4 = null, dry = false, shot = 0, life = null, now = null, foot = 0, vivo = null, ear = null, blanks = {}; const hiBox = $('[data-cm-hi]', box), WORDS = JSON.parse(hiBox.dataset.words), SAID = JSON.parse(hiBox.dataset.said || '{}');
  // the ground one walks on, when it is not flat: [metres, height]
  const floor = (q) => { const f = street ? street.h.floor : []; if (!f.length) return 0; let i = 0; while (i < f.length - 1 && q > f[i + 1][0]) i++; const a = f[i], b = f[i + 1]; return !b || q <= a[0] ? a[1] : mix(a[1], b[1], (q - a[0]) / (b[0] - a[0])); };
  const pathX = (q) => { const z = STOPS[STOPS.length - 1]; if (door && q > z.s) return mix(z.x, door.at[0], step(z.s, z.s + 1.9, q)); let i = 0; while (i < STOPS.length - 2 && q > STOPS[i + 1].s) i++; const a = STOPS[i], b = STOPS[i + 1]; return mix(a.x, b.x, step(a.s, b.s, q)); };
  function size() { const r = box.getBoundingClientRect(); W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height)); let d = Math.min(devicePixelRatio || 1, 2) * res; if (level) d = Math.min(d, Math.sqrt((level > 1 ? 3.4e6 : 2.6e6) / (W * H))); canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); if (luz) luz.size(canvas.width, canvas.height, level); }
  window.addEventListener('resize', () => { if (box.open) { size(); if (card >= 0) clear2(); } });
  function frame(now) {
    if (!running) return; raf = requestAnimationFrame(frame); const real = last ? (now - last) / 1000 : 0.016, dt = Math.min(0.05, real); last = now; draw(dt);
    // a phone that cannot keep up gets fewer pixels, never a stutter
    if (opened > 0) opened -= real; else if (real > 0.027 && real < 0.5) { if (++slow > 24) { slow = 0; if (level > 1) { level--; opened = 2; try { localStorage.setItem(KEPT, level + ' ' + Date.now()); } catch { /* private window */ } size(); } else if (res > 0.5) { res = Math.max(0.5, res - 0.15); size(); } } } else slow = Math.max(0, slow - 0.5);
  }
  // where the words of a neighbour stand in the page, and whether they stand free there: in the picture, off Leo
  const over = (a) => page([a.at[0], a.at[1] + (a.live ? (a.seat ? 1.42 : 1.86) * a.k : a.m === 'burro' ? 1.8 : 0.75), a.at[2]]);
  const clear = (p, m) => p[0] > 24 + m && p[0] < W - 24 - m && p[1] > 60 && p[1] < H - 130 && !(Math.abs(p[0] - bird.sx) < bird.sr + 70 && Math.abs(p[1] - bird.sy) < bird.sr + 30);
  // once said, the words stay readable while one walks on: held at the edge of the picture, and lifted above Leo
  const room = (p) => { p[1] = clamp(p[1], 112, H - 150); if (Math.abs(p[0] - bird.sx) < bird.sr + 110 && p[1] > bird.sy - bird.sr * 1.15 && p[1] - 60 < bird.sy + bird.sr) p[1] = bird.sy - bird.sr * 1.15 - 6; return p[1] > 104; };
  function draw(dt) {
    T += dt;
    // walking: a hold, a key, the wheel, or on its own to a chosen stop
    const near = STOPS.reduce((m, q, i) => (i && !seen.has('p' + i) ? Math.min(m, Math.abs(s - q.s)) : m), 9), pace = 2.35 * mix(0.55, 1, step(0, 1.6, near)); want = hold && hold.on ? pace : keys.has(1) ? pace : keys.has(-1) ? -2 : 0;
    if (going) want = v; else if (auto !== null) { const d = STOPS[auto].s - s; want = clamp(d * 1.1, -4.2, 4.2); if (Math.abs(d) < 0.03) { auto = null; want = 0; } }
    v += (want - v) * Math.min(1, dt * (want ? 4 : 5)); if (Math.abs(v) < 0.004 && !want) v = 0; s = clamp(s + v * dt, 0, END); if (door && !going && s > END - 0.9 && v > 0) pass(era + 1); if (s === 0 || s === END) v = auto === null ? 0 : v;
    STOPS.forEach((q, i) => { if (s > q.s + 0.9) seen.add('p' + i); });
    let n = 0; for (let i = 1; i < STOPS.length; i++) if (s > (STOPS[i - 1].s * 0.62 + STOPS[i].s * 0.38)) n = i; if (n !== stop) { stop = n; }
    if (bird.at !== (s < 1.2 ? 0 : Math.max(1, stop)) && bird.t === 1) land(s < 1.2 ? 0 : Math.max(1, stop));
    dots.forEach((b, i) => { if (i === stop) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });

    // where the visitor stands and what draws their eyes
    const bob = calm.matches ? 0 : Math.min(1, Math.abs(v) / 2) * 0.022, x = pathX(s); eye = [x + Math.sin(s * 2.3) * bob * 0.6, floor(s) + 1.62 + Math.abs(Math.sin(s * 2.3)) * bob, -s];
    const ratio = W / H, tall = ratio < 0.85, fov0 = tall ? 1.08 : ratio < 1.4 ? 0.95 : 0.86; let fov1 = fov0, ty = 0, tp = tall ? -0.03 : -0.01, w = 0; const st = STOPS[stop], f = st.thing ? 1 - step(0.4, 3.4, Math.abs(s - st.s)) : 0;
    if (st.thing) { const a = st.thing, b = st.perch, q = mix3(a, [b[0], b[1] + 0.28, b[2]], st.look); ty = Math.atan2(q[0] - eye[0], -(q[2] - eye[2])); tp = Math.atan2(q[1] - eye[1], Math.hypot(q[0] - eye[0], q[2] - eye[2])); w = f * (Math.abs(v) > 1 && auto === null ? 0.55 : 1); }
    else if (st.door) { const d = door.at; ty = Math.atan2(d[0] - eye[0], -(d[2] - eye[2])); tp = 0.10; w = s > -d[2] - 0.6 ? 0 : step(6.5, 3, Math.abs(s - st.s)); }
    else { const b = STOPS[0].perch; ty = Math.atan2(b[0] - eye[0], -(b[2] - eye[2])) * 0.62; tp = -0.05; w = 1 - step(0.5, 4, s); }
    // Leo is never cut off: at a stop the view turns, and opens if it must, until he and the object both fit
    if (w > 0) {
      const side = (p, m) => { const dx = p[0] - eye[0], dz = -(p[2] - eye[2]), a = Math.atan2(dx, dz), k = Math.atan(m / Math.max(0.5, Math.hypot(dx, dz))); return [a - k, a + k]; }, fit = [side(st.perch, 0.30)]; if (st.thing) fit.push(side(st.thing, 0.12)); if (st.door) fit.push(side(door.at, 0.75));
      const lo2 = Math.min(...fit.map((q) => q[0])), hi2 = Math.max(...fit.map((q) => q[1])), need = (hi2 - lo2) / 2 / 0.92; let hf = Math.atan(Math.tan(fov0 / 2) * ratio);
      if (need > hf) { fov1 = Math.min(1.5, 2 * Math.atan(Math.tan(Math.min(1.3, need)) / ratio)); hf = Math.atan(Math.tan(fov1 / 2) * ratio); fov1 = mix(fov0, fov1, w); }
      const a = hi2 - hf * 0.92, b = lo2 + hf * 0.92; ty = a <= b ? clamp(ty, a, b) : (lo2 + hi2) / 2;
    }
    // up close: the eye goes as near as it can while the piece and Leo both stay whole in what the card leaves free
    const led = guia.touring && guia.telling, close = st.thing && Math.abs(s - st.s) < 0.6 && (card === stop - 1 || led) ? 1 : 0; near2 = calm.matches ? close : mix(near2, close, Math.min(1, dt * 1.9)); let shift = null; { const k = calm.matches ? 1 : Math.min(1, dt * 6); if (card < 0) orb = orbUp = 0; orbE = mix(orbE, orb, k); orbEU = mix(orbEU, orbUp, k); }
    if (near2 > 0.002 && st.thing) {
      const [fx0, fy0, fx1, fy1] = card >= 0 ? free : [0, 0.06, 1, H < 460 ? 0.72 : 0.7], aw = fx1 - fx0, ah = fy1 - fy0, a = st.thing, b = st.perch; let best = null;
      for (let turn = 1; turn > -0.01; turn -= 0.05) { if (best && best.f <= (tall ? 1.55 : 1.3)) break; best = null; for (let k = 0.62; k >= 0 && !(best && best.f <= 0.92); k -= 0.06) {
        const ex = mix(eye[0], a[0], k) - a[0], ez = mix(eye[2], a[2], k) - a[2], co = Math.cos(orbE * turn), si = Math.sin(orbE * turn), e = [a[0] + ex * co - ez * si, mix(eye[1], Math.max(a[1], b[1]) + 0.5, k) + orbEU * turn, a[2] + ex * si + ez * co], hs = [], vs = [];
        for (const [p, m, lo, hi] of [[a, 0.31, -0.24, 0.24], [b, 0.36, -0.17, 0.66]]) { const dx = p[0] - e[0], dz = e[2] - p[2], d = Math.max(0.3, Math.hypot(dx, dz)), c = Math.atan2(dx, dz), w2 = Math.atan(m / d); hs.push(c - w2, c + w2); vs.push(Math.atan2(p[1] + lo - e[1], d), Math.atan2(p[1] + hi - e[1], d)); if (d < 0.95) hs.push(9); }
        const h0 = Math.min(...hs), h1 = Math.max(...hs), v0 = Math.min(...vs), v1 = Math.max(...vs); if (h1 > 8 || h1 - h0 > 2.4) continue;
        const f = 2 * Math.atan(1.06 * Math.max(Math.tan((v1 - v0) / 2) / ah, Math.tan((h1 - h0) / 2) / (ratio * aw))); if (!best || f < best.f) best = { f, e, y: (h0 + h1) / 2, p: (v0 + v1) / 2 };
      } }
      if (best) { const z = ease(near2); eye = mix3(eye, best.e, z); ty = mix(ty * w, best.y, z); tp = mix(tp * w, best.p, z); fov1 = mix(fov1, clamp(best.f, led ? 0.78 : 0.6, 1.6), z); w = Math.max(w, 0.001); ty /= w; tp /= w; shift = M.move(z * (fx0 + fx1 - 1), z * (1 - fy0 - fy1), 0); }
    }
    if (Math.abs(v) > 0.3 && !(hold && hold.far > 14)) { dy *= Math.exp(-dt * 0.9); dp *= Math.exp(-dt * 0.9); }
    const q = Math.min(1, dt * 2.4); yaw = mix(yaw, ty * w, q); fovE = fovE ? mix(fovE, fov1, q) : fov1; const fov = Math.min(1.7, fovE * (1 + back2)); pitch = mix(pitch, mix(tall ? -0.03 : 0, tp, w), q); const Y = yaw - dy, P = clamp(pitch + dp, -1.2, 1.35) - (H < 460 ? 0.15 * w * (1 - near2) : 0);
    heading = Y; const tread = Math.floor(s * 2.3 / Math.PI); if (tread !== foot) { foot = tread; if (Math.abs(v) > 0.35) heard('p-' + C.ground, eye[0] + (tread % 2 ? 0.12 : -0.12), eye[2], 0.5, 0.92 + 0.16 * Math.abs(Math.sin(tread * 12.9))); }
    fly(dt);

    // the hour of the era, by how far one has walked
    { const n = guia.now, w = n && guia.words(n.k); vivo.step({ dt, s, stop, card: era === HALL ? -1 : card, now: n, at: w ? w.at : [0], sec: w ? w.sec : 0, sound: (name, q, loud) => heard(name, q[0], q[2], loud, 1, q[1]) }); }
    const plain = window.CaminoHour(C.light, s); hour = vivo.light(plain); const g = hour, dawn = g.dawn, out = C.out ? step(C.out[0], C.out[1], s) : 0, fl = 1 + 0.05 * Math.sin(T * 11) + 0.04 * Math.sin(T * 17.3 + 1) + 0.03 * Math.sin(T * 29);
    ear.step({ s, step, rain: vivo.rain, going: Boolean(going), door: Math.max(door ? step(7, 1.8, Math.abs(-door.at[2] - s)) : 0, era === HALL ? STOPS.reduce((m, q, i) => (i ? Math.max(m, step(2.6, 0.8, Math.abs(q.s - s))) : m), 0) : 0, era && s < 4 && era !== HALL ? step(5, 1, s) : 0) });
    const root4 = M.all(M.move(bird.p[0], bird.p[1] + (bird.lift || 0), bird.p[2]), M.ry(bird.turn), M.rx(bird.tilt || 0), M.rz(bird.bank), M.size(SCALE)), flying = bird.t < 1, up1 = M.at(root4, [0, 0, 0]);
    const lp = flying ? [bird.p[0], bird.p[1] - 0.26, bird.p[2]] : [bird.p[0] + Math.cos(bird.turn) * 0.24, bird.p[1], bird.p[2] - Math.sin(bird.turn) * 0.24], lo = g.lamp;
    if (bird.lp) { const k = Math.min(1, dt * (flying ? 9 : 6)); bird.lp = mix3(bird.lp, lp, k); } else bird.lp = lp; const lamp = [bird.lp[0], bird.lp[1] + 0.11, bird.lp[2]];
    const V = M.look(eye, Y, P), VP0 = M.mul(M.lens(fov, ratio, 0.08, FAR), V), VP = shift || up2 > 0.001 ? M.mul(M.move(shift ? shift[12] : 0, (shift ? shift[13] : 0) + up2 * 2, 0), VP0) : VP0, right = [Math.cos(Y), 0, Math.sin(Y)], upv = [V[1], V[5], V[9]];
    const outAt = C.out ? (street.glows.find((q) => q[4] === C.out[2]) || [0, 0, 0]).slice(0, 3) : [0, 0, 0], wm = g.warm * fl;
    const view = { uVP: VP, uInv: M.inv(VP), uEye: eye, uTime: T, uSky: g.sky, uGround: g.ground, uSunDir: street.h.sun, uSun: g.sun, uLamp: [lamp[0] + (eye[0] - lamp[0]) * 0.10, lamp[1] + 0.12, lamp[2] + (eye[2] - lamp[2]) * 0.10], uLampC: [1.35 * fl * lo, 0.66 * fl * lo, 0.23 * fl * lo], uWarm: g.lampC.map((q) => q * wm), uOut: out, uOutAt: outAt, uFogC: g.fogC, uFog: g.fog, uDawn: dawn, uDawnC: [0.95 * dawn, 0.52 * dawn, 0.30 * dawn], uDawnD: norm([Math.sin(g.glow), 0.28, -Math.cos(g.glow)]), uZenith: g.zenith, uHorizon: g.horizon, uNight: g.night, uCloud: g.cloud, uCloudC: g.cloudC, uDisc: g.disc, uGlowAz: g.glow, uHillH: 0, uHillK: g.hillK, uHillC: g.hillC, uDeep: g.deep, uWind: calm.matches ? 0 : 1, uSelf: [g.self, g.self, g.self], uRight: right, uUp: upv, uSpot: g.spot, uSpotC: g.spotC, uRain: vivo.rain, uHaze: luz ? (C.haze === undefined ? 0.13 : C.haze) : 0 };
    const asShot = (c) => c.map((q) => q / (C.expo || 1));   // a room whose pictures came out too bright is shown darker
    if (hang && level) Object.assign(view, { fotos: hang, foto: hang.step(s, dt), uPix: 2 * Math.tan(fov / 2) / canvas.height, uNowSky: asShot(plain.sky), uNowGround: asShot(plain.ground), uNowSun: asShot(plain.sun), uNowWarm: asShot(plain.lampC.map((q) => q * plain.warm)) });
    // the room with all that grows in it, and behind it the country and the sky; a mirror needs fewer leaves
    const share = () => (E.over ? 0.35 : level ? 1 : 0.6), plants = (q) => { street.draw(q); if (!dry) green.draw(q, share()); }, beyond = (q) => { if (!dry) green.land(q, share()); world.sky(q); };
    Object.assign(view, heaven(g, street.h.sun)); const gl = E.gl; last4 = VP; let warm = [], lights = [];
    if (life) {   // everybody else: they move, look up, wave, and never stand between the visitor and what they came to see
      const st2 = STOPS[stop], here = st2.thing && Math.abs(s - st2.s) < 2.6 ? [st2.thing, st2.perch] : s < 3 ? [STOPS[0].perch] : bird.t === 1 && Math.abs(-bird.p[2] - s) < 6 ? [bird.p] : [];
      now = { s, v, x, dt: calm.matches ? 0 : dt, still: calm.matches, eye, end: END, view, floor, leo: STOPS[bird.at].perch, focus: here, glows: street.glows, lamp: lo * fl + 0.001, busy: card >= 0 || Boolean(kase) || !!going || guia.telling, sees: (a) => { const q = a.at && a.shown && last4 && over(a); return !!q && clear(q, 16); }, stencil: true, scale: scale3, flat, sound: (n, a, loud) => { const q = a.at || [a.x, 0, -a.s]; heard(n, q[0], q[2], loud); }, line: (a) => { if (ear && a.at) ear.line(SAID[a.say], a.at, a.k < 0.9 ? 1.1 : 1); } };
      life.step(now);
    }
    const pose = { root: root4, yaw: bird.yaw, pitch: bird.pitch, roll: bird.roll, open: bird.open, flap: bird.flap, bend: bird.bend || 0, feet: bird.feet || 0, lid: bird.lid, puff: bird.puff * 0.22 + 0.01 * Math.sin(T * 1.7), pupil: g.lamp > 0.5 ? 0.33 : 0.27, wind: flying ? 2.2 : 0.8, gaze: [clamp(-bird.roll, -0.2, 0.2), 0.04] };
    const face = { uLamp: [bird.p[0] + (eye[0] - bird.p[0]) * 0.36 + 0.12, bird.p[1] + 0.62, bird.p[2] + (eye[2] - bird.p[2]) * 0.36], uLampC: view.uLampC.map((c) => c * 1.7), uSky: mix3(view.uSky, g.leo, g.leoK), uSun: view.uSun.map((c) => c * 1.2 + 0.02) };
    const papers = () => { for (const q of street.h.sheets) { const z = -q.at[2]; const y = vivo.sheet(q); if (art[q.n] && s > z - 24 && s < z + 5) flat.sheet(view, y ? y.m : M.all(M.move(...q.at), ...LIE(q), scale3(q.w, q.h)), art[q.n], q.own * fl, (C.lit || []).includes(q.n) ? [1, 1, 1] : [1.0 * g.warm, 0.64 * g.warm, 0.34 * g.warm], (C.flat || []).includes(q.n) ? 0 : 1, y && y.ink, y && y.paper); } };
    const extra = () => { if (C.more) C.more({ s, T, view, flat, M, scale: scale3, step, mix, E, glow: art.glow }); };
    const doors = () => {
      if (door) gateway(view, door.at, door.turn, art.next, step(4.6, 1.7, Math.abs(-door.at[2] - s)), fl);
      if (era === HALL) street.h.portals.forEach((g, i) => { const z = -g.at[2]; if (z > s - 2.5 && z < s + 30) gateway(view, g.at, g.turn, art['y' + i], going || fiesta ? 1 : step(2.5, 0.9, Math.abs(STOPS[i + 1].s - s)), fl, art['v' + i]); });
      else if (era && s < 9) gateway(view, [STOPS[0].x, floor(0), 1.7], 0, art.here, 0, fl);
    };
    const owl = () => { if (!root.caminoTest.bare) leo.draw(Object.assign({}, view, face), pose); }, tell = () => { const n = vivo.halos.length; vivo.draw(view, s); vivo.halos.length = n; };
    let sunny = false; if (luz && !dry) {
      // first what the light sees of all that moves, then the room as the shining things see it, then the floor's mirror
      const sd = street.h.sun, k = step(0.12, 0.6, g.sun[0]) * (era === HALL ? 0.8 : 1); sunny = luz.shadows(sd, eye, Y, k, () => { if (life) { now.cast = true; life.draw(now); now.cast = false; } tell(); extra(); doors(); owl(); });
      const spare = () => { if (level < 2) return; const st3 = STOPS[stop], at = near2 > 0.5 && st3.thing ? [st3.thing[0] * 0.75, st3.thing[1] + 0.35, st3.thing[2] + 0.3] : [eye[0], eye[1], eye[2] - 1.2]; luz.look(view, at, () => { plants(view); papers(); doors(); if (street.h.water) world.sea(view, street.h.water); beyond(view); }); };
      if (!luz.full) for (let i = 0; i < 6; i++) spare(); else if (++shot % 3 === 0) spare();
      const w = street.h.water, pool = w && Math.min(Math.abs(eye[0] - w[0]), Math.abs(eye[0] - w[2])) < 14 ? w[4] : null, shine = pool !== null ? 0.8 : Math.max(C.mirror || 0, vivo.rain * 0.7);
      luz.mirror(view, pool !== null ? pool : floor(s), shine, () => { plants(view); papers(); tell(); extra(); doors(); if (life) { now.cast = true; life.draw(now); now.cast = false; } owl(); beyond(view); });
    }
    if (luz) luz.begin(); else gl.viewport(0, 0, canvas.width, canvas.height);
    gl.enable(gl.DEPTH_TEST); gl.clearColor(0.01, 0.015, 0.03, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    plants(view); papers(); lights = vivo.draw(view, s); if (fiesta) lights.push(...line(view, fl)); extra();
    if (life) { now.sunny = sunny; warm = life.draw(now); }
    doors();
    if (!root.caminoTest.bare) flat.shadow(view, M.all(M.move(bird.p[0], (flying ? 0.09 : bird.p[1]) + 0.006, bird.p[2]), M.rx(-Math.PI / 2), scale3(flying ? 0.7 : 0.42, flying ? 0.7 : 0.42)), (flying ? 0.30 : 0.62) * (sunny ? 0.7 : 1));
    owl(); if (lo > 0.02) flat.lantern(Object.assign({}, view), M.all(M.move(...bird.lp), M.ry(bird.turn)), lo * fl);
    if (street.h.water) world.sea(view, street.h.water); beyond(view);
    if (luz && C.beams && level > 0) { const k = clamp(g.sun[0] * 0.5, 0, 1) * (1 - vivo.rain) * (C.beamK || 1); if (k > 0.03) flat.beams(view, C.beams, C.beamDir || street.h.sun, g.sun.map((q) => q * 0.055 * k)); }
    if (life && !calm.matches) warm = warm.concat(life.air(now)); vivo.wet(view, eye); warm = warm.concat(lights);
    const hal = street.glows.map((g) => ({ p: [g[0], g[1], g[2]], s: g[3] * 1.7, c: [1.0, 0.50, 0.17], a: (C.out && g[4] === C.out[2] ? 1 - out : 1) * wm * 0.85 })).concat({ p: [lamp[0], lamp[1] - 0.04, lamp[2]], s: 0.62, c: [1, 0.5, 0.17], a: 0.75 * lo * fl }).concat(warm).filter((g) => g.a > 0.02 && g.p[2] < eye[2] + 1); flat.halos(view, hal);
    if (luz && !dry) {
      const sd = street.h.sun, c = M.at(VP, [eye[0] + sd[0] * 100, eye[1] + sd[1] * 100, eye[2] + sd[2] * 100]), sx = c[0] / c[3] * 0.5 + 0.5, sy = c[1] / c[3] * 0.5 + 0.5, seen = c[3] > 0 ? step(1.6, 1.0, Math.max(Math.abs(sx - 0.5), Math.abs(sy - 0.5)) * 2) : 0, th = STOPS[stop].thing;
      luz.end({ glow: 0.030 + 0.045 * g.night + 0.012 * dawn, knee: g.night > 0.5 ? 0.7 : 1.7, rays: level > 1 ? seen * g.disc * (1 - vivo.rain) * 0.5 : 0, sun: [sx, sy], focus: th ? Math.hypot(th[0] - eye[0], th[1] - eye[1], th[2] - eye[2]) + 0.35 : 1, open: level > 1 && th ? near2 * near2 * 0.85 : 0, near: 0.08, far: FAR, still: calm.matches });
    }

    // what can be touched: the browser's own buttons, laid over the picture
    const put = (el, p, show) => { const c = M.at(VP, p), on = show && c[3] > 0.2, px = (c[0] / c[3] * 0.5 + 0.5) * W, high = (0.5 - c[1] / c[3] * 0.5) * H, py = high < 84 && high > -H * 0.3 ? 84 : high, ok = on && px > 6 && px < W - 6 && py > 40 && py < H - 60; if (el.hidden !== !ok) el.hidden = !ok; if (ok) el.style.transform = 'translate(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px)'; return c; };
    spots.forEach((b, i) => { const q = STOPS[i + 1]; put(b, q.thing, card < 0 && !going && !q.year && s > q.s - Math.min(6.5, (q.s - STOPS[i].s) * 0.62) && s < q.s + 2.4); });
    const c = M.at(VP, [bird.p[0], bird.p[1] + 0.26, bird.p[2]]); bird.sx = c[3] > 0 ? (c[0] / c[3] * 0.5 + 0.5) * W : -9999; bird.sy = (0.5 - c[1] / c[3] * 0.5) * H; bird.sr = 0.28 / Math.max(0.3, c[3]) * H / Math.tan(fov / 2) / 2 * 1.2;
    // the guide's words never lie over Leo: the whole picture moves up a little while she speaks
    { const f2 = fiesta && !when.hidden && !going && when.getBoundingClientRect(), top = card < 0 && (guia.top || (f2 && f2.height && f2.top)), low = bird.sy + bird.sr * 1.05 + up2 * H, th = STOPS[stop].thing && page(STOPS[stop].thing), thy = th ? th[1] + up2 * H : 0, room2 = th ? thy - (H < 460 ? 40 : 74) : H * 0.2, to = top && bird.t === 1 && bird.sx > 0 && bird.sx < W && low < H * 1.3 ? clamp(Math.max(low, Math.min(thy + 16, H)) + 10 - top, 0, Math.max(0, room2)) / H : 0; up2 = calm.matches ? to : mix(up2, to, Math.min(1, dt * 3));
      // a piece that hangs high over a long sentence: the camera opens a little until Leo stands clear of the words too
      const lack = top && to > 0 && th ? Math.max(low, Math.min(thy + 16, H)) + 10 - top - Math.max(0, room2) : -99; back2 = clamp(back2 + (lack > 0 ? lack / H * 2.5 : lack < -40 ? -0.25 : 0) * dt, 0, 0.35); }
    // what a neighbour says stands over their head, and never over Leo
    const hi = life && card < 0 && !going && life.talk, hp = hi ? (side = (hi.a.at && hi.a.d > 1.2 && over(hi.a)) || (side && [side[0] < W / 2 ? 0 : W, side[1]])) : (side = null), off = !hp || !room(hp); if (hiBox.hidden !== off) hiBox.hidden = off;
    if (!off) { if (hiBox.dataset.at !== hi.key) { hiBox.dataset.at = hi.key; hiBox.textContent = WORDS[hi.key]; } const hw = hiBox.offsetWidth / 2 + 8; hiBox.style.transform = 'translate(' + clamp(hp[0], hw, W - hw).toFixed(1) + 'px,' + hp[1].toFixed(1) + 'px) translate(-50%, -100%)'; } else hiBox.dataset.at = '';
    if (bird.t === 1 && Math.abs(s - STOPS[bird.at].s) < 6.2) speak(bird.at);
    const fin = stop === STOPS.length - 1 && s > STOPS[stop].s - 1.2; box.classList.toggle('is-end', fin && era === LAST); box.classList.toggle('is-door', fin && era < LAST); const at2 = era === HALL && stop > 0 && Math.abs(s - STOPS[stop].s) < 1.7; if (box.classList.contains('is-portal') !== at2) box.classList.toggle('is-portal', at2); if (at2 && inn.dataset.at !== String(stop)) { inn.dataset.at = stop; inn.textContent = inn.dataset.say.replace('{y}', $('[data-cm-era="' + IDS[stop - 1] + '"]', box).dataset.year); }
    guia.step(dt, { era, stop, stops: STOPS.length, piece: Boolean(STOPS[stop].thing) && era !== HALL, door: Boolean(door), off: s - STOPS[stop].s, v, still: auto === null && Math.abs(v) < 0.15 && Math.abs(s - STOPS[stop].s) < 0.4, card: card >= 0, going });
    if (stop > 1 && era < LAST && !going) parts(IDS[era + 1]).forEach((p) => p.catch(() => {}));
  }
  // how a drawn paper lies: flat with its top turned, or upright and looking to a side
  const LIE = (q) => { const r = q.turn * Math.PI / 180; return q.face === 'up' ? [M.ry(r), M.rx(-Math.PI / 2)] : [M.ry({ s: 0, e: 1, n: 2, w: -1 }[q.face] * Math.PI / 2), M.rz(r)]; };
  // the door between two times: it opens as one comes near, on light
  function gateway(view, at, turn, year, open, fl, seen2) {
    if (C.door) view = Object.assign({}, view, { uSky: view.uSky.map((q) => q * C.door), uGround: view.uGround.map((q) => q * C.door), uSun: view.uSun.map((q) => q * C.door) });
    const A = M.all(M.move(...at), M.ry(turn)), h = gate.h, a = open * 1.62, W = 0.85;
    gate.draw(view, A, h.parts[0], true); gate.draw(view, M.all(A, M.move(-W, 0, 0), M.ry(-a)), h.parts[1], true); gate.draw(view, M.all(A, M.move(W, 0, 0), M.ry(a)), h.parts[2], true);
    if (year) flat.sheet(view, M.all(A, M.move(0, 2.96, 0.206), scale3(1.24, 0.31)), year, 0.25, [1, 0.9, 0.7], 0);
    if (open > 0.01) flat.sheet(view, M.all(A, M.move(0, 1.31, -0.14), scale3(1.7, 2.62)), seen2 || art.glow, seen2 ? 0.52 : 1.1 + 0.1 * fl, seen2 ? [1, 1, 1] : [1, 0.92, 0.74], 0);
  }
  const norm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
  const scale3 = (x, y, z) => { const m = M.id(); m[0] = x; m[5] = y; m[10] = z || 1; return m; };
  // for our own checks: stand somewhere and draw one picture
  root.caminoTest = { get hung() { return !hang || !level || hang.ready(s); }, get level() { return level; }, set level(n) { level = Math.min(n, luz ? 3 : 0); size(); }, frames(n) { running = false; cancelAnimationFrame(raf); for (let i = 0; i < n; i++) sim(1 / 20); }, get life() { return life; }, get now() { return now; }, get guia() { return guia; }, get vivo() { return vivo; }, get ear() { return ear; }, get near() { return near2; }, orbit(a, b) { orb = a; orbUp = b; }, open, shut, wake, leo: () => ({ x0: Math.round(bird.sx - bird.sr * 0.78), x1: Math.round(bird.sx + bird.sr * 0.78), y0: Math.round(bird.sy - bird.sr * 1.05), y1: Math.round(bird.sy + bird.sr * 1.05), W, H, spot: spots.map((b) => (b.hidden ? 0 : 1)).join('') }), ends: (q) => page(q), go: (i) => stand(i).then(() => { running = false; }), get stops() { return STOPS; }, at(q, frames, turn, tilt) { running = false; dy = turn || 0; dp = tilt || 0; cancelAnimationFrame(raf); auto = null; hold = null; v = 0; s = q; const k = frames || 90; for (let i = 0; i < k; i++) { if (i < k - 1) sim(1 / 20); else draw(1 / 20); } E.gl.finish(); return E.gl.getError(); } };
  function sim(dt) { dry = true; const ld = life && life.draw, la = life && life.air; if (life) { life.draw = () => []; life.air = () => []; } const n = { street: street.draw, sky: world.sky, sea: world.sea, gate: gate.draw, leo: leo.draw, f: { ...flat } }; street.draw = world.sky = world.sea = gate.draw = leo.draw = () => {}; ['sheet', 'flag', 'lantern', 'halos', 'shadow'].forEach((k) => { flat[k] = () => {}; }); draw(dt); street.draw = n.street; world.sky = n.sky; world.sea = n.sea; gate.draw = n.gate; leo.draw = n.leo; Object.assign(flat, n.f); if (life) { life.draw = ld; life.air = la; } dry = false; }
})();
