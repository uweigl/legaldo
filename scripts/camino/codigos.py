"""1884-1928: the harbour in the morning. The quay on the left with its warehouses, the ship on the right."""
from kit import *
rnd.seed(1884)
mats(ground=('cob', 2.0, 3.0, 0), earth=('sand', 3.2, 2.0))
ST.update(coco=1, sun=(-.66, .30, -.56), water=(4.2, -140, 170, 60, -1.25), door=(.6, 43.6, 0, 0))
E = 4.2                                                                             # the edge of the quay
for i in range(12):
    for j in range(5): a, b = -X + j * 1.52, -X + (j + 1) * 1.52; quad([(a, -14 + i * 5, 0), (min(b, 3.75), -14 + i * 5, 0), (min(b, 3.75), -9 + i * 5, 0), (a, -9 + i * 5, 0)], COB, '#e4d6bd', 40)
y = -14
while y < 46: l = rnd.uniform(1.1, 1.7); box((3.7, y, -.05), (E, min(46, y + l) - .008, .10 + rnd.uniform(-.008, .008)), STONE, shade('#d9caa8', rnd.uniform(.9, 1.06)), 20, skip='b'); y += l
quad([(E - .02, 46, -3), (E - .02, -14, -3), (E - .02, -14, .03), (E - .02, 46, .03)][::-1], STONE, '#9c937c', 60)
quad([(E, 46, -3), (-60, 46, -3), (-60, 46, 0), (E, 46, 0)], STONE, '#9c937c', 60); ground(-60, -X, 41, 46, 0, EARTH, '#d9cdb4', 14)
# ---------- warehouses and houses ----------
for a, b, h, lay, tint, holes in [(-14, -3.2, 5.0, PLAS, '#e6cf9d', [('arch', -8.5, 2.4, 3.2, 0)]), (-3.2, 6.4, 5.6, STONE, '#f2e2c4', [('arch', .4, 2.5, 3.3, 0), ('win', 4.4, 1.0, 1.4, 1.5)]), (6.4, 12.6, 4.4, PLAS, '#a9bdb9', [('door', 8.2, 1.3, 2.5, 0), ('win', 10.9, 1.0, 1.4, 1.05)]),
                                  (12.6, 21.6, 5.4, STONE, '#ecdab8', [('open', 16.4, 3.0, 3.6, .02), ('win', 20.0, .95, 1.3, 1.6)]), (21.6, 28.2, 4.5, PLAS, '#dd9f80', [('door', 23.4, 1.3, 2.5, 0), ('win', 26.2, 1.05, 1.4, 1.05)]), (28.2, 33.6, 5.0, PLAS, '#d9b77c', [('open', 30.8, 2.0, 2.7, .02)]), (33.6, 41, 4.1, PLAS, '#8fb0b4', [('door', 36.6, 1.35, 2.5, 0), ('win', 39.4, 1.05, 1.4, 1.05)])]:
    front(-1, a, b, h, lay, tint, holes); roof(-1, a, b, h)
quad([(-X, 41, 0), (-12, 41, 0), (-12, 41, 5), (-X, 41, 4.1)][::-1], PLAS, '#8fb0b4')
for a, b, h in ((13.2, 21.0, 4.6), (28.8, 33.0, 4.2)):                               # the two open rooms
    x0, x1 = -9.0, -X - .34; quad([(x0, a, .01), (x1 + .34, a, .01), (x1 + .34, b, .01), (x0, b, .01)], EARTH, '#c9b592'); quad([(x0, a, 0), (x0, b, 0), (x0, b, h), (x0, a, h)], PLAS, '#cbb894'); quad([(x0, a, 0), (x1, a, 0), (x1, a, h), (x0, a, h)][::-1], PLAS, '#cbb894'); quad([(x1, b, 0), (x0, b, 0), (x0, b, h), (x1, b, h)][::-1], PLAS, '#cbb894'); quad([(x0, a, h), (x1, a, h), (x1, b, h), (x0, b, h)][::-1], WOOD, '#8a6a4a')
