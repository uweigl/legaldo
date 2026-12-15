const firm = require('../config/firm');
const { all, run } = require('./db');

// An unpaid booking keeps its time only for a while; then the time is offered again.
function expireHolds(nowDate = new Date()) {
  const hours = (firm.consultation && firm.consultation.holdHours) || 24;
  const cutoff = new Date(nowDate.getTime() - hours * 3600e3).toISOString();
  run(`UPDATE consultations SET status = 'cancelled' WHERE status = 'requested' AND pay_status = 'due' AND (created_at < ? OR starts_at < ?)`, cutoff, nowDate.toISOString());
}


// Open consultation slots, grouped by Dominican calendar day.
// Returns [{ date: 'YYYY-MM-DD', slots: [ISO UTC string, ...] }]
function listSlots(nowDate = new Date()) {
  const h = firm.hours;
  expireHolds(nowDate);
  const offsetMs = firm.utcOffsetHours * 3600e3;
  const earliest = nowDate.getTime() + h.minNoticeHours * 3600e3;
  const taken = new Set(
    all(`SELECT starts_at FROM consultations WHERE status IN ('requested','confirmed') AND starts_at > ?`, nowDate.toISOString()).map(
      (r) => r.starts_at
    )
  );

  const blocked = new Set(all('SELECT date FROM blocked_days').map((r) => r.date));

  // "Local" DR date expressed through UTC getters.
  const local = new Date(nowDate.getTime() + offsetMs);
  const days = [];
  for (let d = 0; d <= h.horizonDays; d++) {
    const day = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + d));
    if (!h.weekdays.includes(day.getUTCDay()) || blocked.has(day.toISOString().slice(0, 10))) continue;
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

// Today's date in the Dominican Republic, as YYYY-MM-DD.
const todayDR = () => new Date(Date.now() + firm.utcOffsetHours * 3600e3).toISOString().slice(0, 10);
// UTC instant at which a Dominican calendar day (plus `addDays`) starts.
const dayStartUtc = (ymd, addDays) => new Date(Date.parse(ymd + 'T00:00:00Z') + addDays * 864e5 - firm.utcOffsetHours * 3600e3).toISOString();

function isOpenSlot(iso) {
  return listSlots().some((d) => d.slots.includes(iso));
}

module.exports = { listSlots, isOpenSlot, todayDR, dayStartUtc, expireHolds };
