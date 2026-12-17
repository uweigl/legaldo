// What the State and third parties charge on top of the fee: starting a business (see README.md here).
// Verified 2026-12 against the official pages and PDFs linked in SRC.
const b = (es, en) => ({ es, en });
const C = '2026-12';

const SRC = {
  nombre: { t: 'ONAPI, Registro de Nombre Comercial', u: 'https://onapi.gob.do/index.php/servicios/signos-distintivos/nombres-comerciales/registro-de-nombre-comercial-2023' },
  dgii1: { t: 'DGII, calculadora del impuesto de Constitución de Compañías (Ley 173-07, art. 9)', u: 'https://www.dgii.gov.do/herramientas/calculadoras/Paginas/Constitucion-de-Companias.aspx' },
  camara: { t: 'Fedocámaras / Cámara de Comercio y Producción de Santo Domingo, Tarifario del Registro Mercantil (vigente desde el 1 de diciembre de 2022)', u: 'https://www.camarasantodomingo.do/assets/documents/tarifario-registro-mercantil-2024.pdf' },
  rncPf: { t: 'DGII, ficha del trámite: inscripción en el RNC de personas físicas (gratuito)', u: 'https://www.dgii.gov.do/servicios/Documents/RNC/TRA-RNC-Incorporacion-RNC-Pers-Fisicas.pdf' },
  rnc: { t: 'DGII, catálogo de servicios del RNC (inscripción gratuita; Ley 30-26, art. 58)', u: 'https://www.dgii.gov.do/servicios/Catlogos%20completos/RNC.pdf' },
  rst: { t: 'DGII, catálogo de servicios del Régimen Simplificado de Tributación', u: 'https://www.dgii.gov.do/servicios/Catlogos%20completos/RST.pdf' },
  notary: { t: 'Ley 140-15 del Notariado, art. 66, A.1: acto de valor indeterminado, RD$2,000 (texto publicado por la DGII)', u: 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/Otras%20Leyes%20de%20Inter%C3%A9s/140-15.pdf' },
};

const nombre = { what: b('Registro del nombre comercial', 'Trade name registration'), by: 'ONAPI', kind: 'state', dop: 4755, src: SRC.nombre };
const impuesto = {
  what: b('Impuesto de constitución de compañías', 'Company formation tax'), by: 'DGII', kind: 'state',
  pct: 1, of: b('su capital social autorizado', 'its authorized share capital'),
  when: b('si la sociedad se constituye en 2026; desde 2027 este impuesto queda derogado (Ley 30-26, art. 58)', 'if the company is formed in 2026; from 2027 this tax is repealed (Law 30-26, art. 58)'),
  src: SRC.dgii1,
};
// Registro Mercantil: the Chamber charges by share capital bracket
const rm = (dop, es, en) => ({ what: b('Registro Mercantil', 'Mercantile Registry'), by: 'Cámara de Comercio', kind: 'state', dop, when: b(es, en), src: SRC.camara });
const registro = [
  rm(2500, 'capital de hasta RD$100,000', 'share capital up to RD$100,000'),
  rm(5000, 'capital de RD$100,001 a RD$500,000', 'share capital of RD$100,001 to RD$500,000'),
  rm(8000, 'capital de RD$500,001 a RD$1,000,000', 'share capital of RD$500,001 to RD$1,000,000'),
  rm(14500, 'capital de RD$1,000,001 a RD$5,000,000', 'share capital of RD$1,000,001 to RD$5,000,000'),
  rm(23000, 'capital de RD$5,000,001 a RD$50,000,000', 'share capital of RD$5,000,001 to RD$50,000,000'),
];
const rmNote = b('El Registro Mercantil se cobra según el capital y se renueva cada dos años (Ley 3-02, art. 12); la renovación cuesta de RD$1,700 a RD$15,000 en estos mismos tramos. Por encima de RD$50 millones de capital, la tarifa sube según la tabla de la Cámara. La inscripción en el RNC de la DGII es gratuita.',
  'The Mercantile Registry is charged by share capital and is renewed every two years (Law 3-02, art. 12); renewal costs RD$1,700 to RD$15,000 in these same brackets. Above RD$50 million of capital, the fee rises per the Chamber’s table. Registering with the DGII (RNC) is free.');

const company = { checked: C, items: [nombre, impuesto, ...registro], note: rmNote };

module.exports = {
  srl: company,
  sas: { checked: C, items: [nombre, impuesto, ...registro.slice(3)],
    note: b('Una SAS necesita al menos RD$3 millones de capital autorizado, así que el impuesto de constitución es de al menos RD$30,000 si se constituye en 2026. El Registro Mercantil se cobra según el capital, sube por encima de RD$50 millones y se renueva cada dos años. La inscripción en el RNC es gratuita.',
      'An SAS needs at least RD$3 million of authorized capital, so the formation tax is at least RD$30,000 if formed in 2026. The Mercantile Registry is charged by capital, rises above RD$50 million and is renewed every two years. Registering with the DGII (RNC) is free.') },
  eirl: { checked: C, items: [nombre, ...registro],
    note: b('La EIRL no paga el impuesto de constitución de compañías (la DGII no lo exige para inscribirla). El Registro Mercantil se cobra según el capital y se renueva cada dos años. La inscripción en el RNC es gratuita.',
      'An EIRL does not pay the company formation tax (the DGII does not require it to register one). The Mercantile Registry is charged by capital and renewed every two years. Registering with the DGII (RNC) is free.') },
  'holding-familiar': company,
  'sociedad-profesional': company,
  'nombre-comercial': { checked: C, items: [nombre], note: b('El registro dura diez años y se puede renovar.', 'Registration lasts ten years and can be renewed.') },
  'persona-fisica': { checked: C, items: [
    { what: b('Inscripción en el RNC', 'Registration with the DGII (RNC)'), by: 'DGII', kind: 'state', dop: 0, src: SRC.rncPf },
  ], note: b('Es opcional registrar un nombre comercial en ONAPI (RD$4,755) y el Registro Mercantil de comerciante persona física en la Cámara de Comercio (RD$500).', 'Registering a trade name at ONAPI (RD$4,755) and a sole-trader Mercantile Registry entry at the Chamber of Commerce (RD$500) are optional.') },
  rnc: { checked: C, items: [
    { what: b('Inscripción de la empresa en el RNC', 'Registering the company with the DGII (RNC)'), by: 'DGII', kind: 'state', dop: 0, src: SRC.rnc },
  ] },
  'regimen-simplificado': { checked: C, items: [
    { what: b('Incorporación al Régimen Simplificado de Tributación', 'Joining the Simplified Tax Regime'), by: 'DGII', kind: 'state', dop: 0, src: SRC.rst },
  ] },
  'acuerdo-socios': { checked: C, none: true, why: b('Es un contrato privado entre los socios; no hay que registrarlo ni pagar tasas al Estado.', 'It is a private contract between the partners; it need not be filed and pays no state fees.') },
  sucursal: { checked: C, items: [
    ...registro,
    { what: b('Registro Mercantil de compañía extranjera sin capital', 'Mercantile Registry for a foreign company without capital'), by: 'Cámara de Comercio', kind: 'state', dop: 15000, when: b('si no se asigna capital a la sucursal', 'if no capital is assigned to the branch'), src: SRC.camara },
  ], note: b('La sociedad extranjera no paga el impuesto de constitución de la DGII. La Cámara cobra según el capital asignado, convertido a pesos; por encima de RD$50 millones la tarifa sube según su tabla. Los documentos del exterior deben venir apostillados y traducidos si no están en español; ese costo depende del país y del traductor. La inscripción en el RNC es gratuita.',
    'A foreign company does not pay the DGII formation tax. The Chamber charges by the capital assigned, converted to pesos; above RD$50 million the fee rises per its table. Documents from abroad must be apostilled and translated if not in Spanish; that cost depends on the country and the translator. Registering with the DGII (RNC) is free.') },
  'formalizacion-negocio': { checked: C, items: [
    { what: b('Inscripción en el RNC', 'Registration with the DGII (RNC)'), by: 'DGII', kind: 'state', dop: 0, src: SRC.rncPf },
    { what: b('Registro Mercantil de comerciante persona física', 'Sole-trader Mercantile Registry entry'), by: 'Cámara de Comercio', kind: 'state', dop: 500, when: b('si se inscribe como comerciante', 'if you register as a trader'), src: SRC.camara },
    { ...nombre, when: b('si registra el nombre de su negocio', 'if you register your business name') },
  ], note: b('Si el negocio pasa a ser una empresa (SRL o EIRL), se pagan las tasas de constitución publicadas en ese servicio. Los permisos del ayuntamiento, de Salud Pública u otros que exija su actividad los cobra cada institución según su propia tarifa; se los decimos antes de pagar.',
    'If the business becomes a company (SRL or EIRL), the formation fees published on that service apply. Permits from the town hall, Public Health or others your activity needs are charged by each institution at its own rate; we tell you before you pay.') },
  consorcio: { checked: C, items: [
    { what: b('Honorario del notario por el acuerdo de consorcio (mínimo legal)', 'Notary fee for the consortium agreement (legal minimum)'), by: 'Notario', kind: 'third', dop: 2000, src: SRC.notary },
  ], note: b('RD$2,000 es el mínimo de la Ley 140-15 para un acto de valor indeterminado; si el acuerdo fija montos, el notario cobra según la escala de esa ley. Si la licitación pide certificaciones de la DGII o del Registro Mercantil de cada empresa, cada una cuesta RD$300 (DGII) o RD$1,000 (Cámara).',
    'RD$2,000 is the Law 140-15 minimum for an act of undetermined value; if the agreement sets amounts, the notary charges by that law’s scale. If the tender asks for DGII or Mercantile Registry certificates for each company, each costs RD$300 (DGII) or RD$1,000 (Chamber).') },
};
