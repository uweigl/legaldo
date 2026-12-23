from x_a import *
# 1884: the codes arrive in a crate at the wharf, a sailing ship behind, the light of late afternoon
pt = tex('weathered_planks', 1.3, '2k', tint='#f4dcb8'); r = random.Random(4)
for i in range(40): box((9, .2, .05), (r.uniform(-.1, .1), -2.4 + i * .206, -.03 - r.uniform(0, .006)), pt, (0, 0, r.uniform(-.004, .004)), .006)
for x in (-1.7, .1, 1.9): lathe([(0, -2), (.13, -2), (.12, .62), (.14, .66), (.13, .74), (0, .76)], (x, 5.2, 0), pt, 24)
tubo([(-1.7, 5.2, .5), (-.8, 5.2, .22), (.1, 5.2, .5), (1.0, 5.2, .22), (1.9, 5.2, .5), (3.2, 5.2, .2)], .02, plain('soga', '#c9b083', .95), 8)
pk = tex('raw_plank_wall', 1.3, '2k', tint='#e6c094'); pk2 = tex('wood_planks', 1, '2k', tint='#d8a870')
def caja(loc, rot, w, d, h, t=None):
    def f():
        n = max(3, round(h / .14)); a = h / n
        for i in range(n):
            for y in (-1, 1): box((w, .02, a - .006), (r.uniform(-.004, .004), y * d / 2, a * (i + .5)), pk, (0, r.uniform(-.004, .004), 0), .003)
            for x in (-1, 1): box((.02, d, a - .006), (x * w / 2, 0, a * (i + .5)), pk, (0, 0, 0), .003)
        for x in (-1, 1): box((.075, .022, h), (x * (w / 2 - .04), -d / 2 - .021, h / 2), pk2, bev=.004)
        m = round(d / .14)
        for i in range(m): box((w + .05, d / m - .005, .022), (0, -d / 2 + d / m * (i + .5), h + .011), pk, (0, 0, r.uniform(-.004, .004)), .003)
        if t: calco(t, w * .66, h * .34, (0, -d / 2 - .0125, h * .52))
    grupo(f, loc, rot)
caja((.62, .62, 0), -9, 1.05, .7, .578, 'CÓDIGOS')
T = .60
for t, x, y, rot, z, col, w, h, d in (('CÓDIGO CIVIL', .42, .56, 98, T, '#6a1f1a', .24, .33, .07), ('CÓDIGO DE COMERCIO', .43, .57, 85, T + .07, '#23402f', .225, .31, .06), ('CÓDIGO PENAL', .42, .56, 103, T + .13, '#22344a', .22, .3, .055)): book(t, (x, y, z), rot, w, h, d, col)
leo((.88, .62, T + .0), .125, -22, (-.4, -.1))
def ab(): abierto((0, 0, 0), 0, nota(800, 1100, [('LIBRO', .14, 'serifb', .05), ('PRIMERO', .21, 'serifb', .05), ('~', .32, 'x', .013, '#4a3420', .5, 20)], '#f0e3c2', '#2b2118'), nota(800, 1100, [('~', .12, 'x', .013, '#4a3420', .5, 30)], '#f0e3c2', '#2b2118'), .2, .28, .03, '#4a2412')
caja((-.42, .95, 0), 12, .62, .5, .34)
grupo(ab, (-.42, .88, .37), 10)
b = model('wooden_barrels_01', (1.95, 1.7, 0), 20, 1); print('BB', size(b))
box((900, 700, .05), (0, 360, -1.6), mar_m := (lambda t: (t.set(Base_Color=srgb('#1c6d78'), Roughness=.09), t.bump(t.noise(t.map((1, 2.4, 1)), .7, 9, .65), .6, .3), t.mat)[2])(NT('marr')), bev=0)
s = model('dutch_ship_large_01', (0, 0, 0), 0, 1); z = size(s); print('S', z); k = 15 / max(b_ - a_ for a_, b_ in z); s.scale = [k] * 3; s.rotation_euler[2] = math.radians(118); bpy.context.view_layer.update(); z = size(s); s.location = (-3.4 - (z[0][0] + z[0][1]) / 2, 27 - (z[1][0] + z[1][1]) / 2, -2.6 - z[2][0])
mountains(700, 120, 4, far=.6, haze='#e9c49c'); 
sky('qwantani_late_afternoon_puresky', .55, 30); sun(15, -48, 5.6, .8, (1, .72, .42)); area((1, -2.4, 2), (.5, .6, .5), 1.5, 45, (1, .86, .7))
camera((-.4, -2.15, 1.18), (.12, 1.1, .72), 34, 3.5, (.6, .5, .75)); EXP = .25
