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

// Weekday × hour grid (7 rows of 24): one hue from light to dark in five steps, a <title> per cell.
// Its own aspect ratio (not stretched), so the day and hour labels inside stay readable.
function heat(rows, dayNames, cellText) {
  const C = 13, G = 2, L = 34, T = 14, W = L + 24 * C, H = T + 7 * C;
  const max = Math.max(1, ...rows.flat());
  const step = (v) => (!v ? 0 : Math.min(4, 1 + Math.floor((v / max) * 3.999)));
  let out = '';
  for (let h = 0; h < 24; h += 3) out += `<text class="mc-lbl" x="${L + h * C + 1}" y="${T - 4}">${h}h</text>`;
  // Monday first, as calendars in the Dominican Republic show it.
  [1, 2, 3, 4, 5, 6, 0].forEach((d, i) => {
    out += `<text class="mc-lbl" x="0" y="${T + i * C + C - 4}">${esc(dayNames[d])}</text>`;
    for (let h = 0; h < 24; h++) {
      const v = rows[d][h];
      out += `<rect class="mc-h${step(v)}" x="${L + h * C}" y="${T + i * C}" width="${C - G}" height="${C - G}" rx="2"><title>${esc(cellText(d, h, v))}</title></rect>`;
    }
  });
  return `<svg class="mc mc-heat" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(cellText(-1, -1, max))}">${out}</svg>`;
}

// Progress toward a goal: the bar so far, and a thin mark where it should be today (the pace).
function goal(value, target, pace) {
  const w = Math.max(0, Math.min(100, (value / (target || 1)) * 100)).toFixed(1), p = Math.max(0, Math.min(100, (pace / (target || 1)) * 100)).toFixed(1);
  return `<svg class="mc mc-goal" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true" focusable="false"><rect class="mc-track" x="0" y="2" width="100" height="6" rx="3"/><rect class="mc-bar" x="0" y="2" width="${w}" height="6" rx="3"/><line class="mc-pace" x1="${p}" y1="0" x2="${p}" y2="10"/></svg>`;
}

module.exports = { columns, share, rated, heat, goal, esc };
