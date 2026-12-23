# Poly Haven (CC0) models, materials and skies, downloaded once into $PH_DIR.
import kit3d
from kit3d import *
import json, urllib.request
PH = os.environ.get('PH_DIR', os.path.expanduser('~/.cache/juris-ph')); os.makedirs(PH, exist_ok=True)
def _get(url, path):
    if os.path.exists(path) and os.path.getsize(path): return path
    os.makedirs(os.path.dirname(path), exist_ok=True)
    for k in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'asset-fetch'}), timeout=60) as r: b = r.read()
            tmp = path + f'.{os.getpid()}'; open(tmp, 'wb').write(b); os.replace(tmp, path); return path
        except Exception as e: err = e
    raise err
def _files(i): return json.load(open(_get('https://api.polyhaven.com/files/' + i, f'{PH}/files/{i}.json')))
def model(i, loc=(0, 0, 0), rot=0, scale=1, res='1k', only=None, tilt=(0, 0)):
    """a scanned model standing at loc (real metres); rot in degrees around z; returns its root empty"""
    g = _files(i)['gltf'][res]['gltf']; d = f'{PH}/models/{i}_{res}'; p = _get(g['url'], f'{d}/{i}.gltf')
    for k, v in g['include'].items(): _get(v['url'], f'{d}/{k}')
    before = set(D.objects); bpy.ops.import_scene.gltf(filepath=p); new = [o for o in D.objects if o not in before]
    if only:
        for o in [o for o in new if o.type == 'MESH' and only not in o.name]: new.remove(o); D.objects.remove(o)
    e = D.objects.new(i, None); bpy.context.scene.collection.objects.link(e)
    for o in new:
        if o.parent is None: o.parent = e
    e.location = loc; e.rotation_euler = (math.radians(tilt[0]), math.radians(tilt[1]), math.radians(rot)); e.scale = [scale] * 3; bpy.context.view_layer.update(); return e
def tex(i, scale=1, res='2k', tint=None, bump=1, rough=None, box=True, wet=0):
    """a scanned material, laid by position (scale = metres one tile covers)"""
    key = (i, scale, tint, rough, wet)
    if key in kit3d._m: return kit3d._m[key]
    f = _files(i); t = NT(i); vec = t.map([1 / scale] * 3)
    def im(kind, names, data):
        k = next((n for n in names if n in f), None)
        if not k: return None
        r = res if res in f[k] else '1k'; fm = 'jpg' if 'jpg' in f[k][r] else 'png'; p = _get(f[k][r][fm]['url'], f'{PH}/tex/{i}_{kind}_{r}.{fm}')
        n = t.n('ShaderNodeTexImage'); n.image = D.images.load(p, check_existing=True); n.projection = 'BOX'; n.projection_blend = .2
        if data: n.image.colorspace_settings.name = 'Non-Color'
        t.l(vec, n.inputs[0]); return n.outputs[0]
    c = im('d', ('Diffuse', 'diff'), False)
    if tint:
        m = t.n('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = 'MULTIPLY'; m.inputs[0].default_value = 1; m.inputs[7].default_value = srgb(tint); t.l(c, m.inputs[6]); c = m.outputs[2]
    t.l(c, t.b.inputs['Base Color']); r = im('r', ('Rough',), True)
    if rough is not None: t.set(Roughness=rough)
    elif r: t.l(r, t.b.inputs['Roughness'])
    me = im('m', ('Metal',), True)
    if me: t.l(me, t.b.inputs['Metallic'])
    h = im('h', ('Displacement',), True)
    if h: t.bump(h, .6 * bump, .02 * scale)
    if wet: t.set(Coat_Weight=wet, Coat_Roughness=.05)
    kit3d._m[key] = t.mat; return t.mat
def sky(i, strength=1, rot=0, res='2k'):
    f = _files(i)['hdri'][res]; k = 'hdr' if 'hdr' in f else 'exr'; p = _get(f[k]['url'], f'{PH}/hdri/{i}_{res}.{k}'); old = kit3d.WORLD
    w = D.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; t = w.node_tree; bg = next(n for n in t.nodes if n.type == 'BACKGROUND')
    e = t.nodes.new('ShaderNodeTexEnvironment'); e.image = D.images.load(p); m = t.nodes.new('ShaderNodeMapping'); m.inputs['Rotation'].default_value[2] = math.radians(rot)
    c = t.nodes.new('ShaderNodeTexCoord'); t.links.new(c.outputs['Generated'], m.inputs[0]); t.links.new(m.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = strength
def size(e):
    bpy.context.view_layer.update(); pts = [o.matrix_world @ Vector(c) for o in e.children_recursive if o.type == 'MESH' for c in o.bound_box]
    return [(min(p[k] for p in pts), max(p[k] for p in pts)) for k in range(3)]
