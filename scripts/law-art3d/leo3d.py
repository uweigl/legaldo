# Leo, the Juris mascot, in 3D: the same bird as public/img/mascota-*.svg (glasses, collar, tie, ear tufts), feather by feather.
# Front is -Y; feet on z=0; about 3.4 units tall before `scale`.
import kit3d
from kit3d import *
_m = kit3d._m
import colorsys
def _hx(h): return [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
def _lin(c): return [(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c]

def feather_mat():
    if 'feather' in _m: return _m['feather']
    t = NT('feather'); a = t.n('ShaderNodeVertexColor'); a.layer_name = 'Col'; uv = t.map(space='UV')
    w = t.n('ShaderNodeTexWave', bands_direction='DIAGONAL'); w.inputs['Scale'].default_value = 7; w.inputs['Distortion'].default_value = 1.2; t.l(uv, w.inputs[0])
    m = t.n('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = 'MULTIPLY'; m.inputs[0].default_value = .45; t.l(a.outputs[0], m.inputs[6]); t.l(t.ramp(w.outputs[1], [(.2, '#a89a88'), (.8, '#ffffff')]), m.inputs[7])
    t.l(m.outputs[2], t.b.inputs['Base Color']); t.set(Roughness=.62, Sheen_Weight=.35, Sheen_Roughness=.5, Specular_IOR_Level=.3); t.bump(w.outputs[1], .25, .004); _m['feather'] = t.mat; return t.mat

class Plumage:
    def __init__(s): s.v = []; s.f = []; s.c = []; s.uv = []
    def add(s, p, nrm, d, L, W, col, lift=.18, tip=None, rnd=random):
        nrm = nrm.normalized(); d = (d - nrm * d.dot(nrm)).normalized(); side = d.cross(nrm); j = rnd.uniform(-.13, .13); d = (d + side * j).normalized(); side = d.cross(nrm)
        k = rnd.uniform(.86, 1.12); base = [min(1, x * k) for x in _hx(col)]; tp = [min(1, x * k) for x in _hx(tip or col)]; b = len(s.v); N = 5
        prof = (.35, .8, 1, .92, .62, .16); L *= rnd.uniform(.9, 1.1)
        for i in range(N + 1):
            u = i / N; w = W * prof[i] / 2; h = lift * L * (u - .55 * u * u) + .004
            for sgn in (-1, 0, 1):
                s.v.append(p + d * (L * u) + side * (sgn * w) + nrm * (h + (.14 * w if sgn == 0 else -.1 * w)))
                q = max(0, (u - .62) / .38); shade = 1.12 if sgn == 0 else .93 - .1 * (1 - u)
                s.c.append(_lin([min(1, (x * (1 - q) + y * q) * shade) for x, y in zip(base, tp)]) + [1]); s.uv.append((sgn * .5 + .5, u))
        for i in range(N):
            for j in (0, 1): a = b + i * 3 + j; s.f.append((a, a + 1, a + 4, a + 3))
    def build(s):
        m = D.meshes.new('plumage'); m.from_pydata(s.v, [], s.f); c = m.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        for i, x in enumerate(s.c): c.data[i].color = x
        uv = m.uv_layers.new()
        for lp in m.loops: uv.data[lp.index].uv = s.uv[lp.vertex_index]
        return smooth(obj('plumage', m, feather_mat()))

BR, BD, TAN, CR = '#8a6a3b', '#5a4124', '#b8965e', '#fbeccb'
def leo(loc=(0, 0, 0), scale=.1, turn=0, look=(0, 0), wing=(0, 0), seed=7):
    """turn: degrees around z; look: (right, up) of the eyes, -1..1; wing: degrees each wing is raised (his right, his left)"""
    rnd = random.Random(seed); P = Plumage(); parts = []; V = Vector
    brown = plain('leo-under', '#4a3520', .9)
    def ell(c, r, m, **k): o = ball(1, c, m, r, **k); parts.append(o); return o
    BC, BRr = V((0, 0, 1.17)), V((1.0, .86, .98)); HC, HR = V((0, -.06, 2.36)), V((.92, .82, .87))
    ell(BC, BRr * .985, brown); ell(HC, HR * .985, brown)
    down = V((0, 0, -1))
    # body, from the tail end up so upper rows overlap
    for i in range(24):
        th = math.pi * (.03 + .8 * i / 23) ; z = -math.cos(th); rr = math.sin(th); n = max(6, int(46 * rr))
        for j in range(n):
            a = 2 * math.pi * (j + .5 * (i % 2)) / n + rnd.uniform(-.02, .02); p = BC + V((BRr.x * rr * math.cos(a), BRr.y * rr * math.sin(a), BRr.z * z)); nn = V((rr * math.cos(a) / BRr.x, rr * math.sin(a) / BRr.y, z / BRr.z))
            bel = p.y < 0 and (p.x / .74) ** 2 + ((p.z - 1.12) / .86) ** 2 < 1
            if bel: P.add(p, nn, down, .25, .185, CR, .16, '#e2c58e' if (i + j) % 3 else '#c79f62', rnd)
            else: P.add(p, nn, down, .27, .18, rnd.choice((BR, BR, '#7d5e33', BD)), .17, TAN, rnd)
    # head: feathers run back and down from the beak; around each eye they fan out in a pale disc
    E = [V((-.375, -.72, 2.38)), V((.375, -.72, 2.38))]
    for i in range(30):
        th = math.pi * (.06 + .9 * i / 29); z = -math.cos(th); rr = math.sin(th); n = max(6, int(58 * rr))
        for j in range(n):
            a = 2 * math.pi * (j + .5 * (i % 2)) / n; p = HC + V((HR.x * rr * math.cos(a), HR.y * rr * math.sin(a), HR.z * z)); nn = V((rr * math.cos(a) / HR.x, rr * math.sin(a) / HR.y, z / HR.z))
            e = min(E, key=lambda q: (q - p).length); dist = V((p.x - e.x, 0, p.z - e.z)).length
            if p.y < -.2 and dist < .2: continue
            if p.y < -.1 and dist < .56:
                q = (dist - .2) / .36; P.add(p, nn, (p - e) + V((0, .25, 0)), .19, .1, '#d9bd8a' if q < .45 else '#a98650', .1, '#8a6a3b', rnd)
            else:
                d = V((p.x * .5, .9, -.55 if p.z < 2.75 else -.12)); P.add(p, nn, d if p.y < .3 else down, .19, .125, rnd.choice((BR, '#94734a', '#7d5e33')), .15, TAN if (i + j) % 2 else BD, rnd)
    # ear tufts
    for s in (-1, 1):
        b, t = V((s * .56, -.08, 2.92)), V((s * .82, -.02, 3.52))
        for i in range(9):
            u = i / 9; c = b.lerp(t, u * .82); r = .27 * (1 - u) + .03; n = max(5, int(17 * (1 - u)))
            for j in range(n):
                a = 2 * math.pi * (j + .5 * (i % 2)) / n; nn = V((math.cos(a), math.sin(a) * .7, .1)); front = math.sin(a) < -.2
                P.add(c + V((nn.x * r, nn.y * r * .75, 0)), nn, (t - b) - V((nn.x, nn.y, 0)) * .3, .3, .12, '#6d5230' if front else BR, .06, '#b0905c' if j % 3 == 0 else BD, rnd)
    # wings: a flattened shell at each side with three layers of longer feathers; pivot at the shoulder
    for s, up in ((-1, wing[0]), (1, wing[1])):
        piv = V((s * .86, -.08, 1.78)); ang = math.radians(16 + up); R = lambda q: V((q.x * math.cos(ang) - q.z * -math.sin(ang), q.y, -q.x * math.sin(ang) * 1 + q.z * math.cos(ang)))
        def W(x, y, z): q = V((x, y, z)); return piv + V(((q.x * math.cos(ang) - q.z * math.sin(ang)) * s, q.y, q.x * math.sin(ang) + q.z * math.cos(ang)))
        def Dv(x, y, z): return V(((x * math.cos(ang) - z * math.sin(ang)) * s, y, x * math.sin(ang) + z * math.cos(ang)))
        for layer, (z0, rows, L, Wd, c, tp) in enumerate(((-.62, 3, .62, .2, '#5f4526', '#3f2c16'), (-.28, 4, .4, .19, '#7d5e33', TAN), (.12, 6, .26, .16, BR, TAN))):
            for i in range(rows):
                z = z0 + i * (.12 if layer < 2 else .075) - (0 if layer < 2 else .28); half = .5 * math.sqrt(max(.02, 1 - ((z + .35) / .75) ** 2)); n = 9
                for j in range(n):
                    y = -half + 2 * half * j / (n - 1); bul = .17 * math.sqrt(max(0, 1 - (y / .56) ** 2)); P.add(W(bul + .02 * (2 - layer) * -1 + layer * .035, y, z), Dv(1, y * 1.6, .1), Dv(0, -y * .35, -1), L, Wd, c, .05, tp, rnd)
        o = ball(1, W(.02, 0, -.3), brown, (.13, .46, .55), (0, -s * ang, 0)); parts.append(o)
    # tail
    for j in range(7): P.add(V((-.24 + .08 * j, .72, .55)), V((0, .6, .8)), V(((j - 3) * .1, .75, -.6)), .75, .2, '#6d5230', .02, BD, rnd)
    parts.append(P.build())
    # eyes: white, amber iris with a dark rim, round pupil, wet surface
    for s, e in zip((-1, 1), E):
        t = NT(f'eye{s}'); g = V((look[0] * .34 - s * .06, -1, look[1] * .34)).normalized(); vm = t.n('ShaderNodeVectorMath', operation='DISTANCE'); vm.inputs[1].default_value = g * .25; t.l(t.co.outputs['Object'], vm.inputs[0])
        t.l(t.ramp(vm.outputs['Value'], [(0, '#050404'), (.074, '#070504'), (.082, '#f2b437'), (.118, '#d8871c'), (.138, '#8a4d0c'), (.148, '#3a2208'), (.158, '#fbfaf6')]), t.b.inputs['Base Color']); t.set(Roughness=.08, Coat_Weight=1, Coat_Roughness=.02)
        parts.append(ball(.25, e, t.mat, sub=6))
        # rim, lens, temple
        navy = plain('leo-navy', '#0c2f6e', .16, Coat_Weight=1, Coat_Roughness=.03); f0 = e + V((0, -.23, 0)); tilt = s * .1
        bpy.ops.mesh.primitive_torus_add(location=f0, rotation=(math.pi / 2, 0, tilt), major_radius=.335, minor_radius=.042, major_segments=96, minor_segments=20); o = bpy.context.object; o.data.materials.append(navy); parts.append(smooth(o))
        gl = NT('lens') if 'lens' not in _m else None
        if gl: gl.set(Transmission_Weight=1, Roughness=0, IOR=1.02, Alpha=.12); _m['lens'] = gl.mat
        parts.append(lathe([(0, 0), (.31, 0)], f0, _m['lens'], rot=(math.pi / 2, 0, tilt)))
        tp = box((.05, .75, .07), f0 + V((s * .43, .37, .05)), navy, (0, 0, -s * .16), .02); parts.append(tp); parts.append(box((.14, .05, .08), f0 + V((s * .375, .03, .05)), navy, (0, 0, s * .3), .02))
        # cheek
    bpy.ops.mesh.primitive_torus_add(location=(0, -.955, 2.42), rotation=(0, 0, 0), major_radius=.07, minor_radius=.032); o = bpy.context.object; o.scale = (1, .6, 1); o.rotation_euler = (math.pi / 2, 0, 0); o.data.materials.append(plain('leo-navy', '#0c2f6e')); parts.append(smooth(o))
    # beak: hooked, horn-like
    bk = NT('beak'); bk.l(bk.ramp(bk.noise(bk.map((1, 1, .4)), 9, 6), [(.3, '#d9541a'), (.7, '#f58a3a')]), bk.b.inputs['Base Color']); bk.set(Roughness=.3, Coat_Weight=.4, Subsurface_Weight=.1)
    vs = []; fc = []; n = 24; K = 14
    for i in range(K):
        u = i / (K - 1); r = .205 * (1 - u ** 1.7) + .004; cy = -.84 - .2 * math.sin(u * 2.2); cz = 2.2 - .4 * u
        for j in range(n): a = 2 * math.pi * j / n; vs.append((r * math.cos(a), cy + r * .8 * math.sin(a), cz + r * .35 * (1 - u)))
        if i: fc += [((i - 1) * n + j, (i - 1) * n + (j + 1) % n, i * n + (j + 1) % n, i * n + j) for j in range(n)]
    fc.append(tuple(range(n))); m = D.meshes.new('beak'); m.from_pydata(vs, [], fc); parts.append(smooth(obj('beak', m, bk.mat)))
    # collar band, shirt tips, tie
    cl = NT('cloth-navy'); wv = cl.n('ShaderNodeTexWave', bands_direction='DIAGONAL'); wv.inputs['Scale'].default_value = 60; cl.l(cl.map(), wv.inputs[0]); cl.set(Base_Color=srgb('#12397c'), Roughness=.75, Sheen_Weight=.4); cl.bump(wv.outputs[1], .3, .004)
    c = lathe([(.86, 1.62), (.93, 1.66), (.9, 1.86), (.8, 1.92), (.76, 1.8)], (0, -.02, 0), cl.mat, 96); c.scale = (1, .97, 1); parts.append(c)
    wh = plain('shirt', '#f7f5ef', .8, Sheen_Weight=.3); red = NT('tie'); w2 = red.n('ShaderNodeTexWave', bands_direction='DIAGONAL'); w2.inputs['Scale'].default_value = 5; red.l(red.map(), w2.inputs[0]); red.l(red.ramp(w2.outputs[1], [(.45, '#c1121f'), (.55, '#a00d19')]), red.b.inputs['Base Color']); red.set(Roughness=.38, Sheen_Weight=.5)
    def plate(pts, y, mat, th=.035):
        m = D.meshes.new('p'); m.from_pydata([(x, y(x, z), z) for x, z in pts], [], [tuple(range(len(pts)))]); o = obj('p', m, mat); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = th; bevel(o, .012); parts.append(o)
    sy = lambda x, z: -.93 - .05 * (1.9 - z)
    for s in (-1, 1): plate([(s * .02, 1.87), (s * .32, 1.93), (s * .25, 1.6), (s * .1, 1.72)][::s], sy, wh)
    ty = lambda x, z: -1.0 - .1 * max(0, 1.7 - z) + .15 * abs(x)
    plate([(-.1, 1.84), (.1, 1.84), (.065, 1.67), (-.065, 1.67)], lambda x, z: -1.03, red.mat, .07); plate([(-.06, 1.67), (.06, 1.67), (.15, 1.2), (0, 1.03), (-.15, 1.2)], ty, red.mat, .04)
    # feet
    ft = NT('feet'); vo = ft.n('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 28; ft.l(ft.map(), vo.inputs[0]); ft.set(Base_Color=srgb('#dd8a22'), Roughness=.5); ft.bump(vo.outputs[0], .5, .01); claw = plain('claw', '#1c1612', .25)
    for s in (-1, 1):
        x = s * .3; parts.append(lathe([(.075, 0), (.07, .35)], (x, -.12, .05), ft.mat))
        for a in (-38, 0, 38, 180):
            r = math.radians(a); d = V((math.sin(r), -math.cos(r), 0)); L = .34 if a != 180 else .2
            for q in range(4): parts.append(ball(.075 - .008 * q, V((x, -.14, .062)) + d * (L * q / 3), ft.mat, (1, 1, .8), sub=3))
            parts.append(ball(.05, V((x, -.14, .05)) + d * (L + .08), claw, (.55, 1.5, .6), (.25, 0, r), 3))
    e = D.objects.new('leo', None); bpy.context.scene.collection.objects.link(e)
    for o in parts: o.parent = e
    e.scale = [scale] * 3; e.rotation_euler = (0, 0, math.radians(turn)); e.location = loc; return e

if __name__ == '__main__':
    pass
