// What Leo, the guide, explains on each page. First matching entry wins.
const b = (es, en, de) => (de ? { es, en, de } : { es, en });
const pages = [
  [/^\/admin\/casos\/\d+/, b('Este caso', 'This case', 'Dieser Fall'), [
    b('La tarjeta de arriba dice qué le toca hacer ahora en este caso.', 'The card at the top says what is yours to do now on this case.'),
    b('Confirme el pago cuando lo vea en su banco; el cliente recibe el aviso.', 'Confirm the payment once you see it at your bank; the client is notified.'),
    b('Cambie el estado al avanzar: el cliente lo ve al instante en su Oficina Digital.', 'Change the status as you progress: the client sees it at once in their Digital Office.'),
  ]],
  [/^\/admin\/plantillas/, b('Plantillas', 'Templates'), [
    b('Los clientes solo ven las plantillas publicadas.', 'Clients only see published templates.'),
    b('Abra una plantilla para leerla, corregirla y aprobarla.', 'Open a template to read it, correct it and approve it.'),
    b('Marque varias y use los botones de abajo para publicarlas juntas.', 'Tick several and use the buttons at the bottom to publish them together.'),
  ]],
  [/^\/admin/, b('Su Despacho', 'Your firm office'), [
    b('«Su plan de hoy» reúne, en orden, todo lo que espera por usted.', '“Your plan for today” gathers everything waiting on you, in order.'),
    b('Cada tarea le lleva directo a donde se hace; al terminarla, Leo la marca.', 'Each task takes you straight to where it is done; when you finish it, Leo ticks it.'),
    b('En Consultas confirma las citas y pega el enlace de la reunión.', 'In Consultations you confirm bookings and paste the meeting link.'),
  ]],
  [/^\/portal\/casos\/\d+\/firmar|^\/portal\/documentos\/\d+\/firmar|\/firmar/, b('Firmar un documento', 'Signing a document', 'Ein Dokument unterschreiben'), [
    b('Descargue el documento y léalo completo.', 'Download the document and read it in full.', 'Laden Sie das Dokument herunter und lesen Sie es vollständig.'),
    b('Si está de acuerdo, escriba su nombre y marque la casilla.', 'If you agree, type your name and tick the box.', 'Wenn Sie einverstanden sind, geben Sie Ihren Namen ein und setzen Sie das Häkchen.'),
    b('Si tiene dudas, no firme: escríbale primero a su abogado.', 'If you have doubts, do not sign: message your lawyer first.', 'Wenn Sie Zweifel haben, unterschreiben Sie nicht: Schreiben Sie zuerst Ihrer Anwältin oder Ihrem Anwalt.'),
  ]],
  [/^\/portal\/casos\/\d+/, b('Su caso, paso a paso', 'Your case, step by step', 'Ihr Fall, Schritt für Schritt'), [
    b('La tarjeta oscura de arriba siempre dice su siguiente paso.', 'The dark card at the top always shows your next step.', 'Die dunkle Karte oben zeigt immer Ihren nächsten Schritt.'),
    b('Para pagar: transfiera, tome una foto del comprobante y súbala.', 'To pay: make the transfer, take a photo of the receipt and upload it.', 'Zum Bezahlen: Überweisen Sie, fotografieren Sie den Beleg und laden Sie ihn hoch.'),
    b('Para sus documentos: toque cada recuadro y elija el archivo o tome una foto.', 'For your documents: tap each box and choose the file or take a photo.', 'Für Ihre Dokumente: Tippen Sie auf jedes Feld und wählen Sie die Datei oder machen Sie ein Foto.'),
    b('¿Dudas? Escriba en «Mensajes»; un abogado de Juris le responde ahí mismo.', 'Questions? Write under “Messages”; a Juris lawyer replies right there.', 'Fragen? Schreiben Sie unter „Nachrichten“; das Juris-Anwaltsteam antwortet direkt dort.'),
  ]],
  [/^\/portal\/consulta/, b('Agendar una consulta', 'Booking a consultation', 'Eine Beratung buchen'), [
    b('Toque un día y luego una hora.', 'Tap a day and then a time.', 'Tippen Sie auf einen Tag und dann auf eine Uhrzeit.'),
    b('Elija videollamada, WhatsApp o teléfono.', 'Choose video call, WhatsApp or phone.', 'Wählen Sie Videoanruf, WhatsApp oder Telefon.'),
    b('El abogado confirma y el enlace aparece en su Oficina Digital.', 'The lawyer confirms and the link appears in your Digital Office.', 'Das Juris-Anwaltsteam bestätigt, und der Link erscheint in Ihrem Digitalen Büro.'),
  ]],
  [/^\/portal/, b('Su Oficina Digital', 'Your Digital Office', 'Ihr Digitales Büro'), [
    b('Aquí están todos sus casos, documentos y consultas.', 'All your cases, documents and consultations are here.', 'Hier sind alle Ihre Fälle, Dokumente und Beratungen.'),
    b('El caso marcado con 👉 tiene algo que le toca a usted.', 'A case marked with 👉 has something for you to do.', 'Ein Fall mit 👉 hat etwas, das Sie tun müssen.'),
    b('Toque un caso para ver en qué va y qué sigue.', 'Tap a case to see where it stands and what comes next.', 'Tippen Sie auf einen Fall, um zu sehen, wo er steht und wie es weitergeht.'),
  ]],
  [/^\/empezar/, b('Empezar su caso', 'Starting your case', 'Ihren Fall beginnen'), [
    b('Toque el área y luego el servicio; el precio está en cada tarjeta.', 'Tap the area and then the service; the price is on each card.', 'Tippen Sie auf das Rechtsgebiet und dann auf die Leistung; der Preis steht auf jeder Karte.'),
    b('Cuente su situación con sus palabras. No hace falta lenguaje legal.', 'Describe your situation in your own words. No legal language needed.', 'Beschreiben Sie Ihre Lage in eigenen Worten. Juristische Sprache ist nicht nötig.'),
    b('Los documentos se suben después, dentro de su Oficina Digital.', 'Documents are uploaded later, inside your Digital Office.', 'Dokumente laden Sie später hoch, in Ihrem Digitalen Büro.'),
    b('Si no sabe qué elegir, toque «Otro asunto» y le orientamos.', 'If you are unsure what to pick, tap “Something else” and we will guide you.', 'Wenn Sie unsicher sind, was Sie wählen sollen, tippen Sie auf „Etwas anderes“, und wir helfen Ihnen weiter.'),
  ]],
  [/^\/plantillas\/.+|^\/documentos/, b('Crear su documento', 'Creating your document', 'Ihr Dokument erstellen'), [
    b('Complete los espacios; la barra de arriba le dice cuánto falta.', 'Fill in the blanks; the bar at the top tells you how much is left.', 'Füllen Sie die Lücken aus; die Leiste oben zeigt, wie viel noch fehlt.'),
    b('Al terminar puede imprimirlo o guardarlo como PDF.', 'When done you can print it or save it as a PDF.', 'Danach können Sie es drucken oder als PDF speichern.'),
    b('Queda guardado en su Oficina Digital y puede editarlo cuando quiera.', 'It stays saved in your Digital Office and you can edit it any time.', 'Es bleibt in Ihrem Digitalen Büro gespeichert, und Sie können es jederzeit bearbeiten.'),
  ]],
  [/^\/plantillas/, b('Plantillas de documentos', 'Document templates', 'Dokumentvorlagen'), [
    b('Busque por nombre o entre por categoría.', 'Search by name or browse by category.', 'Suchen Sie nach Namen oder stöbern Sie nach Kategorie.'),
    b('Elija una plantilla y complete los espacios.', 'Pick a template and fill in the blanks.', 'Wählen Sie eine Vorlage und füllen Sie die Lücken aus.'),
    b('Si su caso es delicado, mejor pídale revisión a un abogado.', 'If your matter is sensitive, better ask a lawyer to review it.', 'Wenn Ihre Angelegenheit heikel ist, lassen Sie sie besser von einem Anwalt oder einer Anwältin von Juris prüfen.'),
  ]],
  [/^\/servicios/, b('Servicios y precios', 'Services & pricing', 'Leistungen und Preise'), [
    b('Escriba en el buscador lo que necesita, por ejemplo «divorcio».', 'Type what you need in the search box, for example “divorce”.', 'Geben Sie in das Suchfeld ein, was Sie brauchen, zum Beispiel „Scheidung“.'),
    b('El precio que ve son los honorarios; los impuestos del Estado van aparte.', 'The price shown is the fee; government taxes are separate.', 'Der angezeigte Preis ist das Honorar; staatliche Steuern kommen gesondert hinzu.'),
    b('Toque «Empezar» en el servicio y yo le acompaño.', 'Tap “Start” on the service and I will walk with you.', 'Tippen Sie bei der Leistung auf „Beginnen“, und ich begleite Sie.'),
  ]],
  [/^\/herramientas/, b('Herramientas gratuitas', 'Free tools', 'Kostenlose Werkzeuge'), [
    b('Son gratis y no guardamos lo que escriba.', 'They are free and we do not store what you type.', 'Sie sind kostenlos, und wir speichern nicht, was Sie eingeben.'),
    b('Responda las preguntas y al final verá su resultado.', 'Answer the questions and you will see your result at the end.', 'Beantworten Sie die Fragen, und am Ende sehen Sie Ihr Ergebnis.'),
    b('El resultado es orientación general, no asesoría para su caso.', 'The result is general guidance, not advice for your case.', 'Das Ergebnis ist eine allgemeine Orientierung, keine Beratung zu Ihrem Fall.'),
  ]],
  [/^\/(ingresar|registro|recuperar|restablecer)/, b('Su cuenta', 'Your account', 'Ihr Konto'), [
    b('Use el correo con el que se registró.', 'Use the email you registered with.', 'Verwenden Sie die E-Mail-Adresse, mit der Sie sich registriert haben.'),
    b('Toque el ojo para ver la contraseña mientras la escribe.', 'Tap the eye to see the password as you type it.', 'Tippen Sie auf das Auge, um das Passwort beim Eingeben zu sehen.'),
    b('¿La olvidó? En Ingresar, deje la contraseña vacía y le enviamos un código a su correo.', 'Forgot it? On the sign-in page, leave the password empty and we email you a code.', 'Vergessen? Lassen Sie auf der Anmeldeseite das Passwort leer, und wir senden Ihnen einen Code per E-Mail.'),
  ]],
  [/^\/cuenta/, b('Mi cuenta', 'My account', 'Mein Konto'), [
    b('Aquí actualiza sus datos y su contraseña.', 'Update your details and password here.', 'Hier aktualisieren Sie Ihre Daten und Ihr Passwort.'),
    b('Puede autorizar a un familiar para que hable con la firma por usted.', 'You can authorize a relative to speak with the firm on your behalf.', 'Sie können einen Angehörigen bevollmächtigen, in Ihrem Namen mit der Kanzlei zu sprechen.'),
    b('En «Quién ve mis casos» está cada persona que puede abrir uno, y ahí le quita el acceso.', '“Who sees my cases” lists everyone who can open one, and that is where you remove their access.', 'Unter „Wer meine Fälle sieht“ steht jede Person, die einen Fall öffnen kann. Dort entziehen Sie den Zugang.'),
  ]],
  [/.*/, b('Cómo funciona', 'How it works', 'So funktioniert es'), [
    b('Elija su servicio y vea el precio antes de empezar.', 'Pick your service and see the price before you start.', 'Wählen Sie Ihre Leistung und sehen Sie den Preis, bevor Sie beginnen.'),
    b('Cuéntenos su caso y contrate en línea.', 'Tell us about your case and hire online.', 'Erzählen Sie uns von Ihrem Fall und beauftragen Sie online.'),
    b('Suba sus documentos con una foto desde su teléfono.', 'Upload your documents with a photo from your phone.', 'Laden Sie Ihre Dokumente mit einem Foto vom Handy hoch.'),
    b('Siga cada avance en su Oficina Digital; yo le digo siempre qué sigue.', 'Follow every update in your Digital Office; I always tell you what comes next.', 'Verfolgen Sie jede Neuigkeit in Ihrem Digitalen Büro; ich sage Ihnen immer, wie es weitergeht.'),
  ]],
];
const forPath = (path) => { const p = pages.find(([re]) => re.test(path)); return { title: p[1], steps: p[2] }; };
module.exports = { forPath };