# ---------- the ship and what comes off it ----------
with at((7.35, 16.5, -1.25), 90):                                                     # a two-masted schooner; along x, bow at +x
    LL, BB = 12.0, 2.75; ks = np.linspace(-1, 1, 33); js = np.linspace(0, 1, 10)
    beam = lambda u: BB * (1 - max(0, u) ** 2.6) ** .75 * (1 - .32 * max(0, -u) ** 3); top = lambda u: 2.15 + .55 * max(0, u) ** 2.2 + .75 * max(0, -u) ** 2
    def hull(u, t, s): w = beam(u) * (math.sin(t * math.pi / 2) ** .55 * .93 + .07 * t) * (.35 + .65 * t if u > .9 else 1); return np.array([u * LL + (.9 * t * max(0, u) ** 4), s * max(.03, w), -.9 + (top(u) + .9) * t])
    for s in (-1, 1):
        G2 = [[hull(u, t, s) for t in js] for u in ks]; NN = [[None] * 10 for _ in ks]
        for i in range(33):
            for j in range(10): du = G2[min(32, i + 1)][j] - G2[max(0, i - 1)][j]; dt = G2[i][min(9, j + 1)] - G2[i][max(0, j - 1)]; NN[i][j] = unit(np.cross(du, dt) * -s)
        for i in range(32):
            for j in range(9):
                q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]; q = q if s < 0 else q[::-1]; c = '#3a2a1f' if j < 5 else '#6d4a30' if j < 8 else '#d9c79a'
                quad([G2[a][b] for a, b in q], WOOD, c, 60, uv=[(b * .42, a * .5) for a, b in q], ns=[NN[a][b] for a, b in q])
            u0, u1 = ks[i], ks[i + 1]; p0, p1 = hull(u0, 1, s), hull(u1, 1, s); q = [p0 * [1, .97, 1], p1 * [1, .97, 1], p1 * [1, .97, 1] - [0, 0, .55], p0 * [1, .97, 1] - [0, 0, .55]]; quad(q if s < 0 else q[::-1], WOOD, '#a98457', 20)
        pipe([hull(u, 1, s) + [0, 0, .03] for u in ks], .06, WOOD, '#a5794f', 60, 6); pipe([hull(u, .78, s) * [1, 1.015, 1] for u in ks], .045, WOOD, '#c9a24b', 60, 5)
    for i in range(32): u0, u1 = ks[i], ks[i + 1]; a, b = beam(u0) * .95, beam(u1) * .95; z0, z1 = top(u0) - .5, top(u1) - .5; quad([(u0 * LL, -a, z0), (u1 * LL, -b, z1), (u1 * LL, b, z1), (u0 * LL, a, z0)], WOOD, '#c9a06c', 20)
    b = beam(-1); quad([(-LL, b, -.6), (-LL, -b, -.6), (-LL, -b, top(-1)), (-LL, b, top(-1))], WOOD, '#5a3d29', 50)
    for i in range(3): box((-LL - .03, -1.05 + i * .85, 1.6), (-LL, -.6 + i * .85, 2.15), FLAT, '#e8d9ae', 120)
    box((-9.6, -1.4, 1.9), (-6.4, 1.4, 3.15), WOOD, '#b98a5c', 30); box((-9.8, -1.6, 3.15), (-6.2, 1.6, 3.25), WOOD, '#6d4a30', 30); [box((-9.2 + k * 1.05, -1.43, 2.35), (-8.6 + k * 1.05, -1.4, 2.85), FLAT, '#27313a', 170) for k in range(3)]
    box((-1.2, -.9, 1.6), (1.0, .9, 2.05), WOOD, '#8f6c45', 20); pipe([(LL * .92, 0, 2.7), (LL + 3.6, 0, 4.0)], lambda u: .13 - .07 * u, WOOD, '#c9a06c', 50, 8)
    M2 = [(4.4, 13.2), (-3.2, 14.6)]
    for mx, mh in M2:
        pipe([(mx, 0, 1.4), (mx - .25, 0, mh)], lambda u: .20 - .11 * u, WOOD, '#c08a5c', 60, 10); pipe([(mx - .2, 0, 3.6), (mx - 6.1, 0, 3.9)], .09, WOOD, '#c08a5c', 50, 7); pipe([(mx - .2, 0, 10.2), (mx - 4.6, 0, 12.2)], .07, WOOD, '#c08a5c', 50, 7)
        pipe([(mx - .3 - 5.6 * v, .03 * math.sin(v * 20), 3.98 + .3 * v + .05 * math.sin(v * 31)) for v in np.linspace(0, 1, 24)], lambda u: .25 * (1 - .35 * u) * (1 + .10 * math.sin(u * 60)), FLAT, '#e6d8b4', 5, 10)      # sails lie furled along the boom
        for v in np.linspace(.06, .94, 9): pipe([(mx - .3 - 5.6 * v, .27 * math.cos(a) * (1 - .3 * v), 3.98 + .3 * v + .27 * math.sin(a) * (1 - .3 * v)) for a in np.linspace(0, 6.283, 9)], .014, FLAT, '#8a744c', 0, 4)
        for yz, yw in ((mh * .74, 3.0),):
            pipe([(mx + .1, -yw, yz), (mx + .1, yw, yz)], .07, WOOD, '#c08a5c', 50, 7); pipe([(mx + .12, y, yz + .13 + .04 * math.sin(y * 9)) for y in np.linspace(-yw * .92, yw * .92, 18)], lambda u: .15 * (1 + .12 * math.sin(u * 50)), FLAT, '#efe2c0', 5, 8)
        for s in (-1, 1):                                                             # shrouds with their steps
            ft = [np.array([mx - .9 + k * .55, s * beam((mx) / LL) * .99, top(mx / LL) + .05]) for k in range(4)]; hd = np.array([mx - .2, s * .1, mh * .76]); [pipe([f, hd], .018, FLAT, '#4a3c28', 0, 4) for f in ft]
            for z in np.linspace(.07, .82, 13): pipe([ft[0] + (hd - ft[0]) * z, ft[3] + (hd - ft[3]) * z], .010, FLAT, '#6a5838', 0, 3)
        pipe([(mx - .2, 0, 10.4), (mx - 4.5, 0, 12.1)], .012, FLAT, '#4a3c28', 0, 3); pipe([(mx - .25, 0, mh * .97), (mx - 5.9, 0, 4.0)], .012, FLAT, '#4a3c28', 0, 4)
    for a, b in (((4.15, 0, 13), (LL + 3.5, 0, 4.0)), ((4.15, 0, 9.8), (LL + 1.2, 0, 3.1)), ((4.15, 0, 13), (-3.4, 0, 11.4)), ((-3.45, 0, 14.4), (-LL + .1, 0, 3.0))): pipe([a, b], .016, FLAT, '#4a3c28', 0, 4)
