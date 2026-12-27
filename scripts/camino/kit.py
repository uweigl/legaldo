"""The shared kit of the 3D walk: shapes in numbers, scanned objects, then Blender packs them and bakes three lights
(open sky, sun or moon, lamps) into one small picture. Metres; the walk goes from y=0 forward; x<0 is the left side.
A scene file sets its materials, builds, names its stops and calls run(). See calle.py (1844) for the pattern."""
import sys, os, math, json, struct, random
import numpy as np
rnd = random.Random(1844); HERE = os.path.dirname(os.path.abspath(__file__))
COB, STONE, PLAS, WOOD, TILE, EARTH, BARK, FLAT = range(8); GLOW = 9
SC = {COB: 2.0, STONE: 2.2, PLAS: 2.6, WOOD: 1.5, TILE: 1.2, EARTH: 3.0, BARK: 1.0, FLAT: 1.0}     # metres one picture covers
P, N, U, C, L, F = [], [], [], [], [], []
# what a scene may change: the picture behind each role (name, metres it covers, relief, wet), the light, how fine far things are
MATS = [['cob', 2.0, 3.2, 1], ['stone', 2.2, 2.4, 0], ['plas', 2.6, 1.1, 0], ['wood', 1.5, 2.4, 0], ['tile', 1.2, 2.4, 0], ['earth', 3.0, 2.4, 0], ['bark', 1.0, 2.4, 0]]
ST = dict(sun=(-.52, -.38, -.70), soft=1.2, sky=1.0, roofs=True, water=None, door=None, back=None, floor=[], bounce=3)
STOPS, SHEETS, palms, plants = [], [], [], []   # plants: (name, place, size, turn, tint), drawn from flora.bin
FAR = [lambda p, lay: .05 if lay == EARTH else .3 if p[:, 1].min() > 53 or abs(p[:, 0]).min() > 14 or p[:, 1].max() < -2 or p[:, 1].min() > 40 and lay == EARTH else .5 if p[:, 2].min() > 3.2 or p[:, 0].max() < -4.2 else 1.0]
def mats(**kw):
    for k, v in kw.items(): i = ('ground', 'stone', 'plas', 'wood', 'tile', 'earth', 'bark').index(k); MATS[i] = [v[0], v[1], v[2] if len(v) > 2 else 2.0, v[3] if len(v) > 3 else 0]; SC[i] = v[1]
def stop(s, x, thing=None, perch=None, look=.42): STOPS.append(dict(s=s, x=x, thing=thing, perch=perch, look=look))
def sheet(n, at, w, h, face='up', turn=0, own=0): SHEETS.append(dict(n=n, at=at, w=w, h=h, face=face, turn=turn, own=own))   # a drawn paper; face: up, or the side it looks to (e w s n)
def hx(h): return [int(h[i:i + 2], 16) for i in (1, 3, 5)]
def unit(v): v = np.asarray(v, float); return v / max(1e-9, np.linalg.norm(v))
def tri_uv(p, n, lay, turn=False):
    a = np.abs(n); s = SC.get(lay, 1.0)
    turn = turn != (lay == WOOD)
    u = (p[1], p[2]) if a[0] >= a[1] and a[0] >= a[2] else (p[0], p[2]) if a[1] >= a[2] else (p[0], p[1])
    return (u[1] / s, u[0] / s) if turn else (u[0] / s, u[1] / s)
def quad(ps, lay, col='#ffffff', gloss=0, turn=False, uv=None, ns=None):
    ps = [np.asarray(p, float) for p in ps]; n = unit(np.cross(ps[1] - ps[0], ps[-1] - ps[0])); b = len(P); col = hx(col) if isinstance(col, str) else col
    for i, p in enumerate(ps): P.append(p); N.append(n if ns is None else ns[i]); U.append(tri_uv(p, n, lay, turn) if uv is None else uv[i]); C.append(list(col) + [gloss]); L.append(lay)
    F.append([b + i for i in range(len(ps))])
def box(lo, hi, lay, col='#ffffff', gloss=0, turn=False, skip=''):
    (x0, y0, z0), (x1, y1, z1) = lo, hi
    f = dict(b=[(x0,y0,z0),(x0,y1,z0),(x1,y1,z0),(x1,y0,z0)], t=[(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)], s=[(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)], n=[(x1,y1,z0),(x0,y1,z0),(x0,y1,z1),(x1,y1,z1)], w=[(x0,y1,z0),(x0,y0,z0),(x0,y0,z1),(x0,y1,z1)], e=[(x1,y0,z0),(x1,y1,z0),(x1,y1,z1),(x1,y0,z1)])
    BOX.append((len(F), min(x1 - x0, y1 - y0, z1 - z0)))
    for k, q in f.items():
        if k not in skip: quad(q, lay, col, gloss, turn)
    BOX[-1] += (len(F),)
BOX, PROP = [], []   # every box and every scanned thing as it was made: those a visitor comes close to are made finer at the end
def pipe(path, r, lay, col, gloss=0, k=8, caps=False):
    path = [np.asarray(p, float) for p in path]; rings = []; n = len(path); ln = 0
    for i, p in enumerate(path):
        d = unit(path[min(n - 1, i + 1)] - path[max(0, i - 1)]); a = np.cross(d, (0, 0, 1)); a = unit(a) if np.linalg.norm(a) > .05 else np.array([1., 0, 0]); b = np.cross(a, d); R = r(i / max(1, n - 1)) if callable(r) else r
        ln += np.linalg.norm(p - path[i - 1]) if i else 0; rings.append([(p + (a * math.cos(q) + b * math.sin(q)) * R, a * math.cos(q) + b * math.sin(q), (j / k * 2, ln / SC.get(lay, 1))) for j, q in enumerate(np.arange(k + 1) * 2 * math.pi / k)])
    for i in range(n - 1):
        for j in range(k): q = [rings[i][j], rings[i + 1][j], rings[i + 1][j + 1], rings[i][j + 1]]; quad([x[0] for x in q], lay, col, gloss, uv=[x[2] for x in q], ns=[x[1] for x in q])
    if caps: quad([x[0] for x in rings[-1][:-1]], lay, col, gloss)
def lathe(o, prof, lay, col, gloss=0, k=20, smooth=False):
    o = np.asarray(o, float); pr = [np.array(q, float) for q in prof]
    if smooth:                                                                       # a round body: the light runs over its rings too
        ms = [unit([pr[i + 1][1] - pr[i][1], pr[i][0] - pr[i + 1][0]]) for i in range(len(pr) - 1)]; mv = [unit(ms[max(0, i - 1)] + ms[min(len(ms) - 1, i)]) for i in range(len(pr))]; s = SC.get(lay, 1)
        for i in range(len(pr) - 1):
            for j in range(k):
                a, b = 2 * math.pi * j / k, 2 * math.pi * (j + 1) / k; pt = lambda i, t: o + np.array([pr[i][0] * math.cos(t), pr[i][0] * math.sin(t), pr[i][1]]); nn = lambda i, t: np.array([mv[i][0] * math.cos(t), mv[i][0] * math.sin(t), mv[i][1]]); R = max(pr[i][0], .1)
                quad([pt(i, a), pt(i, b), pt(i + 1, b), pt(i + 1, a)], lay, col, gloss, uv=[(a * R / s, pr[i][1] / s), (b * R / s, pr[i][1] / s), (b * R / s, pr[i + 1][1] / s), (a * R / s, pr[i + 1][1] / s)], ns=[nn(i, a), nn(i, b), nn(i + 1, b), nn(i + 1, a)])
        return
    for i in range(len(pr) - 1):
        d = pr[i + 1] - pr[i]; m = unit([d[1], -d[0]])
        for j in range(k):
            a, b = 2 * math.pi * j / k, 2 * math.pi * (j + 1) / k; at = lambda q, t: o + np.array([q[0] * math.cos(t), q[0] * math.sin(t), q[1]]); nn = lambda t: np.array([m[0] * math.cos(t), m[0] * math.sin(t), m[1]]); s = SC.get(lay, 1); R = max(pr[i][0], .1)
            quad([at(pr[i], a), at(pr[i], b), at(pr[i + 1], b), at(pr[i + 1], a)], lay, col, gloss, uv=[(a * R / s, pr[i][1] / s), (b * R / s, pr[i][1] / s), (b * R / s, pr[i + 1][1] / s), (a * R / s, pr[i + 1][1] / s)], ns=[nn(a), nn(b), nn(b), nn(a)]) if lay != WOOD else quad([at(pr[i], a), at(pr[i], b), at(pr[i + 1], b), at(pr[i + 1], a)], lay, col, gloss, uv=[(pr[i][1] / s, a * R / s), (pr[i][1] / s, b * R / s), (pr[i + 1][1] / s, b * R / s), (pr[i + 1][1] / s, a * R / s)], ns=[nn(a), nn(b), nn(b), nn(a)])
