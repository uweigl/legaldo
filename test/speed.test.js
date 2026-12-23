// The page-speed pieces that could change what a page does: files made lighter on the way out, page facts as classes,
// Leo's scripts loaded after the page.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const { lighter } = require('../src/perf'), { facts } = require('../src/page-facts');
const pub = path.join(__dirname, '../public');

test('scripts and style sheets go out lighter and whole', () => {
  for (const f of fs.readdirSync(path.join(pub, 'js')).filter((x) => x.endsWith('.js'))) {
    const raw = fs.readFileSync(path.join(pub, 'js', f)), out = String(lighter(f, raw));
    assert.doesNotThrow(() => new vm.Script(out), f);
    assert.ok(out.length <= raw.length, f);
  }
  const css = String(lighter('public.css', fs.readFileSync(path.join(pub, 'css/public.css'))));
  assert.ok(!css.includes('/*'));
  assert.strictEqual(css.split('{').length, css.split('}').length);
  // text inside quotes is never touched
  assert.match(String(lighter('a.css', Buffer.from('a::before { content: "a  /* b */  c"; }\n/* gone */\n'))), /"a {2}\/\* b \*\/ {2}c"/);
});

test('page facts: what a page holds, as classes on html, body and main', () => {
  const page = (nav, main) => `<html lang="es"><body class="sky-dia">${nav}<main id="contenido">${main}</main></body></html>`;
  const office = facts(page('<nav class="tabbar no-print"></nav>', '<div class="wrap pd"><i class="pd-scene"></i></div>'));
  assert.match(office, /<body class="h-tabbar sky-dia">/);
  assert.match(office, /<main id="contenido" class="h-paper h-office h-scene">/);
  assert.match(facts(page('', '<div class="hx"></div>')), /<html lang="es" class="h-hx"><body class="h-hx sky-dia">/);
  assert.strictEqual(facts(page('', '<p class="lead">x</p>')), page('', '<p class="lead">x</p>'));
});

test('the style sheet asks nothing of the whole page', () => {
  // body:has(.x) makes the browser check the whole page again at every change: use src/page-facts.js
  const css = fs.readFileSync(path.join(pub, 'css/style.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const bad = (css.match(/(?:^|[\s,}(])(?:html|body|main)[\w.-]*(?::not\()?:has\((?!>|\.hx-end:last-child)[^)]*\)/gm) || []);
  assert.deepStrictEqual(bad, []);
});
