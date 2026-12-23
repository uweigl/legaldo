# Dominican pieces: royal palms, plantain, zinc-roofed casitas with persianas, scattering. Front is -Y, metres.
from assets3d import *
from leo3d import leo
def mesh(name, v, f, mat, loc=(0, 0, 0), rot=(0, 0, 0), sm=False):
    m = D.meshes.new(name); m.from_pydata(v, [], f); o = obj(name, m, mat, loc, rot); return smooth(o) if sm else o
def leafmat(name, dark, light, trans=.35):
    if name in kit3d._m: return kit3d._m[name]
    t = NT(name); n = t.noise(t.map(), 3, 4); r = t.ramp(n, [(.3, dark), (.7, light)]); t.l(r, t.b.inputs['Base Color']); t.set(Roughness=.42, Specular_IOR_Level=.5)
    tr = t.n('ShaderNodeBsdfTranslucent'); t.l(r, tr.inputs[0]); mx = t.n('ShaderNodeMixShader'); mx.inputs[0].default_value = trans; out = next(n for n in t.t.nodes if n.type == 'OUTPUT_MATERIAL')
    t.l(t.b.outputs[0], mx.inputs[1]); t.l(tr.outputs[0], mx.inputs[2]); t.l(mx.outputs[0], out.inputs[0]); kit3d._m[name] = t.mat; return t.mat
def frond_mesh(L=3.6, n=70, droop=1.15, rnd=random):
    v = []; f = []
    def P(u): a = .95 - droop * 1.35 * u; return Vector((L * u * (1 - .18 * u), 0, L * (.62 * u - .78 * droop * u * u)))
    for i in range(n):
        u = .1 + .9 * i / n; p = P(u); q = P(min(1, u + .02)); t = (q - p).normalized() if u < .98 else Vector((.6, 0, -.8)); w = .045
        ll = L * .24 * math.sin(math.pi * min(1, .12 + u * .86)) ** .6 * rnd.uniform(.88, 1.08)
        for s in (-1, 1):
            for tw in (0,):
                d = (t * .55 + Vector((0, s, 0)) * .95 + Vector((0, 0, rnd.uniform(-.25, .45)))).normalized(); b = len(v)
                for k in range(5):
                    a = k / 4; c = p + d * (ll * a) + Vector((0, 0, -.5 * ll * a * a)); ww = w * (1 - a) ** .6 * (.55 + a) if k else w * .4; v += [c - t * ww, c + t * ww]
                for k in range(4): x = b + 2 * k; f.append((x, x + 1, x + 3, x + 2))
    for i in range(20):
        p = P(i / 19); r = .035 * (1 - i / 21); b = len(v); v += [p + Vector((0, -r, 0)), p + Vector((0, 0, r)), p + Vector((0, r, 0))]
        if i: f += [(b - 3, b - 2, b + 1, b), (b - 2, b - 1, b + 2, b + 1)]
    m = D.meshes.new('frond'); m.from_pydata(v, [], f); m.materials.append(leafmat('palm', '#1f4716', '#5d8a2c')); return m
def palma(loc, h=9, s=1, seed=1, lean=0):
    """royal palm: pale smooth trunk with a slight belly, green crownshaft, arching fronds"""
    r = random.Random(seed); ms = [frond_mesh(rnd=r, droop=d) for d in (.75, 1.05, 1.35)]; e = D.objects.new('palma', None); bpy.context.scene.collection.objects.link(e)
    t = tex('palm_tree_bark', .9, '1k', tint='#e9e4d8', bump=.4)
    prof = [(.3, 0), (.25, .25)] + [(.19 + .045 * math.sin(math.pi * u) + .006 * (i % 2), .25 + (h - 1.7) * u) for i, u in enumerate([k / 24 for k in range(25)])]
    a = lathe(prof, (0, 0, 0), t, 28); a.parent = e
    c = lathe([(.17, h - 1.5), (.2, h - 1.3), (.15, h - .4), (.09, h)], (0, 0, 0), plain('crown', '#6f8f3c', .45), 28); c.parent = e
    for i in range(17):
        o = D.objects.new('f', ms[0 if i < 4 else 1 if i < 11 else 2]); bpy.context.scene.collection.objects.link(o); o.parent = e; o.location = (0, 0, h - .08 - .02 * i); o.rotation_euler = (r.uniform(-.2, .2), -.55 + .055 * i + r.uniform(-.1, .1), i * 2.4 + r.uniform(-.2, .2)); o.scale = [r.uniform(.85, 1.05)] * 3
    e.location = loc; e.scale = [s] * 3; e.rotation_euler = (0, math.radians(lean), r.uniform(0, 6)); return e
