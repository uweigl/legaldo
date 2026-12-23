from x_d import *
# opening day of a small bakery: the pink house, the cake, the ribbon
pl = paint('tabla-rosa', '#f29fb0', .5, .35, 1, .1, '#e9d2c0'); y = 1.3
for k in range(20): box((7, .024, .152), (0, y, .075 + k * .15), pl, (math.radians(-5), 0, 0), .003)
box((7, 3.6, .06), (0, -.4, -.03), tex('floor_tiles_06', 1.6, '2k'), bev=0); tr = paint('marco', '#fffaf0', .5, .3); vd = paint('puerta-v', '#2f8f86', .5, .35)
x = .92; [box((.1, .1, 2.3), (x + s * .52, y - .03, 1.15), tr) for s in (-1, 1)]; box((1.14, .1, .1), (x, y - .03, 2.3), tr); [persiana(.47, 2.18, (x + s * .235, y - .05, 1.11), vd) for s in (-1, 1)]
sign('REPOSTERÍA', 1.35, .3, (-.55, y - .05, 1.62), 0, '#fffaf0', '#b03052', 'serifi', '#b03052', .74)
# table with cloth, cake and pastries
mt = tela('mantel', '#fffaf2', .7, .9, .4, 800, .25); v = []; f = []; W_, D_, H = 1.5, .62, .8; n, m = 90, 60
for i in range(n + 1):
    for j in range(m + 1):
        x_, y_ = (i / n - .5) * (W_ + .5), (j / m - .5) * (D_ + .5); ox = max(0, abs(x_) - W_ / 2); oy = max(0, abs(y_) - D_ / 2); d = math.hypot(ox, oy); dz = min(d, .25) if d else 0; fl = .022 * math.sin((x_ if oy > ox else y_) * 26) * min(1, d / .15); X_ = math.copysign(min(abs(x_), W_ / 2 + .012 + (.03 + fl if ox else 0) * min(1, ox * 12)), x_); Y_ = math.copysign(min(abs(y_), D_ / 2 + .012 + (.03 + fl if oy else 0) * min(1, oy * 12)), y_); v.append((X_, Y_, H - dz * 1.0 + (.002 if d else 0)))
for i in range(n):
    for j in range(m): a = i * (m + 1) + j; f.append((a, a + m + 1, a + m + 2, a + 1))
o = mesh('mantel', v, f, mt, (-.3, .1, 0), sm=True); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .002
box((W_ - .02, D_ - .02, .03), (-.3, .1, H - .018), tr); [box((.05, .05, H - .03), (-.3 + a * .68, .1 + b * .25, (H - .03) / 2), tr) for a in (-1, 1) for b in (-1, 1)]
# tiered Dominican cake with suspiro (meringue)
su = NT('suspiro'); su.set(Base_Color=srgb('#fffaf4'), Roughness=.35, Subsurface_Weight=.25, Coat_Weight=.2); su.bump(su.noise(su.map((1, 1, 3)), 26, 5), .25, .004); rs = plain('suspiro-r', '#f27f9a', .35, Subsurface_Weight=.2)
def bizcocho():
    lathe([(0, 0), (.07, 0), (.05, .015), (.018, .03), (.015, .07), (.02, .085), (.17, .09), (.175, .1), (.17, .102), (0, .1)], (0, 0, 0), plain('loza-b', '#e9f1ee', .15, Coat_Weight=.8), 96)
    for R, z, h in ((.145, .1, .1), (.098, .2, .085)):
        lathe([(0, 0), (R, 0), (R + .003, .02), (R, h * .6), (R - .001, h - .008), (R - .01, h), (0, h + .002)], (0, 0, z), su.mat, 96); k = int(R * 170)
        for i in range(k): a = 2 * math.pi * i / k; [lathe([(.011 * s_, 0), (.0125 * s_, .004), (.007 * s_, .011), (.008 * s_, .013), (.0, .021)], ((R + dr) * math.cos(a), (R + dr) * math.sin(a), zz), su.mat if (i + int(zz * 100)) % 3 else rs, 14) for s_, dr, zz in ((1.0, .003, z), (.9, -.012, z + h - .001))]
        for i in range(9):
            a0, a1 = 2 * math.pi * i / 9, 2 * math.pi * (i + 1) / 9; tubo([((R + .004) * math.cos(a0 + (a1 - a0) * t), (R + .004) * math.sin(a0 + (a1 - a0) * t), z + h * .82 - .034 * math.sin(math.pi * t)) for t in (0, .25, .5, .75, 1)], .003, rs)
    r = random.Random(3); ho = leafmat('hoja-b', '#4f8f2a', '#8fc05a', .3)
    for i in range(7): a = i * .9; R = .05 * (i > 0); [ball(.013 - .0022 * q, (R * math.cos(a) + .004 * math.cos(q * 2.2), R * math.sin(a) + .004 * math.sin(q * 2.2), .296 + .005 * q), plain('flor%d' % (i % 3), ('#e0345a', '#f7a23a', '#f27f9a')[i % 3], .4, Subsurface_Weight=.2), (1, 1, .7), sub=2) for q in range(4)]
