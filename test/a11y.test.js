// Accessibility basics on the public pages (Spanish, English and German), the Oficina Digital and the
// Despacho: the page language, one main landmark reached by the skip link, one h1, no skipped heading
// levels, alt text on every image, a name for every form control, no ids used twice, a different name for
// every <nav>, names that contain the visible words, hints and labels that exist, sound ARIA grids,
// and colours that can be read.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'firm-a11y-'));
process.env.RATE_LIMIT = 'off';
process.env.LANGS = 'es,en,de';
process.env.ADMIN_EMAIL = 'lawyer@test.local';
process.env.ADMIN_PASSWORD = 'correct-horse-battery';
const { app, bootstrapAdmin } = require('../server');

let server, base;
before(async () => { bootstrapAdmin(); server = app.listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${server.address().port}`; });
after(() => { server.close(); fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true }); });

const PAGES = [
  '/', '/servicios', '/servicios/srl', '/areas/formar', '/guias', '/guias/constituir-srl', '/preguntas',
  '/herramientas', '/herramientas/tipo-de-empresa', '/herramientas/prestaciones-laborales',
  '/herramientas/prestaciones-laborales?salario=30000&inicio=2020-01-01&fin=2024-06-30&causa=desahucio',
  '/contacto', '/nosotros', '/seguridad', '/empezar', '/ingresar', '/glosario',
  '/registro', '/recuperar', '/leyes', '/leyes/historia', '/leyes/historia/camino', '/leyes/videos', '/respuestas', '/cifras', '/plantillas', '/abogados', '/verificar',
  '/privacidad', '/empezar?servicio=srl', '/empezar/varios', '/herramientas/salario-de-navidad', '/herramientas/quien-hereda',
];

const attr = (tag, name) => { const m = new RegExp(`\\s${name}="([^"]*)"`, 'i').exec(tag); return m ? m[1] : null; };
// Drop what a reader never meets as page content: scripts, inline SVG and HTML comments.
const strip = (html) => html.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<svg\b[\s\S]*?<\/svg>/gi, '').replace(/<!--[\s\S]*?-->/g, '');

