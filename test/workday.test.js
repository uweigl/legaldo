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

test('Leo asks for the year’s holidays to be blocked while a bookable year has no blocked day, and never guesses them', () => {
  const keys = (blocked, today = '2026-12-15') => work.allTasks(base({ today, blocked })).filter((t) => t.kind === 'holidays').map((t) => t.key);
  assert.deepEqual(keys(new Set()), ['holidays:2026', 'holidays:2027']);          // the booking window reaches into January
  assert.deepEqual(keys(new Set(['2026-12-25'])), ['holidays:2027']);
  assert.deepEqual(keys(new Set(['2026-12-25', '2027-01-01'])), []);
  assert.deepEqual(keys(new Set(), '2027-03-10'), ['holidays:2027']);
});
