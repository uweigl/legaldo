// Email notifications.
//
// Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS and MAIL_FROM to deliver real
// email (any provider with SMTP works: Google Workspace, Amazon SES, Resend,
// Mailgun...). Without them, messages are only written to the server log.
//
// Confidentiality rule: emails never contain case details, messages or
// documents. They only say that something is waiting in the Digital Office.
const firm = require('../config/firm');
const { get } = require('./db');

const BASE_URL = (process.env.BASE_URL || process.env.RENDER_EXTERNAL_URL || `http://localhost:${process.env.PORT || 3000}`).replace(/\/$/, '');
const PROD = process.env.NODE_ENV === 'production';
const TEST = process.env.NODE_ENV === 'test';

let transport = null;
if (process.env.SMTP_HOST) {
  const port = Number(process.env.SMTP_PORT) || 587;
  transport = require('nodemailer').createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
}
// Says the email was sent by a program, so "I am out of the office" replies do not come back.
const AUTOMATIC = { 'Auto-Submitted': 'auto-generated', 'X-Auto-Response-Suppress': 'OOF, AutoReply' };
const FROM = process.env.MAIL_FROM || `${firm.name} <${firm.email}>`;

// key: { es: [subject, body], en: [subject, body], de: [subject, body] }, each a function of params.
// Emails only lawyers receive have no German; German falls back to English.
const T = {
  new_case: {
    es: [(p) => `Nuevo caso ${p.ref}`, (p) => `${p.name} envió un caso nuevo (${p.ref}).`],
    en: [(p) => `New case ${p.ref}`, (p) => `${p.name} submitted a new case (${p.ref}).`],
  },
  account_close_request: {
    es: [() => 'Un cliente pidió cerrar su cuenta', () => 'Un cliente pidió cerrar su cuenta. Lo tiene en su plan de hoy en el Despacho.'],
    en: [() => 'A client asked to close their account', () => 'A client asked to close their account. It is in your plan for today, in the Firm office.'],
  },
  account_closed: {
    es: [() => 'Su cuenta de Juris quedó cerrada', () => 'Cerramos su cuenta de la Oficina Digital, como nos pidió. Si algún día nos necesita, puede crear una cuenta nueva.'],
    en: [() => 'Your Juris account is closed', () => 'We closed your Digital Office account, as you asked. If you ever need us, you can create a new account.'],
    de: [() => 'Ihr Juris-Konto ist geschlossen', () => 'Wir haben Ihr Konto im Digitalen Büro wie gewünscht geschlossen. Wenn Sie uns eines Tages brauchen, können Sie ein neues Konto erstellen.'],
  },
  case_withdrawn: {
    es: [(p) => `Caso retirado ${p.ref}`, (p) => `El cliente retiró el caso ${p.ref} antes de contratar. El motivo está en el historial del caso.`],
    en: [(p) => `Case withdrawn ${p.ref}`, (p) => `The client withdrew case ${p.ref} before hiring. The reason is in the case history.`],
  },
  new_message: {
    es: [(p) => `Nuevo mensaje en el caso ${p.ref}`, (p) => `Tiene un mensaje nuevo en el caso ${p.ref}.`],
    en: [(p) => `New message on case ${p.ref}`, (p) => `You have a new message on case ${p.ref}.`],
    de: [(p) => `Neue Nachricht zum Fall ${p.ref}`, (p) => `Sie haben eine neue Nachricht zum Fall ${p.ref}.`],
  },
  quote_accepted: {
    es: [(p) => `Contratación confirmada: ${p.ref}`, (p) => `El cliente aceptó el precio y contrató el caso ${p.ref}.`],
    en: [(p) => `Hire confirmed: ${p.ref}`, (p) => `The client accepted the price and hired the firm for case ${p.ref}.`],
  },
  payment_reported: {
    es: [(p) => `Pago reportado en ${p.ref}`, (p) => `El cliente subió un comprobante de pago para el caso ${p.ref}.`],
    en: [(p) => `Payment reported on ${p.ref}`, (p) => `The client uploaded proof of payment for case ${p.ref}.`],
  },
  consult_bank: {
    es: [(p) => `Datos de pago pedidos: ${p.ref}`, (p) => `${p.name} pide los datos de la cuenta para pagar la consulta ${p.ref}. Lo tiene en su plan de hoy.`],
    en: [(p) => `Payment details requested: ${p.ref}`, (p) => `${p.name} asks for the account details to pay for consultation ${p.ref}. It is in your plan for today.`],
  },
  request_answered: {
    es: [(p) => `Respuesta del cliente en ${p.ref}`, (p) => `El cliente envió lo que usted le pidió en el caso ${p.ref}.`],
    en: [(p) => `Client’s answer on ${p.ref}`, (p) => `The client sent what you asked for on case ${p.ref}.`],
  },
  consult_cancelled_client: {
    es: [(p) => `Consulta cancelada por el cliente: ${p.ref}`, (p) => `${p.name} canceló la consulta ${p.ref}. El horario quedó libre. Revise en Consultas si estaba pagada.`],
    en: [(p) => `Consultation cancelled by the client: ${p.ref}`, (p) => `${p.name} cancelled consultation ${p.ref}. The time is free again. Check under Consultations whether it was paid.`],
  },
  consult_requested: {
    es: [() => 'Nueva solicitud de consulta', (p) => `${p.name} solicitó una consulta.`],
    en: [() => 'New consultation request', (p) => `${p.name} requested a consultation.`],
  },
  case_status: {
    es: [(p) => `Su caso ${p.ref} tiene un nuevo estado`, (p) => `El estado de su caso ${p.ref} cambió.`],
    en: [(p) => `Your case ${p.ref} has a new status`, (p) => `The status of your case ${p.ref} changed.`],
    de: [(p) => `Ihr Fall ${p.ref} hat einen neuen Status`, (p) => `Der Status Ihres Falls ${p.ref} hat sich geändert.`],
  },
  // The lawyer asked for something ("Pedir al cliente"): it says so, instead of "a new status".
  case_request: {
    es: [(p) => `Necesitamos algo de usted para su caso ${p.ref}`, (p) => `Su abogado le pidió un documento o un dato para seguir con el caso ${p.ref}. En su Oficina Digital ve qué es y lo envía desde allí mismo.`],
    en: [(p) => `We need something from you for your case ${p.ref}`, (p) => `Your lawyer asked you for a document or a piece of information to go on with case ${p.ref}. In your Digital Office you can see what it is and send it from there.`],
    de: [(p) => `Wir brauchen etwas von Ihnen für Ihren Fall ${p.ref}`, (p) => `Ihre Anwältin oder Ihr Anwalt bittet Sie um ein Dokument oder eine Angabe, um im Fall ${p.ref} weiterzukommen. In Ihrem Digitalen Büro sehen Sie, was es ist, und senden es direkt von dort.`],
  },
  case_service: {
    es: [(p) => `Su caso ${p.ref} tiene novedades`, (p) => `Un abogado de Juris ajustó el servicio de su caso ${p.ref} al trámite que corresponde. Véalo en su Oficina Digital.`],
    en: [(p) => `News on your case ${p.ref}`, (p) => `A Juris lawyer set your case ${p.ref} to the service that fits it. See it in your Digital Office.`],
    de: [(p) => `Neuigkeiten zu Ihrem Fall ${p.ref}`, (p) => `Ein Anwalt oder eine Anwältin von Juris hat Ihrem Fall ${p.ref} die passende Leistung zugeordnet. Sehen Sie es in Ihrem Digitalen Büro.`],
  },
  case_update: {
    es: [(p) => `Novedades en su caso ${p.ref}`, (p) => `Su abogado dejó una actualización en el caso ${p.ref}.`],
    en: [(p) => `News on your case ${p.ref}`, (p) => `Your lawyer left an update on case ${p.ref}.`],
    de: [(p) => `Neuigkeiten zu Ihrem Fall ${p.ref}`, (p) => `Ihre Anwältin oder Ihr Anwalt hat eine Neuigkeit zum Fall ${p.ref} hinterlassen.`],
  },
  // Leo's two messages. Like every other email, they say that something is waiting, never what.
  case_received: {
    es: [(p) => `Su caso ${p.ref} está en su Oficina Digital`, (p) => `Recibimos su caso ${p.ref}. Entre a su Oficina Digital para ver el precio publicado y, si quiere, subir sus documentos. Enviar el caso y subir documentos no le obliga a nada.`],
    en: [(p) => `Your case ${p.ref} is in your Digital Office`, (p) => `We received your case ${p.ref}. Open your Digital Office to see the published price and, if you wish, upload your documents. Sending the case and uploading documents commits you to nothing.`],
    de: [(p) => `Ihr Fall ${p.ref} ist in Ihrem Digitalen Büro`, (p) => `Wir haben Ihren Fall ${p.ref} erhalten. Öffnen Sie Ihr Digitales Büro, um den veröffentlichten Preis zu sehen und, wenn Sie möchten, Ihre Dokumente hochzuladen. Den Fall zu senden und Dokumente hochzuladen verpflichtet Sie zu nichts.`],
  },
  hire_reminder: {
    es: [(p) => `Su caso ${p.ref} sigue guardado`, (p) => `Soy Leo, de Juris. Su caso ${p.ref} sigue guardado en su Oficina Digital, con su precio publicado. Cuando quiera, puede contratar o subir sus documentos desde allí; si tiene una pregunta, escríbanos en el caso.`],
    en: [(p) => `Your case ${p.ref} is still saved`, (p) => `This is Leo, from Juris. Your case ${p.ref} is still saved in your Digital Office, with its published price. Whenever you wish, you can hire us or upload your documents there; if you have a question, write to us on the case.`],
    de: [(p) => `Ihr Fall ${p.ref} ist weiterhin gespeichert`, (p) => `Hier ist Leo von Juris. Ihr Fall ${p.ref} ist weiterhin in Ihrem Digitalen Büro gespeichert, mit seinem veröffentlichten Preis. Wann immer Sie möchten, können Sie dort die Kanzlei beauftragen oder Ihre Dokumente hochladen; wenn Sie eine Frage haben, schreiben Sie uns im Fall.`],
  },
  leo_reminder: {
    es: [(p) => `Leo le espera para completar su expediente ${p.ref}`, (p) => `Soy Leo, de Juris. Para seguir con su caso ${p.ref} me falta algo de su parte. Entre a su Oficina Digital y le digo qué es. Si tiene una duda, escríbanos en el caso.`],
    en: [(p) => `Leo is waiting to complete your file ${p.ref}`, (p) => `This is Leo, from Juris. To go on with your case ${p.ref} I still need something from you. Open your Digital Office and I will tell you what it is. If you have a question, write to us on the case.`],
    de: [(p) => `Leo wartet darauf, Ihre Akte ${p.ref} zu vervollständigen`, (p) => `Hier ist Leo von Juris. Um mit Ihrem Fall ${p.ref} weiterzumachen, fehlt mir noch etwas von Ihnen. Öffnen Sie Ihr Digitales Büro, dort sage ich Ihnen, was es ist. Wenn Sie eine Frage haben, schreiben Sie uns im Fall.`],
  },
  file_ready: {
    es: [(p) => `Expediente completo: ${p.ref}`, (p) => `Leo terminó de reunir lo que el cliente debía entregar en el caso ${p.ref}. El expediente está preparado para usted.`],
    en: [(p) => `File complete: ${p.ref}`, (p) => `Leo has finished gathering what the client had to deliver on case ${p.ref}. The file is prepared for you.`],
  },
  quote_ready: {
    es: [(p) => `El precio de su caso ${p.ref} está listo`, (p) => `Ya puede ver el precio de su caso ${p.ref} y contratar cuando quiera.`],
    en: [(p) => `The price for your case ${p.ref} is ready`, (p) => `You can now see the price for your case ${p.ref} and hire us whenever you wish.`],
    de: [(p) => `Der Preis für Ihren Fall ${p.ref} steht fest`, (p) => `Sie können den Preis für Ihren Fall ${p.ref} jetzt ansehen und die Kanzlei beauftragen, wann Sie möchten.`],
  },
  daily_plan: {
    es: [(p) => `Su plan de hoy: ${p.n} ${p.n === 1 ? 'tarea' : 'tareas'}`, (p) => `Buenos días. Leo preparó su plan de hoy: ${p.n} ${p.n === 1 ? 'tarea' : 'tareas'}, unos ${p.mins} minutos. Ábralo en el Despacho.`],
    en: [(p) => `Your plan for today: ${p.n} ${p.n === 1 ? 'task' : 'tasks'}`, (p) => `Good morning. Leo prepared your plan for today: ${p.n} ${p.n === 1 ? 'task' : 'tasks'}, about ${p.mins} minutes. Open it in the Firm office.`],
  },
  call_soon: {
    es: [(p) => `Consulta a las ${p.time}`, (p) => `Recordatorio de Leo: tiene una consulta a las ${p.time}. Los detalles están en su agenda.`],
    en: [(p) => `Consultation at ${p.time}`, (p) => `Reminder from Leo: you have a consultation at ${p.time}. The details are in your calendar.`],
  },
  reminder_due: {
    es: [(p) => `Recordatorio para las ${p.time}`, (p) => `Recordatorio de Leo: tiene algo anotado para las ${p.time}. Lo ve en su plan de hoy.`],
    en: [(p) => `Reminder for ${p.time}`, (p) => `Reminder from Leo: you noted something for ${p.time}. It is in today's plan.`],
  },
  balance_due: {
    es: [(p) => `Novedad de pago en su caso ${p.ref}`, (p) => `Hay una novedad en su caso ${p.ref}: ya puede ver en su Oficina Digital el saldo de sus honorarios y cómo pagarlo.`],
    en: [(p) => `Payment update on your case ${p.ref}`, (p) => `There is news on your case ${p.ref}: you can now see the balance of your fee in your Digital Office and how to pay it.`],
    de: [(p) => `Neuigkeit zur Zahlung in Ihrem Fall ${p.ref}`, (p) => `Es gibt Neuigkeiten zu Ihrem Fall ${p.ref}: In Ihrem Digitalen Büro sehen Sie jetzt den Restbetrag Ihres Honorars und wie Sie ihn bezahlen.`],
  },
  payment_confirmed: {
    es: [(p) => `Pago confirmado para el caso ${p.ref}`, (p) => `Confirmamos su pago del caso ${p.ref}. Gracias.`],
    en: [(p) => `Payment confirmed for case ${p.ref}`, (p) => `We confirmed your payment for case ${p.ref}. Thank you.`],
    de: [(p) => `Zahlung für den Fall ${p.ref} bestätigt`, (p) => `Wir haben Ihre Zahlung für den Fall ${p.ref} bestätigt. Vielen Dank.`],
  },
  // A confirmation taken back: the client was told "confirmed", so they must hear that it no longer stands.
  payment_review: {
    es: [(p) => `El pago de su caso ${p.ref} está otra vez en revisión`, (p) => `Retiramos la confirmación del pago de su caso ${p.ref}: hay algo que revisar. En su Oficina Digital ve cómo está ahora. Si tiene una duda, escríbanos en el caso.`],
    en: [(p) => `The payment for your case ${p.ref} is under review again`, (p) => `We withdrew the confirmation of the payment for your case ${p.ref}: something needs checking. Your Digital Office shows how it stands now. If you have a question, write to us on the case.`],
    de: [(p) => `Die Zahlung für Ihren Fall ${p.ref} wird erneut geprüft`, (p) => `Wir haben die Bestätigung der Zahlung für Ihren Fall ${p.ref} zurückgenommen: Etwas muss noch geprüft werden. In Ihrem Digitalen Büro sehen Sie den aktuellen Stand. Wenn Sie eine Frage haben, schreiben Sie uns im Fall.`],
  },
  invoice_requested: {
    es: [(p) => `Factura pedida (${p.ref})`, (p) => `Un cliente pidió una factura con NCF (${p.ref}). Está en Cobros.`],
    en: [(p) => `Invoice requested (${p.ref})`, (p) => `A client asked for an invoice with an NCF (${p.ref}). It is in Payments.`],
  },
  invoice_sent: {
    es: [(p) => `Su factura está lista (${p.ref})`, (p) => `La factura que pidió está lista en su Oficina Digital (${p.ref}).`],
    en: [(p) => `Your invoice is ready (${p.ref})`, (p) => `The invoice you asked for is ready in your Digital Office (${p.ref}).`],
    de: [(p) => `Ihre Rechnung ist bereit (${p.ref})`, (p) => `Die angeforderte Rechnung ist in Ihrem Digitalen Büro bereit (${p.ref}).`],
  },
  new_document: {
    es: [(p) => `Nuevo documento en su caso ${p.ref}`, (p) => `La firma compartió un documento en su caso ${p.ref}.`],
    en: [(p) => `New document on your case ${p.ref}`, (p) => `The firm shared a document on your case ${p.ref}.`],
    de: [(p) => `Neues Dokument in Ihrem Fall ${p.ref}`, (p) => `Die Kanzlei hat in Ihrem Fall ${p.ref} ein Dokument geteilt.`],
  },
  sign_request: {
    es: [(p) => `Tiene un documento por firmar en el caso ${p.ref}`, (p) => `La firma compartió un documento que requiere su firma en el caso ${p.ref}.`],
    en: [(p) => `You have a document to sign on case ${p.ref}`, (p) => `The firm shared a document that needs your signature on case ${p.ref}.`],
    de: [(p) => `Sie haben im Fall ${p.ref} ein Dokument zu unterschreiben`, (p) => `Die Kanzlei hat im Fall ${p.ref} ein Dokument geteilt, das Ihre Unterschrift braucht.`],
  },
  doc_signed: {
    es: [(p) => `Documento firmado en ${p.ref}`, (p) => `El cliente firmó un documento del caso ${p.ref}.`],
    en: [(p) => `Document signed on ${p.ref}`, (p) => `The client signed a document on case ${p.ref}.`],
  },
  consult_soon: {
    es: [() => 'Mañana tiene una consulta', () => 'Mañana tiene una consulta con un abogado de Juris. La hora y cómo entrar están en su Oficina Digital.'],
    en: [() => 'You have a consultation tomorrow', () => 'Tomorrow you have a consultation with a Juris lawyer. The time and how to join are in your Digital Office.'],
    de: [() => 'Morgen haben Sie eine Beratung', () => 'Morgen haben Sie eine Beratung mit einem Mitglied des Juris-Anwaltsteams. Uhrzeit und wie Sie teilnehmen, finden Sie in Ihrem Digitalen Büro.'],
  },
  case_dates_lawyer: {
    es: [(p) => `Su agenda del ${p.day}`, (p) => `Recordatorio de Leo: el ${p.day} tiene ${p.n === 1 ? 'una fecha de un caso' : p.n + ' fechas de casos'} en su agenda. Ábrala para ver la hora y el lugar.`],
    en: [(p) => `Your calendar for ${p.dayEn}`, (p) => `Reminder from Leo: on ${p.dayEn} you have ${p.n === 1 ? 'a case date' : p.n + ' case dates'} in your calendar. Open it to see the time and place.`],
  },
  consult_link: {
    es: [() => 'Cambió cómo entrar a su consulta', () => 'Su consulta sigue en pie, el mismo día y a la misma hora. Cambió la forma de entrar: véala en su Oficina Digital.'],
    en: [() => 'How to join your consultation changed', () => 'Your consultation stands, on the same day and at the same time. The way to join changed: see it in your Digital Office.'],
    de: [() => 'Neuer Zugang zu Ihrer Beratung', () => 'Ihre Beratung bleibt bestehen, am selben Tag und zur selben Uhrzeit. Nur der Zugang hat sich geändert: Sie finden ihn in Ihrem Digitalen Büro.'],
  },
  consult_confirmed: {
    es: [() => 'Su consulta fue confirmada', () => 'Su consulta fue confirmada. La fecha, la hora y cómo entrar están en su Oficina Digital.'],
    en: [() => 'Your consultation is confirmed', () => 'Your consultation is confirmed. The date, time and how to join are in your Digital Office.'],
    de: [() => 'Ihre Beratung ist bestätigt', () => 'Ihre Beratung ist bestätigt. Datum, Uhrzeit und wie Sie teilnehmen, finden Sie in Ihrem Digitalen Büro.'],
  },
  case_date: {
    es: [(p) => `Nueva fecha en su caso ${p.ref}`, (p) => `Hay una fecha nueva en su caso ${p.ref}. El día, la hora y el lugar están en su Oficina Digital.`],
    en: [(p) => `New date on your case ${p.ref}`, (p) => `There is a new date on your case ${p.ref}. The day, time and place are in your Digital Office.`],
    de: [(p) => `Neuer Termin in Ihrem Fall ${p.ref}`, (p) => `In Ihrem Fall ${p.ref} gibt es einen neuen Termin. Tag, Uhrzeit und Ort finden Sie in Ihrem Digitalen Büro.`],
  },
  case_date_cancelled: {
    es: [(p) => `Cambio de fecha en su caso ${p.ref}`, (p) => `Una fecha de su caso ${p.ref} fue cancelada. Vea las fechas vigentes en su Oficina Digital.`],
    en: [(p) => `Date change on your case ${p.ref}`, (p) => `A date on your case ${p.ref} was cancelled. See the current dates in your Digital Office.`],
    de: [(p) => `Terminänderung in Ihrem Fall ${p.ref}`, (p) => `Ein Termin in Ihrem Fall ${p.ref} wurde abgesagt. Die gültigen Termine finden Sie in Ihrem Digitalen Büro.`],
  },
  case_date_soon: {
    es: [(p) => `Mañana: una fecha de su caso ${p.ref}`, (p) => `Mañana tiene una fecha de su caso ${p.ref}. La hora y el lugar están en su Oficina Digital.`],
    en: [(p) => `Tomorrow: a date on your case ${p.ref}`, (p) => `Tomorrow there is a date on your case ${p.ref}. The time and place are in your Digital Office.`],
    de: [(p) => `Morgen: ein Termin in Ihrem Fall ${p.ref}`, (p) => `Morgen ist ein Termin in Ihrem Fall ${p.ref}. Uhrzeit und Ort finden Sie in Ihrem Digitalen Büro.`],
  },
  company_invite: {
    es: [(p) => `${p.name} le invitó al equipo de una empresa en Juris`, (p) => `${p.name} le invitó a trabajar con su empresa en la Oficina Digital de Juris: verá los casos de la empresa y podrá trabajar en ellos. Para aceptar, entre con este mismo correo o cree su cuenta.`],
    en: [(p) => `${p.name} invited you to a company team at Juris`, (p) => `${p.name} invited you to work with their company in the Juris Digital Office: you will see the company's cases and be able to work on them. To accept, sign in with this same email or create your account.`],
    de: [(p) => `${p.name} hat Sie in das Team eines Unternehmens bei Juris eingeladen`, (p) => `${p.name} hat Sie eingeladen, im Digitalen Büro von Juris für das Unternehmen zu arbeiten: Sie sehen die Fälle des Unternehmens und können daran mitarbeiten. Melden Sie sich zum Annehmen mit genau dieser E-Mail-Adresse an oder erstellen Sie Ihr Konto.`],
  },
  share_invite: {
    es: [(p) => `${p.name} le invitó a seguir un caso en Juris`, (p) => `${p.name} le invitó a seguir uno de sus casos en la Oficina Digital de Juris. Para aceptar, entre con este mismo correo o cree su cuenta.`],
    en: [(p) => `${p.name} invited you to follow a case at Juris`, (p) => `${p.name} invited you to follow one of their cases in the Juris Digital Office. To accept, sign in with this same email or create your account.`],
    de: [(p) => `${p.name} hat Sie eingeladen, einen Fall bei Juris zu verfolgen`, (p) => `${p.name} hat Sie eingeladen, einen ihrer Fälle im Digitalen Büro von Juris zu verfolgen. Melden Sie sich zum Annehmen mit genau dieser E-Mail-Adresse an oder erstellen Sie Ihr Konto.`],
  },
  share_uploaded: {
    es: [(p) => `Nuevo documento en su caso ${p.ref}`, (p) => `Una persona que usted autorizó subió un documento a su caso ${p.ref}. Puede verlo en su Oficina Digital.`],
    en: [(p) => `New document on your case ${p.ref}`, (p) => `Someone you authorised uploaded a document to your case ${p.ref}. You can see it in your Digital Office.`],
    de: [(p) => `Neues Dokument in Ihrem Fall ${p.ref}`, (p) => `Eine von Ihnen berechtigte Person hat ein Dokument zu Ihrem Fall ${p.ref} hochgeladen. Sie sehen es in Ihrem Digitalen Büro.`],
  },
  renewal_added: {
    es: [(p) => `Fecha de renovación en su caso ${p.ref}`, (p) => `Anotamos en su caso ${p.ref} cuándo hay que renovar. La fecha y el botón para empezar están en su Oficina Digital. Le avisaremos antes.`],
    en: [(p) => `Renewal date on your case ${p.ref}`, (p) => `We noted on your case ${p.ref} when it must be renewed. The date and the button to start are in your Digital Office. We will remind you beforehand.`],
    de: [(p) => `Verlängerungsdatum in Ihrem Fall ${p.ref}`, (p) => `Wir haben in Ihrem Fall ${p.ref} vermerkt, wann verlängert werden muss. Das Datum und die Schaltfläche zum Starten finden Sie in Ihrem Digitalen Büro. Wir erinnern Sie rechtzeitig.`],
  },
  renewal_soon: {
    es: [(p) => `Se acerca una renovación (${p.ref})`, (p) => `Quedan ${p.days} días para una renovación de su caso ${p.ref}. Puede empezarla desde su Oficina Digital.`],
    en: [(p) => `A renewal is coming up (${p.ref})`, (p) => `${p.days} days are left for a renewal from your case ${p.ref}. You can start it from your Digital Office.`],
    de: [(p) => `Eine Verlängerung steht an (${p.ref})`, (p) => `Noch ${p.days} Tage bis zu einer Verlängerung aus Ihrem Fall ${p.ref}. Sie können sie in Ihrem Digitalen Büro starten.`],
  },
  video_call: {
    es: [() => 'Le esperan en una videollamada', () => 'Juris le invita a una videollamada ahora. Entre desde su Oficina Digital.'],
    en: [() => 'A video call is waiting for you', () => 'Juris invites you to a video call now. Join from your Digital Office.'],
    de: [() => 'Ein Videoanruf wartet auf Sie', () => 'Juris lädt Sie jetzt zu einem Videoanruf ein. Treten Sie über Ihr Digitales Büro bei.'],
  },
  consult_hold_soon: {
    es: [() => 'Su horario de consulta sigue apartado', () => 'Su horario de consulta sigue apartado unas horas más. Para confirmarlo, suba el comprobante del pago en su Oficina Digital. Si ya no lo necesita, no tiene que hacer nada.'],
    en: [() => 'Your consultation time is still held', () => 'Your consultation time is held for a few more hours. To confirm it, upload the payment receipt in your Digital Office. If you no longer need it, there is nothing to do.'],
    de: [() => 'Ihr Beratungstermin ist noch reserviert', () => 'Ihr Beratungstermin ist noch einige Stunden reserviert. Um ihn zu bestätigen, laden Sie den Zahlungsbeleg in Ihrem Digitalen Büro hoch. Wenn Sie ihn nicht mehr brauchen, müssen Sie nichts tun.'],
  },
  consult_hold_lapsed: {
    es: [() => 'El horario que apartó quedó libre', () => 'El horario de consulta que apartó quedó libre porque no nos llegó el comprobante del pago. Si aún quiere hablar con un abogado de Juris, elija otro horario en su Oficina Digital. Si ya había pagado, suba allí el mismo comprobante.'],
    en: [() => 'The time you held has been released', () => 'The consultation time you held has been released because no payment receipt reached us. If you still want to talk to a Juris lawyer, choose another time in your Digital Office. If you had already paid, upload the same receipt there.'],
    de: [() => 'Der reservierte Termin ist wieder frei', () => 'Der Beratungstermin, den Sie reserviert hatten, ist wieder frei, weil uns kein Zahlungsbeleg erreicht hat. Wenn Sie weiterhin mit einem Anwalt oder einer Anwältin von Juris sprechen möchten, wählen Sie in Ihrem Digitalen Büro einen anderen Termin. Wenn Sie schon bezahlt hatten, laden Sie dort denselben Beleg hoch.'],
  },
  consult_cancelled: {
    es: [() => 'Su consulta fue cancelada', () => 'Su consulta fue cancelada. Si ya la había pagado, Juris le escribe sobre el pago. Puede agendar otra desde su Oficina Digital.'],
    en: [() => 'Your consultation was cancelled', () => 'Your consultation was cancelled. If you had already paid for it, Juris will write to you about the payment. You can book another from your Digital Office.'],
    de: [() => 'Ihre Beratung wurde abgesagt', () => 'Ihre Beratung wurde abgesagt. Wenn Sie sie schon bezahlt hatten, schreibt Juris Ihnen wegen der Zahlung. Sie können in Ihrem Digitalen Büro eine neue buchen.'],
  },
  id_expiry: {
    es: [() => 'Un documento de identidad suyo vence pronto', () => 'Un documento de identidad que anotó en su Oficina Digital vence pronto. Renovarlo a tiempo evita retrasos en sus trámites.'],
    en: [() => 'One of your ID documents expires soon', () => 'An ID document you noted in your Digital Office expires soon. Renewing it in time avoids delays in your procedures.'],
    de: [() => 'Eines Ihrer Ausweisdokumente läuft bald ab', () => 'Ein Ausweisdokument, das Sie in Ihrem Digitalen Büro eingetragen haben, läuft bald ab. Eine rechtzeitige Verlängerung vermeidet Verzögerungen bei Ihren Verfahren.'],
  },
  login_code: {
    es: [(p) => `Su código para ingresar: ${p.code}`, (p) => `Para entrar a su Oficina Digital, toque el enlace de abajo: entra directo, sin escribir nada. O escriba este código en la página: ${p.code}. El enlace y el código valen 15 minutos y sirven una sola vez. Si usted no lo pidió, ignore este correo: nadie puede entrar sin él.`],
    en: [(p) => `Your sign-in code: ${p.code}`, (p) => `To sign in to your Digital Office, tap the link below: it takes you straight in, nothing to type. Or enter this code on the page: ${p.code}. The link and the code are valid for 15 minutes and work once. If you did not ask for it, ignore this email: nobody can get in without it.`],
    de: [(p) => `Ihr Anmeldecode: ${p.code}`, (p) => `Um sich bei Ihrem Digitalen Büro anzumelden, tippen Sie auf den Link unten: Sie sind sofort angemeldet, ohne etwas einzugeben. Oder geben Sie diesen Code auf der Seite ein: ${p.code}. Link und Code gelten 15 Minuten und nur einmal. Wenn Sie das nicht angefordert haben, ignorieren Sie diese E-Mail: Ohne sie kann sich niemand anmelden.`],
  },
  leo_chat: {
    es: [() => 'Alguien está hablando con Leo', () => 'Una persona empezó a hablar con Leo en el sitio. Puede leer la conversación y unirse desde el Despacho, en Chats con Leo.'],
    en: [() => 'Someone is talking with Leo', () => 'Someone started talking with Leo on the website. You can read the conversation and join it from the Firm office, under Chats with Leo.'],
    de: [() => 'Jemand spricht mit Leo', () => 'Jemand hat auf der Website ein Gespräch mit Leo begonnen. Sie können es im Kanzleibüro unter „Chats mit Leo“ lesen und sich einschalten.'],
  },
  account_invite: {
    es: [() => 'Su Oficina Digital en Juris está lista', () => 'Un abogado de Juris abrió su cuenta, como lo conversaron. Abra el enlace para entrar, aceptar los términos y, si quiere, elegir una contraseña. El enlace vale 7 días. Si no conoce a Juris, ignore este correo.'],
    en: [() => 'Your Juris Digital Office is ready', () => 'A Juris lawyer opened your account, as you discussed. Open the link to sign in, accept the terms and, if you like, choose a password. The link is valid for 7 days. If you do not know Juris, ignore this email.'],
    de: [() => 'Ihr Digitales Büro bei Juris ist bereit', () => 'Ein Anwalt oder eine Anwältin von Juris hat Ihr Konto eröffnet, wie besprochen. Öffnen Sie den Link, um sich anzumelden, die Bedingungen anzunehmen und, wenn Sie möchten, ein Passwort zu wählen. Der Link gilt 7 Tage. Wenn Sie Juris nicht kennen, ignorieren Sie diese E-Mail.'],
  },
  email_change_confirm: {
    es: [() => 'Confirme su nuevo correo', () => 'Pidió usar este correo para entrar a su Oficina Digital de Juris. Abra el enlace para confirmarlo; vence en 24 horas. Si usted no lo pidió, ignore este correo.'],
    en: [() => 'Confirm your new email', () => 'You asked to use this email to sign in to your Juris Digital Office. Open the link to confirm it; it expires in 24 hours. If you did not ask for this, ignore this email.'],
    de: [() => 'Bestätigen Sie Ihre neue E-Mail-Adresse', () => 'Sie möchten sich mit dieser E-Mail-Adresse bei Ihrem Digitalen Büro von Juris anmelden. Öffnen Sie den Link, um das zu bestätigen; er gilt 24 Stunden. Wenn Sie das nicht angefordert haben, ignorieren Sie diese E-Mail.'],
  },
  email_changed: {
    es: [() => 'Su correo de ingreso cambió', () => 'El correo con el que entra a su Oficina Digital de Juris cambió: ya no se entra con esta dirección. Si usted hizo el cambio, no tiene que hacer nada. Si no fue usted, avísenos enseguida desde la página de contacto, sin necesidad de entrar.'],
    en: [() => 'Your sign-in email changed', () => 'The email you use to sign in to your Juris Digital Office was changed: this address no longer signs in. If you made the change, there is nothing to do. If it was not you, tell us right away from the contact page; you do not need to sign in.'],
    de: [() => 'Ihre Anmelde-E-Mail wurde geändert', () => 'Die E-Mail-Adresse, mit der Sie sich bei Ihrem Digitalen Büro von Juris anmelden, wurde geändert: Mit dieser Adresse ist keine Anmeldung mehr möglich. Wenn Sie das selbst geändert haben, müssen Sie nichts tun. Wenn nicht, sagen Sie uns bitte sofort über die Kontaktseite Bescheid, ganz ohne Anmeldung.'],
  },
  password_changed: {
    es: [() => 'Su contraseña cambió', () => 'La contraseña de su Oficina Digital de Juris cambió. Si usted hizo el cambio, no tiene que hacer nada. Si no fue usted, cree una contraseña nueva ahora: así se cierran todas las sesiones abiertas.'],
    en: [() => 'Your password changed', () => 'The password of your Juris Digital Office was changed. If you made the change, there is nothing to do. If it was not you, create a new password now: that signs out every open session.'],
    de: [() => 'Ihr Passwort wurde geändert', () => 'Das Passwort Ihres Digitalen Büros von Juris wurde geändert. Wenn Sie das selbst waren, müssen Sie nichts tun. Wenn nicht, erstellen Sie jetzt ein neues Passwort: Damit werden alle offenen Sitzungen beendet.'],
  },
  password_reset: {
    es: [
      () => 'Restablecer su contraseña',
      () => 'Recibimos una solicitud para restablecer su contraseña. El enlace vence en una hora. Si usted no la pidió, ignore este correo.',
    ],
    en: [
      () => 'Reset your password',
      () => 'We received a request to reset your password. The link expires in one hour. If you did not ask for it, ignore this email.',
    ],
    de: [
      () => 'Passwort zurücksetzen',
      () => 'Wir haben eine Anfrage erhalten, Ihr Passwort zurückzusetzen. Der Link ist eine Stunde gültig. Wenn Sie das nicht angefordert haben, ignorieren Sie diese E-Mail.',
    ],
  },
};

