// NOINDEX without a password: the site is open, and no page can be indexed.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'firm-noindex-'));
process.env.NOINDEX = '1';
delete process.env.PREVIEW_PASSWORD;
const { app } = require('../server');

let server, base;
before(async () => { server = app.listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${server.address().port}`; });
after(() => { server.close(); fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true }); });

test('with NOINDEX the site opens without a password and tells crawlers to stay out', async () => {
  let r = await fetch(base + '/');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('x-robots-tag'), /noindex/);
  r = await fetch(base + '/robots.txt');
  assert.match(await r.text(), /Disallow: \/\n/);
});
