// Self-serve template library: public catalog, the client's generated
// documents, and the lawyer's approval / editing screens.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');
const sec = require('../security');
const tpl = require('../templates');
const cases = require('../cases');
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

pub.get('/plantillas', (req, res) => {
  const templates = tpl.listTemplates({ publishedOnly: !isAdmin(req) });
  res.render('library/index', { title: res.locals.tr('Plantillas de documentos', 'Document templates'), templates, categories: tpl.categories });
});

const formView = (req, res, status, t, values, errors, doc = null) =>
  res.status(status).render('library/template', { title: res.locals.L(t.title), t, values, errors, doc });

pub.get('/plantillas/:id', (req, res) => {
  const t = usable(req, req.params.id);
  if (!t) return notFound(res);
  formView(req, res, 200, t, {}, []);
});

pub.post('/plantillas/:id', sec.requireAuth, (req, res) => {
  const t = usable(req, req.params.id);
  if (!t) return notFound(res);
  const { values, errors } = tpl.validate(t, req.body);
  if (get('SELECT COUNT(*) AS n FROM generated_docs WHERE user_id = ?', req.user.id).n >= MAX_DOCS_PER_USER)
    errors.push({ es: 'Alcanzó el máximo de documentos guardados. Elimine alguno para continuar.', en: 'You reached the maximum number of saved documents. Delete one to continue.' });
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
  res.flash('ok', 'Documento creado. Revíselo antes de firmarlo.', 'Document created. Review it before signing.');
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

docs.get('/:id', ownDoc, (req, res) => res.render('library/document', { title: req.doc.title, d: req.doc, t: req.tpl }));

docs.get('/:id/word', ownDoc, (req, res) => {
  const name = req.doc.title.replace(/[^\p{L}\p{N} ·_-]/gu, '').trim() || 'documento';
  res.attachment(`${name}.doc`).type('application/msword').send(tpl.wordFile(req.doc.title, req.doc.html));
});

docs.get('/:id/editar', ownDoc, (req, res) => {
  if (!req.tpl || !(req.tpl.published || isAdmin(req))) return notFound(res);
  formView(req, res, 200, req.tpl, JSON.parse(req.doc.data), [], req.doc);
});

docs.post('/:id/editar', ownDoc, (req, res) => {
  const t = req.tpl;
  if (!t || !(t.published || isAdmin(req))) return notFound(res);
  const { values, errors } = tpl.validate(t, req.body);
  if (errors.length) return formView(req, res, 400, t, values, errors, req.doc);
  run('UPDATE generated_docs SET title = ?, data = ?, html = ?, updated_at = ? WHERE id = ?', tpl.docTitle(t, values), JSON.stringify(values), tpl.renderHtml(t, values), now(), req.doc.id);
  res.flash('ok', 'Documento actualizado.', 'Document updated.');
  res.redirect(`/documentos/${req.doc.id}`);
});

docs.post('/:id/eliminar', ownDoc, (req, res) => {
  run('DELETE FROM generated_docs WHERE id = ?', req.doc.id);
  res.flash('ok', 'Documento eliminado.', 'Document deleted.');
  res.redirect(isAdmin(req) ? '/plantillas' : '/portal#documentos');
});

// Hand the document to the lawyer: opens a case with the document attached.
docs.post('/:id/revision', ownDoc, (req, res) => {
  if (isAdmin(req)) return res.redirect(`/documentos/${req.doc.id}`);
  const d = req.doc;
  const caseId = cases.createCase(req.user, 'contrato', `Solicito la revisión por un abogado del documento que generé con una plantilla: "${d.title}".`);
  const stored = crypto.randomBytes(16).toString('hex');
  const file = path.join(UPLOAD_DIR, stored);
  fs.writeFileSync(file, tpl.wordFile(d.title, d.html));
  const original = `${d.title.replace(/[^\p{L}\p{N} ·_-]/gu, '').trim() || 'documento'}.doc`;
  cases.addDocument(
    cases.loadCase(caseId),
    req.user,
    // addDocument expects the latin1-decoded name multer produces.
    { originalname: Buffer.from(original, 'utf8').toString('latin1'), filename: stored, path: file, mimetype: 'application/msword', size: fs.statSync(file).size }
  );
  res.flash('ok', 'Enviamos su documento a un abogado. Le responderá aquí con la cotización de la revisión.', 'We sent your document to a lawyer, who will reply here with a quote for the review.');
  res.redirect(`/portal/casos/${caseId}`);
});

// ---------- lawyer: approve, edit, publish ----------
const admin = express.Router();

admin.get('/plantillas', (req, res) => {
  const usage = Object.fromEntries(all('SELECT template_id, COUNT(*) AS n FROM generated_docs GROUP BY template_id').map((r) => [r.template_id, r.n]));
  res.render('admin/templates', { title: res.locals.tr('Plantillas', 'Templates'), templates: tpl.listTemplates({ publishedOnly: false }), categories: tpl.categories, usage });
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
  res.flash('ok', `${n} ${publish ? 'plantillas publicadas' : 'plantillas retiradas'}.`, `${n} templates ${publish ? 'published' : 'unpublished'}.`);
  res.redirect('/admin/plantillas');
});

const editView = (req, res, status, t, body, errors) =>
  res.status(status).render('admin/template', { title: t.title.es, t, body, errors, preview: tpl.renderHtml(t, tpl.sampleValues(t), body), fields: tpl.fieldsOf(t) });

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
    res.flash('ok', 'Texto original restaurado. La plantilla quedó sin publicar.', 'Original text restored. The template is now unpublished.');
    return res.redirect(`/admin/plantillas/${t.id}`);
  }
  const body = String(req.body.body || '').replace(/\r\n/g, '\n').trim().slice(0, 40000);
  const unknown = tpl.unknownPlaceholders(t, body);
  const errors = [];
  if (body.length < 50) errors.push({ es: 'El texto está vacío o es demasiado corto.', en: 'The text is empty or too short.' });
  if (unknown.length) errors.push({ es: `Campos que no existen en esta plantilla: ${unknown.join(', ')}.`, en: `Fields that do not exist in this template: ${unknown.join(', ')}.` });
  if (errors.length) return editView(req, res, 400, t, body, errors);
  const published = req.body.action === 'publish' ? true : req.body.action === 'unpublish' ? false : t.published;
  tpl.saveState(t.id, { published, body: body === original.trim() ? null : body }, req.user.id);
  res.flash('ok', published ? 'Guardada. La plantilla está publicada.' : 'Guardada. La plantilla no está publicada.', published ? 'Saved. The template is published.' : 'Saved. The template is not published.');
  res.redirect(`/admin/plantillas/${t.id}`);
});

module.exports = { pub, docs, admin };
