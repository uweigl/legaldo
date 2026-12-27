// The 3D walk (/leyes/historia/camino): the page reads whole without it, its files are there and stay light, and the
// shapes fit what the drawing code reads.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), zlib = require('node:zlib');
process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'firm-camino-')); process.env.RATE_LIMIT = 'off';
const { app } = require('../server');
let server, base; const get = (u) => fetch(base + u);
before(() => new Promise((ok) => { server = app.listen(0, () => { base = 'http://127.0.0.1:' + server.address().port; ok(); }); }));
after(() => { server.close(); fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true }); });
const PUB = path.join(__dirname, '../public');

const unpack = (b, st) => { const r = Buffer.alloc(b.length), n = Math.floor(b.length / st); for (let j = 0, k = 0; j < st; j++) for (let i = 0, v = 0; i < n; i++) r[i * st + j] = v = (v + b[k++]) & 255; b.copy(r, n * st, n * st); return r; };
const open = (file) => { const b = fs.readFileSync(path.join(PUB, file)), n = b.readUInt32LE(0), h = JSON.parse(b.subarray(4, 4 + n)); let o = 4 + n; h.bufs = h.sizes.map((s) => { const x = b.subarray(o, o + s); o += s + (-s & 3); return x; }); assert.equal(o, b.length); assert.ok(h.pack, file + ' went through scripts/camino/apretar.py'); h.bufs = h.bufs.map((x, i) => (h.pack[i] ? unpack(x, h.pack[i]) : x)); return h; };

const E = require('../config/law-eras'), leyes = require('../config/leyes'), W = require('../config/law-walk'), IDS = E.ERAS.map((e) => e.id), ALL = [...IDS, 'vestibulo'], G = require('../config/law-walk-guide'), VOICE = require('../config/law-walk-voice.json');
const esc = (t) => t.replace(/&/g, '&amp;').replace(/'/g, '&#39;').replace(/"/g, '&#34;');
const files = async () => JSON.parse((await (await get('/leyes/historia/camino')).text()).match(/data-files="([^"]+)"/)[1].replace(/&#34;|&quot;/g, '"'));

test('the walk: eight eras of five stops, each a sourced moment of the history, in three languages, before any script', async () => {
  assert.deepEqual(Object.keys(W), IDS);
  for (const l of ['es', 'en', 'de']) {
    const html = await (await get('/leyes/historia/camino?hl=' + l)).text();
    for (const e of E.ERAS) { assert.ok(html.includes(esc(W[e.id].hello[l]))); for (const x of W[e.id].stops) {
      const m = e.moments.find((q) => q.law === x.law && q.year === x.year && (x.n === undefined || (q.n || 0) === x.n)); assert.ok(m, e.id + ' ' + x.law + ' ' + x.year); assert.ok(E.lineOf(leyes, m));
      assert.ok(html.includes(esc(m[l])), m[l]); assert.ok(html.includes(esc(x.say[l])), x.say[l]); } }
    const n = (r) => (html.match(r) || []).length; assert.equal(n(/data-cm-spot/g), 48); assert.equal(n(/data-cm-say/g), 64); assert.equal(n(/data-cm-dot/g), 64); assert.equal(n(/data-cm-to=/g), 9); assert.equal(n(/data-cm-you/g), 1); assert.equal(n(/data-cm-when/g), 1); assert.equal(n(/data-cm-try=/g), 5); assert.equal(n(/data-cm-slide/g), 5);
  }
});

test('the walk starts in the era one asks for, and the history leads to each', async () => {
  const at = async (q) => (await (await get('/leyes/historia/camino' + q)).text()).match(/data-start="([^"]+)"/)[1];
  assert.equal(await at(''), 'vestibulo'); assert.equal(await at('?epoca=hoy'), 'hoy'); assert.equal(await at('?epoca=x%22'), 'vestibulo');
  const h = await (await get('/leyes/historia')).text(); for (const id of IDS) assert.ok(h.includes('/leyes/historia/camino?epoca=' + id), id);
});

