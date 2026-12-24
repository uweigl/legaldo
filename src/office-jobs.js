// Leo's automatic reminders for the lawyers. Runs every few minutes inside the server:
//   - each working morning from 7:00 (Dominican time), one email per lawyer with how many tasks today's plan has;
//   - half an hour before a confirmed consultation, an email to the lawyers it concerns;
//   - half an hour before a reminder the lawyer gave a time, an email to that lawyer;
//   - the day before a date of a case (hearing, signing…), a reminder to its client, and on the working day before
//     (Friday for a Monday) one to the case's lawyer;
//   - the day before a confirmed consultation, a reminder to the client;
//   - 60, 30 and 7 days before a renewal the lawyer noted, a reminder to its client (src/renewals.js);
//   - one note when an unpaid consultation hold has about 6 hours left (src/slots.js frees it after that);
//   - Leo's follow-up to a client who went quiet with something still to bring (see leo-file autoRemind).
// Each job runs on its own: one that fails is written to the log and the others still go out.
// The emails carry no case details (counts and times only), like every email the firm sends.
const firm = require('../config/firm');
const { get, all, run, now } = require('./db');
const { notify } = require('./notify');
const work = require('./workday');

const OFF = firm.utcOffsetHours * 3600e3;
const MORNING_HOUR = 7;
const AHEAD_MIN = 30;
const LATE_MIN = 60;   // a timed reminder the server could not send in time (a restart) still goes out within the hour
const hm = (iso) => new Date(Date.parse(iso) + OFF).toISOString().slice(11, 16);
const dayMonth = (d) => `${d.slice(8)}/${d.slice(5, 7)}`;

