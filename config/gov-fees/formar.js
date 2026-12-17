// What the State and third parties charge on top of the fee: starting a business (see README.md here).
const b = (es, en) => ({ es, en });
const C = '2026-12';

const SRC = {
  nombre: { t: 'ONAPI, Registro de Nombre Comercial (tasas 2023)', u: 'https://onapi.gob.do/index.php/servicios/signos-distintivos/nombres-comerciales/registro-de-nombre-comercial-2023' },
  dgii1: { t: 'DGII, calculadora del impuesto de Constitución de Compañías (Ley 173-07)', u: 'https://dgii.gov.do/herramientas/calculadoras/Paginas/Constitucion-de-Companias.aspx' },
  camara: { t: 'Cámara de Comercio y Producción de Santo Domingo, tarifario del Registro Mercantil', u: 'https://www.camarasantodomingo.do/assets/documents/tarifario-registro-mercantil-2024.pdf' },
  rncPf: { t: 'DGII, ficha del trámite: inscripción en el RNC de personas físicas (gratuito)', u: 'https://dgii.gov.do/servicios/Documents/RNC/TRA-RNC-Incorporacion-RNC-Pers-Fisicas.pdf' },
  rnc: { t: 'DGII, catálogo de servicios del RNC', u: 'https://dgii.gov.do/servicios/Catlogos%20completos/RNC.pdf' },
  pgr: { t: 'Procuraduría General de la República, tarifas de servicios (ASFL, Ley 122-05)', u: 'https://portal.servicios.pgr.gob.do/RequisitosTarifas/Tarifas' },
};

const nombre = { what: b('Registro del nombre comercial', 'Trade name registration'), by: 'ONAPI', kind: 'state', dop: 4755, src: SRC.nombre };
const impuesto = {
  what: b('Impuesto de constitución de compañías', 'Company formation tax'), by: 'DGII', kind: 'state',
  pct: 1, of: b('su capital social autorizado', 'its authorized share capital'), min: 1000,
  when: b('si la sociedad se constituye en 2026; desde 2027 este impuesto queda eliminado (Ley 30-26)', 'if the company is formed in 2026; from 2027 this tax is abolished (Law 30-26)'),
  src: SRC.dgii1,
};
// Registro Mercantil: the Chamber charges by share capital bracket
const rm = (dop, es, en) => ({ what: b('Registro Mercantil', 'Mercantile Registry'), by: 'Cámara de Comercio', kind: 'state', dop, when: b(es, en), src: SRC.camara });
const registro = [
  rm(2500, 'capital de hasta RD$100,000', 'share capital up to RD$100,000'),
  rm(5000, 'capital de RD$100,001 a RD$500,000', 'share capital of RD$100,001 to RD$500,000'),
  rm(8000, 'capital de RD$500,001 a RD$1,000,000', 'share capital of RD$500,001 to RD$1,000,000'),
  rm(14500, 'capital de RD$1,000,001 a RD$5,000,000', 'share capital of RD$1,000,001 to RD$5,000,000'),
];
const rmNote = b('El Registro Mercantil se cobra según el capital y se renueva cada dos años. Por encima de RD$5 millones de capital, la tarifa sube según la tabla de la Cámara. La inscripción en el RNC de la DGII es gratuita.',
  'The Mercantile Registry is charged by share capital and is renewed every two years. Above RD$5 million of capital, the fee rises per the Chamber’s table. Registering with the DGII (RNC) is free.');

const company = { checked: C, items: [nombre, impuesto, ...registro], note: rmNote };

module.exports = {
  srl: company,
  sas: { checked: C, items: [nombre, impuesto, ...registro.slice(3)],
    note: b('Una SAS necesita al menos RD$3 millones de capital autorizado, así que el impuesto de constitución es de al menos RD$30,000 si se constituye en 2026. El Registro Mercantil se cobra según el capital y sube por encima de RD$5 millones. La inscripción en el RNC es gratuita.',
      'An SAS needs at least RD$3 million of authorized capital, so the formation tax is at least RD$30,000 if formed in 2026. The Mercantile Registry is charged by capital and rises above RD$5 million. Registering with the DGII (RNC) is free.') },
  eirl: { checked: C, items: [nombre, ...registro],
    note: b('La EIRL no paga el impuesto de constitución de la DGII. El Registro Mercantil se cobra según el capital y se renueva cada dos años. La inscripción en el RNC es gratuita.',
      'An EIRL does not pay the DGII formation tax. The Mercantile Registry is charged by capital and renewed every two years. Registering with the DGII (RNC) is free.') },
  'holding-familiar': company,
  'sociedad-profesional': company,
  asfl: { checked: C, items: [
    nombre,
    { what: b('Incorporación de la asociación', 'Incorporation of the association'), by: 'Procuraduría General', kind: 'state', dop: 2500, src: SRC.pgr },
  ], note: b('La inscripción en el RNC es gratuita.', 'Registering with the DGII (RNC) is free.') },
  'ong-extranjera': { checked: C, items: [
    { what: b('Autorización para operar una asociación extranjera', 'Authorization for a foreign association to operate'), by: 'Procuraduría General', kind: 'state', dop: 2500, src: SRC.pgr },
  ], note: b('Los documentos del exterior deben venir apostillados y, si no están en español, traducidos; esos costos dependen del país y del traductor.', 'Documents from abroad must be apostilled and, if not in Spanish, translated; those costs depend on the country and the translator.') },
  'nombre-comercial': { checked: C, items: [nombre], note: b('El registro dura diez años y se puede renovar.', 'Registration lasts ten years and can be renewed.') },
  'persona-fisica': { checked: C, items: [
    { what: b('Inscripción en el RNC', 'Registration with the DGII (RNC)'), by: 'DGII', kind: 'state', dop: 0, src: SRC.rncPf },
  ], note: b('Registrar un nombre comercial en ONAPI es opcional y cuesta RD$4,755.', 'Registering a trade name at ONAPI is optional and costs RD$4,755.') },
  rnc: { checked: C, items: [
    { what: b('Inscripción de la empresa en el RNC', 'Registering the company with the DGII (RNC)'), by: 'DGII', kind: 'state', dop: 0, src: SRC.rnc },
  ] },
  'regimen-simplificado': { checked: C, none: true, why: b('La DGII no cobra por solicitar el ingreso al Régimen Simplificado de Tributación.', 'The DGII does not charge to apply for the Simplified Tax Regime.') },
  'acuerdo-socios': { checked: C, none: true, why: b('Es un contrato privado entre los socios; no hay que registrarlo ni pagar tasas al Estado.', 'It is a private contract between the partners; it need not be filed and pays no state fees.') },
  sucursal: { checked: C, items: registro, note: b('La sociedad extranjera no paga el impuesto de constitución de la DGII. La Cámara cobra según su capital, convertido a pesos; por encima de RD$5 millones la tarifa sube según su tabla. Los documentos del exterior deben venir apostillados y traducidos si no están en español; ese costo depende del país y del traductor. La inscripción en el RNC es gratuita.',
    'A foreign company does not pay the DGII formation tax. The Chamber charges by its capital, converted to pesos; above RD$5 million the fee rises per its table. Documents from abroad must be apostilled and translated if not in Spanish; that cost depends on the country and the translator. Registering with the DGII (RNC) is free.') },
};
