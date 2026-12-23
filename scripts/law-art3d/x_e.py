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

# ============ agent e: own additions (above: a snapshot of agent a's pieces) ============
from PIL import ImageFont
def fondo2(i, U=.5, luz=1, vista=1, res='4k', tilt=0):
    """panorama at column U straight ahead; light and visible brightness set apart"""
    f = assets3d._files(i)['hdri']; res = res if res in f else '2k'; f = f[res]; k = 'hdr' if 'hdr' in f else 'exr'; p = assets3d._get(f[k]['url'], f'{assets3d.PH}/hdri/{i}_{res}.{k}')
    w = D.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; t = w.node_tree; bg = next(n for n in t.nodes if n.type == 'BACKGROUND'); e = t.nodes.new('ShaderNodeTexEnvironment'); e.image = D.images.load(p, check_existing=True)
    m = t.nodes.new('ShaderNodeMapping'); m.inputs['Rotation'].default_value = (R_(tilt), 0, R_((.5 - U) * 360 - 90)); c = t.nodes.new('ShaderNodeTexCoord'); L = t.links.new; L(c.outputs['Generated'], m.inputs[0]); L(m.outputs[0], e.inputs[0]); L(e.outputs[0], bg.inputs[0])
    lp = t.nodes.new('ShaderNodeLightPath'); mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = luz; mr.inputs['To Max'].default_value = vista; L(lp.outputs['Is Camera Ray'], mr.inputs['Value']); L(mr.outputs[0], bg.inputs[1])
_F = {'serif': 'libre-caslon-text-latin-400-normal.ttf', 'serifb': 'libre-caslon-text-latin-700-normal.ttf', 'serifi': 'libre-caslon-text-latin-400-italic.ttf'}
def tipo(k, px):
    if k in _F: return ImageFont.truetype(os.path.join(rd3d.FD, _F[k]), int(px))
    if k == 'mano': return letra(int(px))
    if k == 'mono': return ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf', int(px))
    if k == 'sansb': return ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', int(px))
    if k == 'narrow': return ImageFont.truetype('/usr/share/fonts/truetype/crosextra/Carlito-Bold.ttf', int(px))
    return ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf', int(px))
def firma(d, x, y, w, col='#1c2f6e', seed=1, lw=4):
    """a scribbled signature"""
    r = random.Random(seed); P = []; n = 46; a = r.uniform(.9, 1.3)
    for i in range(n):
        u = i / (n - 1); P.append((x + w * (u + .05 * math.sin(i * 1.9 * a)), y - w * .11 * (math.sin(i * 1.35 * a) * (1.25 - u) + .5 * math.sin(i * .5 + seed)) * (1.6 if i < 7 else .8)))
    Q = []
    for i in range(1, n - 2):
        for k in range(8):
            s = k / 8; p0, p1, p2, p3 = P[i - 1:i + 3]; Q.append(tuple(.5 * (2 * p1[j] + (p2[j] - p0[j]) * s + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * s * s + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * s ** 3) for j in (0, 1)))
    for i in range(len(Q) - 1): d.line((*Q[i], *Q[i + 1]), fill=col, width=max(1, int(lw * (.7 + .5 * math.sin(i * .23)))))
    d.line((x - w * .02, y + w * .1, x + w * .95, y + w * .03), fill=col, width=lw)
def guarda(im):
    rd3d._n[0] += 1; p = os.path.join(assets3d.PH, f'w{os.getpid()}-{rd3d._n[0]}.png'); im.save(p); return p
