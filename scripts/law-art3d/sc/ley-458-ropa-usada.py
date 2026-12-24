from x_a import *
from x_c import pon, cojin
ground(tex('concrete_floor_worn_02', 2.4, '2k', tint='#efe4d2'), (40, 30), 8, .0)
C = ('#c2452f', '#2f6f86', '#e0a63a', '#4f7f4a', '#8a3a5a', '#e9e0cc', '#33476a', '#d9793a')
fl = plain('fleje', '#e8e2cf', .5)
def paca(x, y, z, rot, seed, w=1.0, d=.62, h=.56):
    def f():
        r = random.Random(seed); n = 7
        for i in range(n):
            m = paint('tela' + r.choice(C), C[(i + seed) % len(C)], .9, .1, 6, .4); q = h / n
            for k in range(4): cojin((w / 4 * 1.12, d * 1.04, q * 1.5), (-w / 2 + w / 8 + k * w / 4, 0, q * (i + .5)), m if k % 2 else paint('telb' + C[(i * 3 + k + seed) % len(C)], C[(i * 3 + k + seed) % len(C)], .9, .1, 6, .4), (0, r.uniform(-2, 2), r.uniform(-2, 2)), .3, seed * 31 + i * 5 + k)
        for s in (-.3, .3): box((.04, d + .07, h + .05), (s * w, 0, h / 2), fl, bev=.01)
    return grupo(f, (x, y, z), rot)
paca(-.92, 1.0, 0, 6, 1); paca(-.86, 1.05, .59, 2, 3, .95, .58, .5); paca(.16, .92, 0, -5, 2)
sign(['ADUANAS', 'Ropa usada sin origen', 'No entra'], .94, .5, (1.16, 1.3, .9), -7, '#f6f1e2', '#8a1f1a', 'serifb', '#1d3557', 0.375)
for k in (-1, 1): box((.05, .05, 1.1), (1.12 + k * .3, 1.35 - k * .04, .5), tex('weathered_planks', .8, '1k'))
leo((.16, .9, .6), .17, 20, (-.4, 0))
contenedor((-4.4, 7.4, 0), 14, '#1f6f86'); contenedor((5.4, 8.6, 0), -12, '#c2502c')
pon('hand_truck', (-1.75, .85, 0), 30, 1.0)
palma((.4, 12, 0), 7, 1, 4, -10); palma((2.2, 14, 0), 8, 1, 8, 8); mar(24, 900, -.2)
fondo('kloofendal_48d_partly_cloudy_puresky', .5, .75); sun(36, -44, 4.4, .6, (1, .88, .68))
camera((.1, -1.95, 1.12), (.1, 1.0, .66), 34, 4, (.2, .7, .5)); EXP = .1
