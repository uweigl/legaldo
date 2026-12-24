// Self-serve template library: public catalog, the client's generated
// documents, and the lawyer's approval / editing screens.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');
const sec = require('../security');
const tpl = require('../templates');
const cases = require('../cases');
const word = require('../docx');
const services = require('../../config/services');
const { get, all, run, now, UPLOAD_DIR } = require('../db');

const MAX_DOCS_PER_USER = 200;
const notFound = (res) => res.status(404).render('error', { title: '404', code: 404 });
const isAdmin = (req) => Boolean(req.user && req.user.role === 'admin');

// A template visitors may use: published, or any template for the lawyer (preview).
function usable(req, id) {
  const t = tpl.getTemplate(id);
  return t && (t.published || isAdmin(req)) ? t : null;
}

// ---------- public ----------
const pub = express.Router();

// Everyday words people search with that the formal titles do not contain.
// Each row: a pattern tested against the Spanish title, and the extra words.
const SYNONYMS = [
  [/alquiler|subalquiler|inquilin/i, 'arrendamiento arrendar renta rentar inquilino casero casa apartamento lease rent rental tenant landlord'],
  [/pagaré|préstamo|reconocimiento de deuda/i, 'pagare prestamo prestar deuda deber dinero credito promissory note loan debt iou'],
  [/^poder|poder /i, 'apoderado representacion representar autorizacion power of attorney proxy'],
  [/venta|compraventa/i, 'vender comprar compra traspaso sale purchase bill of sale'],
  [/vehículo|vehiculo/i, 'carro auto automovil motor motocicleta jeepeta car vehicle'],
  [/trabajo|emplead|laboral/i, 'empleo empleado trabajador contratar personal job employment employee hire'],
  [/confidencialidad/i, 'nda secreto privacidad non-disclosure confidentiality'],
  [/renuncia|despido|desahucio|terminación/i, 'terminar cancelar rescindir salir resignation termination dismissal'],
  [/recibo|factura|cotización/i, 'comprobante cobro receipt invoice quote estimate'],
  [/intimación|cobro|mora/i, 'cobrar deuda atraso requerimiento demand letter collection overdue'],
  [/testamento|herenc/i, 'herencia heredero bienes will inheritance'],
  [/autorización.*(viaje|menor)|menor/i, 'hijo hija niño permiso viajar child minor travel consent'],
  [/servicios/i, 'freelance independiente contratista services contractor'],
  [/socios|sociedad|accion/i, 'socio empresa compañia partner shareholder company'],
  [/carta/i, 'letter comunicacion'],
];
const fold = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// Hidden search words for a card: the title in the other language plus everyday synonyms.
function keywords(t, lang) {
  const extra = SYNONYMS.filter(([re]) => re.test(t.title.es)).map(([, w]) => w);
  return [lang === 'es' ? t.title.en : t.title.es, ...extra].join(' ');
}

pub.get('/plantillas', (req, res) => {
  const templates = tpl.listTemplates({ publishedOnly: !isAdmin(req) }).map((t) => ({ ...t, keywords: keywords(t, res.locals.lang) }));
  const myDocs = req.user ? all('SELECT id, title, updated_at FROM generated_docs WHERE user_id = ? ORDER BY updated_at DESC LIMIT 3', req.user.id) : [];
  const myCount = req.user ? get('SELECT COUNT(*) AS n FROM generated_docs WHERE user_id = ?', req.user.id).n : 0;
  // The search also works without JavaScript (?q=), and a search can be shared or bookmarked.
  const q = String(req.query.q || '').trim().slice(0, 80);
  const words = fold(q).split(/\s+/).filter(Boolean);
  const shown = words.length
    ? templates.filter((t) => { const hay = fold(`${t.title.es} ${t.title.en} ${t.title.de || ''} ${t.summary.es} ${t.summary.en} ${t.summary.de || ''} ${t.keywords}`); return words.every((w) => hay.includes(w)); })
    : templates;
  res.render('library/index', { title: res.locals.tr('Plantillas de documentos', 'Document templates', 'Dokumentvorlagen'), templates, shown: new Set(shown.map((t) => t.id)), q, categories: tpl.categories, myDocs, myCount });
});