// Where each notice opens: the part of the case it is about, not the top of a long page. Keys not listed open the case.
// The part survives signing in (app.js keeps the address's # with the form).
const PART = {
  client: { new_message: 'mensajes', case_request: 'expediente', leo_reminder: 'expediente', quote_ready: 'honorarios', balance_due: 'honorarios', payment_confirmed: 'honorarios', payment_review: 'honorarios',
    new_document: 'documentos', sign_request: 'documentos', share_uploaded: 'documentos', case_date: 'fechas', case_date_cancelled: 'fechas' },
  admin: { new_message: 'mensajes', payment_reported: 'honorarios', request_answered: 'documentos', doc_signed: 'documentos', file_ready: 'expediente' },
};
// Notices about no case, sent without a path of their own.
const HOME = { consult_confirmed: '/portal#consultas', consult_link: '/portal#consultas', consult_cancelled: '/portal/consulta', consult_bank: '/admin#plan', account_close_request: '/admin#plan', email_changed: '/contacto', password_changed: '/recuperar', account_closed: '/' };
// Only for whoever holds the mailbox: never shown on a device, and the email says nothing about cases.
const MAIL_ONLY = ['password_reset', 'login_code', 'email_change_confirm', 'account_invite'];
// The person may not be able to enter their Oficina Digital: the email names the public contact page instead.
const NO_ACCESS = [...MAIL_ONLY, 'email_changed', 'password_changed', 'account_closed', 'share_invite', 'company_invite'];
// Worth something only now: a phone that was off must not ring about it hours later (seconds the push service keeps it).
const SHORT_LIVED = { video_call: 15 * 60, call_soon: 30 * 60, reminder_due: 60 * 60 };

