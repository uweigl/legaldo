"""Leo, second model: every feather and solid part as plain numbers, for the browser (camino) and for Blender alike.
Blender axes: front is -Y, feet on z=0, about 3.5 units tall. Feathers have two poses: wings folded (A) and spread (B)."""
import numpy as np, math, json, struct, sys
rng = np.random.default_rng(1844)
V = lambda *a: np.array(a, float)
def unit(v): return v / max(1e-9, np.linalg.norm(v))
def lin(h):
    if isinstance(h, str): h = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
    return np.array(h, float)
BC, BR = V(0, .02, 1.16), V(.99, .87, 1.0)
HC, HR = V(0, -.04, 2.38), V(.95, .83, .86)
EY = [V(-.375, -.61, 2.40), V(.375, -.61, 2.40)]; ER = .325        # eyes: large, set into the face
SHO = [V(-.80, -.12, 1.74), V(.80, -.12, 1.74)]
BODY, HEAD, WR, WL, TAIL, EYE_R, EYE_L, LID_R, LID_L, FOOT = range(10)

# ---------- light that reaches a point (rays against the simple shape) ----------
_d = rng.normal(size=(96, 3)); _d /= np.linalg.norm(_d, axis=1)[:, None]
def ao(p, n, own=None):
    d = _d * np.sign(_d @ n)[:, None]; w = d @ n; o = p + n * .05; hit = np.zeros(len(d), bool)
    for c, r in ((BC, BR * .97), (HC, HR * .97), (SHO[0] + V(-.1, .1, -.6), V(.12, .5, .66)), (SHO[1] + V(.1, .1, -.6), V(.12, .5, .66))):
        q, e = (o - c) / r, d / r; a = (e * e).sum(1); b = e @ q; k = q @ q - 1
        if k <= 0: continue
        dis = b * b - a * k; t = (-b - np.sqrt(np.maximum(dis, 0))) / a; hit |= (dis > 0) & (t > 0) & (t < 2.2)
    up = np.where(d[:, 2] < 0, .72, 1.0)
    return float((w * ~hit * up).sum() / w.sum())

# ---------- feathers ----------
F = []
def frame(n, d, tilt):
    n = unit(n); d = unit(d - n * (d @ n)); c, s = math.cos(tilt), math.sin(tilt); d2 = d * c + n * s; n2 = n * c - d * s
    x = np.cross(d2, n2); m = np.stack([x, d2, n2], 1); return m
def quat(m):
    t = np.trace(m)
    if t > 0: s = math.sqrt(t + 1) * 2; q = [(m[2,1]-m[1,2])/s, (m[0,2]-m[2,0])/s, (m[1,0]-m[0,1])/s, s/4]
    else:
        i = int(np.argmax(np.diag(m))); j, k = (i+1) % 3, (i+2) % 3; s = math.sqrt(max(1e-9, 1 + m[i,i] - m[j,j] - m[k,k])) * 2
        q = [0]*4; q[i] = s/4; q[3] = (m[k,j]-m[j,k])/s; q[j] = (m[j,i]+m[i,j])/s; q[k] = (m[k,i]+m[i,k])/s
    return np.array(q)
def vary(c, k=.09): c = lin(c) * (1 + rng.uniform(-k, k)); return np.clip(c + rng.uniform(-.012, .012, 3), 0, 1)
def feather(part, p, n, d, L, W, base, tip, kind=0, tilt=.10, curl=.12, B=None, light=None, jit=.10, bar=0):
    """kind 0 soft down, 1 body feather, 2 flight feather; curl: how far the tip bends back to the skin, as part of L"""
    j = rng.uniform(-jit, jit); n = unit(n); d = unit(d - n * (d @ n)); sd = np.cross(d, n); d = unit(d + sd * j); L *= rng.uniform(.9, 1.1); W *= rng.uniform(.92, 1.08)
    q = quat(frame(n, d, tilt)); a = ao(p, n) if light is None else light
    if B is None: pB, qB = p, q
    else:
        pB, nB, dB, tB = B; qB = quat(frame(nB, dB, tB)); qB = qB if qB @ q >= 0 else -qB
    F.append(dict(part=part, p=p, q=q, pB=pB, qB=qB, L=L, W=W, base=vary(base), tip=vary(tip), kind=kind, curl=curl, ao=a, bar=bar))