lamps = []            # (place, power, radius)
glows = []            # flames the browser draws: place, size, which lamp group
X = 3.75              # the house fronts
def planks(side, x, y0, y1, z0, z1, col, n=None, thick=.05, gloss=40, arch=0):
    """a door leaf of upright boards, on the plane x, facing the street"""
    n = n or max(3, round((y1 - y0) / .17)); w = (y1 - y0) / n; s = -side
    for i in range(n):
        a, b = y0 + i * w + .005, y0 + (i + 1) * w - .005; t = thick * rnd.uniform(.85, 1.1); k = rnd.uniform(.82, 1.1); c = [min(255, int(q * k)) for q in hx(col)]; top = z1
        if arch: m = ((a + b) / 2 - (y0 + y1) / 2) / ((y1 - y0) / 2) if arch == 1 else 0; top = z1
        lo, hi = sorted((x, x + s * t)); box((lo, a, z0), (hi, b, top), WOOD, c, gloss, True, 'b')
def front(side, y0, y1, h, lay, tint, holes, base=.55, cornice=True):
    """a house front with its openings: (kind, centre, width, height, sill); returns nothing, draws walls, reveals, joinery"""
    x = side * X; s = -side; D = .34
    def wall(a, b, z0, z1, l=lay, c=tint, off=0):
        if b - a < 1e-3 or z1 - z0 < 1e-3: return
        xx = x + s * off; q = [(xx, a, z0), (xx, b, z0), (xx, b, z1), (xx, a, z1)]; quad(q if s > 0 else q[::-1], l, c)
    y = y0
    for kind, yc, w, hh, sill in sorted(holes, key=lambda q: q[1]):
        a, b = yc - w / 2, yc + w / 2; arch = kind in ('arch', 'open'); top = sill + hh; wall(y, a, 0, h); wall(a, b, 0, sill)
        if arch:
            K = 12; r = w / 2; sp = top - r; pts = [(yc - r * math.cos(math.pi * i / K), sp + r * math.sin(math.pi * i / K)) for i in range(K + 1)]
            for i0 in (0, *range(3, 9), 9):                                        # the wall above the arch; its ends in one wide piece, a thin one takes no light
                c = pts[i0:i0 + (4 if i0 in (0, 9) else 2)]; q = [(x, c[0][0], h), *[(x, yy, zz) for yy, zz in c], (x, c[-1][0], h)]; q = q if i0 != 9 else q[-1:] + q[:-1]; quad(q if s > 0 else q[:1] + q[:0:-1], lay, tint)
            for (ya, za), (yb, zb) in zip(pts, pts[1:]):
                q = [(x, ya, za), (x - s * D, ya, za), (x - s * D, yb, zb), (x, yb, zb)]; quad(q if s > 0 else q[::-1], STONE, '#d8c8a8')
                # dressed stones round the arch
                o = 1.0 + .24 / r; m = lambda yy, zz: (yc + (yy - yc) * o, sp + (zz - sp) * o); (yc1, zc1), (yc2, zc2) = m(ya, za), m(yb, zb); xx = x + s * .045
                q = [(xx, ya, za), (xx, yb, zb), (xx, yc2, zc2), (xx, yc1, zc1)]; quad(q if s > 0 else q[::-1], STONE, '#efe0c0'); q = [(xx, yc1, zc1), (xx, yc2, zc2), (x, yc2, zc2), (x, yc1, zc1)]; quad(q if s > 0 else q[::-1], STONE, '#d8c8a8')
        else: wall(a, b, top, h); sp = top; q = [(x, a, top), (x - s * D, a, top), (x - s * D, b, top), (x, b, top)]; quad(q if s > 0 else q[::-1], lay, tint)
        for yy, k in ((a, 1), (b, -1)):
            q = [(x, yy, sill), (x - s * D, yy, sill), (x - s * D, yy, sp), (x, yy, sp)]; quad(q if s * k > 0 else q[::-1], lay if not arch else STONE, tint if not arch else '#d8c8a8')
        if arch or kind == 'door':
            for yy in (a - .22, b): lo, hi = sorted((x, x + s * .045)); box((lo, yy, 0), (hi, yy + .22, sp), STONE, '#efe0c0', skip='bsn'); nz = max(2, round(sp / .3)); [box((lo, yy, sp * k / nz), (hi, yy + .22, sp * (k + 1) / nz), STONE, '#efe0c0', skip='btwe') for k in range(nz)]
        if sill: lo, hi = sorted((x - s * D, x + s * .13)); box((lo, a - .1, sill - .09), (hi, b + .1, sill), STONE, '#e6d6b4')
        xb = x - s * D
        if kind in ('door', 'arch'):
            q = [(xb, a, .012), (xb, b, .012), (x, b, .012), (x, a, .012)]; quad(q[::-1] if s > 0 else q, STONE, '#d8c8a8')           # the threshold, and the dark behind the leaves
            q = [(xb - s * .01, a, 0), (xb - s * .01, b, 0), (xb - s * .01, b, sp), (xb - s * .01, a, sp)]; quad(q if s > 0 else q[::-1], FLAT, '#0c0b0c')
            col = {'arch': '#a87a52', 'door': rnd.choice(['#8d6440', '#6f7f6a', '#6d7c86', '#8a5a3c'])}[kind]
            for a2, b2 in ((a, yc - .01), (yc + .01, b)): planks(side, xb, a2, b2, .02, top, col)
            for z in (.35, 1.15, 1.95):
                if z < sp: lo, hi = sorted((xb + s * .05, xb + s * .095)); [box((lo, a2 + .03, z), (hi, b2 - .03, z + .13), WOOD, col, 40, False) for a2, b2 in ((a, yc - .02), (yc + .02, b))]
            for z in np.arange(.41, sp, .8):
                for i in range(int(w / .17)): yy = a + .085 + i * .17; None
        if kind in ('win', 'lit', 'open'):
            if kind != 'open': q = [(xb, a, sill), (xb, b, sill), (xb, b, top), (xb, a, top)]; quad(q if s > 0 else q[::-1], GLOW if kind == 'lit' else FLAT, '#ffb45e' if kind == 'lit' else '#0c0b0c')
            if kind in ('win', 'lit'):                                              # turned wooden bars, as in the old town
                for i in range(1, int(w / .15)): yy = a + i * w / int(w / .15); pipe([(x + s * .05, yy, sill), (x + s * .05, yy, top)], .017, WOOD, '#6b4a30', 30, 6)
                for z in (sill + hh * .33, sill + hh * .67): lo, hi = sorted((x + s * .03, x + s * .07)); box((lo, a, z - .025), (hi, b, z + .025), WOOD, '#6b4a30', 30)
                if kind == 'lit': lamps.append(((x + s * .25, yc, sill + hh * .6), 7, .35))
        y = b
    wall(y, y1, 0, h); lo, hi = sorted((x, x + s * .06)); yy = y0
    for kind, yc, w, hh, sill in sorted(holes, key=lambda q: q[1]) + [('end', y1 + .22, 0, 0, 0)]:
        e = yc - w / 2 - (.22 if kind in ('door', 'arch', 'open') else 0) if sill < .4 else None
        if e is None: continue
        if e > yy: box((lo, yy, 0), (hi, min(e, y1), base), STONE, '#cdbb98', skip='b')
        yy = yc + w / 2 + .22
    if cornice:
        lo, hi = sorted((x - s * .05, x + s * .12)); box((lo, y0, h - .16), (hi, y1, h), PLAS, '#e9ddc4')
