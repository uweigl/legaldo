// Everything the <head> needs for search engines and link previews: title, description, canonical URL,
// hreflang alternates, robots and social tags. views/partials/top.ejs only prints what this builds.
//
// How a page uses it: nothing is required. `res.render(view, { title })` is enough. A page may also pass
//   description  { es, en } or a string already in the request language (120-160 characters reads best)
//   metaTitle    the full <title> when "title · Juris" is not what the page wants
//   canonical    a path (with any content-defining query) when it differs from the requested path
//   noindex      true to keep the page out of search engines
//   onlyLang     'es' when the page's own text exists in Spanish alone (a law's official text): the Spanish address is the
//                canonical in every language, so three copies of the same text never compete
//   ogType       'article' for guides and similar (default 'website')
//   ogImage      a path to a raster image for link previews
//
// Language: the same URL serves Spanish or English by cookie, which a search engine cannot index twice.
// `?hl=en` / `?hl=es` fixes the language for that request, so each language has an address of its own:
//   Spanish  -> /ruta            (also x-default: without ?hl the visitor's own preference decides)
//   English  -> /ruta?hl=en
// The canonical follows the language actually rendered, so the two versions never compete.
const fs = require('node:fs');
const path = require('node:path');
const firm = require('../config/firm');
const sec = require('./security');
const { helpers } = require('./format');
const { BASE_URL } = require('./notify');
const T = require('./tools');

const b = (es, en, de) => (de ? { es, en, de } : { es, en });
const TITLE_MAX = 60;
const DESC_MAX = 160;

// The home page leads with the name and says what the firm is: "Juris · Firma de abogados digital en República Dominicana".
const HOME_TITLE = b(`${firm.name} · ${firm.descriptor.es} en República Dominicana`, `${firm.name} · ${firm.descriptor.en} in the Dominican Republic`, `${firm.name} · ${firm.descriptor.de || 'Digitale Anwaltskanzlei'} in der Dominikanischen Republik`);
const DEFAULT_DESCRIPTION = b(
  'Oficina de abogados 100% digital en la República Dominicana. Precios claros, seguimiento en línea de su caso y atención desde cualquier país.',
  'A fully digital law firm in the Dominican Republic. Clear pricing, online case tracking and service from any country you live in.',
  'Eine vollständig digitale Anwaltskanzlei in der Dominikanischen Republik. Klare Preise, Ihr Fall online verfolgt und Betreuung aus jedem Land.'
);

