# Anuncio de TikTok con Leo (24 s)

Archivo listo para subir: `legaldo-leo-tiktok-24s.mp4` (1080 × 1920, 30 fps, con sonido).

## Guion

Ocho compases a 80 pulsos por minuto: cada escena empieza en un compás (cada 3 s) y cada texto entra en un pulso (cada 0,75 s). Imagen y música están cortadas sobre la misma cuadrícula.

| Tiempo | Imagen | Texto en pantalla | Sonido y música |
|---|---|---|---|
| 0 – 3 s | Noche, luna, reloj 11:47 p. m. Aparecen tres preocupaciones, una por pulso | Un problema legal no le deja dormir. «¿Y mi trabajo?» «¿Y mi familia?» «¿Cuánto cobra un abogado?» | Un piano solo, en menor, que baja. Aire nocturno |
| 3 – 6 s | Leo llega volando y saluda | Hola. Soy Leo. Cuénteme qué pasó, con sus palabras. | Aleteo, aterriza, su llamada de dos notas (fa♯–la). Entran las cuerdas |
| 6 – 12 s | La persona escribe; Leo escucha, consuela y ofrece algo útil | «Me despidieron después de 8 años…» — Leo: Lo siento mucho. No está solo en esto. — Mire su estimado de prestaciones, en segundos. (Calculadora de prestaciones, gratis) | Teclas, mensajes, un arrullo bajo. Entra el bajo y un acorde lento |
| 12 – 18 s | Tres tarjetas, una cada dos pulsos | Y se lo paso a una abogada de verdad. Abogada colegiada · Precio publicado · Cada paso desde su celular | Punto más lleno: cuerdas graves y un pulso como un corazón tranquilo. Cada tarjeta es una nota de la llamada de Leo (fa♯, la, re) |
| 18 – 21 s | La misma noche del principio, ahora con Leo | Ya no está solo. Descanse. Oficina digital abierta 24/7 | La melodía se vuelve canción de cuna en caja de música |
| 21 – 24 s | Logo y botón | Cuéntele su caso a Leo hoy. Enlace en el perfil | Acorde de casa (re mayor) justo cuando aparece el botón. Leo responde con su llamada |

## La historia

Una sola persona y una sola noche: empieza despierta y preocupada, y termina en la misma noche pudiendo descansar. Las tres preocupaciones del principio se responden después, una por una: el trabajo (el estimado de prestaciones), no estar solo (Leo y la abogada) y el precio (publicado antes de empezar).

## Por qué la música transmite confianza

- Tempo lento (80 pulsos por minuto), cercano a un corazón en calma.
- Piano de fieltro, cuerdas cálidas y una sala con eco suave; sin percusión agresiva.
- Empieza en menor y sin resolver (la preocupación) y llega al acorde de casa justo con el botón.
- La llamada de Leo, dos notas que suben, es también la semilla de la melodía: se oye cuando llega, en cada tarjeta y al final.

Todo el sonido se genera con `make-audio.py`. No hay muestras ni música de terceros, así que no hay derechos que pagar.

## Texto para publicar

> ¿Un problema legal no le deja dormir? Cuénteselo a Leo, el búho de LegalDO. Él le escucha a cualquier hora y una abogada colegiada lee su caso. Precio publicado antes de empezar. Enlace en el perfil. 🦉
>
> #abogado #republicadominicana #derecholaboral #legaldo #santodomingo

## Cómo volver a generarlo

```bash
python3 make-audio.py
```

```bash
node render.js 24
```

Hace falta Playwright y ffmpeg. `ad.html` contiene las escenas y la línea de tiempo; `render.js` toma cada cuadro y lo une con el sonido.

## Antes de publicar: revisión de la abogada

- «Una abogada colegiada lee su caso»: confirmar que es cierto para cada caso que entra.
- «Oficina digital abierta 24/7» y «aquí estoy, a cualquier hora»: Leo responde siempre; aclarar si hace falta cuándo responde una persona.
- «El precio, publicado antes de empezar. Fijo o en porcentaje.»: debe coincidir con la lista de honorarios publicada.
- La letra pequeña dice «Leo es un guía, no un abogado». Confirmar que cumple las normas de publicidad del Colegio de Abogados.
- «Y se lo paso a una abogada de verdad» y «Ya no está solo. Descanse.»: confirmar el tono.
- «Mire su estimado de prestaciones, en segundos»: la calculadora da un cálculo orientativo, no una liquidación.
- El anuncio trata de usted. El ejemplo del despido es inventado y no promete ningún resultado.
