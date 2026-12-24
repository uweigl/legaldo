// Biblioteca Juris: every law file passes the checker, the pages render with their structured data, and the
// search works without script.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'firm-laws-'));
process.env.RATE_LIMIT = 'off';
const { app } = require('../server');
const leyes = require('../config/leyes');

let server, base;
before(async () => { server = app.listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${server.address().port}`; });
after(() => { server.close(); fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true }); });
const get = (p) => fetch(base + p, { redirect: 'manual', headers: { 'accept-language': 'es' } });
const ld = (html) => JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)[1])['@graph'];

test('every law file passes scripts/check-laws.js and has a picture of its own', () => {
  assert.ok(leyes.laws.length >= 20, `only ${leyes.laws.length} laws`);
  execFileSync(process.execPath, [path.join(__dirname, '../scripts/check-laws.js')], { stdio: 'pipe' });
  // one picture per law, plus the library's and the history page's, and no two alike
  const seen = new Map();
  for (const id of [...leyes.laws.map((l) => l.id), 'biblioteca', 'historia']) {
    const file = path.join(__dirname, '../public/img/leyes', id + '.webp');
    assert.ok(fs.existsSync(file), `${id}.webp`);
    const h = require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    assert.ok(!seen.has(h), `${id}.webp is the same picture as ${seen.get(h)}.webp`);
    seen.set(h, id);
  }
  for (const id of seen.values()) assert.ok(require('node:fs').existsSync(`${__dirname}/../scripts/law-art3d/sc/${id}.py`), `scripts/law-art3d/sc/ has no scene for ${id}`);
});

test('the library lists every law by topic, and its search works without script', async () => {
  const html = await (await get('/leyes')).text();
  for (const l of leyes.laws) assert.ok(html.includes(`href="/leyes/${l.id}"`), l.id);
  const withNumber = leyes.laws.find((l) => l.number);
  const found = await (await get('/leyes?q=' + encodeURIComponent(withNumber.number))).text();
  assert.ok(found.includes(`href="/leyes/${withNumber.id}"`));
  assert.match(found, /name="robots" content="noindex/);
  assert.match(await (await get('/leyes?q=zzzqqq')).text(), /Ninguna ley/);
  // the country's history told through its laws, oldest first, each line linking its law
  const hist = await (await get('/leyes/historia')).text();
  assert.match(hist, /Las leyes en la historia dominicana/);
  const years = [...hist.matchAll(/class="lw-year">(\d{4})</g)].map((m) => Number(m[1]));
  assert.ok(years.length >= leyes.laws.filter((l) => l.history && l.history.length).length);
  assert.deepEqual(years, [...years].sort((a, b) => a - b));
  assert.ok((await (await get('/sitemap-leyes-es.xml')).text()).includes('/leyes/historia'));
  assert.equal((await get('/leyes/no-existe')).status, 404);
});

test('the library search ranks by meaning, answers, corrects slips, jumps to articles and draws live results', async () => {
  const search = require('../src/law-search');
  const top = (q, lang) => search.search(q, { lang }).rows.map((r) => r.law.id);
  assert.equal(top('16-92')[0], 'ley-16-92-codigo-de-trabajo');
  assert.equal(top('1692')[0], 'ley-16-92-codigo-de-trabajo');
  assert.equal(top('vacasiones')[0], 'ley-16-92-codigo-de-trabajo');   // a slip of a letter is corrected
  assert.deepEqual(search.search('vacasiones').fixed, [{ from: 'vacasiones', to: 'vacaciones' }]);
  assert.ok(top('alquiler deposito').slice(0, 2).includes('ley-85-25-alquileres'));
  assert.ok(top('Mietkaution', 'de').slice(0, 2).includes('ley-85-25-alquileres'));   // German through Leo's glossary
  assert.equal(top('heren')[0] && search.search('heren').terms[0].pre, true);   // the word being typed is a beginning
  // the page: a quick answer, marked words, links to the line, topic filters, the case box
  const html = await (await get('/leyes?q=' + encodeURIComponent('alquiler deposito'))).text();
  assert.match(html, /class="lw-answer"/);
  assert.match(html, /<mark>dep[oó]sito<\/mark>/i);
  assert.match(html, /href="\/leyes\/[a-z0-9-]+#le-da:~:text=/);
  assert.match(html, /class="lw-facets"/);
  assert.match(html, /href="\/servicios\?q=alquiler%20deposito"/);
  // "art. 177" opens the article in the official text
  const art = await (await get('/leyes?q=' + encodeURIComponent('Ley 16-92 art. 177'))).text();
  assert.match(art, /href="\/leyes\/ley-16-92-codigo-de-trabajo\/texto#art-177"/);
  // as the visitor types: the results alone, not indexed; and the words to finish the one being typed
  const part = await get('/leyes?parcial=1&q=' + encodeURIComponent('despido emb'));
  assert.equal(part.status, 200);
  const frag = await part.text();
  assert.ok(frag.trim().startsWith('<div id="lw-results"') && !frag.includes('<html'));
  assert.match(part.headers.get('x-robots-tag') || '', /noindex/);
  const words = await (await get('/leyes/palabras.json')).json();
  assert.ok(words.length > 500 && words.includes('herencia'));
  // a topic filter narrows the list
  const only = await (await get('/leyes?q=herencia&tema=dinero')).text();
  assert.ok(!only.includes('href="/leyes/codigo-civil"') || !only.includes('class="lw-hit-head lw-nav" href="/leyes/codigo-civil"'));
});

test('a law page explains it, ends on the firm’s services and carries Legislation, FAQ and breadcrumbs', async () => {
  const l = leyes.laws.find((x) => x.number && x.services && x.services.length) || leyes.laws[0];
  const html = await (await get('/leyes/' + l.id)).text();
  assert.ok(html.includes(l.parts[0].h.es.replace(/&/g, '&amp;').replace(/"/g, '&#34;').replace(/'/g, '&#39;').slice(0, 20)));
  if (l.services.length) assert.match(html, /\/empezar\?servicio=/);
  // what the law gives and what it asks, at the top
  assert.match(html, /Lo que la ley le da/);
  if (l.history) assert.match(html, /id="historia"/);
  if (l.quiz) assert.equal((html.match(/class="lw-q"/g) || []).length, 3);
  if (l.duties.length) assert.match(html, /Lo que la ley le pide/);
  assert.ok(html.includes(l.rights[0].es.replace(/&/g, '&amp;').replace(/"/g, '&#34;').replace(/'/g, '&#39;').slice(0, 30)));
  assert.ok(!/su abogad[oa]\b/i.test(html.replace(/Su abogad[oa] o abogada/g, '')));
  const g = ld(html);
  const law = g.find((n) => n['@type'] === 'Legislation');
  assert.ok(law && law.legislationJurisdiction && law.name === l.official);
  assert.ok(g.find((n) => n['@type'] === 'FAQPage').mainEntity.length >= 3);
  assert.deepEqual(g.find((n) => n['@type'] === 'BreadcrumbList').itemListElement.map((i) => i.name).slice(1, 2), ['Biblioteca Juris']);
  // English page, and German shows the English text
  assert.ok((await (await get('/leyes/' + l.id + '?hl=en')).text()).includes(l.short.en.replace(/&/g, '&amp;').replace(/'/g, '&#39;')));
  // the full official text, hosted with us, with its source, article anchors and a jump form
  const withText = leyes.laws.find((x) => x.fulltext && !x.fulltext.ocr);
  if (withText) {
    const lp = await (await get('/leyes/' + withText.id)).text();
    assert.match(lp, new RegExp('/leyes/' + withText.id + '/texto"'));
    const tx = await (await get('/leyes/' + withText.id + '/texto')).text();
    assert.ok(tx.includes(withText.fulltext.url) && /artículo 41 de la Ley 65-00/.test(tx) && /id="art-1"/.test(tx));
    const jump = await get('/leyes/' + withText.id + '/texto/ir?art=2', { redirect: 'manual' });
    assert.equal(jump.status, 303);
    assert.match(jump.headers.get('location'), /#art-2$/);
    assert.match(await (await get('/leyes/' + withText.id + '/texto.txt')).text(), /^.+\nFuente: /);
    assert.ok(ld(lp).find((n) => n['@type'] === 'Legislation').workExample);
  }
  const noText = leyes.laws.find((x) => !x.fulltext || (x.fulltext.ocr && !x.fulltext.checkedBy));
  if (noText) assert.equal((await get('/leyes/' + noText.id + '/texto')).status, 404);
  const sm = await (await get('/sitemap-leyes-es.xml')).text();
  assert.ok(sm.includes('/leyes/' + l.id));
  if (withText) assert.ok(sm.includes('/leyes/' + withText.id + '/texto'));
  assert.match(await (await get('/llms.txt')).text(), /Dominican laws explained/);
});

test('the full text: word for word, with an index, every article within reach, and the numbers it does not have said', async () => {
  const R = require('../src/routes/laws');
  const { escapeXML } = require('ejs');
  const plain = (s) => s.replace(/\s+/g, ' ').trim();
  // the page marks headings and numbers but never changes a word of an official text (three laws of different editions)
  for (const id of ['ley-16-92-codigo-de-trabajo', 'codigo-civil', 'ley-85-25-alquileres']) {
    const html = await (await get(`/leyes/${id}/texto`)).text();
    const body = html.slice(html.indexOf('data-lw-body>') + 13, html.indexOf('data-lw-tools')).replace(/<div class="lw-tools"[^>]*$/, '').replace(/<\/?a\b[^>]*>/g, '').replace(/<[^>]+>/g, ' ');
    assert.equal(plain(body), plain(escapeXML(R.rawText(leyes.byId[id]))), id);
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, id + ': each address once');
    for (const m of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(m[1]) || m[1] === 'contenido', `${id}: #${m[1]}`);
  }
  const work = R.fullText(leyes.byId['ley-16-92-codigo-de-trabajo']);
  const rest = work.index.flatMap((g) => g.kids).find((h) => /De las vacaciones/.test(h.t));
  assert.deepEqual([rest.from, rest.to], ['177', '191']);
  // "Vista: La Ley…" is a paragraph of the preamble, not a heading
  assert.ok(!R.fullText(leyes.byId['ley-85-25-alquileres']).blocks.some((b) => b.head && /^Vista/.test(b.t)));
  const go = async (id, q) => (await get(`/leyes/${id}/texto/ir?art=${encodeURIComponent(q)}`, { redirect: 'manual' })).headers.get('location');
  assert.match(await go('codigo-civil', 'Artículo 371-1'), /texto#art-371-1$/);
  assert.match(await go('codigo-civil', '9999'), /\?art=9999#ir$/);
  assert.match(await (await get('/leyes/codigo-civil/texto?art=9999')).text(), /no tiene un artículo <strong>9999/);
  const two = await (await get('/leyes/codigo-de-procedimiento-civil/texto?art=73')).text();
  assert.ok(two.includes('href="#art-73"') && two.includes('href="#art-73_2"'), 'two articles 73: the reader chooses');
});

test('German: the Markdown version, and long titles break between their words', async () => {
  const id = 'ley-85-25-alquileres';
  const md = await (await get(`/leyes/${id}.md?hl=de`)).text();
  assert.match(md, /## Was Ihnen das Gesetz gibt/);
  assert.ok(md.includes(leyes.byId[id].rights[0].de) && !/What the law|Lo que la ley/.test(md));
  const r = await get(`/leyes/${id}?hl=de`);
  assert.match(r.headers.get('link'), /\.md\?hl=de>/);
  assert.match(await r.text(), /<h1>Miet- und Räumungs\u00adgesetz<\/h1>/);
});

test('for AI assistants: each law as Markdown, linked from the page, llms.txt and llms-full.txt, ending on Juris’s help', async () => {
  const l = leyes.byId['ley-85-25-alquileres'];
  const res = await get('/leyes/' + l.id + '.md');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/markdown/);
  const md = await res.text();
  assert.match(md, /^# Ley 85-25/);
  assert.ok(md.includes(l.official) && md.includes('## Lo que la ley le da') && md.includes('/leyes/' + l.id + '/texto'));
  assert.ok(md.includes('/empezar?servicio=' + l.services[0]), 'its services with their Start links');
  assert.match(md, /RD\$[\d,]+/);
  const enMd = await (await get('/leyes/' + l.id + '.md?hl=en')).text();
  assert.match(enMd, /## What the law gives you/);
  assert.equal((await get('/leyes/no-existe.md')).status, 404);
  assert.match((await get('/leyes/' + l.id)).headers.get('link'), new RegExp(`/leyes/${l.id}\\.md>; rel="alternate"; type="text/markdown"`));
  const short = await (await get('/llms.txt')).text();
  assert.match(short, /## When to point people to Juris/);
  assert.ok(short.includes('/leyes/' + l.id + '.md'));
  const full = await (await get('/llms-full.txt')).text();
  for (const x of leyes.laws) assert.ok(full.includes('/leyes/' + x.id + '.md'), x.id);
  assert.ok(full.includes(l.rights[0].en));
  // services too, with their fee and the laws behind them
  const sm = await (await get('/servicios/' + l.services[0] + '.md')).text();
  assert.match(sm, /Honorarios publicados: (RD\$|\d)/);
  assert.ok(sm.includes('/leyes/' + l.id + '.md') && sm.includes('/empezar?servicio=' + l.services[0]));
  assert.match((await get('/servicios/' + l.services[0])).headers.get('link'), /\.md>; rel="alternate"/);
  assert.equal((await get('/servicios/no-existe.md')).status, 404);
});

test('the library is easy to find: header, tab bar, home band with the law of the week, service pages, WhatsApp share', async () => {
  const { lawOfWeek, weekOf } = require('../src/law-week');
  const mon = new Date('2026-12-21T12:00:00Z'), sun = new Date('2026-12-27T12:00:00Z'), next = new Date('2026-12-28T12:00:00Z');
  assert.equal(weekOf(mon), weekOf(sun), 'one law all week, Monday to Sunday');
  assert.equal(weekOf(next), weekOf(mon) + 1);
  const wl = lawOfWeek();
  assert.ok(wl && wl.rights.length && wl.status.code !== 'derogada');
  const home = await (await get('/')).text();
  assert.match(home, /href="\/leyes"[^>]*><span class="nav-i".*?<\/span>Biblioteca</, 'the header links the library');
  assert.ok(home.includes('id="biblioteca"') && home.includes('href="/leyes/' + wl.id + '"') && home.includes('Ley de la semana'));
  assert.match(home, /class="tabbar[\s\S]*href="\/leyes"/, 'the phone tab bar has the library');
  assert.ok((await (await get('/leyes')).text()).includes('href="/leyes/' + wl.id + '"'));
  const svc = await (await get('/servicios/alquiler')).text();
  assert.match(svc, /class="svc-laws"[\s\S]*href="\/leyes\/ley-85-25-alquileres"/);
  const page = await (await get('/leyes/ley-85-25-alquileres')).text();
  assert.match(page, /href="https:\/\/wa\.me\/\?text=[^"]*%2Fleyes%2Fley-85-25-alquileres"/);
});

test('a published video plays in place on the home page, the library, its law and its page, and is shared by plain links', async () => {
  const id = 'constitucion-dominicana';
  for (const u of ['/', '/leyes', '/leyes/videos', '/leyes/' + id, '/leyes/' + id + '/video']) {
    const page = await (await get(u)).text();
    assert.match(page, /<video controls[^>]*src="\/video\/leyes\/constitucion-dominicana\.mp4\?v=\w+"/, u);
    assert.match(page, /js\/law-player\.js/, u);
  }
  for (const [u, hl] of [['/leyes/' + id, ''], ['/leyes/' + id + '/video?hl=de', 'hl%3Dde']]) {
    const page = await (await get(u)).text();
    for (const [host, src] of [['https://wa.me/', 'whatsapp'], ['https://www.facebook.com/sharer/', 'facebook'], ['https://x.com/intent/post', 'x']]) {
      const href = page.match(new RegExp('href="(' + host.replace(/[.?]/g, '\\$&') + '[^"]*video[^"]*)"'));
      assert.ok(href && href[1].includes('utm_source%3D' + src) && href[1].includes(hl), u + ' ' + src);
    }
    assert.match(page, /download="juris-constitucion-dominicana-(es|de)\.mp4"/);
    assert.match(page, /data-vp-copy/);
  }
  assert.match(await (await get('/leyes/' + id + '/video')).text(), /og:image" content="[^"]*constitucion-dominicana-card\.jpg"/);
});

test('our pictures carry their fingerprint in every page, so a redrawn one shows at once', async () => {
  const { pictures } = require('../src/icons'); const { asset } = require('../src/perf');
  const src = '/img/leyes/ley-85-25-alquileres.webp';
  assert.equal(pictures(`<img src="${src}"><a href="${src}">`), `<img src="${asset(src)}"><a href="${src}">`);
  assert.match(asset(src), /\?v=\w+$/);
  assert.equal(pictures('<img src="/img/no-such.webp">'), '<img src="/img/no-such.webp">');
  const page = await (await get('/leyes')).text();
  assert.equal((page.match(/src="\/img\/leyes\/[\w-]+\.webp"/g) || []).length, 0);
});

test('Leo stands whole above the footer', async () => {
  const page = await (await get('/leyes')).text();
  assert.match(page, /class="pj-leo leo-stage is-live" data-leo[^>]*><svg class="leo-live"/);
  assert.doesNotMatch(page, /class="peek/);
  // the egrets cross the bay by day, dawn and dusk
  if (!page.includes('pj-noche')) assert.match(page, /<canvas class="pj-garzas"><\/canvas>[\s\S]*src="\/js\/garzas\.js/);
  // headings are there at once: only cards fade in on scroll
  assert.doesNotMatch(require('node:fs').readFileSync('public/js/app.js', 'utf8'), /querySelectorAll\('[^']*main h2'\)/);
  // a law starts with its plain explanation; what has been changed in it waits behind a tap
  const law = await (await get('/leyes/ley-16-92-codigo-de-trabajo')).text();
  assert.ok(law.indexOf('class="lw-intro"') < law.indexOf('<details class="lw-fold lw-note"') && law.includes('<details class="lw-fold lw-note"'));
});

test('every law has a video kit for the Despacho; a finished video gets its page, player, subtitles and VideoObject', async () => {
  const LV = require('../src/law-video');
  const law = leyes.byId['ley-16-92-codigo-de-trabajo'];
  // the script says only what the file says: every line comes from its fields
  const said = LV.script(law).scenes.map((x) => x.say);
  assert.ok(said.includes(law.faq[0].q.es) && said.includes(law.rights[0].es) && said.includes(law.story.es));
  for (const l of leyes.laws) { const sc = LV.script(l); assert.ok(sc.seconds > 30 && sc.seconds < 400, l.id + ' ' + sc.seconds); }
  const cap = LV.captions(law);
  assert.match(cap.tiktok.text, /utm_source=tiktok&utm_medium=video&utm_campaign=ley-16-92-codigo-de-trabajo/);
  assert.ok(cap.youtube.title.length <= 100);
  assert.match(LV.srt(law), /^1\n00:00:00,000 --> 00:00:0\d,\d{3}\n/);
  const vids = require('../config/law-videos');
  const real = { ...vids };   // the published ones are checked further down
  for (const k of Object.keys(vids)) delete vids[k];
  // no video yet: no public page
  assert.equal((await get('/leyes/' + law.id + '/video')).status, 404);
  assert.equal((await get('/leyes/videos')).status, 404);
  // a finished video
  vids[law.id] = { file: '/video/leyes/' + law.id + '.mp4', seconds: 95, uploaded: '2026-12-20', lang: 'es' };
  try {
    const page = await (await get('/leyes/' + law.id + '/video')).text();
    assert.match(page, /<video [^>]*src="\/video\/leyes\/ley-16-92-codigo-de-trabajo\.mp4(\?v=\w+)?"/);
    assert.match(page, /<track kind="captions" src="\/leyes\/ley-16-92-codigo-de-trabajo\/video\.vtt\?v=es"/);
    const video = ld(page).find((n) => n['@type'] === 'VideoObject');
    assert.ok(video && video.duration === 'PT1M35S' && video.transcript.includes(law.rights[0].es));
    const vtt = await get('/leyes/' + law.id + '/video.vtt');
    assert.match(vtt.headers.get('content-type'), /text\/vtt/);
    assert.match(await vtt.text(), /^WEBVTT\n\n1\n00:00:00\.000 --> /);
    assert.match(await (await get('/leyes/' + law.id)).text(), /class="lw-video"/);
    assert.match(await (await get('/leyes/videos')).text(), new RegExp('href="/leyes/' + law.id + '/video"'));
    assert.ok((await (await get('/sitemap-leyes-es.xml')).text()).includes('/leyes/' + law.id + '/video'));
    assert.match(await (await get('/leyes/' + law.id + '.md')).text(), /\/video/);
    // its own lines and another language: that language's pages play it, with its subtitles and transcript
    Object.assign(vids[law.id], { said: [[0.5, 3, 'Me botaron.']], versions: { en: { file: '/video/leyes/x-en.mp4', seconds: 61, said: [[0.5, 4, 'They fired me and I want to know what they owe me today.']] } } });
    const en = await (await get('/leyes/' + law.id + '/video?hl=en')).text();
    assert.ok(en.includes('src="/video/leyes/x-en.mp4') && en.includes('They fired me') && en.includes('video.vtt?v=en') && en.includes('/video?hl=es"'));
    const enLd = ld(en).find((n) => n['@type'] === 'VideoObject');
    assert.ok(enLd.inLanguage === 'en' && enLd.duration === 'PT1M1S' && enLd.transcript.startsWith('They fired me'));
    assert.match(await (await get('/leyes/' + law.id + '/video.vtt?v=en')).text(), /^WEBVTT\n\n00:00\.500 --> 00:0\d\.\d{3}\nThey fired me/);
    assert.match(await (await get('/leyes/' + law.id + '/video.vtt?v=xx')).text(), /Me botaron\./);
    // its transcript plays from each line, and one video alone offers no others
    assert.match(en, /data-vp-line="0\.5" data-vp-to="4"><button type="button" hidden/);
    assert.doesNotMatch(en, /class="lwv-more"/);
    // another law's video, only in Spanish: offered under this one, newest first in the library, its language told
    const other = 'ley-85-25-alquileres';
    vids[other] = { file: '/video/leyes/y.mp4', seconds: 40, uploaded: '2026-12-22', lang: 'es', said: [[0, 2, 'Hola.']] };
    const both = await (await get('/leyes/' + law.id + '/video?hl=en')).text();
    assert.match(both, new RegExp('class="lwv-more"[\\s\\S]*href="/leyes/' + other + '/video[\\s\\S]*<small>In Spanish</small>'));
    const lib = await (await get('/leyes/videos')).text();
    assert.ok(lib.indexOf(`href="/leyes/${other}/video"`) < lib.indexOf(`href="/leyes/${law.id}/video"`));
    const enOther = await (await get('/leyes/' + other + '/video?hl=en')).text();
    assert.ok(enOther.includes('spoken and subtitled in Spanish') && enOther.includes('<div lang="es"><p class="lwv-said"'));
    delete vids[other];
    // the subtitles to upload with it, timed to the video itself
    assert.match(LV.videoSrt(law, LV.video(law.id, 'en')), /^1\n00:00:00,500 --> 00:00:0\d,\d{3}\nThey fired me/);
  } finally { delete vids[law.id]; Object.assign(vids, real); }
  // the published videos: their files are there, every line has its time, inside the video's length
  for (const [id, v] of Object.entries(real)) for (const x of [v, ...Object.values(v.versions || {})]) {
    for (const f of [x.file, x.poster]) assert.ok(require('node:fs').existsSync('public' + f), f);
    if (x.said) x.said.forEach(([a, z, t], i) => assert.ok(a < z && z <= x.seconds + 1 && t && (!i || a >= x.said[i - 1][1] - 0.01), id + ' line ' + i));
  }
  // the Despacho's kit
  const email = 'lawyer-laws@test.local', password = 'correct-horse-battery';
  require('../src/db').run("INSERT INTO users (email, password_hash, name, role, created_at) VALUES (?,?,?,'admin',?)", email, require('../src/security').hashPassword(password), 'Lawyer', new Date().toISOString());
  const jar = {};
  const H = () => ({ cookie: Object.entries(jar).map(([k, v]) => k + '=' + v).join('; '), 'accept-language': 'es' });
  const take = (r) => { for (const c of r.headers.getSetCookie()) { const [pair] = c.split(';'); const i = pair.indexOf('='); jar[pair.slice(0, i)] = pair.slice(i + 1); } return r; };
  take(await fetch(base + '/ingresar', { headers: H() }));
  take(await fetch(base + '/ingresar', { method: 'POST', headers: H(), redirect: 'manual', body: new URLSearchParams({ _csrf: jar.csrf, email, password }) }));
  const list = await (await fetch(base + '/admin/videos', { headers: H() })).text();
  assert.match(list, /Videos de leyes/);
  for (const l of leyes.laws) assert.ok(list.includes('href="/admin/videos/' + l.id + '"'), l.id);
  const kit = await (await fetch(base + '/admin/videos/' + law.id, { headers: H() })).text();
  assert.match(kit, /utm_source=tiktok/);
  const srt = await fetch(base + '/admin/videos/' + law.id + '/guion.srt?lengua=en', { headers: H() });
  assert.equal(srt.status, 200);
  assert.match(srt.headers.get('content-disposition'), /ley-16-92-codigo-de-trabajo-en\.srt/);
  // a published one: its files and its own subtitles in each language
  const pub = await (await fetch(base + '/admin/videos/constitucion-dominicana', { headers: H() })).text();
  for (const x of ['es', 'en', 'de']) assert.ok(pub.includes(`download="juris-constitucion-dominicana-${x}.mp4"`) && pub.includes(`/video.srt?lengua=${x}"`), x);
  const own = await fetch(base + '/admin/videos/constitucion-dominicana/video.srt?lengua=de', { headers: H() });
  assert.match(await own.text(), /^1\n00:00:01,100 --> [\s\S]*Es klopft/);
  for (const l of leyes.laws) for (const g of ['es', 'en', 'de']) assert.ok(LV.captions(l, g).youtube.title.length <= 100, l.id);
});

test('the law search: the law for everyone leads, a word it does not know gives no short answer, and the services come before the list', async () => {
  const S = require('../src/law-search');
  const L = (x) => (typeof x === 'string' ? x : x.es);
  const es = (q) => S.results(q, { lang: 'es', L });
  const lead = [['me botaron del trabajo', 'ley-16-92-codigo-de-trabajo'], ['cuantos dias de vacaciones', 'ley-16-92-codigo-de-trabajo'], ['vacaciones empleado publico', 'ley-41-08-funcion-publica'],
    ['despido vih', 'ley-135-11-vih-sida'], ['mi casero me quiere sacar', 'ley-85-25-alquileres'], ['pension alimenticia', 'ley-136-03-codigo-de-ninos-ninas-y-adolescentes'],
    ['multa de transito', 'ley-63-17-movilidad-y-transito'], ['me chocaron y se fue', 'ley-63-17-movilidad-y-transito']];
  for (const [q, id] of lead) {
    const r = es(q);
    assert.equal(r.rows[0] && r.rows[0].law.id, id, q);
    if (r.answer) assert.equal(r.answer.law.id, id, 'the short answer to ' + q);
  }
  const odd = es('vacaciones del trabajo en zzyzx');
  assert.ok(odd.total && odd.missing.length);
  assert.equal(odd.answer, null, 'no short answer when a word is unknown');
  assert.deepEqual(es('me venieron a embargar').fixed, []);
  const html = await (await get('/leyes?q=' + encodeURIComponent('pension alimenticia'))).text();
  assert.ok(html.indexOf('class="lw-case') > 0 && html.indexOf('class="lw-case') < html.indexOf('class="lw-hits"'));
});

test('a law page: the bar at the bottom of a phone says a percentage short, with the amount to start', async () => {
  const html = await (await get('/leyes/ley-16-92-codigo-de-trabajo')).text();
  const bar = /<div class="s2-sticky lw-sticky"[\s\S]*?<\/div>/.exec(html)[0];
  assert.match(bar, /<b>30% · RD\$35,000 para empezar<\/b>/);
});

test('the visual history: eras touch and follow each other, every reference is a real history line, and no line is lost', async () => {
  const { ERAS, THREADS, BIRTH, DUELS, lineOf } = require('../config/law-eras');
  const html = await (await get('/leyes/historia')).text(), fs = require('node:fs'), path = require('node:path');
  // "La misma pregunta, otro año": answers in order, in three languages, each checked on the page of a law of the library
  const { ASK } = require('../config/law-eras');
  assert.equal((html.match(/class="hx-q"/g) || []).length, ASK.length);
  for (const x of ASK) {
    assert.ok(leyes.byId[x.law] && x.a.length > 1, x.law);
    x.a.forEach((y, i) => { assert.ok(leyes.byId[y.law], y.law); assert.ok(!i || y.year > x.a[i - 1].year, x.law); for (const o of [x.q, x.tab, y, y.mark]) assert.ok(o.es && o.en && o.de, x.law); });
  }
  let at = -1;
  ERAS.forEach((e, i) => {
    const next = ERAS[i + 1];
    assert.equal(e.to, next ? next.from - 1 : null, e.id);
    const pos = html.indexOf(`id="${e.id}"`); assert.ok(pos > at, e.id + ' in order'); at = pos;
    // A window in time belongs to its era, rests on a history line of its law, and has its clip and first picture
    for (const w of e.windows || []) {
      assert.ok(w.year >= e.from && (!e.to || w.year <= e.to), w.clip); assert.ok(w.es && w.en && w.de, w.clip);
      assert.ok((leyes.byId[w.law].history || []).some((h) => String(h.year) === String(w.year)), w.clip + ': no history line of ' + w.year);
      for (const x of ['.mp4', '.webp']) assert.ok(fs.existsSync(path.join(__dirname, '../public/video/historia', w.clip + x)), w.clip + x);
    }
    for (const f of [e.img, e.img + '-m']) assert.ok(fs.existsSync(path.join(__dirname, '../public/img/historia', f + '.webp')), f);
    assert.equal(e.moments.filter((m) => m.big).length, 1, e.id + ' leads with one moment');
    const pics = e.moments.filter((m) => m.pic).map((m) => m.pic); for (const x of pics) assert.ok(fs.existsSync(path.join(__dirname, '../public/img/leyes', x + '.webp')) && !e.moments.some((m) => m.law === x), x);
    for (const m of e.moments) assert.ok(m.year >= e.from && m.year <= (e.to || 9999) && lineOf(leyes, m), `${e.id}: ${m.law} ${m.year}`);
  });
  for (const m of [...BIRTH, ...DUELS.flat()]) assert.ok(lineOf(leyes, m) && m.es && m.en && m.de, `${m.law} ${m.year}`);
  for (const d of DUELS) assert.ok(d.length === 2 && d[0].year !== d[1].year);
  const older = DUELS.map((d) => (d[0].year < d[1].year ? 'l' : 'r')).join(''); assert.ok(/l.*l/.test(older) && /r.*r/.test(older), 'the older law is not always on the same side: ' + older);
  // every stop can say that a topic has no card, and that it has nothing at all; the birth year speaks of none, one, some and all
  assert.equal((html.match(/data-hx-none hidden/g) || []).length, ERAS.length); assert.equal((html.match(/data-hx-gone hidden/g) || []).length, ERAS.length);
  for (const k of ['none', 'single', 'every', 'sum']) assert.match(html, new RegExp(`data-t-${k}="En \\{y\\}, `));
  const total = leyes.laws.reduce((n, l) => n + (l.history || []).length, 0);
  assert.equal((html.match(/class="lw-year"/g) || []).length, total, 'every history line is in the page');
  const threads = new Set(THREADS.map((t) => t.id));
  for (const m of html.matchAll(/<li[^>]* data-t="([^"]*)"/g)) assert.ok(threads.has(m[1]), 'topic ' + m[1]);
  assert.doesNotMatch(html, /<style|\sstyle="|<script>/);
});

test('every text of the law pages has its German', async () => {
  const missing = [];
  for (const l of leyes.laws) leyes.eachText(l, (t, place) => { if (!t.de) missing.push(l.id + ' ' + place); });
  assert.deepEqual(missing.slice(0, 10), [], 'node scripts/law-german.js lists them');
});

test('the law search: everyday words in three languages find their law, German finds German text, and the question pages are linked', async () => {
  const S = require('../src/law-search');
  const { LIST } = require('../src/law-situations');
  const leyes = require('../config/leyes');
  // every situation names laws the library has
  for (const [ids, , re] of LIST) for (const n of ids) assert.ok(leyes.laws.some((l) => l.id === n || l.id.startsWith('ley-' + n + '-') || l.id.startsWith(n + '-')), n + ' ' + re);
  const say = {
    es: [['mi esposo me pega', 'ley-24-97'], ['mi jefe no me paga las horas extra', 'ley-16-92'], ['se me perdio el pasaporte', 'ley-208-71'], ['me clonaron la tarjeta', 'ley-183-02'], ['me subieron el alquiler', 'ley-85-25'], ['me accidente en el trabajo', 'ley-397-19'], ['quiero dejar a mi marido', 'ley-1306-bis']],
    en: [['buying a used car', 'ley-492-08'], ['husband hits me', 'ley-24-97'], ['retire in the dominican republic', 'ley-171-07'], ['condo fees not paid', 'ley-5038'], ['i was cheated by a lawyer', 'ley-3-19'], ['handwritten will valid', 'codigo-civil']],
    de: [['ich wurde gekündigt', 'ley-16-92'], ['Vermieter gibt Kaution nicht zurück', 'ley-85-25'], ['Strom abgeschaltet', 'ley-125-01'], ['Gebrauchtwagen kaufen', 'ley-492-08'], ['Führerschein', 'ley-63-17'], ['Haus vererben Steuer', 'ley-2569']],
  };
  for (const lang of Object.keys(say)) for (const [q, id] of say[lang]) assert.ok(S.search(q + ' ', { lang }).rows[0].law.id.startsWith(id), lang + ' ' + q);
  // the special law keeps the lead when it is the one named
  assert.ok(S.search('me botaron por tener vih ').rows[0].law.id.startsWith('ley-135-11'));
  // the German page answers in German, marks the German word, and leads to the question's own page
  const html = await (await get('/leyes?hl=de&q=' + encodeURIComponent('Müll verbrennen'))).text();
  assert.match(html, /class="lw-answer"[\s\S]*verboten/);
  assert.match(html, /<mark>[Vv]erb\w+<\/mark>/);
  const links = [...html.matchAll(/href="(\/respuestas\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(links.length);
  for (const u of links) assert.equal((await get(u)).status, 200, u);
  // wages owed: the law, and no quick answer that is about something else
  assert.equal(S.results('mi jefe no me paga el sueldo ', { lang: 'es', L: (x) => (typeof x === 'string' ? x : x.es) }).answer, null);
  for (const l of leyes.laws.filter((x, i) => i % 8 === 0 || /^ley-(218-07|288-05|489-08|3-02|88-03)-/.test(x.id))) for (const lang of ['es', 'en', 'de']) assert.equal(S.search(l.short[lang] + ' ', { lang }).rows[0].law.id, l.id, l.short[lang]);
});

test('the history page is shared with its own picture, in the language of the link, light enough for WhatsApp', async () => {
  for (const l of ['es', 'en', 'de']) {
    const html = await (await get('/leyes/historia?hl=' + l)).text(), file = `/img/historia/compartir-${l}.jpg`;
    for (const tag of ['og:image', 'twitter:image']) assert.match(html, new RegExp(`${tag}" content="[^"]*${file.replace('.', '\\.')}"`), `${l} ${tag}`);
    const jpg = Buffer.from(await (await get(file)).arrayBuffer());
    assert.ok(jpg.length > 20000 && jpg.length < 300000, `${l}: ${jpg.length} bytes`);
    let i = 2; while (!(jpg[i + 1] >= 0xc0 && jpg[i + 1] <= 0xc2)) i += 2 + jpg.readUInt16BE(i + 2);   // the size is in the frame header
    assert.deepEqual([jpg.readUInt16BE(i + 7), jpg.readUInt16BE(i + 5)], [1200, 630], l);
  }
});
