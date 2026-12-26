// The five places of the Oficina Digital, with one name each: the bar at the bottom of a phone (bottom.ejs) and the row
// under the header on wider screens (top.ejs) read this same list. [address, icon, name, "this page belongs here", what waits, tip]
module.exports = (tr, { pending = 0, unread = 0 } = {}) => [
  { href: '/portal', icon: '🏠', name: tr('Mi oficina', 'My office', 'Mein Büro'), on: /^\/portal(\/?$|\/(casos|compartidos)\/)/, n: pending, of: pending === 1 ? tr('pendiente', 'pending', 'offen') : tr('pendientes', 'pending', 'offen'),
    tip: tr('Sus casos y lo que le toca hacer.', 'Your cases and what you need to do.', 'Ihre Fälle und Ihre Aufgaben.') },
  { href: '/portal/mensajes', icon: '💬', name: tr('Mensajes', 'Messages', 'Nachrichten'), on: /^\/portal\/mensajes/, n: unread, of: unread === 1 ? tr('sin leer', 'unread', 'ungelesen') : tr('sin leer', 'unread', 'ungelesen'),
    tip: tr('Escriba a Juris y lea lo que le contestan.', 'Write to Juris and read the answers.', 'Schreiben Sie Juris und lesen Sie die Antworten.') },
  { href: '/portal/documentos', icon: '📁', name: tr('Documentos', 'Documents', 'Dokumente'), on: /^\/portal\/documentos/,
    tip: tr('Todos sus documentos: lo que falta entregar, lo que le envió la firma y lo que usted subió.', 'All your documents: what is still to deliver, what the firm sent you and what you uploaded.', 'Alle Ihre Dokumente: was noch fehlt, was die Kanzlei Ihnen geschickt hat und was Sie hochgeladen haben.') },
  { href: '/portal/pagos', icon: '💳', name: tr('Pagos', 'Payments', 'Zahlungen'), on: /^\/portal\/pagos/,
    tip: tr('Lo que cuesta cada caso, lo que ya está confirmado y lo que queda por pagar.', 'What each case costs, what is already confirmed and what is left to pay.', 'Was jeder Fall kostet, was schon bestätigt ist und was noch zu zahlen ist.') },
];
