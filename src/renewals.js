// Renovaciones: when a residency, a trademark, a lease or a licence the firm handled must be renewed.
// The lawyer notes the day it expires and the service that renews it, on the case (Despacho). The client sees it in
// the Oficina Digital with one button that opens the intake for that service, gets detail-free notices 60, 30 and 7
// days before (src/office-jobs.js), and Leo puts it in the lawyer's plan 30 days before.
// The day is the lawyer's: the site never says how long a permit lasts.
const services = require('../config/services');
const { get, all, run, now } = require('./db');
const { todayDR, dayParam } = require('./case-dates');

const NOTICE_DAYS = [60, 30, 7];
const LAWYER_DAYS = 30;
// The service that usually renews what another one obtained. The lawyer can choose any other.
const RENEWS = { __proto__: null,
  'residencia-temporal': 'residencia-renovacion',
  'residencia-inversion': 'residencia-renovacion',
  reunificacion: 'residencia-renovacion',
  marca: 'marca-gestion',
  alquiler: 'alquiler-gestion',
};
const suggest = (serviceId) => {
  const id = RENEWS[serviceId] || serviceId;
  return services.allById[id] ? id : null;
};

// The services offered in the lawyer's form: the usual renewing ones, then the rest of the case's area.
const USUAL = ['residencia-renovacion', 'marca-gestion', 'alquiler-gestion', 'licencias', 'permiso-trabajo', 'registro-sanitario',
  'licencia-armas', 'licencia-conducir', 'cedula-extranjero', 'permiso-reentrada'];
function choices(serviceId) {
  const own = services.allById[serviceId];
  const ids = [suggest(serviceId), ...USUAL, ...services.list.filter((s) => own && s.area === own.area).map((s) => s.id)];
  return [...new Set(ids)].filter((id) => id && id !== 'otro' && services.byId[id]).map((id) => services.byId[id]);
}

const addDays = (day, n) => new Date(Date.parse(day + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const daysLeft = (r, today = todayDR()) => Math.round((Date.parse(r.due_on + 'T12:00:00Z') - Date.parse(today + 'T12:00:00Z')) / 864e5);

const forCase = (caseId) => all('SELECT * FROM case_renewals WHERE case_id = ? AND cancelled_at IS NULL ORDER BY due_on, id', caseId);
// A client's renewals still to do (not started, not cancelled), soonest first; past ones stay until the lawyer closes them.
const forUser = (userId) => all(`SELECT r.*, c.ref FROM case_renewals r JOIN cases c ON c.id = r.case_id
  WHERE ${require('./companies').seeSql(userId)} AND r.cancelled_at IS NULL AND r.started_case_id IS NULL ORDER BY r.due_on, r.id`);
// Every open renewal, for Leo's plan in the Despacho.
const open = () => all(`SELECT r.*, c.ref, c.lawyer_id, u.name AS client_name FROM case_renewals r JOIN cases c ON c.id = r.case_id
  JOIN users u ON u.id = c.user_id WHERE r.cancelled_at IS NULL AND r.started_case_id IS NULL ORDER BY r.due_on`);

function add(caseId, by, body) {
  const on = dayParam(body.due_on);
  if (!on) return { error: 'date' };
  if (on < todayDR()) return { error: 'past' };
  const sid = services.allById[body.service_id] ? body.service_id : null;
  if (!sid) return { error: 'service' };
  if (get('SELECT COUNT(*) AS n FROM case_renewals WHERE case_id = ? AND cancelled_at IS NULL AND started_case_id IS NULL', caseId).n >= 10) return { error: 'many' };
  const note = String(body.note || '').replace(/\s+/g, ' ').trim().slice(0, 140) || null;
  const { id } = run('INSERT INTO case_renewals (case_id, due_on, service_id, note, created_by, created_at) VALUES (?,?,?,?,?,?)', caseId, on, sid, note, by || null, now());
  return { renewal: get('SELECT * FROM case_renewals WHERE id = ?', id) };
}

const cancel = (caseId, id) => run('UPDATE case_renewals SET cancelled_at = ? WHERE id = ? AND case_id = ? AND cancelled_at IS NULL', now(), Number(id), caseId).changes > 0;

// The client opened the intake from a renewal and sent it: the renewal is on its way, the notices stop.
function started(renewalId, userId, newCaseId) {
  const r = get(`SELECT r.id FROM case_renewals r JOIN cases c ON c.id = r.case_id WHERE r.id = ? AND ${require('./companies').seeSql(userId)}
    AND r.cancelled_at IS NULL AND r.started_case_id IS NULL`, Number(renewalId));
  if (!r) return false;
  run('UPDATE case_renewals SET started_case_id = ? WHERE id = ?', newCaseId, r.id);
  return true;
}

// Which notice is due today, if any: the closest of 60, 30 and 7 days that has come and was not yet sent.
function noticeDue(r, today = todayDR()) {
  const left = daysLeft(r, today);
  if (left < 0) return null;
  const n = NOTICE_DAYS.filter((d) => left <= d).pop();
  if (n == null || r['notified_' + n]) return null;
  return n;
}

// One line for the case history.
const line = (r) => `🔁 ${r.due_on.split('-').reverse().join('/')} · ${((services.allById[r.service_id] || {}).name || {}).es || r.service_id}${r.note ? ' · ' + r.note : ''}`;

module.exports = { NOTICE_DAYS, LAWYER_DAYS, RENEWS, suggest, choices, addDays, daysLeft, forCase, forUser, open, add, cancel, started, noticeDue, line };