with at((3.9, 9.9, .10), 0): box((0, -.4, 0), (.05, .4, .02), WOOD, '#8f6c45')
for i in range(7): x0, x1 = 3.5 + i * .27, 3.5 + (i + 1) * .27; quad([(x0, 9.4, .12 + i * .13), (x1 - .02, 9.4, .12 + (i + 1) * .13), (x1 - .02, 10.3, .12 + (i + 1) * .13), (x0, 10.3, .12 + i * .13)], WOOD, '#b0895c', 20)
def bollard(y): lathe((3.95, y, .08), [(.17, 0), (.14, .06), (.11, .30), (.18, .36), (.18, .44), (.02, .47)], FLAT, '#3a3836', 110, 14)
for y in (-4, 4.6, 12.4, 20.4, 28, 36): bollard(y)
pipe([(3.95, 12.4, .40), (5.2, 13.6, .30), (5.4, 14.6, 1.0)], .025, FLAT, '#b89a63', 0, 6); pipe([(3.95, 20.4, .40), (4.5, 19.8, .5), (4.75, 19.0, 1.0)], .025, FLAT, '#b89a63', 0, 6); rope((3.35, 13.3, .0)); rope((3.2, 27.0, 0), .28)
# 1: the crate of the codes, its lid off
with at((2.35, 8.7, 0), 12):
    w, d, h = .56, .42, .62; c = '#c09a68'
    for sx in (-1, 1):
        for i in range(3): box((sx * w - .02, -d, .03 + i * .2), (sx * w + .02, d, .21 + i * .2), WOOD, shade(c, rnd.uniform(.85, 1.1)), 20)
    for sy in (-1, 1):
        for i in range(3): box((-w, sy * d - .02, .03 + i * .2), (w, sy * d + .02, .21 + i * .2), WOOD, shade(c, rnd.uniform(.85, 1.1)), 20)
        for sx in (-1, 1): box((sx * (w - .05) - .05, sy * (d + .035) - .015, 0), (sx * (w - .05) + .05, sy * (d + .035) + .015, .66), WOOD, shade(c, .8), 20, True)
    box((-w, -d, .02), (w, d, .30), FLAT, '#8f7a44')
    for i in range(240): p = np.array([rnd.uniform(-w + .03, w - .03), rnd.uniform(-d + .03, d - .03), rnd.uniform(.30, .40)]); a = rnd.uniform(0, 6.3); e = np.array([math.cos(a), math.sin(a), rnd.uniform(-.2, .6)]) * .10; s = np.array([-math.sin(a), math.cos(a), 0]) * .006; quad([p - s, p + s, p + e], FLAT, shade('#d9bd72', rnd.uniform(.7, 1.15)), ns=[(0, 0, 1)] * 3)
    books((-.44, -.20, .34), 6, 0, ('#7a2b22', '#6d2a20', '#84352a', '#5e231c'), .36); tome((.24, .05, .44), .25, .34, .07, '#7a2b22', 24); tome((.22, .06, .51), .24, .33, .06, '#274a3c', 8)
    with at((-.9, .1, 0), 0): [box((-.05 + .0 * i, -.42 + i * .22, .02), (-.02, -.22 + i * .22, 1.05), WOOD, shade(c, rnd.uniform(.85, 1.1)), 20, True) for i in range(4)]
