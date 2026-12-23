// What a page holds, written on its <html>, <body> and <main> as classes when the server sends it (src/icons.js, every
// page): h-tabbar, h-office… The style sheet used to ask the browser (body:has(.tabbar), main:has(.pd)), and the browser
// asked again, over the whole page, at every small change: on the catalogue, a second of work on a slow phone. Use a
// class from here instead of html/body/main:has(…). A new one goes in PUBLIC when public pages use it (then
// scripts/split-css.js keeps its rules), else in OFFICE.
const PUBLIC = {
  html: { 'h-guide': ['guide-live'], 'h-hx': ['hx'], 'h-papers': ['sl-page'], 'h-lwt': ['lw-text'] },
  body: { 'h-tabbar': ['tabbar'], 'h-patria': ['patria'], 'h-doc': ['ux7-doc'], 'h-hx': ['hx'] },
  main: {},
};
const OFFICE = {
  html: {},
  body: { 'h-jump': ['case-jump'], 'h-tabs6': ['c6-tabs'] },
  main: { 'h-paper': ['pd', 'case-office', 'lp-hero', 'pa'], 'h-office': ['pd', 'case-office', 'lp-hero', 'pa', 'acct'], 'h-case': ['case-office'], 'h-lp': ['lp-hero'], 'h-scene': ['pd-scene'] },
};

function facts(html) {
  const at = html.search(/<main\b/);
  if (at < 0) return html;
  const end = html.indexOf('</main>', at), holds = (s) => { const has = new Set(); for (const m of s.matchAll(/\sclass="([^"]*)"/g)) for (const c of m[1].split(/\s+/)) has.add(c); return has; };
  const inMain = holds(html.slice(at + 1, end < 0 ? html.length : end)), all = holds(html);
  const add = (s, tag) => {
    const names = Object.entries({ ...PUBLIC[tag], ...OFFICE[tag] }).filter(([, any]) => any.some((c) => (tag === 'main' ? inMain : all).has(c))).map(([n]) => n).join(' ');
    if (!names) return s;
    return s.replace(new RegExp(`<${tag}\\b[^>]*>`), (t) => (/\sclass="/.test(t) ? t.replace(/\sclass="/, (x) => x + names + ' ') : t.slice(0, -1) + ` class="${names}">`));
  };
  return add(add(add(html, 'main'), 'body'), 'html');
}

module.exports = { facts, PUBLIC: Object.values(PUBLIC).flatMap((x) => Object.keys(x)) };
