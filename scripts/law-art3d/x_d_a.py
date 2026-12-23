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
    for s in (-1, 1): box((.09, th, h + .18), (x + s * (w / 2 + .035), y - .01, c), m); box((w + .2, th, .09), (x, y - .01, c + s * (h / 2 + .035)), m)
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
