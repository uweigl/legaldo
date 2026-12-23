// The Biblioteca Juris video library. Every law has a script for a short animated explainer, built only from the
// lines its file already sources (the questions people ask, what the law gives and asks, the everyday example, Leo's
// joke), so a video never says more than the page; plus short vertical cuts (one question or one right each, for
// TikTok, Reels and Shorts), the caption for each platform with a tracked link back to the law (utm_source, counted
// in the Despacho as "Cómo nos encontró"), and timed subtitles (.srt). The Despacho shows it all at /admin/videos.
// A finished video goes in config/law-videos.js; only then does its public page (/leyes/<id>/video) exist.
const fs = require('node:fs');
const path = require('node:path');
const leyes = require('../config/leyes');
const { BASE_URL } = require('./notify');

const videos = () => require('../config/law-videos');
// The finished video of a law; with a language, its version in that language when there is one (the main one otherwise)
const video = (id, lang) => {
  const v = videos()[id];
  if (!v) return null;
  const { versions, ...main } = v;
  const other = lang && lang !== (v.lang || 'es') && versions && Object.hasOwn(versions, lang) ? versions[lang] : null;
  return other ? { ...main, clips: undefined, social: undefined, ...other, lang } : { ...main, lang: v.lang || 'es' };
};
// The languages a law's video is spoken in, the main one first
const languages = (id) => (videos()[id] ? [videos()[id].lang || 'es', ...Object.keys(videos()[id].versions || {})] : []);
const published = () => leyes.laws.filter((l) => video(l.id));
// The newest first, for the home page and the library's front page
const latest = (n) => published().map((l, i) => ({ l, i, d: videos()[l.id].uploaded || '' })).sort((a, b) => b.d.localeCompare(a.d) || b.i - a.i).slice(0, n || undefined).map((x) => x.l);

const PER_SECOND = 2.6;   // words spoken per second, unhurried
const words = (s) => String(s || '').split(/\s+/).filter(Boolean).length;
const secs = (s) => Math.max(2, Math.round(words(s) / PER_SECOND));
const pick = (v, lang) => (v && typeof v === 'object' ? v[lang] || (lang === 'de' ? v.en : null) || v.es : v || '');
const T = (lang, es, en, de) => (lang === 'en' ? en : lang === 'de' ? de || en : es);

function name(l, lang) {
  if (l.kind === 'ley' && l.number) return `${T(lang, 'Ley', 'Law', 'Gesetz')} ${l.number}`;
  return pick(l.short, lang);
}
const title = (l, lang) => (l.kind === 'ley' && l.number ? `${name(l, lang)}, ${pick(l.short, lang)}` : pick(l.short, lang));

// The link back to the law, tagged so the firm sees which platform brought the visit
function link(l, platform, lang) {
  const u = new URL(`${BASE_URL}/leyes/${l.id}`);
  if (lang && lang !== 'es') u.searchParams.set('hl', lang);
  if (platform) { u.searchParams.set('utm_source', platform); u.searchParams.set('utm_medium', 'video'); u.searchParams.set('utm_campaign', l.id); }
  return u.toString();
}

// Passing a finished video on: its own page in the page's language, tagged by where it goes. Plain links, no widgets.
function shares(l, lang = 'es') {
  const at = (src) => { const u = new URL(`${BASE_URL}/leyes/${l.id}/video`); if (lang !== 'es') u.searchParams.set('hl', lang); if (src) { u.searchParams.set('utm_source', src); u.searchParams.set('utm_medium', 'share'); u.searchParams.set('utm_campaign', l.id); } return u.toString(); };
  const text = `${title(l, lang)}, ${T(lang, 'en un minuto y en palabras sencillas', 'in a minute and in plain words', 'in einer Minute und in einfachen Worten')}:`;
  const q = encodeURIComponent;
  return { url: at(''), title: title(l, lang), text, whatsapp: `https://wa.me/?text=${q(text + ' ' + at('whatsapp'))}`, facebook: `https://www.facebook.com/sharer/sharer.php?u=${q(at('facebook'))}`, x: `https://x.com/intent/post?text=${q(text)}&url=${q(at('x'))}` };
}