function tick(at = new Date()) {
  const office = require('./routes/admin-extra');
  const today = new Date(at.getTime() + OFF).toISOString().slice(0, 10);
  const localHour = new Date(at.getTime() + OFF).getUTCHours();
  const blocked = require('./slots').offDays();
  const team = office.lawyers();
  const sent = { plans: 0, calls: 0, reminders: 0 };
  const job = (name, fn) => { try { fn(); } catch (e) { console.error(`[leo office] ${name}:`, e.message); } };

  // Morning plan
  job('plan', () => {
    if (localHour >= MORNING_HOUR && work.isWorkday(today, blocked)) {
      for (const l of team) {
        if (get('SELECT 1 AS x FROM lawyer_days WHERE user_id = ? AND day = ?', l.id, today)) continue;
        run('INSERT INTO lawyer_days (user_id, day, mailed_at) VALUES (?,?,?)', l.id, today, now());
        const p = work.planFor({ ...office.leoInput(l.id), today, nowHM: hm(at.toISOString()) });
        const n = p.main.length + p.agenda.length;
        if (n) { notify(l.email, 'daily_plan', { n, mins: p.minutes, path: '/admin#plan' }); sent.plans++; }
      }
    }
  });

  // An unpaid consultation hold that ends within 6 hours: one note, in the daytime
  job('holds', () => {
    if (localHour >= 8 && localHour < 21) {
      const slots = require('./slots');
      for (const k of all(`SELECT k.*, u.email FROM consultations k JOIN users u ON u.id = k.user_id
           WHERE k.status = 'requested' AND k.pay_status = 'due' AND k.hold_notice_at IS NULL`)) {
        const left = slots.holdEnds(k) - at.getTime();
        if (left <= 0 || left > 6 * 3600e3) continue;
        run('UPDATE consultations SET hold_notice_at = ? WHERE id = ?', now(), k.id);
        notify(k.email, 'consult_hold_soon', { path: `/portal/consultas/${k.id}/pago` });
        sent.holds = (sent.holds || 0) + 1;
      }
    }
  });

  // Consultations about to start
  const soon = new Date(at.getTime() + AHEAD_MIN * 60e3).toISOString();
  job('calls', () => {
    for (const k of all(`SELECT k.* FROM consultations k WHERE k.status = 'confirmed' AND k.starts_at > ? AND k.starts_at <= ?
        AND NOT EXISTS (SELECT 1 FROM call_alerts a WHERE a.consultation_id = k.id)`, at.toISOString(), soon)) {
      run('INSERT INTO call_alerts (consultation_id, sent_at) VALUES (?,?)', k.id, now());
      const owner = k.case_id && get('SELECT lawyer_id FROM cases WHERE id = ?', k.case_id);
      for (const l of team) if (!owner || !owner.lawyer_id || owner.lawyer_id === l.id) { notify(l.email, 'call_soon', { time: hm(k.starts_at), path: '/admin/agenda' }); sent.calls++; }
    }
  });

  // The lawyers' own timed reminders
  job('reminders', () => {
    const nowHM = hm(at.toISOString()), soonHM = hm(soon);
    for (const r of all(`SELECT r.*, u.email FROM reminders r JOIN users u ON u.id = r.user_id
        WHERE r.done_at IS NULL AND r.notified_at IS NULL AND r.at_time IS NOT NULL AND r.due_on = ?`, today)) {
      if (soonHM > nowHM && r.at_time > soonHM) continue;
      const over = at.getTime() - (Date.parse(`${r.due_on}T${r.at_time}:00Z`) - OFF);
      if (over > LATE_MIN * 60e3 || (over > 0 && Date.parse(r.created_at) > at.getTime() - over)) continue;   // long past, or noted after its own hour
      run('UPDATE reminders SET notified_at = ? WHERE id = ?', now(), r.id);
      notify(r.email, 'reminder_due', { time: r.at_time, path: '/admin#plan' });
      sent.reminders++;
    }
  });
  // The day before a date of their case, from 9:00, one detail-free reminder to the client.
  job('dates', () => {
    if (localHour >= 9) {
      const tomorrow = work.addDays(today, 1);
      for (const d of all(`SELECT d.id, c.id AS case_id, c.ref, u.email FROM case_dates d JOIN cases c ON c.id = d.case_id JOIN users u ON u.id = c.user_id
          WHERE d.on_date = ? AND d.cancelled_at IS NULL AND d.reminded_at IS NULL`, tomorrow)) {
        run('UPDATE case_dates SET reminded_at = ? WHERE id = ?', now(), d.id);
        notify(d.email, 'case_date_soon', { ref: d.ref, caseId: d.case_id, path: `/portal/casos/${d.case_id}#fechas` });
        sent.dates = (sent.dates || 0) + 1;
      }
    }
  });
  // The working day before a date of a case, from 9:00, one note to its lawyer (to all when nobody has the case yet):
  // for a Monday hearing it goes out on Friday. Not to the lawyer who noted it that same day.
  job('lawyer dates', () => {
    if (localHour < 9 || !work.isWorkday(today, blocked)) return;
    const next = work.addWorkdays(today, 1, blocked), perDay = new Map();
    for (const d of all(`SELECT d.*, c.lawyer_id FROM case_dates d JOIN cases c ON c.id = d.case_id
        WHERE d.on_date > ? AND d.on_date <= ? AND d.cancelled_at IS NULL AND d.lawyer_reminded_at IS NULL`, today, next)) {
      run('UPDATE case_dates SET lawyer_reminded_at = ? WHERE id = ?', now(), d.id);
      const today1 = new Date(Date.parse(d.created_at) + OFF).toISOString().slice(0, 10) === today;
      for (const l of team) if ((!d.lawyer_id || d.lawyer_id === l.id) && !(today1 && d.created_by === l.id)) {
        const k = l.email + ' ' + d.on_date;
        perDay.set(k, { email: l.email, day: d.on_date, n: (perDay.get(k) || { n: 0 }).n + 1 });
      }
    }
    for (const x of perDay.values()) {
      notify(x.email, 'case_dates_lawyer', { n: x.n, day: dayMonth(x.day), dayEn: `${x.day.slice(5, 7)}/${x.day.slice(8)}`, path: `/admin/agenda?dia=${x.day}#dia` });
      sent.lawyerDates = (sent.lawyerDates || 0) + 1;
    }
  });
  // The day before a confirmed consultation, from 9:00, one note to the client.
  job('client consultations', () => {
    if (localHour < 9) return;
    const { dayStartUtc } = require('./slots');
    for (const k of all(`SELECT k.id, k.starts_at, u.email FROM consultations k JOIN users u ON u.id = k.user_id
        WHERE k.status = 'confirmed' AND k.starts_at >= ? AND k.starts_at < ? AND (k.reminded_for IS NULL OR k.reminded_for <> k.starts_at)`, dayStartUtc(today, 1), dayStartUtc(today, 2))) {
      run('UPDATE consultations SET reminded_for = starts_at WHERE id = ?', k.id);
      notify(k.email, 'consult_soon', { path: '/portal#consultas' });
      sent.consults = (sent.consults || 0) + 1;
    }
  });
  // Renewals coming up: one detail-free notice at 60, 30 and 7 days, from 9:00. A late-noted renewal gets only the nearest.
  job('renewals', () => {
    if (localHour >= 9) {
      const rn = require('./renewals');
      for (const x of all(`SELECT r.*, c.ref, u.email FROM case_renewals r JOIN cases c ON c.id = r.case_id JOIN users u ON u.id = c.user_id
          WHERE r.cancelled_at IS NULL AND r.started_case_id IS NULL AND r.due_on >= ?`, today)) {
        const n = rn.noticeDue(x, today);
        if (n == null) continue;
        // Mark this notice and the farther ones, so a renewal noted 20 days ahead does not get the 60 and 30 later.
        run(`UPDATE case_renewals SET ${rn.NOTICE_DAYS.filter((d) => d >= n).map((d) => `notified_${d} = COALESCE(notified_${d}, ?)`).join(', ')} WHERE id = ?`, ...rn.NOTICE_DAYS.filter((d) => d >= n).map(() => now()), x.id);
        notify(x.email, 'renewal_soon', { ref: x.ref, days: rn.daysLeft(x, today), path: '/portal#renovaciones' });
        sent.renewals = (sent.renewals || 0) + 1;
      }
    }
  });
  // The client's own passport or cédula, if noted: one notice at 90 and at 30 days, from 9:00.
  job('ids', () => {
    if (localHour >= 9) { const n = require('./id-expiry').sendDue(today); if (n) sent.ids = n; }
  });
  // Leo's own follow-ups to quiet clients, in the daytime only.
  job('nudges', () => {
    if (localHour >= 9 && localHour < 19) {
      const services = require('../config/services'), cases = require('./cases'), leo = require('./leo-file');
      for (const row of all(`SELECT id FROM cases WHERE status NOT IN ('closed','completed')`)) {
        const c = cases.loadCase(row.id), service = services.allById[c.service_id];
        const mine = c.documents.filter((d) => d.uploader_role !== 'admin');
        const checklist = cases.checklist(c);
        if (leo.autoRemind(c, leo.prepare(c, service, checklist), at.getTime()) === 'sent') sent.nudges = (sent.nudges || 0) + 1;
      }
    }
  });
  return sent;
}

// Sessions, codes and links that no longer open anything: gone from the database within minutes, not kept until a restart.
function sweepExpired(at = now()) {
  for (const t of ['sessions', 'login_codes', 'password_resets', 'email_changes', 'invites']) run(`DELETE FROM ${t} WHERE expires_at < ?`, at);
}

function start() {
  const run1 = () => {
    try { tick(); } catch (e) { console.error('[leo office]', e.message); }
    try { sweepExpired(); } catch (e) { console.error('[expired links]', e.message); }
    try { require('./site-stats').prune(); } catch (e) { console.error('[site stats]', e.message); }
    try { require('./visitor-profiles').prune(); } catch (e) { console.error('[visitor profiles]', e.message); }
    try { require('./replays').prune(); } catch (e) { console.error('[replays]', e.message); }
    try { require('./leo-chats').prune(); } catch (e) { console.error('[leo chats]', e.message); }
  };
  setTimeout(run1, 20e3).unref();
  setInterval(run1, 5 * 60e3).unref();
}

module.exports = { tick, start, sweepExpired };
