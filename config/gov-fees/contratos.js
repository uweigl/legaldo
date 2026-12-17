// Contratos y cobros: what the State and third parties charge on top of the fee (see README.md here).
// Verified 2026-12 against the official texts: Ley 140-15 art. 66 (poderjudicial.gob.do) and the DGII documents.
// Left out on purpose (no sourced amount yet): services that need a process server (alguacil) or court, whose cost
// has no current official tariff (cobro, acto-alguacil, cartera-cobros, factoring, fiador, terminacion-contrato);
// registrations whose fee we could not confirm (garantia-mobiliaria, sorteos, inversion-startup, plan-acciones-empleados,
// carta-saldo, salida-socios, punto-comercial); convenios-donaciones (a donation may carry a tax: a lawyer confirms).
// The PGR legalisation and the MIREX apostille were removed: their official pages (pgr.gob.do, servicios360.mirex.gob.do)
// could not be opened to confirm the amount.
const b = (es, en) => ({ es, en });
const C = '2026-12';

const SRC = {
  notary: { t: 'Ley 140-15 del Notariado, art. 66: tarifa de honorarios de los notarios', u: 'https://poderjudicial.gob.do/wp-content/uploads/2021/06/LEY_ley_notariado.pdf' },
  traspaso: { t: 'DGII: requisitos y costo del traspaso de vehículos de motor y motocicletas', u: 'https://dgii.gov.do/servicios/Documents/Veh%C3%ADculos%20de%20motor/TRA-VHM-VehiculosMotor-Traspaso-VHM-Motocicletas.pdf' },
  dgiiCert: { t: 'DGII: instructivo de certificaciones por la Oficina Virtual (RD$300 cada una)', u: 'https://dgii.gov.do/publicacionesOficiales/bibliotecaVirtual/contribuyentes/oficinaVirtual/Documents/Instructivo%20solicitud%20de%20certificaciones%20a%20trav%C3%A9s%20de%20la%20OFV.pdf' },
};
const SCALE = b('El notario cobra por la escala de la Ley 140-15 según el monto: RD$3,000 hasta RD$100,000; RD$5,000 hasta RD$200,000; RD$10,000 hasta RD$500,000; RD$20,000 hasta RD$1.5 millones; RD$25,000 hasta RD$3 millones; RD$30,000 hasta RD$5 millones; RD$40,000 hasta RD$10 millones, y sigue subiendo por tramos. Se lo decimos exacto antes de firmar.',
  'The notary charges on the Law 140-15 scale by amount: RD$3,000 up to RD$100,000; RD$5,000 up to RD$200,000; RD$10,000 up to RD$500,000; RD$20,000 up to RD$1.5 million; RD$25,000 up to RD$3 million; RD$30,000 up to RD$5 million; RD$40,000 up to RD$10 million, and it keeps rising by bands. We tell you the exact figure before signing.');
const NOTARY_SCALE = (what, per) => ({ what, by: 'Notario', kind: 'third', dop: [3000, 40000], per, src: SRC.notary });

const DRAFT = b('Es redacción, revisión o negociación de un documento privado: no se registra ni paga tasas al Estado.', 'It is drafting, review or negotiation of a private document: it is not registered and pays no government fees.');
const DRAFT_NOTARY = b('Es un documento privado que no se registra. Si además quiere que un notario legalice las firmas, el notario cobra aparte según la Ley 140-15 y se lo decimos antes.',
  'It is a private document that is not registered. If you also want a notary to certify the signatures, the notary charges separately under Law 140-15 and we tell you first.');
const ADVICE = b('Es asesoría y negociación: no hay tasas del Estado ni pagos a terceros.', 'It is advice and negotiation: there are no government fees or third-party payments.');
const none = (why) => ({ checked: C, none: true, why });

