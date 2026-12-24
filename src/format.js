const firm = require('../config/firm');
const i18n = require('./i18n');

const { clock } = require('./clock');

const locale = i18n.locale;

const STATUSES = { __proto__: null,
  received: { es: 'Recibido', en: 'Received', de: 'Eingegangen' },
  reviewing: { es: 'En revisión', en: 'Under review', de: 'In Prüfung' },
  quoted: { es: 'Listo para contratar', en: 'Ready to hire', de: 'Bereit zur Beauftragung' },
  in_progress: { es: 'En proceso', en: 'In progress', de: 'In Bearbeitung' },
  waiting_client: { es: 'Esperando por usted', en: 'Waiting on you', de: 'Wartet auf Sie' },
  completed: { es: 'Completado', en: 'Completed', de: 'Abgeschlossen' },
  closed: { es: 'Cerrado', en: 'Closed', de: 'Geschlossen' },
};
const STEPS = ['received', 'quoted', 'in_progress', 'completed'];

const CONSULT_STATUSES = {
  requested: { es: 'Por confirmar', en: 'Awaiting confirmation', de: 'Wartet auf Bestätigung' },
  confirmed: { es: 'Confirmada', en: 'Confirmed', de: 'Bestätigt' },
  cancelled: { es: 'Cancelada', en: 'Cancelled', de: 'Abgesagt' },
  done: { es: 'Realizada', en: 'Completed', de: 'Abgeschlossen' },
};
// Consultations are held in Spanish, English or German; the client picks one when booking.
const CALL_LANGS = { __proto__: null,
  es: { es: 'Español', en: 'Spanish', de: 'Spanisch', flag: '🇩🇴' },
  en: { es: 'Inglés', en: 'English', de: 'Englisch', flag: '🇺🇸' },
  de: { es: 'Alemán', en: 'German', de: 'Deutsch', flag: '🇩🇪' },
};
const MODES = { __proto__: null,
  video: { es: 'Videollamada', en: 'Video call', de: 'Videoanruf' },
  whatsapp: { es: 'Llamada por WhatsApp', en: 'WhatsApp call', de: 'WhatsApp-Anruf' },
  phone: { es: 'Llamada telefónica', en: 'Phone call', de: 'Telefonanruf' },
};

const EVENT_LABELS = {
  created: { es: 'Caso recibido', en: 'Case received', de: 'Fall eingegangen' },
  price: { es: 'Precio publicado aplicado', en: 'Published price applied', de: 'Veröffentlichter Preis angewendet' },
  service: { es: 'Servicio ajustado por la firma', en: 'Service set by the firm', de: 'Leistung von der Kanzlei angepasst' },
  quote: { es: 'Honorarios enviados por la firma', en: 'Fee sent by the firm', de: 'Honorar von der Kanzlei mitgeteilt' },
  pay_full: { es: 'El cliente prefiere pagar todo al empezar', en: 'The client prefers to pay it all to start', de: 'Der Mandant zahlt lieber alles zum Start' },
  pay_half: { es: 'El cliente prefiere pagar la mitad para empezar', en: 'The client prefers to pay half to start', de: 'Der Mandant zahlt lieber die Hälfte zum Start' },
  accepted: { es: 'Contratación confirmada por el cliente', en: 'Engagement confirmed by the client', de: 'Beauftragung vom Mandanten bestätigt' },
  payment_reported: { es: 'Pago reportado por el cliente', en: 'Payment reported by the client', de: 'Zahlung vom Mandanten gemeldet' },
  paid: { es: 'Pago confirmado', en: 'Payment confirmed', de: 'Zahlung bestätigt' },
  step_done: { es: 'Paso cumplido', en: 'Step done', de: 'Schritt erledigt' },
  unpaid: { es: 'Confirmación de pago retirada', en: 'Payment confirmation withdrawn', de: 'Zahlungsbestätigung zurückgenommen' },
  balance_reported: { es: 'Pago del saldo reportado por el cliente', en: 'Balance payment reported by the client', de: 'Restzahlung vom Mandanten gemeldet' },
  recovered: { es: 'Monto recuperado anotado y saldo calculado', en: 'Amount recovered recorded and balance worked out', de: 'Beigetriebene Summe erfasst und Restbetrag berechnet' },
  balance_paid: { es: 'Saldo confirmado: honorarios pagados por completo', en: 'Balance confirmed: fee paid in full', de: 'Restbetrag bestätigt: Honorar vollständig bezahlt' },
  balance_unpaid: { es: 'Confirmación del saldo retirada', en: 'Balance confirmation withdrawn', de: 'Bestätigung des Restbetrags zurückgenommen' },
  shared: { es: 'Documento nuevo de la firma', en: 'New document from the firm', de: 'Neues Dokument von der Kanzlei' },
  withdrawn: { es: 'Documento retirado por la firma', en: 'Document withdrawn by the firm', de: 'Dokument von der Kanzlei zurückgezogen' },
  client_removed: { es: 'Documento quitado por el cliente', en: 'Document removed by the client', de: 'Dokument vom Mandanten entfernt' },
  restored: { es: 'Documento restaurado por la firma', en: 'Document restored by the firm', de: 'Dokument von der Kanzlei wiederhergestellt' },
  signed: { es: 'Documento firmado por el cliente', en: 'Document signed by the client', de: 'Dokument vom Mandanten unterschrieben' },
  video_call: { es: 'Videollamada iniciada por la firma', en: 'Video call started by the firm', de: 'Videoanruf von der Kanzlei gestartet' },
  outside_filed: { es: 'Trámite presentado', en: 'Filed with an office', de: 'Bei einer Behörde eingereicht' },
  outside_back: { es: 'Respuesta de la oficina recibida', en: 'Reply from the office received', de: 'Antwort der Behörde erhalten' },
  date_added: { es: 'Nueva fecha en el caso', en: 'New date on the case', de: 'Neuer Termin im Fall' },
  date_cancelled: { es: 'Fecha cancelada', en: 'Date cancelled', de: 'Termin abgesagt' },
  doc_request_removed: { es: 'Documento quitado de la lista', en: 'Document removed from the list', de: 'Dokument von der Liste entfernt' },
  share_added: { es: 'Acceso dado a una persona de confianza', en: 'Access given to a trusted person', de: 'Zugang für eine Vertrauensperson erteilt' },
  share_removed: { es: 'Acceso quitado a una persona de confianza', en: 'Access removed from a trusted person', de: 'Zugang einer Vertrauensperson entfernt' },
  share_uploaded: { es: 'Documento subido por una persona autorizada', en: 'Document uploaded by an authorised person', de: 'Dokument von einer berechtigten Person hochgeladen' },
  renewal_added: { es: 'Fecha de renovación anotada', en: 'Renewal date noted', de: 'Verlängerungsdatum vermerkt' },
  renewal_cancelled: { es: 'Renovación quitada', en: 'Renewal removed', de: 'Verlängerung entfernt' },
  renewal_started: { es: 'Renovación empezada por el cliente', en: 'Renewal started by the client', de: 'Verlängerung vom Mandanten begonnen' },
  video_call_end: { es: 'Videollamada terminada', en: 'Video call ended', de: 'Videoanruf beendet' },
};

