// Family law: what the State and third parties charge on top of the firm's fee (see README.md here).
// Services whose costs we could not source (court cases with alguacil fees, newspaper publications, DNA tests…)
// are left out on purpose and keep the general note.
const b = (es, en) => ({ es, en });

const SRC = {
  jce: { t: 'JCE, Servicios y requisitos del Registro Civil (Resolución 9-2025, mod. 14-2025)', u: 'https://jce.gob.do/Servicios-y-Requisitos-Registro-Civil' },
  jceTasas: { t: 'JCE, Tasas por servicios prestados (Dirección Nacional de Registro del Estado Civil)', u: 'https://jce.gob.do/portals/0/TasasServiciosPrestados.pdf' },
  mirex: { t: 'MIREX, Apostillas y legalizaciones (guía de usuario)', u: 'https://servicios360.mirex.gob.do/apostillas-legalizaciones/' },
  notario: { t: 'Ley 140-15 del Notariado, art. 66 (tarifa mínima de honorarios)', u: 'https://poderjudicial.gob.do/wp-content/uploads/2021/06/LEY_ley_notariado.pdf' },
  psm: { t: 'Listín Diario (ago. 2026), tarifa oficial de la DGM del permiso de salida de menor digital', u: 'https://listindiario.com/economia/20260808/migracion-concluye-plan-piloto-permiso-salida-menores-100-digital_917193.html' },
};

const acta = { what: b('Acta del estado civil', 'Civil registry certificate'), by: 'JCE', kind: 'state', dop: 600, per: b('por acta', 'per certificate'), src: SRC.jce };
const apostilla = { what: b('Apostilla', 'Apostille'), by: 'MIREX', kind: 'state', dop: 620, per: b('por documento', 'per document'), when: b('si el documento se usará en otro país', 'if the document will be used in another country'), src: SRC.mirex };
const legalizacion = { what: b('Legalización de firmas ante notario (mínimo legal)', 'Notary legalization of signatures (legal minimum)'), by: 'Notario', kind: 'third', dop: 2000, per: b('por documento', 'per document'), src: SRC.notario };

const none = (es, en) => ({ checked: '2026-12', none: true, why: b(es, en) });

module.exports = {
  'actas-civil': {
    checked: '2026-12',
    items: [
      { what: b('Corrección administrativa del acta', 'Administrative correction of the record'), by: 'JCE', kind: 'state', dop: 0, when: b('si el error se corrige por vía administrativa', 'if the error is corrected administratively'), src: SRC.jceTasas },
      acta,
      apostilla,
    ],
    note: b('Si el error solo se corrige con una sentencia, los costos del tribunal se los indicamos antes de empezar.',
      'If the error can only be corrected by a court judgment, we tell you the court costs before we start.'),
  },

  'viaje-menor': {
    checked: '2026-12',
    items: [
      { what: b('Permiso de salida del menor', 'Minor exit permit'), by: 'Migración', kind: 'state', dop: 2000, src: SRC.psm },
      { what: b('Poder notarial electrónico', 'Electronic notarial power'), by: 'Colegio Dominicano de Notarios', kind: 'third', dop: 3000, src: SRC.psm },
      { what: b('Legalización del acto notarial', 'Legalization of the notarial act'), by: 'Procuraduría General de la República', kind: 'state', dop: 700, src: SRC.psm },
      { what: b('Certificación de filiación', 'Parentage certificate'), by: 'JCE', kind: 'state', dop: 600, src: SRC.psm },
    ],
    note: b('Es la tarifa del permiso 100 % digital de Migración (RD$6,300 en total). El permiso vale 90 días.',
      'This is Migración’s fully digital permit fee (RD$6,300 in total). The permit is valid for 90 days.'),
  },

  'declaracion-tardia': {
    checked: '2026-12',
    items: [
      { what: b('Declaración tardía de nacimiento', 'Late birth registration'), by: 'JCE', kind: 'state', dop: 0, src: SRC.jceTasas },
      acta,
    ],
  },

  'matrimonio-civil': {
    checked: '2026-12',
    items: [
      { what: b('Celebración del matrimonio', 'Marriage ceremony'), by: 'JCE', kind: 'state', dop: [7000, 25000], src: SRC.jce },
      acta,
    ],
    note: b('La tasa depende de dónde se casan y de la nacionalidad: RD$7,000 entre dominicanos en la oficialía; RD$15,000 fuera de ella; hasta RD$25,000 entre dos extranjeros no residentes.',
      'The fee depends on where you marry and on nationality: RD$7,000 between Dominicans at the registry office; RD$15,000 outside it; up to RD$25,000 between two non-resident foreigners.'),
  },

  'acuerdo-separacion': {
    checked: '2026-12',
    items: [legalizacion],
    note: b('La ley fija el mínimo; cada notario puede cobrar más.', 'The law sets the minimum; each notary may charge more.'),
  },

  violencia: none('Presentar la denuncia y pedir órdenes de protección ante el Ministerio Público no tiene costo.',
    'Filing the complaint and requesting protection orders from the Public Prosecutor has no cost.'),
  'defensa-violencia': none('La defensa en el proceso penal no tiene tasas del Estado.',
    'Defense in the criminal case has no state fees.'),
  'agresion-sexual': none('La denuncia, las medidas de protección y la representación de la víctima no tienen tasas del Estado.',
    'The complaint, protection measures and representing the victim have no state fees.'),
  'proteccion-menores': none('Las denuncias ante CONANI, la fiscalía y el tribunal de niños no tienen costo.',
    'Complaints to CONANI, the prosecutor and the children’s court have no cost.'),
  'adolescente-penal': none('La defensa ante la jurisdicción de niños y adolescentes no tiene tasas del Estado.',
    'Defense before the children and adolescents’ court has no state fees.'),
  'acoso-escolar': none('El reclamo al centro y al Ministerio de Educación no tiene costo.',
    'The complaint to the school and the Ministry of Education has no cost.'),
  gestacion: none('Es orientación legal: no hay pagos al Estado ni a terceros.',
    'This is legal guidance: there are no payments to the State or third parties.'),
  'residencia-mayores': none('Revisamos el contrato y hacemos los reclamos: no hay tasas del Estado ni costos de terceros.',
    'We review the contract and make the claims: there are no state fees or third-party costs.'),
  'dependientes-seguro': none('Los reclamos ante la ARS, la AFP, la TSS y la DIDA no tienen costo.',
    'Claims to the ARS, the AFP, the TSS and DIDA have no cost.'),
};
