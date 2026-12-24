// Ley núm. 716 sobre Funciones Públicas de los Cónsules Dominicanos (1944). Its registry part now lives in Ley 4-23, its
// notarial part in Ley 140-15 (art. 21). The consulate as an institution is ley-630-16. Sources at the end.
const B = 'https://memoriahistorica.senadord.gob.do/server/api/core/bitstreams/';
module.exports = {
  id: 'ley-716-funciones-de-los-consules',
  number: '716',
  kind: 'ley',
  short: { es: 'Ley de las funciones de los cónsules', en: 'Functions of Consuls Law', de: 'Gesetz über die Aufgaben der Konsuln' },
  official: 'Ley núm. 716, sobre Funciones Públicas de los Cónsules Dominicanos',
  date: '1944-10-09',
  gaceta: 'G. O. núm. 6160',
  status: {
    code: 'modificada',
    note: {
      es: 'Vigente, con cambios. La Ley 140-15 del Notariado modificó su artículo 9 y hoy manda en cómo el cónsul hace de notario. La Ley 4-23 regula el estado civil y la cita entre las leyes que tuvo en cuenta.',
      en: 'In force, with changes. Notary Law 140-15 amended its article 9 and now governs how a consul acts as notary. Law 4-23 governs civil status and lists it among the laws it took into account.',
      de: 'In Kraft, mit Änderungen. Das Notargesetz Ley 140-15 änderte Artikel 9 und regelt heute, wie der Konsul als Notar handelt. Die Ley 4-23 regelt den Personenstand und nennt es unter den berücksichtigten Gesetzen.',
    },
  },
  topic: 'migracion',
  summary: {
    es: 'Ley 716 explicada fácil: el cónsul como notario y registro civil, qué hace si un dominicano muere fuera y cómo cuida sus bienes.',
    en: 'Law 716 in plain words: the consul as notary and registrar, what happens if a Dominican dies abroad and how their property is looked after.',
    de: 'Ley 716 einfach erklärt: der Konsul als Notar und Standesamt, was er tut, wenn ein Dominikaner im Ausland stirbt, und wie er den Besitz schützt.',
  },
  intro: {
    es: 'Para el dominicano que vive fuera, el cónsul es varias personas en una. Hace de notario, de oficial civil y hasta de guardián de una herencia. Esta ley de 1944 dice qué puede hacer y qué fuerza tienen sus papeles aquí.',
    en: 'For a Dominican living abroad, the consul is several people in one: a notary, a registrar and even the keeper of an inheritance. This 1944 law says what a consul can do and what force those papers have here.',
    de: 'Für Dominikaner im Ausland ist der Konsul mehrere Personen in einer: Notar, Standesbeamter und sogar Hüter eines Erbes. Dieses Gesetz von 1944 sagt, was er darf und welche Kraft seine Papiere hier haben.',
  },
  rights: [
    { es: 'Puede firmar en el consulado un poder o un contrato para usarlo aquí. Vale como acto de una autoridad pública.', en: 'You can sign a power of attorney or contract at the consulate for use here. It counts as an act of a public authority.', de: 'Sie können im Konsulat eine Vollmacht oder einen Vertrag für hier unterschreiben. Das gilt als Akt einer Behörde.' },
    { es: 'El cónsul puede registrar nacimientos, bodas y muertes de dominicanos.', en: 'The consul can register births, weddings and deaths of Dominicans.', de: 'Der Konsul kann Geburten, Eheschließungen und Todesfälle von Dominikanern eintragen.' },
    { es: 'Si un familiar muere fuera y no hay herederos allá, el cónsul se ocupa del entierro y cuida lo que dejó.', en: 'If a relative dies abroad with no heirs there, the consul sees to the burial and looks after what they left.', de: 'Stirbt ein Angehöriger im Ausland ohne Erben vor Ort, kümmert sich der Konsul um das Begräbnis und den Nachlass.' },
    { es: 'El cónsul no puede comprar para él los bienes de una herencia que está manejando.', en: 'The consul may not buy for himself property from an estate he is handling.', de: 'Der Konsul darf nichts aus einem Nachlass kaufen, den er verwaltet.' },
  ],
  duties: [
    { es: 'Cuando el acto se tiene que inscribir aquí, el trámite le toca a usted. El cónsul se lo debe avisar.', en: 'When the act has to be registered here, that step is up to you. The consul must tell you so.', de: 'Muss der Akt hier eingetragen werden, ist das Ihre Sache. Der Konsul muss Sie darauf hinweisen.' },
    { es: 'Vaya a firmar usted mismo. El cónsul no certifica la firma de un particular que no firmó delante de él.', en: 'Go and sign in person. The consul does not certify a private person’s signature unless it was signed in front of him.', de: 'Unterschreiben Sie persönlich. Der Konsul beglaubigt keine Privatunterschrift, die nicht vor ihm geleistet wurde.' },
  ],
  parts: [
    {
      h: { es: 'El cónsul hace de notario', en: 'The consul acts as notary', de: 'Der Konsul als Notar' },
      p: {
        es: 'Usted puede hacer ante el cónsul un acto que se va a usar aquí: un poder para vender un solar, por ejemplo (artículos 2 y 7). Vale como hecho ante una autoridad pública.\n\nHoy esa parte la rige la Ley 140-15 del Notariado. Dice que los cónsules pueden hacer de notario para actos que se cumplan en el país. Los vicecónsules también, si el ministro los autoriza (artículo 21).',
        en: 'Before the consul you can make an act to be used here: a power of attorney to sell a plot, for example (articles 2 and 7). It counts as made before a public authority.\n\nToday that part is governed by Notary Law 140-15. It says consuls can act as notary for acts to be carried out in the country. So can vice-consuls, if the minister authorises them (article 21).',
        de: 'Vor dem Konsul können Sie einen Akt für hier errichten: zum Beispiel eine Vollmacht zum Verkauf eines Grundstücks (Artikel 2 und 7). Er gilt wie vor einer Behörde errichtet.\n\nHeute regelt das die Ley 140-15 über das Notariat. Danach dürfen Konsuln als Notar für Akte handeln, die im Land ausgeführt werden. Vizekonsuln auch, wenn der Minister sie ermächtigt (Artikel 21).',
      },
    },
    {
      h: { es: 'Nacimientos, bodas y muertes', en: 'Births, weddings and deaths', de: 'Geburten, Hochzeiten und Todesfälle' },
      p: {
        es: 'El cónsul hace de oficial civil para los dominicanos de su zona (artículo 2). Puede recibir también el reconocimiento de un hijo (artículo 32).\n\nHoy las reglas de esas actas están en la Ley 4-23. Ella repite que el cónsul puede hacerlas para los dominicanos que viven fuera (artículos 114 y 115).',
        en: 'The consul acts as registrar for the Dominicans in the area (article 2). He can also receive the recognition of a child (article 32).\n\nToday the rules for those records are in Law 4-23. It repeats that the consul can make them for Dominicans living abroad (articles 114 and 115).',
        de: 'Der Konsul ist Standesbeamter für die Dominikaner in seinem Gebiet (Artikel 2). Er kann auch die Anerkennung eines Kindes aufnehmen (Artikel 32).\n\nHeute stehen die Regeln dafür in der Ley 4-23. Sie wiederholt, dass der Konsul diese Urkunden für Dominikaner im Ausland errichten kann (Artikel 114 und 115).',
      },
    },
    {
      h: { es: 'Si un dominicano muere fuera', en: 'If a Dominican dies abroad', de: 'Wenn ein Dominikaner im Ausland stirbt' },
      p: {
        es: 'El cónsul de esa zona tiene que averiguar si dejó testamento y si hay herederos allá (artículo 43). Después debe avisar a las autoridades de aquí, con lo que sepa de los bienes y la familia.\n\nSi no hay herederos en ese lugar, se ocupa del entierro (artículo 44) y de que nadie toque lo que dejó (artículo 45). Todo depende también de las leyes del otro país y de los tratados que haya.',
        en: 'The consul for that area must find out whether there is a will and whether there are heirs there (article 43). He must then inform the authorities here, with what he knows of the property and the family.\n\nIf there are no heirs in that place, he sees to the burial (article 44) and to nobody touching what was left (article 45). It all also depends on the other country’s laws and on any treaties.',
        de: 'Der zuständige Konsul muss klären, ob es ein Testament und Erben vor Ort gibt (Artikel 43). Dann informiert er die Behörden hier über Besitz und Familie, soweit bekannt.\n\nGibt es dort keine Erben, sorgt er für das Begräbnis (Artikel 44) und dafür, dass niemand den Nachlass antastet (Artikel 45). Es kommt auch auf das Recht des anderen Landes und auf Verträge an.',
      },
    },
    {
      h: { es: 'Los bienes que dejó', en: 'The property left behind', de: 'Der Nachlass' },
      p: {
        es: 'Si el otro país lo permite, el cónsul hace una lista de todo, con dos testigos (artículo 48). Puede vender lo que se daña y pagar el entierro y la última enfermedad (artículo 50).\n\nOjo con el tiempo. Si pasa un año desde la muerte y no aparece ningún heredero, el cónsul vende lo demás en subasta (artículo 54). El dinero va a la Procuraduría General, con sus cuentas (artículo 55). Cuando llega un heredero, el cónsul deja el caso (artículo 63).',
        en: 'If the other country allows it, the consul lists everything, with two witnesses (article 48). He can sell what would spoil and pay for the burial and last illness (article 50).\n\nWatch the time. If a year passes from the death and no heir appears, the consul sells the rest at auction (article 54). The money goes to the Attorney General’s Office, with accounts (article 55). When an heir arrives, the consul steps aside (article 63).',
        de: 'Erlaubt es das andere Land, listet der Konsul alles vor zwei Zeugen auf (Artikel 48). Er darf Verderbliches verkaufen und Begräbnis und letzte Krankheit bezahlen (Artikel 50).\n\nAchten Sie auf die Zeit. Meldet sich ein Jahr nach dem Tod kein Erbe, versteigert der Konsul den Rest (Artikel 54). Das Geld geht mit Abrechnung an die Generalstaatsanwaltschaft (Artikel 55). Kommt ein Erbe, zieht sich der Konsul zurück (Artikel 63).',
      },
    },
    {
      h: { es: 'Le llega una demanda por el consulado', en: 'A lawsuit reaches you through the consulate', de: 'Eine Klage kommt über das Konsulat' },
      p: {
        es: 'Si alguien lo demanda aquí y usted vive fuera, el acto de alguacil le puede llegar por el consulado (artículo 66). El cónsul le pide que pase a buscarlo (artículo 67). Si no va, puede llevárselo a su casa (artículo 68).\n\nNo lo ignore. Que usted no lo reciba no para el caso: el cónsul devuelve el papel y lo hace constar (artículos 69 y 70). Lea la fecha y busque ayuda.',
        en: 'If someone sues you here and you live abroad, the bailiff’s document can reach you through the consulate (article 66). The consul asks you to come and collect it (article 67). If you do not go, he can take it to your home (article 68).\n\nDo not ignore it. Refusing it is not the end of the case: the consul returns the paper and puts that on record (articles 69 and 70). Read the date and get help.',
        de: 'Verklagt Sie hier jemand und leben Sie im Ausland, kann die Zustellung über das Konsulat kommen (Artikel 66). Der Konsul bittet Sie, sie abzuholen (Artikel 67). Kommen Sie nicht, kann er sie Ihnen nach Hause bringen (Artikel 68).\n\nIgnorieren Sie das nicht. Eine Weigerung beendet den Fall nicht: Der Konsul schickt das Papier zurück und hält es fest (Artikel 69 und 70). Lesen Sie das Datum und holen Sie Hilfe.',
      },
    },
    {
      h: { es: 'Papeles de otro país', en: 'Papers from another country', de: 'Papiere aus einem anderen Land' },
      p: {
        es: 'En 1944 todo documento de fuera tenía que pasar por el cónsul para servir aquí (artículo 3).\n\nHoy hay otro camino. La Ley del Notariado dice que un acto de un notario de otro país vale aquí con el visado que manda el Convenio de La Haya de 1961: la apostilla. Para otros papeles públicos, la Ley 544-14 pide legalización o apostilla. Pregunte cuál le toca antes de mandar nada.',
        en: 'In 1944 every foreign document had to go through the consul to be used here (article 3).\n\nToday there is another way. The Notary Law says an act by a notary from another country is valid here with the mark required by the 1961 Hague Convention: the apostille. For other public papers, Law 544-14 asks for legalisation or apostille. Ask which one applies before sending anything.',
        de: '1944 musste jedes ausländische Dokument über den Konsul laufen, um hier zu gelten (Artikel 3).\n\nHeute gibt es einen anderen Weg. Nach dem Notargesetz gilt der Akt eines ausländischen Notars hier mit dem Vermerk des Haager Übereinkommens von 1961: der Apostille. Für andere öffentliche Papiere verlangt die Ley 544-14 Legalisation oder Apostille. Fragen Sie vorher, was für Sie gilt.',
      },
    },
  ],
  story: {
    es: 'Ramona vive en Madrid y su mamá quería vender un solar en Barahona que estaba a nombre de las dos. Ramona fue al consulado con su pasaporte, dijo qué quería autorizar y firmó un poder delante del cónsul. Él le recordó que el resto del trámite se hacía aquí. Su mamá recibió el papel, y Ramona no tuvo que comprar un pasaje.',
    en: 'Ramona lives in Madrid, and her mother wanted to sell a plot in Barahona that was in both their names. Ramona went to the consulate with her passport, said what she wanted to authorise and signed a power of attorney before the consul. He reminded her that the rest of the process was done here. Her mother received the paper, and Ramona did not have to buy a plane ticket.',
    de: 'Ramona lebt in Madrid, und ihre Mutter wollte ein Grundstück in Barahona verkaufen, das beiden gehörte. Ramona ging mit ihrem Pass zum Konsulat, erklärte, was sie erlauben wollte, und unterschrieb vor dem Konsul eine Vollmacht. Er erinnerte sie daran, dass der Rest hier erledigt wird. Die Mutter bekam das Papier, und Ramona brauchte kein Flugticket.',
  },
  history: [
    { year: '1944', es: 'Sale la Ley 716. Junta en un solo texto lo que el cónsul hace como notario, oficial civil y guardián de herencias.', en: 'Law 716 is passed. It gathers in one text what the consul does as notary, registrar and keeper of estates.', de: 'Die Ley 716 kommt. Sie fasst zusammen, was der Konsul als Notar, Standesbeamter und Nachlasshüter tut.' },
    { year: '2015', es: 'La Ley 140-15 del Notariado cambia su artículo 9 y pone nuevas reglas para el cónsul como notario.', en: 'Notary Law 140-15 changes its article 9 and sets new rules for the consul as notary.', de: 'Das Notargesetz Ley 140-15 ändert Artikel 9 und gibt dem Konsul als Notar neue Regeln.' },
    { year: '2023', es: 'La Ley 4-23 regula de nuevo las actas del estado civil, también las que hace el cónsul.', en: 'Law 4-23 sets new rules for civil records, including those made by the consul.', de: 'Die Ley 4-23 regelt die Personenstandsurkunden neu, auch die des Konsuls.' },
  ],
  quiz: [
    { q: { es: 'El cónsul puede hacer de notario para un acto que se usará en el país.', en: 'The consul can act as notary for an act to be used in the country.', de: 'Der Konsul kann für einen Akt im Land als Notar handeln.' }, true: true, a: { es: 'Lo dicen esta ley y la Ley 140-15 del Notariado.', en: 'Both this law and Notary Law 140-15 say so.', de: 'So steht es hier und im Notargesetz Ley 140-15.' } },
    { q: { es: 'El cónsul puede comprar los bienes de la herencia que administra.', en: 'The consul can buy property from an estate he administers.', de: 'Der Konsul darf Sachen aus dem verwalteten Nachlass kaufen.' }, true: false, a: { es: 'Se lo prohíbe el artículo 61. Si lo hace, pierde el cargo.', en: 'Article 61 forbids it. If he does it, he loses his post.', de: 'Artikel 61 verbietet es. Wer es tut, verliert sein Amt.' } },
    { q: { es: 'El cónsul puede certificar su firma aunque usted no vaya.', en: 'The consul can certify your signature even if you do not go.', de: 'Der Konsul kann Ihre Unterschrift auch ohne Sie beglaubigen.' }, true: false, a: { es: 'La firma de un particular se pone delante de él, dice el artículo 24.', en: 'A private person’s signature must be made in front of him, says article 24.', de: 'Private Unterschriften müssen laut Artikel 24 vor ihm geleistet werden.' } },
  ],
  joke: null,
  articles: [
    { n: '2', es: 'Lo que puede hacer el cónsul: notario, oficial civil, tutelas, herencias, árbitro y avisos de alguacil.', en: 'What the consul can do: notary, registrar, guardianships, estates, arbitrator and bailiff’s notices.', de: 'Was der Konsul darf: Notar, Standesbeamter, Vormundschaften, Nachlässe, Schiedsrichter und Zustellungen.' },
    { n: '20', es: 'Inscribir el acto aquí le toca al interesado. El cónsul debe avisárselo.', en: 'Registering the act here is up to the person concerned. The consul must tell them so.', de: 'Die Eintragung hier ist Sache der Beteiligten. Der Konsul muss darauf hinweisen.' },
    { n: '43', es: 'Si un dominicano muere fuera, el cónsul busca testamento y herederos, y avisa.', en: 'If a Dominican dies abroad, the consul looks for a will and heirs, and gives notice.', de: 'Stirbt ein Dominikaner im Ausland, sucht der Konsul Testament und Erben und meldet es.' },
    { n: '54', es: 'Al año sin herederos, vende en subasta lo que quede.', en: 'After a year without heirs, he sells what is left at auction.', de: 'Nach einem Jahr ohne Erben versteigert er den Rest.' },
    { n: '61', es: 'No puede comprar bienes de esa herencia, ni por medio de otro.', en: 'He may not buy property from that estate, not even through someone else.', de: 'Er darf nichts aus dem Nachlass kaufen, auch nicht über andere.' },
    { n: '21', ley: 'ley-140-15-notariado', es: 'El cónsul hace de notario para actos que se cumplen en el país, con las reglas de esa ley.', en: 'The consul acts as notary for acts carried out in the country, under that law’s rules.', de: 'Der Konsul handelt nach den Regeln dieses Gesetzes als Notar für Akte im Land.' },
  ],
  faq: [
    { q: { es: '¿Sirve aquí un poder hecho en el consulado?', en: 'Is a power of attorney made at the consulate valid here?', de: 'Gilt eine im Konsulat errichtete Vollmacht hier?' }, a: { es: 'Sí. Es como hecho ante una autoridad pública. Pida que diga con claridad qué puede hacer la otra persona y qué no. Un abogado de Juris puede preparar el texto antes.', en: 'Yes. It is as if made before a public authority. Ask for it to say clearly what the other person may and may not do. A Juris lawyer can prepare the text beforehand.', de: 'Ja. Sie gilt wie vor einer Behörde errichtet. Lassen Sie klar hineinschreiben, was die andere Person darf und was nicht. Ein Anwalt oder eine Anwältin von Juris kann den Text vorbereiten.' } },
    { q: { es: '¿Puedo ir a cualquier consulado dominicano?', en: 'Can I go to any Dominican consulate?', de: 'Kann ich zu jedem dominikanischen Konsulat gehen?' }, a: { es: 'Cada cónsul trabaja dentro de su zona. Busque el que atiende el lugar donde usted vive. Salir de esa zona pide un permiso aparte.', en: 'Each consul works within an area. Look for the one that serves where you live. Working outside it needs separate permission.', de: 'Jeder Konsul arbeitet in seinem Gebiet. Suchen Sie den für Ihren Wohnort zuständigen. Außerhalb braucht er eine eigene Erlaubnis.' } },
    { q: { es: '¿Un cónsul honorario puede hacer mi poder?', en: 'Can an honorary consul make my power of attorney?', de: 'Kann ein Honorarkonsul meine Vollmacht errichten?' }, a: { es: 'Por esta ley, en principio no. Solo puede recibir permiso para ciertas cosas, como certificar firmas. Pregunte antes de viajar hasta allá.', en: 'Under this law, in principle no. He can only be allowed certain things, such as certifying signatures. Ask before you travel there.', de: 'Nach diesem Gesetz grundsätzlich nicht. Ihm kann nur Einzelnes erlaubt werden, etwa Unterschriften zu beglaubigen. Fragen Sie vor der Anreise.' } },
    { q: { es: 'Mi hermano murió en otro país y dejó cosas allá. ¿Qué hago?', en: 'My brother died in another country and left things there. What do I do?', de: 'Mein Bruder starb im Ausland und hinterließ dort Sachen. Was tun?' }, a: { es: 'Llame al consulado de esa zona y diga que hay familia. No espere: al año sin herederos, la ley deja vender lo que quede. Tenga a mano los papeles que prueban que son hermanos.', en: 'Call the consulate for that area and say there is family. Do not wait: after a year without heirs, the law allows what is left to be sold. Have ready the papers that prove you are siblings.', de: 'Rufen Sie das zuständige Konsulat an und sagen Sie, dass es Familie gibt. Warten Sie nicht: Nach einem Jahr ohne Erben darf der Rest verkauft werden. Halten Sie Papiere bereit, die die Verwandtschaft belegen.' } },
    { q: { es: 'Para firmar en el consulado, ¿los testigos tienen que ser dominicanos?', en: 'To sign at the consulate, do the witnesses have to be Dominican?', de: 'Müssen die Zeugen beim Unterschreiben im Konsulat Dominikaner sein?' }, a: { es: 'Para un acto de notario, esta ley dice que no hace falta. Pero no pueden ser familia ni empleados del cónsul. Confirme en su consulado cuántos le piden hoy.', en: 'For a notarial act, this law says they need not be. But they may not be the consul’s family or staff. Check with your consulate how many are asked for today.', de: 'Für einen Notarakt verlangt dieses Gesetz es nicht. Verwandte oder Angestellte des Konsuls dürfen es aber nicht sein. Fragen Sie im Konsulat, wie viele heute verlangt werden.' } },
  ],
  services: ['poder', 'firma-desde-exterior', 'defuncion-exterior', 'sucesion-internacional', 'documento-extranjero', 'matrimonio-por-poder'],
  related: ['ley-630-16-consulados-y-servicio-exterior', 'ley-140-15-notariado', 'ley-4-23-actos-del-estado-civil', 'ley-544-14-derecho-internacional-privado'],
  sources: [
    { name: 'Senado de la República, Memoria Histórica: Ley núm. 716 de 1944, G. O. 6160 (Colección de Leyes de 1944, tomo 1, páginas 594–612, PDF)', url: B + '28193bfd-bb39-4fe3-a022-33a8dfa90573/content' },
    { name: 'DGII: Ley núm. 140-15 del Notariado, artículo 21 y modificaciones finales (PDF)', url: 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/Otras%20Leyes%20de%20Inter%C3%A9s/140-15.pdf' },
    { name: 'Junta Central Electoral: Ley núm. 4-23 de los Actos del Estado Civil, artículos 113 al 115 (PDF)', url: 'https://jce.gob.do/DesktopModules/Bring2mind/DMX/Download.aspx?EntryId=24763&Command=Core_Download&language=es-ES&PortalId=1&TabId=190' },
    { name: 'Consultoría Jurídica del Poder Ejecutivo: Ley núm. 544-14 de Derecho Internacional Privado (PDF)', url: 'https://www.consultoria.gov.do/api/document/3372746' },
  ],
  checked: '2026-12-24',
  fulltext: { name: 'Senado de la República, Memoria Histórica (Colección de Leyes de 1944, tomo 1)', url: B + '28193bfd-bb39-4fe3-a022-33a8dfa90573/content', fetched: '2026-12-24', edition: { es: 'texto original de 1944 (páginas 594–612 del tomo), sin la modificación de 2015', en: 'original 1944 text (pages 594–612 of the volume), without the 2015 change', de: 'Originaltext von 1944 (Seiten 594–612 des Bandes), ohne die Änderung von 2015' }, ocr: true, page: 587 },
};