// Used when the page does not pass its own description. Keep each between 120 and 160 characters.
const DESCRIPTIONS = {
  '/': b(
    'Oficina de abogados 100% digital en la República Dominicana: empresas, marcas, inmuebles, familia y herencias. Precios claros y su caso siempre en línea.',
    'A fully digital law firm in the Dominican Republic: companies, trademarks, real estate, family and estates. Clear pricing and your case always online.',
    'Vollständig digitale Kanzlei in der Dominikanischen Republik: Unternehmen, Marken, Immobilien, Familie, Erbschaften. Klare Preise, Ihr Fall immer online.'
  ),
  '/servicios': b(
    'Servicios legales en la República Dominicana con el precio a la vista: constitución de empresas, marcas, contratos, inmuebles, familia, herencias y más.',
    'Legal services in the Dominican Republic with the price in plain view: company formation, trademarks, contracts, real estate, family, estates and more.',
    'Rechtsberatung in der Dominikanischen Republik mit sichtbarem Preis: Firmengründung, Marken, Verträge, Immobilien, Familie, Erbschaften und mehr.'
  ),
  '/herramientas': b(
    'Herramientas legales gratuitas para la República Dominicana: tipo de empresa, nombre comercial, clase de marca, prestaciones laborales y chequeos.',
    'Free legal tools for the Dominican Republic: company type, business name, trademark class, severance estimate and compliance checks. No sign-up.',
    'Kostenlose Rechtswerkzeuge für die Dominikanische Republik: Unternehmensform, Firmenname, Markenklasse, Abfindung und Checks. Ohne Anmeldung.'
  ),
  '/herramientas/tipo-de-empresa': b(
    'Responda cinco preguntas y vea qué tipo de empresa dominicana se ajusta a su negocio: SRL, EIRL, SAS, sucursal, persona física o asociación sin fines de lucro.',
    'Answer five questions and see which Dominican company type fits your business: SRL, EIRL, SAS, a branch, sole proprietorship or a nonprofit association.',
    'Fünf Fragen zeigen, welche dominikanische Unternehmensform passt: SRL, EIRL, SAS, Zweigniederlassung, Einzelunternehmer oder gemeinnütziger Verein.'
  ),
  '/herramientas/requisitos-constitucion': b(
    'Documentos, pasos e instituciones para constituir una empresa en la República Dominicana, según el tipo: SRL, EIRL, SAS, persona física o asociación.',
    'Documents, steps and agencies involved in forming a company in the Dominican Republic, by type: SRL, EIRL, SAS, sole proprietorship or nonprofit.',
    'Dokumente, Schritte und Behörden für eine Firmengründung in der Dominikanischen Republik, nach Rechtsform: SRL, EIRL, SAS, Einzelunternehmer, Verein.'
  ),
  '/herramientas/nombre-empresa': b(
    'Genere ideas de nombre para su empresa y revise las reglas básicas de un nombre comercial en la República Dominicana antes de solicitarlo. Gratis.',
    'Generate name ideas for your company and check the basic rules for a business name in the Dominican Republic before you apply. Free to use.',
    'Finden Sie Namensideen für Ihr Unternehmen und prüfen Sie die Grundregeln für einen Firmennamen in der Dominikanischen Republik. Kostenlos.'
  ),
  '/herramientas/clase-marca': b(
    'Escriba su producto o servicio y encuentre en cuál de las 45 clases de la Clasificación de Niza corresponde registrar su marca. Herramienta gratuita.',
    'Type your product or service and find which of the 45 Nice Classification classes your trademark belongs in. A free tool, no sign-up needed.',
    'Geben Sie Ihr Produkt oder Ihre Dienstleistung ein und finden Sie die passende der 45 Nizza-Klassen für Ihre Marke. Kostenlos, ohne Anmeldung.'
  ),
  '/herramientas/salud-empresa': b(
    'Doce preguntas para detectar pendientes legales y de cumplimiento en su empresa dominicana: registros, asambleas, impuestos, empleados y contratos.',
    'Twelve questions to spot legal and compliance gaps in your Dominican company: registrations, meetings, taxes, employees and contracts. Free.',
    'Zwölf Fragen zu Lücken in Recht und Compliance Ihrer dominikanischen Firma: Register, Versammlungen, Steuern, Mitarbeiter, Verträge. Kostenlos.'
  ),
  '/herramientas/plan-patrimonial': b(
    'Revise lo esencial de su planificación patrimonial en la República Dominicana: testamento, poderes, bienes y familia. Chequeo gratuito y orientativo.',
    'Review the essentials of your estate plan in the Dominican Republic: will, powers of attorney, assets and family. A free, informational check.',
    'Prüfen Sie das Wesentliche Ihrer Nachlassplanung in der Dominikanischen Republik: Testament, Vollmachten, Vermögen, Familie. Kostenlos.'
  ),
  '/herramientas/revisar-alquiler': b(
    'Revise su contrato de alquiler antes de firmar o renovar: depósito, aumentos, reparaciones, fiador y registro. Diez preguntas, gratis y sin registro.',
    'Check your lease before you sign or renew: deposit, rent increases, repairs, guarantor and registration. Ten free questions, no sign-up.',
    'Prüfen Sie Ihren Mietvertrag vor Unterschrift oder Verlängerung: Kaution, Erhöhungen, Reparaturen, Bürge, Registrierung. Zehn Fragen, kostenlos.'
  ),
  '/herramientas/revisar-contrato-trabajo': b(
    'Revise su contrato de trabajo en República Dominicana: salario, horario, tipo de contrato, TSS y cláusulas de renuncia. Ocho preguntas, gratis.',
    'Check your Dominican employment contract: salary, hours, contract type, social security and waiver clauses. Eight free questions.',
    'Prüfen Sie Ihren dominikanischen Arbeitsvertrag: Gehalt, Arbeitszeit, Vertragsart, Sozialversicherung, Verzichtsklauseln. Acht Fragen, kostenlos.'
  ),
  '/herramientas/cartas': b(
    'Modelos gratis de carta de renuncia, para reclamar prestaciones o el salario de Navidad y para cobrar un alquiler en República Dominicana. Llene e imprima.',
    'Free Dominican letter templates: resignation, severance claim, rent demand and Christmas salary claim. Fill in your details and print.',
    'Kostenlose dominikanische Briefvorlagen: Kündigung, Abfindung, Mietmahnung und Weihnachtsgehalt. Daten eintragen und drucken.'
  ),
  '/herramientas/vacaciones-preaviso': b(
    'Calcule cuántos días de vacaciones le tocan y el preaviso que debe dar o recibir en República Dominicana, con su valor en pesos. Gratis.',
    'Work out your vacation days and the notice you must give or receive in the Dominican Republic, with its value in pesos. Free.',
    'Berechnen Sie Ihre Urlaubstage und die Kündigungsfrist in der Dominikanischen Republik, mit ihrem Wert in Pesos. Kostenlos.'
  ),
  '/herramientas/plazos-para-reclamar': b(
    '¿Hasta cuándo puede reclamar un despido, horas extra o un accidente en República Dominicana? Vea el plazo legal y su fecha límite.',
    'How long do you have to claim for a dismissal, overtime or an accident in the Dominican Republic? See the legal deadline and your last day.',
    'Bis wann können Sie in der Dominikanischen Republik Kündigung, Überstunden oder einen Unfall geltend machen? Frist und letzter Tag.'
  ),
  '/herramientas/pension-alimentaria': b(
    'Pensión alimentaria en República Dominicana: qué cubre, cómo se fija el monto, dónde se pide y qué hacer si no le pagan. Guía gratis paso a paso.',
    'Child support in the Dominican Republic: what it covers, how the amount is set, where to file and what to do if it is not paid.',
    'Kindesunterhalt in der Dominikanischen Republik: was er abdeckt, wie der Betrag festgelegt wird, wo man ihn beantragt und was bei Nichtzahlung hilft.'
  ),
  '/herramientas/quien-hereda': b(
    '¿Quién hereda en República Dominicana? Orden de herederos, partes iguales entre hijos, cuánto puede dejar un testamento y el impuesto sucesoral.',
    'Who inherits in the Dominican Republic? Order of heirs, equal shares among children, what a will can leave and the inheritance tax.',
    'Wer erbt in der Dominikanischen Republik? Erbfolge, gleiche Anteile der Kinder, was ein Testament vererben kann und die Erbschaftsteuer.'
  ),
  '/herramientas/requisitos-tramites': b(
    'Requisitos y costos 2026 para renovar pasaporte y cédula, sacar actas de la JCE y apostillar documentos en República Dominicana, con enlace oficial.',
    '2026 requirements and fees to renew a Dominican passport and ID card, get JCE certificates and apostille documents, with official links.',
    'Voraussetzungen und Gebühren 2026: dominikanischen Pass und Ausweis erneuern, JCE-Urkunden beantragen, Apostille, mit offiziellen Links.'
  ),
  '/herramientas/salario-de-navidad': b(
    'Calculadora de salario de Navidad (doble sueldo o regalía pascual) en República Dominicana: cuánto le toca, proporcional si no trabajó todo el año, y fecha límite de pago.',
    'Christmas salary (double pay) calculator for the Dominican Republic: how much you are owed, pro rata if you did not work the whole year, and the payment deadline.',
    'Rechner für das Weihnachtsgehalt (doble sueldo) in der Dominikanischen Republik: Betrag, anteilig bei weniger als einem Jahr, und Zahlungsfrist.'
  ),
  '/herramientas/costos-compra-inmueble': b(
    'Calcule el impuesto de transferencia inmobiliaria (3%) y los costos de comprar una casa, apartamento o solar en República Dominicana antes de firmar.',
    'Work out the 3% property transfer tax and the costs of buying a house, apartment or plot in the Dominican Republic before you sign.',
    'Berechnen Sie die Grunderwerbsteuer (3 %) und die Kosten für Haus, Wohnung oder Grundstück in der Dominikanischen Republik vor der Unterschrift.'
  ),
  '/herramientas/desde-el-exterior': b(
    'Dominicanos en el exterior: vea qué trámites puede hacer sin viajar con un poder, y si necesita apostilla o legalización consular según el país donde vive.',
    'Dominicans abroad: see which procedures you can do without travelling using a power of attorney, and whether you need an apostille or consular legalization.',
    'Dominikaner im Ausland: Welche Verfahren mit Vollmacht ohne Reise möglich sind und ob Sie eine Apostille oder konsularische Legalisation brauchen.'
  ),
  '/herramientas/prestaciones-laborales': b(
    'Calculadora orientativa de prestaciones laborales en la República Dominicana: preaviso, cesantía, vacaciones y salario de Navidad. Gratis y sin registro.',
    'An indicative severance calculator for the Dominican Republic: notice, severance pay, vacation and Christmas salary. Free, with no sign-up needed.',
    'Orientierender Abfindungsrechner für die Dominikanische Republik: Kündigungsfrist, Abfindung, Urlaub und Weihnachtsgehalt. Kostenlos, ohne Anmeldung.'
  ),
  '/herramientas/horas-extra': b(
    'Calcule cuánto le deben por horas extra en República Dominicana: 35 % más de 44 a 68 horas semanales y el doble después (art. 203). Gratis, sin registro.',
    'Work out what you are owed for overtime in the Dominican Republic: 35% more from 44 to 68 hours a week and double beyond (art. 203). Free, no sign-up.',
    'Überstunden in der Dominikanischen Republik: 35 % mehr von 44 bis 68 Wochenstunden, danach das Doppelte (Art. 203). Kostenlos, ohne Anmeldung.'
  ),
  '/herramientas/bonificacion': b(
    'Calcule el máximo de bonificación que le toca en República Dominicana: 45 o 60 días de salario según su antigüedad, y la fecha en que deben pagarla.',
    'Work out the most profit-sharing bonus you can get in the Dominican Republic: 45 or 60 days of salary by length of service, and when it is due.',
    'Berechnen Sie die höchste Gewinnbeteiligung in der Dominikanischen Republik: 45 oder 60 Tageslöhne je nach Betriebszugehörigkeit, und wann sie fällig ist.'
  ),
  '/herramientas/estatutos-socios': b(
    'Compruebe si los estatutos y el acuerdo de socios de su empresa cubren lo que suele causar conflictos: salidas, decisiones, aportes y dividendos.',
    'Check whether your bylaws and partner agreement cover what usually causes disputes: exits, decision-making, contributions and dividends. Free.',
    'Prüfen Sie, ob Satzung und Gesellschaftervereinbarung abdecken, was oft Streit auslöst: Austritt, Entscheidungen, Einlagen und Dividenden. Kostenlos.'
  ),
  '/herramientas/formalidades-societarias': b(
    'Chequeo de las formalidades que mantienen separada su empresa de su patrimonio personal: asambleas, libros, registros y cuentas. Gratis y orientativo.',
    'A check of the formalities that keep your company separate from your personal assets: meetings, books, registrations and accounts. Free to use.',
    'Check der Formalitäten, die Ihr Unternehmen von Ihrem Privatvermögen trennen: Versammlungen, Bücher, Register und Konten. Kostenlos.'
  ),
  '/herramientas/registro-empleador': b(
    'Lista de registros y obligaciones antes y después de contratar a su primer empleado en la República Dominicana. Herramienta gratuita y orientativa.',
    'A checklist of registrations and duties before and after hiring your first employee in the Dominican Republic. A free, informational tool.',
    'Checkliste der Registrierungen und Pflichten vor und nach Ihrem ersten Mitarbeiter in der Dominikanischen Republik. Kostenloses Werkzeug.'
  ),
  '/herramientas/salud-contable': b(
    'Ocho preguntas sobre los registros, comprobantes y declaraciones de su negocio para saber si su orden contable y fiscal está al día. Chequeo gratuito.',
    'Eight questions about your business records, receipts and returns to see whether your bookkeeping and tax housekeeping are in order. Free check.',
    'Acht Fragen zu Unterlagen, Belegen und Erklärungen Ihres Unternehmens: Sind Buchhaltung und Steuern in Ordnung? Kostenloser Check.'
  ),
  '/herramientas/calendario-cumplimiento': b(
    'Calendario de obligaciones recurrentes de una empresa dominicana ante la DGII, la TSS, el Ministerio de Trabajo y la Cámara de Comercio. Gratis.',
    'A calendar of the recurring obligations of a Dominican company with the DGII, the TSS, the Ministry of Labour and the Chamber of Commerce. Free.',
    'Kalender der wiederkehrenden Pflichten einer dominikanischen Firma bei DGII, TSS, Arbeitsministerium und Handelskammer. Kostenlos.'
  ),
  '/guias': b(
    'Guías legales en lenguaje claro sobre la República Dominicana: constituir una empresa, registrar una marca, comprar una propiedad, herencias y divorcio.',
    'Plain-language legal guides to the Dominican Republic: forming a company, registering a trademark, buying property, inheritance and divorce.',
    'Rechtsratgeber in klarer Sprache zur Dominikanischen Republik: Firmengründung, Markenanmeldung, Immobilienkauf, Erbschaften und Scheidung.'
  ),
  '/glosario': b(
    'Glosario de términos legales dominicanos explicados en lenguaje sencillo, con su equivalente en inglés: RNC, SRL, registro mercantil, poder y más.',
    'A glossary of Dominican legal terms explained in plain language, with the Spanish original: RNC, SRL, mercantile registry, power of attorney and more.',
    'Glossar dominikanischer Rechtsbegriffe in einfacher Sprache, mit dem spanischen Original: RNC, SRL, Registro Mercantil, Vollmacht und mehr.'
  ),
  '/plantillas': b(
    'Plantillas de documentos legales para la República Dominicana: complete un formulario en línea y obtenga su contrato, carta o acuerdo listo para usar.',
    'Legal document templates for the Dominican Republic: fill in an online form and get your contract, letter or agreement ready to use.',
    'Rechtsdokumentvorlagen für die Dominikanische Republik: Füllen Sie ein Online-Formular aus und erhalten Sie Ihren Vertrag oder Brief fertig.'
  ),
  '/nosotros': b(
    'Conozca la firma: quién responde por su caso, cómo trabaja una firma de abogados 100% digital y por qué puede atenderle desde cualquier país.',
    'Meet the firm: who is responsible for your case, how a fully digital law firm works and why it can serve you from any country you live in.',
    'Lernen Sie die Kanzlei kennen: wer für Ihren Fall einsteht, wie eine digitale Kanzlei arbeitet und warum sie Sie aus jedem Land betreuen kann.'
  ),
  '/seguridad': b(
    'Cómo protegemos su información: conexión cifrada, Oficina Digital privada, documentos con huella digital verificable y confidencialidad entre abogado y cliente.',
    'How we protect your information: encrypted connection, a private Digital Office, documents with a verifiable fingerprint and lawyer-client confidentiality.',
    'Wie wir Ihre Daten schützen: verschlüsselte Verbindung, privates Digitales Büro, Dokumente mit prüfbarem Fingerabdruck und anwaltliche Schweigepflicht.'
  ),
  '/contacto': b(
    'Escriba a la firma, agende una consulta por video, teléfono o WhatsApp o empiece su caso en línea. Atendemos desde la República Dominicana a cualquier país.',
    'Write to the firm, book a consultation by video, phone or WhatsApp, or start your case online. We serve clients in any country from the Dominican Republic.',
    'Schreiben Sie der Kanzlei, vereinbaren Sie eine Beratung per Video, Telefon oder WhatsApp oder beginnen Sie Ihren Fall online. Aus jedem Land.'
  ),
  '/consulta': b(
    `Hable ${firm.consultation.minutes} minutos con un abogado de Juris por video, WhatsApp o teléfono: RD$${firm.consultation.dop.toLocaleString('en-US')}. Vea los horarios libres; se descuenta si contrata en ${firm.consultation.creditDays} días.`,
    `Talk to a Juris lawyer for ${firm.consultation.minutes} minutes by video, WhatsApp or phone: RD$${firm.consultation.dop.toLocaleString('en-US')}. See the open times; it is credited if you hire within ${firm.consultation.creditDays} days.`,
    `${firm.consultation.minutes} Minuten Beratung per Video, WhatsApp oder Telefon: RD$${firm.consultation.dop.toLocaleString('en-US')}. Freie Termine sofort sichtbar; wird bei Beauftragung innerhalb von ${firm.consultation.creditDays} Tagen angerechnet.`
  ),
  '/verificar': b(
    'Compruebe que un documento firmado en la plataforma es auténtico: pegue su huella digital y sepa si ese archivo exacto fue firmado aquí y cuándo.',
    'Check that a document signed on the platform is authentic: paste its fingerprint to see whether that exact file was signed here, and when.',
    'Prüfen Sie, ob ein auf der Plattform unterschriebenes Dokument echt ist: Fügen Sie den Fingerabdruck ein und sehen Sie, ob und wann es hier signiert wurde.'
  ),
  '/empezar': b(
    'Cuente su situación en línea y reciba el precio antes de contratar. Un abogado dominicano revisa su caso y usted lo sigue paso a paso en su Oficina Digital.',
    'Describe your situation online and get the price before you hire. A Dominican lawyer reviews your case and you follow each step in your Digital Office.',
    'Schildern Sie Ihre Situation online und erhalten Sie den Preis vor der Beauftragung. Ein dominikanischer Anwalt prüft Ihren Fall, Sie verfolgen jeden Schritt.'
  ),
  '/empezar/varios': b(
    'Mudarse al país, comprar o vender una propiedad, abrir una empresa, una herencia: marque los trámites que necesita y envíelos juntos, cada uno a su precio publicado.',
    'Moving to the country, buying or selling property, starting a company, an inheritance: tick the matters you need and send them together, each at its published price.',
    'Umzug ins Land, Immobilienkauf oder -verkauf, Firmengründung, Erbschaft: Kreuzen Sie an, was Sie brauchen, und senden Sie alles zusammen, jedes zum veröffentlichten Preis.'
  ),
  '/registro': b(
    'Cree su cuenta para empezar un caso, agendar una consulta, firmar documentos y seguir cada paso en su Oficina Digital privada. Solo toma un par de minutos.',
    'Create your account to start a case, book a consultation, sign documents and follow every step in your private Digital Office. It takes a couple of minutes.',
    'Erstellen Sie Ihr Konto, um einen Fall zu beginnen, Beratungen zu buchen, Dokumente zu unterschreiben und alles in Ihrem Digitalen Büro zu verfolgen.'
  ),
  '/ingresar': b(
    'Ingrese a su Oficina Digital privada para ver el estado de su caso, sus documentos, mensajes y pagos. Solo usted y su abogado de Juris ven lo que hay en su Oficina Digital.',
    'Sign in to your private Digital Office to see your case status, documents, messages and payments. Only you and your Juris lawyer can see what is in your Digital Office.',
    'Melden Sie sich in Ihrem privaten Digitalen Büro an: Stand, Dokumente, Nachrichten und Zahlungen. Nur Sie und Ihr Juris-Anwaltsteam sehen sie.'
  ),
  '/privacidad': b(
    'Política de privacidad: qué datos personales recogemos, para qué los usamos, con quién se comparten y cómo puede ejercer sus derechos sobre ellos.',
    'Privacy policy: which personal data we collect, what we use it for, who it is shared with and how you can exercise your rights over it.',
    'Datenschutzerklärung: welche personenbezogenen Daten wir erheben, wofür wir sie nutzen, an wen sie gehen und wie Sie Ihre Rechte ausüben.'
  ),
  '/terminos': b(
    'Términos de servicio: cómo funciona la contratación en línea, los honorarios, los pagos, la firma de documentos y las responsabilidades de cada parte.',
    'Terms of service: how online engagement works, fees, payments, document signing and the responsibilities of each party when you use the platform.',
    'Nutzungsbedingungen: wie die Online-Beauftragung funktioniert, Honorare, Zahlungen, das Unterschreiben von Dokumenten und die Pflichten jeder Partei.'
  ),
};