// Template helpers bound to the request language.
function helpers(lang) {
  // tr('es', 'en', 'de'): a German text not written yet shows the English one
  const tr = (es, en, de) => i18n.pick(lang, es, en, de);
  const L = (obj) => i18n.pickObj(lang, obj);
  const num = (n) => i18n.numberFormat('en-US', Number.isInteger(Number(n)) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n); // RD$1,258.90, never RD$1,258.9
  return {
    tr,
    L,
    // "su abogada" / "su abogado" as the client's lawyer chose in the Despacho; both when not chosen yet (post-hire text only)
    lawyerWord: (title) =>
      title === 'abogada' ? tr('su abogada', 'your lawyer', 'Ihre Anwältin') : title === 'abogado' ? tr('su abogado', 'your lawyer', 'Ihr Anwalt')
        : tr('su abogada o abogado', 'your lawyer', 'Ihre Anwältin oder Ihr Anwalt'),
    money: (amount, currency) => (currency === 'USD' ? 'US$' : 'RD$') + num(amount),
    price: (p) => (p && p.n ? `${p.n}% ${L(p.of)}` : p ? `RD$${num(p.dop)} · US$${num(p.usd)}` : tr('Le orientamos', 'We will guide you', 'Wir beraten Sie')),
    fmtDate: (iso) => i18n.dateFormat(locale(lang), { dateStyle: 'medium', timeZone: firm.timezone }).format(new Date(iso)),
    fmtDateTime: (iso) =>
      i18n.dateFormat(locale(lang), { dateStyle: 'medium', timeStyle: 'short', timeZone: firm.timezone }).format(new Date(iso)),
    fmtTime: (iso) => i18n.dateFormat(locale(lang), { timeStyle: 'short', timeZone: firm.timezone }).format(new Date(iso)),
    // "14:30" as people here say it ("2:30 p. m."); German keeps 24 hours
    clock: (hm) => clock(hm, lang),
    fmtDay: (ymd) =>
      i18n.dateFormat(locale(lang), { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(
        new Date(ymd + 'T12:00:00Z')
      ),
    statusLabel: (s) => L(STATUSES[s]) || s,
    consultStatus: (s) => L(CONSULT_STATUSES[s]) || s,
    modeLabel: (m) => L(MODES[m]) || m,
    CALL_LANGS,
    callLang: (l) => (CALL_LANGS[l] ? CALL_LANGS[l].flag + ' ' + L(CALL_LANGS[l]) : ''),
    stepIndex: (s) => STEPS.indexOf(s === 'waiting_client' ? 'in_progress' : s === 'reviewing' ? 'received' : s),
    eventLabel: (e) => {
      if (e.kind === 'status') return L(STATUSES[e.status]) || e.status;
      if (e.kind === 'note') return tr('Actualización', 'Update', 'Neuigkeit');
      return L(EVENT_LABELS[e.kind]) || e.kind;
    },
    fileSize: (b) => (b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'),
    STATUSES,
    STEPS,
    MODES,
    waNumber,
  };
}

// Read an amount the way people type it: "50,000", "50.000", "RD$ 50 000", "1,250.50". NaN when unclear.
function parseAmount(v) {
  let raw = String(v || '').replace(/(rd|us)?\$|dop|usd|\s/gi, '');
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(raw)) raw = raw.replace(/\./g, '').replace(',', '.');
  else raw = raw.replace(/,/g, '');
  return /^\d+(\.\d+)?$/.test(raw) ? Number(raw) : NaN;
}

// The number for a wa.me link, which needs the country code: a Dominican or US number of 10 digits gets its 1.
// null when there is no usable number. Shared by every WhatsApp button.
function waNumber(phone) {
  const raw = String(phone || '').trim(), d = raw.replace(/\D/g, '').replace(/^00/, '');
  if (d.length < 10) return null;
  return d.length === 10 && (!raw.startsWith('+') || /^8[024]9/.test(d)) ? '1' + d : d;
}

module.exports = { waNumber, parseAmount, helpers, STATUSES, STEPS, MODES, CALL_LANGS, CONSULT_STATUSES };
