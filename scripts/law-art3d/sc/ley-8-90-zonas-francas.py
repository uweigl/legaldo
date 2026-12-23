from x_b import *
# the loading dock of a free zone in Santiago, early: cartons for export on the hand truck, the open container, green hills
cc = tex('concrete_floor_01', 2, '2k', tint='#fff0dc'); box((9, 3.4, 1.1), (0, .4, -.55), cc, bev=.02); ye = paint('amar', '#eab71f', .55, .3, 3, .15, '#9a9488'); box((9, .12, .012), (0, 1.98, .003), ye, bev=.002)
C = [tex('container_side', 2.2, '2k', tint=c) for c in ('#ff7a4a', '#9fe0ff', '#fff3c0')]
def cont(x, y, z, r, m, op=False):
    with grp((x, y, z), r):
        for s in (-1, 1): box((.06, 6, 2.5), (s * 1.2, 3, 1.25), m, bev=0); box((.14, .14, 2.6), (s * 1.17, .0, 1.3), m, bev=.02)
        box((2.4, 6, .06), (0, 3, 2.56), m, bev=0); box((2.4, .16, .14), (0, 0, 2.55), m, bev=.02); box((2.4, 6, .12), (0, 3, .06), tex('wood_planks', 1.2, '2k', tint='#d0b090'), bev=0); box((2.4, .05, 2.5), (0, 5.9, 1.25), m, bev=0)
        for s in (-1, 1):
            if op:
                with grp((s * 1.2, -.02, .08), s * 62):
                    box((1.16, .05, 2.42), (s * .0 + s * .58 if s < 0 else .58, 0, 1.22), m, bev=.008); [lathe([(.016, .05), (.016, 2.4)], (s * k, -.05, 0), acero(), 16) for k in (.25, .62, .95)]; [box((.16, .04, .05), (s * k, -.07, .95), acero()) for k in (.25, .62, .95)]
            else: box((1.17, .05, 2.42), (s * .59, 0, 1.28), m, bev=.008); [lathe([(.016, .1), (.016, 2.46)], (s * k, -.05, 0), acero(), 16) for k in (.3, .7)]
cont(1.35, 2.3, -.05, 0, C[0], True); cont(-1.75, 3.6, -1.0, 4, C[1]); cont(-4.6, 3.9, -1.0, 2, C[2]); cont(-1.8, 3.7, 1.63, 3, C[2])
# cartons (own label), some on the hand truck, some inside
kr = tex('cardboard', 1, '1k') if False else paint('kraft', '#c9975e', .85, .12, 3, .08, '#a87a48'); lb = [words(1200, 760, [('HECHO EN', .24, 'sans', .17), ('REPÚBLICA', .5, 'sans', .2), ('DOMINICANA', .75, 'sans', .2)], '#f7f1e0', '#7a2018', '#7a2018')]
def caja(x, y, z, r=0, w=.52, d=.4, h=.36, l=True):
    with grp((x, y, z), r): box((w, d, h), (0, 0, h / 2), kr, bev=.005); box((w + .001, .05, .001), (0, 0, h + .0004), plain('cintak', '#d9b98a', .25), bev=0); box((.05, .001, .09), (0, -d / 2 - .0006, h - .045), plain('cintak', '#d9b98a', .25), bev=0); l and sheet(lb[0], w * .72, w * .455, (0, -d / 2 - .0014, h * .46), (90, 0, 0), thick=.0004)
r = random.Random(5)
for a in range(4):
    for b in range(5): caja(.55 + a * .54, 3.3 + r.uniform(-.03, .03), .07 + b * .365, r.uniform(-2, 2), l=b % 2 == a % 2)
h = model('hand_truck', (-.18, .52, 0), 180, 1.0); print('ST', size(h)); 
with grp((-.18, .2, .0), 6): caja(0, 0, .03, 0); caja(.01, .01, .395, -3); caja(-.01, 0, .76, 2, .44, .34, .3)
caja(.72, .12, 0, -14); pick('garden_gloves_01', 'garden', (.7, .1, .362), 30, 1)
leo((.0, .17, 1.065), .115, -18, (-.2, -.2)) if False else leo((.82, .16, .36), .125, -14, (-.5, .1))
with grp((0, 0, -1.1)): ground(tex('concrete_pavement_02', 2.4, '2k', tint='#ffe9d0'), (60, 40), 21, 0); palma((-7.4, 22, 0), 10, 1, 3, 3); palma((5.5, 26, 0), 11, 1, 8, -3); palma((-3.6, 30, 0), 12, 1, 5, 2)
monte(600, 250, 6, .45); hd('kloofendal_43d_clear_puresky', .4, .6); sun(26, 46, 5, .6, (1, .84, .62)); area((1.3, 1.5, 2.1), (1.3, 3.3, .8), .8, 30, (1, .92, .8))
camera((-.62, -2.55, 1.2), (.25, .4, .8), 37, 4, (0, 0, .6)); EXP = .25