BRN, DRK, MID, TAN, CRM, PALE = '#7d5a30', '#4a3219', '#94703f', '#bd985f', '#f4e3bf', '#e6cd9b'
def surf(c, r, th, a):
    s = V(math.sin(th) * math.cos(a), math.sin(th) * math.sin(a), -math.cos(th)); return c + s * r, unit(s / r)
def rows(c, r, n, t0, t1, across, stagger=True):
    for i in range(n):
        th = t0 + (t1 - t0) * i / (n - 1); k = max(5, int(across * math.sin(th)))
        for j in range(k):
            a = 2 * math.pi * (j + (.5 * (i % 2) if stagger else 0) + rng.uniform(-.16, .16)) / k; yield i, j, *surf(c, r, th + rng.uniform(-.012, .012), a)

def body():
    dn = V(0, .10, -1)
    for i, j, p, n in rows(BC, BR, 28, .16, math.pi * .83, 48):
        if any(abs(p[0]) > .80 and p[2] < 1.62 and p[2] > .72 and abs(p[1] - .06) < .33 for _ in (0,)): continue       # under the folded wing
        x, z = p[0], p[2]; bel = p[1] < .05 and (x / .70) ** 2 + ((z - 1.06) / .92) ** 2 < 1
        if bel:
            k = (x / .70) ** 2 + ((z - 1.06) / .92) ** 2; mark = (i * 3 + j) % 7 == 0 and .15 < k < .95 and z < 1.5
            feather(BODY, p, n, dn, .27, .235, CRM if k < .7 else PALE, '#fbf0d6' if not mark else '#b58a4e', 1, .07, .13, bar=1 if mark else 0)
        else:
            c = [BRN, BRN, MID, DRK][rng.integers(4)]; feather(BODY, p, n, dn, .30, .225, c, TAN if (i + j) % 3 else PALE, 1, .07, .14, bar=(i + j) % 2)
    for s in (-1, 1):                                                              # soft trousers over the legs
        for i in range(5):
            for j in range(13):
                a = 2 * math.pi * (j + .5 * (i % 2)) / 13; n = V(math.cos(a), math.sin(a), .1); p = V(s * .31, -.10, .22 + .055 * i) + n * V(.135 + .012 * i, .135 + .012 * i, 0)
                feather(BODY, p, n, V(0, 0, -1), .16, .11, PALE, CRM, 0, .05, .1, light=.55)
def head():
    beak = V(0, -.86, 2.2)
    for i, j, p, n in rows(HC, HR, 42, math.pi * .10, math.pi * .985, 66):
        e = min(EY, key=lambda q: np.linalg.norm(q - p)); s = 1 if e[0] > 0 else -1
        dx, dz = p[0] - e[0], p[2] - e[2]; r = math.hypot(dx, dz * 1.03); front = p[1] < -.18
        if front and np.linalg.norm(p - e) < ER * .985: continue
        if np.linalg.norm((p - beak) * V(1, .6, .9)) < .13: continue
        if front and r < (.62 if dz < .1 or abs(p[0]) < .16 else .62 - .5 * (dz - .1)):
            # the facial disc: soft plumes fanning out from each eye, cream inside, a dark fringe at its edge
            out = V(dx, .28 * r, dz) / r; mid = abs(p[0]) < .13
            if mid and p[2] > 2.3: feather(HEAD, p, n, V(p[0] * .6 + s * .02, .05, 1), .20, .125, CRM, PALE, 0, .10, .14); continue      # the light V between the brows
            brow = dz > .20 and dx * s < .32
            if r < .42: b, t = (CRM, PALE) if brow or dz < -.1 else (PALE, TAN)
            elif r < .53: b, t = (PALE, TAN) if brow else (TAN, MID)
            else: b, t = MID, DRK
            feather(HEAD, p, n, out, .13 if r < .30 else .19 if r < .53 else .17, .115, b, t, 0, .07, .12, jit=.16)
        else:
            top = p[2] > 2.72; d = V(p[0] * .35, .95, .12 if top and p[1] < -.1 else -.5) if p[1] < .35 else V(0, .25, -1)
            c = [BRN, MID, BRN, DRK][rng.integers(4)]; feather(HEAD, p, n, d, .22, .155, c, TAN if (i + j) % 2 else BRN, 1 if rng.random() < .6 else 0, .07, .15, bar=(i + j) % 3 == 0)
    for s in (-1, 1):                                                              # ear tufts: broad leaves, dark outside, light within
        b, t = V(s * .52, -.12, 2.98), V(s * .80, .02, 3.60); ax = unit(t - b); side = unit(np.cross(ax, V(0, -1, 0))) * s; fr = unit(np.cross(side * s, ax)); fr = fr if fr[1] < 0 else -fr
        N = 13
        for i in range(N):
            u = i / (N - 1); c = b + (t - b) * (u * .80 - .16) + V(s * .05, 0, 0) * math.sin(u * 3.1); r = .255 * (1 - u) ** .8 + .018; k = max(4, int(19 * (1 - u * .75)))
            for j in range(k):
                a = 2 * math.pi * (j + .5 * (i % 2)) / k; o = side * math.cos(a) + fr * math.sin(a) * .62; n = unit(side * math.cos(a) + fr * math.sin(a) * 1.3); inn = math.sin(a) > .35 and abs(math.cos(a)) < .72
                c0, c1 = (TAN, MID) if inn and u < .62 else (DRK, BRN) if math.sin(a) < 0 or abs(math.cos(a)) > .75 else (BRN, MID)
                feather(HEAD, c + o * r, n, ax - o * .34 * (1 - u * .5), .27 - .05 * u, .105, c0, c1, 1, .02, .10, light=.9 if u > .3 else .72, jit=.05)