def platano(loc, s=1, seed=1, bunch=False):
    r = random.Random(seed); e = D.objects.new('platano', None); bpy.context.scene.collection.objects.link(e); mt = leafmat('platano', '#2f6420', '#86ac3a', .45)
    lathe([(.13, 0), (.11, .8), (.08, 1.7), (.04, 2.1)], (0, 0, 0), plain('ptrunk', '#8a9550', .5), 20).parent = e
    for i in range(9):
        L = r.uniform(1.5, 2.1); w = .27; a = i * 2.4 + r.uniform(-.3, .3); el = r.uniform(.8, 1.35) - .05 * i; v = []; f = []; N = 26
        for k in range(N):
            u = k / (N - 1); x = L * u * math.cos(el) * (1 + .3 * u); z = L * (u * math.sin(el) - .75 * u * u); ww = w * math.sin(math.pi * min(1, .06 + u * .93)) ** .5 if u > .14 else .02; tear = r.random() < .22 and u > .3
            for q in (-1, -.5, 0, .5, 1): v.append((x + (abs(q) * .05), q * ww * (.55 if tear and abs(q) == 1 else 1), z + .1 * abs(q) * ww * 2 - (.1 * abs(q) if tear else 0)))
            if k: b = (k - 1) * 5; f += [(b + j, b + j + 1, b + j + 6, b + j + 5) for j in range(4)]
        o = mesh('hoja', v, f, mt, (0, 0, 1.75 + .03 * i), (0, 0, a), True); o.parent = e
    e.location = loc; e.scale = [s] * 3; return e
def zinc(w, d, loc, rot, i='corrugated_iron_02', tint='#dfe3e4'):
    """a corrugated sheet, waves run down the slope (local Y)"""
    n = int(w / .019); v = []; f = []
    for a in range(n + 1):
        x = -w / 2 + w * a / n; z = .012 * math.sin(x / .076 * 2 * math.pi); v += [(x, -d / 2, z), (x, 0, z), (x, d / 2, z)]
        if a: b = 3 * a; f += [(b - 3, b, b + 1, b - 2), (b - 2, b + 1, b + 2, b - 1)]
    o = mesh('zinc', v, f, tex(i, 1.6, '2k', tint=tint, bump=.4), loc, rot, True); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .004; return o
def persiana(w, h, loc, mat, rotz=0, open_=35):
    e = D.objects.new('persiana', None); bpy.context.scene.collection.objects.link(e); P = [box((.07, .06, h), (sx * (w / 2 - .035), 0, 0), mat) for sx in (-1, 1)] + [box((w - .14, .056, .07), (0, 0, sz * (h / 2 - .035)), mat) for sz in (-1, 1)] + [box((.05, .066, h - .14), (0, 0, 0), mat)]
    n = int((h - .14) / .062)
    for i in range(n): P.append(box((w - .14, .012, .072), (0, 0, -h / 2 + .1 + i * .062), mat, (math.radians(open_), 0, 0), .002))
    P.append(box((w - .1, .01, h - .1), (0, .05, 0), plain('dark', '#0a0908', .9), bev=0))
    for o in P: o.parent = e
    e.location = loc; e.rotation_euler = (0, 0, rotz); return e