module.exports = {
  contrato: none(DRAFT),
  laboral: none(DRAFT),
  confidencialidad: none(DRAFT),
  'terminos-web': none(DRAFT),
  'sociedad-jv': none(DRAFT),
  'politicas-empresa': none(DRAFT),
  'cartas-laborales': none(DRAFT),
  franquicia: none(DRAFT),
  construccion: none(DRAFT),
  'deportistas-artistas': none(DRAFT),
  'contrato-tecnologia': none(DRAFT),
  leasing: none(DRAFT),
  suministro: none(DRAFT),
  corretaje: none(DRAFT),
  eventos: none(DRAFT),
  'franquicia-expansion': none(DRAFT),
  'contratos-modelo': none(DRAFT),
  consignacion: none(DRAFT),
  outsourcing: none(DRAFT),
  'socio-inversionista': none(DRAFT),
  'negocio-digital-venta': none(DRAFT),
  'venta-bienes': none(DRAFT_NOTARY),
  'acuerdo-transaccional': none(DRAFT_NOTARY),
  'freelance-exterior': none(ADVICE),
  'seguros-contratos': none(ADVICE),
  'firma-digital': none(ADVICE),
  'revision-prestamo': none(ADVICE),
  'financiamiento-empresa': none(b('Es revisión y negociación con el banco; las comisiones y gastos del banco son parte del préstamo, no tasas del Estado.', 'It is review and negotiation with the bank; the bank’s commissions and costs are part of the loan, not government fees.')),
  'fianzas-garantias-bancarias': none(b('Es redacción y revisión; la comisión que cobra el banco o la aseguradora por emitir la garantía es parte de esa garantía, no una tasa del Estado.', 'It is drafting and review; the commission the bank or insurer charges to issue the guarantee is part of it, not a government fee.')),
  'rent-car': none(ADVICE),
  'contratos-estado': none(b('Los reclamos de pago a instituciones públicas se presentan por escrito y no tienen tasa.', 'Payment claims to public bodies are filed in writing and carry no fee.')),
  'ejecucion-contrato-estado': none(b('Las solicitudes de adenda, reajuste o recepción ante la institución contratante no tienen tasa.', 'Requests for amendments, price adjustments or acceptance to the contracting body carry no fee.')),

  'declaracion-jurada': {
    checked: C,
    items: [
      { what: b('Honorario del notario (mínimo legal)', 'Notary fee (legal minimum)'), by: 'Notario', kind: 'third', dop: 2000, src: SRC.notary },
    ],
    note: b('RD$2,000 es el mínimo que fija la Ley 140-15 para un acto o una legalización de firmas sin montos; si la declaración envuelve montos, el notario cobra según la escala de la ley. Si se va a usar en otro país, la legalización en la Procuraduría y la apostilla de MIREX se pagan aparte por documento y le confirmamos su tarifa vigente antes de pagar.',
      'RD$2,000 is the minimum Law 140-15 sets for an act or signature certification with no amounts; if the declaration involves amounts, the notary charges under the law’s scale. If it will be used abroad, the Attorney General’s legalisation and the MIREX apostille are paid separately per document and we confirm their current fee before you pay.'),
  },
  pagare: {
    checked: C,
    items: [NOTARY_SCALE(b('Honorario del notario por el pagaré o el préstamo', 'Notary fee for the promissory note or loan'), b('según el monto del préstamo', 'by the loan amount'))],
    note: SCALE,
  },
  'reconocimiento-deuda': {
    checked: C,
    items: [NOTARY_SCALE(b('Honorario del notario por el acto de reconocimiento de deuda', 'Notary fee for the debt acknowledgment'), b('según el monto de la deuda', 'by the amount owed'))],
    note: SCALE,
  },
  vehiculo: {
    checked: C,
    items: [
      { what: b('Impuesto de traspaso', 'Transfer tax'), by: 'DGII', kind: 'state', pct: 2, of: b('lo que vale el vehículo', 'the vehicle value'), src: SRC.traspaso },
      { what: b('Impresión de la nueva matrícula', 'Printing the new registration'), by: 'DGII', kind: 'state', dop: 100, src: SRC.traspaso },
      { what: b('Traspaso anterior que nunca se hizo', 'Earlier transfer that was never done'), by: 'DGII', kind: 'state', pct: 2, of: b('lo que vale el vehículo', 'the vehicle value'), when: b('si el vendedor nunca traspasó el vehículo a su nombre', 'if the seller never put the vehicle in their own name'), src: SRC.traspaso },
      NOTARY_SCALE(b('Legalización de las firmas del contrato de venta', 'Certifying the signatures on the sale contract'), b('según el precio', 'by the price')),
    ],
    note: SCALE,
  },
  'compra-vehiculo-verificacion': {
    checked: C,
    items: [
      { what: b('Certificación de la DGII (propiedad u oposiciones)', 'DGII certificate (ownership or liens)'), by: 'DGII', kind: 'state', dop: 300, per: b('por certificación', 'per certificate'), src: SRC.dgiiCert },
    ],
    note: b('La consulta de placa y de multas en línea es gratis; la certificación se pide solo si quiere el documento oficial.', 'Checking the plate and fines online is free; the certificate is only requested if you want the official document.'),
  },
};