grp('bizcocho', bizcocho, (-.3, .06, H + .002), 0, 1.05)
po = NT('masa'); po.l(po.ramp(po.noise(po.map(), 40, 8, .7), [(.3, '#9a5a22'), (.7, '#dda55a')]), po.b.inputs['Base Color']); po.set(Roughness=.45); po.bump(po.noise(po.map(), 90, 8, .7), .5, .002)
def bandeja():
    lathe([(0, .004), (.13, .003), (.14, .008), (.143, .012), (.138, .012), (0, .008)], (0, 0, 0), plain('loza-b', '#e9f1ee', .15, Coat_Weight=.8), 72); r = random.Random(4)
    for i in range(9): a = i * 2 * math.pi / 6; R = .08 if i < 6 else .03; z = .009 if i < 6 else .036; lathe([(0, 0), (.022, 0), (.03, .024), (.032, .03), (.026, .042), (0, .048)], (R * math.cos(a), R * math.sin(a), z), po.mat, 28); ball(.008, (R * math.cos(a), R * math.sin(a), z + .049), plain('guinda', '#c2182b', .12, Coat_Weight=1), sub=2)
grp('b1', bandeja, (.06, -.1, H + .002), 0, 1.0)
model('classic_laptop', (0, 0, -9)); sheet(words(900, 640, [('Mi negocio', .2, 'serifi', .14, '#b03052'), ('Registro mercantil', .42, 'sans', .072), ('RNC', .56, 'sans', .072), ('Nombre comercial', .7, 'sans', .072), ('✓' if 0 else 'LISTO', .87, 'sans', .1, '#1f7a4a')], '#fffdf6', '#2a2a2a', '#b03052'), .21, .149, (-.78, .1, H + .076), (72, 0, 13), .004); box((.16, .05, .09), (-.77, .165, H + .046), carton(), (0, 0, .22), .004)
# ribbon across the scene, and scissors' bow
cb = plain('cinta-r', '#d2203a', .25, Coat_Weight=.4); cinta([(.42, 1.08, 1.12), (.66, 1.06, 1.05), (.92, 1.06, 1.02), (1.2, 1.06, 1.05), (1.42, 1.08, 1.12)], .055, cb, .001, (0, 1, 0))
for s in (-1, 1): cinta([(.92, 1.03, 1.02), (.92 + s * .09, .98, 1.09), (.92 + s * .17, 1.0, 1.05), (.92 + s * .09, 1.02, 1.0), (.92, 1.03, 1.02)], .05, cb, .001, (0, 1, 0)); cinta([(.92, 1.03, 1.02), (.92 + s * .05, 1.02, .9), (.92 + s * .09, 1.02, .76)], .05, cb, .001, (0, 1, 0))
leo((.42, .16, 0), .13, 0) if 0 else leo((.28, .2, H + .002), .115, -34, (-.45, -.2)); [D.objects.remove(o) for o in []]
model('potted_plant_02', (1.7, .85, 0), 20, 1.4); model('potted_plant_02', (-1.75, .85, 0), 100, 1.3)
sun(36, 42, 4.3, .6, (1, .87, .7)); C.hojas_sombra((-.9, 1.2, 1.5), 36, 42, 5, 1.2, 4, 3); ojo('qwantani_mid_morning_puresky', .3, .8)
camera((.12, -1.9, 1.28), (-.02, .4, 1.08), 37, 3.5, (-.25, .0, .98)); EXP = .1