// Same rule as the X-Robots-Tag middleware in server.js, which already sends the header for these paths.
const PRIVATE = /^\/(portal|admin|documentos|cuenta|ingresar|registro|recuperar|restablecer)(\/|$)/;

// Query parameters that define what the page shows: kept in the canonical, and the page stays indexable.
const CONTENT_QUERY = {
  '/herramientas/requisitos-constitucion': { tipo: (v) => Object.hasOwn(T.formation, v) },
};
// Parameters that change nothing a search engine cares about: dropped from the canonical, page stays indexable.
const NEUTRAL = /^(hl|utm_\w+|fbclid|gclid|msclkid|ref)$/;
CONTENT_QUERY['/empezar/varios'] = { evento: (v) => require('../config/life-events').some((e) => e.id === v) };
const NEUTRAL_AT = { '/empezar': ['servicio'] };
// Any other parameter means a search or a result (a tool that was filled in, a fingerprint check): noindex.

// Link previews need a raster image; the site's artwork is all SVG, which the large networks do not render.
// Drop a 1200x630 PNG or JPG at one of these paths and it is picked up on the next start.
const SOCIAL_IMAGE = ['/img/social.png', '/img/social.jpg'].find((p) => fs.existsSync(path.join(__dirname, '..', 'public', p))) || null;

