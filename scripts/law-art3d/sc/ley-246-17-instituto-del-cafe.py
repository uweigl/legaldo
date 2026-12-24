from x_a import *
from x_c import pon, granos, _sz
import x_c as C, x_d as X, x_b as B
# the coffee grower's bench on the hill: seedlings in their bags, a sack of parchment coffee, the grower's card
ground(tex('forest_leaves_02', 1.8, '2k', tint='#e6c8a0') if False else tex('brown_mud_leaves_01', 1.8, '2k', tint='#dcb894'), (90, 60), 26, .06)
wd = tex('weathered_brown_planks', .8, '2k', tint='#ecd0a8'); box((2.0, .66, .05), (0, .62, .56), wd, bev=.006); [box((.09, .09, .54), (x, y, .27), wd) for x in (-.86, .86) for y in (.4, .86)]
z = .585; hj = leafmat('hojacafe', '#17401a', '#3f7f34', .25); r = random.Random(7)
def hoja_(L=.11):
    v = []; f = []
    for i in range(13):
        t = i / 12; w = L * .22 * math.sin(math.pi * t ** .8) ** .9; zc = .16 * L * math.sin(math.pi * t) - .3 * L * t * t
        for s in (-1, -.5, 0, .5, 1): v.append((L * t, s * w, zc + .05 * L * abs(s) * math.sin(t * 22) * .5 + .12 * w * abs(s)))
    for i in range(12):
        for j in range(4): a = i * 5 + j; f.append((a, a + 5, a + 6, a + 1))
    return mesh('hoja', v, f, hj, (0, 0, -9), sm=True).data
HM = hoja_()
def mata(loc, h=.3, s=1, cer=False, seed=1):
    q = random.Random(seed)
    def g():
        cyl(.0035, h, (0, 0, 0), plain('tallo', '#5a4a2a', .8), seg=10); k = 0; zz = h * .28
        while zz < h * 1.02:
            for a in (0, 180): o = D.objects.new('hj', HM); bpy.context.scene.collection.objects.link(o); e = q.uniform(.8, 1.15) * (1.15 - .4 * zz / h) * (1.5 if cer else 1); o.scale = [e] * 3; o.location = (0, 0, zz); o.rotation_euler = (q.uniform(-.2, .2), -q.uniform(.1, .55), R_(a + k * 90 + q.uniform(-14, 14)))
            if cer: [ball(.0075, (.012 * math.cos(b), .012 * math.sin(b), zz + .004), plain('cereza', ('#c8201f', '#a8161a', '#e0782a')[b % 3], .25, Coat_Weight=.6), sub=2) for b in range(3)]
            zz += h * (.1 if cer else .15); k += 1
    return grupo(g, loc, q.uniform(0, 90), s)
bk = plain('funda246', '#17181a', .45); ti = plain('tierra246', '#3a2416', .95)
for i, (x, y) in enumerate(((-.8, .72), (-.63, .76), (-.72, .56), (-.55, .6))):
    lathe([(0, 0), (.045, 0), (.05, .01), (.053, .13), (.056, .15), (.05, .148), (.046, .13), (0, .13)], (x, y, z), bk, 40); lathe([(0, .132), (.048, .128)], (x, y, z), ti, 24); mata((x, y, z + .12), .24 + .03 * (i % 3), 1.0, False, i + 3)
C.saco((-.13, .7, z), 6, .36, .36, .26, 'CAFÉ', C.col('cafev', '#6f3f20', .4), '#1d0f06', seed=5, tinte='#fff0cc', luz=1.5)
def tarj(): sheet(words(1100, 640, [('CAFICULTOR', .3, 'sans', .2, '#ffffff'), ('REGISTRADO', .68, 'sans', .2, '#ffe39a')], '#1f6a45', '#ffffff', '#ffffff'), .3, .175, (0, 0, .0875), (90, 0, 0), thick=.003)
grupo(tarj, (-.4, .43, z), 8, 1, (-16, 0)); box((.12, .03, .016), (-.395, .465, z + .008), wd)
X.cafe((.17, .44, z), 30, s=1.05); granos(34, (-.12, .06, .38, .46), z, seed=6)
b = cajamadera((.52, .64, z), -8, .36, .28, .14, [('GRANO SELECTO', .5, .34)], '#e2c08c', False); leo((.52, .64, z + .162), .12, -20, (-.5, -.2))
# rows of coffee under shade trees
for k in range(46): x = r.uniform(-7, 7); y = 3.2 + k * .22; mata((x, y, 0), r.uniform(1.1, 1.6), 1, False, k) if False else None
for row in range(6):
    for c_ in range(-4, 5): mata((c_ * 1.25 + r.uniform(-.2, .2) + (row % 2) * .5, 3.0 + row * 1.5, 0), .34, r.uniform(3.6, 4.6), True, row * 9 + c_ + 5)
platano((-3.4, 7, 0), 1.5, 4); platano((3.8, 8, 0), 1.6, 7); platano((-6, 11, 0), 1.7, 9); platano((6.4, 12, 0), 1.7, 2)
mountains(420, 260, 3, far=.2, haze='#bccdc6'); mountains(1100, 640, 6, far=.45, haze='#cfd8da')
fondo('qwantani_morning_puresky', .5, .75); sun(30, -46, 4.6, .8, (1, .84, .6)); area((-.9, -1.6, 1.8), (0, .6, .7), 1.4, 20, (1, .95, .88))
camera((-.04, -1.3, 1.08), (-.04, .8, .79), 35, 5, (0, .55, .75)); EXP = .05
