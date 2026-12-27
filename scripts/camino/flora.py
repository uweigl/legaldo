"""The plants of the 3D walk, each grown once and drawn many times: a trunk that branches, twigs hung from its ends (their
pictures: hojas.py), light worked out from how deep in the crown a leaf sits. A scene only says what grows where (kit.tree,
kit.leafy, kit.grass, kit.palms). python flora.py <out.bin>. Metres, z up; the file has the browser's axes."""
import math, json, struct, random, sys, os
import numpy as np
from hojas import CELL, W, H
LEAF, BARK, PLAIN = 0, 1, 2
def unit(v): v = np.asarray(v, float); return v / max(1e-9, np.linalg.norm(v))
class Plant:
    def __init__(s, seed=1): s.p, s.n, s.uv, s.k, s.c, s.sw, s.ao, s.f, s.cards, s.q = [], [], [], [], [], [], [], [], [], random.Random(seed); s.mid = None
    def add(s, p, n, uv, k, c, sw=0, ao=1): s.p.append(np.asarray(p, float)); s.n.append(unit(n)); s.uv.append(uv); s.k.append(k); s.c.append(c); s.sw.append(sw); s.ao.append(ao); return len(s.p) - 1
    def pipe(s, path, r, k=7, col=(1, 1, 1), kind=BARK, ao=1.):
        path = [np.asarray(p, float) for p in path]; n = len(path); R = []; ln = 0
        for i, p in enumerate(path):
            d = unit(path[min(n - 1, i + 1)] - path[max(0, i - 1)]); a = unit(np.cross(d, (.13, .99, .05) if abs(d[2]) > .6 else (0, 0, 1))); b = np.cross(a, d); rr = r(i / (n - 1)); ln += np.linalg.norm(p - path[i - 1]) if i else 0
            R.append([s.add(p + (a * math.cos(t) + b * math.sin(t)) * rr, a * math.cos(t) + b * math.sin(t), (j / k * 1.2, ln), kind, col, 0, ao) for j, t in enumerate(np.arange(k + 1) * 2 * math.pi / k)])
        s.f += [(R[i][j], R[i + 1][j], R[i + 1][j + 1], R[i][j + 1]) for i in range(n - 1) for j in range(k)]
    def card(s, o, d, up, cell, l, w, fold=.18, droop=.2, col=(1, 1, 1), rows=2, mid=False, sway=1.):
        """a twig from o along d; its picture stands on its stem, or lies along it for the long leaves; folded and drooping"""
        x0, y0, cw, ch = CELL[cell]; long = cw > ch and cell in ('penca', 'platano'); d = unit(d); e = unit(np.cross(d, up)); m = np.cross(e, d); o = np.asarray(o, float) - (d * l / 2 if mid else 0); b = len(s.p); c = np.array(col) * s.q.uniform(.86, 1.14); i0 = 2.5
        for i in range(rows + 1):
            t = i / rows; ax = o + d * l * t * (1 - .12 * droop * t) + np.array([0, 0, -1]) * droop * l * t * t * .5
            for u in (-1, 0, 1):
                p = ax + e * u * w / 2 + m * abs(u) * fold * w * .5; uv = (x0 + i0 + t * (cw - 2 * i0), y0 + ch / 2 + u * (ch / 2 - i0)) if long else (x0 + cw / 2 + u * (cw / 2 - i0), y0 + ch - i0 - t * (ch - 2 * i0))
                s.add(p, m - e * u * fold, (uv[0] / W, uv[1] / H), LEAF, c, sway * (.35 + .65 * t))
            if i:
                for j in (0, 1): a = b + (i - 1) * 3 + j; s.f.append((a, a + 1, a + 4, a + 3))
        s.cards.append((b, rows, cell))
    def light(s, mid, rad, k=.62, lo=.20):
        """leaves deep in the crown lie in its shade; the light runs over the crown as over one round body"""
        for i in range(len(s.p)):
            if s.k[i] == BARK: s.ao[i] *= .55 if s.p[i][2] > mid[2] - rad[2] * .4 else 1; continue
            if s.k[i] != LEAF: continue
            v = (s.p[i] - mid) / rad; d = np.linalg.norm(v); s.ao[i] = lo + (1 - lo) * min(1, max(0, (d - .35) / .62)) ** 1.3 * (.80 + .20 * min(1, max(-1, v[2]))); s.n[i] = unit(unit(v / rad * np.min(rad)) * k + s.n[i] * (1 if s.n[i][2] > -.2 else -1) * (1 - k))
