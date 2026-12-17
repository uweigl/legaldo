// Run and stay compliant (operar): what the State and third parties charge on top of the firm's fee.
// See README.md here. Services whose official amounts could not be confirmed with a source are left out
// on purpose and keep the general note.
const b = (es, en) => ({ es, en });

// Mercantile Registry (Cámara de Comercio y Producción): fees by share capital, in force since 1 Dec 2022.
const CAMARA = { t: 'Cámara de Comercio y Producción de Santo Domingo, tarifario del Registro Mercantil (vigente desde dic. 2022)', u: 'https://www.camarasantodomingo.do/registro-mercantil/Home/Tarifas' };
const BY_CAPITAL = b('según el capital social', 'by share capital');
const renewal = (extra = {}) => Object.assign({
  what: b('Renovación del Registro Mercantil (cada 2 años)', 'Mercantile Registry renewal (every 2 years)'),
  by: 'Cámara de Comercio', kind: 'state', dop: [1700, 66300], per: BY_CAPITAL, src: CAMARA,
}, extra);
const change = (extra = {}) => Object.assign({
  what: b('Inscripción de la modificación en el Registro Mercantil', 'Filing the change at the Mercantile Registry'),
  by: 'Cámara de Comercio', kind: 'state', dop: [800, 30800], per: BY_CAPITAL, src: CAMARA,
}, extra);
const NO_CAPITAL_TAX = b(
  'Desde 2027 ya no se paga el impuesto del 1 % por aumento de capital (Ley 30-26). Un aumento que se registre en 2026 todavía lo paga en la DGII, con un mínimo de RD$1,000.',
  'From 2027 the 1% tax on capital increases is no longer paid (Law 30-26). An increase filed in 2026 still pays it at the DGII, with a RD$1,000 minimum.');

const none = (es, en) => ({ checked: '2026-12', none: true, why: b(es, en) });
const ADVICE = ['Es asesoría y redacción del abogado: no hay tasas del Estado ni pagos a terceros.', 'This is legal advice and drafting: there are no state fees or third-party costs.'];
const DGII_FREE = ['Las solicitudes y respuestas ante la DGII no tienen costo. Lo que se pague es el impuesto que ya se debía, no un costo del servicio.', 'Filings and responses at the DGII are free. Any payment is tax that was already owed, not a cost of the service.'];
const LABOUR = ['Es asesoría y gestión laboral: no hay tasas del Estado. Salarios, prestaciones o cotizaciones son obligaciones de la empresa, no costos del servicio.', 'This is employment advice and handling: there are no state fees. Wages, severance or contributions are the company’s own obligations, not costs of the service.'];