def casita(loc=(0, 0, 0), rot=0, w=6, d=4.5, h=2.7, wall='#7cc3bd', trim='#f1ead8', shut='#e9e2d0', gallery=1.7, roof='#dfe3e4', win=2, door='#c8553d'):
    """wooden house on a plinth, plank walls, gabled zinc roof, front gallery with posts and rail"""
    e = D.objects.new('casita', None); bpy.context.scene.collection.objects.link(e); before = set(D.objects)
    pl = paint('pl' + wall, wall, .6, .55, .8, .2, '#cbbd9f'); tr = paint('tr' + trim, trim, .55, .45, 1, .15, '#a18f70'); sh = paint('sh' + shut, shut, .5, .4, 1.2, .1, '#8d7a58'); dr = paint('dr' + door, door, .5, .4, 1, .12, '#7a5a3a'); cc = tex('concrete_floor_worn_001', 2, '1k')
    G = gallery; box((w + .3, d + G + .3, .35), (0, -G / 2, .175), cc, bev=.02); z0 = .35
    nb = int(h / .15)
    for i in range(nb):
        z = z0 + .075 + i * .15
        for y, L, a in ((-d / 2, w, 0), (d / 2, w, 0)): box((L, .025, .16), (0, y, z), pl, (math.radians(-6 if y < 0 else 6), 0, 0), .003)
        for x in (-w / 2, w / 2): box((.025, d, .16), (x, 0, z), pl, (0, math.radians(6 if x < 0 else -6), 0), .003)
    for x in (-w / 2, w / 2):
        for y in (-d / 2, d / 2): box((.12, .12, h), (x, y, z0 + h / 2), tr)
    pitch = .5; rise = d / 2 * pitch; top = z0 + h
    for x in (-w / 2, w / 2):
        for i in range(int(rise / .15) + 1): zz = .075 + i * .15; L = d * (1 - (zz + .11) / rise); (L > .1) and box((.025, L, .16), (x, 0, top + zz), pl, (0, math.radians(6 if x < 0 else -6), 0), .003)
    ang = math.atan(pitch); sl = (d / 2 + .35) / math.cos(ang)
    for s in (-1, 1): zinc(w + .7, sl, (0, s * (d / 4 + .17), top + rise - (d / 4 + .17) * pitch + .05), (-s * ang * -1 if s > 0 else ang, 0, 0) if False else ((-ang if s > 0 else ang), 0, 0), tint=roof)
    box((w + .72, .22, .02), (0, 0, top + rise + .07), tex('corrugated_iron_02', 1.6, '2k', tint=roof, bump=.4))
    # gallery
    if G:
        ga = math.radians(11); gl = (G + .45) / math.cos(ga); zinc(w + .7, gl, (0, -d / 2 - (G + .45) / 2 + .1, top - .06 - (G + .45) / 2 * math.tan(ga)), (ga, 0, 0), tint=roof); n = 4; yf = -d / 2 - G + .1; ph = h - .1 - G * math.tan(ga)
        for i in range(n):
            x = -w / 2 + .1 + (w - .2) * i / (n - 1); box((.1, .1, ph), (x, yf, z0 + ph / 2), tr)
            for s in (-1, 1): box((.05, .04, .42), (x + s * .15, yf, z0 + ph - .16), tr, (0, math.radians(45 * s), 0))
        box((w, .08, .12), (0, yf, z0 + ph - .02), tr)
        for a, b in ((0, 1), (2, 3)):
            xa, xb = (-w / 2 + .1 + (w - .2) * k / (n - 1) for k in (a, b)); box((xb - xa, .06, .06), ((xa + xb) / 2, yf, z0 + .85), tr); box((xb - xa, .05, .05), ((xa + xb) / 2, yf, z0 + .15), tr); m = int((xb - xa) / .13)
            for k in range(1, m): box((.035, .035, .7), (xa + (xb - xa) * k / m, yf, z0 + .5), tr, bev=.003)
        box((1.3, .35, .18), (0, -d / 2 - G - .3, .09), cc, bev=.02)
    # door and windows
    y = -d / 2 - .03; box((1.12, .07, 2.18), (0, y, z0 + 1.09), tr)
    for s in (-1, 1): persiana(.48, 2, (s * .245, y - .03, z0 + 1.03), dr)
    for i in range(win):
        x = (-1 if i % 2 == 0 else 1) * w * .32; box((1.12, .07, 1.32), (x, y, z0 + 1.45), tr); persiana(1, 1.2, (x, y - .03, z0 + 1.45), sh)
    for o in set(D.objects) - before:
        if o.parent is None: o.parent = e
    e.location = loc; e.rotation_euler = (0, 0, math.radians(rot)); return e
