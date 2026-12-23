from x_c import *
def palmita(d, x, y, s, c):
    d.line([(x, y + s), (x + s * .1, y + s * .3), (x + s * .05, y)], fill=c, width=max(2, int(s * .1)))
    for a in (-2.9, -2.35, -1.75, -1.1, -.5, -.05): d.line([(x + s * .05, y), (x + s * .05 + math.cos(a) * s * .4, y + math.sin(a) * s * .42 - s * .03), (x + s * .05 + math.cos(a) * s * .72, y + math.sin(a) * s * .35 + s * .16)], fill=c, width=max(2, int(s * .075)), joint='curve')
def etq(bg='#f7efd9', c='#1f5f4f', t='DULCE DE COCO'):
    im = Image.open(words(1200, 620, [('DULCE', .62, 'serifb', .13, c), ('DE COCO', .77, 'serifb', .13, c), ('Marca registrada', .91, 'serifi', .07, '#a3422a')], bg, c, c)); d = ImageDraw.Draw(im); d.ellipse((490, 45, 710, 265), outline=c, width=9); palmita(d, 592, 105, 115, c); im.save(guarda(im)); return guarda(im)
E1 = etq(); wd = tex('wood_planks', 1.1, '2k', tint='#ffe6c4'); r = random.Random(4)
box((2.2, .5, .045), (0, .02, -.022), wd, bev=.006); box((2.2, .02, .6), (0, -.21, -.34), paint('frente', '#e2683c', .5, .45, 1.4, .15, '#cbbd9f'), bev=.004)
box((2.2, .2, .03), (0, .3, .27), wd, bev=.005); [box((.05, .05, 2), (x, .36, .3), paint('poste', '#2f7f86', .5, .4, 1), bev=.005) for x in (-.92, .92)]; [box((.04, .16, .27), (x, .3, .13), wd, bev=.004) for x in (-.6, .1, .8)]
F = [('#c23a22', '#e8d3a0'), ('#c23a22', '#b9682a'), ('#d99a2b', '#7a3418')]
for i in range(8): (.02 < abs(-.78 + i * .125 - .5) ) and frasco((-.82 + i * .125, .29, .285), .05, .14, *[(F[k][0]) for k in (i // 3 % 3,)], F[i // 3 % 3][1], .92, E1, rot=r.uniform(-14, 14))
for x, y, a, k in ((-.36, -.03, 10, 0), (-.22, .08, -12, 0), (-.5, .1, 4, 1), (.52, .1, -10, 2), (.66, .0, 14, 1)): frasco((x, y, 0), .056, .155, F[k][0], F[k][1], .92, E1, rot=a)
im = Image.open(words(1400, 620, [('DULCES CRIOLLOS', .72, 'serifb', .2, '#fff4d8')], '#1f5f4f', '#fff4d8', '#e9b84a')); d = ImageDraw.Draw(im); palmita(d, 690, 80, 190, '#e9b84a'); 
def let(): box((.56, .02, .25), (0, .011, 0), paint('tab_', '#5a3418', .6), bev=.004); sheet(guarda(im), .55, .2436, (0, 0, 0), (90, 0, 0), n=2, thick=.001)
grp(let, (.34, .33, .52), -3); 
def coc(): [coco((x, y, z), 1.05, False, a) for x, y, z, a in ((0, 0, 0, 0), (.17, .05, 0, 60), (.08, .02, .13, 140))]
grp(coc, (.13, -.0, 0), 20) if False else coco((.24, .03, 0), 1.0, False)
leo((-.02, .06, 0), .072, -36, (-.45, -.25)); solo = zinc(3, 1.3, (0, .1, 1.05), (rad(12), 0, 0), tint='#f0e0d0')
patio(-.8, 5, 4.5, False); fondo('sunny_rose_garden', .8, .7); sun(24, -38, 4.4, .6, (1, .84, .6))
debajo(.8, casita, (-3.4, 9, 0), 18, 5.5, 4, 2.6, '#7cc3bd', gallery=1.5)
camera((.16, -1.3, .36), (.0, .1, .235), 38, 3.5, (-.1, -.03, .1)); EXP = .1