module.exports = {
  cumplimiento: {
    checked: '2026-12',
    items: [renewal()],
    note: b('Si hay renovaciones atrasadas, la Cámara cobra cada una por separado. Inscribir el acta de la asamblea anual no tiene otro cargo si no cambia datos del registro.',
      'If renewals are overdue, the Chamber charges each one separately. Filing the annual meeting minutes has no other charge if no registry details change.'),
  },
  modificacion: {
    checked: '2026-12',
    items: [
      change({ per: b('por cada modificación, según el capital social', 'per change, by share capital') }),
      { what: b('Traslado del domicilio a otra provincia', 'Moving the registered office to another province'), by: 'Cámara de Comercio', kind: 'state', dop: 1000,
        when: b('si la empresa se muda a otra provincia', 'if the company moves to another province'), src: CAMARA },
      { what: b('Certificado del nuevo nombre comercial', 'Certificate for the new trade name'), by: 'ONAPI', kind: 'state', dop: 4775,
        when: b('si cambia el nombre de la empresa', 'if the company changes its name'),
        src: { t: 'DGII, guía «Cómo formalizar tu negocio» (costo del certificado de nombre comercial de ONAPI)', u: 'https://dgii.gov.do/publicacionesOficiales/bibliotecaVirtual/contribuyentes/rnc/Documents/Como-formalizar-tu-negocio.pdf' } },
    ],
    note: b('Si un aumento de capital hace pasar la empresa a otro tramo, la Cámara cobra la tarifa del nuevo capital menos lo ya pagado. ' + NO_CAPITAL_TAX.es,
      'If a capital increase moves the company to another bracket, the Chamber charges the rate for the new capital minus what was already paid. ' + NO_CAPITAL_TAX.en),
  },
  actas: {
    checked: '2026-12',
    items: [change({ what: b('Inscripción del acta en el Registro Mercantil', 'Filing the minutes at the Mercantile Registry'),
      when: b('solo si el acta cambia datos inscritos (gerentes, socios, capital)', 'only if the minutes change registered details (managers, partners, capital)') })],
    note: b('Un acta solo para el banco o para un poder normalmente no se inscribe y no tiene costo aparte.', 'Minutes only for a bank or a power of attorney are usually not filed and have no separate cost.'),
  },
  certificaciones: {
    checked: '2026-12',
    items: [
      { what: b('Certificación de la DGII (por ejemplo, estar al día)', 'DGII certificate (for example, tax good standing)'), by: 'DGII', kind: 'state', dop: 300,
        per: b('por certificación', 'per certificate'),
        src: { t: 'DGII, instructivo de solicitud de certificaciones por la Oficina Virtual', u: 'https://dgii.gov.do/publicacionesOficiales/bibliotecaVirtual/contribuyentes/oficinaVirtual/Documents/Instructivo%20solicitud%20de%20certificaciones%20a%20trav%C3%A9s%20de%20la%20OFV.pdf' } },
      { what: b('Copia certificada del Registro Mercantil', 'Certified copy from the Mercantile Registry'), by: 'Cámara de Comercio', kind: 'state', dop: 500,
        per: b('por copia', 'per copy'), src: CAMARA },
    ],
    note: b('La certificación de inscripción en el RNC de la DGII es gratis. La certificación de la TSS se pide en línea en el SUIR.',
      'The DGII certificate of RNC registration is free. The TSS certificate is requested online through SUIR.'),
  },
  regularizacion: {
    checked: '2026-12',
    items: [renewal({ per: b('por cada renovación pendiente, según el capital social', 'per overdue renewal, by share capital') })],
    note: b('Los recargos e intereses de la DGII por declaraciones atrasadas dependen de cada caso y se los mostramos antes de pagar; son impuestos que ya se debían.',
      'DGII surcharges and interest for late returns depend on the case and we show them to you before paying; they are tax that was already owed.'),
  },

  'beneficiario-final': none('La declaración de beneficiario final se presenta en la DGII sin costo.', 'The beneficial owner declaration is filed at the DGII free of charge.'),
  ncf: Object.assign(none('La DGII asigna los comprobantes fiscales (NCF y e-CF) sin costo.', 'The DGII assigns tax receipt numbers (NCF and e-CF) free of charge.'),
    { note: b('Si factura electrónicamente con un proveedor privado de software, ese servicio se paga aparte al proveedor.', 'If you invoice electronically through private software, that service is paid to the provider.') }),
  empleador: none('La inscripción como empleador en la TSS y el registro ante el Ministerio de Trabajo no tienen costo.', 'Registering as an employer with the TSS and the Ministry of Labour is free of charge.'),
  'consulta-dgii': none('La consulta técnica a la DGII es gratuita (catálogo de servicios de la DGII).', 'A formal ruling request to the DGII is free (DGII service catalogue).'),
  'proveedor-estado': Object.assign(none('La inscripción en el Registro de Proveedores del Estado es gratuita (Dirección General de Contrataciones Públicas).', 'Registering as a State supplier is free (Public Procurement Directorate).'),
    { note: b('Algunas licitaciones piden una garantía bancaria o póliza de seriedad de la oferta; su costo lo fija el banco o la aseguradora.', 'Some tenders require a bank guarantee or bid bond; its cost is set by the bank or insurer.') }),

  fiscal: none(...DGII_FREE),
  'fiscalizacion-dgii': none(...DGII_FREE),
  'diagnostico-fiscal': none(...ADVICE),
  'precios-transferencia': none(...DGII_FREE),
  'anticipos-activos': none(...DGII_FREE),
  'reembolso-impuestos': none(...DGII_FREE),
  'cese-temporal': none('Comunicar el cese a la DGII no tiene costo.', 'Notifying the DGII of the pause is free of charge.'),
  'datos-personales': none(...ADVICE),
  lavado: none(...ADVICE),
  'lavado-inspecciones': none('La inscripción como sujeto obligado y los reportes ante el supervisor no tienen costo.', 'Registering as an obliged entity and filing reports with the supervisor are free of charge.'),
  'gobierno-corporativo': none(...ADVICE),
  'consumo-empresas': none(...ADVICE),
  'comercio-electronico': none(...ADVICE),
  'practica-medica': none(...ADVICE),
  anticorrupcion: none(...ADVICE),
  ciberseguridad: none(...ADVICE),
  'comercio-internacional': none(...ADVICE),
  'responsabilidad-gerentes': none(...ADVICE),
  'acuerdo-acreedores': none('Es negociación del abogado con sus acreedores: no hay tasas del Estado.', 'This is the lawyer negotiating with your creditors: there are no state fees.'),
  'videovigilancia-empleados': none(...ADVICE),
  'marketing-directo': none(...ADVICE),
  'sanciones-internacionales': none(...ADVICE),
  'origen-fondos': none('Organizamos documentos que usted ya tiene: no hay tasas del Estado.', 'We organise documents you already have: there are no state fees.'),
  'libre-competencia': none('Los procedimientos ante Pro-Competencia no cobran tasas.', 'Proceedings before the competition authority (Pro-Competencia) charge no fees.'),
  'defensa-proconsumidor': none('Responder reclamos e inspecciones de Pro Consumidor no tiene tasas. Una multa, si la hay, no es un costo del servicio.', 'Answering Pro Consumidor complaints and inspections has no fees. A fine, if any, is not a cost of the service.'),
  'cooperativa-operacion': none(...ADVICE),
  'inspeccion-trabajo': none(...LABOUR),
  'auditoria-laboral': none(...LABOUR),
  sindicatos: none(...LABOUR),
  'seguridad-salud-trabajo': none(...LABOUR),
  'reduccion-personal': none(...LABOUR),
  'sustitucion-empleador': none(...LABOUR),
  tercerizacion: none(...LABOUR),
  'deuda-tss': none('Revisar e impugnar la deuda y pedir un acuerdo de pago no tiene costo. Lo que se pague a la TSS es la deuda misma.', 'Reviewing and disputing the debt and asking for a payment plan is free. What is paid to the TSS is the debt itself.'),
  'empleador-extranjero-sin-entidad': none(...ADVICE),
  'planes-compensacion': none(...LABOUR),
  'accidente-empleador': none('Reportar el accidente al seguro de riesgos laborales no tiene costo.', 'Reporting the accident to the occupational risk insurer is free of charge.'),
  'investigacion-queja-acoso': none(...LABOUR),
  'embargo-salario-empleador': none(...LABOUR),
};
