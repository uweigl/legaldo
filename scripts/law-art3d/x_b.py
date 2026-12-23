# Helpers of agent b: things on tables, windows, wires, ropes, water. Metres; front is -Y.
from rd3d import *
import rd3d, kit3d
from rd3d import size
from mathutils import Matrix
def emp(name='grp', loc=(0, 0, 0), rot=0, tilt=(0, 0), s=1):
    e = D.objects.new(name, None); bpy.context.scene.collection.objects.link(e); e.location = loc; e.rotation_euler = (math.radians(tilt[0]), math.radians(tilt[1]), math.radians(rot)); e.scale = [s] * 3; return e
class grp:
    """with grp(loc, rot, tilt, s): everything built inside is placed together"""
    def __init__(s, loc=(0, 0, 0), rot=0, tilt=(0, 0), s_=1): s.a = (loc, rot, tilt, s_)
    def __enter__(s): s.old = set(D.objects); return s
    def __exit__(s, *x):
        new = [o for o in D.objects if o not in s.old and o.parent is None]; s.e = emp('grp', s.a[0], s.a[1], s.a[2], s.a[3])
        for o in new: o.parent = s.e
def hd(i, u=.5, strength=1, res='2k', yaw=0):
    """a real place as background: the part of the panorama at u (0-1) is what a camera looking along +Y sees"""
    sky(i, strength, 360 * (1 - u) - 90 + yaw, res)
def pick(i, keep, loc=(0, 0, 0), rot=0, scale=1, tilt=(0, 0), res='1k'):
    """only some meshes of a scanned set, centred and standing at loc"""
    e = model(i, res=res); K = [keep] if isinstance(keep, str) else keep
    for o in [o for o in e.children_recursive if o.type == 'MESH' and not any(k in o.name for k in K)]: D.objects.remove(o)
    s = size(e); c = Vector(((s[0][0] + s[0][1]) / 2, (s[1][0] + s[1][1]) / 2, s[2][0]))
    for o in e.children: o.matrix_world = Matrix.Translation(-c) @ o.matrix_world
    e.location = loc; e.rotation_euler = (math.radians(tilt[0]), math.radians(tilt[1]), math.radians(rot)); e.scale = [scale] * 3; bpy.context.view_layer.update(); return e
def ladrillo(e, col=None, fac=1, rough=None, sat=None, val=None):
    """recolour a scanned model: multiply by col, or change saturation/value first"""
    done = {}
    for o in e.children_recursive:
        if o.type != 'MESH': continue
        for sl in o.material_slots:
            m = sl.material
            if m is None: continue
            if m.name not in done:
                n = m.copy(); t = n.node_tree; b = next((x for x in t.nodes if x.type == 'BSDF_PRINCIPLED'), None); done[m.name] = n
                if b:
                    i = b.inputs['Base Color']; src = i.links[0].from_socket if i.links else None
                    if src and (sat is not None or val is not None):
                        h = t.nodes.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = 1 if sat is None else sat; h.inputs['Value'].default_value = 1 if val is None else val; t.links.new(src, h.inputs['Color']); src = h.outputs[0]; t.links.new(src, i)
                    if col:
                        x = t.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = fac; x.inputs[7].default_value = srgb(col)
                        if src: t.links.new(src, x.inputs[6])
                        else: x.inputs[6].default_value = i.default_value
                        t.links.new(x.outputs[2], i)
                    if rough is not None:
                        for l in list(b.inputs['Roughness'].links): t.links.remove(l)
                        b.inputs['Roughness'].default_value = rough
            sl.material = done[m.name]
    return e
