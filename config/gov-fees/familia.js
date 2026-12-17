// Family law: what the State and third parties charge on top of the firm's fee (see README.md here).
// Only amounts confirmed on an official page are here (verified 2026-12). Services whose costs could not be
// confirmed (court cases, alguacil, notary, apostille, the minor's exit permit, DNA tests…) are left out on
// purpose and keep the general note.
const b = (es, en) => ({ es, en });

const SRC = {
  jce: { t: 'JCE, Servicios y requisitos del Registro Civil', u: 'https://jce.gob.do/Servicios-y-Requisitos-Registro-Civil' },
};

const acta = { what: b('Acta del estado civil', 'Civil registry certificate'), by: 'JCE', kind: 'state', dop: 600, per: b('por acta', 'per certificate'), src: SRC.jce };

const none = (es, en) => ({ checked: '2026-12', none: true, why: b(es, en) });

module.exports = {
  'actas-civil': {
    checked: '2026-12',
    items: [acta],
    note: b('Si el error solo se corrige con una sentencia, hay además costos del tribunal que dependen del caso.',
      'If the error can only be corrected by a court judgment, there are also court costs that depend on the case.'),
  },

  'declaracion-tardia': {
    checked: '2026-12',
    items: [acta],
    note: b('La declaración fuera de plazo se ratifica con una sentencia del tribunal, con costos que dependen del caso.',
      'A late registration is ratified by a court judgment, with costs that depend on the case.'),
  },

  'matrimonio-civil': {
    checked: '2026-12',
    items: [
      { what: b('Celebración del matrimonio', 'Marriage ceremony'), by: 'JCE', kind: 'state', dop: [7000, 25000], src: SRC.jce },
      acta,
    ],
    note: b('La tasa depende de dónde se casan y de la nacionalidad: RD$7,000 entre dominicanos en la oficialía y RD$15,000 fuera de ella; hasta RD$25,000 entre dos extranjeros no residentes.',
      'The fee depends on where you marry and on nationality: RD$7,000 between Dominicans at the registry office and RD$15,000 outside it; up to RD$25,000 between two non-resident foreigners.'),
  },

  'dependientes-seguro': {
    checked: '2026-12',
    items: [{ ...acta, when: b('si necesita actas para probar el parentesco', 'if you need certificates to prove the relationship') }],
    note: b('Los reclamos ante la ARS, la AFP, la TSS y la DIDA no tienen costo.',
      'Claims to the ARS, the AFP, the TSS and DIDA have no cost.'),
  },

  violencia: none('Presentar la denuncia y pedir órdenes de protección ante el Ministerio Público no tiene costo.',
    'Filing the complaint and requesting protection orders from the Public Prosecutor has no cost.'),
  'agresion-sexual': none('La denuncia, las medidas de protección y la representación de la víctima no tienen tasas del Estado.',
    'The complaint, protection measures and representing the victim have no state fees.'),
  'proteccion-menores': none('Las denuncias ante CONANI, la fiscalía y el tribunal de niños no tienen costo.',
    'Complaints to CONANI, the prosecutor and the children’s court have no cost.'),
  'acoso-escolar': none('El reclamo al centro y al Ministerio de Educación no tiene costo.',
    'The complaint to the school and the Ministry of Education has no cost.'),
  gestacion: none('Es orientación legal: no hay pagos al Estado ni a terceros.',
    'This is legal guidance: there are no payments to the State or third parties.'),
  'residencia-mayores': none('Revisamos el contrato y hacemos los reclamos: no hay tasas del Estado ni costos de terceros.',
    'We review the contract and make the claims: there are no state fees or third-party costs.'),
};
