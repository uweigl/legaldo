from x_e import *
# the gallery of a country house after rain: the family's boots in a row by the open door, the framed title, a hammock of light
W = '#e7a24a'; pl = paint('pf', W, .62, .5, .8, .2, '#cdb48a'); tr = paint('tf', '#f3ecda', .5, .4, 1.2, .15, '#a18f70'); dr = paint('df', '#2f7a78', .5, .45, 1.4, .15, '#a88a5a')
tablones(tex('wood_floor_deck' if False else 'weathered_planks', 1.2, '2k', tint='#d9b998'), 7, 2.2, 14, y=-.1, th=.05)
for i in range(20):
    z = .08 + i * .155
    for a, b in ((-3.5, .22), (1.3, 3.5)): box((b - a, .03, .162), ((a + b) / 2, 1.0, z), pl, (R_(-6), 0, 0), .003)
for x in (.2, 1.32): box((.12, .1, 2.35), (x, .96, 1.15), tr)
box((1.26, .1, .14), (.76, .96, 2.3), tr); persiana(.5, 2.1, (.06, .66, 1.1), dr, R_(-76)); box((3, 3, .04), (.8, 2.6, -.02), tex('worn_tile_floor', 1.5, '2k'), bev=0); box((4, .05, 3), (.8, 4, 1.5), paint('in', '#9cc9c0', .8, .3), bev=0); area((1.9, 2.6, 2.1), (.6, 2.6, .3), .5, 36, (1, .84, .6)); model('painted_wooden_chair_02', (1.0, 3.0, 0), 160, .9)
def par(x, y, s, a, col):
    old = set(D.objects); e = model('rubber_boots', (0, 0, 0), 0, 1); return e
bt = model('rubber_boots', (0, -50, 0), 0, 1); print('B', [(o.name, [round(q, 2) for q in o.matrix_world.translation], [round(q, 2) for q in o.dimensions]) for o in bt.children_recursive])
C = [('#2f4a34', 1.0), ('#a8322a', .88), ('#d9a21c', .68), ('#2a6fa8', .5)]; ms = [o for o in bt.children_recursive if o.type == 'MESH'][:2]
from mathutils import Matrix
bpy.context.view_layer.update(); bb = [ms[k].matrix_world @ Vector(c) for k in (0, 1) for c in ms[k].bound_box]; c0 = Vector(((min(p.x for p in bb) + max(p.x for p in bb)) / 2, (min(p.y for p in bb) + max(p.y for p in bb)) / 2, min(p.z for p in bb))); wb = max(p.x for p in bb) - min(p.x for p in bb)
x = -1.02; q = random.Random(4)
for i, (c, s) in enumerate(C):
    for o in ms:
        n = o.copy(); n.data = o.data.copy(); bpy.context.scene.collection.objects.link(n); n.parent = None; n.matrix_world = Matrix.Translation((x, .74 + q.uniform(-.02, .02), 0)) @ Matrix.Rotation(R_(q.uniform(-7, 7)), 4, 'Z') @ Matrix.Scale(s, 4) @ Matrix.Translation(-c0) @ o.matrix_world
        if i:
            m = o.data.materials[0].copy(); n.data.materials[0] = m; p = next(k for k in m.node_tree.nodes if k.type == 'BSDF_PRINCIPLED'); L = p.inputs['Base Color'].links; h = m.node_tree.nodes.new('ShaderNodeMix'); h.data_type = 'RGBA'; h.blend_type = 'MIX'; h.inputs[0].default_value = .82; h.inputs[7].default_value = srgb(c)
            if L: m.node_tree.links.new(L[0].from_socket, h.inputs[6])
            m.node_tree.links.new(h.outputs[2], p.inputs['Base Color'])
    x += wb * s * .5 + .06 + (wb * C[min(3, i + 1)][1]) * .5
t_ = doc([('g', .05), ('t', 'CERTIFICADO DE TÍTULO', .085, 'serifb', '#174a3c'), ('g', .04), ('t', 'BIEN DE FAMILIA', .13, 'serifb', '#8f2f22'), ('g', .03), ('p', 3, .038), ('p', 2, .038), ('g', .03), ('s', ['Registro de Títulos'])], 1500, 1000, '#efe6cf')
def cuad(): sheet(t_, .5, .333, (0, -.004, 0), (90, 0, 0), n=2); [box((.6, .03, .05), (0, 0, s * .19), wdm, bev=.006) for s in (-1, 1)]; [box((.05, .03, .43), (s * .275, 0, 0), wdm, bev=.006) for s in (-1, 1)]; box((.56, .012, .39), (0, .012, 0), wdm, bev=0)
wdm = tex('natural_walnut_veneer', .6, '1k', tint='#c08a5a'); grupo(cuad, (-.72, .955, 1.22), 0)
leo((-.05, .28, 0), .135, -10, (-.35, .1)) if False else leo((.62, .5, 0), .14, -16, (-.5, .1)); model('Rockingchair_01', (-1.95, .45, 0), 50, 1); model('potted_plant_02', (1.62, .62, 0), 20, .85)
sky('kloofendal_48d_partly_cloudy_puresky', .4, 60); sun(22, -38, 5.8, .6, (1, .8, .54)); sombra_palma((-2.2, -2.0, 2.4), (0, 20, 30), 1.0); sombra_palma((-1.0, -2.6, 2.9), (0, 20, 100), 1.0, 7)
camera((.12, -2.35, .82), (-.16, .8, .72), 36, 4, (.1, .6, .4)); EXP = -.05