def scatter(i, n, area_, avoid=(), s=(.8, 1.3), seed=3, res='1k'):
    """n copies of a scanned plant in x0,x1,y0,y1, keeping out of avoid boxes"""
    from mathutils import Matrix
    r = random.Random(seed); src = model(i, (0, 0, 0), res=res); bpy.context.view_layer.update(); ms = []
    for o in [o for o in src.children_recursive if o.type == 'MESH']:
        M = o.matrix_world.copy(); bb = [M @ Vector(c) for c in o.bound_box]; cx = sum(p.x for p in bb) / 8; cy = sum(p.y for p in bb) / 8; ms.append((o.data, Matrix.Translation((-cx, -cy, -min(p.z for p in bb))) @ M))
    for o in list(src.children_recursive): o.hide_render = True
    x0, x1, y0, y1 = area_; k = T = 0
    while k < n and T < n * 20:
        T += 1; x, y = r.uniform(x0, x1), r.uniform(y0, y1)
        if any(a <= x <= b and c <= y <= d for a, b, c, d in avoid): continue
        q, M = r.choice(ms); o = D.objects.new('sc', q); bpy.context.scene.collection.objects.link(o); o.matrix_world = Matrix.Translation((x, y, -.01)) @ Matrix.Rotation(r.uniform(0, 6.28), 4, 'Z') @ Matrix.Scale(r.uniform(*s), 4) @ M; k += 1
def ground(mat, size_=(60, 60), y=20, rough=.05):
    n = 60; v = []; f = []
    for i in range(n + 1):
        for j in range(n + 1): x = size_[0] * (i / n - .5); yy = size_[1] * (j / n - .5) + y; v.append((x, yy, rough * noise.noise(Vector((x * .5, yy * .5, 0)))))
    for i in range(n):
        for j in range(n): a = i * (n + 1) + j; f.append((a, a + n + 1, a + n + 2, a + 1))
    return mesh('suelo', v, f, mat, sm=True)
def mountains(y=900, h=170, seed=2, col=('#2c4a2a', '#5f8048'), w=3200, haze='#a9c3d8', far=.45):
    """ridges like the Cordillera Central: eroded, forested, bluer with distance"""
    v = []; f = []; n = 340; m = 70
    for i in range(n + 1):
        for j in range(m + 1):
            x = w * (i / n - .5); q = j / m; p = Vector((x * .0022 + seed * 7, q * 1.6 + seed, 0)); rg = noise.ridged_multi_fractal(p, 1, 2.15, 7, 1, 2) * .42
            z = h * (rg * math.sin(math.pi * min(.5, q * .62)) ** 1.1 * (.55 + .5 * noise.noise(Vector((x * .0012, seed, 0))) + .2)) + h * .05 * noise.noise(p * 9); v.append((x, y + q * w * .28, z - h * .05))
    for i in range(n):
        for j in range(m): a = i * (m + 1) + j; f.append((a, a + m + 1, a + m + 2, a + 1))
    t = NT('monte'); t.l(t.ramp(t.noise(t.map(), .035, 14, .75), [(.35, col[0]), (.65, col[1])]), t.b.inputs['Base Color']); t.set(Roughness=1, Specular_IOR_Level=0); t.bump(t.noise(t.map(), .05, 12, .8), 1, 6)
    em = t.n('ShaderNodeEmission'); em.inputs[0].default_value = srgb(haze); em.inputs[1].default_value = .75; mx = t.n('ShaderNodeMixShader'); mx.inputs[0].default_value = far; out = next(n for n in t.t.nodes if n.type == 'OUTPUT_MATERIAL')
    t.l(t.b.outputs[0], mx.inputs[1]); t.l(em.outputs[0], mx.inputs[2]); t.l(mx.outputs[0], out.inputs[0]); return mesh('monte', v, f, t.mat, sm=True)

