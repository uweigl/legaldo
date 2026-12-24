// Which notices a client wants, and how (email, and the notice on their installed Oficina Digital).
// Three groups can be turned off; everything else always goes out: password reset, payments, consultations,
// documents to sign, video calls, invitations. Lawyers' notices are not affected.
const b = (es, en, de) => ({ es, en, de });

const GROUPS = {
  messages: { name: b('Mensajes de su abogado', 'Messages from your lawyer', 'Nachrichten Ihrer Anwältin oder Ihres Anwalts'),
    hint: b('Cuando le escriben en un caso.', 'When you get a message on a case.', 'Wenn Sie in einem Fall eine Nachricht erhalten.'),
    keys: ['new_message'] },
  news: { name: b('Novedades de sus casos', 'News on your cases', 'Neuigkeiten zu Ihren Fällen'),
    hint: b('Un cambio de estado, un documento nuevo, una fecha, el precio listo.', 'A change of status, a new document, a date, the price ready.', 'Eine Statusänderung, ein neues Dokument, ein Termin, der Preis steht fest.'),
    keys: ['case_status', 'case_request', 'case_service', 'case_update', 'new_document', 'case_date', 'case_date_cancelled', 'renewal_added', 'share_uploaded', 'file_ready', 'quote_ready', 'case_received'] },
  reminders: { name: b('Recordatorios', 'Reminders', 'Erinnerungen'),
    hint: b('Lo que falta en su expediente, una fecha o una consulta mañana, una renovación que se acerca.', 'What your file still needs, a date or consultation tomorrow, a renewal coming up.', 'Was Ihrer Akte noch fehlt, ein Termin oder eine Beratung morgen, eine anstehende Verlängerung.'),
    keys: ['hire_reminder', 'leo_reminder', 'case_date_soon', 'consult_soon', 'renewal_soon', 'consult_hold_soon', 'balance_due', 'id_expiry'] },
};
const GROUP_OF = {};
for (const [g, x] of Object.entries(GROUPS)) for (const k of x.keys) GROUP_OF[k] = g;

const read = (raw) => { try { const o = JSON.parse(raw || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } };
// Everything on unless the client turned it off.
const settings = (raw) => {
  const o = read(raw), out = {};
  for (const g of Object.keys(GROUPS)) out[g] = { email: !(o[g] && o[g].email === false), push: !(o[g] && o[g].push === false) };
  return out;
};
// Does this notice go out on this channel ('email' or 'push') to this user?
function allowed(user, key, channel) {
  if (!user || user.role === 'admin') return true;
  const g = GROUP_OF[key];
  return !g || settings(user.notice_prefs)[g][channel];
}
// From the account form: a checkbox per group and channel.
function fromForm(body) {
  const out = {};
  for (const g of Object.keys(GROUPS)) out[g] = { email: body[`${g}_email`] === 'on', push: body[`${g}_push`] === 'on' };
  return JSON.stringify(out);
}

module.exports = { GROUPS, GROUP_OF, settings, allowed, fromForm };