def wings():
    for s, part in ((-1, WR), (1, WL)):
        S = SHO[(s + 1) // 2]
        def fold(y, z, out):                                                        # a point on the closed wing, lying on the flank
            k = max(.05, 1 - ((y - BC[1]) / (BR[1] * 1.06)) ** 2 - ((z - BC[2]) / (BR[2] * 1.04)) ** 2 * .55); x = BR[0] * math.sqrt(k) * 1.0 + out; p = V(s * x, y, z)
            return p, unit(V(s * 1.0, (y - .02) * .75, (z - 1.1) * .28))
        def span(t): return S + V(s * (2.05 * t), -.16 * math.sin(math.pi * min(1, t * 1.25)) + .10 * t * t, .10 * math.sin(math.pi * t))
        def fan(t): a = max(0, (t - .45) / .55) ** 1.25 * 1.28; return V(s * math.sin(a), math.cos(a), 0)
        # flight feathers: ten primaries at the hand, eleven secondaries along the arm
        for i in range(21):
            t = 1 - i / 21; prim = i < 10; L = (1.02 - .028 * abs(i - 3)) if prim else .80 - .012 * (i - 10)
            y = .50 - .042 * i; z = .98 + .020 * i; p, n = fold(y, z, .035 + .0035 * i); d = V(-s * .10, .30 - .018 * i, -1)
            pb = span(t * .97 + .03) + V(0, .06, -.004 * i)
            feather(part, p, n, d, L * (.72 if prim else .74), .185 if prim else .20, DRK if prim else '#5d4222', '#33220f' if prim else TAN, 2, .02, .07, (pb, V(0, .04, 1), fan(t), .0), light=.8, jit=.02, bar=2)
            F[-1]['LB'] = L * 1.0
        # three layers of coverts, over the wing and (when open) under it
        for face in (1, -1):
            for r, (off, z0, L, W, k, cb, ct) in enumerate(((.10, 1.06, .40, .185, 17, '#6a4a26', TAN), (.03, 1.24, .32, .17, 17, BRN, TAN), (-.03, 1.40, .26, .15, 16, MID, PALE), (-.08, 1.54, .22, .13, 14, BRN, TAN), (-.115, 1.66, .18, .12, 11, MID, BRN))):
                for i in range(k):
                    u = (i + .5 * (r % 2)) / (k - 1); hw = .47 * math.sqrt(max(.05, 1 - ((z0 - 1.12) / .66) ** 2)); y = .05 + hw - 2 * hw * u; p, n = fold(y, z0 + .02 * math.sin(i), .045 + .018 * r if face > 0 else -.03)
                    t = 1 - u * .97; pb = span(t) + V(0, off + .05, face * (.014 + .010 * r))
                    feather(part, p, n, V(-s * .05, .22 * (1 - u), -1), L, W, cb if face > 0 else PALE, ct if face > 0 else CRM, 1, .05, .10, (pb, V(0, .02, face), fan(t * .93), .03), light=(.62 + .08 * r) if face > 0 else .6, jit=.05, bar=(i + r) % 2 if face > 0 else 0)
            for i in range(26):                                                    # the rounded shoulder and leading edge
                u = i / 25; a = u * 2.6 - 1.3; p, n = fold(.05 - .40 * math.sin(a), 1.66 + .10 * math.cos(a), .10 if face > 0 else 0); t = 1 - u
                feather(part, p, n, V(0, .1, -1), .17, .11, BRN, MID, 0, .06, .16, (span(t) + V(0, -.045, face * .03), V(0, -.7, face), V(s * .3, 1, 0), .05), light=.95, jit=.12)
def tail():
    for j in range(9):
        u = (j - 4) / 4; p = V(u * .24, .70 - abs(u) * .06, .60); n = V(u * .25, .55, .85); d = V(u * .32, .78, -.62)
        feather(TAIL, p, n, d, .74 - .08 * abs(u), .2, DRK, TAN, 2, .02, .05, light=.7, jit=.02, bar=2)
        feather(TAIL, p + V(0, .02, .06), n, d, .36, .19, BRN, TAN, 1, .05, .08, light=.75, bar=1)

# ---------- solids: vertices with normal, colour, material ----------
M = []      # each: verts, normals, colours, faces, mat, part, ao
MATS = dict(skin=0, gloss=1, cloth=2, horn=3, eye=4, tie=5, glass=6, lid=7)
def solid(v, f, col, mat, part, light=None, nn=None):
    v = np.asarray(v, float); f = np.asarray(f, int); t = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]) if f.shape[1] == 4 else f
    if nn is None:
        nn = np.zeros_like(v); fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); [np.add.at(nn, t[:, k], fn) for k in range(3)]; nn /= np.maximum(1e-9, np.linalg.norm(nn, axis=1))[:, None]
    c = np.tile(lin(col), (len(v), 1)) if isinstance(col, str) else np.asarray(col, float)
    M.append(dict(v=v, n=nn, c=c, f=t, mat=MATS[mat], part=part, ao=np.array([ao(p, n) for p, n in zip(v, nn)]) if light is None else np.full(len(v), light)))