const i18n = require('./i18n');
const validLang = (v) => i18n.isLive(v);

function clamp(text, max) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  return cut.slice(0, Math.max(cut.lastIndexOf(' '), max - 30)).replace(/[\s,;:.·—-]+$/, '') + '…';
}

// `?hl=` arrives after server.js has built the language-dependent locals, so they are built again here
// with the same helpers and the same adjustments server.js makes (admin labels, client wording, currency).
function applyLang(req, res, lang) {
  req.lang = lang;
  const isAdmin = !!req.user && req.user.role === 'admin';
  const h = helpers(lang);
  Object.assign(res.locals, h, {
    lang,
    rdTime: i18n.dateFormat(i18n.locale(lang), { timeZone: 'America/Santo_Domingo', hour: 'numeric', minute: '2-digit' }).format(new Date()),
  });
  const { L, tr } = h;
  if (isAdmin) res.locals.STATUSES = { ...h.STATUSES, waiting_client: { es: 'Esperando al cliente', en: 'Waiting on the client', de: 'Wartet auf den Mandanten' } };
  res.locals.statusLabel = (s) => L(res.locals.STATUSES[s]) || s;
  res.locals.caseLabel = (c) =>
    c.status === 'quoted' && c.quote_accepted_at
      ? c.payment_status === 'reported' ? tr('Pago en verificación', 'Payment being verified', 'Zahlung wird geprüft') : tr('Contratado', 'Hired', 'Beauftragt')
      : require('./pay').owes(c)
        ? (c.status === 'completed' ? tr('Completado · ', 'Completed · ', 'Abgeschlossen · ') : '') + (c.balance_status === 'reported' ? tr('saldo en verificación', 'balance being verified', 'Restbetrag wird geprüft') : tr('falta el saldo', 'balance pending', 'Restbetrag ausstehend'))
        : res.locals.statusLabel(c.status);
  const MINE = { accepted: { es: 'Usted confirmó la contratación', en: 'You confirmed the engagement', de: 'Sie haben die Beauftragung bestätigt' }, payment_reported: { es: 'Usted reportó su pago', en: 'You reported your payment', de: 'Sie haben Ihre Zahlung gemeldet' }, signed: { es: 'Usted firmó un documento', en: 'You signed a document', de: 'Sie haben ein Dokument unterschrieben' } };
  res.locals.eventLabel = (e) => (e.kind === 'status' ? res.locals.statusLabel(e.status) : !isAdmin && MINE[e.kind] ? L(MINE[e.kind]) : h.eventLabel(e));
  if (res.locals.currency === 'usd') {
    const n = (v) => i18n.numberFormat('en-US').format(v);
    res.locals.price = (p) => (p && p.n ? `${p.n}% ${res.locals.L(p.of)}` : p ? `US$${n(p.usd)} · RD$${n(p.dop)}` : tr('Le orientamos', 'We will guide you', 'Wir beraten Sie'));
  }
}

