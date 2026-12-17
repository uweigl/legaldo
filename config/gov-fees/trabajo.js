// Derechos del trabajador: what the State and third parties charge on top of the fee (see README.md here).
// Advice, negotiation and complaints before the Ministry of Labour, the TSS, the AFP or the ARS have no state fee.
// Ministry of Labour amounts and "free" claims checked against each service page on mt.gob.do (2026-12).
// The TSS, AFP, SIPEN and IDOPPRIL claims could not be opened from here (their sites are not reachable): a lawyer confirms them.
// Left out on purpose (no sourced amount yet): services that go to court or need process servers (alguacil),
// whose cost has no current official tariff: demanda-laboral, prestaciones-reclamo, accidente-trabajo,
// muerte-trabajador, cierre-empresa-trabajadores, falso-independiente, defensa-disciplinaria-empleado,
// servidor-publico, carrera-administrativa, docentes-salud-publica.
const b = (es, en) => ({ es, en });
const C = '2026-12';

const ADVICE = b('Es asesoría y redacción: no hay tasas del Estado ni pagos a terceros.', 'It is advice and drafting: there are no government fees or third-party payments.');
const MINISTRY = b('El reclamo se hace por escrito al empleador y, si hace falta, ante el Ministerio de Trabajo, que no cobra por recibir denuncias, inspeccionar ni conciliar. Si el caso termina en el tribunal, eso es el servicio «Demanda laboral ante el tribunal».',
  'The claim is made in writing to the employer and, if needed, to the Ministry of Labour, which does not charge to take complaints, inspect or hold conciliation. If the case ends in court, that is the “Labour lawsuit” service.');
const SOCIAL = b('Las solicitudes y reclamos ante la TSS, la AFP, la ARS, el IDOPPRIL o la SIPEN no tienen costo.', 'Requests and claims to the TSS, the AFP, the ARS, IDOPPRIL or SIPEN have no cost.');
const none = (why) => ({ checked: C, none: true, why });
const SRC = {
  dgt9: { t: 'Ministerio de Trabajo: registro del formulario DGT-9 (suspensión de los efectos del contrato)', u: 'https://mt.gob.do/servicios/registro-de-formulario-dgt-9-suspension-de-los-efectos-del-contrato-de-trabajo/' },
  dgt12: { t: 'Ministerio de Trabajo: registro del formulario DGT-12 (cese de la suspensión)', u: 'https://mt.gob.do/servicios/registro-de-formulario-dgt-12-cese-de-suspension-de-los-efectos-del-contrato-de-trabajo/' },
};

module.exports = {
  'despido-revision': none(ADVICE),
  'contrato-empleado': none(ADVICE),
  'acuerdo-salida': none(ADVICE),
  'cambio-condiciones': none(ADVICE),
  'no-competencia-salida': none(ADVICE),
  'privacidad-trabajo': none(ADVICE),
  ejecutivos: none(ADVICE),
  teletrabajo: none(ADVICE),
  'trabajo-domestico': none(b('Es asesoría y redacción del contrato; la inscripción en la seguridad social no tiene costo (las cotizaciones mensuales son del empleo, no de este servicio).', 'It is advice and drafting the contract; registering with social security is free (the monthly contributions belong to the job, not to this service).')),
  'trabajo-exterior-oferta': none(b('Revisamos el contrato y a quien recluta; presentar un reclamo o una denuncia no tiene tasa.', 'We review the contract and the recruiter; filing a claim or a complaint has no fee.')),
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
      { what: b('Formulario DGT-9 de suspensión de los contratos', 'DGT-9 form to suspend the contracts'), by: 'Ministerio de Trabajo', kind: 'state', dop: 300,
        per: b('por establecimiento, y RD$300 más por cada 25 trabajadores adicionales', 'per workplace, plus RD$300 for every 25 more workers'),
        when: b('si la empresa pide la suspensión', 'if the company files the suspension'), src: SRC.dgt9 },
      { what: b('Formulario DGT-12 de fin de la suspensión', 'DGT-12 form to end the suspension'), by: 'Ministerio de Trabajo', kind: 'state', dop: 300,
        per: b('por establecimiento, y RD$300 más por cada 25 trabajadores adicionales', 'per workplace, plus RD$300 for every 25 more workers'),
        when: b('cuando los trabajadores vuelven', 'when the workers return'), src: SRC.dgt12 },
    ],
    note: b('Cada formulario cubre hasta 25 trabajadores por establecimiento. Si usted es el trabajador suspendido, reclamar ante el Ministerio de Trabajo no tiene costo.',
      'Each form covers up to 25 workers per workplace. If you are the suspended worker, claiming before the Ministry of Labour is free.'),
  },
  'pasantias-menores': none(b('Es asesoría y redacción. El registro del contrato de aprendizaje (DGT-10) y la autorización de trabajo de un menor (DGT-7) en el Ministerio de Trabajo son gratuitos.',
    'It is advice and drafting. Registering the apprenticeship contract (DGT-10) and the work authorisation for a minor (DGT-7) with the Ministry of Labour are free.')),
  'denuncia-ministerio-trabajo': none(b('El Ministerio de Trabajo no cobra por recibir la denuncia ni por la inspección.', 'The Ministry of Labour does not charge for the complaint or the inspection.')),
  'citacion-ministerio-trabajo': none(b('La conciliación en el Ministerio de Trabajo no tiene costo.', 'Conciliation at the Ministry of Labour is free.')),
  'sindicato-trabajadores': none(b('El registro del sindicato en el Ministerio de Trabajo no tiene costo.', 'Registering the union with the Ministry of Labour is free.')),
  'empleador-no-paga-tss': none(SOCIAL),
  'historial-tss': none(SOCIAL),
  'retiro-fondos-afp': none(SOCIAL),
  'pension-afp': none(SOCIAL),
  'enfermedad-licencia-medica': none(SOCIAL),
  'pension-convenio-internacional': none(SOCIAL),
  'pension-servidor-publico': none(b('La solicitud de pensión del Estado y su seguimiento no tienen costo.', 'Applying for and following up a state pension is free.')),
};