def grow(seed, h, r, zr, limbs, subs, tips, cell, size, col, top=.36, flat=0., flower=None, trunk=(1, .95, .88), tr=.15):
    s = Plant(seed); q = s.q; T = np.array([q.uniform(-.12, .12), q.uniform(-.12, .12), h * top]); mid = np.array([T[0], T[1], h - zr]); rad = np.array([r, r, zr])
    s.pipe([(0, 0, -.12), (.01, 0, .10), (T[0] * .3, T[1] * .6 + .05, h * top * .45), T], lambda u: tr * (1.55 - .8 * u if u < .34 else 1.12 - .30 * u), 9, trunk); ends = []
    for i in range(limbs + 1):
        a = i * 2.4 + q.uniform(-.25, .25); up = i == limbs; z = 1.0 if up else q.uniform(-.05, .75) * (1 - flat); k = .15 if up else math.sqrt(max(.1, 1 - z * z)) * q.uniform(.55, .72); E = mid + rad * [math.cos(a) * k, math.sin(a) * k, z * .62]; M = T + (E - T) * .5 + [0, 0, r * (.10 if not flat else -.06)]
        s.pipe([T - [0, 0, .06], M, E], lambda u: tr * (.62 - .42 * u), 6, trunk, ao=.8); out = unit((E - mid) / rad + [0, 0, .15]); ends.append((E, out, 1))
        for j in range(subs):
            o = M + (E - M) * q.uniform(.1, 1.0); d = unit(out + np.array([q.gauss(0, .85), q.gauss(0, .85), q.gauss(.05, .6) * (1 - .6 * flat)])); g = o + d * r * q.uniform(.30, .52); v = (g - mid) / rad; m = np.linalg.norm(v); g = mid + v / m * min(m, .90) * rad; s.pipe([o, (o + g) / 2 + [0, 0, .04], g], lambda u: tr * (.24 - .15 * u), 4, trunk, ao=.8); ends.append((g, unit((g - mid) / rad), .92))
    for E, out, k in ends:
        for i in range(tips):
            d = unit(out * 1.0 + np.array([q.gauss(0, .75), q.gauss(0, .75), q.gauss(.15, .55)]) * [1, 1, 1 - .75 * flat]); l = size * q.uniform(.75, 1.15) * k; s.card(E - d * l * .18, d, unit(np.array([q.gauss(0, .4), q.gauss(0, .4), 1.]) + out * .4), cell, l, l, .22, q.uniform(.1, .5), np.array(col) * q.uniform(.85, 1.12))
        if flower:
            for i in range(flower[1]): d = unit(np.array([q.gauss(0, .5), q.gauss(0, .5), 1])); e = unit(np.cross(d, (1, .2, 0))); s.card(E + np.array([q.gauss(0, .24) * r, q.gauss(0, .24) * r, zr * q.uniform(.12, .36)]), e, d, flower[0], size * .72, size * .72, .12, .1, mid=True)
    s.light(mid, rad); order(s); return s
def order(s):
    """trunk first, then the twigs in no order: whoever draws only a part of them still sees the whole crown, thinner"""
    n = min((b for b, _, _ in s.cards), default=0); first = [f for f in s.f if s.k[f[0]] != LEAF]; g = {}
    for f in s.f:
        if s.k[f[0]] == LEAF: g.setdefault(next(b for b, r, _ in reversed(s.cards) if b <= f[0]), []).append(f)
    ks = list(g); random.Random(5).shuffle(ks); s.f = first + [f for k in ks for f in g[k]]; s.wood = len(first)
def dome(seed, n, mix, col=(1, 1, 1), tall=1.45, size=.80, lo=.30):
    s = Plant(seed); q = s.q; mid = np.array([0, 0, tall * .40]); rad = np.array([1., 1., tall * .60])
    for i in range(n):
        z = -.45 + 1.40 * ((i + .5) / n) ** .8; a = i * 2.39996 + q.uniform(-.3, .3); c = math.sqrt(max(0, 1 - min(1, z) ** 2)); v = unit([c * math.cos(a), c * math.sin(a), z]); d = unit(v + [q.gauss(0, .25), q.gauss(0, .25), .35 + q.gauss(0, .2)]); l = size * q.uniform(.82, 1.12); E = mid + v * rad * q.uniform(.80, 1.02); cell = q.choices([m[0] for m in mix], [m[1] for m in mix])[0]; o = E - d * l * .72; o[2] = max(o[2], .0); s.card(o, d, unit(v + [0, 0, .5]), cell, l, l, .22, q.uniform(0, .3), col if cell == mix[0][0] else (1, 1, 1))
    s.light(mid, rad, .6, lo); order(s); return s