tinte = ladrillo
def tube(pts, r, mat, loc=(0, 0, 0), closed=False, smooth_=True, res=6):
    c = D.curves.new('tube', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 4; c.resolution_u = res; c.use_fill_caps = True
    if smooth_:
        s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
        for b, p in zip(s.bezier_points, pts): b.co = p; b.handle_left_type = b.handle_right_type = 'AUTO'
    else:
        s = c.splines.new('POLY'); s.points.add(len(pts) - 1)
        for b, p in zip(s.points, pts): b.co = (*p, 1)
    s.use_cyclic_u = closed; o = D.objects.new('tube', c); bpy.context.scene.collection.objects.link(o); o.location = loc; c.materials.append(mat); return o
def torus(R, r, loc, mat, rot=(0, 0, 0), scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(location=loc, rotation=tuple(math.radians(a) for a in rot), major_radius=R, minor_radius=r, major_segments=64, minor_segments=16); o = bpy.context.object; o.scale = scale; o.data.materials.append(mat); return smooth(o)
def rbox(w, h, t, r, loc, mat, rot=(0, 0, 0), bev=.001):
    """a slab lying flat with rounded corners (phone, tray, card)"""
    P = [(sx * (w / 2 - r) + r * math.cos(a), sy * (h / 2 - r) + r * math.sin(a)) for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in [math.radians(a0 + 90 * k / 10) for k in range(11)]]
    n = len(P); m = D.meshes.new('rbox'); m.from_pydata([(x, y, 0) for x, y in P] + [(x, y, t) for x, y in P], [], [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)])
    o = obj('rbox', m, mat, loc, tuple(math.radians(a) for a in rot)); return bevel(o, bev, 3) if bev else o
laton = lambda: plain('laton2', '#c79a45', .24, 1)
cromo = lambda: plain('cromo', '#d6d8da', .12, 1)
acero = lambda: plain('acero', '#9da1a5', .34, 1)
def mesa(t='wood_table_001', w=1.7, d=.9, s=.9, tint='#ffdcb8', y=0, x=0, th=.045, res='2k'):
    return box((w, d, th), (x, y, -th / 2), tex(t, s, res, tint=tint), bev=.008)
def phone(path, loc, rot=0, tilt=(0, 0), glow=1.5, w=.074, h=.155):
    with grp(loc, rot, tilt) as g:
        rbox(w, h, .0082, .011, (0, 0, 0), plain('fono', '#17191c', .28, .6), bev=.0014); sheet(path, w - .006, h - .006, (0, 0, .0086), glow=glow, thick=.0001, rough=.12, n=2)
    return g.e
def laptop(path, loc, rot=0, ang=108, glow=1.4, col='#a9adb2'):
    al = plain('alu' + col, col, .38, .9); bk = plain('tecla', '#1b1c1f', .5)
    with grp(loc, rot) as g:
        rbox(.33, .23, .014, .012, (0, 0, .002), al); rbox(.285, .105, .0008, .004, (0, .035, .0158), plain('pozo', '#0e0f11', .6), bev=0)
        for r in range(5):
            for c in range(14): box((.0172, .0165, .0022), (-.1305 + c * .0201, .078 - r * .0205, .0172), bk, bev=.0007)
        rbox(.1, .062, .0004, .005, (0, -.065, .0161), plain('pad', '#8f9398', .3, .7), bev=0)
        a = math.radians(ang - 90); H = .212
        with grp((0, .112, .014), 0, (-(ang - 90), 0)) as s:
            box((.33, .007, H), (0, .004, H / 2 + .004), al, bev=.003); box((.322, .001, H - .006), (0, .0001, H / 2 + .004), plain('bisel', '#0b0c0d', .3), bev=0); sheet(path, .308, .19, (0, -.0008, H / 2 + .006), (90, 0, 0), glow=glow, thick=.0001, rough=.15, n=2)
    return g.e
def papel(lines, loc, rot=0, w=.216, h=.279, bg='#f6f1e4', ink='#2a2622', curl=.02, stain=0, seed=1, frame=None, px=1300, tilt=(0, 0)):
    return sheet(words(px, int(px * h / w), lines, bg, ink, frame, stain, seed), w, h, loc, (tilt[0], tilt[1], rot), curl)
def carpeta(label, loc, rot=0, col='#c9a566', w=.24, h=.32, n=14, sub=None, lab='#f4eedd', ink='#2a2622'):
    """a closed card folder with papers inside and a label"""
    r = random.Random(5)
    with grp(loc, rot) as g:
        m = paint('carp' + col, col, .75, .15, 6, .12); box((w, h, .0012), (0, 0, .0008), m, bev=.0004); pm = paper('hoja2', '#f2ecdc')
        for i in range(n): box((.212 + r.uniform(-.003, .003), .29, .0009), (r.uniform(-.004, .006), r.uniform(-.005, .005), .002 + i * .0011), pm, (0, 0, r.uniform(-.012, .012)), 0)
        t = .003 + n * .0011; box((w, h, .0012), (0, 0, t), m, (0, 0, .008), .0004); box((.075, .02, .0011), (w * .22, h / 2 + .008, t - .002), m, bev=.0004)
        T = [label] if isinstance(label, str) else label; k = len(T); L = [(x, (i + .5) / (k + (1 if sub else 0)) * .8 + .1, 'serifb', .5 / (k + .4)) for i, x in enumerate(T)] + ([(sub, .8, 'serifi', .17)] if sub else [])
        sheet(words(1200, 520, L, lab, ink, '#8d2f2a'), .165, .0715, (0, .055, t + .0011), (0, 0, .5), thick=.0003)
    return g.e
def llave(loc, rot=0, s=1, mat=None, tilt=(0, 0)):
    m = mat or laton()
    with grp(loc, rot, tilt, s) as g:
        torus(.0105, .0022, (0, 0, .0022), m, scale=(1.15, 1, .8)); box((.0045, .036, .0036), (0, -.028, .0022), m, bev=.0012); torus(.0035, .0013, (0, -.0125, .0022), m)
        for y, w in ((-.036, .008), (-.041, .006), (-.045, .009)): box((w, .0026, .0028), (w / 2, y, .0022), m, bev=.0005)
    return g.e
def llavero(loc, rot=0, tag=None, col='#a8322a', s=1):
    with grp(loc, rot, s_=s) as g:
        torus(.014, .0011, (0, 0, .003), cromo()); llave((.006, -.021, .001), 18, 1); llave((-.008, -.02, .004), -28, 1.05, acero(), (4, 0))
        if tag:
            with grp((.004, .045, .0008), 10): rbox(.034, .058, .0025, .006, (0, 0, 0), plain('tag' + col, col, .45)); sheet(words(500, 860, [(t, .42 + .2 * i, 'sans', .2) for i, t in enumerate(tag)], col, '#fff6e2'), .03, .052, (0, 0, .0029), thick=.0001, rough=.4)
            tube([(0, .013, .003), (.002, .018, .004), (.003, .022, .003)], .0009, cromo())
    return g.e
def anillo(loc, rot=(0, 0, 0), R=.0095, w=1.6, mat=None):
    return torus(R, .0011, loc, mat or plain('oro', '#e2b04a', .14, 1), rot, (1, 1, w))
def greca(loc, rot=0, s=1):
    """the aluminium coffee pot of every Dominican kitchen"""
    al = plain('greca', '#c3c5c7', .27, 1); bk = plain('bakelita', '#17120f', .35)
    with grp(loc, rot, s_=s) as g:
        for p in ([(0, 0), (.047, 0), (.049, .004), (.041, .072), (.043, .074), (.043, .08)], [(.043, .08), (.036, .084), (.047, .158), (.05, .163), (.049, .164)], [(.05, .163), (.03, .176), (.012, .182), (0, .183)]):
            o = lathe(p, (0, 0, 0), al, 10)
            for q in o.data.polygons: q.use_smooth = False
            bevel(o, .0012, 2)
        lathe([(0, .182), (.006, .183), (.005, .19), (.009, .197), (.008, .206), (0, .209)], (0, 0, 0), bk, 24); box((.014, .05, .012), (0, .068, .152), bk, (.12, 0, 0), .004); box((.014, .014, .085), (0, .09, .112), bk, (.14, 0, 0), .005); m = mesh('pico', [(-.012, -.043, .16), (.012, -.043, .16), (0, -.066, .166), (0, -.04, .125)], [(0, 2, 3), (2, 1, 3)], al); q = m.modifiers.new('s', 'SOLIDIFY'); q.thickness = .002
    return g.e
def taza(loc, rot=0, s=1, cafe=True, sauc=True):
    """a small white coffee cup with its saucer"""
    w = plain('loza', '#f3efe6', .16, Coat_Weight=.6)
    with grp(loc, rot, s_=s) as g:
        z = 0
        if sauc: lathe([(0, .002), (.03, .002), (.035, .0), (.06, .011), (.061, .013), (.036, .005), (0, .005)], (0, 0, 0), w); z = .005
        lathe([(0, .004), (.018, .003), (.02, 0), (.022, .004), (.031, .022), (.034, .05), (.035, .055), (.0335, .055), (.03, .024), (.018, .008), (0, .007)], (0, 0, z), w); tube([(.033, 0, .045 + z), (.05, 0, .043 + z), (.05, 0, .024 + z), (.03, 0, .017 + z)], .0032, w)
        if cafe: lathe([(0, .045), (.0325, .045)], (0, 0, z), plain('cafe', '#1d0c05', .08))
    return g.e
def timbre(loc, s=1):
    c = cromo(); lathe([(0, 0), (.042, 0), (.044, .004), (.042, .01), (.02, .012)], loc, plain('base', '#1a1614', .4), scale=s); lathe([(.037, .013), (.039, .015), (.036, .03), (.024, .042), (.008, .047), (.0045, .047), (.0045, .054), (.009, .0555), (.0085, .06), (0, .0615)], loc, c, scale=s)
def sello(loc, rot=0, tilt=(0, 0), s=1):
    with grp(loc, rot, tilt, s): box((.062, .03, .008), (0, 0, .004), plain('goma', '#5a1512', .7), bev=.001); box((.066, .034, .016), (0, 0, .016), wood('mango', rough=.3), bev=.004); lathe([(.011, .023), (.008, .034), (.0075, .05), (.014, .068), (.016, .08), (.011, .092), (0, .096)], (0, 0, 0), wood('mango', rough=.3), 40)
def candado(loc, rot=0, tilt=(0, 0), s=1, open_=False):
    """a brass padlock standing upright, facing -Y"""
    with grp(loc, rot, tilt, s) as g:
        rbox(.05, .042, .02, .007, (0, .01, .021), laton(), (90, 0, 0), .003); z = .042 + (.012 if open_ else 0); tube([(-.016, 0, .038 if open_ else z - .004), (-.016, 0, z + .016), (-.011, 0, z + .028), (0, 0, z + .033), (.011, 0, z + .028), (.016, 0, z + .016), (.016, 0, z - .004)], .0042, cromo()); lathe([(0, 0), (.006, 0), (.006, .001), (0, .001)], (0, -.0101, .019), plain('bocallave', '#3a2c14', .5, 1), 24, (math.pi / 2, 0, 0)); box((.0018, .001, .007), (0, -.0115, .0175), plain('negro', '#050505', .9), bev=0)
    return g.e
def cadena(pts, L=.03, r=.0032, mat=None):
    """a chain along pts (straight pieces)"""
    m = mat or acero(); P = [Vector(p) for p in pts]; seg = [(b - a) for a, b in zip(P, P[1:])]; tot = sum(s.length for s in seg); step = L * .72; n = int(tot / step); k = 0; acc = 0; out = []
    base = None
    for i in range(n + 1):
        d = i * step
        while k < len(seg) - 1 and d > acc + seg[k].length: acc += seg[k].length; k += 1
        p = P[k] + seg[k].normalized() * (d - acc); q = seg[k].to_track_quat('X', 'Z')
        if base is None: o = torus(L * .3, r, (0, 0, 0), m); base = o.data; [v.co.__setitem__(0, v.co.x * 1.55) for v in base.vertices]
        else: o = obj('l', base)
        o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q @ Matrix.Rotation(math.radians(45 + 90 * (i % 2)), 4, 'X').to_quaternion(); o.location = p; out.append(o)
    return out
def poste(loc, h=1.5, r=.055, lean=(0, 0), seed=1, t='bark_brown_01', tint='#d8c8b4', top=True):
    """a rough round fence post"""
    rr = random.Random(seed); v = []; f = []; n = 28; m = 26
    for i in range(m + 1):
        for j in range(n): a = 2 * math.pi * j / n; z = h * i / m; q = r * (1 + .16 * noise.noise(Vector((math.cos(a) * 1.3 + seed * 5, math.sin(a) * 1.3, z * 2.2))) + .07 * noise.noise(Vector((math.cos(a) * 5, math.sin(a) * 5 + seed, z * 4)))) * (1 - .1 * z / h); v.append((q * math.cos(a) + .02 * math.sin(z * 2 + seed), q * math.sin(a), z))
        if i: f += [((i - 1) * n + j, (i - 1) * n + (j + 1) % n, i * n + (j + 1) % n, i * n + j) for j in range(n)]
    f.append(tuple(m * n + j for j in range(n))); o = mesh('poste', v, f, tex(t, .5, '2k', tint=tint), loc, (math.radians(lean[0]), math.radians(lean[1]), rr.uniform(0, 6)), False); smooth(o); o.data.polygons[-1].use_smooth = False; return o
def alambre(a, b, sag=.03, mat=None, barbs=.13, r=.0016, seed=1):
    """barbed wire between two points"""
    m = mat or plain('alambre', '#7d6a58', .5, .8); a, b = Vector(a), Vector(b); L = (b - a).length; rr = random.Random(seed)
    for ph in (0, math.pi):
        n = int(L / .025); tube([a.lerp(b, i / n) + Vector((0, .0022 * math.cos(i * 1.1 + ph), .0022 * math.sin(i * 1.1 + ph) - sag * 4 * (i / n) * (1 - i / n))) for i in range(n + 1)], r, m, smooth_=False)
    for k in range(1, int(L / barbs)):
        u = k * barbs / L; p = a.lerp(b, u) - Vector((0, 0, sag * 4 * u * (1 - u))); d = (b - a).normalized()
        for q in range(2): t = rr.uniform(0, 3.1); w = Vector((0, math.cos(t), math.sin(t))) * .015; tube([p - w + d * .004 * q, p + d * .004 * q, p + w + d * .006 * q], r * .8, m, smooth_=False)
def soga(pts, r=.007, col='#c8a874', closed=False):
    """a twisted rope"""
    t = kit3d._m.get('soga' + col)
    if not t: q = NT('soga' + col); w = q.n('ShaderNodeTexWave', bands_direction='DIAGONAL'); w.inputs['Scale'].default_value = 38; w.inputs['Distortion'].default_value = .6; q.l(q.map(), w.inputs[0]); q.l(q.ramp(w.outputs[1], [(.1, '#7a5c34'), (.6, col)]), q.b.inputs['Base Color']); q.set(Roughness=.9); q.bump(w.outputs[1], .8, .003); t = kit3d._m['soga' + col] = q.mat
    return tube(pts, r, t, closed=closed)
def rollo(loc, R=.13, n=7, r=.007, seed=2, h=.05, col='#c8a874'):
    """a coil of rope lying down"""
    rr = random.Random(seed); P = []
    for i in range(n * 14): a = i / 14 * 2 * math.pi; q = R * (1 + rr.uniform(-.05, .05) + .06 * math.sin(i * .37)); P.append((q * math.cos(a), q * math.sin(a) * .92, r + h * abs(math.sin(i * .11)) * i / (n * 14)))
    P += [(R * 1.5, -R * .4, r), (R * 2.1, -R * 1.1, r), (R * 2.6, -R * .9, r)]; o = soga(P, r, col); o.location = loc; return o
def sombrero(loc, rot=0, tilt=(0, 0), s=1, col='#dcc48e', band='#241a14'):
    """a palm-straw hat"""
    k = 'paja' + col
    if k not in kit3d._m:
        q = NT(k); a = q.n('ShaderNodeTexWave', bands_direction='Z', wave_type='RINGS', rings_direction='Z'); a.inputs['Scale'].default_value = 70; q.l(q.map(), a.inputs[0]); b = q.n('ShaderNodeTexNoise'); b.inputs['Scale'].default_value = 160; q.l(q.map(), b.inputs['Vector']); m = q.n('ShaderNodeMath', operation='MULTIPLY'); q.l(a.outputs[1], m.inputs[0]); q.l(b.outputs[0], m.inputs[1]); q.l(q.ramp(m.outputs[0], [(.05, '#a58548'), (.5, col)]), q.b.inputs['Base Color']); q.set(Roughness=.75); q.bump(m.outputs[0], .7, .002); kit3d._m[k] = q.mat
    m = kit3d._m[k]
    with grp(loc, rot, tilt, s) as g:
        o = lathe([(.19, .012), (.17, .002), (.13, .0), (.098, .004), (.092, .02), (.086, .08), (.078, .1), (.055, .108), (.03, .1), (0, .097)], (0, 0, 0), m, 96); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .0022
        for v in o.data.vertices:
            R = math.hypot(v.co.x, v.co.y)
            if R > .1: v.co.z += .1 * (R - .098) * (abs(v.co.x) / R) ** 2 * 3 - .018 * (R - .098) / .09 * (abs(v.co.y) / R) ** 2
            v.co.y *= 1.1
            if v.co.z > .09 and R < .06: v.co.z -= .02 * (1 - abs(v.co.x) / .06)
        c = lathe([(.0945, .012), (.0925, .034)], (0, 0, 0), plain('cinta' + band, band, .6), 96); c.scale = (1.005, 1.108, 1); q = c.modifiers.new('s', 'SOLIDIFY'); q.thickness = .0016
    return g.e
def cacao(loc, rot=0, s=1, col=('#b8531f', '#e0a02f'), tilt=(0, 0), seed=1):
    """a cacao pod lying down, along X"""
    v = []; f = []; n = 60; m = 34
    for i in range(m + 1):
        u = i / m; x = -.085 + .19 * u; R = .042 * math.sin(math.pi * min(1, .04 + u * .955)) ** .62 * (1 - .28 * u ** 3)
        for j in range(n): a = 2 * math.pi * j / n; q = R * (1 + .07 * math.cos(10 * a) * math.sin(math.pi * u) + .035 * math.cos(5 * a) + .05 * noise.noise(Vector((x * 60, math.cos(a) * 2 + seed, math.sin(a) * 2)))); v.append((x, q * math.cos(a), q * math.sin(a)))
        if i: f += [((i - 1) * n + j, i * n + j, i * n + (j + 1) % n, (i - 1) * n + (j + 1) % n) for j in range(n)]
    k = 'cacao' + col[0]
    if k not in kit3d._m: t = NT(k); t.l(t.ramp(t.noise(t.map(), 16, 9, .7), [(.35, col[0]), (.62, col[1])]), t.b.inputs['Base Color']); t.set(Roughness=.42, Coat_Weight=.2); t.bump(t.noise(t.map(), 90, 8, .75), .5, .002); kit3d._m[k] = t.mat
    with grp((loc[0], loc[1], loc[2] + .04 * s), rot, tilt, s) as g: mesh('cacao', v, f, kit3d._m[k], sm=True); tube([(-.08, 0, 0), (-.096, .002, .004), (-.112, .006, .003)], .0048, plain('tallo', '#5b4024', .8))
    return g.e
def pared(col='#cfe0d6', y=1.2, x=(-3, 3), z=(-.76, 2.2), hole=None, th=.16, t='painted_plaster_wall', s=2, frame='#f1ead8', shut=None, open_=(105, 105), sash=False, res='2k'):
    """a plaster wall at y (its room face), hole = (x centre, z centre, w, h) with a painted frame and, if shut is a colour, two louvred shutters folded outwards"""
    m = tex(t, s, res, tint=col) if t else paint('pared' + col, col, .8, .3, .6, .25); Y = y + th / 2; W = lambda a, b, c, d: b > a and d > c and box((b - a, th, d - c), ((a + b) / 2, Y, (c + d) / 2), m, bev=0)
    if not hole: W(x[0], x[1], z[0], z[1]); return
    hx, hz, w, h = hole; a, b, c, d = hx - w / 2, hx + w / 2, hz - h / 2, hz + h / 2; W(x[0], a, z[0], z[1]); W(b, x[1], z[0], z[1]); W(a, b, d, z[1]); W(a, b, z[0], c)
    fm = paint('marco' + frame, frame, .5, .45, 1.5, .12, '#9a7f58')
    for q in (a, b): box((.07, th + .05, h + .14), (q, Y, hz), fm)
    for q in (c, d): box((w + .2 if q == c else w + .14, th + (.12 if q == c else .05), .06 if q == c else .07), (hx, Y - (.03 if q == c else 0), q), fm)
    if sash: box((.035, .04, h), (hx, Y + .02, hz), fm); box((w, .04, .035), (hx, Y + .02, hz + h * .12), fm)
    if shut:
        sm = paint('hoja' + shut, shut, .5, .5, 1.2, .14, '#cbbd9f')
        for q, g_ in ((-1, open_[0]), (1, open_[1])):
            with grp((hx + q * w / 2, y + th + .03, hz), q * g_ if q > 0 else -g_): persiana(w / 2, h, (-q * w / 4, 0, 0), sm)
def agua(size_=(400, 400), y=200, z=0, col='#0f5e6e', scale=.6, bump=.35, dist=.12, deep=None, rough=.06):
    """sea or river: a rippled surface"""
    t = NT('agua' + col); v = t.map((1, 2.2, 1)); h = t.noise(v, scale, 10, .62, .4); t.set(Base_Color=srgb(col), Roughness=rough, Specular_IOR_Level=.6, IOR=1.33); t.bump(h, bump, dist); return ground(t.mat, size_, y, 0) if z == 0 else debajo(-z, ground, t.mat, size_, y, 0)
def botella(loc, col='#5a2c0c', h=.28, r=.037, label=None, lab='#efe4c8', ink='#6b1f16', cap='#b8912f', fill=.75, tapa=0, rot=0, seed=1):
    """a round bottle with a paper label and a cap (tapa: degrees the cap is crooked)"""
    k = 'vid' + col
    if k not in kit3d._m: t = NT(k); t.set(Base_Color=srgb(col), Transmission_Weight=1, Roughness=.02, IOR=1.3, Specular_IOR_Level=.6); kit3d._m[k] = t.mat
    with grp(loc, rot) as g:
        o = lathe([(0, .006), (r * .8, 0), (r, .008), (r, h * .58), (r * .93, h * .66), (r * .42, h * .77), (r * .36, h * .93), (r * .42, h * .94), (r * .42, h * .96), (r * .32, h * .96)], (0, 0, 0), kit3d._m[k]); lathe([(0, h * .955), (r * .4, h * .95), (r * .41, h * 1.035), (0, h * 1.04)], (0, 0, 0), plain('tapa' + cap, cap, .3, .8), 40, (math.radians(tapa), 0, 0))
        if label is not None:
            p = words(1200, 620, [(x, y_, kd, sz) for x, y_, kd, sz in label], lab, ink, ink, 6, seed) if isinstance(label, list) else label; z0, z1 = h * .17, h * .5; vs = []; fs = []; uv = []; n = 40
            for i in range(n + 1): a = math.radians(-90 + 150 * (i / n - .5)); vs += [((r + .0005) * math.cos(a), (r + .0005) * math.sin(a), z) for z in (z0, z1)]; uv += [(i / n, 0), (i / n, 1)]
            fs = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)]; m = D.meshes.new('lab'); m.from_pydata(vs, [], fs); u = m.uv_layers.new()
            for l in m.loops: u.data[l.index].uv = uv[l.vertex_index]
            smooth(obj('lab', m, picmat(p, .55)))
    return g.e