const outbox = []; // filled in tests only

function notify(to, key, p = {}) {
  const t = T[key];
  if (!to || !t) return;
  // A company case (src/companies.js): the client's notice goes to every active member of the team instead.
  const kase = p.caseId ? get('SELECT id, quote_accepted_at FROM cases WHERE id = ?', p.caseId) : p.ref ? get('SELECT id, quote_accepted_at FROM cases WHERE ref = ?', p.ref) : null;
  if (kase && !p.team) {
    const team = require('./companies').teamFor(kase.id, to);
    if (team) return void team.forEach((e) => notify(e, key, { ...p, team: true }));
  }
  const u = get('SELECT id, role, lang, notice_prefs FROM users WHERE email = ?', to);
  const prefs = require('./notice-prefs');
  // Someone without an account yet (an invitation) gets the language of the person who wrote to them.
  const want = u ? u.lang : p.lang;
  // A lawyer reading German gets the whole email in English when that text has no German, never half and half.
  const lang = want === 'de' ? (t.de ? 'de' : 'en') : want === 'en' ? 'en' : 'es';
  const lawyer = Boolean(u && u.role === 'admin');
  // Before hiring, the texts say "un abogado de Juris" (src/wording.js), as the pages do.
  const say = (x) => (!lawyer && kase && !kase.quote_accepted_at ? require('./wording').preHire(x) : x);
  const title = say(t[lang][0](p)), body = say(t[lang][1](p));
  const pickL = (es, en, de) => (lang === 'en' ? en : lang === 'de' ? de || en : es);
  const area = lawyer ? '/admin' : '/portal', part = PART[lawyer ? 'admin' : 'client'][key];
  const url = BASE_URL + (p.path || (p.caseId ? `${area}/casos/${p.caseId}${part ? '#' + part : ''}` : HOME[key] || area));
  const subject = `${title} · ${firm.name}`;
  const automatic = pickL('Este correo es automático y no recibe respuestas', 'This is an automatic email and replies are not received', 'Dies ist eine automatische E-Mail, Antworten kommen nicht an');
  const text = [
    body,
    '',
    (key === 'login_code' ? pickL('Entrar ahora: ', 'Sign in now: ', 'Jetzt anmelden: ') : pickL('Abrir: ', 'Open: ', 'Öffnen: ')) + url,
    '',
    '—',
    `${firm.name} · ${pickL('Abogados dominicanos colegiados, Santo Domingo', 'Licensed Dominican lawyers, Santo Domingo', 'Zugelassene dominikanische Anwälte, Santo Domingo')}`,
    lawyer ? NO_ACCESS.includes(key) ? automatic + '.' : pickL(`${automatic}. Los detalles están en el Despacho.`, `${automatic}. The details are in the Firm office.`, `${automatic}. Die Einzelheiten stehen im Kanzleibüro.`)
      : NO_ACCESS.includes(key) ? `${automatic}. ${pickL('Para escribirnos, use la página de contacto de nuestro sitio.', 'To write to us, use the contact page on our website.', 'Schreiben Sie uns bitte über die Kontaktseite unserer Website.')}`
        : pickL(`Por su privacidad, no incluye detalles del caso. ${automatic}: para escribirnos, use su Oficina Digital.`, `For your privacy it contains no case details. ${automatic}: to write to us, use your Digital Office.`, `Zu Ihrem Schutz enthält sie keine Einzelheiten zu Ihrem Fall. ${automatic}: Schreiben Sie uns bitte über Ihr Digitales Büro.`),
  ].join('\n');

  // The same notice on the person's installed Oficina Digital (phone, computer), as detail-free as the email.
  // News on a case replaces the news before it; a document to sign, a payment or a message keeps its own notice.
  const tag = p.caseId ? `case-${p.caseId}-${prefs.GROUP_OF[key] === 'news' ? 'news' : key}` : key;
  if (u && !MAIL_ONLY.includes(key) && prefs.allowed(u, key, 'push')) require('./push').send(u.id, { title: firm.name, body, url: url.slice(BASE_URL.length) || '/', tag, ttl: SHORT_LIVED[key] });
  // The client turned this kind of notice off by email (Mi cuenta → Avisos).
  if (u && !prefs.allowed(u, key, 'email')) return;
  if (p.noEmail) return;   // the app notice only (e.g. Leo's chats after the first email of the hour: src/leo-chats.js)
  if (TEST) return void outbox.push({ to, key, subject, text, url });
  if (!transport) {
    // Outside production, print the whole message so links (e.g. password reset) can be used. In production only which
    // notice it was: the subject of a sign-in email carries the code, and the log is not the place for it or the address.
    console.log(PROD ? `[mail not configured] ${key}` : `[mail not configured]\nTo: ${to}\nSubject: ${subject}\n${text}\n`);
    return;
  }
  transport.sendMail({ from: FROM, to, subject, text, headers: AUTOMATIC })
    .then(() => { mailState.lastOk = new Date().toISOString(); })
    .catch((e) => { mailState.lastFail = { at: new Date().toISOString(), error: String(e.message || e).slice(0, 200) }; console.error(`[mail failed] ${key} :: ${e.message}`); });
}

