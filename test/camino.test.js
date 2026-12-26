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

const open = (file) => { const b = fs.readFileSync(path.join(PUB, file)), n = b.readUInt32LE(0), h = JSON.parse(b.subarray(4, 4 + n)); let o = 4 + n; h.bufs = h.sizes.map((s) => { const x = b.subarray(o, o + s); o += s + (-s & 3); return x; }); assert.equal(o, b.length); return h; };

const E = require('../config/law-eras'), leyes = require('../config/leyes'), W = require('../config/law-walk'), IDS = E.ERAS.map((e) => e.id);
const esc = (t) => t.replace(/&/g, '&amp;').replace(/'/g, '&#39;').replace(/"/g, '&#34;');
const files = async () => JSON.parse((await (await get('/leyes/historia/camino')).text()).match(/data-files="([^"]+)"/)[1].replace(/&#34;|&quot;/g, '"'));

test('the walk: eight eras of five stops, each a sourced moment of the history, in three languages, before any script', async () => {
  assert.deepEqual(Object.keys(W), IDS);
  for (const l of ['es', 'en', 'de']) {
    const html = await (await get('/leyes/historia/camino?hl=' + l)).text();
    for (const e of E.ERAS) { assert.ok(html.includes(esc(W[e.id].hello[l]))); for (const x of W[e.id].stops) {
      const m = e.moments.find((q) => q.law === x.law && q.year === x.year && (x.n === undefined || (q.n || 0) === x.n)); assert.ok(m, e.id + ' ' + x.law + ' ' + x.year); assert.ok(E.lineOf(leyes, m));
      assert.ok(html.includes(esc(m[l])), m[l]); assert.ok(html.includes(esc(x.say[l])), x.say[l]); } }
    const n = (r) => (html.match(r) || []).length; assert.equal(n(/data-cm-spot/g), 40); assert.equal(n(/data-cm-say/g), 55); assert.equal(n(/data-cm-dot/g), 55); assert.equal(n(/data-cm-to=/g), 8); assert.equal(n(/data-cm-you/g), 1);
  }
});

test('the walk starts in the era one asks for, and the history leads to each', async () => {
  const at = async (q) => (await (await get('/leyes/historia/camino' + q)).text()).match(/data-start="([^"]+)"/)[1];
  assert.equal(await at(''), IDS[0]); assert.equal(await at('?epoca=hoy'), 'hoy'); assert.equal(await at('?epoca=x%22'), IDS[0]);
  const h = await (await get('/leyes/historia')).text(); for (const id of IDS) assert.ok(h.includes('/leyes/historia/camino?epoca=' + id), id);
});

test('the walk: every file exists and every era opens with less than 3 MB', async () => {
  const f = await files(), size = (u) => { const b = fs.readFileSync(path.join(PUB, u.split('?')[0])); return /\.(js|bin)/.test(u) ? zlib.gzipSync(b).length : b.length; }, sum = (l) => l.reduce((a, u) => a + size(u), 0);
  const base0 = sum([f.gl, f.eras, f.leo, f.puerta]), door = open('camino/puerta.bin').mats; assert.deepEqual(Object.keys(f.scenes), IDS);
  for (const id of IDS) { const h = open(`camino/${id}.bin`), t = base0 + sum(f.scenes[id]) + sum([...new Set([...h.mats, ...door])].flatMap((m) => f.mats[m])); assert.ok(t < 3e6, id + ' ' + t + ' bytes'); }
  assert.equal((await get(f.scenes.hoy[0].split('?')[0])).status, 200);
});

test('the walk: shapes and what reads them agree', async () => {
  const leo = open('camino/leo.bin'), gl = fs.readFileSync(path.join(PUB, 'js/camino-gl.js'), 'utf8'), f = await files(); global.window = {}; require('../public/js/camino-eras.js'); const C = global.window.CaminoEras; delete global.window;
  assert.equal(leo.bufs[0].length, leo.feathers * leo.stride); assert.equal(leo.bufs[1].length, leo.verts * leo.vstride); assert.equal(leo.stride, 48); assert.equal(leo.vstride, 16);
  const top = (b, w) => { let m = 0; for (let i = 0; i < b.length; i += w) m = Math.max(m, w === 2 ? b.readUInt16LE(i) : b.readUInt32LE(i)); return m; };
  assert.ok(top(leo.bufs[2], 2) < leo.verts); assert.equal(open('camino/puerta.bin').parts.length, 3); assert.deepEqual(Object.keys(C), IDS);
  for (const id of IDS) {
    const h = open(`camino/${id}.bin`); assert.equal(h.stride, 28); assert.ok(top(h.bufs[1], h.wide ? 4 : 2) < h.bufs[0].length / h.stride); assert.equal(h.stops.length, 1 + W[id].stops.length, id); assert.ok(h.stops.every((q, i) => q.perch && (i === 0 || (q.thing && q.s > h.stops[i - 1].s))), id); assert.equal(!!h.door, id !== 'hoy');
    for (const m of h.mats) assert.ok(f.mats[m], m); for (const q of h.sheets) assert.ok(C[id].papers[q.n], id + ': paper ' + q.n); for (const q of Object.keys(C[id].papers)) assert.ok(h.sheets.some((x) => x.n === q), id + ': paper not in the place: ' + q);
  }
  assert.ok(!/blob:|eval\(|WebAssembly/.test(gl));   // the site's content policy allows none of them
});
