// Small SVG charts for the Despacho, drawn on our server (no script, no style attribute: the CSP allows neither).
// Colours come from CSS classes (.mc-*), so the page's palette and dark mode apply. Each bar has a <title>, which
// browsers show on hover and screen readers read; the page also gives the same numbers as a table.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Columns over time: one series. points = [{ v, label }].
function columns(points, { label = '' } = {}) {
  const n = Math.max(points.length, 1), W = 600, H = 120, slot = W / n, gap = n > 60 ? 1 : 2;
  const max = Math.max(1, ...points.map((p) => p.v));
  const bars = points.map((p, i) => {
    const h = p.v ? Math.max(2, Math.round((p.v / max) * (H - 4))) : 0;
    const x = (i * slot + gap / 2).toFixed(2), w = Math.max(0.5, slot - gap).toFixed(2);
    const t = `<title>${esc(p.label)}: ${esc(p.text != null ? p.text : p.v)}</title>`;
    return `<g>${t}<rect class="mc-hit" x="${x}" y="0" width="${w}" height="${H}"/>${h ? `<rect class="mc-bar" x="${x}" y="${H - h}" width="${w}" height="${h}" rx="1"/>` : ''}</g>`;
  }).join('');
  return `<svg class="mc mc-cols" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${esc(label)}">` +
    `<line class="mc-base" x1="0" y1="${H - 0.5}" x2="${W}" y2="${H - 0.5}"/>${bars}</svg>`;
}

// One horizontal bar for a share (0–1), e.g. beside a list item.
function share(frac) {
  const w = Math.max(0, Math.min(100, frac * 100)).toFixed(1);
  return `<svg class="mc mc-share" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true" focusable="false"><rect class="mc-track" x="0" y="0" width="100" height="6" rx="3"/><rect class="mc-bar" x="0" y="0" width="${w}" height="6" rx="3"/></svg>`;
}

// Good / fair / poor in one bar, with a 1-unit gap between the parts; the words sit beside it in the page.
function rated(good, fair, poor) {
  const t = good + fair + poor || 1;
  let x = 0;
  const part = (n, cls) => { if (!n) return ''; const w = (n / t) * 100; const s = `<rect class="${cls}" x="${x.toFixed(2)}" y="0" width="${Math.max(0, w - 0.6).toFixed(2)}" height="8" rx="2"/>`; x += w; return s; };
  return `<svg class="mc mc-rated" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true" focusable="false">${part(good, 'mc-good')}${part(fair, 'mc-fair')}${part(poor, 'mc-poor')}</svg>`;
}

module.exports = { columns, share, rated, esc };
