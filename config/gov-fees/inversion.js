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
};