def baston(a, b, r=.011, mat=None):
    """a walking stick from the floor point a up to b, with a curved handle"""
    a, b = Vector(a), Vector(b); d = (b - a).normalized(); s = Vector((0, -1, 0)) if abs(d.x) > .2 else Vector((1, 0, 0)); L = (b - a).length; P = [a + d * (L * k / 6) for k in range(7)] + [b + d * .035 + s * .018, b + d * .05 + s * .055, b + d * .034 + s * .092, b - d * .005 + s * .104]; return tube(P, r, mat or wood('baston', '#2a1208', '#5b2b12', '#8a4a22', .25))
def casco(loc, rot=0, tilt=(0, 0), col='#e8b21a', s=1):
    """a builder's helmet"""
    m = plain('casco' + col, col, .3, 0, Coat_Weight=.5)
    with grp(loc, rot, tilt, s) as g:
        o = lathe([(.112, 0), (.114, .02), (.108, .06), (.09, .1), (.058, .128), (.025, .14), (0, .142)], (0, 0, .01), m, 96); o.scale = (1, 1.2, 1); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .003
        b = lathe([(.11, .012), (.126, .008), (.128, .005), (.11, .004)], (0, 0, 0), m, 96); b.scale = (1, 1.2, 1); v = lathe([(.0, .012), (.11, .008), (.115, .004), (0, .005)], (0, -.05, .001), m, 96); v.scale = (.95, 1.15, 1)
        for x in (-.03, 0, .03): tube([(x, -.128 + abs(x) * .4, .055), (x, -.09, .118), (x, -.03, .1525 - abs(x) * .12), (x, .04, .152 - abs(x) * .12), (x, .1, .112)], .0065, m)
    return g.e
