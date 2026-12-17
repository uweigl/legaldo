// Derechos del trabajador: what the State and third parties charge on top of the fee (see README.md here).
// Advice, negotiation and complaints before the Ministry of Labour, the TSS, the AFP or the ARS have no state fee.
// Ministry of Labour amounts and "free" claims checked against each service page on mt.gob.do (2026-12).
// The TSS, AFP, SIPEN and IDOPPRIL claims could not be opened from here (their sites are not reachable): a lawyer confirms them.
// Labour court cases: Código de Trabajo art. 729.3 frees the acts and documents of labour proceedings (administrative
// and judicial) from taxes and fees of any kind (text published by the Ministry of Labour, checked 2026-12). The alguacil's
// own fee has no official tariff, so it is explained in a note, not listed with an amount.
// Left out on purpose (no sourced amount yet): public servants' cases, which go before the MAP and the administrative
// court (servidor-publico, carrera-administrativa, docentes-salud-publica).
const b = (es, en, de) => (de ? { es, en, de } : { es, en });
const C = '2026-12';

const ADVICE = b('Es asesoría y redacción: no hay tasas del Estado ni pagos a terceros.', 'It is advice and drafting: there are no government fees or third-party payments.', 'Es geht um Beratung und Entwurf: Es fallen keine staatlichen Gebühren und keine Zahlungen an Dritte an.');
const MINISTRY = b('El reclamo se hace por escrito al empleador y, si hace falta, ante el Ministerio de Trabajo, que no cobra por recibir denuncias, inspeccionar ni conciliar. Si el caso termina en el tribunal, eso es el servicio «Demanda laboral ante el tribunal».',
  'The claim is made in writing to the employer and, if needed, to the Ministry of Labour, which does not charge to take complaints, inspect or hold conciliation. If the case ends in court, that is the “Labour lawsuit” service.', 'Die Forderung wird schriftlich an den Arbeitgeber gerichtet und, wenn nötig, an das Ministerio de Trabajo (Arbeitsministerium), das für die Aufnahme von Beschwerden, Inspektionen und Schlichtung nichts berechnet. Endet der Fall vor Gericht, ist das die Leistung „Arbeitsrechtliche Klage“.');
const SOCIAL = b('Las solicitudes y reclamos ante la TSS, la AFP, la ARS, el IDOPPRIL o la SIPEN no tienen costo.', 'Requests and claims to the TSS, the AFP, the ARS, IDOPPRIL or SIPEN have no cost.', 'Anträge und Beschwerden bei TSS, AFP, ARS, IDOPPRIL oder SIPEN sind kostenlos.');
const none = (why) => ({ checked: C, none: true, why });
const SRC = {
  dgt9: { t: 'Ministerio de Trabajo: registro del formulario DGT-9 (suspensión de los efectos del contrato)', u: 'https://mt.gob.do/servicios/registro-de-formulario-dgt-9-suspension-de-los-efectos-del-contrato-de-trabajo/' },
  ct729: { t: 'Código de Trabajo, art. 729.3: las actas y documentos del procedimiento administrativo y judicial en materia de trabajo están libres de impuestos y derechos', u: 'https://mt.gob.do/wp-content/uploads/2024/07/codigo_de_trabajo.pdf' },
  dgt12: { t: 'Ministerio de Trabajo: registro del formulario DGT-12 (cese de la suspensión)', u: 'https://mt.gob.do/servicios/registro-de-formulario-dgt-12-cese-de-suspension-de-los-efectos-del-contrato-de-trabajo/' },
};

// Labour proceedings: free of taxes and fees; the alguacil is paid apart (no official tariff).
const LABOUR_FREE = (when) => ({ what: b('Impuestos y tasas sobre los actos del proceso laboral', 'Taxes and fees on the acts of the labour case', 'Steuern und Gebühren auf die Akte des arbeitsrechtlichen Verfahrens'), by: 'Ministerio de Trabajo y tribunales de trabajo', kind: 'state', dop: 0, ...(when ? { when } : {}), src: SRC.ct729 });
const ALGUACIL = b('El proceso laboral no paga impuestos ni tasas. Sí se paga al alguacil por cada acto que notifica (la demanda, la sentencia); el alguacil no tiene tarifa oficial y cada uno fija su precio, así que se lo indicamos por escrito antes de cada paso.',
  'Labour proceedings pay no taxes or fees. The alguacil (process server) is paid for each act served (the claim, the judgment); there is no official tariff and each sets a price, so we tell you in writing before each step.', 'Arbeitsrechtliche Verfahren sind frei von Steuern und Gebühren. Der alguacil (Gerichtsvollzieher) wird für jeden zugestellten Akt bezahlt (Klage, Urteil); es gibt keinen amtlichen Tarif, und jeder legt seinen Preis fest; deshalb nennen wir ihn Ihnen vor jedem Schritt schriftlich.');