def grid(fn, nu, nv, wrap=False):
    v = [fn(i / (nu if wrap else nu - 1), j / (nv - 1)) for j in range(nv) for i in range(nu)]; m = nu if wrap else nu - 1
    return np.array(v), [(j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i) for j in range(nv - 1) for i in range(m)]
def ellip(c, r, col, mat, part, nu=28, nv=18, light=None):
    v, f = grid(lambda u, w: c + V(math.cos(2 * math.pi * u) * math.sin(math.pi * w), math.sin(2 * math.pi * u) * math.sin(math.pi * w), -math.cos(math.pi * w)) * r, nu, nv, True); solid(v, f, col, mat, part, light, np.array([unit((p - c) / (np.asarray(r) * r)) for p in v]))
def tube(path, rad, col, mat, part, k=10, light=None, flat=1.0, closed=False, up=V(0, 0, 1)):
    n = len(path); vs = []
    for i, p in enumerate(path):
        d = unit((path[(i + 1) % n] if closed or i < n - 1 else path[i]) - (path[i - 1] if closed or i else path[i])); a = np.cross(d, up); a = unit(a if np.linalg.norm(a) > .05 else np.cross(d, V(0, 1, 0))); b = np.cross(a, d); r = rad(i / max(1, n - 1)) if callable(rad) else rad
        vs += [p + a * math.cos(q) * r + b * math.sin(q) * r * flat for q in np.arange(k) * 2 * math.pi / k]
    m = n if closed else n - 1; solid(vs, [(i * k + j, i * k + (j + 1) % k, ((i + 1) % n) * k + (j + 1) % k, ((i + 1) % n) * k + j) for i in range(m) for j in range(k)], col, mat, part, light)