def fronds(n, L, w, up, sag, stem=0., seed=3, segs=9, old=0, twin=True):
    s = Plant(seed); q = s.q
    if stem: s.pipe([(0, 0, -.05), (0, 0, stem * .3), (0, 0, stem * .8), (0, 0, stem + .15)], lambda u: .155 - .085 * u ** 1.5, 10, (.16, .30, .075), PLAIN)   # the smooth green shaft of the royal palm
    for i in range(n):
        a = i * 2.39996 + q.uniform(-.12, .12); t = i / (n - 1); el = up - (up + old) * t ** 1.15 + q.uniform(-.08, .08); l = L * q.uniform(.92, 1.06) * (.80 + .20 * min(1, t * 4)); g = sag * (.55 + .6 * t); h = np.array([math.cos(a), math.sin(a), 0]); e = np.array([-math.sin(a), math.cos(a), 0]); P = [np.array([0, 0, stem * .97 + .04])]
        for j in range(segs): x = el - g * ((j + .5) / segs) ** 1.25 * 1.55; P.append(P[-1] + (h * math.cos(x) + np.array([0, 0, 1]) * math.sin(x)) * l / segs)
        x0, y0, cw, ch = CELL['penca']; c = np.array([.80, .84, .72]) * q.uniform(.85, 1.12) * ([1, 1, 1] if t < .9 or not old else [1.35, 1.05, .6]); tw = q.uniform(-.35, .35)
        for lay, fo in enumerate((-.45, .30) if twin else (-.35,)):
            b = len(s.p)
            for j, p in enumerate(P):
                u = j / segs; d = unit(P[min(segs, j + 1)] - P[max(0, j - 1)]); m = np.cross(d, e); m = m if m[2] > 0 or j else -m; ee = e * math.cos(tw * u) + m * math.sin(tw * u); mm = unit(np.cross(ee, d)); mm = mm if mm[2] >= 0 else -mm; ww = w * (.86 if lay else 1)
                for k in (-1, 0, 1): s.add(p + ee * k * ww / 2 * math.cos(fo) + mm * abs(k) * ww / 2 * math.sin(fo) + [0, 0, -.10 * abs(k) * ww * (1 - lay)], unit(mm + [0, 0, .5] - ee * k * math.sin(fo) * .5), ((x0 + 3 + u * (cw - 6)) / W, (y0 + ch / 2 + k * (ch / 2 - 3)) / H), LEAF, c, .25 + .75 * u * u, (.55 + .45 * min(1, u * 2.2)) * (1 - .25 * t) * (.86 if lay else 1))
                if j:
                    for k in (0, 1): z = b + (j - 1) * 3 + k; s.f.append((z, z + 1, z + 4, z + 3))
            s.cards.append((b, segs, 'penca'))
    order(s); return s
def tuft():
    s = Plant(4)
    for i in range(3): a = i * 1.047; e = np.array([math.cos(a), math.sin(a), 0]); f = np.array([-e[1], e[0], 0]); s.card(f * .04 * (i - 1), (f[0] * .12, f[1] * .12, 1), f, 'yerba', 1, 1, .08, .0, rows=1)
    for i in range(len(s.p)): s.n[i] = unit(s.n[i] * [.25, .25, 0] + [0, 0, 1]); s.ao[i] = .42 + .58 * min(1, s.p[i][2] * 1.6)
    order(s); return s
def banana():
    s = Plant(6); q = s.q; s.pipe([(0, 0, -.1), (.02, 0, .7), (.05, .03, 1.7)], lambda u: .13 - .05 * u, 9, (.30, .30, .10), PLAIN)
    for i in range(9): a = i * 2.4; el = 1.25 - .10 * i; s.card((.05, .03, 1.62), (math.cos(a) * math.cos(el), math.sin(a) * math.cos(el), math.sin(el)), (-math.cos(a), -math.sin(a), 1.2), 'platano', q.uniform(1.9, 2.3), .62, -.22, .75 + .07 * i, rows=6)
    s.light(np.array([0, 0, 2.2]), np.array([1.7, 1.7, 1.3]), .35, .45); order(s); return s
