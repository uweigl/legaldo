const firm = require('../config/firm');
const { all } = require('./db');

// Open consultation slots, grouped by Dominican calendar day.
// Returns [{ date: 'YYYY-MM-DD', slots: [ISO UTC string, ...] }]
function listSlots(nowDate = new Date()) {
  const h = firm.hours;
  const offsetMs = firm.utcOffsetHours * 3600e3;
  const earliest = nowDate.getTime() + h.minNoticeHours * 3600e3;
  const taken = new Set(
    all(`SELECT starts_at FROM consultations WHERE status IN ('requested','confirmed') AND starts_at > ?`, nowDate.toISOString()).map(
      (r) => r.starts_at
    )
  );

  // "Local" DR date expressed through UTC getters.
  const local = new Date(nowDate.getTime() + offsetMs);
  const days = [];
  for (let d = 0; d <= h.horizonDays; d++) {
    const day = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + d));
    if (!h.weekdays.includes(day.getUTCDay())) continue;
    const slots = [];
    for (let m = h.startHour * 60; m + h.slotMinutes <= h.endHour * 60; m += h.slotMinutes) {
      const utc = day.getTime() + m * 60e3 - offsetMs;
      const iso = new Date(utc).toISOString();
      if (utc >= earliest && !taken.has(iso)) slots.push(iso);
    }
    if (slots.length) days.push({ date: day.toISOString().slice(0, 10), slots });
  }
  return days;
}

function isOpenSlot(iso) {
  return listSlots().some((d) => d.slots.includes(iso));
}

module.exports = { listSlots, isOpenSlot };
