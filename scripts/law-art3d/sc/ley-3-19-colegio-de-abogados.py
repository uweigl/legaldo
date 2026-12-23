from x_d import *
# the gallery of a courthouse: the black gown on its hanger against the louvres, the cap on the bench
y = 1.0; pl = tex('distressed_painted_planks', 1.6, '2k', tint='#ffdf9a')
for k in range(18): box((6, .024, .152), (0, y, .075 + k * .15), pl, (math.radians(-5), 0, 0), .003)
box((6, 3.6, .05), (0, -.6, -.025), tex('old_mosaic_floor', 1.5, '2k'), bev=0); tr = paint('marco', '#fbf6e6', .5, .35); sh = paint('per-j', '#3f8f86', .5, .4); box((6, .04, .14), (0, y - .04, .07), tr, bev=.004)
x = -.5; [box((.09, .1, 2.3), (x + s * .55, y - .04, 1.15), tr) for s in (-1, 1)]; [persiana(.5, 2.2, (x + s * .252, y - .06, 1.12), sh) for s in (-1, 1)]
# gown
neg = NT('toga'); neg.set(Base_Color=srgb('#19191c'), Roughness=.72, Sheen_Weight=.7, Sheen_Roughness=.4); neg.bump(neg.noise(neg.map(), 700, 2), .15, .0006)
def toga():
    hw = wood('percha', '#6b3a18', '#a5652c', '#c98d4c'); hi = plain('cromo', '#d8dadd', .15, 1)
    tubo([(-.21, 0, -.055), (-.1, 0, -.012), (0, 0, .0), (.1, 0, -.012), (.21, 0, -.055)], .011, hw); tubo([(0, 0, .0), (0, 0, .05), (.025, 0, .075), (.0, 0, .1), (-.022, 0, .085)], .0025, hi)
    def tubular(top, bot, n, m, seed, pl_, dep, slope, lean=0):
        v = []; f = []
        for j in range(m + 1):
            t = j / m; hwid = top[0] + (bot[0] - top[0]) * t ** .8; hd = top[1] + (bot[1] - top[1]) * t ** .7; amp = pl_ * min(1, t * 2.2) ** .8
            for i in range(n):
                a = 2 * math.pi * i / n; nz = noise.noise(Vector((math.cos(a) * 2, math.sin(a) * 2, seed + t * 1.2))); w = 1 + amp * (math.sin(a * 17 + nz * 5 + seed) * .6 + math.sin(a * 9 + seed * 2 + nz * 3) * .4); xx = hwid * math.cos(a) * (1 + amp * .1 * nz); yy = hd * math.sin(a) * w; z = -slope * (abs(math.cos(a)) ** 1.4) * (1 - t) - (bot[2]) * t + .006 * nz * t; v.append((xx + lean * t, yy, z - .008))
        for j in range(m): f += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
        o = mesh('toga', v, f, neg.mat, sm=True); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .004; return o
    tubular((.215, .05), (.31, .11, 1.22), 260, 90, 2, .5, 0, .05)
    for s in (-1, 1):
        o = tubular((.05, .055), (.105, .085, .62), 150, 50, 5 + s, .32, 0, .03, s * .03); o.location = (s * .205, .0, -.045); o.rotation_euler = (0, math.radians(-7 * s), 0)
    # front facings and the pleated jabot
    for s in (-1, 1): cinta([(s * .045, -.052, -.005), (s * .04, -.085, -.12), (s * .032, -.115, -.4), (s * .03, -.13, -.8), (s * .03, -.135, -1.2)], .05, plain('vista', '#0d0d10', .3, Sheen_Weight=.4), .002, (0, -1, 0))
    bl = tela('jabot', '#fbf9f2', 1.5, .8, .3, 900, .1)
    for q, (z0, w0, w1, h, yy) in enumerate(((-.03, .05, .1, .17, -.1), (-.02, .045, .085, .12, -.112), (-.01, .04, .07, .075, -.122))):
        v = []; f = []; n, m = 90, 14
        for i in range(n + 1):
            for j in range(m + 1): u = i / n - .5; t = j / m; v.append((u * (w0 + (w1 - w0) * t) * 1.2, yy - .012 * t - .007 * math.sin(u * 62 + q) * (.3 + .7 * t), z0 - h * t - .006 * math.cos(u * 31 + q) * t))
        for i in range(n):
            for j in range(m): a = i * (m + 1) + j; f.append((a, a + m + 1, a + m + 2, a + 1))
        o = mesh('jabot', v, f, bl, sm=True); k = o.modifiers.new('s', 'SOLIDIFY'); k.thickness = .0012
    box((.075, .012, .022), (0, -.112, -.005), bl, bev=.005)
grp('toga', toga, (-.5, .78, 1.78), 5, 1.0)
ball(.008, (-.52, .93, 1.87), plain('laton2', '#c39a4a', .25, 1)); tubo([(-.52, .93, 1.87), (-.52, .8, 1.873)], .004, plain('laton2', '#c39a4a', .25, 1))
b = model('painted_wooden_bench', (.62, .5, 0), 0); z = size(b); print('BANCO', z); H = .0
from kit3d import *
bpy.context.view_layer.update(); hit, p_, *_ = bpy.context.scene.ray_cast(bpy.context.evaluated_depsgraph_get(), (.62, .42, 1.0), (0, 0, -1)); H = p_[2]; print('H', H)
book(['CÓDIGO', 'DE ÉTICA'], (.3, .45, H), 8, .2, .28, .045, '#5a1420', sub=('del abogado',)); birrete8((.3, .45, H + .046), 14, 1.05)
leo((.82, .45, H), .15, -40, (-.4, .3))
sign(['COLEGIO', 'DE ABOGADOS'], .78, .26, (.62, y - .05, 1.52), 0, '#7a1f24', '#f3dfae', 'serifb', '#f3dfae', .74)
model('potted_plant_02', (1.42, .6, 0), 30, 1.35)
sun(34, 42, 4.4, .6, (1, .87, .68)); C.hojas_sombra((.2, 1, 1.5), 34, 42, 5, 1.2, 4, 3); ojo('qwantani_late_afternoon_puresky', .3, .85); area((-1.5, -2, 1.8), (-.4, .6, 1.2), 1.2, 25, (1, .97, .93))
camera((.3, -2.35, 1.2), (.08, .5, 1.05), 36, 4, (-.2, .6, 1.2)); EXP = .15