def tierra(t='brown_mud_leaves_01', s=2, tint=None, size_=(60, 60), y=20, rough=.12, z=0): return debajo(-z, ground, tex(t, s, '2k', tint=tint), size_, y, rough) if z else ground(tex(t, s, '2k', tint=tint), size_, y, rough)
def foto(e, name): return [o for o in e.children_recursive if name in o.name]
def perfil(pts, ancho, loc, mat, rot=0, bev=.03):
    """a side outline (x, z) given thickness along y"""
    n = len(pts); m = D.meshes.new('perfil'); m.from_pydata([(x, -ancho / 2, z) for x, z in pts] + [(x, ancho / 2, z) for x, z in pts], [], [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)])
    bm = bmesh.new(); bm.from_mesh(m); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(m); bm.free(); o = obj('perfil', m, mat, loc, (0, 0, math.radians(rot))); return bevel(o, bev, 4) if bev else o
def luzmat(name, col, s):
    if name in kit3d._m: return kit3d._m[name]
    t = NT(name).set(Base_Color=srgb(col), Emission_Color=srgb(col), Emission_Strength=s); kit3d._m[name] = t.mat; return t.mat
def punto(loc, power, col=(1, .8, .55), r=.05):
    l = D.lights.new('p', 'POINT'); l.energy = power; l.color = col; l.shadow_soft_size = r; return obj('p', l, loc=loc)
