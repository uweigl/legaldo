from x_a import *
from x_c import pon, _sz
import x_c as C, x_b as B
# market day at the border: the awning, garlic and onions, folded clothes, and the licence pinned where everyone can read it
ground(tex('brown_mud_leaves_01', 1.8, '2k', tint='#f0d9b8'), (60, 40), 18, .04)
box((2.1, .8, .05), (0, .55, .72), tex('weathered_planks', .9, '1k'), bev=.005); [box((.07, .07, .72), (x, y, .36), tex('weathered_planks', .9, '1k')) for x in (-.98, .98) for y in (.22, .88)]
box((2.06, .02, .55), (0, .165, .46), paint('front216', '#2f8f7a', .6, .5, 1.6, .2), bev=.003)
for x in (-1.0, 1.0): cyl(.024, 1.9, (x, .98, 0), wood('palo216', '#5a3a1c', '#8a5e34', '#b0824e', .6, 2, 1)); cyl(.024, 1.5, (x, .1, 0), wood('palo216', '#5a3a1c', '#8a5e34', '#b0824e', .6, 2, 1)) if False else None
cm = C.franjas('toldo216', ['#e9a02a', '#fbf3df'], 5) if False else None
v = []; f = []; n = 48
for i in range(n + 1):
    for j in range(13): a, b = i / n, j / 12; v.append((-1.2 + 2.4 * a, 1.2 - 1.15 * b, 2.0 - .46 * b - .03 * math.sin(math.pi * a) * math.sin(math.pi * b)))
mts = [paint('tol%d' % k, c, .8, .05, 8, .1) for k, c in enumerate(('#d8432f', '#fbf3df'))]
for i in range(n):
    for j in range(12): q = i * 13 + j; f.append((q, q + 13, q + 14, q + 1))
o = mesh('toldo', v, f, mts[0], sm=True); o.data.materials.append(mts[1])
for p in o.data.polygons: p.material_index = (p.index // 12 // 4) % 2
o.modifiers.new('s', 'SOLIDIFY').thickness = .006
zt = .746
# garlic crate, onions, plantains, clothes
def cajon_(loc, rot, fn, w=.42, d=.32, h=.12):
    def g():
        m = tex('weathered_brown_planks', .7, '2k', tint='#e6c8a0'); box((w, d, .012), (0, 0, .006), m); [box((w, .014, h), (0, s * d / 2, h / 2), m, bev=.003) for s in (-1, 1)]; [box((.014, d, h), (s * w / 2, 0, h / 2), m, bev=.003) for s in (-1, 1)]; fn(w, d, h)
    grupo(g, loc, rot)
aj = plain('ajo216', '#f4ecdd', .5); am = lathe([(0, 0), (.012, .001), (.024, .008), (.027, .018), (.022, .029), (.01, .037), (.005, .046), (.0045, .058), (0, .059)], (0, 0, -9), aj, 24).data
def ajos(w, d, h):
    r = random.Random(3)
    for k in range(110): x, y = r.uniform(-w / 2 + .035, w / 2 - .035), r.uniform(-d / 2 + .035, d / 2 - .035); o = D.objects.new('ajo', am); bpy.context.scene.collection.objects.link(o); e = 1 - (2 * x / w) ** 2 * .6 - (2 * y / d) ** 2 * .6; o.location = (x, y, h - .035 + .045 * e * r.uniform(.3, 1)); o.rotation_euler = (r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(0, 6)); o.scale = [r.uniform(.9, 1.15)] * 3
cajon_((-.62, .42, zt), 6, ajos)
def ceb(w, d, h):
    r = random.Random(8); box((w - .03, d - .03, h * .5), (0, 0, h * .3), plain('fondo216', '#7a3a22', .9))
    for k in range(4):
        for j in range(3): model('yellow_onion', (-w / 2 + .07 + k * .093, -d / 2 + .07 + j * .088, h * .5 + r.uniform(0, .02)), r.uniform(0, 360), 1.05, tilt=(r.uniform(-20, 20), r.uniform(-20, 20)))
cajon_((-.14, .44, zt), -4, ceb, .42, .3)
B.tinte(B.pick('bananas', 'bunch', (-.36, .74, zt), 20, 1.5, (0, 0)), '#6f9a2c', 1, .4, .9, 1.0) if hasattr(B, 'tinte') else None
import x_d as X
for k, (c, s) in enumerate((('#2f6fa8', 1), ('#e9b22a', 2), ('#d8432f', 3))): X.prenda(c, (.28, .5, zt + k * .042), 4 - 5 * k, .32, .26, .042, s)
caja = cajamadera((.71, .5, zt), -6, .34, .28, .12, (), '#e2c08c', False); leo((.7, .5, zt + .142), .105, -22, (-.45, -.15))
sign(['MERCADO FRONTERIZO', 'Lunes y viernes'], 1.15, .26, (-.02, .96, 1.33), 0, '#fbf4e2', '#1d3557', 'sans', '#2f8f7a', .47)
L = words(1000, 800, [('LICENCIA', .3, 'sans', .19, '#b3151d'), ('Puesto 24', .66, 'sans', .17, '#1d3557')], '#fffbef', '#23201c', '#b3151d'); sheet(L, .36, .288, (.6, .152, .52), (90, 0, 0), .002)
for x, y, c, s in ((-3.2, 6.5, '#e9a02a', 1), (3.0, 7.5, '#2f8f86', 2)):
    box((2.4, 1.6, .04), (x, y, 2.0), paint('lona' + c, c, .8, .1), (R_(8), 0, 0)); box((2.0, .8, .75), (x, y, .37), paint('mesa' + c, '#c9a878', .8, .3)); [cyl(.03, 2.0, (x + a, y + b, 0), wood('palo216', '#5a3a1c', '#8a5e34', '#b0824e', .6, 2, 1)) for a in (-1.1, 1.1) for b in (-.7, .7)]; [box((.4, .3, .22), (x - .7 + k * .47, y, .86), plain('bul%d' % k, ('#d8432f', '#f2ead6', '#2f6fa8', '#8fb04a')[k], .8), bev=.02) for k in range(4)]
palma((-4.4, 15, 0), 8.5, 1, 4, 2); palma((5.2, 17, 0), 9, 1, 9, -2); mountains(900, 240, 5, far=.4)
fondo('qwantani_morning_puresky', .5, .75); sun(33, -44, 4.6, .6, (1, .86, .64)); area((-.8, -1.6, 1.6), (0, .5, .9), 1.4, 28, (1, .96, .9))
camera((.0, -1.75, 1.22), (.0, .6, .96), 33, 5, (0, .4, .8)); EXP = .05
