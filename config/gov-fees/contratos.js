// Contratos y cobros: what the State and third parties charge on top of the fee (see README.md here).
// Verified 2026-12 against the official texts: Ley 140-15 art. 66 (poderjudicial.gob.do), the DGII documents, the
// Registro Inmobiliario procedure sheets, the Mercantile Registry tariff (Cámara de Comercio de Santo Domingo), ONAPI's
// fee table, Pro Consumidor's contest registration page and the Ministry of Finance raffle service page.
// Acts served by an alguacil list only the RD$50 Bar Association stamp (Law 3-19): the alguacil's own fee has no
// official tariff and is explained in a note.
// Left out on purpose (no sourced amount yet): garantia-mobiliaria (the Ley 45-20 registry fee could not be opened).
// The PGR legalisation and the MIREX apostille were removed: their official pages (pgr.gob.do, servicios360.mirex.gob.do)
// could not be opened to confirm the amount.
const b = (es, en, de) => (de ? { es, en, de } : { es, en });
const C = '2026-12';

const SRC = {
  notary: { t: 'Ley 140-15 del Notariado, art. 66: tarifa de honorarios de los notarios', u: 'https://poderjudicial.gob.do/wp-content/uploads/2021/06/LEY_ley_notariado.pdf' },
  traspaso: { t: 'DGII: requisitos y costo del traspaso de vehículos de motor y motocicletas', u: 'https://dgii.gov.do/servicios/Documents/Veh%C3%ADculos%20de%20motor/TRA-VHM-VehiculosMotor-Traspaso-VHM-Motocicletas.pdf' },
  stamp: { t: 'Registro Inmobiliario, ficha «Embargo inmobiliario ordinario»: Ley 3-2019 (Colegio de Abogados), RD$50 por acto de alguacil', u: 'https://ri.gob.do/wp-content/uploads/Tramites/DNRT/EMBARGO_INMOBILIARIO_ORDINARIO.pdf' },
  cancel: { t: 'Registro Inmobiliario, ficha «Cancelación de hipoteca convencional» (tasa por servicio, Ley 140-15 y Ley 3-2019)', u: 'https://ri.gob.do/wp-content/uploads/Tramites/DNRT/CANCELACION_DE_HIPOTECA_CONVENCIONAL.pdf' },
  vehLien: { t: 'DGII, levantamiento de oposición (venta condicional, garantía mobiliaria): RD$100 más RD$100 por la matrícula', u: 'https://www.dgii.gov.do/servicios/Paginas/det-VehiculosMotor-SolicitudLevantamientoOposicionVehiculoMotorVentaCondicionalPrendaDesapoderamientoOCesacion.aspx' },
  camara: { t: 'Cámara de Comercio y Producción de Santo Domingo, tarifario del Registro Mercantil (Fedocámaras, vigente desde el 1 de diciembre de 2022)', u: 'https://www.camarasantodomingo.do/assets/documents/tarifario-registro-mercantil-2024.pdf' },
  colegio: { t: 'DGII, guía «Actualización y modificación de registro» (requisitos del Registro Mercantil, Ley 3-19, art. 66)', u: 'https://dgii.gov.do/publicacionesOficiales/bibliotecaVirtual/contribuyentes/rnc/Documents/Actualizacion-modificacion-registro.pdf' },
  capitalTax: { t: 'Ley 173-07, art. 18, párrafo I (texto publicado por la DGII)', u: 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/Codigo%20Tributario%20y%20Leyes%20que%20lo%20modifican%20y%20complementan/173-07.pdf' },
  signos: { t: 'ONAPI, Tasas de servicio de Signos Distintivos vigentes desde el 31 de marzo de 2023', u: 'https://www.onapi.gob.do/index.php/tasas-servicios-2023?download=96:tasas-signos-distintivos-2' },
  concursos: { t: 'Pro Consumidor, «Base y registro de rifas y concursos»: precio RD$1,500', u: 'https://proconsumidor.gob.do/base-y-registro-de-rifas-y-concursos/' },
  rifas: { t: 'Ministerio de Hacienda, «Suscripción de contrato para la celebración de rifas benéficas y no benéficas» (Resolución 173-2020): 3% de la venta bruta', u: 'https://www.hacienda.gob.do/servicio/suscripcion-de-contrato-para-la-celebracion-de-rifas-beneficas-y-no-beneficas/' },
  donation: { t: 'DGII, Impuesto sobre Donaciones: 27 % del valor donado', u: 'https://dgii.gov.do/cicloContribuyente/obligacionesTributarias/principalesImpuestos/Paginas/impuestosDonaciones.aspx' },
  dgiiCert: { t: 'DGII: instructivo de certificaciones por la Oficina Virtual (RD$300 cada una)', u: 'https://dgii.gov.do/publicacionesOficiales/bibliotecaVirtual/contribuyentes/oficinaVirtual/Documents/Instructivo%20solicitud%20de%20certificaciones%20a%20trav%C3%A9s%20de%20la%20OFV.pdf' },
};
const SCALE = b('El notario cobra por la escala de la Ley 140-15 según el monto: RD$3,000 hasta RD$100,000; RD$5,000 hasta RD$200,000; RD$10,000 hasta RD$500,000; RD$20,000 hasta RD$1.5 millones; RD$25,000 hasta RD$3 millones; RD$30,000 hasta RD$5 millones; RD$40,000 hasta RD$10 millones, y sigue subiendo por tramos. Se lo decimos exacto antes de firmar.',
  'The notary charges on the Law 140-15 scale by amount: RD$3,000 up to RD$100,000; RD$5,000 up to RD$200,000; RD$10,000 up to RD$500,000; RD$20,000 up to RD$1.5 million; RD$25,000 up to RD$3 million; RD$30,000 up to RD$5 million; RD$40,000 up to RD$10 million, and it keeps rising by bands. We tell you the exact figure before signing.', 'Der Notar berechnet nach der Staffel der Ley 140-15 je nach Betrag: RD$3,000 bis RD$100,000; RD$5,000 bis RD$200,000; RD$10,000 bis RD$500,000; RD$20,000 bis RD$1.5 Millionen; RD$25,000 bis RD$3 Millionen; RD$30,000 bis RD$5 Millionen; RD$40,000 bis RD$10 Millionen, und so weiter in Stufen. Den genauen Betrag nennen wir Ihnen vor der Unterschrift.');
const NOTARY_SCALE = (what, per) => ({ what, by: 'Notario', kind: 'third', dop: [3000, 40000], per, src: SRC.notary });

const DRAFT = b('Es redacción, revisión o negociación de un documento privado: no se registra ni paga tasas al Estado.', 'It is drafting, review or negotiation of a private document: it is not registered and pays no government fees.', 'Es geht um Entwurf, Prüfung oder Verhandlung eines privaten Dokuments: Es wird nicht eingetragen, und es fallen keine staatlichen Gebühren an.');
const DRAFT_NOTARY = b('Es un documento privado que no se registra. Si además quiere que un notario legalice las firmas, el notario cobra aparte según la Ley 140-15 y se lo decimos antes.',
  'It is a private document that is not registered. If you also want a notary to certify the signatures, the notary charges separately under Law 140-15 and we tell you first.', 'Es ist ein privates Dokument, das nicht eingetragen wird. Möchten Sie zusätzlich die Unterschriften notariell beglaubigen lassen, berechnet der Notar dies gesondert nach der Ley 140-15, und wir sagen es Ihnen vorher.');
const ADVICE = b('Es asesoría y negociación: no hay tasas del Estado ni pagos a terceros.', 'It is advice and negotiation: there are no government fees or third-party payments.', 'Es geht um Beratung und Verhandlung: Es fallen keine staatlichen Gebühren und keine Zahlungen an Dritte an.');
const none = (why) => ({ checked: C, none: true, why });

// Acts served by an alguacil: the Bar Association stamp (Law 3-19) on each act; the alguacil's fee is explained in a note.
const STAMP = (when) => ({ what: b('Sello del Colegio de Abogados (Ley 3-19) en cada acto de alguacil', 'Bar Association stamp (Law 3-19) on each alguacil act', 'Stempel des Colegio de Abogados (Anwaltskammer, Ley 3-19) auf jedem acto de alguacil'), by: 'Colegio de Abogados (se paga en la DGII)', kind: 'state', dop: 50, per: b('por cada acto', 'per act', 'pro Akt'), ...(when ? { when } : {}), src: SRC.stamp });
const ALGUACIL = b('Además se paga al alguacil por cada acto que notifica. El alguacil no tiene tarifa oficial (cada uno fija su precio), así que se lo indicamos por escrito antes.',
  'The alguacil (process server) is also paid for each act served. There is no official tariff (each sets a price), so we tell you in writing first.', 'Zusätzlich wird der alguacil (Gerichtsvollzieher) für jeden zugestellten Akt bezahlt. Es gibt keinen amtlichen Tarif (jeder legt seinen Preis fest); deshalb nennen wir ihn Ihnen vorher schriftlich.');
const COURT_NOTE = b('Además se paga al alguacil por cada acto que notifica, el registro de cada acto y las copias certificadas de la sentencia. No ponemos esas cifras aquí: el alguacil no tiene tarifa oficial (cada uno fija su precio) y las tasas del registro y del tribunal no las hemos podido confirmar en una fuente oficial. Se las indicamos por escrito antes de cada paso.',
  'The alguacil (process server) is also paid for each act served, plus the registration of each act and certified copies of the judgment. We do not list those figures here: alguaciles have no official tariff (each sets a price) and we could not confirm the registry and court fees from an official source. We tell you in writing before each step.', 'Zusätzlich werden der alguacil (Gerichtsvollzieher) für jeden zugestellten Akt, die Registrierung jedes Akts und beglaubigte Abschriften des Urteils bezahlt. Diese Beträge nennen wir hier nicht: Die alguaciles haben keinen amtlichen Tarif (jeder legt seinen Preis fest), und die Register- und Gerichtsgebühren konnten wir nicht aus einer amtlichen Quelle bestätigen. Wir nennen sie Ihnen vor jedem Schritt schriftlich.');
const served = (when, note = ALGUACIL) => ({ checked: C, items: [STAMP(when)], note });
const IF_SERVED = b('si se notifica por acto de alguacil', 'if it is served by an alguacil', 'wenn per acto de alguacil zugestellt wird');
const IF_COURT = b('si el caso llega al tribunal', 'if the case goes to court', 'wenn der Fall vor Gericht kommt');

// Issuing shares or quotas: the Mercantile Registry filing, the 2026 capital tax and the Bar contribution.
const IF_SHARES = b('si se emiten acciones o cuotas nuevas y se inscribe el cambio', 'if new shares or quotas are issued and the change is filed', 'wenn neue Anteile ausgegeben werden und die Änderung eingetragen wird');
const shares = (when = IF_SHARES) => [
  { what: b('Inscripción de la modificación en el Registro Mercantil', 'Filing the change at the Mercantile Registry', 'Eintragung der Änderung im Registro Mercantil'), by: 'Cámara de Comercio', kind: 'state', dop: [800, 30800], per: b('según el capital social', 'by share capital', 'je nach Stammkapital'), when, src: SRC.camara },
  { what: b('Impuesto por aumento de capital', 'Capital increase tax', 'Steuer auf Kapitalerhöhung'), by: 'DGII', kind: 'state', pct: 1, of: b('lo que aumenta el capital autorizado', 'the increase in authorised capital', 'der Erhöhung des genehmigten Kapitals'), min: 1000,
    when: b('si se aumenta el capital y se registra en 2026; desde 2027 ya no se paga (Ley 30-26)', 'if capital is increased and filed in 2026; from 2027 it is no longer paid (Law 30-26)', 'wenn das Kapital erhöht und 2026 eingetragen wird; ab 2027 entfällt sie (Ley 30-26)'), src: SRC.capitalTax },
  { what: b('Contribución al Colegio de Abogados (Ley 3-19)', 'Bar Association contribution (Law 3-19)', 'Beitrag an das Colegio de Abogados (Ley 3-19)'), by: 'Colegio de Abogados', kind: 'state', dop: 50, per: b('por cada documento que se deposita', 'per document filed', 'pro eingereichtem Dokument'), when, src: SRC.colegio },
];
const SHARES_NOTE = b('Si el aumento de capital hace pasar la empresa a otro tramo, la Cámara cobra la diferencia entre la tarifa de constitución del nuevo capital y la del capital actual; si no cambia de tramo, cobra la tarifa de modificación. Si solo se firman contratos (SAFE, notas convertibles, opciones) y no se emiten acciones todavía, no hay tasas.',
  'If the capital increase moves the company to another bracket, the Chamber charges the difference between the formation rate for the new capital and for the current capital; otherwise it charges the modification rate. If only contracts are signed (SAFE, convertible notes, options) and no shares are issued yet, there are no fees.', 'Bringt die Kapitalerhöhung das Unternehmen in eine andere Stufe, berechnet die Handelskammer die Differenz zwischen dem Gründungstarif für das neue und für das bisherige Kapital; andernfalls den Tarif für Änderungen. Werden nur Verträge unterschrieben (SAFE, Wandeldarlehen, Optionen) und noch keine Anteile ausgegeben, fallen keine Gebühren an.');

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
  'socio-inversionista': none(DRAFT),
  'negocio-digital-venta': none(DRAFT),
  'venta-bienes': none(DRAFT_NOTARY),
  'acuerdo-transaccional': none(DRAFT_NOTARY),
  'freelance-exterior': none(ADVICE),
  'seguros-contratos': none(ADVICE),
  'firma-digital': none(ADVICE),
  'revision-prestamo': none(ADVICE),
  'financiamiento-empresa': none(b('Es revisión y negociación con el banco; las comisiones y gastos del banco son parte del préstamo, no tasas del Estado.', 'It is review and negotiation with the bank; the bank’s commissions and costs are part of the loan, not government fees.', 'Es geht um Prüfung und Verhandlung mit der Bank; Provisionen und Kosten der Bank gehören zum Darlehen und sind keine staatlichen Gebühren.')),
  'fianzas-garantias-bancarias': none(b('Es redacción y revisión; la comisión que cobra el banco o la aseguradora por emitir la garantía es parte de esa garantía, no una tasa del Estado.', 'It is drafting and review; the commission the bank or insurer charges to issue the guarantee is part of it, not a government fee.', 'Es geht um Entwurf und Prüfung; die Provision, die Bank oder Versicherung für die Ausstellung der Garantie berechnet, gehört zur Garantie und ist keine staatliche Gebühr.')),
  'rent-car': none(ADVICE),
  'contratos-estado': none(b('Los reclamos de pago a instituciones públicas se presentan por escrito y no tienen tasa.', 'Payment claims to public bodies are filed in writing and carry no fee.', 'Zahlungsforderungen an öffentliche Stellen werden schriftlich eingereicht und sind gebührenfrei.')),
  'ejecucion-contrato-estado': none(b('Las solicitudes de adenda, reajuste o recepción ante la institución contratante no tienen tasa.', 'Requests for amendments, price adjustments or acceptance to the contracting body carry no fee.', 'Anträge auf Nachträge, Preisanpassungen oder Abnahme bei der auftraggebenden Stelle sind gebührenfrei.')),

  'declaracion-jurada': {
    checked: C,
    items: [
      { what: b('Honorario del notario (mínimo legal)', 'Notary fee (legal minimum)', 'Notarhonorar (gesetzliches Minimum)'), by: 'Notario', kind: 'third', dop: 2000, src: SRC.notary },
    ],
    note: b('RD$2,000 es el mínimo que fija la Ley 140-15 para un acto o una legalización de firmas sin montos; si la declaración envuelve montos, el notario cobra según la escala de la ley. Si se va a usar en otro país, la legalización en la Procuraduría y la apostilla de MIREX se pagan aparte por documento y le confirmamos su tarifa vigente antes de pagar.',
      'RD$2,000 is the minimum Law 140-15 sets for an act or signature certification with no amounts; if the declaration involves amounts, the notary charges under the law’s scale. If it will be used abroad, the Attorney General’s legalisation and the MIREX apostille are paid separately per document and we confirm their current fee before you pay.', 'RD$2,000 ist das Minimum, das die Ley 140-15 für einen Akt oder eine Unterschriftsbeglaubigung ohne Beträge festlegt; enthält die Erklärung Beträge, berechnet der Notar nach der gesetzlichen Staffel. Soll sie im Ausland verwendet werden, werden die Legalisation bei der Procuraduría General und die Apostille des MIREX pro Dokument gesondert bezahlt; ihre aktuelle Gebühr bestätigen wir, bevor Sie zahlen.'),
  },
  pagare: {
    checked: C,
    items: [NOTARY_SCALE(b('Honorario del notario por el pagaré o el préstamo', 'Notary fee for the promissory note or loan', 'Notarhonorar für den Schuldschein oder das Darlehen'), b('según el monto del préstamo', 'by the loan amount', 'je nach Darlehensbetrag'))],
    note: SCALE,
  },
  'reconocimiento-deuda': {
    checked: C,
    items: [NOTARY_SCALE(b('Honorario del notario por el acto de reconocimiento de deuda', 'Notary fee for the debt acknowledgment', 'Notarhonorar für das Schuldanerkenntnis'), b('según el monto de la deuda', 'by the amount owed', 'je nach geschuldetem Betrag'))],
    note: SCALE,
  },
  vehiculo: {
    checked: C,
    items: [
      { what: b('Impuesto de traspaso', 'Transfer tax', 'Übertragungssteuer'), by: 'DGII', kind: 'state', pct: 2, of: b('lo que vale el vehículo', 'the vehicle value', 'des Fahrzeugwerts'), src: SRC.traspaso },
      { what: b('Impresión de la nueva matrícula', 'Printing the new registration', 'Druck der neuen Zulassung'), by: 'DGII', kind: 'state', dop: 100, src: SRC.traspaso },
      { what: b('Traspaso anterior que nunca se hizo', 'Earlier transfer that was never done', 'Frühere Übertragung, die nie erfolgt ist'), by: 'DGII', kind: 'state', pct: 2, of: b('lo que vale el vehículo', 'the vehicle value', 'des Fahrzeugwerts'), when: b('si el vendedor nunca traspasó el vehículo a su nombre', 'if the seller never put the vehicle in their own name', 'wenn der Verkäufer das Fahrzeug nie auf seinen Namen umgeschrieben hat'), src: SRC.traspaso },
      NOTARY_SCALE(b('Legalización de las firmas del contrato de venta', 'Certifying the signatures on the sale contract', 'Beglaubigung der Unterschriften auf dem Kaufvertrag'), b('según el precio', 'by the price', 'je nach Preis')),
    ],
    note: SCALE,
  },
  'compra-vehiculo-verificacion': {
    checked: C,
    items: [
      { what: b('Certificación de la DGII (propiedad u oposiciones)', 'DGII certificate (ownership or liens)', 'Bescheinigung der DGII (Eigentum oder Belastungen)'), by: 'DGII', kind: 'state', dop: 300, per: b('por certificación', 'per certificate', 'pro Bescheinigung'), src: SRC.dgiiCert },
    ],
    note: b('La consulta de placa y de multas en línea es gratis; la certificación se pide solo si quiere el documento oficial.', 'Checking the plate and fines online is free; the certificate is only requested if you want the official document.', 'Die Online-Abfrage von Kennzeichen und Bußgeldern ist kostenlos; die Bescheinigung wird nur beantragt, wenn Sie das amtliche Dokument möchten.'),
  },

  // ---------- notices served by an alguacil ----------
  'acto-alguacil': served(),
  cobro: served(b('si la intimación se notifica por acto de alguacil', 'if the formal notice is served by an alguacil', 'wenn die Zahlungsaufforderung per acto de alguacil zugestellt wird')),
  'cartera-cobros': served(b('por cada intimación que se notifica por acto de alguacil', 'for each formal notice served by an alguacil', 'für jede per acto de alguacil zugestellte Zahlungsaufforderung')),
  'terminacion-contrato': served(IF_SERVED),
  factoring: served(b('si la cesión del crédito se notifica al deudor por acto de alguacil', 'if the assignment is served on the debtor by an alguacil', 'wenn die Abtretung dem Schuldner per acto de alguacil zugestellt wird')),
  fiador: { checked: C, items: [STAMP(IF_COURT)], note: COURT_NOTE },
  'salida-socios': { checked: C, items: [STAMP(IF_COURT)], note: b('Si los socios se ponen de acuerdo, la separación se firma en un documento privado sin tasas. ' + COURT_NOTE.es, 'If the partners agree, the separation is signed in a private document with no fees. ' + COURT_NOTE.en, 'Einigen sich die Gesellschafter, wird die Trennung in einem privaten Dokument ohne Gebühren unterschrieben. ' + COURT_NOTE.de) },

  // ---------- a paid debt: releasing the security ----------
  'carta-saldo': {
    checked: C,
    items: [
      { what: b('Cancelación de la hipoteca en el Registro de Títulos', 'Cancelling the mortgage at the Title Registry', 'Löschung der Hypothek beim Registro de Títulos'), by: 'Registro Inmobiliario', kind: 'state', dop: 1000, per: b('por hipoteca', 'per mortgage', 'pro Hypothek'), when: b('si la deuda tenía hipoteca sobre un inmueble', 'if the debt had a mortgage on a property', 'wenn auf der Schuld eine Hypothek auf einer Immobilie lag'), src: SRC.cancel },
      { what: b('Cargo de la Ley 140-15 por acto notarial', 'Law 140-15 charge per notarial act', 'Abgabe nach Ley 140-15 pro notariellem Akt'), by: 'Colegio Dominicano de Notarios', kind: 'state', dop: 130, per: b('por cada acto notarial del expediente', 'per notarial act in the file', 'pro notariellem Akt in der Akte'), when: b('si se cancela una hipoteca', 'if a mortgage is cancelled', 'wenn eine Hypothek gelöscht wird'), src: SRC.cancel },
      { what: b('Cargo de la Ley 3-2019 (Colegio de Abogados)', 'Law 3-2019 charge (Bar Association)', 'Abgabe nach Ley 3-2019 (Colegio de Abogados)'), by: 'DGII', kind: 'state', dop: 50, per: b('por cada contrato notarizado', 'per notarized contract', 'pro notariell beurkundetem Vertrag'), when: b('si se cancela una hipoteca', 'if a mortgage is cancelled', 'wenn eine Hypothek gelöscht wird'), src: SRC.cancel },
      { what: b('Levantamiento de la oposición del vehículo', 'Lifting the lien on the vehicle', 'Aufhebung der Belastung des Fahrzeugs'), by: 'DGII', kind: 'state', dop: 100, when: b('si la deuda tenía un vehículo en garantía', 'if a vehicle secured the debt', 'wenn ein Fahrzeug die Schuld sicherte'), src: SRC.vehLien },
      { what: b('Impresión de la nueva matrícula', 'Printing the new registration', 'Druck der neuen Zulassung'), by: 'DGII', kind: 'state', dop: 100, when: b('al levantar la oposición del vehículo', 'when the vehicle lien is lifted', 'wenn die Belastung des Fahrzeugs aufgehoben wird'), src: SRC.vehLien },
    ],
    note: b('Si la deuda no tenía hipoteca ni vehículo en garantía, la carta de saldo es un documento privado y no paga tasas.', 'If the debt had no mortgage or vehicle as security, the payoff letter is a private document and pays no fees.', 'Hatte die Schuld weder Hypothek noch Fahrzeug als Sicherheit, ist die Löschungsbewilligung (carta de saldo) ein privates Dokument ohne Gebühren.'),
  },

  // ---------- selling a going business ----------
  'punto-comercial': {
    checked: C,
    items: [
      NOTARY_SCALE(b('Legalización de las firmas del contrato de venta', 'Certifying the signatures on the sale contract', 'Beglaubigung der Unterschriften auf dem Kaufvertrag'), b('según el precio', 'by the price', 'je nach Preis')),
      { what: b('Inscripción del traspaso del nombre comercial', 'Recording the transfer of the trade name', 'Eintragung der Übertragung des Handelsnamens'), by: 'ONAPI', kind: 'state', dop: 2875, when: b('si el negocio tiene un nombre comercial registrado en ONAPI', 'if the business has a trade name registered at ONAPI', 'wenn der Betrieb einen bei ONAPI eingetragenen Handelsnamen hat'), src: SRC.signos },
      { what: b('Publicación del traspaso', 'Publication of the transfer', 'Veröffentlichung der Übertragung'), by: 'ONAPI', kind: 'state', dop: 1210, when: b('si el negocio tiene un nombre comercial registrado en ONAPI', 'if the business has a trade name registered at ONAPI', 'wenn der Betrieb einen bei ONAPI eingetragenen Handelsnamen hat'), src: SRC.signos },
    ],
    note: b(SCALE.es + ' Si el local se alquila o se vende aparte, sus costos van en ese contrato.', SCALE.en + ' If the premises are leased or sold separately, their costs belong to that contract.', SCALE.de + ' Wird das Ladenlokal gesondert vermietet oder verkauft, gehören dessen Kosten zu jenem Vertrag.'),
  },

  // ---------- startups and equity ----------
  'inversion-startup': { checked: C, items: shares(), note: SHARES_NOTE },
  'plan-acciones-empleados': { checked: C, items: shares(b('cuando se emiten acciones o cuotas a los empleados y se inscribe el cambio', 'when shares or quotas are issued to employees and the change is filed', 'wenn Anteile an Beschäftigte ausgegeben werden und die Änderung eingetragen wird')), note: SHARES_NOTE },

  // ---------- raffles and contests ----------
  sorteos: {
    checked: C,
    items: [
      { what: b('Registro del concurso, rifa o sorteo', 'Registering the contest, raffle or draw', 'Registrierung des Wettbewerbs, der Tombola oder Verlosung'), by: 'Pro Consumidor', kind: 'state', dop: 1500, per: b('por concurso', 'per contest', 'pro Wettbewerb'), src: SRC.concursos },
      { what: b('Tarifa de la rifa', 'Raffle fee', 'Gebühr für die Tombola'), by: 'Ministerio de Hacienda', kind: 'state', pct: 3, of: b('la venta bruta de boletos', 'gross ticket sales', 'des Bruttoerlöses aus dem Losverkauf'), when: b('si se venden boletos (rifa benéfica o no)', 'if tickets are sold (charity raffle or not)', 'wenn Lose verkauft werden (gemeinnützige Tombola oder nicht)'), src: SRC.rifas },
    ],
    note: b('Pro Consumidor pide las bases al menos 21 días antes del lanzamiento. En una rifa con boletos, Hacienda pide la solicitud 30 días antes y cobra su tarifa a más tardar 30 días después del sorteo.',
      'Pro Consumidor needs the rules at least 21 days before launch. For a raffle with tickets, the Ministry of Finance needs the request 30 days before and charges its fee no later than 30 days after the draw.', 'Pro Consumidor verlangt die Teilnahmebedingungen mindestens 21 Tage vor dem Start. Bei einer Tombola mit Losen verlangt das Ministerio de Hacienda (Finanzministerium) den Antrag 30 Tage vorher und erhebt seine Gebühr spätestens 30 Tage nach der Ziehung.'),
  },

  // ---------- donations and sponsorships ----------
  'convenios-donaciones': {
    checked: C,
    items: [
      { what: b('Impuesto sobre donaciones', 'Gift tax', 'Schenkungsteuer'), by: 'DGII', kind: 'state', pct: 27, of: b('el valor de lo donado', 'the value of the gift', 'des Werts der Schenkung'), when: b('si es una donación y quien la recibe no está exento', 'if it is a gift and the recipient is not exempt', 'wenn es eine Schenkung ist und der Empfänger nicht befreit ist'), src: SRC.donation },
    ],
    note: b('Las donaciones a instituciones de caridad reconocidas por el Estado no pagan el impuesto. Un patrocinio a cambio de publicidad no es una donación: su tratamiento fiscal se lo confirmamos al revisar el convenio.',
      'Gifts to charities recognized by the State pay no tax. A sponsorship in exchange for advertising is not a gift: we confirm its tax treatment when we review the agreement.', 'Schenkungen an vom Staat anerkannte gemeinnützige Einrichtungen sind steuerfrei. Ein Sponsoring gegen Werbung ist keine Schenkung: Seine steuerliche Behandlung bestätigen wir bei der Prüfung der Vereinbarung.'),
  },
};
