// The visitor's side of Leo's conversations (src/leo-chats.js): the browser copies each turn here and asks for
// what a Juris lawyer wrote. Small JSON answers, rate-limited per address; no page.
const express = require('express');
const sec = require('../security');
const chats = require('../leo-chats');

const r = express.Router();
const ip = (req) => req.ip || 'unknown';

r.post('/leo-chat', (req, res) => {
  if (sec.rateLimited('leochat:' + ip(req), 240, 10 * 60e3)) return res.status(429).json({ ok: false });
  let lines = [];
  try { lines = JSON.parse(String(req.body.lines || '[]')); } catch { /* nothing usable */ }
  if (!Array.isArray(lines)) lines = [];
  let chat = chats.byToken(req.body.t), token = null;
  if (!chat) {
    if (!lines.some((x) => x && x.who === 'me')) return res.json({ ok: true });   // nothing the visitor wrote: nothing to keep
    if (sec.rateLimited('leochat-new:' + ip(req), 30, 60 * 60e3)) return res.status(429).json({ ok: false });
    const lang = ['es', 'en', 'de'].includes(req.lang) ? req.lang : 'es';
    const made = chats.start({ userId: req.user && req.user.role === 'client' ? req.user.id : null, lang, page: req.body.page });
    token = made.token; chat = chats.byToken(token);
    require('../site-stats').goal(req, 'leo');
    require('../visitor-profiles').leoChat(req, made.id);   // the profile's timeline links to this chat
  }
  chats.touch(chat);
  chats.add(chat, lines, req.user && req.user.role === 'client' ? req.user.id : null);
  res.json({ ok: true, t: token || undefined });
});

r.get('/leo-chat/nuevos', (req, res) => {
  res.set('Cache-Control', 'no-store');
  if (sec.rateLimited('leochat-poll:' + ip(req), 600, 10 * 60e3)) return res.status(429).json({ ok: false });
  const chat = chats.byToken(req.query.t);
  if (!chat) return res.json({ ok: true, lines: [] });
  chats.touch(chat);
  res.json({ ok: true, lines: chats.lawyerLines(chat, req.query.after).map((x) => ({ id: x.id, text: x.body, name: x.name, title: x.law_title })) });
});

module.exports = r;
