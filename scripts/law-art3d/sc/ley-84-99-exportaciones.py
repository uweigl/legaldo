from x_a import *
from x_c import frasco, pon
ground(tex('concrete_floor_worn_02', 2.4, '2k', tint='#efe4d2'), (40, 30), 8, .0)
contenedor((-4.2, 6.6, 0), 14, '#1f6f86'); contenedor((5.6, 8.4, 0), -12, '#c2502c')
cajamadera((-.36, .75, 0), 9, 1.0, .75, .62, [('DULCE DE GUAYABA', .7, .2), ('HECHO EN R. D.', .42, .15), ('DESTINO: NUEVA YORK', .18, .11)])
cajamadera((.98, 1.15, 0), -12, .9, .7, .78, [('EXPORTACIÓN', .62, .17), ('FRÁGIL', .3, .15)])
E = words(700, 420, [('Guayaba', .3, 'serifb', .28), ('Hecho en R. D.', .68, 'sans', .15)], '#f6eedb', '#8a1f1a', '#8a1f1a', 6)
r = random.Random(4)
for i, (x, y) in enumerate(((-.74, .56), (-.58, .5), (-.42, .53), (-.66, .74), (-.5, .7), (-.34, .74))):
    frasco((x, y, .764), .068, .19, '#e8c04a', '#b3361c', .85, E, rot=r.uniform(-14, 14))
leo((-.02, .72, .764), .15, 24, (-.4, -.1))
pon('hand_truck', (1.72, .55, 0), -30, 1.0)
palma((.2, 11, 0), 6, 1, 4, -10); palma((2.0, 13, 0), 7, 1, 8, 8); mar(24, 900, -.2)
fondo('kloofendal_48d_partly_cloudy_puresky', .5, .75); sun(34, -46, 4.4, .6, (1, .87, .67))
camera((.25, -2.35, 1.15), (.2, .8, .72), 35, 4, (-.3, .6, .8)); EXP = .1
