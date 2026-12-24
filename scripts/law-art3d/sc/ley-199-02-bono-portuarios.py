from x_a import *
from x_c import pon, _sz
import x_b as B
# December on the quay: the ship is unloaded, the hard hat rests, and the envelope is waiting
ground(tex('concrete_floor_worn_02', 2.4, '2k', tint='#efe4d2'), (40, 13), 1, .0); box((40, .5, .32), (0, 7.4, .0), paint('bord199', '#e8b21a', .6, .4, 2, .2, '#8a8478'), bev=.02); mar(8, 900, -1.1, escala=.8)
contenedor((-4.0, 5.2, 0), 10, '#1f6f86', 4.4); contenedor((-4.05, 5.2, 2.59), 10, '#c2502c', 4.4); contenedor((5.0, 5.6, 0), -9, '#d9952a', 4.4)
# a cargo ship far out
hu = paint('casc199', '#22384f', .5, .3, .05, .1); 
def barco():
    v = []; f = []; L, W = 90, 15
    P = [(-L / 2, -W / 2), (L * .38, -W / 2), (L / 2 + 4, 0), (L * .38, W / 2), (-L / 2, W / 2)]
    for x, y in P: v += [(x * .97, y * .9, -3), (x, y, 9 + (2.5 if x > L * .4 else 0))]
    for i in range(5): a = 2 * i; b = 2 * ((i + 1) % 5); f.append((a, b, b + 1, a + 1))
    f.append((1, 3, 5, 7, 9)); mesh('casco', v, f, hu); box((92, 15.2, 1.6), (-2, 0, -.6), paint('linea199', '#a8322a', .6, .2, .1), bev=0) if False else None
    q = random.Random(4)
    for i in range(9):
        for j in range(q.choice((2, 3, 4))): box((6.0, 13, 2.5), (-26 + i * 6.5, 0, 10.4 + j * 2.6), plain('ct%d' % ((i * 3 + j * 5) % 5), ('#b8482c', '#1f6f86', '#d9952a', '#e9e2d0', '#3f7a4a')[(i * 3 + j * 5) % 5], .6), bev=.05)
    box((9, 13, 17), (-38, 0, 17.5), plain('puente', '#f4f1e6', .6), bev=.1); box((9.2, 13.2, 1.4), (-38, 0, 23.5), plain('vent199', '#1c2f3c', .2), bev=0); box((4, 5, 6), (-40, 0, 28), plain('chim', '#c2502c', .6), bev=.1)
grupo(barco, (6, 150, -1.2), 184)
cajamadera((-.5, 1.05, 0), 8, .95, .7, .56, [('PUERTO', .66, .26), ('CARGA GENERAL', .28, .15)])
z1 = .56 + .12 + .022; casco_obra((-.76, 1.02, z1), 24, '#f2b81e', 1.0)
P = words(1100, 700, [('BONO', .3, 'sans', .3, '#b3151d'), ('NAVIDEÑO', .67, 'sans', .2, '#b3151d')], '#f3dfb4', '#23201c', '#b3151d')
def sob(): box((.42, .012, .27), (0, .007, .135), paper('man199', '#e6cd98'), bev=.002); sheet(P, .415, .264, (0, 0, .135), (90, 0, 0), thick=.0004)
grupo(sob, (-.3, .82, z1), 6, 1, (-16, 0)); box((.06, .1, .09), (-.3, .93, z1 + .045), wood('cuna199', '#5a2c14', '#8a4e28', '#b0703c'), (0, 0, R_(8)))
cajamadera((.62, 1.0, 0), -10, .72, .6, .5, [('FRÁGIL', .5, .24)]); leo((.62, .95, .642), .135, -20, (-.45, -.05))
B.soga([(.98 + .17 * (1 - k * .012) * math.cos(k * .42), .5 + .17 * (1 - k * .012) * math.sin(k * .42), .02 + .0022 * k) for k in range(70)], .016)
fondo('kloofendal_48d_partly_cloudy_puresky', .5, .75); sun(32, -46, 4.6, .6, (1, .86, .64)); area((-.6, -1.6, 1.8), (.1, .9, .7), 1.4, 20, (1, .96, .9))
camera((.05, -1.85, 1.22), (.04, 1.2, .82), 35, 5, (0, .9, .8)); EXP = 0
