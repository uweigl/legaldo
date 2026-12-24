// Leo as office manager: deadlines, the order of the day, the day's size, and the reminder emails.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'firm-work-'));
process.env.NODE_ENV = 'test';
const work = require('../src/workday');
const { run, get, now } = require('../src/db');
const services = require('../config/services');

// A fixed-price service measured in working days (SRL: 10 to 15), picked by id so the catalogue's order does not matter.
const svc = services.byId.srl;
assert.match(svc.time.es, /d[ií]as laborables/);
const kase = (o) => ({ id: 1, ref: 'LD-1', client_name: 'Ana', service_id: svc.id, service: svc, created_at: '2026-12-14T14:00:00Z', updated_at: '2026-12-14T14:00:00Z', lawyer_id: null, turn: 'me', ...o });
const base = (o = {}) => ({ userId: 1, today: '2026-12-15', blocked: new Set(['2026-01-01', '2027-01-01']), consultations: [], reminders: [], cases: [], ...o });

test('working days skip weekends and days off; service times are read as deadlines', () => {
  assert.equal(work.addWorkdays('2026-12-18', 1), '2026-12-21');                         // Friday + 1 → Monday
  assert.equal(work.addWorkdays('2026-12-14', 1, new Set(['2026-12-15'])), '2026-12-16'); // day off skipped
  assert.deepEqual(work.serviceSpan({ es: '10 a 15 días laborables' }), { workdays: 15 });
  assert.deepEqual(work.serviceSpan({ es: '3 a 6 semanas' }), { days: 42 });
  assert.equal(work.serviceSpan({ es: 'Según el caso' }), null);
});

test('anything a client waits on goes into today’s plan at once, money and answers first', () => {
  const p = work.planFor(base({ cases: [
    kase({ id: 1, step: 'work', ready_at: '2026-12-15T12:00:00Z', last_firm_at: '' }),
    kase({ id: 2, step: 'reply', updated_at: '2026-12-15T13:00:00Z' }),
    kase({ id: 3, step: 'pay', updated_at: '2026-12-15T13:00:00Z' }),
  ] }));
  assert.deepEqual(p.main.map((t) => t.kind), ['pay', 'reply', 'start']);
  assert.ok(p.main.every((t) => t.late === 0));
  assert.equal(p.soon.filter((t) => t.asap).length, 0);
});

test('late work is flagged and never pushed out of the day; extra work beyond a day waits for "if there is time"', () => {
  const many = Array.from({ length: 12 }, (x, i) => kase({ id: 10 + i, step: 'work', ready_at: '2026-12-15T12:00:00Z', last_firm_at: '' }));
  const late = kase({ id: 2, step: 'reply', updated_at: '2026-12-09T13:00:00Z' });
  const p = work.planFor(base({ cases: [...many, late] }));
  assert.equal(p.main[0].kind, 'reply');
  assert.ok(p.main[0].late > 0);
  assert.ok(p.extra.length > 0);
  assert.ok(p.minutes <= work.DAY_MINUTES + 10);
});

test('cases of another lawyer stay out; shared cases and own reminders come in; postponed tasks wait', () => {
  const p = work.planFor(base({
    cases: [kase({ id: 1, step: 'reply', lawyer_id: 2 }), kase({ id: 2, step: 'price', lawyer_id: null })],
    reminders: [{ id: 5, user_id: 1, due_on: '2026-12-15', at_time: null, text: 'Llamar a la notaría' }, { id: 6, user_id: 2, due_on: '2026-12-15', text: 'Otro' }],
  }));
  assert.deepEqual(p.main.map((t) => t.key).sort(), ['do:2', 'rem:5']);
  const later = work.planFor(base({ cases: [kase({ id: 2, step: 'price' })], snoozed: new Map([['do:2', '2026-12-16']]) }));
  assert.equal(later.main.length, 0);
});

test('a case being worked asks for news to the client every week, and its estimated finish lands on the calendar', () => {
  const c = kase({ step: 'work', ready_at: '2026-12-01T12:00:00Z', last_firm_at: '2026-12-02T12:00:00Z' });
  const p = work.planFor(base({ cases: [c] }));
  assert.equal(p.main[0].kind, 'news');
  assert.equal(p.main[0].late, 6);
  const days = work.calendar(base({ cases: [c] }), '2026-12-01', '2027-01-31');
  assert.ok(Object.values(days).flat().some((t) => t.kind === 'finish'));
});

