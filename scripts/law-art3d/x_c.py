# Helpers of agent c: photographed backdrops, papers, sacks, jars, desk things. Front is -Y, metres.
from rd3d import *
import rd3d, kit3d
from PIL import Image, ImageDraw, ImageFilter
rad = math.radians
def fondo(i, u=.5, strength=1, res='2k'):
    """a photographed place as backdrop and light; u = the horizontal spot (0-1) of the panorama that lies straight ahead (+Y)"""
    sky(i, strength, (.5 - u) * 360 - 90, res)
def grp(fn, loc=(0, 0, 0), rot=0, s=1, tilt=(0, 0)):
    """groups everything fn() builds under one empty"""
    b = set(D.objects); fn(); e = D.objects.new('g', None); bpy.context.scene.collection.objects.link(e)
    for o in set(D.objects) - b:
        if o.parent is None and o is not e: o.parent = e
    e.location = loc; e.rotation_euler = (rad(tilt[0]), rad(tilt[1]), rad(rot)); e.scale = [s] * 3; return e
def solo_sombra(o):
    for k in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission'): setattr(o, k, False)
    return o
def dirsol(e, a): e, a = rad(e), rad(a); return Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
def ventana(target, elev, azim, power=5, col=(1, .86, .66), w=1.0, h=1.0, gap=.085, blade=.045, dist=1.6, size_=.5, cols=2, roll=0):
    """low sun through a louvred window onto target: striped light; everything outside the window is in the shade"""
    sun(elev, azim, power, size_, col); d = dirsol(elev, azim); m = plain('gobo', '#111111', 1); P = []
    b = 6
    P += [((b, .01, b), (0, 0, h / 2 + b / 2)), ((b, .01, b), (0, 0, -h / 2 - b / 2)), ((b, .01, h), (w / 2 + b / 2, 0, 0)), ((b, .01, h), (-w / 2 - b / 2, 0, 0))]
    for k in range(1, cols): P.append(((.04, .01, h), (-w / 2 + w * k / cols, 0, 0)))
    if blade: P += [((w, .01, blade), (0, 0, -h / 2 + gap * (k + .5))) for k in range(int(h / gap))]
    def f():
        for s, l in P: solo_sombra(box(s, l, m, bev=0))
    e = grp(f); e.location = Vector(target) + d * dist; q = d.to_track_quat('Y', 'Z'); e.rotation_euler = q.to_euler(); 
    if roll: e.rotation_euler.rotate_axis('Y', rad(roll))
    return e
def hojas_sombra(target, elev, azim, dist=5, s=1, seed=1, n=3):
    """palm fronds between the sun and target: dappled shade, unseen"""
    d = dirsol(elev, azim); r = random.Random(seed)
    for i in range(n):
        o = D.objects.new('fs', frond_mesh(rnd=r)); bpy.context.scene.collection.objects.link(o); solo_sombra(o); o.location = Vector(target) + d * dist + Vector((r.uniform(-1.2, .2), r.uniform(-.6, .6), r.uniform(-.8, .8))) * s; o.rotation_euler = (r.uniform(-.6, .6), r.uniform(-.7, .5), r.uniform(0, 6.3)); o.scale = [.6 * s] * 3
def mesa(w=1.6, d=.8, t='wood_table_001', tint=None, s=.9, th=.045, y=0, x=0, **k):
    return box((w, d, th), (x, y, -th / 2), tex(t, s, '2k', tint=tint, **k), bev=.006)
def pared(y=2, z0=-.76, h=3.2, w=8, t='plastered_wall', tint=None, s=2, x=0, **k): return box((w, .1, h), (x, y + .05, z0 + h / 2), tex(t, s, '2k', tint=tint, **k), bev=0)
def piso(t='old_mosaic_floor', z=-.76, s=1.6, tint=None, w=9, d=8, y=1, **k): return box((w, d, .04), (0, y, z - .02), tex(t, s, '2k', tint=tint, **k), bev=0)
def col(name, c, rough=.5, metal=0, **k): return plain('c_' + name + c, c, rough, metal, **k)
def vidrio(tint='#ffffff', rough=0.02):
    k = 'vid' + tint
    if k in kit3d._m: return kit3d._m[k]
    t = NT(k); t.set(Base_Color=srgb(tint), Transmission_Weight=1, Roughness=rough, IOR=1.45); kit3d._m[k] = t.mat; return t.mat
# ---- handwriting and papers
def garabato(d, x0, x1, y, h, c, w=2, r=random, end=1):
    """a line of pen handwriting, words of loops"""
    x = x0
    while x < x1:
        L = r.uniform(1.6, 5) * h; pts = []; n = int(L / h * 9); ph = r.uniform(0, 6)
        for i in range(n):
            u = i / n; tall = 1.0 if r.random() < .10 else .42; a = i * 2 * math.pi / 5.2 + ph; pts.append((x + L * u + math.sin(a) * h * .16, y - (math.cos(a) * .5 + .5) * h * tall + r.uniform(-.03, .03) * h + (h * .35 if r.random() < .04 else 0)))
        if len(pts) > 2: d.line(pts, fill=c, width=w, joint='curve')
        x += L + h * r.uniform(.45, .8)
def firma(d, x, y, w, c, lw=4, seed=5):
    r = random.Random(seed); pts = [(x + w * (u / 60) + w * .06 * math.sin(u * .9), y - w * .13 * math.sin(u * .55 + 1) * (1 - u / 75) * r.uniform(.7, 1.25)) for u in range(60)]; d.line(pts, fill=c, width=lw, joint='curve'); d.line([(x + w * .05, y + w * .06), (x + w * .5, y + w * .035), (x + w * 1.02, y + w * .055)], fill=c, width=lw)
def guarda(im):
    rd3d._n[0] += 1; p = os.path.join(PH, f'c{os.getpid()}-{rd3d._n[0]}.png'); im.save(p); return p
