from x_d import *
# a fruit seller's stall on the pavement: the cash box, the receipts on their spike, the fruit
tb = tex('distressed_painted_planks', 1.2, '2k', tint='#5fb6d6'); 
for k in range(6): box((2.2, .128, .028), (0, -.24 + k * .132, -.014), tb, (0, 0, random.uniform(-.003, .003)), .004)
box((2.2, .025, .16), (0, -.3, -.1), tb, bev=.004)
# fruit crates behind and beside
A_ = plantas('food_avocado_01'); Li = plantas('food_lime_01'); r = random.Random(4)
def monton(P, x, y, w, d, n, s, z=.0, cols=None):
    for k in range(n): e = P(k); e.scale = [s * r.uniform(.9, 1.1)] * 3; q = k / n; e.location = (x + r.uniform(-w, w) * (1 - q * .5), y + r.uniform(-d, d) * (1 - q * .5), z + q * .11); e.rotation_euler = (r.uniform(.6, 1.8), r.uniform(-.6, .6), r.uniform(0, 6.3))
def guacal(x, y, rot, w=.46, d=.32, h=.14):
    def f():
        m = tex('rough_wood', .5, '1k', tint='#e3c08e')
        for z in (.03, .085): [box((w, .008, .045), (0, s * d / 2, z), m, bev=.001) for s in (-1, 1)]; [box((.008, d, .045), (s * w / 2, 0, z), m, bev=.001) for s in (-1, 1)]
        for a in (-1, 1):
            for b in (-1, 1): box((.022, .022, h), (a * (w / 2 - .015), b * (d / 2 - .015), h / 2), m, bev=.001)
        for k in range(5): box((w, .05, .006), (0, -d / 2 + .035 + k * (d - .07) / 4, .005), m, bev=0)
    return grp('guacal', f, (x, y, 0), rot)
guacal(-.62, .3, 8); guacal(.68, .36, -10); guacal(.12, .47, 3, .5, .3)
for k in range(17): A.mango((-.62 + r.uniform(-.16, .16), .3 + r.uniform(-.1, .1), .07 + .045 * (k // 7) + .01), (r.uniform(-.5, .5), r.uniform(-.5, .5), r.uniform(0, 6)), 1, k)
monton(A_, .68, .36, .15, .09, 16, 1.0, .06); monton(Li, .12, .47, .18, .08, 34, 1.15, .05)
posa('bananas', (.42, .16, 0), 200, (0, 0), 1.0) if 0 else None
# green steel cash box, open, with its coins
gb = plain('caja-v', '#1f6a4a', .32, .3, Coat_Weight=.5); ng = plain('charola', '#1b1d1f', .55)
def caja():
    w, d, h = .27, .19, .075
    for s in (-1, 1): box((w, .004, h), (0, s * d / 2, h / 2), gb, bev=.0015); box((.004, d, h), (s * w / 2, 0, h / 2), gb, bev=.0015)
    box((w, d, .004), (0, 0, .002), gb, bev=0); box((w - .01, d - .01, .004), (0, 0, .045), ng, bev=0)
    for x in (-.065, 0, .065): box((.004, d - .012, .03), (x, 0, .058), ng, bev=.001)
    box((w - .012, .004, .03), (0, .02, .058), ng, bev=.001); t = grp('tapa', lambda: (box((w + .004, .004, d), (0, 0, d / 2), gb, bev=.0015), [box((w + .004, .022, .004), (0, -.01, z), gb, bev=.001) for z in (.002, d)], [box((.004, .022, d), (q * w / 2, -.01, d / 2), gb, bev=.001) for q in (-1, 1)])); t.location = (0, d / 2 + .002, h); t.rotation_euler = (math.radians(-14), 0, 0)
    q = random.Random(1)
    for i, x in enumerate((-.1, -.033, .033, .1)):
        for k in range(26): A.moneda((x + q.uniform(-.018, .018), -.04 + q.uniform(-.03, .03), .049 + .0012 * k * .6), (q.uniform(-.35, .35), q.uniform(-.35, .35), 0), .0125 if i % 2 else .011, '#c9a24a' if i % 2 else '#c3c6ca')
    box((.05, .006, .02), (0, -d / 2 - .003, h - .02), plain('cromo', '#d8dadd', .15, 1), bev=.002); lathe([(0, 0), (.007, 0), (.007, .002), (0, .003)], (0, -d / 2 - .006, h - .02), plain('laton2', '#c39a4a', .25, 1), 24, (math.pi / 2, 0, 0))
grp('caja', caja, (-.2, .04, 0), 12, 1.15)
# receipts on the spike
def pincho():
    lathe([(0, 0), (.045, 0), (.045, .012), (.04, .016), (0, .016)], (0, 0, 0), wood('base-p', '#3a1a0c', '#7a4220', '#a9683a'), 48); lathe([(.0018, .01), (.0016, .15), (.0, .165)], (0, 0, 0), plain('cromo', '#d8dadd', .15, 1), 12)
    for k in range(13): sheet(words(420, 700, [('FACTURA', .08, 'sans', .08), ('~', .2, 'x', .016, '#555', .5, 9), ('ITBIS', .72, 'sans', .06, None, .3), ('TOTAL', .82, 'sans', .075, None, .32)], ('#fdfcf6', '#f8f1da', '#f9e4dc')[k % 3], '#2b2b2b'), .078, .13, (r.uniform(-.006, .006), r.uniform(-.008, .008), .022 + k * .0075), (r.uniform(-4, 4), r.uniform(-4, 4), r.uniform(-34, 34)), .06, n=14)
grp('pincho', pincho, (.105, -.05, 0), 0, 1.15)
sheet(words(620, 1100, [('FACTURA', .08, 'sans', .075), ('~', .18, 'x', .012, '#555', .5, 6), ('Subtotal', .5, 'sans', .05, None, .28), ('ITBIS', .59, 'sans', .06, '#b3221f', .24), ('TOTAL', .7, 'sans', .075, None, .28), ('¡Gracias!', .9, 'serifi', .07)], '#fdfcf6', '#262626'), .11, .195, (.29, -.13, .002), (0, 0, -14), .05)
calculadora((-.0, -.2, 0), 9, '18', 1.05); [A.moneda((x, yy, .001), col=c) for x, yy, c in ((.17, -.2, '#c9a24a'), (.195, -.185, '#c3c6ca'), (.19, -.215, '#c9a24a'))]
leo((.4, .1, 0), .115, -34, (-.4, -.35))
# the street
ojo('amphitheatre_zanzibar_fort', .33, .95, 1.0); sun(36, 46, 4.2, .6, (1, .87, .7))
palma((1.6, 9, -1.0), 6.5, 1, 4, 3); platano((-2.4, 6, -1.0), 1.1, 5)
al = 0
w = casita((-1.8, 9.5, -1.0), 14, wall='#f0a35c', trim='#fbf3df', shut='#2f8f9a', door='#2f8f9a')
camera((.05, -1.32, .5), (.03, .1, .13), 40, 3.2, (0, .0, .08)); EXP = .1