// The requested URL without `hl`, for links that must not pin the language (the language switch above all).
function withoutHl(req) {
  const [p, qs = ''] = req.originalUrl.split('?');
  const params = new URLSearchParams(qs);
  params.delete('hl');
  const rest = params.toString();
  return rest ? `${p}?${rest}` : p;
}

// A page asked for with `?hl=en` is how a search engine (which keeps no cookie) reaches the English site. Its links
// to other public pages keep `hl=en`, so a crawler that follows them stays in English and finds every English page
// by links, not only through the sitemap. Private areas, the language switch and files are left as they are.
const KEEP_HL_SKIP = /^\/(css|js|img|fonts|lang|portal|admin|documentos|cuenta|salir|ingresar|registro|recuperar|restablecer|buscar|leo\.json)(\/|\?|$)/;
function keepHl(html, lang) {
  return String(html).replace(/(<a\b[^>]*?\shref=")(\/(?!\/)[^"#]*)((?:#[^"]*)?")/g, (all, pre, href, tail) => {
    const p = href.split('?')[0];
    if (KEEP_HL_SKIP.test(href) || /\.[a-z0-9]+$/i.test(p) || /(^|[?&]|&amp;)hl=/.test(href)) return all;
    return pre + href + (href.includes('?') ? '&amp;' : '?') + 'hl=' + lang + tail;
  });
}