function problems(html) {
  const out = [];
  const body = strip(html);
  if (!/<html lang="(es|en|de)"/.test(html)) out.push('html has no lang');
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
    if (/\shidden>\s*$/.test(body.slice(0, m.index))) continue; // the same, inside a hidden element
    const text = m[2].replace(/<img\b[^>]*\salt="([^"]+)"[^>]*>/g, ' $1 ').replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/gi, 'x').trim();
    if (!text && !attr(m[0], 'aria-label') && !attr(m[0], 'aria-labelledby') && !attr(m[0], 'title')) out.push(`${m[1]} without a name: ` + m[0].slice(0, 90));
  }
  // Screen readers list the landmarks by name: two <nav> with the same name, or none, cannot be told apart
  const navs = [...body.matchAll(/<nav\b[^>]*>/g)].map((m) => attr(m[0], 'aria-label') || attr(m[0], 'aria-labelledby') || '');
  if (navs.includes('')) out.push('nav without a name');
  if (new Set(navs).size !== navs.length) out.push('two navs with the same name: ' + navs.join(' | '));
  // A hint, error or label named by id must be on the page, or nothing is read
  for (const m of body.matchAll(/\saria-(?:labelledby|describedby)="([^"]+)"/g)) for (const id of m[1].split(/\s+/)) if (id && !ids.includes(id)) out.push('aria points to a missing id: ' + id);
  // Voice control: "click <the words on the button>" works only when its name has those words
  const words = (x) => x.replace(/&[a-z#0-9]+;/gi, ' ').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  for (const m of body.matchAll(/<(a|button|summary)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
    const label = attr(m[0].slice(0, m[0].indexOf('>') + 1), 'aria-label');
    if (!label) continue;
    const seen = words(m[2].replace(/<(\w+)[^>]*(?:aria-hidden="true"|class="sr-only")[^>]*>[^<]*<\/\1>/g, ' ').replace(/<[^>]+>/g, ' '));
    if (seen.length > 1 && !words(label).includes(seen)) out.push(`name "${label}" lacks the visible "${seen}"`);
  }
  if (/role="(gridcell|columnheader|rowheader)"/.test(body) && !/role="row"/.test(body)) out.push('grid cells without a row');
  for (const m of body.matchAll(/<(p|span|div|strong)\b[^>]*\saria-label="[^>]*>/g)) if (!attr(m[0], 'role')) out.push('aria-label on a plain element is not read: ' + m[0].slice(0, 90));
  return out;
}

for (const lang of ['es', 'en', 'de']) {
  test(`public pages pass the accessibility basics (${lang})`, async () => {
    const all = {};
    for (const p of PAGES) {
      const url = lang === 'es' ? p : p + (p.includes('?') ? '&' : '?') + 'hl=' + lang;
      const res = await fetch(base + url);
      assert.equal(res.status, 200, url);
      const html = await res.text();
      assert.match(html, new RegExp(`<html lang="${lang}"`), url);
      const bad = problems(html);
      if (bad.length) all[url] = bad;
    }
    assert.deepEqual(all, {});
  });
}

// A signed-in visitor: keeps the cookies and sends the CSRF token.
async function session() {
  const jar = {};
  const headers = () => ({ cookie: Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; '), 'accept-language': 'es' });
  const keep = (res) => { for (const c of res.headers.getSetCookie()) { const [k, ...v] = c.split(';')[0].split('='); jar[k] = v.join('='); } return res; };
  const b = {
    get: async (u) => keep(await fetch(base + u, { headers: headers(), redirect: 'manual' })),
    post: async (u, fields) => keep(await fetch(base + u, { method: 'POST', headers: headers(), body: new URLSearchParams({ _csrf: jar.csrf, ...fields }), redirect: 'manual' })),
  };
  await b.get('/');
  return b;
}
async function check(b, pages) {
  const all = {};   // every page's problems at once
  for (const p of pages) {
    const res = await b.get(p);
    assert.equal(res.status, 200, p);
    const bad = problems(await res.text());
    if (bad.length) all[p] = bad;
  }
  assert.deepEqual(all, {});
}

test('the Oficina Digital and the Despacho pass the accessibility basics', async () => {
  const c = await session();
  const sent = await c.post('/empezar', { name: 'Ana Cliente', email: 'ana@test.local', password: 'una-clave-larga-1', phone: '8095550100', country: 'RD', consent: 'on', service: 'srl', description: 'Quiero constituir una SRL con dos socios en Santo Domingo.' });
  const home = sent.headers.get('location').split('?')[0];
  assert.match(home, /^\/portal\/casos\/\d+$/);
  await check(c, ['/portal', home, '/portal/pagos', '/portal/mensajes', '/portal/documentos', '/portal/mi-abogado', '/portal/consulta', '/portal/app', '/cuenta']);
  const l = await session();
  await l.post('/ingresar', { email: 'lawyer@test.local', password: 'correct-horse-battery' });
  await check(l, ['/admin', '/admin/casos', home.replace('portal', 'admin'), '/admin/mensajes', '/admin/agenda', '/admin/clientes', '/admin/cobros', '/admin/consultas', '/admin/respuestas']);
});

test('a form sent back with mistakes ties each message to its field', async () => {
  const b = await session();
  const html = await (await b.post('/registro', { name: '', email: 'mal', password: 'x' })).text();
  assert.deepEqual(problems(html), []);
  assert.match(html, /role="alert"/);
  for (const f of ['name', 'email', 'password']) {
    const tag = [...html.matchAll(/<input\b[^>]*>/g)].map((m) => m[0]).find((t) => attr(t, 'name') === f && t.includes('aria-invalid'));
    assert.ok(tag, f + ' is not marked as wrong');
    assert.match(attr(tag, 'aria-describedby') || '', new RegExp('err-' + f));
  }
});

test('text colours reach 4.5:1 on the page and on cards', () => {
  const css = fs.readFileSync(path.join(__dirname, '../public/css/style.css'), 'utf8');
  const hex = (n) => new RegExp(`--${n}: (#[0-9a-f]{6})`).exec(css)[1];
  const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  for (const ink of ['ink', 'teal', 'coral', 'muted', 'gold', 'ok', 'err']) for (const paper of ['paper', 'sand']) assert.ok(ratio(hex(ink), hex(paper)) >= 4.5, `${ink} on ${paper}: ${ratio(hex(ink), hex(paper)).toFixed(2)}`);
  const wa = /\.btn-wa \{ background: (#[0-9a-f]{6})/.exec(css)[1];
  assert.ok(ratio('#ffffff', wa) >= 4.5, 'white on the WhatsApp button');
});