def hoja(w, h, titulo=(), manos=0, bg='#f6f1e4', ink='#2b2620', pen='#23407f', y0=.3, y1=.86, rows=14, sello=None, firma_=False, frame=None, columnas=(), linea='#b9c4cf', seed=1, tipo=0, tail=()):
    """a page: titles [(text, y, font, size)], then either typed lines (tipo rows) or ruled lines with handwriting; stamp ring; signature"""
    r = random.Random(seed); im = Image.open(words(w, h, list(titulo) + list(tail), bg, ink, frame)).convert('RGB'); d = ImageDraw.Draw(im); m = w * .09
    n = tipo or rows; st = (y1 - y0) * h / n
    for i in range(n):
        y = y0 * h + st * (i + 1)
        if tipo:
            if r.random() < .12: continue
            x = m
            while x < w - m - w * .02 - (r.uniform(.1, .5) * w if r.random() < .18 else 0): L = r.uniform(.025, .1) * w; d.rounded_rectangle((x, y - st * .42, min(w - m, x + L), y), st * .1, fill=tuple(int(a * .55 + b * .45) for a, b in zip(ImageDraw.ImageColor.getrgb(ink), ImageDraw.ImageColor.getrgb(bg)))); x += L + w * .012
        else:
            d.line((m * .6, y + st * .12, w - m * .6, y + st * .12), fill=linea, width=max(1, w // 700))
            if manos and i < manos:
                if columnas:
                    cs = list(columnas) + [.955]; garabato(d, m, cs[0] * w - w * .04, y, st * .62, pen, max(3, w // 290), r)
                    for a, b in zip(cs[:-1], cs[1:]): 
                        if r.random() < .85: garabato(d, a * w + w * .02, a * w + w * .021, y, st * .5, pen, max(3, w // 290), r)
                else: garabato(d, m, w * r.uniform(.6, .9), y, st * .66, pen, max(3, w // 290), r)
    for c in columnas: d.line((c * w, y0 * h - st * .5, c * w, y1 * h + st * .3), fill='#c98a80', width=max(2, w // 500))
    if firma_: firma(d, w * .13, h * .905, w * .3, pen, max(3, w // 260), seed + 3)
    if sello:
        x, y, q, c = sello; o = Image.new('RGBA', (w, h), (0, 0, 0, 0)); e = ImageDraw.Draw(o); x *= w; y *= h; q *= w; cc = ImageDraw.ImageColor.getrgb(c)
        for rr, lw in ((q, .09), (q * .7, .05)): e.ellipse((x - rr, y - rr, x + rr, y + rr), outline=cc + (190,), width=int(q * lw))
        for k in range(40): a = k * 2 * math.pi / 40; (k % 9) and e.line((x + math.cos(a) * q * .77, y + math.sin(a) * q * .77, x + math.cos(a) * q * .88, y + math.sin(a) * q * .88), fill=cc + (180,), width=max(2, int(q * .06)))
        for k in (-.22, 0, .22): e.line((x - q * .42, y + k * q, x + q * .42, y + k * q), fill=cc + (180,), width=int(q * .08))
        im.paste(o, (0, 0), o.filter(ImageFilter.GaussianBlur(.6)))
    return guarda(im)
def libro_abierto(L, R, w=.21, h=.3, t=.022, loc=(0, 0, 0), rot=0, cover='#3a1512', tilt=(0, 0)):
    """an open bound book, pages swelling from the gutter; L and R are picture paths"""
    def f():
        lm = leather('lea' + cover, cover); book('x', (50, 50, -50)) if 'pages' not in kit3d._m else 0; pg = kit3d._m['pages']; N = 36
        box((2 * w + .012, h + .012, .004), (0, 0, .002), lm, bev=.0015)
        for s, pic in ((-1, L), (1, R)):
            Z = lambda u: .004 + t * ((1 - math.exp(-u * 11)) * (1.12 - .3 * u) + .012 * math.sin(u * 9)); v = []; F = []; uv = []; M = 6
            for i in range(N + 1):
                u = (i / N) ** 1.5; 
                for j in range(M + 1): y = h * (j / M - .5); v.append((s * u * w * .985, y, Z(u))); uv.append((u if s > 0 else 1 - u, j / M))
            for i in range(N):
                for j in range(M): a = i * (M + 1) + j; q = (a, a + M + 1, a + M + 2, a + 1); F.append(q if s > 0 else q[::-1])
            m = D.meshes.new('pg'); m.from_pydata(v, [], F); ul = m.uv_layers.new()
            for lp in m.loops: ul.data[lp.index].uv = uv[lp.vertex_index]
            smooth(obj('pg', m, picmat(pic, .85)))
            v = []; F = []
            for y in (-h / 2, h / 2): v += [(s * (i / N) ** 1.5 * w * .985, y, k) for i in range(N + 1) for k in (.004, Z((i / N) ** 1.5) - .0004)]
            n2 = 2 * (N + 1)
            for q in (0, n2): F += [(q + 2 * i, q + 2 * i + 2, q + 2 * i + 3, q + 2 * i + 1) for i in range(N)]
            F.append((n2 - 2, n2 - 1, 2 * n2 - 1, 2 * n2 - 2)); mesh('pb', v, F, pg)
    return grp(f, loc, rot, tilt=tilt)
def carpeta(loc, rot=0, c='#d8b26a', w=.24, h=.32, texto=None, th=.006, papeles=2, seed=1):
    def f():
        m = paper('folder' + c, c); box((w, h, .0008), (0, 0, .0004), m, bev=0); r = random.Random(seed)
        for i in range(papeles): box((w * .93, h * .93, .0006), (r.uniform(-.004, .008), r.uniform(-.006, .01), .0015 + i * .0011), paper('pp', '#f2ecdf'), (0, 0, r.uniform(-.02, .02)), 0)
        z = .0025 + papeles * .0011; p = words(1000, int(1000 * h / w), [(texto, .16, 'sans', .035)] if texto else [], c, '#3a2c1a'); sheet(p, w, h, (0, 0, z), (0, 0, 0), .012)
        box((.07, .014, .0008), (w * .25, h / 2 + .006, z * .6), m, bev=0)
    return grp(f, loc, rot)
# ---- small things
def taza(loc, c='#f3efe6', r=.036, h=.058, cafe=True, rot=30, plato=True):
    def f():
        m = col('loza', c, .16, Coat_Weight=.6)
        z = .012 if plato else 0
        lathe([(0, .002), (r * .55, .002), (r * .6, .006), (r * .92, h * .55), (r, h), (r * .95, h), (r * .87, h * .55), (r * .5, .009), (0, .008)], (0, 0, z), m)
        if cafe: lathe([(0, h * .82), (r * .925, h * .82)], (0, 0, z), col('cafe', '#1b0c05', .08))
        bpy.ops.mesh.primitive_torus_add(location=(r * 1.12, 0, z + h * .52), rotation=(math.pi / 2, 0, 0), major_radius=h * .27, minor_radius=.0038); o = bpy.context.object; o.data.materials.append(m); smooth(o)
        if plato: lathe([(0, 0), (r * .8, 0), (r * 1.1, .003), (r * 1.95, .012), (r * 1.98, .014), (r * 1.1, .008), (0, .006)], (0, 0, 0), m)
    return grp(f, loc, rot)
def sello(loc, rot=0, s=1, tumbado=False):
    def f():
        w = wood('selwood', '#3a1608', '#6d3015', '#93502a', .25); lathe([(0, .022), (.012, .022), (.011, .03), (.007, .04), (.007, .05), (.0145, .068), (.016, .078), (.011, .089), (0, .092)], (0, 0, 0), w); box((.055, .03, .016), (0, 0, .013), w, bev=.003); box((.052, .027, .005), (0, 0, .0025), col('goma', '#7a1a1a', .8), bev=.001)
    return grp(f, loc, rot, s, (0, 90) if tumbado else (0, 0))
def tampon(loc, rot=0, c='#16204a'):
    def f():
        box((.11, .075, .012), (0, 0, .006), col('lata', '#20242a', .3, .8), bev=.004); box((.095, .06, .004), (0, 0, .0125), col('tinta', c, .95), bev=.001); box((.11, .075, .01), (0, .075, .02), col('lata', '#20242a', .3, .8), (rad(75), 0, 0), .004)
    return grp(f, loc, rot)
def boligrafo(loc, rot=0, c='#14244f', metal='#c9a24a'):
    def f():
        lathe([(0, 0), (.0008, .001), (.0035, .014), (.0052, .03), (.0055, .07), (.0055, .07)], (0, 0, 0), col('pen', c, .15, 0, Coat_Weight=1), 24); lathe([(.0058, .07), (.0058, .076)], (0, 0, 0), col('oro', metal, .2, 1), 24); lathe([(.0056, .076), (.0052, .13), (.003, .137), (0, .138)], (0, 0, 0), col('pen', c, .15, 0, Coat_Weight=1), 24); box((.0025, .0015, .045), (0, .0072, .108), col('oro', metal, .2, 1), bev=.0005)
    e = grp(f, (0, 0, 0), 0); e.rotation_euler = (rad(90), 0, rad(rot)); e.location = Vector(loc) + Vector((0, 0, .006)); return e
def lapiz(loc, rot=0, c='#e0a21c', L=.17):
    def f():
        lathe([(0, 0), (.0009, .003), (.0037, .02)], (0, 0, 0), col('mad', '#d9b382', .8), 6); lathe([(.0037, .02), (.0037, L)], (0, 0, 0), col('lp', c, .3), 6); lathe([(.004, L), (.004, L + .012)], (0, 0, 0), col('vir', '#b9b9b4', .3, 1), 16); lathe([(.0037, L + .012), (.0037, L + .02), (0, L + .021)], (0, 0, 0), col('borr', '#d77c78', .8), 16); lathe([(0, 0), (.001, .0035)], (0, 0, -.0002), col('mina', '#222222', .5), 8)
    e = grp(f); e.rotation_euler = (rad(90), 0, rad(rot)); e.location = Vector(loc) + Vector((0, 0, .004)); return e
def llave(loc, rot=0, c='#c9a45a', s=1, z=.0012):
    def f():
        m = col('llave', c, .28, 1); n = 28; v = []; F = []
        ro, ri = .0125, .0042
        for i in range(n):
            a = 2 * math.pi * i / n; v += [(math.cos(a) * ro, math.sin(a) * ro, 0), (math.cos(a) * ri + .004, math.sin(a) * ri, 0)]; F.append((2 * i, 2 * ((i + 1) % n), 2 * ((i + 1) % n) + 1, 2 * i + 1))
        o = mesh('ll', v, F, m); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .0022; q.offset = 0; bevel(o, .0004)
        pr = [(-.0115, .004), (-.043, .004), (-.047, 0), (-.043, -.0022), (-.040, -.0040), (-.037, -.0018), (-.034, -.0042), (-.031, -.0022), (-.028, -.0045), (-.025, -.0026), (-.022, -.0045), (-.0115, -.0045)]
        o = mesh('lb', [(x, y, 0) for x, y in pr], [tuple(range(len(pr)))], m); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .002; q.offset = 0
    return grp(f, (loc[0], loc[1], loc[2] + z), rot, s)
def llavero(loc, rot=0, etiqueta=None, c='#c0392b'):
    def f():
        bpy.ops.mesh.primitive_torus_add(location=(0, 0, .002), major_radius=.014, minor_radius=.001, major_segments=64); o = bpy.context.object; o.data.materials.append(col('aro', '#d5d5d5', .15, 1)); smooth(o)
        llave((-.024, .006, .001), 12); llave((-.012, -.022, .0015), 62, '#c4c4c4'); llave((-.022, -.012, .0035), 30, '#b98f45', .95)
        if etiqueta: sheet(words(700, 400, [(etiqueta, .5, 'serifb', .3)], '#f1e4c4', '#3a2412', c), .056, .032, (.045, .004, .002), (0, 0, 8), .01)
        else: lathe([(0, 0), (.017, 0), (.0175, .003), (.016, .006), (0, .006)], (.034, .004, 0), leather('lk' + c, c), 40)
    return grp(f, loc, rot)
def calculadora(loc, rot=0, num='0', c='#2b2d30'):
    def f():
        box((.082, .14, .014), (0, 0, .007), col('calc', c, .5), bev=.005); sheet(words(600, 180, [(num, .55, 'sans', .62, '#1c241c', .72)], '#a9b79a'), .066, .02, (0, .047, .0142), rough=.2)
        for i in range(4):
            for j in range(5): box((.0125, .0115, .006), (-.0255 + i * .017, .021 - j * .0185, .0155), col('tk', ('#b8402f' if (i, j) == (0, 0) else '#d08a2a' if i == 3 else '#e9e7e0'), .45), bev=.0022)
    return grp(f, loc, rot, tilt=(3, 0))
def rotulo(texto, w, h, loc, rot=0, bg='#f4ecd8', ink='#2b2118', kind='sans', tilt=8, th=.004):
    """a little table card / label that stands (leaning back)"""
    T = [texto] if isinstance(texto, str) else texto; k = len(T)
    def f(): sheet(words(1200, int(1200 * h / w), [(t, .5 + (i - (k - 1) / 2) * .8 / k, kind, .52 / k) for i, t in enumerate(T)], bg, ink), w, h, (0, 0, h / 2), (90, 0, 0), thick=th)
    return grp(f, loc, rot, tilt=(-tilt, 0))
def saco(loc, rot=0, w=.42, h=.62, d=.26, texto=None, lleno=None, ink='#3b2a1c', seed=1, tinte='#e8cfa0', lay=False, t='hessian_230', luz=1):
    """a burlap sack standing, slumped, words printed on its belly; lleno = material of beans showing at the open, rolled mouth (else sewn shut)"""
    r = random.Random(seed); N, M = 96, 60; v = []; F = []; op = lleno is not None
    prof = lambda q: (.86 + .14 * min(1, q / .12) ** .5) * (1 + .07 * math.sin(math.pi * q)) * (1 if op else (1 - max(0, (q - .82) / .18) ** 2 * .22))
    for j in range(M + 1):
        q = j / M
        for i in range(N):
            a = 2 * math.pi * i / N; k = prof(q); ca, sa = math.cos(a), math.sin(a); e = 2 / 2.7
            x = w / 2 * k * abs(ca) ** e * (1 if ca > 0 else -1); fl = 1 if op else max(.06, 1 - max(0, (q - .7) / .3) ** 1.6 * .95); y = d / 2 * k * abs(sa) ** e * (1 if sa > 0 else -1) * fl; z = h * q
            p = Vector((x * 6, y * 6, z * 5 + seed * 9)); n1 = noise.noise(p * .7); fold = noise.noise(Vector((a * 3.2, z * 2.2 + seed, 4))) * (.35 + .9 * q) ; cr = noise.ridged_multi_fractal(Vector((a * 1.3 + z * 2, z * 7 - a * .8, seed)), 1, 2, 4, 1, 2) * .5; g = .026 * n1 + .02 * fold + .009 * cr * (.4 + q); x += ca * g; y += sa * g; z += .02 * n1 * q - (0 if op else .035 * math.cos(ca * 1.4) * q * q); v.append((x, y, max(0, z)))
    for j in range(M):
        for i in range(N): a = j * N + i; b = j * N + (i + 1) % N; F.append((a, b, b + N, a + N))
    if op:  # rolled rim
        for kk, (dr, dz) in enumerate(((.02, .012), (.034, 0), (.036, -.025), (.026, -.045))):
            b0 = len(v)
            for i in range(N): p = Vector(v[M * N + i]); n_ = Vector((p.x, p.y, 0)).normalized(); v.append(tuple(p + n_ * dr + Vector((0, 0, dz + .006 * noise.noise(Vector((i * .2, kk, seed)))))))
            for i in range(N): a = b0 - N + i; b = b0 - N + (i + 1) % N; F.append((a, b, b + N, a + N))
    F.append(tuple(range(N))[::-1])
    key = f'saco{texto}{tinte}{ink}{w}'
    base = tex(t, .42, '2k', tint=tinte, bump=2.2)
    if luz != 1:
        base = base.copy(); mm = next(n for n in base.node_tree.nodes if n.type == 'MIX' and n.blend_type == 'MULTIPLY'); mm.clamp_result = False; mm.inputs[7].default_value = [c * luz for c in mm.inputs[7].default_value[:3]] + [1]
    if texto:
        base = base.copy(); T = texto if isinstance(texto, (list, tuple)) else [texto]; p = words(1000, 1000, [(s_, .5 + (i - (len(T) - 1) / 2) * .22, 'sans', .2 if i == 0 else .125) for i, s_ in enumerate(T)], '#ffffff', '#000000'); nt = base.node_tree; B = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); src = B.inputs['Base Color'].links[0].from_socket
        c = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (rad(-90), 0, 0); mp.vector_type = 'POINT'; im = nt.nodes.new('ShaderNodeTexImage'); im.image = D.images.load(p); im.extension = 'EXTEND'; sp = nt.nodes.new('ShaderNodeSeparateXYZ'); cb = nt.nodes.new('ShaderNodeCombineXYZ')
        W = w * .86; mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'MULTIPLY_ADD'; mx.inputs[1].default_value = 1 / W; mx.inputs[2].default_value = .5; mz = nt.nodes.new('ShaderNodeMath'); mz.operation = 'MULTIPLY_ADD'; mz.inputs[1].default_value = 1 / W; mz.inputs[2].default_value = .5 - h * .5 / W
        nt.links.new(c.outputs['Object'], sp.inputs[0]); nt.links.new(sp.outputs[0], mx.inputs[0]); nt.links.new(sp.outputs[2], mz.inputs[0]); nt.links.new(mx.outputs[0], cb.inputs[0]); nt.links.new(mz.outputs[0], cb.inputs[1]); nt.links.new(cb.outputs[0], im.inputs[0])
        ns = nt.nodes.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 90; inv = nt.nodes.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1; nt.links.new(im.outputs[0], inv.inputs[1]); ml = nt.nodes.new('ShaderNodeMath'); ml.operation = 'MULTIPLY'; nt.links.new(inv.outputs[0], ml.inputs[0]); rp = nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .32; rp.color_ramp.elements[0].color = (.35, .35, .35, 1); rp.color_ramp.elements[1].position = .5; rp.color_ramp.elements[1].color = (.9, .9, .9, 1); nt.links.new(c.outputs['Object'], ns.inputs[0]); nt.links.new(ns.outputs[0], rp.inputs[0]); nt.links.new(rp.outputs[0], ml.inputs[1])
        fr = nt.nodes.new('ShaderNodeMath'); fr.operation = 'LESS_THAN'; fr.inputs[1].default_value = 0; nt.links.new(sp.outputs[1], fr.inputs[0]); m2 = nt.nodes.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; nt.links.new(ml.outputs[0], m2.inputs[0]); nt.links.new(fr.outputs[0], m2.inputs[1])
        mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.inputs[7].default_value = srgb(ink); nt.links.new(m2.outputs[0], mix.inputs[0]); nt.links.new(src, mix.inputs[6]); nt.links.new(mix.outputs[2], B.inputs['Base Color'])
    def f():
        o = mesh('saco', v, F, base, sm=True); q = o.modifiers.new('sub', 'SUBSURF'); q.levels = q.render_levels = 1
        if op:
            granos(420, (-w * .44, w * .44, -d * .42, d * .42), h - .035, lleno, seed, elipse=True, alto=.05); ball(1, (0, 0, h - .06), lleno, (w * .46, d * .46, .055))
        else:  # stitched top
            for i in range(17): x = -w * .36 + w * .72 * i / 16; box((.004, .02, .012), (x, 0, h - .035 - .02 * math.cos(x / w * 2.2)), col('hilo', '#e8dcc0', .9), (0, .5, 0), bev=.001)
    return grp(f, loc, rot, tilt=(-90, 0) if lay else (0, 0))
def granos(n, area_, z=0, mat=None, seed=1, r=.0058, elipse=False, alto=0, avoid=()):
    """coffee beans strewn in x0,x1,y0,y1 (heaped to alto in the middle)"""
    q = random.Random(seed); mat = mat or col('grano', '#3a1d0e', .38); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1)
    for v in bm.verts:
        v.co.z = max(v.co.z, -.15) if False else v.co.z; g = math.exp(-(v.co.y / .13) ** 2) * (.38 if v.co.z > 0 else 0); v.co.z = (v.co.z * (.72 if v.co.z < 0 else .42)) - g * .5
    m = D.meshes.new('grano'); bm.to_mesh(m); bm.free(); m.materials.append(mat)
    for p in m.polygons: p.use_smooth = True
    x0, x1, y0, y1 = area_; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; k = 0
    while k < n:
        x, y = q.uniform(x0, x1), q.uniform(y0, y1); e = ((x - cx) / (x1 - x0) * 2) ** 2 + ((y - cy) / (y1 - y0) * 2) ** 2
        if elipse and e > 1: k += .2; continue
        if any(a < x < b and c < y < d_ for a, b, c, d_ in avoid): k += .2; continue
        o = D.objects.new('gr', m); bpy.context.scene.collection.objects.link(o); s = r * q.uniform(.85, 1.15); o.scale = (s * 1.35, s, s); o.location = (x, y, z + s * .6 + alto * max(0, 1 - e)); o.rotation_euler = (q.choice((0, math.pi)) + q.uniform(-.5, .5), q.uniform(-.4, .4), q.uniform(0, 6.3)); k += 1
def frasco(loc, r=.045, h=.13, tapa='#b9382c', dentro='#c98a3a', nivel=.8, etiqueta=None, bg='#f6eedb', rot=0, ink='#5a2412', full=None):
    """a glass jar with filling, lid and a paper label"""
    def f():
        g = vidrio(); lathe([(0, 0), (r * .9, 0), (r, .008), (r, h * .8), (r * .8, h * .9), (r * .8, h), (r * .74, h), (r * .74, h * .89), (r * .94, h * .79), (r * .94, .01), (0, .008)], (0, 0, 0), g, 48)
        t = kit3d._m.get('rell' + dentro)
        if not t: q = NT('rell' + dentro); n = q.noise(q.map(), 40, 6); a = _dk(dentro); q.l(q.ramp(n, [(.35, a), (.65, dentro)]), q.b.inputs['Base Color']); q.set(Roughness=.3, Subsurface_Weight=.2); q.bump(n, .4, .003); t = kit3d._m['rell' + dentro] = q.mat
        lathe([(0, .0085), (r * .93, .0105), (r * .93, h * .8 * nivel), (0, h * .8 * nivel + .002)], (0, 0, 0), t, 48)
        lathe([(r * .86, h * .9), (r * .88, h * .905), (r * .88, h * 1.03), (r * .82, h * 1.05), (0, h * 1.05)], (0, 0, 0), col('tapa', tapa, .35, .3), 48)
        if etiqueta: cil_etq(etiqueta, r * 1.008, h * .16, h * .7, 200)
    return grp(f, loc, rot)
def _dk(c, k=.62): return '#%02x%02x%02x' % tuple(int(int(c[i:i+2], 16) * k) for i in (1, 3, 5))
def cil_etq(pic, r, z0, z1, grados=200, rough=.7):
    n = 48; v = []; F = []; uv = []
    for i in range(n + 1):
        u = i / n; a = rad(-90 - grados / 2 + grados * u); v += [(r * math.cos(a), r * math.sin(a), z0), (r * math.cos(a), r * math.sin(a), z1)]; uv += [(u, 0), (u, 1)]
        if i: b = 2 * i; F.append((b - 2, b, b + 1, b - 1))
    m = D.meshes.new('etq'); m.from_pydata(v, [], F); ul = m.uv_layers.new()
    for l in m.loops: ul.data[l.index].uv = uv[l.vertex_index]
    return smooth(obj('etq', m, picmat(pic, rough)))
def botella(loc, c='#4a2a10', h=.27, r=.034, etq='#e8dcc0', tapa='#c9a24a', franja='#a3362a'):
    def f():
        lathe([(0, 0), (r, 0), (r, h * .55), (r * .85, h * .66), (r * .4, h * .78), (r * .36, h * .96), (r * .4, h * .97), (r * .4, h)], (0, 0, 0), col('bot', c, .06, 0, Coat_Weight=1), 32); lathe([(r * .42, h * .95), (r * .42, h * 1.01), (0, h * 1.01)], (0, 0, 0), col('tapa', tapa, .3, .8), 24); lathe([(r * 1.01, h * .16), (r * 1.01, h * .46)], (0, 0, 0), col('etq', etq, .7), 32); lathe([(r * 1.015, h * .26), (r * 1.015, h * .34)], (0, 0, 0), col('etq', franja, .7), 32)
    return grp(f, loc)
def lata(loc, c='#b5382a', r=.037, h=.105, banda='#f0e2bd'):
    def f():
        mt = col('hoj', '#c6c8c9', .25, 1); lathe([(0, 0), (r, 0), (r, .003), (r * .97, .005), (r * .97, h - .005), (r, h - .003), (r, h), (r * .95, h), (r * .95, h - .004), (0, h - .004)], (0, 0, 0), mt, 40); lathe([(r * .975, .007), (r * .975, h - .007)], (0, 0, 0), col('etq', c, .45), 40); lathe([(r * .98, h * .38), (r * .98, h * .68)], (0, 0, 0), col('etq', banda, .5), 40)
    return grp(f, loc)
def estante(x0=-2, x1=2, y=1.9, zs=(.1, .5, .9, 1.3), seed=1, prof=.28, mat=None, alto=.36, fondo_=True, frascos=.25, z0=-.76):
    """a colmado's shelves, packed with tins, bottles, jars and boxes (no brands)"""
    r = random.Random(seed); mat = mat or tex('wood_planks', 1.2, '1k', tint='#cfae8a'); C = ['#b5382a', '#d99a2b', '#2f6b4f', '#28548a', '#efe4c4', '#8c2f3a', '#d9682b', '#f4f0e6', '#efe9d8', '#3d8f9a', '#e8e0d0']
    if fondo_: box((x1 - x0 + .1, .03, max(zs) + alto + .1 - z0), ((x0 + x1) / 2, y + prof / 2 + .02, (max(zs) + alto + .1 + z0) / 2), mat, bev=0)
    for x in (x0 - .02, x1 + .02, (x0 + x1) / 2): box((.03, prof, max(zs) + alto - z0), (x, y, (max(zs) + alto + z0) / 2), mat, bev=.003)
    for z in zs:
        box((x1 - x0, prof, .028), ((x0 + x1) / 2, y, z - .014), mat, bev=.003); x = x0 + .07
        while x < x1 - .06:
            k = r.random(); n = r.randint(3, 8); c = r.choice(C); b = r.choice(C); step = .085
            if abs(x - (x0 + x1) / 2) < .06: x += .08; continue
            for i in range(n):
                if x > x1 - .06 or r.random() < .05: x += step; continue
                if abs(x - (x0 + x1) / 2) < .05: break
                yy = y - prof * .22 + r.uniform(-.012, .012)
                if k < .38: lata((x, yy, z), c, banda=b); (r.random() < .5) and lata((x + r.uniform(-.004, .004), yy, z + .106), c, banda=b); step = .08
                elif k < .65: botella((x, yy, z), r.choice(('#4a2a10', '#1d4a22', '#6b1f14')) if i == 0 else cb, r.uniform(.26, .27), etq=c, franja=b); cb = cb if i else '#4a2a10'; step = .076
                elif k < .65 + frascos: frasco((x, yy, z), .042, .13, c, b if b != '#28548a' else '#c98a3a'); step = .092
                else: hh = r.uniform(.17, .2); box((.095, .05, hh), (x, yy, z + hh / 2), col('caja', c, .6), (0, 0, r.uniform(-.06, .06)), .002); box((.075, .052, hh * .35), (x, yy - .0005, z + hh * .6), col('caja', b, .6), (0, 0, 0), 0); step = .104
                x += step
            x += r.uniform(.01, .05)
cb = '#4a2a10'
def pon(i, loc=(0, 0, 0), rot=0, scale=1, tilt=(0, 0), only=None, hide=(), **k):
    """model(), then set so its lowest point and its middle are at loc"""
    e = model(i, (0, 0, 0), rot, scale, only=only, tilt=tilt, **k)
    for o in e.children_recursive:
        if any(h in o.name for h in hide): o.hide_render = True; o.location.z -= 0
    b = _sz(e); e.location = (loc[0] - sum(b[0]) / 2, loc[1] - sum(b[1]) / 2, loc[2] - b[2][0]); bpy.context.view_layer.update(); return e
def _sz(e):
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); P = []
    for o in e.children_recursive:
        if o.type == 'MESH' and not o.hide_render:
            M = o.matrix_world; n = len(o.data.vertices); st = max(1, n // 4000); P += [M @ o.data.vertices[k].co for k in range(0, n, st)]
    return [(min(p[k] for p in P), max(p[k] for p in P)) for k in range(3)]
def partes(i):
    e = model(i); print('PARTES', i, [(o.name, [round(x, 2) for x in o.matrix_world.translation], [round(x, 2) for x in o.dimensions]) for o in e.children_recursive if o.type == 'MESH']); return e
def rayo(u, v):
    """what the camera sees at u,v (0-1 from the left, from the top): place, normal, object"""
    c = bpy.context.scene.camera; bpy.context.view_layer.update(); a = 480 / 300; hw = c.data.sensor_width / 2 / c.data.lens; d = (c.matrix_world.to_3x3() @ Vector(((u - .5) * 2 * hw, (.5 - v) * 2 * hw / a, -1))).normalized()
    h, p, n, _, o, _ = bpy.context.scene.ray_cast(bpy.context.evaluated_depsgraph_get(), c.matrix_world.translation, d); return p, n, o
def placa(u, v, w, h, texto='', bg='#1d1d1f', ink='#d8c48a', kind='sans', rotz=None, off=.0012):
    """a small plate over whatever is seen at u,v (hides a brand on a scanned object)"""
    p, n, o = rayo(u, v); s = sheet(words(900, int(900 * h / w), [(texto, .5, kind, .55)] if texto else [], bg, ink), w, h, (0, 0, 0), thick=.001); z = n.normalized(); x = Vector((0, 0, 1)).cross(z).normalized(); y = z.cross(x)
    from mathutils import Matrix
    s.matrix_world = Matrix.Translation(p + z * off) @ Matrix((x, y, z)).transposed().to_4x4(); return s
def flamboyan(loc, h=6, w=9, seed=1, flor=.6, col_=('#c4200c', '#f0561c')):
    """a royal poinciana: umbrella crown of red blossom over fine green leaves"""
    import numpy as np
    R = np.random.default_rng(seed); r = random.Random(seed); e = D.objects.new('flamb', None); bpy.context.scene.collection.objects.link(e); bk = tex('bark_brown_02', 1.2, '1k'); C = []
    for i in range(46):
        a = r.uniform(0, 6.28); q = r.random() ** .55; C.append((math.cos(a) * q * w * .44, math.sin(a) * q * w * .44, h * (.93 - .30 * q * q) + r.uniform(-.25, .25), r.uniform(.5, .95) * w / 9))
    for i in range(7):
        a = i * .9 + r.uniform(-.2, .2); p0 = Vector((0, 0, h * .3)); p1 = Vector((math.cos(a) * w * .16, math.sin(a) * w * .16, h * .62)); p2 = Vector((math.cos(a) * w * .36, math.sin(a) * w * .36, h * .82)); cu = D.curves.new('b', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .02 * h; s = cu.splines.new('BEZIER'); s.bezier_points.add(2)
        for bp, p, rr in zip(s.bezier_points, (p0 * .6, p1, p2), (1.1, .6, .18)): bp.co = p; bp.handle_left_type = bp.handle_right_type = 'AUTO'; bp.radius = rr
        o = obj('rama', cu, bk); o.parent = e
    t = lathe([(.055 * h, 0), (.036 * h, .06 * h), (.03 * h, .2 * h), (.028 * h, .36 * h)], (0, 0, 0), bk, 20); t.parent = e
    for nm, frac, sz, up, mt in (('verde', 1 - flor, .11, 0, leafmat('fl-verde', '#2c5a1c', '#79a53a', .35)), ('rojo', flor, .085, .28, leafmat('fl-rojo', col_[0], col_[1], .35))):
        n = int(46 * 1500 * frac); k = R.integers(0, len(C), n); cc = np.array(C)[k]; d = R.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; d[:, 2] = np.abs(d[:, 2]) * .9 - (.35 if not up else .05); P = cc[:, :3] + d * cc[:, 3:4] * (R.random((n, 1)) ** .35) * np.array([1, 1, .55]); A = R.normal(size=(n, 3)); A /= np.linalg.norm(A, axis=1)[:, None]; B = np.cross(A, R.normal(size=(n, 3))); B /= np.linalg.norm(B, axis=1)[:, None]; S = (sz * R.uniform(.5, 1.2, n))[:, None]
        V = np.stack([P - A * S, P - B * S * .45, P + A * S, P + B * S * .45], 1).reshape(-1, 3).astype(np.float32); me = D.meshes.new(nm); me.vertices.add(n * 4); me.vertices.foreach_set('co', V.reshape(-1)); me.loops.add(n * 4); me.loops.foreach_set('vertex_index', np.arange(n * 4, dtype=np.int32)); me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(0, n * 4, 4, dtype=np.int32)); me.update(calc_edges=True); o = obj(nm, me, mt); o.parent = e
    e.location = loc; return e
def marca(area_, n, mat, s=.03, seed=1, z=.003):
    """petals / leaves fallen on the ground"""
    r = random.Random(seed); V = []; F = []
    for i in range(n):
        x, y = r.uniform(area_[0], area_[1]), r.uniform(area_[2], area_[3]); a = r.uniform(0, 6.3); q = s * r.uniform(.5, 1.1); c, d = math.cos(a) * q, math.sin(a) * q; b = len(V); zz = z + r.uniform(0, .008); V += [(x - c, y - d, zz), (x + d * .5, y - c * .5, zz + r.uniform(0, .01)), (x + c, y + d, zz + r.uniform(0, .008)), (x - d * .5, y + c * .5, zz + .003)]; F.append((b, b + 1, b + 2, b + 3))
    return mesh('petalos', V, F, mat)
def mar(y0=9, z=-.12, near='#5fc4bd', far='#0d4f74', w=400, d=600, ola=.5, esp=True, mid='#1f94a0'):
    """Caribbean water from y0 to the horizon, a line of foam at the shore"""
    k = 'mar' + near + far; t = NT(k); g = t.co.outputs['Object']; sp = t.n('ShaderNodeSeparateXYZ'); t.l(g, sp.inputs[0]); nn = t.noise(t.map(), .05, 4); ad = t.n('ShaderNodeMath', operation='MULTIPLY_ADD'); ad.inputs[1].default_value = 14; t.l(nn, ad.inputs[0]); t.l(sp.outputs[1], ad.inputs[2]); dv = t.n('ShaderNodeMath', operation='DIVIDE'); dv.inputs[1].default_value = 110; t.l(ad.outputs[0], dv.inputs[0])
    t.l(t.ramp(dv.outputs[0], [(.06, near), (.28, mid), (.75, far)]), t.b.inputs['Base Color']); t.set(Roughness=.08, IOR=1.33)
    b = t.noise(t.map((.35, 1, 1)), 1.1, 9, .62, .6); t.bump(b, ola, .35)
    o = mesh('mar', [(-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, d, 0), (-w / 2, d, 0)], [(0, 1, 2, 3)], t.mat, (0, y0, z))
    if esp:
        f = NT('espuma' + k); f.set(Base_Color=srgb('#f6faf8'), Roughness=.6); a = f.noise(f.map((.6, 1.4, 1)), 5, 10, .75); u = f.map(space='UV'); s2 = f.n('ShaderNodeSeparateXYZ'); f.l(u, s2.inputs[0]); m = f.n('ShaderNodeMath', operation='MULTIPLY'); f.l(f.ramp(s2.outputs[1], [(0, 0), (.18, 1), (.4, .75), (1, 0)]), m.inputs[0]); f.l(f.ramp(a, [(.38, 0), (.56, 1)]), m.inputs[1]); f.l(m.outputs[0], f.b.inputs['Alpha'])
        for q, (yy, an, zz) in enumerate(((y0 - .25, 1.3, .012), (y0 + 2.4, .9, .03), (y0 + 6.5, .8, .05))):
            v = []; F = []; N = 120; uv = []
            for i in range(N + 1):
                x = 60 * (i / N - .5); c = yy + .35 * math.sin(x * .55 + q) + .5 * noise.noise(Vector((x * .25, q * 5, 0)))
                v += [(x, c, z + zz), (x, c + an, z + zz)]; uv += [(i / 6, 0), (i / 6, 1)]
                if i: b_ = 2 * i; F.append((b_ - 2, b_, b_ + 1, b_ - 1))
            m_ = D.meshes.new('esp'); m_.from_pydata(v, [], F); ul = m_.uv_layers.new()
            for l in m_.loops: ul.data[l.index].uv = uv[l.vertex_index]
            obj('esp', m_, f.mat)
    return o
def playa(tint='#f3dfbd', y=6, w=60, d=30, s=2.2, rough=.05): return ground(tex('coast_sand_01', s, '2k', tint=tint), (w, d), y, rough)
def franjas(name, cols, scale=8, rough=.85, eje=0):
    """woven striped cloth"""
    if name in kit3d._m: return kit3d._m[name]
    t = NT(name); sp = t.n('ShaderNodeSeparateXYZ'); t.l(t.map(), sp.inputs[0]); m = t.n('ShaderNodeMath', operation='MULTIPLY'); m.inputs[1].default_value = scale; t.l(sp.outputs[eje], m.inputs[0]); f = t.n('ShaderNodeMath', operation='FRACT'); t.l(m.outputs[0], f.inputs[0]); r = t.n('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; e = r.color_ramp.elements
    while len(e) < len(cols): e.new(.5)
    for i, c in enumerate(cols): e[i].position = i / len(cols); e[i].color = srgb(c)
    t.l(f.outputs[0], r.inputs[0]); t.l(r.outputs[0], t.b.inputs['Base Color']); t.set(Roughness=rough, Sheen_Weight=.3); w = t.n('ShaderNodeTexWave', bands_direction='DIAGONAL'); w.inputs['Scale'].default_value = 260; t.l(t.map(), w.inputs[0]); t.bump(w.outputs[1], .25, .001); kit3d._m[name] = t.mat; return t.mat
def cojin(size_, loc, mat, rot=(0, 0, 0), infl=.35, seed=1):
    """a stuffed cushion"""
    w, d, h = size_; N = 28; v = []; F = []
    for s in (1, -1):
        for i in range(N + 1):
            for j in range(N + 1):
                x, y = i / N * 2 - 1, j / N * 2 - 1; b = ((1 - abs(x) ** 3.2) * (1 - abs(y) ** 3.2)) ** .42; v.append((w / 2 * x * (1 - .05 * (1 - abs(y)) * 0), d / 2 * y, s * h / 2 * b + .012 * h / .1 * noise.noise(Vector((x * 2.4 + seed, y * 2.4, s))) * b))
    K = (N + 1) ** 2
    for i in range(N):
        for j in range(N): a = i * (N + 1) + j; F += [(a, a + N + 1, a + N + 2, a + 1), (K + a + 1, K + a + N + 2, K + a + N + 1, K + a)]
    o = mesh('cojin', v, F, mat, loc, tuple(rad(r) for r in rot), True); w_ = o.modifiers.new('w', 'WELD'); w_.merge_threshold = 1e-4; return o
def tumbona(loc, rot=0, tela=None, respaldo=38, madera=None):
    def f():
        m = madera or tex('wood_planks', 1, '1k', tint='#e8c79a'); tela_ = tela or franjas('raya', ('#f4efe2', '#2f8fa3', '#f4efe2', '#2f8fa3'), 7)
        for s in (-1, 1): box((.05, 1.9, .06), (s * .31, 0, .3), m); [box((.05, .05, .3), (s * .31, y, .15), m) for y in (-.85, .55)]
        for i in range(12): box((.58, .07, .018), (0, -.9 + i * .105, .335), m, bev=.003)
        def b():
            for s in (-1, 1): box((.045, .72, .045), (s * .27, .36, 0), m)
            for i in range(7): box((.58, .07, .018), (0, .05 + i * .105, .03), m, bev=.003)
            cojin((.58, .74, .1), (0, .39, .1), tela_, seed=3)
        grp(b, (0, .34, .325), 0, 1, (respaldo, 0)); cojin((.58, 1.26, .1), (0, -.3, .4), tela_)
    return grp(f, loc, rot)
def palapa(loc, h=2.3, r=1.45, seed=1):
    """a beach shade of cana leaves on a post"""
    q = random.Random(seed)
    def f():
        lathe([(.045, -.3), (.04, h)], (0, 0, 0), tex('palm_tree_bark', .7, '1k'), 16); v = []; F = []
        for lay in range(9):
            u0 = lay / 9; n = int(26 + 90 * (1 - u0 * .85) * 1)
            for i in range(n * 3):
                a = q.uniform(0, 6.283); rr = r * (1 - u0) + q.uniform(-.03, .05); L = q.uniform(.38, .6); z = h + .62 * u0 - .02; ri = max(.02, rr - L * .9); w = q.uniform(.008, .02); c, s = math.cos(a), math.sin(a); b = len(v); dr = q.uniform(0, .1)
                z1 = h + .62 * (1 - ri / r) + q.uniform(0, .03); z0 = h + .62 * (1 - rr / r) - dr
                v += [(c * ri - s * w, s * ri + c * w, z1), (c * ri + s * w, s * ri - c * w, z1), (c * rr + s * w * .3, s * rr - c * w * .3, z0), (c * rr - s * w * .3, s * rr + c * w * .3, z0)]; F.append((b, b + 1, b + 2, b + 3))
        mesh('cana', v, F, leafmat('cana', '#6e5434', '#c2a26c', .2)); lathe([(r * .97, h + .0), (0, h + .6)], (0, 0, 0), col('sombra', '#3a2c1a', .9), 24)
        for i in range(8): o = lathe([(.012, 0), (.012, r * 1.05)], (0, 0, h + .58), tex('palm_tree_bark', .7, '1k'), 8, rot=(0, math.pi / 2 + .4, i * math.pi / 4))
    return grp(f, loc, 0)
def coco(loc, s=1, paja=True, rot=0):
    """a green drinking coconut, cut open, with a straw"""
    def f():
        t = NT('coco'); t.l(t.ramp(t.noise(t.map((1, 1, .3)), 18, 8), [(.3, '#4f7a24'), (.55, '#7fa238'), (.8, '#a9b85c')]), t.b.inputs['Base Color']); t.set(Roughness=.35)
        lathe([(0, 0), (.04, .004), (.075, .04), (.088, .09), (.078, .14), (.055, .165)], (0, 0, 0), t.mat, 40); lathe([(.055, .165), (.03, .168), (.028, .16), (0, .155)], (0, 0, 0), col('pulpa', '#f3ecd6', .6), 40)
        if paja: lathe([(.004, 0), (.004, .16)], (.006, 0, .12), col('paja', '#d8473a', .4), 12, rot=(.25, .3, 0))
    return grp(f, loc, rot, s)
def estacion(loc, rot=0, h=1.35, patas=True):
    """a surveyor's total station on its yellow tripod"""
    def f():
        ye = col('amar', '#e6a817', .4); gr = col('gris', '#d9dcdc', .4); dk = col('osc', '#1d2023', .4); 
        lathe([(0, 0), (.085, 0), (.085, .012), (.05, .016), (.05, .03), (.07, .035), (.07, .055), (.045, .06), (0, .06)], (0, 0, h), dk, 48)
        for a in range(3): t = a * 2.094 + .5; lathe([(.012, 0), (.012, .03)], (math.cos(t) * .06, math.sin(t) * .06, h + .014), gr, 20)
        box((.17, .09, .06), (0, 0, h + .095), gr, bev=.014)
        for s in (-1, 1): box((.036, .085, .2), (s * .072, 0, h + .2), gr, bev=.014); box((.004, .06, .12), (s * .0915, 0, h + .2), ye, bev=.001); lathe([(0, 0), (.018, 0), (.018, .016), (0, .018)], (s * .092, 0, h + .23), dk, 24, rot=(0, s * math.pi / 2, 0))
        lathe([(0, -.085), (.026, -.085), (.03, -.08), (.03, -.03), (.036, -.02), (.036, .05), (.028, .055), (.022, .09), (.024, .1), (0, .1)], (0, 0, h + .235), dk, 40, rot=(math.pi / 2 - .06, 0, math.pi)) ; lathe([(0, .0995), (.02, .1005)], (0, 0, h + .235), vidrio('#7fa0c0'), 32, rot=(math.pi / 2 - .06, 0, math.pi))
        for s in (-1, 1): box((.02, .03, .05), (s * .072, 0, h + .32), dk, bev=.004)
        box((.164, .032, .022), (0, 0, h + .352), dk, bev=.008)
        sheet(words(600, 300, [('N', .3, 'sans', .3, '#1c3024', .2), ('E', .7, 'sans', .3, '#1c3024', .2), ('~', .3, 'x', .07, '#1c3024', .5, 4)], '#b9cdb0'), .085, .04, (0, -.0463, h + .1), (90, 0, 0), rough=.15)
        if patas:
            lathe([(0, 0), (.09, 0), (.09, -.025), (0, -.03)][::-1], (0, 0, h), ye, 40)
            for a in range(3):
                t = a * 2.094 - .35; d = Vector((math.cos(t) * .42, math.sin(t) * .42, -(h - .02))); L = d.length; q = d.to_track_quat('Z', 'Y').to_euler()
                def leg():
                    for s in (-1, 1): box((.02, .028, L * .56), (s * .028, 0, L * .3), ye, bev=.004)
                    box((.03, .024, L * .5), (0, 0, L * .72), col('mad2', '#d8b06a', .5), bev=.004); box((.09, .036, .035), (0, 0, L * .57), dk); lathe([(.018, 0), (.004, .09)], (0, 0, L * .95), gr, 12)
                e = grp(leg); e.rotation_euler = q; e.location = (math.cos(t) * .06, math.sin(t) * .06, h - .02)
    return grp(f, loc, rot)
def anillo(loc, r=.0095, c='#d9a93f', rot=(0, 0, 0), g=.0017):
    o = lathe([(r + g, -.0022), (r + g * 1.15, 0), (r + g, .0022), (r, .0024), (r, -.0024), (r + g, -.0022)], (loc[0], loc[1], loc[2] + .0024), col('oroani', c, .12, 1), 96, tuple(rad(x) for x in rot)); return o
def patuco(loc, rot=0, c='#f2c9cf', s=1, lazo='#ffffff'):
    """a knitted baby bootee"""
    def f():
        k = 'punto' + c; t = kit3d._m.get(k)
        if not t:
            q = NT(k); w = q.n('ShaderNodeTexWave', bands_direction='Z'); w.inputs['Scale'].default_value = 75; w.inputs['Distortion'].default_value = 5; w.inputs['Detail Scale'].default_value = 5; q.l(q.map(), w.inputs[0]); q.l(q.ramp(w.outputs[1], [(.1, _dk(c, .8)), (.7, c)]), q.b.inputs['Base Color']); q.set(Roughness=.95, Sheen_Weight=.8); q.bump(w.outputs[1], .8, .003); t = kit3d._m[k] = q.mat
        N, M = 40, 24; v = []; F = []
        for j in range(M + 1):
            u = j / M; z = .03 * math.sin(u * math.pi / 2) ** .8; q_ = math.cos(u * math.pi / 2) ** .45
            for i in range(N): a = 2 * math.pi * i / N; x = math.cos(a) * .026 * q_; y = math.sin(a) * .05 * q_; v.append((x * (1 + .12 * (-math.sin(a))), y - .014, max(.001, z * (1.15 if y > 0 else .95))))
        for j in range(M):
            for i in range(N): a = j * N + i; b = j * N + (i + 1) % N; F.append((a, b, b + N, a + N))
        mesh('pie', v, F, t, sm=True); lathe([(.021, .018), (.023, .03), (.0225, .055), (.025, .064), (.027, .07), (.025, .073), (.02, .066), (.018, .04), (.016, .02)], (0, .014, 0), t, 40)
        lz = col('lazo', lazo, .5, Sheen_Weight=.5); bpy.ops.mesh.primitive_torus_add(location=(0, .014, .047), major_radius=.0232, minor_radius=.0016); o = bpy.context.object; o.data.materials.append(lz)
        for x in (-1, 1): bpy.ops.mesh.primitive_torus_add(location=(x * .0085, -.0125, .047), rotation=(1.2, 0, x * .3), major_radius=.0075, minor_radius=.0016); o = bpy.context.object; o.scale = (1.2, .7, 1); o.data.materials.append(lz)
    return grp(f, loc, rot, s)
def sobre(loc, rot=0, texto=None, w=.32, h=.23, c='#d9bd86', lacre=True, cinta='#8c1c1c'):
    def f():
        m = paper('sobre' + c, c); box((w, h, .008), (0, 0, .004), m, bev=.003); p = words(1200, int(1200 * h / w), [(texto[0], .77, 'serifb', .062), (texto[1], .86, 'serifi', .048)] if texto else [], c, '#3a2414'); sheet(p, w * .985, h * .985, (0, 0, .0086), (0, 0, 0), .012)
        mesh('sol', [(-w / 2, h / 2, .0102), (w / 2, h / 2, .0102), (.02, -.0, .0112), (-.02, -.0, .0112)], [(3, 2, 1, 0)], paper('sobre2' + c, _dk(c, .93))).modifiers.new('s', 'SOLIDIFY').thickness = .0008
        if lacre:
            r = random.Random(3); v = [(0, 0, .0045)]; F = []; n = 48; rs = [.019 + .002 * noise.noise(Vector((math.cos(i / n * 6.283) * 1.6, math.sin(i / n * 6.283) * 1.6, 2))) * 2 for i in range(n)]
            for q, z in ((.62, .0045), (.68, .0068), (.9, .0062), (1, .003), (1.02, 0)): v += [(rs[i] * q * math.cos(i / n * 6.283), rs[i] * q * math.sin(i / n * 6.283), z) for i in range(n)]
            F = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)] + [(1 + q * n + i, 1 + (q + 1) * n + i, 1 + (q + 1) * n + (i + 1) % n, 1 + q * n + (i + 1) % n) for q in range(4) for i in range(n)]
            mesh('lacre', v, F, col('lacre', '#9c1414', .22, Coat_Weight=.5), (0, .0, .011), sm=True)
    return grp(f, loc, rot)
def marco(pic, w, h, loc, rot=0, c='#3a2110', borde=.03, tilt=0):
    """a framed document or picture"""
    def f():
        m = wood('marc' + c, _dk(c), c, '#%02x%02x%02x' % tuple(min(255, int(int(c[i:i+2], 16) * 1.5)) for i in (1, 3, 5)), .3)
        for s in (-1, 1): box((borde, .025, h + 2 * borde), (s * (w / 2 + borde / 2), 0, 0), m, bev=.006); box((w, .025, borde), (0, 0, s * (h / 2 + borde / 2)), m, bev=.006)
        sheet(pic, w, h, (0, .004, 0), (90, 0, 0), n=2); box((w + .02, .004, h + .02), (0, .011, 0), m, bev=0)
    return grp(f, loc, rot, 1, (-tilt, 0))
def vaso(loc, r=.032, h=.1, agua=.6):
    lathe([(0, 0), (r * .85, 0), (r, h), (r * .95, h), (r * .8, .008), (0, .008)], loc, vidrio(), 48)
    if agua: lathe([(0, .0085), (r * .79, .0085), (r * (.8 + .15 * agua), h * agua), (0, h * agua)], loc, vidrio('#eef7fa'), 48)
def bokeh(n, area_, y, z, seed=1, r=.05, cols=('#ffb45a', '#ffd9a0', '#ff8a4a', '#bfe0ff'), e=14):
    q = random.Random(seed)
    for i in range(n):
        c = q.choice(cols); k = 'luz' + c
        if k not in kit3d._m: t = NT(k); t.set(Base_Color=(0, 0, 0, 1), Emission_Color=srgb(c), Emission_Strength=e); kit3d._m[k] = t.mat
        ball(r * q.uniform(.5, 1.2), (q.uniform(*area_), y + q.uniform(-2, 2), q.uniform(*z)), kit3d._m[k], sub=1)
def tubo(pts, r, mat, loc=(0, 0, 0), rot=0, cyc=False):
    """a bent tube through the points"""
    cu = D.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 6; cu.resolution_u = 16; s = cu.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1); s.use_cyclic_u = cyc
    for b, p in zip(s.bezier_points, pts): b.co = p; b.handle_left_type = b.handle_right_type = 'AUTO'
    o = obj('tubo', cu, mat, loc, (0, 0, rad(rot))); return o
def audifonos(loc, rot=0, c='#1f6fb0', s=1, tilt=(0, 0)):
    """a child's ear defenders, standing on their cups"""
    def f():
        m = col('aud', c, .3, Coat_Weight=.5); k = col('audk', '#1d2024', .6)
        for q in (-1, 1):
            lathe([(0, 0), (.034, 0), (.04, .008), (.038, .024), (.022, .034), (0, .036)], (q * .072, 0, .042), m, 40, rot=(0, q * math.pi / 2, 0)); lathe([(.018, -.022), (.034, -.022), (.04, -.012), (.036, -.0), (.018, 0)], (q * .072, 0, .042), k, 40, rot=(0, q * math.pi / 2, 0)); box((.012, .02, .06), (q * .096, 0, .085), k, (0, rad(-8 * q), 0), .004)
        P = [(math.cos(a) * .096, 0, .105 + math.sin(a) * .088) for a in [math.pi * i / 14 for i in range(15)]]; tubo(P, .0075, m).scale = (1, 1.7, 1); tubo([(x * .93, y, .105 + (z - .105) * .91) for x, y, z in P[3:12]], .0065, k).scale = (1, 1.9, 1)
    return grp(f, loc, rot, s, tilt)
def balon(loc, r=.12, rot=(20, 30, 10)):
    """a basketball"""
    def f():
        t = NT('balon'); v = t.n('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 26 / r * .12; t.l(t.map(), v.inputs[0]); t.l(t.ramp(t.noise(t.map(), 9, 6), [(.3, '#a8481a'), (.7, '#c9632a')]), t.b.inputs['Base Color']); t.set(Roughness=.62); t.bump(v.outputs[0], .5, .0015); ball(r, (0, 0, 0), t.mat, sub=5); k = col('cost', '#17120f', .7); q = r * 1.0005
        C = lambda n, o=(0, 0, 0), ra=q: tubo([(Vector(o) + Vector(n).to_track_quat('Z', 'Y') @ Vector((math.cos(a) * ra, math.sin(a) * ra, 0))) for a in [6.2832 * i / 24 for i in range(24)]], r * .016, k, cyc=True)
        C((0, 0, 1)); C((1, 0, 0)); [C((0, 1, 0), (0, s * r * .62, 0), math.sqrt(q * q - (r * .62) ** 2)) for s in (-1, 1)]
    e = grp(f); e.location = (loc[0], loc[1], loc[2] + r); e.rotation_euler = tuple(rad(x) for x in rot); return e
def panel(loc=(0, 0, 0), w=1.0, h=1.65):
    """a solar panel lying face up"""
    def f():
        im = Image.new('RGB', (900, 1485), '#0b1730'); d = ImageDraw.Draw(im); r = random.Random(1)
        for i in range(6):
            for j in range(10):
                x, y = 18 + i * 144.5, 18 + j * 145; a = r.randint(-5, 6); d.polygon([(x + 12, y + 2), (x + 130, y + 2), (x + 142, y + 14), (x + 142, y + 128), (x + 130, y + 141), (x + 12, y + 141), (x + 1, y + 128), (x + 1, y + 14)], fill=(14 + a, 34 + a, 78 + a * 2))
                for k in (.25, .5, .75): d.line((x + 143 * k, y + 2, x + 143 * k, y + 141), fill='#9fb0c4', width=3)
                for k in range(1, 20): d.line((x + 1, y + k * 7, x + 142, y + k * 7), fill=(22, 46, 92), width=1)
        m = picmat(guarda(im), .12, bump=0); b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Coat Weight'].default_value = 1; b.inputs['Coat Roughness'].default_value = .03
        o = sheet(guarda(im), w - .05, h - .05, (0, 0, .032), n=2); o.data.materials.clear(); o.data.materials.append(m); al = col('alu', '#c9cdd0', .3, 1)
        for s in (-1, 1): box((.03, h, .04), (s * (w / 2 - .015), 0, .02), al, bev=.002); box((w, .03, .04), (0, s * (h / 2 - .015), .02), al, bev=.002)
        box((w - .02, h - .02, .02), (0, 0, .015), col('negro', '#15171a', .5), bev=0)
    return grp(f, loc)
def arcada(n, bay=2.0, h=3.4, r=.72, imp=1.75, loc=(0, 0, 0), mat=None, grosor=.4):
    """a wall of n round arches, front at y=0"""
    v = []; F = []; K = 20
    def quad(*p): b = len(v); v.extend(p); F.append((b, b + 1, b + 2, b + 3))
    for i in range(n):
        x0 = (i - n / 2) * bay; cx = x0 + bay / 2; x1 = x0 + bay
        quad((x0, 0, 0), (cx - r, 0, 0), (cx - r, 0, imp), (x0, 0, imp)); quad((cx + r, 0, 0), (x1, 0, 0), (x1, 0, imp), (cx + r, 0, imp))
        P = [(cx - r * math.cos(math.pi * k / K), imp + r * math.sin(math.pi * k / K)) for k in range(K + 1)]; T = [(x0 + bay * k / K, h) for k in range(K + 1)]
        for k in range(K): quad((P[k][0], 0, P[k][1]), (P[k + 1][0], 0, P[k + 1][1]), (T[k + 1][0], 0, T[k + 1][1]), (T[k][0], 0, T[k][1]))
        quad((x0, 0, imp), (cx - r, 0, imp), (x0, 0, h), (x0, 0, h)); quad((cx + r, 0, imp), (x1, 0, imp), (x1, 0, h), (x1, 0, h))
    m = D.meshes.new('arc'); m.from_pydata(v, [], F); m.validate(); o = obj('arc', m, mat, loc); w = o.modifiers.new('w', 'WELD'); w.merge_threshold = .001; s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = grosor; s.offset = 1; return o
def casco(loc, rot=0, c='#f0b41e', s=1):
    def f():
        m = col('casco', c, .28, Coat_Weight=.4); o = lathe([(0, .15), (.03, .149), (.075, .135), (.108, .095), (.12, .045), (.122, .012), (.135, .004), (.137, 0), (.12, .002), (.116, .045), (.103, .09), (.07, .13), (0, .143)], (0, 0, 0), m, 72); o.scale = (.92, 1.12, 1)
        v = []; F = []
        for i in range(25): a = rad(-90 - 68 + 136 * i / 24); q = 1 - (abs(i - 12) / 12) ** 2.2; x, y = math.cos(a), math.sin(a); v += [(x * .118, y * .143, .01), (x * (.124 + .02 * q), y * (.15 + .055 * q), .002 - .008 * q)]
        F = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(24)]; o = mesh('vis', v, F, m, sm=True); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .003
        for x in (-.028, 0, .028): tubo([(x, -.118, .06), (x, -.07, .134 - abs(x) * .1), (x, 0, .149 - abs(x) * .1), (x, .07, .134 - abs(x) * .1), (x, .118, .06)], .005, m)
    return grp(f, loc, rot, s)
def castillo(loc, h=2.4, a=.22, seed=1):
    """a rebar column cage"""
    m = tex('rusty_metal_02', .6, '1k', tint='#c98a5a')
    def f():
        for x in (-1, 1):
            for y in (-1, 1): lathe([(.0075, 0), (.0075, h + random.uniform(-.1, .1))], (x * a / 2, y * a / 2, 0), m, 10)
        for i in range(int(h / .17) - 1): z = .12 + i * .17; q = a / 2 + .009; [box((2 * q, .008, .008), (0, s * q, z), m, bev=0) for s in (-1, 1)]; [box((.008, 2 * q, .008), (s * q, 0, z), m, bev=0) for s in (-1, 1)]
    return grp(f, loc, random.uniform(-3, 3))
def bloques(nx, nz, loc, rot=0, mat=None, skip=0):
    """a stack or wall of hollow concrete blocks (40x20x15 cm)"""
    mat = mat or tex('concrete_block_wall', 1, '1k', tint='#e6e2d8') if False else (mat or tex('rough_concrete', .7, '1k', tint='#efe9dd'))
    def f():
        for k in range(nz):
            for i in range(nx):
                if k == nz - 1 and i >= nx - skip: continue
                x = i * .405 + (.2 if k % 2 else 0); z = k * .208 + .1; o = (random.uniform(-.004, .004), random.uniform(-.006, .006))
                for s in (-1, 1): box((.395, .03, .2), (x + o[0], s * .06 + o[1], z), mat, bev=.004)
                for q in (-.185, 0, .185): box((.027, .12, .2), (x + q + o[0], o[1], z), mat, bev=.003)
    return grp(f, loc, rot)
def libros(x0, x1, y, z, h=.3, seed=1, d=.2, cols=('#5a1c18', '#23402f', '#1f3350', '#6b4a22', '#3a1a2c', '#7a2a1c', '#2b2b2f', '#8a6a34')):
    """a shelf-row of bound books, gilded spines"""
    r = random.Random(seed); x = x0; g = col('orol', '#d3a94e', .3, 1)
    while x < x1:
        n = r.randint(2, 9); c = r.choice(cols); hh = h * r.uniform(.72, .97); w = r.uniform(.026, .05); lm = leather('lea' + c, c)
        for i in range(n):
            if x + w > x1: return
            if r.random() < .03: x += .05; continue
            box((w * .96, d, hh), (x + w / 2, y + r.uniform(-.006, .006), z + hh / 2), lm, (0, 0, 0), .005)
            for q in (.12, .3, .72, .88): box((w * .97, .002, .004), (x + w / 2, y - d / 2 - .0005 - .006, z + hh * q), g, bev=0)
            if hh > h * .8: box((w * .7, .002, hh * .14), (x + w / 2, y - d / 2 - .0065, z + hh * .51), col('teju', _dk(c, .6) if i % 2 else '#7a1c16', .4), bev=0)
            x += w
def microfono(loc, rot=0, s=1):
    def f():
        cr = col('cromo', '#d4d7d9', .14, 1); lathe([(0, 0), (.062, 0), (.066, .006), (.05, .018), (.014, .026), (.009, .034), (.009, .15), (.014, .155), (.014, .165), (0, .166)], (0, 0, 0), cr, 56)
        def c():
            lathe([(0, 0), (.02, .002), (.034, .014), (.038, .035), (.038, .075), (.034, .1), (.02, .114), (0, .117)], (0, 0, 0), col('rejn', '#1b1c1e', .5), 48)
            for i in range(9): bpy.ops.mesh.primitive_torus_add(location=(0, 0, .018 + i * .0105), major_radius=.0385 - .004 * (abs(i - 4) / 4) ** 3, minor_radius=.0021); o = bpy.context.object; o.data.materials.append(cr); smooth(o)
            for a in range(8): t = a * math.pi / 4; tubo([(math.cos(t) * .022, math.sin(t) * .022, .004), (math.cos(t) * .0395, math.sin(t) * .0395, .035), (math.cos(t) * .0395, math.sin(t) * .0395, .078), (math.cos(t) * .022, math.sin(t) * .022, .113)], .0024, cr)
            bpy.ops.mesh.primitive_torus_add(location=(0, 0, .058), major_radius=.041, minor_radius=.005); o = bpy.context.object; o.scale = (1, 1, 1.6); o.data.materials.append(cr); smooth(o)
        grp(c, (0, -.004, .162), 0, 1.15, (12, 0))
    return grp(f, loc, rot, s)
def estetoscopio(loc, rot=0, c='#1f5f7a', s=1):
    def f():
        t = col('est', c, .35); m = col('cromo', '#d4d7d9', .16, 1); R = .0048
        tubo([(.0, .06, R), (.0, -.0, R), (.05, -.07, R), (.14, -.075, R), (.19, -.01, R), (.15, .06, R), (.09, .055, R), (.075, .0, R), (.115, -.03, R * 2.6)], R, t)
        tubo([(0, .055, R), (-.028, .1, R), (-.055, .16, R), (-.05, .215, R + .002), (-.028, .235, R + .004)], .0034, m); tubo([(0, .055, R), (.028, .1, R), (.055, .16, R), (.05, .215, R + .002), (.028, .235, R + .004)], .0034, m); [ball(.0075, (q * .024, .237, .0085), col('oliva', '#1d2024', .5), (1.2, .9, .9)) for q in (-1, 1)]
        lathe([(0, 0), (.022, 0), (.0235, .002), (.0235, .005), (.012, .009), (.009, .016), (0, .017)], (.118, -.032, .001), m, 48)
    return grp(f, loc, rot, s)
def tablas(y, c='#3fa7a0', x0=-3, x1=3, z0=0, h=2.8, win=(), under='#cbbd9f', wear=.45, marco_='#f4ecd8', paso=.15, puerta=()):
    """a painted plank wall, front at y. win: (x centre, z centre, w, h, leaf colour or None): open windows with louvred leaves folded back; puerta: (x, w, h, colour)"""
    pl = paint('tab' + c, c, .55, wear, .8, .2, under); fr = paint('mar' + marco_, marco_, .5, .4, 1, .12, '#a18f70'); H = [(x - w / 2, x + w / 2, z - hh / 2, z + hh / 2) for x, z, w, hh, _ in win] + [(x - w / 2, x + w / 2, z0, z0 + hh) for x, w, hh, _ in puerta]
    for i in range(int(h / paso)):
        za, zb = z0 + i * paso, z0 + (i + 1) * paso; cuts = sorted({za, zb} | {c_ for a, b, p, q in H for c_ in (p, q) if za < c_ < zb})
        for zl, zu in zip(cuts, cuts[1:]):
            seg = [(x0, x1)]
            for a, b, p, q in H:
                if p < zu - 1e-4 and q > zl + 1e-4: seg = [s for u, v in seg for s in ((u, min(v, a)), (max(u, b), v)) if s[1] - s[0] > .005]
            for u, v in seg: box((v - u, .025, zu - zl - .001), ((u + v) / 2, y + .02 + .004 * (i % 2), (zl + zu) / 2), pl, (rad(-4) if zu - zl > .1 else 0, 0, 0), .003)
    for a, b, p, q in H:
        door = p <= z0 + .001
        for x in (a, b): box((.09, .1, q - p + .09), (x, y - .005, (p + q) / 2 + .02), fr, bev=.006)
        box((b - a + .18, .1, .09), ((a + b) / 2, y - .006, q + .03), fr, bev=.006); door or box((b - a + .26, .2, .05), ((a + b) / 2, y - .03, p - .02), fr, bev=.008)
    for x, z, w, hh, col_ in win:
        if col_: [persiana(w / 2 - .01, hh - .02, (x + s * (w * .75 + .05), y - .07, z), paint('hoj' + col_, col_, .5, .4, 1.2, .1, '#8d7a58'), rad(s * 6), 35) for s in (-1, 1)]
    for x, w, hh, col_ in puerta:
        if col_: [persiana(w / 2 - .005, hh - .01, (x + s * w / 4, y - .01, z0 + hh / 2), paint('hoj' + col_, col_, .5, .4, 1.2, .1, '#8d7a58'), 0, 35) for s in (-1, 1)]
def patio(z=-.76, seed=1, y=5, flamb=True, lawn=True):
    """a green yard behind a window or gallery: plantains, palms, a flamboyan"""
    r = random.Random(seed)
    if lawn: ground(tex('leafy_grass', 1.6, '1k', tint='#c4da84'), (60, 40), y + 19, .03).location.z = z
    for i in range(5): platano((-5 + i * 2.6 + r.uniform(-.6, .6), y + 1 + r.uniform(0, 2.5), z), r.uniform(.95, 1.25), seed * 7 + i)
    for i in range(3): palma((-7 + i * 6.5 + r.uniform(-1, 1), y + 9 + r.uniform(0, 5), z), r.uniform(7.5, 10), 1, seed + i, r.uniform(-4, 4))
    if flamb: flamboyan((r.uniform(-3, 4), y + 9, z), 4.6, 7, seed)
def moneda(loc, r=.0125, c='#c9a24a', rot=(0, 0, 0)): return lathe([(0, 0), (r * .98, 0), (r, .0003), (r, .0016), (r * .98, .0019), (r * .88, .0019), (r * .86, .0015), (0, .0015)], loc, col('mon', c, .3, 1), 40, rot)
def monedas(n, cx, cy, z, R, hgt, seed=1, cuad=False):
    """a heap of coins"""
    q = random.Random(seed); ms = [moneda((0, 0, -50), c=c).data for c in ('#c9a24a', '#c8c8c6', '#b98a3a')]
    for i in range(n):
        a = q.uniform(0, 6.283); d = R * math.sqrt(q.random()); x, y = (cx + q.uniform(-R, R), cy + q.uniform(-R, R)) if cuad else (cx + d * math.cos(a), cy + d * math.sin(a)); o = D.objects.new('mo', q.choice(ms)); bpy.context.scene.collection.objects.link(o); u = i / n; o.location = (x, y, z + hgt * u); o.rotation_euler = (q.uniform(-.35, .35), q.uniform(-.35, .35), 0) if u > .02 else (0, 0, 0); o.scale = [q.uniform(.9, 1.15)] * 3
def carrito(loc, rot=0, c='#c8321f', s=1):
    """a small painted wooden toy car"""
    def f():
        m = paint('car' + c, c, .3, .25, 8, .08, '#d9b98a'); v = [(-.075, 0), (-.078, .022), (-.045, .027), (-.03, .05), (.022, .05), (.042, .028), (.074, .024), (.078, 0)]; o = mesh('car', [(x, -.032, z + .012) for x, z in v] + [(x, .032, z + .012) for x, z in v], [tuple(range(8)), tuple(range(15, 7, -1))] + [(i, i + 8, (i + 1) % 8 + 8, (i + 1) % 8) for i in range(8)], m); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); bevel(o, .004, 4)
        g = col('vent', '#cfe3ea', .15); [box((.026, .066, .015), (x, 0, .05), g, bev=.002) for x in (-.017, .012)]
        for x in (-.045, .045):
            for y in (-1, 1): lathe([(0, 0), (.0165, 0), (.0175, .002), (.0175, .009), (.0165, .011), (0, .011)], (x, y * .031, .0175), col('rued', '#1d1a18', .7), 32, (-y * math.pi / 2, 0, 0)); lathe([(0, .0112), (.008, .0112), (.008, .013), (0, .0135)], (x, y * .031, .0175), col('taz', '#e9d9b4', .5), 24, (-y * math.pi / 2, 0, 0))
    return grp(f, loc, rot, s)
def mosaico(c=('#efe3c8', '#2f6f78', '#b5452f', '#d9a441'), estilo=0, lado=.2):
    """Dominican hydraulic cement tiles: a pattern in four colours, worn"""
    k = f'mos{c}{estilo}'
    if k in kit3d._m: return kit3d._m[k]
    S = 800; im = Image.new('RGB', (S * 2, S * 2), c[0]); q = random.Random(4)
    def tile():
        t = Image.new('RGB', (S, S), c[0]); d = ImageDraw.Draw(t); m = S / 2
        if estilo == 0:  # star flower, corner quarters
            for x in (0, S):
                for y in (0, S): d.ellipse((x - 270, y - 270, x + 270, y + 270), fill=c[1]); d.ellipse((x - 205, y - 205, x + 205, y + 205), fill=c[0]); d.ellipse((x - 130, y - 130, x + 130, y + 130), fill=c[2])
            for a in range(8): t1 = a * math.pi / 4; r_ = 300 if a % 2 == 0 else 215; d.polygon([(m, m), (m + math.cos(t1 - .3) * r_ * .5, m + math.sin(t1 - .3) * r_ * .5), (m + math.cos(t1) * r_, m + math.sin(t1) * r_), (m + math.cos(t1 + .3) * r_ * .5, m + math.sin(t1 + .3) * r_ * .5)], fill=c[2] if a % 2 == 0 else c[3])
            d.ellipse((m - 62, m - 62, m + 62, m + 62), fill=c[1])
        elif estilo == 1:  # diamonds in a frame
            d.rectangle((0, 0, S, S), fill=c[1]); d.polygon([(m, 40), (S - 40, m), (m, S - 40), (40, m)], fill=c[0]); d.polygon([(m, 170), (S - 170, m), (m, S - 170), (170, m)], fill=c[2]); d.polygon([(m, 290), (S - 290, m), (m, S - 290), (290, m)], fill=c[3]); [d.rectangle((x - 95, y - 95, x + 95, y + 95), fill=c[3]) for x in (0, S) for y in (0, S)]
        else:  # leaf cross
            for a in range(4):
                t1 = a * math.pi / 2 + math.pi / 4; X = lambda u, w: (m + math.cos(t1) * u - math.sin(t1) * w, m + math.sin(t1) * u + math.cos(t1) * w); d.polygon([X(60, 0), X(180, 85), X(330, 100), X(520, 0), X(330, -100), X(180, -85)], fill=c[1]); d.line([X(90, 0), X(470, 0)], fill=c[0], width=14)
            for a in range(4): t1 = a * math.pi / 2; x, y = m + math.cos(t1) * m, m + math.sin(t1) * m; d.ellipse((x - 120, y - 120, x + 120, y + 120), fill=c[2]); d.ellipse((x - 55, y - 55, x + 55, y + 55), fill=c[3])
            d.ellipse((m - 80, m - 80, m + 80, m + 80), fill=c[3])
        return t
    T = tile()
    for i in (0, 1):
        for j in (0, 1): f = q.uniform(.9, 1.05); im.paste(T.point(lambda v: min(255, int(v * f))), (i * S, j * S))
    d = ImageDraw.Draw(im); [d.line(p, fill='#6f6456', width=9) for p in ((0, 0, 2 * S, 0), (0, S, 2 * S, S), (0, 0, 0, 2 * S), (S, 0, S, 2 * S))]; im = im.filter(ImageFilter.GaussianBlur(1.6)); p = guarda(im)
    t = NT(k); n = t.n('ShaderNodeTexImage'); n.image = D.images.load(p); t.l(t.map([1 / (2 * lado)] * 3), n.inputs[0]); big = t.noise(t.map(), 2.2, 12, .72, .5); fine = t.noise(t.map(), 38, 8, .7); m = t.n('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = 'MULTIPLY'; m.inputs[0].default_value = .8; t.l(n.outputs[0], m.inputs[6]); t.l(t.ramp(big, [(.32, '#8f8270'), (.55, '#e6dccb'), (.75, '#ffffff')]), m.inputs[7]); m2 = t.n('ShaderNodeMix'); m2.data_type = 'RGBA'; m2.blend_type = 'MULTIPLY'; m2.inputs[0].default_value = .5; t.l(m.outputs[2], m2.inputs[6]); t.l(t.ramp(fine, [(.35, '#a89c8a'), (.6, '#ffffff')]), m2.inputs[7])
    t.l(m2.outputs[2], t.b.inputs['Base Color']); t.l(t.ramp(big, [(.3, .5), (.7, .22)]), t.b.inputs['Roughness']); t.bump(fine, .06, .002); kit3d._m[k] = t.mat; return t.mat
def pisom(z=0, w=10, d=7, y=1, **k): return box((w, d, .04), (0, y, z - .02), mosaico(**k), bev=0)

def puf(loc, r=.36, h=.36, mat=None, seed=1):
    """a beanbag, dented at the top"""
    N, M = 72, 40; v = []; F = []
    P = lambda u: (r * math.sin(math.pi * min(1, .1 + u * .62)) ** .55 * (1 - .28 * u), h * u ** .9)
    for j in range(M + 1):
        u = j / M
        if u < .8: a_, z = P(u / .8)
        else: q = (u - .8) / .2; a0, z0 = P(1); a_, z = a0 * (1 - q), z0 + .035 * math.sin(q * math.pi) - .05 * q
        for i in range(N): a = 6.2832 * i / N; w = 1 + .035 * noise.noise(Vector((math.cos(a) * 2, math.sin(a) * 2, u * 3 + seed))) + .018 * math.cos(a * 6) * math.sin(math.pi * min(1, u)); v.append((math.cos(a) * a_ * w, math.sin(a) * a_ * w, max(0, z + .012 * noise.noise(Vector((math.cos(a) * 3, math.sin(a) * 3, u * 4))) * u)))
    F = [(j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i) for j in range(M) for i in range(N)]; return mesh('puf', v, F, mat, loc, sm=True)
_sheet0 = rd3d.sheet
def sheet(path, w, h, loc, rot=(0, 0, 0), curl=0, **k):
    """rd3d.sheet, lifted so a curled paper never dips under what it lies on"""
    if abs(rot[0]) < 20: loc = (loc[0], loc[1], loc[2] + abs(curl) * .045 + .0004)
    return _sheet0(path, w, h, loc, rot, curl, **k)
def seto(x0, x1, y0, y1, n=9, s=(.6, 1), z=0, seed=1, i='searsia_lucida'):
    b = set(D.objects); scatter(i, n, (x0, x1, y0, y1), (), s, seed)
    for o in set(D.objects) - b:
        if o.name.startswith('sc'): o.location.z += z
_patio0 = patio
def patio(z=-.76, seed=1, y=5, flamb=True, lawn=True):
    _patio0(z, seed, y, flamb, lawn); seto(-9, 9, y + 5, y + 8, 16, (.6, 1.0), z, seed + 1); seto(-7, 7, y + 2.5, y + 5, 9, (.3, .5), z, seed + 2)
