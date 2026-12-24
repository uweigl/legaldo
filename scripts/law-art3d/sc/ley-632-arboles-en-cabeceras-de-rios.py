from x_a import *
from x_c import pon
from mathutils import Matrix
B_ = {}
def pl(i, loc, rot=0, scale=1):
    """linked copy: all copies share one mesh and its pictures (a full copy each time filled the memory)"""
    if i not in B_:
        e = pon(i); B_[i] = [(o, o.matrix_world.copy()) for o in e.children_recursive if o.type == 'MESH' and not o.hide_render]
        for o, _ in B_[i]: o.hide_render = True
    M = Matrix.Translation(loc) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Scale(scale, 4)
    for o, m in B_[i]: c = o.copy(); c.parent = None; c.hide_render = False; bpy.context.collection.objects.link(c); c.matrix_world = M @ m
def cota(x, y):
    c = .32 * math.sin(y * .75) * min(1, max(0, (y - .2) / 2)); d = abs(x - c); g = .34 if y < .6 else max(.0, .34 - (y - .6) * .13); return min(.5, max(0, d - g) * .42) - .16 + max(0, .3 - g) * .15 + .05 * noise.noise(Vector((x * 1.3, y * 1.3, 2))) + max(0, y - 2) * .12
n = 110; v = [((i / n - .5) * 18, -2.5 + j * .13, 0) for i in range(n + 1) for j in range(n + 1)]; v = [(x, y, cota(x, y)) for x, y, _ in v]
mesh('lecho', v, [(i * (n + 1) + j, (i + 1) * (n + 1) + j, (i + 1) * (n + 1) + j + 1, i * (n + 1) + j + 1) for i in range(n) for j in range(n)], tex('forest_leaves_02', 1.8, '2k', tint='#b9c08a'), sm=True)
t = NT('arroyo'); t.set(Base_Color=srgb('#a9cdbb'), Roughness=.04, Transmission_Weight=.92, IOR=1.33); q = t.noise(t.map((3, 1.2, 1)), 2.2, 6, .6, .6); t.bump(q, .7, .03)
w = []; f = []
for j in range(120):
    y = -2.5 + j * .1; c = .32 * math.sin(y * .75) * min(1, max(0, (y - .2) / 2)); z = -.1 + max(0, y - 2) * .12
    g = .5 if y < .6 else max(.05, .5 - (y - .6) * .16); w += [(c - g, y, z), (c + g, y, z)]
mesh('arroyo', w, [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(119)], t.mat, sm=True)
r = random.Random(6)
for i in range(16): s = r.choice((-1, 1)); y = -.6 + i * .27; pl('boulder_01' if i % 3 == 0 else 'stone_01', (s * r.uniform(.5, .7) * max(.35, 1 - max(0, y - .6) * .22) + .32 * math.sin(y * .75) * min(1, max(0, (y - .2) / 2)), y, -.12 + max(0, y - 2) * .12), r.uniform(0, 360), r.uniform(.16, .3) if i % 3 == 0 else r.uniform(.9, 1.6))
for i in range(26): s = r.choice((-1, 1)); y = r.uniform(.4, 6); pl('fern_02', (s * r.uniform(1.15, 3.4), y, cota(s * 1.6, y) - .02), r.uniform(0, 360), r.uniform(.7, 1.2))
for x, y, k in ((-2.6, 4.6, 1), (2.9, 5.2, 2), (-4.6, 7, 3), (4.9, 7.6, 1), (-1.7, 8.6, 2), (1.6, 9.4, 3), (.3, 7.2, 1), (-3.4, 10.5, 2), (3.6, 11, 1), (-6.5, 10, 3), (6.8, 10.5, 2)): pl('island_tree_0%d' % k, (x, y, cota(x, y) - .05), k * 70 + x * 20, .9)
for k, (x, y) in enumerate(((-.35, 3.7), (.3, 3.75), (-.05, 3.95), (.62, 3.5), (-.7, 3.5))): pl('boulder_01', (x + .1, y, cota(x, y) - .05), k * 77, r.uniform(.3, .5))
for i in range(40): s = r.choice((-1, 1)); x = s * r.uniform(1.0, 5.5); y = r.uniform(.6, 9); pl('shrub_01' if i % 2 else 'fern_02', (x, y, cota(x, y) - .03), r.uniform(0, 360), r.uniform(.4, .7) if i % 2 else 1.1)
wd = tex('weathered_planks', .8, '1k')
sign(['AQUÍ NACE EL RÍO', 'No corte los árboles'], .86, .36, (.98, 1.55, .78), -8, '#f3ead0', '#1f4a2a', 'serifb', '#2f6a3a', 0.36)
for k in (-1, 1): box((.05, .05, .95), (.98 + k * .34, 1.59 - k * .05, .3), wd)
b = size(pon('tree_stump_01', (-.95, .95, .0), 30, .6)); leo((-.95, .95, b[2][1] - .01), .18, 16, (.3, 0))
fondo('kloofendal_48d_partly_cloudy_puresky', .5, .75); sun(44, -36, 4.6, .8, (1, .9, .72))
camera((.02, -1.9, 1.0), (.02, 1.6, .5), 33, 4, (-.4, 1.1, .5)); EXP = .25
