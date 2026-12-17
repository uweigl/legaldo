const firm = require('../config/firm');
const i18n = require('./i18n');

const locale = i18n.locale;

const STATUSES = {
  received: { es: 'Recibido', en: 'Received' },
  reviewing: { es: 'En revisión', en: 'Under review' },
  quoted: { es: 'Listo para contratar', en: 'Ready to hire' },
  in_progress: { es: 'En proceso', en: 'In progress' },
  waiting_client: { es: 'Esperando por usted', en: 'Waiting on you' },
  completed: { es: 'Completado', en: 'Completed' },
  closed: { es: 'Cerrado', en: 'Closed' },
};
const STEPS = ['received', 'quoted', 'in_progress', 'completed'];

const CONSULT_STATUSES = {
  requested: { es: 'Por confirmar', en: 'Awaiting confirmation' },
  confirmed: { es: 'Confirmada', en: 'Confirmed' },
  cancelled: { es: 'Cancelada', en: 'Cancelled' },
  done: { es: 'Realizada', en: 'Completed' },
};
// Consultations are held in Spanish, English or German; the client picks one when booking.
const CALL_LANGS = {
  es: { es: 'Español', en: 'Spanish', de: 'Spanisch', flag: '🇩🇴' },
  en: { es: 'Inglés', en: 'English', de: 'Englisch', flag: '🇺🇸' },
  de: { es: 'Alemán', en: 'German', de: 'Deutsch', flag: '🇩🇪' },
};
const MODES = {
  video: { es: 'Videollamada', en: 'Video call' },
  whatsapp: { es: 'Llamada por WhatsApp', en: 'WhatsApp call' },
  phone: { es: 'Llamada telefónica', en: 'Phone call' },
};

const EVENT_LABELS = {
  created: { es: 'Caso recibido', en: 'Case received' },
  price: { es: 'Precio publicado aplicado', en: 'Published price applied' },
  quote: { es: 'Honorarios enviados por la firma', en: 'Fee sent by the firm' },
  accepted: { es: 'Contratación confirmada por el cliente', en: 'Engagement confirmed by the client' },
  payment_reported: { es: 'Pago reportado por el cliente', en: 'Payment reported by the client' },
  paid: { es: 'Pago confirmado', en: 'Payment confirmed' },
  unpaid: { es: 'Confirmación de pago retirada', en: 'Payment confirmation withdrawn' },
  balance_reported: { es: 'Pago del saldo reportado por el cliente', en: 'Balance payment reported by the client' },
  recovered: { es: 'Monto recuperado anotado y saldo calculado', en: 'Amount recovered recorded and balance worked out' },
  balance_paid: { es: 'Saldo confirmado: honorarios pagados por completo', en: 'Balance confirmed: fee paid in full' },
  balance_unpaid: { es: 'Confirmación del saldo retirada', en: 'Balance confirmation withdrawn' },
  shared: { es: 'Documento nuevo de la firma', en: 'New document from the firm' },
  withdrawn: { es: 'Documento retirado por la firma', en: 'Document withdrawn by the firm' },
  signed: { es: 'Documento firmado por el cliente', en: 'Document signed by the client' },
};

// Template helpers bound to the request language.
function helpers(lang) {
  // tr('es', 'en', 'de'): a German text not written yet shows the English one
  const tr = (es, en, de) => i18n.pick(lang, es, en, de);
  const L = (obj) => i18n.pickObj(lang, obj);
  const num = (n) => new Intl.NumberFormat('en-US').format(n);
  return {
    tr,
    L,
    money: (amount, currency) => (currency === 'USD' ? 'US$' : 'RD$') + num(amount),
    price: (p) => (p && p.n ? `${p.n}% ${L(p.of)}` : p ? `RD$${num(p.dop)} · US$${num(p.usd)}` : tr('Le orientamos', 'We will guide you')),
    fmtDate: (iso) => new Intl.DateTimeFormat(locale(lang), { dateStyle: 'medium', timeZone: firm.timezone }).format(new Date(iso)),
    fmtDateTime: (iso) =>
      new Intl.DateTimeFormat(locale(lang), { dateStyle: 'medium', timeStyle: 'short', timeZone: firm.timezone }).format(new Date(iso)),
    fmtTime: (iso) => new Intl.DateTimeFormat(locale(lang), { timeStyle: 'short', timeZone: firm.timezone }).format(new Date(iso)),
    fmtDay: (ymd) =>
      new Intl.DateTimeFormat(locale(lang), { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(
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
      if (e.kind === 'note') return tr('Actualización', 'Update');
      return L(EVENT_LABELS[e.kind]) || e.kind;
    },
    fileSize: (b) => (b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'),
    STATUSES,
    STEPS,
    MODES,
  };
}

// Read an amount the way people type it: "50,000", "50.000", "RD$ 50 000", "1,250.50". NaN when unclear.
function parseAmount(v) {
  let raw = String(v || '').replace(/(rd|us)?\$|dop|usd|\s/gi, '');
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(raw)) raw = raw.replace(/\./g, '').replace(',', '.');
  else raw = raw.replace(/,/g, '');
  return /^\d+(\.\d+)?$/.test(raw) ? Number(raw) : NaN;
}

module.exports = { parseAmount, helpers, STATUSES, STEPS, MODES, CALL_LANGS, CONSULT_STATUSES };
