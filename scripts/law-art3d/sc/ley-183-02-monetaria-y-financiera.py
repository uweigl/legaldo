from x_e import *
# an old bank hall: marble counter, savings book and stacked coins, the round vault door ajar behind
tabla(tex('marble_01', 4.5, '2k', tint='#f1ebe0', rough=.16), 2.2, .8, .05, y=.08, bev=.012)
lib = words(800, 1130, [('LIBRETA', .2, 'serifb', .085), ('DE AHORROS', .3, 'serifb', .07), ('Titular', .62, 'serifi', .04), ('Altagracia', .7, 'serifi', .055)], '#174a3c', '#e2c67c', '#e2c67c')
def lb(): box((.115, .165, .006), (0, 0, .003), paper('lbp'), bev=.001); box((.118, .168, .001), (0, 0, .0066), leather('lbt', '#174a3c'), bev=.0004); sheet(lib, .117, .167, (0, 0, .0075), rough=.45, n=2, thick=.0001)
grupo(lb, (-.07, -.08, 0), -14); r = random.Random(6)
for i, (x, y, n, c) in enumerate(((.12, .0, 17, '#c9a24a'), (.155, -.045, 11, '#b9bcc0'), (.165, .012, 24, '#c9a24a'), (.2, -.03, 6, '#c9a24a'), (.205, .035, 14, '#b9bcc0'), (.11, -.075, 4, '#b08a3c'))): monedas(x, y, 0, n, i, c, .0145)
for i in range(7): moneda((r.uniform(.03, .28), r.uniform(-.19, -.1), 0), (0, 0, 0), .0145, r.choice(('#c9a24a', '#b9bcc0')))
moneda((.262, -.045, .0125), (72, 0, 30), .0145)
boli((-.19, -.12, 0), 80, '#22262c'); llavero((.36, -.06, 0), 160, 2, s=1.3)
leo((-.08, .17, 0), .085, 22, (.3, -.45))
def bv(x, y, z):
    st = plain('acero2', '#8b9096', .3, .95); br = plain('bronce', '#b8893a', .22, 1); dk = tex('metal_plate', .8, '1k', tint='#9aa0a6')
    def f():
        lathe([(0, 0), (.98, 0), (1.0, .02), (1.0, .1), (.95, .13), (.88, .13), (.86, .11), (.55, .11), (.53, .14), (.3, .15), (0, .15)], (0, 0, 0), dk, 128)
        for i in range(16): a = i * math.pi / 8; cyl(.035, .03, (.72 * math.cos(a), .72 * math.sin(a), .11), br, bev=.008)
        for i in range(8): a = i * math.pi / 4 + .2; tubo([(0, 0, .22), (.33 * math.cos(a), .33 * math.sin(a), .22)], .016, br); ball(.03, (.35 * math.cos(a), .35 * math.sin(a), .22), br)
        torus(.24, .018, (0, 0, .22), br); cyl(.06, .13, (0, 0, .13), br, bev=.015)
        for i in range(12): a = i * math.pi / 6; cyl(.04, .1, (1.03 * math.cos(a) - .0, 1.03 * math.sin(a), .06), st, (0, 90, math.degrees(a)))
    e = grupo(f); e.rotation_euler = (R_(90), 0, R_(16)); e.location = (x, y, z); return e
def g():
    box((9, 7, .1), (0, 3, -.05), tex('marble_tiles', 2.2, '2k', rough=.2), bev=0); w = tex('beige_wall_001', 2.5, '2k', tint='#e9dcc0'); muro(w, 9, 3.6, 4.3, th=.3, holes=((-2.45, .8, 0, 0),)); bv(-.35, 4.05, 1.4); torus(1.13, .1, (-.35, 4.24, 1.4), plain('acero2', '#8b9096', .3, .95), (90, 0, 0))
    z = tex('dark_paneled_wood', 1.6, '2k')
    for x in (-3.2, -1.9, 1.3): box((.42, .3, 3.6), (x, 4.1, 1.8), z, bev=.02)
    model('potted_plant_01', (-2.6, 3.4, 0), 0, 1.15)
debajo(1.02, g)
br = plain('bronce', '#b8893a', .22, 1)
for x in (.52, .6, .68, .76): cyl(.006, .5, (x, .3, 0), br)
cyl(.012, .5, (.46, .3, 0), br); box((.6, .02, .03), (.72, .3, .49), br, bev=.006); cyl(.012, .5, (-.62, .3, 0), br)
for x in (-.7, -.78, -.86): cyl(.006, .5, (x, .3, 0), br)
box((.6, .02, .03), (-.9, .3, .49), br, bev=.006); letrero([('CAJA', .52, .56, '#e2c67c')], .2, .075, (.62, .28, .3), 0, '#173028', frame='#e2c67c', kind='serifb')
fondo2('bank_vault', .5, .5, .5); area((-1.6, .3, 1.5), (0, 0, .05), .5, 45, (1, .86, .66)); area((1.2, -1.2, 1.2), (0, .1, .1), .9, 9, (.86, .92, 1)); area((.2, 2.2, 1.9), (.9, 4, .2), 1, 170, (1, .84, .6))
camera((.42, -.7, .17), (.05, .1, .115), 40, 3.2, (.13, -.02, .03)); EXP = .3