def roof(side, y0, y1, h, rise=1.35, deep=3.6):
    """rows of half-round clay tiles, their open ends over the street"""
    s = -side; x0 = side * X + s * .42; ax = side; w = .235; n = int((y1 - y0 + .2) / w)
    q = [(x0, y0 - .1, h - .02), (x0, y1 + .1, h - .02), (x0 + ax * deep, y1 + .1, h + rise), (x0 + ax * deep, y0 - .1, h + rise)]; quad(q if ax > 0 else q[::-1], TILE, '#6d4535')
    q = [(x0, y0 - .1, h - .05), (x0, y1 + .1, h - .05), (side * X, y1 + .1, h - .02), (side * X, y0 - .1, h - .02)]; quad(q[::-1] if ax > 0 else q, WOOD, '#5b412c')
    for i in range(n):
        yc = y0 - .1 + (i + .5) * w; k = rnd.uniform(.78, 1.12); c = [min(255, int(v * k)) for v in hx(rnd.choice(['#c47a55', '#b86c48', '#cf8c64', '#a8603f']))]; K = 5; R = .105; M = 6
        for m in range(M):
            u0, u1 = m / M, (m + 1.12) / M; r0, r1 = R * 1.06, R * .92; jz = rnd.uniform(0, .012)
            def at(u, r, a): return (x0 + ax * deep * u, yc - r * math.cos(a), h + rise * u + r * math.sin(a) + jz + (.018 if u == u0 else 0)), (0, -math.cos(a), math.sin(a))
            for j in range(K):
                a, b = math.pi * j / K, math.pi * (j + 1) / K; v = [at(u0, r0, a), at(u0, r0, b), at(min(1, u1), r1, b), at(min(1, u1), r1, a)]; v = v if ax < 0 else v[::-1]
                quad([q[0] for q in v], TILE, c, ns=[unit(np.array(q[1]) + (0, 0, .2)) for q in v], uv=[(q[0][1] / 1.2, q[0][0] / 1.2) for q in v])
            if m == 0:
                pts = [at(u0, r0, math.pi * j / K)[0] for j in range(K + 1)]; quad(pts if ax > 0 else pts[::-1], FLAT, '#241711')
def lantern(p, side=0, group=0, power=26, s=1.0):
    """a tin lantern with glass on four sides; side: hangs from an iron arm on that wall"""
    x, y, z = p; w = .085 * s; h = .24 * s; iron = '#26221f'
    for sx in (-1, 1):
        for sy in (-1, 1): box((x + sx * w - .007, y + sy * w - .007, z), (x + sx * w + .007, y + sy * w + .007, z + h), FLAT, iron, 90)
    box((x - w - .015, y - w - .015, z - .025), (x + w + .015, y + w + .015, z), FLAT, iron, 90)
    t = z + h; ap = (x, y, t + .11 * s); e = w + .025; b = [(x - e, y - e, t), (x + e, y - e, t), (x + e, y + e, t), (x - e, y + e, t)]; [quad([b[i], b[(i + 1) % 4], ap], FLAT, iron, 90) for i in range(4)]; quad(b[::-1], FLAT, iron)
    pipe([(x, y, t + .1 * s), (x, y, t + .17 * s)], .008, FLAT, iron, 90, 5); lathe((x, y, z), [(.022, 0), (.022, .07 * s), (.004, .072 * s)], FLAT, '#efe3c4', 60, 8)
    if side:
        s2 = side; q = side * X; pipe([(q, y, t + .02), (q - s2 * .05, y, t + .30), (x, y, t + .30), (x, y, t + .16)], .012, FLAT, iron, 90, 6)
    glows.append([x, y, z + .115 * s, .5 * s, group]); lamps.append(((x, y, z + .12 * s), power, .03))
def barrel(o, h=.82, r=.27):
    pr = [(r * (.84 + .16 * math.sin(math.pi * u)) * 1.0, h * u) for u in np.linspace(0, 1, 9)]; lathe(o, pr, WOOD, '#8a5f3c', 40, 22)
    lathe((o[0], o[1], o[2] + h - .03), [(r * .80, 0), (.001, 0.002)], WOOD, '#a5794f', 30, 22); lathe((o[0], o[1], o[2] + h - .03), [(r * .84, .03), (r * .80, .03), (r * .80, 0)], WOOD, '#7a5232', 30, 22)
    for u in (.08, .27, .73, .92): R = r * (.84 + .16 * math.sin(math.pi * u)) + .006; lathe((o[0], o[1], o[2] + h * u - .022), [(R - .006, 0), (R, .002), (R, .042), (R - .006, .044)], FLAT, '#4a4642', 110, 22)
def crate(o, s=.5, rot=0):
    x, y, z = o; box((x - s / 2, y - s / 2, z), (x + s / 2, y + s / 2, z + s * .8), WOOD, '#a98457', 20)
    for a in (-1, 1): box((x - s / 2 - .015, y + a * (s / 2 - .05) - .04, z), (x + s / 2 + .015, y + a * (s / 2 - .05) + .04, z + s * .8 + .012), WOOD, '#8f6c45', 20)

# ---------- pieces of the later eras ----------
class at:
    """with at((x, y, z), degrees): whatever is built inside stands there, turned"""
    def __init__(s, o, rot=0, scale=1): s.o, s.a, s.k = np.array(o, float), math.radians(rot), scale
    def __enter__(s): s.p, s.l, s.g = len(P), len(lamps), len(glows); return s
    def go(s, p): c, t = math.cos(s.a), math.sin(s.a); return np.array([p[0] * c - p[1] * t, p[0] * t + p[1] * c, p[2]]) * s.k + s.o
    def __exit__(s, *e):
        c, t = math.cos(s.a), math.sin(s.a)
        for i in range(s.p, len(P)): P[i] = s.go(P[i]); n = N[i]; N[i] = np.array([n[0] * c - n[1] * t, n[0] * t + n[1] * c, n[2]])
        for i in range(s.l, len(lamps)): lamps[i] = (tuple(s.go(lamps[i][0])), *lamps[i][1:])
        for i in range(s.g, len(glows)): glows[i][:3] = s.go(glows[i][:3])
def shade(c, k): return [max(0, min(255, int(v * k))) for v in (hx(c) if isinstance(c, str) else c)]
def ground(x0, x1, y0, y1, z, lay, col, step=6, gloss=0, bump=None):
    for x in np.arange(x0, x1 - 1e-6, step):
        for y in np.arange(y0, y1 - 1e-6, step): a, b = min(x1, x + step), min(y1, y + step); h = bump or (lambda *_: 0); quad([(x, y, z + h(x, y)), (a, y, z + h(a, y)), (a, b, z + h(a, b)), (x, b, z + h(x, b))], lay, col, gloss)