test('Leo emails the morning plan once and warns half an hour before a timed reminder, without details', () => {
  const { outbox } = require('../src/notify');
  const jobs = require('../src/office-jobs');
  const { id: lawyer } = run(`INSERT INTO users (email, password_hash, name, role, created_at) VALUES ('l@test.local', 'x', 'Lic. L', 'admin', ?)`, now());
  const { id: client } = run(`INSERT INTO users (email, password_hash, name, role, created_at) VALUES ('c@test.local', 'x', 'C', 'client', ?)`, now());
  run(`INSERT INTO cases (user_id, service_id, description, created_at, updated_at, unread_admin, ref, lawyer_id) VALUES (?, 'otro', 'x', ?, ?, 0, 'LD-9', ?)`, client, now(), now(), lawyer);
  run(`INSERT INTO reminders (user_id, due_on, at_time, text, created_at) VALUES (?, '2026-12-15', '10:00', 'Audiencia secreta', ?)`, lawyer, now());
  const at = new Date('2026-12-15T13:40:00Z'); // 9:40 in Santo Domingo, a Tuesday
  const first = jobs.tick(at);
  assert.equal(first.plans, 1);
  assert.equal(first.reminders, 1);
  assert.deepEqual(jobs.tick(at), { plans: 0, calls: 0, reminders: 0 });  // nothing twice
  const mails = outbox.filter((m) => m.to === 'l@test.local');
  assert.equal(mails.length, 2);
  for (const m of mails) { assert.doesNotMatch(m.text, /Audiencia secreta|LD-9/); }
  assert.ok(get('SELECT notified_at FROM reminders').notified_at);
});

test('Leo asks for the year’s holidays to be blocked only for a bookable year whose official days are not in the site, until the year’s days are blocked', () => {
  const official = Object.keys(require('../config/feriados')).map(Number), next = Math.max(...official) + 1;
  const keys = (blocked, today) => work.allTasks(base({ today, blocked })).filter((t) => t.kind === 'holidays').map((t) => t.key);
  assert.deepEqual(keys(new Set(), '2026-12-15'), []);                                    // 2026 and 2027 are in config/feriados.js
  assert.deepEqual(keys(new Set(), `${next - 1}-12-15`), ['holidays:' + next]);           // the booking window reaches into January
  assert.deepEqual(keys(new Set([`${next}-03-10`]), `${next - 1}-12-15`), ['holidays:' + next]);   // one day off is not the year's holidays
  assert.deepEqual(keys(new Set(Array.from({ length: 11 }, (x, i) => `${next}-${String(i + 1).padStart(2, '0')}-07`)), `${next - 1}-12-15`), []);
});

test('tasks clear once the lawyer dealt with them: the finish date after telling the client, a mentioned hearing once noted', () => {
  const late = (o) => work.planFor(base({ today: '2027-02-10', cases: [kase({ step: 'work', status: 'in_progress', paid_at: '2026-12-01T12:00:00Z', ready_at: '2026-12-01T12:00:00Z', ...o })] })).main.map((t) => t.kind);
  assert.ok(late({ last_firm_at: '2026-12-02T12:00:00Z' }).includes('finish'));
  assert.ok(!late({ last_firm_at: '2027-02-08T12:00:00Z' }).includes('finish'));
  assert.ok(late({ last_firm_at: '2027-02-01T12:00:00Z' }).includes('finish'), 'asked again a week later');
  const says = (o) => work.caseTasks(kase({ step: 'work', status: 'in_progress', ready_at: '2026-12-14T14:00:00Z', description: 'Tengo una audiencia el 20 de enero de 2027 en el tribunal.', ...o }), '2026-12-15', new Set()).filter((t) => t.kind === 'date').length;
  assert.equal(says({}), 1);
  assert.equal(says({ date_days: '2027-01-19,2027-01-20' }), 0);
});

