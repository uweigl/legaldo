"""What lives in the 3D walk: people as faceless clay dolls (the Dominican "muñeca sin rostro": nobody's portrait),
animals and what they carry. Each is one smooth body sculpted from rounded shapes over a skeleton; the browser bends it.
Browser axes: x right, y up, z towards the one who looks; metres; everybody faces +z. python vida.py <out.bin> [name …]"""
import sys, math, json, struct
import numpy as np
from skimage.measure import marching_cubes
CLAY, CLOTH, FEATHER, FUR, STRAW, HORN, METAL, WOOD, LEAF = range(9)
OWN, SKIN, TOP, LOW, HAIR, XTRA = range(6)                                            # whose colour: the body's own, or one the browser gives
hx = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255 if isinstance(h, str) else np.asarray(h, float)
V = lambda *a: np.array(a, float)
MODELS = {}
class Body:
    def __init__(s, name, cell=.012, tris=2400, k=.02, sig=.022): s.name, s.cell, s.tris, s.k, s.sig = name, cell, tris, k, sig; s.bones, s.prims, s.paint, s.weigh = [], [], None, None; MODELS[name] = s
    def bone(s, name, at, parent=None): s.bones.append((name, V(*at), -1 if parent is None else s.b(parent))); return s
    def b(s, name): return next(i for i, q in enumerate(s.bones) if q[0] == name)
    # a rounded cone from a to b; flat squeezes it along z (or the axis given)
    def cone(s, bone, a, b, ra, rb, col='#ffffff', slot=OWN, mat=CLAY, k=None, flat=None, ax=2, cut=False): s.prims.append(('c', s.b(bone), V(*a), V(*b), ra, rb, hx(col), slot, mat, s.k if k is None else k, flat, ax, cut)); return s
    def egg(s, bone, c, r, col='#ffffff', slot=OWN, mat=CLAY, k=None, turn=None, cut=False): s.prims.append(('e', s.b(bone), V(*c), V(*r), 0, 0, hx(col), slot, mat, s.k if k is None else k, turn, 0, cut)); return s
    def one(s, q, p):
        if q[0] == 'c':
            a, b, ra, rb = q[2], q[3], q[4], q[5]
            if q[10]: f = V(1, 1, 1); f[q[11]] = 1 / q[10]; m = (a + b) / 2; p = (p - m) * f + m; a = (a - m) * f + m; b = (b - m) * f + m
            d = b - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(p - a - t[:, None] * d, axis=1) - (ra + (rb - ra) * t)
        x = p - q[2]
        if q[10] is not None: x = x @ rot(q[10])
        k0 = np.linalg.norm(x / q[3], axis=1); k1 = np.linalg.norm(x / q[3] ** 2, axis=1); return np.where(k1 > 1e-9, k0 * (k0 - 1) / np.maximum(k1, 1e-9), -q[3].min())
    def field(s, p):
        d = None
        for q in s.prims:
            e = s.one(q, p); k = q[9]
            if q[12]: d = np.maximum(d, -e); continue
            if d is None: d = e
            elif k <= 0: d = np.minimum(d, e)
            else: h = np.maximum(k - np.abs(d - e), 0) / k; d = np.minimum(d, e) - h * h * k * .25
        return d
    def box(s):
        lo, hi = V(9, 9, 9), V(-9, -9, -9)
        for q in s.prims:
            if q[12]: continue
            if q[0] == 'c': r = max(q[4], q[5]); lo = np.minimum(lo, np.minimum(q[2], q[3]) - r); hi = np.maximum(hi, np.maximum(q[2], q[3]) + r)
            else: r = q[3].max() if q[10] is not None else q[3]; lo = np.minimum(lo, q[2] - r); hi = np.maximum(hi, q[2] + r)
        return lo - .03, hi + .03
    def build(s):
        lo, hi = s.box(); c = s.cell; n = np.ceil((hi - lo) / c).astype(int) + 1; g = np.stack(np.meshgrid(*[lo[i] + np.arange(n[i]) * c for i in range(3)], indexing='ij'), -1).reshape(-1, 3)
        f = np.concatenate([s.field(q) for q in np.array_split(g, max(1, len(g) // 200000))]).reshape(n); v, t, _, _ = marching_cubes(f, 0, spacing=(c, c, c)); v = v + lo; t = t[:, ::-1] if s.outward(v, t) < 0 else t
        v, t = thin(v, t, s.tris)
        for _ in range(3): e = s.field(v); v = v - s.grad(v) * e[:, None] * .8                    # back onto the true shape after thinning
        if s.name in TAILOR: v, t = cut(v, t, TAILOR[s.name])
        nn = s.grad(v)
        if s.name in TAILOR:                                                            # the folds of the clothes, in the light rather than in the shape
            e = .003; at = lambda q: folds(s.name, q); g = np.stack([(at(v + V(*(e if i == j else 0 for j in range(3)))) - at(v - V(*(e if i == j else 0 for j in range(3))))) / (2 * e) for i in range(3)], 1); g -= np.sum(g * nn, 1, keepdims=True) * nn; s.lay = nn - g * 1.6; s.lay /= np.linalg.norm(s.lay, axis=1, keepdims=True)
        D = np.stack([s.one(q, v) for q in s.prims if not q[12]], 1); pr = [q for q in s.prims if not q[12]]
        w = np.exp(-np.maximum(D - D.min(1, keepdims=True), 0) / .006); w /= w.sum(1, keepdims=True); hard = D.argmin(1); col = np.zeros((len(v), 3)); slot = np.array([pr[i][7] for i in hard]); mat = np.array([pr[i][8] for i in hard])
        same = np.stack([[(pr[j][7] == sl) for j in range(len(pr))] for sl in slot]); ww = w * same; ww /= ww.sum(1, keepdims=True); col = ww @ np.array([q[6] for q in pr])
        B = np.full((len(v), len(s.bones)), 9.)
        for j, q in enumerate(pr): B[:, q[1]] = np.minimum(B[:, q[1]], D[:, j])
        W = np.exp(-np.maximum(B - B.min(1, keepdims=True), 0) / s.sig); o = np.argsort(-W, 1); a, b = o[:, 0], o[:, min(1, len(s.bones) - 1)]; r = np.arange(len(v)); wa = W[r, a] / (W[r, a] + (W[r, b] if len(s.bones) > 1 else 0)); wa = np.where(wa > .97, 1, wa)
        if s.weigh: a, b, wa = s.weigh(v, a, b, wa)
        ao = np.ones(len(v))
        for h, k in ((.015, .5), (.04, .35), (.09, .3)): ao -= np.clip(1 - s.field(v + nn * h) / h, 0, 1) * k
        if s.paint: col, slot, mat = s.paint(v, nn, col.copy(), slot.copy(), mat.copy())
        d = dict(v=v, n=nn, t=t, c=np.clip(col, 0, 1), ao=np.clip(ao, .12, 1), a=a, b=b, w=wa, slot=slot, mat=mat); return sew(dict(d, lay=s.lay, dip=at(v)), TAILOR[s.name]) if s.name in TAILOR else d
    def outward(s, v, t): q = v[t[:400]]; n = np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]); return np.sum(n * s.grad(q.mean(1)))
    def grad(s, v): e = .002; g = np.stack([s.field(v + V(*(e if i == j else 0 for j in range(3)))) - s.field(v - V(*(e if i == j else 0 for j in range(3)))) for i in range(3)], 1); return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)
OUT = .5                                                                                # the arms are sculpted away from the body, so nothing melts together; the browser lets them hang
def spread(s, w=.172):
    for i, q in enumerate(s.prims):
        n = s.bones[q[1]][0]
        if n[:3] not in ('arm', 'for'): continue
        g = 1 if n[-1] == 'L' else -1; c, d = math.cos(OUT * g), math.sin(OUT * g); o = V(g * w, 1.285, 0); f = lambda p: o + V([c, -d, 0], [d, c, 0], [0, 0, 1]) @ (p - o); q = list(q); q[2] = f(q[2])
        if q[0] == 'c': q[3] = f(q[3])
        else: q[10] = (0, 0, math.degrees(OUT * g))
        s.prims[i] = tuple(q)
    s.bones = [(n, V(*(V(g * w, 1.285, 0) + V([math.cos(OUT * g), -math.sin(OUT * g), 0], [math.sin(OUT * g), math.cos(OUT * g), 0], [0, 0, 1]) @ (p - V(g * w, 1.285, 0)))) if n[:4] == 'fore' and len(s.bones) > 3 else p, k) for n, p, k in s.bones for g in [1 if n[-1] == 'L' else -1]]
# clothes end on a clean line: the body is cut along the seams, and each piece has one colour
TAILOR = dict(hombre=dict(w=.172, sleeve=.235, belt=(.905, .945)), moderna=dict(w=.15, sleeve=.16, belt=(.945, .945)), mujer=dict(w=.15, sleeve=.16, belt=(.97, 1.0), hem=.462), sentada=dict(w=.15, sleeve=.16, belt=(.97, 1.0), hem=.482), dama=dict(w=.15, sleeve=.44, belt=(.97, 1.0), hem=.088))
def along(p, q):
    g = np.where(p[:, 0] > 0, 1., -1.); x, y = p[:, 0] * g - q['w'], p[:, 1] - 1.285; return x * math.sin(OUT + .2) - y * math.cos(OUT + .2), x * math.cos(OUT + .2) + y * math.sin(OUT + .2)   # how far down the arm, how far off its line
def onarm(p, q): d, o = along(p, q); return (d > .06) & (np.abs(o) < .13) & (np.abs(p[:, 0]) > q['w'] + .02) & ((np.abs(p[:, 0]) > .24) | (p[:, 1] > 1.05))
# the neckline goes round the neck and leaves the shoulders covered
def collar(p): return p[:, 1] - np.hypot(p[:, 0], p[:, 2] + .004) * .6 - 1.326
def cut(v, t, q):
    ys = [q['belt'][0], q['belt'][1], .105] + ([q['hem'] + .012] if 'hem' in q else [])
    for f in [lambda p, y=y: (p[:, 1] - y, ~onarm(p, q)) for y in ys] + [lambda p: (collar(p), ~onarm(p, q)), lambda p: (along(p, q)[0] - q['sleeve'], onarm(p, q))]:
        d, ok = f(v); d = np.where(np.abs(d) < 1e-6, 1e-6, d); V2 = list(v); T2 = []; mid = {}
        def m(a, b):
            k = (min(a, b), max(a, b))
            if k not in mid: u = d[a] / (d[a] - d[b]); mid[k] = len(V2); V2.append(v[a] + (v[b] - v[a]) * u)
            return mid[k]
        for a, b, c in t:
            sg = [d[a] > 0, d[b] > 0, d[c] > 0]
            if not (ok[a] and ok[b] and ok[c]) or all(sg) or not any(sg): T2.append((a, b, c)); continue
            while not (sg[0] != sg[1] and sg[0] != sg[2]): a, b, c = b, c, a; sg = sg[1:] + sg[:1]
            p, r = m(a, b), m(a, c); T2 += [(a, p, r), (p, b, c), (p, c, r)]
        v, t = np.array(V2), np.array(T2)
    return v, t
def sew(d, q):
    v, t = d['v'], d['t']; p = v[t].mean(1); arm = onarm(p, q); u = along(p, q)[0]; y = p[:, 1]; n = len(t); lo, hi = q['belt']; hem = q.get('hem')
    sl = np.where(arm, np.where(u < q['sleeve'], TOP, SKIN), np.where(collar(p) > 0, SKIN, np.where(y > hi, TOP, np.where(y > lo, XTRA if hem else OWN, np.where(y > (hem + .012 if hem else .105), LOW, np.where(y > .105, SKIN, OWN))))))
    mt = np.where((sl == TOP) | (sl == LOW) | (sl == XTRA), CLOTH, np.where(sl == OWN, HORN, CLAY)); k = t.ravel(); o = {a: d[a][k] for a in ('v', 'n', 'c', 'ao', 'a', 'b', 'w')}; soft = np.repeat(mt, 3) == CLOTH; o['n'] = np.where(soft[:, None], d['lay'][k], o['n']); o['ao'] = np.clip(o['ao'] * np.where(soft, 1 + d['dip'][k] * 55, 1), .1, 1); fs, fm = np.repeat(sl, 3), np.repeat(mt, 3); x = o['v']; c = np.ones((3 * n, 3))
    c[fs == OWN] = hx('#2b1a10'); f = (fs == LOW) & (hem is not None); c[f] *= (.90 + .12 * np.sin(np.arctan2(x[f, 0], x[f, 2]) * 13))[:, None]
    f = (fs == TOP) & (np.repeat(arm, 3)) & (along(x, q)[0] > q['sleeve'] - .02); c[f] *= .86                               # a hem on the sleeve
    return dict(o, c=np.clip(c, 0, 1), t=np.arange(3 * n).reshape(-1, 3), slot=fs, mat=fm)
def rot(a):
    x, y, z = [math.radians(q) for q in a]; cx, sx, cy, sy, cz, sz = math.cos(x), math.sin(x), math.cos(y), math.sin(y), math.cos(z), math.sin(z)
    return V([1, 0, 0], [0, cx, -sx], [0, sx, cx]) @ V([cy, 0, sy], [0, 1, 0], [-sy, 0, cy]) @ V([cz, -sz, 0], [sz, cz, 0], [0, 0, 1])
def thin(v, t, tris):
    import bpy
    if len(t) <= tris: return v, t
    m = bpy.data.meshes.new('m'); m.from_pydata(v.tolist(), [], t.tolist()); o = bpy.data.objects.new('m', m); bpy.context.scene.collection.objects.link(o); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = tris / len(t); d.use_collapse_triangulate = True
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles(); a = np.array([q.co[:] for q in e.vertices], float); b = np.array([q.vertices[:] for q in e.loop_triangles]); bpy.data.objects.remove(o); return a, b
wave = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
mixc = lambda c, d, k: c * (1 - k[:, None]) + hx(d) * k[:, None]

# ---------- people ----------
def frame(s, girl=False):
    w = .15 if girl else .172
    s.bone('hip', (0, .90, 0)).bone('chest', (0, 1.02, 0), 'hip').bone('head', (0, 1.37, .0), 'chest')
    for n, x in (('L', 1), ('R', -1)): s.bone('arm' + n, (x * w, 1.285, 0), 'chest').bone('fore' + n, (x * (w + .055), 1.02, 0), 'arm' + n)
    for n, x in (('L', 1), ('R', -1)): s.bone('leg' + n, (x * .085, .89, 0), 'hip').bone('shin' + n, (x * .095, .47, .005), 'leg' + n).bone('foot' + n, (x * .10, .085, -.015), 'shin' + n)
    return s
# legs and shoes; under a skirt only what shows below its hem
def lower(s, legs, under=False):
    for n, x in (('L', 1), ('R', -1)):
        h, kn, an = V(x * .085, .89, 0), V(x * .095, .47, .005), V(x * .10, .10, -.012); bare = legs == SKIN; mt = CLAY if bare else CLOTH; c = kn + (an - kn) * .30 + V(0, 0, -.012)
        if not under: s.cone('leg' + n, h, kn, .089, .060 if not bare else .056, slot=legs, mat=mt, k=.03).egg('leg' + n, (x * .096, .474, .010), (.052, .058, .054), slot=legs, mat=mt, k=.04)
        if bare: s.cone('shin' + n, kn, c, .052, .054, slot=legs, mat=mt, k=.03).cone('shin' + n, c, an, .054, .031, slot=legs, mat=mt, k=.03)
        else: s.cone('shin' + n, kn, c, .060, .060, slot=legs, mat=mt, k=.03).cone('shin' + n, c, an, .060, .052, slot=legs, mat=mt, k=.03)
        # a shoe: heel, arch and toe on a flat sole
        s.egg('foot' + n, (x * .102, .052, .000), (.040, .046, .056), '#3a2416', mat=HORN, k=.012).egg('foot' + n, (x * .105, .038, .075), (.044, .034, .080), '#3a2416', mat=HORN, k=.03).egg('foot' + n, (x * .104, -.060, .045), (.10, .066, .20), cut=True)
    return s
def limbs(s, girl=False, sleeve=1.0, legs=LOW):
    w = .15 if girl else .172; a = .042 if girl else .05
    # a head like an egg with a soft jaw, a neck that runs into the shoulders; no face
    s.cone('head', (0, 1.325, -.004), (0, 1.41, .004), .046 if girl else .056, .043 if girl else .050, slot=SKIN).egg('head', (0, 1.520, .002), (.098, .112, .110), slot=SKIN, k=.03).egg('head', (0, 1.462, .030), (.070, .080, .078), slot=SKIN, k=.05)
    for x in (1, -1): s.cone('chest', (x * .035, 1.325, -.012), (x * w * .92, 1.275, -.006), .034, .046 if girl else .056, slot=TOP, mat=CLOTH, k=.05)
    for n, x in (('L', 1), ('R', -1)):
        S, E, H = V(x * w, 1.285, 0), V(x * (w + .055), 1.02, 0), V(x * (w + .075), .80, .02); m = E + (H - E) * .30
        s.egg('arm' + n, (x * (w + .004), 1.272, 0), (a + .014, a + .020, a + .012), slot=TOP, mat=CLOTH, k=.04).cone('arm' + n, S, E, a + .005, a - .009, slot=TOP, mat=CLOTH, k=.03)
        if sleeve > 1: s.cone('fore' + n, E, tuple(E + (H - E) * .72), a - .003, a - .006, slot=TOP, mat=CLOTH, k=.02).cone('fore' + n, E, H, a - .012, .024, slot=SKIN, k=.004)
        else: s.cone('fore' + n, E, m, a - .011, a - .009, slot=SKIN, k=.014).cone('fore' + n, m, H, a - .010, .0225, slot=SKIN, k=.02)
        # a hand: the palm, four fingers a little bent, the thumb in front
        g = .86 if girl else 1; h0 = V(x * (w + .080), .772, .026); s.egg('fore' + n, (x * (w + .081), .762, .030), (.0175 * g, .036, .034 * g), slot=SKIN, k=.022)
        for i in range(4): z = .052 - i * .0165; l = (.050, .058, .054, .042)[i] * g; q0 = V(x * (w + .082), .742, .028 + (z - .028) * g); q1 = q0 + V(x * .004, -l * .55, .002); q2 = q1 + V(-x * .012, -l * .55, .001); s.cone('fore' + n, q0, q1, .0092 * g, .0086 * g, slot=SKIN, k=.006).cone('fore' + n, q1, q2, .0086 * g, .0070 * g, slot=SKIN, k=.004)
        s.cone('fore' + n, (x * (w + .072), .775, .050), (x * (w + .064), .742, .068), .0115 * g, .0100 * g, slot=SKIN, k=.012).cone('fore' + n, (x * (w + .064), .742, .068), (x * (w + .062), .720, .070), .0100 * g, .0078 * g, slot=SKIN, k=.004)
    return lower(s, legs)
# cloth falls in folds: where a joint pinches it, and in long soft lines down from the waist
def folds(name, v):
    x, y, z = v[:, 0], v[:, 1], v[:, 2]; g = np.where(x > 0, 1., -1.); r = lambda c, s: np.exp(-((y - c) / s) ** 2); t = np.arctan2(x, z)
    b = r(.95, .07) * np.sin(y * 120 + np.sin(t * 2 + 1) * 3.0) * .9 + r(1.24, .05) * np.sin((y + np.abs(x) * .8) * 95) * .35 * (z > 0) + r(1.09, .06) * np.sin(y * 85 + x * 30 * g) * .4
    if name in ('hombre', 'moderna'): q = np.abs(x) - .095; b += r(.47, .055) * np.sin(y * 150 + np.abs(q) * 40) * .8 + r(.15, .05) * np.sin(y * 170 + z * 25) * 1.0 + r(.83, .05) * np.sin((y - np.abs(q) * 1.4) * 110) * .8 + r(.65, .12) * np.sin(t * 5 + y * 9) * .3
    elif name in ('mujer', 'sentada'): b += ((y < .93) & (y > .45)) * np.sin(t * 13 + np.sin(y * 7)) * np.clip((.95 - y) / .4, 0, 1) * 2.6
    else: b += ((y < .93) & (y > .08)) * np.sin(t * 13 + np.sin(y * 5)) * np.clip((.95 - y) / .6, 0, 1) * 3.6
    return b * .0022
man = limbs(frame(Body('hombre', .0085, 4300)), sleeve=1)
man.cone('chest', (0, 1.06, 0), (0, 1.24, 0), .148, .168, slot=TOP, mat=CLOTH, flat=.66, k=.04).cone('hip', (0, .93, 0), (0, 1.04, 0), .142, .146, slot=TOP, mat=CLOTH, flat=.70, k=.03).cone('hip', (-.05, .885, 0), (.05, .885, 0), .098, .098, slot=LOW, mat=CLOTH, k=.02)
def dress_man(v, n, c, slot, mat):
    y, x, z = v[:, 1], v[:, 0], v[:, 2]; t = slot == TOP
    c[t & (n[:, 2] > .5) & (np.abs(x) < .010)] *= .72                                      # the front seam, the collar, a belt
    c[t & (y > 1.31)] *= 1.12; be = (y > .905) & (y < .945) & (np.abs(x) < .16) & (t | (slot == LOW)); slot[be] = OWN; c[be] = hx('#2b1a10'); mat[be] = HORN; return c, slot, mat
man.paint = dress_man
def skirted(s, hem, wide, girl=True):
    s.cone('chest', (0, 1.08, 0), (0, 1.235, 0), .118, .138, slot=TOP, mat=CLOTH, flat=.70, k=.04).cone('hip', (0, .99, 0), (0, 1.06, 0), .104, .108, slot=TOP, mat=CLOTH, flat=.76, k=.03).egg('chest', (.055, 1.19, .062), (.055, .05, .05), slot=TOP, mat=CLOTH, k=.05).egg('chest', (-.055, 1.19, .062), (.055, .05, .05), slot=TOP, mat=CLOTH, k=.05)
    s.cone('hip', (0, .97, 0), (0, hem + wide * .45, 0), .105, wide, slot=LOW, mat=CLOTH, flat=.9, k=.02); s.egg('hip', (0, hem - .25, 0), (.6, .25, .6), cut=True); lower(s, SKIN, True)
    def weigh(v, a, b, w):
        i = {q[0]: j for j, q in enumerate(s.bones)}; r = np.hypot(v[:, 0], v[:, 2]); sk = (v[:, 1] < .95) & (v[:, 1] > hem - .01) & ((v[:, 1] > .5) | (r > .13)) & (np.abs(v[:, 0]) < .16 + (wide - .10) * np.clip((.97 - v[:, 1]) / .5, 0, 1))
        hand = np.isin(a, [i[q] for q in ('foreL', 'foreR', 'armL', 'armR')]); sk &= ~hand; side = np.where(v[:, 0] > 0, i['legL'], i['legR']); k = .5 * wave(-v[:, 1], -.92, -.45) * np.clip(np.abs(v[:, 0]) / .09, 0, 1); return np.where(sk, i['hip'], a), np.where(sk, side, b), np.where(sk, 1 - k, w)
    s.weigh = weigh
    def paint(v, n, c, slot, mat):
        l = slot == LOW; an = np.arctan2(v[:, 0], v[:, 2]); c[l] *= (.90 + .12 * np.sin(an[l] * 13))[:, None]                 # folds
        h = l & (v[:, 1] < hem + .05); c[h] *= .8; be = (v[:, 1] > .975) & (v[:, 1] < 1.005) & (np.abs(v[:, 0]) < .13) & (slot == TOP); slot[be] = XTRA; return c, slot, mat
    s.paint = paint; return s
skirted(limbs(frame(Body('mujer', .0085, 4000), True), True, legs=SKIN), .46, .20)
# the same woman on a chair: a narrower skirt that lies over her legs and goes where they go
q = skirted(limbs(frame(Body('sentada', .0085, 3600), True), True, legs=SKIN), .48, .150)
def lap(v, a, b, w, s=q, old=q.weigh):
    i = {z[0]: j for j, z in enumerate(s.bones)}; hand = np.isin(a, [i[z] for z in ('foreL', 'foreR', 'armL', 'armR')]); sk = (v[:, 1] < .97) & (v[:, 1] > .47) & ~hand; side = np.where(v[:, 0] > 0, i['legL'], i['legR']); k = wave(-v[:, 1], -.97, -.80); return np.where(sk, i['hip'], a), np.where(sk, side, b), np.where(sk, 1 - k, w)
q.weigh = lap
# what shows under a hem belongs to the leg alone, never to the hip
def below(s, hem, old):
    def f(v, a, b, w):
        a, b, w = old(v, a, b, w); i = {z[0]: j for j, z in enumerate(s.bones)}; L = v[:, 0] > 0; lo = v[:, 1] <= hem; ft = v[:, 1] < .075
        bad = lo & (np.isin(a, [i['hip'], i['chest']]) | (np.isin(b, [i['hip'], i['chest']]) & (w < 1))); to = np.where(ft, np.where(L, i['footL'], i['footR']), np.where(L, i['shinL'], i['shinR'])); return np.where(bad, to, a), np.where(bad, to, b), np.where(bad, 1., w)
    s.weigh = f
q = MODELS['sentada']; below(q, .470, q.weigh)
q = MODELS['mujer']; below(q, .450, q.weigh)
moderna = skirted(limbs(frame(Body('moderna', .0085, 4300), True), True), .30, .25); del moderna.prims[-12:]; moderna.weigh = None; moderna.cone('hip', (0, .97, 0), (0, 1.06, 0), .118, .108, slot=TOP, mat=CLOTH, flat=.76, k=.03).cone('hip', (-.045, .895, -.008), (.045, .895, -.008), .102, .102, slot=LOW, mat=CLOTH, k=.03); moderna.paint = None
skirted(limbs(frame(Body('dama', .0085, 3800), True), True, 2, legs=SKIN), .085, .30)       # the long skirt of the 1800s
q = MODELS['dama']; below(q, .078, q.weigh)
# what they wear on the head, over the same skeleton
def worn(name, tris=500, cell=.009, k=.015): return Body(name, cell, tris, k).bone('head', (0, 1.37, 0))
worn('pelo').egg('head', (0, 1.535, -.008), (.106, .112, .112), slot=HAIR, mat=FUR).egg('head', (0, 1.47, .085), (.12, .085, .06), cut=True)
b = worn('afro', 700).egg('head', (0, 1.56, -.03), (.165, .155, .15), slot=HAIR, mat=FUR).egg('head', (0, 1.475, .13), (.092, .10, .10), cut=True)
b = worn('mono', 700).egg('head', (0, 1.535, -.010), (.107, .114, .114), slot=HAIR, mat=FUR).egg('head', (0, 1.475, .09), (.115, .085, .06), cut=True).egg('head', (0, 1.60, -.10), (.058, .055, .055), slot=HAIR, mat=FUR, k=.02)
b = worn('trenzas', 900).egg('head', (0, 1.535, -.008), (.107, .113, .113), slot=HAIR, mat=FUR).egg('head', (0, 1.47, .09), (.115, .085, .06), cut=True)
for x in (-1, 1): [b.egg('head', (x * (.115 + .012 * i), 1.52 - .05 * i, -.03), (.026, .032, .026), slot=HAIR, mat=FUR, k=.012) for i in range(4)]; b.egg('head', (x * .152, 1.315, -.03), (.030, .018, .020), slot=XTRA, mat=CLOTH, k=.004)
worn('panuelo', 700).egg('head', (0, 1.54, -.012), (.110, .116, .118), slot=XTRA, mat=CLOTH).egg('head', (0, 1.465, .09), (.12, .085, .06), cut=True).egg('head', (.03, 1.47, -.125), (.05, .028, .03), slot=XTRA, mat=CLOTH, k=.02).egg('head', (-.02, 1.43, -.13), (.022, .06, .015), slot=XTRA, mat=CLOTH, k=.02)
worn('sombrero', 900).egg('head', (0, 1.575, -.004), (.245, .016, .255), '#e3c88b', slot=XTRA, mat=STRAW).cone('head', (0, 1.585, -.004), (0, 1.66, -.004), .112, .085, '#e8cf95', slot=XTRA, mat=STRAW, k=.02).egg('head', (0, 1.755, -.004), (.05, .02, .09), '#e3c88b', cut=True)
MODELS['sombrero'].paint = lambda v, n, c, s, m: (np.where(((v[:, 1] > 1.592) & (v[:, 1] < 1.622))[:, None], hx('#2a1c14'), c), np.where((v[:, 1] > 1.592) & (v[:, 1] < 1.622), OWN, s), np.where((v[:, 1] > 1.592) & (v[:, 1] < 1.622), CLOTH, m))
worn('gorra', 500).egg('head', (0, 1.545, -.004), (.109, .105, .115), slot=XTRA, mat=CLOTH).egg('head', (0, 1.43, 0), (.2, .105, .2), cut=True).egg('head', (0, 1.553, .125), (.082, .010, .075), slot=XTRA, mat=CLOTH, k=.012)
worn('casco', 700).egg('head', (0, 1.555, -.004), (.128, .118, .142), slot=XTRA, mat=HORN).egg('head', (0, 1.435, 0), (.25, .12, .25), cut=True).egg('head', (0, 1.56, .055), (.128, .010, .135), slot=XTRA, mat=HORN, k=.01).cone('head', (0, 1.668, -.09), (0, 1.668, .08), .016, .016, slot=XTRA, mat=HORN, k=.015)
s = worn('canasta', 1500, .011); s.cone('head', (0, 1.655, 0), (0, 1.735, 0), .13, .20, '#b98a4c', mat=STRAW, k=0).egg('head', (0, 1.90, 0), (.4, .125, .4), cut=True)
for i, (r, a, c) in enumerate([(.10, q * 1.05, ('#e0962a', '#c8402a', '#7fa83a', '#e8c13a')[q % 4]) for q in range(6)] + [(0, 0, '#d8742a')]): s.egg('head', (r * math.cos(a), 1.80 + (.03 if r == 0 else 0), r * math.sin(a)), (.055, .05, .055), c, mat=HORN, k=.003)
s = worn('saco', 600, .013); s.bones = [('chest', V(0, 1.02, 0), -1)]; s.cone('chest', (-.20, 1.46, -.13), (.22, 1.47, -.13), .14, .15, '#c9ac78', mat=CLOTH, flat=.85, ax=1).egg('chest', (-.36, 1.45, -.13), (.05, .05, .05), '#c9ac78', mat=CLOTH, k=.04)
# in the hand (right hand at rest: -.254, .735, .03 for him, -.232 for her)
def held(name, bone='foreR', tris=400, cell=.008): return Body(name, cell, tris, .008).bone(bone, (0, 0, 0))
HR = V(-.254, .735, .035)
held('azada').cone('foreR', (-.254, .735, -.45), (-.254, .735, .75), .016, .015, '#9a7448', mat=WOOD).cone('foreR', (-.254, .72, .75), (-.254, .55, .72), .05, .085, '#77716a', mat=METAL, flat=.16)
held('escoba').cone('foreR', (-.254, 1.45, .0), (-.254, .30, .10), .013, .013, '#a9824f', mat=WOOD).cone('foreR', (-.254, .32, .10), (-.254, .07, .13), .03, .11, '#cfa95c', mat=STRAW, flat=.35)
held('martillo').cone('foreR', (-.254, .735, -.03), (-.254, .735, .25), .013, .012, '#a9824f', mat=WOOD).cone('foreR', (-.254, .79, .24), (-.254, .68, .24), .021, .021, '#6d6a68', mat=METAL)
held('farol', tris=700, cell=.006).cone('foreR', (-.254, .46, .035), (-.254, .475, .035), .055, .055, '#2c2622', mat=METAL, k=0).cone('foreR', (-.254, .63, .035), (-.254, .67, .035), .055, .02, '#2c2622', mat=METAL, k=0).cone('foreR', (-.254, .66, .035), (-.254, .74, .035), .006, .006, '#2c2622', mat=METAL)
for x in (-1, 1): [MODELS['farol'].cone('foreR', (-.254 + x * .042, .47, .035 + z * .042), (-.254 + x * .042, .64, .035 + z * .042), .006, .006, '#2c2622', mat=METAL, k=0) for z in (-1, 1)]
s = held('guitarra', 'chest', 1300, .009); s.egg('chest', (.02, 1.03, .20), (.135, .155, .042), '#b5702f', mat=WOOD, k=.01).egg('chest', (-.13, 1.07, .20), (.105, .115, .040), '#b5702f', mat=WOOD, k=.03).cone('chest', (-.20, 1.10, .215), (-.62, 1.22, .215), .024, .020, '#4a2a16', mat=WOOD, k=.004).egg('chest', (-.67, 1.235, .21), (.06, .035, .014), '#4a2a16', mat=WOOD)
s.paint = lambda v, n, c, sl, m: (np.where(((np.hypot(v[:, 0] + .05, v[:, 1] - 1.05) < .040) & (n[:, 2] > .5))[:, None], hx('#1a0f08'), c), sl, m)
Body('mochila', .012, 700, .02).bone('chest', (0, 1.02, 0)).cone('chest', (0, 1.02, -.155), (0, 1.20, -.15), .10, .095, slot=XTRA, mat=CLOTH, flat=.62).cone('chest', (0, 1.03, -.225), (0, 1.09, -.225), .062, .062, '#cccccc', slot=XTRA, mat=CLOTH, flat=.45)

# ---------- animals ----------
def bird(name, cock=False):
    s = Body(name, .007, 2300 if cock else 1900, .03, .018); s.bone('body', (0, .20, 0)).bone('neck', (0, .27, .08), 'body').bone('head', (0, .37, .115), 'neck').bone('wingL', (.075, .27, .05), 'body').bone('wingR', (-.075, .27, .05), 'body').bone('legL', (.038, .16, .005), 'body').bone('legR', (-.038, .16, .005), 'body').bone('tail', (0, .27, -.11), 'body')
    s.egg('body', (0, .225, -.005), (.088, .092, .135), slot=TOP, mat=FEATHER, turn=(-12, 0, 0)).egg('body', (0, .215, .07), (.07, .078, .07), slot=TOP, mat=FEATHER, k=.04)
    s.cone('neck', (0, .26, .085), (0, .355, .115), .056, .030, slot=XTRA, mat=FEATHER, k=.04).egg('head', (0, .382, .125), (.030, .031, .037), slot=XTRA, mat=FEATHER, k=.02)
    s.cone('head', (0, .380, .155), (0, .371, .187), .012, .003, '#d9a441', mat=HORN, k=.004)
    H = .034 if cock else .018
    for i, z in enumerate((.147, .128, .108)): s.egg('head', (0, .408 + H * .3 * (1 - abs(i - 1) * .3), z), (.006, H * (1 - .2 * abs(i - 1)), .013), '#c8231c', mat=CLAY, k=.006)
    for x in (-1, 1):
        s.egg('head', (x * .010, .348 if cock else .355, .150), (.007, .024 if cock else .012, .010), '#c8231c', k=.004).egg('head', (x * .029, .388, .138), (.0055, .0065, .0065), '#120c08', mat=HORN, k=0)
        s.egg('wingL' if x > 0 else 'wingR', (x * .086, .235, -.015), (.020, .058, .105), slot=LOW, mat=FEATHER, turn=(-16, 0, 0), k=.012); g = 'legL' if x > 0 else 'legR'
        s.cone(g, (x * .038, .17, .0), (x * .038, .115, .005), .034, .017, slot=TOP, mat=FEATHER, k=.02).cone(g, (x * .038, .12, .005), (x * .038, .012, .0), .0085, .0075, '#d9a441', mat=HORN, k=.004)
        for a in (-.6, 0, .6): s.cone(g, (x * .038, .010, .0), (x * .038 + .042 * math.sin(a), .007, .042 * math.cos(a)), .0075, .005, '#d9a441', mat=HORN, k=.004)
        s.cone(g, (x * .038, .012, 0), (x * .038, .007, -.024), .007, .004, '#d9a441', mat=HORN, k=.004)
    if cock:
        for i in range(7): a = .35 + i * .22; x = (i % 3 - 1) * .018; pts = [(x * .4, .27 + .02, -.10), (x, .27 + .17 * math.sin(a + .5), -.12 - .08 * math.cos(a)), (x * 1.6, .27 + .20 * math.sin(a), -.16 - .17 * math.cos(a * .8)), (x * 2, .27 + .20 * math.sin(a) - .07, -.20 - .20 * math.cos(a * .8))]; [s.cone('tail', p, q, .017 - .003 * j, .014 - .004 * j, slot=HAIR, mat=FEATHER, k=.004, flat=.5, ax=0) for j, (p, q) in enumerate(zip(pts, pts[1:]))]
    else: s.cone('tail', (0, .26, -.10), (0, .335, -.185), .045, .032, slot=LOW, mat=FEATHER, k=.03, flat=.5, ax=0)
    def paint(v, n, c, slot, mat):
        w = (slot == LOW) | (slot == TOP); c[w] *= (.88 + .2 * np.sin(v[w, 2] * 150 + np.sin(v[w, 1] * 160) * 1.3))[:, None]; return c, slot, mat
    s.paint = paint; return s
bird('gallina'); bird('gallo', True)
s = Body('pollito', .005, 700, .02, .01); s.bone('body', (0, .06, 0)).bone('head', (0, .09, .03), 'body').bone('legL', (.013, .04, 0), 'body').bone('legR', (-.013, .04, 0), 'body')
s.egg('body', (0, .062, -.004), (.034, .035, .045), '#f2cf5b', mat=FEATHER).egg('head', (0, .108, .032), (.025, .025, .026), '#f6d96e', mat=FEATHER).cone('head', (0, .105, .055), (0, .102, .068), .006, .002, '#d98a2b', mat=HORN, k=.002)
for x in (-1, 1): s.egg('head', (x * .021, .112, .043), (.004, .0045, .0045), '#120c08', mat=HORN, k=0).cone('legL' if x > 0 else 'legR', (x * .013, .04, 0), (x * .013, .006, 0), .0045, .004, '#d98a2b', mat=HORN).cone('legL' if x > 0 else 'legR', (x * .013, .006, -.004), (x * .013, .005, .02), .005, .004, '#d98a2b', mat=HORN)
def beast(name, cell, tris, k, body, col, fn): s = Body(name, cell, tris, k, .03); fn(s); return s
def dog(s):
    F = dict(slot=TOP, mat=FUR); s.bone('body', (0, .46, -.16)).bone('chest', (0, .47, .06), 'body').bone('neck', (0, .52, .17), 'chest').bone('head', (0, .64, .25), 'neck').bone('tail', (0, .53, -.29), 'body').bone('tail2', (0, .62, -.40), 'tail').bone('jaw', (0, .625, .275), 'head')
    for n, x in (('L', 1), ('R', -1)): s.bone('arm' + n, (x * .062, .43, .12), 'chest').bone('fore' + n, (x * .062, .25, .10), 'arm' + n).bone('leg' + n, (x * .065, .44, -.22), 'body').bone('shin' + n, (x * .068, .25, -.215), 'leg' + n).bone('foot' + n, (x * .068, .13, -.285), 'shin' + n)
    s.cone('body', (0, .47, -.20), (0, .455, -.02), .083, .080, **F).cone('chest', (0, .455, .0), (0, .455, .115), .088, .098, k=.05, **F).cone('neck', (0, .50, .15), (0, .62, .23), .072, .055, k=.05, **F).egg('head', (0, .665, .255), (.062, .058, .072), **F).cone('head', (0, .652, .29), (0, .640, .385), .040, .026, k=.03, **F).cone('jaw', (0, .622, .29), (0, .616, .365), .022, .016, k=.01, **F).egg('head', (0, .652, .408), (.016, .013, .012), '#120d0b', mat=HORN, k=.003)
    s.cone('tail', (0, .52, -.27), (0, .62, -.39), .030, .021, **F).cone('tail2', (0, .62, -.39), (0, .74, -.37), .021, .011, **F)
    for n, x in (('L', 1), ('R', -1)):
        s.egg('head', (x * .025, .682, .312), (.0085, .0095, .008), '#150d08', mat=HORN, k=0).cone('head', (x * .045, .70, .235), (x * .078, .735, .23), .026, .015, '#c9b6a0', k=.012, flat=.5, **F).cone('head', (x * .078, .735, .23), (x * .098, .69, .25), .017, .009, '#c9b6a0', k=.01, flat=.5, **F)
        s.cone('arm' + n, (x * .060, .42, .115), (x * .062, .25, .10), .050, .031, **F).cone('fore' + n, (x * .062, .25, .10), (x * .062, .045, .105), .029, .021, **F).egg('fore' + n, (x * .062, .025, .122), (.026, .024, .040), k=.015, **F)
        s.cone('leg' + n, (x * .060, .44, -.22), (x * .068, .26, -.20), .070, .036, **F).cone('shin' + n, (x * .068, .26, -.205), (x * .068, .13, -.285), .034, .021, **F).cone('foot' + n, (x * .068, .13, -.285), (x * .068, .04, -.27), .021, .019, **F).egg('foot' + n, (x * .068, .024, -.250), (.025, .023, .039), k=.012, **F)
    def paint(v, n, c, slot, mat):
        w = (slot == TOP) & ((v[:, 1] < .085) | (n[:, 1] < -.35) & (v[:, 1] > .3) | (v[:, 2] > .08) & (np.abs(v[:, 0]) < .045) & (v[:, 1] < .56) & (n[:, 2] > .3) | (np.abs(v[:, 0]) < .014) & (v[:, 2] > .30)); slot[w] = LOW; return c, slot, mat
    s.paint = paint
beast('perro', .0095, 3000, .045, 0, 0, dog)
def cat(s):                                                                                 # sitting, as cats do
    F = dict(slot=TOP, mat=FUR); s.bone('body', (0, .10, -.03)).bone('neck', (0, .27, .045), 'body').bone('head', (0, .32, .06), 'neck').bone('tail', (0, .045, -.12), 'body').bone('tail2', (.13, .03, -.06), 'tail').bone('armR', (-.035, .20, .06), 'body').bone('tail3', (.15, .03, .04), 'tail2')
    s.cone('body', (0, .10, -.045), (0, .245, .035), .092, .052, **F).egg('head', (0, .345, .068), (.053, .047, .048), k=.03, **F).egg('head', (0, .330, .108), (.024, .017, .018), '#ffffff', slot=LOW, mat=FUR, k=.012).egg('head', (0, .339, .126), (.006, .0045, .004), '#a8585a', k=.002)
    for x in (-1, 1):
        s.cone('head', (x * .030, .375, .062), (x * .042, .425, .056), .022, .004, k=.01, flat=.5, **F).egg('head', (x * .021, .352, .110), (.0095, .0105, .006), '#c9d24a', mat=HORN, k=0).egg('head', (x * .0212, .352, .1152), (.0028, .0085, .0028), '#0c0a08', mat=HORN, k=0)
        s.cone('armR' if x < 0 else 'body', (x * .032, .20, .055), (x * .030, .025, .085), .027, .018, k=.02, **F).egg('armR' if x < 0 else 'body', (x * .030, .016, .098), (.020, .016, .026), slot=LOW, mat=FUR, k=.01).egg('body', (x * .068, .065, -.01), (.040, .062, .072), k=.02, **F).egg('body', (x * .075, .016, .050), (.020, .016, .036), slot=LOW, mat=FUR, k=.01)
    s.cone('tail', (0, .045, -.11), (.13, .026, -.075), .022, .019, k=.02, **F).cone('tail2', (.13, .026, -.075), (.155, .024, .04), .019, .017, k=.02, **F).cone('tail3', (.155, .024, .04), (.10, .022, .115), .017, .010, k=.02, **F)
    def paint(v, n, c, slot, mat):
        w = (slot == TOP) & (n[:, 2] > .35) & (np.abs(v[:, 0]) < .035) & (v[:, 1] < .30) & (v[:, 1] > .10); slot[w] = LOW; t = slot == TOP; c[t] *= (.80 + .28 * (np.sin(v[t, 1] * 95 + np.abs(v[t, 0]) * 40 + v[t, 2] * 30) > -.2))[:, None]; return c, slot, mat
    s.paint = paint
beast('gato', .0075, 2200, .03, 0, 0, cat)
def donkey(s):
    F = dict(slot=TOP, mat=FUR); s.bone('body', (0, .92, -.30)).bone('chest', (0, .93, .18), 'body').bone('neck', (0, 1.02, .38), 'chest').bone('head', (0, 1.33, .60), 'neck').bone('tail', (0, .98, -.52), 'body').bone('earL', (.05, 1.42, .57), 'head').bone('earR', (-.05, 1.42, .57), 'head')
    for n, x in (('L', 1), ('R', -1)): s.bone('arm' + n, (x * .11, .80, .30), 'chest').bone('fore' + n, (x * .11, .44, .30), 'arm' + n).bone('leg' + n, (x * .12, .80, -.38), 'body').bone('shin' + n, (x * .12, .47, -.40), 'leg' + n)
    s.cone('body', (0, .90, -.33), (0, .87, .02), .195, .205, **F).cone('chest', (0, .87, .0), (0, .90, .28), .205, .175, **F).cone('neck', (0, .98, .32), (0, 1.30, .54), .125, .085, k=.10, **F).cone('head', (0, 1.36, .56), (0, 1.17, .80), .098, .062, **F).egg('head', (0, 1.145, .825), (.062, .058, .062), slot=LOW, mat=FUR, k=.03).cone('tail', (0, .99, -.50), (0, .62, -.58), .026, .018, **F).cone('tail', (0, .66, -.575), (0, .45, -.57), .030, .034, '#2a2320', mat=FUR)
    for i in range(6): s.egg('neck', (0, 1.08 + i * .062, .28 + i * .042), (.018, .05, .035), '#2a2320', mat=FUR, k=.01)
    for n, x in (('L', 1), ('R', -1)):
        s.egg('head', (x * .078, 1.33, .645), (.014, .018, .018), '#120d0a', mat=HORN, k=0).egg('head', (x * .030, 1.155, .884), (.011, .014, .007), '#1a1412', k=.004).cone('ear' + n, (x * .05, 1.42, .57), (x * .105, 1.66, .545), .032, .016, k=.02, flat=.55, **F)
        s.cone('arm' + n, (x * .10, .82, .28), (x * .11, .46, .30), .098, .052, **F).cone('fore' + n, (x * .11, .46, .30), (x * .11, .10, .30), .046, .036, **F).cone('fore' + n, (x * .11, .085, .31), (x * .11, .035, .325), .045, .052, '#2b2420', mat=HORN, k=.012)
        s.cone('leg' + n, (x * .10, .84, -.36), (x * .12, .48, -.41), .125, .056, **F).cone('shin' + n, (x * .12, .48, -.41), (x * .12, .10, -.40), .048, .036, **F).cone('shin' + n, (x * .12, .085, -.39), (x * .12, .035, -.375), .045, .052, '#2b2420', mat=HORN, k=.012)
    def paint(v, n, c, slot, mat): w = (slot == TOP) & ((n[:, 1] < -.45) & (v[:, 1] > .6) & (v[:, 1] < .95)); slot[w] = LOW; return c, slot, mat
    s.paint = paint
beast('burro', .021, 3200, .08, 0, 0, donkey)
s = Body('arganas', .018, 1500, .02).bone('body', (0, .92, -.30)); s.cone('body', (0, 1.01, -.06), (0, 1.03, -.06), .20, .19, '#8a4a30', slot=XTRA, mat=CLOTH, k=.03)
for x in (-1, 1):
    s.cone('body', (x * .335, .70, -.06), (x * .335, .93, -.06), .125, .165, '#b98a4c', mat=STRAW, k=0)
    for j in range(4): s.egg('body', (x * .335 + .055 * math.cos(j * 1.6), 1.05, -.06 + .085 * math.sin(j * 1.6)), (.055, .075, .055), ('#7fa83a', '#d8a02c', '#5f8f34', '#c8562a')[j], mat=HORN, k=.004)
def flier(name, open_):
    s = Body(name, .0065, 1300 if open_ else 1100, .02, .012); s.bone('body', (0, .10, 0)).bone('head', (0, .135, .075), 'body').bone('wingL', (.028, .115, .02), 'body').bone('wingR', (-.028, .115, .02), 'body').bone('tipL', (.17, .115, .02), 'wingL').bone('tipR', (-.17, .115, .02), 'wingR').bone('legs', (0, .07, 0), 'body')
    s.egg('body', (0, .10, 0), (.043, .045, .085), slot=TOP, mat=FEATHER).cone('body', (0, .11, -.06), (0, .108, -.15), .025, .030, slot=LOW, mat=FEATHER, flat=.28, ax=1).egg('head', (0, .148, .085), (.026, .026, .030), slot=XTRA, mat=FEATHER, k=.03).cone('head', (0, .145, .108), (0, .139, .138), .007, .003, '#d8a23c', mat=HORN, k=.003)
    for x in (-1, 1):
        W, T = ('wingL', 'tipL') if x > 0 else ('wingR', 'tipR'); s.egg('head', (x * .023, .153, .096), (.004, .005, .005), '#120c08', mat=HORN, k=0)
        if open_: s.cone(W, (x * .03, .118, .0), (x * .175, .122, .015), .052, .046, slot=LOW, mat=FEATHER, flat=.16, ax=1, k=.012).cone(T, (x * .175, .122, .015), (x * .34, .118, -.05), .044, .010, slot=HAIR, mat=FEATHER, flat=.16, ax=1, k=.02)
        else: s.egg(W, (x * .040, .112, -.02), (.012, .032, .085), slot=LOW, mat=FEATHER, turn=(-8, 0, 0), k=.006).cone('legs', (x * .016, .07, 0), (x * .016, .008, 0), .005, .004, '#b5533c', mat=HORN).cone('legs', (x * .016, .006, -.008), (x * .016, .005, .022), .005, .004, '#b5533c', mat=HORN)
    return s
flier('ave', False); flier('vuela', True)
def butterfly():
    s = Body('mariposa', .0028, 500, .004, .004); s.bone('body', (0, 0, 0)).bone('wingL', (.002, 0, 0), 'body').bone('wingR', (-.002, 0, 0), 'body'); s.cone('body', (0, 0, -.022), (0, 0, .022), .003, .0035, '#1a120c', mat=FUR)
    for x in (-1, 1): W = 'wingL' if x > 0 else 'wingR'; s.egg(W, (x * .030, 0, .014), (.030, .0028, .022), slot=TOP, mat=FEATHER, k=.004).egg(W, (x * .022, 0, -.016), (.022, .0028, .020), slot=TOP, mat=FEATHER, k=.004)
    s.paint = lambda v, n, c, sl, m: (np.where((np.hypot(np.abs(v[:, 0]) - .030, v[:, 2] - .014) > .0215)[:, None] & (v[:, 2] > .0)[:, None] & (np.abs(v[:, 0]) > .012)[:, None], c * .15, c), sl, m); return s
butterfly()
s = Body('lagarto', .004, 700, .012, .01); s.bone('body', (0, .012, 0)).bone('head', (0, .015, .045), 'body').bone('tail', (0, .010, -.045), 'body').bone('tail2', (0, .008, -.10), 'tail')
s.egg('body', (0, .014, 0), (.014, .011, .05), slot=TOP, mat=HORN).egg('head', (0, .018, .062), (.011, .009, .020), slot=TOP, mat=HORN).cone('tail', (0, .011, -.04), (0, .007, -.10), .010, .006, slot=TOP, mat=HORN).cone('tail2', (0, .007, -.10), (0, .005, -.17), .006, .002, slot=TOP, mat=HORN)
for x in (-1, 1): [s.cone('body', (x * .010, .012, z), (x * .032, .005, z + .012), .005, .0035, slot=TOP, mat=HORN, k=.005) for z in (.026, -.026)]; s.egg('head', (x * .009, .025, .066), (.003, .003, .003), '#0c0a08', mat=HORN, k=0)

for n in ('hombre', 'mujer', 'moderna', 'dama'): spread(MODELS[n], .172 if n == 'hombre' else .15)
for n in ('azada', 'escoba', 'martillo', 'farol'): spread(MODELS[n])

def book(at=(.205, .80, .10), h=.115, d=.08, x=.017):                                    # a real book: two boards and the pages between them
    P, N, C, S2 = [], [], [], []
    for (x0, x1, m, c, sl) in ((-x, -x + .004, 0, '#ffffff', XTRA), (x - .004, x, 0, '#ffffff', XTRA), (-x + .004, x - .004, .006, '#efe6cf', OWN)):
        lo, hi = V(x0, -h + m, -d), V(x1, h - m, d - m)
        for ax in range(3):
            for s in (0, 1):
                u, w = (ax + 1) % 3, (ax + 2) % 3; q = []
                for i, j in ((0, 0), (1, 0), (1, 1), (0, 1)) if s else ((0, 0), (0, 1), (1, 1), (1, 0)): e = V(0, 0, 0); e[ax] = (lo, hi)[s][ax]; e[u] = (lo, hi)[i][u]; e[w] = (lo, hi)[j][w]; q.append(e)
                n = V(0, 0, 0); n[ax] = 1 if s else -1
                back = ax == 2 and s == 0; P += q; N += [n] * 4; C += [hx('#ffffff' if back else c)] * 4; S2 += [XTRA if back else sl] * 4   # the spine is the colour of the boards
    c, s = math.cos(OUT), math.sin(OUT); R = V([c, -s, 0], [s, c, 0], [0, 0, 1]); o = V(.172, 1.285, 0); v = (np.array(P) + V(*at) - o) @ R.T + o; n = len(v); i = np.arange(0, n, 4)[:, None]
    MODELS['libro'] = dict(v=v, n=np.array(N) @ R.T, t=np.concatenate([i + V(0, 1, 2).astype(int), i + V(0, 2, 3).astype(int)]), c=np.array(C), ao=np.ones(n), a=np.zeros(n, int), b=np.zeros(n, int), w=np.ones(n), slot=np.array(S2), mat=np.full(n, CLOTH), bones=[('foreL', V(0, 0, 0), -1)])
book()

# ---------- things that move: made of the kit's flat shapes ----------
def things():
    import kit as K
    def take(name, fn, mat=WOOD, slot=OWN, bones=(('body', (0, 0, 0), -1),), ax=True):
        for a in (K.P, K.N, K.U, K.C, K.L, K.F): a.clear()
        fn(); T = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1); v = T(np.array(K.P, float)); n = T(np.array(K.N, float)); c = np.array(K.C, float)[:, :3] / 255; t = np.array([q for f in K.F for k in range(1, len(f) - 1) for q in (f[0], f[k], f[k + 1])]).reshape(-1, 3); m = np.array([mat] * len(v))
        MODELS[name] = dict(bones=bones, v=v, n=n, t=t, c=c, ao=np.clip(.75 + .25 * n[:, 1], .4, 1), a=np.zeros(len(v), int), b=np.zeros(len(v), int), w=np.ones(len(v)), slot=np.full(len(v), slot), mat=m)
    F = K.FLAT
    def fan(): K.prop('ceiling_fan', (0, 0, 0), 0, scale=1.25, tris=900)
    take('ventilador', fan)
    take('mecedora', lambda: K.prop('Rockingchair_01', (0, 0, 0), 0, .98, tris=1500))
    take('silla', lambda: K.prop('plastic_monobloc_chair_01', (0, 0, 0), 0, .84, tris=700), HORN)
    def swing():
        for x in (-.22, .22): K.pipe([(x, 0, 0), (x, 0, -2.15)], .012, F, '#c9b07a', 10, 5)
        K.box((-.27, -.11, -2.18), (.27, .11, -2.145), F, '#c8302a', 60)
    take('columpio', swing)
    def table():
        K.table((0, 0, 0), .84, .84, .70, '#8a5a34'); r = np.random.default_rng(4); x, y = -.2, -.05
        for i in range(8): a = 90 * (i % 3 == 2); w, h = (.052, .026) if a == 0 else (.026, .052); K.box((x, y, .70), (x + w, y + h, .712), F, '#f1ead6', 120); x += w + .002; y += .026 * (i % 3 == 2)
        for k in range(4):
            for j in range(3): c, s = math.cos(k * math.pi / 2), math.sin(k * math.pi / 2); u, w = -.05 + j * .034, -.33; p = (u * c - w * s, u * s + w * c); K.box((p[0] - .013, p[1] - .013, .70), (p[0] + .013, p[1] + .013, .752), F, '#f1ead6', 120)
    take('domino', table)
    def kite():
        q = [(0, 0, .32), (.24, 0, .06), (0, 0, -.34), (-.24, 0, .06)]
        for s in (1, -1):
            for i, c in enumerate(('#d8322a', '#f0b429', '#2a7fc0', '#3aa05a')): t = [(0, 0, .0), q[i], q[(i + 1) % 4]]; K.quad(t if s > 0 else t[::-1], F, c)
        K.pipe([(0, .004, .32), (0, .004, -.34)], .006, F, '#c9a86a', 0, 5); K.pipe([(-.24, .004, .06), (.24, .004, .06)], .006, F, '#c9a86a', 0, 5)
        for i in range(7): z = -.42 - i * .13; x = .03 * math.sin(i * 1.4); [K.quad(t, F, ('#d8322a', '#f0b429', '#2a7fc0')[i % 3]) for a in ([(x - .05, 0, z + .03), (x, 0, z), (x - .05, 0, z - .03)], [(x + .05, 0, z + .03), (x + .05, 0, z - .03), (x, 0, z)]) for t in (a, a[::-1])]
        K.pipe([(0, 0, -.34), (.03, 0, -.6), (-.02, 0, -.9), (.02, 0, -1.25)], .004, F, '#e8e0cc', 0, 4)
    take('chichigua', kite, CLOTH)
    def boat():
        n = 12; L = 1.7; r = lambda u: .52 * (1 - abs(2 * u - 1) ** 2.6) ** .7; rows = []
        for i in range(n + 1): u = i / n; y = (u - .5) * 2 * L; w = r(u); k = .10 * abs(2 * u - 1) ** 3; rows.append([(-w, y, .42 + k), (-w * .86, y, .16 + k), (-w * .35, y, .02 + k), (0, y, .0 + k), (w * .35, y, .02 + k), (w * .86, y, .16 + k), (w, y, .42 + k)])
        for a, b in zip(rows, rows[1:]):
            for j in range(6): q = [a[j], a[j + 1], b[j + 1], b[j]]; c = '#2f8f95' if j in (0, 5) else '#e6dcc2'; K.quad(q[::-1], F, c, 40); K.quad(q, F, '#a07a4a', 20)
        for y in (-.7, .1, .85): K.box((-.46, y - .1, .30), (.46, y + .1, .33), F, '#b08a58', 40)
        for s in (0, 6): K.pipe([q[s] for q in rows], .02, F, '#c8562a', 60, 6)
    take('yola', boat)
    take('cuerda', lambda: K.pipe([((u - .5) * 2.6, 0, -.95 * math.sin(math.pi * u)) for u in np.linspace(0, 1, 19)], .012, F, '#e8d9a8', 0, 5), CLOTH)
    take('pelota', lambda: K.ball((0, 0, 0), .11), HORN)
    take('canuto', lambda: (K.pipe([(0, 0, 0), (0, 2.6, .0)], lambda u: .016 - .010 * u, F, '#9a7a44', 30, 6)), WOOD)   # a fishing rod
