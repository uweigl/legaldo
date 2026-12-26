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

test('the walk: five stops from the history, in three languages, before any script', async () => {
  const E = require('../config/law-eras'), leyes = require('../config/leyes');
  for (const l of ['es', 'en', 'de']) {
    const html = await (await get('/leyes/historia/camino?hl=' + l)).text();
    for (const m of E.ERAS[0].moments) { assert.match(html, new RegExp(`/leyes/${m.law}(\\?hl=\\w+)?#historia`)); assert.ok(html.includes(m[l].replace(/'/g, '&#39;')), m[l]); assert.ok(E.lineOf(leyes, m)); }
    assert.equal((html.match(/data-cm-spot/g) || []).length, 5); assert.equal((html.match(/data-cm-say/g) || []).length, 6); assert.equal((html.match(/data-cm-dot/g) || []).length, 6);
  }
  assert.ok((await (await get('/leyes/historia')).text()).includes('href="/leyes/historia/camino"'));
});

test('the walk: every file exists and the street opens with less than 3 MB', async () => {
  const html = await (await get('/leyes/historia/camino')).text(), f = JSON.parse(html.match(/data-files="([^"]+)"/)[1].replace(/&#34;|&quot;/g, '"'));
  let sum = 0;
  for (const u of [f.gl, f.calle, f.leo, f.luz, ...f.pics, ...f.highs]) { const b = fs.readFileSync(path.join(PUB, u.split('?')[0])); sum += /\.(js|bin)/.test(u) ? zlib.gzipSync(b).length : b.length; }
  assert.ok(sum < 3e6, sum + ' bytes');
  const r = await get(f.leo.split('?')[0]); assert.equal(r.status, 200);
});

test('the walk: shapes and what reads them agree', () => {
  const leo = open('camino/leo.bin'), st = open('camino/calle.bin'), gl = fs.readFileSync(path.join(PUB, 'js/camino-gl.js'), 'utf8');
  assert.equal(leo.bufs[0].length, leo.feathers * leo.stride); assert.equal(leo.bufs[1].length, leo.verts * leo.vstride); assert.equal(leo.stride, 48); assert.equal(leo.vstride, 16); assert.equal(st.stride, 28);
  const top = (b, w) => { let m = 0; for (let i = 0; i < b.length; i += w) m = Math.max(m, w === 2 ? b.readUInt16LE(i) : b.readUInt32LE(i)); return m; };
  assert.ok(top(leo.bufs[2], 2) < leo.verts); assert.ok(top(st.bufs[1], st.wide ? 4 : 2) < st.bufs[0].length / st.stride);
  assert.ok(!/blob:|eval\(|WebAssembly/.test(gl));   // the site's content policy allows none of them
});
