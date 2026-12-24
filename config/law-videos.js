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
  'ley-16-92-codigo-de-trabajo': {
    file: '/video/leyes/ley-16-92-codigo-de-trabajo.mp4', poster: '/video/leyes/ley-16-92-codigo-de-trabajo.jpg', card: '/video/leyes/ley-16-92-codigo-de-trabajo-card.jpg', seconds: 69,
    uploaded: '2026-12-24', lang: 'es', tall: true, captioned: true,
    said: [
      [1.0, 4.5, 'Lo botaron. Y usted nunca firmó un papel. ¿Se va con las manos vacías?'],
      [5.3, 9.9, 'Para contestarle, echamos el almanaque para atrás. ¡Agárrese!'],
      [11.1, 15.8, '1951. Se aprueba el primer Código de Trabajo del país.'],
      [16.3, 25.1, 'En cuarenta años le caen encima decenas de leyes sueltas. Hasta el 29 de mayo de 1992: todo en un solo libro, el Código de hoy.'],
      [26.2, 32.6, '¿Y qué dice? La jornada normal: 8 horas al día, 44 a la semana. La hora extra se paga más cara.'],
      [33.1, 38.3, '¿Un año con el mismo patrón? 14 días laborables de vacaciones. ¡Pagadas!'],
      [38.8, 46.1, 'El doble sueldo, a más tardar el 20 de diciembre. Aunque no haya trabajado el año completo.'],
      [46.6, 53.6, '¿Y el papel que no firmó? No hace falta: si trabaja bajo las órdenes de alguien y cobra, ya hay contrato.'],
      [54.3, 61.6, 'Si lo botan sin alegar una falta, y ya tiene tres meses, le tocan preaviso y cesantía. Pero ojo: tiene solo dos meses para reclamar.'],
      [62.4, 66.6, 'Su trabajo vale, y está escrito. Léalo completo y gratis en juris.do.'],
    ],
    versions: {
      en: {
        file: '/video/leyes/ley-16-92-codigo-de-trabajo-en.mp4', poster: '/video/leyes/ley-16-92-codigo-de-trabajo.jpg', seconds: 70,
        said: [
          [1.0, 5.6, 'You’ve been fired. And you never signed a thing. Do you leave with empty hands?'],
          [6.4, 10.0, 'To answer that, we turn the calendar back. Hold on tight!'],
          [11.2, 14.9, '1951. The country’s first Labour Code is approved.'],
          [15.5, 23.8, 'For forty years, dozens of loose laws pile up on top of it. Until May 29th, 1992: all in one book, the Code of today.'],
          [24.9, 32.7, 'What does it say? A normal working day: 8 hours, 44 a week. Overtime is paid at a higher rate.'],
          [33.2, 37.9, 'A year with the same employer? 14 working days of holiday. Paid!'],
          [38.5, 44.1, 'The Christmas salary, by December 20th at the latest. Even if you did not work the whole year.'],
          [44.7, 51.4, 'And the paper you never signed? You don’t need it: if you work under someone’s orders and get paid, there is a contract.'],
          [52.1, 60.7, 'If they let you go without claiming a fault, after three months or more, you are owed notice pay and severance. But careful: you have only two months to claim.'],
          [61.5, 67.9, 'Your work has value, and it is in writing. Read it in full, for free, at juris.do.'],
        ],
      },
      de: {
        file: '/video/leyes/ley-16-92-codigo-de-trabajo-de.mp4', poster: '/video/leyes/ley-16-92-codigo-de-trabajo.jpg', seconds: 72,
        said: [
          [1.0, 5.7, 'Man hat Sie entlassen. Und Sie haben nie etwas unterschrieben. Gehen Sie mit leeren Händen?'],
          [6.5, 9.4, 'Für die Antwort drehen wir den Kalender zurück. Festhalten!'],
          [10.6, 15.4, '1951. Das erste Arbeitsgesetzbuch des Landes wird verabschiedet.'],
          [15.9, 26.4, 'Vierzig Jahre lang kommen Dutzende einzelne Gesetze dazu. Bis zum 29. Mai 1992: alles in einem Buch, dem Gesetzbuch von heute.'],
          [27.5, 34.0, 'Was steht drin? Die normale Arbeitszeit: 8 Stunden am Tag, 44 in der Woche. Überstunden werden höher bezahlt.'],
          [34.5, 38.7, 'Ein Jahr beim selben Arbeitgeber? 14 Arbeitstage Urlaub. Bezahlt!'],
          [39.2, 45.3, 'Das Weihnachtsgehalt, spätestens am 20. Dezember. Auch wenn Sie nicht das ganze Jahr gearbeitet haben.'],
          [45.8, 52.5, 'Und das Papier, das Sie nie unterschrieben haben? Nicht nötig: Wer auf Anweisung arbeitet und bezahlt wird, hat einen Vertrag.'],
          [53.2, 61.9, 'Werden Sie ohne Vorwurf entlassen, nach mindestens drei Monaten, stehen Ihnen Kündigungsgeld und Abfindung zu. Aber Achtung: Sie haben nur zwei Monate, um sie einzufordern.'],
          [62.7, 69.3, 'Ihre Arbeit ist etwas wert, und das steht geschrieben. Lesen Sie es ganz und kostenlos auf juris.do.'],
        ],
      },
    },
  },
};
