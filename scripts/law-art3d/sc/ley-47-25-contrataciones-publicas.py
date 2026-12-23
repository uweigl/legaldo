from x_d import *
# school yard: the State buys desks, books, rice; the sealed offers are in the box
pl = paint('muro-e', '#f6e3b0', .6, .5, 1, .1, '#fff6dc'); y = 1.6; box((9, .14, 3), (0, y, 1.5), pl, bev=0); box((9, .03, 1.0), (0, y - .085, .5), paint('zoc-e', '#2f6fae', .5, .35), bev=.004)
tr = paint('marco', '#2f6fae', .5, .35); sh = paint('per-e', '#fbf6e6', .5, .35)
for x in (-1.75, 1.95): [box((.08, .1, 1.2), (x + s * .62, y - .09, 1.68), tr) for s in (-1, 1)]; [box((1.34, .1, .08), (x, y - .09, z), tr) for z in (1.08, 2.28)]; [persiana(.58, 1.12, (x + s * .3, y - .1, 1.68), sh) for s in (-1, 1)]
box((9, 5, .06), (0, -.6, -.03), tex('concrete_floor_worn_02', 2, '2k', tint='#efe4d2'), bev=0)
sign('ESCUELA', 1.2, .28, (.1, y - .1, 1.6), 0, '#fbf6e6', '#2f6fae', 'serifb', '#2f6fae', .66)
# new desks, one with the box on it
ds = size(model('SchoolDesk_01', (0, 0, -9))); print('DESK', ds); H = ds[2][1] + 9
model('SchoolDesk_01', (-.1, .2, 0), 176); model('SchoolDesk_01', (1.15, .75, 0), 168); model('SchoolDesk_01', (1.2, .78, H), 172, 1) if 0 else None; model('SchoolChair_01', (1.72, .25, 0), 200); model('SchoolChair_01', (1.72, .25, .09), 201); model('SchoolChair_01', (1.72, .25, .18), 199)
gb = plain('urna-m', '#3f78a8', .3, .35, Coat_Weight=.4)
def urna():
    box((.34, .25, .24), (0, 0, .12), gb, bev=.008); box((.35, .26, .02), (0, 0, .25), gb, bev=.006); box((.2, .014, .003), (0, -.02, .2605), plain('negro', '#0c0c0e', .2), bev=0); sheet(words(1200, 520, [('OFERTAS', .5, 'sans', .5, '#ffffff')], '#1d4a74', '#fff', '#ffffff'), .25, .108, (0, -.1256, .115), (90, 0, 0), thick=.0003)
    box((.03, .006, .05), (0, -.128, .235), plain('cromo', '#d8dadd', .15, 1), bev=.002); B.candado((0, -.143, .165), 0, s=.75); grp('s', lambda: sobre((0, 0, 0), (('PROPUESTA', .4, 'sans', .11),), 0, .19, .13, lacre='#a51d24'), (0, -.02, .315)).rotation_euler = (math.radians(80), 0, math.radians(4))
grp('urna', urna, (-.13, .24, H), 8)
sobre((.18, .05, H + .001), (), -24, .2, .14, lacre='#a51d24', seed=3)
# deliveries: books, rice, a crate of oranges
for i in range(7): book(('LECTURA', 'MATEMÁTICA', 'CIENCIAS')[i % 3], (-1.12 + random.uniform(-.01, .01), -.0, .3 + i * .034), random.uniform(-9, 9), .21, .28, .032, ('#c8452f', '#2f8f6a', '#e0a21c')[i % 3], gold='#fff6dc')
box((.6, .42, .3), (-1.12, .02, .15), carton(), (0, 0, .08), .005); sheet(words(900, 420, [('LIBROS', .5, 'sans', .5)], '#f3ead2', '#2b2118'), .26, .12, (-1.1, -.194, .16), (90, 0, 4.6), thick=.0004)
saco((.78, -.1, 0), ['ARROZ'], -8, .42, .64, .26, '#f6ead0', '#1d4a74', 4); saco((1.17, .06, 0), ['FRIJOLES' if 0 else 'MAÍZ'], -12, .42, .6, .26, '#f6ead0', '#7a2b1c', 9)
leo((-.98, -.0, .3 + 7 * .034), .125, 40, (.35, -.1))
C.hojas_sombra((0, 1.4, 1.8), 36, 40, 6, 1.4, 6, 4); sun(36, 40, 4.4, .6, (1, .87, .68)); ojo('kloofendal_48d_partly_cloudy_puresky', .4, .8)
camera((.2, -2.95, 1.3), (.02, .3, .86), 37, 4, (-.13, .1, .85)); EXP = .25
