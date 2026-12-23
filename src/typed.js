// What a lawyer typed in a form that was sent back, kept for the next page so nothing has to be written again.
// In memory only (the site is one process), read once, for ten minutes at most.
const KEEP_MS = 10 * 60e3;
const kept = new Map();

function keep(userId, form, values) {
  for (const [k, x] of kept) if (Date.now() - x.at > KEEP_MS) kept.delete(k);
  kept.set(userId + ':' + form, { at: Date.now(), values });
}
function take(userId, form) {
  const k = userId + ':' + form, x = kept.get(k);
  kept.delete(k);
  return x && Date.now() - x.at <= KEEP_MS ? x.values : null;
}

module.exports = { keep, take };
