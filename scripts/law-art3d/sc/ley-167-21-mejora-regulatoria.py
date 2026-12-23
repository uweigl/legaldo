from x_c import *
mesa(2.4, .7, 'wood_table_large', '#ffe8cc', 1.2); tablas(1.3, '#f2a99b', -2.8, 2.8, -.8, 2.8, win=((.5, .56, .95, .9, '#2f7f86'),))
r = random.Random(5); z = 0
def pila(x, y, n, s=3, dx=0):
    q = random.Random(s); z = 0
    for i in range(n):
        k = q.random(); u = i / n; X = x + dx * u ** 1.6 + q.uniform(-.009, .009); Y = y + q.uniform(-.009, .009); a = q.uniform(-.13, .13)
        if k < .16: h = q.uniform(.006, .012); box((.235, .315, h), (X, Y, z + h / 2), paper('fd%d' % int(k * 40), ('#d8b26a', '#86a8a0', '#d99a7a', '#c9c08a', '#9ab0c8', '#d8b26a', '#86a8a0')[int(k * 40)]), (0, 0, a), .001); z += h
        else: h = q.uniform(.0025, .007); box((.216, .28, h), (X, Y, z + h / 2), paper('ph%d' % (i % 4), ('#f6f0e2', '#ebe1ca', '#fcf9f1', '#f0e8d6')[i % 4]), (0, 0, a), .0008); z += h
    return X, Y, z
A = pila(-.42, .08, 58, 3, .03); B = pila(-.14, .14, 38, 8, -.015); C = pila(-.66, .16, 74, 12, .02)
cinta = col('cinta3', '#a3261c', .6); 
P = hoja(900, 1200, [('SOLICITUD', .12, 'serifb', .085, '#1f4f63'), ('Un solo papel', .2, 'serifi', .055, '#a3261c')], 3, y0=.27, y1=.7, rows=5, firma_=True, sello=(.74, .84, .14, '#2a7a4a'), seed=4)
sheet(P, .24, .32, (.28, -.06, .001), (0, 0, -9), .03); sello((.47, .02, 0), 24, 1.15)
leo((B[0], B[1], B[2]), .073, 36, (.4, -.65))
patio(-1, 6, 3.6); fondo('kloofendal_48d_partly_cloudy_puresky', .4, .65); sun(31, -40, 4.2, .6, (1, .87, .66)); area((1.2, -1.4, 1.6), (0, .1, .1), 1.4, 12); hojas_sombra((.2, 1.2, .5), 31, -40, 5, 1.3, 9, 2)
camera((.06, -1.3, .56), (-.03, .1, .2), 37, 3.5, (0, .0, .15)); EXP = .1
