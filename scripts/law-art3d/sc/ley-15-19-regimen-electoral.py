from x_d import *
# a storeroom shelf: the old ballot box, put away
wd = tex('old_planks_02', 1.1, '2k', tint='#d9b88e'); rw = tex('rough_wood', .9, '2k', tint='#b98f68')
for z in (0, .62): box((3.2, .5, .035), (0, .1, z - .018), wd, bev=.006)
for x in (-1.0, 1.0): box((.06, .5, 2.4), (x, .1, .1), rw, bev=.006)
box((4, .1, 3), (0, .62, .3), tex('distressed_painted_planks', 1.8, '2k', tint='#8fd6cc'), bev=0)
# wooden ballot box with slot, brass hasp, faded word
bx = wood('urna-v', '#3a2010', '#75471f', '#a3733f', .5, 0, 1.3, .1)
def urna():
    w, d, h = .4, .3, .34
    for q in (-1, 1): box((w, .018, h), (0, q * (d / 2 - .009), h / 2), bx, bev=.003); box((.018, d - .036, h), (q * (w / 2 - .009), 0, h / 2), bx, bev=.003)
    for q in (-1, 1): box((w + .024, d / 2 - .002, .02), (0, q * (d / 4 + .006), h + .01), bx, bev=.004); box((w / 2 - .08, .02, .02), (q * (w / 4 + .046), 0, h + .01), bx, bev=.002)
    box((w - .03, d - .03, .01), (0, 0, .03), plain('negro', '#0c0c0e', .2), bev=0); br = plain('laton-v', '#8a6a34', .45, .9)
    for x in (-1, 1):
        for z in (.03, h - .03): box((.05, .004, .04), (x * (w / 2 - .025), -d / 2 - .002, z), br, bev=.001)
    box((.03, .006, .07), (.0, -d / 2 - .003, h - .02), br, bev=.001); B.candado((0, -d / 2 - .02, h - .115), 0, s=.95)
    sheet(words(1200, 460, [('VOTOS', .5, 'serifb', .62, '#efe0b8')], '#7a2a20', '#efe0b8', '#d9b97c', 30), .27, .104, (0, -d / 2 - .0012, .135), (90, 0, 0), thick=.0004)
    sheet(words(500, 700, [('~', .15, 'x', .03, '#777', .5, 8)], '#e9dcb8', stain=12), .12, .16, (.0, 0, h + .045), (82, 0, 8), .02)
grp('urna', urna, (-.12, .02, 0), -10, 1.0)
ct = carton(); r = random.Random(3)
def caja(t, x, z, rot, w=.34, d=.3, h=.25, s=1):
    def f():
        box((w, d, h), (0, 0, h / 2), ct, bev=.005); box((w + .012, d + .012, .06), (0, 0, h - .024), carton('tapa-c', '#a87d4e'), bev=.004); sheet(words(900, 400, t, '#efe4c6', '#2b2118', '#7a5a3a', 10, int(x * 10)), .2, .09, (0, -d / 2 - .001, h * .42), (90, 0, 0), thick=.0004)
    grp('caja', f, (x, .12, z), rot)
caja([('ELECCIONES', .34, 'sans', .24), ('archivo', .7, 'serifi', .22)], .72, 0, 9); caja([('BOLETAS', .5, 'sans', .3)], .75, .255, -5, h=.2, w=.32); caja([('ACTAS', .5, 'sans', .32)], -.74, 0, -6, h=.3); caja([('PADRÓN', .5, 'sans', .3)], -.55, .62, 4); caja([('ACTAS', .5, 'sans', .3)], .2, .62, -3)
for i in range(4): expediente(('LEY 15-19', 'MESAS', 'ACTAS', 'CENTROS')[3 - i], (-.73 + r.uniform(-.02, .02), .1, .302 + i * .036), r.uniform(-12, 12), .22, .3, .026, r.choice(('#c9a469', '#b98d5c')), seed=i, ribbon=plain('cinta-gris', '#8a6f4a', .7) if i == 3 else None)
leo((.29, -.03, 0), .108, -40, (-.4, .15))
sheet(words(900, 420, [('LEY DEROGADA', .5, 'sans', .24, '#9a2a22')], '#efe2bf', '#9a2a22', '#9a2a22', 8), .17, .08, (.06, -.135, .002), (0, 0, 12), .006)
C.ventana((0, -.05, .16), 24, -50, 8, dist=2.0, w=1.3, h=.95, gap=9, blade=0, col=(1, .8, .56)); ojo('storeroom', .45, .75); area((1.2, -1.5, .9), (0, 0, .15), .9, 20, (1, .92, .82))
camera((.16, -1.5, .34), (.02, .05, .235), 44, 3.2, (0, -.1, .2)); EXP = .65