// Validation errors, each tied to its field so the form can show it in place.
function validateFields(t, body) {
  const values = {};
  const errors = [];
  for (const f of tpl.fieldsOf(t)) {
    const r = tpl.validate({ sections: [{ fields: [f] }] }, body);
    values[f.name] = r.values[f.name];
    for (const e of r.errors) errors.push({ ...e, field: f.name });
  }
  for (const e of tpl.crossCheck(t, values)) if (!errors.some((x) => x.field === e.field)) errors.push(e);
  return { values, errors };
}

// Up to three other templates of the same category whose titles share a word.
function related(req, t) {
  const stop = new Set(['contrato', 'acuerdo', 'carta', 'para', 'entre', 'con', 'del', 'por', 'los', 'las', 'una', 'the', 'and', 'for']);
  const words = fold(t.title.es).split(/[^a-z]+/).filter((w) => w.length > 3 && !stop.has(w));
  return tpl
    .listTemplates({ publishedOnly: !isAdmin(req) })
    .filter((o) => o.id !== t.id && o.category === t.category)
    .map((o) => ({ o, n: words.filter((w) => fold(o.title.es).includes(w)).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, 3)
    .map((x) => x.o);
}

// People search for "modelo de contrato de alquiler" or "lease template": the public page is named that way,
// which also keeps it apart from a service or a site page with the same name (the privacy policy).
function searchTitle(t, L, lang) {
  const name = L(t.title);
  if (lang === 'en') return /template|form/i.test(name) ? name : `${name} template`;
  if (lang === 'de') return /vorlage|formular|muster/i.test(name) ? name : `${name} – Vorlage`;
  if (/^(modelo|plantilla|formulario)\b/i.test(name)) return name;
  return `Modelo de ${/^\p{Lu}\p{Ll}/u.test(name) ? name.charAt(0).toLowerCase() + name.slice(1) : name}`;
}
// In search results: what the document is for, then how it is had here
const describe = (t, { L, tr }) => `${L(t.summary).trim().replace(/([^.!?])$/, '$1.')} ${tr('Llénelo en línea y descárguelo en PDF o Word. Modelo en español para República Dominicana.', 'Fill it in online and download it as PDF or Word. Document in Spanish for the Dominican Republic.', 'Online ausfüllen und als PDF oder Word herunterladen. Dokument auf Spanisch für die Dominikanische Republik.')}`;
// The sample's own heading is the document title, not the page's: shown as a styled paragraph so the page keeps one h1.
// Each blank is marked (private-use characters, so escaping leaves them alone) and becomes a span the script fills in.
const mark = (k, text, upper) => `\ue000${k}${upper ? '|' : ''}\ue001${text}\ue002`;
const sampleHtml = (t) => tpl.renderHtml(t, tpl.sampleValues(t), t.body, { mark })
  .replace(/<h1\b([^>]*)>([\s\S]*?)<\/h1>/g, '<p class="paper-title"$1>$2</p>')
  .replace(/\ue000(\w+)(\|?)\ue001([\s\S]*?)\ue002/g, (m, k, up, text) => `<span class="ux7-v" data-v="${k}"${up ? ' data-up' : ''}>${text}</span>`);

const formView = (req, res, status, t, values, errors, doc = null) =>
  res.status(status).render('library/template', {
    title: doc ? res.locals.L(t.title) : searchTitle(t, res.locals.L, res.locals.lang), description: doc ? undefined : describe(t, res.locals), t, values, errors, doc,
    sample: doc ? '' : sampleHtml(t),
    related: doc ? [] : related(req, t),
    today: require('../i18n').dateFormat('en-CA', { timeZone: 'America/Santo_Domingo' }).format(new Date()),
  });

pub.get('/plantillas/:id', (req, res) => {
  const t = usable(req, req.params.id);
  if (!t) return notFound(res);
  formView(req, res, 200, t, {}, []);
});

pub.post('/plantillas/:id', sec.requireAuth, (req, res) => {
  const t = usable(req, req.params.id);
  if (!t) return notFound(res);
  const { values, errors } = validateFields(t, req.body);
  if (get('SELECT COUNT(*) AS n FROM generated_docs WHERE user_id = ?', req.user.id).n >= MAX_DOCS_PER_USER)
    errors.push({ es: 'Alcanzó el máximo de documentos guardados. Elimine alguno para continuar.', en: 'You reached the maximum number of saved documents. Delete one to continue.', de: 'Sie haben die Höchstzahl gespeicherter Dokumente erreicht. Löschen Sie eines, um fortzufahren.' });
  if (errors.length) return formView(req, res, 400, t, values, errors);
  const { id } = run(
    'INSERT INTO generated_docs (user_id, template_id, title, data, html, created_at, updated_at) VALUES (?,?,?,?,?,?,?)',
    req.user.id,
    t.id,
    tpl.docTitle(t, values),
    JSON.stringify(values),
    tpl.renderHtml(t, values),
    now(),
    now()
  );
  res.flash('ok', 'Documento creado. Revíselo antes de firmarlo.', 'Document created. Review it before signing.', 'Dokument erstellt. Prüfen Sie es, bevor Sie es unterschreiben.');
  res.redirect(`/documentos/${id}`);
});

// ---------- the user's generated documents ----------
function ownDoc(req, res, next) {
  const d = get('SELECT * FROM generated_docs WHERE id = ? AND user_id = ?', Number(req.params.id), req.user.id);
  if (!d) return notFound(res);
  req.doc = d;
  req.tpl = tpl.getTemplate(d.template_id);
  next();
}
const docs = express.Router();
docs.use(sec.requireAuth);

// The published review: what it costs is shown before anything is sent
const REVIEW = 'contrato';
// The case this document was sent to, while the client can still add to it
const reviewCase = (d, user) => (d.review_case_id && get("SELECT id, ref, status FROM cases WHERE id = ? AND user_id = ? AND status NOT IN ('closed', 'completed')", d.review_case_id, user.id)) || null;

docs.get('/:id', ownDoc, (req, res) => {
  const d = req.doc, sent = reviewCase(d, req.user);
  res.render('library/document', { title: d.title, d, t: req.tpl, sent, changed: Boolean(sent && d.updated_at > d.review_at), reviewPrice: services.allById[REVIEW].price.dop });
});

// All of the user's documents, newest first.
docs.get('/', (req, res) => res.redirect(isAdmin(req) ? '/plantillas' : '/portal#documentos'));

const fileName = (d) => `${d.title.replace(/[^\p{L}\p{N} ·_-]/gu, '').trim() || 'documento'}.docx`;
docs.get('/:id/word', ownDoc, (req, res) => {
  res.attachment(fileName(req.doc)).type(word.MIME).send(word.docx(req.doc.title, req.doc.html));
});

docs.get('/:id/editar', ownDoc, (req, res) => {
  if (!req.tpl || !(req.tpl.published || isAdmin(req))) return notFound(res);
  formView(req, res, 200, req.tpl, JSON.parse(req.doc.data), [], req.doc);
});

docs.post('/:id/editar', ownDoc, (req, res) => {
  const t = req.tpl;
  if (!t || !(t.published || isAdmin(req))) return notFound(res);
  const { values, errors } = validateFields(t, req.body);
  if (errors.length) return formView(req, res, 400, t, values, errors, req.doc);
  run('UPDATE generated_docs SET title = ?, data = ?, html = ?, updated_at = ? WHERE id = ?', tpl.docTitle(t, values), JSON.stringify(values), tpl.renderHtml(t, values), now(), req.doc.id);
  res.flash('ok', 'Documento actualizado.', 'Document updated.', 'Dokument aktualisiert.');
  res.redirect(`/documentos/${req.doc.id}`);
});

docs.post('/:id/eliminar', ownDoc, (req, res) => {
  run('DELETE FROM generated_docs WHERE id = ?', req.doc.id);
  res.flash('ok', 'Documento eliminado.', 'Document deleted.', 'Dokument gelöscht.');
  res.redirect(isAdmin(req) ? '/plantillas' : '/portal#documentos');
});

// Hand the document to the lawyer: opens a case with the document attached. Sent again after a change, the new
// version goes into that same case, so one document never opens two.
docs.post('/:id/revision', ownDoc, (req, res) => {
  if (isAdmin(req)) return res.redirect(`/documentos/${req.doc.id}`);
  const d = req.doc, sent = reviewCase(d, req.user);
  if (sent && d.updated_at <= d.review_at) return res.redirect(`/portal/casos/${sent.id}`);
  const doubt = String(req.body.duda || '').replace(/\r\n?/g, '\n').trim().slice(0, 1000);
  const caseId = sent ? sent.id : cases.createCase(req.user, REVIEW, `Solicito la revisión por un abogado del documento que generé con una plantilla: "${d.title}".${doubt ? `\n\nLo que quiero que miren: ${doubt}` : ''}`);
  const stored = crypto.randomBytes(16).toString('hex');
  const file = path.join(UPLOAD_DIR, stored);
  fs.writeFileSync(file, word.docx(d.title, d.html));
  cases.addDocument(
    cases.loadCase(caseId),
    req.user,
    // addDocument expects the latin1-decoded name multer produces.
    { originalname: Buffer.from(fileName(d), 'utf8').toString('latin1'), filename: stored, path: file, mimetype: word.MIME, size: fs.statSync(file).size }
  );
  run('UPDATE generated_docs SET review_case_id = ?, review_at = ? WHERE id = ?', caseId, now(), d.id);
  if (sent) res.flash('ok', 'La versión nueva quedó en su caso.', 'The new version is in your case.', 'Die neue Fassung liegt jetzt in Ihrem Fall.');
  else res.flash('ok', 'Enviamos su documento a un abogado de Juris. Aquí ve el precio publicado de la revisión y le respondemos en este caso.', 'We sent your document to a Juris lawyer. Here you see the published price of the review, and we reply on this case.', 'Wir haben Ihr Dokument an das Juris-Anwaltsteam gesendet. Hier sehen Sie den veröffentlichten Preis der Prüfung, und wir antworten in diesem Fall.');
  res.redirect(`/portal/casos/${caseId}`);
});

// ---------- lawyer: approve, edit, publish ----------
const admin = express.Router();

admin.get('/plantillas', (req, res) => {
  const usage = Object.fromEntries(all('SELECT template_id, COUNT(*) AS n FROM generated_docs GROUP BY template_id').map((r) => [r.template_id, r.n]));
  res.render('admin/templates', { title: res.locals.tr('Plantillas', 'Templates', 'Vorlagen'), templates: tpl.listTemplates({ publishedOnly: false }), categories: tpl.categories, usage });
});

// Publish or unpublish several templates at once (keeps any edited text).
admin.post('/plantillas', (req, res) => {
  const ids = [].concat(req.body.ids || []).map(String);
  const publish = req.body.action === 'publish';
  let n = 0;
  for (const id of ids) {
    const t = tpl.getTemplate(id);
    if (!t) continue;
    tpl.saveState(id, { published: publish, body: t.edited ? t.body : null }, req.user.id);
    n++;
  }
  if (!n) res.flash('warn', 'No marcó ninguna plantilla. Marque las casillas de las que quiere publicar o retirar.', 'No template was selected. Tick the ones you want to publish or unpublish.', 'Keine Vorlage ausgewählt. Markieren Sie die Vorlagen, die Sie veröffentlichen oder zurückziehen möchten.');
  else if (n === 1) res.flash('ok', publish ? '1 plantilla publicada.' : '1 plantilla retirada.', publish ? '1 template published.' : '1 template unpublished.', publish ? '1 Vorlage veröffentlicht.' : '1 Vorlage zurückgezogen.');
  else res.flash('ok', `${n} ${publish ? 'plantillas publicadas' : 'plantillas retiradas'}.`, `${n} templates ${publish ? 'published' : 'unpublished'}.`, `${n} Vorlagen ${publish ? 'veröffentlicht' : 'zurückgezogen'}.`);
  res.redirect('/admin/plantillas');
});

// Sample answers with the optional fields left empty, to read the text both ways.
function sampleRequiredOnly(t) {
  const v = tpl.sampleValues(t);
  for (const f of tpl.fieldsOf(t)) if (!f.required) v[f.name] = '';
  return v;
}

// Mistakes in an edited text that would reach a client's document as stray symbols.
function syntaxErrors(body) {
  const errors = [];
  const opens = (body.match(/\{\{#if \w+\}\}/g) || []).length;
  const closes = (body.match(/\{\{\/if\}\}/g) || []).length;
  if (opens !== closes)
    errors.push({ es: `Hay ${opens} «{{#if …}}» y ${closes} «{{/if}}»: cada pasaje condicional debe abrirse y cerrarse.`, en: `There are ${opens} "{{#if …}}" and ${closes} "{{/if}}": every conditional passage must be opened and closed.`, de: `Es gibt ${opens}-mal „{{#if …}}“ und ${closes}-mal „{{/if}}“: Jeder bedingte Abschnitt muss geöffnet und geschlossen werden.` });
  const left = body.replace(/\{\{#if \w+\}\}|\{\{\/if\}\}|\{\{\w+(\|upper)?\}\}/g, '');
  const stray = left.match(/\{\{[^}]{0,30}\}?\}?|\}\}/);
  if (stray) errors.push({ es: `Hay llaves mal escritas cerca de «${stray[0]}». Un campo se escribe así: {{campo}}.`, en: `There are malformed braces near "${stray[0]}". A field is written like this: {{field}}.`, de: `Fehlerhafte geschweifte Klammern bei „${stray[0]}“. Ein Feld wird so geschrieben: {{feld}}.` });
  return errors;
}

// Required answers the text never prints: the client would be asked for nothing.
function unusedFields(t, body) {
  const used = new Set([...body.matchAll(/\{\{(?:#if )?(\w+)(?:\|upper)?\}\}/g)].map((m) => m[1]));
  const implied = new Set(tpl.fieldsOf(t).filter((f) => f.type === 'money').map((f) => f.currencyField || 'moneda'));
  const signed = new Set((t.signatures || []).map(([f]) => f));
  return tpl.fieldsOf(t).filter((f) => f.required && !used.has(f.name) && !implied.has(f.name) && !signed.has(f.name));
}

const editView = (req, res, status, t, body, errors, unsaved = false) => {
  const hasOptional = tpl.fieldsOf(t).some((f) => !f.required);
  let preview = '', previewBare = '';
  try {
    preview = tpl.renderHtml(t, tpl.sampleValues(t), body);
    if (hasOptional) previewBare = tpl.renderHtml(t, sampleRequiredOnly(t), body);
  } catch (_) { /* a broken text still opens in the editor */ }
  res.status(status).render('admin/template', {
    title: t.title.es, t, body, errors, preview, previewBare, fields: tpl.fieldsOf(t), unsaved,
    unused: unusedFields(t, body), uses: get('SELECT COUNT(*) AS n FROM generated_docs WHERE template_id = ?', t.id).n,
  });
};

admin.get('/plantillas/:id', (req, res) => {
  const t = tpl.getTemplate(req.params.id);
  if (!t) return notFound(res);
  editView(req, res, 200, t, t.body, []);
});

admin.post('/plantillas/:id', (req, res) => {
  const t = tpl.getTemplate(req.params.id);
  if (!t) return notFound(res);
  const original = tpl.defs.find((d) => d.id === t.id).body;
  if (req.body.action === 'reset') {
    tpl.saveState(t.id, { published: false, body: null }, req.user.id);
    res.flash('ok', 'Texto original restaurado. La plantilla quedó sin publicar.', 'Original text restored. The template is now unpublished.', 'Originaltext wiederhergestellt. Die Vorlage ist jetzt nicht veröffentlicht.');
    return res.redirect(`/admin/plantillas/${t.id}`);
  }
  const body = String(req.body.body || '').replace(/\r\n/g, '\n').trim().slice(0, 40000);
  const unknown = tpl.unknownPlaceholders(t, body);
  const errors = [];
  if (body.length < 50) errors.push({ es: 'El texto está vacío o es demasiado corto.', en: 'The text is empty or too short.', de: 'Der Text ist leer oder zu kurz.' });
  if (unknown.length) errors.push({ es: `Campos que no existen en esta plantilla: ${unknown.join(', ')}.`, en: `Fields that do not exist in this template: ${unknown.join(', ')}.`, de: `Felder, die es in dieser Vorlage nicht gibt: ${unknown.join(', ')}.` });
  errors.push(...syntaxErrors(body));
  if (errors.length) return editView(req, res, 400, t, body, errors, true);
  // Preview only: nothing is saved and clients keep seeing the current text.
  if (req.body.action === 'preview') return editView(req, res, 200, t, body, [], body !== t.body.trim());
  const published = req.body.action === 'publish' ? true : req.body.action === 'unpublish' ? false : t.published;
  tpl.saveState(t.id, { published, body: body === original.trim() ? null : body }, req.user.id);
  res.flash('ok', published ? 'Guardada. La plantilla está publicada.' : 'Guardada. La plantilla no está publicada.', published ? 'Saved. The template is published.' : 'Saved. The template is not published.', published ? 'Gespeichert. Die Vorlage ist veröffentlicht.' : 'Gespeichert. Die Vorlage ist nicht veröffentlicht.');
  res.redirect(`/admin/plantillas/${t.id}`);
});

module.exports = { pub, docs, admin };