const TAGS = {
  base: ['Constitucion', 'DerechoDominicano'], campo: ['Campo', 'Agricultura'], trabajo: ['DerechosLaborales', 'Trabajo'],
  familia: ['Familia', 'DerechoDeFamilia'], casa: ['Vivienda', 'Alquiler'], negocios: ['Emprendedores', 'Negocios'], dinero: ['Impuestos', 'Finanzas'],
  transito: ['Transito', 'Motoconchos'], derechos: ['DerechosCiudadanos'], justicia: ['Justicia'], salud: ['Salud', 'Educacion'],
  migracion: ['Migracion', 'Dominicanos'], ambiente: ['MedioAmbiente'],
};
const hashtags = (l) => ['LeyesRD', 'RepublicaDominicana', 'Juris', ...(TAGS[l.topic] || [])].map((t) => '#' + t).join(' ');

// The full explainer, scene by scene: what is said and what is shown
function script(l, lang = 'es') {
  const scenes = [];
  const say = (kind, text, show) => { if (text) scenes.push({ kind, say: text, show: show || null, seconds: secs(text) }); };
  const faq = (l.faq || [])[0];
  say('hook', faq ? pick(faq.q, lang) : T(lang, `¿Qué dice la ${name(l, lang)}?`, `What does ${name(l, lang)} say?`, `Was sagt ${name(l, lang)}?`), T(lang, 'Leo, la lechuza, frente a la cámara', 'Leo the owl, facing the camera', 'Die Eule Leo, in die Kamera blickend'));
  const sum = pick(l.summary, lang);
  const named = (l.number && sum.includes(l.number)) || sum.toLowerCase().includes(String(pick(l.short, lang)).toLowerCase());
  say('intro', named ? sum : `${title(l, lang)}. ${sum}`, T(lang, 'El cuadro de la ley', 'The law’s picture', 'Das Bild des Gesetzes'));
  if (faq) say('answer', pick(faq.a, lang), T(lang, 'La respuesta, en letras grandes', 'The answer, in large letters', 'Die Antwort, in großer Schrift'));
  const rights = (l.rights || []).slice(0, 4), duties = (l.duties || []).slice(0, 3);
  // a repealed law no longer gives or asks anything: its lines say what applies now
  const gone = l.status && l.status.code === 'derogada';
  if (rights.length) say('gives-title', gone ? T(lang, 'Lo que hay que saber:', 'What to know:', 'Was Sie wissen sollten:') : T(lang, 'Lo que la ley le da:', 'What the law gives you:', 'Was Ihnen das Gesetz gibt:'), T(lang, 'Título en verde', 'Title in green', 'Titel in Grün'));
  rights.forEach((x) => say('gives', pick(x, lang), T(lang, 'Una escena de la vida diaria', 'A scene from daily life', 'Eine Szene aus dem Alltag')));
  if (duties.length) say('asks-title', gone ? T(lang, 'Y lo que le toca hacer:', 'And what to do:', 'Und was Sie tun sollten:') : T(lang, 'Y lo que le pide:', 'And what it asks of you:', 'Und was es von Ihnen verlangt:'), T(lang, 'Título en dorado', 'Title in gold', 'Titel in Gold'));
  duties.forEach((x) => say('asks', pick(x, lang), T(lang, 'Una escena de la vida diaria', 'A scene from daily life', 'Eine Szene aus dem Alltag')));
  if (l.story) say('story', pick(l.story, lang), T(lang, 'La historia, contada con dibujos', 'The story, told in drawings', 'Die Geschichte, in Bildern erzählt'));
  if (l.joke) say('joke', pick(l.joke, lang), T(lang, 'Leo se ríe', 'Leo laughs', 'Leo lacht'));
  say('close', T(lang,
    `Lea la ${name(l, lang)} explicada fácil, con su texto oficial, en la Biblioteca Juris: juris punto de-o, barra leyes. Es información general; si le toca de cerca, un abogado de Juris puede encargarse.`,
    `Read ${name(l, lang)} in plain words, with its official text, in the Juris Library: juris dot d-o, slash leyes. This is general information; if it touches you, a Juris lawyer can handle it.`,
    `Lesen Sie ${name(l, lang)} einfach erklärt, mit dem amtlichen Text, in der Juris-Bibliothek: juris punkt d-o, Schrägstrich leyes. Das sind allgemeine Informationen; wenn es Sie betrifft, kann das Juris-Anwaltsteam übernehmen.`),
  'juris.do/leyes');
  return { scenes, seconds: scenes.reduce((a, s) => a + s.seconds, 0) };
}