def pack(name, m):
    bones = [(b[0], V(*b[1]) if not isinstance(b[1], np.ndarray) else b[1], b[2]) for b in (m.bones if isinstance(m, Body) else m['bones'])]; d = m.build() if isinstance(m, Body) else m
    v = np.zeros(len(d['v']), dtype=[('p', '<i2', 3), ('a', 'u1'), ('b', 'u1'), ('n', 'i1', 3), ('w', 'u1'), ('c', 'u1', 3), ('o', 'u1'), ('s', 'u1'), ('m', 'u1'), ('_', 'u1', 2)])
    v['p'] = np.round(d['v'] * 8000); v['a'] = d['a']; v['b'] = d['b']; v['n'] = np.round(d['n'] * 127); v['w'] = np.round(d['w'] * 255); v['c'] = np.round(d['c'] * 255); v['o'] = np.round(d['ao'] * 255); v['s'] = d['slot']; v['m'] = d['mat']; assert np.abs(d['v']).max() < 4.09, name
    u, inv = np.unique(v, return_inverse=True); t = inv.ravel()[d['t'].ravel()]; order = np.full(len(u), -1); seq = []
    for i in t:
        if order[i] < 0: order[i] = len(seq); seq.append(i)
    assert len(u) < 65536; print(f'{name:12s} {len(u):6d} corners {len(t) // 3:6d} faces'); return u[seq], order[t].astype('<u2'), [[b[0], [round(float(q), 4) for q in b[1]], b[2]] for b in bones]
if __name__ == '__main__':
    import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); things(); out = sys.argv[1]; only = sys.argv[2:]; vs, ts, info, nv, nt = [], [], {}, 0, 0
    for name, m in MODELS.items():
        if only and name not in only: continue
        v, t, b = pack(name, m); info[name] = dict(v=nv, i=nt, n=len(t), bones=b); vs.append(v.tobytes()); ts.append(t.tobytes()); nv += len(v); nt += len(t)
    bufs = [b''.join(vs), b''.join(ts)]; h = json.dumps(dict(P=8000, stride=20, models=info, sizes=[len(q) for q in bufs])).encode(); h += b' ' * (-len(h) % 4)
    open(out, 'wb').write(struct.pack('<I', len(h)) + h + b''.join(q + b'\0' * (-len(q) % 4) for q in bufs)); print(nv, 'corners', nt // 3, 'faces', os.path.getsize(out) // 1024, 'KB')
