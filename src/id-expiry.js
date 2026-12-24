// When the client's own passport or cédula expires, as they noted it in Mi cuenta (optional).
// The dashboard shows it from 120 days before; one detail-free notice at 90 and at 30 days (src/office-jobs.js).
// The firm does not issue these documents: the office that issued them renews them. The site never says how long one lasts.
const { all, run, now } = require('./db');

const KINDS = {
  passport: { col: 'passport_expires', name: { es: 'pasaporte', en: 'passport', de: 'Reisepass' } },
  cedula: { col: 'cedula_expires', name: { es: 'cédula', en: 'ID card (cédula)', de: 'Personalausweis (cédula)' } },
};
const SHOW_DAYS = 120, NOTICE_DAYS = [90, 30];
const daysLeft = (ymd, today) => Math.round((Date.parse(ymd + 'T12:00:00Z') - Date.parse(today + 'T12:00:00Z')) / 864e5);
// A real day (no 31 February, no year typed as 0027)
const valid = (s) => {
  s = String(s || '');
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(s)) return null;
  const d = new Date(s + 'T12:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s ? s : null;
};

// What to show on the dashboard: [{ kind, name, on, left }]
function soon(user, today) {
  const out = [];
  for (const [kind, k] of Object.entries(KINDS)) {
    const on = user[k.col];
    if (!on) continue;
    const left = daysLeft(on, today);
    if (left <= SHOW_DAYS && left >= -30) out.push({ kind, name: k.name, on, left });
  }
  return out;
}

// The notice due for this date now, if any: 90 or 30 (the nearest one not yet sent).
function noticeDue(on, sent, today) {
  const left = daysLeft(on, today);
  if (left < 0) return null;
  const n = NOTICE_DAYS.filter((d) => left <= d).sort((a, b) => a - b)[0];
  return n != null && (sent == null || Number(sent) > n) ? n : null;
}

// From office-jobs: send what is due, once per notice.
function sendDue(today) {
  const { notify } = require('./notify');
  let sent = 0;
  for (const [kind, k] of Object.entries(KINDS)) {
    for (const u of all(`SELECT id, email, ${k.col} AS on_date, ${kind}_notified AS sent FROM users WHERE role != 'admin' AND ${k.col} IS NOT NULL`)) {
      const n = noticeDue(u.on_date, u.sent, today);
      if (n == null) continue;
      run(`UPDATE users SET ${kind}_notified = ? WHERE id = ?`, n, u.id);
      notify(u.email, 'id_expiry', { path: '/portal#vencimientos' });
      sent++;
    }
  }
  return sent;
}

// From Mi cuenta: a changed date starts its notices again. A date that is not a real day changes nothing: its kind
// comes back in `bad`. `dates` are the ones kept now.
function save(userId, body, current) {
  const bad = Object.entries(KINDS).filter(([, k]) => String(body[k.col] || '').trim() && !valid(body[k.col])).map(([kind]) => kind);
  if (bad.length) return { bad, dates: [] };
  for (const [kind, k] of Object.entries(KINDS)) {
    const v = valid(body[k.col]);
    if (v !== (current[k.col] || null)) run(`UPDATE users SET ${k.col} = ?, ${kind}_notified = NULL WHERE id = ?`, v, userId);
  }
  return { bad, dates: Object.values(KINDS).map((k) => valid(body[k.col])).filter(Boolean) };
}

module.exports = { KINDS, SHOW_DAYS, NOTICE_DAYS, soon, noticeDue, sendDue, save, daysLeft };
