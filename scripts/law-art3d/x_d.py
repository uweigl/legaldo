# helpers of agent d
from rd3d import *
import rd3d, bmesh
def ojo(i, u, strength=1, cam=None, res='2k', tilt=0, sat=1):
    """a real place around the scene; u (0-1) = the column of the panorama the camera (looking +Y) sees; cam = brightness of the backdrop itself"""
    sky(i, strength, 270 - 360 * u, res); t = bpy.context.scene.world.node_tree; bg = next(n for n in t.nodes if n.type == 'BACKGROUND'); m = next(n for n in t.nodes if n.type == 'MAPPING')
    if tilt:
        m2 = t.nodes.new('ShaderNodeMapping'); m2.inputs['Rotation'].default_value[0] = math.radians(tilt); c = next(n for n in t.nodes if n.type == 'TEX_COORD'); t.links.new(c.outputs['Generated'], m2.inputs[0]); t.links.new(m2.outputs[0], m.inputs[0])
    if cam is not None:
        lp = t.nodes.new('ShaderNodeLightPath'); x = t.nodes.new('ShaderNodeMapRange'); x.inputs[3].default_value = strength; x.inputs[4].default_value = cam; t.links.new(lp.outputs['Is Camera Ray'], x.inputs[0]); t.links.new(x.outputs[0], bg.inputs[1])
    if sat != 1:
        e = next(n for n in t.nodes if n.type == 'TEX_ENVIRONMENT'); h = t.nodes.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = sat; t.links.new(e.outputs[0], h.inputs['Color']); t.links.new(h.outputs[0], bg.inputs[0])
def grp(name, fn, loc=(0, 0, 0), rot=0, s=1, tilt=(0, 0)):
    """everything fn() makes, as one object standing at loc"""
    old = set(D.objects); fn(); e = D.objects.new(name, None); bpy.context.scene.collection.objects.link(e)
    for o in set(D.objects) - old:
        if o is not e and not o.parent: o.parent = e
    e.location = loc; e.rotation_euler = (math.radians(tilt[0]), math.radians(tilt[1]), math.radians(rot)); e.scale = [s] * 3; bpy.context.view_layer.update(); return e