def wall(o, rot, w, h, holes=(), lay=PLAS, tint='#ffffff', t=.2, inside=None, turn=False, dado=None, trim=None, both=True):
    """a wall of its own thickness from its left foot, looking to -y before it is turned; holes: (centre, width, height, sill, arch, filling)
    filling: None open, 'door', 'glass', 'blind', 'lit', 'dark'; dado: (height, colour); trim: colour of the frames"""
    with at(o, rot):
        ins = inside or (lay, tint)
        def face(a, b, z0, z1):
            if b - a < 1e-3 or z1 - z0 < 1e-3: return
            cuts = [z0, z1] if not dado or not z0 < dado[0] < z1 else [z0, dado[0], z1]
            for u, v in zip(cuts, cuts[1:]):
                low = dado and v <= dado[0] + 1e-6; quad([(a, 0, u), (b, 0, u), (b, 0, v), (a, 0, v)], lay, dado[1] if low else tint, 0, turn)
                if both: quad([(b, t, u), (a, t, u), (a, t, v), (b, t, v)], ins[0], ins[1], 0, turn)
        x = 0
        for q in sorted(holes, key=lambda q: q[0]):
            xc, ww, hh, sill, arch, fill = (*q, *(None,) * (6 - len(q))); a, b, top = xc - ww / 2, xc + ww / 2, sill + hh; face(x, a, 0, h); face(a, b, 0, sill); r = ww / 2; sp = top - r if arch else top
            if arch:
                K = 12; pts = [(xc - r * math.cos(math.pi * i / K), sp + r * math.sin(math.pi * i / K)) for i in range(K + 1)]
                for i in range(0, K, 2): c = pts[i:i + 3]; quad([(c[0][0], 0, c[0][1]), (c[1][0], 0, c[1][1]), (c[2][0], 0, c[2][1]), (c[2][0], 0, h), (c[0][0], 0, h)], lay, tint); both and quad([(c[2][0], t, c[2][1]), (c[1][0], t, c[1][1]), (c[0][0], t, c[0][1]), (c[0][0], t, h), (c[2][0], t, h)], *ins)
                for (xa, za), (xb, zb) in zip(pts, pts[1:]):
                    quad([(xa, 0, za), (xa, t, za), (xb, t, zb), (xb, 0, zb)], lay, trim or tint)
                    if trim: k = 1 + .2 / r; m = lambda u, v: (xc + (u - xc) * k, sp + (v - sp) * k); (c1, d1), (c2, d2) = m(xa, za), m(xb, zb); quad([(xa, -.05, za), (xb, -.05, zb), (c2, -.05, d2), (c1, -.05, d1)], lay, trim); quad([(c1, -.05, d1), (c2, -.05, d2), (c2, 0, d2), (c1, 0, d1)], lay, trim)
            else: face(a, b, top, h); quad([(a, 0, top), (a, t, top), (b, t, top), (b, 0, top)], lay, trim or tint)
            quad([(a, t, sill), (a, 0, sill), (a, 0, sp), (a, t, sp)][::-1], lay, trim or tint); quad([(b, 0, sill), (b, t, sill), (b, t, sp), (b, 0, sp)][::-1], lay, trim or tint)
            if sill: box((a - .06, -.07, sill - .06), (b + .06, t, sill), lay, trim or tint)
            if trim and not arch:
                for u in ((a - .1, a), (b, b + .1)): box((u[0], -.035, sill), (u[1], 0, top + .1), WOOD if lay in (WOOD, TILE) else lay, trim, 0, True, skip='nb')
                box((a - .1, -.035, top), (b + .1, 0, top + .1), WOOD if lay in (WOOD, TILE) else lay, trim, skip='n')
            m = t * .55
            if fill == 'door':
                n = max(3, round(ww / .2))
                for i in range(n): box((a + i * ww / n + .004, m, sill + .02), (a + (i + 1) * ww / n - .004, m + .05, top), WOOD, shade(trim or '#8d6440', rnd.uniform(.72, .86)), 40, True, 'n')
                for z in (.3, 1.1, 1.8): box((a + .03, m - .04, sill + z), (b - .03, m, sill + z + .12), WOOD, shade(trim or '#8d6440', .7), 40, skip='n')
            elif fill in ('lit', 'dark'): quad([(a, m, sill), (b, m, sill), (b, m, top), (a, m, top)], GLOW if fill == 'lit' else FLAT, '#ffb45e' if fill == 'lit' else '#17181b', 160)
            if fill in ('lit', 'dark', 'glass'):
                c = trim or '#7a5a3c'; [box((u - .02, m - .05, sill), (u + .02, m - .01, top), FLAT, c, 40) for u in (a + .02, xc, b - .02)]; [box((a, m - .05, z - .02), (b, m - .01, z + .02), FLAT, c, 40) for z in (sill + .02, sill + hh / 2, top - .02)]
            if fill == 'blind':
                for i in range(int(hh / .11)): z = sill + .06 + i * .11; quad([(a, m - .03, z), (b, m - .03, z), (b, m + .05, z + .055), (a, m + .05, z + .055)], FLAT, trim or '#c9b48c'); quad([(a, m - .03, z), (b, m - .03, z), (b, m + .05, z + .055), (a, m + .05, z + .055)][::-1], FLAT, trim or '#c9b48c')
                box((xc - .03, m - .04, sill), (xc + .03, m + .05, top), FLAT, shade(trim or '#c9b48c', .8))
            x = b
        face(x, w, 0, h); quad([(0, 0, h), (w, 0, h), (w, t, h), (0, t, h)], lay, tint); quad([(0, t, 0), (0, 0, 0), (0, 0, h), (0, t, h)], lay, tint); quad([(w, 0, 0), (w, t, 0), (w, t, h), (w, 0, h)], lay, tint)
def slope(a, b, c, d, lay, col, t=.04, under=None, turn=False):
    """a roof sheet with its underside: a, b along the low edge, c, d along the high one"""
    a, b, c, d = [np.array(q, float) for q in (a, b, c, d)]; quad([a, b, c, d], lay, col, 60, turn); dn = np.array([0, 0, t]); quad([d - dn, c - dn, b - dn, a - dn], under[0] if under else lay, under[1] if under else shade(col, .7), 0, turn); quad([a - dn, b - dn, b, a], FLAT, shade(col, .8))
def table(o, w, d, h, col='#b98a5c', rot=0, lay=WOOD):
    with at(o, rot):
        box((-w / 2, -d / 2, h - .045), (w / 2, d / 2, h), lay, col, 50); box((-w / 2 + .06, -d / 2 + .06, h - .15), (w / 2 - .06, d / 2 - .06, h - .045), lay, shade(col, .8), 30)
        for a in (-1, 1):
            for b in (-1, 1): x, y = a * (w / 2 - .08), b * (d / 2 - .08); box((x - .03, y - .03, 0), (x + .03, y + .03, h - .1), lay, shade(col, .85), 30, True)
def ballot(o, col='#7c5230', rot=0, s=1.0, slot='VOTO'):
    """a wooden ballot box with its slot and a half-dropped paper"""
    with at(o, rot, s):
        box((-.21, -.15, 0), (.21, .15, .40), WOOD, col, 70); box((-.235, -.175, .40), (.235, .175, .45), WOOD, shade(col, 1.15), 70); box((-.225, -.165, 0), (.225, .165, .04), WOOD, shade(col, .85), 60); box((-.09, -.014, .4505), (.09, .014, .4515), FLAT, '#0d0a08'); box((-.07, -.003, .43), (.07, .003, .56), FLAT, '#f7efdc')
        box((-.03, -.185, .30), (.03, -.15, .37), FLAT, '#b08d3f', 170); lathe((0, -.19, .335), [(.001, 0), (.011, .001), (.011, .012), (.001, .013)], FLAT, '#2a2015', 60, 8)
def books(o, n, rot=0, cols=('#7a2b22', '#274a3c', '#2b3c5c', '#8a6a34', '#5b3a29'), h=.27, lean=0):
    """books standing side by side along x"""
    with at(o, rot):
        x = 0
        for i in range(n):
            w, hh, d = rnd.uniform(.035, .065), h * rnd.uniform(.86, 1.06), h * .7; c = rnd.choice(cols); box((x, 0, 0), (x + w, d, hh), FLAT, c, 70, skip='b'); box((x + .006, .008, hh), (x + w - .006, d - .008, hh + .001), FLAT, '#e7d9b6')
            for z in (.18, .8): box((x - .0005, -.0012, hh * z), (x + w + .0005, .001, hh * z + .012), FLAT, '#c9a24b', 150, skip='nb')
            x += w + .003
def tome(o, w=.24, d=.32, h=.06, col='#7a2b22', rot=0, open=False):
    """a book lying down, shut or open"""
    with at(o, rot):
        if not open: box((-w / 2, -d / 2, 0), (w / 2, d / 2, .008), FLAT, col, 80); box((-w / 2 + .004, -d / 2 + .008, .008), (w / 2 - .008, d / 2 - .008, h - .008), FLAT, '#ead9b2'); box((-w / 2, -d / 2, h - .008), (w / 2, d / 2, h), FLAT, col, 80); box((-w / 2 - .004, -d / 2, 0), (-w / 2 + .004, d / 2, h), FLAT, shade(col, .85), 80); return
        box((-w - .01, -d / 2 - .01, 0), (w + .01, d / 2 + .01, .008), FLAT, col, 60); K = 6
        for s in (-1, 1):
            pr = [(s * w * i / K, .012 + h * .62 * math.sin(math.pi * min(1, .12 + i / K * .82)) ** .7) for i in range(K + 1)]
            for (x0, z0), (x1, z1) in zip(pr, pr[1:]): q = [(x0, -d / 2, z0), (x1, -d / 2, z1), (x1, d / 2, z1), (x0, d / 2, z0)]; quad(q if s > 0 else q[::-1], FLAT, '#f1e5c6'); q = [(x0, -d / 2, .008), (x1, -d / 2, .008), (x1, -d / 2, z1), (x0, -d / 2, z0)]; quad(q if s > 0 else q[::-1], FLAT, '#d8c69c')
def grown(n, at, size, turn=0, tint=(1, 1, 1)): plants.append((n, tuple(float(q) for q in at), float(size), float(turn), tuple(tint)))
def leafy(o, r, col='#4f7a35', n=0, sz=0, flat=1.0, seed=1, thin=False, kind=None):
    """a bush round o; its colour says which: green a hedge, pink a trinitaria, yellow or red a cayena"""
    c = hx(col); q = random.Random(seed); kind = kind or ('helecho' if c[1] > c[0] and r > .35 and seed % 4 == 3 else 'trinitaria' if c[0] > c[1] and c[2] > c[1] else 'cayena' if c[0] > c[1] else 'mata'); k = q.uniform(.88, 1.1); grown(kind, (o[0], o[1], o[2] - r * .66 * flat), r * 1.08, q.uniform(0, 6.28), (k * q.uniform(.92, 1.08), k, k * q.uniform(.9, 1)))
