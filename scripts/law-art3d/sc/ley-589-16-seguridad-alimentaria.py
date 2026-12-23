from x_d import *
# comedor económico: the day's plate, served outdoors under a zinc roof
tb = tex('distressed_painted_planks', 1.3, '2k', tint='#f2c24a')
for k in range(7): box((2.4, .138, .03), (0, -.34 + k * .142, -.015), tb, bev=.004)
bl = plain('peltre-b', '#f3f1ea', .2, Coat_Weight=.7); az = plain('peltre-a', '#2b5f9e', .22, Coat_Weight=.7); r = random.Random(4)
def grano(P, x, y, z, R, H, n, mt, s, sq=(1, 1, 1), msh=None):
    """n little grains heaped as a dome"""
    me = msh or ball(1, (0, 0, -9), mt, sq, sub=2).data
    for i in range(n):
        a = r.uniform(0, 6.283); q = math.sqrt(r.random()); o = D.objects.new('g', me); bpy.context.scene.collection.objects.link(o); o.location = (x + R * q * math.cos(a), y + R * q * math.sin(a), z + H * (1 - q * q) + r.uniform(-.0015, .0015)); o.scale = [s * r.uniform(.9, 1.1)] * 3; o.rotation_euler = [r.uniform(0, 6) for _ in range(3)]
arr = plain('arroz', '#fbf6e8', .45, Subsurface_Weight=.2); hab = plain('habichuela', '#7a2418', .2, Coat_Weight=.7); 
def cuenco(x, y, R, h, m, z=0): lathe([(0, .004), (R * .5, .003), (R * .55, 0), (R * .8, h * .4), (R, h), (R * 1.03, h * 1.01), (R * .97, h * .98), (R * .76, h * .42), (R * .5, .01), (0, .01)], (x, y, z), m, 72)
# the plate: rice, beans, chicken, salad, tostones, avocado
X, Y = -.12, -.1
lathe([(0, .004), (.08, .003), (.083, 0), (.1, .006), (.142, .02), (.145, .023), (.14, .023), (.1, .01), (0, .009)], (X, Y, 0), bl, 96); lathe([(.1405, .0225), (.1468, .0225), (.145, .0195)], (X, Y, 0), az, 96)
ball(.05, (X - .045, Y + .03, .012), arr, (1, .95, .62), sub=4); grano(None, X - .045, Y + .03, .013, .052, .031, 900, arr, .0032, (1.9, .6, .6))
cuenco(X + .055, Y + .055, .052, .04, plain('barro-c', '#a4532c', .4, Coat_Weight=.4), .008); lathe([(0, .036), (.046, .036)], (X + .055, Y + .055, .008), plain('salsa', '#5a1a10', .12, Coat_Weight=1), 48); grano(None, X + .055, Y + .055, .043, .04, .003, 60, hab, .0062, (1.4, .85, .75))
po = NT('pollo'); po.l(po.ramp(po.noise(po.map(), 45, 9, .7), [(.3, '#6e2c0c'), (.55, '#b4601c'), (.8, '#d98e34')]), po.b.inputs['Base Color']); po.set(Roughness=.25, Coat_Weight=.6); po.bump(po.noise(po.map(), 110, 8, .7), .7, .003)
def muslo():
    o = lathe([(0, 0), (.02, .004), (.032, .022), (.033, .042), (.022, .068), (.0115, .085), (.0085, .1), (.0, .102)], (0, 0, 0), po.mat, 48); tx = D.textures.new('t', 'CLOUDS'); tx.noise_scale = .02; q = o.modifiers.new('d', 'DISPLACE'); q.texture = tx; q.strength = .009; lathe([(.0055, .09), (.005, .118), (.0085, .122), (.007, .13), (0, .132)], (0, 0, 0), plain('hueso-p', '#ecdcc0', .5), 24)
e = grp('muslo', muslo, (X + .005, Y - .07, .035), 0, .95); e.rotation_euler = (math.radians(82), 0, math.radians(118))
tos = NT('toston'); tos.l(tos.ramp(tos.noise(tos.map(), 30, 8, .7), [(.3, '#c98a22'), (.7, '#f2cd62')]), tos.b.inputs['Base Color']); tos.set(Roughness=.45); tos.bump(tos.noise(tos.map(), 70, 8, .7), .6, .002)
for i, (a, b, z, t1, t2) in enumerate(((.085, -.03, .02, .1, .25), (.095, -.055, .028, -.1, .3), (.07, -.055, .034, .15, .1))): o = lathe([(0, 0), (.024, 0), (.028, .004), (.026, .009), (0, .0085)], (X + a, Y + b, z), tos.mat, 24, (t1, t2, i)); o.scale = (1, 1.12 - .1 * i, 1)
lh = leafmat('lechuga', '#4f8f2a', '#a9d05a', .4)
for i in range(5):
    v = []; f = []; n = 14
    for a in range(n + 1):
        for b in range(7): u = a / n; q = b / 6; ang = -.9 + 1.8 * u; rr = .012 + .036 * q; v.append((rr * math.sin(ang), rr * math.cos(ang), .012 * q + .005 * q * math.sin(ang * 13 + i)))
    for a in range(n): f += [(a * 7 + b, a * 7 + b + 1, (a + 1) * 7 + b + 1, (a + 1) * 7 + b) for b in range(6)]
    mesh('lech', v, f, lh, (X - .085 + .008 * i, Y - .045 - .006 * i, .016 + .003 * i), (0, .2, 1.4 + i * .7), True)
