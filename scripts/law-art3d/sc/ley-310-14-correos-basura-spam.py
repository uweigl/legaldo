from x_b import *
# a mailbox stuffed with advertising nobody asked for, on a pink wall by the gate
wl = tex('red_plaster_weathered', 2, '2k', tint='#ffe6de'); box((9, .22, 1.35), (0, .3, .67), wl, bev=0); box((9.1, .34, .09), (0, .3, 1.39), tex('concrete_wall_008', 1.2, '2k', tint='#fff0dc'), bev=.012)
gm = paint('buz', '#2f7f73', .38, .35, 4, .1, '#8d5a36')
with grp((-.1, .0, .66), 0, s_=1.12):
    box((.44, .24, .012), (0, .06, 0), gm); box((.44, .012, .4), (0, .18, .2), gm); [box((.012, .24, .4), (s * .214, .06, .2), gm) for s in (-1, 1)]; box((.44, .012, .27), (0, -.06, .135), gm); box((.5, .3, .014), (0, .16, .56), gm, (.95, 0, 0))
    sheet(words(900, 260, [('CORREO', .5, 'sans', .62)], '#efe3c2', '#23423c', '#23423c'), .24, .07, (0, -.0668, .12), (90, 0, 0), thick=.001); lathe([(0, 0), (.009, 0), (.009, .004), (0, .004)], (0, -.066, .21), laton(), rot=(math.pi / 2, 0, 0))
    ads = [('¡OFERTA!', '#e23b2e', '#fff3a8'), ('GRATIS', '#f2b51d', '#8a1c14'), ('¡GANE YA!', '#2677c4', '#ffffff'), ('CRÉDITO', '#3f9a5c', '#ffffff'), ('PROMOCIÓN', '#e8742a', '#ffffff'), ('¡LLAME YA!', '#8d3a9a', '#ffe66a')]; r = random.Random(3)
    def ad(i): t, b, k = ads[i % 6]; return words(900, 640, [(t, .28, 'sans', .25, k), ('~', .56, 'x', .03, k, .5, 4)], b, k)
    for i in range(17): sheet(ad(i), .19, .135, (r.uniform(-.14, .14), .165 - i * .0125, r.uniform(.29, .4)), (90 + r.uniform(-16, 8), r.uniform(-24, 24), r.uniform(-8, 8)), r.uniform(.03, .09))
    for i, (x, y, z, a, c) in enumerate(((-.12, -.085, .29, 62, 12), (.1, -.09, .28, 58, -18), (.0, -.1, .27, 48, 4))): sheet(ad(i), .19, .135, (x, y, z), (a, c, c * .4), .1)
for i, (x, y, a, z) in enumerate(((.5, -.3, 20, .8), (-.55, -.25, -35, .55))): sheet(ad(i + 4), .19, .135, (x, y, z), (35 + a, a, a), .2)   # leaflets blowing away
leo((.42, .27, 1.436), .11, -24, (-.6, -.7))
ground(tex('concrete_pavement', 1.6, '2k', tint='#f0dcc4'), (30, 20), -9.5, 0); platano((-1.7, 1.7, 0), 1.15, 3); platano((1.9, 2.1, 0), 1.05, 6); casita((-2.4, 10, 0), 10, wall='#d8b04a', roof='#cfd3d3'); palma((3.2, 11, 0), 7.4, 1, 3, 4); tierra('leafy_grass', 1.6, '#a9c95c', (60, 40), 20.5, z=-.01)
hd('kloofendal_48d_partly_cloudy_puresky', .45, .55); sun(36, 46, 4.6, .6, (1, .87, .68))
camera((-.5, -2.15, 1.36), (.08, .05, 1.24), 40, 3.2, (-.08, -.06, 1.0)); EXP = .25
