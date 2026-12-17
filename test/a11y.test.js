// Accessibility basics on the public pages, in Spanish and English: the page language, one main
// landmark reached by the skip link, one h1, no skipped heading levels, alt text on every image,
// a name for every form control, and no ids used twice.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'firm-a11y-'));
process.env.RATE_LIMIT = 'off';
const { app } = require('../server');

let server, base;
before(async () => { server = app.listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${server.address().port}`; });
after(() => { server.close(); fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true }); });

const PAGES = [
  '/', '/servicios', '/servicios/srl', '/areas/formar', '/guias', '/guias/constituir-srl', '/preguntas',
  '/herramientas', '/herramientas/tipo-de-empresa', '/herramientas/prestaciones-laborales',
  '/herramientas/prestaciones-laborales?salario=30000&inicio=2020-01-01&fin=2024-06-30&causa=desahucio',
  '/contacto', '/nosotros', '/seguridad', '/empezar', '/ingresar', '/glosario',
];

const attr = (tag, name) => { const m = new RegExp(`\\s${name}="([^"]*)"`, 'i').exec(tag); return m ? m[1] : null; };
// Drop what a reader never meets as page content: scripts, inline SVG and HTML comments.
const strip = (html) => html.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<svg\b[\s\S]*?<\/svg>/gi, '').replace(/<!--[\s\S]*?-->/g, '');

function problems(html) {
  const out = [];
  const body = strip(html);
  if (!/<html lang="(es|en)"/.test(html)) out.push('html has no lang');
  if ((body.match(/<main\b/g) || []).length !== 1) out.push('not exactly one <main>');
  if (!/<a class="skip" href="#contenido"/.test(body) || !/<main id="contenido"/.test(body)) out.push('skip link does not reach <main>');
  if ((body.match(/<h1\b/g) || []).length !== 1) out.push('not exactly one <h1>');
  let prev = 0;
  for (const m of body.matchAll(/<h([1-6])\b/g)) { const l = +m[1]; if (prev && l > prev + 1) out.push(`heading jumps from h${prev} to h${l}`); prev = l; }
  for (const m of body.matchAll(/<img\b[^>]*>/g)) if (attr(m[0], 'alt') === null) out.push('img without alt: ' + m[0].slice(0, 80));
  const labelled = new Set([...body.matchAll(/<label\b[^>]*\sfor="([^"]+)"/g)].map((m) => m[1]));
  for (const m of body.matchAll(/<(input|select|textarea)\b[^>]*>/g)) {
    const tag = m[0], type = (attr(tag, 'type') || '').toLowerCase();
    if (m[1] === 'input' && ['hidden', 'submit', 'button', 'reset', 'image'].includes(type)) continue;
    if (attr(tag, 'aria-label') || attr(tag, 'aria-labelledby') || labelled.has(attr(tag, 'id'))) continue;
    const before = body.slice(0, m.index), open = before.lastIndexOf('<label'), close = before.lastIndexOf('</label>');
    if (open > close) continue; // wrapped in its <label>
    out.push('form control without a label: ' + tag.slice(0, 90));
  }
  for (const m of body.matchAll(/\stabindex="(\d+)"/g)) if (+m[1] > 0) out.push('positive tabindex');
  const ids = [...body.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) out.push('ids used twice: ' + [...new Set(dup)].join(', '));
  for (const m of body.matchAll(/<(a|button)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
    if (/\shidden[\s>=]/.test(m[0].slice(0, m[0].indexOf(">") + 1))) continue; // filled in by script before it is shown
    const text = m[2].replace(/<img\b[^>]*\salt="([^"]+)"[^>]*>/g, ' $1 ').replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/gi, 'x').trim();
    if (!text && !attr(m[0], 'aria-label') && !attr(m[0], 'aria-labelledby') && !attr(m[0], 'title')) out.push(`${m[1]} without a name: ` + m[0].slice(0, 90));
  }
  return out;
}

for (const lang of ['es', 'en']) {
  test(`public pages pass the accessibility basics (${lang})`, async () => {
    for (const p of PAGES) {
      const url = lang === 'en' ? p + (p.includes('?') ? '&' : '?') + 'hl=en' : p;
      const res = await fetch(base + url);
      assert.equal(res.status, 200, url);
      const html = await res.text();
      assert.match(html, new RegExp(`<html lang="${lang}"`), url);
      assert.deepEqual(problems(html), [], url);
    }
  });
}
