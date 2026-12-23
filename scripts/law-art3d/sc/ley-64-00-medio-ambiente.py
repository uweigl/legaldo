from x_c import *
fondo('sunny_rose_garden', .75, .7)
v = []; F = []; n = 90; m = 110
for i in range(n + 1):
    for j in range(m + 1):
        x = (i / n - .5) * 9; y = -2.6 + j * .1; e = abs(x + .5 * math.sin(y * .7)) ; z = -.32 + .05 * noise.noise(Vector((x * 1.3, y * 1.3, 0))) + .42 * max(0, min(1, (e - 1.35) / 1.5)) ** 1.3 + .1 * noise.noise(Vector((x * .8, y * .8, 4))) + .018 * max(0, y - 2); v.append((x, y, z))
F = [(i * (m + 1) + j, (i + 1) * (m + 1) + j, (i + 1) * (m + 1) + j + 1, i * (m + 1) + j + 1) for i in range(n) for j in range(m)]; mesh('cauce', v, F, tex('river_small_rocks', 1.1, '2k', tint='#a9b59a', bump=1.4), sm=True)
t = NT('rio'); t.set(Base_Color=srgb('#8fd0bd'), Transmission_Weight=1, Roughness=.02, IOR=1.33); a = t.noise(t.map((1.5, .55, 1)), 5.5, 6, .55, .8); t.bump(a, .55, .03); N = 60
o = mesh('agua', [(-5, -3, -.1), (5, -3, -.1), (5, 9, -.02), (-5, 9, -.02)], [(0, 1, 2, 3)], t.mat); o.visible_shadow = False
src = model('rock_moss_set_01', (0, 0, -20)); bpy.context.view_layer.update(); from mathutils import Matrix
R = [o for o in src.children_recursive if o.type == 'MESH']; r = random.Random(6)
def roca(k, loc, s, a=0):
    o = R[k % len(R)]; q = D.objects.new('roca', o.data); bpy.context.scene.collection.objects.link(q); M = Matrix.Rotation(rad(a), 4, 'Z') @ Matrix.Scale(s, 4) @ o.matrix_world.to_3x3().to_4x4(); P = [M @ v.co for v in list(o.data.vertices)[::7]]; c = [(min(p[i] for p in P) + max(p[i] for p in P)) / 2 for i in range(3)]; z1 = max(p[2] for p in P if abs(p[0] - c[0]) < .16 and abs(p[1] - c[1]) < .16); q.matrix_world = Matrix.Translation((loc[0] - c[0], loc[1] - c[1], loc[2] - z1)) @ M; return loc
roca(1, (-.42, .15, .17), .55, 30); roca(4, (.95, .5, .05), .5, 100); roca(2, (-1.75, .9, .5), .7, 200); roca(5, (.4, 1.9, .1), .45, 10); roca(3, (1.9, 1.7, .55), .75, 60); roca(0, (-.7, 3.2, .3), .7, 120); roca(6, (1.3, 3.9, .45), .8, 20); roca(1, (.32, -.52, -.05), .22, 70); roca(3, (-1.1, -.35, -.02), .25, 170)
leo((-.42, .15, .15), .125, 24, (.3, -.2))
def alt(x, y): e = abs(x + .5 * math.sin(y * .7)); return -.32 + .05 * noise.noise(Vector((x * 1.3, y * 1.3, 0))) + .42 * max(0, min(1, (e - 1.35) / 1.5)) ** 1.3 + .1 * noise.noise(Vector((x * .8, y * .8, 4))) + .018 * max(0, y - 2)
antes = set(D.objects)
scatter('fern_02', 14, (-3.2, -1.7, .3, 4), (), (.45, .8), 3); scatter('fern_02', 12, (1.9, 3.4, .4, 4), (), (.45, .8), 5); scatter('anthurium_botany_01', 5, (1.5, 2.2, .3, 1.2), (), (.5, .8), 8)
scatter('searsia_lucida', 9, (-6, 6, 7, 9.5), (), (.7, 1.1), 4); scatter('fern_02', 16, (-3.4, 3.4, 4.2, 7), (), (.7, 1.1), 9); scatter('fern_02', 5, (-1.95, -1.45, -.2, 1.2), (), (.3, .45), 19); scatter('fern_02', 5, (1.35, 1.9, -.2, 1.4), (), (.3, .45), 29)
for o in set(D.objects) - antes:
    if o.name.startswith('sc'): o.location.z += alt(o.location.x, o.location.y) if o.location.y < 8.4 else 0
platano((-3.0, 4.6, 0), 1.1, 3); platano((3.1, 5.2, 0), 1.2, 7); palma((2.0, 9, 0), 6, 1, 4, -8)
sun(48, -30, 2.6, .6, (1, .9, .72)); hojas_sombra((0, .4, .1), 48, -30, 6, 1.7, 2, 3)
camera((.22, -2.2, .72), (-.02, .4, .2), 36, 3.2, (-.4, .05, .4)); EXP = .3