barrel((3.1, 10.75, 0), .84, .28); barrel((2.9, 12.0, 0), .84, .28); barrel((3.35, 11.45, .0), .80, .27); crate((1.9, 11.6, 0), .74); crate((1.95, 11.65, .60), .5); crate((3.0, 6.6, 0), .66); sack((3.2, 5.55, 0), .38, .5); sack((2.9, 5.3, 0), .36, .5); sack((3.25, 5.2, .0), .33, .42, '#bfa272')
prop('hand_truck', (-2.95, 5.4, 0), 100, 1.2, tris=1200); prop('wicker_basket_01', (-3.1, 8.9 - 2.5, 0), 0, .34, tris=900); crate((-3.2, 1.2, 0), .8); crate((-3.15, 2.1, 0), .62); crate((-3.2, 1.3, .64), .5); barrel((-3.25, -1.4, 0)); barrel((-3.2, 10.0 - 1.9 + 4.2, 0), .8, .26)
# 2: a boat paid for and half built, under the arch
with at((-3.05, 16.6, .52), 90):
    L2 = 1.65; keel = [(u * L2, 0, .10 * abs(u) ** 3) for u in np.linspace(-1, 1, 11)]; pipe(keel, .045, WOOD, '#a98457', 10, 6); pipe([keel[-1], (L2 * 1.10, 0, .66)], .04, WOOD, '#a98457', 10, 6); pipe([keel[0], (-L2 * 1.06, 0, .62)], .04, WOOD, '#a98457', 10, 6)
    def rib(u, a): w = .56 * (1 - abs(u) ** 2.4) + .03; return np.array([u * L2 * (1 + .06 * a), math.sin(a * 1.45) * w, .06 + .56 * (1 - math.cos(a * 1.45)) ** .9 + .08 * abs(u) ** 2 * a])
    for u in np.linspace(-.86, .86, 11):
        for s in (-1, 1): pipe([rib(u, a) * [1, s, 1] for a in np.linspace(0, 1, 6)], .021, WOOD, '#c09a68', 10, 5)
    for k in range(4):                                                              # planks on one side only, the last one short
        for i in range(10):
            if k == 3 and i > 4: continue
            u0, u1 = -.97 + i * .194, -.97 + (i + 1) * .194; a0, a1 = .06 + k * .2, .06 + (k + 1) * .2 - .012; f = lambda u, a: rib(u, a) * [1, -1, 1] + np.array([0, -.026, -.005]); q = [f(u0, a0), f(u1, a0), f(u1, a1), f(u0, a1)]; quad(q, WOOD, shade('#cda571', .92 + .05 * (k % 2)), 20); quad([v + [0, .02, 0] for v in q][::-1], WOOD, '#a98457', 10)