def plain(s, ps, col): n = np.cross(np.subtract(ps[1], ps[0]), np.subtract(ps[-1], ps[0])); b = [s.add(p, n, (0, 0), PLAIN, col) for p in ps]; s.f.append(tuple(b))
def house(roof, wall, door=(.10, .16, .18)):                                          # seen from far away: a wooden house with its gable roof
    s = Plant(1); x, y, h, r = 2.6, 1.8, 2.3, 1.5
    for a, b in (((-x, -y), (x, -y)), ((x, -y), (x, y)), ((x, y), (-x, y)), ((-x, y), (-x, -y))): plain(s, [(*a, -.6), (*b, -.6), (*b, h), (*a, h)], wall)
    for i in (-1, 1): plain(s, [(i * x, -i * y, h), (i * x, i * y, h), (i * x, 0, h + r)], wall); plain(s, [(-i * (x + .3), i * -(y + .45), h - .35), (i * (x + .3), i * -(y + .45), h - .35), (i * (x + .3), 0, h + r + .04), (-i * (x + .3), 0, h + r + .04)], roof)
    for i in (-1, 1):
        for a, b, z0, z1 in ((-.45, .45, 0, 1.9), (-1.9, -1.1, .8, 1.7), (1.1, 1.9, .8, 1.7)): plain(s, [(a * i, i * -(y + .02), z0), (b * i, i * -(y + .02), z0), (b * i, i * -(y + .02), z1), (a * i, i * -(y + .02), z1)], door)
    s.wood = len(s.f); return s
def far():
    s = Plant(8); q = s.q; s.pipe([(0, 0, -.4), (0, .1, 1.3), (.1, 0, 2.6)], lambda u: .20 - .08 * u, 5, (.62, .55, .48)); mid = np.array([0, 0, 3.4]); rad = np.array([2.5, 2.3, 1.7])
    for c0, r, n in (((-.95, .3, 3.1), 1.35, 9), ((1.05, -.25, 3.25), 1.30, 9), ((.1, .9, 3.4), 1.25, 8), ((.05, -.7, 3.0), 1.2, 7), ((.1, .05, 4.25), 1.30, 11)):   # five heads of leaves, not one ball
        for i in range(n): z = 1 - 1.55 * (i + .5) / n; a = i * 2.4 + r * 9; k = math.sqrt(max(0, 1 - z * z)); v = np.array([k * math.cos(a), k * math.sin(a), z]); s.card(np.array(c0) + v * r * [1, 1, .8] * .62, unit(np.cross(v, [q.gauss(0, 1), q.gauss(0, 1), .4])), v, 'rama' if i % 3 else 'mata', 1.75, 1.75, -.25, .1, np.array((.74, .84, .72)) * q.uniform(.85, 1.1), 1, True)
    s.light(mid, rad, .72, .22); order(s); return s
def farpalm():
    s = fronds(10, 3.0, 1.1, 1.0, 1.0, 0, 5, 4, .3, False); s.p = [p + [0, 0, 7.4] for p in s.p]; k = len(s.p); s.pipe([(0, 0, -.4), (0, 0, 7.4)], lambda u: .15, 4, (.95, .90, .84)); order(s); return s
GREEN = (1, 1, 1)
PLANTS = dict(
    mango=lambda: grow(11, 5.0, 2.15, 1.65, 7, 4, 10, 'rama', 1.05, (.74, .86, .72), trunk=(.62, .54, .46)), almendro=lambda: grow(23, 5.0, 2.3, 1.45, 7, 4, 10, 'rama', 1.0, (.92, .96, .74), .38, .35, trunk=(.72, .66, .58)),
    flamboyan=lambda: grow(31, 5.0, 2.6, 1.05, 8, 4, 6, 'pluma', 1.15, (.78, .88, .72), .40, .7, ('flamboyan', 6), (.80, .74, .68), .16), retono=lambda: grow(41, 1.0, .40, .36, 3, 2, 5, 'mata', .30, (1.0, 1.05, .85), .5, tr=.018, trunk=(.7, .62, .52)),
    palma=lambda: fronds(17, 3.3, 1.15, 1.25, .95, .85, 3, 9, .15), coco=lambda: nuts(fronds(21, 3.7, 1.05, 1.2, 1.15, 0, 9, 9, .55)),
    mata=lambda: dome(5, 54, [('mata', 1)]), trinitaria=lambda: dome(6, 60, [('mata', .32), ('trinitaria', .68)], tall=1.5, size=.85), cayena=lambda: dome(7, 54, [('mata', .4), ('cayena', .6)]), helecho=lambda: dome(9, 26, [('helecho', 1)], tall=1.4, size=1.0),
    platano=banana, yerba=tuft, lejos=far, palejos=farpalm, bohio=lambda: house((.20, .145, .085), (.46, .38, .27)), casa=lambda: house((.26, .055, .035), (.62, .60, .52)))
