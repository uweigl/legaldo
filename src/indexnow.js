// IndexNow (https://www.indexnow.org): tells Bing, Yandex, Seznam, Naver, Yep and the other engines that share
// IndexNow which pages exist or changed, instead of waiting for them to crawl. The key is made once and kept in the
// database; src/routes/ai-index.js serves it at /<key>.txt to prove the site is ours.
// On the live site only (production, an https BASE_URL, not the Render preview): a minute after start and then
// daily, the pages that are new or whose content changed since the last accepted submission are sent (the protocol asks
// for changed pages, not for the whole site again). A page counts as changed when what it is written from changed: its
// service, law, question or guide in config, or its date in the sitemap.
const crypto = require('crypto');
const { db, get, run } = require('./db');

db.exec(`CREATE TABLE IF NOT EXISTS app_keys (name TEXT PRIMARY KEY, value TEXT NOT NULL);`);

const ENDPOINT = 'https://api.indexnow.org/indexnow';
const MAX = 10000;   // URLs per request, the protocol's limit

function key() {
  if (/^[a-f0-9]{32}$/.test(process.env.INDEXNOW_KEY || '')) return process.env.INDEXNOW_KEY;
  const k = get("SELECT value FROM app_keys WHERE name = 'indexnow'");
  if (k) return k.value;
  const v = crypto.randomBytes(16).toString('hex');
  run("INSERT OR IGNORE INTO app_keys (name, value) VALUES ('indexnow', ?)", v);
  return get("SELECT value FROM app_keys WHERE name = 'indexnow'").value;
}

// Every indexable page, in every language it is indexed in, as [absolute address, fingerprint of its content].
function pages() {
  const { address, entries, langsOf } = require('./routes/sitemap');
  const services = require('../config/services').byId, laws = require('../config/leyes').byId, answers = require('./answers').bySlug;
  const guides = Object.fromEntries(require('../config/guides').map((g) => [g.id, g]));
  const from = (p) => {
    const [, kind, id, more] = p.split('/');
    if (more || !id) return null;
    if (kind === 'servicios') return services[id];
    if (kind === 'leyes') return laws[id];
    if (kind === 'guias') return guides[id];
    const it = kind === 'respuestas' && answers[id];
    return it ? [it.q, it.a, it.law.status, it.law.sources] : null;
  };
  const out = new Map();
  for (const e of entries()) {
    const rev = crypto.createHash('sha256').update(JSON.stringify([e.path, e.lastmod || '', from(e.path) || ''])).digest('hex');
    for (const l of langsOf(e)) out.set(address(e.path) + (l === 'es' ? '' : '?hl=' + l), crypto.createHash('sha256').update(rev + l).digest('hex').slice(0, 12));
  }
  return [...out];
}
function urls() {
  const { address, entries, langsOf } = require('./routes/sitemap');
  return [...new Set(entries().flatMap((e) => langsOf(e).map((l) => address(e.path) + (l === 'es' ? '' : '?hl=' + l))))];
}

const live = () => {
  const { BASE_URL } = require('./notify');
  return require('./security').PROD && /^https:\/\//.test(BASE_URL) && !process.env.RENDER;
};

// The latest submission, for Despacho → Estadísticas → Buscadores e IA.
function note(x) { run("INSERT OR REPLACE INTO app_keys (name, value) VALUES ('indexnow_last', ?)", JSON.stringify(x)); }
function lastSubmission() { const r = get("SELECT value FROM app_keys WHERE name = 'indexnow_last'"); try { return r ? JSON.parse(r.value) : null; } catch { return null; } }

// Sends what is new or changed since the last accepted submission (everything when forced). Returns what happened.
async function submit({ force = false } = {}) {
  const { BASE_URL } = require('./notify');
  const now = pages(), known = get("SELECT value FROM app_keys WHERE name = 'indexnow_pages'");
  const sentBefore = new Set(known && !force ? known.value.match(/.{12}/g) : []);
  const list = now.filter(([, rev]) => !sentBefore.has(rev)).map(([u]) => u);
  if (!list.length) return { sent: 0, skipped: true };
  const host = new URL(BASE_URL).host;
  let sent = 0;
  for (let i = 0; i < list.length; i += MAX) {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host, key: key(), keyLocation: `${BASE_URL}/${key()}.txt`, urlList: list.slice(i, i + MAX) }),
      signal: AbortSignal.timeout(30e3),
    });
    if (res.status !== 200 && res.status !== 202) {
      const err = `IndexNow answered ${res.status}: ${(await res.text()).slice(0, 200)}`;
      note({ at: new Date().toISOString(), ok: false, error: err });
      throw new Error(err);
    }
    sent += Math.min(MAX, list.length - i);
  }
  run("INSERT OR REPLACE INTO app_keys (name, value) VALUES ('indexnow_pages', ?)", now.map(([, rev]) => rev).join(''));
  note({ at: new Date().toISOString(), ok: true, sent });
  return { sent };
}

function start() {
  if (!live()) return;
  const go = () => submit().then((r) => r.sent && console.log(`IndexNow: ${r.sent} pages sent`)).catch((e) => console.error('IndexNow:', e.message));
  setTimeout(go, 60e3).unref();
  setInterval(go, 24 * 3600e3).unref();
}

module.exports = { key, urls, submit, start, live, lastSubmission };
