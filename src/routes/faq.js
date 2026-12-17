// /preguntas: the FAQ hub. Content lives in config/faq.js.
const express = require('express');
const faq = require('../../config/faq');

const r = express.Router();

r.get('/preguntas', (req, res) => {
  const { tr } = res.locals;
  res.render('faq', {
    title: tr('Preguntas frecuentes', 'Frequently asked questions', 'Häufige Fragen'),
    description: tr(
      'Cómo funciona la firma de abogados digital: honorarios y pagos, seguridad, firma de documentos en línea, consultas y atención a clientes en el exterior.',
      'How the digital law firm works: fees and payment, security, signing documents online, consultations and service for clients abroad.',
      'So arbeitet die digitale Anwaltskanzlei: Honorare und Zahlung, Sicherheit, Dokumente online unterschreiben, Beratungen und Betreuung im Ausland.'
    ),
    groups: faq.groups,
    faqs: faq.flat,
  });
});

module.exports = r;
