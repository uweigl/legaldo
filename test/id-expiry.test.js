const { test } = require('node:test');
const assert = require('node:assert/strict');
const os = require('node:os');
const fs = require('node:fs');
const path = require('node:path');
process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'idx-'));
const idx = require('../src/id-expiry');

test('ID expiry: shown from 120 days before; one notice at 90 and one at 30, never twice', () => {
  const u = { passport_expires: '2027-04-30', cedula_expires: '2030-01-01' };
  assert.deepEqual(idx.soon(u, '2027-01-01').map((x) => x.kind), ['passport']);         // 119 days: shown
  assert.deepEqual(idx.soon(u, '2026-12-01').map((x) => x.kind), []);                    // 150 days: not yet
  assert.equal(idx.noticeDue('2027-04-30', null, '2026-12-01'), null);
  assert.equal(idx.noticeDue('2027-04-30', null, '2027-02-01'), 90);
  assert.equal(idx.noticeDue('2027-04-30', 90, '2027-02-10'), null);                     // already sent
  assert.equal(idx.noticeDue('2027-04-30', 90, '2027-04-05'), 30);
  assert.equal(idx.noticeDue('2027-04-30', 30, '2027-04-20'), null);
  assert.equal(idx.noticeDue('2027-04-30', null, '2027-04-20'), 30);                     // noted late: only the nearest
  assert.equal(idx.noticeDue('2027-04-30', null, '2027-05-02'), null);                   // already expired
});
