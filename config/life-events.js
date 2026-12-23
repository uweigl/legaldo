// Varios trámites a la vez (/empezar/varios): moments in life that usually need several of the firm's services.
// Each lists services from the catalog only, at their published prices: no bundle price and no discount (a bundle
// price would be the owner's decision). The visitor ticks the ones they need (nothing is ticked for them) and one
// form opens a case for each. Keep `services` to ids that exist in config/services.js (the test checks it).
// `notes` says, under a service, when it is needed or that another one on the list already includes it, so nobody pays
// twice for the same work. Each note only repeats what the services' own descriptions in the catalog say.
const b = (es, en, de) => ({ es, en, de });

module.exports = [
  { id: 'mudarme', icon: '🧳', name: b('Mudarme a la República Dominicana', 'Moving to the Dominican Republic', 'In die Dominikanische Republik ziehen'),
    hint: b('Para extranjeros que vienen a vivir al país.', 'For foreigners coming to live in the country.', 'Für Ausländer, die ins Land ziehen.'),
    services: ['residencia-temporal', 'documento-extranjero', 'cedula-extranjero', 'licencia-extranjera', 'cuenta-bancaria'],
    notes: { 'cedula-extranjero': b('Se pide cuando ya tiene su residencia.', 'You apply for it once you have your residency.', 'Sie wird beantragt, sobald Sie Ihre Aufenthaltserlaubnis haben.') } },
  { id: 'volver', icon: '🌴', name: b('Volver a vivir a mi país', 'Moving back home', 'In meine Heimat zurückkehren'),
    hint: b('Para dominicanos que regresan: la mudanza, sus documentos y los de sus hijos nacidos fuera.', 'For Dominicans coming back: the move, your documents and those of your children born abroad.', 'Für Dominikaner, die zurückkehren: der Umzug, Ihre Dokumente und die Ihrer im Ausland geborenen Kinder.'),
    services: ['retorno', 'cedula-pasaporte', 'nacionalidad-descendencia', 'documento-extranjero'] },
  { id: 'propiedad', icon: '🏠', name: b('Comprar una propiedad', 'Buying a property', 'Eine Immobilie kaufen'),
    hint: b('Revisar el título antes de pagar, la compra y, si usted está fuera, quien firme por usted.', 'Checking the title before you pay, the purchase and, if you are abroad, someone to sign for you.', 'Den Titel vor der Zahlung prüfen, der Kauf und, wenn Sie im Ausland sind, jemand, der für Sie unterschreibt.'),
    services: ['titulo', 'compraventa', 'deslinde', 'poder'],
    notes: { deslinde: b('Solo si el terreno tiene una constancia anotada en vez de un título definitivo.', 'Only if the land has a “constancia anotada” instead of a definitive title.', 'Nur wenn das Grundstück eine „constancia anotada“ statt eines endgültigen Titels hat.') } },
  { id: 'vender', icon: '🔑', name: b('Vender mi propiedad', 'Selling my property', 'Meine Immobilie verkaufen'),
    hint: b('Los papeles que le pedirá el comprador, la hipoteca que ya pagó, los impuestos y quien firme por usted.', 'The papers the buyer will ask for, the mortgage you paid off, the taxes and someone to sign for you.', 'Die Unterlagen, die der Käufer verlangt, die abbezahlte Hypothek, die Steuern und jemand, der für Sie unterschreibt.'),
    services: ['certificacion-inmueble', 'hipoteca', 'promesa-venta', 'ganancia-capital-inmueble', 'poder'],
    notes: { hipoteca: b('Solo si su título todavía muestra una hipoteca que ya pagó.', 'Only if your title still shows a mortgage you have paid off.', 'Nur wenn Ihr Titel noch eine Hypothek ausweist, die Sie schon abbezahlt haben.'),
      poder: b('Si usted no estará para firmar.', 'If you will not be there to sign.', 'Wenn Sie zur Unterschrift nicht da sein werden.') } },
  { id: 'alquilar', icon: '🏡', name: b('Alquilar mi propiedad', 'Renting out my property', 'Meine Immobilie vermieten'),
    hint: b('El contrato con el inquilino, su registro y, si usted está fuera, quien la administre.', 'The contract with the tenant, its registration and, if you are abroad, someone to manage it.', 'Der Vertrag mit dem Mieter, seine Registrierung und, wenn Sie im Ausland sind, jemand, der sie verwaltet.'),
    services: ['alquiler', 'registro-alquiler', 'admin-propiedad', 'poder'],
    notes: { 'admin-propiedad': b('Si otra persona la alquilará o administrará por usted.', 'If someone else will rent it out or manage it for you.', 'Wenn jemand anderes sie für Sie vermietet oder verwaltet.') } },
  { id: 'empresa', icon: '🏢', name: b('Abrir mi empresa', 'Starting my company', 'Mein Unternehmen gründen'),
    hint: b('La sociedad, su marca, sus comprobantes fiscales y sus primeros empleados.', 'The company, its brand, its tax receipts and its first employees.', 'Die Gesellschaft, ihre Marke, ihre Steuerbelege und die ersten Angestellten.'),
    services: ['srl', 'busqueda-marca', 'marca', 'empleador', 'ncf'],
    notes: { 'busqueda-marca': b('El registro de marca ya incluye esta búsqueda. Pídala sola si todavía no va a registrar.', 'The trademark registration already includes this search. Ask for it alone if you are not registering yet.', 'Die Markenanmeldung enthält diese Recherche bereits. Fragen Sie sie einzeln an, wenn Sie noch nicht anmelden.') } },
  { id: 'casarme', icon: '❤️', name: b('Casarme con una persona extranjera', 'Marrying someone from another country', 'Eine Person aus dem Ausland heiraten'),
    hint: b('El matrimonio, el acuerdo de bienes, los documentos de fuera y la residencia de su pareja.', 'The marriage, the property agreement, the documents from abroad and your spouse’s residency.', 'Die Eheschließung, der Ehevertrag, die Dokumente aus dem Ausland und die Aufenthaltserlaubnis des Ehepartners.'),
    services: ['matrimonio-extranjero', 'documento-extranjero', 'regimen-matrimonial', 'reunificacion'],
    notes: { reunificacion: b('Si su pareja va a vivir en el país.', 'If your spouse is going to live in the country.', 'Wenn Ihr Ehepartner im Land leben wird.') } },
  { id: 'herencia', icon: '👥', name: b('Un familiar falleció', 'A family member died', 'Ein Familienmitglied ist verstorben'),
    hint: b('Quiénes heredan, cómo se reparte, las cuentas y seguros y, si algún heredero está fuera, su poder.', 'Who inherits, how it is shared, the accounts and insurance and, if an heir is abroad, their power of attorney.', 'Wer erbt, wie aufgeteilt wird, die Konten und Versicherungen und, wenn ein Erbe im Ausland ist, seine Vollmacht.'),
    services: ['sucesion', 'particion-amigable', 'bienes-fallecido', 'seguro-prestamo-fallecido', 'poder'],
    notes: { 'particion-amigable': b('La sucesión ya incluye la partición de los bienes. Pida este solo si la determinación de herederos ya está hecha.', 'The succession service already includes sharing out the estate. Ask for this one only if the heirs have already been determined.', 'Die Nachlassregelung enthält die Aufteilung bereits. Wählen Sie dies nur, wenn die Erben schon festgestellt sind.'),
      'seguro-prestamo-fallecido': b('Si dejó una hipoteca o un préstamo.', 'If they left a mortgage or a loan.', 'Wenn eine Hypothek oder ein Kredit offen ist.'),
      poder: b('Si algún heredero está fuera.', 'If an heir is abroad.', 'Wenn ein Erbe im Ausland ist.') } },
  { id: 'papeles-fuera', icon: '🌍', name: b('Usar mis papeles dominicanos en otro país', 'Using my Dominican papers in another country', 'Meine dominikanischen Dokumente im Ausland verwenden'),
    hint: b('Para estudiar, trabajar, casarse o emigrar.', 'To study, work, marry or emigrate.', 'Zum Studieren, Arbeiten, Heiraten oder Auswandern.'),
    services: ['actas-civil', 'antecedentes', 'solteria', 'apostilla', 'traduccion'],
    notes: { apostilla: b('Para sus otros documentos: las actas, los antecedentes y la soltería de esta lista ya se los entregamos apostillados.', 'For your other documents: the civil records, police record and single-status certificate on this list already come apostilled.', 'Für Ihre anderen Dokumente: Personenstandsurkunden, Führungszeugnis und Ledigkeitsbescheinigung aus dieser Liste liefern wir bereits mit Apostille.') } },
];