const hours = () => { global.window = {}; delete require.cache[require.resolve('../public/js/camino-eras.js')]; require('../public/js/camino-eras.js'); const w = global.window; delete global.window; delete require.cache[require.resolve('../public/js/camino-eras.js')]; return { eras: w.CaminoEras, skies: w.CaminoCielos }; };
test('the walk: every file exists and every era opens with less than 3 MB', async () => {
  const { eras: ERAS, skies: SKIES } = hours(), f = await files(), size = (u) => { const b = fs.readFileSync(path.join(PUB, u.split('?')[0])); return /\.(js|bin)/.test(u) ? zlib.gzipSync(b).length : b.length; }, sum = (l) => l.reduce((a, u) => a + size(u), 0);
  const base0 = sum([f.gl, f.eras, f.guia, f.oido, f.vivo, f.leo, f.puerta, f.tierra, ...f.flora]), door = open('camino/puerta.bin').mats; assert.deepEqual(Object.keys(f.scenes), ALL);
  for (const id of ALL) { const h = open(`camino/${id}.bin`), t = base0 + sum(f.scenes[id]) + (id === 'vestibulo' ? sum(f.doors) : 0) + sum([...new Set(ERAS[id].light.map((l) => l[1].pic))].map((k) => { assert.ok(SKIES[k], k); return f.cielo[k]; })) + sum([...new Set([...h.mats, ...door])].flatMap((m) => f.mats[m])); assert.ok(t < 3e6, id + ' ' + t + ' bytes'); }
  assert.equal((await get(f.scenes.hoy[0].split('?')[0])).status, 200);
});