CUERPO = 'Las partes declaran que han leído este documento, que lo entienden y que lo aceptan tal como está escrito. Cada una conserva un original firmado, con el mismo valor. Lo que aquí se acuerda obliga a quienes lo firman, y todo cambio debe hacerse también por escrito. Para lo que no esté previsto se aplica la ley dominicana. '
def doc(items, w=1200, h=1550, bg='#ece5d4', ink='#1d1b19', m=.1, stain=3, seed=1, y=.07):
    """a printed page that reads as real: ('t', text, size, font) title; ('p', text or lines n, size) paragraph; ('f', label, handwriting) field; ('s', [names]) signatures; ('g', gap); ('l',) rule; ('row', [cells], bold)"""
    im = Image.open(words(w, h, [], bg, stain=stain, seed=seed)).convert('RGB'); d = ImageDraw.Draw(im); Y = y * h; M = m * w; W = w - 2 * M; r = random.Random(seed)
    for it in items:
        k = it[0]
        if k == 't':
            px = (it[2] if len(it) > 2 else .034) * h; F = tipo(it[3] if len(it) > 3 else 'serifb', px); b = d.textbbox((0, 0), it[1], font=F)
            if b[2] > W: px *= W / b[2]; F = tipo(it[3] if len(it) > 3 else 'serifb', px)
            d.text((w / 2, Y + px * .6), it[1], font=F, fill=it[4] if len(it) > 4 else ink, anchor='mm'); Y += px * 1.45
        elif k == 'p':
            px = (it[2] if len(it) > 2 else .0135) * h; F = tipo(it[3] if len(it) > 3 else 'serif', px); lines = []; cur = ''; full = isinstance(it[1], int); n = it[1] if full else 999; src = (CUERPO * 9).split() if full else it[1].split(); 
            if full: j = r.randrange(0, 40); src = src[j:]
            for q in src:
                if d.textlength(cur + ' ' + q, font=F) > W: lines.append(cur); cur = q
                else: cur = (cur + ' ' + q).strip()
                if len(lines) >= n: break
            if len(lines) < n: lines.append(cur)
            for i, L in enumerate(lines):
                q = L.split(); last = i == len(lines) - 1
                if last or len(q) < 3: d.text((M, Y), L if not (full and last) else ' '.join(q[:max(2, len(q) * 2 // 3)]) + '.', font=F, fill=ink)
                else:
                    sp = (W - sum(d.textlength(a, font=F) for a in q)) / (len(q) - 1); x = M
                    for a in q: d.text((x, Y), a, font=F, fill=ink); x += d.textlength(a, font=F) + sp
                Y += px * 1.42
            Y += px * .7
        elif k == 'f':
            px = (it[3] if len(it) > 3 else .017) * h; F = tipo('sans', px * .8); d.text((M, Y + px), it[1], font=F, fill=ink, anchor='ls'); x = M + d.textlength(it[1] + ' ', font=F); d.line((x, Y + px * 1.15, w - M, Y + px * 1.15), fill='#77736a', width=max(1, w // 600)); d.text((x + px * .5, Y + px * .95), it[2], font=tipo('mano', px * 1.35), fill='#1c2f6e', anchor='ls'); Y += px * 2.1
        elif k == 's':
            n = len(it[1]); c = W / n; Y += .045 * h
            for i, q in enumerate(it[1]):
                x = M + c * i; d.line((x + c * .06, Y, x + c * .94, Y), fill='#55514a', width=max(1, w // 600)); d.text((x + c / 2, Y + .014 * h), q, font=tipo('sans', .0115 * h), fill=ink, anchor='mm')
                if not (len(it) > 2 and i in it[2]): firma(d, x + c * .16, Y - .012 * h, c * .62, seed=seed + i * 3 + 1, lw=max(2, w // 300))
            Y += .045 * h
        elif k == 'g': Y += it[1] * h
        elif k == 'l': d.line((M, Y, w - M, Y), fill=it[1] if len(it) > 1 else '#8a857a', width=max(1, w // 500)); Y += .012 * h
        elif k == 'row':
            px = (it[3] if len(it) > 3 else .0145) * h; F = tipo('sansb' if len(it) > 2 and it[2] else 'sans', px); n = len(it[1])
            for i, q in enumerate(it[1]):
                if i == 0: d.text((M, Y), q, font=F, fill=ink)
                else: d.text((M + W * (i + 1) / n if n > 1 else M, Y), q, font=F, fill=ink, anchor='ra')
            Y += px * 1.75
    return guarda(im)
def hoja(items, loc, rot=0, w=.216, h=.279, curl=.02, tilt=(0, 0), **k):
    s = sheet(doc(items, **k), w, h, (loc[0], loc[1], loc[2] + curl * .045), (tilt[0], tilt[1], rot), curl); return s
def montón(loc, n=8, rot=0, w=.216, h=.279, seed=1, top=None, bg='#f3efe4'):
    """a slightly untidy pile of sheets; top = picture of the last"""
    r = random.Random(seed); m = paper('resma', bg)
    for i in range(n): box((w, h, .0009), (loc[0] + r.uniform(-.004, .004), loc[1] + r.uniform(-.004, .004), loc[2] + .0006 + i * .0011), m, (0, 0, R_(rot + r.uniform(-2.5, 2.5))), 0)
    if top: sheet(top, w, h, (loc[0], loc[1], loc[2] + n * .0011 + .0012), (0, 0, rot), .008)
    return loc[2] + n * .0011 + .002
def anillo(loc, rot=(0, 0, 0), R=.0095, col='#d9a441'):
    m = plain('oro', col, .16, 1); return lathe([(R - .0011, -.0022), (R + .0002, -.0022), (R + .0008, -.0012), (R + .001, 0), (R + .0008, .0012), (R + .0002, .0022), (R - .0011, .0022), (R - .0011, -.0022)], loc, m, 96, tuple(R_(a) for a in rot))
def ropa_tela(name, col, tx='rough_linen', sc=.35): return tex(tx, sc, '1k', tint=col)
def hojas_mesh(centros, n, r_, mat, seed=1, size=(.05, .09), W=.45):
    """a cloud of small folded leaves around centres (numpy); centros = (x,y,z,radius)"""
    import numpy as np
    R = np.random.default_rng(seed); C = np.array(centros, np.float32); k = R.integers(0, len(C), n); d = R.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; rad = C[k, 3] * R.random(n) ** .38; P = C[k, :3] + d * rad[:, None] * np.array([1, 1, r_])
    a = R.normal(size=(n, 3)); a[:, 2] -= .35; a /= np.linalg.norm(a, axis=1)[:, None]; b = np.cross(a, R.normal(size=(n, 3))); b /= np.linalg.norm(b, axis=1)[:, None]; L = R.uniform(*size, n)[:, None]; w = L * W * .5; nn = np.cross(a, b)
    V = np.stack([P, P + a * L * .45 + b * w + nn * w * .35, P + a * L, P + a * L * .45 - b * w + nn * w * .35], 1).astype(np.float32)
    F = (np.array([[0, 1, 2], [0, 2, 3]])[None] + (np.arange(n) * 4)[:, None, None]).reshape(-1); me = D.meshes.new('hojas'); me.vertices.add(n * 4); me.vertices.foreach_set('co', V.reshape(-1)); me.loops.add(len(F)); me.loops.foreach_set('vertex_index', F.astype(np.int32)); me.polygons.add(n * 2); me.polygons.foreach_set('loop_start', np.arange(0, n * 6, 3, dtype=np.int32)); me.update(calc_edges=True); return obj('hojas', me, mat)
def arbol(loc, h=5, R=3, seed=1, flor=None, dens=1, verde=('#2c5a1c', '#7fa83a'), hoja=(.07, .13), plano=.38, tronco='bark_brown_02'):
    """a broad tropical crown on a forking trunk; flor = flower colours (dark, light) for a flamboyán, or None"""
    r = random.Random(seed); T = tex(tronco, .8, '1k', bump=.6); C = []; e0 = set(D.objects); f0 = h * .36
    tubo([(0, 0, -.1), (.04 * R, .02, f0 * .5), (.02 * R, .03, f0)], .05 * h * .42, T)
    for i in range(9):
        a = i * 2.4 + r.uniform(-.3, .3); q = R * r.uniform(.45, .85); z = h * r.uniform(.72, .95); p = (q * math.cos(a), q * math.sin(a), z); tubo([(.02 * R, .03, f0 * .92), (p[0] * .35, p[1] * .35, f0 + (z - f0) * .5), (p[0] * .8, p[1] * .8, z - h * .06), p], .018 * h * .5, T, 6)
        for _ in range(4): C.append((p[0] + r.uniform(-.3, .3) * R, p[1] + r.uniform(-.3, .3) * R, z + r.uniform(-.06, .1) * h, R * r.uniform(.22, .36)))
    n = int(26000 * dens); hojas_mesh(C, n, plano + .2, leafmat('hj' + verde[0], *verde), seed, hoja)
    if flor: hojas_mesh([(x, y, z + q * .22, q * 1.02) for x, y, z, q in C], int(n * .9), plano + .15, leafmat('fl' + flor[0], *flor, .3), seed + 5, (hoja[0] * .8, hoja[1] * .75), .8)
    e = D.objects.new('arbol', None); bpy.context.scene.collection.objects.link(e)
    for o in set(D.objects) - e0:
        if o.parent is None and o is not e: o.parent = e
    e.location = loc; e.rotation_euler = (0, 0, r.uniform(0, 6)); return e
FLAMBOYAN = ('#c22a10', '#ff6a2a')
def celosia_sombra(loc, target, w=1.4, h=1.5, n=12, ab=.5):
    """slats out of frame, only for the bars of shadow they throw"""
    q = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); m = plain('neg', '#222222', .9); e = D.objects.new('g', None); bpy.context.scene.collection.objects.link(e); e.location = loc; e.rotation_euler = q
    for i in range(n): o = box((w, h / n * (1 - ab), .004), (0, -h / 2 + h * (i + .5) / n, 0), m, bev=0); o.parent = e; o.visible_camera = False
    for x in (-w / 2, 0, w / 2): o = box((.06, h, .006), (x, 0, 0), m, bev=0); o.parent = e; o.visible_camera = False
    return e
def letrero(lines, w, h, loc, rotz=0, bg='#f3ead2', ink='#1d3557', frame='#b5533c', kind='sansb', grueso=.02, metal=False, tiltx=0, res=1400):
    """a painted sign with worn edges and chips; lines [(text, y, size, colour)]"""
    H_ = int(res * h / w); im = Image.new('RGB', (res, H_), bg); d = ImageDraw.Draw(im)
    if frame: g = int(res * .018); d.rounded_rectangle((g, g, res - g, H_ - g), int(res * .02), outline=frame, width=int(res * .01))
    for L in lines:
        k = L[4] if len(L) > 4 else kind; px = L[2] * H_; F = tipo(k, px); b = d.textlength(L[0], font=F)
        if b > res * .88: px *= res * .88 / b; F = tipo(k, px)
        d.text((res / 2, L[1] * H_), L[0], font=F, fill=L[3] if len(L) > 3 and L[3] else ink, anchor='mm')
    import numpy as np
    N = np.random.default_rng(len(lines[0][0])); q = Image.fromarray((N.random((H_ // 6 + 1, res // 6 + 1)) * 255).astype('uint8')).resize((res, H_), 3).filter(ImageFilter.GaussianBlur(3)); a = np.asarray(im, np.float32); s = np.asarray(q, np.float32) / 255; yy, xx = np.mgrid[0:H_, 0:res]; edge = np.minimum(np.minimum(xx, res - xx), np.minimum(yy, H_ - yy)) / res; chip = (s > .72 + np.clip(edge * 4, 0, .3))[..., None]; big = np.asarray(Image.fromarray((N.random((5, 9)) * 255).astype('uint8')).resize((res, H_), 3), np.float32)[..., None] / 255
    a = a * (.86 + .16 * big); a = np.where(chip, np.array([120, 98, 74]) if not metal else np.array([126, 74, 44]), a); p = guarda(Image.fromarray(a.clip(0, 255).astype('uint8')))
    e = D.objects.new('letrero', None); bpy.context.scene.collection.objects.link(e); b = box((w, grueso, h), (0, grueso / 2 + .001, 0), paint('canto' + bg, bg, .6, .5, 3, .2, '#6b5a45'), bev=.002); s = sheet(p, w * .997, h * .997, (0, 0, 0), (90, 0, 0), rough=.45 if metal else .62, n=2); b.parent = e; s.parent = e; e.location = loc; e.rotation_euler = (R_(tiltx), 0, R_(rotz)); return e
def casco(loc, rot=0, col='#f2b81c', s=1, tilt=(0, 0)):
    """a site helmet: shell with ridges, peak and brim"""
    m = plain('casco' + col, col, .3, Coat_Weight=.35, Coat_Roughness=.25)
    def f():
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=96, v_segments=48, radius=1); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -.02], context='VERTS')
        for v in bm.verts:
            x, y, z = v.co; rg = .035 * sum(math.exp(-((x - c) / .07) ** 2) for c in (-.3, 0, .3)) * min(1, z * 1.6) * (1 if y < .75 else .3); q = 1 + rg; v.co = Vector((x * .108 * q, y * .137 * q, z * .125 * q)); 
            if z < .16: k = (1 - z / .16) ** 2; ext = .012 + (.045 * max(0, -y) ** 2.2); v.co.x += x * .012 * k; v.co.y += (y / max(.001, math.hypot(x, y))) * ext * k; v.co.z -= .004 * k
        me = D.meshes.new('casco'); bm.to_mesh(me); bm.free(); o = smooth(obj('casco', me, m)); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .003; o.location.z = .006; o.modifiers.new('u', 'SUBSURF').render_levels = 1
    return grupo(f, loc, rot, s, tilt)
def edificio(w, h, d, loc, col, pisos=8, vanos=6, seed=1, luces=False, rot=0):
    """a plain concrete block far behind: slabs, balconies, dark or lit windows"""
    r = random.Random(seed); wl = paint('ed' + col, col, .8, .3, .4, .1, '#a49a88'); dk = plain('edv', '#1c242c', .12, Coat_Weight=.6); lit = brillo('edl', '#ffc66e', 3.2)
    def f():
        box((w, d, h), (0, 0, h / 2), wl, bev=0); H_ = h / pisos
        for i in range(pisos):
            for j in range(vanos):
                x = -w / 2 + w * (j + .5) / vanos; box((w / vanos * .62, .06, H_ * .56), (x, -d / 2, H_ * (i + .52)), lit if luces and r.random() < .4 else dk, bev=0)
            box((w, .9, .12), (0, -d / 2 - .4, H_ * i + .06), wl, bev=0); box((w, .06, H_ * .3), (0, -d / 2 - .82, H_ * i + H_ * .16), wl, bev=0)
    return grupo(f, loc, rot)
def lomo(x, y, z, t, h, d, col, label=None, lean=0, gold=True, tela=False):
    """a bound volume standing with its spine toward -Y"""
    m = (paint('lom' + col, col, .7, .4, 5, .2, '#b7a37c') if tela else leather('lea' + col, col)); e0 = set(D.objects)
    box((t, d, h), (0, d / 2 + .004, h / 2), m, bev=.0015); s = lathe([(t / 2, 0), (t / 2, h)], (0, .005, 0), m, 20); s.scale = (1, .45, 1)
    if gold:
        for q in (.12, .2, .8, .88): g = lathe([(t / 2 + .0006, h * q), (t / 2 + .0006, h * q + .002)], (0, .005, 0), plain('dorado', '#c69a45', .3, 1), 20); g.scale = (1, .45, 1)
    if label:
        s = sheet(label, t * .8, t * .8 * 1.3, (0, -t * .225 - .0012 + .005, h * .62), (90, 0, 0), rough=.8, n=2)
    e = D.objects.new('lomo', None); bpy.context.scene.collection.objects.link(e)
    for o in set(D.objects) - e0:
        if o.parent is None and o is not e: o.parent = e
    e.location = (x, y, z); e.rotation_euler = (0, R_(lean), 0); return e
def fila(x0, x1, y, z, cols, hh=(.24, .32), tt=(.025, .055), d=.2, seed=1, label=None, tela=False, gap=.04):
    """a shelf row of volumes between x0 and x1"""
    r = random.Random(seed); x = x0
    while x < x1 - tt[1]:
        t = r.uniform(*tt); h = r.uniform(*hh)
        if r.random() < gap: x += r.uniform(.03, .09); lomo(x + t / 2 + .02, y, z, t, h, d, r.choice(cols), label and r.choice(label), -r.uniform(5, 10), True, tela); x += t + .05; continue
        lomo(x + t / 2, y + r.uniform(0, .018), z, t, h, d, r.choice(cols), label and r.choice(label), 0, True, tela); x += t + .0015
def caja(x, y, z, label, rot=0, w=.32, h=.26, d=.4, col='#c9a878'):
    """an archive box with a lid and a written label"""
    m = tex('cardboard' if False else 'fine_grained_wood', .6, '1k', tint=col) if False else paint('carton' + col, col, .85, .2, 3, .15, '#8f744c')
    def f():
        box((w, d, h), (0, 0, h / 2), m, bev=.003); box((w + .012, d + .012, .06), (0, 0, h - .024), m, bev=.003)
        cyl(.016, .004, (0, -d / 2 + .001, h * .28), plain('hueco', '#2a2018', .9), (90, 0, 0))
        if label: sheet(words(700, 420, [(q, (i + .8) / (len(label) + .6), 'mano' if False else 'serifb', .24 if len(label) < 3 else .17) for i, q in enumerate(label)], '#f1ead8', '#2a2622', '#6b5f4c'), w * .56, w * .336, (0, -d / 2 - .0012, h * .52), (90, 0, 0), n=2)
    return grupo(f, (x, y, z), rot)
def portatil(loc, rot=0, img=None, ang=108, col='#8d9196', glow=1.6):
    """a plain modern laptop; img 1600x1000 on the screen"""
    m = plain('alu' + col, col, .3, .9); bk = plain('teclas', '#15161a', .5)
    def f():
        box((.32, .22, .012), (0, 0, .006), m, bev=.005); box((.28, .1, .001), (0, .035, .0121), plain('hundido', '#26282c', .6), bev=0); box((.1, .062, .0006), (0, -.065, .0122), plain('pad' + col, col, .22, .8), bev=0)
        for i in range(5):
            for j in range(14): box((.0172, .0165, .0022), (-.1295 + j * .0199, -.0045 + i * .0198, .0132), bk, bev=.0008)
        def l(): box((.32, .206, .006), (0, 0, .103), m, bev=.0028) if False else None; box((.32, .006, .208), (0, 0, .104), m, bev=.003); box((.312, .0006, .2), (0, -.0032, .104), plain('marcop', '#08080a', .1), bev=0); img and sheet(img, .298, .186, (0, -.0038, .106), (90, 0, 0), rough=.12, glow=glow, n=2, thick=.0001)
        e = grupo(l, (0, .108, .01)); e.rotation_euler = (R_(-(ang - 90)), 0, 0)
    return grupo(f, loc, rot)
def lona(loc, w, h, col='#c9b88f'): pass
def malla(fn, nu, nv, mat, th=0):
    """a smooth surface fn(u, v) -> (x, y, z), u and v 0-1, with UV"""
    v = [fn(i / nu, j / nv) for i in range(nu + 1) for j in range(nv + 1)]; f = [(i * (nv + 1) + j, (i + 1) * (nv + 1) + j, (i + 1) * (nv + 1) + j + 1, i * (nv + 1) + j + 1) for i in range(nu) for j in range(nv)]
    o = mesh('malla', v, f, mat, sm=True); U = o.data.uv_layers.new()
    for l in o.data.loops: k = l.vertex_index; U.data[l.index].uv = ((k // (nv + 1)) / nu, (k % (nv + 1)) / nv)
    if th: q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = th
    return o
def pintura_carro(name, col, metal=.25):
    if name in kit3d._m: return kit3d._m[name]
    t = NT(name).set(Base_Color=srgb(col), Roughness=.32, Metallic=metal, Coat_Weight=1, Coat_Roughness=.025); t.bump(t.noise(t.map(), 7, 3), .02, .01); kit3d._m[name] = t.mat; return t.mat
def balanza(loc, rot=0, s=1, tilt=5):
    """brass scales, about 40 cm"""
    m = plain('bronce', '#b8893a', .22, 1)
    def f():
        box((.17, .1, .018), (0, 0, .009), wood('balm', '#24100a', '#4a2212', '#7a3e20', .25, 0, 4), bev=.004); lathe([(0, .018), (.035, .018), (.034, .024), (.014, .034), (.008, .05), (.011, .07), (.007, .09), (.0065, .3), (.012, .315), (.007, .33), (.011, .345), (0, .36)], (0, 0, 0), m, 48)
        a = R_(tilt); q = lambda k: (k * .145 * math.cos(a), 0, .325 + k * .145 * math.sin(a)); tubo([q(-1), (q(-.5)[0], 0, q(-.5)[2] + .012), (0, 0, .33), (q(.5)[0], 0, q(.5)[2] + .012), q(1)], .0042, m)
        for k in (-1, 1):
            p = q(k); ball(.006, p, m); z = p[2] - .16; lathe([(0, z - .012), (.02, z - .0115), (.04, z - .007), (.052, z), (.0535, z + .001), (.051, z + .001), (.039, z - .0055), (0, z - .0105)], (p[0], 0, 0), m, 64)
            for b in (90, 210, 330): tubo([(p[0], 0, p[2]), (p[0] + .051 * math.cos(R_(b)), .051 * math.sin(R_(b)), z)], .0008, m, 4)
    return grupo(f, loc, rot, s)
def mazo(loc, rot=0, s=1):
    """a judge's gavel with its block"""
    m = wood('mazo', '#2a0f06', '#5e2812', '#94512a', .22, 0, 6); b = plain('bronce', '#b8893a', .22, 1)
    def f():
        lathe([(0, 0), (.05, 0), (.052, .004), (.05, .016), (.046, .02), (0, .02)], (0, 0, 0), m, 64)
        h = lathe([(0, -.045), (.022, -.045), (.026, -.042), (.0265, -.032), (.0225, -.028), (.0235, -.018), (.025, 0), (.0235, .018), (.0225, .028), (.0265, .032), (.026, .042), (.022, .045), (0, .045)], (0, 0, .0465), m, 64, (0, R_(90), 0)); c = lathe([(.0252, -.005), (.0258, -.004), (.0258, .004), (.0252, .005)], (0, 0, .0465), b, 64, (0, R_(90), 0))
        lathe([(.007, .02), (.0065, .05), (.0085, .12), (.0105, .2), (.0085, .235), (.011, .245), (0, .252)], (0, 0, .0465), m, 40, (R_(100), 0, 0))
    return grupo(f, loc, rot, s)
def cristal(name='cristalp', tint='#f2f7f5', ior=1.45, rough=0):
    """thin window glass: clear with real reflections, light passes"""
    if name in kit3d._m: return kit3d._m[name]
    t = NT(name); tr = t.n('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = srgb(tint); g = t.n('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = rough; fr = t.n('ShaderNodeFresnel'); fr.inputs[0].default_value = ior; mx = t.n('ShaderNodeMixShader'); out = next(n for n in t.t.nodes if n.type == 'OUTPUT_MATERIAL'); t.l(fr.outputs[0], mx.inputs[0]); t.l(tr.outputs[0], mx.inputs[1]); t.l(g.outputs[0], mx.inputs[2]); t.l(mx.outputs[0], out.inputs[0]); kit3d._m[name] = t.mat; return t.mat
def mochila(loc, rot=0, col='#c8402e', s=1, col2='#22303c'):
    """a child's backpack, about 30 cm"""
    m = tex('denim_fabric_03' if False else 'rough_linen', .16, '1k', tint=col, bump=.5); k = plain('cinchon' + col2, col2, .8)
    def pil(w, d, h, loc_, mt):
        def f(a, b):
            t = a * 2 * math.pi; p = (b - .5) * math.pi; e = .42; c = lambda v: math.copysign(abs(v) ** e, v); return (w / 2 * c(math.cos(t)) * abs(math.cos(p)) ** .35, d / 2 * c(math.sin(t)) * abs(math.cos(p)) ** .35, h / 2 * math.copysign(abs(math.sin(p)) ** .6, p))
        o = malla(f, 48, 28, mt); o.location = loc_; return o
    def f():
        pil(.25, .13, .31, (0, 0, .157), m); pil(.19, .06, .14, (0, -.065, .1), m); tubo([(-.085, -.095, .165), (0, -.1, .172), (.085, -.095, .165)], .003, k); tubo([(-.115, -.03, .22), (-.06, -.045, .295), (0, -.045, .312), (.06, -.045, .295), (.115, -.03, .22)], .003, k); tubo([(-.03, .02, .3), (-.025, .02, .345), (.025, .02, .345), (.03, .02, .3)], .006, k); box((.008, .004, .025), (.07, -.1, .155), plain('acero3', '#b4b8bb', .25, 1), bev=.001)
        for x in (-.07, .07): tubo([(x, .06, .28), (x * 1.1, .11, .2), (x * 1.2, .1, .08), (x * 1.2, .06, .03)], .011, k)
    return grupo(f, loc, rot, s)
def birrete(loc, rot=0, s=1, tilt=(0, 0)):
    m = tex('velour_velvet', .5, '1k', tint='#33363e') if False else plain('birr', '#0e1016', .8, Sheen_Weight=.5); g = plain('borla', '#c9982e', .5, Sheen_Weight=.5)
    def f():
        lathe([(.088, 0), (.092, .002), (.094, .05), (.08, .066), (0, .068)], (0, 0, 0), m, 64); box((.245, .245, .004), (0, 0, .071), m, (0, 0, R_(45)), .0015); lathe([(0, 0), (.008, 0), (.007, .004), (0, .006)], (0, 0, .073), m, 24)
        tubo([(0, 0, .078), (-.05, -.045, .0755), (-.092, -.088, .0755), (-.1, -.096, .06), (-.101, -.098, .03)], .0022, g); r = random.Random(1)
        for i in range(26): a = r.uniform(0, 6.28); tubo([(-.101, -.098, .032), (-.101 + .004 * math.cos(a), -.098 + .004 * math.sin(a), .02), (-.101 + .007 * math.cos(a), -.098 + .007 * math.sin(a), -.03)], .0008, g, 4)
        ball(.006, (-.101, -.098, .032), g, sub=3)
    return grupo(f, loc, rot, s, tilt)
def mano_sena(sz, letra_, col, bg, ink='#22303c', fing=(0, 0, 0, 0), pulgar='dentro', borde=None):
    """a drawn hand, palm to the viewer, in one shape of the manual alphabet; fing = index, middle, ring, little: 1 up, 0 folded; V spreads"""
    w, h = sz; m = Image.new('L', (w, h), 0); d = ImageDraw.Draw(m); u = w / 10; cx, cy = w * .5, h * .47
    def cap(x0, y0, x1, y1, r, dd=d, f=255): dd.line((x0, y0, x1, y1), fill=f, width=int(2 * r)); [dd.ellipse((x - r, y - r, x + r, y + r), fill=f) for x, y in ((x0, y0), (x1, y1))]
    d.rounded_rectangle((cx - 1.75 * u, cy - 1.5 * u, cx + 1.75 * u, cy + 2.0 * u), int(.8 * u), fill=255); d.rounded_rectangle((cx - 1.15 * u, cy + 1 * u, cx + 1.15 * u, cy + 3.5 * u), int(.3 * u), fill=255)
    X = [-1.32, -.44, .44, 1.3]; Ln = [2.9, 3.25, 2.95, 2.3]; sp = [-.7, .55, 0, 0] if fing[:3] == (1, 1, 0) else [-.12, 0, .1, .35 if fing[3] else .1]; lines = []
    for x, L, f_, s in zip(X, Ln, fing, sp):
        if f_: cap(cx + x * u, cy - 1.0 * u, cx + (x + s) * u, cy - (1.2 + L) * u, .42 * u)
        else: cap(cx + x * u, cy - .9 * u, cx + x * u, cy - 1.5 * u, .43 * u); lines.append(((cx + x * u - .38 * u, cy - .55 * u, cx + x * u + .38 * u, cy + .15 * u), 1))
    if pulgar == 'fuera': cap(cx - 1.3 * u, cy + .9 * u, cx - 3.5 * u, cy - .5 * u, .46 * u)
    im = Image.new('RGB', (w, h), bg); o = m.filter(ImageFilter.MaxFilter(int(u * .16) * 2 + 1)); im.paste(ink, mask=o); im.paste(col, mask=m); dd = ImageDraw.Draw(im); lw = int(u * .13)
    for (b, _) in lines: dd.arc(b, 0, 180, fill=ink, width=lw)
    xs_ = [(X[i] + X[i + 1]) / 2 for i in range(3)]; [dd.line((cx + x * u, cy - 1.35 * u, cx + x * u, cy - .55 * u), fill=ink, width=lw) for x in xs_]
    if pulgar == 'dentro':
        t = Image.new('L', (w, h), 0); td = ImageDraw.Draw(t); cap(cx - 1.5 * u, cy + 1.0 * u, cx + .55 * u, cy + .35 * u, .45 * u, td); im.paste(ink, mask=t.filter(ImageFilter.MaxFilter(int(u * .13) * 2 + 1))); im.paste(col, mask=t)
    dd.text((w * .5, h * .885), letra_, font=tipo('sansb', h * .17), fill=ink, anchor='mm')
    if borde: dd.rectangle((0, 0, w - 1, h - 1), outline=borde, width=int(w * .03))
    return im
def tablas_pared(x0, x1, y, z0, z1, mat, holes=(), paso=.15):
    """lap siding facing -Y between x0 and x1; holes = (xa, xb, za, zb)"""
    n = int((z1 - z0) / paso)
    for i in range(n):
        z = z0 + (i + .5) * paso; seg = [(x0, x1)]
        for a, b, c, d in holes:
            if c < z < d: seg = [q for p, r in seg for q in ((p, min(r, a)), (max(p, b), r)) if q[1] - q[0] > .02]
        for a, b in seg: box((b - a, .025, paso + .01), ((a + b) / 2, y, z), mat, (R_(-6), 0, 0), .003)
def baranda(x0, x1, y, z, tr, h=.85, paso=.13):
    box((x1 - x0, .07, .06), ((x0 + x1) / 2, y, z + h), tr); box((x1 - x0, .05, .05), ((x0 + x1) / 2, y, z + .14), tr); n = int((x1 - x0) / paso)
    for k in range(1, n): box((.034, .034, h - .15), (x0 + (x1 - x0) * k / n, y, z + .5 * h + .06), tr, bev=.003)
def ventana_patio(y=2, x=0, zs=1.0, w=1.5, h=1.3, muro_col='#e98f7a', marco='#f4eedd', postigo='#2f7f7c', ancho=6, alto=3.2, z0=0, vista=1, planks=False):
    """a wall with an open window at y (sill height zs above z0) with louvred shutters thrown open, and a Dominican garden beyond"""
    fr = paint('mv' + marco, marco, .5, .45, 1.5, .15, '#a18f70'); sh = paint('pv' + postigo, postigo, .5, .45, 1.5, .15, '#c9bb98')
    if planks: tablas_pared(-ancho / 2, ancho / 2, y, z0, z0 + alto, paint('wv' + muro_col, muro_col, .62, .45, .9, .2, '#cdbb92'), ((x - w / 2, x + w / 2, z0 + zs, z0 + zs + h),))
    else: muro(paint('wv' + muro_col, muro_col, .72, .35, 1, .3, '#cdbb92'), ancho, alto, y, 0, z0, .16, holes=((x, zs + h / 2, w, h),))
    c = z0 + zs + h / 2
    for s in (-1, 1): box((.08, .2, h + .16), (x + s * (w / 2 + .03), y + .05, c), fr); persiana(w / 2, h, (x + s * (w * .75 + .08), y - .07, c), sh, R_(-s * 10))
    box((w + .2, .26, .06), (x, y + .02, z0 + zs - .03), fr); box((w + .2, .2, .08), (x, y + .05, z0 + zs + h + .04), fr)
    if vista:
        ground(tex('leafy_grass', 1.8, '2k', tint='#a9c96a'), (60, 40), y + 21, .06).location.z = z0
        platano((x - 1.3, y + 4.2, z0), 1.25, 3); platano((x + 1.4, y + 5, z0), 1.35, 6); platano((x + .2, y + 6.5, z0), 1.3, 9); palma((x + .7, y + 11, z0), 7, 1, 4); palma((x - 2.6, y + 14, z0), 8.5, 1, 7); mountains(400, 160, 5, far=.45)
_box0 = box; _nb = [0]
def box(size, loc, mat, rot=(0, 0, 0), bev=.004):
    """kit box, a hair different in size each time, so faces that share a plane do not fight"""
    if min(size) > .025: _nb[0] += 1; k = (_nb[0] % 9) * .0004; size = tuple(q + k for q in size)
    return _box0(size, loc, mat, rot, bev)
def sky(i, strength=1, rot=0, res='2k', vista=1.15):
    """kit sky with the visible brightness set apart from the light it gives"""
    assets3d.sky(i, strength, rot, res); t = bpy.context.scene.world.node_tree; bg = next(n for n in t.nodes if n.type == 'BACKGROUND')
    lp = t.nodes.new('ShaderNodeLightPath'); mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = strength; mr.inputs['To Max'].default_value = max(vista, strength); t.links.new(lp.outputs['Is Camera Ray'], mr.inputs['Value']); t.links.new(mr.outputs[0], bg.inputs[1])
def alt(x, y, z=3):
    """height of the first surface below (x, y, z)"""
    bpy.context.view_layer.update(); h = bpy.context.scene.ray_cast(bpy.context.evaluated_depsgraph_get(), (x, y, z), (0, 0, -1)); print('ALT', x, y, h[0], h[1]); return h[1].z if h[0] else 0
def cemento_es():
    """the scanned cement bag prints English words and a maker's mark: a Spanish, unbranded print instead"""
    p = f'{assets3d.PH}/models/cement_bag_1k/textures/cement_bag_diff_1k.jpg'; im = Image.open(p).convert('RGB'); s = im.width / 1000; r = random.Random(1)
    def tapa(a, b, c, e, src):
        f = im.crop([int(q * s) for q in src]).resize((int((c - a) * s), int((e - b) * s))); im.paste(f, (int(a * s), int(b * s)))
    kr = (100, 500, 560, 550)
    for z in ((74, 190, 590, 500), (62, 595, 590, 935), (664, 430, 770, 925), (800, 405, 895, 910)): tapa(*z, kr)
    for a in (68, 590): tapa(a, 40, a + 310, 108, (100, 108, 380, 132))
    def pon(t, cx, cy, h, rot, col):
        q = tipo('sansb', h * s); w = int(q.getlength(t)) + 8; g = Image.new('L', (w, int(h * s * 1.3))); ImageDraw.Draw(g).text((w / 2, h * s * .65), t, font=q, fill=225, anchor='mm'); g = g.rotate(rot, expand=True); im.paste(Image.new('RGB', g.size, col), (int(cx * s - g.width / 2), int(cy * s - g.height / 2)), g)
    pon('CEMENTO', 735, 680, 72, -90, '#3b3a3a'); pon('Gris, uso general', 692, 680, 26, -90, '#3b3a3a'); pon('CEMENTO', 845, 660, 72, 90, '#3b3a3a'); pon('Gris, uso general', 887, 660, 24, 90, '#3b3a3a')
    pon('CEMENTO', 330, 345, 74, 90, '#3b3a3a'); pon('CEMENTO', 330, 765, 74, -90, '#c83434'); pon('CEMENTO', 217, 76, 56, 180, '#cfa06a'); pon('CEMENTO', 740, 70, 56, 180, '#cfa06a')
    f = guarda(im)
    nw = D.images.load(f); c = 0
    for m in D.materials:
        if m.use_nodes and 'cement' in m.name.lower():
            for n in m.node_tree.nodes:
                if n.type == 'TEX_IMAGE' and n.image and 'diff' in (n.image.name + n.image.filepath): n.image = nw; c += 1
    print('CEM', c, [m.name for m in D.materials if 'cem' in m.name.lower()][:4])