def rueda(loc, R=.34, w=.22):
    lathe([(R * .6, -w / 2), (R * .93, -w / 2), (R, -w * .36), (R, w * .36), (R * .93, w / 2), (R * .6, w / 2)], loc, plain('goma2', '#141414', .8), 64, (math.pi / 2, 0, 0)); lathe([(0, .02), (R * .2, .03), (R * .5, -.02), (R * .62, .04), (R * .62, -w / 2)], (loc[0], loc[1] - w * .3, loc[2]), plain('aro', '#b9bcc0', .3, .9), 48, (math.pi / 2, 0, 0))
def ambulancia(loc, rot=0):
    w = plain('ambu', '#f1f1ec', .22, 0, Coat_Weight=.7); og = plain('naranja', '#e2571a', .35, 0, Coat_Weight=.4); gl = plain('vidrio', '#0d1418', .05, 0, Coat_Weight=1); bk = plain('neg', '#15161a', .6)
    with grp(loc, rot) as g:
        perfil([(-2.62, .42), (-2.66, .72), (-2.58, 1.02), (-2.3, 1.18), (-1.72, 1.32), (-1.12, 2.06), (-.98, 2.12), (-.9, 2.66), (2.6, 2.66), (2.62, .42)], 2.0, (0, 0, 0), w, bev=.06)
        for s in (-1, 1):
            Y = s * 1.004; box((3.5, .012, .3), (.86, Y, 1.28), og, bev=0); box((3.5, .012, .05), (.86, Y, 1.05), plain('azul', '#1d4f94', .35), bev=0)
            perfil([(-1.55, 1.38), (-1.08, 1.96), (-.98, 1.98), (-.98, 1.38)], .012, (0, Y, 0), gl, bev=0); box((.95, .014, .5), (1.7, Y, 1.95), gl, bev=.004)
            sheet(words(1500, 300, [('EMERGENCIAS', .52, 'sans', .62)], '#e2571a', '#ffffff'), 1.55, .28, (.28, Y + s * .009, 1.28), (90, 0, 0 if s < 0 else 180), thick=.001, rough=.3, n=2); sheet(words(700, 300, [('9-1-1', .5, 'sans', .85)], '#f1f1ec', '#c8261c'), .85, .36, (.1, Y + s * .007, 1.95), (90, 0, 0 if s < 0 else 180), thick=.001, rough=.3, n=2)
            for x in (-1.72, 1.55): lathe([(0, 0), (.42, 0)], (x, Y * 1.002, .42), bk, 48, (math.pi / 2, 0, 0)); rueda((x, s * .93, .35))
            box((.05, .32, .16), (-2.6, s * .72, .92), luzmat('faro', '#fff1d0', 14), bev=.02); punto((-2.95, s * .72, .9), 40, (1, .9, .7), .1); box((.04, .14, .1), (-2.6, s * .92, .72), luzmat('dir', '#ff8a1a', 5), bev=.01)
        o = perfil([(-1.68, 1.36), (-1.13, 2.03), (-1.15, 2.05), (-1.7, 1.38)], 1.7, (-.02, 0, .01), gl, bev=0)
        box((.08, 1.2, .14), (-2.62, 0, .84), bk, bev=.01); box((.1, 2.02, .16), (-2.64, 0, .5), plain('para', '#c9ccce', .4), bev=.03)
        for k, (y, c, n) in enumerate(((-.62, '#ff1408', 'r'), (-.22, '#1b46ff', 'a'), (.22, '#ff1408', 'r'), (.62, '#1b46ff', 'a'))): box((.24, .36, .14), (-.72, y, 2.74), luzmat('sir' + n, c, 22), bev=.03)
        punto((-1.0, -.7, 2.95), 60, (1, .08, .04), .1); punto((-1.0, .7, 2.95), 60, (.08, .2, 1), .1)
    return g.e