def solids():
    for c, r, part in ((BC, BR * .985, BODY), (HC, HR * .985, HEAD)):          # what shows between two feathers is the same colour, in shade
        ellip(c, r, '#5c4224', 'skin', part, 48, 32); m = M[-1]; x, z = m['v'][:, 0], m['v'][:, 2]; f = m['v'][:, 1] < 0
        pale = f & (((x / .68) ** 2 + ((z - 1.06) / .9) ** 2 < 1) if part == BODY else (np.minimum(np.hypot(x - .375, z - 2.4), np.hypot(x + .375, z - 2.4)) < .47)); m['c'][pale] = lin('#c9a873')
    for s, e, pe, pl in ((-1, EY[0], EYE_R, LID_R), (1, EY[1], EYE_L, LID_L)):
        ellip(e, V(ER, ER, ER), '#ffffff', 'eye', pe, 40, 28, 1.0)
        # the socket: a soft dark rim the eye sits in
        tube([e + V(math.cos(a) * .300, -.118, math.sin(a) * .300) for a in np.arange(40) * 2 * math.pi / 40], .036, '#d9bd88', 'cloth', HEAD, 8, .85, closed=True, up=V(0, 1, 0))
        v, f = grid(lambda u, w: e + V(math.cos(math.pi * u), -math.sin(math.pi * u) * math.sin(math.pi * .5 * w), math.sin(math.pi * u) * math.cos(math.pi * .5 * w)) * (ER * 1.035), 25, 13)
        solid(v, f, '#9a7443', 'lid', pl, .95, np.array([unit(p - e) for p in v]))
        c0 = e + V(s * .004, -.338, -.005); R = .334; ring = [c0 + V(math.cos(a) * R, abs(math.cos(a)) * (.10 if math.cos(a) * s > 0 else .0) * abs(math.cos(a)), math.sin(a) * R) for a in np.arange(72) * 2 * math.pi / 72]
        tube(ring, .036, '#0f3076', 'gloss', HEAD, 12, 1.0, closed=True, up=V(0, 1, 0))
        tube([c0 + V(s * (R + .005), .10, .06), c0 + V(s * (R + .10), .16, .07), c0 + V(s * (R + .175), .34, .075), c0 + V(s * (R + .165), .62, .07), c0 + V(s * (R + .10), .90, .03)], .032, '#0f3076', 'gloss', HEAD, 10, .95)
        v, f = grid(lambda u, w: c0 + V(math.cos(2 * math.pi * u) * R * w * .985, -.035 * (1 - w * w), math.sin(2 * math.pi * u) * R * w * .985), 40, 6, True); solid(v, f, '#ffffff', 'glass', HEAD, 1.0)
    br = [V(x, -.955 - .03 * (1 - (x / .07) ** 2), 2.475 + .035 * (1 - (x / .07) ** 2)) for x in np.linspace(-.07, .07, 9)]; tube(br, .030, '#0f3076', 'gloss', HEAD, 10, 1.0)
    # beak: two halves, the upper hooked over the lower, a ridge along the top
    def upper(u, w):
        a = 2 * math.pi * u; r = .19 * (1 - w ** 1.55) * (.70 + .30 * min(1, w / .28)) + .004; y = -.79 - .25 * math.sin(min(1, w * 1.08) * 1.75) + .06 * w * w; z = 2.255 - .47 * w ** 1.22
        return V(math.cos(a) * r * (1.0 - .12 * math.sin(a)), y - math.sin(a) * r * .85 - .03 * max(0, math.sin(a)) ** 6 * (1 - w), z + r * .30 * math.sin(a) * (1 - w))
    v, f = grid(upper, 32, 20, True); g = np.array([[1.0, .52, .17]]) * 1.0; w = np.repeat(np.linspace(0, 1, 20), 32)[:, None]; solid(v, [q[::-1] for q in f], (1 - w ** 1.4) * np.array([.98, .55, .20]) + w ** 1.4 * np.array([.78, .22, .07]), 'horn', HEAD, 1.0)
    v, f = grid(lambda u, w: V(math.cos(2 * math.pi * u) * (.125 * (1 - w ** 1.6) + .003), -.84 - .09 * math.sin(w * 1.6) - math.sin(2 * math.pi * u) * .09 * (1 - w ** 1.6), 2.055 - .17 * w), 24, 10, True); solid(v, [q[::-1] for q in f], '#b8431a', 'horn', HEAD, .6)
    for s in (-1, 1): ellip(V(s * .062, -1.012, 2.19), V(.017, .012, .026), '#5e2008', 'horn', HEAD, 10, 7, .7)
    # collar: a cloth band that dips in front, with its fold, the shirt tips and the tie
    def neck(a, r): return V(math.sin(a) * (.825 * r), -math.cos(a) * .785 * r - .01, 0)
    def band(u, w):
        a = 2 * math.pi * u; f = (1 + math.cos(a)) / 2; prof = [(1.0, -.10), (1.03, -.085), (1.04, -.015), (1.015, .055), (.975, .08), (.93, .05)]; k = w * 5; i = min(4, int(k)); q = k - i
        r = prof[i][0] * (1 - q) + prof[i + 1][0] * q; z = prof[i][1] * (1 - q) + prof[i + 1][1] * q; return neck(a, r * (1 + .012 * math.sin(a * 9) * (1 - f))) + V(0, 0, 1.80 - .085 * f ** 2 + z)
    v, f = grid(band, 96, 16, True); c = np.array([lin('#173f88') * (1.25 if j in (3, 11) else 1.0) for j in range(16) for _ in range(96)]); solid(v, f, c, 'cloth', BODY)
    def front(x, z): return -.02 - .87 * math.sqrt(max(.02, 1 - (x / 1.0) ** 2 - ((z - 1.16) / 1.02) ** 2)) if z < 1.6 else -.02 - .87 * math.sqrt(max(.02, 1 - x * x - .186)) - (z - 1.6) * -.02
    for s in (-1, 1):
        pts = [V(s * .015, 0, 1.80), V(s * .37, 0, 1.835), V(s * .30, 0, 1.60), V(s * .075, 0, 1.655)]
        def tip(u, w): p = (pts[0] * (1 - u) + pts[1] * u) * (1 - w) + (pts[3] * (1 - u) + pts[2] * u) * w; p[1] = -.862 + .30 * p[0] ** 2 - .035 * math.sin(math.pi * u) * w - .045 * w; return p
        for back in (0, 1):
            v, f = grid(lambda u, w: tip(u, w) + V(0, .028 * back, 0), 10, 8); solid(v, f if (s > 0) != bool(back) else [q[::-1] for q in f], '#f6f3ea', 'cloth', BODY, 1.0)
    def tie(u, w, back=0):
        x = u * 2 - 1; z = 1.70 - .70 * w; hw = (.062 + .095 * min(1, w / .82) ** 1.1) if w < .82 else .157 * (1 - (w - .82) / .18); z += (abs(x) * .0 if w < .82 else 0)
        y = front(0, z) - .055 - .02 * w; return V(x * hw, y + .035 * x * x + back * .03, z)
    for back in (0, 1): v, f = grid(lambda u, w: tie(u, w, back), 11, 40); solid(v, f if back == 0 else [q[::-1] for q in f], '#c4152a', 'tie', BODY, 1.0)
    def knot(u, w): a = 2 * math.pi * u; r = .098 - .036 * w + .010 * math.sin(math.pi * w); return V(math.cos(a) * r, -.905 + math.sin(a) * r * .62 - .02 * math.sin(math.pi * w), 1.80 - .135 * w)
    v, f = grid(knot, 20, 8, True); solid(v, [q[::-1] for q in f], '#c4152a', 'tie', BODY, .95)
    ellip(V(0, -.905, 1.80), V(.093, .056, .03), '#c4152a', 'tie', BODY, 18, 8, 1.0)
    # feet: a short leg, four toes with pads, curved claws
    for s in (-1, 1):
        x = s * .31; tube([V(x, -.10, .32), V(x, -.12, .20), V(x, -.14, .09)], lambda u: .085 - .012 * u, '#d98a26', 'horn', FOOT, 12, .55)
        for a, L in ((-34, .33), (2, .37), (36, .32), (176, .20)):
            a = math.radians(a + s * -4); d = V(math.sin(a), -math.cos(a), 0); o = V(x, -.14, .075); path = [o + d * (L * u) + V(0, 0, .028 * math.sin(math.pi * u) - .022 * u) for u in np.linspace(0, 1, 12)]
            tube(path, lambda u: (.066 - .014 * u) * (1 + .10 * abs(math.sin(u * math.pi * 3.5))), '#e0912a', 'horn', FOOT, 12, .75); e = path[-1]
            tube([e + d * (.13 * u) + V(0, 0, .022 * math.sin(math.pi * u) - .045 * u * u) for u in np.linspace(-.1, 1, 8)], lambda u: .036 * (1 - u ** 1.6) + .003, '#2a1d14', 'gloss', FOOT, 9, .8)