def cesped(area_, avoid=(), dens=170, h=.1, seed=4, col=('#3d6a1f', '#8fb04a'), dry=.12):
    """a lawn of real blades (numpy, a handful of meshes): area x0,x1,y0,y1; dens = tufts per square metre near y0, fewer behind"""
    import numpy as np
    R = np.random.default_rng(seed); x0, x1, y0, y1 = area_; n = int((x1 - x0) * (y1 - y0) * dens * .55); X = R.uniform(x0, x1, n); Y = y0 + (y1 - y0) * R.random(n) ** 1.45; keep = np.ones(n, bool)
    for a, b, c, d in avoid: keep &= ~((X > a) & (X < b) & (Y > c) & (Y < d))
    X, Y = X[keep], Y[keep]; B = 9; X = np.repeat(X, B); Y = np.repeat(Y, B); n = len(X); grow = 1 + (Y - y0) * .06
    X = X + R.normal(0, .035, n) * grow; Y = Y + R.normal(0, .035, n) * grow; H = h * R.uniform(.45, 1.3, n) * grow; ang = R.uniform(0, 6.283, n); L = H * R.uniform(.1, .8, n); W = R.uniform(.0022, .0042, n) * grow; group = R.random(n)
    for q, (lo, hi) in enumerate(((0, (1 - dry) * .5), ((1 - dry) * .5, 1 - dry), (1 - dry, 1))):
        i = (group >= lo) & (group < hi); m = int(i.sum()); V = np.zeros((m, 8, 3), np.float32)
        for k in range(4):
            u = k / 3; w = W[i] * (1 - .93 * u); cx = X[i] + np.cos(ang[i]) * L[i] * u * u; cy = Y[i] + np.sin(ang[i]) * L[i] * u * u; z = H[i] * u * (1 - .15 * u)
            for s_ in (0, 1): g = w * (1 if s_ else -1); V[:, 2 * k + s_, 0] = cx - np.sin(ang[i]) * g; V[:, 2 * k + s_, 1] = cy + np.cos(ang[i]) * g; V[:, 2 * k + s_, 2] = z
        F = (np.array([[0, 1, 3, 2], [2, 3, 5, 4], [4, 5, 7, 6]])[None] + (np.arange(m) * 8)[:, None, None]).reshape(-1)
        me = D.meshes.new('grama'); me.vertices.add(m * 8); me.vertices.foreach_set('co', V.reshape(-1)); me.loops.add(len(F)); me.loops.foreach_set('vertex_index', F.astype(np.int32)); me.polygons.add(m * 3); me.polygons.foreach_set('loop_start', np.arange(0, m * 12, 4, dtype=np.int32)); me.update(calc_edges=True)
        obj('grama', me, leafmat('grama%d' % q, col[0] if q < 2 else '#8d8a4a', col[1] if q < 2 else '#cdbf7a', .3))
# ---- words on things, papers, books, rooms
FD = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts')
def font(kind='serif', px=60):
    """serif, serifb (bold), serifi (italic), sans, sansi: the site's own fonts"""
    from PIL import ImageFont
    fs = sorted(f for f in os.listdir(FD) if f.endswith('.ttf')); pick = {'serif': 'caslon.*(400|regular)', 'serifb': 'caslon.*(700|bold)', 'serifi': 'caslon.*ital', 'sans': 'sans(?!.*ital)', 'sansi': 'sans.*ital'}[kind]; import re
    f = next((x for x in fs if re.search(pick, x, re.I)), fs[0]); F = ImageFont.truetype(os.path.join(FD, f), px); 
    if kind == 'sans':
        try: F.set_variation_by_axes([700])
        except Exception: pass
    return F