def piedra(loc, s=.05, mat=None, seed=1, sq=(1, .8, .65), rot=0, sub=5, rough=.35):
    """a broken stone"""
    o = ball(1, (0, 0, 0), mat, sub=sub); P = [Vector((random.Random(seed * 31 + k).gauss(0, 1), random.Random(seed * 17 + k).gauss(0, 1), random.Random(seed * 7 + k).gauss(0, 1))).normalized() for k in range(16)]
    for v in o.data.vertices:
        d = v.co.normalized(); r = min([1.1] + [(.74 + .2 * ((k * 7 + seed) % 5) / 5) / max(.05, d.dot(p)) for k, p in enumerate(P) if d.dot(p) > .05]); v.co = d * r * (1 + .05 * noise.noise(d * 5 + Vector((seed, 0, 0))))
        v.co = Vector((v.co.x * sq[0], v.co.y * sq[1], v.co.z * sq[2])) * s
    z = -min(v.co.z for v in o.data.vertices); o.location = (loc[0], loc[1], loc[2] + z - .002 * s / .05); o.rotation_euler = (0, 0, math.radians(rot)); return o
def larimar():
    if 'larimar' in kit3d._m: return kit3d._m['larimar']
    t = NT('larimar'); x = t.n('ShaderNodeTexVoronoi', feature='SMOOTH_F1'); x.inputs['Scale'].default_value = 26; n = t.n('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 18; n.inputs['Detail'].default_value = 8; t.l(t.map(), n.inputs['Vector']); m = t.n('ShaderNodeMix'); m.data_type = 'RGBA'; m.inputs[0].default_value = .12; t.l(t.map(), m.inputs[6]); t.l(n.outputs[1], m.inputs[7]); t.l(m.outputs[2], x.inputs['Vector'])
    t.l(t.ramp(x.outputs[0], [(.0, '#1c86a8'), (.3, '#4fb7cf'), (.55, '#a8e2ea'), (.8, '#f3fbfb')]), t.b.inputs['Base Color']); t.set(Roughness=.16, Coat_Weight=.6, Subsurface_Weight=.15); kit3d._m['larimar'] = t.mat; return t.mat
def ambar():
    if 'ambar' in kit3d._m: return kit3d._m['ambar']
    t = NT('ambar'); t.l(t.ramp(t.noise(t.map(), 22, 6), [(.3, '#b04a06'), (.7, '#f2a52c')]), t.b.inputs['Base Color']); t.set(Roughness=.08, Transmission_Weight=.75, IOR=1.4, Subsurface_Weight=.2); kit3d._m['ambar'] = t.mat; return t.mat
def lampara(loc, rot=0, s=1, power=4):
    e = model('Lantern_01', loc, rot, s); z = loc[2]; flame((loc[0], loc[1], z + .11 * s), .9 * s, power); return e
def camuflaje():
    if 'camu' in kit3d._m: return kit3d._m['camu']
    t = NT('camu'); r = t.n('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; e = r.color_ramp.elements
    for _ in range(2): e.new(.5)
    for el, (p, c) in zip(e, ((0, '#2b3320'), (.43, '#5b6a3c'), (.52, '#8a8458'), (.6, '#4b3a26'))): el.position = p; el.color = srgb(c)
    t.l(t.noise(t.map((1, 1.5, 1)), 9, 3, .55, .8), r.inputs[0]); t.l(r.outputs[0], t.b.inputs['Base Color']); t.set(Roughness=.9, Sheen_Weight=.3); w = t.n('ShaderNodeTexWave', bands_direction='DIAGONAL'); w.inputs['Scale'].default_value = 260; t.l(t.map(), w.inputs[0]); t.bump(w.outputs[1], .35, .0015); kit3d._m['camu'] = t.mat; return t.mat
def tela(w, d, h, loc, mat, rot=0, capas=3, seed=1):
    """a folded piece of clothing: soft layers"""
    rr = random.Random(seed)
    with grp(loc, rot) as g:
        for k in range(capas):
            t = h / capas; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=14, use_grid_fill=True); m = D.meshes.new('tela'); bm.to_mesh(m); bm.free(); a, b = w * rr.uniform(.95, 1), d * rr.uniform(.95, 1)
            for v in m.vertices:
                x, y, z = v.co; e = max(abs(x), abs(y)) * 2; q = .5 * (1 - .75 * max(0, e - .86) / .14 * (abs(z) * 2)); v.co = (x * a, y * b, (z * 2 * q) * t + .004 * noise.noise(Vector((x * 6 + seed, y * 6, k + z))) + .0025 * noise.noise(Vector((x * 18 + seed, y * 18, k))))
            smooth(obj('tela', m, mat, (rr.uniform(-.004, .004), rr.uniform(-.004, .004), t * (k + .5)), (0, 0, rr.uniform(-.02, .02))))
    return g.e
def bota(loc, rot=0, s=1, lado='l', col='#1a1715'):
    """a black leather combat boot (from the scanned boot), with its laces"""
    e = tinte(pick('rubber_boots', 'boots_' + lado, (0, 0, 0), 0, 1), col, 1, .42, 0, .8); bpy.context.view_layer.update(); pts = [o.matrix_world @ v.co for o in e.children_recursive if o.type == 'MESH' for v in o.data.vertices]
    top = .285
    for o in [o for o in e.children_recursive if o.type == 'MESH']:
        M = o.matrix_world; I = M.inverted()
        for v in o.data.vertices:
            p = M @ v.co
            if p.z > .13: p.z = .13 + (p.z - .13) * .66; v.co = I @ p
    pts = [Vector((p.x, p.y, p.z if p.z < .13 else .13 + (p.z - .13) * .66)) for p in pts]; cx = sum(p.x for p in pts) / len(pts); ya = [p.y for p in pts if p.z < .04]; yt = [p.y for p in pts if p.z > .24]; d = -1 if abs(min(ya)) > abs(max(ya)) + .0 and (min(yt) + max(yt)) / 2 > (min(ya) + max(ya)) / 2 else 1
    lc = plain('cordon', '#0c0b0a', .85); ojo = plain('ojal', '#4a4640', .35, .9); P = []
    for k in range(9):
        z = .085 + k * .0205; row = [p for p in pts if abs(p.z - z) < .009]
        for sg in (-1, 1):
            q = [p for p in row if abs(p.x - cx - sg * .017) < .009]
            if not q: continue
            b = min(q, key=lambda p: p.y * -d); P.append(((cx + sg * .017, b.y + d * .0025, z), k, sg)); torus(.0036, .0013, (cx + sg * .02, b.y + d * .0012, z), ojo, (90, 0, 0))
    T = {(k, sg): Vector(p) for p, k, sg in P}
    for k in range(8):
        for sg in (-1, 1):
            if (k, sg) in T and (k + 1, -sg) in T: a, b = T[(k, sg)], T[(k + 1, -sg)]; m = (a + b) / 2; m.y += d * .005; tube([a, m, b], .0021, lc)
    for o in [o for o in D.objects if o.parent is None and o.type in ('CURVE', 'MESH') and (o.name.startswith('tube') or o.name.startswith('Torus')) and o.get('b') is None and o.data.materials and o.data.materials[0] in (lc, ojo)]: o.parent = e; o['b'] = 1
    e.location = loc; e.rotation_euler = (0, 0, math.radians(rot)); e.scale = [s] * 3; return e
def ropa(w, d, h, loc, mat, rot=0, seed=1, pl=2):
    """one folded garment: a soft, thick, rounded bundle with visible fold lines on its front edge"""
    with grp(loc, rot) as g:
        for k in range(pl):
            t = h / pl; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=22, use_grid_fill=True); m = D.meshes.new('ropa'); bm.to_mesh(m); bm.free(); a, b = w * (1 - .02 * k), d * (1 - .015 * k)
            for v in m.vertices:
                x, y, z = v.co; ex, ey = abs(x) * 2, abs(y) * 2; r = lambda q: math.sqrt(max(0, 1 - max(0, (q - .9) / .1) ** 2)); th = .5 * min(r(ex), r(ey)) * 1.12 + .02; n = noise.noise(Vector((x * 4 + seed, y * 4, k * 3))) * .1 * h + noise.noise(Vector((x * 13 + seed, y * 9, k * 3))) * .035 * h
                v.co = (x * a + .006 * noise.noise(Vector((y * 6, z * 3, seed + k))), y * b + .006 * noise.noise(Vector((x * 6, z * 3, seed + 9 + k))), z * 2 * th * t + n)
            smooth(obj('ropa', m, mat, (0, 0, t * (k + .5)), (0, 0, .015 * (-1) ** k)))
    return g.e
