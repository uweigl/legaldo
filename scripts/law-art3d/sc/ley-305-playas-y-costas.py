from x_a import *
from x_c import pon, coco, _sz
ground(arena(), (60, 16), 1, .12)
mar(8, 900, -.03); espuma(8.1); espuma(9.6, 40, .0, .25, 5)
w = tex('weathered_planks', .8, '1k')
sign(['PLAYA DE TODOS', '60 metros', 'Aquí no se construye'], .98, .56, (-.02, .95, .46), 7, '#f3ead2', '#1f5f7a', 'sans', '#c8553d', .62)
for x, y in ((-.38, .96), (.34, 1.05)): box((.055, .055, .62), (x, y + .04, .16), w)
P = [(-1.7, .55), (-1.25, 2.3), (-.8, 4.4), (-.45, 6.6)]
for i, (x, y) in enumerate(P): cyl(.03, .62, (x, y, .24), paint('est%d' % (i % 2), ('#f4ecd8', '#c8553d')[i % 2], .7, .4, 1.5, .25)); 
for (a, b), (c, d) in zip(P, P[1:]): tubo([(a + (c - a) * t, b + (d - b) * t, .5 - .09 * math.sin(math.pi * t)) for t in [k / 10 for k in range(11)]], .008, plain('soga', '#d9c08a', .9))
yola((1.9, 4.6, .02), -28, 4.4, 1.45, .62, tilt=(-3, 5))
model('lambis_shell', (-.42, .32, .0), 30, 1.5, tilt=(4, 0)); coco((.98, .42, .07), 1.0)
pon('measuring_tape_01', (.22, .28, .0), -30, 1.5)
caja = pon('wooden_crate_01', (.72, .82, 0), -14, .62)
leo((.72, .8, _sz(caja)[2][1] - .004), .115, -26, (-.4, -.1))
palma((-5.2, 9.5, -.3), 6.5, 1, 4, -14); palma((5.8, 13, -.3), 8, 1, 8, 12)
fondo('kloofendal_48d_partly_cloudy_puresky', .52, .85); sun(36, -48, 4.4, .6, (1, .88, .7))
camera((.12, -1.55, .8), (.12, 1.1, .5), 35, 4, (.1, .8, .3)); EXP = -.1
