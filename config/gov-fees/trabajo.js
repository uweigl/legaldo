// Derechos del trabajador: what the State and third parties charge on top of the fee (see README.md here).
// Advice, negotiation and complaints before the Ministry of Labour, the TSS, the AFP or the ARS have no state fee.
// Left out on purpose (no sourced amount yet): services that go to court or need process servers (alguacil),
// whose cost has no current official tariff: demanda-laboral, prestaciones-reclamo, accidente-trabajo,
// muerte-trabajador, cierre-empresa-trabajadores, falso-independiente, defensa-disciplinaria-empleado,
// servidor-publico, carrera-administrativa, docentes-salud-publica, pasantias-menores.
const b = (es, en) => ({ es, en });
const C = '2026-12';

const ADVICE = b('Es asesoría y redacción: no hay tasas del Estado ni pagos a terceros.', 'It is advice and drafting: there are no government fees or third-party payments.');
const MINISTRY = b('El reclamo se hace por escrito al empleador y, si hace falta, ante el Ministerio de Trabajo, que no cobra por recibir denuncias, inspeccionar ni conciliar. Si el caso termina en el tribunal, eso es el servicio «Demanda laboral ante el tribunal».',
  'The claim is made in writing to the employer and, if needed, to the Ministry of Labour, which does not charge to take complaints, inspect or hold conciliation. If the case ends in court, that is the “Labour lawsuit” service.');
const SOCIAL = b('Las solicitudes y reclamos ante la TSS, la AFP, la ARS, el IDOPPRIL o la SIPEN no tienen costo.', 'Requests and claims to the TSS, the AFP, the ARS, IDOPPRIL or SIPEN have no cost.');
const none = (why) => ({ checked: C, none: true, why });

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
  'suspension-contrato': none(b('La solicitud de suspensión se presenta al Ministerio de Trabajo, que no cobra por tramitarla.', 'The suspension request is filed with the Ministry of Labour, which does not charge to process it.')),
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
