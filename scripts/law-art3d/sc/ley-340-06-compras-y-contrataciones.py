from x_d import *
# a retired filing cabinet: the old tenders, kept and dusty
gr = tex('green_metal_rust', 1.6, '2k', tint='#cfe0d0'); gr2 = paint('archivador', '#5f7a66', .45, .45, 3, .06, '#8a7a5c'); cr = plain('cromo', '#d8dadd', .15, 1)
W, Dp, H = .48, .62, .34; X = -.12
def gaveta(z, y=0, et='', full=False):
    def f():
        box((W - .02, .025, H - .015), (0, -Dp / 2, 0), gr2, bev=.006); box((W - .075, .006, H - .07), (0, -Dp / 2 - .014, 0), gr2, bev=.003)
        box((.12, .012, .055), (0, -Dp / 2 - .02, .07), cr, bev=.002); sheet(words(700, 300, [(et, .5, 'serifb', .3)], '#efe3c4', '#3a2a18', None, 14), .108, .044, (0, -Dp / 2 - .027, .07), (90, 0, 0), thick=.0003)
        tubo([(-.055, -Dp / 2 - .015, -.03), (-.05, -Dp / 2 - .05, -.035), (.05, -Dp / 2 - .05, -.035), (.055, -Dp / 2 - .015, -.03)], .006, cr)
        if full:
            for s in (-1, 1): box((.006, Dp - .03, H - .09), (s * (W / 2 - .025), .0, -.03), gr2, bev=.001)
            box((W - .05, Dp - .03, .006), (0, 0, -H / 2 + .02), gr2, bev=0); r = random.Random(4); y0 = -Dp / 2 + .05; k = 0
            while y0 < Dp / 2 - .02:
                c = r.choice(('#c9a469', '#d9bd86', '#b98d5c', '#cdb58a')); h = .27 + r.uniform(-.01, .012); tl = math.radians(r.uniform(-9, -3)); m = carton('leg' + c, c); o = box((W - .075, .0035, h), (r.uniform(-.004, .004), y0, -H / 2 + .03 + h / 2), m, (tl, 0, r.uniform(-.01, .01)), .001)
                if k % 2: box((W - .09, .002, h - .012), (r.uniform(-.006, .006), y0 + .003, -H / 2 + .035 + h / 2 + r.uniform(0, .006)), paper('viejo', '#e8dcbc'), (tl, 0, r.uniform(-.02, .02)), 0)
                tx = (-.13, 0, .13)[k % 3]; t = ('LICITACIÓN', 'OFERTAS', 'PLIEGO', 'CONTRATO', 'COMPRAS')[k % 5]; box((.12, .003, .035), (tx, y0 - math.sin(tl) * -0 + (h / 2 + .012) * math.sin(-tl) * 1, -H / 2 + .03 + h + .01), m, (tl, 0, 0), .001); sheet(words(600, 170, [(t, .5, 'sans', .56)], '#f3ead2', '#3a2a18', None, 3, k), .108, .029, (tx, y0 + (h / 2 + .012) * math.sin(-tl) - .0024, -H / 2 + .03 + h + .01), (90 + math.degrees(tl), 0, 0), thick=.0002); y0 += r.uniform(.026, .042); k += 1
    return grp('gav', f, (X, y, z))
for s in (-1, 1): box((.012, Dp, 4 * H + .05), (X + s * W / 2, .0, -2 * H + .0 + .02), gr2, bev=.003)
box((W + .012, Dp, .014), (X, 0, .055), gr2, bev=.004); box((W, .012, 4 * H), (X, Dp / 2, -2 * H + .03), gr2, bev=0)
gaveta(-H / 2 + .035, -.42, 'COMPRAS', True); gaveta(-1.5 * H + .03, 0, 'ACTAS'); gaveta(-2.5 * H + .03, 0, 'PAGOS'); gaveta(-3.5 * H + .03, 0, 'OTROS')
box((5, .1, 3.4), (0, .75, .2), tex('painted_plaster_wall', 2.2, '2k', tint='#bfe0d6'), bev=0); box((5, 4, .04), (0, -.6, -4 * H - .02), tex('old_wooden_floor_01' if 0 else 'floor_tiles_04', 1.6, '2k'), bev=0)
expediente('LEY 340-06', (X + .03, .1, .063), 9, t=.05, ribbon=plain('cinta-gris', '#8a6f4a', .7), seed=6, col='#b9935c', sub='derogada')
leo((.42, .22, -.12), .12, -34, (-.4, -.2))
# a second lower cabinet at the right with ledgers and a lamp-less dusty radio clock
box((.7, .46, -.12 + 1.36), (.54, .3, (-.12 - 1.36) / 2), wood('mueble', '#2c1408', '#5a2c14', '#8a4e28'), bev=.008); book('COMPRAS', (.74, .28, -.12), -12, .2, .28, .05, '#3f2a1a'); book('REGISTRO', (.73, .29, -.07), 8, .19, .27, .045, '#28402f')
model('mantel_clock_01', (0, 0, -9)) if 0 else None
C.ventana((0, -.1, .05), 33, -56, 7, dist=2.2, w=1.7, h=1.5, gap=.24, blade=.06, col=(1, .84, .62)); ojo('old_room', .2, .75); area((1.4, -1.6, 1.2), (0, 0, 0), 1.2, 30, (1, .95, .88))
camera((.4, -1.85, .6), (.13, -.1, -.03), 40, 3.2, (0, -.45, .0)); EXP = .35
