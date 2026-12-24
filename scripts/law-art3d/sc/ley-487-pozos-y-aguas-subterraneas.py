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
ground(tex('brown_mud_leaves_01', 2.2, '2k', tint='#d9b88c'), (40, 30), 8, .06)
st = tex('castle_wall_slates', .9, '2k', tint='#eadcc4')
lathe([(.41, 0), (.485, 0), (.485, .65), (.41, .65), (.41, 0)], (-.42, 1.3, 0), plain('mezcla', '#b8a88c', .95), 72); q = random.Random(2)
for k in range(5):
    for i in range(15): a = (i + .5 * (k % 2)) * 2 * math.pi / 15; box((q.uniform(.17, .195), .12, .118), (-.42 + .47 * math.sin(a), 1.3 - .47 * math.cos(a), .06 + k * .13), st, (q.uniform(-.04, .04), 0, a), .022)
lathe([(.39, .64), (.56, .64), (.56, .72), (.39, .72), (.39, .64)], (-.42, 1.3, 0), tex('concrete_wall_006', 1.2, '1k', tint='#efe0c4'), 72)
t = NT('agua'); t.set(Base_Color=srgb('#2f6f78'), Roughness=.05); lathe([(0, .66), (.43, .66)], (-.42, 1.3, 0), t.mat, 48)
wd = tex('weathered_planks', .9, '2k', tint='#d9b487')
for s in (-1, 1): box((.08, .08, 1.75), (-.42 + s * .5, 1.3, .85), wd)
cyl(.04, 1.24, (-1.04, 1.3, 1.42), wd, (0, 90, 0)); so = plain('soga', '#d8c08a', .9)
for i in range(9): torus(.052, .009, (-.5 + i * .02, 1.3, 1.42), so, (0, 90, 0))
cyl(.008, .34, (-.42, 1.25, 1.1), so)
z = paint('cubo', '#8fa3a8', .4, .35, 3, .2, '#7a4a2a'); lathe([(0, 0), (.09, 0), (.115, .2), (.121, .2), (.121, .21), (.108, .21), (.084, .01), (0, .01)], (-.42, 1.25, .84), z); torus(.112, .005, (-.42, 1.25, 1.05), z, (90, 0, 0))
zi = tex('corrugated_iron_02', 1.2, '1k', tint='#e0b09a')
for s in (-1, 1): box((1.35, .62, .03), (-.42, 1.3 + s * .26, 1.83), zi, (s * -.62, 0, 0))
sign(['POZO NUEVO', 'Primero el permiso'], .86, .34, (.72, 1.45, 1.14), -8, '#f6f1e2', '#1f4f6a', 'serifb', '#2f6f86', 0.39)
for k in (-1, 1): box((.045, .045, 1.1), (.72 + k * .28, 1.49 - k * .04, .5), wd)
bx = size(pon('wooden_crate_01', (.38, .72, 0), -10, .7))
leo((.38, .72, bx[2][1]), .17, 22, (-.5, .2))
pon('watering_can_metal_01', (1.05, .75, 0), 150, 1)
r = random.Random(3)
for k in range(12): pl('shrub_01', (-4.5 + k * .8, 3.6 + r.uniform(0, 2.4), 0), r.uniform(0, 360), .55)
casita((-5.4, 11, 0), 18, 5, 4, 2.5, '#e7a94a', '#f4ead2', '#2f8f86', 1.5); platano((3.2, 6, 0), .9, 5); platano((4.3, 7, 0), 1, 9)
palma((5.4, 13, 0), 8, 1, 8, 10); mountains(400, 60, 3)
fondo('kloofendal_48d_partly_cloudy_puresky', .5, .8); sun(38, -44, 4.4, .6, (1, .88, .7))
camera((.08, -1.75, 1.12), (.05, 1.2, .84), 34, 4, (.2, .8, .6)); EXP = .1
