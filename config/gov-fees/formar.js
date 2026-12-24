// What the State and third parties charge on top of the fee: starting a business (see README.md here).
// Verified 2026-12 against the official pages and PDFs linked in SRC.
// Every source linked here was opened again on 2026-12-23 and its amounts match.
const b = (es, en, de) => (de ? { es, en, de } : { es, en });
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

const nombre = { what: b('Registro del nombre comercial', 'Trade name registration', 'Eintragung des Handelsnamens'), by: 'ONAPI', kind: 'state', dop: 4755, src: SRC.nombre };
const impuesto = {
  what: b('Impuesto de constitución de compañías', 'Company formation tax', 'Steuer auf die Gesellschaftsgründung'), by: 'DGII', kind: 'state',
  pct: 1, of: b('su capital social autorizado', 'its authorized share capital', 'des genehmigten Gesellschaftskapitals'),
  when: b('si la sociedad se constituye en 2026; desde 2027 este impuesto queda derogado (Ley 30-26, art. 58)', 'if the company is formed in 2026; from 2027 this tax is repealed (Law 30-26, art. 58)', 'wenn die Gesellschaft 2026 gegründet wird; ab 2027 ist diese Steuer abgeschafft (Ley 30-26, Art. 58)'),
  until: '2026-12-31', src: SRC.dgii1,
};
// Registro Mercantil: the Chamber charges by share capital bracket
const rm = (dop, es, en, de) => ({ what: b('Registro Mercantil', 'Mercantile Registry', 'Registro Mercantil'), by: 'Cámara de Comercio', kind: 'state', dop, when: b(es, en, de), src: SRC.camara });
const registro = [
  rm(2500, 'capital de hasta RD$100,000', 'share capital up to RD$100,000', 'Gesellschaftskapital bis RD$100,000'),
  rm(5000, 'capital de RD$100,001 a RD$500,000', 'share capital of RD$100,001 to RD$500,000', 'Gesellschaftskapital von RD$100,001 bis RD$500,000'),
  rm(8000, 'capital de RD$500,001 a RD$1,000,000', 'share capital of RD$500,001 to RD$1,000,000', 'Gesellschaftskapital von RD$500,001 bis RD$1,000,000'),
  rm(14500, 'capital de RD$1,000,001 a RD$5,000,000', 'share capital of RD$1,000,001 to RD$5,000,000', 'Gesellschaftskapital von RD$1,000,001 bis RD$5,000,000'),
  rm(23000, 'capital de RD$5,000,001 a RD$50,000,000', 'share capital of RD$5,000,001 to RD$50,000,000', 'Gesellschaftskapital von RD$5,000,001 bis RD$50,000,000'),
];
const rmNote = b('El Registro Mercantil se cobra según el capital y se renueva cada dos años (Ley 3-02, art. 12); la renovación cuesta de RD$1,700 a RD$15,000 en estos mismos tramos. Por encima de RD$50 millones de capital, la tarifa sube según la tabla de la Cámara. La inscripción en el RNC de la DGII es gratuita.',
  'The Mercantile Registry is charged by share capital and is renewed every two years (Law 3-02, art. 12); renewal costs RD$1,700 to RD$15,000 in these same brackets. Above RD$50 million of capital, the fee rises per the Chamber’s table. Registering with the DGII (RNC) is free.', 'Das Registro Mercantil wird nach Gesellschaftskapital berechnet und alle zwei Jahre erneuert (Ley 3-02, Art. 12); die Erneuerung kostet in denselben Stufen RD$1,700 bis RD$15,000. Über RD$50 Millionen Kapital steigt die Gebühr nach der Tabelle der Handelskammer. Die Registrierung bei der DGII (RNC) ist kostenlos.');

const rncOrg = { what: b('Inscripción de la organización en el RNC', 'Registering the organisation with the DGII (RNC)', 'Registrierung der Organisation bei der DGII (RNC)'), by: 'DGII', kind: 'state', dop: 0, when: b('cuando la organización ya está incorporada', 'once the organisation is incorporated', 'sobald die Organisation eingetragen ist'), src: SRC.rnc };
const nombreOrg = { ...nombre, when: b('si registra el nombre en ONAPI', 'if you register the name at ONAPI', 'wenn Sie den Namen bei ONAPI eintragen') };
const ORG_NOTE = b('Lo que cobre la institución que aprueba la incorporación se paga aparte; se lo confirmamos antes de pagar.', 'Whatever the institution that approves the incorporation charges is paid separately; we confirm it before you pay.', 'Was die Behörde berechnet, die die Eintragung genehmigt, wird gesondert bezahlt; wir bestätigen es, bevor Sie zahlen.');
const company = { checked: C, items: [nombre, impuesto, ...registro], note: rmNote };

