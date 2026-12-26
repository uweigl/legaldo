"""The street of 1844 for the 3D walk: geometry in numbers, then Blender packs it and bakes three lights
(open sky, moon, lamps) into one small picture each. Metres; the walk goes from y=0 to y=46; x<0 is the left side."""
import sys, os, math, json, struct, random
import numpy as np
rnd = random.Random(1844)
COB, STONE, PLAS, WOOD, TILE, EARTH, BARK, FLAT = range(8); GLOW = 9
SC = {COB: 2.0, STONE: 2.2, PLAS: 2.6, WOOD: 1.5, TILE: 1.2, EARTH: 3.0, BARK: 1.0, FLAT: 1.0}     # metres one picture covers
P, N, U, C, L, F = [], [], [], [], [], []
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
    for k, q in f.items():
        if k not in skip: quad(q, lay, col, gloss, turn)
def pipe(path, r, lay, col, gloss=0, k=8, caps=False):
    path = [np.asarray(p, float) for p in path]; rings = []; n = len(path); ln = 0
    for i, p in enumerate(path):
        d = unit(path[min(n - 1, i + 1)] - path[max(0, i - 1)]); a = np.cross(d, (0, 0, 1)); a = unit(a) if np.linalg.norm(a) > .05 else np.array([1., 0, 0]); b = np.cross(a, d); R = r(i / max(1, n - 1)) if callable(r) else r
        ln += np.linalg.norm(p - path[i - 1]) if i else 0; rings.append([(p + (a * math.cos(q) + b * math.sin(q)) * R, a * math.cos(q) + b * math.sin(q), (j / k * 2, ln / SC.get(lay, 1))) for j, q in enumerate(np.arange(k + 1) * 2 * math.pi / k)])
    for i in range(n - 1):
        for j in range(k): q = [rings[i][j], rings[i + 1][j], rings[i + 1][j + 1], rings[i][j + 1]]; quad([x[0] for x in q], lay, col, gloss, uv=[x[2] for x in q], ns=[x[1] for x in q])
    if caps: quad([x[0] for x in rings[-1][:-1]][::-1] if False else [x[0] for x in rings[-1][:-1]], lay, col, gloss)
def lathe(o, prof, lay, col, gloss=0, k=20):
    o = np.asarray(o, float); pr = [np.array(q, float) for q in prof]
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
            col = {'arch': '#a87a52', 'door': rnd.choice(['#8d6440', '#6f7f6a', '#6d7c86', '#8a5a3c'])}[kind]
            for a2, b2 in ((a, yc - .01), (yc + .01, b)): planks(side, xb, a2, b2, .02, top, col)
            for z in (.35, 1.15, 1.95):
                if z < sp: lo, hi = sorted((xb + s * .05, xb + s * .095)); [box((lo, a2 + .03, z), (hi, b2 - .03, z + .13), WOOD, col, 40, False) for a2, b2 in ((a, yc - .02), (yc + .02, b))]
            for z in np.arange(.41, sp, .8):
                for i in range(int(w / .17)): yy = a + .085 + i * .17; lathe((xb + s * .0, yy, z), [(.001, 0)], FLAT, '#2a2622') if False else None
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

# ---------- the ground ----------
ny = 60
def hz(x): return .06 * (1 - (x / 2.9) ** 2)
for i in range(ny):
    a, b = -8 + i * .9, -8 + (i + 1) * .9
    for j in range(8):
        x0, x1 = -2.9 + 5.8 * j / 8, -2.9 + 5.8 * (j + 1) / 8; quad([(x0, a, hz(x0)), (x1, a, hz(x1)), (x1, b, hz(x1)), (x0, b, hz(x0))], COB, '#e9dcc6', 60)
