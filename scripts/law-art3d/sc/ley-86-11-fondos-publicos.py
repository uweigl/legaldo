from x_a import *
import x_b as B, x_c as C, x_d as X
# the public chest stays chained; what opens it is the blue folder and the first of August on the calendar
tablones(tex('wood_table_001', 1.4, '2k', tint='#ffe0b8'), 3.2, 1.3, 7, y=.22)
pared_tablas('#e6d3a4', 6, 3.2, 1.08, -.8, [(.74, 1.42, .8, .86)], wear=.2); ventana(.74, 1.42, .8, .86, 1.08, -.8, '#ffffff', (1, 0), 0)
vd = wood('cofre86', '#24452f', '#2f6a48', '#3f8159', .4, 0, 1.2); br = plain('lat86', '#c79a3f', .28, 1); hi = plain('hie86', '#a9afb0', .32, .95)
def cofre():
    box((.42, .26, .2), (0, 0, .1), vd, bev=.006); v = []; f = []; n = 24
    for i in range(n + 1): a = math.pi * i / n; v += [(s * .212, -.133 * math.cos(a), .205 + .095 * math.sin(a)) for s in (-1, 1)]
    for i in range(n): b = 2 * i; f.append((b, b + 1, b + 3, b + 2))
    f += [tuple(2 * i for i in range(n + 1))[::-1], tuple(2 * i + 1 for i in range(n + 1)), (0, 2 * n, 2 * n + 1, 1)]; mesh('tapa', v, f, vd)
    for x in (-.19, .19):
        box((.03, .27, .205), (x, 0, .1025), br, bev=.002); tubo([(x, -.1355 * math.cos(math.pi * k / 20), .205 + .0975 * math.sin(math.pi * k / 20)) for k in range(21)], .006, br)
    box((.424, .264, .012), (0, 0, .205), br, bev=.002); box((.07, .012, .07), (0, -.135, .185), br, bev=.004)
    sheet(words(1200, 260, [('FONDOS PÚBLICOS', .5, 'sans', .44, '#ffe39a')], '#24452f'), .32, .066, (0, -.1315, .042), (90, 0, 0), thick=.0003, n=2)
grupo(cofre, (-.3, .34, 0), 9)
with B.grp((-.3, .34, 0), 9): B.cadena([(-.235, -.06, .012), (-.22, -.12, .1), (-.14, -.152, .165), (-.03, -.156, .152)], .034, .0045, hi); B.cadena([(.03, -.156, .152), (.14, -.152, .165), (.22, -.12, .1), (.235, -.06, .012)], .034, .0045, hi); B.candado((0, -.165, .128), 0, (0, 0), 1.25)
# desk calendar
def cal():
    sheet(words(800, 860, [('AGOSTO', .14, 'sans', .15, '#ffffff'), ('1', .6, 'serifb', .55, '#23201c')], '#fffaf0'), .15, .161, (0, 0, .081), (90, 0, 0), thick=.004)
    q = words(800, 240, [('AGOSTO', .5, 'sans', .56, '#ffffff')], '#b3151d'); sheet(q, .15, .045, (0, -.0012, .139), (90, 0, 0), thick=.001, n=2); [torus(.007, .0014, (x, .002, .161), hi, (0, 90, 0)) for x in (-.05, 0, .05)]
grupo(cal, (.09, .3, 0), -4, 1.05, (-14, 0)); box((.12, .05, .012), (.092, .345, .006), wood('pie86', '#5a2c14', '#8a4e28', '#b0703c'), (0, 0, R_(-4)), .002)
# the blue file
grupo(lambda: (box((.32, .25, .012), (0, 0, .006), paper('azul86', '#8fb9d8'), bev=.002), box((.3, .235, .004), (.004, .002, .014), plain('hoj86', '#f3ecda', .9), bev=.0005), sheet(words(1280, 1000, [('EXPEDIENTE', .28, 'sans', .17, '#1d3557'), ('Sentencia firme', .55, 'serifb', .13, '#a3161f'), ('~', .74, 'x', .014, '#3f5f7a', .5, 3)], '#a9cde6', '#1d3557'), .32, .25, (0, 0, .018), curl=.006, thick=.0012)), (-.1, -.06, .012), 7, 1, (9, 0))
X.sello((.17, -.06, 0), 20) if False else None
sello((.17, -.03, 0), 20)
cuaderno((.38, .2, 0), -12, '#7a1f1a', None, .24, .19, .034); cuaderno((.38, .205, .034), -5, '#1d3557', None, .22, .175, .026); leo((.38, .21, .06), .105, -20, (-.55, -.3))
C.patio(-1.2, 7, 4); fondo('kloofendal_48d_partly_cloudy_puresky', .45, .7); sun(36, -38, 3.8, .6, (1, .88, .7)); area((1.2, -1.4, 1.6), (0, .1, .1), 1.4, 17, (1, .96, .9))
camera((.0, -1.3, .58), (-.01, .13, .16), 38, 5, (-.05, .08, .1)); EXP = .1
