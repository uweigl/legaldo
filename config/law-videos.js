// config/law-videos.js — videos of the Biblioteca Juris: one entry per law whose explainer video is finished and served from our own site
// (no outside players or embeds: the CSP and /privacidad#terceros allow none). Put the files in public/video/leyes/.
// Until a law has an entry here its video page does not exist; the Despacho's "Videos de leyes" (/admin/videos) holds
// the script, the short vertical clips and the captions for every law meanwhile (src/law-video.js).
//
//   '<law id>': {
//     file: '/video/leyes/<id>.mp4',            the full explainer, horizontal or vertical, H.264 + AAC
//     poster: '/video/leyes/<id>.jpg',          optional; the law's picture (/img/leyes/<id>.webp) otherwise
//     seconds: 95,                              its length
//     uploaded: 'YYYY-MM-DD',                   the day it was published here
//     lang: 'es',                               the language spoken
//     clips: [{ n: 1, file: '/video/leyes/<id>-1.mp4', seconds: 24 }],   optional short vertical cuts, as numbered
//                                               in the Despacho (each one right or duty of the law)
//     tall: true, captioned: true,              a vertical video; with its captions already in the picture (the player's
//                                               own subtitles then start switched off)
//     said: [[1.1, 5.2, 'Tocan a su puerta…'], …],   its own lines with their seconds, when it does not speak the kit's
//                                               script: they become the subtitles, the transcript and the VideoObject
//     versions: { en: { file, poster, seconds, said }, de: { … } },   the same video in another language: that
//                                               language's pages play it (/leyes/<id>/video?hl=en)
//     social: { tiktok: 'https://…', youtube: 'https://…', instagram: 'https://…' },   optional: where it was posted,
//                                               linked from its page as plain links (no embeds)
//   }
module.exports = {};