for side in (-1, 1):                                                                # raised walk with its edge stones
    lo, hi = sorted((side * 2.9, side * X)); y = -8
    while y < 38.4: l = rnd.uniform(.7, 1.1); e, f = sorted((side * 2.9, side * 3.14)); k = rnd.uniform(.88, 1.06); box((e, y, -.02), (f, min(38.6, y + l) - .004, .17 + rnd.uniform(-.006, .008)), STONE, [int(v * k) for v in hx('#cfc0a0')], 20, skip='b'); y += l
    e, f = sorted((side * 3.14, side * X)); box((e, -8, 0), (f, 38.6, .155), STONE, '#bfae8c', 20, skip='b')
G = 60
quad([(-G, 40.6, -.01), (G, 40.6, -.01), (G, 110, -.01), (-G, 110, -.01)], EARTH, '#8d9468')                  # the square and what lies beyond
for i in range(6): quad([(-9 + 3 * i, 38.6, .0), (-6 + 3 * i, 38.6, .0), (-6 + 3 * i, 41.6, .0), (-9 + 3 * i, 41.6, .0)], COB, '#dccfb8', 40)
# ---------- houses ----------
Hs = [(-1, -8, -1.4, 4.0, PLAS, '#d9b06e', [('door', -5.8, 1.2, 2.4, 0), ('win', -3.2, 1.0, 1.4, 1.0)]),
      (-1, -1.4, 3.4, 4.5, PLAS, '#e8e0cf', [('lit', 1.0, 1.05, 1.5, 1.0)]),
      (-1, 3.4, 13.2, 5.3, STONE, '#f0dfbd', [('arch', 8.0, 2.3, 3.2, 0), ('win', 11.6, 1.0, 1.4, 1.35)]),
      (-1, 13.2, 19.6, 4.1, PLAS, '#93a69e', [('door', 15.0, 1.2, 2.4, 0), ('win', 17.8, 1.05, 1.45, 1.0)]),
      (-1, 19.6, 27.6, 4.6, PLAS, '#d9a184', [('door', 21.2, 1.2, 2.45, 0), ('open', 24.4, 1.7, 1.9, .95)]),
      (-1, 27.6, 33.0, 4.0, PLAS, '#e6d9b4', [('win', 29.2, 1.0, 1.4, 1.0), ('door', 31.4, 1.2, 2.4, 0)]),
      (-1, 33.0, 38.6, 4.7, PLAS, '#b9c3a2', [('lit', 34.6, 1.0, 1.45, 1.05), ('door', 36.9, 1.25, 2.45, 0)]),
      (1, -8, .2, 4.4, PLAS, '#a9b9b6', [('win', -5.6, 1.0, 1.4, 1.0), ('door', -2.4, 1.25, 2.4, 0)]),
      (1, .2, 6.4, 4.0, PLAS, '#e4c58c', [('door', 1.7, 1.2, 2.4, 0), ('win', 4.5, 1.05, 1.45, 1.0)]),
      (1, 6.4, 12.4, 4.7, PLAS, '#e9e1d2', [('lit', 8.0, 1.0, 1.5, 1.05), ('door', 10.6, 1.2, 2.4, 0)]),
      (1, 12.4, 20.4, 5.0, STONE, '#e6d3b0', [('win', 14.0, .9, 1.2, 1.6), ('win', 18.8, .9, 1.2, 1.6)]),
      (1, 20.4, 27.0, 4.1, PLAS, '#d3a45c', [('door', 22.0, 1.2, 2.4, 0), ('lit', 25.0, 1.05, 1.45, 1.0)]),
      (1, 27.0, 34.4, 4.6, PLAS, '#c98f78', [('win', 28.6, 1.0, 1.45, 1.0), ('arch', 31.8, 1.7, 2.75, 0)]),
      (1, 34.4, 38.6, 4.0, PLAS, '#dcd6c4', [('win', 36.4, 1.05, 1.45, 1.0)])]
for side, a, b, h, lay, tint, holes in Hs:
    front(side, a, b, h, lay, tint, holes); roof(side, a, b, h)
