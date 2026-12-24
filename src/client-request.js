// What the lawyer asked the client for ("Pida algo al cliente": the case is waiting_client and the request travels in
// the history), and whether the client has already answered it. The client's pages ask for it until then, and the lawyer
// gets one notice per request when it is answered (portal.js).
const { get } = require('./db');

const fromClient = (c, since) => ({
  messages: c.messages.filter((m) => m.author_role !== 'admin' && m.created_at >= since),
  documents: c.documents.filter((d) => d.uploader_role !== 'admin' && d.label !== 'payment' && d.created_at >= since),
});

// The open request: { id, at, body, slots } or null. body is null when the lawyer only changed the status.
// slots: the items of the document list it names (admin.js joins the labels with " · ").
function open(c, checklist) {
  if (c.status !== 'waiting_client') return null;
  const from = c.events.findIndex((e) => e.kind === 'status' && e.status === 'waiting_client');
  const since = from < 0 ? c.events : c.events.slice(0, from + 1);   // events come newest first
  const ask = since.find((e) => (e.kind === 'status' || e.kind === 'note') && e.body) || c.events[from];
  if (!ask) return null;
  const flat = (s) => ' · ' + String(s || '').replace(/\s+/g, ' ').trim();
  const body = flat(ask.body) + ' · ';
  // A document asked for apart keeps the first 200 characters of the request as its label.
  const slots = checklist.filter((x) => [x.label.es, x.label.en, x.label.de].some((l) => l && body.includes(flat(l) + (x.extra && l.length >= 200 ? '' : ' · '))));
  return { id: ask.id, at: ask.created_at, body: ask.body, slots: slots.map((x) => x.i) };
}

// Of the papers the request names, those the client has neither sent nor said they do not have since it was made.
function pending(c, ask) {
  const sent = new Set(fromClient(c, ask.at).documents.map((d) => d.label));
  return ask.slots.filter((i) => !sent.has('req:' + i) && !get('SELECT 1 AS x FROM case_facts WHERE case_id = ? AND key = ? AND created_at >= ?', c.id, 'doc:' + i, ask.at));
}

// Answered: they wrote, or sent every paper the request names (any file, when it names none).
function answered(c, ask) {
  const { messages, documents } = fromClient(c, ask.at);
  return Boolean(messages.length || (ask.slots.length ? !pending(c, ask).length : documents.length));
}

module.exports = { open, pending, answered };
