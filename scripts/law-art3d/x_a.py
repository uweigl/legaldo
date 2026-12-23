# Agent a: own reusable pieces. from x_a import *
from rd3d import *
import rd3d, assets3d
from PIL import Image, ImageDraw, ImageFilter
R_ = math.radians
def fondo(i, U=.5, strength=1, res='2k'):
    """real panorama as surroundings; U (0-1) = the column of the panorama seen straight ahead (+Y)"""
    sky(i, strength, (0.5 - U) * 360 - 90, res)
def fondo_noche(strength=.05): fondo('qwantani_night_puresky', .5, strength)
def tabla(t, w=2, d=1, th=.04, y=0, x=0, z=0, bev=.006): return box((w, d, th), (x, y, z - th / 2), t, bev=bev)
def tablones(t, w, d, n, z=0, x=0, y=0, th=.035, gap=.004, seed=1):
    """a table top of separate planks running along X (each one with its own piece of the grain)"""
    r = random.Random(seed); pw = d / n
    for i in range(n):
        o = box((w + r.uniform(-.02, .02), pw - gap, th), (x + r.uniform(-.01, .01), y - d / 2 + pw * (i + .5), z - th / 2 - r.uniform(0, .0015)), t, (0, 0, r.uniform(-.001, .001)), .004)