for side in (-1, 1):                                                                # the corner houses turn into the square
    x0, x1 = side * X, side * 12; h = 4.7 if side < 0 else 4.0; q = [(x1, 38.6, 0), (x0, 38.6, 0), (x0, 38.6, h), (x1, 38.6, h + (.9 if side else 0))]; quad(q if side > 0 else q[::-1], PLAS, '#b9c3a2' if side < 0 else '#dcd6c4')
# ---------- 1844: the door, the lantern, the barrel Leo lands on ----------
lantern((-X + .42, 6.45, 2.25), -1, 1, 30); barrel((-3.28, 9.75, .155), .82, .27); barrel((-3.34, 10.42, .155), .70, .23); crate((-3.36, 5.9, .155), .46)
# ---------- 1844: the open shackles on a block of stone ----------
box((3.0, 15.35, .15), (3.62, 17.25, .62), STONE, '#efe0c2', 10, skip='b'); lantern((3.30, 15.62, .645), 0, 2, 20, .9)
def ring(o, r, t, a0, a1, tilt=0, k=14):
    pts = [(o[0] + math.sin(a) * r * math.cos(tilt), o[1] + math.cos(a) * r, o[2] + math.sin(a) * r * math.sin(tilt)) for a in np.linspace(a0, a1, k)]; pipe(pts, t, FLAT, '#6a625a', 150, 7)
ring((3.18, 16.22, .650), .085, .014, .5, 5.4); ring((3.27, 16.72, .650), .085, .014, 2.2, 7.2)
for i in range(9):                                                                  # its chain, parted in the middle
    u = i / 8; gap = .055 if i > 4 else 0; o = (3.20 + .05 * math.sin(i * 1.3) + (.05 if i > 4 else 0), 16.33 + .034 * i + gap, .642); t = (i % 2) * 1.2
    pipe([(o[0] + math.sin(a) * .013 * math.cos(t), o[1] + math.cos(a) * .026, o[2] + .004 + math.sin(a) * .013 * math.sin(t)) for a in np.linspace(0, 2 * math.pi, 9)], .0048, FLAT, '#6a625a', 150, 5)
# ---------- 1845: the open window, the French code on the sill ----------
xb = -X - .34; quad([(xb - 2.2, 22.6, 0), (xb - 2.2, 26.2, 0), (xb - 2.2, 26.2, 4.3), (xb - 2.2, 22.6, 4.3)], PLAS, '#c98a5c')
for yy, f in ((22.6, 1), (26.2, -1)): q = [(xb, yy, 0), (xb - 2.2, yy, 0), (xb - 2.2, yy, 4.3), (xb, yy, 4.3)]; quad(q if f > 0 else q[::-1], PLAS, '#b87d54')
quad([(xb, 22.6, 4.3), (xb, 26.2, 4.3), (xb - 2.2, 26.2, 4.3), (xb - 2.2, 22.6, 4.3)], WOOD, '#7a5a3c'); quad([(xb, 22.6, .2), (xb - 2.2, 22.6, .2), (xb - 2.2, 26.2, .2), (xb, 26.2, .2)], WOOD, '#7a5a3c')
for k in range(4):                                                                  # shelves with bound volumes
    z = 1.05 + .42 * k; box((xb - 2.2, 23.2, z - .03), (xb - 1.95, 25.6, z), WOOD, '#5f422a', 40); y = 23.25
    while y < 25.5:
        w = rnd.uniform(.03, .065); hh = rnd.uniform(.24, .34)
        if rnd.random() < .86: box((xb - 2.16, y, z), (xb - 1.97, y + w, z + hh), FLAT, rnd.choice(['#6d2320', '#4a3420', '#7b5a34', '#2d4038', '#8a7550', '#5b2c22']), 60)
        y += w + .004
for d in (-1, 1):                                                                   # its shutters, folded back
    y = 24.4 + d * .85; a, b = sorted((y + d * .02, y + d * .82)); planks(-1, -X + .02, a, b, .98, 2.05, '#5f7f86', 5, .04); [box((-X + .06, a + .02, z), (-X + .085, b - .02, z + .09), WOOD, '#4f6c73', 30) for z in (1.12, 1.8)]
