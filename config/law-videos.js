// config/law-videos.js — videos of the Biblioteca Juris: one entry per law whose explainer video is finished and served from our own site
// (no outside players or embeds: the CSP and /privacidad#terceros allow none). Put the files in public/video/leyes/.
// Until a law has an entry here its video page does not exist; the Despacho's "Videos de leyes" (/admin/videos) holds
// the script, the short vertical clips and the captions for every law meanwhile (src/law-video.js).
//
//   '<law id>': {
//     file: '/video/leyes/<id>.mp4',            the full explainer, horizontal or vertical, H.264 + AAC
//     poster: '/video/leyes/<id>.jpg',          optional; the law's picture (/img/leyes/<id>.webp) otherwise
//     card: '/video/leyes/<id>-card.jpg',       optional: 1200 × 630, the picture a shared link shows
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
module.exports = {
  'constitucion-dominicana': {
    file: '/video/leyes/constitucion-dominicana.mp4', poster: '/video/leyes/constitucion-dominicana.jpg', card: '/video/leyes/constitucion-dominicana-card.jpg', seconds: 59,
    uploaded: '2026-12-23', lang: 'es', tall: true, captioned: true,
    said: [
      [1.1, 4.5, 'Tocan a su puerta, de noche. Vienen a llevárselo. ¿Pueden?'],
      [5.5, 9.0, 'Para contestarle, tenemos que viajar en el tiempo. ¡Agárrese!'],
      [10.4, 18.4, 'San Cristóbal, 6 de noviembre de 1844. La República tiene ocho meses de nacida, y hoy firma su primera Constitución.'],
      [18.9, 24.6, 'Y ahí ya está la respuesta: a nadie lo meten preso sin la orden de un juez, salvo que lo agarren en el acto.'],
      [25.1, 31.7, 'A nadie le quitan lo suyo, salvo por utilidad pública, y pagándole antes. Y la esclavitud queda abolida para siempre.'],
      [32.3, 37.4, 'Pasan los años. Más de treinta reformas. Y la promesa llega hasta hoy.'],
      [38.1, 45.3, 'Artículo 40: si lo detienen, usted puede llamar a su familia y a un abogado. Y en 48 horas lo llevan ante un juez, o lo sueltan.'],
      [45.8, 50.5, '¿No lo cumplen? Su mamá puede pedirle a un juez un hábeas corpus por usted.'],
      [51.7, 56.7, 'Su derecho es más viejo que el bombillo. Léalo completo y gratis en juris.do.'],
    ],
    versions: {
      en: {
        file: '/video/leyes/constitucion-dominicana-en.mp4', poster: '/video/leyes/constitucion-dominicana.jpg', seconds: 60,
        said: [
          [1.1, 5.4, 'A knock at your door, at night. They have come to take you away. Can they?'],
          [6.4, 10.1, 'To answer that, we have to travel back in time. Hold on tight!'],
          [11.5, 19.2, 'San Cristóbal, November 6th, 1844. The Dominican Republic is eight months old, and today it signs its first Constitution.'],
          [19.8, 25.6, 'And the answer is already there: nobody goes to jail without a judge’s order, unless caught in the act.'],
          [26.2, 32.8, 'Nobody loses what is theirs, except for public use, and paid for first. And slavery is abolished forever.'],
          [33.4, 38.3, 'The years go by. More than thirty reforms. And the promise reaches us today.'],
          [39.0, 46.7, 'Article 40: if you are arrested, you can call your family and a lawyer. And within 48 hours you see a judge, or you go free.'],
          [47.2, 51.5, 'They don’t comply? Your mother can ask a judge for habeas corpus on your behalf.'],
          [52.7, 57.6, 'Your right is older than the light bulb. Read it in full, for free, at juris.do.'],
        ],
      },
      de: {
        file: '/video/leyes/constitucion-dominicana-de.mp4', poster: '/video/leyes/constitucion-dominicana.jpg', seconds: 62,
        said: [
          [1.1, 4.5, 'Es klopft nachts an Ihrer Tür. Man will Sie mitnehmen. Ist das erlaubt?'],
          [5.5, 7.8, 'Für die Antwort müssen wir durch die Zeit reisen. Festhalten!'],
          [9.2, 18.0, 'San Cristóbal, 6. November 1844. Die Dominikanische Republik ist acht Monate alt, und heute unterschreibt sie ihre erste Verfassung.'],
          [18.5, 26.0, 'Und da steht die Antwort schon: Niemand kommt ohne richterlichen Befehl ins Gefängnis, außer er wird auf frischer Tat ertappt.'],
          [26.5, 33.9, 'Niemandem wird sein Eigentum genommen, außer zum Wohl aller, und erst nach Bezahlung. Und die Sklaverei ist für immer abgeschafft.'],
          [34.5, 39.3, 'Die Jahre vergehen. Mehr als dreißig Reformen. Und das Versprechen gilt bis heute.'],
          [40.1, 47.8, 'Artikel 40: Bei einer Festnahme dürfen Sie Ihre Familie und einen Anwalt anrufen. Und binnen 48 Stunden geht es vor ein Gericht, oder Sie kommen frei.'],
          [48.3, 53.0, 'Man hält sich nicht daran? Ihre Mutter kann für Sie bei Gericht Habeas Corpus beantragen.'],
          [54.2, 59.4, 'Ihr Recht ist älter als die Glühbirne. Lesen Sie es ganz und kostenlos auf juris.do.'],
        ],
      },
    },
  },
};
