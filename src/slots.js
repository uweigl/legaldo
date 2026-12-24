const firm = require('../config/firm');
const { all, run } = require('./db');

// An unpaid booking keeps its time only for a while; then the time is offered again, and the client gets one
// calm note that the time was freed and they can choose another (no details, like every email).
const HOLD_HOURS = () => (firm.consultation && firm.consultation.holdHours) || 24;
function expireHolds(nowDate = new Date()) {
  const cutoff = new Date(nowDate.getTime() - HOLD_HOURS() * 3600e3).toISOString();
  const lapsed = all(`SELECT k.id, u.email FROM consultations k JOIN users u ON u.id = k.user_id
     WHERE k.status = 'requested' AND k.pay_status = 'due' AND (k.created_at < ? OR k.starts_at < ?)`, cutoff, nowDate.toISOString());
  for (const k of lapsed) {
    run(`UPDATE consultations SET status = 'cancelled' WHERE id = ? AND status = 'requested'`, k.id);
    require('./notify').notify(k.email, 'consult_hold_lapsed', { path: '/portal/consulta' });
  }
}
// When an unpaid hold ends: its time limit, or the consultation itself if that comes first
const holdEnds = (k) => Math.min(Date.parse(k.created_at) + HOLD_HOURS() * 3600e3, Date.parse(k.starts_at));


// Days nobody works: the ones a lawyer blocked by hand, plus the official non-working days (config/feriados.js).
const offDays = () => new Set([...all('SELECT date FROM blocked_days').map((r) => r.date), ...Object.values(require('../config/feriados')).flat()]);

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

  const blocked = offDays();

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

// Hold a consultation time for a client (signed in, or just signed up on the public booking page).
// Returns { id } or { error: [es, en, de] }. The time is held, not booked: the client pays first.
const MAX_UNPAID = 2;   // times one person may hold without having paid: enough for a second consultation, not for the whole calendar
function book(user, f) {
  const { get } = require('./db');
  const { MODES, CALL_LANGS } = require('./format');
  const mode = MODES[f.mode] ? f.mode : 'video';
  const lang = CALL_LANGS[f.lang] ? f.lang : 'es';
  const topic = String(f.topic || '').trim().slice(0, 1000);
  const phone = String(f.phone || user.phone || '').trim().slice(0, 40);
  const caseId = Number(f.caseId) || null;
  if (mode !== 'video' && phone.replace(/\D/g, '').length < 7) return { error: ['Escriba el número al que debemos llamarle.', 'Enter the number we should call you on.', 'Geben Sie die Nummer ein, unter der wir Sie anrufen sollen.'] };
  if (topic.length < 5) return { error: ['Indique brevemente el tema de la consulta.', 'Briefly describe what the consultation is about.', 'Beschreiben Sie kurz, worum es in der Beratung geht.'] };
  if (caseId && !get(`SELECT 1 AS x FROM cases WHERE id = ? AND user_id = ? AND ${require('./companies').seeSql(user.id, '')}`, caseId, user.id)) return { error: ['Caso no válido.', 'Invalid case.', 'Ungültiger Fall.'] };
  if (get(`SELECT COUNT(*) AS n FROM consultations WHERE user_id = ? AND status = 'requested' AND pay_status = 'due'`, user.id).n >= MAX_UNPAID) return { error: [
    'Ya tiene dos consultas apartadas sin pagar. Pague o cancele una en su Oficina Digital y podrá apartar otra.',
    'You already have two unpaid consultations on hold. Pay or cancel one in your Digital Office and you can book another.',
    'Sie haben bereits zwei unbezahlte Beratungen vorgemerkt. Bezahlen oder stornieren Sie eine in Ihrem Digitalen Büro, dann können Sie eine weitere buchen.'] };
  if (!isOpenSlot(String(f.slot || ''))) return { error: ['Ese horario ya no está disponible. Elija otro.', 'That time is no longer available. Choose another.', 'Diese Uhrzeit ist nicht mehr frei. Wählen Sie eine andere.'] };
  try {
    run(`INSERT INTO consultations (user_id, case_id, starts_at, mode, topic, created_at, pay_status, lang) VALUES (?,?,?,?,?,?,'due',?)`,
      user.id, caseId, f.slot, mode, topic, new Date().toISOString(), lang);
  } catch (e) {
    // Unique index: someone took the slot between page load and submit.
    return { error: ['Ese horario acaba de ser reservado. Elija otro.', 'That time was just taken. Choose another.', 'Diese Uhrzeit wurde gerade vergeben. Wählen Sie eine andere.'] };
  }
  if (mode !== 'video' && phone !== (user.phone || '')) run('UPDATE users SET phone = ? WHERE id = ?', phone, user.id);
  return { id: get('SELECT id FROM consultations WHERE user_id = ? AND starts_at = ? AND status = ? ORDER BY id DESC', user.id, f.slot, 'requested').id };
}

module.exports = { MAX_UNPAID, offDays, book, listSlots, isOpenSlot, todayDR, dayStartUtc, expireHolds, holdEnds, HOLD_HOURS };
