from x_a import *
from x_c import pon, frasco, saco
ground(tex('brown_mud_leaves_01', 2.2, '2k', tint='#d8b48c'), (40, 30), 8, .08)
for a in (-1, 1):
    for b in (-1, 1): box((.06, .06, .74), (.05 + a * .72, .75 + b * .3, .36), tex('raw_plank_wall', 1, '1k', tint='#d8b888'))
tabla(tex('raw_plank_wall', 1.2, '2k', tint='#e8cfa4'), 1.62, .76, .035, .75, .05, .76)
E = words(700, 560, [('VENENO', .3, 'sans', .18), ('Registro', .56, 'sans', .1), ('Antídoto', .74, 'sans', .1)], '#f6eedb', '#c01818', '#c01818', 8)
for i, (x, y, r, h, c) in enumerate(((-.42, .72, .085, .27, '#2f6a3a'), (-.2, .9, .085, .27, '#2f6a3a'), (-.6, .95, .085, .27, '#d9a23a'))):
    frasco((x, y, .764), r, h, '#c01818', c, .95, E, rot=(-8, 6, 10)[i])
sign(['Nunca junto a la comida', 'Nunca suelto', 'Solo a mayores de edad'], .62, .36, (.02, 1.0, .98), -4, '#f6f1e2', '#8a1f1a', 'sans', '#2f6a3a', .4)
leo((.42, .74, .764), .14, 24, (-.5, -.2))
saco((1.35, 1.15, 0), -14, texto=['ABONO'])
plantas = random.Random(7)
for f in range(4):
    for k in range(7): pon('shrub_01', (-3.6 + k * 1.2 + plantas.uniform(-.1, .1), 3.4 + f * 1.3, 0), plantas.uniform(0, 360), .5)
palma((-5, 12, 0), 7, 1, 4, -10); palma((5.5, 14, 0), 8, 1, 8, 10); mountains(400, 70, 3)
fondo('kloofendal_48d_partly_cloudy_puresky', .5, .8); sun(38, -46, 4.4, .6, (1, .88, .7))
camera((.05, -1.5, 1.42), (.05, .9, .9), 34, 4, (-.1, .7, .85)); EXP = .1