def ball(o, r=.11, rot=0):
    f = (1 + 5 ** .5) / 2; ico = [unit(v) for a in (-1, 1) for b in (-f, f) for v in ((0, a, b), (a, b, 0), (b, 0, a))]; n, m = 20, 36; c = np.array([o[0], o[1], o[2] + r])
    q = lambda i, j: np.array([math.sin(math.pi * i / n) * math.cos(2 * math.pi * j / m + rot), math.sin(math.pi * i / n) * math.sin(2 * math.pi * j / m + rot), math.cos(math.pi * i / n)])
    for i in range(n):
        for j in range(m): v = [q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)]; v = v[1:] if i == 0 else v[:3] if i == n - 1 else v; d = max(float(unit(sum(v)) @ k) for k in ico); quad([c + u * r for u in v], FLAT, '#1b1c20' if d > .945 else '#c9c5bb' if d > .925 else '#f3efe4', 130, ns=v)
def cabinet(o, rot=0, col='#8a6238', h=1.32, n=4, w=.48, d=.58, lay=WOOD):
    """a filing cabinet, its drawers to -y"""
    with at(o, rot):
        box((-w / 2, -d / 2, 0), (w / 2, d / 2, h), lay, col, 60, skip='b'); box((-w / 2 - .015, -d / 2 - .02, h), (w / 2 + .015, d / 2, h + .03), lay, shade(col, 1.1), 60)
        for i in range(n):
            z = .06 + i * (h - .08) / n; k = (h - .08) / n - .02; box((-w / 2 + .025, -d / 2 - .018, z), (w / 2 - .025, -d / 2, z + k), lay, shade(col, 1.18), 70, skip='n'); box((-.06, -d / 2 - .021, z + k * .62), (.06, -d / 2 - .018, z + k * .84), FLAT, '#efe6d0', 40); pipe([(-.06, -d / 2 - .02, z + k * .36), (-.05, -d / 2 - .05, z + k * .36), (.05, -d / 2 - .05, z + k * .36), (.06, -d / 2 - .02, z + k * .36)], .007, FLAT, '#c9a24b', 200, 6)
def tree(o, h=4.2, r=1.7, col='#4f7a35', seed=1, n=0, trunk='#7a6650'):
    c = hx(col); q = random.Random(seed); grown('flamboyan' if c[0] > c[1] else ('mango', 'almendro')[seed % 2], o, h / 5, q.uniform(0, 6.28), [q.uniform(.92, 1.08)] * 3)
def grass(x0, x1, y0, y1, n, z=0, h=.16, col='#6f8f45', seed=5):
    q = random.Random(seed); c = np.array(hx(col)) / np.array(hx('#6f8f45')); i = 0
    while i < n * 1.15:                                                                # it grows in clumps, not evenly
        x, y = q.uniform(x0, x1), q.uniform(y0, y1); m = 1 + int(q.random() * 4)
        for _ in range(m): a, b = x + q.gauss(0, .16), y + q.gauss(0, .16); k = q.uniform(.85, 1.2); grown('yerba', (min(x1, max(x0, a)), min(y1, max(y0, b)), z - .01), h * q.uniform(1.0, 2.1), q.uniform(0, 3.1), (.86 * k * c[0], .78 * k * c[1], .52 * k * c[2])); i += 1
def sack(o, w=.34, h=.46, col='#c9ac78', rot=0, tie=True):
    with at(o, rot): lathe((0, 0, 0), [(w * .30, 0), (w * .52, h * .10), (w * .56, h * .38), (w * .48, h * .70), (w * .20, h * .86), *([(w * .10, h * .90), (w * .24, h * 1.0)] if tie else [(w * .02, h * .9)])], FLAT, col, 5, 16, True)
def rope(o, r=.24, n=4, col='#b89a63'):
    for i in range(n): R = r * (1 - .1 * i); pipe([(o[0] + R * math.cos(a), o[1] + R * math.sin(a), o[2] + .025 + i * .045) for a in np.linspace(0, 2 * math.pi, 19)], .026, FLAT, col, 10, 6)