tm = plain('tomate', '#d2321e', .18, Coat_Weight=.6); [lathe([(0, 0), (.02, 0), (.0215, .0025), (.02, .005), (0, .005)], (X - .075 + .02 * i, Y - .068 - .004 * i, .031 + .004 * i), tm, 32, (.35, .15 * i, 0)) for i in range(2)]
# the big pots
al = NT('caldero'); al.l(al.ramp(al.noise(al.map(), 10, 8, .7), [(.3, '#8b8f92'), (.7, '#c6cacc')]), al.b.inputs['Base Color']); al.set(Metallic=.9, Roughness=.32)
def olla(x, y, R, h, rel, n, s, mt, sq):
    lathe([(0, 0), (R * .82, 0), (R * .97, h * .25), (R, h * .9), (R * 1.06, h), (R * .96, h), (R * .93, h * .3), (0, h * .1)], (x, y, 0), al.mat, 80); lathe([(0, h * .82), (R * .95, h * .8)], (x, y, 0), rel, 64); grano(None, x, y, h * .82, R * .88, R * .16, n, mt, s, sq)
    for q in (-1, 1): tubo([(x + q * R * .99, y - .05, h * .72), (x + q * R * 1.22, y - .045, h * .76), (x + q * R * 1.22, y + .045, h * .76), (x + q * R * .99, y + .05, h * .72)], .008, al.mat)
olla(-.42, .34, .19, .17, arr, 1500, .0042, arr, (1.9, .6, .6)); olla(.08, .42, .165, .15, plain('salsa', '#5a1a10', .12, Coat_Weight=1), 260, .009, hab, (1.4, .85, .75))
cu = plain('cucharon', '#c9cccf', .2, 1); tubo([(.13, .4, .13), (.2, .36, .22), (.27, .33, .31)], .005, cu)
# fruit: plantains, avocado, limes
Av = plantas('food_avocado_01'); Li = plantas('food_lime_01')
for i in range(3): e = Av(i); e.location = (.36 + .075 * i, .06 + .03 * (i % 2), .0); e.rotation_euler = (math.pi / 2, 0, .6 + i); e.scale = [1.1] * 3; e.location.z = .038
for i in range(5): e = Li(i); e.location = (.3 + .055 * (i % 3), -.1 - .05 * (i // 3), .004); e.scale = [1.1] * 3
tubo([(X - .2, Y - .06, .004), (X - .195, Y + .02, .005), (X - .19, Y + .06, .005)], .0028, cu); ball(.013, (X - .188, Y + .085, .006), cu, (1, 1.6, .28), sub=3)
C.taza((.16, -.14, 0), '#2b5f9e', .034, .07, False, plato=False) if 0 else (lathe([(0, .004), (.028, .002), (.034, .1), (.0345, .102), (.033, .1), (.027, .008), (0, .008)], (.13, -.05, 0), vidrio('vaso', '#f2fbfa', .02, True, .22), 48), lathe([(0, .009), (.0268, .009), (.0325, .088), (0, .088)], (.13, -.05, 0), plain('jugo', '#f0962a', .1, Coat_Weight=1), 48))
leo((.5, .3, 0), .125, -40, (-.45, -.3))
sign(['COMEDOR', 'ECONÓMICO'], .66, .2, (-.13, 1.14, .24), 0, '#f7efd6', '#1f7a4a', 'sans', '#1f7a4a', .62)
w = tex('distressed_painted_planks', 1.7, '2k', tint='#8fd0c0'); box((7, .08, 3.2), (0, 1.22, .5), w, bev=0); 
persiana(.7, 1.1, (1.0, 1.13, .75), paint('per-c', '#f7efd6', .5, .35)); persiana(.7, 1.1, (-1.2, 1.13, .75), paint('per-c', '#f7efd6', .5, .35)); pass
C.hojas_sombra((.5, 1.1, .5), 40, 48, 5, 1.2, 7, 3); sun(40, 48, 4.0, .7, (1, .88, .7)); ojo('kloofendal_48d_partly_cloudy_puresky', .4, .8)
camera((.06, -1.16, .6), (.04, .12, .13), 38, 3.5, (-.05, -.05, .04)); EXP = .1
