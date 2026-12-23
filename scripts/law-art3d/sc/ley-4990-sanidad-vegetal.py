from x_a import *
tablones(tex('weathered_planks', 1.4, '2k'), 2.2, 1.0, 6, y=.1)
def caja(loc, rot, w=.5, d=.34, h=.17):
    m = tex('raw_plank_wall', .9, '1k', tint='#e8cfa4')
    def f():
        for s in (-1, 1):
            for k in range(2): box((w, .012, h * .44), (0, s * d / 2, h * (.25 + .5 * k)), m, bev=.002)
            for t in (-1, 1): box((.03, .03, h + .03), (t * (w / 2 - .02), s * (d / 2 - .02), h / 2 + .012), m, bev=.003)
            for k in range(2): box((.012, d, h * .44), (s * w / 2, 0, h * (.25 + .5 * k)), m, bev=.002)
        box((w, d, .01), (0, 0, .006), m, bev=0)
    grupo(f, loc, rot)
def llena(loc, rot, w=.5, d=.34, h=.17, seed=1):
    caja(loc, rot, w, d, h); r = random.Random(seed); a = R_(rot)
    for lv, (nx, ny) in enumerate(((5, 4), (4, 3), (3, 2))):
        for i in range(nx):
            for j in range(ny):
                x = (i - (nx - 1) / 2) * .092 + r.uniform(-.005, .005); y = (j - (ny - 1) / 2) * .072 + r.uniform(-.006, .006); mango((loc[0] + x * math.cos(a) - y * math.sin(a), loc[1] + x * math.sin(a) + y * math.cos(a), loc[2] + h - .035 + lv * .058), (r.uniform(-25, 25), r.uniform(-22, 22), r.choice((0, 180)) + r.uniform(-22, 22)), .96, r.randint(1, 40))
llena((-.27, .2, 0), 8, seed=3); llena((.42, .62, 0), -12, seed=8)
sheet(words(900, 520, [('MANGOS', .3, 'serifb', .27), ('Fruta sana · inspeccionada', .7, 'sans', .12)], '#f3e8c8', '#2f5a2a', '#2f5a2a', 6), .15, .087, (-.27 + .025, .2 - .182, .095), (90, 0, 8), 0)
for x, y, r, s in ((-.02, -.15, 30, 2), (.075, -.2, 130, 5)): mango((x, y, .04), (0, 6, r), 1, s)
P = nota(900, 1200, [('INSPECCIÓN', .1, 'sans', .085), ('Mosca de la fruta:', .24, 'serif', .06), ('NO SE ENCONTRÓ', .33, 'sans', .07, '#2f6a2a'), ('~', .44, 'x', .015, '#5a5348', .5, 9), ('~', .78, 'x', .015, '#5a5348', .5, 4)], '#f7f3e6', '#2b2118', None, 3)
model('clipboard', (.26, -.16, 0), -14); sheet(P, .2, .266, (.255, -.175, .0125), (0, 0, -14), .01)
model('magnifying_glass_01', (-.2, -.2, .012), 70, .75, tilt=(90, 0)); boli((.41, -.17, .0), 80, '#1d1d1f')
# leaves with their mangos
for k, (x, y, r) in enumerate(((-.12, -.1, 30), (.14, .1, 200), (.0, -.25, -20))):
    v = []; f = []
    for i in range(13):
        u = i / 12; w = .017 * math.sin(math.pi * u) ** .7
        for q in (-1, 0, 1): v.append((.17 * u, q * w, .012 + .02 * math.sin(u * 3) + abs(q) * .004))
        if i: b = 3 * i; f += [(b - 3, b - 2, b + 1, b), (b - 2, b - 1, b + 2, b + 1)]
    mesh('hojam', v, f, leafmat('hojam', '#1f4a18', '#4c7d2a', .25), (x, y, 0), (0, 0, R_(r)), True)
leo((.19, .1, 0), .072, 34, (.2, -.6))
fondo('roof_garden', .62, 1.0); sun(34, -118, 5, .6, (1, .87, .66)); sombra_palma((-1.6, -.6, 1.6), (0, 20, 30), .7)
camera((.08, -1.06, .5), (-.02, .06, .1), 41, 3.2, (.05, -.05, .08)); EXP = .15