def muro(t, w=5, h=3, y=2, x=0, z=0, th=.15, holes=()):
    """a wall facing -Y at y, with openings (xc, zc, w, h)"""
    xs = sorted({-w / 2, w / 2} | {a for (c, _, q, _) in holes for a in (c - q / 2, c + q / 2)}); zs = sorted({0, h} | {a for (_, c, _, q) in holes for a in (c - q / 2, c + q / 2)}); zs = [q for q in zs if 0 <= q <= h]
    v = [(a, 0, b) for a in xs for b in zs]; n = len(zs); f = []
    for i in range(len(xs) - 1):
        for j in range(n - 1):
            cx, cz = (xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2
            if any(abs(cx - a) < p / 2 and abs(cz - b) < q / 2 for a, b, p, q in holes): continue
            f.append((i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1, i * n + j + 1))
    o = mesh('muro', v, f, t, (x, y, z)); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = th; q.offset = -1; bevel(o, .006); return o
def lado(t, d=4, h=3, x=-2, y=0, th=.12, holes=(), z=0):
    """a side wall running along Y at x"""
    o = muro(t, d, h, 0, 0, 0, th, holes); o.location = (x, y, z); o.rotation_euler = (0, 0, R_(90 if x < 0 else -90)); return o
def tubo(pts, r, mat, seg=10, closed=False, cyclic=False):
    c = D.curves.new('tubo', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 4; c.resolution_u = 10; s = c.splines.new('NURBS' if len(pts) > 2 else 'POLY'); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    s.use_endpoint_u = True; s.order_u = 4 if len(pts) > 3 else 3; s.use_cyclic_u = cyclic; c.use_fill_caps = True; o = obj('tubo', c, mat); return o
def cyl(r, h, loc, mat, rot=(0, 0, 0), seg=32, bev=.001): 
    b = min(bev, r * .4, h * .4); return lathe([(0, 0), (r - b, 0), (r, b), (r, h - b), (r - b, h), (0, h)], loc, mat, seg, tuple(R_(a) for a in rot))
def torus(R, r, loc, mat, rot=(0, 0, 0), sm=1):
    bpy.ops.mesh.primitive_torus_add(location=loc, rotation=tuple(R_(a) for a in rot), major_radius=R, minor_radius=r, major_segments=64, minor_segments=14); o = bpy.context.object; o.data.materials.append(mat); return smooth(o)
def grupo(fn, loc=(0, 0, 0), rot=0, scale=1, tilt=(0, 0)):
    """parents everything fn() makes to one empty"""
    old = set(D.objects); fn(); e = D.objects.new('g', None); bpy.context.scene.collection.objects.link(e)
    for o in set(D.objects) - old:
        if o.parent is None and o is not e: o.parent = e
    e.location = loc; e.rotation_euler = (R_(tilt[0]), R_(tilt[1]), R_(rot)); e.scale = [scale] * 3; return e
def vidrio(name='vidrio', col='#ffffff', rough=0, ior=1.45):
    if name in kit3d._m: return kit3d._m[name]
    t = NT(name).set(Base_Color=srgb(col), Roughness=rough, IOR=ior, Transmission_Weight=1)
    lp = t.n('ShaderNodeLightPath'); tr = t.n('ShaderNodeBsdfTransparent'); mx = t.n('ShaderNodeMixShader'); out = next(n for n in t.t.nodes if n.type == 'OUTPUT_MATERIAL'); t.l(lp.outputs['Is Shadow Ray'], mx.inputs[0]); t.l(t.b.outputs[0], mx.inputs[1]); t.l(tr.outputs[0], mx.inputs[2]); t.l(mx.outputs[0], out.inputs[0]); kit3d._m[name] = t.mat; return t.mat
def brillo(name, col, power):
    if name in kit3d._m: return kit3d._m[name]
    t = NT(name).set(Base_Color=(0, 0, 0, 1), Emission_Color=srgb(col), Emission_Strength=power); kit3d._m[name] = t.mat; return t.mat
def sombra_palma(loc, rot=(0, 0, 0), scale=1, seed=3):
    """a palm frond out of frame, for its shadow"""
    o = obj('fr', frond_mesh(L=3, rnd=random.Random(seed)), None, loc, tuple(R_(a) for a in rot)); o.scale = [scale] * 3; o.visible_camera = False; return o
# --- small things
def lapiz(loc, rot=0, col='#e8b21a', L=.175, tilt=0):
    def f():
        c = lathe([(.0036, 0), (.0036, L - .02)], (0, 0, 0), plain('lap' + col, col, .35, Coat_Weight=.5), 6); [setattr(p, 'use_smooth', False) for p in c.data.polygons]
        lathe([(.0036, L - .02), (.001, L - .004)], (0, 0, 0), plain('lapmad', '#d9b27c', .7), 12); lathe([(.001, L - .004), (0, L)], (0, 0, 0), plain('mina' + col, '#22201e' if col == '#e8b21a' else col, .5), 10)
        lathe([(.0038, -.012), (.0038, 0)], (0, 0, 0), plain('lata', '#b9b2a2', .3, 1), 16); lathe([(0, -.022), (.003, -.022), (.0036, -.019), (.0036, -.012)], (0, 0, 0), plain('goma', '#d9807c', .8), 16)
    e = grupo(f); e.rotation_euler = (0, R_(90 - tilt), R_(rot)); e.location = (loc[0], loc[1], loc[2] + .0036); return e
def boli(loc, rot=0, col='#123a8a', tilt=0):
    def f():
        lathe([(0, 0), (.001, 0), (.0038, .02), (.0042, .1)], (0, 0, 0), plain('boli' + col, col, .25, Coat_Weight=.6), 24); lathe([(.0044, .1), (.0048, .101), (.0048, .14), (.004, .145), (0, .146)], (0, 0, 0), plain('boli2', '#c9ccd2', .2, 1), 24); box((.0015, .003, .036), (0, -.0062, .123), plain('boli2', '#c9ccd2', .2, 1), bev=.0005)
    e = grupo(f); e.rotation_euler = (0, R_(90 - tilt), R_(rot)); e.location = (loc[0], loc[1], loc[2] + .0048); return e
def taza(loc, rot=0, col='#f3efe6', cafe=True, s=1, plato=True, band=None):
    m = plain('loza' + col, col, .12, Coat_Weight=.6)
    def f():
        z = .006 if plato else 0
        if plato: lathe([(0, .003), (.028, .003), (.032, 0), (.04, .003), (.062, .012), (.064, .0135), (.06, .0135), (.04, .0065), (.03, .006), (0, .006)], (0, 0, 0), m, 64)
        lathe([(0, z), (.018, z), (.021, z + .003), (.029, z + .02), (.033, z + .05), (.0345, z + .056), (.033, z + .0565), (.0315, z + .052), (.027, z + .02), (.018, z + .007), (0, z + .006)], (0, 0, 0), m, 64)
        tubo([(.0315, 0, z + .046), (.05, 0, z + .05), (.052, 0, z + .028), (.04, 0, z + .018), (.0285, 0, z + .018)], .0032, m)
        if band: lathe([(.0333, z + .046), (.0348, z + .052)], (0, 0, 0), plain('banda' + band, band, .15), 64)
        if cafe: lathe([(0, z + .044), (.0305, z + .044), (.0312, z + .0452)], (0, 0, 0), plain('café', '#1d0d05', .05, Coat_Weight=.4), 64)
    return grupo(f, loc, rot, s)
def greca(loc, rot=0, s=1):
    """the aluminium stove-top coffee pot of every Dominican kitchen"""
    al = tex('metal_plate', .3, '1k', tint='#e6e6e8', rough=.22) if False else plain('aluminio', '#c4c6c9', .24, 1); bk = plain('baquelita', '#141210', .3, Coat_Weight=.4)
    def f():
        def oc(p): o = lathe(p, (0, 0, 0), al, 8); [setattr(q, 'use_smooth', False) for q in o.data.polygons]; return bevel(o, .0015, 2)
        oc([(0, 0), (.05, 0), (.052, .004), (.04, .062), (.043, .068), (.043, .074), (.034, .08)]); lathe([(.0445, .066), (.0455, .069), (.0455, .075), (.0445, .077)], (0, 0, 0), al, 48)
        oc([(.034, .078), (.037, .085), (.05, .15), (.051, .153), (.047, .153)]); oc([(.0515, .153), (.046, .158), (.012, .169), (0, .17)])
        ball(.009, (0, 0, .178), bk, (1, 1, 1.15)); box((.03, .018, .012), (-.055, 0, .145), al, (0, R_(-35), 0), .004)
        tubo([(.046, 0, .147), (.075, 0, .152), (.088, 0, .143), (.082, 0, .11), (.076, 0, .085)], .0062, bk)
    return grupo(f, loc, rot, s)
def moneda(loc, rot=(0, 0, 0), r=.0125, col='#c9a24a'):
    k = 'mon' + col
    if k not in kit3d._m:
        t = NT(k).set(Base_Color=srgb(col), Metallic=1, Roughness=.28); q = t.noise(t.map(), 500, 3); t.bump(q, .25, .0006); kit3d._m[k] = t.mat
    return lathe([(0, .0003), (r * .86, .0003), (r * .88, 0), (r, .0002), (r, .0017), (r * .9, .0019), (r * .87, .0015), (0, .0016)], loc, kit3d._m[k], 48, tuple(R_(a) for a in rot))
def monedas(x, y, z, n, seed=1, col='#c9a24a', r=.0125):
    q = random.Random(seed)
    for i in range(n): moneda((x + q.uniform(-.0012, .0012), y + q.uniform(-.0012, .0012), z + i * .0019), (0, 0, q.uniform(0, 360)), r, col)
def llave(loc, rot=0, col='#c8a052', L=.055, seed=1):
    r = random.Random(seed); m = plain('llave' + col, col, .25, 1); t = .0022
    def f():
        pts = []
        for i in range(40): a = R_(35 + 290 * i / 39); pts.append((.0115 * math.cos(a) * 1.1 - .0115, .0115 * math.sin(a)))
        shaft = [(0, .0035), (L * .95, .0035), (L, 0)]; y = -.0035; bits = [(L * .97, -.0018)]
        for k in range(6): x = L * (.92 - k * .11); bits += [(x, r.uniform(-.0035, -.0012)), (x - .003, r.uniform(-.0042, -.0025))]
        out = pts[::-1]; poly = [(px, py) for px, py in pts][::-1]; ring = [(-.0155 + .0032 * math.cos(2 * math.pi * k / 16), .0032 * math.sin(2 * math.pi * k / 16)) for k in range(16)]
        P = shaft + bits + [(0, -.0035)] + [(px, py) for px, py in pts[::-1]]
        c = D.curves.new('ll', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = t / 2; c.bevel_depth = .0003
        for Q in (P, ring):
            s = c.splines.new('POLY'); s.points.add(len(Q) - 1); s.use_cyclic_u = True
            for p, q in zip(s.points, Q): p.co = (*q, 0, 1)
        obj('ll', c, m, (0, 0, t / 2 + .0004))
    return grupo(f, loc, rot)
def llavero(loc, rot=0, n=3, tag=None, tagcol='#c2552e', s=1):
    def f():
        torus(.014, .0009, (-.026, 0, .003), plain('acero', '#c9ccd0', .2, 1), (6, 4, 0))
        for i in range(n): a = [-20, 14, 48, 80][i]; e = llave((0, 0, .0006 + i * .0023), a, ['#c8a052', '#b9bcc0', '#b0783a', '#c8a052'][i], .05 - .004 * i, i); e.location = (-.026 + .029 * math.cos(R_(a)), .029 * math.sin(R_(a)), .0006 + i * .0022)
        if tag: a = R_(190); sheet(words(700, 340, [(tag, .5, 'serifb', .3 if len(tag) < 12 else .22)], '#efe2c0', '#3a2412', tagcol), .062, .03, (-.026 + .05 * math.cos(a), .05 * math.sin(a), .0022), (0, 0, 10), .01, .0012)
    return grupo(f, loc, rot, s)
def telefono(loc, rot=0, img=None, tilt=(0, 0), glow=1.2, s=1, col='#15171b'):
    """a phone lying face up; img = words() picture 700x1500"""
    def f():
        box((.074, .156, .0085), (0, 0, .0043), plain('tel' + col, col, .2, .6), bev=.0035); box((.0705, .1525, .0006), (0, 0, .0086), plain('telv', '#050506', .04, Coat_Weight=1), bev=.0002)
        if img: sheet(img, .0675, .1475, (0, 0, .0092), rough=.06, thick=.0001, glow=glow, n=2)
    return grupo(f, loc, rot, s, tilt)
def cuaderno(loc, rot=0, col='#b8322a', titulo=None, w=.165, h=.21, t=.008, sub=None, ink='#2b2118'):
    """school copybook with a label"""
    def f():
        m = tex('book_pattern', .3, '1k', tint=col) if False else paint('cua' + col, col, .45, .2, 6, .1, '#e6d9bd'); box((w - .004, h - .004, t - .001), (.001, 0, t / 2), plain('hojas', '#efe8d6', .9), bev=.001); box((w, h, .0008), (0, 0, t), m, bev=.0003); box((w, h, .0008), (0, 0, .0004), m, bev=.0003); box((.012, h, t + .001), (-w / 2 + .005, 0, t / 2), plain('lomo', '#1e1a18', .5), bev=.002)
        if titulo: sheet(words(800, 480, [(titulo, .36, 'serifb', .2)] + ([(sub, .7, 'serifi', .15)] if sub else []), '#f5eedc', ink, col), .1, .06, (.006, h * .16, t + .0007), n=2)
    return grupo(f, loc, rot)
def abierto(loc, rot=0, izq=None, der=None, w=.16, h=.22, t=.014, cover='#6a1f1a', ang=0):
    """an open book/ledger with pictures on both pages"""
    def f():
        box((2 * w + .012, h + .01, .003), (0, 0, .0015), leather('lea' + cover, cover), bev=.001); pg = plain('hojas', '#efe8d6', .9); N = 24
        for s, p in ((-1, izq), (1, der)):
            v = []; uv = []; f_ = []
            for i in range(N + 1):
                u = i / N; z = .003 + t * (1 - (1 - min(1, u * 5)) ** 2 * .75) - t * .35 * u ** 2 * .6
                for y in (-.5, .5): v.append((s * w * u, y * h, z)); uv.append((u if s > 0 else 1 - u, y + .5))
                if i: b = 2 * i; f_.append((b - 2, b, b + 1, b - 1) if s > 0 else (b - 1, b + 1, b, b - 2))
            m = D.meshes.new('pag'); m.from_pydata(v, [], f_); U = m.uv_layers.new()
            for l in m.loops: U.data[l.index].uv = uv[l.vertex_index]
            smooth(obj('pag', m, picmat(p) if p else pg))
            n = len(v); v2 = v + [(x, y, .003) for x, y, z in v]; fs = [(2 * i, 2 * i + 2, 2 * i + 2 + n, 2 * i + n) for i in range(N)] + [(2 * i + 1, 2 * i + 3, 2 * i + 3 + n, 2 * i + 1 + n) for i in range(N)] + [(2 * N, 2 * N + 1, 2 * N + 1 + n, 2 * N + n)]
            if 'pages' not in kit3d._m: book('x', (0, 0, -50))
            mesh('canto', v2, fs, kit3d._m['pages'])
    return grupo(f, loc, rot)
def sello(loc, rot=0, col='#5a2a14', s=1):
    """a rubber stamp with a turned wooden handle"""
    def f(): box((.05, .03, .012), (0, 0, .008), wood('selw', '#3a1a0a', '#6a3416', '#96582e', .3, 0, 8), bev=.002); box((.046, .026, .003), (0, 0, .0015), plain('caucho', '#5a1512', .8), bev=0); lathe([(.008, .013), (.0065, .025), (.006, .035), (.011, .05), (.0125, .06), (.009, .07), (0, .073)], (0, 0, 0), wood('selm', '#2a1206', '#5a2a12', '#8a4a24', .2, 2, 8), 40)
    return grupo(f, loc, rot, s)
def nota(w, h, lines, bg='#f4ecd8', ink='#22304f', frame=None, stain=4, seed=1): return words(w, h, lines, bg, ink, frame, stain, seed)
def mano(w, h, lines, bg='#f7f1e0', rules='#9db4cf', margin='#d08a86', n=18, stain=3, seed=1, x0=.16):
    """a ruled copybook page with handwriting: lines (text, row, colour, size in rows)"""
    p = words(w, h, [], bg, stain=stain, seed=seed); im = Image.open(p); d = ImageDraw.Draw(im); g = h * .9 / n
    for i in range(1, n + 1): d.line((0, h * .07 + i * g, w, h * .07 + i * g), fill=rules, width=max(1, w // 500))
    if margin: d.line((w * .12, 0, w * .12, h), fill=margin, width=max(1, w // 400))
    for t, row, c, k in lines:
        F = letra(int(g * k)); d.text((w * x0, h * .07 + (row + 1) * g + g * .06), t, font=F, fill=c, anchor='ls')
    im.save(p); return p
def letra(px):
    from PIL import ImageFont
    q = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'x_a-mano.ttf'); return ImageFont.truetype(q, px) if os.path.exists(q) else font('serifi', px)
def tiza(w, h, lines, bg='#24463a', seed=2):
    """a chalkboard with wiped smears; lines (text, x, y, size, colour) in handwriting"""
    r = random.Random(seed); im = Image.new('RGB', (w, h), bg); 
    for _ in range(26):
        o = Image.new('L', (w, h), 0); x, y = r.uniform(-.1, .9) * w, r.uniform(0, 1) * h; ImageDraw.Draw(o).line((x, y, x + r.uniform(.15, .5) * w, y + r.uniform(-.12, .12) * h), fill=r.randint(8, 26), width=int(h * r.uniform(.06, .2))); im.paste('#c9d2c4', mask=o.filter(ImageFilter.GaussianBlur(h * .03)))
    m = Image.new('L', (w, h), 0); d = ImageDraw.Draw(m)
    for L in lines: d.text((L[0 + 1] * w, L[2] * h), L[0], font=letra(int(L[3] * h)), fill=235, anchor='mm')
    import numpy as np
    a = np.asarray(m, np.float32); g = np.random.default_rng(1).random(a.shape); a = a * np.clip(.55 + g * .75, 0, 1); im.paste('#f4f1e6', mask=Image.fromarray(a.clip(0, 255).astype('uint8')))
    rd3d._n[0] += 1; p = os.path.join(assets3d.PH, f'w{os.getpid()}-{rd3d._n[0]}.png'); im.save(p); return p
def mango(loc, rot=(0, 0, 0), s=1, seed=1):
    k = f'mango{seed % 3}'
    if k not in kit3d._m:
        t = NT(k); q = t.n('ShaderNodeSeparateXYZ'); t.l(t.co.outputs['Object'], q.inputs[0]); nz = t.noise(t.map(), 22, 6, .6); ad = t.n('ShaderNodeMath', operation='MULTIPLY_ADD'); t.l(q.outputs[1], ad.inputs[0]); ad.inputs[1].default_value = 9; t.l(nz, ad.inputs[2])
        st = [[(.1, '#5f8a2a'), (.42, '#d9b02a'), (.62, '#f0a01e'), (.95, '#cf4a22')], [(.05, '#8fa52c'), (.45, '#f2b524'), (.95, '#e88a1c')], [(.1, '#4f7d28'), (.5, '#9aa62e'), (.72, '#d98a2a'), (1, '#b83a22')]][seed % 3]
        c = t.ramp(ad.outputs[0], st); sp = t.n('ShaderNodeTexVoronoi'); sp.inputs['Scale'].default_value = 260; t.l(t.map(), sp.inputs['Vector']); mx = t.n('ShaderNodeMix'); mx.data_type = 'RGBA'; t.l(t.ramp(sp.outputs[0], [(.16, .55), (.26, 0)]), mx.inputs[0]); t.l(c, mx.inputs[6]); mx.inputs[7].default_value = srgb('#7a5a24'); t.l(mx.outputs[2], t.b.inputs['Base Color'])
        t.set(Roughness=.34, Subsurface_Weight=.12, Subsurface_Scale=.01, Coat_Weight=.25, Coat_Roughness=.2); t.bump(t.noise(t.map(), 120, 4), .08, .001); kit3d._m[k] = t.mat
    r = random.Random(seed); o = ball(.045, (0, 0, 0), kit3d._m[k], (1.28, 1.0, .9), sub=5)
    for v in o.data.vertices:
        p = v.co; u = p.x / .058; p.z += .010 * u * u * (1 if u > 0 else -.35); p.y *= 1 - .1 * u; p += p.normalized() * .0022 * noise.noise(p * 26 + Vector((seed, 0, 0)))
    st = lathe([(.0035, -.004), (.0028, .006), (0, .007)], (-.0555, 0, -.002), plain('rabito', '#4a3320', .8), 10, (0, R_(-90), 0)); st.parent = o
    o.location = loc; o.rotation_euler = tuple(R_(a) for a in rot); o.scale = [s] * 3; return o
def tablas(col, wear=.45): return tex('distressed_painted_planks', 1.6, '2k', tint=col)
def pared_tablas(col, w=5, h=3, y=1, z=0, holes=(), pw=.15, x=0, under='#b9a58a', wear=.5):
    """clapboard wall facing -Y with openings (xc, zc, w, h)"""
    m = paint('pt' + col, col, .6, wear, 1.2, .25, under); r = random.Random(3)
    for i in range(int(h / pw)):
        zc = pw * (i + .5); seg = [(-w / 2, w / 2)]
        for a, b, p, q in holes:
            if abs(zc - b) < q / 2 + pw * .45: seg = [s for s0, s1 in seg for s in ((s0, min(s1, a - p / 2)), (max(s0, a + p / 2), s1)) if s[1] - s[0] > .01]
        for a, b in seg: box((b - a, .022, pw + .012), (x + (a + b) / 2, y + r.uniform(-.0015, .0015), z + zc), m, (R_(-5), 0, 0), .003)
def ventana(x, zc, w, h, y=1, z=0, col='#f3ecdc', bars=(1, 1), hojas=0, th=.12, shut=None):
    """an open window: casing, sill, muntins; hojas>0 = louvred shutters opened by that many degrees"""
    m = paint('v' + col, col, .5, .4, 1.2, .15, '#a08a66'); c = z + zc
    for s in (-1, 1): box((.09, th, h + .02), (x + s * (w / 2 + .035), y - .01, c), m); box((w + .2, th + .012, .09), (x, y - .01, c + s * (h / 2 + .035)), m)
    box((w + .28, th + .1, .04), (x, y - .05, c - h / 2 - .02), m)
    for i in range(bars[0]): box((.035, .04, h), (x - w / 2 + w * (i + 1) / (bars[0] + 1), y, c), m)
    for i in range(bars[1]): box((w, .04, .035), (x, y, c - h / 2 + h * (i + 1) / (bars[1] + 1)), m)
    if hojas:
        sm = paint('vh' + (shut or col), shut or col, .5, .4, 1.2, .15, '#a08a66')
        for s in (-1, 1): 
            a = R_(hojas) * s; e = persiana(w / 2, h, (x + s * (w / 2 + .03) + s * math.cos(a) * w / 4 * 1, y - .09 - abs(math.sin(a)) * w / 4, c), sm, -a)
def sol_ventana(elev, azim, power=6, target=(0, 0, .1), w=.5, h=.6, bars=(1, 2), d=2.2, size=.5, col=(1, .86, .66), cinta=.035):
    """sun that arrives through an unseen window: its patch of light lands on target"""
    s = sun(elev, azim, power, size, col); s.rotation_euler; bpy.context.view_layer.update(); D_ = s.matrix_world.to_quaternion() @ Vector((0, 0, 1)); T = Vector(target); q = D_.to_track_quat('Z', 'Y'); bk = plain('negro', '#0a0a0a', 1); W = 6
    def b(sz, off): o = box(sz, (0, 0, 0), bk, bev=0); o.rotation_euler = q.to_euler(); o.location = T + D_ * d + q @ Vector(off); [setattr(o, k, False) for k in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission')]
    for t in (-1, 1): b((W, .01 + W / 2, .01), (0, t * (h / 2 + W / 4), 0)); b((W / 2, h, .01), (t * (w / 2 + W / 4), 0, 0))
    for i in range(bars[0]): b((cinta, h, .01), (-w / 2 + w * (i + 1) / (bars[0] + 1), 0, 0))
    for i in range(bars[1]): b((w, cinta, .01), (0, -h / 2 + h * (i + 1) / (bars[1] + 1), 0))
    return s
def lentes(loc, rot=0, col='#6b3d1c', s=1, r=.0235):
    """reading glasses lying open, clear lenses, arms toward +Y"""
    def f():
        m = plain('pasta' + col, col, .18, Coat_Weight=.7); g = vidrio()
        for q in (-1, 1):
            torus(r, .0019, (q * .034, 0, r), m, (90, 0, 0)); lathe([(0, 0), (r * .98, 0)], (q * .034, 0, r), g, 48, (R_(90), 0, 0))
            tubo([(q * .058, .001, r + .006), (q * .066, .004, r + .006), (q * .068, .05, r + .003), (q * .067, .1, r - .004), (q * .066, .135, .002)], .0017, m)
        tubo([(-.011, 0, r + .008), (0, -.001, r + .013), (.011, 0, r + .008)], .0018, m)
    return grupo(f, loc, rot, s)
def cajon(loc, rot=0, w=.6, h=.95, d=.5, conos=((0, .33, .21), ), horn=True, glow=None):
    """a big music speaker: carpeted box, corners, cones (x, z, r), a horn on top"""
    def f():
        bk = tex('velour_velvet', .5, '1k', tint='#1b1b1d') if False else plain('alfombra', '#17171a', .95); box((w, d, h), (0, 0, h / 2 + .03), bk, bev=.012); pl = plain('plasticon', '#0b0b0c', .4)
        for x in (-1, 1):
            for z in (0, 1):
                for y in (-1, 1): box((.07, .07, .07), (x * (w / 2 - .03), y * (d / 2 - .03), .03 + z * (h - .06) + .03), pl, bev=.02)
            cyl(.03, .03, (x * (w / 2 - .06), -d / 2 + .08, 0), pl)
        rb = plain('goma negra', '#121213', .45); pc = plain('cono', '#26262b', .6); al = plain('aro', '#8d9096', .3, 1)
        for x, z, r in conos:
            lathe([(r * 1.02, 0), (r * 1.1, .004), (r * 1.1, .012), (r, .014), (r * .98, .006)], (x, -d / 2, z + .03), al, 64, (R_(90), 0, 0)); lathe([(r, .008), (r * .93, .02), (r * .86, .006), (r * .32, -.07 * r / .2)], (x, -d / 2, z + .03), rb if False else pc, 64, (R_(90), 0, 0)); ball(r * .34, (x, -d / 2 + .05 * r / .2, z + .03), rb, (1, .5, 1))
            for k in range(8): a = k * math.pi / 4 + .2; cyl(.006, .006, (x + r * 1.05 * math.cos(a), -d / 2 - .012, z + .03 + r * 1.05 * math.sin(a)), pl, (90, 0, 0), 8)
            if glow: torus(r * 1.14, .006, (x, -d / 2 - .006, z + .03), brillo('led' + glow, glow, 9), (90, 0, 0))
        if horn:
            zz = h - .15; box((w * .72, .02, .17), (0, -d / 2, zz + .03), pl, bev=.01); lathe([(.17, 0), (.1, -.05), (.03, -.12), (0, -.12)], (0, -d / 2 - .012, zz + .03), pc, 4, (R_(90), R_(45), 0)).scale = (1.3, .55, 1)
    return grupo(f, loc, rot)
def yola(loc=(0, 0, 0), rot=0, L=4.6, B=1.5, H=.62, cols=('#1f8f96', '#f2ead6', '#d8432f'), nombre=None, tilt=(0, 0)):
    """a painted wooden fishing boat, bow toward -Y"""
    def f():
        n = 40; m = 14; P = lambda u, a: None; v = []; fs = []
        def sec(u): b = B / 2 * (1 - max(0, (.42 - u) / .42) ** 2.3) * (1 - .22 * max(0, u - .6) / .4); sh = H * (1 + .55 * max(0, (.5 - u) / .5) ** 2); keel = H * .85 * max(0, (.16 - u) / .16) ** 2; return max(b, .015), sh, keel
        for i in range(n + 1):
            u = i / n; b, sh, k = sec(u)
            for j in range(m + 1):
                a = j / m; s = 2 * a - 1; z = abs(s) ** 2.1; x = b * (abs(s) ** .62) * (1 if s > 0 else -1); v.append((x, L * (u - .5) - .28 * (z) * max(0, .3 - u) / .3, k + (sh - k) * z))
        for i in range(n):
            for j in range(m): a = i * (m + 1) + j; fs.append((a, a + 1, a + m + 2, a + m + 1))
        mt = [paint('yo' + c, c, .42, .6, 2.2, .3, '#b9a88a') for c in cols]; o = mesh('yola', v, fs, mt[0], sm=True); [o.data.materials.append(q) for q in mt[1:]]
        for p in o.data.polygons: j = p.index % m; t = abs(j + .5 - m / 2) / (m / 2); p.material_index = 1 if t > .86 else (2 if t > .74 else 0)
        q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .035; q.offset = 1 if False else -1
        for s in (-1, 1):
            pts = []
            for i in range(0, n + 1, 2): b, sh, k = sec(i / n); u = i / n; pts.append((s * b, L * (u - .5) - .28 * max(0, .3 - u) / .3, sh))
            tubo(pts, .028, mt[2])
        b, sh, k = sec(0); tubo([(0, -L / 2 + .02 - .28 * (j / 8) ** 2.1, k + (sh - k) * (j / 8)) for j in range(9)] + [(0, -L / 2 - .29, sh + .07)], .04, mt[2]); b, sh, k = sec(1); mesh('popa', [(-b, L / 2, sh)] + [(b * (abs(2 * a / 12 - 1) ** .62) * (1 if a > 6 else -1), L / 2, k + (sh - k) * abs(2 * a / 12 - 1) ** 2.1) for a in range(13)], [tuple(range(1, 14))], mt[0])
        wd = tex('weathered_planks', 1.2, '1k')
        for u in (.32, .55, .8): b, sh, k = sec(u); box((2 * b * .9, .24, .03), (0, L * (u - .5), sh * .74), wd)
    return grupo(f, loc, rot, 1, tilt)
def malla(w, h, c, r, mat, loc, rot=(0, 0, 0), sag=None):
    """wire/net panel in the local XZ plane"""
    def f():
        for i in range(int(w / c) + 1): x = -w / 2 + i * c; tubo([(x, 0, -h / 2), (x, 0, h / 2)], r, mat)
        for i in range(int(h / c) + 1): z = -h / 2 + i * c; tubo([(-w / 2, 0, z), (w / 2, 0, z)], r, mat)
    e = grupo(f, loc); e.rotation_euler = tuple(R_(a) for a in rot); return e
def nasa(loc, rot=0, w=.8, d=.55, h=.38):
    """a wooden-framed lobster trap with wire mesh"""
    def f():
        wd = tex('weathered_planks', .8, '1k'); wr = plain('alambre', '#8f9a8c', .5, .7)
        for x in (-1, 1):
            for y in (-1, 1): box((.035, .035, h), (x * w / 2, y * d / 2, h / 2), wd)
        for z in (.02, h - .02):
            for y in (-1, 1): box((w, .03, .035), (0, y * d / 2, z), wd)
            for x in (-1, 1): box((.03, d, .035), (x * w / 2, 0, z), wd)
        for y in (-1, 1): malla(w, h, .05, .0016, wr, (0, y * d / 2, h / 2))
        for x in (-1, 1): malla(d, h, .05, .0016, wr, (x * w / 2, 0, h / 2), (0, 0, 90))
        malla(w, d, .05, .0016, wr, (0, 0, h), (90, 0, 0)); lathe([(.12, 0), (.07, .12)], (.1, 0, h + .01), wd, 16, (R_(180), 0, 0))
    return grupo(f, loc, rot)
def red(loc, r=.5, h=.2, n=60, col='#2f8f86', seed=1):
    """a heap of fishing net with cork floats"""
    q = random.Random(seed); m = plain('red' + col, col, .8)
    for i in range(n):
        a0 = q.uniform(0, 6.28); pts = []; R0 = q.uniform(.15, 1) * r
        for k in range(9): a = a0 + k * q.uniform(.35, .8); R1 = R0 * q.uniform(.75, 1.15); pts.append((loc[0] + R1 * math.cos(a), loc[1] + R1 * math.sin(a), loc[2] + .008 + h * (1 - min(1, R1 / r) ** 1.5) * q.uniform(.6, 1.1)))
        tubo(pts, .0035, m)
    for i in range(9): a = i * .7; R1 = r * q.uniform(.6, 1); b = ball(.035, (loc[0] + R1 * math.cos(a), loc[1] + R1 * math.sin(a), loc[2] + .04 + h * .4 * (1 - R1 / r)), paint('boya', '#e8792a', .6, .5, 6), (1, 1, 1.35), (q.uniform(-1, 1), 1.2, a), 3)
def contador(loc, num='04271', s=1):
    """an old electric meter: grey base, glass dome, dial"""
    def f():
        g = tex('metal_plate', .5, '1k', tint='#b9bdbb') if False else paint('gris', '#9da3a2', .45, .5, 5, .2, '#6b5a48'); box((.2, .05, .3), (0, 0, -.02), g, bev=.012); lathe([(.104, 0), (.108, .01), (.108, .03), (.098, .036), (.092, .036)], (0, -.025, .03), plain('aro', '#8d9096', .3, 1), 64, (R_(90), 0, 0))
        im = Image.new('RGB', (900, 900), '#ece8da'); d = ImageDraw.Draw(im); d.rectangle((230, 250, 670, 370), fill='#1a1a1a')
        for k, ch in enumerate(num): d.rectangle((242 + k * 85, 262, 316 + k * 85, 358), fill='#f4f2ea' if k < 4 else '#c0392b'); d.text((279 + k * 85, 310), ch, font=font('sans', 82), fill='#111' if k < 4 else '#fff', anchor='mm')
        d.text((450, 190), 'kWh', font=font('sans', 70), fill='#222', anchor='mm'); d.rectangle((180, 520, 720, 580), fill='#2a2a2a'); d.text((450, 690), 'MEDIDOR DE ENERGÍA', font=font('sans', 44), fill='#333', anchor='mm'); d.text((450, 750), '120 / 240 V   60 Hz', font=font('sans', 38), fill='#555', anchor='mm')
        rd3d._n[0] += 1; p = os.path.join(assets3d.PH, f'w{os.getpid()}-{rd3d._n[0]}.png'); im.save(p); o = sheet(p, .186, .186, (0, -.03, .03), (90, 0, 0), n=2)
        cyl(.05, .003, (0, -.045, .012), plain('disco', '#c9ccd0', .2, 1)); lathe([(.092, 0), (.09, .055), (.08, .075), (.05, .086), (0, .088)], (0, -.055, .03), domo(), 64, (R_(90), 0, 0)); tubo([(0, 0, -.16), (0, 0, -.2)], .02, g)
    return grupo(f, loc, 0, s)
def mascara(loc, rot=0, base='#c8242b', c2='#f2c230', c3='#1f7f5a', s=1, seed=1, tilt=(0, 0)):
    """a papier-mache diablo cojuelo mask, facing -Y; about .34 m tall with horns"""
    r = random.Random(seed); g = lambda x, z, x0, z0, a, b: math.exp(-((x - x0) / a) ** 2 - ((z - z0) / b) ** 2)
    def f():
        N = 90; W, H = .105, .135; v = []; F = []; C = []; c0, cc2, cc3 = (srgb(c) for c in (base, c2, c3)); blk = srgb('#120c0a'); lip = srgb('#7d0f14'); wht = srgb('#f4efe2')
        for i in range(N + 1):
            for j in range(N + 1):
                p, q = 2 * i / N - 1, 2 * j / N - 1; x = p * math.sqrt(1 - q * q / 2); z = q * math.sqrt(1 - p * p / 2); R2 = x * x + z * z; dep = .085 * math.sqrt(max(0, 1 - R2 * .97)); ax = abs(x)
                dep += .055 * g(x, z, 0, -.02, .15, .2) + .03 * g(ax, z, .15, -.14, .1, .09) + .03 * g(ax, z, .5, -.1, .2, .17) + .035 * g(ax, z, .36, .42 + ax * .3, .28, .09) - .032 * g(ax, z, .38, .18, .17, .1) + .025 * g(x, z, 0, -.78, .28, .16) + .02 * g(ax, z, .25, -.3, .3, .05) - .045 * (1 if (x / .5) ** 2 + ((z + .48 - .12 * ax) / .13) ** 2 < 1 else 0)
                dep += .002 * noise.noise(Vector((x * 9, z * 9, seed))); v.append((x * W * (1 + .1 * z), -dep, z * H))
                eye = ((ax - .38) / .15) ** 2 + ((z - .17) / .1) ** 2; mo = (x / .5) ** 2 + ((z + .48 - .12 * ax) / .13) ** 2
                if eye < .35: k = blk
                elif eye < 1: k = wht
                elif eye < 1.8: k = blk
                elif mo < 1: k = blk
                elif mo < 2.1: k = lip
                elif g(ax, z, .36, .44 + ax * .3, .3, .07) > .45: k = cc2
                elif g(ax, z, .5, -.1, .16, .13) > .6: k = cc2
                elif abs(R2 - .86) < .05 and (int((math.atan2(z, x) + 3.15) * 9) % 2): k = cc3
                elif g(x, z, 0, .72, .12, .16) > .5: k = cc3
                else: k = c0
                C.append(k)
        for i in range(N):
            for j in range(N): a = i * (N + 1) + j; F.append((a, a + N + 1, a + N + 2, a + 1))
        t = NT('masc' + base + str(seed)); m = D.meshes.new('masc'); m.from_pydata(v, [], F); ca = m.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); [setattr(ca.data[i], 'color', c) for i, c in enumerate(C)]
        a = t.n('ShaderNodeVertexColor'); a.layer_name = 'Col'; mu = t.n('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'; mu.inputs[0].default_value = .5; t.l(a.outputs[0], mu.inputs[6]); t.l(t.ramp(t.noise(t.map(), 40, 8, .7), [(.3, '#a89c88'), (.6, '#ffffff')]), mu.inputs[7]); t.l(mu.outputs[2], t.b.inputs['Base Color']); t.set(Roughness=.3, Coat_Weight=.55, Coat_Roughness=.15); t.bump(t.noise(t.map(), 60, 5, .6), .25, .004)
        o = smooth(obj('masc', m, t.mat)); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .006
        hn = plain('cuerno' + c2, c2, .35, Coat_Weight=.5); tip = plain('cuernop' + c3, c3, .35, Coat_Weight=.5); th = plain('diente', '#f6f1df', .3, Coat_Weight=.4)
        for sx in (-1, 1):
            for (bx, bz, L, R0, cu, sp) in ((.055, .115, .15, .02, .055, .05), (.09, .06, .09, .014, .035, .06)):
                K = 26; vv = []; ff = []
                for k in range(K + 1):
                    u = k / K; c = Vector((sx * (bx + sp * math.sin(u * 2.0)), -.03 - .02 * u + cu * .6 * u * u, bz + L * u - .01)); R1 = R0 * (1 - u) ** .8 * (1 + .1 * math.sin(k * 1.9)) + .0008
                    for e in range(16): aa = e * math.pi / 8; vv.append(c + Vector((R1 * math.cos(aa), R1 * math.sin(aa), 0)))
                    if k: ff += [((k - 1) * 16 + e, (k - 1) * 16 + (e + 1) % 16, k * 16 + (e + 1) % 16, k * 16 + e) for e in range(16)]
                h = mesh('cuerno', vv, ff, hn, sm=True); h.data.materials.append(tip)
                for p in h.data.polygons: p.material_index = 1 if (p.index // 16) % 6 < 2 else 0
        for i in range(9):
            x = -.042 + i * .0105; z = (-.48 + .12 * abs(x / W)) * H; k = 1.5 if i in (1, 7) else 1
            lathe([(.0048, 0), (.004, -.008 * k), (0, -.0165 * k)], (x, -.066 - .02 * (1 - (x / .05) ** 2) + .012, z + .0165), th, 10); lathe([(.0044, 0), (.0036, .007), (0, .013)], (x, -.066 - .02 * (1 - (x / .05) ** 2) + .014, z - .0165), th, 10)
        mi = plain('espejo', '#f4f8fa', .02, 1)
        for (x, z, y) in ((0, .105, -.062), (.03, .095, -.056), (-.03, .095, -.056), (.075, -.045, -.063), (-.075, -.045, -.063)): cyl(.009, .003, (x, y, z), mi, (78, 0, 0)); torus(.0095, .0016, (x, y - .001, z), hn, (78, 0, 0))
        for k in range(26):
            a = math.pi * (1.08 + .84 * k / 25); x, z = W * math.cos(a) * .97, H * math.sin(a) * .97; q = r.uniform(.05, .11); tubo([(x, -.01, z), (x * 1.08, -.012 + r.uniform(-.01, .01), z - q * .5), (x * 1.12 + r.uniform(-.012, .012), r.uniform(-.02, .01), z - q)], .0022, plain('cinta' + (c2, c3, base)[k % 3], (c2, c3, base)[k % 3], .5))
    return grupo(f, loc, rot, s, tilt)
def tambora(loc, rot=0, L=.42, r=.14, rx=90, ry=0):
    def f():
        m = wood('barril', '#4a1f0c', '#8a4320', '#b9683a', .35, 2, 3); lathe([(r * .92, 0), (r * 1.03, L / 2), (r * .92, L)], (0, 0, 0), m, 64)
        sk = NT('cuero'); sk.l(sk.ramp(sk.noise(sk.map(), 14, 8, .7), [(.3, '#cdb48a'), (.7, '#efe2c4')]), sk.b.inputs['Base Color']); sk.set(Roughness=.6, Subsurface_Weight=.1); ho = plain('arocuero', '#7a5230', .6); rp = plain('soga', '#d9c8a0', .85)
        for z, s in ((0, -1), (L, 1)): lathe([(0, s * .004), (r * .9, s * .004), (r * .97, 0), (r * .97, -s * .03)], (0, 0, z), sk.mat, 64); torus(r * 1.0, .009, (0, 0, z - s * .03), ho)
        n = 12
        for i in range(n):
            a, b = 2 * math.pi * i / n, 2 * math.pi * (i + .5) / n; c = 2 * math.pi * (i + 1) / n; R1 = r * 1.05; R2 = r * 1.08; M = L / 2
            tubo([(R1 * math.cos(a), R1 * math.sin(a), .03), (R2 * math.cos((a + b) / 2), R2 * math.sin((a + b) / 2), M), (R1 * math.cos(b), R1 * math.sin(b), L - .03)], .0035, rp); tubo([(R1 * math.cos(b), R1 * math.sin(b), L - .03), (R2 * math.cos((c + b) / 2), R2 * math.sin((c + b) / 2), M), (R1 * math.cos(c), R1 * math.sin(c), .03)], .0035, rp)
    e = grupo(f); e.rotation_euler = (R_(rx), R_(ry), R_(rot)); e.location = loc; return e
def guira(loc, rot=0, tilt=80, L=.36, r=.055):
    def f():
        n = 260; seg = 72; v = []; fs = []; m = plain('hojalata', '#c9ccce', .27, 1)
        for i in range(n + 1):
            z = L * i / n
            for j in range(seg): a = 2 * math.pi * j / seg; b = .0022 * max(0, math.sin(z * 620) * math.cos(a * 18)) if .03 < z < L - .03 else 0; v.append(((r + b) * math.cos(a), (r + b) * math.sin(a), z))
        for i in range(n):
            for j in range(seg): fs.append((i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j))
        mesh('guira', v, fs, m, sm=True)
        for z in (.0, L): torus(r, .003, (0, 0, z), m)
        lathe([(r, 0), (r * .5, -.025), (.014, -.03)], (0, 0, 0), m, 64); lathe([(r, L), (r * .5, L + .025), (.014, L + .03)], (0, 0, 0), m, 64); tubo([(r, 0, L * .25), (r + .035, 0, L * .3), (r + .035, 0, L * .6), (r, 0, L * .65)], .005, m)
    e = grupo(f, loc); e.rotation_euler = (R_(tilt), 0, R_(rot)); return e
def mar(y0=7, y1=900, z=0, w=1600, claro='#4fc3bd', hondo='#0b4f7a', ola=1.0, foam=True, escala=1.0, prof=60):
    """Caribbean water from the shore y0 to the horizon"""
    ys = [y0 + (y1 - y0) * (i / 60) ** 3 for i in range(61)]; v = [(x, y + (.5 * noise.noise(Vector((x * .25, 0, 0))) if y == y0 else 0), z) for y in ys for x in [w * ((k / 80 - .5) ** 3 * 4) * (.05 + .95 * min(1, y / 120)) for k in range(81)]]; f = [(j * 81 + i, j * 81 + i + 1, j * 81 + i + 82, j * 81 + i + 81) for j in range(60) for i in range(80)]
    t = NT('mar'); q = t.n('ShaderNodeSeparateXYZ'); t.l(t.co.outputs['Object'], q.inputs[0]); m = t.n('ShaderNodeMapRange'); m.inputs[1].default_value = y0; m.inputs[2].default_value = y0 + prof; t.l(q.outputs[1], m.inputs[0])
    n = t.noise(t.map((.05, .12, 1)), 1, 4); a = t.n('ShaderNodeMath', operation='MULTIPLY_ADD'); t.l(n, a.inputs[0]); a.inputs[1].default_value = .25; t.l(m.outputs[0], a.inputs[2]); t.l(t.ramp(a.outputs[0], [(.08, '#a9ded0'), (.2, claro), (.55, '#1b8a9c'), (1, hondo)]), t.b.inputs['Base Color'])
    t.set(Roughness=.1, Specular_IOR_Level=.4); w1 = t.noise(t.map((1.1 / escala, 2.6 / escala, 1)), 1.2, 6, .6, .6); t.bump(w1, .55 * ola, .12); return mesh('mar', v, f, t.mat, sm=True)
def espuma(y, w=30, z=.012, ancho=.35, seed=1, x=0):
    t = NT('espuma'); t.set(Base_Color=srgb('#ffffff'), Roughness=.6); k = t.noise(t.map(), 7, 8, .7); t.l(t.ramp(k, [(.42, 0), (.56, 1)]), t.b.inputs['Alpha']); n = 120; v = []; f = []
    for i in range(n + 1):
        u = x + w * (i / n - .5); yy = y + .5 * noise.noise(Vector((u * .35, seed, 0))); v += [(u, yy - ancho * (.6 + .5 * noise.noise(Vector((u, 3, seed)))), z), (u, yy + ancho * .6, z)]
        if i: b = 2 * i; f.append((b - 2, b, b + 1, b - 1))
    mesh('espuma', v, f, t.mat)
def domo():
    k = kit3d._m.get('domo')
    if k: return k
    m = vidrio('domo'); next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['IOR'].default_value = 1.06; next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Coat Weight'].default_value = .8; return m
def birrete(loc, rot=0, col='#15161c', borla='#d9a520', s=1, tilt=(0, 0)):
    def f():
        m = plain('birrete' + col, col, .75, Sheen_Weight=.5); g = plain('borla' + borla, borla, .45, Sheen_Weight=.4); lathe([(.086, 0), (.09, .002), (.082, .06), (.078, .062)], (0, 0, 0), m, 64); box((.24, .24, .006), (0, 0, .066), m, (0, 0, R_(45)), .002); ball(.009, (0, 0, .071), m, (1, 1, .5))
        tubo([(0, 0, .073), (.05, -.03, .0725), (.1, -.055, .0725), (.118, -.066, .066), (.121, -.069, .03)], .0018, g); cyl(.005, .012, (.121, -.069, .022), g)
        r = random.Random(2)
        for i in range(34): a = r.uniform(0, 6.28); q = r.uniform(0, .0045); tubo([(.121 + q * math.cos(a), -.069 + q * math.sin(a), .024), (.121 + q * 1.3 * math.cos(a), -.069 + q * 1.3 * math.sin(a), -.03 + r.uniform(-.004, .004))], .0007, g)
    return grupo(f, loc, rot, s, tilt)
def paraguas(loc, rot=0, col='#b8242a', R=.3, H=.34, s=1, tilt=(0, 0)):
    def f():
        n = 8; K = 12; Q = 10; v = []; fs = []
        for i in range(n * Q + 1):
            a = 2 * math.pi * i / (n * Q); w = (i % Q) / Q; dip = math.sin(math.pi * w)
            for k in range(K + 1): u = k / K; rr = R * math.sin(u * 1.25) / math.sin(1.25) * (1 - .1 * dip * u ** 1.5); v.append((rr * math.cos(a), rr * math.sin(a), H + .16 * (R / .3) * (math.cos(u * 1.25) - 1) / (1 - math.cos(1.25)) - .012 * dip * u * (1 - u)))
        for i in range(n * Q):
            for k in range(K): b = i * (K + 1) + k; fs.append((b, b + K + 1, b + K + 2, b + 1))
        mt = leafmat('tela' + col, col, col, .3); o = mesh('tela', v, fs, mt, sm=True); q = o.modifiers.new('w', 'WELD'); q.merge_threshold = 1e-5; me = plain('varilla', '#c9ccd0', .25, 1)
        tubo([(0, 0, .02), (0, 0, H + .025)], .0035, me); lathe([(.004, 0), (.003, .02), (0, .028)], (0, 0, H), me, 16)
        for i in range(n): a = 2 * math.pi * i / n; pts = [(R * math.sin(u * 1.25) / math.sin(1.25) * math.cos(a), R * math.sin(u * 1.25) / math.sin(1.25) * math.sin(a), H - .003 + .16 * (R / .3) * (math.cos(u * 1.25) - 1) / (1 - math.cos(1.25))) for u in (0, .25, .5, .75, 1)]; tubo(pts, .0013, me); ball(.003, pts[-1], me, sub=2); tubo([(0, 0, H * .62), tuple(pts[2])], .0011, me)
        wd = wood('puño', '#3a1a0a', '#6a3416', '#96582e', .25, 2, 6); tubo([(0, 0, .09), (0, 0, .03), (.005, 0, .008), (.022, 0, .0), (.036, 0, .012), (.037, 0, .026)], .0062, wd)
    return grupo(f, loc, rot, s, tilt)
def carrito(loc, rot=0, col='#1f6fb2', s=1):
    """a painted wooden toy pickup, .2 m long, facing -X"""
    def f():
        m = paint('jug' + col, col, .35, .55, 14, .15, '#c9a26a'); nt = wood('maple', '#b98a52', '#d2a468', '#e6c592', .4, 0, 4); bk = plain('llanta', '#1b1a1a', .6); g = plain('vent', '#cfe0e6', .1, Coat_Weight=.6)
        box((.2, .078, .022), (0, 0, .031), m, bev=.005); box((.06, .076, .03), (-.066, 0, .056), m, bev=.009); box((.058, .074, .062), (-.008, 0, .072), m, bev=.009); box((.004, .056, .026), (-.0385, 0, .084), g, (0, R_(-4), 0), .002)
        for y in (-1, 1): box((.036, .002, .026), (-.008, y * .0375, .083), g, bev=.001); box((.078, .006, .03), (.061, y * .036, .055), nt, bev=.002)
        box((.006, .076, .03), (.099, 0, .055), nt, bev=.002)
        for x in (-.062, .058):
            for y in (-1, 1): cyl(.022, .014, (x, y * .034 + (.0 if y > 0 else -.0), .022), bk, (90 if y < 0 else -90, 0, 0), 40, .003); cyl(.011, .0156, (x, y * .034, .022), nt, (90 if y < 0 else -90, 0, 0), 32)
        for y in (-1, 1): cyl(.007, .003, (-.096, y * .024, .056), plain('faro', '#f7e9b0', .2), (0, -90, 0), 24)
    return grupo(f, loc, rot, s)
def carpeta(loc, rot=0, titulo='EXPEDIENTE', sub=None, w=.24, h=.32, col='#d8b06c', hojas=4, t=.012):
    """a manila folder with papers inside and a label"""
    def f():
        m = tex('hessian_230', .4, '1k') if False else paper('manila' + col, col); box((w, h, .0012), (0, 0, .0006), m, bev=.0004); r = random.Random(3)
        for i in range(hojas): box((w * .93, h * .93, .0012), (r.uniform(0, .008), r.uniform(-.005, .006), .002 + i * (t - .003) / hojas), plain('hojas', '#efe8d6', .9), (0, 0, r.uniform(-.02, .02)), .0003)
        p = words(int(1200), int(1200 * h / w), [(titulo, .22, 'sans', .075)] + ([(sub, .32, 'serifi', .05)] if sub else []) + [('~', .62, 'x', .012, '#7a5a34', .5, 4)], col, '#4a2c14', None, 10); sheet(p, w, h, (0, 0, t), curl=.012, thick=.0012)
        box((w * .3, .02, .0012), (-w * .3, h / 2 + .008, .0008), m, bev=.0004)
    return grupo(f, loc, rot)
def reja(x, zc, w, h, y, n=6, r=.011, z=0):
    m = paint('hierro', '#3d423f', .5, .6, 8, .4, '#7a4a2a')
    for i in range(n): cyl(r, h, (x - w / 2 + w * (i + .5) / n, y, z + zc - h / 2), m, seg=16)
    for t in (-.28, .28): box((w, .012, .035), (x, y, z + zc + t * h), m, bev=.002)
def pizarra(im, w, h, loc, rotz=0, marco='#8a5a30'):
    def f():
        sheet(im, w, h, (0, -.003, 0), (90, 0, 0), n=2, rough=.9); wd = tex('oak_veneer_01', .8, '1k', tint=None) if False else wood('marcop', '#4a2a12', '#7a4a24', '#a06c3c', .5, 0, 1)
        for s in (-1, 1): box((w + .1, .035, .05), (0, 0, s * (h / 2 + .02)), wd); box((.05, .035, h), (s * (w / 2 + .02), 0, 0), wd)
        box((w * .9, .07, .02), (0, -.045, -h / 2 - .04), wd); box((.07, .012, .012), (-.1, -.05, -h / 2 - .024), plain('tiza', '#f6f4ec', .9), bev=.004); box((.12, .045, .03), (.25, -.05, -h / 2 - .015), plain('borrador', '#5a4a3a', .9), bev=.004)
    return grupo(f, loc, rotz)
def viruta(loc, rot=0, s=1, seed=1):
    """a curl of planed wood"""
    r = random.Random(seed); K = 60; v = []; f = []; w = .02 * s; t = r.uniform(1.5, 3)
    for k in range(K): a = k / K * t * 6.28; R1 = (.006 + .012 * k / K) * s; v += [(R1 * math.cos(a) + .02 * s * k / K, -w / 2 + .012 * k / K, R1 * math.sin(a) + .019 * s), (R1 * math.cos(a) + .02 * s * k / K, w / 2 + .012 * k / K, R1 * math.sin(a) + .019 * s)]
    for k in range(K - 1): b = 2 * k; f.append((b, b + 1, b + 3, b + 2))
    return mesh('viruta', v, f, leafmat('viruta', '#d2a468', '#edd2a2', .3), loc, (0, 0, R_(rot)), True)
def billete(col='#4f8a72', val='RD$', seed=1):
    """an invented banknote face: guilloche and the word PESOS, no portrait, no real design"""
    im = Image.new('RGB', (1000, 440), '#e9e6d4'); d = ImageDraw.Draw(im)
    for k in range(46): d.line([(x, 220 + (180 - k * 3.4) * math.sin(x / (60 + k * 1.7) + k * .22) * .9) for x in range(0, 1001, 6)], fill=col, width=2)
    d.rectangle((18, 18, 982, 422), outline=col, width=9); d.ellipse((330, 60, 670, 380), fill='#efecdc', outline=col, width=8); d.text((500, 205), val, font=font('serifb', 120), fill=col, anchor='mm'); d.text((500, 300), 'PESOS', font=font('serifb', 50), fill=col, anchor='mm')
    rd3d._n[0] += 1; p = os.path.join(assets3d.PH, f'w{os.getpid()}-{rd3d._n[0]}.png'); im.save(p); return p
def fajo(loc, rot=0, col='#4f8a72', t=.012, banda='#c98a3a'):
    """a banded bundle of notes"""
    def f():
        k = 'fajo' + col
        if k not in kit3d._m: kit3d._m[k] = billete(col)
        r = random.Random(int(loc[0] * 999)); n = 7
        g = kit3d._m.get('cantob' + col)
        if not g: q = NT('cantob'); w = q.n('ShaderNodeTexWave', bands_direction='Z'); w.inputs['Scale'].default_value = 420; w.inputs['Distortion'].default_value = 2; q.l(q.map(), w.inputs[0]); q.l(q.ramp(w.outputs[1], [(.2, col), (.7, '#e6e2d0')]), q.b.inputs['Base Color']); q.set(Roughness=.9); g = kit3d._m['cantob' + col] = q.mat
        for i in range(n): box((.156, .067, t / n * .96), (r.uniform(-.0012, .0012), r.uniform(-.0012, .0012), t * (i + .5) / n), g, (0, 0, r.uniform(-.008, .008)), .0002)
        sheet(kit3d._m[k], .156, .067, (0, 0, t + .0006), curl=.006, thick=.0002, n=8); box((.03, .0685, t + .0022), (0, 0, t / 2 + .0002), paper('banda' + banda, banda), bev=.0006)
    return grupo(f, loc, rot)
def cajamadera(loc, rot=0, w=1.2, d=.9, h=.9, textos=(), tint='#e2c08c', palet=True):
    """a shipping crate of planks with battens and stencilled words (text, z 0-1, size)"""
    def f():
        m = tex('oriented_strand_board', 1.4, '1k'); m2 = tex('raw_plank_wall', 1.6, '1k', tint='#fff0d4'); z0 = .12 if palet else 0
        box((w, d, h), (0, 0, z0 + h / 2), m, bev=.004); b = .09; t = .022
        for y in (-1, 1):
            for z in (0, 1): box((w + 2 * t, t, b), (0, y * (d / 2 + t / 2), z0 + b / 2 + z * (h - b)), m2)
            for x in (-1, 1): box((b, t, h - 2 * b), (x * (w / 2 - b / 2), y * (d / 2 + t / 2), z0 + h / 2), m2)
        for x in (-1, 1):
            for z in (0, 1): box((t, d, b), (x * (w / 2 + t / 2), 0, z0 + b / 2 + z * (h - b)), m2)
            for y in (-1, 1): box((t, b, h - 2 * b), (x * (w / 2 + t / 2), y * (d / 2 - b / 2), z0 + h / 2), m2)
        box((w + 2 * t, d + 2 * t, t), (0, 0, z0 + h + t / 2), m)
        if palet:
            for x in (-1, 0, 1): box((.09, d, .1), (x * (w / 2 - .06), 0, .05), m2)
        for (tx, z, s) in textos: calco(tx, w * .72, h * s, (0, -d / 2 - .0015, z0 + h * z))
    return grupo(f, loc, rot)
def calco(t, w, h, loc, col='#1c1712', kind='sans', rot=(90, 0, 0)):
    """stencil paint: words with transparent ground"""
    k = 1400; H_ = int(k * h / w); im = Image.new('L', (k, H_), 0); d = ImageDraw.Draw(im); px = int(H_ * .9); F = font(kind, px); b = d.textbbox((0, 0), t, font=F)
    if b[2] - b[0] > k * .97: F = font(kind, int(px * k * .97 / (b[2] - b[0])))
    d.text((k / 2, H_ / 2), t, font=F, fill=235, anchor='mm'); import numpy as np
    a = np.asarray(im, np.float32); q = np.asarray(Image.fromarray((np.random.default_rng(3).random((H_ // 6 + 1, k // 6 + 1)) * 255).astype('uint8')).resize((k, H_), Image.BICUBIC), np.float32) / 255; a = a * np.clip((q - .12) * 3, .25, 1); rd3d._n[0] += 1; p = os.path.join(assets3d.PH, f'w{os.getpid()}-{rd3d._n[0]}.png'); Image.fromarray(a.clip(0, 255).astype('uint8')).save(p)
    o = sheet(p, w, h, loc, rot, n=1, thick=0); o.modifiers.clear(); T = NT('calco'); i = T.n('ShaderNodeTexImage'); i.image = D.images.load(p); i.image.colorspace_settings.name = 'Non-Color'; T.l(T.co.outputs['UV'], i.inputs[0]); T.l(i.outputs[0], T.b.inputs['Alpha']); T.set(Base_Color=srgb(col), Roughness=.8); o.data.materials.clear(); o.data.materials.append(T.mat); return o
def contenedor(loc, rot=0, col='#b8482c', L=6.06, W=2.44, H=2.59):
    """a shipping container with real corrugation"""
    def f():
        m = tex('container_side', 2.4, '2k', tint=col) if False else paint('cont' + col, col, .5, .45, .9, .25, '#6a4a34'); st = m
        def ch(n0, w, place):
            v = []; fs = []; n = int(w / .28); prof = [(0, 0), (.07, 0), (.105, .036), (.175, .036), (.21, 0)]; pts = []
            for k in range(n): pts += [(-w / 2 + (k * w / n) + a * (w / n) / .28 * 1.0, b) for a, b in prof[:4]] + [(-w / 2 + (k * w / n) + .21 * (w / n) / .28, 0)]
            pts.append((w / 2, 0))
            for x, y in pts: v += [place(x, y, .12), place(x, y, H - .1)]
            fs = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(len(pts) - 1)]; mesh('ch', v, fs, m)
        for s in (-1, 1): ch(0, L - .2, lambda x, y, z: (x, s * (W / 2 - .02 - y), z)); ch(0, W - .2, lambda x, y, z: (s * (L / 2 - .02 - y), x, z))
        for x in (-1, 1):
            for y in (-1, 1): box((.16, .16, H), (x * (L / 2 - .08), y * (W / 2 - .08), H / 2), st, bev=.01)
        for z in (.07, H - .06):
            for y in (-1, 1): box((L, .1, .12), (0, y * (W / 2 - .05), z), st, bev=.01)
            for x in (-1, 1): box((.1, W, .12), (x * (L / 2 - .05), 0, z), st, bev=.01)
        box((L - .1, W - .1, .05), (0, 0, H - .05), st)
    return grupo(f, loc, rot)
def cana(area_, n, seed=1, h=2.6, avoid=()):
    """a sugar-cane field"""
    r = random.Random(seed); ms = []; gm = leafmat('caña', '#4a7426', '#a9b84c', .35); st = plain('tallo', '#8f8a3c', .5)
    for q in range(5):
        v = []; f = []
        def tira(p0, L, a, el, w):
            N = 12; b0 = len(v)
            for k in range(N + 1):
                u = k / N; x = L * u * math.cos(el) * (1 + .35 * u); z = L * (u * math.sin(el) - .85 * u * u); ww = w * math.sin(math.pi * min(1, .15 + u * .85)) ** .6
                for s in (-1, 1): v.append((p0[0] + x * math.cos(a) - s * ww * math.sin(a), p0[1] + x * math.sin(a) + s * ww * math.cos(a), p0[2] + z))
                if k: b = b0 + 2 * k; f.append((b - 2, b - 1, b + 1, b))
        for t in range(4):
            x, y = r.uniform(-.2, .2), r.uniform(-.2, .2); H_ = h * r.uniform(.75, 1)
            for k in range(18): tira((x, y, H_ * (.06 + .94 * k / 18)), r.uniform(.8, 1.35), r.uniform(0, 6.28), r.uniform(.7, 1.4), .02)
        m = D.meshes.new('caña'); m.from_pydata(v, [], f); m.materials.append(gm); ms.append(m)
    for i in range(n):
        x, y = r.uniform(area_[0], area_[1]), r.uniform(area_[2], area_[3])
        if any(a <= x <= b and c <= y <= d for a, b, c, d in avoid): continue
        o = D.objects.new('caña', r.choice(ms)); bpy.context.scene.collection.objects.link(o); o.location = (x, y, area_[4] if len(area_) > 4 else 0); o.rotation_euler = (0, 0, r.uniform(0, 6.28)); o.scale = [r.uniform(.85, 1.15)] * 3
def flamboyan(loc, h=5, R=3.6, n=1500, seed=1, flor=.62):
    """a flame tree in bloom: flat umbrella crown, red-orange flowers over feathery green"""
    r = random.Random(seed); e = D.objects.new('flamb', None); bpy.context.scene.collection.objects.link(e); old = set(D.objects); bk = tex('bark_brown_02', 1, '1k')
    for k in range(8):
        a = k * .785 + r.uniform(-.3, .3); q = r.uniform(.5, .85) * R; c = D.curves.new('rama', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 3; s = c.splines.new('NURBS'); P = [(0, 0, 0, .2), (.05 * math.cos(a), .05 * math.sin(a), h * .3, .15), (q * .3 * math.cos(a), q * .3 * math.sin(a), h * .55, .1), (q * .7 * math.cos(a + .2), q * .7 * math.sin(a + .2), h * .78, .05), (q * math.cos(a), q * math.sin(a), h * .9, .015)]; s.points.add(4)
        for p, (x, y, z, w) in zip(s.points, P): p.co = (x, y, z, 1); p.radius = w
        s.use_endpoint_u = True; s.order_u = 4; obj('rama', c, bk)
    ms = []
    for kind in ('f', 'f', 'v'):
        for t in range(3):
            v = []; f = []
            for i in range(26 if kind == 'f' else 60):
                p = Vector((r.gauss(0, .13), r.gauss(0, .13), r.gauss(0, .07))); d = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(.6, .6))).normalized(); u = d.orthogonal().normalized(); w = d.cross(u); s = r.uniform(.03, .05) if kind == 'f' else r.uniform(.018, .03); b = len(v); v += [p - u * s - w * s * .7, p + u * s - w * s * .7, p + u * s + w * s * .7, p - u * s + w * s * .7]; f.append((b, b + 1, b + 2, b + 3))
            m = D.meshes.new('fl'); m.from_pydata(v, [], f); m.materials.append(leafmat('flor', '#c42a10', '#f2551f', .35) if kind == 'f' else leafmat('hojaf', '#2f5f1f', '#6f9a35', .4)); ms.append((kind, m))
    fl = [m for k, m in ms if k == 'f']; gr = [m for k, m in ms if k == 'v']
    for i in range(n):
        a = r.uniform(0, 6.283); q = R * math.sqrt(r.random()); lump = .35 * noise.noise(Vector((math.cos(a) * q * .7, math.sin(a) * q * .7, seed))); z = h * (.95 - .22 * (q / R) ** 2) + lump + r.gauss(0, .12) - (r.uniform(0, .45) if r.random() > flor else 0)
        o = D.objects.new('fl', r.choice(fl if r.random() < flor else gr)); bpy.context.scene.collection.objects.link(o); o.location = (q * math.cos(a), q * math.sin(a), z); o.rotation_euler = (r.uniform(-.5, .5), r.uniform(-.5, .5), r.uniform(0, 6.28)); o.scale = [r.uniform(1, 1.8)] * 3
    for o in set(D.objects) - old:
        if o.parent is None: o.parent = e
    e.location = loc; return e
def glorieta(loc, rot=0, R=2.3, col='#f4ecda', techo='#b5452f'):
    """the bandstand of a town square"""
    def f():
        cc = tex('concrete_floor_worn_001', 2, '1k'); wt = paint('glor', col, .55, .3, 1, .12, '#b9ab8e'); n = 8
        for r_, z in ((R + .7, 0), (R + .4, .17), (R + .1, .34)): o = lathe([(0, 0), (r_, 0), (r_, .17), (0, .17)], (0, 0, z), cc, 8, (0, 0, R_(22.5))); [setattr(p, 'use_smooth', False) for p in o.data.polygons]
        z0 = .51; H_ = 2.7
        for i in range(n):
            a = 2 * math.pi * (i + .5) / n; x, y = R * math.cos(a), R * math.sin(a); lathe([(.13, 0), (.13, .1), (.085, .16), (.075, H_ - .2), (.11, H_ - .12), (.12, H_)], (x, y, z0), wt, 24)
            b = 2 * math.pi * (i + 1.5) / n; X, Y = R * math.cos(b), R * math.sin(b); mx, my = (x + X) / 2, (y + Y) / 2; L = math.hypot(X - x, Y - y); an = math.atan2(Y - y, X - x); box((L, .1, .3), (mx, my, z0 + H_ + .1), wt, (0, 0, an))
            if i != 5:
                box((L - .15, .06, .06), (mx, my, z0 + .9), wt, (0, 0, an)); box((L - .15, .05, .05), (mx, my, z0 + .15), wt, (0, 0, an))
                for k in range(1, 13): t = k / 13; box((.03, .03, .72), (x + (X - x) * t, y + (Y - y) * t, z0 + .52), wt, (0, 0, an), .002)
        o = lathe([(R + .55, 0), (R * .5, .75), (.25, 1.25), (.2, 1.55), (.3, 1.6), (0, 2.1)], (0, 0, z0 + H_ + .24), tex('corrugated_iron_02', 1.6, '2k', tint=techo, bump=.4) if False else paint('techo' + techo, techo, .5, .5, 1.2, .3, '#7a5a48'), 8, (0, 0, R_(22.5))); [setattr(p, 'use_smooth', False) for p in o.data.polygons]; o2 = lathe([(0, .02), (R + .55, -.02)], (0, 0, z0 + H_ + .24), wt, 8, (0, 0, R_(22.5)))
    return grupo(f, loc, rot)
def lata(loc, titulo, col='#b8322a', r=.037, h=.11, rot=0, ink='#fff6dc', tapa=True):
    """a tin with a painted label, no brand"""
    def f():
        lathe([(0, .002), (r * .92, .002), (r, 0), (r, h), (r * .92, h - .002), (0, h - .003)], (0, 0, 0), plain('hojalata', '#c9ccce', .27, 1), 48); k = 'lb' + titulo + col
        p = kit3d._m.get(k)
        if not p: p = kit3d._m[k] = picmat(words(1400, int(1400 * h * .84 / (2 * math.pi * r)), [(titulo, .45, 'serifb', .2, ink, .25), (titulo, .45, 'serifb', .2, ink, .75), ('· · ·', .72, 'serifb', .14, '#f2c230', .25), ('· · ·', .72, 'serifb', .14, '#f2c230', .75)], col, ink, '#f2c230'), .35)
        n = 48; v = []; f_ = []; uv = []
        for i in range(n + 1): a = 6.2832 * i / n; v += [(r * 1.008 * math.cos(a), r * 1.008 * math.sin(a), h * .08), (r * 1.008 * math.cos(a), r * 1.008 * math.sin(a), h * .92)]; uv += [((i / n + .5) % 1.0001, 0), ((i / n + .5) % 1.0001, 1)]
        f_ = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)]; m = D.meshes.new('et'); m.from_pydata(v, [], f_); U = m.uv_layers.new()
        for q in m.polygons:
            i = q.index
            for l, (du, dv) in zip(q.loop_indices, ((0, 0), (1, 0), (1, 1), (0, 1))): U.data[l].uv = ((i + du) / n, dv)
        smooth(obj('et', m, p))
    return grupo(f, loc, rot)
def botella(loc, col='#2f6a3a', h=.27, r=.036, liquido=None, etiqueta=None, tapa='#c9302c', rot=0):
    def f():
        g = plain('bot' + col, col, .06, Coat_Weight=1) if liquido is None else vidrio('bv' + col, col); lathe([(0, .004), (r * .8, .004), (r, .01), (r, h * .58), (r * .9, h * .66), (r * .42, h * .78), (r * .36, h * .94), (r * .4, h * .95)], (0, 0, 0), g, 40); lathe([(r * .42, h * .93), (r * .42, h), (0, h + .001)], (0, 0, 0), plain('tapa' + tapa, tapa, .35), 24)
        if etiqueta: 
            n = 24; v = []; w = 1.05; p = words(900, 700, [(etiqueta, .5, 'serifb', .2)], '#f3e8c8', '#5a1a16', '#5a1a16'); m = D.meshes.new('et'); 
            for i in range(n + 1): a = -math.pi / 2 - w + 2 * w * i / n; v += [(r * 1.01 * math.cos(a), r * 1.01 * math.sin(a), h * .18), (r * 1.01 * math.cos(a), r * 1.01 * math.sin(a), h * .5)]
            m.from_pydata(v, [], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)]); U = m.uv_layers.new()
            for q in m.polygons:
                for l, (du, dv) in zip(q.loop_indices, ((0, 0), (1, 0), (1, 1), (0, 1))): U.data[l].uv = ((q.index + du) / n, dv)
            smooth(obj('et', m, picmat(p, .5)))
    return grupo(f, loc, rot)
def casco_obra(loc, rot=0, col='#f2b81e', s=1, tilt=(0, 0)):
    """a builder's hard hat, about .3 m long, peak toward -Y"""
    def f():
        N = 72; K = 20; v = []; fs = []; m = plain('cascoobra' + col, col, .28, Coat_Weight=.4)
        for i in range(N):
            a = 2 * math.pi * i / N; c, s_ = math.cos(a), math.sin(a)
            for k in range(K + 1):
                u = k / K * math.pi / 2; x = .115 * math.sin(u) * c; y = .14 * math.sin(u) * s_; z = .125 * math.cos(u) ** .9 + .03; rib = .006 * max(0, 1 - (abs(x) / .018) ** 4) + .004 * max(0, 1 - ((abs(x) - .05) / .01) ** 2); z += rib * max(0, math.cos(u)) ** .3; v.append((x, y, z))
            pk = max(0, -s_) ** 2; v += [(.118 * c, .143 * s_, .028), ((.128) * c, (.153 + .045 * pk) * s_, .02 - .006 * pk), ((.128) * c, (.153 + .045 * pk) * s_, .017 - .006 * pk), (.112 * c, .137 * s_, .022)]
        q = K + 5
        for i in range(N):
            for k in range(q - 1): a, b = i * q + k, ((i + 1) % N) * q + k; fs.append((a, b, b + 1, a + 1) if False else (a, a + 1, b + 1, b))
        o = mesh('casco', v, fs, m, sm=True); w = o.modifiers.new('w', 'WELD'); w.merge_threshold = 1e-5
    return grupo(f, loc, rot, s, tilt)
def casco_moto(loc, rot=0, col='#c0262c', s=1, tilt=(0, 0)):
    """an open-face motorcycle helmet with a visor, opening toward -Y"""
    def f():
        N = 96; K = 64; v = []; fs = []; keep = []; m = plain('cmoto' + col, col, .1, Coat_Weight=1, Coat_Roughness=.03); bk = plain('forro', '#1a1a1d', .95)
        def P(i, k, e=0): a = 2 * math.pi * i / N; u = .02 + (2.35 - .02) * k / K; return ((.128 + e) * math.sin(u) * math.cos(a), (.152 + e) * math.sin(u) * math.sin(a), .1 + (.135 + e) * math.cos(u))
        ok = lambda i, k: not (P(i + .5, k + .5)[1] < -.06 and P(i + .5, k + .5)[2] < .12)
        def sh(e, mt):
            v = [P(i, k, e) for i in range(N) for k in range(K + 1)]; fs = [(i * (K + 1) + k, i * (K + 1) + k + 1, ((i + 1) % N) * (K + 1) + k + 1, ((i + 1) % N) * (K + 1) + k) for i in range(N) for k in range(K) if ok(i, k)]; fs.append(tuple(i * (K + 1) for i in range(N))[::-1]); return mesh('cm', v, fs, mt, sm=True)
        sh(0, m); o = sh(-.012, bk); w = o.modifiers.new('s', 'SOLIDIFY'); w.thickness = .01
        # white band and visor
        st = [(P(i, k, .0008)) for i in range(N) for k in (24, 29)]; mesh('banda', st, [(2 * i, 2 * i + 1, (2 * i + 3) % (2 * N), (2 * i + 2) % (2 * N)) for i in range(N)], plain('bandab', '#f4f1e8', .12, Coat_Weight=1), sm=True)
        vi = []; fv = []; A = 40
        for i in range(A + 1):
            a = math.pi * (1.08 + .84 * i / A)
            for k in range(9): z = .18 - .125 * k / 8; q = math.sqrt(max(.05, 1 - ((z - .1) / .16) ** 2)); vi.append((.139 * q * math.cos(a), .166 * q * math.sin(a) - .002, z))
            if i: fv += [((i - 1) * 9 + k, i * 9 + k, i * 9 + k + 1, (i - 1) * 9 + k + 1) for k in range(8)]
        g = NT('visor') if 'visor' not in kit3d._m else None
        if g: g.set(Base_Color=srgb('#9fb8c4'), Roughness=.02, Transmission_Weight=1, IOR=1.03, Coat_Weight=.8); kit3d._m['visor'] = g.mat
        o = mesh('visor', vi, fv, kit3d._m['visor'], sm=True); w = o.modifiers.new('s', 'SOLIDIFY'); w.thickness = .002
        for x in (-1, 1): cyl(.013, .008, (x * .129, -.04, .12), plain('perno', '#c9ccd0', .2, 1), (0, 90 * x, 0))
    return grupo(f, loc, rot, s, tilt)
def bloque(loc, rot=0, tilt=(0, 0)):
    """a hollow concrete block .4 x .15 x .2"""
    def f():
        m = tex('concrete_wall_006', .5, '1k', tint='#ffffff'); m = kit3d._m.get('blk') or paint('blk', '#b9b5ac', .95, .5, 3, .9, '#8f8a80'); kit3d._m['blk'] = m; w, d, h, t = .39, .15, .19, .028
        for y in (-1, 1): box((w, t, h), (0, y * (d - t) / 2, h / 2), m, bev=.003)
        for x in (-1, -.333, .333, 1): box((t, d - t, h), (x * (w - t) / 2, 0, h / 2), m, bev=.002)
    return grupo(f, loc, rot, 1, tilt)
def tarro(loc, etiqueta, s=1, monedas_=60, seed=1):
    """a glass jar half full of coins with a paper label"""
    def f():
        g = vidrio(); lathe([(0, .004), (.05, .004), (.054, 0), (.057, .01), (.057, .13), (.048, .148), (.048, .165), (.0455, .165), (.0455, .149), (.0535, .13), (.0535, .013), (.048, .009), (0, .009)], (0, 0, 0), g, 64); r = random.Random(seed)
        for i in range(monedas_): q = .04 * math.sqrt(r.random()); a = r.uniform(0, 6.28); moneda((q * math.cos(a), q * math.sin(a), .011 + .058 * i / monedas_ + r.uniform(0, .003)), (r.uniform(-32, 32), r.uniform(-32, 32), 0), .0125, r.choice(('#c9a24a', '#c9a24a', '#c4c6c9', '#b0743a')))
        p = words(700, 460, [(etiqueta, .5, 'serifb', .4 if len(etiqueta) < 7 else .24)], '#f3e8c8', '#5a1a16', '#5a1a16'); n = 20; v = []; w = .75; m = D.meshes.new('et'); R1 = .0578
        for i in range(n + 1): a = -math.pi / 2 - w + 2 * w * i / n; v += [(R1 * math.cos(a), R1 * math.sin(a), .045), (R1 * math.cos(a), R1 * math.sin(a), .1)]
        m.from_pydata(v, [], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)]); U = m.uv_layers.new()
        for q in m.polygons:
            for l, (du, dv) in zip(q.loop_indices, ((0, 0), (1, 0), (1, 1), (0, 1))): U.data[l].uv = ((q.index + du) / n, dv)
        smooth(obj('et', m, picmat(p, .8)))
    return grupo(f, loc, 0, s)
def mallete(loc, rot=0, s=1):
    """a turned gavel resting on its sound block"""
    def f():
        w = wood('caoba', '#3a1408', '#6a2a12', '#94461f', .22, 2, 5, .7); br = plain('latón', '#b98a3a', .24, 1); lathe([(0, 0), (.058, 0), (.06, .004), (.06, .018), (.052, .024), (0, .024)], (0, 0, 0), w, 64)
        H = lathe([(0, 0), (.024, .0), (.029, .004), (.029, .016), (.025, .02), (.027, .034), (.027, .066), (.025, .08), (.029, .084), (.029, .096), (.024, .1), (0, .1)], (0, .05, .054), w, 64, (R_(90), 0, 0)); lathe([(.0275, .046), (.0278, .047), (.0278, .053), (.0275, .054)], (0, .05, .054), br, 64, (R_(90), 0, 0))
        lathe([(.0075, .0), (.0085, .05), (.0075, .12), (.011, .19), (.0125, .215), (.009, .235), (0, .24)], (.02, 0, .056), w, 40, (0, R_(100), 0))
    return grupo(f, loc, rot, s)
def arena(tint='#e9d6b0'):
    """dry beach sand: grain, small ripples, scattered specks"""
    if 'arena' in kit3d._m: return kit3d._m['arena']
    t = NT('arena'); a = t.noise(t.map(), 2.2, 8, .65); c = t.ramp(a, [(.3, '#cdb68c'), (.7, tint)]); g = t.noise(t.map(), 420, 3, .8); mx = t.n('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = .5; t.l(c, mx.inputs[6]); t.l(t.ramp(g, [(.35, '#8a7a60'), (.52, '#ffffff')]), mx.inputs[7]); t.l(mx.outputs[2], t.b.inputs['Base Color'])
    s = t.n('ShaderNodeMath', operation='MULTIPLY_ADD'); t.l(t.noise(t.map((1, 2.4, 1)), 5, 6, .6, 1.0), s.inputs[0]); s.inputs[1].default_value = 6; t.l(g, s.inputs[2]); t.set(Roughness=.95, Specular_IOR_Level=.2); t.bump(s.outputs[0], .7, .012); kit3d._m['arena'] = t.mat; return t.mat
def banco(loc, rot=0, col='#1f6f7a', L=1.5):
    """a slatted waiting bench"""
    def f():
        m = paint('banco' + col, col, .4, .5, 1.5, .15, '#8a6a42'); 
        for k in range(4): box((L, .095, .024), (0, -.2 + k * .11, .44), m)
        for k in range(4): box((L, .024, .085), (0, .2 + k * .018, .53 + k * .105), m, (R_(-10), 0, 0))
        for x in (-L / 2 + .12, L / 2 - .12): box((.05, .05, .43), (x, -.18, .215), m); box((.05, .05, .92), (x, .24, .46), m, (R_(-5), 0, 0)); box((.05, .46, .05), (x, 0, .41), m); box((.05, .46, .035), (x, -.01, .66), m); box((.045, .045, .24), (x, -.2, .54), m)
    return grupo(f, loc, rot)
def puerta(x, y, w=.95, h=2.1, col='#8a4a24', abre=0, z=0, marco='#f3ecdc', pers=False, bisagra=-1):
    """a door in a wall at y: casing and a leaf opened toward us by `abre` degrees"""
    fr = paint('mp' + marco, marco, .5, .4, 1, .12, '#9a7f58')
    for s in (-1, 1): box((.11, .2, h + .05), (x + s * (w / 2 + .05), y - .02, z + h / 2), fr)
    box((w + .32, .22, .13), (x, y - .02, z + h + .07), fr)
    def f():
        m = paint('ph' + col, col, .42, .4, 1, .12, '#7a5a3a')
        if pers: persiana(w - .02, h - .02, (-bisagra * w / 2, 0, h / 2), m)
        else: box((w - .01, .045, h - .02), (-bisagra * w / 2, 0, h / 2), m); [box((w * .66, .02, q), (-bisagra * w / 2, -.028, c), m, bev=.01) for c, q in ((h * .26, h * .34), (h * .72, h * .38))]
        ball(.03, (-bisagra * (w - .08), -.06, h * .48), plain('latón', '#b98a3a', .24, 1))
    return grupo(f, (x + bisagra * w / 2, y - .03, z), bisagra * abre)
def rayo(px, py):
    """what the camera sees at (px, py) of the frame (0-1, from the top left): hit point, normal"""
    s = bpy.context.scene; c = s.camera; bpy.context.view_layer.update(); W = 36 / c.data.lens / 2; d = c.matrix_world.to_quaternion() @ Vector(((px - .5) * 2 * W, (.5 - py) * 2 * W * .625, -1)); ok, p, n, *_ = s.ray_cast(bpy.context.evaluated_depsgraph_get(), c.location, d.normalized()); return (p, n) if ok else (None, None)
def pegar(path, px, py, w, h, giro=0, off=.002, **k):
    """sticks a picture on the surface seen at (px, py), upright"""
    p, n = rayo(px, py); z = n.normalized(); y = (Vector((0, 0, 1)) - z * z.z); y = y.normalized() if y.length > .1 else Vector((0, 1, 0)); x = y.cross(z); o = sheet(path, w, h, (0, 0, 0), **{'n': 2, 'rough': .5, **k}); from mathutils import Matrix
    M = Matrix((x, y, z)).transposed().to_4x4() @ Matrix.Rotation(R_(giro), 4, 'Z'); M.translation = p + z * off; o.matrix_world = M; return o
def suelo_en(x, y, z=5):
    """height of the first surface under (x, y, z)"""
    bpy.context.view_layer.update(); ok, p, *_ = bpy.context.scene.ray_cast(bpy.context.evaluated_depsgraph_get(), Vector((x, y, z)), Vector((0, 0, -1))); return p.z if ok else 0
def posar(e, x, y, z=5, dz=0):
    """moves a scanned model so its lowest point rests on what is under (x, y)"""
    q = size(e); e.location.x += 500; h = suelo_en(x, y, z); e.location.x -= 500; q = size(e); e.location = (e.location.x + x - (q[0][0] + q[0][1]) / 2, e.location.y + y - (q[1][0] + q[1][1]) / 2, e.location.z + h - q[2][0] + dz); bpy.context.view_layer.update(); return h
def mosaico(c0='#e9dcc0', c1='#a8402e', c2='#2f5f6a', c3='#d9a54a', lado_=.25, rough=.22):
    """the patterned cement tiles of old Dominican houses"""
    k = 'mos' + c0 + c1 + c2
    if k in kit3d._m: return kit3d._m[k]
    N = 512; S_ = N * 2; im = Image.new('RGB', (S_, S_), c0); d = ImageDraw.Draw(im); r = random.Random(1)
    for i in range(2):
        for j in range(2):
            x, y = i * N, j * N; cx, cy = x + N // 2, y + N // 2
            for (a, b) in ((x, y), (x + N, y), (x, y + N), (x + N, y + N)): d.ellipse((a - 190, b - 190, a + 190, b + 190), fill=c1); d.ellipse((a - 150, b - 150, a + 150, b + 150), fill=c0); d.ellipse((a - 110, b - 110, a + 110, b + 110), fill=c2)
            for t in range(8): a = t * math.pi / 4; q = 150 if t % 2 == 0 else 105; w = 46 if t % 2 == 0 else 34; P = [(cx + q * math.cos(a), cy + q * math.sin(a)), (cx + w * math.cos(a + .6), cy + w * math.sin(a + .6)), (cx, cy), (cx + w * math.cos(a - .6), cy + w * math.sin(a - .6))]; d.polygon(P, fill=c3 if t % 2 else c1)
            d.ellipse((cx - 24, cy - 24, cx + 24, cy + 24), fill=c2)
    im = im.filter(ImageFilter.GaussianBlur(1.2)); d = ImageDraw.Draw(im); [(d.line((q, 0, q, S_), fill='#8f8570', width=5), d.line((0, q, S_, q), fill='#8f8570', width=5)) for q in (2, N, S_ - 2)]
    p = os.path.join(assets3d.PH, f'w{os.getpid()}-{k[3:10].strip("#")}mos.png'); im.save(p)
    t = NT(k); n = t.n('ShaderNodeTexImage'); n.image = D.images.load(p); n.projection = 'BOX'; t.l(t.map([1 / (lado_ * 2)] * 3), n.inputs[0]); mx = t.n('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = .6; t.l(n.outputs[0], mx.inputs[6]); wn = t.noise(t.map(), 2.3, 12, .75); t.l(t.ramp(wn, [(.3, '#a89c88'), (.62, '#ffffff')]), mx.inputs[7]); t.l(mx.outputs[2], t.b.inputs['Base Color']); t.l(t.ramp(wn, [(.3, rough + .25), (.7, rough)]), t.b.inputs['Roughness']); t.bump(n.outputs[0], .05, .001); kit3d._m[k] = t.mat; return t.mat