// Short vertical cuts, each standing alone: one question people ask, or one right, with the link at the end
function clips(l, lang = 'es') {
  const out = [];
  const end = T(lang, `Más en la Biblioteca Juris: juris.do/leyes.`, `More in the Juris Library: juris.do/leyes.`, `Mehr in der Juris-Bibliothek: juris.do/leyes.`);
  (l.faq || []).forEach((f) => out.push({ kind: 'faq', hook: pick(f.q, lang), say: pick(f.a, lang), end }));
  (l.rights || []).forEach((x) => out.push({ kind: 'right', hook: T(lang, `¿Sabía esto de la ${name(l, lang)}?`, `Did you know this about ${name(l, lang)}?`, `Wussten Sie das über ${name(l, lang)}?`), say: pick(x, lang), end }));
  return out.slice(0, 8).map((c, i) => ({ n: i + 1, ...c, seconds: secs(c.hook) + secs(c.say) + secs(c.end) }));
}

// A text no longer than n, ended at a whole word
const cut = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/[\s,;:.]*\s\S*$/, '') + '…');
const ytTitle = (s) => (s.length + 19 <= 100 ? s + ' | Biblioteca Juris' : cut(s, 100));   // YouTube takes 100 letters
// What to post with it, per platform, each with its own tracked link
function captions(l, lang = 'es') {
  const hook = (l.faq || [])[0] ? pick(l.faq[0].q, lang) : title(l, lang);
  const sum = pick(l.summary, lang);
  const tags = hashtags(l);
  const gives = (l.rights || []).slice(0, 3).map((x) => '✓ ' + pick(x, lang)).join('\n');
  const note = T(lang, 'Información general; no sustituye la asesoría de un abogado para su caso.', 'General information; it does not replace a lawyer’s advice for your case.', 'Allgemeine Informationen; sie ersetzen keine anwaltliche Beratung zu Ihrem Fall.');
  const src = (l.sources || [])[0];
  const read = T(lang, 'Explicada fácil, con su texto oficial:', 'Explained in plain words, with its official text:', 'Einfach erklärt, mit dem amtlichen Text:');
  return {
    tiktok: { label: 'TikTok', text: `${hook}\n\n${sum}\n\n${read} ${link(l, 'tiktok', lang)}\n\n${tags} #AprendeEnTikTok` },
    instagram: { label: 'Instagram (Reels)', text: `${hook}\n\n${sum}\n\n${gives}\n\n${T(lang, 'Enlace en la biografía', 'Link in bio', 'Link in der Bio')} · ${link(l, 'instagram', lang)}\n\n${tags}` },
    youtube: { label: 'YouTube', title: ytTitle(`${title(l, lang)}: ${T(lang, 'explicada fácil', 'explained simply', 'einfach erklärt')}`), text: `${sum}\n\n${gives}\n\n${read} ${link(l, 'youtube', lang)}\n${src ? T(lang, 'Fuente: ', 'Source: ', 'Quelle: ') + src.name + '\n' : ''}\n${note}\n\n${tags}` },
    shorts: { label: 'YouTube Shorts', text: `${hook} #Shorts\n${link(l, 'youtube', lang)}\n${tags}` },
    facebook: { label: 'Facebook', text: `${hook}\n\n${sum}\n\n${gives}\n\n${read} ${link(l, 'facebook', lang)}` },
    whatsapp: { label: 'WhatsApp', text: `${hook} ${sum} ${link(l, 'whatsapp', lang)}` },
    x: { label: 'X', text: `${cut(`${hook} ${sum}`, 200)} ${link(l, 'x', lang)}` },
    linkedin: { label: 'LinkedIn', text: `${title(l, lang)}: ${sum}\n\n${gives}\n\n${read} ${link(l, 'linkedin', lang)}\n\n${note}` },
  };
}