SILL = (-X - .10, 24.4, .95)
box((SILL[0] - .15, 24.12, .952), (SILL[0] + .11, 24.50, .985), FLAT, '#5a1f1b', 70); box((SILL[0] - .14, 24.13, .985), (SILL[0] + .10, 24.49, .999), FLAT, '#efe2c2', 10)     # the open book; its pages are drawn by the browser
lathe((SILL[0], 23.78, .95), [(.055, 0), (.06, .012), (.02, .02), (.016, .07), (.03, .085), (.03, .095)], FLAT, '#a8803a', 170, 14); lathe((SILL[0], 23.78, 1.045), [(.013, 0), (.013, .13), (.002, .132)], FLAT, '#f2e8cd', 40, 8)
glows.append([SILL[0], 23.78, 1.205, .42, 3]); lamps += [((SILL[0], 23.78, 1.24), 13, .03), ((xb - 1.1, 24.4, 2.4), 20, .25)]
# ---------- 1861: the lantern that goes out ----------
lantern((X - .42, 30.35, 2.2), 1, 4, 30); crate((3.36, 33.35, .155), .56); barrel((3.36, 29.55, .155), .74, .25); box((3.32, 31.0, 1.02), (3.40, 32.6, 1.16), WOOD, '#7a5a3c', 30) if False else None
box((X + .34 - .10, 30.98, 1.06), (X + .34 - .02, 32.62, 1.22), WOOD, '#5f452e', 30)                       # the bar across the door
# ---------- 1865: the square at daybreak ----------
lathe((0, 47.2, 0), [(1.35, 0), (1.35, .22), (.95, .22), (.95, .46), (.55, .46), (.55, .72), (.001, .72)], STONE, '#efe2c6', 20, 8)
pipe([(0, 47.2, .7), (0, 47.2, 3.4), (0, 47.2, 6.6)], lambda u: .055 - .02 * u, WOOD, '#e6dcc6', 60, 10); lathe((0, 47.2, 6.6), [(.02, 0), (.07, .05), (.06, .12), (.001, .16)], FLAT, '#c79a3c', 190, 12)
box((-.95, 42.1, 0), (-.55, 42.5, .84), STONE, '#efe2c6', 20, skip='b'); box((-1.0, 42.05, .84), (-.50, 42.55, .92), STONE, '#f2e6cc', 20)      # the post Leo lands on
for side in (-1, 1):                                                                # a low wall with a gap, posts, benches
    a, b = sorted((side * 1.9, side * 11)); box((a, 52.0, 0), (b, 52.4, .85), STONE, '#e2d2ae', skip='b'); box((side * 1.9 - .28, 51.92, 0), (side * 1.9 + .28, 52.48, 1.35), STONE, '#efe2c4', skip='b')
    a, b = sorted((side * 3.6, side * 5.4)); box((a, 46.2, .36), (b, 46.75, .48), STONE, '#efe2c4', 20); [box((side * (3.6 + q) - .12, 46.28, 0), (side * (3.6 + q) + .12, 46.68, .36), STONE, '#d2c19c', skip='bt') for q in (.25, 1.55)]
palms = [(-6.8, 44.6, 8.6, 1), (7.4, 45.4, 9.4, 2), (-9.4, 50.5, 10.4, 3), (5.2, 55.6, 9.0, 4), (-4.4, 58.0, 10.2, 5), (10.8, 52.6, 8.4, 6), (-14.5, 60, 11, 7), (15.5, 62, 10.5, 8)]
for x, y, h, s in palms:
    pr = [(.30, 0), (.24, .3)] + [(.17 + .05 * math.sin(math.pi * u), .3 + (h - 1.7) * u) for u in np.linspace(0, 1, 7)]; lathe((x, y, 0), pr, BARK, '#cfc6b4', 10, 14); lathe((x, y, h - 1.4), [(.17, 0), (.20, .25), (.15, 1.0), (.07, 1.45)], FLAT, '#6c8a3c', 90, 12)

