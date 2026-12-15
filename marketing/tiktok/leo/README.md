# Anuncio de TikTok con Leo (24 s)

Archivo listo para subir: `legaldo-leo-tiktok-24s.mp4` (1080 × 1920, 30 fps, con sonido).

## Guion

| Tiempo | Imagen | Texto en pantalla | Sonido |
|---|---|---|---|
| 0 – 3,7 s | Noche, luna, reloj 11:47 p. m. | Ese problema legal no le deja dormir. | Aire nocturno, un grillo lejano, dos notas solas de piano |
| 3,6 – 7,2 s | Leo llega volando y saluda | Hola. Soy Leo. El búho de LegalDO. Aquí estoy, a cualquier hora. | Aleteo, aterriza, dos notas de búho; empieza la música |
| 7,1 – 12,1 s | Leo escucha; la persona escribe | Cuéntemelo con sus palabras. «Me despidieron y no sé qué hacer…» — Leo: Respire. No está solo en esto. | Teclas, mensaje, un arrullo bajo |
| 12 – 17,2 s | Tres tarjetas | Yo le acompaño. Una abogada resuelve. Precio publicado · Abogada colegiada · Sigue cada paso desde su celular | Tres campanitas; la música se abre |
| 17,1 – 20,5 s | Leo con la mano en el corazón | De día o de madrugada, aquí estoy. Oficina digital abierta 24/7 | Latido lento y tranquilo |
| 20,4 – 24 s | Logo y botón | Cuéntele su caso a Leo hoy. Enlace en el perfil | Saltito, acorde final en re mayor, saludo de búho |

## Por qué la música transmite confianza

- Tempo lento (84 pulsos por minuto), cercano a un corazón en calma.
- Piano suave y un colchón cálido, sin percusión agresiva.
- Empieza sin resolver (la preocupación) y termina en el acorde de casa (re mayor) justo cuando aparece el botón.
- Los sonidos de Leo son bajos y redondos: aleteo de aire, dos notas de búho que suben.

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
- El anuncio trata de usted. El ejemplo del despido es inventado y no promete ningún resultado.