def prenda(poly, mat, loc=(0, 0, 0), rot=0, grosor=.016, seed=1, arr=.012, n=60, m=90):
    """a garment hanging flat: outline (x, z), one stretch of cloth per row, soft folds and body"""
    z0, z1 = min(p[1] for p in poly), max(p[1] for p in poly); v = []; f = []; k = len(poly)
    for q in (-1, 1):
        for i in range(m + 1):
            z = z0 + 1e-4 + (z1 - z0 - 2e-4) * i / m; X = sorted(a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) for a, b in zip(poly, poly[1:] + poly[:1]) if (a[1] - z) * (b[1] - z) < 0); a, b = X[0], X[-1]
            for j in range(n + 1):
                u = j / n; x = a + (b - a) * u; e = math.sin(math.pi * u) ** .5 if 0 < u < 1 else 0; fall = (z1 - z) / (z1 - z0); y = arr * (.4 + fall) * math.sin(x * 38 + seed + 2 * noise.noise(Vector((x * 5, z * 3, seed)))) + .02 * fall * noise.noise(Vector((x * 3 + seed, z * 2, 0))) + .004 * noise.noise(Vector((x * 30, z * 22, seed))); v.append((x, y + q * grosor / 2 * e, z))
    s = (m + 1) * (n + 1)
    for q in (0, 1):
        for i in range(m):
            for j in range(n): a = q * s + i * (n + 1) + j; F = (a, a + 1, a + n + 2, a + n + 1); f.append(F if q == 0 else F[::-1])
    o = mesh('prenda', v, f, mat, loc, (0, 0, math.radians(rot)), True); w = o.modifiers.new('w', 'WELD'); w.merge_threshold = .0006; return o