// For the Despacho's notice: is email set up, and did the latest attempt fail? Kept in memory only (no address,
// no subject): a restart clears it, and the next email tells again.
const mailState = { lastOk: null, lastFail: null };
function mailStatus() {
  if (!transport) return { configured: false };
  const failing = Boolean(mailState.lastFail && (!mailState.lastOk || mailState.lastFail.at > mailState.lastOk));
  return { configured: true, failing, error: failing ? mailState.lastFail.error : null, at: failing ? mailState.lastFail.at : null };
}

// Despacho → Probar el correo: send one plain test email now and wait for the mail server's answer, so the lawyer
// sees on screen whether sending works and, if not, the server's own reason. No case details, no amounts.
async function sendTest(to) {
  const settings = { host: process.env.SMTP_HOST || '', port: Number(process.env.SMTP_PORT) || 587, user: process.env.SMTP_USER || '', from: FROM };
  if (!transport) return { ok: false, configured: false, settings };
  try {
    await transport.verify();
    const info = await transport.sendMail({ from: FROM, to, subject: `${firm.name}: prueba de correo / test email`,
      text: `Este es un correo de prueba enviado desde el Despacho de ${firm.name}. Si lo recibe, los avisos por correo funcionan.\n\nThis is a test email sent from the ${firm.name} firm office. If you received it, email notices work.\n\n${BASE_URL}` });
    mailState.lastOk = new Date().toISOString();
    return { ok: true, configured: true, settings, response: String(info.response || '').slice(0, 200), accepted: (info.accepted || []).length > 0 };
  } catch (e) {
    const error = String(e.message || e).slice(0, 300);
    mailState.lastFail = { at: new Date().toISOString(), error };
    return { ok: false, configured: true, settings, error, code: e.code || null, responseCode: e.responseCode || null };
  }
}

module.exports = { notify, texts: T, outbox, BASE_URL, mailConfigured: () => Boolean(transport), mailStatus, sendTest, _mailState: mailState };