_n = [0]
def words(w, h, lines, bg='#f4ecd8', ink='#2b2118', frame=None, stain=0, seed=1):
    """a picture with words. lines: (text, y 0-1, font kind, size as part of the height, colour or None, x 0-1 centre). Returns its path"""
    from PIL import Image, ImageDraw, ImageFilter
    im = Image.new('RGB', (w, h), bg); d = ImageDraw.Draw(im); r = random.Random(seed)
    for _ in range(int(stain)):
        x, y, q = r.uniform(0, w), r.uniform(0, h), r.uniform(.03, .2) * w; o = Image.new('L', (w, h), 0); ImageDraw.Draw(o).ellipse((x - q, y - q * .7, x + q, y + q * .7), fill=r.randint(10, 34)); im.paste('#8a6432', mask=o.filter(ImageFilter.GaussianBlur(q * .3)))
    d = ImageDraw.Draw(im)
    if frame: d.rectangle((w * .035, w * .035, w - w * .035, h - w * .035), outline=frame, width=max(2, int(w * .008)))
    for L in lines:
        t, y, k, s = L[:4]; c = L[4] if len(L) > 4 and L[4] else ink; x = L[5] if len(L) > 5 else .5; F = font('serif' if t == '~' else k, max(6, int(s * h))); b = d.textbbox((0, 0), t, font=F)
        if t == '~': [d.line((w * .14, h * (y + i * s * 1.9), w * r.uniform(.72, .88), h * (y + i * s * 1.9)), fill=c, width=max(1, int(h * s * .3))) for i in range(int(L[6]) if len(L) > 6 else 5)]; continue
        if b[2] - b[0] > w * .93: F = font(k, int(s * h * w * .93 / (b[2] - b[0]))); b = d.textbbox((0, 0), t, font=F)
        d.text((x * w - (b[2] + b[0]) / 2, y * h - (b[3] + b[1]) / 2), t, font=F, fill=c)
    _n[0] += 1; p = os.path.join(PH, f'w{os.getpid()}-{_n[0]}.png'); im.save(p); return p
def picmat(path, rough=.8, metal=0, glow=0, bump=.1):
    t = NT('pic' + path); i = t.n('ShaderNodeTexImage'); i.image = D.images.load(path); t.l(t.co.outputs['UV'], i.inputs['Vector']); t.l(i.outputs[0], t.b.inputs['Base Color']); t.set(Roughness=rough, Metallic=metal); t.bump(t.noise(t.map(), 260, 5, .7), bump, .0008)
    if glow: t.l(i.outputs[0], t.b.inputs['Emission Color']); t.set(Emission_Strength=glow)
    return t.mat
def sheet(path, w, h, loc, rot=(0, 0, 0), curl=0, thick=.0006, rough=.85, glow=0, n=24):
    """a flat picture (paper, sign, screen) lying face up; rot x=90 stands it facing -Y; curl lifts its corners"""
    v = []; f = []; uv = []
    for i in range(n + 1):
        for j in range(n + 1):
            a, b = i / n, j / n; z = curl * ((abs(a - .5) * 2) ** 3 * .6 + (abs(b - .5) * 2) ** 3 * .5) * .3 + curl * .04 * math.sin(a * 7 + b * 4); v.append((w * (a - .5), h * (b - .5), z)); uv.append((a, b))
    for i in range(n):
        for j in range(n): k = i * (n + 1) + j; f.append((k, k + n + 1, k + n + 2, k + 1))
    m = D.meshes.new('sheet'); m.from_pydata(v, [], f); u = m.uv_layers.new()
    for l in m.loops: u.data[l.index].uv = uv[l.vertex_index]
    o = smooth(obj('sheet', m, picmat(path, rough, glow=glow), loc, tuple(math.radians(x) for x in rot))); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = thick; q.offset = -1; return o
