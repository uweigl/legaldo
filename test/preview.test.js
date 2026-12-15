// Private preview: with PREVIEW_PASSWORD the whole site needs it, except the host's health check.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'firm-preview-'));
process.env.PREVIEW_PASSWORD = 'clave-de-vista-previa';
process.env.NOINDEX = '1';
const { app } = require('../server');

let server, base;
before(async () => { server = app.listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${server.address().port}`; });
after(() => { server.close(); fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true }); delete process.env.PREVIEW_PASSWORD; });

const basic = (pw) => ({ authorization: 'Basic ' + Buffer.from('nosotros:' + pw).toString('base64') });

test('the preview asks for its password everywhere but the health check, and is never indexed', async () => {
  let r = await fetch(base + '/');
  assert.equal(r.status, 401);
  assert.match(r.headers.get('www-authenticate'), /Basic/);
  r = await fetch(base + '/portal', { headers: basic('otra') });
  assert.equal(r.status, 401);
  r = await fetch(base + '/', { headers: basic('clave-de-vista-previa') });
  assert.equal(r.status, 200);
  assert.match(r.headers.get('x-robots-tag'), /noindex/);
  r = await fetch(base + '/salud');
  assert.equal(r.status, 200);
  r = await fetch(base + '/robots.txt');
  assert.match(await r.text(), /Disallow: \//);
});