module.exports = {
  srl: company,
  sas: { checked: C, items: [nombre, impuesto, ...registro.slice(3)],
    note: b('Una SAS necesita al menos RD$3 millones de capital autorizado, así que el impuesto de constitución es de al menos RD$30,000 si se constituye en 2026. El Registro Mercantil se cobra según el capital, sube por encima de RD$50 millones y se renueva cada dos años. La inscripción en el RNC es gratuita.',
      'An SAS needs at least RD$3 million of authorized capital, so the formation tax is at least RD$30,000 if formed in 2026. The Mercantile Registry is charged by capital, rises above RD$50 million and is renewed every two years. Registering with the DGII (RNC) is free.', 'Eine SAS braucht mindestens RD$3 Millionen genehmigtes Kapital; die Gründungssteuer beträgt bei Gründung 2026 also mindestens RD$30,000. Das Registro Mercantil wird nach Kapital berechnet, steigt über RD$50 Millionen und wird alle zwei Jahre erneuert. Die Registrierung bei der DGII (RNC) ist kostenlos.') },
  eirl: { checked: C, items: [nombre, ...registro],
    note: b('La EIRL no paga el impuesto de constitución de compañías (la DGII no lo exige para inscribirla). El Registro Mercantil se cobra según el capital y se renueva cada dos años. La inscripción en el RNC es gratuita.',
      'An EIRL does not pay the company formation tax (the DGII does not require it to register one). The Mercantile Registry is charged by capital and renewed every two years. Registering with the DGII (RNC) is free.', 'Eine EIRL zahlt keine Gründungssteuer (die DGII verlangt sie für die Registrierung nicht). Das Registro Mercantil wird nach Kapital berechnet und alle zwei Jahre erneuert. Die Registrierung bei der DGII (RNC) ist kostenlos.') },
  'holding-familiar': company,
  'sociedad-profesional': company,
  'nombre-comercial': { checked: C, items: [nombre], note: b('El registro dura diez años y se puede renovar.', 'Registration lasts ten years and can be renewed.', 'Die Eintragung gilt zehn Jahre und kann verlängert werden.') },
  'persona-fisica': { checked: C, items: [
    { what: b('Inscripción en el RNC', 'Registration with the DGII (RNC)', 'Registrierung bei der DGII (RNC)'), by: 'DGII', kind: 'state', dop: 0, src: SRC.rncPf },
  ], note: b('Es opcional registrar un nombre comercial en ONAPI (RD$4,755) y el Registro Mercantil de comerciante persona física en la Cámara de Comercio (RD$500).', 'Registering a trade name at ONAPI (RD$4,755) and a sole-trader Mercantile Registry entry at the Chamber of Commerce (RD$500) are optional.', 'Die Eintragung eines Handelsnamens bei ONAPI (RD$4,755) und die Eintragung als Einzelkaufmann im Registro Mercantil der Handelskammer (RD$500) sind freiwillig.') },
  rnc: { checked: C, items: [
    { what: b('Inscripción de la empresa en el RNC', 'Registering the company with the DGII (RNC)', 'Registrierung der Gesellschaft bei der DGII (RNC)'), by: 'DGII', kind: 'state', dop: 0, src: SRC.rnc },
  ] },
  'regimen-simplificado': { checked: C, items: [
    { what: b('Incorporación al Régimen Simplificado de Tributación', 'Joining the Simplified Tax Regime', 'Beitritt zum vereinfachten Steuerregime (RST)'), by: 'DGII', kind: 'state', dop: 0, src: SRC.rst },
  ] },
  'acuerdo-socios': { checked: C, none: true, why: b('Es un contrato privado entre los socios; no hay que registrarlo ni pagar tasas al Estado.', 'It is a private contract between the partners; it need not be filed and pays no state fees.', 'Es ist ein privater Vertrag zwischen den Gesellschaftern; er muss nicht eingereicht werden und ist frei von staatlichen Gebühren.') },
  sucursal: { checked: C, items: [
    ...registro,
    { what: b('Registro Mercantil de compañía extranjera sin capital', 'Mercantile Registry for a foreign company without capital', 'Registro Mercantil für eine ausländische Gesellschaft ohne Kapital'), by: 'Cámara de Comercio', kind: 'state', dop: 15000, when: b('si no se asigna capital a la sucursal', 'if no capital is assigned to the branch', 'wenn der Niederlassung kein Kapital zugewiesen wird'), src: SRC.camara },
  ], note: b('La sociedad extranjera no paga el impuesto de constitución de la DGII. La Cámara cobra según el capital asignado, convertido a pesos; por encima de RD$50 millones la tarifa sube según su tabla. Los documentos del exterior deben venir apostillados y traducidos si no están en español; ese costo depende del país y del traductor. La inscripción en el RNC es gratuita.',
    'A foreign company does not pay the DGII formation tax. The Chamber charges by the capital assigned, converted to pesos; above RD$50 million the fee rises per its table. Documents from abroad must be apostilled and translated if not in Spanish; that cost depends on the country and the translator. Registering with the DGII (RNC) is free.', 'Eine ausländische Gesellschaft zahlt keine Gründungssteuer an die DGII. Die Handelskammer berechnet nach dem zugewiesenen, in Pesos umgerechneten Kapital; über RD$50 Millionen steigt die Gebühr nach ihrer Tabelle. Dokumente aus dem Ausland müssen apostilliert und, wenn sie nicht auf Spanisch sind, übersetzt sein; diese Kosten hängen vom Land und vom Übersetzer ab. Die Registrierung bei der DGII (RNC) ist kostenlos.') },
  'formalizacion-negocio': { checked: C, items: [
    { what: b('Inscripción en el RNC', 'Registration with the DGII (RNC)', 'Registrierung bei der DGII (RNC)'), by: 'DGII', kind: 'state', dop: 0, src: SRC.rncPf },
    { what: b('Registro Mercantil de comerciante persona física', 'Sole-trader Mercantile Registry entry', 'Eintragung als Einzelkaufmann im Registro Mercantil'), by: 'Cámara de Comercio', kind: 'state', dop: 500, when: b('si se inscribe como comerciante', 'if you register as a trader', 'wenn Sie sich als Kaufmann eintragen'), src: SRC.camara },
    { ...nombre, when: b('si registra el nombre de su negocio', 'if you register your business name', 'wenn Sie Ihren Geschäftsnamen eintragen') },
  ], note: b('Si el negocio pasa a ser una empresa (SRL o EIRL), se pagan las tasas de constitución publicadas en ese servicio. Los permisos del ayuntamiento, de Salud Pública u otros que exija su actividad los cobra cada institución según su propia tarifa; se los decimos antes de pagar.',
    'If the business becomes a company (SRL or EIRL), the formation fees published on that service apply. Permits from the town hall, Public Health or others your activity needs are charged by each institution at its own rate; we tell you before you pay.', 'Wird der Betrieb zu einer Gesellschaft (SRL oder EIRL), gelten die in jener Leistung veröffentlichten Gründungsgebühren. Genehmigungen der Gemeinde, des Gesundheitsministeriums (Salud Pública) oder andere, die Ihre Tätigkeit braucht, berechnet jede Stelle nach eigenem Tarif; wir nennen sie Ihnen, bevor Sie zahlen.') },
  consorcio: { checked: C, items: [
    { what: b('Honorario del notario por el acuerdo de consorcio (mínimo legal)', 'Notary fee for the consortium agreement (legal minimum)', 'Notarhonorar für den Konsortialvertrag (gesetzliches Minimum)'), by: 'Notario', kind: 'third', dop: 2000, src: SRC.notary },
  ], note: b('RD$2,000 es el mínimo de la Ley 140-15 para un acto de valor indeterminado; si el acuerdo fija montos, el notario cobra según la escala de esa ley. Si la licitación pide certificaciones de la DGII o del Registro Mercantil de cada empresa, cada una cuesta RD$300 (DGII) o RD$1,000 (Cámara).',
    'RD$2,000 is the Law 140-15 minimum for an act of undetermined value; if the agreement sets amounts, the notary charges by that law’s scale. If the tender asks for DGII or Mercantile Registry certificates for each company, each costs RD$300 (DGII) or RD$1,000 (Chamber).', 'RD$2,000 ist das Minimum der Ley 140-15 für einen Akt ohne bestimmten Wert; legt der Vertrag Beträge fest, berechnet der Notar nach der Staffel dieses Gesetzes. Verlangt die Ausschreibung Bescheinigungen der DGII oder des Registro Mercantil für jedes Unternehmen, kostet jede RD$300 (DGII) bzw. RD$1,000 (Handelskammer).') },
  // Added 2026-12-23. Each kind of organisation has its own sheet in the DGII's RNC catalogue, all of them free.
  asfl: { checked: C, items: [rncOrg, nombreOrg], note: ORG_NOTE },
  'ong-extranjera': { checked: C, items: [rncOrg, nombreOrg], note: b(ORG_NOTE.es + ' Los documentos del exterior se apostillan y traducen en su país, con costos de allá.', ORG_NOTE.en + ' Documents from abroad are apostilled and translated in their country, at its cost.', ORG_NOTE.de + ' Ausländische Dokumente werden in ihrem Land apostilliert und übersetzt, zu dessen Kosten.') },
  'asociaciones-gremios': { checked: C, items: [rncOrg, nombreOrg], note: ORG_NOTE },
  cooperativa: { checked: C, items: [rncOrg, nombreOrg], note: ORG_NOTE },
};
