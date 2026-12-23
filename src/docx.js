// A generated document as a real Word file (.docx), written without libraries: it opens in Word, Google Docs,
// Pages and on phones, where the old "web page saved as .doc" did not. Input is the document's own HTML
// (src/templates.js → renderHtml: h1, h2, p, br and the signature block; nothing else).
const { zip } = require('./zip');

const xml = (s) => String(s)
  // eslint-disable-next-line no-control-regex
  .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" };
const plain = (h) => h.replace(/<[^>]*>/g, '').replace(/&(amp|lt|gt|quot|#39);/g, (m, k) => ENT[k]);

const run = (text, props = '') => `<w:r>${props ? `<w:rPr>${props}</w:rPr>` : ''}<w:t xml:space="preserve">${xml(text)}</w:t></w:r>`;
const lines = (inner, props) => inner.split(/<br\s*\/?>/).map((l) => run(plain(l), props)).join('<w:r><w:br/></w:r>');
const para = (style, content, extra = '') => `<w:p><w:pPr><w:pStyle w:val="${style}"/>${extra}</w:pPr>${content}</w:p>`;

// Two signatures per row, each under its own line; a row never splits between pages.
function signatures(html) {
  const sigs = html.split('<div class="sig">').slice(1).map((s) => [...s.matchAll(/<div(?: class="([\w-]+)")?>([\s\S]*?)<\/div>/g)]
    .filter((m) => m[1] !== 'sig-line').map((m) => ({ text: plain(m[2]), role: m[1] === 'sig-role' })));
  const cell = (s, i) => `<w:tc><w:tcPr><w:tcW w:w="4500" w:type="dxa"/></w:tcPr>${s
    ? s.map((l, n) => para('Firma', run(l.text, l.role ? '<w:b/>' : ''), n ? '' : '<w:pBdr><w:top w:val="single" w:sz="6" w:space="4" w:color="000000"/></w:pBdr><w:spacing w:before="1100" w:after="0"/>')).join('')
    : para('Firma', '')}</w:tc>${i === 0 ? '<w:tc><w:tcPr><w:tcW w:w="360" w:type="dxa"/></w:tcPr><w:p/></w:tc>' : ''}`;
  let rows = '';
  for (let i = 0; i < sigs.length; i += 2) rows += `<w:tr><w:trPr><w:cantSplit/></w:trPr>${cell(sigs[i], 0)}${cell(sigs[i + 1], 1)}</w:tr>`;
  return `<w:tbl><w:tblPr><w:tblW w:w="9360" w:type="dxa"/><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid><w:gridCol w:w="4500"/><w:gridCol w:w="360"/><w:gridCol w:w="4500"/></w:tblGrid>${rows}</w:tbl><w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr></w:p>`;
}

function body(html) {
  const at = html.indexOf('<div class="sigs">');
  const text = at < 0 ? html : html.slice(0, at), sigs = at < 0 ? '' : html.slice(at);
  const blocks = [...text.matchAll(/<(h1|h2|p)>([\s\S]*?)<\/\1>/g)];
  return blocks.map(([, tag, inner], i) => {
    // The closing paragraph travels with the signatures, so these never sit alone on a page
    const keep = sigs && i === blocks.length - 1 ? '<w:keepNext/><w:keepLines/>' : '';
    if (tag === 'h1') return para('Title', lines(inner));
    if (tag === 'h2') return para('Heading1', lines(inner));
    return para('Normal', lines(inner), keep + (/<br/.test(inner) ? '<w:jc w:val="left"/>' : ''));
  }).join('') + (sigs ? signatures(sigs) : '');
}

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', R = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const FONT = '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/>';
const style = (id, name, ppr, rpr = '', extra = '') => `<w:style w:type="paragraph"${id === 'Normal' ? ' w:default="1"' : ''} w:styleId="${id}"><w:name w:val="${name}"/>${id === 'Normal' ? '' : '<w:basedOn w:val="Normal"/>'}${extra}<w:qFormat/><w:pPr>${ppr}</w:pPr><w:rPr>${rpr}</w:rPr></w:style>`;
const STYLES = `${HEAD}<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr>${FONT}<w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="es-DO"/></w:rPr></w:rPrDefault></w:docDefaults>${
  style('Normal', 'Normal', '<w:widowControl/><w:spacing w:after="160" w:line="300" w:lineRule="auto"/><w:jc w:val="both"/>')}${
  style('Title', 'Title', '<w:keepNext/><w:spacing w:after="320"/><w:jc w:val="center"/>', '<w:b/><w:caps/><w:sz w:val="28"/><w:szCs w:val="28"/>', '<w:next w:val="Normal"/>')}${
  style('Heading1', 'heading 1', '<w:keepNext/><w:keepLines/><w:spacing w:before="240" w:after="80"/><w:jc w:val="left"/><w:outlineLvl w:val="0"/>', '<w:b/>', '<w:next w:val="Normal"/>')}${
  style('Firma', 'Firma', '<w:keepLines/><w:spacing w:after="0" w:line="260" w:lineRule="auto"/><w:jc w:val="center"/>')}${
  style('Footer', 'footer', '<w:spacing w:after="0"/><w:jc w:val="center"/>', '<w:sz w:val="18"/><w:szCs w:val="18"/>')}</w:styles>`;
const field = (code) => `<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> ${code} </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`;
const FOOTER = `${HEAD}<w:ftr ${W}>${para('Footer', run('Página ') + field('PAGE') + run(' de ') + field('NUMPAGES'))}</w:ftr>`;
const TYPES = `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`;
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const RELS = `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`;
const DOC_RELS = `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="${REL}/footer" Target="footer1.xml"/></Relationships>`;

// Letter paper (the usual one in the country) with 2.5 cm margins and "Página X de Y" at the foot.
function docx(title, html) {
  const document = `${HEAD}<w:document ${W} ${R}><w:body>${body(html)}<w:sectPr><w:footerReference w:type="default" r:id="rId2"/><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const core = `${HEAD}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${xml(title)}</dc:title><dc:language>es-DO</dc:language></cp:coreProperties>`;
  const date = new Date();
  return zip([['[Content_Types].xml', TYPES], ['_rels/.rels', RELS], ['word/document.xml', document], ['word/styles.xml', STYLES], ['word/footer1.xml', FOOTER], ['word/_rels/document.xml.rels', DOC_RELS], ['docProps/core.xml', core]]
    .map(([name, data]) => ({ name, data: Buffer.from(data, 'utf8'), date })));
}

module.exports = { docx, MIME: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