def tubo(pts, r, mat, cyc=False, res=10, smoothit=True):
    c = D.curves.new('tubo', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 5; c.resolution_u = res
    s = c.splines.new('NURBS' if smoothit else 'POLY'); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    s.use_cyclic_u = cyc
    if smoothit: s.use_endpoint_u = not cyc; s.order_u = min(4, len(pts))
    return obj('tubo', c, mat)
def cinta(pts, w, mat, th=.0006, up=(0, 0, 1)):
    """a flat ribbon along pts, width w across 'up'"""
    v = []; f = []; U = Vector(up)
    P = [Vector(p) for p in pts]; Q = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        for k in range(8): t = k / 8; Q.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    Q.append(P[-1])
    for i, p in enumerate(Q):
        t = (Q[min(i + 1, len(Q) - 1)] - Q[max(0, i - 1)]).normalized(); s = t.cross(U).normalized() if t.cross(U).length > 1e-3 else Vector((1, 0, 0)); v += [p - s * w / 2, p + s * w / 2]
        if i: b = 2 * i; f.append((b - 2, b, b + 1, b - 1))
    o = mesh('cinta', v, f, mat, sm=True); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = th; return o
def tela(name, col, scale=1, rough=.85, sheen=.4, trama=900, bump=.25):
    if name in kit3d._m: return kit3d._m[name]
    t = NT(name); v = t.map(); a = t.n('ShaderNodeTexWave', bands_direction='X'); a.inputs['Scale'].default_value = trama * scale / 6; b = t.n('ShaderNodeTexWave', bands_direction='Y'); b.inputs['Scale'].default_value = trama * scale / 6
    t.l(v, a.inputs[0]); t.l(v, b.inputs[0]); m = t.n('ShaderNodeMath', operation='ADD'); t.l(a.outputs[1], m.inputs[0]); t.l(b.outputs[1], m.inputs[1])
    c = srgb(col); n = t.noise(v, 6, 6, .7); mx = t.n('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = [x * .8 for x in c[:3]] + [1]; mx.inputs[7].default_value = [min(1, x * 1.12) for x in c[:3]] + [1]; t.l(n, mx.inputs[0]); t.l(mx.outputs[2], t.b.inputs['Base Color'])
    t.set(Roughness=rough, Sheen_Weight=sheen); t.bump(m.outputs[0], bump, .0006); kit3d._m[name] = t.mat; return t.mat
def vidrio(name='vidrio', col='#ffffff', rough=.02, thin=True, alpha=.12):
    """clear glass that lets light through (thin: a mix with transparent, cheap and clean)"""
    if name in kit3d._m: return kit3d._m[name]
    t = NT(name); t.set(Base_Color=srgb(col), Roughness=rough, IOR=1.45)
    if not thin: t.set(Transmission_Weight=1)
    else:
        tr = t.n('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = srgb(col); gl = t.n('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = rough; fr = t.n('ShaderNodeLayerWeight'); fr.inputs[0].default_value = .35
        mr = t.n('ShaderNodeMapRange'); mr.inputs[3].default_value = alpha * .4; mr.inputs[4].default_value = .75; t.l(fr.outputs[1], mr.inputs[0]); mx = t.n('ShaderNodeMixShader'); t.l(mr.outputs[0], mx.inputs[0]); t.l(tr.outputs[0], mx.inputs[1]); t.l(gl.outputs[0], mx.inputs[2])
        out = next(n for n in t.t.nodes if n.type == 'OUTPUT_MATERIAL'); t.l(mx.outputs[0], out.inputs[0])
    kit3d._m[name] = t.mat; return t.mat
def carton(name='carton', col='#b98d5c'):
    if name in kit3d._m: return kit3d._m[name]
    t = NT(name); v = t.map(); n = t.noise(v, 9, 10, .75); w = t.n('ShaderNodeTexWave', bands_direction='X'); w.inputs['Scale'].default_value = 45; t.l(v, w.inputs[0]); c = [int(col[i:i + 2], 16) for i in (1, 3, 5)]; h = lambda k: '#%02x%02x%02x' % tuple(max(0, min(255, int(x * k))) for x in c)
    t.l(t.ramp(n, [(.3, h(.86)), (.55, col), (.8, h(1.12))]), t.b.inputs['Base Color']); t.set(Roughness=.82); t.bump(w.outputs[1], .12, .001); kit3d._m[name] = t.mat; return t.mat
def resma(w, h, t, loc, rot=0, col='#efe7d3', n=None, jit=.0025, seed=1, mess=1):
    """a pile of real sheets, thickness t"""
    r = random.Random(seed); n = n or max(4, min(40, int(t / .0012))); k = t / n; P = [paper('papel%d%s' % (i, col), c) for i, c in enumerate((col, '#%02x%02x%02x' % tuple(int(int(col[j:j + 2], 16) * .93) for j in (1, 3, 5))))]
    def f():
        for i in range(n): box((w, h, k * .8), (r.gauss(0, jit), r.gauss(0, jit), k * (i + .5)), P[r.random() < .3], (0, 0, r.gauss(0, .006 * mess)), 0)
    return grp('resma', f, loc, rot)
def expediente(title, loc, rot=0, w=.24, h=.335, t=.03, col='#c9a469', ribbon=None, seed=1, sub=None, tilt=(0, 0)):
    """a bulging case file: manila folder, sheets, printed label, optional ribbon tied across"""
    m = carton('manila' + col, col)
    def f():
        box((w, h, .0012), (0, 0, .0006), m, bev=0); resma(w * .95, h * .95, t, (.002, 0, .0014), 0, '#e9e0c8', seed=seed, jit=.003); o = box((w, h, .0012), (-.002, .002, t + .003), m, (0, .012, .01), 0); box((.0012, h, t + .002), (-w / 2 - .001, 0, t / 2 + .001), m, bev=0)
        L = [(title, .3 if sub else .5, 'serifb', .3)] + ([(sub, .7, 'serif', .22)] if sub else []); sheet(words(900, 380, L, '#f3ead2', '#2b2118', '#7a5a3a', 6, seed), w * .72, w * .3, (-.002, h * .16, t + .0046), (0, 0, 1.5), .002)
        if ribbon:
            z = t + .0052
            for a in ((1, 0), (0, 1)):
                L_ = (w if a[0] else h) / 2 + .001; Y = 0 if a[1] else -h * .12; pts = [(-L_ * a[0], -L_ * a[1] + Y * a[0], .001), (-L_ * a[0], -L_ * a[1] + Y * a[0], z), (0, Y if a[0] else -h * .12, z + .0008), (L_ * a[0], L_ * a[1] + Y * a[0], z), (L_ * a[0], L_ * a[1] + Y * a[0], .001)]; tubo(pts, .0022, ribbon, smoothit=False)
            for s in (-1, 1): cinta([(0, -h * .12, z + .002), (s * .022, -h * .12 + .012, z + .014), (s * .036, -h * .12 + .004, z + .004), (s * .018, -h * .12 - .004, z + .003), (0, -h * .12, z + .003)], .007, ribbon); cinta([(0, -h * .12, z + .003), (s * .02, -h * .12 - .02, z + .003), (s * .034, -h * .12 - .05, z + .0008)], .007, ribbon)
            ball(.005, (0, -h * .12, z + .003), ribbon, (1, 1, .7))
    return grp('expediente', f, loc, rot, tilt=tilt)
def sello(loc, rot=0, tilt=(0, 0), col='#6b2f16', s=1):
    """an office rubber stamp with a turned wooden handle"""
    def f():
        w = wood('sellow' + col, '#2c1008', col, '#a5613a', .25, 2, 4); box((.062, .034, .016), (0, 0, .014), w, bev=.003); box((.06, .032, .006), (0, 0, .003), plain('goma', '#7a1f1c', .8), bev=.001)
        lathe([(.0001, .022), (.009, .022), (.0075, .03), (.006, .04), (.0085, .055), (.0135, .068), (.0145, .078), (.011, .088), (.0001, .092)], (0, 0, 0), w, 40)
    return grp('sello', f, loc, rot, s, tilt)
def pluma(loc, rot=0, col='#14213d', L=.135, open_=True):
    """a fountain pen lying on its side"""
    def f():
        g = plain('oro', '#c9a24a', .22, 1); b = plain('resina' + col, col, .14, Coat_Weight=1)
        lathe([(0, .0), (.0052, .001), (.0062, .02), (.0064, .078), (.0058, .082)], (0, 0, .0066), b, 32, (0, math.pi / 2, 0)); lathe([(.0066, .078), (.0066, .082)], (0, 0, .0066), g, 32, (0, math.pi / 2, 0)); lathe([(.0055, .082), (.0046, .1), (.0052, .108)], (0, 0, .0066), plain('negro', '#0c0c0e', .2, Coat_Weight=1), 32, (0, math.pi / 2, 0))
        mesh('plumin', [(.106, -.0042, .0085), (.106, .0042, .0085), (.118, .0035, .0085), (.131, 0, .0072), (.118, -.0035, .0085), (.112, 0, .0105)], [(0, 5, 4), (5, 3, 4), (5, 2, 3), (1, 2, 5), (0, 1, 5)], g)
    return grp('pluma', f, loc, rot)
def boli(loc, rot=0, col='#1d4e9e', tilt=(0, 0)):
    def f(): lathe([(0, 0), (.0038, .001), (.0042, .01), (.0042, .11), (.003, .125), (.0008, .134), (.0003, .137)], (0, 0, .0044), plain('boli' + col, col, .3, Coat_Weight=.5), 20, (0, math.pi / 2, 0)); lathe([(.0045, 0), (.0045, .04), (.0044, .041)], (0, 0, .0045), plain('bolicap', '#e8e8e8', .25, 1), 20, (0, math.pi / 2, 0)); box((.035, .002, .0015), (.022, 0, .0098), plain('bolicap', '#e8e8e8', .25, 1), bev=.0005)
    return grp('boli', f, loc, rot, tilt=tilt)
def cafe(loc, rot=0, col='#f3efe6', s=1, plato=True, borde='#2f6f8f'):
    """a small cup of black coffee on its saucer"""
    def f():
        c = plain('loza' + col, col, .18, Coat_Weight=.6); b = plain('borde' + borde, borde, .25, Coat_Weight=.5); z = .008 if plato else 0
        if plato: lathe([(0, .002), (.035, .002), (.037, 0), (.04, .002), (.063, .012), (.0645, .0135), (.062, .0135), (.04, .005), (0, .005)], (0, 0, 0), c, 72); lathe([(.0625, .0137), (.0652, .0138), (.0645, .0115)], (0, 0, 0), b, 72)
        lathe([(0, 0), (.02, 0), (.022, .003), (.029, .02), (.033, .045), (.034, .052), (.0325, .052), (.0315, .045), (.0275, .021), (.02, .005), (0, .004)], (0, 0, z), c, 72); lathe([(.0335, .049), (.0348, .0525), (.0322, .0527)], (0, 0, z), b, 72)
        lathe([(0, .043), (.029, .043), (.0311, .0438)], (0, 0, z), plain('cafe', '#1a0a04', .06, Coat_Weight=1), 48); tubo([(.031, 0, z + .043), (.045, 0, z + .046), (.052, 0, z + .034), (.044, 0, z + .018), (.028, 0, z + .016)], .0032, c)
    return grp('cafe', f, loc, rot, s)
def sombra_palma(loc, rot=(0, 0, 0), n=5, s=1, seed=3):
    """fronds out of frame whose shadow falls into it"""
    r = random.Random(seed)
    for i in range(n): o = D.objects.new('gobo', frond_mesh(rnd=r, droop=r.uniform(.7, 1.2))); bpy.context.scene.collection.objects.link(o); o.data.materials.append(leafmat('gobo', '#2f6420', '#6f9a3a')) if not o.data.materials else 0; o.location = loc; o.rotation_euler = (rot[0] + r.uniform(-.3, .3), rot[1] + r.uniform(-.3, .3), rot[2] + i * 1.1); o.scale = [s] * 3; o.visible_camera = False
def saco(loc, text=None, rot=0, w=.5, h=.75, d=.26, col='#ffffff', ink='#7a2b1c', seed=1, tie=True, tilt=(0, 0), lie=False, img=None, mat=None):
    """a full jute sack standing (or lying) with stencilled words"""
    r = random.Random(seed); v = []; f = []; uv = []; n = 64; m = 48
    for j in range(m + 1):
        q = j / m; fat = (math.sin(math.pi * min(1, q * 1.02 + .0)) ** .35) if q < .8 else 1; k = min(1, (q / .07)) ** .5 if q < .07 else 1
        if tie and q > .8: k = max(.2, 1 - ((q - .8) / .1) ** 1.0 * .8) if q < .9 else .2 + (q - .9) * 3.2
        bel = 1 + .1 * math.sin(math.pi * min(1, q / .8)) - .08 * q
        for i in range(n):
            a = 2 * math.pi * i / n; e = .62; cx = math.copysign(abs(math.cos(a)) ** e, math.cos(a)); sy = math.copysign(abs(math.sin(a)) ** .8, math.sin(a)); kx = k if q < .8 or not tie else k * .9; p = Vector((cx * w / 2 * kx * bel, sy * d / 2 * (k if q < .8 else max(k, .25)) * bel, q * h))
            z = p * 5 + Vector((seed * 9, 0, 0)); p += Vector((cx, sy, 0)) * (noise.noise(z) * .035 + noise.noise(z * 2.3) * .012); 
            if tie and q > .78: p += Vector((cx, sy, 0)) * .012 * math.sin(a * 9 + seed) * min(1, (q - .78) / .1)
            p.z += noise.noise(z * .7) * .02 * q; v.append(p)
    for j in range(m):
        for i in range(n): f.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    f.append(tuple(range(n))[::-1]); o = mesh('saco', v, f, None, sm=True); me = o.data; U = me.uv_layers.new()
    for l in me.loops: p = me.vertices[l.vertex_index].co; U.data[l.index].uv = (p.x / w + .5, p.z / h)
    b = mat or tex('hessian_230', .25, '1k', tint=col); t = b.copy(); T = t.node_tree; pb = next(x for x in T.nodes if x.type == 'BSDF_PRINCIPLED')
    if text or img:
        ls = [text] if isinstance(text, str) else text; ph = img or words(700, int(700 * h / w), [(x, .5 + .12 * (i - (len(ls) - 1) / 2), 'sans', .1) for i, x in enumerate(ls)], '#ffffff', ink); im = T.nodes.new('ShaderNodeTexImage'); im.image = D.images.load(ph); im.extension = 'EXTEND'; uvn = T.nodes.new('ShaderNodeUVMap'); T.links.new(uvn.outputs[0], im.inputs[0])
        src = pb.inputs['Base Color'].links[0].from_socket; mx = T.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; geo = T.nodes.new('ShaderNodeNewGeometry'); tc = T.nodes.new('ShaderNodeTexCoord'); sp = T.nodes.new('ShaderNodeSeparateXYZ'); T.links.new(tc.outputs['Object'], sp.inputs[0]); lt = T.nodes.new('ShaderNodeMath'); lt.operation = 'LESS_THAN'; lt.inputs[1].default_value = 0; T.links.new(sp.outputs[1], lt.inputs[0]); T.links.new(lt.outputs[0], mx.inputs[0]); T.links.new(src, mx.inputs[6]); T.links.new(im.outputs[0], mx.inputs[7]); T.links.new(mx.outputs[2], pb.inputs['Base Color'])
    me.materials.append(t); sb = o.modifiers.new('ss', 'SUBSURF'); sb.levels = sb.render_levels = 1
    if tie: k = lathe([(w * .105, h * .885), (w * .115, h * .9), (w * .105, h * .915)], (0, 0, 0), plain('soga', '#8a6a3c', .9), 32); k.scale = (1, .75, 1); k.parent = o
    o.location = loc; o.rotation_euler = (math.radians(tilt[0] + (90 if lie else 0)), math.radians(tilt[1]), math.radians(rot)); return o
def etiqueta(text, loc, rot=(0, 0, 0), w=.09, h=.045, col='#e8d3a2', ink='#2b2118', string=None, kind='serifb', k=.42):
    """a card tag with an eyelet; string = points of the thread from the eyelet"""
    T = [text] if isinstance(text, str) else text; n = len(T); p = words(900, int(900 * h / w), [(x, (i + .5) / n * .8 + .1, kind, k / n ** .85, None, .56) for i, x in enumerate(T)], col, ink, None, 5)
    o = sheet(p, w, h, loc, rot, .004, .0008); a = lathe([(.0022, 0), (.0042, .0004), (.0042, .0012), (.0022, .0014)], (-w * .43, 0, 0), plain('ojal', '#b8862f', .3, 1), 20); a.parent = o
    if string: tubo(string, .0007, plain('hilo', '#d8c9a5', .9))
    return o
def cojin(w, d, h, mat, loc=(0, 0, 0), rot=0, e=.18, wr=.006, fr=9, seed=1, sag=0, n=72, zflat=.35):
    """a soft pad: rounded rectangle with creases (folded cloth, cushion, mattress); e small = square corners; stands on z"""
    v = []; f = []; m = 22
    def sg(x, p): return math.copysign(abs(x) ** p, x)
    for j in range(m + 1):
        b = -math.pi / 2 + math.pi * j / m
        for i in range(n):
            a = 2 * math.pi * i / n; x = w / 2 * sg(math.cos(b), zflat) * sg(math.cos(a), e); y = d / 2 * sg(math.cos(b), zflat) * sg(math.sin(a), e); z = h / 2 * sg(math.sin(b), .8); v.append((x, y, z))
    for j in range(m):
        for i in range(n): f.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    o = mesh('cojin', v, f, mat, (loc[0], loc[1], loc[2] + h / 2), (0, 0, math.radians(rot)), True); rm = o.modifiers.new('r', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = max(.0022, min(w, d) / 90); rm.use_smooth_shade = True
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); me = D.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me; s = Vector((seed * 3.1, seed * 1.7, seed))
    for q in me.vertices:
        p = q.co; k = noise.noise(Vector((p.x * fr, p.y * fr * .5, p.z * fr * .4)) + s) + .6 * (1 - 2 * abs(noise.noise(Vector((p.x * fr * 1.3 + p.y * fr, p.y * fr * .6, p.z * 3)) + s * 2))) ; p.z += wr * k * (1 if p.z > -h * .3 else .1) - sag * ((abs(p.x) / (w / 2)) ** 3 * .5 + (abs(p.y) / (d / 2)) ** 3 * .5) * (p.z > -h * .3); p.x += wr * .5 * noise.noise(p * fr * .8 + s * 3); p.y += wr * .5 * noise.noise(p * fr * .8 + s * 5)
    for q in me.polygons: q.use_smooth = True
    if not me.materials: me.materials.append(mat)
    return o
def prenda(col, loc, rot=0, w=.25, d=.19, h=.03, seed=1, mat=None):
    """a folded garment: two or three soft layers with their folds to the front"""
    mt = mat or tela('ropa' + col, col, 1.2); r = random.Random(seed)
    def f():
        k = 3
        for i in range(k): cojin(w * r.uniform(.96, 1), d * r.uniform(.94, 1), h / k * 1.25, mt, (r.uniform(-.005, .005), r.uniform(-.004, .004), h / k * i * .95), r.uniform(-1.5, 1.5), .16, .003, 11, seed * 7 + i, .002)
    return grp('prenda', f, loc, rot)
def calculadora(loc, rot=0, num='0.00', s=1, tilt=(0, 0)):
    def f():
        b = plain('calc', '#2c3138', .45); box((.105, .15, .016), (0, 0, .009), b, bev=.006); box((.092, .034, .004), (0, .05, .018), plain('calcm', '#14171b', .25), bev=.002)
        sheet(words(800, 260, [(num, .52, 'sans', .62, None, .62)], '#a9b59a', '#1b2416'), .08, .025, (0, .05, .0203), rough=.15, n=2)
        K = ['C', '%', '÷', '×', '7', '8', '9', '−', '4', '5', '6', '+', '1', '2', '3', '=', '0', '.', '±', '√']
        for i, k in enumerate(K):
            x, y = -.036 + .024 * (i % 4), .02 - .0195 * (i // 4); c = '#d2552e' if k == 'C' else '#565e69' if i % 4 == 3 or i < 4 else '#e4e2da'; box((.019, .0145, .006), (x, y, .0185), plain('tecla' + c, c, .5), bev=.002)
            sheet(words(120, 90, [(k, .5, 'sans', .66)], c, '#20242a' if c == '#e4e2da' else '#ffffff'), .013, .0095, (x, y, .0218), rough=.5, n=2, thick=.0001)
    return grp('calc', f, loc, rot, s, tilt)
def bolsa_vivero(loc, planta, k=0, h=.16, r=.055, ps=1, seed=1, rot=0):
    """a black nursery bag with soil and a seedling (planta = a scanned plant whose copies are made by plantas())"""
    rr = random.Random(seed); v = []; f = []; n = 28; m = 10
    for j in range(m + 1):
        q = j / m; R = r * (1 - .1 * (1 - q) ** 3) * (1 + .05 * rr.uniform(-1, 1))
        for i in range(n): a = 2 * math.pi * i / n; w = 1 + .05 * noise.noise(Vector((math.cos(a) * 2, math.sin(a) * 2, q * 4 + seed * 5))) * 2; v.append((R * w * math.cos(a), R * w * math.sin(a), h * q + (.006 * noise.noise(Vector((math.cos(a) * 3, math.sin(a) * 3, seed))) * 2 if j == m else 0)))
    for j in range(m):
        for i in range(n): f.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    o = mesh('funda', v, f, plain('funda', '#141414', .32), loc, (0, 0, rot), True)
    ball(r * .97, (loc[0], loc[1], loc[2] + h * .88), tex('brown_mud_leaves_01', .3, '1k', tint='#a58b74'), (1, 1, .16), sub=4)
    if planta: q = planta(k); q.location = (loc[0], loc[1], loc[2] + h * .9); q.scale = [ps * rr.uniform(.85, 1.2)] * 3; q.rotation_euler = (rr.uniform(-.08, .08), rr.uniform(-.08, .08), rr.uniform(0, 6.3))
    return o
def plantas(i, zmin=0):
    """returns f(k): a fresh linked copy (an empty) of the k-th plant of the scanned set i, standing on its foot"""
    from mathutils import Matrix
    src = model(i); bpy.context.view_layer.update(); L = []
    for o in [o for o in src.children_recursive if o.type == 'MESH']:
        M = o.matrix_world.copy(); P = [M @ q.co for q in o.data.vertices]; z0 = min(p.z for p in P); lo = [p for p in P if p.z < z0 + .02 * max(.5, max(q.z for q in P) - z0)]; cx = sum(p.x for p in lo) / len(lo); cy = sum(p.y for p in lo) / len(lo); L.append((o.data, Matrix.Translation((-cx, -cy, -z0)) @ M))
    for o in src.children_recursive: o.hide_render = True
    def f(k):
        me, M = L[k % len(L)]; e = D.objects.new('planta', None); bpy.context.scene.collection.objects.link(e); o = D.objects.new('p', me); bpy.context.scene.collection.objects.link(o); o.parent = e; o.matrix_local = M; return e
    f.n = len(L); f.h = [max((M @ q.co).z for q in me.vertices) for me, M in L]; return f
def frasco(loc, h=.1, r=.024, col='#7a3a0c', label=None, tapa='#f2f2ee', seed=1, lcol='#f7f4ea'):
    """an amber medicine bottle with a printed label"""
    m = kit3d._m.get('ambar' + col)
    if not m: t = NT('ambar' + col); t.set(Base_Color=srgb(col), Roughness=.08, Transmission_Weight=.55, Coat_Weight=.8); m = kit3d._m['ambar' + col] = t.mat
    def f():
        lathe([(0, 0), (r * .9, 0), (r, .003), (r, h * .7), (r * .92, h * .77), (r * .6, h * .81), (r * .6, h * .84)], (0, 0, 0), m, 48); lathe([(0, h * .83), (r * .72, h * .83), (r * .74, h * .84), (r * .74, h), (r * .7, h * 1.01), (0, h * 1.01)], (0, 0, 0), plain('tapa' + tapa, tapa, .45), 48)
        if label:
            p = words(900, 500, [(x, .26 + .24 * i, 'sans' if i == 0 else 'serif', .17 if i == 0 else .12) for i, x in enumerate(label)], lcol, '#1d3557', None); n = 28; v = []; F = []; uv = []; A = 2.2
            for i in range(n + 1):
                a = -math.pi / 2 - A / 2 + A * i / n
                for z in (h * .14, h * .62): v.append(((r + .0004) * math.cos(a), (r + .0004) * math.sin(a), z)); uv.append((i / n, 0 if z < h * .3 else 1))
                if i: b = 2 * i; F.append((b - 2, b, b + 1, b - 1))
            o = mesh('etq', v, F, picmat(p, .6), sm=True); U = o.data.uv_layers.new()
            for l in o.data.loops: U.data[l.index].uv = uv[l.vertex_index]
    return grp('frasco', f, loc, random.Random(seed).uniform(-14, 14))
def laptop(loc, rot=0, scr=None, glow=1.4, ang=108, col='#9da2a8'):
    """a slim modern laptop, open; scr = picture for the screen (16:10)"""
    def f():
        m = plain('alu' + col, col, .32, .9); k = plain('teclas', '#17191c', .55); box((.32, .222, .013), (0, 0, .0075), m, bev=.005); box((.285, .1, .001), (0, .035, .0138), plain('pozo', '#25282c', .5), bev=0)
        for r_ in range(5):
            n = 14; w = .278 / n
            for i in range(n):
                if r_ == 4 and 3 < i < 10:
                    if i == 4: box((w * 6 - .003, .0155, .002), (-.139 + w * 7, .035 + .038 - .0192 * r_, .0148), k, bev=.0008)
                    continue
                box((w - .003, .0155, .002), (-.139 + w * (i + .5), .035 + .038 - .0192 * r_, .0148), k, bev=.0008)
        box((.1, .062, .0006), (0, -.066, .0139), plain('pad', '#8b9096', .25, .7), bev=.0002)
        a = math.radians(ang - 90); H = .21; e = grp('tapa', lambda: (box((.32, .006, H), (0, .003, H / 2), m, bev=.0028), box((.314, .001, H - .008), (0, -.0004, H / 2), plain('bisel', '#0b0c0e', .12, Coat_Weight=1), bev=0), sheet(scr, .3, .1875, (0, -.0012, H / 2 + .002), (90, 0, 0), rough=.12, glow=glow, n=2, thick=.0002) if scr else None), (0, .108, .014)); e.rotation_euler = (-a, 0, 0)
    return grp('laptop', f, loc, rot)
def candado(loc, rot=0, s=1, lie=True, open_=False):
    """a brass padlock"""
    def f():
        b = plain('laton3', '#c79a3e', .27, 1); a = plain('acero', '#d4d7da', .16, 1); box((.05, .02, .042), (0, 0, .021), b, bev=.006); box((.044, .0206, .002), (0, 0, .034), plain('ranura', '#6a4d1a', .5, .8), bev=0)
        z = .012 if open_ else 0; tubo([(-.016, 0, .036), (-.016, 0, .058 + z), (-.0155, 0, .078 + z), (0, 0, .084 + z), (.0155, 0, .078 + z), (.016, 0, .058 + z), (.016, 0, (.036 if not open_ else .054))], .0042, a); lathe([(0, 0), (.0055, 0), (.0055, .0006), (0, .0006)], (0, -.0102, .014), plain('ojo-c', '#4a3510', .4, .9), 24, (math.pi / 2, 0, 0)); box((.0016, .001, .006), (0, -.0108, .014), plain('negro', '#0c0c0e', .2), bev=0)
    e = grp('candado', f, loc, rot, s); 
    if lie: e.rotation_euler = (math.radians(-90), 0, math.radians(rot)); e.location.z += .0102 * s
    return e
def llave(loc, rot=0, s=1, col='#c9a24a', viejo=False):
    def f():
        m = plain('llave' + col, col, .25, 1); 
        lathe([(.0075, -.0011), (.0125, -.0011), (.0125, .0011), (.0075, .0011), (.0075, -.0011)], (0, 0, .0012), m, 40); box((.04, .0052, .0022), (.031, 0, .0012), m, bev=.0004); [box((.0032, .004 + .0015 * (i % 2), .0019), (.034 + i * .0045, -.0036, .0012), m, bev=.0003) for i in range(4)]
    return grp('llave', f, loc, rot, s)
def sobre(loc, lines=(), rot=0, w=.235, h=.165, col='#e3c795', seed=1, lacre=None, tilt=(0, 0), t=.006):
    """a sealed envelope lying on its face or back; lacre = colour of a wax seal over the flap"""
    def f():
        m = carton('sobre' + col, col); p = words(1200, int(1200 * h / w), [(x, y, k, z) for x, y, k, z in lines], col, '#2a2a2a', None, 4, seed); cojin(w, h, t, m, (0, 0, 0), 0, .07, .0012, 8, seed, .003, 96, .22); 
        o = sheet(p, w * .955, h * .94, (0, 0, t + .0006), thick=.0002, n=8)
        if lacre:
            fl = mesh('solapa', [(-w * .475, h * .47, t + .001), (w * .475, h * .47, t + .001), (w * .06, -h * .04, t + .0025), (-w * .06, -h * .04, t + .0025)], [(0, 3, 2, 1)], m); q = fl.modifiers.new('s', 'SOLIDIFY'); q.thickness = .0006
            c = plain('lacre' + lacre, lacre, .25, Coat_Weight=.6); v = []; F = []; n = 40; prof = [(0, .0022), (.0085, .0022), (.0095, .0034), (.0125, .0036), (.0148, .0018), (.0152, 0)]
            for i in range(n): a = 2 * math.pi * i / n; k = 1 + .1 * noise.noise(Vector((math.cos(a) * 1.5, math.sin(a) * 1.5, seed))) * 2; v += [(r_ * k * math.cos(a), -h * .03 + r_ * k * math.sin(a), t + .0028 + z) for r_, z in prof]
            for i in range(n):
                for j in range(len(prof) - 1): A, B = i * 6 + j, ((i + 1) % n) * 6 + j; F.append((A, B, B + 1, A + 1))
            mesh('lacre', v, F, c, sm=True)
    return grp('sobre', f, loc, rot, tilt=tilt)
def isla(path=None, w=1800, h=1250):
    """an old-style chart of Hispaniola; returns the picture's path"""
    from PIL import Image, ImageDraw, ImageFilter; from rd3d import font
    C = [(-71.75, 19.71), (-71.64, 19.9), (-71.27, 19.86), (-71.02, 19.93), (-70.7, 19.8), (-70.45, 19.77), (-70.2, 19.64), (-69.97, 19.67), (-69.87, 19.52), (-69.85, 19.35), (-69.6, 19.32), (-69.2, 19.35), (-69.14, 19.27), (-69.35, 19.19), (-69.62, 19.21), (-69.63, 19.11), (-69.4, 19.09), (-69.05, 19.0), (-68.65, 18.9), (-68.32, 18.61), (-68.45, 18.36), (-68.62, 18.13), (-68.72, 18.3), (-68.95, 18.37), (-69.3, 18.42), (-69.65, 18.45), (-69.9, 18.46), (-70.12, 18.24), (-70.35, 18.24), (-70.55, 18.22), (-70.56, 18.42), (-70.72, 18.43), (-70.74, 18.33), (-71.02, 18.28), (-71.1, 18.12), (-71.12, 17.93), (-71.4, 17.62), (-71.6, 17.75), (-71.68, 17.95), (-71.77, 18.04), (-72.1, 18.22), (-72.55, 18.19), (-73.2, 18.2), (-73.65, 18.14), (-73.9, 18.03), (-74.45, 18.33), (-74.4, 18.6), (-74.1, 18.65), (-73.6, 18.54), (-73.1, 18.45), (-72.6, 18.5), (-72.35, 18.55), (-72.4, 18.75), (-72.72, 18.95), (-72.74, 19.12), (-72.68, 19.42), (-73.0, 19.6), (-73.4, 19.82), (-73.1, 19.92), (-72.6, 19.86), (-72.2, 19.77), (-71.95, 19.72)]
    X = lambda lo: w * (.1 + .8 * (lo + 74.6) / 6.5); Y = lambda la: h * (.5 - (la - 18.93) * .8 * w / h / 6.5 * 1.06); r = random.Random(4); P = []
    for i, a in enumerate(C):
        b = C[(i + 1) % len(C)]; n = max(2, int(math.dist(a, b) * 28))
        for k in range(n): u = k / n; P.append((X(a[0] + (b[0] - a[0]) * u) + r.uniform(-3, 3), Y(a[1] + (b[1] - a[1]) * u) + r.uniform(-3, 3)))
    im = Image.open(words(w, h, [], '#dfc48d', '#4a2f18', None, 60, 3)); d = ImageDraw.Draw(im); K = '#4a2f18'
    for k in range(16): a = k * math.pi / 8 + .1; cx, cy = w * .8, h * .79; d.line((cx, cy, cx + 3000 * math.cos(a), cy + 3000 * math.sin(a)), fill='#c3a36c', width=2)
    for q in range(9, 0, -2): o = Image.new('L', (w, h), 0); ImageDraw.Draw(o).polygon(P, fill=255); o = o.filter(ImageFilter.MaxFilter(1 + q * 4 if (1 + q * 4) % 2 else q * 4 + 2)); im.paste(('#b99a62', '#cfb27c')[(q // 2) % 2], mask=o)
    d = ImageDraw.Draw(im); d.polygon(P, fill='#ecd9a8'); d.line(P + [P[0]], fill=K, width=5, joint='curve'); T = [(X(-72.8) + 62 * math.cos(a / 8), Y(20.06) + 12 * math.sin(a / 8)) for a in range(51)]; d.polygon(T, fill='#ecd9a8', outline=K); d.ellipse((X(-68.72), Y(18.2), X(-68.6), Y(18.12)), fill='#ecd9a8', outline=K, width=3)
    for (a, b, n) in (((-71.6, 19.3), (-70.2, 18.75), 26), ((-71.4, 19.72), (-70.2, 19.5), 13), ((-71.6, 18.65), (-71.1, 18.6), 7), ((-69.9, 18.98), (-68.95, 18.8), 11), ((-73.9, 18.4), (-72.4, 18.35), 14), ((-72.8, 19.5), (-72.0, 19.4), 9)):
        for i in range(n):
            u = i / max(1, n - 1); x = X(a[0] + (b[0] - a[0]) * u) + r.uniform(-10, 10); y = Y(a[1] + (b[1] - a[1]) * u) + r.uniform(-16, 16); s = r.uniform(12, 22); d.polygon([(x - s, y), (x, y - s * 1.3), (x + s, y)], fill='#d9bf88', outline=K); [d.line((x + q * s * .22, y - s * (1.05 - .24 * q), x + q * s * .22 + 3, y - 2), fill='#8a6638', width=2) for q in range(1, 4)]
    for R_ in ([(-70.9, 19.05), (-70.95, 19.35), (-71.2, 19.55), (-71.6, 19.78), (-71.68, 19.88)], [(-70.6, 19.1), (-70.3, 19.15), (-69.9, 19.15), (-69.65, 19.15)], [(-70.6, 18.75), (-70.75, 18.55), (-71.0, 18.35), (-71.05, 18.28)], [(-69.95, 18.8), (-69.9, 18.6), (-69.88, 18.46)]): d.line([(X(a) + r.uniform(-3, 3), Y(b)) for a, b in R_], fill='#6b7f79', width=5, joint='curve')
    F = lambda k, z: font(k, z)
    for t, lo, la, ks, sz in (('Santo Domingo', -69.75, 18.58, 'serifi', 34), ('Santiago', -70.62, 19.5, 'serifi', 30), ('La Vega', -70.42, 19.27, 'serifi', 28), ('Puerto Plata', -70.6, 19.93, 'serifi', 28), ('Azua', -70.72, 18.52, 'serifi', 28), ('Higüey', -68.75, 18.62, 'serifi', 28)): d.text((X(lo), Y(la)), t, font=F(ks, sz), fill=K, anchor='mm')
    for lo, la in ((-69.9, 18.5), (-70.68, 19.42), (-70.53, 19.2), (-70.7, 19.77), (-70.73, 18.46), (-68.72, 18.55)): d.ellipse((X(lo) - 7, Y(la) - 7, X(lo) + 7, Y(la) + 7), fill='#9a2f1e')
    d.text((X(-71.3), h * .115), 'LA ESPAÑOLA', font=F('serifb', 92), fill=K, anchor='mm'); d.text((X(-70.9), h * .91), 'Mar Caribe', font=F('serifi', 62), fill='#5d5434', anchor='mm'); d.text((X(-69.1), h * .23), 'Océano Atlántico', font=F('serifi', 46), fill='#5d5434', anchor='mm')
    cx, cy = w * .9, h * .8
    for k in range(16): a = k * math.pi / 8 - math.pi / 2; L_ = (105, 38, 62, 38)[k % 4]; e = .16; d.polygon([(cx, cy), (cx + 22 * math.cos(a - e * 3), cy + 22 * math.sin(a - e * 3)), (cx + L_ * math.cos(a), cy + L_ * math.sin(a))], fill='#9a2f1e' if k % 4 == 0 else K); d.polygon([(cx, cy), (cx + 22 * math.cos(a + e * 3), cy + 22 * math.sin(a + e * 3)), (cx + L_ * math.cos(a), cy + L_ * math.sin(a))], fill='#ecd9a8', outline=K)
    d.rectangle((28, 28, w - 28, h - 28), outline=K, width=7); d.rectangle((48, 48, w - 48, h - 48), outline=K, width=2)
    for k in range(24): (k % 2) and d.rectangle((28 + (w - 56) * k / 24, 28, 28 + (w - 56) * (k + 1) / 24, 48), fill=K); (k % 2) and d.rectangle((28 + (w - 56) * k / 24, h - 48, 28 + (w - 56) * (k + 1) / 24, h - 28), fill=K)
    p = path or os.path.join(PH, f'isla{os.getpid()}.png'); im.save(p); return p
def avion(loc, rot=0, s=1, raya='#1b6fa8'):
    """a small airliner: nose to -Y, wheels on z=0, about 33 m long"""
    def f():
        t = NT('fuselaje' + raya); sp = t.n('ShaderNodeSeparateXYZ'); t.l(t.co.outputs['Object'], sp.inputs[0]); mr = t.n('ShaderNodeMapRange'); mr.inputs[1].default_value = -2; mr.inputs[2].default_value = 2; t.l(sp.outputs[0], mr.inputs[0]); rp = t.ramp(mr.outputs[0], [(0, '#aab2b8'), (.33, raya), (.40, '#d6402e'), (.425, '#f4f5f3')]); t.t.nodes[-1].color_ramp.interpolation = 'CONSTANT'; t.l(rp, t.b.inputs['Base Color']); t.set(Roughness=.22, Coat_Weight=.6); t.bump(t.noise(t.map((1, 1, .3)), 1.2, 3), .05, .02)
        wh = plain('avb', '#eef0ef', .25, Coat_Weight=.5); gr = plain('avg', '#aeb5ba', .3, .5); dk = plain('avd', '#0c1116', .08, Coat_Weight=1); z0 = 3.5
        pf = [(0, 0), (.35, .12), (.75, .5), (1.15, 1.2), (1.5, 2.2), (1.78, 3.5), (1.93, 5), (1.95, 7), (1.95, 21), (1.88, 23.5), (1.62, 26), (1.2, 28.8), (.7, 31.4), (.3, 33), (0, 33.2)]
        o = lathe(pf, (0, 0, z0), t.mat, 72, (-math.pi / 2, 0, 0)); o.rotation_euler = (-math.pi / 2, 0, 0); o.data.transform(__import__('mathutils').Matrix.Rotation(-math.pi / 2, 4, 'Z')); 
        # after the roll, object x runs up: the stripe follows it
        o.rotation_euler = (0, 0, 0); from mathutils import Matrix; M = Matrix(((0, 1, 0, 0), (0, 0, 1, 0), (1, 0, 0, 0), (0, 0, 0, 1))); o.matrix_world = Matrix.Translation((0, 0, z0)) @ M
        for sx in (-1, 1):
            for i in range(38):
                y = 6.2 + i * .47
                if abs(y - 13.5) < .2: continue
                box((.05, .24, .34), (sx * 1.925, y, z0 + .42), dk, (0, sx * -.22 * -1, 0), .02)
            for y in (4.9, 24.4): box((.03, .85, 1.9), (sx * 1.915, y, z0 + .1), gr, bev=.01) if 0 else None
            for k, (y, x, w_) in enumerate(((1.62, .42, .7), (1.95, 1.02, .75), (2.5, 1.4, .6))): q = ball(1, (sx * x, y, z0 + .72), dk, (.36, .3, .2), (.6, 0, sx * (.5 + .35 * k)), 3)
        def ala(pts, th, mat, x0=0, vert=False):
            v = []; f = []; N = 12; pr = [(0, 0)] + [(k / N, .6 * th * (2.97 * math.sqrt(k / N) - 1.26 * k / N - 3.52 * (k / N) ** 2 + 2.84 * (k / N) ** 3 - 1.01 * (k / N) ** 4)) for k in range(1, N + 1)]; ring = pr + [(a, -b) for a, b in pr[-2:0:-1]]
            for (x, y, z, c) in pts: v += [(x, y + a * c, z + b * c) if not vert else (b * c, y + a * c, z) for a, b in ring]
            n = len(ring)
            for i in range(len(pts) - 1): f += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
            f.append(tuple(range((len(pts) - 1) * n, len(pts) * n))); mesh('ala', v, f, mat, sm=True)
        for sx in (-1, 1):
            ala([(sx * 1.2, 10.8, z0 - 1.05, 6.6), (sx * 6, 13.6, z0 - .7, 3.7), (sx * 16, 18.6, z0 + .25, 1.5)], .13, gr); ala([(sx * 16, 18.6, z0 + .25, 1.5), (sx * 16.5, 19.6, z0 + 1.9, .7)], .1, plain('alt' + raya, raya, .3)); ala([(sx * .4, 28.3, z0 + .9, 3.2), (sx * 6, 31.6, z0 + 1.3, 1.3)], .1, gr)
            e = [(.72, 0), (.98, -.06), (1.08, .15), (1.12, 1), (1.02, 2.6), (.72, 3.5), (.6, 3.5)]; a = lathe(e, (sx * 5.4, 10.3, z0 - 1.75), wh, 48, (-math.pi / 2, 0, 0)); lathe([(.97, .02), (.9, .1), (.86, .5), (0, .55)], (sx * 5.4, 10.3, z0 - 1.75), dk, 48, (-math.pi / 2, 0, 0)); lathe([(0, .12), (.12, .22), (.28, .52)], (sx * 5.4, 10.3, z0 - 1.75), gr, 24, (-math.pi / 2, 0, 0)); box((.25, 2.6, .7), (sx * 5.4, 12.6, z0 - .85), gr, bev=.08)
            for k in range(18): b_ = 2 * math.pi * k / 18; box((.13, .03, .6), (sx * 5.4 + .55 * math.sin(b_), 10.75, z0 - 1.75 + .55 * math.cos(b_)), plain('fan', '#3b4147', .3, .9), (0, b_, .5), 0)
            for y in (15.4,): box((.2, .2, 1.6), (sx * 2.5, y, 1.4), gr, bev=.03); [lathe([(0, 0), (.3, 0), (.32, .05), (.55, .07), (.56, .2), (.55, .33), (.32, .35), (0, .35)], (sx * 2.5 + q, y, .56), plain('llanta', '#17181a', .75), 40, (0, math.pi / 2, 0)) for q in (-.45, .1)]
        ala([(0, 26, z0 + 1.4, 6.2), (0, 27.8, z0 + 2.4, 4.6), (0, 31.6, z0 + 7.2, 2.2)], .1, plain('alt' + raya, raya, .3), vert=True)
        box((.16, .16, 1.9), (0, 4.6, 1.2), gr, bev=.03); [lathe([(0, 0), (.2, 0), (.36, .05), (.37, .12), (.36, .2), (.2, .22), (0, .22)], (q, 4.6, .37), plain('llanta', '#17181a', .75), 40, (0, math.pi / 2, 0)) for q in (-.32, .1)]
    return grp('avion', f, loc, rot, s)
import x_d_a as A, x_d_b as B, x_d_c as C
def cachimba(loc, rot=0, s=1):
    """a hookah: blue glass base, brass stem, clay bowl, coiled hose; not lit"""
    def f():
        br = plain('laton5', '#c79a3e', .2, 1); g = kit3d._m.get('vid-azul')
        if not g: t = NT('vid-azul'); t.set(Base_Color=srgb('#2f7fc4'), Roughness=.03, Transmission_Weight=.8, IOR=1.3, Coat_Weight=1); g = kit3d._m['vid-azul'] = t.mat
        lathe([(0, .004), (.05, .002), (.062, .006), (.075, .03), (.078, .055), (.066, .09), (.04, .125), (.026, .15), (.024, .18), (.029, .19), (.025, .19), (.02, .18)], (0, 0, 0), g, 72); 
        for z in (.05, .062): lathe([(.0775, z - .002), (.0792, z), (.0775, z + .002)], (0, 0, 0), br, 72)
        lathe([(.0, .175), (.03, .175), (.032, .185), (.024, .2), (.014, .21), (.012, .235), (.022, .25), (.026, .262), (.022, .275), (.011, .29), (.009, .33), (.016, .345), (.018, .355), (.011, .37), (.009, .41), (.014, .42), (.012, .435), (0, .435)], (0, 0, 0), br, 64)
        lathe([(.012, .432), (.05, .436), (.066, .442), (.068, .446), (.05, .441), (.012, .438)], (0, 0, 0), br, 64); lathe([(0, .44), (.012, .442), (.014, .46), (.026, .476), (.031, .498), (.029, .5), (.024, .482), (0, .478)], (0, 0, 0), plain('barro', '#8a3f26', .75), 48)
        lathe([(0, 0), (.008, 0), (.0075, .04), (.0095, .045), (.0095, .06), (0, .06)], (.012, 0, .262), br, 32, (0, math.radians(68), 0)); h = NT('manguera'); w = h.n('ShaderNodeTexWave', bands_direction='Z'); w.inputs['Scale'].default_value = 60; w.inputs['Distortion'].default_value = 2; h.l(h.map(), w.inputs[0]); h.l(h.ramp(w.outputs[1], [(.4, '#7a1420'), (.6, '#c9a24a')]), h.b.inputs['Base Color']); h.set(Roughness=.6)
        P = [(.065, 0, .284), (.13, -.01, .29), (.19, -.03, .2), (.2, -.07, .06), (.16, -.12, .012), (.04, -.15, .011), (-.09, -.12, .011), (-.13, -.02, .011), (-.08, .09, .012), (.05, .11, .012), (.15, .03, .013), (.16, -.08, .02), (.08, -.17, .012), (-.04, -.19, .011)]; tubo(P, .0085, h.mat, res=16); lathe([(0, 0), (.009, 0), (.011, .03), (.0085, .08), (.0055, .13), (.0065, .14), (0, .14)], (-.04, -.19, .0115), wood('boquilla', '#1c0a04', '#4a2210', '#7a4522', .25, 2, 6), 32, (0, math.radians(-90), .1))
    return grp('cachimba', f, loc, rot, s)
def domino(a, b, loc, rot=0, tilt=(0, 0)):
    from PIL import Image, ImageDraw
    k = 'dom%d%d' % (a, b); p = kit3d._m.get(k)
    if not p:
        p = words(300, 600, [], '#f7f2e4'); im = Image.open(p); d = ImageDraw.Draw(im); d.line((40, 300, 260, 300), fill='#222', width=8); Q = {0: [], 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 3, 6, 2, 5, 8]}
        for n, y0 in ((a, 0), (b, 300)):
            for q in Q[n]: x, y = 75 + 75 * (q % 3), y0 + 75 + 75 * (q // 3); d.ellipse((x - 24, y - 24, x + 24, y + 24), fill='#1a1a1a')
        im.save(p); kit3d._m[k] = p
    return grp('ficha', lambda: (box((.026, .052, .009), (0, 0, .0045), plain('hueso', '#f4eedd', .3, Coat_Weight=.4), bev=.002), sheet(p, .023, .048, (0, 0, .0093), rough=.3, n=2, thick=.0001)), loc, rot, tilt=tilt)
def cactus(loc, h=3, n=5, seed=1, r=.09):
    """a branching columnar cactus of the dry north-west"""
    q = random.Random(seed); m = kit3d._m.get('cactus')
    if not m: t = NT('cactus'); t.l(t.ramp(t.noise(t.map(), 3, 6, .7), [(.3, '#3f5f35'), (.7, '#7f9a5a')]), t.b.inputs['Base Color']); t.set(Roughness=.6); m = kit3d._m['cactus'] = t.mat
    def col(p, H, R, lean=(0, 0)):
        v = []; f = []; S = 48; K = 14
        for j in range(K + 1):
            u = j / K; rr = R * (min(1, (1 - u) * 7) ** .5) * (1 + .06 * math.sin(u * 23 + seed))
            for i in range(S): a = 2 * math.pi * i / S; w = rr * (1 + .16 * math.cos(a * 8)); v.append((p[0] + w * math.cos(a) + lean[0] * min(1, u * 5) ** .5, p[1] + w * math.sin(a) + lean[1] * min(1, u * 5) ** .5, p[2] + H * u))
        for j in range(K): f += [(j * S + i, j * S + (i + 1) % S, (j + 1) * S + (i + 1) % S, (j + 1) * S + i) for i in range(S)]
        mesh('cac', v, f, m, sm=True)
    def f():
        col((0, 0, 0), h, r)
        for i in range(n): a = q.uniform(0, 6.28); z = h * q.uniform(.2, .55); L = r * 3.2; col((0, 0, z), (h - z) * q.uniform(.6, 1.05), r * .8, (L * math.cos(a), L * math.sin(a)))
    return grp('cactus', f, loc, q.uniform(0, 360))
def morro(loc, w=700, h=240, seed=3):
    """El Morro of Montecristi: a flat-topped hill rising from the coast"""
    v = []; f = []; n = 180; m = 70
    for i in range(n + 1):
        for j in range(m + 1):
            x = (i / n - .5) * 2; y = (j / m - .5) * 2; d = math.hypot(x / 1.0, y / .8) + .1 * noise.noise(Vector((x * 2.5, y * 2.5, seed))) + .05 * noise.noise(Vector((x * 7, y * 7, seed))); k = max(0, min(1, (.95 - d) / .55)); z = h * (k ** .85 if k < 1 else 1) * (.92 + .1 * noise.noise(Vector((x * 1.6, y * 1.6, 5)))) + h * .09 * noise.noise(Vector((x * 9, y * 9, seed))) * min(1, k * 4) + h * .05 * noise.noise(Vector((x * 26, y * 26, seed))) * min(1, k * 4); v.append((loc[0] + x * w / 2, loc[1] + y * w / 2, loc[2] + z - 1))
    for i in range(n):
        for j in range(m): a = i * (m + 1) + j; f.append((a, a + m + 1, a + m + 2, a + 1))
    t = NT('morro'); g = t.n('ShaderNodeNewGeometry'); s = t.n('ShaderNodeSeparateXYZ'); t.l(g.outputs['Normal'], s.inputs[0]); nn = t.noise(t.map(), .03, 14, .75); mx = t.n('ShaderNodeMath', operation='ADD'); t.l(s.outputs[2], mx.inputs[0]); t.l(nn, mx.inputs[1]); t.l(t.ramp(mx.outputs[0], [(.55, '#b08f68'), (.95, '#8a8a52'), (1.0, '#5f7a40')]), t.b.inputs['Base Color']); t.set(Roughness=1, Specular_IOR_Level=0); t.bump(t.noise(t.map(), .06, 14, .8), 1, 7)
    e = t.n('ShaderNodeEmission'); e.inputs[0].default_value = srgb('#b8cbdc'); e.inputs[1].default_value = .7; z = t.n('ShaderNodeMixShader'); z.inputs[0].default_value = .22; o = next(q for q in t.t.nodes if q.type == 'OUTPUT_MATERIAL'); t.l(t.b.outputs[0], z.inputs[1]); t.l(e.outputs[0], z.inputs[2]); t.l(z.outputs[0], o.inputs[0]); return mesh('morro', v, f, t.mat, sm=True)
def posa(i, loc, rot=0, tilt=(0, 0), s=1, only=None):
    """a scanned model, tilted, set down so that it rests on loc and is centred there"""
    e = model(i, (0, 0, 0), rot, s, tilt=tilt, only=only); b = size(e); e.location = (loc[0] - (b[0][0] + b[0][1]) / 2, loc[1] - (b[1][0] + b[1][1]) / 2, loc[2] - b[2][0]); bpy.context.view_layer.update(); return e
def uno(i, k, loc, rot=0, tilt=(0, 0), s=1):
    """only the k-th mesh of a scanned set, standing at loc"""
    src = model(i); L = [o for o in src.children_recursive if o.type == 'MESH']; o = L[k]; q = D.objects.new('u', o.data); bpy.context.scene.collection.objects.link(q); M = o.matrix_world.copy(); P = [M @ Vector(c) for c in o.bound_box]
    from mathutils import Matrix
    c = Vector((sum(p.x for p in P) / 8, sum(p.y for p in P) / 8, sum(p.z for p in P) / 8)); e = D.objects.new('uno', None); bpy.context.scene.collection.objects.link(e); q.parent = e; q.matrix_local = Matrix.Translation(-c) @ M
    for x in L: x.hide_render = True
    e.rotation_euler = (math.radians(tilt[0]), math.radians(tilt[1]), math.radians(rot)); e.scale = [s] * 3; bpy.context.view_layer.update(); z = min((q.matrix_world @ Vector(c)).z for c in q.bound_box); e.location = (loc[0], loc[1], loc[2] - z); bpy.context.view_layer.update(); return e
def maletin(loc, rot=0, s=1, k='02', tilt=(0, 0)):
    """the scanned vintage suitcase standing (k 01 = with travel stickers, 02 = plain green); .69 x .22 x .57 m"""
    from mathutils import Matrix
    src = model('vintage_suitcase'); L = [o for o in src.children_recursive if o.type == 'MESH' and f'_{k}_' in o.name]; P = [o.matrix_world @ Vector(c) for o in L for c in o.bound_box]; c = Vector(((min(p.x for p in P) + max(p.x for p in P)) / 2, (min(p.y for p in P) + max(p.y for p in P)) / 2, min(p.z for p in P))); e = D.objects.new('maletin', None); bpy.context.scene.collection.objects.link(e)
    for o in src.children_recursive: o.hide_render = True
    for o in L: q = D.objects.new('q', o.data); bpy.context.scene.collection.objects.link(q); q.parent = e; q.matrix_local = Matrix.Translation(-c) @ o.matrix_world
    e.location = loc; e.rotation_euler = (math.radians(tilt[0]), math.radians(tilt[1]), math.radians(rot)); e.scale = [s] * 3; bpy.context.view_layer.update(); return e
def birrete8(loc, rot=0, s=1, borla='#7a1f8a'):
    """the eight-sided cap of Dominican lawyers, with its pompon"""
    def f():
        t = NT('birrete-n'); t.set(Base_Color=srgb('#121214'), Roughness=.85, Sheen_Weight=.7); t.bump(t.noise(t.map(), 400, 3), .3, .0008); m = t.mat; R = [(.088, 0), (.09, .012), (.094, .04), (.101, .075), (.105, .098), (.1, .104), (.05, .109), (0, .111)]; o = lathe(R, (0, 0, 0), m, 8)
        for p in o.data.polygons: p.use_smooth = False
        bevel(o, .003, 3); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .002
        for i in range(8): a = 2 * math.pi * i / 8; tubo([((r + .001) * math.cos(a), (r + .001) * math.sin(a), z) for r, z in R[:6]] + [(0, 0, .112)], .0012, m, smoothit=False)
        g = plain('borla8' + borla, borla, .6, Sheen_Weight=.6); r = random.Random(2)
        for i in range(260): d = Vector((r.gauss(0, 1), r.gauss(0, 1), abs(r.gauss(0, 1)) * .9)).normalized(); tubo([(0, 0, .112), Vector((0, 0, .112)) + d * .02, Vector((0, 0, .11)) + d * .036 - Vector((0, 0, .008 * (1 - d.z)))], .0009, g)
    return grp('birrete8', f, loc, rot, s)
def pelo(o, dens, L, ancho, dirf, colf, seed=1, mats=None, r0=.00028):
    """real hair on mesh o: dirf(p, n) -> direction, L(p) -> length, colf(p, rnd) -> index of the material"""
    import numpy as np
    me = o.data; me.calc_loop_triangles(); R = np.random.default_rng(seed); rn = random.Random(seed); T = np.array([tuple(t.vertices) for t in me.loop_triangles]); V = np.array([v.co for v in me.vertices]); N = np.array([v.normal for v in me.vertices]); A_ = V[T[:, 0]]; B_ = V[T[:, 1]]; C_ = V[T[:, 2]]; ar = np.linalg.norm(np.cross(B_ - A_, C_ - A_), axis=1) / 2; n = int(ar.sum() * dens); k = R.choice(len(T), n, p=ar / ar.sum()); u = R.random(n); v = R.random(n); f = u + v > 1; u[f] = 1 - u[f]; v[f] = 1 - v[f]
    P = A_[k] + (B_[k] - A_[k]) * u[:, None] + (C_[k] - A_[k]) * v[:, None]; Q = N[T[k, 0]] * (1 - u - v)[:, None] + N[T[k, 1]] * u[:, None] + N[T[k, 2]] * v[:, None]; G = [[] for _ in mats]; K = 5
    for i in range(n):
        p = Vector(P[i]); q = Vector(Q[i]).normalized(); l = L(p) * rn.uniform(.75, 1.2)
        if l <= 0: continue
        d = dirf(p, q); d = d - q * d.dot(q); d = d.normalized() if d.length > 1e-5 else Vector((0, 0, -1)); cl = noise.noise(p * 60) * .35; w = Vector((rn.gauss(0, .16), rn.gauss(0, .16), rn.gauss(0, .16))) + q.cross(d) * cl; pts = []
        for j in range(K): t = j / (K - 1); lift = ancho * (t - .45 * t * t); pts.append(p + (d + w) * (l * t) * (.35 + .65 * t if t else 0) + q * (l * lift))
        G[colf(p, rn)].append(pts)
    for g, m in zip(G, mats):
        if not g: continue
        h = D.hair_curves.new('pelo'); h.add_curves([K] * len(g)); h.points.foreach_set('position', np.array(g, np.float32).reshape(-1)); ra = np.tile(np.array([1, .95, .8, .55, .12], np.float32) * r0, len(g)); h.points.foreach_set('radius', ra); h.materials.append(m); q = D.objects.new('pelo', h); bpy.context.scene.collection.objects.link(q); q.parent = o.parent; q.location = o.location
def pelomat(name, col, rough=.35):
    m = D.materials.new(name); m.use_nodes = True; T = m.node_tree; b = T.nodes.new('ShaderNodeBsdfHairPrincipled'); b.parametrization = 'COLOR'; b.inputs['Color'].default_value = srgb(col); b.inputs['Roughness'].default_value = rough; b.inputs['Radial Roughness'].default_value = .4; b.inputs['Random Roughness'].default_value = .2
    out = next(x for x in T.nodes if x.type == 'OUTPUT_MATERIAL'); T.links.new(b.outputs[0], out.inputs[0]); return m
def perro_dormido(loc, rot=0, s=1, dens=420000):
    """a caramel street dog asleep, curled, its head on its paws toward -Y; about .5 m"""
    from mathutils import Matrix
    def f():
        E = []
        def cap(a, b, r1, r2, n=7):
            for i in range(n): t = i / (n - 1); E.append((Vector(a).lerp(Vector(b), t), (r1 + (r2 - r1) * t,) * 3))
        def el(c, r): E.append((Vector(c), r))
        el((-.09, .07, .088), (.105, .085, .088)); el((-.02, .1, .09), (.105, .083, .09)); el((.06, .1, .092), (.1, .088, .092)); el((.13, .055, .092), (.095, .1, .092)); el((.15, -.01, .062), (.07, .085, .062)); el((-.14, .045, .085), (.07, .075, .08)); el((.02, .03, .06), (.12, .07, .055))
        cap((.13, -.05, .035), (.03, -.095, .022), .03, .019); cap((.03, -.095, .022), (-.02, -.103, .02), .021, .021)
        cap((-.1, .0, .045), (-.11, -.1, .026), .034, .022); cap((-.11, -.1, .025), (-.105, -.155, .021), .021, .024); cap((-.17, .0, .045), (-.205, -.09, .026), .034, .022); cap((-.205, -.09, .025), (-.21, -.15, .021), .021, .024)
        cap((-.13, .05, .115), (-.165, -.01, .105), .066, .056); el((-.168, -.035, .098), (.06, .064, .054)); el((-.198, -.05, .083), (.034, .04, .034)); el((-.136, -.05, .083), (.034, .04, .034)); cap((-.166, -.075, .082), (-.163, -.138, .063), .037, .0235); el((-.163, -.09, .062), (.03, .045, .02))
        cap((.205, .03, .05), (.215, -.06, .03), .028, .022); cap((.215, -.06, .03), (.15, -.135, .024), .022, .017); cap((.15, -.135, .024), (.07, -.155, .02), .017, .009)
        bm = bmesh.new()
        for c, r in E: bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1, matrix=Matrix.Translation(c) @ Matrix.Diagonal((*r, 1)))
        m = D.meshes.new('perro'); bm.to_mesh(m); bm.free(); o = obj('perro', m); a = o.modifiers.new('r', 'REMESH'); a.mode = 'VOXEL'; a.voxel_size = .005; b = o.modifiers.new('s', 'SMOOTH'); b.factor = .5; b.iterations = 9
        bpy.context.view_layer.update(); me = D.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = me
        for v in me.vertices: v.co.z = max(v.co.z, .001)
        sk = plain('piel-perro', '#8a5a34', .8); me.materials.append(sk); smooth(o)
        SP = [Vector(q) for q in ((-.163, -.15, .07), (-.166, -.08, .115), (-.168, -.03, .15), (-.15, .04, .17), (-.09, .1, .17), (0, .13, .17), (.09, .125, .17), (.17, .07, .15), (.21, .0, .08), (.215, -.06, .04), (.15, -.135, .03), (.05, -.16, .02))]
        def flujo(p, n):
            i = min(range(len(SP) - 1), key=lambda k: (SP[k] - p).length_squared); d = (SP[i + 1] - SP[max(0, i - 1)]).normalized()
            return Vector((0, -1, -.25)) if p.y < -.08 and p.x < 0 and p.z < .042 else d + Vector((0, 0, -.55 if p.z < .15 else -.1)) + Vector((0, -.4, 0)) * (p.y < .05 and p.x > -.1)
        def L(p):
            h = (p - Vector((-.166, -.05, .09))).length
            if (p - Vector((-.163, -.158, .072))).length < .013: return 0
            if h < .055 or p.y < -.09 and p.x < -.12: return .0075
            if p.z < .045 and p.y < -.07: return .008 if p.x < .06 else .02
            return min(.024, .008 + (h - .055) * .25)
        def col(p, r):
            z = noise.noise(p * 16) * .02
            if p.y < -.13 + z and p.z < .05 and p.x < 0: return 1
            if p.x > .02 and p.y < -.142 + z: return 1
            if abs(p.x + .1649) < .011 + z * .4 and p.y < -.06 and p.z > .07: return 1
            if p.z < .06 + z and p.y < .01 and -.1 < p.x < .1: return 1 if r.random() < .7 else 0
            return 2 if r.random() < .28 + 2.5 * max(0, p.z - .13) + 4 * z else 0
        M = [pelomat('pelo-c', '#c98647'), pelomat('pelo-b', '#f3e8d6'), pelomat('pelo-o', '#94562a')]
        pelo(o, dens, L, .32, flujo, col, 1, M)
        for sx in (-1, 1):
            c0 = Vector((-.168 + sx * .044, -.026, .135)); v = []; fc = []; n, mm = 9, 14
            for j in range(mm + 1):
                t = j / mm; w = .027 * math.sin(math.pi * min(1, .28 + t * .74)) ** .8 + .002; cc = c0 + Vector((sx * (.012 + .03 * math.sin(t * 1.9)), -.012 * t - .012 * t * t, .008 * math.sin(t * 3) - .062 * t ** 1.35))
                for i in range(n): q = (i / (n - 1) - .5) * 2; v.append(cc + Vector((sx * .006 * (1 - q * q), q * w, 0)))
            for j in range(mm): fc += [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for i in range(n - 1)]
            e = mesh('oreja', v, fc, sk, sm=True); so = e.modifiers.new('s', 'SOLIDIFY'); so.thickness = .005; so.offset = 0; bpy.context.view_layer.update(); me2 = D.meshes.new_from_object(e.evaluated_get(bpy.context.evaluated_depsgraph_get())); e.modifiers.clear(); e.data = me2
            pelo(e, dens, lambda p: .0075, .3, lambda p, n: Vector((0, -.15, -1)), lambda p, r: 2 if r.random() < .75 else 0, 3, M)
        nz = plain('trufa', '#151011', .22, Coat_Weight=.6); ball(.0115, (-.163, -.158, .0735), nz, (1.15, .8, .85), sub=4); [ball(.0028, (-.163 + sx * .0055, -.1665, .0725), plain('negro', '#0c0c0e', .2), sub=2) for sx in (-1, 1)]
        dk = plain('parpado', '#1a100b', .5)
        for sx in (-1, 1):
            P = []
            for k in range(6): t = k / 5; g = Vector((-.166 + sx * (.02 + .02 * t), -.098 + .02 * t, .108 - .006 * math.sin(math.pi * t))); ok, h, n_, _ = o.closest_point_on_mesh(g); P.append(h + n_ * .006)
            tubo(P, .0019, dk)
    return grp('perro', f, loc, rot, s)