# ---------- palm crown: one mesh, drawn once per palm ----------
def crown():
    r = random.Random(3); V = []; I = []
    for i in range(17):
        az = i * 2.4 + r.uniform(-.2, .2); el = 1.15 - .092 * i; LL = 3.3 * r.uniform(.9, 1.08); dr = .9 + .035 * i
        def at(u): x = LL * u * (1 - .16 * u); z = LL * (math.sin(el) * u - dr * .72 * u * u); return np.array([math.cos(az) * x * max(.35, math.cos(el * .8)), math.sin(az) * x * max(.35, math.cos(el * .8)), z])
        side = np.array([-math.sin(az), math.cos(az), 0]); n = 26
        for k in range(n):
            u = .10 + .9 * k / n; p = at(u); t = unit(at(min(1, u + .03)) - p) if u < .97 else t; ll = LL * .25 * math.sin(math.pi * min(1, .14 + u * .84)) ** .6
            for s in (-1, 1):
                d = unit(t * .6 + side * s + np.array([0, 0, r.uniform(-.55, .2)])); b = len(V); w = .055; m = p + d * ll * .5 + (0, 0, -.06 * ll); e = p + d * ll + (0, 0, -.42 * ll); c = r.uniform(.75, 1.1)
                for q, uu in ((p - t * w * .5, u), (p + t * w * .5, u), (m - t * w, u + .1), (m + t * w, u + .1), (e, u + .2)): V.append((*q, uu, c))
                I.extend([(b, b + 1, b + 3), (b, b + 3, b + 2), (b + 2, b + 3, b + 4)])
        for k in range(8):
            p, q = at(k / 8), at((k + 1) / 8); b = len(V); w = .03 * (1 - k / 9); V += [(*(p - side * w), .0, .8), (*(p + side * w), 0, .8), (*(q + side * w), 0, .8), (*(q - side * w), 0, .8)]; I += [(b, b + 1, b + 2), (b, b + 2, b + 3)]
    return np.array(V, float), np.array(I)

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
    cv, ci = crown(); c = np.zeros(len(cv), dtype=[('p', '<i2', 3), ('u', 'u1'), ('c', 'u1')]); c['p'] = np.round(T(cv[:, :3]) * 4000); c['u'] = np.clip(cv[:, 3], 0, 1) * 255; c['c'] = np.clip(cv[:, 4] / 1.2, 0, 1) * 255; ci = ci.ravel().astype('<u2')
    bufs = [u.tobytes(), ix.tobytes(), c.tobytes(), ci.tobytes()]
    h = json.dumps(dict(P=290, UV=500, stride=v.dtype.itemsize, idx=len(ix), wide=ix.dtype.itemsize == 4, cstride=c.dtype.itemsize, cidx=len(ci), CP=4000, palms=[[x, h, -y, s] for x, y, h, s in palms], glows=[[g[0], g[2], -g[1], g[3], g[4]] for g in glows], sizes=[len(b) for b in bufs])).encode(); h += b' ' * (-len(h) % 4)
    open(out, 'wb').write(struct.pack('<I', len(h)) + h + b''.join(b + b'\0' * (-len(b) % 4) for b in bufs)); print(len(u), 'verts', len(ix) // 3, 'tris', sum(map(len, bufs)) // 1024, 'KB')

def bake(out, size, samples):
    import bpy
    from PIL import Image
    bpy.ops.wm.read_factory_settings(use_empty=True); D = bpy.data; sc = bpy.context.scene
    m = D.meshes.new('calle'); m.from_pydata([tuple(p) for p in P], [], F); o = D.objects.new('calle', m); sc.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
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
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.render.threads_mode = 'FIXED'; sc.render.threads = 4; sc.cycles.sample_clamp_indirect = .6; sc.cycles.max_bounces = 3; sc.cycles.diffuse_bounces = 3; sc.cycles.use_adaptive_sampling = False
    w = D.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
    # leaves shade the square a little
    def lights(kind):
        for q in [q for q in D.objects if q.type == 'LIGHT']: D.objects.remove(q)
        bg.inputs[1].default_value = 1 if kind == 'sky' else 0; bg.inputs[0].default_value = (1, 1, 1, 1)
        if kind == 'moon':
            l = D.lights.new('s', 'SUN'); l.energy = math.pi; l.angle = math.radians(1.2); q = D.objects.new('s', l); sc.collection.objects.link(q); from mathutils import Vector; q.rotation_euler = Vector((-.52, -.38, -.70)).to_track_quat('-Z', 'Y').to_euler()
        if kind == 'lamp':
            for p, e, r in lamps: l = D.lights.new('p', 'POINT'); l.energy = e; l.shadow_soft_size = r; q = D.objects.new('p', l); q.location = p; sc.collection.objects.link(q)
    def go(img, size, kind, sm):
        lights(kind); sc.cycles.samples = sm; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, use_clear=True, margin=2, margin_type='EXTEND'); return np.array(img.pixels[:], np.float32).reshape(size, size, -1)[:, :, 0]
    # round 1: small pieces, one value per corner; corners that share a place and a direction share their light
    Z = 1024; img = target(Z); put(few, Z, True); VL = np.zeros((len(P), 3)); keys = {}
    for i in few:
        for k in F[i]: keys.setdefault((tuple(np.round(P[k], 3)), tuple(np.round(N[k], 1))), []).append(k)
    uv = np.zeros((len(P), 2)); A = pack(few, Z, True)
    for i, q in A.items():
        for k, u in zip(F[i], (q - q.mean(0)) * .55 + q.mean(0)): uv[k] = u
    px = np.clip((uv * Z).astype(int), 0, Z - 1)
    for c, kind in enumerate(('sky', 'moon', 'lamp')):
        a = go(img, Z, kind, samples); val = np.minimum(a[px[:, 1], px[:, 0]], 9)
        for ks in keys.values(): VL[ks, c] = val[ks].mean()
    img = target(size); lm = put(big, size, False)
    for kind in ('sky', 'moon', 'lamp'):
        a = go(img, size, kind, samples * (1 if kind == 'moon' else 2)); np.save(f'{out}/lm-{kind}.npy', a[::-1]); print(kind, a.max(), np.percentile(a, [50, 90, 99]), flush=True)
    return lm, VL