def build(): body(); head(); wings(); tail(); solids()

def pack(path):
    """header (JSON) + buffers; axes turned for the browser: x, up = z, towards the viewer = -y"""
    T = lambda p: np.stack([p[..., 0], p[..., 2], -p[..., 1]], -1); n = len(F); P = 8000
    A = lambda k: np.array([f[k] for f in F], float); h = math.sqrt(.5)
    def q(k): x, y, z, w = A(k).T; return h * np.stack([x - w, y + z, z - y, w + x], 1)      # the turn (x, y, z) -> (x, z, -y) set before the feather's own
    lb = np.array([f.get('LB', f['L']) for f in F])
    d = np.zeros(n, dtype=[('a', '<i2', 3), ('b', '<i2', 3), ('qa', '<i2', 4), ('qb', '<i2', 4), ('s', '<u2', 3), ('c', 'u1', 3), ('part', 'u1'), ('t', 'u1', 3), ('kind', 'u1'), ('x', 'u1', 3), ('_', 'u1', 3)])
    d['a'] = np.round(T(A('p')) * P); d['b'] = np.round(T(A('pB')) * P); d['qa'] = np.round(q('q') * 32767); d['qb'] = np.round(q('qB') * 32767); d['s'] = np.round(np.stack([A('L'), A('W'), lb], 1) * 20000)
    d['c'] = np.round(A('base') * 255); d['t'] = np.round(A('tip') * 255); d['part'] = A('part'); d['kind'] = A('kind'); d['x'] = np.stack([np.round(A('ao') * 255), np.round(A('curl') * 255), A('bar') * 60 + rng.integers(0, 40, n)], 1)
    vs = sum(len(m['v']) for m in M); v = np.zeros(vs, dtype=[('p', '<i2', 3), ('part', 'u1'), ('mat', 'u1'), ('n', 'i1', 3), ('ao', 'u1'), ('c', 'u1', 4)]); ix = []; o = 0; glass = []
    for m in M:
        k = len(m['v']); w = v[o:o + k]; w['p'] = np.round(T(m['v']) * P); w['part'] = m['part']; w['mat'] = m['mat']; w['n'] = np.round(T(m['n']) * 127); w['ao'] = np.round(np.clip(m['ao'], 0, 1) * 255); w['c'][:, :3] = np.round(np.clip(m['c'], 0, 1) * 255); (glass if m['mat'] == MATS['glass'] else ix).append(m['f'].ravel() + o); o += k
    i0 = np.concatenate(ix).astype('<u2'); i1 = np.concatenate(glass).astype('<u2')
    bufs = [d.tobytes(), v.tobytes(), i0.tobytes(), i1.tobytes()]; h = json.dumps(dict(P=P, feathers=n, stride=d.dtype.itemsize, verts=vs, vstride=v.dtype.itemsize, idx=len(i0), glass=len(i1), eyes=[T(e).tolist() for e in EY], er=ER, sho=[T(e).tolist() for e in SHO], head=T(HC - V(0, 0, .55)).tolist(), sizes=[len(b) for b in bufs])).encode(); h += b' ' * (-len(h) % 4)
    open(path, 'wb').write(struct.pack('<I', len(h)) + h + b''.join(b + b'\0' * (-len(b) % 4) for b in bufs)); print(n, 'feathers', vs, 'verts', len(i0) // 3, 'tris', sum(map(len, bufs)) // 1024, 'KB')
if __name__ == '__main__': build(); pack(sys.argv[1])
