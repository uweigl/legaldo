// What the State and third parties charge on top of the fee: consultations and support (see README.md here).
const b = (es, en, de) => (de ? { es, en, de } : { es, en });
const C = '2026-12';

const talk = b('Es una consulta o una revisión con un abogado. No hay tasas del Estado ni pagos a terceros.', 'It is a consultation or review with a lawyer. There are no state fees or third-party payments.', 'Es handelt sich um eine Beratung oder Prüfung durch einen Anwalt oder eine Anwältin. Es fallen keine staatlichen Gebühren und keine Zahlungen an Dritte an.');

module.exports = {
  'consulta-inicial': { checked: C, none: true, why: talk },
  'consulta-urgente': { checked: C, none: true, why: talk },
  'segunda-opinion': { checked: C, none: true, why: talk },
  'chequeo-legal': { checked: C, none: true, why: b('Revisamos su negocio y le entregamos un plan. No hay tasas del Estado; si el plan incluye registros o trámites, cada uno es un servicio con sus propias tasas publicadas.', 'We review your business and give you a plan. There are no state fees; if the plan includes filings, each is a service with its own published fees.', 'Wir prüfen Ihr Unternehmen und geben Ihnen einen Plan. Es fallen keine staatlichen Gebühren an; sieht der Plan Eintragungen oder Anmeldungen vor, ist jede davon eine eigene Leistung mit ihren eigenen veröffentlichten Gebühren.') },
  capacitaciones: { checked: C, none: true, why: b('Son talleres que imparte nuestro equipo. No hay tasas del Estado ni pagos a terceros.', 'These are workshops given by our team. There are no state fees or third-party payments.', 'Es sind Workshops, die unser Team durchführt. Es fallen keine staatlichen Gebühren und keine Zahlungen an Dritte an.') },
  'acompanamiento-firma': { checked: C, none: true, why: b('El acompañamiento no tiene tasas del Estado. Si el acto que usted firma tiene sus propios costos (notario, impuestos), esos son de esa operación y se los explicamos antes de firmar.', 'Being with you has no state fees. If the deal you sign has its own costs (notary, taxes), those belong to that deal and we explain them before you sign.', 'Die Begleitung selbst kostet keine staatlichen Gebühren. Hat das Geschäft, das Sie unterschreiben, eigene Kosten (Notar, Steuern), gehören diese zu diesem Geschäft; wir erklären sie Ihnen vor der Unterschrift.') },
};
