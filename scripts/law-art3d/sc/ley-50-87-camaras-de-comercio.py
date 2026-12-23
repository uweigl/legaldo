from x_c import *
ground(tex('cobblestone_floor_04', 2.2, '2k', tint='#f0e2cf'), (40, 30), 10, .01); box((14, 2.6, .16), (0, 4.4, .08), tex('concrete_pavers', 1.6, '1k'), bev=.02)
wl = paint('fachada', '#f0c46a', .7, .45, .5, .25, '#e8dcc0'); wh = paint('mold', '#f7f1e2', .6, .35, 1, .15, '#b9a585'); gr = paint('verdep', '#2f7a63', .5, .4, 1, .12, '#8d7a58'); Y = 5.0; B = 1.9
arcada(6, B, 3.0, .68, 1.6, (.3, Y, .15), wl); box((11.6, .2, 3.2), (.3, Y + 2.4, 1.7), paint('fondoarc', '#d99a4a', .8, .4, .5), bev=0); box((11.6, 2.4, .1), (.3, Y + 1.2, 3.2), wh, bev=0)
box((11.6, .5, 3.0), (.3, Y + .2, 4.75), wl, bev=0); box((11.8, .7, .14), (.3, Y + .05, 3.2), wh, bev=.02); box((11.8, .9, .2), (.3, Y, 6.2), wh, bev=.03)
for i in range(6):
    x = .3 + (i - 2.5) * B; box((1.1, .1, 2.0), (x, Y - .06, 4.55), wh); [persiana(.48, 1.86, (x + s * .245, Y - .12, 4.55), gr, 0, 35) for s in (-1, 1)]; persiana(.9, 2.1, (x, Y + 2.25, 1.25), gr, 0, 30)
for k in range(7): x = .3 + (k - 3) * B; box((.34, .12, 3.0), (x, Y - .05, 1.65), wl, bev=.01); box((.42, .18, .1), (x, Y - .06, 1.72), wh, bev=.02)
box((11.6, .05, .05), (.3, Y - .75, 4.2), wh); [lathe([(.018, 0), (.026, .3), (.014, .5), (.018, .9)], (-5.4 + i * .19, Y - .75, 3.28), wh, 8) for i in range(61)]; box((11.6, .8, .08), (.3, Y - .42, 3.25), wh)
sign('CÁMARA DE COMERCIO Y PRODUCCIÓN', 5.4, .42, (.0, Y - .9, 2.92), 0, '#1f4f63', '#f7f1e0', 'serifb', None, .6)
saco((-.62, .25, 0), 10, .5, .66, .34, ['CACAO'], seed=1); saco((-1.12, .5, 0), 20, .5, .6, .34, ['CAFÉ'], seed=2); saco((-.98, -.22, 0), 24, .42, .4, .34, None, col('grano', '#4a2411', .32), seed=3)
def caja(fr, n=5, s=.05, mm=(1, 1, 1.2)):
    def f():
        m = tex('wood_planks', .8, '1k', tint='#f0d2a4'); [box((.56, .014, .075), (0, q * .19, z), m, bev=.002) for q in (-1, 1) for z in (.05, .145, .24)]; [box((.014, .38, .075), (q * .275, 0, z), m, bev=.002) for q in (-1, 1) for z in (.05, .145, .24)]; box((.56, .38, .012), (0, 0, .012), m); [box((.03, .03, .285), (a * .26, b * .17, .143), m) for a in (-1, 1) for b in (-1, 1)]
        r = random.Random(4); [ball(s, (r.uniform(-.21, .21), r.uniform(-.13, .13), .2 + r.uniform(0, .07)), fr, mm, (r.uniform(-.8, .8), r.uniform(1, 2), r.uniform(0, 3)), 3) for _ in range(46)]
    return f
q = NT('aguac'); q.l(q.ramp(q.noise(q.map(), 30, 8), [(.3, '#35561f'), (.7, '#7d9c3c')]), q.b.inputs['Base Color']); q.set(Roughness=.38); q.bump(q.noise(q.map(), 60, 4), .3, .002)
grp(caja(q.mat), (.62, -.05, 0), -8); grp(caja(q.mat, s=.044, mm=(1, 1, 1)), (.66, .38, 0), 6); [pon('bananas', (.62, .36, .27), 40, 1.15)] if False else None
pon('wooden_crate_01', (.02, .22, 0), 8, .85); leo((.02, .2, .29), .125, -22, (-.4, .05))
flamboyan((7.6, 8, 0), 6, 7, 3); palma((-6.6, 11, 0), 10, 1, 3)
fondo('kloofendal_48d_partly_cloudy_puresky', .45, .7); sun(30, 48, 4.4, .6, (1, .84, .62))
camera((-.25, -3.0, .95), (.0, 1.0, 1.02), 32, 4.5, (0, .0, .45)); EXP = .05