PLIT = []   # what each plant sees of the sky, the sun and the lamps
def save(lmuv, VL, out):
    sm = np.zeros(len(P), bool)
    for i in range(len(F)):
        if small(i): sm[F[i]] = True
    lmuv = np.where(sm[:, None], 0, lmuv); vl = np.where(sm[:, None], np.sqrt(np.clip(VL / [1.0, 1.1, 9.0], 0, 1)), 0)
    n = len(P); T = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1); p = T(np.array(P)); nn = T(np.array(N))
    v = np.zeros(n, dtype=[('p', '<i2', 3), ('lay', '<u2'), ('n', 'i1', 4), ('uv', '<i2', 2), ('lm', '<u2', 2), ('c', 'u1', 4), ('vl', 'u1', 4)]); v['vl'][:, :3] = np.round(vl * 255); v['vl'][:, 3] = sm * 255; v['p'] = np.round(np.clip(p * 290, -32767, 32767)); v['lay'] = L; v['n'][:, :3] = np.round(nn * 127); v['uv'] = np.round(np.clip(np.array(U) * 500, -32767, 32767)); v['lm'] = np.round(np.clip(lmuv, 0, 1) * 65535); v['c'] = np.array(C)
    ix = np.array([t for f in F for k in range(1, len(f) - 1) for t in (f[0], f[k], f[k + 1])], '<u4'); u, inv = np.unique(v, return_inverse=True); ix = inv[ix].astype('<u4' if len(u) > 65535 else '<u2')
    # order corners by first use, so the file packs well and the card reads it well
    order = np.full(len(u), -1); seq = []
    for i in ix:
        if order[i] < 0: order[i] = len(seq); seq.append(i)
    u = u[seq]; ix = order[ix].astype(ix.dtype)
    bufs = [u.tobytes(), ix.tobytes()]; kinds = sorted({q[0] for q in plants}); PL = PLIT or [(1, 1, 0)] * len(plants)
    V3 = lambda a: None if a is None else [round(float(q), 3) for q in (a[0], a[2], -a[1])]; d = unit(-np.array(ST['sun']))
    h = json.dumps(dict(P=290, UV=500, stride=v.dtype.itemsize, idx=len(ix), wide=ix.dtype.itemsize == 4, plants=dict(kinds=kinds, at=[[kinds.index(n), round(p[0], 2), round(p[2], 3), round(-p[1], 2), round(k, 3), round(t, 2), *[round(float(c), 2) for c in tint], *[round(float(c), 2) for c in li]] for (n, p, k, t, tint), li in zip(plants, PL)]), glows=[[g[0], g[2], -g[1], g[3], g[4]] for g in glows], sizes=[len(b) for b in bufs],
        mats=[m[0] for m in MATS], rel=[m[2] for m in MATS], wet=[m[3] for m in MATS], sun=V3(d), water=ST['water'], door=ST['door'] and dict(at=V3(ST['door'][:3]), turn=ST['door'][3] if len(ST['door']) > 3 else 0), floor=ST['floor'], **({'portals': [dict(at=V3(q[:3]), turn=round(q[3], 4)) for q in ST['portals']]} if 'portals' in ST else {}),
        stops=[dict(s=q['s'], x=q['x'], look=q['look'], thing=V3(q['thing']), perch=V3(q['perch'])) for q in STOPS], sheets=[dict(q, at=V3(q['at'])) for q in SHEETS])).encode(); h += b' ' * (-len(h) % 4)
    open(out, 'wb').write(struct.pack('<I', len(h)) + h + b''.join(b + b'\0' * (-len(b) % 4) for b in bufs)); print(len(u), 'verts', len(ix) // 3, 'tris', sum(map(len, bufs)) // 1024, 'KB')

def bake(out, size, samples):
    import bpy
    from PIL import Image
    bpy.ops.wm.read_factory_settings(use_empty=True); D = bpy.data; sc = bpy.context.scene
    m = D.meshes.new('calle'); m.from_pydata([tuple(p) for p in P], [], F); o = D.objects.new('calle', m); sc.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
    # the plants: first how much light reaches each, then they stand there as bodies that throw shade
    from mathutils import Vector; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); q = random.Random(9); PLIT.clear(); free = lambda p, d, far=60: not sc.ray_cast(dg, Vector(p), Vector(d), distance=far)[0]; tall = dict(mango=3.3, almendro=3.4, flamboyan=3.9, palma=1.2, coco=.4, yerba=.6, mata=.9, trinitaria=.9, cayena=.9, helecho=.9, retono=.6, platano=2)
    rays = [unit([math.cos(i * 2.4) * math.sqrt(1 - z * z), math.sin(i * 2.4) * math.sqrt(1 - z * z), z]) for i in range(28) for z in [math.sqrt((i + .5) / 28)]]; sd = -unit(ST['sun'])
    for n, p, k, t, _ in plants:
        o3 = np.array(p) + [0, 0, tall[n] * k + .05]; ps = [o3] if n == 'yerba' else [o3 + np.array(e) * k * .6 for e in ((0, 0, 0), (1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0))]; sky = np.mean([free(o3, d) for d in rays]) + (ST.get('fill', 0) + (.25 if ST.get('area') else 0)); PLIT.append((min(1.2, sky), np.mean([free(a, sd) for a in ps]), min(9, sum(e / (4 * math.pi ** 2 * max(.3, float(np.sum((np.array(a) - o3) ** 2)))) for a, e, _ in lamps))))
    import flora; gv, gf = [], []
    for n, p, k, t, _ in plants:
        if n == 'yerba' or not -30 < p[1] < 75 or abs(p[0]) > 30: continue
        c, s_ = math.cos(t), math.sin(t); R = np.array([[c, -s_, 0], [s_, c, 0], [0, 0, 1]]) * k
        for f in flora.solid(n): gf.append(range(len(gv), len(gv) + len(f))); gv.extend(tuple(R @ np.array(v) + p) for v in f)
    if gf: gm = D.meshes.new('sombra'); gm.from_pydata(gv, [], [list(f) for f in gf]); go2 = D.objects.new('sombra', gm); gt = D.materials.new('hoja'); gt.use_nodes = True; next(x for x in gt.node_tree.nodes if x.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = (.10, .16, .05, 1); gm.materials.append(gt); sc.collection.objects.link(go2); go2.select_set(False); print('shade of', len(plants), 'plants', len(gf), 'pieces', flush=True)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    m.uv_layers.new(name='lm'); big = [i for i in range(len(F)) if not small(i)]; few = [i for i in range(len(F)) if small(i)]; vi = np.zeros(len(m.loops), int); m.loops.foreach_get('vertex_index', vi)
    def put(ids, size, flat):                                                       # faces not in this round lie outside the picture
        lm = np.full((len(P), 2), -5.0); A = pack(ids, size, flat)
        for i, q in A.items():
            for k, u in zip(F[i], q): lm[k] = u
        m.uv_layers['lm'].data.foreach_set('uv', lm[vi].ravel()); return lm
    mats = []
    for k, (alb, em) in enumerate(((.42, 0), (.02, 0), (.3, 0))):
        t = D.materials.new(f'm{k}'); t.use_nodes = True; b = next(n for n in t.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (alb, alb * .92, alb * .8, 1); b.inputs['Roughness'].default_value = 1; b.inputs['Specular IOR Level'].default_value = 0; m.materials.append(t); mats.append(t)
    for i, f in enumerate(F): m.polygons[i].material_index = 0
    def target(size):
        img = D.images.new('lm', size, size, float_buffer=True, alpha=False)
        for t in mats: n = t.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img; t.node_tree.nodes.active = n
        return img
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.render.threads_mode = 'FIXED'; sc.render.threads = 4; sc.cycles.sample_clamp_indirect = .6; sc.cycles.max_bounces = ST['bounce']; sc.cycles.diffuse_bounces = ST['bounce']; sc.cycles.use_adaptive_sampling = False
    w = D.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
    # leaves shade the square a little
    def lights(kind):
        for q in [q for q in D.objects if q.type == 'LIGHT']: D.objects.remove(q)
        bg.inputs[1].default_value = 1 if kind == 'sky' else 0; bg.inputs[0].default_value = (1, 1, 1, 1)
        if kind == 'moon':
            l = D.lights.new('s', 'SUN'); l.energy = math.pi; l.angle = math.radians(ST['soft']); q = D.objects.new('s', l); sc.collection.objects.link(q); from mathutils import Vector; q.rotation_euler = Vector(ST['sun']).to_track_quat('-Z', 'Y').to_euler()
        if kind == 'lamp':
            for p, e, r in lamps: l = D.lights.new('p', 'POINT'); l.energy = e; l.shadow_soft_size = r; q = D.objects.new('p', l); q.location = p; sc.collection.objects.link(q)
        if kind == 'sky':                                                             # rooms: daylight comes straight from the windows, without grain
            for p, a, b, d in ST.get('area', []): l = D.lights.new('w', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = a, b; l.energy = a * b * math.pi * ST.get('areaI', 1); q = D.objects.new('w', l); sc.collection.objects.link(q); from mathutils import Vector; q.location = p; q.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler()
    def go(img, size, kind, sm):
        lights(kind); sc.cycles.samples = sm; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, use_clear=True, margin=2 if size == Z else 4, margin_type='EXTEND'); a = np.empty(size * size * img.channels, np.float32); img.pixels.foreach_get(a); return a.reshape(size, size, -1)[:, :, 0].copy()
    # round 1: small pieces, one value per corner; corners that share a place and a direction share their light
    Z = 1024 if len(few) < 26000 else 2048; img = target(Z); put(few, Z, True); VL = np.zeros((len(P), 3)); keys = {}
    for i in few:
        for k in F[i]: keys.setdefault((tuple(np.round(P[k], 3)), tuple(np.round(N[k], 1))), []).append(k)
    uv = np.zeros((len(P), 2)); A = pack(few, Z, True)
    for i, q in A.items():
        for k, u in zip(F[i], (q - q.mean(0)) * .55 + q.mean(0)): uv[k] = u
    px = np.clip((uv * Z).astype(int), 0, Z - 1)
    for c, kind in enumerate(('sky', 'moon', 'lamp')):
        a = go(img, Z, kind, samples); val = np.minimum(a[px[:, 1], px[:, 0]] + (ST.get('fill', 0) if kind == 'sky' else 0), 9)
        for ks in keys.values(): VL[ks, c] = val[ks].mean()
    lm = put(big, size, False); size *= 2; img = target(size)                        # packed for the small picture, baked twice as fine
    for kind in ('sky', 'moon', 'lamp'):
        a = go(img, size, kind, max(4, round(samples * (.6 if kind == 'moon' else 1.2)))); a = a if kind == 'moon' else soften(a, lm, big, size); a = a + (ST.get('fill', 0) if kind == 'sky' else 0); np.save(f'{out}/lm-{kind}.npy', a[::-1]); print(kind, a.max(), np.percentile(a, [50, 90, 99]), flush=True)
    return lm, VL
def soften(a, lm, big, size):
    """each larger wall smoothed inside its own rectangle: indirect light has no fine detail, only grain"""
    k = np.exp(-np.arange(-3, 4) ** 2 / (2 * ST.get('blur', .8) * 1.5 ** 2)); k /= k.sum()
    for i in big:
        if len(F[i]) != 4: continue
        u = lm[F[i]] * size; x0, y0 = np.floor(u.min(0) + .5).astype(int); x1, y1 = np.floor(u.max(0) + .5).astype(int)
        if x1 - x0 < 8 or y1 - y0 < 8: continue
        b = np.pad(a[y0:y1, x0:x1], 3, mode='edge'); b = np.apply_along_axis(np.convolve, 0, b, k, 'valid'); a[y0:y1, x0:x1] = np.apply_along_axis(np.convolve, 1, b, k, 'valid')
    return a
_sm = {}
def small(i):
    if i not in _sm:
        p = np.array([P[k] for k in F[i]]); a, b = np.linalg.norm(p[1] - p[0]), np.linalg.norm(p[-1] - p[0]); lo, hi = min(a, b), max(a, b); lay = L[F[i][0]]
        _sm[i] = lay == TILE and ST['roofs'] or lay == BARK or lay >= FLAT and lay != 7 or not (lo > .3 or lo > .12 and hi > .9) or lo * hi < .12
    return _sm[i]
def pack(ids, size, flat):
    """shelf packing of each face's rectangle, texels by its area; flat: every face the same few texels"""
    rects = {}
    for i in ids:
        p = np.array([P[k] for k in F[i]]); e = unit(p[1] - p[0]); n = unit(np.cross(p[1] - p[0], p[-1] - p[0])); g = np.cross(n, e); q = np.stack([(p - p[0]) @ e, (p - p[0]) @ g], 1); q -= q.min(0); k = FAR[0](p, L[F[i][0]])
        rects[i] = (q, k)
    def lay(d):
        sz = {i: np.array([4., 4.]) if flat else np.maximum(2.0, np.ceil(q.max(0) * d * k)) for i, (q, k) in rects.items()}; x = y = h = 0; pos = {}; g = 2 if flat else 3
        for i in sorted(ids, key=lambda i: -min(sz[i])):
            w, hh = sz[i]; turn = hh > w; w, hh = (hh, w) if turn else (w, hh); w += g; hh += g
            if w > size: return None
            if x + w > size: x = 0; y += h; h = 0
            pos[i] = (x, y, turn); x += w; h = max(h, hh)
            if y + h > size: return None
        return pos, sz
    lo, hi = 2, 90
    if flat: assert lay(1), 'too many small faces'; lo = 1
    else:
        for _ in range(16):
            m = (lo + hi) / 2
            if lay(m): lo = m
            else: hi = m
    pos, sz = lay(lo); print('texels per metre', round(lo, 1), len(ids), 'faces', flush=True); out = {}
    for i, (q, k) in rects.items():
        x, y, turn = pos[i]; r = q / np.maximum(q.max(0), 1e-6) * sz[i]; r = r[:, ::-1] if turn else r; uv = (r + (1 if flat else 1.5) + np.array([x, y])) / size; uv[:, 1] = 1 - uv[:, 1]; out[i] = uv
    return out

# ---------- scanned objects (Poly Haven, CC0): made light, their picture turned into the colour of each corner ----------
PH = os.environ.get('PH_DIR', os.path.expanduser('~/.cache/juris-ph'))
TAG = {}   # corner colour (as an object) -> which scan, how fine, which corner: so foto.py finds the scan's own pictures again
def scan(i, tris, uv2=False):
    """uv2: with the place of each corner in the scan's own picture and the name of its material (only foto.py asks)"""
    f = f'{PH}/light/{i}-{tris}' + ('-uv' if uv2 else '') + '.npz'
    try: return dict(np.load(f))
    except Exception: pass                                                           # not there yet, or cut short
    import bpy; os.makedirs(f'{PH}/light', exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True); D = bpy.data
    d = f'{PH}/models/{i}_1k'; bpy.ops.import_scene.gltf(filepath=f'{d}/{next(q for q in os.listdir(d) if q.endswith(".gltf"))}'); dg = bpy.context.evaluated_depsgraph_get(); obs = [o for o in D.objects if o.type == 'MESH']; tot = sum(len(o.data.loops) - 2 * len(o.data.polygons) for o in obs); V, NN, CC, n0 = [], [], [], 0; pics = {}; UU, MM = [], []
    for o in obs:
        w = o.modifiers.new('w', 'WELD'); w.merge_threshold = .0004
        if tot > tris: m = o.modifiers.new('d', 'DECIMATE'); m.ratio = tris / tot; m.use_collapse_triangulate = True
        dg = bpy.context.evaluated_depsgraph_get(); q = o.evaluated_get(dg); me = q.to_mesh(); me.calc_loop_triangles(); M = np.array(o.matrix_world); R = np.linalg.inv(M[:3, :3]).T; uv = me.uv_layers.active
        for t in me.loop_triangles:
            mt = o.material_slots[t.material_index].material if len(o.material_slots) else None; key = mt.name if mt else None
            if key not in pics:
                im = None; base = (.6, .6, .6)
                if mt and mt.use_nodes:
                    b = next((x for x in mt.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'), None); s = b.inputs['Base Color']; base = tuple(s.default_value)[:3]
                    x = s.links[0].from_node if s.links else None
                    while x is not None and x.type != 'TEX_IMAGE': x = next((k.links[0].from_node for k in x.inputs if k.links), None)
                    if x is not None: g = x.image; a = np.empty(g.size[0] * g.size[1] * g.channels, np.float32); g.pixels.foreach_get(a); a = a.reshape(g.size[1], g.size[0], -1)[:, :, :3]; k = max(1, g.size[0] // 256); im = a[:a.shape[0] // k * k, :a.shape[1] // k * k].reshape(a.shape[0] // k, k, a.shape[1] // k, k, 3).mean((1, 3))
                pics[key] = (im, np.clip(np.array(base), 0, 1) ** (1 / 2.2))
            im, base = pics[key]
            for li, vi in zip(t.loops, t.vertices):
                UU.append(tuple(uv.data[li].uv) if uv is not None else (0, 0)); MM.append(key or ''); V.append((M @ np.array([*me.vertices[vi].co, 1]))[:3]); NN.append(unit(R @ np.array(me.corner_normals[li].vector)))
                if im is None or uv is None: CC.append(base)
                else: a = uv.data[li].uv; CC.append(im[int((a[1] % 1) * im.shape[0]) % im.shape[0], int((a[0] % 1) * im.shape[1]) % im.shape[1]])
        q.to_mesh_clear()
    V = np.array(V); ar = np.linalg.norm(np.cross(V[1::3] - V[::3], V[2::3] - V[::3]), axis=1) > 2e-7; k = np.repeat(ar, 3); V, NN, CC, UU, MM = V[k], np.array(NN)[k], np.array(CC)[k], np.array(UU)[k], np.array(MM)[k]
    # one colour per place, so neighbours melt into each other
    _, inv = np.unique(np.round(V, 4), axis=0, return_inverse=True); inv = inv.ravel(); s = np.zeros((inv.max() + 1, 3)); n = np.zeros(len(s)); np.add.at(s, inv, CC); np.add.at(n, inv, 1); CC = .6 * CC + .4 * (s / n[:, None])[inv]
    np.savez_compressed(f + f'.{os.getpid()}.npz', v=V.astype('f4'), n=NN.astype('f4'), c=CC.astype('f4'), **(dict(u=UU.astype('f4'), m=MM) if uv2 else {})); os.replace(f + f'.{os.getpid()}.npz', f); print('scan', i, len(V) // 3, 'tris', V.min(0).round(2), V.max(0).round(2), flush=True); return dict(np.load(f))
def tagged(i, tris, C0, light, tint):
    for j, c in enumerate(C0): TAG[id(c)] = (i, tris, j, light, tint)
    return C0
def prop(i, at, rot=0, h=None, scale=1, tris=1600, tilt=(0, 0), tint=None, gloss=50, light=1.0, sink=0):
    """a scanned object standing at a place; rot in degrees around z; h: its height in metres; returns its box"""
    q = scan(i, tris); v = q['v'].astype(float); lo, hi = v.min(0), v.max(0); v = v - [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]]; k = h / (hi[2] - lo[2]) if h else scale; v *= k
    def rm(a, ax): c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); return np.array({'x': [[1, 0, 0], [0, c, -s], [0, s, c]], 'y': [[c, 0, s], [0, 1, 0], [-s, 0, c]], 'z': [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[ax])
    R = rm(rot, 'z') @ rm(tilt[0], 'x') @ rm(tilt[1], 'y'); v = v @ R.T
    if tilt != (0, 0): v[:, 2] -= v[:, 2].min()
    v += np.array(at) - [0, 0, sink]; n = q['n'] @ R.T; c = np.clip(q['c'] * light, 0, 1)
    if tint: c = np.clip(c.mean(1, keepdims=True) * 1.6 * np.array(hx(tint)) / 255, 0, 1)
    b = len(P); PROP.append((i, tris, b, len(v), len(F), v.copy(), k, R, (lo + hi) / 2 * [1, 1, 0] + lo * [0, 0, 1], light, tint, gloss)); P.extend(v); N.extend(n); U.extend([(0., 0.)] * len(v)); C.extend(tagged(i, tris, [[*(x * 255).astype(int), gloss] for x in c], light, tint)); L.extend([FLAT] * len(v)); F.extend([[b + j, b + j + 1, b + j + 2] for j in range(0, len(v), 3)]); return v.min(0), v.max(0)

# ---------- close to where one stops: worn edges instead of razor-sharp ones, rounder curves, finer scans ----------
def near(ps, far=.62):
    c = np.mean(ps, 0); return any(q['thing'] is not None and np.linalg.norm(c - q['thing']) < far for q in STOPS)
def worn(ids, c, seams):
    """the faces of one box, its shared edges rounded off by c: where hands and years have passed the colour is lighter"""
    at = lambda i: [tuple(np.round(P[k], 4)) for k in F[i]]; own = {i: at(i) for i in ids}; edge = {}
    for i, q in own.items():
        for j in range(4): edge.setdefault(frozenset((q[j], q[(j + 1) % 4])), []).append(i)
    inner = {}; col = {}
    for i, q in own.items():
        p = [np.array(P[k], float) for k in F[i]]; u = [np.array(U[k], float) for k in F[i]]; a, b = np.linalg.norm(p[1] - p[0]), np.linalg.norm(p[3] - p[0]); sh = [len(edge[frozenset((q[j], q[(j + 1) % 4]))]) == 2 and frozenset((q[j], q[(j + 1) % 4])) not in seams for j in range(4)]       # sides: 0-1, 1-2, 2-3, 3-0
        x0, x1, y0, y1 = c / a * sh[3], 1 - c / a * sh[1], c / b * sh[0], 1 - c / b * sh[2]; f = lambda t, x, y: t[0] * (1 - x) * (1 - y) + t[1] * x * (1 - y) + t[2] * x * y + t[3] * (1 - x) * y
        for j, (x, y) in enumerate(((x0, y0), (x1, y0), (x1, y1), (x0, y1))): k = F[i][j]; inner[i, q[j]] = (f(p, x, y), N[k], f(u, x, y)); col[q[j]] = (C[k], L[k])
        for j in range(4): k = F[i][j]; P[k], _, U[k] = inner[i, q[j]]
    def add(v, cr, lay):
        g = cr[3]; k = 1.16 if lay == WOOD else 1.08; quad([x[0] for x in v], lay, [min(255, int(t * k + 6)) for t in cr[:3]], g, uv=[x[2] for x in v], ns=[x[1] for x in v]); q = F[-1]; m = np.cross(np.subtract(P[q[1]], P[q[0]]), np.subtract(P[q[2]], P[q[0]]))
        if m @ np.sum([np.array(x[1], float) for x in v], 0) < 0: F[-1] = q[::-1]
    for e, fs in edge.items():
        if len(fs) == 2 and e not in seams: a, b = tuple(e); i, j = fs; add([inner[i, a], inner[i, b], inner[j, b], inner[j, a]], *col[a])
    for v in {v for q in own.values() for v in q}:
        fs = [i for i in own if v in own[i]]
        if len(fs) == 3 and not any(v in e for e in seams if e in edge): add([inner[i, v] for i in fs], *col[v])
def rounder(i):
    """a piece of a round body in two: the new corners lie on the curve its own light describes"""
    q = F[i]; n = [unit(N[k]) for k in q]; bend = [float(n[j] @ n[(j + 1) % 4]) for j in range(4)]; j = 0 if min(bend[0], bend[2]) < min(bend[1], bend[3]) else 1
    if min(bend) > .985 or min(bend) < .2: return
    q = q[j:] + q[:j]; n = n[j:] + n[:j]
    def mid(a, b, na, nb): d = np.subtract(P[b], P[a]); return ((np.array(P[a], float) + P[b]) / 2 - ((d @ na) * na - (d @ nb) * nb) / 8, unit(na + nb), (np.array(U[a], float) + U[b]) / 2)
    ks = []
    for a, b in ((0, 1), (3, 2)): p, m, u = mid(q[a], q[b], n[a], n[b]); ks.append(len(P)); P.append(p); N.append(m); U.append(u); C.append(list(C[q[a]])); L.append(L[q[a]])
    F[i] = [q[0], ks[0], ks[1], q[3]]; twin = [len(P) + t for t in range(2)]
    for k in ks: P.append(P[k]); N.append(N[k]); U.append(U[k]); C.append(list(C[k])); L.append(L[k])
    F.append([twin[0], q[1], q[2], twin[1]])
def finer(tris=3600):
    _sm.clear()
    n0 = len(F); gone = set(); k0 = 0
    for i, t, b, n, f, v0, k, R, mid, light, tint, gloss in PROP:
        now = np.array(P[b:b + n], float)
        if t >= tris or not near(now, .55): continue
        q = scan(i, tris); A = np.linalg.lstsq(np.c_[v0, np.ones(n)], now, rcond=None)[0]; old = scan(i, t); w = (q['v'].astype(float) - (old['v'].astype(float).min(0) + old['v'].astype(float).max(0)) / 2 * [1, 1, 0] - old['v'].astype(float).min(0) * [0, 0, 1]) * k @ R.T
        o = (old['v'][0].astype(float) - (old['v'].astype(float).min(0) + old['v'].astype(float).max(0)) / 2 * [1, 1, 0] - old['v'].astype(float).min(0) * [0, 0, 1]) * k @ R.T; w = np.c_[w + (v0[0] - o), np.ones(len(w))] @ A                                # the same place, turn and size as the lighter one
        T = np.linalg.inv(A[:3]).T; m = q['n'] @ R.T @ T; m /= np.maximum(1e-9, np.linalg.norm(m, axis=1, keepdims=True)); c = np.clip(q['c'] * light, 0, 1); c = np.clip(c.mean(1, keepdims=True) * 1.6 * np.array(hx(tint)) / 255, 0, 1) if tint else c
        gone.update(range(f, f + n // 3)); h = len(P); P.extend(w); N.extend(m); U.extend([(0., 0.)] * len(w)); C.extend(tagged(i, tris, [[*(x * 255).astype(int), gloss] for x in c], light, tint)); L.extend([FLAT] * len(w)); F.extend([[h + j, h + j + 1, h + j + 2] for j in range(0, len(w), 3)]); k0 += 1
    k1 = k2 = 0; todo = [(f, t, e) for f, t, e in BOX if t >= .026 and e - f >= 4 and near([np.mean([P[k] for k in F[i]], 0) for i in range(f, e)], .8)]; seen, seams = {}, set()
    for f, _, e in todo:                                                             # one board built in several lengths stays one board: no groove where they meet
        for i in range(f, e):
            q = [tuple(np.round(P[k], 4)) for k in F[i]]
            for j in range(4):
                g = frozenset((q[j], q[(j + 1) % 4]))
                if seen.setdefault(g, f) != f: seams.add(g)
    for f, thin, e in todo: worn(list(range(f, e)), min(.013, max(.007, thin * .1)), seams); k1 += 1
    boxed = {i for f, _, e in BOX for i in range(f, e)}
    for i in range(n0):
        if i not in gone and i not in boxed and len(F[i]) == 4 and L[F[i][0]] != GLOW and near([P[k] for k in F[i]], .7): a = len(F); rounder(i); k2 += len(F) > a
    if gone: F[:] = [q for i, q in enumerate(F) if i not in gone]; use = sorted({k for q in F for k in q}); to = {k: j for j, k in enumerate(use)}; [t.__setitem__(slice(None), [t[k] for k in use]) for t in (P, N, U, C, L)]; F[:] = [[to[k] for k in q] for q in F]
    print('finer:', k0, 'scans', k1, 'boxes', k2, 'curves;', n0, '->', len(F), 'faces', flush=True)
def light_map(d, out):
    from PIL import Image; r = []
    for k, s in (('sky', 1.0), ('moon', 1.1), ('lamp', 9.0)):
        a = np.load(f'{d}/lm-{k}.npy')
        # a stray bright grain takes the value of its neighbours
        st = np.stack([np.roll(a, (i, j), (0, 1)) for i in (-1, 0, 1) for j in (-1, 0, 1)]); so = np.sort(st, 0); a = np.where(a > so[6] * 1.06 + .004, so[5], a); a = np.where(a < so[2] * .9, so[3], a); r.append(np.sqrt(np.clip(a / s, 0, 1)))
    big = np.concatenate(r)                                                          # -xl for devices with room to spare; every picture point of the small one is four of it
    for a, f in ((big, out.replace('.webp', '-xl.webp')), (big.reshape(big.shape[0] // 2, 2, big.shape[1] // 2, 2).mean((1, 3)), out)): im = Image.fromarray((a * 255 + .5).astype('uint8')); im.save(f, quality=72, method=6); print(im.size, os.path.getsize(f) // 1024, 'KB', flush=True)
def run(name):
    """python <scene>.py <folder> <size of the light picture> <samples>: writes <name>.bin and <name>.webp"""
    out = sys.argv[1]; size = int(sys.argv[2]); d = f'{out}/{name}'; os.makedirs(d, exist_ok=True); finer()
    for i, (x, y, h, k) in enumerate(palms): grown('coco' if ST.get('coco') and (ST['coco'] == 1 or i % 2) else 'palma', (x, y, h), k if k < 2 else 1 + .04 * (k % 5), (k * 2.4 + i) % 6.28)
    if os.environ.get('FOTO'): import foto; return foto.run(name)                    # the film-quality pictures of the room (foto.py)
    if sys.argv[3] == '0': return save(np.zeros((len(P), 2)), np.zeros((len(P), 3)), f'{out}/{name}.bin')                                   # only the shapes, to weigh them
    lm, VL = bake(d, size, int(sys.argv[3])); lm[:, 1] = 1 - lm[:, 1]; save(lm, VL, f'{out}/{name}.bin'); light_map(d, f'{out}/{name}.webp'); print('done', name)
