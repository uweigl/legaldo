// Contratos y cobros: what the State and third parties charge on top of the fee (see README.md here).
// Left out on purpose (no sourced amount yet): services that need a process server (alguacil) or court, whose cost
// has no current official tariff (cobro, acto-alguacil, cartera-cobros, factoring, fiador, terminacion-contrato);
// notarial acts whose notary fee follows the Ley 140-15 scale by amount, not confirmed (pagare, reconocimiento-deuda);
// registrations whose fee we could not confirm (garantia-mobiliaria, sorteos, inversion-startup, plan-acciones-empleados,
// carta-saldo, salida-socios, punto-comercial).
const b = (es, en) => ({ es, en });
const C = '2026-12';

const SRC = {
  notary: { t: 'Ley 140-15 del Notariado, art. 66: legalización de firmas', u: 'https://poderjudicial.gob.do/wp-content/uploads/2021/06/LEY_ley_notariado.pdf' },
  pgr: { t: 'elDinero: tarifa oficial del permiso de salida de menor, legalización de la PGR (RD$700)', u: 'https://eldinero.com.do/375507/migracion-inicia-servicio-regular-del-permiso-de-salida-de-menor-100-digital/' },
  apostille: { t: 'HCCH: autoridad competente de la República Dominicana (MIREX), tasa de apostilla', u: 'https://www.hcch.net/es/states/authorities/details3/?aid=810' },
  traspaso: { t: 'DGII: traspaso de vehículos de motor y motocicletas', u: 'https://www.dgii.gov.do/servicios/Documents/Veh%C3%ADculos%20de%20motor/TRA-VHM-VehiculosMotor-Traspaso-VHM-Motocicletas.pdf' },
  dgiiCert: { t: 'DGII: instructivo de certificaciones por la Oficina Virtual', u: 'https://dgii.gov.do/publicacionesOficiales/bibliotecaVirtual/contribuyentes/oficinaVirtual/Documents/Instructivo%20solicitud%20de%20certificaciones%20a%20trav%C3%A9s%20de%20la%20OFV.pdf' },
};
const ABROAD = b('si el documento se va a usar en otro país', 'if the document will be used in another country');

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
  'convenios-donaciones': none(DRAFT),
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
      { what: b('Legalización de firma por notario (mínimo legal)', 'Notary signature certification (legal minimum)'), by: 'Notario', kind: 'third', dop: 2000, src: SRC.notary },
      { what: b('Legalización de la firma del notario', 'Certification of the notary’s signature'), by: 'Procuraduría General', kind: 'state', dop: 700, when: ABROAD, src: SRC.pgr },
      { what: b('Apostilla', 'Apostille'), by: 'MIREX', kind: 'state', dop: 620, when: ABROAD, src: SRC.apostille },
    ],
    note: b('RD$2,000 es el honorario mínimo que fija la Ley 140-15 para legalizar firmas en un documento sin valores; si la declaración envuelve montos, el notario cobra según la escala de la ley.',
      'RD$2,000 is the minimum fee Law 140-15 sets to certify signatures on a document with no amounts; if the declaration involves amounts, the notary charges under the law’s scale.'),
  },
  vehiculo: {
    checked: C,
    items: [
      { what: b('Impuesto de traspaso', 'Transfer tax'), by: 'DGII', kind: 'state', pct: 2, of: b('el valor del vehículo según la tabla de la DGII', 'the vehicle value in the DGII table'), src: SRC.traspaso },
      { what: b('Impresión de la nueva matrícula', 'Printing the new registration'), by: 'DGII', kind: 'state', dop: 100, src: SRC.traspaso },
      { what: b('Traspaso anterior que nunca se hizo', 'Earlier transfer that was never done'), by: 'DGII', kind: 'state', pct: 2, of: b('el valor del vehículo según la tabla de la DGII', 'the vehicle value in the DGII table'), when: b('si el vendedor nunca traspasó el vehículo a su nombre', 'if the seller never put the vehicle in their own name'), src: SRC.traspaso },
    ],
    note: b('El notario que legaliza las firmas del contrato de venta cobra aparte según la escala de la Ley 140-15, que depende del precio; se lo decimos antes de firmar.',
      'The notary who certifies the signatures on the sale contract charges separately under the Law 140-15 scale, which depends on the price; we tell you before signing.'),
  },
  'compra-vehiculo-verificacion': {
    checked: C,
    items: [
      { what: b('Certificación de la DGII (propiedad u oposiciones)', 'DGII certificate (ownership or liens)'), by: 'DGII', kind: 'state', dop: 300, per: b('por certificación', 'per certificate'), src: SRC.dgiiCert },
    ],
    note: b('La consulta de placa y de multas en línea es gratis; la certificación se pide solo si quiere el documento oficial.', 'Checking the plate and fines online is free; the certificate is only requested if you want the official document.'),
  },
};
