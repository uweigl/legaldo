// The numbered "Paso a paso" of each guide in config/guides.js, the laws behind it and, when something comes from an
// official page that is not one of our law files, that page. One entry per guide id. A step is [es, en, de, path]:
// what the person does, and optionally where on this site it is done or explained (its name is found by src/guide-links.js).
// Deadlines and amounts come from the law files in config/leyes and from config/gov-fees: change them there first.
// Guides that compare options (which company, which protection) have laws but no steps.
module.exports = {
  'constituir-srl': {
    laws: ['ley-479-08-sociedades-comerciales', 'ley-3-02-registro-mercantil'],
    steps: [
      ['Busque que el nombre esté libre y regístrelo en ONAPI como nombre comercial.', 'Check that the name is free and register it at ONAPI as a trade name.', 'Prüfen Sie, ob der Name frei ist, und lassen Sie ihn bei der ONAPI (Markenamt) als Handelsnamen eintragen.', '/herramientas/nombre-empresa'],
      ['Decida quiénes son los socios (de 2 a 50), quién será gerente y cuánto aporta cada uno. Ya no hay un capital mínimo (Ley 68-19 de 2019): ustedes lo deciden, y se paga completo.', 'Decide who the partners are (2 to 50), who will be manager and how much each one contributes. There is no longer a minimum capital (Law 68-19 of 2019): you decide it, and it is fully paid.', 'Legen Sie fest, wer Gesellschafter ist (2 bis 50), wer die Geschäfte führt und wie viel jeder einbringt. Ein Mindestkapital gibt es nicht mehr (Gesetz 68-19 von 2019): Sie legen es selbst fest, und es ist voll einzuzahlen.', '/herramientas/requisitos-constitucion'],
      ['Firmen los estatutos y la asamblea constitutiva. Para una SRL basta un documento firmado por los socios en dos originales.', 'Sign the bylaws and the founding meeting. For an SRL, a document signed by the partners in two originals is enough.', 'Unterschreiben Sie Satzung und Gründungsversammlung. Für eine SRL genügt ein von den Gesellschaftern unterschriebenes Dokument in zwei Originalen.'],
      ['Si la empresa se constituye en 2026, pague en la DGII el impuesto de constitución, 1 % del capital. Desde 2027 ya no existe.', 'If the company is formed in 2026, pay the DGII the incorporation tax, 1% of the capital. It no longer exists from 2027.', 'Wird die Gesellschaft 2026 gegründet, zahlen Sie bei der DGII (Steuerbehörde) die Gründungssteuer, 1 % des Kapitals. Ab 2027 gibt es sie nicht mehr.'],
      ['Matricúlela en el Registro Mercantil de la Cámara de Comercio de su domicilio dentro del mes de firmar. Desde ahí la empresa existe por sí misma.', 'Register it in the Registro Mercantil at the Chamber of Commerce of its domicile within a month of signing. From then on the company exists in its own right.', 'Tragen Sie sie innerhalb eines Monats nach der Unterzeichnung im Registro Mercantil (Handelsregister) der Handelskammer ihres Sitzes ein. Erst damit besteht die Gesellschaft rechtlich.'],
      ['Obtenga el RNC en la DGII y, si va a contratar, inscríbase en la TSS y en el Ministerio de Trabajo.', 'Get the RNC tax number from the DGII and, if you will hire, register with the TSS and the Ministry of Labour.', 'Beantragen Sie bei der DGII die Steuernummer RNC und melden Sie sich, wenn Sie Personal einstellen, bei der TSS (Sozialversicherung) und beim Arbeitsministerium an.', '/herramientas/registro-empleador'],
    ],
  },
  'srl-eirl-sas': { laws: ['ley-479-08-sociedades-comerciales'] },
  'registrar-marca': {
    laws: ['ley-20-00-propiedad-industrial'],
    steps: [
      ['Ubique la clase de sus productos o servicios.', 'Find the class of your products or services.', 'Finden Sie die Klasse Ihrer Waren oder Dienstleistungen.', '/herramientas/clase-marca'],
      ['Busque si ya hay una marca igual o parecida en esa clase, antes de pagar el letrero y las etiquetas.', 'Search for an identical or similar trademark in that class before paying for signs and labels.', 'Suchen Sie nach einer gleichen oder ähnlichen Marke in dieser Klasse, bevor Sie Schild und Etiketten bezahlen.', '/servicios/busqueda-marca'],
      ['Presente la solicitud en ONAPI, en persona o por internet, con la marca, los productos o servicios, sus clases y el pago de las tasas.', 'File the application at ONAPI, in person or online, with the trademark, the goods or services, their classes and the fees.', 'Reichen Sie den Antrag bei der ONAPI (Markenamt) ein, persönlich oder online, mit Marke, Waren oder Dienstleistungen, Klassen und gezahlten Gebühren.'],
      ['Espere el examen y la publicación. Desde el aviso, cualquiera tiene 45 días para oponerse.', 'Wait for the examination and publication. From the notice, anyone has 45 days to oppose.', 'Warten Sie Prüfung und Veröffentlichung ab. Ab der Bekanntmachung kann jeder 45 Tage lang Widerspruch einlegen.'],
      ['Reciba el certificado y anote dos fechas: la renovación a los diez años, y que la marca no debe pasar tres años seguidos sin usarse.', 'Receive the certificate and note two things: renewal at ten years, and that the trademark must not go three years in a row without use.', 'Sie erhalten die Urkunde. Merken Sie sich zweierlei: die Verlängerung nach zehn Jahren und dass die Marke nicht drei Jahre in Folge ungenutzt bleiben darf.', '/servicios/marca-gestion'],
    ],
  },
  'comprar-propiedad': {
    laws: ['ley-108-05-registro-inmobiliario', 'ley-189-01-bienes-en-el-matrimonio'],
    sources: [['Registro Inmobiliario: Transferencia por venta (PDF)', 'https://ri.gob.do/wp-content/uploads/Tramites/DNRT/TRANSFERENCIA_POR_VENTA.pdf']],
    steps: [
      ['Pida copia del certificado de título y de la cédula de quien vende.', 'Ask for a copy of the certificate of title and of the seller’s ID.', 'Lassen Sie sich eine Kopie des Eigentumstitels und des Ausweises der verkaufenden Person geben.'],
      ['Saque en el Registro de Títulos la certificación del estado jurídico del inmueble (RD$1,000): dice quién es dueño y si hay hipotecas, embargos u oposiciones.', 'Get the certificate of legal status of the property from the Title Registry (RD$1,000): it says who owns it and whether there are mortgages, seizures or oppositions.', 'Holen Sie beim Registro de Títulos (Grundbuchamt) die Bescheinigung über den Rechtsstand der Immobilie (RD$1,000): Sie zeigt, wem sie gehört und ob Hypotheken, Pfändungen oder Sperrvermerke bestehen.', '/servicios/certificacion-inmueble'],
      ['Calcule lo que pagará además del precio.', 'Work out what you will pay on top of the price.', 'Berechnen Sie, was zum Kaufpreis hinzukommt.', '/herramientas/costos-compra-inmueble'],
      ['Firme la promesa de venta con las fechas, los pagos y lo que pasa si alguien incumple. Si no puede viajar, firme mediante un poder.', 'Sign the promise of sale with the dates, the payments and what happens if someone defaults. If you cannot travel, sign through a power of attorney.', 'Unterschreiben Sie den Vorvertrag mit Terminen, Zahlungen und Folgen bei Nichterfüllung. Können Sie nicht reisen, unterschreiben Sie per Vollmacht.', '/guias/promesa-de-venta'],
      ['Al saldar, firme el contrato definitivo ante notario y reciba el título original. Si quien vende está casado en comunidad de bienes, firman los dos esposos.', 'When you pay the balance, sign the final contract before a notary and receive the original title. If the seller is married under community property, both spouses sign.', 'Bei der Restzahlung unterschreiben Sie den endgültigen Vertrag vor einem Notar und erhalten den Originaltitel. Lebt die verkaufende Person in Gütergemeinschaft, unterschreiben beide Eheleute.'],
      ['Pague en la DGII el impuesto de transferencia (3 %) y deposite el expediente en el Registro de Títulos. La propiedad queda a su nombre cuando se inscribe, no cuando se firma.', 'Pay the DGII the transfer tax (3%) and file the papers at the Title Registry. The property is in your name once it is registered, not when you sign.', 'Zahlen Sie bei der DGII die Übertragungssteuer (3 %) und reichen Sie die Unterlagen beim Registro de Títulos ein. Eingetragen gehört die Immobilie Ihnen, nicht schon mit der Unterschrift.', '/servicios/compraventa'],
    ],
  },
  'divorcio-mutuo': {
    laws: ['ley-1306-bis-divorcio', 'ley-189-01-bienes-en-el-matrimonio', 'ley-4-23-actos-del-estado-civil'],
    sources: [['Junta Central Electoral: servicios y requisitos del Registro Civil', 'https://jce.gob.do/Servicios-y-Requisitos-Registro-Civil']],
    steps: [
      ['Hagan juntos una lista de lo que tienen y lo que deben, y acuerden quién vive con los hijos, las visitas y la pensión.', 'Together, list what you own and what you owe, and agree on who the children live with, the visits and the support.', 'Erstellen Sie gemeinsam eine Liste von Vermögen und Schulden und einigen Sie sich, bei wem die Kinder leben, über Besuche und Unterhalt.'],
      ['Reúnan el acta de matrimonio, las cédulas o pasaportes y las actas de nacimiento de los hijos menores.', 'Gather the marriage certificate, IDs or passports and the birth certificates of minor children.', 'Stellen Sie Heiratsurkunde, Ausweise oder Reisepässe und die Geburtsurkunden der minderjährigen Kinder zusammen.', '/herramientas/requisitos-tramites/acta'],
      ['Firmen ante notario el acto de convenciones y estipulaciones. Quien vive fuera puede hacerse representar por poder.', 'Sign the divorce agreement before a notary. A spouse living abroad can be represented by power of attorney.', 'Unterschreiben Sie die Scheidungsvereinbarung vor einem Notar. Wer im Ausland lebt, kann sich per Vollmacht vertreten lassen.', '/herramientas/desde-el-exterior/divorcio'],
      ['Se presenta la demanda al tribunal, que conoce el caso en audiencia y dicta la sentencia.', 'The petition is filed with the court, which holds a hearing and issues the judgment.', 'Der Antrag geht an das Gericht, das eine Verhandlung ansetzt und das Urteil erlässt.'],
      ['La sentencia registrada se lleva a la Oficialía del Estado Civil para pronunciar el divorcio. Pidan el acta de divorcio: con ella se prueba que terminó el matrimonio.', 'The registered judgment goes to the Civil Registry office, where the divorce is pronounced. Ask for the divorce certificate: it proves the marriage has ended.', 'Das registrierte Urteil geht an das Standesamt (Oficialía del Estado Civil), wo die Scheidung ausgesprochen wird. Verlangen Sie die Scheidungsurkunde: Sie beweist das Ende der Ehe.', '/servicios/divorcio'],
    ],
  },
  herencia: {
    laws: ['ley-2569-impuesto-sucesoral', 'codigo-civil', 'ley-108-05-registro-inmobiliario'],
    steps: [
      ['Saque el acta de defunción y anote la fecha: desde ese día corren 90 días para declarar la herencia en la DGII.', 'Get the death certificate and note the date: from that day you have 90 days to declare the estate at the DGII.', 'Besorgen Sie die Sterbeurkunde und notieren Sie das Datum: Ab diesem Tag haben Sie 90 Tage, um den Nachlass bei der DGII (Steuerbehörde) zu erklären.', '/herramientas/requisitos-tramites/acta'],
      ['Averigüe quiénes heredan y busque si hay testamento.', 'Find out who inherits and check whether there is a will.', 'Klären Sie, wer erbt und ob es ein Testament gibt.', '/herramientas/quien-hereda'],
      ['Reúna las actas de nacimiento y de matrimonio, las cédulas, los títulos y matrículas, las certificaciones de los bancos y las facturas del funeral.', 'Gather birth and marriage certificates, IDs, titles and vehicle registrations, bank certificates and funeral bills.', 'Stellen Sie Geburts- und Heiratsurkunden, Ausweise, Eigentumstitel und Fahrzeugzulassungen, Bankbescheinigungen und Bestattungsrechnungen zusammen.'],
      ['Presente la declaración de sucesión en la DGII. Si no le da tiempo, pida la prórroga antes de que venzan los 90 días.', 'File the estate declaration at the DGII. If you are running out of time, ask for the extension before the 90 days are up.', 'Reichen Sie die Nachlasserklärung bei der DGII ein. Reicht die Zeit nicht, beantragen Sie die Verlängerung vor Ablauf der 90 Tage.', '/servicios/impuesto-sucesoral'],
      ['Pague el impuesto que resulte, si no está exento.', 'Pay the resulting tax, unless the estate is exempt.', 'Zahlen Sie die berechnete Steuer, sofern der Nachlass nicht befreit ist.'],
      ['Ponga los inmuebles, vehículos y cuentas a nombre de los herederos, o pártanlos.', 'Put the property, vehicles and accounts in the heirs’ names, or divide them.', 'Lassen Sie Immobilien, Fahrzeuge und Konten auf die Erben umschreiben oder teilen Sie sie auf.', '/servicios/traspaso-inmueble-heredado'],
    ],
  },
  'necesito-rnc': { laws: ['ley-11-92-codigo-tributario', 'ley-32-23-facturacion-electronica'] },
  'proteger-propiedad-intelectual': { laws: ['ley-20-00-propiedad-industrial', 'ley-65-00-derecho-de-autor'] },
  'testamento-poder-fideicomiso': { laws: ['codigo-civil', 'ley-189-11-mercado-hipotecario-y-fideicomiso', 'ley-2569-impuesto-sucesoral'] },
  'poder-desde-el-exterior': {
    laws: ['ley-140-15-notariado'],
    steps: [
      ['Pregunte a la oficina o a la persona que recibirá el poder qué debe decir y si acepta el del consulado o el apostillado.', 'Ask the office or person who will receive the power what it must say and whether they accept a consular or an apostilled one.', 'Fragen Sie die Stelle oder Person, die die Vollmacht erhält, was darin stehen muss und ob sie die konsularische oder die mit Apostille versehene Form annimmt.', '/herramientas/desde-el-exterior'],
      ['Tenga el texto redactado antes de pedir la cita, con los datos exactos del bien o del trámite y de la persona que actuará por usted.', 'Have the text drafted before booking the appointment, with the exact details of the property or procedure and of the person who will act for you.', 'Lassen Sie den Text vor dem Termin aufsetzen, mit den genauen Daten der Immobilie oder des Verfahrens und der Person, die für Sie handelt.', '/servicios/poder'],
      ['Fírmelo en el consulado dominicano, o ante un notario de donde vive.', 'Sign it at the Dominican consulate, or before a notary where you live.', 'Unterschreiben Sie im dominikanischen Konsulat oder vor einem Notar an Ihrem Wohnort.'],
      ['Si firmó ante un notario local, póngale la apostilla de ese país y, si no está en español, mande a traducirlo a un intérprete judicial.', 'If you signed before a local notary, get that country’s apostille and, if it is not in Spanish, have it translated by a court interpreter.', 'Haben Sie vor einem Notar vor Ort unterschrieben, holen Sie die Apostille dieses Landes und lassen Sie den Text, falls er nicht auf Spanisch ist, von einem Gerichtsdolmetscher übersetzen.', '/servicios/documento-extranjero'],
      ['Envíe el original y guarde copia. Cuando el trámite termine, puede revocar el poder.', 'Send the original and keep a copy. When the matter is finished, you can revoke the power.', 'Senden Sie das Original und behalten Sie eine Kopie. Ist die Sache erledigt, können Sie die Vollmacht widerrufen.', '/servicios/revocacion-poder'],
    ],
  },
  'prestaciones-por-despido': {
    laws: ['ley-16-92-codigo-de-trabajo'],
    steps: [
      ['Anote el día en que terminó el contrato y pida la carta. Desde el día siguiente corren los plazos.', 'Note the day the contract ended and ask for the letter. The deadlines run from the next day.', 'Notieren Sie den Tag, an dem der Vertrag endete, und verlangen Sie das Schreiben. Ab dem Folgetag laufen die Fristen.', '/herramientas/plazos-para-reclamar/despido'],
      ['Calcule lo que le toca, con su fecha de entrada, su fecha de salida y su salario.', 'Work out what you are owed, with your start date, end date and salary.', 'Berechnen Sie Ihren Anspruch mit Eintrittsdatum, Austrittsdatum und Gehalt.', '/herramientas/prestaciones-laborales'],
      ['Junte contrato, volantes de pago, recibos, la carta y los mensajes.', 'Gather the contract, pay slips, receipts, the letter and the messages.', 'Sammeln Sie Vertrag, Gehaltsabrechnungen, Quittungen, das Schreiben und Nachrichten.'],
      ['Compare lo que le ofrecen con su cálculo antes de firmar un descargo. Si no cuadra, no lo firme.', 'Compare what they offer with your calculation before signing a release. If it does not match, do not sign.', 'Vergleichen Sie das Angebot mit Ihrer Berechnung, bevor Sie eine Verzichtserklärung unterschreiben. Stimmt es nicht, unterschreiben Sie nicht.'],
      ['Reclame antes de dos meses. Puede intentar un acuerdo en el Ministerio de Trabajo, pero no deje que se le venza el plazo del tribunal.', 'Claim within two months. You can try for a settlement at the Ministry of Labour, but do not let the court deadline run out.', 'Machen Sie Ihren Anspruch innerhalb von zwei Monaten geltend. Eine Einigung beim Arbeitsministerium ist möglich, aber lassen Sie die Klagefrist nicht verstreichen.', '/servicios/prestaciones-reclamo'],
    ],
  },
  'residencia-para-extranjeros': {
    laws: ['ley-285-04-migracion', 'ley-171-07-jubilados-y-rentistas', 'ley-1683-naturalizacion'],
    steps: [
      ['Vea qué vía le corresponde: familia, trabajo, inversión, pensión o renta.', 'See which route fits you: family, work, investment, pension or fixed income.', 'Klären Sie, welcher Weg für Sie passt: Familie, Arbeit, Investition, Rente oder Kapitaleinkünfte.', '/areas/migracion'],
      ['Reúna sus documentos en su país: acta de nacimiento, antecedentes penales, prueba de ingresos y, según el caso, acta de matrimonio o contrato. Póngales la apostilla.', 'Gather your documents in your country: birth certificate, police record, proof of income and, depending on the case, marriage certificate or contract. Have them apostilled.', 'Besorgen Sie die Dokumente in Ihrem Land: Geburtsurkunde, Führungszeugnis, Einkommensnachweis und je nach Fall Heiratsurkunde oder Vertrag. Lassen Sie sie mit Apostille versehen.'],
      ['Tradúzcalos al español con un intérprete judicial.', 'Have them translated into Spanish by a court interpreter.', 'Lassen Sie sie von einem Gerichtsdolmetscher ins Spanische übersetzen.', '/servicios/traduccion'],
      ['Pida la visa de residencia en el consulado dominicano de su país.', 'Apply for the residence visa at the Dominican consulate in your country.', 'Beantragen Sie das Aufenthaltsvisum beim dominikanischen Konsulat in Ihrem Land.'],
      ['Preséntese a la Dirección General de Migración dentro de los 30 días de su llegada para completar el trámite.', 'Go to the Dirección General de Migración within 30 days of arriving to complete the process.', 'Melden Sie sich innerhalb von 30 Tagen nach der Einreise bei der Dirección General de Migración (Einwanderungsbehörde), um das Verfahren abzuschließen.', '/servicios/residencia-temporal'],
      ['Con el carné, saque la cédula de extranjero y apunte la fecha de renovación: la residencia temporal dura hasta un año.', 'With the card, get your foreigner’s cédula and note the renewal date: temporary residence lasts up to one year.', 'Beantragen Sie mit der Karte die Cédula für Ausländer und notieren Sie den Verlängerungstermin: Der befristete Aufenthalt gilt bis zu einem Jahr.', '/servicios/cedula-extranjero'],
    ],
  },
  'nacionalidad-hijos-en-el-exterior': {
    laws: ['constitucion-dominicana', 'ley-4-23-actos-del-estado-civil', 'ley-208-71-pasaportes'],
    sources: [['Junta Central Electoral: servicios y requisitos del Registro Civil', 'https://jce.gob.do/Servicios-y-Requisitos-Registro-Civil']],
    steps: [
      ['Si no han pasado 180 días del nacimiento, declárelo en el consulado o la embajada dominicana.', 'If less than 180 days have passed since the birth, declare it at the Dominican consulate or embassy.', 'Sind seit der Geburt weniger als 180 Tage vergangen, melden Sie sie beim dominikanischen Konsulat oder bei der Botschaft an.'],
      ['Si ya pasaron, pida el acta de nacimiento local, original y reciente, y póngale la apostilla.', 'If they have, get the original, recent local birth certificate and have it apostilled.', 'Danach besorgen Sie die örtliche Geburtsurkunde im Original und aktuell und lassen sie mit Apostille versehen.'],
      ['Tradúzcala al español, si no lo está, y legalice la traducción.', 'Have it translated into Spanish, if it is not, and have the translation legalised.', 'Lassen Sie sie, falls nötig, ins Spanische übersetzen und die Übersetzung beglaubigen.', '/servicios/traduccion'],
      ['Reúna copia legible de la cédula o el pasaporte dominicano del padre o de la madre y, si su hijo tiene más de 15 años, de su documento de identidad.', 'Gather a clear copy of the Dominican parent’s cédula or passport and, if your child is over 15, of their own ID.', 'Legen Sie eine gut lesbare Kopie der Cédula oder des dominikanischen Passes des Elternteils bei und, wenn Ihr Kind über 15 ist, auch seines Ausweises.'],
      ['Deposite la transcripción en la Junta Central Electoral (RD$4,000), en persona o por medio de alguien de su confianza.', 'File the transcription at the Junta Central Electoral (RD$4,000), in person or through someone you trust.', 'Beantragen Sie die Übertragung bei der Junta Central Electoral (JCE) (RD$4,000), persönlich oder durch eine Vertrauensperson.', '/servicios/nacionalidad-descendencia'],
      ['Con el acta dominicana, pida la cédula o el pasaporte.', 'With the Dominican certificate, apply for the cédula or passport.', 'Beantragen Sie mit der dominikanischen Urkunde Cédula oder Reisepass.', '/servicios/cedula-pasaporte'],
    ],
  },
  'apostillar-documentos-dominicanos': {
    laws: ['ley-140-15-notariado', 'ley-4-23-actos-del-estado-civil'],
    steps: [
      ['Pregunte a quien recibirá el documento si pide apostilla o legalización, traducción y una fecha de emisión reciente.', 'Ask whoever will receive the document whether they require an apostille or legalisation, a translation and a recent issue date.', 'Fragen Sie die Stelle, die das Dokument erhält, ob sie Apostille oder Legalisation, Übersetzung und ein aktuelles Ausstellungsdatum verlangt.'],
      ['Saque el documento original en la oficina que lo emite.', 'Get the original document from the office that issues it.', 'Besorgen Sie das Originaldokument bei der ausstellenden Stelle.', '/herramientas/requisitos-tramites/acta'],
      ['Haga la legalización previa si le toca: actos notariales, sentencias y antecedentes, en la Procuraduría; estudios, en el Ministerio de Educación o el MESCyT.', 'Do the prior legalisation if it applies: notarial documents, judgments and police records at the Procuraduría; studies at the Ministry of Education or MESCyT.', 'Lassen Sie es bei Bedarf vorab beglaubigen: Notarurkunden, Urteile und Führungszeugnisse bei der Procuraduría (Staatsanwaltschaft), Studiennachweise beim Bildungsministerium oder MESCyT.', '/servicios/titulos-academicos'],
      ['Pida la apostilla en el Ministerio de Relaciones Exteriores (MIREX), en línea o en persona.', 'Request the apostille at the Ministry of Foreign Affairs (MIREX), online or in person.', 'Beantragen Sie die Apostille beim Außenministerium (MIREX), online oder persönlich.', '/herramientas/requisitos-tramites/apostilla'],
      ['Si el país de destino no es parte del Convenio, llévelo también a legalizar al consulado de ese país.', 'If the destination country is not part of the Convention, also have it legalised at that country’s consulate.', 'Gehört das Zielland nicht zum Übereinkommen, lassen Sie das Dokument zusätzlich im Konsulat dieses Landes legalisieren.', '/servicios/apostilla'],
    ],
  },
  'acto-de-alguacil': {
    laws: ['codigo-de-procedimiento-civil'],
    steps: [
      ['Reciba el papel y escriba en una nota el día, la hora y quién lo recibió.', 'Take the paper and note down the day, the time and who received it.', 'Nehmen Sie das Schriftstück an und notieren Sie Tag, Uhrzeit und wer es entgegengenommen hat.'],
      ['Tome una foto o escanee todas las páginas.', 'Photograph or scan every page.', 'Fotografieren oder scannen Sie alle Seiten.'],
      ['Busque qué le piden, quién lo pide, qué tribunal y para qué fecha.', 'Look for what is being asked, by whom, which court and for what date.', 'Suchen Sie heraus, was verlangt wird, von wem, welches Gericht zuständig ist und bis wann.'],
      ['Hágalo revisar el mismo día: hay plazos de días, y corren aunque usted no conteste.', 'Have it reviewed the same day: some deadlines are only days long, and they run even if you do not reply.', 'Lassen Sie es noch am selben Tag prüfen: Manche Fristen betragen nur Tage und laufen auch, wenn Sie nicht antworten.', '/servicios/defensa-demanda'],
      ['Junte contrato, recibos y mensajes sobre el asunto, y no firme ni pague nada sin constancia.', 'Gather the contract, receipts and messages about the matter, and do not sign or pay anything without proof.', 'Sammeln Sie Vertrag, Quittungen und Nachrichten zur Sache und unterschreiben oder zahlen Sie nichts ohne Nachweis.'],
    ],
  },
  'alquilar-con-seguridad': {
    laws: ['ley-85-25-alquileres'],
    steps: [
      ['Compruebe con quién trata: el título o el poder de quien alquila, y la identidad y los ingresos de quien va a vivir ahí.', 'Check who you are dealing with: the title or power of whoever is letting, and the identity and income of whoever will live there.', 'Prüfen Sie, mit wem Sie es zu tun haben: Eigentumstitel oder Vollmacht der vermietenden Seite, Identität und Einkommen der mietenden.'],
      ['Visiten el inmueble juntos y anoten cómo está, con fotos.', 'Visit the property together and record its condition, with photos.', 'Besichtigen Sie die Immobilie gemeinsam und halten Sie den Zustand mit Fotos fest.'],
      ['Pongan el contrato por escrito y revisen que no le falte nada.', 'Put the lease in writing and check that nothing is missing.', 'Schließen Sie den Mietvertrag schriftlich und prüfen Sie, ob nichts fehlt.', '/herramientas/revisar-alquiler'],
      ['Paguen el depósito con recibo. En una vivienda no puede pasar de dos meses de alquiler.', 'Pay the deposit against a receipt. For a home it cannot exceed two months’ rent.', 'Zahlen Sie die Kaution gegen Quittung. Bei Wohnraum darf sie zwei Monatsmieten nicht übersteigen.'],
      ['Registren el contrato para que valga frente a otras personas, por ejemplo si el inmueble se vende.', 'Register the lease so that it holds against third parties, for example if the property is sold.', 'Lassen Sie den Vertrag registrieren, damit er auch gegenüber Dritten gilt, etwa bei einem Verkauf.', '/servicios/registro-alquiler'],
      ['Al devolver las llaves, repitan el inventario. El dueño tiene cinco días para decir por escrito, con pruebas, si retiene parte del depósito.', 'When the keys are returned, repeat the inventory. The owner has five days to say in writing, with proof, if part of the deposit is kept.', 'Wiederholen Sie bei der Schlüsselrückgabe das Übergabeprotokoll. Die vermietende Seite hat fünf Tage, um schriftlich und mit Belegen mitzuteilen, ob sie einen Teil der Kaution einbehält.'],
    ],
  },
  'persona-fisica-eirl-o-srl': { laws: ['ley-479-08-sociedades-comerciales', 'ley-3-02-registro-mercantil'] },
  'investigacion-de-titulo': {
    laws: ['ley-108-05-registro-inmobiliario'],
    sources: [['Registro Inmobiliario: Certificación del estado jurídico del inmueble (PDF)', 'https://ri.gob.do/wp-content/uploads/Tramites/DNRT/CERTIFICACION_DEL_ESTADO_JURIDICO_DEL_INMUEBLE.pdf']],
    steps: [
      ['Pida al vendedor copia del título y de su cédula.', 'Ask the seller for a copy of the title and of their ID.', 'Lassen Sie sich vom Verkäufer eine Kopie von Titel und Ausweis geben.'],
      ['Solicite en el Registro de Títulos la certificación del estado jurídico del inmueble (RD$1,000 por inmueble).', 'Request the certificate of legal status from the Title Registry (RD$1,000 per property).', 'Beantragen Sie beim Registro de Títulos (Grundbuchamt) die Bescheinigung über den Rechtsstand (RD$1,000 je Immobilie).', '/servicios/certificacion-inmueble'],
      ['Compare el nombre del dueño, la designación catastral y los metros con lo que le ofrecen.', 'Compare the owner’s name, the cadastral designation and the area with what is being offered.', 'Vergleichen Sie Eigentümername, Katasterbezeichnung und Fläche mit dem Angebot.'],
      ['Vaya al lugar: vea quién lo ocupa y pregunte por deudas de condominio, luz y agua.', 'Go to the site: see who occupies it and ask about condominium, power and water debts.', 'Fahren Sie hin: Sehen Sie, wer dort wohnt, und fragen Sie nach Schulden bei Wohnanlage, Strom und Wasser.'],
      ['Repita la certificación poco antes de pagar el saldo.', 'Repeat the certificate shortly before paying the balance.', 'Holen Sie die Bescheinigung kurz vor der Restzahlung noch einmal ein.', '/servicios/titulo'],
    ],
  },
  'permiso-de-viaje-para-menores': {
    laws: ['ley-136-03-codigo-de-ninos-ninas-y-adolescentes', 'ley-285-04-migracion'],
    sources: [['Presidencia de la República: Permiso de Salida de Menor digital (28 de mayo de 2026)', 'https://presidencia.gob.do/noticias/gobierno-presenta-nuevo-sistema-de-permiso-de-salida-de-menor-100-digital-servicio-estara']],
    steps: [
      ['Vea con quién viaja el menor. Con un solo padre hace falta el permiso del otro; con otra persona, una autorización ante notario.', 'See who the child is travelling with. With one parent, the other’s consent is needed; with someone else, a notarised authorisation.', 'Klären Sie, mit wem das Kind reist. Mit nur einem Elternteil ist die Zustimmung des anderen nötig, mit einer anderen Person eine notarielle Genehmigung.'],
      ['Si los dos padres son dominicanos y uno autoriza al otro, pregunte en Migración por el permiso digital, que se hace por internet.', 'If both parents are Dominican and one authorises the other, ask Migración about the digital permit, which is done online.', 'Sind beide Eltern Dominikaner und erlaubt einer dem anderen die Reise, fragen Sie bei Migración (Einwanderungsbehörde) nach der digitalen Genehmigung, die online beantragt wird.'],
      ['En los demás casos, firme la autorización ante notario o en el consulado, legalícela y preséntela en Migración.', 'In other cases, sign the authorisation before a notary or at the consulate, have it legalised and take it to Migración.', 'In den übrigen Fällen unterschreiben Sie die Genehmigung vor einem Notar oder im Konsulat, lassen sie beglaubigen und legen sie bei Migración vor.', '/servicios/viaje-menor'],
      ['Si el otro padre no quiere o no aparece, pida la autorización al tribunal de niños, niñas y adolescentes antes de comprar el pasaje.', 'If the other parent refuses or cannot be found, ask the children’s court for authorisation before buying the ticket.', 'Verweigert der andere Elternteil die Zustimmung oder ist er nicht auffindbar, beantragen Sie die Genehmigung beim Kinder- und Jugendgericht, bevor Sie das Ticket kaufen.', '/servicios/permiso-judicial-menor'],
      ['Revise la vigencia del permiso y lo que pidan la aerolínea y el país de destino.', 'Check how long the permit is valid and what the airline and the destination country ask for.', 'Prüfen Sie, wie lange die Genehmigung gilt und was Fluggesellschaft und Zielland verlangen.'],
    ],
  },
  'promesa-de-venta': {
    laws: ['codigo-civil', 'ley-108-05-registro-inmobiliario', 'ley-189-01-bienes-en-el-matrimonio'],
    steps: [
      ['Investigue el título antes de entregar dinero, también el de la reserva.', 'Research the title before handing over any money, including a reservation fee.', 'Prüfen Sie den Eigentumstitel, bevor Sie Geld geben, auch vor einer Reservierung.', '/guias/investigacion-de-titulo'],
      ['Compruebe que firma el dueño, o alguien con poder, y también su cónyuge si están casados en comunidad de bienes.', 'Check that the owner signs, or someone with a power, and also their spouse if married under community property.', 'Stellen Sie sicher, dass die Eigentümerseite oder eine bevollmächtigte Person unterschreibt, bei Gütergemeinschaft auch der Ehepartner.'],
      ['Ponga por escrito precio, moneda, fechas, quién paga los impuestos y qué pasa si falla cualquiera de las dos partes.', 'Put in writing the price, currency, dates, who pays the taxes and what happens if either side defaults.', 'Halten Sie Preis, Währung, Termine, Steuerlast und die Folgen fest, wenn eine der beiden Seiten nicht erfüllt.', '/servicios/promesa-venta'],
      ['Firmen con las firmas legalizadas por notario y pague por un medio que deje constancia.', 'Sign with notarised signatures and pay by a method that leaves a record.', 'Unterschreiben Sie mit notariell beglaubigten Unterschriften und zahlen Sie nachweisbar.'],
      ['Al completar el precio, firmen la venta definitiva y transfiera el título a su nombre.', 'Once the price is paid, sign the final sale and transfer the title to your name.', 'Ist der Preis bezahlt, unterschreiben Sie den endgültigen Kaufvertrag und lassen den Titel auf Ihren Namen umschreiben.', '/guias/comprar-propiedad'],
    ],
  },
  'pension-alimenticia': {
    laws: ['ley-136-03-codigo-de-ninos-ninas-y-adolescentes', 'ley-985-filiacion'],
    steps: [
      ['Haga una lista de los gastos del niño, con recibos, y reúna su acta de nacimiento.', 'List the child’s expenses, with receipts, and get the birth certificate.', 'Erstellen Sie eine Liste der Ausgaben für das Kind mit Belegen und besorgen Sie die Geburtsurkunde.'],
      ['Intente un acuerdo por escrito sobre el monto, la fecha y la forma de pago.', 'Try to agree in writing on the amount, the date and the way of paying.', 'Versuchen Sie, sich schriftlich über Betrag, Termin und Zahlungsweise zu einigen.', '/servicios/hijos'],
      ['Si no hay acuerdo, vaya a la fiscalía del juzgado de paz del lugar donde vive el niño. Allí citan a los dos padres en no más de 10 días.', 'If there is no agreement, go to the prosecutor’s office of the justice of the peace court where the child lives. Both parents are summoned within 10 days.', 'Ohne Einigung gehen Sie zur Staatsanwaltschaft beim Friedensgericht (Juzgado de Paz) am Wohnort des Kindes. Beide Eltern werden innerhalb von höchstens 10 Tagen geladen.', '/herramientas/pension-alimentaria/pedir'],
      ['Si tampoco se resuelve, el juzgado de paz fija la pensión. Se puede pedir por escrito o de palabra.', 'If that does not settle it, the justice of the peace court sets the support. The request can be written or oral.', 'Bleibt es ohne Ergebnis, setzt das Friedensgericht den Unterhalt fest. Der Antrag kann schriftlich oder mündlich gestellt werden.'],
      ['Si aun así no paga, lleve la sentencia al empleador para el descuento o pida las sanciones.', 'If they still do not pay, take the judgment to the employer for the deduction or ask for the penalties.', 'Wird trotzdem nicht gezahlt, legen Sie das Urteil dem Arbeitgeber für den Gehaltsabzug vor oder beantragen Sie die Sanktionen.', '/herramientas/pension-alimentaria/no-paga'],
    ],
  },
  deslinde: {
    laws: ['ley-108-05-registro-inmobiliario'],
    sources: [['Registro Inmobiliario: Deslinde (PDF)', 'https://ri.gob.do/wp-content/uploads/Tramites/DNMC/DESLINDE.pdf']],
    steps: [
      ['Saque la certificación del estado jurídico del inmueble y tenga a mano la constancia anotada original.', 'Get the certificate of legal status of the property and have the original annotated certificate at hand.', 'Holen Sie die Bescheinigung über den Rechtsstand der Immobilie und halten Sie die originale Constancia anotada bereit.', '/servicios/certificacion-inmueble'],
      ['Contrate a un agrimensor habilitado, que pide la autorización a la Dirección Regional de Mensuras Catastrales.', 'Hire a licensed surveyor, who requests the authorisation from the Regional Directorate of Cadastral Surveys.', 'Beauftragen Sie einen zugelassenen Vermesser, der die Genehmigung bei der regionalen Dirección de Mensuras Catastrales (Katasteramt) beantragt.'],
      ['Se avisa a los vecinos y se publica en un periódico la fecha de los trabajos de campo.', 'The neighbours are notified and the date of the field work is published in a newspaper.', 'Die Nachbarn werden benachrichtigt, und der Termin der Vermessung wird in einer Zeitung veröffentlicht.'],
      ['El agrimensor mide y deposita los planos. Mensuras tiene 45 días hábiles para responder, según su ficha del trámite.', 'The surveyor measures and files the plans. The office has 45 business days to answer, according to its own procedure sheet.', 'Der Vermesser misst und reicht die Pläne ein. Das Amt hat laut eigenem Merkblatt 45 Werktage für die Antwort.'],
      ['El Tribunal de Tierras celebra la audiencia y decide.', 'The Land Court holds the hearing and decides.', 'Das Grundstücksgericht (Tribunal de Tierras) verhandelt und entscheidet.'],
      ['El Registro de Títulos cancela la constancia y emite su certificado de título.', 'The Title Registry cancels the annotated certificate and issues your certificate of title.', 'Das Registro de Títulos (Grundbuchamt) löscht die Constancia und stellt Ihren Eigentumstitel aus.', '/servicios/deslinde'],
    ],
  },
  'desalojo-por-falta-de-pago': {
    laws: ['ley-85-25-alquileres'],
    steps: [
      ['Anote los meses que le deben y reúna el contrato, los recibos y los mensajes.', 'Note the months owed and gather the lease, the receipts and the messages.', 'Notieren Sie die offenen Monate und sammeln Sie Vertrag, Quittungen und Nachrichten.'],
      ['Reclame por escrito y proponga una fecha para pagar o entregar.', 'Claim in writing and propose a date to pay or hand over.', 'Mahnen Sie schriftlich und schlagen Sie einen Termin für Zahlung oder Übergabe vor.', '/herramientas/cartas'],
      ['Si no responde, íntimelo por acto de alguacil, con un plazo de no más de diez días.', 'If there is no answer, serve a formal demand through a bailiff, with a deadline of no more than ten days.', 'Bleibt die Antwort aus, lassen Sie die Forderung durch einen Alguacil (Gerichtsvollzieher) zustellen, mit einer Frist von höchstens zehn Tagen.'],
      ['Demande: si es una vivienda, en el juzgado de paz del lugar; si es un local comercial, en el Juzgado de Primera Instancia.', 'File the claim: for a home, at the local justice of the peace court; for business premises, at the Court of First Instance.', 'Klagen Sie: bei Wohnraum vor dem örtlichen Friedensgericht (Juzgado de Paz), bei Geschäftsräumen vor dem Gericht erster Instanz.', '/servicios/desalojo'],
      ['Con la sentencia notificada, un alguacil ejecuta el desalojo con la fuerza pública. Nunca lo haga por su cuenta.', 'Once the judgment is served, a bailiff carries out the eviction with the public force. Never do it yourself.', 'Nach Zustellung des Urteils vollstreckt ein Alguacil die Räumung mit Hilfe der Polizei. Räumen Sie nie auf eigene Faust.'],
    ],
  },
  'como-hacer-un-testamento': {
    laws: ['codigo-civil', 'ley-140-15-notariado', 'ley-189-01-bienes-en-el-matrimonio'],
    steps: [
      ['Haga una lista de lo que tiene y separe lo que es suyo de lo que comparte con su cónyuge.', 'List what you own and separate what is yours from what you share with your spouse.', 'Listen Sie Ihr Vermögen auf und trennen Sie, was Ihnen allein und was Ihnen gemeinsam mit dem Ehepartner gehört.'],
      ['Vea quiénes heredarían sin testamento y cuánto puede dejar libremente.', 'See who would inherit without a will and how much you may leave freely.', 'Klären Sie, wer ohne Testament erben würde und worüber Sie frei verfügen können.', '/herramientas/quien-hereda'],
      ['Decida a quién le deja esa parte y quién se encargará de cumplirlo.', 'Decide who gets that share and who will see it carried out.', 'Entscheiden Sie, wer diesen Teil erhält und wer für die Ausführung sorgt.', '/herramientas/plan-patrimonial'],
      ['Hágalo ante notario. Si lo escribe usted, debe ser todo de su puño y letra, con fecha y firma: a máquina no vale.', 'Make it before a notary. If you write it yourself, it must be entirely handwritten, dated and signed: a typed one is not valid.', 'Errichten Sie es vor einem Notar. Schreiben Sie es selbst, muss es ganz handschriftlich, datiert und unterschrieben sein: maschinengeschrieben ist es ungültig.', '/servicios/testamento'],
      ['Diga a alguien de confianza dónde está, y revíselo cuando cambie su familia o sus bienes.', 'Tell someone you trust where it is, and review it when your family or property changes.', 'Sagen Sie einer Vertrauensperson, wo es liegt, und prüfen Sie es, wenn sich Familie oder Vermögen ändern.'],
    ],
  },
  'vender-o-comprar-un-vehiculo': {
    laws: ['ley-492-08-venta-y-traspaso-de-vehiculos', 'ley-63-17-movilidad-y-transito'],
    sources: [
      ['DGII: Traspaso de vehículos de motor o motocicletas (PDF)', 'https://www.dgii.gov.do/servicios/Documents/Veh%C3%ADculos%20de%20motor/TRA-VHM-VehiculosMotor-Traspaso-VHM-Motocicletas.pdf'],
      ['DGII: Descargo de vehículos o motocicletas (PDF)', 'https://dgii.gov.do/servicios/Documents/Veh%C3%ADculos%20de%20motor/TRA-VHM-Descargo-Vehiculo-Motocicleta.pdf'],
    ],
    steps: [
      ['Quien compra: pida en la DGII una certificación del vehículo antes de pagar, para ver si tiene una oposición.', 'Buyer: ask the DGII for a certificate of the vehicle before paying, to see whether it has a block on it.', 'Käuferseite: Verlangen Sie vor der Zahlung bei der DGII (Steuerbehörde) eine Bescheinigung über das Fahrzeug, um Sperrvermerke zu erkennen.'],
      ['Comparen la matrícula original con la cédula de quien vende y con el vehículo.', 'Compare the original registration with the seller’s ID and with the vehicle.', 'Vergleichen Sie die Originalzulassung (matrícula) mit dem Ausweis der verkaufenden Person und dem Fahrzeug.'],
      ['Firmen el contrato ante notario, que diga cómo se pagó. Paguen por un medio que deje constancia.', 'Sign the contract before a notary, stating how it was paid. Pay by a method that leaves a record.', 'Unterschreiben Sie den Vertrag vor einem Notar, mit Angabe der Zahlungsart. Zahlen Sie nachweisbar.', '/servicios/vehiculo'],
      ['Quien vende: guarde el contrato y las copias, registre el contrato y haga el descargo en la DGII (RD$300).', 'Seller: keep the contract and copies, register the contract and file the release at the DGII (RD$300).', 'Verkäuferseite: Bewahren Sie Vertrag und Kopien auf, lassen Sie den Vertrag registrieren und melden Sie den Verkauf bei der DGII (Descargo, RD$300).'],
      ['Quien compra: saque la certificación de la Policía (Plan Piloto) y haga el traspaso en la DGII dentro de los 90 días hábiles.', 'Buyer: get the police certificate (Plan Piloto) and transfer the vehicle at the DGII within 90 business days.', 'Käuferseite: Holen Sie die Polizeibescheinigung (Plan Piloto) und lassen Sie das Fahrzeug innerhalb von 90 Werktagen bei der DGII umschreiben.'],
    ],
  },
  'declarar-un-nacimiento-tarde': {
    laws: ['ley-4-23-actos-del-estado-civil', 'ley-218-07-declaracion-tardia'],
    sources: [['Junta Central Electoral: servicios y requisitos del Registro Civil', 'https://jce.gob.do/Servicios-y-Requisitos-Registro-Civil']],
    steps: [
      ['Compruebe que de verdad no hay acta: pregunte en la oficialía del lugar donde nació.', 'Make sure there really is no record: ask at the Civil Registry office of the place of birth.', 'Vergewissern Sie sich, dass wirklich kein Eintrag besteht: Fragen Sie beim Standesamt (Oficialía) des Geburtsorts nach.', '/servicios/actas-civil'],
      ['Consiga el papel del parto en la clínica u hospital. Si nació con comadrona, pregunte en la oficialía cómo se prueba.', 'Get the birth paper from the clinic or hospital. If a midwife attended, ask the registry office how to prove it.', 'Besorgen Sie den Geburtsnachweis von Klinik oder Krankenhaus. Bei einer Hebammengeburt fragen Sie das Standesamt nach dem Nachweis.'],
      ['Junte las cédulas de los padres y su acta de matrimonio, si están casados, y otros papeles que prueben quién es la persona.', 'Gather the parents’ IDs and marriage certificate, if married, and other papers proving who the person is.', 'Stellen Sie die Ausweise der Eltern, ggf. deren Heiratsurkunde und weitere Identitätsnachweise der Person zusammen.'],
      ['Vaya a la oficialía con quien va a declarar. Si es una persona adulta, tiene que ir ella misma.', 'Go to the registry office with the person making the declaration. An adult being registered must go in person.', 'Gehen Sie mit der erklärenden Person zum Standesamt. Wer als Erwachsener eingetragen wird, muss selbst erscheinen.'],
      ['Espere la investigación, pregunte si su caso necesita la ratificación de un tribunal y, al final, pida el acta.', 'Wait for the investigation, ask whether your case needs to be ratified by a court and, at the end, request the certificate.', 'Warten Sie die Prüfung ab, fragen Sie, ob Ihr Fall von einem Gericht bestätigt werden muss, und verlangen Sie am Ende die Urkunde.', '/servicios/declaracion-tardia'],
    ],
  },
  'reclamar-como-consumidor': {
    laws: ['ley-358-05-proteccion-al-consumidor'],
    sources: [['Pro Consumidor: ¿Qué es una reclamación?', 'https://proconsumidor.gob.do/que-es-una-reclamacion/']],
    steps: [
      ['Guarde la factura, la garantía y el anuncio, y tome fotos o video del problema.', 'Keep the receipt, the warranty and the advertisement, and take photos or video of the problem.', 'Bewahren Sie Rechnung, Garantie und Werbung auf und machen Sie Fotos oder ein Video des Mangels.'],
      ['Hable con el negocio y diga qué quiere: el cambio, la rebaja o su dinero. Déjelo por escrito, aunque sea un mensaje.', 'Talk to the business and say what you want: a replacement, a discount or your money. Put it in writing, even as a message.', 'Sprechen Sie mit dem Geschäft und sagen Sie, was Sie möchten: Umtausch, Preisnachlass oder Ihr Geld. Halten Sie es schriftlich fest, auch als Nachricht.'],
      ['Llene el Libro de Reclamaciones del establecimiento.', 'Fill in the complaints book (Libro de Reclamaciones) at the business.', 'Tragen Sie die Beschwerde in das Beschwerdebuch (Libro de Reclamaciones) des Geschäfts ein.'],
      ['Si no resuelven, ponga la reclamación en Pro Consumidor. Es gratis y se puede hacer en persona, por teléfono o por internet.', 'If they do not solve it, file a claim with Pro Consumidor. It is free and can be done in person, by phone or online.', 'Bleibt es ungelöst, reichen Sie die Beschwerde bei Pro Consumidor (Verbraucherschutzbehörde) ein. Das ist kostenlos und geht persönlich, telefonisch oder online.'],
      ['Vaya a la conciliación con sus pruebas. Si no hay acuerdo, le quedan los tribunales, por lo general hasta dos años después del último hecho.', 'Attend the conciliation with your evidence. If there is no agreement, the courts remain, generally up to two years after the last event.', 'Gehen Sie mit Ihren Beweisen zum Schlichtungstermin. Ohne Einigung bleibt der Gerichtsweg, in der Regel bis zwei Jahre nach dem letzten Vorfall.', '/servicios/consumidor'],
    ],
  },
};