def nuts(s):
    for i in range(7): a = i * .9; o = np.array([math.cos(a) * .17, math.sin(a) * .17, -.12 - .07 * (i % 2)]); s.pipe([o + [0, 0, z] for z in (.13, .09, 0, -.09, -.13)], lambda u: .11 * math.sin(math.pi * (.06 + .88 * u)), 7, (.20, .22, .06) if i % 3 else (.26, .15, .05), PLAIN)
    order(s); return s
_made = {}
def plant(n):
    if n not in _made: _made[n] = PLANTS[n]()
    return _made[n]
def solid(n, folder=os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/camino')):
    """the plant as a body that throws shade: small pieces wherever its leaf pictures are not see-through"""
    from PIL import Image
    s = plant(n); A = np.asarray(Image.open(folder + '/hojas.webp').convert('RGBA'))[..., 3]; out = []; G = 3 if len(s.cards) > 40 else 5
    for f in s.f:
        p = [s.p[i] for i in f]
        if s.k[f[0]] != LEAF: out.append(p); continue
        u = [np.array(s.uv[i]) for i in f]; at = lambda q, a, b: (q[0] * (1 - a) + q[1] * a) * (1 - b) + (q[3] * (1 - a) + q[2] * a) * b
        for i in range(G):
            for j in range(G):
                m = at(u, (i + .5) / G, (j + .5) / G)
                if A[min(H - 1, int(m[1] * H)), min(W - 1, int(m[0] * W))] > 110: out.append([at(p, a / G, b / G) for a, b in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))])
    return out
if __name__ == '__main__':
    vs, ts, info, nv, nt = [], [], {}, 0, 0
    for n in PLANTS:
        s = plant(n); T = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1); v = np.zeros(len(s.p), dtype=[('p', '<i2', 3), ('k', 'u1'), ('ao', 'u1'), ('uv', '<u2', 2), ('n', 'i1', 3), ('sw', 'u1'), ('c', 'u1', 3), ('_', 'u1')])
        v['p'] = np.round(T(np.array(s.p)) * 3200); v['k'] = s.k; v['ao'] = np.round(np.clip(s.ao, 0, 1) * 255); uv = np.array(s.uv); kk = np.array(s.k); v['uv'] = np.round(np.clip(np.where(kk[:, None] == BARK, uv / 8, uv), 0, 1) * 65535); v['n'] = np.round(T(np.array(s.n)) * 127); v['sw'] = np.round(np.clip(s.sw, 0, 1) * 255); v['c'] = np.round(np.clip(np.array(s.c) / 1.6, 0, 1) * 255)
        t = np.array([(f[0], f[k], f[k + 1]) for f in s.f for k in range(1, len(f) - 1)]).ravel(); wood = 3 * sum(len(f) - 2 for f in s.f[:s.wood]); u, inv = np.unique(v, return_inverse=True); t = inv.ravel()[t]; order_ = np.full(len(u), -1); seq = []
        for i in t:
            if order_[i] < 0: order_[i] = len(seq); seq.append(i)
        u = u[seq]; t = order_[t]; info[n] = dict(v=nv, i=nt, n=len(t), wood=wood); vs.append(u.tobytes()); ts.append(t.astype('<u2').tobytes()); nv += len(u); nt += len(t); print(f'{n:11s} {len(u):6d} corners {len(t) // 3:6d} faces')
    bufs = [b''.join(vs), b''.join(ts)]; h = json.dumps(dict(P=3200, stride=20, plants=info, sizes=[len(q) for q in bufs])).encode(); h += b' ' * (-len(h) % 4); open(sys.argv[1], 'wb').write(struct.pack('<I', len(h)) + h + b''.join(q + b'\0' * (-len(q) % 4) for q in bufs)); import gzip; print(os.path.getsize(sys.argv[1]) // 1024, 'KB', len(gzip.compress(open(sys.argv[1], 'rb').read())) // 1024, 'KB packed')
