// Notification hook. Today it only logs; connect an email provider (SMTP,
// Resend, Amazon SES...) or the WhatsApp Business API here and every event in
// the app (new case, new message, booking, status change) will be delivered.
function notify(to, subject) {
  if (process.env.NODE_ENV !== 'test') console.log(`[notify] to=${to} :: ${subject}`);
}

module.exports = { notify };
