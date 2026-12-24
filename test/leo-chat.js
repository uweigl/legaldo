// Leo's chat run without a browser: the real scripts (leo-mind, leo-find, leo-de, leo, leo-talk) against a page small
// enough for them, with the index, the written answers and the service facts from the running site. Used by leo-talk.test.js.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const js = (f) => fs.readFileSync(path.join(__dirname, '..', 'public', 'js', f), 'utf8');
const scripts = {};
const script = (f) => scripts[f] || (scripts[f] = new vm.Script(js(f), { filename: f }));

class El {
  constructor(tag) { this.tag = tag; this.dataset = {}; this.kids = []; this.value = ''; this.on = {}; this.classList = { add() {}, remove() {}, toggle() {}, contains: () => false }; }
  append(...x) { this.kids.push(...x); }
  remove() {}
  setAttribute() {}
  addEventListener(t, f) { (this.on[t] = this.on[t] || []).push(f); }
  querySelector(s) { return (this.find && this.find[s]) || null; }
  get lastElementChild() { return this.kids.at(-1) || null; }
  querySelectorAll() { return []; }
  closest(s) { return (this.near && this.near[s]) || null; }
  focus() {}
  fire(t, e) { (this.on[t] || []).forEach((f) => f({ preventDefault() {}, ...e })); }
}

// answers: a cache of what the site returns, shared by the conversations of one test file
module.exports = function chats(base, answers = new Map()) {
  const finders = {};
  // cases: what a signed-in client's /portal/leo.json returns (nobody is signed in without it)
  return function open(lang = 'es', url = '/', cases = null) {
    let open = 0, now = [];
    const log = new El('ol'), input = new El('input'), form = new El('form'), box = new El('div'), panel = new El('details');
    form.find = { 'input:not([type=hidden])': input };
    box.find = { '[data-chat-log]': log, form };
    box.near = { details: panel };
    box.dataset = { hello: 'hello', send: 'send', office: 'office', consult: '/consulta', name: '', ...(cases ? { client: '1' } : {}) };
    const store = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
    const fetchJson = (u) => {
      if (cases && u === '/portal/leo.json') return Promise.resolve({ ok: true, json: async () => ({ cases }) });
      const full = u + (/[?&]hl=/.test(u) ? '' : (u.includes('?') ? '&' : '?') + 'hl=' + lang);
      if (!answers.has(full)) answers.set(full, fetch(base + full).then(async (r) => ({ ok: r.ok, text: await r.text() })));
      open++;
      return answers.get(full).then((r) => ({ ok: r.ok, json: async () => JSON.parse(r.text) })).finally(() => { setImmediate(() => { open--; }); });
    };
    const loc = { pathname: url, search: '', href: url };
    const ctx = {
      console, URLSearchParams, sessionStorage: store(), localStorage: store(), location: loc, fetch: fetchJson,
      matchMedia: () => ({ matches: true, addEventListener() {} }),
      requestAnimationFrame() {}, addEventListener() {},
      // the pauses between his messages are kept in order, not waited for; the long timers never come
      setTimeout: (f, ms) => { if (ms < 8000) now.push({ f, ms: ms || 0 }); return now[now.length - 1]; },
      clearTimeout: (x) => { now = now.filter((t) => t !== x); },
      document: {
        documentElement: { lang }, hidden: false, head: new El('head'),
        querySelector: (s) => (s === '[data-leo-chat]' ? box : null), querySelectorAll: () => [],
        createElement: (t) => new El(t), addEventListener() {},
      },
    };
    ctx.window = ctx;
    ctx.ldIndex = () => fetchJson('/buscar.json').then((r) => r.json());
    vm.createContext(ctx);
    ['leo-mind.js', 'leo-find.js', ...(lang === 'de' ? ['leo-de.js'] : []), 'leo.js', 'leo-options.js', 'leo-talk.js'].forEach((f) => script(f).runInContext(ctx));

    // the finder's index takes a while to build and is the same in every conversation of a language
    const F = ctx.LeoFind;
    ctx.LeoFind = { ...F, build: (...a) => finders[lang] || (finders[lang] = F.build(...a)) };

    const state = () => JSON.parse(ctx.sessionStorage.getItem('ld-leo-chat') || '{"turns":[]}');
    const settle = async () => {
      for (let quiet = 0; quiet < 8;) {
        await new Promise((r) => setImmediate(r));
        if (now.length) { now.sort((a, b) => a.ms - b.ms); now.shift().f(); quiet = 0; } else if (open) quiet = 0; else quiet++;
      }
    };
    return {
      state,
      // What Leo answers: { text, links, services } of the messages after this one
      async say(text) {
        const from = log.kids.length; input.value = text; form.fire('submit'); await settle();
        const shown = log.kids.slice(from).filter((k) => /chat-leo/.test(k.className) && !/typing/.test(k.className)).flatMap((k) => k.kids.filter((x) => x.tag === 'p').map((x) => x.textContent)).join('\n');
        const turns = state().turns, at = turns.map((t) => t.who === 'me' && t.text === text).lastIndexOf(true), out = turns.slice(at + 1);
        const links = out.flatMap((t) => (t.links || []).flatMap((l) => (l.go ? [l.u, '/empezar?servicio=' + l.go] : [l.u])));
        return { shown, text: out.map((t) => t.text).join('\n'), links, services: [...new Set(links.map((l) => (/^\/servicios\/([a-z0-9-]+)$/.exec(l) || [])[1]).filter(Boolean))], send: out.some((t) => t.send) };
      },
      // The options under his latest message, and a tap on one of them
      options: () => { const last = log.kids.filter((k) => k.kids).at(-1), ul = last && last.kids.find((k) => k.className === 'chat-opts'); return ul ? ul.kids.map((li) => li.kids[0]) : []; },
      async tap(label) {
        const b = this.options().find((x) => x.textContent === label); if (!b) throw new Error('no option: ' + label + ' in ' + this.options().map((x) => x.textContent).join(' | '));
        const from = log.kids.length; b.fire('click'); await settle();
        return { text: log.kids.slice(from).filter((k) => /chat-leo/.test(k.className) && !/typing/.test(k.className)).flatMap((k) => k.kids.filter((x) => x.tag === 'p').map((x) => x.textContent)).join('\n'), svc: (state().asked || {}).lastSvc, state: state() };
      },
      // "Pasárselo a un abogado": where it goes and what the intake receives
      send() {
        box.fire('click', { target: { closest: (s) => (s === '[data-chat-send]' ? {} : null) } });
        return { url: loc.href, draft: JSON.parse(ctx.localStorage.getItem('ld-draft-intake')).v };
      },
    };
  };
};
