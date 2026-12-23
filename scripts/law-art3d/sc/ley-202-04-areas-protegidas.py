from x_a import *
mar(-4, 900, -.42, claro='#6fae9a', hondo='#2f7f86', ola=.35, prof=64)
wd = tex('weathered_planks', 1.2, '2k')
for i in range(26): box((1.7, .135, .04), (random.uniform(-.02, .02), -1.8 + i * .145, -.02 + random.uniform(-.002, .002)), wd, (0, 0, random.uniform(-.008, .008)), .004)
pw = tex('bark_brown_02', .8, '1k')
for x, y in ((-.92, 1.7), (.92, 1.7), (-.92, .2), (.92, .2)): cyl(.07, 1.7, (x, y, -1.0), pw, seg=24, bev=.01); torus(.074, .01, (x, y, .52), plain('soga', '#c9b58a', .9), (6, 0, 0)); 
for x in (-.92, .92): tubo([(x, .2, .52), (x + .02, .95, .4), (x, 1.7, .52)], .012, plain('soga', '#c9b58a', .9))
def letrero():
    m = tex('raw_plank_wall', 1.0, '1k', tint='#c99a66')
    for z in (0, .155, .31): box((.92, .035, .15), (0, 0, z), m, (0, 0, 0), .008)
    for x in (-.34, .34): cyl(.035, 1.3, (x, .055, -.78), pw, seg=20)
    calco('PARQUE', .56, .13, (0, -.0185, .31), '#f6eed6', 'sans'); calco('NACIONAL', .74, .13, (0, -.0185, .155), '#f6eed6', 'sans'); calco('Cuide lo que es de todos', .8, .075, (0, -.0185, 0), '#f6e3a8', 'serifi')
grupo(letrero, (-.38, 1.25, .5), 9)
# mangroves: arched roots and round crowns
def mangle(x, y, s, seed):
    r = random.Random(seed); lf = leafmat('mangle', '#1f4a1c', '#5f8f34', .3)
    def f():
        for k in range(16): a = r.uniform(0, 6.28); R1 = r.uniform(.5, 1.5); tubo([(0, 0, 1.0), (R1 * .45 * math.cos(a), R1 * .45 * math.sin(a), .8), (R1 * .85 * math.cos(a), R1 * .85 * math.sin(a), .35), (R1 * math.cos(a), R1 * math.sin(a), -.4)], .028, pw)
        ms = []
        for q in range(3):
            v = []; fs = []
            for i in range(80): p = Vector((r.gauss(0, .2), r.gauss(0, .2), r.gauss(0, .14))); d = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(.8, .7))).normalized(); u = d.orthogonal().normalized(); w = d.cross(u); b = len(v); v += [p - u * .06, p - w * .025, p + u * .06, p + w * .025]; fs.append((b, b + 1, b + 2, b + 3))
            m = D.meshes.new('mg'); m.from_pydata(v, [], fs); m.materials.append(lf); ms.append(m)
        for i in range(170):
            d = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(.2, .8))).normalized(); o = D.objects.new('mg', r.choice(ms)); bpy.context.scene.collection.objects.link(o); o.location = Vector((0, 0, 1.75)) + Vector((d.x * 1.7, d.y * 1.4, d.z * .95)) * r.uniform(.6, 1); o.rotation_euler = (r.uniform(0, 6), r.uniform(0, 6), 0)
    grupo(f, (x, y, -.42), seed * 40, s)
mangle(-4.2, 9, 1.3, 1); mangle(-7, 13, 1.7, 2); mangle(6.5, 14, 1.8, 3); mangle(4.9, 9.5, 1.2, 4); mangle(-11, 19, 2, 5); mangle(11, 21, 2, 6)
def flamenco(x, y, s, rot, low):
    pk = leafmat('flamenco', '#e8705c', '#f7b0a0', .15); pk2 = plain('flamenco2', '#e2563f', .7); bk = plain('pico', '#1c1614', .4)
    def f():
        ball(.16, (0, 0, .78), pk, (1.45, .85, .8), (0, R_(-12), 0)); ball(.1, (.2, 0, .8), pk2, (1.7, .7, .55), (0, R_(16), 0))
        for q in (-1, 1): tubo([(.02, q * .05, .7), (.05, q * .05, .4), (.0, q * .05, 0)], .011, pk2)
        N = [(-.18, 0, .82), (-.34, 0, .98), (-.27, 0, 1.22), (-.2, 0, 1.38), (-.3, 0, 1.47), (-.37, 0, 1.42)] if not low else [(-.18, 0, .82), (-.36, 0, .92), (-.42, 0, .65), (-.38, 0, .35), (-.44, 0, .2), (-.5, 0, .14)]
        tubo(N, .026, pk); e = N[-1]; ball(.042, e, pk, (1.3, .9, .9)); tubo([e, (e[0] - .07, 0, e[2] - .02), (e[0] - .1, 0, e[2] - .075)], .016, bk)
    grupo(f, (x, y, -.47), rot, s); [torus(rr, .006, (x, y, -.418), plain('onda', '#e8f6f2', .1)) for rr in (.13, .24)]
for a in ((1.0, 5.2, 1, 10, 0), (1.9, 6.3, 1, -20, 1), (2.6, 5.6, .95, 170, 0), (.5, 7.4, 1.05, 200, 1), (3.3, 7.6, 1, 20, 0), (1.5, 8.4, 1, 0, 0)): flamenco(*a)
leo((.92, 1.7, .55), .085, -30, (-.4, .1)) if False else leo((.45, .7, 0), .11, 40, (.4, .3))
mountains(500, 120, 4, far=.55); fondo('qwantani_late_afternoon_puresky', .42, .9); sun(24, -62, 5, .6, (1, .8, .55))
camera((.12, -1.75, .95), (.08, 1.2, .6), 36, 4, (-.1, 1.1, .6)); EXP = 0
