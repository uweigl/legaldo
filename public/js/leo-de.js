/* Leo reads German: a German message is glossed into the plain English Leo already understands, here in the browser.
 *
 * Leo's understanding (leo-mind.js, leo-find.js, the rules in leo-talk.js) is written for Spanish and English. Rather
 * than a third copy of every rule, a German message is first turned into English: whole phrases first ("wie viel
 * kostet" -> "how much does it cost", "mir wurde gekündigt" -> "i was fired"), then word by word, splitting compound
 * words ("Scheidungsanwalt" -> divorce lawyer). Words it does not know are kept as written. Like the rest of Leo, this
 * is rules and a word list: nothing the person writes leaves the page. The person's own German is what goes to the
 * LeoDO lawyer.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LeoDE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Lower case, ß as ss, umlauts without dots (ä -> a); "ae/oe/ue" typed for an umlaut are tried too (see find())
  var plain = function (s) { return String(s || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };

  // ---- Phrases: German turns of phrase and the English Leo's rules expect. Written with umlauts; "ü" also matches
  // "u" and "ue" as typed. Checked in order, the longer phrase first. ----
  var P = [
    // asking about a service
    ['(wie ?viel|was) (kostet|kosten|kostete|wurde .{0,20} kosten)( das| es| so etwas| sowas)?', 'how much does it cost'],
    ['wie teuer (ist|sind|wird|wäre)( das| es)?', 'how much is the price'],
    ['wie hoch (ist|sind) (der preis|die kosten|das honorar|die gebühr)', 'how much is the price'],
    ['(mit welchen kosten|welche kosten) (muss|habe|kommen)', 'how much does it cost'],
    ['(was ist|was sind|was wäre) (im preis |darin |da )?(enthalten|inbegriffen|dabei)|was (beinhaltet|umfasst|enthält) (das|es|der preis|die leistung)', 'what is included'],
    ['(welche|was für) (unterlagen|dokumente|papiere|nachweise) (brauche|benötige|muss|soll|brauchen|benötigen)( ich| sie| man| wir)?', 'what documents do i need'],
    ['(welche|was für) (unterlagen|dokumente|papiere|nachweise)', 'what documents'],
    ['wie lange (dauert|braucht|geht|dauern|braucht ihr|brauchen sie)( das| es)?|wie viel zeit (braucht|dauert|nimmt)( das| es)?|wann (ist|wäre) (das|es) fertig', 'how long does it take'],
    ['wie lange habe ich( noch)?( zeit)?|bis wann (kann|muss|darf) ich|welche frist (habe|gilt)', 'how long do i have'],
    ['wie (funktioniert|läuft|geht) (das|es)( ab)?|wie ist der ablauf|wie läuft (das|es) ab', 'how does it work'],
    ['wie fange ich an|wo fange ich an|wie (beginne|starte) ich', 'how do i start'],
    ['was (muss|soll|kann) ich (jetzt |nun |als nächstes )?(tun|machen)|wie gehe ich (da )?vor', 'what do i need to do'],
    ['wie (kann|soll|muss) ich (das )?(bezahlen|zahlen)|wie (bezahle|zahle) ich|wie wird bezahlt|zahlungs(möglichkeiten|arten|methoden)', 'how do i pay'],
    ['in raten|raten ?zahlung|abzahlen|in teilen zahlen', 'installments'],
    ['(gibt es|habt ihr|haben sie) (eine )?(garantie|geld ?zurück)', 'guarantee refund'],
    ['(sind|ist) (die )?(steuern|gebühren|staatlichen gebühren|abgaben)( schon)? (enthalten|inbegriffen|dabei|inklusive)', 'are taxes included'],
    ['staatliche (gebühren|kosten|abgaben)|gebühren (des|vom) staat|kosten (des|vom) staat', 'government fees'],
    ['(einem|einen|ein|der|dem|den) (fremden )?mann', 'a man'],
    ['(im guten|einvernehmlich|in gutem einvernehmen) (zu )?(gehen|ausscheiden|aufhören|kündigen)', 'leave on good terms'],
    ['im guten|einvernehmlich|in gutem einvernehmen|friedlich', 'amicably by mutual agreement'],
    ['(schlägt|schlagen) (mir|uns|ihm|ihr) (.{0,40} )?vor|vorgeschlagen', 'proposes'],
    ['für immer|dauerhaft|endgültig', 'permanently'],
    ['wie (komme|kommen) (ich|wir) an', 'how do i claim'],
    ['(nichts|nix|nicht) erben|erbe (ausschlagen|nicht annehmen)|ausschlagen', 'renounce the inheritance'],
    ['(rausholen|abheben|auszahlen lassen)', 'withdraw'],
    // where the person is
    ['(vom|aus dem|im) ausland( aus)?', 'from abroad'],
    ['(ich|wir) (lebe|leben|wohne|wohnen|bin|sind) (in|im|aus) (deutschland|der schweiz|schweiz|österreich|europa|spanien|italien|frankreich|holland|den niederlanden|belgien|usa|den usa|amerika|kanada|england)', 'i live abroad in europe'],
    ['von (deutschland|der schweiz|österreich|europa)( aus)?', 'from abroad'],
    // what-if
    ['(was passiert|was ist|was geschieht|was mache ich),? (wenn|falls)', 'what happens if'],
    ['^(und|aber) (wenn|falls)', 'and if'],
    // asking whether the firm does it
    ['(macht ihr|machen sie|übernehmt ihr|übernehmen sie|bearbeiten sie|kümmern sie sich (auch )?um|bieten sie|bietet ihr)', 'do you handle'],
    ['(könnt ihr|können sie|kannst du) (mir |uns )?(dabei |damit |da )?helfen', 'can you help'],
    ['(sprechen sie|sprecht ihr|spricht (dort |da )?(jemand|man)) deutsch|auf deutsch', 'in german do you speak german'],
    ['(ich|wir) (brauche|brauchen|suche|suchen|benötige|benötigen) (einen|eine|ein) (anwalt|anwältin|rechtsanwalt|rechtsanwältin|juristen)', 'i need a lawyer'],
    ['(habe ich|hat man|haben wir) (ein )?(recht|anspruch) auf|steht mir .{0,30}zu', 'am i entitled to'],
    ['wie ?viel (bekomme|kriege|steht) (ich|mir)|wie ?viel (muss|soll) (er|sie|die firma|mein chef|mein arbeitgeber) (mir )?(zahlen|bezahlen|geben)', 'how much am i owed'],
    ['(ist|wäre) (das|es) (legal|erlaubt|rechtens|zulässig)', 'is it legal'],
    ['(ist|wäre) (das|es) (illegal|verboten|strafbar)', 'is it illegal'],
    ['(ist|wäre) (das|es) pflicht|muss man (das )?(haben|machen)', 'is it mandatory'],
    ['was (ist|sind|bedeutet|heisst|heißt)( eine?| der| die| das)?', 'what is'],
    // work
    ['(ich habe|hab) (meinen job|meine stelle|meine arbeit|bei .{0,30})?(selbst )?gekündigt|ich (will|möchte) kündigen|(meine|eine) eigenkündigung', 'i resigned'],
    ['(mir wurde|man hat mir|er hat mir|sie hat mir|die firma hat mir|mein chef hat mir|mein arbeitgeber hat mir) (fristlos |einfach |ohne grund )?gekündigt', 'i was fired'],
    ['(ich wurde|wurde ich|bin) (fristlos |einfach |ohne grund )?(gekündigt|entlassen|rausgeschmissen|rausgeworfen|gefeuert|vor die tür gesetzt)', 'i was fired'],
    ['(hat|haben) mich (einfach |fristlos |ohne grund )?(gekündigt|entlassen|rausgeschmissen|rausgeworfen|gefeuert|rausgeschmissen)', 'fired me'],
    ['(zahlt|zahlen|bezahlt|bezahlen) mir (mein|meinen|das|den|kein|keinen)? ?(gehalt|lohn|geld)? ?nicht|(gehalt|lohn) (wurde |wird )?nicht (gezahlt|bezahlt)', 'they do not pay me my salary'],
    // home and rent
    ['(zahlt|zahlen|bezahlt|bezahlen) (die|seine|ihre|keine) miete( nicht)?|zahlt keine miete', 'does not pay the rent'],
    ['(will|wollen|geht|gehen|zieht|ziehen) nicht (aus|raus)|(ziehen|ziehen sie|zieht) nicht aus', 'will not leave'],
    ['(gibt|zahlt) (mir )?(die|meine) kaution nicht( zurück)?', 'will not return my deposit'],
    // money
    ['(schuldet|schulden) (mir|uns)', 'owes me'],
    ['(ich|wir) (schulde|schulden) (der bank|jemandem|.{0,20})', 'i owe debt'],
    // family
    ['(mich|uns) scheiden lassen|scheidung (einreichen|machen)|(will|möchte|wollen) (mich |uns )?scheiden', 'i want a divorce'],
    ['(ist|sind) (vor .{0,25})?(gestorben|verstorben|ums leben gekommen)|(starb|verstarb)', 'died'],
    ['(hat|haben) (mir|uns) (ein|eine|das|die|den)? ?(haus|wohnung|grundstück|land|geld|erbe) (hinterlassen|vererbt)', 'left an inheritance house'],
    ['wer erbt', 'who inherits'],
    ['(brauche ich|brauchen wir|sollte ich) (ein|einen) testament', 'do i need a will'],
    ['(schlägt|schlug|verprügelt|verprügelte|misshandelt|misshandelte) (mich|uns|meine kinder|mein kind)', 'he hit me abuse'],
    ['(bedroht|bedrohte) (mich|uns)', 'he threatens me'],
    ['häusliche gewalt', 'domestic violence'],
    ['vor (\\d+|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|einem|einer) (tag|tagen|woche|wochen|monat|monaten|jahr|jahren)', '$1 $2 ago'],
    ['digitale(s|n)? büro', 'digital office'],
    // business
    ['(eine |meine |die |unsere )?(firma|gmbh|gesellschaft|unternehmen|einzelunternehmen|ag) (gründen|eröffnen|anmelden|aufmachen)', 'start a company'],
    ['(ein |mein )?(geschäft|restaurant|laden|lokal|hotel|business) (eröffnen|aufmachen|anmelden)', 'open a business'],
    ['(meine |eine |die )?(marke|markenname|logo|namen) (schützen|registrieren|anmelden|eintragen)', 'register my trademark'],
    // small talk
    ['^(guten (tag|morgen|abend)|hallo|hi|servus|moin|grüß gott|grüezi)\\b', 'hello'],
    ['(vielen|herzlichen) dank|danke (schön|sehr)', 'thank you'],
    ['^(tschüss|auf wiedersehen|bis bald|ciao)\\b', 'bye'],
    ['ich weiss (es )?nicht|weiß nicht|keine ahnung', 'i do not know'],
    ['gibt es', 'is there'],
    ['(kann|darf) ich', 'can i'],
    ['(können|könnten) sie|könnt ihr|kannst du', 'can you'],
    ['(ich|wir) (möchte|möchten|will|wollen|würde gern|würde gerne|hätte gern|hätte gerne)', 'i want']
  ];
  var umlaut = function (src) { return plain(src.replace(/ä/g, '\u0001').replace(/ö/g, '\u0002').replace(/ü/g, '\u0003').replace(/ß/g, '\u0004')).replace(/\u0001/g, 'a(?:e)?').replace(/\u0002/g, 'o(?:e)?').replace(/\u0003/g, 'u(?:e)?').replace(/\u0004/g, '(?:ss|s)'); };
  var PHRASES = P.map(function (p) { return [new RegExp('(^|[^a-z])(?:' + umlaut(p[0]) + ')(?=$|[^a-z])', 'g'), p[1]]; });

  // ---- Words. Keys are written without umlauts (plain form). A value '' drops the word. ----
  var W = {}, FN = {}, little = true;
  var add = function (en, list) { list.split(' ').forEach(function (k) { if (k) { W[plain(k)] = en; if (little) FN[plain(k)] = 1; } }); };
  // the little words
  add('i', 'ich'); add('me', 'mich mir'); add('my', 'mein meine meinen meinem meiner meines'); add('you', 'du dich dir sie euch'); add('your', 'dein deine deinen deinem deiner ihr ihre ihren ihrem ihrer ihres euer eure');
  add('he', 'er'); add('him', 'ihn ihm'); add('his', 'sein seine seinen seinem seiner seines'); add('we', 'wir'); add('us', 'uns'); add('our', 'unser unsere unseren unserem unserer'); add('it', 'es');
  add('the', 'der die das den dem des'); add('a', 'ein eine einen einem einer eines'); add('no', 'kein keine keinen keinem keiner nein'); add('not', 'nicht nichts'); add('nothing', 'gar');
  add('and', 'und'); add('or', 'oder'); add('but', 'aber sondern'); add('if', 'wenn falls ob'); add('because', 'weil denn da'); add('that', 'dass diese dieser dieses diesen diesem'); add('so', 'also deshalb');
  add('with', 'mit'); add('without', 'ohne'); add('for', 'fur'); add('from', 'von vom aus'); add('to', 'zu zum zur nach'); add('in', 'in im'); add('on', 'auf'); add('at', 'an am bei beim'); add('before', 'vor vorher');
  add('since', 'seit seitdem'); add('about', 'uber wegen'); add('against', 'gegen'); add('until', 'bis'); add('also', 'auch'); add('still', 'noch'); add('already', 'schon bereits'); add('very', 'sehr'); add('only', 'nur'); add('now', 'jetzt nun');
  add('is', 'ist'); add('are', 'sind bist seid'); add('was', 'war'); add('were', 'waren'); add('am', 'bin'); add('has', 'hat'); add('have', 'habe hab haben habt'); add('had', 'hatte hatten'); add('will', 'wird werden werde');
  add('was', 'wurde'); add('were', 'wurden'); add('can', 'kann konnen kannst konnt'); add('could', 'konnte konnten'); add('must', 'muss mussen musst'); add('should', 'soll sollte sollen'); add('want', 'will wollen mochte mochten willst');
  add('may', 'darf durfen'); add('what', 'was'); add('how', 'wie'); add('who', 'wer'); add('where', 'wo wohin'); add('when', 'wann als'); add('why', 'warum wieso weshalb'); add('which', 'welche welcher welches welchen welchem');
  add('how much', 'wieviel wieviele'); add('yes', 'ja'); add('please', 'bitte'); add('thanks', 'danke'); add('hello', 'hallo'); add('help', 'hilfe helfen hilft'); add('need', 'brauche brauchen braucht benotige benotigen');
  add('looking for', 'suche suchen'); add('know', 'weiss wissen kenne'); add('question', 'frage'); add('ask', 'fragen'); add('there', 'da dort'); add('here', 'hier'); add('all', 'alle alles'); add('everything', 'alles'); add('more', 'mehr');
  add('do', 'mache machen macht tun tue'); add('did', 'machte gemacht'); add('give', 'geben gibt'); add('gave', 'gab gegeben'); add('get', 'bekomme bekommen kriege kriegen erhalten'); add('got', 'bekommen erhielt'); add('go', 'gehen geht gehe');
  add('never', 'nie niemals'); add('nobody', 'niemand keiner'); add('something', 'etwas'); add('so that', 'damit'); add('', 'sich doch'); add('not even', 'nichtmal'); add('soon', 'bald'); add('in the', 'ins aufn im'); add('to the', 'ans zum zur');
  add('live', 'wohne wohnen wohnt lebe'); add('let', 'lassen lasst lasse'); add('bring', 'bringen bringt'); add('take', 'nehmen nimmt'); add('wanted', 'wollte wollten'); add('came', 'kam kamen'); add('late', 'spat spater'); add('allegedly', 'angeblich'); add('again', 'wieder nochmal');
  add('other', 'andere anderen anderem anderer anderes'); add('says', 'steht'); add('every', 'jede jeden jedes jeder'); add('weekend', 'wochenende'); add('head', 'kopf'); add('friend', 'kumpel'); add('offers', 'bietet bieten'); add('filed', 'erstattet'); add('runs', 'fuhrt fuhren'); add('further', 'weiter');
  add('monday', 'mo montag'); add('saturday', 'sa samstag'); add('sunday', 'so sonntag'); add('take out', 'aufnehmen aufgenommen');
  add('say', 'sagen sagt'); add('said', 'sagte gesagt'); add('make', 'erstellen'); add('can', 'moglich'); add('', 'denn doch mal halt eben ja eigentlich bitte etwa');
  little = false;
  // the firm
  add('lawyer', 'anwalt anwaltin anwalte anwalten anwaltinnen rechtsanwalt rechtsanwaltin rechtsanwalte jurist juristin advokat'); add('law firm', 'kanzlei anwaltskanzlei'); add('consultation', 'beratung konsultation erstberatung rechtsberatung');
  add('appointment', 'termin'); add('call', 'anruf telefonat'); add('video call', 'videoanruf'); add('office', 'buro'); add('digital', 'digitale digitalen digitales'); add('account', 'konto'); add('password', 'passwort'); add('upload', 'hochladen'); add('file', 'datei');
  add('safe', 'sicher'); add('german', 'deutsch deutschen'); add('english', 'englisch'); add('spanish', 'spanisch'); add('price', 'preis preise'); add('cost', 'kosten kostet kostete'); add('expensive', 'teuer');
  add('fee', 'gebuhr honorar'); add('fees', 'gebuhren honorare'); add('free', 'kostenlos gratis umsonst'); add('fast', 'schnell'); add('urgent', 'dringend eilig'); add('deadline', 'frist'); add('time', 'zeit dauer');
  add('documents', 'dokumente unterlagen papiere nachweise'); add('document', 'dokument'); add('steps', 'schritte ablauf'); add('process', 'verfahren vorgang'); add('requirements', 'voraussetzungen anforderungen');
  // courts and police
  add('court', 'gericht'); add('judge', 'richter richterin'); add('lawsuit', 'klage prozess gerichtsverfahren'); add('sue', 'verklagen klagen'); add('sued', 'verklagt'); add('judgment', 'urteil'); add('appeal', 'berufung revision');
  add('police report', 'strafanzeige anzeige'); add('police', 'polizei'); add('arrested', 'verhaftet festgenommen'); add('jail', 'gefangnis knast haft'); add('criminal', 'strafrecht strafsache'); add('crime', 'straftat verbrechen');
  add('scam', 'betrug abzocke'); add('scammed', 'betrogen abgezockt'); add('fine', 'bussgeld strafe'); add('lawyer for the defense', 'verteidiger'); add('evidence', 'beweis beweise'); add('witness', 'zeuge zeugin');
  // work
  add('work', 'arbeit arbeite arbeiten arbeitet gearbeitet'); add('job', 'job stelle'); add('employer', 'arbeitgeber chef chefin boss vorgesetzter'); add('employee', 'arbeitnehmer angestellter angestellte mitarbeiter mitarbeiterin');
  add('company', 'firma unternehmen betrieb gesellschaft'); add('salary', 'gehalt lohn gehalter lohne'); add('overtime', 'uberstunden'); add('vacation', 'urlaub'); add('dismissal', 'kundigung entlassung'); add('fired', 'gekundigt entlassen rausgeschmissen rausgeworfen gefeuert');
  add('severance', 'abfindung'); add('notice', 'kundigungsfrist'); add('christmas salary', 'weihnachtsgeld weihnachtsgehalt'); add('social security', 'sozialversicherung'); add('health insurance', 'krankenversicherung'); add('pregnant', 'schwanger');
  add('harassment', 'belastigung mobbing'); add('work accident', 'arbeitsunfall'); add('contract', 'vertrag vertrage vertrags'); add('employment contract', 'arbeitsvertrag'); add('resign', 'kundigen'); add('hours', 'stunden'); add('years worked', 'betriebszugehorigkeit');
  add('benefits', 'leistungen'); add('pay', 'zahlen bezahlen zahle bezahle zahlt bezahlt'); add('paid', 'gezahlt bezahlt'); add('owed', 'zusteht zustehen');
  // family
  add('marriage', 'ehe'); add('marry', 'heiraten'); add('wedding', 'hochzeit trauung'); add('married', 'verheiratet geheiratet'); add('divorce', 'scheidung scheiden geschieden'); add('separated', 'getrennt'); add('separation', 'trennung');
  add('husband', 'ehemann mann'); add('wife', 'ehefrau frau'); add('partner', 'partner partnerin lebensgefahrte lebensgefahrtin freund freundin'); add('ex', 'ex'); add('child', 'kind'); add('children', 'kinder'); add('son', 'sohn');
  add('daughter', 'tochter'); add('father', 'vater papa'); add('mother', 'mutter mama'); add('brother', 'bruder'); add('sister', 'schwester'); add('siblings', 'geschwister'); add('grandmother', 'oma grossmutter'); add('grandfather', 'opa grossvater');
  add('uncle', 'onkel'); add('aunt', 'tante'); add('family', 'familie'); add('parents', 'eltern'); add('child support', 'unterhalt kindesunterhalt alimente'); add('custody', 'sorgerecht obhut'); add('visitation', 'umgangsrecht besuchsrecht');
  add('adoption', 'adoption'); add('adopt', 'adoptieren'); add('paternity', 'vaterschaft'); add('birth certificate', 'geburtsurkunde'); add('marriage certificate', 'heiratsurkunde'); add('death certificate', 'sterbeurkunde'); add('violence', 'gewalt');
  add('domestic violence', 'hausliche'); add('hit me', 'schlagt'); add('threatens', 'bedroht droht'); add('prenuptial agreement', 'ehevertrag'); add('baby', 'baby'); add('born', 'geboren'); add('minor', 'minderjahrig minderjahriger');
  add('travel', 'reisen reise verreisen'); add('travel permit', 'reiseerlaubnis');
  // inheritance
  add('inheritance', 'erbe erbschaft nachlass erbteil'); add('inherit', 'erben erbt geerbt'); add('heirs', 'erben'); add('will', 'testament'); add('died', 'gestorben verstorben starb tot verstarb'); add('death', 'tod todesfall'); add('deceased', 'verstorbene verstorbenen');
  add('estate', 'nachlass'); add('share', 'anteil anteile'); add('divide', 'aufteilen teilen');
  // property
  add('house', 'haus hauser'); add('apartment', 'wohnung eigentumswohnung appartement'); add('land', 'grundstuck grundstucke land parzelle'); add('property', 'immobilie immobilien eigentum'); add('villa', 'villa'); add('buy', 'kaufen kaufe kauf');
  add('bought', 'gekauft'); add('sell', 'verkaufen verkaufe verkauf'); add('sold', 'verkauft'); add('rent', 'miete mieten'); add('rent out', 'vermieten vermiete vermietet'); add('tenant', 'mieter mieterin'); add('landlord', 'vermieter vermieterin');
  add('lease', 'mietvertrag'); add('deposit', 'kaution'); add('eviction', 'raumung zwangsraumung'); add('evict', 'rauswerfen'); add('leave', 'ausziehen'); add('title', 'titel eigentumstitel'); add('land registry title', 'grundbuch');
  add('neighbor', 'nachbar nachbarin nachbarn'); add('boundary', 'grenze grundstucksgrenze'); add('build', 'bauen'); add('building permit', 'baugenehmigung'); add('mortgage', 'hypothek'); add('notary', 'notar notarin'); add('purchase contract', 'kaufvertrag');
  add('seller', 'verkaufer verkauferin'); add('buyer', 'kaufer kauferin'); add('developer', 'bautrager'); add('condo', 'eigentumswohnanlage'); add('construction', 'bau baustelle'); add('beach', 'strand');
  // money
  add('debt', 'schulden schuld'); add('owes', 'schuldet'); add('money', 'geld'); add('loan', 'kredit darlehen'); add('pay back', 'zuruckzahlen'); add('invoice', 'rechnung'); add('bank', 'bank'); add('credit card', 'kreditkarte'); add('check', 'scheck');
  add('collect', 'eintreiben einfordern'); add('promissory note', 'schuldschein'); add('interest', 'zinsen'); add('embargo seizure', 'pfandung');
  // business
  add('start', 'grunden grundung'); add('srl company', 'gmbh'); add('trademark', 'marke markenzeichen markenname'); add('logo', 'logo'); add('name', 'name namen'); add('trade name', 'firmenname handelsname'); add('patent', 'patent'); add('copyright', 'urheberrecht');
  add('license', 'lizenz'); add('permit', 'genehmigung erlaubnis bewilligung'); add('tax', 'steuer'); add('taxes', 'steuern'); add('tax id rnc', 'steuernummer'); add('accounting', 'buchhaltung'); add('partner', 'gesellschafter teilhaber mitgesellschafter');
  add('shares', 'aktien geschaftsanteile'); add('invest', 'investieren'); add('investment', 'investition investitionen'); add('investor', 'investor investorin'); add('shop', 'laden'); add('business', 'geschaft gewerbe'); add('restaurant', 'restaurant'); add('hotel', 'hotel');
  add('import', 'import einfuhr'); add('export', 'export ausfuhr'); add('customs', 'zoll'); add('supplier', 'lieferant'); add('customer', 'kunde kundin kunden'); add('website', 'webseite website'); add('app', 'app'); add('software', 'software'); add('data', 'daten');
  add('franchise', 'franchise'); add('foundation', 'stiftung'); add('association', 'verein'); add('church', 'kirche'); add('tourism', 'tourismus');
  // immigration and abroad
  add('residency', 'aufenthalt aufenthaltserlaubnis aufenthaltsgenehmigung aufenthaltstitel residenz'); add('visa', 'visum'); add('citizenship', 'staatsburgerschaft staatsangehorigkeit'); add('naturalization', 'einburgerung');
  add('passport', 'pass reisepass'); add('id card cedula', 'ausweis personalausweis'); add('deported', 'abgeschoben'); add('deportation', 'abschiebung'); add('immigration', 'einwanderung migration'); add('pension', 'rente'); add('retired', 'rentner rentnerin pensioniert');
  add('foreigner', 'auslander auslanderin'); add('abroad', 'ausland'); add('germany', 'deutschland'); add('switzerland', 'schweiz'); add('austria', 'osterreich'); add('europe', 'europa'); add('entry', 'einreise'); add('airport', 'flughafen'); add('apostille', 'apostille');
  add('italy', 'italien'); add('spain', 'spanien'); add('france', 'frankreich'); add('netherlands', 'holland niederlande'); add('usa', 'usa amerika staaten'); add('canada', 'kanada'); add('legalize', 'beglaubigen legalisieren'); add('legalization', 'beglaubigung legalisierung'); add('translation', 'ubersetzung'); add('police record', 'fuhrungszeugnis'); add('embassy', 'botschaft'); add('consulate', 'konsulat'); add('dominican', 'dominikanisch dominikanische dominikanischen dominikaner dominikanerin');
  add('republic', 'republik'); add('dr', 'domrep dom rep'); add('power of attorney', 'vollmacht');
  // vehicles
  add('car', 'auto wagen fahrzeug pkw'); add('motorcycle', 'motorrad roller'); add('accident', 'unfall verkehrsunfall'); add('driver license', 'fuhrerschein'); add('insurance', 'versicherung'); add('crash', 'zusammenstoss'); add('injured', 'verletzt');
  // law in general
  add('right', 'recht'); add('rights', 'rechte'); add('law', 'gesetz gesetze'); add('legal', 'legal'); add('illegal', 'illegal verboten'); add('allowed', 'erlaubt'); add('sign', 'unterschreiben unterzeichnen'); add('signature', 'unterschrift');
  add('problem', 'problem probleme'); add('dispute', 'streit konflikt'); add('advice', 'rat'); add('agreement', 'vereinbarung einigung'); add('claim', 'forderung anspruch'); add('protection', 'schutz'); add('online', 'online'); add('register', 'registrieren eintragen anmelden');
  add('change', 'andern anderung'); add('cancel', 'stornieren kundigen'); add('certificate', 'bescheinigung zertifikat urkunde'); add('damage', 'schaden schaden'); add('compensation', 'entschadigung schadensersatz schmerzensgeld');
  // feelings
  add('afraid', 'angst'); add('worried', 'sorgen besorgt'); add('sad', 'traurig'); add('angry', 'wutend sauer'); add('desperate', 'verzweifelt'); add('unfair', 'unfair ungerecht'); add('happy', 'glucklich froh');
  // numbers and time
  add('2', 'zwei'); add('3', 'drei'); add('4', 'vier'); add('5', 'funf'); add('6', 'sechs'); add('7', 'sieben'); add('8', 'acht'); add('9', 'neun'); add('10', 'zehn'); add('11', 'elf'); add('12', 'zwolf'); add('15', 'funfzehn'); add('20', 'zwanzig'); add('30', 'dreissig');
  add('hundred', 'hundert'); add('thousand', 'tausend'); add('million', 'million millionen mio'); add('year', 'jahr'); add('years', 'jahre jahren'); add('month', 'monat'); add('months', 'monate monaten'); add('week', 'woche'); add('weeks', 'wochen');
  add('day', 'tag'); add('days', 'tage tagen'); add('yesterday', 'gestern'); add('today', 'heute'); add('tomorrow', 'morgen'); add('last', 'letzte letzten letztes letzter'); add('ago', 'her'); add('january', 'januar'); add('february', 'februar');
  add('march', 'marz'); add('april', 'april'); add('may', 'mai'); add('june', 'juni'); add('july', 'juli'); add('august', 'august'); add('september', 'september'); add('october', 'oktober'); add('november', 'november'); add('december', 'dezember');
  add('a month', 'monatlich'); add('per month', 'pro');

  // More words: the catalog's own and everyday ones
  var MORE = [
    'verteidigung verteidigen=defense',
    'prufen prufung uberprufung prufungen=review',
    'vermogen vermogens=assets',
    'eintragung registrierung anmeldung eingetragen=registration',
    'antrag antrage anfrage beantragen=application',
    'ubertragung ubertragen ubertragungen umschreibung uberschreiben uberschrieben=transfer',
    'person personen menschen=person',
    'personal=staff',
    'regeln regelung ordnen=arrange',
    'auslandisch auslandische auslandischen auslandisches fremde=foreign',
    'angehorige angehorigen angehoriger=relatives',
    'koordinieren=coordinate',
    'projekt projekte projekts=project',
    'konto konten=account',
    'begleitung begleiten=accompany',
    'rechtsmittel rechtsbehelfe=appeal',
    'pflichten pflicht=obligations',
    'verlangerung verlangern=renewal',
    'sicherheiten=collateral',
    'ruckgabe zuruckgeben zuruckholen ruckgewinnung=recovery return',
    'verhandlung verhandlungen verhandeln=negotiation',
    'fordern verlangt verlangen forderung=demand',
    'aufhebung aufheben=annulment',
    'vertretung vertreten vertreter=representation',
    'zahlung zahlungen=payment',
    'berichtigung berichtigen fehler falsche=correction error',
    'anerkennung anerkennen anerkannt=recognition',
    'leben lebt=life live',
    'erklarung erklarungen erklaren=declaration',
    'streitigkeiten=disputes',
    'compliance=compliance',
    'beschaftigte beschaftigten beschaftigter=employees',
    'haftung haften=liability',
    'zulassung=license',
    'verwaltung verwalten verwaltet verwalter=management administration',
    'gerichtliche gerichtlich=judicial',
    'loschung loschen=cancellation',
    'anfechtung anfechten=challenge',
    'offentlich offentliche offentlichen=public',
    'elternteil elternteils=parent',
    'staat staatlich staatliche staatlichen=state government',
    'fall falle=case',
    'satzung=bylaws',
    'nutzung nutzen nutzt benutzt benutzen=use',
    'abschluss=closing',
    'vollstreckung vollstrecken=enforcement',
    'feststellung feststellen=declaration',
    'heirat=marriage',
    'geltendmachung geltend=claim',
    'internationale international internationalen=international',
    'jemand jemandem=someone',
    'schuldner=debtor',
    'glaubiger=creditor',
    'festnahme festgenommen festnehmen=arrest',
    'sanktionen sanktion=sanctions',
    'massnahmen schutzmassnahmen=measures protection',
    'entscheidungen entscheidung=decisions',
    'arbeitsministerium arbeitsamt=labor ministry',
    'versammlungen versammlung=meeting',
    'musik=music',
    'bewertung=valuation',
    'einkommen=income',
    'beendigung beenden=termination',
    'einstufung=classification',
    'gemeinde=municipality',
    'klinik krankenhaus arzt arzte=clinic medical',
    'gerate=devices',
    'schriftlich=written',
    'einzug=collection',
    'freigabe=release',
    'kopien kopie=copies',
    'informationen=information',
    'treuhand=trust',
    'plattformen plattform=platform',
    'pensionsfonds rentenkasse rentenversicherung=pension fund',
    'beitrage beitrag=contributions',
    'behorde behorden aufsichtsbehorde=authority',
    'werbung=advertising',
    'landern=countries',
    'pflege=care',
    'finanzierung finanziert=financing',
    'unterstutzung=support',
    'zuruckgehalten zuruckgehaltene einbehalten=withheld',
    'drohungen drohung morddrohungen=threats',
    'hinterlassen=left',
    'fahrer motorradfahrer autofahrer=driver',
    'schule=school',
    'meldung melden=report',
    'beglaubigte=certified',
    'berechnen=calculate',
    'liquidation auflosung auflosen=dissolution',
    'verzicht verzichtserklarung=waiver',
    'umgang=visitation',
    'aufteilung=division',
    'grundbuchamt=land registry',
    'freiwillige freiwillig=voluntary',
    'garantie garantien=guarantee',
    'code quellcode=code',
    'vertragsstrafen=penalties',
    'sponsoring=sponsorship',
    'krankenakte=medical records',
    'konzessionen konzession=concession',
    'internet=internet',
    'sperren gesperrt gesperrtes blockiert=blocked',
    'grundsteuer=property tax',
    'inspektion kontrolle kontrolleur inspektor=inspection',
    'sicherheit=safety',
    'ubergabe=delivery',
    'abstammung=filiation',
    'dienst=service',
    'zustimmung einwilligung einwilligungen=consent',
    'gesundheit=health',
    'arbeitsplatz=workplace',
    'nachweis=proof',
    'bargeld=cash',
    'amtstrager beamter beamtin verbeamtet=public servant',
    'patient patienten=patient',
    'abtretung=assignment',
    'beschlusse beschluss=resolution',
    'ermittlung ermittlungen=investigation',
    'widerspruch=objection',
    'wettbewerbsverbot konkurrenzverbot=non compete',
    'datenschutz datenschutzerklarung=privacy',
    'zustellung zustellungen benachrichtigt=notification served',
    'eidesstattliche=sworn',
    'wohnsitz=domicile',
    'belastung belastungen=lien',
    'schenkung schenken verschenken geschenkt=donation',
    'personenstandsregister standesamt=civil registry',
    'apostilliert=apostille',
    'patientenverfugung=living will',
    'ruckfuhrung uberfuhren uberfuhrung=repatriation',
    'steuerbefreiung steuerbefreiungen=tax exemption',
    'ausschreibung ausschreibungen=public tender',
    'arzneimittel medikamente=medicines',
    'fonds=fund',
    'film=film',
    'wasser=water',
    'beschadigt beschadigte risse riss=damaged cracks',
    'bedingungen=conditions',
    'produkte produkten produkt=products',
    'medizinische medizinisch=medical',
    'abkommen=treaty',
    'steuerberater=accountant',
    'zertifizierung=certification',
    'fracht paket pakete=cargo',
    'verweigert ablehnt abgelehnt=denied',
    'schlichtung=mediation',
    'fotos foto bilder=photos',
    'nachrichten=messages',
    'erstattung erstatten=refund',
    'kurier kuriere=courier',
    'burge burgen geburgt burgschaft=guarantor',
    'vorlaufige vorlaufig=provisional',
    'ruckstand ruckstande=arrears',
    'ersparnisse=savings',
    'finanzamt=dgii tax office',
    'beschrankungen=restrictions',
    'versteigerung=auction',
    'akte=file',
    'bestreiten=contest',
    'ehepartner ehepartners=spouse',
    'grossziehen=raise',
    'umzug umziehen=move',
    'verhindern=prevent',
    'behandlung=treatment',
    'vorgeworfen beschuldigt=accused',
    'geburt=birth',
    'wahlbehorde=electoral board',
    'inventar=inventory',
    'bevollmachtigten bevollmachtigter=attorney in fact',
    'touristen tourist=tourist',
    'krankheit krank=illness sick',
    'diebstahl gestohlen=theft stolen',
    'haftbefehl=arrest warrant',
    'vorgesetzter=supervisor',
    'schreit anschreien=yells harassment',
    'kollegen kollege kollegin=coworkers',
    'konkurrenz=competition',
    'angebot=offer',
    'jobangebot stellenangebot=job offer',
    'branche=industry',
    'regierung=government',
    'ministerium=ministry',
    'konzern=corporation',
    'durchlesen=review',
    'polier vorarbeiter=foreman',
    'beschweren beschwerde=complaint',
    'feuerloscher=fire extinguisher',
    'kabel=cables',
    'abbezahlt=paid off',
    'lebzeiten=lifetime',
    'wand=wall',
    'reparieren repariert reparatur=repair',
    'decke=ceiling',
    'milch=milk',
    'vaterschaftstest=paternity test',
    'identitat=identity',
    'behalten=keep',
    'losung=solution',
    'sterben sterbe=die',
    'weiterfuhren fortfuhren=continue',
    'umgefahren angefahren=hit',
    'abgehauen geflohen fahrerflucht=fled',
    'inkasso inkassoleute inkassobuero=collection agency',
    'anrufen rufen=call',
    'geliehen leihen verliehen=lent',
    'telefon handy=phone',
    'raten rate=installments',
    'wegnehmen=take away',
    'intim intime=intimate',
    'staatsanwaltschaft staatsanwalt=prosecutor',
    'benachrichtigung=notification',
    'handler handlerin=merchant',
    'einfach einfacher einfachere=simple',
    'brief=letter',
    'ledig=single',
    'freihandelszone freizone=free zone',
    'callcenter=call center',
    'direkt=direct',
    'vermietung vermietungen=rentals',
    'lebensbescheinigung=proof of life',
    'eisenwaren=hardware',
    'laden=shop',
    'kunde=customer',
    'jeep=car',
    'zuruckziehen=withdraw',
    'klausel=clause',
    'unterschrieben=signed',
    'besser besseres=better',
    'gleiche gleichen=same',
    'neue neuen neu=new',
    'alt alte=old',
    'klein kleine kleiner kleinen=small',
    'gross grosse grossen=big',
    'lohnt=worth',
    'art=type',
    'weil=because',
    'gewonnen=won',
    'verloren=lost',
    'wusste=knew',
    'offen offenes=open',
    'verfahren verfaren=case',
    'einreisen=entry',
    'festhalten=detain',
    'gebracht=taken',
    'genommen=taken',
    'vermisst=missing',
    'entfuhrt=abducted',
    'zuruck=back',
    'sehen=see',
    'treffen=meet',
    'milchgeld=child support',
    'verantwortlich=responsible',
    'schaden=damage',
    'verletzung=injury',
    'operation=surgery',
    'fehler arztfehler kunstfehler=malpractice',
    'versichert=insured',
    'versicherer=insurer',
    'betrieb=business',
    'lieferung liefern=delivery',
    'bestellt bestellung=order',
    'ware=goods',
    'defekt kaputt=defective',
    'reklamation=complaint',
    'garantiefall=warranty',
    'rechnungen=invoices',
    'mahnung=collection notice',
    'gehaltsabrechnung=payslip',
    'probezeit=probation',
    'schwangerschaft mutterschutz=maternity',
    'elternzeit=parental leave',
    'krankschreibung krankgeschrieben=sick leave',
    'gewerkschaft=union',
    'lehrling praktikant praktikum=intern',
    'minijob=part time',
    'teilzeit=part time',
    'vollzeit=full time',
    'befristet=fixed term',
    'selbststandig freiberufler freelancer=freelance',
    'homeoffice=telework',
    'trinkgeld=tip',
    'provision=commission',
    'bonus pramie gewinnbeteiligung=bonus',
    'mieterhohung=rent increase',
    'nebenkosten=charges',
    'schimmel=mold',
    'wasserschaden=water leak',
    'renovierung=renovation',
    'bauunternehmer=contractor',
    'baufirma=builder',
    'architekt=architect',
    'plane plan=plan',
    'grundstucksgrenze=boundary',
    'vermessung=survey',
    'landtitel=title',
    'besitz=possession',
    'besetzt besetzer=squatter',
    'enteignung=expropriation',
    'zwangsversteigerung=foreclosure',
    'hausverwaltung=administrator',
    'eigentumergemeinschaft=condo',
    'wohnanlage=condo',
    'ferienwohnung=vacation rental',
    'airbnb=airbnb',
    'kaufpreis=price',
    'anzahlung=down payment',
    'treuhandkonto=escrow',
    'makler maklerin=broker',
    'investition=investment',
    'aufenthaltstitel=residency',
    'arbeitserlaubnis=work permit',
    'studentenvisum=student visa',
    'touristenvisum=tourist visa',
    'abgelaufen=expired',
    'uberzogen=overstay',
    'geldstrafe=fine',
    'ruckkehr=return',
    'doppelte=double',
    'doppelstaatsburgerschaft=dual citizenship',
    'ehe ehefrau=wife',
    'lebensgemeinschaft zusammenleben=cohabitation',
    'unterhaltszahlung=support',
    'schulgeld=school fees',
    'reisepass kinderreisepass=passport',
    'genehmigt=approved',
    'vormund vormundschaft=guardian',
    'betreuung=guardianship',
    'pflegeheim=care',
    'demenz=dementia',
    'erbschein=declaration of heirs',
    'pflichtteil=forced share',
    'enterbt enterben=disinherit',
    'lebensversicherung=life insurance',
    'beerdigung begrabnis=funeral',
    'leiche=body',
    'grab=grave',
    'hinterbliebene=survivors',
    'witwe witwer=widow',
    'rentenanspruch=pension',
    'markenrecht markenschutz=trademark',
    'kopiert nachgemacht=copied',
    'plagiat=copy',
    'domain=domain',
    'vertrieb=distribution',
    'lieferanten=suppliers',
    'gesellschaftsvertrag=bylaws',
    'geschaftsfuhrer=manager',
    'aktionar aktionare=shareholders',
    'gewinn gewinne=profit',
    'verlust=loss',
    'bilanz=balance sheet',
    'insolvenz pleite bankrott=bankruptcy',
    'gelder=funds',
    'uberweisung uberwiesen=transfer',
    'steuererklarung=tax return',
    'mehrwertsteuer=itbis vat',
    'rechnungsnummer=ncf',
    'zoll zollamt=customs',
    'beschlagnahmt=seized',
    'ausfuhr=export',
    'lizenzen=licenses',
    'glucksspiel casino=gambling',
    'lotterie=lottery',
    'alkohol=alcohol',
    'waffe waffen=weapon',
    'waffenschein=gun license',
    'drohne=drone',
    'boot schiff=boat',
    'yacht=yacht',
    'fischerei=fishing',
    'landwirtschaft bauernhof=farm',
    'tiere tier hund katze=animal',
    'mull=waste',
    'umwelt=environment',
    'larm=noise',
    'strom=electricity',
    'stromrechnung=electricity bill',
    'wasserrechnung=water bill',
    'handyvertrag=phone contract',
    'telefongesellschaft=phone company',
    'bank=bank',
    'kreditkartenbetrug=card fraud',
    'abgebucht=charged',
    'identitatsdiebstahl=identity theft',
    'hacker gehackt=hacked',
    'erpressung erpresst=extortion',
    'verleumdung=defamation',
    'beleidigt beleidigung=insult',
    'whatsapp=whatsapp',
    'facebook instagram=social media',
    'gefalscht falschung=forged',
    'korruption bestechung=bribery',
    'polizist polizisten=police',
    'misshandelt=abuse',
    'schlagerei korperverletzung=assault',
    'vergewaltigung=rape',
    'kindesmissbrauch=child abuse',
    'drogen=drugs',
    'kaution=bail deposit',
    'haftentlassung=release',
    'bewahrung=probation',
    'vorstrafe vorstrafen=criminal record',
    'strafregister=criminal record',
    'onlineshop=online store'
  ].join('|');
  MORE.split('|').forEach(function (pair) { var kv = pair.split('='); if (kv.length === 2) add(kv[1].trim(), kv[0].trim()); });
  // Everyday German that people use when they tell their case (read after the lists above, so these win)
  var MORE2 = [
    'so=so', 'als=as', 'sowas=something like that', 'falsch falsche falschen falscher falsches=wrong', 'gefallt gefallen=like', 'blank=exposed',
    'nacht nachts=night', 'abend abends=evening', 'fruh=early', 'spat=late', 'immer=always', 'oft=often', 'manchmal=sometimes', 'endlich=finally', 'plotzlich=suddenly',
    'obwohl obwol=although', 'ungefahr etwa circa=about', 'ganze ganzen ganzer=whole', 'dann=then', 'danach=after', 'trotzdem=still', 'einfach=simply', 'wirklich=really',
    'nix=nothing',  'zuruck=back', 'weg=away', 'raus=out', 'rein=in', 'drin=inside', 'genug=enough', 'viel viele vielen=many', 'wenig wenige=few', 'beide beiden=both',
    'erste ersten erster=first', 'zweite zweiten=second', 'neu neue neuen neuer=new', 'alt alte alten alter=old', 'gross grosse grossen=big', 'klein kleine kleinen=small', 'kleinen=little one',
    'gut gute=good', 'schlecht schlechte=bad', 'richtig=right', 'offen offene offenen offenes=open', 'geschlossen=closed', 'verschwunden=disappeared', 'weggelaufen abgehauen=ran away',
    'besitzer besitzerin inhaber inhaberin eigentumer eigentumerin=owner', 'fabrik werk=factory', 'zugemacht dichtgemacht dichtmachen schliessen schliessung=close', 'pleite=bankrupt',
    'werkstatt=workshop', 'sage=saw', 'geschnitten schnitt=cut', 'verletzung=injury', 'gebrochen=broken', 'arm=arm', 'bein=leg', 'hand=hand', 'rucken=back', 'auge augen=eye',
    'krankenhaus klinik spital=hospital', 'arzt arztin arzte=doctor', 'operiert operation=surgery', 'behandlung=treatment', 'krank krankheit=sick', 'krankgeschrieben=sick leave', 'kunstfehler=malpractice',
    'abbauen entlassen=lay off', 'arger=trouble', 'beschweren beschwerde beschwert=complaint', 'melden gemeldet=report', 'kabel=cables', 'sicherheit=safety', 'gefahrlich=dangerous',
    'verlauf=history', 'beitrage beitrag=contributions', 'eingezahlt=paid in', 'gefeurt gefeuert=fired', 'nachhause hause=home', 'geschickt=sent', 'beruhigt=calms down', 'lage=situation',
    'polier vorarbeiter=foreman', 'baustelle=construction site', 'haiti=haiti', 'haitianer haitianerin=haitian', 'venezolaner venezolanerin=venezuelan', 'kubaner=cuban', 'regierung=government', 'programm=program',
    'typen kerle=guys', 'eingedrungen besetzt besetzen=invaded', 'hutten hutte=shacks', 'finca=farm land', 'gestohlen geklaut=stolen', 'dieb=thief', 'einbruch eingebrochen=burglary',
    'getrennt=separated', 'tocher=daughter', 'lasst lasst=lets', 'sehen=see', 'genommen mitgenommen=taken', 'zuruckbringen=bring back', 'gebracht=taken', 'behalten behalt=kept',
    'schlagt schlaegt geschlagen=hit me', 'bedrot bedroht=threatens', 'drohung drohungen morddrohungen=threats', 'angst=afraid',
    'geliehen geborgt=lent', 'leihen=lend', 'telefon handy=phone', 'abheben=withdraw', 'gepfandet pfanden=garnished seized', 'gesperrt blockiert=blocked', 'buro=office', 'schufa=credit bureau',
    'gebürgt geburgt burge burgin burgschaft=guarantor', 'eingesackt=kept the money', 'unterschlagen veruntreut=embezzled',
    'sitzt sitze=held', 'u-haft untersuchungshaft=pretrial detention', 'prozess=trial', 'beweise=evidence', 'freilassung=release', 'staatsanwalt staatsanwaltin=prosecutor',
    'uberfahren angefahren=run over', 'lkw laster=truck', 'bus=bus', 'taxi=taxi', 'uberfuhren uberfuhrung=repatriation', 'leichnam=body', 'beerdigen=bury',
    'eisenwarenladen=hardware shop', 'weiterfuhren=keep running', 'kummert kummern=takes care', 'pflegen pflege=care', 'altersheim=nursing home', 
    'verfahren verfaren=case', 'einreisen=enter', 'festnehmen=arrest', 'fest=held', 'absichern=protect', 'abgesichert=protected', 'paypal=paypal', 'kunden=clients', 'auftraggeber=client',
    'zuruckziehen zuruckzunehmen=withdraw', 'verzichtserklarung verzicht=waiver', 'vergleich=settlement', 'angebot=offer', 'viertel=neighborhood', 'helfen=help',
    'nutze nutzen benutzt benutzen verwendet=use', 'erlaubnis=permission', 'fotos foto bilder=photos', 'brief=letter',  'jemand jemandem jemanden=someone',
    'ledig=single', 'nachweis=proof', 'resident=resident', 'bleiben=stay', 'verliere verlieren=lose', 'verloren=lost', 'direkt=directly',
    'gehort gehoren=belongs', 'lauft laufen=is', 'freund=friend partner', 'freundin=girlfriend partner', 'exfreundin ex-freundin=ex-partner', 'exfreund=ex-partner', 'verlobte verlobter=fiance',
    'ort stadt=city', 'dorf=village', 'insel=island', 'grundbuchamt=land registry', 'vermessung=survey', 'zaun mauer=wall', 'wasser=water', 'strom=electricity', 'dach=roof',
    'renoviert renovierung=renovation', 'reparatur reparieren=repair', 'handwerker=contractor', 'baufirma bauunternehmer=builder', 'mangel mangeln=defects', 'feucht feuchtigkeit schimmel=damp mold',
    'unfertig=unfinished', 'verspatet verspatung=delayed', 'anzahlung=down payment', 'zuruckgeben=give back', 'erstattung=refund', 'ruckerstattung=refund',
    'gekundigt=fired', 'kundigung=dismissal', 'kundige=quit', 'aufhoren=quit', 'rente=pension', 'arbeitslos=unemployed', 'schwarz=off the books', 'schwarzarbeit=informal work',
    'trinkgeld=tips', 'provision=commission', 'zuschlag=bonus', 'nachtschicht schicht=shift', 'sonntags feiertag feiertage=holiday', 'krankenkasse=health insurance',
    'mutterschaft mutterschutz=maternity', 'stillen=breastfeeding', 'kundigungsschutz=dismissal protection', 'diskriminierung diskriminiert=discrimination',
    'gesund gesundheit=health', 'dokumentiert=documented', 'zeugnis=reference letter', 'arbeitszeugnis=work certificate', 'bescheid=notice', 'brief=letter',
    'verkaufen=sell', 'vermietet=rented', 'mietschulden=rent arrears', 'nebenkosten=charges', 'wohnungsschlussel schlussel=keys', 'rausgeschmissen rausgeworfen=fired', 'kundigt=terminates',
    'hausverwaltung verwaltung=administration', 'eigentumergemeinschaft=condo association', 'hausgeld=condo fees', 'nachbarschaft=neighborhood',
    'heirat=marriage', 'zivilstand standesamt=civil registry', 'namensanderung=name change', 'nachname nachnamen=surname', 'vorname=first name', 'schreibfehler=spelling error',
    'unehelich=out of wedlock', 'anerkennen anerkannt anerkennung=recognize', 'vaterschaftstest=paternity test', 'aufgeteilt aufteilen verteilt=divided', 'autismus=autism disability', 'doppelt doppelte doppelten=double', 'dna=dna', 'schwangerschaft=pregnancy', 'geburt=birth',
    'enkel enkelin enkelkinder=grandchildren', 'cousin cousine=cousin', 'neffe nichte=nephew', 'schwiegermutter schwiegervater=in-laws', 'stiefvater stiefmutter stiefsohn stieftochter=stepparent',
    'pflegekind=foster child', 'vormund vormundschaft=guardian', 'behindert behinderung=disability', 'dement demenz=dementia',
    'erbschaftssteuer=inheritance tax', 'nachlassverwalter=executor', 'testamentsvollstrecker=executor', 'enterbt=disinherited', 'pflichtteil=forced share',
    'gesellschaft=company', 'aufgelost auflosen auflosung=dissolve', 'jahresabschluss=annual statements', 'gesellschafterversammlung=shareholders meeting', 'satzung=bylaws',
    'gewerbeanmeldung=business registration', 'ladenlokal=shop premises', 'konkurrenz konkurrent=competitor', 'kopiert=copied', 'nachgemacht=imitation', 'abmahnung=cease and desist',
    'vertrage=contracts', 'kundigungsfrist=notice', 'bezahlung=payment', 'rechnungen=invoices', 'schuldner=debtor', 'glaubiger=creditor', 'mahnung mahnungen=demand letter', 'inkasso=collection',
    'zinsen=interest', 'raten=installments', 'bank=bank', 'konto=account', 'uberweisung=transfer', 'abgebucht=charged', 'karte=card',
    'steuerberater=accountant', 'finanzamt=tax office dgii', 'steuernachzahlung=back taxes', 'steuerschulden=tax debt',
    'online=online', 'internet=internet', 'gepostet postet=posted', 'video=video', 'loschen geloscht=remove', 'verleumdet=defamed', 'luge lugen=lies',
    'gehackt=hacked', 'passwort=password',  'betruger betrugerin=scammer', 'falscher=fake',
    'flug flughafen=airport', 'ausreisen ausreise=leave the country', 'ausreiseverbot=travel ban', 'grenze=border', 'visum=visa', 'abgelaufen=expired', 'verlangert verlangern verlangerung=renew',
    'staatsangehorigkeit=nationality', 'dominikanerin=dominican', 'einwandern auswandern ausgewandert=emigrate', 'heimat=home country',
    'ruhestand=retirement', 'investor=investor', 'kaufen=buy', 'meer=sea', 'kuste kustenstreifen=coast', 'ufer=shore', 'naturschutzgebiet=protected area',
    'tot=dead', 'stirbt sterbe sterben=die', 'starb=died', 'beerdigung=funeral', 'trauer=grief', 'unfalltod=accidental death',
    'man=', 'nem nen ner=a', 'nich nit=not', 'bevor=before', 'um=', 'trennen=separate', 'erben=inherit heirs', 'prufung betriebsprufung steuerprufung=audit review', 'geschrieben=wrote notice', 'gefallen=fell', 'gefallt=like', 'entlassen=fired', 'kundige kundigen=quit resign', 'sei=is', 'leben lebt=live', 'kommt komme kommen=come',
    'lager=warehouse', 'kisten kiste=boxes', 'palette=pallet', 'filiale zweigstelle=branch', 'versetzen versetzt=transfer', 'hauptstadt=capital', 'stand=was',
    'vorwerfen vorgeworfen wirft=accuse', 'kasse=cash register', 'fehlt fehlen=missing', 'suspendiert suspendierung=suspended', 'disziplinar=disciplinary',
    'abgesetzt abberufen=removed', 'geschaftsfuhrer geschaftsfuhrerin=manager executive', 'krankenschwester krankenpfleger pfleger=nurse', 'lehrer lehrerin=teacher', 'staatlichen staatlich=public',
    'colmado=colmado', 'cent=cent', 'weder=neither', 'verbieten verboten=forbid', 'tageweise kurzzeitvermietung=short-term rental airbnb', 'airbnb=airbnb',
    'vertragsende=end of contract', 'vorzeitig=early', 'restliche=remaining', 'verrechnen=charge', 'geschaftslokal=commercial premises', 'lokal=premises',
    'unterwegs=away', 'dauernd standig=always', 'enkel enkelin=grandchild', 'mitnehmen=take', 'dagegen=against', 'alzheimer=alzheimer', 'fortgeschritten fortgeschrittenes=advanced',
    'heisst=means', 'davon=of it', 'hinterlassen=left', 'hangt haengt=stuck', 'ausgerutscht=slipped', 'nass nassem=wet', 'boden=floor', 'hufte=hip', 'supermarkt=supermarket',
    'zuruckgegeben=bounced returned', 'leer=empty', 'kontoauszug=bank statement', 'abbuchungen abbuchung=charges', 'glaubt glauben=believe', 'kuhlschrank=fridge',
    'kaputt defekt=defective', 'umtauschen umtausch=exchange return', 'garantie=warranty', 'razzia=raid', 'hingebracht=taken', 'gerammt=crashed', 'deckt decken=covers',
    'verlosen verlosung tombola=raffle', 'kita kindergarten=daycare', 'aufmachen eroffnen=open', 'zuhause=home', 'lieder lied songs=songs', 'musik=music', 'klaut klauen=steal',
    'wechseln=change', 'entwickeln=develop', 'forderungen forderung=incentives', 'solarpark solar=solar energy', 'strafzettel=fines tickets', 'ziehen umziehen=move',
    'uberhaupt=at all', 'existiert existieren=exists', 'schicke schicken=send', 'hinzufliegen=fly there', 'sommer=summer', 'nachsten=next', 'rechtlichen=legal',
    'bayern=bavaria', 'hamburg=hamburg', 'berlin=berlin', 'resort=resort', 'jobangebot=job offer', 'studentenvisum=student visa', 'angebot=offer', 'annehmen=accept',
    'versicherung=insurance', 'krieg=get', 'brauch=need', 'gerade grad=right now', 'wollte=wanted', 'sollte=should', 'musste=had to', 'durfte=could',
    'gestohlen=stolen', 'geklaut=stolen', 'raub uberfall uberfallen=robbery', 'verhaftet=arrested', 'festgenommen=arrested', 'gefangnis=jail', 'anklage angeklagt=charged',
    'geldstrafe=fine', 'verurteilt=convicted', 'freigesprochen=acquitted', 'opfer=victim', 'tater=offender', 'notwehr=self-defense', 'schlagerei=fight',
    'kaution=deposit bail', 'mitbewohner=roommate', 'wohngemeinschaft=shared flat', 'untervermieten=sublet', 'mieterhohung=rent increase', 'eigenbedarf=own use',
    'grundsteuer=property tax', 'ipi=ipi', 'notariell=notarized', 'beglaubigt=certified', 'ubersetzt=translated', 'unterschreibt=sign', 'unterschrieben=signed',
    'sohnes=son', 'tochters=daughter', 'vaters=father', 'mutters=mother', 'kindern=children', 'kinds=child', 'eltern=parents', 'ehemaliger ehemalige=former',
    'alleinerziehend=single parent', 'schule schulgeld=school', 'universitat studium=university', 'student studentin=student', 'arbeitsvisum=work visa', 'arbeitserlaubnis=work permit'
  ].join('|');
  MORE2.split('|').forEach(function (pair) { var kv = pair.split('='); if (kv.length === 2) add(kv[1].trim(), kv[0].trim()); });
  // "sie" and "ihr" written small inside a sentence are she/her; the polite "Sie" (a capital, or right after the verb
  // that opens a question: "können sie") is you. pronouns() marks the small ones before the text is lowered.
  add('she', 'zsie'); add('her', 'zihr zihre zihren zihrem zihrer zihres'); add('them', 'zihnen');
  var pronouns = function (raw) {
    return raw.replace(/(^|[.!?¿]\s*)([A-Za-zÄÖÜäöüß]+(?:en|t))\s+sie\b/g, '$1$2 Sie')
      .replace(/\b(könnt|konnt|koennt|habt|seid|wisst|macht|prüft|helft)\s+ihr\b/gi, '$1 Sie')
      .replace(/(^|[^A-Za-zÄÖÜäöüß])(sie|ihr|ihre|ihren|ihrem|ihrer|ihres|ihnen)(?=$|[^A-Za-zÄÖÜäöüß])/g, '$1z$2');
  };

  // Typed "ae/oe/ue" for an umlaut: "kuendigung" is "kundigung"
  var deDigraph = function (w) { return w.replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u'); };
  // A known word, as written or without a German ending
  var find = function (w) {
    if (W[w] !== undefined) return W[w];
    var d = deDigraph(w);
    if (W[d] !== undefined) return W[d];
    var ends = ['en', 'n', 'e', 'es', 's', 'er', 'em', 'st', 't'];
    for (var i = 0; i < ends.length; i++) {
      var e = ends[i];
      if (d.length > e.length + 3 && d.slice(-e.length) === e && W[d.slice(0, -e.length)] !== undefined && W[d.slice(0, -e.length)] !== '' && !FN[d.slice(0, -e.length)]) return W[d.slice(0, -e.length)];
    }
    // a verb as written by its person: "heirate" -> "heiraten", "zahlst" -> "zahlen"
    var vb = d.replace(/(e|st|t|et)$/, '');
    if (W[vb + 'en'] && !FN[vb + 'en']) return W[vb + 'en'];
    if (W[d + 'n'] && !FN[d + 'n']) return W[d + 'n'];
    // a past participle: "geheiratet" -> "heiraten"
    if (/^ge[a-z]{4,}(t|en)$/.test(d)) { var v = d.slice(2).replace(/(t|en)$/, ''); if (W[v + 'en']) return W[v + 'en']; if (W[v]) return W[v]; }
    return null;
  };
  // A compound: the longest known last part, and a known first part ("scheidungs|anwalt", "miet|vertrag")
  var part = function (x) { return x.length >= 4 && W[x] && !FN[x] && !/^\d+$/.test(W[x]) ? W[x] : null; };
  var split = function (w) {
    w = deDigraph(w);
    if (w.length < 8) return null;
    for (var i = 3; i <= w.length - 4; i++) {
      var tail = part(w.slice(i)) || part(w.slice(i).replace(/(en|n|e|s|es|er)$/, ''));
      if (!tail) continue;
      var head = w.slice(0, i), hw = null;
      [head, head.replace(/s$/, ''), head.replace(/(en|n|e)$/, '')].some(function (h) { hw = part(h) || (h.length >= 4 && !FN[h] ? find(h) : null); return hw; });
      if (hw) return hw + ' ' + tail;
      if (i >= 5) return head + ' ' + tail;   // an unknown first part is kept as written
    }
    return null;
  };

  // A typing slip of one letter in a longer word: "vermiter" -> "vermieter", "bezalt" -> "bezahlt"
  var KEYS = null, typos = {};
  var near1 = function (a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    var i = 0, j = 0, diff = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++diff > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { if (a[i + 1] === b[j] && a[i] === b[j + 1]) { i += 2; j += 2; continue; } i++; j++; }
    }
    return diff + (a.length - i) + (b.length - j) <= 1;
  };
  var typo = function (w) {
    w = deDigraph(w);
    if (w.length < 5) return null;
    if (typos[w] !== undefined) return typos[w];
    KEYS = KEYS || Object.keys(W).filter(function (k) { return k.length >= 4 && W[k]; });
    for (var i = 0; i < KEYS.length; i++) if (KEYS[i][0] === w[0] && near1(w, KEYS[i])) return (typos[w] = W[KEYS[i]]);
    return (typos[w] = null);
  };

  // A German message as English for Leo's rules. Words it does not know stay as written.
  function gloss(text) {
    var s = plain(pronouns(String(text || ''))).replace(/[“”„"«»]/g, ' ').replace(/^[\s¿¡]+/, '');
    // phrases become English words held apart (\u0005...\u0005), so the word list does not read them again
    PHRASES.forEach(function (p) {
      s = s.replace(p[0], function (m, pre) {
        var args = arguments, out = p[1].replace(/\$(\d)/g, function (x, n) { var g = args[+n + 1] || ''; return W[g] !== undefined && W[g] !== '' ? W[g] : g; });
        return pre + '\u0005' + out + '\u0005';
      });
    });
    return s.split('\u0005').map(function (part, i) {
      if (i % 2) return ' ' + part + ' ';
      return part.replace(/[a-z]+/g, function (w) {
        var hit = find(w);
        if (hit !== null) return hit;
        var cp = split(w);
        if (cp !== null) return cp;
        var fz = typo(w);
        return fz !== null ? fz : w;
      });
    }).join('').replace(/\s+/g, ' ').replace(/ ([?.,!;:])/g, '$1').trim();
  }

  // Whether a message is written in German: a few of its everyday words, or its letters
  var MARK = /\b(ich|und|nicht|ein|wollen|hab|den|vom|beim|uber|ueber|nach|zum|zur|ist|sind|mein|meine|meinen|meiner|mir|mich|wie|wurde|habe|hat|haben|bin|mit|fur|auf|eine|einen|einem|kein|keine|mochte|brauche|kann|konnen|bitte|danke|wir|auch|noch|schon|sehr|wegen|weil|dass|oder|aber|wenn|wieviel|welche|kostet|was kostet|warum|hallo|geld|haus|arbeit|firma|scheidung|anwalt)\b/g;
  function isGerman(text) {
    var raw = String(text || ''), p = plain(raw);
    var n = (p.match(MARK) || []).length + (/[äöüß]/i.test(raw) ? 2 : 0);
    // Spanish and English share none of these, except "was" and "die", which are left out on purpose
    return n >= 2;
  }

  return { gloss: gloss, isGerman: isGerman };
});