test('the walk: the finer light exists for every room, comes after entering, and the older drawing needs none of it', async () => {
  const f = await files(), cam = fs.readFileSync(path.join(PUB, 'js/camino.js'), 'utf8'), luz = fs.readFileSync(path.join(PUB, 'js/camino-luz.js'), 'utf8'), size = (u) => { const b = fs.readFileSync(path.join(PUB, u.split('?')[0])); let i = 12; while (b.toString('latin1', i, i + 4) !== 'VP8 ') { const n = b.readUInt32LE(i + 4); i += 8 + n + (n & 1); } return [b.readUInt16LE(i + 14) & 0x3fff, b.readUInt16LE(i + 16) & 0x3fff]; };
  assert.deepEqual(Object.keys(f.fino).sort(), [...ALL].sort());
  for (const id of ALL) assert.deepEqual(size(f.fino[id]), size(f.scenes[id][1]).map((n) => n * 2), id);   // four points for each one, so both fit the same shapes
  assert.match(cam, /swiftshader/); assert.match(cam, /level && !window\.CaminoLuz \? script\(FILES\.luz\)/); assert.match(cam, /if \(!u \|\| level < 2\) return/);
  assert.ok(!/blob:|eval\(|WebAssembly|https?:/.test(luz));
});

test('the walk: the pictures of every room stand where one stops, come after entering, and only for the finer drawing', async () => {
  const at = require('../config/law-walk-fotos.json'), f = await files(), cam = fs.readFileSync(path.join(PUB, 'js/camino.js'), 'utf8'), foto = fs.readFileSync(path.join(PUB, 'js/camino-foto.js'), 'utf8'); assert.deepEqual(Object.keys(at).sort(), [...ALL].sort());
  for (const id of ALL) {
    const h = open(`camino/${id}.bin`), s = at[id].map((q) => q[0]); assert.deepEqual(s, [...s].sort((a, b) => a - b), id); assert.ok(s.every((x, i) => !i || x - s[i - 1] <= 10), id + ': too far apart');
    for (const q of h.stops) assert.ok(s.some((x) => Math.abs(x - q.s) < 2.6), `${id}: no picture near the stop at ${q.s}`);
    s.forEach((x, i) => { const n = fs.statSync(path.join(PUB, `camino/f/${id}-${i}.webp`)).size; assert.ok(n > 15e3 && n < 420e3, `${id}-${i}: ${n} bytes`); });
  }
  assert.equal(fs.readdirSync(path.join(PUB, 'camino/f')).length, ALL.reduce((a, id) => a + at[id].length, 0)); assert.match(cam, /FILES\.fotos/); assert.ok(!/blob:|eval\(|https?:/.test(foto)); assert.ok(f.telas && f.foto);
});

test('the walk: shapes and what reads them agree', async () => {
  const vivo = fs.readFileSync(path.join(PUB, 'js/camino-vivo.js'), 'utf8'), leo = open('camino/leo.bin'), gl = fs.readFileSync(path.join(PUB, 'js/camino-gl.js'), 'utf8'), f = await files(); global.window = {}; require('../public/js/camino-eras.js'); const C = global.window.CaminoEras; delete global.window;
  assert.equal(leo.bufs[0].length, leo.feathers * leo.stride); assert.equal(leo.bufs[1].length, leo.verts * leo.vstride); assert.equal(leo.stride, 48); assert.equal(leo.vstride, 16);
  const top = (b, w) => { let m = 0; for (let i = 0; i < b.length; i += w) m = Math.max(m, w === 2 ? b.readUInt16LE(i) : b.readUInt32LE(i)); return m; };
  assert.ok(top(leo.bufs[2], 2) < leo.verts); assert.equal(open('camino/puerta.bin').parts.length, 3); assert.deepEqual(Object.keys(C).sort(), [...ALL].sort());
  for (const id of ALL) {
    const h = open(`camino/${id}.bin`); assert.equal(h.stride, 28); assert.ok(top(h.bufs[1], h.wide ? 4 : 2) < h.bufs[0].length / h.stride); assert.equal(h.stops.length, 1 + (W[id] ? W[id].stops : IDS).length, id); assert.ok(h.stops.every((q, i) => q.perch && (i === 0 || (q.thing && q.s > h.stops[i - 1].s))), id); assert.equal(!!h.door, !['hoy', 'vestibulo'].includes(id)); if (id === 'vestibulo') assert.equal(h.portals.length, IDS.length);
    for (const m of h.mats) assert.ok(f.mats[m], m); for (const q of h.sheets) assert.ok(C[id].papers[q.n], id + ': paper ' + q.n); for (const q of Object.keys(C[id].papers)) assert.ok(h.sheets.some((x) => x.n === q) || vivo.includes(`'${q}'`), id + ': paper not in the place: ' + q);
  }
  assert.ok(!/blob:|eval\(|WebAssembly/.test(gl));   // the site's content policy allows none of them
});

test('the walk: the neighbours agree with their shapes, their bones and their words', async () => {
  const window = {}; require('node:vm').runInNewContext(fs.readFileSync(path.join(PUB, 'js/camino-vida.js'), 'utf8'), { window, Math, Float32Array, Set, Object, performance });
  const ERAS = window.CaminoVida.ERAS, h = open('camino/vida.bin'), words = require('../config/law-walk-vida'), said = new Set(), worn = new Set(); assert.deepEqual(Object.keys(ERAS).sort(), [...ALL].sort());
  for (const id of ALL) {
    const cast = ERAS[id].cast(); assert.ok(cast.some((a) => /^(hombre|mujer|moderna|dama)$/.test(a.m)), id + ' has people');
    for (const a of cast) {
      const body = h.models[a.body || a.m]; assert.ok(body, id + ' ' + a.m); if (a.say) said.add(a.say);
      for (const w of [...(a.wear || []), ...(a.hold || [])]) { worn.add(w); assert.ok(h.models[w], id + ' ' + w); for (const b of h.models[w].bones) assert.ok(body.bones.some((q) => q[0] === b[0]), w + ' hangs from ' + b[0] + ' of ' + a.m); }
    }
  }
  assert.ok(ERAS['ciudad-trujillo'].quiet, 'those years stay sober: nobody chats'); assert.ok(worn.size > 10);
  assert.deepEqual([...said].filter((k) => !words[k]), []); assert.deepEqual(Object.keys(words).filter((k) => !said.has(k)), []);
  for (const k of Object.keys(words)) for (const l of ['es', 'en', 'de']) assert.ok(words[k][l] && words[k][l].length < 48, k + ' ' + l);
  // every corner names a bone its shape has, and every face a corner that exists
  const [vs, ts] = h.bufs, st = h.stride; for (const [n, m] of Object.entries(h.models)) for (let k = 0; k < m.n; k++) { const i = ts.readUInt16LE((m.i + k) * 2), o = (m.v + i) * st; assert.ok(o + st <= vs.length, n); if (vs[o + 6] >= m.bones.length || vs[o + 7] >= m.bones.length) assert.fail(n + ' bone'); }
  const f = await files(); for (const k of ['vida', 'cast']) { const r = await get(f[k]); assert.equal(r.status, 200, k); }
  assert.ok(zlib.gzipSync(fs.readFileSync(path.join(PUB, 'camino/vida.bin'))).length < 600e3);
  for (const l of ['es', 'en', 'de']) assert.ok((await (await get('/leyes/historia/camino?hl=' + l)).text()).includes(words.abuela[l]), l);
});

test('the guide: a text for every room and piece in three languages, on the page itself, and a recording of exactly that text', async () => {
  assert.deepEqual(Object.keys(G.rooms), IDS); const all = [['hall', G.hall], ['end', G.end]];
  for (const id of IDS) { assert.equal(G.rooms[id].stops.length, W[id].stops.length, id); all.push([id + '-0', G.rooms[id].say]); G.rooms[id].stops.forEach((q, i) => { all.push([`${id}-${i + 1}`, q.say]); for (const l of ['es', 'en', 'de']) assert.ok(q.piece[l].length < 70, id + i); }); }
  assert.deepEqual(Object.keys(VOICE).sort(), all.map((q) => q[0]).sort());
  for (const l of ['es', 'en', 'de']) {
    const html = await (await get('/leyes/historia/camino?hl=' + l)).text(), on = JSON.parse(html.match(/data-voice="([^"]+)"/)[1].replace(/&#34;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&'));
    for (const [k, text] of all) {
      if (!['hall', 'end'].includes(k)) assert.ok(html.includes(esc(text[l])), l + ' ' + k); const v = VOICE[k][l];
      assert.equal(v.text.join(' '), text[l], `${l} ${k}: changed since it was recorded: scripts/camino/voz.py`); assert.equal(v.at.length, v.text.length); assert.ok(v.at.every((x, i) => x < v.sec && (!i || x > v.at[i - 1])), k);
      const size = fs.statSync(path.join(PUB, `audio/camino/${l}-${k}.mp3`)).size; assert.ok(Math.abs(size / 6000 - v.sec) < 1, `${l} ${k}: ${size} bytes for ${v.sec} s`); assert.ok(v.sec / text[l].length > 0.045 && v.sec / text[l].length < 0.13, `${l} ${k}: pace`); assert.ok(on[k].src.startsWith(`/audio/camino/${l}-${k}.mp3`));
    }
  }
  const r = await get(`/audio/camino/es-hall.mp3`); assert.equal(r.status, 200); assert.match(r.headers.get('content-type'), /audio\/mpeg/); await r.arrayBuffer();
});

test('the guided tours lead through pieces that exist, in the order of the years', () => {
  for (const [id, x] of Object.entries(G.tours)) { assert.equal(x.stops.length, 6, id); const y = x.stops.map(([e, n]) => { assert.ok(W[e] && W[e].stops[n - 1], id + ' ' + e + n); return W[e].stops[n - 1].year; }); assert.deepEqual(y, [...y].sort((a, b) => a - b), id); }
});

const X = require('../config/law-walk-extra'), VECINOS = require('../config/law-walk-vecinos.json'), VIDA = require('../config/law-walk-vida');
test('then and now, and what one does oneself: at pieces that exist, from the laws’ own history, in three languages', async () => {
  const at = (k) => { const [, id, n] = k.match(/^(.+)-(\d)$/); return W[id].stops[n - 1]; }, window = {}; require('node:vm').runInNewContext(fs.readFileSync(path.join(PUB, 'js/camino-vivo.js'), 'utf8'), { window, Math, Float32Array, Set, Object });
  const kept = new Set(), page = {}; for (const l of ['es', 'en', 'de']) page[l] = await (await get('/leyes/historia/camino?hl=' + l)).text();
  for (const [k, p] of Object.entries(X.pairs)) {
    assert.ok(at(k), k); const h = E.lineOf(leyes, { law: p.now[0], year: p.now[1], n: p.now[2] }); assert.ok(h, k); assert.ok(Number(p.then) < p.now[1], k); assert.equal(Number(p.then), at(k).year, k);
    for (const n of [1, 2]) { const b = fs.readFileSync(path.join(PUB, `img/camino/ahora/${p.pic}-${n}.webp`)); assert.ok(b.length > 8e3 && b.length < 160e3, p.pic + n); kept.add(`${p.pic}-${n}.webp`); }
    for (const l of ['es', 'en', 'de']) { assert.ok(p.a[l] && p.b[l], k + l); assert.ok(page[l].includes(esc(h[l] || h.en)), k + ' ' + l); }
  }
  assert.deepEqual(fs.readdirSync(path.join(PUB, 'img/camino/ahora')).filter((f) => !kept.has(f)), []);
  for (const [k, q] of Object.entries(X.tries)) { assert.ok(at(k), k); for (const l of ['es', 'en', 'de']) { assert.ok(page[l].includes(esc(q.go[l])) && page[l].includes(esc(q.did[l])), k + l); assert.ok(q.go[l].length < 36, k); } }
  assert.ok(window.CaminoVivo);
});

test('the neighbours’ voices: a recording of exactly the words shown, small, and the page says they are a computer’s', async () => {
  for (const [k, w] of Object.entries(VIDA)) for (const l of ['es', 'en', 'de']) {
    if (['gato', 'perro', 'gallo'].includes(k)) { assert.ok(!VECINOS[k], k); continue; }
    assert.equal(VECINOS[k] && VECINOS[k][l], w[l], `${l} ${k}: changed since it was recorded: scripts/camino/vecinos.py`); const n = fs.statSync(path.join(PUB, `audio/camino/v/${l}-${k}.mp3`)).size; assert.ok(n > 2e3 && n < 60e3, l + k + n);
  }
  const html = await (await get('/leyes/historia/camino')).text(); assert.match(html, /las de los vecinos son de computadora/); assert.match(html, /data-said="[^"]*audio\/camino\/v\/es-abuela\.mp3/);
});
