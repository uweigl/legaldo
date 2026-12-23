/* Leo's finder: which of the firm's services fits what a person wrote. Runs in the browser, on the firm's own
 * catalog; nothing the person writes leaves the page.
 *
 * Each service is a small document in fields: its name, its summary, its search keywords, and the everyday phrases
 * written for it (config/service-phrases.json: how clients describe that situation). A message is matched two ways:
 *  - BM25 over the fields, the name and the phrases weighing most;
 *  - its closeness to the single nearest phrase, the way a person who has heard that story before recognises it.
 * Words are compared in plain form (no accents), cut to a short stem, and everyday words are mapped to the words the
 * catalog uses ("me botaron" -> despido). Spelling is repaired before, by LeoMind.norm.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LeoFind = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var plain = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); };

  // Words that say nothing about the matter
  var STOP = {};
  ('a al algo alguien algun alguna algunas algunos ante antes aqui asi aun ayer ayuda ayudar ayudeme bien buen buena cada casi como con contra cual cuales cuando de del desde donde dos e el ella ellas ellos en entonces entre era eran eres es esa esas ese eso esos esta estaba estado estamos estan estar este esto estos estoy fue fueron gracias ha habia hace hacer hago han has hasta hay he hola hoy la las le les lo los luego mas me mi mis mucho muy nada ni no nos nosotros nuestra nuestro o os otra otro otros para pero poco por porque pues puede pueden puedo que quien quiero quisiera saber se sea segun ser si sido siempre sin sobre solo son soy su sus tal tambien tan tanto te tener tengo tiene tienen todo todos tu tus un una uno unos unas usted ustedes va vamos van ya yo ' +
    'necesito favor senor senora abogado abogada abogados licenciado licenciada caso pasa paso ' +
    'a about after again all am an and any are as at be because been before being but by can could did do does doing for from get got had has have having he her here him his how i if in into is it its just me more my myself need no not now of on once only or other our out over please really same she should so some such than that the their them then there these they this those through to too under until up very want was we were what when where which while who why will with would you your').split(' ').forEach(function (w) { STOP[w] = 1; });
  Object.keys(STOP).forEach(function (w) { STOP[sound0(w)] = 1; });
  // plain tables without inherited names, so "constructor" is a word like any other
  var table = function (o) { return Object.assign(Object.create(null), o); };
  STOP = table(STOP);

  function sound0(w) { return w.replace(/qu(?=[ei])/g, 'k').replace(/c(?=[ei])/g, 's').replace(/z/g, 's').replace(/c/g, 'k').replace(/q/g, 'k').replace(/v/g, 'b').replace(/ll/g, 'y').replace(/(^|[^c])h/g, '$1').replace(/(.)\1/g, '$1'); }

  // Everyday words, and the word the catalog uses for the same thing (one or more, space-separated)
  var SAME = {
    botaron: 'despido', boto: 'despido', botado: 'despido', botada: 'despido', despidieron: 'despido', despidio: 'despido', echaron: 'despido', cancelaron: 'despido', cancelado: 'despido', cancelada: 'despido', kansearon: 'despido', fired: 'dismissal despido', sacaron: 'despido',
    liquidacion: 'prestaciones', liquidaron: 'prestaciones', severance: 'prestaciones',
    jefe: 'empleador', patron: 'empleador', patrona: 'empleador', supervisor: 'empleador', boss: 'employer empleador', empresa: 'empresa empleador',
    quincena: 'salario', quincenas: 'salario', kincenas: 'salario', sueldo: 'salario', pago: 'pago', wages: 'salario', salary: 'salario',
    regalia: 'regalia navidad', doble: 'regalia',
    esposo: 'conyuge', esposa: 'conyuge', marido: 'conyuge', mujer: 'conyuge', pareja: 'conyuge pareja', husband: 'spouse conyuge', wife: 'spouse conyuge',
    ex: 'expareja conyuge', casarme: 'matrimonio', casarnos: 'matrimonio', boda: 'matrimonio', separarme: 'divorcio', separarnos: 'divorcio', separacion: 'divorcio', separe: 'divorcio', divorce: 'divorcio',
    manutencion: 'pension alimenticia', mantencion: 'pension alimenticia', leche: 'pension alimenticia', support: 'pension alimenticia',
    nino: 'menor hijos', ninos: 'menores hijos', nina: 'menor hijos', hijo: 'hijos', hija: 'hijos', muchachos: 'hijos', kids: 'hijos', children: 'hijos', son: 'hijos', daughter: 'hijos',
    pai: 'padre', papa: 'padre', mama: 'madre', mai: 'madre',
    murio: 'fallecido', fallecio: 'fallecido', muerto: 'fallecido', muerte: 'fallecido', difunto: 'fallecido', died: 'fallecido', passed: 'fallecido', deceased: 'fallecido',
    heredar: 'herencia', herede: 'herencia', heredamos: 'herencia', herederos: 'herencia herederos', inheritance: 'herencia', estate: 'herencia sucesion',
    casa: 'inmueble casa', apartamento: 'inmueble', apto: 'inmueble', vivienda: 'inmueble', solar: 'terreno', finca: 'terreno', parcela: 'terreno', house: 'inmueble', home: 'inmueble', apartment: 'inmueble', land: 'terreno', property: 'inmueble',
    carro: 'vehiculo', yipeta: 'vehiculo', jeepeta: 'vehiculo', jipeta: 'vehiculo', guagua: 'vehiculo', motor: 'motocicleta vehiculo', car: 'vehiculo',
    deben: 'deuda cobro', debe: 'deuda cobro', deuda: 'deuda', owes: 'deuda cobro', debt: 'deuda', presto: 'prestamo', preste: 'prestamo', loan: 'prestamo',
    preso: 'detenido penal', presa: 'detenido penal', arrestaron: 'detenido penal', agarraron: 'detenido penal', carcel: 'detenido penal', jail: 'detenido penal', arrested: 'detenido penal',
    renta: 'alquiler', rentar: 'alquiler', alquilo: 'alquiler', inquilino: 'inquilino alquiler', inquilina: 'inquilino alquiler', casero: 'propietario alquiler', casera: 'propietario alquiler', rent: 'alquiler', tenant: 'inquilino', landlord: 'propietario alquiler',
    compania: 'empresa', colmado: 'negocio', negocito: 'negocio', business: 'negocio empresa', company: 'empresa',
    papeles: 'documentos', grita: 'acoso', humilla: 'acoso', maltrato: 'acoso', abusa: 'acoso',
    chocaron: 'accidente', choque: 'accidente', choco: 'accidente', atropello: 'accidente', crash: 'accidente',
    tumbaron: 'estafa', estafaron: 'estafa', enganaron: 'estafa', scam: 'estafa', scammed: 'estafa',
    vecino: 'vecino colindante', vesino: 'vecino', pared: 'lindero', verja: 'lindero',
    gringo: 'extranjero', extranjera: 'extranjero', foreigner: 'extranjero', residency: 'residencia', visa: 'visa',
    afuera: 'exterior', fuera: 'exterior', abroad: 'exterior', nueva: '', york: 'exterior', usa: 'exterior', espana: 'exterior',
    policia: 'policia', cedula: 'cedula', pasaporte: 'pasaporte', acta: 'acta',
    banco: 'banco', tarjeta: 'tarjeta credito', marca: 'marca', trademark: 'marca', will: 'testamento', testament: 'testamento',
    // said in the street
    cuartos: 'dinero', chelitos: 'dinero', cheles: 'dinero', plata: 'dinero', cuerno: 'divorcio infidelidad', cuernos: 'divorcio infidelidad', infiel: 'divorcio infidelidad', golpes: 'violencia pega', golpeo: 'violencia pega', golpea: 'violencia pega', trompadas: 'violencia pega',
    prenada: 'embarazada', embarazo: 'embarazada', chamaco: 'menor hijos', chamaca: 'menor hijos', carajito: 'menor hijos', carajita: 'menor hijos', chamaquito: 'menor hijos', bebe: 'menor hijos', mami: 'madre', papi: 'padre', suegra: 'suegra familiar', suegro: 'suegro familiar', viejos: 'padres mayores', concubina: 'pareja', concubino: 'pareja', novia: 'pareja', novio: 'pareja',
    guachiman: 'vigilante seguridad', wachiman: 'vigilante seguridad', chiripeo: 'trabajo', chiripa: 'trabajo', patrono: 'empleador', encargado: 'empleador supervisor', encargada: 'empleador supervisor', turno: 'horario',
    moto: 'motocicleta vehiculo', pasola: 'motocicleta vehiculo', camion: 'vehiculo camion', camioneta: 'vehiculo', patana: 'camion vehiculo', placa: 'placa matricula vehiculo', amet: 'transito multa', digesett: 'transito multa', intrant: 'transito licencia', canodromo: 'transito retenido',
    edesur: 'electricidad luz factura', edenorte: 'electricidad luz factura', edeeste: 'electricidad luz factura', luz: 'electricidad luz', caasd: 'agua factura', datacredito: 'buro credito', edes: 'electricidad luz',
    najayo: 'preso carcel', rafey: 'preso carcel', preventiva: 'preso coercion', trancaron: 'detenido penal', trancado: 'detenido penal', apresaron: 'detenido penal', fiscalia: 'fiscalia penal', tiguere: 'estafa', tumbo: 'estafa', robaron: 'robo',
    cerca: 'cerca lindero', empalizada: 'lindero', goteras: 'filtracion', gotera: 'filtracion', moho: 'filtracion humedad', bulla: 'ruido vecino', teteo: 'ruido vecino', apartaestudio: 'inmueble', finquita: 'terreno', tierra: 'terreno', tierras: 'terreno',
    suplidor: 'proveedor', mercancia: 'mercancia importacion', contenedor: 'mercancia aduanas', contenedores: 'mercancia aduanas', tiendita: 'negocio', tienda: 'negocio tienda', comedor: 'restaurante', cafeteria: 'restaurante', fritura: 'comida negocio', empanadas: 'comida negocio', dgii: 'dgii impuestos', eeuu: 'exterior', madrid: 'exterior', boston: 'exterior', miami: 'exterior', italia: 'exterior', suiza: 'exterior', jubilada: 'pensionado', jubilado: 'pensionado',
    san: 'san', aseguradora: 'seguro', insurance: 'seguro', seguro: 'seguro'
  };

  // English words and their Spanish counterparts, so an English message also meets the (mostly Spanish) phrases
  var EN = {
    residency: 'residencia',
    resident: 'residencia residente',
    residence: 'residencia',
    citizenship: 'nacionalidad ciudadania',
    citizen: 'nacionalidad ciudadano',
    nationality: 'nacionalidad',
    passport: 'pasaporte',
    visa: 'visa',
    tourist: 'turista',
    student: 'estudiante',
    deported: 'deportacion deportado',
    deportation: 'deportacion',
    denied: 'negado rechazado',
    entry: 'entrada',
    airport: 'aeropuerto',
    overstayed: 'prorroga estadia',
    stay: 'estadia',
    expired: 'vencido vencida',
    permit: 'permiso',
    license: 'licencia permiso',
    licenses: 'licencia permiso',
    married: 'casado matrimonio',
    marriage: 'matrimonio',
    wedding: 'matrimonio boda',
    divorce: 'divorcio',
    divorced: 'divorcio',
    separating: 'separacion divorcio',
    custody: 'guarda custodia',
    child: 'hijo menor',
    son: 'hijo',
    daughter: 'hija',
    kids: 'hijos',
    father: 'padre',
    mother: 'madre',
    brother: 'hermano',
    sister: 'hermana',
    grandmother: 'abuela',
    grandfather: 'abuelo',
    cousin: 'primo',
    partner: 'pareja socio',
    adopt: 'adopcion adoptar',
    adoption: 'adopcion',
    died: 'fallecido murio',
    death: 'muerte defuncion',
    dead: 'fallecido',
    body: 'restos cuerpo',
    funeral: 'funeraria restos',
    inherit: 'herencia heredar',
    inheritance: 'herencia sucesion',
    heirs: 'herederos',
    share: 'parte',
    will: 'testamento',
    estate: 'sucesion herencia',
    land: 'terreno',
    lot: 'solar terreno',
    house: 'casa inmueble',
    condo: 'apartamento condominio',
    apartment: 'apartamento',
    property: 'inmueble propiedad',
    title: 'titulo',
    deed: 'titulo',
    buy: 'comprar compra',
    buying: 'comprar compra',
    bought: 'compre compra',
    sell: 'vender venta',
    selling: 'vender venta',
    sold: 'vendi venta',
    developer: 'proyecto constructora',
    scam: 'estafa',
    scammed: 'estafa',
    fraud: 'fraude estafa',
    rent: 'alquiler',
    rental: 'alquiler',
    rentals: 'alquiler',
    tenant: 'inquilino',
    landlord: 'propietario',
    eviction: 'desalojo',
    evict: 'desalojo',
    tax: 'impuesto',
    taxes: 'impuestos',
    twice: 'doble',
    double: 'doble',
    income: 'ingresos renta',
    social: 'social',
    security: 'seguridad',
    pension: 'pension',
    retired: 'retirado pensionado',
    retiring: 'retiro pensionado',
    retirement: 'retiro pension',
    owe: 'debo deuda',
    company: 'empresa sociedad',
    business: 'negocio empresa',
    office: 'oficina',
    free: 'franca libre',
    zone: 'zona',
    call: 'llamadas',
    center: 'centro',
    solar: 'solar energia',
    energy: 'energia',
    incentives: 'incentivos',
    invest: 'inversion',
    investment: 'inversion',
    investor: 'inversionista',
    money: 'dinero',
    bank: 'banco',
    account: 'cuenta',
    transfer: 'transferencia',
    check: 'verificar',
    verify: 'verificar',
    job: 'trabajo empleo',
    work: 'trabajo',
    worker: 'trabajador',
    fired: 'despido',
    employer: 'empleador',
    employee: 'empleado',
    engineers: 'empleados extranjeros',
    hire: 'contratar',
    remote: 'remoto',
    remotely: 'remoto',
    sign: 'firma firmar',
    signature: 'firma',
    notary: 'notario',
    power: 'poder',
    attorney: 'poder',
    apostille: 'apostilla',
    register: 'registrar registro',
    registered: 'registro',
    record: 'acta',
    records: 'actas',
    birth: 'nacimiento',
    certificate: 'acta certificado',
    id: 'cedula',
    card: 'carnet tarjeta',
    police: 'policia',
    held: 'detenido',
    arrested: 'detenido arrestado',
    jail: 'carcel preso',
    prison: 'carcel preso',
    fight: 'pelea',
    accident: 'accidente',
    car: 'vehiculo carro',
    tickets: 'multas',
    ticket: 'multa',
    fine: 'multa',
    court: 'tribunal',
    lawsuit: 'demanda',
    sued: 'demanda demandado',
    judgment: 'sentencia',
    finalized: 'sentencia',
    recognize: 'reconocimiento',
    count: 'valer',
    trademark: 'marca',
    brand: 'marca',
    abroad: 'exterior',
    country: 'pais',
    leaving: 'salir',
    send: 'enviar',
    back: 'regreso',
    debt: 'deuda',
    loan: 'prestamo',
    insurance: 'insurance seguro'
  };

  // A short stem: Spanish and English words share their first letters far more than their endings
  var stem = function (w) {
    if (/^\d+$/.test(w)) return w;
    w = w.replace(/(aciones|amientos|imientos)$/, '').replace(/(acion|amiento|imiento|mente)$/, '').replace(/(es|s)$/, '');
    return w.length > 6 ? w.slice(0, 6) : w;
  };

  // The root of a Spanish word, whatever the person, the tense or the pronoun tied to it ("vendi", "vendieron",
  // "venderlos" -> "bend"); works on the sound form. Short words stay as they are ("casa" is not "casar").
  var root = function (w) {
    if (/\d/.test(w)) return w;
    w = w.replace(/(ar|er|ir|ando|iendo|yendo)(?:me|te|se|nos)?(?:lo|la|le|los|las|les)?$/, '$1');
    var r = w.replace(/s$/, '').replace(/(?:asion|amiento|imiento|mente)$/, '');
    if (r.length < 5) return stem(r);
    r = r.replace(/(?:aron|ieron|yeron|aban|ando|iendo|yendo|ian|aba|ado|ada|ido|ida|ar|er|ir|an|en|io|ia|ie|a|e|i|o)$/, '');
    return r.length < 3 ? stem(w) : r.slice(0, 6);
  };

  // How a Spanish word sounds: qu/k/c(a,o,u), c(e,i)/s/z, b/v, ll/y, silent h are one ("kiero" = "quiero", "oras" = "horas")
  var sound = function (w) {
    return w.replace(/qu(?=[ei])/g, 'k').replace(/c(?=[ei])/g, 's').replace(/z/g, 's').replace(/c/g, 'k').replace(/q/g, 'k')
      .replace(/v/g, 'b').replace(/ll/g, 'y').replace(/(^|[^c])h/g, '$1').replace(/(.)\1/g, '$1');
  };
  SAME = table(SAME); EN = table(EN);
  var SOUND_SAME = null;
  // English words that a Spanish stop word or the Spanish sound rules would drop ("son" = "they are", "hand" sounds like "and");
  // kept only when the message reads as English
  var EN_KEEP = { son: 1, sons: 1, hand: 1, hands: 1, hit: 1, hits: 1, hire: 1, home: 1, house: 1, hurt: 1, hospital: 1, heir: 1, heirs: 1 };
  var EN_FN = { the: 1, my: 1, i: 1, and: 1, to: 1, of: 1, is: 1, was: 1, he: 1, she: 1, his: 1, her: 1, with: 1, for: 1, what: 1, how: 1, it: 1, me: 1, have: 1, want: 1, our: 1, they: 1, im: 1, dont: 1, can: 1, do: 1 };
  var ES_FN = { el: 1, la: 1, los: 1, las: 1, de: 1, que: 1, y: 1, mi: 1, mis: 1, en: 1, por: 1, con: 1, es: 1, un: 1, una: 1, me: 1, se: 1, no: 1, lo: 1, le: 1, quiero: 1, para: 1, pero: 1, del: 1, al: 1 };
  // Everyday English words, and the word the catalog uses for the same thing (only in a message that reads as English)
  var EN_SAME = {
    mom: 'madre mother', moms: 'madre mother', mum: 'madre mother', dad: 'padre father', dads: 'padre father', grandma: 'abuela grandmother', grandpa: 'abuelo grandfather',
    cop: 'policia police', cops: 'policia police', motorbike: 'motocicleta', states: 'exterior', overseas: 'exterior',
    boston: 'exterior', miami: 'exterior', florida: 'exterior', jersey: 'exterior', bronx: 'exterior', queens: 'exterior', philly: 'exterior', canada: 'exterior', madrid: 'exterior', spain: 'exterior', italy: 'exterior', ohio: 'exterior'
  };
  // English past forms to their base word, so "sold" meets "sell" and "took" meets "take"
  var EN_BASE = {};
  ('took=take taken=take sold=sell bought=buy paid=pay left=leave kept=keep gave=give given=give stole=steal stolen=steal lost=lose ' +
    'got=get gotten=get went=go gone=go made=make built=build owed=owe sent=send spent=spend broke=break broken=break hit=hit ' +
    'married=marry divorced=divorce fired=fire hired=hire signed=sign moved=move lived=live living=live died=die dying=die buying=buy selling=sell ' +
    'renting=rent rented=rent leaving=leave taking=take paying=pay owes=owe dies=die').split(' ').forEach(function (p) { var kv = p.split('='); EN_BASE[kv[0]] = kv[1]; });
  var leaning = function (words) {
    var e = 0, s = 0;
    words.forEach(function (w) { if (EN_FN[w]) e++; if (ES_FN[w]) s++; });
    return e - s;
  };
  var terms = function (text) {
    if (!SOUND_SAME) { SOUND_SAME = table(); Object.keys(SAME).forEach(function (k) { SOUND_SAME[sound(k)] = SAME[k]; }); }
    var out = [], words = plain(text).split(' '), lean = leaning(words), en = lean > 0, es = lean < 0, cut = en ? stem : root;
    // "won't" and "wont" are one word, not "won" and "t"
    if (en) words = plain(String(text).replace(/([a-z])['\u2019](?=(t|s|m|re|ve|ll|d)\b)/gi, '$1')).split(' ');
    words.forEach(function (w) {
      var keep = en && EN_KEEP[w];
      if (!w || (STOP[w] && !keep) || (w.length < 3 && !/\d/.test(w))) return;
      var w0 = w;
      if (en) w = EN_BASE[w] || (w.length > 5 ? w.replace(/(?:ing|ied|ed)$/, function (x) { return x === 'ied' ? 'y' : ''; }) : w);
      var sw = keep ? w : sound(w);
      if (STOP[sw] && !keep) return;
      out.push(cut(sw));
      var same = (SAME[w0] || SAME[w] || SOUND_SAME[sw] || '') + (!es && (EN[w0] || EN[w]) ? ' ' + (EN[w0] || EN[w]) : '') + (en && EN_SAME[w0] ? ' ' + EN_SAME[w0] : '');
      if (same) same.split(' ').forEach(function (x) { if (x) out.push(root(sound(x))); });
    });
    return out;
  };

  var count = function (list) { var m = {}; list.forEach(function (t) { m[t] = (m[t] || 0) + 1; }); return m; };

  // Field weights and BM25 constants: the everyday phrases (Spanish and English, config/service-phrases.json) weigh most,
  // then the name. The summaries and what is built from them (s, w) weigh little and do not count for how rare a word is:
  // a longer summary on one service must not move the answers of the others.
  var FIELDS = [['t', 2], ['p', 3], ['s', 0.6], ['w', 0.15]], RARE = { t: 1, p: 1 }, K1 = 1.2, B = 0.6;

  function build(items, phrases) {
    phrases = phrases || {};
    var docs = items.map(function (it) {
      var id = it.u.replace(/^.*[#/]/, ''), ph = phrases[id] || [];
      var f = { t: terms(it.t), p: [].concat.apply([], ph.map(terms)), s: terms(it.s), w: terms(it.w || '') };
      var tf = {}, len = {};
      FIELDS.forEach(function (fw) { tf[fw[0]] = count(f[fw[0]]); len[fw[0]] = f[fw[0]].length; });
      return { it: it, id: id, tf: tf, len: len, ph: ph.map(function (x) { var t = terms(x); return { t: t, set: count(t) }; }) };
    });
    var df = {}, avg = {};
    FIELDS.forEach(function (fw) { avg[fw[0]] = 0; });
    docs.forEach(function (d) {
      var seen = {};
      FIELDS.forEach(function (fw) { avg[fw[0]] += d.len[fw[0]]; if (RARE[fw[0]]) Object.keys(d.tf[fw[0]]).forEach(function (t) { seen[t] = 1; }); });
      Object.keys(seen).forEach(function (t) { df[t] = (df[t] || 0) + 1; });
    });
    FIELDS.forEach(function (fw) { avg[fw[0]] = avg[fw[0]] / Math.max(1, docs.length) || 1; });
    var N = docs.length;
    var idf = function (t) { var n = df[t] || 0; return Math.log(1 + (N - n + 0.5) / (n + 0.5)); };

    // The ranked services for a message, best first: [{ it, id, sc }]
    function search(text, max) {
      var q = terms(text), qc = count(q), qs = Object.keys(qc);
      if (!qs.length) return [];
      var qw = 0; qs.forEach(function (t) { qw += idf(t); });
      var res = docs.map(function (d) {
        var sc = 0;
        qs.forEach(function (t) {
          var w = idf(t), s = 0;
          FIELDS.forEach(function (fw) {
            var f = fw[0], n = d.tf[f][t];
            if (n) s += fw[1] * (n * (K1 + 1)) / (n + K1 * (1 - B + B * d.len[f] / avg[f]));
          });
          sc += w * s;
        });
        // the nearest phrase: the share of the message's meaning (by idf) that one phrase covers
        var near = 0;
        d.ph.forEach(function (p) {
          var hit = 0; qs.forEach(function (t) { if (p.set[t]) hit += idf(t); });
          var cover = hit / (qw || 1), own = p.t.length ? hit / Math.max(1, p.t.reduce(function (a, t) { return a + idf(t); }, 0)) : 0;
          var v = 0.7 * cover + 0.3 * own;
          if (v > near) near = v;
        });
        return { it: d.it, id: d.id, sc: sc / (qw || 1) + 3 * near, near: near };
      }).filter(function (r) { return r.sc > 0; }).sort(function (a, b) { return b.sc - a.sc; });
      return res.slice(0, max || 5);
    }
    return { search: search, size: N };
  }

  return { build: build, terms: terms, plain: plain };
});