_sm = {}
def small(i):
    if i not in _sm:
        p = np.array([P[k] for k in F[i]]); a, b = np.linalg.norm(p[1] - p[0]), np.linalg.norm(p[-1] - p[0]); lo, hi = min(a, b), max(a, b); lay = L[F[i][0]]
        _sm[i] = lay == TILE or lay == GLOW or not (lo > .3 or lo > .12 and hi > .9) or lo * hi < .12
    return _sm[i]
def pack(ids, size, flat):
    """shelf packing of each face's rectangle, texels by its area; flat: every face the same few texels"""
    rects = {}
    for i in ids:
        p = np.array([P[k] for k in F[i]]); e = unit(p[1] - p[0]); n = unit(np.cross(p[1] - p[0], p[-1] - p[0])); g = np.cross(n, e); q = np.stack([(p - p[0]) @ e, (p - p[0]) @ g], 1); q -= q.min(0); far = p[:, 1].min() > 53 or abs(p[:, 0]).min() > 14 or p[:, 1].max() < -2 or p[:, 1].min() > 40 and L[F[i][0]] == EARTH; k = .05 if L[F[i][0]] == EARTH else .3 if far else .5 if p[:, 2].min() > 3.2 or p[:, 0].max() < -4.2 else 1.0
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
if __name__ == '__main__':
    out = sys.argv[1]; size = int(sys.argv[2]); os.makedirs(out, exist_ok=True); lm, VL = bake(out, size, int(sys.argv[3])); lm[:, 1] = 1 - lm[:, 1]; save(lm, VL, out + '/calle.bin')
