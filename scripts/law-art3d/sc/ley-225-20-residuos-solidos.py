from x_e import *
# a clean street corner: three bins, sorted bottles and cardboard, a morning sweep
W = tex('painted_plaster_wall', 2.6, '2k', tint='#ffb9a0')
box((9, .2, 3.4), (0, 1.35, 1.7), W, bev=0); box((9, .24, .5), (0, 1.33, .25), paint('zoc', '#c9b48d', .7, .5, 1, .2, '#8d7a5a'), bev=.01)
box((9, 2.6, .16), (0, .1, -.08), tex('concrete_pavement', 2.2, '2k'), bev=.02); box((9, .16, .17), (0, -1.28, -.085), tex('concrete_floor_worn_001', 1.4, '2k'), bev=.02)
box((14, 8, .05), (0, -5.3, -.17), tex('asphalt_02', 2.6, '2k'), bev=0)
def bin_(x, y, col, name, r=0, tapa=0):
    m = paint('bin' + col, col, .45, .35, 2.2, .12, '#8a8272'); dk = plain('goma2', '#17181a', .6)
    def f():
        v = []; b, t, h = (.2, .22), (.27, .31), .84
        def ring(q, z, rr=.045):
            P = []
            for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
                for k in range(6): a = R_(a0 + k * 18); P.append((sx * (q[0] - rr) + rr * math.cos(a), sy * (q[1] - rr) + rr * math.sin(a), z))
            return P
        L = [ring(b, .07), ring((.262, .3), h - .05), ring((.262, .3), h - .05), ring((.285, .325), h - .045), ring((.29, .33), h)]; n = 24; v = sum(L, []); fs = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(4) for i in range(n)] + [tuple(range(n))[::-1]]
        bevel(mesh('bin', v, fs, m), .004); lid = grupo(lambda: [box((.6, .7, .035), (0, -.33, 0), m, bev=.015), box((.5, .56, .03), (0, -.33, .02), m, bev=.014), box((.3, .03, .03), (0, -.69, -.005), m, bev=.01)], (0, .33, h + .018)); lid.rotation_euler = (R_(tapa), 0, 0)
        cyl(.012, .5, (-.25, .37, h - .02), dk, (0, 90, 0))
        for s in (-1, 1): cyl(.1, .05, (s * .27 - .025, .25, .1), dk, (0, 90, 0), bev=.012); cyl(.05, .054, (s * .27 - .027, .25, .1), m, (0, 90, 0))
        for s in (-.13, 0, .13): box((.012, .01, .5), (s, -.262, .42), m, (R_(-5.3), 0, 0), .003) if False else None
        sheet(words(800, 420, [(name, .5, 'sans', .3 if len(name) < 8 else .24)], '#f4f1e6', '#1f2a30', '#1f2a30'), .36, .19, (0, -.2745, .52), (96.3, 0, 0), rough=.5, n=2)
    return grupo(f, (x, y, 0), r)
bin_(-.72, .72, '#2f6d3a', 'ORGÁNICO', 3); bin_(.02, .76, '#c79a1c', 'PLÁSTICO', -2, -0); bin_(.76, .7, '#24568f', 'PAPEL', 4, -68); model('cardboard_box_01', (.78, .72, .62), 24, .62, tilt=(28, 12)); model('cardboard_box_01', (.72, .86, .6), 80, .5, tilt=(-30, 40))
model('plastic_crate_02', (1.42, .5, 0), 12, .95); r = random.Random(4)
for i in range(7): b = model('wine_bottles_01', (0, 0, -9)) if False else None
model('cardboard_box_01', (1.45, .95, 0), -8, 1)
model('plastic_bottle_gallon', (1.33, .45, .03), 30); model('plastic_bottle_gallon', (1.53, .5, .03), 100); model('plastic_bottle_gallon', (1.42, .58, .03), 200)
model('wooden_broom', (-1.25, 1.1, 0), 10)
leo((.0, .62, .895), .11, -6, (.1, -.1)); model('potted_plant_02', (-1.62, .8, 0), 40, .9)
sh = paint('per', '#3d8f8a', .5, .45, 1.6, .15, '#c9bb98'); persiana(1.0, 1.25, (-.62, 1.2, 1.78), sh); [box(q, w, sh) for q, w in (((.1, .1, 1.45), (-1.17, 1.22, 1.78)), ((.1, .1, 1.45), (-.07, 1.22, 1.78)), ((1.2, .1, .1), (-.62, 1.22, 2.45)), ((1.3, .16, .08), (-.62, 1.2, 1.1)))]
sky('kloofendal_48d_partly_cloudy_puresky', .3, 150); sun(30, 52, 6, .6, (1, .87, .68)); sombra_palma((-2.4, -2.2, 3.1), (0, 25, 40), 1.1); sombra_palma((-2.6, -2.4, 3.3), (0, 25, 80), 1.1, 5)
camera((-.5, -2.75, 1.2), (.14, .5, .8), 44, 4, (0, .4, .8)); EXP = -.1
