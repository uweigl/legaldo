// Line icons: on every page, every emoji in the rendered HTML becomes a thin line icon
// (src/icon-paths.js), so the site shows one calm, consistent set however a view or Leo's state wrote it.
// Text marks (✓ ✕ ➤ ☰ © ® ™), country flags and the 1–5 faces of the satisfaction question stay as they are.
// Inside attributes, <title>, <option> and <textarea> an emoji cannot become a picture, so it is dropped there;
// Headings (h1–h3) lose their emojis: the words stand alone. <script> and <style> are left untouched. Emojis with no icon here are dropped too.
const { PATHS } = require('./icon-paths');

const KEEP = new Set(['✓', '✔', '✕', '✗', '➤', '☰', '©', '®', '™', '😞', '🙁', '😐', '🙂', '😄', '↑', '↓', '↔', '↕']);
const EMOJI = /\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?)*/gu;
const OPEN = 'viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"';

const { facts } = require('./page-facts');   // what the page holds, as classes on html, body and main
const MISSING = new Set();   // emojis with no icon yet (dev aid: icons.MISSING)
const keyOf = (e) => { const k = e.replace(/\uFE0F/g, ''); return PATHS[k] ? k : [...k][0]; };

// The <svg> for an emoji, or '' when there is none.
function svg(e) {
  const p = PATHS[keyOf(e)];
  if (!p && !MISSING.has(e)) { MISSING.add(e); if (process.env.ICONS_DEBUG) console.log('ICON-MISSING', e, JSON.stringify(e)); }
  return p ? `<svg class="ico" ${OPEN}>${p}</svg>` : '';
}

const drop = (s) => s.replace(EMOJI, (e) => (KEEP.has(e.replace(/\uFE0F/g, '')) ? e : '\u0000')).replace(/\u0000\s?/g, '');
// An icon followed by words gets a small gap of its own (class ico-gap) in place of the space, so it never touches
// them, even in a flex row where a space would vanish. An emoji alone in its element (an icon tile) gets none.
function swapText(s) {
  const alone = s.trim() && !s.replace(EMOJI, '').trim();
  return s.replace(EMOJI, (e) => {
    if (KEEP.has(e.replace(/\uFE0F/g, ''))) return e;
    const x = svg(e);
    return x ? (alone ? x : x.replace('class="ico"', 'class="ico ico-gap"') + '\u0001') : '\u0000';
  }).replace(/\u0000\s?/g, '').replace(/\u0001\s?/g, '');
}

function swap(html) {
  let raw = null;   // inside <script>/<style> (left alone) or <title>/<option>/<textarea> (emojis dropped)
  let head = 0;     // inside a heading: its words stand alone, so its emojis are dropped
  return String(html).split(/(<!--[\s\S]*?-->|<[^>]*>)/).map((part) => {
    if (part.startsWith('<')) {
      const m = /^<(\/?)([a-zA-Z][a-zA-Z0-9]*)/.exec(part);
      if (m) {
        const name = m[2].toLowerCase();
        if (/^h[1-3]$/.test(name) && !raw) head = Math.max(0, head + (m[1] ? -1 : 1));
        if (m[1] && raw === name) raw = null;
        else if (!m[1] && !raw && ['script', 'style', 'title', 'option', 'textarea'].includes(name) && !part.endsWith('/>')) raw = name;
      }
      return raw === 'script' || raw === 'style' ? part : drop(part);
    }
    if (raw === 'script' || raw === 'style') return part;
    return raw || head ? drop(part) : swapText(part);
  }).join('');
}

// Our own pictures and videos carry the fingerprint of their content in every page (src/perf.js, `asset`): a redrawn
// picture gets a new address, so nobody keeps seeing the old one from their browser's store.
const { asset } = require('./perf');
const pictures = (html) => html.replace(/(\s(?:src|poster)=")(\/(?:img|video)\/[\w\-./]+\.(?:svg|webp|avif|png|jpe?g|mp4))(?=")/g, (m, a, p) => a + asset(p));

// Middleware: every rendered page goes through swap() (public site, Oficina Digital and Despacho).
function office(req, res, next) {
  const render = res.render.bind(res);
  res.render = (view, opts, cb) => {
    if (typeof opts === 'function') { cb = opts; opts = {}; }
    render(view, opts || {}, (err, html) => {
      if (err) return cb ? cb(err) : req.next(err);
      html = facts(pictures(swap(html)));
      return cb ? cb(null, html) : res.send(html);
    });
  };
  next();
}

module.exports = { swap, pictures, svg, office, MISSING };