def pinza(loc, rot=0):
    w = tex('teak_veneer', .2, '1k')
    with grp(loc, rot): [box((.011, .006, .072), (0, s * .0048, -.012), w, (s * .06, 0, 0), .0012) for s in (-1, 1)]; torus(.0055, .0011, (0, 0, .002), acero(), (0, 90, 0))
def silla(loc, rot=0, col='#ffffff'): return tinte(model('plastic_monobloc_chair_01', loc, rot, 1), col)
def saco(loc, rot=0, s=1, txt=None, seed=1, de_pie=False):
    """a full jute sack lying down (or standing), about 80 x 48 x 24 cm"""
    m = tex('hessian_230', .16, '1k', tint='#e8cfa0'); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=26, use_grid_fill=True); me = D.meshes.new('saco'); bm.to_mesh(me); bm.free()
    for v in me.vertices:
        x, y, z = v.co * 2; pil = (max(0, 1 - abs(x) ** 3.2) * max(0, 1 - abs(y) ** 3.2)) ** .42; n = noise.noise(Vector((x * 1.8 + seed, y * 1.8, z))) * .1 + noise.noise(Vector((x * 7 + seed, y * 7, z))) * .025; v.co = (x * .41 * (1 - .05 * (1 - pil)), y * .245 * (1 - .06 * abs(x)), z * .125 * (pil * (1 + n) + .04))
    with grp(loc, rot, (90, 0) if de_pie else (0, 0), s) as g:
        smooth(obj('saco', me, m, (0, 0, .11)))
        if txt:   # stencilled word, wrapped on the cloth
            i = D.images.load(words(1200, 420, [(txt, .5, 'sans', .62)], '#ffffff', '#3a2416')); t = NT('est' + txt + str(seed)); q = t.n('ShaderNodeTexImage'); q.image = i; t.l(t.co.outputs['UV'], q.inputs[0]); t.set(Base_Color=srgb('#40281a'), Roughness=.95); iv = t.n('ShaderNodeMath', operation='SUBTRACT'); iv.inputs[0].default_value = .86; t.l(q.outputs[0], iv.inputs[1]); t.l(iv.outputs[0], t.b.inputs['Alpha']); vs = []; fs = []; uv = []; bpy.context.view_layer.update()
            for a in range(41):
                for b in range(15): u, w = a / 40, b / 14; x, y = (u - .5) * .5, (w - .5) * .175; X, Yy = x / .41, y / .245; pil = (max(0, 1 - abs(X) ** 3.2) * max(0, 1 - abs(Yy) ** 3.2)) ** .42; n = noise.noise(Vector((X * 1.8 + seed, Yy * 1.8, 1))) * .1 + noise.noise(Vector((X * 7 + seed, Yy * 7, 1))) * .025; vs.append((x, y, .11 + .125 * (pil * (1 + n) + .04) + .0012)); uv.append((u, w))
            for a in range(40):
                for b in range(14): c = a * 15 + b; fs.append((c, c + 15, c + 16, c + 1))
            d = D.meshes.new('est'); d.from_pydata(vs, [], fs); l_ = d.uv_layers.new(); [l_.data[l.index].__setattr__('uv', uv[l.vertex_index]) for l in d.loops]; smooth(obj('est', d, t.mat))
    return g.e
def monte(y=600, h=260, seed=3, far=.4, haze='#a9c0cf'): return mountains(y, h, seed, far=far, haze=haze, col=('#24401f', '#4f7a3a'))
