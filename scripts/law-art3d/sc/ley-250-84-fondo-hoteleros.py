from x_a import *
from x_c import pon, coco, playa, palapa, vaso
from x_c import mar as mar2
fondo('kloofendal_48d_partly_cloudy_puresky', .62, .85); sun(36, -52, 4.2, .6, (1, .89, .72))
playa('#fff4e0', 8, 90, 34); mar2(11, -.16)
wd = tex('raw_plank_wall', 1.1, '2k', tint='#e2b883')
tabla(tex('wood_table_001', 1.1, '2k', tint='#f0c890'), 2.1, .72, .05, .78, 0, .98)
box((2.0, .5, .93), (0, .86, .465), tablas('#2f8f8a'), bev=.01)
sign(['FONDO', 'Hoteles y restaurantes', 'Dueño 1 %, empleado 1 %'], .84, .42, (-.44, 1.0, 1.2), 5, '#f6f1e2', '#1f4f6a', 'serifb', '#c2552e', 0.34)
tarro((.16, .62, .98), 'FONDO', 1.5, 220)
pl = plain('plato', '#f6f2ea', .15)
for i in range(6): lathe([(0, 0), (.06, 0), (.11, .014), (.112, .017), (.06, .005), (0, .005)], (-.92, .62, .98 + i * .009), pl)
coco((.92, .66, .98), 1); vaso((-.7, .55, .98), .034, .12, .7); monedas(.3, .5, .982, 7, 3)
leo((.52, .72, .98), .15, 20, (-.5, -.1))
palapa((-3.4, 5.4, 0), 2.4, 1.6); palapa((3.6, 6.4, 0), 2.4, 1.6)
palma((-5.6, 9.6, -.1), 7, 1, 3, 9); palma((5.8, 10, -.1), 7, 1, 6, -10)
camera((.03, -1.5, 1.52), (.03, .85, 1.15), 34, 4, (.1, .72, 1.12)); EXP = .1
