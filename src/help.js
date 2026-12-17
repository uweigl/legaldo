// What Leo, the guide, explains on each page. First matching entry wins.
const b = (es, en, de) => (de ? { es, en, de } : { es, en });
const pages = [
  [/^\/admin\/casos\/\d+/, b('Este caso', 'This case'), [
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
    b('«Requieren su atención» reúne todo lo que espera por usted.', '“Needs your attention” gathers everything waiting on you.'),
    b('Cada tarjeta tiene un botón que le lleva directo a la acción.', 'Each card has a button that takes you straight to the action.'),
    b('En Consultas confirma las citas y pega el enlace de la reunión.', 'In Consultations you confirm bookings and paste the meeting link.'),
  ]],
  [/^\/portal\/casos\/\d+\/firmar|^\/portal\/documentos\/\d+\/firmar|\/firmar/, b('Firmar un documento', 'Signing a document'), [
    b('Descargue el documento y léalo completo.', 'Download the document and read it in full.'),
    b('Si está de acuerdo, escriba su nombre y marque la casilla.', 'If you agree, type your name and tick the box.'),
    b('Si tiene dudas, no firme: escríbale primero a su abogado.', 'If you have doubts, do not sign: message your lawyer first.'),
  ]],
  [/^\/portal\/casos\/\d+/, b('Su caso, paso a paso', 'Your case, step by step'), [
    b('La tarjeta oscura de arriba siempre dice su siguiente paso.', 'The dark card at the top always shows your next step.'),
    b('Para pagar: transfiera, tome una foto del comprobante y súbala.', 'To pay: make the transfer, take a photo of the receipt and upload it.'),
    b('Para sus documentos: toque cada recuadro y elija el archivo o tome una foto.', 'For your documents: tap each box and choose the file or take a photo.'),
    b('¿Dudas? Escriba en «Mensajes»; su abogado responde ahí mismo.', 'Questions? Write under “Messages”; your lawyer replies right there.'),
  ]],
  [/^\/portal\/consulta/, b('Agendar una consulta', 'Booking a consultation'), [
    b('Toque un día y luego una hora.', 'Tap a day and then a time.'),
    b('Elija videollamada, WhatsApp o teléfono.', 'Choose video call, WhatsApp or phone.'),
    b('El abogado confirma y el enlace aparece en su Oficina Digital.', 'The lawyer confirms and the link appears in your Digital Office.'),
  ]],
  [/^\/portal/, b('Su Oficina Digital', 'Your Digital Office'), [
    b('Aquí están todos sus casos, documentos y consultas.', 'All your cases, documents and consultations are here.'),
    b('El caso marcado con 👉 tiene algo que le toca a usted.', 'A case marked with 👉 has something for you to do.'),
    b('Toque un caso para ver en qué va y qué sigue.', 'Tap a case to see where it stands and what comes next.'),
  ]],
  [/^\/empezar/, b('Empezar su caso', 'Starting your case'), [
    b('Toque el área y luego el servicio; el precio está en cada tarjeta.', 'Tap the area and then the service; the price is on each card.'),
    b('Cuente su situación con sus palabras. No hace falta lenguaje legal.', 'Describe your situation in your own words. No legal language needed.'),
    b('Los documentos se suben después, dentro de su Oficina Digital.', 'Documents are uploaded later, inside your Digital Office.'),
    b('Si no sabe qué elegir, toque «Otro asunto» y le orientamos.', 'If you are unsure what to pick, tap “Something else” and we will guide you.'),
  ]],
  [/^\/plantillas\/.+|^\/documentos/, b('Crear su documento', 'Creating your document'), [
    b('Complete los espacios; la barra de arriba le dice cuánto falta.', 'Fill in the blanks; the bar at the top tells you how much is left.'),
    b('Al terminar puede imprimirlo o guardarlo como PDF.', 'When done you can print it or save it as a PDF.'),
    b('Queda guardado en su Oficina Digital y puede editarlo cuando quiera.', 'It stays saved in your Digital Office and you can edit it any time.'),
  ]],
  [/^\/plantillas/, b('Plantillas de documentos', 'Document templates'), [
    b('Busque por nombre o entre por categoría.', 'Search by name or browse by category.'),
    b('Elija una plantilla y complete los espacios.', 'Pick a template and fill in the blanks.'),
    b('Si su caso es delicado, mejor pídale revisión a un abogado.', 'If your matter is sensitive, better ask a lawyer to review it.'),
  ]],
  [/^\/servicios/, b('Servicios y precios', 'Services & pricing'), [
    b('Escriba en el buscador lo que necesita, por ejemplo «divorcio».', 'Type what you need in the search box, for example “divorce”.'),
    b('El precio que ve son los honorarios; los impuestos del Estado van aparte.', 'The price shown is the fee; government taxes are separate.'),
    b('Toque «Empezar» en el servicio y yo le acompaño.', 'Tap “Start” on the service and I will walk with you.'),
  ]],
  [/^\/herramientas/, b('Herramientas gratuitas', 'Free tools'), [
    b('Son gratis y no guardamos lo que escriba.', 'They are free and we do not store what you type.'),
    b('Responda las preguntas y al final verá su resultado.', 'Answer the questions and you will see your result at the end.'),
    b('El resultado es orientación general, no asesoría para su caso.', 'The result is general guidance, not advice for your case.'),
  ]],
  [/^\/(ingresar|registro|recuperar|restablecer)/, b('Su cuenta', 'Your account'), [
    b('Use el correo con el que se registró.', 'Use the email you registered with.'),
    b('Toque el ojo para ver la contraseña mientras la escribe.', 'Tap the eye to see the password as you type it.'),
    b('¿La olvidó? Use «Olvidé mi contraseña» y le enviamos un enlace.', 'Forgot it? Use “Forgot my password” and we will send you a link.'),
  ]],
  [/^\/cuenta/, b('Mi cuenta', 'My account'), [
    b('Aquí actualiza sus datos y su contraseña.', 'Update your details and password here.'),
    b('Puede autorizar a un familiar para que hable con la firma por usted.', 'You can authorize a relative to speak with the firm on your behalf.'),
  ]],
  [/.*/, b('Cómo funciona', 'How it works'), [
    b('Elija su servicio y vea el precio antes de empezar.', 'Pick your service and see the price before you start.'),
    b('Cuéntenos su caso y contrate en línea.', 'Tell us about your case and hire online.'),
    b('Suba sus documentos con una foto desde su teléfono.', 'Upload your documents with a photo from your phone.'),
    b('Siga cada avance en su Oficina Digital; yo le digo siempre qué sigue.', 'Follow every update in your Digital Office; I always tell you what comes next.'),
  ]],
];
const forPath = (path) => { const p = pages.find(([re]) => re.test(path)); return { title: p[1], steps: p[2] }; };
module.exports = { forPath };