test('deadlines skip the official non-working days as well as the days a lawyer blocked', () => {
  const off = require('../src/slots').offDays();
  assert.ok(off.has('2026-12-25'));
  assert.equal(work.addWorkdays('2026-12-24', 1, off), '2026-12-28');   // Christmas is a Friday
});

test('a paid consultation that was cancelled is a task of its client’s lawyer until settled', () => {
  const p = (lawyer_id) => work.planFor(base({ refunds: [{ id: 4, client_name: 'Luis', lawyer_id }] }));
  assert.match(p(1).main[0].title.es, /devolver o acreditar/);
  assert.equal(p(1).left, 1);
  assert.equal(p(2).left, 0);
});

test('a case starts by the moment: what the lawyer wrote earlier the same day is not the start; what comes later in a case under way reads differently', () => {
  const at = (o) => work.caseTasks(kase({ step: 'work', status: 'in_progress', ...o }), '2026-12-15', new Set()).find((t) => t.key === 'do:1');
  const same = at({ ready_at: '2026-12-15T18:00:00Z', paid_at: '2026-12-15T18:00:00Z', last_firm_at: '2026-12-15T13:00:00Z' });
  assert.equal(same.kind, 'start');
  assert.match(same.title.es, /Empiece el caso/);
  assert.equal(at({ ready_at: '2026-12-15T18:00:00Z', paid_at: '2026-12-15T18:00:00Z', last_firm_at: '2026-12-15T18:30:00Z' }).kind, 'news');
  const more = at({ ready_at: '2026-12-15T18:00:00Z', paid_at: '2026-12-10T18:00:00Z', last_firm_at: '2026-12-14T13:00:00Z' });
  assert.equal(more.kind, 'start');
  assert.match(more.title.es, /Siga con el caso/);
});

test('case dates are on the plan of their day and in the coming days, with or without an hour, never another lawyer’s', () => {
  const date = (o) => ({ id: 1, case_id: 3, kind: 'audiencia', on_date: '2026-12-15', at_time: null, title: null, place: null, ref: 'JR-3', client_name: 'Ana', lawyer_id: 1, ...o });
  const p = work.planFor(base({ nowHM: '09:00', dates: [date({ id: 1, at_time: '10:30' }), date({ id: 2 }), date({ id: 3, on_date: '2026-12-17' }), date({ id: 4, on_date: '2026-12-14' }), date({ id: 5, lawyer_id: 2 })] }));
  assert.deepEqual(p.agenda.map((t) => t.key).sort(), ['cdate:1', 'cdate:2']);
  assert.deepEqual(p.soon.map((t) => t.key), ['cdate:3']);
  assert.equal(p.main.length, 0);
  assert.equal(work.planFor(base({ nowHM: '12:00', dates: [date({ at_time: '10:30' })] })).agenda[0].past, true);
  assert.deepEqual(Object.keys(work.calendar(base({ dates: [date({ id: 4, on_date: '2026-12-14' })] }), '2026-12-01', '2026-12-31')), ['2026-12-14']);
});

test('a reminder or a consultation whose time passed waits for the lawyer instead of disappearing', () => {
  const rem = (id, day, time) => ({ id, user_id: 1, due_on: day, at_time: time, text: 'Llamar' });
  const call = (id, iso, o) => ({ id, status: 'confirmed', pay_status: 'paid', starts_at: iso, client_name: 'Luis', ...o });
  const p = work.planFor(base({ nowHM: '12:00',
    reminders: [rem(1, '2026-12-14', '10:00'), rem(2, '2026-12-15', '09:00'), rem(3, '2026-12-15', '16:00')],
    consultations: [call(1, '2026-12-10T14:00:00Z'), call(2, '2026-12-15T19:00:00Z'), call(3, '2026-12-01T14:00:00Z', { status: 'requested', pay_status: 'reported' })] }));
  assert.deepEqual(p.agenda.map((t) => t.key), ['call:2', 'rem:3']);
  assert.deepEqual(p.main.map((t) => t.key).sort(), ['call:1', 'confirm:3', 'rem:1', 'rem:2']);
  assert.match(p.main.find((t) => t.key === 'call:1').title.es, /Cierre la consulta/);
  assert.equal(p.main.find((t) => t.key === 'rem:1').late, 1);
});