def sign(text, w, h, loc, rotz=0, bg='#f3ead2', ink='#1d3557', kind='serifb', frame='#b5533c', size_=.5, wood_='#5a3418'):
    """a painted board standing upright, facing -Y; text may be a list of lines"""
    T = [text] if isinstance(text, str) else text; k = len(T); p = words(int(1400), int(1400 * h / w), [(t, (i + .5) / k * .8 + .1, kind, size_ / k ** .9) for i, t in enumerate(T)], bg, ink, frame)
    e = D.objects.new('sign', None); bpy.context.scene.collection.objects.link(e); b = box((w + .02, .03, h + .02), (0, .017, 0), paint('board' + wood_, wood_, .6)); s = sheet(p, w, h, (0, -.0005, 0), (90, 0, 0)); b.parent = e; s.parent = e; e.location = loc; e.rotation_euler = (0, 0, math.radians(rotz)); return e
def book(title, loc, rotz=0, w=.17, h=.24, t=.035, col='#4a0c12', gold='#d9b25c', sub=(), stand=False):
    """a closed bound book lying face up, title gilded on the cover"""
    e = D.objects.new('book', None); bpy.context.scene.collection.objects.link(e); T = [title] if isinstance(title, str) else title
    lines = [(x, .34 + .085 * i, 'serifb', .072) for i, x in enumerate(T)] + [(x, .62 + .06 * i, 'serif', .036) for i, x in enumerate(sub)]
    cv = words(1000, int(1000 * h / w), lines, col, gold, gold); lm = leather('lea' + col, col)
    P = [box((w, h, .004), (0, 0, .002), lm, bev=.0015), box((w, h, .004), (0, 0, t - .002), lm, bev=.0015), sheet(cv, w * .985, h * .985, (0, 0, t + .0003), rough=.42, thick=.0002, n=2)]
    if 'pages' not in kit3d._m:
        g = NT('pages'); q = g.n('ShaderNodeTexWave', bands_direction='Z'); q.inputs['Scale'].default_value = 160; q.inputs['Distortion'].default_value = 1.5; g.l(g.map(), q.inputs[0]); g.l(g.ramp(q.outputs[1], [(.2, '#bfa983'), (.8, '#efe3c8')]), g.b.inputs['Base Color']); g.set(Roughness=.9); kit3d._m['pages'] = g.mat
    P.append(box((w - .01, h - .012, t - .008), (.002, 0, t / 2), kit3d._m['pages'], bev=.001)); s = lathe([(t / 2, -h / 2), (t / 2, h / 2)], (-w / 2 + .002, 0, t / 2), lm, rot=(math.pi / 2, 0, 0)); s.scale = (.35, 1, 1); P.append(s)
    for o in P: o.parent = e
    e.location = loc; e.rotation_euler = (math.radians(90) if stand else 0, 0, math.radians(rotz)); return e
def quill(loc, lean=35, rotz=30, L=.27):
    v = []; f = []; n = 60; r = random.Random(3)
    for s in (-1, 1):
        for i in range(n):
            u = .3 + .7 * i / n; w = .02 * math.sin(math.pi * min(1, (u - .27) * 1.32)) ** .6 * r.uniform(.8, 1.05); b = len(v); z = L * u; k = .02 * u * u; v += [(k, 0, z), (k, 0, z + L * .014), (k + s * w, .003 * s, z + .022), (k + s * w, .003 * s, z + .017)]; f.append((b, b + 1, b + 2, b + 3))
    o = mesh('quill', v, f, leafmat('pluma', '#e9e2d2', '#fffdf6', .3), loc, (math.radians(-lean), 0, math.radians(rotz))); c = lathe([(.0004, 0), (.0022, .02), (.002, .15), (.0008, L)], (0, 0, 0), plain('cañon', '#efe6cf', .35), 12); c.parent = o; return o
def flame(loc, s=1, power=1.6, col=(1, .58, .22)):
    """a burning wick and its light"""
    t = kit3d._m.get('llama')
    if not t: q = NT('llama'); q.set(Base_Color=(0, 0, 0, 1), Emission_Color=(1, .5, .13, 1), Emission_Strength=28); t = kit3d._m['llama'] = q.mat
    o = lathe([(0, 0), (.0042, .005), (.0052, .012), (.0032, .026), (.0008, .038), (0, .041)], loc, t, 16, scale=s); o.visible_shadow = False
    l = D.lights.new('vela', 'POINT'); l.energy = power; l.color = col; l.shadow_soft_size = .012; p = obj('vela', l, loc=(loc[0], loc[1], loc[2] + .02 * s)); return o, p
