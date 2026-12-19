// IndexNow (https://www.indexnow.org): tells Bing, Yandex, Seznam, Naver, Yep and the other engines that share
// IndexNow which pages exist or changed, instead of waiting for them to crawl. The key is made once and kept in the
// database; src/routes/ai-index.js serves it at /<key>.txt to prove the site is ours.
// On the live site only (production, an https BASE_URL, not the Render preview): a minute after start and then
// daily, every sitemap page in every language is sent, but only when that list differs from the last one accepted.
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

// Every indexable page, in every live language, as absolute addresses (the same list as /sitemap.xml).
function urls() {
  const { BASE_URL } = require('./notify');
  const langs = require('./i18n').LIVE;
  const out = [];
  for (const e of require('./routes/sitemap').entries()) {
    const loc = BASE_URL + e.path.split('/').map(encodeURIComponent).join('/');
    for (const l of langs) out.push(l === 'es' ? loc : `${loc}?hl=${l}`);
  }
  return [...new Set(out)];
}

const live = () => {
  const { BASE_URL } = require('./notify');
  return require('./security').PROD && /^https:\/\//.test(BASE_URL) && !process.env.RENDER;
};

// Sends the list when it changed since the last accepted submission (or when forced). Returns what happened.
// The latest submission, for Despacho → Estadísticas → Buscadores e IA.
function note(x) { run("INSERT OR REPLACE INTO app_keys (name, value) VALUES ('indexnow_last', ?)", JSON.stringify(x)); }
function lastSubmission() { const r = get("SELECT value FROM app_keys WHERE name = 'indexnow_last'"); try { return r ? JSON.parse(r.value) : null; } catch { return null; } }

async function submit({ force = false } = {}) {
  const { BASE_URL } = require('./notify');
  const list = urls();
  const hash = crypto.createHash('sha256').update(list.join('\n')).digest('hex');
  const last = get("SELECT value FROM app_keys WHERE name = 'indexnow_sent'");
  if (!force && last && last.value === hash) return { sent: 0, skipped: true };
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
  run("INSERT OR REPLACE INTO app_keys (name, value) VALUES ('indexnow_sent', ?)", hash);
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