// Reads the query once: what belongs in the canonical, and whether the rest makes this a result page.
function readQuery(req, pathname) {
  const content = CONTENT_QUERY[pathname] || {};
  const neutralHere = NEUTRAL_AT[pathname] || [];
  const kept = new URLSearchParams();
  let result = false;
  for (const [k, v] of Object.entries(req.query || {})) {
    if (NEUTRAL.test(k) || neutralHere.includes(k)) continue;
    if (content[k] && typeof v === 'string' && content[k](v)) kept.append(k, v);
    else result = true;
  }
  kept.sort();
  return { kept: kept.toString(), result };
}

const SHORT_TITLE_TAIL = { es: '(abogados en República Dominicana)', en: '(lawyers in the Dominican Republic)', de: '(Anwälte in der Dominikanischen Republik)' };
const SHORT_DESC_TAIL = {
  es: 'Juris, firma de abogados digital de la República Dominicana: precios publicados y su caso en línea.',
  en: 'Juris, the digital law firm of the Dominican Republic: published prices and your case online.',
  de: 'Juris, die digitale Anwaltskanzlei der Dominikanischen Republik: veröffentlichte Preise, Ihr Fall online.',
};

function build(req, res, opts) {
  const lang = i18n.isLive(res.locals.lang) ? res.locals.lang : 'es';
  const pick = (v) => (v && typeof v === 'object' ? v[lang] || v.es : v) || '';
  const pathname = req.path.length > 1 ? req.path.replace(/\/+$/, '') || '/' : '/';
  const q = readQuery(req, pathname);
  const failed = res.statusCode >= 400 || Boolean(opts.code && opts.code >= 400);
  const noindex = Boolean(opts.noindex) || failed || PRIVATE.test(pathname) || q.result;

  // Title: "page · Juris"; the brand is dropped only when it would push the title past what results show.
  const base = pick(opts.title) || (pathname === '/' ? pick(HOME_TITLE) : '');
  const branded = pathname === '/' && !pick(opts.title) ? base : base ? `${base} · ${firm.name}` : firm.name;
  let title = pick(opts.metaTitle) || (branded.length <= TITLE_MAX || !base ? branded : base);
  // A very short title ("Contacto · Juris") says too little in results: it gets where the firm works.
  if (!pick(opts.metaTitle) && base && title.length < 30) title = `${title} ${pick(SHORT_TITLE_TAIL)}`;

  const own = pick(opts.description);
  const mapped = pick(DESCRIPTIONS[pathname]);
  let desc = own || mapped || (base ? `${base}. ${pick(DEFAULT_DESCRIPTION)}` : pick(DEFAULT_DESCRIPTION));
  // A one-line summary ("Las diferencias que importan al decidir.") is too thin for a result snippet.
  if (desc.length < 90) desc = `${desc} ${pick(SHORT_DESC_TAIL)}`;
  const description = clamp(desc, DESC_MAX);

  // A page may name its own canonical path; otherwise it is the requested path plus content-defining query.
  const canonPath = typeof opts.canonical === 'string' && opts.canonical.startsWith('/') ? opts.canonical : pathname + (q.kept ? `?${q.kept}` : '');
  const abs = (p) => BASE_URL + (p === '/' ? '/' : p);
  const withHl = (p, l) => (l !== 'es' ? p + (p.includes('?') ? '&' : '?') + 'hl=' + l : p);
  const image = opts.ogImage || SOCIAL_IMAGE;

  return {
    title,
    description,
    noindex,
    robots: noindex ? 'noindex, nofollow' : null,
    // Pages kept out of the index get no canonical and no alternates: there is nothing to consolidate.
    canonical: noindex ? null : abs(withHl(canonPath, opts.onlyLang || lang)),
    // The same page as Markdown, when its route announces one in the Link header
    markdown: noindex ? null : (/<([^>]+)>; rel="alternate"; type="text\/markdown"/.exec(String(res.get('Link') || '')) || [])[1] || null,
    alternates: noindex || opts.onlyLang ? [] : [
      ...i18n.LIVE.map((l) => ({ hreflang: l, href: abs(l === 'es' ? canonPath : withHl(canonPath, l)) })),
      { hreflang: 'x-default', href: abs(canonPath) },
    ],
    og: {
      type: opts.ogType || 'website',
      siteName: firm.name,
      locale: i18n.ALL[lang].og,
      localeAlternate: i18n.LIVE.filter((l) => l !== lang).map((l) => i18n.ALL[l].og),
      image: image ? (/^https?:/.test(image) ? image : BASE_URL + image) : null,
    },
    twitterCard: image ? 'summary_large_image' : 'summary',
  };
}

