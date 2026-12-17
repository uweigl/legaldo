// What the State and third parties charge on top of the fee: foreign investment and tourism (see README.md here).
const b = (es, en) => ({ es, en });
const C = '2026-12';

const advice = b('Es asesoría: analizamos su caso y le entregamos un informe o una estructura. No hay tasas del Estado ni pagos a terceros; los impuestos que le correspondan por su inversión son los suyos propios, y se los explicamos.',
  'This is advice: we analyse your case and give you a report or a structure. There are no state fees or third-party payments; any taxes your investment owes are your own, and we explain them.');

module.exports = {
  'inversion-registro': { checked: C, items: [
    { what: b('Registro de inversión extranjera directa', 'Foreign direct investment registration'), by: 'ProDominicana', kind: 'state', dop: 0,
      src: { t: 'Ventanilla Única de Inversión, Registro de Inversión Extranjera Directa (Ley 16-95)', u: 'https://vui.gob.do/app/serviceDescription/414' } },
  ], note: b('Los documentos del exterior deben venir apostillados y, si no están en español, traducidos; ese costo depende del país y del traductor.', 'Documents from abroad must be apostilled and, if not in Spanish, translated; that cost depends on the country and the translator.') },
  'residencia-fiscal': { checked: C, items: [
    { what: b('Certificación de residencia fiscal', 'Tax residence certificate'), by: 'DGII', kind: 'state', dop: 300, per: b('por cada año fiscal', 'per tax year'),
      src: { t: 'DGII, ¿Qué debo hacer para solicitar una certificación de residencia fiscal? (CA3582)', u: 'https://ayuda.dgii.gov.do/conversations/certificaciones/ca3582-qu-debo-hacer-para-solicitar-una-certificacin-de-residencia-fiscal/5f3c17988cd858ce87a1cde7' } },
  ] },
  'planificacion-fiscal': { checked: C, none: true, why: advice },
  cripto: { checked: C, none: true, why: advice },
  'establecimiento-permanente': { checked: C, none: true, why: advice },
};