// What a finished video says: its own lines when it has them (`said`: [start, end, text]), else the kit's script
const spoken = (l, v) => (v.said ? v.said.map(([at, to, say]) => ({ kind: 'said', say, at, to })) : script(l, v.lang || 'es').scenes);
// A finished video's own lines as subtitles: each line cut in cues of at most 9 words, sharing its time by length
function cues(v) {
  const out = [];
  for (const [a, z, say] of v.said) {
    const w = say.split(' '), parts = Math.ceil(w.length / 9), part = [];
    for (let i = 0; i < parts; i++) part.push(w.slice(Math.round(i * w.length / parts), Math.round((i + 1) * w.length / parts)).join(' '));
    let t = a;
    for (const c of part) { const d = (z - a) * c.length / part.join('').length; out.push([t, t + d, c]); t += d; }
  }
  return out;
}
// For our player (WebVTT) and, to upload with the video to YouTube and the other networks, as .srt
function vtt(l, v) {
  if (!v.said) return 'WEBVTT\n\n' + srt(l, v.lang || 'es').replace(/(\d\d:\d\d:\d\d),(\d\d\d)/g, '$1.$2');
  const stamp = (s) => { const ms = Math.round(s * 1000); return `${String(Math.floor(ms / 60000)).padStart(2, '0')}:${((ms % 60000) / 1000).toFixed(3).padStart(6, '0')}`; };
  return 'WEBVTT\n\n' + cues(v).map(([a, z, c]) => `${stamp(a)} --> ${stamp(z)}\n${c}\n`).join('\n');
}
const videoSrt = (l, v) => (v.said ? cues(v).map(([a, z, c], i) => `${i + 1}\n${srtStamp(a)} --> ${srtStamp(z)}\n${c}\n`).join('\n') : srt(l, v.lang || 'es'));

const srtStamp = (s) => { const ms = Math.round(s * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, x = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
// Subtitles: each scene in cues of at most 12 words, timed at the speaking pace
function srt(l, lang = 'es') {
  let t = 0, n = 0;
  const out = [];
  for (const sc of script(l, lang).scenes) {
    const w = sc.say.split(/\s+/).filter(Boolean);
    for (let i = 0; i < w.length; i += 12) {
      const part = w.slice(i, i + 12);
      const d = Math.max(1.2, part.length / PER_SECOND);
      out.push(`${++n}\n${srtStamp(t)} --> ${srtStamp(t + d)}\n${part.join(' ')}\n`);
      t += d;
    }
    t += 0.4;
  }
  return out.join('\n');
}
// How long it lasts, 1:02, and what it weighs to download ('9 MB'; '' when the file is not here)
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const sizes = new Map();
function size(v) {
  if (!sizes.has(v.file)) {
    let b = 0;
    try { b = fs.statSync(path.join(__dirname, '..', 'public', v.file)).size; } catch { /* not here */ }
    sizes.set(v.file, b ? `${Math.max(1, Math.round(b / 1048576))} MB` : '');
  }
  return sizes.get(v.file);
}
const transcript = (l, v) => spoken(l, v).map((s) => s.say).join('\n\n');

module.exports = { latest, clock, size, videoSrt, video, languages, spoken, vtt, videos, published, script, clips, captions, srt, transcript, link, shares, title, name };