function seo(req, res, next) {
  const hl = typeof req.query.hl === 'string' ? req.query.hl.toLowerCase() : null;
  if (validLang(hl)) {
    if (res.locals.lang !== hl) applyLang(req, res, hl);
    // Someone arriving from a search result keeps that language on the next page, unless they already chose one.
    if (req.method === 'GET' && !validLang(req.cookies && req.cookies.lang)) res.cookie('lang', hl, sec.cookieOpts({ maxAge: 365 * 864e5 }));
    // The language switch sends people back to this URL; with `hl` still in it the switch would do nothing.
    res.locals.url = withoutHl(req);
  }

  // Helpers for views and routes that build links or structured data.
  res.locals.seoUrl = (p, lang = res.locals.lang) => BASE_URL + (lang !== 'es' ? p + (p.includes('?') ? '&' : '?') + 'hl=' + lang : p);
  res.locals.baseUrl = BASE_URL;

  // Built at render time: only then are the page's own title/description and the response status known.
  const render = res.render.bind(res);
  res.render = (view, opts, cb) => {
    if (typeof opts === 'function') { cb = opts; opts = {}; }
    opts = opts || {};
    res.locals.seo = build(req, res, opts);
    // server.js already sends this header for private paths; add it only where it is missing.
    if (res.locals.seo.noindex && !res.get('X-Robots-Tag')) res.set('X-Robots-Tag', 'noindex, nofollow');
    if (validLang(hl) && hl !== 'es' && !cb) return render(view, opts, (err, html) => (err ? req.next(err) : res.send(keepHl(html, hl))));
    return render(view, opts, cb);
  };
  next();
}

module.exports = seo;
module.exports.build = build;
module.exports.DESCRIPTIONS = DESCRIPTIONS;
module.exports.clamp = clamp;
module.exports.keepHl = keepHl;
