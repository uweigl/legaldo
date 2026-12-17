// What the State and third parties charge on top of the fee: foreign investment and tourism (see README.md here).
// Verified 2026-12 against the official pages and PDFs linked in SRC.
const b = (es, en) => ({ es, en });
const C = '2026-12';

const SRC = {
  cert: { t: 'DGII, catálogo de servicios de Certificaciones', u: 'https://www.dgii.gov.do/servicios/Catlogos%20completos/Certificaciones.pdf' },
  rnc: { t: 'DGII, catálogo de servicios del RNC (inactivación y cese, gratuitos)', u: 'https://www.dgii.gov.do/servicios/Catlogos%20completos/RNC.pdf' },
  camara: { t: 'Fedocámaras / Cámara de Comercio y Producción de Santo Domingo, Tarifario del Registro Mercantil (vigente desde el 1 de diciembre de 2022)', u: 'https://www.camarasantodomingo.do/assets/documents/tarifario-registro-mercantil-2024.pdf' },
};

const advice = b('Es asesoría: analizamos su caso y le entregamos un informe o una estructura. No hay tasas del Estado ni pagos a terceros; los impuestos que le correspondan por su inversión son los suyos propios, y se los explicamos.',
  'This is advice: we analyse your case and give you a report or a structure. There are no state fees or third-party payments; any taxes your investment owes are your own, and we explain them.');
const taxes = b('Preparamos y presentamos sus declaraciones ante la DGII, que no cobra por recibirlas. Los impuestos, recargos o intereses que resulten son los suyos propios, y se los calculamos antes de presentar.',
  'We prepare and file your returns with the DGII, which charges nothing to receive them. Any tax, surcharges or interest that result are your own, and we work them out for you before filing.');
