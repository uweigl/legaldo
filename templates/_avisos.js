// What the law asks beyond the paper itself, shown on the form and beside the finished document.
// One entry per template id: { law, art, text }. `law` is a file of config/leyes (never a repealed one: a test
// checks), `art` an article of the official text we host. Read there on 2026-12-23. General information, not advice.
const { b } = require('./_categories');

const LEASE = 'ley-85-25-alquileres', WORK = 'ley-16-92-codigo-de-trabajo';
const DEPOSIT = b(
  'En una vivienda, el depósito no puede pasar de dos meses de alquiler.',
  'For a home, the deposit cannot be more than two months’ rent.',
  'Bei einer Wohnung darf die Kaution höchstens zwei Monatsmieten betragen.');
const DEMAND = b(
  'Para poder demandar, la ley pide una intimación previa con un plazo de no más de diez días calendario.',
  'Before suing, the law asks for a prior formal demand that gives no more than ten calendar days.',
  'Vor einer Klage verlangt das Gesetz eine förmliche Aufforderung mit einer Frist von höchstens zehn Kalendertagen.');

module.exports = {
  'alquiler-vivienda': { law: LEASE, art: 13, text: DEPOSIT },
  'aviso-no-renovacion': { law: LEASE, art: 31, text: b(
    'Esta carta deja constancia, pero si usted es el propietario y quiere poder demandar la entrega, el aviso debe ir por acto de alguacil: al menos 90 días calendario antes del vencimiento en una vivienda (180 en un local comercial, artículo 42).',
    'This letter keeps a record, but if you are the landlord and want to be able to sue for the property, the notice must be served by a bailiff (acto de alguacil): at least 90 calendar days before the lease ends for a home (180 for business premises, article 42).',
    'Dieses Schreiben dient als Nachweis. Wenn Sie aber Vermieter sind und auf Herausgabe klagen können möchten, muss die Mitteilung durch einen Gerichtsvollzieher (acto de alguacil) zugestellt werden: mindestens 90 Kalendertage vor Vertragsende bei einer Wohnung (180 bei Geschäftsräumen, Artikel 42).') },
  'intimacion-pago-alquiler': { law: LEASE, art: 30, text: DEMAND },
  'devolucion-deposito': { law: LEASE, art: 16, text: b(
    'Si retiene parte del depósito, comuníquelo por escrito en no más de cinco días calendario desde que recibió el inmueble, con los motivos y las pruebas (fotos, cotizaciones o presupuestos).',
    'If you keep part of the deposit, say so in writing within five calendar days of getting the property back, with the reasons and the evidence (photos, quotes or estimates).',
    'Wenn Sie einen Teil der Kaution einbehalten, teilen Sie es innerhalb von fünf Kalendertagen nach Rückgabe der Immobilie schriftlich mit, mit Gründen und Belegen (Fotos, Angebote oder Kostenvoranschläge).') },
  'carta-desahucio': { law: WORK, art: 77, text: b(
    'Dentro de las 48 horas siguientes, el desahucio también se comunica por carta al Departamento de Trabajo o a su oficina local. El preaviso mínimo va de 7 a 28 días según el tiempo trabajado (artículo 76).',
    'Within the next 48 hours, the termination must also be reported by letter to the Labour Department or its local office. The minimum notice runs from 7 to 28 days depending on the time worked (article 76).',
    'Innerhalb der folgenden 48 Stunden ist die Kündigung auch dem Departamento de Trabajo oder seiner örtlichen Stelle schriftlich mitzuteilen. Die Mindestkündigungsfrist beträgt je nach Beschäftigungsdauer 7 bis 28 Tage (Artikel 76).') },
  'carta-renuncia': { law: WORK, art: 76, text: b(
    'El trabajador también debe dar preaviso: 7 días si lleva de tres a seis meses, 14 si pasa de seis meses, 28 después de un año. Quien no lo da puede tener que pagarlo (artículo 79).',
    'An employee must give notice too: 7 days after three to six months, 14 after more than six months, 28 after a year. Whoever skips it may have to pay for it (article 79).',
    'Auch Arbeitnehmer müssen eine Kündigungsfrist einhalten: 7 Tage nach drei bis sechs Monaten, 14 nach mehr als sechs Monaten, 28 nach einem Jahr. Wer sie nicht einhält, muss sie unter Umständen bezahlen (Artikel 79).') },
  'contrato-trabajo-temporal': { law: WORK, art: 34, text: b(
    'Este contrato siempre va por escrito. Si el trabajo no justifica el plazo, la ley lo trata como contrato por tiempo indefinido (artículo 35).',
    'This contract must always be in writing. If the work does not justify the fixed term, the law treats it as a contract of indefinite length (article 35).',
    'Dieser Vertrag muss immer schriftlich geschlossen werden. Rechtfertigt die Arbeit die Befristung nicht, gilt er nach dem Gesetz als unbefristet (Artikel 35).') },
};