const labourCase = (when) => ({ checked: C, items: [LABOUR_FREE(when)], note: ALGUACIL });
const IF_COURT = b('ante el Ministerio de Trabajo o el tribunal de trabajo', 'before the Ministry of Labour or the labour court', 'vor dem Ministerio de Trabajo oder dem Arbeitsgericht');

module.exports = {
  'demanda-laboral': labourCase(),
  'prestaciones-reclamo': labourCase(IF_COURT),
  'muerte-trabajador': labourCase(IF_COURT),
  'cierre-empresa-trabajadores': labourCase(IF_COURT),
  'falso-independiente': labourCase(IF_COURT),
  'accidente-trabajo': { checked: C, items: [LABOUR_FREE(b('si se reclama al empleador ante el Ministerio de Trabajo o el tribunal de trabajo', 'if the employer is claimed against before the Ministry of Labour or the labour court', 'wenn der Arbeitgeber vor dem Ministerio de Trabajo oder dem Arbeitsgericht in Anspruch genommen wird'))],
    note: b(ALGUACIL.es + ' Las solicitudes ante el IDOPPRIL, si tienen algún costo, se lo confirmamos al revisar el caso.', ALGUACIL.en + ' We confirm any cost of requests to IDOPPRIL when we review the case.', ALGUACIL.de + ' Ob Anträge beim IDOPPRIL etwas kosten, bestätigen wir bei der Prüfung des Falls.') },
  'defensa-disciplinaria-empleado': none(b('Es defensa ante la propia empresa: no hay tasas del Estado ni pagos a terceros. Si el caso termina ante el tribunal de trabajo, ese proceso está libre de impuestos y tasas (Código de Trabajo, art. 729).',
    'It is a defence before the company itself: there are no government fees or third-party payments. If it ends in the labour court, those proceedings are free of taxes and fees (Labour Code, art. 729).', 'Es ist eine Verteidigung gegenüber dem Unternehmen selbst: Es fallen keine staatlichen Gebühren und keine Zahlungen an Dritte an. Endet es vor dem Arbeitsgericht, ist dieses Verfahren frei von Steuern und Gebühren (Código de Trabajo, Art. 729).')),
  'despido-revision': none(ADVICE),
  'contrato-empleado': none(ADVICE),
  'acuerdo-salida': none(ADVICE),
  'cambio-condiciones': none(ADVICE),
  'no-competencia-salida': none(ADVICE),
  'privacidad-trabajo': none(ADVICE),
  ejecutivos: none(ADVICE),
  teletrabajo: none(ADVICE),
  'trabajo-domestico': none(b('Es asesoría y redacción del contrato; la inscripción en la seguridad social no tiene costo (las cotizaciones mensuales son del empleo, no de este servicio).', 'It is advice and drafting the contract; registering with social security is free (the monthly contributions belong to the job, not to this service).', 'Es geht um Beratung und den Vertragsentwurf; die Anmeldung bei der Sozialversicherung ist kostenlos (die monatlichen Beiträge gehören zum Arbeitsverhältnis, nicht zu dieser Leistung).')),
  'trabajo-exterior-oferta': none(b('Revisamos el contrato y a quien recluta; presentar un reclamo o una denuncia no tiene tasa.', 'We review the contract and the recruiter; filing a claim or a complaint has no fee.', 'Wir prüfen den Vertrag und den Vermittler; eine Forderung oder Anzeige einzureichen ist gebührenfrei.')),
  'trabajador-extranjero-derechos': none(MINISTRY),
  'acoso-laboral': none(MINISTRY),
  maternidad: none(MINISTRY),
  bonificacion: none(MINISTRY),
  'salarios-atrasados': none(MINISTRY),
  'propina-legal': none(MINISTRY),
  'trabajo-plataformas': none(MINISTRY),
  'conductores-plataformas': none(MINISTRY),
  'suspension-contrato': {
    checked: C,
    items: [
      { what: b('Formulario DGT-9 de suspensión de los contratos', 'DGT-9 form to suspend the contracts', 'Formular DGT-9 zur Aussetzung der Verträge'), by: 'Ministerio de Trabajo', kind: 'state', dop: 300,
        per: b('por establecimiento, y RD$300 más por cada 25 trabajadores adicionales', 'per workplace, plus RD$300 for every 25 more workers', 'pro Arbeitsstätte, plus RD$300 je weitere 25 Beschäftigte'),
        when: b('si la empresa pide la suspensión', 'if the company files the suspension', 'wenn das Unternehmen die Aussetzung beantragt'), src: SRC.dgt9 },
      { what: b('Formulario DGT-12 de fin de la suspensión', 'DGT-12 form to end the suspension', 'Formular DGT-12 zur Beendigung der Aussetzung'), by: 'Ministerio de Trabajo', kind: 'state', dop: 300,
        per: b('por establecimiento, y RD$300 más por cada 25 trabajadores adicionales', 'per workplace, plus RD$300 for every 25 more workers', 'pro Arbeitsstätte, plus RD$300 je weitere 25 Beschäftigte'),
        when: b('cuando los trabajadores vuelven', 'when the workers return', 'wenn die Beschäftigten zurückkehren'), src: SRC.dgt12 },
    ],
    note: b('Cada formulario cubre hasta 25 trabajadores por establecimiento. Si usted es el trabajador suspendido, reclamar ante el Ministerio de Trabajo no tiene costo.',
      'Each form covers up to 25 workers per workplace. If you are the suspended worker, claiming before the Ministry of Labour is free.', 'Jedes Formular deckt bis zu 25 Beschäftigte pro Arbeitsstätte. Sind Sie der ausgesetzte Beschäftigte, ist die Beschwerde beim Ministerio de Trabajo kostenlos.'),
  },
  'pasantias-menores': none(b('Es asesoría y redacción. El registro del contrato de aprendizaje (DGT-10) y la autorización de trabajo de un menor (DGT-7) en el Ministerio de Trabajo son gratuitos.',
    'It is advice and drafting. Registering the apprenticeship contract (DGT-10) and the work authorisation for a minor (DGT-7) with the Ministry of Labour are free.', 'Es geht um Beratung und Entwurf. Die Eintragung des Ausbildungsvertrags (DGT-10) und die Arbeitserlaubnis für Minderjährige (DGT-7) beim Ministerio de Trabajo sind kostenlos.')),
  'denuncia-ministerio-trabajo': none(b('El Ministerio de Trabajo no cobra por recibir la denuncia ni por la inspección.', 'The Ministry of Labour does not charge for the complaint or the inspection.', 'Das Ministerio de Trabajo berechnet nichts für die Beschwerde oder die Inspektion.')),
  'citacion-ministerio-trabajo': none(b('La conciliación en el Ministerio de Trabajo no tiene costo.', 'Conciliation at the Ministry of Labour is free.', 'Die Schlichtung beim Ministerio de Trabajo ist kostenlos.')),
  'sindicato-trabajadores': none(b('El registro del sindicato en el Ministerio de Trabajo no tiene costo.', 'Registering the union with the Ministry of Labour is free.', 'Die Eintragung der Gewerkschaft beim Ministerio de Trabajo ist kostenlos.')),
  'empleador-no-paga-tss': none(SOCIAL),
  'historial-tss': none(SOCIAL),
  'retiro-fondos-afp': none(SOCIAL),
  'pension-afp': none(SOCIAL),
  'enfermedad-licencia-medica': none(SOCIAL),
  'pension-convenio-internacional': none(SOCIAL),
  'pension-servidor-publico': none(b('La solicitud de pensión del Estado y su seguimiento no tienen costo.', 'Applying for and following up a state pension is free.', 'Antrag und Verfolgung einer staatlichen Rente sind kostenlos.')),
};
