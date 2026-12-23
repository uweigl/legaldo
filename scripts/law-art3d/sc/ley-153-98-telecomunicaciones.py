from x_e import *
# on a zinc roof at the blue hour: a dish, a cable, and the telephone mast with its red lights over the town
ang = 24
z1 = zinc(9, 5, (0, 1.2, 0), (R_(ang), 0, 0), tint='#f4e4d4'); hz = lambda y: (y - 1.2) * math.tan(R_(ang)); yr = 1.2 + 2.5 * math.cos(R_(ang)); box((9.2, .3, .02), (0, yr, hz(yr) + .02), tex('corrugated_iron_02', 1.6, '2k', tint='#f4e4d4', bump=.4))
gm = paint('antena', '#c9ccca', .4, .5, 5, .1, '#8a5a3a'); st = plain('tubog', '#9a9f9f', .35, .9)
def dish():
    lathe([(0, 0), (.1, .008), (.2, .034), (.3, .08), (.38, .135), (.385, .134), (.302, .074), (.2, .027), (.1, .002), (0, -.006)], (0, 0, 0), gm, 96); tubo([(0, -.36, .13), (0, -.2, .3), (0, -.02, .42)], .011, st); cyl(.028, .1, (0, -.0, .37), plain('lnb', '#e9e6dc', .4), bev=.01); tubo([(.36, .0, .13), (.03, 0, .41)], .005, st); tubo([(-.36, 0, .13), (-.03, 0, .41)], .005, st)
y0 = 2.35; e = grupo(dish); e.rotation_euler = (R_(52), 0, R_(32)); e.location = (-.62, y0 - .06, hz(y0) + .72); cyl(.022, .78, (-.56, y0 + .06, hz(y0) - .04), st); tubo([(-.55, y0 + .02, hz(y0) + .6), (-.38, y0 - .1, hz(y0) + .2), (-.2, y0 - .5, hz(y0 - .5) + .03), (.2, y0 - .9, hz(y0 - .9) + .03), (.3, y0 - 2, hz(y0 - 2) + .03)], .005, plain('cable', '#17181a', .5))
leo((.4, y0 - .3, hz(y0 - .3) + .005), .13, -8, (-.25, .15))
rt = [paint('torre0', '#b3281f', .5, .4, .5), paint('torre1', '#e9e4d8', .5, .4, .5)]
def torre(x, y, z, h=34, w0=3.0, w1=.9, n=14):
    P = lambda s, t, k: ((s * (w0 + (w1 - w0) * k) / 2), (t * (w0 + (w1 - w0) * k) / 2), h * k)
    def f():
        for i in range(n):
            a, b = i / n, (i + 1) / n; m = rt[(i // 2) % 2]
            for s, t in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                s2, t2 = {(-1, -1): (1, -1), (1, -1): (1, 1), (1, 1): (-1, 1), (-1, 1): (-1, -1)}[(s, t)]
                tubo([P(s, t, a), P(s, t, b)], .07, m, 6); tubo([P(s, t, a), P(s2, t2, b)], .035, m, 6); tubo([P(s2, t2, a), P(s, t, b)], .035, m, 6); tubo([P(s, t, b), P(s2, t2, b)], .035, m, 6)
        for k in range(3):
            for q, zz in ((h - 1.4, 0), (h - 5.0, 1)): a = k * 2.094 + zz; box((.42, .2, 2.1), (1.0 * math.cos(a), 1.0 * math.sin(a), q), plain('panel', '#e6e4dd', .45), (0, 0, a + 1.57), .04)
        cyl(.5, .18, (.9, -.5, h - 9), plain('panel', '#e6e4dd', .45), (90, 0, 20), bev=.04); tubo([(0, 0, h), (0, 0, h + 3)], .03, st)
        for q in (h + .3, h * .56): ball(.3, (0, -.7 if q < h else 0, q), brillo('rojo', '#ff2a14', 40), sub=2)
    return grupo(f, (x, y, z), 20)
torre(7.5, 46, -8, 25)
gl = brillo('farol', '#ffb35a', 14); r = random.Random(9)
for i in range(16): y = r.uniform(26, 80); casita((r.uniform(-.55, .55) * y, y, -9 + (y - 26) * .03), r.uniform(-25, 25), wall=r.choice(('#e98f7a', '#7cc3bd', '#e8c06a', '#a9c78a', '#d9d2c0')), gallery=0, win=2) if i < 7 else ball(.12, (r.uniform(-.5, .5) * y, y, -6.5 + r.uniform(0, 1.5)), gl, sub=1)
ground(tex('leafy_grass', 3, '1k', tint='#5f7a3a'), (400, 300), 150, .3).location.z = -9
palma((-8.5, 24, -9), 11, 1, 3, 4); palma((-12, 34, -9), 13, 1, 6); palma((17, 40, -9), 12, 1, 9, -4); mountains(700, 190, 6, ('#1d2f2c', '#2f4a3c'), haze='#6f7fa0', far=.6)
fondo2('qwantani_dusk_2_puresky', .5, .5, .42); area((-1.8, -.2, 2.2), (.1, 2.2, .9), .5, 75, (1, .72, .42)); area((2.4, -.2, 2.2), (.2, 2.2, .6), 1.4, 16, (.6, .74, 1))
camera((.26, .05, hz(y0) + .2), (.0, y0, hz(y0) + .42), 33, 4, (.36, y0 - .2, hz(y0) + .2)); EXP = .3