test('money nobody asked for is a task: a finished percentage case without its amount, and an invoice a client asked for', () => {
  const pct = (o) => kase({ step: 'done', turn: 'done', status: 'completed', quote_amount: 25000, advance_pct: 20, payment_status: 'paid', recovered_amount: null, ...o });
  const kinds = (c) => work.caseTasks(c, '2026-12-15', new Set()).map((t) => t.kind);
  assert.ok(kinds(pct()).includes('record'));
  assert.ok(!kinds(pct({ recovered_amount: 0 })).includes('record'));
  assert.ok(!kinds(pct({ status: 'in_progress', step: 'outside', outside_at: 'dgii', outside_since: '2026-12-14' })).includes('record'));
  const inv = (lawyer_id) => work.planFor(base({ invoices: [{ id: 9, client_name: 'Ana', case_ref: 'JR-3', lawyer_id, created_at: '2026-12-15T12:00:00Z' }] })).main.map((t) => t.key);
  assert.deepEqual(inv(1), ['inv:9']);
  assert.deepEqual(inv(2), []);
});

test('putting off one task of a case never hides the client’s message or payment that comes after; what was put off stays in sight', () => {
  const snoozed = new Map([['do:1', '2026-12-16']]);
  const off = work.planFor(base({ snoozed, cases: [kase({ step: 'price' })] }));
  assert.equal(off.main.length, 0);
  assert.deepEqual(off.later.map((t) => [t.key, t.until]), [['do:1', '2026-12-16']]);
  for (const step of ['reply', 'pay']) {
    const p = work.planFor(base({ snoozed, cases: [kase({ step })] }));
    assert.deepEqual(p.main.map((t) => t.kind), [step]);
    assert.equal(p.later.length, 0);
  }
  const never = work.planFor(base({ snoozed: new Map([['date:1:2026-12-20', work.NEVER]]), cases: [kase({ step: 'hire', turn: 'client', status: 'quoted', description: 'Tengo una audiencia el 20 de diciembre de 2026.' })] }));
  assert.equal(never.main.length + never.later.length, 0);
});

test('an answer is late from the client’s first unanswered message, not from the latest movement', () => {
  const p = work.planFor(base({ cases: [kase({ step: 'reply', updated_at: '2026-12-15T13:00:00Z', waiting_since: '2026-12-09T13:00:00Z' })] }));
  assert.equal(p.main[0].late, 5);   // Wednesday 9 + 1 working day = the 10th
});

test('the server reads how long a client has waited: from the first message after the firm’s last one or after "No necesita respuesta"', () => {
  const office = require('../src/routes/admin-extra');
  const law = get(`SELECT id FROM users WHERE email = 'l@test.local'`).id, cli = get(`SELECT id FROM users WHERE email = 'c@test.local'`).id;
  const c = get(`SELECT id FROM cases WHERE ref = 'LD-9'`).id;
  const say = (who, at) => run('INSERT INTO messages (case_id, author_id, body, created_at) VALUES (?,?,?,?)', c, who, 'x', at).id;
  const since = () => office.leoInput(law).cases.find((x) => x.id === c).waiting_since;
  say(cli, '2026-12-01T10:00:00Z'); say(law, '2026-12-02T10:00:00Z');
  assert.equal(since(), null);
  const settled = say(cli, '2026-12-03T10:00:00Z'); say(cli, '2026-12-04T10:00:00Z');
  assert.equal(since(), '2026-12-03T10:00:00Z');
  run('UPDATE cases SET msg_settled_id = ? WHERE id = ?', settled, c);
  assert.equal(since(), '2026-12-04T10:00:00Z');
});