// Added 2026-12: costs reused from the other areas' sources.
SRC.title = { t: 'Registro Inmobiliario, ficha «Certificación del estado jurídico del inmueble»', u: 'https://ri.gob.do/wp-content/uploads/Tramites/DNRT/CERTIFICACION_DEL_ESTADO_JURIDICO_DEL_INMUEBLE.pdf' };
SRC.colegio = { t: 'DGII, guía «Actualización y modificación de registro» (requisitos del Registro Mercantil, Ley 3-19, art. 66)', u: 'https://dgii.gov.do/publicacionesOficiales/bibliotecaVirtual/contribuyentes/rnc/Documents/Actualizacion-modificacion-registro.pdf' };
SRC.notary = { t: 'Ley 140-15 del Notariado, art. 66, A.1: acto de valor indeterminado, RD$2,000 (texto publicado por la DGII)', u: 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/Otras%20Leyes%20de%20Inter%C3%A9s/140-15.pdf' };
const R = require('./reclamos');
const titleCert = (when) => ({ what: b('Certificación del estado jurídico de un inmueble', 'Certificate of a property’s legal status'), by: 'Registro de Títulos', kind: 'state', dop: 1000, per: b('por inmueble', 'per property'), when, src: SRC.title });
const rmCert = (when) => ({ what: b('Certificación del Registro Mercantil', 'Mercantile Registry certificate'), by: 'Cámara de Comercio', kind: 'state', dop: 1000, per: b('por empresa', 'per company'), when, src: SRC.camara });
const dgiiCert = (when) => ({ what: b('Certificación de la DGII (por ejemplo, estar al día)', 'DGII certificate (for example, tax good standing)'), by: 'DGII', kind: 'state', dop: 300, per: b('por certificación', 'per certificate'), when, src: SRC.cert });
const rmChange = (when) => ({ what: b('Inscripción del traspaso en el Registro Mercantil', 'Filing the transfer at the Mercantile Registry'), by: 'Cámara de Comercio', kind: 'state', dop: [800, 30800], per: b('según el capital social', 'by share capital'), when, src: SRC.camara });
const colegio = (when) => ({ what: b('Contribución al Colegio de Abogados (Ley 3-19)', 'Bar Association contribution (Law 3-19)'), by: 'Colegio de Abogados', kind: 'state', dop: 50, per: b('por cada documento que se deposita', 'per document filed'), when, src: SRC.colegio });
const IF_SHARES = b('si se traspasan cuotas o acciones de una sociedad', 'if company shares or quotas are transferred');
const gainsNote = b('El impuesto sobre la ganancia de capital del vendedor, si lo hay, es suyo y se lo calculamos antes. Si en la operación pasa un inmueble, se suman el 3 % de transferencia y los cargos del Registro de Títulos. El notario que legaliza el contrato cobra según la escala de la Ley 140-15.',
  'Any capital gains tax owed by the seller is their own, and we work it out beforehand. If real estate changes hands, the 3% transfer tax and Title Registry charges are added. The notary who certifies the contract charges by the Law 140-15 scale.');

const PER_YEAR = b('por cada año fiscal', 'per tax year');
const residencia = { what: b('Certificación de residencia fiscal', 'Tax residence certificate'), by: 'DGII', kind: 'state', dop: 300, per: PER_YEAR, src: SRC.cert };

module.exports = {
  'residencia-fiscal': { checked: C, items: [residencia],
    note: b('Si es persona física, la DGII también pide una certificación de historial migratorio de la Dirección General de Migración.', 'For an individual, the DGII also asks for a travel-history certificate from the Dirección General de Migración.') },
  'doble-tributacion': { checked: C, items: [
    { ...residencia, when: b('si hay que acreditar su residencia fiscal', 'if your tax residence must be proven') },
    { what: b('Certificación de retenciones pagadas', 'Certificate of taxes withheld'), by: 'DGII', kind: 'state', dop: 300, when: b('si hay que acreditar lo retenido aquí', 'if the tax withheld here must be proven'), src: SRC.cert },
    { what: b('Certificación de pagos al exterior', 'Certificate of payments abroad'), by: 'DGII', kind: 'state', dop: 300, when: b('si hay que acreditar pagos enviados al exterior', 'if payments sent abroad must be proven'), src: SRC.cert },
  ] },
  'cierre-rnc-personal': { checked: C, items: [
    { what: b('Inactivación de obligaciones o cese de operaciones ante la DGII', 'Deactivating obligations or ceasing operations at the DGII'), by: 'DGII', kind: 'state', dop: 0, src: SRC.rnc },
  ], note: b('Antes de cerrar hay que estar al día: si quedan declaraciones o impuestos pendientes, esos montos son suyos y se los calculamos antes.', 'Before closing you must be up to date: any pending returns or taxes are your own, and we work them out for you first.') },
  'fideicomiso-negocios': { checked: C, items: [
    { what: b('Inscripción del fideicomiso en el Registro Mercantil', 'Recording the trust in the Mercantile Registry'), by: 'Cámara de Comercio', kind: 'state', dop: 10000, when: b('al constituir el fideicomiso', 'when the trust is set up'), src: SRC.camara },
  ], note: b('La comisión de la fiduciaria la fija cada fiduciaria en su contrato. Si al fideicomiso se aporta un inmueble, aplican además las tasas del Registro de Títulos.', 'The trustee’s commission is set by each trustee in its contract. If real estate goes into the trust, the Land Registry fees also apply.') },
  'impuestos-personales': { checked: C, none: true, why: taxes },
  'impuestos-diaspora': { checked: C, none: true, why: taxes },
  'ganancia-capital': { checked: C, none: true, why: taxes },
  'regularizacion-fiscal': { checked: C, none: true, why: taxes },
  'planificacion-fiscal': { checked: C, none: true, why: advice },
  cripto: { checked: C, none: true, why: advice },
  'establecimiento-permanente': { checked: C, none: true, why: advice },
  // ---------- added 2026-12 ----------
  'due-diligence': { checked: C, items: [titleCert(b('por cada inmueble que se revisa', 'for each property reviewed')), rmCert(b('por cada empresa que se revisa', 'for each company reviewed')), dgiiCert(b('si la empresa revisada la pide para mostrar que está al día', 'if the company under review requests it to show it is up to date'))] },
  'verificacion-contraparte': { checked: C, items: [rmCert(b('si la contraparte es una empresa', 'if the counterparty is a company')), titleCert(b('si hay que confirmar un inmueble', 'if a property must be confirmed'))] },
  'compra-empresa': { checked: C, items: [rmChange(IF_SHARES), colegio(IF_SHARES)], note: gainsNote },
  'venta-negocio': { checked: C, items: [rmChange(IF_SHARES), colegio(IF_SHARES)],
    note: b('Si se vende solo el negocio (local, inventario, nombre) sin la sociedad, no se inscribe en el Registro Mercantil; si incluye un nombre comercial registrado, ONAPI cobra el traspaso. ' + gainsNote.es,
      'If only the business is sold (premises, stock, name) without the company, nothing is filed at the Mercantile Registry; if it includes a registered trade name, ONAPI charges for the transfer. ' + gainsNote.en) },
  'preparar-venta': { checked: C, items: [
    { what: b('Renovación del Registro Mercantil (cada 2 años)', 'Mercantile Registry renewal (every 2 years)'), by: 'Cámara de Comercio', kind: 'state', dop: [1700, 66300], per: b('según el capital social', 'by share capital'), when: b('si la renovación está vencida', 'if the renewal has lapsed'), src: SRC.camara },
    { what: b('Registro de documentos en el Registro Mercantil', 'Filing a document at the Mercantile Registry'), by: 'Cámara de Comercio', kind: 'state', dop: 500, per: b('por documento', 'per document'), when: b('si hay actas pendientes de depositar', 'if minutes are still to be filed'), src: SRC.camara },
  ], note: b('Los impuestos o recargos atrasados que aparezcan son obligaciones de la empresa, no costos del servicio; se los mostramos antes de pagar.', 'Any overdue taxes or surcharges found are the company’s own obligations, not costs of the service; we show them to you before paying.') },
  'inversion-salida': { checked: C, items: [
    rmChange(b('si se venden las cuotas o acciones', 'if the shares or quotas are sold')),
    { what: b('Inscripción de la liquidación en el Registro Mercantil', 'Registering the liquidation at the Mercantile Registry'), by: 'Cámara de Comercio', kind: 'state', dop: 5000, when: b('si la empresa se liquida (incluye las renovaciones pendientes)', 'if the company is wound up (includes overdue renewals)'), src: SRC.camara },
    { what: b('Inscripción de cada documento de la liquidación', 'Registering each liquidation document'), by: 'Cámara de Comercio', kind: 'state', dop: 500, per: b('por documento', 'per document'), when: b('si la empresa se liquida', 'if the company is wound up'), src: SRC.camara },
  ], note: b('Los impuestos de la venta o de la liquidación son suyos y se los calculamos antes. Si sale un inmueble, se suman el 3 % de transferencia y los cargos del Registro de Títulos.', 'Taxes on the sale or liquidation are your own and we work them out beforehand. If real estate is sold, the 3% transfer tax and Title Registry charges are added.') },
  'representante-local': { checked: C, items: [
    { what: b('Honorario del notario por el poder (mínimo legal)', 'Notary fee for the power of attorney (legal minimum)'), by: 'Notario', kind: 'third', dop: 2000, src: SRC.notary },
    { what: b('Registro de documentos en el Registro Mercantil', 'Filing a document at the Mercantile Registry'), by: 'Cámara de Comercio', kind: 'state', dop: 500, when: b('si el nombramiento se deposita en el Registro Mercantil', 'if the appointment is filed at the Mercantile Registry'), src: SRC.camara },
  ], note: b('Si el poder se firma fuera del país, lo cobra el consulado o el notario de allí, con su apostilla.', 'If the power is signed abroad, the consulate or local notary there charges for it, with its apostille.') },
  'terrenos-costa-areas-protegidas': { checked: C, items: [titleCert()],
    note: b('Si hace falta una certificación del Ministerio de Medio Ambiente o del ayuntamiento, su tasa la fija cada institución y se la decimos antes.', 'If a certificate from the Environment Ministry or the town hall is needed, each sets its fee and we tell you first.') },
  'proyecto-paralizado': { checked: C, items: R.deudas.items, note: R.deudas.note },
  'cuenta-bancaria': { checked: C, none: true, why: b('Abrir la cuenta no tiene tasas del Estado. El depósito inicial y las comisiones los fija cada banco y son parte de su cuenta, no un costo del servicio.', 'Opening the account carries no state fees. The opening deposit and charges are set by each bank and belong to your account, not to the cost of the service.') },
  'alquiler-vacacional': { checked: C, none: true, why: advice },
  'family-office': { checked: C, none: true, why: b('Es coordinación y asesoría: no hay tasas del Estado. Cada trámite que haga falta (un traspaso, una renovación) tiene su propio servicio con sus costos publicados.', 'It is coordination and advice: there are no state fees. Each step needed (a transfer, a renewal) has its own service with its published costs.') },
};
