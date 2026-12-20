'use strict';
// Ley de la semana: one law of the library featured each week, on the home page, in the library and in the Oficina Digital.
// The same law all week for everyone (weeks start on Monday, Santo Domingo time), going round every law in force
// that says what it gives (rights), in a fixed shuffled order so neighbours in the list are not neighbours in time.
const { laws } = require('../config/leyes');

const DAY = 86400000, MONDAY0 = Date.UTC(1970, 0, 5); // the first Monday of 1970
const pool = () => laws.filter((l) => l.status.code !== 'derogada' && (l.rights || []).length)
  .map((l) => [l, [...l.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)])
  .sort((a, b) => a[1] - b[1] || (a[0].id < b[0].id ? -1 : 1)).map(([l]) => l);

// The week number since 1970 in Santo Domingo (UTC−4 all year, no summer time)
const weekOf = (now = new Date()) => Math.floor((now.getTime() - 4 * 3600000 - MONDAY0) / (7 * DAY));

function lawOfWeek(now = new Date()) {
  const list = pool();
  return list.length ? list[((weekOf(now) % list.length) + list.length) % list.length] : null;
}

module.exports = { lawOfWeek, weekOf };
