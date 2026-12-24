from x_a import *
from x_c import microfono, pon
tablones(tex('wood_table_001', 1.2, '2k'), 2.2, 1.1, 5, y=.12)
abierto((-.13, -.02, 0), 7, mano(900, 1240, [('Barahona, 5 de abril', .3, '#a01525', 1.5), ('El muelle abre otra vez', 2.6, '#122a63', 1.35), ('Preguntar:', 4.8, '#122a63', 1.35), ('- ¿Quién paga la obra?', 6.4, '#122a63', 1.25), ('- ¿Cuándo termina?', 8, '#122a63', 1.25), ('- ¿Qué dice el pescador?', 9.6, '#122a63', 1.25)], n=16, seed=2), mano(900, 1240, [('1. Ver los papeles', .6, '#122a63', 1.5), ('2. Oír a las dos', 3, '#122a63', 1.5), ('    partes', 4.6, '#122a63', 1.5), ('3. Escribir claro', 7, '#122a63', 1.5)], n=16, seed=5), w=.17, h=.235, cover='#1f4f5f')
boli((.0, -.13, .02), 62, '#a3261c')
P = words(700, 1000, [('PRENSA', .2, 'sans', .15, '#ffffff'), ('Yudelka M.', .56, 'serifb', .09), ('Radio Barahona', .7, 'sans', .06), ('~', .86, 'x', .015, '#5a5348', .6, 2)], '#f7f3e6', '#1d2b38', None, 2)
from PIL import Image as _I, ImageDraw as _D
im = _I.open(P).convert('RGB'); q = _D.Draw(im); w_, h_ = im.size; q.rectangle((0, 0, w_, h_ * .34), fill='#b3261e'); F = font('sans', int(h_ * .13)); q.text((w_ / 2, h_ * .18), 'PRENSA', font=F, fill='#ffffff', anchor='mm'); im.save(P)
sheet(P, .1, .143, (.27, -.17, .004), (0, 0, -16), .003, thick=.002)
tubo([(.245, -.1, .006), (.2, .0, .006), (.27, .1, .006), (.38, .06, .006), (.36, -.06, .006), (.262, -.105, .006)], .0028, plain('cinta', '#1f5f8a', .7))
microfono((-.44, -.06, .0), 30); pon('Camera_01', (.42, .2, 0), -24, 1.0); taza((-.42, .24, 0), 20, '#e9e2d0')
pon('Megaphone_01', (-.72, .38, 0), 40, .8)
for i in range(6): sheet(words(1000, 1400, [('EL CARACOL', .07, 'serifb', .07), ('~', .2, 'x', .012, '#5a5348', .9, 4), ('~', .5, 'x', .012, '#5a5348', .9, 14)], '#eee6d2', '#1d1a16', None, 2, i), .27, .37, (.68 + .004 * i, .2 + .003 * i, .002 + i * .004), (0, 0, 14 + i * 2), .004)
leo((.13, .24, 0), .082, 10, (-.35, -.35))
fondo('hotel_rooftop_balcony', .55, 1.0, '1k'); sun(36, -122, 4.8, .6, (1, .87, .67)); sombra_palma((-1.7, -.6, 1.7), (0, 20, 30), .7)
camera((.02, -1.0, .52), (.03, .06, .09), 38, 3.2, (.05, 0, .06)); EXP = .15