def cuarto(wall='#7fb8ae', floor='wood_floor_worn', w=5, d=4, h=3, win=((0, 1.5),), wood_='#efe8d8', open_=20, plank=True):
    """a room open to the front: plank or plaster back wall at y=d/2 with louvred windows at (x, z centre); floor tiles by Poly Haven id"""
    box((w, d, .05), (0, 0, -.025), tex(floor, 1.6, '2k'), bev=0); wl = paint('muro' + wall, wall, .7, .5, .8, .2, '#cdbf9e'); y = d / 2
    xs = sorted(win); ww, wh = .95, 1.2; cuts = [(-w / 2, None)]
    n = int(h / .16)
    for i in range(n):
        z = .08 + i * .16; seg = [(-w / 2, w / 2)]
        for (x, zc) in xs:
            if abs(z - zc) < wh / 2 + .02: seg = [q for a, b in seg for q in ((a, min(b, x - ww / 2)), (max(a, x + ww / 2), b)) if q[1] - q[0] > .02]
        for a, b in seg: box((b - a, .03, .156 if plank else .165), ((a + b) / 2, y, z), wl, bev=.004 if plank else 0)
    for s in (-1, 1): box((.03, d, h), (s * w / 2, 0, h / 2), wl, bev=0)
    wd = paint('marco' + wood_, wood_, .5, .4, 1, .12, '#9a7f58')
    for (x, zc) in xs:
        for s in (-1, 1): box((.08, .1, wh + .16), (x + s * (ww / 2 + .02), y - .02, zc), wd); box((ww + .22, .106, .084), (x, y - .021, zc + s * (wh / 2 + .02)), wd)
        m = int((wh - .1) / .085)
        for i in range(m): box((ww - .02, .012, .085), (x, y, zc - wh / 2 + .08 + i * .085), wd, (math.radians(open_), 0, 0), .002)
def vela(loc, h=.16, wax=.07, lit=True, power=3.2):
    """a turned brass candlestick (h) with a wax candle (wax tall), lit; returns (parts, light)"""
    br = plain('latón', '#b98a3a', .24, 1); a = lathe([(0, 0), (.05, 0), (.052, .006), (.03, .016), (.012, .026), (.0145, .04), (.009, .055), (.009, h * .62), (.015, h * .7), (.009, h * .78), (.02, h * .93), (.022, h), (.012, h)], loc, br, 48)
    wx = kit3d._m.get('cera') or plain('cera', '#f0e4c4', .4, Subsurface_Weight=.6); r = random.Random(4); b = lathe([(.0105, 0), (.0108, wax * .9), (.0095, wax), (.004, wax - .002), (0, wax - .003)], (loc[0], loc[1], loc[2] + h - .004), wx, 32)
    for i in range(5): t = r.uniform(0, 6.28); ball(.0032, (loc[0] + .0105 * math.cos(t), loc[1] + .0105 * math.sin(t), loc[2] + h + wax * r.uniform(.3, .8)), wx, (1, 1, r.uniform(2, 5)), sub=2)
    lathe([(.0007, 0), (.0007, .008)], (loc[0], loc[1], loc[2] + h + wax - .008), plain('mecha', '#120c08', .9), 6)
    return (a, b), (flame((loc[0], loc[1], loc[2] + h + wax - .003), 1, power)[1] if lit else None)
def debajo(dz, fn, *a, **k):
    """builds fn(...) and lowers it by dz: a room or ground under a table whose top is z=0, e.g. debajo(.76, cuarto, '#b9a67e')"""
    old = set(bpy.data.objects); r = fn(*a, **k)
    for o in set(bpy.data.objects) - old:
        if not o.parent: o.location.z -= dz
    return r
