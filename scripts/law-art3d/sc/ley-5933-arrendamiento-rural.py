from x_a import *
from x_c import pon, taza as taz
ground(tex('brown_mud_leaves_01', 2.2, '2k', tint='#d8b48c'), (40, 30), 8, .08)
for a in (-1, 1):
    for b in (-1, 1): box((.06, .06, .74), (.05 + a * .7, .75 + b * .3, .36), tex('raw_plank_wall', 1, '1k', tint='#d8b888'))
tabla(tex('raw_plank_wall', 1.2, '2k', tint='#e8cfa4'), 1.6, .76, .035, .75, .05, .76)
sign(['CONTRATO', 'Arriendo de finca', '40 tareas, por escrito', 'Aprobado: Agricultura'], .7, .5, (-.38, .98, 1.015), 7, '#f6f1e2', '#2b2118', 'serifb', '#2f6a3a', 0.345)
sheet(nota(700, 900, [('ARRIENDO', .12, 'serifb', .07), ('Precio', .3, 'sans', .05), ('Linderos', .45, 'sans', .05), ('Hasta cuándo', .6, 'sans', .05)]), .2, .26, (-.22, .56, .7655), (0, 0, 8))
boli((-.06, .55, .77), 24); taz((-.56, .6, .764))
leo((.34, .74, .764), .15, 22, (-.5, -.1))
r = random.Random(5)
for f in range(5):
    for k in range(9): platano((-7 + k * 1.75 + r.uniform(-.2, .2), 4.2 + f * 1.9, 0), r.uniform(.6, .85), f * 11 + k)
pon('rusted_spade_01', (1.2, 1.1, 0), -20, 1)
palma((-6, 17, 0), 9, 1, 4, -10); palma((6.5, 18, 0), 9, 1, 8, 10); mountains(400, 70, 3)
fondo('kloofendal_48d_partly_cloudy_puresky', .5, .8); sun(34, -46, 4.4, .6, (1, .87, .67))
camera((.02, -1.28, 1.35), (.02, .9, .98), 35, 4, (0, .75, .95)); EXP = .1
