// How many client conversations wait for this lawyer: the latest message is the client's and nobody marked it
// "No necesita respuesta". Shown on the Mensajes link and kept fresh by /admin/pulso.json.
function inboxFor(user) {
  if (!user || user.role !== 'admin') return 0;
  return require('./db').get(`SELECT COUNT(*) AS n FROM cases c
      JOIN messages m ON m.id = (SELECT MAX(x.id) FROM messages x WHERE x.case_id = c.id)
      JOIN users au ON au.id = m.author_id
     WHERE au.role <> 'admin' AND (c.msg_settled_id IS NULL OR c.msg_settled_id < m.id) AND (c.lawyer_id IS NULL OR c.lawyer_id = ?)`, user.id).n;
}

module.exports = { inboxFor };
