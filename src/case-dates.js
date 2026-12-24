// Dates of a case that the client must know: a hearing, a signing, an appointment at an office, a deadline.
// The lawyer adds them on the case page (Despacho); the client sees them in the Oficina Digital, can put each one
// in their own calendar (.ics), and gets a detail-free reminder the day before (src/office-jobs.js).
// Day and time are Santo Domingo's, as the lawyer types them.
const firm = require('../config/firm');
const { get, all, run, now } = require('./db');

const KINDS = { __proto__: null,
  audiencia: { icon: '⚖️', es: 'Audiencia', en: 'Hearing', de: 'Gerichtstermin (Audiencia)' },
  firma: { icon: '✍️', es: 'Firma', en: 'Signing', de: 'Unterzeichnung' },
  cita: { icon: '📍', es: 'Cita', en: 'Appointment', de: 'Termin' },
  plazo: { icon: '⏳', es: 'Fecha límite', en: 'Deadline', de: 'Frist' },
  otro: { icon: '📌', es: 'Fecha', en: 'Date', de: 'Datum' },
};
const MAX_OPEN = 30;

const off = () => {
  const h = firm.utcOffsetHours, a = Math.abs(h);
  return (h < 0 ? '-' : '+') + String(Math.floor(a)).padStart(2, '0') + ':' + String(Math.round((a % 1) * 60)).padStart(2, '0');
};
// The moment as an ISO time, for <time datetime> and the visitor's own clock. A date without time: noon.
const isoOf = (d) => `${d.on_date}T${d.at_time || '12:00'}:00${off()}`;
const todayDR = () => new Date(Date.now() + firm.utcOffsetHours * 3600e3).toISOString().slice(0, 10);

const forCase = (caseId) => all('SELECT * FROM case_dates WHERE case_id = ? AND cancelled_at IS NULL ORDER BY on_date, COALESCE(at_time, \'99\'), id', caseId);
// What is still ahead (today included), for one case or all of a client's cases.
const ahead = (list) => list.filter((d) => d.on_date >= todayDR());
function nextForUser(userId) {
  return all(`SELECT d.*, c.ref, c.id AS case_id FROM case_dates d JOIN cases c ON c.id = d.case_id
    WHERE ${require('./companies').seeSql(userId)} AND d.cancelled_at IS NULL AND d.on_date >= ? ORDER BY d.on_date, COALESCE(d.at_time, '99') LIMIT 3`, todayDR());
}

// A real calendar day: 2026-02-31 is refused, never read as the 3rd of March.
const dayParam = (v) => { const s = String(v || ''), t = /^\d{4}-\d{2}-\d{2}$/.test(s) ? Date.parse(s + 'T00:00:00Z') : NaN; return !isNaN(t) && new Date(t).toISOString().slice(0, 10) === s ? s : null; };
const timeParam = (v) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(String(v || '')) ? String(v) : null);

function add(caseId, by, body) {
  const on = dayParam(body.on_date), kind = KINDS[body.kind] ? body.kind : 'otro';
  if (!on) return { error: 'date' };
  if (on < todayDR()) return { error: 'past' };
  if (get('SELECT COUNT(*) AS n FROM case_dates WHERE case_id = ? AND cancelled_at IS NULL', caseId).n >= MAX_OPEN) return { error: 'many' };
  const clean = (v, n) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, n) || null;
  const { id } = run(`INSERT INTO case_dates (case_id, kind, on_date, at_time, title, place, attend, created_by, created_at) VALUES (?,?,?,?,?,?,?,?,?)`,
    caseId, kind, on, timeParam(body.at_time), clean(body.title, 140), clean(body.place, 160), body.attend ? 1 : 0, by || null, now());
  return { date: get('SELECT * FROM case_dates WHERE id = ?', id) };
}

const cancel = (caseId, id) => run('UPDATE case_dates SET cancelled_at = ? WHERE id = ? AND case_id = ? AND cancelled_at IS NULL', now(), Number(id), caseId).changes > 0;

// One line for the case history, the same in every language: icon, day, time and the lawyer's words.
function line(d) {
  const k = KINDS[d.kind] || KINDS.otro;
  return `${k.icon} ${d.on_date.split('-').reverse().join('/')}${d.at_time ? ' ' + d.at_time : ''}${d.title ? ' · ' + d.title : ''}`;
}

// The dates noted on these days in cases of this lawyer or of nobody yet, to show beside a consultation.
const forLawyer = (userId, days) => (days.length ? all(`SELECT d.*, c.ref, u.name AS client_name FROM case_dates d JOIN cases c ON c.id = d.case_id JOIN users u ON u.id = c.user_id
    WHERE d.cancelled_at IS NULL AND (c.lawyer_id IS NULL OR c.lawyer_id = ?) AND d.on_date IN (${days.map(() => '?').join(',')}) ORDER BY COALESCE(d.at_time, '99'), d.id`, userId, ...days) : []);

// A calendar file. Calendars sync through outside services, so it carries the kind, the time and the place the
// client needs to get there, never the lawyer's title or anything else about the case.
function ics(d, tr, base) {
  const k = KINDS[d.kind] || KINDS.otro;
  return calendarFile({ uid: `fecha-${d.id}`, name: tr(k.es, k.en, k.de), on_date: d.on_date, at_time: d.at_time, mins: 60, alarm: 120, place: d.place,
    say: tr('Los detalles están en su Oficina Digital: ', 'The details are in your Digital Office: ', 'Die Einzelheiten finden Sie in Ihrem Digitalen Büro: '),
    url: `${base}/portal/casos/${d.case_id}#fechas` });
}
// One event: { uid, name, on_date, at_time, mins, alarm (minutes before, when it has a time), place, say, url }
function calendarFile(d) {
  const esc = (t) => String(t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  const stamp = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const name = d.name + ' · Juris';
  const when = d.at_time
    ? [`DTSTART:${stamp(Date.parse(isoOf(d)))}`, `DTEND:${stamp(Date.parse(isoOf(d)) + d.mins * 60e3)}`]
    : [`DTSTART;VALUE=DATE:${d.on_date.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${new Date(Date.parse(d.on_date + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10).replace(/-/g, '')}`];
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Juris//Oficina Digital//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT', `UID:${d.uid}@leodo`, `DTSTAMP:${stamp(Date.now())}`, ...when,
    `SUMMARY:${esc(name)}`,
    d.place ? `LOCATION:${esc(d.place)}` : null,
    `DESCRIPTION:${esc(d.say + d.url)}`,
    `URL:${d.url}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', d.at_time ? `TRIGGER:-PT${d.alarm}M` : 'TRIGGER:-PT15H', `DESCRIPTION:${esc(name)}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].filter(Boolean);
  return lines.join('\r\n') + '\r\n';
}

module.exports = { KINDS, isoOf, todayDR, forCase, ahead, nextForUser, add, cancel, line, ics, calendarFile, forLawyer, dayParam, timeParam };
