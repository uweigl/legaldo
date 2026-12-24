from x_a import *
from x_c import pon
box((14, 6, .1), (0, 1.5, -.05), tex('cobblestone_floor_08', 2, '2k', tint='#e6d5bb'), bev=0)
W = tex('castle_wall_slates', 1.7, '2k', tint='#f0dfc0')
muro(W, 9, 4.6, 2.2, 0, 0, .3)
s_ = tex('castle_wall_slates', .8, '1k', tint='#fff0d6')
puerta(-.62, 2.0, 1.15, 2.05, '#5a2412', 0, 0, '#d9c49c')
br = plain('clavo', '#c49a4a', .3, 1)
for i in range(4):
    for j in range(7): ball(.018, (-1.0 + i * .25, 1.93, .3 + j * .27), br)
for s in (-1, 1): box((.24, .3, 2.45), (-.62 + s * .82, 1.98, 1.22), s_, bev=.02)
box((2.1, .34, .3), (-.62, 1.98, 2.5), s_, bev=.02)
ventana(1.95, 1.62, .72, 1.05, 2.0, 0, '#2f6f78', (1, 2))
box((.74, .03, 1.07), (1.95, 2.03, 1.62), plain('dentro', '#1a1410', .9), bev=0)
sign(['CIUDAD COLONIAL', 'Permiso antes de la obra'], .92, .4, (.86, 2.0, 1.5), 0, '#f8f2df', '#142a66', 'sans', '#1d3f8a', 0.305)
for a in (-1, 1): box((.05, .05, 1.35), (1.38 + a * .17, .95 + 0, .66), tex('weathered_planks', .7, '1k'), (0, a * -.02, 0)) if False else None
bx = box((.5, .42, .42), (.32, .95, .21), s_, bev=.02); leo((.32, .95, .42), .185, 20, (-.5, .1))
bk = paint('cubeta', '#e8e2d2', .4, .3, 3, .1); lathe([(0, 0), (.1, 0), (.12, .22), (.112, .22), (.093, .01), (0, .01)], (-.36, .95, 0), bk)
pon('trowel_01', (-.1, .62, .0), 30, 1.1); pon('planter_pot_clay', (-1.78, 1.72, 0), 0, 1.5); pon('anthurium_botany_01', (-1.78, 1.72, .28), 40, .9)
fondo('kloofendal_48d_partly_cloudy_puresky', .5, .8); sun(42, -40, 4.4, .6, (1, .88, .7))
camera((.08, -1.9, 1.12), (.08, 1.6, .94), 33, 4, (.2, 1.0, .7)); EXP = .1
