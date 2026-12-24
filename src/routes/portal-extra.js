// Portal additions from the UX work. Mounted at /portal before the main portal router, behind sign-in.
const express = require('express');
const { get, run } = require('../db');
const { isOpenSlot, expireHolds } = require('../slots');
const { MODES } = require('../format');
const { notify } = require('../notify');
const cases = require('../cases');
const r = express.Router();

// A consultation the client may still move: theirs, live, and still in the future.
const movable = (id, userId) => {
  expireHolds();   // an unpaid hold past its time can no longer be moved
  return get(
    `SELECT * FROM consultations WHERE id = ? AND user_id = ? AND status IN ('requested','confirmed') AND starts_at > ?`,
    Number(id),
    userId,
    new Date().toISOString()
  );
};

// A confirmed consultation as a calendar file (.ics), for the client's own phone or computer calendar.
// Calendars sync through outside services, so it says only what it is, when, and how: never the topic.
r.get('/consultas/:id/calendario.ics', (req, res) => {
  const k = get(`SELECT * FROM consultations WHERE id = ? AND user_id = ? AND status = 'confirmed'`, Number(req.params.id), req.user.id);
  if (!k) return res.status(404).render('error', { title: '404', code: 404 });
  const firm = require('../../config/firm');
  const { BASE_URL } = require('../notify');
  const tr = res.locals.tr;
  const stamp = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const end = new Date(new Date(k.starts_at).getTime() + firm.consultation.minutes * 60000);
  const esc = (t) => String(t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  const how = (MODES[k.mode] && (res.locals.L ? res.locals.L(MODES[k.mode]) : MODES[k.mode].es)) || k.mode;
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Juris//Oficina Digital//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:consulta-${k.id}@leodo`,
    `DTSTAMP:${stamp(Date.now())}`,
    `DTSTART:${stamp(k.starts_at)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(tr('Consulta con Juris', 'Consultation with Juris', 'Beratung mit Juris'))}`,
    `DESCRIPTION:${esc(how + '. ' + tr('Los detalles y el enlace están en su Oficina Digital: ', 'Details and the link are in your Digital Office: ', 'Einzelheiten und der Link sind in Ihrem Digitalen Büro: ') + BASE_URL + '/portal#consultas')}`,
    `URL:${BASE_URL}/portal#consultas`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-PT15M', `DESCRIPTION:${esc(tr('Consulta con Juris', 'Consultation with Juris', 'Beratung mit Juris'))}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ];
  res.set('Content-Type', 'text/calendar; charset=utf-8');
  res.set('Content-Disposition', `attachment; filename="consulta-juris-${k.id}.ics"`);
  res.set('Cache-Control', 'private, no-store');
  res.send(lines.join('\r\n') + '\r\n');
});

// A date of the client's own case as a calendar file (src/case-dates.js decides what it may say).
r.get('/casos/:id/fechas/:did.ics', (req, res) => {
  const d = get(`SELECT d.* FROM case_dates d JOIN cases c ON c.id = d.case_id WHERE d.id = ? AND d.case_id = ? AND ${require('../companies').seeSql(req.user.id)} AND d.cancelled_at IS NULL`,
    Number(req.params.did), Number(req.params.id));
  if (!d) return res.status(404).render('error', { title: '404', code: 404 });
  const tr = res.locals.tr;
  res.set('Content-Type', 'text/calendar; charset=utf-8');
  res.set('Content-Disposition', `attachment; filename="fecha-juris-${d.id}.ics"`);
  res.set('Cache-Control', 'private, no-store');
  res.send(require('../case-dates').ics(d, tr, require('../notify').BASE_URL));
});

// Rescheduling reuses the booking page: /portal/consulta?cambiar=ID shows it in "change" mode.
// The main router renders the page; this only hands the view the consultation being moved.
r.get('/consulta', (req, res, next) => {
  if (req.query.cambiar) {
    const k = movable(req.query.cambiar, req.user.id);
    if (!k) {
      res.flash('error', 'Esa consulta ya no se puede cambiar. Puede agendar una nueva aquí.', 'That consultation can no longer be changed. You can book a new one here.', 'Diese Beratung kann nicht mehr geändert werden. Sie können hier eine neue buchen.');
      return res.redirect('/portal/consulta');
    }
    res.locals.resched = k;
  }
  next();
});

// Move a consultation to another open time. The old time is freed in the same statement,
// and the lawyer has to confirm the new one (so any earlier meeting link is dropped).
r.post('/consultas/:id/reprogramar', (req, res) => {
  const k = movable(req.params.id, req.user.id);
  if (!k) {
    res.flash('error', 'Esa consulta ya no se puede cambiar.', 'That consultation can no longer be changed.', 'Diese Beratung kann nicht mehr geändert werden.');
    return res.redirect('/portal');
  }
  const slot = String(req.body.slot || '');
  const mode = MODES[req.body.mode] ? req.body.mode : k.mode;
  const { CALL_LANGS } = require('../format');
  const lang = CALL_LANGS[req.body.lang] ? req.body.lang : k.lang;
  const topic = String(req.body.topic || '').trim().slice(0, 1000);
  const back = (es, en, de) => {
    res.flash('error', es, en, de);
    res.redirect('/portal/consulta?cambiar=' + k.id + '&modo=' + mode + '&tema=' + encodeURIComponent(topic) + '&idioma=' + (lang || '') +
      (slot !== k.starts_at && isOpenSlot(slot) ? '&hora=' + encodeURIComponent(slot) : ''));
  };
  const phone = String(req.body.call_phone || req.body.phone || req.user.phone || '').trim().slice(0, 40);
  if (mode !== 'video' && phone.replace(/\D/g, '').length < 7) return back('Escriba el número al que debemos llamarle.', 'Enter the number we should call you on.', 'Geben Sie die Nummer ein, unter der wir Sie anrufen sollen.');
  if (topic.length < 5) return back('Indique brevemente el tema de la consulta.', 'Briefly describe what the consultation is about.', 'Beschreiben Sie kurz, worum es in der Beratung geht.');
  if (slot === k.starts_at) return back('Ese es el horario que ya tiene. Elija uno distinto, o vuelva a su Oficina Digital si no quiere cambiarlo.', 'That is the time you already have. Choose a different one, or go back to your Digital Office to keep it.', 'Das ist Ihr bisheriger Termin. Wählen Sie einen anderen, oder kehren Sie zu Ihrem Digitalen Büro zurück, um ihn zu behalten.');
  if (!isOpenSlot(slot)) return back('Ese horario ya no está disponible. Elija otro; su consulta actual sigue en pie.', 'That time is no longer available. Choose another; your current consultation still stands.', 'Diese Uhrzeit ist nicht mehr frei. Wählen Sie eine andere; Ihr aktueller Termin bleibt bestehen.');
  try {
    run(`UPDATE consultations SET starts_at = ?, mode = ?, topic = ?, lang = ?, status = 'requested', meeting_link = NULL WHERE id = ?`, slot, mode, topic, lang, k.id);
  } catch (e) {
    // Unique index: someone took the slot between page load and submit. Nothing was changed.
    return back('Ese horario acaba de ser reservado. Elija otro; su consulta actual sigue en pie.', 'That time was just taken. Choose another; your current consultation still stands.', 'Diese Uhrzeit wurde gerade vergeben. Wählen Sie eine andere; Ihr aktueller Termin bleibt bestehen.');
  }
  if (mode !== 'video' && phone !== (req.user.phone || '')) run('UPDATE users SET phone = ? WHERE id = ?', phone, req.user.id);
  const due = k.pay_status === 'due';   // still to be paid: the lawyer hears of it with the receipt, as with any booking
  if (!due) notify(cases.lawyerEmail((k.case_id && get('SELECT lawyer_id FROM cases WHERE id = ?', k.case_id)) || req.user), 'consult_requested', { name: req.user.name, path: '/admin/consultas#k-' + k.id });
  const when = (lang) => require('../i18n').dateFormat(require('../i18n').locale(lang), { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', timeZone: 'America/Santo_Domingo' }).format(new Date(slot));
  if (due) {
    res.flash('ok', `Consulta cambiada: ${when('es')} (hora de Santo Domingo), ${MODES[mode].es}. Falta el pago para reservarla.`, `Consultation moved: ${when('en')} (Santo Domingo time), ${MODES[mode].en}. It still has to be paid to book it.`, `Beratung verschoben: ${when('de')} (Ortszeit Santo Domingo), ${MODES[mode].de || MODES[mode].en}. Zum Buchen fehlt noch die Zahlung.`);
    return res.redirect(`/portal/consultas/${k.id}/pago`);
  }
  res.flash('ok', `Consulta cambiada: ${when('es')} (hora de Santo Domingo), ${MODES[mode].es}. El abogado confirma el nuevo horario y usted recibe un correo.`, `Consultation moved: ${when('en')} (Santo Domingo time), ${MODES[mode].en}. The lawyer confirms the new time and you get an email.`, `Beratung verschoben: ${when('de')} (Ortszeit Santo Domingo), ${MODES[mode].de || MODES[mode].en}. Das Juris-Anwaltsteam bestätigt den neuen Termin, und Sie erhalten eine E-Mail.`);
  res.redirect('/portal');
});

module.exports = r;
