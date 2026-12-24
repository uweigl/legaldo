// The notary's legal minimum for a contract with a value: Ley 140-15, art. 66, section A (1 to 14) and párrafo I,
// read 2026-12-23 in the DGII's copy. Used by the areas; the file name starts with "_" so index.js does not load it.
const b = (es, en, de) => ({ es, en, de });
const URL_140 = 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/Otras%20Leyes%20de%20Inter%C3%A9s/140-15.pdf';
const src = { t: 'Ley 140-15 del Notariado, art. 66: tarifa de honorarios de los notarios (texto publicado por la DGII)', u: URL_140 };
const NOTE = b('El notario cobra por la escala de la Ley 140-15 según el monto: RD$3,000 hasta RD$100,000; RD$5,000 hasta RD$200,000; RD$10,000 hasta RD$500,000; RD$20,000 hasta RD$1.5 millones; RD$25,000 hasta RD$3 millones; RD$30,000 hasta RD$5 millones; RD$40,000 hasta RD$10 millones; RD$50,000 hasta RD$20 millones, y sigue subiendo por tramos hasta RD$200,000 para RD$150 millones. Es el mínimo legal. Se lo decimos exacto antes de firmar.',
  'The notary charges on the Law 140-15 scale by amount: RD$3,000 up to RD$100,000; RD$5,000 up to RD$200,000; RD$10,000 up to RD$500,000; RD$20,000 up to RD$1.5 million; RD$25,000 up to RD$3 million; RD$30,000 up to RD$5 million; RD$40,000 up to RD$10 million; RD$50,000 up to RD$20 million, and it keeps rising by bands to RD$200,000 for RD$150 million. This is the legal minimum. We tell you the exact figure before signing.',
  'Der Notar berechnet nach der Staffel der Ley 140-15 je nach Betrag: RD$3,000 bis RD$100,000; RD$5,000 bis RD$200,000; RD$10,000 bis RD$500,000; RD$20,000 bis RD$1.5 Millionen; RD$25,000 bis RD$3 Millionen; RD$30,000 bis RD$5 Millionen; RD$40,000 bis RD$10 Millionen; RD$50,000 bis RD$20 Millionen, und weiter in Stufen bis RD$200,000 bei RD$150 Millionen. Das ist das gesetzliche Minimum. Den genauen Betrag nennen wir Ihnen vor der Unterschrift.');
// max: the top of the range shown. `per` must say up to what value when it is not the whole scale.
const row = (what, per, { max = 200000, ...extra } = {}) => ({ what, by: 'Notario', kind: 'third', dop: [3000, max], per, ...extra, src });

module.exports = { URL_140, src, NOTE, row };