test('the appointment about to start comes first, and one nobody confirmed in time is not asked to be confirmed', () => {
  const call = (id, iso, o) => ({ id, status: 'confirmed', pay_status: 'paid', starts_at: iso, client_name: 'Luis', ...o });
  const at = (nowHM) => work.planFor(base({ nowHM, consultations: [call(1, '2026-12-15T18:00:00Z')] })).next;   // 14:00 there
  assert.equal(at('13:29'), null);
  assert.equal(at('13:40').inMin, 20);
  assert.equal(at('14:10').key, 'call:1');
  assert.equal(at('14:30'), null);
  const title = (iso) => work.planFor(base({ nowHM: '12:00', consultations: [call(2, iso, { status: 'requested' })] })).main[0].title.es;
  assert.match(title('2026-12-14T14:00:00Z'), /Pasó la hora .*hable con el cliente/);
  assert.match(title('2026-12-15T14:00:00Z'), /Pasó la hora/);
  assert.match(title('2026-12-15T18:00:00Z'), /^Confirme la consulta/);
});

test('of the ordinary work, what is late goes first; a renewal is late only once it has expired', () => {
  const p = work.planFor(base({ cases: [kase({ id: 1, step: 'price', created_at: '2026-12-15T12:00:00Z' }), kase({ id: 2, step: 'work', ready_at: '2026-12-01T12:00:00Z', last_firm_at: '' })],
    renewals: [{ id: 1, case_id: 3, due_on: '2026-12-30', client_name: 'Ana', ref: 'LD-3', lawyer_id: 1 }] }));
  assert.deepEqual(p.main.filter((t) => t.kind !== 'finish').map((t) => t.kind), ['start', 'price', 'renew']);
  assert.equal(p.main.find((t) => t.kind === 'renew').late, 0);
});

test('the legal time to claim enters the plan three weeks before, first in its last week, and leaves when settled', () => {
  const at = (today, o = {}) => work.caseTasks(kase({ step: 'hire', turn: 'client', status: 'quoted', claim: { end: '2027-01-24' }, ...o }), today, new Set()).find((t) => t.kind === 'claim');
  assert.equal(at('2026-12-24').due, '2027-01-03'); assert.equal(at('2026-12-24').asap, false);
  assert.equal(at('2027-01-05').due, '2027-01-05'); assert.equal(at('2027-01-05').pri, 3);
  assert.equal(at('2027-01-18').pri, 0);
  assert.match(at('2027-01-18').title.es, /vence el 24\/01\/2027/);
  assert.match(at('2027-01-30').title.es, /venció el 24\/01\/2027/);
  assert.ok(work.canMove(at('2027-01-18')));
  for (const o of [{ status: 'completed' }, { outside_at: 'tribunal' }, { date_days: '2027-01-20,2027-01-24' }, { claim: null }]) assert.equal(at('2027-01-18', o), undefined);
  const input = base({ today: '2026-12-24', cases: [kase({ step: 'hire', turn: 'client', status: 'quoted', claim: { end: '2027-01-24' } })] });
  assert.equal(work.calendar(input, '2026-12-24', '2027-01-31')['2027-01-24'][0].kind, 'claim', 'the agenda shows the last day itself');
  assert.equal(work.planFor({ ...input, today: '2027-01-26' }).main.find((t) => t.kind === 'claim').late, 2);
  assert.equal(work.planFor({ ...input, today: '2027-01-20', snoozed: new Map([['claim:1:2027-01-24', work.NEVER]]) }).main.length, 0);
});

test('a task says what it is about: the service and the client\u2019s own words', () => {
  const t = (o) => work.caseTasks(kase(o), '2026-12-15', new Set())[0];
  assert.equal(t({ step: 'reply', last_msg_body: 'Hola,\n ¿cuánto   tarda?' }).say, 'Hola, ¿cuánto tarda?');
  assert.equal(t({ step: 'reply', last_msg_body: '🎤 0:03' }).say, 'Nota de voz · 0:03');
  assert.equal(t({ step: 'hire', turn: 'client', news: 'created', description: 'Quiero una SRL' }).say, 'Quiero una SRL');
  assert.equal(t({ step: 'hire', turn: 'client', news: 'accepted', description: 'Quiero una SRL' }).say, '');
});

test('hours are written as people read them in each language', () => {
  const { clock } = require('../src/clock');
  assert.match(clock('14:30', 'es'), /^2:30\u00a0p\.\u00a0m\.$/); assert.match(clock('14:30', 'en'), /^2:30\u00a0PM$/); assert.equal(clock('14:30', 'de'), '14:30'); assert.equal(clock(null, 'es'), '');
});
