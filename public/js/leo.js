/* Leo's body: connects what happens on the page to his mind (leo-mind.js) and shows what he feels.
 *
 * He rejoices, steadies, and stays beside the person. He says a warm goodbye, encourages them to finish
 * and celebrates when they come back (owner's decision). Two rules remain: every line must be true (no invented
 * deadlines or scarcity), and none of that pressing happens while someone is writing about loss, harm or fear.
 * Add ?leo=debug to any page with Leo on it to see his state and try every expression.
 */
(function () {
  'use strict';
  var Mind = window.LeoMind;
  var stages = [].slice.call(document.querySelectorAll('[data-leo]'));
  if (!Mind) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var office = /^\/admin/.test(location.pathname);   // the lawyer's side: he keeps quiet company
  var now = function () { return Date.now(); };
  var snd = function (n) { if (window.LegalSound) window.LegalSound.play(n); };
  var ls = { get: function () { try { return JSON.parse(localStorage.getItem('ld-leo') || '{}') || {}; } catch (e) { return {}; } }, set: function (v) { try { localStorage.setItem('ld-leo', JSON.stringify(v)); } catch (e) { /* private mode */ } } };
  var ss = { get: function (k) { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } } };

  var EXPR = ['night', 'focused', 'love', 'proud', 'joy', 'excited', 'tender', 'steady', 'shy', 'relieved', 'sorry',
    'content', 'bright', 'listening', 'thinking', 'confused', 'grateful', 'determined', 'cheer', 'miss', 'bye'];
  var LG = document.documentElement.lang;
  var T = function (es, eng, de) { return LG === 'es' ? es : LG === 'de' && de ? de : eng; };   // German not written yet shows the English
  // What he says. `close` lines are for someone he already knows well.
  var LINES = {
    grief: { any: T(['Lamento mucho su pérdida. Tómese el tiempo que necesite; aquí estoy.', 'Eso pesa mucho. Vamos un paso a la vez, juntos.'], ['I am so sorry for your loss. Take all the time you need; I am right here.', 'That is a lot to carry. We will go one step at a time, together.'], ['Es tut mir sehr leid um Ihren Verlust. Nehmen Sie sich alle Zeit, die Sie brauchen; ich bin hier.', 'Das wiegt schwer. Wir gehen Schritt für Schritt, gemeinsam.']) },
    harm: { any: T(['Siento mucho que le haya pasado eso. Gracias por confiarnos algo así.', 'Hizo bien en escribir. Lo que nos cuente queda entre usted y los abogados de Juris.'], ['I am sorry that happened to you. Thank you for trusting us with it.', 'You did the right thing by writing. What you tell us stays between you and the Juris lawyers.'], ['Es tut mir sehr leid, dass Ihnen das passiert ist. Danke, dass Sie uns so etwas anvertrauen.', 'Es war richtig, zu schreiben. Was Sie uns erzählen, bleibt zwischen Ihnen und dem Juris-Anwaltsteam.']) },
    fear: { any: T(['Respire. No está solo en esto; un abogado de Juris leerá cada palabra que escriba.', 'Me quedo a su lado. Cuénteme qué pasó, con sus propias palabras.'], ['Breathe. You are not alone in this; a Juris lawyer will read every word you write.', 'I am staying right beside you. Tell me what happened, in your own words.'], ['Atmen Sie durch. Sie sind damit nicht allein; ein Anwalt oder eine Anwältin von Juris liest jedes Wort, das Sie schreiben.', 'Ich bleibe an Ihrer Seite. Erzählen Sie mir in Ihren eigenen Worten, was passiert ist.']) },
    anger: { any: T(['Tiene razón en molestarse. Cuénteme todo; para esto estamos.', 'Eso no está bien. Vamos a ponerlo por escrito, con calma y con fuerza.'], ['You have every reason to be upset. Tell me everything; this is what we are here for.', 'That is not right. Let us put it in writing, calmly and firmly.'], ['Sie haben allen Grund, verärgert zu sein. Erzählen Sie mir alles; dafür sind wir da.', 'Das ist nicht in Ordnung. Halten wir es schriftlich fest, ruhig und bestimmt.']) },
    shame: { any: T(['Aquí nadie le juzga. A todos nos pasa; lo importante es que ya está aquí.', 'No tiene de qué apenarse. Los abogados hemos visto de todo.'], ['Nobody here judges you. It happens to everyone; what matters is that you are here.', 'There is nothing to be embarrassed about. Lawyers have seen it all.'], ['Hier verurteilt Sie niemand. Das passiert jedem; wichtig ist, dass Sie jetzt hier sind.', 'Dafür müssen Sie sich nicht schämen. Wir Anwälte haben schon alles gesehen.']) },
    confusion: { any: T(['No tiene que saberlo; para eso estamos. Cuénteme qué pasó y nosotros lo ordenamos.', 'No hace falta usar palabras legales. Dígalo como se lo diría a un amigo.'], ['You do not need to know; that is our job. Tell me what happened and we will sort it out.', 'No legal words needed. Say it the way you would tell a friend.'], ['Sie müssen das nicht wissen; dafür sind wir da. Erzählen Sie mir, was passiert ist, und wir ordnen es.', 'Juristische Begriffe sind nicht nötig. Sagen Sie es so, wie Sie es einem Freund erzählen würden.']) },
    joy: { any: T(['¡Qué buena noticia! Felicidades. Vamos a hacerlo bien.', '¡Cuánto me alegra! Hagámoslo bien desde el principio.'], ['What wonderful news! Congratulations. Let us do this properly.', 'That makes me so happy! Let us get it right from the start.'], ['Was für eine schöne Nachricht! Herzlichen Glückwunsch. Machen wir es richtig.', 'Das freut mich sehr! Machen wir es von Anfang an richtig.']) },
    dream: { any: T(['¡Su propio negocio! Me encanta estar en el comienzo.', 'Un proyecto nuevo. ¡Me emociona por usted!'], ['Your own business! I love being there at the beginning.', 'A new project. I am excited for you!'], ['Ihr eigenes Unternehmen! Ich bin gern von Anfang an dabei.', 'Ein neues Projekt. Ich freue mich für Sie!']) },
    gratitude: { any: T(['Con mucho gusto. Para eso estoy.', 'Gracias a usted por confiar.'], ['My pleasure. That is what I am here for.', 'Thank you for trusting us.'], ['Sehr gern. Dafür bin ich da.', 'Ich danke Ihnen für Ihr Vertrauen.']) },
    hope: { any: T(['Yo también lo espero. Vamos a hacer todo lo que esté de nuestra parte.'], ['I hope so too. We will do everything on our side.'], ['Das hoffe ich auch. Wir tun alles, was in unserer Hand liegt.']) },
    family: { any: T(['Los temas de familia merecen cuidado. Seré claro y delicado.'], ['Family matters deserve care. I will be gentle and clear.'], ['Familienangelegenheiten verdienen Sorgfalt. Ich bleibe behutsam und klar.']) },
    long: { any: T(['Leo cada palabra. Siga, no hay prisa.', 'Gracias por explicarlo tan bien.'], ['I am reading every word. Go on, there is no hurry.', 'Thank you for explaining it so well.'], ['Ich lese jedes Wort. Schreiben Sie weiter, es eilt nicht.', 'Danke, dass Sie es so gut erklären.']) },
    stuck: { any: T(['No hay respuesta incorrecta. Empiece por lo que pasó, aunque sea una sola frase.', 'Tómese su tiempo. Puede empezar por "Necesito ayuda con…".'], ['There is no wrong answer. Start with what happened, even one sentence.', 'Take your time. You can start with "I need help with…".'], ['Es gibt keine falsche Antwort. Beginnen Sie mit dem, was passiert ist, auch mit nur einem Satz.', 'Lassen Sie sich Zeit. Sie können mit „Ich brauche Hilfe bei…“ beginnen.']) },
    erasing: { any: T(['No tiene que quedar perfecto. Un abogado de Juris le preguntará lo que falte.'], ['It does not have to be perfect. A Juris lawyer will ask for anything missing.'], ['Es muss nicht perfekt sein. Das Juris-Anwaltsteam fragt nach, wenn etwas fehlt.']) },
    done: { any: T(['¡Listo! Estoy orgulloso de usted.', 'Ya quedó. ¡Muy bien hecho!'], ['Done! I am proud of you.', 'That went through. Well done!'], ['Geschafft! Ich bin stolz auf Sie.', 'Das ist angekommen. Sehr gut gemacht!']), close: T(['¡Listo! Sabía que lo lograría.', 'Otro paso dado, juntos.'], ['Done! I knew you would.', 'Another step taken, together.'], ['Geschafft! Ich wusste, dass Sie es schaffen.', 'Wieder ein Schritt, gemeinsam.']) },
    oops: { any: T(['No se preocupe, estas cosas pasan. Lo arreglamos juntos.'], ['It is all right, these things happen. We fix it together.'], ['Keine Sorge, so etwas passiert. Wir bringen es gemeinsam in Ordnung.']) },
    worry: { any: T(['Falta algo. Mire el campo marcado en rojo.'], ['Something is missing. Look at the field marked in red.'], ['Es fehlt etwas. Sehen Sie sich das rot markierte Feld an.']) },
    upload: { any: T(['Recibido. Lo guardo con cuidado.', '¡Gracias! Eso nos ayuda mucho.'], ['Got it. I will keep it safe.', 'Thank you! That helps a lot.'], ['Erhalten. Ich bewahre es sorgfältig auf.', 'Danke! Das hilft uns sehr.']) },
    message: { any: T(['¡Le respondieron! Mire abajo.', 'Llegó un mensaje para usted.'], ['You have a reply! Look below.', 'A message just came in for you.'], ['Sie haben eine Antwort! Sehen Sie unten nach.', 'Eine Nachricht für Sie ist eingegangen.']) },
    milestone: { any: T(['¡Un paso más! Esto avanza.', '¡Mire eso! Su caso sigue adelante.'], ['One more step! This is moving.', 'Look at that! Your case is moving forward.'], ['Ein Schritt weiter! Es geht voran.', 'Sehen Sie nur! Ihr Fall kommt voran.']) },
    searchEmpty: { any: T(['Mmm… no lo encuentro con esas palabras. Pruebe con otras, o cuéntemelo y lo vemos.'], ['Hmm… I cannot find it with those words. Try others, or tell me about it and we will see.'], ['Hmm… mit diesen Worten finde ich es nicht. Versuchen Sie andere, oder erzählen Sie es mir, und wir sehen weiter.']) },
    pet: { any: T(['Uh-uh… ¡gracias!', 'Justo ahí.', 'Qué amable. Ahora dígame, ¿en qué le ayudo?'], ['Hoo-hoo… thank you!', 'That is the spot.', 'You are kind. Now, how can I help?'], ['Hu-hu… danke!', 'Genau da.', 'Wie freundlich. Nun sagen Sie mir: Wie kann ich helfen?']), close: T(['Qué bien me trata usted.', 'Ya somos amigos, ¿verdad?'], ['You are so kind to me.', 'We are friends by now, are we not?'], ['Sie sind so freundlich zu mir.', 'Wir sind doch inzwischen Freunde, nicht wahr?']) },
    wake: { any: T(['¡Solo descansaba los ojos!', '¡Despierto! Nuestra oficina nunca cierra.'], ['I was only resting my eyes!', 'Awake! Our office never closes.'], ['Ich habe nur kurz die Augen ausgeruht!', 'Wach! Unser Büro schließt nie.']) },
    dizzy: { any: T(['Uy… todo me da vueltas.', '¡Una más y salgo volando!'], ['Whoa… everything is spinning.', 'One more and I take off!'], ['Oh… alles dreht sich.', 'Noch einmal, und ich fliege davon!']) },
    pass: { any: T(['No miro. Su contraseña es solo suya.'], ['I am not looking. Your password is yours alone.'], ['Ich schaue nicht hin. Ihr Passwort gehört nur Ihnen.']) },
    drag: { any: T(['¡Eh, que yo vuelo solo!', 'Bájeme con cuidado, por favor.'], ['Hey, I can fly on my own!', 'Put me down gently, please.'], ['He, ich kann allein fliegen!', 'Bitte setzen Sie mich sanft ab.']) },
    shy: { any: T(['Ay… me está mirando.', '¡Me va a hacer sonrojar!'], ['Oh… you are looking at me.', 'You are making me blush!'], ['Oh… Sie sehen mich an.', 'Gleich werde ich rot!']) },
    back: { any: T(['¡Qué gusto verle de nuevo!', 'Bienvenido otra vez. Le guardé todo en orden.'], ['Good to see you again!', 'Welcome back. I kept everything in order.'], ['Schön, Sie wiederzusehen!', 'Willkommen zurück. Ich habe alles für Sie aufbewahrt.']) },
    night: { any: T(['Es tarde, y aquí estoy. Nuestra oficina no cierra.'], ['It is late, and here I am. Our office does not close.'], ['Es ist spät, und ich bin hier. Unser Büro schließt nicht.']) },
    streak: { any: T(['¡{n} días seguidos visitándome! Qué alegría me da.', '¡{n} días seguidos! Ya es costumbre nuestra.'], ['{n} days in a row visiting me! That makes me so happy.', '{n} days in a row! It is our habit now.'], ['{n} Tage in Folge besuchen Sie mich! Das freut mich sehr.', '{n} Tage in Folge! Das ist schon unsere Gewohnheit.']) },
    missed: { any: T(['¡Le extrañé! Hacía {n} días que no le veía.', '¡Por fin! {n} días sin verle; ya me hacía falta.'], ['I missed you! I had not seen you for {n} days.', 'At last! {n} days without you; I was missing you.'], ['Ich habe Sie vermisst! {n} Tage habe ich Sie nicht gesehen.', 'Endlich! {n} Tage ohne Sie; Sie haben mir gefehlt.']) },
    unfinished: { any: T(['Dejó su caso a medias y se lo guardé. ¿Lo terminamos ahora?', 'Su caso sigue aquí, esperándole. Terminémoslo hoy.'], ['You left your case half done and I kept it for you. Shall we finish it now?', 'Your case is still here, waiting for you. Let us finish it today.'], ['Sie haben Ihren Fall halb fertig gelassen, und ich habe ihn für Sie aufbewahrt. Wollen wir ihn jetzt abschließen?', 'Ihr Fall ist noch hier und wartet auf Sie. Schließen wir ihn heute ab.']) },
    tabBack: { any: T(['¡Volvió! Aquí seguía, esperándole.', '¡Qué bueno que regresó! Sigamos.'], ['You are back! I was right here, waiting.', 'So glad you came back! Let us go on.'], ['Sie sind zurück! Ich habe hier auf Sie gewartet.', 'Schön, dass Sie wieder da sind! Machen wir weiter.']) },
    leaving: { any: T(['Hasta pronto. Aquí estaré cuando vuelva.', 'Que le vaya bien. Vuelva cuando quiera; yo no me muevo de aquí.'], ['See you soon. I will be here when you come back.', 'Take care. Come back whenever you like; I am not going anywhere.'], ['Bis bald. Ich bin hier, wenn Sie zurückkommen.', 'Alles Gute. Kommen Sie wieder, wann Sie möchten; ich bleibe hier.']) },
    leavingUnfinished: { any: T(['Vaya tranquilo. Lo que escribió queda guardado en este dispositivo; seguimos cuando quiera.', 'Sin apuro. Su texto queda guardado aquí y lo retomamos donde lo dejó.'], ['Go ahead, no worries. What you wrote stays saved on this device; we go on whenever you like.', 'No rush. Your text stays saved here and we pick up where you left off.'], ['Gehen Sie ruhig. Was Sie geschrieben haben, bleibt auf diesem Gerät gespeichert; wir machen weiter, wann Sie möchten.', 'Keine Eile. Ihr Text bleibt hier gespeichert, und wir machen dort weiter, wo Sie aufgehört haben.']) },
    nudgeStart: { any: T(['¿Empezamos ya? Mientras antes lo cuente, antes lo lee un abogado de Juris.', 'No lo deje para después. Dé el primer paso ahora, yo le acompaño.'], ['Shall we start now? The sooner you tell us, the sooner a Juris lawyer reads it.', 'Do not put it off. Take the first step now; I am with you.'], ['Fangen wir jetzt an? Je früher Sie es erzählen, desto früher liest es das Juris-Anwaltsteam.', 'Schieben Sie es nicht auf. Machen Sie jetzt den ersten Schritt; ich begleite Sie.']) },
    nudgeContinue: { any: T(['¡Siga, no se detenga! Va muy bien.', 'No lo deje a medias. Un poco más y queda enviado.'], ['Keep going, do not stop! You are doing great.', 'Do not leave it half done. A little more and it is sent.'], ['Weiter so, nicht aufhören! Sie machen das sehr gut.', 'Lassen Sie es nicht halb fertig. Noch ein wenig, und es ist gesendet.']) },
    nudgeAlmost: { any: T(['¡Ya casi! Solo falta enviar. ¡Hágalo ahora!', '¡Un clic más y lo recibe un abogado de Juris!'], ['Almost there! All that is left is to send. Do it now!', 'One more click and a Juris lawyer has it!'], ['Fast geschafft! Es fehlt nur noch das Senden. Tun Sie es jetzt!', 'Noch ein Klick, und das Juris-Anwaltsteam hat es!']) },
    remember_upload: { any: T(['La última vez me dejó sus documentos. Siguen aquí, bien guardados.'], ['Last time you left me your documents. They are still here, safely kept.'], ['Letztes Mal haben Sie mir Ihre Dokumente dagelassen. Sie sind noch hier, sicher aufbewahrt.']) },
    remember_done: { any: T(['Me acuerdo de la última vez: dio un paso importante. Hoy seguimos desde ahí.'], ['I remember last time: you took an important step. Today we go on from there.'], ['Ich erinnere mich an letztes Mal: Sie haben einen wichtigen Schritt gemacht. Heute machen wir dort weiter.']) },
    remember_milestone: { any: T(['Me acuerdo: su caso avanzó la última vez. Veamos cómo va hoy.'], ['I remember: your case moved forward last time. Let us see how it is going today.'], ['Ich erinnere mich: Ihr Fall ist letztes Mal vorangekommen. Sehen wir, wie es heute steht.']) },
    remember_joy: { any: T(['¡Me acordé de su buena noticia! Me alegró el día.'], ['I remembered your good news! It made my day.'], ['Ich habe an Ihre gute Nachricht gedacht! Sie hat mir den Tag verschönert.']) },
    remember_dream: { any: T(['Me quedé pensando en su proyecto. ¿Seguimos con él?'], ['I kept thinking about your project. Shall we go on with it?'], ['Ich habe noch an Ihr Projekt gedacht. Machen wir damit weiter?']) },
    // What he understands: one useful thing at a time
    safety: { any: T(['Si está en peligro ahora, llame al 911. Lo que escriba aquí solo lo ven los abogados de Juris.'], ['If you are in danger right now, call 911. What you write here is seen only by the Juris lawyers.'], ['Wenn Sie jetzt in Gefahr sind, rufen Sie die 911 an. Was Sie hier schreiben, sieht nur das Juris-Anwaltsteam.']) },
    deadline: { any: T(['Veo que hay un plazo o una fecha de por medio. Escríbala exacta; es lo primero que un abogado querrá saber.'], ['I see there is a deadline or a date involved. Write it exactly; it is the first thing a lawyer will want to know.'], ['Ich sehe, dass eine Frist oder ein Datum im Spiel ist. Schreiben Sie es genau auf; das ist das Erste, was das Juris-Anwaltsteam wissen möchte.']) },
    complete: { any: T(['Con eso un abogado ya tiene lo esencial. Muy bien explicado.', 'Está muy claro. Con esto ya se puede empezar a trabajar.'], ['With that a lawyer has the essentials. Very well explained.', 'That is very clear. This is enough to start working.'], ['Damit hat das Juris-Anwaltsteam das Wesentliche. Sehr gut erklärt.', 'Das ist sehr klar. Damit kann die Arbeit beginnen.']) },
    retry_money: { any: T(['Una cifra me ayuda, aunque sea aproximada: por ejemplo «RD$25,000» o «unos 40 mil». Si no la sabe, diga «no sé».'], ['A figure helps, even a rough one: for example “RD$25,000” or “about 40 thousand”. If you do not know, say “I do not know”.'], ['Eine Zahl hilft mir, auch eine ungefähre: zum Beispiel „RD$25,000“ oder „etwa 40 Tausend“. Wenn Sie es nicht wissen, sagen Sie „weiß ich nicht“.']) },
    retry_span: { any: T(['¿Cuánto tiempo, más o menos? Por ejemplo «3 años», «8 meses» o «desde 2019».'], ['Roughly how long? For example “3 years”, “8 months” or “since 2019”.'], ['Wie lange ungefähr? Zum Beispiel „3 Jahre“, „8 Monate“ oder „seit 2019“.']) },
    retry_unit: { any: T(['¿Años, meses o semanas?'], ['Years, months or weeks?'], ['Jahre, Monate oder Wochen?']) },
    retry_date: { any: T(['¿Qué fecha, más o menos? Por ejemplo «3 de noviembre» o «hace dos semanas». El mes basta.'], ['Roughly what date? For example “3 November” or “two weeks ago”. The month is enough.'], ['Welches Datum ungefähr? Zum Beispiel „3. November“ oder „vor zwei Wochen“. Der Monat genügt.']) },
    q_trabajo_tiempo: { any: T(['¿Cuánto tiempo trabajó ahí? Con eso se calculan sus prestaciones.'], ['How long did you work there? Your severance is calculated from that.'], ['Wie lange haben Sie dort gearbeitet? Danach berechnen sich Ihre Abfindungsansprüche (prestaciones laborales).']) },
    q_trabajo_salario: { any: T(['¿Cuánto ganaba al mes, más o menos? Ayuda a calcular lo que le corresponde.'], ['Roughly how much did you earn a month? It helps work out what you are owed.'], ['Wie viel haben Sie ungefähr im Monat verdient? Das hilft zu berechnen, was Ihnen zusteht.']) },
    q_trabajo_fecha: { any: T(['¿Qué día terminó el trabajo? La fecha importa porque hay plazos para reclamar.'], ['What day did the job end? The date matters because there are time limits to claim.'], ['An welchem Tag endete die Arbeit? Das Datum ist wichtig, weil es Fristen für Ansprüche gibt.']) },
    q_trabajo_motivo: { any: T(['¿Le dieron algún motivo, o alguna carta? Cuéntelo tal como pasó.'], ['Did they give you a reason, or a letter? Tell it just as it happened.'], ['Wurde Ihnen ein Grund genannt oder ein Schreiben übergeben? Erzählen Sie es genau so, wie es war.']) },
    q_alquiler_contrato: { any: T(['¿Hay contrato por escrito, o fue de palabra? Las dos cosas valen; solo dígame cuál.'], ['Is there a written contract, or was it verbal? Both count; just tell me which.'], ['Gibt es einen schriftlichen Vertrag, oder war es mündlich? Beides zählt; sagen Sie mir nur, was zutrifft.']) },
    q_alquiler_tiempo: { any: T(['¿Desde cuándo alquila, y cuántos meses hay pendientes, si los hay?'], ['Since when have you rented, and how many months are outstanding, if any?'], ['Seit wann mieten Sie, und wie viele Monate sind offen, falls es welche gibt?']) },
    q_alquiler_monto: { any: T(['¿De cuánto es el alquiler o el depósito? Un aproximado basta.'], ['How much is the rent or the deposit? An estimate is enough.'], ['Wie hoch ist die Miete oder die Kaution? Ein ungefährer Betrag genügt.']) },
    q_familia_hijos: { any: T(['¿Hay hijos menores de edad? Cambia el tipo de proceso.'], ['Are there children under 18? It changes the kind of process.'], ['Gibt es minderjährige Kinder? Das ändert die Art des Verfahrens.']) },
    q_familia_acuerdo: { any: T(['¿Están los dos de acuerdo, o la otra persona se opone?'], ['Do you both agree, or does the other person object?'], ['Sind Sie beide einverstanden, oder ist die andere Person dagegen?']) },
    q_familia_tiempo: { any: T(['¿Cuánto tiempo llevan casados o separados?'], ['How long have you been married or separated?'], ['Wie lange sind Sie verheiratet oder getrennt?']) },
    q_herencia_testamento: { any: T(['¿Sabe si dejó testamento? Si no lo sabe, también sirve decirlo.'], ['Do you know if there is a will? If you do not know, that is useful to say too.'], ['Wissen Sie, ob es ein Testament gibt? Wenn Sie es nicht wissen, ist auch das hilfreich.']) },
    q_herencia_bienes: { any: T(['¿Qué dejó: una casa, un terreno, cuentas? Una lista sencilla basta.'], ['What was left: a house, land, accounts? A simple list is enough.'], ['Was wurde hinterlassen: ein Haus, ein Grundstück, Konten? Eine einfache Liste genügt.']) },
    q_herencia_herederos: { any: T(['¿Quiénes son los herederos: hijos, hermanos, cónyuge?'], ['Who are the heirs: children, siblings, spouse?'], ['Wer sind die Erben: Kinder, Geschwister, Ehegatte?']) },
    q_deuda_monto: { any: T(['¿De cuánto es la deuda, más o menos?'], ['Roughly how much is the debt?'], ['Wie hoch ist die Schuld ungefähr?']) },
    q_deuda_documento: { any: T(['¿Tiene algo que lo pruebe: un pagaré, un recibo, mensajes? Todo sirve.'], ['Do you have anything that proves it: a promissory note, a receipt, messages? It all helps.'], ['Haben Sie etwas, das es beweist: einen Schuldschein (pagaré), eine Quittung, Nachrichten? Alles hilft.']) },
    q_deuda_tiempo: { any: T(['¿Desde cuándo se debe? La fecha importa por los plazos.'], ['Since when has it been owed? The date matters for time limits.'], ['Seit wann ist es geschuldet? Das Datum ist wegen der Fristen wichtig.']) },
    q_accidente_fecha: { any: T(['¿Qué día fue el accidente?'], ['What day was the accident?'], ['An welchem Tag war der Unfall?']) },
    q_accidente_acta: { any: T(['¿Se levantó un acta o hubo denuncia? Si no, dígalo también.'], ['Was a police report made? If not, say so too.'], ['Wurde ein Protokoll aufgenommen oder Anzeige erstattet? Wenn nicht, sagen Sie es bitte auch.']) },
    q_accidente_seguro: { any: T(['¿Alguno de los vehículos tiene seguro? Si lo sabe, anótelo.'], ['Is either vehicle insured? If you know, write it down.'], ['Ist eines der Fahrzeuge versichert? Wenn Sie es wissen, notieren Sie es.']) },
    q_vehiculo_matricula: { any: T(['¿La matrícula está a su nombre, o todavía a nombre del vendedor?'], ['Is the registration in your name, or still in the seller’s?'], ['Ist die Zulassung (matrícula) auf Ihren Namen, oder noch auf den des Verkäufers?']) },
    q_vehiculo_monto: { any: T(['¿En cuánto fue la compra, más o menos?'], ['Roughly how much was the purchase?'], ['Wie viel hat der Kauf ungefähr gekostet?']) },
    q_inmueble_titulo: { any: T(['¿El inmueble tiene certificado de título? Si no está seguro, dígalo.'], ['Does the property have a certificate of title? If you are not sure, say so.'], ['Hat die Immobilie einen Eigentumstitel (certificado de título)? Wenn Sie nicht sicher sind, sagen Sie es.']) },
    q_inmueble_monto: { any: T(['¿Cuál es el precio acordado, más o menos?'], ['What is the agreed price, roughly?'], ['Wie hoch ist der vereinbarte Preis ungefähr?']) },
    q_inmueble_donde: { any: T(['¿En qué ciudad o provincia está el inmueble?'], ['In which city or province is the property?'], ['In welcher Stadt oder Provinz liegt die Immobilie?']) },
    q_empresa_actividad: { any: T(['¿A qué se va a dedicar el negocio? En una frase basta.'], ['What will the business do? One sentence is enough.'], ['Was wird das Unternehmen tun? Ein Satz genügt.']) },
    q_empresa_socios: { any: T(['¿Va solo o con socios? Eso define el tipo de empresa.'], ['Are you on your own or with partners? That decides the type of company.'], ['Gründen Sie allein oder mit Partnern? Davon hängt die Gesellschaftsform ab.']) },
    q_migracion_nacionalidad: { any: T(['¿De qué nacionalidad es usted? Los requisitos cambian según el país.'], ['What is your nationality? Requirements change by country.'], ['Welche Staatsangehörigkeit haben Sie? Die Voraussetzungen hängen vom Land ab.']) },
    q_migracion_estatus: { any: T(['¿Cómo está su situación hoy: turista, residencia vencida, otra?'], ['What is your status today: tourist, expired residency, something else?'], ['Wie ist Ihr Status heute: Tourist, abgelaufene Aufenthaltserlaubnis, etwas anderes?']) },
    q_contratos_partes: { any: T(['¿Entre quiénes es el contrato? Por ejemplo: «entre mi empresa y un proveedor».'], ['Who is the contract between? For example: “between my company and a supplier”.'], ['Zwischen wem wird der Vertrag geschlossen? Zum Beispiel: „zwischen meinem Unternehmen und einem Lieferanten“.']) },
    q_contratos_objeto: { any: T(['¿De qué trata, en una frase? Por ejemplo: «vender un carro» o «servicios de diseño».'], ['What is it about, in one sentence? For example: “selling a car” or “design services”.'], ['Worum geht es, in einem Satz? Zum Beispiel: „ein Auto verkaufen“ oder „Designleistungen“.']) },
    q_contratos_monto: { any: T(['¿De cuánto es el contrato, más o menos? Si no hay dinero de por medio, dígalo.'], ['Roughly how much is the contract worth? If no money is involved, say so.'], ['Welchen Wert hat der Vertrag ungefähr? Wenn kein Geld im Spiel ist, sagen Sie es.']) },
    q_contratos_plazo: { any: T(['¿Para cuándo lo necesita firmado?'], ['When do you need it signed by?'], ['Bis wann brauchen Sie ihn unterschrieben?']) },
    q_reclamos_contraparte: { any: T(['¿Contra quién es el reclamo: una persona, una empresa, un banco, el Estado?'], ['Who is the claim against: a person, a company, a bank, the State?'], ['Gegen wen richtet sich der Anspruch: eine Person, ein Unternehmen, eine Bank, den Staat?']) },
    q_reclamos_fecha: { any: T(['¿Cuándo pasó? Una fecha aproximada basta; importa por los plazos.'], ['When did it happen? An approximate date is enough; it matters for time limits.'], ['Wann ist es passiert? Ein ungefähres Datum genügt; es ist wegen der Fristen wichtig.']) },
    q_reclamos_monto: { any: T(['¿Cuánto dinero está en juego, más o menos? Si no es de dinero, dígalo.'], ['Roughly how much money is at stake? If it is not about money, say so.'], ['Um wie viel Geld geht es ungefähr? Wenn es nicht um Geld geht, sagen Sie es.']) },
    q_reclamos_pruebas: { any: T(['¿Qué tiene que lo pruebe: contrato, recibos, mensajes, fotos, testigos?'], ['What do you have that proves it: a contract, receipts, messages, photos, witnesses?'], ['Was haben Sie als Beweis: Vertrag, Quittungen, Nachrichten, Fotos, Zeugen?']) },
    q_pi_nombre: { any: T(['¿Cómo se llama la marca, la obra o el invento?'], ['What is the name of the brand, work or invention?'], ['Wie heißt die Marke, das Werk oder die Erfindung?']) },
    q_pi_uso: { any: T(['¿Ya lo usa o lo vende? ¿Desde cuándo?'], ['Are you already using or selling it? Since when?'], ['Nutzen oder verkaufen Sie es bereits? Seit wann?']) },
    q_pi_pais: { any: T(['¿En qué países lo quiere proteger, además de República Dominicana?'], ['In which countries do you want it protected, besides the Dominican Republic?'], ['In welchen Ländern möchten Sie es schützen, außer in der Dominikanischen Republik?']) },
    q_exterior_pais: { any: T(['¿En qué país vive usted, o de qué país es el documento?'], ['Which country do you live in, or which country is the document from?'], ['In welchem Land leben Sie, oder aus welchem Land stammt das Dokument?']) },
    q_exterior_documento: { any: T(['¿Qué documento es: acta, cédula, título, poder, sentencia…?'], ['Which document is it: a certificate, ID, degree, power of attorney, judgment…?'], ['Um welches Dokument geht es: Urkunde, Ausweis (cédula), Abschluss, Vollmacht, Urteil…?']) },
    q_exterior_plazo: { any: T(['¿Para cuándo lo necesita listo?'], ['When do you need it ready by?'], ['Bis wann brauchen Sie es fertig?']) },
    q_inversion_monto: { any: T(['¿Cuánto piensa invertir, más o menos?'], ['Roughly how much do you plan to invest?'], ['Wie viel möchten Sie ungefähr investieren?']) },
    q_inversion_pais: { any: T(['¿Desde qué país invierte, o dónde tiene su residencia fiscal?'], ['Which country are you investing from, or where are you tax resident?'], ['Aus welchem Land investieren Sie, oder wo sind Sie steuerlich ansässig?']) },
    q_inversion_plazo: { any: T(['¿Para cuándo quiere tenerlo hecho?'], ['When do you want it done by?'], ['Bis wann möchten Sie es erledigt haben?']) },
    q_operar_empresa: { any: T(['¿Cómo se llama la empresa, y cuál es su RNC si lo tiene a mano?'], ['What is the company called, and its RNC if you have it handy?'], ['Wie heißt das Unternehmen, und wie lautet seine RNC, falls Sie sie zur Hand haben?']) },
    q_operar_plazo: { any: T(['¿Hay una fecha límite: una inspección, un vencimiento, una licitación?'], ['Is there a deadline: an inspection, an expiry, a tender?'], ['Gibt es eine Frist: eine Inspektion, einen Ablauf, eine Ausschreibung?']) },
    morning: { any: T(['¡Buenos días! Cuando usted diga, empezamos.'], ['Good morning! Ready when you are.'], ['Guten Morgen! Wann immer Sie bereit sind, fangen wir an.']) }
  };
  // In the moments that matter he speaks to the person by name
  var NAMED = { grief: 1, harm: 1, fear: 1, shame: 1, done: 1, milestone: 1, remember_upload: 1, remember_done: 1, remember_milestone: 1 };
  // Never the same line twice in a row, across pages too
  var used = ss.get('ld-leo-said') || {};
  var lineFor = function (key, familiar, name, data) {
    var set = LINES[key]; if (!set) return null;
    var pool = (familiar && set.close) ? set.close.concat(set.any) : set.any;
    var fresh = pool.filter(function (l) { return l !== used[key]; });
    var line = (fresh.length ? fresh : pool)[Math.floor(Math.random() * (fresh.length || pool.length))];
    used[key] = line; ss.set('ld-leo-said', used);
    if (data && data.n != null) line = line.replace('{n}', data.n);
    if (name && NAMED[key]) line = name + ', ' + line.charAt(0).toLowerCase() + line.slice(1);
    if (key === 'back' && name) line = T('¡Qué gusto verle de nuevo, ' + name + '!', 'Good to see you again, ' + name + '!', 'Schön, Sie wiederzusehen, ' + name + '!');
    return line;
  };

  window.LeoSay = lineFor;   // the conversation (leo-talk.js) speaks with the same words
  if (!stages.length) return;

  // ---- One mind for the page (there is one Leo, even if he is drawn twice) ----
  var mem = ls.get(), hour = new Date().getHours(), night = hour >= 22 || hour < 5;
  var mind = Mind.createMind({ now: now(), bond: Math.max(mem.bond || 0, Math.min(0.3, (mem.pets || 0) * 0.03)), baseV: office ? 0.2 : 0.25, baseA: office ? 0.3 : night ? 0.3 : 0.45, maxLines: office ? 4 : 10 });
  mind.restore(ss.get('ld-leo-state'), now());
  var save = function () { var s = mind.snapshot(now()); ss.set('ld-leo-state', s); var m = ls.get(); m.bond = Math.max(m.bond || 0, s.bond); ls.set(m); };
  addEventListener('pagehide', save);

  var bodies = stages.map(function (stage) {
    var leo = stage.querySelector('.leo-live'); if (!leo) return null;
    var guide = stage.closest('[data-lia-guide]'), text = guide && guide.querySelector('[data-lia-text]');
    // The pose a page asks for is something he does with his own face and body, not a different picture
    var POSE = { lee: 'focused', docs: 'focused', idea: 'bright content', lupa: 'thinking', firma: 'steady', fiesta: 'cheer', ok: 'proud', pago: 'proud', ups: 'sorry', espera: 'thinking', vuela: 'excited', duerme: 'night' };
    var base = function () { return (stage.dataset.mood || '') + (night && !stage.dataset.mood ? ' night' : '') + ' ' + (POSE[stage.dataset.pose] || ''); };
    var overlay = base(), lastExpr = '';
    var shown = null, lead = null, lastBreath = 0, feeling = null, lastWag = '';
    var pulse = function (cls, ms) { leo.classList.remove(cls); void leo.getBoundingClientRect(); leo.classList.add(cls); setTimeout(function () { leo.classList.remove(cls); }, ms); };
    // Small things that fly off him: sparks, feathers, dust, notes
    var emit = function (kind, n, spread) {
      if (calm || !stage.classList.contains('is-live') && !stage.classList.contains('is-feeling')) return;
      for (var i = 0; i < n; i++) {
        var b = document.createElement('i'); b.className = 'leo-bit leo-bit-' + kind; b.setAttribute('aria-hidden', 'true');
        if (kind === 'spark') b.textContent = '✦'; else if (kind === 'note') b.textContent = i % 2 ? '♪' : '♫'; else if (kind === 'heart') b.textContent = '♥';
        var ang = (i / n) * Math.PI * 2 + Math.random() * 0.8, far = (spread || 46) * (0.6 + Math.random() * 0.6);
        b.style.setProperty('--bx', (Math.cos(ang) * far).toFixed(0) + 'px');
        b.style.setProperty('--by', (kind === 'feather' ? 30 + Math.random() * 40 : kind === 'dust' ? -6 - Math.random() * 8 : Math.sin(ang) * far - 14).toFixed(0) + 'px');
        b.style.setProperty('--br', (Math.random() * 240 - 120).toFixed(0) + 'deg');
        b.style.setProperty('--bd', (i * 45) + 'ms');
        stage.appendChild(b);
        (function (el) { setTimeout(function () { el.remove(); }, 1900); })(b);
      }
    };
    // What each feeling sounds like when it comes over him
    var VOICE = { cheer: 'flutter', excited: 'flutter', miss: 'whimper', thinking: 'hmm', confused: 'hmm', relieved: 'sigh', grateful: 'coo', love: 'coo', determined: 'flap', shy: 'giggle' };
    // Moments that surprise him get a "take": he ducks, then pops up wide-eyed
    var TAKE = { 'thread:message': 1, 'tab:back': 1, 'visit:return': 1, 'visit:missed': 1, 'visit:remember': 1, 'self:wake': 1, 'case:milestone': 1 };
    var HEART = { 'feel:grief': 1, 'feel:harm': 1, 'feel:shame': 1, 'feel:gratitude': 1, 'write:erasing': 1 };
    var BREATHE = { 'feel:grief': 1, 'feel:harm': 1, 'feel:fear': 1 }, breathing;
    var FX = { cheer: ['spark', 8, 60], proud: ['spark', 5, 54], excited: ['spark', 4, 50], love: ['heart', 5, 44], grateful: ['heart', 3, 36], content: ['note', 2, 40] };
    var show = function (expr) {
      lastExpr = expr || '';
      // a strong feeling takes over from the pose; a mild one adds to it
      var want = ((mind.look(now()).reacting ? base().replace(POSE[stage.dataset.pose] || '', '') : overlay) + ' ' + (expr || '')).split(' ').filter(Boolean), key = want.join(' ');
      if (key === shown) return;
      // A change of feeling passes through his whole body: a blink, a small squash, then the new face
      if (shown !== null && !calm) { pulse('blink', 140); pulse('is-shift', 380); (expr || '').split(' ').forEach(function (x) { if (FX[x]) emit.apply(null, FX[x]); if (VOICE[x] && mind.look(now()).reacting && stage === stages[0]) snd(VOICE[x]); }); }
      shown = key;
      EXPR.forEach(function (m) { leo.classList.toggle('mood-' + m, want.indexOf(m) >= 0); });
    };
    new MutationObserver(function () { overlay = base(); show(lastExpr); }).observe(stage, { attributes: true, attributeFilter: ['data-pose'] });
    // While he is saying something heartfelt, the page's routine hints wait their turn.
    var holding = null, original = null;
    if (text) new MutationObserver(function () {
      if (holding && text.textContent !== holding) { original = text.textContent; text.textContent = holding; }
    }).observe(text, { childList: true, characterData: true, subtree: true });
    // A hint about what the person is pointing at (a service in the list) wins: his line gives way and he waits his turn
    if (guide) guide.addEventListener('lia:hint', function () { if (holding) { holding = null; original = null; guide.classList.remove('leo-speaks'); } });
    var say = function (line, ms) {
      if (!text || !line) return;
      if (guide && Date.now() - (guide._hintAt || 0) < 10000) return;
      if (original === null) original = text.textContent;
      holding = line; text.textContent = line;
      // He looks straight at the person when he speaks to them
      if (!calm) { leo.style.setProperty('--px', '0px'); leo.style.setProperty('--py', '0.6px'); leo.style.setProperty('--hr', '0deg'); }
      // His beak moves while he speaks, about as long as the line takes to say
      if (!calm) pulse('is-talking', Math.min(2800, 500 + line.length * 28));
      if (guide) { guide.classList.remove('leo-speaks'); void guide.offsetWidth; guide.classList.add('leo-speaks'); }
      setTimeout(function () { if (holding === line) { holding = null; text.textContent = original; original = null; if (guide) guide.classList.remove('leo-speaks'); } }, Math.max(ms || 0, 3200 + line.length * 45));
    };
    // The body follows the mind: expression, breathing, warmth in the cheeks, ears, eyelids
    // A feeling he is showing stays for as long as it was meant to; the mind's mood comes back after it
    var holdUntil = 0, settle = null;
    var render = function () {
      var l = mind.look(now());
      if (!lead && Date.now() >= holdUntil) show(l.expr);
      leo.style.setProperty('--warm', l.warm);
      leo.style.setProperty('--perk', l.perk + 'deg');
      leo.style.setProperty('--lid', l.lid);
      // Pupils widen with fondness and good feeling, as eyes do
      leo.style.setProperty('--dil', (1 + l.bond * 0.14 + Math.max(0, l.v) * 0.1).toFixed(3));
      var wag = l.v > 0.55 ? '1.3s' : l.v < 0 ? '4s' : '2.6s'; if (wag !== lastWag) { lastWag = wag; leo.style.setProperty('--wag', wag); }
      if (Math.abs(l.breath - lastBreath) >= 0.4) { lastBreath = l.breath; leo.style.setProperty('--breath', l.breath + 's'); }
      return l;
    };
    var react = function (r) {
      if (!r) return;
      var expr = r.expr;
      if (r.key === 'touch:pet' && r.familiar) expr = 'love';
      if (r.key === 'visit:return' && r.familiar) expr = 'love';
      clearTimeout(lead); lead = null;
      if (TAKE[r.key] && !calm) { pulse('is-take', 720); if (r.sound !== null) snd('peep'); }
      // A page may be showing one of his still poses; while he feels something, the living owl steps forward.
      if (expr) { stage.classList.add('is-feeling'); clearTimeout(feeling); feeling = setTimeout(function () { stage.classList.remove('is-feeling'); }, r.ms + (r.lead ? r.lead[1] : 0)); }
      if (r.lead) { show(r.lead[0]); lead = setTimeout(function () { lead = null; show(expr); if (r.sound) snd(r.sound); }, r.lead[1]); }
      else { if (expr) show(expr); if (r.sound) snd(r.sound); }
      // Wing over his heart for the things that are hard to say; then he breathes slowly, so the person can too
      if (HEART[r.key] && !calm) setTimeout(function () { pulse('do-heart', 3200); }, (r.lead ? r.lead[1] : 0) + 250);
      if (BREATHE[r.key]) { stage.classList.add('is-breathing'); clearTimeout(breathing); breathing = setTimeout(function () { stage.classList.remove('is-breathing'); }, 18000); }
      if (r.line === 'remember' && r.data) r.line = 'remember_' + r.data.k;
      if (r.line) setTimeout(function () { say(lineFor(r.line, r.familiar, stage.dataset.name, r.data), r.ms); }, r.lead ? r.lead[1] : 0);
      if (expr) { holdUntil = Date.now() + (r.ms || 0) + (r.lead ? r.lead[1] : 0); clearTimeout(settle); settle = setTimeout(render, r.ms + (r.lead ? r.lead[1] : 0) + 60); }
      else setTimeout(render, r.ms + (r.lead ? r.lead[1] : 0) + 60);
    };
    return { stage: stage, leo: leo, react: react, render: render, show: show, say: say, emit: emit, pulse: pulse };
  }).filter(Boolean);
  if (!bodies.length) return;
  var main = bodies[0];

  // Something happened: the mind decides, every drawing of him shows it, only the first one speaks.
  var fire = function (key, data) {
    var r = mind.event(key, now(), data);
    // What mattered today is what he will remember next time (the kind of moment only, never what was written)
    var MOMENT = { 'form:upload': 'upload', 'page:success': 'done', 'case:milestone': 'milestone', 'feel:joy': 'joy', 'feel:dream': 'dream' };
    if (r && MOMENT[key]) { var mm = ls.get(); mm.moment = { k: MOMENT[key], d: new Date().toISOString().slice(0, 10) }; ls.set(mm); }
    if (r) bodies.forEach(function (b, i) { b.react(i ? Object.assign({}, r, { line: null, sound: null }) : r); });
    else bodies.forEach(function (b) { b.render(); });
    return r;
  };
  bodies.forEach(function (b) { b.render(); });
  setInterval(function () { if (!document.hidden) bodies.forEach(function (b) { b.render(); }); }, 2500);

  // ---- Arriving ----
  var today = new Date().toISOString().slice(0, 10), flashEl = document.querySelector('.flash');
  var dayGap = mem.last ? Math.round((Date.parse(today) - Date.parse(mem.last)) / 86400000) : 0;
  var streak = dayGap === 1 ? (mem.streak || 1) + 1 : dayGap === 0 ? (mem.streak || 1) : 1;
  var draft = null; try { draft = JSON.parse(localStorage.getItem('ld-draft-intake') || 'null'); } catch (e) { /* ignore */ }
  var hasDraft = !!draft && String(draft.v || draft.text || draft).length > 20;
  if (mem.last && mem.last !== today && !ss.get('ld-leo-hi') && !flashEl && !office) {
    ss.set('ld-leo-hi', 1);
    setTimeout(function () {
      var r = (hasDraft && location.pathname !== '/empezar' && fire('visit:unfinished'))
        || (dayGap >= 5 && fire('visit:missed', { n: dayGap }))
        || (mem.moment && mem.moment.d !== today && LINES['remember_' + mem.moment.k] && fire('visit:remember', { k: mem.moment.k }))
        || (streak >= 2 && fire('visit:streak', { n: streak }));
      if (r && r.key === 'visit:remember') { var m3 = ls.get(); delete m3.moment; ls.set(m3); }   // said once, not every day
      if (!r) fire('visit:return');
    }, 1400);
  }
  else if (night && !ss.get('ld-leo-night') && !flashEl) { ss.set('ld-leo-night', 1); setTimeout(function () { fire('visit:night'); }, 2600); }
  else if (hour >= 5 && hour < 10 && !ss.get('ld-leo-am') && !flashEl && !office) { ss.set('ld-leo-am', 1); setTimeout(function () { fire('visit:morning'); }, 2600); }
  if (mem.seen !== today) mem.visits = (mem.visits || 0) + 1;
  mem.streak = streak; mem.last = mem.seen = today; ls.set(mem);
  if (flashEl) setTimeout(function () { fire(flashEl.classList.contains('flash-error') ? 'page:error' : 'page:success'); }, 900);
  if (document.querySelector('.stamp-toast')) setTimeout(function () { fire('case:milestone'); }, 1600);

  // ---- How he is treated (the "alive" layer in app.js moves him; here he feels it) ----
  bodies.forEach(function (b) {
    var leo = b.leo, had = {};
    var WATCH = { 'is-happy': 'touch:pet', 'is-hop': 'touch:tap', 'is-spin': 'touch:spin', 'is-drag': 'touch:carry', 'is-cover': 'self:password' };
    new MutationObserver(function () {
      Object.keys(WATCH).forEach(function (c) {
        var on = leo.classList.contains(c);
        if (on && !had[c]) { fire(WATCH[c]); if (c === 'is-happy') { var m = ls.get(); m.pets = (m.pets || 0) + 1; ls.set(m); } }
        had[c] = on;
      });
      // What his body does leaves traces: dust where he lands, a feather when he is shaken, a yawn before sleep
      var c2 = leo.classList;
      if (c2.contains('is-hop') && !had.hop2) { snd('flap'); setTimeout(function () { b.emit('dust', 4, 30); }, 430); }
      if (c2.contains('is-spin') && !had.spin2) snd('flutter');
      if (c2.contains('is-startle') && !had.st2) snd('peep');
      if (c2.contains('is-wind') && !had.wind2) snd('ruffle');
      if (c2.contains('is-back') && !had.back2) { snd('flutter'); setTimeout(function () { snd('drop'); }, 430); }
      if (c2.contains('is-sleepy') && !had.sl2) snd('yawn');
      if (c2.contains('is-drag') && !had.drag2) { snd('flurry'); clearInterval(b.wings); b.wings = setInterval(function () { if (leo.classList.contains('is-drag')) snd('flutter'); else clearInterval(b.wings); }, 520); }
      had.wind2 = c2.contains('is-wind'); had.drag2 = c2.contains('is-drag');
      if (c2.contains('is-spin') && !had.spin2) setTimeout(function () { b.emit('feather', 3, 40); }, 500);
      if (c2.contains('is-startle') && !had.st2) b.emit('feather', 1, 30);
      if (c2.contains('is-back') && !had.back2) setTimeout(function () { b.emit('dust', 5, 34); b.emit('feather', 1, 30); }, 420);
      if (c2.contains('is-sleepy') && !had.sl2 && !calm) b.pulse('do-yawn', 2400);
      had.hop2 = c2.contains('is-hop'); had.spin2 = c2.contains('is-spin'); had.st2 = c2.contains('is-startle'); had.back2 = c2.contains('is-back'); had.sl2 = c2.contains('is-sleepy');
      var asleep = leo.classList.contains('is-asleep');
      if (had.asleep && !asleep) fire('self:wake');
      had.asleep = asleep;
    }).observe(leo, { attributes: true, attributeFilter: ['class'] });
    var stare;
    leo.addEventListener('pointerenter', function () { if (calm) return; stare = setTimeout(function () { if (!leo.classList.contains('is-happy') && !leo.classList.contains('is-drag')) fire('touch:stare'); }, 2400); });
    leo.addEventListener('pointerleave', function () { clearTimeout(stare); });
    leo.addEventListener('pointerdown', function () { clearTimeout(stare); });
  });

  // ---- He listens to what the person writes, and to how they write it ----
  var readTimer, thinkTimer, longSaid = false, peak = 0, erased = 0, stuckTimer;
  var isStory = function (f) { return f && f.matches && f.matches('textarea'); };
  document.addEventListener('input', function (e) {
    var f = e.target; if (!isStory(f)) return;
    clearTimeout(stuckTimer);
    var len = f.value.length;
    if (len > peak) peak = len;
    else if (peak - len > 25) { peak = len; if (++erased >= 3) { erased = 0; fire('write:erasing'); } }
    clearTimeout(thinkTimer);
    // When the person pauses, he thinks about what they wrote. If he is still saying something else, he waits
    // his turn and tries again, for as long as they stay on that text.
    if (!office && len > 40) {
      var tries = 0, think = function () {
        if (document.activeElement !== f && tries) return;
        var a = mind.advise(f.value, now());
        if (a) bodies.forEach(function (b, i) { b.react(i ? Object.assign({}, a, { line: null, sound: null }) : a); });
        // one thing per pause: the next question waits until they have written something more
        if (!a && ++tries < 8) thinkTimer = setTimeout(think, 3000);
      };
      thinkTimer = setTimeout(think, 2400);
    }
    clearTimeout(readTimer);
    readTimer = setTimeout(function () {
      var r = mind.read(f.value, now());
      if (r) { if (r.data && r.data.intensity) r.ms = Math.round(r.ms * (0.8 + 0.4 * r.data.intensity)); bodies.forEach(function (b, i) { b.react(i ? Object.assign({}, r, { line: null, sound: null }) : r); }); attend(); return; }
      if (!longSaid && f.value.trim().split(/\s+/).length > 60) { longSaid = true; fire('write:long'); }
      else if (len > 30 && !mind.look(now()).reacting) bodies.forEach(function (b) { b.show('focused'); });
    }, 350);
  });
  document.addEventListener('focusin', function (e) {
    var f = e.target; if (!isStory(f) || f.value.length > 15) return;
    clearTimeout(stuckTimer);
    stuckTimer = setTimeout(function () { if (document.activeElement === f && f.value.length <= 15) fire('write:stuck'); }, 25000);
  });
  document.addEventListener('focusout', function (e) { if (isStory(e.target)) { clearTimeout(stuckTimer); bodies.forEach(function (b) { b.render(); }); } });
  // While someone is telling him something he leans in. If they are hurting he makes himself a little
  // smaller and looks up at them, the way one crouches beside a person who is upset.
  var attend = function () {
    var f = document.activeElement, on = !!f && f.matches && f.matches('textarea, input[type=text], input:not([type])') && !office;
    bodies.forEach(function (b) {
      b.leo.style.setProperty('--near', !on ? '1' : mind.gentle() ? '0.96' : '1.05');
      b.leo.classList.toggle('is-attending', on);
      b.leo.classList.toggle('is-gentle', mind.gentle());
    });
  };
  document.addEventListener('focusin', attend); document.addEventListener('focusout', function () { setTimeout(attend, 60); });
  setInterval(attend, 2500);

  // ---- Forms ----
  document.addEventListener('change', function (e) {
    var f = e.target; if (!f.matches) return;
    if (f.matches('input[type=file]')) { if (f.files && f.files.length) fire('form:upload'); }
    else if (f.matches('input[type=checkbox][name=consent]')) { if (f.checked) fire('form:consent'); }
    else if (f.matches('input[type=radio], select')) fire('form:choice');
  });
  document.addEventListener('invalid', function () { fire('form:invalid'); }, true);
  document.addEventListener('submit', function () { fire('form:submit'); save(); }, true);

  // ---- The conversation and the search box ----
  var thread = document.querySelector('[data-thread]');
  if (thread) new MutationObserver(function (list) {
    list.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1 && n.classList.contains('msg') && !n.classList.contains('msg-mine')) fire('thread:message'); }); });
  }).observe(thread, { childList: true });
  var emptyTimer;
  new MutationObserver(function (list) {
    for (var i = 0; i < list.length; i++) for (var j = 0; j < list[i].addedNodes.length; j++) {
      var n = list[i].addedNodes[j];
      if (n.nodeType !== 1) continue;
      if (n.classList.contains('find-none') || (n.querySelector && n.querySelector('.find-none'))) { clearTimeout(emptyTimer); emptyTimer = setTimeout(function () { if (document.querySelector('.find-none')) fire('search:empty'); }, 1200); }
      if (n.classList.contains('stamp-toast')) fire('case:milestone');
    }
  }).observe(document.body, { childList: true, subtree: true });

  // ---- He arrives: once per visit he flies down and lands ----
  if (!calm && !ss.get('ld-leo-arrived')) {
    ss.set('ld-leo-arrived', 1);
    var first = bodies.filter(function (b) { var r = b.leo.getBoundingClientRect(); return r.width && r.top < innerHeight && r.bottom > 0 && b.stage.classList.contains('is-live'); })[0];
    if (first) { first.pulse('is-arrive', 1250); snd('flurry'); setTimeout(function () { first.emit('dust', 6, 38); snd('drop'); }, 760); }
  }

  // ---- His eyes are never perfectly still: tiny darts when nothing draws them ----
  if (!calm) {
    var eyeMoved = now();
    document.addEventListener('pointermove', function () { eyeMoved = now(); }, { passive: true });
    document.addEventListener('focusin', function () { eyeMoved = now(); });
    (function dart() {
      setTimeout(dart, 2800 + Math.random() * 4200);   // unhurried: a calm owl looks around now and then
      if (document.hidden || now() - eyeMoved < 3500) return;
      bodies.forEach(function (b) {
        var c = b.leo.classList; if (c.contains('is-asleep') || c.contains('is-cover') || c.contains('is-drag')) return;
        var far = Math.random() < 0.12;
        b.leo.style.setProperty('--px', ((Math.random() - 0.5) * (far ? 5 : 1.6)).toFixed(2) + 'px');
        b.leo.style.setProperty('--py', ((Math.random() - 0.5) * (far ? 2.4 : 1)).toFixed(2) + 'px');
        if (far) b.pulse('blink', 120);
        if (far) b.leo.style.setProperty('--hr', ((Math.random() - 0.5) * 5).toFixed(2) + 'deg');
      });
    })();
  }

  // ---- He wants the person to stay, to finish and to come back ----
  if (!office) {
    var story = document.querySelector('textarea[data-draft], main form textarea'), form = story && story.closest('form');
    var started = function () { return !!story && story.value.trim().length > 20; };
    var almost = function () {
      if (!form || !started()) return false;
      var need = [].filter.call(form.querySelectorAll('[required]'), function (f) { return f.type !== 'hidden' && f.offsetParent !== null; });
      return need.length > 0 && need.every(function (f) { return f.type === 'checkbox' || f.type === 'radio' ? form.querySelector('[name="' + f.name + '"]:checked') : f.value.trim(); });
    };
    // Heading for the tab bar or the address bar: a wave, and a word that their work is safe
    document.addEventListener('mouseout', function (e) {
      if (e.relatedTarget || e.clientY > 0) return;
      if (started()) fire('leave:unfinished');   // only to say their words are safe; he never asks anyone to stay
    });
    // Away in another tab: he does not call after them; he is simply glad when they return
    var awayAt = 0;
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { awayAt = now(); save(); }
      else { if (awayAt && now() - awayAt > 20000) setTimeout(function () { fire('tab:back'); }, 500); }
    });
    // Quiet for a while: he encourages the next step
    var lastAct = now(), act = function () { lastAct = now(); }, nudges = 0;
    ['input', 'pointerdown', 'keydown', 'scroll'].forEach(function (ev) { document.addEventListener(ev, act, { passive: true, capture: true }); });
    setInterval(function () {
      if (document.hidden || now() - lastAct < 90000 || nudges >= 1 || mind.gentle()) return;
      nudges++;
      if (form) fire(almost() ? 'nudge:almost' : started() ? 'nudge:continue' : 'nudge:start');
      else if (document.querySelector('main a[href^="/empezar"]')) fire('nudge:start');
      lastAct = now() - 10000;
    }, 5000);
  }

  // ---- Little things he does on his own when nothing is going on ----
  if (!calm) {
    var IDLE = office ? ['glance', 'earflick'] : ['glance', 'preen', 'stretch', 'glasses', 'wink', 'earflick', 'shake', 'peekbtn', 'tilt', 'slip', 'sway'];
    var recent = [], lastPointer = now();
    document.addEventListener('pointermove', function () { lastPointer = now(); }, { passive: true });
    document.addEventListener('keydown', function () { lastPointer = now(); }, true);
    var idle = function () {
      var l = mind.look(now()), wait = (office ? 16000 : 8000) + Math.random() * 7000 + (1 - l.a) * 6000;
      setTimeout(idle, wait);
      if (document.hidden || l.reacting || now() - lastPointer < 2500) return;
      bodies.forEach(function (b) {
        var c = b.leo.classList, r = b.leo.getBoundingClientRect();
        if (c.contains('is-asleep') || c.contains('is-sleepy') || c.contains('is-drag') || c.contains('is-cover') || c.contains('is-happy') || !b.stage.classList.contains('is-live')) return;
        if (r.bottom < 0 || r.top > innerHeight || !r.width) return;
        // No clowning while someone is writing to him, and none at all while they are hurting
        var quiet = mind.gentle() || c.contains('is-attending');
        var pool = (quiet ? ['tilt', 'sway'] : IDLE).filter(function (k) { return recent.indexOf(k) < 0 && (k !== 'wink' || l.v > 0.2) && (k !== 'stretch' || l.a < 0.6); });
        var k = pool[Math.floor(Math.random() * pool.length)]; if (!k) return;
        recent.push(k); if (recent.length > 3) recent.shift();
        if (k === 'peekbtn') {
          // A glance at the main button, as if to say "whenever you are ready"
          var btn = [].filter.call(document.querySelectorAll('main .btn:not(.btn-ghost), main button[type=submit]'), function (x) { var q = x.getBoundingClientRect(); return q.width && q.top > 0 && q.bottom < innerHeight; })[0];
          if (!btn) return;
          var q = btn.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.38, dx = q.left + q.width / 2 - cx, dy = q.top + q.height / 2 - cy, d = Math.hypot(dx, dy) || 1;
          b.leo.style.setProperty('--px', (dx / d * 3.4).toFixed(2) + 'px'); b.leo.style.setProperty('--py', (dy / d * 2.6).toFixed(2) + 'px');
          b.leo.style.setProperty('--hr', (Math.max(-1, Math.min(1, dx / 260)) * 6).toFixed(2) + 'deg');
          setTimeout(function () { if (now() - lastPointer > 1500) { b.leo.style.setProperty('--px', '0px'); b.leo.style.setProperty('--py', '0px'); b.leo.style.setProperty('--hr', '0deg'); } }, 1800);
          return;
        }
        var IDLE_SND = { shake: ['ruffle', 0], stretch: ['flap', 500], slip: ['tick', 1750], preen: ['ruffle', 700] };
        if (IDLE_SND[k] && b === bodies[0]) setTimeout(function () { snd(IDLE_SND[k][0]); }, IDLE_SND[k][1]);
        var cls = 'do-' + k; c.remove(cls); void b.leo.getBoundingClientRect(); c.add(cls);
        setTimeout(function () { c.remove(cls); }, k === 'slip' ? 3200 : 2600);
      });
    };
    setTimeout(idle, 6000);
  }

  // ---- For other scripts, and for trying him out ----
  window.Leo = {
    event: fire,
    feel: function (expr, key, ms) { bodies.forEach(function (b, i) { b.react({ key: 'manual', expr: expr, ms: ms || 5000, line: i ? null : key, familiar: mind.look(now()).bond >= 0.4 }); }); },
    // Something said to him in conversation: his body reacts, the words are answered there
    hear: function (t) { var r = mind.read(t, now()); if (r) bodies.forEach(function (b) { b.react(Object.assign({}, r, { line: null })); }); else fire('form:choice'); return r; },
    read: function (t) { return Mind.analyze(t); },
    understand: function (t) { return Mind.understand(t); },
    state: function () { return mind.look(now()); }
  };

  if (/[?&]leo=debug\b/.test(location.search)) {
    var el = function (tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
    var panel = el('aside', 'leo-debug'), out = el('pre', '', ''), row = el('div', 'leo-debug-row'), row2 = el('div', 'leo-debug-row');
    panel.append(el('strong', '', 'Leo'), out, row, row2);
    EXPR.forEach(function (x) { var b = el('button', '', x); b.type = 'button'; b.addEventListener('click', function () { bodies.forEach(function (bd) { bd.show(x); }); }); row.append(b); });
    Object.keys(Mind.REACTIONS).forEach(function (k) { var b = el('button', '', k); b.type = 'button'; b.addEventListener('click', function () { fire(k); }); row2.append(b); });
    document.body.append(panel);
    setInterval(function () { var l = mind.look(now()); out.textContent = 'expr ' + (l.expr || '—') + '\nwarmth ' + l.v + '  energy ' + l.a + '\nbond ' + l.bond + '  breath ' + l.breath + 's'; }, 400);
  }
})();