for y in (15.6, 17.6):                                                              # trestles
    box((-3.65, y - .05, .40), (-2.45, y + .05, .50), WOOD, '#8f6c45', 10); [pipe([(x, y - .22, 0), (x, y, .42), (x, y + .22, 0)], .03, WOOD, '#8f6c45', 10, 5) for x in (-3.5, -2.6)]
prop('handsaw_wood', (-2.3, 15.0, .0), 60, tris=600, scale=1.0); box((-2.75, 18.45, 0), (-2.05, 18.95, .5), WOOD, '#a98457', 20); prop('hand_plane_no4', (-2.3, 18.6, .5), 30, tris=700)
for i in range(7): box((-3.7, 13.6 + .0 * i, .02 + i * .05), (-3.35, 15.2 - .1 * (i % 3), .06 + i * .05), WOOD, shade('#c9a06c', rnd.uniform(.85, 1.1)), 10)
for i in range(9): lathe((-2.52 + .05 * (i % 3), 18.55 + .03 * i % .09, .5 + .006 * (i // 3)), [(.001, 0), (.019, 0), (.019, .005), (.001, .005)], FLAT, '#d1a23c', 200, 10)
# 3: the table of the surveyor
prop('WoodenTable_01', (2.75, 24.2, 0), 90, .78, tris=900); T = .78; sheet('plano', (2.62, 24.0, T + .006), .84, .60, 'up', -90, .0); prop('seadogs_compass', (2.62, 24.62, T), 40, .055, tris=900); prop('WoodenChair_01', (3.35, 25.3, 0), 200, .92, tris=900)
pipe([(2.42, 23.55, T + .008), (3.0, 23.62, T + .008)], .012, FLAT, '#b98a3c', 60, 6); lathe((3.0, 24.7, T), [(.03, 0), (.034, .03), (.02, .05), (.012, .055)], FLAT, '#1b1c26', 160, 12)
for a in (0, 2.1, 4.2): pipe([(1.25 + .38 * math.cos(a), 26.6 + .38 * math.sin(a), 0), (1.25, 26.6, 1.18)], .022, WOOD, '#a98457', 20, 6)     # the theodolite on its legs
lathe((1.25, 26.6, 1.18), [(.08, 0), (.08, .03), (.03, .05), (.03, .10), (.06, .12), (.06, .16), (.001, .17)], FLAT, '#b98a3c', 170, 16); pipe([(1.12, 26.45, 1.40), (1.40, 26.77, 1.40)], .032, FLAT, '#8f6a28', 170, 12, True); lathe((3.45, 22.4, 0), [(.16, 0), (.17, .38), (.15, .4)], WOOD, '#8f6c45', 10, 14)
for a in (0, 1.1, 2.4, 4): pipe([(3.45, 22.4, .1), (3.45 + .12 * math.cos(a), 22.4 + .12 * math.sin(a), .92)], .028, FLAT, '#ead9b2', 10, 8, True)
# 4: the ballot box, in the open doorway
table((-3.35, 30.8, 0), 1.0, .62, .78, '#9d7348', 90); ballot((-3.28, 30.8, .78), rot=90); sheet('voto', (-3.02, 30.42, .785), .11, .15, 'up', 100); sheet('voto', (-3.05, 31.2, .785), .11, .15, 'up', 70); prop('painted_wooden_chair_01', (-3.2, 32.2, 0), 60, .9, tris=900, tint='#9a7650'); prop('potted_plant_02', (-3.2, 29.2, 0), 0, .8, tris=1500)
# 5: the padlock on the family door
xb = -X - .34 + .11
with at((xb + .03, 36.6, 1.18), 90):
    box((-.16, -.045, .10), (.16, .0, .15), FLAT, '#4a4643', 140); box((-.075, -.115, -.13), (.075, -.045, .03), FLAT, '#c79a3c', 190); pipe([(-.05, -.08, .02), (-.05, -.08, .09), (-.035, -.08, .125), (0, -.08, .14), (.035, -.08, .125), (.05, -.08, .09), (.05, -.08, .02)], .012, FLAT, '#8b8680', 200, 8); lathe((0, -.118, -.05), [(.001, 0), (.014, .001), (.014, .004)], FLAT, '#2a2015', 60, 10)
prop('Rockingchair_01', (-3.0, 38.6, 0), 70, .98, tris=1600); prop('potted_plant_01', (-3.35, 35.3, 0), 0, .62, tris=1500); lathe((-3.4, 37.75, 0), [(.12, 0), (.16, .22), (.17, .24)], TILE, '#c47a55', 0, 14); leafy((-3.4, 37.75, .42), .24, '#5d8a3c', 90, .07, 1, 4)
for x, y, s in ((-9, 52, 1.1), (6.8, 60, 1.0), (-15, 48, 1.2)): palms.append((x, y, 6.5 * s, s)); pipe([(x, y, -.2), (x + .1, y, 3), (x, y, 6.5 * s)], lambda u: .2 * (1.2 - .5 * u), BARK, '#a89a82', 0, 9)
quad([(-60, 46.1, -.4), (30, 46.1, -.4), (30, 58, .2), (-60, 58, .2)], EARTH, '#d9cdb4'); quad([(30, 46.1, -.4), (90, 50, -1.4), (60, 58, -1.4), (30, 58, .2)], EARTH, '#d9cdb4'); quad([(-60, 58, .2), (30, 58, .2), (60, 58, -1.4), (60, 110, -.3), (-60, 110, .8)], EARTH, '#a7ab86')
with at((-13, 55, .1), 18):
    for z0, z1, w, c in ((0, 9.5, 3.6, '#e2d0aa'), (9.5, 10.0, 3.85, '#cdbb98')): box((-w, -w, z0), (w, w, z1), STONE, c, 0, skip='b')
    for i in range(6):
        for a in (-1, 1): box((-3.8 + i * 1.36, a * 3.6 - .25, 10), (-3.0 + i * 1.36, a * 3.6 + .25, 10.9), STONE, '#e2d0aa', skip='b'); box((a * 3.6 - .25, -3.8 + i * 1.36, 10), (a * 3.6 + .25, -3.0 + i * 1.36, 10.9), STONE, '#e2d0aa', skip='b')
    for z in (3.2, 6.4): box((-.35, -3.63, z), (.35, -3.55, z + 1.1), FLAT, '#17130f')
box((-40, 57, 0), (-16, 58.4, 3.4), STONE, '#d9c7a2', skip='b'); box((-9, 57, 0), (-1.5, 58.4, 2.6), STONE, '#d9c7a2', skip='b')
for x, y, r, k in ((-6.5, 51, .8, 1), (4.6, 50, .7, 2), (-3.4, 53, .9, 3), (9, 54, 1.0, 4), (-11, 49, .9, 5), (3, 56, 1.2, 6)): leafy((x, y, r * .6), r, '#5f8240', 170, .2, .8, k)
stop(0, 0, None, (2.95, 6.55, .54)); stop(6.6, -.2, (2.38, 8.62, .72), (3.1, 10.75, .84)); stop(13.8, .1, (-2.95, 16.5, 1.02), (-2.4, 18.72, .5)); stop(21.6, -.2, (2.55, 24.05, .86), (2.95, 24.62, .80)); stop(28.6, .3, (-3.28, 30.8, 1.24), (-3.2, 31.35, .78), .45); stop(34.4, .3, (-3.92, 36.6, 1.16), (-3.0, 38.45, .56), .48)
run('codigos')
